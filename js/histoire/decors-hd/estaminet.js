// ---------------------------------------------------------------------------
// ESTAMINET « AU BILOUTE ÉTERNEL » — repaire du Gardien de la BIÈRE.
// Chapitre 2, salle 3. Pixel art HD, même moteur que les terrains du versus.
// Salle large (1200 px) : la caméra suit le héros.
//
// LE PLAN, de gauche à droite :
//   x    0– 60  pilier : horloge, patère, écharpe ;
//   x   60–172  la porte « VERS L'STADE » (SORTIE), la rue sous la drache ;
//   x  186–350  le coin des jeux : photos des Gardiens, fléchettes, billard ;
//   x  356–806  le comptoir, l'arrière-bar, l'ardoise, la chope sacrée ;
//   x  818–958  le vitrail et les tonneaux ;
//   x  960–1200 L'ARRIÈRE-SALLE : le jeu de javelot (cible ronde du Nord sur
//               panneau de planches, javelots plantés, ardoise des points),
//               une chaise de bistrot avec un accordéon dessus, la porte
//               basse de la cave « PRIVÉ — CAVE À BIÈRE » entrouverte (un rai
//               de lumière en sort et s'allonge sur le carrelage), la
//               pyramide de fûts couchés (OBSTACLE, elle mord sur le sol).
//
// LA LUMIÈRE, déclarée d'abord : cinq suspensions de laiton à ampoule nue,
// très chaudes (ambre), pendent du plafond ; elles font des flaques de
// lumière sur les murs de brique et sur le carrelage. Une lumière froide,
// bleue, entre par le vitrail et la porte ouverte (dehors : la Grande Drache,
// la nuit). La cinquième lampe éclaire l'arrière-salle ; la cave, en bas,
// a sa propre ampoule jaune qu'on ne voit que par la porte entrouverte.
// Tout ce qui est loin des lampes tombe dans un brun presque noir.
//
// LES MATIÈRES : brique rouge sombre jointée, lambris et comptoir en chêne
// sombre verni, laiton et cuivre des pompes, ardoise et craie, carreaux de
// ciment en damier (ocre / sang-de-bœuf) usés, verre au plomb du vitrail,
// grès des cruchons de genièvre, feutre vert du billard Nicolas ; dans
// l'arrière-salle : planches de sapin, cible de javelot en terre peinte,
// plumes, celluloïd rouge nacré et soufflet de l'accordéon, cannage de la
// chaise, voussoirs de brique, ferrures de la porte, fonds de fûts cerclés.
//
// CE QUI BOUGE : la mousse qui déborde d'une pompe et coule sur le comptoir,
// les lampes qui vacillent, la fumée de la pipe, la pluie sur les vitres et
// dans la rue, le balancier de l'horloge, l'aura de la chope sacrée ; le rai
// de la cave qui frémit, et l'ombre de quelqu'un qui passe en bas, de temps
// en temps.
// ---------------------------------------------------------------------------
import { Toile, Palette, fbm, bruit, hacher, lisse, balayerDisque, balayerEllipse, balayerPoly, glyphes3x5 } from '../../render/pixelart.js';

export const LARGEUR = 1200;
const W = LARGEUR, H = 600;
const SOL = 288;                         // pied du mur = début du carrelage
// Zone des PIEDS, sortie (coordonnées CENTRE de perso), obstacles (PIEDS).
export const BORNES = [40, 298, 1160, 588];
export const SORTIE = [60, 236, 170, 262];
export const OBSTACLES = [[1106, 298, 1200, 320]];      // la pyramide de fûts
// Repères : la porte de la cave (centre de perso devant elle) et la cible.
export const PORTE_CAVE = [1066, 252, 1106, 270];
export const CIBLE_JAVELOT = [1000, 134];

const PAL = new Palette({
  // Noirs chauds
  n0: '#0a0606', n1: '#140c0a', n2: '#1e1410',
  // Brique rouge sombre et mortier
  r0: '#260c0a', r1: '#3a140f', r2: '#531d15', r3: '#6c281b', r4: '#873623', r5: '#a2492e', r6: '#bf6640',
  j0: '#1c1210', j1: '#2e2520', j2: '#463a32', j3: '#5e5146',
  // Chêne sombre verni
  b0: '#120905', b1: '#1f1209', b2: '#301c0e', b3: '#462913', b4: '#5f391a', b5: '#7b4c22', b6: '#9a6430', b7: '#bd8445',
  // Laiton, cuivre
  c0: '#3a1d08', c1: '#6a3a10', c2: '#9e5e1a', c3: '#cf8a2c', c4: '#f0b54e', c5: '#ffe09a',
  // Bière ambrée, mousse
  a0: '#5a2604', a1: '#8c4006', a2: '#c46a0e', a3: '#e8961e', a4: '#ffc44a',
  m0: '#9e8e74', m1: '#cbbd9e', m2: '#ece2c8', m3: '#fffaee',
  // Lumière des ampoules
  l1: '#ffd27a', l2: '#fff2c8',
  // Carreaux de ciment : ocre clair et sang-de-bœuf
  k0: '#2a2018', k1: '#3e3022', k2: '#56442e', k3: '#70593a', k4: '#8c7148', k5: '#a88a5a', k6: '#c4a670', k7: '#dcc28c',
  t0: '#220a08', t1: '#36120d', t2: '#4c1a12', t3: '#64251a', t4: '#7e3424',
  // Nuit dehors, verre
  v0: '#080c16', v1: '#0e1626', v2: '#162238', v3: '#22344e', v4: '#3a5470', v5: '#6a88a6', v6: '#a8c0d4',
  // Vitrail : jaune, vert, rouge
  g1: '#1c4a2a', g2: '#2e7a3e', g3: '#5aa858', y1: '#8a6410', y2: '#c89a26', y3: '#f0cc5a', o1: '#7a1616', o2: '#b8302a', o3: '#e05a40',
  // Ardoise et craie
  d0: '#101412', d1: '#1a201e', d2: '#28302c', w1: '#a4a8a0', w2: '#dcdcd2', w3: '#ffffff',
  // Feutre du billard, verre des bouteilles
  f0: '#08200f', f1: '#103218', f2: '#1a4a24', f3: '#2a6a34', e0: '#0a1e10', e1: '#163a1c', e2: '#2a5e2c',
  // Sépia des photos
  s0: '#2e2216', s1: '#4c3b26', s2: '#6e5a3c', s3: '#957d56', s4: '#bda57a', s5: '#dcc89e',
  // Couleurs des Gardiens (photos, écharpe)
  q1: '#c81e2a', q2: '#e8841e', q3: '#8ac83a', q4: '#ff6ab4', q5: '#f4e4b4',
  z0: '#2a2a30', z1: '#4a4a52'
});
const C = PAL.c;
const BRIQUE = PAL.sous(['r0', 'r1', 'r2', 'r3', 'r4', 'r5', 'r6', 'n1', 'c3']);
const MORTIER = PAL.sous(['j0', 'j1', 'j2', 'j3', 'n1', 'n2']);
const BOIS = PAL.sous(['n0', 'b0', 'b1', 'b2', 'b3', 'b4', 'b5', 'b6', 'b7']);
const LAITON = PAL.sous(['c0', 'c1', 'c2', 'c3', 'c4', 'c5', 'n1']);
const CLAIR = PAL.sous(['k0', 'k1', 'k2', 'k3', 'k4', 'k5', 'k6', 'k7']);
const SANG = PAL.sous(['n1', 't0', 't1', 't2', 't3', 't4', 'r3']);
const NUIT = PAL.sous(['v0', 'v1', 'v2', 'v3', 'v4', 'v5']);
const SEPIA = PAL.sous(['s0', 's1', 's2', 's3', 's4', 's5']);
const ARDOISE = PAL.sous(['d0', 'd1', 'd2']);

// ---------------------------------------------------------------------------
// La lumière
// ---------------------------------------------------------------------------
const LAMPES = [{ x: 266, y: 124 }, { x: 452, y: 86 }, { x: 640, y: 86 }, { x: 812, y: 92 }, { x: 1050, y: 96, s: 100 }];
const VITRAIL = { x0: 836, x1: 944, y0: 46, y1: 206 };
const PORTE = { x0: 60, x1: 172, y0: 128, y1: SOL };
// Éclairage d'un point du mur (0 = noir, ~1,6 = plein feu sous une lampe).
function lumMur(x, y) {
  let l = .26;
  for (const L of LAMPES) {
    const dx = x - L.x, dy = (y - L.y) * (y > L.y ? .75 : 1.6);
    const s = L.s || 115;
    l += 1.05 * Math.exp(-(dx * dx + dy * dy) / (2 * s * s));
  }
  // Froid du vitrail et de la porte
  return l;
}
function froidMur(x, y) {
  const a = Math.exp(-((x - 890) ** 2) / (2 * 70 * 70) - ((y - 140) ** 2) / (2 * 120 * 120));
  const b = Math.exp(-((x - 116) ** 2) / (2 * 60 * 60) - ((y - 230) ** 2) / (2 * 90 * 90));
  return .35 * a + .3 * b;
}
// La couleur d'une matière (r, g, b) sous cette lumière : chaud des ampoules,
// bleu de la nuit.
function eclairer(r, g, b, l, f = 0) {
  return [r * l * 1.02 + f * 22, g * l * .9 + f * 34, b * l * .72 + f * 62];
}
function lumSol(x, y) {
  let l = .34 - (y - SOL) / 800;
  for (const L of LAMPES) {
    const dx = (x - L.x) / 150, dy = (y - SOL - 70) / 95;
    l += .62 * Math.exp(-(dx * dx + dy * dy) / 2);
    // reflet vertical de l'ampoule dans le carrelage ciré
    const rx = (x - L.x) / 9, ry = (y - SOL - 30) / 60;
    l += .32 * Math.exp(-(rx * rx + ry * ry) / 2);
  }
  // bords de l'image plus sombres (à droite, l'arrière-salle prolonge)
  const v = x < 480 ? (480 - x) / 480 : (x - 480) / 720;
  l -= v * v * .25;
  return l;
}

// ---------------------------------------------------------------------------
// Petits outils
// ---------------------------------------------------------------------------
function zone(t, x0, y0, x1, y1, f) {
  x0 = Math.max(0, x0 | 0); y0 = Math.max(0, y0 | 0); x1 = Math.min(W - 1, x1 | 0); y1 = Math.min(H - 1, y1 | 0);
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const c = f(x, y, t.px[y * W + x]);
    if (c) t.px[y * W + x] = c;
  }
}
function cadre(t, x0, y0, x1, y1, c) { t.hl(x0, x1, y0, c); t.hl(x0, x1, y1, c); t.vl(x0, y0, y1, c); t.vl(x1, y0, y1, c); }
function texte(t, s, x, y, e, c, ombre) {
  if (ombre) glyphes3x5(s, (gx, gy) => { for (let j = 0; j < e; j++) for (let i = 0; i < e; i++) t.pt(x + gx * e + i + 1, y + gy * e + j + 1, ombre); });
  glyphes3x5(s, (gx, gy) => { for (let j = 0; j < e; j++) for (let i = 0; i < e; i++) t.pt(x + gx * e + i, y + gy * e + j, typeof c === 'function' ? c(gx, gy, i, j) : c); });
}
const largeur = (s, e = 1) => glyphes3x5(s, () => {}) * e;
// Bois : un ton de base, un fil, éclairé.
function bois(x, y, base, l, fil = 1, graine = 3) {
  const g = (fbm(x * .05, y * .6, 3, graine) - .5) * 70 * fil + (bruit(x * .6, y * .08, graine + 1) - .5) * 18;
  const v = base + g;
  const [r, gg, b] = eclairer(v * 1.0, v * .62, v * .34, l, froidMur(x, y) * .5);
  return BOIS.tramer(r, gg, b, x, y, 2.2);
}

