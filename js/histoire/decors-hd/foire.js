// ---------------------------------------------------------------------------
// LA FÊTE FORAINE DES LAPINS — chapitre 3, salle 2.
//
// LUMIÈRE (déclarée d'abord, tout en découle) :
//  - le crépuscule : un ciel indigo qui finit en bande rose-orangée derrière
//    les manèges ; il ne fait plus assez jour pour éclairer, il découpe les
//    silhouettes ;
//  - la vraie lumière vient des ampoules : guirlandes, couronne de la grande
//    roue, lambrequin du carrousel, marquise de l'entrée du château. Chaque
//    source fait une petite couronne de pixels plus clairs, et une flaque
//    chaude sur la terre battue en dessous ;
//  - le reste tombe dans un violet sombre ; les volumes se lisent au bord
//    éclairé par la lampe la plus proche.
//
// MATIÈRES : papier toilette (feuilles crème, couches fines, tube de carton),
// ventouses de caoutchouc rouge et manches de bois, toile rayée des stands,
// canards de caoutchouc jaunes, bois peint, fer noir des pylônes, barbe à
// papa rose, carottes orange à fanes vertes, terre battue et sciure.
//
// Plan : ciel 0-200, manèges et stands 20-250, terre battue où l'on se bat
// 250-600. Sortie en haut à droite : le portail du château gonflable
// (x 800-900), que l'on voit dépasser derrière.
//
// DEUX ÉCRANS ET DEMI DE LARGE (2400 × 600) : la caméra suit le groupe. Le
// premier écran garde la grande roue, la barbe à papa, le carrousel et le tir ;
// puis le chamboule-tout (820-944), la piste des AUTO-TAMPONNEUSES (990-1556,
// sa tôle est au sol, PISTE), le GRAND HUIT (1560-2010), la pêche aux canards
// (2012-2136), le BWAH-O-MÈTRE (2180) ; le portail du château est au bout
// (x 2240-2340) : c'est la sortie.
// ---------------------------------------------------------------------------
import { Toile, Palette, fbm, hacher, lisse, bayer, balayerDisque, balayerEllipse, balayerPoly, glyphes3x5 } from '../../render/pixelart.js';

export const LARGEUR = 2400;
export const BORNES = [40, 254, 2350, 588];
export const SORTIE = [2240, 196, 2340, 228];
const W = LARGEUR, H = 600;
const DX = W - 960;      // le portail et le château, poussés au bout de la foire
const YB = 250;          // pied des manèges = début de la terre battue
const YH = -320;

const PAL = new Palette({
  // Ciel du crépuscule
  i0: '#0c0a22', i1: '#151232', i2: '#201a46', i3: '#2e2258', i4: '#432a68', i5: '#5e3274', i6: '#843a7a', i7: '#b0487a', i8: '#d8627a', i9: '#f08a74', ia: '#ffb47a',
  // Ombres violettes
  v0: '#0e0a16', v1: '#1a1426', v2: '#271e36', v3: '#362a48', v4: '#4a3a5c',
  // Papier toilette, carton
  w0: '#8a7c8a', w1: '#b0a4ae', w2: '#d2c8c8', w3: '#ece4da', w4: '#fffaf0',
  c0: '#3a200e', c1: '#5c3416', c2: '#84501e', c3: '#ab6e2c', c4: '#cf9448',
  // Caoutchouc rouge
  p0: '#3a0812', p1: '#6a1020', p2: '#a01a2a', p3: '#d4303a', p4: '#ff6656',
  // Rose (toile, barbe à papa)
  q0: '#5a1648', q1: '#a0286e', q2: '#e04a98', q3: '#ff86c0', q4: '#ffc4e2',
  // Jaune canard, or des ampoules
  y0: '#6a4006', y1: '#a86a0a', y2: '#e0a018', y3: '#ffd23a', y4: '#fff08a', y5: '#fffbe0',
  // Turquoise
  t0: '#0a3a44', t1: '#126068', t2: '#1e8c8c', t3: '#3cbcb0', t4: '#8ae8d4',
  // Orange carotte, vert fane
  o1: '#8a2c08', o2: '#d0560e', o3: '#ff8a1e', g1: '#1a4a1c', g2: '#2e7a26', g3: '#5cae36',
  // Fer
  n0: '#08060c', n1: '#141018', n2: '#221c28', n3: '#352c3c', n4: '#4c4256',
  // Terre battue, sciure
  e0: '#1c1218', e1: '#2a1c20', e2: '#3c2a28', e3: '#523a32', e4: '#6c4e3c', e5: '#8a6648', e6: '#a8845a', e7: '#c8a46e',
  k: '#050308'
});
const C = PAL.c;
const CIEL = PAL.sous(['i0', 'i1', 'i2', 'i3', 'i4', 'i5', 'i6', 'i7', 'i8', 'i9', 'ia']);
const PAPIER = PAL.sous(['v3', 'v4', 'w0', 'w1', 'w2', 'w3', 'w4']);
const CARTON = PAL.sous(['v1', 'c0', 'c1', 'c2', 'c3', 'c4']);
const TERRE = PAL.sous(['e0', 'e1', 'e2', 'e3', 'e4', 'e5', 'e6', 'e7']);
const FER = PAL.sous(['n0', 'n1', 'n2', 'n3', 'n4']);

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
const R_CIEL = rampe(['#0c0a22', '#151232', '#201a46', '#2e2258', '#432a68', '#5e3274', '#843a7a', '#b0487a', '#d8627a', '#f08a74', '#ffb47a']);
const R_TERRE = rampe(['#1c1218', '#2a1c20', '#3c2a28', '#523a32', '#6c4e3c', '#8a6648', '#a8845a', '#c8a46e']);
const R_PAPIER = rampe(['#362a48', '#4a3a5c', '#8a7c8a', '#b0a4ae', '#d2c8c8', '#ece4da', '#fffaf0']);

function texte(t, s, x, y, c, ech = 1, ombre = 0) {
  const larg = glyphes3x5(s, () => {});
  if (ombre) glyphes3x5(s, (gx, gy) => t.rect(x + gx * ech + 1, y + gy * ech + 1, ech, ech, ombre));
  glyphes3x5(s, (gx, gy) => t.rect(x + gx * ech, y + gy * ech, ech, ech, c));
  return larg * ech;
}
const largeurTexte = (s, ech = 1) => glyphes3x5(s, () => {}) * ech;
function halo(t, cx, cy, r, cible, k, ry = 1.1) {
  for (let y = Math.max(0, Math.floor(cy - r)); y < Math.min(H, cy + r); y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) {
    const d = Math.hypot(x - cx, (y - cy) * ry) / r;
    if (d < 1) t.teinte(x, y, PAL, cible, k * (1 - d) * (1 - d));
  }
}
// Rayures de toile : couleur selon la bande
function raye(x, larg, c1, c2) { return Math.floor(x / larg) & 1 ? c2 : c1; }

// Les ampoules : [x, y, couleur, rang dans la chenille]
const AMPOULES = [];
const FLAQUES = [];   // [x, y, rayon, force, couleur] : lumière sur la terre battue

