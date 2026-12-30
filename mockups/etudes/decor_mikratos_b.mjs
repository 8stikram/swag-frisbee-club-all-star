// B · LE TEMPLE D'ARÈS. Le mur du penthouse s'est ouvert sur le monde de Kratos.
// LUMIÈRE : l'éclipse rouge derrière le colosse (contre-jour), les coulées de lave en
// bas, deux vasques ; les écrans du concert encore vivants, arrachés, en rappel turquoise.
import { K, N, MAR, ORR, FER, VEL, CX, CY, poser, colonne, tambour, gravats, enceinte, ecranLed, visage, arene, felures, chaineG, cendres, treillis } from './decor_mikratos_commun.mjs';
const { Toile, W, H, TAU, fbm, hacher, hx, mix, rampe, T, rectF, poly, spline, ruban, ellipse, piece, eclairer, lueur, ombre, lampe, halo, objet, blit, panache, flamme, braises, gerbe, FEU, trait, borne } = K;
const LED = rampe(['#041a1a', '#0a4a48', '#14a89a', '#5af0dc', '#e8fffa'], 12), FUM = rampe(['#14060a', '#2a0c12', '#4a161c', '#74262a', '#a4443a'], 7), BRO = rampe(['#0e0508', '#2c0e12', '#5a2018', '#94401e', '#d07a34', '#ffc878'], 20), PIE = rampe(['#0c0408', '#241016', '#442028', '#6e3a3c', '#a4625a', '#e0a08c'], 22);
let F = null; const CO = { x: 480, y: 118 };
function ciel(t) {
  const CI = rampe(['#160408', '#3c0a12', '#7a1618', '#c03a1e', '#f0843a', '#ffd08a'], 24);
  rectF(t, 0, 0, W, 256, (x, y) => { const d = Math.hypot((x - CO.x) / 420, (y - CO.y) / 210), n = fbm(x * .006 + fbm(x * .01, y * .02, 3, 100), y * .02, 4, 101); return T(CI, .74 - d * .5 + (n - .5) * .7); });
  // l'éclipse : disque noir, couronne
  for (let y = -20; y < 230; y++) for (let x = 340; x < 620; x++) { const d = Math.hypot(x - CO.x, y - 74), a = Math.atan2(y - 74, x - CO.x), c = 104 + (fbm(a * 5, 1, 3, 102) - .5) * 22; if (d < 84) t.pt(x, y, T(CI, .03)); else if (d < c) t.pt(x, y, T(CI, 1 - (d - 84) / (c - 84) * .3)); }
  // les montagnes, les ruines lointaines, la lave
  for (const [y0, am, c, g] of [[196, 60, hx('#5e1a1c'), 103], [216, 46, hx('#381016'), 104]]) for (let x = 0; x < W; x++) { const h = y0 - fbm(x * .012, g, 4, g) * am - K.lisse(170, 330, Math.abs(x - 480)) * 30; for (let y = h | 0; y < 256; y++) t.pt(x, y, y < h + 2 ? mix(c, hx('#ff9a5a'), .4) : c); }
  for (const [x, h] of [[44, 50], [66, 72], [88, 38], [860, 64], [884, 44], [906, 80]]) rectF(t, x, 208 - h, 8, h + 40, (X, y, o, u) => (u < 2 ? hx('#a03a2a') : hx('#2a0c12')));
}
// LE COLOSSE de pierre : casque corinthien à cimier, épaules, deux poings sur le mur
function colosse(t) {
  const roc = (x, y) => (fbm(x * .05, y * .06, 4, 111) - .5) * .34 - (Math.abs(fbm(x * .018, y * .024, 3, 112) - .5) < .008 ? .2 : 0);
  const O = (p, r, o = {}) => piece(t, p, PIE, { r, amb: .16, bord: N, lum: [0, -.66, .5], detail: roc, ...o }), X = (s, v) => CX + s * v;
  // le torse, d'un bloc : trapèzes, clavicules, pectoraux creusés dans la pierre
  O(spline([[X(-1, 34), 138], [X(-1, 96), 142], [X(-1, 170), 164], [X(-1, 178), 262], [X(1, 178), 262], [X(1, 170), 164], [X(1, 96), 142], [X(1, 34), 138]], 7), 30, { detail: (x, y) => { const u = Math.abs(x - CX), pc = 226 - ((u - 74) / 74) ** 2 * 26, cl = 172 - u * .1; return roc(x, y) - (u < 2.5 && y > 170 ? .22 : 0) - (Math.abs(y - pc) < 2.6 && u < 140 ? .24 : 0) + (y > pc - 26 && y < pc - 8 && u < 118 && u > 14 ? .1 : 0) - (Math.abs(y - cl) < 1.8 && u > 24 && u < 120 ? .2 : 0) + (y > cl - 8 && y < cl - 2 && u < 116 ? .1 : 0) - (y > pc ? .12 : 0); } });
  // la bande de peinture rouge de Kratos, sur l'épaule gauche et le torse
  poly(t, spline([[X(-1, 128), 160], [X(-1, 104), 156], [X(-1, 62), 200], [X(-1, 40), 262], [X(-1, 76), 262], [X(-1, 92), 206]], 6), (x, y, o) => (fbm(x * .09, y * .06, 3, 116) > .3 ? mix(o, hx('#a01020'), .5) : o));
  // les bras : coude dehors, avant-bras qui revient, le poing serré sur le bord du mur
  for (const s of [-1, 1]) { O(ruban([[X(s, 138), 178, 34], [X(s, 188), 190, 36], [X(s, 224), 232, 30], [X(s, 222), 268, 26]], 9), 28);
    // l'épaulière : quatre lames de bronze
    for (let k = 3; k >= 0; k--) piece(t, spline([[X(s, 98 + k * 15), 150 - k * 2], [X(s, 146 + k * 13), 126 + k * 13], [X(s, 194 + k * 7), 160 + k * 17], [X(s, 182 + k * 6), 182 + k * 14], [X(s, 142 + k * 11), 160 + k * 9], [X(s, 110 + k * 13), 172 + k * 2]], 6), BRO, { r: 9, amb: .18, bord: N, lum: [0, -.7, .5], detail: (x, y) => (fbm(x * .07, y * .07, 3, 117) - .5) * .3 }); }
  // LE CIMIER : un éventail de crin rouge derrière le casque
  { const P = []; for (let i = 0; i <= 26; i++) { const a = Math.PI * (1.08 - i / 26 * 1.16); P.push([CX + Math.cos(a) * 112, 62 - Math.sin(a) * 104 + (i % 2) * 3]); } for (let i = 26; i >= 0; i--) { const a = Math.PI * (1.08 - i / 26 * 1.16); P.push([CX + Math.cos(a) * 58, 62 - Math.sin(a) * 58]); }
    piece(t, P, VEL, { r: 16, amb: .42, bord: N, lum: [0, -.6, .6], detail: (x, y) => { const a = Math.atan2(y - 62, x - CX), d = Math.hypot(x - CX, y - 62); return Math.sin(a * 74) * .12 - (d < 66 ? .22 : 0) + (d > 100 ? .12 : 0); } }); }
  // le visage dans l'ombre, puis LE CASQUE CORINTHIEN d'une seule pièce : la fente en T,
  // les yeux en amande, le nasal, les joues qui se rejoignent presque
  poly(t, spline([[CX, 40], [CX + 50, 60], [CX + 44, 140], [CX, 172], [CX - 44, 140], [CX - 50, 60]], 6), N, N);
  const G = [[4, 118], [9, 106], [15, 103], [31, 106], [47, 97], [56, 84], [50, 78], [36, 79], [21, 88], [13, 99], [9, 90], [7, 74]], D = [[7, 74], [0, 70]];
  const ext = [[0, 6], [30, 9], [55, 27], [66, 58], [68, 92], [71, 116], [82, 132], [68, 140], [54, 146], [40, 172], [22, 186], [9, 190], [6, 178], [8, 150], [11, 128], [13, 120]];
  // moitié droite du contour : dehors de haut en bas, puis la joue, l'œil, le nasal ; miroir
  const oeil = [[24, 114], [44, 108], [57, 96], [60, 84], [48, 78], [32, 81], [17, 90], [11, 100]], nez = [[9, 118], [4, 128], [0, 131]], demi = [...ext, ...oeil, ...nez];
  const C = [...demi.map(([x, y]) => [CX + x, y]), ...demi.slice(1, -1).reverse().map(([x, y]) => [CX - x, y])];
  piece(t, C, BRO, { r: 20, amb: .2, bord: N, lum: [0, -.62, .6], force: 1.1, detail: (x, y) => { const u = Math.abs(x - CX), arc = 72 - ((u - 34) / 34) ** 2 * -9; return (fbm(x * .05, y * .06, 4, 114) - .5) * .28 + (u < 5 && y < 70 ? .2 : u < 7 && y < 70 ? -.2 : 0) + (Math.abs(y - arc) < 2.2 && u > 8 && u < 64 ? .26 : Math.abs(y - arc - 4) < 2 && u > 8 && u < 64 ? -.18 : 0) - (Math.hypot(u - 44, y - 40) < 14 && Math.abs(Math.hypot(u - 44, y - 40) % 5 - 2) < 1 ? .16 : 0) - (Math.abs(x - CX - 30 + (y - 6) * .22 + Math.sin(y * .3) * 3) < 1.3 && y < 74 ? .36 : 0); } });
  // les poings sur le mur
  for (const s of [-1, 1]) { O(spline([[X(s, 192), 206], [X(s, 222), 196], [X(s, 262), 206], [X(s, 268), 236], [X(s, 194), 240]], 7), 18); for (let k = 0; k < 4; k++) O(spline([[X(s, 192 + k * 20), 220], [X(s, 202 + k * 20), 214], [X(s, 212 + k * 20), 220], [X(s, 211 + k * 20), 246], [X(s, 202 + k * 20), 254], [X(s, 193 + k * 20), 246]], 6), 9, { amb: .24 }); }
}
function peindre() {
  const t = new Toile(W, H); ciel(t); colosse(t);
  // la bordure du mur arraché, le temple : marches larges, architrave en morceaux
  arene(t, { k0: .5, R: rampe(['#140a10', '#3a2024', '#6a4642', '#a07a6c', '#d8b8a4', '#fff0e0'], 24), dehors: (x, y) => T(PIE, .24 + (K.vBlocs(x, y - 236, 86, 36, 121, 1) - .5) * .8) });
  for (const [y, h, a, b] of [[228, 12, 300, 660], [240, 13, 270, 690], [253, 13, 240, 720]]) rectF(t, a, y, b - a, h, (x, Y, o, u, v) => T(MAR, (v < 1 ? .95 : v < 3 ? .68 : v > h - 2 ? .1 : .4 - v * .012) + (fbm(x * .03, Y * .1, 3, 122) - .5) * .4 - (hacher(x / 60 | 0, y, 9) > .5 && x % 60 === 0 ? .3 : 0)));
  colonne(t, 50, 26, 254, 58, MAR, { g: 4, lum: .5, or: BRO }); colonne(t, 146, 120, 254, 54, MAR, { g: 6, lum: .5, casse: true, or: BRO }); colonne(t, 814, 72, 254, 54, MAR, { g: 9, lum: -.5, casse: true, or: BRO }); colonne(t, 910, 26, 254, 58, MAR, { g: 12, lum: -.5, or: BRO });
  // le bout d'architrave encore posé sur les colonnes du bord : frise de lances et de notes
  for (const [a, b, s] of [[-10, 118, 1], [846, 970, -1]]) piece(t, s > 0 ? [[a, -6], [b, -6], [b - 16, 0], [b - 6, 6], [b - 22, 8]] : [[a, -6], [b, -6], [b, 8], [a + 18, 8], [a + 4, 2]], BRO, { r: 4, amb: .4, bord: N });
  // LE CONCERT dans le temple : écrans pendus de guingois, enceintes et rampe de lumières brisées
  poser(t, treillis(190, 22, 7, 3), 128, 206, -.62); for (const [x, y, a, g] of [[342, 236, .16, 5], [384, 250, -1.5, 6], [640, 236, -.2, 7], [594, 250, 1.62, 8]]) { ombre(t, x, y + 28, 36, 8, .5); poser(t, enceinte(48, 62, g), x, y, a); }
  tambour(t, 92, 276, 84, 24, MAR, 1, 131); tambour(t, 872, 278, 78, 24, MAR, -1, 132); tambour(t, 936, 562, 90, 30, MAR, -1, 133);
  // boucliers et lances plantés dans les coins
  for (const [x, y, r] of [[36, 548, 27], [66, 584, 22]]) { ombre(t, x, y + r, r, 7, .5); poly(t, ellipse(x, y, r, r * .9, 30), (X, Y) => { const d = Math.hypot((X - x) / r, (Y - y) / r / .9); return T(BRO, d > .86 ? .8 : d > .8 ? .15 : .58 - (X - x + Y - y) / r * .16 - ((Math.abs(X - x) - (Y - y) * .6 - r * .3) ** 2 < 16 && d < .7 ? .4 : 0)); }, N); }
  for (const [x, y, a] of [[14, 560, -.16], [946, 316, .14]]) { K.barreau(t, x, y, x + a * 130, y - 118, 2, 2, BRO, N); const X = x + a * 130, Y = y - 118; piece(t, [[X - 6, Y], [X, Y - 26], [X + 6, Y], [X, Y + 5]], FER, { r: 4, amb: .5, bord: N }); }
  gravats(t, 120, (i, h) => { const a = h(0) * TAU, d = 1.05 + h(1) * .3, x = CX + Math.cos(a) * 400 * d, y = CY + Math.sin(a) * 150 * d; return y > 266 && y < 598 ? [x, y] : null; }, MAR, 134, 2, 12); gravats(t, 30, (i, h) => [60 + h(0) * 840, 290 + h(1) * 280], MAR, 135, 1.5, 3.2);
  const fe = felures(t, 480, 300, 8, 330, 137);
  const sauf = (x, y) => y > 226 || !(t.px[y * W + x] === 0);
  // le ciel reste comme peint ; la pierre au premier plan prend le contre-jour rouge
  eclairer(t, (x, y) => (y < 226 ? [.86, .78, .84] : [.62, .46, .56]), [{ x: 480, y: 250, rx: 330, ry: 120, c: [1.1, .5, .34], k: .6 }, { x: 480, y: 430, rx: 380, ry: 120, c: [.7, .34, .26], k: .5 }, { x: 200, y: 280, rx: 110, ry: 70, c: [1.1, .56, .26], k: .5 }, { x: 760, y: 280, rx: 110, ry: 70, c: [1.1, .56, .26], k: .5 }], { n: 20, garder: sauf });
  // le reflet de l'éclipse, étiré sur le marbre
  for (let y = 276; y < 588; y++) for (let x = 330; x < 630; x++) { const e = 1 - Math.abs(x - 480 + Math.sin(y * .33) * 6) / (52 + (y - 276) * .2); if (e > 0 && Math.hypot((x - CX) / 400, (y - CY) / 150) < .96 && fbm(x * .02, y * .14, 3, 138) > .4) t.px[y * W + x] = mix(t.px[y * W + x], hx('#ff8a4a'), Math.ceil(e * 4) / 4 * .3 * (1 - (y - 276) / 420)); }
  const BAT = lampe(t, c => { lueur(c, 480, 74, 330, 210, hx('#ff5a24'), .22, 12); lueur(c, 480, 280, 420, 90, hx('#ff4a1e'), .2, 9); });
  F = { t, fe, BAT, E1: ecranLed(118, 74, 9), E2: ecranLed(96, 64, 11) };
}
export function creer() { if (!F) peindre(); const t = new Toile(W, H), a1 = new Toile(118, 74), a2 = new Toile(96, 64);
  return { image(s) {
    t.copier(F.t); const b = Math.max(0, 1 - ((s * 140 / 60) % 1) * 3); F.BAT.poser(t, .45 + .35 * Math.sin(s * 1.6));
    // les yeux du colosse : ils suivent, ils palpitent
    for (const d of [-1, 1]) { const x = CX + d * 36 + Math.sin(s * .5) * 4, y = 95; for (let j = -5; j <= 5; j++) for (let i = -11; i <= 11; i++) { const e = 1 - Math.hypot(i / 11, j / 5); if (e > 0) t.pt(x + i, y + j, T(FEU, .4 + e * .7)); } halo(t, x, y, 34, hx('#ff5a1e'), .5 + b * .3); }
    // deux chaînes géantes, des poings au plafond, qui balancent un peu
    F.E1.dessiner(a1, (u, v) => visage(u, v, s) * (.75 + b * .3), LED); F.E2.dessiner(a2, (u, v) => (Math.abs(v - Math.sin(u * 9 + s * 8) * .5 * (.4 + b)) < .14 ? 1 : (Math.floor((u + 1) * 9) + Math.floor(s * 3)) % 5 === 0 ? .3 : .05), LED);
    const g1 = -.16 + Math.sin(s * .8) * .03, g2 = .2 + Math.sin(s * .9 + 1) * .03; for (const [x0, x, y] of [[196, 206, 70], [276, 262, 52], [690, 706, 50], [764, 764, 76]]) K.cable(t, x0, -2, x, y, 0, [T(FER, .6), T(FER, .2), N], 3); poser(t, a1, 234, 96, g1); poser(t, a2, 736, 96, g2); halo(t, 234, 96, 84, hx('#1ad0c0'), .2 + b * .15); halo(t, 736, 96, 76, hx('#1ad0c0'), .2 + b * .15); gerbe(t, 268, 66, s, 31, { c: [0xffffffff, 0xffffffb0, 0xffe0f020] }); gerbe(t, 700, 70, s + 1.3, 32, { c: [0xffffffff, 0xffffffb0, 0xffe0f020] });
    // vasques et feux
    for (const x of [196, 764]) { piece0(t, x, 268); flamme(t, x, 262, 25, 64, s, x & 7); halo(t, x, 240, 70, hx('#ff8a2a'), .24); }
    for (const [x, y, l, h, g] of [[146, 126, 18, 46, 3], [814, 78, 18, 44, 4], [592, 236, 14, 36, 5], [386, 236, 14, 34, 6]]) flamme(t, x, y, l, h, s, g);
    panache(t, { x: 100, y: 214, h: 220, l0: 20, l1: 74, vent: .22, R: FUM, g: 2, opa: .62, chaud: hx('#c0401e') }, s); panache(t, { x: 872, y: 214, h: 220, l0: 20, l1: 74, vent: -.2, R: FUM, g: 5, opa: .62, chaud: hx('#c0401e') }, s);
    for (const [x, y, k, z, e] of F.fe) { const q = (.4 + .3 * Math.sin(s * 3 - k * 6)) * k; if (q > .06 && z < e) { const i = y * W + x; t.px[i] = mix(t.px[i], T(FEU, .16 + k * .42), Math.min(1, q * 1.7)); } }
    braises(t, 80, 20, 940, 590, 480, s, 41, FEU, 30); cendres(t, 150, s, 42, [hx('#c8a49a'), hx('#8a5a56'), hx('#5a3238')], 22);
    return t; } }; }
let VAS = null; function piece0(t, x, y) { if (!VAS) VAS = objet(70, 66, g => { piece(g, spline([[4, 8], [66, 8], [56, 28], [35, 34], [14, 28]], 5), BRO, { r: 11, amb: .4, bord: N, detail: (X, Y) => (Y < 13 ? .16 : 0) }); piece(g, [[30, 32], [40, 32], [43, 54], [27, 54]], BRO, { r: 5, amb: .4, bord: N }); piece(g, [[18, 53], [52, 53], [56, 63], [14, 63]], BRO, { r: 5, amb: .4, bord: N }); }); blit(t, VAS, x - 35, y - 14); }
