// ---------------------------------------------------------------------------
// STADE DU HAINAUT — arène du Gardien du VAFC. Chapitre 2, salle 4.
// Pixel art HD, même moteur que les terrains du versus.
//
// LA LUMIÈRE, déclarée d'abord : il fait nuit et il pleut (la Grande Drache).
// Quatre rampes de projecteurs sous le bord du toit, blanc froid, tapent vers
// la pelouse : leurs faisceaux se voient dans la pluie, la pelouse mouillée
// les renvoie en reflets. Le haut de la tribune est dans l'ombre du toit, le
// bas est en plein feu. Les fumigènes ajoutent un rouge vivant dans la foule.
//
// LES MATIÈRES : acier du toit et des rampes, béton de la tribune, sièges en
// plastique rouges et blancs, foule en pixels (maillots, écharpes, bonnets),
// toile des banderoles, panneaux publicitaires, gazon tondu en bandes et
// gorgé d'eau, peinture blanche des lignes.
//
// CE QUI BOUGE : la foule qui saute et lève les écharpes par vagues, les
// drapeaux qui claquent, les fumigènes et leur fumée qui dérive, la pluie
// (plus vive dans les faisceaux), les flashs, le tableau d'affichage, le
// bandeau à LED qui défile.
// ---------------------------------------------------------------------------
import { Toile, Palette, fbm, bruit, hacher, lisse, balayerDisque, balayerEllipse, balayerPoly, glyphes3x5 } from '../../render/pixelart.js';

const W = 960, H = 600;
const SOL = 288;

const PAL = new Palette({
  n0: '#04050a', n1: '#0a0c14', n2: '#12151f',
  // Ciel de nuit, nuages éclairés par en dessous
  k1: '#0c1020', k2: '#141a30', k3: '#1e2842', k4: '#2c3a58', k5: '#44587a',
  // Acier, béton
  m0: '#16181e', m1: '#22252e', m2: '#30343f', m3: '#424754', m4: '#5a606e', m5: '#7a8090', m6: '#a0a6b4', m7: '#cdd2dc',
  // Rouge VA et blanc
  r0: '#260408', r1: '#4e0a10', r2: '#7e121a', r3: '#b41c26', r4: '#e03238', r5: '#ff6a5a',
  w0: '#5a5c66', w1: '#8e9098', w2: '#c4c6cc', w3: '#eceef2', w4: '#ffffff',
  // Gazon mouillé
  g0: '#041208', g1: '#08200e', g2: '#0e2e14', g3: '#143c1a', g4: '#1c4c20', g5: '#265e28', g6: '#347232', g7: '#4c8a42', g8: '#74a85c',
  // Lumière des projecteurs
  l1: '#dfe8ff', l2: '#ffffff', l3: '#a8c0e8',
  // Peaux
  p0: '#5a3420', p1: '#8a5634', p2: '#c08860', p3: '#e8b890',
  // LED ambre, jaune, flamme
  a0: '#2a1004', a1: '#7a3a06', a2: '#ff9a1e', a3: '#ffd060', y1: '#c8a020', y2: '#f4d84a',
  // Fumée des fumigènes
  f1: '#4a2a30', f2: '#7a4448', f3: '#a8706a', f4: '#d0a098',
  // Bleu nuit des ombres
  u1: '#1a2240', u2: '#2a3660'
});
const C = PAL.c;
const CIEL = PAL.sous(['n0', 'n1', 'k1', 'k2', 'k3', 'k4', 'k5']);
const ACIER = PAL.sous(['n0', 'n1', 'm0', 'm1', 'm2', 'm3', 'm4', 'm5', 'm6', 'm7']);
const ROUGE = PAL.sous(['n0', 'r0', 'r1', 'r2', 'r3', 'r4', 'r5']);
const BLANC = PAL.sous(['m2', 'w0', 'w1', 'w2', 'w3', 'w4']);
const GAZON = PAL.sous(['g0', 'g1', 'g2', 'g3', 'g4', 'g5', 'g6', 'g7', 'g8']);

