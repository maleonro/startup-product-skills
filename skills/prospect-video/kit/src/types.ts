// The shape of videos/<slug>/video.json (what you write) and props.json (what the renderer reads).

export type Scene =
  /** Big text, lit word by word as the voice says it. `==accent==` colours words. Default text: the spoken line. */
  | { type: 'statement'; text?: string }
  /** One big number that counts up. `atWord`: index of the spoken word where the count starts. */
  | { type: 'stat'; value: number; prefix?: string; suffix?: string; label: string; sub?: string; atWord?: number }
  /** Rows (companies, signals, contacts). `hl`: row indexes to light up. `widths`: relative column widths. */
  | { type: 'table'; title?: string; head?: string[]; rows: string[][]; hl?: number[]; widths?: number[]; hlAtWord?: number }
  /** 2 to 4 people cards: name, title, company. */
  | { type: 'people'; title?: string; people: { name: string; title: string; company?: string }[] }
  /** 1 to 3 example messages. `to`: who it goes to (a role, or a name you checked). */
  | { type: 'messages'; title?: string; messages: { to: string; lang?: string; text: string }[] }
  /** Horizontal bars. `value` sets the length; `display` is the text shown. Real, sourced numbers only. */
  | { type: 'bars'; title?: string; bars: { label: string; value: number; display: string }[] }
  /** The close: one headline, one button-shaped label (the call to action), and who is behind it. */
  | { type: 'cta'; headline: string; button: string; sub?: string };

export type Beat = {
  id: string;
  /** What the voice says, and what the captions show. */
  say: string;
  /** What is sent to the voice when pronunciation needs help ("Ficticia" -> "Fictisia"). Captions keep `say`. */
  spoken?: string;
  /** Small label at the top left of the scene ("1 · Who you sell to"). */
  kicker?: string;
  /** True when the data on this scene is an example, not a measured fact. Shows an "Example" tag. */
  sample?: boolean;
  /** Where the data on this scene came from ("LinkedIn search, 12 May"). Shown small, top right. */
  source?: string;
  scene: Scene;
};

export type Meta = {
  /** Your brand, shown small at the top right. */
  brand: string;
  /** BCP 47 locale for numbers and the "Example" tag language, e.g. "es-AR", "en-US", "pt-BR". */
  locale: string;
  /** Label for the sample tag in the video's language. Default "Example". */
  sampleLabel?: string;
  /** One accent colour. Default #E73C00. */
  accent?: string;
  /** Show the spoken line as a caption under the scene. Default true. */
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
