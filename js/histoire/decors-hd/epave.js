// ---------------------------------------------------------------------------
// L'ÉPAVE DORÉE — chapitre 3, salle 1 : la plage où les Lapins Crétins ont
// écrasé le vaisseau en or volé au gang de Kirkito.
//
// LUMIÈRE (déclarée d'abord, tout en découle) :
//  - un coucher de soleil tropical : le soleil, à moitié dans la mer à droite,
//    est la seule source directe ; il est bas et derrière, donc tout ce qui
//    est debout a un bord droit et un bord haut brûlés d'orange, et projette
//    une longue ombre violette vers l'avant-gauche ;
//  - le ciel (indigo en haut, rose puis orange à l'horizon) éclaire tout le
//    reste : l'or de la coque le reflète, en bandes ;
//  - la mer et le sable mouillé renvoient le ciel ; une colonne de paillettes
//    sous le soleil ;
//  - des braises dans la déchirure de la coque, rouges, qui ne débordent pas.
//
// MATIÈRES : or riveté de la coque (plaques, rivets, roussi), fer noir de
// l'intérieur et des tuyères, sable fin à rides de vent, sable mouillé
// luisant, algues du laisse de mer, troncs annelés et palmes, roche volcanique
// violacée, caoutchouc rouge et bois des ventouses, bombe rose des lapins,
// planches de la passerelle.
//
// Plan : ciel 0-150, mer 150-214, sable mouillé 214-246, la coque couchée de
// 20 à 246 (nez enfoui à gauche, tuyère levée à droite), plage où l'on se bat
// 246-600. Sortie à droite : une passerelle de planches entre les palmiers,
// panneau « FÊTE FORAINE », la grande roue de la foire au loin sur le cap.
//
// DEUX ÉCRANS ET DEMI DE LARGE (2400 × 600) : la caméra suit le groupe vers la
// droite. Le premier écran (x 0-960) est la plage du crash (la coque) ; puis
//   x 960-1200   les cabines de plage des lapins (WC de chantier, un ouvert) ;
//   x 1220-1560  le camp : la paillote « BWAR », parasol, transat, tonneaux ;
//   x 1580-1800  l'aile d'or arrachée et un réacteur qui fume, sous le soleil ;
//   x 1860-2000  le mirador du maître-nageur (un trône de cuvette en haut) ;
//   x 2040-2400  rochers, flaque, grand palmier, puis la passerelle (sortie)
//                et le cap de la foire au loin.
// Le soleil se couche maintenant entre l'aile et le mirador (x 1830) : il reste
// derrière tout, à droite, pour toute la scène.
// ---------------------------------------------------------------------------
import { Toile, Palette, fbm, hacher, lisse, bayer, balayerDisque, balayerEllipse, balayerPoly, glyphes3x5 } from '../../render/pixelart.js';

// Ce dont le jeu se sert (BORNES : les PIEDS ; SORTIE : le centre du perso)
export const LARGEUR = 2400;
export const BORNES = [40, 254, 2350, 588];
export const SORTIE = [2310, 300, 2400, 520];
export const OBSTACLES = [];
const W = LARGEUR, H = 600;
const DX = W - 960;      // ce qui était au bord droit (la sortie, le cap) est poussé au bout
const HZ = 150;          // horizon
const RIVE = 214;        // la mer s'arrête là
const YB = 246;          // début du sable sec (on se bat dessous)
const YH = -300;         // horizon de la perspective du sable

const PAL = new Palette({
  // Ciel du couchant
  i0: '#1a1236', i1: '#28184c', i2: '#3c1f60', i3: '#5a2670', i4: '#7e2e78', i5: '#a8387a', i6: '#d04e78', i7: '#ee6e6a', i8: '#ff925c', i9: '#ffb65e', ia: '#ffd88a', ib: '#fff2c4',
  // Mer
  m0: '#0e1430', m1: '#162046', m2: '#1e2e5c', m3: '#2a3e70', m4: '#3c5482', m5: '#5a6c98', m6: '#8a7ea6',
  e1: '#c6c2d8', e2: '#eeeaf0',
  // Sable sec, sable mouillé
  a0: '#3a2030', a1: '#552c38', a2: '#76403e', a3: '#985a48', a4: '#b87654', a5: '#d49462', a6: '#e8b076', a7: '#f6cc92',
  w0: '#24182e', w1: '#36223c', w2: '#4c304a', w3: '#664258',
  // Or de la coque
  o0: '#2a1206', o1: '#4a240a', o2: '#73400e', o3: '#9c5e14', o4: '#c8841e', o5: '#e8aa30', o6: '#ffd458', o7: '#fff0a4',
  // Fer noir
  n0: '#0b0810', n1: '#17121e', n2: '#26202e', n3: '#3a3244', n4: '#554a5e', n5: '#73667a',
  // Feu
  f1: '#6e1a10', f2: '#b83a18', f3: '#f2702a', f4: '#ffb84a', f5: '#fff0a0',
  // Troncs
  t0: '#1c100e', t1: '#311c18', t2: '#4a2c22', t3: '#68402c', t4: '#8c5a36', t5: '#b47a44',
  // Palmes
  g0: '#0a1418', g1: '#122a26', g2: '#1a402e', g3: '#265a34', g4: '#3e7a38', g5: '#6a9a3a', g6: '#b6a844',
  // Roche
  r0: '#160f1c', r1: '#261c30', r2: '#382a44', r3: '#4e3c58', r4: '#6a5070', r5: '#8a6a88',
  // Caoutchouc rouge, bois des manches
  p1: '#4a0a16', p2: '#8a1422', p3: '#c4262e', p4: '#f05a48',
  b1: '#4e2a14', b2: '#7a4822', b3: '#a86a34', b4: '#d09450',
  // Bombe rose des lapins, blanc
  q1: '#a02068', q2: '#ff4aa6', q3: '#ffa0d4', wh: '#fbf6ee', wg: '#cfc6d2',
  // Fumée
  u1: '#2a2232', u2: '#40364a', u3: '#5c5064', u4: '#7e6e82', u5: '#a48e9a',
  // Plastique bleu des cabines, bambou et paille de la paillote
  c0: '#0a1a3a', c1: '#123a6e', c2: '#1c5aa4', c3: '#2e82d0', c4: '#62b2ee', c5: '#b4e2ff',
  h1: '#4a2e12', h2: '#7a5420', h3: '#a87c34', h4: '#d0a850', h5: '#f0d488',
  k: '#07050a'
});
const C = PAL.c;
const CIEL = PAL.sous(['i0', 'i1', 'i2', 'i3', 'i4', 'i5', 'i6', 'i7', 'i8', 'i9', 'ia', 'ib']);
const MER = PAL.sous(['m0', 'm1', 'm2', 'm3', 'm4', 'm5', 'm6', 'i5', 'i6', 'i7', 'i8', 'e1']);
const SABLE = PAL.sous(['a0', 'a1', 'a2', 'a3', 'a4', 'a5', 'a6', 'a7']);
const MOUILLE = PAL.sous(['w0', 'w1', 'w2', 'w3', 'a2', 'a3', 'm3', 'm4', 'm5', 'i4', 'i5', 'i6', 'i7']);
const OR = PAL.sous(['o0', 'o1', 'o2', 'o3', 'o4', 'o5', 'o6', 'o7']);
const FER = PAL.sous(['n0', 'n1', 'n2', 'n3', 'n4', 'n5']);
const TRONC = PAL.sous(['t0', 't1', 't2', 't3', 't4', 't5']);
const ROCHE = PAL.sous(['r0', 'r1', 'r2', 'r3', 'r4', 'r5']);
const FUMEE = PAL.sous(['u1', 'u2', 'u3', 'u4', 'u5', 'i6', 'i7']);
const BOIS = PAL.sous(['t0', 'b1', 'b2', 'b3', 'b4']);
const PLAST = PAL.sous(['k', 'c0', 'c1', 'c2', 'c3', 'c4', 'c5']);
const PAILLE = PAL.sous(['t0', 'h1', 'h2', 'h3', 'h4', 'h5']);

const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
function hexRgb(h) { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
function rampe(hexes) {
  const L = hexes.map(hexRgb);
  return k => {
    k = clamp(k, 0, 1) * (L.length - 1);
    const i = Math.min(L.length - 2, Math.floor(k)), f = k - i, a = L[i], b = L[i + 1];
    return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f];
  };
}
const R_CIEL = rampe(['#1a1236', '#28184c', '#3c1f60', '#5a2670', '#7e2e78', '#a8387a', '#d04e78', '#ee6e6a', '#ff925c', '#ffb65e', '#ffd88a']);
const R_OR = rampe(['#2a1206', '#4a240a', '#73400e', '#9c5e14', '#c8841e', '#e8aa30', '#ffd458', '#fff0a4']);
const R_SABLE = rampe(['#3a2030', '#552c38', '#76403e', '#985a48', '#b87654', '#d49462', '#e8b076', '#f6cc92']);

function texte(t, s, x, y, c, ech = 1, ombre = 0) {
  const larg = glyphes3x5(s, () => {});
  if (ombre) glyphes3x5(s, (gx, gy) => t.rect(x + gx * ech + 1, y + gy * ech + 1, ech, ech, ombre));
  glyphes3x5(s, (gx, gy) => t.rect(x + gx * ech, y + gy * ech, ech, ech, c));
  return larg * ech;
}
const largeurTexte = (s, ech = 1) => glyphes3x5(s, () => {}) * ech;
function halo(t, cx, cy, r, cible, k, ry = 1.1) {
  for (let y = Math.max(0, cy - r); y < Math.min(H, cy + r); y++) for (let x = cx - r; x <= cx + r; x++) {
    const d = Math.hypot(x - cx, (y - cy) * ry) / r;
    if (d < 1) t.teinte(x, y, PAL, cible, k * (1 - d) * (1 - d));
  }
}

// Ce qui se tient debout au fond (coque, roche, palmier, débris) : sert aux
// ombres portées et à ne pas faire passer les vagues devant.
const OBJ = new Uint8Array(W * H);
let T = null, MARQUE = false;
function pose(x, y, c) {
  x |= 0; y |= 0;
  if (x < 0 || y < 0 || x >= W || y >= H) return;
  T.px[y * W + x] = c;
  if (MARQUE) OBJ[y * W + x] = 1;
}

// ---------------------------------------------------------------------------
// Ciel, soleil, cap de la foire au loin
// ---------------------------------------------------------------------------
const SOLEIL = { x: 1830, y: HZ + 2, r: 30 };
function ciel(t) {
  for (let y = 0; y < HZ; y++) for (let x = 0; x < W; x++) {
    let k = Math.pow(y / HZ, 1.25) * .92;
    // le ciel s'embrase autour du soleil
    const ds = Math.hypot((x - SOLEIL.x) / 2.4, y - SOLEIL.y);
    k += Math.max(0, 1 - ds / 150) * .22;
    let [r, g, b] = R_CIEL(k);
    // nuages en longues strates, ventre éclairé par en dessous
    const n = fbm(x * .0035, y * .045, 4, 11), n2 = fbm(x * .0035, (y + 4) * .045, 4, 11);
    const seuil = .56 - lisse(30, 120, y) * .04;
    if (y > 24 && y < 132 && n > seuil) {
      const dessous = n2 < seuil;
      const cl = dessous ? R_CIEL(Math.min(1, k + .32)) : R_CIEL(Math.max(0, k - .2 - (n - seuil) * 1.2));
      r = cl[0]; g = cl[1]; b = cl[2];
    }
    t.px[y * W + x] = CIEL.tramer(r, g, b, x, y, 1.7);
  }
  // Les premières étoiles en haut
  for (let i = 0; i < 100; i++) {
    const x = Math.floor(hacher(i, 1, 13) * W), y = Math.floor(hacher(i, 2, 13) * 40);
    t.pt(x, y, hacher(i, 3, 13) < .3 ? C.ib : C.i5);
  }
  // Le soleil, à moitié couché, rayé comme une affiche
  balayerDisque(SOLEIL.x, SOLEIL.y, SOLEIL.r, (y, a, b) => {
    if (y >= HZ) return;
    const v = (y - (SOLEIL.y - SOLEIL.r)) / SOLEIL.r;
    const raie = y > SOLEIL.y - 16 && ((SOLEIL.y - y) % 6) < Math.round(1 + (y - (SOLEIL.y - 16)) / 6);
    for (let x = a; x <= b; x++) t.pt(x, y, raie ? C.i8 : v < .35 ? C.ib : v < .62 ? C.ia : C.i9);
  });
  halo(t, SOLEIL.x, SOLEIL.y - 6, 70, C.ia, .35, 1.6);
}

