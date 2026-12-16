// ---------------------------------------------------------------------------
// AEROPOLIS LA NUIT — LA RUE DES ÉTOILES NOIRES, en pixel art HD (salle 4).
//
// Une rue encaissée : les façades montent jusqu'en haut de l'image, on ne voit
// le ciel que dans les creux entre deux immeubles. Briques, béton, escaliers
// de secours, fils tendus avec du linge, climatiseurs ; au rez-de-chaussée
// RAMEN et TATOO sont fermés (rideaux de fer tagués par le gang), le BAR 24H
// est ouvert. En haut à droite, la porte n°42 : la sortie.
//
// LA LUMIÈRE, déclarée d'abord :
//  - pas de lune : la rue est au fond d'un puits. Le ciel n'éclaire que les
//    corniches (arête violette) ;
//  - le lampadaire au sodium (jaune) au milieu du trottoir, qui a un faux
//    contact : c'est la grande source, elle pose une flaque au sol et un long
//    reflet vertical dans la chaussée mouillée ;
//  - les néons des boutiques (rouge, violet, cyan) et le néon rose du n°42 :
//    ils teintent la brique autour d'eux, par paliers ;
//  - les fenêtres ambrées, qui s'allument et s'éteignent.
// La chaussée est mouillée : c'est elle qui reflète. Elle reste sombre au
// milieu, pour que les persos s'en détachent.
//
// LES MATIÈRES : brique rouge sombre (rangs, mortier, suie sous les
// fenêtres) ; béton en panneaux tachés de coulures ; fer noir des escaliers ;
// tôle ondulée des rideaux ; dalles du trottoir ; bitume à gros grain avec
// marquage jaune usé ; fonte de la plaque d'égout.
// ---------------------------------------------------------------------------
import { Toile, fbm, hacher, lisse, balayerDisque, balayerEllipse, balayerPoly, spriteDe, glyphes3x5 } from '../../render/pixelart.js';
import {
  W, H, PAL, C, CIEL, PIERRE, BRIQUE, PAVE, METAL, NEONS, JOINT, ARETE, CORPS, HORS, FLAQUE,
  calque, eteindre, halo, ombreSol, texte, neon, tours, lumiere, refletSol, flaque, ondes,
  pluie, eclaboussures, vapeur, vitrine
} from './centreville.js';

const TROTTOIR = 240, BORDURE = 298;           // trottoir de 240 à 298, puis la chaussée
// Les immeubles : [x0, x1, haut, matière]
const BLOCS = [[0, 150, 0, 'brique'], [150, 300, 24, 'beton'], [300, 450, 0, 'brique'], [450, 600, 12, 'beton'], [600, 750, 0, 'brique'], [750, 960, 30, 'beton']];
const BOUTIQUES = [
  { x: 30, l: 120, nom: 'RAMEN', r: NEONS.rouge, c: C.o3, f: 3.1 },
  { x: 330, l: 120, nom: 'TATOO', r: NEONS.violet, c: C.u3, f: 5.7 },
  { x: 560, l: 120, nom: 'BAR 24H', r: NEONS.cyan, c: C.c3, f: 4.3, ouvert: true }
];
const ESCALIERS = [150, 450];
const CLIMS = [[96, 140], [380, 84], [700, 140], [610, 26]];
const FENETRES_VIVANTES = [[95, 26, 9], [245, 84, 13], [395, 26, 7], [695, 84, 11], [770, 26, 17]];
const PORTE = { x: 845, y: 136, l: 70, h: 104 };
const LAMPE = { x: 520, base: 300, h: 170 };
const EGOUT = { x: 760, y: 560 };
const FLAQUES = [{ cx: 200, cy: 430, rx: 80, ry: 12 }, { cx: 600, cy: 520, rx: 100, ry: 15 }, { cx: 420, cy: 336, rx: 54, ry: 8 }, { cx: 120, cy: 566, rx: 60, ry: 11 }, { cx: 880, cy: 390, rx: 46, ry: 9 }, { cx: 300, cy: 276, rx: 34, ry: 5 }];
const fil = (k, x) => k === 0 ? Math.round(60 + 16 * x / W + Math.sin(x / W * Math.PI) * 14) : Math.round(104 - 8 * x / W + Math.sin(x / W * Math.PI) * 14);
const LINGE = [[300, 0, 'chemise', C.p3], [324, 0, 'chaussette', C.y3], [350, 0, 'pantalon', C.c2], [620, 0, 'tshirt', C.g3], [646, 0, 'drap', C.w2], [190, 1, 'tshirt', C.o3], [800, 1, 'chemise', C.b3]];

