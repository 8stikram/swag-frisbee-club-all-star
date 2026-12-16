// ---------------------------------------------------------------------------
// LE CHÂTEAU GONFLABLE — chapitre 3, salle 3 : dedans, tout est gonflé.
//
// LUMIÈRE (déclarée d'abord, tout en découle) :
//  - le jour du crépuscule passe à travers la toile du toit : une lumière
//    diffuse, colorée, qui vient d'en haut et un peu de la gauche. Chaque
//    boudin a donc un reflet vif en haut à gauche (vinyle brillant), un cœur
//    saturé et un pli sombre là où il touche son voisin ;
//  - dehors, derrière les filets, il fait presque nuit : on voit les lumières
//    de la foire ;
//  - pas d'ombre dure ; l'intérieur des trous (la porte des toilettes, la
//    bouche du lapin) tombe dans un violet profond.
//
// MATIÈRES : vinyle gonflé en boudins cousus (coutures en pointillés,
// reflets), filet de sécurité noir, tapis de saut matelassé à capitons,
// boules des créneaux, toile du toit en pointes.
//
// Plan : toit 0-56, mur du fond 56-292 (boudins, tours, la tête de lapin
// gonflable au centre, deux filets, le toboggan à droite), tapis où l'on
// rebondit 292-600. La sortie est en haut à gauche : un trou rond dans le mur,
// sous la pancarte « TOILETTES ».
//
// UN ÉCRAN ET DEMI DE LARGE (1440 × 600) : on arrive par le toboggan, à
// droite ; la zone de rebond (x 916-1300 : filet, mur d'escalade, deux
// trampolines, la piscine à balles) ; puis la salle d'origine et la sortie à
// gauche. Le tapis fuit vers le milieu de la salle (x 720).
// ---------------------------------------------------------------------------
import { Toile, Palette, fbm, hacher, lisse, bayer, balayerDisque, balayerEllipse, glyphes3x5 } from '../../render/pixelart.js';

export const LARGEUR = 1440;
export const BORNES = [50, 298, 1390, 588];
export const SORTIE = [60, 236, 170, 262];
const W = LARGEUR, H = 600;
const DX = W - 960;      // le toboggan et le boudin de droite, poussés au bout
const CX = W / 2;        // le point de fuite du tapis
const SOL = 292;          // pied du mur = début du tapis
const TOIT = 56;
const YH = -260;

const RAMPES = {
  r: ['#4a0a18', '#8a1424', '#cc2a32', '#f05848', '#ff9c84'],
  y: ['#6a3e06', '#b07a0c', '#e8b41c', '#ffd848', '#fff2a0'],
  b: ['#0a1a4a', '#14348a', '#2058c8', '#4a8cf0', '#9cc8ff'],
  g: ['#0a3a1e', '#146a2a', '#28a03a', '#5ad24e', '#b0f08a'],
  p: ['#5a0e44', '#9a1e70', '#d83c9e', '#ff74c0', '#ffc0e4'],
  v: ['#1e0e3a', '#3a1a6a', '#5e2ca0', '#8a50d0', '#c49cf4'],
  t: ['#06283a', '#0c4a5e', '#14727e', '#2aa4a4', '#7ad8cc'],
  w: ['#5a5a7a', '#9a98b4', '#cccadc', '#eeecf4', '#ffffff']
};
const def = { k: '#07040c', n0: '#0c0a1e', n1: '#18143a', n2: '#2a1f56', n3: '#46307a', n4: '#7a4486', n5: '#d0647a', n6: '#ffa070' };
for (const c in RAMPES) RAMPES[c].forEach((h, i) => { def[c + i] = h; });
const PAL = new Palette(def);
const C = PAL.c;
const SP = {};
for (const c in RAMPES) SP[c] = PAL.sous([0, 1, 2, 3, 4].map(i => c + i).concat(['k']));
const NUIT = PAL.sous(['n0', 'n1', 'n2', 'n3', 'n4', 'n5', 'n6']);

