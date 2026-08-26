const fontB64 = require('./font-data');

const BG = '#0d0f17';
const BORDER = '#2a2d3a';
const TEXT = '#e8e6e1';
const LABEL = '#e6a15c';
const TEAL = '#7fd4d0';
const GREEN = '#8fd97f';
const DIM = '#565a6e';
const RED = '#e5707a';   // terminal "close" dot
const YELLOW = '#e6c15c'; // terminal "minimize" dot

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

// One font, everywhere — Press Start 2P, embedded as base64 woff2 so it
// survives GitHub's image proxy (which won't fetch an external @font-face
// url()). Using it for both titles and body text is the point: the old
// version mixed it with a plain monospace for labels, which read as
// inconsistent. Character width is close to 0.98em, used by wrapPixel().
const FONT_FACE = `
@font-face {
  font-family: 'Press Start 2P';
  src: url(data:font/woff2;base64,${fontB64}) format('woff2');
}
text { font-family: 'Press Start 2P', monospace; }
`;

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

const PIXEL_CHAR_RATIO = 0.98;

function wrapPixel(text, fontSize, maxWidth) {
  const charW = fontSize * PIXEL_CHAR_RATIO;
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

function textWidth(text, fontSize) {
  return String(text).length * fontSize * PIXEL_CHAR_RATIO;
}

function svgOpen(width, height) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><style>${FONT_FACE}</style>`;
}

// Terminal-window card shell: three "traffic light" dots top-left and a
// prompt-style title bar (user@host:~$ command), instead of a plain label —
// this is the "crazy linux terminal setup" framing applied consistently
// to every widget on the profile.
function cardShell(width, height, promptTitle) {
  let out = svgOpen(width, height);
  out += `<rect width="${width}" height="${height}" fill="${BG}"/>`;
  out += `<rect x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" fill="none" stroke="${BORDER}" stroke-width="1"/>`;
  out += `<rect x="0" y="0" width="${width}" height="34" fill="#12141f"/>`;
  out += `<line x1="0" y1="34" x2="${width}" y2="34" stroke="${BORDER}" stroke-width="1"/>`;
  out += `<circle cx="20" cy="17" r="5" fill="${RED}"/>`;
  out += `<circle cx="38" cy="17" r="5" fill="${YELLOW}"/>`;
  out += `<circle cx="56" cy="17" r="5" fill="${GREEN}"/>`;
  const titleSize = 11;
  const availW = width - 80 - 16;
  const maxChars = Math.max(Math.floor(availW / (titleSize * PIXEL_CHAR_RATIO)), 4);
  const title = promptTitle.length > maxChars ? `${promptTitle.slice(0, maxChars - 1)}\u2026` : promptTitle;
  out += `<text x="80" y="22" font-size="${titleSize}" fill="${TEXT}">${esc(title)}</text>`;
  return out;
}

const svgClose = '</svg>\n';

// Deterministic faint scatter, echoing the header portrait's dot texture.
function cornerDots(width, height, seed = 1, count = 70) {
  let s = seed;
  const rnd = () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
  const out = ['<g opacity="0.08">'];
  for (let i = 0; i < count; i++) {
    const x = Math.floor(width - 150 + rnd() * 140);
    const y = Math.floor(height - 80 + rnd() * 60);
    const sz = [2, 2, 3][Math.floor(rnd() * 3)];
    const c = [TEAL, GREEN, TEXT][Math.floor(rnd() * 3)];
    out.push(`<rect x="${x}" y="${y}" width="${sz}" height="${sz}" fill="${c}"/>`);
  }
  out.push('</g>');
  return out.join('\n');
}

// Renders a blocky pixel-art icon from pre-baked bitmap data (see
// lib/pixel-icon-data.js) — real logo silhouettes rasterized down and
// read back as filled/empty cells, not a hand-drawn low-res approximation
// and not a smoothed vector that clashes with the rest of the theme.
function pixelIcon(iconDef, x, y, size, color) {
  if (!iconDef) return '';
  const grid = iconDef.grid;
  const cell = size / grid;
  const fill = color || iconDef.hex;
  let out = `<g transform="translate(${x},${y})">`;
  iconDef.bitmap.forEach((row, ry) => {
    let rx = 0;
    while (rx < row.length) {
      if (row[rx] === '#') {
        let run = 1;
        while (row[rx + run] === '#') run += 1;
        out += `<rect x="${(rx * cell).toFixed(2)}" y="${(ry * cell).toFixed(2)}" width="${(run * cell).toFixed(2)}" height="${cell.toFixed(2)}" fill="${fill}"/>`;
        rx += run;
      } else {
        rx += 1;
      }
    }
  });
  out += '</g>';
  return out;
}

module.exports = {
  BG, BORDER, TEXT, LABEL, TEAL, GREEN, DIM, RED, YELLOW, LANG_COLORS,
  esc, svgOpen, cardShell, svgClose, cornerDots, pixelIcon, wrapPixel, textWidth,
};
