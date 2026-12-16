// ---------------------------------------------------------------------------
// LE LABO POULET — chapitre 4 « Le Projet Alphonse », salle 4.
// L'intérieur du labo high-tech de la base polaire, juste après le sort de
// magie de rue : tous les serveurs et les ordinateurs sont devenus du POULET
// FRIT. Baies de serveurs en panure dorée, pilons qui pendent des chemins de
// câbles, un écran qui dégouline de sauce, l'unité centrale devenue un grand
// seau rayé rempli de morceaux, de la vapeur, des miettes partout, et des
// voyants qui clignotent encore, enfoncés dans la chapelure.
//
// LUMIÈRE (déclarée d'abord) :
//  - trois rampes de néons au plafond : un BLANC-BLEU froid de labo, qui
//    tombe d'en haut ; il éclaire le dessus de tout et pose trois flaques
//    froides sur le carrelage ; la rampe de droite grésille ;
//  - le poulet lui-même : la panure est chaude, DORÉE ; elle renvoie la
//    lumière et dore le mur et le sol autour d'elle ;
//  - l'écran : un bleu électrique, sous la sauce ;
//  - les voyants (vert, rouge, bleu) piqués dans la panure ;
//  - au-dessus de l'ascenseur : une flèche verte.
//
// MATIÈRES : panure croustillante (bosses, creux, grains), chair et os des
// pilons, sauce barbecue brillante, carrelage blanc de labo à joints gris,
// tôle bleu clair des murs, chemins de câbles en acier galvanisé, plastique
// rayé du seau (rayures bleu labo et blanc : pas de marque), verre de l'écran,
// vapeur.
//
// Plan : plafond 0-30 (néons x 120, 470, 780), chemin de câbles y 34-42 de
// x 0 à 800, pilons qui pendent dessous ; baies de serveurs 40-170 et
// 190-320 (y 64-250) ; le seau-unité centrale 380-570 (y 74-250, morceaux
// empilés au-dessus) ; le bureau et l'écran 600-790 (écran 618-770 × 92-182) ;
// l'ascenseur, la sortie, 834-930 × 94-250 ; sol carrelé 250-600.
// SORTIE : l'ascenseur ; SORTIE [834, 206, 930, 242] en centre de perso
// (convention des chapitres), BORNES en pieds.
// ---------------------------------------------------------------------------
import { Toile, Palette, fbm, hacher, lisse, balayerDisque, balayerEllipse, glyphes3x5 } from '../../render/pixelart.js';

export const BORNES = [50, 256, 910, 588];
export const SORTIE = [834, 206, 930, 242];

const W = 960, H = 600;
const SOL = 250;
const YH = -300;

const PAL = new Palette({
  k: '#06070c',
  // Labo : tôle bleu clair, carrelage
  l0: '#0e1420', l1: '#1a2434', l2: '#2a3a50', l3: '#405670', l4: '#5e7a94', l5: '#86a2b8', l6: '#b4cad8', l7: '#e0ecf2', l8: '#ffffff',
  // Panure
  p0: '#2a1206', p1: '#552609', p2: '#843f12', p3: '#b0621c', p4: '#d48a2a', p5: '#ebb044', p6: '#f8d67a', p7: '#fff0b8',
  // Sauce
  s1: '#2e0a06', s2: '#5e1608', s3: '#982c14', s4: '#d05a2c', s5: '#ff9a6a',
  // Os, chair
  o1: '#7a6a4c', o2: '#c4b690', o3: '#f6ecd0',
  // Voyants
  v1: '#12401a', v2: '#3cf060', r1: '#4a0a0a', r2: '#ff3a2a', c1: '#0a2a4a', c2: '#3aa8ff', c3: '#a8e4ff',
  // Rayures du seau
  b1: '#1a3c6a', b2: '#2e64a8', b3: '#5a94d8'
});
const C = PAL.c;
const LABO = PAL.sous(['k', 'l0', 'l1', 'l2', 'l3', 'l4', 'l5', 'l6', 'l7', 'l8']);
const PANE = PAL.sous(['p0', 'p1', 'p2', 'p3', 'p4', 'p5', 'p6', 'p7']);
const SAUCE = PAL.sous(['s1', 's2', 's3', 's4', 's5']);
const OS = PAL.sous(['o1', 'o2', 'o3', 'p3']);
const RAYE = PAL.sous(['k', 'b1', 'b2', 'b3', 'l6', 'l7', 'l8']);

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
const NEONS = [120, 470, 780];
// la lumière froide qui tombe des néons (0..1)
function lumN(x, y) { let k = 0; for (const n of NEONS) k += Math.exp(-(((x - n) / 160) ** 2)) * (1 - lisse(30, 260, y) * .5); return Math.min(1.2, k); }

