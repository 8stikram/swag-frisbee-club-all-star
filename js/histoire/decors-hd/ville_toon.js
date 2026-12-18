// ---------------------------------------------------------------------------
// LA VILLE CARTOON — chapitre 8, salle 4. Un quartier de dessin animé des
// années 1930, en noir et blanc : tout respire, tout se dandine au tempo.
//
// LUMIÈRE (déclarée d'abord) : un SOLEIL à visage, en haut à gauche, qui
// sourit trop ; la lumière est plate et blanche, les ombres sont des aplats
// noirs francs, sans dégradé (le cartoon), mais le film est vieux : grain,
// rayures, papillotement.
//
// MATIÈRES : façades de bois en caoutchouc qui se déforment, fenêtres à
// rideaux, réverbères qui se penchent, pavés ronds cernés d'encre, le
// CINÉMA au bout (marquise à ampoules, affiches), un hydrant qui rigole.
//
// CE QUI BOUGE AUSSI : un dirigeable de dessin animé qui passe au loin
// derrière les toits, des oiseaux en « m » qui battent des ailes, un chat qui
// passe la tête à une fenêtre puis se cache, la flaque qui miroite.
//
// Plan : façades x 0-720, le cinéma x 720-960 (la sortie à droite, par
// ses portes) ; un hydrant et un réverbère en obstacles.
// ---------------------------------------------------------------------------
import { W, H, PAL, C, GRIS, texte, halo, forme, remplir, ombreSol, Toile, fbm, hacher } from './oublie.js';

export const BORNES = [50, 262, 910, 588];
export const SORTIE = [870, 300, 960, 520];
export const OBSTACLES = [[300, 446, 334, 470], [612, 330, 632, 350]];
const SOL = 250;
const MAISONS = [[8, 124, 150, 'maison'], [138, 120, 108, 'boutique', 'PAIN'], [264, 74, 206, 'tour'], [344, 122, 140, 'maison'], [472, 120, 110, 'boutique', 'JOUETS'], [598, 120, 154, 'ronde']];

