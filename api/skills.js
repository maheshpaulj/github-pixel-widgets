const { TEXT, BORDER, esc, cardShell, svgClose, cornerDots, pixelIcon } = require('../lib/theme');
const pixelIcons = require('../lib/pixel-icon-data');
const config = require('../config');

function render(slugs) {
  const cols = 4;
  const cellW = 108;
  const cellH = 92;
  const pad = 20;
  const rows = Math.ceil(slugs.length / cols);
  const W = cols * cellW + pad * 2;
  const H = rows * cellH + 66;

  let out = cardShell(W, H, 'user@maheshpaulj:~$ cat stack.txt');
  out += cornerDots(W, H, 22);

  slugs.forEach((slug, i) => {
    const icon = pixelIcons[slug];
    if (!icon) return;
    const col = i % cols;
    const row = Math.floor(i / cols);
    const cx = pad + col * cellW + cellW / 2;
    const cellTop = 52 + row * cellH;

    out += `<rect x="${pad + col * cellW + 6}" y="${cellTop}" width="${cellW - 12}" height="${cellH - 14}" fill="none" stroke="${BORDER}" stroke-width="1"/>`;
    out += pixelIcon(icon, cx - 17, cellTop + 10, 34, null);
    out += `<text x="${cx}" y="${cellTop + 66}" text-anchor="middle" font-size="10" fill="${TEXT}">${esc(icon.label)}</text>`;
  });

  out += svgClose;
  return out;
}

module.exports = (req, res) => {
  res.setHeader('Content-Type', 'image/svg+xml');
  res.setHeader('Cache-Control', 's-maxage=86400, stale-while-revalidate=604800');
  res.status(200).send(render(config.skills));
};
