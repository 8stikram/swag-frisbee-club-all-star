// ---------------------------------------------------------------------------
// LE VIDE ENTRE LES MONDES — chapitre 10, salle 6 : le duel contre KAEL. Il
// n'y a plus de palais, plus de ciel : un parvis fendu qui flotte dans un
// orage immobile, et nos mondes en morceaux qui tournent autour.
//
// LUMIÈRE (déclarée d'abord) : l'ŒIL de l'orage, pâle et verdâtre, au milieu du
// fond ; tout est à contre-jour, le parvis reçoit une lueur froide au centre.
// Les fils de couture violets sont la seule couleur vive.
//
// MATIÈRES : nuée d'orage vert-de-gris, ardoise noire fendue, terre arrachée
// et racines, brique du Nord, crépi rose des lapins, néons du casino, bronze,
// plastique de borne, planches de quai, verre d'Aeropolis, laiton d'horloge.
//
// CE QUI BOUGE : tout l'orage tourne autour de son œil ; neuf morceaux de
// mondes dérivent (leurs lumières marchent encore), l'horloge géante remonte
// le temps, cinq petites horloges s'affolent, les fils pendent et ondulent, les
// dalles du bord se soulèvent, les pierres montent, les éclairs, la brume, les
// fêlures qui battent ; avec les puces, des dizaines de points violets.
//
// ETAT = { puces: 0 | 1 }
// ---------------------------------------------------------------------------
import { Toile, W, H, SOL, TAU, fbm, bruit, hacher, lisse, borne, hx, mix, plus, rampe, T, rectF, poly, trait, cable, spline, ruban, ellipse, tourner, piece, vBlocs, vPlanches, eclairer, lueur, ombre, lampe, halo, gresille, objet, cerner, voiler, blit, bruitF, brume, parapluie, persp, texteC } from './umbra_kit.js';

export const BORNES = [50, 310, 910, 588];
export const SORTIE = null, OBSTACLES = [];
export const ETAT = { puces: 0 };
const N = hx('#070a0d'), BL = hx('#ffffff');
const NUE = rampe(['#0b1519', '#14262b', '#24403f', '#3f6058', '#6b8a78', '#a4bc9c', '#e4eccc', '#fbffe8'], 40), ARD = rampe(['#080b10', '#121920', '#1f2a32', '#334248', '#546662', '#8a9e90', '#ccd8c0'], 22), TERRE = rampe(['#0f0d10', '#221c1c', '#3c302a', '#5c4a3c', '#84705a'], 14);
const VIO = rampe(['#16062a', '#481488', '#9038e0', '#c882ff', '#f4e0ff'], 14), BRI = rampe(['#200c10', '#4c201c', '#803a2c', '#b05c40', '#dc9468'], 14), ROSE = rampe(['#40203a', '#85486a', '#d07e98', '#f4b6ba', '#fff0e4'], 14), OR = rampe(['#2c1a0a', '#74501c', '#c08e34', '#f0cc6c', '#fff6cc'], 14), ROUGE = rampe(['#2a060c', '#7a1420', '#d8323a', '#ff8a70'], 12), VERT = rampe(['#06140e', '#103020', '#205a34', '#48905a', '#9cd0a0'], 14), BOIS = rampe(['#160c0a', '#38200f', '#684022', '#9c6a3c', '#d0a468'], 14), VER = rampe(['#0a1a2a', '#1a4058', '#3a7c98', '#86c8d4', '#e8ffff'], 14), GRIS = rampe(['#0e1216', '#29323a', '#525f66', '#8c9a9a', '#dfe8e0'], 14);
const VIOL = hx('#a040ff'), OEIL = [480, 104];

