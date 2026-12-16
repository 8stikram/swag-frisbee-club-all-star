// ---------------------------------------------------------------------------
// ECOPOINT ANTARCTICA — chapitre 4 « Le Projet Alphonse », salle 3.
// Une base de recherche polaire, vue du dehors, à moitié ensevelie sous la
// neige, en plein blizzard. Murs de tôle blanche, grands hublots ronds
// allumés, gyrophares orange qui tournent, un drone de livraison écrasé dans
// la neige avec son colis éventré, et la porte scellée du labo (la sortie),
// verrouillée, son clavier qui clignote rouge.
//
// LUMIÈRE (déclarée d'abord) :
//  - le jour blanc du blizzard : une lumière diffuse, CYAN pâle, qui vient
//    d'en haut et de partout ; pas d'ombre franche, juste le dessous des
//    choses plus sombre et la neige qui renvoie tout ;
//  - les trois hublots : l'intérieur du labo, CYAN franc, qui découpe trois
//    ronds sur la neige amoncelée devant ;
//  - deux gyrophares ORANGE sur le toit, qui tournent : leurs faisceaux
//    balaient le mur et la neige ;
//  - la porte : un voyant ROUGE au-dessus (verrouillé), le clavier rouge ;
//  - le drone écrasé : des étincelles blanc-bleu et une fumée noire.
//
// MATIÈRES : tôle laquée blanche à nervures, joints de caoutchouc noir,
// verre épais des hublots givré sur les bords, acier de la porte blindée à
// chevrons jaunes et noirs, neige poudreuse, congères, glace bleue des
// stalactites, plastique blanc et orange du drone, carton du colis.
//
// Plan : ciel et falaises de glace 0-110 à gauche, façade de la base de
// x 150 à 960 (toit y 40-58, hublots à y 128, congères 190-250), mât radio à
// x 70, porte du labo 760-880 × 108-250, clavier 894-916, drone écrasé au
// sol 120-320 × 372-456, sol de neige où l'on se bat 250-600.
// SORTIE : la porte du labo ; SORTIE [760, 206, 880, 242] en centre de perso
// (convention des chapitres), BORNES en pieds.
// ---------------------------------------------------------------------------
import { Toile, Palette, fbm, hacher, lisse, bayer, balayerDisque, balayerEllipse, balayerPoly, glyphes3x5 } from '../../render/pixelart.js';

export const BORNES = [50, 254, 910, 588];
export const SORTIE = [760, 206, 880, 242];
export const OBSTACLES = [[150, 388, 300, 446]];   // le drone écrasé

const W = 960, H = 600;
const SOL = 250;
const YH = -300;

const PAL = new Palette({
  k: '#05070c',
  // Blizzard, neige
  i0: '#1a2430', i1: '#26364a', i2: '#3a4e66', i3: '#566e88', i4: '#7891aa', i5: '#a0b6ca', i6: '#cbdae6', i7: '#eef5fa',
  // Tôle blanche, acier
  m0: '#121820', m1: '#1f2934', m2: '#313e4b', m3: '#475764', m4: '#64767f', m5: '#8d9ea6', m6: '#bccad0', m7: '#e2eaee',
  // Cyan des hublots
  c1: '#0a3a4a', c2: '#147a8c', c3: '#36c4d6', c4: '#a6f2fa',
  // Orange des gyrophares et du drone
  o1: '#5a2006', o2: '#b4500e', o3: '#f08a1e', o4: '#ffc46a',
  // Rouge
  r1: '#5a0c10', r2: '#b01c20', r3: '#ff4a3a', r4: '#ffb0a0',
  // Jaune des chevrons
  y1: '#5a4610', y2: '#e0b820',
  // Carton
  b1: '#3e2814', b2: '#6e4c2a', b3: '#a07646', b4: '#cca470',
  w: '#ffffff'
});
const C = PAL.c;
const CIEL = PAL.sous(['i0', 'i1', 'i2', 'i3', 'i4', 'i5', 'i6', 'i7']);
const NEIGE = PAL.sous(['i2', 'i3', 'i4', 'i5', 'i6', 'i7', 'w']);
const TOLE = PAL.sous(['k', 'm0', 'm1', 'm2', 'm3', 'm4', 'm5', 'm6', 'm7']);
const CYAN = PAL.sous(['k', 'c1', 'c2', 'c3', 'c4', 'i7']);
const CARTON = PAL.sous(['k', 'b1', 'b2', 'b3', 'b4']);