// La panure : des bosses croustillantes, des creux sombres, des grains clairs.
// nx, ny : la normale grossière (pour éclairer d'en haut à gauche).
function panure(x, y, nx = 0, ny = -1, lum = 1, graine = 1) {
  const n = fbm(x * .09, y * .09, 3, graine);
  const b = fbm(x * .26 + 11, y * .26, 2, graine + 1);
  let v = 112 + (n - .5) * 70;
  if (b > .62) v += 46 + (b - .62) * 140;          // bosse
  else if (b < .36) v -= 40;                       // creux
  if (hacher(x, y, graine + 2) < .03) v += 60;     // grain de chapelure
  v *= (.8 - ny * .25 - nx * .15) * lum;
  return PANE.tramer(v * 1.18, v * .8, v * .34, x, y, 2);
}

// ---------------------------------------------------------------------------
// Plafond, néons, murs
// ---------------------------------------------------------------------------
function peindreMur(t) {
  for (let y = 0; y < SOL; y++) for (let x = 0; x < W; x++) {
    let v;
    if (y < 30) {
      v = 40 + (y % 10 === 0 ? -16 : 0) + ((x % 80) === 0 ? -16 : 0);
    } else {
      const px = x % 96, py = (y - 30) % 70;
      v = 120 + (fbm(x * .02, y * .03, 2, 3) - .5) * 14 + lumN(x, y) * 50 - (y - 30) * .12;
      if (px === 0 || py === 0) v -= 40; else if (px === 1 || py === 1) v += 26;
      if (y > 226) v = y === 227 ? 160 : 70;                  // plinthe
    }
    t.px[y * W + x] = LABO.tramer(v * .8, v * .92, v * 1.06, x, y, 2);
  }
  for (const n of NEONS) {
    t.rect(n - 70, 14, 140, 12, C.k); t.rect(n - 69, 15, 138, 10, C.l3);
    t.rect(n - 66, 17, 132, 5, C.l8); t.hl(n - 66, n + 65, 22, C.l6);
    halo(t, n, 40, 180, C.l7, .18, 2.2);
  }
  // le chemin de câbles : une gouttière d'acier, des câbles... et du poulet
  for (let x = 0; x < 806; x++) {
    for (let y = 34; y < 44; y++) {
      let v = y === 34 ? 200 : y === 43 ? 40 : 120 - (y - 34) * 6;
      if (x % 40 < 2) v -= 30;
      t.pt(x, y, LABO.tramer(v * .9, v * .95, v, x, y, 2));
    }
  }
  for (const sx of [60, 300, 540, 780]) { t.vl(sx, 26, 34, C.l2); t.vl(sx + 1, 26, 34, C.l5); }
  // ce qui dépasse du chemin : des « câbles » devenus des frites, de la panure
  for (let x = 4; x < 800; x += 3) {
    if (hacher(x, 0, 5) < .55) continue;
    const L = 3 + Math.floor(hacher(x, 1, 5) * 8);
    for (let k = 0; k < L; k++) { t.pt(x, 33 - k, k === L - 1 ? C.p6 : C.p5); t.pt(x + 1, 33 - k, C.p3); }
  }
  // affiche : NE PAS MANGER LES SERVEURS
  t.rect(588, 50, 102, 30, C.k); t.rect(589, 51, 100, 28, C.l7); t.rect(589, 51, 100, 7, C.r2);
  texte(t, 'ATTENTION', 621, 52, C.l8);
  texte(t, 'NE PAS MANGER', 600, 61, C.l1);
  texte(t, 'LES SERVEURS', 603, 69, C.l1);
  // un ruban de chantier en travers de l'affiche, mangé
  for (let x = 586; x < 694; x++) { const y = Math.round(76 - (x - 586) * .08); t.pt(x, y, ((x >> 2) & 1) ? C.p5 : C.k); t.pt(x, y + 1, ((x >> 2) & 1) ? C.p4 : C.k); }
}

