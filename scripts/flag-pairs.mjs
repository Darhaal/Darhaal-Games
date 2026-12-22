/**
 * Compares every two flags in Flager the way the game does and writes
 * src/content/flagPairs.json — the look-alikes Flager's public page prints.
 *
 *   node scripts/flag-pairs.mjs
 *
 * Reads the pictures the game itself shows (flagcdn.com), stretched to its
 * canvas, and applies its rule: a pixel opens when each colour channel is
 * less than 45 away (src/components/FlagerGame.tsx). Run it after the list of
 * countries changes, or when a country changes its flag.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'src/content/flagPairs.json');

const WIDTH = 640;
const HEIGHT = 426;
const TOLERANCE = 45;
/** Pairs at or above this share are look-alikes. */
const ALIKE = 0.95;

const source = fs.readFileSync(path.join(ROOT, 'src/data/flager/countries.ts'), 'utf8');
const codes = [...source.matchAll(/^ {2}\w+: \{ code: "(\w+)"/gm)].map((m) => m[1]);

async function flag(code, attempt = 1) {
  try {
    const res = await fetch(`https://flagcdn.com/w640/${code}.png`);
    if (!res.ok) throw new Error(`${code}: HTTP ${res.status}`);
    return await sharp(Buffer.from(await res.arrayBuffer()))
      .resize(WIDTH, HEIGHT, { fit: 'fill' })
      .ensureAlpha()
      .raw()
      .toBuffer();
  } catch (error) {
    if (attempt === 3) throw error;
    return flag(code, attempt + 1);
  }
}

/** The share of `target` that naming `guess` opens. */
function opened(guess, target) {
  let open = 0;
  for (let i = 0; i < target.length; i += 4) {
    if (
      target[i + 3] >= 10 &&
      Math.abs(target[i] - guess[i]) < TOLERANCE &&
      Math.abs(target[i + 1] - guess[i + 1]) < TOLERANCE &&
      Math.abs(target[i + 2] - guess[i + 2]) < TOLERANCE
    ) open++;
  }
  return open / (WIDTH * HEIGHT);
}

const flags = {};
for (let i = 0; i < codes.length; i += 12) {
  await Promise.all(codes.slice(i, i + 12).map(async (code) => { flags[code] = await flag(code); }));
}

const alike = [];
for (let a = 0; a < codes.length; a++) {
  for (let b = a + 1; b < codes.length; b++) {
    const share = Math.min(opened(flags[codes[a]], flags[codes[b]]), opened(flags[codes[b]], flags[codes[a]]));
    if (share >= ALIKE) alike.push({ pair: [codes[a], codes[b]], percent: Math.floor(share * 1000) / 10 });
  }
}
alike.sort((x, y) => y.percent - x.percent);

fs.writeFileSync(OUT, `${JSON.stringify({ flags: codes.length, alike }, null, 2)}\n`);
console.log(`${codes.length} flags, ${alike.length} look-alike pairs → ${path.relative(ROOT, OUT)}`);
for (const { pair, percent } of alike) console.log(pair.join('–'), percent);

if (process.argv.includes('--example')) {
  const [guess, target] = process.argv.slice(process.argv.indexOf('--example') + 1);
  console.log(`${guess} opens ${(opened(flags[guess], flags[target]) * 100).toFixed(1)}% of ${target}`);
}