// ---------------------------------------------------------------------------
// Ciel
// ---------------------------------------------------------------------------
function ciel(t) {
  for (let y = 0; y < YB; y++) for (let x = 0; x < W; x++) {
    let k = Math.pow(y / 210, 1.5) * .95;
    const n = fbm(x * .004, y * .05, 4, 11), n2 = fbm(x * .004, (y + 3) * .05, 4, 11);
    let [r, g, b] = R_CIEL(k);
    if (y > 70 && y < 190 && n > .58) {
      const c = n2 < .58 ? R_CIEL(Math.min(1, k + .25)) : R_CIEL(Math.max(0, k - .18));
      r = c[0]; g = c[1]; b = c[2];
    }
    t.px[y * W + x] = CIEL.tramer(r, g, b, x, y, 1.8);
  }
  for (let i = 0; i < 70; i++) {
    const x = Math.floor(hacher(i, 1, 12) * W), y = Math.floor(hacher(i, 2, 12) * 90);
    t.pt(x, y, hacher(i, 3, 12) < .25 ? C.y5 : C.i5);
  }
  // la lune, un croissant
  balayerDisque(612, 34, 9, (y, a, b) => { for (let x = a; x <= b; x++) if (Math.hypot(x - 616, y - 31) > 8) t.pt(x, y, x < 608 ? C.y4 : C.y5); });
  // Les toits des baraques au loin, en silhouette
  for (let x = 0; x < W; x++) {
    const m = x % 70;
    const top = Math.round(214 - (m < 35 ? m * .5 : (70 - m) * .5) - hacher(Math.floor(x / 70), 0, 13) * 10);
    for (let y = top; y < YB; y++) t.pt(x, y, y === top ? C.i5 : C.i3);
  }
}

// ---------------------------------------------------------------------------
// LE CHÂTEAU GONFLABLE qui dépasse derrière le portail
// ---------------------------------------------------------------------------
function chateauLointain(t) {
  const tours = [[812 + DX, 128, 18, C.q2, C.q3], [892 + DX, 118, 20, C.y2, C.y3], [852 + DX, 150, 26, C.t2, C.t3]];
  // le mur gonflé, boudins verticaux
  for (let y = 150; y < YB; y++) for (let x = 790 + DX; x < 920 + DX; x++) {
    const m = (x - 790) % 14, l = 1 - Math.abs(m - 6) / 7;
    t.pt(x, y, m === 13 ? C.q0 : l > .75 ? C.q3 : l > .35 ? C.q2 : C.q1);
  }
  for (const [cx, top, r, c1, c2] of tours) {
    for (let y = top; y < 200; y++) for (let x = cx - r; x <= cx + r; x++) {
      const u = (x - cx) / r;
      t.pt(x, y, Math.abs(u) > .9 ? C.v1 : u < -.3 ? c2 : u < .5 ? c1 : C.v3);
    }
    // créneaux en boules
    for (let k = -r; k <= r; k += 10) balayerDisque(cx + k, top - 3, 5, (y, a, b) => { for (let x = a; x <= b; x++) t.pt(x, y, x < cx + k - 1 ? c2 : c1); });
    // la pointe avec une boule et un fanion
    for (let k = 0; k < 18; k++) t.hl(cx - Math.round(r * .6 * (1 - k / 18)), cx + Math.round(r * .6 * (1 - k / 18)), top - 8 - k, k & 2 ? C.y3 : C.q2);
    for (let y = top - 40; y < top - 26; y++) t.pt(cx, y, C.n3);
    t.rect(cx + 1, top - 40, 8, 5, C.t3);
  }
}

// ---------------------------------------------------------------------------
// LA GRANDE ROUE : un rouleau de papier toilette géant vu de face, monté sur
// un chevalet de fer. Les rayons (des ventouses) et les nacelles tournent :
// on les peint à chaque image.
// ---------------------------------------------------------------------------
const ROUE = { x: 190, y: 120, R: 100, r: 28 };
function grandeRoue(t) {
  const { x: cx, y: cy, R, r } = ROUE;
  // chevalet : deux jambes de chaque côté
  for (const [bx, by] of [[110, YB - 2], [270, YB - 2], [128, YB - 2], [252, YB - 2]]) {
    t.ligne(cx, cy, bx, by, C.n2);
    t.ligne(cx + 1, cy, bx + 1, by, C.n4);
  }
  t.ligne(130, 200, 250, 200, C.n2); t.ligne(130, 201, 250, 201, C.n3);
  // la face du rouleau : couches de papier en anneaux, ombrée par le bas,
  // éclairée par sa couronne d'ampoules
  for (let y = cy - R; y <= cy + R; y++) for (let x = cx - R; x <= cx + R; x++) {
    const d = Math.hypot(x + .5 - cx, y + .5 - cy);
    if (d > R) continue;
    let c;
    if (d > r) {
      const rr = (d - r) / (R - r);
      let k = .62 + (cy - y) / R * .14 + (cx - x) / R * .06 + (rr > .92 ? .12 : 0);
      const couche = Math.floor(d * 1.3) % 4 === 0;
      if (couche) k -= .1;
      if (Math.floor(d) % 17 === 0) k -= .14;
      k += (fbm(x * .1, y * .1, 2, 21) - .5) * .06;
      const [rv, gv, bv] = R_PAPIER(k);
      c = PAPIER.tramer(rv, gv, bv, x, y, 2.2);
      if (d > R - 1) c = C.w0;
    } else if (d > r - 5) {
      const [rv, gv, bv] = [190 - (y - cy) * 2, 130 - (y - cy) * 1.5, 70];
      c = CARTON.tramer(rv, gv, bv, x, y, 2);
    } else c = d > r - 7 ? C.c0 : C.v1;
    t.pt(x, y, c);
  }
  // un pan de papier qui se déroule jusqu'au sol, avec ses pointillés
  for (let y = cy + 20; y < YB + 2; y++) {
    const off = Math.round(Math.sin((y - cy) * .06) * 4 + (y - cy) * .12);
    const x0 = cx + R - 18 + off;
    for (let x = x0; x < x0 + 22; x++) {
      if (y < cy + Math.sqrt(Math.max(0, R * R - (x - cx) ** 2)) - 1 && Math.hypot(x - cx, y - cy) < R) continue;
      const bord = x === x0 || x === x0 + 21;
      t.pt(x, y, bord ? C.w0 : (y - cy) % 24 === 0 && (x & 1) ? C.w1 : x < x0 + 6 ? C.w4 : C.w3);
    }
  }
  // le moyeu
  balayerDisque(cx, cy, 6, (y, a, b) => { for (let x = a; x <= b; x++) t.pt(x, y, x < cx ? C.n4 : C.n2); });
  t.pt(cx - 2, cy - 2, C.w4);
  // la couronne d'ampoules
  for (let i = 0; i < 40; i++) {
    const an = i / 40 * Math.PI * 2;
    AMPOULES.push([Math.round(cx + Math.cos(an) * (R + 2)), Math.round(cy + Math.sin(an) * (R + 2)), [C.y4, C.q3, C.t4][i % 3], i, 'roue']);
  }
  // pancarte
  const s = 'LA GRANDE PQ', lw = largeurTexte(s, 1);
  const sx = 8, sy = 196;
  for (let y = sy + 11; y < YB + 2; y++) { t.pt(sx + 20, y, C.n3); t.pt(sx + 21, y, C.n1); }
  t.rect(sx, sy, lw + 8, 12, C.n1);
  t.hl(sx, sx + lw + 7, sy, C.q2); t.hl(sx, sx + lw + 7, sy + 11, C.q0);
  texte(t, s, sx + 4, sy + 4, C.y4);
  FLAQUES.push([cx, YB + 30, 170, .45, C.y4]);
}

