// ---------------------------------------------------------------------------
// LA TOUR JACKPOT — chapitre 7 « La Maison Gagne Toujours ». Ce qui est commun
// aux quatre salles du casino : la palette (velours rouge, feuille d'or, tapis
// vert, marbre noir et blanc, bois laqué, néons rose / cyan / turquoise Miku),
// et les outils (texte, halo, forme cernée, tube de néon, ampoules qui
// courent, damas du velours, vignette).
// Pas un décor en soi : index.js ne le charge que par les salles.
// ---------------------------------------------------------------------------
import { Toile, Palette, fbm, hacher, lisse, glyphes3x5 } from '../../render/pixelart.js';

export const W = 960, H = 600;
export const PAL = new Palette({
  k: '#05030a', w: '#ffffff',
  // Nuit violette
  n0: '#08060f', n1: '#100c1c', n2: '#1a142c', n3: '#261e40', n4: '#352b58', n5: '#4a3e76',
  // Velours rouge
  v0: '#1c0408', v1: '#3a0a12', v2: '#62101e', v3: '#901a2c', v4: '#c42a40', v5: '#f05a6a',
  // Feuille d'or
  o1: '#3a2604', o2: '#6e4a0a', o3: '#a87414', o4: '#e0aa2a', o5: '#ffd862', o6: '#fff4c0',
  // Tapis vert
  t0: '#03140c', t1: '#06281a', t2: '#0c4428', t3: '#16643a', t4: '#2a8a52', t5: '#5ab87a',
  // Marbre, acier
  m0: '#0c0b10', m1: '#1a1820', m2: '#2c2a34', m3: '#46434f', m4: '#6c6878', m5: '#a09cac', m6: '#d4d0dc', m7: '#f4f2f8',
  // Bois laqué
  b1: '#1a0c06', b2: '#341a0c', b3: '#542c14', b4: '#7a4420', b5: '#a4622e',
  // Néons
  r3: '#ff2a5a', r4: '#ff86a6', r5: '#ffd0dc',
  c1: '#062a4a', c3: '#2ae6ff', c4: '#8af4ff', c5: '#e0ffff',
  p1: '#3a0a4a', p3: '#c02ae0', p4: '#f08aff',
  q1: '#063a36', q2: '#0e7a70', q3: '#22d4c4', q4: '#7affee',
  // Lumière chaude
  l1: '#5a3010', l2: '#b06a20', l3: '#ffae48', l4: '#ffe2a0',
});
export const C = PAL.c;
export const NUIT = PAL.sous(['k', 'n0', 'n1', 'n2', 'n3', 'n4', 'n5']);
export const VELOURS = PAL.sous(['k', 'v0', 'v1', 'v2', 'v3', 'v4', 'v5']);
export const OR = PAL.sous(['k', 'o1', 'o2', 'o3', 'o4', 'o5', 'o6']);
export const TAPIS = PAL.sous(['k', 't0', 't1', 't2', 't3', 't4', 't5']);
export const MARBRE = PAL.sous(['k', 'm0', 'm1', 'm2', 'm3', 'm4', 'm5', 'm6', 'm7']);
export const BOIS = PAL.sous(['k', 'b1', 'b2', 'b3', 'b4', 'b5']);
export const N_ROSE = [C.r3, C.r3, C.r5], N_CYAN = [C.c3, C.c4, C.c5], N_VIOLET = [C.p3, C.p3, C.p4], N_MIKU = [C.q3, C.q3, C.q4], N_OR = [C.o4, C.o5, C.o6];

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
export function tube(t, x0, y0, x1, y1, teintes, k = 1, epais = 2) {
  const [lueur, coul, coeur] = teintes, n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
  if (k > .05) for (let i = 0; i <= n; i += 3) { const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n; halo(t, x, y, 16, lueur, .18 * k); }
  for (let i = 0; i <= n; i++) {
    const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
    if (k < .05) { t.rect(x, y, epais, epais, C.m2); continue; }
    t.rect(x, y, epais, epais, coul); if (epais > 1) t.pt(x, y, coeur);
  }
}
export function texteNeon(t, s, x, y, teintes, ech = 4, k = 1) {
  const [lueur, coul, coeur] = teintes;
  const pts = [];
  glyphes3x5(s, (gx, gy) => pts.push([x + gx * ech, y + gy * ech]));
  if (k > .05) for (const [px, py] of pts) halo(t, px + ech / 2, py + ech / 2, ech * 3, lueur, .1 * k);
  for (const [px, py] of pts) {
    if (k < .05) { t.rect(px + 1, py + 1, ech - 2, ech - 2, C.m2); continue; }
    t.rect(px, py, ech, ech, coul); t.rect(px + 1, py + 1, Math.max(1, ech - 2), Math.max(1, ech - 2), coeur);
  }
}
export function gresille(temps, graine) {
  const s = Math.floor(temps * 12 + graine * 7);
  const h = hacher(s, graine, 41);
  return h < .05 ? 0 : h < .09 ? .4 : 1;
}
// Le cadre d'ampoules d'une enseigne de casino : elles « courent » autour
export function ampoules(t, x0, y0, x1, y1, temps, pas = 8, vitesse = 10) {
  const pts = [];
  for (let x = x0; x <= x1; x += pas) pts.push([x, y0]);
  for (let y = y0 + pas; y <= y1; y += pas) pts.push([x1, y]);
  for (let x = x1 - pas; x >= x0; x -= pas) pts.push([x, y1]);
  for (let y = y1 - pas; y > y0; y -= pas) pts.push([x0, y]);
  const k0 = Math.floor(temps * vitesse);
  pts.forEach(([x, y], i) => {
    const on = (i + k0) % 3 === 0;
    t.rect(x - 1, y - 1, 3, 3, on ? C.o6 : C.o2);
    if (on) halo(t, x, y, 7, C.l3, .35);
  });
}
// Le velours rouge à motif damas (fleurs en losange, plus sombres)
export function damas(x, y, v = 0) {
  const u = ((x % 28) + 28) % 28 - 14, w = ((y % 36) + 36) % 36 - 18;
  const motif = Math.abs(u) * 1.3 + Math.abs(w) < 13 && Math.abs(u) * 1.3 + Math.abs(w) > 8;
  const fleur = Math.hypot(u, w * .8) < 3;
  let s = 44 + v + (fbm(x * .02, y * .02, 3, 701) - .5) * 10;
  if (motif) s -= 10; if (fleur) s -= 14;
  if ((x & 1) === 0) s -= 2;     // le poil du velours
  return VELOURS.tramer(s * 1.3, s * .45, s * .5, x, y, 1.5);
}
// Le marbre (veiné) : noir ou blanc
export function marbre(x, y, clair, graine = 702) {
  const veine = Math.abs(Math.sin(x * .03 + fbm(x * .01, y * .02, 4, graine) * 7));
  let v = clair ? 170 : 34;
  v += (fbm(x * .03, y * .05, 3, graine + 1) - .5) * 22;
  if (veine < .06) v += clair ? -60 : 34;
  return MARBRE.tramer(v, v, v * 1.06, x, y, 1.2);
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
export function remplir(t, x0, y0, x1, y1, f) {
  for (let y = Math.max(0, y0); y < Math.min(H, y1); y++) for (let x = Math.max(0, x0); x < Math.min(t.l, x1); x++) { const c = f(x, y); if (c) t.px[y * t.l + x] = c; }
}
// Un cône de lumière (lampe de table, projecteur) vers le bas
export function cone(t, cx, y0, y1, r0, r1, cible, k) {
  for (let y = Math.max(0, y0); y < Math.min(H, y1); y++) {
    const p = (y - y0) / (y1 - y0), r = r0 + (r1 - r0) * p;
    for (let x = Math.floor(cx - r); x <= cx + r; x++) {
      const d = Math.abs(x - cx) / r;
      t.teinte(x, y, PAL, cible, k * (1 - d * d) * (1 - p * .4));
    }
  }
}
// Un pilastre doré (colonne plate) : chapiteau, cannelures, base
export function pilastre(t, x0, y0, x1, y1) {
  forme(t, x0, y0, x1, y1, (x, y) => {
    if (y < y0 + 10 || y > y1 - 10) return (y & 1) ? C.o3 : C.o4;
    const u = (x - x0) % 6;
    return u === 0 ? C.o2 : u === 1 ? C.o5 : C.o3;
  });
  t.hl(x0 - 3, x1 + 3, y0 + 10, C.o5); t.hl(x0 - 3, x1 + 3, y1 - 10, C.o2);
}
export { Toile, fbm, hacher, lisse };
