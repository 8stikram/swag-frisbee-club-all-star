// ---------------------------------------------------------------------------
// L'USINE À FUSIONS — chapitre 10, salle 2 (1920 de large, infiltration). Un
// couloir de laboratoire trop propre ; derrière les vitres, des gens dorment.
//
// LUMIÈRE (déclarée d'abord) : des dalles lumineuses au plafond, blanches et
// froides, régulières ; les CUVES violettes, derrière les vitres, débordent
// sur le sol. Entre deux dalles, le mur s'assombrit.
//
// MATIÈRES : carrelage et laque blanc glacé, inox brossé, verre, liquide
// violet, résine grise du sol, caoutchouc noir des câbles, jaune de sécurité.
//
// CE QUI BOUGE : les dormeurs qui flottent, les bulles, le Sujet 7 qui ouvre
// un œil, les bras mécaniques et leur soudure, le chariot à capsule sur son
// rail, les savants en ombre qui passent, l'hélice d'ADN, les courbes des
// écrans, les ventilateurs, les voyants, une dalle qui grésille, la vapeur
// des grilles, les gouttes du joint fatigué.
//
// Plan : piliers nus en x = 560, 1100, 1480 (les caméras du jeu) ; quatre
// baies entre eux ; sol uni (les zones rouges et bleues sont au jeu).
// ---------------------------------------------------------------------------
import { Toile, H, SOL, TAU, fbm, hacher, borne, hx, mix, rampe, T, rectF, poly, trait, cable, spline, ruban, ellipse, piece, vBlocs, eclairer, lueur, ombre, lampe, halo, gresille, objet, cerner, voiler, blit, panache, bruitF, gerbe, parapluie, texte, texteC, barreau, rotule, dormeur, cuve, refletCuve, bulles, reflet } from './umbra_kit.js';

export const LARGEUR = 1920;
export const BORNES = [50, 310, 1870, 588];
export const SORTIE = [1830, 300, 1920, 588], OBSTACLES = [], ETAT = {};
const L = LARGEUR, N = hx('#0e1020'), BL = hx('#ffffff');
const BLANC = rampe(['#2c3450', '#56647e', '#8c9cb0', '#bccad4', '#e2ecf0', '#ffffff'], 20), INOX = rampe(['#12151f', '#2a3040', '#515b6c', '#8893a2', '#c2ccd4', '#f6fbfc'], 18), SOLR = rampe(['#36464e', '#586c74', '#7e9498', '#a4b8b8', '#d0dedb'], 20);
const NOIRB = rampe(['#07060e', '#121022', '#221c3a', '#3a3058', '#5c4c80'], 14), VIO = rampe(['#14042a', '#350f66', '#6420a8', '#9c40e8', '#cf8cff', '#f6e4ff'], 20), CORPS = rampe(['#0c0320', '#220a48', '#431478', '#7a34b8', '#c07cf4'], 12);
const JAUNE = rampe(['#4a3206', '#a8760c', '#f0b820', '#ffe884'], 8), CYAN = rampe(['#062430', '#0c5468', '#22a4b8', '#7ae8ec', '#e4ffff'], 10), ROUGE = rampe(['#3a0812', '#a01c2c', '#ff4a4a', '#ffb0a0'], 8);
const VIOL = hx('#a04cff'), FROID = hx('#cfe8ff');
const PIL = [560, 1100, 1480], BAIES = [[72, 526], [594, 1066], [1134, 1446], [1514, 1796]], HAUT = 46, BAS = 206;
const dansBaie = (x, y) => y >= HAUT && y < BAS && BAIES.some(([a, b]) => x >= a && x < b);
// les cuves : [x, y, l, h, dormeur, sprite]
const CUV = [[96, 56, 82, 142, 0], [204, 56, 82, 142, 2], [312, 56, 82, 142, 1], [420, 56, 82, 142, 5], [1010, 74, 50, 124, 4]];
const GROS = [1552, 48, 206, 156];

