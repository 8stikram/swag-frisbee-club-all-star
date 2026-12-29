// ---------------------------------------------------------------------------
// LA PARADE D'UMBRA — chapitre 10, salle 1. Une avenue en fête, trop parfaite :
// tout est en carton-pâte, même le ciel.
//
// LUMIÈRE (déclarée d'abord) : un plein midi de studio, en haut à gauche, doux
// et sans nuage ; aucune ombre dure. Quand le décor tombe (ETAT.fissure), c'est
// le ciel violet d'en dessous qui éclaire, et tout refroidit.
//
// MATIÈRES : carton peint (tranche kraft visible), toile de ciel tendue par
// lés, laque noire et or de l'écran géant, dalles roses, tapis menthe, velours
// des drapeaux ; derrière : béton gris de vrais mondes morts.
//
// CE QUI BOUGE : les confettis, les fanions, les ballons, le dirigeable, le
// soleil de carton au bout de ses fils, la foule recousue qui saute et agite
// ses drapeaux, l'écran (réclame, discours, éteint), les projecteurs, les
// canons à serpentins, le bandeau de texte, puis les panneaux qui tombent, la
// poussière, les éclairs violets des ruines.
//
// ETAT = { ecran: 'pub' | 'kael' | 'off', fissure: 0..1 }
// ---------------------------------------------------------------------------
import { Toile, W, H, SOL, TAU, fbm, hacher, lisse, borne, hx, mix, rampe, T, rectF, poly, trait, cable, pointCable, spline, ruban, ellipse, piece, vBlocs, eclairer, lueur, ombre, halo, gresille, objet, cerner, voiler, blit, blitH, etoffe, panache, bruitF, gerbe, brume, parapluie, persp, texte, texteC, largeurTexte } from './umbra_kit.js';
import { KAEL_HD } from '../../render/hd/donnees/kael.js';

export const BORNES = [50, 310, 910, 588];
export const SORTIE = [870, 300, 960, 588], OBSTACLES = [];
export const ETAT = { ecran: 'pub', fissure: 0 };

const N = hx('#1c1028'), BL = hx('#ffffff');
const ROSE = rampe(['#8a4a6e', '#c07898', '#eaa6b8', '#fccdd2', '#fff0ec'], 16), MENTHE = rampe(['#3a7a7c', '#68aca4', '#9ed8c4', '#ccf2dc', '#f2fff4'], 16);
const CREME = rampe(['#9a7450', '#cfa878', '#f0d4a4', '#fcedca', '#fffbee'], 16), CIELR = rampe(['#6a86c8', '#8ab4e4', '#aed8f4', '#d4effa', '#ffffff'], 16), LILAS = rampe(['#6a4e9a', '#9a80c8', '#c4b0e6', '#e6dafa', '#fbf6ff'], 16);
const KRAFT = rampe(['#5a3c26', '#946842', '#c49a68', '#e6c696'], 10), GRIS = rampe(['#1a1624', '#332e40', '#524d60', '#777286', '#a09bac', '#cfcad6'], 16), LAQUE = rampe(['#08050e', '#17101f', '#2e2140', '#54406e', '#8e78ac'], 12);
const ORR = rampe(['#4a2c0a', '#96641a', '#dca434', '#ffdc70', '#fff8d0'], 12), VIO = rampe(['#160626', '#3a1266', '#7228b8', '#b45cff', '#e2b4ff', '#ffffff'], 18), CIELV = rampe(['#0c0618', '#200e3a', '#451c6a', '#7a2f94', '#b65ab0'], 18), BOIS = rampe(['#24140e', '#523220', '#8a5a34', '#bc8a54'], 10);
const VIOL = hx('#b04cff'), FETE = ['#ff7aae', '#ffd45a', '#6fdcc0', '#8ab8ff', '#c89aff', '#ffffff'].map(hx);
const EC = { x: 330, y: 75, l: 300, h: 150 };

