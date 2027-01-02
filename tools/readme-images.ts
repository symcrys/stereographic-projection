// Pictures for the README (docs/screenshot.png, docs/readme/) and the preview picture of shared links
// (docs/social-preview.png for GitHub, public/icons/preview.png for Open Graph). Every picture is a view of the built
// app or of the notes, quiz or help page through its address, optionally only a part of it (CSS selector).
//
//   npm run readme-images            (builds first)
//
// Needs Playwright with Chromium; with CHROMIUM_PATH=<path> another Chromium.

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import type { AddressInfo } from 'node:net';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { server } from '@symcrys/app-kit/tools/server.js';

const ROOT = fileURLToPath(new URL('..', import.meta.url));

/**
 * file: path in the repository; page: default index.html; address: what follows the page name; crop: selector, else the
 * whole window; width, height: window in CSS pixels.
 */
type Picture = { file: string, page?: string, address: string, crop?: string, width?: number, height?: number };

const STEREOGRAM = '#image-a', SPACE = '.p-b .stage';
const PICTURES: Picture[] = [
  { file: 'docs/screenshot.png', address: '#m=forms&g=m-3m&ex=galena' },
  // Point groups
  { file: 'docs/readme/group-stereogram.png', address: '#m=group&g=m-3m&hands=1', crop: STEREOGRAM },
  { file: 'docs/readme/group-3d.png', address: '#m=group&g=4mm', crop: SPACE },
  { file: 'docs/readme/group-face-unit.png', address: '#m=group&g=-3m1&au=1', crop: STEREOGRAM },
  // Crystal forms
  { file: 'docs/readme/forms-quartz.png', address: '#m=forms&g=321&ex=quartz-left&indices=0&elements=0', crop: SPACE },
  { file: 'docs/readme/forms-open.png', address: '#m=forms&g=4mm&f=1,0,1&open=1', crop: SPACE },
  { file: 'docs/readme/forms-distortion.png', address: '#m=forms&g=m-3m&f=1,1,1&distort=111&factor=1.6&indices=0&elements=0', crop: SPACE },
  // Zones
  { file: 'docs/readme/zones-circles.png', address: '#m=zones&g=m-3m&ex=galena&zones=0,0,1;1,1,1', crop: STEREOGRAM },
  { file: 'docs/readme/zones-3d.png', address: '#m=zones&g=m-3m&ex=galena&sel=1,0,0;1,1,1&zedges=1', crop: SPACE },
  { file: 'docs/readme/zones-angle.png', address: '#m=zones&g=mmm&ex=topaz&tool=angle&sel=1,1,0;0,0,1', crop: STEREOGRAM },
  // Learn, notes, quiz, help
  { file: 'docs/readme/learn.png', address: '#unit=9', width: 1440, height: 860 },
  { file: 'docs/readme/notes.png', page: 'notes.html', address: '#fig-proj', width: 1280, height: 800 },
  { file: 'docs/readme/quiz.png', page: 'quiz.html', address: '', width: 1280, height: 800 },
  { file: 'docs/readme/help.png', page: 'help.html', address: '#group-stereogram', width: 1280, height: 800 },
];

const SIZE = { width: 1440, height: 860 };

const data = (file: string) => `data:image/png;base64,${readFileSync(file).toString('base64')}`;
const font = (name: string) => readFileSync(new URL(`./${name}`, import.meta.resolve('@symcrys/app-kit/fonts/fonts.css'))).toString('base64');

/** The preview picture (1280 × 640, the size GitHub asks for): name and address of the app beside two drawings. */
const preview = (left: string, right: string) => `<!doctype html><style>
@font-face { font-family: Sans; font-weight: 400; src: url(data:font/woff2;base64,${font('ibm-plex-sans-latin-400-normal.woff2')}) }
@font-face { font-family: Sans; font-weight: 600; src: url(data:font/woff2;base64,${font('ibm-plex-sans-latin-600-normal.woff2')}) }
@font-face { font-family: Mono; src: url(data:font/woff2;base64,${font('ibm-plex-mono-latin-400-normal.woff2')}) }
body { margin: 0; width: 1280px; height: 640px; position: relative; background: #ebeff2; color: #151c23; font-family: Sans }
div { position: absolute; left: 64px; top: 182px }
h1 { margin: 0; font-size: 50px; font-weight: 600; line-height: 54px }
p { margin: 24px 0 0; font-size: 22.5px; line-height: 32px; color: #414b55 }
code { display: block; margin-top: 24px; font: 18.5px Mono; color: #0d5fb0 }
img { position: absolute; box-sizing: border-box; width: 342px; height: 342px; padding: 16px; object-fit: contain; background: #fff; border: 1px solid #d5dbe1; border-radius: 14px }
</style><div><h1>Stereographic<br>Projection</h1><p>The 32 point groups and their<br>crystal forms – stereogram and<br>3D construction side by side.</p>
<code>symcrys.org/stereographic-projection</code></div>
<img src="${left}" style="left: 540px; top: 90px"><img src="${right}" style="left: 900px; top: 210px">`;

const srv = await server(join(ROOT, 'dist'));
const base = `http://127.0.0.1:${(srv.address() as AddressInfo).port}/`;
const browser = await chromium.launch({
  ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}),
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
});
try {
  for (const p of PICTURES) {
    const { width, height } = { ...SIZE, ...p };
    const ctx = await browser.newContext({ locale: 'en', colorScheme: 'light', viewport: { width, height }, deviceScaleFactor: 1.5, serviceWorkers: 'block', reducedMotion: 'reduce' });
    const page = await ctx.newPage();
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(base + (p.page ?? 'index.html') + p.address, { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    await page.mouse.move(0, 0);
    await page.waitForTimeout(600);
    if (errors.length) throw new Error(`${p.file}: ${errors.join('; ')}`);
    const path = join(ROOT, p.file);
    mkdirSync(dirname(path), { recursive: true });
    // a drawing without the buttons that lie on it
    if (p.crop) {
      await page.addStyleTag({ content: '.chips3d, .zoomtools { visibility: hidden; }' });
      const box = await page.locator(p.crop).first().boundingBox();
      if (!box) throw new Error(`${p.file}: nothing at ${p.crop}`);
      // without the border and the rounded corners of the panel
      const edge = p.crop === STEREOGRAM ? 4 : 8;
      const clip = { x: box.x + edge, y: box.y + edge, width: box.width - 2 * edge, height: box.height - 2 * edge };
      await page.screenshot({ path, animations: 'disabled', clip });
    } else await page.screenshot({ path, animations: 'disabled' });
    console.log(p.file);
    await ctx.close();
  }
  const page = await browser.newPage({ viewport: { width: 1280, height: 640 } });
  await page.setContent(preview(data(join(ROOT, 'docs/readme/group-stereogram.png')), data(join(ROOT, 'docs/readme/forms-quartz.png'))));
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: join(ROOT, 'docs/social-preview.png') });
  copyFileSync(join(ROOT, 'docs/social-preview.png'), join(ROOT, 'public/icons/preview.png'));
  console.log('docs/social-preview.png, public/icons/preview.png');
} finally {
  await browser.close();
  srv.close();
}
