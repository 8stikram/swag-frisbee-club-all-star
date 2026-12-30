// A · LE CONCERT EN FEU. LUMIÈRE : l'incendie de la scène au centre (orange), deux
// projecteurs rouges encore branchés, la ville froide derrière les vitres crevées.
import { K, N, MAR, ORR, FER, VEL, CX, CY, poser, colonne, tambour, gravats, treillis, enceinte, ecranLed, visage, arene, felures, cone, cendres } from './decor_mikratos_commun.mjs';
const { Toile, W, H, fbm, hacher, hx, mix, plus, rampe, T, rectF, poly, trait, spline, ruban, piece, eclairer, lueur, ombre, lampe, halo, objet, blit, panache, flamme, braises, gerbe, etoffe, cerner, FEU, borne } = K;
const LED = rampe(['#1a0206', '#5a0614', '#c01020', '#ff3a34', '#ffb090', '#fff4e0'], 12), FUM = rampe(['#0a070c', '#1a1218', '#33222a', '#5a3a3a', '#86594c'], 7), VIT = hx('#8fb4e0');
let F = null;
function ville(t) {
  const CI = rampe(['#0a0a1c', '#1a1a3a', '#3a2a50', '#7a3a4a', '#c0603a'], 18);
  rectF(t, 0, 0, W, 250, (x, y) => T(CI, .08 + y / 250 * .62 + (fbm(x * .008, y * .02, 4, 61) - .5) * .4));
  for (const [pl, n] of [[0, 30], [1, 22], [2, 14]]) for (let i = 0; i < n; i++) { const x0 = hacher(i, pl, 62) * W - 20 | 0, l = 20 + pl * 10 + hacher(i, 3, 62 + pl) * 24 | 0, h = 50 + pl * 14 + hacher(i, 4, 62 + pl) * 80 | 0, c = [hx('#3c2c4c'), hx('#241c38'), hx('#120e20')][pl];
    rectF(t, x0, 250 - h, l, h, (x, y, o, u, v) => (u % (4 + pl) > 1 && u < l - 2 && v % (6 + pl) > 3 && hacher(u / (4 + pl) | 0, v / (6 + pl) | 0, i * 9 + pl) < .34 ? [hx('#8a6a5a'), hx('#d49a4a'), hx('#ffd070')][pl] : u === l - 1 ? N : c)); }
}
function vitres(t) {
  // baies : montants tordus, verre en crocs qui reste dans les angles
  for (let k = 0; k <= 8; k++) { const x = k * 120; for (const s of [0, 1]) { const X = x + s * 120, a = s ? -1 : 1, g = 70 + k * 2 + s; for (const [y0, d] of [[8, 1], [250, -1]]) { const P = [[X, y0]]; const L = 40 + hacher(g, d, 71) * 60, M = 34 + hacher(g, d, 72) * 60; P.push([X + a * L, y0], [X + a * L * .55, y0 + d * M * .35], [X + a * L * .5, y0 + d * M * .62], [X + a * 12, y0 + d * M * .8], [X, y0 + d * M * 1.5]); poly(t, P, (x, y, o) => mix(o, VIT, ((x + y * .7) % 30 + 30) % 30 < 8 ? .34 : .17), mix(VIT, 0xffffffff, .3)); } } }
  for (let x = 0; x <= W; x += 120) rectF(t, x - 4, 0, 8, 250, (X, y, o, u) => T(FER, [.2, .7, .55, .5, .42, .3, .2, .1][u]));
  rectF(t, 0, 0, W, 12, (x, y, o, u, v) => T(FER, v > 9 ? .1 : .32 - v * .015)); rectF(t, 0, 128, W, 5, (x, y, o, u, v) => (hacher(x / 120 | 0, 3, 73) < .5 ? T(FER, .6 - v * .1) : 0));
}
function peindre() {
  const t = new Toile(W, H); ville(t); vitres(t);
  arene(t, { k0: .5, dehors: (x, y) => T(MAR, .26 + (K.vBlocs(x, y - 236, 74, 34, 81, .5) - .5) * .7) });
  // la scène éventrée : plateau noir, planches arrachées, trou en feu
  piece(t, [[286, 200], [674, 200], [686, 254], [274, 254]], FER, { r: 7, amb: .2, bord: N, detail: (x, y) => (y < 208 ? .3 : ((x + 700) % 34 < 2 ? -.2 : 0) + (y > 246 ? .1 : -.04)) });
  rectF(t, 282, 198, 396, 5, (x, y, o, u, v) => T(ORR, v < 1 ? .85 : .5 - v * .06));
  poly(t, [[392, 198], [420, 206], [430, 226], [462, 240], [500, 238], [528, 244], [548, 222], [566, 212], [580, 198]], N, T(ORR, .3));
  for (let i = 0; i < 9; i++) { const x = 398 + i * 21, a = -1.57 + (hacher(i, 0, 82) - .5) * 1.5, L = 16 + hacher(i, 1, 82) * 26; piece(t, ruban([[x, 210, 5], [x + Math.cos(a) * L, 210 + Math.sin(a) * L, 3.4]], 4), rampe(['#120a0a', '#3a2018', '#6e4028', '#b0703c'], 10), { r: 4, amb: .3, bord: N }); }
  // LES COLONNES : deux cassées, deux qui tiennent
  colonne(t, 70, 34, 250, 46, MAR, { g: 3, lum: .4 }); colonne(t, 212, 128, 250, 46, MAR, { g: 5, casse: true, lum: .4 }); colonne(t, 750, 86, 250, 46, MAR, { g: 8, casse: true, lum: -.4 }); colonne(t, 890, 34, 250, 46, MAR, { g: 11, lum: -.4 });
  // les murs d'enceintes effondrés
  const E = enceinte(56, 72, 2), E2 = enceinte(50, 62, 3); for (const [x, y, a, s] of [[300, 176, .08, E], [262, 214, -.3, E], [322, 226, 1.42, E2], [664, 172, -.14, E], [700, 214, .42, E], [640, 226, 1.7, E2]]) { ombre(t, x, y + 34, 44, 9, .5); poser(t, s, x, y, a); }
  // LE FRONTON FENDU EN DEUX : la moitié gauche penche, la droite est tombée
  const FR = d => objet(210, 82, g => { piece(g, d > 0 ? [[2, 78], [2, 70], [186, 4], [194, 22], [180, 34], [192, 48], [178, 62], [188, 78]] : [[208, 78], [208, 70], [24, 4], [16, 22], [30, 34], [18, 48], [32, 62], [22, 78]], ORR, { r: 6, amb: .3, bord: N, detail: (x, y) => { const X = d > 0 ? x : 210 - x, m = 70 - X * .358, b = y - m; return (b > 9 && b < 12 ? -.26 : b > 12 && y < 62 ? -.17 + (fbm(x * .06, y * .06, 3, 84) - .5) * .3 : 0) + (y > 63 && y < 74 && (x + 90) % 12 < 5 ? -.24 : 0) + (y > 61 && y < 63 ? .2 : 0); } }); K.texte(g, d > 0 ? 'MIKR' : 'ATOS', d > 0 ? 122 : 34, 44, T(ORR, .1), 2, T(ORR, .8)); });
  poser(t, FR(1), 372, 60, -.1); poser(t, FR(-1), 604, 78, .3);
  // LE TREILLIS tombé en travers, ses projecteurs morts
  poser(t, treillis(300, 26, 3, 5), 612, 150, .62); poser(t, treillis(210, 24, 5, 3), 300, 116, -.92);
  for (const [x0, y0, x1, y1, c] of [[120, 10, 246, 176, 40], [520, 10, 700, 120, 60], [820, 10, 740, 240, -30]]) K.cable(t, x0, y0, x1, y1, c, [T(FER, .5), T(FER, .25), N], 3);
  // au sol, sur les bords : tambours, enceintes, gravats
  tambour(t, 128, 262, 74, 22, MAR, 1, 91); tambour(t, 836, 258, 62, 20, MAR, -1, 92); tambour(t, 30, 566, 80, 28, MAR, 1, 93); poser(t, enceinte(58, 74, 6), 928, 566, .5);
  gravats(t, 130, (i, h) => { const a = h(0) * 6.283, d = 1.04 + h(1) * .3, x = CX + Math.cos(a) * 400 * d, y = CY + Math.sin(a) * 150 * d; return y > 252 && y < 598 ? [x, y] : null; }, MAR, 94, 2, 11); gravats(t, 34, (i, h) => [60 + h(0) * 840, 290 + h(1) * 280], MAR, 95, 1.5, 3.4);
  const fe = felures(t, 480, 318, 8, 330, 96);
  eclairer(t, (x, y) => (y < 250 ? [.5, .46, .62] : [.42, .4, .56]), [{ x: 484, y: 214, rx: 250, ry: 130, c: [1.35, .66, .3], k: .95 }, { x: 484, y: 300, rx: 380, ry: 130, c: [1.15, .6, .34], k: .75 }, { x: 212, y: 130, rx: 90, ry: 90, c: [1.2, .5, .22], k: .5 }, { x: 750, y: 90, rx: 90, ry: 90, c: [1.2, .5, .22], k: .5 }], { n: 20 });
  lueur(t, 484, 214, 260, 120, hx('#ff6a1e'), .3, 12);
  const BAT = lampe(t, c => { lueur(c, 484, 230, 360, 150, hx('#ff7a24'), .34, 12); lueur(c, 484, 330, 420, 120, hx('#ff5a1e'), .16, 9); });
  const TAPIS = objet(44, 120, g => { rectF(g, 0, 0, 44, 120, (x, y, o, u, v) => (v > 84 + fbm(x * .2, 1, 3, 98) * 50 ? 0 : v > 78 + fbm(x * .2, 1, 3, 98) * 50 ? hx('#ff7a24') : u < 3 || u > 40 ? T(ORR, .55) : T(VEL, .5 + Math.sin(u * .5) * .16))); });
  F = { t, fe, BAT, EC: ecranLed(196, 108, 7), TAPIS };
}
export function creer() { if (!F) peindre(); const t = new Toile(W, H), ec = new Toile(196, 108);
  return { image(s) {
    t.copier(F.t); const b = Math.max(0, 1 - ((s * 140 / 60) % 1) * 3), v = .5 + .25 * Math.sin(s * 7) + .15 * Math.sin(s * 13); F.BAT.poser(t, v);
    panache(t, { x: 440, y: 190, h: 200, l0: 40, l1: 120, vent: -.3, R: FUM, g: 2, opa: .72, chaud: hx('#c04a1e') }, s);
    // l'écran géant, pendu par un coin : le visage enragé
    ec.vider ? ec.vider() : ec.px.fill(0); F.EC.dessiner(ec, (x, y) => visage(x, y, s) * (.78 + b * .3), LED);
    const a = .13 + Math.sin(s * .9) * .025; K.cable(t, 404, 8, 392, 66, 0, [T(FER, .7), T(FER, .3), N], 3); K.cable(t, 560, 8, 582, 92, 0, [T(FER, .7), T(FER, .3), N], 3); poser(t, ec, 484, 126, a); halo(t, 484, 126, 110, hx('#ff2030'), .16 + b * .12);
    gerbe(t, 400, 172, s, 4, {}); gerbe(t, 578, 92, s + 1, 5, {});
    // le feu de la scène, des colonnes, des enceintes
    for (const [x, y, l, h, g] of [[486, 246, 58, 96, 1], [428, 232, 26, 56, 2], [548, 230, 28, 62, 3], [262, 206, 18, 44, 4], [700, 190, 20, 50, 5], [212, 132, 17, 40, 6], [750, 92, 17, 42, 7], [926, 542, 16, 34, 8], [660, 140, 12, 30, 9]]) flamme(t, x, y, l, h, s, g);
    panache(t, { x: 750, y: 64, h: 70, l0: 10, l1: 40, vent: .5, R: FUM, g: 6, opa: .7, chaud: hx('#a03a1e') }, s); panache(t, { x: 212, y: 100, h: 110, l0: 10, l1: 46, vent: -.3, R: FUM, g: 7, opa: .7, chaud: hx('#a03a1e') }, s);
    etoffe(t, F.TAPIS, 120, 30, s, 5, 1); etoffe(t, F.TAPIS, 800, 30, s, 5, 2);
    for (const [x, y, k, z, e] of F.fe) { const q = (.35 + .3 * Math.sin(s * 3 - k * 6)) * k + b * .2 * k; if (q > .06 && z < e) { const i = y * W + x; t.px[i] = mix(t.px[i], T(FEU, .16 + k * .42), Math.min(1, q * 1.7)); } }
    cone(t, 150, 12, 1.05 + Math.sin(s * .8) * .22, 560, 70, hx('#ff1c2c'), .3 + b * .1); cone(t, 820, 12, 2.1 + Math.sin(s * .7 + 2) * .22, 560, 70, hx('#ff1c2c'), .3 + b * .1);
    braises(t, 70, 300, 680, 250, 250, s, 21, FEU, 20); braises(t, 40, 40, 920, 590, 320, s, 22, FEU, 26); cendres(t, 60, s, 23, [hx('#7a6a6a'), hx('#4a4044')]);
    return t; } }; }
