// Checks the built app: the offline list in the service worker covers every file in dist/ and names none that is
// missing (otherwise cache.addAll() fails and the new version does not install).
//
//   node tools/check-build.ts   (after npm run build)

import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const DIST = fileURLToPath(new URL('../dist', import.meta.url));
const sw = readFileSync(join(DIST, 'sw.js'), 'utf8');
const list = [...sw.matchAll(/["']?url["']?:\s*["'`]([^"'`]+)["'`]/g)].map((m) => m[1]);

const walk: (dir: string) => string[] = (dir) => readdirSync(dir).flatMap((f) => {
  const p = join(dir, f);
  return statSync(p).isDirectory() ? walk(p) : [relative(DIST, p).split('\\').join('/')];
});
// not offline: the service worker itself, instructions to Cloudflare, licence texts, the PDF (comes from the network)
const without = /^(sw\.js|_headers|_redirects|notes(\.de)?\.pdf|licenses\/.*)$/;
const isMissing = walk(DIST).filter((p) => !without.test(p) && !list.includes(p));
const excess = list.filter((p) => !existsSync(join(DIST, p)));

for (const p of isMissing) console.error(`missing in the offline list: ${p}`);
for (const p of excess) console.error(`in the offline list but missing: ${p}`);
if (!list.length) console.error('no offline list found in dist/sw.js');
if (isMissing.length || excess.length || !list.length) process.exit(1);
console.log(`offline list complete: ${list.length} files`);