// Une île au loin, à gauche, et le cap de la foire à droite.
function lointains(t) {
  for (let x = 0; x < 300; x++) {
    const top = Math.round(HZ - 2 - 12 * Math.exp(-Math.pow((x - 120) / 70, 2)) - 18 * Math.exp(-Math.pow((x - 60) / 24, 2)) - fbm(x * .05, 1, 2, 21) * 3);
    for (let y = top; y < HZ; y++) t.pt(x, y, y === top ? C.i6 : y < top + 3 ? C.i4 : C.i3);
  }
  // fumée de volcan figée
  for (let k = 0; k < 18; k++) balayerDisque(60 - k * 3, 124 - k * 2, 2 + k * .3, (y, a, b) => { for (let x = a; x <= b; x++) if (bayer(x, y) < .5 - k * .02) t.pt(x, y, C.i5); });
  // Le cap, à droite : terre sombre, palmiers en silhouette, la foire
  for (let x = 820 + DX; x < W; x++) {
    const top = Math.round(HZ - 4 - 10 * lisse(820 + DX, 900 + DX, x) - fbm(x * .06, 2, 2, 22) * 3);
    for (let y = top; y < HZ + 2; y++) t.pt(x, y, y === top ? C.i5 : C.i2);
  }
  // la grande roue de la foire, minuscule : un rouleau de papier
  const wx = 918 + DX, wy = 102, wr = 30;
  t.ligne(wx - 16, HZ - 12, wx, wy, C.i2); t.ligne(wx + 16, HZ - 12, wx, wy, C.i2);
  balayerDisque(wx, wy, wr, (y, a, b) => { t.pt(a, y, C.i3); t.pt(b, y, C.i3); });
  balayerDisque(wx, wy, wr - 1, (y, a, b) => { t.pt(a, y, C.i2); t.pt(b, y, C.i2); });
  for (let s = 0; s < 8; s++) { const an = s / 8 * Math.PI * 2; t.ligne(wx, wy, wx + Math.cos(an) * wr, wy + Math.sin(an) * wr, C.i3); }
  balayerDisque(wx, wy, 5, (y, a, b) => { for (let x = a; x <= b; x++) t.pt(x, y, C.wg); });
  // tentes de la foire au pied
  for (const [tx, tl, col] of [[858 + DX, 18, C.q1], [884 + DX, 14, C.i6], [946 + DX, 20, C.q1]]) {
    for (let k = 0; k < tl; k++) t.hl(tx - k, tx + k, HZ - 16 + k, (k & 2) ? col : C.i3);
  }
}

// ---------------------------------------------------------------------------
// La mer : bleu nuit qui reprend le rose du ciel à l'horizon, rides en tirets,
// paillettes sous le soleil, une ligne de déferlante avant la rive.
// ---------------------------------------------------------------------------
function mer(t) {
  for (let y = HZ; y < RIVE; y++) {
    const p = (y - HZ) / (RIVE - HZ);
    for (let x = 0; x < W; x++) {
      if (t.px[y * W + x] && y < HZ + 2 && x >= 820 + DX) continue;
      const ciel = R_CIEL(.88 - p * .5);
      const prof = [30, 48, 100];
      let r = ciel[0] * (1 - p) * .7 + prof[0] * (.3 + p * .7);
      let g = ciel[1] * (1 - p) * .7 + prof[1] * (.3 + p * .7);
      let b = ciel[2] * (1 - p) * .7 + prof[2] * (.3 + p * .7);
      // rides : tirets horizontaux qui s'allongent vers nous
      const ride = Math.sin(x * (.09 - p * .05) + fbm(x * .01, y * .3, 2, 31) * 8 + y * 2.1);
      if (ride > .82) { r += 40; g += 30; b += 40; }
      else if (ride < -.86) { r *= .7; g *= .7; b *= .75; }
      // la colonne du soleil
      const larg = 26 + p * 70;
      const dc = Math.abs(x - SOLEIL.x) / larg;
      if (dc < 1 && ride > .3 - (1 - dc) * .6) { const k = (1 - dc) * (1 - p * .5); r += 190 * k; g += 110 * k; b += 20 * k; }
      t.px[y * W + x] = MER.tramer(r, g, b, x, y, 2);
    }
  }
  t.hl(0, W - 1, HZ, C.i7);
  // la déferlante : un rouleau d'écume juste avant la rive
  for (let x = 0; x < W; x++) {
    const y0 = RIVE - 9 + Math.round(Math.sin(x * .021) * 2 + Math.sin(x * .07) * 1);
    t.pt(x, y0 - 1, C.m5);
    t.pt(x, y0, hacher(x >> 1, 0, 32) < .8 ? C.e2 : C.e1);
    t.pt(x, y0 + 1, hacher(x, 1, 32) < .55 ? C.e1 : C.m6);
    t.pt(x, y0 + 2, C.m4);
    for (let y = y0 + 3; y < RIVE; y++) t.pt(x, y, (hacher(x, y, 33) < .25 ? C.m5 : C.m4));
  }
}

// ---------------------------------------------------------------------------
// Le sable : mouillé et luisant à la rive (il reflète le ciel), puis sec,
// ridé par le vent, en perspective.
// ---------------------------------------------------------------------------
function solXZ(x, y) { const D = y - YH; return [(x - 480) * 900 / D, 54000 / D]; }
const SORTIE_X = 866 + DX;
function sable(t) {
  for (let y = RIVE; y < YB + 2; y++) for (let x = 0; x < W; x++) {
    const p = (y - RIVE) / (YB - RIVE);
    // le reflet du ciel, écrasé, qui s'efface en remontant la plage
    const ys = clamp(Math.round(HZ - 4 - (y - RIVE) * 2.6), 0, HZ - 1);
    const c = R_CIEL(Math.pow(ys / HZ, 1.25) * .92 + Math.max(0, 1 - Math.abs(x - SOLEIL.x) / (60 + p * 60)) * .25);
    const m = .55 * (1 - p) * (1 - p);
    let r = c[0] * m + 70 * (1 - m), g = c[1] * m + 44 * (1 - m), b = c[2] * m + 68 * (1 - m);
    r *= .8 + p * .45; g *= .8 + p * .45; b *= .8 + p * .3;
    if (hacher(x, y, 41) < .03) { r *= .8; g *= .8; b *= .8; }
    t.px[y * W + x] = MOUILLE.tramer(r, g, b, x, y, 2);
  }
  for (let y = YB; y < H; y++) for (let x = 0; x < W; x++) {
    const [X, Z] = solXZ(x, y);
    const n = fbm(X * .006, Z * .08, 3, 42);
    let k = .7 + (n - .5) * .16 - lisse(YB, H, y) * .1;
    // rides du vent : des crêtes fines, ourlées de clair côté soleil
    const ride = Math.sin(Z * 1.25 + fbm(X * .008, Z * .05, 3, 43) * 9 + X * .006);
    if (ride > .94) k += .07; else if (ride > .86) k += .025; else if (ride < -.94) k -= .045;
    // grain
    const h = hacher(x, y, 44);
    if (h < .025) k -= .1; else if (h > .985) k += .1;
    // le haut de plage, encore un peu humide
    k -= (1 - lisse(YB, YB + 14, y)) * .14;
    const [r, g, b] = R_SABLE(k);
    t.px[y * W + x] = SABLE.tramer(r, g, b, x, y, 2.2);
  }
}

