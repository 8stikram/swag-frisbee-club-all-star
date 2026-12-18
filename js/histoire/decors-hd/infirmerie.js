// ---------------------------------------------------------------------------
// L'INFIRMERIE — chapitre 9, salle 5 : le boss DR MARIEGGBOULER (capsule
// volante, pilules, mini-jeu d'opération, robots). Infirmerie de savant fou.
//
// LUMIÈRE (déclarée d'abord) :
//  - le grand PLAFONNIER clinique, blanc bleuté, qui grésille ;
//  - le SCIALYTIQUE (la lampe d'opération ronde) au-dessus du plateau ;
//  - le VERT des bocaux, à droite, qui remonte sur le mur ;
//  - le vert des ÉCRANS de constantes ;
//  - le NEZ ROUGE du patient du plateau d'opération, qui clignote.
//
// MATIÈRES : panneaux laqués vert d'eau (sous le métal noir violacé de la
// station), carrelage clinique gris-vert au sol, inox des lits et des
// pieds à perfusion, draps, verre des bocaux et de leurs formols, plastique
// jaune du plateau de jeu, chair rose de son patient.
//
// CE QUI BOUGE : les électrocardiogrammes qui défilent, les bulles dans les
// bocaux (et l'œil qui roule), la perfusion qui goutte, le nez qui s'allume,
// le plafonnier qui grésille, le petit robot-balai qui fait sa ronde au pied
// du mur, le rideau qui ondule devant le lit.
//
// Plan : lits x 40-290, plateau d'opération x 340-620, écrans x 650-720,
// bocaux x 740-920. Le sol reste dégagé.
// ---------------------------------------------------------------------------
import { W, H, PAL, C, UMBRA, ACIER, CREME, VERT, CLINIQUE, ROUGE, OR, CYAN, lumiere, rangs, reflets, flaque, salir, forme, texte, largeurTexte, halo, gresille, ombrePied, ombreSol,
  logo, Toile, fbm, hacher, lisse, bayer, calque, champ, fumee } from './hydre.js';

export const BORNES = [50, 262, 910, 588];
export const SORTIE = [870, 300, 960, 520];
export const OBSTACLES = [];

const SOL = 250;
const L = lumiere([.3, .32, .36], [.3, .33, .36], [
  { x: 480, y: 30, rx: 320, ry: 200, c: [.75, .95, 1.1], k: .6, fy: 380, frx: 340, fry: 140, kf: .5 },
  { x: 480, y: 90, rx: 120, ry: 110, c: [1.0, 1.0, .95], k: .35, fy: 330, frx: 140, fry: 60, kf: .5 },
  { x: 830, y: 150, rx: 150, ry: 120, c: [.45, 1.0, .5], k: .45, fy: 290, frx: 150, fry: 50, kf: .35 },
  { x: 686, y: 150, rx: 60, ry: 60, c: [.35, 1.0, .5], k: .4 },
]);
const BOCAUX = [[760, 120, 'oeil'], [800, 120, 'cerveau'], [840, 120, 'rien'], [880, 120, 'tentacule'], [770, 196, 'rien'], [820, 196, 'oeil'], [870, 196, 'cerveau']];

