// ---------------------------------------------------------------------------
// L'IMMEUBLE DU HÉROS, LA NUIT — cinématique d'ouverture, en pixel art HD.
//
// Aeropolis, 2 h du matin, il pleut. La Résidence Étoile au centre (béton
// gris-violet, dalles d'étage en saillie, cadre de néon cyan, enseigne rose),
// la ville derrière en deux rangs de tours, le trottoir de dalles puis la
// chaussée mouillée où l'on marche. Deux voitures de police garées, gyrophares
// allumés ; un ruban jaune barre l'entrée.
//
// LUMIÈRE (déclarée d'abord, tout en découle) :
//   1. le ciel de la ville : violet profond, rougi vers l'horizon par les
//      néons ; il éclaire les toits par le haut et pose un liseré magenta sur
//      l'arête gauche des tours ;
//   2. les sources chaudes basses : le hall d'entrée (ambre) et les deux
//      lampadaires — ce sont elles qui détachent la chaussée ;
//   3. les néons (enseigne rose, cadre cyan) : des halos courts, tramés ;
//   4. les gyrophares, rouge puis bleu : ils lavent tout leur quartier, sol,
//      voitures, façade. Chaque état est pré-calculé dans une copie du fond
//      (une zone par voiture) : à l'image, on recopie la bonne, rien d'autre.
// Le sol mouillé est la seule surface qui reflète : traînées verticales sous
// chaque source, flaques qui renvoient le ciel.
//
// MATIÈRES : béton banché (joints de panneaux, coulures sous les appuis),
// verre (reflet de ciel en diagonale), dalles de trottoir, granit de la
// bordure, bitume à gros grain, tôle blanche et bleue des voitures.
// ---------------------------------------------------------------------------
import { Toile, Palette, fbm, bruit, hacher, lisse, balayerDisque, balayerEllipse, glyphes3x5, ecrire3x5, largeur3x5 } from '../../render/pixelart.js';

const W = 960, H = 600;
const SOL = 320;                    // pied de la façade, haut du trottoir
const BORDURE = 380;                // la bordure du trottoir
const CHAUSSEE = 394;               // la chaussée commence
const IMM = { x0: 300, x1: 660, haut: 20 };
const PORTE = { x0: 425, x1: 535, haut: 200, bas: 316 };
const LAMPES = [{ x: 90, dir: 1 }, { x: 880, dir: -1 }];
const LAMPE_H = 172;
// Les voitures : centre, haut de la rampe lumineuse (les gyrophares de
// l'ancien décor étaient en [170, 426] et [800, 386]), sens du capot.
const VOITURES = [{ x: 170, y: 423, dir: 1, zone: [0, 236, 476, 600], ph: 0 }, { x: 800, y: 383, dir: -1, zone: [484, 196, 960, 600], ph: .37 }];
const LUNE = { x: 822, y: 58, r: 19 };

const PAL = new Palette({
  // Ciel de la ville
  k0: '#06041a', k1: '#0c0824', k2: '#140d32', k3: '#1e1242', k4: '#2c174e', k5: '#3f1c58', k6: '#58225e', k7: '#782c62', k8: '#9a3a66',
  n1: '#2a1d48', n2: '#3a2858', n3: '#4e3468',
  s1: '#5a4c8a', s2: '#a89cd0', s3: '#ffffff',
  m1: '#3a2c5c', m2: '#a898c8', m3: '#d8ccec', m4: '#fff6ff',
  // Tours du fond
  b0: '#08061a', b1: '#0e0a22', b2: '#15102c', b3: '#1d1638', b4: '#281e48', b5: '#3a2a5a',
  // Béton de la résidence
  f0: '#09080f', f1: '#13111c', f2: '#1c1928', f3: '#262234', f4: '#322d42', f5: '#403a52', f6: '#524a66', f7: '#6a6080', f8: '#887ea0',
  // Verre
  v0: '#0a0f1e', v1: '#111a30', v2: '#1a2846', v3: '#2a3e62', v4: '#44608a', v5: '#7090b8',
  // Ambre (hall, fenêtres, lampadaires)
  a0: '#2a160e', a1: '#4a2816', a2: '#84461e', a3: '#c4702a', a4: '#f0a040', a5: '#ffd070', a6: '#fff0c0',
  // Télé
  t1: '#16305a', t2: '#2e64b0', t3: '#86c0ff',
  // Néon rose, cyan, violet
  p1: '#3e0e2c', p2: '#8a1c52', p3: '#e85a88', p4: '#ffa8c4', p5: '#ffe6f0',
  c1: '#0a3444', c2: '#10708a', c3: '#30d8f8', c4: '#a4f2ff', c5: '#e6feff',
  u1: '#28124c', u2: '#6428a8', u3: '#b058f8', u4: '#e0b8ff',
  // Gyrophares
  r1: '#420a16', r2: '#a0182a', r3: '#ff2a3a', r4: '#ff9aa4', r5: '#ffe0e4',
  g1: '#0a1846', g2: '#1a40aa', g3: '#2a6aff', g4: '#98beff', g5: '#e0ecff',
  // Tôle blanche des voitures
  w0: '#3a3e50', w1: '#5a6074', w2: '#8a92a8', w3: '#b8c0d4', w4: '#e4eaf6',
  // Bitume mouillé
  e0: '#040309', e1: '#09080f', e2: '#0f0d18', e3: '#151321', e4: '#1c192b', e5: '#252137', e6: '#322c48', e7: '#463e60',
  // Dalles et granit
  d0: '#0f0d16', d1: '#191622', d2: '#221e2d', d3: '#2c2739', d4: '#383246', d5: '#463f56', d6: '#5a526c', d7: '#746b88',
  // Ruban, métal, plante
  j1: '#4a3a0c', j2: '#b89418', j3: '#f8d030', j4: '#fff0a0',
  l1: '#16151e', l2: '#262532', l3: '#3e3c4e', l4: '#5e5c70', l5: '#8a889c',
  h1: '#0e2418', h2: '#1c4a2c', h3: '#2e7040',
  // Pluie
  q1: '#4a5482', q2: '#7a86b6', q3: '#b4c0e4'
});
const C = PAL.c;
const CIEL = PAL.sous(['k0', 'k1', 'k2', 'k3', 'k4', 'k5', 'k6', 'k7', 'k8', 'n1', 'n2', 'n3']);
const TOURS = PAL.sous(['b0', 'b1', 'b2', 'b3', 'b4', 'b5', 'k5', 'k6']);
const BETON = PAL.sous(['f1', 'f2', 'f3', 'f4', 'f5', 'f6', 'f7', 'a2', 'p1', 'p2', 'c1']);
const VERRE = PAL.sous(['v0', 'v1', 'v2', 'v3', 'v4', 'v5']);
const BITUME = PAL.sous(['e0', 'e1', 'e2', 'e3', 'e4', 'e5', 'e6', 'e7']);
const DALLE = PAL.sous(['d0', 'd1', 'd2', 'd3', 'd4', 'd5', 'd6', 'd7']);
const AMBRE = PAL.sous(['a0', 'a1', 'a2', 'a3', 'a4', 'a5', 'a6']);