// ---------------------------------------------------------------------------
// LA COQUE. Un fuselage en or couché, tourné de -0,23 rad : le nez s'est
// planté dans le sable à gauche, la tuyère est levée à droite. On peint dans
// le repère de la coque (s le long de l'axe, l en travers, en pixels).
// ---------------------------------------------------------------------------
const CQ = { x: 430, y: 168, A: 238, B: 70, th: -.23 };
const COS = Math.cos(CQ.th), SIN = Math.sin(CQ.th);
const versLocal = (x, y) => { const dx = x - CQ.x, dy = y - CQ.y; return [dx * COS + dy * SIN, -dx * SIN + dy * COS]; };
const versEcran = (s, l) => [CQ.x + s * COS - l * SIN, CQ.y + s * SIN + l * COS];
function profil(u) {
  if (u < 0) return Math.pow(Math.max(0, 1 - Math.pow(-u, 2.1)), .55);
  return 1 - .3 * u * u;
}
const sol = x => YB - 22 * Math.exp(-Math.pow((x - 206) / 46, 2)) - 6 * Math.exp(-Math.pow((x - 290) / 30, 2));
// La déchirure, en coordonnées locales
function dansDechirure(s, l) {
  const j = (fbm(s * .14, l * .14, 2, 51) - .5) * .7;
  return Math.pow((s + 24) / 44, 2) + Math.pow((l - 10) / 40, 2) < 1 + j;
}
const HUBLOTS = [[-158, -4], [-118, -4], [92, -6], [132, -6], [172, -6]];
const LAPIN_HUBLOT = 2;
let MASQUE_TEXTE = null;  // le nom du vaisseau, en repère local
function coque(t) {
  // le nom gravé « PRISE-1 » en repère local
  const s0 = 40, l0 = -44;
  MASQUE_TEXTE = new Set();
  glyphes3x5('PRISE-1', (gx, gy) => { for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) MASQUE_TEXTE.add((s0 + gx * 2 + i) * 1000 + (l0 + gy * 2 + j)); });
  for (let y = 20; y < YB; y++) for (let x = 150; x < 720; x++) {
    if (y >= sol(x)) continue;
    const [s, l] = versLocal(x + .5, y + .5);
    const u = s / CQ.A;
    if (u < -1 || u > .93) continue;
    const pr = profil(u), demi = CQ.B * pr;
    if (Math.abs(l) >= demi) continue;
    const v = l / demi;
    // l'or reflète le ciel : haut clair, bande spéculaire, ventre sombre,
    // rebond chaud du sable tout en bas
    let k = .6 - .36 * v;
    if (v < -.86) k += .22;
    else if (v > -.62 && v < -.44) k += .3;
    else if (v > -.44 && v < -.36) k += .12;
    if (v > .55) k -= .14;
    if (v > .86) k += .12;
    k += Math.max(0, u - .2) * .16;               // le soleil chauffe la queue
    if (u < -.78) k -= (-.78 - u) * .7;           // le nez dans l'ombre
    // bosses et roussi
    k += (fbm(s * .05, l * .08, 3, 52) - .5) * .18;
    const roussi = fbm(s * .03, l * .05, 3, 53) + (dansDechirure(s * .82, l * .82) ? .2 : 0) + Math.max(0, -u - .6) * .4;
    if (roussi > .6) k -= (roussi - .6) * 1.8;
    // plaques : anneaux tous les 34 px, deux lisses en long
    const sr = Math.round(s + 1000) % 34;
    const lis = Math.abs(l - .28 * demi) < .6 || Math.abs(l + .22 * demi) < .6;
    let c;
    if (sr === 0 || lis) c = C.o1;
    else if (sr === 1) c = k > .5 ? C.o7 : C.o5;
    else if ((sr === 3 || sr === 31) && Math.round(l + 100) % 5 === 0) c = k > .5 ? C.o7 : C.o5;   // rivets
    else { const [r, g, b] = R_OR(k); c = OR.tramer(r, g, b, x, y, 2.6); }
    if (MASQUE_TEXTE.has(Math.round(s) * 1000 + Math.round(l))) c = k > .6 ? C.o2 : C.o1;
    if (Math.abs(v) > .965 || (u < -.995)) c = C.o0;   // contour
    pose(x, y, c);
  }
  // La déchirure : le dedans noir, des membrures, des câbles qui rougeoient,
  // des lèvres de tôle retroussées et brûlées
  for (let y = 60; y < YB; y++) for (let x = 250; x < 480; x++) {
    if (!OBJ[y * W + x]) continue;
    const [s, l] = versLocal(x + .5, y + .5);
    if (!dansDechirure(s, l)) {
      // lèvre : on teste un peu à l'intérieur
      if (dansDechirure(s * .94 - 1.4, l * .94 + .6)) pose(x, y, l < 6 ? C.o7 : C.o2);
      continue;
    }
    let c = l > 30 ? C.n2 : C.n1;
    if (Math.round(s + 1000) % 11 === 0) c = C.n3;                       // membrures
    if (Math.round(s + 1000) % 11 === 1) c = C.n0;
    const cab = Math.abs(l - 18 - Math.sin(s * .2) * 6);
    if (cab < 1) c = C.f2;
    if (Math.abs(l + 2 - Math.sin(s * .13 + 2) * 8) < .8) c = C.n4;
    if (l > 34) c = C.f1;                                                // les braises au fond
    if (l > 40) c = (x + y) & 1 ? C.f2 : C.f3;
    pose(x, y, c);
  }
  // Hublots, dont un d'où un lapin regarde dehors
  HUBLOTS.forEach(([s, l], i) => {
    const [hx, hy] = versEcran(s, l).map(Math.round);
    balayerDisque(hx, hy, 9, (y, a, b) => { for (let x = a; x <= b; x++) pose(x, y, C.o1); });
    balayerDisque(hx, hy, 8, (y, a, b) => { for (let x = a; x <= b; x++) pose(x, y, x < hx - 1 || y < hy - 2 ? C.o6 : C.o3); });
    balayerDisque(hx, hy, 5, (y, a, b) => {
      for (let x = a; x <= b; x++) {
        let c = y < hy - 1 ? C.m3 : C.m1;
        if (x - hx === y - hy + 2 || x - hx === y - hy + 3) c = C.i6;      // le ciel s'y reflète
        pose(x, y, c);
      }
    });
    if (i === LAPIN_HUBLOT) {
      // tête blanche, deux yeux énormes, deux dents
      balayerDisque(hx, hy + 1, 4, (y, a, b) => { for (let x = a; x <= b; x++) pose(x, y, C.wh); });
      pose(hx - 2, hy - 4, C.wh); pose(hx - 2, hy - 5, C.wh); pose(hx + 2, hy - 4, C.wh); pose(hx + 2, hy - 5, C.wh);
      for (const ex of [-2, 1]) { pose(hx + ex, hy, C.wh); pose(hx + ex + 1, hy, C.k); pose(hx + ex, hy + 1, C.k); pose(hx + ex + 1, hy + 1, C.k); }
      pose(hx, hy + 3, C.k); pose(hx + 1, hy + 3, C.k); pose(hx, hy + 4, C.wh); pose(hx + 1, hy + 4, C.wh);
    }
    if (i === 0) { pose(hx - 3, hy - 2, C.wh); pose(hx - 2, hy - 1, C.wh); pose(hx - 1, hy, C.wh); pose(hx, hy + 1, C.wh); pose(hx + 1, hy - 1, C.wh); }   // vitre fêlée
  });
  // La dérive cassée, au-dessus de la queue : balayée vers l'arrière, pointe
  // arrachée en dents de scie
  const pf = [[118, -62], [204, -54], [238, -128], [222, -132], [214, -124], [206, -140], [190, -138], [176, -150]].map(([s, l]) => versEcran(s, l));
  balayerPoly(pf, (y, a, b) => {
    for (let x = a; x <= b; x++) {
      const [s, l] = versLocal(x + .5, y + .5);
      let k = .52 + (s - 150) * .004 - (l + 60) * -.002 + (fbm(s * .06, l * .06, 2, 54) - .5) * .15;
      if (Math.round(l + 1000) % 26 === 0) k -= .25;
      const [r, g, b] = R_OR(k);
      pose(x, y, OR.tramer(r, g, b, x, y, 2.6));
    }
  });
  for (let i = 0; i < pf.length - 1; i++) if (i !== 0) t.ligne(pf[i][0], pf[i][1], pf[i + 1][0], pf[i + 1][1], C.o0);
  t.ligne(pf[1][0], pf[1][1], pf[2][0], pf[2][1], C.o7);
  // Une bande rose peinte par les lapins sur la dérive
  {
    const [bx, by] = versEcran(196, -100);
    texte(t, 'BWA', Math.round(bx) - 8, Math.round(by) - 2, C.q2, 1, C.q1);
  }
  // La tuyère : cône de fer évasé, suie, cerclages
  for (let y = 40; y < 200; y++) for (let x = 600; x < 740; x++) {
    const [s, l] = versLocal(x + .5, y + .5);
    const u = s / CQ.A;
    if (u <= .925 || u > 1.08) continue;
    const r0 = CQ.B * profil(.93) * (.62 + (u - .93) * 2.4);
    if (Math.abs(l) >= r0) continue;
    const v = l / r0;
    let k = 50 - v * 26 + (u > 1.06 ? -20 : 0);
    if (Math.round(s) % 9 === 0) k -= 16;
    if (v < -.7) k += 26;
    if (Math.abs(v) > .93) k = 18;
    pose(x, y, FER.tramer(k * 1.05, k, k * 1.15, x, y, 2));
  }
  {
    // la bouche de la tuyère, vue de biais : une ellipse noire bordée de rouge
    const [ex, ey] = versEcran(1.08 * CQ.A, 0);
    const R = CQ.B * profil(.93) * (.62 + .15 * 2.4);
    balayerEllipse(ex, ey, 5, R, (y, a, b) => { for (let x = a; x <= b; x++) pose(x, y, C.n0); pose(a, y, C.f1); pose(b, y, C.n3); });
  }
  // Le sable repoussé qui enterre le nez
  for (let x = 140; x < 340; x++) {
    const top = Math.round(sol(x));
    for (let y = top; y < YB + 2; y++) {
      const k = .6 + (y === top ? .2 : 0) + (fbm(x * .1, y * .1, 2, 55) - .5) * .2 - (y - top) * .006 + (x > 206 ? .05 : -.05);
      const [r, g, b] = R_SABLE(k);
      pose(x, y, SABLE.tramer(r, g, b, x, y, 2.2));
    }
  }
}

// ---------------------------------------------------------------------------
// Ventouses de débouchage plantées dans la coque (et ailleurs) : cloche de
// caoutchouc rouge, manche de bois. dir = angle du manche à l'écran.
// ---------------------------------------------------------------------------
function ventouse(t, bx, by, dir, L) {
  const ax = Math.cos(dir), ay = Math.sin(dir), px = -ay, py = ax;
  const R = L + 4;
  for (let y = Math.floor(by - R); y <= by + R; y++) for (let x = Math.floor(bx - R); x <= bx + R; x++) {
    const dx = x + .5 - bx, dy = y + .5 - by;
    const a = dx * ax + dy * ay, b = dx * px + dy * py;
    // cloche
    const q = (a / 7.5) ** 2 + (b / 9) ** 2;
    if (a >= -.5 && q < 1) {
      const lum = -b * .6 * Math.sign(px + py * -.3 || 1) + (1 - q) * 4 - a * .2;
      pose(x, y, q > .78 || a < .5 ? C.p1 : lum > 3.2 ? C.p4 : lum > .8 ? C.p3 : C.p2);
      continue;
    }
    // manche
    if (a > 6 && a < L && Math.abs(b) < 1.7) {
      pose(x, y, Math.abs(b) > 1.15 ? C.t1 : b < 0 ? C.b4 : C.b2);
      continue;
    }
    // bout du manche arrondi
    if (Math.hypot(a - L, b) < 2.2) pose(x, y, b < 0 ? C.b3 : C.b2);
  }
}

// ---------------------------------------------------------------------------
// La roche « BWAAAH » : un bloc volcanique à facettes, éclairé à droite.
// ---------------------------------------------------------------------------
function roche(t) {
  const P = [[36, YB + 4], [40, 214], [62, 186], [100, 172], [138, 176], [168, 194], [186, 222], [194, YB + 4]];
  balayerPoly(P, (y, a, b) => {
    for (let x = a; x <= b; x++) {
      const cx = Math.floor((x + y * .6) / 24), cy = Math.floor((y - x * .35) / 18);
      let k = 38 + (x - 36) * .22 - (y - 172) * .12 + (hacher(cx, cy, 61) - .5) * 26 + (fbm(x * .12, y * .12, 2, 62) - .5) * 12;
      if (y > YB - 10) k -= (y - (YB - 10)) * 2.4;
      pose(x, y, ROCHE.tramer(k * .95, k * .8, k * 1.08, x, y, 2.4));
    }
  });
  for (let i = 0; i < P.length - 1; i++) t.ligne(P[i][0], P[i][1], P[i + 1][0], P[i + 1][1], i >= 3 ? C.r5 : C.r0);
  // mousse tropicale sur le dessus
  for (let x = 60; x < 166; x++) for (let k = 0; k < 4; k++) {
    if (hacher(x, k, 63) < .5 - k * .1) {
      const y = Math.round(178 + Math.abs(x - 100) * .22 + Math.pow(Math.max(0, x - 136), 1.4) * .15) + k;
      if (OBJ[y * W + x]) pose(x, y, k === 0 ? C.g5 : C.g3);
    }
  }
  // BWAAAH à la bombe rose, qui coule
  const s = 'BWAAAH', ech = 3, lw = largeurTexte(s, ech), x0 = Math.round(116 - lw / 2), y0 = 196;
  glyphes3x5(s, (gx, gy) => t.rect(x0 + gx * ech + 1, y0 + gy * ech + 1, ech, ech, C.q1));
  glyphes3x5(s, (gx, gy) => t.rect(x0 + gx * ech, y0 + gy * ech, ech, ech, gy === 0 ? C.q3 : C.q2));
  for (let i = 0; i < 9; i++) {
    const dx = x0 + Math.floor(hacher(i, 0, 64) * lw), L = 3 + Math.floor(hacher(i, 1, 64) * 8);
    if (T.lire(dx, y0 + 14) !== C.q2 && T.lire(dx, y0 + 12) !== C.q2) continue;
    for (let k = 0; k < L; k++) t.pt(dx, y0 + 15 + k, k === L - 1 ? C.q3 : C.q2);
  }
  // une tête de lapin taguée à côté
  lapinTag(t, 58, 228, C.q3);
}
// Une tête de lapin crétin en quelques traits de bombe.
function lapinTag(t, cx, cy, c) {
  balayerEllipse(cx, cy, 9, 7, (y, a, b) => { t.pt(a, y, c); t.pt(b, y, c); });
  t.hl(cx - 5, cx + 5, cy - 8, c); t.hl(cx - 5, cx + 5, cy + 8, c);
  for (const s of [-1, 1]) {
    for (let k = 0; k < 10; k++) { t.pt(cx + s * 3 + s * (k >> 3), cy - 8 - k, c); t.pt(cx + s * 6 + s * (k >> 3), cy - 8 - k, c); }
    t.hl(cx + s * 3 + (s < 0 ? -3 : 0), cx + s * 3 + (s < 0 ? 0 : 3), cy - 18, c);
    balayerDisque(cx + s * 3, cy - 2, 2, (y, a, b) => { t.pt(a, y, c); t.pt(b, y, c); });
    t.pt(cx + s * 3, cy - 2, C.k);
  }
  t.rect(cx - 2, cy + 3, 2, 3, c); t.rect(cx + 1, cy + 3, 2, 3, c);
}

