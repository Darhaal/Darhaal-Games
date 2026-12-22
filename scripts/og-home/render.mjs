// usage: node render.mjs <og.html> <outdir> <variant[:lang]...>
// Writes <outdir>/og-<variant>-<lang>.png at 1200x630. Playwright is not a
// dependency of this project: point SHOT_PLAYWRIGHT at an installed copy.
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.SHOT_PLAYWRIGHT);
const [, , html, out, ...variants] = process.argv;
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
for (const spec of variants) { const [v, lang = 'en'] = spec.split(':');
  await page.goto(pathToFileURL(html).href + '?v=' + v + '&lang=' + lang);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${out}/og-${v}-${lang}.png` });
  console.log('saved', v);
}
await browser.close();
