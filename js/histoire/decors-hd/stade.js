// ---------------------------------------------------------------------------
// STADE DU HAINAUT — arène du Gardien du VAFC. Chapitre 2, salle 4.
// Pixel art HD, même moteur que les terrains du versus.
// Deux écrans et demi de large (2400 × 600) : on entre par la GAUCHE, côté
// virage, on longe la pelouse et on sort à DROITE par le tunnel des vestiaires.
//
//   x 0–548      le VIRAGE NORD (le kop) : tribune derrière le but, à ciel
//                ouvert, plus raide, bondée, debout. Tifo géant rouge et blanc
//                « ALLEZ » / lion / « VA », barrières anti-écrasement, capo
//                perché sur sa plate-forme avec sa grosse caisse (x 244–292),
//                drapeaux, quatre fumigènes. Au-dessus : le ciel et un terril.
//   x 548–620    le coin : cage d'escalier en béton (panneau SORTIE), le
//                pylône d'éclairage du virage et sa tête de projecteurs.
//   x 620–1440   la tribune latérale qui continue : toit, deux étages de
//                gradins, nouvelles banderoles, trois rampes de projecteurs.
//   x 1440–2400  l'ANCIENNE composition (OX = 1440) : tribune, tableau
//                d'affichage, rond central (x 1920), tunnel des vestiaires.
//   Pelouse    : le but de gauche (cage x 130–215, filet trempé), surface de
//                réparation, point de penalty, arc, drapeau de corner (x 271) ;
//                rail de caméra TV (x 590–880) ; deux bancs de touche couverts
//                en plexi (x 900–1150) ; panneaux pubs sur toute la longueur.
//
// VUE : la partie d'origine garde sa perspective centrée sur le rond central
// (x 1920). Vers la gauche, la projection glisse en douceur (de x 1440 à 880)
// vers une vue SANS point de fuite : les lignes qui reculent penchent toutes
// pareil (0,42 px par px), les bandes de tonte restent régulières.
//
// LA LUMIÈRE, déclarée d'abord : il fait nuit et il pleut (la Grande Drache).
// Sept rampes de projecteurs sous le bord du toit, blanc froid, tapent vers
// la pelouse : leurs faisceaux se voient dans la pluie, la pelouse mouillée
// les renvoie en flaques de lumière. Le pylône du coin éclaire le virage et
// la surface de réparation de gauche d'un grand cône. Le haut de la tribune
// est dans l'ombre du toit, le bas est en plein feu ; le kop, sans toit, est
// éclairé de biais par le pylône. Les fumigènes ajoutent un rouge vivant.
//
// LES MATIÈRES : acier du toit, des rampes et du pylône, béton de la tribune
// et de la cage d'escalier, sièges en plastique rouges et blancs, foule en
// pixels (maillots, écharpes, bonnets), toile des banderoles et du tifo,
// panneaux publicitaires, plexi des bancs de touche, tubes blancs du but et
// filet trempé, gazon tondu en bandes et gorgé d'eau, peinture blanche.
//
// CE QUI BOUGE : la foule qui saute et lève les écharpes par vagues, le kop
// qui saute sur la grosse caisse du capo, les drapeaux qui claquent, la frange
// du tifo, les fumigènes et leur fumée, la pluie (plus vive dans les
// faisceaux), les gouttes qui tombent de la barre transversale, le drapeau de
// corner, la caméra TV qui glisse sur son rail, les flashs, le tableau
// d'affichage, deux bandeaux à LED qui défilent.
// ---------------------------------------------------------------------------
import { Toile, Palette, fbm, bruit, hacher, lisse, balayerDisque, balayerPoly, glyphes3x5 } from '../../render/pixelart.js';

// ---------------------------------------------------------------------------
// Ce dont le jeu se sert (BORNES et OBSTACLES : les PIEDS des persos ;
// SORTIE : le centre du perso, comme dans les chapitres)
// ---------------------------------------------------------------------------
export const LARGEUR = 2400;
export const BORNES = [40, 298, 2360, 588];
export const SORTIE = [2300, 236, 2390, 262];     // le tunnel des vestiaires
export const OBSTACLES = [
  [110, 428, 218, 514],     // le but de gauche (montants et filet)
  [900, 298, 1010, 306],    // banc de touche 1 (son socle déborde sur la pelouse)
  [1040, 298, 1150, 306]    // banc de touche 2
];
export const OX = 1440;               // décalage de l'ancienne composition
export const CENTRE = 1920;           // x du rond central
export const KOP = [0, 548];          // étendue du virage nord
export const CAPO = [262, 198];       // le capo (x 256–268) et sa grosse caisse (x 273–289), au fond ; plate-forme y 214
export const BANCS = [900, 1150];     // les deux bancs de touche