// ---------------------------------------------------------------------------
// Palmiers : tronc annelé courbe (bord droit brûlé par le soleil), palmes en
// arcs retombants, folioles alternées, noix de coco.
// ---------------------------------------------------------------------------
function palmier(t, x0, y0, x1, y1, courbe, w0, palmes, graine) {
  const pt = s => {
    const a = (1 - s) * (1 - s), b = 2 * s * (1 - s), c = s * s;
    return [a * x0 + b * (x0 + courbe) + c * x1, a * y0 + b * ((y0 + y1) / 2) + c * y1];
  };
  const n = Math.ceil(Math.abs(y0 - y1) * 1.3);
  let arc = 0, prec = pt(0);
  for (let i = 0; i <= n; i++) {
    const s = i / n, [px, py] = pt(s);
    arc += Math.hypot(px - prec[0], py - prec[1]); prec = [px, py];
    const w = w0 * (1 - s * .45);
    const anneau = (arc % 7);
    for (let x = Math.floor(px - w); x <= px + w; x++) {
      const rel = (x + .5 - px) / w;
      let k = 34 + rel * 26 + (rel > .55 ? 22 : 0);
      if (anneau < 1.3) k -= 14; else if (anneau < 2.5) k += 8;
      const c = Math.abs(rel) > .86 ? C.t0 : TRONC.tramer(k * 1.2, k * .85, k * .75, x, Math.round(py), 2.4);
      pose(x, Math.round(py), c);
    }
  }
  // palmes
  for (let f = 0; f < palmes; f++) {
    const an = -Math.PI / 2 + (f / (palmes - 1) - .5) * 4.4 + (hacher(f, 0, graine) - .5) * .3;
    const L = 52 + hacher(f, 1, graine) * 30;
    const tombe = 1.1 + hacher(f, 2, graine) * .5;
    const P = s => [x1 + Math.cos(an) * L * s, y1 + Math.sin(an) * L * s + tombe * L * s * s * .7];
    const pas = 1 / (L * 1.2);
    for (let s = .06; s < 1; s += pas) {
      const [sx, sy] = P(s), [nx, ny] = P(s + .02);
      let dx = nx - sx, dy = ny - sy; const dl = Math.hypot(dx, dy) || 1; dx /= dl; dy /= dl;
      const fl = 16 * Math.sin(Math.PI * Math.min(1, s * 1.1)) * (1 - s * .35);
      for (const cote of [-1, 1]) {
        if (((s / pas) | 0) % 2) continue;
        const ex = sx + (-dy * cote) * fl + dx * fl * .5, ey = sy + (dx * cote) * fl + dy * fl * .5 + fl * .55;
        const dessus = (-dy * cote) * -0.4 + (dx * cote) * -1 > 0;
        const lit = ex > x1 + 10;
        t.ligne(sx, sy, ex, ey, 0, (c, xx, yy) => { if (MARQUE) OBJ[yy * W + xx] = 1; return dessus ? (lit ? C.g4 : C.g3) : (lit ? C.g3 : C.g1); });
        if (lit && dessus) pose(ex, ey, C.g6);
        else pose(ex, ey, C.g0);
      }
      pose(sx, sy, s < .5 ? C.t3 : C.g2);
      pose(sx, sy + 1, C.g0);
    }
  }
  // noix de coco
  for (const [dx, dy] of [[-5, 4], [3, 6], [-1, 9]]) {
    balayerDisque(Math.round(x1 + dx), Math.round(y1 + dy), 3, (y, a, b) => { for (let x = a; x <= b; x++) pose(x, y, x > x1 + dx && y < y1 + dy ? C.t4 : C.t1); });
    pose(x1 + dx + 1, y1 + dy - 1, C.t5);
  }
}

// ---------------------------------------------------------------------------
// Débris au bord de l'eau à droite : plaques d'or plantées dans le sable, un
// hublot arraché, un bout de dérive qui brûle encore.
// ---------------------------------------------------------------------------
const FEU = { x: 748, y: 236 };
function debris(t) {
  const plaques = [
    [[690, YB + 2], [694, 216], [716, 206], [722, YB + 2]],
    [[732, YB + 3], [744, 222], [770, 226], [764, YB + 3]],
    [[782, YB + 2], [788, 196], [800, 188], [814, 200], [810, YB + 2]]
  ];
  plaques.forEach((P, i) => {
    balayerPoly(P, (y, a, b) => {
      for (let x = a; x <= b; x++) {
        const u = (x - a) / Math.max(1, b - a);
        let k = .3 + u * .45 + (fbm(x * .1, y * .1, 2, 70 + i) - .5) * .2 - (y > YB - 6 ? .2 : 0);
        if ((x + i * 7) % 13 === 0) k -= .2;
        const [r, g, b2] = R_OR(k);
        pose(x, y, OR.tramer(r, g, b2, x, y, 2.6));
      }
    });
    for (let k = 0; k < P.length - 1; k++) t.ligne(P[k][0], P[k][1], P[k + 1][0], P[k + 1][1], k === P.length - 2 ? C.o6 : C.o0);
  });
  // rivets sur la grande plaque
  for (let y = 204; y < YB; y += 7) { pose(797, y, C.o7); pose(805, y + 3, C.o7); }
  // le hublot arraché, couché
  balayerEllipse(836, YB - 2, 12, 5, (y, a, b) => { for (let x = a; x <= b; x++) pose(x, y, C.o2); pose(a, y, C.o0); pose(b, y, C.o6); });
  balayerEllipse(836, YB - 3, 7, 2, (y, a, b) => { for (let x = a; x <= b; x++) pose(x, y, C.m2); });
  // la ventouse plantée dans la grande plaque
  ventouse(t, 800, 214, -1.15, 26);
  // le bout de tôle qui brûle : noirci
  for (let x = FEU.x - 10; x < FEU.x + 10; x++) for (let y = FEU.y - 4; y < YB + 2; y++) if (OBJ[y * W + x]) t.teinte(x, y, PAL, C.n0, .55);
}

// ---------------------------------------------------------------------------
// Le haut de plage : laisse de mer (algues, coquillages), traces de pattes de
// lapins, morceaux d'or qui brillent, étoiles de mer.
// ---------------------------------------------------------------------------
const ECLATS = [];
function plage(t) {
  // laisse de mer, en dents irrégulières le long de YB
  for (let x = 0; x < SORTIE_X; x++) {
    if (OBJ[(YB + 1) * W + x]) continue;
    const y = YB + 3 + Math.round(Math.sin(x * .05) * 1.5 + fbm(x * .04, 3, 2, 81) * 3);
    const n = fbm(x * .15, 1, 2, 82);
    if (n > .45) { t.pt(x, y, C.g1); if (n > .55) t.pt(x, y - 1, C.g2); if (n > .62) t.pt(x, y + 1, C.t1); }
    if (hacher(x, 0, 83) < .02) { t.pt(x, y - 1, C.wh); t.pt(x + 1, y - 1, C.q3); t.pt(x, y, C.wg); }
  }
  // coquillages et étoiles de mer dispersés
  for (let i = 0; i < 26; i++) {
    const x = 60 + Math.floor(hacher(i, 0, 84) * 790), y = YB + 16 + Math.floor(hacher(i, 1, 84) * (H - YB - 30));
    if (i % 7 === 0) {
      const c = C.f3;
      for (let k = -2; k <= 2; k++) { t.pt(x + k, y, c); t.pt(x, y + k, c); }
      t.pt(x - 1, y - 1, C.f2); t.pt(x + 1, y + 1, C.f2); t.pt(x, y, C.f4);
    } else {
      t.pt(x, y, C.wh); t.pt(x + 1, y, C.q3); t.pt(x - 1, y, C.wg); t.pt(x, y - 1, C.wh); t.pt(x, y + 1, C.a3);
    }
  }
  // traces de lapins : deux longues pattes arrière côte à côte, deux petites
  // devant, par bonds
  const pistes = [
    { x: 120, y: 270, dx: 30, dy: 9, n: 13, c: .3 },
    { x: 380, y: 560, dx: 34, dy: -12, n: 11, c: -.25 },
    { x: 560, y: 300, dx: 28, dy: 13, n: 9, c: .5 }
  ];
  for (const P of pistes) {
    let x = P.x, y = P.y, ang = Math.atan2(P.dy, P.dx);
    for (let i = 0; i < P.n; i++) {
      const e = .7 + (y - YB) / 500;
      const ax = Math.cos(ang), ay = Math.sin(ang) * .5;
      const empreinte = (cx, cy, lo, la) => {
        for (let k = -lo; k <= lo; k++) for (let j = -la; j <= la; j++) {
          const qx = Math.round(cx + ax * k - ay * j * 2), qy = Math.round(cy + ay * k + ax * j * .5);
          if (qx < 0 || qx >= W || qy < YB || qy >= H) continue;
          t.pt(qx, qy, j === la ? C.a6 : C.a3);
        }
      };
      empreinte(x + ay * 8, y - ax * 3, Math.round(4 * e), 1);
      empreinte(x - ay * 8, y + ax * 3, Math.round(4 * e), 1);
      empreinte(x + ax * 12 * e, y + ay * 12 * e - 1, 1, 1);
      empreinte(x + ax * 17 * e, y + ay * 17 * e + 1, 1, 1);
      ang += P.c * .25 * Math.sin(i * .9);
      x += Math.cos(ang) * P.dx * e * 1.1; y += Math.sin(ang) * Math.abs(P.dy) * Math.sign(P.dy) * e + (Math.sin(ang) * 0);
      if (x > SORTIE_X - 10) break;
    }
  }
  // éclats d'or semés par le crash
  for (let i = 0; i < 16; i++) {
    const x = 220 + Math.floor(hacher(i, 0, 85) * 600), y = YB + 8 + Math.floor(hacher(i, 1, 85) * 220);
    t.pt(x, y, C.o5); t.pt(x + 1, y, C.o3); t.pt(x, y + 1, C.o2); t.pt(x - 1, y, C.o6);
    ECLATS.push([x, y, hacher(i, 2, 85) * 6]);
  }
}

// Les ombres portées : le soleil est bas, derrière à droite. Un point à la
// hauteur h au-dessus du pied du fond (YB) jette son ombre à (x - h·KX,
// YB + h·KY). On remonte la projection pour chaque pixel de sable.
function ombres(t) {
  const KX = .95, KY = .3;
  for (let y = YB + 1; y < YB + 90; y++) for (let x = 0; x < SORTIE_X + 10; x++) {
    const h = (y - YB) / KY, sx = Math.round(x + h * KX), sy = Math.round(YB + 2 - h);
    if (sx < 0 || sx >= W || sy < 0) continue;
    if (!OBJ[sy * W + sx]) continue;
    const k = .5 - (y - YB) / 90 * .2;
    t.teinte(x, y, PAL, C.w0, k);
  }
}

// ---------------------------------------------------------------------------
// La sortie : une passerelle de planches entre les palmiers, cordes sur
// piquets, panneau de bois « FÊTE FORAINE » peint en rose par les lapins.
// ---------------------------------------------------------------------------
function passerelle(t) {
  const y0 = 338, y1 = 574;
  for (let y = y0; y < y1; y++) {
    const xd = SORTIE_X + Math.round((y1 - y) * .04);
    for (let x = xd; x < W; x++) {
      const pl = Math.floor((x - xd) / 11), fx = (x - xd) % 11;
      let k = 96 + (hacher(pl, 0, 91) - .5) * 16 + (fbm(x * .3, y * .02, 2, 92 + pl) - .5) * 16;
      if (fx === 10) k = 24;
      else if (fx === 0) k += 12;
      if ((y - y0) % 59 < 2 && (fx === 4 || fx === 6)) k = 22;          // clous
      if (hacher(x, y >> 2, 93) < .06) k -= 8;
      t.px[y * W + x] = BOIS.tramer(k * 1.25, k * .95, k * .7, x, y, 2.2);
    }
    // sable soufflé sur le bord des planches
    for (let k = 0; k < 5; k++) if (hacher(y, k, 94) < .5 - k * .08) t.pt(xd + k, y, C.a5);
    t.pt(xd - 1, y, C.a2);
  }
  // bords de la passerelle
  t.hl(SORTIE_X + 9, W - 1, y0, C.b4); t.hl(SORTIE_X, W - 1, y1, C.t0); t.hl(SORTIE_X, W - 1, y1 + 1, C.a2);
  // piquets et cordes
  const piquets = [[SORTIE_X + 12, y0], [SORTIE_X + 70, y0], [SORTIE_X + 4, y1 - 2], [SORTIE_X + 62, y1 - 2]];
  for (const [px, py] of piquets) {
    for (let y = py - 28; y < py + 2; y++) { t.pt(px, y, C.b4); t.pt(px + 1, y, C.b3); t.pt(px + 2, y, C.b1); }
    t.hl(px, px + 2, py - 28, C.b4);
  }
  for (const [a, b] of [[0, 1], [2, 3]]) {
    const [ax, ay] = piquets[a], [bx] = piquets[b];
    for (let x = ax + 1; x <= W; x++) {
      const u = (x - ax) / (bx - ax);
      const yy = Math.round(ay - 24 + Math.sin(Math.min(1, u) * Math.PI) * 6 + (u > 1 ? (u - 1) * 8 : 0));
      t.pt(x, yy, C.b4); t.pt(x, yy + 1, C.b1);
    }
  }
  // le panneau
  const px = 904 + DX, py = 330;
  for (let y = py - 74; y < py + 6; y++) { t.pt(px, y, C.b3); t.pt(px + 1, y, C.b2); t.pt(px + 2, y, C.t1); }
  const bx0 = 862 + DX, bx1 = 952 + DX, by0 = py - 76, by1 = py - 38;
  for (let y = by0; y < by1; y++) for (let x = bx0; x < bx1; x++) {
    const pl = Math.floor((y - by0) / 9), bord = x === bx0 || x === bx1 - 1 || y === by0 || y === by1 - 1;
    let k = 100 + (hacher(pl, 0, 95) - .5) * 14 + (fbm(x * .2, y * .5, 2, 96) - .5) * 18 + (x > bx1 - 20 ? 12 : 0);
    if ((y - by0) % 9 === 8) k = 22;
    t.pt(x, y, bord ? C.t0 : BOIS.tramer(k * 1.25, k * .95, k * .7, x, y, 2.2));
  }
  const lw1 = largeurTexte('FETE', 2), lw2 = largeurTexte('FORAINE', 2);
  const xt1 = Math.round((bx0 + bx1 - 14 - lw1) / 2), xt2 = Math.round((bx0 + bx1 - 14 - lw2) / 2);
  texte(t, 'FETE', xt1, by0 + 6, C.q2, 2, C.q1);
  // l'accent circonflexe
  t.rect(xt1 + 8, by0 + 2, 2, 2, C.q2); t.rect(xt1 + 10, by0 + 1, 2, 2, C.q2); t.rect(xt1 + 12, by0 + 2, 2, 2, C.q2);
  texte(t, 'FORAINE', xt2, by0 + 21, C.wh, 2, C.t0);
  // la flèche
  for (let k = 0; k < 7; k++) t.vl(bx1 - 12 + k, by0 + 18 - 6 + k, by0 + 18 + 6 - k, C.q2);
  t.rect(bx1 - 20, by0 + 16, 8, 4, C.q2);
  // ventouse plantée dans le panneau, pour le style
  ventouse(t, bx0 + 4, by0 + 2, -2.2, 20);
}

