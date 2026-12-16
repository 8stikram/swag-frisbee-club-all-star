// ---------------------------------------------------------------------------
// LE HALL DE L'IMMEUBLE DE NEEGY, en pixel art HD (salle 1 du chapitre 1).
//
// Un hall des années folles fatigué : papier peint rayé brun-olive, lambris de
// noyer à panneaux en relief, corniche à denticules ; au centre l'ascenseur
// à portes d'acier brossé, son cadre de laiton et son cadran à aiguille ; à
// gauche la double porte vitrée de la sortie (la rue mouillée derrière les
// vitres) sous son caisson SORTIE vert ; à droite le mur des boîtes aux
// lettres en laiton. Au sol un damier de marbre crème et brun, ciré, vu en
// légère perspective, et le tapis rouge qui mène à l'ascenseur.
//
// LUMIÈRE : quatre appliques tulipes au mur (x = 60, 300, 660, 900, y ≈ 66),
// chaudes. Elles éclairent le mur en corolles, et le sol près du mur ; le
// sol s'assombrit vers la caméra. Le reste de la lumière vient de la rue
// (bleu froid, par les vitres de la porte).
//
// Ce qui bouge : la pluie sur les vitres, l'aiguille du cadran d'étage, le
// voyant d'appel qui clignote, la flamme des appliques qui vacille, des
// poussières dans la lumière, le caisson SORTIE qui grésille de loin en loin.
// ---------------------------------------------------------------------------
import { Toile, Palette, fbm, hacher, lisse, balayerDisque, balayerPoly, glyphes3x5 } from '../../render/pixelart.js';

const W = 960, H = 600;
const SOL = 250;                       // le haut du sol (bas des plinthes)
const APPLIQUES = [60, 300, 660, 900];
const AY = 66;                         // hauteur des tulipes
const PORTE = { x0: 140, x1: 230, y0: 116, y1: 244 };
const ASC = { x0: 400, x1: 560, y0: 76, y1: 240 };

const PAL = new Palette({
  k: '#120c08',
  // Noyer (lambris, cadres, corniche)
  b0: '#1e130c', b1: '#30200f', b2: '#462d17', b3: '#5e3e20', b4: '#7c552e', b5: '#a2753f',
  // Laiton
  j0: '#3e2a0e', j1: '#6e4c16', j2: '#a27424', j3: '#d2a23c', j4: '#f2d272', j5: '#fff6c8',
  // Papier peint brun-olive
  p0: '#231a10', p1: '#33271a', p2: '#463624', p3: '#5b4730', p4: '#73603e', p5: '#928050', p6: '#b8a46a',
  // Marbre crème
  m0: '#6e6450', m1: '#8f836a', m2: '#ada084', m3: '#c8bb9a', m4: '#e0d5b6', m5: '#f2ead2',
  // Marbre brun
  n0: '#231b13', n1: '#33271b', n2: '#463526', n3: '#5b4632', n4: '#725a40',
  // Tapis rouge
  r0: '#2a080c', r1: '#4a1016', r2: '#6e1a1e', r3: '#952826', r4: '#bc4232',
  // Acier brossé
  s0: '#24262e', s1: '#3c404a', s2: '#5c616c', s3: '#848a96', s4: '#b2b8c2', s5: '#dfe3ea',
  // La rue, derrière la vitre
  u0: '#0a0a1c', u1: '#161838', u2: '#272a58', u3: '#44467e', u4: '#7a84b8',
  e1: '#c23c78', e2: '#f2698c', c1: '#1c8aa8', c2: '#35e0ff',
  // Vert du caisson SORTIE
  g0: '#0c2a16', g1: '#1e6a3a', g2: '#3ec86a', g3: '#a8ffc0',
  // Lumière
  y1: '#ffd86a', y2: '#fff2c4', w: '#ffffff'
});
const C = PAL.c;
const BOIS = PAL.sous(['k', 'b0', 'b1', 'b2', 'b3', 'b4', 'b5']);
const OR = PAL.sous(['j0', 'j1', 'j2', 'j3', 'j4', 'j5']);
const PAPIER = PAL.sous(['p0', 'p1', 'p2', 'p3', 'p4', 'p5', 'p6']);
const CREME = PAL.sous(['m0', 'm1', 'm2', 'm3', 'm4', 'm5']);
const BRUN = PAL.sous(['k', 'n0', 'n1', 'n2', 'n3', 'n4']);
const TAPIS = PAL.sous(['r0', 'r1', 'r2', 'r3', 'r4']);
const ACIER = PAL.sous(['s0', 's1', 's2', 's3', 's4', 's5']);
const NUIT = PAL.sous(['u0', 'u1', 'u2', 'u3', 'u4']);

