// ---------------------------------------------------------------------------
// LE COULOIR DORÉ de Neegy, en pixel art HD (salle 6 du chapitre 1).
// Deux écrans et demi de large (2400 × 600) : la caméra suit le héros vers la
// droite, de l'ascenseur jusqu'au bureau.
//
// Le goût de Neegy : tout en or, rien de discret. Un papier peint damassé
// lie-de-vin à motifs d'or, une frise de guirlandes sous la corniche, des
// portes laquées aubergine aux moulures dorées, et entre elles ses portraits
// dans des cadres à volutes (lui en buste d'or, lunettes noires, couronne…).
// Au sol un parquet en point de Hongrie ciré et un long chemin de tapis d'or
// qui file vers la double porte du bureau, tout au fond à droite, sous
// l'enseigne NEEGY.
//
//   x 0–150      l'ASCENSEUR doré (cadran d'étage, bouton d'appel) : l'arrivée ;
//   x 150–960    portes, portraits, la VITRINE À TROPHÉES (470–610), un
//                piédestal à buste au milieu du parquet (x 700), l'AQUARIUM
//                aux poissons d'or (820–940) ;
//   x 955–1045   la première ALCÔVE (niche sous projecteur, tourelle) ;
//   x 1060–1290  porte, « NEEGY À CHEVAL » (1170–1260), banc de marbre ;
//   x 1290–1470  le CONTRÔLE DE SÉCURITÉ : plaque LASER, borne émettrice
//                sur le soubassement et rail à plots en travers du sol (x 1400) ;
//   x 1480–1620  la STATUE GÉANTE de Neegy, bras levé, disque d'or ;
//   x 1650–1740  « NEEGY AU FRISBEE » ; piédestal à buste au sol (x 1640) ;
//   x 1775–1865  la seconde ALCÔVE ;
//   x 1880–2260  portes, portraits ; x 2265–2360 la double porte NEEGY.
//
// LUMIÈRE (déclarée d'abord) : cinq lustres très chauds (x = 300, 760, 1240,
// 1700, 2150 ; y ≈ 34) ; une rampe dorée au-dessus de chaque porte ; la lueur
// de l'enseigne NEEGY ; deux projecteurs blancs-dorés dans les alcôves (un
// cône sur le fond de la niche, une flaque au sol devant) ; un projecteur
// sur la statue ; la lueur BLEUE de l'aquarium sur le mur et le parquet ; le
// rouge des diodes du contrôle laser. Les coins hauts restent dans la
// pénombre ; le parquet garde le reflet étiré des lustres.
//
// Ce qui bouge : les paillettes d'or qui flottent, les pampilles qui
// scintillent, les bougies qui vacillent, l'enseigne NEEGY qui respire, les
// poissons d'or et les bulles de l'aquarium, les diodes du laser qui
// clignotent, le cadran de l'ascenseur.
// ---------------------------------------------------------------------------
import { Toile, Palette, fbm, hacher, lisse, balayerDisque, balayerEllipse, glyphes3x5 } from '../../render/pixelart.js';

// Ce dont le jeu se sert (BORNES et OBSTACLES : les PIEDS des persos ;
// SORTIE, ENTREE : le centre du perso, 48 px au-dessus des pieds)
export const LARGEUR = 2400;
export const BORNES = [50, 254, 2350, 588];
export const SORTIE = [2260, 196, 2350, 228];
export const ENTREE = [110, 400];
export const ALCOVES = [1000, 1820];
export const LASER_X = 1400;
const PIEDESTAUX = [700, 1640];
export const OBSTACLES = PIEDESTAUX.map(x => [x - 20, 300, x + 20, 328]);

const W = LARGEUR, H = 600;
const SOL = 248;
const LUSTRES = [300, 760, 1240, 1700, 2150];
const LY = 46;
const PORTES = [190, 370, 640, 1070, 1890, 2070];
const TABLEAUX = [[290, 0], [740, 1], [1990, 3], [2170, 2]];
const GRANDS_TABLEAUX = [[1170, 4], [1650, 5]];
const FOND_PORTE = { x0: 2270, x1: 2350, y0: 90, y1: 240 };
const NX = 2310;          // l'axe de la porte du bureau
const TAPIS = { y0: 380, y1: 450 };
const ASC = { x0: 24, x1: 136, y0: 100, y1: 240 };
const VITRINE = { x0: 470, x1: 610, y0: 92, y1: 240 };
const AQUA = { x0: 820, x1: 940, y0: 118, y1: 198 };
const STATUE = { cx: 1550 };
const BANC = { x0: 1160, x1: 1272 };

const PAL = new Palette({
  k: '#0c0608',
  // Papier peint lie-de-vin
  v0: '#1a0812', v1: '#2a0e1c', v2: '#3e1628', v3: '#561e34', v4: '#722a40', v5: '#90404c',
  // Or
  j0: '#3a2408', j1: '#7a5210', j2: '#b07c1c', j3: '#e0aa30', j4: '#ffd86a', j5: '#fff4c0',
  // Laque aubergine des portes
  a0: '#140a10', a1: '#24121c', a2: '#381c2a', a3: '#4e2a3a', a4: '#6a3e4e',
  // Parquet
  b0: '#22120a', b1: '#3a1e0e', b2: '#542e14', b3: '#70401c', b4: '#8e5626', b5: '#b07034', b6: '#d09450',
  // Tapis d'or et sa bordure grenat
  o0: '#3e2806', o1: '#6a4812', o2: '#966a1e', o3: '#c0922c', o4: '#e2b848',
  r0: '#3a0810', r1: '#5e0e1a', r2: '#8a1a26',
  // Fonds des tableaux
  q0: '#0e2a30', q1: '#1a4a4e', n0: '#121636', n1: '#222a5e', e0: '#2a0e2e', e1: '#4a1e52',
  // L'eau de l'aquarium
  u0: '#06182e', u1: '#0c3458', u2: '#186a96', u3: '#3aa6c8', u4: '#9ae6f0',
  // L'acier du contrôle laser, ses diodes rouges
  g0: '#14141c', g1: '#262632', g2: '#40404e', g3: '#6c6c80', l1: '#7a0a16', l2: '#ff2a3a', l3: '#ffb0b4',
  // Lumière
  y1: '#ffd86a', y2: '#fff2c4', w: '#ffffff'
});
const C = PAL.c;
const PAPIER = PAL.sous(['k', 'v0', 'v1', 'v2', 'v3', 'v4', 'v5']);
const OR = PAL.sous(['k', 'j0', 'j1', 'j2', 'j3', 'j4', 'j5']);
const LAQUE = PAL.sous(['k', 'a0', 'a1', 'a2', 'a3', 'a4']);
const BOIS = PAL.sous(['k', 'b0', 'b1', 'b2', 'b3', 'b4', 'b5', 'b6']);
const TAPISP = PAL.sous(['o0', 'o1', 'o2', 'o3', 'o4']);
const EAU = PAL.sous(['k', 'u0', 'u1', 'u2', 'u3', 'u4']);
const ACIER = PAL.sous(['k', 'g0', 'g1', 'g2', 'g3']);
const R_OR = [C.j0, C.j1, C.j3, C.j4, C.j5];

// La lumière sur le mur : les lustres, les rampes au-dessus des portes,
// l'enseigne, les projecteurs (alcôves, statue).
function lum(x, y) {
  let l = 0;
  for (const lx of LUSTRES) {
    if (Math.abs(x - lx) > 190) continue;
    const d = Math.hypot(x - lx, (y - LY) * 1.15);
    if (d < 190) l += (1 - d / 190) ** 2 * 1.1;
  }
  for (const px of PORTES) {
    if (Math.abs(x - px - 40) > 60) continue;
    const d = Math.hypot(x - px - 40, (y - 96) * 2);
    if (d < 60) l += (1 - d / 60) ** 2 * .35;
  }
  const d = Math.hypot(x - NX, (y - 74) * 1.4);
  if (d < 90) l += (1 - d / 90) ** 2 * .5;
  const ds = Math.hypot(x - STATUE.cx, (y - 120) * .8);
  if (ds < 120) l += (1 - ds / 120) ** 2 * .45;
  return Math.min(1.3, l);
}

