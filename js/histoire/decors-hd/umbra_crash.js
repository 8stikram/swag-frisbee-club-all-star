// ---------------------------------------------------------------------------
// LE CRASH — chapitre 10, ouverture. Une rue de la cité pastel d'Umbra,
// éventrée par deux vaisseaux tombés du ciel.
//
// LUMIÈRE (déclarée d'abord) : l'INCENDIE dans le flanc ouvert de l'Hydre, au
// fond à gauche, orange, qui lèche la chaussée ; derrière, un crépuscule pêche
// et mauve, faible. Les façades de droite sont dans l'ombre.
//
// MATIÈRES : stuc rose et menthe fendu sur la brique, papier peint des
// chambres éventrées, tôle noire clouée de l'Hydre et ses côtes d'acier, toile
// de voile déchirée, tôle bleu nuit laquée et néon rose de NOTRE vaisseau,
// pavés de grès rose, terre retournée du sillon.
//
// CE QUI BOUGE : trois colonnes de fumée, cinq feux, l'incendie qui bat sur
// les pavés, les braises, le néon rose qui agonise, le câble arraché et ses
// étincelles, la voile, la lampe et le rideau de la chambre ouverte, les yeux
// des trois serpents qui s'éteignent, l'œil de la tour de Kael, les drones au
// loin, les papiers qui volent, la vapeur du nez planté.
// ---------------------------------------------------------------------------
import { Toile, W, H, SOL, TAU, fbm, hacher, lisse, borne, hx, mix, plus, rampe, T, rectF, poly, trait, cable, pointCable, spline, ruban, ellipse, tourner, piece, vBlocs, eclairer, lueur, ombre, lampe, halo, gresille, objet, cerner, blit, etoffe, panache, bruitF, flamme, braises, gerbe, brume, parapluie, tourPalais, persp, texteC, texte } from './umbra_kit.js';

export const BORNES = [50, 310, 910, 588];
export const SORTIE = null, OBSTACLES = [], ETAT = {};

const N = hx('#0a0610');
const CIEL = rampe(['#4a3a78', '#7c4f92', '#b8688f', '#e08e88', '#f7bd92', '#ffdcae'], 22);
const COQUE = rampe(['#07050c', '#100c18', '#1d1729', '#302741', '#4d4163', '#7a6c94'], 16);
const NUIT = rampe(['#090c1e', '#141a3a', '#212b58', '#33417a', '#50629e', '#8ea2d0', '#d4e2fa'], 18);
const ROSE = rampe(['#4a2440', '#7e4260', '#b56a80', '#e096a0', '#f6bfba', '#ffe2d6'], 16);
const MENTHE = rampe(['#1f3a48', '#36646a', '#5a968e', '#8cc4b2', '#bfe4cc', '#e6f8e2'], 16);
const BRIQUE = rampe(['#2a0f16', '#4e1f22', '#7a3630', '#a85444', '#cc7c60'], 12);
const PAVE = rampe(['#3a2438', '#5c3c50', '#80586a', '#a47a82', '#c49c9a', '#dfbcb0'], 18);
const TERRE = rampe(['#190c12', '#2e171a', '#472624', '#643a2e', '#86543c'], 14);
const TOILEV = rampe(['#0c0814', '#1c1428', '#30223f', '#4a385c'], 10);
const VIO = rampe(['#2a0c4a', '#5a1f96', '#9a42e0', '#d08aff', '#f4dcff'], 10);
const FUM = rampe(['#15101c', '#261c2c', '#3d2c3e', '#5a4252', '#7e6066', '#a88478'], 9);
const OR = rampe(['#3a2210', '#7a5220', '#c08a34', '#f0c860', '#fff2b0'], 10);
const ORANGE = hx('#ff8a2a'), RO = hx('#ff4a9a'), VIOL = hx('#b04cff');