// ---------------------------------------------------------------------------
// Les stands : toile rayée, auvent festonné, comptoir de bois peint.
// ---------------------------------------------------------------------------
function stand(t, x0, x1, yToit, coul1, coul2, enseigne, coulTexte) {
  // les murs (toile) et le fond sombre
  for (let y = yToit + 18; y < YB; y++) for (let x = x0; x < x1; x++) {
    const bord = x < x0 + 4 || x >= x1 - 4;
    t.pt(x, y, bord ? raye(y, 6, coul1, C.w3) : y < yToit + 60 ? C.v2 : C.v1);
  }
  // l'auvent en pente, festons
  for (let y = yToit; y < yToit + 18; y++) {
    const ret = Math.round((yToit + 18 - y) * .4);
    for (let x = x0 - 6 + ret; x < x1 + 6 - ret; x++) {
      let c = raye(x - x0, 10, coul1, coul2);
      if (y === yToit) c = C.v0;
      else if (y < yToit + 3) c = c === coul2 ? C.w4 : C.q4;
      t.pt(x, y, c);
    }
  }
  for (let x = x0 - 6; x < x1 + 6; x++) {
    const m = (x - x0 + 6) % 10;
    const h = Math.round(Math.sqrt(Math.max(0, 25 - (m - 4.5) ** 2)));
    for (let k = 0; k < h; k++) t.pt(x, yToit + 18 + k, k === h - 1 ? C.v0 : raye(x - x0, 10, coul1, coul2));
  }
  // enseigne
  const lw = largeurTexte(enseigne, 2), ex = Math.round((x0 + x1) / 2 - lw / 2 - 5);
  for (let y = yToit - 18; y < yToit - 1; y++) for (let x = ex; x < ex + lw + 10; x++) t.pt(x, y, x === ex || x === ex + lw + 9 || y === yToit - 18 ? C.y2 : C.n1);
  texte(t, enseigne, ex + 5, yToit - 14, coulTexte, 2, C.k);
  for (let x = ex + 2; x < ex + lw + 9; x += 6) AMPOULES.push([x, yToit - 20, C.y4, x, 'enseigne']);
  // le comptoir
  for (let y = YB - 26; y < YB; y++) for (let x = x0 - 2; x < x1 + 2; x++) {
    let c = y < YB - 22 ? (y === YB - 26 ? C.c4 : C.c3) : raye(x - x0, 12, coul1, C.w3);
    if (y >= YB - 22 && (y === YB - 22 || y === YB - 1)) c = C.v0;
    t.pt(x, y, c);
  }
  // une ampoule nue sous l'auvent, qui éclaire le dedans
  const lx = Math.round((x0 + x1) / 2);
  t.vl(lx, yToit + 18, yToit + 26, C.n3);
  balayerDisque(lx, yToit + 29, 2, (y, a, b) => { for (let x = a; x <= b; x++) t.pt(x, y, C.y5); });
  halo(t, lx, yToit + 50, 50, C.y3, .4);
  FLAQUES.push([lx, YB + 24, 110, .45, coul1]);
}

// Barbe à papa : stand rose, cuve, nuages roses sur bâtons
function barbeAPapa(t) {
  stand(t, 318, 420, 112, C.q2, C.w4, 'BARBE A PAPA', C.q3);
  // la cuve qui tourne (le disque est peint en mouvement) et les nuages
  balayerEllipse(350, YB - 30, 14, 5, (y, a, b) => { for (let x = a; x <= b; x++) t.pt(x, y, y < YB - 31 ? C.n4 : C.n3); });
  balayerEllipse(350, YB - 33, 11, 6, (y, a, b) => { for (let x = a; x <= b; x++) t.pt(x, y, hacher(x, y, 31) < .5 ? C.q4 : C.q3); });
  for (const [bx, by, r] of [[382, 168, 9], [400, 160, 10], [392, 182, 8], [336, 176, 8]]) {
    t.vl(bx, by + r - 2, YB - 26, C.w2);
    balayerDisque(bx, by, r, (y, a, b) => {
      for (let x = a; x <= b; x++) {
        const n = fbm(x * .3, y * .3, 2, 32 + bx);
        const lu = (bx - x) + (by - y);
        t.pt(x, y, lu > r * .5 ? C.q4 : n > .55 ? C.q3 : lu < -r * .7 ? C.q1 : C.q2);
      }
    });
  }
}

// Le tir aux carottes : fond de planches, une rangée de carottes sur tapis
// (elles défilent à chaque image), des têtes de lapin à dégommer, lots
// pendus (peluches carottes), pistolets à ventouse sur le comptoir.
const TIR = { x0: 648, x1: 782, y: 176 };
function tirCarottes(t) {
  stand(t, TIR.x0, TIR.x1, 108, C.t2, C.w4, 'TIR', C.t4);
  // planches du fond
  for (let y = 132; y < YB - 26; y++) for (let x = TIR.x0 + 4; x < TIR.x1 - 4; x++) {
    let k = 46 + ((x >> 3) & 1) * 6 + (fbm(x * .2, y * .05, 2, 41) - .5) * 10;
    if (x % 8 === 0) k = 24;
    t.pt(x, y, CARTON.tramer(k * 1.5, k, k * .7, x, y, 2));
  }
  // rail du tapis
  t.hl(TIR.x0 + 4, TIR.x1 - 5, TIR.y + 1, C.n3); t.hl(TIR.x0 + 4, TIR.x1 - 5, TIR.y + 2, C.n1);
  // têtes de lapin cibles, en bas
  for (let i = 0; i < 5; i++) {
    const hx = TIR.x0 + 20 + i * 24, hy = 206;
    balayerDisque(hx, hy, 6, (y, a, b) => { for (let x = a; x <= b; x++) t.pt(x, y, x < hx ? C.w4 : C.w2); });
    for (const s of [-1, 1]) for (let k = 0; k < 7; k++) { t.pt(hx + s * 3, hy - 6 - k, C.w3); t.pt(hx + s * 2, hy - 6 - k, k > 1 && k < 6 ? C.q3 : C.w4); }
    t.rect(hx - 4, hy - 2, 3, 3, C.w4); t.rect(hx + 1, hy - 2, 3, 3, C.w4);
    t.pt(hx - 3, hy - 1, C.k); t.pt(hx + 2, hy - 1, C.k);
    t.pt(hx - 1, hy + 3, C.w4); t.pt(hx, hy + 3, C.w4); t.pt(hx - 1, hy + 2, C.n2); t.pt(hx, hy + 2, C.n2);
    // cercles de cible
    t.pt(hx, hy + 1, C.p3);
  }
  // lots pendus en haut : peluches carottes
  for (let i = 0; i < 6; i++) {
    const lx = TIR.x0 + 12 + i * 22;
    t.vl(lx, 128, 134, C.w1);
    carotte(t, lx, 135, 1);
  }
  // pistolets à ventouse sur le comptoir
  for (const gx of [672, 720, 758]) {
    t.rect(gx, YB - 30, 14, 3, C.t1); t.rect(gx, YB - 28, 4, 4, C.c1); t.hl(gx, gx + 13, YB - 30, C.t3);
    t.rect(gx + 14, YB - 31, 2, 4, C.p3);
  }
}
function carotte(t, x, y, ech) {
  for (let k = 0; k < 10 * ech; k++) {
    const w = Math.max(0, Math.round((3 - k * .3 / ech)));
    for (let j = -w; j <= w; j++) t.pt(x + j, y + 4 + k, j < 0 ? C.o3 : k % 3 === 0 && j === 0 ? C.o1 : C.o2);
  }
  for (const [dx, h] of [[-2, 4], [0, 5], [2, 4]]) for (let k = 0; k < h; k++) t.pt(x + dx + (k > 2 ? Math.sign(dx) : 0), y + 3 - k, k < 2 ? C.g2 : C.g3);
}