// ---- L'ORAGE : une texture enroulée en polaire, qui tourne à chaque image ---------------------
let PA = null, PR = null, TEX = null, LUT = null;
function orage() {
  const TA = 512, TR = 160; TEX = new Uint8Array(TA * TR);
  for (let r = 0; r < TR; r++) for (let a = 0; a < TA; a++) { const an = a / TA * TAU, x = Math.cos(an), y = Math.sin(an), q = r * .035, n = fbm(8 + x * 2.1 + q * .4, 8 + y * 2.1 + q, 5, 701), m = fbm(20 + x * 4.6, 20 + y * 4.6 + q * 2.4, 3, 702), v = n * .66 + m * .34, bord = Math.abs(((v * 5) % 1) - .5); TEX[r * TA + a] = borne((v - .3) * 2.5 * 26 + (bord < .06 ? 2.5 : 0) + 3, 0, 31); }
  PA = new Int16Array(W * 300); PR = new Int32Array(W * 300); LUT = new Uint32Array(TR * 32);
  for (let y = 0; y < 300; y++) for (let x = 0; x < W; x++) { const dx = x - OEIL[0], dy = (y - OEIL[1]) * 1.75, d = Math.hypot(dx, dy), r = Math.min(TR - 1, Math.log(1 + d / 26) * 48 | 0); PA[y * W + x] = ((Math.atan2(dy, dx) / TAU + 1) * TA + Math.log(d + 8) * 88) & 511; PR[y * W + x] = r; }
  for (let r = 0; r < TR; r++) for (let v = 0; v < 32; v++) { const c = Math.exp(-r / 34); LUT[r * 32 + v] = T(NUE, .12 + v / 31 * (.52 + c * .22) + c * .42 - r * .0004); }
}
// ---- LES MORCEAUX DE MONDES -----------------------------------------------------------------
// le socle de terre arrachée, ses racines, les fils qui le tenaient
function ile(t, cx, y, l, h, g, R = TERRE) {
  const n = 11, P = []; for (let i = 0; i <= n; i++) P.push([cx - l / 2 + l * i / n, y + (hacher(i, 0, g) - .5) * 4]); for (let i = n; i >= 0; i--) { const u = i / n * 2 - 1; P.push([cx + u * l * .46, y + 6 + (1 - u * u) * h * (.6 + hacher(i, 1, g) * .5)]); }
  piece(t, P, R, { r: 9, amb: .16, lum: [.1, -.85, .4], bord: N, detail: (x, Y) => (fbm(x * .09, Y * .13, 3, g) - .5) * .5 + (Math.abs((Y - y) % 13) < 1 ? -.1 : 0) });
  for (let i = 0; i < 5; i++) { const x = cx + (hacher(i, 2, g) - .5) * l * .7, L = 9 + hacher(i, 3, g) * 18, y0 = y + 6 + (1 - ((x - cx) / l * 2) ** 2) * h * .7; piece(t, ruban([[x, y0, 1.6], [x + (hacher(i, 4, g) - .5) * 9, y0 + L * .5, 1.2], [x + (hacher(i, 5, g) - .5) * 14, y0 + L, .5]], 5), R, { r: 2, bord: N }); }
}
const MOR = {};
function morceaux() {
  // le beffroi en brique, la tête en bas
  MOR.beffroi = objet(110, 190, t => { const b = objet(110, 190, g => { ile(g, 55, 146, 92, 34, 711, BRI); piece(g, [[34, 148], [34, 52], [76, 52], [76, 148]], BRI, { r: 9, amb: .3, bord: N, detail: (x, y) => vBlocs(x, y, 10, 5, 712) * .7 - .35 }); piece(g, [[28, 54], [28, 44], [82, 44], [82, 54]], GRIS, { r: 4, amb: .3, bord: N }); piece(g, [[38, 44], [40, 22], [70, 22], [72, 44]], BRI, { r: 6, bord: N, amb: .3 }); piece(g, [[34, 24], [55, -4], [76, 24]], VER, { r: 9, amb: .2, bord: N }); poly(g, ellipse(55, 74, 14, 14), T(ROSE, .95), T(OR, .6)); trait(g, 55, 74, 55, 64, N, 2); trait(g, 55, 74, 62, 78, N, 2); for (const y of [100, 124]) for (const x of [44, 62]) { rectF(g, x, y, 7, 14, (a, c, o, u, v) => (v < 1 || u < 1 ? T(GRIS, .7) : T(OR, .7))); } for (const x of [46, 58]) rectF(g, x, 28, 6, 13, () => N); }); for (let y = 0; y < 190; y++) for (let x = 0; x < 110; x++) t.px[y * 110 + x] = b.px[(189 - y) * 110 + x]; });
  // la maison des lapins, deux oreilles au toit
  MOR.lapins = objet(130, 150, t => { ile(t, 65, 104, 116, 30, 721, VERT); for (const [a, b] of [[48, -5], [80, 7]]) { piece(t, ruban([[a, 46, 7], [a + b, 24, 9], [a + b * 2.4, 4, 4]], 7), ROSE, { r: 7, amb: .4, bord: N }); piece(t, ruban([[a, 42, 3], [a + b, 24, 4], [a + b * 2.2, 10, 2]], 7), ROSE.map(c => mix(c, hx('#e04a7a'), .4)), { r: 3, amb: .4 }); } piece(t, spline([[24, 104], [22, 66], [38, 44], [65, 36], [92, 44], [108, 66], [106, 104]], 7), ROSE, { r: 20, amb: .34, bord: N, detail: (x, y) => (fbm(x * .05, y * .05, 2, 722) - .5) * .1 }); for (const x of [46, 84]) { poly(t, ellipse(x, 66, 9, 10), T(OR, .86), T(ROSE, .1)); t.vl(x, 57, 75, T(ROSE, .1)); t.hl(x - 8, x + 8, 66, T(ROSE, .1)); } piece(t, spline([[54, 104], [54, 86], [65, 78], [76, 86], [76, 104]], 5), BOIS, { r: 5, amb: .3, bord: N }); t.rect(72, 92, 2, 2, T(OR, .9)); for (const x of [18, 112]) { piece(t, ruban([[x, 104, 2.6], [x + 1, 95, 2]], 4), VERT, { r: 2, bord: N }); piece(t, [[x - 4, 104], [x, 118], [x + 4, 104]], BRI.map(c => mix(c, hx('#ff9030'), .5)), { r: 3, bord: N }); } });
  // le casino : fronton, colonnes, ampoules
  MOR.casino = objet(170, 140, t => { ile(t, 85, 100, 152, 32, 731); rectF(t, 18, 46, 134, 56, (x, y, o, u, v) => T(ROUGE, .4 - v * .003 + (u % 22 < 2 ? -.14 : 0))); for (let i = 0; i < 5; i++) piece(t, [[22 + i * 28, 44], [34 + i * 28, 44], [34 + i * 28, 102], [22 + i * 28, 102]], OR, { r: 5, amb: .3, bord: N, detail: x => (Math.abs((x - 28 - i * 28) % 4) < 1 ? -.1 : 0) }); piece(t, [[10, 46], [85, 14], [160, 46]], OR, { r: 7, amb: .32, bord: N }); poly(t, [[34, 42], [85, 20], [136, 42]], T(ROUGE, .16), N); rectF(t, 12, 44, 146, 7, (x, y, o, u, v) => T(OR, v < 2 ? .95 : .5)); texteC(t, 'CASINO', 85, 31, T(OR, .95), 2); rectF(t, 66, 66, 38, 36, (x, y, o, u, v) => (Math.abs(u - 19) < 1 ? N : T(OR, .75 - v * .008))); for (const [x, y, r] of [[12, 82, .3], [150, 88, -.4]]) { piece(t, tourner([[x - 9, y - 9], [x + 9, y - 9], [x + 9, y + 9], [x - 9, y + 9]], x, y, r), GRIS, { r: 4, amb: .6, bord: N }); for (const [a, b] of [[-4, -4], [4, 4], [0, 0]]) t.rect(x + a - 1, y + b - 1, 3, 3, N); } });
  // le sapin sous la neige et la cloche fendue
  MOR.noel = objet(140, 160, t => { ile(t, 70, 116, 126, 28, 741, GRIS); piece(t, spline([[8, 118], [20, 108], [52, 104], [90, 106], [124, 110], [132, 118]], 5), GRIS.map(c => mix(c, BL, .4)), { r: 7, amb: .5 }); piece(t, [[36, 112], [44, 112], [44, 98], [36, 98]], BOIS, { r: 3, bord: N }); for (const [y, w] of [[98, 32], [76, 27], [54, 21], [34, 14]]) { piece(t, spline([[40, y - 30], [40 + w * .5, y - 10], [40 + w, y], [40 + w * .5, y + 3], [40, y + 5], [40 - w * .5, y + 3], [40 - w, y], [40 - w * .5, y - 10]], 5), VERT, { r: 9, amb: .24, bord: N, detail: (x, Y) => ((x + Y * 2) % 7 < 2 ? -.12 : 0) }); piece(t, spline([[40, y - 28], [40 + w * .5, y - 12], [40 + w * .7, y - 6], [40, y - 10], [40 - w * .6, y - 8]], 4), GRIS, { r: 4, amb: .75 }); } for (const [x, y, c] of [[30, 88, 0], [52, 82, 1], [36, 66, 1], [50, 60, 0], [40, 42, 0]]) { piece(t, ellipse(x, y, 3.5, 3.5, 12), c ? OR : ROUGE, { r: 3, amb: .4 }); } poly(t, [[40, -1], [43, 6], [50, 6], [45, 11], [47, 18], [40, 14], [33, 18], [35, 11], [30, 6], [37, 6]], T(OR, .9), N); piece(t, spline([[80, 112], [84, 90], [90, 70], [103, 62], [116, 70], [122, 90], [126, 112]], 7), OR, { r: 15, amb: .26, bord: N, detail: (x, y) => ((y | 0) === 100 || (y | 0) === 84 ? .2 : 0) }); let x = 98, y = 64; for (let i = 0; i < 9; i++) { const a = x + (hacher(i, 1, 742) - .35) * 9, b = y + 5; trait(t, x, y, a, b, N, 2); x = a; y = b; } piece(t, ruban([[96, 62, 2], [103, 54, 2], [110, 62, 2]], 5), OR, { r: 2, bord: N }); });
  // la borne d'arcade sur son bout de moquette
  MOR.arcade = objet(90, 130, t => { ile(t, 45, 98, 78, 26, 751, VIO.map(c => mix(c, N, .45))); piece(t, [[24, 100], [22, 62], [30, 50], [26, 30], [26, 12], [64, 12], [66, 30], [66, 50], [72, 62], [70, 100]], VER, { r: 6, amb: .28, bord: N }); rectF(t, 28, 14, 36, 11, (x, y, o, u, v) => T(ROUGE, .8 - v * .03)); texteC(t, 'JOUER', 46, 17, BL, 1); rectF(t, 30, 28, 33, 24, () => N); piece(t, [[24, 62], [30, 54], [64, 54], [70, 62], [70, 68], [24, 68]], GRIS, { r: 3, amb: .4, bord: N }); t.rect(35, 52, 2, 8, T(GRIS, .9)); t.rect(33, 49, 6, 5, T(ROUGE, .8)); for (const [x, c] of [[48, OR], [55, VERT], [61, ROUGE]]) t.rect(x, 58, 4, 3, T(c, .85)); rectF(t, 38, 74, 18, 16, (x, y, o, u, v) => (u < 1 || v < 1 ? T(GRIS, .8) : u === 5 || u === 12 ? T(ROUGE, .9) : T(GRIS, .15))); });
  // le quai de pirate : planches, tonneau, fanal, corde
  MOR.quai = objet(170, 130, t => { for (const x of [26, 70, 118, 146]) piece(t, ruban([[x, 66, 5], [x + 2, 96, 5], [x - 2, 112 + x % 9, 3]], 5), BOIS, { r: 4, amb: .24, bord: N }); piece(t, [[4, 60], [164, 56], [168, 68], [8, 73]], BOIS, { r: 4, amb: .4, bord: N, detail: (x, y) => ((x | 0) % 15 < 1 ? -.3 : (x | 0) % 15 === 1 ? .14 : (fbm(x * .3, y * .06, 2, 761) - .5) * .3) }); piece(t, spline([[92, 58], [88, 44], [92, 30], [116, 29], [120, 43], [116, 57]], 5), BOIS, { r: 12, amb: .26, bord: N, detail: (x, y) => (Math.abs(y - 37) < 1.5 || Math.abs(y - 50) < 1.5 ? .3 : (x | 0) % 6 === 0 ? -.12 : 0) }); piece(t, [[30, 62], [28, 8], [34, 8], [36, 62]], BOIS, { r: 3, amb: .36, bord: N }); trait(t, 31, 10, 54, 12, T(BOIS, .7), 3); trait(t, 52, 12, 52, 20, N); piece(t, [[46, 20], [58, 20], [60, 34], [44, 34]], OR, { r: 4, amb: .3, bord: N }); t.rect(48, 23, 8, 9, T(OR, 1)); for (const [x, h] of [[142, 26], [152, 34]]) piece(t, [[x - 5, 58], [x - 5, 58 - h], [x + 5, 58 - h], [x + 5, 58]], BOIS, { r: 4, bord: N }); cable(t, 142, 36, 152, 30, 14, [T(OR, .5), T(OR, .3)], 2); piece(t, [[68, 60], [74, 46], [88, 46], [84, 60]], ROUGE, { r: 4, amb: .3, bord: N }); });
  // la tour d'Aeropolis, coupée net
  MOR.tour = objet(100, 200, t => { const P = q => tourner(q, 50, 100, .16); piece(t, P([[28, 170], [28, 30], [40, 14], [62, 14], [72, 30], [72, 170], [62, 184], [54, 172], [44, 190], [36, 174]]), VER, { r: 9, amb: .3, bord: N, detail: (x, y) => { const c = Math.cos(-.16), s = Math.sin(-.16), u = (x - 50) * c - (y - 100) * s + 50, v = (x - 50) * s + (y - 100) * c + 100; if (v > 166) return -.3; if (u % 11 < 1.4 || v % 10 < 1.4) return -.24; return hacher(u / 11 | 0, v / 10 | 0, 771) > .78 ? T(OR, .8) : hacher(u / 11 | 0, v / 10 | 0, 772) * .24 - .06; } }); const a = P([[50, 14], [50, -10]]); trait(t, ...a[0], ...a[1], T(GRIS, .8), 2); });
  // la rue qui ne mène nulle part, son réverbère
  MOR.rue = objet(180, 110, t => { ile(t, 90, 72, 170, 26, 781); piece(t, [[4, 66], [176, 66], [172, 80], [8, 80]], GRIS, { r: 3, amb: .2, bord: N }); for (let x = 16; x < 170; x += 26) t.rect(x, 72, 14, 2, T(OR, .8)); piece(t, ruban([[46, 68, 3], [46, 34, 2.4], [50, 14, 2], [66, 10, 2], [74, 18, 2]], 6), ARD, { r: 2, amb: .4, bord: N }); piece(t, [[68, 18], [82, 18], [79, 26], [71, 26]], ARD, { r: 3, bord: N }); piece(t, [[118, 66], [118, 38], [120, 36], [122, 38], [122, 66]], GRIS, { r: 2, bord: N }); poly(t, [[108, 30], [134, 30], [140, 36], [134, 42], [108, 42]], T(VER, .4), N); texteC(t, 'ICI', 122, 34, BL, 1); });
}
// ---- LES HORLOGES ---------------------------------------------------------------------------
const cadran = (r, g) => objet(2 * r + 6, 2 * r + 6, t => { const c = r + 3; piece(t, ellipse(c, c, r, r, 50), OR, { r: r * .16, amb: .3, bord: N }); poly(t, ellipse(c, c, r * .82, r * .82, 50), (x, y) => T(NUE, .84 - (y - c) / r * .1 + (fbm(x * .1, y * .1, 2, g) - .5) * .12), T(OR, .15)); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; trait(t, c + Math.cos(a) * r * .62, c + Math.sin(a) * r * .62, c + Math.cos(a) * r * .74, c + Math.sin(a) * r * .74, N, r > 16 ? 2 : 1); } const a0 = hacher(g, 0, 791) * 6; poly(t, [[c, c], [c + Math.cos(a0) * r * 1.4, c + Math.sin(a0) * r * 1.4], [c + Math.cos(a0 + .7) * r * 1.4, c + Math.sin(a0 + .7) * r * 1.4]], 0); for (let y = 0; y < t.h; y++) for (let x = 0; x < t.l; x++) { let d = Math.atan2(y - c, x - c) - a0; d = ((d % TAU) + TAU) % TAU; if (d < .62 + (hacher(Math.hypot(x - c, y - c) >> 2, g, 792) - .5) * .4 && Math.hypot(x - c, y - c) > r * .2) t.px[y * t.l + x] = 0; } cerner(t, N); });
const aiguilles = (t, x, y, r, a, b, c = N) => { trait(t, x, y, x + Math.cos(a) * r * .62, y + Math.sin(a) * r * .62, c, r > 14 ? 2 : 1); trait(t, x, y, x + Math.cos(b) * r * .42, y + Math.sin(b) * r * .42, c, r > 14 ? 3 : 2); t.rect(x - 1, y - 1, 3, 3, T(OR, .8)); };

