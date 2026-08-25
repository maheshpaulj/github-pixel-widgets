const { TEXT, BORDER, TEAL, esc, cardShell, svgClose, cornerDots, vectorIcon } = require('../lib/theme');
const icons = require('../lib/icon-data');
const config = require('../config');

function render(slugs) {
  const cols = 4;
  const cellW = 108;
  const cellH = 96;
  const pad = 20;
  const rows = Math.ceil(slugs.length / cols);
  const W = cols * cellW + pad * 2;
  const H = rows * cellH + 76;

  let out = cardShell(W, H, 'Stack');
  out += cornerDots(W, H, 22);

  slugs.forEach((slug, i) => {
    const icon = icons[slug];
    if (!icon) return;
    const col = i % cols;
    const row = Math.floor(i / cols);
    const cx = pad + col * cellW + cellW / 2;
    const cellTop = 62 + row * cellH;

    out += `<rect x="${pad + col * cellW + 6}" y="${cellTop}" width="${cellW - 12}" height="${cellH - 16}" fill="none" stroke="${BORDER}" stroke-width="1"/>`;
    out += vectorIcon(icon, cx - 18, cellTop + 12, 36, null); // real vector logo, not a dot grid
    out += `<text x="${cx}" y="${cellTop + 68}" text-anchor="middle" class="mono" font-size="11" fill="${TEXT}">${esc(icon.label)}</text>`;
  });

  out += svgClose;
  return out;
}

module.exports = (req, res) => {
  res.setHeader('Content-Type', 'image/svg+xml');
  res.setHeader('Cache-Control', 's-maxage=86400, stale-while-revalidate=604800');
  res.status(200).send(render(config.skills));
};