// ---------------------------------------------------------------------------
// La lumière
// ---------------------------------------------------------------------------
const RAMPES = [{ x: 120, y: 20 }, { x: 330, y: 20 }, { x: 630, y: 20 }, { x: 840, y: 20 }];
const TOIT = 30;                 // bas du toit
const T_HAUT = { y0: 31, y1: 141 };   // tribune haute
const BALCON = { y0: 141, y1: 159 };
const T_BAS = { y0: 159, y1: 236 };   // tribune basse
const MURET = { y0: 236, y1: 258 };
const PANNEAUX = { y0: 259, y1: SOL - 1 };
const TUNNEL = { x0: 866, x1: 950, y0: 168 };
// Lumière reçue par la tribune : faible sous le toit, forte en bas.
function lumTribune(x, y) {
  let l = .14 + lisse(36, 236, y) * .62;
  for (const R of RAMPES) l += .14 * Math.exp(-((x - R.x) ** 2) / (2 * 90 * 90)) * lisse(40, 200, y);
  return l;
}
function lumPelouse(x, y) {
  let l = .6 - (y - SOL) / 800;
  // les rampes font des taches de lumière sur la pelouse, et des reflets mouillés
  for (const R of RAMPES) {
    const dx = (x - (R.x * .7 + 480 * .3)) / 160, dy = (y - 400) / 120;
    l += .3 * Math.exp(-(dx * dx + dy * dy) / 2);
  }
  const v = Math.abs(x - 480) / 480;
  return l - v * v * .3;
}
// Faisceau des projecteurs : un cône qui part de la rampe vers la pelouse.
function faisceau(x, y) {
  let k = 0;
  for (const R of RAMPES) {
    if (y <= R.y + 4) continue;
    const cx = R.x + (480 - R.x) * .35 * ((y - R.y) / 500);
    const larg = 10 + (y - R.y) * .45;
    const d = Math.abs(x - cx) / larg;
    if (d < 1) k += (1 - d * d) * .5 * Math.exp(-(y - R.y) / 600);
  }
  return Math.min(1, k);
}

