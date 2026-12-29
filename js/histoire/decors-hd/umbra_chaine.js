// ---------------------------------------------------------------------------
// LA CHAÎNE — chapitre 10, salle 3 (1920 de large, sabotage). À gauche du
// tapis, des gens différents ; à droite des presses, des gens pareils. Au
// bout, le bureau des archives.
//
// LUMIÈRE (déclarée d'abord) : des lampes d'atelier ambre, basses, en cônes,
// et la grande bouche de ventilation qui hache un contre-jour jaune ; le reste
// est vert pétrole. Aux ARCHIVES (x > 1480), une seule lampe chaude.
//
// MATIÈRES : tôle ondulée vert pétrole, brique suiffée, acier gras, rouille,
// caoutchouc du tapis, fonte des engrenages, jaune et noir ; puis chêne ciré,
// cuir, papier et cartons violets des dossiers, parquet, tapis.
//
// CE QUI BOUGE : le tapis et ses capsules (le dormeur change en passant sous
// la presse), les presses calées sur les capsules, leur vapeur, leurs
// étincelles, trois engrenages, le ventilateur et ses rais de lumière, les
// uniformes pendus au convoyeur du haut, les gyrophares, le contremaître dans
// sa cabine, les câbles, les gouttes d'huile, le compteur ; aux archives : la
// lampe qui se balance, la poussière, le dossier doré, la pendule, une feuille.
//
// Plan : machines du jeu en x = 430, 800, 1170 (pieds à y = 448).
// ---------------------------------------------------------------------------
import { Toile, H, SOL, TAU, fbm, hacher, borne, hx, mix, plus, rampe, T, rectF, poly, trait, cable, spline, ruban, ellipse, piece, vBlocs, vPlanches, vTole, eclairer, lueur, ombre, halo, gresille, objet, cerner, voiler, blit, panache, bruitF, gerbe, brume, parapluie, texte, texteC, barreau, dormeur, reflet } from './umbra_kit.js';

export const LARGEUR = 1920;
export const BORNES = [50, 310, 1870, 588];
export const SORTIE = [1830, 300, 1920, 588], OBSTACLES = [], ETAT = {};
const L = LARGEUR, N = hx('#060a0c'), BL = hx('#ffffff'), AR = 1480;
const PET = rampe(['#050d10', '#0c2226', '#17403f', '#2a6460', '#4f9288', '#92ccb8'], 20), ACI = rampe(['#0a0e12', '#1c262c', '#36464c', '#5c7074', '#92a6a4', '#dce8dc'], 18), ROU = rampe(['#180a08', '#3c1810', '#6e2e16', '#a8501e', '#dc8a3c'], 14);
const BRI = rampe(['#120a0c', '#2a1618', '#4c2826', '#743e34', '#9c6048'], 14), JAU = rampe(['#3a2406', '#8a5a0c', '#e0a01c', '#ffd85a', '#fff6c4'], 12), VIO = rampe(['#12041f', '#30104e', '#5e2496', '#9a4ad8', '#d49cff', '#f8ecff'], 18), CORPS = rampe(['#0c0320', '#240a46', '#4a1a7c', '#8240bc', '#c890f4'], 12);
const CHE = rampe(['#160a08', '#341a10', '#5e341a', '#8e5628', '#c08444', '#ecc080'], 18), PAP = rampe(['#6a5038', '#b09068', '#e4cc9c', '#fff6dc'], 10), CUIR = rampe(['#120a10', '#2e1622', '#5a2a38', '#8a4a50'], 10), ROUGE = rampe(['#2a0608', '#8a1418', '#ff3a30', '#ffb090'], 8);
const AMBRE = hx('#ffb040'), VIOL = hx('#a04cff');
const PAS = 185, VIT = 46, PRES = [620, 990], TAP = 206, LAMPES = [232, 508, 690, 1122];

