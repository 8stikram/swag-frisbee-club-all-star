// ---------------------------------------------------------------------------
// AEROPOLIS LA NUIT — LE TOIT, en pixel art HD (salle 5 : duel contre Don
// Kirkito).
//
// Un toit-terrasse au-dessus de la ville : dalles de béton sur plots, une
// bande de gravier le long du parapet, l'héliport peint au milieu (le ring du
// duel), un gros climatiseur à gauche, le pylône d'antenne à droite, des
// tuyaux en bas. Derrière le garde-corps, la ville en contrebas, le château
// d'eau du toit voisin et les lettres géantes AEROPOLIS.
//
// LA LUMIÈRE, déclarée d'abord :
//  - la lune, froide, en haut à droite : arête claire sur le flanc droit des
//    tours, du château d'eau et du pylône ;
//  - les lettres AEROPOLIS (néon cyan), juste derrière le parapet : elles
//    lavent de cyan le garde-corps et le fond du toit ;
//  - la lueur magenta de la ville, qui monte d'en bas : elle rosit l'horizon ;
//  - les balises de l'héliport (ambre) et le feu rouge de l'antenne.
// Le béton est mouillé : flaques qui reflètent les néons, arêtes des dalles
// qui luisent. Le milieu reste sombre et lisible pour le duel.
//
// LES MATIÈRES : ciel violet tramé ; tours ; bois cerclé de fer du château
// d'eau ; acier galvanisé du garde-corps et du pylône ; dalles de béton gris
// violacé tachées ; gravier ; peinture jaune usée de l'héliport ; tôle du
// climatiseur ; tuyaux peints.
//
// DEUX ÉCRANS DE LARGE (1920 × 600) : la caméra suit le héros vers la droite.
//   x 0–330      l'édicule « ACCES TOIT » (brique, porte de fer, applique
//                grillagée) : le héros sort de là ; le gros climatiseur ;
//   x 330–960    la verrière qui luit d'en dessous, les paraboles, le château
//                d'eau du toit voisin (avec le drapeau du gang), la corde à
//                linge et ses draps, le petit potager en bacs ;
//   x 960–1920   le ring du duel : l'héliport, les lettres AEROPOLIS, le
//                pylône d'antenne, la lune (l'ancien toit, tel quel).
// Les dalles n'ont plus de point de fuite (la caméra défile) : joints
// verticaux, rangs qui s'épaississent vers nous.
// LUMIÈRES EN PLUS, à gauche :
//  - l'applique de l'édicule (blanc chaud), qui grésille : un cône sur la
//    porte et une flaque claire devant ;
//  - la verrière : la lumière AMBRÉE des bureaux d'en dessous monte à travers
//    les vitres, teinte le béton autour et le bas des draps qui sèchent ;
//  - le cyan des lettres ne porte pas jusque-là : la gauche reste dans la
//    pénombre violette de la ville.
// ---------------------------------------------------------------------------
import { Toile, fbm, hacher, lisse, balayerDisque, balayerEllipse, balayerPoly, spriteDe } from '../../render/pixelart.js';
import {
  H, PAL, C, PIERRE, PAVE, METAL, BRIQUE, NEONS, JOINT, ARETE, CORPS, HORS, FLAQUE,
  calque, eteindre, halo, ombreSol, neon, texte, ciel, tours, lumiere, refletSol, flaque, ondes,
  pluie, eclaboussures, voituresVolantes, drone, pigeons, vapeur
} from './centreville.js';

// ---------------------------------------------------------------------------
// Ce dont le jeu se sert (BORNES et OBSTACLES : les PIEDS des persos ;
// ENTREE et HELI : le centre du perso, comme dans les chapitres)
// ---------------------------------------------------------------------------
export const LARGEUR = 1920;
export const BORNES = [50, 278, 1870, 588];
export const ENTREE = [140, 330];        // devant la porte de l'édicule
export const HELI = [1440, 410];         // le milieu de l'héliport (le ring du duel)
const W = LARGEUR;
const D = 960;                           // l'ancien toit, décalé d'un écran
const PARAPET = 244, SOL = 262;
const HELIPORT = { cx: 480 + D, cy: 420, rx: 124, ry: 56 };
const CLIM = { x: 38, y: 468, l: 94, h: 74 };
const PYLONE = { x: 867 + D, haut: 298, bas: 522 };
const EDICULE = { x0: 52, x1: 252, haut: 168, bas: 312, porte: [118, 162] };
const VERRIERE = { x0: 420, x1: 584, y0: 352, y1: 404 };
const CHATEAU = 520;                     // décalage du château d'eau (il était peint à x 40–230)
const LINGE = { x0: 668, x1: 908, y: 300 };
const POTAGER = { x0: 700, x1: 880, y0: 478, y1: 506 };
export const OBSTACLES = [
  [EDICULE.x0 - 4, 270, EDICULE.x1 + 4, EDICULE.bas + 4],              // l'édicule
  [VERRIERE.x0 - 4, VERRIERE.y0 - 6, VERRIERE.x1 + 4, VERRIERE.y1 + 2],  // la verrière
  [POTAGER.x0, POTAGER.y0 - 6, POTAGER.x1, POTAGER.y1 + 2],              // les bacs du potager
  [CLIM.x - 2, CLIM.y + 40, CLIM.x + CLIM.l + 2, CLIM.y + CLIM.h + 4],   // le gros climatiseur
];
const FLAQUES = [{ cx: 620 + D, cy: 420, rx: 60, ry: 12 }, { cx: 240 + D, cy: 330, rx: 56, ry: 10 }, { cx: 760 + D, cy: 540, rx: 64, ry: 13 },
  { cx: 160, cy: 400, rx: 50, ry: 10 }, { cx: 380, cy: 530, rx: 70, ry: 13 }, { cx: 330, cy: 330, rx: 40, ry: 7 }, { cx: 930, cy: 450, rx: 42, ry: 9 }];
