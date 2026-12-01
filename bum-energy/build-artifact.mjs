// Turns index.html (a full document) into the content-only page the Claude Artifact
// publisher expects: head contents minus charset/viewport, then the body contents.
// Usage: node build-artifact.mjs <out-file>
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const out = process.argv[2];
if (!out) { console.error('Usage: node build-artifact.mjs <out-file>'); process.exit(1); }
const src = readFileSync(join(dirname(fileURLToPath(import.meta.url)), 'index.html'), 'utf8');
const head = src.match(/<head>([\s\S]*?)<\/head>/)[1]
  .replace(/^\s*<meta charset[^>]*>\s*$/m, '')
  .replace(/^\s*<meta name="viewport"[^>]*>\s*$/m, '');
const body = src.match(/<body>([\s\S]*?)<\/body>/)[1];
writeFileSync(out, head.trim() + '\n' + body.trim() + '\n');
console.log(`Wrote ${out}`);