const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
function hexRgb(h) { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
const RR = {};
for (const c in RAMPES) RR[c] = RAMPES[c].map(hexRgb);
// Couleur de vinyle : k de 0 (pli) à 1 (reflet), tramée dans la rampe.
function vinyle(c, k, x, y, dur = 2.4) {
  const L = RR[c];
  k = clamp(k, 0, 1) * 4;
  const i = Math.min(3, Math.floor(k)), f = k - i, a = L[i], b = L[i + 1];
  return SP[c].tramer(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f, x, y, dur);
}
// Profil d'un boudin : u de -1 à 1 en travers → éclairage
function bombe(u) {
  const au = Math.abs(u);
  if (au > .93) return .05;
  let k = .58 + Math.sqrt(1 - u * u) * .2 - u * .12;
  if (u > -.62 && u < -.38) k += .3;          // reflet du vinyle
  if (u > .7) k -= .18;
  return k;
}

function texte(t, s, x, y, c, ech = 1, ombre = 0) {
  const larg = glyphes3x5(s, () => {});
  if (ombre) glyphes3x5(s, (gx, gy) => t.rect(x + gx * ech + 1, y + gy * ech + 1, ech, ech, ombre));
  glyphes3x5(s, (gx, gy) => t.rect(x + gx * ech, y + gy * ech, ech, ech, c));
  return larg * ech;
}
const largeurTexte = (s, ech = 1) => glyphes3x5(s, () => {}) * ech;

// Une boule gonflée (créneaux, pompons)
function boule(t, cx, cy, r, c) {
  balayerDisque(cx, cy, r, (y, a, b) => {
    for (let x = a; x <= b; x++) {
      const nx = (x - cx) / r, ny = (y - cy) / r;
      const d = nx * nx + ny * ny;
      let k = .5 + (-nx * .45 - ny * .6) * .5 + (1 - d) * .15;
      if (Math.hypot(nx + .4, ny + .45) < .22) k = 1;
      if (d > .86) k = Math.min(k, .12);
      t.pt(x, y, vinyle(c, k, x, y));
    }
  });
}

// Boudin vertical, de x0 à x1, de y0 à y1, avec coutures horizontales
function boudinV(t, x0, x1, y0, y1, c, couture = 44) {
  const xc = (x0 + x1) / 2, demi = (x1 - x0) / 2;
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    const u = (x + .5 - xc) / demi;
    let k = bombe(u);
    // le haut et le bas s'arrondissent
    const dh = Math.min(y - y0, y1 - 1 - y);
    if (dh < 5) k -= (5 - dh) * .07;
    k += (fbm(x * .05, y * .02, 2, 7) - .5) * .06;
    let px = vinyle(c, k, x, y);
    if (couture && (y - y0) % couture === couture - 1 && Math.abs(u) < .85) px = ((x & 1) ? vinyle(c, .1, x, y) : px);
    t.pt(x, y, px);
  }
}
// Boudin horizontal
function boudinH(t, x0, x1, y0, y1, c) {
  const yc = (y0 + y1) / 2, demi = (y1 - y0) / 2;
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    const u = (y + .5 - yc) / demi;
    let k = bombe(u) + (fbm(x * .02, y * .05, 2, 8) - .5) * .06;
    if (Math.abs(u) < .9 && (x % 48 === 0)) k = .15;           // coutures
    t.pt(x, y, vinyle(c, k, x, y));
  }
}

// ---------------------------------------------------------------------------
// Le toit : une toile en pointes rouges et jaunes, gonflée entre les arceaux
// ---------------------------------------------------------------------------
function toit(t) {
  for (let y = 0; y < TOIT + 14; y++) for (let x = 0; x < W; x++) {
    const pan = Math.floor(x / 48), m = (x % 48) / 48;
    const bas = TOIT - 2 + Math.round(Math.sin(m * Math.PI) * 12);        // festons
    if (y > bas) continue;
    const c = pan & 1 ? 'y' : 'r';
    const u = m * 2 - 1;
    let k = .55 + Math.sqrt(1 - u * u) * .2 - u * .15 - (1 - y / bas) * .25;
    if (u > -.55 && u < -.4 && y > 10) k += .22;
    if (Math.abs(u) > .94) k = .1;
    if (y >= bas - 1) k = .1;
    t.pt(x, y, vinyle(c, k, x, y));
  }
  // les arceaux (boudins violets) entre les pans
  for (let x = 0; x < W; x += 48) for (let y = 0; y < TOIT + 4; y++) for (let dx = -3; dx <= 3; dx++) {
    t.pt(x + dx, y, vinyle('v', bombe(dx / 3.5), x + dx, y));
  }
}

// ---------------------------------------------------------------------------
// Le mur du fond : boudins de couleur, poutre gonflée en haut avec créneaux
// en boules, deux tours, deux filets sur la nuit, le toboggan, le trou des
// toilettes. Un masque garde ce qui ondule (le mur), pas le reste.
// ---------------------------------------------------------------------------
const COULEURS = ['b', 'y', 'r', 'g', 'p', 'b', 'y', 'g', 'r', 'p'];
const PORTE = { x: 116, haut: 160, rx: 44 };
const FILETS = [[268, 360, 110, 220], [600, 690, 110, 220], [944, 1034, 110, 220]];
function mur(t) {
  for (let x0 = 0, i = 0; x0 < W; x0 += 32, i++) boudinV(t, x0, x0 + 32, TOIT + 20, SOL, COULEURS[i % COULEURS.length]);
  // la poutre du haut, et ses créneaux
  boudinH(t, 0, W, TOIT + 6, TOIT + 32, 'v');
  for (let x = 16, i = 0; x < W; x += 34, i++) boule(t, x, TOIT + 2, 11, ['y', 'p', 't', 'r'][i % 4]);
  // la plinthe : un gros boudin jaune au pied du mur
  boudinH(t, 0, W, SOL - 16, SOL + 4, 'y');
  // mots sur la poutre
  texte(t, 'BWAAAH', 150, TOIT + 13, C.y3, 2, C.v0);
  texte(t, 'PARTY', 720, TOIT + 13, C.y3, 2, C.v0);
  texte(t, 'BOING', 1120, TOIT + 13, C.y3, 2, C.v0);
}

