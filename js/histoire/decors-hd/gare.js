// ---------------------------------------------------------------------------
// GARE DE BRUMECOURT-LA-DRACHE — chapitre 2, salle 1 : l'arrivée au Ch'Nord.
//
// LUMIÈRE (déclarée d'abord, tout en découle) :
//  - un ciel bas gris-violet, uniforme, qui éclaire tout par le haut, sans
//    ombre franche : les volumes se lisent au bord haut clair / bord bas sombre ;
//  - la brume monte du bas du ciel : plus c'est loin, plus c'est pâle et violet
//    (terrils, beffroi, corons du fond) ;
//  - des sources chaudes qui n'éclairent que leur mètre carré : fenêtres de la
//    gare, globes de la marquise, réverbères du quai (l'un grésille), le phare
//    du train ;
//  - le sol est mouillé : il reflète tout ce qui est derrière, en plus sombre
//    et plus bleu, et chaque lumière y traîne en colonne.
//
// MATIÈRES : brique rouge sombre à joints gris, pierre bleue des bandeaux,
// ardoise des combles, fonte vert-noir de la marquise, verre laiteux, grès du
// quai, ballast, tôle rouge et crème de l'autorail, émail bleu des panneaux.
//
// Plan (vue de côté) : ciel 0-110, gare en brique 14-230 (pignon à pas de
// moineau et horloge au centre), voie 230-248 avec l'autorail à gauche, quai
// où l'on se bat 248-600.
//
// Deux écrans et demi de large (2400 × 600) : la caméra suit le héros, on
// arrive par la GAUCHE et on sort à DROITE.
//   x 0–960      la gare (l'ancienne salle, intacte) : autorail, marquise, quai
//                de grès, et vers x 874 la grille du quai qui s'ouvre sur la
//                rue pavée ;
//   x 960–1500   LA VOIE DE GARAGE : un caniveau de granit, puis la cour
//                pavée des marchandises ; sur la voie, trois wagons-tombereaux
//                « HOUILLÈRES DU NORD » pleins de charbon, un réverbère, des
//                sacs de charbon, un tas de caisses (obstacle) ;
//   x 1500–1950  LE POSTE D'AIGUILLAGE : poste de brique sur pilotis, château
//                d'eau derrière, sémaphore au feu rouge, passage à niveau (la
//                rue traverse la voie et file au fond), barrières levées, deux
//                feux qui clignotent en alternance ; des sacs tombés (obstacle) ;
//   x 1950–2400  LA RUE QUI MONTE AUX CORONS : deux maisons de ville (dont le
//                tabac à la carotte rouge), la baraque « FRITERIE CHEZ MOMO »,
//                et l'arche « CORONS ► » sous laquelle la rue grimpe : la
//                sortie, x 2290–2400.
// Au fond, de gauche à droite : terrils, chevalements, cheminée d'usine,
// clocher, dans la brume.
//
// LUMIÈRES NEUVES : réverbère de la cour, fenêtres du poste, feu rouge du
// sémaphore, feux du passage à niveau (rouges, en alternance), fenêtres des
// maisons, la carotte du tabac, la friterie (comptoir doré, enseigne qui
// grésille), les deux lanternes de l'arche ; toutes traînent dans les flaques.
// MATIÈRES NEUVES : bois noirci et tôle des tombereaux, charbon luisant, jute
// des sacs, fonte des pilotis et du château d'eau, granit du caniveau, pavés
// de la cour (vue sans point de fuite : joints qui reculent verticaux), bois
// peint de la baraque, tôle ondulée du volet.
// CE QUI BOUGE (en plus) : feux du passage à niveau, enseigne de la friterie,
// fumée de la friterie et du poêle du poste, pluie et brume sur toute la
// largeur.
// ---------------------------------------------------------------------------
import { Toile, Palette, fbm, bruit, hacher, lisse, balayerDisque, balayerEllipse, balayerPoly, glyphes3x5 } from '../../render/pixelart.js';

// ---------------------------------------------------------------------------
// Ce dont le jeu se sert (BORNES, OBSTACLES : les PIEDS des persos ; SORTIE :
// le centre du perso, les pieds sont 48 px plus bas).
// ---------------------------------------------------------------------------
export const LARGEUR = 2400;
export const BORNES = [40, 254, 2360, 588];
export const SORTIE = [2290, 280, 2400, 520];
export const OBSTACLES = [
  [1180, 398, 1262, 440],   // le tas de caisses de la cour
  [1680, 402, 1752, 440]    // les sacs de charbon tombés d'une charrette
];
// Centre de chaque wagon-tombereau ; y = le haut du tas de charbon (les
// ennemis en sautent).
export const WAGONS = [[1060, 172], [1210, 169], [1360, 172]];
export const AIGUILLAGE = 1583;   // centre du poste d'aiguillage
export const PASSAGE = 1810;      // centre du passage à niveau
export const FRITERIE = 2130;     // centre de la friterie

const W = LARGEUR, H = 600;
const W0 = 960;            // l'ancienne salle, de 0 à 960, reste telle quelle
const YB = 248;            // bord arrière du quai
const YH = -300;           // horizon de la perspective du sol

const PAL = new Palette({
  // Ciel bas et brume
  v0: '#16141f', v1: '#221f2e', v2: '#302c3e', v3: '#413c50', v4: '#555066', v5: '#6b657b', v6: '#847e92', v7: '#a09aac', v8: '#bdb8c6',
  // Brique
  b0: '#1c0e0e', b1: '#2e1513', b2: '#441d19', b3: '#5c271f', b4: '#753226', b5: '#8f412f', b6: '#a8553b',
  // Joints, pierre bleue des bandeaux
  j1: '#2b2729', j2: '#433d3d', p1: '#4f4c52', p2: '#6a666c', p3: '#8a8588', p4: '#aaa49f', p5: '#cbc4ba', p6: '#e6dfd2',
  // Ardoise, zinc
  a0: '#111219', a1: '#1b1d26', a2: '#282b37', a3: '#383d4c', a4: '#4f5566', a5: '#6c7386',
  // Fonte de la marquise
  f0: '#0b100f', f1: '#141c1a', f2: '#1f2b27', f3: '#2e3f38', f4: '#46604f', f5: '#64826c',
  // Verre
  g1: '#3d4556', g2: '#566078', g3: '#76829a', g4: '#9ea9bc', g5: '#c4cdda',
  // Lumière chaude
  l0: '#4a2c10', l1: '#8a4e18', l2: '#c97d26', l3: '#f0aa3c', l4: '#ffd677', l5: '#fff1c2',
  // Autorail : rouge, crème, gris du toit
  r0: '#2c0b0d', r1: '#541416', r2: '#7e1f1d', r3: '#a52d25', r4: '#c84634',
  c1: '#7c705c', c2: '#a69a7e', c3: '#cdc1a0', c4: '#e8dfc2',
  // Quai : grès bleu-gris, bitume
  s0: '#0f0f16', s1: '#181820', s2: '#22222c', s3: '#2d2d39', s4: '#3a3a47', s5: '#4a4a58', s6: '#5d5c6a', s7: '#74727f',
  // Ballast, rouille
  e1: '#2a2420', e2: '#3e3530', e3: '#574a40', e4: '#73614f', u1: '#5a2a14', u2: '#8a4520',
  // Bande d'éveil jaune
  y1: '#6e5c1c', y2: '#a88c2a', y3: '#d2b444',
  // Terrils
  t0: '#0b0b10', t1: '#14141b', t2: '#1e1e27', t3: '#2a2934',
  // Émail bleu, blanc, rouge VAFC
  n0: '#0a1430', n1: '#142a66', n2: '#1f3f94', n3: '#3a5cb4', w: '#f2ede2', w2: '#c9c4ba',
  x1: '#7a1418', x2: '#c22a2a',
  k: '#07060a'
});
const C = PAL.c;
// La palette de la partie neuve : la même, plus le bois noirci, le jute et les
// rouges vifs des feux (PAL reste telle quelle : l'ancienne salle ne bouge pas
// d'un pixel).
const PAL2 = new Palette({
  ...PAL.def,
  x3: '#ff4b3a', x4: '#ffb4a2',
  o0: '#120d0b', o1: '#1f1813', o2: '#2f251d', o3: '#433528', o4: '#5b4835', o5: '#7a6244'
});
const C2 = PAL2.c;
const BOIS = PAL2.sous(['k', 'o0', 'o1', 'o2', 'o3', 'o4', 'o5']);
const CHARBON = PAL2.sous(['k', 'a0', 'a1', 'a2', 'a3', 'a4', 'a5']);
const CIEL = PAL.sous(['v0', 'v1', 'v2', 'v3', 'v4', 'v5', 'v6', 'v7', 'v8']);
const BRIQUE = PAL.sous(['b0', 'b1', 'b2', 'b3', 'b4', 'b5', 'b6', 'j1', 'j2']);
const PIERRE = PAL.sous(['j1', 'p1', 'p2', 'p3', 'p4', 'p5', 'p6']);
const ARDOISE = PAL.sous(['a0', 'a1', 'a2', 'a3', 'a4', 'a5']);
const VERRE = PAL.sous(['g1', 'g2', 'g3', 'g4', 'g5', 'f2', 'f3']);
const CHAUD = PAL.sous(['l0', 'l1', 'l2', 'l3', 'l4', 'l5']);
const QUAI = PAL.sous(['s0', 's1', 's2', 's3', 's4', 's5', 's6', 's7']);
const BALLAST = PAL.sous(['s0', 's1', 'e1', 'e2', 'e3', 'e4']);
const TERRIL = PAL.sous(['t0', 't1', 't2', 't3', 'v2', 'v3', 'v4', 'v5']);
const ROUGE = PAL.sous(['r0', 'r1', 'r2', 'r3', 'r4']);
const CREME = PAL.sous(['c1', 'c2', 'c3', 'c4', 'p2', 'p3']);

const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const r8 = c => c & 255, v8 = c => (c >>> 8) & 255, b8 = c => (c >>> 16) & 255;

// Texte en police 3×5, agrandi, avec une ombre portée d'un pixel.
function texte(t, s, x, y, c, ech = 1, ombre = 0) {
  const larg = glyphes3x5(s, () => {});
  if (ombre) glyphes3x5(s, (gx, gy) => t.rect(x + gx * ech + 1, y + gy * ech + 1, ech, ech, ombre));
  glyphes3x5(s, (gx, gy) => t.rect(x + gx * ech, y + gy * ech, ech, ech, c));
  return larg * ech;
}
const largeurTexte = (s, ech = 1) => glyphes3x5(s, () => {}) * ech;

// Une brique : rang décalé, joint d'un pixel, chaque brique sa teinte, la
// crasse qui coule en traînées verticales. Renvoie la couleur idéale.
function couleurBrique(x, y, lum, bw = 11, bh = 4, graine = 1) {
  const ry = Math.floor(y / bh), off = (ry & 1) ? (bw >> 1) : 0;
  const rx = Math.floor((x + off) / bw);
  const jx = (x + off) - rx * bw, jy = y - ry * bh;
  const crasse = fbm(x * .07, y * .012, 3, graine + 7);
  if (jy === bh - 1 || jx === bw - 1) {
    const l = (56 + crasse * 18) * lum;
    return [l * 1.05, l * .95, l * .95];
  }
  const h = hacher(rx, ry, graine);
  let r = 128 + (h - .5) * 46, g = 52 + (h - .5) * 18, b = 40 + (h - .5) * 12;
  if (h > .93) { r -= 40; g -= 16; b -= 8; }           // brique cuite noire
  if (jy === 0) { r += 14; g += 6; b += 5; }           // arête haute qui prend le ciel
  const k = lum * (1.12 - crasse * .55);
  return [r * k, g * k, b * k];
}

// Projection du quai : (x, y) écran → (X, Z) monde.
function solXZ(x, y) {
  const D = y - YH;
  return [(x - 480) * 900 / D, 54000 / D];
}

// ---------------------------------------------------------------------------
// Le fond fixe
// ---------------------------------------------------------------------------
let FOND = null;
const LUMIERES = [];        // [x, y, rayon, force] : traînées sur le sol mouillé
let FLAQUE = null;          // 1 = flaque (les gouttes y font des ronds)

function peindreCiel(t) {
  for (let y = 0; y < 250; y++) for (let x = 0; x < W; x++) {
    // Nuages bas en bandes étirées, plus clairs vers l'horizon brumeux.
    const n = fbm(x * .006 + y * .004, y * .03, 4, 11);
    const m = fbm(x * .02, y * .05, 2, 12);
    const k = lisse(0, 170, y);
    let l = 34 + k * 70 + (n - .5) * 56 + (m - .5) * 14;
    // Ventres sombres des nuages
    if (n > .58) l -= (n - .58) * 70 * (1 - k * .5);
    // Rideaux de pluie au loin : stries obliques plus claires
    const st = Math.sin((x + y * .35) * .09 + fbm(x * .01, 0, 2, 13) * 6);
    if (st > .93) l += 7;
    t.px[y * W + x] = CIEL.tramer(l * .93, l * .88, l * 1.1, x, y, 1.6);
  }
}

// Un terril : un cône aux flancs creusés, ravinés par la pluie, sommet émoussé.
function terril(t, cx, base, demi, haut, brume) {
  for (let x = cx - demi; x <= cx + demi; x++) {
    const u = Math.abs(x - cx) / demi;
    const prof = Math.pow(1 - u, 1.35);
    const top = Math.round(base - haut * Math.min(1, prof * 1.08) + fbm(x * .08, 3, 2, cx) * 4);
    for (let y = top; y < base; y++) {
      const ravine = Math.sin(x * .55 + (y - top) * .05 * (x < cx ? -1 : 1) + fbm(x * .1, y * .02, 2, 21) * 4);
      const cote = x < cx ? .85 : 1.15;            // le ciel éclaire un peu le flanc gauche
      let l = (20 + ravine * 5 + (hacher(x, y, 22) - .5) * 6) / cote;
      if (y - top < 2) l += 10;
      l = l + (brume - l) * lisse(top, base, y) * .2;
      const p = Math.max(0, (brume - 20) / 90);
      t.px[y * W + x] = TERRIL.tramer(l + (brume - l) * p, l + (brume - l) * p, l * 1.15 + (brume * 1.1 - l) * p, x, y, 2);
    }
  }
}

// Le beffroi au loin : tour carrée, tourelles d'angle, bulbe et flèche.
function beffroiLointain(t, cx, base) {
  const L = (x, y, l) => t.pt(x, y, CIEL.tramer(l * .9, l * .86, l * 1.08, x, y, 2.5));
  for (let y = 46; y < base; y++) for (let x = cx - 13; x <= cx + 13; x++) {
    let l = 46 + (x < cx - 8 ? 6 : 0) - lisse(80, base, y) * -18;
    if ((y - 46) % 30 === 0) l += 8;
    L(x, y, l);
  }
  // Abat-sons et baies du carillon
  for (const yy of [60, 92]) for (let x = cx - 9; x <= cx + 9; x += 6) for (let y = yy; y < yy + 14; y++) for (let i = 0; i < 3; i++) t.pt(x + i, y, (y - yy) % 3 === 0 ? C.v4 : C.v1);
  // L'horloge éclairée
  balayerDisque(cx, 116, 5, (y, a, b) => { for (let x = a; x <= b; x++) t.pt(x, y, (x + y) & 1 ? C.l3 : C.l4); });
  t.pt(cx, 113, C.l0); t.pt(cx, 114, C.l0); t.pt(cx + 1, 116, C.l0); t.pt(cx + 2, 116, C.l0);
  // Tourelles d'angle à poivrières
  for (const s of [-1, 1]) {
    const tx = cx + s * 15;
    for (let y = 40; y < 52; y++) for (let x = tx - 3; x <= tx + 3; x++) L(x, y, 50);
    for (let k = 0; k < 10; k++) for (let x = tx - 3 + (k >> 2); x <= tx + 3 - (k >> 2); x++) L(x, 39 - k, 42);
  }
  // Bulbe, lanternon, flèche
  balayerEllipse(cx, 36, 11, 10, (y, a, b) => { for (let x = a; x <= b; x++) if (y <= 44) L(x, y, 52 - (x - cx) * .8); });
  for (let y = 18; y < 28; y++) for (let x = cx - 3; x <= cx + 3; x++) L(x, y, (y & 3) === 0 ? 40 : 54);
  balayerEllipse(cx, 16, 4, 4, (y, a, b) => { for (let x = a; x <= b; x++) L(x, y, 50); });
  for (let y = 0; y < 12; y++) t.pt(cx, y, C.v3);
  t.pt(cx - 1, 4, C.v3); t.pt(cx + 1, 4, C.v3); t.pt(cx - 2, 4, C.v3); t.pt(cx + 2, 4, C.v3);
  // Quelques fenêtres allumées
  for (const [x, y] of [[cx - 5, 140], [cx + 4, 152], [cx - 2, 168]]) { t.pt(x, y, C.l3); t.pt(x, y + 1, C.l2); }
}

// Un chevalement de mine au loin, en treillis.
function chevalement(t, cx, base, h, c) {
  const top = base - h;
  for (let k = 0; k <= h; k++) {
    const y = base - k, d = Math.round(14 - k * 8 / h);
    t.pt(cx - d, y, c); t.pt(cx + d, y, c);
    if (k % 8 === 0) t.hl(cx - d, cx + d, y, c);
    if (k % 8 < 8) { const e = (k % 8) / 8; t.pt(Math.round(cx - d + e * 2 * d), y, c); }
  }
  // La jambe de force oblique
  t.ligne(cx - 6, top + 4, cx - 30, base, c);
  t.ligne(cx - 6, top + 10, cx - 26, base, c);
  // Les molettes
  for (const dx of [-4, 5]) balayerDisque(cx + dx, top - 2, 4, (y, a, b) => { t.pt(a, y, c); t.pt(b, y, c); });
  t.hl(cx - 8, cx + 9, top + 2, c);
}

// Corons du fond, dans la brume, à droite derrière la grille de sortie.
function coronsLointains(t, x0, x1, base) {
  for (let x = x0; x < x1; x++) {
    const m = (x - x0) % 34;
    const toit = base - 26 + (m < 3 ? 0 : 0);
    for (let y = toit - (m > 4 && m < 9 ? 7 : 0); y < base; y++) {
      let l = y < toit ? 52 : y < toit + 4 ? 58 - (y - toit) * 2 : 66;
      if (y >= toit + 9 && y < toit + 15 && (m === 14 || m === 15 || m === 24 || m === 25)) {
        t.pt(x, y, hacher(Math.floor((x - x0) / 34), m > 20 ? 1 : 0, 31) < .55 ? C.l3 : C.v3); continue;
      }
      t.pt(x, y, CIEL.tramer(l * .95, l * .86, l * 1.05, x, y, 2.5));
    }
  }
}

