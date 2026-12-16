// ---------------------------------------------------------------------------
// LE SOMMET DU LABO DE DUCOE BUE — chapitre 4 « Le Projet Alphonse », salle 5,
// l'arène du boss final. Le dernier étage du labo du singe savant fou : un
// grand dôme d'observation ouvert sur un ciel noir, la machine « Nuit
// Éternelle » (un orbe noir-violet dans un anneau de bronze), des paillasses
// couvertes de bananes et d'éprouvettes, et une BOULE À FACETTES HEXTECH qui
// pend du dôme et jette des taches de couleur qui courent sur le sol.
// (Le boss plonge la salle dans le noir par moments : c'est le moteur qui
// s'en charge ; ici, l'état normal.)
//
// LUMIÈRE (déclarée d'abord) :
//  - la boule à facettes hextech (x 300, y 92) : la lumière qui BOUGE ; un
//    cœur cyan, et quatorze taches de couleur (cyan, magenta, or, vert,
//    violet) qui tournent sur le sol et le bas des murs, avec leurs rayons ;
//  - l'orbe de la Nuit Éternelle (x 640, y 140) : une lueur VIOLETTE qui
//    pulse, qui borde l'anneau et teinte le sol devant la machine ;
//  - le ciel du dôme : presque noir, quelques étoiles, aucune lune (elle a
//    déjà été éteinte) ;
//  - deux lampes de paillasse, vertes, sur les éprouvettes.
// Le reste de la salle est sombre exprès : un sol noir et lisse pour que
// les taches de la boule claquent.
//
// MATIÈRES : verre du dôme en losanges et nervures d'acier, tôle noire
// bleutée des murs, bronze et or de l'anneau, cristal hextech (cyan) de la
// boule et des runes, ténèbres liquides de l'orbe, carrelage noir verni,
// paillasses en résine noire, verre des éprouvettes, bananes (jaunes, tachées,
// des peaux par terre), câbles épais.
//
// Plan : dôme de x 60 à 900, sommet y 0, naissance y 232 ; boule à facettes
// pendue en x 300 (chaîne depuis y 0) ; machine : anneau centré (640, 140)
// rayon 104, socle 560-720 × 228-262 ; paillasses 24-214 et 790-950 (plateau
// y 190) ; sol 250-600. Pas de sortie : c'est la dernière salle (SORTIE
// exporté à null).
// ---------------------------------------------------------------------------
import { Toile, Palette, fbm, hacher, lisse, balayerDisque, balayerEllipse, glyphes3x5 } from '../../render/pixelart.js';

export const BORNES = [50, 262, 910, 588];
export const SORTIE = null;
export const OBSTACLES = [[566, 254, 714, 270]];   // le socle de la machine

const W = 960, H = 600;
const SOL = 250;
const YH = -300;

const PAL = new Palette({
  k: '#030308',
  // Structure : noir bleuté, violet sombre
  n0: '#07070f', n1: '#0e0e1c', n2: '#17172c', n3: '#232340', n4: '#323258', n5: '#4a4a78', n6: '#6c6ca0',
  // Ciel
  c0: '#020208', c1: '#06061a', c2: '#0c0c2a', e1: '#6a78b8', e2: '#c8d4ff', e3: '#ffffff',
  // Orbe et violet
  v0: '#12041e', v1: '#2a0a46', v2: '#4e1a80', v3: '#8a3ad0', v4: '#c47cff', v5: '#ecc8ff',
  // Hextech
  h1: '#0a3a4e', h2: '#1488a8', h3: '#3ae0ff', h4: '#bff8ff',
  // Bronze, or
  o1: '#3e260c', o2: '#70461a', o3: '#a8702a', o4: '#e0aa44', o5: '#ffe28a',
  // Bananes
  y1: '#5a4410', y2: '#a8861c', y3: '#e8c42c', y4: '#fff07a', y5: '#3a2a10',
  // Taches de la boule
  m1: '#ff4ad8', g1: '#5aff8a', vb: '#ffffff'
});
const C = PAL.c;
const STRUCT = PAL.sous(['k', 'n0', 'n1', 'n2', 'n3', 'n4', 'n5', 'n6']);
const CIEL = PAL.sous(['c0', 'c1', 'c2', 'n1', 'n2', 'v0', 'v1']);
const BRONZE = PAL.sous(['k', 'o1', 'o2', 'o3', 'o4', 'o5']);
const ORBE = PAL.sous(['k', 'v0', 'v1', 'v2', 'v3', 'v4', 'v5']);

