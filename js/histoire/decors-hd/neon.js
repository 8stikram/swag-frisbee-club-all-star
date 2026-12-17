// ---------------------------------------------------------------------------
// LE LASER GAME — chapitre 6. Ce qui est commun aux quatre salles neuves :
// la palette (nuit, béton, néons rouge / bleu / magenta / vert, lumière
// noire, brique du Nord, jaune de la poste, moquette fluo), et les outils
// (texte, halo, forme cernée, tube de néon qui grésille, pluie, vignette).
// Pas un décor en soi : index.js ne le charge que par les salles.
// ---------------------------------------------------------------------------
import { Toile, Palette, fbm, hacher, lisse, glyphes3x5 } from '../../render/pixelart.js';

export const W = 960, H = 600;
export const PAL = new Palette({
  k: '#040309', w: '#ffffff',
  // Nuit, ombres violettes
  n0: '#07060f', n1: '#0e0c1c', n2: '#17142c', n3: '#221e40', n4: '#312b58', n5: '#463e76',
  // Béton, gris
  g0: '#101114', g1: '#1c1e24', g2: '#2a2d35', g3: '#3c4049', g4: '#555a64', g5: '#737883', g6: '#9aa0aa', g7: '#c6cad2',
  // Néon rouge
  r0: '#2a050c', r1: '#5c0a1a', r2: '#a0122c', r3: '#ff2448', r4: '#ff7088', r5: '#ffc4cc',
  // Néon bleu / cyan
  c0: '#04142a', c1: '#082c5a', c2: '#0c50a0', c3: '#1e8cff', c4: '#5ad2ff', c5: '#c8f4ff',
  // Magenta
  p1: '#3c0a3a', p2: '#7a1474', p3: '#d02cc0', p4: '#ff78ea',
  // Vert néon (hardstyle, laser)
  v1: '#063a14', v2: '#0e7a2a', v3: '#2aff5a', v4: '#b4ffc4',
  // Jaune poste, or
  o1: '#3a2a04', o2: '#7a5a08', o3: '#d0a010', o4: '#ffd230', o5: '#fff0a0',
  // Brique du Nord
  q1: '#2a0e0a', q2: '#4a1a12', q3: '#70281a', q4: '#9a3a24', q5: '#c45a3a',
  // Bois, moquette brune
  b1: '#1e120a', b2: '#3a2414', b3: '#5e3c20', b4: '#8a5a30',
  // Bleu postal, uniforme
  u1: '#0c1838', u2: '#18306a', u3: '#2a4ea0', u4: '#5a7ed0',
  // Lumière chaude
  l1: '#5a3010', l2: '#b06a20', l3: '#ffae48', l4: '#ffe2a0',
});
export const C = PAL.c;
export const NUIT = PAL.sous(['k', 'n0', 'n1', 'n2', 'n3', 'n4', 'n5']);
export const BETON = PAL.sous(['k', 'g0', 'g1', 'g2', 'g3', 'g4', 'g5', 'g6', 'g7']);
export const ROUGE = PAL.sous(['k', 'r0', 'r1', 'r2', 'r3', 'r4', 'r5']);
export const BLEU = PAL.sous(['k', 'c0', 'c1', 'c2', 'c3', 'c4', 'c5']);
export const MAGENTA = PAL.sous(['k', 'n2', 'p1', 'p2', 'p3', 'p4']);
export const VERT = PAL.sous(['k', 'v1', 'v2', 'v3', 'v4']);
export const OR = PAL.sous(['k', 'o1', 'o2', 'o3', 'o4', 'o5']);
export const BRIQUE = PAL.sous(['k', 'q1', 'q2', 'q3', 'q4', 'q5']);
export const BOIS = PAL.sous(['k', 'b1', 'b2', 'b3', 'b4']);
export const POSTAL = PAL.sous(['k', 'u1', 'u2', 'u3', 'u4']);
export const CHAUD = PAL.sous(['k', 'l1', 'l2', 'l3', 'l4']);