function remplir(t, x0, y0, x1, y1, f) {
  x0 = Math.max(0, x0 | 0); y0 = Math.max(0, y0 | 0); x1 = Math.min(W, x1 | 0); y1 = Math.min(H, y1 | 0);
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const c = f(x, y); if (c) t.px[y * W + x] = c; }
}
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
function assombrir(t, x0, y0, x1, y1, k) {
  remplir(t, x0, y0, x1, y1, (x, y) => PAL.teinter(t.px[y * W + x], C.k, k, x, y));
}
function texte(t, s, cx, y, e, f) {
  const l = glyphes3x5(s, () => {});
  const x0 = Math.round(cx - l * e / 2);
  glyphes3x5(s, (gx, gy) => { for (let j = 0; j < e; j++) for (let i = 0; i < e; i++) f(x0 + gx * e + i, y + gy * e + j, i, j); });
}
// Une forme d'or bombée : éclairée en haut à gauche, reflet blanc au sommet.
// Le monogramme N de Neegy, en traits de 2 px (la police 3×5 en fait un « n »).
function lettreN(t, x0, y0, l, h, c) {
  for (let y = y0; y < y0 + h; y++) {
    t.pt(x0, y, c); t.pt(x0 + 1, y, c); t.pt(x0 + l - 2, y, c); t.pt(x0 + l - 1, y, c);
    const x = Math.round(x0 + 1 + (y - y0) * (l - 3) / (h - 1));
    t.pt(x, y, c); t.pt(x + 1, y, c);
  }
}
function orBombe(nx, ny, x, y, gain = 1) {
  const q = 1 - nx * nx - ny * ny;
  if (q < 0) return 0;
  const nz = Math.sqrt(q);
  const l = Math.max(0, -.45 * nx - .55 * ny + .7 * nz) * gain;
  if (l > .97) return C.j5;
  return OR.tramer(60 + l * 200, 36 + l * 160, 8 + l * 60, x, y, 2.2);
}

// ---------------------------------------------------------------------------
// Le mur
// ---------------------------------------------------------------------------
function peindreMur(t) {
  // Le damas : un médaillon en losange fleuronné tous les 32×40, tracé par un
  // champ de distances ; l'or du motif est terni, le fond velouté.
  remplir(t, 0, 62, W, 200, (x, y) => {
    const l = lum(x, y);
    const cx = (x % 32) - 16, ry = ((y - 62 + (Math.floor(x / 32) % 2) * 20) % 40) - 20;
    const ax = Math.abs(cx), ay = Math.abs(ry);
    const losange = ax / 12 + ay / 17;
    const petale = Math.hypot(ax - 5, (ay - 9) * .9);
    let motif = (losange > .86 && losange < 1) || (petale > 2.4 && petale < 3.6) || (ax < 1 && ay < 5) || (ax + ay < 2.5);
    if (losange <= .86 && ay > 13 && ax < 2) motif = true;
    const n = (fbm(x * .04, y * .04, 3, 51) - .5) * .25;
    const f = (.32 + l * .95) * (1 + n);
    if (motif) return OR.tramer(118 * f, 82 * f, 32 * f, x, y, 2.4);
    const velours = ((x + y) & 1) ? 1.04 : .96;
    return PAPIER.tramer(110 * f * velours, 38 * f * velours, 56 * f * velours, x, y, 2.2);
  });
  // La corniche, la frise de guirlandes, la cimaise dorée.
  remplir(t, 0, 0, W, 62, (x, y) => {
    const l = lum(x, Math.max(y, 30));
    if (y < 4) return y === 3 ? C.v0 : C.k;
    if (y === 4) return C.j3;
    if (y < 7) return C.j1;
    if (y < 12) { const d = x % 7; return d < 4 ? (y === 7 ? C.j4 : d === 3 ? C.j0 : C.j2) : C.k; }
    if (y === 12) return C.j4;
    if (y < 15) return C.j1;
    if (y === 15) return C.k;
    if (y >= 56) return [C.k, C.j4, C.j3, C.j2, C.j1, C.k][y - 56];
    // la frise : des guirlandes en festons entre des rosettes
    const fx = x % 48, u = (fx - 24) / 24;
    const feston = 22 + (1 - u * u) * 16;
    const surFeston = Math.abs(y - feston) < 2.2 && fx > 3 && fx < 45;
    const rosette = Math.hypot(fx < 24 ? fx : fx - 48, y - 24);
    if (rosette < 4) return orBombe((fx < 24 ? fx : fx - 48) / 4, (y - 24) / 4, x, y, .3 + l);
    if (surFeston) return OR.tramer(140 * (.4 + l * .7), 100 * (.4 + l * .7), 34, x, y, 2);
    if (Math.abs(y - feston - 4) < 1.6 && (fx % 6) < 3 && fx > 8 && fx < 40) return C.j1;
    const f = .25 + l * .55;
    return PAPIER.tramer(80 * f, 28 * f, 42 * f, x, y, 2);
  });
  // Le soubassement : marbre noir veiné d'or, encadré de baguettes dorées.
  remplir(t, 0, 196, W, SOL, (x, y) => {
    if (y === 196) return C.k;
    if (y === 197) return C.j4;
    if (y === 198) return C.j2;
    if (y === 199) return C.k;
    if (y >= 234) return [C.k, C.j3, C.j1, C.k, C.a1, C.a1, C.a2, C.a1, C.a1, C.a0, C.a0, C.a0, C.a0, C.k][y - 234];
    const n = fbm(x * .03, y * .07, 3, 52);
    if (Math.abs(n - .5) < .01 && fbm(x * .015, y * .02, 2, 53) > .5) return C.j2;
    const l = .3 + lum(x, y) * .5;
    const pan = (x % 90) < 2 ? -.5 : 0;
    return LAQUE.tramer((50 + n * 30) * (l + pan), (24 + n * 18) * (l + pan), (34 + n * 20) * (l + pan), x, y, 2.4);
  });
}

// Une porte de chambre : chambranle doré, laque aubergine à deux panneaux,
// poignée d'or, rampe lumineuse au-dessus.
function porte(t, x) {
  const y0 = 104, y1 = 240, x1 = x + 80;
  assombrir(t, x - 12, y0 - 14, x1 + 12, y1, .4);
  bloc(t, x - 7, y0 - 8, x1 + 7, y1, R_OR);
  bloc(t, x - 3, y0 - 4, x1 + 3, y1, [C.k, C.j1, C.j2, C.j3, C.j4]);
  remplir(t, x, y0, x1, y1, (xx, y) => {
    const u = (xx - x) / 80;
    const l = .55 + lum(xx, y) * .45 - u * .25 + Math.exp(-(((u - .25) / .06) ** 2)) * .25;
    return LAQUE.tramer(70 * l, 38 * l, 54 * l, xx, y, 2.2);
  });
  for (const [p, q] of [[y0 + 10, y0 + 58], [y0 + 70, y1 - 10]]) {
    // panneau à moulure dorée en creux
    t.hl(x + 10, x1 - 11, p, C.j1); t.vl(x + 10, p, q, C.j1);
    t.hl(x + 10, x1 - 11, q, C.j4); t.vl(x1 - 11, p, q, C.j3);
    t.hl(x + 11, x1 - 12, p + 1, C.a0); t.vl(x + 11, p + 1, q - 1, C.a0);
    // un petit fleuron au centre du panneau
    const cy = (p + q) >> 1, cx = x + 40;
    for (const [dx, dy] of [[0, -3], [0, 3], [-3, 0], [3, 0], [0, 0]]) t.pt(cx + dx, cy + dy, dx || dy ? C.j2 : C.j4);
  }
  // la poignée
  balayerDisque(x1 - 12, 172, 3, (y, a, b) => { for (let xx = a; xx <= b; xx++) t.pt(xx, y, orBombe((xx - x1 + 12) / 3.5, (y - 172) / 3.5, xx, y) || C.j1); });
  t.pt(x1 - 12, 179, C.k); t.pt(x1 - 12, 180, C.k);
  // la rampe lumineuse
  remplir(t, x + 2, y0 - 15, x1 - 2, y0 - 10, (xx, y) => y === y0 - 15 ? C.j1 : y === y0 - 11 ? C.j1 : (xx % 6) < 3 ? C.y2 : C.y1);
  // et la lumière qui tombe de la rampe sur le chambranle
  for (let y = y0 - 9; y < y0 + 12; y++) for (let xx = x - 6; xx < x1 + 6; xx++) t.teinte(xx, y, PAL, C.y1, (1 - (y - y0 + 9) / 21) * .35);
}