// ---------------------------------------------------------------------------
// Outils
// ---------------------------------------------------------------------------
function halo(t, cx, cy, rx, ry, cible, k, p = 1.5) {
  const x0 = Math.floor(cx - rx), x1 = Math.ceil(cx + rx), y0 = Math.floor(cy - ry), y1 = Math.ceil(cy + ry);
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const d = Math.hypot((x - cx) / rx, (y - cy) / ry);
    if (d < 1) t.teinte(x, y, PAL, cible, k * (1 - d) ** p);
  }
}
// Un texte en néon : halo tramé, tube, cœur clair. Renvoie les pixels du tube,
// lettre par lettre, pour le faire grésiller.
function neon(t, texte, x0, y0, s, tube, coeur, cHalo, kHalo = .4, rayon = 5) {
  const pts = [];
  const larg = glyphes3x5(texte, (gx, gy) => pts.push(gx, gy));
  const L = larg * s, Hh = 5 * s, ox = x0 - rayon, oy = y0 - rayon, mw = L + 2 * rayon, mh = Hh + 2 * rayon;
  const m = new Uint8Array(mw * mh);
  for (let i = 0; i < pts.length; i += 2) for (let j = 0; j < s; j++) for (let k = 0; k < s; k++) m[(pts[i + 1] * s + j + rayon) * mw + pts[i] * s + k + rayon] = 1;
  for (let y = 0; y < mh; y++) for (let x = 0; x < mw; x++) {
    if (m[y * mw + x]) continue;
    let d = 99;
    for (let dy = -rayon; dy <= rayon; dy++) for (let dx = -rayon; dx <= rayon; dx++) {
      const xx = x + dx, yy = y + dy;
      if (xx >= 0 && yy >= 0 && xx < mw && yy < mh && m[yy * mw + xx]) d = Math.min(d, Math.hypot(dx, dy));
    }
    if (d <= 1.01) t.pt(ox + x, oy + y, C.f0);
    else if (d < rayon) t.teinte(ox + x, oy + y, PAL, cHalo, kHalo * (1 - d / rayon) ** 1.2);
  }
  const lettres = [];
  for (let y = 0; y < mh; y++) for (let x = 0; x < mw; x++) {
    if (!m[y * mw + x]) continue;
    const plein = (a, b) => a >= 0 && b >= 0 && a < mw && b < mh && m[b * mw + a];
    const interieur = s >= 3 && plein(x - 1, y) && plein(x + 1, y) && plein(x, y - 1) && plein(x, y + 1);
    const c = interieur ? coeur : tube;
    t.pt(ox + x, oy + y, c);
    const li = Math.floor((x - rayon) / (4 * s));
    (lettres[li] = lettres[li] || []).push(ox + x, oy + y, c);
  }
  return { lettres, x0, larg: L };
}

// ---------------------------------------------------------------------------
// 1. Le ciel
// ---------------------------------------------------------------------------
function couleurCiel(x, y) {
  const k = Math.max(0, y / SOL);
  const bas = Math.pow(k, 4);
  let r = 7 + 26 * k * k + 110 * bas, g = 4 + 10 * k * k + 20 * bas, b = 26 + 34 * k * k + 46 * bas;
  // Nuages de pluie, bas et lourds, éclairés par en dessous par la ville.
  const n = fbm(x * .005 + 3, y * .02, 5, 21) + (fbm(x * .02, y * .05, 3, 22) - .5) * .25;
  const nu = lisse(.46, .72, n) * lisse(0, 60, y);
  const lit = .25 + .75 * k;
  r = r * (1 - nu * .7) + (34 + 52 * lit) * nu * .7;
  g = g * (1 - nu * .7) + (22 + 26 * lit) * nu * .7;
  b = b * (1 - nu * .7) + (56 + 44 * lit) * nu * .7;
  // Lune voilée.
  const dl = Math.hypot(x - LUNE.x, y - LUNE.y);
  const hl = Math.exp(-((dl - LUNE.r) ** 2) / (2 * 26 * 26)) * (dl > LUNE.r ? 1 : 0);
  r += 40 * hl * (1 - nu * .5); g += 30 * hl * (1 - nu * .5); b += 60 * hl * (1 - nu * .5);
  return [r, g, b, nu];
}
function peindreCiel(t) {
  for (let y = 0; y < SOL; y++) for (let x = 0; x < W; x++) {
    const [r, g, b] = couleurCiel(x, y);
    t.px[y * W + x] = CIEL.tramer(r, g, b, x, y, 1.6);
  }
  // Quelques étoiles dans les trouées.
  for (let i = 0; i < 160; i++) {
    const x = (hacher(i, 1, 4) * W) | 0, y = (hacher(i, 2, 4) * 130) | 0;
    if (couleurCiel(x, y)[3] > .15) continue;
    const v = hacher(i, 3, 4);
    t.pt(x, y, v > .9 ? C.s3 : v > .55 ? C.s2 : C.s1);
    if (v > .96) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) t.pt(x + dx, y + dy, C.s1);
  }
  // La lune et ses mers, le bas grignoté par un nuage.
  balayerDisque(LUNE.x, LUNE.y, LUNE.r + 1, (y, a, b) => t.hl(a, b, y, C.m1));
  balayerDisque(LUNE.x, LUNE.y, LUNE.r, (y, a, b) => {
    for (let x = a; x <= b; x++) {
      const dx = x - LUNE.x, dy = y - LUNE.y, d = Math.hypot(dx, dy) / LUNE.r;
      const mer = fbm(x * .12, y * .12, 3, 31) > .56;
      const lum = -dx * .5 - dy * .7;
      let c = lum > 6 ? C.m4 : lum > -8 ? C.m3 : C.m2;
      if (mer) c = c === C.m4 ? C.m3 : C.m2;
      if (d > .9 && lum < -4) c = C.m2;
      t.pt(x, y, c);
    }
  });
  for (const [dx, dy, r] of [[-7, -3, 3], [5, 7, 2], [8, -6, 1]]) {
    balayerDisque(LUNE.x + dx, LUNE.y + dy, r, (y, a, b) => { for (let x = a; x <= b; x++) t.pt(x, y, x - (LUNE.x + dx) + y - (LUNE.y + dy) > 0 ? C.m3 : C.m2); });
  }
  for (let y = LUNE.y + 6; y < LUNE.y + 22; y++) for (let x = LUNE.x - 30; x < LUNE.x + 34; x++) {
    const n = fbm(x * .06, y * .2, 3, 33) + (y - LUNE.y - 6) * .03;
    if (n > .58) t.pt(x, y, CIEL.tramer(38 + (n - .58) * 40, 26, 64 + (n - .58) * 30, x, y, 1.5));
    else if (n > .54) t.pt(x, y, C.n3);
  }
}