// Les tours : larges boudins avec un cône gonflé au sommet
function tour(t, x0, x1, c, cc) {
  boudinV(t, x0, x1, TOIT - 6, SOL - 12, c, 36);
  const xc = (x0 + x1) / 2, demi = (x1 - x0) / 2 + 6;
  for (let y = 4; y < TOIT; y++) {
    const w = Math.round(demi * (y - 4) / (TOIT - 4) + 3);
    for (let x = Math.round(xc - w); x <= xc + w; x++) {
      const u = (x - xc) / Math.max(1, w);
      t.pt(x, y, vinyle(cc, bombe(u) - (y < 10 ? .1 : 0), x, y));
    }
  }
  boule(t, Math.round(xc), 4, 6, 'y');
  // créneaux de la tour
  for (let x = x0 + 6; x < x1; x += 16) boule(t, x, TOIT - 8, 8, cc);
}

// Les filets : on voit dehors (nuit tombante, lumières de la foire), à
// travers une maille noire en losanges, dans un cadre gonflé.
function filet(t, x0, x1, y0, y1) {
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    const k = (y - y0) / (y1 - y0);
    let l = 40 + k * 110 + (fbm(x * .03, y * .05, 2, 21) - .5) * 20;
    let px = NUIT.tramer(l * .9 + k * 60, l * .6, l * 1.1 - k * 30, x, y, 1.8);
    // la foire au loin : silhouettes et ampoules
    const sil = y1 - 18 - Math.abs(((x * 7) % 40) - 20) * .6;
    if (y > sil) px = C.n1;
    t.pt(x, y, px);
  }
  // la grande roue au loin dans le premier filet, ampoules dans les deux
  if (x0 < 400) {
    balayerDisque(x0 + 50, y1 - 38, 22, (y, a, b) => { t.pt(a, y, C.n2); t.pt(b, y, C.n2); });
    for (let i = 0; i < 12; i++) { const an = i / 12 * Math.PI * 2; t.pt(Math.round(x0 + 50 + Math.cos(an) * 22), Math.round(y1 - 38 + Math.sin(an) * 22), i & 1 ? C.y4 : C.p3); }
  }
  for (let i = 0; i < 18; i++) {
    const x = x0 + 3 + Math.floor(hacher(i, 0, 22) * (x1 - x0 - 6)), y = y1 - 6 - Math.floor(hacher(i, 1, 22) * 18);
    t.pt(x, y, [C.y4, C.p3, C.t4][i % 3]);
  }
  // la maille
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    if (((x - y + 400) % 9 === 0) || ((x + y) % 9 === 0)) t.pt(x, y, C.k);
  }
  // le cadre gonflé
  boudinH(t, x0 - 10, x1 + 10, y0 - 10, y0 + 2, 't');
  boudinH(t, x0 - 10, x1 + 10, y1 - 2, y1 + 10, 't');
  boudinV(t, x0 - 10, x0 + 2, y0 - 2, y1 - 2, 't', 0);
  boudinV(t, x1 - 2, x1 + 10, y0 - 2, y1 - 2, 't', 0);
}