// La lumière des appliques sur le mur : une corolle par tulipe, plus forte
// juste au-dessus (l'abat-jour ouvert vers le haut) qu'en dessous.
function lumMur(x, y) {
  let l = 0;
  for (const sx of APPLIQUES) {
    const dy = y - AY, d = Math.hypot(x - sx, dy < 0 ? dy * 1.1 : dy * 1.6);
    if (d < 120) l += (1 - d / 120) ** 2;
  }
  return Math.min(1.2, l);
}

function remplir(t, x0, y0, x1, y1, f) {
  x0 = Math.max(0, x0 | 0); y0 = Math.max(0, y0 | 0); x1 = Math.min(W, x1 | 0); y1 = Math.min(H, y1 | 0);
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const c = f(x, y); if (c) t.px[y * W + x] = c; }
}
// Un bloc en relief : arête claire en haut et à gauche, sombre en bas et à
// droite, contour d'encre. `rampe` : [encre, sombre, moyen, clair, reflet].
function bloc(t, x0, y0, x1, y1, R, contour = true) {
  remplir(t, x0, y0, x1, y1, (x, y) => {
    if (contour && (x === x0 || y === y0 || x === x1 - 1 || y === y1 - 1)) return R[0];
    const e = contour ? 1 : 0;
    if (y === y0 + e) return R[4];
    if (x === x0 + e) return R[3];
    if (y === y1 - 1 - e || x === x1 - 1 - e) return R[1];
    return R[2];
  });
}
const R_OR = [C.j0, C.j1, C.j3, C.j4, C.j5];
const R_BOIS = [C.k, C.b1, C.b3, C.b4, C.b5];

// Texte en police 3×5 agrandie, centré sur cx.
function texte(t, s, cx, y, e, f) {
  const l = glyphes3x5(s, () => {});
  const x0 = Math.round(cx - l * e / 2);
  glyphes3x5(s, (gx, gy) => { for (let j = 0; j < e; j++) for (let i = 0; i < e; i++) f(x0 + gx * e + i, y + gy * e + j, i, j); });
}