// ---------------------------------------------------------------------------
// La gare : deux ailes à combles d'ardoise, un pavillon central à pignon à pas
// de moineau qui porte l'horloge, un bandeau de pierre gravé au nom de la gare,
// la marquise de fonte et de verre au-dessus de son quai.
// ---------------------------------------------------------------------------
const GX0 = 330, GX1 = 884, PX0 = 566, PX1 = 714, PCX = 640;
const HORLOGE = { x: PCX, y: 50, r: 16 };
function pignon(y) { // demi-largeur du pignon à la hauteur y (marches)
  if (y >= 72) return (PX1 - PX0) / 2;
  const marche = Math.floor((72 - y) / 9);
  return Math.max(10, (PX1 - PX0) / 2 - marche * 12);
}
function peindreGare(t) {
  // Murs des ailes et du pavillon
  for (let y = 14; y < 230; y++) for (let x = GX0; x < GX1; x++) {
    const pav = x >= PX0 && x < PX1;
    if (!pav && y < 82) continue;
    if (pav && Math.abs(x + .5 - PCX) > pignon(y)) continue;
    let lum = .78 - lisse(160, 230, y) * .25;
    // chaînages de pierre aux angles du pavillon et des ailes
    const bordPav = pav && (x - PX0 < 7 || PX1 - 1 - x < 7);
    const bordAile = x - GX0 < 6 || GX1 - 1 - x < 6;
    if ((bordPav || bordAile) && ((y >> 3) & 1 ? true : (bordPav ? (x - PX0 < 4 || PX1 - 1 - x < 4) : (x - GX0 < 3 || GX1 - 1 - x < 3)))) {
      const l = 120 + fbm(x * .2, y * .2, 2, 3) * 40 - lisse(160, 230, y) * 40 - ((y & 7) === 7 ? 30 : 0);
      t.px[y * W + x] = PIERRE.tramer(l * .95, l * .93, l, x, y, 2);
      continue;
    }
    if (pav) lum += .06;
    const [r, g, b] = couleurBrique(x, y, lum, 11, 4, pav ? 2 : 1);
    t.px[y * W + x] = BRIQUE.tramer(r, g, b, x, y, 2.2);
  }
  // Marches du pignon : chaperons de pierre
  for (let y = 14; y < 72; y++) {
    const d = pignon(y), dh = pignon(y - 1);
    if (dh < d || y === 14) for (let x = Math.round(PCX - d) - 1; x <= Math.round(PCX + d); x++) {
      t.pt(x, y - 1, C.p5); t.pt(x, y, C.p3); t.pt(x, y + 1, C.p2);
    }
  }
  // Fleuron au sommet
  for (let y = 4; y < 13; y++) t.pt(PCX, y, C.p4);
  balayerDisque(PCX, 6, 2, (y, a, b) => { for (let x = a; x <= b; x++) t.pt(x, y, C.p5); });
  // Combles d'ardoise des ailes, avec lucarnes à fronton
  for (const [a, b] of [[GX0, PX0], [PX1, GX1]]) {
    for (let y = 58; y < 82; y++) {
      const ret = Math.round((82 - y) * .55);
      for (let x = a + ret; x < b - ret; x++) {
        if (x >= PX0 && x < PX1) continue;
        const rang = (y - 58) % 4, dec = ((y - 58) >> 2) & 1 ? 3 : 0;
        let l = 52 + (rang === 0 ? -14 : rang === 1 ? 8 : 0) + ((x + dec) % 6 === 0 ? -10 : 0) + (hacher(x / 6 | 0, y >> 2, 41) - .5) * 14;
        l += lisse(58, 82, y) * 8;
        t.px[y * W + x] = ARDOISE.tramer(l * .9, l * .95, l * 1.15, x, y, 2);
      }
      t.pt(a + ret, y, C.a0); t.pt(b - ret - 1, y, C.a0);
    }
    t.hl(a + 13, b - 14, 57, C.a5);   // faîtage de zinc
    for (let lx = a + 34; lx < b - 30; lx += 58) {
      if (lx > PX0 - 20 && lx < PX1 + 4) continue;
      // Lucarne : jouées de zinc, fenêtre allumée ou noire, fronton
      for (let y = 62; y < 80; y++) for (let x = lx; x < lx + 14; x++) {
        const bord = x === lx || x === lx + 13;
        let c = bord ? C.a4 : C.p3;
        if (y > 66 && y < 78 && x > lx + 2 && x < lx + 11) c = hacher(lx, 1, 42) < .5 ? (y < 69 ? C.l4 : C.l3) : C.a1;
        if (x === lx + 7 && y > 66 && y < 78) c = C.f1;
        t.pt(x, y, c);
      }
      for (let k = 0; k < 6; k++) t.hl(lx - 1 + k, lx + 14 - k, 61 - k, k === 0 ? C.p2 : C.p4);
    }
  }
  // Corniche et bandeau gravé
  for (let x = GX0 - 3; x < GX1 + 3; x++) {
    t.pt(x, 82, C.p6); t.pt(x, 83, C.p4); t.pt(x, 84, C.p2); t.pt(x, 85, C.j1);
    if ((x & 3) === 0) { t.pt(x, 86, C.p3); t.pt(x, 87, C.j1); }
  }
  for (let y = 88; y < 102; y++) for (let x = GX0; x < GX1; x++) {
    const l = 132 + fbm(x * .05, y * .3, 2, 43) * 30 - (y === 101 ? 50 : 0) + (y === 88 ? 20 : 0);
    t.px[y * W + x] = PIERRE.tramer(l * .94, l * .93, l, x, y, 2);
  }
  {
    const s = 'GARE DE BRUMECOURT-LA-DRACHE', lw = largeurTexte(s, 2), x0 = Math.round(PCX - lw / 2);
    // lettres de fonte dorée, ombre portée sur la pierre
    glyphes3x5(s, (gx, gy) => { t.rect(x0 + gx * 2 + 1, 90 + gy * 2 + 1, 2, 2, C.p1); });
    glyphes3x5(s, (gx, gy) => { t.rect(x0 + gx * 2, 90 + gy * 2, 2, 2, C.l1); t.pt(x0 + gx * 2, 90 + gy * 2, C.l2); });
  }
  // Frise de briques posées en dents de scie sous le bandeau, et petits
  // oculus d'aération
  for (let x = GX0 + 6; x < GX1 - 6; x++) {
    if (x >= PX0 && x < PX1) continue;
    const m = x % 6;
    for (let k = 0; k < 4 - Math.abs(m - 2.5) | 0; k++) t.pt(x, 103 + k, k === 0 ? C.b6 : C.b5);
    t.pt(x, 102, C.b1);
  }
  for (let x = GX0 + 30; x < GX1 - 20; x += 60) {
    if (x > PX0 - 10 && x < PX1 + 4) continue;
    balayerDisque(x, 108, 3, (y, a, b) => { for (let xx = a; xx <= b; xx++) t.pt(xx, y, C.p4); });
    balayerDisque(x, 108, 1, (y, a, b) => { for (let xx = a; xx <= b; xx++) t.pt(xx, y, hacher(x, 0, 48) < .5 ? C.l3 : C.k); });
  }
  // Le pavillon : grande baie en plein cintre sous l'horloge
  baie(t, PCX - 18, 74, 36, 12, true, true);
  // L'horloge : cadran crème, couronne de fonte, chiffres en traits
  balayerDisque(HORLOGE.x, HORLOGE.y, HORLOGE.r + 3, (y, a, b) => { for (let x = a; x <= b; x++) t.pt(x, y, C.p4); });
  balayerDisque(HORLOGE.x, HORLOGE.y, HORLOGE.r + 1, (y, a, b) => { for (let x = a; x <= b; x++) t.pt(x, y, C.f1); });
  balayerDisque(HORLOGE.x, HORLOGE.y, HORLOGE.r, (y, a, b) => {
    for (let x = a; x <= b; x++) {
      const d = Math.hypot(x - HORLOGE.x + 4, y - HORLOGE.y + 4);
      const l = 225 - d * 2.2;
      t.px[y * W + x] = CREME.tramer(l, l * .95, l * .82, x, y, 2);
    }
  });
  for (let h = 0; h < 12; h++) {
    const a = h / 12 * Math.PI * 2, L = h % 3 === 0 ? 4 : 2;
    for (let k = 0; k < L; k++) t.pt(Math.round(HORLOGE.x + Math.sin(a) * (HORLOGE.r - 1 - k)), Math.round(HORLOGE.y - Math.cos(a) * (HORLOGE.r - 1 - k)), C.f0);
  }
  // Rez-de-chaussée, sous la marquise : grandes portes-fenêtres allumées
  for (let x = GX0 + 14; x < GX1 - 30; x += 46) baie(t, x, 166, 26, 52, hacher(x, 3, 45) < .8, true);
  // Affiches entre les baies
  affiche(t, GX0 + 46, 176, 'vafc');
  affiche(t, GX0 + 46 + 46 * 6, 176, 'frites');
  affiche(t, GX0 + 46 + 46 * 9, 176, 'pigeon');
  // Pied de façade, quai de la gare
  for (let x = GX0 - 40; x < W; x++) {
    for (let y = 222; y < 230; y++) {
      const l = y === 222 ? 150 : y === 223 ? 120 : 70 + fbm(x * .1, y, 2, 46) * 20 - (y - 224) * 6;
      t.px[y * W + x] = PIERRE.tramer(l * .95, l * .93, l, x, y, 2);
    }
  }
}

// Baie cintrée : encadrement de pierre, petits-bois, vitre allumée ou sombre,
// appui. `grand` = imposte en éventail.
function baie(t, x0, y0, l, h, allumee, grand = false) {
  const cx = x0 + l / 2, r = l / 2;
  for (let y = y0 - 2; y < y0 + h + 2; y++) for (let x = x0 - 2; x < x0 + l + 2; x++) {
    const dy = y0 + r - y;
    const dans = (yy, m) => yy >= y0 + r || Math.hypot(x + .5 - cx, y0 + r - yy) < r + m;
    if (!dans(y, 2)) continue;
    if (!dans(y, 0) || x < x0 || x >= x0 + l || y >= y0 + h) {
      // encadrement de pierre (clé au sommet)
      t.pt(x, y, y < y0 + 2 && Math.abs(x + .5 - cx) < 2 ? C.p6 : (x < cx ? C.p4 : C.p3));
      continue;
    }
    const u = (x - x0) / l, v = (y - y0) / h;
    let c;
    if (allumee) {
      const l2 = 1 - Math.abs(u - .4) * .9 - v * .25;
      c = CHAUD.tramer(150 + l2 * 110, 90 + l2 * 100, 30 + l2 * 60, x, y, 2);
    } else {
      const l2 = 40 + (1 - v) * 24 + (u < .3 ? 10 : 0);
      c = VERRE.tramer(l2, l2 * 1.05, l2 * 1.3, x, y, 2);
      // le ciel s'y reflète en biais
      if (((x - x0) + (y - y0)) % 11 < 2) c = C.g2;
    }
    // petits-bois
    const pb = grand ? 7 : 6;
    if ((x - x0) % pb === pb - 1 || (y >= y0 + r && (y - y0 - r) % 9 === 8)) c = C.f1;
    if (y < y0 + r && Math.abs(Math.atan2(x + .5 - cx, y0 + r - y)) % .5 < .08) c = C.f1;
    if (y === y0 + r) c = C.f1;
    t.pt(x, y, c);
    void dy;
  }
  // Appui
  t.hl(x0 - 3, x0 + l + 2, y0 + h + 1, C.p5); t.hl(x0 - 3, x0 + l + 2, y0 + h + 2, C.p2);
  if (allumee) LUMIERES.push([cx, y0 + h, l * .45, .22]);
}

function affiche(t, x0, y0, sorte) {
  const l = 16, h = 26;
  for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + l; x++) {
    let c = C.w2;
    if (sorte === 'vafc') {
      c = ((x - x0) >> 2) & 1 ? C.w : C.x2;                   // maillot rayé rouge et blanc
      if (y > y0 + 16) c = C.x1;
    } else if (sorte === 'frites') {
      c = y < y0 + 8 ? C.x2 : C.l4;
      if (y > y0 + 10 && y < y0 + 22 && x > x0 + 4 && x < x0 + 12) c = ((x + y) & 3) ? C.l3 : C.l2;  // cornet
    } else {
      c = y < y0 + 7 ? C.n1 : C.w2;
    }
    if (hacher(x, y, 47) < .08) c = C.p2;                    // usée, déchirée
    if (x === x0 || x === x0 + l - 1 || y === y0 || y === y0 + h - 1) c = C.j1;
    t.pt(x, y, c);
  }
  if (sorte === 'vafc') { texte(t, 'ALLEZ', x0 - 2 + 0, y0 + 18, C.w); }
  if (sorte === 'frites') texte(t, 'FRIT', x0 + 1, y0 + 2, C.w);
  if (sorte === 'pigeon') {
    // un pigeon voyageur, de profil
    const P = [[6, 12], [7, 11], [8, 11], [9, 11], [10, 12], [5, 13], [6, 13], [7, 13], [8, 13], [9, 13], [10, 13], [11, 13], [4, 14], [5, 14], [6, 14], [7, 14], [8, 14], [9, 14], [10, 14], [6, 15], [7, 15], [8, 15], [9, 15], [7, 16], [9, 16]];
    for (const [i, j] of P) t.pt(x0 + i, y0 + j, C.a3);
    t.pt(x0 + 10, y0 + 11, C.k); t.pt(x0 + 11, y0 + 12, C.y2);
    texte(t, 'CH', x0 + 1, y0 + 1, C.w); texte(t, 'TI', x0 + 9, y0 + 1, C.w);
  }
}

// La marquise : sous-face vitrée entre des fermes de fonte, lambrequin
// découpé, colonnes à chapiteau et consoles en volutes, globes allumés.
const MQ = { x0: GX0 - 10, x1: GX1 + 6, y0: 112, y1: 150, yL: 159 };
const COLONNES = [];
for (let x = MQ.x0 + 22; x < MQ.x1 - 10; x += 92) COLONNES.push(x);
function peindreMarquise(t) {
  for (let y = MQ.y0; y < MQ.y1; y++) for (let x = MQ.x0; x < MQ.x1; x++) {
    const v = (y - MQ.y0) / (MQ.y1 - MQ.y0);
    // le verre laiteux s'éclaire vers le bord, côté ciel
    let l = 92 + v * 50 + (fbm(x * .03, y * .1, 2, 51) - .5) * 26;
    const pan = (x - MQ.x0) % 23;
    if (pan < 2) l = 26;                                     // fers à T
    else if ((y - MQ.y0) % 9 === 0) l = 40;                  // pannes
    else if (hacher(Math.floor((x - MQ.x0) / 23), (y - MQ.y0) / 9 | 0, 52) < .08) l -= 40; // vitre cassée/sale
    if (pan === 2 && l > 30) l += 20;
    t.px[y * W + x] = VERRE.tramer(l * .9, l * .95, l * 1.12, x, y, 2);
  }
  // Arcs de fer forgé d'une colonne à l'autre, avec leurs rayons
  for (let i = 0; i + 1 < COLONNES.length; i++) {
    const a = COLONNES[i], b = COLONNES[i + 1], cx = (a + b) / 2, rx = (b - a) / 2, ry = MQ.y1 - MQ.y0 - 8;
    for (let k = 0; k <= 160; k++) {
      const an = Math.PI * k / 160, x = Math.round(cx - Math.cos(an) * rx), y = Math.round(MQ.y1 - Math.sin(an) * ry);
      t.pt(x, y, C.f1); t.pt(x, y + 1, C.f3);
    }
    for (let k = 1; k < 8; k++) {
      const an = Math.PI * k / 8;
      t.ligne(Math.round(cx - Math.cos(an) * rx), Math.round(MQ.y1 - Math.sin(an) * ry), Math.round(cx - Math.cos(an) * 8), Math.round(MQ.y1 - Math.sin(an) * 6), C.f1);
    }
    balayerEllipse(cx, MQ.y1, 8, 6, (y, x0, x1) => { if (y <= MQ.y1) { t.pt(x0, y, C.f1); t.pt(x1, y, C.f1); } });
    balayerDisque(Math.round(cx), MQ.y1 - 2, 2, (y, x0, x1) => { for (let x = x0; x <= x1; x++) t.pt(x, y, C.f4); });
  }
  // Ferme de rive et lambrequin découpé en ogives (bois peint vert sombre)
  for (let x = MQ.x0; x < MQ.x1; x++) {
    t.pt(x, MQ.y1, C.f0); t.pt(x, MQ.y1 + 1, C.f3); t.pt(x, MQ.y1 + 2, C.f2);
    const m = (x - MQ.x0) % 8;
    const bas = MQ.y1 + 3 + Math.round(6 - Math.abs(m - 3.5) * 1.6);
    for (let y = MQ.y1 + 3; y <= bas; y++) t.pt(x, y, m === 0 ? C.f0 : y === bas ? C.f1 : m < 3 ? C.f4 : C.f3);
    if (m === 3 && hacher(x, 1, 53) < .5) t.pt(x, bas - 2, C.f0);   // trou en trèfle
  }
  // Colonnes de fonte
  for (const cx of COLONNES) {
    for (let y = MQ.yL; y < 223; y++) {
      for (let dx = -2; dx <= 2; dx++) t.pt(cx + dx, y, dx === -1 ? C.f4 : dx === 2 ? C.f0 : dx === -2 ? C.f2 : C.f2);
      if ((y - MQ.yL) % 18 === 0) { t.hl(cx - 3, cx + 3, y, C.f3); }
    }
    // bague, base
    for (let y = 215; y < 223; y++) t.hl(cx - 3 - (y > 219 ? 1 : 0), cx + 3 + (y > 219 ? 1 : 0), y, y === 215 ? C.f4 : C.f2);
    // chapiteau et consoles en volutes
    t.hl(cx - 5, cx + 5, MQ.yL, C.f3); t.hl(cx - 4, cx + 4, MQ.yL + 1, C.f2);
    for (const s of [-1, 1]) {
      for (let k = 0; k < 18; k++) {
        const x = cx + s * (3 + k), y = MQ.y1 + 4 + Math.round(Math.pow(k / 18, 2) * 0) + Math.round(16 - Math.sqrt(Math.max(0, 18 * 18 - (18 - k) * (18 - k))) * .9);
        t.pt(x, y, C.f1); t.pt(x, y + 1, C.f3);
      }
      // volute
      balayerDisque(cx + s * 8, MQ.yL + 10, 3, (y, a, b) => { t.pt(a, y, C.f1); t.pt(b, y, C.f1); });
      t.pt(cx + s * 8, MQ.yL + 10, C.f4);
    }
  }
  // Globes suspendus, allumés, entre les colonnes
  for (let i = 0; i + 1 < COLONNES.length; i++) {
    const gx = (COLONNES[i] + COLONNES[i + 1]) >> 1;
    for (let y = MQ.yL; y < MQ.yL + 10; y++) t.pt(gx, y, C.f1);
    balayerDisque(gx, MQ.yL + 15, 5, (y, a, b) => { for (let x = a; x <= b; x++) t.pt(x, y, Math.hypot(x - gx + 1, y - MQ.yL - 13) < 2.5 ? C.l5 : C.l4); });
    t.hl(gx - 3, gx + 3, MQ.yL + 9, C.f3);
    halo(t, gx, MQ.yL + 15, 30, C.l3, .45);
    LUMIERES.push([gx, MQ.yL + 15, 6, .5]);
  }
}