export function texte(t, s, x, y, c, ech = 1, ombre = 0) {
  if (ombre) glyphes3x5(s, (gx, gy) => t.rect(x + gx * ech + 1, y + gy * ech + 1, ech, ech, ombre));
  return glyphes3x5(s, (gx, gy) => t.rect(x + gx * ech, y + gy * ech, ech, ech, c)) * ech;
}
export const largeurTexte = (s, ech = 1) => glyphes3x5(s, () => {}) * ech;
export function halo(t, cx, cy, r, cible, k, ey = 1) {
  for (let y = Math.max(0, Math.floor(cy - r / ey)); y < Math.min(H, cy + r / ey); y++) for (let x = Math.max(0, Math.floor(cx - r)); x <= Math.min(t.l - 1, cx + r); x++) {
    const d = Math.hypot(x - cx, (y - cy) * ey) / r;
    if (d < 1) t.teinte(x, y, PAL, cible, k * (1 - d) * (1 - d));
  }
}
// Une forme pleine cernée d'un pixel sombre : f(x, y) → couleur ou 0
export function forme(t, x0, y0, x1, y1, f, bord = C.k) {
  x0 = Math.floor(x0); y0 = Math.floor(y0); x1 = Math.ceil(x1); y1 = Math.ceil(y1);
  const l = x1 - x0 + 1, h = y1 - y0 + 1, m = new Uint32Array(l * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < l; x++) m[y * l + x] = f(x0 + x, y0 + y) || 0;
  const v = (x, y) => x >= 0 && y >= 0 && x < l && y < h && m[y * l + x];
  for (let y = -1; y <= h; y++) for (let x = -1; x <= l; x++) {
    const c = v(x, y);
    if (c) t.pt(x0 + x, y0 + y, c);
    else if (bord && (v(x - 1, y) || v(x + 1, y) || v(x, y - 1) || v(x, y + 1))) t.pt(x0 + x, y0 + y, bord);
  }
}
// Un tube de néon (segment), avec son cœur blanc, sa couleur et sa lueur.
// teintes : [lueur, couleur, cœur] ; k : intensité 0..1 (0 = éteint)
export function tube(t, x0, y0, x1, y1, teintes, k = 1, epais = 2) {
  const [lueur, coul, coeur] = teintes, n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
  if (k > .05) for (let i = 0; i <= n; i += 3) { const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n; halo(t, x, y, 16, lueur, .18 * k); }
  for (let i = 0; i <= n; i++) {
    const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
    if (k < .05) { t.rect(x, y, epais, epais, C.g2); continue; }
    t.rect(x, y, epais, epais, coul); if (epais > 1) t.pt(x, y, coeur);
  }
}
// Un texte en néon : lettres en tubes (glyphes 3×5 agrandis), avec lueur
export function texteNeon(t, s, x, y, teintes, ech = 4, k = 1) {
  const [lueur, coul, coeur] = teintes;
  const pts = [];
  glyphes3x5(s, (gx, gy) => pts.push([x + gx * ech, y + gy * ech]));
  if (k > .05) for (const [px, py] of pts) halo(t, px + ech / 2, py + ech / 2, ech * 3, lueur, .1 * k);
  for (const [px, py] of pts) {
    if (k < .05) { t.rect(px + 1, py + 1, ech - 2, ech - 2, C.g2); continue; }
    t.rect(px, py, ech, ech, coul); t.rect(px + 1, py + 1, Math.max(1, ech - 2), Math.max(1, ech - 2), coeur);
  }
}
export const N_ROUGE = [C.r3, C.r3, C.r5], N_BLEU = [C.c3, C.c4, C.c5], N_MAGENTA = [C.p3, C.p3, C.p4], N_VERT = [C.v3, C.v3, C.v4], N_JAUNE = [C.o4, C.o4, C.o5];
// Le grésillement d'un néon fatigué : 1 la plupart du temps, des trous
export function gresille(temps, graine) {
  const s = Math.floor(temps * 12 + graine * 7);
  const h = hacher(s, graine, 41);
  return h < .06 ? 0 : h < .1 ? .4 : 1;
}
// La pluie (traits obliques)
export function preparerPluie(n, graine) {
  const L = [];
  for (let i = 0; i < n; i++) L.push({ x: hacher(i, 0, graine), y: hacher(i, 1, graine), v: 500 + hacher(i, 2, graine) * 300, l: 6 + Math.floor(hacher(i, 3, graine) * 8) });
  return L;
}
export function pluie(t, temps, L, zone = [0, 0, W, H], c = C.g5) {
  const [x0, y0, x1, y1] = zone, h = y1 - y0, l = x1 - x0;
  for (const P of L) {
    const y = y0 + ((P.y * h + temps * P.v) % h + h) % h, x = x0 + ((P.x * l - temps * P.v * .18) % l + l) % l;
    for (let k = 0; k < P.l; k++) { const yy = Math.round(y + k), xx = Math.round(x - k * .18); if (yy < y1) t.pt(xx, yy, c); }
  }
}
export function vignette(t, cible = C.n0, force = .5) {
  for (let y = 0; y < H; y++) for (let x = 0; x < t.l; x++) {
    const k = lisse(.6, 1.2, Math.hypot((x - t.l / 2) / (t.l * .54), (y - 300) / 330)) * force;
    if (k > .05) t.teinte(x, y, PAL, cible, k);
  }
}
export function ombreSol(t, cx, cy, rx, ry, k = .5, cible = C.n0) {
  for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
    const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2;
    if (d < 1) t.teinte(x, y, PAL, cible, k * (1 - d * .6));
  }
}
// Un mur en perspective simple : une bande de fond (0 → y1) remplie par f
export function remplir(t, x0, y0, x1, y1, f) {
  for (let y = Math.max(0, y0); y < Math.min(H, y1); y++) for (let x = Math.max(0, x0); x < Math.min(t.l, x1); x++) { const c = f(x, y); if (c) t.px[y * t.l + x] = c; }
}
export { Toile, fbm, hacher, lisse };