// ---------------------------------------------------------------------------
// Outils
// ---------------------------------------------------------------------------
function texte(t, s, x, y, c, ech = 1, ombre = 0) {
  if (ombre) glyphes3x5(s, (gx, gy) => t.rect(x + gx * ech + 1, y + gy * ech + 1, ech, ech, ombre));
  return glyphes3x5(s, (gx, gy) => t.rect(x + gx * ech, y + gy * ech, ech, ech, c)) * ech;
}
const largeurTexte = (s, ech = 1) => glyphes3x5(s, () => {}) * ech;
function solXZ(x, y) { const D = y - YH; return [(x - 480) * 852 / D, 51000 / D]; }
function halo(t, cx, cy, r, cible, k, ey = 1) {
  for (let y = Math.max(0, Math.floor(cy - r / ey)); y < Math.min(H, cy + r / ey); y++) for (let x = Math.max(0, Math.floor(cx - r)); x <= Math.min(W - 1, cx + r); x++) {
    const d = Math.hypot(x - cx, (y - cy) * ey) / r;
    if (d < 1) t.teinte(x, y, PAL, cible, k * (1 - d) * (1 - d));
  }
}
function forme(t, x0, y0, x1, y1, f, bord = C.k) {
  x0 = Math.floor(x0); y0 = Math.floor(y0); x1 = Math.ceil(x1); y1 = Math.ceil(y1);
  const l = x1 - x0 + 1, h = y1 - y0 + 1, m = new Uint32Array(l * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < l; x++) m[y * l + x] = f(x0 + x, y0 + y) || 0;
  const v = (x, y) => x >= 0 && y >= 0 && x < l && y < h && m[y * l + x];
  for (let y = -1; y <= h; y++) for (let x = -1; x <= l; x++) {
    const c = v(x, y);
    if (c) t.pt(x0 + x, y0 + y, c);
    else if (bord && (v(x - 1, y) || v(x + 1, y) || v(x, y - 1) || v(x, y + 1))) t.pt(x0 + x, y0 + y, bord);
  }
}

const HUBLOTS = [{ x: 300, y: 128 }, { x: 448, y: 128 }, { x: 596, y: 128 }];
const GYRO = [{ x: 252, y: 30 }, { x: 716, y: 30 }];
const PORTE = { x0: 760, x1: 880, y0: 108, y1: SOL };
const FACADE = { x0: 150, y0: 52 };
function lumC(x, y) { let k = 0; for (const Hb of HUBLOTS) k += Math.exp(-(((x - Hb.x) / 70) ** 2 + ((y - Hb.y - 20) / 70) ** 2)); return k; }
// profil des congères contre la façade
const congere = x => 196 + Math.sin(x * .021) * 14 + Math.sin(x * .05 + 1) * 6 + (fbm(x * .03, 1, 2, 9) - .5) * 16 + lisse(700, 760, x) * 30 - lisse(880, 900, x) * 30 + (x > 760 && x < 880 ? 20 : 0);

// ---------------------------------------------------------------------------
// Le ciel du blizzard, les falaises de glace au loin, le mât radio
// ---------------------------------------------------------------------------
function peindreCiel(t) {
  for (let y = 0; y < SOL; y++) for (let x = 0; x < W; x++) {
    const n = fbm(x * .006 + y * .01, y * .02, 4, 11);
    // des voiles de neige en bandes obliques
    const voile = fbm(x * .01 - y * .02, y * .004 + x * .002, 3, 12);
    let v = 120 + (y / SOL) * 50 + (n - .5) * 50 + (voile > .55 ? 30 : 0);
    t.px[y * W + x] = CIEL.tramer(v * .72, v * .84, v * 1.0, x, y, 1.6);
  }
  // falaises de glace au loin (bleues, à moitié effacées par la neige)
  for (let x = 0; x < 400; x++) {
    const top = Math.round(92 - Math.max(0, 1 - Math.abs(x - 90) / 120) * 34 + (fbm(x * .05, 2, 3, 13) - .5) * 18);
    for (let y = top; y < SOL; y++) {
      const strie = Math.abs(fbm(x * .08, y * .01, 2, 14) - .5) < .04;
      let v = 150 + (fbm(x * .04, y * .04, 2, 15) - .5) * 30 - (strie ? 30 : 0) + (y === top ? 50 : 0);
      t.px[y * W + x] = CIEL.tramer(v * .66, v * .84, v * 1.08, x, y, 2);
    }
  }
  // le mât radio en treillis, haubans
  const mx = 70;
  for (let y = 24; y < SOL; y++) {
    const d = 3 + Math.round((y - 24) * .04);
    t.pt(mx - d, y, C.m2); t.pt(mx + d, y, C.m2);
    if ((y - 24) % 10 === 0) t.hl(mx - d, mx + d, y, C.m3);
    if ((y - 24) % 10 < 10) { const k = (y - 24) % 10; t.pt(mx - d + Math.round(k * d / 5), y, C.m3); }
  }
  for (const [ax, ay] of [[10, SOL - 6], [136, SOL - 6]]) t.ligne(mx, 40, ax, ay, C.i3);
  t.rect(mx - 6, 32, 13, 4, C.m3); t.hl(mx - 6, mx + 6, 32, C.m5);
}

