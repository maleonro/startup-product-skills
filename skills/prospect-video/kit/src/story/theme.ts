// One brand colour in, a whole palette out. Everything is worked out in OKLCH so a yellow, a green or a navy brand
// get the same steps of light, and every text colour is pushed until it can be read on its background.
import type { Brand } from './types';

type Lch = [number, number, number];
const lin = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const gam = (c: number) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);
const rgb = (hex: string) => {
  const h = hex.replace('#', '');
  const f = h.length === 3 ? [...h].map((c) => c + c).join('') : h;
  return [0, 2, 4].map((i) => lin(parseInt(f.slice(i, i + 2), 16) / 255));
};
const toLch = (hex: string): Lch => {
  const [r, g, b] = rgb(hex);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, Math.hypot(A, B), Math.atan2(B, A)];
};
const raw = ([L, C, h]: Lch) => {
  const a = C * Math.cos(h);
  const b = C * Math.sin(h);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s];
};
/** OKLCH to hex. Colour that a screen cannot show loses saturation, never lightness. */
const hex = ([L, C, h]: Lch) => {
  let c = C;
  while (c > 0.001 && raw([L, c, h]).some((x) => x < -0.002 || x > 1.002)) c -= 0.004;
  return '#' + raw([L, c, h]).map((x) => Math.round(gam(Math.min(1, Math.max(0, x))) * 255).toString(16).padStart(2, '0')).join('');
};
const lum = (h: string) => {
  const [r, g, b] = rgb(h);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
export const contrast = (a: string, b: string) => {
  const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
};
/** The same colour, darkened until it reads on `bg`. */
const readable = (c: string, bg: string, min: number) => {
  let [L, C, h] = toLch(c);
  while (contrast(hex([L, C, h]), bg) < min && L > 0.15) L -= 0.01;
  return hex([L, C, h]);
};

export type Palette = ReturnType<typeof palette>;
export const palette = (brand: Brand, uniform?: string, mascot?: string) => {
  const [L, C, h] = toLch(brand.color);
  const light = L > 0.7; // a yellow or a sky blue: white text would not read on it
  const c = Math.max(0, C);
  const white = '#ffffff';
  const main = brand.color;
  const ink = hex([0.17, Math.min(c, 0.035), h]);
  const pale = hex([0.955, Math.min(c * 0.2, 0.026), h]);
  const soft = light ? hex([0.9, Math.min(c * 0.5, 0.075), h]) : hex([0.81, Math.min(c * 0.6, 0.115), h]);
  const lead = uniform ?? main;
  const up = (x: string) => {
    const [l, k, a] = toLch(x);
    return hex([l > 0.7 ? l - 0.08 : l + 0.1, k * (l > 0.7 ? 1 : 0.92), a]);
  };
  const accent = brand.accent ?? main;
  const bot = mascot ?? accent;
  const [bl, bc, bh] = toLch(bot);
  // Brand-coloured words. A yellow darkened until it reads turns olive, so a light brand writes with its accent, or
  // with its own colour moved towards orange, the way a yellow goes dark in real life.
  const word = !light ? main : brand.accent && toLch(brand.accent)[0] <= 0.7 ? brand.accent : hex([0.6, Math.max(c, 0.12), h > 1.2 && h < 2 ? h - 0.5 : h]);
  return {
    white, ink, main, pale, soft,
    mainUp: up(main),
    /** Text on the brand colour. */
    onMain: contrast(white, main) >= 4 ? white : ink,
    /** Brand-coloured text on the pale and on the soft background. */
    mainOnPale: readable(word, pale, 4.5),
    mainOnSoft: readable(word, soft, 3.6),
    mainOnWhite: readable(word, white, 4.5),
    card: hex([0.905, Math.min(c * 0.35, 0.05), h]),
    cardLit: hex([0.83, Math.min(c * 0.6, 0.1), h]),
    mainCard: hex([light ? L - 0.05 : L + 0.07, c * 0.95, h]),
    mainCardLit: hex([light ? L - 0.13 : L + 0.18, c * 0.85, h]),
    softUp: hex([light ? 0.95 : 0.88, Math.min(c * 0.4, 0.07), h]),
    softDown: hex([light ? 0.8 : 0.71, Math.min(c * 0.7, 0.14), h]),
    mute: hex([0.62, Math.min(c * 0.35, 0.05), h]),
    grey: hex([0.88, Math.min(c * 0.2, 0.03), h]),
    dotOnMain: contrast(accent, main) >= 1.8 ? accent : light ? ink : hex([0.88, Math.min(c * 0.4, 0.07), h]),
    /** Clothes. */
    dark: hex([0.31, Math.min(c * 0.6, 0.08), h]),
    cloth: hex([0.9, Math.min(c * 0.25, 0.035), h]),
    uniform: lead, uniformUp: up(lead), onUniform: contrast(white, lead) >= 3.4 ? white : ink,
    accent, accentOnWhite: readable(accent, white, 3),
    bot, botUp: hex([Math.min(0.93, bl + 0.13), bc * 0.7, bh]), botDown: hex([bl - 0.13, bc, bh]), botInk: contrast(ink, bot) >= 3.6 ? ink : white,
  };
};

/** Fonts that come with the kit. All under the SIL Open Font License (see assets/fonts). */
export const FONTS: Record<string, { file: string; weight: string }[]> = {
  Poppins: [500, 600, 700].map((w) => ({ file: `poppins-latin-${w}-normal.woff2`, weight: String(w) })),
  Nunito: [{ file: 'nunito-latin-wght-normal.woff2', weight: '200 1000' }],
  'Space Grotesk': [{ file: 'space-grotesk-latin-wght-normal.woff2', weight: '300 700' }],
  Fraunces: [{ file: 'fraunces-latin-wght-normal.woff2', weight: '100 900' }],
};