// La sortie : un trou en arche dans le mur, bordé d'un boudin rose, couloir
// sombre où l'on devine la cuvette, pancarte « TOILETTES ».
function porte(t) {
  const { x: cx, haut, rx } = PORTE;
  const dedans = (x, y, r) => y >= haut + r ? Math.abs(x - cx) < r : Math.hypot(x - cx, y - (haut + r)) < r;
  // le boudin de bordure
  for (let y = haut - 14; y < SOL + 4; y++) for (let x = cx - rx - 14; x <= cx + rx + 14; x++) {
    if (!dedans(x + .5, y + .5, rx + 12) || dedans(x + .5, y + .5, rx)) continue;
    // distance au trou → position en travers du boudin
    let d;
    if (y >= haut + rx) d = Math.abs(x + .5 - cx) - rx;
    else d = Math.hypot(x + .5 - cx, y + .5 - (haut + rx)) - rx;
    const u = d / 6 - 1;
    // éclairé du haut-gauche : le côté intérieur bas à droite est plus sombre
    let k = bombe(-u * (x < cx ? 1 : -1) * .9);
    if (y > SOL - 4) k -= .2;
    t.pt(x, y, vinyle('p', k, x, y));
  }
  // le couloir
  for (let y = haut; y < SOL + 2; y++) for (let x = cx - rx; x <= cx + rx; x++) {
    if (!dedans(x + .5, y + .5, rx)) continue;
    const prof = 1 - Math.abs(x - cx) / rx;
    let l = 24 + prof * 26 + (y > SOL - 30 ? (y - (SOL - 30)) * 1.2 : 0);
    t.pt(x, y, NUIT.tramer(l * .8, l * .7, l * 1.35, x, y, 2));
  }
  // la cuvette au fond, dans une lueur turquoise
  const tx = cx + 4, ty = SOL - 36;
  for (let y = ty - 30; y < ty + 30; y++) for (let x = tx - 34; x < tx + 34; x++) {
    const d = Math.hypot((x - tx) / 34, (y - ty) / 30);
    if (d < 1 && dedans(x + .5, y + .5, rx)) t.teinte(x, y, PAL, C.t3, .45 * (1 - d));
  }
  t.rect(tx - 6, ty - 14, 12, 8, C.w3); t.hl(tx - 6, tx + 5, ty - 14, C.w4);          // réservoir
  balayerEllipse(tx, ty - 2, 9, 3, (y, a, b) => { for (let x = a; x <= b; x++) t.pt(x, y, C.w4); });
  for (let k = 0; k < 9; k++) t.hl(tx - 6 + (k >> 1), tx + 6 - (k >> 1), ty + 1 + k, k < 2 ? C.w3 : C.w2);
  t.rect(tx - 5, ty + 10, 11, 2, C.w1);
  // un rai de lumière sur le sol du couloir
  for (let y = SOL - 8; y < SOL + 2; y++) for (let x = cx - 16; x < cx + 20; x++) t.teinte(x, y, PAL, C.t4, .3);
  // la pancarte suspendue
  const s = 'TOILETTES', lw = largeurTexte(s, 2), px0 = Math.round(cx - lw / 2 - 16), py0 = haut - 46;
  t.ligne(px0 + 6, TOIT + 30, px0 + 6, py0, C.k); t.ligne(px0 + lw + 26, TOIT + 30, px0 + lw + 26, py0, C.k);
  for (let y = py0; y < py0 + 22; y++) for (let x = px0; x < px0 + lw + 32; x++) {
    const bord = x === px0 || x === px0 + lw + 31 || y === py0 || y === py0 + 21;
    t.pt(x, y, bord ? C.y1 : y === py0 + 1 ? C.v3 : C.v2);
  }
  texte(t, s, px0 + 22, py0 + 6, C.y3, 2, C.k);
  // le pictogramme : une cuvette
  const ix = px0 + 6, iy = py0 + 5;
  t.rect(ix + 2, iy, 6, 4, C.w4); t.rect(ix, iy + 4, 11, 2, C.w4); t.rect(ix + 1, iy + 6, 9, 3, C.w3); t.rect(ix + 3, iy + 9, 5, 3, C.w3);
}

// LA TÊTE DE LAPIN GONFLABLE au centre : oreilles dressées (une pliée),
// yeux énormes et globuleux, bouche ouverte, deux dents. Les pupilles
// bougent (image par image).
const TETE = { x: 480, y: 176, rx: 80, ry: 66 };
const YEUX = [{ x: 450, y: 160, rx: 22, ry: 26 }, { x: 512, y: 154, rx: 25, ry: 29 }];
function tete(t) {
  const { x: cx, y: cy, rx, ry } = TETE;
  // oreilles
  const oreille = (ox, oy, orx, ory, pli) => {
    balayerEllipse(ox, oy, orx, ory, (y, a, b) => {
      for (let x = a; x <= b; x++) {
        if (pli && y < oy - ory * .35) continue;
        const u = (x - ox) / orx;
        let k = bombe(u) * .9 + .1 - (y > oy + ory * .6 ? .15 : 0);
        let px = vinyle('w', k, x, y);
        if (Math.abs(u) < .45 && y > oy - ory * .7 && y < oy + ory * .7) px = vinyle('p', .55 + (u < -.1 ? .25 : 0), x, y);
        t.pt(x, y, px);
      }
    });
  };
  oreille(446, 78, 17, 50, false);
  oreille(516, 82, 18, 46, true);
  // le bout plié de l'oreille droite, qui retombe
  balayerEllipse(528, 66, 24, 9, (y, a, b) => {
    for (let x = a; x <= b; x++) {
      const bord = x === a || x === b || y === 57 || y === 75;
      let px = vinyle('w', .8 - (y - 60) * .04 - (x - 510) * .004, x, y);
      if (y > 64 && y < 70 && x > 512 && x < 546) px = vinyle('p', .5, x, y);
      t.pt(x, y, bord ? vinyle('w', .2, x, y) : px);
    }
  });
  // la tête
  balayerEllipse(cx, cy, rx, ry, (y, a, b) => {
    for (let x = a; x <= b; x++) {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      let k = .62 - nx * .2 - ny * .25 + (1 - d) * .12;
      if (Math.hypot(nx + .45, ny + .55) < .18) k = 1;
      if (d > .9) k = .2;
      t.pt(x, y, vinyle('w', k, x, y));
    }
  });
  // couture verticale au milieu
  for (let y = cy - ry + 6; y < cy + ry - 4; y += 2) t.pt(cx, y, C.w1);
  // joues roses
  for (const [jx, jy] of [[cx - 56, cy + 22], [cx + 58, cy + 18]]) balayerEllipse(jx, jy, 9, 5, (y, a, b) => { for (let x = a; x <= b; x++) t.pt(x, y, vinyle('p', .7, x, y, 1.5)); });
  // les yeux, blanc globuleux cerclé de noir
  for (const E of YEUX) {
    balayerEllipse(E.x, E.y, E.rx + 2, E.ry + 2, (y, a, b) => { for (let x = a; x <= b; x++) t.pt(x, y, C.k); });
    balayerEllipse(E.x, E.y, E.rx, E.ry, (y, a, b) => {
      for (let x = a; x <= b; x++) {
        const nx = (x - E.x) / E.rx, ny = (y - E.y) / E.ry;
        let k = .85 - nx * .1 - ny * .2;
        if (nx * nx + ny * ny > .75) k -= .2;
        t.pt(x, y, vinyle('w', k, x, y));
      }
    });
  }
  // la bouche ouverte (BWAAAH !)
  const my = cy + 34;
  balayerEllipse(cx + 2, my, 30, 14, (y, a, b) => {
    for (let x = a; x <= b; x++) t.pt(x, y, y > my + 6 ? vinyle('r', .45, x, y) : C.v0);
  });
  balayerEllipse(cx + 2, my, 30, 14, (y, a, b) => { t.pt(a, y, C.k); t.pt(b, y, C.k); });
  // les deux dents
  for (const dx of [-11, 2]) {
    for (let y = my - 14; y < my + 2; y++) for (let x = cx + dx; x < cx + dx + 12; x++) {
      const bord = x === cx + dx || x === cx + dx + 11 || y === my + 1;
      t.pt(x, y, bord ? C.w0 : x < cx + dx + 4 ? C.w4 : C.w3);
    }
  }
  // le nez
  balayerEllipse(cx + 2, cy + 12, 6, 4, (y, a, b) => { for (let x = a; x <= b; x++) t.pt(x, y, vinyle('p', y < cy + 11 ? .85 : .5, x, y)); });
}