// ---------------------------------------------------------------------------
// Outils
// ---------------------------------------------------------------------------
function texte(t, s, x, y, c, ech = 1, ombre = 0) {
  if (ombre) glyphes3x5(s, (gx, gy) => t.rect(x + gx * ech + 1, y + gy * ech + 1, ech, ech, ombre));
  return glyphes3x5(s, (gx, gy) => t.rect(x + gx * ech, y + gy * ech, ech, ech, c)) * ech;
}
const largeurTexte = (s, ech = 1) => glyphes3x5(s, () => {}) * ech;
function solXZ(x, y) { const D = y - YH; return [(x - 480) * 852 / D, 51000 / D]; }
function halo(t, cx, cy, r, cible, k, ey = 1) {
  for (let y = Math.max(0, Math.floor(cy - r / ey)); y < Math.min(H, cy + r / ey); y++) for (let x = Math.max(0, Math.floor(cx - r)); x <= Math.min(W - 1, cx + r); x++) {
    const d = Math.hypot(x - cx, (y - cy) * ey) / r;
    if (d < 1) t.teinte(x, y, PAL, cible, k * (1 - d) * (1 - d));
  }
}
const DOME = { cx: 480, cy: 232, rx: 420, ry: 232 };
const dansDome = (x, y) => y < DOME.cy && ((x - DOME.cx) / DOME.rx) ** 2 + ((y - DOME.cy) / DOME.ry) ** 2 < 1;
const BOULE = { x: 300, y: 100, r: 28 };
const ORB = { x: 640, y: 140, r: 50, ra: 104 };
function lumV(x, y) { return Math.exp(-(((x - ORB.x) / 170) ** 2 + ((y - ORB.y - 40) / 150) ** 2)); }

