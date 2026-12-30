// ---------------------------------------------------------------------------
// LE TEMPLE D'ARÈS — chapitre 7, salle 4, PHASE 2 de Mikratos. Quand on coupe sa
// chanson, le mur du penthouse s'ouvre sur le monde du guerrier : concert détruit
// et temple grec en ruine. Le passage d'une salle à l'autre est dans penthouse.js.
//
// LUMIÈRE (déclarée d'abord) : l'éclipse rouge derrière le colosse (contre-jour), la
// lave en bas du ciel, deux vasques ; deux écrans du concert, arrachés mais encore
// allumés, en rappel turquoise.
//
// MATIÈRES : marbre veiné, bronze du casque et des boucliers, pierre du colosse, fer
// des treillis, points de lumière des écrans, crin rouge du cimier.
//
// CE QUI BOUGE : les yeux du colosse, les écrans qui pendent et leur visage enragé, les
// feux, la fumée, la braise dans les fêlures, les braises, la cendre, les étincelles.
//
// image(s, yeux) : yeux de 0 (éteints) à 1 ; ecran : 'rage' | 'ombre' | 'noir'
// ---------------------------------------------------------------------------
import * as K from './umbra_kit.js';
const { Toile, W, H, TAU, fbm, hacher, hx, mix, rampe, T, rectF, poly, trait, spline, ruban, ellipse, piece, eclairer, lueur, ombre, lampe, halo, objet, borne, cerner, blit, panache, flamme, braises, gerbe, FEU } = K;
const N = hx('#07040a');
const MAR = rampe(['#120e16', '#2c2632', '#544c58', '#867c84', '#b8aeb0', '#e6dedc', '#fffaf2'], 24);
const ORR = rampe(['#1c0a06', '#4a200a', '#8a4a12', '#c8821e', '#f0b83c', '#ffe48a', '#fffbe0'], 20);
const FER = rampe(['#07060a', '#15131a', '#292630', '#46424e', '#6e6876', '#a8a2ae', '#e4e0e8'], 20);
const VEL = rampe(['#14030a', '#3a0812', '#6e101e', '#a81e2e', '#e0444a'], 14);
const CX = 480, CY = 430;