// ---- le ciel, la ville au loin -------------------------------------------------------
let OEIL = [0, 0];
function fond(t) {
  rectF(t, 0, 0, W, SOL + 10, (x, y) => {
    const n = fbm(x * .006, y * .022, 4, 11), nu = lisse(.5, .72, n) * .22;
    return T(CIEL, y / 260 * .92 + nu * (y < 150 ? 1 : .5) + (n - .5) * .06);
  });
  const voile = (R, c, k) => R.map(q => mix(q, c, k));
  const loin = voile(ROSE, hx('#d88f94'), .62), pres = voile(ROSE, hx('#a0607e'), .5), pres2 = voile(MENTHE, hx('#a0687e'), .5);
  for (const [R, g, base, hm, lm] of [[loin, 3, 236, 60, 30], [pres, 5, 252, 74, 40]]) for (let x = -10, i = 0; x < W; i++) {
    const l = lm * (.7 + hacher(i, 0, g) * .7) | 0, h = hm * (.5 + hacher(i, 1, g) * .8) | 0, y0 = base - h, Q = g === 5 && i % 3 === 1 ? pres2 : R, tp = i % 4;
    rectF(t, x, y0, l, h + 20, (X, Y, o, u, v) => T(Q, (u < 3 ? .72 : u > l * .7 ? .38 : .56) + ((v % 10) > 3 && (v % 10) < 8 && (u % 9) > 3 && (u % 9) < 7 && v > 6 && u < l - 3 ? -.2 : 0)));
    if (tp === 0) poly(t, [[x - 2, y0], [x + l / 2, y0 - l * .5], [x + l + 2, y0]], X => T(Q, X < x + l / 2 ? .7 : .4));
    else if (tp === 1) poly(t, ellipse(x + l / 2, y0, l / 2, l * .4), X => T(Q, .8 - (X - x) / l * .5)); else rectF(t, x - 1, y0 - 3, l + 2, 3, T(Q, .8));
    x += l + 2;
  }
  OEIL = tourPalais(t, 566, 252, 236, voile(COQUE, hx('#7a4a80'), .28), .5);
}
// ---- une façade de stuc fendue, qui montre ses chambres ------------------------------------
function facade(t, x, l, R, g, trou, papiers) {
  rectF(t, x, 0, l, 264, (X, Y, o, u, v) => {
    let k = .6 + (fbm(X * .03, Y * .03, 3, g) - .5) * .26 - v * .0004;
    if (v > 228) return T(R, vBlocs(u, v, 26, 12, g) - .16);
    if (v % 112 < 8) return T(R, v % 112 < 2 ? .92 : v % 112 < 5 ? .74 : .42); if (v % 112 < 13) k -= .16;
    const uu = u % 58, vv = v % 112;
    if (uu > 12 && uu < 46 && vv > 26 && vv < 88) {
      if (uu < 16 || uu > 42 || vv < 30 || vv > 84) return T(R, uu < 16 || vv < 30 ? .96 : .5);
      if (Math.abs(uu - 29) < 1.5 || Math.abs(vv - 52) < 1.5) return T(R, .85);
      return T(NUIT, .28 + (vv < 60 && (uu + vv) % 34 < 10 ? .22 : 0) + (vv > 70 ? -.08 : 0));
    }
    if (uu > 10 && uu < 48 && vv >= 88 && vv < 93) return T(R, vv < 90 ? .98 : .4);
    if (vv >= 93 && vv < 102 && uu > 12 && uu < 47) return T(R, .44);
    return T(R, k);
  });
  // le trou : la brique au bord, puis la pièce
  const bord = trou.map(([a, b]) => [a + (hacher(a, b, g) - .5) * 8, b + (hacher(b, a, g) - .5) * 8]);
  const cx = trou.reduce((s, p) => s + p[0], 0) / trou.length, cy = trou.reduce((s, p) => s + p[1], 0) / trou.length;
  poly(t, bord, (X, Y) => T(BRIQUE, vBlocs(X, Y, 11, 5, g + 1) + .05), T(R, .15));
  const ded = bord.map(([a, b], i) => { const k = .84 - hacher(i, 3, g) * .1; return [cx + (a - cx) * k, cy + (b - cy) * k]; });
  poly(t, ded, (X, Y) => {
    const e = Math.floor((Y - 4) / 112), v = (Y - 4) - e * 112; if (v < 9) return v < 2 ? T(BRIQUE, .7) : T(TERRE, .25 + (X % 14 < 3 ? .3 : 0));
    const P = papiers[e & 1] || papiers[0]; if (v > 96) return T(TERRE, .55 + (X % 17 === 0 ? -.2 : 0));
    const mot = ((X % 12) < 2 ? .1 : 0) + (((X >> 2) + (Y >> 2)) % 6 === 0 && (X % 12) > 4 ? .12 : 0); return T(P, .3 + mot + v * .0018 - (v < 18 ? .1 : 0));
  }, N);
  // fers à béton tordus, gravats qui pendent
  for (let i = 0; i < 7; i++) { const p = ded[(i * 3 + 1) % ded.length]; trait(t, p[0], p[1], p[0] + (cx - p[0]) * .22 + hacher(i, 1, g) * 8, p[1] + (cy - p[1]) * .16 + 7, hx('#3a2a34')); }
}
function fissure(t, x, y, a, n, c, g) { for (let i = 0; i < n; i++) { const b = a + (hacher(i, 0, g) - .5) * 1.7, l = 5 + hacher(i, 1, g) * 9, X = x + Math.cos(b) * l, Y = y + Math.sin(b) * l; trait(t, x, y, X, Y, c, i < n / 3 ? 2 : 1); if (hacher(i, 2, g) > .7) trait(t, X, Y, X + Math.cos(b + 1) * 9, Y + Math.sin(b + 1) * 7, c); x = X; y = Y; } }