// ---------------------------------------------------------------------------
// Les baies de serveurs, en panure
// ---------------------------------------------------------------------------
const BAIES = [{ x0: 40, x1: 170, y0: 64, g: 11 }, { x0: 190, x1: 320, y0: 74, g: 21 }];
const VOYANTS = [];
function peindreBaies(t) {
  for (const B of BAIES) {
    const { x0, x1, y0, g } = B;
    for (let x = x0 - 4; x <= x1 + 4; x++) {
      // le bord irrégulier : la panure a gonflé
      const bord = Math.round((fbm(x * .2, g, 2, g + 3) - .5) * 8);
      const top = y0 + bord;
      for (let y = top; y < SOL + 2; y++) {
        const lx = Math.min(x - x0, x1 - x), dedans = lx >= -Math.round((fbm(y * .2, g, 2, g + 4) - .2) * 6);
        if (!dedans) continue;
        const ny = y - top < 6 ? -1 : 0, nx = x - x0 < 8 ? -1 : x1 - x < 8 ? 1 : 0;
        let c = panure(x, y, nx, ny, .9 + lumN(x, y) * .3, g);
        // les tiroirs (unités de la baie) : rainures sombres, lèvre dorée
        const u = (y - y0 - 10) % 24;
        if (y > y0 + 10 && x > x0 + 6 && x < x1 - 6) {
          if (u === 0) c = C.p0; else if (u === 1) c = C.p1; else if (u === 2) c = C.p6;
          // les grilles d'aération sont devenues des alvéoles de chapelure
          if (u > 8 && u < 18 && x > x0 + 40 && x < x1 - 14 && ((x >> 1) + (y >> 1)) % 3 === 0) c = C.p2;
        }
        t.pt(x, y, c);
      }
      t.pt(x, top - 1, C.p0);
    }
    // les voyants, enfoncés dans la panure, à gauche de chaque tiroir
    for (let y = y0 + 22; y < SOL - 10; y += 24) for (let k = 0; k < 3; k++) {
      const vx = x0 + 14 + k * 8, vy = y - 6;
      t.rect(vx - 1, vy - 1, 5, 4, C.p0);
      VOYANTS.push({ x: vx, y: vy, c: k === 0 ? 'v' : k === 1 ? (hacher(vx, vy, 7) < .5 ? 'r' : 'v') : 'c', ph: hacher(vx, vy, 8) * 6.3, vit: 2 + hacher(vx, vy, 9) * 6 });
    }
    // une étiquette en papier, à moitié panée
    t.rect(x1 - 46, y0 + 16, 32, 9, C.l7); for (let x = x1 - 46; x < x1 - 14; x++) if (hacher(x, 0, g) < .4) t.pt(x, y0 + 16 + Math.floor(hacher(x, 1, g) * 3), C.p4);
    texte(t, g === 11 ? 'SRV-A' : 'SRV-B', x1 - 44, y0 + 18, C.l2);
  }
}

// ---------------------------------------------------------------------------
// Le seau : l'unité centrale, rayée bleu labo et blanc, remplie de morceaux
// ---------------------------------------------------------------------------
const SEAU = { xc: 475, y0: 92, y1: SOL, rh: 96, rb: 74 };
function peindreSeau(t) {
  const { xc, y0, y1, rh, rb } = SEAU;
  for (let y = y0; y < y1; y++) {
    const p = (y - y0) / (y1 - y0), r = rh + (rb - rh) * p;
    for (let x = Math.round(xc - r); x <= Math.round(xc + r); x++) {
      const u = (x - xc) / r;                                  // -1..1 autour du seau
      const a = Math.asin(Math.max(-1, Math.min(1, u)));
      const raie = Math.floor((a + Math.PI / 2) / (Math.PI / 9)) & 1;
      let v = 150 - u * 50 + (1 - u * u) * 40 + lumN(x, y) * 20 - p * 30;
      if (Math.abs(u) > .94) v *= .55;
      let c = raie ? RAYE.tramer(v * .35, v * .6, v * 1.1, x, y, 2) : RAYE.tramer(v * .92, v * .96, v * 1.04, x, y, 2);
      if (y - y0 < 8) c = y - y0 < 2 ? C.l8 : y - y0 > 6 ? C.l3 : C.l6;   // le rebord
      t.pt(x, y, c);
    }
  }
  // le bandeau du milieu : un petit panneau de contrôle (qui a gardé ses voyants)
  const by = 160;
  for (let y = by; y < by + 40; y++) for (let x = xc - 54; x <= xc + 54; x++) {
    const u = (x - xc) / 54;
    let v = 70 - u * 20 + (y === by ? 80 : 0) + (y === by + 39 ? -30 : 0);
    t.pt(x, y, LABO.tramer(v * .8, v * .9, v * 1.05, x, y, 2));
  }
  t.rect(xc - 44, by + 6, 46, 14, C.k); t.rect(xc - 43, by + 7, 44, 12, C.c1);
  texte(t, 'CPU', xc - 40, by + 9, C.c3);
  for (let k = 0; k < 4; k++) VOYANTS.push({ x: xc + 12 + k * 9, y: by + 10, c: k & 1 ? 'r' : 'v', ph: k * 1.3, vit: 3 + k });
  texte(t, 'UNITE CENTRALE', xc - 26, by + 28, C.l6);
  // les morceaux empilés qui débordent : pilons, ailes, hauts de cuisse
  const MORCEAUX = [[-70, 6, 26, 16], [-40, -10, 24, 20], [-6, -22, 28, 22], [30, -8, 26, 20], [62, 4, 24, 15], [-22, 8, 22, 12], [12, 6, 26, 14], [46, 10, 20, 10], [-56, 12, 20, 10]];
  for (let i = 0; i < MORCEAUX.length; i++) {
    const [dx, dy, rx, ry] = MORCEAUX[i], cx = xc + dx, cy = y0 + dy;
    balayerEllipse(cx, cy, rx, ry, (y, a, b) => {
      for (let x = a; x <= b; x++) {
        if (y > y0 + 4) continue;
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        t.pt(x, y, x === a || x === b ? C.p1 : panure(x, y, nx, ny, 1.1, 30 + i));
      }
    });
  }
  // deux os qui dépassent
  for (const [ox, oy, sgn] of [[xc - 30, y0 - 30, -1], [xc + 40, y0 - 26, 1]]) {
    for (let k = 0; k < 14; k++) { const x = ox + sgn * Math.round(k * .5), y = oy - k; t.pt(x, y, C.o2); t.pt(x + 1, y, C.o3); t.pt(x - 1, y, C.o1); }
    const kx = ox + sgn * 7, ky = oy - 15;
    for (const d of [-2, 2]) balayerDisque(kx + d, ky, 3, (y, a, b) => { for (let x = a; x <= b; x++) t.pt(x, y, x < kx + d ? C.o3 : C.o2); });
  }
  // ombre au pied du seau
  balayerEllipse(xc, SOL + 4, rb + 14, 8, (y, a, b) => { for (let x = a; x <= b; x++) t.teinte(x, y, PAL, C.l1, .5); });
}