// ==== DERRIÈRE : les ruines grises, le ciel violet ==========================================
function ruines() {
  const t = new Toile(W, H);
  rectF(t, 0, 0, W, 300, (x, y) => { const n = fbm(x * .007, y * .016, 4, 201), m = fbm(x * .02 + 9, y * .03, 3, 202); return T(CIELV, .12 + y / 300 * .5 + (n - .5) * .7 + lisse(.6, .75, m) * .16); });
  // une couture de ciel, déchirée
  const cou = spline([[-10, 60], [120, 92], [260, 44], [430, 70], [620, 30], [800, 84], [970, 40]], 12, false); for (let i = 1; i < cou.length; i++) { trait(t, ...cou[i - 1], ...cou[i], T(VIO, .85), 2); if (i % 5 === 0) trait(t, cou[i][0] - 5, cou[i][1] - 8, cou[i][0] + 5, cou[i][1] + 8, T(VIO, .7), 2); }
  const bloc = (x, y0, l, g, cl) => { const R = GRIS.map(c => mix(c, hx('#6a4a86'), cl)); const top = X => y0 + Math.abs(fbm((X + g * 40) * .06, g, 3, g)) * 46 - 20 + ((X - x) > l * .6 ? 24 : 0);
    rectF(t, x, 0, l, 300, (X, Y) => { if (Y < top(X)) return 0; const u = (X - x) % 24, v = (Y - y0 + 400) % 28; if (u > 7 && u < 18 && v > 8 && v < 22) return hacher((X - x) / 24 | 0, (Y - y0 + 400) / 28 | 0, g) > .75 ? T(CIELV, .55) : T(R, .04); return T(R, .52 - (X - x) / l * .26 + (fbm(X * .05, Y * .05, 3, g) - .5) * .4 + (v === 0 ? -.2 : 0) + (Y - top(X) < 2 ? .25 : 0)); }); };
  bloc(-10, 90, 130, 3, .3); bloc(150, 120, 100, 4, .35); bloc(690, 80, 120, 5, .3); bloc(850, 110, 130, 6, .35); bloc(270, 150, 130, 7, .6); bloc(560, 140, 120, 8, .6);
  // une grande roue morte, un clocher décapité, un arbre calciné, une antenne pliée
  const gx = 250, gy = 150; for (let k = 0; k < 12; k++) { const a = k / 12 * TAU + .1; if (k === 2 || k === 3) continue; trait(t, gx, gy, gx + Math.cos(a) * 88, gy + Math.sin(a) * 88, T(GRIS, .3), 2); const p = [gx + Math.cos(a) * 88, gy + Math.sin(a) * 88]; piece(t, [[p[0] - 8, p[1]], [p[0] + 8, p[1]], [p[0] + 6, p[1] + 13], [p[0] - 6, p[1] + 13]], GRIS, { r: 4, bord: N }); } for (let a = 1.75; a < TAU + .65; a += .01) t.rect(gx + Math.cos(a) * 88, gy + Math.sin(a) * 88, 3, 3, T(GRIS, .5));
  piece(t, [[40, 290], [40, 96], [48, 84], [54, 100], [66, 72], [74, 94], [88, 88], [92, 290]], GRIS, { r: 9, bord: N, detail: (x, y) => vBlocs(x, y, 13, 8, 31) * .5 - .25 }); poly(t, ellipse(66, 132, 14, 14), T(GRIS, .7), N); trait(t, 66, 132, 60, 124, N, 2); trait(t, 66, 132, 74, 134, N, 2);
  piece(t, ruban([[884, 296, 11], [880, 220, 8], [892, 160, 5], [884, 96, 2]], 8), GRIS, { r: 7, bord: N }); for (const [a, b, c, d] of [[884, 200, 930, 140], [888, 168, 850, 110], [928, 142, 950, 100], [886, 130, 912, 84]]) piece(t, ruban([[a, b, 4], [(a + c) / 2, (b + d) / 2 + 8, 3], [c, d, 1]], 6), GRIS, { r: 3, bord: N });
  // la statue tombée d'une mascotte, un métro planté
  piece(t, spline([[690, 270], [700, 200], [728, 168], [764, 176], [782, 220], [790, 270]], 8), GRIS, { r: 26, bord: N, detail: (x, y) => (Math.hypot((x - 730) / 7, (y - 208) / 9) < 1 || Math.hypot((x - 758) / 7, (y - 210) / 9) < 1 ? -.6 : (fbm(x * .06, y * .06, 3, 33) - .5) * .4) }); piece(t, ruban([[716, 176, 9], [700, 130, 8], [690, 104, 4]], 6), GRIS, { r: 7, bord: N }); piece(t, ruban([[752, 172, 9], [770, 140, 8], [796, 138, 4]], 6), GRIS, { r: 7, bord: N });
  rectF(t, 0, 226, W, 74, (x, y) => (y > 236 + (fbm(x * .03, 1, 3, 34) - .5) * 34 ? T(GRIS, .3 + (fbm(x * .07, y * .12, 3, 35) - .5) * .6) : 0));
  // les étais de bois qui tenaient les façades
  for (let i = 0; i < 12; i++) { const x = 14 + (i < 6 ? i * 56 : 620 + (i - 6) * 58); trait(t, x, 262, x + 8, 128 + (i % 3) * 18, T(BOIS, .5), 4); trait(t, x + 34, 262, x + 8, 168, T(BOIS, .3), 3); trait(t, x - 4, 214, x + 30, 214, T(BOIS, .7), 3); }
  return t;
}
// ==== LES PANNEAUX DE CARTON ==============================================================
function panneauCiel(i) {
  return objet(162, 236, t => { rectF(t, 0, 0, 160, 236, (x, y) => {
    const X = x + i * 160, n = fbm(X * .012, y * .03, 3, 211), nu = n > .56 ? 1 : 0; if (x < 1) return T(CIELR, .2); if (x === 1) return T(CIELR, .95);
    return T(CIELR, .16 + y / 236 * .52 + (nu ? .16 + lisse(.56, .7, n) * .4 : 0) + Math.sin(x * .1) * .015); });
    for (let y = 10; y < 236; y += 22) { t.rect(2, y, 3, 3, T(ORR, .7)); t.pt(3, y + 1, N); } });
}
const NOMS = ['BONHEUR', 'SOURIRES', 'JOUETS', 'GLACES', 'PAPA KAEL', 'DRAGEES'];
function facade(l, h, R, R2, st, g) {
  return objet(l + 8, h, t => {
    const top = st === 'pignon' ? 44 : st === 'dome' ? 40 : st === 'tour' ? 56 : 22, c = l / 2;
    // la tranche de kraft
    rectF(t, l, top, 6, h - top, (x, y) => T(KRAFT, ((y >> 1) & 1 ? .7 : .45) - (x - l) * .05));
    // la silhouette du toit
    if (st === 'pignon') { const m = []; for (let k = 0; k < 5; k++) m.push([k * l * .1, top - k * 9 + 8], [k * l * .1, top - k * 9 - 1]); const d = m.map(([x, y]) => [l - x, y]).reverse(); piece(t, m.concat(d, [[l, top + 9], [0, top + 9]]), R, { r: 4, amb: .5 }); poly(t, ellipse(c, top - 12, 9, 9), T(R2, .5), T(R2, .1)); }
    else if (st === 'dome') { piece(t, spline([[c - 30, top], [c - 32, top - 18], [c - 12, top - 34], [c, top - 40], [c + 12, top - 34], [c + 32, top - 18], [c + 30, top]], 6), R2, { r: 22, amb: .35, detail: x => (Math.abs(((x - c + 60) % 12) - 6) < 1 ? -.14 : 0) }); }
    else if (st === 'tour') { piece(t, [[c - 34, top], [c, 2], [c + 34, top]], R2, { r: 18, amb: .3, detail: (x, y) => (((x >> 3) + (y >> 3)) & 1 && y % 8 < 1 ? -.2 : y % 8 < 1 ? -.14 : 0) }); }
    else rectF(t, 4, 4, l - 8, 20, (x, y) => T(R2, .72 - (y - 4) * .02 + (x % 12 < 2 ? -.16 : 0)));
    rectF(t, 0, top, l, h - top, (x, y) => { const v = y - top; if (x < 2) return T(R, .98); if (v < 9) return T(R, v < 2 ? 1 : v < 6 ? .84 : .5); return T(R, .72 - (v < 14 ? .16 : 0) - v * .0006 + (fbm(x * .02, y * .02, 2, g) - .5) * .12 + (x > l - 4 ? -.14 : 0)); });
    // chaînes d'angle, fenêtres peintes à volets, jardinières
    for (let y = top + 14, k = 0; y < h; y += 13, k++) { const w = k & 1 ? 9 : 14; rectF(t, 2, y, w, 11, (x, Y, o, u, v) => T(R2, v < 2 ? .95 : v > 9 ? .5 : .74)); rectF(t, l - w - 1, y, w, 11, (x, Y, o, u, v) => T(R2, v < 2 ? .9 : v > 9 ? .42 : .64)); }
    const nf = l > 110 ? 2 : 1, pas = (l - 34) / nf; for (let e = 0; e < 2; e++) for (let k = 0; k < nf; k++) {
      const x = Math.round(17 + pas * (k + .5)), y = top + 22 + e * 62; if (y > h - 92) continue;
      const arc = st === 'dome' || st === 'tour'; poly(t, arc ? spline([[x - 13, y + 38], [x - 13, y + 8], [x, y - 5], [x + 13, y + 8], [x + 13, y + 38]], 4) : [[x - 13, y], [x + 13, y], [x + 13, y + 38], [x - 13, y + 38]], T(R2, .96), T(R, .3));
      rectF(t, x - 10, y + 4, 20, 31, (X, Y, o, u, v) => (Math.abs(u - 9.5) < 1 || v === 13 ? T(R2, .9) : T(CIELR, ((u + v) % 22 < 7 ? .85 : .42) - (v < 5 ? .18 : 0))));
      for (const s of [-1, 1]) rectF(t, s < 0 ? x - 23 : x + 14, y + 1, 9, 36, (X, Y, o, u, v) => T(R2, u < 1 || v < 1 ? .85 : v % 5 === 0 ? .22 : .46));
      rectF(t, x - 15, y + 38, 31, 7, (X, Y, o, u, v) => T(KRAFT, v < 2 ? .9 : .5)); for (let q = 0; q < 9; q++) { const c0 = FETE[(q + g) % 5]; t.rect(x - 14 + q * 3.3, y + 33 + (q & 1) * 2, 3, 3, c0); t.pt(x - 14 + q * 3.3, y + 33 + (q & 1) * 2, BL); t.rect(x - 13 + q * 3.3, y + 37, 2, 2, T(MENTHE, .25)); }
    }
    // la boutique : enseigne, store à rayures
    const yb = h - 88; rectF(t, 8, yb, l - 16, 20, (x, y, o, u, v) => T(R2, v < 2 ? .8 : v > 17 ? .1 : .3)); texteC(t, NOMS[g % 6], l / 2, yb + 5, BL, 2, T(R2, .05));
    for (let x = 6; x < l - 6; x++) { const k = ((x - 6) / 10 | 0) & 1, f = Math.sin(((x - 6) % 10) / 10 * Math.PI) * 4; for (let y = 0; y < 18 + f; y++) t.pt(x, yb + 21 + y, k ? T(R2, .62 - y * .012) : T(CREME, 1 - y * .016)); }
    rectF(t, 12, yb + 45, l - 24, 43, (x, y, o, u, v) => (u % 26 < 2 || v < 2 ? T(R2, .9) : T(LILAS, .3 + ((u + v) % 30 < 8 ? .3 : 0))));
    // le scotch des raccords, un coin qui se décolle
    for (const [a, b] of [[l * .3, top + 78], [l - 26, h - 120]]) rectF(t, a, b, 17, 6, (x, y, o) => o ? mix(o, T(KRAFT, .85), .6) : 0);
    cerner(t, T(R, .02));
  });
}
const PAN = [];   // { s, x, yb, seuil, ciel, st: 'debout' | 'tombe' | 'parti', t0, r }
function monter() {
  [.3, .42, .9, .84, .72, .36].forEach((s, i) => PAN.push({ s: panneauCiel(i), x: i * 160, yb: 236, seuil: s, ciel: true }));
  const F = (l, h, R, R2, st, g, x, yb, s) => PAN.push({ s: facade(l, h, R, R2, st, g), x, yb, seuil: s });
  F(92, 150, LILAS, MENTHE, 'plat', 1, 250, 252, .6); F(96, 158, CREME, ROSE, 'pignon', 3, 618, 252, .46);
  F(122, 246, ROSE, MENTHE, 'pignon', 0, -12, 258, .25); F(100, 216, CREME, LILAS, 'dome', 1, 106, 258, .8); F(110, 232, MENTHE, ROSE, 'tour', 2, 202, 258, .48);
  F(108, 222, LILAS, ROSE, 'plat', 3, 640, 258, .92); F(118, 246, CREME, MENTHE, 'tour', 4, 744, 258, .36); F(104, 226, ROSE, CREME, 'dome', 5, 858, 258, 1.2);
}
// ==== DEVANT : l'écran, l'estrade, l'avenue ==================================================
function devant() {
  const t = new Toile(W, H);
  // l'avenue : trottoir crème, dalles roses, tapis menthe de la parade
  rectF(t, 0, SOL, W, H - SOL, (x, y) => {
    if (y < 288) return T(CREME, vBlocs(x, y - SOL, 48, 13, 221, .5) + .12); if (y < 295) return T(CREME, y < 290 ? 1 : y < 293 ? .7 : .2);
    const [X, Z] = persp(x, y), v = vBlocs(X, -Z * 1.3, 62, 28, 222, .4), us = (fbm(X * .006, Z * .02, 3, 223) - .5) * .5;
    if (y > 366 && y < 520) { const b = Math.min(y - 366, 519 - y); if (b < 3) return T(ORR, .72); if (b < 13) return T(CREME, .86 + us * .1); if (b < 15) return T(MENTHE, .3); return T(MENTHE, .5 + us * .16 + (((X * .5 + Z) | 0) % 16 < 2 ? .04 : 0) + (y % 5 === 0 ? -.025 : 0)); }
    return T(ROSE, .5 + (v - .5) * .34 + us * .14 - (y - 300) * .0002);
  });
  // des étoiles brodées sur le tapis, l'ombre douce des façades
  for (let i = 0; i < 5; i++) { const cx = 100 + i * 190, cy = 443, P = []; for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k / 10 * TAU, r = k & 1 ? 13 : 32; P.push([cx + Math.cos(a) * r * 1.25, cy + Math.sin(a) * r * .56]); } poly(t, P, (x, y, o) => mix(o, T(CREME, .98), .5)); }
  for (let i = 0; i < 520; i++) { const x = hacher(i, 0, 224) * W, y = 292 + hacher(i, 1, 224) ** .8 * 306, l = 2 + y / 240; t.rect(x, y, l, l * .6, FETE[i % 6]); t.rect(x, y + l * .6, l, 1, T(ROSE, .12)); }
  for (let i = 0; i < 14; i++) { const x = hacher(i, 2, 224) * W, y = 306 + hacher(i, 3, 224) * 280, c = FETE[i % 5]; for (let k = 0; k < 34; k++) t.rect(x + k, y + Math.sin(k * .45) * 3, 2, 2, Math.cos(k * .45) > 0 ? c : mix(c, N, .3)); }
  // l'estrade sous l'écran : marches, tenture, fleurs
  ombre(t, 480, 268, 190, 14, .4); rectF(t, 322, 236, 316, 28, (x, y, o, u, v) => { const f = (u % 32) / 32, d = Math.sin(f * Math.PI) * 11; if (v < 4) return T(CREME, v < 1 ? 1 : .8); if (v < 6 + d) return T(VIO, v > 3 + d ? .75 : .4 - f * .12 + (v < 7 ? -.1 : 0)); return T(ROSE, .56 + (u % 8 < 1 ? -.2 : 0) - v * .006); });
  // LES PYLÔNES ET LE CADRE
  for (const x of [346, 598]) rectF(t, x, 222, 16, 16, (X, y, o, u) => T(LAQUE, .8 - u * .045));
  piece(t, [[318, 66], [642, 66], [642, 234], [318, 234]], LAQUE, { r: 7, amb: .3, bord: N }); rectF(t, 324, 70, 312, 160, (x, y, o, u, v) => (u < 2 || v < 2 ? T(ORR, .95) : u > 309 || v > 157 ? T(ORR, .3) : u < 4 || v < 4 || u > 307 || v > 155 ? T(ORR, .6) : T(LAQUE, .02)));
  // la couronne de pointes et le parapluie doré, les colonnes d'enceintes
  for (let i = -7; i <= 7; i++) { const h = 30 - Math.abs(i) * 2.4 + (i & 1 ? -8 : 0), x = 480 + i * 21; piece(t, [[x - 7, 67], [x, 67 - h], [x + 7, 67]], i & 1 ? VIO : ORR, { r: 5, amb: .4, bord: N }); }
  piece(t, spline([[450, 68], [456, 44], [480, 34], [504, 44], [510, 68]], 5), LAQUE, { r: 12, bord: N }); parapluie(t, 480, 58, 15, ORR, { manche: false });
  for (const x of [296, 642]) { piece(t, [[x, 92], [x + 22, 92], [x + 22, 236], [x, 236]], LAQUE, { r: 4, amb: .35, bord: N }); for (let k = 0; k < 5; k++) { const y = 106 + k * 28; poly(t, ellipse(x + 11, y, 9, 10), (X, Y) => { const d = Math.hypot((X - x - 11) / 9, (Y - y) / 10); return d > .82 ? T(ORR, .7 - (Y - y) * .03) : d < .3 ? T(LAQUE, .75) : T(LAQUE, .1 + d * .3 + (Y - y) * .015); }, N); } }
  // deux canons à serpentins sur l'estrade
  for (const s of [-1, 1]) { const x = 480 + s * 128; piece(t, [[x - 9, 238], [x + 9, 238], [x + s * 14 + 7, 212], [x + s * 14 - 9, 210]], VIO, { r: 7, amb: .35, bord: N, detail: (X, y) => (y % 8 < 3 ? .2 : 0) }); piece(t, ellipse(x + s * 13, 211, 11, 4), ORR, { r: 3, bord: N }); }
  for (let i = 0; i < 26; i++) { const x = 330 + i * 12; if (Math.abs(Math.abs(x - 480) - 128) < 14) continue; const c = FETE[i % 5]; t.rect(x, 230 + (i & 1) * 2, 5, 5, c); t.rect(x + 1, 231 + (i & 1) * 2, 2, 2, BL); t.rect(x + 1, 235, 2, 3, T(MENTHE, .3)); }
  return t;
}
// ==== L'ÉCRAN ==============================================================================
let VIS = null;
function visage() {
  // Kael, d'après SON dessin validé : grossi trois fois en lissant les diagonales, teinté violet
  const K = KAEL_HD, A = K.base.l, B = K.base.h, G = new Uint32Array(A * B), pal = {}; for (const k in K.pal) pal[k] = hx(K.pal[k]);
  for (const p of K.pieces) { if (/sabre|bras_p/.test(p.nom)) continue; const [x0, y0] = p.boite; p.g.forEach((l, j) => { for (let i = 0; i < l.length; i++) { const c = pal[l[i]]; if (c) G[(y0 + j) * A + x0 + i] = c; } }); }
  const P = (x, y) => G[borne(y, 0, B - 1) * A + borne(x, 0, A - 1)], t = new Toile(EC.l + 16, 168), X0 = 42, Y0 = 92;
  for (let j = 0; j < 56; j++) for (let i = 0; i < 106; i++) {
    const x = X0 + i, y = Y0 + j, e = P(x, y), b = P(x, y - 1), d = P(x - 1, y), f = P(x + 1, y), h = P(x, y + 1), a = P(x - 1, y - 1), c = P(x + 1, y - 1), g = P(x - 1, y + 1), q = P(x + 1, y + 1), o = [e, e, e, e, e, e, e, e, e];
    if (b !== h && d !== f) { if (d === b) o[0] = d; if ((d === b && e !== c) || (b === f && e !== a)) o[1] = b; if (b === f) o[2] = f; if ((d === b && e !== g) || (d === h && e !== a)) o[3] = d; if ((b === f && e !== q) || (h === f && e !== c)) o[5] = f; if (d === h) o[6] = d; if ((d === h && e !== q) || (h === f && e !== g)) o[7] = h; if (h === f) o[8] = f; }
    for (let k = 0; k < 9; k++) if (o[k]) { const s = o[k], v = ((s & 255) * .3 + ((s >> 8) & 255) * .59 + ((s >> 16) & 255) * .11) / 255; t.pt(i * 3 + k % 3, j * 3 + (k / 3 | 0), T(VIO, .1 + v * .84)); }
  }
  return t;
}
const FEL = []; for (let i = 0; i < 15; i++) { let x = 548, y = 122, a = i / 15 * TAU; const L = [[x, y]]; for (let k = 0; k < 9; k++) { a += (hacher(i, k, 231) - .5) * .7; const r = 9 + hacher(i, k, 232) * 20; x += Math.cos(a) * r; y += Math.sin(a) * r; L.push([x, y]); } FEL.push(L); }
const danse = (x, y) => x >= EC.x && x < EC.x + EC.l && y >= EC.y && y < EC.y + EC.h;
function felures(t) { for (const L of FEL) for (let k = 1; k < L.length; k++) { if (!danse(...L[k - 1]) || !danse(...L[k])) break; trait(t, ...L[k - 1], ...L[k], hx('#e8dcff')); trait(t, L[k - 1][0] + 1, L[k - 1][1] + 1, L[k][0] + 1, L[k][1] + 1, N); if (k > 1 && k < 6) trait(t, ...L[k], L[k][0] + 8, L[k][1] + 9, hx('#9a86b8')); } }
let RAY = null, ETEINT = null;
function preparerEcran() {
  VIS = visage();
  RAY = new Int16Array(EC.l * EC.h * 2); for (let y = 0; y < EC.h; y++) for (let x = 0; x < EC.l; x++) { const i = (y * EC.l + x) * 2; RAY[i] = (Math.atan2(y - 66, x - 74) + 4) * 6 / Math.PI * 1024; RAY[i + 1] = Math.hypot(x - 74, y - 66) / 260 * 100; }
  ETEINT = objet(EC.l, EC.h, t => { rectF(t, 0, 0, EC.l, EC.h, (x, y) => T(LAQUE, .1 + ((x + y * 1.2) % 190 < 46 ? .1 : 0) + ((x + y * 1.2) % 190 > 58 && (x + y * 1.2) % 190 < 66 ? .07 : 0) + (y < 3 ? -.06 : 0))); });
}
function ecran(t, s) {
  const { x: X, y: Y, l, h } = EC, px = t.px, e = ETAT.ecran;
  if (e === 'off') { blit(t, ETEINT, X, Y); felures(t); if (hacher(Math.floor(s * 9), 1, 233) > .86) for (let k = 0; k < 3; k++) t.rect(X + 20 + hacher(k, Math.floor(s * 9), 234) * 240, Y + 10 + hacher(k, Math.floor(s * 9), 235) * 126, 40, 1, T(VIO, .6)); gerbe(t, 548, 122, s, 5, { per: 2.4, c: [0xffffffff, hx('#e0b4ff'), VIOL] }); return; }
  const pub = e !== 'kael', bar = (s * 46) % (h + 60) - 30, sac = !pub && hacher(Math.floor(s * 7), 0, 236) > .9 ? 4 : 0;
  const rot = (s * 358) | 0;
  for (let y = 0; y < h; y++) {
    let i = (Y + y) * W + X, q = y * l * 2; const base = .13 + ((y & 3) === 3 ? -.05 : 0) + (Math.abs(y - bar) < 12 ? .05 : 0);
    for (let k = 0; k < 24; k++) LUTE[k] = T(VIO, base + (k % 12) * (pub ? .01 : -.01) + (k > 11 ? (pub ? .1 : .06) : 0));
    for (let x = 0; x < l; x++, i++, q += 2) { const d = RAY[q + 1] / 10 | 0; px[i] = LUTE[(d > 11 ? 11 : d) + ((pub ? (RAY[q] + rot & 1023) < 512 : (x * 7 + y * 3) % 90 < 2) ? 12 : 0)]; }
  }
  if (pub) {
    parapluie(t, X + 72, Y + 74 + Math.round(Math.sin(s * 2) * 2), 50, VIO); const c = [BL, T(VIO, .82)];
    texte(t, 'UN SEUL', X + 138, Y + 26, c[0], 5, T(VIO, .02)); texte(t, 'MONDE', X + 138, Y + 62, Math.floor(s * 2) & 1 ? c[0] : hx('#ffd45a'), 7, T(VIO, .02));
    texte(t, 'SANS FRONTIERE. SANS FIN.', X + 139, Y + 106, c[1], 1 + .5 | 0, 0);
    const S = 'GLOIRE A KAEL · UN SEUL MONDE · SOURIEZ, IL VOUS REGARDE · ', L = largeurTexte(S, 2), d = Math.floor(s * 44) % L; t.rect(X, Y + 128, l, 22, T(VIO, .03)); t.rect(X, Y + 128, l, 1, T(VIO, .7));
    const z = TICK || (TICK = objet(L, 10, o => texte(o, S, 0, 0, hx('#ffd45a'), 2))); for (let y = 0; y < 10; y++) for (let x = 0; x < l; x++) { const v = z.px[y * L + (x + d) % L]; if (v) px[(Y + 134 + y) * W + X + x] = v; }
  } else {
    const dx = Math.round(Math.sin(s * .5) * 3) - 8 + sac, dy = Math.round(Math.sin(s * .8) * 1.5) - 4;
    for (let y = 0; y < h; y++) { const v = y - dy, dec = sac && y % 40 < 14 ? 9 : 0; if (v < 0 || v >= VIS.h) continue; for (let x = 0; x < l; x++) { const u = x - dx + dec; if (u < 0 || u >= VIS.l) continue; const c = VIS.px[v * VIS.l + u]; if (c) px[(Y + y) * W + X + x] = (y & 3) === 3 ? mix(c, T(VIO, .1), .3) : Math.abs(y - bar) < 12 ? mix(c, BL, .12) : c; } }
    // ses yeux, seule chose qui bouge : ils brillent
    const kx = X + dx, ky = Y + dy, w = .6 + .4 * Math.sin(s * 1.7); for (const [a, b] of YEUX) halo(t, kx + a, ky + b, 9, hx('#e2b4ff'), w * .7);
    t.rect(X + 8, Y + 8, 7, 7, Math.floor(s * 1.5) & 1 ? hx('#ff4a6a') : T(VIO, .3)); texte(t, 'EN DIRECT', X + 20, Y + 7, BL, 2, T(VIO, .02));
  }
  if (ETAT.fissure >= .99) felures(t);
}
const LUTE = new Uint32Array(24); let TICK = null; const YEUX = [[137, 77], [161, 77]];
// ==== LA FOULE RECOUSUE ======================================================================
const PEAU = ['#ffe0c4', '#e0a87c', '#9a6444', '#8ed08a', '#f4f0f8', '#8ab4e8', '#ffd45a', '#c4b4c8'].map(c => rampe([mix(hx(c), hx('#4a1a4a'), .6), hx(c), mix(hx(c), BL, .5)], 10));
const HAB = ['#ff8ab0', '#6fd0b8', '#ffcf5a', '#8a9cf0', '#d08af0', '#ff9a6a', '#fff0dc', '#5ab0d8'].map(c => rampe([mix(hx(c), hx('#3a1a4a'), .62), hx(c), mix(hx(c), BL, .45)], 10));
const CHEV = ['#5a2e1e', '#f0c050', '#2a1c34', '#d05a3a', '#e8e4f4', '#6a3ab0'].map(c => rampe([mix(hx(c), N, .55), hx(c), mix(hx(c), BL, .3)], 8));
function corps(k) { // un habitant entier, de face, coupé aux cuisses (48 × 84)
  return objet(50, 88, t => {
    const P = PEAU[k % 8], V = HAB[(k * 3 + 1) % 8], C = CHEV[(k * 5) % 6], o = { bord: N, amb: .4 };
    if (k === 4) for (const s of [-1, 1]) { piece(t, ruban([[25 + s * 7, 24, 5], [25 + s * 10, 10, 5], [25 + s * 13, 0, 3]], 5), P, { ...o, r: 5 }); }
    piece(t, spline([[11, 88], [8, 60], [14, 48], [25, 46], [36, 48], [42, 60], [39, 88]], 6), V, { ...o, r: 13, detail: (x, y) => (k % 3 === 0 && y % 8 < 3 && y > 52 ? .22 : k % 3 === 1 && (x + y) % 11 === 0 ? .2 : 0) });
    t.rect(24, 52, 2, 36, T(V, .15)); for (let y = 56; y < 88; y += 9) t.rect(27, y, 2, 2, T(ORR, .8));
    piece(t, spline([[13, 30], [15, 18], [25, 13], [35, 18], [37, 30], [33, 42], [25, 47], [17, 42]], 6), P, { ...o, r: 14 });
    // les yeux ronds, les joues, le même sourire pour tous
    for (const s of [-1, 1]) { t.rect(25 + s * 6 - 2, 27, 4, 6, N); t.rect(25 + s * 6 - 1, 27, 2, 2, BL); t.rect(25 + s * 9 - 2, 35, 4, 2, mix(T(P, .6), hx('#ff6a8a'), .5)); } for (let x = -7; x <= 7; x++) { const y = 37 + Math.round((1 - (x / 7) ** 2) * 4); t.rect(25 + x, 37, 1, y - 36, Math.abs(x) < 6 ? BL : N); t.pt(25 + x, y + 1, N); t.pt(25 + x, 36, N); }
    if (k === 0 || k === 6) piece(t, spline([[12, 30], [11, 16], [20, 7], [32, 8], [39, 17], [38, 30], [34, 20], [22, 19]], 5), C, { ...o, r: 6 });
    else if (k === 1) { piece(t, [[11, 20], [39, 20], [36, 12], [32, 4], [18, 4], [14, 12]], HAB[6], { ...o, r: 6 }); t.rect(12, 16, 26, 4, T(VIO, .5)); }   // canotier
    else if (k === 2) { piece(t, spline([[10, 20], [14, 6], [25, 1], [36, 6], [40, 20]], 5), rampe(['#7a5a10', '#ffd45a', '#fff4b0'], 8), { ...o, r: 9 }); poly(t, ellipse(25, 11, 4, 4), BL, N); }     // casque de mineur
    else if (k === 3) for (const s of [-1, 1]) { piece(t, ellipse(25 + s * 9, 15, 6, 6), P, { ...o, r: 6 }); t.rect(25 + s * 9 - 1, 14, 3, 3, N); }          // grenouille
    else if (k === 5) { for (const s of [-1, 1]) piece(t, ruban([[25 + s * 10, 20, 4], [25 + s * 17, 13, 3], [25 + s * 16, 3, 1]], 5), CREME, { ...o, r: 3 }); piece(t, spline([[13, 24], [16, 12], [25, 8], [34, 12], [37, 24], [25, 18]], 5), C, { ...o, r: 5 }); }
    else if (k === 7) { piece(t, [[12, 26], [12, 12], [38, 12], [38, 26], [34, 20], [16, 20]], GRIS, { ...o, r: 4 }); trait(t, 25, 12, 25, 2, N, 2); t.rect(23, 0, 5, 5, hx('#ff5a7a')); }
  });
}
function recousu(a, b) { // la moitié gauche de l'un, la droite de l'autre, une couture violette
  const A = corps(a), B = corps(b); return objet(50, 88, t => { for (let y = 0; y < 88; y++) for (let x = 0; x < 50; x++) t.px[y * 50 + x] = (x < 25 ? A : B).px[y * 50 + x]; for (let y = 6; y < 88; y++) if (t.lire(24, y) || t.lire(25, y)) { t.pt(25, y, T(VIO, .3)); if (y % 5 < 2) t.rect(22, y, 6, 1, T(VIO, .74)); } });
}
let GENS = null, DRAP = null, BALLON = null, SOLEIL = null, ZEP = null, BARR = null;
const FOULE = []; for (let r = 0; r < 2; r++) for (let i = 0; i < 9; i++) for (const c of [0, 1]) { const x = (c ? 650 : -14) + i * 36 + r * 17 + (hacher(i, r + c * 2, 241) - .5) * 9; if (!c && x > 292) continue; FOULE.push({ x, y: (r ? 296 : 272) + (hacher(i, r, 242) * 6 | 0), k: (i * 5 + r * 3 + c * 7) % 12, h: hacher(i, r + c * 2, 243), r, d: (i + r + c) % 3 !== 1 }); }
FOULE.sort((a, b) => a.r - b.r);
function preparerGens() {
  GENS = [[0, 3], [4, 1], [2, 5], [6, 7], [3, 4], [1, 2], [5, 0], [7, 6], [0, 5], [4, 2], [1, 7], [3, 6]].map(([a, b]) => recousu(a, b));
  DRAP = [VIO, ROSE, MENTHE].map((R, i) => objet(30, 20, t => { rectF(t, 0, 0, 30, 20, (x, y) => T(R, (i ? .5 : .45) + Math.sin(x * .5) * .1 + (y < 2 ? .2 : 0))); parapluie(t, 15, 12, 8, i ? VIO : ORR, { oeil: false, manche: false }); t.rect(14, 12, 2, 5, T(i ? VIO : ORR, .7)); }));
  BALLON = FETE.slice(0, 5).map(c => objet(26, 34, t => { piece(t, spline([[13, 29], [3, 17], [4, 7], [13, 1], [22, 7], [23, 17]], 6), rampe([mix(c, hx('#5a1a6a'), .55), c, mix(c, BL, .7)], 12), { r: 13, amb: .3, bord: mix(c, N, .7) }); t.rect(7, 7, 3, 5, BL); t.rect(11, 30, 5, 3, mix(c, N, .5)); }));
  SOLEIL = objet(92, 92, t => { for (let k = 0; k < 14; k++) { const a = k / 14 * TAU; poly(t, [[46 + Math.cos(a - .16) * 28, 46 + Math.sin(a - .16) * 28], [46 + Math.cos(a) * (k & 1 ? 45 : 38), 46 + Math.sin(a) * (k & 1 ? 45 : 38)], [46 + Math.cos(a + .16) * 28, 46 + Math.sin(a + .16) * 28]], T(ORR, k & 1 ? .8 : .62), T(ORR, .15)); } piece(t, ellipse(46, 46, 27, 27), ORR, { r: 12, amb: .55, bord: T(ORR, .1) }); for (const s of [-1, 1]) { t.rect(46 + s * 9 - 2, 38, 4, 7, N); t.rect(46 + s * 9 - 1, 38, 2, 2, BL); } for (let x = -12; x <= 12; x++) t.rect(46 + x, 52 + Math.round((1 - (x / 12) ** 2) * 7), 1, 2, N); });
  ZEP = objet(168, 64, t => { piece(t, [[8, 10], [34, 20], [34, 36], [8, 48], [2, 40], [14, 29], [2, 18]], MENTHE, { r: 5, amb: .4, bord: N }); piece(t, spline([[20, 29], [44, 10], [90, 4], [138, 10], [164, 28], [138, 46], [90, 52], [44, 47]], 8), ROSE, { r: 24, amb: .34, bord: N, detail: (x, y) => (Math.abs((y - 28) / 24) > .3 && x % 24 < 1 ? -.12 : 0) }); texteC(t, 'SOURIEZ', 94, 21, T(VIO, .32), 3, BL); piece(t, [[72, 52], [112, 52], [106, 62], [78, 62]], CREME, { r: 4, bord: N }); for (let i = 0; i < 4; i++) t.rect(80 + i * 8, 54, 4, 4, T(CIELR, .4)); });
  BARR = objet(330, 50, t => { for (const [y, h] of [[6, 5], [36, 4]]) rectF(t, 0, y, 330, h, (x, Y, o, u, v) => T(CREME, v < 1 ? 1 : v < h - 1 ? .7 : .2)); for (let x = 5; x < 330; x += 11) rectF(t, x, 11, 3, 25, (X, y, o, u) => T(CREME, .95 - u * .25)); for (let x = 0; x < 330; x += 66) { rectF(t, x, 0, 6, 50, (X, y, o, u) => T(ROSE, .9 - u * .11)); poly(t, ellipse(x + 3, 3, 5, 4), T(ORR, .75), N); } cerner(t, mix(T(ROSE, 0), N, .5));
    // la tenture violette tendue sur la barrière, avec la devise
    rectF(t, 84, 12, 100, 24, (x, y, o, u, v) => v > 18 + Math.abs(((u % 20) - 10)) * .5 ? 0 : T(VIO, .32 + Math.sin(u * .32) * .05 + (v < 2 ? .3 : 0))); texteC(t, 'MERCI KAEL', 134, 17, hx('#ffe8a0'), 2, T(VIO, .05)); });
}