// ===========================================================================
// LA SUITE DE LA PLAGE (x 960-2400) : ce que les lapins ont fait du rivage.
// Même lumière : le soleil couchant est derrière, à droite ; tout ce qui est
// debout a son bord droit brûlé d'orange et son ombre violette vers l'avant.
// ===========================================================================
const R_PLAST = rampe(['#0a1a3a', '#123a6e', '#1c5aa4', '#2e82d0', '#62b2ee', '#b4e2ff']);
const R_PAILLE = rampe(['#1c100e', '#4a2e12', '#7a5420', '#a87c34', '#d0a850', '#f0d488']);
const R_FER = rampe(['#0b0810', '#17121e', '#26202e', '#3a3244', '#554a5e', '#73667a']);
// Remplit une zone avec f(x, y) → couleur (0 = rien), cernée de noir ; marque OBJ.
function forme(x0, y0, x1, y1, f, bord = C.k) {
  x0 = Math.floor(x0); y0 = Math.floor(y0); x1 = Math.ceil(x1); y1 = Math.ceil(y1);
  const l = x1 - x0 + 1, h = y1 - y0 + 1, m = new Uint32Array(l * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < l; x++) m[y * l + x] = f(x0 + x, y0 + y) || 0;
  const v = (x, y) => x >= 0 && y >= 0 && x < l && y < h && m[y * l + x];
  for (let y = -1; y <= h; y++) for (let x = -1; x <= l; x++) {
    const c = v(x, y);
    if (c) pose(x0 + x, y0 + y, c);
    else if (bord && (v(x - 1, y) || v(x + 1, y) || v(x, y - 1) || v(x, y + 1))) pose(x0 + x, y0 + y, bord);
  }
}
const tr = (R, P, k, x, y, d = 2.4) => { const [r, g, b] = R(k); return P.tramer(r, g, b, x, y, d); };
// le sable amassé au pied de ce qui est planté
function butte(xa, xb, base, haut) {
  for (let x = xa; x <= xb; x++) {
    const u = (x - xa) / Math.max(1, xb - xa), top = Math.round(base - Math.sin(u * Math.PI) * haut);
    for (let y = top; y <= base + 1; y++) pose(x, y, tr(R_SABLE, SABLE, .62 + (y === top ? .16 : 0) + u * .08 - (y - top) * .02, x, y, 2.2));
  }
}

// ---- Les cabines de plage (WC de chantier) : plastique bleu côtelé, toit
// blanc arrondi, lune découpée dans la porte. La troisième est ouverte.
const CABINES = [{ x: 1004, tag: false }, { x: 1062, tag: true }, { x: 1120, ouverte: true }];
const CAB_H = 84, CAB_L = 46, CAB_BASE = YB + 10;
function cabine(t, C0) {
  const x0 = C0.x, x1 = x0 + CAB_L - 1, base = CAB_BASE, haut = base - CAB_H;
  // la caisse côtelée
  forme(x0, haut + 8, x1, base, (x, y) => {
    const u = (x - x0) / (CAB_L - 1);
    let k = .32 + u * .4 - (y > base - 5 ? .12 : 0);
    if ((x - x0) % 6 === 0) k -= .1; else if ((x - x0) % 6 === 1) k += .06;
    if (x - x0 < 3) k -= .12; if (x1 - x < 3) k += .1;
    return tr(R_PLAST, PLAST, k, x, y, 2.2);
  });
  // le toit blanc
  forme(x0 - 2, haut, x1 + 2, haut + 9, (x, y) => {
    const u = (x - x0 + 2) / (CAB_L + 3), dy = y - haut;
    if (dy < 2 && (u < .06 || u > .94)) return 0;
    return dy < 2 ? (u > .55 ? C.wh : C.wg) : dy > 7 ? C.u4 : u > .62 ? C.wh : u > .2 ? C.wg : C.u5;
  });
  for (let x = x0 + 6; x < x1 - 4; x += 8) pose(x, haut + 1, C.u4);
  // la porte
  const px0 = x0 + 7, px1 = x1 - 7, py0 = haut + 15, py1 = base - 4;
  if (C0.ouverte) {
    // dedans : le noir, et la cuvette blanche qui luit un peu
    for (let y = py0; y <= py1; y++) for (let x = px0; x <= px1; x++) pose(x, y, y > py1 - 22 ? C.n1 : C.n0);
    const cx = (px0 + px1) >> 1;
    forme(cx - 8, py1 - 20, cx + 8, py1 - 2, (x, y) => {
      const dy = y - (py1 - 20);
      if (dy < 7) return Math.abs(x - cx) <= 7 - (dy < 2 ? 1 : 0) ? (dy < 3 ? C.wh : C.wg) : 0;
      return Math.abs(x - cx) <= 4 ? (x > cx ? C.wg : C.u5) : 0;
    }, C.n0);
    for (let x = cx - 5; x <= cx + 5; x++) pose(x, py1 - 15, C.u3);
    // le battant, ouvert vers nous à gauche (vu de biais)
    forme(px0 - 16, py0 - 3, px0, py1 + 3, (x, y) => {
      const u = (x - (px0 - 16)) / 16, ytop = py0 - 3 + (1 - u) * 6, ybas = py1 + 3 - (1 - u) * 4;
      if (y < ytop || y > ybas) return 0;
      return tr(R_PLAST, PLAST, .5 + u * .2 - (Math.round(y) % 9 === 0 ? .1 : 0), x, y, 2);
    });
  } else {
    for (let y = py0; y <= py1; y++) { pose(px0, y, C.c1); pose(px1, y, C.c4); }
    for (let x = px0; x <= px1; x++) { pose(x, py0, C.c1); pose(x, py1, C.c0); }
    // la lune
    const lx = (px0 + px1) >> 1, ly = py0 + 10;
    balayerDisque(lx, ly, 5, (y, a, b) => { for (let x = a; x <= b; x++) if (Math.hypot(x - lx - 2.5, y - ly + 1) > 4.2) pose(x, y, C.n0); });
    // la poignée et le voyant
    pose(px1 - 4, py0 + 34, C.wg); pose(px1 - 4, py0 + 35, C.wg); pose(px1 - 3, py0 + 35, C.u3);
    for (let x = px1 - 9; x <= px1 - 2; x++) for (let y = py0 + 26; y <= py0 + 28; y++) pose(x, y, x < px1 - 5 ? C.p3 : C.wg);
  }
  // l'aération sur le toit
  for (let y = haut - 6; y < haut; y++) for (let x = x1 - 12; x < x1 - 6; x++) pose(x, y, y === haut - 6 ? C.wh : x === x1 - 7 ? C.u5 : C.wg);
  // le tag des lapins
  if (C0.tag) {
    texte(t, 'BWAH', x0 + 6, haut + 46, C.q2, 2, C.q1);
    for (const dx of [8, 14, 27]) for (let k = 0; k < 3 + (dx % 4); k++) t.pt(x0 + dx, haut + 57 + k, C.q2);
  } else if (!C0.ouverte) lapinTag(t, x0 + 23, haut + 58, C.q3);
  butte(x0 - 4, x1 + 4, base + 1, 3);
}

// ---- La paillote « BWAR » : bambou, toit de paille effilochée, comptoir à
// cocktails de carotte. Deux torches tiki de part et d'autre.
const PAIL = { x0: 1234, x1: 1378, sol: YB + 12, toit: 118 };
const TORCHES = [{ x: 1220, y: 176 }, { x: 1394, y: 176 }];
function bambou(x, y0, y1, l = 2) {
  for (let y = y0; y <= y1; y++) {
    const noeud = (y - y0) % 15 < 2;
    for (let d = -l; d <= l; d++) pose(x + d, y, Math.abs(d) === l ? C.t0 : noeud ? (d > 0 ? C.h4 : C.h2) : d > 0 ? C.h5 : d === 0 ? C.h4 : C.h3);
  }
}
function paillote(t) {
  const { x0, x1, sol: s, toit } = PAIL;
  // le fond sous le toit : étagère dans l'ombre, bouteilles
  for (let y = toit + 34; y < s - 44; y++) for (let x = x0 + 8; x < x1 - 8; x++) pose(x, y, (y + (x >> 3)) % 17 === 0 ? C.n2 : C.n1);
  for (let x = x0 + 14; x < x1 - 14; x += 9) {
    const c = [C.p3, C.g4, C.f3, C.c3, C.q2][(x >> 3) % 5], h = 8 + ((x * 7) % 5);
    for (let y = s - 52 - h; y < s - 52; y++) { pose(x, y, c); pose(x + 1, y, c); pose(x + 2, y, C.n0); }
    pose(x, s - 52 - h, C.wh);
  }
  for (let x = x0 + 8; x < x1 - 8; x++) { pose(x, s - 52, C.b3); pose(x, s - 51, C.t1); }
  // les poteaux
  for (const x of [x0 + 4, x1 - 4]) bambou(x, toit + 20, s, 2);
  // le comptoir : lattes de bambou debout, plateau de bois
  forme(x0, s - 44, x1, s, (x, y) => {
    const lat = (x - x0) % 7, noeud = (y - (s - 44) + (x >> 3) * 5) % 18 < 2;
    if (lat === 0) return C.t1;
    let k = .45 + (lat / 7) * .3 - (y > s - 4 ? .2 : 0) + (noeud ? -.15 : 0) + (x - x0) / (x1 - x0) * .12;
    return tr(R_PAILLE, PAILLE, k, x, y, 2);
  });
  forme(x0 - 6, s - 50, x1 + 6, s - 44, (x, y) => y === s - 50 ? C.b4 : (y === s - 44 ? C.t1 : x > x1 - 30 ? C.b3 : C.b2));
  // sur le comptoir : noix de coco à paille, cocktail de carotte, une ventouse
  for (const cx of [x0 + 26, x0 + 58, x1 - 40]) {
    balayerDisque(cx, s - 55, 5, (y, a, b) => { for (let x = a; x <= b; x++) if (y < s - 50) pose(x, y, x > cx + 1 ? C.t4 : y < s - 57 ? C.wg : C.t2); });
    t.ligne(cx + 2, s - 59, cx + 6, s - 68, C.q2); pose(cx + 6, s - 69, C.q3);
  }
  for (let y = s - 64; y < s - 50; y++) for (let x = x0 + 88; x < x0 + 96; x++) pose(x, y, y < s - 62 ? C.wg : x === x0 + 88 ? C.f2 : C.f3);
  for (let k = 0; k < 4; k++) { pose(x0 + 92 + k, s - 66 - k, C.g4); pose(x0 + 90 - k, s - 66 - k, C.g3); }
  ventouse(t, x1 - 14, s - 52, -1.9, 18);
  // l'enseigne
  const ex0 = x0 + 34, ex1 = x1 - 34, ey0 = toit + 40, ey1 = toit + 58;
  forme(ex0, ey0, ex1, ey1, (x, y) => tr(R_PAILLE, PAILLE, .55 + (fbm(x * .2, y * .5, 2, 501) - .5) * .2 + (x > ex1 - 12 ? .1 : 0), x, y, 2));
  const lw = largeurTexte('BWAR', 3);
  texte(t, 'BWAR', Math.round((ex0 + ex1 - lw) / 2), ey0 + 2, C.q2, 3, C.q1);
  // le toit de paille : un grand trapèze effiloché
  const tx0 = x0 - 20, tx1 = x1 + 20, ty0 = toit, ty1 = toit + 38;
  forme(tx0, ty0 - 12, tx1, ty1 + 12, (x, y) => {
    const u = (x - tx0) / (tx1 - tx0);
    const haut = ty0 - 12 + Math.abs(u - .5) * 2 * 18;          // le faîte au milieu
    const frange = ty1 + Math.floor(hacher(x, 0, 502) * 10) - (x % 3 === 0 ? 3 : 0);
    if (y < haut || y > frange) return 0;
    const brin = fbm(x * .7, y * .05, 2, 503);
    let k = .5 + (u - .5) * .25 + (brin - .5) * .5 - (y - haut) * .004 + (y > ty1 ? -.12 : 0);
    if ((y - Math.round(haut)) % 11 === 0) k -= .18;              // les rangs de paille
    return tr(R_PAILLE, PAILLE, k, x, y, 2.2);
  });
  // les torches tiki
  for (const T0 of TORCHES) {
    bambou(T0.x, T0.y, PAIL.sol + 2, 1);
    forme(T0.x - 4, T0.y - 8, T0.x + 4, T0.y, (x, y) => y === T0.y - 8 ? C.n4 : x > T0.x + 1 ? C.n3 : C.n2);
  }
  butte(x0 - 10, x1 + 10, s + 1, 2);
}

