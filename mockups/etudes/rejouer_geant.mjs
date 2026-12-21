// Rejoue un géant avec SES FICHIERS DU JEU (geant.js, kaiju.js, kaiju.png), sans navigateur :
// un canvas minimal qui refuse toute coordonnée non entière.
//   node rejouer_geant.mjs sortie.raw   -> toutes les images, RGBA à la suite ; le sommaire sur la sortie standard
import fs from 'node:fs';
import zlib from 'node:zlib';
import { KAIJU } from '../../js/render/hd/geants/kaiju.js';
import { creerGeant, composerGeant } from '../../js/render/hd/geants/geant.js';

function lirePng(chemin) {
  const b = fs.readFileSync(chemin); let p = 8, l, h, bits, pal, tr = Buffer.alloc(0); const z = [];
  while (p < b.length) {
    const n = b.readUInt32BE(p), t = b.toString('latin1', p + 4, p + 8), d = b.subarray(p + 8, p + 8 + n); p += n + 12;
    if (t === 'IHDR') { l = d.readUInt32BE(0); h = d.readUInt32BE(4); bits = d[8]; if (d[9] !== 3) throw Error('PNG à palette attendu'); }
    if (t === 'PLTE') pal = d; if (t === 'tRNS') tr = d; if (t === 'IDAT') z.push(d);
  }
  if (bits !== 8) throw Error('8 bits attendus');
  const r = zlib.inflateSync(Buffer.concat(z)), px = new Uint8Array(l * h), out = new Uint8ClampedArray(l * h * 4);
  for (let y = 0; y < h; y++) {
    const f = r[y * (l + 1)];
    for (let x = 0; x < l; x++) {
      const a = x ? px[y * l + x - 1] : 0, u = y ? px[(y - 1) * l + x] : 0, c = x && y ? px[(y - 1) * l + x - 1] : 0;
      const q = a + u - c, pa = Math.abs(q - a), pb = Math.abs(q - u), pc = Math.abs(q - c);
      px[y * l + x] = r[y * (l + 1) + 1 + x] + [0, a, u, (a + u) >> 1, pa <= pb && pa <= pc ? a : pb <= pc ? u : c][f];
    }
  }
  for (let i = 0; i < px.length; i++) { const k = px[i]; out.set([pal[3 * k], pal[3 * k + 1], pal[3 * k + 2], k < tr.length ? tr[k] : 255], i * 4); }
  return { width: l, height: h, data: out };
}

class Canvas {
  constructor(l, h) { this.width = l; this.height = h; this.data = new Uint8ClampedArray(l * h * 4); }
  getContext() { return this; }
  clearRect() { this.data.fill(0); }
  bord(x, y) { if (x < 0 || y < 0 || x >= this.width || y >= this.height) { this.coupe = (this.coupe || 0) + 1; return true; } return false; }
  drawImage(im, sx, sy, l, h, x, y, l2, h2) {
    if (![sx, sy, l, h, x, y].every(Number.isInteger) || l !== l2 || h !== h2) throw Error('hors grille : ' + [sx, sy, l, h, x, y, l2, h2]);
    for (let j = 0; j < h; j++) for (let i = 0; i < l; i++) {
      const s = ((sy + j) * im.width + sx + i) * 4; if (!im.data[s + 3]) continue;
      if (this.bord(x + i, y + j)) continue; const d = ((y + j) * this.width + x + i) * 4;
      for (let k = 0; k < 4; k++) this.data[d + k] = im.data[s + k];
    }
  }
  fillRect(x, y, l, h) {
    const c = [1, 3, 5].map((i) => parseInt(this.fillStyle.slice(i, i + 2), 16));
    for (let j = 0; j < h; j++) for (let i = 0; i < l; i++) if (!this.bord(x + i, y + j)) this.data.set([...c, 255], ((y + j) * this.width + x + i) * 4);
  }
}

const g = creerGeant(KAIJU, lirePng(new URL('../../js/render/hd/geants/kaiju.png', import.meta.url)), (l, h) => new Canvas(l, h));
const f = fs.openSync(process.argv[2], 'w'), anims = {};
for (const [nom, a] of Object.entries(KAIJU.anims)) {
  anims[nom] = { n: a.images.length, boucle: a.boucle, points: a.images.map((i) => i.p) };
  for (let i = 0; i < a.images.length; i++) fs.writeSync(f, composerGeant(g, nom, i, Math.floor(i / KAIJU.ips * 8)).data);
}
console.log(JSON.stringify({ l: g.toile.width, h: g.toile.height, ips: KAIJU.ips, coupe: g.toile.coupe || 0, anims }));
