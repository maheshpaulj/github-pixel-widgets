/**
 * Regenerates lib/font-data.js and lib/icon-data.js from the
 * `simple-icons` and `@fontsource/press-start-2p` npm packages.
 *
 * Run this after `npm install simple-icons @fontsource/press-start-2p`.
 * Nothing at runtime depends on those packages, this script just bakes
 * their data into plain JS files so the deployed functions have zero
 * npm dependencies (faster cold starts, nothing to break on an upgrade).
 */
const fs = require('fs');
const path = require('path');

const FONT_FILE = path.join(
  __dirname,
  '..',
  'node_modules',
  '@fontsource',
  'press-start-2p',
  'files',
  'press-start-2p-latin-400-normal.woff2'
);

const ICON_LIST = [
  ['python', 'siPython', 'Python'],
  ['c', 'siC', 'C'],
  ['cplusplus', 'siCplusplus', 'C++'],
  ['openjdk', 'siOpenjdk', 'Java'],
  ['javascript', 'siJavascript', 'JavaScript'],
  ['typescript', 'siTypescript', 'TypeScript'],
  ['react', 'siReact', 'React'],
  ['nextdotjs', 'siNextdotjs', 'Next.js'],
  ['nodedotjs', 'siNodedotjs', 'Node.js'],
  ['fastapi', 'siFastapi', 'FastAPI'],
  ['firebase', 'siFirebase', 'Firebase'],
  ['docker', 'siDocker', 'Docker'],
  ['git', 'siGit', 'Git'],
  ['tailwindcss', 'siTailwindcss', 'TailwindCSS'],
  ['html5', 'siHtml5', 'HTML5'],
  ['yolo', 'siYolo', 'YOLO'],
  // Add more [slug, simple-icons key, label] rows here as needed, then
  // add the slug to `skills` in config.js.
];

function main() {
  const font = fs.readFileSync(FONT_FILE);
  fs.writeFileSync(
    path.join(__dirname, '..', 'lib', 'font-data.js'),
    `module.exports = ${JSON.stringify(font.toString('base64'))};\n`
  );

  const si = require('simple-icons');
  const out = {};
  for (const [slug, key, label] of ICON_LIST) {
    const icon = si[key];
    if (!icon) {
      console.warn(`skipped ${slug}: no simple-icons entry for ${key}`);
      continue;
    }
    out[slug] = { label, hex: '#' + icon.hex, path: icon.path };
  }
  fs.writeFileSync(
    path.join(__dirname, '..', 'lib', 'icon-data.js'),
    `module.exports = ${JSON.stringify(out)};\n`
  );

  console.log(`wrote font-data.js and icon-data.js (${Object.keys(out).length} icons)`);
}

main();