// ---- Parasol, transat, tonneaux de « jus de carotte »
function parasol(t) {
  const cx = 1430, top = 160, base = YB + 14;
  for (let y = top; y <= base; y++) { pose(cx, y, C.wg); pose(cx + 1, y, C.u3); }
  forme(cx - 50, top - 22, cx + 50, top + 8, (x, y) => {
    const dx = (x - cx) / 50, dome = top + 6 - Math.sqrt(Math.max(0, 1 - dx * dx)) * 26;
    const festons = top + 4 + Math.round(Math.abs(Math.sin(dx * 9)) * 4);
    if (y < dome || y > festons || Math.abs(dx) > 1) return 0;
    const sect = Math.floor((Math.atan2(y - top - 20, x - cx) + Math.PI) / .32) & 1;
    const lum = .55 + dx * .3 - (y - dome) * .01;
    return sect ? (lum > .7 ? C.q3 : lum > .4 ? C.q2 : C.q1) : (lum > .6 ? C.wh : lum > .3 ? C.wg : C.u4);
  });
  pose(cx, top - 21, C.o6); pose(cx + 1, top - 21, C.o5); pose(cx, top - 22, C.o7);
  // le transat : toile rayée cyan sur cadre de bois, penché vers la mer
  const ax = 1460, ay = YB + 12;
  forme(ax, ay - 36, ax + 44, ay, (x, y) => {
    const u = (x - ax) / 44;
    const yHaut = ay - 36 + u * 22, yBas = yHaut + 7;
    if (u < .62 ? (y < yHaut || y > yBas) : (y < ay - 14 || y > ay - 8)) return 0;
    return ((x - ax) >> 2) & 1 ? (u > .5 ? C.wh : C.wg) : (u > .5 ? C.c4 : C.c3);
  });
  t.ligne(ax + 2, ay - 30, ax + 8, ay, C.b2); t.ligne(ax + 40, ay - 10, ax + 42, ay, C.b2); t.ligne(ax + 26, ay - 12, ax + 24, ay, C.b1);
  // les tonneaux : deux couchés, un debout dessus
  const tonneau = (bx, by, couche) => {
    const L = couche ? 30 : 22, Hh = couche ? 22 : 30;
    forme(bx, by - Hh, bx + L, by, (x, y) => {
      const u = couche ? (y - (by - Hh)) / Hh : (x - bx) / L, v = couche ? (x - bx) / L : (y - (by - Hh)) / Hh;
      const bombe = 1 - Math.pow(Math.abs(u - .5) * 2, 2);
      let k = (couche ? .3 + (1 - u) * .3 : .25 + u * .45) + bombe * .15;
      const cercle = Math.abs(v - .18) < .05 || Math.abs(v - .82) < .05;
      if (cercle) return k > .5 ? C.n5 : C.n3;
      if ((couche ? Math.round((y - by) * 1.3) : x - bx) % 5 === 0) k -= .12;
      return tr(R_SABLE, SABLE, k * .9, x, y, 2);
    });
    if (couche) { balayerEllipse(bx + L - 1, by - Hh / 2, 4, Hh / 2 - 1, (y, a, b) => { for (let x = a; x <= b; x++) pose(x, y, x > bx + L ? C.a5 : C.a3); }); pose(bx + L, by - Hh / 2, C.t0); }
    else texte(t, 'CAR', bx + 2, by - 18, C.wh, 1, C.t0);
  };
  tonneau(1512, YB + 12, true); tonneau(1544, YB + 12, true); tonneau(1530, YB - 10, false);
  butte(1506, 1580, YB + 13, 2);
}

// ---- L'aile d'or arrachée, plantée dans le sable devant le soleil (contre-
// jour : face sombre, bords brûlés), et le réacteur couché qui fume.
const AILE = [[1604, YB + 8], [1618, 178], [1690, 92], [1764, 82], [1772, 98], [1734, 134], [1672, YB + 8]];
const REACT = { x: 1790, y: YB + 2, r: 18, L: 56 };
function aile(t) {
  balayerPoly(AILE, (y, a, b) => {
    for (let x = a; x <= b; x++) {
      const u = (x - a) / Math.max(1, b - a);
      let k = .2 + u * .22 + (fbm(x * .06, y * .06, 2, 511) - .5) * .12 + (y < 140 ? .06 : 0);
      if ((x * .6 + y) % 26 < 1.2) k -= .1;                                       // les plaques
      if (Math.abs((x - 1604) * .55 - (YB + 8 - y) * .3 - 40) < 4) k = .12;      // une bande noircie
      pose(x, y, tr(R_OR, OR, k, x, y, 2.6));
    }
  });
  for (let i = 0; i < AILE.length - 1; i++) t.ligne(AILE[i][0], AILE[i][1], AILE[i + 1][0], AILE[i + 1][1], i >= 1 && i <= 3 ? C.o7 : C.o0);
  // la bande rose et blanche du bout d'aile, et les rivets
  for (let k = 0; k < 7; k++) t.ligne(1740 + k, 90 + k * .5, 1706 + k, 128, k < 3 ? C.q2 : C.wh);
  for (let y = 150; y < YB; y += 9) { pose(1640 + (y - 150) * .1, y, C.o6); pose(1652 + (y - 150) * .05, y + 4, C.o6); }
  texte(t, 'PRISE-1', 1630, 196, C.o1, 1);
  // le réacteur couché : un cylindre de fer, la bouche vers nous à droite
  const { x: rx, y: ry, r, L } = REACT;
  forme(rx - L, ry - 2 * r, rx, ry, (x, y) => {
    const v = (y - (ry - r)) / r;
    if (Math.abs(v) > 1) return 0;
    let k = .45 - v * .32 + (Math.round(x) % 11 === 0 ? -.15 : 0) + (fbm(x * .1, y * .1, 2, 512) - .5) * .15;
    if (v < -.75) k += .2;
    return tr(R_FER, FER, k, x, y, 2);
  });
  balayerEllipse(rx, ry - r, 6, r, (y, a, b) => { for (let x = a; x <= b; x++) pose(x, y, Math.hypot((x - rx) / 4, (y - ry + r) / (r - 4)) < 1 ? C.n0 : C.n4); pose(b, y, C.f2); });
  balayerEllipse(rx, ry - r, 2, r - 6, (y, a, b) => { for (let x = a; x <= b; x++) pose(x, y, (y & 1) ? C.f1 : C.f2); });
  butte(1596, 1680, YB + 9, 5); butte(rx - L - 6, rx + 8, YB + 3, 3);
}

// ---- Le mirador du maître-nageur, version lapin : une cuvette en guise de
// siège, une bouée, une pancarte « SURVEILLE » raturée en « BWAH ».
const MIR = { x0: 1878, x1: 1986, plate: 148, sol: YB + 16 };
function mirador(t) {
  const { x0, x1, plate, sol: s } = MIR;
  // les pieds de derrière (dans l'ombre), puis les croisillons, puis ceux de devant
  for (const x of [x0 + 14, x1 - 14]) for (let y = plate; y < s - 6; y++) { pose(x, y, C.t1); pose(x + 1, y, C.t2); pose(x + 2, y, C.t0); }
  t.ligne(x0 + 4, plate + 10, x1 - 4, s - 6, C.t1); t.ligne(x1 - 4, plate + 10, x0 + 4, s - 6, C.t1);
  t.ligne(x0 + 4, plate + 11, x1 - 4, s - 5, C.t2); t.ligne(x1 - 4, plate + 11, x0 + 4, s - 5, C.t2);
  for (const x of [x0 + 2, x1 - 4]) for (let y = plate; y <= s; y++) for (let d = 0; d < 4; d++) pose(x + d, y, d === 0 ? C.t0 : d === 3 ? C.b4 : d === 2 ? C.b3 : C.b2);
  // l'échelle
  for (let y = plate + 6; y <= s; y++) { pose(1926 + (s - y) * .04, y, C.b2); pose(1940 + (s - y) * .04, y, C.b3); }
  for (let y = plate + 12; y < s; y += 10) t.hl(1927, 1939, y, C.b4);
  // la plateforme
  forme(x0 - 6, plate - 6, x1 + 6, plate + 4, (x, y) => y < plate - 4 ? C.b4 : y > plate + 2 ? C.t1 : ((x - x0) % 12 === 0 ? C.t1 : x > x1 - 20 ? C.b4 : C.b3));
  // la rambarde et sa pancarte
  for (const x of [x0 - 4, x0 + 50, x1 + 4]) for (let y = plate - 30; y < plate - 6; y++) { pose(x, y, C.b3); pose(x + 1, y, C.b1); }
  t.hl(x0 - 4, x1 + 5, plate - 30, C.b4); t.hl(x0 - 4, x1 + 5, plate - 29, C.b1);
  forme(x0 + 58, plate - 28, x1 - 2, plate - 10, (x, y) => (y - plate) % 6 === 0 ? C.b2 : x > x1 - 12 ? C.wh : C.wg);
  texte(t, 'SURVEILLE', x0 + 60, plate - 25, C.c2, 1);
  t.ligne(x0 + 59, plate - 22, x1 - 5, plate - 24, C.p3);
  texte(t, 'BWAH', x0 + 68, plate - 18, C.q2, 1, C.q1);
  // la bouée
  const bx = x0 + 24, by = plate - 16;
  balayerDisque(bx, by, 10, (y, a, b) => {
    for (let x = a; x <= b; x++) {
      const d = Math.hypot(x - bx, y - by); if (d < 5) continue;
      const q = Math.floor((Math.atan2(y - by, x - bx) + Math.PI) / (Math.PI / 2)) & 1;
      pose(x, y, q ? (x > bx ? C.p4 : C.p3) : (x > bx ? C.wh : C.wg));
    }
  });
  // le siège : une cuvette blanche, couvercle relevé
  forme(1934, plate - 40, 1966, plate - 6, (x, y) => {
    const dy = y - (plate - 40);
    if (dy < 16) return x > 1940 && x < 1960 ? (x > 1953 ? C.wh : C.wg) : 0;           // couvercle relevé
    if (dy < 24) return Math.abs(x - 1950) < 15 ? (dy === 16 ? C.wh : x > 1952 ? C.wg : C.u5) : 0;
    return Math.abs(x - 1950) < 9 ? (x > 1951 ? C.wg : C.u4) : 0;
  });
  // le mât du fanion
  for (let y = 70; y < plate - 6; y++) { pose(x1 - 2, y, C.wg); pose(x1 - 1, y, C.u3); }
  butte(x0 - 6, x0 + 12, s + 1, 3); butte(x1 - 12, x1 + 6, s + 1, 3);
}

