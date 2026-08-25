# pixel-widgets

Live SVG widgets for [maheshpaulj's GitHub profile README](https://github.com/maheshpaulj/maheshpaulj), styled to match the pixel-matrix header (same palette, same embedded **Press Start 2P** pixel font, real vector logos instead of low-res icon grids).

Each endpoint computes its SVG **on every request** (with a short edge cache), so stats, star counts, and the contribution graph are always current, not a snapshot that only updates once a day.

## Preview

Rendered with sample data (real numbers once you deploy with your own `GH_TOKEN`):

| | |
|---|---|
| ![stats](preview/stats.png) | ![skills](preview/skills.png) |
| ![achievements](preview/achievements.png) | ![contributions](preview/contributions.png) |

| Endpoint | Shows |
|---|---|
| `/api/stats` | Public repos, followers, **total stars summed across every owned repo**, top languages |
| `/api/achievements` | Live total-star row + your milestones (papers, projects) from `config.js` |
| `/api/skills` | Your stack, real vector logos via `simple-icons`, not hand-drawn glyphs |
| `/api/contributions` | Your GitHub contribution calendar, recolored into the pixel palette |

## Deploy (Vercel, free tier)

1. Push this folder as its own repo, e.g. `maheshpaulj/pixel-widgets`.
2. Go to [vercel.com/new](https://vercel.com/new) and import that repo. No build settings needed, it's plain serverless functions.
3. Add one environment variable in the Vercel project settings:
   - `GH_TOKEN` — a GitHub [personal access token](https://github.com/settings/tokens) (classic, **no scopes needed** for public data). Required for `/api/contributions` (GraphQL always needs auth) and raises the rate limit for the others.
4. Deploy. Vercel gives you a URL like `https://pixel-widgets-yourname.vercel.app`.
5. In your profile `README.md`, point the image tags at it:
   ```md
   ![Stats](https://pixel-widgets-yourname.vercel.app/api/stats)
   ![Achievements](https://pixel-widgets-yourname.vercel.app/api/achievements)
   ![Skills](https://pixel-widgets-yourname.vercel.app/api/skills)
   ![Contributions](https://pixel-widgets-yourname.vercel.app/api/contributions)
   ```
   (already wired up this way in the README.md shipped alongside this — just swap in your real domain).

You can also pass `?user=someoneelse` to any endpoint if you ever want to point a widget at a different GitHub username.

## Editing your achievements

Personal facts (papers, project milestones, the skills list) aren't fetched from anywhere, they live in `config.js`. Edit that file, push, Vercel redeploys automatically. The one row that's NOT in there is total stars, that's fetched live in `api/achievements.js`.

## Local preview

No build step and no runtime dependencies (the font and icon data are pre-extracted into `lib/font-data.js` and `lib/icon-data.js` at build time, see below), so you can call a handler directly:

```bash
node -e "
const stats = require('./api/stats.js');
const req = { query: {} };
const res = { setHeader(){}, status(c){return this;}, send(b){ require('fs').writeFileSync('out.svg', b); } };
stats(req, res);
"
```

## Regenerating font/icon data

If you ever want to swap the pixel font or add a skill icon not already in `lib/icon-data.js`:

```bash
npm install simple-icons @fontsource/press-start-2p
node scripts/extract-assets.js
```

This re-writes `lib/font-data.js` and `lib/icon-data.js`, then you can `npm uninstall` those packages again since nothing at runtime needs them.