// Une lueur chaude : couronnes de pixels un cran plus clairs.
function halo(t, cx, cy, r, cible, k, pal = PAL) {
  for (let y = Math.max(0, cy - r); y < Math.min(H, cy + r); y++) for (let x = cx - r; x <= cx + r; x++) {
    const d = Math.hypot(x - cx, (y - cy) * 1.1) / r;
    if (d < 1) t.teinte(x, y, pal, cible, k * (1 - d) * (1 - d));
  }
}

// La voie : ballast, traverses vues en bout, deux rails luisants.
function peindreVoie(t) {
  for (let y = 230; y < YB; y++) for (let x = 0; x < W; x++) {
    const h = hacher(x >> 1, y, 61), n = fbm(x * .05, y * .2, 2, 62);
    let l = 46 + h * 30 + n * 20 - (y < 233 ? 18 : 0);
    if (h > .85) l += 20;
    t.px[y * W + x] = BALLAST.tramer(l * 1.15, l, l * .85, x, y, 2);
  }
  for (let x = 0; x < W; x++) {
    if (x % 16 < 10) { t.pt(x, 238, C.e2); t.pt(x, 239, C.e1); t.pt(x, 246, C.e2); t.pt(x, 247, C.s1); }
    // rails : patin, âme rouillée, champignon poli
    t.pt(x, 233, C.p4); t.pt(x, 234, C.s5); t.pt(x, 235, C.u1); t.pt(x, 236, C.s2);
    t.pt(x, 242, C.p5); t.pt(x, 243, C.p3); t.pt(x, 244, C.u1); t.pt(x, 245, C.u2);
  }
}

// ---------------------------------------------------------------------------
// L'autorail : vieille caisse rouge et crème, toit gris, nez arrondi vers la
// droite, phare allumé, girouette « BRUMECOURT ».
// ---------------------------------------------------------------------------
const TR = { x0: -20, x1: 352, y0: 136, y1: 230 };
const CHEMINEE = { x: 150, y: 128 };
function peindreTrain(t) {
  const { x0, x1, y0, y1 } = TR;
  const nez = x1 - 34;
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    if (x < 0) continue;
    const v = (y - y0) / (y1 - y0);
    // le nez s'arrondit (profil en ogive)
    if (x > nez) {
      const u = (x - nez) / (x1 - nez);
      const yHaut = y0 + Math.round(u * u * 26), yBas = y1 - 10 - Math.round(u * u * u * 10);
      if (y < yHaut || y > yBas) continue;
    }
    if (x < x0 + 4 && (y < y0 + 4)) continue;
    let c;
    const rouille = fbm(x * .04, y * .1, 2, 71);
    if (y < y0 + 10) {                                    // toit gris bombé
      const l = 70 + (10 - (y - y0)) * 4 - (y === y0 + 9 ? 30 : 0);
      c = PIERRE.tramer(l, l, l * 1.05, x, y, 2);
    } else if (y < y0 + 46) {                             // bande crème des vitres
      const l = 200 - v * 40 - rouille * 40 - (y === y0 + 10 ? -20 : 0);
      c = CREME.tramer(l, l * .94, l * .78, x, y, 2);
      // coulures de crasse sous les fenêtres
      if (y > y0 + 34 && fbm(x * .3, y * .02, 1, 72) > .62) c = C.c1;
    } else if (y < y0 + 49) {
      c = y === y0 + 46 ? C.c4 : C.r0;                    // filet
    } else {                                              // jupe rouge
      const l = 170 - (v - .5) * 110 - rouille * 50;
      c = ROUGE.tramer(l, l * .25, l * .2, x, y, 2);
      if (rouille > .66 && hacher(x, y, 73) < .5) c = C.u1;
    }
    // panneaux de tôle : couvre-joints rivetés
    if (x > 0 && (x - x0) % 62 === 0 && y > y0 + 10) c = y < y0 + 46 ? C.c1 : C.r1;
    if ((x - x0) % 62 === 2 && y > y0 + 10 && (y & 3) === 0) c = y < y0 + 46 ? C.c1 : C.r1;
    t.pt(x, y, c);
  }
  // Baies vitrées : intérieur jauni, sièges en silhouette
  for (let wx = x0 + 22; wx < nez - 26; wx += 31) {
    const porte = Math.floor((wx - x0) / 31) % 4 === 2;
    if (porte) {
      for (let y = y0 + 16; y < y1 - 6; y++) for (let x = wx; x < wx + 20; x++) {
        let c = x === wx || x === wx + 19 || x === wx + 10 ? C.r0 : y < y0 + 42 ? ((x + y) % 7 ? C.g1 : C.g2) : C.r2;
        if (y === y0 + 16) c = C.r0;
        t.pt(x, y, c);
      }
      texte(t, '2', wx + 3, y0 + 44, C.c4);
      continue;
    }
    for (let y = y0 + 16; y < y0 + 38; y++) for (let x = wx; x < wx + 24; x++) {
      const u = (x - wx) / 24, vv = (y - y0 - 16) / 22;
      let c = CHAUD.tramer(100 + (1 - vv) * 80, 60 + (1 - vv) * 60, 30 + (1 - vv) * 20, x, y, 2);
      if (vv > .55 && ((x - wx) % 12 < 9)) c = vv > .8 ? C.l0 : C.r1;   // dossiers de sièges
      if (x === wx || x === wx + 23 || y === y0 + 16 || y === y0 + 37) c = C.f1;
      if (y === y0 + 17 && u > .1) c = C.p3;                                // reflet du ciel
      t.pt(x, y, c);
    }
    if (hacher(wx, 0, 74) < .35) {   // un voyageur endormi
      balayerDisque(wx + 8, y0 + 26, 3, (y, a, b) => { for (let x = a; x <= b; x++) t.pt(x, y, C.l0); });
      t.rect(wx + 5, y0 + 30, 7, 8, C.l0);
    }
  }
  // Cabine et nez : pare-brise, phares, girouette, essuie-glace
  for (let y = y0 + 14; y < y0 + 36; y++) for (let x = nez - 8; x < x1 - 6; x++) {
    const u = (x - nez) / (x1 - nez);
    if (y < y0 + 14 + Math.round(Math.max(0, u) * Math.max(0, u) * 26)) continue;
    t.pt(x, y, (x + y) % 9 === 0 ? C.g3 : y < y0 + 20 ? C.g2 : C.g1);
  }
  t.ligne(nez + 4, y0 + 33, nez + 16, y0 + 22, C.k);
  // girouette au-dessus des vitres de la cabine
  t.rect(nez - 60, y0 + 3, 58, 9, C.k);
  texte(t, 'BRUMECOURT', nez - 58, y0 + 5, C.l3);
  // phares
  for (const [px, py, on] of [[x1 - 12, y1 - 22, true], [x1 - 18, y1 - 32, false]]) {
    balayerDisque(px, py, 3, (y, a, b) => { for (let x = a; x <= b; x++) t.pt(x, y, on ? C.l5 : C.p3); });
    t.pt(px - 3, py, C.k); t.pt(px + 3, py, C.k);
  }
  LUMIERES.push([x1 - 12, y1 - 22, 8, .8]);
  // tampons, attelage, chasse-pierres
  t.rect(x1 - 6, y1 - 18, 6, 4, C.a2); t.rect(x1 - 2, y1 - 19, 3, 6, C.p3);
  // Numéro de série et logo inventé (une chope stylisée)
  texte(t, 'X 2847', x0 + 40, y0 + 56, C.c4, 1, C.r0);
  texte(t, "TER CH'NORD", 186, y0 + 56, C.c3, 1, C.r0);
  // Bogies et roues
  for (const bx of [36, 250]) {
    t.rect(bx - 30, y1 - 4, 60, 6, C.a1);
    for (const dx of [-16, 16]) {
      balayerDisque(bx + dx, y1 + 5, 7, (y, a, b) => { for (let x = a; x <= b; x++) t.pt(x, y, Math.hypot(x - bx - dx, y - y1 - 5) < 3 ? C.a4 : C.a2); });
      t.pt(bx + dx - 4, y1 + 1, C.a5);
    }
    t.rect(bx - 6, y1, 12, 6, C.a3); t.hl(bx - 6, bx + 5, y1, C.a5);
  }
  // Toit : la cheminée d'échappement et le klaxon
  t.rect(CHEMINEE.x - 3, CHEMINEE.y, 7, y0 - CHEMINEE.y + 1, C.a2);
  t.hl(CHEMINEE.x - 4, CHEMINEE.x + 4, CHEMINEE.y, C.a4);
  t.rect(CHEMINEE.x - 2, CHEMINEE.y + 1, 5, 2, C.k);
  t.rect(260, y0 - 3, 14, 3, C.a3); t.hl(260, 273, y0 - 3, C.a5);
  // Coulures de pluie sur toute la caisse
  for (let x = 0; x < x1; x += 3) if (hacher(x, 9, 75) < .3) {
    const y = y0 + 10 + Math.floor(hacher(x, 8, 75) * 70), L = 4 + Math.floor(hacher(x, 7, 75) * 10);
    for (let k = 0; k < L; k++) t.teinte(x, y + k, PAL, C.c4, .3);
  }
}

// ---------------------------------------------------------------------------
// Le quai : grandes dalles de grès en perspective, joints, usure, bordure
// blanche et bande d'éveil jaune côté voie, flaques qui reflètent la gare.
// ---------------------------------------------------------------------------
const SORTIE_X = 874;
function peindreQuai(t) {
  FLAQUE = new Uint8Array(W * H);
  for (let y = YB; y < H; y++) for (let x = 0; x < W; x++) {
    const [X, Z] = solXZ(x, y);
    const rue = x >= SORTIE_X + 8;
    let l;
    if (x >= W0) {
      l = paveNeuf(x, y);
      l *= .95 - lisse(YB, H, y) * .15;
      t.px[y * W + x] = QUAI.tramer(l * .96, l * .95, l * 1.08, x, y, 2);
      continue;
    }
    if (rue) {
      // pavés de la rue : bombés, posés en rangs décalés, joints noirs
      const pz = Z * .55, rp = Math.floor(pz), px = X / 13 + (rp & 1) * .5;
      const fx = px - Math.floor(px), fz = pz - rp;
      const ech = 900 / (y - YH), hR = (y - YH) * (y - YH) / 54000 / .55;
      const jx = Math.min(fx, 1 - fx) * 13 * ech < 1.2, jz = fz > 1 - 1.2 / hR;
      const bombe = 1 - Math.pow(2 * fx - 1, 2) * .6 - Math.pow(2 * fz - 1, 2) * .5;
      l = jx || jz ? 22 : 44 + bombe * 40 + (hacher(Math.floor(px), rp, 81) - .5) * 22;
      if (!jx && !jz && fz < .25 && Math.abs(fx - .4) < .25) l += 16;   // reflet mouillé sur le dos du pavé
    } else {
      const rz = Math.floor((Z - 60) / 3.6), dec = (rz & 1) * 23;
      const fz = (Z - 60) / 3.6 - rz, cx = (X + dec + 2000) / 46, fx = cx - Math.floor(cx);
      const id = Math.floor(cx) * 31 + rz;
      const ech = 900 / (y - YH);                             // px écran par unité X
      const jointZ = fz > 1 - 54000 / (3.6 * (y - YH) * (y - YH));
      const jointX = fx * 46 * ech < 1;
      const h = hacher(id, 0, 82);
      l = 70 + (h - .5) * 16 + (fbm(X * .03, Z * .5, 3, 83) - .5) * 22;
      if (hacher(id, 1, 82) < .1) l -= 9;                     // dalle remplacée, plus sombre
      if (hacher(id, 2, 82) < .06) l += 8;                    // dalle neuve
      if (jointZ || jointX) l = 44;
      else if (fz < .09) l += 7;                              // arête qui prend le jour
      // éclats et chewing-gums écrasés
      if (hacher(x, y, 87) < .004) l -= 18;
      const f = Math.abs(fbm(X * .02, Z * .4, 3, 84) - .5);
      if (f < .0025 && h < .3) l = 40;                         // fissure rare
    }
    // le sol mouillé est plus sombre vers l'avant
    l *= .95 - lisse(YB, H, y) * .15;
    t.px[y * W + x] = QUAI.tramer(l * .96, l * .95, l * 1.08, x, y, 2);
  }
  // Bordure de quai, ligne blanche, bande d'éveil jaune à picots
  for (let x = 0; x < SORTIE_X; x++) {
    t.pt(x, YB, C.p6); t.pt(x, YB + 1, C.p4); t.pt(x, YB + 2, C.p3); t.pt(x, YB + 3, C.s2);
    for (let y = YB + 6; y < YB + 8; y++) t.pt(x, y, hacher(x, y, 85) < .1 ? C.p3 : C.w);
    for (let y = YB + 10; y < YB + 16; y++) {
      const pic = ((x + (y & 2 ? 2 : 0)) & 3) === 0 && (y & 1) === 0;
      t.pt(x, y, pic ? C.y3 : y === YB + 15 ? C.y1 : C.y2);
      if (hacher(x >> 2, y, 86) < .08) t.pt(x, y, C.y1);
    }
  }
}

// Les pavés de la partie neuve (x ≥ 960) : vus sans point de fuite, les
// joints qui reculent sont verticaux, les rangs (les mêmes que ceux de la rue
// d'origine) s'épaississent vers nous. La jonction avec la rue d'origine est
// un caniveau de granit, x 960–971, avec sa rigole d'eau qui luit. Devant les
// maisons (x ≥ 1944), un trottoir de dalles et sa bordure. Plus calme que la
// rue d'origine : on doit y lire les ennemis et les tirs.
const TROTTOIR_X = 1944;
function paveNeuf(x, y) {
  const D = y - YH, Z = 54000 / D;
  if (x < W0 + 12) {                                       // le caniveau
    const u = x - W0;
    const pz2 = Z * .2, rz = Math.floor(pz2), hR2 = D * D / 54000 / .2;
    if (u === 0 || u === 11) return 26;
    if (u >= 4 && u <= 7) return u === 5 ? 58 : 36;       // la rigole
    if (pz2 - rz > 1 - 1.2 / hR2) return 30;
    return 60 + (hacher(rz, u > 6 ? 1 : 0, 89) - .5) * 14 + (u === 1 || u === 8 ? 10 : 0);
  }
  if (x >= TROTTOIR_X && y < YB + 14) {                    // trottoir et bordure
    if (y >= YB + 11) return y === YB + 11 ? 92 : 30;
    const d = (x - TROTTOIR_X) % 26;
    if (d === 0 || y === YB + 5) return 40;
    return 66 + (hacher(Math.floor((x - TROTTOIR_X) / 26), y > YB + 5 ? 1 : 0, 90) - .5) * 12 + (y === YB || y === YB + 6 ? 12 : 0);
  }
  const pz = Z * .55, rp = Math.floor(pz), fz = pz - rp;
  const hR = D * D / 54000 / .55;
  // la largeur d'un pavé suit la profondeur de SON rang (joints verticaux
  // dans chaque rang, rangs décalés)
  const lp = 13 * 54000 / ((rp + .5) / .55) / 900;
  const px = (x - W0 - 12) / lp + (rp & 1) * .5 + (hacher(rp, 0, 97) - .5) * .3;
  const ip = Math.floor(px), fx = px - ip;
  const jx = fx * lp < 1, jz = fz > 1 - 1.1 / hR;
  const h = hacher(ip, rp, 81);
  if (jx || jz) return 36 + h * 4;
  const bombe = 1 - Math.pow(2 * fx - 1, 2) * .6 - Math.pow(2 * fz - 1, 2) * .5;
  let l = 46 + bombe * 15 + (h - .5) * 12 + (fbm(x * .02, Z * .4, 2, 98) - .5) * 14;
  if (h < .06) l -= 8;                                     // pavé noirci de charbon
  if (fz < .22 && Math.abs(fx - .4) < .25) l += 6;         // reflet mouillé sur le dos du pavé
  return l;
}
// Coordonnées du sol pour le bruit des flaques : celles de la perspective
// d'origine à gauche, sans cisaillement à droite (raccord à x = 960).
function solBruit(x, y) {
  if (x < W0) return solXZ(x, y);
  const D = y - YH;
  return [480 * 900 / D + (x - W0) * 1.25, 54000 / D];
}

// Flaques : on reflète ce qui est au-dessus du bord du quai, écrasé, plus
// sombre et plus bleu ; les lumières y traînent en colonnes.
function peindreFlaques(t) {
  const src = new Uint32Array(t.px);
  for (let y = YB + 18; y < H; y++) for (let x = 0; x < W; x++) {
    const [X, Z] = solBruit(x, y);
    const n = fbm(X * .0075, Z * .11, 2, 91) * .86 + fbm(X * .05, Z * .7, 2, 92) * .14 + (x > SORTIE_X ? .05 : 0);
    const seuil = .62 - lisse(YB + 30, H, y) * .03;
    if (n < seuil - .03) continue;
    const bord = n < seuil;
    const ys = Math.round(YB - 6 - (y - YB) * .28);
    const xs = clamp(x + Math.round(Math.sin(y * 1.7 + x * .05) * 1), 0, W - 1);
    const c = src[clamp(ys, 0, H - 1) * W + xs];
    let r = r8(c), g = v8(c), b = b8(c);
    const gris = (r + g + b) / 3; r = gris + (r - gris) * .45; g = gris + (g - gris) * .45; b = gris + (b - gris) * .45;
    const c0 = t.px[y * W + x];
    const m = bord ? .2 : .4;     // part du reflet, le reste est le fond de la flaque
    const fr = r8(c0) * .7, fg = v8(c0) * .7, fb = b8(c0) * .75;
    r = (r * .55 + 4) * m + fr * (1 - m); g = (g * .55 + 6) * m + fg * (1 - m); b = (b * .6 + 14) * m + fb * (1 - m);
    t.px[y * W + x] = (x >= W0 ? PAL2 : PAL).tramer(r, g, b, x, y, 2);
    if (!bord) FLAQUE[y * W + x] = 1;
  }
  // Traînées des lumières sur le sol mouillé (plus fortes dans les flaques) ;
  // une lumière peut avoir sa couleur (les feux rouges de la partie neuve).
  for (const [lx, ly, rr, f, coul] of LUMIERES) {
    const P = coul ? PAL2 : PAL, cible = coul || C.l4;
    for (let y = YB + 4; y < H; y++) {
      const d = y - YB;
      const larg = rr * (.6 + d / 220);
      for (let x = Math.floor(lx - larg * 2); x <= lx + larg * 2; x++) {
        if (x < 0 || x >= W) continue;
        const ex = Math.abs(x - lx) / (larg + 1);
        let k = f * Math.exp(-ex * ex * 2) * Math.exp(-d / 200) * (FLAQUE[y * W + x] ? .9 : .2);
        k *= .8 + .4 * (hacher(x >> 1, y >> 2, 88) - .5);
        if (k > .06) t.teinte(x, y, P, cible, k);
      }
    }
  }
}