// ---------------------------------------------------------------------------
// LE CARROUSEL DES CANARDS : chapiteau conique rayé, lambrequin d'ampoules,
// tambour central à miroirs, plancher rond. Les canards (sur leurs barres)
// tournent : peints à chaque image.
// ---------------------------------------------------------------------------
const CAR = { x: 536, y0: 80, y1: 140, rx: 96, sol: 234 };
function carrousel(t) {
  const { x: cx, y0, y1, rx } = CAR;
  // le tambour central et le fond sous le toit (sombre, éclairé par le haut)
  for (let y = y1 + 8; y < CAR.sol; y++) for (let x = cx - rx + 6; x <= cx + rx - 6; x++) {
    const k = 1 - (y - y1) / (CAR.sol - y1);
    t.pt(x, y, k > .8 ? C.v4 : k > .45 ? C.v3 : C.v2);
  }
  for (let y = y1 + 8; y < CAR.sol; y++) for (let x = cx - 26; x <= cx + 26; x++) {
    const pan = Math.floor((x - cx + 26) / 13), m = (x - cx + 26) % 13;
    let c = m === 0 ? C.y1 : (pan & 1 ? C.t1 : C.q1);
    if (m > 2 && m < 11 && y > y1 + 16 && y < y1 + 50) c = (m + y) % 9 < 2 ? C.w3 : C.t3;   // miroirs
    t.pt(x, y, c);
  }
  // le toit conique, rayé rose et blanc, avec pompon
  for (let y = y0; y < y1; y++) {
    const w = Math.round(6 + (y - y0) / (y1 - y0) * (rx - 6));
    for (let x = cx - w; x <= cx + w; x++) {
      const u = (x - cx) / w;
      const bande = Math.floor((Math.asin(clamp(u, -1, 1)) + 2) * 5) & 1;
      let c = bande ? C.q2 : C.w3;
      if (u > .45) c = bande ? C.q1 : C.w1;
      if (u < -.6) c = bande ? C.q3 : C.w4;
      if (Math.abs(u) > .97) c = C.v0;
      t.pt(x, y, c);
    }
  }
  balayerDisque(cx, y0 - 4, 5, (y, a, b) => { for (let x = a; x <= b; x++) t.pt(x, y, x < cx ? C.y4 : C.y2); });
  for (let y = y0 - 22; y < y0 - 8; y++) t.pt(cx, y, C.n3);
  for (let k = 0; k < 7; k++) t.hl(cx + 1, cx + 10 - k, y0 - 22 + k, C.t3);
  // le lambrequin : bandeau d'or à festons, ampoules
  for (let y = y1; y < y1 + 9; y++) for (let x = cx - rx; x <= cx + rx; x++) t.pt(x, y, y === y1 ? C.y4 : y === y1 + 8 ? C.y0 : C.y2);
  for (let x = cx - rx; x <= cx + rx; x++) {
    const m = (x - cx + rx) % 16, h = Math.round(Math.sqrt(Math.max(0, 49 - (m - 7.5) ** 2)));
    for (let k = 0; k < h; k++) t.pt(x, y1 + 9 + k, k === h - 1 ? C.v0 : C.q2);
  }
  for (let x = cx - rx + 6, i = 0; x <= cx + rx - 4; x += 9, i++) AMPOULES.push([x, y1 + 4, i & 1 ? C.y5 : C.q4, i, 'carrousel']);
  texte(t, 'COIN COIN', cx - Math.round(largeurTexte('COIN COIN', 1) / 2), y1 - 14, C.y4, 1, C.q0);
  // le plancher
  balayerEllipse(cx, CAR.sol + 4, rx, 10, (y, a, b) => { for (let x = a; x <= b; x++) t.pt(x, y, y < CAR.sol ? C.c3 : y < CAR.sol + 6 ? C.c2 : C.c0); });
  for (let x = cx - rx; x <= cx + rx; x++) { const y = CAR.sol + 4 + Math.round(Math.sqrt(Math.max(0, 1 - ((x - cx) / rx) ** 2)) * 10); t.pt(x, y, C.y3); if ((x & 7) === 0) t.pt(x, y - 1, C.y5); }
  halo(t, cx, y1 + 30, 110, C.y3, .3, 1.6);
  FLAQUES.push([cx, YB + 30, 200, .55, C.y3]);
}

// ---------------------------------------------------------------------------
// LE PORTAIL DU CHÂTEAU : deux piliers gonflés, une arche d'ampoules, une
// enseigne « CHATEAU GONFLABLE », le passage s'ouvre sur l'allée.
// ---------------------------------------------------------------------------
const PORTE = { x0: 800 + DX, x1: 900 + DX, y: 150 };
function portail(t) {
  const { x0, x1, y } = PORTE;
  // l'allée qui file derrière, éclairée
  for (let yy = y; yy < YB + 2; yy++) for (let x = x0 + 8; x < x1 - 8; x++) {
    // au fond, la gueule sombre du château ; devant, l'allée éclairée
    if (yy < 214) {
      const u = (x - (x0 + x1) / 2) / 34, haut = 166 + u * u * 30;
      t.pt(x, yy, yy < haut ? ((x - x0) % 14 < 7 ? C.q2 : C.q1) : yy < haut + 2 ? C.q0 : C.v1);
      continue;
    }
    const k = (yy - 214) / 36;
    t.pt(x, yy, TERRE.tramer(110 + k * 70, 76 + k * 50, 60 + k * 26, x, yy, 2));
  }
  // piliers : boudins gonflés rouge et jaune
  for (const px of [x0 - 6, x1 - 8]) {
    for (let yy = y; yy < YB + 4; yy++) for (let x = px; x < px + 16; x++) {
      const u = (x - px) / 15, bombe = 1 - Math.abs(u - .4) * 1.6;
      const seg = Math.floor((yy - y) / 22) & 1;
      let c = seg ? (bombe > .6 ? C.y4 : bombe > 0 ? C.y3 : C.y1) : (bombe > .6 ? C.p4 : bombe > 0 ? C.p3 : C.p1);
      if ((yy - y) % 22 === 0) c = C.v1;
      t.pt(x, yy, c);
    }
    balayerDisque(px + 7, y - 6, 9, (yy, a, b) => { for (let x = a; x <= b; x++) t.pt(x, yy, x < px + 5 && yy < y - 8 ? C.q4 : C.q2); });
  }
  // l'arche
  for (let x = x0 - 6; x < x1 + 8; x++) {
    const u = (x - (x0 + x1) / 2 - 1) / ((x1 - x0) / 2 + 7);
    const ya = Math.round(y - 4 - Math.sqrt(Math.max(0, 1 - u * u)) * 26);
    for (let k = 0; k < 12; k++) t.pt(x, ya + k, k === 0 ? C.y4 : k > 9 ? C.t0 : C.t2);
    if ((x & 7) === 0) AMPOULES.push([x, ya + 5, x & 8 ? C.y5 : C.q4, x >> 3, 'portail']);
  }
  // enseigne
  const ex = x0 - 2, ey = y - 66;
  for (let yy = ey; yy < ey + 30; yy++) for (let x = ex; x < x1 + 4; x++) t.pt(x, yy, x === ex || x === x1 + 3 || yy === ey || yy === ey + 29 ? C.y3 : C.q1);
  texte(t, 'CHATEAU', ex + Math.round((x1 + 4 - ex - largeurTexte('CHATEAU', 2)) / 2), ey + 4, C.y4, 2, C.q0);
  texte(t, 'GONFLABLE', ex + Math.round((x1 + 4 - ex - largeurTexte('GONFLABLE', 1)) / 2), ey + 19, C.w4, 1, C.q0);
  t.rect(x0 + 3, ey + 30, 2, 8, C.n3); t.rect(x1 - 5, ey + 30, 2, 8, C.n3);
  // flèches au sol
  for (const ax of [836 + DX, 862 + DX]) for (let k = 0; k < 6; k++) t.hl(ax - k, ax + k, YB - 16 + k, C.y4);
  halo(t, (x0 + x1) / 2, y - 10, 70, C.q3, .25);
  FLAQUES.push([850 + DX, YB + 16, 110, .5, C.q3]);
}

// ---------------------------------------------------------------------------
// Pylônes, guirlandes d'ampoules et fanions
// ---------------------------------------------------------------------------
const POTEAUX = [[312, 30], [644, 36], [966, 22], [1572, 30], [1990, 26], [2390, 24]];
const FANIONS = [];   // [x, y, couleur, phase]
function guirlandes(t) {
  for (const [px, top] of POTEAUX) {
    for (let y = top; y < YB + 2; y++) { t.pt(px, y, C.n3); t.pt(px + 1, y, C.n1); }
    t.hl(px - 3, px + 4, top, C.n4);
  }
  for (let i = 0; i < POTEAUX.length - 1; i++) {
    const [ax, ay] = POTEAUX[i], [bx, by] = POTEAUX[i + 1];
    // fil des ampoules
    for (let x = ax; x <= bx; x++) {
      const u = (x - ax) / (bx - ax);
      const y = Math.round(ay + (by - ay) * u + Math.sin(u * Math.PI) * (i === 1 ? 18 : 26));
      t.pt(x, y, C.n2);
      if ((x - ax) % 14 === 7) AMPOULES.push([x, y + 2, [C.y4, C.q3, C.t4, C.o3][((x - ax) / 14 | 0) % 4], (x / 14) | 0, 'fil']);
    }
    // fil des fanions, plus bas
    for (let x = ax; x <= bx; x++) {
      const u = (x - ax) / (bx - ax);
      const y = Math.round(ay + 12 + (by - ay) * u + Math.sin(u * Math.PI) * (i === 1 ? 26 : 34));
      t.pt(x, y, C.w1);
      if ((x - ax) % 16 === 8) FANIONS.push([x, y + 1, [C.q2, C.y3, C.t3, C.p3, C.w4][((x / 16) | 0) % 5], x * .3]);
    }
  }
}

