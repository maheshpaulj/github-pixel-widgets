const { BG, BORDER, TEXT, LABEL, TEAL, GREEN, DIM, LANG_COLORS, esc, cardShell, svgClose, cornerDots } = require('../lib/theme');
const config = require('../config');

const API = 'https://api.github.com';

async function ghFetch(path, params = {}) {
  const url = new URL(API + path);
  Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));
  const headers = { Accept: 'application/vnd.github+json' };
  if (process.env.GH_TOKEN) headers.Authorization = `Bearer ${process.env.GH_TOKEN}`;
  const res = await fetch(url, { headers });
  if (!res.ok) throw new Error(`GitHub API ${res.status} for ${path}`);
  return res.json();
}

async function fetchAllRepos(username) {
  let page = 1;
  const all = [];
  // GitHub caps this at 100/page; a profile with >a few hundred repos would
  // need real pagination limits, comfortably covers a normal dev profile.
  while (page <= 5) {
    const batch = await ghFetch(`/users/${username}/repos`, { per_page: 100, page, type: 'owner' });
    if (!batch.length) break;
    all.push(...batch);
    if (batch.length < 100) break;
    page += 1;
  }
  return all;
}

async function getStats(username) {
  const user = await ghFetch(`/users/${username}`);
  const repos = await fetchAllRepos(username);

  // "combine all stars in my profile" — sum across every owned repo,
  // not just what a single API page or one pinned repo shows.
  const totalStars = repos.reduce((sum, r) => sum + (r.stargazers_count || 0), 0);
  const totalForks = repos.reduce((sum, r) => sum + (r.forks_count || 0), 0);

  const langBytes = {};
  for (const r of repos) {
    if (!r.language || r.fork) continue;
    langBytes[r.language] = (langBytes[r.language] || 0) + Math.max(r.size, 1);
  }
  const total = Object.values(langBytes).reduce((a, b) => a + b, 0) || 1;
  const topLangs = Object.entries(langBytes)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([name, v]) => [name, Math.round((v * 100) / total)]);

  return {
    publicRepos: user.public_repos,
    followers: user.followers,
    totalStars,
    totalForks,
    topLangs,
  };
}

function render(stats) {
  const W = 460;
  const statsBottom = 66 + 3 * 32;
  const barY = statsBottom + 26;
  const legendY = barY + 32;
  const legendRows = Math.ceil(stats.topLangs.length / 2);
  const H = legendY + (legendRows - 1) * 22 + 34;

  let out = cardShell(W, H, 'GitHub Stats — live');
  out += cornerDots(W, H, 11);

  const rows = [
    ['Total Stars', stats.totalStars],
    ['Public Repos', stats.publicRepos],
    ['Followers', stats.followers],
  ];
  let y = 66;
  for (const [label, value] of rows) {
    out += `<rect x="24" y="${y - 12}" width="6" height="6" fill="${TEAL}"/>`;
    out += `<text x="40" y="${y}" class="mono" font-size="15" fill="${LABEL}">${esc(label)}</text>`;
    out += `<text x="${W - 24}" y="${y}" text-anchor="end" class="pixel" font-size="14" fill="${TEXT}">${esc(value)}</text>`;
    y += 32;
  }

  out += `<text x="24" y="${y + 6}" class="pixel" font-size="12" fill="${TEAL}">Top Languages</text>`;
  const barX = 24;
  const barW = W - 48;
  const barH = 12;
  let x = barX;
  for (const [name, pct] of stats.topLangs) {
    const segW = Math.max((barW * pct) / 100, 2);
    const color = LANG_COLORS[name] || DIM;
    out += `<rect x="${x.toFixed(1)}" y="${barY}" width="${segW.toFixed(1)}" height="${barH}" fill="${color}"/>`;
    x += segW;
  }

  stats.topLangs.forEach(([name, pct], i) => {
    const color = LANG_COLORS[name] || DIM;
    const row = Math.floor(i / 2);
    const cx = i % 2 === 0 ? barX : barX + (W - 48) / 2;
    const cy = legendY + row * 22;
    out += `<rect x="${cx}" y="${cy - 9}" width="8" height="8" fill="${color}"/>`;
    out += `<text x="${cx + 14}" y="${cy}" class="mono" font-size="12" fill="${TEXT}">${esc(name)} ${pct}%</text>`;
  });

  out += svgClose;
  return out;
}

module.exports = async (req, res) => {
  const username = (req.query && req.query.user) || config.username;
  try {
    const stats = await getStats(username);
    res.setHeader('Content-Type', 'image/svg+xml');
    // Cached at the edge for 30 min, then revalidated in the background —
    // "dynamic" but not hammering the GitHub API on every profile view.
    res.setHeader('Cache-Control', 's-maxage=1800, stale-while-revalidate=3600');
    res.status(200).send(render(stats));
  } catch (err) {
    res.setHeader('Content-Type', 'image/svg+xml');
    res.status(200).send(
      `<svg xmlns="http://www.w3.org/2000/svg" width="460" height="80"><rect width="460" height="80" fill="${BG}"/><text x="20" y="45" fill="${TEXT}" font-family="monospace" font-size="13">stats unavailable: ${esc(err.message)}</text></svg>`
    );
  }
};
