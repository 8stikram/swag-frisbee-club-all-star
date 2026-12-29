// ---------------------------------------------------------------------------
// LES DÉCORS DU MODE HISTOIRE : Aeropolis la nuit (néons, pluie fine), les
// intérieurs, le vaisseau AEROWORLD. Chaque décor est peint UNE fois dans un
// canvas à la résolution de l'écran (gardé tant que la taille ne change pas),
// puis les choses vivantes (néons qui clignotent, gyrophares, pluie, étoiles)
// se dessinent par-dessus à chaque image.
//
// Repère : le terrain 960×600. Le fond (murs, façades) occupe le haut, le sol
// où l'on marche commence vers y = 230.
// ---------------------------------------------------------------------------
const W = 960, H = 600, TAU = Math.PI * 2;
import { planete } from './planete.js';
import { dessinerDecorHD, DECORS_HD } from './decors-hd/index.js';

// un hasard semé : le même décor à chaque fois
function graine(s) { return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }

// ---- LE PIXEL ART ------------------------------------------------------------
// Tout le décor vit dans une image de 480×300 (un pixel du décor = 2 du terrain),
// agrandie sans lissage : les persos HD ont des pixels de la même taille. Les
// décors peints une fois passent en plus par une palette réduite tramée
// (dégradés en trame de Bayer), comme un vrai décor de jeu en pixel art.
export const PX = 2;
const LW = W / PX, LH = H / PX;
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => v / 16 - .5);
function toile(w = LW, h = LH) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
// une palette de n couleurs tirée de l'image (découpe médiane)
function palette(d, n) {
  const px = [];
  for (let i = 0; i < d.length; i += 4 * 3) if (d[i + 3] > 0) px.push([d[i], d[i + 1], d[i + 2]]);
  let boites = [px];
  while (boites.length < n) {
    boites.sort((a, b) => b.length - a.length);
    const b = boites.shift();
    if (b.length < 2) { boites.push(b); break; }
    let ch = 0, ec = -1;
    for (let c = 0; c < 3; c++) { let mi = 255, ma = 0; for (const p of b) { if (p[c] < mi) mi = p[c]; if (p[c] > ma) ma = p[c]; } if (ma - mi > ec) { ec = ma - mi; ch = c; } }
    b.sort((p, q) => p[ch] - q[ch]);
    const m = b.length >> 1;
    boites.push(b.slice(0, m), b.slice(m));
  }
  return boites.filter(b => b.length).map(b => { const s = [0, 0, 0]; for (const p of b) { s[0] += p[0]; s[1] += p[1]; s[2] += p[2]; } return s.map(v => Math.round(v / b.length)); });
}
export function pixeliser(c, n = 48, force = 12) {
  const g = c.getContext('2d');
  const im = g.getImageData(0, 0, c.width, c.height), d = im.data;
  const pal = palette(d, n), memo = new Map();
  const proche = (r, v, b) => {
    const k = (r >> 2) << 12 | (v >> 2) << 6 | (b >> 2);
    let p = memo.get(k);
    if (!p) { let dm = 1e9; for (const q of pal) { const e = (q[0] - r) ** 2 * .3 + (q[1] - v) ** 2 * .59 + (q[2] - b) ** 2 * .11; if (e < dm) { dm = e; p = q; } } memo.set(k, p); }
    return p;
  };
  for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) {
    const i = (y * c.width + x) * 4;
    if (d[i + 3] === 0) continue;
    const t = BAYER[(y & 3) * 4 + (x & 3)] * force;
    const q = proche(Math.max(0, Math.min(255, d[i] + t)), Math.max(0, Math.min(255, d[i + 1] + t)), Math.max(0, Math.min(255, d[i + 2] + t)));
    d[i] = q[0]; d[i + 1] = q[1]; d[i + 2] = q[2]; d[i + 3] = d[i + 3] > 127 ? 255 : 0;
  }
  g.putImageData(im, 0, 0);
  return c;
}
function paliers(c, pas) {
  const g = c.getContext('2d'), im = g.getImageData(0, 0, c.width, c.height), d = im.data;
  for (let i = 0; i < d.length; i += 4) { for (let k = 0; k < 3; k++) d[i + k] = Math.min(255, Math.round(d[i + k] / pas) * pas); d[i + 3] = d[i + 3] > 127 ? 255 : 0; }
  g.putImageData(im, 0, 0);
}
// Le contour façon pixel art : un pixel nettement plus sombre que son voisin
// (à droite ou en dessous) s'assombrit encore — les formes se détachent
function contourer(c, seuil = 46, k = .55) {
  const g = c.getContext('2d'), im = g.getImageData(0, 0, c.width, c.height), d = im.data, w = c.width;
  const lum = i => d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11;
  const marque = new Uint8Array(c.width * c.height);
  for (let y = 0; y < c.height - 1; y++) for (let x = 0; x < w - 1; x++) {
    const i = (y * w + x) * 4, l = lum(i);
    for (const j of [i + 4, i + w * 4]) {
      const lj = lum(j);
      if (lj - l > seuil) marque[i / 4] = 1;
      else if (l - lj > seuil) marque[j / 4] = 1;
    }
  }
  for (let p = 0; p < marque.length; p++) if (marque[p]) { const i = p * 4; d[i] *= k; d[i + 1] *= k; d[i + 2] *= k * 1.1; }
  g.putImageData(im, 0, 0);
}
// Le réglage du rendu : n couleurs, tramage (0 = aplats en bandes), contour, gros pixels
export const STYLE_PIXEL = { n: 0, tramage: 0, contour: true, gros: 1 };
const CACHE = new Map();
export function oublierTout() { CACHE.clear(); }
function peint(id, fn, n) {
  let c = CACHE.get(id);
  if (!c) {
    const S = STYLE_PIXEL, q = S.gros;
    c = toile(LW / q, LH / q);
    const g = c.getContext('2d');
    g.setTransform(1 / (PX * q), 0, 0, 1 / (PX * q), 0, 0);
    fn(g);
    // le décor est dessiné en pixels : on ne fait que poser les couleurs en paliers
    // (les dégradés et les lueurs deviennent des bandes) sans perdre les néons fins
    if (S.n) pixeliser(c, Math.min(n, S.n), S.tramage); else paliers(c, 14);
    if (S.contour) contourer(c);
    CACHE.set(id, c);
  }
  return c;
}
export function oublierDecor(id) { CACHE.delete(id); }
// Ce qui bouge, dessiné à la même finesse : une toile basse résolution, agrandie
const VOILE = toile(), VG = VOILE.getContext('2d');
function enPixels(g, fn) {
  VG.setTransform(1, 0, 0, 1, 0, 0); VG.clearRect(0, 0, LW, LH);
  VG.setTransform(1 / PX, 0, 0, 1 / PX, 0, 0);
  fn(VG);
  g.drawImage(VOILE, 0, 0, W, H);
}
// Un accessoire (une machine, une caisse…) en pixels, dans sa zone seulement
const BROUILLON = toile(), BG = BROUILLON.getContext('2d');
export function dessinerEnPixels(g, x, y, fn, l = 170, h = 280, b = 90) {
  // une fenêtre autour de l'objet, n'importe où dans le monde (les salles larges
  // dépassent l'écran) : on dessine dans le brouillon décalé de wx0
  const wx0 = Math.floor((x - l) / PX), w = Math.min(LW, Math.ceil((x + l) / PX) - wx0);
  const y0 = Math.max(0, Math.floor((y - h) / PX)), y1 = Math.min(LH, Math.ceil((y + b) / PX));
  if (w <= 0 || y1 <= y0) return;
  BG.setTransform(1, 0, 0, 1, 0, 0); BG.clearRect(0, y0, w, y1 - y0);
  BG.setTransform(1 / PX, 0, 0, 1 / PX, -wx0, 0);
  BG.save(); BG.beginPath(); BG.rect(wx0 * PX, y0 * PX, w * PX, (y1 - y0) * PX); BG.clip();
  fn(BG);
  BG.restore();
  g.drawImage(BROUILLON, 0, y0, w, y1 - y0, wx0 * PX, y0 * PX, w * PX, (y1 - y0) * PX);
}


// ---- Le pixel art à la main : tout tombe sur la grille (2 unités = 1 pixel) --------
const S2 = v => Math.round(v / 2) * 2;
function P(g, x, y, w, h, c) { g.fillStyle = c; g.fillRect(S2(x), S2(y), Math.max(2, S2(w)), Math.max(2, S2(h))); }
const hexRgb = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
function melange(a, b, k) {
  if (!a.startsWith('#') || !b.startsWith('#')) return k < .5 ? a : b;
  const A = hexRgb(a), B = hexRgb(b);
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join('');
}
// une ellipse pleine, en rangées de pixels (pas de bord lissé)
function ovale(g, cx, cy, rx, ry, c) {
  g.fillStyle = c;
  for (let y = -ry; y < ry; y += 2) {
    const k = 1 - ((y + 1) / ry) ** 2; if (k <= 0) continue;
    const l = S2(rx * Math.sqrt(k));
    g.fillRect(S2(cx) - l, S2(cy + y), l * 2, 2);
  }
}