// ---------------------------------------------------------------------------
// Les façades
// ---------------------------------------------------------------------------
function brique(x, y, graine) {
  const rang = Math.floor(y / 5), dec = rang & 1 ? 6 : 0;
  const joint = y % 5 === 4 || (x + dec) % 12 === 0;
  const id = Math.floor((x + dec) / 12);
  let v = (hacher(id, rang, graine) - .5) * 14 + (fbm(x * .04, y * .05, 3, graine + 1) - .5) * 16;
  // Briques brûlées, plus sombres, de loin en loin
  if (hacher(id, rang, graine + 2) > .9) v -= 12;
  let r = 64 + v, g = 28 + v * .45, b = 38 + v * .55;
  if (joint) { r = 30; g = 22; b = 32; }
  else if (y % 5 === 0) { r += 8; g += 4; b += 5; }
  return [r, g, b];
}
function beton(x, y, graine) {
  const pan = (x % 50 === 0) || (y % 36 === 0);
  let v = 38 + (fbm(x * .03, y * .06, 3, graine) - .5) * 16 + (hacher(Math.floor(x / 50), Math.floor(y / 36), graine) - .5) * 8;
  // Coulures noires sous les joints
  const coul = lisse(.55, .8, fbm(x * .3, y * .012, 2, graine + 3)) * 10;
  v -= coul;
  if (pan) v *= .62;
  return [v * .9, v * .86, v * 1.14];
}

function peindreFacades(t) {
  // Le ciel, dans les creux entre les immeubles, et des tours très loin
  for (let y = 0; y < 40; y++) for (let x = 0; x < W; x++) {
    const k = y / 40;
    t.px[y * W + x] = CIEL.tramer(20 + k * 40, 10 + k * 12, 50 + k * 30, x, y, 1.6);
  }
  tours(t, 40, 97, { hmin: 10, hmax: 30, larg: [16, 30], plan: 0, fen: .3 });
  for (const [x0, x1, haut, mat] of BLOCS) {
    for (let y = haut; y < TROTTOIR; y++) for (let x = x0; x < x1; x++) {
      let [r, g, b] = mat === 'brique' ? brique(x, y, x0 + 1) : beton(x, y, x0 + 2);
      // La suie qui descend de chaque fenêtre
      const fx = (x - 20) % 75;
      if (fx >= 0 && fx < 34) for (const wy of [26, 84, 142]) if (y > wy + 44 && y < wy + 70) { const s = (1 - (y - wy - 44) / 26) * lisse(0, 8, fx) * lisse(34, 26, fx) * .25; r *= 1 - s; g *= 1 - s; b *= 1 - s; }
      // Le pied des murs est plus sombre, sali par les éclaboussures
      const pied = lisse(TROTTOIR - 30, TROTTOIR, y) * .25;
      t.px[y * W + x] = (mat === 'brique' ? BRIQUE : PIERRE).tramer(r * (1 - pied), g * (1 - pied), b * (1 - pied), x, y, 2);
    }
    // Arêtes : séparation entre deux immeubles, corniche éclairée par le ciel
    for (let y = haut; y < TROTTOIR; y++) { t.pt(x0, y, C.k); t.pt(x0 + 1, y, mat === 'brique' ? C.r4 : C.s5); t.pt(x1 - 1, y, C.k); }
    for (let x = x0; x < x1; x++) {
      t.pt(x, haut, C.k); t.pt(x, haut + 1, C.v6); t.pt(x, haut + 2, mat === 'brique' ? C.r5 : C.s7);
      t.pt(x, haut + 3, C.s3); t.pt(x, haut + 4, C.s1);
      if (x % 6 === 0) t.pt(x, haut + 5, C.s1);
    }
    // Bandeau entre le rez-de-chaussée et les étages
    for (let x = x0 + 1; x < x1 - 1; x++) { t.pt(x, 168, C.s6); t.pt(x, 169, C.s4); t.pt(x, 170, C.s2); t.pt(x, 171, C.k); }
  }
  // Gouttières et descentes d'eau
  for (const x of [148, 298, 598, 748]) for (let y = 0; y < TROTTOIR; y++) {
    if (y < BLOCS.find(b => b[0] <= x && b[1] > x)[2]) continue;
    t.pt(x - 2, y, C.k); t.pt(x - 1, y, C.m4); t.pt(x, y, C.m2); t.pt(x + 1, y, C.k);
    if (y % 40 === 10) { t.hl(x - 3, x + 2, y, C.k); t.hl(x - 2, x + 1, y + 1, C.m3); }
  }
  // Affiches déchirées collées sur la brique
  for (const [x, y, c, c2] of [[190, 120, C.y3, C.k], [470, 200, C.b3, C.d4], [702, 196, C.p3, C.w2], [6, 196, C.g3, C.k]]) {
    for (let j = 0; j < 22; j++) for (let i = 0; i < 16; i++) {
      if (hacher(i, j, x) > .93 && (i < 2 || j > 18)) continue;
      t.pt(x + i, y + j, j < 6 ? c2 : (i + j * 3) % 11 === 0 ? c2 : c);
    }
    t.hl(x, x + 15, y + 22, C.k);
  }
}

