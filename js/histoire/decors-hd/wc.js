// ---------------------------------------------------------------------------
// LES TOILETTES SACRÉES — chapitre 3, salle 4. Les lapins crétins ont fait
// des toilettes une cathédrale : des rangées de cuvettes en guise de bancs,
// une immense cuvette d'or sur l'autel, des vitraux de lapins à ventouse.
//
// LUMIÈRE (déclarée d'abord) :
//  - la grande cuvette d'or rayonne : une lumière chaude, dorée, au centre,
//    qui fait luire l'autel, les piliers proches et le carrelage devant ;
//  - trois vitraux éclairés de dehors (le jour de l'île) : rosace au-dessus
//    de l'autel, deux lancettes de part et d'autre. Ils jettent sur le sol
//    des flaques de couleur (bleu, rouge, vert) dans des rais de poussière ;
//  - à droite, la porte du LABO laisse filtrer une lueur verte acide ;
//  - partout ailleurs, la pénombre froide bleu-violet d'une nef de pierre.
//
// MATIÈRES : pierre de taille gris-lavande, faïence blanche de métro au
// soubassement, porcelaine des cuvettes (blanc bleuté, reflet net), or poli,
// verre au plomb, papier toilette, carrelage cyan et blanc ciré qui reflète.
//
// Plan : voûte et murs 0-290 (piliers 120, 340, 620, 840), autel au centre,
// fontaine-chasse d'eau à gauche, porte du LABO à droite (x 866-946), sol où
// l'on se bat 290-600.
//
// PLUS LARGE QU'UN ÉCRAN (1200 × 600) : une travée de plus à droite, avec un
// troisième vitrail et le CONFESSIONNAL (x 892-1040) ; la porte du LABO est
// au bout (x 1108-1184). La caméra suit le groupe.
// ---------------------------------------------------------------------------
import { Toile, Palette, fbm, bruit, hacher, lisse, balayerDisque, balayerEllipse, glyphes3x5 } from '../../render/pixelart.js';

export const LARGEUR = 1200;
export const BORNES = [50, 298, 1150, 588];
export const SORTIE = [1100, 236, 1190, 262];
export const CONFESSIONNAL = [966, 262];     // devant ses portes, en centre de perso
const W = LARGEUR, H = 600;
const DX = W - 960;       // la porte du labo, poussée au bout de la nef
const SOL = 290;           // pied du mur du fond
const YH = -260;           // horizon de la perspective du sol
const IMPOSTE = 64;        // naissance des arcs

const PAL = new Palette({
  k: '#08070f',
  // Pierre de la nef
  p0: '#100f1c', p1: '#1a1828', p2: '#252338', p3: '#33304a', p4: '#433f5e', p5: '#575276', p6: '#6e6a8e', p7: '#8e8aaa', p8: '#b4b0c8',
  // Porcelaine
  w0: '#2c3650', w1: '#45536f', w2: '#667a96', w3: '#8fa4bc', w4: '#bccdde', w5: '#e2edf5', w6: '#ffffff',
  // Carrelage cyan
  t0: '#0a2230', t1: '#103a4a', t2: '#185a6a', t3: '#247e8c', t4: '#3ba4ae', t5: '#6ccccc', t6: '#aeeee8',
  // Or
  o0: '#2a1604', o1: '#4c2a06', o2: '#784610', o3: '#a66a18', o4: '#d09224', o5: '#f0bc3e', o6: '#ffe286', o7: '#fff6d4',
  // Verres des vitraux
  vr1: '#6a0c22', vr2: '#c0203a', vr3: '#ff5a5a', vb1: '#16207a', vb2: '#2e4ad8', vb3: '#6a9aff',
  vv1: '#0e5a2a', vv2: '#2aae48', vv3: '#8ae86a', vp1: '#481670', vp2: '#9038cc', vp3: '#d08aff',
  // Eau
  e1: '#163e7a', e2: '#2e7cc8', e3: '#7accf6', e4: '#d8f6ff',
  // Ventouse, bois du manche, rose des oreilles
  r1: '#4e0a10', r2: '#961820', r3: '#d8362e', b1: '#3e2210', b2: '#6c4020', b3: '#a6703a', ro: '#ff9cc0',
  // Lueur verte du labo
  g1: '#0c3a14', g2: '#1c7a26', g3: '#46d044', g4: '#b4ff7a'
});
const C = PAL.c;
const PIERRE = PAL.sous(['k', 'p0', 'p1', 'p2', 'p3', 'p4', 'p5', 'p6', 'p7', 'p8']);
const PORC = PAL.sous(['k', 'p1', 'w0', 'w1', 'w2', 'w3', 'w4', 'w5', 'w6']);
const OR = PAL.sous(['k', 'o0', 'o1', 'o2', 'o3', 'o4', 'o5', 'o6', 'o7']);
const CARRO = PAL.sous(['k', 'p0', 'p1', 't0', 't1', 't2', 't3', 't4', 't5', 't6', 'w1', 'w2', 'w3', 'w4', 'w5']);

const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const r8 = c => c & 255, v8 = c => (c >>> 8) & 255, b8 = c => (c >>> 16) & 255;

