// ---------------------------------------------------------------------------
// LE PARVIS DU PALAIS — chapitre 10, bord droit du patchwork. Tout ce que Kael
// a gardé pour lui : du marbre noir, de l'argent, et sa propre image.
//
// LUMIÈRE (déclarée d'abord) : la GRANDE PORTE entrouverte, à droite, or pâle,
// qui coule sur les marches et le tapis ; en contre-jour, un ciel magenta fait
// de morceaux de ciels cousus ensemble, dont les coutures luisent.
//
// MATIÈRES : marbre noir veiné d'argent, argent poli, basalte des flèches,
// velours des bannières, brocart du tapis, vitraux violets, feu d'Umbra.
//
// CE QUI BOUGE : l'aiguille géante qui recoud le ciel et son fil, les coutures
// qui battent, les bannières, les quatre feux violets, la porte qui respire et
// ses rais, les vitraux, la fêlure lumineuse des statues, les corbeaux, les
// cendres, les morceaux de mondes qui dérivent, la brume, les éclairs au loin.
// ---------------------------------------------------------------------------
import { Toile, W, H, SOL, TAU, fbm, hacher, lisse, borne, hx, mix, plus, rampe, T, rectF, poly, trait, spline, ruban, ellipse, tourner, piece, vBlocs, eclairer, lueur, ombre, lampe, halo, objet, cerner, blit, etoffe, panache, bruitF, flamme, FEUV, brume, parapluie, persp } from './umbra_kit.js';

export const BORNES = [50, 310, 910, 588];
export const SORTIE = [830, 300, 960, 588], OBSTACLES = [], ETAT = {};
const N = hx('#07050b'), BL = hx('#ffffff');
const MAR = rampe(['#08070d', '#14121c', '#23202f', '#383448', '#5a566c', '#8e8ca2'], 20), ARG = rampe(['#1c1a28', '#4a4a5e', '#8a8ca2', '#c6cad8', '#ffffff'], 16), MAG = rampe(['#1e0828', '#4a1048', '#8a1e66', '#cc3e80', '#f47e92', '#ffc8a8'], 24);
const VIO = rampe(['#14051e', '#3c1066', '#7a2cc0', '#b868ff', '#ecd0ff'], 16), OR = rampe(['#3a2010', '#8a5a20', '#d8a040', '#ffdc84', '#fff8dc'], 14), VEL = rampe(['#14040e', '#360a22', '#661238', '#9c2450', '#d65a78'], 14);
const DORE = hx('#ffd080'), VIOL = hx('#a83cff'), FIL = hx('#ff9ae0');
const PORTE = { x: 820, y0: 74, l: 84 };

