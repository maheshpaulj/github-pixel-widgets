const { TEXT, LABEL, TEAL, GREEN, BORDER, BG, esc, svgOpen, svgClose, cornerDots, RED, YELLOW, wrapPixel } = require('../lib/theme');
const portraitB64 = require('../lib/portrait-data');
const config = require('../config');

function layoutPanel(h, panelTextW) {
  const infoRows = [
    ['Location', h.location],
    ['Education', h.education],
    ['Languages', h.languages],
    ['Web', h.web],
    ['AI/ML', h.aiml],
    ['Cloud', h.cloud],
  ].map(([label, value]) => ({ label, lines: wrapPixel(value, 11, panelTextW) }));

  const contactRows = [
    ['Email', h.email],
    ['GitHub', h.github],
    ['LinkedIn', h.linkedin],
    ['Portfolio', h.portfolio],
  ];

  // name(22) + role(20) + divider gap(30) + each info row(24 + extra wrap
  // lines*15) + gap(32) + "Contact" heading(26) + each contact row(22)
  let height = 74 + 22 + 20 + 30;
  for (const row of infoRows) height += 32 + (row.lines.length - 1) * 15;
  height += 32 + contactRows.length * 22 + 20;

  return { infoRows, contactRows, height };
}

function render(h) {
  const portraitSize = 420;
  const padding = 40;
  const panelX = padding * 2 + portraitSize;
  const panelW = 480;
  const W = panelX + panelW;
  const panelTextW = panelW - 40;

  const { infoRows, contactRows, height: panelHeight } = layoutPanel(h, panelTextW);
  const H = Math.max(padding * 2 + portraitSize, panelHeight);

  let out = svgOpen(W, H);
  out += `<rect width="${W}" height="${H}" fill="${BG}"/>`;
  out += `<rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" fill="none" stroke="${BORDER}" stroke-width="1"/>`;

  // terminal titlebar spanning the full header, consistent with every widget below it
  out += `<rect x="0" y="0" width="${W}" height="34" fill="#12141f"/>`;
  out += `<line x1="0" y1="34" x2="${W}" y2="34" stroke="${BORDER}" stroke-width="1"/>`;
  out += `<circle cx="20" cy="17" r="5" fill="${RED}"/>`;
  out += `<circle cx="38" cy="17" r="5" fill="${YELLOW}"/>`;
  out += `<circle cx="56" cy="17" r="5" fill="${GREEN}"/>`;
  out += `<text x="80" y="22" font-size="11" fill="${TEXT}">mahesh@github:~$ whoami</text>`;

  out += cornerDots(W, H, 5, 120);

  const portraitH = Math.min(portraitSize - 34, H - padding - 34);
  out += `<image x="${padding}" y="${padding + 34}" width="${portraitSize}" height="${portraitH}" preserveAspectRatio="xMidYMid slice" href="data:image/webp;base64,${portraitB64}"/>`;
  out += `<rect x="${padding}" y="${padding + 34}" width="${portraitSize}" height="${portraitH}" fill="none" stroke="${BORDER}" stroke-width="1"/>`;

  let y = 74;
  out += `<text x="${panelX}" y="${y}" font-size="20" fill="${GREEN}">maheshpaulj</text>`;
  y += 22;
  out += `<text x="${panelX}" y="${y}" font-size="11" fill="${TEXT}">${esc(h.role)}</text>`;
  y += 20;
  out += `<line x1="${panelX}" y1="${y}" x2="${W - 40}" y2="${y}" stroke="${BORDER}" stroke-width="1"/>`;
  y += 30;

  for (const row of infoRows) {
    out += `<text x="${panelX}" y="${y}" font-size="11" fill="${LABEL}">${esc(row.label)}</text>`;
    let vy = y + 16;
    for (const line of row.lines) {
      out += `<text x="${panelX}" y="${vy}" font-size="11" fill="${TEXT}">${esc(line)}</text>`;
      vy += 15;
    }
    y += 32 + (row.lines.length - 1) * 15;
  }

  y += 6;
  out += `<line x1="${panelX}" y1="${y}" x2="${W - 40}" y2="${y}" stroke="${BORDER}" stroke-width="1"/>`;
  y += 26;
  out += `<text x="${panelX}" y="${y}" font-size="12" fill="${TEAL}">Contact</text>`;
  y += 26;

  for (const [label, value] of contactRows) {
    out += `<text x="${panelX}" y="${y}" font-size="11" fill="${LABEL}">${esc(label)}</text>`;
    out += `<text x="${panelX + 110}" y="${y}" font-size="11" fill="${TEXT}">${esc(value)}</text>`;
    y += 22;
  }

  out += svgClose;
  return out;
}

module.exports = (req, res) => {
  res.setHeader('Content-Type', 'image/svg+xml');
  // Portrait + facts rarely change, cache hard.
  res.setHeader('Cache-Control', 's-maxage=604800, stale-while-revalidate=2592000');
  res.status(200).send(render(config.header));
};
