/** The race show in 3D: the entrance, halls to walk through with their stands, and one car up close. What the buttons do is up to hallPage.ts. */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
import type { CarTemplate } from 'race-manager-3d-engine/render';
import { type Move, programme } from './cinema';
import * as paint from './posters';
import { forgetModels, loadPainting, pixelsOf, ShowCar } from './showCar';
import { type HallPlan, type Palette, paletteFrom, type Stand, type StandCar, type StandTeam, twoDigits } from './stands';

/** Where the files of the cars are. */
export interface Files {
  template(car: StandCar, far: boolean): Promise<CarTemplate>;
  /** None: the car is in plain paint. */
  painting(car: StandCar): string | undefined;
  badge(stand: Stand): string | undefined;
}
export type Picked = { stand: number; car?: number } | { door: number } | 'sun' | 'end';
type Vec = [number, number, number];
interface Pose {
  at: THREE.Vector3;
  look: THREE.Vector3;
  fov: number;
}

/** From one stand to the next (m), and a stand's own length and its poster's height. */
const PITCH = 11.6;
const [LONG, HIGH] = [10.4, 4.6];
/** From one poster at the entrance to the next (m), and their size. */
const DOOR = 4.95;
const [WIDE, TALL] = [4.5, 5.4];
/** The camera starts here and walks towards smaller z. */
const START = 16;
/** A stand is shown from so far ahead. The mist and the wall with the sunset are just behind. */
const SIGHT = 64;
/** Cars this close to the camera get their full model. */
const CLOSE = 20;
/** What the floor mirrors. */
const MIRRORED = 1;

const coarse = matchMedia('(pointer: coarse)').matches;
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const smooth = (u: number) => u * u * (3 - 2 * u);