function peindreMur(t) {
  for (let y = 0; y < SOL; y++) for (let x = 0; x < W; x++) {
    let c;
    if (y < 60) {
      // le haut : le métal de la station, une gaine de câbles
      let v = 40 + (x % 96 < 2 ? 30 : 0) + (fbm(x * .03, y * .05, 2, 1100) - .5) * 16;
      if (y > 30 && y < 38) v = y === 31 ? 90 : 60 - (y - 31) * 4;
      if (y > 56) v = y === 57 ? 110 : 20;
      c = L.mur(UMBRA, v * .8, v * .62, v * 1.12, x, y);
    } else {
      // les panneaux laqués vert d'eau, joints, une plinthe d'inox
      const jx = x % 80, jy = (y - 60) % 64;
      let v = 150 + (fbm(x * .01, y * .02, 2, 1101) - .5) * 20 - (y - 60) * .12;
      if (jx === 0 || jy === 0) v = 60; else if (jx === 1 || jy === 1) v += 24; else if (jx === 79 || jy === 63) v -= 20;
      if (y > 226) { v = y === 227 ? 190 : 110 - (y - 227) * 2; c = L.mur(ACIER, v, v, v * 1.08, x, y); t.px[y * W + x] = c; continue; }
      v -= Math.max(0, fbm(x * .03, y * .02, 3, 1102) - .62) * 70;                    // les éclaboussures douteuses
      c = L.mur(CLINIQUE, v * .7, v * .82, v * .78, x, y, 1.8);
    }
    t.px[y * W + x] = c;
  }
  texte(t, 'INFIRMERIE', 106, 70, C.h3, 2);
  // la croix, détournée : une croix violette, l'œil d'Umbra au centre
  forme(t, 260, 64, 290, 94, (x, y) => (Math.abs(x - 275) < 5 || Math.abs(y - 79) < 5 ? (Math.hypot(x - 275, y - 79) < 3 ? C.p5 : C.p3) : 0));
}
function peindreLits(t) {
  for (const [x0, drap] of [[50, true], [170, false]]) {
    // la tête de lit, le matelas, les pieds
    forme(t, x0, 150, x0 + 8, 248, (x, y) => (x === x0 ? C.m7 : C.m5));
    forme(t, x0 + 8, 196, x0 + 112, 214, (x, y) => (y < 199 ? C.q4 : y > 210 ? C.q1 : L.mur(CREME, 220, 220, 210, x, y)));
    forme(t, x0 + 10, 214, x0 + 110, 222, (x, y) => (y === 214 ? C.m7 : C.m4));
    for (const px of [x0 + 14, x0 + 104]) forme(t, px - 2, 222, px + 2, 246, (x) => (x === px - 2 ? C.m6 : C.m3));
    for (const px of [x0 + 14, x0 + 104]) t.rect(px - 3, 244, 7, 4, C.k);
    forme(t, x0 + 12, 186, x0 + 34, 198, (x, y) => (y < 188 ? C.w : L.mur(CREME, 230, 230, 230, x, y)));     // l'oreiller
    if (drap) {
      // quelqu'un, sous le drap (un matelot recousu qui se remet), des pieds qui dépassent
      forme(t, x0 + 30, 180, x0 + 108, 198, (x, y) => {
        const bosse = 188 - Math.sin((x - x0 - 30) / 78 * Math.PI) * 6 - (x - x0 < 50 ? 6 : 0);
        return y < bosse ? 0 : L.mur(CREME, 200 - (y - bosse) * 3, 210 - (y - bosse) * 3, 200, x, y);
      });
      t.rect(x0 + 108, 186, 6, 4, C.q3); t.rect(x0 + 108, 191, 6, 4, C.q3);
      for (let x = x0 + 40; x < x0 + 100; x += 7) t.pt(x, 192 + (x & 1), C.p3);          // une couture violette sur le drap
    }
    ombrePied(t, x0, x0 + 112, 249);
  }
  // le rail du rideau
  t.hl(40, 300, 62, C.m6); t.hl(40, 300, 63, C.k);
  // le pied à perfusion (la goutte est animée)
  forme(t, 292, 100, 294, 246, (x) => (x === 292 ? C.m7 : C.m4));
  forme(t, 284, 242, 302, 248, () => C.m4);
  forme(t, 280, 100, 296, 104, () => C.m6);
  forme(t, 278, 104, 292, 130, (x, y) => (y < 108 ? C.m6 : x < 281 ? C.c5 : y > 116 ? C.g4 : C.c4));
  for (let y = 136; y < 196; y++) t.pt(285 - Math.round((y - 136) * .5), y, C.c4);
}
function peindrePlateau(t) {
  const x0 = 340, y0 = 76, x1 = 620, y1 = 222;
  // le plateau du jeu : bordure jaune, le patient rose, ses trous
  forme(t, x0, y0, x1, y1, (x, y) => {
    if (x < x0 + 8 || x > x1 - 8 || y < y0 + 22 || y > y1 - 8) return L.mur(OR, 240, 200, 50, x, y, 2);
    return L.mur(CREME, 100, 150, 120, x, y);
  });
  const tit = 'BOBO-BLOC';
  texte(t, tit, 480 - (largeurTexte(tit, 3) >> 1), y0 + 5, C.r3, 3, C.o6);
  // le patient : grosse tête, corps, bras en croix
  const P = (x, y) => {
    const tete = Math.hypot((x - 480) / 28, (y - 128) / 26) < 1;
    const corps = Math.hypot((x - 480) / 40, (y - 180) / 34) < 1;
    const bras = Math.abs(y - 156) < 7 && Math.abs(x - 480) < 108 && Math.abs(x - 480) > 30;
    const jambes = y > 190 && y < 214 && (Math.abs(x - 462) < 8 || Math.abs(x - 498) < 8);
    return tete || corps || bras || jambes;
  };
  forme(t, x0 + 10, y0 + 24, x1 - 10, y1 - 9, (x, y) => (P(x, y) ? L.mur(ROUGE, 255, 180 - (P(x - 3, y - 3) ? 0 : 50), 160 - (P(x - 3, y - 3) ? 0 : 50), x, y, 2) : 0));
  // les trous (des cavités noires bordées de métal) et ce qu'on y repêche
  for (const [hx, hy, rx, ry, quoi] of [[480, 166, 10, 7, 'coeur'], [458, 188, 7, 5, 'os'], [506, 186, 8, 5, 'pile'], [392, 156, 6, 4, ''], [572, 156, 6, 4, 'os'], [470, 120, 5, 4, ''], [490, 120, 5, 4, '']]) {
    forme(t, hx - rx, hy - ry, hx + rx, hy + ry, (x, y) => (Math.hypot((x - hx) / rx, (y - hy) / ry) < 1 ? (y < hy - ry + 2 ? C.m6 : C.k) : 0), C.m4);
    if (quoi === 'coeur') { forme(t, hx - 4, hy - 2, hx + 4, hy + 4, (x, y) => (Math.abs(x - hx) < 5 - (y - hy + 2) * .7 ? C.r5 : 0)); }
    else if (quoi === 'os') { t.rect(hx - 3, hy, 7, 2, C.q4); t.pt(hx - 4, hy - 1, C.q4); t.pt(hx + 4, hy + 2, C.q4); }
    else if (quoi === 'pile') { t.rect(hx - 3, hy - 1, 6, 3, C.o5); t.pt(hx + 3, hy, C.m6); }
  }
  // la pince du jeu, reliée par son fil
  forme(t, x1 - 40, y1 - 30, x1 - 14, y1 - 22, (x, y) => (y < y1 - 26 ? C.m7 : C.m4));
  for (let k = 0; k < 40; k++) t.pt(x1 - 12 + Math.round(Math.sin(k * .3) * 3), y1 - 22 + k, C.r4);
}
function peindreEcrans(t) {
  for (const [x0, y0] of [[650, 96], [650, 160]]) {
    forme(t, x0, y0, x0 + 74, y0 + 52, (x, y) => (x < x0 + 4 || x > x0 + 70 || y < y0 + 4 || y > y0 + 46 ? (y > y0 + 46 ? C.m3 : C.m5) : C.g0));
  }
  forme(t, 684, 212, 690, 248, () => C.m3);
  forme(t, 670, 244, 706, 250, () => C.m3);
}
function peindreBocaux(t) {
  for (const ye of [148, 224]) forme(t, 740, ye, 920, ye + 6, (x, y) => L.mur(ACIER, y === ye ? 200 : 100, y === ye ? 200 : 100, 110, x, y));
  for (const [bx, by, quoi] of BOCAUX) {
    forme(t, bx - 16, by - 18, bx + 16, by + 28, (x, y) => {
      if (y < by - 12) return y < by - 15 ? C.m6 : C.m4;                                   // le couvercle
      const u = (x - bx) / 16;
      if (u < -.8) return C.g5;
      return y < by - 6 ? C.g1 : u > .6 ? C.g1 : C.g2;                                    // le formol (sa lueur est dans un calque)
    });
    if (quoi === 'cerveau') forme(t, bx - 9, by + 2, bx + 9, by + 16, (x, y) => (Math.hypot((x - bx) / 9, (y - by - 9) / 7) < 1 ? ((x * 3 + y * 5) % 7 < 2 ? C.e2 : C.e3) : 0));
    if (quoi === 'tentacule') for (let k = 0; k < 30; k++) { const x = bx - 6 + Math.round(Math.sin(k * .3) * 5), y = by + 24 - k; t.rect(x, y, 4 - (k > 20 ? 1 : 0), 1, k % 4 === 0 ? C.p4 : C.p3); }
  }
}
const RG = rangs(SOL, 10, 20);
function peindreSol(t) {
  for (let y = SOL; y < H; y++) {
    const k = RG.R[y], jy = RG.J[y], rh = RG.RH[y];
    for (let x = 0; x < W; x++) {
      const p = (y - SOL) / (H - SOL), xs = 480 + (x - 480) / (.7 + p * .3), jx = ((xs % 40) + 40) % 40;
      let v = 112 + (hacher(Math.floor(xs / 40), k, 1103) - .5) * 10 + (fbm(x * .03, y * .06, 2, 1104) - .5) * 12;
      if (jy === rh - 1 || jx < 1.2) v *= .62; else if (jy === 0) v += 10;
      v *= y - SOL < 12 ? .6 + .4 * (y - SOL) / 12 : 1;
      t.px[y * W + x] = L.sol(CLINIQUE, v * .7, v * .8, v * .78, x, y, 1.8);
    }
  }
  // les lignes de guidage peintes au sol (comme dans les hôpitaux), usées
  for (const [yy, c, txt] of [[548, C.r4, 'BLOC'], [562, C.c3, 'URGENCES'], [576, C.g3, 'FORMOL']]) {
    for (let y = yy; y < yy + 4; y++) for (let x = 0; x < W; x++) if (fbm(x * .05, y * .3, 2, 1106 + yy) > .32) t.teinte(x, y, PAL, c, y === yy ? .45 : .6);
    texte(t, txt, 100 + (yy - 548) * 12, yy, C.h7, 1);
    for (let x = 300 + (yy - 548) * 8; x < 900; x += 160) forme(t, x, yy - 1, x + 10, yy + 6, (xx, y) => (Math.abs(y - yy - 2.5) < 4 - (xx - x) * .4 ? C.h7 : 0), 0);
  }
  salir(t, 0, SOL + 6, W, 546, 1107, { taches: .25, cible: C.h1, k: .3, eraflures: 30, grains: 120, clair: C.h4, fonce: C.h1 });
  // des pilules et des cotons tombés, une seringue (en plastique) sous le lit
  for (let i = 0; i < 14; i++) { const x = 60 + hacher(i, 0, 1108) * 240, y = 270 + hacher(i, 1, 1108) * 30; t.rect(Math.round(x), Math.round(y), 2, 2, [C.r5, C.c4, C.a3, C.w][i % 4]); }
  forme(t, 200, 276, 230, 280, (x, y) => (x < 206 ? C.m6 : x > 226 ? C.m4 : y === 276 ? C.w : C.c4), 0);
  // un fauteuil roulant, devant à gauche ; un chariot de soins, devant à droite
  {
    const ep = (x0, y0, x1, y1, c) => { for (let k = 0; k < 3; k++) t.ligne(x0, y0 + k, x1, y1 + k, k === 0 ? C.m7 : k === 1 ? c : C.m2); };
    forme(t, 28, 470, 70, 530, (x, y) => (x > 34 && x < 66 && y > 474 && y < 526 ? (x < 40 ? C.h5 : C.h4) : 0));   // le dossier en toile
    ep(30, 468, 30, 540, C.m5); ep(30, 468, 22, 462, C.m5);                       // la poignée
    ep(30, 536, 96, 536, C.m5); forme(t, 34, 526, 92, 536, (x, y) => (y < 529 ? C.h6 : C.h4));   // l'assise
    ep(92, 536, 102, 572, C.m5); t.rect(98, 572, 12, 3, C.m6);                    // le repose-pied
    forme(t, 26, 524, 82, 580, (x, y) => { const d = Math.hypot(x - 54, y - 552); if (d > 27 || d < 22) return Math.abs(Math.sin(Math.atan2(y - 552, x - 54) * 4)) < .1 && d < 22 ? C.m6 : 0; return d > 25 ? C.k : C.m5; }, 0);
    forme(t, 96, 572, 106, 582, (x, y) => (Math.hypot(x - 101, y - 577) < 5 ? C.m3 : 0));
  }
  forme(t, 872, 470, 952, 560, (x, y) => {
    if (y < 476) return C.m7; if (y > 548) return (x - 872) % 20 < 6 ? C.m2 : 0;
    if ((y - 476) % 24 < 2) return C.m6;
    return x < 880 ? C.h6 : C.h4;
  });
  forme(t, 884, 446, 920, 470, (x, y) => (y < 450 ? C.a3 : C.a2));
  texte(t, 'CHOC', 890, 456, C.k, 1);
  // une bassine sous une fuite du plafond (la goutte est animée)
  forme(t, 600, 286, 640, 300, (x, y) => (y < 289 ? C.m7 : x < 606 ? C.m6 : C.m5));
  for (let x = 603; x < 637; x++) t.pt(x, 289, C.c3);
  // la bouche d'évacuation au milieu, une traînée verte qui y coule
  forme(t, 460, 420, 500, 436, (x, y) => ((x - 460) % 5 < 2 ? C.k : C.m4), C.m6);
  for (let y = 300; y < 420; y++) for (let x = 600; x < 760; x++) {
    const cx = 760 - (y - 300) * .9 - Math.sin(y * .05) * 10;
    if (Math.abs(x - cx) < 4 + Math.sin(y * .2) * 2 && fbm(x * .1, y * .1, 2, 1105) > .3) t.teinte(x, y, PAL, C.g3, .4);
  }
}