// ---- Les briques communes ------------------------------------------------------
function degrade(g, y0, y1, stops, x0 = 0, x1 = W) {
  // des bandes franches (pixel art) avec une rangée tramée à chaque jonction
  const opaques = stops.every(c => c.startsWith('#'));
  if (!opaques) {
    const d = g.createLinearGradient(0, y0, 0, y1);
    stops.forEach((c, i) => d.addColorStop(i / (stops.length - 1), c));
    g.fillStyle = d; g.fillRect(x0, y0, x1 - x0, y1 - y0); return;
  }
  const n = Math.max(2, Math.min(10, Math.round((y1 - y0) / 26)));
  const coul = k => { const t = k * (stops.length - 1), i = Math.min(stops.length - 2, Math.floor(t)); return melange(stops[i], stops[i + 1], t - i); };
  const h = (y1 - y0) / n;
  for (let b = 0; b < n; b++) {
    const ya = y0 + b * h;
    P(g, x0, ya, x1 - x0, h + 2, coul(n === 1 ? 0 : b / (n - 1)));
    if (b > 0) { g.fillStyle = coul((b - 1) / (n - 1)); for (let x = S2(x0); x < x1; x += 4) g.fillRect(x, S2(ya), 2, 2); }
  }
}
function ciel(g, h = 240) {
  degrade(g, 0, h, ['#0a0620', '#1a0d3a', '#3a1450', '#5a1a4a']);
  const r = graine(7);
  for (let i = 0; i < 60; i++) {
    const x = r() * W, y = r() * h * .6, v = r();
    P(g, x, y, 2, 2, v > .8 ? '#ffffff' : '#9a8ac8');
    if (v > .95) { P(g, x - 2, y, 2, 2, '#6a5a9a'); P(g, x + 2, y, 2, 2, '#6a5a9a'); P(g, x, y - 2, 2, 2, '#6a5a9a'); P(g, x, y + 2, 2, 2, '#6a5a9a'); }
  }
  // la lune, en pixels, avec ses cratères
  ovale(g, 820, 52, 26, 26, '#3a2a5a'); ovale(g, 820, 50, 22, 22, '#e8dcf0'); ovale(g, 826, 46, 18, 18, '#fff6ff');
  P(g, 808, 44, 6, 4, '#c8b8dc'); P(g, 822, 58, 8, 4, '#c8b8dc'); P(g, 830, 40, 4, 4, '#d8cce8');
}
// une ligne d'immeubles aux fenêtres allumées
function skyline(g, base, seed, { hmin = 80, hmax = 220, couleur = '#120c24', fen = .45, larg = [40, 90] } = {}) {
  const r = graine(seed);
  const clair = melange(couleur, '#5a4a8a', .28), sombre = melange(couleur, '#000000', .45);
  const cols = ['#ffd86a', '#ffb347', '#35e0ff', '#f2698c', '#b45cff'];
  let x = -20;
  while (x < W + 20) {
    const w = S2(larg[0] + r() * (larg[1] - larg[0])), h = S2(hmin + r() * (hmax - hmin)), top = base - h;
    // la tour : contour, arête éclairée à gauche, toit en gradins
    P(g, x - 2, top - 2, w + 4, h + 2, sombre);
    P(g, x, top, w, h, couleur);
    P(g, x, top, 2, h, clair);
    const forme = r();
    if (forme < .3) { P(g, x + 6, top - 10, w - 12, 10, couleur); P(g, x + 6, top - 10, w - 12, 2, clair); }
    else if (forme < .5) { P(g, S2(x + w / 2) - 1, top - 26, 2, 26, sombre); P(g, S2(x + w / 2) - 1, top - 28, 2, 2, '#ff5340'); }
    else if (forme < .65) { P(g, x + w - 18, top - 12, 12, 12, sombre); P(g, x + w - 16, top - 10, 8, 2, clair); }  // un réservoir
    P(g, x, top, w, 2, clair);
    // les fenêtres, en colonnes régulières
    const pasx = 8, pasy = 10;
    for (let yy = top + 8; yy < base - 8; yy += pasy) for (let xx = x + 6; xx < x + w - 6; xx += pasx) {
      if (r() < fen) {
        const c = cols[r() < .65 ? 0 : 1 + Math.floor(r() * 4)];
        P(g, xx, yy, 4, 6, c); P(g, xx, yy + 4, 4, 2, melange(c, '#000000', .3));
      } else P(g, xx, yy, 4, 6, sombre);
    }
    x += w + 4 + S2(r() * 6);
  }
}
// ---- Une police en pixels (5×7) pour les enseignes ----------------------------
const GLYPHES = {
  A: [14, 17, 17, 31, 17, 17, 17], B: [30, 17, 17, 30, 17, 17, 30], C: [14, 17, 16, 16, 16, 17, 14], D: [28, 18, 17, 17, 17, 18, 28],
  E: [31, 16, 16, 30, 16, 16, 31], F: [31, 16, 16, 30, 16, 16, 16], G: [14, 17, 16, 23, 17, 17, 15], H: [17, 17, 17, 31, 17, 17, 17],
  I: [14, 4, 4, 4, 4, 4, 14], J: [7, 2, 2, 2, 2, 18, 12], K: [17, 18, 20, 24, 20, 18, 17], L: [16, 16, 16, 16, 16, 16, 31],
  M: [17, 27, 21, 21, 17, 17, 17], N: [17, 17, 25, 21, 19, 17, 17], O: [14, 17, 17, 17, 17, 17, 14], P: [30, 17, 17, 30, 16, 16, 16],
  Q: [14, 17, 17, 17, 21, 18, 13], R: [30, 17, 17, 30, 20, 18, 17], S: [15, 16, 16, 14, 1, 1, 30], T: [31, 4, 4, 4, 4, 4, 4],
  U: [17, 17, 17, 17, 17, 17, 14], V: [17, 17, 17, 17, 17, 10, 4], W: [17, 17, 17, 21, 21, 21, 10], X: [17, 17, 10, 4, 10, 17, 17],
  Y: [17, 17, 10, 4, 4, 4, 4], Z: [31, 1, 2, 4, 8, 16, 31],
  0: [14, 17, 19, 21, 25, 17, 14], 1: [4, 12, 4, 4, 4, 4, 14], 2: [14, 17, 1, 2, 4, 8, 31], 3: [31, 2, 4, 2, 1, 17, 14],
  4: [2, 6, 10, 18, 31, 2, 2], 5: [31, 16, 30, 1, 1, 17, 14], 6: [6, 8, 16, 30, 17, 17, 14], 7: [31, 1, 2, 4, 8, 8, 8],
  8: [14, 17, 17, 14, 17, 17, 14], 9: [14, 17, 17, 15, 1, 2, 12],
  ' ': [0, 0, 0, 0, 0, 0, 0], '.': [0, 0, 0, 0, 0, 12, 12], '·': [0, 0, 0, 12, 12, 0, 0], '-': [0, 0, 0, 14, 0, 0, 0],
  '!': [4, 4, 4, 4, 4, 0, 4], '?': [14, 17, 1, 2, 4, 0, 4], "'": [4, 4, 8, 0, 0, 0, 0], ':': [0, 12, 12, 0, 12, 12, 0],
  '&': [12, 18, 20, 8, 21, 18, 13], '/': [1, 1, 2, 4, 8, 16, 16], '$': [4, 15, 20, 14, 5, 30, 4], '#': [10, 10, 31, 10, 31, 10, 10],
};
const ACCENTS = { 'É': 'E', 'È': 'E', 'Ê': 'E', 'À': 'A', 'Â': 'A', 'Ô': 'O', 'Ç': 'C', 'Î': 'I', 'Ù': 'U', 'Û': 'U' };
// les rectangles d'un texte en pixels ; s = taille d'un pixel de lettre (en pixels de décor)
function rectsTexte(texte, x, y, s, align) {
  const l = [...String(texte).toUpperCase()];
  const u = PX * s, larg = (l.length * 6 - 1) * u;
  const x0 = Math.round((align === 'left' ? x : x - larg / 2) / PX) * PX, y0 = Math.round((y - 3.5 * u) / PX) * PX;
  const out = [];
  l.forEach((c, i) => {
    const acc = ACCENTS[c];
    const gl = GLYPHES[acc || c] || GLYPHES['?'];
    for (let r = 0; r < 7; r++) for (let k = 0; k < 5; k++) if (gl[r] >> (4 - k) & 1) out.push([x0 + (i * 6 + k) * u, y0 + r * u, u]);
    if (acc) out.push([x0 + (i * 6 + 2) * u, y0 - 2 * u, u]);
  });
  return out;
}
function remplir(g, rects, dil) {
  g.beginPath();
  for (const [x, y, u] of rects) g.rect(x - dil, y - dil, u + 2 * dil, u + 2 * dil);
  g.fill();
}
export function textePixel(g, texte, x, y, couleur, taille = 14, { align = 'center', ombre = '#0a0612' } = {}) {
  const s = Math.max(1, Math.round(taille / 10));
  const r = rectsTexte(texte, x, y, s, align);
  g.save();
  if (ombre) { g.fillStyle = ombre; g.translate(PX, PX); remplir(g, r, 0); g.translate(-PX, -PX); }
  g.fillStyle = couleur; remplir(g, r, 0);
  g.restore();
}
// une enseigne au néon : halo en paliers, tube coloré, cœur clair
function neon(g, texte, x, y, couleur, taille = 22, maxL = 1e9) {
  const n = [...String(texte)].length * 6 * PX;
  const s = Math.max(1, Math.min(Math.floor(taille / 13), Math.floor(maxL / n)));
  const r = rectsTexte(texte, x, y, s, 'center');
  g.save();
  // halo en couleurs pleines (pas de transparence) : sombre, puis le tube, puis le cœur
  // petites lettres : un simple liseré sombre, sinon le halo bouche les trous des lettres
  if (s === 1) { g.fillStyle = '#0a0612'; remplir(g, r, PX); }
  else { g.fillStyle = '#0a0612'; remplir(g, r, PX * 2); g.fillStyle = melange(couleur, '#0a0612', .55); remplir(g, r, PX); }
  g.fillStyle = couleur; remplir(g, r, 0);
  if (s > 1) { g.fillStyle = melange(couleur, '#ffffff', .6); g.beginPath(); for (const [px, py, u] of r) g.rect(px, py, u - PX, u - PX); g.fill(); }
  g.restore();
}
function cadreNeon(g, x, y, w, h, couleur, e = 3) {
  g.save(); g.strokeStyle = couleur;
  g.globalAlpha = .18; g.lineWidth = e + PX * 4; g.strokeRect(x, y, w, h);
  g.globalAlpha = .35; g.lineWidth = e + PX * 2; g.strokeRect(x, y, w, h);
  g.globalAlpha = 1; g.lineWidth = Math.max(PX, Math.round(e / PX) * PX); g.strokeRect(x, y, w, h);
  g.restore();
}
function pave(g, y0, couleurs = ['#1c1a2a', '#221f33'], taille = 40, reflets = true) {
  const l = S2(taille), h = S2(taille / 2);
  const joint = melange(couleurs[0], '#000000', .5), lum = melange(couleurs[1], '#8a7aa8', .25);
  P(g, 0, y0, W, H - y0, joint);
  for (let y = y0, k = 0; y < H; y += h, k++) for (let x = -(k % 2) * l / 2; x < W; x += l) {
    const c = couleurs[((x / l | 0) + k) & 1];
    P(g, x + 2, y + 2, l - 2, h - 2, c);
    P(g, x + 2, y + 2, l - 2, 2, lum);
  }
  if (reflets) {
    // des reflets de néon couchés sur les pavés mouillés
    const r = graine(y0);
    for (let i = 0; i < 26; i++) { const x = r() * W, y = y0 + 20 + r() * (H - y0 - 30); P(g, x, y, 10 + r() * 30, 2, r() < .5 ? '#5a2a5a' : '#1e4a6a'); }
  }
}
function parquet(g, y0, c1 = '#5a3a28', c2 = '#4a2e1e') {
  for (let y = y0; y < H; y += 14) {
    g.fillStyle = (y / 14 | 0) % 2 ? c1 : c2; g.fillRect(0, y, W, 13);
    g.fillStyle = 'rgba(0,0,0,.25)';
    for (let x = ((y / 14 | 0) * 37) % 120; x < W; x += 120) g.fillRect(x, y, 2, 13);
  }
}
function ombreSol(g, x, y, rx, ry = 8) {
  ovale(g, x, y, rx, Math.max(4, ry), 'rgba(0,0,10,.35)');
}
function caisse(g, x, y, w = 46, h = 40, c = '#6a4a2a') {
  ombreSol(g, x + w / 2, y + h, w * .6, 7);
  const cl = melange(c, '#ffe0a0', .3), so = melange(c, '#000000', .4), tr = melange(c, '#000000', .65);
  P(g, x - 2, y - 2, w + 4, h + 4, tr);
  P(g, x, y, w, h, c); P(g, x, y, w, 4, cl); P(g, x, y + h - 6, w, 6, so);
  P(g, x + 4, y + 4, w - 8, 2, so); P(g, x + 4, y + h - 8, w - 8, 2, cl);
  for (let i = 4; i < w - 4; i += 2) { const yy = y + 4 + (h - 12) * (i - 4) / (w - 8); P(g, x + i, yy, 2, 4, so); }
  P(g, x + 2, y + h / 2 - 2, 4, 4, '#c9ccd4'); P(g, x + w - 6, y + h / 2 - 2, 4, 4, '#c9ccd4');
}
function porte(g, x, y, w = 70, h = 120, c = '#2a2438', lum = null) {
  const cl = melange(c, '#ffffff', .12), so = melange(c, '#000000', .4);
  P(g, x - 6, y - 6, w + 12, h + 6, '#0c0a14');
  P(g, x - 4, y - 4, w + 8, 2, '#3a3448');
  P(g, x, y, w, h, c);
  P(g, x + 6, y + 8, w - 12, h * .38, cl); P(g, x + 8, y + 10, w - 16, h * .38 - 4, c);
  P(g, x + 6, y + h * .52, w - 12, h * .4, cl); P(g, x + 8, y + h * .52 + 2, w - 16, h * .4 - 4, c);
  P(g, x, y + h - 4, w, 4, so);
  P(g, x + w - 14, y + h * .5, 6, 4, '#e0c070'); P(g, x + w - 14, y + h * .5 + 2, 6, 2, '#8a7040');
  if (lum) { P(g, x, y - 10, w, 4, lum); P(g, x + 4, y - 8, w - 8, 2, '#ffffff'); }
}
function plante(g, x, y, s = 1) {
  ombreSol(g, x, y + 2, 20 * s, 6 * s);
  const r = graine(Math.round(x * 3 + y));
  // les feuilles : des traits de pixels qui retombent
  for (let i = 0; i < 9; i++) {
    const a = -Math.PI / 2 + (r() - .5) * 2.4, l = (24 + r() * 22) * s;
    for (let t = 0; t <= 1; t += .08) {
      const px = x + Math.cos(a) * l * t, py = y - 26 * s + Math.sin(a) * l * t + (t * t) * 14 * s;
      P(g, px - 2, py - 2, 4 * s + 2, 4, i % 2 ? '#2f8a4a' : '#4fc06a');
      if (t > .3 && t < .8) P(g, px - 2, py + 2, 2, 2, '#1e5a30');
    }
  }
  // le pot
  P(g, x - 16 * s, y - 28 * s, 32 * s, 6, '#7a4a32'); P(g, x - 16 * s, y - 28 * s, 32 * s, 2, '#a86a48');
  for (let k = 0; k < 22 * s; k += 2) P(g, x - 13 * s + k * .18, y - 22 * s + k, 26 * s - k * .36, 2, k < 4 ? '#6a3e28' : '#5a3424');
}
function lampadaire(g, x, y, h = 190, couleur = '#ffd86a') {
  P(g, x - 4, y - 4, 8, 6, '#0a0a12'); P(g, x - 6, y - 2, 12, 4, '#2a2a36');
  P(g, x - 2, y - h, 4, h, '#2a2a36'); P(g, x - 2, y - h, 2, h, '#4a4a5a');
  P(g, x - 2, y - h, 36, 4, '#2a2a36'); P(g, x - 2, y - h, 36, 2, '#4a4a5a');
  P(g, x + 18, y - h + 4, 18, 6, '#1a1a24'); P(g, x + 20, y - h + 8, 14, 4, couleur); P(g, x + 22, y - h + 8, 10, 2, '#ffffff');
  // le cône de lumière en paliers
  for (let k = 0; k < 3; k++) { g.globalAlpha = .08; ovale(g, x + 27, y, 40 + k * 18, 8 + k * 4, couleur); }
  g.globalAlpha = 1;
}
function affiche(g, x, y, w, h, fond, titre, couleur) {
  // les pieds, le cadre de métal, le panneau en bandes, les spots
  P(g, x + w * .25, y + h, 4, 60, '#14121e'); P(g, x + w * .75, y + h, 4, 60, '#14121e');
  P(g, x - 6, y - 6, w + 12, h + 12, '#0a0814');
  P(g, x - 4, y - 4, w + 8, 2, '#4a4660');
  const n = 4;
  for (let i = 0; i < n; i++) P(g, x, y + i * h / n, w, h / n + 2, melange(melange(fond[0], fond[1], i / (n - 1)), '#000000', .35));
  for (let i = 0; i < w; i += 8) P(g, x + i, y + h - 4, 4, 2, melange(fond[1], '#000000', .3));
  neon(g, titre, x + w / 2, y + h / 2, couleur, 28, w - 16);
  for (const sx of [x + 10, x + w - 14]) { P(g, sx, y - 12, 4, 8, '#2a2a36'); P(g, sx - 2, y - 14, 8, 4, '#4a4a5a'); }
}
function voiturePolice(g, x, y, dir = 1) {
  g.save(); g.translate(S2(x), S2(y)); g.scale(dir, 1);
  ombreSol(g, 0, 18, 76, 10);
  P(g, -76, -24, 152, 40, '#0a0c14');
  P(g, -74, -22, 148, 36, '#e8ecf4'); P(g, -74, -22, 148, 4, '#ffffff'); P(g, -74, 8, 148, 6, '#b8c0d0');
  P(g, -74, -4, 148, 10, '#14161c');
  P(g, -38, -44, 74, 24, '#0a0c14'); P(g, -36, -42, 70, 22, '#1a2a4a');
  P(g, -30, -38, 26, 16, '#5a8ac8'); P(g, 2, -38, 26, 16, '#5a8ac8'); P(g, -30, -38, 8, 4, '#a8d0ff'); P(g, 2, -38, 8, 4, '#a8d0ff');
  for (const rx of [-44, 44]) { ovale(g, rx, 14, 12, 12, '#0a0a10'); ovale(g, rx, 14, 6, 6, '#6a6e79'); }
  P(g, 66, -14, 8, 6, '#ffe8a0'); P(g, -74, -14, 6, 6, '#ff3a3a');
  g.restore();
  textePixel(g, 'POLICE', x, y + 1, '#2a4ab0', 10, { ombre: null });
}
function graffiti(g, texte, x, y, couleur, rot = -.06, taille = 30) {
  textePixel(g, texte, x, y, couleur, taille * .7, { ombre: '#000000' });
  // les coulures
  const l = [...texte].length * 6 * PX * Math.max(1, Math.round(taille * .7 / 10)) / 2;
  for (let i = 0; i < 5; i++) P(g, x - l + 8 + i * l * .45, y + 8, 2, 6 + (i * 7) % 14, couleur);
}
function fenetrePano(g, x, y, w, h, seed) {
  g.save();
  g.beginPath(); g.rect(x, y, w, h); g.clip();
  degrade(g, y, y + h, ['#0a0620', '#2a1048', '#5a1a4a'], x, x + w);
  skyline(g, y + h, seed, { hmin: h * .3, hmax: h * .9, couleur: '#140c28' });
  skyline(g, y + h + 10, seed + 3, { hmin: h * .2, hmax: h * .5, couleur: '#0a0618', fen: .3 });
  g.restore();
  P(g, x - 4, y - 4, w + 8, 6, '#2a2a3a'); P(g, x - 4, y + h - 2, w + 8, 6, '#2a2a3a');
  P(g, x - 4, y - 4, 6, h + 8, '#2a2a3a'); P(g, x + w - 2, y - 4, 6, h + 8, '#2a2a3a');
  for (let xx = x + w / 4; xx < x + w - 4; xx += w / 4) { P(g, xx - 2, y, 4, h, '#2a2a3a'); P(g, xx - 2, y, 2, h, '#4a4a5a'); }
}

