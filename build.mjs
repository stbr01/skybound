// Cloudflare Pages: node build.mjs, output directory: dist
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const root = new URL('./', import.meta.url);
const out = new URL('dist/', root);
// Use the same release label for local play and deployment, including uncommitted builds.
const html = readFileSync(new URL('index.html', root), 'utf8');
const version = html.match(/<small id="version">(V\d+(?:\.\d+)+)<\/small>/)?.[1];
if (!version) throw new Error('Missing Skybound version in index.html');
mkdirSync(out, {recursive: true});
writeFileSync(new URL('index.html', out), html);
for (const [, file] of html.matchAll(/<script src="([\w-]+\.js)">/g)) {
  copyFileSync(new URL(file, root), new URL(file, out));
}
console.log(`Skybound ${version} → dist/`);