// ---------------------------------------------------------------------------
// Ce qui se tient au bord du quai : réverbères de fonte, le grand panneau
// émaillé « BIENVENUE IN CH'NORD », un banc, la grille de sortie et son
// panneau, une borne compostage, un chariot à bagages.
// ---------------------------------------------------------------------------
// (le troisième, dans la cour de la voie de garage, devant le deuxième wagon)
const REVERBERES = [{ x: 86, y: 160 }, { x: 640, y: 160 }, { x: 1286, y: 160 }];
function reverbere(t, x, yTop, yBas) {
  for (let y = yTop + 18; y < yBas; y++) {
    const ep = y > yBas - 14 ? 3 : 2;
    for (let dx = -ep; dx <= ep; dx++) t.pt(x + dx, y, dx === -ep + 1 ? C.f4 : dx === ep ? C.f0 : C.f2);
    if ((y - yTop) % 22 === 0) t.hl(x - 3, x + 3, y, C.f3);
  }
  t.hl(x - 5, x + 5, yBas - 1, C.f1);
  // lanterne : chapeau, vitres allumées, crosse
  for (let k = 0; k < 5; k++) t.hl(x - 2 - k, x + 2 + k, yTop + k, k === 0 ? C.f4 : C.f1);
  for (let y = yTop + 5; y < yTop + 16; y++) {
    const d = 6 - Math.round((y - yTop - 5) * .3);
    for (let dx = -d; dx <= d; dx++) t.pt(x + dx, y, Math.abs(dx) === d || dx === 0 ? C.f1 : y < yTop + 9 ? C.l5 : C.l4);
  }
  t.hl(x - 4, x + 4, yTop + 16, C.f1); t.hl(x - 3, x + 3, yTop + 17, C.f3);
  t.pt(x, yTop - 1, C.f3); t.pt(x, yTop - 2, C.f1);
}
function panneauBienvenue(t) {
  const x0 = 394, x1 = 566, y0 = 176, y1 = 206;
  for (const px of [x0 + 14, x1 - 15]) for (let y = y1; y < YB + 4; y++) { t.pt(px, y, C.f1); t.pt(px + 1, y, C.f3); t.pt(px + 2, y, C.f0); }
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    const bord = x === x0 || x === x1 - 1 || y === y0 || y === y1 - 1;
    const filet = x === x0 + 2 || x === x1 - 3 || y === y0 + 2 || y === y1 - 3;
    let l = 1 - (y - y0) / 30 * .3 + (fbm(x * .1, y * .2, 2, 92) - .5) * .2;
    let c = bord ? C.k : filet ? C.w2 : l > .9 ? C.n3 : l > .72 ? C.n2 : C.n1;
    // éclats d'émail rouillés
    if (!bord && hacher(x >> 1, y >> 1, 93) < .025) c = hacher(x, y, 94) < .5 ? C.u1 : C.k;
    t.pt(x, y, c);
  }
  const s = "BIENVENUE IN CH'NORD", lw = largeurTexte(s, 2);
  texte(t, s, Math.round((x0 + x1 - lw) / 2), y0 + 10, C.w, 2, C.n0);
  // coulures de rouille sous les vis
  for (const vx of [x0 + 5, x1 - 6]) { t.pt(vx, y0 + 5, C.p4); t.pt(vx, y1 - 6, C.p4); for (let k = 1; k < 6; k++) t.teinte(vx, y1 - 6 + k, PAL, C.u2, .5); }
}
function banc(t, x0, y) {
  for (let x = x0; x < x0 + 40; x++) {
    t.pt(x, y - 14, C.l1); t.pt(x, y - 13, C.l0); t.pt(x, y - 10, C.l1); t.pt(x, y - 9, C.l0);
    t.pt(x, y - 6, C.l2); t.pt(x, y - 5, C.l1);
  }
  for (const px of [x0 + 3, x0 + 35]) for (let y2 = y - 15; y2 < y; y2++) { t.pt(px, y2, C.f1); t.pt(px + 1, y2, C.f3); }
}
function grilleSortie(t) {
  // Grille de fonte qui ferme le quai, ouverte entre 300 et 520 sur la rue.
  const gx = SORTIE_X;
  // La grille fuit vers le fond : un muret de brique vu de dessus, et ses
  // barreaux de fonte qui se recouvrent en treillis.
  const X = y => gx + Math.round((y - YB) * .09);
  const troncon = (ya, yb) => {
    for (let y = ya; y < yb; y++) {
      const x = X(y);
      for (let i = -3; i <= 5; i++) {
        const [r, g, b] = couleurBrique(x + i, y, i < 0 ? 1 : .7, 6, 3, 5);
        t.pt(x + i, y, i === -3 ? C.p5 : i === -2 ? C.p4 : BRIQUE.tramer(r, g, b, x + i, y, 2));
      }
      t.pt(x + 6, y, C.k);
    }
    for (let y = ya + 3; y < yb; y += 5) {
      const x = X(y);
      for (let k = 1; k < 30; k++) { t.pt(x, y - k, k > 26 ? C.f4 : C.f1); t.pt(x + 1, y - k, k > 26 ? C.f3 : C.f2); }
      t.pt(x, y - 30, C.l3); t.pt(x + 1, y - 31, C.l2);
    }
    for (let y = ya; y < yb; y++) { const x = X(y); t.pt(x, y - 24, C.f4); t.pt(x + 1, y - 24, C.f1); t.pt(x, y - 8, C.f3); }
  };
  troncon(YB + 4, 296);
  troncon(528, H);
  // Les deux piliers de brique qui encadrent le passage, chaperon de pierre
  // et lanterne allumée.
  for (const [py, ht] of [[300, 70], [528, 78]]) {
    const xc = X(py);
    for (let y = py - ht; y < py + 4; y++) for (let x = xc - 7; x < xc + 9; x++) {
      if (y < py - ht + 6) { t.pt(x, y, y === py - ht ? C.p6 : x < xc - 3 ? C.p5 : y === py - ht + 5 ? C.p2 : C.p4); continue; }
      const [r, g, b] = couleurBrique(x, y, x < xc - 1 ? 1 : .62, 8, 4, 5);
      t.pt(x, y, BRIQUE.tramer(r, g, b, x, y, 2));
    }
    for (let y = py - ht + 6; y < py + 4; y++) { t.pt(xc - 7, y, C.b6); t.pt(xc + 8, y, C.b0); }
    for (let x = xc - 10; x < xc + 14; x++) t.teinte(x, py + 4, PAL, C.k, .6);
    const lx = xc, ly = py - ht - 16;
    for (let y = ly; y < py - ht; y++) for (let x = lx - 4; x <= lx + 4; x++) t.pt(x, y, Math.abs(x - lx) === 4 || x === lx || y === ly ? C.f1 : y < ly + 5 ? C.l5 : C.l4);
    for (let k = 0; k < 4; k++) t.hl(lx - 4 + k, lx + 4 - k, ly - 1 - k, C.f1);
    t.pt(lx, ly - 5, C.f3);
    halo(t, lx, ly + 7, 30, C.l4, .4);
    LUMIERES.push([lx, ly + 7, 5, .5]);
  }
  // Le panneau de sortie, flèche vers la droite
  const px = gx + 30, py = 196;
  for (let y = py; y < YB + 40; y++) { t.pt(px, y, C.f1); t.pt(px + 1, y, C.f3); }
  for (let y = py - 30; y < py; y++) for (let x = px - 44; x < px + 26; x++) {
    let c = (x === px - 44 || x === px + 25 || y === py - 30 || y === py - 1) ? C.k : C.n2;
    t.pt(x, y, c);
  }
  texte(t, 'SORTIE', px - 38, py - 26, C.w, 1);
  texte(t, 'CORONS', px - 38, py - 16, C.l4, 1);
  for (let k = 0; k < 6; k++) t.vl(px + 6 + k, py - 22 + k, py - 12 - k, C.l4);
  t.rect(px - 4, py - 19, 10, 4, C.l4);
  // Flèches peintes au sol dans le passage
  for (const [ax, ay] of [[gx + 22, 410], [gx + 52, 360], [gx + 52, 470]]) {
    for (let k = 0; k < 9; k++) t.hl(ax - 12 + k, ax + k, ay - 4 + k, C.w2);
    for (let k = 0; k < 9; k++) t.hl(ax - 12 + k, ax + k, ay + 12 - k, C.w2);
  }
}
function chariot(t, x0, y) {
  // chariot à bagages : malle, valise ficelée, cageot de pigeons voyageurs
  for (let x = x0; x < x0 + 50; x++) { t.pt(x, y - 8, C.l1); t.pt(x, y - 7, C.l0); }
  for (const wx of [x0 + 8, x0 + 42]) balayerDisque(wx, y - 3, 3, (yy, a, b) => { for (let x = a; x <= b; x++) t.pt(x, yy, C.a1); });
  for (let yy = y - 26; yy < y - 8; yy++) for (let x = x0 + 2; x < x0 + 24; x++) t.pt(x, yy, yy === y - 26 ? C.l2 : x === x0 + 2 || x === x0 + 23 || yy === y - 18 ? C.l0 : C.l1);
  for (let yy = y - 22; yy < y - 8; yy++) for (let x = x0 + 26; x < x0 + 48; x++) t.pt(x, yy, (x - x0) % 4 === 0 || yy === y - 22 ? C.c1 : C.s1);
  for (const [dx, dy] of [[31, -12], [39, -14]]) { t.rect(x0 + dx, y + dy, 4, 3, C.p3); t.pt(x0 + dx + 4, y + dy, C.y3); }
}

// Plaque d'égout en fonte, vue en perspective (d'où monte la vapeur).
function plaqueEgout(t, cx, cy) {
  balayerEllipse(cx, cy, 18, 7, (y, a, b) => { for (let x = a; x <= b; x++) t.pt(x, y, y > cy + 3 ? C.s6 : C.s0); });
  balayerEllipse(cx, cy, 15, 5, (y, a, b) => {
    for (let x = a; x <= b; x++) {
      const g = ((x + 2 * y) & 3) === 0 || ((x - 2 * y) & 3) === 0;
      t.pt(x, y, g ? C.s0 : y < cy - 2 ? C.s6 : C.s4);
    }
  });
  t.hl(cx - 12, cx + 12, cy - 5, C.s6);
  texte(t, 'CH', cx - 4, cy - 2, C.p4);
}
// Ce qui traîne sur le quai : un cornet de frites renversé, la gazette du
// coin détrempée, des feuilles mortes, des mégots.
function detritus(t) {
  // cornet de frites
  const fx = 470, fy = 456;
  for (let k = 0; k < 12; k++) for (let j = -Math.floor(k / 3); j <= Math.floor(k / 3); j++) t.pt(fx + k, fy + j, k < 2 ? C.w2 : C.w);
  for (let k = 0; k < 12; k++) t.pt(fx + k, fy - Math.floor(k / 3) - 1, C.s0);
  for (const [dx, dy, l] of [[14, -1, 5], [15, 2, 4], [19, 0, 6], [13, 3, 3], [22, 2, 4], [17, -3, 4]]) {
    t.hl(fx + dx, fx + dx + l, fy + dy, C.l3); t.pt(fx + dx + l, fy + dy, C.l2); t.hl(fx + dx + 1, fx + dx + l - 1, fy + dy + 1, C.l1);
  }
  t.pt(fx + 6, fy - 1, C.x2); t.pt(fx + 7, fy, C.x2);
  // la gazette, détrempée, en biais
  const gx = 150, gy = 352;
  balayerPoly([[gx, gy], [gx + 34, gy - 4], [gx + 38, gy + 12], [gx + 4, gy + 16]], (y, a, b) => { for (let x = a; x <= b; x++) t.pt(x, y, hacher(x, y, 95) < .15 ? C.p3 : C.p4); });
  for (let k = 0; k < 4; k++) t.ligne(gx + 6, gy + 5 + k * 3, gx + 30, gy + 2 + k * 3, C.p2);
  t.ligne(gx + 3, gy + 1, gx + 35, gy - 3, C.s2);
  texte(t, 'LA VOIX', gx + 5, gy + 1, C.s1);
  // feuilles mortes et mégots
  for (let i = 0; i < 70; i++) {
    const x = Math.floor(hacher(i, 0, 96) * 860) + 40, y = YB + 20 + Math.floor(hacher(i, 1, 96) * (H - YB - 26));
    if (FLAQUE[y * W + x]) continue;
    if (i % 3) { const c = [C.u1, C.u2, C.l1][i % 3]; t.pt(x, y, c); t.pt(x + 1, y, c); t.pt(x + 1, y - 1, C.u1); }
    else { t.pt(x, y, C.w2); t.pt(x + 1, y, C.l2); }
  }
}

// ===========================================================================
// LA PARTIE NEUVE (x 960–2400) : voie de garage, poste d'aiguillage, rue qui
// monte aux corons. Même lumière : ciel bas qui éclaire par le haut, brume qui
// pâlit les lointains, sources chaudes qui n'éclairent que leur mètre carré.
// ===========================================================================
const BRUME_RGB = [92, 86, 108];
// Un pixel d'un objet à mi-distance : sa couleur, noyée de brume (part k).
function brumeux(t, x, y, r, g, b, k) {
  t.pt(x, y, PAL2.tramer(r + (BRUME_RGB[0] - r) * k, g + (BRUME_RGB[1] - g) * k, b + (BRUME_RGB[2] - b) * k, x, y, 2));
}

// Une cheminée d'usine au loin, tronconique, son panache figé couché par le
// vent, son feu d'obstacle.
function chemineeUsine(t, cx, base, h) {
  const top = base - h;
  for (let y = top; y < base; y++) {
    const d = Math.round(3 + (y - top) * 5 / h);
    for (let x = cx - d; x <= cx + d; x++) {
      const l = 38 + (x < cx - d + 2 ? 9 : 0) + ((y - top) % 18 === 0 ? 7 : 0) + lisse(top, base, y) * 16;
      t.pt(x, y, CIEL.tramer(l * .94, l * .84, l * 1.0, x, y, 2.5));
    }
  }
  t.hl(cx - 5, cx + 5, top, C.v4); t.hl(cx - 4, cx + 4, top + 1, C.v2);
  for (let i = 0; i < 16; i++) {
    const px = cx + 4 + i * 6.5 + Math.sin(i * 1.3) * 2, py = top - 4 - i * 1.6, r = 3 + i * .8;
    balayerDisque(Math.round(px), Math.round(py), Math.round(r), (y, a, b) => {
      for (let x = a; x <= b; x++) if (hacher(x >> 1, y >> 1, 300 + i) < .8) t.teinte(x, y, PAL, C.v6, .4 * (1 - i / 16));
    });
  }
  t.pt(cx, top - 1, C.x2); t.pt(cx, top - 2, C.x1);
}

// Un clocher de village au loin : la nef, la tour, la flèche d'ardoise.
function clocherLointain(t, cx, base) {
  const L = (x, y, l) => t.pt(x, y, CIEL.tramer(l * .9, l * .86, l * 1.08, x, y, 2.5));
  for (let x = cx - 44; x < cx - 7; x++) {
    const top = base - 16 - Math.round(Math.min(x - (cx - 44), cx - 7 - x) * .45);
    for (let y = top; y < base; y++) L(x, y, y < top + 2 ? 66 : 54);
  }
  for (let y = base - 60; y < base; y++) for (let x = cx - 7; x <= cx + 7; x++) L(x, y, 50 + (x < cx - 4 ? 7 : 0) + ((base - y) % 20 === 0 ? 7 : 0));
  for (let y = base - 54; y < base - 44; y++) for (const dx of [-3, -2, 2, 3]) t.pt(cx + dx, y, C.v1);
  for (let k = 0; k < 42; k++) {
    const d = Math.round(8 - k * 8 / 42);
    for (let x = cx - d; x <= cx + d; x++) L(x, base - 60 - k, x < cx ? 58 : 45);
  }
  for (let y = base - 110; y < base - 100; y++) t.pt(cx, y, C.v3);
  t.hl(cx - 2, cx + 2, base - 106, C.v3);
  balayerDisque(cx, base - 36, 3, (y, a, b) => { for (let x = a; x <= b; x++) t.pt(x, y, (x + y) & 1 ? C.l2 : C.l3); });
}

// Le château d'eau des locomotives, à mi-distance derrière le poste : fût de
// brique évasé, cuve de fonte rivetée, toit conique de zinc, coursive.
const CEAU_X = 1716;
function chateauEau(t) {
  const cx = CEAU_X, k = .34;
  for (let y = 118; y < 224; y++) {
    const d = Math.round(17 + (y - 118) * 6 / 106);
    for (let x = cx - d; x <= cx + d; x++) {
      const u = (x - cx) / d;
      const lum = .8 - u * .22 - Math.pow(Math.abs(u), 4) * .3;
      let [r, g, b] = couleurBrique(x, y, lum, 8, 3, 9);
      if (y === 160 || y === 161 || y === 200 || y === 201) { const l = (y & 1 ? 95 : 150) * lum; r = l; g = l * .97; b = l * 1.03; }
      if (Math.abs(x - cx) <= 5 && y > 206) { r = 16; g = 14; b = 18; if (y < 209) { r = 110; g = 108; b = 112; } }
      if (Math.abs(Math.abs(x - cx) - 8) <= 0 && y > 172 && y < 188) { r = 14; g = 12; b = 16; }
      brumeux(t, x, y, r, g, b, k);
    }
  }
  for (let y = 78; y < 118; y++) for (let x = cx - 33; x <= cx + 33; x++) {
    const u = (x - cx) / 33;
    let l = 74 - u * 26 - Math.pow(Math.abs(u), 6) * 30 + (y < 81 ? 18 : 0) - (y > 114 ? 16 : 0);
    if ((y - 78) % 10 === 9) l -= 18; else if ((y - 78) % 10 === 0) l += 8;
    if ((x - cx + 33) % 15 === 0 && (y & 1) === 0) l -= 16;
    l += (fbm(x * .1, y * .1, 2, 120) - .5) * 14;
    const rouille = fbm(x * .05, y * .2, 2, 121) > .62;
    brumeux(t, x, y, rouille ? l * 1.35 : l * .78, rouille ? l * .7 : l * 1.0, rouille ? l * .45 : l * .94, k);
  }
  for (let y = 60; y < 78; y++) {
    const d = Math.round(4 + (y - 60) * 32 / 18);
    for (let x = cx - d; x <= cx + d; x++) {
      const u = (x - cx) / d, l = 100 - u * 34 + ((x - cx) % 5 === 0 ? -16 : 0);
      brumeux(t, x, y, l * .92, l * .96, l * 1.08, k);
    }
  }
  for (let y = 50; y < 60; y++) brumeux(t, cx, y, 40, 42, 46, k);
  for (let x = cx - 38; x <= cx + 38; x++) {
    brumeux(t, x, 118, 30, 32, 36, k); brumeux(t, x, 119, 50, 52, 56, k); brumeux(t, x, 111, 70, 72, 76, k);
    if ((x - cx) % 6 === 0) for (let y = 112; y < 118; y++) brumeux(t, x, y, 44, 46, 50, k);
  }
  for (let y = 120; y < 222; y++) {
    brumeux(t, cx + 11, y, 36, 38, 42, k); brumeux(t, cx + 15, y, 36, 38, 42, k);
    if (y % 4 === 0) for (let x = cx + 12; x < cx + 15; x++) brumeux(t, x, y, 60, 62, 66, k);
  }
}