function peindreCiel(t) {
  remplir(t, 0, 0, W, SOL, (x, y) => GRIS.tramer(222 - y * .14, 222 - y * .14, 214 - y * .14, x, y, 2));
  // au loin : des collines qui ondulent, puis une ville de gratte-ciel en silhouettes grises
  remplir(t, 0, 120, W, SOL, (x, y) => (y > 186 + Math.sin(x * .02) * 14 + Math.sin(x * .053) * 6 ? C.g5 : 0));
  for (let i = 0; i < 16; i++) {
    const x = i * 62 + (hacher(i, 1, 881) * 20 | 0), w = 26 + hacher(i, 2, 881) * 22 | 0, h = 40 + hacher(i, 3, 881) * 60 | 0;
    remplir(t, x, SOL - 20 - h, x + w, SOL - 20, (a, b) => ((b - (SOL - 20 - h)) % 9 === 3 && (a - x) % 6 > 2 ? C.g5 : C.g4));
  }
}
function peindreSol(t) {
  // la rue : un aplat clair, des pavés à peine dessinés (un trait d'encre fin)
  remplir(t, 0, SOL, W, H, (x, y) => {
    const p = (y - SOL) / (H - SOL), ph = 9 + p * 12, pw = 16 + p * 16;
    const r = Math.floor((y - SOL) / ph), dec = (r & 1) * pw / 2;
    const u = (((x + dec) % pw) + pw) % pw, v = (y - SOL) % ph;
    if (v < 1 || u < 1) return hacher(x >> 3, r, 843) > .35 ? C.g4 : C.g5;
    const usure = fbm(x * .02, y * .03, 3, 844);
    return GRIS.tramer(196 + usure * 30 - p * 20, 196 + usure * 30 - p * 20, 188 + usure * 30 - p * 20, x, y, 1.6);
  });
  // une flaque et des fissures d'encre, comme dans les vieux dessins animés
  forme(t, 520, 520, 600, 540, (x, y) => (Math.hypot((x - 560) / 40, (y - 530) / 10) < 1 ? (y < 528 ? C.g5 : C.g4) : 0), C.g2);
  for (const [x, y] of [[200, 400], [760, 470], [430, 330]]) { t.ligne(x, y, x + 14, y + 6, C.g2); t.ligne(x + 14, y + 6, x + 22, y + 2, C.g2); }
  // LA RUE : un trottoir clair, une bordure, une chaussée plus sombre avec ses traits, un passage piéton
  remplir(t, 0, 330, W, 470, (x, y) => {
    if (y < 334 || (y > 464)) return C.g1;            // les deux bordures, à l'encre
    const usure = fbm(x * .03, y * .05, 3, 882);
    if (Math.abs(y - 399) < 2 && (x % 60) < 34) return C.g7;      // le trait du milieu
    if (x > 520 && x < 610 && ((x - 520) % 18) < 10) return C.g7;  // le passage piéton
    return GRIS.tramer(110 + usure * 30, 110 + usure * 30, 106 + usure * 30, x, y, 1.6);
  });
  remplir(t, 0, 335, W, 339, () => C.g3);            // l'ombre sous la bordure
  // la plaque d'égout, ronde, avec sa grille
  forme(t, 250, 410, 300, 428, (x, y) => (Math.hypot((x - 275) / 25, (y - 419) / 9) < 1 ? (((x >> 2) & 1) ? C.g2 : C.g3) : 0), C.g0);
  // le trottoir devant les façades
  remplir(t, 0, SOL, W, SOL + 18, (x, y) => (y < SOL + 2 || y > SOL + 15 ? C.g1 : ((x % 40) < 2 ? C.g2 : C.g5)));
}
let FOND = null;
function peindreFond() {
  const t = new Toile(W, H);
  peindreCiel(t);
  peindreSol(t);
  FOND = t;
}
// ---- tout bouge : le cartoon respire ---------------------------------------------------
function maison(t, [x0, w, h, type, enseigne], temps, i) {
  const s = Math.sin(temps * 4 + i * 1.3);             // le rebond au tempo
  const hh = Math.round(h * (1 + s * .03)), ww = w * (1 - s * .015), dx = (w - ww) / 2;
  const top = SOL - hh, xg = x0 + dx, xd = x0 + dx + ww, cx = (xg + xd) / 2;
  // le toit selon la maison : bombé, pointu (la tour), en bulbe (la ronde), plat à corniche (les boutiques)
  const toit = (u) => type === 'tour' ? 44 - Math.abs(u - .5) * 88 : type === 'ronde' ? Math.sqrt(Math.max(0, 1 - ((u - .5) * 2) ** 2)) * 38 : type === 'boutique' ? 6 : Math.sin(u * Math.PI) * 12;
  // la cheminée (et ses ronds de fumée), derrière le toit
  if (type === 'maison') {
    const chx = Math.round(xg + ww * .72);
    forme(t, chx, top - 30, chx + 16, top + 10, (x, y) => (y < top - 24 ? C.g1 : C.g3), C.g0);
    for (let k = 0; k < 3; k++) { const f = (temps * .5 + k / 3 + i * .2) % 1, rx = chx + 8 + f * 26, ry = top - 34 - f * 50, r = 3 + f * 8; forme(t, rx - r, ry - r, rx + r, ry + r, (x, y) => (Math.hypot(x - rx, y - ry) < r ? C.g6 : 0), C.g2); }
  }
  forme(t, xg, top - 40, xd, SOL, (x, y) => {
    const u = (x - xg) / ww, haut = top + 26 - toit(u);
    if (y < haut - 18) return 0;
    if (y < haut) return type === 'tour' ? (((x + y) >> 2) & 1 ? C.g2 : C.g1) : type === 'ronde' ? (u < .35 ? C.g3 : C.g2) : ((x >> 3) & 1 ? C.g2 : C.g1);
    if (type === 'boutique' && y > SOL - 62) return u < .06 || u > .94 ? C.g4 : C.g6;
    if ((y - top) % 18 === 0) return C.g5;
    return u < .06 || u > .94 ? C.g4 : C.g7;
  }, C.g0);
  if (type === 'tour') {
    // l'horloge : les aiguilles tournent beaucoup trop vite
    const hy = top + 48;
    forme(t, cx - 16, hy - 16, cx + 16, hy + 16, (x, y) => (Math.hypot(x - cx, y - hy) < 15 ? C.w : 0), C.g0);
    t.ligne(cx, hy, cx + Math.cos(temps * 3) * 11, hy + Math.sin(temps * 3) * 11, C.g0);
    t.ligne(cx, hy, cx + Math.cos(temps * .5) * 7, hy + Math.sin(temps * .5) * 7, C.g0);
    for (let e = 0; e < 3; e++) { const fy = top + 84 + e * 34; t.rect(cx - 9, fy, 18, 22, C.g0); t.rect(cx - 7, fy + 2, 14, 18, hacher(i, e, 841) > .4 ? C.g6 : C.g1); }
    return;
  }
  if (type === 'boutique') {
    // la vitrine, le store rayé à festons qui ondule, l'enseigne
    t.rect(xg + 10, SOL - 56, ww - 46, 40, C.g0); t.rect(xg + 12, SOL - 54, ww - 50, 36, C.g5);
    for (let k = 0; k < 4; k++) t.rect(xg + 18 + k * 14, SOL - 30 - (k & 1) * 6, 10, 10, C.g3);
    t.ligne(xg + 14, SOL - 52, xg + 30, SOL - 36, C.w);
    const sy = SOL - 74;
    for (let x = Math.round(xg) - 4; x < xd + 4; x++) { const k = Math.floor((x - xg) / 12) & 1, o = Math.round(Math.sin(temps * 5 + x * .1) * 1.5); t.vl(x, sy + o, sy + 12 + o + (((x - xg) % 12) < 6 ? 3 : 0), k ? C.g1 : C.g7); }
    forme(t, xg + 12, top + 10, xd - 12, top + 34, () => C.g1, C.g0);
    texte(t, enseigne, Math.round(cx - enseigne.length * 6), top + 16, C.w, 3);
    const px = Math.round(xd - 34);
    forme(t, px, SOL - 44, px + 22, SOL - 1, (x, y) => (Math.hypot(x - px - 11, y - (SOL - 32)) < 11 || y > SOL - 32 ? C.g1 : 0), C.g0);
    return;
  }
  // les fenêtres, deux par étage, avec des rideaux qui ondulent (et des jardinières)
  for (let e = 0; e < 3; e++) for (let k = 0; k < 2; k++) {
    const fx = Math.round(xg + ww * (.2 + k * .42)), fy = top + 40 + e * 40;
    if (fy > SOL - 44) continue;
    t.rect(fx - 2, fy - 2, 24, 28, C.g0); t.rect(fx, fy, 20, 24, C.g1);
    const allume = hacher(i, e * 2 + k, 841) > .5;
    if (allume) t.rect(fx, fy, 20, 24, C.g6);
    for (let r = 0; r < 24; r++) { const o = Math.round(Math.sin(temps * 3 + r * .3 + i) * 2); t.rect(fx, fy + r, 5 + o, 1, C.g3); t.rect(fx + 15 - o, fy + r, 5 + o, 1, C.g3); }
    if (e === 1) { t.rect(fx - 3, fy + 25, 26, 5, C.g2); for (let f = 0; f < 4; f++) { const fl = Math.round(Math.sin(temps * 6 + f + i) * 1); t.rect(fx + f * 6, fy + 20 + fl, 4, 4, C.g0); t.rect(fx + f * 6 + 1, fy + 21 + fl, 2, 2, C.w); } }
  }
  if (type === 'ronde') {
    // la girouette au sommet du bulbe (un petit coq qui tourne)
    t.rect(Math.round(cx) - 1, top - 34, 3, 24, C.g0);
    const g = Math.round(Math.cos(temps * 2) * 8);
    forme(t, cx - Math.abs(g) - 1, top - 40, cx + Math.abs(g) + 1, top - 32, () => C.g0, 0);
  }
  // la porte
  const px = Math.round(cx - 12);
  forme(t, px, SOL - 40, px + 24, SOL - 1, (x, y) => (Math.hypot(x - px - 12, y - (SOL - 28)) < 12 || y > SOL - 28 ? C.g1 : 0), C.g0);
  t.rect(px + 17, SOL - 20, 3, 3, C.g6);
}
// le dirigeable : un gros cigare gris qui respire, sa nacelle, son hélice
function dirigeable(t, temps) {
  const x = ((temps * 8) % (W + 260)) - 130, y = 132 + Math.sin(temps * .8) * 3, s = 1 + Math.sin(temps * 3) * .03;
  forme(t, x - 48 * s, y - 15, x + 48 * s, y + 15, (a, b) => {
    const d = Math.hypot((a - x) / (48 * s), (b - y) / 15);
    return d < 1 ? (b > y + 6 ? C.g4 : Math.abs(a - x) % 16 < 2 ? C.g5 : C.g6) : 0;
  }, C.g0);
  forme(t, x - 44 * s, y - 14, x - 34 * s, y + 14, (a, b) => (Math.abs(b - y) < 13 - (a - x + 44 * s) * .3 ? C.g3 : 0), C.g0);
  t.rect(Math.round(x - 10), Math.round(y + 16), 20, 6, C.g1); t.rect(Math.round(x - 8), Math.round(y + 17), 3, 2, C.w); t.rect(Math.round(x + 1), Math.round(y + 17), 3, 2, C.w);
  const h = Math.round(Math.cos(temps * 20) * 6); t.rect(Math.round(x - 52 * s) - 2, Math.round(y) - Math.abs(h), 2, Math.abs(h) * 2 + 1, C.g0);
}
// des oiseaux en « m » qui battent des ailes
function oiseaux(t, temps) {
  for (let i = 0; i < 4; i++) {
    const x = ((temps * (22 + i * 5) + i * 230) % (W + 60)) - 30, y = 30 + i * 14 + Math.sin(temps * 1.3 + i) * 6, a = Math.sin(temps * 9 + i * 2) > 0 ? -3 : 1;
    t.ligne(x - 6, y + a, x - 3, y - 1, C.g0); t.ligne(x - 3, y - 1, x, y + 1, C.g0); t.ligne(x, y + 1, x + 3, y - 1, C.g0); t.ligne(x + 3, y - 1, x + 6, y + a, C.g0);
  }
}
// un chat passe la tête à une fenêtre éteinte, puis se cache
function chat(t, temps) {
  const q = temps % 9;
  if (q > 3) return;
  const sort = Math.round(Math.min(1, q / .4, (3 - q) / .4) * 10);
  const [x0, w, h] = MAISONS[0], s = Math.sin(temps * 4), hh = Math.round(h * (1 + s * .03)), ww = w * (1 - s * .015);
  const fx = Math.round(x0 + (w - ww) / 2 + ww * .2), fy = SOL - hh + 40 + 24;
  const y = fy - sort;
  forme(t, fx + 3, y, fx + 17, fy - 1, (a, b) => (b < fy ? C.g0 : 0), 0);
  t.rect(fx + 3, y - 3, 3, 3, C.g0); t.rect(fx + 14, y - 3, 3, 3, C.g0);
  if (sort > 6) { t.rect(fx + 6, y + 3, 3, 3, C.w); t.rect(fx + 11, y + 3, 3, 3, C.w); t.pt(fx + 7 + (Math.floor(temps * 2) & 1), y + 4, C.g0); t.pt(fx + 12 + (Math.floor(temps * 2) & 1), y + 4, C.g0); }
}
function soleil(t, temps) {
  const cx = 90, cy = 60, r = 34 + Math.sin(temps * 4) * 2;
  for (let k = 0; k < 12; k++) {
    const a = k / 12 * 6.283 + temps * .4, l = (k & 1) ? 20 : 14;
    t.ligne(cx + Math.cos(a) * (r + 4), cy + Math.sin(a) * (r + 4), cx + Math.cos(a) * (r + l), cy + Math.sin(a) * (r + l), C.g0);
  }
  forme(t, cx - r, cy - r, cx + r, cy + r, (x, y) => (Math.hypot(x - cx, y - cy) < r ? C.w : 0), C.g0);
  // le visage : des yeux en « tarte coupée », un sourire trop grand
  for (const ex of [-12, 10]) { forme(t, cx + ex - 5, cy - 14, cx + ex + 5, cy + 2, (x, y) => (Math.hypot((x - cx - ex) / 5, (y - cy + 6) / 8) < 1 ? C.g0 : 0), 0); t.rect(cx + ex - 1, cy - 10, 3, 3, C.w); }
  for (let a = .2; a < 2.94; a += .04) t.rect(Math.round(cx + Math.cos(a) * 20), Math.round(cy + 6 + Math.sin(a) * 12), 2, 2, C.g0);
}
function nuage(t, cx, cy, temps, i) {
  const s = 1 + Math.sin(temps * 3 + i) * .05;
  forme(t, cx - 40 * s, cy - 18, cx + 40 * s, cy + 14, (x, y) => {
    const d = Math.min(Math.hypot((x - cx + 18) / 22, (y - cy) / 14), Math.hypot((x - cx) / 24, (y - cy + 6) / 16), Math.hypot((x - cx - 20) / 20, (y - cy) / 13));
    return d < 1 ? (y > cy + 6 ? C.g6 : C.w) : 0;
  }, C.g0);
}
function cinema(t, temps) {
  // la façade du cinéma, ses colonnes, la marquise à ampoules, les portes ouvertes
  forme(t, 724, 30, 960, SOL, (x, y) => (y < 50 ? C.g3 : x < 744 || x > 940 ? C.g2 : ((x - 744) % 40 < 4 ? C.g4 : C.g5)), C.g0);
  forme(t, 738, 96, 960, 150, () => C.g1, C.g0);
  const k0 = Math.floor(temps * 8);
  for (let x = 742, i = 0; x < 958; x += 8, i++) { t.rect(x, 98, 3, 3, (i + k0) % 3 ? C.g4 : C.w); t.rect(x, 145, 3, 3, (i + k0 + 1) % 3 ? C.g4 : C.w); }
  texte(t, 'CINEMA', 772, 108, C.w, 5, C.g0);
  // les deux affiches, de chaque côté des portes
  for (const ax of [748, 908]) { forme(t, ax, 160, ax + 30, 212, () => C.g6, C.g0); t.rect(ax + 6, 172, 18, 18, C.g1); t.rect(ax + 10, 176, 4, 4, C.w); t.rect(ax + 17, 176, 4, 4, C.w); texte(t, 'BIENTOT', ax + 2, 200, C.g1, 1); }
  // les portes ouvertes : du noir, et le faisceau du projecteur qui sort
  forme(t, 800, 158, 890, SOL, () => C.g0, C.g0);
  for (let y = 162; y < SOL; y++) for (let x = 804; x < 886; x++) if (hacher(x, Math.floor(temps * 10) + y, 842) > .985) t.pt(x, y, C.g5);
}
function reverbere(t, x, y, temps, i) {
  const pen = Math.sin(temps * 2 + i) * 10;
  for (let k = 0; k < 90; k++) { const p = k / 90, xx = x + pen * p * p; t.rect(Math.round(xx) - 2, y - k, 5, 1, k % 20 < 2 ? C.g3 : C.g1); }
  const tx = x + pen;
  forme(t, tx - 10, y - 104, tx + 10, y - 88, (a, b) => (b < y - 100 ? C.g1 : C.w), C.g0);
  halo(t, tx, y - 96, 30, C.w, .18);
  ombreSol(t, x, y + 2, 18, 5, .6);
}
function arbre(t, x, y, temps, i) {
  const s = Math.sin(temps * 4 + i) * 3;
  for (let k = 0; k < 50; k++) t.rect(Math.round(x - 3 + Math.sin(k * .1 + temps * 4 + i) * 2 * k / 50), y - k, 7, 1, C.g1);
  forme(t, x - 26 - s, y - 92, x + 26 + s, y - 44, (a, b) => (Math.min(Math.hypot((a - x + 12) / 16, (b - y + 64) / 16), Math.hypot((a - x - 12) / 16, (b - y + 66) / 16), Math.hypot((a - x) / 18, (b - y + 80) / 13)) < 1 ? (b > y - 58 ? C.g3 : C.g4) : 0), C.g0);
  t.rect(x - 8, y - 72, 3, 4, C.g0); t.rect(x + 5, y - 72, 3, 4, C.g0);
  for (let a = .4; a < 2.7; a += .25) t.pt(Math.round(x + Math.cos(a) * 6), Math.round(y - 64 + Math.sin(a) * 3), C.g0);
  forme(t, x - 14, y - 6, x + 14, y + 8, (a, b) => (b < y - 2 ? C.g2 : C.g5), C.g0);
  ombreSol(t, x, y + 9, 22, 5, .6);
}
function banc(t, x, y) {
  forme(t, x, y - 26, x + 70, y - 18, () => C.g5, C.g0); forme(t, x, y - 14, x + 70, y - 8, () => C.g6, C.g0);
  for (const k of [6, 60]) t.rect(x + k, y - 8, 4, 10, C.g1);
  ombreSol(t, x + 35, y + 3, 40, 5, .5);
}
function boite(t, x, y, temps) {
  const s = Math.round(Math.sin(temps * 5) * 2);
  forme(t, x - 14, y - 46 - s, x + 14, y, (a, b) => (b < y - 34 - s ? C.g2 : a > x + 8 ? C.g3 : C.g4), C.g0);
  t.rect(x - 8, y - 32 - s, 16, 3, C.g0);
  ombreSol(t, x, y + 2, 18, 5, .6);
}
function hydrant(t, x, y, temps) {
  const s = Math.sin(temps * 6) * 2;
  forme(t, x - 14, y - 30 - s, x + 14, y, (a, b) => (b < y - 22 - s ? C.g1 : C.g6), C.g0);
  t.rect(x - 7, y - 18 - s, 3, 4, C.g0); t.rect(x + 4, y - 18 - s, 3, 4, C.g0);   // ses yeux
  for (let a = .3; a < 2.8; a += .2) t.pt(Math.round(x + Math.cos(a) * 6), Math.round(y - 10 - s + Math.sin(a) * 3), C.g0);
  ombreSol(t, x, y + 2, 18, 5, .6);
}
export function creer() {
  if (!FOND) peindreFond();
  const t = new Toile(W, H);
  function image(temps) {
    t.copier(FOND);
    soleil(t, temps);
    oiseaux(t, temps);
    dirigeable(t, temps);
    nuage(t, 300, 50, temps, 0); nuage(t, 560, 78, temps, 1);
    MAISONS.forEach((m, i) => maison(t, m, temps, i));
    chat(t, temps);
    // la flaque miroite
    { const q = (temps * .5) % 1, x = Math.round(530 + q * 60); t.hl(x - 4, x + 4, 526, C.w); t.hl(x - 2, x + 2, 527, C.g6); }
    cinema(t, temps);
    // l'ombre des façades, en aplat noir franc, sur le trottoir
    for (let y = SOL; y < SOL + 22; y++) for (let x = 0; x < 724; x++) if ((x + y) % 3 === 0) t.pt(x, y, C.g1);
    reverbere(t, 622, 348, temps, 0); reverbere(t, 140, 300, temps, 1);
    hydrant(t, 317, 468, temps);
    arbre(t, 60, 330, temps, 0); arbre(t, 470, 326, temps, 2); arbre(t, 880, 560, temps, 4);
    banc(t, 380, 330); boite(t, 230, 588, temps);
    void fbm; void PAL;
    return t;
  }
  return { image };
}
void H;