function mur(t) {
  rectF(t, 0, 0, L, SOL, (x, y) => {
    if (x >= AR) return y > 226 ? T(CHE, y < 229 ? .8 : y > 246 ? .1 : .36) : T(CHE, .34 + ((x - AR) % 46 < 2 ? -.2 : (x - AR) % 46 < 4 ? .16 : 0) + (fbm(x * .12, y * .012, 3, 401) - .5) * .3 + (y < 24 ? .12 : 0));
    if (y > 172) return T(BRI, vBlocs(x, y, 19, 8, 402));
    const o = Math.sin(x * TAU / 14) * .16; let v = .36 + o + (fbm(x * .02, y * .008, 3, 403) - .5) * .34; if (y % 86 < 2) v -= .22; else if (y % 86 < 4) v += .14; if (x % 185 < 2) v -= .2;
    const r = fbm(x * .03, y * .012, 3, 404); return r > .62 ? T(ROU, .3 + o + (r - .62) * 1.5) : T(PET, v);
  });
  // poutre maîtresse, à croisillons
  for (const [y, h] of [[10, 9], [44, 7]]) rectF(t, 0, y, AR, h, (x, Y, o, u, v) => T(ACI, v < 2 ? .7 : v > h - 3 ? .12 : .4 + (x % 24 === 6 && v === 4 ? .3 : 0))); for (let x = 0; x < AR; x += 34) { trait(t, x, 19, x + 17, 44, T(ACI, .32), 3); trait(t, x + 17, 44, x + 34, 19, T(ACI, .24), 3); }
}
const DENTS = 14;
function engrenage(r, R, trous) { // huit images pour avancer d'une dent
  return Array.from({ length: 8 }, (_, k) => objet(2 * r + 6, 2 * r + 6, t => { const c = r + 3, P = [], D = Math.round(DENTS * r / 40); for (let i = 0; i < D; i++) { const a = (i + k / 8) / D * TAU, w = TAU / D; for (const [q, m] of [[-.28, .85], [-.17, 1], [.17, 1], [.28, .85]]) P.push([c + Math.cos(a + q * w) * r * m, c + Math.sin(a + q * w) * r * m]); } piece(t, P, R, { r: 5, amb: .3, bord: N, detail: (x, y) => { const d = Math.hypot(x - c, y - c) / r; return d > .7 && d < .74 ? -.2 : d < .28 && d > .24 ? .2 : (fbm(x * .1, y * .1, 2, 405) - .5) * .16; } }); for (let i = 0; i < trous; i++) { const a = (i / trous + k / 8 / D) * TAU; poly(t, ellipse(c + Math.cos(a) * r * .48, c + Math.sin(a) * r * .48, r * .15, r * .15), T(R, .02), T(R, .1)); } poly(t, ellipse(c, c, r * .16, r * .16), T(ACI, .75), N); poly(t, ellipse(c, c, r * .07, r * .07), N); }));
}
function machines(t) {
  // la bouche de ventilation (cadre), la cabine du contremaître
  poly(t, ellipse(424, 112, 62, 62, 60), T(ACI, .5), N); poly(t, ellipse(424, 112, 55, 55, 60), T(ACI, .16), N); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; t.rect(424 + Math.cos(a) * 58 - 1, 112 + Math.sin(a) * 58 - 1, 3, 3, T(ACI, .9)); }
  piece(t, [[1150, 58], [1454, 58], [1446, 172], [1158, 172]], PET, { r: 6, amb: .36, bord: N, detail: (x, y) => vTole(x, y, 48, 38, 406) * .6 - .3 });
  rectF(t, 1168, 70, 268, 66, (x, y, o, u, v) => (u < 3 || v < 3 || u > 264 || v > 62 || u % 66 < 3 ? T(ACI, u % 66 < 1 || v < 1 ? .9 : .4) : T(JAU, .4 - v * .002 + (fbm(x * .03, y * .05, 2, 407) - .5) * .16 + (v > 50 ? -.24 : 0) + (v < 12 ? .16 : 0))));
  texteC(t, 'CONTROLE', 1302, 148, T(JAU, .8), 3, N); for (const [x, s] of [[1172, -1], [1432, 1]]) trait(t, x, 172, x + s * 14, 204, T(ACI, .3), 5);
  // compteur de la chaîne, slogan peint
  rectF(t, 706, 60, 196, 44, (x, y, o, u, v) => (u < 3 || v < 3 || u > 192 || v > 40 ? T(ACI, v < 2 ? .8 : .35) : T(ROUGE, .03)));
  // LE TAPIS : châssis, rouleaux, pieds ; le caoutchouc défile à l'image
  rectF(t, 0, TAP, AR - 8, 26, (x, y, o, u, v) => (v < 6 ? N : v < 8 ? T(ACI, .85) : v > 22 ? T(ACI, .1) : T(ACI, .42 - (v - 8) * .012 + (x % 92 < 2 ? -.2 : x % 92 < 4 ? .2 : 0)))); for (let x = 20; x < AR - 20; x += 46) { poly(t, ellipse(x, TAP + 15, 5, 5, 16), T(ACI, .7), N); t.rect(x - 1, TAP + 14, 3, 3, N); }
  for (let x = 40; x < AR - 40; x += 92) { rectF(t, x, TAP + 26, 12, 24, (X, y, o, u) => T(ACI, .5 - u * .035)); trait(t, x + 12, TAP + 46, x + 40, TAP + 27, T(ACI, .25), 3); } rectF(t, 0, 244, AR, 6, (x, y, o, u, v) => T(ACI, v < 1 ? .4 : .08));
  // les plaques du châssis : ce qui entre, ce qui sort
  for (const [x, m] of [[300, 'DIFFERENTS'], [806, 'FUSION EN COURS'], [1192, 'TOUS PAREILS']]) { const l = m.length * 8 + 22; rectF(t, x - l / 2, TAP + 7, l, 19, (X, y, o, u, v) => (u < 2 || v < 1 || u > l - 3 || v > 17 ? T(ACI, .15) : T(JAU, .62 - v * .012 + (fbm(X * .08, y * .1, 2, 409) - .5) * .4))); texteC(t, m, x, TAP + 11, N, 2); }
  // les bâtis des deux presses
  for (const x of PRES) { for (const s of [-1, 1]) piece(t, [[x + s * 62 - 13, 50], [x + s * 62 + 13, 50], [x + s * 62 + 13, 250], [x + s * 62 - 13, 250]], PET, { r: 6, amb: .34, bord: N, detail: (X, y) => (y % 40 < 2 ? -.2 : y % 40 < 4 ? .14 : 0) }); piece(t, [[x - 88, 28], [x + 88, 28], [x + 82, 78], [x - 82, 78]], PET, { r: 9, amb: .3, bord: N, detail: (X, y) => ((Math.abs(X - x) | 0) % 32 === 26 && y % 34 > 28 ? .4 : 0) }); parapluie(t, x, 55, 15, JAU, { manche: false }); rectF(t, x - 74, 70, 148, 8, (X, y) => (((X + y) >> 3) & 1 ? T(JAU, .62) : N)); }
  // tableau électrique, bidons, caisse de pièces, chariot, casiers : le bas du mur
  piece(t, [[196, 58], [262, 58], [262, 168], [196, 168]], ACI, { r: 4, amb: .3, bord: N }); for (let i = 0; i < 6; i++) { rectF(t, 204 + (i % 3) * 18, 70 + (i / 3 | 0) * 40, 13, 26, (x, y, o, u, v) => T(PET, .16 + (u < 1 || v < 1 ? .3 : 0))); t.rect(209 + (i % 3) * 18, 76 + (i / 3 | 0) * 40 + (i % 2) * 7, 4, 8, T(ROUGE, .55)); }
  const bidon = (x, R) => { piece(t, [[x, 222], [x + 30, 222], [x + 30, 262], [x, 262]], R, { r: 13, amb: .28, bord: N, detail: (X, y) => (y === 234 || y === 249 ? .22 : y === 235 || y === 250 ? -.2 : 0) }); poly(t, ellipse(x + 15, 222, 15, 4), T(R, .75), N); ombre(t, x + 16, 263, 24, 6, .6); }; bidon(24, ROU); bidon(58, PET); bidon(1104, PET); bidon(1420, ROU); poly(t, [[70, 238], [76, 228], [82, 238]], T(JAU, .8), N);
  piece(t, [[160, 232], [246, 232], [240, 264], [166, 264]], ROU, { r: 4, amb: .3, bord: N, detail: x => (x % 15 < 2 ? -.2 : 0) }); for (let i = 0; i < 9; i++) piece(t, ellipse(172 + i * 8.6, 230 - (i % 3) * 3, 8, 7, 9), i % 2 ? ACI : PET, { r: 6, amb: .3, bord: N }); ombre(t, 203, 266, 48, 7, .6);
  piece(t, [[1252, 226], [1336, 226], [1336, 256], [1252, 256]], ACI, { r: 4, amb: .28, bord: N }); for (let i = 0; i < 4; i++) { rectF(t, 1258 + i * 19, 204 + (i & 1) * 4, 16, 22 - (i & 1) * 4, (x, y, o, u, v) => T(VIO, .3 + (u < 1 || v < 1 ? .3 : 0) - u * .01)); } for (const x of [1266, 1322]) poly(t, ellipse(x, 260, 7, 7), T(ACI, .15), T(ACI, .5)); ombre(t, 1294, 266, 50, 6, .6);
}
function archives(t) {
  // le mur de séparation, l'arche
  piece(t, [[AR - 18, 0], [AR + 14, 0], [AR + 14, 256], [AR - 18, 256]], PET, { r: 6, amb: .3, bord: N, detail: (x, y) => (y % 50 < 2 ? -.2 : 0) }); rectF(t, AR - 18, 236, 32, 20, (x, y) => (((x + y) >> 3) & 1 ? T(JAU, .6) : N));
  // les rayonnages : des milliers de dossiers violets
  const rayon = (x, y0, l, n, g) => { rectF(t, x, y0, l, 246 - y0, (X, Y, o, u, v) => (u < 5 || u > l - 6 ? T(CHE, u < 1 || u === l - 5 ? .8 : .42) : T(CHE, .05))); const h = (246 - y0 - 6) / n; for (let e = 0; e < n; e++) { const y = y0 + 6 + e * h; for (let X = x + 6, i = 0; X < x + l - 8; i++) { const w = 3 + (hacher(i, e, g) * 4 | 0), hh = h - 8 - (hacher(i, e, g + 1) * 7 | 0), k = hacher(i, e, g + 2); if (k > .94) { X += w + 5; continue; } if (X + w > x + l - 6) break; const R = k > .88 ? CUIR : VIO; rectF(t, X, y + h - 5 - hh, w, hh, (a, b, o, u, v) => T(R, (u < 1 ? .5 : u === w - 1 ? .1 : .3) + (v > 3 && v < 7 ? .32 : 0) + (k - .5) * .16)); X += w + (k > .7 ? 1 : 0); } rectF(t, x, y + h - 5, l, 5, (a, b, o, u, v) => T(CHE, v < 1 ? .92 : v > 3 ? .12 : .5)); } rectF(t, x - 3, y0 - 5, l + 6, 6, (a, b, o, u, v) => T(CHE, v < 1 ? .95 : v > 4 ? .14 : .6)); };
  rayon(1498, 34, 118, 6, 411); rayon(1746, 34, 74, 6, 421);
  // LE dossier doré
  rectF(t, 1560, 109, 8, 26, (x, y, o, u, v) => T(JAU, u < 1 ? .95 : u > 6 ? .4 : v > 5 && v < 10 ? 1 : .72));
  // la porte par où Neegy s'en va : chêne, laiton
  rectF(t, 1680, 92, 60, 160, (x, y, o, u, v) => { if (u < 5 || u > 54 || v < 5) return T(CHE, u < 1 || v < 1 ? .95 : u > 58 ? .15 : .62); const a = (u - 5) % 25, b = (v - 5) % 74; return T(CHE, a < 4 || a > 21 || b < 6 || b > 68 ? .46 : a < 6 || b < 8 ? .2 : a > 19 || b > 66 ? .62 : .36); }); poly(t, ellipse(1729, 178, 4, 4), T(JAU, .85), N); rectF(t, 1692, 72, 36, 14, (x, y, o, u, v) => T(JAU, v < 2 ? .9 : .5)); texteC(t, 'PRIVE', 1710, 76, N, 1);
  // la pendule, le portrait voilé d'une femme, le sous-main
  piece(t, [[1626, 40], [1668, 40], [1668, 106], [1626, 106]], JAU, { r: 4, amb: .3, bord: N }); rectF(t, 1631, 45, 33, 56, (x, y, o, u, v) => T(CUIR, .3 + v * .004)); piece(t, spline([[1634, 101], [1634, 68], [1641, 54], [1653, 54], [1661, 68], [1661, 101]], 5), CHE, { r: 6, amb: .2 }); piece(t, spline([[1638, 101], [1641, 86], [1647, 82], [1654, 86], [1657, 101]], 5), PAP, { r: 5, amb: .3 }); piece(t, ellipse(1647, 70, 6, 9), PAP, { r: 5, amb: .55 }); for (const u of [1644, 1650]) t.rect(u, 69, 2, 1, N); t.rect(1645, 75, 4, 1, T(ROUGE, .5)); t.rect(1640, 58, 15, 3, T(CHE, .2));
  // le bureau et sa chaise
  ombre(t, 1640, 272, 74, 12, .7); piece(t, [[1586, 208], [1692, 208], [1698, 218], [1580, 218]], CHE, { r: 4, amb: .5, bord: N }); rectF(t, 1586, 218, 106, 50, (x, y, o, u, v) => { const k = u < 34 || u > 72; if (!k) return v < 16 ? T(CHE, v < 2 ? .1 : v === 15 ? .1 : .4) : v > 40 ? 0 : T(CHE, .06); const b = v % 17; return T(CHE, b < 1 ? .1 : b < 2 ? .62 : (u % 72 > 12 && u % 72 < 22 && b > 7 && b < 10) ? .95 : .38 - (u % 72) * .003); });
  for (let i = 0; i < 5; i++) rectF(t, 1594 + (i % 2), 203 - i * 5, 30, 5, (x, y, o, u, v) => T(i === 2 ? CUIR : VIO, v < 1 ? .6 : .34)); poly(t, [[1634, 208], [1660, 208], [1656, 203], [1637, 203]], T(PAP, .8)); t.rect(1640, 205, 14, 1, T(CUIR, .4)); piece(t, [[1598, 268], [1604, 230], [1610, 268]], CHE, { r: 2 });
  // le sas de la forge, brûlant
  piece(t, [[1826, 40], [1926, 40], [1926, 254], [1826, 254]], ACI, { r: 5, amb: .28, bord: N }); rectF(t, 1836, 74, 84, 180, (x, y, o, u, v) => { const m = Math.abs(u - 42); return m < 2 ? T(rampe(['#c03a08', '#ffb040', '#fff4c0'], 6), .9 - m * .3) : T(ROU, .34 - m * .003 + (v % 44 < 2 ? -.2 : v % 44 < 4 ? .16 : 0) + (m < 7 ? .3 : 0)); }); rectF(t, 1836, 48, 84, 20, () => N); texteC(t, 'LA FORGE', 1878, 53, T(ROU, 1), 2);
}
function sol(t) {
  rectF(t, 0, SOL, AR, H - SOL, (x, y) => {
    if (y < 276) return y < 253 ? N : y > 262 && y < 273 ? (((x + y) >> 4) & 1 ? T(JAU, .55 + (fbm(x * .06, y * .1, 2, 431) - .5) * .5) : T(ACI, .1)) : T(ACI, .3);
    const r = Math.floor((y - 276) / 54), v = (y - 276) % 54, c = Math.floor((x + (r & 1) * 62) / 124), u = (x + (r & 1) * 62) % 124; let k = .42 + (hacher(c, r, 432) - .5) * .09 + (fbm(x * .02, y * .035, 3, 433) - .5) * .07;
    if (u < 1 || v < 1) k -= .26; else if (u < 2 || v < 2) k += .13; else if (u > 122 || v > 52) k -= .1; if ((u === 7 || u === 117) && (v === 7 || v === 47)) k += .26;
    // la tôle larmée : de petites larmes en relief, usées par endroits
    const lx = (x + (y >> 3 & 1) * 6) % 12, ly = y % 8; if (ly === 3 && lx > 2 && lx < 7 && v > 4 && v < 50 && u > 4 && u < 120 && fbm(x * .015, y * .02, 2, 434) > .45) k += .1; else if (ly === 4 && lx > 3 && lx < 8 && fbm(x * .015, y * .02, 2, 434) > .45) k -= .08;
    return T(PET, k + .04);
  });
  for (const [x, y, a, b] of [[210, 372, 58, 13], [640, 520, 84, 18], [1010, 350, 50, 10], [1330, 492, 74, 17], [70, 540, 50, 12]]) poly(t, spline(ellipse(x, y, a, b, 9).map(([p, q], i) => [p + (hacher(i, x, 435) - .5) * a * .5, q]), 5), (X, Y, o) => { const q = Math.hypot((X - x) / a, (Y - y) / b); return mix(q > .72 && q < .8 ? mix(o, T(VIO, .8), .3) : q > .6 && q < .72 ? mix(o, T(PET, 1), .2) : o, N, q > .86 ? .3 : .5); });
  // les emplacements des trois machines : un cadre jaune usé, un numéro
  [430, 800, 1170].forEach((x, i) => { for (const [a, b, l, h] of [[x - 92, 420, 184, 5], [x - 92, 470, 184, 5], [x - 92, 420, 6, 55], [x + 86, 420, 6, 55]]) rectF(t, a, b, l, h, (X, Y, o) => fbm(X * .09, Y * .09, 3, 436) > .4 ? mix(o, T(JAU, .66), .75) : 0); texte(t, 'M' + (i + 1), x + 100, 452, mix(T(PET, .3), T(JAU, .7), .7), 4); });
  // LE PARQUET DES ARCHIVES, le tapis
  rectF(t, AR, SOL, L - AR, H - SOL, (x, y) => T(CHE, vPlanches(x, y - SOL, 15, 437, 110) * .8 + .04)); rectF(t, AR - 3, SOL, 7, H - SOL, (x, y, o, u) => T(JAU, u < 2 ? .7 : .35));
  rectF(t, 1524, 372, 300, 150, (x, y, o, u, v) => { const b = Math.min(u, 299 - u, v, 149 - v); if (b < 0) return 0; if (b < 4) return T(JAU, .5); if (b < 14) return ((u >> 3) + (v >> 3)) & 1 ? T(VIO, .28) : T(VIO, .18); if (b < 17) return T(JAU, .42); const d = Math.abs(u - 150) / 118 + Math.abs(v - 75) / 48; return Math.abs(d - 1) < .05 ? T(JAU, .4) : T(d < 1 ? CUIR : VIO, (d < 1 ? .5 : .24) + ((x * 3 + y * 5) % 7 === 0 ? -.05 : 0)); }); for (let y = 374; y < 520; y += 4) { t.hl(1518, 1523, y, T(PAP, .5)); t.hl(1824, 1829, y, T(PAP, .5)); }
  for (const [x, y, a] of [[1498, 330, .2], [1546, 556, -.3], [1720, 338, .5], [1800, 548, .1], [1600, 300, -.2]]) { const c = Math.cos(a), s = Math.sin(a), Q = (u, v) => [x + u * c - v * s, y + (u * s + v * c) * .6]; ombre(t, x + 2, y + 2, 15, 8, .4); poly(t, [Q(-11, -9), Q(11, -9), Q(11, 9), Q(-11, 9)], T(PAP, .82), T(PAP, .1)); for (let k = -5; k < 7; k += 4) trait(t, ...Q(-7, k), ...Q(6, k), T(CUIR, .6)); }
}
let FOND = null, ENG = null, ENG2 = null, DORM = null, PAREIL = null, CAPS = null, UNI = null, PIS = null, CHEF = null, HELI = null, VERRE = null;
function peindre() {
  const t = new Toile(L, H); mur(t); machines(t); archives(t); sol(t);
  const S = LAMPES.flatMap(x => [{ x, y: 100, rx: 130, ry: 130, c: [1, .66, .26], k: .55 }, { x, y: 350, rx: 190, ry: 130, c: [.95, .68, .32], k: .5 }]);
  S.push({ x: 424, y: 112, rx: 90, ry: 90, c: [1, .7, .2], k: .5 }, { x: 1302, y: 110, rx: 170, ry: 70, c: [1, .7, .3], k: .5 }, { x: 1640, y: 170, rx: 130, ry: 120, c: [1.1, .72, .34], k: .95 }, { x: 1650, y: 400, rx: 210, ry: 150, c: [.8, .5, .26], k: .6 }, { x: 1880, y: 220, rx: 60, ry: 150, c: [1.2, .5, .12], k: .7 });
  eclairer(t, (x, y) => (x > AR ? [.46, .38, .46] : y < SOL ? [.44, .52, .56] : [.5, .58, .6]), S, { n: 48, grain: 0 });
  reflet(t, SOL + 26, 60, .12, x => x < AR);
  for (const x of LAMPES) lueur(t, x, 92, 60, 60, AMBRE, .3); lueur(t, 1302, 104, 150, 50, AMBRE, .22); lueur(t, 1878, 250, 70, 60, hx('#ff6a1a'), .5); lueur(t, 1640, 196, 90, 70, AMBRE, .22); lueur(t, 1564, 122, 26, 26, JAU[8], .5);
  // les cônes des lampes
  for (const x of LAMPES) for (let y = 92; y < 250; y++) { const w = 22 + (y - 92) * .5; for (let X = x - w | 0; X < x + w; X++) { const i = y * L + X, d = 1 - Math.abs(X - x) / w; t.px[i] = plus(t.px[i], AMBRE, Math.ceil(d * 4) / 4 * .1 * (1 - (y - 92) / 220)); } }
  FOND = t;
  ENG = engrenage(44, ROU, 5); ENG2 = engrenage(27, ACI, 4); DORM = [0, 1, 2, 3, 4, 5].map(k => dormeur(k, CORPS, T(VIO, .02)));
  PAREIL = objet(64, 124, g => { const o = { r: 9, amb: .24, bord: 0 }; for (const s of [-1, 1]) { piece(g, ruban([[32 + s * 7, 88, 7], [32 + s * 8, 106, 6], [32 + s * 8, 122, 6]], 5), CORPS, o); piece(g, ruban([[32 + s * 15, 56, 6], [32 + s * 18, 74, 5], [32 + s * 17, 92, 4]], 5), CORPS, o); } piece(g, spline([[14, 54], [24, 48], [40, 48], [50, 54], [44, 90], [20, 90]], 5), CORPS, o); piece(g, spline([[20, 32], [22, 20], [32, 15], [42, 20], [44, 32], [38, 44], [32, 48], [26, 44]], 5), PAP, { ...o, amb: .5 }); cerner(g, T(VIO, .02)); for (const s of [-1, 1]) g.rect(32 + s * 6 - 2, 27, 4, 4, N); for (let x = -7; x <= 7; x++) g.rect(32 + x, 35 + (1 - (x / 7) ** 2) * 4, 1, 2, N); parapluie(g, 32, 66, 7, VIO, { manche: false, oeil: false }); });
  // la capsule : fond, chapeaux ; le dormeur se pose entre les deux
  CAPS = objet(70, 92, g => { piece(g, spline([[8, 14], [62, 14], [66, 46], [60, 80], [10, 80], [4, 46]], 5), VIO, { r: 16, amb: .3, bord: N }); piece(g, [[10, 4], [60, 4], [64, 14], [6, 14]], ACI, { r: 4, amb: .34, bord: N }); piece(g, [[4, 80], [66, 80], [62, 91], [8, 91]], ACI, { r: 4, amb: .34, bord: N }); });
  UNI = objet(44, 74, g => { trait(g, 22, 0, 22, 9, T(ACI, .8), 2); trait(g, 10, 13, 34, 13, T(ACI, .6), 2); trait(g, 22, 8, 10, 13, T(ACI, .6), 1); trait(g, 22, 8, 34, 13, T(ACI, .6), 1); const o = { r: 6, amb: .24, bord: N }; piece(g, spline([[6, 16], [18, 12], [26, 12], [38, 16], [36, 44], [34, 70], [10, 70], [8, 44]], 4), VIO.map(c => mix(c, N, .42)), { ...o, detail: (x, y) => (y > 40 && y < 44 ? -.3 : 0) }); for (const s of [-1, 1]) piece(g, ruban([[22 + s * 15, 19, 5], [22 + s * 17, 36, 4], [22 + s * 15, 52, 4]], 4), VIO.map(c => mix(c, N, .5)), o); parapluie(g, 22, 32, 7, JAU, { manche: false, oeil: false }); });
  PIS = objet(100, 74, g => { barreau(g, 50, 0, 50, 48, 11, 11, ACI, N); piece(g, [[14, 46], [86, 46], [92, 62], [8, 62]], ACI, { r: 6, amb: .34, bord: N }); rectF(g, 12, 63, 76, 8, (x, y) => (((x + y) >> 3) & 1 ? T(JAU, .6) : N)); });
  CHEF = objet(60, 56, g => { const o = { r: 8, amb: .1, bord: 0 }, R = rampe(['#0a0806', '#2a1a0c', '#5a3a14'], 8); piece(g, spline([[4, 56], [8, 34], [22, 28], [38, 28], [52, 34], [56, 56]], 5), R, o); piece(g, spline([[20, 22], [22, 10], [30, 6], [38, 10], [40, 22], [30, 31]], 5), R, o); piece(g, [[14, 11], [46, 11], [40, 7], [38, 0], [22, 0], [20, 7]], R, { ...o, r: 3 }); });
  HELI = [0, 1, 2, 3, 4, 5].map(k => objet(110, 110, g => { for (let y = 0; y < 110; y++) for (let x = 0; x < 110; x++) { const u = x - 54.5, v = y - 54.5, d = Math.hypot(u, v); if (d > 53) continue; const a = ((Math.atan2(v, u) / TAU * 5 + k / 6 + d * .004) % 1 + 1) % 1; g.px[y * 110 + x] = d < 10 ? T(ACI, .5 - (u + v) * .02) : a < .5 ? T(PET, .1 + a * .3) : T(JAU, .82 - d * .005); } }));
  VERRE = 1;
}
export function creer() {
  bruitF(); if (!FOND) peindre();
  const t = new Toile(L, H), px = t.px;
  return { image(s) {
    t.copier(FOND);
    const d = s * VIT, ph = (d % PAS) / PAS;                                    // 0 : une capsule est juste sous la presse
    // le ventilateur à contre-jour et ses rais qui tournent dans la poussière
    blit(t, HELI[Math.floor(s * 11) % 6], 369, 57); for (let k = 0; k < 5; k++) { const a = .5 + ((k + (s * 11 / 6) % 1) / 5) * .9; for (let r = 62; r < 230; r += 1) { const x = 424 + Math.cos(a) * r, y = 112 + Math.sin(a) * r; if (y > 200) break; for (let w = 0; w < 6 + r * .06; w++) { const i = (y | 0) * L + (x + w | 0); px[i] = plus(px[i], AMBRE, .1 * (1 - r / 260)); } } }
    // les engrenages : dents contre dents
    { const k = Math.floor(s * 9) % 8; blit(t, ENG[k], 26, 60); blit(t, ENG2[7 - k], 107, 50); blit(t, ENG2[7 - k], 100, 112 - 6); }
    // le contremaître fait les cent pas derrière sa vitre
    { const a = s * .35, x = 1290 + Math.sin(a) * 86, m = Math.cos(a) < 0; for (let j = 0; j < 56; j++) for (let i = 0; i < 60; i++) { const c = CHEF.px[j * 60 + (m ? 59 - i : i)], X = Math.round(x) + i, Y = 78 + j + (Math.sin(s * 6) > 0 ? 1 : 0); if (c && Y < 133 && (X - 1168) % 66 >= 3 && X > 1170 && X < 1432) px[Y * L + X] = c; } }
    // le convoyeur du haut : des uniformes, tous pareils
    for (let i = 0; i < 11; i++) { const x = Math.round(AR - ((d * .7 + i * 142) % 1562) + 30 + Math.sin(s * 2 + i) * 2); for (let v = 0; v < UNI.h; v++) for (let u = 0; u < 44; u++) { const c = UNI.px[v * 44 + u], X = x + u; if (!c || X < 0 || X >= AR - 18 || X > 1148 || Math.abs(X - PRES[0]) < 89 || Math.abs(X - PRES[1]) < 89) continue; px[(44 + v) * L + X] = c; } }
    t.rect(0, 45, AR - 18, 2, T(ACI, .8));
    // LE TAPIS et ses capsules
    for (let x = 0; x < AR - 18; x++) { const q = ((x - d) % 14 + 14) % 14 | 0; t.vl(x, TAP, TAP + 4, q < 2 ? T(ACI, .4) : T(ACI, .16)); t.pt(x, TAP, q < 2 ? T(ACI, .7) : T(ACI, .34)); }
    const k0 = Math.floor(d / PAS); for (let i = -4; i < 6; i++) { const cx = PRES[0] + i * PAS + (d % PAS) - (0), n = i - k0, X = Math.round(cx - 35), Y = TAP - 91; if (cx < -50 || cx > AR + 20) continue;
      const vu = Math.min(70, AR - 18 - X); for (let j = 0; j < 92; j++) for (let z = Math.max(0, -X); z < vu; z++) { const c = CAPS.px[j * 70 + z]; if (c) px[(Y + j) * L + X + z] = c; }
      const D = cx < PRES[0] + 4 ? DORM[((n * 5) % 6 + 6) % 6] : cx < PRES[1] + 4 ? DORM[4] : PAREIL, fl = Math.sin(s * 2 + n) * 1.5; if (vu > 60) { for (let j = 0; j < 62; j++) for (let z = 0; z < 32; z++) { const c = D.px[(j * 2) * 64 + z * 2]; if (c) t.pt(X + 19 + z, Y + 16 + j + fl, c); } for (let q = 0; q < 5; q++) { const p = (s * .5 + q * .23 + n * .1) % 1; t.rect(X + 14 + q * 10, Y + 78 - p * 60, 2, 2, T(VIO, .85)); } t.rect(X + 11, Y + 22, 3, 44, T(VIO, .95)); t.rect(X + 16, Y + 22, 1, 30, T(VIO, .8)); halo(t, cx, Y + 48, 40, VIOL, .12); } }
    // LES PRESSES : elles tombent pile sur la capsule, vapeur, étincelles
    for (const x of PRES) { const p = ph > .5 ? ph - 1 : ph, a = p < -.12 ? 0 : p < 0 ? ((p + .12) / .12) ** 3 : p < .06 ? 1 : Math.max(0, 1 - (p - .06) / .34), y = Math.round(-4 + a * 36); const tr = p > -.02 && p < .08 ? Math.sin(s * 90) : 0; blit(t, PIS, x - 50 + tr, 78 - 26 + y); rectF(t, x - 74, 70, 148, 8, (X, Y) => (((X + Y) >> 3) & 1 ? T(JAU, .62) : N)); if (p >= 0 && p < .16) { for (let i = 0; i < 26; i++) { const an = (i & 1 ? 0 : Math.PI) + (hacher(i, k0, 441) - .5) * 1.1, v = 200 * (.3 + hacher(i, k0, 442)), q = p * PAS / VIT; t.rect(x + Math.cos(an) * (40 + v * q), 118 + Math.sin(an) * v * q + q * q * 160, 2, 1, i % 3 ? JAU[9] : BL); } halo(t, x, 122, 60, AMBRE, .5 * (1 - p / .16)); }
      if (p >= 0 && p < .45) for (const c of [-1, 1]) panache(t, { x: x + c * 48, y: 122, h: 60 + p * 80, l0: 12, l1: 34 + p * 30, vent: c * .8, R: VAPE, vit: 60, g: c + 3, opa: .6 * (1 - p / .45), dens: 1.05 }, s); }
    // les gyrophares, les lampes d'atelier (l'une grésille), le compteur
    for (const [i, x] of [[0, 330], [1, 760], [2, 1130]]) { const a = Math.sin(s * 5 + i * 2); t.rect(x - 7, 166, 15, 4, T(ACI, .5)); t.rect(x - 5, 156, 11, 10, T(ROUGE, .35 + Math.abs(a) * .4)); t.rect(x - 3 + a * 3, 157, 3, 8, T(ROUGE, 1)); halo(t, x + a * 9, 161, 26, hx('#ff3a20'), .3 + .35 * Math.abs(a)); }
    LAMPES.forEach((x, i) => { const o = i === 2 ? gresille(s, 7, .14) : 1, a = Math.sin(s * 1.1 + i * 2) * 3, y = 72; trait(t, x, 50, x + a, y, N, 2); poly(t, [[x + a - 6, y], [x + a + 6, y], [x + a + 21, y + 14], [x + a - 21, y + 14]], T(PET, .6), N); t.rect(x + a - 15, y + 14, 31, 4, o > .4 ? JAU[11] : T(JAU, .3)); halo(t, x + a, y + 17, 34, AMBRE, .5 * o); });
    { const n = 48210 + k0 * 2, S = String(n); texte(t, 'STOCK', 718, 76, T(ROUGE, .55), 2); texte(t, S, 772, 68, ph < .1 ? BL : hx('#ff5a40'), 5); halo(t, 830, 82, 50, hx('#ff3a20'), .12); }
    // câbles qui pendent et oscillent, gouttes d'huile
    for (const [a, b, c, e, w, g] of [[150, 20, 330, 20, 38, 0], [700, 20, 900, 20, 30, 1], [1070, 20, 1190, 58, 26, 2]]) cable(t, a, b, c, e, w + Math.sin(s * 1.2 + g) * 3, [T(ACI, .5), N, N], 3);
    for (let i = 0; i < 5; i++) { const per = 1.6 + i * .5, p = (s % per) / per, x = [92, 548, 700, 1066, 1230][i]; if (p < .5) t.rect(x, 232 + p * p * 160, 2, 4, T(JAU, .35)); else t.hl(x - (p - .5) * 18, x + (p - .5) * 18, 273, T(PET, .85 - p * .5)); }
    brume(t, 0, 236, AR - 20, 330, hx('#5a9488'), s, { vx: 14, k: .16, seuil: .5, g: 2 });
    gerbe(t, 262, 96, s, 6, { per: 3.1, n: 10, v: 80, c: [0xffffffff, JAU[10], JAU[6]] });
    // LES ARCHIVES : la lampe qui se balance, sa lumière, la poussière, le dossier doré
    { const a = Math.sin(s * 1.05) * .16, x = 1640 + Math.sin(a) * 118, y = 24 + Math.cos(a) * 118; trait(t, 1640, 0, x, y - 12, N, 2); for (let v = 0; v < 66; v++) { const w = 17 + v * .9; for (let u = -w | 0; u < w; u++) { const i = (y + v | 0) * L + (x + u + a * v * .7 | 0); px[i] = plus(px[i], AMBRE, v < 40 ? .13 : .07); } } poly(t, [[x - 6, y - 14], [x + 6, y - 14], [x + 20, y], [x - 20, y]], T(PET, .56), N); t.rect(x - 14, y, 29, 3, JAU[11]); halo(t, x, y + 3, 40, AMBRE, .5); }
    for (let i = 0; i < 40; i++) { const x = 1540 + (hacher(i, 0, 451) * 220 + s * (3 + i % 4)) % 220, y = 150 + (hacher(i, 1, 451) * 330 + Math.sin(s * .5 + i) * 14); if (hacher(i, Math.floor(s * 2 + i), 452) > .3) t.pt(x, y, T(PAP, .8)); }
    { const k = .5 + .5 * Math.sin(s * 2.1); halo(t, 1564, 121, 22, JAU[8], .3 + k * .4); const e = Math.floor(s * 5) % 9; if (e < 3) { t.hl(1562 - e, 1564 + e, 113, BL); t.vl(1563, 112 - e, 114 + e, BL); } }
    { const a = Math.sin(s * 3.1) * .4; poly(t, ellipse(1710, 50, 15, 15), T(PAP, .85), T(CHE, .1)); trait(t, 1710, 50, 1710 + Math.sin(s * .1) * 9, 50 - Math.cos(s * .1) * 9, N, 1); trait(t, 1710, 50, 1710 + Math.sin(s) * 11, 50 - Math.cos(s) * 11, T(ROUGE, .5)); void a; }
    { const p = (s % 8) / 8, x = 1610 + Math.sin(p * 14) * 24 + p * 30, y = 200 + p * 130; if (p < .95) { const w = 4 + Math.abs(Math.cos(p * 14)) * 9; t.rect(x, y, w, 7, T(PAP, .9)); t.rect(x, y + 6, w, 1, T(PAP, .3)); } }
    { const k = .6 + .4 * Math.sin(s * 4.4); halo(t, 1878, 250, 46, hx('#ff6a1a'), .3 * k); }
    return t;
  } };
}
const VAPE = rampe(['#3e5a58', '#7a9a92', '#bcd4c4', '#f4fbe8'], 6);
void borne; void voiler; void fbm; void VERRE;