// ---- Les décors ----------------------------------------------------------------------
const DECORS = {
  // L'extérieur de l'immeuble (cinématique d'ouverture)
  immeuble(g) {
    ciel(g, 300);
    skyline(g, 300, 11, { hmin: 120, hmax: 260 });
    // l'immeuble moderne du héros, au centre
    g.fillStyle = '#1e1a34'; g.fillRect(300, 20, 360, 300);
    for (let y = 40; y < 290; y += 34) for (let x = 320; x < 640; x += 44) {
      g.fillStyle = (x * 7 + y) % 5 ? '#2a3a6a' : '#ffd86a'; g.globalAlpha = (x * 7 + y) % 5 ? .6 : .8; g.fillRect(x, y, 28, 20); g.globalAlpha = 1;
    }
    cadreNeon(g, 300, 20, 360, 300, '#35e0ff', 2);
    neon(g, 'RÉSIDENCE ÉTOILE', 480, 34, '#f2698c', 16);
    g.fillStyle = '#0c0a14'; g.fillRect(430, 230, 100, 90);
    g.fillStyle = '#ffd86a'; g.globalAlpha = .25; g.fillRect(436, 236, 88, 84); g.globalAlpha = 1;
    pave(g, 320, ['#1a1828', '#201d30'], 46);
    // le ruban de police devant la porte
    g.save(); g.translate(0, 0);
    for (const [x0, y0, x1, y1] of [[380, 300, 580, 318], [384, 322, 576, 302]]) {
      g.strokeStyle = '#ffd83a'; g.lineWidth = 7; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
      g.strokeStyle = '#111'; g.lineWidth = 7; g.setLineDash([10, 14]); g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); g.setLineDash([]);
    }
    g.fillStyle = '#c9ccd4'; g.fillRect(376, 290, 6, 46); g.fillRect(578, 290, 6, 46);
    g.restore();
    voiturePolice(g, 170, 470, 1); voiturePolice(g, 800, 430, -1);
    lampadaire(g, 90, 360); lampadaire(g, 880, 360);
  },
  // L'appartement retourné
  appartement(g) {
    degrade(g, 0, 250, ['#2a2236', '#342a42']);
    g.fillStyle = '#3a2f48'; for (let x = 0; x < W; x += 60) g.fillRect(x, 0, 2, 250);
    fenetrePano(g, 560, 40, 330, 170, 21);
    g.fillStyle = '#1a1424'; g.fillRect(0, 238, W, 12);
    parquet(g, 250, '#4a3428', '#3e2a20');
    // les meubles renversés, les traces de lutte
    g.fillStyle = '#5a2a3a'; g.save(); g.translate(240, 330); g.rotate(-.35); g.fillRect(-70, -24, 140, 40); g.fillStyle = '#6a3448'; g.fillRect(-70, -40, 140, 18); g.restore();
    g.fillStyle = '#3a2a1e'; g.save(); g.translate(700, 420); g.rotate(.9); g.fillRect(-40, -12, 80, 24); g.restore();
    g.fillStyle = '#2a1e16'; g.fillRect(660, 438, 6, 30); g.fillRect(716, 400, 6, 30);
    // des papiers, du verre brisé, un cadre au sol
    const r = graine(5);
    for (let i = 0; i < 22; i++) { g.fillStyle = r() < .5 ? '#e8e4d8' : '#cfe6f6'; g.save(); g.translate(120 + r() * 720, 300 + r() * 260); g.rotate(r() * 3); g.fillRect(-6, -4, 12 * (.5 + r()), 8 * (.4 + r() * .6)); g.restore(); }
    g.fillStyle = '#6a4a2a'; g.save(); g.translate(470, 470); g.rotate(.2); g.fillRect(-16, -12, 32, 24); g.fillStyle = '#e8d8c0'; g.fillRect(-12, -8, 24, 16); g.restore();
    // la lampe tombée
    g.strokeStyle = '#c9ccd4'; g.lineWidth = 4; g.beginPath(); g.moveTo(90, 520); g.lineTo(190, 470); g.stroke();
    g.fillStyle = '#ffd86a'; g.beginPath(); g.ellipse(195, 466, 18, 12, -.4, 0, TAU); g.fill();
    porte(g, 60, 118, 72, 124, '#3a2a20');
  },
  // Salle 1 : le hall
  hall(g) {
    degrade(g, 0, 250, ['#3a3226', '#4a3e2c']);
    g.fillStyle = '#5a4a34'; for (let x = 0; x < W; x += 80) g.fillRect(x, 0, 6, 250);
    g.fillStyle = '#2a2218'; g.fillRect(0, 236, W, 14);
    // l'ascenseur
    g.fillStyle = '#8a8e99'; g.fillRect(400, 70, 160, 170);
    g.fillStyle = '#6a6e79'; g.fillRect(410, 80, 68, 160); g.fillRect(482, 80, 68, 160);
    g.fillStyle = '#ffd86a'; g.fillRect(468, 50, 24, 12);
    g.font = '9px "Archivo Black"'; g.fillStyle = '#3a2a10'; g.textAlign = 'center'; g.fillText('3', 480, 59);
    // carrelage en damier, usé
    for (let y = 250; y < H; y += 32) for (let x = 0; x < W; x += 32) {
      const n = (x / 32 + (y - 250) / 32) % 2;
      g.fillStyle = n ? '#d8ceb4' : '#6a5e4a'; g.fillRect(x, y, 32, 32);
      g.fillStyle = n ? '#eee4c8' : '#7e715a'; g.fillRect(x, y, 32, 2); g.fillRect(x, y, 2, 32);
      if ((x * 7 + y * 3) % 5 === 0) { g.fillStyle = 'rgba(40,30,20,.25)'; g.fillRect(x + 8, y + 14, 10, 2); }   // l'usure
    }
    // le lambris et les appliques au mur
    g.fillStyle = '#2a2016'; g.fillRect(0, 170, 398, 66); g.fillRect(562, 170, W - 562, 66);
    for (let x = 0; x < W; x += 60) { if (x + 54 > 398 && x < 562) continue; g.fillStyle = '#3a2c1e'; g.fillRect(x + 6, 178, 48, 50); g.fillStyle = '#4a3a28'; g.fillRect(x + 6, 178, 48, 2); }
    g.fillStyle = '#5a4a34'; g.fillRect(0, 168, 398, 4); g.fillRect(562, 168, W - 562, 4);
    for (const x of [60, 300, 660, 900]) {
      const d = g.createRadialGradient(x, 70, 2, x, 70, 70); d.addColorStop(0, 'rgba(255,200,120,.55)'); d.addColorStop(1, 'rgba(255,200,120,0)');
      g.fillStyle = d; g.fillRect(x - 70, 0, 140, 160);
      g.fillStyle = '#c8a050'; g.fillRect(x - 6, 74, 12, 4); g.fillStyle = '#fff0c8'; g.fillRect(x - 4, 62, 8, 12);
    }
    degrade(g, 250, H, ['rgba(0,0,0,.05)', 'rgba(0,0,0,.35)']);
    g.fillStyle = '#7a2a2a'; g.fillRect(380, 260, 200, 340);
    g.fillStyle = '#8a3434'; g.fillRect(392, 260, 176, 340);
    // boîtes aux lettres
    for (let i = 0; i < 12; i++) { g.fillStyle = '#6a5a3a'; g.fillRect(620 + (i % 6) * 34, 110 + (i / 6 | 0) * 40, 30, 34); g.fillStyle = '#2a2016'; g.fillRect(626 + (i % 6) * 34, 120 + (i / 6 | 0) * 40, 18, 3); }
    porte(g, 140, 116, 90, 128, '#4a3820', '#ffd86a');
    neon(g, 'SORTIE', 185, 100, '#5df08a', 12);
  },
  // Salle 2 : le centre-ville
  centreville(g) {
    ciel(g, 230);
    skyline(g, 232, 31, { hmin: 140, hmax: 230 });
    skyline(g, 240, 37, { hmin: 60, hmax: 140, couleur: '#1a1230', fen: .6 });
    affiche(g, 60, 40, 170, 90, ['#3a0a4a', '#8a1a6a'], 'AERO COLA', '#f2698c');
    affiche(g, 380, 20, 200, 70, ['#0a2a4a', '#1a6a8a'], 'DISQUE D\'OR', '#35e0ff');
    affiche(g, 730, 50, 170, 80, ['#4a2a0a', '#8a5a1a'], 'VIEUX THÉÂTRE', '#ffd83a');
    g.fillStyle = '#0c0a18'; g.fillRect(0, 238, W, 10);
    pave(g, 248, ['#1e1b2e', '#262238'], 48);
    // la fontaine au centre de la place
    // la place : un grand cercle de pavés clairs autour de la fontaine
    ovale(g, 480, 404, 200, 64, '#2a2640'); ovale(g, 480, 404, 192, 60, '#322c4a');
    for (let k = 0; k < 24; k++) { const a = k / 24 * TAU; P(g, 480 + Math.cos(a) * 160, 404 + Math.sin(a) * 50, 4, 2, '#1e1b2e'); }
    // la fontaine : bassin de pierre, eau, vasque, la statue du lanceur
    ombreSol(g, 480, 432, 124, 20);
    ovale(g, 480, 412, 116, 36, '#14121e'); ovale(g, 480, 408, 112, 34, '#6a6684'); ovale(g, 480, 406, 112, 32, '#8a86a4');
    ovale(g, 480, 404, 98, 24, '#4a4660'); ovale(g, 480, 404, 94, 22, '#1a4a7a'); ovale(g, 480, 402, 86, 18, '#2a6aa0');
    for (const [dx, dy, l] of [[-50, 0, 24], [20, -8, 30], [40, 8, 18], [-20, 10, 14]]) P(g, 480 + dx, 402 + dy, l, 2, '#7ad0ff');
    P(g, 468, 360, 24, 42, '#14121e'); P(g, 470, 362, 20, 40, '#6a6684'); P(g, 470, 362, 4, 40, '#9a96b4');
    ovale(g, 480, 362, 30, 8, '#14121e'); ovale(g, 480, 360, 28, 6, '#8a86a4'); ovale(g, 480, 360, 22, 4, '#2a6aa0');
    // la statue : un lanceur de disque, bras tendu
    // jambes écartées, buste, tête, bras tendu qui lâche le disque
    P(g, 466, 326, 10, 34, '#14121e'); P(g, 484, 326, 10, 34, '#14121e'); P(g, 468, 328, 6, 32, '#b8a060'); P(g, 486, 328, 6, 32, '#9a8448');
    P(g, 464, 290, 32, 40, '#14121e'); P(g, 466, 292, 28, 36, '#b8a060'); P(g, 466, 292, 8, 36, '#e8d8a0');
    P(g, 470, 270, 20, 22, '#14121e'); P(g, 472, 272, 16, 18, '#d8c080'); P(g, 472, 272, 6, 18, '#f0e4b0');
    P(g, 492, 294, 34, 10, '#14121e'); P(g, 494, 296, 30, 6, '#d8c080');
    P(g, 448, 300, 18, 8, '#14121e'); P(g, 450, 302, 14, 4, '#9a8448');
    ovale(g, 536, 296, 14, 6, '#14121e'); ovale(g, 536, 296, 12, 4, '#ffd83a'); P(g, 530, 294, 8, 2, '#fff6c8');
    lampadaire(g, 120, 300, 170, '#f2698c'); lampadaire(g, 820, 300, 170, '#35e0ff');
  },
  // Salle 3 : la rue des Étoiles Noires
  rue(g) {
    degrade(g, 0, 250, ['#08060e', '#14101e']);
    // les façades serrées, brique et béton, une par bloc de 150
    const r = graine(9);
    for (let x = 0; x < W; x += 150) {
      const brique = (x / 150) % 2 === 0, c = brique ? '#2a1e28' : '#221e2c';
      P(g, x, 0, 148, 240, c);
      if (brique) for (let y = 4; y < 240; y += 8) for (let xx = x + ((y / 8) % 2) * 8; xx < x + 146; xx += 16) P(g, xx, y, 14, 2, '#32242e');
      else for (let y = 0; y < 240; y += 40) P(g, x, y, 148, 2, '#2a2636');
      P(g, x + 146, 0, 4, 240, '#0c0a12'); P(g, x, 0, 2, 240, brique ? '#3a2a34' : '#2e2a3a');
      // la corniche
      P(g, x, 0, 148, 8, '#14101a'); P(g, x, 6, 148, 2, '#3a3046');
    }
    // les fenêtres, allumées ou non, avec appui et volets
    for (let x = 20; x < W; x += 75) for (let y = 26; y < 150; y += 58) {
      if (x > 820 && y > 100) continue;
      const on = r() < .3, chaud = r() < .6;
      P(g, x - 2, y - 2, 38, 46, '#0a0810');
      P(g, x, y, 34, 40, on ? (chaud ? '#c8903a' : '#3a8ab0') : '#141220');
      if (on) { P(g, x, y, 34, 6, chaud ? '#ffd86a' : '#7ad8ff'); P(g, x + 4, y + 10, 10, 30, chaud ? '#8a5a2a' : '#1a4a6a'); }
      else { P(g, x + 2, y + 2, 10, 2, '#2a2840'); }
      P(g, x + 16, y, 2, 40, '#0a0810'); P(g, x, y + 18, 34, 2, '#0a0810');
      P(g, x - 4, y + 40, 42, 4, '#4a4458');
    }
    // les escaliers de secours (métal noir, zigzag)
    for (const fx of [150, 450]) {
      for (let y = 80; y < 240; y += 58) {
        P(g, fx + 10, y, 120, 4, '#0a0a10'); P(g, fx + 10, y - 16, 120, 2, '#14141c');
        for (let k = 0; k < 120; k += 8) P(g, fx + 10 + k, y - 16, 2, 16, '#14141c');
        // la volée de marches
        for (let k = 0; k < 14; k++) P(g, fx + 20 + k * 6, y + 4 + k * 4, 8, 2, '#1a1a24');
      }
    }
    // les fils électriques entre les façades, et le linge
    for (const [y0, y1] of [[60, 76], [104, 96]]) for (let x = 0; x < W; x += 4) P(g, x, Math.round(y0 + (y1 - y0) * x / W + Math.sin(x / W * Math.PI) * 14), 4, 2, '#08060c');
    for (const [x, c] of [[300, '#f2698c'], [324, '#ffd83a'], [350, '#35e0ff'], [620, '#5df08a'], [646, '#f2f2f4']]) { const y = Math.round(60 + 16 * x / W + Math.sin(x / W * Math.PI) * 14); P(g, x, y + 2, 14, 16, c); P(g, x, y + 14, 14, 4, '#0a0812'); }
    // les climatiseurs qui dépassent
    for (const [x, y] of [[96, 140], [380, 84], [700, 140], [610, 26]]) { P(g, x - 2, y - 2, 34, 24, '#0a0810'); P(g, x, y, 30, 20, '#6a6e7a'); P(g, x, y, 30, 4, '#8a8e9a'); for (let k = 4; k < 28; k += 4) P(g, x + k, y + 6, 2, 12, '#3a3e48'); }
    // les boutiques au rez-de-chaussée : rideaux de fer et enseignes
    for (const [x, nom, c] of [[30, 'RAMEN', '#ff5340'], [330, 'TATOO', '#b07aff'], [560, 'BAR 24H', '#35e0ff']]) {
      P(g, x - 2, 176, 124, 64, '#0a0810'); P(g, x, 178, 120, 60, '#3a3e48');
      for (let y = 182; y < 236; y += 6) P(g, x, y, 120, 2, '#2a2e36');
      P(g, x, 178, 120, 4, '#5a5e6a');
      neon(g, nom, x + 60, 166, c, 14, 110);
    }
    // les tags, par-dessus les rideaux de fer
    graffiti(g, 'KIRKITO TE VOIT', 250, 215, '#ff5340', -.05, 30);
    graffiti(g, "T'ES MORT", 720, 205, '#5df08a', .04, 34);
    neon(g, 'N°42', 880, 120, '#f2698c', 18);
    porte(g, 845, 136, 70, 104, '#2a1a1a', '#f2698c');
    // le trottoir, la bordure, puis la chaussée
    P(g, 0, 238, W, 10, '#0a0810'); P(g, 0, 240, W, 2, '#3a3448');
    pave(g, 248, ['#16141e', '#1b1824'], 40);
    // la bouche d'égout et les marquages
    ovale(g, 760, 560, 30, 8, '#0a0810'); ovale(g, 760, 560, 26, 6, '#2a2836');
    for (let k = -20; k < 22; k += 6) P(g, 760 + k, 556, 2, 8, '#14121c');
    for (let x = 40; x < W; x += 120) P(g, x, 470, 60, 4, '#5a5a4a');
    // les flaques : nappes sombres et reflets des néons en traits nets
    for (const [x, y, w, c] of [[200, 430, 90, '#35e0ff'], [600, 520, 120, '#ff5340'], [420, 330, 60, '#b07aff']]) {
      ovale(g, x, y, w, Math.round(w * .18), '#0e0c18');
      P(g, x - w * .6, y - 2, w * .9, 2, c); P(g, x - w * .3, y + 4, w * .5, 2, melange(c, '#0e0c18', .5));
    }
    // papiers et canettes
    for (let i = 0; i < 14; i++) P(g, 60 + r() * 840, 270 + r() * 300, 4 + r() * 6, 2 + r() * 4, ['#8a8a7a', '#5a6a5a', '#c8c0a8', '#c84a3a'][i % 4]);
    lampadaire(g, 520, 300, 170, '#ffd86a');
  },
  // Salle 3 : la station de métro Aeropolis-Centre
  metro(g) {
    // le mur du fond : carreaux blancs biseautés, frise bleue, affiches
    P(g, 0, 0, W, 112, '#c8ccd8');
    for (let y = 0; y < 112; y += 12) for (let x = (y / 12) % 2 * 12; x < W; x += 24) { P(g, x, y, 22, 10, '#dde0ea'); P(g, x, y, 22, 2, '#f0f2f8'); P(g, x, y + 8, 22, 2, '#a8acba'); }
    P(g, 0, 60, W, 12, '#2a4ab0'); P(g, 0, 60, W, 2, '#4a6ad0'); P(g, 0, 70, W, 2, '#1a2a6a');
    // le panneau de la station
    P(g, 330, 10, 300, 40, '#0a0c14'); P(g, 334, 14, 292, 32, '#1a2a6a'); P(g, 334, 14, 292, 2, '#4a6ad0');
    textePixel(g, 'AEROPOLIS-CENTRE', 488, 30, '#f2f2f4', 12);
    P(g, 344, 22, 16, 16, '#ffd83a'); textePixel(g, 'M', 352, 30, '#0a0c14', 12, { ombre: null });
    // les affiches (cadres noirs, aplats de couleur)
    for (const [x, c1, c2, t] of [[40, '#f2698c', '#3a0a4a', 'AERO COLA'], [670, '#35e0ff', '#0a2a4a', 'SWAG CLUB'], [190, '#ffd83a', '#4a2a0a', 'CE SOIR']]) {
      P(g, x - 2, 8, 128, 48, '#0a0c14'); P(g, x, 10, 124, 44, c2); P(g, x, 40, 124, 14, c1);
      textePixel(g, t, x + 62, 24, '#f2f2f4', 9);
    }
    // les lampes du quai
    for (let x = 60; x < W; x += 140) { P(g, x - 2, 96, 64, 10, '#0a0c14'); P(g, x, 98, 60, 6, '#fff6c8'); }
    // la fosse des voies : sombre, rails qui brillent, traverses
    P(g, 0, 112, W, 136, '#0a0a12');
    for (let x = 0; x < W; x += 24) P(g, x, 210, 14, 30, '#16141c');
    P(g, 0, 214, W, 4, '#6a6e7a'); P(g, 0, 214, W, 2, '#c8ccd8'); P(g, 0, 232, W, 4, '#6a6e7a'); P(g, 0, 232, W, 2, '#c8ccd8');
    P(g, 0, 112, W, 6, '#16141c');
    // le tunnel à gauche et à droite
    for (const x of [0, W - 70]) { P(g, x, 112, 70, 136, '#040408'); for (let k = 0; k < 6; k++) P(g, x + 4, 120 + k * 20, 62, 2, '#14121c'); }
    // le bord du quai : bande jaune à picots, puis le carrelage du quai
    P(g, 0, 242, W, 10, '#0a0a12'); P(g, 0, 244, W, 8, '#e8c030');
    for (let x = 0; x < W; x += 8) P(g, x + 2, 246, 2, 2, '#a8861e');
    pave(g, 252, ['#5a5e6e', '#4e5262'], 48);
    // les piliers carrelés et les bancs
    for (const x of [150, 470, 790]) {
      P(g, x - 2, 252, 44, 8, '#2a2c36');
    }
    for (const x of [270, 610]) {
      ombreSol(g, x + 40, 300, 50, 8);
      P(g, x - 2, 270, 84, 14, '#0a0c14'); P(g, x, 272, 80, 8, '#c8302a'); P(g, x, 272, 80, 2, '#e8504a');
      P(g, x + 6, 282, 6, 16, '#0a0c14'); P(g, x + 68, 282, 6, 16, '#0a0c14');
    }
    // le distributeur
    P(g, 880, 250, 50, 70, '#0a0c14'); P(g, 882, 252, 46, 66, '#2a4ab0'); P(g, 888, 258, 34, 26, '#35e0ff'); P(g, 888, 258, 34, 4, '#9ff6ff');
    for (let k = 0; k < 6; k++) P(g, 888 + (k % 3) * 12, 290 + Math.floor(k / 3) * 10, 8, 6, '#ffd83a');
    // les flaques d'eau qui gouttent du plafond
    for (const [x, y] of [[300, 460], [700, 520]]) { ovale(g, x, y, 50, 10, '#3e4252'); P(g, x - 30, y - 2, 50, 2, '#8a92a8'); }
  },
  // Salle 4 : le toit
  toit(g) {
    ciel(g, 260);
    skyline(g, 262, 51, { hmin: 60, hmax: 200 });
    skyline(g, 262, 57, { hmin: 30, hmax: 90, couleur: '#1a1230', fen: .6 });
    // le château d'eau et l'enseigne sur les toits voisins
    g.fillStyle = '#1a1626'; g.fillRect(96, 150, 8, 100); g.fillRect(156, 150, 8, 100);
    g.fillStyle = '#2a2236'; g.fillRect(84, 100, 92, 56); g.fillStyle = '#3a3046'; for (let x = 88; x < 176; x += 8) g.fillRect(x, 100, 4, 56);
    for (let k = 0; k < 30; k += 2) P(g, 80 + k * 1.66, 100 - k, 100 - k * 3.33, 2, '#1a1626');
    g.fillStyle = '#3a3646'; g.fillRect(0, 250, W, 16);
    // le parapet et son garde-corps
    g.fillStyle = '#4a4656'; g.fillRect(0, 244, W, 8); g.fillStyle = '#6a6676'; g.fillRect(0, 244, W, 2);
    for (let x = 0; x < W; x += 40) { g.fillStyle = '#5a5666'; g.fillRect(x, 222, 4, 24); }
    g.fillStyle = '#5a5666'; g.fillRect(0, 222, W, 4);
    // le sol : dalles de béton et gravier
    g.fillStyle = '#2a2836'; g.fillRect(0, 262, W, H - 262);
    const r = graine(29);
    for (let y = 266; y < H; y += 48) for (let x = ((y / 48) % 2) * 32; x < W; x += 64) { g.fillStyle = '#322f40'; g.fillRect(x + 2, y + 2, 60, 44); g.fillStyle = '#3a3748'; g.fillRect(x + 2, y + 2, 60, 2); }
    for (let i = 0; i < 500; i++) { g.fillStyle = r() > .5 ? '#3e3a4e' : '#1e1c28'; g.fillRect(Math.floor(r() * W / 2) * 2, 266 + Math.floor(r() * (H - 266) / 2) * 2, 2, 2); }
    // les flaques qui reflètent les néons
    for (const [x, y, c] of [[620, 420, '#35e0ff'], [240, 330, '#f2698c'], [760, 540, '#35e0ff']]) {
      ovale(g, x, y, 60, 14, '#1a1826');
      P(g, x - 40, y - 2, 80, 2, c); P(g, x - 20, y + 4, 40, 2, melange(c, '#1a1826', .5));
    }
    // le H de l'héliport
    ovale(g, 480, 420, 124, 56, '#a8902e'); ovale(g, 480, 420, 116, 50, '#322f40');
    P(g, 452, 396, 10, 48, '#a8902e'); P(g, 498, 396, 10, 48, '#a8902e'); P(g, 452, 416, 56, 8, '#a8902e');
    // les climatiseurs, les tuyaux, l'antenne
    P(g, 38, 468, 94, 74, '#14161c'); P(g, 40, 470, 90, 70, '#5a5e6a'); P(g, 40, 470, 90, 4, '#7a7e8a');
    ovale(g, 85, 505, 27, 27, '#14161c'); ovale(g, 85, 505, 24, 24, '#3a3e48');
    for (let k = 0; k < 4; k++) { const a = k * Math.PI / 4; for (let d = -20; d <= 20; d += 2) P(g, 85 + Math.cos(a) * d, 505 + Math.sin(a) * d, 2, 2, '#5a5e6a'); }
    P(g, 858, 298, 18, 224, '#14161c'); P(g, 860, 300, 14, 220, '#4a4e58'); P(g, 860, 300, 4, 220, '#6a6e78'); P(g, 820, 300, 80, 10, '#4a4e58');
    P(g, 0, 556, 304, 10, '#14161c'); P(g, 0, 558, 300, 6, '#4a4e58'); P(g, 0, 558, 300, 2, '#6a6e78');
    P(g, 294, 556, 10, H - 556, '#14161c'); P(g, 296, 558, 6, H - 558, '#4a4e58');
    neon(g, 'AEROPOLIS', 480, 210, '#35e0ff', 26);
  },
  // Salle 5 : le couloir de Neegy
  couloir(g) {
    degrade(g, 0, 250, ['#0a0810', '#161220']);
    for (let x = 30; x < W; x += 180) {
      porte(g, x, 104, 80, 136, '#1e1a2a', x % 360 ? '#ffd83a' : '#35e0ff');
      g.fillStyle = '#ffd83a'; g.globalAlpha = .1; g.fillRect(x - 10, 236, 100, 30); g.globalAlpha = 1;
    }
    g.fillStyle = '#ffd83a'; for (let x = 0; x < W; x += 6) g.fillRect(x, 60, 3, 2);
    // le papier peint à motifs et les tableaux dorés entre les portes
    for (let y = 70; y < 236; y += 12) for (let x = (y / 12 % 2) * 6; x < W; x += 12) { g.fillStyle = 'rgba(255,216,58,.07)'; g.fillRect(x, y, 4, 4); }
    for (let x = 120; x < 860; x += 180) {
      g.fillStyle = '#c89a2a'; g.fillRect(x, 110, 54, 70); g.fillStyle = '#ffd83a'; g.fillRect(x, 110, 54, 2);
      g.fillStyle = '#1a1426'; g.fillRect(x + 6, 116, 42, 58);
      g.fillStyle = '#ffd83a'; g.fillRect(x + 21, 128, 12, 12); g.fillRect(x + 17, 142, 20, 22);   // un buste doré
    }
    // les lustres
    for (const x of [210, 570]) {
      g.fillStyle = '#c89a2a'; g.fillRect(x - 1, 0, 2, 26); g.fillRect(x - 24, 26, 48, 4);
      for (let k = -2; k <= 2; k++) { g.fillStyle = '#fff2c8'; g.fillRect(x + k * 10 - 2, 18, 4, 8); }
      const d = g.createRadialGradient(x, 30, 4, x, 30, 120); d.addColorStop(0, 'rgba(255,216,120,.35)'); d.addColorStop(1, 'rgba(255,216,120,0)');
      g.fillStyle = d; g.fillRect(x - 120, 0, 240, 160);
    }
    g.fillStyle = '#0a0810'; g.fillRect(0, 238, W, 10);
    // le parquet en point de Hongrie
    for (let y = 248; y < H; y += 16) for (let x = 0; x < W; x += 32) {
      const n = ((x / 32) + Math.floor((y - 248) / 16)) % 2;
      g.fillStyle = n ? '#2a1e18' : '#33251c'; g.fillRect(x, y, 32, 16);
      g.fillStyle = n ? '#3a2a20' : '#42301f'; g.fillRect(x, y, 32, 2);
    }
    // le tapis doré jusqu'au bureau
    g.fillStyle = '#4a3a10'; g.fillRect(0, 380, W, 70); g.fillStyle = '#6a5418'; g.fillRect(0, 386, W, 58);
    g.fillStyle = '#ffd83a'; g.globalAlpha = .4; g.fillRect(0, 388, W, 2); g.fillRect(0, 440, W, 2); g.globalAlpha = 1;
    porte(g, 870, 90, 80, 150, '#5a4410', '#ffd83a');
    neon(g, 'NEEGY', 910, 74, '#ffd83a', 14);
  },
  // Salle 6 : le bureau de Neegy
  bureau(g) {
    degrade(g, 0, 260, ['#0a0812', '#14101e']);
    fenetrePano(g, 40, 20, 880, 210, 77);
    g.fillStyle = '#0c0a14'; g.fillRect(0, 230, W, 18);
    g.fillStyle = '#ffd83a'; g.fillRect(0, 230, W, 3);
    // le sol de marbre noir aux veines dorées
    degrade(g, 248, H, ['#16131e', '#0e0c14']);
    g.strokeStyle = 'rgba(255,216,58,.18)'; g.lineWidth = 1.5;
    const r = graine(13);
    for (let i = 0; i < 16; i++) { g.beginPath(); let x = r() * W, y = 250 + r() * 350; g.moveTo(x, y); for (let j = 0; j < 4; j++) { x += 40 + r() * 60; y += (r() - .5) * 50; g.lineTo(x, y); } g.stroke(); }
    // les dalles de marbre
    for (let y = 248; y < H; y += 64) for (let x = 0; x < W; x += 64) { g.fillStyle = 'rgba(255,255,255,.03)'; g.fillRect(x, y, 62, 62); g.fillStyle = 'rgba(255,216,58,.12)'; g.fillRect(x, y, 64, 2); g.fillRect(x, y, 2, 64); }
    // les colonnes dorées et les statues de Neegy
    for (const x of [40, 880]) {
      g.fillStyle = '#2a2014'; g.fillRect(x, 20, 40, 228); g.fillStyle = '#c89a2a'; g.fillRect(x + 4, 20, 6, 228); g.fillStyle = '#ffd83a'; g.fillRect(x, 20, 40, 8); g.fillRect(x, 240, 40, 8);
    }
    for (const x of [150, 810]) {
      ombreSol(g, x, 330, 40, 10);
      g.fillStyle = '#4a3a20'; g.fillRect(x - 30, 290, 60, 40); g.fillStyle = '#6a5428'; g.fillRect(x - 30, 290, 60, 4);
      g.fillStyle = '#c89a2a'; g.fillRect(x - 14, 220, 28, 70); g.fillStyle = '#ffd83a'; g.fillRect(x - 14, 220, 8, 70);
      g.fillStyle = '#c89a2a'; g.fillRect(x - 10, 196, 20, 24); g.fillStyle = '#ffd83a'; g.fillRect(x - 10, 196, 6, 24);
      g.fillStyle = '#8a6a1a'; g.fillRect(x - 22, 232, 8, 40); g.fillRect(x + 14, 232, 8, 40);
    }
    // le tapis rouge jusqu'au bureau
    g.fillStyle = '#4a0e14'; g.fillRect(420, 300, 120, H - 300); g.fillStyle = '#7a1a22'; g.fillRect(428, 300, 104, H - 300);
    g.fillStyle = '#ffd83a'; g.fillRect(428, 300, 2, H - 300); g.fillRect(530, 300, 2, H - 300);
    // le grand bureau de verre
    ombreSol(g, 480, 300, 150, 18);
    g.fillStyle = 'rgba(160,220,255,.25)'; g.fillRect(340, 262, 280, 36);
    g.strokeStyle = 'rgba(200,240,255,.6)'; g.lineWidth = 2; g.strokeRect(340, 262, 280, 36);
    g.fillStyle = '#ffd83a'; g.fillRect(350, 298, 6, 22); g.fillRect(604, 298, 6, 22);
    cadreNeon(g, 6, 6, W - 12, 240, '#35e0ff', 2);
  },
  // Le vaisseau AEROWORLD
  // AEROWORLD : un vaisseau habité, coque gris acier rivetée, lumières ambrées,
  // une grande baie vitrée sur l'espace (la planète y tourne, dessinée à part)
  vaisseau(g) {
    const P = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
    // --- le plafond : tuyaux, câbles, lampes suspendues
    P(0, 0, W, 34, '#10131e');
    for (let x = 0; x < W; x += 6) P(x, 30, 4, 4, '#1a1f30');
    P(0, 8, W, 6, '#2a3248'); P(0, 8, W, 2, '#4a5672'); P(0, 18, W, 4, '#3a2a20'); P(0, 18, W, 2, '#6a4a30');
    for (let x = 40; x < W; x += 120) { P(x, 6, 10, 12, '#5a6684'); P(x + 2, 6, 6, 2, '#8a96b4'); }
    // --- les murs : panneaux rivetés
    P(0, 34, W, 176, '#1b2030');
    for (let x = 0; x < W; x += 96) {
      P(x, 34, 2, 176, '#0e111c'); P(x + 2, 34, 2, 176, '#2c3450');
      for (let y = 46; y < 206; y += 40) { P(x + 8, y, 4, 4, '#3e4864'); P(x + 8, y, 2, 2, '#6a7898'); P(x + 84, y, 4, 4, '#3e4864'); P(x + 84, y, 2, 2, '#6a7898'); }
    }
    for (let y = 74; y < 210; y += 40) P(0, y, W, 2, '#151a28');
    // les grilles d'aération et les écrans de bord, à gauche et à droite
    for (const x of [24, 852]) {
      P(x, 60, 84, 52, '#0c0f18'); P(x + 2, 62, 80, 48, '#0a1a24');
      for (let k = 0; k < 6; k++) P(x + 8, 70 + k * 6, 20 + ((k * 37) % 40), 2, k % 3 ? '#35e0ff' : '#5df08a');
      P(x + 56, 70, 18, 18, '#123040'); P(x + 60, 74, 10, 10, '#35e0ff');
      P(x, 124, 84, 36, '#232a3e');
      for (let k = 0; k < 7; k++) P(x + 6 + k * 11, 130, 6, 24, '#0e111c');
    }
    // --- LA BAIE VITRÉE
    const bx = 232, by = 40, bw = 496, bh = 150;
    P(bx - 14, by - 10, bw + 28, bh + 22, '#0c0f18');
    P(bx - 10, by - 6, bw + 20, bh + 14, '#3a4462');
    P(bx - 10, by - 6, bw + 20, 2, '#6a7898');
    P(bx - 6, by - 2, bw + 12, bh + 6, '#262d42');
    // l'espace : bleu nuit, nébuleuse rose et violette
    degrade(g, by, by + bh, ['#04040e', '#0a0824', '#1a0c36', '#24103e'], bx, bx + bw);
    const r = graine(91);
    for (let k = 0; k < 9; k++) {
      const cx = bx + 60 + r() * (bw - 120), cy = by + 20 + r() * (bh - 40), rr = 30 + r() * 50;
      const d = g.createRadialGradient(cx, cy, 2, cx, cy, rr);
      d.addColorStop(0, k % 2 ? 'rgba(242,105,140,.32)' : 'rgba(150,80,255,.3)'); d.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = d; g.fillRect(cx - rr, cy - rr, rr * 2, rr * 2);
    }
    for (let k = 0; k < 120; k++) { const c = r(); P(bx + Math.floor(r() * bw / 2) * 2, by + Math.floor(r() * bh / 2) * 2, 2, 2, c > .9 ? '#ffffff' : c > .6 ? '#9fb4e8' : '#4a5a8a'); }
    // les montants de la baie
    for (const x of [bx + bw / 3, bx + 2 * bw / 3]) { P(x - 4, by, 8, bh, '#2c3450'); P(x - 4, by, 2, bh, '#4a5672'); P(x + 2, by, 2, bh, '#151a28'); }
    P(bx, by, bw, 2, '#35e0ff'); P(bx, by + bh - 2, bw, 2, '#35e0ff');
    // les rivets du cadre
    for (let x = bx - 6; x < bx + bw + 6; x += 24) { P(x, by - 6, 4, 4, '#8a96b4'); P(x, by + bh + 4, 4, 4, '#8a96b4'); }
    // --- la plaque du nom (le néon est dessiné par-dessus)
    P(330, 190, 300, 20, '#0c0f18'); P(332, 192, 296, 16, '#141826');
    // --- le bas des murs : plinthe et bande de lumière ambrée
    P(0, 210, W, 30, '#151a28');
    for (let x = 0; x < W; x += 32) { P(x, 214, 28, 4, '#1f2638'); P(x, 226, 28, 2, '#0e111c'); }
    P(0, 236, W, 4, '#ffb347'); P(0, 236, W, 2, '#ffd890');
    for (let x = 0; x < W; x += 48) P(x, 240, 24, 4, '#c87a2a');
    P(0, 244, W, 6, '#0b0d16');
    // --- le pont : tôles larmées, joints, rivets
    degrade(g, 250, H, ['#2a3044', '#222839', '#1a1f2e'], 0, W);
    for (let y = 250; y < H; y += 44) {
      P(0, y, W, 2, '#12151f');
      const dec = ((y - 250) / 44) % 2 ? 64 : 0;
      for (let x = -dec; x < W; x += 128) { P(x, y, 2, 44, '#12151f'); P(x + 2, y + 2, 2, 42, '#363e56'); P(x + 6, y + 6, 4, 4, '#4a5570'); P(x + 118, y + 34, 4, 4, '#4a5570'); }
    }
    // le motif larmé, en diagonale
    for (let y = 254; y < H; y += 10) for (let x = (y / 10 % 2) * 10; x < W; x += 20) P(x, y, 4, 2, 'rgba(90,104,140,.22)');
    // le tapis du salon
    const tx = 300, ty = 380, tw = 360, th = 128;
    P(tx - 4, ty - 4, tw + 8, th + 8, '#2a0e18');
    P(tx, ty, tw, th, '#7a2a3a'); P(tx + 8, ty + 8, tw - 16, th - 16, '#a8443a'); P(tx + 16, ty + 16, tw - 32, th - 32, '#7a2a3a');
    for (let x = tx + 24; x < tx + tw - 24; x += 24) { P(x, ty + 24, 8, 8, '#e0a050'); P(x + 4, ty + th - 32, 8, 8, '#e0a050'); }
    P(tx + tw / 2 - 40, ty + th / 2 - 14, 80, 28, '#e0a050'); P(tx + tw / 2 - 32, ty + th / 2 - 8, 64, 16, '#7a2a3a');
    for (let x = tx; x < tx + tw; x += 8) { P(x, ty + th + 4, 4, 6, '#e0a050'); P(x, ty - 10, 4, 6, '#e0a050'); }
    // les bandes de sécurité et les lignes de lumière au sol
    for (let x = 0; x < W; x += 24) { P(x, 250, 12, 6, '#ffb347'); P(x + 12, 250, 12, 6, '#1a1f2e'); }
    P(0, 586, W, 4, '#35e0ff'); P(0, 590, W, 10, '#0b0d16');
  },
};