// ---------------------------------------------------------------------------
// Outils
// ---------------------------------------------------------------------------
function texte(t, s, x, y, c, ech = 1, ombre = 0) {
  if (ombre) glyphes3x5(s, (gx, gy) => t.rect(x + gx * ech + 1, y + gy * ech + 1, ech, ech, ombre));
  return glyphes3x5(s, (gx, gy) => t.rect(x + gx * ech, y + gy * ech, ech, ech, c)) * ech;
}
const largeurTexte = (s, ech = 1) => glyphes3x5(s, () => {}) * ech;
function solXZ(x, y) { const D = y - YH; return [(x - 480) * 852 / D, 51000 / D]; }
function halo(t, cx, cy, r, cible, k, ey = 1) {
  for (let y = Math.max(0, Math.floor(cy - r / ey)); y < Math.min(H, cy + r / ey); y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) {
    const d = Math.hypot(x - cx, (y - cy) * ey) / r;
    if (d < 1) t.teinte(x, y, PAL, cible, k * (1 - d) * (1 - d));
  }
}
// Une forme pleine cernée : f(x, y) → couleur ou 0, dans le cadre donné ;
// le contour sombre se pose autour de ce qui est plein.
function forme(t, x0, y0, x1, y1, f, bord = C.k) {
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

// La tête d'un lapin crétin : f(u, v) en unités de tête → partie (0 rien,
// 1 poil, 2 oreille rose, 3 blanc de l'œil, 4 pupille, 5 bouche, 6 dent).
function lapin(u, v, fou = 1) {
  let p = 0;
  for (const s of [-1, 1]) {
    const eu = (u - s * .42) , ev = v + 1.25;
    const a = s * .18, ru = eu * Math.cos(a) + ev * Math.sin(a), rv = -eu * Math.sin(a) + ev * Math.cos(a);
    const d = (ru / .24) ** 2 + (rv / .78) ** 2;
    if (d <= 1) p = (ru / .1) ** 2 + ((rv - .08) / .58) ** 2 <= 1 ? 2 : 1;
  }
  if ((u / 1) ** 2 + (v / .86) ** 2 <= 1) p = 1;
  for (const s of [-1, 1]) {
    const du = u - s * .34, dv = v + .2;
    if (du * du + dv * dv <= .37 * .37) {
      p = 3;
      const pu = s < 0 ? -.08 * fou : .1 * fou, pv = s < 0 ? .06 : -.1 * fou;
      if ((du - pu) ** 2 + (dv - pv) ** 2 <= .1 * .1) p = 4;
    }
  }
  if ((u / .44) ** 2 + ((v - .44) / .26) ** 2 <= 1 && v > .3) {
    p = 5;
    if (Math.abs(u) < .15 && Math.abs(u) > .015 && v < .58) p = 6;
  }
  return p;
}

// ---------------------------------------------------------------------------
// Une cuvette de face, abattant levé. `s` = échelle, `mat(l, x, y, part, nx)`
// donne la couleur pour une lumière l (0 noir → 1,3 reflet). Parties :
// 1 couvercle du réservoir, 2 réservoir, 3 abattant, 4 lunette, 5 cuvette,
// 6 pied, 7 bouton de chasse.
// ---------------------------------------------------------------------------
function toilette(t, cx, base, s, mat, bord = C.k) {
  const top = base - 54 * s;
  forme(t, cx - 21 * s - 1, top - 1, cx + 21 * s + 1, base, (x, y) => {
    const u = (x + .5 - cx) / s, v = (y + .5 - top) / s;
    let part = 0, l = 0, nx = 0;
    if (v < 3.2 && Math.abs(u) <= 18) { part = 1; l = v < 1.3 ? 1.12 : .86; nx = u / 18; }
    else if (v >= 3.2 && v < 22 && Math.abs(u) <= 16) { part = 2; l = .8 - (v - 3) * .006; nx = u / 16; if (Math.hypot(u - 10, v - 8) < 2.3) { part = 7; l = 1; } }
    // l'abattant levé, contre le réservoir
    const lu = u / 13.5, lv = (v - 17) / 11;
    if (v > 7 && lu * lu + lv * lv <= 1) {
      part = 3; nx = lu;
      l = (u / 10) ** 2 + ((v - 17.5) / 7.5) ** 2 <= 1 ? .72 : .98;
    }
    // la cuvette, sous la lunette
    if (v >= 31 && v < 45) { const q = (v - 31) / 14, w = 19 - q * q * 8.5; if (Math.abs(u) <= w) { part = 5; nx = u / w; l = .9 - q * .34; } }
    if (v >= 45 && v <= 54) { const w = 10 + Math.max(0, v - 50.5) * .9; if (Math.abs(u) <= w) { part = 6; nx = u / w; l = .6 - (v - 45) * .012; } }
    // la lunette vue d'un peu au-dessus : un anneau ovale, le trou, l'eau
    const su = u / 20, sv = (v - 31) / 7.5;
    if (su * su + sv * sv <= 1) {
      const hu = u / 12.5, hv = (v - 31.4) / 4.4;
      if (hu * hu + hv * hv <= 1) return hv > -.1 ? (hu < -.3 && hv < .5 ? C.e3 : C.e2) : C.k;
      part = 4; nx = su; l = sv < -.2 ? 1.14 : sv > .55 ? .7 : .96;
    }
    if (!part) return 0;
    // lumière d'en haut à gauche, ombre propre à droite, reflet vertical net
    let sh = l * (1.02 - nx * .3);
    if (Math.abs(nx) > .9) sh *= .72;
    if ((part === 2 || part === 5 || part === 3) && nx > -.62 && nx < -.46) sh += .34;
    return mat(sh, x, y, part, nx);
  }, bord);
}
// Une cuvette de profil (sens 1 : tournée vers la droite) — c'est ainsi
// qu'elle se lit le mieux en petit : réservoir, abattant levé, bec, pied.
function toiletteProfil(t, x0, base, s, sens, mat, bord = C.k) {
  const top = base - 54 * s;
  forme(t, x0 - 46 * s - 1, top - 1, x0 + 46 * s + 1, base, (x, y) => {
    const u = (x + .5 - x0) / s * sens, v = (y + .5 - top) / s;
    let l = 0;
    if (u >= -1 && u <= 13 && v < 3.5) l = v < 1.5 ? 1.15 : .8;                       // couvercle du réservoir
    else if (u >= 0 && u <= 12 && v < 27) l = u > 9 ? .7 : .9 - v * .004 + (u > 2 && u < 4 ? .25 : 0);
    if (v >= 4 && v < 28 && u > 12 && u <= 12 + 3.2 + (v - 4) * .09) l = v < 6 ? 1.1 : .78; // abattant levé
    if (v >= 27.5 && v < 31.5 && u >= 11 && u <= 41 - Math.max(0, v - 30) * 1.5) l = v < 29 ? 1.15 : .7;  // lunette
    if (v >= 31.5 && v < 45) { const q = (v - 31.5) / 13.5; if (u >= 12 && u <= 39.5 - q * q * 17) l = .92 - q * .3 - (u > 34 - q * q * 17 ? .18 : 0) + (u > 15 && u < 18 ? .2 : 0); }
    if (v >= 45 && v <= 54) { const w = Math.max(0, v - 51) * 1.4; if (u >= 15 - w && u <= 28 + w) l = .62 - (u > 25 ? .14 : 0); }
    if (v >= 26 && v < 33 && u > 4 && u < 9) l = Math.max(l, .55);                   // tuyau
    if (!l) return 0;
    return mat(l, x, y, 0, 0);
  }, bord);
}
const matPorc = lumi => (l, x, y) => { const v = l * 220 * lumi(x, y); return PORC.tramer(v * .92, v * .97, v * 1.05, x, y, 2.2); };

// ---------------------------------------------------------------------------
// La lumière de la nef
// ---------------------------------------------------------------------------
const AUTEL = { x: 480, base: 232 };
function lumMur(x, y) {
  let l = .42 + .1 * lisse(SOL, 40, y) * 0;
  l += .62 * Math.exp(-(((x - 480) / 150) ** 2 + ((y - 170) / 120) ** 2));
  for (const [wx, k] of [[242, .2], [742, .2]]) l += k * Math.exp(-(((x - wx) / 70) ** 2 + ((y - 120) / 90) ** 2));
  l += .3 * Math.exp(-(((x - 906 - DX) / 50) ** 2 + ((y - 250) / 60) ** 2));
  l += .2 * Math.exp(-(((x - 966) / 70) ** 2 + ((y - 100) / 70) ** 2));
  return l;
}

// ---------------------------------------------------------------------------
// La nef : arcs, voûte, piliers, pierre, soubassement en faïence
// ---------------------------------------------------------------------------
const PILIERS = [120, 340, 620, 840, 1080];
const BAIES = [[0, 108], [132, 328], [352, 608], [632, 828], [852, 1068], [1092, 1200]];
function dansArc(x, y, a, b) {
  // arc brisé de la baie [a, b] : vrai sous l'arc
  if (y >= IMPOSTE) return true;
  const w = b - a, r = w * .8, ca = b - r, cb = a + r;
  const dy = IMPOSTE - y;
  return Math.hypot(x - ca, dy) < r && Math.hypot(x - cb, dy) < r;
}
function pierreMur(x, y, l, bw = 28, bh = 13, graine = 1) {
  const ry = Math.floor(y / bh), off = (ry & 1) ? bw >> 1 : 0, rx = Math.floor((x + off) / bw);
  const jx = x + off - rx * bw, jy = y - ry * bh;
  let v = 118 + (hacher(rx, ry, graine) - .5) * 26 - fbm(x * .04, y * .02, 3, graine + 4) * 40;
  if (jy === bh - 1 || jx === bw - 1) v *= .5; else if (jy === 0) v *= 1.12;
  if (hacher(x, y, graine + 7) < .03) v *= .82;
  v *= l;
  return PIERRE.tramer(v * .9, v * .88, v * 1.12, x, y, 2);
}
function peindreNef(t) {
  for (let y = 0; y < SOL; y++) for (let x = 0; x < W; x++) {
    const l = lumMur(x, y);
    let c;
    const baie = BAIES.find(([a, b]) => x >= a && x < b);
    if (baie && !dansArc(x, y, baie[0], baie[1])) {
      // la voûte, au-dessus des arcs : voûtains sombres et nervures
      const n = fbm(x * .03, y * .05, 3, 3);
      let v = (34 + n * 22) * (.6 + l * .5) * (.55 + y / IMPOSTE * .5);
      c = PIERRE.tramer(v * .9, v * .86, v * 1.2, x, y, 2);
    } else if (y >= 204) {
      // soubassement : faïence de métro, carreaux 16×8 décalés
      const ry = Math.floor((y - 204) / 8), off = (ry & 1) * 8, jx = (x + off) % 16, jy = (y - 204) % 8;
      let v = 196 + (hacher(Math.floor((x + off) / 16), ry, 11) - .5) * 18;
      if (jx === 15 || jy === 7) v = 90; else if (jy === 0) v += 30; else if (jx === 0) v += 14;
      v *= l * .9 * (1 - lisse(250, SOL, y) * .25);
      c = PORC.tramer(v * .9, v * .96, v * 1.04, x, y, 2.2);
    } else c = pierreMur(x, y, l);
    t.px[y * W + x] = c;
  }
  // frise : bandeau cyan et filet d'or au-dessus de la faïence
  for (let x = 0; x < W; x++) {
    const l = lumMur(x, 200);
    t.pt(x, 196, l > .7 ? C.o6 : C.o4); t.pt(x, 197, C.o3); t.pt(x, 198, C.k);
    for (let y = 199; y < 204; y++) t.pt(x, y, (x >> 3) % 2 ? (y < 201 ? C.t4 : C.t3) : (y < 201 ? C.t3 : C.t2));
    t.pt(x, 204, C.k);
  }
  // nervures des arcs, moulurées
  for (const [a, b] of BAIES) for (let y = 0; y < IMPOSTE; y++) for (let x = a; x < b; x++) {
    if (!dansArc(x, y, a, b)) continue;
    const e = [1, 2, 3, 4].findIndex(d => !dansArc(x, y - d, a, b) || !dansArc(x - d, y, a, b) || !dansArc(x + d, y, a, b));
    if (e < 0) continue;
    const l = lumMur(x, y);
    t.pt(x, y, e === 0 ? C.k : e === 1 ? (l > .8 ? C.p8 : C.p6) : e === 2 ? C.p4 : C.p2);
  }
  // piliers : colonnes engagées, chapiteau d'or, base
  for (const px of PILIERS) {
    for (let y = 0; y < SOL; y++) for (let x = px - 12; x < px + 12; x++) {
      const u = (x + .5 - px) / 12, n = Math.sqrt(1 - u * u);
      const l = lumMur(x, y);
      let v = (60 + n * 80 - u * 40) * l * (1 - fbm(x * .1, y * .02, 2, 5) * .3);
      if (Math.abs(u) > .9) v *= .5;
      let c = PIERRE.tramer(v * .9, v * .88, v * 1.12, x, y, 2);
      if (Math.abs(x - px + 4) < 1 && y % 3) c = PIERRE.proche(v * 1.3, v * 1.25, v * 1.5);
      if (y >= IMPOSTE - 8 && y < IMPOSTE + 2) { const g = (50 + n * 140 - u * 50) * (.6 + l * .5); c = OR.tramer(g * 1.1, g * .78, g * .32, x, y, 2); if (y === IMPOSTE + 1) c = C.k; }
      if (y >= SOL - 16) { const g = (60 + n * 100 - u * 30) * l; c = PIERRE.tramer(g * .9, g * .88, g * 1.1, x, y, 2); if (y === SOL - 16 || y === SOL - 9) c = C.p7; }
      t.pt(x, y, c);
    }
    t.vl(px - 13, 0, SOL - 1, C.k); t.vl(px + 12, 0, SOL - 1, C.k);
    for (let x = px - 15; x <= px + 14; x++) { t.pt(x, IMPOSTE - 9, C.o5); t.pt(x, SOL - 17, C.p8); t.pt(x, SOL - 1, C.k); }
  }
}

// ---------------------------------------------------------------------------
// Les vitraux : verre au plomb, cellules irrégulières, lapins à ventouse.
// motif(x, y) → [couleur claire, moyenne, sombre] ou null (pierre).
// ---------------------------------------------------------------------------
const VERRES = {
  b: [C.vb3, C.vb2, C.vb1], r: [C.vr3, C.vr2, C.vr1], v: [C.vv3, C.vv2, C.vv1], p: [C.vp3, C.vp2, C.vp1],
  o: [C.o6, C.o5, C.o3], w: [C.w6, C.w5, C.w3], n: [C.p2, C.p1, C.k], ro: [C.ro, C.vr3, C.vr2], m: [C.b3, C.b2, C.b1]
};
function vitrail(t, x0, y0, x1, y1, motif) {
  const l = x1 - x0, h = y1 - y0, id = new Int32Array(l * h).fill(-1), cl = new Uint32Array(l * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < l; x++) {
    const X = x0 + x, Y = y0 + y, m = motif(X, Y);
    if (!m) continue;
    const cx = Math.floor((X + (bruit(Y * .12, 3, 21) - .5) * 9) / 13), cy = Math.floor((Y + (bruit(X * .12, 5, 22) - .5) * 9) / 15);
    const fig = m.k > 2 && m.k < 12;
    const cell = fig ? m.k * 31 : (m.k * 97 + cx * 7919 + cy * 104729) & 0x7fffffff;
    id[y * l + x] = cell;
    const hh = fig ? .5 : hacher(cx, cy, m.k + 23);
    const rampe = VERRES[m.c];
    cl[y * l + x] = m.fixe ? m.fixe : rampe[hh < .22 ? 0 : hh < .82 ? 1 : 2];
  }
  for (let y = 0; y < h; y++) for (let x = 0; x < l; x++) {
    const i = y * l + x;
    if (id[i] < 0) continue;
    const plomb = (x + 1 < l && id[i + 1] !== id[i]) || (y + 1 < h && id[i + l] !== id[i]) || x === 0 || y === 0 || id[i - 1] < 0 || id[i - l] < 0;
    let c = plomb ? C.k : cl[i];
    // reflet du jour : la vitre est plus claire en haut à gauche de chaque cellule
    if (!plomb && ((x > 0 && id[i - 1] !== id[i]) || (y > 0 && id[i - l] !== id[i]))) c = PAL.teinter(c, C.w6, .25, x0 + x, y0 + y);
    t.px[(y0 + y) * W + x0 + x] = c;
  }
}
// Lancette : un lapin brandit sa ventouse comme un sceptre.
function motifLancette(cx, y0, y1, sens, w) {
  return (x, y) => {
    const dx = x - cx;
    // ogive
    const yA = y0 + w * .9;
    if (Math.abs(dx) > w / 2 || y >= y1) return null;
    if (y < yA && !(Math.hypot(dx - w / 2 + w * .85, y - yA) < w * .85 && Math.hypot(dx + w / 2 - w * .85, y - yA) < w * .85)) return null;
    const bordure = Math.abs(dx) > w / 2 - 6 || y > y1 - 6 || (y < yA && !(Math.hypot(dx - w / 2 + w * .85, y - yA) < w * .85 - 6 && Math.hypot(dx + w / 2 - w * .85, y - yA) < w * .85 - 6));
    if (bordure) return { k: 1, c: ((Math.floor((y + Math.abs(dx)) / 7)) & 1) ? 'o' : 'r' };
    // la ventouse : manche de bois, cloche rouge
    const hx = cx + sens * 18, sx = dx * sens;
    const ma = y0 + 34, mb = y1 - 22;
    if (y > ma && y < mb) { const xx = cx + sens * (6 + (mb - y) * .12); if (Math.abs(x - xx) < 2.2) return { k: 9, c: 'm' }; }
    const vx = cx + sens * (6 + (mb - ma) * .12);
    if (y <= ma + 2 && y > ma - 16 && Math.abs(x - vx) < 3 + (y - (ma - 16)) * .55) return { k: 10, c: 'r' };
    // le lapin : tête, oreilles, corps blanc
    const p = lapin((x - cx + sens * 4) / 21, (y - (y0 + 78)) / 21);
    if (p === 1) return { k: 3, c: 'w' };
    if (p === 2) return { k: 4, c: 'ro' };
    if (p === 3) return { k: 5, c: 'w', fixe: C.w6 };
    if (p === 4) return { k: 6, c: 'n', fixe: C.k };
    if (p === 5) return { k: 7, c: 'r', fixe: C.vr1 };
    if (p === 6) return { k: 8, c: 'w', fixe: C.w6 };
    if (((x - cx) / 22) ** 2 + ((y - (y0 + 128)) / 26) ** 2 <= 1) return { k: 3, c: 'w' };
    // bras qui tient le manche
    if (Math.abs(y - (y0 + 118 - sx * .3)) < 3.5 && sx > 6 && sx < 22) return { k: 3, c: 'w' };
    // fond : bleu nuit en haut, violet en bas, avec étoiles d'or
    if (hacher(Math.floor(x / 5), Math.floor(y / 5), 31) < .05) return { k: 11, c: 'o' };
    return { k: 2, c: y < y0 + 90 ? 'b' : 'p' };
  };
}
// Rosace : pétales alternés autour d'une tête de lapin hurlante.
function motifRosace(cx, cy, R) {
  return (x, y) => {
    const dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy);
    if (d > R) return null;
    if (d > R - 6) return { k: 1, c: 'o' };
    if (d < 22) {
      const p = lapin(dx / 15, (dy + 2) / 15 + .18);
      if (p === 1 || p === 2) return { k: 3, c: p === 2 ? 'ro' : 'w' };
      if (p === 3 || p === 6) return { k: 5, c: 'w', fixe: C.w6 };
      if (p === 4) return { k: 6, c: 'n', fixe: C.k };
      if (p === 5) return { k: 7, c: 'r', fixe: C.vr1 };
      return { k: 2, c: 'o' };
    }
    const a = Math.atan2(dy, dx), sec = Math.floor((a + Math.PI) / (Math.PI / 6));
    const ap = (a + Math.PI) / (Math.PI / 6) - sec;
    if (d < 26) return { k: 12, c: 'o' };
    const petale = Math.abs(ap - .5) < .5 - (d - 26) / (R - 26) * .25;
    if (!petale) return { k: 13, c: 'p' };
    return { k: 20 + sec, c: ['r', 'b', 'v', 'b'][sec % 4] };
  };
}

