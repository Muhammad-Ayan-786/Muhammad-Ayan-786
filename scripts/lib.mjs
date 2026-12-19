// Shared helpers: palette, embedded fonts, text measuring, SVG frame.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');

export const C = {
  ink: '#0c0b10',
  ink2: '#131119',
  ink3: '#1b1824',
  bone: '#f1ece2',
  muted: 'rgba(241,236,226,0.56)',
  faint: 'rgba(241,236,226,0.28)',
  line: 'rgba(241,236,226,0.10)',
  ember: '#ff4a1c',
  violet: '#7c5cff',
  violetDeep: '#5b3df5',
  rose: '#e0569b',
  lime: '#b8f36b',
  amber: '#ffb547',
};

const FAMILY = {
  display: 'D', title: 'T', mono: 'M', 'mono-bold': 'MB',
  'serif-italic': 'S', body: 'B', 'body-bold': 'BB',
};
export const F = FAMILY;

const metrics = JSON.parse(readFileSync(join(here, 'metrics.json'), 'utf8'));
const fontCache = {};
function fontB64(name) {
  fontCache[name] ??= readFileSync(join(root, 'assets/fonts', `${name}.woff2`)).toString('base64');
  return fontCache[name];
}

export function fontFaces(names) {
  return names
    .map((n) => `@font-face{font-family:${FAMILY[n]};src:url(data:font/woff2;base64,${fontB64(n)}) format('woff2');}`)
    .join('');
}

/** Width in px of `text` set in font `name` at `size`, with letter-spacing `ls`. */
export function measure(text, name, size, ls = 0) {
  const m = metrics[name];
  let w = 0;
  for (const ch of text) w += m[ch] ?? 0.55;
  return w * size + ls * Math.max(0, [...text].length - 1);
}

export function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/** Greedy word wrap using real font metrics. */
export function wrap(text, name, size, maxW) {
  const words = text.split(/\s+/);
  const lines = [];
  let cur = '';
  for (const w of words) {
    const t = cur ? `${cur} ${w}` : w;
    if (measure(t, name, size) > maxW && cur) { lines.push(cur); cur = w; } else cur = t;
  }
  if (cur) lines.push(cur);
  return lines;
}

/** Grain + common defs. */
export const grainDef = `
  <filter id="grain" x="0" y="0" width="100%" height="100%">
    <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" stitchTiles="stitch" result="n"/>
    <feColorMatrix in="n" type="matrix" values="0 0 0 0 0.95  0 0 0 0 0.93  0 0 0 0 0.89  0 0 0 0.55 0"/>
  </filter>`;

/** Wrap content in a full SVG document with a rounded ink frame. */
export function svgDoc({ w, h, fonts, css = '', defs = '', body, title, radius = 22, bg = C.ink }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(title)}">
<title>${esc(title)}</title>
<style>${fontFaces(fonts)}
text{font-kerning:normal}
${css}
@media (prefers-reduced-motion: reduce){*{animation:none!important}}
</style>
<defs>
  <clipPath id="frame"><rect width="${w}" height="${h}" rx="${radius}"/></clipPath>
  ${grainDef}
  ${defs}
</defs>
<g clip-path="url(#frame)">
  <rect width="${w}" height="${h}" fill="${bg}"/>
  ${body}
  <rect width="${w}" height="${h}" filter="url(#grain)" opacity="0.06"/>
</g>
<rect x="0.5" y="0.5" width="${w - 1}" height="${h - 1}" rx="${radius - 0.5}" fill="none" stroke="${C.line}"/>
</svg>`;
}

/** Small arrow (↗) drawn as a path, centred at (cx, cy). */
export function arrowNE(cx, cy, s = 10, color = C.bone, sw = 1.8) {
  const h = s / 2;
  return `<path d="M${cx - h} ${cy + h} L${cx + h} ${cy - h} M${cx - h + 1} ${cy - h} H${cx + h} V${cy + h - 1}" fill="none" stroke="${color}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>`;
}

export function luminance(hex) {
  const n = parseInt(hex, 16);
  const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
    v /= 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2];
}

export const pad2 = (n) => String(n).padStart(2, '0');
