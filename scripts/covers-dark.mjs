// Covers for articles written after the redesign: black stage, bone type, ember accent.
// They carry no translated text, so one image serves every language.
// Run: node scripts/covers-dark.mjs  → public/images/blog/<slug>.png (1600×900)
import sharp from 'sharp';

const W = 1600, H = 900;
const C = { bg: '#060607', surface: '#111113', line: '#2a2a2e', text: '#edeae3', dim: '#85817a', ember: '#ff5a1f' };
const mono = 'font-family="Consolas, Menlo, monospace"';
const serif = 'font-family="Georgia, Times New Roman, serif"';

const frame = (label, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <rect width="${W}" height="${H}" fill="${C.bg}"/>
  <text x="80" y="96" ${mono} font-size="24" letter-spacing="4" fill="${C.dim}">${label}</text>
  <circle cx="${W - 92}" cy="88" r="9" fill="${C.ember}"/>
  ${body}
</svg>`;

// 1. Byte pair encoding: "lowest" merged step by step.
const rows = [
  { tokens: ['l', 'o', 'w', 'e', 's', 't'], note: 'start' },
  { tokens: ['l', 'o', 'w', 'es', 't'], note: 'e + s', hot: 3 },
  { tokens: ['l', 'o', 'w', 'est'], note: 'es + t', hot: 3 },
  { tokens: ['lo', 'w', 'est'], note: 'l + o', hot: 0 },
  { tokens: ['low', 'est'], note: 'lo + w', hot: 0 }
];
const chip = (x, y, w, text, hot) => `
  <rect x="${x}" y="${y}" width="${w}" height="96" rx="18" fill="${hot ? C.ember : C.surface}" stroke="${hot ? C.ember : C.line}" stroke-width="2"/>
  <text x="${x + w / 2}" y="${y + 66}" text-anchor="middle" ${serif} font-size="58" fill="${hot ? '#0b0705' : C.text}">${text}</text>`;
const bpe = frame('BYTE PAIR ENCODING', rows.map((row, r) => {
  const y = 170 + r * 132;
  let x = 420;
  const chips = row.tokens.map((t, i) => {
    const w = 84 + t.length * 44;
    const out = chip(x, y, w, t, row.hot === i);
    x += w + 18;
    return out;
  }).join('');
  return `<text x="80" y="${y + 62}" ${mono} font-size="30" fill="${row.hot === undefined ? C.dim : C.ember}">${row.note}</text>${chips}`;
}).join(''));

// 2. A sphere of points, part of them ember.
let seed = 11;
const rand = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const N = 5200, R = 330, cx = W / 2, cy = H / 2 + 20;
let dots = '';
for (let i = 0; i < N; i++) {
  const y = 1 - (2 * (i + 0.5)) / N;
  const rad = Math.sqrt(1 - y * y);
  const th = i * 2.399963 + 0.6;
  const x = Math.cos(th) * rad, z = Math.sin(th) * rad;
  const depth = (z + 1) / 2; // 0 back … 1 front
  const warm = rand() < 0.22;
  dots += `<circle cx="${(cx + x * R).toFixed(1)}" cy="${(cy + y * R).toFixed(1)}" r="${(1.1 + depth * 2.1 + rand() * 0.8).toFixed(2)}" fill="${warm ? C.ember : C.text}" fill-opacity="${(0.12 + depth * 0.7).toFixed(2)}"/>`;
}
const points = frame('WEBGL · 30,000 POINTS · ONE DRAW CALL', `
  <defs><radialGradient id="g"><stop offset="0" stop-color="${C.ember}" stop-opacity=".28"/><stop offset="1" stop-color="${C.ember}" stop-opacity="0"/></radialGradient></defs>
  <circle cx="${cx}" cy="${cy}" r="520" fill="url(#g)"/>${dots}`);

for (const [slug, svg] of [['llm-tokenization-bpe', bpe], ['webgl-particles-without-a-library', points]]) {
  await sharp(Buffer.from(svg)).png().toFile(`public/images/blog/${slug}.png`);
  console.log('wrote', slug);
}