// Un portrait de Neegy dans un cadre à volutes.
function tableau(t, x, sorte, l = 54) {
  const y0 = 110, h = 70;
  assombrir(t, x - 8, y0 - 4, x + l + 8, y0 + h + 10, .45);
  // le cadre, épais et bombé
  remplir(t, x - 5, y0 - 5, x + l + 5, y0 + h + 5, (xx, y) => {
    const e = Math.min(xx - x + 5, y - y0 + 5, x + l + 4 - xx, y0 + h + 4 - y);
    if (e > 6) return 0;
    if (e === 0) return C.k;
    const v = (e - 3) / 3, cote = (y - y0 < 4) ? -1 : (xx - x < 4) ? -.6 : (y > y0 + h - 4) ? 1 : .6;
    let c = orBombe(0, v * .9 * Math.sign(cote) * -1, xx, y, 1 - cote * .25);
    if (((xx + y) % 5 === 0) && e > 1 && e < 5) c = C.j1;
    return c || C.j1;
  });
  // les volutes aux coins
  for (const [cx, cy] of [[x - 3, y0 - 3], [x + l + 2, y0 - 3], [x - 3, y0 + h + 2], [x + l + 2, y0 + h + 2]]) {
    balayerDisque(cx, cy, 4, (y, a, b) => { for (let xx = a; xx <= b; xx++) t.pt(xx, y, orBombe((xx - cx) / 4.5, (y - cy) / 4.5, xx, y) || C.j1); });
    t.pt(cx, cy, C.j0);
  }
  // le fond de la toile
  const fonds = [[C.q0, C.q1], [C.e0, C.e1], [C.n0, C.n1], [C.q0, C.q1], [C.e0, C.e1], [C.n0, C.n1]][sorte];
  remplir(t, x + 1, y0 + 1, x + l - 1, y0 + h - 1, (xx, y) => {
    const d = Math.hypot(xx - x - l / 2, y - y0 - 26);
    return (d < 18 ? .2 : d < 26 ? .55 : .85) > ((xx * 7 + y * 13) % 16) / 16 ? fonds[0] : fonds[1];
  });
  const cx = x + l / 2;
  if (sorte === 4) { tableauCheval(t, x, y0, l, h); return; }
  if (sorte === 5) { tableauFrisbee(t, x, y0, l, h); return; }
  if (sorte === 2) {
    // le disque d'or de Neegy, sur un coussin
    balayerEllipse(cx, y0 + 58, 18, 5, (y, a, b) => { for (let xx = a; xx <= b; xx++) t.pt(xx, y, y < y0 + 57 ? C.r2 : C.r1); });
    balayerEllipse(cx, y0 + 34, 15, 15, (y, a, b) => { for (let xx = a; xx <= b; xx++) {
      const nx = (xx - cx) / 16, ny = (y - y0 - 34) / 16, r = Math.hypot(nx, ny);
      t.pt(xx, y, r > .78 && r < .9 ? C.j1 : orBombe(nx * .7, ny * .7, xx, y) || C.j2);
    } });
    lettreN(t, cx - 4, y0 + 29, 9, 11, C.j1);
    return;
  }
  // le buste : épaules, cou, tête, socle
  const ty = y0 + 26;
  remplir(t, cx - 12, y0 + 60, cx + 12, y0 + h - 1, (xx, y) => y === y0 + 60 ? C.j4 : xx < cx - 8 ? C.j3 : xx > cx + 8 ? C.j1 : C.j2);
  balayerEllipse(cx, y0 + 58, 19, 12, (y, a, b) => { if (y > y0 + 59) return; for (let xx = a; xx <= b; xx++) t.pt(xx, y, orBombe((xx - cx) / 20, (y - y0 - 52) / 14, xx, y) || C.j1); });
  for (let y = ty + 8; y < ty + 20; y++) for (let xx = cx - 5; xx <= cx + 5; xx++) t.pt(xx, y, xx < cx - 2 ? C.j3 : xx > cx + 2 ? C.j1 : C.j2);
  balayerEllipse(cx, ty, 11, 13, (y, a, b) => { for (let xx = a; xx <= b; xx++) t.pt(xx, y, orBombe((xx - cx) / 12, (y - ty) / 14, xx, y) || C.j1); });
  // les lunettes noires, et leur reflet
  for (let xx = cx - 9; xx <= cx + 9; xx++) { t.pt(xx, ty - 1, C.k); if (Math.abs(xx - cx) > 1) { t.pt(xx, ty, C.k); t.pt(xx, ty + 1, C.k); } }
  t.pt(cx - 6, ty, C.w); t.pt(cx + 4, ty, C.n1);
  // le sourire
  t.hl(cx - 3, cx + 3, ty + 7, C.j0); t.pt(cx - 4, ty + 6, C.j0); t.pt(cx + 4, ty + 6, C.j0);
  if (sorte === 1) {
    // la couronne
    for (let xx = cx - 9; xx <= cx + 9; xx++) {
      const pic = 5 - Math.abs(((xx - cx + 9) % 6) - 3) * 1.6;
      for (let y = ty - 13 - Math.round(pic); y <= ty - 11; y++) t.pt(xx, y, y === ty - 11 ? C.j1 : xx < cx ? C.j4 : C.j3);
    }
    for (const xx of [cx - 9, cx - 3, cx + 3, cx + 9]) t.pt(xx, ty - 17, C.r2);
  }
  if (sorte === 3) {
    // le cigare et sa fumée
    t.hl(cx + 3, cx + 11, ty + 8, C.b3); t.pt(cx + 11, ty + 8, C.r2);
    for (let k = 0; k < 6; k++) t.pt(cx + 12 + (k & 1), ty + 6 - k * 2, C.a4);
  }
}

// La double porte du bureau, toute d'or, sous l'enseigne NEEGY.
function porteBureau(t) {
  const { x0, x1, y0, y1 } = FOND_PORTE;
  assombrir(t, x0 - 14, y0 - 30, W, y1, .45);
  bloc(t, x0 - 9, y0 - 10, Math.min(W, x1 + 9), y1, [C.k, C.j1, C.j2, C.j3, C.j5]);
  bloc(t, x0 - 4, y0 - 5, x1 + 4, y1, [C.k, C.j0, C.j1, C.j2, C.j3]);
  for (const [a, b] of [[x0, NX], [NX, x1]]) remplir(t, a, y0, b, y1, (x, y) => {
    const u = (x - a) / 40, v = (y - y0) / (y1 - y0);
    // capitonnage : losanges bombés à boutons
    const cu = (x - a - 20) / 10, cv = (y - y0 - 8) / 14;
    const fu = cu - Math.round(cu), fv = cv - Math.round(cv);
    const d = Math.abs(fu) + Math.abs(fv);
    if (x === a || x === b - 1) return C.k;
    if (y === y0) return C.j5;
    if (d < .12) return C.j0;
    const l = (1.05 - d * .6) - u * .25 - v * .2 + (lum(x, y) - .3) * .3;
    return OR.tramer(70 + l * 150, 44 + l * 120, 10 + l * 40, x, y, 2.4);
  });
  // les poignées hautes et le monogramme
  for (const px of [NX - 6, NX + 5]) for (let y = 150; y < 190; y++) { t.pt(px, y, C.k); t.pt(px + 1, y, y % 10 < 2 ? C.j5 : C.j4); }
  balayerDisque(NX, 120, 12, (y, a, b) => { for (let x = a; x <= b; x++) t.pt(x, y, orBombe((x - NX) / 13, (y - 120) / 13, x, y) || C.j1); });
  lettreN(t, NX - 5, 114, 11, 13, C.j0);
  for (let x = x0; x < x1; x++) { t.pt(x, y1 - 1, C.k); t.pt(x, y1 - 2, C.j0); }
}
function enseigne(t, k) {
  // un caisson noir à filet d'or ; les lettres néon dorées, plus ou moins vives
  if (k === undefined) {
    bloc(t, NX - 38, 60, NX + 38, 86, [C.j1, C.k, C.k, C.a0, C.a0]);
    return;
  }
  texte(t, 'NEEGY', NX, 66, 3, (x, y) => {
    for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [-2, 0], [2, 0], [0, 2]]) {
      const c = t.lire(x + dx, y + dy);
      if (c !== C.j4 && c !== C.j5) t.teinte(x + dx, y + dy, PAL, C.j3, .3 * k);
    }
  });
  texte(t, 'NEEGY', NX, 66, 3, (x, y, i, j) => t.pt(x, y, k > .6 ? (j === 0 ? C.j5 : C.j4) : C.j2));
}