// ---------------------------------------------------------------------------
// L'autel : trois marches de marbre, la grande cuvette d'or, l'auréole.
// ---------------------------------------------------------------------------
function peindreAutel(t) {
  // l'auréole : rayons d'or peints sur la pierre, derrière la cuvette
  for (let y = 60; y < 236; y++) for (let x = 360; x < 600; x++) {
    const dx = x - 480, dy = y - 170, d = Math.hypot(dx, dy * 1.1);
    if (d > 118) continue;
    const a = Math.atan2(dy, dx), r = Math.abs(((a / (Math.PI / 12)) % 1 + 1) % 1 - .5);
    if (r < .16 && d > 40) t.teinte(x, y, PAL, C.o5, .55 * (1 - d / 118));
    else t.teinte(x, y, PAL, C.o4, .25 * (1 - d / 118));
  }
  // les marches
  const M = [[350, 610, 272, SOL], [372, 588, 254, 272], [396, 564, 236, 254]];
  for (const [a, b, y0, y1] of M) {
    for (let y = y0; y < y1; y++) for (let x = a; x < b; x++) {
      const dy = y - y0;
      const veine = fbm(x * .05 + y * .02, y * .15, 3, 41);
      let v = dy === 0 ? 236 : dy < 3 ? 210 : 150 - dy * 2;
      v *= .8 + .3 * Math.exp(-(((x - 480) / 120) ** 2));
      if (Math.abs(veine - .55) < .02) v *= .7;
      let c = PORC.tramer(v * .94, v * .96, v * 1.04, x, y, 2);
      if (x === a || x === b - 1) c = C.k;
      if (dy > 2 && (x - a) % 40 === 20 && y1 - y0 > 15) c = C.w2;
      t.pt(x, y, c);
    }
    t.hl(a, b - 1, y0, C.w6); t.hl(a, b - 1, y1 - 1, C.k);
    // filet d'or au nez de marche
    t.hl(a + 1, b - 2, y0 + 2, C.o4);
  }
  // tapis rouge qui descend les marches
  for (let y = 236; y < SOL; y++) {
    const w = 26 + (y - 236) * .25;
    for (let x = Math.round(480 - w); x <= 480 + w; x++) {
      const edge = Math.abs(x - 480) > w - 2;
      const marche = [236, 254, 272].includes(y) || [237, 255, 273].includes(y);
      t.pt(x, y, edge ? C.o4 : marche ? C.vr3 : x < 480 - w + 6 ? C.r3 : (x + y) % 9 === 0 ? C.r1 : C.r2);
    }
  }
  // la grande cuvette d'or
  const lumG = (x, y) => 1;
  toilette(t, AUTEL.x, AUTEL.base, 2.3, (l, x, y, part, nx) => {
    let v = l * 200;
    if (part === 3) {
      // l'abattant levé : gravé d'une couronne de carottes
      const d = Math.hypot(x - 480, (y - (AUTEL.base - 54 * 2.3 + 18 * 2.3)) * 1.1);
      if (Math.abs(d - 13) < 1.2 || (d < 10 && hacher(x >> 1, y >> 1, 3) < .2)) v *= .66;
    }
    return OR.tramer(v * 1.12, v * .82, v * .34, x, y, 2.2);
  });
  // eau bleue au fond de la cuvette, sous la lunette, et brillants
  for (let x = 452; x <= 508; x++) for (let y = AUTEL.base - Math.round(20 * 2.3); y < AUTEL.base - Math.round(19.2 * 2.3) + 2; y++) t.pt(x, y, (x >> 2) & 1 ? C.e3 : C.e2);
  for (const [sx, sy] of [[456, 150], [506, 120], [466, 206]]) { t.pt(sx, sy, C.o7); t.pt(sx - 1, sy, C.o6); t.pt(sx + 1, sy, C.o6); t.pt(sx, sy - 1, C.o6); t.pt(sx, sy + 1, C.o6); }
  // chandeliers d'or de part et d'autre (rouleaux de papier en guise de cierges)
  for (const cx of [412, 548]) {
    t.rect(cx - 2, 196, 5, 40, C.o3); t.vl(cx - 2, 196, 235, C.o5); t.vl(cx + 2, 196, 235, C.o1);
    t.rect(cx - 8, 230, 17, 6, C.o4); t.hl(cx - 8, cx + 8, 230, C.o6); t.hl(cx - 8, cx + 8, 235, C.o1);
    t.rect(cx - 6, 192, 13, 4, C.o4);
    // rouleau de papier
    forme(t, cx - 7, 172, cx + 7, 191, (x, y) => x < cx - 3 ? C.w4 : x > cx + 3 ? C.w2 : C.w5);
    t.hl(cx - 7, cx + 7, 172, C.w6);
    balayerEllipse(cx, 172, 2, 1, (y, a, b) => t.hl(a, b, y, C.w1));
    FLAMMES.push([cx, 167]);
  }
}
const FLAMMES = [];