// Les zones du vaisseau, dessinées par-dessus (elles changent avec la partie)
export function dessinerDecor(g, salle, t) {
  if (!salle) { g.fillStyle = '#05080f'; g.fillRect(0, 0, W, H); return; }
  // la version HD de la salle (au niveau des terrains du versus), qui s'anime seule
  if (dessinerDecorHD(g, salle.decor, t)) return;
  const fn = DECORS[salle.decor];
  if (fn) g.drawImage(peint(salle.decor, fn, salle.decor === 'vaisseau' ? 64 : 48), 0, 0, W, H);
  enPixels(g, v => vivant(v, salle.decor, t));
}

// Ce qui bouge dans chaque décor
function vivant(g, id, t) {
  if (id === 'immeuble') {
    // les gyrophares
    for (const [x, y] of [[170, 426], [800, 386]]) {
      const a = Math.sin(t * 10) > 0, c = a ? '#ff2a3a' : '#2a6aff';
      g.save(); g.globalAlpha = .25; ovale(g, x, y, 34, 14, c); g.globalAlpha = .45; ovale(g, x, y, 20, 8, c);
      g.globalAlpha = 1; P(g, x - 12, y - 4, 24, 8, c); P(g, x - 8, y - 4, 16, 2, '#ffffff'); g.restore();
      g.save(); g.globalAlpha = .08; g.fillStyle = a ? '#ff2a3a' : '#2a6aff'; g.fillRect(0, 0, W, H); g.restore();
    }
  }
  if (id === 'rue') {
    // le lampadaire qui clignote
    const on = (Math.sin(t * 23) + Math.sin(t * 7.3)) > -.4;
    if (on) {
      // le cône de lumière, en trois paliers nets
      g.save();
      for (const [k, a] of [[1, .05], [.7, .06], [.4, .08]]) {
        g.globalAlpha = a; g.fillStyle = '#ffd86a';
        for (let y = 150; y < 470; y += 2) { const l = Math.round((20 + (y - 150) * .55) * k / 2) * 2; g.fillRect(548 - l, y, l * 2, 2); }
      }
      g.globalAlpha = .12; ovale(g, 548, 470, 150, 22, '#ffd86a');
      g.restore();
    }
  }
  if (id === 'centreville' || id === 'toit' || id === 'bureau') {
    // le néon d'une enseigne qui grésille
    if (Math.sin(t * 31) > .93) { g.save(); g.globalAlpha = .06; g.fillStyle = '#f2698c'; g.fillRect(0, 0, W, 240); g.restore(); }
  }
  if (id === 'centreville' || id === 'toit') { voituresVolantes(g, t, id === 'toit' ? 150 : 110); drone(g, t, id === 'toit' ? 60 : 40); }
  if (id === 'centreville') { pigeons(g, t, 640, 470); jetFontaine(g, t); vapeur(g, t, 760, 560); }
  if (id === 'rue') { vapeur(g, t, 760, 556); chat(g, t); enseignesQuiClignotent(g, t); fenetresQuiSAllument(g, t); }
  if (id === 'toit') { pigeons(g, t, 700, 280); feuAntenne(g, t, 867, 296); }
  if (id === 'couloir' || id === 'bureau') poussieresDorees(g, t);
  if (id === 'metro') {
    // les néons du quai qui grésillent, et l'horloge des départs
    if (Math.sin(t * 17) > .9) P(g, 340, 98, 60, 6, '#8a8670');
    P(g, 840, 16, 90, 30, '#0a0c14'); textePixel(g, 'PROCHAIN', 885, 24, '#ffd83a', 7, { ombre: null });
    textePixel(g, (Math.floor(t) % 2 ? '00:3' : '00 3') + (9 - Math.floor(t) % 10), 885, 38, '#ff9a2a', 9, { ombre: null });
    // les gouttes qui tombent du plafond
    for (const x of [300, 700]) { const ph = (t * .9 + x) % 1; P(g, x, 112 + ph * 340, 2, 4, '#9ab0d0'); }
  }
  if (id === 'vaisseau') vivantVaisseau(g, t);
}