// ---------------------------------------------------------------------------
// 2. La ville derrière : deux rangs de tours
// ---------------------------------------------------------------------------
const TOURS_LOIN = [], TOURS_PRES = [], ANTENNES = [];
{
  let x = -12, i = 0;
  while (x < W + 10) {
    const l = 26 + Math.round(hacher(i, 1, 51) * 40), h = 130 + Math.round(hacher(i, 2, 51) * 150);
    TOURS_LOIN.push({ x, l, top: SOL - h, i });
    x += l + Math.round(hacher(i, 3, 51) * 3); i++;
  }
  x = -20; i = 0;
  while (x < W + 10) {
    const l = 54 + Math.round(hacher(i, 1, 52) * 56), h = 84 + Math.round(hacher(i, 2, 52) * 120);
    const tr = { x, l, top: SOL - h, i, toit: hacher(i, 4, 52) };
    TOURS_PRES.push(tr);
    if (tr.toit > .62) ANTENNES.push({ x: x + Math.round(l * (.3 + hacher(i, 5, 52) * .4)), y: tr.top - 22 - Math.round(hacher(i, 6, 52) * 16), ph: hacher(i, 7, 52) * 6 });
    x += l + 6 + Math.round(hacher(i, 3, 52) * 10); i++;
  }
}
function peindreVille(t) {
  // Rang lointain : silhouettes noyées dans la brume rose de la ville.
  for (const tr of TOURS_LOIN) {
    for (let y = tr.top; y < SOL; y++) for (let x = tr.x; x < tr.x + tr.l; x++) {
      if (x < 0 || x >= W) continue;
      const k = (y - tr.top) / (SOL - tr.top);
      const brume = Math.pow(Math.min(1, (y - 120) / 200), 2) * (y > 120 ? 1 : 0);
      let r = 20 + 40 * brume, g = 14 + 14 * brume, b = 40 + 34 * brume;
      if (x === tr.x) { r += 14; g += 6; b += 18; }
      if (x === tr.x + tr.l - 1) { r *= .7; g *= .7; b *= .7; }
      t.px[y * W + x] = TOURS.tramer(r, g, b, x, y, 2);
      // Fenêtres : de minuscules points, peu allumés.
      if ((x - tr.x) % 4 === 2 && (y - tr.top) % 6 === 4 && x < tr.x + tr.l - 2 && y < SOL - 4) {
        const v = hacher(x, y, 53);
        if (v < .16) t.px[y * W + x] = v < .02 ? C.c2 : v < .04 ? C.p2 : v < .11 ? C.a2 : C.a3;
      }
      if (k < 0) break;
    }
    t.hl(tr.x, tr.x + tr.l - 1, tr.top, C.b5);
  }
  // Rang proche : arête gauche frappée de magenta, fenêtres encadrées.
  for (const tr of TOURS_PRES) {
    for (let y = tr.top; y < SOL; y++) for (let x = tr.x; x < tr.x + tr.l; x++) {
      if (x < 0 || x >= W) continue;
      const bx = x - tr.x;
      const brume = Math.pow(Math.max(0, (y - 180) / 140), 2);
      let r = 13 + 22 * brume, g = 10 + 8 * brume, b = 28 + 18 * brume;
      const g2 = fbm(x * .2, y * .05, 2, 54);
      r += (g2 - .5) * 6; g += (g2 - .5) * 4; b += (g2 - .5) * 8;
      let c = TOURS.tramer(r, g, b, x, y, 2);
      if (bx === 0) c = y - tr.top < 3 ? C.k8 : C.k6;
      else if (bx === 1) c = C.b5;
      else if (bx === tr.l - 1) c = C.b0;
      t.px[y * W + x] = c;
    }
    // corniche
    t.hl(tr.x, tr.x + tr.l - 1, tr.top, C.k7); t.hl(tr.x, tr.x + tr.l - 1, tr.top + 1, C.b5); t.hl(tr.x + 1, tr.x + tr.l - 2, tr.top + 2, C.b0);
    // fenêtres en grille
    const pasx = 9, pasy = 12;
    for (let y = tr.top + 8; y < SOL - 10; y += pasy) for (let x = tr.x + 5; x < tr.x + tr.l - 7; x += pasx) {
      const v = hacher(x, y, 55);
      const etat = v < .2 ? 'chaud' : v < .27 ? 'froid' : v < .3 ? 'rose' : 'noir';
      for (let j = 0; j < 6; j++) for (let i = 0; i < 5; i++) {
        let c;
        if (etat === 'noir') c = j === 0 ? C.b3 : (i + j) % 7 === 0 ? C.b3 : C.b1;
        else if (etat === 'chaud') c = j < 2 ? C.a5 : i === 0 ? C.a2 : C.a4;
        else if (etat === 'froid') c = j < 2 ? C.t3 : i === 0 ? C.t1 : C.t2;
        else c = j < 2 ? C.p4 : C.p3;
        if (etat !== 'noir' && hacher(x + i, y + j, 56) < .15 && j > 2) c = etat === 'chaud' ? C.a2 : etat === 'froid' ? C.t1 : C.p2;
        t.pt(x + i, y + j, c);
      }
      t.hl(x - 1, x + 5, y + 6, C.b4);
      if (etat === 'chaud') for (let j = -2; j < 9; j++) for (let i = -2; i < 7; i++) if (i < 0 || i > 4 || j < 0 || j > 6) t.teinte(x + i, y + j, PAL, C.a3, .18);
    }
    // toits : château d'eau, climatiseurs, antennes
    const cx = tr.x + Math.round(tr.l * .3);
    if (tr.toit < .3) {
      const y0 = tr.top - 16;
      for (const lx of [cx + 2, cx + 16]) t.vl(lx, y0 + 10, tr.top - 1, C.b0);
      for (let y = y0; y < y0 + 11; y++) for (let x = cx; x < cx + 20; x++) t.pt(x, y, x === cx ? C.k6 : (x - cx) % 4 === 3 ? C.b1 : C.b3);
      for (let k = 0; k < 5; k++) t.hl(cx + k, cx + 19 - k, y0 - 1 - k, k === 4 ? C.k7 : C.b2);
    } else if (tr.toit < .62) {
      t.rect(cx, tr.top - 7, 14, 7, C.b2); t.hl(cx, cx + 13, tr.top - 7, C.k6);
      for (let k = 2; k < 13; k += 3) t.vl(cx + k, tr.top - 5, tr.top - 2, C.b0);
    }
  }
  for (const a of ANTENNES) {
    const base = TOURS_PRES.find(tr => a.x >= tr.x && a.x < tr.x + tr.l).top;
    t.vl(a.x, a.y, base, C.b0); t.vl(a.x + 1, a.y + 4, base, C.b3);
    for (let y = a.y + 6; y < base; y += 6) t.hl(a.x - 2, a.x + 3, y, C.b1);
  }
  // Enseignes des tours proches : HOTEL vertical (cyan), BAR (rose), 24H (violet).
  const ens = [];
  {
    const x = 214, y0 = 160;
    t.rect(x - 5, y0 - 5, 19, 94, C.f0); t.rect(x - 4, y0 - 4, 17, 92, C.b1);
    for (let k = 0; k < 5; k++) ens.push(neon(t, 'HOTEL'[k], x, y0 + k * 18, 3, C.c3, C.c5, C.c3, .35, 4));
  }
  {
    const x = 712, y0 = 218;
    t.rect(x - 4, y0 - 4, 52, 21, C.f0); t.rect(x - 3, y0 - 3, 50, 19, C.b1);
    ens.push(neon(t, 'BAR', x + 2, y0 + 1, 3, C.p3, C.p5, C.p3, .4, 6));
  }
  {
    const x = 902, y0 = 150;
    t.rect(x - 3, y0 - 3, 35, 15, C.f0);
    ens.push(neon(t, '24H', x, y0, 2, C.u3, C.u4, C.u3, .4, 5));
  }
  return ens;
}

// ---------------------------------------------------------------------------
// 3. La Résidence Étoile
// ---------------------------------------------------------------------------
const FEN = [];   // fenêtres : x, y, état
for (let r = 0; r < 4; r++) for (let c = 0; c < 8; c++) {
  const v = hacher(c, r, 61);
  let etat = v < .3 ? 'chaud' : v < .38 ? 'tv' : 'noir';
  if (r === 2 && c === 5) etat = 'heros';
  FEN.push({ x: 320 + 44 * c, y: 60 + 32 * r, l: 28, h: 20, etat, r, c });
}
const HEROS = FEN.find(f => f.etat === 'heros');
const TELE = FEN.filter(f => f.etat === 'tv');

function couleurBeton(x, y) {
  const bx = x - IMM.x0;
  const panneau = Math.floor((bx + 33) / 44), etage = Math.floor((y - 4) / 32);
  let v = 46 + (hacher(panneau, etage, 62) - .5) * 6 + (fbm(x * .09, y * .09, 3, 63) - .5) * 10;
  // coulures de pluie sous les appuis
  const coul = fbm(x * .35, y * .015, 2, 64);
  if (coul > .62) v -= (coul - .62) * 40;
  // la lumière : plus sombre en haut, réchauffée par le hall en bas
  v *= .72 + .28 * (y / SOL);
  let r = v * .92, g = v * .86, b = v * 1.18;
  const chaud = Math.exp(-(((x - 480) / 120) ** 2) - (((y - 300) / 70) ** 2));
  r += 46 * chaud; g += 22 * chaud; b -= 4 * chaud;
  // l'enseigne rose rosit le haut
  const rose = Math.exp(-(((x - 480) / 140) ** 2) - (((y - 40) / 34) ** 2));
  r += 30 * rose; g += 2 * rose; b += 16 * rose;
  if ((bx + 33) % 44 === 0) { r *= .6; g *= .6; b *= .6; }
  return [r, g, b];
}