// ---------------------------------------------------------------------------
// Les bancs : des rangées de cuvettes de porcelaine, le long des bas-côtés.
// ---------------------------------------------------------------------------
function peindreBancs(t) {
  const lumi = (x, y) => .78 + lumMur(x, Math.min(y, 250)) * .5;
  for (const [a, b] of [[136, 330], [632, 826]]) {
    // rang du fond, plus petit et plus sombre
    // tournées vers l'allée centrale, comme des bancs vers l'autel
    const sens = a < 480 ? 1 : -1;
    for (let k = 0; k < 6; k++) { const x = sens > 0 ? a + 4 + k * 34 : b - 4 - k * 34; toiletteProfil(t, x, 268, .56, sens, matPorc((x, y) => lumi(x, y) * .72)); }
    for (let k = 0; k < 5; k++) { const x = sens > 0 ? a + 2 + k * 40 : b - 2 - k * 40; toiletteProfil(t, x, 298, .72, sens, matPorc(lumi)); }
  }
}

// ---------------------------------------------------------------------------
// La fontaine-chasse d'eau, à gauche : une vasque de porcelaine, une cuvette
// sur un piédestal d'or qui crache deux jets.
// ---------------------------------------------------------------------------
const FONT = { cx: 56, y: 296 };
function peindreFontaine(t) {
  // vasque
  forme(t, FONT.cx - 50, FONT.y - 26, FONT.cx + 50, FONT.y + 4, (x, y) => {
    const u = (x - FONT.cx) / 50, v = (y - (FONT.y - 26)) / 30;
    const w = v < .25 ? 1 : 1 - (v - .25) * .35;
    if (Math.abs(u) > w) return 0;
    if (v < .1) return Math.abs(u) > .92 ? C.w2 : C.w6;
    if (v < .2) return C.e2;     // eau, vue par la tranche
    const vv = (200 - v * 90) * (1 - u * .25);
    return PORC.tramer(vv * .92, vv * .97, vv * 1.05, x, y, 2);
  });
  // eau de la vasque
  for (let x = FONT.cx - 44; x <= FONT.cx + 44; x++) { t.pt(x, FONT.y - 23, C.e3); t.pt(x, FONT.y - 22, (x & 3) ? C.e2 : C.e3); }
  // piédestal d'or
  forme(t, FONT.cx - 6, FONT.y - 60, FONT.cx + 6, FONT.y - 24, (x, y) => {
    const u = (x - FONT.cx) / 6, g = 150 - u * 70 + (Math.abs(u) < .3 ? 60 : 0);
    return OR.tramer(g * 1.1, g * .8, g * .32, x, y, 2);
  });
  t.rect(FONT.cx - 10, FONT.y - 62, 21, 4, C.o4); t.hl(FONT.cx - 10, FONT.cx + 10, FONT.y - 62, C.o6);
  toilette(t, FONT.cx, FONT.y - 62, .62, matPorc(() => .95));
}