export function createHall(canvas: HTMLCanvasElement, halls: HallPlan[], files: Files, on: { moved(): void; picked(what: Picked): void; busy(loading: boolean): void }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  // Three pixels to a point is more than a phone can fill with a mirror in the floor.
  renderer.setPixelRatio(Math.min(devicePixelRatio, coarse ? 1.75 : 2));
  // The floor's mirror is a picture of its own: count both.
  renderer.info.autoReset = false;
  const environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
  const camera = new THREE.PerspectiveCamera(48, 1, 0.1, 160);
  /** Of the hall you are in: its pairs of stands, the wall at its end, and how far you can walk, which is a little ahead of the last stands. */
  let rows = 0;
  let END = 0;
  let longest = 0;

  let night = false;
  let dirty = true;
  const paintable: { day(): void; night(): void }[] = [];
  /** A colour by day and one by night. */
  const lit = (material: { color: THREE.Color }, day: string, dark: string) => paintable.push({ day: () => material.color.set(day), night: () => material.color.set(dark) });

  /** Light, mist and floor, the same in the hall and around the turntable. */
  function room(): { scene: THREE.Scene; floor: THREE.Group } {
    const scene = new THREE.Scene();
    const fog = new THREE.Fog('#dfe3e6', 26, SIGHT + 12);
    Object.assign(scene, { background: new THREE.Color(), fog, environment });
    const sky = new THREE.HemisphereLight('#ffffff', '#b9bdc2', 1.7);
    const lamp = new THREE.DirectionalLight('#fff8ec', 1.9);
    lamp.position.set(7, 24, 9);
    for (const l of [sky, lamp]) l.layers.enable(MIRRORED);
    scene.add(sky, lamp);
    const floor = new THREE.Group();
    const [w, d] = [54, 108];
    const flat = (material: THREE.Material, y: number) => {
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), material);
      mesh.position.y = y;
      floor.add(mesh);
      return mesh;
    };
    const mirror = new Reflector(new THREE.PlaneGeometry(w, d), { textureWidth: coarse ? 512 : 1280, textureHeight: coarse ? 768 : 800, clipBias: 0.001, multisample: coarse ? 0 : 4 });
    mirror.rotateX(-Math.PI / 2);
    mirror.getReflectionCamera(camera).layers.set(MIRRORED);
    floor.add(mirror);
    const top = new THREE.MeshBasicMaterial({ transparent: true });
    flat(top, 0.004);
    const squares = paint.neon();
    squares.wrapS = squares.wrapT = THREE.RepeatWrapping;
    squares.repeat.set(w / 1.8, d / 1.8);
    const grid = flat(new THREE.MeshBasicMaterial({ map: squares, transparent: true, depthWrite: false }), 0.007);
    scene.add(floor);
    paintable.push({
      day() {
        (scene.background as THREE.Color).set('#dfe3e6');
        fog.color.set('#dfe3e6');
        scene.environmentIntensity = 0.35;
        sky.color.set('#ffffff'), sky.groundColor.set('#b9bdc2'), (sky.intensity = 1.7);
        lamp.color.set('#fff8ec'), (lamp.intensity = 1.9);
        top.color.set('#e9ecee'), (top.opacity = 0.84);
        grid.visible = false;
      },
      night() {
        (scene.background as THREE.Color).set('#3a2450');
        fog.color.set('#3a2450');
        scene.environmentIntensity = 0.16;
        sky.color.set('#c9a8ff'), sky.groundColor.set('#54208a'), (sky.intensity = 1.15);
        lamp.color.set('#ffb0d0'), (lamp.intensity = 1.0);
        top.color.set('#1c0b28'), (top.opacity = 0.72);
        grid.visible = true;
      },
    });
    return { scene, floor };
  }

  const { scene: hall, floor } = room();
  const block = (w: number, h: number, d: number, at: Vec, day: string, dark: string, glows = false) => {
    const material = glows ? new THREE.MeshBasicMaterial() : new THREE.MeshStandardMaterial({ roughness: 0.85 });
    lit(material, day, dark);
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
    mesh.position.set(...at);
    return mesh;
  };
  const panel = (map: THREE.Texture, w: number, h: number, more: THREE.MeshBasicMaterialParameters = {}) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map, ...more }));
  const mirrored = <T extends THREE.Object3D>(o: T): T => {
    o.traverse((part) => part.layers.enable(MIRRORED));
    return o;
  };

  // What changes from hall to hall hangs in here. The rest is made once.
  let inside = new THREE.Group();
  const beam = new THREE.MeshStandardMaterial({ roughness: 0.85 });
  lit(beam, '#d3d8dc', '#4a3763');
  const glowing = new THREE.MeshBasicMaterial({ map: paint.glow(), transparent: true, depthWrite: false });
  const pink = new THREE.MeshBasicMaterial({ color: paint.PINK });
  // The sunset hangs in front of a wall that stays ahead of you, until you get to the end.
  const sun = panel(paint.sunset(), 9.5, 9.5, { transparent: true, fog: false });
  paintable.push({ day: () => (sun.material.opacity = 0.5), night: () => (sun.material.opacity = 1) });
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(33, 9), new THREE.MeshBasicMaterial({ fog: false }));
  lit(wall.material, '#dfe3e6', '#3a2450');
  hall.add(mirrored(sun), wall);
  // The stands. Only those in sight have a poster and cars.
  const shadow = new THREE.MeshBasicMaterial({ map: paint.shade(), transparent: true, depthWrite: false });
  const ground = new THREE.PlaneGeometry(3.1, 6).rotateX(-Math.PI / 2);
  type Detail = 'none' | 'far' | 'near';
  interface Slot {
    car: StandCar;
    holder: THREE.Group;
    box: THREE.Box3;
    model?: ShowCar;
    /** What it shows, and what it should show. */
    has: string;
    wants: string;
  }
  interface Place {
    /** At the entrance: the first stand of the hall behind the poster, with one car. */
    stand: Stand;
    team: number;
    side: 1 | -1;
    z: number;
    group: THREE.Group;
    poster: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>;
    postered: 'no' | 'loading' | 'yes';
    print(): Promise<THREE.Texture>;
    slots: Slot[];
  }
  const plinth = new THREE.MeshStandardMaterial({ roughness: 0.85 });
  lit(plinth, '#f1f3f4', '#b9a3cf');
  const board = new THREE.MeshStandardMaterial({ roughness: 0.85 });
  lit(board, '#d5d9dc', '#4a3763');
  const edge = new THREE.MeshBasicMaterial();
  lit(edge, '#ffffff', paint.PINK);
  const chosenEdge = new THREE.MeshBasicMaterial({ color: paint.PINK });
  const shapes = { plinth: new THREE.BoxGeometry(7, 0.16, LONG), edge: new THREE.BoxGeometry(7.08, 0.04, LONG + 0.08), board: new THREE.BoxGeometry(0.22, HIGH + 0.1, LONG + 0.1), poster: new THREE.PlaneGeometry(LONG, HIGH) };
  /** Before its poster is there. */
  const groundOf = (stand: Stand) => stand.palette?.[0] ?? '#d5d9dc';
  /** The colours of a poster that nobody chose: from the painting, or from the two colours of a car in plain paint. */
  async function coloursOf(car: StandCar, painting?: THREE.Texture): Promise<Palette> {
    const file = files.painting(car);
    if (painting) return paletteFrom(pixelsOf(painting));
    if (!file) return paletteFrom([car.paint, car.paint2].flatMap((c) => [...new THREE.Color().setStyle(c, THREE.LinearSRGBColorSpace).toArray().map((v) => v * 255), 255]));
    const small = await loadPainting(file, 128);
    small.dispose();
    return paletteFrom(pixelsOf(small));
  }
  let places: Place[] = [];
  const placeOf = (stand: Stand, i: number): Place => {
    const side = i % 2 ? 1 : -1;
    const z = -Math.floor(i / 2) * PITCH;
    const group = new THREE.Group();
    group.position.set(side * 6.9, 0, z);
    const put = <T extends THREE.Object3D>(o: T, x: number, y: number) => (o.position.set(x, y, 0), group.add(o), o);
    put(new THREE.Mesh(shapes.plinth, plinth), 0, 0.08);
    put(new THREE.Mesh(shapes.edge, edge), 0, 0.045).name = 'edge';
    put(mirrored(new THREE.Mesh(shapes.board, board)), side * 3.63, HIGH / 2 + 0.16);
    const poster = mirrored(new THREE.Mesh(shapes.poster, new THREE.MeshBasicMaterial({ color: groundOf(stand) })));
    poster.rotation.y = (-side * Math.PI) / 2;
    put(poster, side * 3.5, HIGH / 2 + 0.16);
    group.visible = false;
    inside.add(group);
    const print = async () => {
      const file = files.badge(stand);
      const badge = file ? await paint.picture(file).catch(() => undefined) : undefined;
      const palette = stand.palette ?? (await coloursOf(stand.teams[0].cars[0]));
      return paint.standPoster(stand.name, stand.about, twoDigits(stand.number), palette, badge, coarse ? 0.5 : 0.75);
    };
    return { stand, team: 0, side, z, group, poster, postered: 'no', print, slots: [] };
  };
  /** The poster of a hall at the entrance, with one of its cars. */
  const doorOf = (plan: HallPlan, i: number): Place => {
    const group = new THREE.Group();
    group.position.set((i - (halls.length - 1) / 2) * DOOR, 0, -6);
    const back = mirrored(new THREE.Mesh(new THREE.BoxGeometry(WIDE + 0.12, TALL + 0.12, 0.2), board));
    back.position.set(0, TALL / 2 + 0.2, -0.12);
    const poster = mirrored(new THREE.Mesh(new THREE.PlaneGeometry(WIDE, TALL), new THREE.MeshBasicMaterial({ color: plan.palette[0] })));
    poster.position.set(0, TALL / 2 + 0.2, 0);
    group.add(back, poster);
    inside.add(group);
    const stand: Stand = { ...plan.stands[0], palette: plan.palette, teams: [{ ...plan.stands[0].teams[0], cars: [plan.hero] }] };
    return { stand, team: 0, side: 1, z: -6, group, poster, postered: 'no', print: async () => paint.doorPoster(plan.name, `Hall ${plan.number}, ${plan.cars} ${plan.cars === 1 ? 'car' : 'cars'}`, plan.palette, coarse ? 0.6 : 0.9), slots: [] };
  };
  /** A place on the plinth for each car of the team that is shown. */
  function seat(place: Place): void {
    for (const slot of place.slots) {
      slot.model?.dispose();
      place.group.remove(slot.holder);
    }
    const { cars } = place.stand.teams[place.team];
    // Three cars have room between them. Four stand a little closer.
    const apart = Math.min(3.15, 7.95 / (cars.length - 1));
    place.slots = cars.map((car, n): Slot => {
      const holder = new THREE.Group();
      if (lobby) {
        holder.position.set(0, 0.16, 2.9);
        holder.rotation.y = 0.62;
      } else {
        holder.position.set(place.side * 0.15, 0.16, ((cars.length - 1) / 2 - n) * apart);
        holder.rotation.y = -place.side * (Math.PI / 2 - 0.5);
      }
      const dark = new THREE.Mesh(ground, shadow);
      dark.position.y = 0.012;
      holder.add(dark);
      place.group.add(holder);
      const middle = place.group.position.clone().add(holder.position).setY(0.8);
      return { car, holder, box: new THREE.Box3().setFromCenterAndSize(middle, lobby ? new THREE.Vector3(4.4, 1.4, 4.4) : new THREE.Vector3(4.4, 1.4, Math.min(3.3, apart + 0.15))), has: '', wants: '' };
    });
  }

  // Loading: the nearest car first, a few at a time.
  let running = 0;
  const far = (place: Place) => Math.abs(place.z + 6 - camera.position.z);
  function furnish(): void {
    for (const place of places) {
      const ahead = camera.position.z - place.z;
      const inSight = lobby || ahead > -9 && ahead < SIGHT && !(mode === 'stand' && standing && place.side !== standing.side && Math.abs(place.z - standing.z) < 30);
      place.group.visible = inSight;
      const detail: Detail = lobby ? 'near' : ahead < -9 || ahead > SIGHT + 4 ? 'none' : place === standing || ahead < CLOSE ? 'near' : 'far';
      for (const slot of place.slots) slot.wants = detail === 'none' ? '' : `${detail} ${slot.car.id}`;
      if (detail === 'none') {
        if (ahead < -25 || ahead > SIGHT + 25) {
          for (const slot of place.slots) empty(slot);
          if (place.postered === 'yes') {
            place.poster.material.map?.dispose();
            place.poster.material.map = null;
            place.poster.material.color.set(groundOf(place.stand));
            place.poster.material.needsUpdate = true;
            place.postered = 'no';
          }
        }
      } else if (place.postered === 'no') void hang(place);
    }
    next();
  }
  function empty(slot: Slot): void {
    if (!slot.model) return;
    slot.holder.remove(slot.model.object);
    slot.model.dispose();
    slot.model = undefined;
    slot.has = '';
  }
  async function hang(place: Place): Promise<void> {
    place.postered = 'loading';
    const map = await place.print();
    if (!places.includes(place)) return map.dispose();
    const { material } = place.poster;
    material.map = map;
    material.color.set('#ffffff');
    material.needsUpdate = true;
    place.postered = 'yes';
    dirty = true;
  }
  function next(): void {
    while (running < 4) {
      const waiting = places.flatMap((place) => place.slots.map((slot) => ({ place, slot }))).filter(({ slot }) => slot.wants && slot.wants !== slot.has && !slot.wants.startsWith('!'));
      const [first] = waiting.filter(({ slot }) => !busy.has(slot)).sort((a, b) => Number(!!a.slot.model) - Number(!!b.slot.model) || far(a.place) - far(b.place));
      on.busy(waiting.some(({ slot, place }) => !slot.model && far(place) < 26));
      if (!first) return;
      running++;
      busy.add(first.slot);
      void fill(first.place, first.slot).finally(() => {
        running--;
        busy.delete(first.slot);
        next();
      });
    }
  }
  const busy = new Set<Slot>();
  const broken = new Set<string>();
  async function fill(place: Place, slot: Slot): Promise<void> {
    const wanted = slot.wants;
    if (broken.has(wanted)) return void (slot.has = wanted);
    const distant = wanted.startsWith('far');
    const file = files.painting(slot.car);
    try {
      const [template, painting] = await Promise.all([files.template(slot.car, distant), file ? loadPainting(file, distant ? (coarse ? 512 : 1024) : coarse ? 1024 : 2048) : undefined]);
      if (slot.wants !== wanted || !places.includes(place) || !place.slots.includes(slot)) return void painting?.dispose();
      const car = new ShowCar(template, distant, [slot.car.paint, slot.car.paint2], slot.car.race ?? String(slot.car.number), painting, slot.car.numberStyle, slot.car.plate);
      if (!coarse || !distant) mirrored(car.object);
      const old = slot.model;
      slot.model = car;
      slot.has = wanted;
      slot.holder.add(car.object);
      if (old) slot.holder.remove(old.object), old.dispose();
      dirty = true;
    } catch (error) {
      console.warn(error);
      broken.add(wanted);
      slot.has = wanted;
    }
  }

  // Up close: one car on a turntable in front of its poster.
  const { scene: studio } = room();
  const backdrop = new THREE.Group();
  const disc = (r: number, h: number, y: number, material: THREE.Material) => {
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 96), material);
    mesh.position.y = y;
    studio.add(mesh);
  };
  disc(3.15, 0.16, 0.08, plinth);
  disc(3.19, 0.04, 0.05, chosenEdge);
  const back = block(54, 9, 0.3, [0, 4.5, -5.6], '#d3d7da', '#3b2a52');
  const poster = mirrored(new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial()));
  backdrop.add(back, poster);
  const table = new THREE.Group();
  const dark = new THREE.Mesh(ground, shadow);
  dark.position.y = 0.012;
  table.add(dark);
  table.position.y = 0.16;
  studio.add(backdrop, table);
  const controls = new OrbitControls(camera, canvas);
  Object.assign(controls, { enabled: false, enablePan: false, minDistance: 3, maxDistance: 11, maxPolarAngle: 1.5, minPolarAngle: 0.5, minAzimuthAngle: -1.15, maxAzimuthAngle: 1.15 });
  controls.addEventListener('change', () => (dirty = true));
  let shown: { car: ShowCar; frames: THREE.Texture[]; team: StandTeam; palette: Palette; number: string } | undefined;
  let asked = 0;
  let turn = 0;

  type Mode = 'lobby' | 'walk' | 'stand' | 'car';
  let mode: Mode = 'walk';
  let standing: Place | undefined;
  /** How far you have walked (m), and how you turn your head (rad). */
  let walked = 0;
  let head = 0;
  let speed = 0;
  let glide: { from: number; to: number; since: number; time: number; head: number } | undefined;
  let flight: { from: Pose; since: number; time: number } | undefined;
  const narrow = () => camera.aspect < 0.85;
  /** Upright, the entrance shows one poster at a time: which, and on its way to which. */
  let door = 0;
  let doorTo = 0;
  function lobbyPose(): Pose {
    const middle = new THREE.Vector3(0, 2.15, -6);
    if (narrow()) {
      const x = (door - (halls.length - 1) / 2) * DOOR;
      return { at: new THREE.Vector3(x, 1.7, 6.2), look: middle.setX(x).setY(1.75), fov: 58 };
    }
    // All posters from side to side.
    const far = 9.5 * Math.max(1, 1.3 / camera.aspect);
    const half = ((halls.length * DOOR) / 2 + 0.9) / (far + 3.2);
    return { at: new THREE.Vector3(0, 1.9, far), look: middle, fov: THREE.MathUtils.radToDeg(2 * Math.atan(Math.max(half / camera.aspect, 0.3))) };
  }

  function walkPose(): Pose {
    const z = START - walked;
    if (!narrow()) {
      const angle = head - 0.045;
      return { at: new THREE.Vector3(0, 1.7, z), look: new THREE.Vector3(Math.sin(angle) * 20, 1.9, z - Math.cos(angle) * 20), fov: camera.aspect < 1.3 ? 56 : 48 };
    }
    // Upright, the picture is too narrow for both sides: walk along the one you look at.
    const side = head <= 0 ? -1 : 1;
    const angle = head + side * 0.19;
    return { at: new THREE.Vector3(-side * 1.7, 1.6, z), look: new THREE.Vector3(-side * 1.7 + Math.sin(angle) * 20, 1.7, z - Math.cos(angle) * 20), fov: 56 };
  }
  function standPose({ side, z, slots }: Place): Pose {
    const full = slots.length > 3;
    if (narrow()) return { at: new THREE.Vector3(-side * 6.5, 3.1, z + 4.6), look: new THREE.Vector3(side * 8.6, 1.2, z + 0.35), fov: full ? 75 : 68 };
    const wide = Math.max(1, 1.45 / camera.aspect);
    return { at: new THREE.Vector3(-side * 2.1 * wide, 1.6, z + 4.9 * wide), look: new THREE.Vector3(side * 7.2, 1.75, z - 0.9), fov: full ? 55 : 50 };
  }
  const pose = (): Pose => (lobby ? lobbyPose() : mode === 'stand' && standing ? standPose(standing) : walkPose());
  const looking = new THREE.Vector3();
  function stand(p: Pose): void {
    camera.position.copy(p.at);
    looking.copy(p.look);
    camera.fov = p.fov;
    camera.lookAt(p.look);
    camera.updateProjectionMatrix();
  }
  function fly(change: () => void, time = 1100): void {
    const from: Pose = { at: camera.position.clone(), look: looking.clone(), fov: camera.fov };
    const studied = mode === 'car';
    change();
    speed = 0;
    glide = undefined;
    const to = pose();
    // The turntable is a room of its own: step back from the stand instead.
    if (studied) from.at.copy(to.at).lerp(to.look, 0.25), from.look.copy(to.look), (from.fov = to.fov);
    camera.up.set(0, 1, 0);
    const metres = from.at.distanceTo(to.at);
    // Far away you arrive by a jump: a hundred metres of blur is no fun.
    if (metres > 40) {
      from.at.copy(to.at).add(new THREE.Vector3(0, 0, Math.sign(from.at.z - to.at.z) * 14));
      from.look.copy(to.look).add(new THREE.Vector3(0, 0, Math.sign(from.at.z - to.at.z) * 14));
    }
    flight = calm.matches ? undefined : { from, since: performance.now(), time };
    dirty = true;
    on.moved();
  }
  /** Where to stop in the aisle to have a pair of stands in the picture. Upright it shows them from further away. */
  const spotOf = (pair: number) => Math.max(0, Math.min(longest, pair * PITCH - (narrow() ? 4 : 0)));
  /** Which pair of stands you are at. */
  const row = () => Math.max(0, Math.min(rows - 1, Math.round((walked + (narrow() ? 4 : 0)) / PITCH)));
  const walkTo = (metres: number, time = 1300) => {
    const to = Math.max(0, Math.min(longest, metres));
    speed = 0;
    if (calm.matches) walked = to;
    else glide = { from: walked, to, since: performance.now(), time, head };
    dirty = true;
    on.moved();
  };

  // The film of one car, with the moves of the studio's cinematic view.
  let film: { moves: Generator<Move, never>; move: Move; since: number } | undefined;

  function step(now: number): void {
    if (mode === 'car') {
      if (film) {
        if (now - film.since > film.move.seconds * 1000) Object.assign(film, { move: film.moves.next().value, since: now });
        const { at, look, fov, up } = film.move.at(calm.matches ? 0.5 : (now - film.since) / 1000 / film.move.seconds);
        camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(fov / 2)) * Math.min(2.4, Math.max(1, 1.5 / camera.aspect))));
        camera.up.set(...(up ?? [0, 1, 0]));
        camera.position.set(at[0], at[1] + 0.16, at[2]);
        camera.lookAt(look[0], look[1] + 0.16, look[2]);
        camera.updateProjectionMatrix();
        dirty = true;
      }
      if (shown?.frames.length) {
        const ms = now - turn;
        const frame = calm.matches ? 0 : (ms > 200 && ms < 330) || (ms > 540 && ms < 620) ? 1 : ms > 410 && ms < 500 ? 2 : 0;
        const map = shown.frames[frame] ?? shown.frames[0];
        if (poster.material.map !== map) {
          poster.material.map = map;
          poster.material.needsUpdate = true;
          dirty = true;
        }
        if (ms < 700) dirty = true;
        // The name is calm from here on.
        else if (shown.frames.length > 1) shown.frames.splice(1).forEach((t) => t.dispose());
      }
      return;
    }
    if (glide) {
      const u = Math.min(1, (now - glide.since) / glide.time);
      walked = glide.from + (glide.to - glide.from) * smooth(u);
      head = glide.head * (1 - smooth(u));
      if (u === 1) glide = undefined;
      dirty = true;
      on.moved();
    } else if (Math.abs(speed) > 0.02 && !held) {
      walked = Math.max(0, Math.min(longest, walked + speed));
      speed *= 0.93;
      dirty = true;
      on.moved();
    }
    if (lobby && door !== doorTo && !held) {
      door = calm.matches || Math.abs(doorTo - door) < 0.003 ? doorTo : door + (doorTo - door) * 0.16;
      dirty = true;
      on.moved();
    }
    if (flight) {
      const u = Math.min(1, (now - flight.since) / flight.time);
      const to = pose();
      const k = smooth(u);
      stand({ at: flight.from.at.clone().lerp(to.at, k), look: flight.from.look.clone().lerp(to.look, k), fov: flight.from.fov + (to.fov - flight.from.fov) * k });
      if (u === 1) flight = undefined;
      dirty = true;
      if (lobby) on.moved();
    } else if (dirty) stand(pose());
  }
  let furnished = 0;
  const stop = new THREE.Vector3(1e9, 0, 0);
  function draw(now: number): void {
    step(now);
    if (!dirty) return;
    dirty = false;
    if (mode !== 'car') {
      if (now - furnished > 120 || stop.distanceTo(camera.position) > 3) {
        furnished = now;
        stop.copy(camera.position);
        furnish();
      } else dirty = true;
      const z = Math.max(END, camera.position.z - SIGHT - 6);
      wall.position.set(0, 4.5, z);
      sun.position.set(0, 1.95, z + 0.4);
      // The floor would mirror it before it is there.
      if (exit) exit.visible = z === END;
      // In steps of the grid's squares, so that they stand still.
      floor.position.z = Math.round((camera.position.z - 40) / 1.8) * 1.8;
    }
    renderer.info.reset();
    renderer.render(mode === 'car' ? studio : hall, camera);
  }

  // Hands: a drag or the wheel walks, sideways turns your head, a click or tap picks.
  let held: { id: number; x: number; y: number; lastX: number; lastY: number; far: boolean; at: number } | undefined;
  /** The poster a swipe began at. */
  let swipedFrom = 0;
  const ray = new THREE.Raycaster();
  canvas.addEventListener('pointerdown', (e) => {
    if (!e.isPrimary) return;
    held = { id: e.pointerId, x: e.clientX, y: e.clientY, lastX: e.clientX, lastY: e.clientY, far: false, at: performance.now() };
    speed = 0;
    swipedFrom = Math.round(door);
    if (mode !== 'car') canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!held || held.id !== e.pointerId) return;
    const [dx, dy] = [e.clientX - held.lastX, e.clientY - held.lastY];
    held.far ||= Math.hypot(e.clientX - held.x, e.clientY - held.y) > 8;
    if (!held.far) return;
    [held.lastX, held.lastY] = [e.clientX, e.clientY];
    if (mode === 'lobby' && narrow() && !flight) {
      door = Math.max(-0.3, Math.min(halls.length - 0.7, door - (dx / canvas.clientWidth) * 1.25));
      dirty = true;
      on.moved();
    }
    if (mode !== 'walk' || flight) return;
    glide = undefined;
    // As a page scrolls: up is onward.
    const metres = (-dy * 18) / canvas.clientHeight;
    walked = Math.max(0, Math.min(longest, walked + metres));
    speed = speed * 0.5 + metres * 0.5;
    held.at = performance.now();
    if (narrow() && Math.sign(head) !== Math.sign(head - dx * 0.004) && head) head = -Math.sign(head) * 0.001;
    head = Math.max(-1.1, Math.min(1.1, head - dx * 0.004));
    dirty = true;
    on.moved();
  });
  const release = (e: PointerEvent) => {
    if (!held || held.id !== e.pointerId) return;
    const { far: dragged, at } = held;
    held = undefined;
    if (lobby && dragged) {
      // On to the next poster, also with a short swipe.
      const moved = swipedFrom - door;
      doorTo = Math.max(0, Math.min(halls.length - 1, Math.abs(moved) > 0.12 ? swipedFrom - Math.sign(moved) : swipedFrom));
      if (Math.abs(moved) > 1) doorTo = Math.max(0, Math.min(halls.length - 1, Math.round(door)));
      dirty = true;
    }
    if (performance.now() - at > 90) speed = 0;
    if (!dragged && e.type === 'pointerup') pick(e.clientX, e.clientY);
  };
  canvas.addEventListener('pointerup', release);
  canvas.addEventListener('pointercancel', release);
  canvas.addEventListener('wheel', (e) => {
    if (mode === 'car') return;
    e.preventDefault();
    const metres = Math.max(-3, Math.min(3, (e.deltaY * (e.deltaMode ? 30 : 1)) / 60));
    if (mode !== 'walk') return;
    glide = undefined;
    speed = Math.max(-1.4, Math.min(1.4, speed + metres * 0.11));
    dirty = true;
  }, { passive: false });

  function pick(x: number, y: number): void {
    if (mode === 'car') return;
    const { left, top, width, height } = canvas.getBoundingClientRect();
    ray.setFromCamera(new THREE.Vector2(((x - left) / width) * 2 - 1, 1 - ((y - top) / height) * 2), camera);
    const point = new THREE.Vector3();
    const hits: { what: Picked; far: number }[] = [];
    const test = (box: THREE.Box3, what: Picked) => ray.ray.intersectBox(box, point) && hits.push({ what, far: point.distanceTo(camera.position) });
    if (lobby) {
      places.forEach((place, i) => {
        test(place.slots[0].box, { door: i });
        test(new THREE.Box3().setFromCenterAndSize(place.group.position.clone().setY(TALL / 2), new THREE.Vector3(DOOR, TALL, 0.3)), { door: i });
      });
      const [door] = hits.sort((a, b) => a.far - b.far);
      return door && on.picked(door.what);
    }
    places.forEach((place, i) => {
      if (!place.group.visible) return;
      place.slots.forEach((slot, n) => test(slot.box, { stand: i, car: n }));
      test(new THREE.Box3().setFromCenterAndSize(new THREE.Vector3(place.side * 10.4, 2.4, place.z), new THREE.Vector3(0.3, HIGH, LONG)), { stand: i });
      test(new THREE.Box3().setFromCenterAndSize(new THREE.Vector3(place.side * 6.9, 0.08, place.z), new THREE.Vector3(7, 0.16, LONG)), { stand: i });
    });
    test(new THREE.Box3().setFromCenterAndSize(sun.position.clone().setY(3.4), new THREE.Vector3(9.5, 6.8, 0.1)), 'sun');
    if (exit && exit.position.z > camera.position.z - 45) test(new THREE.Box3().setFromCenterAndSize(exit.position, new THREE.Vector3(6.4, 1.2, 0.1)), 'end');
    const [first] = hits.sort((a, b) => a.far - b.far);
    if (first) on.picked(first.what);
  }

  new ResizeObserver(() => {
    const { clientWidth: w, clientHeight: h } = canvas.parentElement!;
    if (!w || !h) return;
    const was = narrow();
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    if (mode === 'car' && was !== narrow() && shown) dress();
    if (mode === 'car' && !film) view('Angle');
    dirty = true;
    if (lobby) {
      stand(pose());
      on.moved();
    }
  }).observe(canvas.parentElement!);

  const VIEWS: Record<string, Vec> = { Angle: [0, 0.03, 1], Above: [0, 0.75, 0.8] };
  const TURNS: Record<string, number> = { Angle: 0.75, Front: 0, Side: Math.PI / 2, Above: 0.75, Rear: 2.5 };
  /** A set view of the car on the turntable. */
  function view(name: string): void {
    const tall = narrow();
    table.rotation.y = TURNS[name];
    const [x, y, z] = VIEWS[name] ?? VIEWS.Angle;
    camera.fov = tall ? 50 : 36;
    camera.up.set(0, 1, 0);
    controls.target.set(0, tall ? 0.1 : 1.35, 0);
    controls.maxDistance = 30;
    camera.position.set(x, tall ? y + 0.1 : y, z).normalize().multiplyScalar(tall ? 10.8 : 9.8 * Math.max(1, 1.4 / camera.aspect)).add(controls.target);
    controls.maxDistance = camera.position.distanceTo(controls.target) + 1;
    camera.updateProjectionMatrix();
    controls.update();
    dirty = true;
  }
  /** The poster behind the car, with the flicker of its name. */
  function dress(): void {
    if (!shown) return;
    const { team, palette, number } = shown;
    const tall = narrow();
    shown.frames.forEach((t) => t.dispose());
    const calmly = [0], shaken = [0, 0.42, -0.3];
    shown.frames = (performance.now() - turn < 700 && !calm.matches ? shaken : calmly).map((g) => paint.carPoster(team.poster, number, palette, tall, g));
    poster.scale.set(...((tall ? [5.9, 7.4, 1] : [12.6, 4.83, 1]) as Vec));
    poster.position.set(0, tall ? 2.9 : 2.6, -5.3);
    poster.material.map = shown.frames[0];
    poster.material.needsUpdate = true;
    dirty = true;
  }

  const dusk = (dark: boolean) => {
    night = dark;
    for (const p of paintable) p[dark ? 'night' : 'day']();
    dirty = true;
  };
  dusk(false);
  /** The entrance has no hall. */
  let lobby = true;
  let exit: THREE.Mesh | undefined;
  /** What stays when the hall changes. */
  const fixed = paintable.length;
  const kept = new Set<unknown>([...Object.values(shapes), ground, shadow, plinth, board, edge, chosenEdge, beam, glowing, pink]);
  function clear(): void {
    for (const place of places) place.slots.forEach(empty);
    if (shown) {
      table.remove(shown.car.object);
      shown.car.dispose();
      shown.frames.forEach((t) => t.dispose());
      shown = undefined;
    }
    forgetModels();
    inside.traverse((o) => {
      if (o instanceof THREE.InstancedMesh) o.dispose();
      if (!(o instanceof THREE.Mesh)) return;
      if (!kept.has(o.geometry)) o.geometry.dispose();
      if (kept.has(o.material)) return;
      (o.material as THREE.MeshBasicMaterial).map?.dispose();
      (o.material as THREE.Material).dispose();
    });
    hall.remove(inside);
    paintable.length = fixed;
    inside = new THREE.Group();
    hall.add(inside);
    places = [];
    exit = undefined;
    standing = undefined;
    glide = flight = undefined;
    [walked, head, speed] = [0, 0, 0];
  }
  const hanging = (left: string, right: string, z: number, y: number) => {
    const board = mirrored(panel(paint.sign(left, right), 6.4, 1.2, { fog: false }));
    board.position.set(0, y, z);
    inside.add(board);
    for (const x of [-2.6, 2.6]) inside.add(Object.assign(block(0.04, 8.45 - y, 0.04, [x, (8.45 + y) / 2, z - 0.05], '#9aa0a5', '#6d5a88')));
    return board;
  };
  /** Walls, ceiling and lamps, down to `end`, with the side walls so far out. */
  function build(end: number, out = 16): void {
    const [deep, middle] = [START + 14 - end, (START + 14 + end) / 2];
    for (const side of [-1, 1]) inside.add(block(0.3, 9, deep, [side * out, 4.5, middle], '#d3d7da', '#3b2a52'));
    inside.add(block(out * 2 + 1, 0.3, deep, [0, 8.6, middle], '#e6e9eb', '#2f2144'));
    const beams = new THREE.InstancedMesh(new THREE.BoxGeometry(out * 2, 0.35, 0.22), beam, Math.floor(deep / (PITCH / 2)));
    for (let i = 0; i < beams.count; i++) beams.setMatrixAt(i, new THREE.Matrix4().makeTranslation(0, 7.7, START + 4 - (i * PITCH) / 2));
    inside.add(beams);
    for (const x of [-9.5, -3.4, 3.4, 9.5]) inside.add(mirrored(block(0.5, 0.06, deep, [x, 7.45, middle], '#ffffff', Math.abs(x) < 5 ? paint.PINK : '#7a3cff', true)));
  }
  /** The thin glowing line on the floor. */
  function lead(from: Vec, to: Vec): void {
    const [dx, dz] = [to[0] - from[0], to[2] - from[2]];
    for (const [wide, y, material] of [[0.055, 0.012, pink], [0.55, 0.01, glowing]] as const) {
      const strip = new THREE.Mesh(new THREE.PlaneGeometry(wide, Math.hypot(dx, dz)).rotateX(-Math.PI / 2), material);
      strip.position.set((from[0] + to[0]) / 2, y, (from[2] + to[2]) / 2);
      strip.rotation.y = Math.atan2(dx, dz);
      inside.add(strip);
    }
  }
  /** Into a hall, or to the entrance. */
  function enter(which: number | undefined): void {
    clear();
    lobby = which === undefined;
    mode = lobby ? 'lobby' : 'walk';
    controls.enabled = false;
    camera.up.set(0, 1, 0);
    sun.visible = wall.visible = !lobby;
    if (which === undefined) {
      rows = longest = 0;
      END = -6.6;
      const long = halls.length * DOOR + 0.1;
      // The room grows with the posters, so that none stands behind a wall.
      const out = Math.max(16, long / 2 + 1.2);
      build(END, out);
      inside.add(block(out * 2, 9, 0.2, [0, 4.5, END], '#cdd2d6', '#3a2450'));
      const step = new THREE.Mesh(new THREE.BoxGeometry(long, 0.16, 5.3), plinth);
      step.position.set(0, 0.08, -3.6);
      const rim = new THREE.Mesh(new THREE.BoxGeometry(long + 0.08, 0.04, 5.38), chosenEdge);
      rim.position.set(0, 0.045, -3.6);
      inside.add(step, rim);
      lead([0, 0, -0.9], [0, 0, START + 10]);
      places = halls.map(doorOf);
    } else {
      const plan = halls[which];
      rows = Math.ceil(plan.stands.length / 2);
      END = -(rows - 1) * PITCH - 17;
      longest = START + (rows - 1) * PITCH - 6;
      door = doorTo = which;
      build(END);
      lead([0, 0, START + 14], [0, 0, END]);
      hanging(plan.name.toUpperCase(), `Hall ${plan.number}`, 1.5, 6.1);
      const next = halls[which + 1] as HallPlan | undefined;
      exit = hanging(next?.name.toUpperCase() ?? 'ENTRANCE', next ? 'Next hall' : 'Way out', END + 0.6, 6.9);
      places = plan.stands.map(placeOf);
    }
    places.forEach(seat);
    dusk(night);
    // You come in from a few steps back.
    const p = pose();
    const back = new THREE.Vector3(0, 0, lobby ? 4 : 9);
    stand({ at: p.at.add(back), look: p.look.add(back), fov: p.fov });
    stop.set(1e9, 0, 0);
    dirty = true;
  }

  let start: (() => void) | undefined = () => renderer.setAnimationLoop(draw);
  document.addEventListener('visibilitychange', () => (dirty = true));

  return {
    /** Draws from here on. */
    start: () => (start?.(), (start = undefined)),
    get mode() { return mode; },
    enter,
    /** The picture is higher than wide: it shows one side of the aisle, and one poster at the entrance. */
    get upright() { return narrow(); },
    /** At the entrance, held upright: the poster you look at. */
    get door() { return Math.max(0, Math.min(halls.length - 1, Math.round(door))); },
    /** Look at another poster. */
    face(i: number): void {
      doorTo = i;
      dirty = true;
    },
    /** Where the posters stand in the picture, from 0 at the left to 1. */
    doors(): number[] {
      camera.updateMatrixWorld();
      return places.map((place) => (place.group.position.clone().project(camera).x + 1) / 2);
    },
    get row() { return row(); },
    /** From 0 at the entrance to 1 at the last stand, for the mark on the strip. */
    get along() { return Math.max(0, Math.min(1, walked / Math.max(1, (rows - 1) * PITCH))); },
    get atStart() { return walked < 1; },
    get atEnd() { return walked > longest - 1; },
    get side(): -1 | 1 { return head > 0 && narrow() ? 1 : -1; },
    /** Walk so many stands on, or back. */
    stride(by: number): void {
      if (mode !== 'walk') return;
      const to = row() + by;
      walkTo(to >= rows ? longest : spotOf(to));
    },
    /** Look at the other side of the aisle. */
    look(side: -1 | 1): void {
      head = side * 0.001;
      flight = calm.matches ? undefined : { from: { at: camera.position.clone(), look: looking.clone(), fov: camera.fov }, since: performance.now(), time: 500 };
      dirty = true;
      on.moved();
    },
    /** Step back into the aisle, or up to the posters at the entrance. */
    walk(from?: number): void {
      fly(() => {
        mode = lobby ? 'lobby' : 'walk';
        controls.enabled = false;
        const i = from ?? (standing ? places.indexOf(standing) : -1);
        if (i >= 0) {
          walked = spotOf(Math.floor(i / 2));
          head = i % 2 && narrow() ? 0.001 : 0;
        }
        mark(undefined);
      });
    },
    /** Stop at a stand. */
    visit(i: number, team = 0): void {
      const place = places[i];
      if (place.team !== team) {
        place.team = team;
        seat(place);
      }
      fly(() => {
        mode = 'stand';
        controls.enabled = false;
        walked = spotOf(Math.floor(i / 2));
        mark(place);
      });
    },
    /** One car up close. Its poster and paint come first, then the picture changes. */
    async open(i: number, team: number, n: number): Promise<void> {
      const place = places[i];
      const ask = ++asked;
      const own = place.stand.teams[team];
      const { paint, paint2, numberStyle, plate, race } = own.cars[n];
      const number = race ?? String(own.cars[n].number);
      const file = files.painting(own.cars[n]);
      const [template, painting] = await Promise.all([files.template(own.cars[n], false), file ? loadPainting(file, 2048) : undefined]);
      const palette = own.palette ?? (await coloursOf(own.cars[n], painting));
      if (ask !== asked) return void painting?.dispose();
      shown?.car.dispose();
      if (shown) table.remove(shown.car.object);
      shown?.frames.forEach((t) => t.dispose());
      const car = new ShowCar(template, false, [paint, paint2], number, painting, numberStyle, plate);
      mirrored(car.object);
      table.add(car.object);
      const fresh = mode !== 'car';
      shown = { car, frames: [], team: own, palette, number };
      mode = 'car';
      turn = performance.now();
      controls.enabled = true;
      dress();
      if (fresh) view('Angle');
      mark(place);
      dirty = true;
    },
    /** Forget a car that is still loading. */
    leave(): void { asked++; },
    view,
    roll(run: boolean): void {
      if (run === !!film) return;
      backdrop.visible = !run;
      if (run) {
        const moves = programme('rows', [[0, 0]]);
        film = { moves, move: moves.next().value, since: performance.now() };
        table.rotation.y = 0;
        controls.enabled = false;
      } else {
        film = undefined;
        controls.enabled = mode === 'car';
        view('Angle');
      }
      dirty = true;
    },
    get filming() { return !!film; },
    get night() { return night; },
    dusk,
    info: () => ({ ...renderer.info.render, ...renderer.info.memory, running, walked }),
  };

  function mark(place: Place | undefined): void {
    if (!lobby) for (const p of places) (p.group.getObjectByName('edge') as THREE.Mesh).material = p === place ? chosenEdge : edge;
    standing = place;
  }
}
export type Hall = ReturnType<typeof createHall>;
