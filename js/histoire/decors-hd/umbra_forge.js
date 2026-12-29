// ---------------------------------------------------------------------------
// LA FORGE — chapitre 10, salle 4 : l'arène de FLOWSER. La dernière cuve,
// haute comme un immeuble, s'est ouverte de l'intérieur.
//
// LUMIÈRE (déclarée d'abord) : le MÉTAL EN FUSION, violet au bord et orange au
// cœur, qui déborde de la cuve brisée au centre du mur ; tout est éclairé par
// en dessous, les hauteurs se perdent dans le noir. Deux fours en rappel.
//
// MATIÈRES : fonte noire et basalte, fer forgé des passerelles, verre épais
// brisé, métal en fusion, brique réfractaire des fours, chaînes, éclats.
//
// CE QUI BOUGE : le métal (surface, cascade, flaque, rigole de l'arène où il
// court), les deux fours, la poche de coulée qui verse, les chaînes et leurs
// crochets, la grue, les câbles arrachés et leurs éclairs, les gardes sur la
// passerelle, les braises, la fumée du plafond, les bulles qui éclatent, les
// gouttes, les lampes d'alarme, le jour sous la porte de sortie.
// ---------------------------------------------------------------------------
import { Toile, W, H, SOL, TAU, fbm, hacher, lisse, borne, hx, mix, plus, rampe, T, rectF, poly, trait, spline, ruban, ellipse, tourner, piece, vBlocs, vTole, eclairer, lueur, ombre, lampe, halo, gresille, objet, cerner, blit, panache, bruitF, flamme, FEU, braises, gerbe, parapluie, texteC, barreau } from './umbra_kit.js';

export const BORNES = [50, 310, 910, 588];
export const SORTIE = [870, 300, 960, 588], OBSTACLES = [], ETAT = {};
const N = hx('#08040a'), BL = hx('#ffffff');
const FON = rampe(['#070509', '#141016', '#272029', '#423740', '#6a5a60', '#a8928c'], 20), BAS = rampe(['#09070c', '#171219', '#292028', '#43343a', '#6c5450'], 18), BRI = rampe(['#16080a', '#341414', '#5e2620', '#8c4430', '#bc7048'], 14);
const MET = rampe(['#1c0430', '#54107a', '#a81c86', '#ee4a2c', '#ff961e', '#ffd84e', '#fffad0'], 28), VER = rampe(['#1a0e28', '#3c2858', '#7a5c9c', '#c4a8de', '#fbf0ff'], 12), VIO = rampe(['#1a062e', '#4a148a', '#9c40e4', '#dca4ff', '#ffffff'], 12), JAU = rampe(['#3a2006', '#9a5e10', '#eaa828', '#ffe690'], 10);
const ORANGE = hx('#ff7a1e'), VIOL = hx('#b040ff');
const CX = 480, CUV = { x0: 312, x1: 648, y0: 34, y1: 232 };
const RIG = { cy: 446, rx: 418, ry: 132 };

