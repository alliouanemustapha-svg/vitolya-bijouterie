// Generates responsive, web-optimised images from the original assets.
// Usage: npm run images
// Inputs : source-images/photos/DSC095xx.JPG, source-images/logo-vitolya.png
// Outputs: assets/img/<slug>-<width>.webp, assets/brand/*
import sharp from 'sharp';
import { mkdir, access } from 'node:fs/promises';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1')), '..');
const SRC = path.join(ROOT, 'source-images');
const OUT_IMG = path.join(ROOT, 'assets', 'img');
const OUT_BRAND = path.join(ROOT, 'assets', 'brand');
const WIDTHS = [480, 960, 1600];
const ROYAL = { r: 12, g: 27, b: 77, alpha: 1 };

// Original file -> descriptive slug used by the site.
export const PHOTOS = {
  DSC09575: 'parure-buste',
  DSC09576: 'boucles-bague-buste',
  DSC09577: 'boucles-filigrane',
  DSC09578: 'collier-filigrane',
  DSC09579: 'collier-pendentif',
  DSC09580: 'collier-goutte',
  DSC09581: 'jonc-ecrin',
  DSC09582: 'bague-ecrin',
  DSC09583: 'jonc-detail',
  DSC09584: 'jonc-cisele',
  DSC09585: 'jonc-lumiere',
  DSC09586: 'jonc-profil',
  DSC09587: 'ecrins-vitrine',
  DSC09588: 'ecrins-duo',
  DSC09589: 'ecrins-ensemble',
  DSC09590: 'ecrins-presentation',
  DSC09591: 'ecrins-set',
  DSC09592: 'ecrins-vitrine-verre',
  DSC09593: 'ecrins-reflet',
  DSC09594: 'ecrin-bracelet',
};

const exists = (p) => access(p).then(() => true, () => false);

async function photos() {
  for (const [file, slug] of Object.entries(PHOTOS)) {
    const candidates = ['.JPG', '.jpg', '.jpeg', '.JPEG', '.png'].map((e) => path.join(SRC, 'photos', file + e));
    let input = null;
    for (const c of candidates) if (await exists(c)) { input = c; break; }
    if (!input) { console.warn(`  ! missing ${file}`); continue; }
    for (const w of WIDTHS) {
      await sharp(input).rotate().resize({ width: w, withoutEnlargement: true })
        .webp({ quality: w > 1000 ? 74 : 78, effort: 5 })
        .toFile(path.join(OUT_IMG, `${slug}-${w}.webp`));
    }
    // JPEG fallback for social sharing / very old browsers
    await sharp(input).rotate().resize({ width: 1200, withoutEnlargement: true })
      .jpeg({ quality: 80, mozjpeg: true }).toFile(path.join(OUT_IMG, `${slug}-1200.jpg`));
    console.log(`  ✓ ${file} -> ${slug}`);
  }
}

async function brand() {
  const logo = path.join(SRC, 'logo-vitolya.png');
  for (const w of [360, 720]) {
    await sharp(logo).resize({ width: w }).webp({ quality: 90, alphaQuality: 100 }).toFile(path.join(OUT_BRAND, `logo-vitolya-${w}.webp`));
    await sharp(logo).resize({ width: w }).png({ compressionLevel: 9, palette: true }).toFile(path.join(OUT_BRAND, `logo-vitolya-${w}.png`));
  }
  // Ink-blue version of the logo for ivory backgrounds (same shape, brand royal-blue ink)
  const { width: lw, height: lh } = await sharp(logo).metadata();
  const alpha = await sharp(logo).extractChannel('alpha').toBuffer();
  const ink = await sharp({ create: { width: lw, height: lh, channels: 3, background: { r: 19, g: 32, b: 77 } } })
    .joinChannel(alpha).png().toBuffer();
  for (const w of [360, 720]) {
    await sharp(ink).resize({ width: w }).webp({ quality: 90, alphaQuality: 100 }).toFile(path.join(OUT_BRAND, `logo-vitolya-ink-${w}.webp`));
  }
  // Diamond emblem cropped from the official logo (used for favicon & loader)
  const emblem = await sharp(logo).extract({ left: 738, top: 0, width: 126, height: 98 }).png().toBuffer();
  await sharp(emblem).toFile(path.join(OUT_BRAND, 'emblem.png'));
  for (const [size, name] of [[32, 'favicon-32.png'], [180, 'apple-touch-icon.png'], [512, 'icon-512.png']]) {
    const inner = Math.round(size * 0.66);
    const e = await sharp(emblem).resize({ width: inner, height: inner, fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).toBuffer();
    await sharp({ create: { width: size, height: size, channels: 4, background: ROYAL } })
      .composite([{ input: e, gravity: 'center' }]).png().toFile(path.join(OUT_BRAND, name));
  }
  // Open Graph image 1200x630
  const ogLogo = await sharp(logo).resize({ width: 760 }).toBuffer();
  await sharp({ create: { width: 1200, height: 630, channels: 4, background: ROYAL } })
    .composite([{ input: ogLogo, gravity: 'center' }]).jpeg({ quality: 88 }).toFile(path.join(OUT_BRAND, 'og-image.jpg'));
  console.log('  ✓ brand assets');
}

await mkdir(OUT_IMG, { recursive: true });
await mkdir(OUT_BRAND, { recursive: true });
console.log('Brand…'); await brand();
console.log('Photos…'); await photos();