// ---------------------------------------------------------------------------
// Le mur de brique, le plafond
// ---------------------------------------------------------------------------
function mur(t) {
  for (let y = 0; y < SOL; y++) for (let x = 0; x < W; x++) {
    const rang = Math.floor(y / 9), py = y % 9;
    const dec = (rang & 1) * 13;
    const bx = Math.floor((x + dec) / 26), px = (x + dec) % 26;
    const l = lumMur(x, y), f = froidMur(x, y);
    const salete = fbm(x * .02, y * .03, 3, 7);
    let c;
    if (py === 8 || px === 25) {
      const v = 70 - salete * 30;
      const [r, g, b] = eclairer(v, v * .85, v * .72, l, f);
      c = MORTIER.tramer(r, g, b, x, y, 2);
    } else {
      const h = hacher(bx, rang, 11);
      let v = 112 + (h - .5) * 40 - salete * 46;
      // relief : arête claire en haut, ombre en bas et à droite
      if (py === 0) v += 18; else if (py === 7 || px === 24) v -= 20;
      // brique écornée, suie
      v += (bruit(x * .35, y * .35, 13) - .5) * 26;
      const brule = hacher(bx, rang, 12) < .08 ? .55 : 1;
      const [r, g, b] = eclairer(v * brule * 1.0, v * brule * .38, v * brule * .27, l, f);
      c = BRIQUE.tramer(r, g, b, x, y, 2.4);
    }
    t.px[y * W + x] = c;
  }
  // salpêtre et coulures d'humidité près du sol
  for (let x = 0; x < W; x++) for (let y = SOL - 60; y < SOL; y++) {
    const n = fbm(x * .05, y * .02, 3, 15);
    if (n > .62 - (y - SOL + 60) / 260) t.teinte(x, y, PAL, C.j3, .25);
  }
}
function plafond(t) {
  // Planches du plafond, vues d'en dessous, puis la grosse poutre.
  zone(t, 0, 0, W - 1, 21, (x, y) => {
    const planche = Math.floor(x / 34);
    const l = lumMur(x, 40) * .55;
    if (x % 34 === 0) return C.n0;
    return bois(x, y * 6 + planche * 31, 52 + hacher(planche, 0, 4) * 16, l, .7, 5);
  });
  // solives qui dépassent
  for (let x = 20; x < W; x += 120) zone(t, x, 0, x + 13, 25, (xx, yy) => {
    const l = lumMur(xx, 40) * .7;
    if (xx === x || yy === 25) return C.n0;
    if (yy >= 19) return bois(xx, yy, 90, l * 1.2, .4, 6);
    return bois(xx, yy * 3, 64, l, .8, 6);
  });
  zone(t, 0, 26, W - 1, 37, (x, y) => {
    const l = lumMur(x, 50) * .9;
    if (y === 26) return bois(x, y, 120, l, .3);
    if (y === 37) return C.n0;
    if (y === 36) return C.b1;
    return bois(x, y * 4, 78, l, 1, 8);
  });
  // ombre portée de la poutre sur la brique
  for (let x = 0; x < W; x++) for (let y = 38; y < 44; y++) t.teinte(x, y, PAL, C.n0, (44 - y) / 8);
}
// Festons de houblon séché accrochés à la poutre.
function houblon(t) {
  // un cône de houblon séché : 3×5, écailles vert pâle à paille, pointe sombre
  const cone = (x, y, s) => {
    const h = hacher(x, y, s);
    const [a, b, c] = h < .45 ? [C.g3, C.y2, C.g2] : h < .8 ? [C.y3, C.y2, C.y1] : [C.g2, C.g3, C.g1];
    t.pt(x + 1, y, b);
    t.pt(x, y + 1, a); t.pt(x + 1, y + 1, b); t.pt(x + 2, y + 1, c);
    t.pt(x, y + 2, b); t.pt(x + 1, y + 2, a); t.pt(x + 2, y + 2, c);
    t.pt(x, y + 3, c); t.pt(x + 1, y + 3, b); t.pt(x + 2, y + 3, C.g1);
    t.pt(x + 1, y + 4, C.g1);
  };
  const feuille = (x, y) => { t.pt(x, y, C.g1); t.pt(x + 1, y, C.e1); t.pt(x - 1, y + 1, C.g1); t.pt(x, y + 1, C.g2); t.pt(x + 1, y + 1, C.e1); t.pt(x, y + 2, C.e0); };
  const festons = [[0, 150], [150, 330], [330, 520], [520, 720], [720, 960], [960, 1200]];
  for (const [a, b] of festons) {
    const sag = 16 + (b - a) / 30;
    const yAt = x => { const k = (x - a) / (b - a); return Math.round(38 + sag * 4 * k * (1 - k)); };
    // la tige tressée
    for (let x = a; x <= b; x++) { const y = yAt(x); t.pt(x, y, C.b2); t.pt(x, y + 1, (x & 3) ? C.b1 : C.g1); }
    // feuilles sèches en dessous, puis grappes de cônes par-dessus
    for (let x = a + 2; x < b - 2; x += 4) if (hacher(x, 4, 30) < .6) feuille(x, yAt(x) + 2 + Math.floor(hacher(x, 5, 30) * 3));
    for (let x = a + 1; x < b - 2; x += 5) {
      const y = yAt(x), n = 1 + Math.floor(hacher(x, 1, 30) * 3);
      for (let k = 0; k < n; k++) cone(x + Math.floor(hacher(x, k, 31) * 4) - 2, y + 1 + k * 3 + Math.floor(hacher(x, k, 32) * 2), 33 + k);
    }
    // une grappe qui pend plus bas au milieu
    const xm = (a + b) >> 1, ym = yAt(xm);
    for (let j = 0; j < 16; j++) { t.pt(xm + (j >> 3), ym + j, C.b2); if (j % 4 === 2) { cone(xm + (j >> 3) - 3, ym + j, 34); cone(xm + (j >> 3) + 1, ym + j + 1, 35); } }
  }
}

// ---------------------------------------------------------------------------
// Les suspensions
// ---------------------------------------------------------------------------
function suspension(t, L) {
  for (let y = 38; y < L.y - 12; y++) t.pt(L.x, y, (y & 3) ? C.n1 : C.c1);
  // abat-jour de laiton émaillé : un cône évasé, clair à gauche
  for (let y = L.y - 12; y <= L.y - 1; y++) {
    const k = (y - (L.y - 12)) / 11, d = Math.round(3 + k * k * 13 + k * 3);
    for (let x = L.x - d; x <= L.x + d; x++) {
      const nx = (x - L.x) / (d + .5);
      let v = .95 - nx * .55 + (y === L.y - 1 ? -.4 : 0);
      t.px[y * W + x] = x === L.x - d || x === L.x + d ? C.c0 : LAITON.tramer(240 * v, 170 * v, 80 * v, x, y, 2.5);
    }
  }
  t.hl(L.x - 2, L.x + 2, L.y - 13, C.c2);
  // dessous éclairé et ampoule
  t.hl(L.x - 14, L.x + 14, L.y, C.c4);
  balayerEllipse(L.x, L.y + 2, 4, 3, (y, a, b) => t.hl(a, b, y, C.l1));
  t.hl(L.x - 1, L.x + 1, L.y + 2, C.l2); t.pt(L.x, L.y + 3, C.w3);
}
// Halo autour des ampoules, posé dans le fond (le vacillement l'éteint).
function halo(t, L, k) {
  for (let y = L.y - 40; y < L.y + 60; y++) for (let x = L.x - 60; x <= L.x + 60; x++) {
    const d = Math.hypot(x - L.x, (y - L.y - 3) * 1.15);
    if (d < 5) continue;
    t.teinte(x, y, PAL, C.l1, k * .55 * Math.exp(-d * d / (2 * 22 * 22)));
  }
}

// ---------------------------------------------------------------------------
// La porte vers le stade (sortie), en haut à gauche
// ---------------------------------------------------------------------------
const OUV = { x0: 84, x1: 148 };        // l'ouverture qui montre la rue
function porte(t) {
  const P = PORTE;
  // chambranle mouluré
  zone(t, P.x0, P.y0 - 10, P.x1, P.y1 - 1, (x, y) => {
    const l = lumMur(x, y) * .9;
    const bord = Math.min(x - P.x0, P.x1 - x, y - (P.y0 - 10));
    if (bord === 0) return C.n0;
    if (bord <= 7) {
      const v = bord === 1 ? 130 : bord === 2 ? 70 : bord === 6 ? 50 : 95;
      return bois(x, y, v, l, .4, 9);
    }
    return 0;
  });
  // la rue, dehors : nuit, pavés mouillés, un réverbère jaune, la pluie
  zone(t, P.x0 + 8, P.y0 - 2, P.x1 - 8, P.y1 - 1, (x, y) => {
    let r = 14, g = 22, b = 40;
    // façade de corons en face
    const toit = 168 + (Math.floor((x - 60) / 22) % 2) * 4;
    if (y > toit) { const br = ((y >> 2) + ((x >> 3) & 1)) & 1; r = 34 + br * 6; g = 20; b = 26; }
    if (y > toit && y < toit + 16 && ((x - 90) % 22 + 22) % 22 < 7 && y > toit + 6) { r = 200; g = 150; b = 60; }
    // halo du réverbère
    const d = Math.hypot(x - 132, y - 176);
    r += 120 * Math.exp(-d * d / 400); g += 90 * Math.exp(-d * d / 400); b += 30 * Math.exp(-d * d / 400);
    // trottoir mouillé
    if (y > 254) { const n = fbm(x * .2, y * .6, 2, 40); r = 22 + n * 20; g = 26 + n * 22; b = 40 + n * 30; if (Math.abs(x - 132) < 4 + (y - 254) * .2) { r += 90; g += 70; b += 20; } }
    return PAL.tramer(r, g, b, x, y, 1.6);
  });
  // réverbère
  t.vl(132, 182, 254, C.n0); t.vl(133, 182, 254, C.z0);
  t.hl(128, 136, 180, C.n0); t.hl(129, 135, 176, C.y3); t.hl(130, 134, 177, C.l2); t.hl(128, 136, 175, C.n0);
  // les deux battants ouverts vers l'intérieur, vus de biais
  for (const s of [-1, 1]) {
    const xa = s < 0 ? P.x0 + 8 : P.x1 - 8, xb = s < 0 ? OUV.x0 : OUV.x1;
    for (let x = Math.min(xa, xb); x <= Math.max(xa, xb); x++) {
      const k = Math.abs(x - xa) / Math.abs(xb - xa);
      const yh = Math.round(P.y0 - 2 - k * 8), yb = Math.round(P.y1 - 1 + k * 6);
      for (let y = yh; y <= yb; y++) {
        const ky = (y - yh) / (yb - yh);
        const l = lumMur(x, y) * (s < 0 ? .8 : 1.05);
        let c;
        if (x === xb || y === yh || y === yb) c = C.n0;
        else if (ky > .08 && ky < .5 && Math.abs(x - xa) > 2 && Math.abs(x - xb) > 2) {
          // vitre du battant : verre cathédrale, reflet bleu
          const [r, g, b] = [40 + ky * 40, 60 + ky * 30, 84];
          c = NUIT.tramer(r, g, b, x, y, 1.5);
          if (((x + y) % 11) === 0) c = C.v4;
        } else if (ky > .56 && ky < .92 && Math.abs(x - xa) > 3 && Math.abs(x - xb) > 3) c = bois(x, y, Math.abs(ky - .74) > .15 ? 70 : 96, l, .5, 10);
        else c = bois(x, y, 84, l, .7, 10);
        if (x === xa) c = C.n0;
        t.px[y * W + x] = c;
      }
    }
  }
  // seuil de pierre
  zone(t, P.x0 - 4, P.y1 - 3, P.x1 + 4, P.y1 + 1, (x, y) => y === P.y1 - 3 ? C.k5 : y === P.y1 + 1 ? C.n0 : C.k3);
  // plaque émaillée bleue au-dessus : « VERS L'STADE ►»
  const px0 = 74, py0 = P.y0 - 30, pl = 84, ph = 15;
  zone(t, px0, py0, px0 + pl, py0 + ph, (x, y) => {
    const bord = Math.min(x - px0, px0 + pl - x, y - py0, py0 + ph - y);
    if (bord === 0) return C.n0;
    if (bord === 1) return C.v5;
    if (bord === 2) return C.g2;
    return (x + y) % 9 === 0 && y < py0 + 6 ? C.v4 : C.v3;
  });
  texte(t, "VERS L'STADE", px0 + 5, py0 + 5, 1, C.w3);
  balayerPoly([[px0 + 74, py0 + 4], [px0 + 79, py0 + 7.5], [px0 + 74, py0 + 11]], (y, a, b) => t.hl(a, b, y, C.w3));
}

// ---------------------------------------------------------------------------
// Pilier de gauche : horloge, patère avec écharpe rouge et blanche
// ---------------------------------------------------------------------------
const HORLOGE = { x: 28, y: 82 };
function pilier(t) {
  // horloge de bistrot : caisse de chêne, cadran crème
  const { x: hx, y: hy } = HORLOGE;
  zone(t, hx - 15, hy - 18, hx + 15, hy + 52, (x, y) => {
    const bord = Math.min(x - (hx - 15), hx + 15 - x, y - (hy - 18), hy + 52 - y);
    if (bord === 0) return C.n0;
    if (y > hy + 16 && Math.abs(x - hx) < 9 && y < hy + 48) return bord < 3 ? 0 : C.n1;   // fenêtre du balancier
    return bois(x, y, bord < 3 ? 110 : 80, lumMur(x, y) * 1.1, .6, 12);
  });
  balayerDisque(hx, hy, 11, (y, a, b) => t.hl(a, b, y, C.c1));
  balayerDisque(hx, hy, 10, (y, a, b) => { for (let x = a; x <= b; x++) t.pt(x, y, PAL.tramer(220 - (x - a) * 2, 200 - (x - a) * 2, 160 - (x - a) * 2, x, y)); });
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; t.pt(Math.round(hx + Math.sin(a) * 8), Math.round(hy - Math.cos(a) * 8), C.n1); }
  t.ligne(hx, hy, hx, hy - 7, C.n0); t.ligne(hx, hy, hx + 4, hy + 2, C.n0);
  // patère, casquette et écharpe rouge et blanche « ALLEZ VA »
  t.hl(8, 50, 188, C.b1); t.hl(8, 50, 187, C.b5);
  for (const x of [14, 30, 44]) { t.pt(x, 189, C.c3); t.pt(x, 190, C.c3); t.pt(x + 1, 191, C.c1); }
  // écharpe : deux pans rayés qui pendent
  for (const [x0, len] of [[26, 58], [33, 50]]) {
    for (let j = 0; j < len; j++) for (let i = 0; i < 6; i++) {
      const x = x0 + i + Math.round(Math.sin(j * .12) * 1), y = 190 + j;
      const raie = Math.floor(j / 7) & 1;
      let c = raie ? C.m2 : C.q1;
      if (i === 0 || i === 5) c = raie ? C.m0 : C.o1;
      t.pt(x, y, c);
    }
    for (let i = 0; i < 6; i += 2) t.vl(x0 + i, 190 + len, 193 + len, C.m1);   // franges
  }
  // casquette sur la première patère
  balayerEllipse(13, 186, 8, 5, (y, a, b) => { if (y <= 188) t.hl(a, b, y, y < 183 ? C.z1 : C.z0); });
  t.hl(6, 22, 188, C.n0);
}