// ---------------------------------------------------------------------------
// Le mur
// ---------------------------------------------------------------------------
function peindreMur(t) {
  // Le papier peint : larges rayures, un fin filet doré, un petit losange
  // tous les 20 px dans la rayure claire. Ombre sous la corniche.
  remplir(t, 0, 18, W, 168, (x, y) => {
    const l = lumMur(x, y);
    const bande = Math.floor((x + 4) / 20) % 2;
    let v = bande ? 1.08 : .94;
    const fx = (x + 4) % 20;
    if (fx === 0) v = 1.24;
    if (bande && fx >= 6 && fx <= 14) {
      const my = (y + (Math.floor((x + 4) / 40) % 2) * 12) % 24 - 12, mx = fx - 10;
      if (Math.abs(mx) + Math.abs(my) * .8 <= 3) v = 1.3;
      if (Math.abs(mx) + Math.abs(my) * .8 <= 1) v = 1.1;
    }
    const usure = (fbm(x * .03, y * .05, 3, 11) - .5) * .22;
    const f = (.3 + l * 1.05) * (v + usure) * (1 - lisse(36, 18, y) * .35) * (1 - lisse(150, 168, y) * .18);
    return PAPIER.tramer(92 * f, 72 * f, 46 * f, x, y, 2.2);
  });
  // La corniche : plafond sombre, moulure de noyer, denticules dorés.
  remplir(t, 0, 0, W, 18, (x, y) => {
    if (y < 4) return y === 3 ? C.b1 : C.k;
    if (y === 4) return C.b4;
    if (y < 8) return C.b2;
    if (y < 13) { const d = x % 8; return d < 5 ? (y === 8 ? C.j4 : d === 4 ? C.j1 : C.j2) : C.b0; }
    if (y === 13) return C.b3;
    if (y < 16) return C.b2;
    return y === 16 ? C.b1 : C.k;
  });
  // Lambris de noyer, panneaux en relief. Rien derrière l'ascenseur ni la porte.
  const sauter = x => (x >= 128 && x < 242) || (x >= 390 && x < 570);
  remplir(t, 0, 166, W, 236, (x, y) => {
    if (sauter(x)) return 0;
    const l = .52 + lumMur(x, y) * .7;
    // la cimaise (166-172)
    if (y < 172) {
      const c = [C.k, C.b5, C.b4, C.b3, C.b2, C.k][y - 166];
      return c;
    }
    const px = (x + 2) % 60, py = y - 172;
    const grain = (fbm(x * .5, y * .035, 3, 12) - .5) * 26;
    let base = 98 + grain, rel = 0;
    // le panneau : 8 px de montant, puis un cadre biseauté de 2 px
    const dans = px >= 7 && px < 55 && py >= 7 && py < 57;
    if (dans) {
      const ix = px - 7, iy = py - 7;
      if (iy < 2) rel = 34; else if (ix < 2) rel = 18;
      else if (iy >= 48) rel = -40; else if (ix >= 46) rel = -30;
      else { base += 8; if (ix === 2 || iy === 2) rel = -18; }
    } else if (px === 6 || py === 6) rel = -44;
    else if (px === 55 || py === 57) rel = 22;
    const f = l, v = (base + rel) * f;
    return BOIS.tramer(v * 1.06, v * .7, v * .4, x, y, 2.4);
  });
  // La plinthe et sa baguette, sur toute la largeur.
  remplir(t, 0, 236, W, SOL, (x, y) => {
    if (y === 236) return C.k;
    if (y === 237) return C.b4;
    if (y === 238) return C.b3;
    if (y === SOL - 1) return C.k;
    const v = 52 + (fbm(x * .4, y * .1, 2, 13) - .5) * 14;
    return BOIS.tramer(v * 1.06, v * .7, v * .4, x, y, 2);
  });
}

// L'applique tulipe : platine de laiton, bras en col de cygne, verre dépoli.
function applique(t, sx) {
  bloc(t, sx - 4, AY + 8, sx + 4, AY + 22, R_OR);
  t.pt(sx, AY + 12, C.j1); t.pt(sx, AY + 18, C.j1);
  for (let y = AY + 4; y < AY + 12; y++) { t.pt(sx - 1, y, C.j0); t.pt(sx, y, C.j3); t.pt(sx + 1, y, C.j1); }
  // la tulipe, ouverte vers le haut
  for (let k = 0; k < 11; k++) {
    const y = AY - 7 + k, d = Math.round(7 - k * .45);
    for (let x = sx - d; x <= sx + d; x++) {
      let c = C.y2;
      if (x === sx - d || x === sx + d) c = C.j2;
      else if (k === 0) c = C.w;
      else if (x > sx + d - 3) c = C.y1;
      else if (x < sx - d + 3 && k < 6) c = C.w;
      t.pt(x, y, c);
    }
  }
  t.hl(sx - 7, sx + 7, AY - 8, C.j3);
  t.hl(sx - 3, sx + 3, AY + 4, C.j1);
  // la couronne de lumière autour du verre : un cran plus clair, puis un autre
  for (let y = AY - 22; y < AY + 14; y++) for (let x = sx - 18; x <= sx + 18; x++) {
    const d = Math.hypot(x - sx, (y - AY + 3) * 1.25);
    if (d > 8 && d < 18 && t.lire(x, y) !== C.y2 && t.lire(x, y) !== C.w) t.teinte(x, y, PAL, C.y1, (1 - d / 18) * .7);
  }
}