// ---------------------------------------------------------------------------
// La terre battue : en perspective, sciure, pop-corn, tickets, confettis,
// flaques de lumière chaude sous chaque attraction.
// ---------------------------------------------------------------------------
function solXZ(x, y) { const D = y - YH; return [(x - 480) * 900 / D, 54000 / D]; }
function terre(t) {
  for (let y = YB; y < H; y++) for (let x = 0; x < W; x++) {
    const [X, Z] = solXZ(x, y);
    let k = .46 + (fbm(X * .01, Z * .12, 3, 51) - .5) * .08;
    // ornières de pas, fines, dans le sens de la marche
    const orn = Math.sin(Z * 2.1 + fbm(X * .01, Z * .05, 2, 52) * 6);
    void orn;
    // dalles de terre tassée, plus claires, séparées de fissures sombres
    const cel = fbm(X * .02, Z * .3, 2, 56);
    k += (cel - .5) * .1;
    const h = hacher(x, y, 53);
    if (h < .03) k -= .08; else if (h > .975) k += .12;            // sciure
    k -= lisse(YB + 120, H, y) * .08;
    const [r, g, b] = R_TERRE(k);
    t.px[y * W + x] = TERRE.tramer(r, g, b, x, y, 2.2);
  }
  // bord : une planche qui borde les manèges
  for (let x = 0; x < W; x++) { t.pt(x, YB, C.e1); t.pt(x, YB + 1, C.e5); t.pt(x, YB + 2, C.e3); }
  // flaques de lumière
  for (const [lx, ly, r, f, c] of FLAQUES) {
    for (let y = YB + 3; y < Math.min(H, ly + r * .5); y++) for (let x = Math.max(0, lx - r); x < Math.min(W, lx + r); x++) {
      const d = Math.hypot((x - lx) / r, (y - ly) / (r * .42));
      if (d < 1) t.teinte(x, y, PAL, c, f * (1 - d) * (1 - d));
    }
  }
  // pop-corn, tickets, confettis
  for (let i = 0; i < 1050; i++) {
    const x = Math.floor(hacher(i, 0, 54) * W), y = YB + 8 + Math.floor(hacher(i, 1, 54) * (H - YB - 12));
    const s = i % 5;
    if (s === 0) { t.pt(x, y, C.w4); t.pt(x + 1, y, C.w3); t.pt(x, y - 1, C.y4); }
    else if (s === 1) { t.rect(x, y, 4, 2, C.p3); t.pt(x + 1, y, C.w3); }
    else t.pt(x, y, [C.q3, C.y3, C.t3][s - 2]);
  }
  // un cornet de pop-corn renversé et une barbe à papa tombée
  for (let k = 0; k < 10; k++) for (let j = -(k >> 2); j <= k >> 2; j++) t.pt(140 + k, 470 + j, (k >> 1) & 1 ? C.p3 : C.w4);
  for (let i = 0; i < 9; i++) t.pt(152 + Math.floor(hacher(i, 0, 55) * 12), 467 + Math.floor(hacher(i, 1, 55) * 7), C.w4);
  balayerEllipse(700, 520, 7, 4, (y, a, b) => { for (let x = a; x <= b; x++) t.pt(x, y, y < 519 ? C.q4 : C.q2); });
  t.ligne(704, 522, 716, 527, C.w2);
}

// ===========================================================================
// LA SUITE DE LA FOIRE (x 800-2240) : le chamboule-tout, la piste des
// AUTO-TAMPONNEUSES (sa tôle est au sol : on s'y bat), le GRAND HUIT dont le
// wagon passe, la pêche aux canards, le BWAH-O-MÈTRE. Même lumière : rien que
// des ampoules ; chaque attraction a sa flaque chaude.
// ===========================================================================
// Le chamboule-tout : pyramide de boîtes de conserve à tête de lapin
function chambouleTout(t) {
  stand(t, 820, 944, 116, C.p3, C.w4, 'CHAMBOULE', C.y4);
  for (let y = 136; y < YB - 26; y++) for (let x = 824; x < 940; x++) if (((x >> 2) + (y >> 2)) % 9 === 0) t.pt(x, y, C.v3);
  const boite = (bx, by) => {
    for (let y = by - 12; y < by; y++) for (let x = bx - 5; x <= bx + 5; x++) {
      const u = (x - bx) / 5;
      t.pt(x, y, Math.abs(u) > .9 ? C.n1 : y === by - 12 ? C.w4 : y < by - 9 || y > by - 3 ? (u < 0 ? C.w2 : C.w1) : u < -.3 ? C.q3 : C.q2);
    }
    t.pt(bx - 2, by - 7, C.k); t.pt(bx + 1, by - 7, C.k);
  };
  for (let r = 0; r < 4; r++) for (let i = 0; i <= 3 - r; i++) boite(850 + r * 6 + i * 12, YB - 26 - r * 12);
  for (let r = 0; r < 3; r++) for (let i = 0; i <= 2 - r; i++) boite(900 + r * 6 + i * 12, YB - 26 - r * 12);
  // les balles de chiffon dans un seau
  balayerEllipse(930, YB - 30, 6, 3, (y, a, b) => { for (let x = a; x <= b; x++) t.pt(x, y, C.n3); });
  for (const [dx, c] of [[-3, C.y3], [0, C.t3], [3, C.q3]]) balayerDisque(930 + dx, YB - 33, 2, (y, a, b) => { for (let x = a; x <= b; x++) t.pt(x, y, c); });
}