function mur(t) {
  rectF(t, 0, 0, W, SOL, (x, y) => {
    // basalte en orgues, plaques de fonte rivetées en bas
    if (y > 150) return T(FON, vTole(x, y - 150, 80, 50, 501) * .8 + .02);
    const c = Math.floor((x + fbm(x * .01, 3, 2, 502) * 20) / 23), u = (x + fbm(x * .01, 3, 2, 502) * 20) % 23, h = Math.floor((y + hacher(c, 0, 503) * 60) / 64);
    return T(BAS, .42 + (hacher(c, h, 504) - .5) * .2 - u * .01 + (u < 2 ? .16 : u > 21 ? -.24 : 0) + ((y + hacher(c, 0, 503) * 60) % 64 < 2 ? -.2 : 0) + (fbm(x * .05, y * .03, 3, 505) - .5) * .22);
  });
  // deux arcs-boutants de fonte qui portent la voûte
  for (const s of [-1, 1]) { piece(t, ruban([[CX + s * 236, 256, 16], [CX + s * 232, 150, 14], [CX + s * 206, 60, 13], [CX + s * 150, -6, 12]], 10), FON, { r: 11, amb: .2, bord: N, lum: [-s * .7, .3, .6], detail: (x, y) => (y % 34 < 2 ? -.2 : y % 34 < 4 ? .16 : 0) }); for (let y = 24; y < 240; y += 34) t.rect(CX + s * 226, y, 4, 4, T(FON, .8)); }
  for (const x of [128, 832]) piece(t, [[x - 13, 0], [x + 13, 0], [x + 13, 252], [x - 13, 252]], FON, { r: 7, amb: .22, bord: N, lum: [x < 480 ? .7 : -.7, .2, .6], detail: (X, y) => (y % 42 < 2 ? -.2 : y % 42 < 4 ? .18 : 0) });
}
function cuveBrisee(t) {
  const { x0, x1, y0, y1 } = CUV, l = x1 - x0;
  // l'intérieur : le fond courbe, ses nervures, la lumière qui monte
  rectF(t, x0, y0, l, y1 - y0, (x, y, o, u, v) => { const q = u / l * 2 - 1, d = v / (y1 - y0), n = Math.abs(Math.asin(borne(q, -1, 1)) * 5.2 % 1); return T(MET, .04 + d * d * .3 - Math.abs(q) * .06 + (n < .06 ? -.05 : n < .1 ? .06 : 0) + (v % 38 < 2 ? -.05 : v % 38 < 4 ? .05 : 0) + (fbm(x * .02, y * .03, 3, 511) - .5) * .12); });
  // le berceau vide : le harnais, les tuyaux arrachés
  piece(t, spline([[CX - 58, 50], [CX - 40, 34], [CX + 40, 34], [CX + 58, 50], [CX + 34, 74], [CX - 34, 74]], 6), FON, { r: 14, amb: .16, bord: N, lum: [0, .8, .5] });
  for (const [a, b, c, d, w] of [[-44, 60, -96, 116, 7], [-20, 70, -34, 134, 6], [22, 70, 44, 122, 6], [46, 60, 104, 100, 7]]) { piece(t, ruban([[CX + a, b, w], [CX + (a + c) / 2 - 6, (b + d) / 2 + 12, w], [CX + c, d, w - 1]], 8), FON, { r: 6, amb: .16, bord: N, lum: [.3, .8, .4], detail: (x, y) => ((x + y) % 9 < 2 ? .16 : 0) }); }
  // les montants, le chapeau de travers, la jupe
  for (const s of [-1, 1]) piece(t, [[CX + s * 168 - 15, 16], [CX + s * 168 + 15, 16], [CX + s * 172 + 17, 244], [CX + s * 172 - 17, 244]], FON, { r: 10, amb: .2, bord: N, lum: [-s * .75, .25, .55], detail: (x, y) => (y % 46 < 3 ? -.2 : y % 46 < 5 ? .2 : 0) });
  piece(t, tourner([[CX - 196, 2], [CX + 196, 2], [CX + 184, 34], [CX - 184, 34]], CX, 18, -.045), FON, { r: 12, amb: .2, bord: N, lum: [0, .75, .6], detail: (x, y) => (Math.abs(((x + 1000) % 28) - 14) < 2 ? .16 : 0) }); parapluie(t, CX, 22, 20, VIO, { manche: false });
  // LE VERRE : ce qu'il en reste, en crocs
  const dents = (P, s) => poly(t, P, (x, y, o) => { const k = ((x * s + y * .7) % 34 + 34) % 34; return mix(o, k < 7 ? T(VER, .95) : k < 10 ? T(VER, .6) : T(VER, .45), k < 7 ? .5 : .3); }, T(VER, .92));
  dents([[327, 44], [398, 44], [380, 74], [392, 92], [362, 108], [374, 138], [350, 150], [360, 184], [340, 196], [344, 226], [327, 226]], 1); dents([[633, 44], [556, 40], [574, 66], [560, 80], [592, 98], [584, 120], [606, 136], [596, 160], [618, 176], [612, 214], [633, 226]], -1);
  dents([[398, 40], [440, 40], [424, 62]], 1); dents([[508, 38], [548, 38], [536, 58], [522, 70]], -1);
  piece(t, spline([[296, 220], [CX, 238], [664, 220], [674, 262], [CX, 282], [286, 262]], 10), FON, { r: 14, amb: .2, bord: N, lum: [0, -.7, .6], detail: (x, y) => (Math.abs(((x + 1000) % 42) - 21) < 1.5 ? -.22 : ((x + 1000) % 42 | 0) === 26 && (y | 0) % 22 < 3 ? .3 : 0) });
  for (const s of [-1, 1]) { const x = CX + s * 122; rectF(t, x - 38, 240, 76, 18, (a, b, o, u, v) => T(FON, v < 1 || u < 1 ? .7 : .06)); texteC(t, s < 0 ? 'CUVE 001' : 'FLORIAN', x, 244, T(JAU, .8), 2); }
}
function four(t, x, l, y0) {
  piece(t, [[x, y0 + 24], [x + 16, y0], [x + l - 16, y0], [x + l, y0 + 24], [x + l, 254], [x, 254]], BRI, { r: 9, amb: .3, bord: N, detail: (a, b) => vBlocs(a, b, 20, 10, 521) * .8 - .4 });
  for (const y of [y0 + 22, 238]) rectF(t, x - 4, y, l + 8, 10, (a, b, o, u, v) => T(FON, v < 2 ? .75 : v > 7 ? .1 : .4 + (u % 18 < 3 && v > 3 && v < 6 ? .35 : 0)));
  const cx = x + l / 2, w = l * .3; poly(t, spline([[cx - w, 232], [cx - w, y0 + 78], [cx, y0 + 44], [cx + w, y0 + 78], [cx + w, 232]], 6), N, N); poly(t, spline([[cx - w - 8, 236], [cx - w - 9, y0 + 74], [cx, y0 + 34], [cx + w + 9, y0 + 74], [cx + w + 8, 236]], 6), (a, b, o) => (o === N ? 0 : T(FON, .5 - (a - cx) / w * .16 + (b < y0 + 70 ? .15 : 0))), N);
  // la cheminée
  piece(t, [[cx - 20, -4], [cx + 20, -4], [cx + 26, y0 + 2], [cx - 26, y0 + 2]], FON, { r: 14, amb: .2, bord: N, detail: (a, b) => (b % 22 < 2 ? -.2 : b % 22 < 4 ? .2 : 0) }); ombre(t, cx, 258, l * .6, 8, .6);
}
function passerelles(t) {
  for (const [a, b] of [[0, 292], [668, W]]) { rectF(t, a, 84, b - a, 9, (x, y, o, u, v) => T(FON, v < 2 ? .5 : v > 6 ? .9 : ((x >> 2) & 1 ? .1 : .36))); for (let x = a + 6; x < b; x += 26) rectF(t, x, 52, 3, 33, (X, y, o, u) => T(FON, .62 - u * .2)); for (const y of [52, 66]) rectF(t, a, y, b - a, 3, (x, Y, o, u, v) => T(FON, v < 1 ? .85 : .3)); for (let x = a + 30; x < b; x += 78) { trait(t, x, 93, x + 18, 116, T(FON, .3), 4); trait(t, x + 36, 93, x + 18, 116, T(FON, .22), 4); } }
  for (const x of [262, 690]) { for (const d of [0, 15]) rectF(t, x + d, 92, 3, 160, (X, y, o, u) => T(FON, .7 - u * .2)); for (let y = 98; y < 250; y += 10) rectF(t, x, y, 18, 2, () => T(FON, .55)); }
}
function sol(t) {
  rectF(t, 0, SOL, W, H - SOL, (x, y) => {
    const d = Math.hypot((x - CX) / RIG.rx, (y - RIG.cy) / RIG.ry), a = Math.atan2((y - RIG.cy) / RIG.ry, (x - CX) / RIG.rx);
    if (d < 1) { // l'arène : anneaux de fonte, plaques en rayons
      const n = d < .34 ? 0 : d < .68 ? 1 : 2, b = [.34, .68, 1][n], a0 = n ? [.34, .68][n - 1] : 0, S = [1, 12, 20][n], q = ((a / TAU + 1) * S) % 1, w = Math.min(q, 1 - q) * TAU / S * d * RIG.rx, e = (b - d) * RIG.ry, f = (d - a0) * RIG.ry; let k = .46 + (hacher(Math.floor((a / TAU + 1) * S), n, 531) - .5) * .09 + (fbm(x * .04, y * .06, 3, 532) - .5) * .04;
      if (n && w < 1.2) k -= .24; else if (n && w < 2.6) k += .08; if (e < 1.2) k -= .22; else if (f < 1.4 && n) k += .16; if (n === 2 && Math.abs(e - 7) < 1 && w > 7) k += .1; if (n === 1 && ((x + y * 2) % 13 < 2) && e > 5 && f > 5 && w > 6) k += .07;
      return T(FON, k);
    }
    if (y < SOL + 4) return N; const v = vBlocs(x, y - SOL, 66, 30, 533, .5); return T(BAS, v * .7 + .06);
  });
  parapluie(t, CX, RIG.cy + 12, 58, FON.map(c => mix(c, hx('#8a5a4a'), .16)), { manche: false }); poly(t, ellipse(CX, RIG.cy, 116, 37, 60), (x, y, o) => { const d = Math.hypot((x - CX) / 116, (y - RIG.cy) / 37); return d > .94 ? T(FON, .68 - (y - RIG.cy) / 37 * .2) : 0; });
  // éclats de verre, chaînes tombées, creusets, sur les bords seulement
  for (let i = 0; i < 30; i++) { const s = i & 1 ? 1 : -1, x = CX + s * (190 + hacher(i, 0, 541) * 270), y = 268 + hacher(i, 1, 541) * 44, l = 5 + hacher(i, 2, 541) * 13, a = hacher(i, 3, 541) * 6; const P = [0, 1, 2].map(k => [x + Math.cos(a + k * 2.2) * l, y + Math.sin(a + k * 2.2) * l * .5]); ombre(t, x + 2, y + 3, l, l * .4, .5); poly(t, P, (X, Y, o) => mix(o, T(VER, .5 + ((X + Y) % 9 < 3 ? .4 : 0)), .72), T(VER, .9)); }
  for (const [x, y, s] of [[34, 300, 1], [926, 566, .9], [32, 572, 1]]) { ombre(t, x, y + 12, 34 * s, 9, .6); piece(t, [[x - 24 * s, y - 20], [x + 24 * s, y - 20], [x + 16 * s, y + 12], [x - 16 * s, y + 12]], FON, { r: 9, amb: .26, bord: N }); poly(t, ellipse(x, y - 20, 24 * s, 7), T(FON, .6), N); poly(t, ellipse(x, y - 19, 19 * s, 5), (X, Y) => T(MET, .55 + (Y - y + 19) * .05 + (hacher(X >> 2, Y, 5) - .5) * .2)); }
}
// la rigole : chaque pixel connaît sa place le long du tour, pour que le métal y coure
let RIGOLE = null;
function rigole() {
  const I = [], A = [], E = []; for (let y = 300; y < 592; y++) for (let x = 28; x < 932; x++) { const d = Math.hypot((x - CX) / (RIG.rx + 9), (y - RIG.cy) / (RIG.ry + 6)), e = Math.abs(d - 1) * 130; if (e > 6) continue; I.push(y * W + x); A.push((Math.abs(Math.atan2((x - CX) / RIG.rx, -(y - RIG.cy) / RIG.ry)) / Math.PI * 900 + fbm(x * .05, y * .05, 2, 551) * 60) | 0); E.push(e > 4.6 ? 3 : e > 3.2 ? 2 : e > 1.6 ? 1 : 0); }
  for (let y = 292; y < 322; y++) for (let x = CX - 34; x < CX + 34; x++) { const w = 11 + Math.max(0, 303 - y) ** 2 * .12, e = Math.abs(x - CX) - w; if (e > 5 || (e > 2 && y < 302)) continue; I.push(y * W + x); A.push((y - 322) * 3); E.push(e > 2 ? 3 : e > 0 ? 2 : e > -4 ? 1 : 0); }
  RIGOLE = { I: Int32Array.from(I), A: Int16Array.from(A), E: Uint8Array.from(E) };
}
let GUEULE = null, FOND = null, BAT = null, POCHE = null, CROC = null, GARDE = null;
function peindre() {
  const t = new Toile(W, H); mur(t); four(t, 8, 108, 96); four(t, 712, 104, 104); passerelles(t); sol(t); cuveBrisee(t);
  GUEULE = new Uint8Array(W * 240); for (const cx of [62, 764]) for (let y = 130; y < 232; y++) for (let x = cx - 34; x < cx + 34; x++) if (t.px[y * W + x] === N) GUEULE[y * W + x] = 1;
  // la porte de sortie : le jour, froid, passe dessous
  piece(t, [[858, 92], [966, 92], [966, 256], [858, 256]], FON, { r: 6, amb: .24, bord: N }); rectF(t, 872, 116, 88, 136, (x, y, o, u, v) => (v > 131 ? hx('#bfe8ff') : T(FON, .34 + (v % 26 < 2 ? -.2 : v % 26 < 4 ? .2 : 0) + (u % 88 < 3 ? .2 : 0)))); rectF(t, 872, 98, 88, 15, () => N); texteC(t, 'DEHORS', 916, 101, T(JAU, .9), 2);
  eclairer(t, (x, y) => (y < SOL ? [.42 + y / SOL * .1, .34 + y / SOL * .06, .54] : [.74, .64, .8]), [{ x: CX, y: 236, rx: 260, ry: 130, c: [1.3, .58, .5], k: .85 }, { x: CX, y: 300, rx: 330, ry: 90, c: [1.1, .5, .3], k: .6 }, { x: CX, y: RIG.cy, rx: 430, ry: 170, c: [.5, .26, .3], k: .6 }, { x: 62, y: 210, rx: 110, ry: 90, c: [1.3, .62, .2], k: .8 }, { x: 764, y: 210, rx: 100, ry: 90, c: [1.3, .62, .2], k: .8 }, { x: 916, y: 270, rx: 70, ry: 60, c: [.4, .7, 1], k: .7 }], { n: 48, grain: 0 });
  lueur(t, CX, 236, 230, 110, hx('#ff5a3a'), .26); lueur(t, 916, 262, 70, 22, hx('#bfe8ff'), .5); lueur(t, CX, 100, 150, 90, hx('#7a1aa0'), .22);
  FOND = t; rigole();
  BAT = lampe(t, c => { lueur(c, CX, 262, 330, 120, ORANGE, .4, 12); lueur(c, CX, 120, 190, 110, hx('#c02ac0'), .28); lueur(c, 62, 230, 120, 90, ORANGE, .34); lueur(c, 764, 230, 110, 90, ORANGE, .34); });
  POCHE = [0, 1, 2, 3, 4, 5].map(k => objet(76, 76, g => { const R = p => tourner(p, 38, 26, k * .15); piece(g, R([[14, 14], [62, 14], [56, 58], [48, 66], [28, 66], [20, 58]]), FON, { r: 12, amb: .24, bord: N, detail: (x, y) => ((y | 0) % 20 < 2 ? .18 : 0) }); poly(g, R(ellipse(38, 15, 23, 6)), T(MET, .86), T(FON, .8)); piece(g, R([[58, 10], [72, 8], [62, 22]]), FON, { r: 4, bord: N }); piece(g, ellipse(38, 26, 5, 5), JAU, { r: 4, bord: N }); }));
  CROC = objet(24, 34, g => { piece(g, ruban([[12, 0, 3], [12, 12, 4], [20, 20, 4], [14, 30, 3.4], [5, 26, 2.4], [4, 20, 1]], 6), FON, { r: 4, amb: .4, bord: N }); });
  GARDE = objet(30, 44, g => { const R = rampe(['#060308', '#1a0e1a', '#4a2430', '#9a4a3a'], 8), o = { r: 5, amb: .1, lum: [.1, .9, .3] }; piece(g, spline([[5, 44], [6, 20], [11, 15], [20, 15], [25, 20], [25, 44]], 5), R, o); piece(g, spline([[10, 10], [11, 3], [16, 0], [21, 3], [21, 11], [15, 16]], 5), R, o); g.rect(12, 7, 8, 2, hx('#c060ff')); trait(g, 26, 6, 26, 44, R[2], 2); });
}
const chaine = (t, x, y0, y1, a, R) => { for (let y = y0, k = 0; y < y1; y += 5, k++) { const X = Math.round(x + a * ((y - y0) / 100) ** 1.4); if (k & 1) { t.rect(X, y, 2, 6, T(R, .7)); t.pt(X + 2, y + 2, N); } else { t.rect(X - 2, y, 6, 1, T(R, .8)); t.rect(X - 2, y, 1, 6, T(R, .75)); t.rect(X + 3, y, 1, 6, T(R, .35)); t.rect(X - 2, y + 5, 6, 1, T(R, .3)); } } };
export function creer() {
  const F = bruitF(); if (!FOND) peindre();
  const t = new Toile(W, H), px = t.px, nM = MET.length - 1;
  const metal = (x0, x1, y, e, s, b) => { const r = ((y * 3 - s * 6 | 0) & 255) << 8, r2 = ((y * 5 + s * 9 | 0) & 255) << 8, d = s * 11 | 0; for (let x = Math.max(0, x0); x < Math.min(W, x1); x++) { const n = F[r | (x + d & 255)] * .6 + F[r2 | ((x * 2 - d) & 255)] * .4, k = Math.min(1, Math.min(x - x0, x1 - x) / e); px[y * W + x] = MET[borne((b + (n - .5) * .75) * nM * (.35 + .65 * k), 0, nM) | 0]; } };
  return { image(s) {
    t.copier(FOND); const bt = .5 + .22 * Math.sin(s * 2.1) + .16 * Math.sin(s * 5.3 + 1); BAT.poser(t, bt);
    // les fours : la gueule, la grille devant
    for (const [cx, y0, w, g] of [[62, 96, 31, 1], [764, 104, 30, 2]]) { for (let y = 232 - 96; y < 232; y++) { const Y = y, h = 232 - Y; for (let x = -w; x < w; x++) { const i = Y * W + cx + x; if (!GUEULE[i]) continue; const n = F[((Y * 2 + s * 120 | 0) & 255) << 8 | ((x * 3 + g * 80) & 255)], k = n * .9 + .5 - h / 105 - (x / w) ** 2 * .3; if (k > .12) px[i] = FEU[Math.min(5, k * 6 | 0)]; } } for (let x = -w + 6; x < w; x += 11) { t.vl(cx + x, y0 + 60 + Math.abs(x) * .5, 232, N); t.vl(cx + x + 1, y0 + 60 + Math.abs(x) * .5, 232, T(FON, .35)); } t.rect(cx - w, 186, w * 2, 3, N); halo(t, cx, 200, 54, ORANGE, .2 + .1 * Math.sin(s * 7 + g)); }
    // les gardes sur la passerelle
    for (const [x, v, g] of [[60, 1, 0], [196, 1, 2], [860, 1, 4]]) { const a = s * .4 * v + g, X = x + Math.sin(a) * 34; blit(t, GARDE, X, 41 + (Math.sin(s * 6 + g) > 0 ? 1 : 0), Math.cos(a) < 0); }
    // le métal dans la cuve, sa surface qui bout ; la cascade ; la flaque
    for (let y = 196; y < 232; y++) { const d = (y - 196) / 36, w = 150 - (y < 206 ? (206 - y) ** 2 * .35 : 0); metal(CX - w | 0, CX + w | 0, y, 26, s, .5 + d * .28); } 
    for (let i = 0; i < 5; i++) { const per = 1.5 + i * .37, a = s / per + i * .3, p = a % 1, x = CX - 110 + hacher(i, Math.floor(a), 561) * 220, y = 206 + hacher(i, Math.floor(a), 562) * 18, r = 2 + p * 7; if (p < .8) { for (let q = 0; q < Math.PI; q += .12) t.rect(x + Math.cos(q) * r, y - Math.sin(q) * r * .8, 2, 1, MET[nM - 2]); } else for (let q = 0; q < 6; q++) t.rect(x + (q - 2.5) * 5 * p, y - 8 - Math.sin(q * 1.2) * 9 * p, 2, 2, MET[nM - 3]); }
    { // le bord de la jupe, repris du fond, laisse passer la cascade au milieu
      for (let y = 222; y < 282; y++) for (let x = 296; x < 666; x++) { const e = 226 + Math.cos((x - CX) / 184 * 1.4) * 8, c = Math.abs(x - CX - Math.sin(y * .1) * 3), w = 40 + (y - 222) * .18; if (y < e) continue; const i = y * W + x; if (c < w) { const n = F[((y - s * 46 | 0) & 255) << 8 | ((x * 3) & 255)] * .6 + F[((y * 2 - s * 90 | 0) & 255) << 8 | (x & 255)] * .4; px[i] = MET[borne((.68 + (n - .5) * .7 - (c / w) ** 4 * .5) * nM, 0, nM) | 0]; } } }
    for (let y = 270; y < 300; y++) { const d = (y - 285) / 15, w = Math.sqrt(Math.max(0, 1 - d * d)) * 128 + Math.sin(y * .7) * 5; if (w > 6) metal(CX - w | 0, CX + w | 0, y, 22, s, .62); }
    // LA RIGOLE : des pulsations courent autour de l'arène
    { const { I, A, E } = RIGOLE, n = I.length, d = s * 130; for (let i = 0; i < n; i++) { const e = E[i]; if (e === 3) { px[I[i]] = N; continue; } const a = A[i] - d, w = SI[(a * 2.4 & 1023)] * .24 + SI[(a * .8 & 1023)] * .22; px[I[i]] = MET[borne((.56 + w - e * .15) * nM, 0, nM) | 0]; } }
    // la grue, sa poche de coulée qui verse
    { const x = 214 + Math.sin(s * .22) * 26, p = (s % 9) / 9, k = p < .3 ? 0 : p < .42 ? (p - .3) / .12 : p < .72 ? 1 : p < .84 ? 1 - (p - .72) / .12 : 0, q = Math.round(k * 5); t.rect(140, 6, 170, 7, T(FON, .28)); t.rect(140, 6, 170, 2, T(FON, .5)); t.rect(x - 14, 4, 28, 12, T(FON, .5)); chaine(t, x, 14, 112, Math.sin(s) * 2, FON); blit(t, POCHE[q], x - 38, 100); if (k > .8) { const X = Math.round(x + 32), y0 = 142; for (let y = y0; y < 262; y++) { const w = 4 + Math.sin(y * .2 - s * 16) * 1.4; for (let u = -w | 0; u <= w; u++) t.pt(X + u, y, MET[borne((.9 - Math.abs(u) / w * .32 + Math.sin(y * .3 - s * 20) * .06) * nM, 0, nM) | 0]); } halo(t, X, 258, 40, ORANGE, .6); gerbe(t, X, 258, s, 4, { per: .4, n: 12, v: 110, c: [MET[nM], MET[nM - 4], MET[nM - 9]] }); } piece0(t, 246, 262); }
    // les chaînes et leurs crochets
    for (const [x, y, g] of [[164, 108, 0], [318, 60, 1.4], [612, 74, 2.6], [668, 128, 3.3], [838, 100, 4.1]]) { const a = Math.sin(s * 1.15 + g) * 7; chaine(t, x, -2, y, a, FON); const e = a * ((y + 2) / 100) ** 1.4; blit(t, CROC, x + e - 11, y - 2); }
    // les câbles arrachés du berceau : arcs violets
    for (const [x, y, g] of [[384, 118, 1], [446, 136, 2], [524, 124, 3], [584, 102, 4]]) { if (hacher(Math.floor(s * 12), g, 571) > .72) { let a = x, b = y; for (let k = 0; k < 7; k++) { const c = a + (hacher(k, Math.floor(s * 24), g) - .5) * 22, d = b + 6 + hacher(k, Math.floor(s * 24), g + 9) * 8; trait(t, a, b, c, d, k & 1 ? BL : T(VIO, .7), 1); a = c; b = d; } halo(t, x, y, 22, VIOL, .6); } gerbe(t, x, y, s, g + 10, { per: 2.4 + g * .3, n: 10, v: 80, c: [BL, T(VIO, .8), T(VIO, .5)] }); }
    // lampes d'alarme, vis de verre qui scintillent
    for (const [x, g] of [[284, 0], [676, 1.6]]) { const a = Math.abs(Math.sin(s * 3 + g)); t.rect(x - 4, 74, 9, 9, mix(hx('#4a0808'), hx('#ff4030'), a)); halo(t, x, 78, 26, hx('#ff3020'), a * .6); }
    for (let i = 0; i < 9; i++) { const x = [340, 366, 352, 334, 620, 598, 612, 528, 420][i], y = [70, 100, 146, 200, 60, 110, 168, 50, 48][i]; if (Math.floor(s * 2 + i * 1.7) % 5 === 0) { t.hl(x - 3, x + 3, y, BL); t.vl(x, y - 3, y + 3, BL); } }
    // fumée du plafond, vapeurs, braises
    panache(t, { x: CX - 30, y: 190, h: 200, l0: 60, l1: 150, vent: .1, R: FUM, vit: 26, g: 3, opa: .5, dens: .86, chaud: hx('#8a2a4a') }, s);
    panache(t, { x: 62, y: 60, h: 66, l0: 18, l1: 44, vent: .5, R: FUM, vit: 30, g: 5, opa: .7 }, s);
    braises(t, 60, 300, 660, 280, 270, s, 11, MET.filter((c, i) => i % 4 === 3), 14); braises(t, 18, 60, 900, 590, 260, s, 12, MET.filter((c, i) => i % 4 === 3), -20);
    for (let i = 0; i < 4; i++) { const p = ((s * .8 + i * .31) % 1), x = [404, 438, 532, 560][i]; t.rect(x, 74 + p * p * 126, 2, 5, MET[nM - 6]); }
    { const a = .5 + .5 * Math.sin(s * 1.7); halo(t, 916, 256, 30, hx('#bfe8ff'), .25 + a * .2); }
    return t;
  } };
}
let MOUL = null; function piece0(t, x, y) { if (!MOUL) MOUL = objet(70, 26, g => { piece(g, [[2, 4], [68, 4], [62, 25], [8, 25]], FON, { r: 6, amb: .3, bord: N }); poly(g, [[7, 6], [63, 6], [60, 12], [10, 12]], T(MET, .8), N); }); blit(t, MOUL, x - 35, y - 6); }
const SI = Float32Array.from({ length: 1024 }, (_, i) => Math.sin(i / 1024 * TAU)), FUM = rampe(['#0a060c', '#1c1018', '#341a26', '#5a2c36', '#8a4a44'], 7);
void lisse; void plus; void cerner; void flamme; void gresille; void barreau;