// ---------------------------------------------------------------------------
// La façade : tôle blanche à nervures, toit enneigé, stalactites, hublots,
// lettrage ECOPOINT et emblème (inventé : un flocon dans un hexagone)
// ---------------------------------------------------------------------------
function peindreFacade(t) {
  const { x0, y0 } = FACADE;
  for (let y = y0; y < SOL; y++) for (let x = x0; x < W; x++) {
    const pw = 74, jx = (x - x0) % pw;
    let v = 150 + (fbm(x * .03, y * .05, 3, 21) - .5) * 20 - (y - y0) * .12;
    if (jx === 0) v = 70; else if (jx === 1) v = 210;
    if ((y - y0) % 48 === 0) v = 90; else if ((y - y0) % 48 === 1) v = 200;
    if (jx === 5 && (y - y0) % 12 === 6) v = 220;                  // rivets
    if (x < x0 + 8) v *= .7;                                       // le coin du bâtiment
    // givre et coulures de rouille sous les rivets
    if (fbm(x * .05, y * .02, 3, 22) > .7) v += 18;                // givre
    if (y < y0 + 14) v -= (14 - (y - y0)) * 4;                     // ombre sous la corniche
    if ((x - x0) % pw > 30 && (x - x0) % pw < 33 && hacher(Math.floor((x - x0) / pw), Math.floor(y / 48), 27) < .3) v -= 30;   // coulure
    v *= 1 + lumC(x, y) * .15;
    t.px[y * W + x] = TOLE.tramer(v * .86, v * .94, v * 1.04, x, y, 2);
  }
  t.vl(x0, y0, SOL, C.m1); t.vl(x0 + 1, y0, SOL, C.m6);
  // la corniche du toit et la neige posée dessus
  for (let y = y0 - 8; y < y0 + 4; y++) for (let x = x0 - 6; x < W; x++) t.pt(x, y, y === y0 - 8 ? C.m6 : y > y0 + 1 ? C.m1 : C.m3);
  for (let x = x0 - 8; x < W; x++) {
    const h = 6 + Math.round(fbm(x * .04, 3, 3, 23) * 12);
    for (let k = 0; k < h; k++) t.pt(x, y0 - 8 - k, k === h - 1 ? C.w : k > h - 4 ? C.i7 : C.i6);
    t.pt(x, y0 - 8, C.i4);
  }
  // stalactites de glace
  for (let i = 0; i < 40; i++) {
    const x = x0 + 4 + Math.floor(hacher(i, 0, 24) * (W - x0 - 8)), L = 4 + Math.floor(hacher(i, 1, 24) * 16);
    for (let k = 0; k < L; k++) { const w = Math.max(0, Math.round((1 - k / L) * 2)); for (let d = -w; d <= w; d++) t.pt(x + d, y0 + 4 + k, d < 0 ? C.i7 : d > 0 ? C.i4 : C.c4); }
  }
  // les hublots : couronne épaisse, verre givré sur les bords, l'intérieur
  for (const Hb of HUBLOTS) {
    balayerDisque(Hb.x, Hb.y, 40, (y, a, b) => {
      for (let x = a; x <= b; x++) {
        const d = Math.hypot(x - Hb.x, y - Hb.y);
        let c;
        if (d > 32) { const v = 150 - (x - Hb.x + y - Hb.y) * 1.4 + (d > 38 ? -60 : 0); c = TOLE.tramer(v * .86, v * .94, v * 1.04, x, y, 2); if (d > 39) c = C.m1; }
        else {
          // l'intérieur : étagères, un écran, des silhouettes de paillasses
          const u = (x - Hb.x) / 32, v = (y - Hb.y) / 32;
          let l = 120 + v * 50 + (fbm(x * .1, y * .1, 2, 25) - .5) * 30;
          if (v > .35) l = 70;                                            // paillasse
          if (Math.abs(v + .3) < .04 || Math.abs(v + .05) < .04) l = 60;  // étagères
          if (v < -.32 && v > -.6 && Math.abs(u + .2) < .5 && (Math.floor((x - Hb.x) / 5) & 1)) l = 170;   // bocaux
          c = CYAN.tramer(l * .4, l * .9, l * 1.05, x, y, 2);
          if (d > 27 && fbm(x * .2, y * .2, 2, 26) > .5) c = d > 30 ? C.w : C.i7;   // givre
          if (Math.abs(Math.hypot(u + .1, v + .1) - .62) < .05 && u < -.2 && v < -.15) c = C.c4;   // reflet
        }
        t.pt(x, y, c);
      }
    });
    for (let a = 0; a < 12; a++) { const an = a * Math.PI / 6; t.pt(Math.round(Hb.x + Math.cos(an) * 36), Math.round(Hb.y + Math.sin(an) * 36), C.m7); }
  }
  // grilles de ventilation entre les hublots
  for (const vx of [374, 522]) {
    t.rect(vx - 14, 112, 28, 26, C.k); t.rect(vx - 13, 113, 26, 24, C.m2);
    for (let k = 0; k < 6; k++) { t.hl(vx - 12, vx + 11, 115 + k * 4, C.m5); t.hl(vx - 12, vx + 11, 116 + k * 4, C.m0); }
    t.hl(vx - 13, vx + 12, 113, C.m6);
  }
  // l'emblème : hexagone, flocon à six branches, et le lettrage
  const ex = 700, ey = 112;
  const hexa = [];
  for (let k = 0; k < 6; k++) { const an = k * Math.PI / 3 + Math.PI / 6; hexa.push([ex + Math.cos(an) * 26, ey + Math.sin(an) * 26]); }
  balayerPoly(hexa, (y, a, b) => { for (let x = a; x <= b; x++) t.pt(x, y, C.c2); });
  for (let k = 0; k < 6; k++) t.ligne(hexa[k][0], hexa[k][1], hexa[(k + 1) % 6][0], hexa[(k + 1) % 6][1], C.m7);
  for (let k = 0; k < 6; k++) {
    const an = k * Math.PI / 3 - Math.PI / 2, cx = Math.cos(an), sy = Math.sin(an);
    t.ligne(ex, ey, ex + cx * 18, ey + sy * 18, C.w);
    for (const s of [8, 13]) { const bx = ex + cx * s, by = ey + sy * s; t.ligne(bx, by, bx + Math.cos(an + .8) * 5, by + Math.sin(an + .8) * 5, C.w); t.ligne(bx, by, bx + Math.cos(an - .8) * 5, by + Math.sin(an - .8) * 5, C.w); }
  }
  balayerDisque(ex, ey, 3, (y, a, b) => { for (let x = a; x <= b; x++) t.pt(x, y, C.c4); });
  texte(t, 'ECOPOINT', 240, 70, C.m3, 3);
  texte(t, 'ECOPOINT', 239, 69, C.o2, 3);
  texte(t, 'ANTARCTICA', 650, 150, C.m3, 1);
  texte(t, 'STATION 04', 650, 158, C.m3, 1);
}

