// Build the static site into public/ for Cloudflare Pages.
//
//   node build.js
//
// Only the files listed below are published. Everything else in the repo
// (functions/, d1/, wrangler.toml, docs) stays server-side or local.
// The Pages Function in functions/ is compiled separately by wrangler and
// must live at the project root, not inside public/.

const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const OUT = path.join(ROOT, 'public');

const ASSETS = ['index.html', 'manifest.json'];

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });

for (const file of ASSETS) {
  const src = path.join(ROOT, file);
  if (!fs.existsSync(src)) {
    console.error(`missing asset: ${file}`);
    process.exit(1);
  }
  fs.copyFileSync(src, path.join(OUT, file));
  console.log(`+ ${file}`);
}

console.log(`built ${ASSETS.length} files into public/`);