// pose un sprite tourné autour de son centre
function poser(t, s, cx, cy, a = 0, k = 1) {
  const c = Math.cos(a) / k, q = Math.sin(a) / k, D = Math.ceil(Math.hypot(s.l, s.h) * k / 2) + 1;
  for (let y = -D; y <= D; y++) for (let x = -D; x <= D; x++) { const u = Math.floor(x * c + y * q + s.l / 2), v = Math.floor(-x * q + y * c + s.h / 2); if (u < 0 || v < 0 || u >= s.l || v >= s.h) continue; const p = s.px[v * s.l + u]; if (p) t.pt(Math.round(cx) + x, Math.round(cy) + y, p); }
}
// UNE COLONNE cannelée. haut : 'chapiteau' ou 'casse'
function colonne(t, cx, y0, y1, l, R, o = {}) {
  const { casse = false, g = 1, lum = -.4, or = ORR } = o, r = l / 2;
  const crete = x => casse ? y0 + (fbm(x * .11, g, 3, g + 40) - .5) * 60 + Math.abs(((x + g * 7) % 13) - 6) * 1.4 : y0;
  for (let y = Math.floor(y0 - 34); y < y1; y++) for (let x = Math.ceil(cx - r); x <= cx + r; x++) {
    if (y < crete(x)) continue;
    const u = (x - cx) / r, an = Math.asin(borne(u, -1, 1)), can = Math.cos(an * 11), dr = ((y - y0) % 46 + 46) % 46;
    let v = .6 - (u - lum) * (u - lum) * .34 + can * .11 + (fbm(x * .06, y * .05, 3, g) - .5) * .28;
    if (dr < 1) v -= .3; else if (dr < 2) v += .12;
    if (hacher((x + g * 3) >> 2, y >> 2, g + 5) > .975) v -= .2;
    if (casse && y < crete(x) + 3) v += .22;
    if (Math.abs(u) > .95) v -= .25;
    // une fêlure qui descend
    if (Math.abs(x - cx - (fbm(y * .05, g, 3, g + 9) - .5) * l * 1.3) < 1) v -= .34;
    t.pt(x, y, T(R, v));
  }
  const bl = { r: 6, amb: .28, bord: N, lum: [lum, -.6, .6] };
  for (const [a, b, w] of [[y1 - 14, y1 - 6, r + 5], [y1 - 7, y1 + 3, r + 10]]) piece(t, [[cx - w, a], [cx + w, a], [cx + w, b], [cx - w, b]], or, bl);
  if (!casse) { piece(t, spline([[cx - r, y0 + 4], [cx - r - 9, y0 - 8], [cx + r + 9, y0 - 8], [cx + r, y0 + 4]], 4), or, bl); piece(t, [[cx - r - 13, y0 - 20], [cx + r + 13, y0 - 20], [cx + r + 13, y0 - 8], [cx - r - 13, y0 - 8]], or, { ...bl, detail: (x, y) => ((x + 900) % 9 < 2 && y > y0 - 17 && y < y0 - 11 ? -.24 : 0) }); }
}
// un tambour de colonne couché
function tambour(t, cx, cy, L, r, R, sens = 1, g = 1) {
  ombre(t, cx, cy + r * .9, L * .62, r * .5, .65);
  for (let y = -r; y <= r; y++) for (let x = -L / 2; x <= L / 2; x++) { const u = y / r, bout = Math.sqrt(Math.max(0, 1 - u * u)) * r * .42; if (x * sens < -L / 2 + (r * .42 - bout)) continue; let v = .62 - (u + .45) ** 2 * .42 + Math.cos(Math.asin(u) * 9) * .1 + (fbm((cx + x) * .06, (cy + y) * .06, 3, g) - .5) * .28; t.pt(cx + x, cy + y, T(R, v)); }
  const ex = cx + sens * L / 2; poly(t, ellipse(ex, cy, r * .42, r, 28), (x, y) => { const d = Math.hypot((x - ex) / (r * .42), (y - cy) / r); return T(R, .74 - d * .16 + (d > .78 && d < .86 ? -.2 : 0) + (d < .18 ? -.3 : 0) + (fbm(x * .1, y * .1, 2, g) - .5) * .2); }, N);
}
// gravats : petits blocs facettés
function gravats(t, n, f, R, g, s0 = 3, s1 = 12) {
  for (let i = 0; i < n; i++) { const p = f(i, k => hacher(i, k, g)); if (!p) continue; const [x, y] = p, s = s0 + hacher(i, 8, g) ** 2 * (s1 - s0), a = hacher(i, 9, g) * 6;
    if (s > 5) ombre(t, x + 1, y + s * .7, s * 1.4, s * .5, .5);
    const P = [0, 1, 2, 3, 4].map(k => { const b = a + k * TAU / 5, q = s * (.7 + hacher(i, 10 + k, g) * .5); return [x + Math.cos(b) * q, y + Math.sin(b) * q * .72]; });
    piece(t, P, R, { r: Math.max(2, s * .5), amb: .22, bord: s > 5 ? N : 0, detail: (X, Y) => (X - x + (Y - y) * .6 > s * .3 ? -.16 : .06) }); }
}
// LE TREILLIS de scène (sprite horizontal), avec ses projecteurs
function treillis(L, h, g = 1, spots = 4) {
  return objet(L, h + 30, t => {
    for (let x = 4; x < L - 14; x += 22) { trait(t, x, 5, x + 11, h - 4, (a, b) => T(FER, b ? .3 : .55), 2); trait(t, x + 11, h - 4, x + 22, 5, (a, b) => T(FER, b ? .24 : .45), 2); }
    for (const y of [2, h - 6]) rectF(t, 0, y, L, 6, (x, Y, o, u, v) => T(FER, v < 1 ? .85 : v < 3 ? .6 : v < 5 ? .36 : .12));
    for (let x = 0; x < L; x += 66) rectF(t, x, 0, 6, h, (X, Y, o, u) => T(FER, .75 - u * .1));
    for (let i = 0; i < spots; i++) { const x = (i + .5) / spots * L; piece(t, [[x - 9, h + 2], [x + 9, h + 2], [x + 12, h + 22], [x - 12, h + 22]], FER, { r: 6, amb: .24, bord: N }); poly(t, ellipse(x, h + 22, 11, 5, 18), (X, Y) => (hacher(i, 2, g) < .5 ? T(FER, .1) : hx('#ff5a4a')), N); }
    cerner(t, N);
  });
}
function enceinte(l, h, g = 1) {
  return objet(l + 2, h + 2, t => {
    piece(t, [[1, 1], [l, 1], [l, h], [1, h]], FER, { r: 5, amb: .22, detail: (x, y) => (((x + y) & 3) === 0 ? -.07 : 0) - .16 });
    for (const [q, r] of [[.29, .3], [.72, .38]]) { const cy = h * q, R = Math.min(l * r, h * .23); poly(t, ellipse(l / 2, cy, R, R, 30), (x, y) => { const d = Math.hypot(x - l / 2, y - cy) / R; return T(FER, d > .88 ? .72 - (y - cy) / R * .3 : d > .8 ? .1 : d > .34 ? .2 + d * .2 - (x - l / 2 + y - cy) / R * .13 : .52 - (x - l / 2 + y - cy) / R * .5); }, N); }
    if (hacher(g, 1, 7) > .4) { const R = l * .3; poly(t, [[l * .3, h * .55], [l * .6, h * .62], [l * .7, h * .84], [l * .42, h * .78]], N); void R; }
    cerner(t, N);
  });
}
// UN ÉCRAN DE LED (sprite) : lit(u, v) → 0..1, dessiné en points ; cassures noires
function ecranLed(l, h, g) {
  const cass = objet(l, h, t => { for (let k = 0; k < 6; k++) { let x = l * (.72 + hacher(k, 0, g) * .2), y = h * .16, a = k / 9 * TAU + hacher(k, 1, g); for (let i = 0; i < 11; i++) { const X = x + Math.cos(a) * l * .05, Y = y + Math.sin(a) * h * .08; trait(t, x, y, X, Y, N, i < 5 ? 3 : 1); x = X; y = Y; a += (hacher(i, k, g + 1) - .5) * 1.2; } } });
  return { l, h, dessiner(t, f, R) { rectF(t, 0, 0, l, h, (x, y, o, u, v) => (u < 5 || v < 5 || u >= l - 5 || v >= h - 5 ? T(FER, u < 1 || v < 1 ? .8 : .34) : N)); for (let y = 6; y < h - 7; y += 3) for (let x = 6; x < l - 7; x += 3) { if (cass.lire(x, y)) continue; const mort = hacher(Math.floor(x / 27), Math.floor(y / 21), g) < .05, k = mort ? 0 : f((x / l) * 2 - 1, (y / h) * 2 - 1); if (k > .02) t.rect(x, y, 2, 2, T(R, k)); else t.pt(x, y, T(R, .05)); } } };
}
// LE VISAGE EN RAGE de Mikratos en points de lumière : yeux obliques, peinture, dents, couettes
function visage(u, v, s) {
  if (Math.floor(s * 9) % 17 === 0 && Math.floor(v * 6) % 3 === 0) u += .12;
  const q = Math.abs(u) * 1.8, P = (a, b, c, d) => q > a && q < b && v > c && v < d;
  // les yeux : deux lames obliques, la pupille ; les sourcils froncés
  const h = -.42 + (.72 - q) * .55, b = -.02 - (q - .4) ** 2 * .7;
  if (q > .1 && q < .74 && v > h && v < b) return Math.hypot((q - .38) * 1, (v + .16) * .9) < .075 ? .02 : 1;
  if (q > .02 && q < .86 && v > h - .24 && v < h - .08) return .6;
  if (P(0, .05, -.02, .2)) return .4;
  // la bouche qui hurle : dents du haut et du bas, le noir au milieu
  const l = .5 - (v - .55) ** 2 * 1.6; if (q < l && v > .3 && v < .86) { if (v < .44 || v > .72) return Math.floor((u + 2) * 16) % 3 ? .95 : .1; return .06; }
  if (q < l + .07 && v > .22 && v < .94) return .5;
  // les couettes raides comme des chaînes
  const c = q - 1.38 - Math.sin(v * 3 + s * 4) * .07 * (v + 1); if (Math.abs(c) < .19 && v > -.8) return Math.floor(v * 7 + 9 - s * 2) % 2 ? .72 : .42;
  if (q < 1.0 - v * v * .22 && v > -.93) return .15;
  return .03;
}
// L'ARÈNE : marbre en anneaux et en rayons, filets d'or, méandre du bord
function arene(t, o = {}) {
  const { dehors, R = MAR, k0 = .5, bordOr = ORR } = o;
  rectF(t, 0, 236, W, H - 236, (x, y, old) => {
    const dx = (x - CX) / 400, dy = (y - CY) / 150, d = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
    if (d > 1.07) return dehors(x, y, d, old);
    if (d > 1.055) return N;
    if (d > .97) { const r = (d - .97) / .085, p = ((a / TAU + 1) * 58) % 1; const on = r < .14 || r > .86 || (p < .16) || (p < .74 && r > .7) || (p > .58 && p < .74 && r > .36) || (p > .32 && p < .74 && r > .36 && r < .5); return on ? T(bordOr, .56 - dy * .1 + (hacher(x >> 1, y >> 1, 3) - .5) * .12) : T(VEL, .16); }
    const L = [.13, .38, .68, .97], n = d < L[0] ? 0 : d < L[1] ? 1 : d < L[2] ? 2 : 3, S = [1, 10, 18, 26][n], q = ((a / TAU + 1 + n * .013) * S) % 1, c = Math.floor((a / TAU + 1 + n * .013) * S), w = Math.min(q, 1 - q) * TAU / S * d * 400, e = (L[n] - d) * 150;
    if (n && e < 1.6 || n === 0 && d > .11) return T(bordOr, .5 + (d > .11 && n === 0 ? .1 : 0));
    if (n === 0) return T(bordOr, .44 + (Math.cos(a * 8) > .3 ? .2 : 0) - d);
    let v = k0 + (hacher(c, n, 21) - .5) * .13 + (fbm(x * .018, y * .034, 4, 22) - .5) * .3;
    const ve = Math.abs(fbm(x * .014 + n, y * .03, 4, 23) - .5); if (ve < .012) v -= .15; else if (ve < .02) v += .06;
    if (w < 1.2) v -= .24; else if (w < 2.6) v += .08; if (e < 3.4) v -= .1;
    return T(R, v);
  });
}
// des fêlures en étoile autour d'un impact : rend la liste des pixels du fond (pour la braise)
function felures(t, cx, cy, n, L, g, R = MAR) {
  const I = []; for (let k = 0; k < n; k++) { let x = cx, y = cy, a = k / n * TAU + hacher(k, 0, g) * .5, w = 5; const pas = 13; for (let d = 0; d < L * (.55 + hacher(k, 1, g) * .5); d += pas) { const X = x + Math.cos(a) * pas, Y = y + Math.sin(a) * pas * .42; for (let i = 0; i <= pas; i++) { const px = Math.round(x + (X - x) * i / pas), py = Math.round(y + (Y - y) * i / pas), e = Math.max(1, Math.round(w)); for (let z = 0; z < e; z++) { t.pt(px, py + z, N); if (py >= 0 && py < H) I.push([px, py + z, 1 - d / L, z, e]); } t.pt(px, py + e, T(R, .78)); }
      x = X; y = Y; a += (hacher(d, k, g + 2) - .5) * .8 * (d % 26 ? 1 : -1); w = Math.max(1, w - .2); if (hypot2(x, y) > 1) break; } } return I;
}
const hypot2 = (x, y) => Math.hypot((x - CX) / 385, (y - CY) / 144);
// cendres qui tombent
function cendres(t, n, s, g, C, vent = 14) { for (let i = 0; i < n; i++) { const per = 6 + hacher(i, 0, g) * 7, p = (s / per + hacher(i, 1, g)) % 1, x = ((hacher(i, 2, g) * W + p * vent * per + Math.sin(p * 11 + i) * 9) % W + W) % W; t.rect(x, p * H, 1 + (i % 5 === 0), 1 + (i % 7 === 0), C[i % C.length]); } }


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
  for (const [x, y, a] of [[14, 540, .12], [948, 420, -.1]]) { K.barreau(t, x, y, x + a * 130, y - 118, 2, 2, BRO, N); const X = x + a * 130, Y = y - 118; piece(t, [[X - 6, Y], [X, Y - 26], [X + 6, Y], [X, Y + 5]], FER, { r: 4, amb: .5, bord: N }); }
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
// la silhouette sur l'écran, à la fin : long manteau, cheveux d'argent, une seule aile
const VIO = rampe(['#08040e', '#1e0c34', '#4a1e78', '#8a4ad0', '#d8b0ff'], 12);
// au pixel, pas en points de lumière : elle doit se lire d'un coup d'œil
function ombreKael(t, s) {
  const l = t.l, h = t.h, k = h / 74, X = v => l / 2 + v * k, Y = v => v * k, P = pts => spline(pts.map(([x, y]) => [X(x), Y(y)]), 6);
  rectF(t, 0, 0, l, h, (x, y, o, u, v) => (u < 5 || v < 5 || u >= l - 5 || v >= h - 5 ? T(FER, u < 1 || v < 1 ? .8 : .34) : T(VIO, .62 - Math.hypot((x - l / 2) / l, (y - h * .4) / h) * .7 + (y % 3 === 0 ? -.12 : 0) + ((y + Math.floor(s * 30)) % 37 < 3 ? .14 : 0))));
  const N1 = hx('#07030c'), AR = hx('#e8e4f4'), AO = hx('#9a94b8'), dedans = (x, y, o) => (x > 4 && y > 4 && x < l - 5 && y < h - 5 ? N1 : 0), arg = c => (x, y) => (x > 4 && y > 4 && x < l - 5 && y < h - 5 ? c : 0);
  // l'aile : une seule, cinq rémiges ; le long manteau ; les cheveux d'argent, puis la tête
  for (const [x, y] of [[50, 9], [53, 22], [49, 35], [41, 46], [30, 53]]) poly(t, P([[5, 30], [x * .5, y * .7 + 6], [x, y], [x * .62, y * .8 + 14], [8, 38]]), dedans);
  poly(t, P([[0, 25], [11, 29], [14, 46], [19, 76], [-19, 76], [-14, 46], [-11, 29]]), dedans);
  poly(t, P([[0, 8], [9, 13], [11, 28], [13, 47], [7, 40], [0, 44], [-7, 40], [-13, 47], [-11, 28], [-9, 13]]), arg(AO)); poly(t, P([[-2, 9], [6, 13], [9, 30], [10, 42], [6, 34], [3, 20]]), arg(AR)); poly(t, P([[-3, 10], [-8, 16], [-9, 32], [-10, 40], [-6, 30]]), arg(AR));
  poly(t, P([[0, 14], [5, 18], [4, 27], [0, 31], [-4, 27], [-5, 18]]), dedans); if (s % 4.2 > .14) for (const d of [-1, 1]) t.rect(Math.round(X(d * 2.4)) - 1, Math.round(Y(21)), 2, 1, hx('#ff5ad8'));
}
export function creer() { if (!F) peindre(); const t = new Toile(W, H), a1 = new Toile(118, 74), a2 = new Toile(96, 64);
  return { image(s, yeux = 1, ecran = 'rage') {
    t.copier(F.t); const b = Math.max(0, 1 - ((s * 140 / 60) % 1) * 3); F.BAT.poser(t, .45 + .35 * Math.sin(s * 1.6));
    // les yeux du colosse : ils suivent, ils palpitent
    if (yeux > 0) for (const d of [-1, 1]) { const x = CX + d * 36 + Math.sin(s * .5) * 4, y = 95; for (let j = -5; j <= 5; j++) for (let i = -11; i <= 11; i++) { const e = 1 - Math.hypot(i / 11, j / 5); if (e > 0) t.pt(x + i, y + j, T(FEU, (.4 + e * .7) * yeux)); } halo(t, x, y, 34, hx('#ff5a1e'), (.5 + b * .3) * yeux); }
    // deux chaînes géantes, des poings au plafond, qui balancent un peu
    if (ecran === 'ombre') { ombreKael(a1, s); ombreKael(a2, s); }
    else if (ecran === 'noir') { F.E1.dessiner(a1, () => 0, LED); F.E2.dessiner(a2, u => (Math.abs(u) < .02 ? .3 : 0), LED); }
    else { F.E1.dessiner(a1, (u, v) => visage(u, v, s) * (.75 + b * .3), LED); F.E2.dessiner(a2, (u, v) => (Math.abs(v - Math.sin(u * 9 + s * 8) * .5 * (.4 + b)) < .14 ? 1 : (Math.floor((u + 1) * 9) + Math.floor(s * 3)) % 5 === 0 ? .3 : .05), LED); }
    const g1 = -.16 + Math.sin(s * .8) * .03, g2 = .2 + Math.sin(s * .9 + 1) * .03; for (const [x0, x, y] of [[196, 206, 70], [276, 262, 52], [690, 706, 50], [764, 764, 76]]) K.cable(t, x0, -2, x, y, 0, [T(FER, .6), T(FER, .2), N], 3); poser(t, a1, 234, 96, g1); poser(t, a2, 736, 96, g2); if (ecran !== 'noir') { const hc = ecran === 'ombre' ? hx('#8a3aff') : hx('#1ad0c0'); halo(t, 234, 96, 84, hc, .2 + b * .15); halo(t, 736, 96, 76, hc, .2 + b * .15); } gerbe(t, 268, 66, s, 31, { c: [0xffffffff, 0xffffffb0, 0xffe0f020] }); gerbe(t, 700, 70, s + 1.3, 32, { c: [0xffffffff, 0xffffffb0, 0xffe0f020] });
    // vasques et feux
    for (const x of [196, 764]) { piece0(t, x, 268); flamme(t, x, 262, 25, 64, s, x & 7); halo(t, x, 240, 70, hx('#ff8a2a'), .24); }
    for (const [x, y, l, h, g] of [[146, 126, 18, 46, 3], [814, 78, 18, 44, 4], [592, 236, 14, 36, 5], [386, 236, 14, 34, 6]]) flamme(t, x, y, l, h, s, g);
    panache(t, { x: 100, y: 214, h: 220, l0: 20, l1: 74, vent: .22, R: FUM, g: 2, opa: .62, chaud: hx('#c0401e') }, s); panache(t, { x: 872, y: 214, h: 220, l0: 20, l1: 74, vent: -.2, R: FUM, g: 5, opa: .62, chaud: hx('#c0401e') }, s);
    for (const [x, y, k, z, e] of F.fe) { const q = (.4 + .3 * Math.sin(s * 3 - k * 6)) * k; if (q > .06 && z < e) { const i = y * W + x; t.px[i] = mix(t.px[i], T(FEU, .18 + k * .26), Math.min(1, q * 1.7)); } }
    braises(t, 80, 20, 940, 590, 480, s, 41, FEU, 30); cendres(t, 150, s, 42, [hx('#c8a49a'), hx('#8a5a56'), hx('#5a3238')], 22);
    return t; } }; }
let VAS = null; function piece0(t, x, y) { if (!VAS) VAS = objet(70, 66, g => { piece(g, spline([[4, 8], [66, 8], [56, 28], [35, 34], [14, 28]], 5), BRO, { r: 11, amb: .4, bord: N, detail: (X, Y) => (Y < 13 ? .16 : 0) }); piece(g, [[30, 32], [40, 32], [43, 54], [27, 54]], BRO, { r: 5, amb: .4, bord: N }); piece(g, [[18, 53], [52, 53], [56, 63], [14, 63]], BRO, { r: 5, amb: .4, bord: N }); }); blit(t, VAS, x - 35, y - 14); }