// ---- La vie des décors ---------------------------------------------------------------
// La circulation aérienne d'Aeropolis : deux couloirs de voitures volantes
function voituresVolantes(g, t, y0) {
  for (let k = 0; k < 7; k++) {
    const voie = k % 2, v = (voie ? -1 : 1) * (70 + (k * 37) % 60), y = y0 + voie * 26 + (k % 3) * 4;
    const x = ((k * 211 + t * v) % (W + 80) + W + 80) % (W + 80) - 40, d = Math.sign(v);
    const c = ['#c8302a', '#f2f2f4', '#2a4ab0', '#ffd83a'][k % 4];
    P(g, x - 12, y - 4, 24, 8, '#0a0812'); P(g, x - 10, y - 4, 20, 6, c); P(g, x - 6, y - 8, 12, 4, '#0a0812'); P(g, x - 4, y - 8, 8, 4, '#7ad8ff');
    P(g, x + d * 10, y - 2, 4, 2, '#fff6c8'); P(g, x - d * 12, y - 2, 2, 2, '#ff2a3a');
    // le faisceau des phares, en deux paliers
    g.save(); g.globalAlpha = .18; P(g, x + d * 14 - (d < 0 ? 30 : 0), y - 4, 30, 6, '#fff6c8'); g.restore();
  }
}
// Un drone de surveillance du gang, qui balaie la place
function drone(g, t, y0) {
  const x = 480 + Math.sin(t * .23) * 380, y = y0 + Math.sin(t * 1.3) * 6;
  P(g, x - 14, y, 28, 6, '#14161c'); P(g, x - 10, y + 2, 20, 2, '#3a3e48');
  const h = Math.floor(t * 30) % 2;
  P(g, x - 20, y - 2, h ? 12 : 4, 2, '#8a8e9a'); P(g, x + 8 + (h ? 0 : 8), y - 2, h ? 12 : 4, 2, '#8a8e9a');
  if (Math.sin(t * 6) > 0) P(g, x - 2, y + 6, 4, 2, '#ff2a3a');
  // son projecteur au sol
  g.save(); g.globalAlpha = .07;
  for (let k = 0; k < 10; k++) P(g, x - 4 - k * 4, y + 10 + k * 18, 8 + k * 8, 18, '#ffd86a');
  g.restore();
}
// Des pigeons qui picorent, et s'envolent d'un coup toutes les 11 s
function pigeons(g, t, x0, y0) {
  const cycle = t % 11, envol = cycle > 8 ? (cycle - 8) / 3 : 0;
  for (let k = 0; k < 5; k++) {
    const bx = x0 + k * 18 - 36 + Math.sin(k * 3) * 8, by = y0 + (k % 2) * 8;
    if (envol > 0) {
      const x = bx + envol * (k % 2 ? 260 : -220), y = by - envol * (300 + k * 30), aile = Math.floor(t * 14 + k) % 2;
      P(g, x - 4, y - 2, 8, 4, '#5a5a6a'); P(g, x - 8, y - (aile ? 6 : 0), 4, 2, '#8a8a9a'); P(g, x + 4, y - (aile ? 6 : 0), 4, 2, '#8a8a9a');
    } else {
      const pique = Math.sin(t * 5 + k * 2) > .6 ? 2 : 0;
      P(g, bx - 6, by - 6, 12, 6, '#5a5a6a'); P(g, bx - 4, by - 6, 6, 2, '#8a8a9a');
      P(g, bx + 4, by - 10 + pique, 4, 4, '#4a4a5a'); P(g, bx + 8, by - 8 + pique, 2, 2, '#e8a030'); P(g, bx + 6, by - 8 + pique, 2, 2, '#5df08a');
      P(g, bx - 2, by, 2, 2, '#e8a030'); P(g, bx + 2, by, 2, 2, '#e8a030');
    }
  }
}
// L'eau de la fontaine qui jaillit de la vasque et retombe en gouttes
function jetFontaine(g, t) {
  for (let k = 0; k < 16; k++) {
    const ph = (t * 1.4 + k / 16) % 1, a = (k / 16) * TAU;
    const x = 480 + Math.cos(a) * ph * 30, y = 356 - Math.sin(ph * Math.PI) * 22 + ph * 40;
    P(g, x, y, 2, 2, ph < .5 ? '#c8f0ff' : '#7ad0ff');
  }
  // les ronds dans l'eau du bassin
  const rk = (t * .8) % 1;
  g.save(); g.globalAlpha = 1 - rk;
  for (let i = 0; i < 20; i++) { const a = i / 20 * TAU; P(g, 480 + Math.cos(a) * (20 + rk * 50), 404 + Math.sin(a) * (5 + rk * 12), 2, 2, '#7ad0ff'); }
  g.restore();
}
// La vapeur qui sort de la bouche d'égout
function vapeur(g, t, x0, y0) {
  g.save();
  for (let k = 0; k < 10; k++) {
    const ph = (t * .35 + k / 10) % 1, x = x0 + Math.sin(ph * 6 + k) * (6 + ph * 20), y = y0 - ph * 150, r = 6 + ph * 18;
    g.globalAlpha = (1 - ph) * .18; ovale(g, x, y, r, r * .7, '#c8c8e0');
  }
  g.restore();
}
// Un chat noir sur l'escalier de secours, qui remue la queue et cligne des yeux
function chat(g, t) {
  const x = 520, y = 196;
  P(g, x - 10, y - 10, 20, 10, '#08060c'); P(g, x + 6, y - 16, 10, 8, '#08060c'); P(g, x + 6, y - 20, 2, 4, '#08060c'); P(g, x + 14, y - 20, 2, 4, '#08060c');
  if (t % 4 > .15) { P(g, x + 8, y - 14, 2, 2, '#ffd83a'); P(g, x + 12, y - 14, 2, 2, '#ffd83a'); }
  const q = Math.round(Math.sin(t * 2.5) * 3);
  P(g, x - 14, y - 6, 4, 2, '#08060c'); P(g, x - 16, y - 10 + q, 2, 6, '#08060c');
}
// Les enseignes des boutiques qui grésillent chacune à son rythme
function enseignesQuiClignotent(g, t) {
  for (const [x, c, f] of [[30, '#ff5340', 3.1], [330, '#b07aff', 5.7], [560, '#35e0ff', 4.3]]) {
    if (Math.sin(t * f) + Math.sin(t * f * 2.7) < -1.3) { P(g, x + 4, 158, 112, 18, '#0a0612'); }
    else { g.save(); g.globalAlpha = .1 + .05 * Math.sin(t * 8 + x); P(g, x - 10, 176, 140, 10, c); g.restore(); }
  }
}
// Des fenêtres qui s'allument et s'éteignent (des gens vivent là-haut)
function fenetresQuiSAllument(g, t) {
  for (const [x, y, f] of [[95, 26, 9], [245, 84, 13], [395, 26, 7], [695, 84, 11], [770, 26, 17]]) {
    if ((t + f) % f < f * .45) { P(g, x, y, 34, 40, '#c8903a'); P(g, x, y, 34, 6, '#ffd86a'); P(g, x + 16, y, 2, 40, '#0a0810'); P(g, x, y + 18, 34, 2, '#0a0810'); }
  }
}
function feuAntenne(g, t, x, y) { if (Math.sin(t * 3) > 0) { P(g, x - 2, y - 6, 6, 6, '#ff2a3a'); g.save(); g.globalAlpha = .25; ovale(g, x, y - 3, 12, 12, '#ff2a3a'); g.restore(); } }
// Des paillettes d'or qui flottent dans la lumière des lustres
function poussieresDorees(g, t) {
  for (let k = 0; k < 30; k++) {
    const x = (k * 131 + Math.sin(t * .5 + k) * 30) % W, y = ((k * 71 + t * (8 + k % 5 * 3)) % 400) + 40;
    if (Math.sin(t * 3 + k) > .2) P(g, x, y, 2, 2, k % 3 ? '#ffd83a' : '#fff6c8');
  }
}