// ---- ce qui bouge -----------------------------------------------------------------
function ecg(t, temps) {
  [[650, 96, 72, 1.0], [650, 160, 118, 1.4]].forEach(([x0, y0, bpm, f], i) => {
    const per = 60 / bpm, cy = y0 + 30;
    let yp = cy;
    for (let x = x0 + 6; x < x0 + 68; x++) {
      const tt = temps - (x0 + 68 - x) * .012, ph = ((tt / per) % 1 + 1) % 1;
      let y = cy;
      if (ph > .3 && ph < .34) y = cy + 4; else if (ph >= .34 && ph < .37) y = cy - 16 * f; else if (ph >= .37 && ph < .41) y = cy + 6; else if (ph > .55 && ph < .65) y = cy - 3;
      const age = (x0 + 68 - x) / 62;
      const c = age < .08 ? C.g5 : age < .5 ? C.g4 : C.g3;
      t.vl(x, Math.min(y, yp), Math.max(y, yp), c);
      yp = y;
    }
    texte(t, String(bpm + Math.round(Math.sin(temps * .7 + i) * 3)), x0 + 50, y0 + 7, C.g5);
    if (i === 1) texte(t, '!!', x0 + 8, y0 + 7, Math.floor(temps * 3) & 1 ? C.r5 : C.r3);
  });
}
function bulles(t, temps) {
  for (const [bx, by, quoi] of BOCAUX) {
    for (let i = 0; i < 3; i++) {
      const p = ((temps * .5 + hacher(i, bx, 1106)) % 1), x = bx - 8 + Math.round(hacher(i, bx + by, 1107) * 14 + Math.sin(p * 8) * 1.5), y = Math.round(by + 26 - p * 30);
      t.pt(x, y, C.g5); if (i === 0) t.pt(x + 1, y, C.g4);
    }
    if (quoi === 'oeil') {
      const a = Math.sin(temps * .8 + bx), ex = bx + Math.round(Math.sin(temps * .5 + by) * 3), ey = by + 10 + Math.round(Math.sin(temps * .9 + bx) * 2);
      forme(t, ex - 6, ey - 6, ex + 6, ey + 6, (x, y) => (Math.hypot(x - ex, y - ey) < 6 ? (Math.hypot(x - ex - a * 3, y - ey) < 2.5 ? C.k : Math.hypot(x - ex - a * 3, y - ey) < 4 ? C.r4 : C.q4) : 0), C.g1);
    }
  }
}
function perfusion(t, temps) {
  const p = (temps * 1.4) % 1;
  t.pt(285, 131 + Math.round(p * 5), C.c5);
}
function nez(t, temps) {
  const on = Math.floor(temps * 2.2) % 5 === 0;
  forme(t, 476, 124, 484, 132, (x, y) => (Math.hypot(x - 480, y - 128) < 4.5 ? (on ? (Math.hypot(x - 479, y - 127) < 2 ? C.r6 : C.r5) : C.r3) : 0));
  if (on) { halo(t, 480, 128, 30, C.r5, .45); texte(t, 'BZZ', 494, 108, C.r6, 1); }
}
const ROBOT = { y: 238 };
function robot(t, temps) {
  // il va et vient le long du mur, entre le lit et les écrans
  const per = 16, p = (temps % per) / per, aller = p < .5, u = aller ? p * 2 : 2 - p * 2;
  const x = Math.round(320 + lisse(0, 1, u) * 300), y = ROBOT.y;
  ombreSol(t, x, y + 9, 12, 3, .6);
  forme(t, x - 10, y - 6, x + 10, y + 7, (xx, yy) => (Math.hypot((xx - x) / 10, (yy - y) / 7) < 1 ? (yy < y - 2 ? C.m7 : yy > y + 3 ? C.m3 : C.m5) : 0));
  t.rect(x + (aller ? 4 : -6), y - 3, 3, 2, Math.floor(temps * 4) & 1 ? C.c4 : C.c2);
  // la brosse qui tourne
  const a = temps * 12;
  for (let k = 0; k < 3; k++) { const ang = a + k * 2.1; t.pt(x + (aller ? 9 : -9) + Math.round(Math.cos(ang) * 3), y + 6 + Math.round(Math.sin(ang)), C.o4); }
}
function rideau(t, temps) {
  for (let x = 40; x < 92; x++) {
    const o = Math.sin(x * .35 + temps * 1.3) * 2 + Math.sin(temps * .7) * 2, lum = Math.cos(x * .35 + temps * 1.3);
    for (let y = 64; y < 168 + Math.round(o); y++) t.pt(x + Math.round(o * (y - 64) / 104), y, lum > .3 ? C.c4 : lum > -.4 ? C.c3 : C.c2);
  }
  for (let x = 42; x < 92; x += 7) t.rect(x, 61, 3, 4, C.m6);
}