// ---- L'HYDRE, couchée sur le flanc --------------------------------------------------------
const YEUX = [];
function serpent(t, pts, tx, ty, s, a) {
  piece(t, ruban(pts, 10), COQUE, { r: 13, amb: .22, bord: N, lum: [.5, -.2, .5], detail: (x, y, d) => (d > 2 && (Math.floor((x * .8 + y) / 6) + Math.floor((y - x * .8) / 6)) % 2 === 0 ? -.08 : .03) });
  const R = q => tourner(q.map(([u, v]) => [tx + u * s, ty + v * s]), tx, ty, a), o = { r: 9 * s, amb: .26, bord: N, lum: [.4, -.4, .6] };
  piece(t, R([[-14, 4], [10, 9], [44, 12], [50, 17], [40, 21], [6, 20], [-14, 14]]), COQUE, o);                       // la mâchoire
  for (let i = 0; i < 6; i++) { const [p] = R([[14 + i * 6, 10]]); trait(t, p[0], p[1], p[0] + Math.sin(-a) * -5, p[1] - 5 * s, hx('#cfc6dc'), i % 3 === 0 ? 2 : 1); }
  piece(t, R(spline([[-22, -4], [-8, -17], [14, -16], [40, -6], [54, 2], [50, 8], [20, 6], [-16, 10]], 5)), COQUE, o);     // le crâne
  piece(t, R([[-14, -12], [-34, -28], [-4, -18]]), COQUE, { ...o, r: 4 }); piece(t, R([[-20, -4], [-42, -8], [-18, 5]]), COQUE, { ...o, r: 4 });
  const [e] = R([[16, -7]]); poly(t, R([[8, -9], [18, -10], [24, -4], [12, -4]]), T(VIO, .85), N); YEUX.push(e);
  const [q1, q2] = R([[47, 0], [44, 1]]); t.pt(q1[0], q1[1], N); t.pt(q2[0], q2[1], N);
}
function hydre(t) {
  serpent(t, [[178, 230, 26], [150, 176, 22], [160, 128, 18], [196, 98, 14]], 208, 92, .86, .12);
  serpent(t, [[150, 246, 24], [106, 206, 20], [92, 160, 17], [116, 126, 13]], 124, 122, .8, .5);
  // la coque : un galion de tôle, le ventre vers nous
  const C0 = spline([[126, 262], [138, 214], [196, 166], [290, 132], [400, 122], [486, 108], [528, 84], [548, 92], [540, 170], [548, 262]], 10);
  const virure = (x, y) => y - (170 - Math.sin((x - 120) / 430 * Math.PI) * 34 - Math.max(0, x - 430) * .28);
  piece(t, C0, COQUE, { r: 46, amb: .16, lum: [-.1, -.75, .5], bord: N, detail: (x, y, d) => {
    const v = virure(x, y), r = Math.floor(v / 17), w = ((v % 17) + 17) % 17, c = Math.floor((x + (r & 1) * 26) / 52), u = (x + (r & 1) * 26) % 52;
    let k = (hacher(c, r, 21) - .5) * .12 + (fbm(x * .03, y * .02, 3, 22) - .5) * .2; if (w < 1 || u < 1) k -= .2; else if (w < 2.4) k += .14; else if ((u === 4 || u === 47) && w > 4 && w < 7) k += .24;
    if (d < 3) k += .12; return k;
  } });
  // les sabords (quatre luisent encore) et la bande d'Umbra
  for (let i = 0; i < 8; i++) { const x = 188 + i * 44, y = 204 - Math.sin((x - 120) / 430 * Math.PI) * 30; if (i > 2 && i < 6) continue; rectF(t, x - 9, y - 8, 18, 16, (a, b, o, u, v) => u < 2 || v < 2 ? T(COQUE, .75) : u > 15 || v > 13 ? T(COQUE, .1) : i % 2 ? T(VIO, .25 + v * .03) : N); poly(t, [[x - 9, y - 8], [x + 9, y - 8], [x + 11, y - 15], [x - 7, y - 15]], T(COQUE, .5), N); }
  parapluie(t, 498, 166, 26, VIO, { manche: true });
  // LA BRÈCHE : les côtes, le ventre en feu
  const B = [[286, 262], [280, 224], [300, 212], [292, 186], [318, 172], [330, 148], [352, 162], [376, 150], [392, 172], [420, 178], [414, 208], [432, 226], [428, 262]];
  poly(t, B, (x, y) => { const d = Math.hypot((x - 356) / 80, (y - 262) / 100), k = 1 - d + (fbm(x * .05, y * .06, 3, 30) - .5) * .5; return T(rampe(['#0a0508', '#2a0a0a', '#6a1a0a', '#c8480e', '#ff9a2a', '#ffe08a'], 14), k); }, N);
  for (let i = 0; i < 6; i++) { const x = 300 + i * 23; piece(t, ruban([[x - 6, 262, 3], [x - 2 - i, 214, 3.4], [x + 8, 164 + Math.abs(i - 2.5) * 6, 2]], 8), COQUE, { r: 3, amb: .2, lum: [0, .8, .4], bord: N }); }
  for (const y of [192, 226]) piece(t, ruban([[290, y + 4, 2.5], [356, y - 6, 2.5], [424, y + 6, 2.5]], 8), COQUE, { r: 3, amb: .15, lum: [0, .8, .3], bord: N });
  for (let i = 0; i < 12; i++) { const p = B[1 + i % 11], a = hacher(i, 0, 31) * 6; poly(t, [[p[0] - 7, p[1]], [p[0] + 7, p[1] - 3], [p[0] + Math.cos(a) * 15, p[1] + Math.sin(a) * 12]], T(COQUE, .3 + hacher(i, 1, 31) * .4), N); }
  // le mât brisé
  piece(t, [[352, 130], [364, 128], [268, 6], [262, 10]], COQUE, { r: 4, amb: .3, bord: N }); piece(t, [[286, 60], [368, 26], [370, 31], [290, 66]], COQUE, { r: 3, bord: N });
  for (const [a, b, c, d] of [[270, 14, 200, 158], [300, 52, 436, 118], [366, 30, 470, 112]]) trait(t, a, b, c, d, T(COQUE, .12));
}
// ---- NOTRE VAISSEAU, planté en biais -----------------------------------------------------------
const NEZ = [640, 286], ANG = -.66, V = (u, v) => { const c = Math.cos(ANG), s = Math.sin(ANG); return [NEZ[0] + u * c - v * s, NEZ[1] + u * s + v * c]; };
function vaisseau(t) {
  const c = Math.cos(ANG), s = Math.sin(ANG), inv = (x, y) => [(x - NEZ[0]) * c + (y - NEZ[1]) * s, -(x - NEZ[0]) * s + (y - NEZ[1]) * c], Q = L => L.map(p => V(p[0], p[1]));
  // l'aileron de derrière, les tuyères
  piece(t, Q([[196, -44], [252, -104], [282, -108], [262, -40]]), NUIT, { r: 6, bord: N, amb: .24, detail: (x, y) => { const [u, v] = inv(x, y); return u - 200 + (v + 44) * .9 < 14 ? T(rampe(['#7a1a52', '#ff4a9a'], 4), .9) : 0; } });
  for (const v of [-22, 18]) { piece(t, Q([[258, v - 17], [292, v - 22], [294, v + 22], [258, v + 17]]), COQUE, { r: 12, bord: N, detail: (x, y) => (Math.floor(inv(x, y)[0]) % 9 < 2 ? .2 : 0) }); poly(t, Q(ellipse(293, v, 6, 20, 20)), (x, y) => T(COQUE, .06 + (inv(x, y)[1] - v > 6 ? .2 : 0)), N); }
  piece(t, Q(spline([[-10, 6], [14, -24], [60, -46], [130, -56], [210, -52], [266, -40], [270, 38], [206, 52], [120, 54], [50, 42], [8, 24]], 10)), NUIT, { r: 48, amb: .2, bord: N, detail: (x, y, d) => {
    const [u, v] = inv(x, y); let k = (fbm(x * .03, y * .03, 3, 41) - .5) * .12;
    if (v > 8 && v < 18) return T(rampe(['#5a1440', '#c02e76', '#ff5aa6', '#ffc0dc'], 8), v < 11 ? .95 : v > 15 ? .25 : .62);
    if (Math.abs(u % 46) < 1 || Math.abs(v + 22) < .8 || Math.abs(v - 34) < .8) k -= .2; else if (Math.abs(u % 46) < 2.2) k += .1;
    if (((u % 46) | 0) === 5 && (Math.abs(v + 17) < 1 || Math.abs(v - 29) < 1)) k += .3; return k;
  } });
  // la verrière cyan, étoilée par le choc
  const ver = Q(spline([[40, -38], [66, -48], [112, -54], [118, -34], [92, -26], [54, -26]], 6)); poly(t, ver, (x, y) => { const [u, v] = inv(x, y); return T(rampe(['#0a2a44', '#125a7c', '#2aa0c0', '#8ae8f4'], 10), .3 - (v + 40) * .02 + ((u + v * 1.5) % 40 < 9 ? .4 : 0)); }, T(NUIT, .95));
  const [ex, ey] = V(80, -40); for (let i = 0; i < 9; i++) { const a = i * .7, r = 8 + hacher(i, 0, 43) * 14; trait(t, ex, ey, ex + Math.cos(a) * r, ey + Math.sin(a) * r * .7, hx('#dffaff')); }
  // les hublots (deux allumés), le nom
  for (let i = 0; i < 5; i++) { const p = V(142 + i * 22, -26); poly(t, ellipse(p[0], p[1], 7, 7, 18), T(NUIT, .85), N); poly(t, ellipse(p[0], p[1], 5, 5, 16), i === 1 || i === 4 ? hx('#ffd890') : hx('#0c1430')); }
  // la coque ouverte : un panneau arraché, les nervures, les fils
  const br = Q([[150, 24], [176, 18], [214, 26], [226, 44], [196, 52], [160, 46]]); poly(t, br, (x, y) => T(COQUE, .1 + (Math.floor(inv(x, y)[0]) % 13 < 3 ? .4 : 0)), N);
  poly(t, Q([[214, 26], [250, 60], [262, 84], [226, 44]]), (x, y) => T(NUIT, .55 + (inv(x, y)[0] % 12 < 1 ? .2 : 0)), N);
  // l'aile de devant, brisée
  piece(t, Q([[120, 46], [196, 50], [178, 104], [150, 118], [146, 92], [128, 86]]), NUIT, { r: 7, amb: .2, bord: N, lum: [-.7, -.3, .6], detail: (x, y) => { const [u, v] = inv(x, y); return v > 88 && v < 94 ? T(rampe(['#5a1440', '#ff5aa6'], 4), .6) : 0; } });
}
// ---- la chaussée : pavés, trottoir, sillon ---------------------------------------------------------
const AXE = y => 330 - (y - 262) * .92 - Math.sin((y - 262) / 338 * 2.6) * 34, LARG = y => 40 + (y - 262) * .2;
function sol(t) {
  rectF(t, 0, SOL, W, H - SOL, (x, y) => {
    const [X, Z, s] = persp(x, y), troi = y < 282;
    if (y > 279 && y < 286) return T(PAVE, y < 281 ? .95 : y < 284 ? .6 : .12);
    if (troi) return T(PAVE, vBlocs(X, y - SOL, 60, 14, 51) + .16);
    const v = vBlocs(X, -Z * 1.35, 44, 21, 52, .8), us = fbm(X * .008, Z * .02, 3, 53); void s;
    return T(PAVE, .44 + (v - .5) * .62 + (us - .5) * .22);
  });
  // des fissures qui rayonnent des deux impacts
  for (let i = 0; i < 9; i++) fissure(t, 640 + i * 4, 300, .2 + i * .33, 9 + (i % 3) * 5, T(PAVE, .06), 60 + i); for (let i = 0; i < 6; i++) fissure(t, 440 + i * 12, 292, .5 + i * .3, 10, T(PAVE, .08), 80 + i);
  // un passage clouté, une plaque d'égout, des flaques qui gardent le ciel
  for (let k = 0; k < 6; k++) { const Y = 372 + k * 34; poly(t, [[800 + k * 9, Y], [946 + k * 14, Y], [952 + k * 14, Y + 15], [803 + k * 9, Y + 15]], (x, y, o) => fbm(x * .06, y * .09, 3, 61) > .36 ? mix(o, T(PAVE, 1), .62) : 0); }
  poly(t, ellipse(520, 470, 34, 13, 40), (x, y) => T(COQUE, (Math.hypot((x - 520) / 28, (y - 470) / 10) > 1 ? .7 : ((x >> 2) + (y >> 1)) % 3 === 0 ? .2 : .5)), T(PAVE, .02)); parapluie(t, 520, 472, 9, COQUE, { manche: false, oeil: false });
  for (const [fx, fy, a, b] of [[430, 356, 62, 13], [716, 384, 78, 15], [372, 548, 70, 14], [620, 566, 40, 8]]) poly(t, spline(ellipse(fx, fy, a, b, 9).map(([x, y], i) => [x + (hacher(i, fx, 62) - .5) * a * .4, y]), 5), (x, y) => (y - fy) / b < -.55 ? T(PAVE, .08) : T(CIEL, .06 + ((y - fy) / b + .55) * .24 + (Math.abs((y - fy) / b - .15) < .1 && Math.abs(x - fx) < a * .6 ? .3 : 0)), T(PAVE, .3));
  // LE SILLON : l'ombre, la terre, les lèvres de pavés soulevés
  for (let y = 262; y < H; y++) { const cx = AXE(y), w = LARG(y); for (let x = Math.max(0, cx - w * 1.3 | 0); x < Math.min(W, cx + w * 1.3); x++) {
    const u = (x - cx) / w + (fbm(x * .06, y * .06, 2, 55) - .5) * .4; if (Math.abs(u) > 1) continue; const i = y * W + x;
    const strie = Math.sin(u * 22 + fbm(x * .02, y * .02, 2, 56) * 4) * .08; t.px[i] = T(TERRE, .3 + Math.abs(u) * .1 + (u > .55 ? .25 : u < -.7 ? -.18 : 0) + strie + (fbm(x * .05, y * .08, 3, 57) - .5) * .5);
  } }
  for (let i = 0; i < 66; i++) { const y = 268 + (i / 66) ** 1.3 * 326, c = i & 1 ? 1 : -1, e = .5 + (y - 260) / 340, x = AXE(y) + c * LARG(y) * (1 + hacher(i, 0, 58) * .3), l = (9 + hacher(i, 1, 58) * 12) * e, h = (6 + hacher(i, 2, 58) * 7) * e, a = (hacher(i, 3, 58) - .5) * 1.1; ombre(t, x + 3, y + h * .6, l, h * .6, .5); piece(t, tourner([[x - l * .6, y - h * .5], [x + l * .5, y - h * .7], [x + l * .6, y + h * .4], [x - l * .5, y + h * .6]], x, y, a), i % 5 ? PAVE : TERRE, { r: 4 * e, amb: .22, bord: T(PAVE, 0), detail: () => 0 }); }
}
function gravats(t, L, R, g) { L.forEach(([x, y, l], i) => { const n = 7, p = Array.from({ length: n }, (_, k) => { const a = k / n * TAU, r = l * (.6 + hacher(i, k, g) * .5); return [x + Math.cos(a) * r, y + Math.sin(a) * r * .62]; }); ombre(t, x + l * .3, y + l * .45, l * 1.3, l * .45, .55); piece(t, p, R, { r: l * .6, amb: .2, bord: N, force: 1.4 }); }); }