// ---------------------------------------------------------------------------
// La porte du labo : blindée, coulissante, cadre à chevrons, voyant rouge,
// clavier ; un panneau LABO - ACCÈS RESTREINT.
// ---------------------------------------------------------------------------
function peindrePorte(t) {
  const P = PORTE;
  // cadre à chevrons
  for (let y = P.y0 - 14; y < SOL; y++) for (let x = P.x0 - 14; x < P.x1 + 14; x++) {
    if (x >= P.x0 && x < P.x1 && y >= P.y0) continue;
    const e = y < P.y0 ? Math.min(y - P.y0 + 14, P.y0 - 1 - y) : x < P.x0 ? Math.min(x - P.x0 + 14, P.x0 - 1 - x) : Math.min(x - P.x1, P.x1 + 13 - x);
    let c = ((x - y + 400) >> 3) & 1 ? C.y2 : C.k;
    if (e === 0) c = C.k; else if (e === 1) c = C.m5;
    t.pt(x, y, c);
  }
  // les deux battants
  for (let y = P.y0; y < SOL; y++) for (let x = P.x0; x < P.x1; x++) {
    const gauche = x < 820, u = gauche ? (x - P.x0) / 60 : (P.x1 - 1 - x) / 60;
    let v = 110 + u * 30 + ((y - P.y0) % 32 === 0 ? -50 : (y - P.y0) % 32 === 1 ? 40 : 0);
    if (x === 819 || x === 820) v = 30;
    if (x === 818 || x === 821) v = 170;
    if (fbm(x * .06, y * .03, 2, 31) > .7) v -= 20;
    t.pt(x, y, TOLE.tramer(v * .86, v * .94, v * 1.04, x, y, 2));
  }
  // hublot de la porte, sombre, et barre de verrouillage
  for (const hx of [796, 844]) balayerDisque(hx, 150, 9, (y, a, b) => { for (let x = a; x <= b; x++) { const d = Math.hypot(x - hx, y - 150); t.pt(x, y, d > 7.5 ? C.m6 : d > 6 ? C.m2 : (x - hx + y - 150 < -4 ? C.c2 : C.c1)); } });
  t.rect(800, 196, 40, 8, C.k); t.rect(801, 197, 38, 6, C.r2); t.hl(801, 838, 197, C.r3);
  texte(t, 'SCELLE', 809, 198, C.r4);
  // panneau au-dessus
  t.rect(784, 62, 72, 18, C.k); t.rect(785, 63, 70, 16, C.m6);
  texte(t, 'LABO', 805, 66, C.r2, 2);
  // le voyant rouge (allumé dans image()) et le clavier
  t.rect(814, P.y0 - 24, 12, 9, C.k); t.rect(815, P.y0 - 23, 10, 7, C.r1);
  t.rect(894, 158, 24, 36, C.k); t.rect(895, 159, 22, 34, C.m3); t.rect(897, 161, 18, 7, C.k);
  for (let j = 0; j < 4; j++) for (let i = 0; i < 3; i++) { t.rect(897 + i * 6, 170 + j * 6, 5, 5, C.m1); t.rect(897 + i * 6, 170 + j * 6, 4, 4, C.m5); }
  // la congère dégagée devant la porte, une grille au sol
  for (let y = SOL + 2; y < SOL + 40; y++) for (let x = 740 - (y - SOL); x < 900 + (y - SOL) * .3; x++) {
    if (((x >> 2) + (y >> 2)) & 1 && (y - SOL) % 6 < 2) t.pt(x, y, C.m3); else if ((x % 8) < 2) t.pt(x, y, C.m2);
  }
}