let GV = [], BV = null, BAV = null;
let RUI = null, AVA = null, AVB = null, FOND = null, CIELM = null, cle = '';
const PO = [];                                       // les nuages de poussière
function composer(t, sans) { // les ruines, ce qui tient encore debout, le devant
  t.copier(RUI); const v = ETAT.fissure >= .5; let nc = 0; for (const p of PAN) if (p.st === 'debout' && !(sans && sans(p))) { blit(t, p.s, p.x, p.yb - p.s.h, false, v ? hx('#3a1a5a') : 0, v ? .3 : 0); if (p.ciel) nc++; else if (nc >= 0) { if (nc && CIELM && !sans) masquer(t); nc = -1; } }
  blit(t, v ? AVB : AVA, 0, 0);
  if (!sans) for (let i = 0; i < CIELM.length; i++) if (CIELM[i] && t.px[i] !== CIELP[i]) CIELM[i] = 0;
}
let CIELP = null; function masquer(t) { CIELP = t.px.slice(0, W * 236); CIELM.fill(1); }
function eclairerPanneaux() { /* les panneaux sont peints déjà éclairés : la lumière de studio est plate */ }
function etats(s) {
  let bouge = false;
  for (const p of PAN) {
    if (ETAT.fissure < p.seuil) { p.st = 'debout'; continue; }
    if (p.st === 'debout') { p.st = 'tombe'; p.t0 = s + p.r; }
    if (p.st === 'tombe') { if (s < p.t0 - 3 || s > p.t0 + 1.05) { p.st = 'parti'; if (s < p.t0 + 3 && s > p.t0) PO.push({ x: p.x + p.s.l / 2, t0: s, l: p.s.l }); } else bouge = true; }
  }
  return bouge;
}
export function creer() {
  bruitF();
  if (!RUI) {
    RUI = ruines(); eclairer(RUI, [1.3, 1.24, 1.3], [{ x: 480, y: 40, rx: 620, ry: 160, c: [.4, .2, .5], k: .5 }]);
    AVA = devant(); AVB = devant();
    // au sol, une fois le décor tombé : des morceaux de façade, des lés de ciel, des étais cassés
    [[60, 326, 58, CIELR], [150, 312, 40, ROSE], [250, 330, 46, MENTHE], [330, 306, 30, CREME], [640, 310, 34, CREME], [716, 328, 56, ROSE], [812, 314, 44, CIELR], [902, 334, 50, LILAS], [28, 562, 56, ROSE], [926, 560, 48, MENTHE], [104, 584, 34, CIELR]].forEach(([x, y, l, R], i) => { const P = []; for (let k = 0; k < 7; k++) { const a = k / 7 * TAU, r = .55 + hacher(i, k, 261) * .5; P.push([x + Math.cos(a) * l * r, y + Math.sin(a) * l * .3 * r]); } ombre(AVB, x + 4, y + 5, l * 1.05, l * .34, .6); poly(AVB, P.map(([a, b]) => [a + 1, b + 4]), (a, b) => T(KRAFT, .3 + ((a >> 1) & 1) * .25), N); poly(AVB, P, (a, b, o) => T(R, .62 + (((a * .7 + b) | 0) % 23 < 2 ? -.3 : 0) + (b < y ? .12 : 0)), N); });
    for (const [x, y, a] of [[196, 320, .2], [770, 318, -.3], [40, 306, .1], [870, 304, .15]]) { trait(AVB, x, y + 3, x + 64, y + 3 + a * 60, N, 5); trait(AVB, x, y, x + 64, y + a * 60, T(BOIS, .7), 4); trait(AVB, x, y - 1, x + 64, y - 1 + a * 60, T(BOIS, 1)); } eclairer(AVA, [.9, .88, .92], [{ x: 200, y: 330, rx: 420, ry: 240, c: [.16, .13, .05], k: 1 }, { x: 480, y: 290, rx: 260, ry: 60, c: [.08, -.02, .12], k: 1 }], { n: 60, grain: 0 });
    eclairer(AVB, [.52, .42, .66], [{ x: 480, y: 330, rx: 330, ry: 130, c: [.22, .1, .3], k: 1 }, { x: 120, y: 420, rx: 300, ry: 200, c: [.14, .12, .1], k: 1 }], { n: 40, grain: 0 });
    monter(); PAN.forEach((p, i) => { p.st = 'debout'; p.r = (i * 7 % 5) * .28; }); preparerGens(); preparerEcran(); const V = hx('#4a2470'); GV = [GENS, GENS.map(g => voiler(g, hx('#c88ab8'), .3)), GENS.map(g => voiler(g, V, .4))]; BV = BALLON.map(g => voiler(g, V, .35)); BAV = voiler(BARR, V, .45); CIELM = new Uint8Array(W * 236); FOND = new Toile(W, H); eclairerPanneaux();
  }
  const t = new Toile(W, H); cle = '';
  return { image(s) {
    const bouge = etats(s), k2 = PAN.map(p => p.st[0]).join('') + (ETAT.fissure >= .5);
    if (k2 !== cle) { cle = k2; composer(FOND); }
    const vio = ETAT.fissure >= .5, chute = p => p.st === 'tombe';
    if (bouge) { // les panneaux en train de tomber, entre les ruines et le devant
      t.copier(RUI); for (const p of PAN) { if (p.st === 'parti') continue; const a = p.st === 'tombe' ? borne((s - p.t0) / 1, 0, 1) : 0; if (p.ciel) { const m = Math.sin(s * 30) * (a > 0 && a < .2 ? 2 : 0); blit(t, p.s, p.x + m, a * a * 290, false, hx('#3a1a5a'), vio ? .3 : 0); } else if (!a) blit(t, p.s, p.x, p.yb - p.s.h, false, hx('#3a1a5a'), vio ? .3 : 0); else blitH(t, p.s, p.x, p.yb + a * 10, Math.cos(a * a * Math.PI / 2), 1 + a * a * .12); }
      blit(t, vio ? AVB : AVA, 0, 0);
    } else t.copier(FOND);
    void chute;
    // le dirigeable et le soleil de carton : seulement devant le ciel de toile
    const surCiel = (sp, x, y) => { x = Math.round(x); y = Math.round(y); for (let j = 0; j < sp.h; j++) { const Y = y + j; if (Y < 0 || Y >= 236) continue; for (let i = 0; i < sp.l; i++) { const X = x + i, c = sp.px[j * sp.l + i]; if (c && X >= 0 && X < W && CIELM[Y * W + X]) t.px[Y * W + X] = c; } } };
    if (!bouge && PAN[1].st === 'debout') { const a = Math.sin(s * .9) * 5; for (const d of [-20, 20]) for (let y = 0; y < 22; y++) if (CIELM[y * W + 262 + d]) t.pt(262 + d + a * y / 22, y, T(KRAFT, .3)); surCiel(SOLEIL, 216 + a, 8 + Math.abs(a) * .3); }
    if (!bouge && ETAT.fissure < 1) surCiel(ZEP, ((s * 15 + 700) % 1200) - 180, 6 + Math.sin(s * .8) * 3);
    if (vio) { const f = hacher(Math.floor(s * 3), 7, 251) > .93 ? 1 : 0; if (f) for (let i = 0; i < W * 236; i += 1) if (!CIELM[i] && t.px[i] === RUI.px[i]) t.px[i] = mix(t.px[i], VIOL, .3); brume(t, 0, 170, W, 262, hx('#6a3a8a'), s, { vx: 10, k: .34, seuil: .44 }); }
    ecran(t, s);
    // la lueur de l'écran sur l'estrade, les spots de la couronne
    for (let i = 0; i < 10; i++) { const x = 340 + i * 31, on = (Math.floor(s * 6) + i) % 3 === 0 && ETAT.ecran !== 'off'; t.rect(x, 230, 4, 3, on ? BL : T(ORR, .4)); if (on) halo(t, x + 2, 231, 9, hx('#ffe08a'), .6); }
    // les guirlandes de fanions
    for (const [a, b, c, d, cr, g] of [[-6, 44, 318, 74, 34, 0], [642, 74, 970, 40, 36, 1], [120, 96, 318, 128, 20, 2], [642, 128, 850, 92, 22, 3]]) { if (vio && g !== 1 && g !== 2) continue; const w = cr + Math.sin(s * 1.4 + g) * 3; cable(t, a, b, c, d, w, [T(CREME, .3)], 1); const n = 15; for (let i = 1; i < n; i++) { const [x, y] = pointCable(a, b, c, d, w, i / n), q = Math.sin(s * 4 + i * .8 + g) * 2.4, co = FETE[(i + g) % 5]; for (let v = 0; v < 13; v++) { const l = 6 * (1 - v / 13); t.rect(x - l + q * v / 13, y + v, l * 2 + 1, 1, v < 2 ? mix(co, BL, .4) : v > 9 ? mix(co, N, .2) : co); } } }
    // LA FOULE : elle saute en mesure, elle agite ses drapeaux ; rien ne l'arrête
    const fou = (p) => { const b = Math.abs(Math.sin(s * 4.2 + (p.h > .5 ? 0 : 1.57) + p.h * .5)), y = p.y - Math.round(b * 7), x = Math.round(p.x); if (x < -44 || x > W) return; blit(t, GV[vio ? 2 : p.r ? 0 : 1][p.k], x, y - 88);
      const a = Math.sin(s * 5 + p.h * 9) * .5, hx0 = x + (p.h > .5 ? 41 : 9), sg = p.h > .5 ? 1 : -1, mx = hx0 + sg * 5 + a * 6, my = y - 58; trait(t, hx0, y - 34, mx, my, N, 7); trait(t, hx0, y - 34, mx, my, T(HAB[(p.k * 3) % 8], vio ? .3 : .55), 5); t.rect(mx - 3, my - 4, 7, 6, T(PEAU[p.k % 5], vio ? .3 : .6));
      if (p.d) { const tx = mx + a * 16, ty = my - 38; trait(t, mx, my, tx, ty, T(BOIS, .9), 2); const D = DRAP[p.k % 3]; for (let k = 0; k < 30; k++) { const o = Math.round(Math.sin(s * 9 + k * .3 + p.h * 9) * 2.4 * k / 30), sh = Math.cos(s * 9 + k * .3 + p.h * 9); for (let q = 0; q < 20; q++) { const c = D.px[q * 30 + k]; t.pt(tx + k * 1, ty + q + o, vio ? mix(c, hx('#2a1040'), .4) : sh > .4 ? mix(c, N, .2) : c); } } } };
    let av = 0; for (const p of FOULE) { if (p.r && !av) av = 1; fou(p); }
    blit(t, vio ? BAV : BARR, -8, 252); blit(t, vio ? BAV : BARR, 644, 252);
    // les ballons : attachés aux barrières, et ceux qui s'échappent
    for (let i = 0; i < 9; i++) { const bx = [22, 34, 46, 300, 312, 660, 672, 930, 944][i], w = Math.sin(s * 1.1 + i) * 6, y = 150 + (i * 37 % 40) + Math.sin(s * 1.6 + i * 2) * 3; cable(t, bx, 256, bx + w + (i % 3 - 1) * 12, y + 32, 3, [T(LILAS, .3)], 1); blit(t, (vio ? BV : BALLON)[i % 5], bx + w + (i % 3 - 1) * 12 - 13, y); }
    for (let i = 0; i < 6; i++) { const per = 13 + i * 2, p = (s / per + hacher(i, 0, 252)) % 1, x = 60 + hacher(i, 1, 252) * 840 + Math.sin(p * 9) * 18, y = 280 - p * 340; blit(t, BALLON[(i + 2) % 5], x, y, i & 1); for (let k = 0; k < 18; k++) t.pt(x + 13 + Math.sin(k * .4 + s * 3) * 2, y + 33 + k, T(LILAS, .4)); }
    // les canons à serpentins
    for (const c of [-1, 1]) { const a = s / 3.4 + (c > 0 ? .5 : 0), p = (a % 1) * 3.4, n = Math.floor(a); if (p < 1.7) for (let i = 0; i < 34; i++) { const an = -1.57 + c * .5 + (hacher(i, n, 253) - .5) * .9, v = 130 + hacher(i, n, 254) * 170, q = 1 - Math.exp(-p * 2.6), x = 480 + c * 142 + Math.cos(an) * v * q, y = 208 + Math.sin(an) * v * q + p * p * 34; if (danse(x, y) && ETAT.ecran === 'kael') continue; t.rect(x, y, 3, (Math.sin(p * 14 + i) + 1.4) * 1.6, FETE[i % 6]); } if (p < .16) halo(t, 480 + c * 142, 208, 18, BL, .8); }
    // LES CONFETTIS : ils tombent sans fin
    for (let i = 0; i < 170; i++) { const v = 26 + hacher(i, 0, 255) * 34, y = (hacher(i, 1, 255) * 640 + s * v) % 640 - 20, x = (hacher(i, 2, 255) * W + Math.sin(s * 1.3 + i) * 16 + W) % W, g = 2 + (i % 3), a = Math.abs(Math.sin(s * (3 + i % 4) + i)); if (danse(x, y) && i % 3) continue; const c = FETE[i % 6]; t.rect(x, y, g, Math.max(1, g * a * 1.2), a < .35 ? mix(c, N, .25) : c); }
    // la poussière des panneaux tombés
    for (let i = PO.length - 1; i >= 0; i--) { const p = PO[i], a = (s - p.t0) / 2.2; if (a > 1 || a < 0) { PO.splice(i, 1); continue; } panache(t, { x: p.x, y: 292, h: 60 + a * 90, l0: p.l * .5, l1: p.l * (.5 + a * .4), vent: 0, R: POUS, vit: 40, g: i, dens: 1.25 - a * .75, opa: .7 * (1 - a * .6) }, s); }
    return t;
  } };
}
const POUS = rampe(['#8a6a86', '#c4a2b0', '#ecd0cc', '#fff2ea'], 7);
void gresille; void lueur;