// ---------------------------------------------------------------------------
// Le dôme : ciel noir, étoiles, verre en losanges, nervures
// ---------------------------------------------------------------------------
const ETOILES = [];
function peindreDome(t) {
  for (let y = 0; y < SOL; y++) for (let x = 0; x < W; x++) {
    if (dansDome(x, y)) {
      const n = fbm(x * .008, y * .012, 3, 3);
      let v = 20 + (n - .5) * 22 + y * .06 + lumV(x, y) * 20;
      // une brume violette qui s'enroule vers l'orbe
      if (fbm(x * .015 + y * .01, y * .02, 3, 4) > .6) v += 10;
      t.px[y * W + x] = CIEL.tramer(v * .8, v * .6, v * 1.6, x, y, 1.6);
    } else {
      // la tôle du mur hors du dôme : panneaux, tuyaux
      const px = x % 60, py = y % 46;
      let v = 46 + (fbm(x * .03, y * .03, 2, 5) - .5) * 14 + lumV(x, y) * 30;
      if (px === 0 || py === 0) v -= 20; else if (px === 1 || py === 1) v += 16;
      if (y > 226) v = y === 227 ? 90 : 30;
      t.px[y * W + x] = STRUCT.tramer(v * .85, v * .85, v * 1.15, x, y, 2);
    }
  }
  for (let i = 0; i < 420; i++) {
    const x = Math.floor(hacher(i, 0, 6) * W), y = Math.floor(hacher(i, 1, 6) * 220);
    if (!dansDome(x, y)) continue;
    const h = hacher(i, 2, 6), c = h < .2 ? C.e3 : h < .55 ? C.e2 : C.e1;
    t.pt(x, y, c);
    ETOILES.push([x, y, hacher(i, 3, 6) * 6.3]);
  }
  // les nervures : des méridiens qui convergent vers le haut, et des
  // parallèles ; un reflet sur le verre à gauche
  for (let y = 0; y < DOME.cy; y++) {
    const q = Math.sqrt(Math.max(0, 1 - ((y - DOME.cy) / DOME.ry) ** 2));
    for (let m = -6; m <= 6; m++) {
      const x = Math.round(DOME.cx + Math.sin(m / 6 * Math.PI / 2) * DOME.rx * q);
      t.pt(x, y, C.n4); t.pt(x + 1, y, C.n2);
    }
  }
  for (const yy of [60, 128, 186]) {
    const q = Math.sqrt(Math.max(0, 1 - ((yy - DOME.cy) / DOME.ry) ** 2)) * DOME.rx;
    for (let x = Math.round(DOME.cx - q); x <= DOME.cx + q; x++) { t.pt(x, yy, C.n4); t.pt(x, yy + 1, C.n1); }
  }
  for (let y = 30; y < 200; y++) for (let k = 0; k < 3; k++) {
    const x = Math.round(150 + (y - 30) * .25 + k * 7);
    if (dansDome(x, y) && (y + k * 13) % 50 < 34) t.teinte(x, y, PAL, C.e1, .3 - k * .08);
  }
  // l'arc du dôme : un épais cerclage d'acier, rivets
  for (let a = 0; a <= 1800; a++) {
    const an = Math.PI * a / 1800;
    for (let e = 0; e < 8; e++) {
      const x = Math.round(DOME.cx - Math.cos(an) * (DOME.rx + e)), y = Math.round(DOME.cy - Math.sin(an) * (DOME.ry + e));
      t.pt(x, y, e === 0 ? C.n6 : e === 7 ? C.k : e < 3 ? C.n4 : C.n3);
    }
    if (a % 60 === 0) t.pt(Math.round(DOME.cx - Math.cos(an) * (DOME.rx + 4)), Math.round(DOME.cy - Math.sin(an) * (DOME.ry + 4)), C.n6);
  }
  // corniche au pied du dôme
  for (let y = 228; y < SOL; y++) for (let x = 0; x < W; x++) t.pt(x, y, y === 228 ? C.n5 : y < 232 ? C.n3 : C.n1);
}