let FOND = null, FEU1 = null, NEON = null, VOILE = null, RIDEAU = null, OEILK = null, YEUXK = null;
const FEUX = [[318, 262, 17, 52, 1], [354, 262, 24, 78, 2], [398, 262, 18, 56, 3], [232, 270, 9, 24, 4], [700, 292, 8, 22, 5], [812, 268, 10, 30, 6]];
function peindre() {
  const t = new Toile(W, H); fond(t); hydre(t);
  facade(t, 0, 96, ROSE, 71, [[70, 6], [104, 0], [104, 232], [74, 224], [56, 190], [66, 150], [42, 118], [52, 70], [34, 40]], [rampe(['#2a3a5a', '#5a7a9a', '#a8c0c8'], 8), rampe(['#5a3a2a', '#b08a5a', '#ecd29a'], 8)]);
  sol(t); ombre(t, 330, 268, 260, 22, .75);
  // le troisième serpent, tombé devant, la gueule sur les pavés
  serpent(t, [[272, 226, 25], [228, 222, 22], [182, 240, 18], [152, 262, 14]], 150, 278, .92, .1);
  ombre(t, 720, 296, 150, 20, .7); vaisseau(t);
  facade(t, 872, 90, MENTHE, 72, [[868, 0], [904, 4], [896, 46], [914, 84], [900, 128], [922, 168], [902, 206], [868, 226]], [rampe(['#5a2a3a', '#a05a6a', '#e0a8a8'], 8), rampe(['#33305a', '#6a68a0', '#b0b0d8'], 8)]);
  for (let i = 0; i < 5; i++) fissure(t, [14, 30, 930, 944, 8][i], [30, 250, 30, 240, 150][i], [1.2, -1.4, 1.6, -1.6, .6][i], 14, T(i > 1 && i < 4 ? MENTHE : ROSE, .06), 90 + i);
  // le tas de terre et de pavés poussé par notre nez
  gravats(t, [[590, 292, 20], [612, 304, 17], [646, 312, 22], [680, 310, 15], [702, 300, 12], [566, 300, 10], [630, 322, 10], [668, 326, 8], [724, 306, 7]], PAVE, 101); gravats(t, [[604, 288, 14], [634, 300, 13], [662, 302, 11]], TERRE, 102);
  gravats(t, [[446, 276, 13], [470, 282, 9], [276, 280, 11], [252, 288, 7], [500, 274, 8]], COQUE, 103); gravats(t, [[92, 268, 12], [116, 276, 8], [858, 268, 14], [836, 278, 9], [884, 282, 8]], ROSE, 104); gravats(t, [[60, 556, 13], [900, 560, 15], [874, 574, 8], [930, 578, 9], [84, 574, 7]], PAVE, 105);
  // le réverbère plié, l'affiche officielle tombée
  piece(t, ruban([[520, 290, 4], [521, 240, 3], [530, 206, 2.6], [554, 196, 2.4], [566, 214, 2.4]], 8), COQUE, { r: 3, bord: N }); poly(t, [[556, 214], [576, 214], [571, 228], [561, 228]], T(OR, .5), N); poly(t, [[510, 290], [532, 290], [530, 284], [512, 284]], T(COQUE, .4), N);
  poly(t, [[742, 520], [812, 510], [826, 548], [752, 560]], (x, y) => T(rampe(['#b07a90', '#f0b8c0', '#fff0e8'], 8), .75 - (x - 742) * .004), N); parapluie(t, 768, 534, 11, VIO, {}); for (let i = 0; i < 3; i++) trait(t, 786, 526 + i * 7, 808 - i * 4, 523 + i * 7, T(VIO, .3), 2);
  // LA LUMIÈRE : crépuscule froid, incendie
  eclairer(t, (x, y) => y < SOL ? [.74, .7, .86] : [.56 - (y - 420) * .0002, .5, .72], [{ x: 356, y: 250, rx: 190, ry: 110, c: [1.1, .5, .12], k: .8 }, { x: 330, y: 330, rx: 300, ry: 130, c: [1, .52, .2], k: .62 }, { x: 560, y: 60, rx: 420, ry: 150, c: [.5, .34, .24], k: .5 }, { x: 60, y: 60, rx: 160, ry: 160, c: [.4, .22, .1], k: .4 }, { x: 760, y: 420, rx: 280, ry: 140, c: [.36, .3, .4], k: .5 }], { garder: (x, y) => y > SOL + 10 || t.px[y * W + x] !== 0 });
  lueur(t, 356, 236, 120, 90, ORANGE, .4); lueur(t, OEIL[0], OEIL[1], 26, 26, VIOL, .5); for (const [x, y] of YEUX) lueur(t, x, y, 12, 10, VIOL, .5);
  // le poteau d'ombre du premier plan : l'angle des façades
  FOND = t;
  FEU1 = lampe(t, c => { lueur(c, 356, 300, 330, 120, ORANGE, .34, 12); lueur(c, 356, 200, 150, 100, ORANGE, .3); });
  NEON = lampe(t, c => { for (let u = 10; u < 262; u += 12) { const [x, y] = V(u, 13); lueur(c, x, y, 34, 34, RO, .16, 6); } lueur(c, 700, 320, 150, 34, RO, .5); });
  OEILK = lampe(t, c => { lueur(c, OEIL[0], OEIL[1], 44, 44, VIOL, .9); poly(c, [[OEIL[0] - 9, OEIL[1]], [OEIL[0], OEIL[1] - 4], [OEIL[0] + 9, OEIL[1]], [OEIL[0], OEIL[1] + 4]], T(VIO, .95)); });
  YEUXK = YEUX.map(([x, y]) => lampe(t, c => { lueur(c, x, y, 26, 20, VIOL, .9); c.rect(x - 2, y - 1, 5, 2, T(VIO, 1)); }));
  VOILE = objet(120, 108, c => { poly(c, spline([[2, 2], [60, 6], [112, 2], [118, 40], [108, 66], [114, 86], [90, 76], [84, 104], [64, 82], [48, 100], [38, 74], [16, 88], [10, 50]], 4), (x, y) => T(TOILEV, .5 + Math.sin(x * .16 + y * .03) * .22 + (y % 23 === 0 ? -.2 : 0))); parapluie(c, 60, 46, 26, VIO); for (const [x, y, r] of [[24, 60, 7], [92, 30, 5], [80, 72, 6]]) poly(c, ellipse(x, y, r, r * 1.5, 7), 0); for (let i = 0; i < c.px.length; i++) { const x = i % 120, y = i / 120 | 0; if (Math.hypot((x - 24) / 7, (y - 60) / 11) < 1 || Math.hypot((x - 93) / 5, (y - 28) / 8) < 1) c.px[i] = 0; } cerner(c, N); });
  RIDEAU = objet(20, 58, c => { rectF(c, 0, 0, 18, 56, (x, y) => y > 48 && hacher(x >> 2, 0, 5) > (56 - y) / 8 ? 0 : T(rampe(['#a86a7a', '#f0c0b8', '#fff4e4'], 8), .5 + Math.sin(x * .9) * .35)); });
}
const DRONE = () => objet(15, 7, c => { rectF(c, 3, 2, 9, 3, T(COQUE, .6)); rectF(c, 0, 1, 4, 1, T(COQUE, .8)); rectF(c, 11, 1, 4, 1, T(COQUE, .8)); c.pt(7, 5, T(VIO, .9)); c.pt(8, 5, T(VIO, .9)); });
let DR = null;
export function creer() {
  bruitF();
  if (!FOND) { peindre(); DR = DRONE(); }
  const t = new Toile(W, H);
  return { image(s) {
    t.copier(FOND);
    const bat = .55 + .25 * Math.sin(s * 7.3) + .2 * Math.sin(s * 12.1 + 1);
    FEU1.poser(t, bat); const ne = gresille(s, 3, .16) * (.75 + .25 * Math.sin(s * 3)); NEON.poser(t, ne); OEILK.poser(t, .5 + .5 * Math.sin(s * 1.3)); YEUXK.forEach((l, i) => l.poser(t, (.5 + .5 * Math.sin(s * (.9 + i * .3) + i * 2)) * gresille(s, 9 + i, .1)));
    // les drones de surveillance qui tournent autour de la tour
    for (let i = 0; i < 4; i++) { const a = s * (.22 + i * .05) + i * 1.7; blit(t, DR, OEIL[0] + Math.cos(a) * (70 + i * 26), 54 + i * 17 + Math.sin(a * 2) * 6); }
    // la fumée derrière la voile, puis la voile
    panache(t, { x: 348, y: 176, h: 190, l0: 34, l1: 92, vent: .5, R: FUM, vit: 34, g: 1, chaud: hx('#d2561a') }, s);
    etoffe(t, VOILE, 272, 58, s, 9, 0, true, 2.1);
    const [mx, my] = V(292, -4); panache(t, { x: mx, y: my, h: 130, l0: 16, l1: 54, vent: .55, R: FUM, vit: 30, g: 2, chaud: hx('#b83a5a') }, s);
    etoffe(t, RIDEAU, 80, 22, s, 6, 1, true, 2.7);
    // la lampe de la chambre, qui se balance au bout de son fil
    { const a = Math.sin(s * 1.6) * .35, x = 78 + Math.sin(a) * 30, y = 128 + Math.cos(a) * 26; trait(t, 78, 128, x, y, N); t.rect(x - 5, y, 11, 4, T(OR, .5)); t.rect(x - 2, y + 4, 5, 3, T(OR, 1)); halo(t, x, y + 5, 26, hx('#ffc060'), .5 * gresille(s, 21)); }
    for (const [x, y, l, h, g] of FEUX) { halo(t, x, y - h * .3, h * .8, ORANGE, .22 + .1 * Math.sin(s * 9 + g)); flamme(t, x, y, l, h * (1 + .16 * Math.sin(s * 5 + g)), s, g); }
    // le câble arraché de notre vaisseau : il fouette, il crache
    { const [x, y] = V(196, 46), a = Math.sin(s * 2.2) * 14 + Math.sin(s * 5.1) * 5, ex = x + 24 + a, ey = 292 - Math.abs(a) * .3; cable(t, x, y, ex, ey, 14, [T(COQUE, .7), T(COQUE, .3), N], 3); gerbe(t, ex, ey, s, 1, { per: 1.3, n: 18, v: 130 }); }
    { const [x, y] = V(188, 30); gerbe(t, x, y, s, 2, { per: 2.9, n: 12, v: 90 }); } gerbe(t, 424, 196, s, 3, { per: 2.3, n: 14, v: 100 });
    // la vapeur du nez planté, la poussière qui rampe
    panache(t, { x: 612, y: 300, h: 74, l0: 7, l1: 26, vent: -.5, R: rampeV, vit: 44, g: 5, opa: .4 }, s);
    brume(t, 0, 262, W, 330, hx('#d8a0a0'), s, { vx: 12, k: .16, seuil: .5, g: 1 });
    braises(t, 46, 240, 520, 268, 250, s, 7); braises(t, 12, 700, 830, 280, 160, s, 8);
    // des papiers officiels qui tournoient
    for (let i = 0; i < 9; i++) { const per = 7 + i % 4, p = (s / per + hacher(i, 0, 9)) % 1, x = -20 + p * 1010, y = 120 + hacher(i, 1, 9) * 330 + Math.sin(p * 16 + i) * 22, w = Math.abs(Math.cos(s * 3 + i)) * 7 + 1; t.rect(x, y, w, 5, hx('#f4dcd4')); t.rect(x, y + 4, w, 1, hx('#a8788a')); if (w > 5) t.rect(x + 2, y + 1, 3, 2, T(VIO, .5)); }
    return t;
  } };
}
const rampeV = rampe(['#8a7484', '#b89aa0', '#e4c8c0', '#fff0e4'], 6);
void plus; void pointCable; void borne; void texteC; void texte;