// ---------------------------------------------------------------------------
// Le bureau et l'écran, dégoulinant de sauce
// ---------------------------------------------------------------------------
const ECRAN = { x0: 618, x1: 770, y0: 92, y1: 182 };
const GOUTTES_ECRAN = [640, 666, 702, 744, 760];
function peindreBureau(t) {
  // le plateau du bureau (pané lui aussi) et ses pieds d'acier
  for (let y = 196; y < 206; y++) for (let x = 600; x <= 792; x++) t.pt(x, y, y === 196 ? C.p6 : panure(x, y, 0, y < 199 ? -1 : 1, 1, 41));
  for (const lx of [608, 784]) for (let y = 206; y < SOL + 2; y++) { t.pt(lx, y, C.l5); t.pt(lx + 1, y, C.l3); t.pt(lx + 2, y, C.l2); }
  // l'écran : un cadre de panure, la dalle bleue (le contenu bouge dans image())
  const E = ECRAN;
  for (let y = E.y0 - 8; y < E.y1 + 8; y++) for (let x = E.x0 - 8; x <= E.x1 + 8; x++) {
    if (x >= E.x0 && x <= E.x1 && y >= E.y0 && y < E.y1) continue;
    t.pt(x, y, panure(x, y, x < E.x0 ? -1 : x > E.x1 ? 1 : 0, y < E.y0 ? -1 : 1, 1, 42));
  }
  // le pied : un pilon planté à l'envers
  for (let y = E.y1 + 8; y < 196; y++) for (let x = 686; x <= 704; x++) t.pt(x, y, panure(x, y, (x - 695) / 9, 0, 1, 43));
  // la sauce : elle coule du haut du cadre en rideau, et en flaque sur le bureau
  for (let x = E.x0 - 8; x <= E.x1 + 8; x++) {
    const L = 4 + Math.round(fbm(x * .08, 1, 2, 44) * 14) + (GOUTTES_ECRAN.some(g => Math.abs(g - x) < 3) ? 22 : 0);
    for (let k = 0; k < L; k++) {
      const y = E.y0 - 9 + k, w = GOUTTES_ECRAN.some(g => Math.abs(g - x) < 3) && k > L - 6;
      t.pt(x, y, k === 0 ? C.s4 : (x + k) % 9 === 0 ? C.s5 : w ? C.s2 : C.s3);
    }
  }
  balayerEllipse(696, 197, 60, 3, (y, a, b) => { for (let x = a; x <= b; x++) t.pt(x, y, y < 197 ? C.s4 : C.s3); });
  t.hl(660, 680, 196, C.s5);
  // un clavier en croûte et une souris-aile
  for (let y = 188; y < 196; y++) for (let x = 630; x <= 676; x++) t.pt(x, y, ((x - 630) % 6 === 0 || (y - 188) % 4 === 0) ? C.p1 : panure(x, y, 0, -1, 1.15, 45));
  balayerEllipse(734, 191, 10, 5, (y, a, b) => { for (let x = a; x <= b; x++) t.pt(x, y, x === a || x === b ? C.p1 : panure(x, y, (x - 734) / 10, (y - 191) / 5, 1.1, 46)); });
  // un mug de café, intact, lui
  t.rect(762, 182, 14, 14, C.k); t.rect(763, 183, 12, 13, C.l7); t.vl(763, 183, 195, C.l8); t.rect(764, 184, 10, 2, C.s1);
  t.rect(776, 185, 3, 7, C.k); t.rect(776, 186, 2, 5, C.l6);
}