// ---- le ciel recousu -----------------------------------------------------------------
const GER = Array.from({ length: 13 }, (_, i) => [hacher(i, 0, 601) * 1000 - 20, hacher(i, 1, 601) * 270 - 20, i]), COUT = [];
function ciel(t) {
  const teintes = ['#8a2a7a', '#e85a7a', '#4a2a9a', '#a8306a', '#ff9a7a', '#5a1e6e', '#3a4ab0', '#c83a9a'].map(hx), id = new Uint8Array(W * 260);
  for (let y = 0; y < 260; y++) for (let x = 0; x < W; x++) { const X = x + (fbm(x * .02, y * .02, 3, 602) - .5) * 60, Y = y + (fbm(x * .02 + 9, y * .02, 3, 603) - .5) * 60; let a = 1e9, k = 0; for (const [gx, gy, i] of GER) { const d = Math.hypot(X - gx, (Y - gy) * 1.4); if (d < a) { a = d; k = i; } } id[y * W + x] = k; }
  rectF(t, 0, 0, W, 260, (x, y) => { const k = id[y * W + x], a = k * 1.3, u = x * Math.cos(a) + y * Math.sin(a), v = -x * Math.sin(a) + y * Math.cos(a), n = fbm(u * .006, v * .024, 4, 604 + k), base = T(MAG, .12 + y / 260 * .42 + (n - .5) * .7 + (hacher(k, 0, 605) - .5) * .2); return mix(base, teintes[k % 8], .5 + (n > .56 ? .1 : 0)); });
  for (let y = 1; y < 258; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; if (id[i] !== id[i + 1] || id[i] !== id[i + W]) COUT.push([x, y, id[i] !== id[i + 1] ? 1 : 0]); }
  for (const [x, y] of COUT) { t.rect(x - 2, y - 2, 5, 5, mix(t.lire(x, y), N, .55)); } for (const [x, y] of COUT) t.rect(x, y, 2, 2, T(MAG, .1));
}
function points(t) { let n = 0; for (const [x, y, v] of COUT) { if (n++ % 22) continue; if (v) { trait(t, x - 9, y - 2, x + 9, y + 3, N, 3); trait(t, x - 9, y - 3, x + 9, y + 2, FIL, 2); } else { trait(t, x - 2, y - 9, x + 3, y + 9, N, 3); trait(t, x - 3, y - 9, x + 2, y + 9, FIL, 2); } } }
// ---- le palais ---------------------------------------------------------------------------
const VITR = [];
function lancette(t, x, y, l, h) { VITR.push([x, y, l, h]); const P = spline([[x - l / 2, y + h], [x - l / 2, y + l * .6], [x, y - l * .5], [x + l / 2, y + l * .6], [x + l / 2, y + h]], 6); poly(t, P.map(([a, b]) => [x + (a - x) * 1.5, y + h / 2 + (b - y - h / 2) * 1.12]), T(ARG, .35), N); poly(t, P, (a, b) => T(VIO, .5 + (Math.abs(a - x) < 1 || (b - y | 0) % 14 === 0 ? -.4 : 0) + ((a * 3 + b * 5) % 11 < 3 ? .16 : 0) - (b - y) / h * .16), N); }
function palais(t) {
  const P = (p, r, o = {}) => piece(t, p, MAR, { r, amb: .22, bord: N, lum: [-.6, -.3, .6], detail: (x, y) => vBlocs(x, y, 30, 15, 611, .7) * .5 - .25, ...o });
  // les flèches, de l'arrière vers l'avant
  for (const [x, l, h, y0] of [[576, 20, 150, 110], [630, 26, 190, 70], [936, 34, 250, 30], [700, 30, 240, 30]]) { P([[x - l, 252], [x - l, y0], [x + l, y0], [x + l, 252]], 12); piece(t, [[x - l - 5, y0 + 2], [x, y0 - h * .55], [x + l + 5, y0 + 2]], MAR, { r: 12, amb: .24, bord: N, lum: [-.7, -.2, .6], detail: (X, y) => ((y | 0) % 9 < 1 ? -.14 : 0) }); rectF(t, x - l - 5, y0, l * 2 + 10, 5, (X, y, o, u, v) => T(ARG, v < 1 ? .8 : .35)); for (let y = y0 + 22; y < 190; y += 58) lancette(t, x, y, l * .5, 30); }
  // le corps central, l'arc de la porte
  P([[728, 252], [728, 52], [PORTE.x, -16], [912, 52], [912, 252]], 12); rectF(t, 728, 50, 184, 5, (x, y, o, u, v) => (Math.abs(x - PORTE.x) < 60 ? 0 : T(ARG, v < 1 ? .9 : .4)));
  const arc = k => spline([[PORTE.x - 42 * k - 6, 236], [PORTE.x - 42 * k - 6, 126 - (k - 1) * 10], [PORTE.x - 26 * k, 92 - (k - 1) * 26], [PORTE.x, 70 - (k - 1) * 46], [PORTE.x + 26 * k, 92 - (k - 1) * 26], [PORTE.x + 42 * k + 6, 126 - (k - 1) * 10], [PORTE.x + 42 * k + 6, 236]], 8);
  for (const [k, R, v] of [[1.52, ARG, .5], [1.42, MAR, .5], [1.3, ARG, .3], [1.22, MAR, .3], [1.1, ARG, .75]]) poly(t, arc(k), (x, y) => T(R, v - (x - PORTE.x) / 200 + (((Math.atan2(y - 130, x - PORTE.x) * 14) | 0) % 3 === 0 && R === MAR ? .14 : 0)), N);
  poly(t, arc(1), (x, y) => { const d = Math.abs(x - PORTE.x + 6); if (d < 13) return T(OR, 1 - d * .02 - (y < 110 ? .1 : 0)); const u = (x + 1000) % 22, v = (y | 0) % 30; return u < 2 || v < 2 ? T(ARG, .62) : Math.abs(u - 11) + Math.abs(v - 15) < 6 ? T(OR, .5 - d * .004) : T(MAR, .34 + (d < 18 ? .3 : 0)); }, N);
  parapluie(t, PORTE.x, 38, 24, ARG, {});
  for (const x of [748, 892]) { piece(t, [[x - 9, 66], [x + 9, 66], [x + 11, 244], [x - 11, 244]], MAR, { r: 8, amb: .3, bord: N, detail: X => (Math.abs(((X - x + 90) % 6) - 3) < 1 ? -.16 : 0) }); for (const y of [62, 236]) piece(t, [[x - 14, y], [x + 14, y], [x + 12, y + 9], [x - 12, y + 9]], ARG, { r: 4, amb: .35, bord: N }); }
}
// ---- LUI, sans visage : une statue (180 de haut), posée sur son socle ----------------------------
const FISS = [];
function statue(t, cx, yb, k, m) {
  const Q = p => p.map(([x, y, w]) => [cx + x * k * m, yb + y * k, w === undefined ? undefined : w * k]), o = { r: 9 * k, amb: .24, bord: N, lum: [.55, -.45, .6] }, P = (p, R = MAR, e = {}) => piece(t, Q(p), R, { ...o, ...e }), B = (p, R = MAR, e = {}) => piece(t, ruban(Q(p), 8), R, { ...o, ...e });
  const pl = (x, y) => Math.sin((x - cx) * .42 / k + (y - yb) * .012) * .16;
  // la chevelure derrière, le manteau, la robe à grands plis
  B([[-10, -166, 12], [-26, -134, 14], [-30, -86, 12], [-38, -44, 5]], MAR, { detail: pl }); B([[10, -166, 12], [25, -134, 13], [30, -84, 11], [40, -50, 4]], MAR, { detail: pl });
  P(spline([[-26, -128], [0, -136], [26, -128], [32, -84], [40, -20], [46, 0], [-46, 0], [-40, -20], [-32, -84]], 6), MAR, { r: 20 * k, detail: (x, y) => pl(x, y) + (y > yb - 5 * k ? .2 : 0) });
  P(spline([[-14, -124], [14, -124], [16, -60], [22, 0], [-22, 0], [-16, -60]], 5), MAR.map(c => mix(c, ARG[6], .16)), { r: 12 * k, detail: (x, y) => pl(x * 1.4, y) });
  for (const s of [-1, 1]) { P([[s * 12, -134], [s * 40, -142], [s * 46, -122], [s * 34, -108], [s * 16, -116]], ARG, { r: 7 * k, amb: .16 }); P([[s * 34, -138], [s * 52, -158], [s * 45, -122]], ARG, { r: 4 * k, amb: .16 }); B([[s * 34, -118, 8], [s * 33, -96, 7.5], [s * 8, -82, 6]], MAR); }
  // l'épée, plantée devant lui
  P([[-5, -78], [5, -78], [6, -8], [0, 4], [-6, -8]], ARG, { r: 4 * k, amb: .3 }); P([[-20, -82], [20, -82], [16, -75], [-16, -75]], ARG, { r: 3 * k }); B([[0, -82, 3], [0, -104, 3]], ARG); P(ellipse(0, -106, 5, 5, 14), VIO, { r: 5 * k }); for (const s of [-1, 1]) P(ellipse(s * 4, -88 + s, 7, 5, 14), MAR, { r: 5 * k, amb: .36 });
  // la tête : un ovale lisse, rien dessus ; les mèches, la couronne fondue
  P(spline([[-13, -160], [-11, -175], [0, -182], [11, -175], [13, -160], [8, -146], [0, -138], [-8, -146]], 6), ARG, { r: 11 * k, amb: .3 });
  B([[-5, -181, 3], [-14, -168, 4], [-17, -140, 4.5], [-15, -106, 1]], ARG, { amb: .1, plat: -.24 }); B([[5, -181, 3], [14, -168, 4], [17, -138, 4.5], [17, -100, 1]], ARG, { amb: .1, plat: -.24 }); for (const [x, h] of [[-12, 13], [-6, 19], [0, 25], [6, 19], [12, 13]]) P([[x - 3.6, -176], [x + 3.6, -176], [x * 1.25, -178 - h]], ARG, { r: 3 * k, amb: .4 });
  // la fêlure par où passe la lumière
  let x = cx + 3 * k * m, y = yb - 168 * k; const L = [[x, y]]; for (let i = 0; i < 13; i++) { x += (hacher(i, cx, 621) - .5) * 11; y += 5 + hacher(i, cx, 622) * 6; L.push([x, y]); } FISS.push(L); for (let i = 1; i < L.length; i++) trait(t, ...L[i - 1], ...L[i], N, 2);
}
function socle(t, cx, l) { ombre(t, cx, 268, l * .8, 9, .7); for (const [y, w, h] of [[252, l * .62, 14], [214, l * .46, 38], [207, l * .54, 8]]) piece(t, [[cx - w, y], [cx + w, y], [cx + w, y + h], [cx - w, y + h]], MAR, { r: 5, amb: .34, bord: N, detail: (x, yy) => (Math.abs(Math.sin(x * .05 + fbm(x * .03, yy * .05, 3, 623) * 7)) < .06 ? .2 : 0) }); rectF(t, cx - l * .3, 222, l * .6, 18, (x, y, o, u, v) => T(ARG, v < 1 || u < 1 ? .8 : v > 16 ? .2 : .4)); t.rect(cx - 14, 228, 28, 2, T(MAR, .1)); t.rect(cx - 18, 233, 36, 2, T(MAR, .1)); }
function sol(t) {
  rectF(t, 0, SOL, W, H - SOL, (x, y) => {
    if (y < SOL + 3) return N; const [X, Z] = persp(x, y, 480, -60), a = ((X + 4000) % 118), b = ((-Z * 1.5 + 4000) % 58), c = Math.floor((X + 4000) / 118), r = Math.floor((-Z * 1.5 + 4000) / 58), noir = (c + r) & 1;
    let v = noir ? .3 : .42; v += (hacher(c, r, 631) - .5) * .05; const ve = Math.abs(Math.sin(X * .018 + fbm(X * .012, Z * .03, 4, 632 + noir) * 9)); if (ve < .035) return T(ARG, .3); if (ve < .08) v += .09;
    if (a < 1.6 || b < 1.2) return T(ARG, .36); return T(MAR, v);
  });
  // LE TAPIS de brocart, tout droit vers la porte
  rectF(t, 0, 398, W, 106, (x, y, o, u, v) => { const b = Math.min(v, 105 - v); if (b < 3) return T(ARG, b < 1 ? .8 : .5); if (b < 6) return T(VEL, .1); if (b < 16) { const q = (x + 400) % 24; return Math.abs(q - 12) + Math.abs(b - 11) < 5 ? T(ARG, .62) : T(VEL, .3); } if (b < 18) return T(ARG, .4); const q = (x + 60) % 120 - 60, w = v - 53, d = Math.abs(q) / 46 + Math.abs(w) / 30; return Math.abs(d - 1) < .045 ? T(VEL, .8) : d < .3 && d > .2 ? T(VEL, .74) : T(VEL, .46 + (y % 4 === 0 ? -.05 : 0) + (d < 1 ? .05 : 0)); });
  for (let k = 0; k < 110; k++) { t.rect(k * 9, 396, 3, 2, T(ARG, .5)); t.rect(k * 9, 504, 3, 3, T(ARG, .3)); }
}
function marches(t) { // l'escalier noir : sept marches, nez d'argent
  for (let i = 0; i < 7; i++) { const y = 228 + i * 11, x0 = 716 - i * 17, d = 11; rectF(t, x0, y, W - x0, d, (x, Y, o, u, v) => (v < 2 ? T(ARG, v < 1 ? .88 : .5) : v < 5 ? T(MAR, .62) : T(MAR, .3 - (v - 5) * .02 + (x % 74 < 1 ? -.12 : 0)))); t.vl(x0 - 1, y, y + d - 1, N); } rectF(t, 598, 305, W - 598, 9, (x, y, o, u, v) => mix(o, N, .6 - v * .06));
  // la rampe : deux dés d'argent
  for (const [x, y] of [[700, 214], [602, 282]]) { piece(t, [[x - 13, y], [x + 13, y], [x + 11, y + 32], [x - 11, y + 32]], MAR, { r: 6, amb: .3, bord: N }); piece(t, [[x - 17, y - 6], [x + 17, y - 6], [x + 13, y + 3], [x - 13, y + 3]], ARG, { r: 4, amb: .34, bord: N }); }
}
let FOND = null, COUTK = null, PORTEK = null, VITK = null, FISK = null, BAN = null, CORB = null, DEB = null, AIG = null;
const FEUX = [[602, 276, 13, 38], [700, 208, 11, 32], [196, 198, 11, 32], [396, 198, 11, 32]];
function peindre() {
  const t = new Toile(W, H); ciel(t); points(t);
  // au loin : le patchwork en ruine, en silhouette
  rectF(t, 0, 190, 620, 62, (x, y) => (y > 226 - fbm(x * .02, 2, 4, 641) * 44 + ((x >> 4) % 3 === 0 ? -hacher(x >> 4, 1, 641) * 22 : 0) ? T(MAG, .1 + (y - 200) * .002) : 0));
  const S0 = t.px.slice(0, W * 226); palais(t);
  // la balustrade du parvis, deux pylônes à bannière
  rectF(t, 0, 226, 720, 5, (x, y, o, u, v) => T(ARG, v < 1 ? .75 : .3)); for (let x = 4; x < 716; x += 15) piece(t, spline([[x, 231], [x + 6, 231], [x + 8, 240], [x + 5, 246], [x + 7, 252], [x - 1, 252], [x + 1, 246], [x - 2, 240]], 3), MAR, { r: 4, amb: .3 }); sol(t); marches(t);
  for (const x of [196, 396]) { piece(t, [[x - 8, 34], [x + 8, 34], [x + 11, 262], [x - 11, 262]], MAR, { r: 7, amb: .28, bord: N, detail: (X, y) => ((y | 0) % 40 < 2 ? .2 : 0) }); piece(t, [[x - 50, 34], [x + 50, 34], [x + 46, 41], [x - 46, 41]], ARG, { r: 3, amb: .34, bord: N }); piece(t, [[x - 7, 34], [x, 4], [x + 7, 34]], ARG, { r: 5, bord: N }); piece(t, spline([[x - 19, 196], [x + 19, 196], [x + 12, 210], [x - 12, 210]], 4), ARG, { r: 5, amb: .3, bord: N }); piece(t, [[x - 18, 254], [x + 18, 254], [x + 22, 268], [x - 22, 268]], MAR, { r: 4, amb: .34, bord: N }); }
  for (const [x, m] of [[92, 1], [300, 1], [508, -1]]) { socle(t, x, 88); statue(t, x, 208, .86, m); }
  CM = new Uint8Array(W * 226); for (let i = 0; i < CM.length; i++) CM[i] = t.px[i] === S0[i] ? 1 : 0;
  eclairer(t, (x, y) => (y < SOL ? [.78, .68, .86] : [.8, .7, .95]), [{ x: PORTE.x, y: 170, rx: 130, ry: 120, c: [.7, .5, .2], k: .7 }, { x: 800, y: 330, rx: 250, ry: 90, c: [.95, .68, .34], k: .8 }, { x: 640, y: 450, rx: 380, ry: 80, c: [.4, .24, .12], k: .8 }, { x: 196, y: 290, rx: 130, ry: 50, c: [.4, .1, .7], k: .5 }, { x: 396, y: 290, rx: 130, ry: 50, c: [.4, .1, .7], k: .5 }], { n: 48, grain: 0 });
  // le marbre poli rend ce qu'il voit
  for (let y = 1; y < 130; y++) { const q = Math.ceil((1 - y / 130) * 8) / 8 * .3; for (let x = 0; x < W; x++) { const Y = 268 + y; if ((Y > 396 && Y < 506) || (x > 590 && Y < 316)) continue; const i = Y * W + x; t.px[i] = mix(t.px[i], t.px[Math.max(0, 266 - Math.round(y * 1.5)) * W + x], q); } }
  lueur(t, PORTE.x - 6, 160, 120, 130, DORE, .3); FOND = t;
  COUTK = lampe(t, c => { for (const [x, y] of COUT) for (const [a, b, k] of [[0, 0, 1], [1, 0, 1], [-1, 0, .45], [2, 0, .45], [0, -1, .45], [0, 1, .45]]) if (ciels(x + a, y + b)) c.pt(x + a, y + b, mix(c.lire(x + a, y + b), FIL, k)); });
  PORTEK = lampe(t, c => { lueur(c, PORTE.x - 6, 170, 170, 170, DORE, .4, 12); lueur(c, 790, 330, 290, 80, DORE, .36, 12); poly(c, [[PORTE.x - 16, 236], [PORTE.x + 6, 236], [PORTE.x - 130, 590], [PORTE.x - 420, 590]], (x, y, o) => plus(o, DORE, .16 * (1 - (y - 236) / 360))); });
  VITK = VITR.map(([x, y, l, h]) => lampe(t, c => { lueur(c, x, y + h / 2, l * 1.6, h, VIOL, .7); })); FISK = FISS.map(L => lampe(t, c => { for (let i = 1; i < L.length; i++) { trait(c, ...L[i - 1], ...L[i], T(VIO, .95), 1); lueur(c, ...L[i], 12, 12, VIOL, .3, 4); } }));
  BAN = objet(38, 118, g => { rectF(g, 0, 0, 38, 118, (x, y) => { if (y > 98 + Math.abs(((x % 19) - 9.5)) * 2) return 0; const b = Math.min(x, 37 - x); return b < 2 ? T(ARG, .75) : b < 4 ? T(VEL, .2) : T(VEL, .48 + Math.sin(x * .42) * .13 - y * .0008); }); parapluie(g, 19, 40, 14, ARG, {}); g.rect(8, 78, 22, 2, T(ARG, .7)); g.rect(11, 83, 16, 1, T(ARG, .6)); });
  CORB = [0, 1, 2].map(k => objet(22, 14, g => { const a = [-6, 0, 5][k]; poly(g, [[11, 6], [0, 6 + a], [7, 9]], N); poly(g, [[11, 6], [21, 6 + a], [15, 9]], N); poly(g, ellipse(11, 8, 4, 2), N); }));
  DEB = [0, 1, 2, 3].map(k => objet(60, 40, g => { const P = Array.from({ length: 8 }, (_, i) => { const a = i / 8 * TAU, r = .7 + hacher(i, k, 651) * .4; return [30 + Math.cos(a) * 25 * r, 24 + Math.sin(a) * 13 * r]; }); piece(g, P, MAG, { r: 9, amb: .06, bord: N }); if (k & 1) { rectF(g, 18, 4, 22, 20, (x, y, o, u, v) => T(MAG, u % 7 > 2 && v % 8 > 3 ? .55 : .16)); poly(g, [[15, 5], [29, -2], [43, 5]], T(MAG, .1)); } else for (const x of [18, 30, 40]) poly(g, [[x - 5, 18], [x, 4 + x % 5], [x + 5, 18]], T(MAG, .14)); }));
  AIG = 1;
}
export function creer() {
  bruitF(); if (!FOND) peindre();
  // le chemin de l'aiguille : le long d'une couture imaginaire, en travers du ciel
  const CH = spline([[-60, 90], [70, 34], [190, 92], [300, 26], [420, 98], [540, 36], [640, 70], [760, 10], [900, -40]], 26, false);
  const t = new Toile(W, H);
  return { image(s) {
    t.copier(FOND); COUTK.poser(t, .45 + .4 * Math.sin(s * 1.6)); const pk = .5 + .3 * Math.sin(s * .9) + .12 * Math.sin(s * 3.1); PORTEK.poser(t, pk); VITK.forEach((l, i) => l.poser(t, .4 + .5 * Math.sin(s * (1 + i * .13) + i * 2))); FISK.forEach((l, i) => l.poser(t, .5 + .5 * Math.sin(s * 1.9 + i * 1.4)));
    const libre = (x, y) => y < 224 && x >= 0 && x < W && y >= 0 && FOND.px[(y | 0) * W + (x | 0)] !== N;
    // éclairs muets dans un des morceaux de ciel
    { const k = Math.floor(s / 2.7), p = s / 2.7 - k; if (p < .09) { let x = 60 + hacher(k, 0, 661) * 460, y = 0; while (y < 190) { const a = x + (hacher(y, k, 662) - .5) * 26, b = y + 9; if (libre(x, y)) trait(t, x, y, a, b, BL, 2); x = a; y = b; } halo(t, x, 180, 60, hx('#ffb0e0'), .6); } }
    // morceaux de mondes qui dérivent au loin
    for (let i = 0; i < 5; i++) { const p = (s * (5 + i * 1.4) + i * 211) % 760 - 70, D = DEB[i % 4], y = 128 + (i * 37 % 62) + Math.sin(s * .6 + i) * 5; for (let v = 0; v < 40; v++) for (let u = 0; u < 60; u++) { const c = D.px[v * 60 + u], X = p + u | 0, Y = y + v | 0; if (c && Y < 222 && X >= 0 && X < 560 && ciels(X, Y)) t.px[Y * W + X] = c; } }
    // L'AIGUILLE : elle plonge, elle tire son fil
    { const n = CH.length - 1, q = (s * .075) % 1.25 * n, i = Math.min(n - 1, q | 0), S = k => CH[borne(k, 0, n)]; for (let k = Math.max(1, i - 90); k <= i; k++) { const a = S(k - 1), b = S(k), d = (i - k) / 90, m = Math.sin(s * 5 + k * .3) * 2 * (1 - d); if (k % 2 && ciels(b[0], b[1])) trait(t, a[0], a[1] + m, b[0], b[1] + m, mix(FIL, hx('#8a2a7a'), d), 2); if (k % 13 === 0 && ciels(b[0], b[1])) trait(t, b[0] - 4, b[1] - 7, b[0] + 4, b[1] + 7, mix(FIL, N, d * .5), 2); } const a = S(i), b = S(i + 3), an = Math.atan2(b[1] - a[1], b[0] - a[0]); for (let k = 0; k < 74; k++) { const x = a[0] + Math.cos(an) * k, y = a[1] + Math.sin(an) * k, w = k < 14 ? 3 - Math.abs(k - 7) * .2 : 3 * (1 - k / 74) + .6; for (let u = -w; u <= w; u++) { const X = x - Math.sin(an) * u, Y = y + Math.cos(an) * u; if (ciels(X, Y) && !(k > 4 && k < 11 && Math.abs(u) < 1)) t.pt(X, Y, T(ARG, .85 - (u + w) / (2 * w + .1) * .6)); } } const g = Math.floor(s * 6) % 7; if (g === 0) halo(t, a[0] + Math.cos(an) * 60, a[1] + Math.sin(an) * 60, 12, BL, .7); }
    for (let i = 0; i < 7; i++) { const p = (s * (26 + i * 5) + i * 160) % 1080 - 60, y = 50 + i * 15 + Math.sin(s * 1.2 + i * 2) * 12; if (ciels(p + 11, y + 7)) blit(t, CORB[[0, 1, 2, 1][Math.floor(s * 7 + i) & 3]], p, y); }
    // les bannières
    for (const [x, g] of [[150, 0], [204, 1], [350, 2], [404, 3]]) etoffe(t, BAN, x, 41, s, 7, g, true, 1.7);
    // les feux violets, dans leurs vasques
    for (const [x, y, l, h] of FEUX) { halo(t, x, y - h * .4, h * 1.2, VIOL, .4 + .12 * Math.sin(s * 8 + x)); flamme(t, x, y, l, h * (1 + .15 * Math.sin(s * 5 + x)), s, x & 7, FEUV); }
    // les rais de la porte, la poussière dedans
    for (let k = 0; k < 5; k++) { const a = 1.75 + k * .2 + Math.sin(s * .35 + k) * .05, L = 230; for (let r = 20; r < L; r++) { const x = PORTE.x - 6 + Math.cos(a) * r, y = 190 + Math.sin(a) * r * .8, w = r * .05 + 1; for (let u = 0; u < w; u++) { const i = (y | 0) * W + (x + u | 0); if (x + u < W && x > 0) t.px[i] = plus(t.px[i], DORE, .11 * (1 - r / L)); } } }
    for (let i = 0; i < 34; i++) { const p = (s * .11 + hacher(i, 0, 671)) % 1, x = PORTE.x - 6 - p * 300 * hacher(i, 1, 671) + Math.sin(s + i) * 8, y = 180 + p * 170 + hacher(i, 2, 671) * 40; t.pt(x, y, p < .8 ? OR[12] : OR[8]); }
    // la brume au ras du marbre, les cendres
    brume(t, 0, 238, W, 312, hx('#a8508c'), s, { vx: 10, k: .26, seuil: .46, g: 3 }); brume(t, 0, 520, W, 600, hx('#5a2a6a'), s, { vx: 18, k: .18, seuil: .5, g: 1 });
    for (let i = 0; i < 70; i++) { const v = 12 + hacher(i, 0, 672) * 20, y = (hacher(i, 1, 672) * 620 + s * v) % 620 - 10, x = (hacher(i, 2, 672) * 1000 - s * v * .8 + Math.sin(s + i) * 14 + 4e4) % 1000 - 20; t.rect(x, y, 1 + (i & 1), 1 + (i % 3 === 0), i % 5 === 0 ? FIL : T(ARG, .4)); }
    panache(t, { x: 640, y: 74, h: 90, l0: 10, l1: 40, vent: -.6, R: FUM, vit: 20, g: 2, opa: .5 }, s);
    return t;
  } };
}
// vrai là où l'on voit le ciel nu (ni pierre, ni statue)
let CM = null; const ciels = (x, y) => { x |= 0; y |= 0; return x >= 0 && y >= 0 && x < W && y < 226 && CM[y * W + x] === 1; };
const FUM = rampe(['#12060f', '#2a1024', '#4a1c3c', '#7a3058'], 6);
void lisse; void cerner; void tourner; void AIG;