// La piste des auto-tamponneuses : au fond, le grand auvent et son enseigne ;
// au sol, la tôle bordée de caoutchouc (PISTE, en pieds).
export const PISTE = [1044, 300, 1500, 562];
function autoTamponneuses(t) {
  const x0 = 990, x1 = 1556, top = 66;
  // le fond sous l'auvent : panneaux à chevrons
  for (let y = top + 34; y < YB; y++) for (let x = x0 + 6; x < x1 - 6; x++) {
    const m = ((x - x0) + Math.abs(((y - top) % 24) - 12) * 2) % 24;
    let c = m < 3 ? C.t1 : (y & 1) && m > 12 ? C.v1 : C.v2;
    if (y > YB - 30) c = (x & 8) ? C.n2 : C.n1;
    if (y === YB - 30) c = C.y2;
    t.pt(x, y, c);
  }
  // le filet électrique, vu par en dessous : des fils qui fuient vers nous
  for (let k = 0; k < 5; k++) t.hl(x0 + 6, x1 - 7, top + 36 + k * k * 2, C.n4);
  for (let x = x0 + 20; x < x1; x += 36) t.ligne(x, top + 34, x + (x - (x0 + x1) / 2) * .08, top + 70, C.n3);
  // les poteaux rayés
  for (const px of [x0, x1 - 8]) for (let y = top; y < YB + 2; y++) for (let x = px; x < px + 8; x++) t.pt(x, y, x === px ? C.n0 : (((y >> 3) & 1) ? C.y3 : C.n1));
  // l'auvent : un bandeau d'or, festons rouges, l'enseigne lumineuse
  for (let y = top; y < top + 30; y++) for (let x = x0 - 8; x < x1 + 8; x++) t.pt(x, y, y === top ? C.y5 : y < top + 3 ? C.y3 : y > top + 27 ? C.v0 : C.p1);
  for (let x = x0 - 8; x < x1 + 8; x++) {
    const m = (x - x0) % 18, h = Math.round(Math.sqrt(Math.max(0, 64 - (m - 8.5) ** 2)));
    for (let k = 0; k < h; k++) t.pt(x, top + 30 + k, k === h - 1 ? C.v0 : (((x - x0) / 18) | 0) & 1 ? C.p3 : C.y3);
  }
  const s = 'AUTO-TAMPONNEUSES', lw = largeurTexte(s, 2);
  texte(t, s, Math.round((x0 + x1 - lw) / 2), top + 9, C.y5, 2, C.p0);
  for (let x = x0; x < x1; x += 10) AMPOULES.push([x, top + 4, (x / 10) & 1 ? C.y5 : C.q4, x / 10 | 0, 'portail']);
  // les voitures garées au fond, perche dressée vers le filet
  [[1110, C.p3, C.p4, C.p1], [1190, C.y3, C.y4, C.y1], [1270, C.t3, C.t4, C.t1], [1350, C.q2, C.q3, C.q0]].forEach(([vx, c1, c2, c0], i) => {
    const vy = YB - 8;
    for (let y = vy - 18; y < vy; y++) for (let x = vx - 26; x <= vx + 26; x++) {
      const u = (x - vx) / 26, v = (y - vy + 18) / 18;
      if (Math.abs(u) > 1 - (v < .3 ? (.3 - v) * .6 : 0)) continue;
      t.pt(x, y, y > vy - 5 ? C.n1 : v < .2 ? c2 : u > .5 ? c0 : c1);
    }
    for (let x = vx - 25; x <= vx + 25; x++) { t.pt(x, vy - 5, C.n3); t.pt(x, vy - 4, C.n0); }
    // le siège et le volant
    t.rect(vx - 8, vy - 24, 10, 7, C.n2); t.hl(vx - 8, vx + 1, vy - 24, C.n3);
    t.ligne(vx + 6, vy - 20, vx + 10, vy - 24, C.n4);
    // la perche
    for (let y = top + 70; y < vy - 18; y++) t.pt(vx - 14, y, C.n4);
    t.pt(vx - 15, top + 70, C.y5); t.pt(vx - 13, top + 70, C.y5);
    texte(t, String(i + 1), vx + 14, vy - 15, C.w4, 1);
  });
  // une pancarte « PRUDENCE » et un lapin peint qui conduit
  const px = x1 - 100;
  t.rect(px, top + 60, 76, 22, C.y3); t.rect(px + 2, top + 62, 72, 18, C.n1);
  texte(t, 'PRUDENCE', px + 6, top + 65, C.y4, 1); texte(t, 'BWAH !', px + 6, top + 73, C.q3, 1);
  // la caisse à jetons, à gauche
  const cx = x0 + 30;
  for (let y = YB - 60; y < YB - 4; y++) for (let x = cx; x < cx + 48; x++) t.pt(x, y, y < YB - 52 ? C.q2 : x === cx || x === cx + 47 ? C.v0 : y < YB - 30 && x > cx + 6 && x < cx + 41 ? C.t1 : C.c3);
  texte(t, 'JETONS', cx + 5, YB - 58, C.w4, 1);
  halo(t, (x0 + x1) / 2, top + 60, 160, C.q3, .18, 1.4);
  FLAQUES.push([1270, 420, 300, .35, C.t3]);
}
// la tôle de la piste, peinte après la terre
function tolePiste(t) {
  const [a, b, c, d] = PISTE;
  for (let y = b; y <= d; y++) for (let x = a; x <= c; x++) {
    const bord = Math.min(x - a, c - x, y - b, d - y);
    let col;
    if (bord < 7) {
      // le boudin de caoutchouc : noir, cerclé de bandes rouges et jaunes
      const seg = Math.floor(((x - a) + (y - b)) / 22) & 1;
      col = bord === 0 ? C.k : bord < 3 ? (seg ? C.y3 : C.p3) : bord < 5 ? (seg ? C.y1 : C.p1) : C.n1;
    } else {
      // tôle larmée : des grains en losange, des reflets d'ampoules qui glissent
      const gx = (x - a) % 8, gy = (y - b) % 8, larme = (gx === 2 && gy === 2) || (gx === 6 && gy === 6);
      let k = 40 + (fbm(x * .02, y * .05, 2, 601) - .5) * 14 - (y - b) * .02;
      const refl = Math.sin((x - a) * .03 + (y - b) * .01) + fbm(x * .01, y * .03, 2, 602);
      if (refl > 1.15) k += 14;
      if (larme) k += 14;
      if (((x - a) % 92) === 0 || ((y - b) % 66) === 0) k -= 10;          // joints des plaques
      col = FER.tramer(k * .9, k * .95, k * 1.15, x, y, 2.2);
    }
    t.pt(x, y, col);
  }
  // des marques de pneus noires, en traits courts
  for (const [x0, y0, a0] of [[1120, 360, .3], [1300, 470, -.2], [1420, 340, 2.6], [1180, 520, -.6], [1360, 380, .9]]) {
    for (let k = 0; k < 36; k++) { if ((k >> 2) % 3 === 2) continue; const x = x0 + Math.cos(a0) * k, y = y0 + Math.sin(a0) * k * .6; t.pt(x, y, C.n0); t.pt(x + 1, y + 7, C.n0); }
  }
  // les ampoules de l'enseigne se reflètent en points de couleur sur la tôle
  for (let i = 0; i < 70; i++) {
    const x = a + 10 + Math.floor(hacher(i, 0, 603) * (c - a - 20)), y = b + 10 + Math.floor(hacher(i, 1, 603) * 50);
    const col = [C.y4, C.q3, C.t4][i % 3];
    t.pt(x, y, col); if (i % 4 === 0) { t.teinte(x - 1, y, PAL, col, .5); t.teinte(x + 1, y, PAL, col, .5); }
  }
}

// Le GRAND HUIT : un rail rose sur une charpente de fer, une boucle ; le wagon
// (deux lapins, bras en l'air) passe en boucle (peint à chaque image).
const HUIT = [];
(function () {
  // la courbe : [x, y] de 1560 à 2010, avec une boucle au milieu
  const P = [];
  for (let i = 0; i <= 400; i++) {
    const s = i / 400;
    let x = 1560 + s * 450, y = 210 - Math.sin(s * Math.PI) * 120 + Math.sin(s * Math.PI * 3) * 26;
    // la boucle, autour de x 1790
    const sb = (s - .45) / .14;
    if (sb > 0 && sb < 1) { const a = sb * Math.PI * 2; x = 1762 + Math.sin(a) * 34 + sb * 46; y = 74 - (1 - Math.cos(a)) * 30 + 30; }
    P.push([x, y]);
  }
  HUIT.push(...P);
})();
function grandHuit(t) {
  // la charpente : des poteaux sous la voie, des croix
  for (let i = 0; i < HUIT.length; i += 20) {
    const [x, y] = HUIT[i];
    if (y > YB - 10) continue;
    const xi = Math.round(x);
    for (let yy = Math.round(y) + 4; yy < YB; yy++) { t.pt(xi, yy, C.n3); t.pt(xi + 1, yy, C.n1); }
    if (i + 20 < HUIT.length) { const [x2, y2] = HUIT[i + 20]; t.ligne(xi, y + 10, x2, YB - 4, C.n2); t.ligne(x2, y2 + 10, xi, YB - 4, C.n2); }
  }
  // la voie : deux rails roses, des traverses
  for (let i = 0; i < HUIT.length - 1; i++) {
    const [x, y] = HUIT[i], [x2, y2] = HUIT[i + 1];
    const dx = x2 - x, dy = y2 - y, n = Math.hypot(dx, dy) || 1, nx = -dy / n, ny = dx / n;
    t.pt(x + nx * 3, y + ny * 3, C.q3); t.pt(x - nx * 3, y - ny * 3, C.q1); t.pt(x, y, C.n1);
    if (i % 6 === 0) t.ligne(x + nx * 4, y + ny * 4, x - nx * 4, y - ny * 4, C.c2);
  }
  // l'enseigne
  const s = 'LE GRAND HUIT', lw = largeurTexte(s, 2);
  for (let y = 214; y < 238; y++) for (let x = 1640; x < 1652 + lw; x++) t.pt(x, y, y === 214 || y === 237 ? C.y3 : C.v1);
  texte(t, s, 1646, 220, C.q3, 2, C.q0);
  for (let y = 238; y < YB; y++) { t.pt(1648, y, C.n3); t.pt(1640 + lw, y, C.n3); }
  FLAQUES.push([1780, YB + 30, 160, .35, C.q3]);
}