// ---------------------------------------------------------------------------
// L'ascenseur (la sortie) : portes d'acier, flèche vers le haut
// ---------------------------------------------------------------------------
const ASC = { x0: 834, x1: 930, y0: 94, y1: SOL };
function peindreAscenseur(t) {
  const A = ASC;
  for (let y = A.y0 - 10; y < A.y1; y++) for (let x = A.x0 - 10; x < A.x1 + 10; x++) {
    const cadre = x < A.x0 || x >= A.x1 || y < A.y0;
    let v;
    if (cadre) { v = 90 + (x < A.x0 ? -20 : x >= A.x1 ? 20 : 30); if (x === A.x0 - 10 || x === A.x1 + 9 || y === A.y0 - 10) v = 20; }
    else {
      const mid = (A.x0 + A.x1) >> 1;
      v = 140 + lumN(x, y) * 30 - Math.abs(x - mid) * .3 + ((x - A.x0) % 6 === 0 ? -14 : 0);
      if (x === mid || x === mid - 1) v = 30;
      if (x === mid + 1 || x === mid - 2) v = 210;
    }
    t.pt(x, y, LABO.tramer(v * .84, v * .92, v * 1.04, x, y, 2));
  }
  // une miette coincée dans la porte, et des traces de doigts gras
  for (let k = 0; k < 6; k++) { const y = 150 + k * 12; t.rect(880 - (k & 1), y, 3, 2, C.p4); }
  for (const [fx, fy] of [[858, 170], [864, 176], [900, 168], [906, 173]]) balayerEllipse(fx, fy, 3, 4, (y, a, b) => { for (let x = a; x <= b; x++) t.teinte(x, y, PAL, C.p5, .35); });
  // panneau de la flèche
  t.rect(866, 62, 32, 18, C.k); t.rect(867, 63, 30, 16, C.l1);
  // le bouton d'appel
  t.rect(938, 158, 12, 22, C.k); t.rect(939, 159, 10, 20, C.l5); balayerDisque(944, 165, 3, (y, a, b) => { for (let x = a; x <= b; x++) t.pt(x, y, C.v1); });
  texte(t, 'SOMMET', 860, 86 - 0, C.l7);
}