// La rue lointaine qu'on voit au bout du passage à niveau : maisons de ville
// dans la brume, toits inégaux, fenêtres allumées.
function rueLointaine(t, x0, x1) {
  let x = x0, i = 0;
  while (x < x1) {
    const l = 22 + Math.floor(hacher(i, 0, 310) * 22), h = 30 + Math.floor(hacher(i, 1, 310) * 22);
    const base = 206, toit = base - h, pignon = hacher(i, 2, 310) < .4;
    for (let xx = x; xx < Math.min(x1, x + l); xx++) {
      const m = xx - x, pt = pignon ? Math.round(Math.min(m, l - 1 - m) * .6) : 0;
      for (let y = toit - pt; y < base; y++) {
        const v = y < toit + 3 ? 50 : 60 + (m < 2 ? 6 : 0);
        const fx = (m - 4) % 8, fy = (y - toit - 8) % 12;
        if (m > 3 && m < l - 3 && fx >= 0 && fx < 3 && fy >= 0 && fy < 4 && y < base - 4) {
          t.pt(xx, y, hacher(i * 7 + ((m - 4) >> 3), (y - toit) / 12 | 0, 311) < .45 ? (fy < 2 ? C.l3 : C.l2) : C.v2);
          continue;
        }
        t.pt(xx, y, CIEL.tramer(v * .95, v * .87, v * 1.06, xx, y, 2.5));
      }
    }
    x += l + (hacher(i, 3, 310) < .3 ? 6 : 0); i++;
  }
}

function lointainsNeufs(t) {
  terril(t, 1600, 192, 120, 54, 88);
  terril(t, 2330, 196, 66, 44, 86);
  terril(t, 1200, 186, 170, 90, 76);
  terril(t, 2150, 184, 190, 106, 72);
  chemineeUsine(t, 1312, 198, 122);
  chevalement(t, 1452, 180, 70, C.v3);
  chevalement(t, 2024, 188, 44, C.v4);
  clocherLointain(t, 1880, 194);
  coronsLointains(t, 870, 1530, 222);
  rueLointaine(t, 1738, 1950);
  chateauEau(t);
}

// ---------------------------------------------------------------------------
// Le passage à niveau : la rue traverse la voie et file au fond, entre les
// maisons ; planches et pavés entre les rails.
// ---------------------------------------------------------------------------
const PN = { x0: 1752, x1: 1868, cx: PASSAGE };
function routeDuPassage(t) {
  // les murets qui longent la voie de part et d'autre de la rue
  for (let y = 206; y < 222; y++) for (let x = 1736; x < 1950; x++) {
    if (x >= PN.x0 - 4 && x < PN.x1 + 4) continue;
    const [r, g, b] = couleurBrique(x, y, .62 - (y - 206) * .01, 9, 3, 15);
    t.px[y * W + x] = BRIQUE.tramer(r, g, b, x, y, 2.2);
    if (y < 208) t.pt(x, y, y === 206 ? C.p5 : C.p2);
  }
  // la rue qui file au fond (point de fuite propre au passage)
  const yF = 186, vy = 150;
  for (let y = yF; y < 230; y++) {
    const s = (y - vy) / (230 - vy), hw = 58 * s;
    const k = .62 - (y - yF) / (230 - yF) * .42;
    for (let x = Math.round(PN.cx - hw); x <= Math.round(PN.cx + hw); x++) {
      const u = (x - PN.cx) / s;
      const z = 64 / s, hz = 8 * s * s;
      const fu = ((u / 9) % 1 + 1) % 1, fz = (z / 3) % 1;
      let l = 54 + (hacher(Math.floor(u / 9), Math.floor(z / 3), 320) - .5) * 12;
      if (hz > 2.5 && fz < 1 / hz) l = 30;
      if (fu * 9 * s < .9 && s > .6) l = 32;
      if (Math.abs(u) > 50) l = Math.abs(u) > 54 ? 34 : 70;
      if (Math.abs(x - (PN.cx + 18 * s)) < 1.5 * s + .5) l += 26;
      brumeux(t, x, y, l * .96, l * .95, l * 1.08, k);
    }
  }
  const lx = PN.cx + 22, ly = 176;
  for (let y = ly; y < 196; y++) t.pt(lx, y, C.v2);
  t.pt(lx - 1, ly, C.l4); t.pt(lx, ly, C.l5); t.pt(lx + 1, ly, C.l4); t.pt(lx, ly + 1, C.l3);
  halo(t, lx, ly, 10, C.l3, .35);
}
function voieDuPassage(t) {
  for (let y = 230; y < YB; y++) for (let x = PN.x0; x < PN.x1; x++) {
    if ((y >= 233 && y <= 236) || (y >= 242 && y <= 245)) continue;
    const ry = Math.floor((y - 230) / 3), dec = (ry & 1) * 4;
    let l = 58 + (hacher(Math.floor((x + dec) / 8), ry, 330) - .5) * 14;
    if ((x + dec) % 8 === 0 || (y - 230) % 3 === 2) l = 32;
    if (y === 237 || y === 241 || y === 246) l = 18;
    t.px[y * W + x] = QUAI.tramer(l * .96, l * .95, l * 1.08, x, y, 2);
  }
}

// ---------------------------------------------------------------------------
// Les trois wagons-tombereaux de la voie de garage : caisse de planches
// noircies, ranchers et cornières de fer, lettrage passé, charbon en tas.
// ---------------------------------------------------------------------------
const TOMBEREAUX = [{ cx: 1060, tas: 14 }, { cx: 1210, tas: 17 }, { cx: 1360, tas: 14 }];
function wagon(t, cx, tas, i) {
  const x0 = cx - 68, x1 = cx + 68, yH = 186, yB = 224;
  for (let x = x0 + 2; x < x1 - 2; x++) {
    const u = (x - cx) / 66;
    const top = Math.round(yH - tas * (1 - u * u) + (fbm(x * .2, i, 2, 340) - .5) * 5);
    for (let y = top; y < yH + 2; y++) {
      const cxl = Math.floor(x / 4), cyl = Math.floor((y + (cxl & 1) * 2) / 4);
      const h = hacher(cxl, cyl, 341 + i), fx = x & 3, fy = (y + (cxl & 1) * 2) & 3;
      let l = 18 + h * 16;
      if (fx === 0 && fy === 0 && h > .45) l = 74 + h * 20;
      else if (fx + fy <= 1) l += 10;
      if (y === top) l += 12;
      t.pt(x, y, CHARBON.tramer(l * .88, l * .94, l * 1.16, x, y, 2));
    }
  }
  for (let y = yH; y < yB; y++) for (let x = x0; x < x1; x++) {
    const v = (y - yH) / (yB - yH);
    const planche = Math.floor((y - yH) / 6), jy = (y - yH) % 6;
    let l = 56 + (hacher(planche, Math.floor((x - x0) / 34), 350 + i) - .5) * 16 - v * 12 + (fbm(x * .05, y * .1, 2, 351) - .5) * 16;
    if (jy === 5) l = 22; else if (jy === 0) l += 10;
    l -= lisse(yH + 12, yH, y) * 14;
    let c = BOIS.tramer(l * 1.1, l * .92, l * .78, x, y, 2);
    const rx = (x - x0) % 34;
    if (rx < 3) c = rx === 0 ? C.a4 : rx === 1 ? C.a2 : C.a1;
    if (rx === 1 && (y - yH) % 5 === 2) c = C.a5;
    if (x < x0 + 2 || x >= x1 - 2) c = x === x0 ? C.a4 : C.a1;
    if (y < yH + 2) c = y === yH ? C.a5 : C.a2;
    if (y >= yB - 2) c = y === yB - 2 ? C.a3 : C.a1;
    t.pt(x, y, c);
  }
  const s = 'HOUILLERES DU NORD', lw = largeurTexte(s);
  glyphes3x5(s, (gx, gy) => { if (hacher(gx, gy, 360 + i) > .12) t.pt(cx - (lw >> 1) + gx, 196 + gy, hacher(gx, gy, 361) < .3 ? C.p3 : C.w2); });
  texte(t, 'N ' + (4712 + i * 37), x0 + 8, 208, C.p3);
  t.rect(x1 - 30, 207, 22, 9, C.k); texte(t, '20 T', x1 - 28, 209, C.y2);
  if (i === 2) {
    texte(t, 'ICHI', cx - 2, 208, C.w2);
    t.ligne(cx - 4, 215, cx + 14, 215, C.w2);
  }
  for (let x = x0 + 3; x < x1 - 3; x += 2) if (hacher(x, 9, 362 + i) < .25) {
    const y = yH + 3 + Math.floor(hacher(x, 8, 362) * 20), L = 4 + Math.floor(hacher(x, 7, 362) * 12);
    for (let k = 0; k < L; k++) t.teinte(x, y + k, PAL2, k & 1 ? C.k : C.a3, .3);
  }
  for (let x = x0 + 4; x < x1 - 4; x++) { t.pt(x, yB, C.a3); t.pt(x, yB + 1, C.a1); t.pt(x, yB + 2, C.a1); t.pt(x, yB + 3, C.k); }
  for (const s2 of [-1, 1]) {
    const bx = s2 < 0 ? x0 - 1 : x1;
    t.rect(s2 < 0 ? bx - 5 : bx, 212, 6, 4, C.a2); t.hl(s2 < 0 ? bx - 5 : bx, s2 < 0 ? bx : bx + 5, 212, C.a4);
    for (let y = 210; y < 219; y++) t.pt(s2 < 0 ? bx - 6 : bx + 6, y, y === 210 ? C.a5 : C.a3);
  }
  for (const dx of [-38, 38]) {
    const wx = cx + dx;
    for (let k = 0; k < 3; k++) t.hl(wx - 10 + k * 2, wx + 10 - k * 2, yB + 1 + k, C.a3);
    balayerDisque(wx, 235, 7, (y, a, b) => {
      for (let x = a; x <= b; x++) {
        const d = Math.hypot(x - wx, y - 235);
        t.pt(x, y, d < 2.2 ? C.a4 : d > 6 ? C.a1 : (Math.abs(x - wx) < 1 || Math.abs(y - 235) < 1) ? C.a3 : C.a2);
      }
    });
    t.pt(wx - 4, 230, C.a5); t.pt(wx - 5, 231, C.a4);
  }
  if (i !== 1) { balayerDisque(x1 - 8, 200, 4, (y, a, b) => { t.pt(a, y, C.a4); t.pt(b, y, C.a2); }); t.pt(x1 - 8, 200, C.a5); }
}
function peindreWagons(t) {
  TOMBEREAUX.forEach((w, i) => wagon(t, w.cx, w.tas, i));
  for (let i = 0; i + 1 < TOMBEREAUX.length; i++) {
    const a = TOMBEREAUX[i].cx + 74, b = TOMBEREAUX[i + 1].cx - 74;
    for (let x = a; x <= b; x++) t.pt(x, 215 + Math.round(Math.sin((x - a) / (b - a) * Math.PI) * 3), (x & 1) ? C.a4 : C.a2);
  }
}

// ---------------------------------------------------------------------------
// Le poste d'aiguillage : cabine de brique sur pilotis de fonte, grande
// verrière allumée (leviers et aiguilleur en contre-jour), toit d'ardoise à
// croupe, poêle qui fume, escalier de fer.
// ---------------------------------------------------------------------------
const POSTE = { x0: 1528, x1: 1640, wy0: 128, wy1: 160 };
const POELE = { x: POSTE.x0 + 24, y: 86 };
function posteAiguillage(t) {
  const { x0, x1, wy0, wy1 } = POSTE, cx = (x0 + x1) >> 1;
  const pieds = [x0 + 8, cx, x1 - 9];
  for (let i = 0; i + 1 < pieds.length; i++) { t.ligne(pieds[i], 190, pieds[i + 1], 222, C.f1); t.ligne(pieds[i + 1], 190, pieds[i], 222, C.f1); t.ligne(pieds[i], 191, pieds[i + 1], 223, C.f3); }
  for (let k = 0; k < 7; k++) { const x = x0 + 14 + k * 13; t.vl(x, 190, 229, k & 1 ? C.a3 : C.a2); t.pt(x, 229, C.a4); }
  for (const px of pieds) {
    for (let y = 186; y < 226; y++) { t.pt(px - 2, y, C.f3); t.pt(px - 1, y, C.f4); t.pt(px, y, C.f2); t.pt(px + 1, y, C.f1); t.pt(px + 2, y, C.f0); }
    t.rect(px - 4, 224, 9, 6, C.p3); t.hl(px - 4, px + 4, 224, C.p5); t.vl(px + 4, 225, 229, C.p1);
  }
  t.rect(x0 - 3, 184, x1 - x0 + 6, 4, C.f2); t.hl(x0 - 3, x1 + 2, 184, C.f4); t.hl(x0 - 3, x1 + 2, 187, C.f0);
  for (let y = 116; y < 184; y++) for (let x = x0; x < x1; x++) {
    const lum = .84 - lisse(150, 184, y) * .2 - (x > x1 - 5 ? .25 : 0) + (x < x0 + 3 ? .1 : 0) - (y < 120 ? .3 : 0);
    const [r, g, b] = couleurBrique(x, y, lum, 9, 3, 13);
    t.px[y * W + x] = BRIQUE.tramer(r, g, b, x, y, 2.2);
  }
  const vx0 = x0 + 6, vx1 = x1 - 24;
  for (let y = wy0; y < wy1; y++) for (let x = vx0; x < vx1; x++) {
    const u = (x - vx0) / (vx1 - vx0), v = (y - wy0) / (wy1 - wy0);
    const l2 = 1 - Math.abs(u - .45) * .8 - v * .25;
    let c = CHAUD.tramer(150 + l2 * 100, 90 + l2 * 90, 30 + l2 * 50, x, y, 2);
    if ((x - vx0) % 14 === 13 || y === wy0 || y === wy1 - 1 || y === wy0 + 9) c = C.f1;
    if (y === wy0 + 1 && (x - vx0) % 14 < 9) c = C.l2;
    t.pt(x, y, c);
  }
  for (let lx = vx0 + 4; lx < vx1 - 4; lx += 5) {
    const col = [C.x2, C.n3, C.k, C.y3, C.x2, C.n3][((lx - vx0) / 5 | 0) % 6];
    const pench = hacher(lx, 0, 370) < .35 ? 3 : 0;
    t.ligne(lx, wy1 - 2, lx + pench, wy1 - 10, C.l0); t.pt(lx + pench, wy1 - 11, col); t.pt(lx + pench, wy1 - 12, col);
  }
  const ax = x0 + 56;
  balayerDisque(ax, wy0 + 15, 3, (y, a, b) => { for (let x = a; x <= b; x++) t.pt(x, y, C.l0); });
  t.hl(ax - 3, ax + 6, wy0 + 12, C.l0); t.hl(ax - 3, ax + 3, wy0 + 11, C.l0);
  t.rect(ax - 4, wy0 + 19, 9, 12, C.l0); t.ligne(ax + 4, wy0 + 21, ax + 10, wy0 + 26, C.l0); t.ligne(ax + 4, wy0 + 22, ax + 10, wy0 + 27, C.l0);
  t.hl(vx0 - 2, vx1 + 1, wy1, C.p5); t.hl(vx0 - 2, vx1 + 1, wy1 + 1, C.p2);
  t.hl(vx0 - 2, vx1 + 1, wy0 - 2, C.p4); t.hl(vx0 - 2, vx1 + 1, wy0 - 1, C.p2);
  t.rect(cx - 30, 167, 40, 10, C.k); t.rect(cx - 29, 168, 38, 8, C.n2);
  texte(t, 'POSTE 2', cx - 24, 170, C.w);
  for (let y = 136; y < 184; y++) for (let x = x1 - 20; x < x1 - 6; x++) {
    let c = x === x1 - 20 || x === x1 - 7 || y === 136 ? C2.o1 : ((x - x1) & 3) === 0 ? C2.o2 : C2.o3;
    if (y > 140 && y < 152 && x > x1 - 18 && x < x1 - 9) c = y < 144 ? C.l4 : C.l3;
    t.pt(x, y, c);
  }
  t.pt(x1 - 9, 162, C.p4);
  for (let k = 0; k < 11; k++) t.hl(x1 - 4 + k * 4, x1 + k * 4, 186 + k * 4, k & 1 ? C.f3 : C.f4);
  t.ligne(x1 - 4, 188, x1 + 40, 230, C.f1); t.ligne(x1 - 4, 189, x1 + 40, 231, C.f0);
  t.ligne(x1 - 4, 170, x1 + 40, 214, C.f3); t.ligne(x1 - 4, 171, x1 + 40, 215, C.f1);
  for (let k = 0; k < 4; k++) { const x = x1 + 2 + k * 12, y = 176 + k * 12; t.vl(x, y, y + 16, C.f1); }
  for (let y = 98; y < 117; y++) {
    const a = x0 - 8 + Math.round((116 - y) * 1.15), b = x1 + 7 - Math.round((116 - y) * 1.15);
    for (let x = a; x <= b; x++) {
      const rang = (y - 98) % 4, dec = ((y - 98) >> 2) & 1 ? 3 : 0;
      let l = 52 + (rang === 0 ? -14 : rang === 1 ? 8 : 0) + ((x + dec) % 6 === 0 ? -10 : 0) + (hacher(x / 6 | 0, y >> 2, 371) - .5) * 14 + lisse(98, 116, y) * 8;
      if (x === a || x === b) l = 30;
      t.px[y * W + x] = ARDOISE.tramer(l * .9, l * .95, l * 1.15, x, y, 2);
    }
  }
  t.hl(x0 - 9, x1 + 8, 117, C.a5); t.hl(x0 - 9, x1 + 8, 118, C.a2);
  for (let x = x0; x < x1; x++) t.teinte(x, 119, PAL, C.k, .5);
  for (let y = POELE.y; y < 104; y++) for (let x = POELE.x - 3; x <= POELE.x + 3; x++) {
    const [r, g, b] = couleurBrique(x, y, x < POELE.x ? .9 : .6, 5, 3, 17);
    t.pt(x, y, BRIQUE.tramer(r, g, b, x, y, 2));
  }
  t.hl(POELE.x - 4, POELE.x + 4, POELE.y, C.p5); t.rect(POELE.x - 1, POELE.y - 3, 3, 3, C.a2);
}