function fenetre(t, f) {
  const { x, y, l, h, etat } = f;
  for (let j = 0; j < h; j++) for (let i = 0; i < l; i++) {
    let c;
    const u = j / h;
    if (etat === 'chaud') {
      // rideaux à plis sur les côtés, lampe au plafond, meubles en ombre
      const rid = i < 5 || i >= l - 5;
      if (rid) c = (i % 2) ? (u < .2 ? C.a4 : C.a3) : C.a2;
      else c = AMBRE.tramer(255 - u * 60, 190 - u * 90, 90 - u * 50, x + i, y + j, 2);
      if (!rid && j > h - 6 && (hacher(x, i >> 2, 65) > .5)) c = C.a1;
    } else if (etat === 'tv') {
      c = VERRE.tramer(14 + u * 6, 24 + u * 10, 48 + u * 20, x + i, y + j, 2);
      if (i > l * .5 && j > h * .45) c = u > .8 ? C.t1 : C.t2;
    } else if (etat === 'heros') {
      c = VERRE.tramer(30, 44, 78, x + i, y + j, 2);
    } else {
      // vitre noire : le ciel s'y reflète en biais
      c = VERRE.tramer(12 + (1 - u) * 26, 18 + (1 - u) * 28, 36 + (1 - u) * 46, x + i, y + j, 2);
      const d = (i + j * .8 + (x % 7)) % 23;
      if (d < 2) c = C.v4; else if (d < 4) c = C.v3;
    }
    if (i === Math.floor(l / 2) && etat !== 'chaud') c = C.f1;
    if (j === Math.floor(h * .55) && etat !== 'chaud') c = C.f2;
    t.pt(x + i, y + j, c);
  }
  // cadre, appui, linteau
  t.hl(x - 1, x + l, y - 1, C.f0); t.vl(x - 1, y, y + h, C.f0); t.vl(x + l, y, y + h, C.f1);
  t.hl(x - 2, x + l + 1, y + h, C.f7); t.hl(x - 2, x + l + 1, y + h + 1, C.f2);
  if (etat === 'chaud') for (let j = -5; j < h + 6; j++) for (let i = -5; i < l + 5; i++) {
    if (i >= -1 && i <= l && j >= -1 && j <= h + 1) continue;
    const d = Math.max(-1 - i, i - l, -1 - j, j - h - 1);
    t.teinte(x + i, y + j, PAL, C.a3, .22 * (1 - d / 5));
  }
  // plante ou climatiseur sur certains appuis
  const v = hacher(f.c, f.r, 66);
  if (v < .18) { t.rect(x + 3, y + h - 4, 7, 4, C.a1); for (let k = 0; k < 7; k++) t.pt(x + 3 + k, y + h - 5 - (k % 3), k % 2 ? C.h2 : C.h3); }
  else if (v > .86) { t.rect(x + l - 12, y + h + 2, 12, 6, C.f5); t.hl(x + l - 12, x + l - 1, y + h + 2, C.f7); for (let k = 1; k < 11; k += 2) t.pt(x + l - 12 + k, y + h + 4, C.f2); t.hl(x + l - 12, x + l - 1, y + h + 7, C.f0); }
}

let ENSEIGNE = null;
function peindreImmeuble(t) {
  const { x0, x1, haut } = IMM;
  // ombre portée de la tour sur la ville, à droite
  for (let y = haut; y < SOL; y++) for (let x = x1; x < x1 + 10; x++) t.teinte(x, y, PAL, C.k0, .45 * (1 - (x - x1) / 10));
  for (let y = haut; y < SOL; y++) for (let x = x0; x < x1; x++) {
    const [r, g, b] = couleurBeton(x, y);
    t.px[y * W + x] = BETON.tramer(r, g, b, x, y, 2);
  }
  // acrotère
  t.hl(x0 - 2, x1 + 1, haut - 3, C.f0); t.hl(x0 - 2, x1 + 1, haut - 2, C.f7); t.hl(x0 - 2, x1 + 1, haut - 1, C.f5);
  // dalles d'étage en saillie, éclairées par-dessus
  for (let r = 0; r < 3; r++) {
    const y = 85 + 32 * r;
    t.hl(x0, x1 - 1, y, C.f7); t.hl(x0, x1 - 1, y + 1, C.f5); t.hl(x0, x1 - 1, y + 2, C.f3); t.hl(x0, x1 - 1, y + 3, C.f1);
  }
  // le bandeau de l'enseigne
  t.rect(380, 26, 200, 26, C.f0); t.rect(381, 27, 198, 24, C.f1);
  for (let x = 384; x < 578; x += 12) t.pt(x, 49, C.f3);
  for (const f of FEN) fenetre(t, f);
  // la dalle du premier étage et le rez-de-chaussée
  t.hl(x0 - 3, x1 + 2, 182, C.f8); t.hl(x0 - 3, x1 + 2, 183, C.f6); t.rect(x0 - 3, 184, x1 - x0 + 6, 4, C.f4); t.hl(x0 - 3, x1 + 2, 188, C.f2); t.hl(x0 - 3, x1 + 2, 189, C.f0);
  for (let y = 190; y < 196; y++) t.hl(x0, x1 - 1, y, y < 192 ? C.f1 : C.f2);
  // vitrages du hall de part et d'autre
  for (const [vx0, vx1] of [[316, 410], [550, 644]]) {
    for (let y = 204; y < 300; y++) for (let x = vx0; x < vx1; x++) {
      const u = (y - 204) / 96, cote = vx0 < 480 ? (x - vx0) / (vx1 - vx0) : 1 - (x - vx0) / (vx1 - vx0);
      let c = VERRE.tramer(14 + u * 10 + cote * 30, 18 + u * 8 + cote * 16, 34 + u * 10 + cote * 8, x, y, 2);
      const d = (x - vx0 + (y - 204) * .9) % 37;
      if (d < 1.5) c = C.v4; else if (d < 3) c = C.v3;
      if ((x - vx0) % 31 === 15 && y > 207 && y < 211) c = y === 208 ? C.a5 : C.a3;
      if (y > 286 && hacher(x >> 3, 1, 87) > .55) c = y === 287 ? C.a2 : C.a1;
      if ((x - vx0) % 31 === 0 || y === 252) c = C.f3;
      t.pt(x, y, c);
    }
    t.hl(vx0 - 1, vx1, 203, C.f0); t.hl(vx0 - 1, vx1, 300, C.f6);
  }
  // socle de pierre sombre
  for (let y = 301; y < SOL; y++) for (let x = x0; x < x1; x++) {
    const v = 30 + (fbm(x * .2, y * .2, 2, 67) - .5) * 10 - (y - 301) * .4;
    t.px[y * W + x] = DALLE.tramer(v * .95, v * .9, v * 1.15, x, y, 2);
    if ((x - x0) % 30 === 0) t.px[y * W + x] = C.d1;
  }
  t.hl(x0, x1 - 1, 301, C.d6);
  // le hall : lumière chaude, boîtes aux lettres, plante, carrelage
  const P = PORTE;
  for (let y = P.haut; y < P.bas; y++) for (let x = P.x0; x < P.x1; x++) {
    const u = (y - P.haut) / (P.bas - P.haut), dx = Math.abs(x + .5 - 480) / 50;
    let c = AMBRE.tramer(250 - u * 30 - dx * 40, 196 - u * 60 - dx * 40, 110 - u * 50 - dx * 30, x, y, 2);
    if (y > P.bas - 14) c = ((x >> 3) + (y >> 2)) & 1 ? C.a3 : C.a4;
    if (x < 456 && x > 432 && y > 228 && y < 272) c = ((y - 228) % 8 === 0 || (x - 432) % 6 === 0) ? C.a1 : (y - 228) % 8 === 1 ? C.a3 : C.a2;
    if (x > 504 && x < 524 && y > 286 && y < P.bas - 14) c = y > 300 ? C.a1 : C.a2;
    if (x > 498 && x < 530 && y > 246 && y <= 286) { const d = Math.hypot((x - 514) / 15, (y - 270) / 22); if (d < 1 && fbm(x * .3, y * .3, 2, 68) > .42) c = d > .7 ? C.h1 : fbm(x * .5, y * .5, 2, 69) > .5 ? C.h3 : C.h2; }
    if (y > 206 && y < 212 && x > 470 && x < 490) c = y === 207 ? C.a6 : C.a5;
    t.pt(x, y, c);
  }
  // les deux battants vitrés : montants, poignées, reflet
  for (let y = P.haut; y < P.bas; y++) {
    for (const x of [P.x0, P.x0 + 1, P.x1 - 2, P.x1 - 1, 479, 480]) t.pt(x, y, x === 480 || x === P.x0 + 1 ? C.f6 : C.f2);
    if (y > 244 && y < 284) { t.pt(474, y, C.w3); t.pt(475, y, C.w1); t.pt(485, y, C.w3); t.pt(486, y, C.w1); }
  }
  for (let y = P.haut; y < P.bas; y++) for (let x = P.x0 + 2; x < P.x1 - 2; x++) {
    const d = (x - P.x0 + (y - P.haut) * .7) % 41;
    if (d < 2) t.teinte(x, y, PAL, C.a6, .5);
  }
  t.hl(P.x0 - 2, P.x1 + 1, P.haut - 2, C.f0); t.hl(P.x0 - 2, P.x1 + 1, P.haut - 1, C.f5);
  // la marquise, ses spots, la lumière qui tombe
  for (const sx of [440, 480, 520]) { t.hl(sx - 2, sx + 2, 196, C.a5); t.pt(sx, 196, C.a6); }
  for (let y = 196; y < 330; y++) for (let x = 380; x < 580; x++) {
    if (x >= P.x0 && x < P.x1 && y >= P.haut && y < P.bas) continue;
    const d = Math.hypot((x - 480) / 95, (y - 300) / 46);
    if (d < 1) t.teinte(x, y, PAL, C.a4, .35 * (1 - d) ** 1.3);
  }
  // plaque du numéro (7) et interphone
  t.rect(538, 226, 10, 11, C.f0); t.rect(539, 227, 8, 9, C.a1);
  ecrire3x5(t, '7', 542, 229, C.a5);
  t.rect(413, 236, 9, 16, C.f0); t.rect(414, 237, 7, 14, C.f4);
  for (let k = 0; k < 4; k++) t.hl(416, 418, 239 + k * 3, C.f7);
  // marches
  for (let k = 0; k < 2; k++) {
    const y = P.bas + k * 2;
    t.hl(P.x0 - 6 - k * 6, P.x1 + 5 + k * 6, y, C.d6); t.hl(P.x0 - 6 - k * 6, P.x1 + 5 + k * 6, y + 1, C.d3);
  }
  // le cadre de néon cyan : arêtes et acrotère
  const tubeV = x => { for (let y = haut; y < 182; y++) { t.pt(x, y, C.c3); t.pt(x + 1, y, C.c4); } };
  for (let y = haut - 6; y < 186; y++) for (let x = x0 - 7; x < x0 + 9; x++) t.teinte(x, y, PAL, C.c3, .34 * (1 - Math.abs(x - x0 - .5) / 8));
  for (let y = haut - 6; y < 186; y++) for (let x = x1 - 9; x < x1 + 7; x++) t.teinte(x, y, PAL, C.c3, .34 * (1 - Math.abs(x - x1 + 1.5) / 8));
  for (let y = haut - 8; y < haut + 8; y++) for (let x = x0; x < x1; x++) t.teinte(x, y, PAL, C.c3, .3 * (1 - Math.abs(y - haut) / 8));
  tubeV(x0); tubeV(x1 - 2);
  t.hl(x0, x1 - 1, haut, C.c4); t.hl(x0, x1 - 1, haut + 1, C.c3);
  // l'enseigne rose
  ENSEIGNE = neon(t, 'RESIDENCE ETOILE', 386, 32, 3, C.p3, C.p5, C.p3, .45, 6);
  // l'étoile au bout de l'enseigne
  const ex = 568, ey = 39;
  for (const [dx, dy] of [[0, -5], [0, -4], [0, -3], [0, 3], [0, 4], [0, 5], [-5, 0], [-4, 0], [-3, 0], [3, 0], [4, 0], [5, 0], [-2, -2], [2, -2], [-2, 2], [2, 2]]) t.pt(ex + dx, ey + dy, C.p3);
  balayerDisque(ex, ey, 2, (y, a, b) => t.hl(a, b, y, C.p5));
}