// ---------------------------------------------------------------------------
// La machine « Nuit Éternelle » : socle, câbles, anneau de bronze à runes
// (l'orbe et les runes vivent dans image())
// ---------------------------------------------------------------------------
const RUNES = [];
function peindreMachine(t) {
  const { x: ox, y: oy, ra } = ORB;
  // les câbles qui sortent du socle et rampent vers les murs
  for (const [ex, ey, ep] of [[960, 214, 6], [920, 246, 5], [470, 244, 4]]) {
    for (let k = 0; k <= 60; k++) {
      const q = k / 60, x = ox + (ex - ox) * q, y = 250 + (ey - 250) * q + Math.sin(q * Math.PI) * 10;
      for (let e = 0; e < ep; e++) t.pt(Math.round(x), Math.round(y) + e - (ep >> 1), e === 0 ? C.n4 : e === ep - 1 ? C.k : C.n2);
    }
  }
  // l'anneau : un tore de bronze, éclairé d'en haut à gauche et de violet dedans
  for (let y = oy - ra - 16; y <= oy + ra + 16; y++) for (let x = ox - ra - 16; x <= ox + ra + 16; x++) {
    const d = Math.hypot(x - ox, y - oy);
    if (d < ra - 12 || d > ra + 12) continue;
    const e = (d - ra) / 12;                                    // -1 dedans, +1 dehors
    const an = Math.atan2(y - oy, x - ox);
    let v = 110 + Math.sqrt(Math.max(0, 1 - e * e)) * 60 - Math.sin(an + .8) * 40;
    if (e < -.6) v += 40;                                        // la lèvre intérieure prend le violet
    if (Math.abs(e) > .9) v = 20;
    let c = BRONZE.tramer(v * 1.2, v * .85, v * .45, x, y, 2);
    if (e < -.7 && e > -.9) c = C.v3;
    // les gorges
    if (Math.abs(e) < .12) c = C.o1;
    t.pt(x, y, c);
  }
  for (let i = 0; i < 16; i++) {
    const an = i / 16 * Math.PI * 2;
    RUNES.push({ x: Math.round(ox + Math.cos(an) * (ra + 6)), y: Math.round(oy + Math.sin(an) * (ra + 6)), ph: i * .4 });
  }
  // les quatre pinces qui tiennent l'anneau
  for (const an of [Math.PI * .75, Math.PI * .25, -Math.PI * .5]) {
    const x = Math.round(ox + Math.cos(an) * (ra + 18)), y = Math.round(oy + Math.sin(an) * (ra + 18));
    t.rect(x - 7, y - 7, 15, 15, C.k); t.rect(x - 6, y - 6, 13, 13, C.n3); t.rect(x - 5, y - 5, 11, 3, C.n5);
    balayerDisque(x, y + 1, 2, (yy, a, b) => { for (let xx = a; xx <= b; xx++) t.pt(xx, yy, C.h3); });
  }
  // le socle
  for (let y = 228; y < 266; y++) {
    const w = 80 - Math.round((266 - y) * .3);
    for (let x = ox - w; x <= ox + w; x++) {
      const u = (x - ox) / w;
      let v = 60 + (1 - u * u) * 30 - u * 14 + (y === 228 ? 60 : 0) + ((y - 228) % 12 === 0 ? -20 : 0);
      v += lumV(x, y) * 30;
      t.pt(x, y, Math.abs(u) > .97 ? C.k : STRUCT.tramer(v * .9, v * .85, v * 1.2, x, y, 2));
    }
  }
  t.rect(ox - 50, 238, 100, 13, C.k); t.rect(ox - 49, 239, 98, 11, C.o2); t.hl(ox - 49, ox + 48, 239, C.o4);
  const s = 'NUIT ETERNELLE'; texte(t, s, ox - (largeurTexte(s) >> 1), 242, C.k);
}