// ---- Les rochers du bout de la plage, leur flaque, un crabe
function rochers(t) {
  const P = [[2052, YB + 8], [2058, 214], [2078, 196], [2108, 190], [2134, 204], [2150, 226], [2156, YB + 8]];
  balayerPoly(P, (y, a, b) => {
    for (let x = a; x <= b; x++) {
      const cx = Math.floor((x + y * .6) / 18), cy = Math.floor((y - x * .35) / 14);
      let k = 40 + (x - 2052) * .3 - (y - 190) * .1 + (hacher(cx, cy, 521) - .5) * 26;
      if (y > YB - 8) k -= (y - (YB - 8)) * 2.4;
      pose(x, y, ROCHE.tramer(k * .95, k * .8, k * 1.08, x, y, 2.4));
    }
  });
  for (let i = 0; i < P.length - 1; i++) t.ligne(P[i][0], P[i][1], P[i + 1][0], P[i + 1][1], i >= 3 ? C.r5 : C.r0);
  const Q = [[2160, YB + 8], [2166, 226], [2184, 218], [2200, 228], [2204, YB + 8]];
  balayerPoly(Q, (y, a, b) => { for (let x = a; x <= b; x++) { const k = 36 + (x - 2160) * .5 + (hacher(x >> 3, y >> 3, 522) - .5) * 18; pose(x, y, ROCHE.tramer(k * .95, k * .8, k * 1.08, x, y, 2.4)); } });
  lapinTag(t, 2100, 220, C.q3);
}

// ---- Sur le sable (à plat : on marche dessus)
const ECLATS_LOIN = [];
function plageLoin(t) {
  // une serviette rayée, un seau et sa pelle, un château de sable en tête de lapin
  for (let y = 440; y < 462; y++) {
    const dec = (y - 440) * .6;
    for (let x = 1286 + dec; x < 1352 + dec; x++) t.pt(x, y, (Math.floor((x - dec - 1286) / 7) & 1) ? C.wh : C.q2);
  }
  t.hl(1286, 1352, 440, C.q3); t.hl(1300, 1366, 462, C.a2);
  forme(1146, 512, 1162, 530, (x, y) => y < 514 ? C.p4 : x > 1156 ? C.p3 : C.p2);
  t.ligne(1166, 534, 1180, 516, C.b3); forme(1162, 532, 1170, 540, (x, y) => x > 1166 ? C.c4 : C.c3);
  // château de sable : une tête de lapin, deux oreilles, deux tours
  forme(1594, 520, 1646, 552, (x, y) => {
    const dx = (x - 1620) / 22, dy = (y - 540) / 13;
    const tete = dx * dx + dy * dy < 1, oreille = (Math.abs(x - 1611) < 4 || Math.abs(x - 1629) < 4) && y < 530 && y > 520;
    if (!tete && !oreille) return 0;
    if (Math.hypot(x - 1613, y - 538) < 2.5 || Math.hypot(x - 1627, y - 538) < 2.5) return C.a2;
    return tr(R_SABLE, SABLE, .55 + dx * .2 - dy * .1, x, y, 2);
  });
  // des ventouses plantées dans le sable, comme des fanions
  ventouse(t, 1230, 560, -1.3, 26); ventouse(t, 1720, 330, -1.8, 22); ventouse(t, 2000, 520, -1.45, 28);
  // la flaque devant les rochers : elle reflète le ciel
  balayerEllipse(2110, 300, 46, 10, (y, a, b) => {
    for (let x = a; x <= b; x++) {
      const c = R_CIEL(.75 - (y - 290) * .02);
      t.pt(x, y, x === a || x === b ? C.w1 : MOUILLE.tramer(c[0] * .8, c[1] * .8, c[2] * .9, x, y, 2));
    }
  });
  // un crabe rouge au bord
  forme(2150, 310, 2160, 316, (x, y) => y === 310 ? C.f4 : C.f2);
  t.pt(2149, 308, C.f3); t.pt(2161, 308, C.f3); t.pt(2152, 309, C.k); t.pt(2158, 309, C.k);
  // des coquillages, des éclats d'or, des traces de lapins qui filent vers la droite
  for (let i = 0; i < 40; i++) {
    const x = 980 + Math.floor(hacher(i, 0, 531) * 1300), y = YB + 16 + Math.floor(hacher(i, 1, 531) * (H - YB - 30));
    if (i % 3 === 0) { t.pt(x, y, C.o5); t.pt(x + 1, y, C.o3); t.pt(x, y + 1, C.o2); t.pt(x - 1, y, C.o6); ECLATS_LOIN.push([x, y, hacher(i, 2, 531) * 6]); }
    else { t.pt(x, y, C.wh); t.pt(x + 1, y, C.q3); t.pt(x - 1, y, C.wg); t.pt(x, y + 1, C.a3); }
  }
  for (const [x0, y0, n] of [[1000, 300, 24], [1180, 520, 22], [1700, 420, 18]]) {
    for (let i = 0; i < n; i++) {
      const x = x0 + i * 34, y = y0 + Math.round(Math.sin(i * .7) * 14 + (i % 2) * 6);
      for (const [dx, dy, lo] of [[0, -3, 4], [0, 3, 4], [12, -1, 1], [17, 1, 1]]) for (let k = -lo; k <= lo; k++) t.pt(x + dx + k, y + dy, k === lo ? C.a6 : C.a3);
    }
  }
  // les torches éclairent le sable devant la paillote
  for (const T0 of TORCHES) halo(t, T0.x, YB + 40, 70, C.f4, .16, 2.2);
}

// ---------------------------------------------------------------------------
// Le fond fixe
// ---------------------------------------------------------------------------
let FOND = null;
const PANACHES = [];
let DRAPEAU = null;
function peindreFond() {
  const t = new Toile(W, H);
  T = t;
  ciel(t);
  lointains(t);
  mer(t);
  sable(t);
  MARQUE = true;
  roche(t);
  palmier(t, 846, YB + 4, 826, 70, 38, 5, 9, 101);            // grand palmier du fond, à droite
  palmier(t, 640, YB + 1, 668, 108, -10, 4, 7, 102);            // petit palmier derrière la queue
  coque(t);
  debris(t);
  // la suite de la plage
  palmier(t, 1204, YB + 3, 1218, 96, 14, 4, 8, 105);
  for (const c of CABINES) cabine(t, c);
  paillote(t);
  parasol(t);
  aile(t);
  mirador(t);
  rochers(t);
  palmier(t, 2262, YB + 4, 2236, 66, 34, 5, 9, 104);            // grand palmier qui cadre la sortie
  MARQUE = false;
  // Ventouses plantées dans la coque, et quelques flèches-ventouses
  for (const [s, l, d, L] of [[-90, -66, -1.95, 34], [8, -70, -1.55, 30], [150, 40, .9, 26], [-40, 60, 1.75, 22], [64, -66, -1.25, 24]]) {
    const [x, y] = versEcran(s, l);
    ventouse(t, x, y, d, L);
  }
  ombres(t);
  plage(t);
  // Le bord droit de la coque et de la dérive, brûlé par le soleil
  for (let y = 20; y < YB; y++) for (let x = 160; x < 760; x++) {
    const i = y * W + x;
    if (OBJ[i] && !OBJ[i + 1] && !OBJ[i - W + 1]) t.px[i] = (y & 1) ? C.o7 : C.f4;
  }
  // pareil pour ce qui se tient debout dans la suite de la plage
  for (let y = 60; y < YB + 16; y++) for (let x = 990; x < 2220; x++) {
    const i = y * W + x;
    if (OBJ[i] && !OBJ[i + 1] && !OBJ[i - W + 1] && hacher(x, y, 550) < .8) t.px[i] = (y & 1) ? C.o7 : C.f4;
  }
  plageLoin(t);
  passerelle(t);
  // Le palmier du premier plan, à gauche, cadre la scène
  palmier(t, 22, 372, 96, 46, -40, 6, 10, 103);
  for (let x = 6; x < 46; x++) t.teinte(x, 373, PAL, C.w0, .5);
  // Halo de la foire qui vient du cap
  halo(t, 920 + DX, 120, 80, C.ia, .18);
  // Vignette violette
  for (let y = YB; y < H; y++) for (let x = 0; x < W; x++) {
    // (en stade : la vignette ne mange pas le milieu de la plage)
    const ex = x < 480 ? x - 480 : x > W - 480 ? x - (W - 480) : 0;
    const k = lisse(.55, 1.45, Math.hypot(ex / 560, (y - 300) / 340)) * .5;
    if (k > .05) t.teinte(x, y, PAL, C.i0, k);
  }
  // Panaches : la déchirure, la tuyère, la tôle qui brûle
  const [dx, dy] = versEcran(-24, -22);
  PANACHES.push({ x: dx, y: dy, n: 9, vit: .16, montee: 150, vent: -.55, r: 20, g: 301, sombre: 1 });
  const [tx, ty] = versEcran(1.08 * CQ.A, -16);
  PANACHES.push({ x: tx, y: ty, n: 8, vit: .2, montee: 110, vent: -.4, r: 15, g: 311, sombre: .7 });
  PANACHES.push({ x: FEU.x, y: FEU.y - 6, n: 6, vit: .3, montee: 70, vent: -.3, r: 8, g: 321, sombre: .5 });
  PANACHES.push({ x: REACT.x + 2, y: REACT.y - REACT.r - 2, n: 8, vit: .18, montee: 130, vent: -.5, r: 16, g: 331, sombre: .8 });
  // Le drapeau des lapins sur le dos de la coque
  const [fx, fy] = versEcran(-6, -70);
  DRAPEAU = { x: Math.round(fx), y: Math.round(fy) };
  for (let y = DRAPEAU.y - 52; y < DRAPEAU.y + 2; y++) { t.pt(DRAPEAU.x, y, C.n4); t.pt(DRAPEAU.x + 1, y, C.n1); }
  balayerDisque(DRAPEAU.x, DRAPEAU.y - 53, 2, (y, a, b) => { for (let x = a; x <= b; x++) t.pt(x, y, C.o6); });
  FOND = t;
}

// ---------------------------------------------------------------------------
// Ce qui bouge
// ---------------------------------------------------------------------------
// Fumée en bouffées pleines (pas un flou) : des disques tramés, éclairés en
// haut à droite par le couchant, qui s'éclaircissent et se défont en montant.
function panache(t, temps, P) {
  for (let i = P.n - 1; i >= 0; i--) {
    const q = (temps * P.vit + i / P.n) % 1;
    const x = P.x + P.vent * q * P.montee + Math.sin(temps * .8 + i * 1.9) * 4 * q;
    const y = P.y - q * P.montee;
    const r = 2 + q * P.r + hacher(i, 0, P.g) * 3;
    const op = q < .08 ? q / .08 : 1 - Math.pow((q - .08) / .92, 1.3);
    const r2 = r * r;
    for (let yy = Math.floor(y - r); yy <= y + r; yy++) {
      if (yy < 0 || yy >= H) continue;
      for (let xx = Math.floor(x - r); xx <= x + r; xx++) {
        if (xx < 0 || xx >= W) continue;
        const ddx = xx - x, ddy = yy - y, d = (ddx * ddx + ddy * ddy) / r2;
        if (d >= 1) continue;
        if (bayer(xx, yy) > op * (1.7 - d * 1.1) + (hacher(xx >> 1, yy >> 1, P.g + i) - .5) * .35) continue;
        const lu = (ddx - ddy) / (r * 1.41);
        let c;
        if (lu > .55 && q > .15) c = q > .5 ? C.i7 : C.i6;
        else {
          const k = (q * 3 + lu * 1.2 + (1 - P.sombre) * 2) | 0;
          c = k <= 0 ? C.u1 : k === 1 ? C.u2 : k === 2 ? C.u3 : C.u4;
        }
        t.px[yy * W + xx] = c;
      }
    }
  }
}

