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
export const roles = (p: StoryProps) => (p.video.crowd?.length ? p.video.crowd.map((r) => p.video.people[r]) : Object.values(p.video.people));

/** The crowd: five people per group, one of each skin tone. The jobs rotate from group to group, so no job is a tone either. */
export type Extra = { g: number; n: number; look: Look; tone: number; seed: number };
const DEAL = [0, 2, 4, 3, 1];
const ORDER: Record<number, number[]> = { 2: [1, 0, 1, 0, 0, 1, 0, 1, 1, 0], 3: [1, 0, 2, 1, 2, 0, 1, 0, 2, 1, 0, 2, 0, 1, 2] };
export const crowd = (groups: number, looks: Look[]): Extra[] =>
  ORDER[groups].map((g, i, all) => {
    const n = all.slice(0, i).filter((x) => x === g).length;
    return { g, n, look: looks[(n + g) % looks.length], tone: DEAL[n], seed: g * 5 + n };
  });
