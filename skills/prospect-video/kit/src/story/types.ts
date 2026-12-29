// The shape of video.json in mode C ("story"). Every field is explained, with examples, in ../../README.md.
import type { Timeline, VoiceCfg } from '../types';

export type Look = {
  hat?: 'cap' | 'helmet' | 'chef' | 'headset' | 'none';
  hair?: 'short' | 'long' | 'bun' | 'curly' | 'bald';
  hairColor?: string;
  /** 'brand' | 'light' | 'dark' | 'white' or a #hex. */
  shirt?: string;
  /** Text on the apron (the company's short name). `true`: a plain apron. */
  apron?: string | boolean;
  vest?: boolean;
  /** Open white coat over the shirt: doctors, labs, pharmacies. */
  coat?: boolean;
  stethoscope?: boolean;
  glasses?: boolean;
  beard?: boolean;
  /** 0 (light) to 4 (dark). Only for the person of the conversation. In groups the kit deals the tones out equally. */
  skin?: number;
};
export type Mood = 'happy' | 'shrug' | 'no' | 'worried' | 'busy';
export type Trade = 'paint' | 'parts' | 'bakery' | 'parcel' | 'document' | 'agenda' | 'screen' | 'image';
/** What is on the wall behind. */
export type Place = 'shop' | 'warehouse' | 'office' | 'clinic' | 'home' | 'none';
export type Cut = 'roller' | 'sweep' | 'truck';

export type Line = { id: string; say: string; spoken?: string; pause?: number };
type Base = { lines: Line[]; cut?: Cut };

export type GroupsScene = Base & { type: 'groups'; titles: string[]; groups: { label: string; mood: Mood }[] };
export type TalkScene = Base & {
  type: 'talk';
  title?: string;
  areas?: { who: string; label: string; icon?: Icon }[];
  /** Which look talks. Default: the first area's. */
  person?: string;
  trade: Trade;
  /** Default: the one that goes with the trade. */
  place?: Place;
  request?: string;
  chat?: { q: string; a: string; mark?: string }[];
  tag?: string;
  /** The answer everybody expects, that turns out to be wrong. It falls on the counter and gets kicked away. */
  myth?: string;
  mythAs?: 'box' | 'book';
  rule?: { title: string; items: { text: string; ok: boolean }[]; foot?: string };
  quote?: { from: string; text: string };
};
/** The product writes to the prospect's customer (or to anybody) in a chat. The phone is big: it is read, not guessed. */
export type PhoneScene = Base & {
  type: 'phone';
  title?: string;
  /** Who reads and answers: a role of `people`. */
  person: string;
  place?: Place;
  /** Name on top of the chat. Default: your brand. */
  contact?: string;
  chat: { q: string; a: string; mark?: string }[];
  tag?: string;
  myth?: string;
  mythAs?: 'box' | 'book';
  rule?: TalkScene['rule'];
  quote?: TalkScene['quote'];
};
export type Icon = 'object' | 'tool' | 'doc' | 'chat' | 'cart' | 'box' | 'phone';
export type MoneyScene = Base & {
  type: 'money';
  what: string;
  count: number;
  each: number;
  times?: number;
  /** What `times` counts: "months". Needed when there is a `times`. */
  timesUnit?: string;
  /** What the big number is: "in lost sales". */
  label: string;
  currency: string;
  per: string;
  split?: { share: number; label: string; side?: 'lost' | 'won'; part?: string; rest?: string };
  after?: string;
  source: string[];
  badge?: 'spark' | 'clock' | 'coin' | 'none';
};
export type AskScene = Base & { type: 'ask'; question: string; options?: { label: string; mood: Mood }[]; cta: string };
export type StoryScene = GroupsScene | TalkScene | PhoneScene | MoneyScene | AskScene;

export type StoryData = {
  mode?: 'story';
  meta: { locale: string; label?: string; brand: Brand; header?: string; sound?: boolean };
  /** The looks of the prospect's people, by role. */
  people: Record<string, Look>;
  /** Which roles make up the groups and the sum: usually the prospect's customers, not their staff. Default: all. */
  crowd?: string[];
  /** Colour of caps and aprons. Default: your brand colour. */
  uniform?: string;
  mascot?: { shape: 'block' | 'ball' | 'spark' | 'badge' | 'image'; color?: string };
  hello?: { title: string; name: string; role: string; say?: string; from?: number; to?: number; audio?: 'auto' | 'clip' | 'voice' };
  voice?: VoiceCfg;
  scenes: StoryScene[];
};
export type Brand = { name: string; color: string; accent?: string; font?: string; logo?: string };

export type StoryProps = {
  video: StoryData;
  timeline: Timeline;
  /** `hello.seconds` is how long the greeting lasts; the story starts after it. */
  assets: { voice: string | null; fx: string | null; hello: { src: string; seconds: number; voice: string | null } | null; bye: string | null; logo: string | null; font: string | null; mascot: string | null; object: string | null };
  /** Preview without a voice: a strip under the picture shows what the voice will say. */
  draft?: boolean;
  /** `npm run check` turns this on: the page reports texts that are covered or cut off. */
  probe?: boolean;
};
