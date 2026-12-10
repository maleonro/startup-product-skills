// The shape of videos/<slug>/video.json (what you write) and props.json (what the renderer reads).

export type Scene =
  /**
   * Big text. `==accent==` colours words. Keep it to 3-7 words: the voice says the rest.
   * If `text` has the same words as `say`, it lights word by word with the voice (karaoke).
   * If not, all of it lights together at `atWord` (default: the first word). In the first line it is lit from frame 0.
   * `strike`: a grey line above that an orange line crosses out at `strikeAtWord` (default: when the text lights).
   */
  | { type: 'statement'; text?: string; strike?: string; atWord?: number; strikeAtWord?: number }
  /** One big number that counts up. With `sub` (the inputs), the inputs show first, large, while the voice says them; the number lands on `atWord` with `label` as its unit. `atWord`: index (counting from 0) of the spoken word where the number appears. */
  | { type: 'stat'; value: number; prefix?: string; suffix?: string; label: string; sub?: string; atWord?: number }
  /** Rows (companies, signals, tasks). `hl`: row indexes to light up. `widths`: relative column widths. `rowsAtWords`: the spoken word (from 0) where each row appears. */
  | { type: 'table'; title?: string; head?: string[]; rows: string[][]; hl?: number[]; widths?: number[]; hlAtWord?: number; rowsAtWords?: number[] }
  /** 2 to 4 people cards. `atWord` on a person: the spoken word where that card appears. */
  | { type: 'people'; title?: string; people: { name: string; title: string; company?: string; atWord?: number }[] }
  /** 1 to 3 example messages, 35 words or fewer each. `hl`: the phrase (the real reason) to colour, from `hlAtWord`. */
  | { type: 'messages'; title?: string; messages: { to: string; lang?: string; text: string; hl?: string; hlAtWord?: number; atWord?: number }[] }
  /** Horizontal bars. If every `display` ends in "%", the scale is 0-100. Real, sourced numbers only. */
  | { type: 'bars'; title?: string; bars: { label: string; value: number; display: string; atWord?: number }[] }
  /** Proof: 2 to 4 results or logos-as-text you are allowed to show ("70+", "companies use it"). Real only. */
  | { type: 'proof'; title?: string; items: { value: string; label: string; atWord?: number }[] }
  /** The close: a headline that can be answered in chat, optionally a link as underlined text, and who is behind it. */
  | { type: 'cta'; headline: string; link?: string; sub?: string };

export type Beat = {
  id: string;
  /** What the voice says, and what the captions show. */
  say: string;
  /** What is sent to the voice when pronunciation needs help ("Ficticia" -> "Fictisia"). Captions keep `say`. */
  spoken?: string;
  /** Step label at the top left: "1 · Who you sell to" is drawn "01 — WHO YOU SELL TO". Name the steps the voice announced, in order. */
  kicker?: string;
  /** True when the data on this scene is an example, not a measured fact. One fixed pill shows for the whole video. */
  sample?: boolean;
  /** Where the data on this scene came from ("LinkedIn search, 12 May"). Shown under the kicker. Hidden on sample scenes. */
  source?: string;
  scene: Scene;
};

export type Meta = {
  /** Your brand, shown small at the top right. */
  brand: string;
  /** BCP 47 locale for numbers and the "Example" tag language, e.g. "es-AR", "en-US", "pt-BR". */
  locale: string;
  /** The one fixed tag shown from frame 0 when any beat has `sample: true`, in the video's language. Default "Example data". */
  samplePill?: string;
  /** One accent colour. Default #E73C00. */
  accent?: string;
  /** Short captions (6 words at a time) at the bottom. Default true. */
  captions?: boolean;
  /** Seconds of silence after each line. Default 0.3. */
  gap?: number;
  /** Optional webcam box. Put the clip at videos/<slug>/cam.mp4. */
  cam?: { show?: 'opening' | 'always' | 'opening+closing'; seconds?: number };
};

export type VoiceCfg = {
  stability?: number;
  similarity?: number;
  style?: number;
  /** ElevenLabs language_code, only if the model needs it. Usually leave empty. */
  language?: string;
  seed?: number;
};

export type VideoData = { meta: Meta; voice?: VoiceCfg; beats: Beat[] };

export type Timeline = {
  /** End of the last line, in seconds. */
  total: number;
  /** `words[i]` = when the i-th word of the line starts, in seconds from the start of the video. */
  beats: { id: string; start: number; end: number; words: number[] }[];
};

export type Props = {
  video: VideoData;
  timeline: Timeline;
  /** Paths inside public/. `cam` is null when there is no webcam clip. */
  assets: { voice: string; cam: string | null };
};