const BALISES = [];
for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2; BALISES.push([Math.round(HELIPORT.cx + Math.cos(a) * (HELIPORT.rx + 12)), Math.round(HELIPORT.cy + Math.sin(a) * (HELIPORT.ry + 6))]); }

// ---------------------------------------------------------------------------
// Le fond : ciel, ville en contrebas, château d'eau, lettres
// ---------------------------------------------------------------------------
function chateauDEau(t0) {
  // Peint à son ancienne place, décalé de CHATEAU
  const t = { pt: (x, y, c) => t0.pt(x + CHATEAU, y, c), hl: (a, b, y, c) => t0.hl(a + CHATEAU, b + CHATEAU, y, c), rect: (x, y, l, h, c) => t0.rect(x + CHATEAU, y, l, h, c), ligne: (a, b, c, d, e) => t0.ligne(a + CHATEAU, b, c + CHATEAU, d, e) };
  // Le toit voisin sur lequel il est posé
  for (let y = 236; y < PARAPET; y++) for (let x = 40; x < 230; x++) t.pt(x, y, y === 236 ? C.v5 : x === 40 ? C.k : PIERRE.tramer(26, 22, 40, x, y, 2));
  // Pieds et croisillons
  for (const px of [96, 128, 160]) for (let y = 150; y < 236; y++) { t.pt(px - 1, y, C.k); t.pt(px, y, C.m2); t.pt(px + 1, y, px === 160 ? C.m5 : C.m3); t.pt(px + 2, y, C.k); }
  for (let k = 0; k < 3; k++) {
    const y = 160 + k * 26;
    t.ligne(97, y, 159, y + 24, C.m1); t.ligne(159, y, 97, y + 24, C.m1);
    t.hl(96, 162, y, C.m3); t.hl(96, 162, y + 1, C.k);
  }
  // La cuve : douelles de bois, cerclages de fer, arête droite à la lune
  for (let y = 100; y < 156; y++) for (let x = 84; x < 176; x++) {
    const i = x - 84, dou = i % 7 === 0;
    const rond = Math.sin(i / 92 * Math.PI);
    let v = 34 + rond * 18 + (i > 80 ? 22 : 0) + (fbm(x * .2, y * .05, 2, 60) - .5) * 12;
    const cercle = (y - 100) % 14 < 2;
    let c = cercle ? (y % 14 === 100 % 14 ? C.m5 : C.m2) : PAL.tramer(v * 1.05, v * .72, v * .62, x, y, 2);
    if (dou && !cercle) c = C.t1;
    if (x === 84 || x === 175) c = C.k;
    t.pt(x, y, c);
  }
  for (let x = 84; x < 176; x++) t.pt(x, 156, C.k);
  // Le chapeau conique
  for (let k = 0; k < 30; k++) {
    const y = 100 - k, a = 80 + k * 1.66, b = 180 - k * 1.66;
    for (let x = Math.round(a); x <= Math.round(b); x++) t.pt(x, y, x === Math.round(a) || x === Math.round(b) || k === 0 ? C.k : x > b - 6 ? C.v6 : (x + k) % 6 === 0 ? C.v2 : C.v4);
  }
  t.rect(128, 68, 4, 4, C.k); t.pt(129, 69, C.m5);
  // Échelle
  for (let y = 100; y < 236; y++) { t.pt(168, y, C.m3); t.pt(174, y, C.m3); if (y % 6 === 0) t.hl(168, 174, y, C.m4); }
}

function lettresAeropolis(t, allume) {
  // L'échafaudage derrière les lettres
  if (!allume) {
    for (let x = 300 + D; x < 662 + D; x++) { t.pt(x, 232, C.k); t.pt(x, 231, C.m3); }
    for (let x = 304 + D; x < 660 + D; x += 22) { for (let y = 192; y < 232; y++) t.pt(x, y, C.m1); t.ligne(x, 232, x + 22, 192, C.m0); }
  }
  neon(t, 'AEROPOLIS', 480 + D, 192, 4, NEONS.cyan, { allume, halo: 14, force: .5, grand: true });
}

function garde(t, M) {
  // Bordure du toit (acrotère) : chaperon de béton, face éclairée de cyan
  for (let y = PARAPET; y < SOL; y++) for (let x = 0; x < W; x++) {
    let c;
    if (y === PARAPET) c = C.k;
    else if (y === PARAPET + 1) c = C.s8;
    else if (y === PARAPET + 2) c = C.s6;
    else if (y < PARAPET + 8) { const v = 44 + (fbm(x * .1, y * .3, 2, 70) - .5) * 10; c = PIERRE.tramer(v * .9, v * .88, v * 1.12, x, y, 2); if (x % 48 === 0) c = C.s2; }
    else if (y === PARAPET + 8) c = C.k;
    else { const v = 30 + (fbm(x * .1, y * .3, 2, 71) - .5) * 10; c = PIERRE.tramer(v * .9, v * .86, v * 1.12, x, y, 2); }
    t.px[y * W + x] = c;
  }
  // Garde-corps galvanisé : main courante, lisse intermédiaire, poteaux
  for (let x = 0; x < W; x++) {
    t.pt(x, 221, C.k); t.pt(x, 222, C.m7); t.pt(x, 223, C.m5); t.pt(x, 224, C.m3); t.pt(x, 225, C.k);
    t.pt(x, 233, C.k); t.pt(x, 234, C.m5); t.pt(x, 235, C.k);
  }
  for (let x = 0; x < W; x += 40) for (let y = 222; y < PARAPET; y++) {
    t.pt(x - 1, y, C.k); t.pt(x, y, C.m6); t.pt(x + 1, y, C.m4); t.pt(x + 2, y, C.m2); t.pt(x + 3, y, C.k);
  }
}