// Un lustre : chaîne, fût en perles d'or, deux rangs de bougies (huit
// grandes, cinq petites), guirlandes de perles et pampilles de cristal.
const BRAS = [-46, -34, -22, -10, 10, 22, 34, 46];
const BRAS2 = [-26, -13, 0, 13, 26];
function bougie(t, cx, yc, h) {
  t.hl(cx - 2, cx + 2, yc, C.j4); t.hl(cx - 2, cx + 2, yc + 1, C.j1);
  for (let y = yc - h; y < yc; y++) { t.pt(cx - 1, y, C.w); t.pt(cx, y, C.y2); t.pt(cx + 1, y, C.y1); }
}
function lustre(t, lx) {
  for (let y = 0; y < 18; y++) { t.pt(lx, y, y % 3 === 2 ? C.j1 : C.j3); if (y % 3 === 1) t.pt(lx + 1, y, C.j1); }
  balayerEllipse(lx, 18, 5, 2, (y, a, b) => { for (let x = a; x <= b; x++) t.pt(x, y, x < lx ? C.j4 : C.j2); });
  // le petit rang, en couronne
  for (const bx of BRAS2) {
    const s = Math.sign(bx) || 0;
    for (let k = 0; k <= 10; k++) { const u = k / 10, x = Math.round(lx + s * 3 + (bx - s * 3) * u), y = Math.round(34 + Math.sin(u * Math.PI) * 3 - u * 6); t.pt(x, y, C.j3); t.pt(x, y + 1, C.j1); }
    bougie(t, lx + bx, 27, 6);
  }
  // le fût, en perles d'or empilées
  for (const [cy, r] of [[22, 3], [28, 4], [35, 5], [43, 7], [52, 9], [60, 6], [67, 4], [73, 3]]) {
    balayerEllipse(lx, cy, r, 3.2, (y, a, b) => { for (let x = a; x <= b; x++) t.pt(x, y, orBombe((x - lx) / (r + .6), (y - cy) / 3.8, x, y) || C.j1); });
  }
  // le grand rang : bras en S, une bougie au bout de chacun
  for (const bx of BRAS) {
    const s = Math.sign(bx);
    for (let k = 0; k <= 28; k++) {
      const u = k / 28, x = Math.round(lx + s * 7 + (bx - s * 7) * u), y = Math.round(55 + Math.sin(u * Math.PI) * 7 - u * 8);
      t.pt(x, y, C.j3); t.pt(x, y + 1, C.j1);
    }
    const cx = lx + bx;
    bougie(t, cx, 46, 8);
    // les pampilles qui pendent sous la coupelle
    for (let y = 50; y < 56 + (Math.abs(bx) > 30 ? 5 : 0); y++) t.pt(cx, y, y % 2 ? C.y2 : C.j3);
    t.pt(cx, 56 + (Math.abs(bx) > 30 ? 5 : 0), C.w);
  }
  // les guirlandes de perles entre les bras
  for (let i = 0; i + 1 < BRAS.length; i++) {
    const a = lx + BRAS[i], b = lx + BRAS[i + 1];
    if (a < lx && b > lx) continue;
    for (let x = a + 1; x < b; x++) { const u = (x - a) / (b - a); if (x % 2 === 0) t.pt(x, Math.round(49 + Math.sin(u * Math.PI) * 8), C.y2); }
  }
  // la couronne de cristaux sous le fût, et la grosse goutte
  for (let k = -4; k <= 4; k++) {
    const x = lx + k * 5, y1 = 72 - Math.abs(k);
    for (let y = 64; y < y1; y++) t.pt(x, y, y % 2 ? C.j4 : C.y2);
    t.pt(x, y1, C.w);
  }
  balayerEllipse(lx, 81, 3, 6, (y, a, b) => { for (let x = a; x <= b; x++) t.pt(x, y, x < lx ? C.w : y > 83 ? C.j4 : C.y2); });
}

// ---------------------------------------------------------------------------
// Le sol : parquet en point de Hongrie, ciré, chevrons pointés vers le
// bureau ; le chemin de tapis d'or.
// ---------------------------------------------------------------------------
function peindreSol(t) {
  const HR = 26, P = 46;
  for (let y = SOL; y < H; y++) {
    const prof = (y - SOL) / (H - SOL);
    for (let x = 0; x < W; x++) {
      if (y >= TAPIS.y0 && y < TAPIS.y1) continue;
      const rang = Math.floor((y - SOL) / HR), ly = (y - SOL) % HR;
      const pli = Math.abs(ly - HR / 2 + .5);
      const s = x + pli * 1.4 + rang * 11;
      const lame = Math.floor(s / P), fs = s - lame * P;
      const haut = ly < HR / 2;
      // joints : entre deux lames, et la ligne de pointe des chevrons
      if (fs < 1.5) { t.px[y * W + x] = C.b1; continue; }
      if (ly === 0) { t.px[y * W + x] = C.b2; continue; }
      const h = hacher(lame, rang * 2 + (haut ? 0 : 1), 61);
      let v = 1 + (h - .5) * .2 + (haut ? .04 : -.04);
      // le fil du bois, dans le sens de la lame
      v += (fbm(s * .12, (ly + h * 40) * .7, 2, 62) - .5) * .26;
      if (fs < 2.2) v += .14;
      if (ly === 1) v += .1;
      // la lumière : plus vive près du mur, reflets étirés des lustres et des portes
      let l = 1.08 - prof * .42;
      for (const lx of LUSTRES) if (Math.abs(x - lx) < 90) l += Math.exp(-(((x - lx) / 26) ** 2)) * .5 * lisse(370, SOL + 6, y);
      for (const px of PORTES) if (Math.abs(x - px - 40) < 80) l += Math.exp(-(((x - px - 40) / 22) ** 2)) * .16 * lisse(300, SOL, y);
      l += Math.exp(-(((x - NX) / 26) ** 2)) * .3 * lisse(330, SOL, y);
      const f = v * l;
      t.px[y * W + x] = BOIS.tramer(150 * f, 90 * f, 46 * f, x, y, 2.2);
    }
  }
  // l'ombre du soubassement sur le parquet
  for (let y = SOL; y < SOL + 6; y++) for (let x = 0; x < W; x++) t.teinte(x, y, PAL, C.k, .55 - (y - SOL) * .09);
  // le tapis d'or : bordure grenat à grecque, champ d'or à médaillons
  const { y0, y1 } = TAPIS;
  for (let y = y0 - 2; y < y1 + 3; y++) for (let x = 0; x < W; x++) {
    if (y < y0 || y >= y1) { if (y >= y1) t.teinte(x, y, PAL, C.k, .5 - (y - y1) * .15); continue; }
    const ly = y - y0, e = Math.min(ly, y1 - 1 - y);
    let c;
    if (e === 0) c = C.k;
    else if (e < 3) c = e === 1 ? C.o4 : C.o2;
    else if (e < 10) {
      // la grecque : un créneau de 8 px
      const g = (x + (y < (y0 + y1) / 2 ? 0 : 4)) % 8, ee = e - 3;
      c = (ee === 0 || ee === 6 || (g === 0 && ee < 5) || (g === 4 && ee > 1) || (ee === 4 && g < 4) || (ee === 2 && g > 4)) ? C.o3 : (ee + x) & 1 ? C.r1 : C.r2;
    } else if (e === 10) c = C.o4;
    else {
      // médaillons en ovale tous les 70 px, rinceaux entre eux
      const mx = ((x + 35) % 70) - 35, my = ly - (y1 - y0) / 2;
      const d = Math.hypot(mx / 22, my / 13);
      let v = 1;
      if (d < 1 && d > .82) v = 1.35;
      else if (d < .4) v = 1.25;
      else if (d < .82) v = .82;
      else if (Math.abs(my - Math.sin(mx * .25) * 5) < 1.2) v = 1.2;
      const n = (hacher(x, y, 63) - .5) * .18 + (fbm(x * .04, y * .1, 2, 64) - .5) * .2;
      let g = .95;
      for (const lx of LUSTRES) if (Math.abs(x - lx) < 200) g += Math.exp(-(((x - lx) / 60) ** 2)) * .2;
      const f = (v + n) * g;
      c = TAPISP.tramer(190 * f, 140 * f, 52 * f, x, y, 2.2);
    }
    t.px[y * W + x] = c;
  }
}

// ---------------------------------------------------------------------------
// Les nouvelles pièces du couloir long
// ---------------------------------------------------------------------------
// Un membre d'or : une gélule bombée (éclairée en haut à gauche) cernée de
// noir. Les parties se posent de l'arrière vers l'avant : chacune redessine
// son contour par-dessus la précédente, on lit donc les volumes.
function capsule(t, xa, ya, xb, yb, r, gain = 1, contour = true) {
  const x0 = Math.floor(Math.min(xa, xb) - r - 2), x1 = Math.ceil(Math.max(xa, xb) + r + 2);
  const y0 = Math.floor(Math.min(ya, yb) - r - 2), y1 = Math.ceil(Math.max(ya, yb) + r + 2);
  const dx = xb - xa, dy = yb - ya, L2 = dx * dx + dy * dy || 1;
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    let u = ((x - xa) * dx + (y - ya) * dy) / L2; u = u < 0 ? 0 : u > 1 ? 1 : u;
    const ex = x - (xa + u * dx), ey = y - (ya + u * dy), d = Math.hypot(ex, ey);
    if (d < r) t.pt(x, y, orBombe(ex / (r + .6), ey / (r + .6), x, y, gain) || C.j1);
    else if (contour && d < r + 1.3) t.pt(x, y, C.k);
  }
}
function figure(t, parts, gain = 1) { for (const p of parts) capsule(t, ...p, gain); }
// Une lueur douce (halo elliptique tramé) vers une couleur.
function lueur(t, cx, cy, rx, ry, cible, k, ymin = 0, ymax = H) {
  for (let y = Math.max(ymin, Math.floor(cy - ry)); y < Math.min(ymax, cy + ry); y++) for (let x = Math.max(0, Math.floor(cx - rx)); x < Math.min(W, cx + rx); x++) {
    const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2;
    if (d < 1) t.teinte(x, y, PAL, cible, k * (1 - Math.sqrt(d)) ** 1.5);
  }
}
// Le visage d'or de Neegy (tête, lunettes noires, sourire), d'après le buste
function teteNeegy(t, cx, cy, rx, ry) {
  balayerEllipse(cx, cy, rx + 1, ry + 1, (y, a, b) => t.hl(a, b, y, C.k));
  balayerEllipse(cx, cy, rx, ry, (y, a, b) => { for (let x = a; x <= b; x++) t.pt(x, y, orBombe((x - cx) / (rx + 1), (y - cy) / (ry + 1), x, y) || C.j1); });
  const gy = Math.round(cy - ry * .1), gw = Math.round(rx * .85);
  for (let x = cx - gw; x <= cx + gw; x++) { t.pt(x, gy, C.k); if (Math.abs(x - cx) > 1 && rx > 6) t.pt(x, gy + 1, C.k); }
  t.pt(cx - Math.round(gw * .6), gy, C.w);
  const sy = Math.round(cy + ry * .5);
  t.hl(cx - Math.round(rx * .3), cx + Math.round(rx * .3), sy, C.j0);
}