// Une fenêtre 34×40 : linteau de pierre, appui, croisée, rideaux, vitre.
function fenetre(t, x, y, allumee, graine) {
  for (let j = -4; j < 44; j++) for (let i = -3; i < 37; i++) {
    const dedans = i >= 0 && i < 34 && j >= 0 && j < 40;
    if (!dedans) {
      if (j < 0) t.pt(x + i, y + j, j === -4 ? C.k : j === -3 ? C.s7 : C.s5);
      else if (j >= 40 && j < 44) t.pt(x + i, y + j, j === 40 ? C.s7 : j === 43 ? C.k : C.s4);
      else if (i === -1 || i === 34) t.pt(x + i, y + j, C.k);
      continue;
    }
    let c;
    if (i === 16 || i === 17 || j === 18 || j === 19) c = i === 17 || j === 19 ? C.k : C.m2;
    else if (allumee) {
      const rideau = (i < 5 || (i > 28)) ? 1 : 0;
      c = rideau ? (((i + j) & 3) === 0 ? C.a2 : C.a3) : j < 4 ? C.a5 : C.a4;
      if (!rideau && hacher(i >> 2, j >> 2, graine) < .12) c = C.a3;
    } else {
      // Vitre éteinte : elle reflète le néon d'en face, en biais
      const d = (i + j * .7 + graine) % 23;
      c = d < 3 ? C.v4 : j < 3 ? C.v3 : C.v1;
    }
    t.pt(x + i, y + j, c);
  }
  if (allumee) {
    // Quelqu'un derrière le rideau, une fois sur trois
    if (hacher(graine, 1, 5) < .35) {
      const cx = x + 8 + Math.round(hacher(graine, 2, 5) * 6);
      balayerDisque(cx, y + 24, 3, (yy, a, b) => t.hl(a, b, yy, C.a2));
      for (let j = 28; j < 40; j++) t.hl(cx - 5 + (j < 30 ? 2 : 0), cx + 5 - (j < 30 ? 2 : 0), y + j, C.a2);
    }
    halo(t, x + 17, y + 20, 34, 30, C.a4, .2, 1.6);
  }
}

// Un escalier de secours : plates-formes en caillebotis, garde-corps, volées
// de marches en biais, échelle du bas relevée.
function escalierSecours(t, fx) {
  for (const y of [80, 138, 196]) {
    // Ombre portée sur le mur
    for (let j = 1; j < 8; j++) for (let i = 8; i < 134; i++) t.teinte(fx + i + 3, y + j + 3, PAL, C.k, .35);
    // Plate-forme
    for (let i = 8; i < 132; i++) { t.pt(fx + i, y - 1, C.k); t.pt(fx + i, y, C.m6); t.pt(fx + i, y + 1, (i & 1) ? C.m4 : C.m3); t.pt(fx + i, y + 2, C.m2); t.pt(fx + i, y + 3, C.k); }
    // Garde-corps
    for (let i = 8; i < 132; i++) { t.pt(fx + i, y - 17, C.k); t.pt(fx + i, y - 16, C.m5); t.pt(fx + i, y - 15, C.m2); t.pt(fx + i, y - 14, C.k); t.pt(fx + i, y - 8, C.m3); t.pt(fx + i, y - 7, C.k); }
    for (let i = 8; i < 133; i += 8) for (let j = -14; j < -1; j++) { t.pt(fx + i, y + j, C.k); t.pt(fx + i + 1, y + j, C.m3); }
    // Consoles sous la plate-forme
    for (const i of [14, 124]) t.ligne(fx + i, y + 3, fx + i + (i < 50 ? -6 : 6), y + 14, C.k);
    // Volée de marches vers le palier du dessous
    if (y < 196) {
      for (let k = 0; k <= 56; k++) {
        const sx = fx + 26 + k * 1.5, sy = y + 3 + k;
        t.pt(sx, sy, C.k); t.pt(sx + 1, sy, C.m4); t.pt(sx + 2, sy, C.k);
        t.pt(sx + 14, sy, C.k); t.pt(sx + 15, sy, C.m4); t.pt(sx + 16, sy, C.k);
        if (k % 5 === 2) { t.hl(Math.round(sx + 1), Math.round(sx + 14), sy, C.m5); t.hl(Math.round(sx + 1), Math.round(sx + 14), sy + 1, C.k); }
      }
    } else {
      // Échelle relevée
      for (let j = 4; j < 34; j++) { t.pt(fx + 112, y + j, C.m3); t.pt(fx + 122, y + j, C.m3); if (j % 5 === 0) t.hl(fx + 112, fx + 122, y + j, C.m2); }
    }
  }
}

function clim(t, x, y) {
  ombreSol(t, x + 17, y + 23, 18, 3, .4);
  for (let j = -1; j < 21; j++) for (let i = -1; i < 31; i++) {
    let c;
    if (i < 0 || j < 0 || i > 29 || j > 19) c = C.k;
    else if (j < 3) c = j === 0 ? C.m7 : C.m6;
    else if (i > 3 && i < 26 && j > 5 && j < 17) c = (i % 3 === 0) ? C.m2 : C.m4;
    else c = i > 26 ? C.m4 : C.m5;
    t.pt(x + i, y + j, c);
  }
  // Rouille qui coule
  for (let j = 20; j < 34; j++) if (hacher(j, x, 1) > .3) t.teinte(x + 24, y + j, PAL, C.t3, .5 * (1 - (j - 20) / 14));
  t.hl(x + 2, x + 27, y + 21, C.m1);
}

