const { TEXT, LABEL, TEAL, GREEN, BORDER, esc, cardShell, svgClose } = require('../lib/theme');
const config = require('../config');

const QUERY = `
query($login: String!) {
  user(login: $login) {
    contributionsCollection {
      contributionCalendar {
        totalContributions
        weeks {
          contributionDays {
            date
            contributionCount
          }
        }
      }
    }
  }
}`;

async function fetchCalendar(username) {
  if (!process.env.GH_TOKEN) {
    throw new Error('GH_TOKEN env var required for the GraphQL contributions API');
  }
  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.GH_TOKEN}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ query: QUERY, variables: { login: username } }),
  });
  if (!res.ok) throw new Error(`GitHub GraphQL ${res.status}`);
  const json = await res.json();
  if (json.errors) throw new Error(json.errors[0].message);
  return json.data.user.contributionsCollection.contributionCalendar;
}

// 5-step palette from the theme's dark bg up through teal/green, instead of
// GitHub's own green scale, so the graph matches the rest of the profile.
function levelColor(count, max) {
  if (count === 0) return '#1b1e29';
  const ratio = count / Math.max(max, 1);
  if (ratio < 0.25) return '#2f5f4f';
  if (ratio < 0.5) return '#3f8f74';
  if (ratio < 0.75) return '#7fd4d0';
  return '#8fd97f';
}

function render(calendar) {
  const weeks = calendar.weeks;
  const cell = 11;
  const gap = 3;
  const pad = 24;
  const W = pad * 2 + weeks.length * (cell + gap);
  const H = 66 + 7 * (cell + gap) + 26;

  const max = Math.max(...weeks.flatMap((w) => w.contributionDays.map((d) => d.contributionCount)), 1);

  let out = cardShell(W, H, 'user@maheshpaulj:~$ git log --graph --calendar');
  out += `<text x="24" y="${H - 12}" font-size="11" fill="${LABEL}">${calendar.totalContributions} contributions in the last year</text>`;

  weeks.forEach((week, wi) => {
    week.contributionDays.forEach((day, di) => {
      const x = pad + wi * (cell + gap);
      const y = 62 + di * (cell + gap);
      const color = levelColor(day.contributionCount, max);
      out += `<rect x="${x}" y="${y}" width="${cell}" height="${cell}" fill="${color}"><title>${esc(day.date)}: ${day.contributionCount}</title></rect>`;
    });
  });

  out += svgClose;
  return out;
}

module.exports = async (req, res) => {
  const username = (req.query && req.query.user) || config.username;
  try {
    const calendar = await fetchCalendar(username);
    res.setHeader('Content-Type', 'image/svg+xml');
    res.setHeader('Cache-Control', 's-maxage=3600, stale-while-revalidate=7200');
    res.status(200).send(render(calendar));
  } catch (err) {
    res.setHeader('Content-Type', 'image/svg+xml');
    res.status(200).send(
      `<svg xmlns="http://www.w3.org/2000/svg" width="720" height="80"><rect width="720" height="80" fill="#0d0f17"/><text x="20" y="45" fill="${TEXT}" font-family="monospace" font-size="13">contributions unavailable: ${esc(err.message)}</text></svg>`
    );
  }
};
