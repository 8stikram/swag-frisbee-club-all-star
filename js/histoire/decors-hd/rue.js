// ---------------------------------------------------------------------------
// AEROPOLIS LA NUIT — LA RUE DES ÉTOILES NOIRES, en pixel art HD (salle 4).
// Trois écrans de large (2880 × 600) : la caméra suit le héros vers la droite.
//
//   x 0–960      la rue d'origine : RAMEN, TATOO, BAR 24H (ouvert), ARCADE,
//                deux escaliers de secours, le lampadaire au sodium (520) ;
//   x 960–1960   le pâté suivant : LAVOMATIC (ouvert, hublots qui tournent),
//                PRÊTEUR SUR GAGES (vitrine à barreaux), PHARMA et sa croix
//                verte en potence, un escalier de secours à balcon fleuri,
//                la cabine téléphonique, le 2e lampadaire (1400), la lowrider
//                bleu et or du gang garée le long du trottoir ;
//   x 1960–2880  les « Étoiles Noires » : le terrain vague derrière un
//                grillage (fût enflammé, poubelles), le 3e lampadaire qui
//                agonise (2140), le garage au rideau tagué « KIRKITO TE
//                VOIT », le TABAC, la borne d'incendie, et tout au bout le
//                vieux bâtiment du n°42 : la sortie.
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
//  - les fenêtres ambrées, qui s'allument et s'éteignent ;
//  - plus loin : deux autres lampadaires au sodium (1400 franc, 2140 qui
//    agonise), le blanc-cyan froid du LAVOMATIC, la croix verte de la
//    pharmacie qui clignote, l'ambre faible du PRÊTEUR, le fût enflammé
//    ORANGE du terrain vague (il vacille à travers le grillage), l'ampoule
//    en cage au-dessus du garage.
// La chaussée est mouillée : c'est elle qui reflète. Elle reste sombre au
// milieu, pour que les persos s'en détachent.
//
// LES MATIÈRES : brique rouge sombre (rangs, mortier, suie sous les
// fenêtres) ; béton en panneaux tachés de coulures ; fer noir des escaliers ;
// tôle ondulée des rideaux ; dalles du trottoir ; bitume à gros grain avec
// marquage jaune usé ; fonte de la plaque d'égout ; grillage en losanges et
// barbelés ; tôle peinte bleu roi et or de la lowrider, chromes dorés.
// ---------------------------------------------------------------------------
import { Toile, fbm, hacher, lisse, balayerDisque, balayerEllipse, balayerPoly, spriteDe, glyphes3x5 } from '../../render/pixelart.js';
import {
  H, PAL, C, CIEL, PIERRE, BRIQUE, PAVE, METAL, NEONS, JOINT, ARETE, CORPS, HORS, FLAQUE,
  calque, eteindre, halo, ombreSol, texte, neon, tours, lumiere, refletSol, flaque, ondes,
  pluie, eclaboussures, vapeur, vitrine
} from './centreville.js';

// Ce dont le jeu se sert (BORNES et OBSTACLES : les PIEDS ; SORTIE, BAR : le centre du perso)
export const LARGEUR = 2880;
export const BORNES = [50, 254, 2830, 588];
export const SORTIE = [2700, 196, 2810, 228];
export const BAR = [620, 214];
export const LAMPES = [520, 1400, 2140];
export const LOWRIDER = [1080, 1250];
export const OBSTACLES = [
  [1078, 318, 1252, 342],   // la lowrider garée le long du trottoir
  [1862, 244, 1906, 262],   // la cabine téléphonique
  [2570, 252, 2594, 266],   // la borne d'incendie
];
const W = LARGEUR;

const TROTTOIR = 240, BORDURE = 298;           // trottoir de 240 à 298, puis la chaussée
// Les immeubles : [x0, x1, haut, matière]
const BLOCS = [[0, 150, 0, 'brique'], [150, 300, 24, 'beton'], [300, 450, 0, 'brique'], [450, 600, 12, 'beton'], [600, 750, 0, 'brique'], [750, 960, 30, 'beton'],
  [960, 1160, 18, 'brique'], [1160, 1280, 0, 'beton'], [1280, 1460, 8, 'brique'], [1460, 1620, 26, 'beton'], [1620, 1800, 0, 'brique'], [1800, 1960, 14, 'beton'],
  [1960, 2180, 0, 'vide'], [2180, 2460, 6, 'brique'], [2460, 2630, 20, 'beton'], [2630, 2880, 30, 'beton']];
const blocDe = x => BLOCS.find(b => b[0] <= x && b[1] > x) || BLOCS[BLOCS.length - 1];
const VIDE = { x0: 1960, x1: 2180 };
const GARAGE = { x: 2220, l: 200, y: 150 };
const BOUTIQUES = [
  { x: 30, l: 120, nom: 'RAMEN', r: NEONS.rouge, c: C.o3, f: 3.1 },
  { x: 330, l: 120, nom: 'TATOO', r: NEONS.violet, c: C.u3, f: 5.7 },
  { x: 560, l: 120, nom: 'BAR 24H', r: NEONS.cyan, c: C.c3, f: 4.3, ouvert: true },
  { x: 800, l: 130, nom: 'ARCADE', r: NEONS.rose, c: C.p3, f: 6.1 },
  { x: 1000, l: 140, nom: 'LAVOMATIC', r: NEONS.cyan, c: C.c4, f: 7.7, genre: 'laverie' },
  { x: 1300, l: 130, nom: 'GAGES', r: NEONS.jaune, c: C.a4, f: 2.9, genre: 'gages' },
  { x: 1640, l: 120, nom: 'PHARMA', r: NEONS.vert, c: C.g3, f: 8.3 },
  { x: 2480, l: 120, nom: 'TABAC', r: NEONS.rouge, c: C.o3, f: 4.9 }
];
const ESCALIERS = [150, 450, 1636];
const CLIMS = [[96, 140], [380, 84], [700, 140], [610, 26], [1010, 84], [1180, 140], [1330, 26], [1500, 84], [1850, 140], [2250, 84], [2520, 26], [2680, 84]];
const FENETRES_VIVANTES = [[95, 26, 9], [245, 84, 13], [395, 26, 7], [695, 84, 11], [770, 26, 17],
  [1070, 26, 8], [1220, 84, 12], [1520, 26, 10], [1745, 84, 14], [2270, 26, 9], [2495, 84, 15], [2795, 26, 11]];
