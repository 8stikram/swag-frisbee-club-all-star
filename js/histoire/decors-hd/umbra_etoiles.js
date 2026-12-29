// ---------------------------------------------------------------------------
// PARMI LES ÉTOILES — chapitre 10, le combat des GÉANTS, vu DE CÔTÉ : le Zord
// contre le kaiju (300 px de haut, pieds à y = 540), sur le dernier morceau de
// monde encore entier.
//
// LUMIÈRE (déclarée d'abord) : un SOLEIL d'or, bas, derrière la crête de
// droite ; il allume le bord des nuages, la planète en croissant et l'arête de
// la croûte. Le milieu du ciel (y 150-520) reste une grande poche d'encre où
// les géants se détachent.
//
// MATIÈRES : gaz (nébuleuse indigo, violet, or), neuf sols de mondes recousus
// au fil lumineux, roche d'astéroïde, terre arrachée, bitume, tuiles, brique.
//
// CE QUI BOUGE : la planète tourne, ses coutures battent et des navettes de
// lumière y courent ; l'anneau d'astéroïdes ; les débris de mondes en orbite ;
// les étoiles qui scintillent, les filantes, la comète ; le soleil et ses rais ;
// la lave de la croûte, ses fumerolles, ses pierres qui flottent ; les
// lampadaires de la rue morte ; un vaisseau de secours au loin ; la poussière.
// ---------------------------------------------------------------------------
import { Toile, W, H, TAU, fbm, bruit, hacher, lisse, borne, hx, mix, plus, rampe, T, rectF, poly, trait, cable, spline, ruban, ellipse, piece, vBlocs, eclairer, lueur, ombre, lampe, halo, gresille, objet, voiler, blit, tours, panache, bruitF, brume, braises } from './umbra_kit.js';

export const BORNES = [50, 510, 910, 588];
export const SORTIE = null, OBSTACLES = [], ETAT = {};
const N = hx('#05040f'), BL = hx('#ffffff');
const IND = rampe(['#04030e', '#0b0920', '#17123c', '#2c1d62', '#52308e', '#8a4cb8', '#d084c8', '#ffd8c0'], 44), OR = rampe(['#2a1410', '#6a3418', '#b86a24', '#f0ac40', '#ffe08a', '#fffbe0'], 20), ROC = rampe(['#07060f', '#141126', '#282040', '#46365c', '#765876', '#b98c84', '#ffd9a0'], 22);
const VIO = rampe(['#1c0838', '#5a1aa0', '#a84af0', '#e0a0ff', '#ffffff'], 14), LAV = rampe(['#3a0a50', '#9a1a90', '#f04a80', '#ffa060', '#fff0c0'], 14), DORE = hx('#ffc860'), VIOL = hx('#b050ff');
const PL = { x: 236, y: 118, r: 104 }, SO = { x: 838, y: 452 };