function mur(t) {
  rectF(t, 0, 0, L, SOL, (x, y) => {
    if (y < 26) { const u = x % 160; if (u > 26 && u < 134 && y > 5 && y < 20) return y < 7 || y > 17 || u < 28 || u > 131 ? T(INOX, .5) : BL; return T(INOX, y > 22 ? .2 : .42 + (u < 2 ? -.25 : u < 4 ? .2 : 0) - y * .004); }
    if (y < 32) return T(INOX, y < 28 ? .92 : .3);
    if (y >= 236) return y < 238 ? T(INOX, .95) : T(INOX, .34 - (y - 238) * .012 + (x % 80 < 1 ? -.2 : 0));
    if (y >= 222 && y < 226) return T(VIO, y < 224 ? .7 : .4);
    return T(BLANC, vBlocs(x, y - 32, 40, 19, 301, .35) * .5 + .44 + (fbm(x * .008, y * .02, 3, 302) - .5) * .12);
  });
}
function piliers(t) {
  for (const cx of PIL) { piece(t, [[cx - 30, 26], [cx + 30, 26], [cx + 30, 250], [cx - 30, 250]], INOX, { r: 9, amb: .5, bord: N, detail: (x, y) => (y % 74 === 30 ? -.24 : y % 74 === 31 ? .16 : 0) + ((Math.abs(x - cx) | 0) === 22 && y % 74 > 36 && y % 74 < 40 ? -.3 : 0) + (fbm(x * .01, y * .4, 2, 303) - .5) * .12 }); rectF(t, cx - 30, 240, 60, 10, (x, y) => (((x + y) >> 3) & 1 ? T(JAUNE, .7) : T(NOIRB, .15))); }
}
function baies(t) {
  for (const [a, b] of BAIES) {
    // la salle d'en face, sombre, avec d'autres cuves au loin
    rectF(t, a, HAUT, b - a, BAS - HAUT, (x, y, o, u, v) => { const sol = v > 132; let k = sol ? .3 - (v - 132) * .004 : .3 + (v < 20 ? .12 : 0) + ((u % 58) < 2 ? -.12 : 0) + (v % 44 < 1 ? -.1 : 0); k += (fbm(x * .02, y * .04, 3, 304) - .5) * .16; return T(NOIRB, k); });
    for (let x = a + 14, i = 0; x < b - 20; x += 36, i++) { rectF(t, x, HAUT + 52, 22, 74, (X, Y, o, u, v) => (v < 6 || v > 68 ? T(NOIRB, .75) : T(VIO, .3 - Math.abs(u - 11) * .014 + v * .001 - (Math.hypot((u - 11) / 6, (v - 26) / 7) < 1 || Math.hypot((u - 11) / 7, (v - 46) / 16) < 1 ? .2 : 0)))); lueur(t, x + 11, HAUT + 92, 26, 50, VIOL, .16); }
  }
  // LE SUJET 7 : une cuve large comme la baie
}
function cadres(t) {
  for (const [a, b] of BAIES) {
    for (const [x, y, l, h] of [[a - 8, HAUT - 8, b - a + 16, 8], [a - 8, BAS, b - a + 16, 9], [a - 8, HAUT, 8, BAS - HAUT], [b, HAUT, 8, BAS - HAUT]]) rectF(t, x, y, l, h, (X, Y, o, u, v) => T(INOX, h < 12 ? (v < 2 ? .96 : v > h - 3 ? .2 : .62) : u < 2 ? .9 : u > 5 ? .24 : .6));
    for (let x = a + 116; x < b - 40; x += 118) rectF(t, x, HAUT, 5, BAS - HAUT, (X, Y, o, u) => T(INOX, u < 1 ? .9 : u > 3 ? .2 : .55));
    contour(t, a - 9, HAUT - 9, b - a + 18, BAS - HAUT + 19); ombre(t, (a + b) / 2, BAS + 12, (b - a) / 2, 7, .3);
    // la tablette inox et ce qui traîne dessus
    rectF(t, a - 12, BAS + 9, b - a + 24, 5, (X, Y, o, u, v) => T(INOX, v < 1 ? 1 : v > 3 ? .12 : .7));
  }
}
const contour = (t, x, y, l, h) => { t.hl(x, x + l, y, N); t.hl(x, x + l, y + h, N); t.vl(x, y, y + h, N); t.vl(x + l, y, y + h, N); };
function socle(t, x, y, l, h) { // le pied et le chapeau d'une cuve
  for (const [Y, k, s] of [[y - 13, 13, 1], [y + h, 15, -1]]) { piece(t, [[x - 5, Y], [x + l + 5, Y], [x + l + 5, Y + k], [x - 5, Y + k]], INOX, { r: 6, amb: .34, bord: N, detail: (X, q) => ((X - x) % 14 < 1 && l > 60 ? -.16 : 0) }); void s; rectF(t, x - 2, Y + 4, l + 4, 2, T(VIO, .82)); }
}
function meubles(t) {
  // la porte d'entrée (gauche) et le sas de sortie (droite)
  for (const [x, l, s] of [[-6, 56, 'E2'], [1822, 104, 'E3']]) { piece(t, [[x, 58], [x + l, 58], [x + l, 250], [x, 250]], INOX, { r: 5, amb: .36, bord: N }); rectF(t, x + 8, 70, l - 16, 180, (X, Y, o, u, v) => { const m = Math.abs(u - (l - 16) / 2); if (m < 1.2) return N; if (v > 60 && v < 72) return ((X + v) >> 3) & 1 ? T(JAUNE, .7) : T(NOIRB, .2); return T(BLANC, .62 - v * .0012 + (v % 36 === 0 ? -.2 : v % 36 === 1 ? .12 : 0) + (m < 3 ? .14 : 0)); }); rectF(t, x + 8, 34, l - 8, 18, (X, Y, o, u, v) => T(NOIRB, v < 2 ? .6 : .12)); texteC(t, l > 60 ? 'LA CHAINE' : s, x + l / 2 + 2, 38, T(VIO, .86), 2); }
  // entre les baies et le sol : armoires, tiroirs, bonbonnes, extincteur, poubelle à blouses
  const arm = (x, l, n) => { piece(t, [[x, 214], [x + l, 214], [x + l, 252], [x, 252]], BLANC, { r: 3, amb: .5, bord: N }); for (let i = 0; i < n; i++) { const w = l / n; rectF(t, x + i * w + 2, 219, w - 4, 28, (X, Y, o, u, v) => T(BLANC, v < 1 || u < 1 ? .98 : v > 26 || u > w - 6 ? .46 : .74)); rectF(t, x + i * w + w / 2 - 6, 224, 12, 3, T(INOX, .3)); } ombre(t, x + l / 2, 254, l / 2 + 6, 7, .5); };
  arm(84, 118, 3); arm(330, 172, 4); arm(612, 104, 2); arm(872, 176, 4); arm(1140, 90, 2); arm(1326, 112, 3); arm(1520, 74, 2); arm(1716, 74, 2);
  // bocaux sur les tablettes : un œil, une patte, une couronne, un champignon, une oreille
  const bocal = (x, k) => { rectF(t, x, 190, 17, 24, (X, Y, o, u, v) => (v < 4 ? T(INOX, .7 - u * .02) : T(VIO, .42 - Math.abs(u - 8) * .03 + (u === 3 ? .4 : 0)))); const c = T(CORPS, .05); if (k === 0) { poly(t, ellipse(x + 8, 203, 5, 5), BL); t.rect(x + 7, 201, 3, 3, T(CYAN, .5)); } else if (k === 1) { t.rect(x + 7, 197, 3, 10, T(JAUNE, .8)); for (const d of [3, 7, 11]) trait(t, x + 8, 206, x + d + 1, 211, T(JAUNE, .7)); } else if (k === 2) { t.rect(x + 4, 204, 10, 4, T(JAUNE, .85)); for (const d of [4, 8, 12]) t.rect(x + d, 200, 2, 4, T(JAUNE, 1)); } else if (k === 3) { t.rect(x + 7, 203, 4, 6, BL); poly(t, ellipse(x + 8, 202, 6, 4), T(ROUGE, .6)); t.pt(x + 6, 201, BL); t.pt(x + 10, 202, BL); } else { t.rect(x + 5, 196, 3, 13, BL); t.rect(x + 10, 198, 3, 11, BL); t.vl(x + 6, 198, 206, T(ROUGE, .9)); } contour(t, x - 1, 189, 18, 25); void c; };
  [1146, 1170, 1194, 1218, 1404].forEach((x, i) => bocal(x, i));
  for (const [x, c] of [[214, JAUNE], [236, CYAN], [1597, ROUGE]]) { piece(t, spline([[x, 252], [x, 214], [x + 5, 206], [x + 13, 206], [x + 18, 214], [x + 18, 252]], 5), INOX, { r: 9, amb: .3, bord: N }); rectF(t, x + 1, 222, 17, 8, (X, Y, o, u) => T(c, .75 - Math.abs(u - 6) * .04)); t.rect(x + 6, 201, 6, 5, T(INOX, .4)); }
  // les affiches (texte lisible), le plan d'évacuation
  const aff = (x, y, l, h, f) => { rectF(t, x, y, l, h, (X, Y, o, u, v) => T(VIO, .12 + v / h * .16)); contour(t, x - 1, y - 1, l + 1, h + 1); f(x, y); };
  void aff;
  for (const [cx, a, b] of [[560, 'ZONE', 'A'], [1100, 'ZONE', 'B'], [1480, 'ZONE', 'C']]) { rectF(t, cx - 22, 42, 44, 44, (X, Y, o, u, v) => T(VIO, .14 + v * .003)); contour(t, cx - 23, 41, 45, 45); texteC(t, a, cx, 48, T(VIO, .85), 2); texteC(t, b, cx, 62, BL, 4); }
  // gaines rectangulaires à brides, au-dessus des piliers, étiquettes jaunes
  for (const [x, l] of [[528, 64], [1068, 64], [1448, 64]]) { rectF(t, x, 26, l, 11, (X, Y, o, u, v) => T(INOX, (v < 2 ? .85 : v > 8 ? .16 : .5) + (u % 16 < 2 ? .2 : 0))); }
}
const RANGS = [292, 344, 410, 494, 601];
function sol(t) {
  rectF(t, 0, SOL, L, H - SOL, (x, y) => {
    if (y < SOL + 7) return T(INOX, y < SOL + 2 ? .1 : .3);
    // des dalles de résine : quatre rangs, joints fins, chaque dalle un ton
    const rg = RANGS.findIndex(q => y < q), h0 = rg ? RANGS[rg - 1] : SOL, jx = (x + (rg & 1) * 96) % 192, c = Math.floor((x + (rg & 1) * 96) / 192);
    let v = .6 - (y - SOL) * .00022 + (hacher(c, rg, 312) - .5) * .05;
    if (y === h0 || jx < 1) v -= .16; else if (y === h0 + 1 || jx < 2) v += .1;
    if (hacher(x >> 2, y >> 1, 313) > .9965) v += (hacher(x >> 2, y, 314) - .5) * .16;
    return T(SOLR, v);
  });
  // la bande de circulation, les grilles, les rails du chariot de service
  for (const y of [300, 592]) rectF(t, 0, y, L, 3, (x, Y, o) => (x % 48 < 34 ? mix(o, T(JAUNE, .75), .7) : 0));
  for (const x of [470, 1000, 1390, 1770]) { rectF(t, x, 268, 62, 18, (X, Y, o, u, v) => (u < 2 || v < 2 ? T(INOX, .85) : u > 59 || v > 15 ? T(INOX, .2) : v % 4 < 2 ? N : T(INOX, .4))); }
}
let FOND = null, SPR = null, EAU = null, EAUG = null, GEANT = null, DAL = null, OMB = null, SAV = null, CAP = null, VEN = null, VIOL2 = null;
function peindre() {
  const t = new Toile(L, H); mur(t); baies(t);
  SPR = [0, 1, 2, 3, 4, 5].map(k => dormeur(k, CORPS, T(VIO, .02))); EAU = CUV.map((c, i) => cuve(c[2], c[3], VIO, 320 + i)); EAUG = cuve(GROS[2], GROS[3], VIO, 330);
  // le Sujet 7 : tout ce qu'ils n'ont pas su séparer
  GEANT = objet(200, 156, g => { const o = { r: 16, amb: .2, bord: 0, lum: [-.5, -.5, .45] }, P = (p, r = 16) => piece(g, spline(p, 7), CORPS, { ...o, r, detail: (x, y) => (fbm(x * .05, y * .07, 3, 331) - .5) * .24 }), B = (p, r = 9) => piece(g, ruban(p, 8), CORPS, { ...o, r });
    B([[52, 60, 7], [24, 44, 7], [16, 16, 2]]); B([[128, 50, 6], [150, 22, 8], [146, -4, 5]]); B([[142, 56, 6], [172, 38, 7], [178, 12, 3]]);
    B([[40, 100, 14], [14, 118, 10], [20, 150, 8]], 10); B([[160, 96, 13], [186, 112, 9], [180, 146, 7]], 10); P([[30, 96], [52, 66], [100, 54], [150, 66], [172, 96], [164, 140], [120, 156], [70, 156], [36, 138]], 30);
    P([[52, 58], [76, 32], [112, 28], [140, 48], [138, 78], [104, 96], [66, 88]], 22); for (let i = 0; i < 7; i++) piece(g, [[72 + i * 9, 78], [80 + i * 9, 78], [76 + i * 9, 87 + (i & 1) * 3]], INOX, { r: 3, amb: .3 });
    cerner(g, T(VIO, .02));
    for (const [a, b, c, d] of [[96, 28, 92, 96], [34, 110, 84, 156], [120, 90, 166, 130]]) { const n = 14; for (let i = 0; i < n; i++) { const x = a + (c - a) * i / n, y = b + (d - b) * i / n; trait(g, x, y, a + (c - a) * (i + 1) / n, b + (d - b) * (i + 1) / n, T(VIO, .02)); trait(g, x - 4, y + 2, x + 4, y - 1, T(VIO, .85)); } }
  });
  for (const [x, y, l, h] of CUV) { t.rect(x, y, l, h, T(VIO, .3)); socle(t, x, y, l, h); } { const [x, y, l, h] = GROS; rectF(t, x - 38, y - 2, l + 76, h + 2, T(NOIRB, .2)); t.rect(x, y, l, h, T(VIO, .3)); for (const X of [x - 14, x + l]) piece(t, [[X, y - 2], [X + 14, y - 2], [X + 14, y + h], [X, y + h]], INOX, { r: 6, amb: .3, bord: N, detail: (a, b) => (b % 20 < 2 ? .2 : 0) }); }
  cadres(t); piliers(t); meubles(t); sol(t);
  // le pupitre et les écrans fixes de la baie 2 et de la baie 3
  for (const [x, l] of [[720, 144], [1236, 86]]) { piece(t, [[x, 222], [x + 8, 208], [x + l - 8, 208], [x + l, 222], [x + l, 254], [x, 254]], INOX, { r: 5, amb: .34, bord: N }); ombre(t, x + l / 2, 256, l / 2 + 8, 8, .5); for (let i = 0; i < l / 9 - 2; i++) rectF(t, x + 9 + i * 9, 212, 6, 4, T([CYAN, VIO, JAUNE, ROUGE][(i * 3) % 4], .5)); }
  // LA LUMIÈRE
  const S = []; for (let i = 0; i < 12; i++) S.push({ x: 80 + i * 160, y: 20, rx: 92, ry: 150, c: [.4, .42, .44], k: .8 }, { x: 80 + i * 160, y: 420, rx: 96, ry: 170, c: [.26, .27, .3], k: .8 });
  S.push({ x: 300, y: 250, rx: 300, ry: 70, c: [.2, .02, .42], k: .8 }, { x: 1655, y: 256, rx: 180, ry: 80, c: [.26, .02, .5], k: .9 }, { x: 830, y: 252, rx: 240, ry: 50, c: [.1, .02, .2], k: .8 });
  eclairer(t, (x, y) => (y < SOL ? [.66, .72, .8] : [.66, .69, .76]), S, { n: 44, grain: 0, garder: (x, y) => !(y > 6 && y < 18 && t.px[y * L + x] === BL) && !CUV.some(c => x >= c[0] && x < c[0] + c[2] && y >= c[1] && y < c[1] + c[3]) });
  reflet(t, SOL + 6, 90, .26);
  // les dalles du plafond se reflètent, longues et franches
  for (let i = 0; i < 12; i++) for (let k = 0; k < 3; k++) { const l = 84 - k * 22; rectF(t, 80 + i * 160 - l / 2 + (k * 7), 322 + k * 44, l, 13 - k * 3, (x, y, o) => mix(o, BL, .2 - k * .045)); } for (let i = 0; i < 12; i++) lueur(t, 80 + i * 160, 300, 70, 26, FROID, .16, 5);
  for (const c of CUV) lueur(t, c[0] + c[2] / 2, 268, 60, 20, VIOL, .34, 6); lueur(t, 1655, 274, 150, 30, VIOL, .5, 8);
  FOND = t;
  DAL = lampe(t, c => { for (const k of [4, 9]) { rectF(c, k * 160 + 28, 7, 104, 11, T(INOX, .45)); for (let y = 26; y < 330; y++) for (let x = k * 160 - 20; x < k * 160 + 180; x++) { const d = 1 - Math.abs(x - k * 160 - 80) / 100; if (d > 0 && !dansBaie(x, y)) c.px[y * L + x] = mix(c.px[y * L + x], N, Math.ceil(d * 6) / 6 * .34); } } });
  VIOL2 = lampe(t, c => { lueur(c, 300, 262, 280, 40, VIOL, .4, 8); lueur(c, 1655, 266, 200, 50, VIOL, .5, 8); });
  CAP = objet(58, 78, g => { barreau(g, 29, 0, 29, 14, 3, 3, INOX, N); piece(g, [[12, 12], [46, 12], [50, 20], [8, 20]], INOX, { r: 4, bord: N }); piece(g, spline([[8, 20], [50, 20], [52, 48], [44, 68], [14, 68], [6, 48]], 5), VIO, { r: 16, amb: .3, bord: N }); const s = SPR[5]; for (let y = 0; y < 50; y++) for (let x = 0; x < 32; x++) { const q = s.px[(20 + y * 2) * 64 + x * 2]; if (q) g.pt(14 + x, 20 + y, q); } g.rect(13, 26, 3, 28, T(VIO, .95)); g.rect(18, 26, 1, 20, T(VIO, .8)); piece(g, [[10, 66], [48, 66], [44, 75], [14, 75]], INOX, { r: 4, bord: N }); });
  SAV = [0, 1].map(k => objet(40, 104, g => { const R = NOIRB, o = { r: 7, amb: .2, bord: 0 }; piece(g, spline([[8, 104], [10, 52], [14, 34], [27, 34], [31, 52], [33, 104]], 5), rampe(['#1c1836', '#4a4470', '#8a86a8'], 8), o); piece(g, spline([[13, 22], [14, 10], [21, 6], [29, 10], [29, 24], [21, 32]], 5), R, o); piece(g, k ? [[26, 52], [38, 48], [40, 66], [28, 70]] : [[4, 50], [12, 46], [16, 64], [8, 68]], BLANC, { r: 3, amb: .2 }); g.rect(k ? 24 : 14, 16, 5, 2, T(CYAN, .8)); }));
  VEN = [0, 1, 2, 3].map(k => objet(34, 34, g => { poly(g, ellipse(17, 17, 16, 16), T(INOX, .12), T(INOX, .8)); for (let b = 0; b < 4; b++) { const a = k * TAU / 16 + b * TAU / 4; poly(g, [[17, 17], [17 + Math.cos(a) * 14, 17 + Math.sin(a) * 14], [17 + Math.cos(a + .6) * 14, 17 + Math.sin(a + .6) * 14]], T(INOX, .5 + b * .08)); } poly(g, ellipse(17, 17, 3, 3), T(INOX, .9)); for (const y of [9, 17, 25]) g.hl(2, 31, y, T(INOX, .3)); }));
  OMB = 1;
}
// un bras mécanique : épaule fixe, main visée (deux segments)
function bras(t, x, y, mx, my, l1, l2, sens) {
  const d = Math.min(l1 + l2 - 1, Math.hypot(mx - x, my - y)), a = Math.atan2(my - y, mx - x), b = Math.acos(borne((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)) * sens, ex = x + Math.cos(a + b) * l1, ey = y + Math.sin(a + b) * l1;
  barreau(t, x, y, ex, ey, 8, 6, INOX, N); barreau(t, ex, ey, mx, my, 5, 4, INOX, N); rotule(t, x, y, 10, INOX, N); rotule(t, ex, ey, 7, JAUNE, N); rotule(t, mx, my, 4, INOX, N); t.rect(mx - 1, my + 3, 3, 8, T(INOX, .9)); return [mx, my + 11];
}
export function creer() {
  bruitF(); if (!FOND) peindre();
  const t = new Toile(L, H), px = t.px;
  const vitre = (s, x, y, a, b, voile, k) => { x = Math.round(x); for (let j = 0; j < s.h; j++) { const Y = y + j; if (Y < HAUT || Y >= BAS) continue; for (let i = 0; i < s.l; i++) { const X = x + i, c = s.px[j * s.l + i]; if (c && X >= a && X < b && !((X - a - 116) % 118 < 5 && X > a + 100)) px[Y * L + X] = k ? mix(c, voile, k) : c; } } };
  return { image(s) {
    t.copier(FOND);
    VIOL2.poser(t, .5 + .4 * Math.sin(s * .9)); const g = gresille(s, 4, .13); if (g < 1) DAL.poser(t, 1 - g);
    // baie 2 : des savants passent en ombre, derrière les bras
    for (let i = 0; i < 3; i++) { const v = i & 1 ? -1 : 1, p = ((s * (17 + i * 4) + i * 260) % 620), x = v > 0 ? 540 + p : 1100 - p; vitre(SAV[i & 1], x, 96 + Math.round(Math.abs(Math.sin(s * 5 + i)) * 2), 594, 1066, T(NOIRB, .3), .25 + i * .1); }
    for (let i = 0; i < 2; i++) { const p = (s * 14 + i * 300) % 520, x = i ? 1100 + p : 1460 - p; vitre(SAV[i], x, 100, 1134, 1446, T(NOIRB, .3), .35); }
    // les cuves : le liquide, le dormeur qui flotte, les bulles, le verre
    CUV.forEach(([x, y, l, h, k], i) => { blit(t, EAU[i], x, y); const S = SPR[k], dy = Math.sin(s * .8 + i * 1.7) * 4, dx = Math.sin(s * .5 + i) * 2, X = Math.round(x + l / 2 - 32 + dx), Y = Math.round(y + h - 128 + dy); for (let a = Y + 10; a < y + 14; a++) t.rect(X + 32 + Math.sin(a * .2 + s) * 2, a, 2, 1, N); for (let j = 0; j < 124; j++) { const q = Y + j; if (q < y || q >= y + h) continue; for (let z = 0; z < 64; z++) { const c = S.px[j * 64 + z], w = X + z; if (c && w >= x && w < x + l) px[q * L + w] = c; } } bulles(t, x, y, l, h, 12, s, 340 + i, T(VIO, .85)); refletCuve(t, x, y, l, h, BL); t.rect(x, y, l, 2, T(VIO, .9)); });
    // le Sujet 7 : il respire ; toutes les neuf secondes, il ouvre un œil
    { const [x, y, l, h] = GROS, X = x + 3, Y = Math.round(y + 6 + Math.sin(s * .7) * 3); blit(t, EAUG, x, y); for (const u of [44, 100, 150]) for (let a = y; a < Y + 60; a++) t.rect(x + u + Math.sin(a * .08 + s + u) * 4, a, 3, 1, N); for (let j = 0; j < GEANT.h; j++) { const q = Y + j; if (q >= y + h) break; for (let z = 0; z < 200; z++) { const c = GEANT.px[j * 200 + z]; if (c) px[q * L + X + z] = c; } } const p = s % 9, o = p > 6 ? Math.min(1, (p - 6) * 4) * Math.min(1, (9 - p) * 4) : 0, r = Math.round(o * 6); if (r > 0) { for (const [a, b, m] of [[82, 56, 1], [116, 58, .7]]) { const R = Math.max(1, Math.round(r * m)); for (let j = -R; j <= R; j++) t.rect(X + a - 10 * m + Math.abs(j), Y + b + j, 20 * m - Math.abs(j) * 2, 1, T(JAUNE, .9)); t.rect(X + a - 1 + Math.sin(s * 2) * 3, Y + b - R, 3, R * 2 + 1, N); halo(t, X + a, Y + b, 16, hx('#ffcf4a'), .5 * o); } } else for (const [a, b] of [[82, 56], [116, 58]]) t.rect(X + a - 8, Y + b, 16, 2, N); bulles(t, x, y, l, h, 34, s, 350, T(VIO, .85)); refletCuve(t, x, y, l, h, BL); }
    t.rect(1624, 217, 84, 20, N); t.rect(1625, 218, 82, 18, T(VIO, .12)); texteC(t, 'SUJET 7', 1666, 222, o7(s), 2);
    // baie 2 : la capsule sur sa table, les deux bras qui la cousent
    { const x = 800; piece2(t, x); const a = s * 1.1, m1 = [x - 26 + Math.sin(a) * 22, 128 + Math.sin(a * 2.3) * 7], m2 = [x + 40 + Math.sin(a * .8 + 2) * 20, 122 + Math.cos(a * 1.7) * 8]; const q = bras(t, 690, 58, m1[0], m1[1], 66, 74, -1); bras(t, 926, 58, m2[0], m2[1], 74, 72, 1); gerbe(t, q[0], q[1], s, 3, { per: 1.1, n: 12, v: 70, c: [0xffffffff, hx('#d8f4ff'), hx('#a04cff')] }); if (hacher(Math.floor(s * 16), 2, 351) > .5) halo(t, q[0], q[1], 14, hx('#a8c8ff'), .7); }
    // baie 3 : le grand écran, la double hélice qui tourne, A + B = 1
    { const X = 1244, Y = 60, l = 150, h = 96; t.rect(X - 4, Y - 4, l + 8, h + 8, N); t.rect(X - 3, Y - 3, l + 6, h + 6, T(INOX, .5)); t.rect(X, Y, l, h, T(CYAN, .03)); for (let y = 0; y < h; y += 12) t.hl(X, X + l - 1, Y + y, T(CYAN, .14)); for (let x = 0; x < l; x += 15) t.vl(X + x, Y, Y + h - 1, T(CYAN, .14)); for (let x = 0; x < l - 12; x += 1) { const a = x * .11 + s * 1.6, y1 = Math.sin(a) * 20, z = Math.cos(a); if (x % 6 === 0) t.vl(X + 6 + x, Y + 34 - Math.abs(y1), Y + 34 + Math.abs(y1), T(CYAN, .3)); t.rect(X + 6 + x, Y + 33 + y1, 2, z > 0 ? 3 : 2, z > 0 ? T(VIO, .85) : T(VIO, .5)); t.rect(X + 6 + x, Y + 33 - y1, 2, z > 0 ? 2 : 3, z > 0 ? T(CYAN, .5) : T(CYAN, .85)); } texteC(t, 'A + B   1', X + l / 2, Y + 66, T(CYAN, .95), 3); t.rect(X + 94, Y + 70, 9, 3, T(CYAN, .95)); t.rect(X + 94, Y + 76, 9, 3, T(CYAN, .95)); const p = (s * .16) % 1; t.rect(X + 10, Y + 87, l - 20, 4, T(CYAN, .2)); t.rect(X + 10, Y + 87, (l - 20) * p, 4, T(VIO, .8)); halo(t, X + l / 2, Y + h / 2, 70, hx('#1a90a8'), .12); }
    // les écrans de mesure sur le pupitre de la baie 2
    for (let k = 0; k < 3; k++) { const X = 958 - 356 + k * 30, Y = 66 + k * 0; void Y; const y0 = 60 + k * 36; t.rect(602, y0, 66, 30, N); t.rect(604, y0 + 2, 62, 26, T(CYAN, .05)); for (let x = 0; x < 60; x++) { const a = x * .24 - s * (3 + k), v = k === 0 ? (Math.sin(a) > .92 ? -9 : Math.sin(a + .4) > .95 ? 5 : 0) : k === 1 ? Math.sin(a) * 7 : Math.sin(a) * Math.sin(a * .37) * 9; t.rect(605 + x, y0 + 15 + v, 1, 2, k === 0 ? T(ROUGE, .7) : k === 1 ? T(CYAN, .8) : T(VIO, .8)); } void X; }
    // LE CHARIOT : une capsule glisse sur le rail du plafond, d'un bout à l'autre
    t.rect(0, 30, L, 3, T(INOX, .25)); t.rect(0, 30, L, 1, T(INOX, .8)); for (let i = 0; i < 3; i++) { const p = ((s * 34 + i * 690) % 2070) - 70, a = Math.sin(s * 1.4 + i) * 2; if (PIL.some(c => Math.abs(p + 29 - c) < 0)) continue; blit(t, CAP, p + a, 32); halo(t, p + 29 + a, 74, 34, VIOL, .16); }
    // ventilateurs, voyants, gyrophare discret du sas
    for (const x of [543, 1083, 1463]) blit(t, VEN[Math.floor(s * 14) & 3], x, 100);
    for (let i = 0; i < 70; i++) { const x = 86 + (i * 26.4 | 0), on = hacher(i, Math.floor(s * 2 + i * .3), 352) > .5; if (PIL.some(c => Math.abs(x - c) < 34)) continue; t.rect(x, 217, 3, 2, on ? T([CYAN, VIO, JAUNE][i % 3], .85) : T(INOX, .3)); }
    { const a = .5 + .5 * Math.sin(s * 3); t.rect(1868, 62, 12, 6, T(ROUGE, .3 + a * .6)); halo(t, 1874, 65, 20, hx('#ff4a4a'), a * .5); }
    // la vapeur des grilles, la goutte du joint
    for (const [i, x] of [[0, 500], [1, 1030], [2, 1420], [3, 1800]]) { const k = Math.sin(s * .8 + i * 1.9); if (k > -.2) panache(t, { x, y: 274, h: 66, l0: 16, l1: 30, vent: .25, R: VAP, vit: 36, g: i, opa: .22 + .16 * k }, s); }
    { const p = (s % 1.7) / 1.7; if (p < .55) t.rect(1062, 38 + p * p * 700, 2, 4, T(VIO, .85)); else { const q = (p - .55) * 2.2; t.hl(1063 - q * 12, 1063 + q * 12, 252, mix(T(VIO, .8), T(SOLR, .6), q)); } }
    return t;
  } };
}
const o7 = s => (s % 9 > 6 ? T(JAUNE, .9) : T(VIO, .6));
let TAB = null; function piece2(t, x) { if (!TAB) TAB = objet(150, 74, g => { piece(g, [[6, 44], [144, 44], [138, 56], [12, 56]], INOX, { r: 4, amb: .4, bord: N }); for (const a of [26, 112]) piece(g, [[a, 56], [a + 12, 56], [a + 12, 74], [a, 74]], INOX, { r: 4, bord: N }); piece(g, spline([[16, 44], [20, 22], [44, 12], [104, 12], [130, 22], [134, 44]], 6), VIO, { r: 18, amb: .3, bord: N }); const s = SPR[2]; for (let y = 0; y < 30; y++) for (let u = 0; u < 100; u++) { const c = s.px[Math.min(123, u * 1.2 | 0) * 64 + (62 - y * 2)]; if (c) g.pt(26 + u, 13 + y, c); } for (let u = 0; u < 90; u++) g.pt(32 + u, 17, T(VIO, .95)); });
  const X = x - 75, Y = 132; blit(t, TAB, X, Y); }
const VAP = rampe(['#8a9ab4', '#bccbd8', '#e4eef2', '#ffffff'], 6);
void cable; void cerner; void voiler; void OMB; void parapluie; void texte;
