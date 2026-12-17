// ---------------------------------------------------------------------------
// FORGOTTEN WORLD — chapitre 8. Ce qui est commun aux salles du monde oublié :
// la palette (le vide violet d'Umbra et ses coutures, les gris du vieux
// cartoon, les couleurs franches des consoles 8 bits, la rouille de la
// décharge, le velours et l'or du vieux cinéma) et les outils (texte, halo,
// forme cernée, néon, vignette, couture violette entre deux bouts de monde).
// Pas un décor en soi : index.js ne le charge que par les salles.
// ---------------------------------------------------------------------------
import { Toile, Palette, fbm, hacher, lisse, glyphes3x5 } from '../../render/pixelart.js';

export const W = 960, H = 600;
export const PAL = new Palette({
  k: '#05030a', w: '#ffffff',
  // Le vide d'Umbra (et ses coutures qui luisent)
  u0: '#0a0614', u1: '#140a24', u2: '#22103a', u3: '#341a56', u4: '#4e2a7a', u5: '#7a48b0', u6: '#b48aea', u7: '#e6d4ff',
  // Les gris du vieux cartoon (blanc crème au bout)
  g0: '#0c0c0c', g1: '#1e1e1e', g2: '#383838', g3: '#5a5a5a', g4: '#808080', g5: '#a8a8a8', g6: '#d0d0d0', g7: '#f0ede4',
  // La console 8 bits
  b1: '#0c1a6a', b2: '#2038c8', b3: '#5c94fc', b4: '#a4c8fc',
  e1: '#00500a', e2: '#00a800', e3: '#58d854', e4: '#b8f818',
  r1: '#881400', r2: '#d82800', r3: '#fc7460',
  j1: '#ac7c00', j2: '#f8b800', j3: '#fce0a8',
  i1: '#7a2c08', i2: '#c84c0c', i3: '#f0904c',
  p1: '#940084', p2: '#f878f8',
  c1: '#00787a', c2: '#00e8d8', c3: '#9cfcf0',
  // La rouille et le carton de la décharge
  z1: '#2a1a12', z2: '#4a2c1a', z3: '#6e4426', z4: '#9a6a3a', z5: '#c89a5a',
  // Le velours rouge et l'or du vieux cinéma
  d1: '#2a0408', d2: '#5a0a14', d3: '#8a1424', d4: '#c02a3a', d5: '#f05a6a',
  o2: '#6e4a0a', o3: '#a87414', o4: '#e0aa2a', o5: '#ffd862', o6: '#fff4c0',
});
export const C = PAL.c;
export const VIDE = PAL.sous(['k', 'u0', 'u1', 'u2', 'u3', 'u4', 'u5']);
export const GRIS = PAL.sous(['k', 'g0', 'g1', 'g2', 'g3', 'g4', 'g5', 'g6', 'g7']);
export const ROUILLE = PAL.sous(['k', 'z1', 'z2', 'z3', 'z4', 'z5']);
export const VELOURS = PAL.sous(['k', 'd1', 'd2', 'd3', 'd4', 'd5']);
export const OR = PAL.sous(['k', 'o2', 'o3', 'o4', 'o5', 'o6']);
export const N_ROSE = [C.p1, C.p2, C.w], N_CYAN = [C.c1, C.c2, C.c3], N_VERT = [C.e2, C.e3, C.e4], N_JAUNE = [C.j1, C.j2, C.j3], N_VIOLET = [C.u4, C.u6, C.u7];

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
export function texteNeon(t, s, x, y, teintes, ech = 4, k = 1) {
  const [lueur, coul, coeur] = teintes;
  const pts = [];
  glyphes3x5(s, (gx, gy) => pts.push([x + gx * ech, y + gy * ech]));
  if (k > .05) for (const [px, py] of pts) halo(t, px + ech / 2, py + ech / 2, ech * 3, lueur, .12 * k);
  for (const [px, py] of pts) {
    if (k < .05) { t.rect(px + 1, py + 1, ech - 2, ech - 2, C.g2); continue; }
    t.rect(px, py, ech, ech, coul); t.rect(px + 1, py + 1, Math.max(1, ech - 2), Math.max(1, ech - 2), coeur);
  }
}
export function gresille(temps, graine) {
  const s = Math.floor(temps * 12 + graine * 7);
  const h = hacher(s, graine, 41);
  return h < .06 ? 0 : h < .1 ? .4 : 1;
}
export function vignette(t, cible = C.u0, force = .5) {
  for (let y = 0; y < H; y++) for (let x = 0; x < t.l; x++) {
    const k = lisse(.6, 1.2, Math.hypot((x - t.l / 2) / (t.l * .54), (y - 300) / 330)) * force;
    if (k > .05) t.teinte(x, y, PAL, cible, k);
  }
}
export function ombreSol(t, cx, cy, rx, ry, k = .5, cible = C.k) {
  for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
    const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2;
    if (d < 1) t.teinte(x, y, PAL, cible, k * (1 - d * .6));
  }
}
export function remplir(t, x0, y0, x1, y1, f) {
  for (let y = Math.max(0, y0); y < Math.min(H, y1); y++) for (let x = Math.max(0, x0); x < Math.min(t.l, x1); x++) { const c = f(x, y); if (c) t.px[y * t.l + x] = c; }
}
export function cone(t, cx, y0, y1, r0, r1, cible, k) {
  for (let y = Math.max(0, y0); y < Math.min(H, y1); y++) {
    const p = (y - y0) / (y1 - y0), r = r0 + (r1 - r0) * p;
    for (let x = Math.floor(cx - r); x <= cx + r; x++) {
      const d = Math.abs(x - cx) / r;
      t.teinte(x, y, PAL, cible, k * (1 - d * d) * (1 - p * .4));
    }
  }
}
// La COUTURE d'Umbra : deux bouts de monde recousus. Un trait sombre, des
// points de fil violet en travers, et une lueur qui pulse (k de 0 à 1).
export function couture(t, pts, k = 1, pas = 7) {
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    const nx = -(y1 - y0) / n, ny = (x1 - x0) / n;
    for (let s = 0; s <= n; s++) {
      const x = x0 + (x1 - x0) * s / n, y = y0 + (y1 - y0) * s / n;
      t.rect(Math.round(x), Math.round(y), 2, 2, C.u1);
      if (s % pas === 0) {
        if (k > .05) halo(t, x, y, 9, C.u6, .22 * k);
        t.ligne(x - nx * 4, y - ny * 4, x + nx * 4, y + ny * 4, k > .5 ? C.u6 : C.u5);
      }
    }
  }
}
// Un bloc à quatre carrés (les blocs du jeu de briques qui tombent)
export const BLOCS = {
  I: [[0, 0], [1, 0], [2, 0], [3, 0]], O: [[0, 0], [1, 0], [0, 1], [1, 1]], T: [[0, 0], [1, 0], [2, 0], [1, 1]],
  L: [[0, 0], [0, 1], [0, 2], [1, 2]], S: [[1, 0], [2, 0], [0, 1], [1, 1]], Z: [[0, 0], [1, 0], [1, 1], [2, 1]], J: [[1, 0], [1, 1], [1, 2], [0, 2]],
};
export const COUL_BLOCS = { I: [C.c1, C.c2, C.c3], O: [C.j1, C.j2, C.j3], T: [C.p1, C.p2, C.w], L: [C.i1, C.i2, C.i3], S: [C.e1, C.e3, C.e4], Z: [C.r1, C.r2, C.r3], J: [C.b1, C.b2, C.b4] };
export function carreBloc(t, x, y, c, [sombre, moyen, clair] = COUL_BLOCS.O) {
  t.rect(x, y, c, c, C.k);
  t.rect(x + 1, y + 1, c - 2, c - 2, moyen);
  t.rect(x + 1, y + 1, c - 2, 2, clair); t.rect(x + 1, y + 1, 2, c - 2, clair);
  t.rect(x + 1, y + c - 3, c - 2, 2, sombre); t.rect(x + c - 3, y + 1, 2, c - 2, sombre);
  t.rect(x + 4, y + 4, 2, 2, C.w);
}
export function bloc(t, type, x, y, c = 12, rot = 0) {
  for (const [a, b] of BLOCS[type]) {
    const [u, v] = rot ? [-b, a] : [a, b];
    carreBloc(t, x + u * c, y + v * c, c, COUL_BLOCS[type]);
  }
}
export { Toile, fbm, hacher, lisse };
