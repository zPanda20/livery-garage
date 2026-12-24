/** A zip file, without squeezing anything: what goes in is mostly pictures, which are squeezed already. */
const TABLE = Uint32Array.from({ length: 256 }, (_, n) => {
  for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1;
  return n;
});
function crc32(data: Uint8Array): number {
  let c = 0xffffffff;
  for (const byte of data) c = TABLE[(c ^ byte) & 255] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

/** @param files by name, which must be plain ASCII */
export function zip(files: Record<string, Uint8Array>, now = new Date()): Uint8Array<ArrayBuffer> {
  const time = (now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1);
  const date = ((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate();
  const parts: Uint8Array[] = [];
  const index: Uint8Array[] = [];
  let at = 0;
  const block = (...fields: [bytes: 2 | 4, value: number][]) => {
    const view = new DataView(new ArrayBuffer(fields.reduce((n, [bytes]) => n + bytes, 0)));
    let to = 0;
    for (const [bytes, value] of fields) {
      if (bytes === 2) view.setUint16(to, value, true);
      else view.setUint32(to, value, true);
      to += bytes;
    }
    return new Uint8Array(view.buffer);
  };
  const add = (to: Uint8Array[], ...pieces: Uint8Array[]) => pieces.reduce((n, p) => (to.push(p), n + p.length), 0);
  for (const [name, data] of Object.entries(files)) {
    const title = new TextEncoder().encode(name);
    const about = [[2, 10], [2, 0], [2, 0], [2, time], [2, date], [4, crc32(data)], [4, data.length], [4, data.length], [2, title.length], [2, 0]] as [2 | 4, number][];
    add(index, block([4, 0x02014b50], [2, 10], ...about, [2, 0], [2, 0], [2, 0], [4, 0], [4, at]), title);
    at += add(parts, block([4, 0x04034b50], ...about), title, data);
  }
  const count = Object.keys(files).length;
  const size = index.reduce((n, p) => n + p.length, 0);
  const all = [...parts, ...index, block([4, 0x06054b50], [2, 0], [2, 0], [2, count], [2, count], [4, size], [4, at], [2, 0])];
  const out = new Uint8Array(at + size + 22);
  let to = 0;
  for (const p of all) {
    out.set(p, to);
    to += p.length;
  }
  return out;
}