// Les dalles sur plots, en perspective : de grandes dalles de béton, joints
// ouverts, taches, arête mouillée. Une bande de gravier au pied du parapet.
function dalles(t, M) {
  const yv = SOL - 380;
  for (let y = SOL; y < H; y++) {
    const s = (y - yv) / (H - yv);
    // Profondeur au sol (pour couper les rangs) : inverse de la perspective
    const z = 1 / s;
    const rang = Math.floor(z * 26), sRang = 26 / (rang + .5);
    for (let x = 0; x < W; x++) {
      const q = y * W + x;
      if (y < SOL + 12) {
        // Gravier
        const g = hacher(x, y, 81), g2 = hacher(x >> 1, y >> 1, 82);
        let v = 30 + (g2 - .5) * 18 + (g > .8 ? 12 : g < .2 ? -8 : 0);
        t.px[q] = PAVE.tramer(v * .92, v * .88, v * 1.1, x, y, 2);
        M[q] = g > .8 ? ARETE : CORPS;
        continue;
      }
      // sans point de fuite : la largeur des dalles est celle du rang
      const sr = sRang, u = x / sr + 6400, col = Math.floor((u + (rang & 1) * 32) / 64), fu = ((u + (rang & 1) * 32) / 64) % 1;
      const jx = fu * 64 * sr < 1.4 || fu * 64 * sr > 64 * sr - .6;
      const hv = hacher(col, rang, 83);
      let v = 46 + (hv - .5) * 12 + (fbm(x * .05, y * .1, 3, 84) - .5) * 12 + (fbm(x * .3, y * .5, 2, 85) - .5) * 6;
      // Taches d'humidité et mousse sombre
      v -= lisse(.6, .8, fbm(x * .02 + col, y * .05, 2, 86)) * 10;
      let type = CORPS;
      const prev = Math.floor((1 / ((y - 1 - yv) / (H - yv))) * 26);
      if (prev !== rang) { v *= .3; type = JOINT; }
      else if (Math.floor((1 / ((y - 2 - yv) / (H - yv))) * 26) !== rang) { v += 14; type = ARETE; }
      else if (jx) { v *= .32; type = JOINT; }
      else if (fu * 64 * sr < 2.6) v += 6;
      // Fissures
      if (Math.abs(fbm(x * .04, y * .08, 3, 87) - .5) < .01) { v *= .55; type = JOINT; }
      if (type === CORPS && hacher(x, y, 88) > .99) v += 10;
      const f = 1 - lisse(SOL + 40, H, y) * .28;
      t.px[q] = PAVE.tramer(v * .9 * f, v * .86 * f, v * 1.14 * f, x, y, 2);
      M[q] = type;
    }
  }
}

// L'héliport : un cercle jaune usé, le H, des chiffres de charge.
function heliport(t, M) {
  const { cx, cy, rx, ry } = HELIPORT;
  for (let y = cy - ry - 4; y <= cy + ry + 4; y++) for (let x = cx - rx - 6; x <= cx + rx + 6; x++) {
    const d = Math.hypot((x - cx) / rx, (y - cy) / ry);
    const anneau = d > .93 && d < 1.03;
    const hh = (Math.abs(x - cx) > 22 && Math.abs(x - cx) < 34 && Math.abs(y - cy) < 26) || (Math.abs(x - cx) <= 22 && Math.abs(y - cy) < 4);
    if (!anneau && !hh) continue;
    const m = M[y * W + x];
    if (m === JOINT) continue;
    if (fbm(x * .12, y * .2, 2, 90) < .33) continue;            // peinture partie
    const bord = anneau ? (d < .95 || d > 1.01) : false;
    t.pt(x, y, bord ? C.y1 : m === ARETE ? C.y3 : C.y2);
  }
  // Cercle intérieur pointillé, blanc
  for (let a = 0; a < 200; a++) {
    if ((a >> 2) & 1) continue;
    const an = a / 200 * Math.PI * 2;
    const x = Math.round(cx + Math.cos(an) * rx * .74), y = Math.round(cy + Math.sin(an) * ry * .74);
    if (M[y * W + x] !== JOINT && fbm(x * .12, y * .2, 2, 91) > .3) { t.pt(x, y, C.w1); t.pt(x + 1, y, C.w1); }
  }
  // Socles des balises
  for (const [x, y] of BALISES) { t.rect(x - 2, y - 1, 5, 3, C.k); t.hl(x - 1, x + 1, y - 1, C.m4); t.pt(x, y, C.y1); }
}

// Un aérateur en champignon, posé sur le gravier.
function aerateur(t, x, y) {
  ombreSol(t, x + 3, y + 1, 10, 3, .55);
  for (let j = 0; j < 12; j++) for (let i = -4; i <= 4; i++) t.pt(x + i, y - j, Math.abs(i) === 4 ? C.k : i > 1 ? C.m6 : i < -1 ? C.m2 : C.m4);
  balayerEllipse(x, y - 13, 9, 3, (yy, a, b) => { for (let xx = a; xx <= b; xx++) t.pt(xx, yy, xx === a || xx === b || yy === y - 16 ? C.k : yy < y - 13 ? (xx > x + 3 ? C.m7 : C.m5) : C.m3); });
  t.hl(x - 7, x + 7, y - 10, C.k);
}

