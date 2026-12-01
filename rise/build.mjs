// Builds the single-page Rise store into rise/dist/ (index.html + images/).
//   node rise/build.mjs
// The page is plain HTML/CSS/JS with no dependencies, so dist/ can be hosted anywhere
// or published as a Claude Artifact (publish dist/index.html with images/* as files).
import { readFileSync, writeFileSync, mkdirSync, readdirSync, copyFileSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const dist = join(root, 'dist');
rmSync(dist, { recursive: true, force: true });
mkdirSync(join(dist, 'images'), { recursive: true });

const [, logo] = readFileSync(join(root, 'site/logo-path.txt'), 'utf8').trim().split('|');
const html = readFileSync(join(root, 'site/index.html'), 'utf8').replace('__LOGO__', logo);
if (html.includes('__LOGO__')) throw new Error('logo placeholder left in page');
writeFileSync(join(dist, 'index.html'), html);

const images = readdirSync(join(root, 'site/images')).filter((f) => f.endsWith('.webp'));
for (const f of images) copyFileSync(join(root, 'site/images', f), join(dist, 'images', f));
console.log(`dist/index.html (${(html.length / 1024).toFixed(1)} KB) + ${images.length} images`);