// ---------------------------------------------------------------------------
// Coin des jeux : photos des Gardiens, fléchettes, queues, billard Nicolas
// ---------------------------------------------------------------------------
function photos(t) {
  const G = [
    { c: C.a3, c2: C.m3, embleme: 'chope' },
    { c: C.q1, c2: C.w3, embleme: 'ballon' },
    { c: C.q2, c2: C.q5, embleme: 'fromage' },
    { c: C.q4, c2: C.y3, embleme: 'fricadelle' }
  ];
  for (let i = 0; i < 4; i++) {
    const x0 = 190 + i * 38 + (i > 1 ? 2 : 0), y0 = 58 + (i % 2) * 3, l = 32, h = 42;
    const g = G[i];
    // cadre doré écaillé
    zone(t, x0 - 3, y0 - 3, x0 + l + 2, y0 + h + 2, (x, y) => {
      const bord = Math.min(x - (x0 - 3), x0 + l + 2 - x, y - (y0 - 3), y0 + h + 2 - y);
      if (bord === 0) return C.n0;
      if (bord < 3) return bord === 1 ? (y - y0 < x - x0 ? C.c2 : C.c3) : C.c1;
      return 0;
    });
    // tirage sépia jauni, taches
    zone(t, x0, y0, x0 + l - 1, y0 + h - 1, (x, y) => {
      const n = fbm(x * .15, y * .15, 3, 50 + i);
      let v = 150 - (y - y0) * .6 + (n - .5) * 50;
      // vignettage du tirage
      const dx = (x - x0 - l / 2) / l, dy = (y - y0 - h / 2) / h;
      v -= (dx * dx + dy * dy) * 160;
      return SEPIA.tramer(v * 1.05, v * .88, v * .62, x, y, 1.6);
    });
    const cx = x0 + l / 2 | 0;
    // aura du Susano, seule couleur qui a tenu
    balayerEllipse(cx, y0 + 22, 13, 18, (y, a, b) => { for (let x = a; x <= b; x++) if (y < y0 + h) t.teinte(x, y, PAL, g.c, .3); });
    // buste : combinaison noire, épaulières d'armure
    balayerDisque(cx, y0 + 16, 5, (y, a, b) => t.hl(a, b, y, C.s0));
    t.hl(cx - 3, cx + 3, y0 + 15, g.c);                 // bandeau frontal de la couleur du Gardien
    t.pt(cx - 2, y0 + 17, C.s4); t.pt(cx + 2, y0 + 17, C.s4);
    balayerPoly([[cx - 12, y0 + h], [cx - 9, y0 + 25], [cx + 9, y0 + 25], [cx + 12, y0 + h]], (y, a, b) => t.hl(a, b, y, C.s0));
    balayerEllipse(cx - 9, y0 + 27, 4, 3, (y, a, b) => t.hl(a, b, y, g.c));
    balayerEllipse(cx + 9, y0 + 27, 4, 3, (y, a, b) => t.hl(a, b, y, g.c));
    t.hl(cx - 12, cx - 7, y0 + 25, g.c2); t.hl(cx + 7, cx + 12, y0 + 25, g.c2);
    // emblème sur la poitrine
    const ex = cx - 3, ey = y0 + 31;
    if (g.embleme === 'chope') { zone(t, ex, ey, ex + 5, ey + 6, (x, y) => y === ey ? C.m3 : C.a3); t.vl(ex + 6, ey + 2, ey + 4, C.a2); }
    if (g.embleme === 'ballon') { balayerDisque(cx, ey + 3, 3, (y, a, b) => t.hl(a, b, y, C.w3)); t.pt(cx, ey + 3, C.n0); t.pt(cx - 2, ey + 1, C.n0); t.pt(cx + 2, ey + 5, C.n0); }
    if (g.embleme === 'fromage') { zone(t, ex, ey, ex + 6, ey + 6, (x, y) => (x === ex || y === ey || x === ex + 6 || y === ey + 6) ? C.q2 : C.q5); }
    if (g.embleme === 'fricadelle') { zone(t, ex - 1, ey + 2, ex + 7, ey + 4, (x, y) => y === ey + 2 ? C.y3 : C.y2); t.pt(ex - 2, ey + 3, C.y1); t.pt(ex + 8, ey + 3, C.y1); }
    // reflet sur le verre
    for (let k = 0; k < 6; k++) t.teinte(x0 + 4 + k, y0 + 2 + k, PAL, C.w3, .3);
  }
  // petites plaques de laiton sous chaque cadre
  for (let i = 0; i < 4; i++) { const x0 = 190 + i * 38 + (i > 1 ? 2 : 0) + 8, y0 = 58 + (i % 2) * 3 + 46; t.hl(x0, x0 + 15, y0, C.c4); t.hl(x0, x0 + 15, y0 + 1, C.c2); t.hl(x0 + 2, x0 + 13, y0 + 1, C.c1); }
}
function flechettes(t) {
  // armoire du jeu de fléchettes, portes ouvertes (tableau de craie dedans)
  const cx = 228, cy = 160, x0 = 206, x1 = 250, y0 = 134, y1 = 186;
  zone(t, x0 - 18, y0, x1 + 18, y1, (x, y) => {
    const dans = x >= x0 && x <= x1;
    const bord = dans ? Math.min(x - x0, x1 - x, y - y0, y1 - y) : Math.min(Math.abs(x - (x < x0 ? x0 - 18 : x1 + 18)), y - y0, y1 - y, Math.abs(x - (x < x0 ? x0 : x1)));
    if (bord === 0) return C.n0;
    if (dans) return bord < 3 ? bois(x, y, 100, lumMur(x, y), .5, 14) : bois(x, y, 40, lumMur(x, y) * .8, .3, 14);
    // portes : ardoise encadrée
    if (bord < 3) return bois(x, y, 90, lumMur(x, y), .5, 14);
    return ARDOISE.tramer(22, 28, 26, x, y);
  });
  // scores à la craie sur les portes
  texte(t, '501', x0 - 15, y0 + 6, 1, C.w2); texte(t, '501', x1 + 4, y0 + 6, 1, C.w2);
  for (let k = 0; k < 4; k++) { t.hl(x0 - 15, x0 - 6, y0 + 16 + k * 8, C.w1); texte(t, String(420 - k * 57), x0 - 15, y0 + 18 + k * 8, 1, C.w2); }
  for (let k = 0; k < 3; k++) { t.hl(x1 + 4, x1 + 14, y0 + 16 + k * 8, C.w1); texte(t, String(380 - k * 91), x1 + 4, y0 + 18 + k * 8, 1, C.w2); }
  // la cible : secteurs noirs et crème, doubles rouges et verts
  for (let y = cy - 19; y <= cy + 19; y++) for (let x = cx - 19; x <= cx + 19; x++) {
    const d = Math.hypot(x - cx, y - cy);
    if (d > 19.4) continue;
    const a = (Math.atan2(y - cy, x - cx) + Math.PI) / (Math.PI * 2) * 20 + .5;
    const sect = Math.floor(a) & 1;
    let c;
    if (d > 16) c = C.n1;
    else if (d > 14.6) c = sect ? C.o2 : C.g2;
    else if (d > 9) c = sect ? C.n0 : C.m1;
    else if (d > 7.8) c = sect ? C.o2 : C.g2;
    else if (d > 2.6) c = sect ? C.n0 : C.m1;
    else if (d > 1.4) c = C.g2; else c = C.o2;
    t.pt(x, y, c);
  }
  // fil métallique et 3 fléchettes plantées
  for (const [dx, dy] of [[-6, -4], [4, 2], [1, -9]]) {
    const x = cx + dx, y = cy + dy;
    t.ligne(x, y, x + 5, y - 3, C.z1); t.pt(x + 6, y - 4, C.o3); t.pt(x + 6, y - 5, C.q1); t.pt(x + 7, y - 4, C.q1);
  }
}
function queues(t) {
  // râtelier mural avec quatre queues de billard
  zone(t, 270, 150, 344, 156, (x, y) => y === 150 ? C.b6 : y === 156 ? C.n0 : bois(x, y, 90, lumMur(x, y), .5));
  zone(t, 270, 222, 344, 226, (x, y) => y === 222 ? C.b6 : y === 226 ? C.n0 : bois(x, y, 90, lumMur(x, y), .5));
  for (let i = 0; i < 4; i++) {
    const x = 280 + i * 16;
    for (let y = 132; y < 224; y++) {
      const k = (y - 132) / 92, w = k > .7 ? 2 : 1;
      for (let j = 0; j <= w; j++) {
        let c = k < .04 ? C.v4 : k < .07 ? C.m2 : k > .62 ? (j === 0 ? C.b6 : C.b3) : (j === 0 ? C.c4 : C.c2);
        if (k > .62 && k < .66) c = C.m2;
        t.pt(x + j, y, c);
      }
    }
    t.pt(x - 1, 156, C.n0); t.pt(x + 3, 156, C.n0);
  }
  // pancarte peinte : BILLARD NICOLAS
  const s = 'BILLARD NICOLAS';
  zone(t, 272, 132, 274 + largeur(s) + 4, 142, (x, y) => (y === 132 || y === 142 || x === 272 || x === 278 + largeur(s)) ? C.n0 : C.g1);
  texte(t, s, 276, 135, 1, C.y3);
}
function billard(t) {
  const x0 = 190, x1 = 346, yt = 236;
  // ombre au sol sous la table
  for (let y = SOL; y < SOL + 10; y++) for (let x = x0 + 4; x <= x1 - 4; x++) t.teinte(x, y, PAL, C.n0, .6 - (y - SOL) * .05);
  // plateau : bande de feutre vue de biais, bandes de bois
  zone(t, x0, yt, x1, yt + 26, (x, y) => {
    const l = lumMur(x, y) * 1.15;
    if (y === yt || x === x0 || x === x1 || y === yt + 26) return C.n0;
    if (y < yt + 8 && x > x0 + 6 && x < x1 - 6) {
      // feutre, plus clair sous la lampe
      const v = 60 + (y - yt) * 4 + Math.exp(-((x - 268) ** 2) / 1800) * 50;
      return PAL.tramer(v * .25, v * .95, v * .45, x, y, 1.6);
    }
    if (y < yt + 10) return bois(x, y, y === yt + 1 ? 150 : 110, l, .3, 16);
    if (y === yt + 10) return C.b1;
    return bois(x, y, y < yt + 13 ? 110 : 84, l, .8, 16);
  });
  // coins de laiton
  for (const x of [x0 + 1, x1 - 6]) zone(t, x, yt + 11, x + 5, yt + 25, (xx, yy) => yy === yt + 11 ? C.c4 : C.c2);
  // pieds tournés
  for (const xc of [x0 + 12, (x0 + x1) >> 1, x1 - 12]) {
    for (let y = yt + 27; y < SOL; y++) {
      const k = (y - yt - 27) / (SOL - yt - 27);
      const w = Math.round(3 + Math.sin(k * Math.PI * 3) * 1.5 + (k > .85 ? 2 : 0));
      for (let x = xc - w; x <= xc + w; x++) t.pt(x, y, x === xc - w || x === xc + w ? C.n0 : bois(x, y, x < xc ? 110 : 70, lumMur(x, y), .3, 17));
    }
  }
  // champignons et quilles du billard Nicolas, billes
  for (const [x, c] of [[226, C.w3], [268, C.w3], [306, C.w3]]) { t.vl(x, yt - 4, yt + 1, c); t.hl(x - 1, x + 1, yt - 4, c); t.pt(x, yt - 5, C.q1); }
  for (const [x, c, c2] of [[244, C.w3, C.m1], [290, C.o2, C.o1], [320, C.w3, C.m1]]) { t.hl(x, x + 2, yt + 2, c); t.hl(x, x + 2, yt + 3, c2); t.pt(x, yt + 2, C.w3); }
  texte(t, 'NICOLAS', ((x0 + x1) >> 1) - 13, yt + 15, 1, C.c4, C.n0);
}