// Le gros climatiseur : caisson de tôle, grille, ventilateur (pales animées).
function climatiseur(t) {
  const { x, y, l, h } = CLIM;
  ombreSol(t, x + l / 2 + 8, y + h + 2, l / 2 + 14, 8, .6);
  for (let j = -1; j <= h; j++) for (let i = -1; i <= l; i++) {
    let c;
    if (i < 0 || j < 0 || i === l || j === h) c = C.k;
    else if (j < 4) c = j === 0 ? C.m7 : C.m6;
    else if (j > h - 6) c = C.m2;
    else {
      let v = 70 + (i > l - 8 ? 24 : i < 6 ? -14 : 0) + (fbm((x + i) * .2, (y + j) * .1, 2, 92) - .5) * 10;
      if ((i - 4) % 12 === 0 && i > 2) v -= 18;
      c = METAL.tramer(v * .92, v * .92, v * 1.06, x + i, y + j, 2);
    }
    t.pt(x + i, y + j, c);
  }
  // Rouille
  for (let i = 0; i < 40; i++) { const rx = x + 4 + Math.floor(hacher(i, 1, 93) * (l - 8)), ry = y + h - 8 - Math.floor(hacher(i, 2, 93) * 10); t.teinte(rx, ry, PAL, C.t3, .5); }
  // Logement du ventilateur
  balayerDisque(x + 47, y + 37, 28, (yy, a, b) => t.hl(a, b, yy, C.k));
  balayerDisque(x + 47, y + 37, 26, (yy, a, b) => { for (let xx = a; xx <= b; xx++) t.pt(xx, yy, (xx - x - 47) + (yy - y - 37) > 10 ? C.m3 : C.m2); });
  balayerDisque(x + 47, y + 37, 23, (yy, a, b) => t.hl(a, b, yy, C.m0));
  // Étiquette
  t.rect(x + l - 20, y + 8, 14, 8, C.w1); t.hl(x + l - 18, x + l - 9, y + 10, C.s5); t.hl(x + l - 18, x + l - 12, y + 12, C.s5);
}
function ventilateur(t, temps) {
  const cx = CLIM.x + 47, cy = CLIM.y + 37, a0 = temps * 9;
  for (let k = 0; k < 4; k++) {
    const a = a0 + k * Math.PI / 2;
    for (let r = 3; r < 21; r++) for (let e = -3; e <= 3; e++) {
      const an = a + e * .045 * (22 - r) / 10;
      t.pt(Math.round(cx + Math.cos(an) * r), Math.round(cy + Math.sin(an) * r), e === -3 ? C.m5 : C.m3);
    }
  }
  balayerDisque(cx, cy, 4, (yy, a, b) => t.hl(a, b, yy, C.m4));
  t.pt(cx - 1, cy - 1, C.m7);
  // La grille devant
  for (let yy = cy - 23; yy <= cy + 23; yy += 4) for (let xx = cx - 23; xx <= cx + 23; xx++) if ((xx - cx) ** 2 + (yy - cy) ** 2 < 23 * 23) t.pt(xx, yy, C.m1);
}

// Le pylône d'antenne : treillis d'acier, paraboles, feu rouge au sommet.
function pylone(t) {
  const { x, haut, bas } = PYLONE;
  ombreSol(t, x + 6, bas + 2, 30, 6, .6);
  for (let y = haut; y < bas; y++) {
    const w = Math.round(5 + (y - haut) / (bas - haut) * 6);
    t.pt(x - w - 1, y, C.k); t.pt(x - w, y, C.m4); t.pt(x - w + 1, y, C.k);
    t.pt(x + w - 1, y, C.k); t.pt(x + w, y, C.m6); t.pt(x + w + 1, y, C.k);
  }
  for (let y = haut + 4; y < bas - 10; y += 16) {
    const w1 = 5 + (y - haut) / (bas - haut) * 6, w2 = 5 + (y + 16 - haut) / (bas - haut) * 6;
    t.ligne(x - w1, y, x + w2, y + 16, C.m3); t.ligne(x + w1, y, x - w2, y + 16, C.m2);
    t.hl(Math.round(x - w1), Math.round(x + w1), y, C.m4);
  }
  // Traverse du haut et ses antennes
  for (let i = -47; i <= 33; i++) { t.pt(x + i, haut + 2, C.k); t.pt(x + i, haut + 3, C.m6); t.pt(x + i, haut + 4, C.m3); t.pt(x + i, haut + 5, C.k); }
  for (const ax of [x - 44, x - 24, x + 30]) for (let y = haut - 18; y < haut + 2; y++) { t.pt(ax, y, C.m5); t.pt(ax + 1, y, C.k); }
  for (let y = haut - 30; y < haut; y++) { t.pt(x, y, C.m6); t.pt(x + 1, y, C.m3); }
  // Parabole
  balayerEllipse(x - 14, haut + 60, 12, 14, (yy, a, b) => { for (let xx = a; xx <= b; xx++) t.pt(xx, yy, xx === a || xx === b ? C.k : xx < x - 18 ? C.m7 : C.m5); });
  t.rect(x - 4, haut + 58, 4, 4, C.m2);
  // Platine au sol, boulonnée
  for (let j = 0; j < 6; j++) for (let i = -16; i <= 16; i++) t.pt(x + i, bas + j - 2, j === 0 ? C.m5 : j === 5 || Math.abs(i) === 16 ? C.k : C.m2);
  for (const i of [-12, 12]) t.pt(x + i, bas, C.m7);
  // Câbles qui courent au sol jusqu'au parapet
  for (let k = 0; k < 2; k++) for (let y = SOL + 4; y < bas; y++) t.pt(Math.round(x + 18 + k * 4 + Math.sin(y * .05 + k) * 4), y, C.k);
}

