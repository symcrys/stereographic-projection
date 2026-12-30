// Release consistency: version, offline list, licence texts.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { VERSION } from '../src/version.ts';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const read = (p: string) => readFileSync(join(ROOT, p), 'utf8');
const sw = read('sw.ts');

test('version: semver, the same in src/version.ts and package.json; the service worker reads it', () => {
  assert.match(VERSION, /^\d+\.\d+\.\d+$/);
  assert.equal(JSON.parse(read('package.json')).version, VERSION);
  assert.match(read('CHANGELOG.md'), /^## \[Unreleased\]$/m);
  assert.match(sw, /^import \{ VERSION \} from '\.\/src\/version\.ts';$/m);
});

test('service worker: the offline list covers every kind of file in public/', () => {
  const pattern = read('vite.config.ts').match(/globPatterns: \['\*\*\/\*\.\{([^}]+)\}'\]/);
  assert.ok(pattern, 'globPatterns in vite.config.ts');
  const extensions = pattern[1].split(',');
  const walk: (dir: string) => string[] = (dir) => readdirSync(join(ROOT, dir)).flatMap((f) => {
    const p = join(dir, f);
    return statSync(join(ROOT, p)).isDirectory() ? walk(p) : [p];
  });
  for (const p of walk('public')) {
    if (/public[\\/](_headers|_redirects|licenses[\\/])/.test(p)) continue; // instructions to the host, licence texts
    assert.ok(extensions.includes(p.split('.').pop() ?? ''), `not offline: ${p}`);
  }
});

test('licences: the texts are those of the packages in use', () => {
  const fonts = new URL('./', import.meta.resolve('@symcrys/app-kit/fonts/fonts.css'));
  const names = readdirSync(fonts).filter((f) => f.startsWith('LICENSE'));
  assert.ok(names.length >= 3, `${names.length} licence texts in the package`);
  for (const f of names) assert.equal(read(`public/licenses/${f}`), readFileSync(new URL(f, fonts), 'utf8'), f);
  for (const name of ['symcrys', 'three']) assert.equal(read(`public/licenses/${name}.txt`), read(`node_modules/${name}/LICENSE`), name);
});

test('every page is served from its own cache entry and built', () => {
  const pages = JSON.parse((sw.match(/const PAGES = (\[[^\]]*\]);/) as RegExpMatchArray)[1].replace(/'/g, '"'));
  for (const p of readdirSync(ROOT).filter((f) => f.endsWith('.html'))) {
    assert.ok(pages.includes(p), `missing in PAGES (sw.ts): ${p}`);
    assert.ok(read('vite.config.ts').includes(`'${p}'`), `missing in vite.config.ts: ${p}`);
  }
});