// Le sémaphore : mât en treillis, échelle, aile rouge à l'horizontale (voie
// fermée) et son feu rouge.
const SEMA = { x: 1676, y: 98 };
function semaphore(t) {
  const sx = SEMA.x;
  for (let y = 86; y < 228; y++) { t.pt(sx - 2, y, C.f3); t.pt(sx + 2, y, C.f0); }
  for (let y = 86; y < 224; y += 8) { t.ligne(sx - 2, y, sx + 2, y + 8, C.f1); t.hl(sx - 2, sx + 2, y, C.f2); }
  for (let y = 120; y < 228; y++) { t.pt(sx + 5, y, C.f1); if (y % 4 === 0) t.hl(sx + 3, sx + 5, y, C.f2); }
  t.rect(sx - 6, 222, 13, 8, C.p2); t.hl(sx - 6, sx + 6, 222, C.p4);
  for (let x = sx - 36; x < sx - 1; x++) for (let y = SEMA.y - 3; y < SEMA.y + 3; y++) {
    let c = (x > sx - 31 && x < sx - 25) ? C.w : C.x2;
    if (y === SEMA.y - 3) c = c === C.w ? C.w : C2.x3;
    if (y === SEMA.y + 2 || x === sx - 36) c = C.x1;
    t.pt(x, y, c);
  }
  balayerDisque(sx, SEMA.y, 2, (y, a, b) => { for (let x = a; x <= b; x++) t.pt(x, y, C.f4); });
  t.rect(sx + 4, SEMA.y - 5, 8, 10, C.k);
  balayerDisque(sx + 8, SEMA.y, 3, (y, a, b) => { for (let x = a; x <= b; x++) t.pt(x, y, Math.hypot(x - sx - 7, y - SEMA.y + 1) < 1.5 ? C2.x4 : C2.x3); });
  halo(t, sx + 8, SEMA.y, 16, C2.x3, .55, PAL2);
  t.hl(sx - 3, sx + 3, 85, C.f4); t.pt(sx, 84, C.f3); t.pt(sx, 83, C.f1);
}

// Les barrières levées (lisses rayées rouge et blanc) et la croix de
// Saint-André avec ses deux feux. Peint deux fois (avant les flaques, pour
// qu'elles s'y reflètent, et après, par-dessus le sol).
const FEUX_PN = [[1885, 194], [1901, 194]];
function barriere(t, bx, sens) {
  for (let y = 236; y < 256; y++) for (let x = bx - 5; x <= bx + 5; x++) t.pt(x, y, y === 236 ? C.p5 : x === bx - 5 ? C.p4 : x === bx + 5 ? C.s1 : y > 252 ? C.s2 : C.p2);
  for (let k = 0; k < 110; k++) {
    const y = 240 - k, x = bx + Math.round(sens * 4 * k / 110);
    const blanc = (Math.floor(k / 10) & 1) === 1;
    t.pt(x - 1, y, blanc ? C.w : C2.x3); t.pt(x, y, blanc ? C.w2 : C.x2); t.pt(x + 1, y, blanc ? C.p3 : C.x1);
  }
  t.rect(bx - 2, 239, 5, 4, C.a2); t.pt(bx, 240, C.a5);
}
function equipementPN(t) {
  barriere(t, PN.x0 - 2, -1);
  barriere(t, PN.x1 + 2, 1);
  const px = 1893;
  for (let y = 168; y < 258; y++) { t.pt(px - 1, y, y > 240 && ((y >> 2) & 1) ? C.w : C.p4); t.pt(px, y, C.p2); t.pt(px + 1, y, C.s1); }
  t.rect(px - 4, 254, 9, 4, C.s2);
  for (const [a, b] of [[[1880, 166], [1906, 182]], [[1906, 166], [1880, 182]]]) {
    for (let o = -2; o <= 2; o++) t.ligne(a[0], a[1] + o, b[0], b[1] + o, Math.abs(o) === 2 ? C.x1 : C.w);
  }
  t.rect(1877, 187, 33, 14, C.k);
  for (const [fx, fy] of FEUX_PN) {
    balayerDisque(fx, fy, 4, (y, a, b) => { for (let x = a; x <= b; x++) t.pt(x, y, Math.hypot(x - fx + 1, y - fy + 1) < 2 ? C.x1 : C2.o1); });
    for (let x = fx - 5; x <= fx + 5; x++) t.pt(x, fy - 5 + Math.round(Math.abs(x - fx) * .3), C.a2);
  }
}

// ---------------------------------------------------------------------------
// Les maisons de ville de la rue qui monte (plus hautes que les corons, à
// étage), la baraque à frites, l'arche de la sortie.
// ---------------------------------------------------------------------------
function fenetre(t, x0, y0, l, h, allumee, volets) {
  for (let y = y0 - 2; y < y0 + h + 1; y++) for (let x = x0 - 2; x < x0 + l + 2; x++) {
    if (x < x0 || x >= x0 + l || y < y0) { t.pt(x, y, y < y0 ? (y === y0 - 2 ? C.p5 : C.p3) : x < x0 ? C.p4 : C.p2); continue; }
    if (y === y0 + h) { t.pt(x, y, C.p5); continue; }
    const u = (x - x0) / l, v = (y - y0) / h;
    let c;
    if (allumee) {
      const l2 = 1 - Math.abs(u - .45) * .9 - v * .2;
      c = CHAUD.tramer(150 + l2 * 105, 90 + l2 * 95, 30 + l2 * 55, x, y, 2);
      if ((u < .22 || u > .78) && ((x + y) & 1)) c = C.l4;
      if (u < .12 || u > .88) c = C.l2;
    } else {
      const l2 = 36 + (1 - v) * 22;
      c = VERRE.tramer(l2, l2 * 1.05, l2 * 1.3, x, y, 2);
      if (((x - x0) + (y - y0)) % 9 < 2) c = C.g2;
    }
    if (x === x0 + (l >> 1) || y === y0 + Math.round(h * .38)) c = C.p4;
    t.pt(x, y, c);
  }
  t.hl(x0 - 3, x0 + l + 2, y0 + h + 1, C.p2);
  if (volets) for (const vx of [x0 - 9, x0 + l + 2]) for (let y = y0; y < y0 + h; y++) for (let x = vx; x < vx + 7; x++) {
    t.pt(x, y, (y - y0) % 3 === 2 ? C.f1 : x === vx ? C.f5 : C.f4);
  }
  if (allumee) LUMIERES.push([x0 + l / 2, y0 + h, l * .45, .2]);
}

// Maison A : maison de maître à étage, chaînages harpés, toit mansardé,
// balcon de fonte, porte à imposte.
const MA = { x0: 1946, x1: 2060, yT: 112 };
function maisonA(t) {
  const { x0, x1, yT } = MA, yB = YB;
  for (let y = yT; y < yB; y++) for (let x = x0; x < x1; x++) {
    const lum = .82 - lisse(200, yB, y) * .22 + (x < x0 + 4 ? .1 : 0);
    const angle = (x - x0 < 7 || x1 - 1 - x < 7) && (((y - yT) >> 3) & 1 ? true : (x - x0 < 4 || x1 - 1 - x < 4));
    if (angle || y === 168 || y === 169 || y === 170 || y >= yB - 9) {
      const l = 118 + fbm(x * .2, y * .2, 2, 380) * 36 - ((y & 7) === 7 && angle ? 30 : 0) - (y === 170 ? 40 : 0) + (y === 168 ? 20 : 0) - (y >= yB - 9 ? 30 : 0);
      t.px[y * W + x] = PIERRE.tramer(l * .95, l * .93, l, x, y, 2);
      continue;
    }
    const [r, g, b] = couleurBrique(x, y, lum, 10, 4, 17);
    t.px[y * W + x] = BRIQUE.tramer(r, g, b, x, y, 2.2);
  }
  for (let y = 222; y < YB; y++) for (let x = x0 - 6; x < x0; x++) t.teinte(x, y, PAL, C.k, .4 * (x - x0 + 7) / 7);
  fenetre(t, x0 + 15, 128, 16, 28, true, true);
  fenetre(t, x0 + 49, 124, 16, 32, false, false);
  fenetre(t, x0 + 83, 128, 16, 28, true, true);
  fenetre(t, x0 + 15, 184, 16, 28, false, true);
  fenetre(t, x0 + 83, 184, 16, 28, true, true);
  t.hl(x0 + 44, x0 + 70, 158, C.f4); t.hl(x0 + 44, x0 + 70, 166, C.f1);
  for (let x = x0 + 45; x < x0 + 70; x += 3) { t.vl(x, 159, 165, C.f1); t.pt(x + 1, 162, C.f2); }
  for (let y = 182; y < yB - 9; y++) for (let x = x0 + 47; x < x0 + 67; x++) {
    let c = ((x - x0 - 47) % 10 === 0 || (y - 182) % 14 === 0) ? C.f1 : (x - x0 - 47) % 10 < 2 ? C.f4 : C.f3;
    if (y < 190) c = (x + y) % 5 === 0 ? C.f1 : y < 186 ? C.l4 : C.l3;
    if (x === x0 + 47 || x === x0 + 66) c = C.p4;
    t.pt(x, y, c);
  }
  t.pt(x0 + 63, 212, C.y3); t.pt(x0 + 63, 213, C.y2);
  LUMIERES.push([x0 + 57, 190, 6, .2]);
  t.rect(x0 + 70, 196, 9, 7, C.n2); texte(t, '12', x0 + 71, 197, C.w);
  for (let y = 84; y < yT; y++) {
    const ret = y < 96 ? Math.round((96 - y) * 1.6) + 4 : Math.round((yT - y) * .25);
    for (let x = x0 - 3 + ret; x < x1 + 3 - ret; x++) {
      const rang = (y - 84) % 4, dec = ((y - 84) >> 2) & 1 ? 3 : 0;
      const l = (y < 96 ? 46 : 54) + (rang === 0 ? -14 : rang === 1 ? 8 : 0) + ((x + dec) % 6 === 0 ? -10 : 0) + (hacher(x / 6 | 0, y >> 2, 381) - .5) * 14;
      t.px[y * W + x] = ARDOISE.tramer(l * .9, l * .95, l * 1.15, x, y, 2);
    }
  }
  t.hl(x0 - 4, x1 + 3, yT - 1, C.p5); t.hl(x0 - 4, x1 + 3, yT, C.p2); t.hl(x0 + 1, x1 - 2, 96, C.a5);
  for (const lx of [x0 + 24, x0 + 76]) {
    for (let y = 98; y < yT - 1; y++) for (let x = lx; x < lx + 14; x++) {
      let c = x === lx || x === lx + 13 ? C.a4 : C.p3;
      if (y > 101 && x > lx + 2 && x < lx + 11) c = lx === x0 + 76 ? (y < 104 ? C.l4 : C.l3) : C.a1;
      t.pt(x, y, c);
    }
    for (let k = 0; k < 5; k++) t.hl(lx - 1 + k, lx + 14 - k, 97 - k, k === 0 ? C.p2 : C.p4);
  }
  for (const sx of [x0 + 8, x1 - 14]) for (let y = 70; y < 90; y++) for (let x = sx; x < sx + 8; x++) {
    const [r, g, b] = couleurBrique(x, y, x < sx + 3 ? .95 : .62, 5, 3, 19);
    t.pt(x, y, y < 72 ? C.p4 : BRIQUE.tramer(r, g, b, x, y, 2));
  }
}

// Maison B : le tabac-presse, pignon sur rue avec ses ancres « 1907 »,
// devanture de bois, la carotte rouge allumée.
const MB = { x0: 2196, x1: 2292, yT: 140 };
function maisonB(t) {
  const { x0, x1, yT } = MB, yB = YB, cx = (x0 + x1) >> 1;
  for (let y = 96; y < yB; y++) for (let x = x0; x < x1; x++) {
    const demi = y >= yT ? 99 : (y - 96) * 1.1;
    if (Math.abs(x + .5 - cx) > demi) continue;
    const lum = .78 - lisse(200, yB, y) * .2 + (x < x0 + 4 ? .1 : 0);
    const [r, g, b] = couleurBrique(x, y, lum, 9, 4, 23);
    t.px[y * W + x] = BRIQUE.tramer(r, g, b, x, y, 2.2);
  }
  for (let y = 96; y < yT; y++) {
    const d = Math.round((y - 96) * 1.1);
    t.pt(cx - d - 1, y, C.p4); t.pt(cx + d + 1, y, C.p2); t.pt(cx - d, y, C.b6); t.pt(cx + d, y, C.b1);
  }
  t.hl(x0 - 2, x1 + 1, yT, C.p4);
  glyphes3x5('1907', (gx, gy) => { t.rect(cx - 15 + gx * 2, 112 + gy * 2, 2, 2, C.k); t.pt(cx - 15 + gx * 2, 112 + gy * 2, C.a4); });
  fenetre(t, cx - 8, 148, 16, 24, true, false);
  for (let y = 178; y < yB - 6; y++) for (let x = x0 + 4; x < x1 - 4; x++) {
    let c = (x - x0 - 4) % 30 < 2 ? C.f1 : (x - x0 - 4) % 30 === 2 ? C.f4 : C.f3;
    if (y < 190) c = y === 178 ? C.f4 : y === 189 ? C.f0 : C.f2;
    else if (y < 226 && x > x0 + 8 && x < x1 - 30) {
      const u = (x - x0 - 8) / (x1 - x0 - 38), v = (y - 190) / 36;
      const l2 = 1 - Math.abs(u - .5) * .7 - v * .25;
      c = CHAUD.tramer(140 + l2 * 100, 84 + l2 * 90, 28 + l2 * 50, x, y, 2);
      if (y > 214 && ((x >> 2) & 1)) c = (x + y) & 1 ? C.w2 : C.n2;
      if (y > 204 && y < 212 && (x % 9) < 5) c = (x % 9) < 2 ? C.x2 : C.l1;
      if (y === 203) c = C.l0;
      if (x === ((x0 + x1 - 22) >> 1)) c = C.f1;
    }
    else if (x >= x1 - 26 && x < x1 - 8 && y >= 192) {
      c = (x === x1 - 26 || x === x1 - 9) ? C.f1 : y < 210 ? ((x + y) % 6 ? C.l2 : C.l3) : C.f3;
    }
    t.pt(x, y, c);
  }
  texte(t, 'TABAC PRESSE', x0 + 10, 182, C.l4, 1, C.f0);
  LUMIERES.push([x0 + 38, 226, 26, .35]);
  for (let y = yB - 6; y < yB; y++) for (let x = x0; x < x1; x++) t.pt(x, y, y === yB - 6 ? C.p4 : (x + y) % 7 ? C.p2 : C.p1);
  const kx = x1 - 6, ky = 160;
  t.hl(kx - 4, kx + 8, ky - 12, C.f1); t.vl(kx - 4, ky - 14, ky - 6, C.f1);
  for (let j = -10; j <= 10; j++) {
    const d = 5 - Math.round(Math.abs(j) / 2);
    for (let i = -d; i <= d; i++) t.pt(kx + 2 + i, ky + j, Math.abs(i) === d || Math.abs(j) === 10 ? C.x1 : j < -3 ? C2.x4 : C2.x3);
  }
  halo(t, kx + 2, ky, 18, C2.x3, .4, PAL2);
  LUMIERES.push([kx + 2, ky + 10, 5, .5, C2.x3]);
}

// Le muret de briques qui ferme la cour entre les deux maisons, derrière la
// baraque.
function muretFriterie(t) {
  for (let y = 192; y < YB; y++) for (let x = MA.x1; x < MB.x0; x++) {
    if (y < 196) { t.pt(x, y, y === 192 ? C.p5 : y === 195 ? C.j1 : C.p3); continue; }
    const [r, g, b] = couleurBrique(x, y, .62 - lisse(200, YB, y) * .15, 10, 4, 29);
    t.px[y * W + x] = BRIQUE.tramer(r, g, b, x, y, 2.2);
  }
  for (let y = 200; y < 222; y++) for (let x = MA.x1 + 4; x < MA.x1 + 14; x++) t.pt(x, y, hacher(x, y, 390) < .2 ? C.b3 : y < 206 ? C.x2 : C.w2);
}