// Les tuyaux en bas à gauche, sur leurs supports.
function tuyaux(t) {
  for (let x = 0; x < 304; x++) {
    const c = [C.k, C.b4, C.b3, C.b2, C.b2, C.b1, C.b1, C.k];
    for (let j = 0; j < c.length; j++) t.pt(x, 556 + j, c[j]);
    if (x % 60 === 20) for (let j = 0; j < 8; j++) { t.pt(x, 556 + j, C.k); t.pt(x + 1, 556 + j, C.d4); t.pt(x + 2, 556 + j, C.d2); t.pt(x + 3, 556 + j, C.k); }
  }
  for (let y = 556; y < H; y++) { const c = [C.k, C.b4, C.b3, C.b2, C.b2, C.b1, C.b1, C.b1, C.k]; for (let i = 0; i < c.length; i++) t.pt(296 + i, y, c[i]); }
  // Coude
  balayerDisque(300, 560, 7, (yy, a, b) => { for (let xx = a; xx <= b; xx++) t.pt(xx, yy, xx === a || xx === b ? C.k : xx < 298 ? C.b4 : C.b2); });
  // Pieds
  for (const x of [60, 160, 250]) { for (let y = 564; y < 576; y++) { t.pt(x, y, C.k); t.pt(x + 1, y, C.m3); t.pt(x + 2, y, C.k); } ombreSol(t, x + 1, 577, 8, 2, .5); }
  // Robinet-vanne
  t.rect(196, 548, 10, 8, C.k); t.rect(197, 549, 8, 6, C.o2); t.hl(197, 204, 549, C.o3); t.rect(192, 544, 18, 3, C.k); t.hl(193, 208, 545, C.o3);
}


// ---------------------------------------------------------------------------
// La moitié gauche : l'édicule, la verrière, les paraboles, le linge, le potager
// ---------------------------------------------------------------------------
// L'édicule « ACCES TOIT » : une cage d'escalier en brique, toit-dalle de
// béton, porte de fer peinte, plaque émaillée, applique grillagée.
function edicule(t, M) {
  const { x0, x1, haut, bas, porte: [p0, p1] } = EDICULE;
  ombreSol(t, (x0 + x1) / 2 + 10, bas + 2, (x1 - x0) / 2 + 16, 9, .6);
  const yp = 222;               // le haut de la porte
  for (let y = haut; y < bas; y++) for (let x = x0; x < x1; x++) {
    let c;
    if (y < haut + 12) {
      // la dalle du toit, vue un peu d'en haut : dessus clair, nez sombre
      const v = y < haut + 8 ? 40 + (fbm(x * .1, y * .3, 2, 120) - .5) * 10 + (x > x1 - 30 ? 12 : 0) : 22;
      c = y === haut ? C.k : y === haut + 1 ? C.s6 : PIERRE.tramer(v * .92, v * .88, v * 1.12, x, y, 2);
      if (y === haut + 8) c = C.k;
    } else {
      // brique sombre
      const rang = Math.floor((y - haut) / 5), dec = rang & 1 ? 6 : 0, id = Math.floor((x + dec) / 12);
      const joint = (y - haut) % 5 === 4 || (x + dec) % 12 === 0;
      let v = (hacher(id, rang, 121) - .5) * 14 + (fbm(x * .04, y * .05, 3, 122) - .5) * 14;
      if (hacher(id, rang, 123) > .9) v -= 10;
      let r = 54 + v, g = 24 + v * .45, b = 34 + v * .55;
      if (joint) { r = 26; g = 20; b = 30; }
      // arête droite à la lune, pied sali
      if (x > x1 - 5) { r += 18; g += 12; b += 22; }
      const pied = lisse(bas - 26, bas, y) * .3;
      c = BRIQUE.tramer(r * (1 - pied), g * (1 - pied), b * (1 - pied), x, y, 2);
    }
    if (x === x0 || x === x1 - 1) c = C.k;
    t.pt(x, y, c);
  }
  // la porte de fer : cadre, panneaux, poignée, seuil
  for (let y = yp; y < bas; y++) for (let x = p0; x < p1; x++) {
    let c;
    const i = x - p0, j = y - yp;
    if (i < 2 || i >= p1 - p0 - 2 || j < 2) c = i === 0 || i === p1 - p0 - 1 || j === 0 ? C.k : C.m4;
    else {
      let v = 40 + (fbm(x * .2, y * .08, 2, 124) - .5) * 10 + (i > p1 - p0 - 8 ? 10 : 0);
      if ((j - 8) % 34 === 0 || ((j - 8) % 34 > 0 && (i === 6 || i === p1 - p0 - 7) && j > 8 && j < 76)) v -= 14;
      c = PAL.tramer(v * .55, v * .7, v * 1.05, x, y, 2);           // bleu-gris, la peinture des parties communes
    }
    t.pt(x, y, c);
  }
  t.rect(p1 - 10, yp + 46, 5, 3, C.k); t.hl(p1 - 9, p1 - 7, yp + 46, C.m7);
  for (let x = p0 - 4; x < p1 + 4; x++) { t.pt(x, bas - 1, C.s6); t.pt(x, bas, C.k); }
  // rouille qui coule du bas de la porte
  for (let i = 0; i < 22; i++) t.teinte(p0 + 3 + Math.floor(hacher(i, 1, 125) * (p1 - p0 - 6)), bas - 2 - Math.floor(hacher(i, 2, 125) * 12), PAL, C.t3, .55);
  // la plaque émaillée
  const px = (p0 + p1) / 2;
  t.rect(px - 32, 196, 64, 15, C.k); t.rect(px - 31, 197, 62, 13, C.e2); t.hl(px - 31, px + 30, 197, C.e4);
  texte(t, 'ACCES TOIT', px, 201, 1, C.w2, C.e1);
  // une affichette « ATTENTION CHIEN » scotchée, un tag du gang
  t.rect(x0 + 18, 244, 22, 16, C.w1); t.hl(x0 + 20, x0 + 36, 248, C.s4); t.hl(x0 + 20, x0 + 31, 252, C.s4); t.pt(x0 + 19, 244, C.y3); t.pt(x0 + 38, 244, C.y3);
  // la couronne du gang, à la bombe bleue et or, qui a coulé
  const COUR = ['b.b.b', 'bbbbb', 'byyyb'];
  for (let j = 0; j < 3; j++) for (let i = 0; i < 5; i++) if (COUR[j][i] !== '.') t.rect(x0 + 164 + i * 4, 258 + j * 4, 4, 4, COUR[j][i] === 'y' ? C.d4 : C.b3);
  for (const [i, l] of [[1, 9], [9, 6], [17, 11]]) for (let k = 0; k < l; k++) t.pt(x0 + 165 + i, 270 + k, C.b2);
  // le conduit de ventilation sur le toit
  for (let y = haut - 22; y < haut; y++) for (let x = x0 + 26; x < x0 + 44; x++) t.pt(x, y, x === x0 + 26 || x === x0 + 43 || y === haut - 22 ? C.k : x > x0 + 39 ? C.m6 : C.m3);
  t.hl(x0 + 23, x0 + 46, haut - 23, C.k); t.hl(x0 + 24, x0 + 45, haut - 24, C.m5);
  for (let x = EDICULE.x0; x < EDICULE.x1; x++) for (let y = bas - 2; y < bas + 3; y++) if (M[y * W + x] !== undefined) M[y * W + x] = HORS;
}
// L'applique au-dessus de la porte (allumée : son cône, la flaque claire)
function applique(t, M, allume) {
  const ax = EDICULE.porte[1] + 12, ay = 214;
  if (!allume) {
    t.rect(ax - 4, ay - 2, 9, 10, C.k); t.rect(ax - 3, ay - 1, 7, 8, C.m2);
    for (let y = ay; y < ay + 7; y += 2) t.hl(ax - 3, ax + 3, y, C.m4);
    t.rect(ax - 1, ay - 6, 3, 4, C.m3);
    return;
  }
  t.rect(ax - 2, ay + 1, 5, 5, C.a5); t.pt(ax, ay + 3, C.w3);
  halo(t, ax, ay + 3, 26, 22, C.a4, .5, 1.6);
  // le cône sur la porte et la brique
  for (let y = ay + 8; y < EDICULE.bas; y++) {
    const k = (y - ay) / (EDICULE.bas - ay), l = 6 + k * 54;
    for (let x = Math.round(ax - l); x <= ax + l; x++) t.teinte(x, y, PAL, C.a4, .24 * (1 - Math.abs(x - ax) / l) * (1 - k * .4));
  }
  lumiere(t, M, ax - 10, EDICULE.bas + 30, 90, 40, C.a4, .35, 1.4);
}