const PORTE = { x: 2725, y: 136, l: 70, h: 104 };
const LAMPS = LAMPES.map(x => ({ x, base: 300, h: 170 }));
const EGOUTS = [{ x: 760, y: 560 }, { x: 1880, y: 540 }, { x: 2560, y: 570 }];
const FLAQUES = [{ cx: 200, cy: 430, rx: 80, ry: 12 }, { cx: 600, cy: 520, rx: 100, ry: 15 }, { cx: 420, cy: 336, rx: 54, ry: 8 }, { cx: 120, cy: 566, rx: 60, ry: 11 }, { cx: 880, cy: 390, rx: 46, ry: 9 }, { cx: 300, cy: 276, rx: 34, ry: 5 },
  { cx: 1040, cy: 440, rx: 90, ry: 13 }, { cx: 1450, cy: 356, rx: 70, ry: 10 }, { cx: 1700, cy: 480, rx: 80, ry: 12 }, { cx: 1260, cy: 560, rx: 60, ry: 10 }, { cx: 1560, cy: 276, rx: 30, ry: 5 },
  { cx: 2050, cy: 420, rx: 90, ry: 13 }, { cx: 2350, cy: 520, rx: 110, ry: 15 }, { cx: 2500, cy: 342, rx: 50, ry: 8 }, { cx: 2790, cy: 450, rx: 60, ry: 10 }, { cx: 2200, cy: 574, rx: 70, ry: 10 }];