// La sortie : cadre de laiton, double porte vitrée, la rue la nuit derrière.
function porteSortie(t) {
  const { x0, x1, y0, y1 } = PORTE;
  // l'ombre portée autour de l'embrasure
  remplir(t, x0 - 10, y0 - 12, x1 + 10, y1, (x, y) => PAL.teinter(t.px[y * W + x], C.k, .35, x, y));
  // le chambranle de noyer et le filet de laiton
  bloc(t, x0 - 7, y0 - 9, x1 + 7, y1 + 2, R_BOIS);
  bloc(t, x0 - 3, y0 - 5, x1 + 3, y1 + 2, R_OR);
  // l'imposte lumineuse au-dessus des portes
  remplir(t, x0, y0 - 3, x1, y0 + 3, (x, y) => y === y0 - 3 ? C.j1 : (x - x0) % 10 === 0 ? C.j2 : y < y0 ? C.y2 : C.y1);
  // les deux battants : montants de laiton, grande vitre
  for (const [a, b] of [[x0, x0 + 45], [x0 + 45, x1]]) {
    bloc(t, a, y0 + 3, b, y1, R_OR);
    const va = a + 5, vb = b - 5, vy0 = y0 + 9, vy1 = y1 - 18;
    remplir(t, va, vy0, vb, vy1, (x, y) => {
      if (x === va || y === vy0) return C.k;
      // la rue : ciel d'encre, la façade d'en face, deux enseignes floues
      const k = (y - vy0) / (vy1 - vy0);
      let r = 14 + k * 30, g = 14 + k * 26, bl = 34 + k * 50;
      const fac = y > vy0 + 30 + Math.floor(hacher(Math.floor(x / 9), 0, 5) * 14);
      if (fac) { r = 22; g = 22; bl = 50; if ((x % 9) > 3 && (x % 9) < 7 && (y % 12) > 4 && (y % 12) < 9 && hacher(x >> 3, y >> 3, 6) < .5) return hacher(x, y >> 3, 7) < .5 ? C.y1 : C.u4; }
      const e1 = Math.hypot(x - (x0 + 20), (y - (y0 + 40)) * 1.4), e2 = Math.hypot(x - (x0 + 72), (y - (y0 + 64)) * 1.4);
      if (e1 < 7) return e1 < 3 ? C.e2 : C.e1;
      if (e2 < 6) return e2 < 2.5 ? C.c2 : C.c1;
      // le trottoir mouillé, en bas : reflets étirés des enseignes
      if (k > .82) {
        if (Math.abs(x - (x0 + 20)) < 3 && (y & 1)) return C.e1;
        if (Math.abs(x - (x0 + 72)) < 2 && (y & 1)) return C.c1;
        return NUIT.tramer(40, 42, 80, x, y, 2);
      }
      // le reflet du hall sur la vitre, en biais
      const reflet = ((x - va) + (y - vy0) * .5) % 60;
      if (reflet > 4 && reflet < 9) { r += 30; g += 30; bl += 34; }
      return NUIT.tramer(r, g, bl, x, y, 1.6);
    });
    // la barre de poussée
    const by = y0 + 68;
    t.hl(va + 2, vb - 3, by, C.j4); t.hl(va + 2, vb - 3, by + 1, C.j2); t.hl(va + 2, vb - 3, by + 2, C.j0);
    // la plaque de bas de porte
    remplir(t, a + 4, y1 - 15, b - 4, y1 - 4, (x, y) => y === y1 - 15 ? C.j4 : (x + y) % 7 === 0 ? C.j3 : C.j2);
  }
  t.vl(x0 + 45, y0 + 3, y1 - 1, C.k);
  // le caisson SORTIE, lumineux, au-dessus
  const cx = (x0 + x1) >> 1;
  bloc(t, cx - 31, 80, cx + 31, 103, [C.k, C.g0, C.g0, C.g1, C.g1]);
  remplir(t, cx - 29, 82, cx + 29, 101, (x, y) => (x + y) % 2 ? C.g0 : C.k);
}
function lettresSortie(t, allume) {
  const cx = (PORTE.x0 + PORTE.x1) >> 1;
  if (allume) texte(t, 'SORTIE', cx, 86, 2, (x, y) => { t.teinte(x - 1, y, PAL, C.g2, .5); t.teinte(x, y + 1, PAL, C.g2, .5); });
  texte(t, 'SORTIE', cx, 86, 2, (x, y, i, j) => t.pt(x, y, allume ? (i === 0 && j === 0 ? C.g3 : C.g2) : C.g1));
}