// ---------------------------------------------------------------------------
// Le sol : carrelage de labo, miettes, taches de graisse, une flaque de sauce
// ---------------------------------------------------------------------------
function peindreSol(t) {
  for (let y = SOL; y < H; y++) for (let x = 0; x < W; x++) {
    const [X, Z] = solXZ(x, y);
    const tx = ((X % 48) + 48) % 48, tz = ((Z % 4.4) + 4.4) % 4.4;
    let v = 190 + (fbm(X * .02, Z * .2, 2, 51) - .5) * 16 - lisse(SOL, H, y) * 40 + lumN(x, SOL) * 20;
    const jx = tx < 48 * 852 / (y - YH) / 48 * 1.2 + .6, jz = tz < .14;
    if (jx || jz) v -= 50;
    if (hacher(Math.floor(X / 48), Math.floor(Z / 4.4), 52) < .1) v -= 12;
    t.px[y * W + x] = LABO.tramer(v * .84, v * .92, v * 1.03, x, y, 2);
  }
  // la lueur dorée du poulet, et les flaques froides des néons
  for (const n of NEONS) halo(t, n, SOL + 60, 180, C.l8, .2, 2.2);
  for (const B of BAIES) halo(t, (B.x0 + B.x1) / 2, SOL + 20, 150, C.p5, .22, 2.6);
  halo(t, SEAU.xc, SOL + 20, 170, C.p5, .22, 2.6);
  // taches de graisse (dorées, translucides)
  for (let i = 0; i < 14; i++) {
    const x = 60 + hacher(i, 0, 53) * 840, y = 290 + hacher(i, 1, 53) * 280, r = 8 + hacher(i, 2, 53) * 18, s = .6 + (y - SOL) / 400;
    balayerEllipse(x, y, r * s, r * s * .35, (yy, a, b) => { for (let xx = a; xx <= b; xx++) t.teinte(xx, yy, PAL, C.p4, .28); });
  }
  // la flaque de sauce sous le bureau, avec son reflet
  balayerEllipse(706, 286, 70, 14, (y, a, b) => {
    for (let x = a; x <= b; x++) {
      const bord = fbm(x * .1, y * .3, 2, 54) > .62;
      if (bord && (x - a < 10 || b - x < 10)) continue;
      t.pt(x, y, y < 280 ? C.s2 : C.s3);
    }
  });
  t.hl(680, 712, 282, C.s4); t.hl(690, 700, 281, C.s5);
  // les miettes : des grains dorés semés partout, plus denses près du poulet
  for (let i = 0; i < 900; i++) {
    const x = Math.floor(hacher(i, 0, 55) * W), y = SOL + 4 + Math.floor(Math.pow(hacher(i, 1, 55), 1.6) * (H - SOL - 8));
    const pres = Math.max(lisse(200, 0, Math.abs(x - 180)), lisse(200, 0, Math.abs(x - SEAU.xc)));
    if (hacher(i, 2, 55) > .35 + pres * .6) continue;
    const s = hacher(i, 3, 55) < .2 ? 2 : 1;
    t.rect(x, y, s, s, hacher(i, 4, 55) < .5 ? C.p5 : C.p4);
    if (s === 2) t.pt(x, y + 1, C.p2);
  }
  // un pilon tombé, croqué, avec son os
  const fx = 300, fy = 470;
  balayerEllipse(fx, fy, 22, 12, (y, a, b) => { for (let x = a; x <= b; x++) if (Math.hypot(x - fx - 14, y - fy + 6) > 9) t.pt(x, y, x === a || x === b ? C.p1 : panure(x, y, (x - fx) / 22, (y - fy) / 12, 1.1, 56)); });
  for (const [mx, my] of [[fx + 12, fy - 4], [fx + 16, fy - 2]]) t.pt(mx, my, C.o3);           // la chair
  for (let k = 0; k < 18; k++) { const x = fx - 20 - k, y = fy + 2 + Math.round(k * .3); t.pt(x, y, C.o3); t.pt(x, y + 1, C.o2); t.pt(x, y + 2, C.o1); }
  for (const d of [-2, 2]) balayerDisque(fx - 40, fy + 8 + d, 3, (y, a, b) => { for (let x = a; x <= b; x++) t.pt(x, y, y < fy + 8 + d ? C.o3 : C.o2); });
  balayerEllipse(fx - 6, fy + 14, 34, 4, (y, a, b) => { for (let x = a; x <= b; x++) t.teinte(x, y, PAL, C.l2, .4); });
}