// ---------------------------------------------------------------------------
// Le comptoir et l'arrière-bar
// ---------------------------------------------------------------------------
const CPT = { x0: 356, x1: 806, y: 204 };
const POMPES = [404, 424, 444, 464];
const VITRINE = { x0: 700, x1: 786, y0: 120, y1: 194 };
const PIPE = { x: 668, y: 199 };
function arriereBar(t) {
  const { x0, x1 } = CPT, yh = 62, yb = CPT.y;
  // enseigne peinte : planche, lettres d'or
  const s = 'ESTAMINET AU BILOUTE ETERNEL', e = 3;
  const ls = largeur(s, e), ex0 = ((x0 + x1) >> 1) - (ls >> 1);
  zone(t, ex0 - 14, 42, ex0 + ls + 13, 60, (x, y) => {
    const bord = Math.min(x - (ex0 - 14), ex0 + ls + 13 - x, y - 42, 60 - y);
    if (bord === 0) return C.n0;
    if (bord === 1) return bois(x, y, 150, lumMur(x, y), .2);
    if (bord === 2) return C.b1;
    return bois(x, y * 3, 44, lumMur(x, y) * .9, .7, 18);
  });
  texte(t, s, ex0, 44, e, (gx, gy, i, j) => (gy * e + j) < 4 ? C.c5 : (gy * e + j) < 9 ? C.c4 : C.c3, C.n0);
  // ornements de part et d'autre
  for (const xo of [ex0 - 10, ex0 + ls + 7]) { t.pt(xo + 1, 50, C.c3); t.hl(xo, xo + 2, 51, C.c4); t.pt(xo + 1, 52, C.c3); }
  // caisson de l'arrière-bar : miroir piqué, étagères
  zone(t, x0, yh, x1, yb, (x, y) => {
    const l = lumMur(x, y);
    const bord = Math.min(x - x0, x1 - x, y - yh);
    if (bord === 0) return C.n0;
    if (bord < 6) return bois(x, y, bord === 1 ? 140 : 96, l, .5, 19);
    // montants entre les travées
    const tv = (x - x0) % 150;
    if (tv < 5) return tv === 0 || tv === 4 ? C.n0 : bois(x, y, 100, l, .4, 19);
    // miroir : sombre, une bande de reflet oblique, piqûres
    const n = fbm(x * .07, y * .07, 3, 21);
    let v = 34 + l * 22 + (n - .5) * 14;
    if (((x + y * .6) % 70) < 10) v += 16;
    if (hacher(x >> 1, y >> 1, 22) < .01) v -= 20;
    return PAL.tramer(v * .9, v * .85, v * .82, x, y, 2);
  });
  // étagères
  for (const ye of [104, 146, 186]) zone(t, x0 + 5, ye, x1 - 5, ye + 4, (x, y) => y === ye ? bois(x, y, 170, lumMur(x, y), .2) : y === ye + 4 ? C.n0 : bois(x, y, 96, lumMur(x, y), .4));
  // bouteilles
  for (const ye of [104, 146, 186]) {
    let x = x0 + 9;
    while (x < x1 - 14) {
      if (x > 506 && x < 652) { x = 652; continue; }       // l'ardoise
      if ((x - x0) % 150 < 7) { x += 5; continue; }
      const h = hacher(x, ye, 23);
      const l = bouteille(t, x, ye, h, lumMur(x, ye - 12));
      x += l + 1 + (hacher(x, ye, 24) < .2 ? 4 : 0);
    }
  }
  ardoise(t);
}
// Une bouteille posée en (x, ybas) ; renvoie sa largeur.
function bouteille(t, x, yb, h, l) {
  let w, ht, col, col2, col3, type;
  if (h < .25) { type = 'vin'; w = 7; ht = 30; col = C.e1; col2 = C.e2; col3 = C.e0; }
  else if (h < .5) { type = 'biere'; w = 6; ht = 22; col = C.a1; col2 = C.a2; col3 = C.a0; }
  else if (h < .68) { type = 'cruchon'; w = 11; ht = 20; col = C.k5; col2 = C.k6; col3 = C.k3; }
  else if (h < .84) { type = 'liqueur'; w = 9; ht = 16; col = hacher(x, 1, 25) < .5 ? C.o1 : C.y1; col2 = hacher(x, 1, 25) < .5 ? C.o2 : C.y2; col3 = C.n1; }
  else { type = 'chope'; w = 8; ht = 12; col = C.v4; col2 = C.v5; col3 = C.v3; }
  const sombre = l < .6;
  for (let j = 0; j < ht; j++) {
    const y = yb - 1 - j, k = j / ht;
    let half;
    if (type === 'vin') half = k < .6 ? 3 : k < .75 ? 3 - (k - .6) * 12 : 1;
    else if (type === 'biere') half = k < .55 ? 3 : k < .7 ? 2 : 1;
    else if (type === 'cruchon') half = k < .75 ? 5 - (k > .55 ? (k - .55) * 10 : 0) : 1;
    else if (type === 'liqueur') half = k < .65 ? 4 : k < .8 ? 2 : 1;
    else half = 3;
    half = Math.max(1, Math.round(half));
    const cx = x + (w >> 1);
    for (let i = -half; i <= half; i++) {
      let c = i === -half + 1 ? col2 : i === half ? col3 : col;
      if (i === -half || i === half && half > 1) c = C.n0;
      if (sombre && c !== C.n0) c = PAL.teinter(c, C.n0, .35, cx + i, y);
      t.pt(cx + i, y, c);
    }
    // étiquette
    if ((type === 'vin' || type === 'biere') && k > .15 && k < .4) for (let i = -half + 1; i < half; i++) t.pt(cx + i, y, j % 4 === 0 ? C.y1 : C.m1);
    if (type === 'cruchon' && k > .2 && k < .45) for (let i = -half + 2; i < half - 1; i++) t.pt(cx + i, y, (j & 1) ? C.k3 : C.k4);
  }
  // bouchon, anse du cruchon, reflet
  const cx = x + (w >> 1);
  if (type === 'vin' || type === 'biere') t.pt(cx, yb - ht - 1, C.c2);
  if (type === 'cruchon') { t.pt(cx + 4, yb - 15, C.k3); t.pt(cx + 5, yb - 14, C.k3); t.pt(cx + 5, yb - 13, C.k3); t.pt(cx, yb - ht - 1, C.b2); }
  if (type === 'chope') { t.vl(cx + 4, yb - 9, yb - 4, C.v5); t.vl(cx + 5, yb - 9, yb - 4, C.v3); }
  if (!sombre) t.vl(cx - 1, yb - Math.round(ht * .85), yb - Math.round(ht * .5), C.w2);
  return w;
}
function ardoise(t) {
  const x0 = 512, x1 = 646, y0 = 68, y1 = 182;
  zone(t, x0, y0, x1, y1, (x, y) => {
    const bord = Math.min(x - x0, x1 - x, y - y0, y1 - y);
    if (bord === 0) return C.n0;
    if (bord < 5) return bois(x, y, bord === 1 ? 150 : 100, lumMur(x, y), .5, 26);
    const n = fbm(x * .05, y * .05, 3, 27);
    // traces d'effacement à l'éponge
    const v = 24 + n * 16 + (Math.sin(x * .11 + y * .03) > .9 ? 6 : 0);
    return ARDOISE.tramer(v * .85, v, v * .95, x, y, 1.4);
  });
  // craie : un peu irrégulière (des points plus pâles)
  const craie = (s, x, y, c = C.w2) => texte(t, s, x, y, 1, (gx, gy) => hacher(x + gx, y + gy, 28) < .18 ? C.w1 : c);
  craie('ARDOISE DU JOUR', 530, 76, C.w3);
  t.hl(528, 592, 83, C.w1); t.hl(530, 590, 84, C.w2);
  const L = [['CARBONADE', '9'], ['WELSH', '12'], ['FRICADELLE', '4'], ['POTJEVLEESCH', '11'], ['MAROILLES', '6'], ["BIERE D'EPEAUTRE", '3']];
  L.forEach(([a, b], i) => {
    const y = 90 + i * 10;
    craie(a, 520, y);
    const xb = 636 - largeur(b);
    for (let x = 520 + largeur(a) + 2; x < xb - 2; x += 3) t.pt(x, y + 4, C.w1);
    craie(b, xb, y, C.y3);
  });
  craie("PAS D'CREDIT", 520, 156, C.o3);
  craie('ICHI !', 600, 166, C.w2);
  // petite chope dessinée à la craie
  cadre(t, 524, 165, 532, 176, C.w2); t.hl(524, 532, 165, C.w3); t.vl(533, 168, 172, C.w2); t.vl(534, 168, 172, C.w1);
  for (let x = 523; x <= 533; x += 2) t.pt(x, 164, C.w3);
}
function comptoir(t) {
  const { x0, x1, y } = CPT;
  // dessus de comptoir verni, vu un peu d'en haut
  zone(t, x0 - 6, y, x1 + 6, y + 9, (x, yy) => {
    const l = lumMur(x, yy) * 1.15;
    if (yy === y) return x < x0 - 4 || x > x1 + 4 ? C.n0 : bois(x, yy, 190, l, .2, 29);
    if (yy < y + 5) {
      // reflets des lampes dans le vernis
      let v = 110;
      for (const L of LAMPES) v += 90 * Math.exp(-((x - L.x) ** 2) / 120);
      return bois(x * 3, yy, v, l, .4, 29);
    }
    if (yy === y + 5) return bois(x, yy, 150, l, .2, 29);
    if (yy === y + 9) return C.n0;
    return bois(x, yy, 80, l, .5, 29);
  });
  // façade à caissons
  const py0 = y + 10, py1 = SOL - 9;
  zone(t, x0, py0, x1, SOL - 1, (x, yy) => {
    const l = lumMur(x, yy) * .95 - (yy - py0) * .003;
    if (yy >= py1) return yy === py1 ? C.n0 : bois(x, yy, 46, l, .3, 30);     // plinthe
    if (yy < py0 + 11) return yy === py0 + 10 ? C.n0 : bois(x, yy, yy === py0 ? 60 : 92, l, .4, 30); // frise
    const pas = 75, px = (x - x0) % pas;
    if (px < 6) return px === 0 ? C.n0 : px === 1 ? bois(x, yy, 130, l, .3, 30) : bois(x, yy, 84, l, .4, 30);
    // caisson : cadre biseauté, panneau en relief
    const ix = px - 6, iw = pas - 6, iy = yy - py0 - 11, ih = py1 - py0 - 11;
    const bx = Math.min(ix, iw - 1 - ix), by = Math.min(iy, ih - 1 - iy);
    const b = Math.min(bx, by);
    if (b < 4) return bois(x, yy, 78, l, .5, 30);
    if (b < 7) {
      // biseau : clair en haut/gauche, sombre en bas/droite
      const haut = by < bx ? iy < ih / 2 : ix < iw / 2;
      return bois(x, yy, haut ? 128 : 46, l, .3, 30);
    }
    return bois(x, yy, 98, l, 1, 30);
  });
  // « ICHI CH'EST L'NORD » peint à la feuille d'or sur la frise
  const s = "ICHI CH'EST L'NORD · BIENVENUE CHEZ LES CH'TIS";
  const xs = ((x0 + x1) >> 1) - (largeur(s) >> 1);
  texte(t, s, xs, py0 + 3, 1, C.c4, C.n0);
  // repose-pieds en laiton et ses consoles
  for (let x = x0 + 4; x <= x1 - 4; x++) {
    const v = lumMur(x, 270);
    t.pt(x, 268, C.n0); t.pt(x, 269, v > .9 ? C.c5 : C.c4); t.pt(x, 270, C.c3); t.pt(x, 271, C.c1); t.pt(x, 272, C.n0);
  }
  for (let x = x0 + 30; x < x1; x += 75) { t.vl(x, 264, 268, C.c1); t.vl(x + 1, 264, 268, C.c3); t.pt(x, 273, C.c1); }
  // ombre du comptoir au sol
  for (let yy = SOL; yy < SOL + 14; yy++) for (let x = x0 - 4; x <= x1 + 4; x++) t.teinte(x, yy, PAL, C.n0, .55 - (yy - SOL) * .04);
}
// Les pompes à bière : colonnes de laiton, manches en faïence.
function pompes(t) {
  // égouttoir
  zone(t, 394, 199, 476, 203, (x, y) => y === 199 ? C.c4 : y === 203 ? C.n0 : ((x & 1) ? C.c1 : C.c3));
  for (const x of POMPES) {
    // corps
    for (let y = 176; y < 200; y++) {
      t.pt(x - 3, y, C.n0); t.pt(x - 2, y, C.c5); t.pt(x - 1, y, C.c4); t.pt(x, y, C.c3); t.pt(x + 1, y, C.c2); t.pt(x + 2, y, C.c1); t.pt(x + 3, y, C.n0);
    }
    t.hl(x - 4, x + 4, 175, C.n0); t.hl(x - 4, x + 4, 176, C.c4); t.hl(x - 4, x + 4, 186, C.c2);
    // bec en col de cygne
    t.hl(x - 7, x - 3, 180, C.c4); t.hl(x - 7, x - 3, 181, C.c1); t.vl(x - 7, 182, 186, C.c3); t.pt(x - 8, 182, C.n0); t.pt(x - 6, 186, C.c1);
    // manche de bois noirci tourné, médaillon de faïence ambre, bague de laiton
    for (let y = 142; y < 175; y++) {
      const k = (y - 142) / 33, w = k < .1 ? 2 : k < .2 ? 3 : k < .8 ? 2 + (k > .35 && k < .6 ? 1 : 0) : 2;
      for (let i = -w; i <= w; i++) {
        let c = i === -w || i === w ? C.n0 : i < 0 ? C.b5 : i === 0 ? C.b3 : C.b2;
        if (k > .36 && k < .58 && i > -w && i < w) c = i < 0 ? C.m3 : C.m1;
        if (k > .41 && k < .53 && i === 0) c = C.a3;
        if (k > .86 && i > -w && i < w) c = i < 0 ? C.c5 : C.c2;
        t.pt(x + i, y, c);
      }
    }
    t.hl(x - 1, x + 1, 141, C.b4);
  }
  // les chopes posées : une pleine, une à moitié, des renversées
  chope(t, 494, 203, 1); chope(t, 512, 203, .55);
  for (const x of [536, 548, 560]) { zone(t, x, 192, x + 9, 203, (xx, yy) => (xx === x || xx === x + 9 || yy === 192) ? C.n0 : (xx === x + 2 ? C.v6 : C.v4)); }
  // sous-bocks
  t.hl(490, 506, 204, C.m1); t.hl(578, 590, 204, C.q1);
  // cendrier et pipe
  zone(t, PIPE.x - 10, 200, PIPE.x + 6, 203, (x, y) => y === 200 ? C.z1 : y === 203 ? C.n0 : C.z0);
  t.hl(PIPE.x - 18, PIPE.x - 4, 199, C.b2); t.hl(PIPE.x - 18, PIPE.x - 4, 198, C.b4);     // tuyau
  zone(t, PIPE.x - 3, 193, PIPE.x + 2, 199, (x, y) => x === PIPE.x - 3 || x === PIPE.x + 2 ? C.n0 : y === 193 ? C.o2 : C.b5);
  t.hl(PIPE.x - 2, PIPE.x + 1, 193, C.a3);
}
function chope(t, x, yb, plein) {
  const h = 18, w = 12;
  for (let y = yb - h; y < yb; y++) for (let i = 0; i < w; i++) {
    const k = (y - (yb - h)) / h;
    let c;
    if (i === 0 || i === w - 1 || y === yb - 1) c = C.n0;
    else if (k < 1 - plein) c = i < 3 ? C.v5 : C.v3;
    else if (k < 1 - plein + .2) c = i < 4 ? C.m3 : C.m2;
    else c = i < 3 ? C.a4 : i < 6 ? C.a3 : C.a2;
    if (i === 2 && c !== C.n0) c = PAL.teinter(c, C.w3, .5, x + i, y);
    t.pt(x + i, y, c);
  }
  t.vl(x + w, yb - 14, yb - 5, C.n0); t.vl(x + w + 1, yb - 14, yb - 5, C.v4); t.vl(x + w + 2, yb - 13, yb - 6, C.n0);
  if (plein >= 1) for (let i = 1; i < w - 1; i++) { t.pt(x + i, yb - h - 1, (i & 1) ? C.m3 : C.m2); if (i % 3 === 1) t.pt(x + i, yb - h - 2, C.m3); }
}
// La chope géante sacrée, sous cloche de verre.
function vitrine(t) {
  const V = VITRINE, cx = (V.x0 + V.x1) >> 1;
  // socle et plaque
  zone(t, V.x0 - 4, V.y1, V.x1 + 4, CPT.y - 1, (x, y) => (y === V.y1 || x === V.x0 - 4 || x === V.x1 + 4) ? C.n0 : y === V.y1 + 1 ? bois(x, y, 170, lumMur(x, y), .2) : bois(x, y, 80, lumMur(x, y), .6, 31));
  zone(t, cx - 26, V.y1 + 3, cx + 26, V.y1 + 8, (x, y) => y === V.y1 + 3 ? C.c4 : C.c2);
  texte(t, 'CHOPE SACREE', cx - 23, V.y1 + 3, 1, C.c0);
  // fond de velours sombre, aura ambrée
  zone(t, V.x0, V.y0, V.x1, V.y1 - 1, (x, y) => {
    const arche = y - V.y0 < 20 && Math.hypot(x - cx, y - (V.y0 + 20)) > (V.x1 - V.x0) / 2;
    if (arche) return 0;
    const d = Math.hypot(x - cx, (y - 158) * .8);
    const v = 40 + 160 * Math.exp(-d * d / (2 * 22 * 22));
    return PAL.tramer(v * 1.0, v * .5, v * .2, x, y, 1.4);
  });
  // la chope : grès doré, frise en relief, anse, mousse qui déborde
  const x0 = cx - 18, x1 = cx + 14, y0 = 134, y1 = V.y1 - 2;
  zone(t, x0, y0, x1, y1, (x, y) => {
    const nx = (x - x0) / (x1 - x0);
    if (x === x0 || x === x1 || y === y1) return C.n0;
    let v = 1.25 - Math.abs(nx - .3) * 1.3;
    if ((y - y0) % 14 < 2) v -= .35;                            // cerclages
    if ((y - y0) % 14 === 2) v += .25;
    const [r, g, b] = [255 * v, 190 * v, 70 * v];
    return LAITON.tramer(r, g, b, x, y, 2);
  });
  // anse
  for (let y = y0 + 8; y < y1 - 8; y++) {
    const k = (y - y0 - 8) / (y1 - y0 - 16), d = Math.round(Math.sin(k * Math.PI) * 10);
    t.pt(x1 + d, y, C.n0); t.pt(x1 + d - 1, y, C.c4); t.pt(x1 + d - 2, y, C.c2); t.pt(x1 + d - 3, y, C.n0);
  }
  // mousse
  for (let i = -3; i <= 36; i++) {
    const x = x0 + i, hh = 6 + Math.round(Math.sin(i * .7) * 2 + hacher(i, 0, 32) * 3);
    for (let j = 0; j < hh; j++) t.pt(x, y0 - j, j === hh - 1 ? C.m1 : (j > hh - 3 && i < 18) ? C.m3 : C.m2);
  }
  for (const [dx, len] of [[2, 9], [26, 6]]) for (let j = 0; j < len; j++) { t.pt(x0 + dx, y0 + j, C.m2); t.pt(x0 + dx + 1, y0 + j, C.m3); }
  // la cloche de verre : arêtes et reflets
  for (let y = V.y0; y < V.y1; y++) for (let x = V.x0; x <= V.x1; x++) {
    const arche = y - V.y0 < 20;
    const d = Math.hypot(x - cx, y - (V.y0 + 20)), r = (V.x1 - V.x0) / 2;
    const bord = arche ? Math.abs(d - r) < 1 : x === V.x0 || x === V.x1;
    if (bord) t.pt(x, y, C.v5);
    else if ((arche ? d < r : true) && ((x - V.x0) - (y - V.y0) * .4 + 200) % 60 < 3) t.teinte(x, y, PAL, C.w3, .45);
  }
}