// L'ascenseur : grand cadre de laiton à gradins, portes d'acier brossé
// marquetées d'un soleil Art déco, cadran d'étage au-dessus.
function ascenseur(t) {
  const { x0, x1, y0, y1 } = ASC;
  remplir(t, x0 - 18, y0 - 34, x1 + 18, y1, (x, y) => PAL.teinter(t.px[y * W + x], C.k, .3, x, y));
  bloc(t, x0 - 12, y0 - 10, x1 + 12, y1 + 2, R_BOIS);
  bloc(t, x0 - 7, y0 - 6, x1 + 7, y1 + 2, R_OR);
  bloc(t, x0 - 3, y0 - 2, x1 + 3, y1 + 2, [C.k, C.j1, C.j2, C.j3, C.j4]);
  // le fronton en gradins
  for (let k = 0; k < 3; k++) bloc(t, x0 + 20 + k * 14, y0 - 16 - k * 6, x1 - 20 - k * 14, y0 - 9 - k * 6, R_OR);
  // les portes
  remplir(t, x0, y0, x1, y1, (x, y) => {
    if (x === 479 || x === 480) return x === 479 ? C.k : C.s1;
    const gauche = x < 480, u = gauche ? (x - x0) / 79 : (x - 481) / 79;
    let v = 124 + (fbm(x * .8, y * .012, 2, 21) - .5) * 18 + (hacher(x, 0, 22) - .5) * 8 - u * 26;
    // un long reflet vertical, et le haut des portes dans l'ombre du linteau
    v += Math.exp(-(((u - .3) / .08) ** 2)) * 40;
    v -= lisse(y0 + 12, y0, y) * 40;
    v += lumMur(x, y) * 30;
    return ACIER.tramer(v * .94, v, v * 1.1, x, y, 3);
  });
  // les panneaux creusés de chaque battant (ombre en haut à gauche)
  for (const [a, b] of [[x0 + 8, 471], [489, x1 - 8]]) for (const [p, q] of [[y0 + 12, 140], [162, y1 - 12]]) {
    t.hl(a, b, p, C.s1); t.vl(a, p, q, C.s1); t.hl(a, b, q, C.s4); t.vl(b, p, q, C.s4);
    t.hl(a + 1, b - 1, p + 1, C.s2);
  }
  // le soleil marqueté, à cheval sur les deux battants
  const cy = 150;
  for (let a = 0; a < 9; a++) {
    const ang = Math.PI + (a + .5) * Math.PI / 9;
    for (let r = 12; r < (a % 2 ? 34 : 44); r++) {
      const x = Math.round(480 + Math.cos(ang) * r), y = Math.round(cy + Math.sin(ang) * r * .9);
      if (x !== 479 && x !== 480) { t.pt(x, y, r % 6 === 0 ? C.j4 : C.j3); if (x + 1 !== 479 && x + 1 !== 480) t.pt(x + 1, y, C.j1); }
    }
  }
  balayerDisque(480, cy, 10, (y, a, b) => { if (y > cy) return; for (let x = a; x <= b; x++) if (x !== 479 && x !== 480) t.pt(x, y, y === cy ? C.j1 : (x - 470 + y) < 145 ? C.j4 : C.j3); });
  t.hl(x0, x1 - 1, cy + 1, C.j1); t.hl(x0, x1 - 1, cy + 2, C.j3); t.hl(x0, x1 - 1, cy + 3, C.j1);
  for (let x = x0; x < x1; x++) { t.pt(x, y1 - 2, C.s0); t.pt(x, y1 - 1, C.k); }
  // le cadran d'étage (l'aiguille bouge)
  balayerDisque(480, 50, 15, (y, a, b) => { if (y > 52) return; for (let x = a; x <= b; x++) t.pt(x, y, C.j1); });
  balayerDisque(480, 50, 13, (y, a, b) => { if (y > 51) return; for (let x = a; x <= b; x++) t.pt(x, y, (x - 480) * (x - 480) + (y - 50) * (y - 50) > 120 ? C.j3 : C.m4); });
  for (let k = 0; k < 6; k++) {
    const ang = Math.PI + (k + .5) * Math.PI / 6;
    t.pt(Math.round(480 + Math.cos(ang) * 9), Math.round(50 + Math.sin(ang) * 9), C.k);
  }
  t.hl(465, 495, 52, C.j0);
  // les boutons d'appel, à droite
  bloc(t, 575, 136, 587, 168, R_OR);
  for (const [y, c] of [[142, C.j0], [156, C.j0]]) balayerDisque(581, y, 3, (yy, a, b) => { for (let x = a; x <= b; x++) t.pt(x, yy, c); });
}