// ---------------------------------------------------------------------------
// 4. Le sol : trottoir de dalles, bordure de granit, chaussée mouillée
// ---------------------------------------------------------------------------
const RANGS = [SOL, 333, 347, 362, BORDURE];
const FLAQUES = [
  { x: 262, y: 356, rx: 34, ry: 5 }, { x: 640, y: 370, rx: 24, ry: 4 },
  { x: 330, y: 540, rx: 70, ry: 11 }, { x: 560, y: 470, rx: 52, ry: 8 }, { x: 760, y: 560, rx: 58, ry: 9 },
  { x: 90, y: 560, rx: 46, ry: 8 }, { x: 470, y: 590, rx: 64, ry: 9 }, { x: 900, y: 480, rx: 40, ry: 7 }
];
function dansFlaque(x, y) {
  for (const f of FLAQUES) {
    const d = ((x - f.x) / f.rx) ** 2 + ((y - f.y) / f.ry) ** 2 + (fbm(x * .07, y * .15, 2, 71) - .5) * .8;
    if (d < 1) return { f, d };
  }
  return null;
}
// Les sources qui se reflètent dans le sol mouillé : x, largeur, couleur, force, longueur.
const REFLETS = [
  { x: 480, l: 44, c: 'a4', k: .55, y0: SOL, len: 170 },
  { x: 480, l: 90, c: 'p3', k: .22, y0: CHAUSSEE, len: 120 },
  { x: 124, l: 12, c: 'a5', k: .5, y0: BORDURE, len: 150 },
  { x: 846, l: 12, c: 'a5', k: .5, y0: BORDURE, len: 150 },
  { x: 301, l: 6, c: 'c3', k: .4, y0: SOL, len: 110 },
  { x: 658, l: 6, c: 'c3', k: .4, y0: SOL, len: 110 },
  { x: 220, l: 10, c: 'c3', k: .25, y0: CHAUSSEE, len: 90 },
  { x: 736, l: 22, c: 'p3', k: .25, y0: CHAUSSEE, len: 90 }
];
function peindreSol(t) {
  // trottoir
  for (let y = SOL; y < BORDURE; y++) {
    let rang = 0; while (y >= RANGS[rang + 1]) rang++;
    const h = RANGS[rang + 1] - RANGS[rang], jy = y - RANGS[rang];
    const larg = 36 + rang * 4, dec = rang % 2 ? larg / 2 : 0;
    for (let x = 0; x < W; x++) {
      const col = Math.floor((x + dec) / larg);
      const joint = jy === 0 || (x + dec) % larg === 0;
      let v = 40 + (hacher(col, rang, 72) - .5) * 8 + (fbm(x * .15, y * .3, 2, 73) - .5) * 8 + (y - SOL) * .08;
      if (jy === 1) v += 6;
      if (y < SOL + 3) v -= (3 - (y - SOL)) * 6;
      let r = v * .9, g = v * .85, b = v * 1.16;
      if (joint) { r *= .55; g *= .55; b *= .6; }
      t.px[y * W + x] = DALLE.tramer(r, g, b, x, y, 2);
    }
  }
  // bordure de granit
  for (let y = BORDURE; y < CHAUSSEE; y++) for (let x = 0; x < W; x++) {
    const k = y - BORDURE;
    let c;
    if (k === 0) c = C.d7; else if (k === 1) c = C.d6; else if (k < 10) {
      const v = 30 - k * 1.2 + (fbm(x * .2, y * .5, 2, 74) - .5) * 8;
      c = DALLE.tramer(v * .9, v * .86, v * 1.14, x, y, 2);
      if (x % 64 === 0) c = C.d0;
    } else if (k === 10) c = C.e0; else if (k === 11) c = ((x >> 1) & 3) ? C.e5 : C.e6; else c = C.e1;
    t.px[y * W + x] = c;
  }
  // chaussée : bitume à gros grain, rapiéçages, fissures
  for (let y = CHAUSSEE; y < H; y++) for (let x = 0; x < W; x++) {
    const g1 = hacher(x, y, 75), g2 = fbm(x * .25, y * .35, 2, 76), g3 = fbm(x * .02, y * .05, 3, 77);
    let v = 21 + (g1 > .92 ? 5 : g1 < .07 ? -4 : 0) + (g2 - .5) * 7 + (g3 - .5) * 10 + (y - CHAUSSEE) * .025;
    const rap = fbm(x * .012 + 9, y * .03, 2, 78);
    if (rap > .64) v -= 4;
    if (Math.abs(fbm(x * .03, y * .07, 3, 79) - .5) < .008) v -= 8;
    t.px[y * W + x] = BITUME.tramer(v * .9, v * .82, v * 1.3, x, y, 2);
  }
  // marquage : ligne médiane pointillée, usée
  for (let y = 548; y < 552; y++) for (let x = 0; x < W; x++) {
    if ((x % 70) > 40) continue;
    if (fbm(x * .12, y * .3, 2, 80) < .4) continue;
    t.px[y * W + x] = y === 548 ? C.w2 : C.w1;
  }
  // passage piéton usé devant la résidence
  for (let y = CHAUSSEE + 3; y < H; y++) for (let x = 404; x < 560; x++) {
    if ((x - 404) % 26 >= 14) continue;
    const use = fbm(x * .09, y * .05, 3, 84);
    if (use < .42) continue;
    const loin = y < CHAUSSEE + 5;
    t.px[y * W + x] = use > .55 && hacher(x, y, 85) > .3 ? (loin ? C.w2 : C.w0) : C.e6;
  }
  // flaques : elles renvoient le ciel rose et la ville
  for (let y = SOL; y < H; y++) for (let x = 0; x < W; x++) {
    const q = dansFlaque(x, y);
    if (!q) continue;
    const { f, d } = q;
    const u = (y - (f.y - f.ry)) / (2 * f.ry);
    // l'eau renvoie le ciel : violet sombre au loin, rose de la ville au bord proche
    let c = CIEL.tramer(20 + u * 40, 12 + u * 10, 40 + u * 26, x, y, 1.6);
    if (d > .86) c = C.e1;
    else if (u < .22 && d > .55) c = C.k7;
    else if (hacher(x, y, 81) > .995) c = C.q2;
    t.px[y * W + x] = c;
  }
  // traînées des reflets
  for (const R of REFLETS) {
    const cible = C[R.c];
    for (let y = R.y0; y < Math.min(H, R.y0 + R.len); y++) {
      const fy = Math.exp(-(y - R.y0) / (R.len * .45));
      for (let x = Math.round(R.x - R.l); x <= R.x + R.l; x++) {
        const fx = 1 - Math.abs(x - R.x) / R.l;
        if (fx <= 0) continue;
        const ride = .55 + .45 * bruit(x * .5, y * .12, 82) - (((y >> 1) & 3) === 0 ? .25 : 0);
        const mouill = dansFlaque(x, y) ? 1.6 : 1;
        t.teinte(x, y, PAL, cible, R.k * fy * fx * ride * mouill);
      }
    }
  }
  // avaloirs dans la bordure, et l'eau qui y file
  for (const ax of [300, 720]) {
    t.rect(ax, BORDURE + 3, 26, 7, C.e0);
    for (let k = 1; k < 26; k += 3) t.vl(ax + k, BORDURE + 4, BORDURE + 8, C.l3);
    t.hl(ax, ax + 25, BORDURE + 2, C.d7);
  }
  // feuilles et papiers collés par la pluie
  for (let i = 0; i < 26; i++) {
    const x = Math.round(hacher(i, 1, 86) * W), y = Math.round(CHAUSSEE + 4 + hacher(i, 2, 86) * (H - CHAUSSEE - 8));
    if (dansFlaque(x, y)) continue;
    const v = hacher(i, 3, 86);
    if (v < .5) { t.rect(x, y, 4, 2, C.a1); t.pt(x + 1, y, C.a2); }
    else { t.rect(x, y, 5, 3, C.d5); t.hl(x, x + 4, y, C.d6); t.pt(x + 4, y + 2, C.d3); }
  }
  // la bouche d'égout
  balayerEllipse(640, 566, 26, 6, (y, a, b) => t.hl(a, b, y, C.e0));
  balayerEllipse(640, 566, 24, 5, (y, a, b) => { for (let x = a; x <= b; x++) t.pt(x, y, (x - 616) % 5 === 0 ? C.e1 : y < 564 ? C.e6 : C.e4); });
}