// ---------------------------------------------------------------------------
// Les pilons qui pendent du chemin de câbles : pré-peints une fois en
// sprites, ils se balancent (cisaillement) dans image().
// ---------------------------------------------------------------------------
const PILONS = [];
function creerPilon(i, x, L, taille) {
  const rx = Math.round(10 * taille), ry = Math.round(17 * taille), os = Math.round(14 * taille);
  const l = rx * 2 + 9, h = L + os + ry * 2 + 6, cx = rx + 4;
  const px = new Uint32Array(l * h);
  const pt = (x2, y2, c) => { if (x2 >= 0 && y2 >= 0 && x2 < l && y2 < h) px[y2 * l + x2] = c; };
  for (let y = 0; y < L; y++) pt(cx, y, y % 3 === 0 ? C.l2 : C.l4);                  // le câble
  // l'os, puis ses deux bosses (attaché par le câble)
  for (const d of [-2, 2]) for (let y = -3; y <= 3; y++) for (let x = -3; x <= 3; x++) if (x * x + y * y <= 8) pt(cx + d + x, L + 2 + y, x + y < 0 ? C.o3 : C.o2);
  for (let y = L + 4; y < L + os + 4; y++) { pt(cx - 1, y, C.o3); pt(cx, y, C.o2); pt(cx + 1, y, C.o1); }
  // la chair panée, en goutte
  const ym = L + os + ry + 2;
  for (let y = L + os; y < h; y++) for (let x = 0; x < l; x++) {
    const u = (x - cx) / rx, v = (y - ym) / ry;
    const largeur = v < 0 ? .45 + .55 * Math.sqrt(Math.max(0, 1 - v * v)) : Math.sqrt(Math.max(0, 1 - v * v));
    if (Math.abs(u) > largeur || v < -1 || v > 1) continue;
    const bordure = Math.abs(u) > largeur - .12;
    pt(x, y, bordure ? C.p1 : panure(x + i * 50, y, u, v, 1.05, 60 + i));
  }
  // un voyant enfoncé dans la panure
  pt(cx + 2, ym + 2, C.v1);
  PILONS.push({ x, l, h, cx, px, ph: hacher(i, 0, 61) * 6.3, f: 1.1 + hacher(i, 1, 61) * .8, voyant: [cx + 2, ym + 2] });
}
function pilons(t, temps) {
  for (const P of PILONS) {
    const a = Math.sin(temps * P.f + P.ph) * .09;
    for (let y = 0; y < P.h; y++) {
      const dx = Math.round(a * y);
      const ty = 43 + y;
      for (let x = 0; x < P.l; x++) {
        const c = P.px[y * P.l + x];
        if (c) t.pt(P.x - P.cx + x + dx, ty, c);
      }
    }
    // son voyant clignote
    if (Math.sin(temps * 4 + P.ph * 3) > 0) { const [vx, vy] = P.voyant; t.pt(P.x - P.cx + vx + Math.round(a * vy), 43 + vy, C.v2); }
  }
}