// Le toboggan à droite : rampe rayée qui descend du haut de la tour jusqu'au
// tapis, entre deux rampes bleues.
function toboggan(t) {
  for (let y = 96; y < SOL - 4; y++) {
    const p = (y - 96) / (SOL - 100);
    const cx = Math.round(888 + DX - p * 64), demi = 30 + Math.round(p * 8);
    for (let x = cx - demi; x <= cx + demi; x++) {
      const u = (x - cx) / demi;
      let px;
      if (Math.abs(u) > .74) {
        const v = (Math.abs(u) - .87) / .13;
        px = vinyle('b', bombe(v * (u > 0 ? 1 : -1)), x, y);
      } else {
        const piste = Math.floor((u + .74) / 1.48 * 3);
        const c = piste === 1 ? 'y' : 'r';
        const fu = ((u + .74) / 1.48 * 3) % 1;
        let k = .55 + Math.sin(fu * Math.PI) * .2 - (fu > .85 ? .3 : 0);
        if (fu > .2 && fu < .32) k += .25;
        px = vinyle(c, k, x, y);
      }
      t.pt(x, y, px);
    }
  }
  // le palier en haut
  boudinH(t, 852 + DX, 930 + DX, 82, 100, 'g');
  boule(t, 852 + DX, 84, 8, 'y'); boule(t, 930 + DX, 84, 8, 'y');
}

// ---------------------------------------------------------------------------
// Le tapis de saut : grands carrés matelassés en perspective, coutures,
// capitons aux croisements, bosses éclairées par le haut.
// ---------------------------------------------------------------------------
function solXZ(x, y) { const D = y - YH; return [(x - CX) * 800 / D, 52000 / D]; }
function tapis(t) {
  const Z0 = 52000 / (SOL + 4 - YH);
  for (let y = SOL + 4; y < H; y++) for (let x = 0; x < W; x++) {
    const [X, Z] = solXZ(x, y);
    const cx = (X + 2000) / 74, cz = (Z0 - Z) / 9;
    const ix = Math.floor(cx), iz = Math.floor(cz), fx = cx - ix, fz = cz - iz;
    const c = (ix + iz) & 1 ? 'b' : 't';
    // la bosse du coussin : claire vers le fond (le haut de la bosse prend
    // le jour du toit), sombre vers l'avant
    let k = .5 + Math.sin(fx * Math.PI) * Math.sin(fz * Math.PI) * .22 - (fz - .5) * .22 - (fx - .5) * .06;
    const ech = 800 / (y - YH), hz = (y - YH) * (y - YH) / 52000 * 9;
    const jx = Math.min(fx, 1 - fx) * 74 * ech < 1.2, jz = Math.min(fz, 1 - fz) * hz < 1.1;
    if (jx || jz) k = .14;
    // pointillés de couture le long des joints
    else if ((Math.min(fx, 1 - fx) * 74 * ech < 3 || Math.min(fz, 1 - fz) * hz < 2.6) && ((x + y) & 3) === 0) k = .3;
    k -= lisse(SOL + 60, H, y) * .12;
    t.px[y * W + x] = vinyle(c, k, x, y, 2.6);
  }
  // capitons aux croisements
  for (let iz = 0; iz < 40; iz++) for (let ix = 0; ix < 110; ix++) {
    const Z = Z0 - iz * 9, X = ix * 74 - 2000;
    const y = Math.round(52000 / Z + YH), x = Math.round(X * (y - YH) / 800 + CX);
    if (y < SOL + 6 || y >= H || x < -4 || x > W + 4) continue;
    const r = y > 420 ? 2 : 1;
    balayerDisque(x, y, r, (yy, a, b) => { for (let xx = a; xx <= b; xx++) t.pt(xx, yy, yy < y ? C.y4 : C.y1); });
  }
  // ombre douce au pied du mur
  for (let y = SOL + 4; y < SOL + 16; y++) for (let x = 0; x < W; x++) t.teinte(x, y, PAL, C.v0, .35 * (1 - (y - SOL - 4) / 12));
}