// ---------------------------------------------------------------------------
// 5. Lampadaires, ruban, voitures
// ---------------------------------------------------------------------------
function peindreLampadaires(t) {
  for (const L of LAMPES) {
    const x = L.x, d = L.dir, tete = x + d * 34;
    // la lumière qui tombe : un cône à peine visible, une nappe au sol
    for (let y = LAMPE_H + 8; y < 420; y++) {
      const k = (y - LAMPE_H - 8) / (420 - LAMPE_H - 8), l = 6 + k * 70;
      for (let xx = Math.round(tete - l); xx <= tete + l; xx++) {
        const fx = 1 - Math.abs(xx - tete) / l;
        t.teinte(xx, y, PAL, C.a4, .1 * fx * (1 - k * .5));
      }
    }
    halo(t, tete, 372, 96, 22, C.a4, .42, 1.2);
    // pied, fût, crosse
    t.rect(x - 6, 362, 13, 6, C.l1); t.hl(x - 6, x + 6, 362, C.l4); t.rect(x - 4, 356, 9, 6, C.l2); t.hl(x - 4, x + 4, 356, C.l4);
    for (let y = LAMPE_H; y < 356; y++) { t.pt(x - 2, y, C.l1); t.pt(x - 1, y, d > 0 ? C.l4 : C.l3); t.pt(x, y, C.l3); t.pt(x + 1, y, d > 0 ? C.l2 : C.l4); t.pt(x + 2, y, C.l1); }
    for (let k = 0; k <= 34; k++) {
      const xx = x + d * k, yy = LAMPE_H - Math.round(Math.sin(Math.min(1, k / 14) * Math.PI / 2) * 6);
      t.pt(xx, yy - 1, C.l1); t.pt(xx, yy, C.l4); t.pt(xx, yy + 1, C.l2); t.pt(xx, yy + 2, C.l1);
    }
    // la tête : capot, verre qui brille
    const hx = tete - 11;
    t.rect(hx, LAMPE_H - 8, 23, 6, C.l1); t.hl(hx + 1, hx + 21, LAMPE_H - 8, C.l4); t.rect(hx + 2, LAMPE_H - 2, 19, 3, C.l2);
    halo(t, tete, LAMPE_H + 3, 26, 12, C.a5, .55, 1.3);
    t.hl(hx + 3, hx + 19, LAMPE_H + 1, C.a5); t.hl(hx + 4, hx + 18, LAMPE_H + 2, C.a6); t.hl(hx + 6, hx + 16, LAMPE_H + 3, C.a5);
    // ombre du fût sur le trottoir
    for (let k = 0; k < 18; k++) t.teinte(x + 3 + k, 366 - (k >> 2), PAL, C.d0, .4);
  }
}