// ---- LE PARVIS ------------------------------------------------------------------------------
const FEL = [], bordHaut = x => 254 + (fbm(x * .02, 3, 3, 801) - .5) * 14, bordCote = (y, d = 0) => 6 + fbm(y * .03 + d, 5, 3, 802) * 30 + Math.max(0, y - 572) * .8;
function parvis(t) {
  for (let y = 244; y < H; y++) for (let x = 0; x < W; x++) {
    if (y < bordHaut(x) || x < bordCote(y) || x > W - bordCote(y, 9)) continue; const [X, Z] = persp(x, y, 480, -40), a = ((X + 4000) % 108), b = ((-Z * 1.45 + 4000) % 52), c = Math.floor((X + 4000) / 108), r = Math.floor((-Z * 1.45 + 4000) / 52);
    let v = .44 + (hacher(c, r, 803) - .5) * .13 + (fbm(x * .03, y * .05, 3, 804) - .5) * .08; if (a < 1.6 || b < 1.3) v -= .3; else if (a < 3.4 || b < 3) v += .12; else if (a > 106 || b > 50) v -= .1; if (hacher(x >> 1, y >> 1, 805) > .994) v -= .1; t.px[y * W + x] = T(ARD, v);
  }
  // la tranche du bord : l'épaisseur des dalles, la terre dessous
  for (let x = 0; x < W; x++) { const y = Math.ceil(bordHaut(x)); if (t.lire(x, y + 1)) { t.pt(x, y, T(ARD, .92)); t.pt(x, y + 1, T(ARD, .7)); } } for (let y = 262; y < H; y++) { const a = Math.ceil(bordCote(y)), b = Math.floor(W - bordCote(y, 9)); for (let k = 0; k < 7; k++) { t.pt(a + k, y, T(k < 2 ? ARD : TERRE, k < 2 ? .85 : .3 - k * .03)); t.pt(b - k, y, T(k < 2 ? ARD : TERRE, k < 2 ? .7 : .26 - k * .03)); } }
  // les grandes fêlures : du centre vers les bords, le violet dessous
  for (let i = 0; i < 9; i++) { let x = 480 + Math.cos(i * .7) * 40, y = 430 + Math.sin(i * .7) * 16, a = i / 9 * TAU + .3; const L = [[x, y, 3]]; for (let k = 0; k < 26; k++) { a += (hacher(i, k, 811) - .5) * .9; a += (i / 9 * TAU + .3 - a) * .3; x += Math.cos(a) * 17; y += Math.sin(a) * 9; if (y < 266 || y > 590 || x < 40 || x > 920) break; L.push([x, y, Math.max(.6, 3 - k * .1)]); } FEL.push(L); }
  for (const L of FEL) for (let k = 1; k < L.length; k++) { trait(t, L[k - 1][0], L[k - 1][1] - 1, L[k][0], L[k][1] - 1, T(ARD, .86), 1); trait(t, ...L[k - 1].slice(0, 2), ...L[k].slice(0, 2), N, Math.ceil(L[k][2]) + 1); if (k % 5 === 0 && k + 1 < L.length) { const s = k & 1 ? 1 : -1; trait(t, L[k][0], L[k][1], L[k][0] + 22 * s, L[k][1] + 10, N, 1); } }
  // l'emblème brisé au centre
  poly(t, ellipse(480, 430, 96, 34, 60), (x, y, o) => { const d = Math.hypot((x - 480) / 96, (y - 430) / 34); return d > .93 || (d > .8 && d < .83) ? mix(o, T(GRIS, .85), .45) : 0; });
}
function trone(t) { // LE TRÔNE vide, au fond, au milieu
  const c = 480, o = { amb: .16, bord: N, lum: [0, -.6, .5] }; ombre(t, c, 270, 84, 10, .7); for (const [w, y] of [[74, 254], [58, 245], [44, 236]]) piece(t, [[c - w, y], [c + w, y], [c + w + 3, y + 12], [c - w - 3, y + 12]], ARD, { ...o, r: 4, amb: .3 });
  piece(t, spline([[c - 32, 238], [c - 34, 170], [c - 24, 132], [c, 116], [c + 24, 132], [c + 34, 170], [c + 32, 238]], 6), ARD, { ...o, r: 9, detail: (x, y) => (Math.abs(x - c) > 22 && (y | 0) % 14 < 2 ? .2 : 0) }); for (const [x, h] of [[-30, 26], [-17, 40], [0, 58], [17, 40], [30, 26]]) piece(t, [[c + x - 5, 142 - Math.abs(30 - Math.abs(x)) * .7], [c + x + 5, 142 - Math.abs(30 - Math.abs(x)) * .7], [c + x * 1.24, 138 - h]], ARD, { ...o, r: 4, amb: .24 });
  piece(t, spline([[c - 20, 206], [c - 21, 168], [c, 146], [c + 21, 168], [c + 20, 206]], 6), VIO.map(q => mix(q, N, .4)), { ...o, r: 7, amb: .2, detail: (x, y) => ((x + y | 0) % 12 < 1 || ((x - y + 600) | 0) % 12 < 1 ? -.14 : 0) }); parapluie(t, c, 176, 12, GRIS, { manche: false }); piece(t, [[c - 26, 206], [c + 26, 206], [c + 30, 218], [c - 30, 218]], VIO.map(q => mix(q, N, .35)), { ...o, r: 4, amb: .34 }); rectF(t, c - 28, 218, 56, 19, (x, y, k, u, v) => T(ARD, .2 - v * .006)); for (const s of [-1, 1]) piece(t, [[c + s * 26, 196], [c + s * 42, 194], [c + s * 42, 204], [c + s * 38, 238], [c + s * 28, 238]], ARD, { ...o, r: 5, amb: .26 });
}
let FOND = null, MASQ = null, FELK = null, HOR = null, GRD = null, PLAN = null, DAL = null, IDX = null;
const PUC = Array.from({ length: 96 }, (_, i) => { let x = hacher(i, 0, 821) * W, y = 6 + hacher(i, 1, 821) * 236; if (Math.abs(x - 480) < 46 && y > 90) x += 90; return [x | 0, y | 0, hacher(i, 2, 821)]; });
function peindre() {
  orage(); morceaux(); const t = new Toile(W, H); parvis(t);
  eclairer(t, [.62, .66, .74], [{ x: 480, y: 330, rx: 420, ry: 120, c: [.5, .58, .42], k: .9 }, { x: 480, y: 430, rx: 260, ry: 80, c: [.2, .08, .34], k: .8 }, { x: 480, y: 254, rx: 330, ry: 26, c: [.4, .46, .3], k: .9 }], { n: 48, grain: 0 }); trone(t);
  FOND = t; const I = []; for (let i = 0; i < W * 300; i++) if (!t.px[i]) I.push(i); IDX = Int32Array.from(I); MASQ = new Uint8Array(W * H); for (let i = 0; i < MASQ.length; i++) MASQ[i] = t.px[i] ? 1 : 0;
  // le vide sous les bords, à gauche et à droite
  for (let y = 300; y < H; y++) for (let x = 0; x < W; x++) if (!t.px[y * W + x]) t.px[y * W + x] = T(NUE, .2 - (y - 300) * .0003 + (fbm(x * .03, y * .02, 3, 822) - .5) * .16);
  FELK = lampe(t, c => { for (const L of FEL) for (let k = 1; k < L.length; k++) { trait(c, ...L[k - 1].slice(0, 2), ...L[k].slice(0, 2), T(VIO, .8 - k * .012), Math.max(1, Math.ceil(L[k][2]) - 1)); lueur(c, L[k][0], L[k][1], 26, 13, VIOL, .16, 4); } });
  HOR = [30, 19, 24, 14, 17].map((r, i) => cadran(r, 831 + i)); GRD = cadran(66, 840); GRD = voiler(GRD, T(NUE, .8), .52);
  DAL = [0, 1, 2, 3, 4].map(k => objet(54, 34, g => { const s = 14 + k * 2; piece(g, [[27 - s, 10 + k], [27 + s - 4, 6], [27 + s, 17], [27 - s + 5, 22]], ARD, { r: 4, amb: .44, bord: N }); piece(g, [[27 - s, 11 + k], [27 - s + 5, 22], [27 - s + 8, 30], [27 + s - 6, 27], [27 + s, 17], [27 - s + 5, 22]], TERRE, { r: 3, amb: .2, bord: N }); }));
  // [morceau, x, y, voile (distance), dérive, phase] — du plus loin au plus près
  const V = (n, k) => voiler(MOR[n], T(NUE, .5), k);
  PLAN = [['tour', 716, -26, .46, 9, 0], ['rue', 250, 116, .4, 12, 1], ['quai', 562, 60, .34, 10, 2], ['arcade', 338, 22, .24, 8, 3], ['noel', 618, 104, .12, 7, 4], ['casino', 776, 88, .06, 9, 5], ['beffroi', 14, -8, .1, 6, 6], ['lapins', 136, 96, .06, 8, 7]].map(([n, x, y, k, d, p]) => ({ n, s: V(n, k), x, y, d, p, k }));
}
export function creer() {
  bruitF(); if (!FOND) peindre();
  const t = new Toile(W, H), px = t.px, S1 = new Int16Array(160);
  const fils = Array.from({ length: 15 }, (_, i) => ({ x: 24 + i * 66 + (hacher(i, 0, 851) - .5) * 30, h: 60 + hacher(i, 1, 851) * 150, g: hacher(i, 2, 851) * 6 }));
  return { image(s) {
    px.set(FOND.px);
    // l'orage tourne : vite près de l'œil, lentement au loin
    for (let r = 0; r < 160; r++) S1[r] = (s * (5 + 900 / (r + 26))) & 511; const ec = hacher(Math.floor(s * 11), Math.floor(s / 3.4), 852) > .8 && s % 3.4 < .5 ? 5 : 0;
    { const n = IDX.length; for (let q = 0; q < n; q++) { const i = IDX[q], r = PR[i]; let v = TEX[(r << 9) | ((PA[i] + S1[r]) & 511)] + ec; px[i] = LUT[(r << 5) | (v > 31 ? 31 : v)]; } }
    const pose = (sp, x, y, mir = false) => { x = Math.round(x); y = Math.round(y); const A = sp.px, l = sp.l; for (let j = Math.max(0, -y); j < sp.h && y + j < 300; j++) { const o = (y + j) * W + x, r = j * l; for (let i = Math.max(0, -x), m = Math.min(l, W - x); i < m; i++) { const c = A[r + (mir ? l - 1 - i : i)]; if (c && !MASQ[o + i]) px[o + i] = c; } } }, libre = (x, y) => x >= 0 && y >= 0 && x < W && y < 300 && !MASQ[(y | 0) * W + (x | 0)], pt = (x, y, c) => { if (libre(x, y)) px[(y | 0) * W + (x | 0)] = c; };
    // l'horloge géante, dans l'œil : elle remonte le temps
    pose(GRD, OEIL[0] - 69, OEIL[1] - 74); { const c = T(NUE, .3), a = -s * .5, b = -s * .06; for (const [an, L, w] of [[a, 46, 2], [b, 30, 3]]) for (let r = 0; r < L; r++) for (let u = 0; u < w; u++) pt(OEIL[0] + Math.cos(an) * r + u, OEIL[1] - 5 + Math.sin(an) * r, c); }
    // les morceaux de mondes, et leurs lumières qui marchent encore
    for (const p of PLAN) { const x = Math.round(p.x + Math.sin(s * .11 + p.p * 2) * p.d), y = Math.round(p.y + Math.sin(s * .47 + p.p) * 5), f = 1 - p.k; pose(p.s, x, y); const L = (a, b, r, c, k) => { if (libre(x + a, y + b)) halo(t, x + a, y + b, r, c, k * f); };
      for (let i = 0; i < 4; i++) { const a = p.s.l * (.24 + i * .17), y0 = p.s.h * .8; for (let q = 0; q < 34 + i * 7; q++) pt(x + a + Math.sin(s * 1.2 + q * .1 + i + p.p) * q * .12, y + y0 + q, q % 9 < 6 ? T(VIO, .62 - q * .006) : T(VIO, .25)); }
      if (p.n === 'casino') for (let i = 0; i < 18; i++) { const on = (i + Math.floor(s * 7)) % 3 === 0, X = x + 14 + i * 8.2, Y = y + 47; pt(X, Y, on ? BL : T(ROUGE, .7)); pt(X + 1, Y, on ? BL : T(ROUGE, .7)); if (on) L(14 + i * 8.2, 47, 6, hx('#ffd070'), .5); }
      else if (p.n === 'arcade') { for (let i = 0; i < 24; i++) for (let j = 0; j < 9; j++) if (hacher(i, j, Math.floor(s * 5)) > .6) for (let w = 0; w < 2; w++) pt(x + 33 + i + w, y + 30 + j * 2.2, hacher(i, j, 3) > .5 ? T(VERT, .9) : T(VIO, .75)); L(46, 40, 26, hx('#50e890'), .35 * gresille(s, 5, .2)); }
      else if (p.n === 'rue') L(75, 24, 24, hx('#ffe08a'), .6 * gresille(s, 8, .2)); else if (p.n === 'quai') L(52, 27, 26, hx('#ffb050'), .55 + .15 * Math.sin(s * 7)); else if (p.n === 'lapins') { L(46, 66, 18, hx('#ffd070'), .3); L(84, 66, 18, hx('#ffd070'), .3); if (s % 6 < 1.4) for (const [a, b, h] of [[80, 60, 9], [86, 60, 8]]) for (let q = 0; q < h; q++) { pt(x + a, y + b + 9 - q, N); pt(x + a + 1, y + b + 9 - q, N); } }
      else if (p.n === 'noel') for (const [i, a, b] of [[0, 30, 88], [1, 52, 82], [2, 36, 66], [3, 50, 60]]) { if ((Math.floor(s * 2.4) + i) & 1) L(a, b, 8, i & 1 ? hx('#ffd050') : hx('#ff5050'), .8); } else if (p.n === 'beffroi') { L(48, 74, 14, hx('#ffc860'), .3); L(66, 74, 14, hx('#ffc860'), .3); } }
    // les petites horloges qui s'affolent
    [[214, 38, 0, 3.1], [540, 26, 1, -7], [884, 62, 2, 2.2], [418, 178, 3, -11], [742, 206, 4, 5]].forEach(([x, y, k, v]) => { const X = x + Math.sin(s * .3 + k) * 9, Y = y + Math.sin(s * .6 + k * 2) * 6, C = HOR[k], r = (C.l - 6) / 2; pose(C, X - r - 3, Y - r - 3); if (libre(X, Y)) aiguilles(t, X, Y, r, s * v, s * v / 9 + k); });
    // des dalles qui se sont détachées du bord, des pierres qui montent
    for (let i = 0; i < 9; i++) { const x = [70, 150, 262, 352, 592, 668, 770, 850, 906][i], y = 226 - (i * 29 % 38) + Math.sin(s * .8 + i * 1.7) * 5; pose(DAL[i % 5], x - 27, y); for (let q = 0; q < 12; q += 1) if (q % 4 < 2) pt(x + Math.sin(s + q) * .8, y + 28 + q, T(VIO, .6)); }
    for (let i = 0; i < 40; i++) { const p = (s * (.03 + hacher(i, 0, 853) * .05) + hacher(i, 1, 853)) % 1, x = hacher(i, 2, 853) * W + Math.sin(p * 7 + i) * 12, y = 262 - p * 270, r = 1 + i % 3; for (let a = 0; a <= r; a++) for (let b = 0; b <= r; b++) pt(x + a, y + b, T(ARD, a + b < r ? .75 : .3)); }
    // les éclairs, au fond de la nuée
    if (ec) { const k = Math.floor(s / 3.4); let x = 120 + hacher(k, 1, 854) * 720, y = 0; for (let i = 0; i < 18 && y < 200; i++) { const a = x + (hacher(i, k, 855) - .5) * 34, b = y + 12, n = 14; for (let q = 0; q < n; q++) { const X = x + (a - x) * q / n, Y = y + (b - y) * q / n; pt(X, Y, BL); pt(X + 1, Y, BL); pt(X + 2, Y, T(NUE, .8)); } if (i % 5 === 3) { let u = a, w = b; for (let z = 0; z < 5; z++) { const c = u + 9 * (i & 1 ? 1 : -1), d = w + 8; for (let q = 0; q < 9; q++) pt(u + (c - u) * q / 9, w + (d - w) * q / 9, T(NUE, .95)); u = c; w = d; } } x = a; y = b; } }
    // LES PUCES : partout où il y a un de nos anciens ennemis, un point violet
    if (ETAT.puces) for (const [x, y, h] of PUC) { const k = Math.sin(s * (2.4 + h * 3) + h * 40); if (k < -.35) continue; if (k > .3) halo(t, x, y, 9 + h * 6, VIOL, .8); const c = k > .5 ? BL : T(VIO, .72); t.rect(x - 1, y, 4, 2, c); t.rect(x, y - 1, 2, 4, c); }
    // LES FILS qui pendent du haut, une aiguille au bout de certains
    fils.forEach((f, i) => { let X = f.x, Y = 0; for (let q = 0; q < f.h; q++) { const p = q / f.h; X = f.x + Math.sin(s * .8 + f.g + p * 3) * 13 * p; Y = q; if (Math.abs(X - 480) < 44 && q > 90) break; const c = T(VIO, .7 - .2 * Math.sin(q * .2 + s * 3)); t.pt(X, q, c); if (i % 3 === 0) t.pt(X + 1, q, T(VIO, .3)); } if (i % 3 === 0) { for (let q = 0; q < 22; q++) { t.pt(X, Y + q, T(GRIS, .95)); if (q < 9) { t.pt(X + 1, Y + q, T(GRIS, .6)); } } t.pt(X, Y + 3, N); } });
    // la lueur des fêlures, la brume
    FELK.poser(t, .55 + .35 * Math.sin(s * 1.5)); brume(t, 0, 236, W, 316, T(NUE, .74), s, { vx: 16, k: .2, seuil: .4, g: 1 }); brume(t, 0, 500, W, 600, T(NUE, .6), s, { vx: 26, k: .16, seuil: .5, g: 4 });
    { const a = .5 + .5 * Math.sin(s * .8); halo(t, 480, 176, 40, VIOL, .1 + a * .16); }
    for (let i = 0; i < 30; i++) { const p = (s * .06 + hacher(i, 0, 856)) % 1, x = hacher(i, 1, 856) * W + Math.sin(p * 9 + i) * 20, y = 600 - p * 330; t.rect(x, y, 2, 2, i % 3 ? T(NUE, .7) : T(VIO, .7)); }
    return t;
  } };
}
void bruit; void lisse; void plus; void vPlanches;
