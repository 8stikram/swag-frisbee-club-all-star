// ---------------------------------------------------------------------------
// APERÇU D'UN DÉCOR HD, sans navigateur : rend un décor du mode histoire
// (js/histoire/decors-hd/<id>.js) ou un terrain HD du versus
// (js/render/hd/<id>.js) dans un PNG, pour le regarder à l'œil.
//
//   node mockups/etudes/apercu_decor_hd.mjs histoire <id> <sortie.png> [t=0] [--guides]
//   node mockups/etudes/apercu_decor_hd.mjs versus   <id> <sortie.png> [t=0]
//   node mockups/etudes/apercu_decor_hd.mjs histoire <id> <sortie.png> --planche   (4 instants côte à côte, réduits)
//
// --guides trace par-dessus, d'après js/histoire/chapitre<N>.js : la zone où
// l'on marche (vert), la sortie (cyan), les murs (rouge), les objets cassables
// (jaune). Ce qui est sous ces repères doit rester lisible et cohérent.
// ---------------------------------------------------------------------------
import { writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';
import { pathToFileURL, fileURLToPath } from 'node:url';
import path from 'node:path';

const ICI = path.dirname(fileURLToPath(import.meta.url));
const RACINE = path.resolve(ICI, '..', '..');

// Le strict nécessaire pour que les terrains du versus tournent hors navigateur :
// ils peignent leur Toile dans un canevas avec putImageData. On garde la dernière.
let derniere = null;
globalThis.ImageData = class { constructor(d, l, h) { this.data = d; this.width = l; this.height = h; } };
globalThis.document = { createElement: () => ({ width: 0, height: 0, getContext: () => ({ putImageData(im) { derniere = im; }, drawImage() {}, fillRect() {} }) }) };

function crc32(buf) {
  let c, crc = 0xffffffff;
  for (let n = 0; n < buf.length; n++) {
    c = (crc ^ buf[n]) & 0xff;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    crc = (crc >>> 8) ^ c;
  }
  return (crc ^ 0xffffffff) >>> 0;
}
function bloc(type, data) {
  const l = Buffer.alloc(4); l.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type), data]);
  const c = Buffer.alloc(4); c.writeUInt32BE(crc32(td));
  return Buffer.concat([l, td, c]);
}
export function png(rgba, l, h) {
  const brut = Buffer.alloc((l * 4 + 1) * h);
  for (let y = 0; y < h; y++) { brut[y * (l * 4 + 1)] = 0; Buffer.from(rgba.buffer, rgba.byteOffset + y * l * 4, l * 4).copy(brut, y * (l * 4 + 1) + 1); }
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(l, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 6;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), bloc('IHDR', ihdr), bloc('IDAT', deflateSync(brut, { level: 6 })), bloc('IEND', Buffer.alloc(0))]);
}

const [mode, id, sortie, ...reste] = process.argv.slice(2);
if (!mode || !id || !sortie) { console.log('usage : histoire|versus <id> <sortie.png> [t] [--guides] [--planche]'); process.exit(1); }
const t0 = Number(reste.find(a => !a.startsWith('--')) ?? 0);
const guides = reste.includes('--guides'), planche = reste.includes('--planche');

async function rendre() {
  if (mode === 'histoire') {
    const m = await import(pathToFileURL(path.join(RACINE, 'js/histoire/decors-hd', id + '.js')).href);
    const r = m.creer();
    return t => { const toile = r.image(t); return new Uint8Array(toile.px.buffer.slice(0)); };
  }
  const m = await import(pathToFileURL(path.join(RACINE, 'js/render/hd', id + '.js')).href);
  const r = m.creerPixel();
  return t => { r.image(t, 0, {}); return new Uint8Array(derniere.data.buffer.slice(0)); };
}

async function lesGuides() {
  for (const n of [1, 2, 3]) {
    try {
      const src = (await import('node:fs')).readFileSync(path.join(RACINE, `js/histoire/chapitre${n}.js`), 'utf8');
      const i = src.indexOf(`  ${id}: {`);
      if (i < 0) continue;
      const ligne = src.slice(i, src.indexOf('\n  ', i + 5) > 0 ? src.indexOf('\n  ', src.indexOf('},', i)) : i + 600);
      const nb = s => s ? s.match(/-?\d+/g).map(Number) : null;
      const bornes = nb((ligne.match(/bornes: (\[[^\]]+\]|B)/) || [])[1] === 'B' ? '[50, 206, 910, 540]' : (ligne.match(/bornes: (\[[^\]]+\])/) || [])[1]);
      const sortieR = nb((ligne.match(/sortie: (\[[^\]]+\])/) || [])[1]);
      const murs = [...(ligne.match(/murs: \[((?:\[[^\]]+\],? ?)+)\]/) || ['', ''])[1].matchAll(/\[([^\]]+)\]/g)].map(m => m[1].split(',').map(Number));
      const cass = [...(ligne.match(/cassables: \[(.*?)\]\s*}/s) || ['', ''])[1].matchAll(/\['(\w+)', (\d+), (\d+)\]/g)].map(m => [+m[2], +m[3]]);
      return { bornes: bornes || [50, 206, 910, 540], sortie: sortieR, murs, cass };
    } catch (e) { /* pas de chapitre */ }
  }
  return { bornes: [50, 206, 910, 540], sortie: null, murs: [], cass: [] };
}

const W = 960, H = 600;
const image = await rendre();
if (planche) {
  // 4 instants (0, 1,3 s, 2,7 s, 4,1 s), chacun réduit de moitié, en 2×2
  const out = new Uint8Array(W * H * 4);
  [0, 1.3, 2.7, 4.1].forEach((t, k) => {
    const im = image(t), ox = (k % 2) * W / 2, oy = (k >> 1) * H / 2;
    for (let y = 0; y < H / 2; y++) for (let x = 0; x < W / 2; x++) {
      const s = ((y * 2) * W + x * 2) * 4, d = ((oy + y) * W + ox + x) * 4;
      out[d] = im[s]; out[d + 1] = im[s + 1]; out[d + 2] = im[s + 2]; out[d + 3] = 255;
    }
  });
  writeFileSync(sortie, png(out, W, H));
} else {
  const im = image(t0);
  for (let i = 3; i < im.length; i += 4) im[i] = 255;
  if (guides && mode === 'histoire') {
    const G = await lesGuides();
    const pt = (x, y, r, g, b) => { if (x < 0 || y < 0 || x >= W || y >= H) return; const i = (y * W + x) * 4; im[i] = r; im[i + 1] = g; im[i + 2] = b; };
    const cadre = ([x0, y0, x1, y1], r, g, b) => { for (let x = x0; x <= x1; x++) { pt(x, y0, r, g, b); pt(x, y1, r, g, b); } for (let y = y0; y <= y1; y++) { pt(x0, y, r, g, b); pt(x1, y, r, g, b); } };
    cadre(G.bornes, 60, 255, 90);
    // les pieds d'un perso sont 48 px sous son centre : la ligne où ils touchent le haut de la zone
    cadre([G.bornes[0], G.bornes[1] + 48, G.bornes[2], G.bornes[1] + 48], 60, 160, 60);
    if (G.sortie) cadre(G.sortie, 40, 230, 255);
    for (const m of G.murs) cadre(m, 255, 60, 60);
    for (const [x, y] of G.cass) cadre([x - 16, y - 20, x + 16, y + 12], 255, 220, 40);
  }
  writeFileSync(sortie, png(im, W, H));
}
console.log('écrit', sortie);