// La baraque « FRITERIE CHEZ MOMO » : caisse de bois peinte crème et rouge
// sur parpaings, store rayé, volet de tôle ondulée à moitié levé, comptoir
// doré, enseigne à ampoules qui grésille, tuyau du poêle qui fume.
const FR = { x0: 2072, x1: 2188, yT: 176, yB: 248 };
const ENSEIGNE = [];
const CHEMINEE_FR = { x: FR.x1 + 3, y: 122 };
function friterie(t) {
  const { x0, x1, yT, yB } = FR, cx = (x0 + x1) >> 1;
  ENSEIGNE.length = 0;
  for (const bx of [x0 + 6, x1 - 18]) for (let y = yB - 2; y < yB + 5; y++) for (let x = bx; x < bx + 12; x++) t.pt(x, y, y === yB - 2 ? C.p4 : (x - bx) % 6 === 5 ? C.s2 : C.p2);
  for (let y = yT; y < yB - 2; y++) for (let x = x0; x < x1; x++) {
    const rouge = Math.floor((x - x0) / 6) & 1;
    const l = 1 - lisse(yT, yB, y) * .3 + (fbm(x * .1, y * .05, 2, 400) - .5) * .3;
    let c = rouge ? (l > .85 ? C.x2 : l > .6 ? C.x1 : C.r1) : (l > .9 ? C.c3 : l > .65 ? C.c2 : C.c1);
    if ((x - x0) % 6 === 0) c = C2.o1;
    if (x === x0 || x === x1 - 1) c = C2.o0;
    t.pt(x, y, c);
  }
  const ox0 = x0 + 10, ox1 = x1 - 10, oy0 = 190, oy1 = 224;
  for (let y = oy0; y < oy1; y++) for (let x = ox0; x < ox1; x++) {
    const u = (x - ox0) / (ox1 - ox0), v = (y - oy0) / (oy1 - oy0);
    const l2 = 1 - Math.abs(u - .5) * .8 - (1 - v) * .2;
    t.pt(x, y, CHAUD.tramer(150 + l2 * 105, 92 + l2 * 95, 30 + l2 * 55, x, y, 2));
  }
  t.rect(ox0 + 4, 204, 52, 16, C.k); t.rect(ox0 + 5, 205, 50, 14, C.a1);
  texte(t, 'FRITES', ox0 + 7, 206, C.w2); texte(t, 'MITRAILLETTE', ox0 + 6, 213, C.l4);
  t.rect(ox1 - 24, 210, 20, 14, C.p3); t.hl(ox1 - 24, ox1 - 5, 210, C.p5); t.rect(ox1 - 22, 207, 8, 3, C.a3);
  const mx = cx + 14;
  balayerDisque(mx, 211, 4, (y, a, b) => { for (let x = a; x <= b; x++) t.pt(x, y, C.l0); });
  t.rect(mx - 4, 200, 9, 6, C.w); t.hl(mx - 5, mx + 5, 204, C.w2); t.hl(mx - 3, mx + 3, 199, C.w);
  t.rect(mx - 6, 216, 13, 8, C.l0);
  for (let y = oy0; y < 203; y++) for (let x = ox0 - 1; x <= ox1; x++) t.pt(x, y, y === 202 ? C.a1 : (y - oy0) % 3 === 0 ? C.a2 : (y - oy0) % 3 === 1 ? C.a4 : C.a3);
  t.rect(cx - 4, 201, 8, 2, C.p4);
  t.hl(ox0 - 4, ox1 + 3, oy1, C.p5); t.hl(ox0 - 4, ox1 + 3, oy1 + 1, C.p3); t.hl(ox0 - 4, ox1 + 3, oy1 + 2, C.s1);
  t.rect(ox0 + 60, oy1 - 7, 3, 7, C.x2); t.pt(ox0 + 61, oy1 - 8, C.w);
  t.rect(ox0 + 65, oy1 - 7, 3, 7, C.y3); t.pt(ox0 + 66, oy1 - 8, C.w);
  const kx = ox1 - 30;
  for (let k = 0; k < 8; k++) t.hl(kx - (k >> 1), kx + (k >> 1), oy1 - 1 - k, k < 6 ? C.w : C.w2);
  for (const [dx, dy] of [[-1, -10], [-3, -11], [1, -11], [0, -12], [-2, -13], [2, -12]]) { t.pt(kx + dx, oy1 + dy, C.l3); t.pt(kx + dx, oy1 + dy - 1, C.l4); }
  for (let y = yT - 8; y < yT + 8; y++) for (let x = x0 - 6; x < x1 + 6; x++) {
    const m = (x - x0 + 6) % 10, bas = yT + 4 + (m < 5 ? m : 9 - m) * .8;
    if (y > bas) continue;
    const blanc = ((x - x0 + 6) / 10 | 0) & 1;
    let c = blanc ? (y < yT - 4 ? C.w : C.w2) : (y < yT - 4 ? C.x2 : C.x1);
    if (y === yT - 8) c = C.a2;
    t.pt(x, y, c);
  }
  for (let x = x0 - 6; x < x1 + 6; x++) t.teinte(x, yT + 9, PAL, C.k, .45);
  for (let y = CHEMINEE_FR.y; y < yT - 8; y++) { t.pt(CHEMINEE_FR.x - 1, y, C.a4); t.pt(CHEMINEE_FR.x, y, C.a3); t.pt(CHEMINEE_FR.x + 1, y, C.a1); }
  t.hl(CHEMINEE_FR.x - 3, CHEMINEE_FR.x + 3, CHEMINEE_FR.y, C.a2); t.hl(CHEMINEE_FR.x - 2, CHEMINEE_FR.x + 2, CHEMINEE_FR.y - 1, C.a4);
  const ex0 = x0 + 2, ex1 = x1 - 2, ey0 = 130, ey1 = 162;
  for (const px of [ex0 + 12, ex1 - 13]) for (let y = ey1; y < yT - 8; y++) { t.pt(px, y, C.f3); t.pt(px + 1, y, C.f1); }
  for (let y = ey0; y < ey1; y++) for (let x = ex0; x < ex1; x++) {
    const bord = x === ex0 || x === ex1 - 1 || y === ey0 || y === ey1 - 1;
    t.pt(x, y, bord ? C.k : y === ey0 + 1 ? C.n2 : C.n0);
  }
  for (let x = ex0 + 3; x < ex1 - 2; x += 4) for (const y of [ey0 + 2, ey1 - 3]) { t.pt(x, y, C.l5); ENSEIGNE.push(y * W + x); }
  const s1 = 'FRITERIE', l1 = largeurTexte(s1, 2), tx = Math.round(cx - l1 / 2);
  glyphes3x5(s1, (gx, gy) => { t.rect(tx + gx * 2 + 1, ey0 + 6 + gy * 2 + 1, 2, 2, C.x1); });
  glyphes3x5(s1, (gx, gy) => {
    for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) {
      const x = tx + gx * 2 + i, y = ey0 + 6 + gy * 2 + j;
      t.pt(x, y, j === 0 ? C.l5 : C.l4); ENSEIGNE.push(y * W + x);
    }
  });
  const s2 = 'CHEZ MOMO', l2 = largeurTexte(s2);
  glyphes3x5(s2, (gx, gy) => t.pt(Math.round(cx - l2 / 2) + gx, ey0 + 20 + gy, C2.x3));
  for (const fx of [ex0 + 6, ex1 - 8]) for (let y = ey0 + 7; y < ey0 + 25; y++) { t.pt(fx, y, (y & 3) ? C.l3 : C.l2); t.pt(fx + 1, y, C.l2); }
}

// L'arche de la sortie : deux piliers de brique, arc à claveaux alternés
// brique et pierre, plaque émaillée « CORONS ► », deux lanternes ; par
// l'arche, la rue pavée qui grimpe vers les corons dans la brume.
const AR = { x0: 2298, x1: 2400, cx: 2349, ay: 152, r: 33 };
const LANTERNES_AR = [[2307, 150], [2391, 150]];
function dansArche(x, y) {
  return x >= AR.x0 + 18 && x < AR.x1 - 18 && (y >= AR.ay || Math.hypot(x + .5 - AR.cx, AR.ay - y) < AR.r);
}
function arche(t) {
  const { x0, x1, cx, ay, r } = AR;
  const vy = 196;
  for (let y = 112; y < YB; y++) for (let x = x0 + 18; x < x1 - 18; x++) {
    if (!dansArche(x, y)) continue;
    const s = (y - vy) / (YB - vy);
    const xl = cx - 33 * Math.max(0, s), xr = cx + 33 * Math.max(0, s);
    if (y >= vy && x >= xl && x <= xr) {
      const z = 30 / (s + .08), fz = z % 1;
      let l = 52 + (hacher(Math.floor((x - cx) / (6 * s + 1)), Math.floor(z), 410) - .5) * 12 + s * 10;
      if (fz < .18 && s > .25) l = 32;
      if (Math.abs(x - cx - 8 * s) < s * 2) l += 22;
      brumeux(t, x, y, l * .96, l * .95, l * 1.08, .55 - s * .4);
      continue;
    }
    const cote = x < cx ? -1 : 1, dx = Math.abs(x - cx);
    const toit = vy - 14 - (dx - 6) * .9;
    if (y >= toit && dx > 5) {
      const pas = Math.floor((dx - 6) / 9);
      const l = 56 + (pas & 1 ? 6 : 0) + (y < toit + 3 ? -12 : 0);
      const fx = (dx - 6) % 9, fy = Math.floor(y - toit) % 10;
      if (fx > 2 && fx < 6 && fy > 3 && fy < 7 && hacher(pas, cote + ((y - toit) / 10 | 0), 411) < .6) { t.pt(x, y, fy < 5 ? C.l4 : C.l3); continue; }
      const [rr, gg, bb] = couleurBrique(x, y, .55, 6, 3, 31);
      brumeux(t, x, y, rr * (l / 56), gg * (l / 56), bb * (l / 56), .5 - Math.min(dx, 33) / 33 * .25);
    } else if (y >= vy - 18 && dx <= 5) {
      if ((dx === 2 || dx === 3) && y > vy - 12 && y < vy - 6) { t.pt(x, y, C.l3); continue; }
      brumeux(t, x, y, 64, 41, 35, .55);
    }
  }
  for (let y = 104; y < YB; y++) for (let x = x0; x < x1; x++) {
    if (dansArche(x, y)) continue;
    const d = Math.hypot(x + .5 - cx, ay - y);
    const pilier = x < x0 + 18 || x >= x1 - 18;
    if (y < 110) { t.pt(x, y, y === 104 ? C.p6 : y === 105 ? C.p4 : y === 109 ? C.j1 : C.p3); continue; }
    if (!pilier && y < ay && d < r + 9) {
      const a = Math.atan2(x + .5 - cx, ay - y), q = (a + Math.PI / 2) / (Math.PI / 11), seg = Math.floor(q);
      const cle = Math.abs(a) < .12;
      if (q - seg < .08 || d > r + 8) { t.pt(x, y, C.j1); continue; }
      if (cle || (seg & 1)) { const l = 150 - (d - r) * 6 + (cle ? 30 : 0); t.pt(x, y, PIERRE.tramer(l * .95, l * .93, l, x, y, 2)); }
      else { const [rr, gg, bb] = couleurBrique(x, y, .9 - (d - r) * .02, 6, 3, 33); t.pt(x, y, BRIQUE.tramer(rr, gg, bb, x, y, 2)); }
      continue;
    }
    const chain = pilier && ((x - x0 < 4 || x1 - 1 - x < 4) || (((y >> 3) & 1) && (x - x0 < 7 || x1 - 1 - x < 7)));
    if (chain) { const l = 125 + fbm(x * .2, y * .2, 2, 412) * 30 - ((y & 7) === 7 ? 30 : 0); t.pt(x, y, PIERRE.tramer(l * .95, l * .93, l, x, y, 2)); continue; }
    const lum = (pilier ? .8 : .7) - lisse(200, YB, y) * .2;
    const [rr, gg, bb] = couleurBrique(x, y, lum, 8, 4, 35);
    t.pt(x, y, BRIQUE.tramer(rr, gg, bb, x, y, 2.2));
  }
  for (let y = ay; y < YB - 8; y++) { t.pt(x0 + 18, y, C.b1); t.pt(x1 - 19, y, C.b5); }
  for (let x = x0; x < x1; x++) for (let y = YB - 8; y < YB; y++) if (!dansArche(x, y)) t.pt(x, y, y === YB - 8 ? C.p4 : (x + y) % 5 ? C.p2 : C.p1);
  const px0 = x0 + 6, px1 = x1 - 4, py0 = 84, py1 = 103;
  for (let y = py0; y < py1; y++) for (let x = px0; x < px1; x++) {
    const bord = x === px0 || x === px1 - 1 || y === py0 || y === py1 - 1;
    const filet = x === px0 + 2 || x === px1 - 3 || y === py0 + 2 || y === py1 - 3;
    let c = bord ? C.k : filet ? C.w2 : (fbm(x * .1, y * .2, 2, 413) > .55 ? C.n3 : C.n2);
    if (!bord && !filet && hacher(x >> 1, y >> 1, 414) < .02) c = C.u1;
    t.pt(x, y, c);
  }
  const s = 'CORONS', lw = largeurTexte(s, 2);
  texte(t, s, px0 + 6, py0 + 5, C.w, 2, C.n0);
  const fx = px0 + 6 + lw + 6;
  for (let k = 0; k < 6; k++) t.vl(fx + k, py0 + 4 + k, py0 + 14 - k, C.l4);
  for (const [vx, vy2] of [[px0 + 3, py0 + 3], [px1 - 4, py0 + 3]]) { t.pt(vx, vy2, C.p4); for (let k = 1; k < 5; k++) t.teinte(vx, py1 - 2 + k, PAL, C.u2, .5); }
  for (const [lx, ly] of LANTERNES_AR) {
    for (let y = ly; y < ly + 12; y++) for (let x = lx - 4; x <= lx + 4; x++) t.pt(x, y, Math.abs(x - lx) === 4 || x === lx || y === ly ? C.f1 : y < ly + 5 ? C.l5 : C.l4);
    for (let k = 0; k < 4; k++) t.hl(lx - 4 + k, lx + 4 - k, ly - 1 - k, C.f1);
    t.vl(lx, ly - 9, ly - 5, C.f3);
    halo(t, lx, ly + 6, 30, C.l4, .4);
  }
}

// Ce qui se tient au fond de la cour : des sacs de charbon en tas.
function sac(t, cx, cy, rx, ry, graine, tampon) {
  balayerEllipse(cx, cy, rx, ry, (y, a, b) => {
    for (let x = a; x <= b; x++) {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      let l = 62 - u * 16 - v * 22 + (hacher(x, y, graine) - .5) * 10;
      if (((x + y) & 3) === 0) l -= 6;
      if (fbm(x * .2, y * .2, 2, graine) > .6) l -= 22;
      t.pt(x, y, BOIS.tramer(l * 1.25, l * 1.0, l * .72, x, y, 2));
    }
  });
  balayerEllipse(cx, cy, rx, ry, (y, a, b) => { if (y > cy + ry * .5) { t.pt(a, y, C2.o0); t.pt(b, y, C2.o0); } });
  t.hl(cx - rx + 2, cx + rx - 2, cy + ry, C2.o0);
  t.rect(cx + rx - 1, cy - 2, 3, 3, C2.o4); t.pt(cx + rx + 2, cy - 2, C2.o5); t.pt(cx + rx, cy - 3, C.c2);
  if (tampon) texte(t, 'CH', cx - 4, cy - 2, C2.o1);
}
function sacsDuFond(t) {
  for (const [x, y, rx, ry, g] of [[1450, 250, 11, 6, 1], [1472, 251, 11, 6, 2], [1494, 250, 10, 6, 3], [1461, 241, 10, 6, 4], [1483, 241, 10, 6, 5], [1472, 232, 9, 5, 6]]) sac(t, x, y, rx, ry, 420 + g, g === 2 || g === 5);
  for (let x = 1436; x < 1508; x++) t.teinte(x, 257, PAL, C.k, .5);
}

// ---------------------------------------------------------------------------
// Les obstacles (dans la zone de jeu, pieds dans OBSTACLES) : le tas de
// caisses de la cour, les sacs tombés devant le passage à niveau.
// ---------------------------------------------------------------------------
function caisse(t, x0, yb, w, h, d, mot, graine) {
  const yF = yb - h, yD = yF - d;
  for (let y = yD; y < yF; y++) for (let x = x0; x < x0 + w; x++) {
    let l = 104 - (y - yD) * .5 + (hacher(Math.floor((x - x0) / 7), 0, graine) - .5) * 12;
    if ((x - x0) % 7 === 6) l = 46;
    if (y === yD) l = 112;
    if (x === x0 + w - 1) l = 40;
    t.pt(x, y, BOIS.tramer(l * 1.15, l * .96, l * .72, x, y, 2));
  }
  const tiers = h / 3;
  for (let y = yF; y < yb; y++) for (let x = x0; x < x0 + w; x++) {
    const v = (y - yF) / h;
    let l = 54 - v * 14 + (hacher(Math.floor((y - yF) / tiers), 1, graine) - .5) * 10 + (fbm(x * .1, y * .1, 2, graine) - .5) * 10;
    if (Math.floor((y - yF) % tiers) === 0) l = 32;
    const cadre = x - x0 < 3 || x0 + w - 1 - x < 3 || y - yF < 3 || yb - 1 - y < 3;
    const z = Math.abs((x - x0) / w - (1 - v)) < 2.4 / w;
    if (cadre || z) l = 66 + (x - x0 < 1 || y === yF ? 30 : 0) - v * 10;
    if (x === x0 + w - 1 || y === yb - 1) l = 24;
    t.pt(x, y, BOIS.tramer(l * 1.15, l * .96, l * .72, x, y, 2));
  }
  if (mot) {
    const lw = largeurTexte(mot);
    glyphes3x5(mot, (gx, gy) => { if (hacher(gx, gy, graine + 1) > .15) t.pt(x0 + ((w - lw) >> 1) + gx, yF + ((h - 5) >> 1) + gy, C.x1); });
  }
  for (let x = x0; x < x0 + w; x++) if (hacher(x, 0, graine + 2) < .5) t.teinte(x, yD, PAL2, C.w, .4);
}
function ombreAuSol(t, x0, y0, x1, y1, k) {
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    const d = Math.hypot((x - (x0 + x1) / 2) / ((x1 - x0) / 2), (y - (y0 + y1) / 2) / ((y1 - y0) / 2));
    const kk = k * (1 - lisse(.55, 1, d));
    if (kk > .05) t.teinte(x, y, PAL, C.k, kk);
  }
}
function obstacles(t) {
  // 1. le tas de caisses (pieds : 1180–1262 × 398–440)
  ombreAuSol(t, 1176, 394, 1270, 446, .6);
  caisse(t, 1184, 418, 38, 30, 20, 'ICHI', 430);
  caisse(t, 1222, 418, 38, 30, 20, null, 431);
  caisse(t, 1188, 388, 32, 26, 18, 'BILOUTE', 432);
  caisse(t, 1180, 440, 40, 28, 22, 'FRAGILE', 433);
  caisse(t, 1226, 440, 34, 22, 18, null, 434);
  // 2. les sacs de charbon tombés (pieds : 1680–1752 × 402–440)
  ombreAuSol(t, 1676, 400, 1758, 446, .6);
  for (let i = 0; i < 30; i++) {
    const x = 1682 + Math.floor(hacher(i, 0, 440) * 70), y = 432 + Math.floor(hacher(i, 1, 440) * 10);
    t.pt(x, y, C.a1); t.pt(x + 1, y, C.k); if (i & 1) t.pt(x, y - 1, C.a4);
  }
  for (const [x, y, rx, ry, g, tp] of [[1700, 416, 15, 8, 1, 0], [1730, 418, 15, 8, 2, 1], [1715, 405, 14, 7, 3, 0], [1694, 430, 16, 8, 4, 1], [1726, 431, 16, 8, 5, 0], [1744, 426, 9, 6, 6, 0]]) sac(t, x, y, rx, ry, 450 + g, tp);
}

// Les flèches peintes au sol devant l'arche, comme à la grille de la gare.
function flechesSortie(t) {
  for (const [ax, ay] of [[2318, 410], [2348, 360], [2348, 470]]) {
    for (let k = 0; k < 9; k++) t.hl(ax - 12 + k, ax + k, ay - 4 + k, C.w2);
    for (let k = 0; k < 9; k++) t.hl(ax - 12 + k, ax + k, ay + 12 - k, C.w2);
  }
}