// L'ascenseur doré : deux battants brossés, un cadran d'étage, un bouton d'appel.
function ascenseur(t) {
  const { x0, x1, y0, y1 } = ASC, xm = (x0 + x1) >> 1;
  assombrir(t, x0 - 14, 58, x1 + 14, y1, .4);
  bloc(t, x0 - 8, 64, x1 + 8, y1, R_OR);
  bloc(t, x0 - 3, 69, x1 + 3, y1, [C.k, C.j1, C.j2, C.j3, C.j4]);
  // le tympan sombre, le cadran en demi-lune, l'inscription
  remplir(t, x0, 72, x1, y0 - 4, (x, y) => LAQUE.tramer(40 + fbm(x * .1, y * .1, 2, 83) * 16, 20, 28, x, y, 2));
  balayerDisque(xm, 92, 17, (y, a, b) => { if (y > 92) return; for (let x = a; x <= b; x++) t.pt(x, y, C.k); });
  balayerDisque(xm, 92, 15, (y, a, b) => { if (y > 92) return; for (let x = a; x <= b; x++) t.pt(x, y, Math.hypot(x - xm, y - 92) > 13 ? (x < xm ? C.j4 : C.j2) : C.a0); });
  for (let k = 0; k <= 6; k++) { const a = Math.PI + k / 6 * Math.PI; t.pt(Math.round(xm + Math.cos(a) * 11), Math.round(92 + Math.sin(a) * 11), k === 6 ? C.j5 : C.j3); }
  t.hl(xm - 16, xm + 16, 93, C.j1);
  texte(t, 'ASCENSEUR', xm, 98, 1, (x, y) => t.pt(x, y, C.j4));
  bloc(t, x0 - 3, y0 - 3, x1 + 3, y1, [C.k, C.j1, C.j2, C.j3, C.j4]);
  for (const [a, b] of [[x0, xm], [xm, x1]]) {
    remplir(t, a, y0, b, y1, (x, y) => {
      if (x === a || x === b - 1) return C.k;
      const u = (x - a) / (b - a);
      const brosse = (hacher(x, y >> 2, 81) - .5) * .1 + (fbm(x * .6, y * .015, 2, 82) - .5) * .2;
      const l = .5 + lum(x, y) * .3 + brosse - Math.abs(u - .35) * .3 + Math.exp(-(((u - .18) / .05) ** 2)) * .35;
      return OR.tramer(70 + l * 130, 46 + l * 100, 12 + l * 34, x, y, 2.2);
    });
    lettreN(t, a + 23, 146, 11, 13, C.j1);
    lettreN(t, a + 22, 145, 11, 13, C.j4);
    t.hl(a + 5, b - 6, 200, C.j1); t.hl(a + 5, b - 6, 201, C.j4);
  }
  t.vl(xm, y0, y1 - 1, C.k);
  // le bouton d'appel, sur sa plaque
  bloc(t, x1 + 12, 156, x1 + 24, 188, [C.k, C.j1, C.j2, C.j3, C.j4]);
  balayerDisque(x1 + 18, 172, 3, (y, a, b) => t.hl(a, b, y, C.k));
  balayerDisque(x1 + 18, 172, 2, (y, a, b) => t.hl(a, b, y, y < 172 ? C.w : C.y2));
  lueur(t, x1 + 18, 172, 10, 10, C.y2, .35);
}

// La vitrine à trophées : verre, cadre d'or, trois étagères.
function coupe(t, cx, yb, e = 1) {
  const R = v => Math.round(v);
  remplir(t, R(cx - 8 * e), R(yb - 4 * e), R(cx + 8 * e) + 1, yb, (x, y) => y === R(yb - 4 * e) ? C.j4 : orBombe((x - cx) / (9 * e), .2, x, y) || C.j1);
  for (let y = R(yb - 13 * e); y < R(yb - 4 * e); y++) for (let x = cx - 1; x <= cx + 1; x++) t.pt(x, y, x < cx ? C.j4 : x > cx ? C.j1 : C.j3);
  for (const s of [-1, 1]) for (let k = 0; k < 9; k++) { const a = k / 8 * Math.PI; t.pt(R(cx + s * (10 * e + Math.sin(a) * 4 * e)), R(yb - 27 * e + k * e), C.j2); }
  balayerEllipse(cx, R(yb - 22 * e), R(11 * e), R(10 * e), (y, a, b) => { if (y < yb - 28 * e) return; for (let x = a; x <= b; x++) t.pt(x, y, orBombe((x - cx) / (12 * e), (y - yb + 24 * e) / (11 * e), x, y) || C.j1); });
  t.hl(R(cx - 11 * e), R(cx + 11 * e), R(yb - 28 * e), C.j5);
  t.hl(R(cx - 11 * e), R(cx + 11 * e), R(yb - 27 * e), C.j1);
}
function disqueOr(t, cx, cy, r) {
  balayerDisque(cx, cy, r + 1, (y, a, b) => t.hl(a, b, y, C.k));
  balayerDisque(cx, cy, r, (y, a, b) => { for (let x = a; x <= b; x++) { const nx = (x - cx) / r, ny = (y - cy) / r, d = Math.hypot(nx, ny); t.pt(x, y, d > .74 && d < .86 ? C.j1 : orBombe(nx * .7, ny * .7, x, y) || C.j2); } });
}
function vitrine(t) {
  const { x0, x1, y0, y1 } = VITRINE, xm = (x0 + x1) >> 1;
  assombrir(t, x0 - 12, y0 - 8, x1 + 12, y1, .45);
  bloc(t, x0 - 6, y0 - 6, x1 + 6, y1, R_OR);
  remplir(t, x0, y0, x1, y1 - 12, (x, y) => {
    const l = .3 + Math.exp(-(((x - xm) / 50) ** 2)) * .35 * (1 - (y - y0) / 160);
    return PAPIER.tramer(110 * l, 36 * l, 56 * l, x, y, 2);
  });
  // les étagères de verre, et le socle
  const ET = [138, 186];
  for (const sy of ET) { t.hl(x0, x1 - 1, sy, C.y2); t.hl(x0, x1 - 1, sy + 1, C.j2); t.hl(x0, x1 - 1, sy + 2, C.k); }
  bloc(t, x0 - 6, y1 - 12, x1 + 6, y1, [C.k, C.j1, C.j2, C.j3, C.j4]);
  // étagère du haut : trois coupes
  coupe(t, x0 + 26, 137, .9); coupe(t, xm, 137, 1.15); coupe(t, x1 - 26, 137, .9);
  // étagère du milieu : disques d'or sur pupitres, une médaille
  for (const [cx, r] of [[x0 + 30, 13], [x1 - 30, 13]]) {
    t.hl(cx - 6, cx + 6, 185, C.j1); t.vl(cx, 172, 185, C.j1);
    disqueOr(t, cx, 166, r); lettreN(t, cx - 4, 161, 9, 10, C.j1);
  }
  for (let k = 0; k < 14; k++) { t.pt(xm - 7 + (k >> 1), 146 + k, C.r2); t.pt(xm + 7 - (k >> 1), 146 + k, C.r1); }
  disqueOr(t, xm, 166, 8); texte(t, '1', xm, 164, 1, (x, y) => t.pt(x, y, C.j0));
  // étagère du bas : la plaque « MEILLEUR BOSS »
  bloc(t, x0 + 14, 196, x1 - 14, 222, [C.k, C.j1, C.j2, C.j3, C.j5]);
  texte(t, 'MEILLEUR', xm, 201, 1, (x, y) => t.pt(x, y, C.j0));
  texte(t, 'BOSS 2026', xm, 211, 1, (x, y) => t.pt(x, y, C.j0));
  // le montant central, et les reflets en biais sur la vitre
  for (let y = y0; y < y1 - 12; y++) { t.pt(xm - 1, y, C.k); t.pt(xm, y, C.j3); t.pt(xm + 1, y, C.j1); }
  for (let y = y0; y < y1 - 12; y++) for (let x = x0; x < x1; x++) {
    const d = (x - x0) + (y - y0) * .6;
    if ((d % 70) < 7 || (d % 70 > 11 && d % 70 < 13)) t.teinte(x, y, PAL, C.w, .18);
  }
  lueur(t, xm, y0 + 10, 60, 30, C.y2, .25, y0, y1);
}