// La pêche aux canards : un bassin bleu, des canards qui tournent
const PECHE = { x0: 2012, x1: 2136 };
function pecheCanards(t) {
  stand(t, PECHE.x0, PECHE.x1, 120, C.t2, C.y4, 'PECHE', C.y4);
  for (let y = YB - 44; y < YB - 26; y++) for (let x = PECHE.x0 + 6; x < PECHE.x1 - 6; x++) t.pt(x, y, y === YB - 44 ? C.w3 : ((x + y * 3) % 11 === 0 ? C.t4 : C.t2));
  // les cannes à pêche posées
  for (const gx of [2030, 2096]) { t.ligne(gx, YB - 30, gx + 28, YB - 64, C.c3); t.ligne(gx + 28, YB - 64, gx + 30, YB - 46, C.w2); }
  // les lots : des peluches lapin pendues
  for (let i = 0; i < 5; i++) {
    const lx = PECHE.x0 + 18 + i * 22, ly = 150;
    t.vl(lx, 140, ly - 6, C.w1);
    balayerDisque(lx, ly, 5, (y, a, b) => { for (let x = a; x <= b; x++) t.pt(x, y, x < lx ? C.w4 : C.w2); });
    t.vl(lx - 2, ly - 11, ly - 5, C.w3); t.vl(lx + 2, ly - 11, ly - 5, C.w3); t.pt(lx - 2, ly - 1, C.k); t.pt(lx + 1, ly - 1, C.k);
  }
}

// Le BWAH-O-MÈTRE : le test de force. Un mât gradué, une cloche, un palet qui
// monte quand un lapin tape (peint à chaque image).
const FORCE = { x: 2180, haut: 52, bas: YB - 10 };
function bwahometre(t) {
  const { x, haut, bas } = FORCE;
  for (let y = haut; y < bas; y++) for (let dx = -6; dx <= 6; dx++) {
    const g = Math.floor((y - haut) / ((bas - haut) / 8));
    let c = Math.abs(dx) > 5 ? C.n0 : Math.abs(dx) > 3 ? [C.p3, C.o3, C.y3, C.y4, C.g3, C.t3, C.t2, C.v4][g] : dx < 0 ? C.w2 : C.w1;
    if ((y - haut) % 16 === 0 && Math.abs(dx) <= 5) c = C.n2;
    t.pt(x + dx, y, c);
  }
  // la cloche dorée
  balayerDisque(x, haut - 8, 9, (y, a, b) => { for (let xx = a; xx <= b; xx++) if (y < haut - 2) t.pt(xx, y, xx < x - 2 ? C.y5 : xx < x + 4 ? C.y3 : C.y1); });
  t.hl(x - 10, x + 10, haut - 2, C.y0);
  // le socle et l'enclume
  for (let y = bas; y < YB + 6; y++) t.hl(x - 18, x + 18, y, y === bas ? C.c4 : C.c2);
  t.rect(x - 8, bas - 6, 16, 6, C.n3); t.hl(x - 8, x + 7, bas - 6, C.n4);
  // la pancarte
  const s = 'BWAH-O-METRE', lw = largeurTexte(s, 1);
  t.rect(x + 12, 120, lw + 8, 12, C.n1); t.hl(x + 12, x + 19 + lw, 120, C.q2);
  texte(t, s, x + 16, 124, C.y4, 1);
  halo(t, x, haut - 6, 40, C.y4, .3);
}

// ---------------------------------------------------------------------------
// Le fond fixe
// ---------------------------------------------------------------------------
let FOND = null;
function peindreFond() {
  const t = new Toile(W, H);
  ciel(t);
  chateauLointain(t);
  guirlandes(t);
  grandeRoue(t);
  barbeAPapa(t);
  carrousel(t);
  tirCarottes(t);
  chambouleTout(t);
  autoTamponneuses(t);
  grandHuit(t);
  pecheCanards(t);
  bwahometre(t);
  portail(t);
  terre(t);
  tolePiste(t);
  // ombres au pied des attractions
  for (let x = 0; x < W; x++) for (let k = 0; k < 6; k++) t.teinte(x, YB + 3 + k, PAL, C.v0, .4 - k * .06);
  // vignette
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const ex = x < 480 ? x - 480 : x > W - 480 ? x - (W - 480) : 0;
    const k = lisse(.6, 1.45, Math.hypot(ex / 560, (y - 330) / 360)) * .55;
    if (k > .05) t.teinte(x, y, PAL, C.v0, k);
  }
  FOND = t;
}

// ---------------------------------------------------------------------------
// Ce qui bouge
// ---------------------------------------------------------------------------
// Les ventouses-rayons et les nacelles de la grande roue
function roue(t, temps) {
  const { x: cx, y: cy, R, r } = ROUE, n = 8, rot = temps * .18;
  for (let i = 0; i < n; i++) {
    const an = rot + i / n * Math.PI * 2, ca = Math.cos(an), sa = Math.sin(an);
    // le manche de bois
    for (let d = r - 2; d < R - 10; d++) {
      const x = cx + ca * d, y = cy + sa * d;
      t.pt(Math.round(x - sa), Math.round(y + ca), C.c4);
      t.pt(Math.round(x), Math.round(y), C.c2);
      t.pt(Math.round(x + sa), Math.round(y - ca), C.c1);
    }
    // la cloche rouge contre le bord du rouleau
    for (let d = 0; d < 9; d++) {
      const w = Math.round(Math.sqrt(Math.max(0, 1 - (d / 9) ** 2)) * 8);
      for (let j = -w; j <= w; j++) {
        const x = Math.round(cx + ca * (R - 1 - d) - sa * j), y = Math.round(cy + sa * (R - 1 - d) + ca * j);
        t.pt(x, y, j === -w || j === w ? C.p0 : j < -w / 3 ? C.p4 : d > 6 ? C.p1 : C.p3);
      }
    }
    // la nacelle, toujours d'aplomb : une baignoire rose avec un lapin dedans
    const nx = Math.round(cx + ca * (R + 6)), ny = Math.round(cy + sa * (R + 6));
    const bal = Math.round(Math.sin(temps * 2 + i) * 1);
    t.vl(nx, ny, ny + 5, C.n3);
    const bx = nx + bal, by = ny + 6;
    for (let k = 0; k < 9; k++) { const w = 8 - (k > 5 ? k - 5 : 0); t.hl(bx - w, bx + w, by + k, k === 0 ? C.q4 : k > 6 ? C.q0 : C.q2); }
    if (i % 3 === 0) {
      t.rect(bx - 2, by - 4, 5, 4, C.w4); t.pt(bx - 1, by - 3, C.k); t.pt(bx + 1, by - 3, C.k);
      t.vl(bx - 2, by - 8, by - 5, C.w4); t.vl(bx + 2, by - 8, by - 5, C.w4);
    }
  }
}