// Les fils électriques : ils pendent d'un poteau à l'autre (tous les 960 px)
const fil = (k, x) => { const u = (x % 960) / 960; return k === 0 ? Math.round(62 + Math.sin(u * Math.PI) * 18) : Math.round(100 + Math.sin(u * Math.PI) * 14); };
const LINGE = [[300, 0, 'chemise', C.p3], [324, 0, 'chaussette', C.y3], [350, 0, 'pantalon', C.c2], [620, 0, 'tshirt', C.g3], [646, 0, 'drap', C.w2], [190, 1, 'tshirt', C.o3], [800, 1, 'chemise', C.b3],
  [1100, 0, 'drap', C.u3], [1130, 0, 'chaussette', C.p3], [1154, 0, 'chaussette', C.c3], [1520, 1, 'pantalon', C.b3], [1550, 1, 'tshirt', C.y3], [2310, 0, 'chemise', C.g3], [2336, 0, 'tshirt', C.d4], [2640, 1, 'drap', C.w2]];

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
  terrainVague(t);
  for (const [x0, x1, haut, mat] of BLOCS) {
    if (mat === 'vide') continue;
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
  for (const x of [148, 298, 598, 748, 1158, 1458, 1798, 2458, 2628]) for (let y = 0; y < TROTTOIR; y++) {
    if (y < blocDe(x)[2]) continue;
    t.pt(x - 2, y, C.k); t.pt(x - 1, y, C.m4); t.pt(x, y, C.m2); t.pt(x + 1, y, C.k);
    if (y % 40 === 10) { t.hl(x - 3, x + 2, y, C.k); t.hl(x - 2, x + 1, y + 1, C.m3); }
  }
  // Affiches déchirées collées sur la brique
  for (const [x, y, c, c2] of [[190, 120, C.y3, C.k], [470, 200, C.b3, C.d4], [702, 196, C.p3, C.w2], [6, 196, C.g3, C.k], [1170, 196, C.b3, C.d4], [1470, 120, C.y3, C.k], [1616, 196, C.o3, C.w2], [2196, 196, C.b3, C.d4], [2610, 120, C.p3, C.k], [2620, 200, C.y3, C.k]]) {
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
  if (B.genre === 'laverie') { laverie(t, B, y0, h); return caisson(t, B); }
  // Rideau de fer : tôle ondulée, coffre en haut, poignée en bas
  const bas = B.ouvert ? 20 : B.genre === 'gages' ? 14 : h;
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
  if (B.genre === 'gages') gages(t, B, y0 + bas, h - bas);
  caisson(t, B);
}
// Caisson de l'enseigne
function caisson(t, B) {
  t.rect(B.x + 4, 158, B.l - 8, 18, C.k); t.rect(B.x + 5, 159, B.l - 10, 16, C.m1); t.hl(B.x + 5, B.x + B.l - 6, 159, C.m3);
}

// Le LAVOMATIC, ouvert toute la nuit : néons blancs au plafond, carrelage
// blanc-bleu, une rangée de machines à hublots (le linge tourne : voir
// hublots()), un type assis qui attend son essorage.
const HUBLOTS = [];
function laverie(t, B, y0, h) {
  for (let j = -3; j < h; j++) for (let i = -3; i < B.l + 3; i++) {
    if (i >= 0 && i < B.l && j >= 0) continue;
    t.pt(B.x + i, y0 + j, (i === -3 || i === B.l + 2 || j === -3) ? C.k : C.s5);
  }
  for (let j = 0; j < h; j++) for (let i = 0; i < B.l; i++) {
    const x = B.x + i, y = y0 + j, k = j / h;
    // Carrelage clair, éclairé d'en haut
    let c = PAL.tramer(196 - k * 60, 214 - k * 56, 232 - k * 40, x, y, 1.6);
    if (i % 8 === 0 || j % 8 === 3) c = PAL.tramer(150 - k * 50, 170 - k * 50, 196 - k * 40, x, y, 1.6);
    if (j < 2) c = j === 0 ? C.m2 : C.w3;              // le tube au plafond
    t.pt(x, y, c);
  }
  // Les machines : façades blanches, hublot sombre, voyant
  const yb = y0 + h - 4;
  for (let mx = B.x + 6; mx + 22 <= B.x + B.l - 4; mx += 24) {
    for (let j = 0; j < 30; j++) for (let i = 0; i < 22; i++) {
      let c = j < 5 ? (j === 0 ? C.w3 : C.w2) : i > 18 ? C.w1 : C.w2;
      if (i === 0 || i === 21 || j === 29) c = C.m3;
      if (j === 5) c = C.m5;
      t.pt(mx + i, yb - 30 + j, c);
    }
    t.pt(mx + 3, yb - 28, (mx / 24) & 1 ? C.g3 : C.o3); t.hl(mx + 12, mx + 18, yb - 28, C.m4);
    const cx = mx + 11, cy = yb - 14;
    balayerDisque(cx, cy, 8, (yy, a, b) => t.hl(a, b, yy, C.m4));
    balayerDisque(cx, cy, 7, (yy, a, b) => t.hl(a, b, yy, C.k));
    balayerDisque(cx, cy, 6, (yy, a, b) => { for (let x = a; x <= b; x++) t.pt(x, yy, yy < cy - 2 ? C.e3 : C.e2); });
    t.pt(cx - 3, cy - 3, C.w3); t.pt(cx - 2, cy - 4, C.c4);
    HUBLOTS.push([cx, cy]);
  }
  // Le client qui attend, assis sur le banc, absorbé par son téléphone
  const px = B.x + B.l - 22;
  balayerDisque(px, yb - 40, 3, (yy, a, b) => t.hl(a, b, yy, C.s3));
  for (let j = -36; j < -30; j++) t.hl(px - 5, px + 5, yb + j, C.s3);
  t.pt(px - 3, yb - 40, C.c4);
  // Reflets en biais sur la vitre, montants
  for (let j = 0; j < h; j++) for (let i = 0; i < B.l; i++) {
    const d = (i + j * .8 + B.x) % 37;
    if (d < 2) t.teinte(B.x + i, y0 + j, PAL, C.w3, .5);
  }
  for (let i = 46; i < B.l - 10; i += 46) for (let j = 0; j < h; j++) { t.pt(B.x + i, y0 + j, C.m1); t.pt(B.x + i + 1, y0 + j, C.m3); }
  t.hl(B.x - 2, B.x + B.l + 1, y0 + h, C.s6); t.hl(B.x - 2, B.x + B.l + 1, y0 + h + 1, C.s2);
  halo(t, B.x + B.l / 2, y0 + h + 4, B.l * .7, 22, C.c4, .4, 1.2, y0 + h);
}
// Le linge qui tourne dans les hublots
function hublots(t, temps) {
  const cols = [C.p3, C.y3, C.b4, C.g3, C.o4];
  HUBLOTS.forEach(([cx, cy], i) => {
    const v = i === 2 ? 14 : 5 + i;                  // une machine essore
    for (let k = 0; k < 3; k++) {
      const a = temps * v + k * 2.1 + i;
      const x = Math.round(cx + Math.cos(a) * 3), y = Math.round(cy + 1 + Math.sin(a) * 3);
      t.rect(x - 1, y - 1, 2, 2, cols[(i + k) % 5]);
    }
  });
}
// La vitrine du PRÊTEUR SUR GAGES : derrière les barreaux, une guitare, une
// télé, une montre en or qui accroche la lumière ; une ampoule ambre faible.
function gages(t, B, y0, h) {
  for (let j = 0; j < h; j++) for (let i = 0; i < B.l; i++) {
    const k = j / h;
    t.pt(B.x + i, y0 + j, PAL.tramer(96 - k * 40, 62 - k * 30, 40 - k * 20, B.x + i, y0 + j, 1.6));
  }
  // Étagère
  t.hl(B.x + 2, B.x + B.l - 3, y0 + 26, C.t3); t.hl(B.x + 2, B.x + B.l - 3, y0 + 27, C.t1);
  // La guitare
  const gx = B.x + 22;
  balayerEllipse(gx, y0 + 34, 8, 7, (yy, a, b) => t.hl(a, b, yy, C.t3));
  balayerEllipse(gx, y0 + 24, 6, 5, (yy, a, b) => t.hl(a, b, yy, C.t3));
  balayerDisque(gx, y0 + 30, 2, (yy, a, b) => t.hl(a, b, yy, C.k));
  for (let j = 2; j < 20; j++) t.pt(gx, y0 + j, C.t2);
  t.rect(gx - 2, y0 + 1, 5, 3, C.k);
  // La télé
  t.rect(B.x + 48, y0 + 8, 30, 18, C.k); t.rect(B.x + 50, y0 + 10, 22, 14, C.v2); t.hl(B.x + 51, B.x + 60, y0 + 11, C.v5);
  t.rect(B.x + 73, y0 + 12, 3, 3, C.m4);
  // Le coffret et la montre en or
  t.rect(B.x + 92, y0 + 18, 20, 8, C.r2); t.rect(B.x + 96, y0 + 16, 12, 4, C.d4); t.pt(B.x + 101, y0 + 17, C.d6);
  // Les bijoux en vrac, en bas
  for (let i = 0; i < 18; i++) t.pt(B.x + 40 + i * 4, y0 + 34 + (i % 3), i % 4 === 0 ? C.d5 : i % 4 === 1 ? C.w2 : C.d3);
  // L'ampoule
  t.pt(B.x + B.l / 2, y0 + 2, C.a5); halo(t, B.x + B.l / 2, y0 + 6, 40, 20, C.a4, .3, 1.3, y0);
  // Les barreaux
  for (let i = 3; i < B.l - 2; i += 7) for (let j = 0; j < h; j++) { t.pt(B.x + i, y0 + j, C.k); t.pt(B.x + i + 1, y0 + j, C.m4); }
  for (const j of [2, h - 3]) { t.hl(B.x, B.x + B.l - 1, y0 + j, C.m4); t.hl(B.x, B.x + B.l - 1, y0 + j + 1, C.k); }
  // L'écriteau peint
  t.rect(B.x + B.l / 2 - 26, y0 - 9, 52, 8, C.k);
  texte(t, 'PRETEUR SUR', B.x + B.l / 2, y0 - 8, 1, C.a4, null);
}

// Remplit une zone avec f(x, y) → couleur (0 = rien) et la cerne de noir.
function forme(t, x0, y0, x1, y1, f) {
  const l = x1 - x0 + 1, h = y1 - y0 + 1, m = new Uint32Array(l * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < l; x++) m[y * l + x] = f(x0 + x, y0 + y) || 0;
  const v = (x, y) => x >= 0 && y >= 0 && x < l && y < h && m[y * l + x];
  for (let y = -1; y <= h; y++) for (let x = -1; x <= l; x++) {
    const c = v(x, y);
    if (c) t.pt(x0 + x, y0 + y, c);
    else if (v(x - 1, y) || v(x + 1, y) || v(x, y - 1) || v(x, y + 1)) t.pt(x0 + x, y0 + y, C.k);
  }
}

// La lowrider du gang : tôle bleu roi, filet d'or, jantes dorées, garée tout
// contre le trottoir. Elle renvoie les néons dans la flaque sous elle.
function lowrider(t, M, X, yb) {
  ombreSol(t, X + 85, yb, 92, 6, .7);
  const R = [[X + 36, yb - 10], [X + 134, yb - 10]];
  forme(t, X, yb - 46, X + 170, yb, (x, y) => {
    const u = x - X, v = yb - y;
    for (const [wx, wy] of R) {
      const d = Math.hypot(x - wx, y - wy);
      if (d <= 10) return d <= 6 ? (((Math.atan2(y - wy, x - wx) * 3 / Math.PI + 6) | 0) % 2 ? C.d5 : C.d3) : d < 7.5 ? C.d2 : C.m1;
      if (d < 13 && v < 21) return 0;
    }
    const haut = 26 - Math.max(0, 10 - u) * .7 - Math.max(0, u - 160) * .9;
    if (u >= 1 && u <= 169 && v >= 8 && v <= haut) {
      if ((u < 5 || u > 165) && v >= 10 && v <= 15) return v === 10 ? C.d3 : C.d5;          // pare-chocs chromés dorés
      if (u > 162 && v >= 17 && v <= 20) return C.y2;                                     // phare éteint
      if (u < 4 && v >= 17 && v <= 20) return C.o2;                                       // feu arrière
      if (v === 17 || v === 18) return v === 18 ? C.d5 : C.d3;                            // le filet d'or
      if (v >= haut - 1) return C.b4;
      if (v < 11) return C.b1;
      return v > 21 ? C.b3 : C.b2;
    }
    const ga = 50 + (v - 26) * 1.2, dr = 124 - (v - 26) * 1.1;
    if (v > 26 && v <= 42 && u >= ga && u <= dr) {
      if (v >= 41) return C.b4;
      if (u < ga + 3 || u > dr - 3 || Math.abs(u - 88) < 2) return C.b2;
      const reflet = ((u - v * .8) % 17 + 17) % 17 < 3;
      return reflet ? C.c2 : v > 37 ? C.e2 : C.e1;
    }
    return 0;
  });
  // La couronne du gang sur la portière
  const L = ['y.y.y', 'yyyyy', 'bbbbb'];
  for (let j = 0; j < 3; j++) for (let i = 0; i < 5; i++) if (L[j][i] !== '.') t.rect(X + 78 + i * 2, yb - 33 + j * 2 + 9, 2, 2, L[j][i] === 'y' ? C.d5 : C.b4);
  // Son reflet dans la chaussée mouillée
  for (let y = yb + 1; y < yb + 14; y++) for (let x = X + 6; x < X + 166; x++) {
    const m = M[y * W + x];
    if (m === HORS || m === JOINT) continue;
    t.teinte(x, y, PAL, (y - yb) < 4 ? C.d3 : C.b2, .35 * (1 - (y - yb) / 14));
  }
}

// La cabine téléphonique : cadre rouge, vitres éclairées par son tube.
function cabine(t, x, base) {
  ombreSol(t, x + 20, base + 1, 24, 4, .6);
  forme(t, x, base - 78, x + 40, base, (xx, y) => {
    const i = xx - x, j = y - (base - 78);
    if (j < 10) return j < 2 ? C.o3 : C.o2;
    if (i < 3 || i > 37 || j > 74) return i > 37 ? C.o1 : C.o2;
    if (i === 20 || j === 40) return C.o1;
    const k = (j - 10) / 64;
    return PAL.tramer(170 - k * 70, 220 - k * 80, 236 - k * 60, xx, y, 1.6);
  });
  texte(t, 'TEL', x + 20, base - 76, 1, C.w3, C.o1);
  // Le téléphone et son combiné qui pend
  t.rect(x + 8, base - 56, 10, 14, C.m2); t.rect(x + 10, base - 54, 6, 4, C.c3);
  for (let j = 0; j < 16; j++) t.pt(x + 13 + Math.round(Math.sin(j * .9)), base - 42 + j, C.k);
  t.rect(x + 11, base - 27, 5, 3, C.m1);
  halo(t, x + 20, base - 40, 50, 46, C.c4, .2, 1.4);
}
function borneIncendie(t, x, base) {
  ombreSol(t, x, base + 1, 10, 3, .6);
  forme(t, x - 6, base - 20, x + 6, base, (xx, y) => {
    const i = xx - x, j = base - y;
    if (j > 16) return Math.abs(i) <= 3 ? C.d4 : 0;
    if (j >= 9 && j <= 11 && Math.abs(i) <= 6) return C.o3;
    if (Math.abs(i) <= 4) return i < -1 ? C.o4 : i > 2 ? C.o1 : C.o2;
    return 0;
  });
}

// Le terrain vague, entre deux immeubles : le ciel descend jusqu'aux tours
// lointaines, un vieux mur de cour en brique, des poubelles, le fût enflammé.
// Le grillage et ses barbelés sont posés par-dessus.
const FUT = { x: 2058, base: 236 };
function terrainVague(t) {
  const { x0, x1 } = VIDE;
  for (let y = 40; y < 180; y++) for (let x = x0; x < x1; x++) {
    const k = (y - 40) / 140;
    t.px[y * W + x] = CIEL.tramer(60 + k * 50, 22 + k * 14, 80 + k * 30, x, y, 1.6);
  }
  tours(t, 182, 41, { hmin: 40, hmax: 110, larg: [20, 44], plan: 1, x0: x0 - 30, x1: x1 + 10 });
  for (let y = 176; y < TROTTOIR; y++) for (let x = x0; x < x1; x++) {
    const [r, g, b] = brique(x, y, 77);
    const k = .5 + .25 * (y - 176) / 64;
    t.px[y * W + x] = BRIQUE.tramer(r * k, g * k, b * k, x, y, 2);
    if (y === 176) t.pt(x, y, C.r3);
  }
  // Les poubelles (deux bennes vert sombre)
  for (const bx of [2098, 2134]) forme(t, bx, 210, bx + 30, 238, (x, y) => y < 214 ? C.g1 : (x - bx) % 6 === 0 ? C.s1 : C.g0);
  // Le fût et sa lumière orange sur le mur
  halo(t, FUT.x, 208, 80, 50, C.o3, .3, 1.4);
  forme(t, FUT.x - 9, FUT.base - 22, FUT.x + 9, FUT.base, (x, y) => (y - FUT.base) % 7 === 0 ? C.t3 : x < FUT.x - 4 ? C.o2 : x > FUT.x + 4 ? C.m1 : C.t2);
}
// Le grillage : losanges d'acier, poteaux, barbelés, la pancarte.
const grille = (x, y) => y >= 150 && y < TROTTOIR && ((x + y) % 8 === 0 || (x - y + 8000) % 8 === 0);
function grillage(t) {
  const { x0, x1 } = VIDE;
  for (let y = 150; y < TROTTOIR; y++) for (let x = x0; x < x1; x++) if (grille(x, y)) {
    const feu = Math.max(0, 1 - Math.hypot(x - FUT.x, (y - 210) * 1.4) / 80);
    t.pt(x, y, feu > .3 ? C.o2 : (x + y) % 3 ? C.m4 : C.m5);
  }
  for (let px = x0 + 4; px < x1; px += 72) for (let y = 142; y < TROTTOIR; y++) { t.pt(px - 1, y, C.k); t.pt(px, y, C.m5); t.pt(px + 1, y, C.m3); t.pt(px + 2, y, C.k); }
  for (let x = x0; x < x1; x++) { t.pt(x, 148, C.k); t.pt(x, 149, C.m5); t.pt(x, 150, C.k); }
  // Barbelés en spirale
  for (let x = x0; x < x1; x++) {
    const y = Math.round(142 + Math.sin(x * .5) * 4);
    t.pt(x, y, (x & 3) ? C.m4 : C.m6);
    if (x % 9 === 0) { t.pt(x, y - 1, C.m6); t.pt(x + 1, y + 1, C.m6); }
  }
  // La pancarte
  t.rect(1975, 196, 70, 11, C.k); t.rect(1976, 197, 68, 9, C.w2);
  texte(t, "DEFENSE D'ENTRER", 2010, 199, 1, C.o2, null);
}
// Les flammes du fût (elles passent derrière le grillage)
function flammes(t, temps) {
  for (let i = -6; i <= 6; i++) {
    const hmax = 9 + 9 * (1 - Math.abs(i) / 7) * (.6 + .4 * Math.sin(temps * 11 + i * 1.7)) + 4 * Math.sin(temps * 23 + i * 3.1);
    for (let j = 0; j < hmax; j++) {
      const x = FUT.x + i + Math.round(Math.sin(temps * 9 + j * .5) * (j / 8)), y = FUT.base - 23 - j;
      if (grille(x, y)) continue;
      const f = j / hmax;
      t.pt(x, y, f < .3 ? C.y4 : f < .6 ? C.y3 : f < .85 ? C.o3 : C.o2);
    }
  }
  if (Math.sin(temps * 5) > .6) t.pt(FUT.x + Math.round(Math.sin(temps * 3) * 6), FUT.base - 44 - Math.round((temps * 30) % 12), C.y3);
}

// Le garage : un grand rideau de fer, une ampoule en cage au-dessus.
function garage(t) {
  const { x, l, y } = GARAGE, h = TROTTOIR - y;
  for (let j = -4; j < h; j++) for (let i = -4; i < l + 4; i++) {
    if (i >= 0 && i < l && j >= 0) continue;
    t.pt(x + i, y + j, (i === -4 || i === l + 3 || j === -4) ? C.k : C.s5);
  }
  for (let j = 0; j < h; j++) for (let i = 0; i < l; i++) {
    const o = j % 6;
    let v = o === 0 ? 70 : o === 1 ? 58 : o === 5 ? 26 : 42;
    v += (fbm((x + i) * .04, (y + j) * .05, 2, 17) - .5) * 16;
    // Rouille en coulures
    const r = lisse(.6, .8, fbm((x + i) * .2, (y + j) * .015, 2, 18)) * 14;
    t.pt(x + i, y + j, METAL.tramer(v * .92 + r, v * .9, v * 1.06 - r * .4, x + i, y + j, 2));
  }
  t.hl(x, x + l - 1, y + h - 1, C.k); t.rect(x + l / 2 - 10, y + h - 6, 20, 2, C.m6);
  // L'ampoule en cage
  const bx = x + l / 2, by = y - 14;
  t.rect(bx - 4, by - 3, 9, 8, C.k); t.rect(bx - 2, by - 1, 5, 4, C.a5); t.pt(bx, by, C.w3);
  for (const i of [-4, 0, 4]) t.pt(bx + i, by + 5, C.m4);
  halo(t, bx, by + 4, 46, 26, C.a4, .26, 1.4, by - 4);
}
// Une petite étoile à cinq branches, au pochoir doré
function etoile(t, x, y, c) {
  for (const [i, j] of [[2, 0], [2, 1], [0, 2], [1, 2], [2, 2], [3, 2], [4, 2], [1, 3], [2, 3], [3, 3], [1, 4], [3, 4], [0, 5], [4, 5]]) t.pt(x + i, y + j, c);
}
// Le balcon fleuri de l'escalier de secours du milieu
function balcon(t, fx) {
  const y = 80;
  for (const [i, c] of [[30, C.p3], [44, C.y3], [58, C.o3], [96, C.p4]]) {
    t.rect(fx + i, y - 7, 8, 7, C.t3); t.hl(fx + i, fx + i + 7, y - 7, C.t4); t.pt(fx + i, y - 1, C.k);
    for (let k = 0; k < 5; k++) { t.pt(fx + i + 1 + k, y - 9 - (k & 1), C.g2); t.pt(fx + i + 2 + k % 3, y - 11 - k % 2, C.g1); }
    t.pt(fx + i + 3, y - 12, c); t.pt(fx + i + 5, y - 11, c);
  }
  // La chaise pliante
  t.ligne(fx + 72, y - 1, fx + 80, y - 14, C.m5); t.ligne(fx + 80, y - 1, fx + 72, y - 14, C.m5); t.hl(fx + 71, fx + 81, y - 8, C.b3);
}
// La croix verte de la pharmacie, en potence au-dessus de la boutique.
function croixPharma(t, allume) {
  const cx = 1700, cy = 128;
  if (!allume) {
    t.hl(cx - 24, cx - 2, 108, C.m4); t.hl(cx - 24, cx - 2, 109, C.k); t.ligne(cx - 24, 108, cx - 24, 124, C.m3);
    t.rect(cx - 15, cy - 15, 30, 30, C.k);
  }
  const pl = (i, j) => (Math.abs(i) <= 4 && Math.abs(j) <= 12) || (Math.abs(j) <= 4 && Math.abs(i) <= 12);
  if (allume) halo(t, cx, cy, 44, 40, C.g3, .4, 1.3);
  for (let j = -13; j <= 13; j++) for (let i = -13; i <= 13; i++) {
    if (!pl(i, j)) continue;
    const bord = !pl(i - 1, j) || !pl(i + 1, j) || !pl(i, j - 1) || !pl(i, j + 1);
    t.pt(cx + i, cy + j, allume ? (bord ? C.g3 : (i + j) & 1 ? C.g4 : C.g3) : (bord ? C.g1 : C.g0));
  }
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
  HUBLOTS.length = 0;
  peindreFacades(t);
  // Fenêtres (les vivantes sont peintes éteintes ici : un calque les allume)
  const vivantes = new Set(FENETRES_VIVANTES.map(([x, y]) => x + ',' + y));
  for (let x = 20; x < W; x += 75) for (const y of [26, 84, 142]) {
    if (blocDe(x)[3] === 'vide' || blocDe(x + 34)[3] === 'vide') continue;
    if (x + 34 > PORTE.x - 40 && x < PORTE.x + PORTE.l + 40 && y > 100) continue;
    if (x + 34 > GARAGE.x - 6 && x < GARAGE.x + GARAGE.l + 6 && y === 142) continue;
    if (y < blocDe(x)[2] + 8) continue;
    fenetre(t, x, y, !vivantes.has(x + ',' + y) && hacher(x, y, 3) < .3, x * 7 + y);
  }
  for (const fx of ESCALIERS) escalierSecours(t, fx);
  balcon(t, ESCALIERS[2]);
  for (const [x, y] of CLIMS) clim(t, x, y);
  // Fils électriques (le linge est posé à chaque image)
  for (const k of [0, 1]) for (let x = 0; x < W; x++) { const y = fil(k, x); t.pt(x, y, C.k); if (x % 3 === 0) t.pt(x, y + 1, C.m1); }
  // Boutiques, tags
  for (const B of BOUTIQUES) peindreBoutique(t, B);
  garage(t);
  grillage(t);
  tag(t, 'KIRKITO TE VOIT', 250, 200, 4, C.o3, C.o4, 1);
  tag(t, "T'ES MORT", 720, 196, 4, C.g3, C.g4, 2);
  tag(t, 'BLEU ET OR', 1220, 204, 3, C.b3, C.d4, 5);
  tag(t, 'KIRKITO TE VOIT', 2320, 168, 3, C.o3, C.o4, 3);
  tag(t, 'ETOILES NOIRES', 2320, 202, 3, C.b3, C.d4, 4);
  for (const [x, y] of [[2232, 160], [2398, 158], [2240, 222], [2404, 224], [2318, 228]]) etoile(t, x, y, C.d4);
  // La couronne du gang, au pochoir, en bleu roi et or
  for (const [cx, cy] of [[470, 150], [24, 150], [1180, 150], [1936, 150], [2440, 120], [2610, 150]]) {
    const L = ['y.y.y', 'yyyyy', 'bbbbb'];
    for (let j = 0; j < 3; j++) for (let i = 0; i < 5; i++) if (L[j][i] !== '.') t.rect(cx + i * 3, cy + j * 3, 3, 3, L[j][i] === 'y' ? C.d4 : C.b3);
  }
  peindrePorte(t);
  // Trottoir : dalles de béton en perspective, bordure de granit
  const M = new Uint8Array(W * H).fill(HORS);
  for (let y = TROTTOIR; y < BORDURE; y++) {
    const k = (y - TROTTOIR) / (BORDURE - TROTTOIR);
    for (let x = 0; x < W; x++) {
      const xf = Math.floor(x / 960) * 960 + 480;
      const s = .55 + k * .45, u = xf + (x - xf) / s;
      const jx = ((u % 56) + 56) % 56 < 1 / s || x % 960 === 0, jy = y === TROTTOIR || y === TROTTOIR + 18 || y === TROTTOIR + 38;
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
  for (const EGOUT of EGOUTS) {
    balayerEllipse(EGOUT.x, EGOUT.y, 30, 8, (y, a, b) => { t.hl(a, b, y, C.k); for (let x = a; x <= b; x++) M[y * W + x] = HORS; });
    balayerEllipse(EGOUT.x, EGOUT.y - 1, 27, 6, (y, a, b) => { for (let x = a; x <= b; x++) t.pt(x, y, (x - EGOUT.x) % 6 === 0 ? C.m0 : y < EGOUT.y - 3 ? C.m4 : C.m2); });
  }
  // Ombre au pied des façades
  for (let y = TROTTOIR; y < TROTTOIR + 14; y++) for (let x = 0; x < W; x++) t.teinte(x, y, PAL, C.k, .45 * (1 - (y - TROTTOIR) / 14));
  // Flaques
  for (const f of FLAQUES) flaque(t, M, f.cx, f.cy, f.rx, f.ry, f.cx, TROTTOIR);
  // Taches d'huile irisées et traces de pneus sur la chaussée
  for (const [cx, cy, r] of [[380, 420, 22], [700, 380, 16], [90, 500, 18], [1300, 400, 20], [1600, 540, 14], [1980, 470, 24], [2420, 380, 18], [2700, 520, 16]]) for (let y = cy - r; y <= cy + r; y++) for (let x = cx - r * 2; x <= cx + r * 2; x++) {
    const d = ((x - cx) / (r * 2)) ** 2 + ((y - cy) / (r * .5)) ** 2 + (fbm(x * .1, y * .2, 2, cx) - .5) * .7;
    if (d >= 1 || M[y * W + x] === HORS) continue;
    const b = (d * 3 + fbm(x * .2, y * .3, 2, cy)) % 1;
    t.pt(x, y, d > .85 ? C.s1 : b < .2 ? C.u1 : b < .35 ? C.c0 : b < .45 ? C.g0 : C.s0); M[y * W + x] = FLAQUE;
  }
  for (const y0 of [360, 392, 530, 562]) for (let x = 0; x < W; x++) { const y = y0 + Math.round(Math.sin(x * .004 + y0) * 4); if (fbm(x * .05, y0, 2, 57) > .45) { t.teinte(x, y, PAL, C.k, .35); t.teinte(x, y + 1, PAL, C.k, .25); } }
  // Déchets : papiers, canettes, un sac poubelle crevé
  for (let i = 0; i < 90; i++) {
    const x = Math.round(20 + hacher(i, 1, 66) * (W - 40)), y = Math.round(TROTTOIR + 16 + hacher(i, 2, 66) ** .8 * (H - TROTTOIR - 22));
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
  lumiere(t, M, 1070, TROTTOIR + 6, 100, 44, C.c4, .45);
  refletSol(t, M, 1070, TROTTOIR + 2, 70, 200, C.c4, .3, 21);
  lumiere(t, M, FUT.x, TROTTOIR + 6, 110, 40, C.o3, .45);
  refletSol(t, M, FUT.x, TROTTOIR + 2, 30, 150, C.o3, .3, 22);
  lumiere(t, M, GARAGE.x + GARAGE.l / 2, TROTTOIR + 4, 90, 28, C.a4, .3);
  lumiere(t, M, 1884, TROTTOIR + 14, 50, 20, C.c4, .35);
  lowrider(t, M, LOWRIDER[0], 338);
  cabine(t, 1864, 252);
  borneIncendie(t, 2582, 264);
  lumiere(t, M, PORTE.x + PORTE.l / 2, TROTTOIR + 6, 70, 30, C.p3, .5);
  refletSol(t, M, PORTE.x + PORTE.l / 2, TROTTOIR + 2, 40, 160, C.p3, .26, 9);
  // Les lampadaires au sodium (le mât ; leur lumière est un calque)
  const cq = {};
  cq.lampes = LAMPS.map(L => lampadaire(t, M, L));
  cq.enseignes = BOUTIQUES.map(B => calque(t, tt => neon(tt, B.nom, B.x + B.l / 2, 160, 2, B.r, { allume: false, grand: true }),
    tt => neon(tt, B.nom, B.x + B.l / 2, 160, 2, B.r, { halo: 9, force: .5, grand: true })));
  cq.croix = calque(t, tt => croixPharma(tt, false), tt => croixPharma(tt, true));
  cq.porte = calque(t, tt => neon(tt, 'N°42', PORTE.x + 35, 98, 3, NEONS.rose, { allume: false, grand: true }), tt => {
    neon(tt, 'N°42', PORTE.x + 35, 98, 3, NEONS.rose, { halo: 9, force: .55, grand: true });
    // La lampe au-dessus de la porte, sous la marquise
    tt.hl(PORTE.x + 20, PORTE.x + PORTE.l - 21, PORTE.y - 14, C.p4); tt.hl(PORTE.x + 22, PORTE.x + PORTE.l - 23, PORTE.y - 13, C.p3);
    halo(tt, PORTE.x + PORTE.l / 2, PORTE.y + 10, 50, 40, C.p3, .35, 1.2, PORTE.y - 13);
  });
  cq.fenetres = FENETRES_VIVANTES.map(([x, y]) => calque(t, null, tt => fenetre(tt, x, y, true, x * 7 + y)));
  return { t, cq, M };
}

function lampadaire(t, M, L) {
  const yt = L.base - L.h;
  ombreSol(t, L.x + 4, L.base + 1, 16, 4, .6);
  for (let j = 0; j < 12; j++) for (let i = -6; i <= 6; i++) { const w = 6 - (j > 2 && j < 9 ? 1 : 0); if (Math.abs(i) > w) continue; t.pt(L.x + i, L.base - j, i === -w || j === 0 ? C.k : i >= w - 1 ? C.m4 : C.m2); }
  for (let y = yt; y < L.base - 11; y++) { t.pt(L.x - 2, y, C.k); t.pt(L.x - 1, y, C.m1); t.pt(L.x, y, C.m2); t.pt(L.x + 1, y, C.m4); t.pt(L.x + 2, y, C.k); }
  for (let i = 0; i <= 30; i++) { const yy = Math.round(yt - Math.sin(i / 30 * Math.PI * .5) * 8); t.pt(L.x + i, yy - 1, C.k); t.pt(L.x + i, yy, C.m4); t.pt(L.x + i, yy + 1, C.m1); t.pt(L.x + i, yy + 2, C.k); }
  const hx = L.x + 30, hy = yt - 2;
  balayerPoly([[hx - 10, hy], [hx + 10, hy], [hx + 7, hy - 7], [hx - 7, hy - 7]], (yy, a, b) => { for (let x = a; x <= b; x++) t.pt(x, yy, x === a || x === b || yy === hy - 7 ? C.k : C.m3); });
  // Des affichettes « RECHERCHÉ » sur le mât, ternies par la pluie
  t.rect(L.x - 6, 236, 12, 14, C.k); t.rect(L.x - 5, 237, 10, 12, C.w1); t.rect(L.x - 3, 239, 6, 5, C.s5); t.hl(L.x - 4, L.x + 3, 246, C.s5);
  return calque(t, tt => { tt.hl(hx - 7, hx + 7, hy, C.y1); tt.hl(hx - 6, hx + 6, hy + 1, C.y0); }, tt => {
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
    refletSol(tt, M, hx, 308, 26, 292, C.y3, .4, 3 + L.x);
  });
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
    const allume = [(Math.sin(temps * 23) + Math.sin(temps * 7.3)) > -.4,
      (Math.sin(temps * 31 + 2) + Math.sin(temps * 3.1)) > -1.6,
      (Math.sin(temps * 13 + 1) + Math.sin(temps * 5.3) + Math.sin(temps * 29)) > -.2];
    cq.lampes.forEach((c, i) => { if (!allume[i]) eteindre(t, c); });
    // La croix de la pharmacie : trois éclats, une pause
    if (temps % 2.4 > 1.8 && (temps * 8 | 0) % 2) eteindre(t, cq.croix);
    // Enseignes qui grésillent chacune à son rythme
    BOUTIQUES.forEach((B, i) => { if (Math.sin(temps * B.f) + Math.sin(temps * B.f * 2.7) < -1.3) eteindre(t, cq.enseignes[i]); });
    if (Math.sin(temps * 19) > .97) eteindre(t, cq.porte);
    // Fenêtres qui s'allument et s'éteignent
    FENETRES_VIVANTES.forEach(([, , f], i) => { if ((temps + f) % f >= f * .45) eteindre(t, cq.fenetres[i]); });
    linge(t, temps);
    chat(t, temps);
    gouttesClims(t, temps);
    hublots(t, temps);
    flammes(t, temps);
    for (const f of FLAQUES) ondes(t, temps, f, 4, f.cx);
    for (const e of EGOUTS) vapeur(t, temps + e.x * .01, e.x, e.y - 4);
    pluie(t, temps, { sol: TROTTOIR, n: 780 });
    eclaboussures(t, temps, { y0: TROTTOIR + 4, sol: surSol, n: 150 });
    return t;
  }
  return { image };
}