// Les boîtes aux lettres en laiton, dans leur meuble de noyer.
function boitesAuxLettres(t) {
  remplir(t, 604, 96, 838, 200, (x, y) => PAL.teinter(t.px[y * W + x], C.k, .3, x, y));
  bloc(t, 612, 102, 830, 192, R_BOIS);
  remplir(t, 616, 106, 826, 188, () => C.b0);
  for (let i = 0; i < 12; i++) {
    const x = 620 + (i % 6) * 34, y = 110 + (i / 6 | 0) * 40;
    bloc(t, x, y, x + 30, y + 34, R_OR);
    // la fente, la porte-étiquette, la serrure
    t.hl(x + 6, x + 23, y + 9, C.k); t.hl(x + 6, x + 23, y + 10, C.j0); t.hl(x + 6, x + 23, y + 11, C.j4);
    remplir(t, x + 8, y + 16, x + 22, y + 21, (xx, yy) => yy === y + 16 ? C.j1 : C.m4);
    if (hacher(i, 1, 41) < .7) t.hl(x + 10, x + 10 + Math.floor(hacher(i, 2, 41) * 8) + 2, y + 18, C.m1);
    t.pt(x + 15, y + 26, C.k); t.pt(x + 15, y + 27, C.k); t.pt(x + 14, y + 26, C.j1);
    // du courrier qui dépasse de certaines
    if (i === 2 || i === 7 || i === 10) {
      remplir(t, x + 8, y + 5, x + 20, y + 10, (xx, yy) => yy === y + 5 ? C.w : xx === x + 19 ? C.m2 : i === 7 && yy === y + 7 ? C.e2 : C.m5);
    }
  }
  // une petite plaque gravée au-dessus
  bloc(t, 690, 88, 752, 100, R_OR);
  texte(t, 'COURRIER', 721, 91, 1, (x, y) => t.pt(x, y, C.j0));
}

