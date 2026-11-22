// Builds the social preview images (1200×630) from the portrait, one per language.
// Run: node scripts/og-image.mjs  → public/images/og/parsa-alizadeh{,-fa,-tr}.png
import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';

const W = 1200, H = 630;
const photoW = 430;
const C = { bg: '#060607', text: '#edeae3', dim: '#85817a', soft: '#aaa69d', ember: '#ff5a1f' };
const serif = 'font-family="Georgia, Times New Roman, serif"';
const sans = 'font-family="Segoe UI, Tahoma, Helvetica, Arial, sans-serif"';
const mono = 'font-family="Consolas, Menlo, Segoe UI, monospace"';

await mkdir('public/images/og', { recursive: true });

const photo = await sharp('public/images/parsa-alizadeh.jpg').resize(photoW, H, { fit: 'cover', position: 'attention' }).grayscale().toBuffer();

// The photo fades into the black stage on its inner edge.
const fade = innerEdgeOnRight =>
  Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${photoW}" height="${H}">
  <defs><linearGradient id="f" x1="${innerEdgeOnRight ? 1 : 0}" x2="${innerEdgeOnRight ? 0 : 1}" y1="0" y2="0"><stop offset="0" stop-color="${C.bg}"/><stop offset=".55" stop-color="${C.bg}" stop-opacity="0"/></linearGradient></defs>
  <rect width="${photoW}" height="${H}" fill="url(#f)"/></svg>`);

const email = 'parsa.alizadeh.inet@gmail.com';
const stage = cx => `<defs><radialGradient id="g"><stop offset="0" stop-color="${C.ember}" stop-opacity=".3"/><stop offset="1" stop-color="${C.ember}" stop-opacity="0"/></radialGradient></defs>
  <rect width="${W}" height="${H}" fill="${C.bg}"/><circle cx="${cx}" cy="330" r="420" fill="url(#g)"/>`;

// Latin cards: text on the left, photo on the right.
const latin = line => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  ${stage(700)}
  <circle cx="80" cy="96" r="7" fill="${C.ember}"/>
  <text x="104" y="104" ${mono} font-size="22" letter-spacing="3" fill="${C.dim}">${line}</text>
  <text x="68" y="300" ${serif} font-size="150" letter-spacing="-4" fill="${C.text}">Parsa</text>
  <text x="128" y="440" ${serif} font-size="150" font-style="italic" letter-spacing="-4" fill="${C.ember}">Alizadeh</text>
  <text x="72" y="556" ${mono} font-size="22" fill="${C.soft}">${email}</text>
</svg>`;

// Persian card: mirrored, photo on the left and right-to-left text on the right; the Latin name stays below.
const right = W - 72;
const persian = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  ${stage(500)}
  <circle cx="${right - 8}" cy="96" r="7" fill="${C.ember}"/>
  <text x="${right - 32}" y="106" text-anchor="start" direction="rtl" ${sans} font-size="26" fill="${C.dim}">توسعه‌دهنده‌ی نرم‌افزار · وب، موبایل و هوش مصنوعی</text>
  <text x="${right}" y="290" text-anchor="start" direction="rtl" ${sans} font-size="128" font-weight="700" fill="${C.text}">پارسا</text>
  <text x="${right}" y="430" text-anchor="start" direction="rtl" ${sans} font-size="128" font-weight="700" fill="${C.ember}">علیزاده</text>
  <text x="${right}" y="500" text-anchor="end" ${serif} font-size="34" font-style="italic" fill="${C.soft}">Parsa Alizadeh</text>
  <text x="${right}" y="556" text-anchor="end" ${mono} font-size="22" fill="${C.soft}">${email}</text>
</svg>`;

const cards = [
  { file: 'parsa-alizadeh.png', svg: latin('SOFTWARE DEVELOPER · WEB, MOBILE &amp; AI'), photoLeft: W - photoW },
  { file: 'parsa-alizadeh-tr.png', svg: latin('YAZILIM GELİŞTİRİCİ · WEB, MOBİL, YAPAY ZEKÂ'), photoLeft: W - photoW },
  { file: 'parsa-alizadeh-fa.png', svg: persian, photoLeft: 0 }
];

for (const { file, svg, photoLeft } of cards) {
  await sharp(Buffer.from(svg))
    .composite([
      { input: photo, left: photoLeft, top: 0 },
      { input: fade(photoLeft === 0), left: photoLeft, top: 0 }
    ])
    .png({ compressionLevel: 9 })
    .toFile(`public/images/og/${file}`);
  console.log('wrote', file);
}