// L'aquarium : un bac sur un meuble laqué, l'eau bleue, le sable d'or, des
// algues, un petit coffre au trésor N. Les poissons nagent (voir image).
function aquarium(t) {
  const { x0, x1, y0, y1 } = AQUA;
  // la lueur bleue sur le papier peint, autour du bac
  lueur(t, (x0 + x1) / 2, (y0 + y1) / 2, 120, 90, C.u3, .5, 62, SOL);
  // le meuble
  bloc(t, x0 - 8, y1, x1 + 8, 240, [C.k, C.a1, C.a2, C.a3, C.a4]);
  t.hl(x0 - 8, x1 + 7, y1, C.j3); t.hl(x0 - 8, x1 + 7, y1 + 1, C.j1);
  for (const px of [x0 + 26, x1 - 26]) { balayerDisque(px, 220, 2, (y, a, b) => t.hl(a, b, y, C.j4)); }
  t.vl((x0 + x1) >> 1, y1 + 4, 238, C.k);
  // le couvercle d'or
  bloc(t, x0 - 4, y0 - 8, x1 + 4, y0, R_OR);
  // l'eau
  remplir(t, x0, y0, x1, y1, (x, y) => {
    if (x === x0 || x === x1 - 1) return C.k;
    const v = (y - y0) / (y1 - y0);
    const caust = fbm(x * .08, y * .08, 2, 84) > .62 && v < .6 ? 30 : 0;
    const l = 1.15 - v * .6 + Math.exp(-(((x - x0 - 30) / 20) ** 2)) * .1;
    return EAU.tramer((20 + caust * .6) * l, (90 + caust) * l, (140 + caust) * l, x, y, 2);
  });
  // le sable, les algues, le coffre
  remplir(t, x0 + 1, y1 - 12, x1 - 1, y1, (x, y) => {
    const haut = y1 - 12 + Math.round(Math.sin(x * .09) * 2 + 2);
    if (y < haut) return 0;
    return OR.tramer(110, 74, 26, x, y, 1.5 + hacher(x, y, 85));
  });
  for (const [ax, h] of [[x0 + 14, 40], [x0 + 22, 28], [x1 - 18, 46], [x1 - 28, 30], [x0 + 60, 22]]) {
    for (let k = 0; k < h; k++) { const x = Math.round(ax + Math.sin(k * .25 + ax) * 3); t.pt(x, y1 - 10 - k, k % 4 === 0 ? C.q0 : C.q1); t.pt(x + 1, y1 - 10 - k, C.q0); }
  }
  bloc(t, x0 + 74, y1 - 20, x0 + 94, y1 - 8, [C.k, C.b2, C.b3, C.b4, C.b5]);
  t.hl(x0 + 74, x0 + 93, y1 - 16, C.j3); t.pt(x0 + 84, y1 - 14, C.j5);
  // le verre : reflet vertical, cerclage d'or en bas
  for (let y = y0 + 2; y < y1 - 2; y++) { t.teinte(x0 + 4, y, PAL, C.w, .35); t.teinte(x0 + 5, y, PAL, C.w, .2); t.teinte(x1 - 6, y, PAL, C.u4, .2); }
  t.hl(x0, x1 - 1, y1 - 1, C.j2);
  // la plaque
  bloc(t, (x0 + x1) / 2 - 30, y1 + 10, (x0 + x1) / 2 + 30, y1 + 22, [C.k, C.j1, C.j2, C.j3, C.j5]);
  texte(t, 'NEEGY JR', (x0 + x1) / 2, y1 + 14, 1, (x, y) => t.pt(x, y, C.j0));
}

// Une alcôve : niche cintrée, cadre d'or, projecteur qui tombe du haut.
function alcove(t, cx) {
  const x0 = cx - 45, x1 = cx + 45, yA = 108, rA = 45;
  const dedans = (x, y) => x > x0 && x < x1 && y < SOL && (y >= yA || Math.hypot(x - cx, y - yA) < rA);
  assombrir(t, x0 - 10, yA - rA - 8, x1 + 10, SOL, .35);
  for (let y = yA - rA - 6; y < SOL; y++) for (let x = x0 - 6; x <= x1 + 6; x++) {
    if (dedans(x, y)) continue;
    const d = Math.min(Math.abs(x - x0), Math.abs(x - x1), y < yA ? Math.abs(Math.hypot(x - cx, y - yA) - rA) : 99);
    if (d > 6) continue;
    if ((y >= yA && (x < x0 - 6 || x > x1 + 6))) continue;
    if (y < yA && Math.hypot(x - cx, y - yA) > rA + 6) continue;
    const c = d < 1 ? C.k : d < 2 ? C.j4 : d < 4 ? C.j3 : d < 5 ? C.j1 : C.k;
    t.pt(x, y, c);
  }
  for (let y = yA - rA; y < SOL; y++) for (let x = x0 + 1; x < x1; x++) {
    if (!dedans(x, y)) continue;
    // le fond de la niche, très sombre, et le cône du projecteur
    const cone = Math.abs(x - cx) < 8 + (y - (yA - rA)) * .32 ? 1 : 0;
    const bord = Math.abs(x - cx) - (8 + (y - (yA - rA)) * .32);
    const lc = cone ? .9 - (y - yA + rA) / 400 : Math.max(0, .4 - bord / 20);
    const ombre = 1 - lisse(x1 - 16, x1, x) * .4 - lisse(x0 + 16, x0, x) * .4;
    const f = (.22 + lc * .55) * ombre;
    if (y >= SOL - 16) {
      // le sol de la niche, en marbre, avec la flaque du projecteur
      const dd = Math.hypot((x - cx) / 36, (y - SOL + 8) / 6);
      const fl = Math.max(0, 1 - dd);
      t.pt(x, y, LAQUE.tramer(50 + fl * 160, 26 + fl * 120, 34 + fl * 60, x, y, 2));
      continue;
    }
    t.pt(x, y, PAPIER.tramer(120 * f, 50 * f, 66 * f, x, y, 2.2));
  }
  t.hl(x0 + 1, x1 - 1, SOL - 17, C.j1);
  // le projecteur doré, en haut de la niche
  balayerEllipse(cx, yA - rA + 10, 8, 4, (y, a, b) => { for (let x = a; x <= b; x++) t.pt(x, y, orBombe((x - cx) / 9, (y - yA + rA - 10) / 5, x, y) || C.j1); });
  t.hl(cx - 5, cx + 5, yA - rA + 14, C.w); t.hl(cx - 4, cx + 4, yA - rA + 15, C.y2);
}

// Un banc de marbre noir veiné d'or, à pieds de lion dorés.
function banc(t) {
  const { x0, x1 } = BANC;
  for (let y = SOL; y < SOL + 8; y++) for (let x = x0 - 6; x < x1 + 6; x++) t.teinte(x, y, PAL, C.k, .45);
  for (const px of [x0 + 8, x1 - 8]) {
    capsule(t, px, 228, px, 244, 4);
    balayerEllipse(px + 2, 248, 6, 3, (y, a, b) => { for (let x = a; x <= b; x++) t.pt(x, y, orBombe((x - px - 2) / 7, (y - 248) / 4, x, y) || C.j1); });
  }
  remplir(t, x0, 214, x1, 228, (x, y) => {
    if (y === 214 || y === 227 || x === x0 || x === x1 - 1) return C.k;
    if (y === 215) return C.j4;
    if (y === 226) return C.j1;
    const n = fbm(x * .05, y * .2, 3, 86);
    if (Math.abs(n - .5) < .02) return C.j2;
    const l = .5 + lum(x, y) * .4 - (y - 214) / 40;
    return LAQUE.tramer(60 * l + n * 20, 30 * l + n * 10, 42 * l + n * 14, x, y, 2.4);
  });
}

// Le contrôle de sécurité : une plaque LASER, la borne émettrice sur le
// soubassement, et le rail à plots qui traverse le parquet.
function controleLaser(t) {
  const X = LASER_X;
  // la plaque à rayures de danger
  const px0 = X - 104, px1 = X - 28, py0 = 110, py1 = 148;
  assombrir(t, px0 - 4, py0 - 4, px1 + 4, py1 + 6, .4);
  remplir(t, px0, py0, px1, py1, (x, y) => {
    if (x === px0 || x === px1 - 1 || y === py0 || y === py1 - 1) return C.k;
    const e = Math.min(x - px0, px1 - 1 - x, y - py0, py1 - 1 - y);
    if (e < 6) return ((x + y) >> 2) & 1 ? C.k : C.j4;
    if (e === 6) return C.k;
    return C.g0;
  });
  texte(t, 'LASER', (px0 + px1) / 2, py0 + 12, 2, (x, y, i, j) => t.pt(x, y, j === 0 ? C.l3 : C.l2));
  lueur(t, (px0 + px1) / 2, py0 + 17, 30, 10, C.l2, .3, py0 + 8, py1 - 8);
  // la borne, posée sur le soubassement
  bloc(t, X - 12, 150, X + 13, SOL, [C.k, C.g1, C.g2, C.g3, C.g3]);
  remplir(t, X - 11, 146, X + 12, 151, (x, y) => y === 146 ? C.k : y === 147 ? C.j5 : C.j2);
  for (const ry of [158, 236]) for (const rx of [X - 8, X + 9]) { t.pt(rx, ry, C.g3); t.pt(rx + 1, ry + 1, C.k); }
  remplir(t, X - 3, 162, X + 4, 232, (x, y) => x === X - 3 || x === X + 3 ? C.k : C.l1);
  lueur(t, X, 197, 30, 50, C.l2, .3, 140, SOL);
  // le rail au sol, d'un bout à l'autre de la profondeur
  for (let y = SOL; y < H; y++) {
    const e = 5 + Math.round((y - SOL) / (H - SOL) * 3);
    for (let x = X - e - 6; x <= X + e + 6; x++) if (Math.abs(x - X) > e) t.teinte(x, y, PAL, C.l2, .12 * (1 - (Math.abs(x - X) - e) / 7));
    for (let x = X - e; x <= X + e; x++) {
      const d = Math.abs(x - X);
      t.pt(x, y, d === e ? C.k : d === e - 1 ? C.g3 : x < X ? C.g2 : C.g1);
    }
  }
  for (const sy of PLOTS) {
    balayerEllipse(X, sy, 5, 3, (y, a, b) => t.hl(a, b, y, C.k));
    balayerEllipse(X, sy, 4, 2, (y, a, b) => t.hl(a, b, y, C.l1));
  }
}
const PLOTS = [272, 318, 364, 414, 466, 518, 572];