// Linge accroché au fil (il se balance un peu au vent : dessiné à l'image).
const LINGE_SP = {
  chemise: ['kkk..kkk', 'kcckkcck', 'kccCCcck', '.kcCCck.', '.kcCCck.', '.kcccck.', '.kcccck.', '.kkkkkk.'],
  tshirt: ['kkk..kkk', 'kcckkcck', 'kccccccck', '.kcccck.', '.kcccck.', '.kcccck.', '.kkkkkk.'],
  pantalon: ['kkkkkk', 'kccCck', 'kccCck', 'kcckck', 'kcckck', 'kcckck', 'kcckck', 'kcckck', 'kkkkkk'],
  chaussette: ['kkk', 'kck', 'kck', 'kck', 'kcck', 'kkkk'],
  drap: ['kkkkkkkkkk', 'kccccccCck', 'kccccccCck', 'kccccccCck', 'kccccccCck', 'kccccccCck', 'kccccccCck', 'kccccccCck', 'kkkkkkkkkk']
};
const spLinge = {};
for (const [, , g, c] of LINGE) spLinge[g + c] = spriteDe(LINGE_SP[g], { k: C.k, c, C: PAL.teinter(c, C.w3, .5, 0, 0) });

function peindreBoutique(t, B) {
  const y0 = 178, h = 60;
  // Encadrement
  for (let j = -3; j < h; j++) for (let i = -3; i < B.l + 3; i++) {
    if (i >= 0 && i < B.l && j >= 0) continue;
    t.pt(B.x + i, y0 + j, (i === -3 || i === B.l + 2 || j === -3) ? C.k : C.s5);
  }
  // Rideau de fer : tôle ondulée, coffre en haut, poignée en bas
  const bas = B.ouvert ? 20 : h;
  for (let j = 0; j < bas; j++) for (let i = 0; i < B.l; i++) {
    const o = j % 5;
    let v = o === 0 ? 74 : o === 1 ? 62 : o === 4 ? 30 : 46;
    v += (fbm((B.x + i) * .05, (y0 + j) * .05, 2, 7) - .5) * 14 - (j < 6 ? -10 : 0);
    t.pt(B.x + i, y0 + j, METAL.tramer(v * .92, v * .9, v * 1.08, B.x + i, y0 + j, 2));
  }
  for (let i = 0; i < B.l; i++) { t.pt(B.x + i, y0 + bas - 1, C.k); t.pt(B.x + i, y0 + bas - 2, C.m5); }
  t.rect(B.x + B.l / 2 - 6, y0 + bas - 5, 12, 2, C.m6); t.hl(B.x + B.l / 2 - 6, B.x + B.l / 2 + 5, y0 + bas - 3, C.k);
  if (B.ouvert) {
    // Le bar ouvert sous le rideau à moitié levé
    vitrine(t, { x: B.x, l: B.l, r: B.r }, y0 + bas + 6, h - bas - 6, 'bar');
    // Pas d'auvent ici : on enlève l'auvent dessiné par vitrine() en repeignant le bas du rideau
    for (let j = bas; j < bas + 6; j++) for (let i = -4; i < B.l + 4; i++) t.pt(B.x + i, y0 + j, j === bas ? C.k : C.m1);
    halo(t, B.x + B.l / 2, y0 + h + 4, B.l * .7, 22, C.a4, .45, 1.2, y0 + h);
  }
  // Caisson de l'enseigne
  t.rect(B.x + 4, 158, B.l - 8, 18, C.k); t.rect(B.x + 5, 159, B.l - 10, 16, C.m1); t.hl(B.x + 5, B.x + B.l - 6, 159, C.m3);
}

// Un tag à la bombe : contour noir épais, remplissage, reflet, coulures.
function tag(t, txt, x, y, s, c, c2, graine) {
  const pts = [];
  const larg = glyphes3x5(txt, (gx, gy) => pts.push([gx, gy]));
  const x0 = Math.round(x - larg * s / 2);
  const dy = gx => Math.round(Math.sin(gx * .9 + graine) * 1.5);
  for (const [gx, gy] of pts) t.rect(x0 + gx * s - 2, y + gy * s - 2 + dy(gx), s + 4, s + 4, C.k);
  for (const [gx, gy] of pts) t.rect(x0 + gx * s, y + gy * s + dy(gx), s, s, gy < 2 ? c2 : c);
  for (const [gx, gy] of pts) if (gy === 4 && hacher(gx, 0, graine) > .55) {
    const l = 4 + Math.round(hacher(gx, 1, graine) * 12);
    for (let j = 0; j < l; j++) t.pt(x0 + gx * s + 1, y + 5 * s + dy(gx) + j, j === l - 1 ? c2 : c);
  }
}

