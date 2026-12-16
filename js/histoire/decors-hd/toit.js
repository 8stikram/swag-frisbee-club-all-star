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
// ---------------------------------------------------------------------------
import { Toile, fbm, hacher, lisse, balayerDisque, balayerEllipse, balayerPoly, spriteDe } from '../../render/pixelart.js';
import {
  W, H, PAL, C, PIERRE, PAVE, METAL, NEONS, JOINT, ARETE, CORPS, HORS, FLAQUE,
  calque, eteindre, halo, ombreSol, neon, ciel, tours, lumiere, refletSol, flaque, ondes,
  pluie, eclaboussures, voituresVolantes, drone, pigeons, vapeur
} from './centreville.js';

const PARAPET = 244, SOL = 262;
const HELI = { cx: 480, cy: 420, rx: 124, ry: 56 };
const CLIM = { x: 38, y: 468, l: 94, h: 74 };
const PYLONE = { x: 867, haut: 298, bas: 522 };
const FLAQUES = [{ cx: 620, cy: 420, rx: 60, ry: 12 }, { cx: 240, cy: 330, rx: 56, ry: 10 }, { cx: 760, cy: 540, rx: 64, ry: 13 }];
const BALISES = [];
for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2; BALISES.push([Math.round(HELI.cx + Math.cos(a) * (HELI.rx + 12)), Math.round(HELI.cy + Math.sin(a) * (HELI.ry + 6))]); }

// ---------------------------------------------------------------------------
// Le fond : ciel, ville en contrebas, château d'eau, lettres
// ---------------------------------------------------------------------------
function chateauDEau(t) {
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
    for (let x = 300; x < 662; x++) { t.pt(x, 232, C.k); t.pt(x, 231, C.m3); }
    for (let x = 304; x < 660; x += 22) { for (let y = 192; y < 232; y++) t.pt(x, y, C.m1); t.ligne(x, 232, x + 22, 192, C.m0); }
  }
  neon(t, 'AEROPOLIS', 480, 192, 4, NEONS.cyan, { allume, halo: 14, force: .5, grand: true });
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
    const rang = Math.floor(z * 26);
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
      const u = 480 + (x - 480) / s + 6400, col = Math.floor((u + (rang & 1) * 32) / 64), fu = ((u + (rang & 1) * 32) / 64) % 1;
      const jx = fu * 64 * s < 1.4 || fu * 64 * s > 64 * s - .6;
      const hv = hacher(col, rang, 83);
      let v = 46 + (hv - .5) * 12 + (fbm(x * .05, y * .1, 3, 84) - .5) * 12 + (fbm(x * .3, y * .5, 2, 85) - .5) * 6;
      // Taches d'humidité et mousse sombre
      v -= lisse(.6, .8, fbm(x * .02 + col, y * .05, 2, 86)) * 10;
      let type = CORPS;
      const prev = Math.floor((1 / ((y - 1 - yv) / (H - yv))) * 26);
      if (prev !== rang) { v *= .3; type = JOINT; }
      else if (Math.floor((1 / ((y - 2 - yv) / (H - yv))) * 26) !== rang) { v += 14; type = ARETE; }
      else if (jx) { v *= .32; type = JOINT; }
      else if (fu * 64 * s < 2.6) v += 6;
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
  const { cx, cy, rx, ry } = HELI;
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

function peindreFond() {
  const t = new Toile(W, H);
  ciel(t, 262, 11, [820, 52]);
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
  for (const [x, y] of [[262, 272], [700, 270], [150, 268]]) aerateur(t, x, y);
  climatiseur(t);
  pylone(t);
  tuyaux(t);
  // Feux des antennes des tours, éteints (allumés à l'image)
  for (const [x, y] of feux) t.pt(x, y, C.o1);
  const cq = {};
  cq.lettres = calque(t, tt => lettresAeropolis(tt, false), tt => {
    lettresAeropolis(tt, true);
    // Le garde-corps se teinte de cyan derrière les lettres
    halo(tt, 480, 230, 220, 22, C.c3, .22, 1.5);
    // … et le fond du toit, avec son reflet dans le béton mouillé
    lumiere(tt, M, 480, SOL + 4, 280, 56, C.c3, .3, 1.4);
    refletSol(tt, M, 480, SOL + 2, 180, 300, C.c3, .28, 5);
  });
  return { t, cq, M, feux };
}

// ---------------------------------------------------------------------------
// Ce qui bouge
// ---------------------------------------------------------------------------
// Le drapeau du gang au sommet du château d'eau : bleu roi, couronne d'or.
function drapeau(t, temps) {
  const mx = 130;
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
    voituresVolantes(t, temps, 150);
    // Balises de l'héliport : une chenille ambrée qui tourne
    const tete = Math.floor(temps * 8) % BALISES.length;
    BALISES.forEach(([x, y], i) => {
      const d = (tete - i + BALISES.length) % BALISES.length;
      if (d < 3) { t.pt(x, y - 1, d === 0 ? C.y4 : C.y3); t.pt(x, y, C.y3); halo(t, x, y, 8, 4, C.y3, .5 - d * .14); }
    });
    drapeau(t, temps);
    ventilateur(t, temps);
    vapeur(t, temps, CLIM.x + 47, CLIM.y - 2, { n: 5, haut: 60 });
    for (const f of FLAQUES) ondes(t, temps, f, 4, f.cx);
    pigeons(t, temps, 700, 280);
    drone(t, temps, 60, { sol: 470, M });
    // Le feu clignotant de l'antenne
    if (Math.sin(temps * 3) > 0) {
      const { x, haut } = PYLONE;
      t.rect(x - 1, haut - 33, 4, 4, C.o3); t.pt(x, haut - 32, C.o4);
      halo(t, x + 1, haut - 31, 16, 16, C.o3, .55);
    }
    pluie(t, temps, { sol: SOL });
    eclaboussures(t, temps, { y0: SOL + 2, sol: surSol, n: 54 });
    return t;
  }
  return { image };
}