// Le vaisseau : étoiles qui scintillent et défilent, la planète qui tourne, une
// comète de temps en temps, les lampes et les lignes de lumière
function vivantVaisseau(g, t) {
  const bx = 232, by = 40, bw = 496, bh = 150;
  g.save();
  g.beginPath(); g.rect(bx, by + 2, bw, bh - 4); g.clip();
  // les étoiles proches qui défilent (on file dans l'espace)
  const r = graine(5);
  for (let k = 0; k < 40; k++) {
    const v = 6 + r() * 26, y = by + Math.floor(r() * bh / 2) * 2;
    const x = bx + ((r() * bw - t * v) % bw + bw) % bw;
    g.fillStyle = r() > .5 ? '#ffffff' : '#bcd0ff';
    g.fillRect(Math.floor(x / 2) * 2, y, v > 20 ? 4 : 2, 2);
  }
  // la planète AEROWORLD, en bas à droite de la baie
  const R = 62;   // en pixels de décor
  const img = planete(R, t * .05);
  g.drawImage(img, 560 - R * PX, 150 - R * PX, img.width * PX, img.height * PX);
  // sa petite lune
  const la = t * .12;
  const lx = 560 + Math.cos(la) * 190, ly = 120 + Math.sin(la) * 26;
  if (Math.sin(la) < 0 || lx < 430 || lx > 690) { g.fillStyle = '#c8c0d8'; g.fillRect(Math.floor(lx / 2) * 2 - 6, Math.floor(ly / 2) * 2 - 6, 12, 12); g.fillStyle = '#8a80a8'; g.fillRect(Math.floor(lx / 2) * 2, Math.floor(ly / 2) * 2 - 2, 6, 8); }
  // une comète, toutes les 14 s
  const ct = t % 14;
  if (ct < 2.2) {
    const cx = bx + bw - ct / 2.2 * (bw + 120), cy = by + 20 + ct * 22;
    for (let k = 0; k < 14; k++) { g.globalAlpha = 1 - k / 14; g.fillStyle = k < 2 ? '#ffffff' : '#9ff6ff'; g.fillRect(Math.floor((cx + k * 6) / 2) * 2, Math.floor((cy - k * 1.2) / 2) * 2, 4, 2); }
    g.globalAlpha = 1;
  }
  g.restore();
  // les lampes du plafond qui respirent
  for (let x = 40; x < W; x += 120) {
    const a = .5 + .5 * Math.sin(t * 2 + x);
    g.fillStyle = `rgba(255,190,110,${.18 + .12 * a})`; g.fillRect(x - 14, 18, 38, 14);
    g.fillStyle = '#ffd890'; g.fillRect(x, 18, 10, 4);
  }
  // les écrans de bord qui défilent
  for (const x of [24, 852]) for (let k = 0; k < 6; k++) {
    const l = 10 + ((k * 37 + Math.floor(t * 3) * 13) % 50);
    g.fillStyle = '#0a1a24'; g.fillRect(x + 8, 70 + k * 6, 60, 2);
    g.fillStyle = k % 3 ? '#35e0ff' : '#5df08a'; g.fillRect(x + 8, 70 + k * 6, l, 2);
  }
  // l'impulsion qui court le long des lignes de lumière
  const px = Math.floor(((t * 220) % (W + 240) - 120) / 2) * 2;
  g.fillStyle = '#c8f8ff'; g.fillRect(px, 586, 60, 4);
  g.fillStyle = '#fff2c8'; g.fillRect(W - px - 60, 236, 60, 2);
}