// ---------------------------------------------------------------------------
// Le vitrail et les tonneaux, à droite
// ---------------------------------------------------------------------------
let MASQUE_VITRE = null;   // pixels de verre clair où passe la pluie
function vitrail(t) {
  const V = VITRAIL, cx = (V.x0 + V.x1) / 2, r = (V.x1 - V.x0) / 2, ya = V.y0 + r;
  const dans = (x, y) => y >= ya ? (x >= V.x0 && x <= V.x1 && y <= V.y1) : Math.hypot(x - cx, y - ya) <= r;
  // embrasure de brique, appui de pierre
  for (let y = V.y0 - 7; y <= V.y1 + 7; y++) for (let x = V.x0 - 7; x <= V.x1 + 7; x++) {
    const dd = y >= ya ? Math.max(V.x0 - x, x - V.x1, 0) : Math.max(0, Math.hypot(x - cx, y - ya) - r);
    if (!dans(x, y) && dd <= 6 && y <= V.y1) {
      const v = dd < 2 ? 60 : 130 - dd * 6;
      t.px[y * W + x] = CLAIR.tramer(v * 1.05, v * .85, v * .66, x, y, 2);
      if (dd > 5.2) t.px[y * W + x] = C.n0;
    }
  }
  zone(t, V.x0 - 10, V.y1 + 1, V.x1 + 10, V.y1 + 7, (x, y) => y === V.y1 + 1 ? C.k6 : y === V.y1 + 7 ? C.n0 : C.k4);
  MASQUE_VITRE = new Uint8Array(W * H);
  for (let y = V.y0; y <= V.y1; y++) for (let x = V.x0; x <= V.x1; x++) {
    if (!dans(x, y)) continue;
    const bordure = y >= ya ? Math.min(x - V.x0, V.x1 - x, V.y1 - y) : r - Math.hypot(x - cx, y - ya);
    let c;
    if (bordure < 12) {
      // bordure de verre coloré : pièces de couleur, plomb entre elles
      const seg = y >= ya ? Math.floor((y + (x > cx ? 7 : 0)) / 13) : Math.floor((Math.atan2(y - ya, x - cx) + Math.PI) * 6);
      const plomb = bordure < 1 || Math.abs(bordure - 11.5) < .6 || (y >= ya ? (y + (x > cx ? 7 : 0)) % 13 === 0 : false);
      const col = [[200, 150, 40], [50, 120, 60], [180, 50, 40], [200, 150, 40]][((seg % 4) + 4) % 4];
      const n = fbm(x * .3, y * .3, 2, 33);
      const k = .7 + n * .5;
      c = plomb ? C.n0 : PAL.tramer(col[0] * k, col[1] * k, col[2] * k, x, y, 1.5);
    } else {
      // verre clair : la nuit, les corons et le terril au loin
      const gx = (x - V.x0 - 12) % 21, gy = (y - V.y0) % 26;
      if (gx === 0 || gy === 0) c = C.n0;
      else {
        let rr = 16, gg = 24, bb = 44;
        const terril = 150 - Math.max(0, 40 - Math.abs(x - 870) * .9);
        if (y > terril) { rr = 10; gg = 12; bb = 20; }
        const toit = 178 + (Math.floor(x / 14) & 1) * 3;
        if (y > toit) { rr = 26; gg = 14; bb = 18; if ((x % 14) > 4 && (x % 14) < 8 && y > toit + 6 && y < toit + 12) { rr = 220; gg = 160; bb = 70; } }
        // verre cathédrale : léger ondoiement
        const n = bruit(x * .2, y * .2, 34);
        rr += n * 14; gg += n * 18; bb += n * 26;
        c = PAL.tramer(rr, gg, bb, x, y, 1.3);
        MASQUE_VITRE[y * W + x] = 1;
      }
    }
    t.px[y * W + x] = c;
  }
  // médaillon : une chope dans la rosace du haut
  const mx = Math.round(cx), my = V.y0 + 26;
  balayerDisque(mx, my, 10, (y, a, b) => { for (let x = a; x <= b; x++) { t.px[y * W + x] = (x + y) & 1 ? C.y2 : C.y3; MASQUE_VITRE[y * W + x] = 0; } });
  balayerDisque(mx, my, 11, (y, a, b) => { t.pt(a, y, C.n0); t.pt(b, y, C.n0); });
  zone(t, mx - 4, my - 4, mx + 2, my + 5, (x, y) => (x === mx - 4 || x === mx + 2 || y === my + 5) ? C.n0 : y < my - 1 ? C.m3 : C.a3);
  t.vl(mx + 3, my - 2, my + 2, C.n0); t.vl(mx + 4, my - 1, my + 1, C.n0);
}
function tonneau(t, cx, yb, w0, h) {
  const y0 = yb - h;
  for (let y = y0; y < yb; y++) {
    const k = (y - y0) / h, w = Math.round(w0 * (.86 + .14 * Math.sin(Math.PI * k)));
    for (let x = cx - w; x <= cx + w; x++) {
      const nx = (x - cx) / (w + .5);
      const douve = Math.floor((Math.asin(Math.max(-1, Math.min(1, nx))) / Math.PI + .5) * 9);
      const fr = (Math.asin(Math.max(-1, Math.min(1, nx))) / Math.PI + .5) * 9 - douve;
      let c;
      const cercle = (k > .1 && k < .16) || (k > .84 && k < .9) || (k > .36 && k < .4) || (k > .6 && k < .64);
      const l = lumMur(x, y) * (1.1 - nx * .5) * (.55 + .5 * Math.sqrt(1 - nx * nx));
      if (x === cx - w || x === cx + w) c = C.n0;
      else if (cercle) {
        const v = (k > .1 && k < .16 && k < .12) || (k > .84 && k < .86) || (k > .36 && k < .37) || (k > .6 && k < .61) ? 140 : 70;
        c = PAL.tramer(v * l * .7, v * l * .66, v * l * .62, x, y, 2);
      } else if (fr < .08) c = C.n0;
      else c = bois(x, y * .3 + douve * 40, 100 + hacher(douve, cx, 35) * 30, l, .8, 36);
      t.px[y * W + x] = c;
    }
  }
  // couvercle vu de biais
  balayerEllipse(cx, y0, Math.round(w0 * .86) - 1, 3, (y, a, b) => { for (let x = a; x <= b; x++) t.pt(x, y, y === y0 - 3 || x === a || x === b ? C.n0 : bois(x * 2, y, 80, lumMur(x, y), .6, 37)); });
}
function tonneaux(t) {
  for (let y = SOL; y < SOL + 10; y++) for (let x = 818; x < 958; x++) t.teinte(x, y, PAL, C.n0, .55 - (y - SOL) * .05);
  tonneau(t, 848, SOL + 2, 24, 64);
  tonneau(t, 908, SOL + 4, 24, 64);
  tonneau(t, 878, SOL - 61, 19, 48);
  // robinet de laiton et marques à la craie
  t.hl(842, 848, SOL - 22, C.c4); t.hl(842, 848, SOL - 21, C.c1); t.vl(842, SOL - 20, SOL - 17, C.c3);
  texte(t, '1000', 894, SOL - 36, 1, C.w2);
  texte(t, 'ANS', 896, SOL - 29, 1, C.w2);
  texte(t, 'BIERE', 866, SOL - 85, 1, C.w2);
}