// La statue géante de Neegy : sur un socle de marbre, bras levé, un disque
// d'or au bout des doigts, sous un projecteur.
function statue(t) {
  const cx = STATUE.cx;
  lueur(t, cx, 40, 110, 200, C.y2, .2, 62, SOL);
  // le socle
  remplir(t, cx - 52, 192, cx + 52, SOL, (x, y) => {
    if (x === cx - 52 || x === cx + 51 || y === 192) return C.k;
    if (y < 197) return y === 193 ? C.j5 : y === 194 ? C.j4 : C.j2;
    if (y >= SOL - 5) return y === SOL - 5 ? C.j4 : C.j1;
    const n = fbm(x * .04, y * .1, 3, 87);
    if (Math.abs(n - .5) < .015) return C.j2;
    const l = .4 + lum(x, y) * .4 - (x - cx) / 300;
    return LAQUE.tramer(56 * l + n * 22, 28 * l + n * 12, 40 * l + n * 14, x, y, 2.4);
  });
  bloc(t, cx - 30, 208, cx + 30, 228, [C.k, C.j1, C.j2, C.j3, C.j5]);
  texte(t, 'NEEGY 1ER', cx, 212, 1, (x, y) => t.pt(x, y, C.j0));
  texte(t, 'LE MAGNIFIQUE', cx, 220, 1, (x, y) => t.pt(x, y, C.j1));
  // le personnage, de l'arrière vers l'avant
  figure(t, [
    [cx - 22, 96, cx - 30, 140, 6],            // le bras gauche, le long du corps
    [cx - 9, 140, cx - 12, 186, 7],            // jambe gauche
    [cx + 9, 140, cx + 13, 186, 7],            // jambe droite
    [cx, 100, cx, 136, 22, 1.05],              // le buste (le costume)
    [cx, 76, cx, 88, 5],                       // le cou
    [cx + 20, 96, cx + 36, 66, 6],             // le bras droit…
    [cx + 36, 66, cx + 44, 40, 5],             // …levé
  ]);
  // les chaussures
  for (const sx of [cx - 13, cx + 15]) {
    balayerEllipse(sx, 188, 10, 4, (y, a, b) => { t.hl(a - 1, b + 1, y, C.k); });
    balayerEllipse(sx, 188, 9, 3, (y, a, b) => { for (let x = a; x <= b; x++) t.pt(x, y, orBombe((x - sx) / 10, (y - 188) / 4, x, y) || C.j1); });
  }
  // les revers et la cravate
  for (let k = 0; k < 24; k++) { t.pt(cx - 2 - Math.round(k * .4), 92 + k, C.j1); t.pt(cx + 2 + Math.round(k * .4), 92 + k, C.j1); }
  for (let y = 94; y < 122; y++) { t.pt(cx, y, C.j0); t.pt(cx - 1, y, y < 98 ? C.j0 : C.j2); t.pt(cx + 1, y, y < 98 ? C.j0 : C.j1); }
  for (const by of [124, 132]) t.pt(cx + 3, by, C.j5);
  teteNeegy(t, cx, 62, 13, 15);
  // le disque d'or, tenu à plat au bout des doigts
  balayerEllipse(cx + 47, 34, 17, 6, (y, a, b) => t.hl(a, b, y, C.k));
  balayerEllipse(cx + 47, 34, 16, 5, (y, a, b) => { for (let x = a; x <= b; x++) t.pt(x, y, orBombe((x - cx - 47) / 17, (y - 34) / 7, x, y, 1.2) || C.j2); });
  t.hl(cx + 36, cx + 54, 32, C.j5);
  capsule(t, cx + 44, 42, cx + 46, 36, 4);
}

// Les piédestaux : une colonne de marbre noir, un buste d'or dessus.
// (Posés au sol, ils servent d'abri.)
function piedestal(t, cx) {
  lueur(t, cx + 6, 328, 40, 9, C.k, .7, SOL);
  remplir(t, cx - 18, 314, cx + 19, 328, (x, y) => {
    if (x === cx - 18 || x === cx + 18 || y === 314 || y === 327) return C.k;
    if (y === 315) return C.j4;
    const l = .55 - (x - cx) / 60;
    return LAQUE.tramer(70 * l, 36 * l, 50 * l, x, y, 2.4);
  });
  remplir(t, cx - 12, 272, cx + 13, 314, (x, y) => {
    if (x === cx - 12 || x === cx + 12) return C.k;
    const u = (x - cx) / 12, n = fbm(x * .1, y * .08, 2, 88);
    if (Math.abs(n - .5) < .02) return C.j2;
    if ((x - cx + 12) % 6 === 0) return C.a0;
    const l = cyl(u);
    return LAQUE.tramer(90 * l + n * 20, 46 * l + n * 10, 62 * l + n * 12, x, y, 2.2);
  });
  remplir(t, cx - 17, 264, cx + 18, 273, (x, y) => (x === cx - 17 || x === cx + 17 || y === 264 || y === 272) ? C.k : y === 265 ? C.j5 : orBombe((x - cx) / 19, .1, x, y) || C.j1);
  balayerEllipse(cx, 258, 16, 9, (y, a, b) => { if (y > 263) return; t.hl(a - 1, b + 1, y, C.k); });
  balayerEllipse(cx, 258, 15, 8, (y, a, b) => { if (y > 263) return; for (let x = a; x <= b; x++) t.pt(x, y, orBombe((x - cx) / 16, (y - 256) / 10, x, y) || C.j1); });
  capsule(t, cx, 244, cx, 250, 4);
  teteNeegy(t, cx, 236, 8, 10);
}
const cyl = u => .5 + Math.sqrt(Math.max(0, 1 - u * u)) * .5 - u * .35;

// Les flaques de lumière au sol : les alcôves, l'aquarium, la statue.
function lumieresSol(t) {
  for (const cx of ALCOVES) lueur(t, cx, SOL + 22, 70, 26, C.y2, .4, SOL);
  lueur(t, (AQUA.x0 + AQUA.x1) / 2, SOL + 10, 90, 16, C.u2, .18, SOL);
  lueur(t, STATUE.cx, SOL + 16, 90, 22, C.y1, .3, SOL);
}

// Les deux grands tableaux : Neegy à cheval, Neegy au frisbee.
function tableauCheval(t, x, y0, l, h) {
  const cx = x + l / 2 + 2, b = y0 + h - 4;
  // l'horizon, un sol d'or terni
  for (let xx = x + 1; xx < x + l - 1; xx++) for (let y = b - 6; y < y0 + h - 1; y++) t.pt(xx, y, (xx + y) & 1 ? C.j0 : C.j1);
  figure(t, [
    [cx - 24, 38 + y0, cx - 32, 50 + y0, 2],        // la queue
    [cx - 16, 44 + y0, cx - 20, b - 4, 3],          // pattes arrière
    [cx - 10, 46 + y0, cx - 8, b - 4, 3],
    [cx - 18, 42 + y0, cx + 8, 34 + y0, 9],         // le corps, cabré
    [cx + 8, 34 + y0, cx + 20, 24 + y0, 3],         // pattes avant levées
    [cx + 4, 38 + y0, cx + 18, 40 + y0, 3],
    [cx + 6, 30 + y0, cx + 14, 16 + y0, 5],         // l'encolure
    [cx + 14, 14 + y0, cx + 24, 18 + y0, 4],        // la tête
    [cx - 6, 30 + y0, cx - 4, 18 + y0, 5],          // le cavalier
    [cx - 2, 22 + y0, cx + 12, 10 + y0, 2],         // le bras tendu
  ]);
  teteNeegy(t, cx - 5, 10 + y0, 5, 6);
  t.pt(cx + 22, 16 + y0, C.k);
}
function tableauFrisbee(t, x, y0, l, h) {
  const cx = x + 34;
  for (let xx = x + 1; xx < x + l - 1; xx++) for (let y = y0 + h - 8; y < y0 + h - 1; y++) t.pt(xx, y, (xx + y) & 1 ? C.n0 : C.j0);
  figure(t, [
    [cx - 2, 40 + y0, cx - 14, 62 + y0, 3],          // jambe arrière
    [cx + 2, 40 + y0, cx + 12, 62 + y0, 3],          // jambe avant
    [cx - 8, 22 + y0, cx - 18, 34 + y0, 2],          // bras arrière
    [cx, 22 + y0, cx, 40 + y0, 7],                   // le buste
    [cx + 4, 24 + y0, cx + 22, 22 + y0, 2],          // le bras qui lance
  ]);
  teteNeegy(t, cx + 1, 12 + y0, 6, 7);
  // le disque, ses traînées de vitesse, un éclat
  for (let k = 0; k < 18; k++) { if (k % 3 === 2) continue; t.pt(cx + 22 + k, 22 + y0 - Math.round(k * .25), C.j3); t.pt(cx + 22 + k, 27 + y0 - Math.round(k * .25), C.j2); }
  balayerEllipse(cx + 44, 15 + y0, 8, 3, (y, a, b) => t.hl(a - 1, b + 1, y, C.k));
  balayerEllipse(cx + 44, 15 + y0, 7, 2, (y, a, b) => { for (let xx = a; xx <= b; xx++) t.pt(xx, y, y < 15 + y0 ? C.j5 : C.j3); });
  for (const [dx, dy] of [[0, -6], [0, -7], [-1, -6], [1, -6], [0, -5]]) t.pt(cx + 48 + dx, 13 + y0 + dy, C.w);
}