// La voiture de police, de profil, capot vers la droite : rendue dans une
// petite toile, cernée, puis posée (retournée si elle regarde à gauche).
// Elle fait les quatre cinquièmes d'un perso : une berline, pas un jouet.
const VL = 206, VH = 84, MIL = 102;
function spriteVoiture() {
  const s = new Uint32Array(VL * VH);
  const pose = (u, y, c) => { if (u >= 0 && u < VL && y >= 0 && y < VH) s[y * VL + u] = c; };
  const roues = [46, 160];
  for (let y = 8; y < 70; y++) for (let u = 3; u < 202; u++) {
    let c = 0;
    if (y < 11) { if (u >= 74 + (11 - y) * 2 && u <= 132 - (11 - y) * 2) c = y === 8 ? C.w4 : C.w3; }
    else if (y < 34) {
      const k = (y - 11) / 23, gL = Math.round(74 - k * 20), gR = Math.round(132 + k * 24);
      if (u >= gL && u <= gR) {
        const bord = u <= gL + 2 || u >= gR - 2 || y === 11;
        const montant = u >= MIL - 1 && u <= MIL + 1;
        if (bord || montant) c = u >= gR - 2 ? C.w2 : u <= gL + 2 ? C.w3 : C.w2;
        else {
          const d = (u + (y - 11) * 1.4) % 38;
          c = d < 2 ? C.v5 : d < 5 ? C.v4 : (y < 17 ? C.v3 : y < 26 ? C.v2 : C.v1);
          if (y > 26 && (u - gL) % 30 > 20 && u < MIL) c = C.v0;
        }
      }
    } else {
      let gl = 5, gr = 199;
      if (y < 39) { gl = 8 - (y - 34) * .6; gr = 197; }
      if (y > 64) { gl = 5 + (y - 64); gr = 199 - (y - 64); }
      const capot = 34 + Math.max(0, (u - 154) * .12);
      if (u >= gl && u <= gr && y >= capot) {
        if (y < 50) c = y < 36 ? C.w4 : u < 13 ? C.w2 : (y > 46 ? C.w2 : C.w3);
        else if (y < 57) c = y === 50 ? C.g3 : y === 56 ? C.g1 : C.g2;
        else if (y < 63) c = y === 57 ? C.w3 : C.w2;
        else c = y === 63 ? C.l4 : C.l2;
        if ((u === 59 || u === MIL || u === 146) && y > 35 && y < 63 && (y < 50 || y > 56)) c = C.w1;
        if ((u >= 88 && u <= 92 || u >= 132 && u <= 136) && y === 40) c = C.l3;
        if (u > 192 && y > 39 && y < 46) c = y === 40 ? C.a6 : C.a5;
        if (u < 11 && y > 37 && y < 45) c = y === 38 ? C.r4 : C.r3;
        if (u > 194 && y >= 58 && y < 61) c = C.a3;
      }
    }
    for (const rx of roues) if (Math.hypot(u - rx, y - 68) < 19 && y > 48) c = C.f0;
    if (c) pose(u, y, c);
  }
  // rétroviseur
  for (let y = 33; y < 38; y++) for (let u = 150; u < 155; u++) pose(u, y, y === 33 ? C.w4 : C.w2);
  for (const rx of roues) for (let y = 52; y < VH; y++) for (let u = rx - 16; u <= rx + 16; u++) {
    const d = Math.hypot(u - rx, y - 68);
    if (d > 15.5) continue;
    let c = d > 12 ? C.l1 : d > 7.5 ? (u - rx + y - 68 < 0 ? C.l3 : C.l2) : d > 6 ? C.w2 : (u - rx + y - 68 < 0 ? C.w4 : C.w3);
    if (d < 2) c = C.l3;
    if (d <= 6 && d > 2 && Math.abs(Math.atan2(y - 68, u - rx) * 5 / Math.PI % 1) < .15) c = C.w1;
    pose(u, y, c);
  }
  // rampe lumineuse (éteinte : les gyrophares la rallument)
  for (let u = 80; u <= 124; u++) for (let y = 0; y < 8; y++) pose(u, y, y === 7 || u === 80 || u === 124 ? C.l1 : u === MIL ? C.l2 : u < MIL ? (y < 3 ? C.r2 : C.r1) : (y < 3 ? C.g2 : C.g1));
  // contour
  const out = s.slice();
  for (let y = 0; y < VH; y++) for (let u = 0; u < VL; u++) {
    if (s[y * VL + u]) continue;
    const v = (a, b) => a >= 0 && b >= 0 && a < VL && b < VH && s[b * VL + a];
    if (v(u - 1, y) || v(u + 1, y) || v(u, y - 1) || v(u, y + 1)) out[y * VL + u] = C.f0;
  }
  return out;
}
const SPRITE_VOITURE = spriteVoiture();
const xVoiture = (V, u) => V.dir > 0 ? V.x - MIL + u : V.x + MIL - u;
function poserVoiture(t, V) {
  halo(t, V.x, V.y + 82, 112, 8, C.e0, .9, .6);
  for (let y = 0; y < VH; y++) for (let u = 0; u < VL; u++) {
    const c = SPRITE_VOITURE[y * VL + u];
    if (c) t.pt(xVoiture(V, u), V.y + y, c);
  }
  // POLICE sur la bande, toujours lisible (sur la portière arrière)
  const lx = xVoiture(V, V.dir > 0 ? 68 : 92);
  ecrire3x5(t, 'POLICE', lx, V.y + 51, C.w4);
  // phares avant : un faisceau couché sur la chaussée
  const fx = xVoiture(V, 200);
  for (let k = 0; k < 140; k++) {
    const x = fx + V.dir * k, l = 2 + k * .16;
    for (let y = Math.round(V.y + 43 - l * .4); y <= V.y + 43 + l; y++) t.teinte(x, y, PAL, C.a6, .3 * (1 - k / 140));
  }
}
// Un état de gyrophare : couleur, intensité, rampe allumée.
function eclairerGyro(t, V, cible, I) {
  const [zx0, zy0, zx1, zy1] = V.zone;
  const rouge = cible === C.r3;
  const gx = xVoiture(V, rouge ? MIL - 11 : MIL + 11), gy = V.y + 3, sol = V.y + 80;
  for (let y = zy0; y < zy1; y++) for (let x = zx0; x < zx1; x++) {
    const dx = x - gx, dy = y - gy;
    let k;
    if (y > sol - 6) {
      const d = Math.hypot(dx / 1.15, (y - sol) * 2.6) / 210;
      k = d < 1 ? .55 * (1 - d) ** 1.8 : 0;
      // la traînée mouillée sous la rampe
      const fx = 1 - Math.abs(dx) / 18;
      if (fx > 0 && y < sol + 110) k += .35 * fx * Math.exp(-(y - sol) / 50) * (.6 + .4 * bruit(x * .5, y * .12, 83));
    } else {
      // l'air ne s'allume presque pas : ce sont les surfaces qui prennent la couleur
      const d = Math.hypot(dx, dy * 1.2) / 200;
      k = d < 1 ? .26 * (1 - d) ** 2.6 : 0;
      if (y < SOL && y > SOL - 120 && x > IMM.x0 - 4 && x < IMM.x1 + 4) k += .12 * (1 - Math.min(1, Math.abs(dx) / 200));
    }
    if (k > .01) t.teinte(x, y, PAL, cible, k * I);
  }
  // la rampe : un côté qui flambe, l'autre éteint
  for (let u = 81; u < 124; u++) for (let y = 1; y < 7; y++) {
    if (u === MIL || (u < MIL) !== rouge) continue;
    t.pt(xVoiture(V, u), V.y + y, I > .7 ? (y < 4 ? (rouge ? C.r5 : C.g5) : (rouge ? C.r4 : C.g4)) : (y < 4 ? (rouge ? C.r4 : C.g4) : (rouge ? C.r3 : C.g3)));
  }
  // éclat en croix au-dessus de la rampe
  halo(t, gx, V.y + 3, 36, 16, cible, .55 * I, 1.2);
  if (I > .7) {
    const cc = rouge ? C.r4 : C.g4;
    t.hl(gx - 16, gx + 16, V.y + 3, cc); t.vl(gx, V.y - 8, V.y + 1, cc);
    t.hl(gx - 6, gx + 6, V.y + 3, rouge ? C.r5 : C.g5);
  }
}

// ---------------------------------------------------------------------------
// Le fond fixe et les états de gyrophares
// ---------------------------------------------------------------------------
let FOND = null, ENSEIGNES = [];
const VARIANTES = [];   // par voiture : [rouge fort, rouge faible, bleu fort, bleu faible]
const POTEAUX = [372, 588];
function peindreFond() {
  const t = new Toile(W, H);
  peindreCiel(t);
  ENSEIGNES = peindreVille(t);
  peindreImmeuble(t);
  peindreSol(t);
  peindreLampadaires(t);
  // poteaux du ruban
  for (const x of POTEAUX) {
    halo(t, x + 3, 354, 9, 3, C.d0, .6, .8);
    t.rect(x - 2, 352, 7, 3, C.l1); t.hl(x - 2, x + 4, 352, C.l4);
    for (let y = 302; y < 352; y++) { t.pt(x, y, C.l1); t.pt(x + 1, y, C.l5); t.pt(x + 2, y, C.l3); t.pt(x + 3, y, C.l1); }
    t.rect(x - 1, 299, 6, 4, C.j2); t.hl(x - 1, x + 4, 299, C.j4);
  }
  for (const V of VOITURES) poserVoiture(t, V);
  FOND = t;
  for (const V of VOITURES) {
    const [zx0, zy0, zx1, zy1] = V.zone, zl = zx1 - zx0;
    const vars = [];
    for (const [cible, I] of [[C.r3, 1], [C.r3, .5], [C.g3, 1], [C.g3, .5]]) {
      const tmp = new Toile(W, H);
      tmp.copier(FOND);
      eclairerGyro(tmp, V, cible, I);
      const z = new Uint32Array(zl * (zy1 - zy0));
      for (let y = zy0; y < zy1; y++) z.set(tmp.px.subarray(y * W + zx0, y * W + zx1), (y - zy0) * zl);
      vars.push(z);
    }
    VARIANTES.push(vars);
  }
}

// ---------------------------------------------------------------------------
// Ce qui bouge
// ---------------------------------------------------------------------------
const GOUTTES = [];
for (let i = 0; i < 300; i++) {
  const pres = hacher(i, 4, 91) < .16;
  GOUTTES.push({ x: hacher(i, 1, 91) * (W + 120), v: (pres ? 760 : 520) + hacher(i, 2, 91) * 200, l: pres ? 12 + (hacher(i, 5, 91) * 6 | 0) : 6 + (hacher(i, 5, 91) * 5 | 0), ph: hacher(i, 3, 91) * (H + 40), pres });
}
const IMPACTS = [];
for (let i = 0; i < 70; i++) {
  const y = SOL + 6 + Math.round(hacher(i, 2, 92) * (H - SOL - 10));
  IMPACTS.push({ x: Math.round(hacher(i, 1, 92) * W), y, per: .5 + hacher(i, 3, 92) * .6, ph: hacher(i, 4, 92) });
}
const VAPEUR = [];
for (let i = 0; i < 9; i++) VAPEUR.push({ ph: i / 9, dx: (hacher(i, 1, 93) - .5) * 20 });
const VOLANTES = [{ y: 112, v: 34, ph: 0, c: 'r3' }, { y: 136, v: -22, ph: .4, c: 'a5' }, { y: 98, v: 16, ph: .7, c: 'c3' }];