// ---------------------------------------------------------------------------
// L'ARRIÈRE-SALLE (x 960–1200)
// ---------------------------------------------------------------------------
// Le jeu de javelot : panneau de planches sous un auvent, cible ronde en
// terre peinte (anneaux crème et noirs, mouche rouge), javelots plantés.
const JAV = { x0: 968, x1: 1032, y0: 88, y1: 186, cx: CIBLE_JAVELOT[0], cy: CIBLE_JAVELOT[1], R: 24 };
function javelot(t) {
  const { x0, x1, y0, y1, cx, cy, R } = JAV;
  // ombre portée sur la brique (la lampe est au-dessus, à droite)
  for (let y = y0 - 4; y <= y1 + 4; y++) for (let x = x0 - 5; x < x0; x++) t.teinte(x, y, PAL, C.n0, .45 - (x0 - x) * .08);
  for (let y = y1 + 1; y <= y1 + 4; y++) for (let x = x0 - 3; x <= x1 - 4; x++) t.teinte(x, y, PAL, C.n0, .5 - (y - y1) * .1);
  // panneau : planches de sapin verticales, cadre
  zone(t, x0, y0, x1, y1, (x, y) => {
    const l = lumMur(x, y);
    const bord = Math.min(x - x0, x1 - x, y - y0, y1 - y);
    if (bord === 0) return C.n0;
    if (bord < 4) return bois(x, y, bord === 1 ? 150 : 100, l, .4, 60);
    const pl = Math.floor((x - x0 - 4) / 9), p = (x - x0 - 4) % 9;
    if (p === 0) return C.b1;
    return bois(x, y * 2 + pl * 37, (p === 1 ? 98 : 78) + hacher(pl, 0, 61) * 18, l, .9, 61);
  });
  // auvent : une planche épaisse vue d'en dessous, deux consoles
  zone(t, x0 - 6, y0 - 9, x1 + 6, y0 - 1, (x, y) => {
    const l = lumMur(x, y);
    if (y === y0 - 9 || x === x0 - 6 || x === x1 + 6) return C.n0;
    if (y === y0 - 8) return bois(x, y, 160, l, .2, 62);
    if (y === y0 - 1) return C.n0;
    if (y >= y0 - 3) return bois(x, y, 52, l, .4, 62);
    return bois(x * .5, y * 3, 92, l, .8, 62);
  });
  for (const xc of [x0 + 3, x1 - 6]) zone(t, xc, y0, xc + 3, y0 + 5, (x, y) => (x === xc || y === y0 + 5 - (x - xc)) ? C.n0 : bois(x, y, 110, lumMur(x, y), .3, 62));
  // la cible : couronne de fer, anneaux crème et noirs, mouche rouge
  for (let y = cy - R - 1; y <= cy + R + 1; y++) for (let x = cx - R - 1; x <= cx + R + 1; x++) {
    const d = Math.hypot(x - cx, y - cy);
    if (d > R + .4) continue;
    const l = lumMur(x, y) * (1.08 - ((x - cx) + (y - cy)) / (R * 5));
    let c;
    if (d > R - .8) c = C.n0;
    else if (d > R - 2.6) c = (x - cx) + (y - cy) < -6 ? C.z1 : C.z0;
    else if (d < 2.4) c = d < 1 ? C.o3 : C.o2;
    else if (d < 3.4) c = C.n0;
    else {
      const anneau = Math.floor((R - 2.6 - d) / 3.6);
      const noir = anneau & 1;
      const n = (fbm(x * .3, y * .3, 2, 63) - .5) * 26;
      const v = (noir ? 34 : 196) + n;
      const [r, g, b] = eclairer(v, v * (noir ? .9 : .9), v * (noir ? .85 : .7), l);
      c = PAL.tramer(r, g, b, x, y, 2);
      // trous des javelots d'avant
      if (hacher(x, y, 64) < .025) c = PAL.teinter(c, C.n0, .7, x, y);
    }
    t.pt(x, y, c);
  }
  // chiffres peints sur les anneaux, comme au concours
  texte(t, '1', cx - 1, cy - 12, 1, C.o1);
  texte(t, '2', cx - 1, cy - 19, 1, C.o2);
  // trois javelots plantés : tige de frêne, plumes rouges et blanches
  for (const [px, py, dx, dy, plume] of [[cx - 8, cy - 6, 12, 9, C.q1], [cx + 6, cy + 7, 13, 7, C.m2], [cx + 1, cy - 1, 10, 11, C.q1]]) {
    // ombre de la tige sur la cible
    t.ligne(px + 1, py + 2, px + dx - 2, py + dy + 3, PAL.teinter(C.m1, C.n0, .6, px, py));
    t.ligne(px, py, px + dx, py + dy, C.b2);
    t.ligne(px + 1, py, px + dx + 1, py + dy, C.b6);
    t.pt(px, py, C.n0);
    const ex = px + dx, ey = py + dy;
    // empennage : plumes en éventail, liseré sombre
    const clair = plume === C.q1 ? C.o3 : C.w3, fonce = plume === C.q1 ? C.o1 : C.m0;
    for (let k = 0; k < 6; k++) {
      const e = Math.min(k, 5 - k) + 1;
      for (let j = -e; j <= e; j++) t.pt(ex + k, ey + j + (k >> 1), j === -e ? clair : j === e ? fonce : plume);
      t.pt(ex + k, ey - e - 1 + (k >> 1), C.n0); t.pt(ex + k, ey + e + 1 + (k >> 1), C.n0);
    }
    t.vl(ex + 6, ey + 1, ey + 4, C.n0);
  }
  // ardoise des points, dans le bas du panneau
  const ax0 = x0 + 6, ax1 = x1 - 6, ay0 = cy + R + 4, ay1 = y1 - 5;
  zone(t, ax0, ay0, ax1, ay1, (x, y) => {
    const bord = Math.min(x - ax0, ax1 - x, y - ay0, ay1 - y);
    if (bord === 0) return C.n0;
    if (bord === 1) return bois(x, y, 140, lumMur(x, y), .3, 65);
    const n = fbm(x * .06, y * .06, 2, 66);
    return ARDOISE.tramer(22 + n * 14, 26 + n * 16, 25 + n * 14, x, y, 1.4);
  });
  texte(t, 'JAVELOT', ((ax0 + ax1) >> 1) - 13, ay0 + 3, 1, C.w3);
  // bâtons de craie par paquets de cinq
  for (let g = 0; g < 3; g++) {
    const gx = ax0 + 5 + g * 15, gy = ay0 + 11;
    const n = g === 2 ? 3 : 4;
    for (let k = 0; k < n; k++) t.vl(gx + k * 2, gy, gy + 5, hacher(g, k, 67) < .3 ? C.w1 : C.w2);
    if (g < 2) t.ligne(gx - 1, gy + 4, gx + 7, gy + 1, C.w2);
  }
}

// La chaise de bistrot (bois courbé, cannage) et l'accordéon posé dessus.
const CHAISE = { cx: 1049, ys: SOL - 30 };
function chaise(t) {
  const { cx, ys } = CHAISE;
  const B = (x, y, v) => bois(x, y, v, lumMur(x, y) * 1.05, .3, 68);
  // ombre au sol
  balayerEllipse(cx, SOL + 6, 17, 3, (y, a, b) => { for (let x = a; x <= b; x++) t.teinte(x, y, PAL, C.n0, .55); });
  // pieds arrière (contre le mur), dossier en arceau
  for (const xp of [cx - 11, cx + 10]) for (let y = ys - 42; y <= SOL + 2; y++) {
    t.pt(xp - 1, y, C.n0); t.pt(xp, y, B(xp, y, 130)); t.pt(xp + 1, y, B(xp, y, 70)); t.pt(xp + 2, y, C.n0);
  }
  for (let x = cx - 12; x <= cx + 12; x++) {
    const k = (x - cx) / 12, y = Math.round(ys - 42 - (1 - k * k) * 5);
    t.pt(x, y - 1, C.n0); t.pt(x, y, B(x, y, 150)); t.pt(x, y + 1, B(x, y, 80)); t.pt(x, y + 2, C.n0);
  }
  // l'anneau du dossier, en bois courbé
  for (let a = 0; a < Math.PI * 2; a += .03) {
    const x = Math.round(cx + Math.cos(a) * 7), y = Math.round(ys - 24 + Math.sin(a) * 11);
    t.pt(x, y, Math.cos(a) < -.3 ? B(x, y, 140) : B(x, y, 80));
  }
  // assise cannée vue un peu d'en haut
  balayerEllipse(cx, ys, 14, 4, (y, a, b) => { for (let x = a; x <= b; x++) {
    const bord = x === a || x === b || y === ys - 4;
    t.pt(x, y, bord ? C.n0 : (Math.abs(x - a) < 2 || Math.abs(x - b) < 2) ? B(x, y, 120) : (((x + y) & 1) ? C.k5 : C.k3));
  } });
  zone(t, cx - 13, ys + 3, cx + 13, ys + 5, (x, y) => y === ys + 5 ? C.n0 : B(x, y, y === ys + 3 ? 140 : 90));
  // pieds avant, un peu évasés, et l'anneau d'entretoise
  for (const s of [-1, 1]) for (let y = ys + 6; y <= SOL + 7; y++) {
    const xp = cx + s * 12 + Math.round(s * (y - ys) * .06) - (s > 0 ? 1 : 0);
    t.pt(xp - 1, y, C.n0); t.pt(xp, y, B(xp, y, 140)); t.pt(xp + 1, y, B(xp, y, 76)); t.pt(xp + 2, y, C.n0);
  }
  for (let x = cx - 11; x <= cx + 11; x++) { const k = (x - cx) / 11, y = Math.round(SOL - 6 + (1 - k * k) * 2); t.pt(x, y, B(x, y, 110)); t.pt(x, y + 1, C.n0); }

  // L'ACCORDÉON, debout sur l'assise, calé contre le dossier
  const ax0 = cx - 16, ax1 = cx + 15, ay1 = ys - 2, ay0 = ay1 - 23;
  for (let y = ay0; y <= ay1; y++) for (let x = ax0; x <= ax1; x++) {
    const i = x - ax0, j = y - ay0;
    let c;
    if (x === ax0 || x === ax1 || y === ay0 || y === ay1) c = C.n0;
    else if (i <= 12) {
      // côté chant : clavier piano, coffre de celluloïd rouge nacré, grille
      if (i >= 1 && i <= 4 && j >= 2 && j <= 21) {
        const touche = (j - 2) % 3 === 2;
        c = touche ? C.m0 : (i === 4 ? C.m1 : C.m3);
        if (i <= 2 && (j - 2) % 6 > 2 && (j - 2) % 6 < 5) c = C.n0;      // touches noires
      } else if (i === 5) c = C.n0;
      else if (j < 5) c = ((i + j) & 1) ? C.c4 : C.c1;                     // grille chromée
      else {
        const n = bruit(x * .5, y * .5, 69);
        c = n > .78 ? C.q5 : n > .66 ? C.q4 : (i > 10 ? C.o1 : i === 6 ? C.o3 : C.q1);   // nacre
      }
    } else if (i <= 20) {
      // soufflet : plis noirs, coins de laiton
      const pli = (i - 13) & 1;
      c = (j <= 1 || j >= 21) ? ((i & 1) ? C.c4 : C.c2) : pli ? C.z1 : C.n1;
      if (!pli && (j % 4 === 0)) c = C.z0;
    } else {
      // côté basses : coffre rouge et boutons nacrés en quinconce
      c = i === 21 ? C.n0 : i > 28 ? C.o1 : C.q1;
      if (i >= 22 && i <= 28 && j >= 4 && j <= 20 && ((i - 22) % 3 === 0) && ((j + ((i - 22) % 6 ? 1 : 0)) % 3 === 0)) c = C.m3;
    }
    t.pt(x, y, c);
  }
  // reflet de la lampe sur le celluloïd, sangle de cuir
  t.vl(ax0 + 7, ay0 + 6, ay0 + 13, C.q5);
  for (let j = 0; j < 14; j++) { t.pt(ax1 + 1, ay0 + 4 + j, C.b3); t.pt(ax1 + 2, ay0 + 5 + j, C.b1); }
  t.hl(ax0 + 22, ax0 + 27, ay0 - 1, C.b3); t.pt(ax0 + 24, ay0 - 2, C.c3);
}