// ---------------------------------------------------------------------------
// Les paillasses : résine noire, bananes, éprouvettes, un portrait
// ---------------------------------------------------------------------------
const EPROUVETTES = [];
// Une banane : un croissant épais, jaune, bout noir, tige verte-brune.
function banane(t, x, y, an, s = 1) {
  const L = 13 * s;
  for (let k = -L; k <= L; k++) {
    const q = k / L, ep = Math.max(1, Math.round((1 - q * q * .7) * 3.2 * s));
    const cx = x + Math.cos(an) * k - Math.sin(an) * (q * q - .3) * 6 * s, cy = y + Math.sin(an) * k + Math.cos(an) * (q * q - .3) * 6 * s;
    for (let e = -ep; e <= ep; e++) {
      let c = e <= -ep + 1 ? C.y4 : e >= ep - 1 ? C.y2 : C.y3;
      if (Math.abs(q) > .88) c = q > 0 ? C.y5 : C.y1;
      if (e === ep || e === -ep) c = C.y1;
      if (hacher(k, e, 9) < .04) c = C.y5;               // tache de mûre
      t.pt(Math.round(cx - Math.sin(an) * e), Math.round(cy + Math.cos(an) * e), c);
    }
  }
}
function peindrePaillasses(t) {
  for (const [x0, x1] of [[24, 214], [790, 950]]) {
    for (let y = 190; y < SOL + 6; y++) for (let x = x0; x <= x1; x++) {
      let v = y < 196 ? (y === 190 ? 110 : 60) : 30 + ((x - x0) % 48 === 0 ? -10 : 0) + ((y - 196) % 28 === 0 ? 20 : 0);
      t.pt(x, y, STRUCT.tramer(v * .85, v * .85, v * 1.15, x, y, 2));
    }
    for (let x = x0 + 20; x < x1; x += 48) t.rect(x, 210, 10, 2, C.n5);   // poignées des tiroirs
  }
  // à gauche : un régime de bananes, un support à éprouvettes, un bec
  for (let i = 0; i < 4; i++) banane(t, 48 + i * 10, 176 - (i & 1) * 3, -.25 + i * .12, 1.3);
  t.rect(56, 166, 8, 5, C.y1);
  t.rect(100, 160, 70, 4, C.n4); t.rect(100, 182, 70, 4, C.n4); t.vl(102, 160, 190, C.n4); t.vl(167, 160, 190, C.n4);
  const liquides = [C.g1, C.v4, C.y3, C.h3, C.m1, C.g1];
  for (let i = 0; i < 6; i++) {
    const x = 108 + i * 10, niv = 166 + Math.floor(hacher(i, 0, 11) * 10);
    for (let y = 152; y < 186; y++) { const dans = y >= niv; t.pt(x, y, dans ? liquides[i] : C.n5); t.pt(x + 1, y, dans ? liquides[i] : C.n3); t.pt(x + 2, y, dans ? C.n1 : C.n2); }
    t.hl(x - 1, x + 3, 152, C.n6);
    t.pt(x, niv, C.e3);
    EPROUVETTES.push({ x, niv, c: liquides[i] });
  }
  // une lampe de paillasse, bras articulé, abat-jour vert
  t.ligne(196, 190, 190, 150, C.n4); t.ligne(190, 150, 170, 132, C.n4);
  for (let k = 0; k < 10; k++) t.hl(160 - k, 176 + k * .4, 132 + k, k === 0 ? C.g1 : C.n3);
  halo(t, 160, 160, 70, C.g1, .2, 1.2);
  // à droite : un ordinateur, une pile de bananes, une cage à souris vide
  t.rect(800, 132, 62, 50, C.k); t.rect(803, 135, 56, 40, C.h1);
  texte(t, 'NUIT', 812, 142, C.h3); texte(t, '99%', 812, 152, C.h3);
  t.rect(824, 182, 14, 8, C.n3);
  // un régime pendu à un crochet
  t.vl(915, 70, 120, C.n5); t.rect(912, 118, 7, 6, C.y1);
  for (let i = 0; i < 5; i++) banane(t, 915 + (i - 2) * 8, 140 + Math.abs(i - 2) * 3, Math.PI / 2 + (i - 2) * .35, 1.3);
  for (let i = 0; i < 3; i++) banane(t, 884 + i * 14, 182, .1 - i * .1, 1.1);
  // le portrait : « EMPLOYÉ DU MOIS » (un singe en blouse)
  t.rect(824, 52, 56, 70, C.o2); t.rect(827, 55, 50, 64, C.n2);
  balayerDisque(852, 84, 16, (y, a, b) => { for (let x = a; x <= b; x++) t.pt(x, y, C.o2); });
  balayerEllipse(852, 90, 11, 9, (y, a, b) => { for (let x = a; x <= b; x++) t.pt(x, y, C.o4); });
  for (const s of [-1, 1]) { balayerDisque(852 + s * 17, 80, 5, (y, a, b) => { for (let x = a; x <= b; x++) t.pt(x, y, C.o2); }); t.pt(852 + s * 17, 80, C.o4); }
  t.pt(847, 86, C.k); t.pt(857, 86, C.k); t.hl(848, 856, 94, C.o1);
  for (const s of [-1, 1]) balayerDisque(852 + s * 6, 86, 4, (y, a, b) => { t.pt(a, y, C.h3); t.pt(b, y, C.h3); });
  balayerEllipse(852, 116, 18, 12, (y, a, b) => { for (let x = a; x <= b; x++) if (y < 119) t.pt(x, y, x === 852 ? C.n4 : C.e2); });
  texte(t, 'EMPLOYE', 838, 124, C.o5); texte(t, 'DU MOIS', 838, 130, C.o5);
}