// La verrière : un toit de verre à deux pans sur sa margelle de béton ; la
// lumière ambrée des bureaux d'en dessous monte à travers les vitres.
function verriere(t, M) {
  const { x0, x1, y0, y1 } = VERRIERE;
  const ym = y0 + 14, yf = y1 - 20;     // faîtage, bas du pan avant (puis la margelle)
  ombreSol(t, (x0 + x1) / 2 + 8, y1 + 2, (x1 - x0) / 2 + 14, 7, .5);
  // la lumière qui déborde sur le béton tout autour
  lumiere(t, M, (x0 + x1) / 2, y1 + 6, 170, 46, C.a3, .42, 1.2);
  lumiere(t, M, (x0 + x1) / 2, y0 - 4, 150, 26, C.a3, .3, 1.3);
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    let c;
    if (y > yf) {
      // margelle de béton
      const v = y === yf + 1 ? 58 : 34 + (fbm(x * .1, y * .3, 2, 130) - .5) * 8;
      c = PIERRE.tramer(v * .9, v * .86, v * 1.12, x, y, 2);
      if (y === y1) c = C.k;
    } else {
      const avant = y >= ym, i = x - x0;
      const montant = i % 20 === 0 || y === ym || y === y0 || y === yf;
      if (montant) c = y === ym ? C.m6 : C.m3;
      else {
        // vitre : ambre dessous, reflet du ciel en biais sur le pan arrière
        const k = avant ? (y - ym) / (yf - ym) : (y - y0) / (ym - y0);
        let r = avant ? 150 + k * 60 : 110 + k * 40, g = avant ? 84 + k * 40 : 60 + k * 24, b = avant ? 40 : 46;
        const refl = ((i + (y - y0) * 2) % 34) < 5 && !avant;
        if (refl) { r = 120; g = 110; b = 150; }
        if (hacher(Math.floor(i / 20), avant ? 1 : 0, 131) > .8) { r *= .55; g *= .55; b *= .7; }   // une vitre opaque, fêlée
        c = PAL.tramer(r, g, b, x, y, 2);
      }
    }
    if (x === x0 || x === x1) c = C.k;
    t.pt(x, y, c);
  }
  // les silhouettes des bureaux, en dessous (une plante, un néon de plafond)
  for (let x = x0 + 30; x < x0 + 70; x++) if ((x - x0) % 20) t.pt(x, ym + 6, C.a5);
  for (let x = x1 - 60; x < x1 - 22; x++) if ((x - x0) % 20) t.pt(x, ym + 9, C.a5);
  halo(t, (x0 + x1) / 2, ym + 6, 110, 40, C.a4, .22, 1.6);
  // une fêlure
  t.ligne(x0 + 104, y0 + 2, x0 + 112, ym - 1, C.w2);
  for (let y = y0 - 8; y <= y1 + 2; y++) for (let x = x0 - 2; x <= x1 + 2; x++) M[y * W + x] = HORS;
}