// ---------------------------------------------------------------------------
// Les bannières de papier toilette, déroulées depuis des rouleaux d'or sur
// les piliers, et les guirlandes de papier d'un pilier à l'autre.
// ---------------------------------------------------------------------------
const BANN = PILIERS.map(px => ({ x: px, y0: 82, y1: 176 + (px % 3) * 6 }));
function bandePapier(t, x, y, larg, lum, perfo) {
  const c = lum > .8 ? [C.w6, C.w5, C.w3] : [C.w5, C.w4, C.w2];
  for (let i = 0; i < larg; i++) t.pt(x + i, y, i === 0 ? c[0] : i === larg - 1 ? c[2] : c[1]);
  if (perfo && (x + y) % 2) for (let i = 2; i < larg - 2; i += 2) t.pt(x + i, y, c[2]);
  t.pt(x - 1, y, C.k); t.pt(x + larg, y, C.k);
}
function peindreBannieres(t) {
  for (const B of BANN) {
    // rouleau d'or
    forme(t, B.x - 12, B.y0 - 14, B.x + 12, B.y0, (x, y) => {
      const v = (y - B.y0 + 14) / 14, g = 200 - Math.abs(v - .3) * 220;
      return OR.tramer(g * 1.1, g * .8, g * .3, x, y, 2);
    });
    forme(t, B.x - 10, B.y0 - 12, B.x + 10, B.y0 - 2, (x, y) => (x - B.x) ** 2 / 100 + (y - B.y0 + 7) ** 2 / 25 <= 1 ? ((y - B.y0 + 7) < -1 ? C.w6 : C.w4) : 0);
    // la bande jusqu'au pan (le pan lui-même flotte : image())
    for (let y = B.y0 + 1; y < B.y1 - 14; y++) bandePapier(t, B.x - 8, y, 16, lumMur(B.x, y), (y - B.y0) % 16 === 0);
    // inscription peinte en rouge sur le papier
    const mots = ['BWAAAH', 'GLOU', 'PLOP', 'BWAAAH', 'PLOUF'][PILIERS.indexOf(B.x)];
    for (let i = 0; i < mots.length; i++) texte(t, mots[i], B.x - 1, B.y0 + 10 + i * 8, C.r2);
  }
  // guirlandes : papier drapé en chaînette entre les piliers
  for (let i = 0; i < PILIERS.length - 1; i++) {
    const a = PILIERS[i] + 12, b = PILIERS[i + 1] - 12;
    for (let x = a; x <= b; x++) {
      const u = (x - a) / (b - a), y = Math.round(IMPOSTE + 2 + Math.sin(u * Math.PI) * 26);
      for (let k = 0; k < 4; k++) t.pt(x, y + k, k === 0 ? C.w6 : k === 3 ? C.w2 : (x % 9 === 0 ? C.w3 : C.w5));
      t.pt(x, y - 1, C.k); t.pt(x, y + 4, C.k);
    }
  }
}