// ---------------------------------------------------------------------------
// Le sol : carrelage noir verni, reflets de la machine, peaux de banane
// ---------------------------------------------------------------------------
function peindreSol(t) {
  for (let y = SOL; y < H; y++) for (let x = 0; x < W; x++) {
    const [X, Z] = solXZ(x, y);
    const tx = ((X % 52) + 52) % 52, tz = ((Z % 4.8) + 4.8) % 4.8;
    let v = 30 + (hacher(Math.floor(X / 52), Math.floor(Z / 4.8), 21) - .5) * 10;
    if (tx < 852 / (y - YH) * 1.2 || tz < .12) v = 16;
    else if (tz < .3) v += 12;
    t.px[y * W + x] = STRUCT.tramer(v * .9, v * .85, v * 1.25, x, y, 2);
  }
  // le reflet violet de la machine dans le sol verni (renversé, tremblé)
  for (let y = SOL + 2; y < 420; y++) for (let x = ORB.x - 120; x <= ORB.x + 120; x++) {
    const sy = 2 * SOL - y + Math.round(Math.sin(y * .5) * 1.5);
    if (sy < 0 || sy >= SOL) continue;
    const d = Math.hypot(x - ORB.x, sy - ORB.y);
    if (d < ORB.ra + 12 && d > ORB.ra - 12 && ((x + y) & 1)) t.teinte(x, y, PAL, C.o3, .35 * (1 - (y - SOL) / 170));
  }
  halo(t, ORB.x, SOL + 60, 220, C.v3, .35, 2);
  halo(t, ORB.x, SOL + 30, 110, C.v4, .25, 2.4);
  // peaux de banane
  for (const [px, py] of [[210, 430], [760, 520], [420, 330]]) {
    balayerEllipse(px, py + 7, 22, 4, (y, a, b) => { for (let x = a; x <= b; x++) t.teinte(x, y, PAL, C.k, .45); });
    for (let k = 0; k < 4; k++) {
      const an = (k - 1.5) * .95 + (k > 1 ? .3 : -.3);
      for (let r = 0; r < 16; r++) {
        const x = Math.round(px + Math.sin(an) * r * 1.2), y = Math.round(py + 3 + Math.cos(an) * r * .35 + (r > 8 ? (r - 8) * .3 : 0));
        for (let e = -2; e <= 1; e++) t.pt(x + (Math.abs(an) > .5 ? 0 : e), y + (Math.abs(an) > .5 ? e : 0), r > 13 ? C.y5 : e === -2 ? C.y4 : e === 1 ? C.y2 : C.y3);
      }
    }
    balayerEllipse(px, py, 5, 6, (y, a, b) => { for (let x = a; x <= b; x++) t.pt(x, y, x < px ? C.y4 : C.y3); });
    t.rect(px - 1, py - 8, 3, 3, C.y1);
  }
}