// Une parabole sur son pied, tournée vers le ciel (vers la droite).
function parabole(t, x, y, r) {
  ombreSol(t, x + 4, y + 1, r + 2, 3, .5);
  for (let j = 0; j < r; j++) { t.pt(x, y - j, C.k); t.pt(x + 1, y - j, C.m4); t.pt(x + 2, y - j, C.k); }
  balayerEllipse(x + 2, y - r - r * .6, r * .55, r, (yy, a, b) => { for (let xx = a; xx <= b; xx++) t.pt(xx, yy, xx === a || xx === b ? C.k : xx > (a + b) / 2 + 1 ? C.m7 : C.m5); });
  t.ligne(x + 2, y - r - r * .6, x + r + 4, y - r * 1.9, C.m3);
  t.rect(x + r + 3, y - Math.round(r * 1.9) - 1, 3, 3, C.k);
  t.pt(x + 2, y - Math.round(r * 1.6), C.m2);
}

// La corde à linge : deux poteaux, une corde qui pend (les draps bougent à l'image).
const fil = x => Math.round(LINGE.y - 62 + Math.sin((x - LINGE.x0) / (LINGE.x1 - LINGE.x0) * Math.PI) * 10);
function poteauxLinge(t) {
  for (const px of [LINGE.x0, LINGE.x1]) {
    ombreSol(t, px + 4, LINGE.y + 1, 10, 3, .55);
    for (let y = LINGE.y - 70; y < LINGE.y; y++) { t.pt(px - 1, y, C.k); t.pt(px, y, C.m5); t.pt(px + 1, y, C.m3); t.pt(px + 2, y, C.k); }
    t.hl(px - 6, px + 7, LINGE.y - 66, C.k); t.hl(px - 5, px + 6, LINGE.y - 65, C.m4);
    t.rect(px - 5, LINGE.y - 2, 11, 3, C.k);
  }
  for (let x = LINGE.x0; x <= LINGE.x1; x++) t.pt(x, fil(x), C.k);
}
const DRAPS = [[690, 40, 44, C.w2, C.w1], [744, 20, 30, C.p3, C.p2], [774, 18, 24, C.y3, C.y2], [812, 46, 50, C.e4, C.e3], [868, 22, 36, C.g3, C.g2]];
function draps(t, temps) {
  DRAPS.forEach(([x, l, h, c, c2], k) => {
    for (let i = 0; i < l; i++) {
      const y0 = fil(x + i) + 1, vent = Math.sin(temps * 3 + k + i * .15);
      for (let j = 0; j < h; j++) {
        const dx = Math.round(vent * 3 * j / h);
        let col = (Math.sin(temps * 3 + k + i * .3) > .45) ? c2 : c;
        if (i === 0 || i === l - 1 || j === h - 1) col = C.k;
        t.pt(x + i + dx, y0 + j, col);
      }
    }
    // pinces à linge
    t.pt(x + 2, fil(x + 2), C.t4); t.pt(x + l - 3, fil(x + l - 3), C.t4);
  });
}

// Le potager du gardien : deux bacs de bois, tomates, salades, un arrosoir.
function potager(t) {
  const { x0, x1, y0, y1 } = POTAGER;
  ombreSol(t, (x0 + x1) / 2 + 6, y1 + 2, (x1 - x0) / 2 + 10, 6, .55);
  for (const [a, b] of [[x0, x0 + 84], [x0 + 96, x1]]) {
    for (let y = y0 - 10; y <= y1; y++) for (let x = a; x <= b; x++) {
      let c;
      if (y < y0) c = y === y0 - 10 ? C.k : (hacher(x >> 1, y >> 1, 140) > .6 ? C.t1 : C.s1);       // la terre
      else { const pl = (y - y0) % 7 === 0; const v = 52 + (fbm(x * .1, y * .4, 2, 141) - .5) * 14 + (x > b - 4 ? 12 : 0); c = pl ? C.t1 : PAL.tramer(v * 1.3, v * .92, v * .62, x, y, 2); }
      if (x === a || x === b || y === y1) c = C.k;
      t.pt(x, y, c);
    }
    // les plantes
    for (let k = 0; k < 5; k++) {
      const px = a + 10 + k * 16, haut = 10 + Math.floor(hacher(k, a, 142) * 14);
      for (let j = 0; j < haut; j++) { t.pt(px + Math.round(Math.sin(j * .5 + k) * 1.5), y0 - 8 - j, C.g1); }
      for (let f = 0; f < 6; f++) {
        const fx = px + Math.round((hacher(f, k, a + 143) - .5) * 12), fy = y0 - 8 - Math.floor(hacher(f, k, a + 144) * haut);
        t.rect(fx, fy, 3, 2, hacher(f, k, 145) > .5 ? C.g2 : C.g1);
      }
      if (a === x0) { t.rect(px + 2, y0 - 12 - haut / 2, 3, 3, C.o2); t.pt(px + 2, y0 - 12 - haut / 2, C.o3); }
    }
  }
  // l'arrosoir
  const ax = x1 + 12, ay = y1;
  ombreSol(t, ax + 6, ay + 1, 10, 2, .5);
  for (let j = 0; j < 12; j++) for (let i = 0; i < 12; i++) t.pt(ax + i, ay - j, i === 0 || i === 11 || j === 11 ? C.k : i > 8 ? C.g2 : C.g1);
  t.ligne(ax + 11, ay - 7, ax + 19, ay - 14, C.g2); t.rect(ax + 18, ay - 16, 3, 3, C.k);
}