// La porte n°42 : porte d'acier sous une marquise, judas, deux marches.
function peindrePorte(t) {
  const { x, y, l, h } = PORTE;
  // Renfoncement
  for (let j = -8; j < h; j++) for (let i = -8; i < l + 8; i++) {
    const bord = i < 0 || i >= l || j < 0;
    if (!bord) continue;
    t.pt(x + i, y + j, i === -8 || i === l + 7 || j === -8 ? C.k : (i < 0 ? C.s6 : i >= l ? C.s3 : C.s5));
  }
  for (let j = 0; j < h; j++) for (let i = 0; i < l; i++) {
    let v = 40 + (i < 3 ? 12 : 0) + (fbm((x + i) * .1, (y + j) * .1, 2, 42) - .5) * 8;
    const panneau = (i > 7 && i < l - 8) && ((j > 8 && j < 46) || (j > 54 && j < h - 10));
    if (panneau) v += (i === 8 || j === 9 || j === 55) ? -12 : (i === l - 9 || j === 45 || j === h - 11) ? 10 : 4;
    let c = PAL.tramer(v * 1.1, v * .62, v * .7, x + i, y + j, 2);
    if (i === 0 || i === l - 1) c = C.k;
    t.pt(x + i, y + j, c);
  }
  // Judas, poignée, numéro
  balayerDisque(x + l / 2, y + 30, 2, (yy, a, b) => t.hl(a, b, yy, C.k)); t.pt(x + l / 2, y + 29, C.m6);
  t.rect(x + l - 14, y + 56, 6, 3, C.d4); t.hl(x + l - 14, x + l - 9, y + 59, C.d1);
  // Marches
  for (let k = 0; k < 2; k++) {
    const yy = y + h + k * 4;
    t.hl(x - 10 - k * 4, x + l + 9 + k * 4, yy, C.s7);
    for (let j = 1; j < 4; j++) t.hl(x - 10 - k * 4, x + l + 9 + k * 4, yy + j, j === 3 ? C.k : C.s4);
  }
  // Marquise
  for (let i = -14; i < l + 14; i++) { t.pt(x + i, y - 18, C.k); t.pt(x + i, y - 17, C.m5); t.pt(x + i, y - 16, C.m3); t.pt(x + i, y - 15, C.k); }
  for (const i of [-10, l + 9]) t.ligne(x + i, y - 15, x + (i < 0 ? -2 : l + 1), y - 4, C.k);
}

