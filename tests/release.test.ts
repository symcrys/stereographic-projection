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

test('version: semver, the same in src/version.ts and package.json, from the first release on also in CHANGELOG.md and CITATION.cff; the service worker reads it', () => {
  assert.match(VERSION, /^\d+\.\d+\.\d+$/);
  assert.equal(JSON.parse(read('package.json')).version, VERSION);
  const log = read('CHANGELOG.md'), citation = read('CITATION.cff');
  assert.match(log, /^## \[Unreleased\]$/m);
  const [, last, date] = log.match(/^## \[(\d+\.\d+\.\d+)\] - (\d{4}-\d{2}-\d{2})$/m) ?? [];
  if (last) assert.equal(last, VERSION, 'CHANGELOG.md');
  assert.equal(citation.match(/^version: (.*)$/m)?.[1], last, 'CITATION.cff: version');
  assert.equal(citation.match(/^date-released: (.*)$/m)?.[1], date, 'CITATION.cff: date-released');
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

test('a release tag publishes to the production environment on Cloudflare', () => {
  const deploy = read('.github/workflows/deploy.yml');
  assert.match(deploy, /tags:\n\s+- 'v\*\.\*\.\*'/);
  assert.match(deploy, /environment:\n\s+name: production/);
  assert.match(deploy, /wrangler" deploy --env production\n/);
  assert.match(read('wrangler.jsonc'), /"production": \{\s+"name": "stereographic-projection",/);
});

test('discoverability: title and description of each page are the same in Open Graph and JSON-LD, in both languages', () => {
  for (const p of readdirSync(ROOT).filter((f) => f.endsWith('.html'))) {
    const html = read(p);
    const [, titleDe, title] = html.match(/<title(?: data-de="([^"]*)")?>([^<]*)</) as RegExpMatchArray;
    const meta = (key: string) => {
      const m = html.match(new RegExp(`<meta (?:name|property)="${key}" content="([^"]*)"(?: data-de-content="([^"]*)")?>`));
      assert.ok(m, `${p}: ${key}`);
      return [m[1], m[2]];
    };
    const address = `https://symcrys.org/stereographic-projection/${p === 'index.html' ? '' : p}`;
    assert.deepEqual(meta('og:title'), [title, titleDe], p);
    assert.deepEqual(meta('og:description'), meta('description'), p);
    assert.equal(meta('og:url')[0], address);
    assert.ok(html.includes(`<link rel="canonical" href="${address}">`), `${p}: canonical`);
    const data = JSON.parse((html.match(/<script type="application\/ld\+json">([^]*?)<\/script>/) as RegExpMatchArray)[1]);
    assert.deepEqual([data.name, data.description, data.url], [title, meta('description')[0], address], p);
    // files named in the head are in public/
    for (const [, file] of html.matchAll(/(?:href|content)="(?:https:\/\/symcrys\.org\/stereographic-projection\/)?(icons\/[^"]+)"/g)) {
      assert.ok(statSync(join(ROOT, 'public', file)).isFile(), `${p}: ${file}`);
    }
  }
});
