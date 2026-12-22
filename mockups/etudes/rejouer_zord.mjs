// Rejoue un géant avec les FICHIERS DU JEU, sans navigateur (même canvas strict que rejouer_geant.mjs :
// toute coordonnée non entière est refusée), pour n'importe quel géant et n'importe quel lecteur.
//   node rejouer_zord.mjs sortie.raw [donnees.js] [atlas.png] [geant.js]
// -> toutes les images à la suite, un octet par pixel (0 = vide, sinon numéro de couleur) ; sommaire et palette sur la sortie standard
import fs from 'node:fs';
import zlib from 'node:zlib';
import { pathToFileURL, fileURLToPath } from 'node:url';
const ici = new URL('../../js/render/hd/geants/', import.meta.url), url = (a, d) => (a ? pathToFileURL(a) : new URL(d, ici));
const donnees = Object.values(await import(url(process.argv[3], 'zord.js')))[0];
const { creerGeant, composerGeant } = await import(url(process.argv[5], 'geant.js'));

function lirePng(chemin) {
  const b = fs.readFileSync(chemin); let p = 8, l, h, bits, pal, tr = Buffer.alloc(0); const z = [];
  while (p < b.length) {
    const n = b.readUInt32BE(p), t = b.toString('latin1', p + 4, p + 8), d = b.subarray(p + 8, p + 8 + n); p += n + 12;
    if (t === 'IHDR') { l = d.readUInt32BE(0); h = d.readUInt32BE(4); bits = d[8]; if (d[9] !== 3) throw Error('PNG à palette attendu'); }
    if (t === 'PLTE') pal = d; if (t === 'tRNS') tr = d; if (t === 'IDAT') z.push(d);
  }
  if (bits !== 8) throw Error('8 bits attendus');
  const r = zlib.inflateSync(Buffer.concat(z)), px = new Uint8Array(l * h), out = new Uint32Array(l * h);
  for (let y = 0; y < h; y++) {
    const f = r[y * (l + 1)];
    for (let x = 0; x < l; x++) {
      const a = x ? px[y * l + x - 1] : 0, u = y ? px[(y - 1) * l + x] : 0, c = x && y ? px[(y - 1) * l + x - 1] : 0;
      const q = a + u - c, pa = Math.abs(q - a), pb = Math.abs(q - u), pc = Math.abs(q - c);
      px[y * l + x] = r[y * (l + 1) + 1 + x] + [0, a, u, (a + u) >> 1, pa <= pb && pa <= pc ? a : pb <= pc ? u : c][f];
    }
  }
  for (let i = 0; i < px.length; i++) { const k = px[i]; out[i] = (k < tr.length ? tr[k] : 255) ? ((pal[3 * k] << 16) | (pal[3 * k + 1] << 8) | pal[3 * k + 2]) + 0x1000000 : 0; }
  return { width: l, height: h, data: out };
}

class Canvas {
  constructor(l, h) { this.width = l; this.height = h; this.data = new Uint32Array(l * h); this.coupe = 0; }
  getContext() { return this; }
  clearRect() { this.data.fill(0); }
  bord(x, y) { if (x < 0 || y < 0 || x >= this.width || y >= this.height) { this.coupe++; return true; } return false; }
  drawImage(im, sx, sy, l, h, x, y, l2, h2) {
    if (![sx, sy, l, h, x, y].every(Number.isInteger) || l !== l2 || h !== h2) throw Error('hors grille : ' + [sx, sy, l, h, x, y, l2, h2]);
    for (let j = 0; j < h; j++) for (let i = 0; i < l; i++) { const c = im.data[(sy + j) * im.width + sx + i]; if (c && !this.bord(x + i, y + j)) this.data[(y + j) * this.width + x + i] = c; }
  }
  fillRect(x, y, l, h) { const c = parseInt(this.fillStyle.slice(1), 16) + 0x1000000; for (let j = 0; j < h; j++) for (let i = 0; i < l; i++) if (!this.bord(x + i, y + j)) this.data[(y + j) * this.width + x + i] = c; }
}

const g = creerGeant(donnees, process.argv[4] ? lirePng(process.argv[4]) : (donnees.feuilles || [donnees.atlas]).map((n) => lirePng(fileURLToPath(new URL(n, ici)))), (l, h) => new Canvas(l, h));
const f = fs.openSync(process.argv[2], 'w'), anims = {}, num = new Map([[0, 0]]), o = new Uint8Array(g.toile.width * g.toile.height);
for (const [nom, a] of Object.entries(donnees.anims)) {
  anims[nom] = { n: a.images.length, boucle: a.boucle, charge: a.charge, lacher: a.lacher, points: a.images.map((i) => i.p) };
  for (let i = 0; i < a.images.length; i++) {
    const d = composerGeant(g, nom, i, Math.floor(i / donnees.ips * 8)).data;
    for (let k = 0; k < d.length; k++) { let c = num.get(d[k]); if (c === undefined) num.set(d[k], c = num.size); o[k] = c; }
    fs.writeSync(f, o);
  }
}
console.log(JSON.stringify({ l: g.toile.width, h: g.toile.height, ips: donnees.ips, sol: donnees.sol, coupe: g.toile.coupe, palette: [...num.keys()].map((c) => c & 0xffffff), anims }));