const W = LARGEUR, H = 600;
const SOL = 288;
const KOP_X1 = 548, LAT_X0 = 612;     // fin du kop, début de la tribune latérale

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
// La lumière. Les rampes d'origine sont en x LOCAL (x − OX), comme avant.
// ---------------------------------------------------------------------------
const RAMPES = [{ x: 120, y: 20 }, { x: 330, y: 20 }, { x: 630, y: 20 }, { x: 840, y: 20 }];
// les trois nouvelles rampes (x local), faisceaux un peu vers la gauche
const RAMPES_N = [{ x: 700 - OX, y: 20 }, { x: 980 - OX, y: 20 }, { x: 1240 - OX, y: 20 }];
// les faisceaux neufs, en x plein : origine → cible, force
const FAISCEAUX_N = [
  ...RAMPES_N.map(R => ({ ox: R.x + OX, oy: R.y + 4, tx: R.x + OX - 70, ty: 560, f: .5 })),
  { ox: 580, oy: 22, tx: 230, ty: 470, f: .62 }          // le pylône du virage, vers le but
].map(F => { const L = Math.hypot(F.tx - F.ox, F.ty - F.oy); return { ...F, ax: (F.tx - F.ox) / L, ay: (F.ty - F.oy) / L }; });
const PYLONE = { x: 580, y: 16 };
const TOIT = 30;                 // bas du toit
const T_HAUT = { y0: 31, y1: 141 };   // tribune haute
const BALCON = { y0: 141, y1: 159 };
const T_BAS = { y0: 159, y1: 236 };   // tribune basse
const MURET = { y0: 236, y1: 258 };
const PANNEAUX = { y0: 259, y1: SOL - 1 };
const TUNNEL = { x0: 866 + OX, x1: 950 + OX, y0: 168 };
// Lumière reçue par la tribune (x plein) : faible sous le toit, forte en bas.
function lumTribune(x, y) {
  const xl = x - OX;
  let l = .14 + lisse(36, 236, y) * .62;
  for (const R of RAMPES) l += .14 * Math.exp(-((xl - R.x) ** 2) / (2 * 90 * 90)) * lisse(40, 200, y);
  for (const R of RAMPES_N) l += .14 * Math.exp(-((xl - R.x) ** 2) / (2 * 90 * 90)) * lisse(40, 200, y);
  return l;
}
// Lumière du kop : pas de toit, éclairé de biais par le pylône du coin.
function lumKop(x, y) {
  return .3 + lisse(40, 236, y) * .42 + .22 * Math.exp(-((x - 580) ** 2) / (2 * 220 * 220));
}
// Flaques de lumière neuves sur la pelouse (x local) : pylône, trois rampes.
const FLAQUES_N = [[-1235, 450, .34, 200], [-760, 410, .28, 150], [-470, 420, .28, 150], [-190, 405, .26, 150]];
function lumPelouse(x, y) {
  const xl = x - OX;
  let l = .6 - (y - SOL) / 800;
  // les rampes font des taches de lumière sur la pelouse, et des reflets mouillés
  for (const R of RAMPES) {
    const dx = (xl - (R.x * .7 + 480 * .3)) / 160, dy = (y - 400) / 120;
    l += .3 * Math.exp(-(dx * dx + dy * dy) / 2);
  }
  // les flaques des rampes neuves (celle de x 1225 déborde un peu sur le bord
  // de l'ancienne composition, pour ne pas laisser un trou noir au raccord)
  for (const [px, py, a, sx] of FLAQUES_N) {
    const dx = (xl - px) / sx, dy = (y - py) / 120;
    if (dx < 4) l += a * Math.exp(-(dx * dx + dy * dy) / 2);
  }
  if (xl >= 0) { const v = Math.abs(xl - 480) / 480; return l - v * v * .3; }
  // à gauche : l'ombre entre deux flaques, adoucie
  return l - .3 * (.25 + .75 * Math.exp(-((xl / 170) ** 2)));
}
// Faisceau des projecteurs : un cône qui part de la rampe vers la pelouse.
function faisceau(x, y) {
  const xl = x - OX;
  let k = 0;
  for (const R of RAMPES) {
    if (y <= R.y + 4) continue;
    const cx = R.x + (480 - R.x) * .35 * ((y - R.y) / 500);
    const larg = 10 + (y - R.y) * .45;
    const d = Math.abs(xl - cx) / larg;
    if (d < 1) k += (1 - d * d) * .5 * Math.exp(-(y - R.y) / 600);
  }
  for (const F of FAISCEAUX_N) {
    const vx = x - F.ox, vy = y - F.oy;
    const s = vx * F.ax + vy * F.ay;
    if (s < 4) continue;
    const d = Math.abs(vx * F.ay - vy * F.ax) / (10 + s * .42);
    if (d < 1) k += (1 - d * d) * F.f * Math.exp(-s / 650);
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
const mod = (a, n) => ((a % n) + n) % n;

// ---------------------------------------------------------------------------
// Ciel, toit, rampes, tableau d'affichage
// ---------------------------------------------------------------------------
function ciel(t) {
  // Un ruban de ciel au-dessus du toit : nuages bas, éclairés par le stade.
  zone(t, 0, 0, W - 1, 12, (x, y) => {
    const n = fbm((x - OX) * .012, y * .08, 4, 3);
    const v = 16 + n * 40 + (12 - y) * .5;
    return CIEL.tramer(v * .7, v * .8, v * 1.25, x, y, 1.6);
  });
}
function toit(t) {
  // Dessous du toit : poutres en treillis, tôles
  zone(t, LAT_X0, 8, W - 1, TOIT, (x, y) => {
    const tole = (x % 24) < 1 ? 20 : 34 + (y - 8) * .9;
    const v = tole + fbm((x - OX) * .05, y * .3, 2, 4) * 10;
    return ACIER.tramer(v * .9, v * .95, v * 1.1, x, y, 2);
  });
  // treillis : diagonales
  for (let x = 580; x < W + 20; x += 40) {
    t.ligne(x, 12, x + 20, 22, C.m3); t.ligne(x + 20, 22, x + 40, 12, C.m3);
    t.ligne(x, 13, x + 20, 23, C.n1);
  }
  t.hl(LAT_X0, W - 1, 11, C.m4); t.hl(LAT_X0, W - 1, 12, C.m1); t.hl(LAT_X0, W - 1, 22, C.m4); t.hl(LAT_X0, W - 1, 23, C.n1);
  // bandeau de rive du toit, rouge, avec le nom du stade en blanc
  zone(t, LAT_X0, 24, W - 1, TOIT, (x, y) => y === 24 ? C.r4 : y === TOIT ? C.n0 : y === TOIT - 1 ? C.r1 : ROUGE.tramer(180 - (y - 24) * 10, 28, 36, x, y, 2));
  for (const [s, xc] of [['STADE DU HAINAUT', 480 + OX], ['ALLEZ VA', 196 + OX], ['ALLEZ VA', 764 + OX],
    ['TRIBUNE BILOUTE', 1080], ['VAFC 1913', 760], ['ALLEZ VA', 1340]]) texte(t, s, xc - (largeur(s) >> 1), 25, 1, C.w4);
}
function rampe(t, R) {
  // caisson et projecteurs (3 × 7) ; R en x plein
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
function haloRampe(t, R, k = .7, rayon = 34) {
  for (let y = 0; y < 90; y++) for (let x = R.x - 120; x <= R.x + 120; x++) {
    const d = Math.hypot((x - R.x) / 1.4, (y - R.y) * 1.2);
    t.teinte(x, y, PAL, C.l1, k * Math.exp(-d * d / (2 * rayon * rayon)));
  }
}
const TABLEAU = { x0: 396 + OX, x1: 564 + OX, y0: 31, y1: 63 };
function tableau(t) {
  const T = TABLEAU;
  for (const x of [T.x0 + 20, T.x1 - 20]) t.vl(x, TOIT, T.y0, C.m3);
  zone(t, T.x0, T.y0, T.x1, T.y1, (x, y) => {
    const b = Math.min(x - T.x0, T.x1 - x, y - T.y0, T.y1 - y);
    if (b === 0) return C.n0;
    if (b < 3) return b === 1 ? C.m5 : C.m2;
    return ((x + y) & 1) && (x & 1) ? C.a0 : C.n0;
  });
}

// ---------------------------------------------------------------------------
// Les tribunes et la foule
// ---------------------------------------------------------------------------
const MAILLOTS = ['#c81e2a', '#c81e2a', '#e8e6e0', '#c81e2a', '#2a2c36', '#e8e6e0', 'raye', '#1e2a4a', '#c81e2a', '#5a2a2a'];
const MAILLOTS_KOP = ['#c81e2a', '#c81e2a', '#e8e6e0', 'raye', '#141418', '#c81e2a', '#e8e6e0', 'raye', '#141418', '#c81e2a'];
const PEAUX = ['#e8b890', '#c08860', '#8a5634', '#e8b890', '#f0c8a0'];
const CHEVEUX = ['#14100c', '#3a2414', '#6a4422', '#c8a060', '#14100c', '#8a8a90'];
function marches(t, Z) {
  // gradins de béton, sièges rouges et blancs qui dessinent des bandes
  zone(t, LAT_X0, Z.y0, W - 1, Z.y1 - 1, (x, y) => {
    const r = (y - Z.y0) % 11, rang = Math.floor((y - Z.y0) / 11);
    const l = lumTribune(x, y);
    if (r >= 9) { const v = (r === 9 ? 90 : 40) * l; return ACIER.tramer(v, v, v * 1.05, x, y, 2); }
    const s = (x + rang * 4) % 8;
    if (s === 7) return C.n0;
    const blancs = mod(Math.floor((x - OX) / 64), 3) === 1;
    const [cr, cg, cb] = blancs ? [210, 210, 214] : [190, 30, 40];
    const k = l * (r < 2 ? 1.1 : r > 6 ? .5 : .8);
    return (blancs ? BLANC : ROUGE).tramer(cr * k, cg * k, cb * k, x, y, 2);
  });
}
// Un supporter de face (7 × 9), posé en (x, y) = coin haut gauche.
function supporter(t, p, dy = 0, bras = false) {
  const { x } = p, y = p.y + dy, L = p.l;
  // les couleurs d'un supporter ne changent pas : calculées une fois
  const k = p.k || (p.k = {
    peau: sous(p.peau, L), peauS: sous(p.peau, L * .7), che: sous(p.che, L),
    m: p.maillot === 'raye' ? null : sous(p.maillot, L), mS: p.maillot === 'raye' ? null : sous(p.maillot, L * .7),
    rouge: sous('#c81e2a', L), blanc: sous('#e8e6e0', L), blancS: sous('#e8e6e0', L * .8), rougeS: sous('#c81e2a', L * .7)
  });
  const { peau, peauS, che, m, mS, rouge, blanc } = k;
  if (p.bonnet) {
    t.hl(x + 2, x + 4, y, blanc); t.hl(x + 1, x + 5, y + 1, rouge); t.hl(x + 1, x + 5, y + 2, blanc);
  } else { t.hl(x + 2, x + 4, y + 1, che); t.hl(x + 1, x + 5, y + 2, che); }
  t.hl(x + 1, x + 5, y + 3, peau); t.pt(x + 2, y + 3, C.n0); t.pt(x + 4, y + 3, C.n0);
  t.hl(x + 2, x + 4, y + 4, peau); t.pt(x + 3, y + 4, peauS);
  for (let j = 5; j < 9; j++) for (let i = 0; i < 7; i++) {
    let c = p.maillot === 'raye' ? (((i + 1) >> 1) & 1 ? blanc : rouge) : (i === 0 || i === 6 ? mS : m);
    if (p.echarpe && j === 5) c = (i & 1) ? blanc : rouge;
    t.pt(x + i, y + j, c);
  }
  if (bras) {
    t.vl(x - 1, y - 3, y + 6, peauS); t.vl(x + 7, y - 3, y + 6, peauS);
    for (let i = -1; i <= 7; i++) { t.pt(x + i, y - 5, ((x + i) >> 1) & 1 ? blanc : rouge); t.pt(x + i, y - 4, ((x + i) >> 1) & 1 ? k.blancS : k.rougeS); }
  }
}
// La foule d'une tribune, x plein de xa à xb (le tirage se fait en x local :
// la partie d'origine retombe exactement sur les mêmes gens).
function semerFoule(Z, xa, xb, neuf) {
  const gens = [];
  for (let r = 0; r * 11 + 9 < Z.y1 - Z.y0; r++) {
    const pas0 = 2 + (r % 2) * 4;
    for (let X = xa + mod(pas0 - xa, 8); X < xb - 8; X += 8) {
      const x = X - OX;
      if (hacher(x, r + Z.y0, 60) < .04) continue;
      const y = Z.y0 + r * 11 - 2 + Math.round(hacher(x, r, 61));
      gens.push({
        x: X, y, r, l: lumTribune(X, y) * (.85 + hacher(x, r, 62) * .3),
        maillot: MAILLOTS[(hacher(x, r, 63) * MAILLOTS.length) | 0],
        peau: PEAUX[(hacher(x, r, 64) * PEAUX.length) | 0],
        che: CHEVEUX[(hacher(x, r, 65) * CHEVEUX.length) | 0],
        bonnet: hacher(x, r, 66) < (neuf ? .32 : .22), echarpe: hacher(x, r, 67) < (neuf ? .62 : .5),
        ph: hacher(x, r, 68) * 6.28
      });
    }
  }
  return gens;
}
// Balcon de la tribune haute : banderoles peintes à la main.
function balcon(t) {
  const B = BALCON;
  zone(t, LAT_X0, B.y0, W - 1, B.y1, (x, y) => {
    const l = lumTribune(x, y);
    if (y === B.y0) return C.m5;
    if (y === B.y1) return C.n0;
    const v = (60 + fbm((x - OX) * .1, y * .3, 2, 70) * 30) * l;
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
    for (const x of [x0 + 2, x1 - 2]) { t.pt(x, B.y0 + 1, C.w2); t.pt(x, B.y0 + 2, C.w1); }
  };
  // les nouvelles
  bande(632, 790, '#e8e6e0', '#b41c26', 'BILOUTE ARMY', 2);
  bande(804, 1010, '#141418', '#f4d84a', "FIERS D'ETRE CH'TIS", 1);
  bande(1024, 1176, '#b41c26', '#ffffff', 'VAFC 1913', 2);
  bande(1190, 1430, '#e8e6e0', '#141418', 'TERRIL OU RIEN', 2);
  // celles d'origine
  bande(10 + OX, 200 + OX, '#e8e6e0', '#b41c26', 'ROUGE ET BLANC', 2);
  bande(214 + OX, 386 + OX, '#b41c26', '#ffffff', "ICHI CH'EST L'NORD", 2);
  bande(400 + OX, 560 + OX, '#ffffff', '#b41c26', 'ALLEZ VA', 3);
  bande(574 + OX, 760 + OX, '#141418', '#f4d84a', 'LA DRACHE ON S EN FOUT', 1);
  bande(774 + OX, 852 + OX, '#b41c26', '#ffffff', 'GARDIEN', 2);
}
function muret(t) {
  const M = MURET;
  zone(t, 0, M.y0, W - 1, M.y1, (x, y) => {
    const l = x < LAT_X0 ? Math.max(lumKop(x, y) * 1.05, lumTribune(x, y) * 1.05) : lumTribune(x, y) * 1.05;
    if (y === M.y0) return C.m6;
    if (y === M.y0 + 1) return C.m4;
    const xl = x - OX;
    let v = 92 + (fbm(xl * .04, y * .1, 3, 71) - .5) * 40;
    if (x % 96 === 0) v -= 40;
    if (y > M.y1 - 4) v -= 30;
    v += (bruit(xl * .5, y * .5, 72) - .5) * 10;
    if (fbm(xl * .3, y * .01, 2, 73) > .66) v -= 22;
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
// les neufs, de la jonction vers la gauche
const PUBS_N = [
  ['#f4d84a', '#141418', 'WASSINGUE PRO'],
  ['#ffffff', '#b41c26', 'FRITERIE MOMO'],
  ['#2a5a2a', '#ffffff', 'CHICOREE'],
  ['#b41c26', '#ffffff', 'VAFC'],
  ['#e88a1e', '#141418', 'MAROILLES AOP'],
  ['#1e2a4a', '#f4d84a', "BIERE D'EPEAUTRE"],
  ['#141418', '#ff9a1e', 'LED'],
  ['#ffffff', '#141418', 'BILOUTE TV'],
  ['#b41c26', '#ffffff', 'ALLEZ VA'],
  ['#e8e6e0', '#b41c26', 'CARBONNADE']
];
const LEDS = [];
function panneau(t, x0, x1, [fond, encre, s], msg) {
  const P = PANNEAUX;
  zone(t, x0, P.y0, x1, P.y1, (x, y) => {
    const b = Math.min(x - x0, x1 - x, y - P.y0, P.y1 - y);
    if (b === 0) return C.n0;
    if (b < 3) return b === 1 ? C.m5 : C.m2;
    const [r, g, bb] = rgb(fond);
    const k = .82 + (y - P.y0) * -.006 + faisceau(x, y) * .3;
    return PAL.tramer(r * k, g * k, bb * k, x, y, 2.5);
  });
  if (s === 'LED') LEDS.push({ x0: x0 + 3, x1: x1 - 3, y0: P.y0 + 4, y1: P.y1 - 4, msg });
  else {
    const e = largeur(s, 2) < x1 - x0 - 10 ? 2 : 1;
    texte(t, s, ((x0 + x1) >> 1) - (largeur(s, e) >> 1), ((P.y0 + P.y1) >> 1) - ((5 * e) >> 1), e, PAL.proche(...rgb(encre)));
  }
  for (let y = P.y0 + 3; y < P.y1 - 2; y++) for (let k = 0; k < 3; k++) t.teinte(x0 + 20 + (y - P.y0) + k, y, PAL, C.w4, .25);
  for (const x of [x0 + 10, x1 - 10]) { t.vl(x, P.y1 + 1, SOL + 2, C.n0); t.vl(x + 1, P.y1 + 1, SOL + 2, C.m3); }
}
function panneaux(t) {
  const larg = 142;
  let x0 = 4 + OX;
  for (let i = 0; x0 < TUNNEL.x0 - 20; i++) {
    const x1 = Math.min(x0 + larg, TUNNEL.x0 - 14);
    panneau(t, x0, x1, PUBS[i % PUBS.length], "  ALLEZ VA !  ICHI CH'EST L'NORD  ");
    x0 = x1 + 4;
  }
  for (let k = 1; k <= PUBS_N.length; k++) {
    const a = 4 + OX - 146 * k;
    panneau(t, a, a + larg, PUBS_N[k - 1], '  VIRAGE NORD  BILOUTE !  ');
  }
}
function tunnel(t) {
  const T = TUNNEL, cx = (T.x0 + T.x1) / 2, r = (T.x1 - T.x0) / 2, ya = T.y0 + r;
  const fond = { x0: cx - 9, x1: cx + 9, y0: ya - 6, y1: SOL - 22 };
  for (let y = T.y0; y < SOL + 2; y++) for (let x = T.x0; x <= T.x1; x++) {
    const dans = y >= ya || Math.hypot(x - cx, y - ya) <= r;
    if (!dans) continue;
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
      if (((p * 6) % 1) < .1) v *= .5;
      if (!sol && ((p * 6) % 1) > .5 && ((p * 6) % 1) < .58 && y < ya) v += 70;
      c = sol ? PAL.tramer(v * .55, v * .6, v * .7, x, y, 2) : PAL.tramer(v * .85, v * .9, v, x, y, 2);
    }
    t.px[y * W + x] = c;
  }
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
  const s = 'VESTIAIRES', ls = largeur(s);
  zone(t, cx - ls / 2 - 5, BALCON.y0 + 3, cx + ls / 2 + 4, BALCON.y1 - 3, (x, y) => (y === BALCON.y0 + 3 || y === BALCON.y1 - 3 || x === Math.round(cx - ls / 2 - 5) || x === Math.round(cx + ls / 2 + 4)) ? C.m5 : C.u1);
  texte(t, s, Math.round(cx - ls / 2), BALCON.y0 + 7, 1, C.l1);
  balayerPoly([[cx - 3, BALCON.y1 + 1], [cx + 4, BALCON.y1 + 1], [cx + .5, BALCON.y1 + 5]], (y, a, b) => t.hl(a, b, y, C.l1));
}

// ---------------------------------------------------------------------------
// Le virage nord (le kop), x 0–548
// ---------------------------------------------------------------------------
const KOP_Y0 = 44;                         // premier gradin (sous le parapet)
const TIFO = { x0: 14, x1: 534, y0: 44, y1: 127, cx: 274, cy: 86, R: 38 };
function cielKop(t) {
  // le ciel au-dessus du virage, rougi par les fumigènes vers le bas ; un
  // terril se découpe au loin, avec son chevalement
  zone(t, 0, 0, LAT_X0 - 1, 100, (x, y) => {
    if (x >= KOP_X1 && x < LAT_X0 && y > 96) return 0;
    if (x < KOP_X1 && y > 43) return 0;
    const n = fbm((x - OX) * .012, y * .08, 4, 3);
    let v = 16 + n * 40 + (12 - y) * .5;
    if (y > 12) v = 16 + n * 40 - (y - 12) * .35;
    const rouge = lisse(4, 42, y) * (.6 + fbm(x * .02, y * .05, 2, 7) * .8);
    // le terril : un cône sombre, arête éclairée par le stade
    const tx = Math.abs(x - 170), haut = 15 + tx * .19 + (fbm(x * .05, 1, 2, 8) - .5) * 4;
    if (y > haut && tx < 150) {
      const arete = y - haut < 1.5 ? 18 : 0;
      const w = 9 + arete + fbm(x * .1, y * .1, 2, 9) * 6;
      return PAL.tramer(w * .9 + rouge * 10, w * .85, w * 1.1, x, y, 2);
    }
    return PAL.tramer(Math.max(4, v * .7 + rouge * 36), Math.max(5, v * .8 + rouge * 6), Math.max(8, v * 1.25 + rouge * 4), x, y, 1.6);
  });
  // le chevalement : une tour de mine en treillis sur le flanc du terril
  const cx = 66, by = 31;
  t.ligne(cx - 5, by, cx - 1, by - 15, C.n0); t.ligne(cx + 5, by, cx + 1, by - 15, C.n0);
  t.ligne(cx - 4, by - 3, cx + 4, by - 9, C.n1); t.ligne(cx + 4, by - 3, cx - 4, by - 9, C.n1);
  t.hl(cx - 3, cx + 3, by - 16, C.n0); t.ligne(cx + 3, by - 16, cx + 10, by, C.n0);
  for (const s of [-1, 1]) t.pt(cx + s * 2, by - 17, C.m1);
}
function kopGradins(t) {
  zone(t, 0, KOP_Y0, KOP_X1 - 1, 235, (x, y) => {
    const r = (y - KOP_Y0) % 8, l = lumKop(x, y);
    const v = (r >= 6 ? (r === 6 ? 80 : 34) : 24 + fbm(x * .08, y * .2, 2, 100) * 14) * l;
    return ACIER.tramer(v, v, v * 1.05, x, y, 2);
  });
}
function semerKop() {
  const gens = [];
  for (let r = 10; r < 24; r++) {
    const y0 = KOP_Y0 + r * 8;
    for (let x = (r % 2) * 3 - 3; x < KOP_X1 - 6; x += 7) {
      if (hacher(x, r, 160) < .03) continue;
      const y = y0 - 2 + Math.round(hacher(x, r, 161));
      gens.push({
        x, y, r, l: lumKop(x, y + 4) * (.85 + hacher(x, r, 162) * .3),
        maillot: MAILLOTS_KOP[(hacher(x, r, 163) * MAILLOTS_KOP.length) | 0],
        peau: PEAUX[(hacher(x, r, 164) * PEAUX.length) | 0],
        che: CHEVEUX[(hacher(x, r, 165) * CHEVEUX.length) | 0],
        bonnet: hacher(x, r, 166) < .3, echarpe: hacher(x, r, 167) < .75,
        bras: hacher(x, r, 169) < .3, ph: hacher(x, r, 168) * 6.28
      });
    }
  }
  return gens;
}
function barrieres(t) {
  // barrières anti-écrasement, tous les trois rangs, et la main courante
  for (let r = 11; r < 24; r += 3) {
    const y = KOP_Y0 + r * 8 + 6;
    for (let x = 0; x < KOP_X1 - 8; x++) {
      const l = lumKop(x, y);
      t.pt(x, y, ACIER.tramer(150 * l, 152 * l, 160 * l, x, y, 2));
      t.pt(x, y + 1, ACIER.tramer(50 * l, 50 * l, 56 * l, x, y, 2));
    }
    for (let x = 20 + (r % 2) * 24; x < KOP_X1 - 8; x += 48) { t.vl(x, y + 2, y + 7, C.m3); t.pt(x + 1, y + 2, C.m1); }
  }
}
// Le parapet du haut du virage : béton, grille, et le nom du virage.
function parapet(t) {
  zone(t, 0, 34, KOP_X1 - 1, 43, (x, y) => {
    if (y === 34) return C.m5;
    if (y === 43) return C.n0;
    const v = (62 + fbm(x * .06, y * .3, 2, 101) * 26 - (y - 34) * 2) * (.55 + .3 * Math.exp(-((x - 580) ** 2) / (2 * 240 * 240)));
    return ACIER.tramer(v, v, v * 1.06, x, y, 2);
  });
  for (let x = 0; x < KOP_X1; x += 4) t.vl(x, 24, 33, x % 32 === 0 ? C.m3 : C.m1);
  t.hl(0, KOP_X1 - 1, 23, C.m3);
  for (const xc of [130, 418]) { const s = 'VIRAGE NORD'; texte(t, s, xc - (largeur(s) >> 1), 36, 1, C.w3); }
}
// Le lion du tifo : couleur [r, g, b] (ou null) en (dx, dy) depuis le centre.
function lion(dx, dy) {
  const d = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
  const face = (dx / 15) ** 2 + ((dy - 3) / 17) ** 2;
  if (face < 1) {
    const R = [130, 18, 26], N = [40, 4, 8], B = [236, 236, 240];
    // sourcils froncés, yeux
    for (const s of [-1, 1]) {
      const ex = dx * s;
      if (ex >= 3 && ex <= 11 && Math.abs(dy - (-5 + (ex - 3) * -.3)) < 1.2) return N;
      if (ex >= 5 && ex <= 8 && dy >= -3 && dy <= -1) return ex === 7 && dy === -2 ? B : N;
    }
    // nez en triangle, babines, gueule ouverte et crocs
    if (dy >= 3 && dy <= 7 && Math.abs(dx) <= 4 - (dy - 3)) return R;
    if (dy >= 8 && dy <= 10 && Math.abs(dx) < 1) return N;
    const gueule = (dx / 7) ** 2 + ((dy - 14) / 4) ** 2;
    if (gueule < 1) return (Math.abs(Math.abs(dx) - 4) < 1 && dy < 14) ? B : N;
    if (Math.abs(face - .92) < .08) return R;
    return dy > 6 && Math.abs(dx) > 3 && hacher(dx, dy, 170) < .12 ? [180, 180, 186] : B;
  }
  // crinière en pointes
  const rm = 27 + 5 * Math.abs(Math.sin(a * 5));
  if (d < rm) {
    const meche = Math.sin(a * 14 + d * .35) > .4;
    if (d > rm - 1.5) return [60, 6, 12];
    return meche ? [120, 16, 24] : [190, 30, 40];
  }
  return null;
}
function tifo(t) {
  const T = TIFO;
  // masque des lettres
  const lw = T.x1 - T.x0 + 1, masque = new Uint8Array(lw * (T.y1 - T.y0 + 1));
  const poser = (s, xc, yc, e) => {
    const x0 = xc - (largeur(s, e) >> 1), y0 = yc - ((5 * e) >> 1);
    glyphes3x5(s, (gx, gy) => { for (let j = 0; j < e; j++) for (let i = 0; i < e; i++) { const x = x0 + gx * e + i - T.x0, y = y0 + gy * e + j - T.y0; if (x >= 0 && x < lw && y >= 0 && y <= T.y1 - T.y0) masque[y * lw + x] = 1; } });
  };
  poser('ALLEZ', 140, 86, 6);
  poser('VA', 412, 86, 9);
  zone(t, T.x0, T.y0, T.x1, T.y1, (x, y) => {
    const gauche = x < T.cx;
    const bord = Math.min(x - T.x0, T.x1 - x, y - T.y0, T.y1 - y);
    // plis verticaux de la toile pendue, eau qui ruisselle
    let k = 1 + Math.sin((x - T.x0) * .13 + Math.sin(y * .04 + x * .01) * 2) * .09 - (y - T.y0) * .0012;
    if (fbm(x * .25, y * .015, 2, 102) > .68) k *= .84;
    k *= .66 + .3 * Math.exp(-((x - 580) ** 2) / (2 * 300 * 300));
    let c;
    const dx = x - T.cx, dy = y - T.cy, d = Math.hypot(dx, dy);
    if (d < T.R) {
      if (d > T.R - 4) c = d > T.R - 1.5 ? [60, 6, 12] : [190, 30, 40];
      else c = lion(dx, dy) || [232, 232, 236];
    } else {
      const rougeF = bord < 4 ? !gauche : gauche;
      const lettre = masque[(y - T.y0) * lw + (x - T.x0)];
      c = (rougeF !== !!lettre) ? [184, 28, 38] : [228, 228, 232];
      if (bord === 0) c = [40, 10, 14];
    }
    return PAL.tramer(c[0] * k, c[1] * k, c[2] * k, x, y, 2);
  });
  // les cordes qui le tiennent au parapet
  for (let x = T.x0 + 6; x < T.x1; x += 26) { t.pt(x, T.y0 - 1, C.w1); t.pt(x, T.y0 - 2, C.w0); }
}
// La plate-forme du capo, devant la grille, face au kop.
function plateforme(t) {
  const [cx] = CAPO, x0 = cx - 24, x1 = cx + 36, y = 214;
  // la bâche de la brigade, tendue entre deux mâts derrière le capo
  for (const x of [x0 + 1, x1 - 1]) { t.vl(x, 164, y - 1, C.m5); t.vl(x + 1, 164, y - 1, C.m2); }
  zone(t, x0 + 3, 166, x1 - 2, 200, (x, yy) => {
    const pli = 1 + Math.sin((x - x0) * .3) * .14 - (yy - 166) * .004;
    if (yy === 200) return C.n0;
    return PAL.tramer(22 * pli, 26 * pli, 52 * pli, x, yy, 2);
  });
  const s1 = 'BRIGADE', s2 = "CH'TI";
  texte(t, s1, ((x0 + x1) >> 1) - (largeur(s1) >> 1) + 1, 169, 1, C.y2);
  texte(t, s2, ((x0 + x1) >> 1) - (largeur(s2, 2) >> 1) + 1, 176, 2, C.y2);
  // l'échafaudage
  for (const x of [x0 + 2, x0 + 30, x1 - 2]) { t.vl(x, y + 3, MURET.y0 + 6, C.m4); t.vl(x + 1, y + 3, MURET.y0 + 6, C.m1); }
  t.ligne(x0 + 3, y + 4, x0 + 29, MURET.y0 - 2, C.m3); t.ligne(x0 + 31, y + 4, x1 - 3, MURET.y0 - 2, C.m3);
  zone(t, x0, y, x1, y + 2, (x, yy) => yy === y ? C.m6 : (x & 1) ? C.m2 : C.m1);
  t.hl(x0, x1, y + 3, C.n0);
  // la grosse caisse sur son pied : fût rouge, cordage blanc en zigzag, cercles
  const dx0 = cx + 11, dx1 = cx + 27, dy0 = 190, dy1 = 210;
  zone(t, dx0, dy0, dx1, dy1, (x, yy) => {
    if (x === dx0 || x === dx1) return C.n0;
    if (x === dx0 + 1 || x === dx1 - 1) return C.w3;
    if (x === dx0 + 2 || x === dx1 - 2) return C.w1;
    if (yy === dy0 || yy === dy1) return C.n0;
    const z = dx0 + 3 + Math.abs(((yy - dy0) % 10) - 5) * 2;
    if (x === z) return C.w3;
    return yy === dy0 + 1 ? C.r4 : yy > dy1 - 3 ? C.r1 : C.r3;
  });
  t.ligne(dx0 + 4, dy1 + 1, dx0 + 1, y - 1, C.m4); t.ligne(dx1 - 4, dy1 + 1, dx1 - 1, y - 1, C.m4);
  // le capo, de dos, en ciré jaune de pêcheur : bob rouge et blanc, écharpe
  const by = 213;
  t.rect(cx - 4, by - 10, 3, 9, C.u1); t.rect(cx + 1, by - 10, 3, 9, C.u1); t.vl(cx - 4, by - 10, by - 2, C.u2);
  t.hl(cx - 5, cx - 1, by - 1, C.n0); t.hl(cx + 1, cx + 5, by - 1, C.n0); t.hl(cx - 5, cx - 1, by, C.n0); t.hl(cx + 1, cx + 5, by, C.n0);
  zone(t, cx - 6, by - 26, cx + 6, by - 10, (x, yy) => {
    if ((x === cx - 6 || x === cx + 6) && yy < by - 24) return 0;
    if (x === cx + 6 || yy === by - 10) return C.y1;
    if (x === cx && yy > by - 22) return C.y1;          // couture du dos
    return C.y2;
  });
  t.hl(cx - 5, cx + 5, by - 26, C.n0);
  for (let i = -5; i <= 5; i++) t.pt(cx + i, by - 25, ((i + 6) >> 1) & 1 ? C.w3 : C.r3);
  t.hl(cx - 3, cx + 3, by - 28, C.n1); t.hl(cx - 4, cx + 4, by - 27, C.n1); t.pt(cx - 4, by - 27, C.p1); t.pt(cx + 4, by - 27, C.p1);
  t.hl(cx - 5, cx + 5, by - 29, C.r3); t.hl(cx - 3, cx + 3, by - 30, C.w3); t.hl(cx - 3, cx + 3, by - 31, C.r3); t.hl(cx - 2, cx + 2, by - 32, C.w3);
  texte(t, 'VA', cx - 3, by - 21, 1, C.r3);
}

// ---------------------------------------------------------------------------
// Le coin : cage d'escalier, pylône d'éclairage
// ---------------------------------------------------------------------------
function coin(t) {
  // pignon du kop et pignon de la tribune latérale
  zone(t, 540, 34, KOP_X1 - 1, 235, (x, y) => { const v = (x === 547 ? 30 : 74 + (x - 540) * -4) * lumKop(x, y); return ACIER.tramer(v, v, v * 1.05, x, y, 2); });
  zone(t, LAT_X0, 8, LAT_X0 + 7, 235, (x, y) => { const v = (x === LAT_X0 ? 120 : 70 - (x - LAT_X0) * 5) * lumTribune(x, y); return ACIER.tramer(v, v, v * 1.05, x, y, 2); });
  // le pylône : deux jambes en treillis qui montent derrière la cage d'escalier
  for (let y = 30; y < 98; y++) {
    const k = (y - 30) / 68, a = Math.round(574 - k * 12), b = Math.round(586 + k * 12);
    t.pt(a, y, C.m3); t.pt(a + 1, y, C.n1); t.pt(b, y, C.m3); t.pt(b - 1, y, C.n1);
    if (y % 10 === 0) t.ligne(a, y, b, y + 10, C.m2);
    if (y % 10 === 5) t.ligne(b, y, a, y + 10, C.m2);
  }
  // la cage d'escalier : béton, volées en zigzag, rampes, panneau SORTIE
  zone(t, KOP_X1, 96, LAT_X0 - 1, 235, (x, y) => {
    const l = .45 + lisse(96, 236, y) * .4;
    const ph = mod(y - 96, 36), dir = Math.floor((y - 96) / 36) & 1;
    const xs = dir ? KOP_X1 + ph * 1.75 : LAT_X0 - 1 - ph * 1.75;
    const volee = Math.abs(x - xs) < 3 && ((y + (dir ? x : -x)) & 1);
    let v = 58 + fbm(x * .07, y * .05, 2, 103) * 26;
    if (volee) v = 110;
    if (y === 96) v = 130;
    if ((x - KOP_X1) % 18 === 0) v -= 22;
    return ACIER.tramer(v * l, v * l, v * l * 1.05, x, y, 2);
  });
  zone(t, 562, 106, 597, 114, (x, y) => (y === 106 || y === 114 || x === 562 || x === 597) ? C.m4 : C.g6);
  texte(t, 'SORTIE', 568, 108, 1, C.w4);
  // deux supporters qui montent l'escalier
  for (const [x, y] of [[568, 160], [590, 206]]) supporter(t, { x, y, l: .7, maillot: '#c81e2a', peau: '#e8b890', che: '#3a2414', bonnet: true, echarpe: true });
  // la tête du pylône : un grand caisson de projecteurs (5 × 3)
  const P = PYLONE;
  zone(t, P.x - 32, P.y - 14, P.x + 32, P.y + 12, (x, y) => {
    const b = Math.min(x - (P.x - 32), P.x + 32 - x, y - (P.y - 14), P.y + 12 - y);
    return b === 0 ? C.n0 : b === 1 ? C.m4 : C.m1;
  });
  for (let j = 0; j < 3; j++) for (let i = 0; i < 5; i++) {
    const x = P.x - 24 + i * 12, y = P.y - 8 + j * 8;
    balayerDisque(x, y, 4, (yy, a, b) => t.hl(a, b, yy, C.m0));
    balayerDisque(x, y, 3, (yy, a, b) => t.hl(a, b, yy, C.l1));
    t.hl(x - 1, x + 1, y, C.l2); t.pt(x, y - 1, C.l2); t.pt(x, y + 1, C.l3);
  }
}

// ---------------------------------------------------------------------------
// La pelouse
// ---------------------------------------------------------------------------
const VY = -520, BU = 17.2, AV = 52000;
const CERCLE = { z: 0, r: 4.2 };
// Vers la gauche, la projection passe en douceur d'une perspective centrée
// sur le rond (x 1920) à une vue sans point de fuite (cisaillement S).
const S = .42, DREF = 960;
function uDe(x, y) {
  const xl = x - OX, d = y - VY;
  const uo = (xl - 480) * BU / d;
  if (xl >= 0) return uo;
  const h = lisse(-560, 0, xl);
  return h * uo + (1 - h) * (xl - 480 + S * (y - 440)) * BU / DREF;
}
// Inverse, valable dans la partie sans point de fuite (x < 880).
function ecran(u, z) {
  const y = AV / z + VY;
  return [u * DREF / BU + 480 - S * (y - 440) + OX, y];
}
// Le but de gauche, dans le repère du terrain (u : longueur, z : profondeur).
const U_G = -30.6;                 // ligne de but
const ZG = AV / (470 - VY);        // milieu du but en profondeur
const ZT = AV / (SOL + 12 - VY);   // ligne de touche du fond
function pelouse(t) {
  CERCLE.z = AV / (432 - VY);
  const zt = ZT, uSp = U_G + 5.05;
  for (let y = SOL; y < H; y++) {
    const d = y - VY, z = AV / d, pu = d / BU, pz = d * d / AV;
    const epz = 1.1 / pz;
    for (let x = 0; x < W; x++) {
      const xl = x - OX;
      const u = uDe(x, y);
      const l = lumPelouse(x, y);
      const bande = Math.floor(u / 2.2 + 100) & 1;
      const brin = (hacher(xl, y >> 1, 80) - .5) * 18 + (bruit(xl * .5, y * .15, 81) - .5) * 14;
      const n = fbm(u * .6, z * .6, 3, 82);
      let v = 78 + (bande ? 16 : 0) + brin + (n - .5) * 22;
      let boue = lisse(.62, .78, fbm(u * .25 + 7, z * .5, 3, 83));
      if (xl < 0) {
        // la surface de but de gauche est labourée
        const bu = Math.exp(-(((u - U_G - 1.6) / 1.8) ** 2 + ((z - ZG) / 3.2) ** 2));
        boue = Math.min(1, boue + bu * .85 * (.6 + fbm(u * 1.3, z * 1.3, 2, 87) * .8));
      }
      let r = v * .5, g = v * .98, b = v * .52;
      r += boue * 20; g -= boue * 22; b -= boue * 4;
      const refl = lisse(.55, .8, fbm(u * .4, z * 1.4, 3, 84)) * .35;
      const [rr, gg, bb] = [r * l + refl * 40, g * l + refl * 50, b * l + refl * 70];
      let c = GAZON.tramer(rr, gg, bb, x, y, 2.2);
      if (refl > .2 && hacher(xl, y, 85) < .05) c = C.u2;
      // lignes
      let ligne;
      if (xl >= 0) {
        const ep = 1.3 / pu;
        const dz = (z - CERCLE.z), dc = Math.hypot(u, dz);
        ligne = Math.abs(z - zt) < epz || Math.abs(u) < ep * 1.2 || Math.abs(dc - CERCLE.r) < Math.max(ep, epz) * 1.1 || dc < .35;
      } else {
        const h = lisse(-560, 0, xl);
        const ep = 1.3 * (h / pu + (1 - h) * BU / DREF);
        const dedans = u > U_G - ep;
        const box = U_G + 7.6, petite = U_G + 2.53;
        ligne = (Math.abs(z - zt) < epz && dedans)                                          // touche
          || (Math.abs(u - U_G) < ep * 1.1 && z < zt + epz)                                 // ligne de but
          || (Math.abs(u - box) < ep && Math.abs(z - ZG) < 9.25 + epz)                       // surface : devant
          || (Math.abs(z - (ZG + 9.25)) < epz && u > U_G && u < box + ep)                    // surface : fond
          || (Math.abs(u - petite) < ep && Math.abs(z - ZG) < 4.2 + epz)                     // petite surface
          || (Math.abs(Math.abs(z - ZG) - 4.2) < epz && u > U_G && u < petite + ep)
          || Math.hypot(u - uSp, (z - ZG)) < .2                                             // point de penalty
          || (u > box + ep * .5 && Math.abs(Math.hypot(u - uSp, z - ZG) - 4.2) < Math.max(ep, epz) * 1.1)  // arc
          || (u > U_G && z < zt && Math.abs(Math.hypot(u - U_G, z - zt) - .55) < Math.max(ep, epz));        // quart de corner
      }
      if (ligne) {
        const k = .7 * l + .2;
        c = BLANC.tramer(200 * k, 206 * k, 210 * k, x, y, 2);
        if (hacher(xl, y, 86) < .12) c = C.w1;
      }
      t.px[y * W + x] = c;
    }
  }
  // ombre au pied des panneaux
  for (let y = SOL; y < SOL + 8; y++) for (let x = 0; x < TUNNEL.x0 - 14; x++) t.teinte(x, y, PAL, C.n0, .5 - (y - SOL) * .06);
  // le mât du drapeau de corner (le fanion bouge, dans image())
  const [fx, fy] = ecran(U_G, ZT);
  CORNER.x = Math.round(fx); CORNER.y = Math.round(fy);
  for (let y = CORNER.y - 30; y < CORNER.y + 1; y++) t.pt(CORNER.x, y, ((y >> 2) & 1) ? C.r3 : C.w3);
  for (let k = 1; k < 5; k++) t.teinte(CORNER.x - k, CORNER.y + 1 + (k >> 1), PAL, C.n0, .4);
}
const CORNER = { x: 0, y: 0 };

// Le but de gauche : deux montants, la barre, le filet trempé.
const BUT = {};
function but(t) {
  const hpx = (z, hu) => hu * (AV / z) / BU;     // hauteur en px d'une hauteur en unités
  const pt = (u, z, hu = 0) => { const [x, y] = ecran(u, z); return [x, y - hpx(z, hu)]; };
  // (un peu plus grand que nature, pour tenir face aux persos)
  const zf = ZG + 2.1, zn = ZG - 2.1, Hb = 1.5;
  const F0 = pt(U_G, zf), F1 = pt(U_G, zf, Hb), N0 = pt(U_G, zn), N1 = pt(U_G, zn, Hb);
  const Fb0 = pt(U_G - 1.25, zf), Nb0 = pt(U_G - 1.25, zn), Fb1 = pt(U_G - .55, zf, Hb * .96), Nb1 = pt(U_G - .55, zn, Hb * .96);
  Object.assign(BUT, { F1, N1 });
  // ombre portée au sol (les projecteurs sont devant, en haut à droite)
  balayerPoly([Fb0, F0, N0, Nb0], (y, a, b) => { for (let x = Math.round(a); x <= b; x++) t.teinte(x, y, PAL, C.n0, .35); });
  const filet = (pts, k) => balayerPoly(pts, (y, a, b) => {
    for (let x = Math.round(a); x <= b; x++) {
      const maille = mod(x + y, 5) === 0 || mod(x - y, 5) === 0;
      if (maille) {
        t.teinte(x, y, PAL, hacher(x, y, 300) < .05 ? C.w4 : C.w1, k);
      } else t.teinte(x, y, PAL, C.n0, .12);
    }
  });
  filet([Fb0, Fb1, Nb1, Nb0], .5);       // fond
  filet([F0, F1, Fb1, Fb0], .55);        // côté loin
  filet([F1, N1, Nb1, Fb1], .45);        // toit du filet
  // tubes arrière, fins
  t.ligne(Fb1[0], Fb1[1], Nb1[0], Nb1[1], C.w0); t.ligne(Fb1[0], Fb1[1], Fb0[0], Fb0[1], C.w0); t.ligne(Nb1[0], Nb1[1], Nb0[0], Nb0[1], C.w0);
  t.ligne(Fb0[0], Fb0[1], Nb0[0], Nb0[1], C.m4);
  // montant du fond
  const tube = (A, B) => {
    for (const [o, c] of [[-1, C.w1], [0, C.w3], [1, C.w4]]) t.ligne(A[0] + o, A[1], B[0] + o, B[1], c);
  };
  tube(F0, F1);
  // la barre transversale (trois rangs, éclairée par-dessus)
  for (const [o, c] of [[-1, C.w4], [0, C.w3], [1, C.w1]]) t.ligne(F1[0] - 1, F1[1] + o, N1[0] + 1, N1[1] + o, c);
  filet([N0, N1, Nb1, Nb0], .6);         // côté près
  tube(N0, N1);
  // gouttes accrochées au filet et reflets des montants dans l'herbe mouillée
  for (const P of [F0, N0]) for (let k = 1; k < 14; k++) t.teinte(Math.round(P[0]) + (k & 1), Math.round(P[1]) + k, PAL, C.w2, .3 * (1 - k / 14));
}

// Les deux bancs de touche couverts, en plexi.
function bancs(t) {
  for (const [x0, x1] of [[900, 1010], [1040, 1150]]) {
    // ombre sur la pelouse
    for (let y = 300; y < 312; y++) for (let x = x0 - 4; x <= x1 + 4; x++) t.teinte(x, y, PAL, C.n0, .45 - (y - 300) * .035);
    // socle de béton
    zone(t, x0 - 3, 298, x1 + 3, 305, (x, y) => y === 298 ? C.m5 : y === 305 ? C.n0 : ACIER.tramer(60, 60, 64, x, y, 2));
    // fond : panneau bleu nuit aux lettres du club, néon sous l'auvent
    zone(t, x0 + 3, 262, x1 - 3, 297, (x, y) => PAL.tramer(24 + (y - 262) * .3, 30 + (y - 262) * .3, 60, x, y, 2));
    t.hl(x0 + 4, x1 - 4, 263, C.l1); t.hl(x0 + 4, x1 - 4, 264, C.l3);
    texte(t, 'VAFC', ((x0 + x1) >> 1) - (largeur('VAFC', 2) >> 1), 268, 2, C.w0);
    // sièges baquets et remplaçants assis (survêts rouges, chasubles fluo)
    for (let i = 0; i < 8; i++) {
      const sx = x0 + 7 + i * 12.5 | 0;
      t.rect(sx, 286, 9, 8, C.r2); t.hl(sx, sx + 8, 286, C.r4); t.hl(sx, sx + 8, 293, C.r0);
      if (hacher(x0, i, 310) < .7) {
        const fluo = hacher(x0, i, 311) < .35, m = fluo ? C.y2 : C.r3, mS = fluo ? C.y1 : C.r1;
        const peau = [C.p3, C.p2, C.p1][(hacher(x0, i, 312) * 3) | 0];
        t.hl(sx + 3, sx + 5, 277, C.n1); t.hl(sx + 2, sx + 6, 278, C.n1);
        t.hl(sx + 2, sx + 6, 279, peau); t.pt(sx + 3, 279, C.n0); t.pt(sx + 5, 279, C.n0); t.hl(sx + 3, sx + 5, 280, peau);
        t.rect(sx + 1, 281, 7, 7, m); t.vl(sx + 1, 281, 287, mS); t.vl(sx + 7, 281, 287, mS);
        if (!fluo) { t.vl(sx + 2, 281, 287, C.w3); t.vl(sx + 6, 281, 287, C.w3); }
        t.rect(sx + 2, 288, 2, 9, C.u1); t.rect(sx + 5, 288, 2, 9, C.u1);
        t.hl(sx + 1, sx + 3, 297, C.n0); t.hl(sx + 5, sx + 7, 297, C.n0);
      }
    }
    // l'abri en plexi : auvent bombé et joues arrondies, armature d'acier
    const cx = (x0 + x1) / 2, rx = (x1 - x0) / 2 + 6;
    for (let y = 252; y <= 297; y++) for (let x = x0 - 6; x <= x1 + 6; x++) {
      const haut = 252 + 10 * ((x - cx) / rx) ** 4;
      if (y < haut) continue;
      const joue = x < x0 + 2 || x > x1 - 2;
      const auvent = y < 266;
      if (!joue && !auvent) continue;
      const bordArmature = y < haut + 1 || (joue && (x === x0 - 6 || x === x1 + 6 || Math.abs(x - x0 - 2) < 1 || Math.abs(x - x1 + 2) < 1)) || (auvent && y === 265 && !joue);
      if (bordArmature) { t.pt(x, y, y < haut + 1 ? C.m6 : C.m4); continue; }
      t.teinte(x, y, PAL, C.l3, .5);
      if (mod(x - y * 2, 31) === 0 || (auvent && y === haut + 1 | 0)) t.teinte(x, y, PAL, C.w4, .75);   // reflets
      if (hacher(x, y, 313) < .025) t.pt(x, y, C.w3);                         // gouttes
    }
  }
}
// Le rail de la caméra TV, posé devant les panneaux.
const RAIL = { x0: 590, x1: 880, y: 296 };
function rail(t) {
  for (let x = RAIL.x0; x <= RAIL.x1; x++) {
    if (x % 9 === 0) t.hl(x - 1, x + 1, RAIL.y + 1, C.m1);
    t.pt(x, RAIL.y - 1, C.m5); t.pt(x, RAIL.y, C.m2); t.pt(x, RAIL.y + 2, C.m4); t.pt(x, RAIL.y + 3, C.n1);
  }
  for (const x of [RAIL.x0, RAIL.x1]) t.rect(x - 1, RAIL.y - 3, 3, 7, C.r3);
}
function cameraTV(t, temps) {
  const cx = Math.round(RAIL.x0 + 30 + (Math.sin(temps * .32) * .5 + .5) * (RAIL.x1 - RAIL.x0 - 60)), y = RAIL.y;
  // chariot, roues
  t.rect(cx - 9, y - 5, 19, 3, C.m3); t.hl(cx - 9, cx + 9, y - 5, C.m5); t.hl(cx - 9, cx + 9, y - 3, C.n0);
  for (const dx of [-7, 7]) { t.rect(cx + dx - 1, y - 2, 3, 3, C.n0); t.pt(cx + dx, y - 1, C.m4); }
  // colonne et caméra sous sa housse de pluie
  t.vl(cx - 1, y - 20, y - 6, C.m4); t.vl(cx, y - 20, y - 6, C.m2);
  t.rect(cx - 8, y - 29, 13, 8, C.n1); t.hl(cx - 8, cx + 4, y - 29, C.m3);
  for (let j = y - 31; j <= y - 21; j++) for (let i = cx - 9; i <= cx + 6; i++) if (((i + j) & 3) === 0) t.teinte(i, j, PAL, C.l3, .4);
  t.rect(cx - 12, y - 27, 4, 4, C.m1); t.pt(cx - 11, y - 26, C.l3);
  if (Math.floor(temps * 2) & 1) t.pt(cx + 3, y - 28, C.r5);
  // le cadreur en poncho, capuche relevée
  t.rect(cx + 6, y - 33, 5, 4, C.u2); t.pt(cx + 7, y - 30, C.p2); t.pt(cx + 8, y - 30, C.p2);
  balayerPoly([[cx + 5, y - 29], [cx + 12, y - 29], [cx + 14, y - 9], [cx + 3, y - 9]], (yy, a, b) => t.hl(a, b, yy, C.u1));
  t.vl(cx + 12, y - 28, y - 10, C.u2);
  t.rect(cx + 5, y - 8, 2, 7, C.n1); t.rect(cx + 10, y - 8, 2, 7, C.n1);
  t.hl(cx + 3, cx + 6, y - 24, C.m3);
}

// ---------------------------------------------------------------------------
// Fond fixe
// ---------------------------------------------------------------------------
let FOND = null, FOULE_H = [], FOULE_B = [], GENS_KOP = [], MASQUE_FAISCEAU = null;
const DRAPEAUX = [
  // d'origine
  [150 + OX, 52, 'va'], [292 + OX, 74, 'rb'], [598 + OX, 63, 'rb'], [726 + OX, 52, 'va'], [212 + OX, 172, 'rb'], [470 + OX, 182, 'va'], [690 + OX, 172, 'rb'],
  // tribune latérale neuve
  [690, 60, 'rb'], [886, 48, 'va'], [1132, 70, 'rb'], [1318, 56, 'va'], [760, 180, 'va'], [1010, 170, 'rb'], [1262, 184, 'rb'],
  // le kop : deux en haut du virage, quatre dans la foule
  [30, 4, 'va'], [494, 2, 'rb'], [58, 140, 'va'], [446, 134, 'rb'], [160, 176, 'rb'], [384, 168, 'va']
];
const FUMIS = [
  [108 + OX, 120], [372 + OX, 108], [818 + OX, 118], [262 + OX, 218], [604 + OX, 214],
  [796, 114], [1150, 210],
  [96, 196], [214, 162], [420, 192]
];
function peindreFond() {
  const t = new Toile(W, H);
  ciel(t);
  marches(t, T_HAUT);
  marches(t, T_BAS);
  FOULE_H = [...semerFoule(T_HAUT, LAT_X0, OX, true), ...semerFoule(T_HAUT, OX, W, false)];
  FOULE_B = [...semerFoule(T_BAS, LAT_X0, OX, true), ...semerFoule(T_BAS, OX, TUNNEL.x0 - 14, false)];
  for (const p of FOULE_H) supporter(t, p);
  for (const p of FOULE_B) supporter(t, p);
  for (let y = TOIT; y < TOIT + 30; y++) for (let x = LAT_X0; x < W; x++) t.teinte(x, y, PAL, C.n0, .55 * (1 - (y - TOIT) / 30));
  toit(t);
  balcon(t);
  // le virage
  cielKop(t);
  kopGradins(t);
  GENS_KOP = semerKop();
  for (const p of GENS_KOP) supporter(t, p, 0, p.bras);
  barrieres(t);
  parapet(t);
  tifo(t);
  muret(t);
  plateforme(t);
  tunnel(t);
  panneaux(t);
  pelouse(t);
  but(t);
  rail(t);
  bancs(t);
  tableau(t);
  const toutes = [...RAMPES, ...RAMPES_N].map(R => ({ x: R.x + OX, y: R.y }));
  for (const R of toutes) haloRampe(t, R);
  haloRampe(t, PYLONE, .8, 40);
  for (const R of toutes) rampe(t, R);
  coin(t);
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
function bandeauLED(t, temps, LED) {
  const s = LED.msg;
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
// Le halo d'un fumigène, précalculé : (dx, dy, force, cœur) à la suite.
const HALO = [];
for (let dy = -26; dy <= 22; dy++) for (let dx = -30; dx <= 30; dx++) {
  const d = Math.hypot(dx, dy * 1.2);
  if (d < 30) HALO.push(dx, dy, .9 * (1 - d / 30), d < 12 ? 1 : 0);
}
// Les gouttes : vitesse, phase et x tirés une fois.
const NG = 1050, GV = new Float32Array(NG), GP = new Float32Array(NG), GX = new Float32Array(NG);
for (let k = 0; k < NG; k++) { GV[k] = 520 + hacher(k, 1, 94) * 260; GP[k] = hacher(k, 2, 94) * 900; GX[k] = hacher(k, 3, 94) * (W + 80); }
export function creer() {
  if (!FOND) peindreFond();
  const t = new Toile(W, H);
  const FOULE = [...FOULE_H, ...FOULE_B];

  function image(temps) {
    t.copier(FOND);

    // La foule : une vague de chants qui balaie la tribune, les écharpes se
    // lèvent ; ailleurs ça sautille.
    const vague = ((temps * 140) % (W - LAT_X0 + 400)) - 200 + LAT_X0;
    const chant = Math.sin(temps * .9) > -.2;
    for (const p of FOULE) {
      const dv = Math.abs(p.x - vague);
      if (chant && dv < 70) { supporter(t, p, -1 - (Math.sin(temps * 9 + p.ph) > 0 ? 1 : 0), true); continue; }
      if (Math.sin(temps * 5 + p.ph * 3) > .8) supporter(t, p, -1);
    }

    // Le kop saute sur la grosse caisse du capo (deux coups par seconde) :
    // un rang sur deux, en alternance.
    const coup = temps * 2, phase = coup % 1, n = Math.floor(coup);
    if (phase < .3) {
      const saut = phase < .15 ? 2 : 1;
      for (const p of GENS_KOP) if (((p.r + n) & 1) === 0) supporter(t, p, -saut, p.bras || hacher(p.x, n, 171) < .2);
    }
    // le capo : bras au mégaphone qui harangue, bras à la mailloche qui frappe
    {
      const cx = CAPO[0], by = 213, frappe = phase < .5;
      const ep = (x0, y0, x1, y1, c) => { t.ligne(x0, y0, x1, y1, c); t.ligne(x0, y0 + 1, x1, y1 + 1, c); };
      // bras droit et mailloche
      const hx = frappe ? cx + 9 : cx + 8, hy = frappe ? by - 17 : by - 31;
      ep(cx + 6, by - 24, hx, hy, C.y1);
      const tx = frappe ? cx + 11 : cx + 14, ty = frappe ? by - 15 : by - 38;
      t.ligne(hx, hy, tx, ty, C.m6);
      balayerDisque(tx, ty, 1.6, (y, a, b) => t.hl(a, b, y, C.w4));
      if (frappe && phase < .12) for (const [dx, dy] of [[-1, -2], [-2, 0], [-1, 2]]) { t.pt(cx + 9 + dx * 3, by - 15 + dy * 3, C.w4); t.pt(cx + 9 + dx * 4, by - 15 + dy * 4, C.l3); }
      // bras gauche et mégaphone, levé vers le kop
      const meg = Math.sin(temps * 3) > 0;
      const ax = cx - 11, ay = meg ? by - 36 : by - 30;
      ep(cx - 6, by - 24, ax, ay + 3, C.y1);
      t.rect(ax - 4, ay - 3, 5, 5, C.w2); t.vl(ax - 5, ay - 4, ay + 2, C.w4); t.hl(ax - 5, ax, ay - 4, C.w4); t.pt(ax, ay + 2, C.w0);
    }

    // Drapeaux qui claquent.
    DRAPEAUX.forEach(([x, y, type], i) => drapeau(t, x, y, type, temps, i * 1.7));

    // La frange du tifo, qui ondule.
    for (let x = TIFO.x0; x <= TIFO.x1; x++) {
      const lg = 3 + Math.round(Math.sin(temps * 4 + x * .15) * 1.5 + 1);
      const c = ((x >> 2) & 1) ? C.w2 : C.r3;
      for (let j = 1; j <= lg; j++) t.pt(x, TIFO.y1 + j, j === lg ? C.n1 : c);
    }

    // Fumigènes : une flamme rouge vif, un halo, de la fumée qui dérive.
    FUMIS.forEach(([fx, fy], i) => {
      const plafond = fx < LAT_X0 ? 0 : TOIT + 2;
      const fl = .7 + Math.sin(temps * 23 + i) * .15 + hacher(Math.floor(temps * 20), i, 90) * .15;
      const px = t.px;
      for (let j = 0; j < HALO.length; j += 4) {
        const x = fx + HALO[j], y = fy + HALO[j + 1];
        if (x < 0 || x >= W) continue;
        const i = y * W + x;
        px[i] = PAL.teinter(px[i], HALO[j + 3] ? C.r5 : C.r4, fl * HALO[j + 2], x, y);
      }
      t.vl(fx, fy, fy + 6, C.m1); t.pt(fx - 1, fy + 6, C.p2); t.pt(fx + 1, fy + 6, C.p2);
      const hf = 3 + Math.round(hacher(Math.floor(temps * 18), i, 91) * 3);
      for (let j = 0; j < hf; j++) { t.pt(fx, fy - j, j < 2 ? C.w4 : C.y2); if (j < hf - 1) { t.pt(fx - 1, fy - j, C.r5); t.pt(fx + 1, fy - j, C.r4); } }
      for (let k = 0; k < 9; k++) {
        const age = ((temps * .6 + k / 9 + i * .13) % 1);
        const px = fx + age * 70 + Math.sin(age * 6 + i) * 6, py = fy - 6 - age * 90;
        const rr = 3 + age * 14, a = .75 * (1 - age);
        const cible = age < .25 ? C.r5 : age < .5 ? C.f3 : C.f2, b2 = (rr - 2) * (rr - 2), ka = a * .6;
        balayerDisque(Math.round(px), Math.round(py), rr, (y, x0, x1) => {
          if (y < plafond || y >= H) return;
          const dy2 = (y - py) * (y - py), ligne = y * W;
          if (x0 < 0) x0 = 0; if (x1 >= W) x1 = W - 1;
          for (let x = x0; x <= x1; x++) {
            const bord = (x - px) * (x - px) + dy2 > b2;
            if (bord && ((x + y) & 1)) continue;
            const i = ligne + x;
            t.px[i] = PAL.teinter(t.px[i], cible, bord ? ka : a, x, y);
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

    for (const L of LEDS) bandeauLED(t, temps, L);

    // Le chevalement au loin : son feu rouge d'obstacle qui clignote.
    if ((temps % 1.6) < .5) { t.pt(66, 14, C.r5); t.teinte(65, 14, PAL, C.r4, .5); t.teinte(67, 14, PAL, C.r4, .5); }

    // Le fanion de corner, qui claque.
    for (let i = 0; i < 9; i++) for (let j = 0; j < 7 - (i >> 1); j++) {
      const off = Math.round(Math.sin(temps * 8 - i * .6) * i * .25);
      t.pt(CORNER.x + 1 + i, CORNER.y - 30 + j + off, ((i >> 1) + (j >> 1)) & 1 ? C.w3 : C.r3);
    }

    // La caméra TV qui glisse sur son rail.
    cameraTV(t, temps);

    // Les gouttes qui tombent de la barre transversale.
    for (let k = 0; k < 7; k++) {
      const f = (k + .5) / 7, ph2 = (temps * 1.3 + hacher(k, 3, 97)) % 1;
      const x = Math.round(BUT.F1[0] + (BUT.N1[0] - BUT.F1[0]) * f), y0 = BUT.F1[1] + (BUT.N1[1] - BUT.F1[1]) * f + 2;
      const y = Math.round(y0 + ph2 * ph2 * 60);
      t.pt(x, y, C.l1); t.teinte(x, y - 1, PAL, C.l3, .5);
    }

    // Flashs d'appareils photo.
    for (let i = 0; i < 9; i++) {
      const n = Math.floor(temps * 5) * 7 + i;
      if (hacher(n, i, 92) > .45) continue;
      const x = Math.floor(hacher(n, 1, 93) * W), y = T_HAUT.y0 + 6 + Math.floor(hacher(n, 2, 93) * (T_BAS.y1 - T_HAUT.y0 - 20));
      if (x > 536 && x < 624) continue;
      if (x < KOP_X1 && y < TIFO.y1 + 6) continue;
      t.pt(x, y, C.w4);
      for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) t.pt(x + dx, y + dy, C.l1);
      for (const [dx, dy] of [[-2, 0], [2, 0], [0, -2], [0, 2]]) t.teinte(x + dx, y + dy, PAL, C.l1, .6);
    }

    // La pluie : des traits obliques, plus vifs dans les faisceaux.
    const px = t.px;
    for (let k = 0; k < NG; k++) {
      const y0 = ((temps * GV[k] + GP[k]) % 660) - 40;
      const x0 = GX[k] - (y0 * .18);
      const lg = 5 + (k % 4);
      for (let j = 0; j < lg; j++) {
        const x = (x0 + (y0 + j) * .18 + .5) | 0, y = (y0 + j + .5) | 0;
        if (x < 0 || x >= W || y < 0 || y >= H) continue;
        const i = y * W + x, f = MASQUE_FAISCEAU[i];
        px[i] = f > .15 ? PAL.teinter(px[i], C.w4, .5 + f * .4, x, y) : PAL.teinter(px[i], C.l3, y > SOL ? .14 : .22, x, y);
      }
    }
    // impacts sur la pelouse
    for (let k = 0; k < 100; k++) {
      const n = Math.floor(temps * 8) + k * 31;
      const x = Math.floor(hacher(n, k, 95) * W), y = SOL + 6 + Math.floor(hacher(n, k, 96) * (H - SOL - 6));
      t.teinte(x - 1, y, PAL, C.l3, .5); t.teinte(x + 1, y, PAL, C.l3, .5); t.teinte(x, y - 1, PAL, C.l3, .35);
    }
    return t;
  }
  return { image };
}