// La pluie fine d'Aeropolis et le voile sur les extérieurs
export function dessinerDevant(g, salle, t, vueX = W / 2) {
  if (!salle) return;
  // une salle plus large que l'écran : ce voile suit l'écran, pas le monde
  // (sinon une bande sombre à bord net, à x = 960)
  if (salle.largeur > W) { const k = g.canvas.width / W; g.save(); g.setTransform(k, 0, 0, k, 0, 0); enPixels(g, v => devant(v, salle, t, vueX)); g.restore(); return; }
  enPixels(g, v => devant(v, salle, t, vueX));
}
// Le premier plan : des silhouettes sombres tout près de la caméra, qui glissent
// plus vite que le reste quand on se déplace (effet de profondeur)
const PREMIER_PLAN = {
  centreville: [['barriere', 40], ['barriere', 680], ['poteau', 940]],
  rue: [['poteau', 40], ['grille', 380], ['poubelle', 700], ['poteau', 980]],
  toit: [['garde', 0], ['antenne', 260], ['garde', 620]],
  hall: [['colonne', -20], ['plante', 560], ['colonne', 940]],
  couloir: [['colonne', -10], ['colonne', 970]],
  bureau: [['colonne', -10], ['colonne', 970]],
  metro: [['colonne', -10], ['colonne', 970]],
};
function premierPlan(g, salle, vueX) {
  const l = PREMIER_PLAN[salle.decor]; if (!l) return;
  const dec = Math.round(-(vueX - W / 2) * .35 / 2) * 2;
  const c = '#05040a', b = salle.decor === 'couloir' || salle.decor === 'bureau' ? '#3a2a10' : '#1a1830';
  for (const [type, x0] of l) {
    const x = x0 + dec;
    if (type === 'barriere') { P(g, x, 576, 200, 8, c); for (let k = 0; k < 200; k += 24) P(g, x + k, 560, 8, H - 560, c); P(g, x, 576, 200, 2, b); }
    else if (type === 'lampadaire' || type === 'poteau') { P(g, x, 440, 16, H - 440, c); P(g, x + 2, 440, 2, H - 440, b); if (type === 'lampadaire') { P(g, x - 4, 436, 24, 8, c); } }
    else if (type === 'grille') { P(g, x, 568, 240, 6, c); for (let k = 0; k < 240; k += 10) P(g, x + k, 568, 4, H - 568, c); P(g, x, 568, 240, 2, b); }
    else if (type === 'poubelle') { P(g, x, 548, 60, H - 548, c); P(g, x - 4, 540, 68, 10, c); P(g, x + 2, 552, 2, H - 552, b); }
    else if (type === 'garde') { P(g, x, 574, 340, 6, c); for (let k = 0; k < 340; k += 40) P(g, x + k, 574, 6, H - 574, c); P(g, x, 574, 340, 2, b); }
    else if (type === 'antenne') { P(g, x, 500, 8, H - 500, c); P(g, x - 20, 520, 48, 4, c); P(g, x - 12, 540, 32, 4, c); }
    else if (type === 'colonne') { const xc = x0 + Math.round(dec * .25 / 2) * 2 + (x0 < W / 2 ? -14 : 14); P(g, xc, 0, 40, H, c); P(g, xc + 4, 0, 4, H, b); P(g, xc - 6, 0, 52, 20, c); P(g, xc - 6, H - 30, 52, 30, c); }
    else if (type === 'colonne_old') { P(g, x, 0, 40, H, c); P(g, x + 4, 0, 4, H, b); P(g, x - 6, 0, 52, 20, c); P(g, x - 6, H - 30, 52, 30, c); }
    else if (type === 'plante') { P(g, x, 560, 40, H - 560, c); for (let k = 0; k < 7; k++) { const a = -Math.PI / 2 + (k - 3) * .4; for (let d = 0; d < 60; d += 4) P(g, x + 20 + Math.cos(a) * d, 560 + Math.sin(a) * d, 6, 6, c); } }
  }
}
function devant(g, salle, t, vueX) {
  // (le premier plan sombre est retiré : il gênait la lecture du combat)
  // (les décors HD peignent leur propre pluie, en pixels)
  if (['immeuble', 'centreville', 'rue', 'toit'].includes(salle.decor) && !DECORS_HD.has(salle.decor)) {
    g.save(); g.strokeStyle = 'rgba(180,200,255,.3)'; g.lineWidth = 2;
    g.beginPath();
    for (let i = 0; i < 90; i++) {
      const x = (i * 97.3 + t * 60) % (W + 40) - 20, y = (i * 53.7 + t * 620) % (H + 40) - 20;
      g.moveTo(x, y); g.lineTo(x - 3, y + 14);
    }
    g.stroke(); g.restore();
  }
  // une vignette douce sur les bords
  const d = g.createRadialGradient(W / 2, H / 2, H * .45, W / 2, H / 2, H * .95);
  d.addColorStop(0, 'rgba(0,0,0,0)'); d.addColorStop(1, /^vaisseau/.test(salle.decor) ? 'rgba(20,40,80,.18)' : 'rgba(0,0,10,.5)');
  g.fillStyle = d; g.fillRect(0, 0, W, H);
}