// ---------------------------------------------------------------------------
// La porte du LABO, à droite : une ogive ouverte sur un couloir baigné de vert,
// une pancarte de bois clouée de travers, une flèche.
// ---------------------------------------------------------------------------
const PORTE = { x0: 868 + DX, x1: 944 + DX, y0: 172, y1: SOL };
function peindrePorte(t) {
  const P = PORTE, cx = (P.x0 + P.x1) / 2, r = (P.x1 - P.x0) / 2;
  const dans = (x, y) => x >= P.x0 && x < P.x1 && y < P.y1 && (y >= P.y0 + r || Math.hypot(x - cx, y - P.y0 - r) < r);
  // encadrement de pierre, claveaux
  for (let y = P.y0 - 10; y < P.y1; y++) for (let x = P.x0 - 10; x < P.x1 + 10; x++) {
    if (dans(x, y)) continue;
    const ext = y >= P.y0 + r ? (x >= P.x0 - 9 && x < P.x1 + 9) : Math.hypot(x - cx, y - P.y0 - r) < r + 9;
    if (!ext) continue;
    const e = y >= P.y0 + r ? Math.min(Math.abs(x - P.x0), Math.abs(x - P.x1)) : Math.hypot(x - cx, y - P.y0 - r) - r;
    const v = (e < 1.5 || e > 8 ? 40 : 150 - e * 8) * (.7 + lumMur(x, y) * .4);
    let c = PIERRE.tramer(v * .9, v * .88, v * 1.12, x, y, 2);
    if (y < P.y0 + r && Math.abs(((Math.atan2(y - P.y0 - r, x - cx) / .3) % 1 + 1) % 1) < .08) c = C.p1;
    t.pt(x, y, c);
  }
  // le couloir : fond vert, sol qui s'éloigne, néons
  for (let y = P.y0; y < P.y1; y++) for (let x = P.x0; x < P.x1; x++) {
    if (!dans(x, y)) continue;
    const d = Math.hypot((x - cx) / r, (y - 238) / 50);
    let v = 60 + Math.max(0, 1 - d) * 160;
    let c = PAL.tramer(v * .35, v, v * .3, x, y, 2);
    if (y > 250) { const p = (y - 250) / 40; c = PAL.tramer(30 + p * 40, 60 + p * 50, 30 + p * 30, x, y, 2); if (((y - 250) * (y - 250)) % 23 < 3) c = C.g1; }
    if (Math.abs(x - cx) < 10 && y > 196 && y < 200) c = C.g4;
    t.pt(x, y, c);
  }
  // les battants ouverts, plaqués contre l'embrasure
  for (const [a, s] of [[P.x0, 1], [P.x1 - 1, -1]]) for (let y = P.y0 + r - 4; y < P.y1; y++) for (let k = 0; k < 7; k++) {
    t.pt(a + s * k, y, k === 6 ? C.k : (y % 18 === 0 ? C.b1 : k < 2 ? C.b3 : C.b2));
  }
  // pancarte LABO, clouée de travers, au-dessus de l'ogive
  const sx = cx - 22, sy = P.y0 - 30;
  forme(t, sx, sy, sx + 44, sy + 16, (x, y) => {
    const yy = y - Math.round((x - sx) * .05);
    if (yy < sy || yy > sy + 12) return 0;
    return (yy - sy) % 6 === 5 ? C.b1 : (yy - sy) < 2 ? C.b3 : C.b2;
  });
  glyphes3x5('LABO', (gx, gy) => { for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) t.pt(sx + 8 + gx * 2 + i, sy + 3 + gy * 2 + j, C.g4); });
  t.pt(sx + 3, sy + 3, C.p8); t.pt(sx + 41, sy + 7, C.p8);
  // flèche peinte sur la pierre
  for (let k = 0; k < 7; k++) t.hl(cx - k, cx + k, P.y0 - 44 + k, C.g3);
  t.rect(cx - 2, P.y0 - 37, 5, 5, C.g3);
  halo(t, cx, 236, 70, C.g3, .35, 1.2);
}

// ---------------------------------------------------------------------------
// Le carrelage : damier cyan et blanc ciré, en perspective. Il reflète le
// fond (l'or de l'autel, la lueur verte), et reçoit les flaques des vitraux.
// ---------------------------------------------------------------------------
function lumSol(x, y) {
  let l = .5 - (y - SOL) / 1400;
  l += .55 * Math.exp(-(((x - 480) / 190) ** 2 + ((y - SOL - 40) / 110) ** 2));
  l -= .16 * lisse(380, 960, Math.abs(x - 480) * 2);
  return l;
}
function peindreSol(t) {
  const src = new Uint32Array(t.px);
  for (let y = SOL; y < H; y++) for (let x = 0; x < W; x++) {
    const [X, Z] = solXZ(x, y);
    const D = y - YH;
    const tx = (X + 2000) / 34, tz = (Z - 40) / 3.2;
    const ix = Math.floor(tx), iz = Math.floor(tz), fx = tx - ix, fz = tz - iz;
    const px = 34 * 852 / D, pz = 3.2 * D * D / 51000;
    const joint = fx * px < 1.2 || fz * pz < 1.2;
    const blanc = ((ix + iz) & 1) === 0;
    const l = lumSol(x, y) * (1 + (hacher(ix, iz, 61) - .5) * .12);
    let r, g, b;
    if (joint) { r = 40; g = 50; b = 70; }
    else if (blanc) { r = 196; g = 214; b = 228; }
    else { r = 50; g = 170; b = 184; }
    if (!joint && fz * pz < 3) { r += 20; g += 20; b += 20; }   // biseau éclairé
    r *= l; g *= l; b *= l;
    // reflet du fond, en miroir sous la ligne du mur
    const ys = Math.round(SOL - (y - SOL) * .85 - 2);
    if (ys > 30) {
      const c = src[ys * W + x], m = .26 * Math.exp(-(y - SOL) / 160);
      r = r * (1 - m) + r8(c) * m * 1.1; g = g * (1 - m) + v8(c) * m * 1.1; b = b * (1 - m) + b8(c) * m * 1.1;
    }
    t.px[y * W + x] = CARRO.tramer(r, g, b, x, y, 2);
  }
  // rebord du mur
  for (let x = 0; x < W; x++) { t.pt(x, SOL, C.w4); t.pt(x, SOL + 1, C.w2); t.pt(x, SOL + 2, C.k); }
  // le long tapis rouge, de l'autel jusqu'à nous
  for (let y = SOL; y < H; y++) {
    const [, Z] = solXZ(480, y), D = y - YH, w = 30 * 852 / D;
    for (let x = Math.round(480 - w - 2); x <= 480 + w + 2; x++) {
      const e = Math.abs(x - 480) / w;
      if (e > 1.04) { t.pt(x, y, C.k); continue; }
      const l = lumSol(x, y);
      let c = e > .86 ? (l > .7 ? C.o5 : C.o3) : PAL.tramer(150 * l, 26 * l, 36 * l, x, y, 2);
      if (e < .86 && Math.abs(e - .7) < .04) c = C.o2;
      t.pt(x, y, c);
    }
  }
}
// Les flaques de couleur des vitraux et les rais de lumière poussiéreux.
const RAIS = [
  { x: 242, w: 70, c: C.vb3, c2: C.vp3 }, { x: 480, w: 80, c: C.vr3, c2: C.o6 }, { x: 742, w: 70, c: C.vv3, c2: C.vb3 }
];
function peindreRais(t) {
  for (const R of RAIS) {
    // rai : du vitrail vers le sol devant, en biais vers nous
    const ya = R.x === 480 ? 120 : 190, yb = 410;
    for (let y = ya; y < yb; y++) {
      const q = (y - ya) / (yb - ya), xc = R.x + q * (R.x - 480) * .25, w = R.w * (.5 + q * .9);
      for (let x = Math.round(xc - w); x <= xc + w; x++) {
        const e = Math.abs(x - xc) / w;
        if (y > SOL && Math.abs(x - 480) < 30 * 852 / (y - YH) + 3) continue;
        const k = .16 * (1 - e * e) * Math.sin(q * Math.PI) * (.8 + .4 * fbm(x * .05 - y * .02, y * .01, 2, 71));
        if (k > .05) t.teinte(x, y, PAL, R.c, k);
      }
    }
    // flaque de couleur sur le carrelage, en losanges de verre projetés
    const fx = R.x + (R.x - 480) * .25, fy = 395;
    for (let y = fy - 60; y < fy + 60; y++) for (let x = Math.round(fx - R.w * 1.5); x <= fx + R.w * 1.5; x++) {
      const d = Math.hypot((x - fx) / (R.w * 1.4), (y - fy) / 56);
      if (d >= 1) continue;
      if (Math.abs(x - 480) < 30 * 852 / (y - YH) + 3) continue;
      const [X, Z] = solXZ(x, y);
      const cell = (Math.floor(X / 22) + Math.floor(Z / 2.4)) & 1;
      t.teinte(x, y, PAL, cell ? R.c : R.c2, .42 * (1 - d * d));
    }
  }
}