// ---------------------------------------------------------------------------
// Outils
// ---------------------------------------------------------------------------
function zone(t, x0, y0, x1, y1, f) {
  x0 = Math.max(0, x0 | 0); y0 = Math.max(0, y0 | 0); x1 = Math.min(W - 1, x1 | 0); y1 = Math.min(H - 1, y1 | 0);
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const c = f(x, y, t.px[y * W + x]);
    if (c) t.px[y * W + x] = c;
  }
}
function texte(t, s, x, y, e, c, ombre) {
  if (ombre) glyphes3x5(s, (gx, gy) => { for (let j = 0; j < e; j++) for (let i = 0; i < e; i++) t.pt(x + gx * e + i + 1, y + gy * e + j + 1, ombre); });
  glyphes3x5(s, (gx, gy) => { for (let j = 0; j < e; j++) for (let i = 0; i < e; i++) t.pt(x + gx * e + i, y + gy * e + j, typeof c === 'function' ? c(gx, gy, i, j) : c); });
}
const largeur = (s, e = 1) => glyphes3x5(s, () => {}) * e;
const rgb = hex => { const n = parseInt(hex.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const sous = (hex, k) => { const [r, g, b] = rgb(hex); return PAL.proche(r * k, g * k, b * k); };

// ---------------------------------------------------------------------------
// Ciel, toit, rampes, tableau d'affichage
// ---------------------------------------------------------------------------
function ciel(t) {
  // Un ruban de ciel au-dessus du toit : nuages bas, éclairés par le stade.
  zone(t, 0, 0, W - 1, 12, (x, y) => {
    const n = fbm(x * .012, y * .08, 4, 3);
    const v = 16 + n * 40 + (12 - y) * .5;
    return CIEL.tramer(v * .7, v * .8, v * 1.25, x, y, 1.6);
  });
}
function toit(t) {
  // Dessous du toit : poutres en treillis, tôles
  zone(t, 0, 8, W - 1, TOIT, (x, y) => {
    const tole = (x % 24) < 1 ? 20 : 34 + (y - 8) * .9;
    const v = tole + fbm(x * .05, y * .3, 2, 4) * 10;
    return ACIER.tramer(v * .9, v * .95, v * 1.1, x, y, 2);
  });
  // treillis : diagonales
  for (let x = -20; x < W + 20; x += 40) {
    t.ligne(x, 12, x + 20, 22, C.m3); t.ligne(x + 20, 22, x + 40, 12, C.m3);
    t.ligne(x, 13, x + 20, 23, C.n1);
  }
  t.hl(0, W - 1, 11, C.m4); t.hl(0, W - 1, 12, C.m1); t.hl(0, W - 1, 22, C.m4); t.hl(0, W - 1, 23, C.n1);
  // bandeau de rive du toit, rouge, avec le nom du stade en blanc
  zone(t, 0, 24, W - 1, TOIT, (x, y) => y === 24 ? C.r4 : y === TOIT ? C.n0 : y === TOIT - 1 ? C.r1 : ROUGE.tramer(180 - (y - 24) * 10, 28, 36, x, y, 2));
  for (const [s, xc] of [['STADE DU HAINAUT', 480], ['ALLEZ VA', 196], ['ALLEZ VA', 764]]) texte(t, s, xc - (largeur(s) >> 1), 25, 1, C.w4);
  // ombre du toit sur le haut de la tribune
}
function rampe(t, R) {
  // caisson et projecteurs (3 × 6)
  zone(t, R.x - 40, R.y - 12, R.x + 40, R.y + 6, (x, y) => {
    const b = Math.min(x - (R.x - 40), R.x + 40 - x, y - (R.y - 12), R.y + 6 - y);
    return b === 0 ? C.n0 : b === 1 ? C.m4 : C.m1;
  });
  for (let j = 0; j < 3; j++) for (let i = 0; i < 7; i++) {
    const x = R.x - 33 + i * 11, y = R.y - 8 + j * 5;
    t.hl(x - 3, x + 3, y - 2, C.m0); t.hl(x - 3, x + 3, y + 2, C.m0);
    t.hl(x - 2, x + 2, y - 1, C.l1); t.hl(x - 3, x + 3, y, C.l2); t.hl(x - 2, x + 2, y + 1, C.l3);
  }
}
function haloRampe(t, R) {
  for (let y = 0; y < 90; y++) for (let x = R.x - 120; x <= R.x + 120; x++) {
    const d = Math.hypot((x - R.x) / 1.4, (y - R.y) * 1.2);
    t.teinte(x, y, PAL, C.l1, .7 * Math.exp(-d * d / (2 * 34 * 34)));
  }
}
const TABLEAU = { x0: 396, x1: 564, y0: 31, y1: 63 };
function tableau(t) {
  const T = TABLEAU;
  // suspentes
  for (const x of [T.x0 + 20, T.x1 - 20]) t.vl(x, TOIT, T.y0, C.m3);
  zone(t, T.x0, T.y0, T.x1, T.y1, (x, y) => {
    const b = Math.min(x - T.x0, T.x1 - x, y - T.y0, T.y1 - y);
    if (b === 0) return C.n0;
    if (b < 3) return b === 1 ? C.m5 : C.m2;
    // grille de LED éteintes
    return ((x + y) & 1) && (x & 1) ? C.a0 : C.n0;
  });
}

// ---------------------------------------------------------------------------
// Les tribunes et la foule
// ---------------------------------------------------------------------------
const MAILLOTS = ['#c81e2a', '#c81e2a', '#e8e6e0', '#c81e2a', '#2a2c36', '#e8e6e0', 'raye', '#1e2a4a', '#c81e2a', '#5a2a2a'];
const PEAUX = ['#e8b890', '#c08860', '#8a5634', '#e8b890', '#f0c8a0'];
const CHEVEUX = ['#14100c', '#3a2414', '#6a4422', '#c8a060', '#14100c', '#8a8a90'];
let FOULE = [];
function marches(t, Z) {
  // gradins de béton, sièges rouges et blancs qui dessinent des bandes
  zone(t, 0, Z.y0, W - 1, Z.y1 - 1, (x, y) => {
    const r = (y - Z.y0) % 11, rang = Math.floor((y - Z.y0) / 11);
    const l = lumTribune(x, y);
    if (r >= 9) { const v = (r === 9 ? 90 : 40) * l; return ACIER.tramer(v, v, v * 1.05, x, y, 2); }
    const s = (x + rang * 4) % 8;
    if (s === 7) return C.n0;
    const blancs = Math.floor(x / 64) % 3 === 1;
    const [cr, cg, cb] = blancs ? [210, 210, 214] : [190, 30, 40];
    const k = l * (r < 2 ? 1.1 : r > 6 ? .5 : .8);
    return (blancs ? BLANC : ROUGE).tramer(cr * k, cg * k, cb * k, x, y, 2);
  });
}
// Un supporter de face (7 × 9), posé en (x, y) = coin haut gauche.
function supporter(t, p, dy = 0, bras = false) {
  const { x } = p, y = p.y + dy, L = p.l;
  const peau = sous(p.peau, L), peauS = sous(p.peau, L * .7), che = sous(p.che, L);
  const m = p.maillot === 'raye' ? null : sous(p.maillot, L), mS = p.maillot === 'raye' ? null : sous(p.maillot, L * .7);
  const rouge = sous('#c81e2a', L), blanc = sous('#e8e6e0', L);
  // tête
  if (p.bonnet) {
    t.hl(x + 2, x + 4, y, blanc); t.hl(x + 1, x + 5, y + 1, rouge); t.hl(x + 1, x + 5, y + 2, blanc);
  } else { t.hl(x + 2, x + 4, y + 1, che); t.hl(x + 1, x + 5, y + 2, che); }
  t.hl(x + 1, x + 5, y + 3, peau); t.pt(x + 2, y + 3, C.n0); t.pt(x + 4, y + 3, C.n0);
  t.hl(x + 2, x + 4, y + 4, peau); t.pt(x + 3, y + 4, peauS);
  // buste
  for (let j = 5; j < 9; j++) for (let i = 0; i < 7; i++) {
    let c = p.maillot === 'raye' ? (((i + 1) >> 1) & 1 ? blanc : rouge) : (i === 0 || i === 6 ? mS : m);
    if (p.echarpe && j === 5) c = (i & 1) ? blanc : rouge;
    t.pt(x + i, y + j, c);
  }
  if (bras) {
    // bras levés, écharpe tendue au-dessus de la tête
    t.vl(x - 1, y - 3, y + 6, peauS); t.vl(x + 7, y - 3, y + 6, peauS);
    for (let i = -1; i <= 7; i++) { t.pt(x + i, y - 5, ((x + i) >> 1) & 1 ? blanc : rouge); t.pt(x + i, y - 4, ((x + i) >> 1) & 1 ? sous('#e8e6e0', L * .8) : sous('#c81e2a', L * .7)); }
  }
}
function semerFoule(Z, xmax) {
  const gens = [];
  for (let r = 0; r * 11 + 9 < Z.y1 - Z.y0; r++) {
    for (let x = 2 + (r % 2) * 4; x < xmax - 8; x += 8) {
      if (hacher(x, r + Z.y0, 60) < .04) continue;
      const y = Z.y0 + r * 11 - 2 + Math.round(hacher(x, r, 61));
      gens.push({
        x, y, r, l: lumTribune(x, y) * (.85 + hacher(x, r, 62) * .3),
        maillot: MAILLOTS[(hacher(x, r, 63) * MAILLOTS.length) | 0],
        peau: PEAUX[(hacher(x, r, 64) * PEAUX.length) | 0],
        che: CHEVEUX[(hacher(x, r, 65) * CHEVEUX.length) | 0],
        bonnet: hacher(x, r, 66) < .22, echarpe: hacher(x, r, 67) < .5,
        ph: hacher(x, r, 68) * 6.28
      });
    }
  }
  return gens;
}
// Balcon de la tribune haute : banderoles peintes à la main.
function balcon(t) {
  const B = BALCON;
  zone(t, 0, B.y0, W - 1, B.y1, (x, y) => {
    const l = lumTribune(x, y);
    if (y === B.y0) return C.m5;
    if (y === B.y1) return C.n0;
    const v = (60 + fbm(x * .1, y * .3, 2, 70) * 30) * l;
    return ACIER.tramer(v, v, v * 1.05, x, y, 2);
  });
  const bande = (x0, x1, fond, encre, s, e) => {
    zone(t, x0, B.y0 + 2, x1, B.y1 - 2, (x, y) => {
      const pli = Math.sin((x - x0) * .21) * .12 + (y - B.y0) * .01;
      const [r, g, b] = rgb(fond), k = (1 + pli) * lumTribune(x, y) * 1.1;
      if (y === B.y1 - 2) return C.n0;
      return PAL.tramer(r * k, g * k, b * k, x, y, 2);
    });
    const ls = largeur(s, e);
    texte(t, s, ((x0 + x1) >> 1) - (ls >> 1), B.y0 + ((B.y1 - B.y0 - 5 * e) >> 1) + 1, e, PAL.proche(...rgb(encre)));
    // ficelles
    for (const x of [x0 + 2, x1 - 2]) { t.pt(x, B.y0 + 1, C.w2); t.pt(x, B.y0 + 2, C.w1); }
  };
  bande(10, 200, '#e8e6e0', '#b41c26', 'ROUGE ET BLANC', 2);
  bande(214, 386, '#b41c26', '#ffffff', "ICHI CH'EST L'NORD", 2);
  bande(400, 560, '#ffffff', '#b41c26', 'ALLEZ VA', 3);
  bande(574, 760, '#141418', '#f4d84a', 'LA DRACHE ON S EN FOUT', 1);
  bande(774, 852, '#b41c26', '#ffffff', 'GARDIEN', 2);
}
function muret(t) {
  const M = MURET;
  zone(t, 0, M.y0, W - 1, M.y1, (x, y) => {
    const l = lumTribune(x, y) * 1.05;
    if (y === M.y0) return C.m6;
    if (y === M.y0 + 1) return C.m4;
    // béton taché, joints de coffrage
    let v = 92 + (fbm(x * .04, y * .1, 3, 71) - .5) * 40;
    if (x % 96 === 0) v -= 40;
    if (y > M.y1 - 4) v -= 30;
    v += (bruit(x * .5, y * .5, 72) - .5) * 10;
    // coulures de pluie
    if (fbm(x * .3, y * .01, 2, 73) > .66) v -= 22;
    return ACIER.tramer(v * l, v * l, v * l * 1.06, x, y, 2);
  });
  // grille de sécurité au-dessus du muret
  for (let x = 0; x < W; x += 3) t.vl(x, M.y0 - 12, M.y0 - 1, x % 30 === 0 ? C.m4 : C.m2);
  t.hl(0, W - 1, M.y0 - 13, C.m5); t.hl(0, W - 1, M.y0 - 12, C.m1);
}
// Panneaux publicitaires au bord de la pelouse.
const PUBS = [
  ['#b41c26', '#ffffff', 'ALLEZ VA'],
  ['#f4d84a', '#141418', "BIERE D'EPEAUTRE"],
  ['#ffffff', '#b41c26', 'FRITERIE MOMO'],
  ['#141418', '#ff9a1e', 'LED'],
  ['#e88a1e', '#141418', 'MAROILLES'],
  ['#ffffff', '#141418', 'FRICADELLE']
];
const LED = { x0: 0, x1: 0, y0: PANNEAUX.y0 + 4, y1: PANNEAUX.y1 - 4 };
function panneaux(t) {
  const P = PANNEAUX, larg = 142;
  let x0 = 4;
  for (let i = 0; x0 < TUNNEL.x0 - 20; i++) {
    const [fond, encre, s] = PUBS[i % PUBS.length];
    const x1 = Math.min(x0 + larg, TUNNEL.x0 - 14);
    zone(t, x0, P.y0, x1, P.y1, (x, y) => {
      const b = Math.min(x - x0, x1 - x, y - P.y0, P.y1 - y);
      if (b === 0) return C.n0;
      if (b < 3) return b === 1 ? C.m5 : C.m2;
      const [r, g, bb] = rgb(fond);
      const k = .82 + (y - P.y0) * -.006 + faisceau(x, y) * .3;
      return PAL.tramer(r * k, g * k, bb * k, x, y, 2.5);
    });
    if (s === 'LED') { LED.x0 = x0 + 3; LED.x1 = x1 - 3; }
    else {
      const e = largeur(s, 2) < x1 - x0 - 10 ? 2 : 1;
      texte(t, s, ((x0 + x1) >> 1) - (largeur(s, e) >> 1), ((P.y0 + P.y1) >> 1) - ((5 * e) >> 1), e, PAL.proche(...rgb(encre)));
    }
    // reflet de la pluie : bande claire oblique sur le panneau
    for (let y = P.y0 + 3; y < P.y1 - 2; y++) for (let k = 0; k < 3; k++) t.teinte(x0 + 20 + (y - P.y0) + k, y, PAL, C.w4, .25);
    // pieds et ombre au sol
    for (const x of [x0 + 10, x1 - 10]) { t.vl(x, P.y1 + 1, SOL + 2, C.n0); t.vl(x + 1, P.y1 + 1, SOL + 2, C.m3); }
    x0 = x1 + 4;
  }
}
function tunnel(t) {
  const T = TUNNEL, cx = (T.x0 + T.x1) / 2, r = (T.x1 - T.x0) / 2, ya = T.y0 + r;
  // intérieur : couloir de béton éclairé au néon, qui fuit vers une porte de lumière
  const fond = { x0: cx - 9, x1: cx + 9, y0: ya - 6, y1: SOL - 22 };
  for (let y = T.y0; y < SOL + 2; y++) for (let x = T.x0; x <= T.x1; x++) {
    const dans = y >= ya || Math.hypot(x - cx, y - ya) <= r;
    if (!dans) continue;
    // profondeur : 0 au bord de l'ouverture, 1 à la porte du fond
    let p;
    if (x >= fond.x0 && x <= fond.x1 && y >= fond.y0 && y <= fond.y1) p = 1;
    else {
      const kx = x < fond.x0 ? (x - T.x0) / (fond.x0 - T.x0) : x > fond.x1 ? (T.x1 - x) / (T.x1 - fond.x1) : 1;
      const ky = y < fond.y0 ? (y < ya ? (r - Math.hypot(x - cx, y - ya)) / (r - 9) : 1) : y > fond.y1 ? (SOL + 2 - y) / (SOL + 2 - fond.y1) : 1;
      p = Math.max(0, Math.min(kx, ky, .98));
    }
    let c;
    if (p >= 1) c = (y - fond.y0) < 3 ? C.l1 : C.l2;
    else {
      const sol = y > fond.y1 && (y - fond.y1) > Math.abs(x - cx) * .3;
      let v = 18 + p * p * 120;
      if (((p * 6) % 1) < .1) v *= .5;                 // cadres du couloir
      if (!sol && ((p * 6) % 1) > .5 && ((p * 6) % 1) < .58 && y < ya) v += 70;   // néons au plafond
      c = sol ? PAL.tramer(v * .55, v * .6, v * .7, x, y, 2) : PAL.tramer(v * .85, v * .9, v, x, y, 2);
    }
    t.px[y * W + x] = c;
  }
  // soufflet du tunnel télescopique : arceaux rouges et blancs autour de l'ouverture
  for (let k = 0; k < 9; k++) {
    const rr = r + 2 + k;
    const c = (k >> 1) & 1 ? C.w3 : C.r3, cs = (k >> 1) & 1 ? C.w1 : C.r1;
    for (let a = 0; a <= Math.PI; a += .01) {
      const x = Math.round(cx + Math.cos(a) * rr), y = Math.round(ya - Math.sin(a) * rr);
      t.pt(x, y, a < Math.PI / 2 ? cs : c);
    }
    for (let y = ya; y < SOL; y++) { t.pt(Math.round(cx - rr), y, c); t.pt(Math.round(cx + rr), y, cs); }
  }
  for (let y = ya; y < SOL; y++) { t.pt(Math.round(cx - r - 11), y, C.n0); t.pt(Math.round(cx + r + 11), y, C.n0); }
  for (let a = 0; a <= Math.PI; a += .008) t.pt(Math.round(cx + Math.cos(a) * (r + 11)), Math.round(ya - Math.sin(a) * (r + 11)), C.n0);
  // enseigne lumineuse
  const s = 'VESTIAIRES', ls = largeur(s);
  zone(t, cx - ls / 2 - 5, BALCON.y0 + 3, cx + ls / 2 + 4, BALCON.y1 - 3, (x, y) => (y === BALCON.y0 + 3 || y === BALCON.y1 - 3 || x === Math.round(cx - ls / 2 - 5) || x === Math.round(cx + ls / 2 + 4)) ? C.m5 : C.u1);
  texte(t, s, Math.round(cx - ls / 2), BALCON.y0 + 7, 1, C.l1);
  balayerPoly([[cx - 3, BALCON.y1 + 1], [cx + 4, BALCON.y1 + 1], [cx + .5, BALCON.y1 + 5]], (y, a, b) => t.hl(a, b, y, C.l1));
}

// ---------------------------------------------------------------------------
// La pelouse
// ---------------------------------------------------------------------------
const VY = -520, BU = 17.2, AV = 52000;
const CERCLE = { z: 0, r: 4.2 };
function pelouse(t) {
  CERCLE.z = AV / (432 - VY);
  for (let y = SOL; y < H; y++) {
    const d = y - VY, z = AV / d, pu = d / BU, pz = d * d / AV;
    for (let x = 0; x < W; x++) {
      const u = (x - 480) * BU / d;
      const l = lumPelouse(x, y);
      const bande = Math.floor(u / 2.2 + 100) & 1;
      // brins : bruit fin, vertical
      const brin = (hacher(x, y >> 1, 80) - .5) * 18 + (bruit(x * .5, y * .15, 81) - .5) * 14;
      const n = fbm(u * .6, z * .6, 3, 82);
      let v = 78 + (bande ? 16 : 0) + brin + (n - .5) * 22;
      // zones boueuses (devant le but, au milieu)
      const boue = lisse(.62, .78, fbm(u * .25 + 7, z * .5, 3, 83));
      let r = v * .5, g = v * .98, b = v * .52;
      r += boue * 20; g -= boue * 22; b -= boue * 4;
      // reflet mouillé : la lumière froide glisse sur l'eau
      const refl = lisse(.55, .8, fbm(u * .4, z * 1.4, 3, 84)) * .35;
      const [rr, gg, bb] = [r * l + refl * 40, g * l + refl * 50, b * l + refl * 70];
      let c = GAZON.tramer(rr, gg, bb, x, y, 2.2);
      if (refl > .2 && hacher(x, y, 85) < .05) c = C.u2;
      // lignes : ligne de touche, médiane, rond central, point central
      const ep = 1.3 / pu, epz = 1.1 / pz;
      const zt = AV / (SOL + 12 - VY);
      const dz = (z - CERCLE.z), dc = Math.hypot(u, dz);
      const ligne = Math.abs(z - zt) < epz || Math.abs(u) < ep * 1.2 || Math.abs(dc - CERCLE.r) < Math.max(ep, epz) * 1.1 || dc < .35;
      if (ligne) {
        const k = .7 * l + .2;
        c = BLANC.tramer(200 * k, 206 * k, 210 * k, x, y, 2);
        if (hacher(x, y, 86) < .12) c = C.w1;   // peinture délavée
      }
      t.px[y * W + x] = c;
    }
  }
  // ombre au pied des panneaux
  for (let y = SOL; y < SOL + 8; y++) for (let x = 0; x < TUNNEL.x0 - 14; x++) t.teinte(x, y, PAL, C.n0, .5 - (y - SOL) * .06);
  // drapeau de coin, à gauche
  for (let y = SOL - 30; y < SOL + 6; y++) t.pt(36, y, ((y >> 2) & 1) ? C.r3 : C.w3);
}

// ---------------------------------------------------------------------------
// Fond fixe
// ---------------------------------------------------------------------------
let FOND = null, FOULE_H = [], FOULE_B = [], MASQUE_FAISCEAU = null;
const DRAPEAUX = [[150, 52, 'va'], [292, 74, 'rb'], [598, 63, 'rb'], [726, 52, 'va'], [212, 172, 'rb'], [470, 182, 'va'], [690, 172, 'rb']];
const FUMIS = [[108, 120], [372, 108], [818, 118], [262, 218], [604, 214]];
function peindreFond() {
  const t = new Toile(W, H);
  ciel(t);
  marches(t, T_HAUT);
  marches(t, T_BAS);
  FOULE_H = semerFoule(T_HAUT, W);
  FOULE_B = semerFoule(T_BAS, TUNNEL.x0 - 14);
  for (const p of FOULE_H) supporter(t, p);
  for (const p of FOULE_B) supporter(t, p);
  // ombre du toit sur les premiers rangs
  for (let y = TOIT; y < TOIT + 30; y++) for (let x = 0; x < W; x++) t.teinte(x, y, PAL, C.n0, .55 * (1 - (y - TOIT) / 30));
  toit(t);
  balcon(t);
  muret(t);
  tunnel(t);
  panneaux(t);
  pelouse(t);
  tableau(t);
  for (const R of RAMPES) haloRampe(t, R);
  for (const R of RAMPES) rampe(t, R);
  // faisceaux dans la pluie : voile froid
  MASQUE_FAISCEAU = new Float32Array(W * H);
  for (let y = 24; y < H; y++) for (let x = 0; x < W; x++) {
    const k = faisceau(x, y);
    MASQUE_FAISCEAU[y * W + x] = k;
    if (k > .05 && y < SOL) t.teinte(x, y, PAL, C.l3, k * .22);
  }
  FOND = t;
}

// ---------------------------------------------------------------------------
// Ce qui bouge
// ---------------------------------------------------------------------------
function drapeau(t, x, y, type, temps, ph) {
  // hampe
  t.vl(x, y, y + 34, C.m6); t.vl(x + 1, y, y + 34, C.m3);
  const L = 34, Ht = 20;
  for (let i = 0; i < L; i++) {
    const k = i / L;
    const off = Math.round(Math.sin(temps * 7 + ph - i * .28) * 3 * k);
    const ombre = Math.cos(temps * 7 + ph - i * .28) * k;
    for (let j = 0; j < Ht - Math.round(k * 2); j++) {
      let blanc = type === 'rb' ? j >= Ht / 2 : (i > 8 && i < 26 && j > 4 && j < 15) ? false : true;
      let c = blanc ? (ombre > .3 ? C.w1 : C.w3) : (ombre > .3 ? C.r2 : C.r3);
      if (type === 'va' && !blanc) c = ombre > .3 ? C.r2 : C.r4;
      t.pt(x + 2 + i, y + j + off, c);
    }
  }
  if (type === 'va') texte(t, 'VA', x + 12, Math.round(y + 7 + Math.sin(temps * 7 + ph - 5) * 2 * .45), 2, C.w4);
}
function bandeauLED(t, temps) {
  const s = '  ALLEZ VA !  ICHI CH\'EST L\'NORD  ', e = 1;
  const larg = (largeur(s) + 4) * 2;
  t.rect(LED.x0, LED.y0, LED.x1 - LED.x0, LED.y1 - LED.y0, C.n0);
  const dec = Math.floor(temps * 30) % larg;
  for (let rep = -1; rep < 3; rep++) {
    const x0 = LED.x0 + rep * larg - dec;
    glyphes3x5(s, (gx, gy) => {
      const x = x0 + gx * 2, y = LED.y0 + 3 + gy * 2;
      if (x < LED.x0 || x + 1 >= LED.x1) return;
      const c = Math.floor(temps * 2) & 1 ? C.a2 : C.a3;
      t.pt(x, y, c); t.pt(x + 1, y, c); t.pt(x, y + 1, c); t.pt(x + 1, y + 1, C.a1);
    });
  }
}
export function creer() {
  if (!FOND) peindreFond();
  const t = new Toile(W, H);
  const FOULE = [...FOULE_H, ...FOULE_B];

  function image(temps) {
    t.copier(FOND);

    // La foule : une vague de chants qui balaie la tribune, les écharpes se
    // lèvent ; ailleurs ça sautille.
    const vague = ((temps * 140) % (W + 400)) - 200;
    const chant = Math.sin(temps * .9) > -.2;
    for (const p of FOULE) {
      const dv = Math.abs(p.x - vague);
      if (chant && dv < 70) { supporter(t, p, -1 - (Math.sin(temps * 9 + p.ph) > 0 ? 1 : 0), true); continue; }
      if (Math.sin(temps * 5 + p.ph * 3) > .8) supporter(t, p, -1);
    }

    // Drapeaux qui claquent.
    DRAPEAUX.forEach(([x, y, type], i) => drapeau(t, x, y, type, temps, i * 1.7));

    // Fumigènes : une flamme rouge vif, un halo, de la fumée qui dérive.
    FUMIS.forEach(([fx, fy], i) => {
      const fl = .7 + Math.sin(temps * 23 + i) * .15 + hacher(Math.floor(temps * 20), i, 90) * .15;
      for (let y = fy - 26; y <= fy + 22; y++) for (let x = fx - 30; x <= fx + 30; x++) {
        const d = Math.hypot(x - fx, (y - fy) * 1.2);
        if (d < 30) t.teinte(x, y, PAL, d < 12 ? C.r5 : C.r4, fl * .9 * (1 - d / 30));
      }
      // la torche et la main
      t.vl(fx, fy, fy + 6, C.m1); t.pt(fx - 1, fy + 6, C.p2); t.pt(fx + 1, fy + 6, C.p2);
      const hf = 3 + Math.round(hacher(Math.floor(temps * 18), i, 91) * 3);
      for (let j = 0; j < hf; j++) { t.pt(fx, fy - j, j < 2 ? C.w4 : C.y2); if (j < hf - 1) { t.pt(fx - 1, fy - j, C.r5); t.pt(fx + 1, fy - j, C.r4); } }
      // fumée : bouffées qui montent et partent vers la droite avec le vent
      for (let k = 0; k < 9; k++) {
        const age = ((temps * .6 + k / 9 + i * .13) % 1);
        const px = fx + age * 70 + Math.sin(age * 6 + i) * 6, py = fy - 6 - age * 90;
        const rr = 3 + age * 14, a = .75 * (1 - age);
        balayerDisque(Math.round(px), Math.round(py), rr, (y, x0, x1) => {
          if (y < TOIT + 2) return;
          for (let x = x0; x <= x1; x++) {
            const bord = Math.hypot(x - px, y - py) > rr - 2;
            if (bord && ((x + y) & 1)) continue;
            t.teinte(x, y, PAL, age < .25 ? C.r5 : age < .5 ? C.f3 : C.f2, a * (bord ? .6 : 1));
          }
        });
      }
    });

    // Tableau d'affichage.
    const T = TABLEAU;
    const msg = Math.floor(temps / 3.5) % 3;
    const lignes = msg === 0 ? ['VA  1 - 0  INTRUS', "87'"] : msg === 1 ? ['ALLEZ VA !', 'ALLEZ VA !'] : ['PLUIE : 1000 ANS', "87'"];
    lignes.forEach((s, j) => {
      const ls = largeur(s, 2), x0 = ((T.x0 + T.x1) >> 1) - (ls >> 1), y0 = T.y0 + 4 + j * 13;
      const c = msg === 1 ? (Math.floor(temps * 4) & 1 ? C.r5 : C.w4) : j ? C.a3 : C.a2;
      glyphes3x5(s, (gx, gy) => { const x = x0 + gx * 2, y = y0 + gy * 2; t.pt(x, y, c); t.pt(x + 1, y, c); t.pt(x, y + 1, c); t.pt(x + 1, y + 1, C.a1); });
    });

    bandeauLED(t, temps);

    // Flashs d'appareils photo.
    for (let i = 0; i < 4; i++) {
      const n = Math.floor(temps * 5) * 7 + i;
      if (hacher(n, i, 92) > .45) continue;
      const x = Math.floor(hacher(n, 1, 93) * W), y = T_HAUT.y0 + 6 + Math.floor(hacher(n, 2, 93) * (T_BAS.y1 - T_HAUT.y0 - 20));
      t.pt(x, y, C.w4);
      for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) t.pt(x + dx, y + dy, C.l1);
      for (const [dx, dy] of [[-2, 0], [2, 0], [0, -2], [0, 2]]) t.teinte(x + dx, y + dy, PAL, C.l1, .6);
    }

    // La pluie : des traits obliques, plus vifs dans les faisceaux.
    for (let k = 0; k < 420; k++) {
      const v = 520 + hacher(k, 1, 94) * 260;
      const y0 = ((temps * v + hacher(k, 2, 94) * 900) % 660) - 40;
      const x0 = hacher(k, 3, 94) * (W + 80) - (y0 * .18);
      const lg = 5 + (k % 4);
      for (let j = 0; j < lg; j++) {
        const x = Math.round(x0 + (y0 + j) * .18), y = Math.round(y0 + j);
        if (x < 0 || x >= W || y < 0 || y >= H) continue;
        const f = MASQUE_FAISCEAU[y * W + x];
        t.teinte(x, y, PAL, f > .15 ? C.w4 : C.l3, f > .15 ? .5 + f * .4 : y > SOL ? .14 : .22);
      }
    }
    // impacts sur la pelouse
    for (let k = 0; k < 40; k++) {
      const n = Math.floor(temps * 8) + k * 31;
      const x = Math.floor(hacher(n, k, 95) * W), y = SOL + 6 + Math.floor(hacher(n, k, 96) * (H - SOL - 6));
      t.teinte(x - 1, y, PAL, C.l3, .5); t.teinte(x + 1, y, PAL, C.l3, .5); t.teinte(x, y - 1, PAL, C.l3, .35);
    }
    return t;
  }
  return { image };
}