// ---- LE MÉTRO QUI ENTRE EN GARE ------------------------------------------------
// t0 : l'heure de son arrivée. Il entre (1,6 s), reste portes ouvertes, repart.
export const TRAIN_PORTES = [186, 486, 786];   // le milieu des portes, train à quai
export function train(g, t, t0, reste = 5) {
  const k = t - t0;
  if (k < 0 || k > 1.6 + reste + 1.6) return;
  let x;
  if (k < 1.6) { const u = 1 - k / 1.6; x = u * u * 1100; }
  else if (k < 1.6 + reste) x = 0;
  else { const u = (k - 1.6 - reste) / 1.6; x = -u * u * 1200; }
  const ouvert = k > 1.9 && k < 1.6 + reste - .3;
  const X = Math.round(x / 2) * 2 + 40;
  // les voitures
  for (let v = 0; v < 3; v++) {
    const vx = X + v * 300;
    P(g, vx - 2, 116, 296, 130, '#0a0c14');
    P(g, vx, 118, 292, 126, '#d8dce6'); P(g, vx, 118, 292, 8, '#f0f2f8'); P(g, vx, 230, 292, 14, '#8a8e9a');
    P(g, vx, 196, 292, 10, '#2a4ab0'); P(g, vx, 206, 292, 4, '#ffd83a');
    // les fenêtres : on voit l'intérieur éclairé
    for (let w = 0; w < 4; w++) { P(g, vx + 20 + w * 66, 134, 46, 44, '#0a0c14'); P(g, vx + 22 + w * 66, 136, 42, 40, '#fff2c8'); P(g, vx + 22 + w * 66, 136, 42, 6, '#ffffff'); P(g, vx + 26 + w * 66, 156, 10, 20, '#8a6a4a'); }
    // la porte : coulissante, ouverte quand le train est à quai
    const dx = vx + 120, o = ouvert ? Math.min(1, (k - 1.9) / .3) * 24 : 0;
    P(g, dx - 2, 130, 56, 114, '#0a0c14');
    if (o) { P(g, dx + 4, 132, 44, 110, '#3a3020'); P(g, dx + 4, 132, 44, 8, '#ffd86a'); }
    P(g, dx - o, 132, 26, 110, '#c8ccd8'); P(g, dx + 26 + o, 132, 26, 110, '#c8ccd8');
    P(g, dx + 2 - o, 140, 20, 30, '#7ad8ff'); P(g, dx + 30 + o, 140, 20, 30, '#7ad8ff');
  }
  // le nez du train, ses phares
  P(g, X - 30, 130, 30, 114, '#0a0c14'); P(g, X - 26, 134, 26, 108, '#2a4ab0'); P(g, X - 24, 210, 6, 6, '#fff6c8');
  // les étincelles sur les rails quand il freine ou démarre
  if ((k < 1.6 || k > 1.6 + reste) && Math.floor(t * 20) % 2) for (let i = 0; i < 6; i++) P(g, X + 100 + i * 140, 236 - (i % 2) * 4, 4, 2, '#ffd86a');
}

// ---- LES OBJETS QUI CASSENT (le disque les fait voler en éclats) ----------------
// type : baril, poubelle, cartons, bouteilles, vase, borne ; casse : les débris au sol
export const COULEURS_DEBRIS = {
  baril: ['#2a4ab0', '#ffd83a', '#14161c'], poubelle: ['#6a7088', '#9aa0b8', '#3a3e4e'], cartons: ['#a8784a', '#7a5432', '#d8a86a'],
  bouteilles: ['#3a9a5a', '#7ae0a0', '#6a4a2a'], vase: ['#ffd83a', '#c8901c', '#fff2b0'], borne: ['#35e0ff', '#2a3048', '#c9ccd4'],
};
export function cassable(g, type, x, y, casse, t = 0) {
  const c = COULEURS_DEBRIS[type] || ['#888888', '#aaaaaa', '#444444'];
  if (casse) {
    // un petit tas de débris
    ombreSol(g, x, y + 2, 26, 6);
    const r = graine(Math.round(x * 7 + y));
    for (let i = 0; i < 14; i++) P(g, x - 24 + r() * 48, y - 6 + r() * 10, 4 + r() * 6, 2 + r() * 4, c[Math.floor(r() * 3)]);
    return;
  }
  if (type === 'baril') {
    ombreSol(g, x, y + 2, 22, 6);
    P(g, x - 20, y - 52, 40, 54, '#0a0c14');
    P(g, x - 18, y - 50, 36, 50, c[0]); P(g, x - 18, y - 50, 8, 50, '#4a6ad0'); P(g, x + 10, y - 50, 8, 50, '#1a2a6a');
    for (const yy of [-44, -24, -8]) P(g, x - 18, y + yy, 36, 4, c[1]);
    P(g, x - 18, y - 52, 36, 4, '#3a5ac0'); P(g, x - 8, y - 38, 16, 10, '#14161c'); textePixel(g, 'K', x, y - 33, c[1], 10, { ombre: null });
  } else if (type === 'poubelle') {
    ombreSol(g, x, y + 2, 20, 6);
    P(g, x - 18, y - 46, 36, 48, '#14161c');
    P(g, x - 16, y - 44, 32, 44, c[0]); P(g, x - 16, y - 44, 6, 44, c[1]); P(g, x + 10, y - 44, 6, 44, c[2]);
    for (let xx = -10; xx < 12; xx += 6) P(g, x + xx, y - 38, 2, 32, c[2]);
    P(g, x - 20, y - 52, 40, 8, '#14161c'); P(g, x - 18, y - 50, 36, 4, c[1]); P(g, x - 4, y - 56, 8, 4, c[2]);
  } else if (type === 'cartons') {
    ombreSol(g, x, y + 2, 28, 6);
    for (const [dx, dy, w, h] of [[-26, -30, 30, 30], [2, -26, 26, 26], [-14, -54, 28, 24]]) {
      P(g, x + dx - 2, y + dy - 2, w + 4, h + 4, '#2a1a10');
      P(g, x + dx, y + dy, w, h, c[0]); P(g, x + dx, y + dy, w, 4, c[2]); P(g, x + dx, y + dy + h - 4, w, 4, c[1]);
      P(g, x + dx + w / 2 - 2, y + dy, 4, h, '#c8b890');
    }
  } else if (type === 'bouteilles') {
    ombreSol(g, x, y + 2, 24, 6);
    P(g, x - 22, y - 22, 44, 24, '#2a1a10'); P(g, x - 20, y - 20, 40, 20, c[2]); P(g, x - 20, y - 20, 40, 4, '#8a6a3a');
    for (let i = 0; i < 4; i++) { const bx = x - 16 + i * 10; P(g, bx, y - 40, 6, 22, '#0a1a10'); P(g, bx + 1, y - 38, 4, 18, c[0]); P(g, bx + 1, y - 38, 2, 10, c[1]); P(g, bx + 2, y - 44, 2, 6, '#0a1a10'); }
  } else if (type === 'vase') {
    ombreSol(g, x, y + 2, 18, 5);
    P(g, x - 10, y - 4, 20, 6, '#14100a');
    for (let k = 0; k < 40; k += 2) { const l = 8 + Math.sin(k / 40 * Math.PI) * 12; P(g, x - l, y - 6 - k, l * 2, 2, k < 4 ? c[1] : c[0]); P(g, x - l, y - 6 - k, 4, 2, c[2]); }
    P(g, x - 8, y - 50, 16, 6, c[1]); P(g, x - 10, y - 52, 20, 2, c[2]);
  } else if (type === 'borne') {
    ombreSol(g, x, y + 2, 16, 5);
    P(g, x - 4, y - 30, 8, 30, '#14161c'); P(g, x - 2, y - 30, 4, 30, c[2]);
    P(g, x - 14, y - 58, 28, 30, '#14161c'); P(g, x - 12, y - 56, 24, 26, c[1]);
    P(g, x - 8, y - 52, 16, 10, Math.sin(t * 3 + x) > 0 ? c[0] : '#1a6a8a'); P(g, x - 6, y - 38, 12, 4, '#0a0c14');
  }
}
export { caisse, plante, ombreSol, neon };
