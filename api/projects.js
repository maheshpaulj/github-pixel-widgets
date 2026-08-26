const { TEXT, LABEL, TEAL, BORDER, esc, cardShell, svgClose, cornerDots, pixelIcon, wrapPixel } = require('../lib/theme');
const pixelIcons = require('../lib/pixel-icon-data');
const config = require('../config');

function render(projects) {
  const W = 520;
  const textX = 56;
  const textW = W - textX - 24;
  const nameSize = 12;
  const stackSize = 10;
  const blurbSize = 11;
  const rowPadTop = 18;
  const rowPadBottom = 20;

  const wrapped = projects.map((p) => ({
    ...p,
    blurbLines: wrapPixel(p.blurb, blurbSize, textW),
  }));

  const rowHeights = wrapped.map(
    (p) => rowPadTop + nameSize + 8 + stackSize + 8 + p.blurbLines.length * (blurbSize + 6) + rowPadBottom
  );
  const H = 48 + rowHeights.reduce((a, b) => a + b, 0);

  let out = cardShell(W, H, 'user@maheshpaulj:~$ ls -la projects/');
  out += cornerDots(W, H, 44);

  let y = 52;
  wrapped.forEach((p, i) => {
    const rowH = rowHeights[i];
    out += pixelIcon(pixelIcons[p.icon] || pixelIcons.folder, 24, y + 6, 18, null);

    let ty = y + rowPadTop;
    out += `<text x="${textX}" y="${ty}" font-size="${nameSize}" fill="${TEXT}">${esc(p.name)}</text>`;
    ty += nameSize + 8;
    out += `<text x="${textX}" y="${ty}" font-size="${stackSize}" fill="${TEAL}">${esc(p.stack)}</text>`;
    ty += stackSize + 8;
    for (const line of p.blurbLines) {
      out += `<text x="${textX}" y="${ty}" font-size="${blurbSize}" fill="${LABEL}">${esc(line)}</text>`;
      ty += blurbSize + 6;
    }

    if (i < wrapped.length - 1) {
      out += `<line x1="24" y1="${y + rowH - 4}" x2="${W - 24}" y2="${y + rowH - 4}" stroke="${BORDER}" stroke-width="1"/>`;
    }
    y += rowH;
  });

  out += svgClose;
  return out;
}

module.exports = (req, res) => {
  res.setHeader('Content-Type', 'image/svg+xml');
  res.setHeader('Cache-Control', 's-maxage=86400, stale-while-revalidate=604800');
  res.status(200).send(render(config.projects));
};