// Les murs latéraux : un gros boudin rouge de chaque côté, en avant
function cotes(t) {
  boudinV(t, 0, 44, TOIT + 10, H, 'r', 56);
  boudinV(t, W - 44, W, TOIT + 10, H, 'r', 56);
  for (const x of [22, W - 22]) boule(t, x, TOIT + 6, 16, 'y');
}

// ===========================================================================
// LA ZONE DE REBOND (x 916-1300) : un troisième filet, un mur d'escalade
// gonflé (un lapin y est coincé), et au sol deux trampolines et la piscine à
// balles. Les trampolines du sol (TRAMPOS, en pieds) renvoient les joueurs ;
// la piscine (PISCINE) cache des lapins.
// ===========================================================================
export const TRAMPOS = [[300, 478, 54], [700, 478, 54], [1040, 344, 58], [1290, 344, 58]];
export const PISCINE = [1010, 420, 1330, 566];
function escalade(t) {
  const x0 = 1080, x1 = 1230, y0 = TOIT + 40, y1 = SOL - 14;
  boudinV(t, x0 - 12, x0, y0 - 6, y1, 't', 0); boudinV(t, x1, x1 + 12, y0 - 6, y1, 't', 0);
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    const u = ((x - x0) % 30) / 30 * 2 - 1;
    t.pt(x, y, vinyle('g', bombe(u) - (y > y1 - 6 ? .15 : 0), x, y));
  }
  // les prises : des boules de couleur
  for (let i = 0; i < 22; i++) {
    const hx = x0 + 10 + Math.floor(hacher(i, 0, 71) * (x1 - x0 - 20)), hy = y0 + 8 + Math.floor(hacher(i, 1, 71) * (y1 - y0 - 20));
    boule(t, hx, hy, 4, ['y', 'r', 'p', 'b'][i % 4]);
  }
  // le lapin coincé à mi-hauteur : de dos, les fesses en l'air, une patte qui pend
  const lx = 1156, ly = 152;
  for (const dx of [-10, 9]) for (let k = 0; k < 18; k++) for (let j = 0; j < 5; j++) t.pt(lx + dx + j - 2, ly + 16 + k, vinyle('w', j < 2 ? .85 : .45, lx, ly));   // les pattes qui pendent
  for (const dx of [-10, 9]) { balayerEllipse(lx + dx, ly + 35, 5, 3, (y, a, b) => { for (let x = a; x <= b; x++) t.pt(x, y, y > ly + 35 ? vinyle('p', .6, x, y) : vinyle('w', .9, x, y)); }); }
  balayerEllipse(lx, ly, 19, 21, (y, a, b) => { for (let x = a; x <= b; x++) { const k = .78 - (x - lx) * .02 - (y - ly) * .012; t.pt(x, y, x === a || x === b ? C.w0 : vinyle('w', k, x, y)); } });
  balayerDisque(lx - 3, ly + 14, 6, (y, a, b) => { for (let x = a; x <= b; x++) t.pt(x, y, vinyle('w', 1, x, y)); });   // la queue en pompon
  balayerDisque(lx + 1, ly - 24, 12, (y, a, b) => { for (let x = a; x <= b; x++) t.pt(x, y, x === a || x === b ? C.w0 : vinyle('w', .8 - (x - lx) * .025, x, y)); });
  for (const s2 of [-1, 1]) for (let k = 0; k < 22; k++) for (let j = -2; j <= 2; j++) t.pt(lx + 1 + s2 * 6 + j + (k > 16 ? s2 : 0), ly - 34 - k, Math.abs(j) === 2 ? C.w0 : j === 0 && k > 3 && k < 18 ? vinyle('p', .6, lx, ly) : vinyle('w', .85, lx, ly));
  texte(t, 'AU SECOURS', x0 + 18, y1 - 26, C.y3, 1, C.v0);
}
function trampoline(t, cx, cy, rx) {
  const ry = rx * .36;
  // le boudin bleu du cadre
  balayerEllipse(cx, cy, rx, ry, (y, a, b) => {
    for (let x = a; x <= b; x++) {
      const d = Math.hypot((x - cx) / rx, (y - cy) / ry);
      if (d > .78) { const u = (d - .89) / .11; t.px[y * W + x] = vinyle('b', bombe(u * (y < cy ? -1 : 1)), x, y); continue; }
      // la toile noire tendue, et les ressorts
      const a2 = Math.atan2((y - cy) / ry, (x - cx) / rx);
      if (d > .68 && ((a2 * 12 / Math.PI) % 1 + 1) % 1 < .35) { t.px[y * W + x] = C.w1; continue; }
      let k = 26 + (1 - d) * 22 - (y - cy) * .4;
      t.px[y * W + x] = NUIT.tramer(k * .6, k * .55, k * .9, x, y, 2);
    }
  });
  // une cible jaune au centre
  balayerEllipse(cx, cy, rx * .22, ry * .22, (y, a, b) => { for (let x = a; x <= b; x++) t.pt(x, y, C.y3); });
  balayerEllipse(cx, cy, rx * .12, ry * .12, (y, a, b) => { for (let x = a; x <= b; x++) t.pt(x, y, C.r2); });
  // ombre sous le bord avant
  for (let x = Math.round(cx - rx); x <= cx + rx; x++) { const y = Math.round(cy + ry * Math.sqrt(Math.max(0, 1 - ((x - cx) / rx) ** 2))); t.teinte(x, y + 1, PAL, C.v0, .5); t.teinte(x, y + 2, PAL, C.v0, .3); }
}
function piscine(t) {
  const [x0, y0, x1, y1] = PISCINE, r = 18;
  const dans = (x, y, m) => {
    const cx = Math.max(x0 + r, Math.min(x1 - r, x)), cy = Math.max(y0 + r, Math.min(y1 - r, y));
    return Math.hypot(x - cx, (y - cy) * 1.4) <= r - m;
  };
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    if (!dans(x, y, 0)) continue;
    if (!dans(x, y, 12)) {
      // le boudin rouge qui fait le tour
      const ext = dans(x, y, 6) ? (dans(x, y, 9) ? .35 : .75) : .5;
      t.px[y * W + x] = vinyle('r', ext - (y > y1 - 14 ? .2 : 0), x, y);
      continue;
    }
    t.px[y * W + x] = C.v0;
  }
  // les balles, rangées par profondeur (les plus loin d'abord)
  for (let i = 0; i < 900; i++) {
    const y = y0 + 10 + Math.floor((i / 900) * (y1 - y0 - 16)), x = x0 + 10 + Math.floor(hacher(i, 0, 81) * (x1 - x0 - 20));
    if (!dans(x, y, 13)) continue;
    const c = ['r', 'y', 'b', 'g', 'p', 't'][Math.floor(hacher(i, 1, 81) * 6)];
    balayerDisque(x, y, 4, (yy, a, b) => { for (let xx = a; xx <= b; xx++) if (dans(xx, yy, 12)) { const k = .55 - (xx - x) * .08 - (yy - y) * .1; t.px[yy * W + xx] = vinyle(c, Math.hypot(xx - x + 1.5, yy - y + 1.5) < 1.2 ? 1 : k, xx, yy); } });
  }
  // la pancarte
  const s = 'PISCINE A BALLES', lw = largeurTexte(s, 1);
  t.rect(x0 + 30, y0 - 18, lw + 8, 11, C.v1); t.hl(x0 + 30, x0 + 37 + lw, y0 - 18, C.y3);
  texte(t, s, x0 + 34, y0 - 15, C.y4, 1);
  for (const px of [x0 + 34, x0 + 33 + lw]) t.vl(px, y0 - 7, y0 + 4, C.n3);
}

