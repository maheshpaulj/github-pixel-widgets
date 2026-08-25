const { TEXT, LABEL, GREEN, BORDER, esc, cardShell, svgClose, cornerDots, wrapPixel, wrapMono } = require('../lib/theme');
const config = require('../config');

const API = 'https://api.github.com';

// Small hand-authored vector bullet icons (real paths, not a dot grid) —
// purely decorative markers next to each milestone row.
const BULLETS = {
  star: 'M12 2l2.9 6.6 7.1.6-5.4 4.7 1.6 7-6.2-3.8L6 21l1.6-7L2.2 9.2l7.1-.6L12 2z',
  paper: 'M6 2h9l5 5v15H6V2zm8 1.5V8h4.5L14 3.5zM8 13h8v1.5H8V13zm0 4h8v1.5H8V17zm0-8h4v1.5H8V9z',
  trophy: 'M6 3h12v3h3v2c0 2.5-2 4.5-4.5 4.7A5 5 0 0113 16.9V19h3v2H8v-2h3v-2.1A5 5 0 016.5 12.7 5.02 5.02 0 013 8V6h3V3zm0 5V5H4v3c0 1.4.9 2.6 2.2 3A5 5 0 016 8zm12 0a5 5 0 01-.2 3c1.3-.4 2.2-1.6 2.2-3V5h-2v3z',
  code: 'M8.5 6.5L3 12l5.5 5.5L9.9 16 5.8 12l4.1-4-1.4-1.5zm7 0L14.1 8l4.1 4-4.1 4 1.4 1.5L21 12 15.5 6.5z',
  check: 'M9 16.2L4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4z',
};

async function fetchTotalStars(username) {
  const headers = { Accept: 'application/vnd.github+json' };
  if (process.env.GH_TOKEN) headers.Authorization = `Bearer ${process.env.GH_TOKEN}`;
  let page = 1;
  let total = 0;
  while (page <= 5) {
    const res = await fetch(`${API}/users/${username}/repos?per_page=100&page=${page}&type=owner`, { headers });
    if (!res.ok) throw new Error(`GitHub API ${res.status}`);
    const batch = await res.json();
    if (!batch.length) break;
    total += batch.reduce((s, r) => s + (r.stargazers_count || 0), 0);
    if (batch.length < 100) break;
    page += 1;
  }
  return total;
}

function bulletIcon(name, x, y, size, color) {
  const path = BULLETS[name] || BULLETS.check;
  const scale = size / 24;
  return `<g transform="translate(${x},${y}) scale(${scale})"><path d="${path}" fill="${color}"/></g>`;
}

function render(rows) {
  const W = 520;
  const textX = 56;
  const textW = W - textX - 24;
  const headlineSize = 12;
  const subSize = 11;
  const lineGap = 18;
  const blockGap = 10;
  const rowPadTop = 20;
  const rowPadBottom = 22;

  // Pre-wrap every row so row height is computed from real content instead
  // of a fixed guess — this is what stopped headlines running off the card.
  const wrapped = rows.map((row) => ({
    ...row,
    headlineLines: wrapPixel(row.headline, headlineSize, textW),
    subLines: wrapMono(row.sub, subSize, textW),
  }));

  const rowHeights = wrapped.map(
    (r) => rowPadTop + r.headlineLines.length * lineGap + blockGap + r.subLines.length * (subSize + 6) + rowPadBottom
  );
  const H = 58 + rowHeights.reduce((a, b) => a + b, 0);

  let out = cardShell(W, H, 'Milestones');
  out += cornerDots(W, H, 33);

  let y = 66;
  wrapped.forEach((row, i) => {
    const rowH = rowHeights[i];
    out += bulletIcon(row.icon, 24, y + 4, 20, GREEN);

    let ty = y + rowPadTop;
    for (const line of row.headlineLines) {
      out += `<text x="${textX}" y="${ty}" class="pixel" font-size="${headlineSize}" fill="${TEXT}">${esc(line)}</text>`;
      ty += lineGap;
    }
    ty += blockGap - lineGap + (subSize + 6);
    for (const line of row.subLines) {
      out += `<text x="${textX}" y="${ty}" class="mono" font-size="${subSize}" fill="${LABEL}">${esc(line)}</text>`;
      ty += subSize + 6;
    }

    if (i < wrapped.length - 1) {
      out += `<line x1="24" y1="${y + rowH - 6}" x2="${W - 24}" y2="${y + rowH - 6}" stroke="${BORDER}" stroke-width="1"/>`;
    }
    y += rowH;
  });

  out += svgClose;
  return out;
}

module.exports = async (req, res) => {
  const username = (req.query && req.query.user) || config.username;
  let liveRow;
  try {
    const totalStars = await fetchTotalStars(username);
    liveRow = {
      icon: 'star',
      headline: `${totalStars} stars across all repos`,
      sub: 'live, combined across every owned repository',
    };
  } catch (err) {
    liveRow = { icon: 'star', headline: 'stars unavailable', sub: String(err.message) };
  }

  const rows = [liveRow, ...config.achievements];

  res.setHeader('Content-Type', 'image/svg+xml');
  res.setHeader('Cache-Control', 's-maxage=1800, stale-while-revalidate=3600');
  res.status(200).send(render(rows));
};