function peindreFond() {
  const t = new Toile(W, H);
  ciel(t, 262, 11, [820 + D, 52]);
  const feux = tours(t, 262, 51, { hmin: 60, hmax: 200, larg: [30, 70], plan: 0, fen: .35 });
  feux.push(...tours(t, 262, 57, { hmin: 30, hmax: 100, larg: [40, 90], plan: 1, fen: .35 }));
  // Lueur magenta de la ville, qui monte d'en bas
  for (let y = 180; y < PARAPET; y++) for (let x = 0; x < W; x++) t.teinte(x, y, PAL, C.n7, .4 * lisse(180, PARAPET, y));
  chateauDEau(t);
  const M = new Uint8Array(W * H).fill(HORS);
  garde(t, M);
  dalles(t, M);
  heliport(t, M);
  // Flaques : elles reflètent le garde-corps, les lettres et le ciel
  for (const f of FLAQUES) flaque(t, M, f.cx, f.cy, f.rx, f.ry, f.cx, 236);
  // Ombres et objets
  for (const [x, y] of [[262 + D, 272], [700 + D, 272], [150 + D, 268], [300, 272], [612, 270], [930, 272]]) aerateur(t, x, y);
  // la moitié gauche
  verriere(t, M);
  parabole(t, 372, 274, 9); parabole(t, 396, 270, 6); parabole(t, 976 - 400, 272, 8);
  poteauxLinge(t);
  potager(t);
  edicule(t, M);
  climatiseur(t);
  pylone(t);
  tuyaux(t);
  // Feux des antennes des tours, éteints (allumés à l'image)
  for (const [x, y] of feux) t.pt(x, y, C.o1);
  const cq = {};
  cq.applique = calque(t, tt => applique(tt, M, false), tt => applique(tt, M, true));
  cq.lettres = calque(t, tt => lettresAeropolis(tt, false), tt => {
    lettresAeropolis(tt, true);
    // Le garde-corps se teinte de cyan derrière les lettres
    halo(tt, 480 + D, 230, 220, 22, C.c3, .22, 1.5);
    // … et le fond du toit, avec son reflet dans le béton mouillé
    lumiere(tt, M, 480 + D, SOL + 4, 280, 56, C.c3, .3, 1.4);
    refletSol(tt, M, 480 + D, SOL + 2, 180, 300, C.c3, .28, 5);
  });
  return { t, cq, M, feux };
}

// ---------------------------------------------------------------------------
// Ce qui bouge
// ---------------------------------------------------------------------------
// Le drapeau du gang au sommet du château d'eau : bleu roi, couronne d'or.
function drapeau(t, temps) {
  const mx = 130 + CHATEAU;
  for (let y = 36; y < 68; y++) { t.pt(mx, y, C.m6); t.pt(mx + 1, y, C.k); }
  t.pt(mx, 35, C.d5);
  const COUR = ['y.y.y', 'yyyyy', 'yyyyy'];
  for (let i = 0; i < 24; i++) {
    const ond = Math.round(Math.sin(temps * 5 - i * .45) * 1.8 * (i / 24));
    const pli = Math.sin(temps * 5 - i * .45 + 1) > .3;
    for (let j = 0; j < 15; j++) {
      let c = pli ? C.b2 : C.b3;
      if (j === 0 || j === 14 || i === 23) c = C.k;
      else if (j === 12) c = C.d3;
      const ci = i - 8, cj = j - 4;
      if (ci >= 0 && ci < 10 && cj >= 0 && cj < 6 && COUR[cj >> 1][ci >> 1] === 'y') c = pli ? C.d4 : C.d5;
      t.pt(mx + 2 + i, 37 + j + ond, c);
    }
  }
}
export function creer() {
  const { t: FOND, cq, M, feux } = peindreFond();
  const t = new Toile(W, H);
  const surSol = (x, y) => { const m = M[y * W + x]; return m !== HORS; };
  function image(temps) {
    t.copier(FOND);
    // Les lettres AEROPOLIS grésillent de loin en loin
    if (Math.sin(temps * 31) > .93 || (Math.sin(temps * .7) > .97 && Math.sin(temps * 17) > 0)) eteindre(t, cq.lettres);
    feux.forEach(([x, y], i) => { if (Math.sin(temps * 2.4 + i * 1.7) > .2) { t.pt(x, y, C.o4); t.teinte(x - 1, y, PAL, C.o3, .6); t.teinte(x + 1, y, PAL, C.o3, .6); } });
    voituresVolantes(t, temps, 150, { n: 14 });
    // Balises de l'héliport : une chenille ambrée qui tourne
    const tete = Math.floor(temps * 8) % BALISES.length;
    BALISES.forEach(([x, y], i) => {
      const d = (tete - i + BALISES.length) % BALISES.length;
      if (d < 3) { t.pt(x, y - 1, d === 0 ? C.y4 : C.y3); t.pt(x, y, C.y3); halo(t, x, y, 8, 4, C.y3, .5 - d * .14); }
    });
    // l'applique de l'édicule grésille
    if (Math.sin(temps * 23) > .9 && Math.sin(temps * 1.3) > .2) eteindre(t, cq.applique);
    draps(t, temps);
    drapeau(t, temps);
    ventilateur(t, temps);
    vapeur(t, temps, CLIM.x + 47, CLIM.y - 2, { n: 5, haut: 60 });
    for (const f of FLAQUES) ondes(t, temps, f, 4, f.cx);
    pigeons(t, temps, 700 + D, 280);
    pigeons(t, temps, EDICULE.x0 + 120, EDICULE.haut - 2, 3);
    drone(t, temps, 60, { xc: 1440, sol: 470, M });
    // Le feu clignotant de l'antenne
    if (Math.sin(temps * 3) > 0) {
      const { x, haut } = PYLONE;
      t.rect(x - 1, haut - 33, 4, 4, C.o3); t.pt(x, haut - 32, C.o4);
      halo(t, x + 1, haut - 31, 16, 16, C.o3, .55);
    }
    pluie(t, temps, { sol: SOL, n: 520 });
    eclaboussures(t, temps, { y0: SOL + 2, sol: surSol, n: 108 });
    return t;
  }
  return { image };
}
