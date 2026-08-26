const { TEXT, LABEL, BORDER, esc, cardShell, svgClose, cornerDots, pixelIcon, wrapPixel } = require('../lib/theme');
const pixelIcons = require('../lib/pixel-icon-data');
const config = require('../config');

function render(rows) {
  const W = 500;
  const textX = 56;
  const textW = W - textX - 24;
  const headlineSize = 12;
  const subSize = 11;
  const lineGap = 17;
  const blockGap = 8;
  const rowPadTop = 18;
  const rowPadBottom = 20;

  const wrapped = rows.map((row) => ({
    ...row,
    headlineLines: wrapPixel(row.headline, headlineSize, textW),
    subLines: wrapPixel(row.sub, subSize, textW),
  }));

  const rowHeights = wrapped.map(
    (r) => rowPadTop + r.headlineLines.length * lineGap + blockGap + r.subLines.length * (subSize + 6) + rowPadBottom
  );
  const H = 48 + rowHeights.reduce((a, b) => a + b, 0);

  let out = cardShell(W, H, 'user@maheshpaulj:~$ cat notes.log');
  out += cornerDots(W, H, 33);

  let y = 52;
  wrapped.forEach((row, i) => {
    const rowH = rowHeights[i];
    out += pixelIcon(pixelIcons[row.icon], 24, y + 6, 18, null);
    let ty = y + rowPadTop;
    for (const line of row.headlineLines) {
      out += `<text x="${textX}" y="${ty}" font-size="${headlineSize}" fill="${TEXT}">${esc(line)}</text>`;
      ty += lineGap;
    }
    ty += blockGap - lineGap + (subSize + 6);
    for (const line of row.subLines) {
      out += `<text x="${textX}" y="${ty}" font-size="${subSize}" fill="${LABEL}">${esc(line)}</text>`;
      ty += subSize + 6;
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
  res.status(200).send(render(config.achievements));
};