// La porte basse de la cave, cintrée, entrouverte : un rai de lumière.
const CAVE = { x0: 1064, x1: 1108, y0: 198, y1: SOL };
const CAVE_R = (CAVE.x1 - CAVE.x0) / 2, CAVE_CX = (CAVE.x0 + CAVE.x1) / 2, CAVE_YA = CAVE.y0 + CAVE_R;
const RAI = { x: CAVE.x0 + 3 };          // la fente, côté gauche (gonds à droite)
let RAI_SOL = null;                       // [indices, couleur allumée, couleur éteinte]
function dansCave(x, y) { return y >= CAVE_YA ? (x >= CAVE.x0 && x <= CAVE.x1 && y < CAVE.y1) : Math.hypot(x - CAVE_CX, y - CAVE_YA) <= CAVE_R; }
function cave(t) {
  const { x0, x1, y1 } = CAVE, cx = CAVE_CX, ya = CAVE_YA, r = CAVE_R;
  // arc de voussoirs de brique et jambages de pierre
  for (let y = CAVE.y0 - 8; y < y1; y++) for (let x = x0 - 8; x <= x1 + 8; x++) {
    if (dansCave(x, y)) continue;
    const dd = y >= ya ? Math.max(x0 - x, x - x1, 0) : Math.hypot(x - cx, y - ya) - r;
    if (dd > 7) continue;
    const l = lumMur(x, y);
    let c;
    if (dd > 6.2) c = C.n0;
    else if (y < ya) {
      const a = Math.atan2(y - ya, x - cx), seg = Math.floor((a + Math.PI) / Math.PI * 9);
      const fr = (a + Math.PI) / Math.PI * 9 - seg;
      if (fr < .12) c = C.j1;
      else { const v = 118 + (hacher(seg, 0, 70) - .5) * 40 - dd * 4; const [rr, g, b] = eclairer(v, v * .38, v * .27, l); c = BRIQUE.tramer(rr, g, b, x, y, 2.4); }
    } else {
      const bloc = Math.floor((y - ya) / 11);
      if ((y - ya) % 11 === 0) c = C.j1;
      else { const v = 120 + (hacher(bloc, x > cx ? 1 : 0, 71) - .5) * 30 - dd * 6 + (fbm(x * .2, y * .2, 2, 72) - .5) * 20; const [rr, g, b] = eclairer(v, v * .86, v * .7, l); c = CLAIR.tramer(rr, g, b, x, y, 2); }
    }
    t.pt(x, y, c);
  }
  // le battant : planches de chêne noirci, ferrures
  for (let y = CAVE.y0; y < y1; y++) for (let x = x0; x <= x1; x++) {
    if (!dansCave(x, y)) continue;
    const l = lumMur(x, y) * .85;
    const pl = Math.floor((x - x0) / 8), p = (x - x0) % 8;
    let c = p === 0 ? C.n0 : bois(x, y * 2 + pl * 23, (p === 1 ? 70 : 54) + hacher(pl, 1, 73) * 14, l, .8, 73);
    // bord intérieur ombré sous l'arc
    const dd = y >= ya ? Math.min(x - x0, x1 - x) : r - Math.hypot(x - cx, y - ya);
    if (dd < 2) c = C.n0;
    t.pt(x, y, c);
  }
  // pentures (gonds à droite), clous
  for (const yp of [ya + 4, y1 - 16]) {
    zone(t, x0 + 12, yp, x1 - 1, yp + 2, (x, y) => y === yp ? C.z1 : y === yp + 2 ? C.n0 : C.z0);
    for (let x = x0 + 15; x < x1 - 2; x += 7) t.pt(x, yp + 1, C.w1);
    balayerDisque(x0 + 12, yp + 1, 2, (y, a, b) => t.hl(a, b, y, C.z0));
  }
  // anneau de tirage
  for (let a = 0; a < Math.PI * 2; a += .2) t.pt(Math.round(x0 + 11 + Math.cos(a) * 3), Math.round(ya + 28 + Math.sin(a) * 3), Math.sin(a) < 0 ? C.z1 : C.n0);
  // le battant est entrouvert : par la fente, l'escalier de la cave éclairé
  for (let y = CAVE.y0; y < y1; y++) {
    if (!dansCave(RAI.x, y)) continue;
    const marche = y > y1 - 30 && ((y1 - y) % 7) < 2;
    t.pt(RAI.x - 2, y, C.n0); t.pt(RAI.x - 1, y, marche ? C.a3 : C.l1); t.pt(RAI.x, y, C.l2); t.pt(RAI.x + 1, y, marche ? C.a2 : C.l1); t.pt(RAI.x + 2, y, C.n0);
  }
  // seuil de pierre, filet de lumière dessous
  zone(t, x0 - 6, y1 - 3, x1 + 6, y1 + 1, (x, y) => y === y1 - 3 ? C.k5 : y === y1 + 1 ? C.n0 : C.k3);
  t.hl(RAI.x - 1, RAI.x + 10, y1 - 3, C.a3);
  // halo chaud sur le mur et sur le battant, autour de la fente
  for (let y = CAVE.y0 - 4; y < y1; y++) for (let x = x0 - 14; x <= RAI.x + 14; x++) {
    if (Math.abs(x - RAI.x) < 3) continue;
    const k = .34 * Math.exp(-((x - RAI.x) ** 2) / 40);
    t.teinte(x, y, PAL, C.a3, k);
  }
  // le rai s'allonge sur le carrelage, vers nous, en s'élargissant
  const idx = [], on = [], off = [];
  for (let y = y1 + 2; y < y1 + 110; y++) {
    const k = (y - y1) / 110;
    const xa = RAI.x - 2 - (y - y1) * .42, xb = RAI.x + 2 + (y - y1) * .2;
    for (let x = Math.floor(xa); x <= Math.ceil(xb); x++) {
      const bord = Math.min(x - xa, xb - x) / Math.max(1, (xb - xa) * .5);
      const f = .42 * (1 - k) * lisse(0, .35, bord);
      if (f < .03) continue;
      const i = y * W + x;
      idx.push(i); off.push(t.px[i]);
      t.px[i] = PAL.teinter(t.px[i], k < .3 ? C.l1 : C.a4, f, x, y);
      on.push(t.px[i]);
    }
  }
  RAI_SOL = [Uint32Array.from(idx), Uint32Array.from(on), Uint32Array.from(off)];
  // la pancarte au-dessus : PRIVÉ — CAVE À BIÈRE
  const px0 = 1056, px1 = 1116, py0 = 168, py1 = 187;
  t.ligne(px0 + 6, py0, cx, py0 - 8, C.z0); t.ligne(px1 - 6, py0, cx, py0 - 8, C.z0); t.pt(cx, py0 - 9, C.c3);
  zone(t, px0, py0, px1, py1, (x, y) => {
    const bord = Math.min(x - px0, px1 - x, y - py0, py1 - y);
    if (bord === 0) return C.n0;
    if (bord === 1) return bois(x, y, 130, lumMur(x, y), .3, 74);
    return bois(x, y * 3, 92, lumMur(x, y), .9, 74);
  });
  texte(t, 'PRIVE !', cx - (largeur('PRIVE !') >> 1), py0 + 3, 1, C.o3, C.n0);
  texte(t, 'CAVE A BIERE', cx - (largeur('CAVE A BIERE') >> 1), py0 + 11, 1, C.m2, C.n0);
}

// Les fûts couchés, empilés en pyramide sur un madrier (OBSTACLE).
function fut(t, cx, cy, R, graine, marque) {
  // le corps du fût, qui fuit derrière le fond : on en voit le dessus
  for (let y = cy - R - 8; y <= cy; y++) for (let x = cx - R; x <= cx + R; x++) {
    const dc = Math.hypot(x - cx, y - (cy - 7));
    if (dc > R - .5 || Math.hypot(x - cx, y - cy) <= R + .3) continue;
    const l = lumMur(x, y - 30) * 1.15;
    let c;
    if (dc > R - 1.5) c = C.n0;
    else if (Math.abs(y - (cy - R - 3.5) - Math.abs(x - cx) * .1) < 1.1) c = C.z0;          // cercle de fer
    else c = (x - cx + 100) % 6 === 0 ? C.b1 : bois(x, y * 2, 108 + hacher(Math.floor((x - cx + 100) / 6), graine, 75) * 26, l, .5, 75);
    t.pt(x, y, c);
  }
  // le fond : bout des douves en couronne, puis les planches du fond en retrait
  for (let y = cy - R; y <= cy + R; y++) for (let x = cx - R; x <= cx + R; x++) {
    const d = Math.hypot(x - cx, y - cy);
    if (d > R + .3) continue;
    const l = lumMur(x, y - 30) * (1.15 - ((x - cx) + (y - cy)) / (R * 4.5));
    let c;
    if (d > R - .8) c = C.n0;
    else if (d > R - 4.5) {
      const a = Math.atan2(y - cy, x - cx), s = Math.floor((a + Math.PI) / (Math.PI * 2) * 22), fr = (a + Math.PI) / (Math.PI * 2) * 22 - s;
      c = fr < .14 ? C.b1 : bois(x * 2, y * 2, 132 + hacher(s, graine, 76) * 30, l, .4, 76);
    } else if (d > R - 5.6) c = C.n1;
    else {
      const pl = Math.floor((y - cy + R) / 8);
      c = (y - cy + R) % 8 === 0 ? C.b1 : bois(x * .4, y * 4 + pl * 17, 84 + hacher(pl, graine, 77) * 16, l, .9, 77);
      if (d > R - 7.5 && (y - cy) > 0) c = PAL.teinter(c, C.n0, .35, x, y);   // ombre du jable
    }
    t.pt(x, y, c);
  }
  // cercle de fer juste derrière la couronne (on le voit sur le haut)
  for (let x = cx - R + 3; x <= cx + R - 3; x++) { const y = Math.round(cy - Math.sqrt(Math.max(0, R * R - (x - cx) ** 2)) - 1); if (y < cy - 6) t.pt(x, y, (x & 3) ? C.z1 : C.z0); }
  if (marque) texte(t, marque, cx - (largeur(marque) >> 1), cy - 2, 1, C.w2);
}
function futs(t) {
  const y0 = 313;
  // ombre au sol, sous le madrier
  for (let y = y0 + 5; y < y0 + 12; y++) for (let x = 1102; x < W; x++) t.teinte(x, y, PAL, C.n0, .6 - (y - y0 - 5) * .07);
  // ombre portée sur le mur derrière la pyramide
  for (let y = 216; y < SOL; y++) for (let x = 1100; x < 1112; x++) t.teinte(x, y, PAL, C.n0, .4 * (1 - (x - 1100) / 12));
  fut(t, 1154, 253, 22, 1, 'ICHI');
  fut(t, 1130, 291, 22, 2, 'XXX');
  fut(t, 1176, 291, 22, 3, null);
  // robinet de laiton du fût de droite, goutte figée, marque à la craie
  t.hl(1174, 1180, 296, C.c4); t.hl(1174, 1180, 297, C.c1); t.vl(1176, 298, 301, C.c3); t.pt(1176, 302, C.a3);
  texte(t, '1 AN', 1169, 282, 1, C.w2);
  // cales de bois sous les fûts du bas
  for (const xc of [1108, 1152, 1197]) balayerPoly([[xc - 5, y0], [xc + 5, y0], [xc, y0 - 6]], (y, a, b) => { for (let x = a; x <= b; x++) t.pt(x, y, x === a || x === b ? C.n0 : bois(x, y, 120, lumMur(x, y - 40), .4, 78)); });
  // le madrier
  zone(t, 1104, y0, W - 1, y0 + 5, (x, y) => {
    const l = lumMur(x, 250);
    if (y === y0 || y === y0 + 5 || x === 1104) return C.n0;
    if (y === y0 + 1) return bois(x, y, 150, l, .3, 79);
    return bois(x * .3, y * 3, 84, l, .8, 79);
  });
}
// Une affiche de bal musette, punaisée au-dessus des fûts.
function affiche(t) {
  const x0 = 1128, x1 = 1180, y0 = 96, y1 = 168;
  for (let y = y0 + 2; y <= y1 + 3; y++) for (let x = x0 - 3; x < x0; x++) t.teinte(x, y, PAL, C.n0, .35);
  zone(t, x0, y0, x1, y1, (x, y) => {
    // papier jauni, gondolé, coin du bas déchiré
    if (x > x1 - (y - y1 + 9) && y > y1 - 9) return 0;
    const n = fbm(x * .12, y * .12, 3, 80);
    const l = lumMur(x, y) * (.9 + n * .2);
    const v = 170 + (n - .5) * 40 - (x === x0 || y === y0 ? 40 : 0);
    const [r, g, b] = eclairer(v, v * .86, v * .62, l);
    return SEPIA.tramer(r, g, b, x, y, 1.6);
  });
  const m = x => ((x0 + x1) >> 1) - (largeur(x) >> 1);
  texte(t, 'GRAND', m('GRAND'), y0 + 5, 1, C.o1);
  texte(t, 'BAL', m('BAL') - 5, y0 + 12, 2, C.o2, C.o1);
  texte(t, 'MUSETTE', m('MUSETTE'), y0 + 25, 1, C.o1);
  // un accordéon dessiné à l'encre
  zone(t, ((x0 + x1) >> 1) - 9, y0 + 34, ((x0 + x1) >> 1) + 9, y0 + 46, (x, y) => {
    const i = x - (((x0 + x1) >> 1) - 9);
    if (i < 6) return i === 0 || y === y0 + 34 || y === y0 + 46 ? C.s0 : C.o2;
    if (i < 12) return (i & 1) ? C.s0 : C.s2;
    return i === 18 || y === y0 + 34 || y === y0 + 46 ? C.s0 : C.o2;
  });
  texte(t, 'SAMEDI', m('SAMEDI'), y0 + 51, 1, C.s0);
  texte(t, 'BIERE 2 F', m('BIERE 2 F'), y0 + 59, 1, C.s1);
  // punaises
  for (const [x, y] of [[x0 + 2, y0 + 2], [x1 - 2, y0 + 2], [x0 + 2, y1 - 2]]) { t.pt(x, y, C.c4); t.pt(x + 1, y + 1, C.c1); }
}

// ---------------------------------------------------------------------------
// La plinthe et le carrelage
// ---------------------------------------------------------------------------
const VY = -520, BU = 17.2, AV = 22000;
// Colonne de carreaux sous le pixel x. Jusqu'à x = 720, la perspective
// d'origine (point de fuite à 480). Au-delà, les joints se redressent
// doucement (vers des joints qui reculent droit, largeur du rang y = 430) :
// sans ça, à 1200 px, ils se coucheraient à 45°. Le redressement est réparti
// sur 480 px pour que les carreaux ne s'étirent pas.
const DREF = 430 - VY;
function solU(x, d) {
  const uo = (x - 480) * BU / d + 100;
  if (x <= 720) return uo;
  const ur = (x - 480) * BU / DREF + 100;
  return uo + (ur - uo) * .75 * lisse(720, 1200, x);
}
function carrelage(t) {
  for (let y = SOL; y < H; y++) {
    const d = y - VY, v = AV / d, pv = d * d / AV;
    for (let x = 0; x < W; x++) {
      const u = solU(x, d);
      const du = x < 720 ? BU / d : solU(x + 1, d) - u;
      const iu = Math.floor(u), iv = Math.floor(v), fu = u - iu, fv = v - iv;
      const l = lumSol(x, y);
      const joint = fu < 1.2 * du || fv * pv < 1.1;
      const damier = (iu + iv) & 1;
      // usure : là où l'on passe, le motif part, le ciment gris remonte
      const passage = Math.exp(-((x - 480) ** 2) / (2 * 300 * 300)) * lisse(SOL, SOL + 120, y);
      const us = fbm(u * .9 + 3, v * 1.6, 4, 40);
      const use = lisse(.56, .74, us * .9 + passage * .18);
      const h = hacher(iu, iv, 41);
      let c;
      if (joint) {
        const vv = 40 * l + 8;
        c = CLAIR.tramer(vv, vv * .82, vv * .64, x, y, 2);
      } else {
        // écornures dans les coins
        const coin = (fu < .08 || fu > .92) && (fv < .1 || fv > .9) && h < .35;
        const g = (bruit(u * 9, v * 9, 42) - .5) * 12;
        let r, gg, b;
        if (damier) { const vv = 126 + (h - .5) * 16 + g; r = vv; gg = vv * .8; b = vv * .56; }
        else { const vv = 100 + (h - .5) * 14 + g; r = vv; gg = vv * .38; b = vv * .28; }
        // usure : le motif pâlit vers le gris du ciment
        const gris = 100 + g;
        const ku = coin ? .9 : use * .55;
        r += (gris - r) * ku; gg += (gris * .88 - gg) * ku; b += (gris * .74 - b) * ku;
        // fissure qui traverse certains carreaux
        if (h > .96 && Math.abs((fu - .2) - (fv - .1) * .8 + Math.sin(fv * 9) * .05) < .022) { r *= .45; gg *= .45; b *= .45; }
        // biseau des carreaux : arête claire en haut
        if (fv > .92) { r *= 1.1; gg *= 1.1; b *= 1.1; }
        const [er, eg, eb] = eclairer(r, gg, b, l * 1.05, 0);
        c = (damier || ku > .5 ? CLAIR : SANG).tramer(er, eg, eb, x, y, 2.4);
      }
      t.px[y * W + x] = c;
    }
  }
  // sciure répandue près du comptoir
  for (let i = 0; i < 400; i++) {
    const x = 360 + Math.floor(hacher(i, 1, 43) * 440), y = SOL + Math.floor(hacher(i, 2, 43) ** 2 * 50);
    t.pt(x, y, hacher(i, 3, 43) < .5 ? C.k6 : C.k5);
  }
  // flaque de bière renversée sous les pompes, capsules, mégots
  for (let y = SOL + 14; y < SOL + 40; y++) for (let x = 380; x < 500; x++) {
    const d = Math.hypot((x - 438) / 56, (y - SOL - 26) / 11) + (fbm(x * .08, y * .2, 2, 45) - .5) * .6;
    if (d < 1) t.px[y * W + x] = d > .85 ? PAL.teinter(t.px[y * W + x], C.a1, .5, x, y) : PAL.teinter(t.px[y * W + x], (x + y * 3) % 23 < 2 ? C.a4 : C.a2, .55, x, y);
  }
  for (let i = 0; i < 26; i++) {
    const x = 60 + Math.floor(hacher(i, 1, 46) * 840), y = SOL + 12 + Math.floor(hacher(i, 2, 46) * 230);
    if (hacher(i, 3, 46) < .6) { t.hl(x, x + 2, y, C.c3); t.pt(x + 1, y - 1, C.c4); t.pt(x + 1, y + 1, C.c1); }
    else { t.hl(x, x + 3, y, C.m2); t.pt(x + 4, y, C.a2); }
  }
  // ombre de contact au pied du mur
  for (let y = SOL; y < SOL + 6; y++) for (let x = 0; x < W; x++) t.teinte(x, y, PAL, C.n0, .45 - (y - SOL) * .07);
}
function plinthe(t) {
  zone(t, 0, SOL - 10, W - 1, SOL - 1, (x, y) => {
    if (t.px[y * W + x] && (x >= CPT.x0 - 6 && x <= CPT.x1 + 6)) return 0;
    if ((x >= PORTE.x0 && x <= PORTE.x1)) return 0;
    if (x >= CAVE.x0 - 6 && x <= CAVE.x1 + 6) return 0;
    if (y === SOL - 10) return C.n0;
    if (y === SOL - 9) return bois(x, y, 140, lumMur(x, y), .2);
    return bois(x, y, 60, lumMur(x, y), .6, 44);
  });
}