// ---------------------------------------------------------------------------
// Ce qui bouge
// ---------------------------------------------------------------------------
// L'orbe : des ténèbres qui tournent, un bord qui pulse ; la mise en polaire
// est faite une fois.
let ORBE_PX = null;
function preparerOrbe() {
  ORBE_PX = [];
  const { x: ox, y: oy, r } = ORB;
  for (let y = oy - r; y <= oy + r; y++) for (let x = ox - r; x <= ox + r; x++) {
    const d = Math.hypot(x - ox, y - oy) / r;
    if (d > 1) continue;
    ORBE_PX.push([x, y, d, Math.atan2(y - oy, x - ox), fbm(x * .08, y * .08, 2, 31)]);
  }
}
function orbe(t, temps) {
  const p = .5 + .5 * Math.sin(temps * 1.8);
  for (const [x, y, d, an, n] of ORBE_PX) {
    const s = Math.sin(an * 3 + d * 9 - temps * 2.2 + n * 4);
    let v = 18 + (s > .6 ? 40 : s > .2 ? 18 : 0) * (1 - d * .5) + Math.pow(d, 6) * (90 + p * 90);
    if (d < .25) v = 8;
    t.px[y * W + x] = ORBE.tramer(v * .8, v * .3, v * 1.3, x, y, 2);
  }
  // l'éclat d'en haut à gauche, et des filaments qui s'échappent
  t.pt(ORB.x - 22, ORB.y - 26, C.v5); t.pt(ORB.x - 21, ORB.y - 26, C.v4); t.pt(ORB.x - 22, ORB.y - 25, C.v4);
  for (let i = 0; i < 6; i++) {
    const q = (temps * .5 + i / 6) % 1, an = i * 1.05 + Math.sin(temps * .7 + i) * .4;
    const rr = ORB.r + q * 46;
    const x = Math.round(ORB.x + Math.cos(an) * rr), y = Math.round(ORB.y + Math.sin(an) * rr);
    t.pt(x, y, q < .5 ? C.v4 : C.v3); if (q < .3) t.pt(x + 1, y, C.v3);
  }
  // les runes de l'anneau s'allument en vague
  for (let i = 0; i < RUNES.length; i++) {
    const R = RUNES[i], on = Math.sin(temps * 3 - R.ph) > .3;
    t.rect(R.x - 1, R.y - 1, 3, 3, on ? C.h3 : C.h1);
    if (on) t.pt(R.x, R.y, C.h4);
  }
}
// La boule à facettes hextech : sphère de facettes qui tourne, cerclage d'or,
// cœur cyan ; ses taches de couleur courent sur le sol et les murs.
const COULEURS = ['h3', 'm1', 'o4', 'g1', 'v4', 'h4', 'm1'];
const TACHES = [];
for (let i = 0; i < 16; i++) TACHES.push({ c: COULEURS[i % COULEURS.length], a: hacher(i, 0, 41) * 6.3, r: .25 + hacher(i, 1, 41) * .75, v: .35 + hacher(i, 2, 41) * .3, f: 1 + hacher(i, 3, 41) * 2 });
function boule(t, temps) {
  const { x: bx, y: by, r } = BOULE;
  // la chaîne, et le halo cyan autour de la boule
  for (let y = by - 50; y < by + 50; y += 2) for (let x = bx - 60; x < bx + 60; x += 2) { const d = Math.hypot(x - bx, y - by) / 60; if (d < 1 && d > .45) t.teinte(x + ((y >> 1) & 1), y, PAL, C.h3, .4 * (1 - d) * (.8 + .2 * Math.sin(temps * 6))); }
  for (let y = 0; y < by - r; y++) t.pt(bx, y, (y >> 1) & 1 ? C.o2 : C.o4);
  // les taches, d'abord : sur le sol (ellipses aplaties) et sur les murs
  for (let i = 0; i < TACHES.length; i++) {
    const T = TACHES[i], an = T.a + temps * T.v * (i & 1 ? 1 : -1);
    // position sur une couronne autour du pied de la boule, déformée par la
    // perspective du sol
    const R = 120 + T.r * 420 + Math.sin(temps * T.f + i) * 30;
    const sx = bx + 180 + Math.cos(an) * R, sy = 400 + Math.sin(an) * R * .38;
    const surSol = sy > SOL + 4;
    const y = surSol ? sy : SOL - 30 + Math.sin(an) * 60;
    const s = surSol ? .5 + (sy - SOL) / 300 : .7;
    const rx = 38 * s, ry = surSol ? 13 * s : 18 * s;
    const coul = C[T.c];
    for (let yy = Math.floor(y - ry); yy <= y + ry; yy++) {
      if (yy < 0 || yy >= H) continue;
      for (let xx = Math.floor(sx - rx); xx <= sx + rx; xx++) {
        if (xx < 0 || xx >= W) continue;
        const d = ((xx - sx) / rx) ** 2 + ((yy - y) / ry) ** 2;
        if (d < .18) t.pt(xx, yy, (xx + yy) & 1 ? C.vb : coul);
        else if (d < 1) t.teinte(xx, yy, PAL, coul, .85 * (1 - d * .7));
      }
    }
    // le rayon qui va de la boule à la tache, en pointillé
    if (i % 2 === 0) {
      const L = Math.hypot(sx - bx, y - by), n = Math.floor(L / 3);
      for (let k = 3; k < n; k++) {
        if ((k + Math.floor(temps * 20)) % 4) continue;
        const q = k / n;
        t.teinte(Math.round(bx + (sx - bx) * q), Math.round(by + (y - by) * q), PAL, coul, .25);
      }
    }
  }
  // la sphère : facettes en latitude/longitude qui défilent
  const rot = temps * 1.4;
  for (let y = by - r; y <= by + r; y++) for (let x = bx - r; x <= bx + r; x++) {
    const u = (x - bx) / r, v = (y - by) / r, d2 = u * u + v * v;
    if (d2 > 1) continue;
    const z = Math.sqrt(1 - d2), lat = Math.asin(v), lon = Math.atan2(u, z) + rot;
    const fi = Math.floor(lat * 7), fj = Math.floor(lon * 7 / Math.cos(lat * .9));
    const lat0 = ((lat * 7) % 1 + 1) % 1, lon0 = ((lon * 7 / Math.cos(lat * .9)) % 1 + 1) % 1;
    const h = hacher(fi, ((fj % 44) + 44) % 44, 42);
    let c;
    if (lat0 < .12 || lon0 < .12) c = C.n1;
    else if (h > .9) c = C.e3;
    else if (h > .7) c = C[COULEURS[Math.floor(h * 97) % COULEURS.length]];
    else { const l = 40 + h * 60 + z * 40 - u * 30 - v * 30; c = l > 110 ? C.h4 : l > 80 ? C.h3 : l > 55 ? C.h2 : C.h1; }
    t.pt(x, y, c);
  }
  // le cerclage d'or et la capsule
  for (let x = bx - r; x <= bx + r; x++) { const q = (x - bx) / r, yy = by + Math.round(Math.sqrt(Math.max(0, 1 - q * q)) * 3); t.pt(x, yy, C.o4); t.pt(x, yy + 1, C.o2); }
  t.rect(bx - 5, by - r - 4, 11, 5, C.o2); t.hl(bx - 5, bx + 5, by - r - 4, C.o5);
  // un éclat qui scintille
  const e = Math.floor(temps * 6) % 5;
  const ex = bx - 10 + e * 4, ey = by - 8 + (e & 1) * 6;
  t.pt(ex, ey, C.e3); t.pt(ex - 1, ey, C.h4); t.pt(ex + 1, ey, C.h4); t.pt(ex, ey - 1, C.h4); t.pt(ex, ey + 1, C.h4);
}
function etoiles(t, temps) {
  for (let i = 0; i < ETOILES.length; i += 2) {
    const [x, y, ph] = ETOILES[i];
    const v = Math.sin(temps * 1.7 + ph * 3);
    if (v < -.5) t.pt(x, y, C.c2); else if (v > .9) t.pt(x, y, C.e3);
  }
}
// Les éprouvettes bouillonnent
function bulles(t, temps) {
  for (let i = 0; i < EPROUVETTES.length; i++) {
    const E = EPROUVETTES[i];
    for (let b = 0; b < 2; b++) {
      const q = (temps * (1 + i * .2) + b * .5) % 1, y = Math.round(184 - q * (184 - E.niv));
      t.pt(E.x + (b & 1), y, C.e3);
    }
    if (Math.sin(temps * 4 + i) > .7) t.pt(E.x + 1, E.niv - 1, E.c);
  }
}

let FOND = null;
function peindreFond() {
  const t = new Toile(W, H);
  peindreDome(t);
  peindreSol(t);
  peindreMachine(t);
  peindrePaillasses(t);
  halo(t, ORB.x, ORB.y, 190, C.v3, .22, 1);
  // vignette sombre : la salle est noire, ce sont les lumières qui la font
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const k = lisse(.6, 1.2, Math.hypot((x - 480) / 520, (y - 300) / 330)) * .45;
    if (k > .05) t.teinte(x, y, PAL, C.n0, k);
  }
  preparerOrbe();
  FOND = t;
}

export function creer() {
  if (!FOND) peindreFond();
  const t = new Toile(W, H);
  function image(temps) {
    t.copier(FOND);
    etoiles(t, temps);
    orbe(t, temps);
    bulles(t, temps);
    boule(t, temps);
    return t;
  }
  return { image };
}