function sequenceGyro(t, ph) {
  const p = (t * 1.4 + ph) % 1;
  return p < .18 ? 0 : p < .26 ? 1 : p < .32 ? -1 : p < .42 ? 0 : p < .5 ? 1 : p < .68 ? 2 : p < .76 ? 3 : p < .82 ? -1 : p < .92 ? 2 : 3;
}

export function creer() {
  peindreFond();
  const t = new Toile(W, H);

  function image(temps) {
    t.copier(FOND);
    // gyrophares : on recopie l'état pré-calculé de chaque quartier
    VOITURES.forEach((V, i) => {
      const s = sequenceGyro(temps, V.ph);
      if (s < 0) return;
      const z = VARIANTES[i][s], [zx0, zy0, zx1, zy1] = V.zone, zl = zx1 - zx0;
      for (let y = zy0; y < zy1; y++) t.px.set(z.subarray((y - zy0) * zl, (y - zy0 + 1) * zl), y * W + zx0);
    });

    // voitures volantes au loin, entre les tours
    for (const v of VOLANTES) {
      const x = Math.round(((v.ph * (W + 60) + temps * v.v) % (W + 60) + W + 60) % (W + 60) - 30);
      if (x > IMM.x0 - 4 && x < IMM.x1 + 4) continue;
      t.pt(x, v.y, C[v.c]); t.pt(x - Math.sign(v.v), v.y, C.b5); t.pt(x + Math.sign(v.v), v.y, C.a6);
      for (let k = 2; k < 7; k++) t.teinte(x - Math.sign(v.v) * k, v.y, PAL, C[v.c], .4 * (1 - k / 7));
    }
    // feux d'antenne
    for (const a of ANTENNES) if (Math.sin(temps * 2.2 + a.ph) > .2) {
      t.pt(a.x, a.y - 1, C.r4); t.pt(a.x + 1, a.y - 1, C.r3);
      halo(t, a.x + .5, a.y - 1, 5, 4, C.r3, .5, 1);
    }
    // enseignes : la lettre qui grésille
    const gres = (i, f) => hacher(Math.floor(temps * f), i, 94) < .08;
    if (gres(1, 9)) for (const li of [10, 11, 12]) { const L = ENSEIGNE.lettres[li]; if (L) for (let k = 0; k < L.length; k += 3) t.pt(L[k], L[k + 1], C.p2); }
    ENSEIGNES.forEach((e, i) => {
      if (!gres(i + 3, 7)) return;
      for (const L of e.lettres) if (L) for (let k = 0; k < L.length; k += 3) t.pt(L[k], L[k + 1], i === 0 || i < 5 ? C.c2 : i === 5 ? C.p2 : C.u2);
    });
    // fenêtre du héros : les lampes torches des policiers balaient la pièce
    {
      const f = HEROS;
      for (let k = 0; k < 2; k++) {
        const a = Math.sin(temps * (.9 + k * .4) + k * 2), cx = f.x + f.l / 2 + a * 10, cy = f.y + 8 + k * 4;
        for (let j = 0; j < f.h; j++) for (let i = 0; i < f.l; i++) {
          const d = Math.hypot(f.x + i - cx, (f.y + j - cy) * 1.4);
          if (d < 9) t.teinte(f.x + i, f.y + j, PAL, C.w4, .7 * (1 - d / 9));
        }
      }
      // reflet rouge et bleu qui monte de la rue
      const s = sequenceGyro(temps, .37);
      if (s >= 0) for (let j = f.h - 8; j < f.h; j++) for (let i = 0; i < f.l; i++) t.teinte(f.x + i, f.y + j, PAL, s < 2 ? C.r3 : C.g3, .25 * (j - f.h + 8) / 8);
    }
    // télés qui changent de plan
    TELE.forEach((f, i) => {
      const v = hacher(Math.floor(temps * 3 + i), i, 95);
      const c = v < .3 ? C.t3 : v < .7 ? C.t2 : C.t1;
      for (let j = Math.ceil(f.h * .45); j < f.h; j++) for (let k = Math.ceil(f.l * .5); k < f.l; k++) if (k !== f.l / 2 && j !== Math.floor(f.h * .55)) t.pt(f.x + k, f.y + j, (k + j) % 5 ? c : C.t1);
    });

    // le ruban de police, qui claque au vent
    for (const [y0, y1, s] of [[316, 322, 1], [330, 312, -1]]) {
      const x0 = POTEAUX[0] + 3, x1 = POTEAUX[1];
      for (let x = x0; x <= x1; x++) {
        const u = (x - x0) / (x1 - x0);
        const y = Math.round(y0 + (y1 - y0) * u + Math.sin(u * Math.PI) * 6 + Math.sin(temps * 5 * s + u * 9) * 1.4 * Math.sin(u * Math.PI));
        const bande = ((x - x0 + (s > 0 ? 0 : 7)) % 18) < 9;
        for (let j = 0; j < 5; j++) t.pt(x, y + j, j === 0 ? C.j4 : j === 4 ? C.j1 : bande ? C.j3 : C.f0);
      }
    }
    // vapeur de la bouche d'égout
    for (const v of VAPEUR) {
      const p = (temps * .35 + v.ph) % 1;
      const cx = 640 + v.dx + Math.sin(temps + v.ph * 9) * 6 * p, cy = 562 - p * 90, R = 7 + p * 18;
      for (let y = Math.round(cy - R); y < cy + R; y++) for (let x = Math.round(cx - R); x < cx + R; x++) {
        const d = Math.hypot(x - cx, (y - cy) * 1.3) / R;
        if (d < 1 && ((x + y) & 1 || d < .6)) t.teinte(x, y, PAL, C.e7, .45 * (1 - p) * (1 - d));
      }
    }
    // ronds dans les flaques
    FLAQUES.forEach((f, i) => {
      for (let k = 0; k < 2; k++) {
        const p = (temps * .9 + i * .37 + k * .5) % 1;
        const cx = f.x + (hacher(i, Math.floor(temps * .9 + i * .37 + k * .5), 96) - .5) * f.rx, r = 1 + p * 9;
        for (let a = 0; a < 6.283; a += .35) {
          const x = Math.round(cx + Math.cos(a) * r), y = Math.round(f.y + Math.sin(a) * r * .3);
          if (dansFlaqueRapide(x, y, f)) t.teinte(x, y, PAL, C.q3, .55 * (1 - p));
        }
      }
    });
    // la pluie : de fines aiguilles, un peu de biais
    for (const g of GOUTTES) {
      const y = ((g.ph + temps * g.v) % (H + 40)) - 20;
      const x = g.x - y * .18 - 60;
      const k0 = g.pres ? .6 : .34;
      for (let k = 0; k < g.l; k++) t.teinte(Math.round(x + k * .18), Math.round(y - k), PAL, k < 2 ? C.q3 : C.q2, k0 * (1 - k / g.l * .7));
    }
    // éclaboussures au sol
    for (const s of IMPACTS) {
      const p = ((temps / s.per) + s.ph) % 1;
      if (p > .22) continue;
      const e = Math.round(1 + p * 14);
      t.teinte(s.x - e, s.y - 1, PAL, C.q3, .7); t.teinte(s.x + e, s.y - 1, PAL, C.q3, .7);
      if (p < .1) { t.teinte(s.x, s.y - 2, PAL, C.q3, .8); t.teinte(s.x - 1, s.y - 3, PAL, C.q2, .6); t.teinte(s.x + 1, s.y - 3, PAL, C.q2, .6); }
      else { t.teinte(s.x - e - 1, s.y, PAL, C.q2, .5); t.teinte(s.x + e + 1, s.y, PAL, C.q2, .5); }
    }
    return t;
  }
  return { image };
}
function dansFlaqueRapide(x, y, f) {
  return ((x - f.x) / f.rx) ** 2 + ((y - f.y) / f.ry) ** 2 < .75;
}