// ---------------------------------------------------------------------------
// Le fond fixe
// ---------------------------------------------------------------------------
let FOND = null;
function peindreFond() {
  const t = new Toile(W, H);
  toit(t);
  mur(t);
  for (const [x0, x1, y0, y1] of FILETS) filet(t, x0, x1, y0, y1);
  tour(t, 186, 246, 'g', 'p');
  tour(t, 712, 772, 'p', 'g');
  toboggan(t);
  tete(t);
  porte(t);
  tapis(t);
  escalade(t);
  for (const [x, y, r] of TRAMPOS) trampoline(t, x, y, r);
  piscine(t);
  cotes(t);
  // vignette
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const ex = x < 480 ? x - 480 : x > W - 480 ? x - (W - 480) : 0;
    const k = lisse(.65, 1.5, Math.hypot(ex / 560, (y - 330) / 360)) * .45;
    if (k > .05) t.teinte(x, y, PAL, C.v0, k);
  }
  FOND = t;
}

// ---------------------------------------------------------------------------
// Ce qui bouge
// ---------------------------------------------------------------------------
// Le mur respire : chaque rangée glisse d'un pixel au plus, en vague lente.
// Les côtés et le tapis ne bougent pas.
function respire(t, temps) {
  for (let y = TOIT - 4; y < SOL - 2; y++) {
    const d = Math.round(Math.sin(temps * 2.2 + y * .05) * 1.2 * Math.sin(temps * .9 + 1));
    if (!d) continue;
    const ligne = y * W;
    t.px.set(FOND.px.subarray(ligne + 44 - d, ligne + W - 44 - d), ligne + 44);
  }
}