function peindreFond() {
  const t = new Toile(W, H);
  peindreFacades(t);
  // Fenêtres (les vivantes sont peintes éteintes ici : un calque les allume)
  const vivantes = new Set(FENETRES_VIVANTES.map(([x, y]) => x + ',' + y));
  for (let x = 20; x < W; x += 75) for (const y of [26, 84, 142]) {
    if (x > 820 && y > 100) continue;
    if (y < BLOCS.find(b => b[0] <= x && b[1] > x)[2] + 8) continue;
    fenetre(t, x, y, !vivantes.has(x + ',' + y) && hacher(x, y, 3) < .3, x * 7 + y);
  }
  for (const fx of ESCALIERS) escalierSecours(t, fx);
  for (const [x, y] of CLIMS) clim(t, x, y);
  // Fils électriques (le linge est posé à chaque image)
  for (const k of [0, 1]) for (let x = 0; x < W; x++) { const y = fil(k, x); t.pt(x, y, C.k); if (x % 3 === 0) t.pt(x, y + 1, C.m1); }
  // Boutiques, tags
  for (const B of BOUTIQUES) peindreBoutique(t, B);
  tag(t, 'KIRKITO TE VOIT', 250, 200, 4, C.o3, C.o4, 1);
  tag(t, "T'ES MORT", 720, 196, 4, C.g3, C.g4, 2);
  // La couronne du gang, au pochoir, en bleu roi et or
  for (const [cx, cy] of [[470, 150], [24, 150]]) {
    const L = ['y.y.y', 'yyyyy', 'bbbbb'];
    for (let j = 0; j < 3; j++) for (let i = 0; i < 5; i++) if (L[j][i] !== '.') t.rect(cx + i * 3, cy + j * 3, 3, 3, L[j][i] === 'y' ? C.d4 : C.b3);
  }
  peindrePorte(t);
  // Trottoir : dalles de béton en perspective, bordure de granit
  const M = new Uint8Array(W * H).fill(HORS);
  for (let y = TROTTOIR; y < BORDURE; y++) {
    const k = (y - TROTTOIR) / (BORDURE - TROTTOIR);
    for (let x = 0; x < W; x++) {
      const s = .55 + k * .45, u = 480 + (x - 480) / s;
      const jx = ((u % 56) + 56) % 56 < 1 / s, jy = y === TROTTOIR || y === TROTTOIR + 18 || y === TROTTOIR + 38;
      const id = Math.floor(u / 56), rg = y < TROTTOIR + 18 ? 0 : y < TROTTOIR + 38 ? 1 : 2;
      let v = 44 + (hacher(id, rg, 31) - .5) * 10 + (fbm(x * .09, y * .2, 3, 32) - .5) * 12 - k * 4;
      let type = CORPS;
      if (jx || jy) { v *= .5; type = JOINT; }
      else if (y === TROTTOIR + 1 || y === TROTTOIR + 19 || y === TROTTOIR + 39) { v += 10; type = ARETE; }
      if (Math.abs(fbm(x * .05, y * .1, 3, 33) - .5) < .012) { v *= .6; type = JOINT; }
      t.px[y * W + x] = PAVE.tramer(v * .9, v * .86, v * 1.1, x, y, 2);
      M[y * W + x] = type;
    }
  }
  // Bordure et caniveau
  for (let x = 0; x < W; x++) {
    const c = [C.k, C.s8, C.s7, C.s5, C.s4, C.s3, C.s1, C.k, C.s1, C.s2];
    for (let j = 0; j < c.length; j++) { t.pt(x, BORDURE + j, x % 64 === 0 && j > 0 && j < 6 ? C.s2 : c[j]); M[(BORDURE + j) * W + x] = j === 1 ? ARETE : j === 7 ? JOINT : CORPS; }
  }
  // La chaussée : bitume à gros grain, mouillé
  const Y0 = BORDURE + 10;
  for (let y = Y0; y < H; y++) for (let x = 0; x < W; x++) {
    const g1 = hacher(x, y, 51), g2 = fbm(x * .25, y * .4, 2, 52), g3 = fbm(x * .015, y * .04, 3, 53);
    let v = 30 + (g2 - .5) * 10 + (g3 - .5) * 14 - lisse(Y0, H, y) * 6;
    let type = CORPS;
    if (g1 > .93) { v += 9; type = ARETE; } else if (g1 < .05) { v -= 6; type = JOINT; }
    // Rapiéçages : des plaques de bitume plus neuves, plus noires
    if (fbm(x * .02, y * .05, 2, 54) > .64) v -= 6;
    if (Math.abs(fbm(x * .03, y * .08, 3, 55) - .5) < .01) { v *= .5; type = JOINT; }
    t.px[y * W + x] = PAVE.tramer(v * .86, v * .84, v * 1.12, x, y, 2);
    M[y * W + x] = type;
  }
  // Marquage jaune usé au milieu de la chaussée
  for (let x = 40; x < W; x += 120) for (let y = 468; y < 474; y++) for (let i = 0; i < 60; i++) {
    if (fbm((x + i) * .15, y * .3, 2, 56) < .38) continue;
    t.pt(x + i, y, y === 468 ? C.y3 : y === 473 ? C.y1 : C.y2);
    M[y * W + x + i] = y === 468 ? ARETE : CORPS;
  }
  // Plaque d'égout
  balayerEllipse(EGOUT.x, EGOUT.y, 30, 8, (y, a, b) => { t.hl(a, b, y, C.k); for (let x = a; x <= b; x++) M[y * W + x] = HORS; });
  balayerEllipse(EGOUT.x, EGOUT.y - 1, 27, 6, (y, a, b) => { for (let x = a; x <= b; x++) t.pt(x, y, (x - EGOUT.x) % 6 === 0 ? C.m0 : y < EGOUT.y - 3 ? C.m4 : C.m2); });
  // Ombre au pied des façades
  for (let y = TROTTOIR; y < TROTTOIR + 14; y++) for (let x = 0; x < W; x++) t.teinte(x, y, PAL, C.k, .45 * (1 - (y - TROTTOIR) / 14));
  // Flaques
  for (const f of FLAQUES) flaque(t, M, f.cx, f.cy, f.rx, f.ry, f.cx, TROTTOIR);
  // Taches d'huile irisées et traces de pneus sur la chaussée
  for (const [cx, cy, r] of [[380, 420, 22], [700, 380, 16], [90, 500, 18]]) for (let y = cy - r; y <= cy + r; y++) for (let x = cx - r * 2; x <= cx + r * 2; x++) {
    const d = ((x - cx) / (r * 2)) ** 2 + ((y - cy) / (r * .5)) ** 2 + (fbm(x * .1, y * .2, 2, cx) - .5) * .7;
    if (d >= 1 || M[y * W + x] === HORS) continue;
    const b = (d * 3 + fbm(x * .2, y * .3, 2, cy)) % 1;
    t.pt(x, y, d > .85 ? C.s1 : b < .2 ? C.u1 : b < .35 ? C.c0 : b < .45 ? C.g0 : C.s0); M[y * W + x] = FLAQUE;
  }
  for (const y0 of [360, 392, 530, 562]) for (let x = 0; x < W; x++) { const y = y0 + Math.round(Math.sin(x * .004 + y0) * 4); if (fbm(x * .05, y0, 2, 57) > .45) { t.teinte(x, y, PAL, C.k, .35); t.teinte(x, y + 1, PAL, C.k, .25); } }
  // Déchets : papiers, canettes, un sac poubelle crevé
  for (let i = 0; i < 30; i++) {
    const x = Math.round(20 + hacher(i, 1, 66) * 920), y = Math.round(TROTTOIR + 16 + hacher(i, 2, 66) ** .8 * (H - TROTTOIR - 22));
    if (M[y * W + x] === FLAQUE || M[y * W + x] === HORS) continue;
    const s = 1 + (y - TROTTOIR) / (H - TROTTOIR);
    if (i % 3 === 0) { t.pt(x, y, C.c3); t.pt(x + 1, y, C.w2); t.pt(x + 2, y, C.c2); t.hl(x, x + 2, y + 1, C.k); }
    else { const l = Math.round(4 * s); t.hl(x, x + l, y, C.w1); t.hl(x + 1, x + l - 1, y - 1, C.w2); t.hl(x, x + l, y + 1, C.s1); }
  }
  // Lumière des boutiques et de la porte au sol, et leurs reflets
  for (const B of BOUTIQUES) {
    lumiere(t, M, B.x + B.l / 2, TROTTOIR + 4, B.l * .7, 40, B.c, .3);
    refletSol(t, M, B.x + B.l / 2, TROTTOIR + 2, B.l * .55, 170, B.c, .32, B.x);
  }
  lumiere(t, M, BOUTIQUES[2].x + 60, TROTTOIR + 6, 80, 40, C.a4, .5);
  lumiere(t, M, PORTE.x + PORTE.l / 2, TROTTOIR + 6, 70, 30, C.p3, .5);
  refletSol(t, M, PORTE.x + PORTE.l / 2, TROTTOIR + 2, 40, 160, C.p3, .26, 9);
  // Le lampadaire au sodium (le mât ; sa lumière est un calque)
  const L = LAMPE, yt = L.base - L.h;
  ombreSol(t, L.x + 4, L.base + 1, 16, 4, .6);
  for (let j = 0; j < 12; j++) for (let i = -6; i <= 6; i++) { const w = 6 - (j > 2 && j < 9 ? 1 : 0); if (Math.abs(i) > w) continue; t.pt(L.x + i, L.base - j, i === -w || j === 0 ? C.k : i >= w - 1 ? C.m4 : C.m2); }
  for (let y = yt; y < L.base - 11; y++) { t.pt(L.x - 2, y, C.k); t.pt(L.x - 1, y, C.m1); t.pt(L.x, y, C.m2); t.pt(L.x + 1, y, C.m4); t.pt(L.x + 2, y, C.k); }
  for (let i = 0; i <= 30; i++) { const yy = Math.round(yt - Math.sin(i / 30 * Math.PI * .5) * 8); t.pt(L.x + i, yy - 1, C.k); t.pt(L.x + i, yy, C.m4); t.pt(L.x + i, yy + 1, C.m1); t.pt(L.x + i, yy + 2, C.k); }
  const hx = L.x + 30, hy = yt - 2;
  balayerPoly([[hx - 10, hy], [hx + 10, hy], [hx + 7, hy - 7], [hx - 7, hy - 7]], (yy, a, b) => { for (let x = a; x <= b; x++) t.pt(x, yy, x === a || x === b || yy === hy - 7 ? C.k : C.m3); });
  // Des affichettes « RECHERCHÉ » sur le mât, ternies par la pluie
  t.rect(L.x - 6, 236, 12, 14, C.k); t.rect(L.x - 5, 237, 10, 12, C.w1); t.rect(L.x - 3, 239, 6, 5, C.s5); t.hl(L.x - 4, L.x + 3, 246, C.s5);

  // Calques
  const cq = {};
  cq.lampe = calque(t, tt => { tt.hl(hx - 7, hx + 7, hy, C.y1); tt.hl(hx - 6, hx + 6, hy + 1, C.y0); }, tt => {
    tt.hl(hx - 7, hx + 7, hy, C.y3); tt.hl(hx - 6, hx + 6, hy + 1, C.y4); tt.hl(hx - 5, hx + 5, hy + 2, C.y3);
    halo(tt, hx, hy + 2, 30, 16, C.y3, .55);
    balayerPoly([[hx - 7, hy + 3], [hx + 7, hy + 3], [hx + 70, 318], [hx - 70, 318]], (yy, a, b) => {
      const f = (yy - hy) / (318 - hy);
      for (let xx = a; xx <= b; xx++) {
        const bord = Math.abs(xx - hx) / (7 + 63 * f);
        if (((xx + yy) & 1) && f < .5) continue;
        const m = M[yy * W + xx];
        tt.teinte(xx, yy, PAL, C.y4, .2 * (1 - bord * bord) * (1 - f * .3) * (m === HORS ? 1 : m === JOINT ? .4 : 1.1));
      }
    });
    lumiere(tt, M, hx - 10, 314, 150, 44, C.y3, .5, 1.1);
    refletSol(tt, M, hx, 308, 26, 292, C.y3, .4, 3);
  });
  cq.enseignes = BOUTIQUES.map(B => calque(t, tt => neon(tt, B.nom, B.x + B.l / 2, 160, 2, B.r, { allume: false, grand: true }),
    tt => neon(tt, B.nom, B.x + B.l / 2, 160, 2, B.r, { halo: 9, force: .5, grand: true })));
  cq.porte = calque(t, tt => neon(tt, 'N°42', 880, 98, 3, NEONS.rose, { allume: false, grand: true }), tt => {
    neon(tt, 'N°42', 880, 98, 3, NEONS.rose, { halo: 9, force: .55, grand: true });
    // La lampe au-dessus de la porte, sous la marquise
    tt.hl(PORTE.x + 20, PORTE.x + PORTE.l - 21, PORTE.y - 14, C.p4); tt.hl(PORTE.x + 22, PORTE.x + PORTE.l - 23, PORTE.y - 13, C.p3);
    halo(tt, PORTE.x + PORTE.l / 2, PORTE.y + 10, 50, 40, C.p3, .35, 1.2, PORTE.y - 13);
  });
  cq.fenetres = FENETRES_VIVANTES.map(([x, y]) => calque(t, null, tt => fenetre(tt, x, y, true, x * 7 + y)));
  return { t, cq, M };
}