// ---- LE CIEL --------------------------------------------------------------------------------
function ciel(t) {
  rectF(t, 0, 0, W, H, (x, y) => {
    const wx = x + (fbm(x * .006, y * .006, 4, 901) - .5) * 260, wy = y + (fbm(x * .006 + 7, y * .006, 4, 902) - .5) * 200, n = fbm(wx * .0052, wy * .0075, 5, 903), f = 1 - Math.abs(fbm(wx * .008 + 4, wy * .011, 4, 904) * 2 - 1);
    // la voie : une grande écharpe qui monte de gauche à droite
    const b = (y - (330 - x * .3)) / 150, e = Math.exp(-b * b), c = Math.exp(-(((x - 470) / 330) ** 2 + ((y - 350) / 150) ** 2)); // c : la poche d'encre
    let v = .06 + n * .16 + e * (n * .46 + f ** 5 * .34) + Math.max(0, .5 - y / 260) * n * .3; v *= 1 - c * .72;
    let k = T(IND, v); const d = Math.hypot((x - SO.x) / 330, (y - SO.y) / 230), o = Math.max(0, 1 - d); if (o > 0) k = mix(k, T(OR, .1 + n * .5 + o * .5 + f ** 6 * .3), Math.min(.92, o ** 1.3 * (.5 + n * 1.0))); const g = Math.max(0, 1 - Math.hypot((x - 640) / 260, (y - 50) / 120)); if (g > 0) k = mix(k, T(OR, .12 + n * .7 + f ** 5 * .3), g * n * 1.1);
    return k;
  });
  for (let i = 0; i < 620; i++) { const x = hacher(i, 0, 911) * W | 0, y = hacher(i, 1, 911) ** 1.2 * 500 | 0, h = hacher(i, 2, 911), c = h > .8 ? OR[17] : h > .6 ? IND[40] : T(IND, .45 + h * .5); t.pt(x, y, y > 180 && x > 220 && x < 760 ? mix(c, N, .4) : c); if (h > .965) { t.hl(x - 1, x + 1, y, c); t.vl(x, y - 1, y + 1, c); } }
}
// ---- LA PLANÈTE recousue : neuf matières, déroulée en longitude --------------------------------
let PT = null, PC = null, PI = null; const TL = 512, TH = 128, S9 = [['#7a3a2c', '#c08050'], ['#c86a94', '#ffc8d0'], ['#7a1a2a', '#e8b850'], ['#c8d4e4', '#ffffff'], ['#1a7a5a', '#70e0a0'], ['#1a5a9a', '#6ac8e8'], ['#4a9ab8', '#d8f8ff'], ['#3a6a2a', '#a0c850'], ['#6a5a7a', '#c0b0c8']].map(r => rampe([hx(r[0]) && r[0], r[1]], 6));
function planete() {
  const g = Array.from({ length: 22 }, (_, i) => [hacher(i, 0, 921) * TL, 8 + hacher(i, 1, 921) * 112, i % 9]), id = new Uint8Array(TL * TH); PT = new Uint32Array(TL * TH); PC = new Uint8Array(TL * TH);
  for (let y = 0; y < TH; y++) for (let x = 0; x < TL; x++) { const X = x + (bruit(x * .05, y * .05, 922) - .5) * 22 * Math.min(1, Math.min(x, TL - x) / 20), Y = y + (bruit(x * .05 + 50, y * .05, 923) - .5) * 22 * Math.min(1, Math.min(x, TL - x) / 20); let a = 1e9, k = 0; g.forEach(([gx, gy], i) => { let dx = Math.abs(X - gx); dx = Math.min(dx, TL - dx); const d = Math.hypot(dx * .8, Y - gy); if (d < a) { a = d; k = i; } }); id[y * TL + x] = k; }
  for (let y = 0; y < TH; y++) for (let x = 0; x < TL; x++) { const k = g[id[y * TL + x]][2], n = fbm(x * .07, y * .09, 3, 924 + k); let v = .1 + n * .8; if (k === 0) v = vBlocs(x, y, 9, 5, 925); else if (k === 2) v = (x >> 2) % 3 === 0 ? 1 : .2 + n * .3; else if (k === 5) v = n * .5 + (Math.sin(y * .8 + n * 8) > .7 ? .4 : 0); else if (k === 8) v = (x % 7 < 2 || y % 7 < 2) ? .2 : .5 + n * .4; else if (k === 4) v = n > .55 ? .9 : .25; PT[y * TL + x] = T(S9[k], v); const i = y * TL + x, a = y * TL + (x + 1) % TL, b = Math.min(TH - 1, y + 1) * TL + x; if (id[i] !== id[a] || id[i] !== id[b]) PC[i] = 1; }
  const s = PC.slice(); for (let y = 1; y < TH - 1; y++) for (let x = 1; x < TL - 1; x++) if (!s[y * TL + x] && (s[y * TL + x - 1] || s[(y - 1) * TL + x])) PC[y * TL + x] = 2;
  const c = s.slice(); let q = 0; for (let y = 4; y < TH - 4; y++) for (let x = 5; x < TL - 5; x++) if (c[y * TL + x] === 1 && q++ % 24 === 0) for (let d = -4; d <= 4; d++) PC[(y + (c[y * TL + x + 1] === 1 ? d : 0)) * TL + x + (c[y * TL + x + 1] === 1 ? 0 : d)] = 1;
  const A = []; const { r } = PL; for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) { const d = Math.hypot(x, y) / r; if (d > 1) continue; const z = Math.sqrt(1 - d * d), u = x / r, v = y / r, c0 = Math.cos(.35), s0 = Math.sin(.35), X = u * c0 + v * s0, Y = -u * s0 + v * c0, l = u * .72 + v * .5 + z * .34; A.push((y + PL.y) * W + x + PL.x, Math.min(TH - 1, (Math.asin(borne(Y, -1, 1)) / Math.PI + .5) * TH | 0), ((Math.atan2(X, z) / TAU + .5) * TL) | 0, borne(Math.round((l * 1.25 + .16) * 15), 1, 16), d > .955 && l > .1 ? 1 : 0); }
  PI = Int32Array.from(A);
}
// ---- LA CROÛTE : le dernier bout de monde ------------------------------------------------------
const LAVES = [], crete = x => 508 + (fbm(x * .012, 3, 4, 931) - .5) * 26 - Math.max(0, 1 - Math.abs(x - 60) / 130) * 14 - Math.max(0, 1 - Math.abs(x - 900) / 120) * 18;
function croute(t) {
  for (let x = 0; x < W; x++) { const c = Math.round(crete(x)); for (let y = c; y < H; y++) { const d = y - c, X = (x - 480) / (1 + (y - 500) * .006); let v = .44 - d * .0022 + (fbm(x * .02, y * .06, 4, 932) - .5) * .3; const f = Math.abs(fbm(X * .018, y * .05, 3, 933) - .5); if (f < .012) v -= .26; else if (f < .022) v += .1; if (d < 1) v = .96; else if (d < 3) v += .24; t.px[y * W + x] = T(ROC, v); } }
  // une route coupée, ses pavés, ses rails : on y vivait
  poly(t, [[96, 540], [690, 528], [716, 546], [70, 562]], (x, y) => T(ROC, .3 + vBlocs(x + y, y, 16, 6, 934) * .16)); trait(t, 96, 540, 690, 528, T(ROC, .7), 2); trait(t, 70, 562, 716, 546, T(ROC, .14), 2); for (let x = 120; x < 690; x += 46) trait(t, x, 551 - (x - 120) * .02, x + 24, 550.4 - (x - 120) * .02, T(OR, .5), 2);
  // ce qui reste debout, aux deux bouts seulement
  const mur = (x, y, l, h, g, R) => { rectF(t, x, y - h, l, h, (X, Y, o, u, v) => { if (v < fbm(u * .13, g, 2, 935) * h * .62) return 0; const f = u % 15 > 4 && u % 15 < 11 && v % 19 > 6 && v % 19 < 15; return f ? T(ROC, .04) : T(R, vBlocs(X, Y, 8, 4, g) * .5 + .1 - u / l * .12 + (u > l - 3 ? .4 : 0)); }); };
  const BR = rampe(['#120812', '#3a1a28', '#74383a', '#b86a4c', '#ffc88a'], 14); mur(8, 516, 48, 92, 941, BR); mur(60, 512, 30, 54, 942, ROC); mur(884, 504, 34, 66, 943, ROC); mur(922, 502, 38, 104, 944, BR); 
  for (const [x, y, a] of [[112, 514, -.12], [866, 502, .2]]) { piece(t, ruban([[x, y, 2.4], [x + a * 60, y - 44, 2], [x + a * 90 + 5, y - 66, 1.8], [x + a * 90 + 18, y - 64, 1.6]], 6), ROC, { r: 2, amb: .36, bord: N }); piece(t, [[x + a * 90 + 12, y - 64], [x + a * 90 + 24, y - 64], [x + a * 90 + 22, y - 57], [x + a * 90 + 14, y - 57]], ROC, { r: 2, bord: N }); }
  for (let i = 0; i < 34; i++) { const s = i & 1, x = s ? 740 + hacher(i, 0, 951) * 210 : hacher(i, 0, 951) * 200, y = 524 + hacher(i, 1, 951) * 66, r = 4 + hacher(i, 2, 951) * 10; ombre(t, x - 3, y + r * .5, r * 1.3, r * .4, .5); const P = Array.from({ length: 7 }, (_, k) => { const a = k / 7 * TAU, q = r * (.7 + hacher(i, k + 3, 951) * .4); return [x + Math.cos(a) * q, y + Math.sin(a) * q * .7]; }); piece(t, P, ROC, { r: 5, amb: .3, bord: N, lum: [.8, -.4, .4] }); }
  // les failles de lave violette, au premier plan et sous la crête
  for (const [x0, y0, n, a] of [[250, 574, 15, .02], [610, 566, 14, .06], [150, 590, 10, -.1], [790, 548, 9, .12], [430, 592, 9, -.05]]) { let x = x0, y = y0; const L = [[x, y]]; for (let k = 0; k < n; k++) { x += 9 + hacher(k, x0, 961) * 6; y += (hacher(k, x0, 962) - .5) * 9 + a * 6; L.push([x, y]); } LAVES.push(L); for (let k = 1; k < L.length; k++) { trait(t, L[k - 1][0], L[k - 1][1] - 2, L[k][0], L[k][1] - 2, T(ROC, .8), 1); trait(t, ...L[k - 1], ...L[k], N, 4); } }
}
let FOND = null, LAVK = null, AST = null, DEB = null, SOLK = null;
function peindre() {
  planete(); const t = new Toile(W, H); ciel(t); lueur(t, PL.x + 14, PL.y + 8, PL.r * 1.5, PL.r * 1.4, VIOL, .34, 14);
  // les lointains : trois îles de monde à contre-jour, dans la lueur du soleil
  for (const [x, y, l, k] of [[706, 470, 80, .2], [610, 486, 60, .14], [330, 492, 90, .1]]) { const P = spline([[x - l / 2, y], [x - l * .2, y - 6], [x + l * .2, y - 4], [x + l / 2, y], [x + l * .2, y + 22], [x, y + 38], [x - l * .24, y + 18]], 6); poly(t, P, T(IND, k + .06), T(IND, k + .22)); for (let i = 0; i < 5; i++) { const h = 8 + hacher(i, x, 971) * 22, X = x - l * .34 + i * l * .16; rectF(t, X, y - 4 - h, 7, h, (a, b, o, u, v) => (u > 5 ? T(OR, .4) : T(IND, k + .04))); } }
  // le soleil
  lueur(t, SO.x, SO.y, 200, 150, DORE, .5, 20); poly(t, ellipse(SO.x, SO.y, 40, 40, 60), (x, y) => T(OR, .98 - Math.hypot(x - SO.x, y - SO.y) / 40 * .18)); const avant = t.px.slice(); croute(t);
  const sol = new Uint8Array(W * H); for (let i = 0; i < sol.length; i++) sol[i] = t.px[i] !== avant[i] ? 1 : 0; const C = new Toile(W, H); C.px.set(t.px); eclairer(C, [.66, .6, .9], [{ x: SO.x, y: 510, rx: 330, ry: 70, c: [1.2, .74, .2], k: 1 }, { x: 236, y: 510, rx: 260, ry: 50, c: [.4, .2, .6], k: .7 }], { y0: 390, n: 44, grain: 0 }); for (let i = 0; i < sol.length; i++) if (sol[i]) t.px[i] = C.px[i];
  FOND = t; LAVK = lampe(t, c => { for (const L of LAVES) for (let k = 1; k < L.length; k++) { trait(c, ...L[k - 1], ...L[k], T(LAV, .62 + .34 * Math.sin(k / L.length * Math.PI)), 2); lueur(c, ...L[k], 24, 10, hx('#ff50b0'), .24, 4); } }); SOLK = lampe(t, c => lueur(c, SO.x, SO.y, 260, 180, DORE, .3, 14));
  AST = [0, 1, 2, 3, 4].map(k => tours(objet(34, 34, g => { const r = 6 + k * 2; piece(g, Array.from({ length: 9 }, (_, i) => { const a = i / 9 * TAU, q = r * (.72 + hacher(i, k, 981) * .42); return [17 + Math.cos(a) * q, 17 + Math.sin(a) * q]; }), ROC, { r: r * .7, amb: .3, bord: N, detail: (x, y) => (fbm(x * .2, y * .2, 2, 982 + k) - .5) * .4 }); poly(g, ellipse(15, 16, r * .26, r * .22, 10), T(ROC, .2)); }), 12));
  // débris de mondes en orbite : un toit, un wagon de casino, un beffroi, une borne, un sapin, un mât
  const B = rampe(['#200c18', '#5a2430', '#a05040', '#e09a60'], 10), R = rampe(['#1c0818', '#6a1830', '#d04050', '#ff9a80'], 10), V = rampe(['#08101c', '#1a4a3a', '#3a8a58', '#a0d890'], 10), A = rampe(['#0a1230', '#204a80', '#4a94b8', '#b8f0f0'], 10), P = (g, p, r, o) => piece(g, p, r, { r: 5, amb: .24, bord: N, lum: [.7, .3, .4], ...o });
  DEB = [objet(56, 50, g => { P(g, [[8, 44], [8, 24], [46, 24], [46, 44], [30, 48]], B, { detail: (x, y) => vBlocs(x, y, 8, 4, 991) * .6 - .3 }); P(g, [[2, 26], [26, 4], [54, 26]], R); g.rect(16, 30, 6, 8, T(OR, .8)); g.rect(32, 30, 6, 8, T(OR, .7)); }), objet(60, 40, g => { P(g, [[6, 12], [54, 12], [54, 34], [40, 36], [6, 34]], R, { detail: x => ((x | 0) % 10 < 4 ? .2 : 0) }); P(g, [[2, 14], [30, 0], [58, 14]], R); for (let i = 0; i < 7; i++) g.rect(7 + i * 7, 14, 3, 3, T(OR, .9)); }), objet(34, 74, g => { P(g, [[8, 70], [8, 24], [26, 24], [26, 66], [18, 72]], B, { detail: (x, y) => vBlocs(x, y, 7, 4, 992) * .6 - .3 }); P(g, [[4, 26], [17, 2], [30, 26]], A); poly(g, ellipse(17, 36, 6, 6, 16), T(OR, .92), N); }), objet(30, 48, g => { P(g, [[4, 46], [4, 26], [8, 20], [6, 2], [24, 2], [26, 20], [26, 46]], A); g.rect(9, 7, 13, 10, N); g.rect(8, 3, 15, 3, T(R, .8)); }), objet(44, 60, g => { for (const [y, w] of [[50, 19], [36, 15], [23, 11]]) P(g, [[22, y - 22], [22 + w, y], [22 - w, y]], V); g.rect(19, 50, 6, 8, T(B, .3)); g.rect(20, 0, 4, 4, T(OR, .9)); }), objet(64, 60, g => { P(g, spline([[4, 36], [60, 34], [50, 52], [16, 54]], 5), B, { detail: (x, y) => ((y | 0) % 5 < 1 ? -.2 : 0) }); trait(g, 32, 36, 34, 2, T(B, .5), 3); P(g, spline([[35, 5], [56, 14], [50, 30], [36, 28]], 5), rampe(['#1a1026', '#5a4668', '#c8a8b0', '#ffe8d0'], 10)); })].map(o => tours(o, 24));
}
export function creer() {
  bruitF(); if (!FOND) peindre(); const t = new Toile(W, H), px = t.px, TE = new Uint32Array(TL * TH * 17); // la planète pré-éclairée : 17 tons
  for (let l = 0; l < 17; l++) for (let i = 0; i < TL * TH; i++) { const k = l / 16; TE[l * TL * TH + i] = mix(mix(PT[i], hx('#0a0624'), .93 - k * .93), hx('#ffd8a0'), Math.max(0, k - .8) * 1.2); }
  // l'anneau d'astéroïdes autour de la planète : devant et derrière
  const AN = Array.from({ length: 74 }, (_, i) => ({ a: hacher(i, 0, 995) * TAU, r: 134 + hacher(i, 1, 995) * 46, k: hacher(i, 2, 995) > .8 ? 1 + (i & 1) : hacher(i, 2, 995) > .5 ? 0 : -1, g: i, s: 2 + hacher(i, 3, 995) * 3 })), GRIS = AN.map(o => T(ROC, .5 + o.a * .05));
  const AV = voiler(objet(40, 20, g => { piece(g, [[2, 10], [12, 4], [30, 5], [38, 11], [28, 15], [10, 15]], rampe(['#101a3a', '#30508a', '#90b8e0', '#ffffff'], 10), { r: 4, amb: .3, bord: N }); piece(g, [[12, 5], [18, 0], [22, 5]], VIO, { r: 3, bord: N }); g.rect(26, 7, 5, 2, OR[17]); }), IND[14], .18), DS = DEB.map((d, i) => d.map(s => voiler(s, IND[10], [.1, .3, .16, .38, .3, .34][i])));
  return { image(s) {
    t.copier(FOND); SOLK.poser(t, .5 + .35 * Math.sin(s * .7));
    // étoiles qui scintillent
    for (let i = 0; i < 60; i++) { const x = hacher(i, 0, 996) * W | 0, y = hacher(i, 1, 996) * 250 | 0, k = Math.sin(s * (1.4 + hacher(i, 2, 996) * 3) + i * 2); if (k < .2) continue; const c = i % 3 ? IND[43] : OR[17]; t.pt(x, y, c); if (k > .7) { t.pt(x - 1, y, IND[34]); t.pt(x + 1, y, IND[34]); t.pt(x, y - 1, IND[34]); t.pt(x, y + 1, IND[34]); } if (k > .9 && i % 7 === 0) { t.hl(x - 4, x + 4, y, c); t.vl(x, y - 4, y + 4, c); } }
    // l'arrière de l'anneau
    const anneau = dev => { for (let i = 0; i < AN.length; i++) { const o = AN[i], a = o.a + s * .07 * (150 / o.r), y = Math.sin(a); if ((y > 0) !== dev) continue; const x0 = Math.cos(a) * o.r, y0 = y * o.r * .2, x = PL.x + x0 * .94 - y0 * .3, Y = PL.y + y0 + x0 * -.24; if (o.k < 0) { t.rect(x, Y, o.s, o.s * .7, GRIS[i]); t.rect(x + o.s * .6, Y, 1, 1, ROC[20]); } else { const A = AST[o.k]; blit(t, A[Math.floor(s * 1.5 + i) % 12], x - 17, Y - 17); } } }; anneau(false);
    // LA PLANÈTE tourne ; ses coutures battent, la lumière y court
    { const A = PI, n = A.length, d = s * 7 | 0, f = .55 + .3 * Math.sin(s * 1.6), C1 = [], C2 = []; for (let i = 0; i < 16; i++) { const k = borne(f + .4 * Math.sin(i / 16 * TAU * 2 - s * 4), 0, 1); C1.push(T(VIO, .4 + k * .58)); C2.push(mix(N, VIO[4], k * .7)); } for (let i = 0; i < n; i += 5) { const q = A[i + 1] * TL + ((A[i + 2] + d) & 511), c = PC[q]; px[A[i]] = A[i + 4] ? OR[17] : c === 1 ? C1[(q >> 2) & 15] : c === 2 ? C2[(q >> 2) & 15] : TE[A[i + 3] * 65536 + q]; } }
    anneau(true);
    // la comète, les filantes
    { const p = (s % 14) / 14, x = -80 + p * 1200, y = 46 + p * 40 + Math.sin(p * 3) * 14; for (let k = 0; k < 90; k++) { const X = x - k, Y = y - k * .06 - Math.sin(k * .2 + s * 9) * k * .018, w = 3 * (1 - k / 90); if (k < 60 || k % 2) for (let u = -w; u <= w; u++) { const i = (Y + u | 0) * W + (X | 0); if (X >= 0 && X < W && Y > 4) px[i] = mix(px[i], k < 12 ? BL : OR[15], .8 * (1 - k / 90)); } } if (x > 0 && x < W) halo(t, x, y, 12, DORE, .7); }
    { const k = Math.floor(s / 1.9), p = s / 1.9 - k; if (p < .3) { const x = 300 + hacher(k, 0, 997) * 560 - p * 420, y = hacher(k, 1, 997) * 80 + p * 200; for (let q = 0; q < 34; q++) t.pt(x + q, y - q * .48, mix(BL, IND[20], q / 34)); } }
    // les rais du soleil
    for (let k = 0; k < 9; k++) { const a = -Math.PI + k * .39 + Math.sin(s * .2 + k) * .06, L = 150 + 50 * Math.sin(s * .9 + k * 2); for (let r = 46; r < L; r += 1) { const x = SO.x + Math.cos(a) * r, y = SO.y + Math.sin(a) * r, w = r * .04 + 1; for (let u = 0; u < w; u++) { const i = (y | 0) * W + (x + u | 0); if (x + u < W && FOND.px[i] !== N) px[i] = plus(px[i], DORE, .1 * (1 - r / L)); } } }
    // le vaisseau de secours, au loin
    { const p = (s % 26) / 26, x = 1000 - p * 1100, y = 116 + Math.sin(s * .8) * 6; blit(t, AV, x, y, true); for (let q = 0; q < 26; q++) t.pt(x + 40 + q, y + 10 + (hacher(q, Math.floor(s * 20), 3) - .5) * 3, mix(hx('#60e0ff'), IND[12], q / 26)); }
    // LES DÉBRIS DE MONDES en orbite, en haut et sur les côtés : jamais devant les géants
    [[452, 26, 0, .1], [560, 78, 4, -.14], [694, 24, 2, .09], [784, 96, 1, -.08], [896, 38, 5, .07], [396, 104, 3, -.2], [30, 292, 4, .12], [924, 236, 0, -.09], [22, 30, 3, .16]].forEach(([x, y, k, v], i) => { const A = DS[k], S = A[((Math.floor(s * v * 4 + i * 3) % 24) + 24) % 24], X = x + Math.sin(s * .13 + i) * 16, Y = y + Math.sin(s * .5 + i * 2) * 5; blit(t, S, X - S.l / 2, Y - S.h / 2); for (let q = 0; q < 5; q++) { const a = q * 1.3 + s * .3 + i; t.rect(X + Math.cos(a) * (36 + q * 3), Y + Math.sin(a) * (24 + q * 2), 2, 2, ROC[13 + q]); } });
    // premier plan du ciel : de gros astéroïdes qui passent dans les coins
    for (let i = 0; i < 7; i++) { const p = (s * (8 + i * 3) + i * 170) % 1100 - 70, y = i < 5 ? 134 + (i * 23 % 40) - p * .05 : 470 - i * 4, A = AST[i % 5]; blit(t, A[Math.floor(s * 2 + i) % 12], p, y - 17); }
    // LA CROÛTE : lave, fumerolles, lampadaires, pierres qui flottent
    LAVK.poser(t, .82 + .15 * Math.sin(s * 1.9) + .03 * Math.sin(s * 7));
    LAVES.forEach((L, j) => { const q = (s * 7 + j * 3) % L.length, k = q | 0; t.rect(L[k][0] - 2, L[k][1] - 1, 5, 2, LAV[13]); }); braises(t, 30, 120, 860, 590, 120, s, 7, [LAV[12], LAV[9], LAV[6]], 10);
    for (const [x, y, g] of [[196, 508, 1], [36, 440, 3]]) panache(t, { x, y, h: 140, l0: 6, l1: 30, vent: -.35, R: FUM, vit: 26, g, opa: .55 }, s);
    { const a = gresille(s, 3, .4), b = gresille(s, 9, .25); halo(t, 119, 456, 22, DORE, .8 * a); t.rect(116, 456, 7, 2, a > .5 ? BL : ROC[5]); halo(t, 902, 446, 22, DORE, .8 * b); t.rect(899, 444, 7, 2, b > .5 ? BL : ROC[5]); }
    for (let i = 0; i < 12; i++) { const x = i & 1 ? 760 + i * 15 : 20 + i * 16, y = 480 - (i * 17 % 46) + Math.sin(s * .9 + i) * 6, r = 2 + i % 4; t.rect(x - r, y, r * 2, r, ROC[8]); t.rect(x - r, y, r * 2, 1, ROC[17]); t.rect(x + r - 1, y, 1, r, ROC[19]); t.rect(x - r + 1, y + r, r, 1, ROC[4]); }
    for (let i = 0; i < 7; i++) { const x = [16, 28, 40, 928, 938, 948, 66][i], y = [462, 480, 500, 440, 462, 482, 490][i]; if (hacher(i, Math.floor(s * 1.5), 998) > .45) t.rect(x, y, 3, 4, OR[15]); }
    brume(t, 0, 536, W, 600, hx('#6a3a98'), s, { vx: 14, k: .2, seuil: .48, g: 2 });
    for (let i = 0; i < 44; i++) { const x = (hacher(i, 0, 999) * W + s * (10 + i % 5 * 7)) % W, y = 120 + hacher(i, 1, 999) * 460 + Math.sin(s * .7 + i) * 8; t.pt(x, y, i % 3 ? IND[28] : OR[13]); }
    return t;
  } };
}
const FUM = rampe(['#0c0818', '#1e1434', '#3a2450', '#6a3c68'], 6);
void lisse; void cable;