// ---------------------------------------------------------------------------
// Les congères contre le mur, le sol de neige
// ---------------------------------------------------------------------------
function peindreNeige(t) {
  // congères : elles mangent le bas de la façade
  for (let x = 0; x < W; x++) {
    const top = Math.round(congere(x));
    for (let y = top; y < SOL + 2; y++) {
      if (x >= PORTE.x0 - 14 && x < PORTE.x1 + 14 && y < PORTE.y1 - 16) continue;
      const p = (y - top) / Math.max(1, SOL + 2 - top);
      let v = 210 - p * 50 + (fbm(x * .05, y * .1, 2, 41) - .5) * 20;
      if (y - top < 2) v = 250;
      v *= 1 - lumC(x, y) * .0;
      t.px[y * W + x] = NEIGE.tramer(v * .84, v * .92, v * 1.02, x, y, 2);
    }
  }
  for (let y = SOL; y < H; y++) for (let x = 0; x < W; x++) {
    const [X, Z] = solXZ(x, y);
    let v = 200 + (fbm(X * .006, Z * .08, 3, 42) - .5) * 40 - lisse(SOL, H, y) * 40;
    // rides de vent, en longues vagues obliques
    const ride = Math.sin(X * .015 + Z * .9 + fbm(X * .006, Z * .05, 2, 43) * 6);
    if (ride > .97) v += 12; else if (ride < -.98) v -= 10;
    if (hacher(x, y, 44) < .01) v += 30;
    t.px[y * W + x] = NEIGE.tramer(v * .82, v * .9, v * 1.02, x, y, 2.2);
  }
  // ronds cyan des hublots sur la neige
  for (const Hb of HUBLOTS) { halo(t, Hb.x, 214, 70, C.c3, .3, 1.1); halo(t, Hb.x, SOL + 30, 110, C.c3, .2, 2.4); }
  halo(t, 820, SOL + 26, 120, C.r3, .14, 2.6);
  // traces de pas qui vont à la porte, et une traînée de chenillette
  for (let i = 0; i < 20; i++) {
    const p = i / 20, x = Math.round(120 + p * 680), y = Math.round(560 - p * 300 + Math.sin(p * 9) * 10) + (i & 1 ? 4 : -4);
    const s = .8 + (y - SOL) / 300;
    balayerEllipse(x, y, 2.5 * s, 1.2 * s, (yy, a, b) => { for (let xx = a; xx <= b; xx++) t.pt(xx, yy, yy > y ? C.i5 : C.i4); });
  }
}