// Ce qui traîne : du charbon tombé des wagons, des feuilles, des mégots, un
// cornet vide devant la friterie.
function detritusNeufs(t) {
  for (let i = 0; i < 90; i++) {
    const x = 990 + Math.floor(hacher(i, 0, 460) * 1380), y = YB + 18 + Math.floor(hacher(i, 1, 460) * (H - YB - 26));
    if (FLAQUE[y * W + x]) continue;
    if (x > 1176 && x < 1270 && y > 380 && y < 446) continue;
    if (x > 1676 && x < 1758 && y > 396 && y < 446) continue;
    const c = x < 1500 && i % 2 ? C.a1 : [C.u1, C.u2, C.l1, C.w2][i % 4];
    t.pt(x, y, c); t.pt(x + 1, y, c === C.w2 ? C.l2 : c); if (i % 3 === 0) t.pt(x + 1, y - 1, C.u1);
  }
  const fx = 2150, fy = 300;
  for (let k = 0; k < 10; k++) for (let j = -Math.floor(k / 3); j <= Math.floor(k / 3); j++) t.pt(fx - k, fy + j, k < 2 ? C.w2 : C.w);
  t.pt(fx - 6, fy, C.x2); t.pt(fx + 2, fy + 1, C.l3); t.pt(fx + 3, fy, C.l2);
}

// Les traînées rouges des feux du passage à niveau, calculées une fois.
const TRAINEES_PN = [[], []];
function preparerTraineesPN() {
  FEUX_PN.forEach(([lx], i) => {
    for (let y = YB + 4; y < H; y++) {
      const d = y - YB, larg = 3 * (.6 + d / 220);
      for (let x = Math.floor(lx - larg * 2); x <= lx + larg * 2; x++) {
        const ex = Math.abs(x - lx) / (larg + 1);
        let k = .75 * Math.exp(-ex * ex * 2) * Math.exp(-d / 160) * (FLAQUE[y * W + x] ? .9 : .25);
        k *= .8 + .4 * (hacher(x >> 1, y >> 2, 470) - .5);
        if (k > .08) TRAINEES_PN[i].push(x, y, k);
      }
    }
  });
}

function peindreFond() {
  const t = new Toile(W, H);
  peindreCiel(t);
  // Au loin : terrils et chevalement dans la brume, le beffroi
  terril(t, 92, 176, 150, 92, 70);
  terril(t, 300, 182, 120, 60, 82);
  chevalement(t, 236, 170, 52, C.v3);
  terril(t, 930, 190, 110, 70, 86);
  beffroiLointain(t, 196, 172);
  // ... et leur suite à droite (corons du fond, cheminée, clocher, château d'eau)
  lointainsNeufs(t);
  // Bandes de brume posées sur les lointains
  for (let y = 120; y < 230; y++) for (let x = 0; x < W; x++) {
    const k = lisse(130, 220, y) * .5 * fbm(x * .008, y * .05, 3, 101);
    if (k > .05) t.teinte(x, y, PAL, C.v7, k);
  }
  peindreGare(t);
  peindreMarquise(t);
  routeDuPassage(t);
  peindreVoie(t);
  voieDuPassage(t);
  peindreTrain(t);
  // La partie neuve, au fond : wagons, poste, sémaphore, maisons, arche
  peindreWagons(t);
  posteAiguillage(t);
  semaphore(t);
  maisonA(t);
  muretFriterie(t);
  maisonB(t);
  arche(t);
  LUMIERES.push([PN.x0 + 30, 176, 3, .3]);
  LUMIERES.push([(POSTE.x0 + POSTE.x1) / 2 - 10, POSTE.wy1, 40, .3]);
  LUMIERES.push([SEMA.x + 8, SEMA.y, 4, .7, C2.x3]);
  LUMIERES.push([FRITERIE, 224, 40, .45]);
  LUMIERES.push([FRITERIE, 150, 34, .25]);
  for (const [lx, ly] of LANTERNES_AR) LUMIERES.push([lx, ly + 6, 5, .55]);
  // ce qui se reflète aussi dans les flaques (repeint après, par-dessus le sol)
  friterie(t);
  equipementPN(t);
  // Ce qui est au bord du quai, devant la voie
  for (const r of REVERBERES) reverbere(t, r.x, r.y, YB + 4);
  panneauBienvenue(t);
  banc(t, 196, YB + 2);
  banc(t, 730, YB + 2);
  chariot(t, 286, YB + 3);
  peindreQuai(t);
  // Ombre de la bordure, au pied des objets du bord
  for (const r of REVERBERES) for (let x = r.x - 8; x < r.x + 10; x++) t.teinte(x, YB + 4, PAL, C.k, .5);
  for (const r of REVERBERES) LUMIERES.push([r.x, r.y + 10, 7, .9]);
  peindreFlaques(t);
  // Flaques de lumière chaude au pied des réverbères, et devant la friterie
  for (const r of [...REVERBERES, { x: FRITERIE, y: 0 }]) {
    for (let y = YB + 2; y < YB + 90; y++) for (let x = r.x - 120; x < r.x + 120; x++) {
      const d = Math.hypot((x - r.x) / 120, (y - YB - 14) / 70);
      if (d < 1) t.teinte(x, y, PAL, C.l3, .3 * (1 - d) * (1 - d));
    }
  }
  plaqueEgout(t, 828, 478);
  detritus(t);
  detritusNeufs(t);
  grilleSortie(t);
  // Une lumière qui vient de la rue, derrière la grille
  halo(t, 940, 300, 60, C.l3, .35);
  // La partie neuve, posée sur le sol
  friterie(t);
  equipementPN(t);
  sacsDuFond(t);
  obstacles(t);
  flechesSortie(t);
  halo(t, REVERBERES[2].x, REVERBERES[2].y + 10, 26, C.l4, .35);
  halo(t, FRITERIE, 205, 60, C.l3, .3);
  halo(t, POSTE.x0 + 50, 145, 50, C.l3, .22);
  // Vignette : les coins du quai s'assombrissent (à droite de la gare, elle
  // s'ouvre peu à peu : la salle continue)
  for (let y = YB; y < H; y++) for (let x = 0; x < W; x++) {
    const ex = x <= W0 ? (x - 480) / 520 : .923 + (.3 - .923) * lisse(W0, W0 + 360, x);
    const k = lisse(.55, 1.05, Math.hypot(ex, (y - 330) / 300)) * .5;
    if (k > .05) t.teinte(x, y, PAL, C.s0, k);
  }
  preparerTraineesPN();
  FOND = t;
}

// ---------------------------------------------------------------------------
// Ce qui bouge
// ---------------------------------------------------------------------------
// La pluie : des gouttes fines en trois profondeurs. Les lointaines meurent
// derrière le quai, les proches s'écrasent sur les dalles en couronne, et
// font des ronds dans les flaques.
const GOUTTES = [];
// (les 460 premières sur l'ancienne salle, telles quelles ; la suite à droite)
const N_GOUTTES = 460 + Math.round(460 * (W - W0) / (W0 + 60));
for (let i = 0; i < N_GOUTTES; i++) {
  const prof = hacher(i, 0, 201);                 // 0 loin, 1 près
  const proche = prof > .35;
  const yFin = proche ? YB + 6 + Math.floor(hacher(i, 1, 201) * (H - YB - 6)) : 40 + Math.floor(hacher(i, 1, 201) * 200);
  GOUTTES.push({
    x: i < 460 ? hacher(i, 2, 201) * (W0 + 60) - 30 : W0 + 30 + hacher(i, 2, 201) * (W - W0), v: proche ? 620 + prof * 380 : 380 + prof * 300,
    L: proche ? 7 + Math.round(prof * 9) : 4, yFin, ph: hacher(i, 3, 201), k: proche ? .3 + prof * .4 : .22, proche
  });
}
const PENTE = .12;
function pluie(t, temps) {
  for (const g of GOUTTES) {
    const duree = (g.yFin + 30) / g.v + .35;
    const u = (temps / duree + g.ph) % 1 * duree;
    const y = -30 + u * g.v;
    const x0 = Math.round(g.x + PENTE * y);
    if (y < g.yFin) {
      for (let k = 0; k < g.L; k++) {
        const yy = Math.round(y) - k;
        if (yy >= g.yFin) continue;
        t.teinte(Math.round(g.x + PENTE * yy), yy, PAL, C.v8, g.k * (1 - k / g.L * .6));
      }
    } else if (g.proche) {
      const s = u - (g.yFin + 30) / g.v;
      const xf = Math.round(g.x + PENTE * g.yFin), yf = g.yFin;
      if (s < .05) { t.teinte(xf - 1, yf - 1, PAL, C.w, .6); t.teinte(xf + 1, yf - 1, PAL, C.w, .6); t.teinte(xf, yf - 2, PAL, C.w, .5); }
      else if (s < .1) { t.teinte(xf - 2, yf - 1, PAL, C.v8, .5); t.teinte(xf + 2, yf - 1, PAL, C.v8, .5); t.teinte(xf - 3, yf, PAL, C.v8, .3); t.teinte(xf + 3, yf, PAL, C.v8, .3); }
      if (FLAQUE[yf * W + clamp(xf, 0, W - 1)] && s < .35) {
        const r = 1 + s * 14, k = .55 * (1 - s / .35);
        for (let a = 0; a < 16; a++) {
          const an = a / 16 * Math.PI * 2;
          t.teinte(Math.round(xf + Math.cos(an) * r), Math.round(yf + Math.sin(an) * r * .35), PAL, C.v7, k);
        }
      }
    }
    void x0;
  }
}

// Gouttes qui pendent au lambrequin, grossissent et tombent sur le quai de la
// gare.
function gouttieres(t, temps) {
  for (let x = MQ.x0 + 3; x < MQ.x1; x += 8) {
    if (hacher(x, 0, 211) < .3) continue;
    const per = 1.2 + hacher(x, 1, 211) * 1.6, ph = hacher(x, 2, 211) * per;
    const u = (temps + ph) % per;
    const yL = MQ.y1 + 9;
    if (u < per * .6) {
      const g = u / (per * .6);
      t.teinte(x, yL, PAL, C.g5, .5 + g * .4);
      if (g > .5) t.teinte(x, yL + 1, PAL, C.g5, .7);
    } else {
      const s = u - per * .6, y = yL + 2 + s * s * 900;
      if (y < 222) { t.teinte(x, Math.round(y), PAL, C.g5, .8); t.teinte(x, Math.round(y) - 1, PAL, C.g4, .5); t.teinte(x, Math.round(y) - 2, PAL, C.g4, .25); }
      else if (y < 240) { t.teinte(x - 1, 221, PAL, C.w, .5); t.teinte(x + 1, 221, PAL, C.w, .5); }
    }
  }
}

// Panaches : fumée grise de l'autorail, vapeur blanche d'une bouche d'égout.
function panache(t, temps, sx, sy, n, vitesse, montee, vent, rmax, cible, kmax, graine) {
  for (let i = 0; i < n; i++) {
    const q = (temps * vitesse + i / n) % 1;
    const x = sx + vent * q * montee + Math.sin(temps * .9 + i * 1.7) * 3 * q + (hacher(i, 0, graine) - .5) * 6 * q;
    const y = sy - q * montee;
    const r = 1.5 + q * rmax;
    const k = kmax * (q < .1 ? q / .1 : 1 - (q - .1) / .9);
    const r2 = r * r;
    for (let yy = Math.floor(y - r); yy <= y + r; yy++) for (let xx = Math.floor(x - r); xx <= x + r; xx++) {
      const d = ((xx - x) * (xx - x) + (yy - y) * (yy - y)) / r2;
      if (d >= 1) continue;
      const kk = k * (1 - d) * (.7 + .6 * hacher(xx >> 1, yy >> 1, graine + i));
      if (kk > .05) t.teinte(xx, yy, PAL, cible, kk);
    }
  }
}

// L'horloge tourne (une minute de jeu par seconde, l'aiguille des heures suit).
function aiguilles(t, temps) {
  const min = (temps / 60) % 1, heu = (8 / 12 + temps / 720) % 1;
  const L = (a, l, c) => t.ligne(HORLOGE.x, HORLOGE.y, Math.round(HORLOGE.x + Math.sin(a) * l), Math.round(HORLOGE.y - Math.cos(a) * l), c);
  L(heu * Math.PI * 2, 8, C.f0);
  L(heu * Math.PI * 2 + .06, 7, C.f0);
  L(min * Math.PI * 2, 13, C.f0);
  t.pt(HORLOGE.x, HORLOGE.y, C.x2);
}

// Le réverbère de droite grésille : il clignote par salves, irrégulièrement.
function gresille(temps) {
  const s = Math.floor(temps * 12);
  const salve = hacher(Math.floor(temps * .7), 0, 221) < .4;
  if (!salve) return 1;
  return hacher(s, 1, 222) < .45 ? 0 : hacher(s, 2, 222) < .5 ? .5 : 1;
}

// La brume qui dérive devant les lointains et au ras du quai.
const BR_W = W, BR_Y0 = 120, BR_Y1 = 300;
const BRUME = new Float32Array(BR_W * (BR_Y1 - BR_Y0));
for (let y = BR_Y0; y < BR_Y1; y++) for (let x = 0; x < BR_W; x++) {
  // bruit qui se raccorde d'un bout à l'autre
  const s = x / BR_W;
  const a = fbm(x * .006, y * .03, 3, 231), b = fbm((x + BR_W) * .006, y * .03, 3, 231);
  const n = a * (1 - s) + b * s;
  BRUME[(y - BR_Y0) * BR_W + x] = Math.max(0, n - .45) * 2.2;
}
function brume(t, off) {
  for (let y = BR_Y0; y < BR_Y1; y += 1) {
    const prof = y < 230 ? lisse(BR_Y0, 200, y) * .55 : lisse(BR_Y1, 250, y) * .5;
    if (prof < .04) continue;
    const ligne = (y - BR_Y0) * BR_W, o = off % BR_W, seuil = .07 / prof;
    for (let x = 0; x < W; x++) {
      const v = BRUME[ligne + (x + o < BR_W ? x + o : x + o - BR_W)];
      if (v > seuil) t.teinte(x, y, PAL, C.v7, v * prof);
    }
  }
}

// Les deux feux rouges du passage à niveau clignotent en alternance ; chacun
// allumé fait sa lueur et sa traînée dans les flaques.
function feuxPN(t, temps) {
  const phase = Math.floor(temps * 1.4) & 1;
  FEUX_PN.forEach(([fx, fy], i) => {
    if ((i & 1) !== phase) return;
    balayerDisque(fx, fy, 3, (y, a, b) => { for (let x = a; x <= b; x++) t.pt(x, y, Math.hypot(x - fx + 1, y - fy + 1) < 1.6 ? C2.x4 : C2.x3); });
    halo(t, fx, fy, 16, C2.x3, .6, PAL2);
    const L = TRAINEES_PN[i];
    for (let j = 0; j < L.length; j += 3) t.teinte(L[j], L[j + 1], PAL2, C2.x3, L[j + 2]);
  });
}
// L'enseigne de la friterie grésille : par salves, elle s'éteint ou faiblit.
function enseigneFriterie(t, temps) {
  const salve = hacher(Math.floor(temps * .9), 0, 281) < .35;
  if (!salve) return;
  const s = Math.floor(temps * 14);
  const e = hacher(s, 1, 282) < .5 ? C.l1 : hacher(s, 2, 282) < .5 ? C.l2 : 0;
  if (!e) return;
  for (const i of ENSEIGNE) t.px[i] = e;
}

// Un pigeon voyageur sur le lambrequin, qui picore et se retourne.
function pigeon(t, temps) {
  const x = 772, y = MQ.y1 + 1;
  const sens = Math.floor(temps / 3.1) % 2 ? -1 : 1;
  const pique = (temps % 1.3) < .2;
  const P = [[0, 0], [1, 0], [2, 0], [3, 0], [-1, -1], [0, -1], [1, -1], [2, -1], [3, -1], [0, -2], [1, -2], [2, -2], [-2, -1]];
  for (const [i, j] of P) t.pt(x + i * sens, y + j, C.a3);
  t.pt(x + 1 * sens, y - 2, C.a4);
  const hx = x + 4 * sens, hy = pique ? y - 1 : y - 3;
  t.pt(hx, hy, C.a4); t.pt(hx, hy + 1, C.f4); t.pt(hx + sens, hy, C.y3);
  t.pt(x + 1, y + 1, C.x2); t.pt(x + 2, y + 1, C.x2);
}

export function creer() {
  if (!FOND) peindreFond();
  const t = new Toile(W, H);
  // La brume ne glisse que de 9 px par seconde : le fond embrumé est gardé
  // d'une image à l'autre et refait seulement quand elle a bougé d'un pixel.
  const base = new Toile(W, H);
  let offBase = -1;
  const LAMPE = [];          // pixels allumés de la lanterne qui grésille
  { const R = REVERBERES[1];
    for (let y = R.y + 5; y < R.y + 16; y++) for (let x = R.x - 5; x <= R.x + 5; x++) {
      const c = FOND.lire(x, y);
      if (c === C.l5 || c === C.l4) LAMPE.push(y * W + x);
    } }
  function image(temps) {
    const off = Math.floor(temps * 9);
    if (off !== offBase) { base.copier(FOND); brume(base, off); offBase = off; }
    t.copier(base);
    // la lueur du réverbère qui grésille
    const g = gresille(temps), R = REVERBERES[1];
    if (g < 1) {
      for (const i of LAMPE) t.px[i] = g === 0 ? C.l1 : C.l2;
    } else {
      halo(t, R.x, R.y + 10, 26, C.l4, .35);
    }
    halo(t, REVERBERES[0].x, REVERBERES[0].y + 10, 26, C.l4, .35);
    // phare du train : un cône de lumière dans la pluie
    for (let y = 196; y < 224; y++) for (let x = 352; x < 470; x++) {
      const dx = x - 340, dy = Math.abs(y - 208);
      if (dy < dx * .14 + 1) t.teinte(x, y, PAL, C.l4, .35 * (1 - dx / 130) * (1 - dy / (dx * .14 + 2)));
    }
    panache(t, temps, CHEMINEE.x, CHEMINEE.y - 2, 9, .2, 110, .5, 14, C.v7, .8, 241);
    panache(t, temps, 828, 474, 7, .3, 70, .3, 10, C.v8, .45, 251);
    aiguilles(t, temps);
    pigeon(t, temps);
    // la partie neuve : feux du passage à niveau, enseigne de la friterie,
    // fumées du poêle du poste et de la friterie
    feuxPN(t, temps);
    enseigneFriterie(t, temps);
    panache(t, temps, POELE.x, POELE.y - 4, 6, .17, 60, .6, 9, C.v7, .5, 261);
    panache(t, temps, CHEMINEE_FR.x, CHEMINEE_FR.y - 2, 8, .24, 80, .7, 11, C.v7, .6, 271);
    gouttieres(t, temps);
    pluie(t, temps);
    return t;
  }
  return { image };
}
