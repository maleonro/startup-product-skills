import type { Palette } from './theme';
import type { Pos } from './motion';
import type { Look, StoryProps, StoryScene } from './types';

export type Times = { start: number; end: number; cut: number; at: Record<string, number> };
/** What every scene receives. */
export type SceneProps<S extends StoryScene = StoryScene> = {
  t: number;
  s: S;
  T: Times;
  /** When the transition out of this scene starts (999 in the last one). */
  leave: number;
  c: Palette;
  props: StoryProps;
  /** Draws the mascot of this video. */
  bot: (pos: Pos, face?: { lx?: number; ly?: number; talk?: number; tilt?: number; ring?: boolean }) => React.ReactNode;
};
/** The one who looks at the board is the prospect: never one more in the crowd. */
const bosses = (p: StoryProps) => p.video.scenes.flatMap((s) => (s.type === 'board' ? [s.person] : []));
export const roles = (p: StoryProps) => (Array.isArray(p.video.crowd) && p.video.crowd.length ? p.video.crowd.map((r) => p.video.people[r]) : Object.entries(p.video.people).filter(([r]) => !bosses(p).includes(r)).map(([, q]) => q));

/** The crowd: five people per group, one of each skin tone. The jobs rotate from group to group, so no job is a tone either. */
export type Extra = { g: number; n: number; look: Look; tone: number; seed: number };
const DEAL = [0, 2, 4, 3, 1];
const ORDER: Record<number, number[]> = { 2: [1, 0, 1, 0, 0, 1, 0, 1, 1, 0], 3: [1, 0, 2, 1, 2, 0, 1, 0, 2, 1, 0, 2, 0, 1, 2] };
/** The looks of one group: its own `who`, or everybody. */
const own = (p: StoryProps, who: string | string[] | undefined) => (who?.length ? [who].flat().map((r) => p.video.people[r]) : null);
export const lookers = (p: StoryProps, options: { who?: string | string[] }[]) => options.map((o) => own(p, o.who));
export const crowd = (groups: number, looks: Look[], own: (Look[] | null)[] = []): Extra[] =>
  ORDER[groups].map((g, i, all) => {
    const n = all.slice(0, i).filter((x) => x === g).length;
    const mine = own[g];
    return { g, n, look: mine ? mine[n % mine.length] : looks[(n + g) % looks.length], tone: DEAL[n], seed: g * 5 + n };
  });