// Les vagues : la nappe d'eau monte sur le sable mouillé puis se retire, son
// bord est une frange d'écume.
function vagues(t, temps) {
  for (let x = 0; x < W; x++) {
    const ph = temps * .75 + Math.sin(x * .006 + 1) * 1.2 + x * .0025;
    const av = (Math.sin(ph) * .5 + .5);
    const yF = Math.round(RIVE + 2 + av * av * 22 + Math.sin(x * .05 + temps) * 1.2);
    for (let y = RIVE; y <= yF + 1; y++) {
      const i = y * W + x;
      if (OBJ[i]) continue;
      if (y >= yF - 1) {
        if (hacher(x >> 1, (temps * 6) | 0, 401) < .82) t.px[i] = y === yF + 1 ? C.e1 : C.e2;
      } else {
        t.teinte(x, y, PAL, y >= yF - 3 ? C.e1 : C.m5, y >= yF - 3 ? .4 : .45);
      }
    }
  }
  // l'écume de la déferlante qui roule
  const yR = RIVE - 9;
  for (let x = 0; x < W; x++) {
    const yy = yR + Math.round(Math.sin(x * .021) * 2 + Math.sin(x * .07));
    if (OBJ[yy * W + x]) continue;
    const n = Math.sin(x * .13 - temps * 3) + Math.sin(x * .041 + temps * 1.7);
    if (n > 1.1) { t.pt(x, yy - 1, C.e2); t.pt(x, yy - 2, C.e1); }
    else if (n < -1.2) t.pt(x, yy, C.m6);
  }
}

// Paillettes du soleil sur la mer
const PAILLETTES = [];
for (let i = 0; i < 160; i++) {
  const p = hacher(i, 0, 411), y = HZ + 2 + Math.floor(p * (RIVE - HZ - 12));
  const larg = 26 + (y - HZ) / (RIVE - HZ) * 70;
  PAILLETTES.push([Math.round(SOLEIL.x + (hacher(i, 1, 411) - .5) * 2 * larg), y, hacher(i, 2, 411) * 6.3, 1 + Math.floor(hacher(i, 3, 411) * 3)]);
}
function paillettes(t, temps) {
  for (const [x, y, ph, l] of PAILLETTES) {
    if (Math.sin(temps * 2.6 + ph) < .55) continue;
    for (let k = 0; k < l; k++) if (!OBJ[y * W + x + k]) t.pt(x + k, y, k === 0 ? C.ia : C.ib);
  }
}

// Le canard en caoutchouc égaré qui flotte dans la lumière
function canard(t, temps) {
  const x = SOLEIL.x - 44 + Math.round(Math.sin(temps * .3) * 6), y = 192 + Math.round(Math.sin(temps * 2.1) * 1.4);
  const S = ['....yy...', '...yyyk..', '...yyyyoo', 'y..yyyy..', 'yyyyyyyy.', 'yyyyyyyy.', '.yyyyyy..', '.mmmmmm..'];
  const col = { y: C.o6, k: C.k, o: C.f3, m: C.e1 };
  S.forEach((l, j) => { for (let i = 0; i < l.length; i++) if (l[i] !== '.') t.pt(x + i - 4, y + j - 6, j > 3 && i < 3 && l[i] === 'y' ? C.o5 : col[l[i]]); });
  t.pt(x - 1, y - 5, C.o7);
}

// Le drapeau des lapins : tête de lapin blanche sur fond rose, flotte au vent
const DR_L = 34, DR_H = 22;
const DR_MOTIF = [
  '..................................',
  '..................................',
  '.............ww...ww..............',
  '.............ww...ww..............',
  '.............ww...ww..............',
  '.............ww...ww..............',
  '............wwwwwwwww.............',
  '...........wwwwwwwwwww............',
  '..........wwkkwwwwkkwww...........',
  '..........wwkkwwwwkkwww...........',
  '..........wwwwwwwwwwwww...........',
  '...........wwwwkkwwwww............',
  '...........wwwwwwwwwww............',
  '............wwwkwkwww.............',
  '.............wwwwwww..............',
  '..................................',
  '..................................',
  '..................................',
  '..................................',
  '..................................',
  '..................................',
  '..................................'];
function drapeau(t, temps) {
  const { x: px, y: py } = DRAPEAU;
  const y0 = py - 51;
  for (let k = 0; k < DR_L; k++) {
    const ph = temps * 7 - k * .42;
    const dy = Math.round(Math.sin(ph) * k / 10);
    const pli = Math.cos(ph);
    const x = px - 1 - k;
    for (let j = 0; j < DR_H; j++) {
      if (k === DR_L - 1 && (j % 7) > 3) continue;          // bord effiloché
      const m = DR_MOTIF[j][DR_L - 1 - k];
      let c = m === 'w' ? (pli > .5 ? C.wh : C.wg) : m === 'k' ? C.k : (pli > .5 ? C.q2 : pli > -.4 ? C.q2 : C.q1);
      if (j === 0 || j === DR_H - 1) c = C.q1;
      t.pt(x, y0 + j + dy, c);
    }
  }
}

// Les mouettes
function mouettes(t, temps) {
  for (let i = 0; i < 6; i++) {
    const x = Math.round(((temps * (10 + i * 3) + i * 380) % (W + 140)) - 70);
    const y = Math.round(54 + (i % 3) * 22 + Math.sin(temps * .6 + i * 2) * 6);
    const haut = Math.sin(temps * 5 + i * 1.3) > 0;
    const c = C.i1;
    t.pt(x, y, c); t.pt(x + 1, y, c);
    if (haut) { t.pt(x - 1, y - 1, c); t.pt(x - 2, y - 2, c); t.pt(x - 3, y - 2, c); t.pt(x + 2, y - 1, c); t.pt(x + 3, y - 2, c); t.pt(x + 4, y - 2, c); }
    else { t.pt(x - 1, y, c); t.pt(x - 2, y + 1, c); t.pt(x - 3, y + 1, c); t.pt(x + 2, y, c); t.pt(x + 3, y + 1, c); t.pt(x + 4, y + 1, c); }
  }
}

// La foire au loin : les ampoules de la petite roue clignotent en chenillard
function ampoulesLointaines(t, temps) {
  const wx = 918 + DX, wy = 102, wr = 30, n = 16, tour = temps * .25;
  for (let i = 0; i < n; i++) {
    const an = i / n * Math.PI * 2 + tour;
    const on = ((i + Math.floor(temps * 6)) % 4) === 0;
    t.pt(Math.round(wx + Math.cos(an) * wr), Math.round(wy + Math.sin(an) * wr), on ? C.ib : (i & 1 ? C.q2 : C.ia));
  }
}

// Braises dans la déchirure, flammèche sur la tôle
const BRAISES = [];
for (let i = 0; i < 40; i++) {
  const s = -60 + hacher(i, 0, 421) * 70, l = 34 + hacher(i, 1, 421) * 14;
  const [x, y] = versEcran(s, l);
  BRAISES.push([Math.round(x), Math.round(y), i]);
}
function braises(t, temps) {
  const f = Math.floor(temps * 10);
  for (const [x, y, i] of BRAISES) {
    if (!OBJ[y * W + x] || !(t.lire(x, y) === C.f2 || t.lire(x, y) === C.f3 || t.lire(x, y) === C.f1)) continue;
    const h = hacher(i, f, 422);
    if (h < .35) t.pt(x, y, h < .12 ? C.f5 : C.f4);
  }
  // flammèche sur la tôle
  const fr = Math.floor(temps * 12);
  for (let k = -5; k <= 5; k++) {
    const h = Math.round((6 - Math.abs(k)) * (.8 + hacher(k, fr, 423) * .7));
    for (let j = 0; j < h; j++) t.pt(FEU.x + k, FEU.y - j, j < h * .4 ? C.f4 : j < h * .75 ? C.f3 : C.f2);
    if (h > 3) t.pt(FEU.x + k, FEU.y - 1, C.f5);
  }
}

// ---- Ce qui bouge dans la suite de la plage
// Les torches tiki : une flamme qui danse
function torches(t, temps) {
  const fr = Math.floor(temps * 12);
  TORCHES.forEach((T0, n) => {
    for (let k = -3; k <= 3; k++) {
      const h = Math.round((7 - Math.abs(k) * 1.6) * (.8 + hacher(k + n * 9, fr, 541) * .7));
      for (let j = 0; j < h; j++) t.pt(T0.x + k, T0.y - 9 - j, j < h * .35 ? C.f5 : j < h * .7 ? C.f4 : C.f3);
    }
    if (hacher(n, fr, 542) < .4) t.pt(T0.x + Math.round((hacher(n, fr, 543) - .5) * 6), T0.y - 20 - (fr % 4), C.f4);
  });
}
// Le fanion rose du mirador
function fanion(t, temps) {
  const px = MIR.x1 - 3, py = 72;
  for (let k = 0; k < 22; k++) {
    const dy = Math.round(Math.sin(temps * 7 - k * .45) * k / 8);
    const hh = Math.max(1, Math.round(12 * (1 - k / 22)));
    for (let j = 0; j < hh; j++) t.pt(px - 1 - k, py + j + dy + Math.round((12 - hh) / 2), j === 0 ? C.q3 : C.q2);
  }
}
// Dans la cabine ouverte, deux yeux qui clignent dans le noir
function yeuxCabine(t, temps) {
  const c = CABINES.find(q => q.ouverte), x = c.x + 18, y = CAB_BASE - CAB_H + 30;
  const cycle = (temps * .7) % 4;
  if (cycle > 2.6) return;
  const ferme = (temps * 3.1) % 3 < .15;
  for (const dx of [0, 9]) {
    if (ferme) { t.hl(x + dx, x + dx + 4, y + 2, C.wg); continue; }
    for (let j = 0; j < 5; j++) for (let i = 0; i < 5; i++) if ((i - 2) ** 2 + (j - 2) ** 2 < 6) t.pt(x + dx + i, y + j, C.wh);
    const r = Math.round(Math.sin(temps * 1.3) * 1.2);
    t.pt(x + dx + 2 + r, y + 2, C.k); t.pt(x + dx + 2 + r, y + 3, C.k);
  }
}
function scintilleLoin(t, temps) {
  for (const [x, y, ph] of ECLATS_LOIN) {
    const v = Math.sin(temps * 1.7 + ph * 3);
    if (v < .8) continue;
    t.pt(x, y, C.o7); t.pt(x - 1, y, C.o7); t.pt(x + 1, y, C.o7); t.pt(x, y - 1, C.o7); t.pt(x, y + 1, C.o7);
  }
}

// Les éclats d'or dans le sable scintillent
function scintille(t, temps) {
  for (const [x, y, ph] of ECLATS) {
    const v = Math.sin(temps * 1.7 + ph * 3);
    if (v < .8) continue;
    t.pt(x, y, C.o7); t.pt(x - 1, y, C.o7); t.pt(x + 1, y, C.o7); t.pt(x, y - 1, C.o7); t.pt(x, y + 1, C.o7);
    if (v > .93) { t.pt(x - 2, y, C.ib); t.pt(x + 2, y, C.ib); t.pt(x, y - 2, C.ib); t.pt(x, y + 2, C.ib); }
  }
}

export function creer() {
  if (!FOND) peindreFond();
  const t = new Toile(W, H);
  function image(temps) {
    t.copier(FOND);
    mouettes(t, temps);
    ampoulesLointaines(t, temps);
    paillettes(t, temps);
    vagues(t, temps);
    canard(t, temps);
    braises(t, temps);
    drapeau(t, temps);
    for (const P of PANACHES) panache(t, temps, P);
    scintille(t, temps);
    torches(t, temps);
    fanion(t, temps);
    yeuxCabine(t, temps);
    scintilleLoin(t, temps);
    return t;
  }
  return { image };
}