// ---------------------------------------------------------------------------
// Le sol : damier de marbre vu en légère perspective (fuyante vers 480, -500),
// le tapis rouge jusqu'à l'ascenseur.
// ---------------------------------------------------------------------------
const VY = -500, TX = 40, TY = 30;
const echelle = y => (y - VY) / (H - VY);
function peindreSol(t) {
  const lnBase = Math.log(SOL - VY);
  for (let y = SOL; y < H; y++) {
    const s = echelle(y), v = (H - VY) / TY * (Math.log(y - VY) - lnBase);
    const j = Math.floor(v), fv = v - j, dv = 1 / (TY * s);
    const prof = (y - SOL) / (H - SOL);
    const fLum = 1.08 - prof * .38;
    for (let x = 0; x < W; x++) {
      const X = 480 + (x - 480) / s;            // la position ramenée au bas de l'écran
      const du = 1 / (TX * s);
      // le tapis : X entre 372 et 588
      if (X >= 372 && X < 588) {
        const tx = X - 372;
        let r, g, b, pal = TAPIS;
        const bord = tx < 3 || tx >= 213;
        if (bord) { t.px[y * W + x] = C.r0; continue; }
        if (tx < 12 || tx >= 204) {
          // le galon doré
          const e = tx < 12 ? tx : 215 - tx;
          if (e < 5) { r = 120; g = 36; b = 30; } else if (e < 7) { t.px[y * W + x] = (y + Math.floor(X)) % 3 ? C.j3 : C.j2; continue; } else { r = 150; g = 44; b = 36; }
        } else {
          // le champ : losanges à peine plus clairs, et le velours
          const cu = (tx - 108) / 22, cv = v * 1.3;
          const d = Math.abs(cu - Math.round(cu)) + Math.abs(cv - Math.round(cv));
          r = 140; g = 40; b = 34;
          if (d < .28 && d > .18) { r = 176; g = 64; b = 46; }
          r += (hacher(x, y, 31) - .5) * 26;
        }
        const usure = fbm(X * .03, v * .5, 2, 32);
        const f = fLum * (.85 + usure * .3);
        t.px[y * W + x] = pal.tramer(r * f, g * f, b * f, x, y, 2);
        continue;
      }
      const u = (X - 480) / TX + .5, i = Math.floor(u), fu = u - i;
      const creme = ((i + j) & 1) === 0;
      // les joints et le biseau des carreaux
      if (fu < du * .9 || fv < dv * .9) { t.px[y * W + x] = creme ? C.n1 : C.k; continue; }
      let rel = 0;
      if (fv < dv * 1.9) rel = .16; else if (fv > 1 - dv) rel = -.14;
      if (fu < du * 1.9) rel += .08; else if (fu > 1 - du) rel -= .1;
      // les reflets des appliques et de l'ascenseur, étirés sur la cire
      let reflet = 0;
      for (const sx of APPLIQUES) reflet += Math.exp(-(((x - sx) / 13) ** 2)) * .34;
      reflet += Math.exp(-(((x - 480) / 70) ** 4)) * .12;
      reflet *= lisse(430, SOL, y);
      const tache = (hacher(i, j, 34) - .5) * .08;
      const f = fLum * (1 + rel + tache) + reflet;
      if (creme) {
        // les veines du marbre
        const n = fbm(X * .025 + i * 3, v * 1.6, 3, 35 + (j & 3));
        const veine = Math.abs(n - .5) < .02 ? -.13 : Math.abs(n - .5) < .035 ? -.05 : 0;
        const ff = f + veine;
        t.px[y * W + x] = CREME.tramer(180 * ff, 168 * ff, 140 * ff, x, y, 2.2);
      } else {
        const n = fbm(X * .03 + i * 5, v * 2, 2, 36);
        const ff = f * (.9 + n * .2);
        t.px[y * W + x] = BRUN.tramer(122 * ff, 97 * ff, 70 * ff, x, y, 2.2);
      }
    }
  }
  // l'ombre de la plinthe sur le sol
  for (let y = SOL; y < SOL + 5; y++) for (let x = 0; x < W; x++) t.teinte(x, y, PAL, C.k, .5 - (y - SOL) * .1);
  // quelques fêlures
  for (const [cx, cy, sd] of [[180, 470, 1], [760, 330, 2], [300, 560, 3]]) {
    let x = cx, y = cy;
    for (let k = 0; k < 26; k++) {
      t.modifier(x, y, c => PAL.teinter(c, C.k, .6, x, y));
      x += hacher(k, sd, 37) < .5 ? 1 : 0; y += hacher(k, sd, 38) < .6 ? 1 : 0; x += 1;
    }
  }
}

// ---------------------------------------------------------------------------
let FOND = null;
function peindreFond() {
  const t = new Toile(W, H);
  peindreMur(t);
  peindreSol(t);
  ascenseur(t);
  porteSortie(t);
  lettresSortie(t, true);
  boitesAuxLettres(t);
  for (const sx of APPLIQUES) applique(t, sx);
  FOND = t;
}