// ---------------------------------------------------------------------------
// Ce qui bouge encore
// ---------------------------------------------------------------------------
function voyants(t, temps) {
  for (const V of VOYANTS) {
    const on = Math.sin(temps * V.vit + V.ph) > -.2;
    const c = V.c === 'v' ? (on ? C.v2 : C.v1) : V.c === 'r' ? (on ? C.r2 : C.r1) : (on ? C.c2 : C.c1);
    t.rect(V.x, V.y, 3, 2, c);
    if (on) t.pt(V.x, V.y, V.c === 'c' ? C.c3 : C.l8);
  }
}
// L'écran : un faux système d'exploitation qui affiche n'importe quoi
const LIGNES = ['CROUSTI OS 2.0', 'SCAN DU DISQUE...', 'SECTEUR 7 : PANE', 'RAM : 98% GRAS', 'ERREUR : MIAM', 'REDEMARRER ? O/N'];
function ecran(t, temps) {
  const E = ECRAN;
  const k = .9 + Math.sin(temps * 13) * .05;
  for (let y = E.y0; y < E.y1; y++) for (let x = E.x0; x <= E.x1; x++) {
    let v = (52 + ((y + Math.floor(temps * 30)) % 4 === 0 ? -10 : 0)) * k;
    t.px[y * W + x] = PAL.tramer(v * .3, v * .9, v * 2.2, x, y, 2);
  }
  const n = Math.floor(temps * 1.2) % (LIGNES.length + 2);
  for (let i = 0; i < Math.min(n + 1, LIGNES.length); i++) texte(t, LIGNES[i], E.x0 + 8, E.y0 + 22 + i * 9, i === LIGNES.length - 2 ? C.r2 : C.c3);
  if (Math.floor(temps * 3) & 1) t.rect(E.x0 + 8, E.y0 + 22 + Math.min(n + 1, LIGNES.length) * 9, 3, 5, C.c3);
  // une barre de progression qui n'avance pas
  t.rect(E.x0 + 8, E.y0 + 8, 100, 6, C.c1); t.rect(E.x0 + 9, E.y0 + 9, 46 + Math.round(Math.sin(temps * 2) * 2), 4, C.c2);
  // la sauce redescend sur la dalle : les rideaux du haut, les gouttes qui tombent
  for (let x = E.x0; x <= E.x1; x++) {
    const L = 2 + Math.round(fbm(x * .08, 1, 2, 44) * 8);
    for (let j = 0; j < L; j++) t.pt(x, E.y0 + j, j === L - 1 ? C.s2 : C.s3);
  }
  for (let g = 0; g < GOUTTES_ECRAN.length; g++) {
    const gx = GOUTTES_ECRAN[g], per = 1.6 + g * .37, q = ((temps + g * .53) % per) / per;
    const y0 = E.y0 + 13;
    if (q < .55) { const L = Math.round(q / .55 * 6); for (let j = 0; j < L; j++) t.pt(gx, y0 + j, C.s3); }
    else { const y = Math.round(y0 + 6 + (q - .55) * (q - .55) * 900); if (y < 196) { t.pt(gx, y, C.s4); t.pt(gx, y + 1, C.s3); t.pt(gx, y - 1, C.s3); } }
  }
  // le halo bleu de l'écran sur le bureau
  for (let y = 186; y < 198; y += 2) for (let x = E.x0 - 10; x <= E.x1 + 10; x += 2) t.teinte(x + ((y >> 1) & 1), y, PAL, C.c2, .12);
}
// La vapeur qui monte du seau et des baies (tout est encore brûlant)
const SOURCES = [[SEAU.xc - 30, SEAU.y0 - 20], [SEAU.xc + 20, SEAU.y0 - 30], [105, 60], [255, 70]];
function vapeur(t, temps) {
  for (let s = 0; s < SOURCES.length; s++) {
    const [sx, sy] = SOURCES[s];
    for (let i = 0; i < 5; i++) {
      const q = (temps * .3 + i / 5 + s * .17) % 1;
      const x = sx + Math.sin(temps * 1.4 + i * 2 + s) * (4 + q * 10), y = sy - q * 70, r = 3 + q * 9;
      const k = .4 * (q < .15 ? q / .15 : 1 - q), r2 = r * r;
      for (let yy = Math.floor(y - r); yy <= y + r; yy++) for (let xx = Math.floor(x - r); xx <= x + r; xx++) {
        if ((xx + yy) & 1) continue;
        const d = ((xx - x) ** 2 + (yy - y) ** 2) / r2;
        if (d < 1) t.teinte(xx, yy, PAL, C.l8, k * (1 - d));
      }
    }
  }
}
// Le néon de droite grésille ; la flèche de l'ascenseur clignote
function lumieres(t, temps) {
  const f = Math.floor(temps * 12), n = NEONS[2];
  const off = hacher(f, 0, 71) < .12 || (Math.sin(temps * .7) > .93 && hacher(f, 1, 71) < .5);
  if (off) { t.rect(n - 66, 17, 132, 5, C.l3); t.hl(n - 66, n + 65, 22, C.l2); }
  const on = Math.floor(temps * 2) & 1;
  const fx = 882, fy = 66;
  for (let k = 0; k < 8; k++) t.hl(fx - k, fx + k, fy + k, on ? C.v2 : C.v1);
  t.rect(fx - 2, fy + 8, 5, 4, on ? C.v2 : C.v1);
  if (on) { balayerDisque(944, 165, 3, (y, a, b) => { for (let x = a; x <= b; x++) t.pt(x, y, C.v2); }); }
}
// De temps en temps, une miette se détache d'un pilon et tombe
function miettes(t, temps) {
  for (let i = 0; i < PILONS.length; i++) {
    const P = PILONS[i], per = 2.3 + i * .41, cyc = Math.floor((temps + i) / per), q = ((temps + i) % per) / per;
    if (q > .5) continue;
    const x = P.x + Math.round((hacher(cyc, i, 72) - .5) * 14), y0 = 43 + P.h - 6;
    const y = Math.round(y0 + q * q * 4 * (SOL + 90 - y0));
    t.pt(x, y, C.p5); t.pt(x + 1, y, C.p3);
  }
}

let FOND = null;
function peindreFond() {
  const t = new Toile(W, H);
  peindreMur(t);
  peindreAscenseur(t);
  peindreSol(t);
  peindreBaies(t);
  peindreSeau(t);
  peindreBureau(t);
  // la panure dore le mur autour d'elle
  for (const B of BAIES) halo(t, (B.x0 + B.x1) / 2, 160, 120, C.p5, .14, 1);
  halo(t, SEAU.xc, 150, 150, C.p5, .12, 1);
  // vignette
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const k = lisse(.66, 1.2, Math.hypot((x - 480) / 520, (y - 300) / 330)) * .55;
    if (k > .05) t.teinte(x, y, PAL, C.l0, k);
  }
  for (const [i, x, L, s] of [[0, 92, 30, 1], [1, 150, 52, .9], [2, 262, 22, 1.1], [3, 340, 40, .85], [4, 588, 18, .95], [5, 806 - 30, 46, 1]]) creerPilon(i, x, L, s);
  FOND = t;
}

export function creer() {
  if (!FOND) peindreFond();
  const t = new Toile(W, H);
  function image(temps) {
    t.copier(FOND);
    ecran(t, temps);
    voyants(t, temps);
    lumieres(t, temps);
    pilons(t, temps);
    miettes(t, temps);
    vapeur(t, temps);
    return t;
  }
  return { image };
}