// ---------------------------------------------------------------------------
// Le drone de livraison écrasé : corps blanc et orange planté de travers,
// un bras arraché, une hélice tordue, le colis éventré, la tranchée.
// ---------------------------------------------------------------------------
const DRONE = { x: 222, y: 412 };
function peindreDrone(t) {
  const { x: dx, y: dy } = DRONE;
  // le sillon qu'il a creusé en glissant : bord haut dans l'ombre, bord bas
  // éclairé, des mottes de neige rejetées sur les côtés
  for (let k = 0; k < 220; k++) {
    const x = dx + 50 + k, yc = dy + 14 - k * .3, w = 10 - k / 220 * 6;
    for (let j = Math.floor(-w - 3); j <= w + 3; j++) {
      const y = Math.round(yc + j), a = Math.abs(j);
      if (a <= w) t.teinte(x, y, PAL, j < 0 ? C.i2 : C.i3, j < -w * .4 ? .6 : .35);
      else if (hacher(x >> 1, j, 53) < .35) t.pt(x, y, j > 0 ? C.w : C.i7);
    }
  }
  // ombre sous lui
  balayerEllipse(dx, dy + 30, 86, 12, (y, a, b) => { for (let x = a; x <= b; x++) t.teinte(x, y, PAL, C.i2, .5); });
  // le corps : une coque ovale penchée
  const an = -.32, ca = Math.cos(an), sa = Math.sin(an);
  forme(t, dx - 72, dy - 46, dx + 72, dy + 34, (x, y) => {
    const lx = (x - dx) * ca + (y - dy) * sa, ly = -(x - dx) * sa + (y - dy) * ca;
    const d = (lx / 64) ** 2 + (ly / 24) ** 2;
    if (d > 1) return 0;
    let v = 200 - ly * 3 - lx * .6;
    const bande = Math.abs(ly - 4) < 4;
    if (bande) return v > 160 ? C.o4 : v > 110 ? C.o3 : C.o2;
    if (Math.abs(lx - 20) < 6 && ly < -4) return C.c2;              // la caméra
    if (fbm(x * .2, y * .2, 2, 51) > .7) v -= 50;                  // éraflures
    return TOLE.tramer(v * .86, v * .94, v * 1.04, x, y, 2);
  });
  // bras et hélices : deux intacts, un tordu, un arraché
  const bras = [[-58, -4, -100, -26, true], [52, -34, 92, -58, true], [-24, 18, -66, 36, false]];
  for (const [ax, ay, bx, by, entier] of bras) {
    for (let e = -2; e <= 2; e++) t.ligne(dx + ax, dy + ay + e, dx + bx, dy + by + e, e === -2 ? C.m7 : e === 2 ? C.k : e < 0 ? C.m6 : C.m4);
    // la garde ronde de l'hélice, vue de biais
    balayerEllipse(dx + bx, dy + by - 4, entier ? 22 : 14, 5, (y, a, b) => { for (let x = a; x <= b; x++) if (y <= dy + by - 8 || y >= dy + by || x <= a + 1 || x >= b - 1) t.pt(x, y, y < dy + by - 4 ? C.m6 : C.o2); });
    t.rect(dx + bx - 2, dy + by - 6, 5, 6, C.o2);
    if (!entier) { t.ligne(dx + bx - 12, dy + by - 4, dx + bx + 4, dy + by + 6, C.m6); }
  }
  // le bras arraché, planté plus loin dans la neige
  t.ligne(310, 420, 330, 392, C.m2); t.ligne(311, 420, 331, 392, C.m6); balayerEllipse(330, 390, 10, 2, (y, a, b) => { t.pt(a, y, C.m4); t.pt(b, y, C.m4); });
  // le colis éventré : carton, scotch, des boîtes de tiramisu qui dépassent
  forme(t, dx + 30, dy + 6, dx + 84, dy + 40, (x, y) => {
    const fx = x - dx - 30, fy = y - dy - 6;
    if (fy < 4 && fx > 26 && fx < 44) return 0;                    // le rabat ouvert
    let v = 120 + (fx < 20 ? 30 : 0) - fy * 1.2 + (fbm(x * .2, y * .2, 2, 52) - .5) * 20;
    if (Math.abs(fx - 27) < 3) return C.b4;                        // scotch
    return CARTON.tramer(v * 1.2, v * .9, v * .6, x, y, 2);
  });
  texte(t, 'FRAGILE', dx + 34, dy + 24, C.r2);
  for (const [px, py] of [[dx + 62, dy + 2], [dx + 74, dy + 4], [dx + 96, dy + 32]]) {
    t.rect(px, py, 10, 6, C.k); t.rect(px + 1, py + 1, 8, 2, C.b4); t.rect(px + 1, py + 3, 8, 2, C.b2);
  }
}