// ---------------------------------------------------------------------------
// Ce qui bouge
// ---------------------------------------------------------------------------
// Le chat noir sur le palier du bas de l'escalier de secours : il remue la
// queue, cligne des yeux, tourne la tête de temps en temps.
const CHAT = [0, 1].map(tete => spriteDe(tete ? [
  '..........k.k.',
  '..........kkk.',
  '.........kkykk',
  '..kkkkkkkkkkk.',
  '.kkkkkkkkkkk..',
  '.kkkkkkkkkk...',
  '..k.k...k.k...'
] : [
  '...........k.k',
  '...........kkk',
  '..........kyky',
  '..kkkkkkkkkkk.',
  '.kkkkkkkkkkk..',
  '.kkkkkkkkkk...',
  '..k.k...k.k...'
], { k: C.k, y: C.y3 }));
function chat(t, temps) {
  const x = 476, y = 196 - 7;
  const tete = (temps % 7) > 5.6 ? 1 : 0, s = CHAT[tete];
  t.sprite(s, x, y);
  // Clignement
  if (temps % 4 < .15) for (let i = 0; i < s.l; i++) if (s.px[2 * s.l + i] === C.y3) t.pt(x + i, y + 2, C.k);
  // Reflet de la lune... non : du néon, sur le dos
  t.hl(x + 3, x + 8, y + 3, C.m2);
  // Queue qui ondule
  const q = Math.sin(temps * 2.5);
  for (let k = 0; k < 8; k++) t.pt(x + 1 - Math.round(k * .5), y + 4 - k + Math.round(q * k * .35), C.k);
}
// Gouttes qui tombent des climatiseurs.
function gouttesClims(t, temps) {
  CLIMS.forEach(([x, y], i) => {
    const ph = (temps * .8 + i * .37) % 1, gy = y + 22 + ph * ph * 120;
    if (gy < TROTTOIR) { t.pt(x + 24, Math.round(gy), C.e5); t.pt(x + 24, Math.round(gy) + 1, C.e4); }
  });
}
function linge(t, temps) {
  for (const [x, k, g, c] of LINGE) {
    const s = spLinge[g + c], y = fil(k, x + 4) + 1;
    const bal = Math.round(Math.sin(temps * 1.6 + x * .1) * 1.4);
    // Un balancement : le bas du linge bouge, pas le haut
    for (let j = 0; j < s.h; j++) {
      const d = Math.round(bal * j / s.h);
      for (let i = 0; i < s.l; i++) { const p = s.px[j * s.l + i]; if (p) t.pt(x + i + d, y + j, p); }
    }
    t.pt(x + 1, y - 1, C.m6); t.pt(x + s.l - 2, y - 1, C.m6);   // pinces
  }
}

