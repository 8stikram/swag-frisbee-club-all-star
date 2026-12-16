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
// où l'on se bat 248-600. La sortie est à droite : la grille du quai s'ouvre
// sur la rue pavée qui file vers les corons.
// ---------------------------------------------------------------------------
import { Toile, Palette, fbm, bruit, hacher, lisse, balayerDisque, balayerEllipse, balayerPoly, glyphes3x5 } from '../../render/pixelart.js';

const W = 960, H = 600;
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
function halo(t, cx, cy, r, cible, k) {
  for (let y = Math.max(0, cy - r); y < Math.min(H, cy + r); y++) for (let x = cx - r; x <= cx + r; x++) {
    const d = Math.hypot(x - cx, (y - cy) * 1.1) / r;
    if (d < 1) t.teinte(x, y, PAL, cible, k * (1 - d) * (1 - d));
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

// Flaques : on reflète ce qui est au-dessus du bord du quai, écrasé, plus
// sombre et plus bleu ; les lumières y traînent en colonnes.
function peindreFlaques(t) {
  const src = new Uint32Array(t.px);
  for (let y = YB + 18; y < H; y++) for (let x = 0; x < W; x++) {
    const [X, Z] = solXZ(x, y);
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
    t.px[y * W + x] = PAL.tramer(r, g, b, x, y, 2);
    if (!bord) FLAQUE[y * W + x] = 1;
  }
  for (let y = YB + 19; y < H; y++) for (let x = 0; x < W; x++) {
  }
  // Traînées des lumières sur le sol mouillé (plus fortes dans les flaques)
  for (const [lx, ly, rr, f] of LUMIERES) {
    for (let y = YB + 4; y < H; y++) {
      const d = y - YB;
      const larg = rr * (.6 + d / 220);
      for (let x = Math.floor(lx - larg * 2); x <= lx + larg * 2; x++) {
        if (x < 0 || x >= W) continue;
        const ex = Math.abs(x - lx) / (larg + 1);
        let k = f * Math.exp(-ex * ex * 2) * Math.exp(-d / 200) * (FLAQUE[y * W + x] ? .9 : .2);
        k *= .8 + .4 * (hacher(x >> 1, y >> 2, 88) - .5);
        if (k > .06) t.teinte(x, y, PAL, C.l4, k);
      }
    }
  }
}

// ---------------------------------------------------------------------------
// Ce qui se tient au bord du quai : réverbères de fonte, le grand panneau
// émaillé « BIENVENUE IN CH'NORD », un banc, la grille de sortie et son
// panneau, une borne compostage, un chariot à bagages.
// ---------------------------------------------------------------------------
const REVERBERES = [{ x: 86, y: 160 }, { x: 640, y: 160 }];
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

function peindreFond() {
  const t = new Toile(W, H);
  peindreCiel(t);
  // Au loin : terrils et chevalement dans la brume, le beffroi
  terril(t, 92, 176, 150, 92, 70);
  terril(t, 300, 182, 120, 60, 82);
  chevalement(t, 236, 170, 52, C.v3);
  terril(t, 930, 190, 110, 70, 86);
  beffroiLointain(t, 196, 172);
  coronsLointains(t, 870, W, 222);
  // Bandes de brume posées sur les lointains
  for (let y = 120; y < 230; y++) for (let x = 0; x < W; x++) {
    const k = lisse(130, 220, y) * .5 * fbm(x * .008, y * .05, 3, 101);
    if (k > .05) t.teinte(x, y, PAL, C.v7, k);
  }
  peindreGare(t);
  peindreMarquise(t);
  peindreVoie(t);
  peindreTrain(t);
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
  // Flaques de lumière chaude au pied des réverbères
  for (const r of REVERBERES) {
    for (let y = YB + 2; y < YB + 90; y++) for (let x = r.x - 120; x < r.x + 120; x++) {
      const d = Math.hypot((x - r.x) / 120, (y - YB - 14) / 70);
      if (d < 1) t.teinte(x, y, PAL, C.l3, .3 * (1 - d) * (1 - d));
    }
  }
  plaqueEgout(t, 828, 478);
  detritus(t);
  grilleSortie(t);
  // Une lumière qui vient de la rue, derrière la grille
  halo(t, 940, 300, 60, C.l3, .35);
  // Vignette : les coins du quai s'assombrissent
  for (let y = YB; y < H; y++) for (let x = 0; x < W; x++) {
    const k = lisse(.55, 1.05, Math.hypot((x - 480) / 520, (y - 330) / 300)) * .5;
    if (k > .05) t.teinte(x, y, PAL, C.s0, k);
  }
  FOND = t;
}

// ---------------------------------------------------------------------------
// Ce qui bouge
// ---------------------------------------------------------------------------
// La pluie : des gouttes fines en trois profondeurs. Les lointaines meurent
// derrière le quai, les proches s'écrasent sur les dalles en couronne, et
// font des ronds dans les flaques.
const GOUTTES = [];
for (let i = 0; i < 460; i++) {
  const prof = hacher(i, 0, 201);                 // 0 loin, 1 près
  const proche = prof > .35;
  const yFin = proche ? YB + 6 + Math.floor(hacher(i, 1, 201) * (H - YB - 6)) : 40 + Math.floor(hacher(i, 1, 201) * 200);
  GOUTTES.push({
    x: hacher(i, 2, 201) * (W + 60) - 30, v: proche ? 620 + prof * 380 : 380 + prof * 300,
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
const BR_W = 960, BR_Y0 = 120, BR_Y1 = 300;
const BRUME = new Float32Array(BR_W * (BR_Y1 - BR_Y0));
for (let y = BR_Y0; y < BR_Y1; y++) for (let x = 0; x < BR_W; x++) {
  // bruit qui se raccorde d'un bout à l'autre
  const s = x / BR_W;
  const a = fbm(x * .006, y * .03, 3, 231), b = fbm((x + BR_W) * .006, y * .03, 3, 231);
  const n = a * (1 - s) + b * s;
  BRUME[(y - BR_Y0) * BR_W + x] = Math.max(0, n - .45) * 2.2;
}
function brume(t, temps) {
  const off = Math.floor(temps * 9);
  for (let y = BR_Y0; y < BR_Y1; y += 1) {
    const prof = y < 230 ? lisse(BR_Y0, 200, y) * .55 : lisse(BR_Y1, 250, y) * .5;
    if (prof < .04) continue;
    const ligne = (y - BR_Y0) * BR_W;
    for (let x = 0; x < W; x++) {
      const k = BRUME[ligne + ((x + off) % BR_W)] * prof;
      if (k > .07) t.teinte(x, y, PAL, C.v7, k);
    }
  }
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
  function image(temps) {
    t.copier(FOND);
    // la lueur du réverbère qui grésille
    const g = gresille(temps), R = REVERBERES[1];
    if (g < 1) {
      for (let y = R.y + 5; y < R.y + 16; y++) for (let x = R.x - 5; x <= R.x + 5; x++) {
        const c = t.lire(x, y);
        if (c === C.l5 || c === C.l4) t.pt(x, y, g === 0 ? C.l1 : C.l2);
      }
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
    brume(t, temps);
    gouttieres(t, temps);
    pluie(t, temps);
    return t;
  }
  return { image };
}
