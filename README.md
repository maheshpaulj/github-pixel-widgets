# pixel-widgets

Live SVG widgets for maheshpaulj's GitHub profile README — one consistent "terminal window" theme throughout: same dark palette, the same embedded **Press Start 2P** pixel font on every line of text (titles and body, nothing mixed in), and every icon (real tech logos included) rendered as blocky pixel art instead of a smooth vector or a hand-drawn low-res guess.

Most endpoints compute their SVG **on every request** (with a short edge cache), so stats, star counts, and the contribution graph are always current, not a snapshot that only updates once a day.

## Preview

Rendered with sample data (real numbers once you deploy with your own `GH_TOKEN`):

![header](preview/header.png)

| | |
|---|---|
| ![stats](preview/stats.png) | ![skills](preview/skills.png) |
| ![achievements](preview/achievements.png) | ![projects](preview/projects.png) |

![contributions](preview/contributions.png)

![socials](preview/socials-row.png)

| Endpoint | Shows | Live? |
|---|---|---|
| `/api/header` | Portrait + neofetch-style info panel (role, location, stack, contact) | Facts from `config.js`, cached hard (portrait doesn't change) |
| `/api/stats` | Public repos, followers, **total stars summed across every owned repo**, top languages, each with a pixel icon | Yes, live GitHub REST data |
| `/api/skills` | Your stack, real logos pixelized into blocky icons, not smooth vectors or hand-drawn glyphs | Static list, edit `config.js` |
| `/api/contributions` | Your GitHub contribution calendar, recolored into the pixel palette | Yes, live GraphQL data |
| `/api/projects` | Featured Projects as a themed widget instead of plain markdown | Static list, edit `config.js` |
| `/api/achievements` | Just what matters: 2 papers + 1,000+ resumes generated. No stats clutter. | Static list, edit `config.js` |
| `/api/social?icon=<slug>` | One small badge per platform, so each can be wrapped in its own clickable link | Static, `hackerrank`\|`twitter`\|`linkedin`\|`instagram`\|`email` |

## Deploy (Vercel, free tier)

1. Push this folder as its own repo, e.g. `maheshpaulj/pixel-widgets`.
2. Go to [vercel.com/new](https://vercel.com/new) and import that repo. No build settings needed, it's plain serverless functions.
3. Add one environment variable in the Vercel project settings:
   - `GH_TOKEN` — a GitHub [personal access token](https://github.com/settings/tokens) (classic, **no scopes needed** for public data). Required for `/api/contributions` (GraphQL always needs auth) and raises the rate limit for `/api/stats`.
4. Deploy. Vercel gives you a URL like `https://pixel-widgets-yourname.vercel.app`.
5. In your profile `README.md`, replace every `YOUR-VERCEL-DOMAIN` with that real domain (the file shipped alongside this one is already wired up, just needs the find-and-replace).

You can also pass `?user=someoneelse` to `/api/stats` or `/api/contributions` if you ever want to point a widget at a different GitHub username.

## Editing your facts

Everything that isn't fetched live, your bio, stack, projects, and milestones, lives in one file: `config.js`. Edit it, push, Vercel redeploys automatically. You should not need to touch any file under `api/` or `lib/` again for a content change.

## Why a real browser was used to build this, not just a raster preview

Standard SVG-to-PNG tools (`cairosvg`, etc.) don't support embedded `@font-face` woff2 fonts, so a raster preview from one of those tools would show your system's fallback font, not Press Start 2P, even though the actual SVG is correct. Every screenshot in `preview/` was rendered through a real headless Chromium instance loading the SVG as GitHub itself would (as an `<img src="data:image/svg+xml;...">` or a plain `<img src=".../api/...">`), so what you see here is what your README will actually look like.

## Local preview

No build step and no runtime dependencies (font, icon, and portrait data are pre-extracted into `lib/*-data.js`, see below), so you can call a handler directly:

```bash
node -e "
const stats = require('./api/stats.js');
const req = { query: {} };
const res = { setHeader(){}, status(c){return this;}, send(b){ require('fs').writeFileSync('out.svg', b); } };
stats(req, res);
"
```

## Regenerating font/icon/portrait data

If you ever want to swap the pixel font, add a new skill icon, or update the portrait:

```bash
npm install simple-icons @fontsource/press-start-2p
node scripts/extract-assets.js   # font + real logo path data
python3 scripts/pixelize.py      # rasterizes logos into blocky bitmaps (needs cairosvg + Pillow)
```

This rewrites `lib/font-data.js`, `lib/icon-data.js` (raw vector paths, intermediate), and `lib/pixel-icon-data.js` (the blocky bitmaps actually used at render time). You can `npm uninstall` the packages afterward, nothing at runtime needs them.

To add a brand-new skill icon: add it to the `ICON_LIST` in `scripts/extract-assets.js`, add it to `glyphs.json` if it's not a brand logo (a hand-drawn glyph like the star/person/paper icons), then re-run both scripts and add the slug to `skills` in `config.js`.
