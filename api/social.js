const { cardShell, svgClose, pixelIcon, svgOpen, BG, BORDER } = require('../lib/theme');
const pixelIcons = require('../lib/pixel-icon-data');
const config = require('../config');

// Deliberately NOT using cardShell here — a full terminal titlebar on a
// 56x56 icon badge would be all chrome and no icon. Same palette and
// border weight as every other widget, just a plain square badge instead.
function render(icon) {
  const W = 56;
  const H = 56;
  let out = svgOpen(W, H);
  out += `<rect width="${W}" height="${H}" fill="${BG}"/>`;
  out += `<rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" fill="none" stroke="${BORDER}" stroke-width="1"/>`;
  if (icon) {
    const size = 32;
    out += pixelIcon(icon, (W - size) / 2, (H - size) / 2, size, null);
  }
  out += svgClose;
  return out;
}

module.exports = (req, res) => {
  const slug = (req.query && req.query.icon) || '';
  const icon = pixelIcons[slug];
  res.setHeader('Content-Type', 'image/svg+xml');
  res.setHeader('Cache-Control', 's-maxage=86400, stale-while-revalidate=604800');
  res.status(200).send(render(icon));
};
