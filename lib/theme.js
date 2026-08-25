const fontB64 = require('./font-data');

const BG = '#0d0f17';
const BORDER = '#2a2d3a';
const TEXT = '#e8e6e1';
const LABEL = '#e6a15c';
const TEAL = '#7fd4d0';
const GREEN = '#8fd97f';
const DIM = '#565a6e';

// GitHub's per-language colors, used for the top-languages bar
const LANG_COLORS = {
  TypeScript: '#3178c6',
  JavaScript: '#e6a15c',
  Python: '#8fd97f',
  HTML: '#e34c26',
  CSS: '#7fd4d0',
  Java: '#b07219',
  'C++': '#f34b7d',
  C: '#e6a15c',
  'Jupyter Notebook': '#DA5B0B',
  Shell: '#89e051',
};

// Press Start 2P, embedded once as base64 woff2 so every widget renders the
// same pixel typeface everywhere (GitHub's image proxy won't fetch an
// external @font-face url(), so the font has to travel inside the SVG).
const FONT_FACE = `
@font-face {
  font-family: 'Press Start 2P';
  src: url(data:font/woff2;base64,${fontB64}) format('woff2');
}
.pixel { font-family: 'Press Start 2P', monospace; }
.mono { font-family: 'JetBrains Mono','Fira Code',monospace; }
`;

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// Both embedded fonts render close to monospace; these ratios come from
// measuring real rendered text in a browser (Press Start 2P ≈0.975em/char,
// JetBrains Mono ≈0.6em/char) rather than guessing, so wrapped text
// actually fits instead of overflowing the card.
const PIXEL_CHAR_RATIO = 0.98;
const MONO_CHAR_RATIO = 0.62;

function wrapText(text, fontSize, maxWidth, ratio) {
  const charW = fontSize * ratio;
  const maxChars = Math.max(Math.floor(maxWidth / charW), 4);
  const words = String(text).split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (candidate.length > maxChars && line) {
      lines.push(line);
      line = word;
    } else {
      line = candidate;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function wrapPixel(text, fontSize, maxWidth) {
  return wrapText(text, fontSize, maxWidth, PIXEL_CHAR_RATIO);
}

function wrapMono(text, fontSize, maxWidth) {
  return wrapText(text, fontSize, maxWidth, MONO_CHAR_RATIO);
}

function svgOpen(width, height) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><style>${FONT_FACE}</style>`;
}

function cardShell(width, height, title) {
  return `${svgOpen(width, height)}
<rect width="${width}" height="${height}" fill="${BG}"/>
<rect x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" fill="none" stroke="${BORDER}" stroke-width="1"/>
<text x="24" y="34" class="pixel" font-size="14" fill="${TEAL}">${esc(title)}</text>
<line x1="24" y1="48" x2="${width - 24}" y2="48" stroke="${BORDER}" stroke-width="1.5"/>
`;
}

const svgClose = '</svg>\n';

// Deterministic faint corner scatter, echoing the header portrait's dot
// texture, kept subtle so it never competes with text/icons.
function cornerDots(width, height, seed = 1, count = 90) {
  let s = seed;
  const rnd = () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
  const out = ['<g opacity="0.10">'];
  for (let i = 0; i < count; i++) {
    const x = Math.floor(width - 160 + rnd() * 150);
    const y = Math.floor(height - 90 + rnd() * 80);
    const sz = [2, 2, 3][Math.floor(rnd() * 3)];
    const c = [TEAL, GREEN, TEXT][Math.floor(rnd() * 3)];
    out.push(`<rect x="${x}" y="${y}" width="${sz}" height="${sz}" fill="${c}"/>`);
  }
  out.push('</g>');
  return out.join('\n');
}

// Renders a real simple-icons vector glyph (24x24 viewBox) at (x,y) sized
// to `size`, scaled/translated so it isn't a hand-drawn low-res dot grid.
function vectorIcon(iconDef, x, y, size, color) {
  if (!iconDef) return '';
  const scale = size / 24;
  return `<g transform="translate(${x},${y}) scale(${scale})"><path d="${iconDef.path}" fill="${color || iconDef.hex}"/></g>`;
}

module.exports = {
  BG, BORDER, TEXT, LABEL, TEAL, GREEN, DIM, LANG_COLORS,
  esc, svgOpen, cardShell, svgClose, cornerDots, vectorIcon, wrapPixel, wrapMono,
};