// ---------------------------------------------------------------------------
// Ce qui bouge
// ---------------------------------------------------------------------------
// Les gyrophares : la coupole tourne, le faisceau balaie
function gyrophares(t, temps) {
  for (let g = 0; g < GYRO.length; g++) {
    const G = GYRO[g];
    const an = temps * 4 + g * Math.PI;
    const face = Math.cos(an);                  // > 0 : le faisceau vient vers nous
    // socle et coupole
    t.rect(G.x - 8, G.y + 10, 17, 6, C.m1); t.hl(G.x - 8, G.x + 8, G.y + 10, C.m5);
    balayerDisque(G.x, G.y + 4, 7, (y, a, b) => { if (y > G.y + 9) return; for (let x = a; x <= b; x++) { const u = (x - G.x) / 7; const lit = Math.abs(u - Math.sin(an) * .7) < .35; t.pt(x, y, lit ? (face > 0 ? C.o4 : C.o3) : C.o2); } });
    // le faisceau : une tache orange qui court sur le mur, puis sur la neige
    const sx = G.x + Math.sin(an) * 320, kf = .42 * Math.max(0, .3 + face * .7);
    if (kf > .02) {
      for (let y = 56; y < 320; y++) {
        const w = 30 + (y - 56) * .25, cx = G.x + (sx - G.x) * Math.min(1, (y - 30) / 120);
        for (let x = Math.max(0, Math.floor(cx - w)); x < Math.min(W, cx + w); x++) {
          const d = Math.abs(x - cx) / w, fy = y < 230 ? 1 : 1 - (y - 230) / 100;
          t.teinte(x, y, PAL, C.o3, kf * (1 - d * d) * fy);
        }
      }
    }
    if (face > .85) halo(t, G.x, G.y + 4, 22, C.o4, .6, 1);
  }
}
// Le voyant rouge de la porte et le clavier qui clignotent
function voyants(t, temps) {
  const on = Math.sin(temps * 5) > 0;
  t.rect(815, PORTE.y0 - 23, 10, 7, on ? C.r3 : C.r1);
  if (on) { t.pt(816, PORTE.y0 - 22, C.r4); halo(t, 820, PORTE.y0 - 20, 30, C.r3, .4, 1); }
  // l'écran du clavier : « ERREUR » qui clignote
  const e = Math.floor(temps * 2) & 1;
  t.rect(897, 161, 18, 7, C.k);
  if (e) texte(t, 'ERR', 900, 162, C.r3);
  for (let j = 0; j < 4; j++) for (let i = 0; i < 3; i++) if (hacher(i + j * 3, Math.floor(temps * 3), 61) < .1) t.rect(897 + i * 6, 170 + j * 6, 4, 4, C.r3);
  // le mât radio clignote rouge
  if (Math.sin(temps * 3) > .4) { t.rect(69, 22, 3, 3, C.r3); t.pt(70, 21, C.r4); }
}
// Le drone grésille : étincelles, une hélice qui tente de repartir, fumée
function drone(t, temps) {
  const { x: dx, y: dy } = DRONE;
  // l'hélice tordue qui hoquette
  const tour = Math.floor(temps * 18) % 4;
  if (Math.sin(temps * 1.3) > .2) { const bx = dx - 100, by = dy - 30; t.hl(bx - 20 + tour * 2, bx + 20 - tour * 2, by, C.m7); }
  // étincelles au bras arraché
  const cyc = Math.floor(temps / .7), u = temps - cyc * .7;
  if (u < .3) for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (hacher(cyc, i, 62) - .5) * 2.4, v = 30 + hacher(cyc, i, 63) * 60;
    const x = Math.round(dx - 58 + Math.cos(a) * v * u), y = Math.round(dy + 30 + Math.sin(a) * v * u + 160 * u * u);
    t.pt(x, y, u < .1 ? C.w : C.c4); t.pt(x, y + 1, C.c3);
  }
  // fumée noire du moteur
  for (let i = 0; i < 9; i++) {
    const q = (temps * .25 + i / 9) % 1;
    const x = dx - 10 + q * 60 + Math.sin(temps + i * 2) * 4, y = dy - 30 - q * 120, r = 3 + q * 14;
    const k = .55 * (q < .1 ? q / .1 : 1 - q), r2 = r * r;
    for (let yy = Math.floor(y - r); yy <= y + r; yy++) for (let xx = Math.floor(x - r); xx <= x + r; xx++) {
      const d = ((xx - x) ** 2 + (yy - y) ** 2) / r2;
      if (d < 1 && !((xx + yy) & 1)) t.teinte(xx, yy, PAL, C.i1, k * (1 - d));
    }
  }
}
// Le blizzard : flocons en diagonale à trois profondeurs, et des rafales qui
// passent en voiles blancs
const FLOCONS = [];
for (let i = 0; i < 520; i++) {
  const p = hacher(i, 0, 71);
  FLOCONS.push({ x: hacher(i, 1, 71), y: hacher(i, 2, 71), v: 260 + p * 520, L: p < .45 ? 1 : p < .85 ? 3 : 5, c: p < .45 ? C.i6 : p < .85 ? C.i7 : C.w, ph: hacher(i, 3, 71) * 6.3 });
}
function blizzard(t, temps) {
  for (const F of FLOCONS) {
    const s = temps * F.v;
    const x = ((F.x * (W + 200) - s) % (W + 200) + W + 200) % (W + 200) - 100;
    const y = Math.round(((F.y * H + s * .45 + Math.sin(temps * 2 + F.ph) * 6) % H));
    for (let k = 0; k < F.L; k++) t.pt(Math.round(x + k * 2), y - k, k === 0 ? F.c : C.i6);
  }
  // rafales : bandes de poudre qui traversent l'écran de droite à gauche
  for (let r = 0; r < 3; r++) {
    const per = 4 + r * 1.7, q = ((temps / per) + r * .37) % 1;
    const xc = W + 200 - q * (W + 600), yc = 180 + r * 130;
    for (let y = yc - 30; y < yc + 30; y += 2) for (let x = Math.max(0, Math.floor(xc - 200)); x < Math.min(W, xc + 200); x += 2) {
      const d = Math.hypot((x - xc) / 200, (y - yc) / 30);
      if (d >= 1) continue;
      const n = Math.sin(x * .05 + y * .3 + temps * 3) * .5 + .5;
      t.teinte(x + ((y >> 1) & 1), y, PAL, C.i7, .35 * (1 - d) * n);
    }
  }
}

let FOND = null;
function peindreFond() {
  const t = new Toile(W, H);
  peindreCiel(t);
  peindreFacade(t);
  peindrePorte(t);
  peindreNeige(t);
  peindreDrone(t);
  // vignette froide
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const k = lisse(.62, 1.2, Math.hypot((x - 480) / 520, (y - 300) / 330)) * .5;
    if (k > .05) t.teinte(x, y, PAL, C.i1, k);
  }
  FOND = t;
}

export function creer() {
  if (!FOND) peindreFond();
  const t = new Toile(W, H);
  function image(temps) {
    t.copier(FOND);
    gyrophares(t, temps);
    voyants(t, temps);
    drone(t, temps);
    blizzard(t, temps);
    return t;
  }
  return { image };
}