// Les ampoules : chenillards différents selon la guirlande
function ampoules(t, temps) {
  const pas = Math.floor(temps * 8);
  for (const [x, y, c, i, sorte] of AMPOULES) {
    let on;
    if (sorte === 'roue') on = ((i + pas) % 4) < 2;
    else if (sorte === 'carrousel') on = ((i + pas) & 1) === 0;
    else if (sorte === 'portail') on = ((i - pas) % 3 + 3) % 3 !== 0;
    else if (sorte === 'enseigne') on = Math.floor(temps * 2) % 2 === 0 || (i & 1);
    else on = hacher(i, Math.floor(temps * 3), 61) > .15;
    if (on) {
      t.pt(x, y, c); t.pt(x + 1, y, c); t.pt(x, y + 1, c); t.pt(x + 1, y + 1, C.y5);
      t.teinte(x - 1, y, PAL, c, .5); t.teinte(x + 2, y, PAL, c, .5); t.teinte(x, y - 1, PAL, c, .5); t.teinte(x + 1, y + 2, PAL, c, .5);
    } else {
      t.pt(x, y, C.v3); t.pt(x + 1, y, C.v3); t.pt(x, y + 1, C.v2); t.pt(x + 1, y + 1, C.v2);
    }
  }
}

// Les canards du carrousel : ils passent devant le tambour en montant et
// descendant sur leur barre de laiton.
function canards(t, temps) {
  const { x: cx, rx } = CAR, n = 7;
  const liste = [];
  for (let i = 0; i < n; i++) {
    const an = temps * .5 + i / n * Math.PI * 2;
    const sx = Math.sin(an), devant = Math.cos(an);
    liste.push([devant, cx + sx * (rx - 22), i, sx]);
  }
  liste.sort((a, b) => a[0] - b[0]);
  for (const [devant, x0, i, sx] of liste) {
    if (devant < -.2 && Math.abs(x0 - cx) < 30) continue;   // derrière le tambour
    const x = Math.round(x0), sens = Math.cos(temps * .5 + i / n * Math.PI * 2) > 0 ? 1 : -1;
    const haut = Math.round(Math.sin(temps * 2.2 + i * 1.7) * 6);
    const y = 196 + haut + Math.round(devant * 4);
    const sombre = devant < 0;
    // la barre
    for (let yy = CAR.y1 + 18; yy < CAR.sol + 2; yy++) { t.pt(x, yy, sombre ? C.y1 : C.y3); t.pt(x + 1, yy, C.y0); }
    // le canard (12 de long)
    const corps = sombre ? C.y2 : C.y3, clair = sombre ? C.y3 : C.y4;
    for (let k = 0; k < 7; k++) { const w = k < 2 ? 4 + k : k > 4 ? 6 - (k - 4) * 2 : 6; t.hl(x - w, x + w, y + k, k < 2 ? clair : corps); }
    t.pt(x - 6 * sens, y, corps); t.pt(x - 7 * sens, y - 1, corps);   // la queue
    balayerDisque(x + 4 * sens, y - 4, 3, (yy, a, b) => { for (let xx = a; xx <= b; xx++) t.pt(xx, yy, yy < y - 5 ? clair : corps); });
    t.pt(x + 5 * sens, y - 5, C.k);
    t.pt(x + 7 * sens, y - 3, C.o3); t.pt(x + 8 * sens, y - 3, C.o3); t.pt(x + 7 * sens, y - 2, C.o2);
    t.hl(x - 4, x + 4, y + 7, C.y0);
  }
}

// Les carottes du tir défilent sur leur tapis
function carottesTir(t, temps) {
  const off = (temps * 22) % 24;
  for (let i = -1; i < 6; i++) {
    const x = Math.round(TIR.x0 + 10 + i * 24 + off);
    if (x < TIR.x0 + 8 || x > TIR.x1 - 10) continue;
    carotte(t, x, TIR.y - 22, 1);
    // les carottes renversées (déjà touchées) ont la tête en bas
  }
}

// Fanions qui battent
function fanions(t, temps) {
  for (const [x, y, c, ph] of FANIONS) {
    const tip = Math.round(Math.sin(temps * 4 + ph) * 2);
    for (let k = 0; k < 9; k++) {
      const w = Math.round(4 * (1 - k / 9));
      const dx = Math.round(tip * k / 9);
      t.hl(x - w + dx, x + w + dx, y + k, k === 0 ? C.n2 : c);
      if (k > 0 && w > 0) t.pt(x - w + dx, y + k, C.w4);
    }
  }
}

// Le wagon du grand huit : deux lapins, bras en l'air ; il fait un tour, puis
// une pause en gare.
function wagon(t, temps) {
  const q = (temps * .11) % 1.5;
  if (q >= 1) return;
  const i = Math.min(HUIT.length - 2, Math.floor(q * (HUIT.length - 1)));
  const [x, y] = HUIT[i], [x2, y2] = HUIT[i + 1];
  const dx = x2 - x, dy = y2 - y, n = Math.hypot(dx, dy) || 1, nx = -dy / n, ny = dx / n;
  const cx = Math.round(x - nx * 7), cy = Math.round(y - ny * 7);
  const bras = Math.floor(temps * 6) & 1;
  for (const k of [-5, 4]) {
    const hx = cx + k, hy = cy - 6;
    t.rect(hx - 2, hy - 2, 5, 4, C.w4); t.pt(hx - 1, hy - 1, C.k); t.pt(hx + 1, hy - 1, C.k);
    t.vl(hx - 2, hy - 7, hy - 3, C.w4); t.vl(hx + 2, hy - 7, hy - 3, C.w3);
    t.vl(hx - 4, hy - 5 - bras, hy, C.w3); t.vl(hx + 4, hy - 4 - (1 - bras), hy, C.w3);
  }
  for (let yy = cy - 3; yy < cy + 3; yy++) t.hl(cx - 9, cx + 9, yy, yy === cy - 3 ? C.p4 : yy > cy + 1 ? C.p0 : C.p3);
  t.pt(cx - 6, cy + 3, C.n4); t.pt(cx + 6, cy + 3, C.n4);
}
// Les canards du bassin de pêche
function canardsPeche(t, temps) {
  for (let i = 0; i < 6; i++) {
    const L = PECHE.x1 - PECHE.x0 - 24, x = Math.round(PECHE.x0 + 12 + ((temps * 14 + i * L / 6) % L)), y = YB - 46 + Math.round(Math.sin(temps * 3 + i) * 1);
    t.hl(x - 3, x + 3, y, C.y3); t.hl(x - 3, x + 3, y + 1, C.y2); t.rect(x + 1, y - 3, 3, 3, C.y4); t.pt(x + 3, y - 2, C.k); t.pt(x + 4, y - 1, C.o3);
  }
}
// Le palet du BWAH-O-MÈTRE : un coup, il monte, retombe ; parfois DING
function palet(t, temps) {
  const { x, haut, bas } = FORCE, cycle = Math.floor(temps / 3), ph = (temps % 3) / 3;
  const force = .45 + hacher(cycle, 0, 611) * .6;
  const h = ph < .5 ? Math.sin(ph / .5 * Math.PI) * force : 0;
  const y = Math.round(bas - 8 - Math.min(1, h) * (bas - haut - 10));
  t.rect(x - 4, y - 3, 9, 6, C.p3); t.hl(x - 4, x + 4, y - 3, C.p4);
  if (force > .95 && ph > .2 && ph < .32) {
    for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; t.pt(Math.round(x + Math.cos(a) * 14), Math.round(haut - 8 + Math.sin(a) * 12), C.y5); }
    texte(t, 'DING', x + 12, haut - 22, C.y5, 1, C.k);
  }
}

export function creer() {
  if (!FOND) peindreFond();
  const t = new Toile(W, H);
  function image(temps) {
    t.copier(FOND);
    roue(t, temps);
    canards(t, temps);
    carottesTir(t, temps);
    ampoules(t, temps);
    fanions(t, temps);
    wagon(t, temps);
    canardsPeche(t, temps);
    palet(t, temps);
    return t;
  }
  return { image };
}