// la goutte qui tombe du plafond dans la bassine, et ses ronds
function fuite(t, temps) {
  const per = 1.6, p = (temps % per) / per;
  if (p < .55) { const y = Math.round(60 + (p / .55) ** 2 * 226); t.rect(620, y, 2, 3, C.c4); t.pt(620, y, C.c5); }
  else { const r = Math.round((p - .55) * 30); for (let a = 0; a < 6.28; a += .3) { const x = Math.round(620 + Math.cos(a) * r), y = Math.round(289 + Math.sin(a) * r * .2); if (x > 602 && x < 638) t.pt(x, y, C.c5); } }
  if (Math.floor(temps * 1.5) % 5 === 0) t.pt(620, 60, C.c4);
}
// le défibrillateur du chariot : son voyant de charge
function defib(t, temps) {
  const on = Math.floor(temps * 2) & 1;
  t.rect(912, 452, 4, 4, on ? C.g5 : C.g2); if (on) halo(t, 914, 454, 8, C.g4, .5);
}
let FOND = null, PLAF = null, SCIA = null, FORMOL = null;
function peindreFond() {
  const t = new Toile(W, H);
  peindreMur(t);
  peindreLits(t);
  peindrePlateau(t);
  peindreEcrans(t);
  peindreBocaux(t);
  peindreSol(t);
  reflets(t, SOL, 60, .2);
  // le plafonnier (éteint), le scialytique
  t.rect(300, 36, 360, 6, C.m4); t.hl(300, 660, 42, C.k);
  forme(t, 478, 0, 482, 30, (x) => (x === 478 ? C.m6 : C.m3));
  forme(t, 450, 30, 510, 48, (x, y) => (Math.hypot((x - 480) / 30, (y - 36) / 12) < 1 ? (y < 38 ? C.m6 : C.m4) : 0));
  logo(t, 900, 70, .6, .6);
  FOND = t;
  PLAF = calque(t, c => {
    c.rect(302, 37, 356, 4, C.c5); c.hl(302, 657, 38, C.w);
    for (let y = 44; y < SOL + 120; y++) for (let x = 200; x < 760; x++) {
      const dx = Math.max(0, Math.abs(x - 480) - 170), k = Math.exp(-((dx / 80) ** 2)) * (y < SOL ? .22 * Math.exp(-(y - 44) / 120) : .2 * Math.exp(-(y - SOL) / 70));
      if (k > .04 && ((x + y) & 1)) c.teinte(x, y, PAL, C.c5, k);
    }
  });
  SCIA = calque(t, c => {
    for (const [dx, dy] of [[-14, 0], [0, 2], [14, 0], [-7, -3], [7, -3]]) forme(c, 480 + dx - 4, 42 + dy - 3, 480 + dx + 4, 42 + dy + 3, (x, y) => (Math.hypot(x - 480 - dx, (y - 42 - dy) * 1.4) < 4 ? C.w : 0), C.m5);
    halo(c, 480, 44, 40, C.q4, .4);
  });
  FORMOL = calque(t, c => {
    for (const [bx, by] of BOCAUX) {
      for (let y = by - 6; y < by + 28; y++) for (let x = bx - 15; x < bx + 15; x++) if ((x + y) % 3 === 0) c.teinte(x, y, PAL, C.g4, .4);
      halo(c, bx, by + 10, 30, C.g4, .3);
    }
  });
}
export function creer() {
  if (!FOND) peindreFond();
  const t = new Toile(W, H);
  function image(temps) {
    t.copier(FOND);
    PLAF.poser(t, gresille(temps, 11));
    SCIA.poser(t, 1);
    FORMOL.poser(t, .7 + .3 * Math.sin(temps * 1.1));
    rideau(t, temps);
    ecg(t, temps);
    bulles(t, temps);
    perfusion(t, temps);
    nez(t, temps);
    robot(t, temps);
    fuite(t, temps);
    defib(t, temps);
    return t;
  }
  return { image };
}
void CYAN; void lisse; void bayer; void champ; void fumee;