// ---------------------------------------------------------------------------
// Le fond fixe
// ---------------------------------------------------------------------------
let FOND = null;
let SOMBRES = null;      // pour chaque lampe : [indices, couleurs atténuées]
function peindreFond() {
  const t = new Toile(W, H);
  mur(t);
  plafond(t);
  carrelage(t);
  plinthe(t);
  porte(t);
  pilier(t);
  photos(t);
  flechettes(t);
  queues(t);
  billard(t);
  vitrail(t);
  tonneaux(t);
  javelot(t);
  affiche(t);
  cave(t);
  chaise(t);
  futs(t);
  arriereBar(t);
  comptoir(t);
  pompes(t);
  vitrine(t);
  houblon(t);
  for (const L of LAMPES) halo(t, L, 1);
  for (const L of LAMPES) suspension(t, L);
  // une chaleur douce sur toute la salle autour de la chope sacrée
  const V = VITRINE, cx = (V.x0 + V.x1) >> 1;
  for (let y = V.y0 - 30; y < CPT.y + 40; y++) for (let x = cx - 80; x < cx + 80; x++) {
    if (x >= V.x0 && x <= V.x1 && y >= V.y0 && y < V.y1) continue;
    const d = Math.hypot(x - cx, (y - 160) * 1.1);
    t.teinte(x, y, PAL, C.a3, .22 * Math.exp(-d * d / (2 * 40 * 40)));
  }
  // vignettage des coins hauts
  for (let y = 0; y < SOL; y++) for (let x = 0; x < W; x++) {
    const k = Math.max(0, (x < 480 ? (480 - x) / 480 : (x - 480) / 720) ** 3 * .5 + (1 - y / 160) * .2 - .1);
    if (k > 0) t.teinte(x, y, PAL, C.n0, k);
  }
  // versions atténuées des zones éclairées, pour le vacillement
  SOMBRES = LAMPES.map(L => {
    const idx = [], col = [];
    for (let y = Math.max(0, L.y - 60); y < Math.min(H, L.y + 120); y++) for (let x = Math.max(0, L.x - 110); x <= Math.min(W - 1, L.x + 110); x++) {
      const d = Math.hypot(x - L.x, (y - L.y) * .9);
      const k = .5 * Math.exp(-d * d / (2 * 55 * 55));
      if (k < .08) continue;
      const i = y * W + x;
      idx.push(i); col.push(PAL.teinter(t.px[i], C.n0, k, x, y));
    }
    return [Uint32Array.from(idx), Uint32Array.from(col)];
  });
  FOND = t;
}

// ---------------------------------------------------------------------------
// Ce qui bouge
// ---------------------------------------------------------------------------
export function creer() {
  if (!FOND) peindreFond();
  const t = new Toile(W, H);
  const SPOUT = { x: POMPES[1] - 7, y: 187 };

  function image(temps) {
    t.copier(FOND);

    // Les lampes vacillent : de temps en temps une baisse brève, et parfois
    // un vrai clignotement.
    LAMPES.forEach((L, i) => {
      const n = Math.floor(temps * 14);
      const tombe = hacher(n, i, 50) < .035 || (i === 2 && (Math.floor(temps * 14) % 97) < 4 && hacher(Math.floor(temps * 14 / 97), i, 51) < .6);
      if (tombe) {
        const [idx, col] = SOMBRES[i];
        for (let k = 0; k < idx.length; k++) t.px[idx[k]] = col[k];
        t.hl(L.x - 1, L.x + 1, L.y + 2, C.l1); t.pt(L.x, L.y + 3, C.a3);
      } else if (hacher(n, i, 52) < .3) t.pt(L.x, L.y + 3, C.l2);
    });

    // Pluie dehors : derrière la porte ouverte et derrière le vitrail.
    for (let k = 0; k < 70; k++) {
      const x0 = hacher(k, 0, 53) * 140, sp = 360 + hacher(k, 1, 53) * 140;
      const y = ((temps * sp + hacher(k, 2, 53) * 400) % 220) + 40;
      const x = Math.round((k < 28 ? OUV.x0 + 2 + x0 % (OUV.x1 - OUV.x0 - 4) : VITRAIL.x0 + 13 + x0 % (VITRAIL.x1 - VITRAIL.x0 - 26)) - (y - 40) * .12);
      for (let j = 0; j < 6; j++) {
        const yy = Math.round(y + j), xx = Math.round(x + j * .12);
        if (k < 28 ? (xx > OUV.x0 && xx < OUV.x1 && yy > PORTE.y0 && yy < SOL - 3) : MASQUE_VITRE[yy * W + xx]) t.teinte(xx, yy, PAL, C.v5, .5);
      }
    }
    // Gouttes qui ruissellent sur le verre du vitrail.
    for (let k = 0; k < 14; k++) {
      const x = VITRAIL.x0 + 14 + Math.floor(hacher(k, 3, 54) * (VITRAIL.x1 - VITRAIL.x0 - 28));
      const v = 14 + hacher(k, 4, 54) * 26;
      const ph = (temps * v + hacher(k, 5, 54) * 300) % 200;
      const y = VITRAIL.y0 + 50 + Math.floor(ph);
      for (let j = 0; j < 9; j++) {
        const yy = y - j, xx = x + Math.round(Math.sin((yy + k * 13) * .15) * 1);
        if (!MASQUE_VITRE[yy * W + xx]) continue;
        t.px[yy * W + xx] = j === 0 ? C.v6 : PAL.teinter(t.px[yy * W + xx], C.v5, .45 - j * .04, xx, yy);
      }
      if (MASQUE_VITRE[y * W + x + 1]) t.pt(x + 1, y, C.v4);
    }

    // La pompe n°2 fuit : la mousse gonfle au bec, goutte, et coule sur le
    // comptoir jusque dans le vide.
    const ph = temps % 2.4;
    const boule = 1 + Math.round(Math.min(1, ph / 1.6) * 2);
    balayerDisque(SPOUT.x, SPOUT.y + boule, boule, (y, a, b) => { for (let x = a; x <= b; x++) t.pt(x, y, x === a ? C.m3 : C.m2); });
    if (ph > 1.6) {
      const k = (ph - 1.6) / .8, y = Math.round(SPOUT.y + 3 + k * k * 12);
      t.pt(SPOUT.x, y, C.m3); t.pt(SPOUT.x, y + 1, C.m2);
    }
    // flaque de mousse sur l'égouttoir qui déborde le long de la façade
    const coule = 8 + Math.round(((temps * 6) % 50));
    t.hl(SPOUT.x - 4, SPOUT.x + 5, 199, C.m2); t.hl(SPOUT.x - 2, SPOUT.x + 3, 198, C.m3);
    for (let j = 0; j < coule; j++) {
      const y = CPT.y + 5 + j;
      if (y >= SOL - 10) break;
      const x = SPOUT.x - 1 + (j > 20 ? 1 : 0);
      const ond = Math.round(Math.sin(j * .35 + temps * 2) * .6);
      t.pt(x + ond, y, j % 7 === 0 ? C.m3 : C.m2); t.pt(x + 1 + ond, y, j % 5 === 2 ? C.m2 : C.m3); if ((j & 3) === 0) t.pt(x + 2 + ond, y, C.m1);
    }
    const goutteY = CPT.y + 5 + coule;
    if (goutteY < SOL - 10) { t.pt(SPOUT.x - 1, goutteY, C.m3); t.pt(SPOUT.x, goutteY + 1, C.m2); }

    // Fumée de la pipe : un filet qui monte en ondulant, se défait en volutes.
    for (let s = 0; s < 120; s += 1) {
      const sv = s + ((temps * 14) % 9);
      const y = Math.round(PIPE.y - 7 - sv);
      const x = Math.round(PIPE.x + Math.sin(sv * .07 - temps * 1.7) * sv * .14 + Math.sin(sv * .23 + temps) * 1.5 + sv * .12);
      const k = .5 * (1 - sv / 125);
      if (k <= 0) continue;
      if (((sv + Math.floor(temps * 14)) % 9) < 2 && s > 20) continue;
      t.teinte(x, y, PAL, C.m1, k);
      if (s > 30) t.teinte(x + 1, y, PAL, C.m1, k * .6);
      if (s > 70) t.teinte(x - 1, y - 1, PAL, C.m0, k * .5);
    }
    // braise de la pipe
    t.pt(PIPE.x - 1, PIPE.y - 6, Math.sin(temps * 3) > 0 ? C.o3 : C.a3);

    // Balancier de l'horloge.
    const { x: hx, y: hy } = HORLOGE;
    const ang = Math.sin(temps * Math.PI) * .32;
    const bx = Math.round(hx + Math.sin(ang) * 26), by = Math.round(hy + 18 + Math.cos(ang) * 26);
    t.ligne(hx, hy + 18, bx, by, C.c2);
    balayerDisque(bx, by, 3, (y, a, b) => { t.hl(a, b, y, C.c3); t.pt(a, y, C.c4); });

    // La chope sacrée scintille : quelques éclats d'or tournent autour.
    const V = VITRINE, cx = (V.x0 + V.x1) >> 1;
    for (let k = 0; k < 6; k++) {
      const a = temps * .8 + k * 1.047;
      const x = Math.round(cx - 2 + Math.cos(a) * 30), y = Math.round(158 + Math.sin(a) * 26);
      const on = Math.sin(temps * 5 + k * 2) > .2;
      if (!on) continue;
      t.pt(x, y, C.c5); t.teinte(x - 1, y, PAL, C.c4, .6); t.teinte(x + 1, y, PAL, C.c4, .6); t.teinte(x, y - 1, PAL, C.c4, .6); t.teinte(x, y + 1, PAL, C.c4, .6);
    }

    // La cave : l'ampoule d'en bas frémit, et de temps en temps quelqu'un
    // passe dans l'escalier — son ombre bouche la fente et éteint le rai.
    const pc = temps % 7.3;
    const ombre = pc > 5.3 && pc < 6.1;
    const frem = hacher(Math.floor(temps * 10), 7, 56) < .12;
    if (ombre || frem) {
      const [idx, on, off] = RAI_SOL;
      if (ombre) for (let k = 0; k < idx.length; k++) t.px[idx[k]] = off[k];
      else for (let k = 0; k < idx.length; k += 2) t.px[idx[k]] = off[k];
      // l'ombre descend la fente de haut en bas
      const yo = CAVE.y0 + Math.round((pc - 5.3) / .8 * (CAVE.y1 - CAVE.y0 + 40)) - 20;
      for (let y = CAVE.y0; y < CAVE.y1; y++) {
        if (!dansCave(RAI.x, y)) continue;
        const noir = ombre && Math.abs(y - yo) < 26;
        t.pt(RAI.x - 1, y, noir ? C.n1 : C.a2); t.pt(RAI.x, y, noir ? C.a0 : C.l1); t.pt(RAI.x + 1, y, noir ? C.n1 : C.a2);
      }
      if (ombre) t.hl(RAI.x - 1, RAI.x + 10, CAVE.y1 - 3, C.k3);
    }
    return t;
  }
  return { image };
}
