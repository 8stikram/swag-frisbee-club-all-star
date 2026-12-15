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
const CACHE = new Map();
function peint(id, fn, n) {
  let c = CACHE.get(id);
  if (!c) {
    c = toile();
    const g = c.getContext('2d');
    g.setTransform(1 / PX, 0, 0, 1 / PX, 0, 0);
    fn(g);
    pixeliser(c, n);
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
  const x0 = Math.max(0, Math.floor((x - l) / PX)), y0 = Math.max(0, Math.floor((y - h) / PX));
  const x1 = Math.min(LW, Math.ceil((x + l) / PX)), y1 = Math.min(LH, Math.ceil((y + b) / PX));
  if (x1 <= x0 || y1 <= y0) return;
  BG.setTransform(1, 0, 0, 1, 0, 0); BG.clearRect(x0, y0, x1 - x0, y1 - y0);
  BG.setTransform(1 / PX, 0, 0, 1 / PX, 0, 0);
  BG.save(); BG.beginPath(); BG.rect(x0 * PX, y0 * PX, (x1 - x0) * PX, (y1 - y0) * PX); BG.clip();
  fn(BG);
  BG.restore();
  g.drawImage(BROUILLON, x0, y0, x1 - x0, y1 - y0, x0 * PX, y0 * PX, (x1 - x0) * PX, (y1 - y0) * PX);
}

// ---- Les briques communes ------------------------------------------------------
function degrade(g, y0, y1, stops, x0 = 0, x1 = W) {
  const d = g.createLinearGradient(0, y0, 0, y1);
  stops.forEach((c, i) => d.addColorStop(i / (stops.length - 1), c));
  g.fillStyle = d; g.fillRect(x0, y0, x1 - x0, y1 - y0);
}
function ciel(g, h = 240) {
  degrade(g, 0, h, ['#06041a', '#1a0d3a', '#3a1450', '#5a1a4a']);
  const r = graine(7);
  for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(255,255,255,${.2 + r() * .5})`; g.fillRect(r() * W, r() * h * .6, 1.5, 1.5); }
}
// une ligne d'immeubles aux fenêtres allumées
function skyline(g, base, seed, { hmin = 80, hmax = 220, couleur = '#120c24', fen = .45, larg = [40, 90] } = {}) {
  const r = graine(seed);
  let x = -20;
  while (x < W + 20) {
    const w = larg[0] + r() * (larg[1] - larg[0]), h = hmin + r() * (hmax - hmin);
    g.fillStyle = couleur; g.fillRect(x, base - h, w, h);
    if (r() < .35) { g.fillRect(x + w * .4, base - h - 18, 3, 18); }
    const cols = ['#ffd86a', '#35e0ff', '#f2698c', '#b45cff'];
    for (let yy = base - h + 8; yy < base - 6; yy += 9) for (let xx = x + 5; xx < x + w - 6; xx += 8)
      if (r() < fen) { g.fillStyle = cols[r() < .7 ? 0 : Math.floor(r() * 4)]; g.globalAlpha = .35 + r() * .5; g.fillRect(xx, yy, 4, 5); g.globalAlpha = 1; }
    x += w + 2 + r() * 6;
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
  g.fillStyle = couleur;
  g.globalAlpha = .16; remplir(g, r, PX * 3);
  g.globalAlpha = .3; remplir(g, r, PX * 1.5);
  g.globalAlpha = 1; remplir(g, r, 0);
  g.fillStyle = '#ffffff'; g.globalAlpha = .45;
  g.beginPath(); for (const [px, py, u] of r) g.rect(px + u * .25, py + u * .25, u * .5, u * .5); g.fill();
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
  for (let y = y0; y < H; y += taille / 2) for (let x = -(y / 2 % taille); x < W; x += taille) {
    g.fillStyle = couleurs[((x / taille | 0) + (y / taille * 2 | 0)) & 1]; g.fillRect(x, y, taille - 2, taille / 2 - 2);
  }
  if (reflets) degrade(g, y0, H, ['rgba(242,105,140,.12)', 'rgba(53,224,255,.06)', 'rgba(0,0,0,.25)']);
}
function parquet(g, y0, c1 = '#5a3a28', c2 = '#4a2e1e') {
  for (let y = y0; y < H; y += 14) {
    g.fillStyle = (y / 14 | 0) % 2 ? c1 : c2; g.fillRect(0, y, W, 13);
    g.fillStyle = 'rgba(0,0,0,.25)';
    for (let x = ((y / 14 | 0) * 37) % 120; x < W; x += 120) g.fillRect(x, y, 2, 13);
  }
}
function ombreSol(g, x, y, rx, ry = 8) {
  g.fillStyle = 'rgba(0,0,10,.35)'; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); g.fill();
}
function caisse(g, x, y, w = 46, h = 40, c = '#6a4a2a') {
  ombreSol(g, x + w / 2, y + h, w * .6, 7);
  g.fillStyle = c; g.fillRect(x, y, w, h);
  g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(x, y + h - 8, w, 8);
  g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = 2; g.strokeRect(x + 1, y + 1, w - 2, h - 2);
  g.beginPath(); g.moveTo(x + 3, y + 3); g.lineTo(x + w - 3, y + h - 3); g.moveTo(x + w - 3, y + 3); g.lineTo(x + 3, y + h - 3); g.stroke();
  g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(x, y, w, 4);
}
function porte(g, x, y, w = 70, h = 120, c = '#2a2438', lum = null) {
  g.fillStyle = '#0c0a14'; g.fillRect(x - 5, y - 5, w + 10, h + 5);
  g.fillStyle = c; g.fillRect(x, y, w, h);
  g.fillStyle = 'rgba(255,255,255,.07)'; g.fillRect(x + 6, y + 8, w - 12, h * .4); g.fillRect(x + 6, y + h * .5, w - 12, h * .42);
  g.fillStyle = '#c9ccd4'; g.fillRect(x + w - 14, y + h * .52, 6, 4);
  if (lum) { g.fillStyle = lum; g.fillRect(x, y - 9, w, 3); }
}
function plante(g, x, y, s = 1) {
  ombreSol(g, x, y + 2, 20 * s, 6 * s);
  g.fillStyle = '#5a3a2a'; g.beginPath(); g.moveTo(x - 14 * s, y - 26 * s); g.lineTo(x + 14 * s, y - 26 * s); g.lineTo(x + 10 * s, y); g.lineTo(x - 10 * s, y); g.fill();
  const r = graine(Math.round(x * 3 + y));
  for (let i = 0; i < 9; i++) {
    const a = -Math.PI / 2 + (r() - .5) * 2.2, l = (26 + r() * 22) * s;
    g.strokeStyle = i % 2 ? '#2f8a4a' : '#3fae5a'; g.lineWidth = 6 * s; g.lineCap = 'round';
    g.beginPath(); g.moveTo(x, y - 26 * s); g.quadraticCurveTo(x + Math.cos(a) * l * .3, y - 26 * s + Math.sin(a) * l * .8, x + Math.cos(a) * l, y - 26 * s + Math.sin(a) * l); g.stroke();
  }
}
function lampadaire(g, x, y, h = 190, couleur = '#ffd86a') {
  g.fillStyle = '#1a1a24'; g.fillRect(x - 3, y - h, 6, h); g.fillRect(x - 3, y - h, 34, 5);
  g.fillStyle = couleur; g.fillRect(x + 20, y - h + 5, 16, 5);
}
function affiche(g, x, y, w, h, fond, titre, couleur) {
  g.fillStyle = '#0a0814'; g.fillRect(x - 4, y - 4, w + 8, h + 8);
  const d = g.createLinearGradient(x, y, x + w, y + h); d.addColorStop(0, fond[0]); d.addColorStop(1, fond[1]);
  g.fillStyle = d; g.fillRect(x, y, w, h);
  neon(g, titre, x + w / 2, y + h / 2, couleur, 28, w - 16);
}
function voiturePolice(g, x, y, dir = 1) {
  g.save(); g.translate(x, y); g.scale(dir, 1);
  ombreSol(g, 0, 18, 76, 10);
  g.fillStyle = '#e8ecf4'; g.beginPath(); g.roundRect(-74, -22, 148, 36, 10); g.fill();
  g.fillStyle = '#14161c'; g.fillRect(-74, -4, 148, 10);
  g.fillStyle = '#1a2a4a'; g.beginPath(); g.roundRect(-36, -42, 70, 24, 8); g.fill();
  g.fillStyle = '#5a8ac8'; g.fillRect(-30, -38, 26, 16); g.fillRect(2, -38, 26, 16);
  g.fillStyle = '#14161c'; g.beginPath(); g.arc(-44, 14, 11, 0, TAU); g.arc(44, 14, 11, 0, TAU); g.fill();
  g.font = '10px "Archivo Black"'; g.fillStyle = '#2a4ab0'; g.textAlign = 'center'; g.fillText('POLICE', 0, 5);
  g.restore();
}
function graffiti(g, texte, x, y, couleur, rot = -.06, taille = 30) {
  g.save(); g.translate(x, y); g.rotate(rot);
  g.font = `${taille}px "Russo One", "Archivo Black", sans-serif`; g.textAlign = 'center';
  g.lineWidth = 6; g.strokeStyle = 'rgba(0,0,0,.6)'; g.strokeText(texte, 0, 0);
  g.fillStyle = couleur; g.fillText(texte, 0, 0);
  g.fillStyle = couleur; g.globalAlpha = .7;
  for (let i = 0; i < 5; i++) g.fillRect(-taille * texte.length * .25 + i * taille * .55, 4, 2, 8 + (i * 7) % 14);
  g.restore();
}
function fenetrePano(g, x, y, w, h, seed) {
  g.save();
  g.beginPath(); g.rect(x, y, w, h); g.clip();
  degrade(g, y, y + h, ['#0a0620', '#2a1048', '#5a1a4a'], x, x + w);
  g.translate(0, 0);
  skyline(g, y + h, seed, { hmin: h * .3, hmax: h * .9, couleur: '#140c28' });
  skyline(g, y + h + 10, seed + 3, { hmin: h * .2, hmax: h * .5, couleur: '#0a0618', fen: .3 });
  g.restore();
  g.strokeStyle = '#2a2a3a'; g.lineWidth = 6; g.strokeRect(x, y, w, h);
  g.lineWidth = 3; for (let xx = x + w / 4; xx < x + w; xx += w / 4) { g.beginPath(); g.moveTo(xx, y); g.lineTo(xx, y + h); g.stroke(); }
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
    ombreSol(g, 480, 420, 120, 26);
    g.fillStyle = '#4a4660'; g.beginPath(); g.ellipse(480, 400, 110, 34, 0, 0, TAU); g.fill();
    g.fillStyle = '#1a4a6a'; g.beginPath(); g.ellipse(480, 396, 96, 26, 0, 0, TAU); g.fill();
    g.fillStyle = '#5a5670'; g.fillRect(470, 340, 20, 56);
    lampadaire(g, 120, 300, 170, '#f2698c'); lampadaire(g, 820, 300, 170, '#35e0ff');
  },
  // Salle 3 : la rue des Étoiles Noires
  rue(g) {
    degrade(g, 0, 250, ['#08060e', '#14101e']);
    // les façades serrées de chaque côté
    g.fillStyle = '#1e1a26'; g.fillRect(0, 0, W, 240);
    for (let x = 0; x < W; x += 150) { g.fillStyle = x % 300 ? '#241e2e' : '#1a1622'; g.fillRect(x, 0, 148, 240); }
    for (let x = 20; x < W; x += 75) for (let y = 30; y < 160; y += 60) { g.fillStyle = '#0c0a12'; g.fillRect(x, y, 34, 40); g.fillStyle = (x + y) % 7 === 0 ? 'rgba(255,216,106,.35)' : 'rgba(53,224,255,.06)'; g.fillRect(x + 3, y + 3, 28, 34); }
    graffiti(g, 'KIRKITO TE VOIT', 250, 205, '#ff5340', -.05, 30);
    graffiti(g, "T'ES MORT", 690, 190, '#5df08a', .04, 34);
    neon(g, 'N°42', 880, 120, '#f2698c', 18);
    porte(g, 845, 136, 70, 104, '#2a1a1a', '#f2698c');
    g.fillStyle = '#0a0810'; g.fillRect(0, 238, W, 10);
    pave(g, 248, ['#16141e', '#1b1824'], 40);
    // les flaques
    g.fillStyle = 'rgba(53,224,255,.08)'; for (const [x, y, w] of [[200, 430, 90], [600, 520, 120], [420, 330, 60]]) { g.beginPath(); g.ellipse(x, y, w, w * .18, 0, 0, TAU); g.fill(); }
    // la poubelle renversée
    g.save(); g.translate(130, 330); g.rotate(1.45);
    g.fillStyle = '#3a4a3a'; g.fillRect(-26, -22, 52, 46); g.fillStyle = '#2a362a'; for (let i = -20; i < 26; i += 9) g.fillRect(i, -22, 3, 46);
    g.restore();
    const r = graine(9);
    for (let i = 0; i < 12; i++) { g.fillStyle = ['#8a8a7a', '#5a6a5a', '#c8c0a8'][i % 3]; g.fillRect(150 + r() * 120, 330 + r() * 60, 8 + r() * 10, 6 + r() * 6); }
    lampadaire(g, 520, 300, 170, '#ffd86a');
  },
  // Salle 4 : le toit
  toit(g) {
    ciel(g, 260);
    skyline(g, 262, 51, { hmin: 60, hmax: 200 });
    skyline(g, 262, 57, { hmin: 30, hmax: 90, couleur: '#1a1230', fen: .6 });
    // le château d'eau et l'enseigne sur les toits voisins
    g.fillStyle = '#1a1626'; g.fillRect(96, 150, 8, 100); g.fillRect(156, 150, 8, 100);
    g.fillStyle = '#2a2236'; g.fillRect(84, 100, 92, 56); g.fillStyle = '#3a3046'; for (let x = 88; x < 176; x += 8) g.fillRect(x, 100, 4, 56);
    g.fillStyle = '#1a1626'; g.beginPath(); g.moveTo(80, 100); g.lineTo(130, 70); g.lineTo(180, 100); g.fill();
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
    for (const [x, y, c] of [[620, 420, 'rgba(53,224,255,.25)'], [240, 330, 'rgba(242,105,140,.22)'], [760, 540, 'rgba(53,224,255,.18)']]) {
      g.fillStyle = 'rgba(10,10,24,.6)'; g.beginPath(); g.ellipse(x, y, 60, 14, 0, 0, TAU); g.fill();
      g.fillStyle = c; g.fillRect(x - 40, y - 2, 80, 2); g.fillRect(x - 20, y + 4, 40, 2);
    }
    // le H de l'héliport
    g.strokeStyle = 'rgba(255,216,58,.5)'; g.lineWidth = 6; g.beginPath(); g.ellipse(480, 420, 120, 52, 0, 0, TAU); g.stroke();
    g.fillStyle = 'rgba(255,216,58,.5)'; g.fillRect(452, 396, 10, 48); g.fillRect(498, 396, 10, 48); g.fillRect(452, 416, 56, 8);
    // les climatiseurs, les tuyaux, l'antenne
    g.fillStyle = '#5a5e6a'; g.fillRect(40, 470, 90, 70); g.fillStyle = '#3a3e48'; g.beginPath(); g.arc(85, 505, 26, 0, TAU); g.fill();
    g.fillStyle = '#4a4e58'; g.fillRect(860, 300, 14, 220); g.fillRect(820, 300, 80, 10);
    g.strokeStyle = '#4a4e58'; g.lineWidth = 8; g.beginPath(); g.moveTo(0, 560); g.lineTo(300, 560); g.lineTo(300, H); g.stroke();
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
  const fn = DECORS[salle.decor];
  if (fn) g.drawImage(peint(salle.decor, fn, salle.decor === 'vaisseau' ? 64 : 48), 0, 0, W, H);
  enPixels(g, v => vivant(v, salle.decor, t));
}

// Ce qui bouge dans chaque décor
function vivant(g, id, t) {
  if (id === 'immeuble') {
    // les gyrophares
    for (const [x, y] of [[170, 426], [800, 386]]) {
      const a = Math.sin(t * 10) > 0;
      g.save(); g.globalAlpha = .9; g.fillStyle = a ? '#ff2a3a' : '#2a6aff';
      g.shadowColor = g.fillStyle; g.shadowBlur = 24; g.fillRect(x - 12, y - 4, 24, 7); g.restore();
      g.save(); g.globalAlpha = .08; g.fillStyle = a ? '#ff2a3a' : '#2a6aff'; g.fillRect(0, 0, W, H); g.restore();
    }
  }
  if (id === 'rue') {
    // le lampadaire qui clignote
    const on = (Math.sin(t * 23) + Math.sin(t * 7.3)) > -.4;
    if (on) { g.save(); const d = g.createRadialGradient(548, 140, 4, 548, 300, 180); d.addColorStop(0, 'rgba(255,216,106,.35)'); d.addColorStop(1, 'rgba(255,216,106,0)'); g.fillStyle = d; g.fillRect(360, 120, 380, 360); g.restore(); }
  }
  if (id === 'centreville' || id === 'toit' || id === 'bureau') {
    // le néon d'une enseigne qui grésille
    if (Math.sin(t * 31) > .93) { g.save(); g.globalAlpha = .06; g.fillStyle = '#f2698c'; g.fillRect(0, 0, W, 240); g.restore(); }
  }
  if (id === 'vaisseau') vivantVaisseau(g, t);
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
export function dessinerDevant(g, salle, t) {
  if (!salle) return;
  enPixels(g, v => devant(v, salle, t));
}
function devant(g, salle, t) {
  if (['immeuble', 'centreville', 'rue', 'toit'].includes(salle.decor)) {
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
  d.addColorStop(0, 'rgba(0,0,0,0)'); d.addColorStop(1, salle.decor === 'vaisseau' ? 'rgba(20,40,80,.18)' : 'rgba(0,0,10,.5)');
  g.fillStyle = d; g.fillRect(0, 0, W, H);
}

export { caisse, plante, ombreSol, neon };