// ---------------------------------------------------------------------------
// Premier plan : une ventouse géante plantée dans le carrelage (à gauche), une
// pile de rouleaux (à droite), et la vignette.
// ---------------------------------------------------------------------------
function peindrePremierPlan(t) {
  // ventouse géante plantée dans le carrelage, en bas à gauche, penchée
  const VX = 26, VY = 600;
  forme(t, 0, 440, 70, 600, (x, y) => {
    // cloche de caoutchouc rouge, posée au sol
    if (y >= 566) { const v = (y - 566) / 34, w = 14 + v * 14; const u = (x - VX) / w; if (Math.abs(u) <= 1) return v > .86 ? C.r1 : u < -.45 ? C.r3 : u > .55 ? C.r1 : (u > -.2 && u < 0 && v < .7 ? C.ro : C.r2); }
    // manche de bois, qui penche vers la droite
    const ax = VX + (566 - y) * .22;
    if (y < 568 && y > 446 && Math.abs(x - ax) < 4) { const u = (x - ax) / 4; return u < -.4 ? C.b3 : u > .4 ? C.b1 : C.b2; }
    return 0;
  });
  // pile de rouleaux en bas à droite
  for (const [cx, cy] of [[932 + DX, 586], [952 + DX, 586], [942 + DX, 566], [918 + DX, 590]]) {
    forme(t, cx - 10, cy - 12, cx + 10, cy + 12, (x, y) => {
      const u = (x - cx) / 10, v = (y - cy) / 12;
      if (u * u + v * v > 1) return 0;
      if ((u * u + v * v) < .12) return C.b2;
      if ((u * u + v * v) < .2) return C.w3;
      return u < -.2 && v < 0 ? C.w6 : u > .4 || v > .5 ? C.w3 : C.w5;
    });
  }
}

// ---------------------------------------------------------------------------
// Ce qui bouge
// ---------------------------------------------------------------------------
function jets(t, temps) {
  const sx = FONT.cx, sy = FONT.y - 62 - 20;   // la cuvette crache par le haut
  for (const s of [-1, 1]) for (let k = 0; k < 46; k++) {
    const q = ((k / 46) + temps * 1.4) % 1;
    const x = sx + s * q * 36, y = sy - Math.sin(q * Math.PI) * 26 * (1 - q * .2) + q * 40;
    const c = (k + Math.floor(temps * 10)) % 5 === 0 ? C.e4 : C.e3;
    t.pt(Math.round(x), Math.round(y), c);
    t.teinte(Math.round(x), Math.round(y) + 1, PAL, C.e2, .7);
  }
  // éclaboussures et ronds dans la vasque
  for (const s of [-1, 1]) {
    const x = sx + s * 36, y = FONT.y - 22;
    const p = (temps * 3) % 1;
    for (let a = 0; a < 10; a++) {
      const an = a / 10 * Math.PI * 2, r = 2 + p * 9;
      t.teinte(Math.round(x + Math.cos(an) * r), Math.round(y + Math.sin(an) * r * .25), PAL, C.e4, .6 * (1 - p));
    }
    for (let k = 0; k < 3; k++) { const q = ((temps * 2.3 + k / 3) % 1); t.pt(Math.round(x + s * (k - 1) * 3 * q), Math.round(y - 4 * Math.sin(q * Math.PI)), C.e4); }
  }
}
function bannieresPans(t, temps) {
  for (let i = 0; i < BANN.length; i++) {
    const B = BANN[i];
    for (let k = 0; k < 16; k++) {
      const y = B.y1 - 14 + k, q = k / 16;
      const dx = Math.round(Math.sin(temps * 2.1 + i * 1.7 + k * .25) * q * 4);
      const larg = k < 12 ? 16 : 16 - (k - 11) * 3;
      if (larg <= 2) break;
      bandePapier(t, B.x - 8 + dx + (16 - larg) / 2, y, larg, lumMur(B.x, y), (y - B.y0) % 16 === 0);
    }
  }
}
function poussiere(t, temps) {
  for (let i = 0; i < 60; i++) {
    const R = RAIS[i % 3];
    const per = 8 + hacher(i, 1, 81) * 6, q = ((temps / per + hacher(i, 2, 81)) % 1);
    const ya = R.x === 480 ? 130 : 200, y = Math.round(ya + q * 230);
    const qq = (y - ya) / 310, xc = R.x + qq * (R.x - 480) * .25, w = R.w * (.5 + qq * .9);
    const x = Math.round(xc + (hacher(i, 3, 81) - .5) * w * 1.4 + Math.sin(temps * .7 + i) * 6);
    const k = Math.sin(q * Math.PI);
    if (k > .3) t.teinte(x, y, PAL, C.o7, .5 * k + .2);
  }
}
function flammes(t, temps) {
  for (let i = 0; i < FLAMMES.length; i++) {
    const [fx, fy] = FLAMMES[i], f = Math.sin(temps * 9 + i * 2) > 0 ? 1 : 0;
    t.pt(fx, fy - 5 - f, C.o6); t.rect(fx - 1, fy - 4, 3, 3, C.o5); t.pt(fx, fy - 3, C.o7); t.rect(fx - 1, fy - 1, 3, 2, C.o4);
  }
}
function scintille(t, temps) {
  // une étoile qui court sur l'or de la cuvette
  const q = (temps * .45) % 1, x = Math.round(440 + q * 80), y = Math.round(150 + Math.sin(q * Math.PI) * -30 + q * 50);
  const k = Math.sin(q * Math.PI);
  if (k > .2) {
    const L = Math.round(2 + k * 4);
    for (let d = -L; d <= L; d++) { t.pt(x + d, y, Math.abs(d) < 2 ? C.o7 : C.o6); t.pt(x, y + d, Math.abs(d) < 2 ? C.o7 : C.o6); }
  }
  // les vitraux respirent : le jour passe derrière des nuages
  const kv = .06 + .05 * Math.sin(temps * .8);
  for (let y = 20; y < 196; y += 2) for (let x = 0; x < W; x += 2) {
    if (!VITRE[y * W + x]) continue;
    t.teinte(x + ((y >> 1) & 1), y, PAL, C.w6, kv);
  }
  // lueur verte du labo qui palpite
  const kg = .18 + .1 * Math.sin(temps * 3.1) * Math.sin(temps * 1.3);
  for (let y = 300; y < 360; y += 1) for (let x = 860 + DX; x < 952 + DX; x++) {
    if ((x + y) & 1) continue;
    const d = Math.hypot((x - 906 - DX) / 50, (y - 300) / 50);
    if (d < 1) t.teinte(x, y, PAL, C.g3, kg * (1 - d));
  }
}
let VITRE = null;