// Les pupilles roulent dans les yeux globuleux, chacune de son côté
function pupilles(t, temps) {
  YEUX.forEach((E, i) => {
    const an = temps * (i ? 1.7 : -1.3) + i * 2;
    const px = Math.round(E.x + Math.cos(an) * E.rx * .45), py = Math.round(E.y + Math.sin(an * 1.3) * E.ry * .4);
    balayerDisque(px, py, 6, (y, a, b) => { for (let x = a; x <= b; x++) t.pt(x, y, C.k); });
    t.pt(px - 2, py - 3, C.w4); t.pt(px - 3, py - 2, C.w4); t.pt(px - 2, py - 2, C.w4);
  });
}

// Les ballons collés sous le toit, qui dansent au bout de leur ficelle
const BALLONS = [];
for (let i = 0; i < 16; i++) {
  const grappe = i < 6 ? 150 : i < 11 ? 790 : 1240;
  BALLONS.push({ x: grappe + (hacher(i, 0, 31) - .5) * 80, y: 74 + hacher(i, 1, 31) * 22, r: 8 + Math.floor(hacher(i, 2, 31) * 4), c: ['r', 'y', 'b', 'g', 'p', 'v'][i % 6], ph: hacher(i, 3, 31) * 6.3 });
}
function ballons(t, temps) {
  for (const B of BALLONS) {
    const x = Math.round(B.x + Math.sin(temps * .7 + B.ph) * 3), y = Math.round(B.y + Math.sin(temps * 1.3 + B.ph) * 2);
    // la ficelle
    for (let k = 0; k < 44; k++) t.pt(Math.round(x + Math.sin(temps * 2 + B.ph + k * .15) * k * .06), y + B.r + 2 + k, C.w2);
    // le ballon, un peu ovale, avec son nœud
    balayerEllipse(x, y, B.r, B.r + 2, (yy, a, b) => {
      for (let xx = a; xx <= b; xx++) {
        const nx = (xx - x) / B.r, ny = (yy - y) / (B.r + 2), d = nx * nx + ny * ny;
        let k = .55 - nx * .2 - ny * .25;
        if (Math.hypot(nx + .35, ny + .45) < .2) k = 1;
        if (d > .82) k = .15;
        t.pt(xx, yy, vinyle(B.c, k, xx, yy));
      }
    });
    t.pt(x, y + B.r + 2, vinyle(B.c, .2, x, y)); t.pt(x - 1, y + B.r + 3, vinyle(B.c, .4, x, y)); t.pt(x + 1, y + B.r + 3, vinyle(B.c, .4, x, y));
  }
}

// Confettis qui tombent en tournoyant
const CONFETTIS = [];
for (let i = 0; i < 255; i++) CONFETTIS.push({ x: hacher(i, 0, 41) * W, v: 22 + hacher(i, 1, 41) * 30, ph: hacher(i, 2, 41), c: ['y4', 'p3', 'b3', 'g3', 'r3', 't4', 'w4'][i % 7], a: hacher(i, 3, 41) * 6.3 });
function confettis(t, temps) {
  for (const P of CONFETTIS) {
    const tour = H + 40;
    const y = Math.round(((temps * P.v + P.ph * tour) % tour) - 20);
    const x = Math.round(P.x + Math.sin(temps * 1.5 + P.a) * 10);
    const f = Math.floor(temps * 8 + P.a * 3) % 4;
    const c = C[P.c];
    if (f === 0) { t.pt(x, y, c); t.pt(x + 1, y, c); }
    else if (f === 1) { t.pt(x, y, c); t.pt(x + 1, y + 1, c); }
    else if (f === 2) { t.pt(x, y, c); t.pt(x, y + 1, c); }
    else t.pt(x, y, C.w4);
  }
}

// Fanions sous le toit
const FANIONS = [];
for (let x = 52; x < W - 50; x += 18) {
  const u = (x - 52) / (W - 102);
  FANIONS.push([x, Math.round(TOIT + 38 + Math.sin(u * Math.PI * 3) * 6), ['r', 'y', 'b', 'g', 'p'][(x / 18 | 0) % 5]]);
}
function fanions(t, temps) {
  let prec = null;
  for (const [x, y, c] of FANIONS) {
    if (prec && !(x > 380 && x < 600)) t.ligne(prec[0], prec[1], x, y, C.k);
    prec = [x, y];
  }
  for (const [x, y, c] of FANIONS) {
    if (x > 380 && x < 580) continue;   // derrière la tête : on ne les voit pas
    const tip = Math.round(Math.sin(temps * 3.5 + x * .2) * 2);
    for (let k = 0; k < 10; k++) {
      const w = Math.round(5 * (1 - k / 10)), dx = Math.round(tip * k / 10);
      for (let j = -w; j <= w; j++) t.pt(x + j + dx, y + 1 + k, C[c + (j < 0 ? 3 : 2)]);
    }
  }
}

export function creer() {
  if (!FOND) peindreFond();
  const t = new Toile(W, H);
  function image(temps) {
    t.copier(FOND);
    respire(t, temps);
    pupilles(t, temps);
    fanions(t, temps);
    ballons(t, temps);
    confettis(t, temps);
    return t;
  }
  return { image };
}
