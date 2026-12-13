// Cloudflare Pages: node build.mjs, output directory: dist
import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = new URL('./', import.meta.url);
const out = new URL('dist/', root);
const git = (...args) => execFileSync('git', args, {cwd: fileURLToPath(root), encoding: 'utf8'}).trim();
const subject = git('log', '-1', '--format=%s');
// Only publish the version, never arbitrary commit text.
const version = subject.match(/\bv\d+(?:\.\d+)+\b/i)?.[0].toUpperCase() ?? git('rev-parse', '--short', 'HEAD');
const html = readFileSync(new URL('index.html', root), 'utf8');
mkdirSync(out, {recursive: true});
writeFileSync(new URL('index.html', out), html.replace(/<small id="version">[^<]*<\/small>/, `<small id="version">${version}</small>`));
for (const [, file] of html.matchAll(/<script src="([\w-]+\.js)">/g)) {
  copyFileSync(new URL(file, root), new URL(file, out));
}
console.log(`Skybound ${version} → dist/`);