// ---------------------------------------------------------------------------
// Ce qui bouge
// ---------------------------------------------------------------------------
function pluie(t, temps) {
  const { x0, x1, y0, y1 } = PORTE;
  for (const [a, b] of [[x0 + 6, x0 + 39], [x0 + 51, x1 - 6]]) {
    for (let k = 0; k < 7; k++) {
      const x = a + Math.floor(hacher(k, a, 51) * (b - a));
      const per = y1 - 18 - (y0 + 10), v = 90 + hacher(k, a, 52) * 60;
      const y = y0 + 10 + ((temps * v + hacher(k, a, 53) * per) % per);
      for (let d = 0; d < 4; d++) if (y - d > y0 + 10) t.pt(x, Math.round(y - d), d === 0 ? C.u4 : C.u3);
    }
    // une goutte qui coule lentement sur la vitre
    const q = (temps * .12 + (a & 7) * .13) % 1, gx = a + 10 + (a & 15);
    t.pt(gx, Math.round(y0 + 12 + q * (y1 - 36 - y0)), C.u4);
  }
}
function cadran(t, temps) {
  // l'ascenseur monte et descend entre les étages, avec un temps d'arrêt
  const cyc = (temps * .11) % 2, k = cyc < 1 ? lisse(0, .8, cyc) : 1 - lisse(1, 1.8, cyc);
  const ang = Math.PI + (.5 + k * 5) * Math.PI / 6;
  for (let r = 0; r < 10; r++) t.pt(Math.round(480 + Math.cos(ang) * r), Math.round(50 + Math.sin(ang) * r), r < 2 ? C.j0 : C.r3);
  t.pt(480, 50, C.k);
  // le voyant d'appel, qui clignote
  const on = Math.floor(temps * 1.6) % 2 === 0;
  balayerDisque(581, 142, 2, (yy, a, b) => { for (let x = a; x <= b; x++) t.pt(x, yy, on ? (yy < 142 ? C.y2 : C.y1) : C.j1); });
  if (on) for (const [dx, dy] of [[-3, 0], [3, 0], [0, -3], [0, 3]]) t.teinte(581 + dx, 142 + dy, PAL, C.y1, .4);
}
function flammes(t, temps) {
  for (const sx of APPLIQUES) {
    const v = Math.sin(temps * 9 + sx) + Math.sin(temps * 23 + sx * 2);
    const c = v > 1.2 ? C.w : v < -1.3 ? C.y1 : C.y2;
    for (let y = AY - 4; y < AY - 1; y++) for (let x = sx - 2; x <= sx + 2; x++) t.pt(x, y, c);
    if (v > 1.2) for (let x = sx - 9; x <= sx + 9; x++) t.teinte(x, AY - 9, PAL, C.y2, .5);
  }
}
// Des poussières qui flottent dans la lumière des appliques.
function poussieres(t, temps) {
  for (let i = 0; i < 26; i++) {
    const sx = APPLIQUES[i % 4];
    const ph = temps * (.05 + hacher(i, 1, 61) * .05) + hacher(i, 2, 61);
    const q = ph % 1;
    const x = Math.round(sx + (hacher(i, 3, 61) - .5) * 90 + Math.sin(temps * .7 + i) * 6);
    const y = Math.round(150 - q * 140);
    const a = Math.sin(q * Math.PI) * lumMur(x, y);
    if (a > .25) t.teinte(x, y, PAL, C.y2, Math.min(1, a));
  }
}

export function creer() {
  if (!FOND) peindreFond();
  const t = new Toile(W, H);
  function image(temps) {
    t.copier(FOND);
    pluie(t, temps);
    cadran(t, temps);
    flammes(t, temps);
    poussieres(t, temps);
    // le caisson SORTIE grésille de loin en loin
    if (Math.sin(temps * 2.3) + Math.sin(temps * 13.7) > 1.75) lettresSortie(t, false);
    return t;
  }
  return { image };
}