// ---------------------------------------------------------------------------
// LE CONFESSIONNAL (bas-côté droit, x 892-1040) : une cabine de bois sombre
// à deux portes et une grille, couronnée d'un abattant d'or. Les lapins
// y « confessent » leurs bêtises… et en sortent en hurlant.
// ---------------------------------------------------------------------------
const CONF = { x0: 892, x1: 1040, y0: 150, y1: SOL - 2 };
function peindreConfessionnal(t) {
  const { x0, x1, y0, y1 } = CONF, mx = (x0 + x1) >> 1;
  forme(t, x0, y0, x1, y1, (x, y) => {
    const u = (x - x0) / (x1 - x0), l = .55 + lumMur(x, y) * .5;
    let v = (70 + u * 40 + (fbm(x * .3, y * .02, 2, 91) - .5) * 20) * l;
    if ((x - x0) % 12 === 0) v *= .6;                               // les planches
    if (y < y0 + 10) v *= 1.3;
    const porte = (x > x0 + 8 && x < mx - 14) || (x > mx + 14 && x < x1 - 8);
    if (porte && y > y0 + 22 && y < y1 - 6) {
      v *= .8;
      if (y === y0 + 23 || x === x0 + 9 || x === mx + 15) v = 30;
    }
    return PAL.tramer(v * 1.15, v * .72, v * .45, x, y, 2);
  });
  // la grille du milieu, et la lueur dorée derrière
  for (let y = y0 + 40; y < y0 + 80; y++) for (let x = mx - 10; x <= mx + 10; x++) {
    const g = ((x - mx + 20) % 5 === 0) || ((y - y0) % 5 === 0);
    t.pt(x, y, g ? C.o3 : (y < y0 + 60 ? C.o1 : C.k));
  }
  // les poignées, les rideaux pourpres entrebâillés
  for (const px of [mx - 20, mx + 18]) t.rect(px, y0 + 90, 3, 6, C.o5);
  for (let y = y0 + 26; y < y1 - 8; y++) { t.pt(x0 + 12, y, C.vp2); t.pt(x0 + 13, y, (y & 3) ? C.vp1 : C.vp3); t.pt(x1 - 13, y, C.vp2); }
  // le fronton : un abattant d'or, et la pancarte
  forme(t, mx - 26, y0 - 30, mx + 26, y0, (x, y) => {
    const dx = (x - mx) / 26, dy = (y - (y0 - 2)) / 28;
    if (dx * dx + dy * dy > 1 || y > y0) return 0;
    const g = 120 + (1 - dx * dx - dy * dy) * 120 - dx * 40;
    return dx * dx + dy * dy < .3 ? C.k : OR.tramer(g * 1.1, g * .78, g * .32, x, y, 2);
  });
  const s = 'CONFESSION', lw = glyphes3x5(s, () => {});
  t.rect(mx - (lw >> 1) - 4, y0 + 6, lw + 8, 11, C.b1);
  texte(t, s, mx - (lw >> 1), y0 + 9, C.o6);
}

let FOND = null;
function peindreFond() {
  const t = new Toile(W, H);
  peindreNef(t);
  // vitraux
  vitrail(t, 200, 40, 285, 192, motifLancette(242, 40, 192, 1, 80));
  vitrail(t, 700, 40, 785, 192, motifLancette(742, 40, 192, -1, 80));
  vitrail(t, 428, 10, 533, 115, motifRosace(480, 62, 50));
  vitrail(t, 924, 14, 1009, 140, motifLancette(966, 14, 140, -1, 80));
  VITRE = new Uint8Array(W * H);
  {
    const m1 = motifLancette(242, 40, 192, 1, 80), m2 = motifLancette(742, 40, 192, -1, 80), m3 = motifRosace(480, 62, 50), m4 = motifLancette(966, 14, 140, -1, 80);
    for (let y = 0; y < 200; y++) for (let x = 0; x < W; x++) if ((x > 195 && x < 290 && m1(x, y)) || (x > 695 && x < 790 && m2(x, y)) || (x > 425 && x < 536 && m3(x, y)) || (x > 920 && x < 1012 && m4(x, y))) VITRE[y * W + x] = 1;
  }
  // remplages de pierre autour des vitraux (seuil, appui)
  for (const cx of [242, 742]) { t.rect(cx - 46, 192, 92, 5, C.p6); t.hl(cx - 46, cx + 45, 192, C.p8); t.hl(cx - 46, cx + 45, 196, C.k); }
  peindreAutel(t);
  peindreBannieres(t);
  peindrePorte(t);
  peindreConfessionnal(t);
  peindreSol(t);
  peindreBancs(t);
  peindreFontaine(t);
  peindreRais(t);
  halo(t, 480, 170, 200, C.o5, .22, 1.2);
  // vignette
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const ex = x < 480 ? x - 480 : x > W - 480 ? x - (W - 480) : 0;
    const k = lisse(.62, 1.2, Math.hypot(ex / 520, (y - 300) / 330)) * .6;
    if (k > .05) t.teinte(x, y, PAL, C.p0, k);
  }
  peindrePremierPlan(t);
  FOND = t;
}

export function creer() {
  if (!FOND) peindreFond();
  const t = new Toile(W, H);
  function image(temps) {
    t.copier(FOND);
    scintille(t, temps);
    bannieresPans(t, temps);
    flammes(t, temps);
    jets(t, temps);
    poussiere(t, temps);
    return t;
  }
  return { image };
}