// ---------------------------------------------------------------------------
let FOND = null;
function peindreFond() {
  const t = new Toile(W, H);
  peindreMur(t);
  peindreSol(t);
  for (const x of PORTES) porte(t, x);
  for (const [x, s] of TABLEAUX) tableau(t, x, s);
  for (const [x, s] of GRANDS_TABLEAUX) tableau(t, x, s, 90);
  ascenseur(t);
  vitrine(t);
  aquarium(t);
  for (const cx of ALCOVES) alcove(t, cx);
  banc(t);
  controleLaser(t);
  statue(t);
  lumieresSol(t);
  for (const cx of PIEDESTAUX) piedestal(t, cx);
  porteBureau(t);
  enseigne(t);
  for (const lx of LUSTRES) lustre(t, lx);
  FOND = t;
}

// ---------------------------------------------------------------------------
// Ce qui bouge
// ---------------------------------------------------------------------------
// Une paillette : un point d'or qui tourne sur lui-même (elle montre sa
// tranche, puis sa face, et lance un éclat en croix quand elle accroche la
// lumière).
function paillettes(t, temps) {
  for (let i = 0; i < 115; i++) {
    const v = 6 + hacher(i, 1, 71) * 10;
    const per = 560;
    const y = 20 + ((hacher(i, 2, 71) * per + temps * v) % per);
    const x = Math.round((hacher(i, 3, 71) * W + Math.sin(temps * .4 + i) * 22 + temps * 4) % W);
    const yy = Math.round(y);
    const face = Math.sin(temps * (2 + hacher(i, 4, 71) * 3) + i * 1.7);
    const lumi = .4 + lum(x, Math.min(yy, 200)) * .7;
    if (face > .92 && lumi > .7) {
      t.pt(x, yy, C.w);
      for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) t.pt(x + dx, yy + dy, C.j4);
      for (const [dx, dy] of [[-2, 0], [2, 0], [0, -2], [0, 2]]) t.teinte(x + dx, yy + dy, PAL, C.j4, .5);
    } else if (face > .2) t.pt(x, yy, lumi > .8 ? C.j4 : C.j3);
    else if (face > -.5) t.pt(x, yy, C.j2);
  }
}
function scintillement(t, temps) {
  for (const lx of LUSTRES) {
    for (const bx of BRAS) {
      const cx = lx + bx;
      // la flamme vacille
      const v = Math.sin(temps * 11 + cx) + Math.sin(temps * 27 + cx * .7);
      t.pt(cx, 37, v > 0 ? C.y2 : C.y1); t.pt(cx, 36, v > .8 ? C.w : C.y1);
      if (v > 1.4) t.pt(cx + (v > 1.7 ? 1 : -1), 35, C.y2);
      // une pampille accroche la lumière
      const n = Math.floor(temps * 6 + hacher(cx, 1, 72) * 10);
      if (hacher(cx, n, 73) < .22) {
        const y = 50 + Math.floor(hacher(cx, n, 74) * 6);
        t.pt(cx, y, C.w);
        t.teinte(cx - 1, y, PAL, C.y2, .7); t.teinte(cx + 1, y, PAL, C.y2, .7);
        t.teinte(cx, y - 1, PAL, C.y2, .5); t.teinte(cx, y + 1, PAL, C.y2, .5);
      }
    }
    for (const bx of BRAS2) { const v = Math.sin(temps * 13 + bx); t.pt(lx + bx, 21, v > .3 ? C.w : C.y2); }
    // l'éclat de la grosse goutte
    const n = Math.floor(temps * 2.5 + lx);
    if (hacher(lx, n, 75) < .35) {
      t.pt(lx - 1, 79, C.w);
      for (let k = 2; k < 7; k++) { const a = 1 - k * .14; t.teinte(lx - 1 - k, 79, PAL, C.y2, a); t.teinte(lx - 1 + k, 79, PAL, C.y2, a); t.teinte(lx - 1, 79 - k, PAL, C.y2, a); t.teinte(lx - 1, 79 + k, PAL, C.y2, a); }
    }
  }
}

// Les poissons d'or et les bulles de l'aquarium
const POISSON = ['.kk..', 'kjjk.k', 'kjjjkk', 'kjjk.k', '.kk..'];
function aquariumVivant(t, temps) {
  const { x0, x1, y0, y1 } = AQUA;
  for (let i = 0; i < 4; i++) {
    const per = 7 + i * 2.3, ph = (temps / per + i * .37) % 1;
    const aller = ph < .5, u = aller ? ph * 2 : 2 - ph * 2;
    const s = aller ? 1 : -1;
    const fx = Math.round(x0 + 10 + u * (x1 - x0 - 26)), fy = Math.round(y0 + 14 + i * 13 + Math.sin(temps * 1.3 + i) * 3);
    POISSON.forEach((ligne, j) => { for (let k = 0; k < ligne.length; k++) {
      const c = ligne[k]; if (c === '.') continue;
      const xx = s > 0 ? fx + 5 - k : fx + k;
      t.pt(xx, fy + j, c === 'k' ? C.j1 : (k === 1 && j === 1 ? C.k : j === 1 ? C.j5 : C.j3));
    } });
  }
  for (let i = 0; i < 7; i++) {
    const per = 2.2 + hacher(i, 1, 91) * 1.5, u = ((temps / per) + hacher(i, 2, 91)) % 1;
    const bx = Math.round(x0 + 20 + hacher(i, 3, 91) * (x1 - x0 - 40) + Math.sin(temps * 3 + i) * 1.5), by = Math.round(y1 - 14 - u * (y1 - y0 - 18));
    t.pt(bx, by, C.u4); if (i % 3 === 0) { t.pt(bx + 1, by, C.u3); t.pt(bx, by - 1, C.w); }
  }
}
// Les diodes du contrôle laser, le cadran de l'ascenseur
function machinesVivantes(t, temps) {
  const X = LASER_X, k = .5 + .5 * Math.sin(temps * 5);
  for (let y = 163; y < 232; y++) { const v = Math.sin(y * .4 - temps * 9); t.pt(X - 1, y, v > .4 ? C.l3 : C.l2); t.pt(X, y, k > .5 ? C.l3 : C.l2); t.pt(X + 1, y, v > .4 ? C.l2 : C.l1); }
  const n = Math.floor(temps * 6) % PLOTS.length;
  PLOTS.forEach((sy, i) => { const on = i === n || i === (n + 3) % PLOTS.length; t.hl(X - 2, X + 2, sy, on ? C.l3 : C.l2); if (on) { t.teinte(X - 4, sy, PAL, C.l2, .6); t.teinte(X + 4, sy, PAL, C.l2, .6); } });
  const xm = (ASC.x0 + ASC.x1) >> 1, a = Math.PI * (1.1 + .75 * (.5 + .5 * Math.sin(temps * .35)));
  for (let r = 0; r < 11; r++) t.pt(Math.round(xm + Math.cos(a) * r), Math.round(92 + Math.sin(a) * r), C.l2);
  t.pt(xm, 92, C.j5);
}

export function creer() {
  if (!FOND) peindreFond();
  const t = new Toile(W, H);
  function image(temps) {
    t.copier(FOND);
    // l'enseigne respire, et faiblit un instant de loin en loin
    const k = Math.sin(temps * 2.1) + Math.sin(temps * 15.3) > 1.8 ? .3 : .75 + Math.sin(temps * 1.4) * .25;
    enseigne(t, k);
    scintillement(t, temps);
    aquariumVivant(t, temps);
    machinesVivantes(t, temps);
    paillettes(t, temps);
    return t;
  }
  return { image };
}
