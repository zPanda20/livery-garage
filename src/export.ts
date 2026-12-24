/** What a livery needs to go into a game: its line for liveries.json, and what still needs doing. */
import type { GameList } from './games';
import { type Details, slug } from './library';

/** Who wears it: all of the team's cars, one of them (from 1), or nobody until a race asks for it. */
export type Wearer = 'team' | 'one-off' | number;

/** The GT3 car's template is RallyX's. A game's cars take the painting as it is if their template covers the same box. */
export const fits = ({ template: { length, width, height } }: GameList) => length === 4.3 && width === 1.95 && height === 1.65;

const ofTeam = (list: GameList, team: string) => list.liveries.filter((l) => l.team === team);
/** The livery a new one takes the place of. */
const replaced = (list: GameList, team: string, wearer: Wearer) => (wearer === 'one-off' ? undefined : ofTeam(list, team).find((l) => !l.oneOff && l.seat === (wearer === 'team' ? undefined : wearer)));

export function wearers(list: GameList, team: string): [Wearer, string][] {
  const cars = Math.max(2, ...ofTeam(list, team).map((l) => l.seat ?? 1));
  return [
    ['team', 'The whole team'],
    ...Array.from({ length: cars }, (_, i): [Wearer, string] => [i + 1, `Car ${i + 1}`]),
    // Not every game has one-offs.
    ...(list.liveries.some((l) => l.oneOff) ? [['one-off', 'A one-off, for single events'] as [Wearer, string]] : []),
  ];
}
/** The race number of the car that will wear it. */
export function raceNumber(list: GameList, team: string, wearer: Wearer): string {
  const all = ofTeam(list, team);
  return (all.find((l) => l.seat === wearer) ?? all.find((l) => !l.seat && !l.oneOff))?.number?.value ?? '';
}

export interface Plan {
  /** Also the name of its PNG in the game. */
  id: string;
  /** For the game's liveries.json. */
  line: string;
  /** To-do list, in Markdown. */
  todo: string;
}
export function plan(list: GameList, details: Details, teamId: string, wearer: Wearer, plate: string, notes: { stretched?: boolean; original?: boolean } = {}): Plan {
  const team = list.teams.find((t) => t.id === teamId)!;
  const own = slug(details.name);
  const wanted = own.startsWith(`${teamId}-`) ? own : `${teamId}-${own}`;
  let id = wanted;
  for (let n = 2; list.liveries.some((l) => l.id === id); n++) id = `${wanted}-${n}`;
  const { paint, paint2 } = details;
  const line = JSON.stringify({ id, image: `${id}.png`, team: teamId, ...(typeof wearer === 'number' && { seat: wearer }), ...(wearer === 'one-off' && { oneOff: true }), paint, paint2, number: { plate } });

  const direct = fits(list);
  const old = replaced(list, teamId, wearer);
  const rest = wearer === 'team' ? ofTeam(list, teamId).filter((l) => l.seat && !l.oneOff) : [];
  const car = list.cars.find((c) => c.id === team.car);
  const steps = [
    ...(direct
      ? [
          `Look at \`picture.jpg\`. It shows the painting on ${car ? `the team's ${[car.make, car.name].filter(Boolean).join(' ')}` : `a car of ${list.game.name}`}. The bodies differ from the GT3's, so check that no logo runs into a window or a wheel arch, and nudge it in the PNG if one does.`,
          notes.stretched && 'The painting is not 2048 × 1024, so it was stretched to fit. Paint it again at that size if it looks blurred.',
          notes.original === false && 'The PNG was made from the copy in the library, which has lost a little detail. If you still have your own PNG, use that one.',
          `Put \`${id}.png\` in the game's \`liveries/\` folder.`,
        ]
      : [
          `**Repaint it.** ${list.game.name}'s cars have another template, so this painting won't fit. The colours and the idea carry over: \`idea.png\` is the painting and \`picture.jpg\` shows it on the GT3 car.`,
          `Paint on [the game's own template](${list.files}liveries/template/livery-template.png) and save it as \`${id}.png\` in the game's \`liveries/\` folder.`,
        ]),
    `Add the line in \`liveries-line.txt\` to the list in the game's \`liveries/liveries.json\`. Mind the comma between two lines.`,
    old && `Take \`${old.id}\` out of that list: ${wearer === 'team' ? "it is the team's livery now" : `car ${wearer} wears it now`}, and it would stay on.`,
    rest.length > 0 && `These cars keep a livery of their own: ${rest.map((l) => `car ${l.seat} (\`${l.id}\`)`).join(', ')}. Take those out too if the whole team should wear the new one.`,
    'Look at it in the game, from every side and with its race number.',
    `Set its status to \`ported\` in the studio. Once ${list.game.name} is published again, it is in the garage by itself.`,
  ];
  const todo = `# ${details.name} for ${team.name} in ${list.game.name}\n\nStill to do:\n\n${steps.filter(Boolean).map((s) => `- [ ] ${s}`).join('\n')}\n`;
  return { id, line, todo };
}