export function creer() {
  const { t: FOND, cq, M } = peindreFond();
  const t = new Toile(W, H);
  const surSol = (x, y) => { const m = M[y * W + x]; return m !== HORS; };
  function image(temps) {
    t.copier(FOND);
    // Lampadaire au faux contact
    const allume = (Math.sin(temps * 23) + Math.sin(temps * 7.3)) > -.4;
    if (!allume) eteindre(t, cq.lampe);
    // Enseignes qui grésillent chacune à son rythme
    BOUTIQUES.forEach((B, i) => { if (Math.sin(temps * B.f) + Math.sin(temps * B.f * 2.7) < -1.3) eteindre(t, cq.enseignes[i]); });
    if (Math.sin(temps * 19) > .97) eteindre(t, cq.porte);
    // Fenêtres qui s'allument et s'éteignent
    FENETRES_VIVANTES.forEach(([, , f], i) => { if ((temps + f) % f >= f * .45) eteindre(t, cq.fenetres[i]); });
    linge(t, temps);
    chat(t, temps);
    gouttesClims(t, temps);
    for (const f of FLAQUES) ondes(t, temps, f, 4, f.cx);
    vapeur(t, temps, EGOUT.x, EGOUT.y - 4);
    pluie(t, temps, { sol: TROTTOIR });
    eclaboussures(t, temps, { y0: TROTTOIR + 4, sol: surSol, n: 50 });
    return t;
  }
  return { image };
}
