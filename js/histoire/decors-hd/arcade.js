// ---------------------------------------------------------------------------
// LA SALLE D'ARCADE GÉANTE — chapitre 8, salle 2.
//
// LUMIÈRE (déclarée d'abord) :
//  - aucune lampe : seuls les ÉCRANS des bornes éclairent la salle, chacun de
//    sa couleur, et projettent un rectangle de lumière sur la moquette ;
//  - deux BANDES NÉON au plafond (rose et cyan) qui courent d'un bout à l'autre ;
//  - LA BORNE GÉANTE à droite : son écran « INSERT COIN » qui clignote, c'est
//    la sortie (on entre dedans).
//
// MATIÈRES : moquette d'arcade noire à motifs fluo (zigzags, planètes, éclairs),
// bois mélaminé noir des bornes, plastique des boutons, vitres des écrans
// (reflet en biais), sticker d'arcade sur les flancs.
//
// CE QUI BOUGE : les écrans (chacun son jeu) et leur lueur, les bandes néon
// du plafond et PLAYER 2 (calques qui grésillent), les deux spots qui
// respirent (de la poussière danse dans leur cône), la moquette qui ressort
// par vagues sous la lumière noire, le chenillard d'ampoules autour du
// comptoir à lots, la pince, le palet de hockey, la borne géante.
//
// Plan : bornes au mur du fond x 40-720 ; la borne géante x 740-940 ;
// deux îlots de bornes (dos à dos) au milieu, en obstacles.
// ---------------------------------------------------------------------------
import { W, H, PAL, C, VIDE, texte, halo, forme, texteNeon, gresille, vignette, ombreSol, remplir, cone, bloc, N_ROSE, N_CYAN, N_JAUNE, Toile, fbm, hacher, lisse } from './oublie.js';
import { calque } from './vivant.js';

export const BORNES = [50, 262, 910, 588];
export const SORTIE = [870, 300, 960, 520];
export const OBSTACLES = [[40, 210, 724, 252], [190, 380, 290, 420], [590, 450, 690, 492], [405, 340, 535, 392], [770, 500, 860, 540]];
const SOL = 250;
// le mur du fond n'est plus une rangée : deux groupes de bornes, le comptoir à lots et la machine à pince entre eux
const MUR = [62, 128, 194, 590, 656];
const ILOTS = [[240, 400], [640, 472]];
const JEUX = ['pong', 'envahi', 'laby', 'briques', 'course'];
const COUL = { pong: C.g7, envahi: C.e3, laby: C.j2, briques: C.c2, course: C.r3 };

function plafond(t) {
  // la charpente métallique et ses spots (éteints, sauf deux)
  for (let x = 0; x < 740; x++) { t.pt(x, 24, C.u3); t.pt(x, 32, C.u3); if (((x / 24) | 0) % 2 === 0) t.pt(x, 24 + (x % 24) / 3, C.u2); else t.pt(x, 32 - (x % 24) / 3, C.u2); }
  for (const x of [120, 300, 480, 660]) { forme(t, x - 6, 34, x + 6, 46, (a, b) => (b < 38 ? C.g2 : C.g1)); }
}
function peindreMur(t) {
  remplir(t, 0, 0, W, SOL, (x, y) => {
    const v = 10 + y * .05 + fbm(x * .01, y * .02, 3, 821) * 10;
    return VIDE.tramer(v, v * .6, v * 1.4, x, y, 1.6);
  });
  // des posters d'arcade délavés entre les bornes, en haut
  for (let i = 0; i < 8; i++) {
    const x = 80 + i * 80, y = 30 + (i & 1) * 8;
    forme(t, x, y, x + 40, y + 52, (a, b) => (b < y + 6 ? C.u4 : C.u2), C.u0);
    if (i % 3 === 0) bloc(t, 'TLS'[i % 3], x + 10, y + 16, 6);
    else texte(t, ['HI', 'GO', '1UP', 'WIN', 'TOP'][i % 5], x + 10, y + 22, C.u6, 2);
  }
}
function borne(t, x0, y0, w, h, ecranCoul) {
  forme(t, x0, y0, x0 + w, y0 + h, (x, y) => {
    const u = (x - x0) / w;
    if (y < y0 + 14) return C.g1;                                     // le fronton
    if (y > y0 + 18 && y < y0 + 18 + h * .38 && u > .14 && u < .86) return C.k;   // l'écran (rempli à l'image)
    if (y > y0 + 16 && y < y0 + 20 + h * .38 && u > .11 && u < .89) return (u < .14 || y < y0 + 18) ? C.g3 : C.g0;   // le cadre biseauté
    if (y > y0 + h * .58 && y < y0 + h * .68) return y < y0 + h * .58 + 2 ? C.g4 : u < .5 ? C.g2 : C.g3;   // le pupitre
    if (u < .04) return C.u4;                                          // le flanc qui prend la lumière
    if (u < .08 || u > .92) return u > .96 ? C.u1 : C.u3;
    return y > y0 + h * .9 ? C.g0 : C.g1;
  });
  t.rect(x0 + 4, y0 + 3, w - 8, 8, ecranCoul);                          // le fronton lumineux
  t.rect(x0 + w * .3, y0 + h * .6, 4, 4, C.r2); t.rect(x0 + w * .55, y0 + h * .6, 4, 4, C.b3); t.rect(x0 + w * .7, y0 + h * .61, 4, 4, C.j2);
  t.rect(x0 + w * .18, y0 + h * .58, 3, 7, C.g5);                       // le joystick
  t.rect(x0 + w * .4, y0 + h * .8, w * .2, 6, C.k); t.rect(x0 + w * .44, y0 + h * .81, 3, 3, C.r2);   // la fente à pièces
}
function peindreBornes(t) {
  MUR.forEach((x, i) => { borne(t, x - 26, 106, 56, 146, COUL[JEUX[i]]); ombreSol(t, x + 2, SOL + 4, 32, 6, .7); });
  // les îlots du milieu : deux bornes dos à dos
  for (const [cx, cy] of ILOTS) { ombreSol(t, cx, cy + 4, 50, 10, .7); }
  // les flancs des bornes : un autocollant de couleur (bande diagonale)
  MUR.forEach((x, i) => { for (let k = 0; k < 40; k++) { t.pt(x - 26 + 1, 150 + k, k % 10 < 5 ? COUL[JEUX[i]] : C.u3); } });
  // LE COMPTOIR À LOTS : étagères de peluches, une enseigne « LOTS »
  forme(t, 244, 74, 420, 250, (x, y) => (y < 92 ? C.u4 : y > 196 ? (y < 202 ? C.o4 : C.u3) : C.u1), C.u0);
  texte(t, 'LOTS', 306, 78, C.j2, 3, C.k);
  for (let e = 0; e < 3; e++) {
    t.rect(250, 124 + e * 26, 164, 3, C.o3);
    for (let k = 0; k < 9; k++) {
      const px = 256 + k * 18, py = 106 + e * 26, c = [C.p2, C.c2, C.j2, C.e3, C.r3, C.b3][(k + e * 2) % 6];
      forme(t, px, py, px + 12, py + 17, (a, b) => (Math.hypot(a - px - 6, b - py - 11) < 6 || Math.hypot(a - px - 6, b - py - 4) < 4 ? c : 0));
      t.pt(px + 4, py + 3, C.k); t.pt(px + 8, py + 3, C.k);
    }
  }
  t.rect(250, 206, 164, 42, C.u2); texte(t, '1000 TICKETS : 1 PELUCHE', 258, 222, C.u6, 1);
  ombreSol(t, 332, SOL + 4, 90, 8, .7);
  // LA MACHINE À PINCE : une vitrine pleine de peluches (la pince bouge dans l'image)
  forme(t, 440, 92, 540, 252, (x, y) => (y < 108 ? C.p1 : y > 200 ? C.u3 : (x < 446 || x > 534) ? C.u4 : C.u0), C.k);
  for (let k = 0; k < 14; k++) { const px = 450 + (k % 7) * 12, py = 178 + (k / 7 | 0) * 10, c = [C.p2, C.c2, C.j2, C.e3, C.r3][k % 5]; forme(t, px, py, px + 10, py + 10, (a, b) => (Math.hypot(a - px - 5, b - py - 5) < 5 ? c : 0)); }
  texte(t, 'PINCE', 466, 96, C.w, 2);
  ombreSol(t, 490, SOL + 4, 56, 8, .7);
  // la table de hockey sur coussin d'air, au milieu
  forme(t, 405, 328, 535, 380, (x, y) => (y > 368 ? C.g1 : (x < 411 || x > 529 || y < 334) ? C.c1 : (Math.abs(x - 470) < 1 ? C.w : C.b1)), C.k);
  forme(t, 455, 342, 485, 360, (x, y) => (Math.hypot((x - 470) / 15, (y - 351) / 9) < 1 && Math.hypot((x - 470) / 15, (y - 351) / 9) > .8 ? C.w : 0), 0);
  for (const k of [420, 520]) t.rect(k - 3, 350, 6, 4, C.r2);
  ombreSol(t, 470, 386, 72, 10, .7);
  // le simulateur de course, de trois quarts, avec son siège (près de la sortie)
  forme(t, 772, 456, 856, 520, (x, y) => (y < 470 ? C.r1 : x < 800 ? C.g1 : C.g2), C.k);
  t.rect(782, 474, 30, 20, C.k); forme(t, 816, 492, 852, 530, (a, b) => (b < 506 ? C.r2 : C.r1), C.k);
  ombreSol(t, 812, 532, 50, 8, .7);
  // LA BORNE GÉANTE (la sortie)
  forme(t, 744, 20, 940, SOL + 70, (x, y) => {
    const u = (x - 744) / 196;
    if (y < 62) return y < 30 ? C.u3 : C.u4;
    if (y > 80 && y < 240 && u > .1 && u < .9) return C.k;
    if (y > 250 && y < 280) return C.g2;
    return u < .05 || u > .95 ? C.u5 : C.u3;
  }, C.u0);
  texte(t, 'MEGA', 770, 32, C.j2, 3, C.k);
  texte(t, 'ARCADE', 840, 36, C.p2, 2, C.k);
  for (const [x, c] of [[790, C.r2], [826, C.b3], [862, C.j2], [898, C.e3]]) forme(t, x, 256, x + 14, 270, () => c);
}
function moquette(t, vif) {
  remplir(t, 0, SOL, W, H, (x, y) => {
    const c = motif(x, y);
    if (!vif) return c || (((x + y) & 3) === 0 ? C.u1 : C.u0);
    return c === C.p1 ? C.p2 : c === C.c1 ? C.c2 : c === C.c2 ? C.c3 : c === C.j1 ? C.j2 : c === C.e2 ? C.e3 : c === C.u5 ? C.u6 : 0;
  });
}
function motif(x, y) {
  {
    const p = (y - SOL) / (H - SOL), u = (x - 480) / (.7 + p * .6) + 480, v = (y - SOL) / (.45 + p * .7);
    const T = 30, iu = Math.floor(u / T), iv = Math.floor(v / T), cel = hacher(iu, iv, 872) * 6 | 0, ou = (hacher(iu, iv, 873) - .5) * 10, ov = (hacher(iu, iv, 874) - .5) * 10, cu = ((u % T) + T) % T - ou, cv = ((v % T) + T) % T - ov;
    if (cel === 0 && Math.abs(cv - 15 - Math.sin(cu * .5) * 5) < 1.4) return C.p1;
    if (cel === 1) { const d = Math.hypot(cu - 15, cv - 15); if (d < 5) return d < 3 ? C.c1 : C.c2; if (Math.abs((cv - 15) - (cu - 15) * .35) < .9 && Math.abs(cu - 15) < 10) return C.c1; }
    if (cel === 2 && cu > 11 && cu < 19 && cv > 8 && cv < 22 && Math.abs((cu - 15) + (cv - 15) * .5) < 1.5) return C.j1;
    if (cel === 3 && Math.abs(cu - 15) < (cv - 8) * .5 && cv < 20 && cv > 8) return (Math.abs(cu - 15) > (cv - 8) * .5 - 1.5 || cv > 18.5) ? C.e2 : 0;
    if (cel === 4 && Math.hypot(cu - 15, cv - 15) < 2) return C.u5;
    return 0;
  }
}
function peindreSol(t) {
  // la moquette d'arcade : bleu nuit, petits motifs fluo serrés (planètes, éclairs, triangles)
  moquette(t, false);
  // des tickets et des jetons tombés par terre
  for (let i = 0; i < 26; i++) {
    const x = 60 + hacher(i, 1, 871) * 840 | 0, y = SOL + 20 + hacher(i, 2, 871) * 320 | 0;
    if (i % 3) { t.rect(x, y, 6, 4, C.k); t.rect(x + 1, y + 1, 4, 2, i % 2 ? C.j2 : C.g5); }
    else { t.rect(x, y, 14, 5, C.k); t.rect(x + 1, y + 1, 12, 3, C.r3); t.pt(x + 4, y + 2, C.k); }
  }
  // la moquette prend la lumière des écrans
  MUR.forEach((x, i) => { for (let y = SOL; y < SOL + 110; y++) { const l = 26 + (y - SOL) * .35; for (let k = -l; k < l; k++) t.teinte(x + 2 + k, y, PAL, COUL[JEUX[i]], .26 * (1 - (y - SOL) / 110) * (1 - Math.abs(k) / l)); } });
  // le reflet violet de la borne géante
  for (let y = SOL + 70; y < H; y++) for (let x = 700; x < 960; x++) t.teinte(x, y, PAL, C.u5, .14 * (1 - Math.abs(x - 842) / 160) * (1 - (y - SOL - 70) / 280));
  for (let y = SOL; y < H; y++) for (let x = 0; x < W; x++) t.teinte(x, y, PAL, C.k, .3 * (1 - (y - SOL) / (H - SOL)));
}
let FOND = null, CAL = null;
function neons(t, k1, k2) {
  for (let x = 0; x < 740; x += 2) { t.rect(x, 8, 2, 3, k1 > .5 ? C.p2 : C.p1); t.rect(x, 16, 2, 3, k2 > .5 ? C.c2 : C.c1); }
  if (k1 > .5) for (let x = 40; x < 740; x += 80) halo(t, x, 10, 40, C.p2, .1);
  if (k2 > .5) for (let x = 0; x < 740; x += 80) halo(t, x, 18, 40, C.c2, .1);
}
function peindreFond() {
  const t = new Toile(W, H);
  peindreMur(t);
  plafond(t);
  peindreSol(t);
  const sol = t.px.slice();
  peindreBornes(t);
  const libre = new Uint8Array(W * H);          // la moquette qu'aucun meuble ne couvre
  for (let i = W * SOL; i < W * H; i++) libre[i] = sol[i] === t.px[i] ? 1 : 0;
  vignette(t, C.u0, .45);
  neons(t, 0, 0);
  texteNeon(t, 'PLAYER 2', 770, 286, N_ROSE, 2, 0);
  FOND = t;
  const spot = (x, c0) => calque(t, c => { cone(c, x, 46, SOL + 150, 6, 70, c0, .1); halo(c, x, SOL + 150, 70, c0, .12, 2.4); });
  CAL = {
    rose: calque(t, c => neons(c, 1, 0)), cyan: calque(t, c => neons(c, 0, 1)),
    p2: calque(t, c => texteNeon(c, 'PLAYER 2', 770, 286, N_ROSE, 2, 1)),
    spot1: spot(300, C.p2), spot2: spot(660, C.c2),
    // sous la lumière noire, les motifs de la moquette ressortent par vagues
    uv: calque(t, c => { const m = new Toile(W, H); moquette(m, true); for (let i = W * SOL; i < W * H; i++) if (libre[i] && m.px[i]) c.px[i] = m.px[i]; }),
  };
}
const LUT = new Float32Array(H);
// le chenillard d'ampoules autour du comptoir à lots
function chenillard(t, temps) {
  const k0 = Math.floor(temps * 10);
  let i = 0;
  for (let x = 246; x <= 418; x += 8, i++) { const on = (i + k0) % 3 === 0; t.rect(x, 72, 2, 2, on ? C.j3 : C.j1); }
  for (let y = 80; y <= 196; y += 8, i++) for (const x of [242, 420]) { const on = (i + k0) % 3 === 0; t.rect(x, y, 2, 2, on ? C.j3 : C.j1); }
}
function poussiere(t, temps) {
  for (const [x0, c] of [[300, C.p2], [660, C.c2]]) for (let i = 0; i < 14; i++) {
    const q = (temps * (.03 + hacher(i, x0, 875) * .04) + hacher(i, 1, 875)) % 1, y = Math.round(50 + q * 300);
    const x = Math.round(x0 + (hacher(i, 2, 875) - .5) * (10 + q * 120) + Math.sin(temps * .7 + i) * 4);
    if (Math.sin(q * Math.PI) > .35) t.teinte(x, y, PAL, c, .9);
  }
}
// ---- ce qui bouge : les écrans ------------------------------------------------------
function ecran(t, jeu, x0, y0, w, h, temps, i) {
  const fond = jeu === 'pong' ? C.k : jeu === 'laby' ? C.k : C.b1;
  t.rect(x0, y0, w, h, fond);
  const T = temps + i * 1.3;
  if (jeu === 'pong') {
    t.vl(x0 + w / 2, y0 + 2, y0 + h - 3, C.g3);
    const bx = x0 + 4 + Math.abs(((T * 30) % ((w - 8) * 2)) - (w - 8)), by = y0 + 3 + Math.abs(((T * 22) % ((h - 6) * 2)) - (h - 6));
    t.rect(x0 + 2, by - 4, 2, 9, C.g7); t.rect(x0 + w - 4, by - 3, 2, 9, C.g7); t.rect(bx, by, 2, 2, C.w);
  } else if (jeu === 'envahi') {
    const dx = Math.round(Math.sin(T) * 4);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) { const x = x0 + 6 + c * 9 + dx, y = y0 + 4 + r * 7; t.rect(x, y, 5, 3, C.e3); t.rect(x + ((Math.floor(T * 2) & 1) ? 0 : 4), y + 3, 1, 2, C.e3); }
    t.rect(x0 + w / 2 + Math.round(Math.sin(T * .7) * 12) - 3, y0 + h - 5, 7, 3, C.c2);
  } else if (jeu === 'laby') {
    for (let k = 0; k < 4; k++) t.hl(x0 + 2, x0 + w - 3, y0 + 3 + k * 9, C.b2);
    for (let k = 0; k < 6; k++) t.pt(x0 + 5 + k * 6, y0 + 8, C.j3);
    const px = x0 + 4 + ((T * 18) % (w - 8)); t.rect(px, y0 + 6, 5, 5, C.j2); t.pt(px + 4, y0 + 8, C.k);
    t.rect(x0 + w - 8 - ((T * 14) % (w - 12)), y0 + 15, 5, 5, C.r2);
  } else if (jeu === 'briques') {
    const ty = y0 + ((T * 12) % (h - 8));
    bloc(t, 'TIZ'[i % 3], x0 + w / 2 - 6, ty, 4);
    for (let k = 0; k < 3; k++) for (let c = 0; c < 9; c++) if ((c + k * 3 + i) % 5) t.rect(x0 + 2 + c * 4, y0 + h - 4 - k * 4, 4, 4, [C.r2, C.j2, C.e2][(c + k) % 3]);
  } else {
    for (let k = 0; k < 5; k++) { const y = y0 + h - 2 - ((T * 30 + k * 8) % h); t.hl(x0 + w / 2 - 1 - (h - (y - y0)) * .5, x0 + w / 2 + (h - (y - y0)) * .5, y, k & 1 ? C.g3 : C.g5); }
    t.rect(x0 + w / 2 - 3, y0 + h - 7, 7, 5, C.r2);
  }
  // le reflet en biais sur la vitre
  for (let k = 0; k < Math.min(w, h); k += 1) t.teinte(x0 + w - 6 - k + (h > 20 ? 4 : 0), y0 + k, PAL, C.w, .2);
}
export const ETAT = { insert: 0 };   // > 0 : la borne géante aspire (0 → 1)
export function creer() {
  if (!FOND) peindreFond();
  const t = new Toile(W, H);
  function image(temps) {
    t.copier(FOND);
    for (let y = SOL; y < H; y++) LUT[y] = .25 + .75 * Math.max(0, Math.sin(y * .03 - temps * 1.6)) ** 3;
    CAL.uv.poserLignes(t, LUT);
    CAL.spot1.poser(t, .6 + .4 * Math.sin(temps * 2 + 300)); CAL.spot2.poser(t, .6 + .4 * Math.sin(temps * 2 + 660));
    CAL.rose.poser(t, gresille(temps, 4) > .5 ? 1 : 0); CAL.cyan.poser(t, gresille(temps, 13) > .5 ? 1 : 0);
    CAL.p2.poser(t, gresille(temps, 21));
    chenillard(t, temps);
    poussiere(t, temps);
    MUR.forEach((x, i) => {
      const x0 = x - 26 + 8, w = 40, y0 = 124, h = 55;
      ecran(t, JEUX[i], x0, y0, w, h, temps, i);
      halo(t, x + 2, y0 + 28, 46, COUL[JEUX[i]], .14 + .05 * Math.sin(temps * 3 + i));
    });
    { const px = 452 + (Math.sin(temps * .9) * .5 + .5) * 70, py = 112 + (Math.max(0, Math.sin(temps * 1.7)) * 46);
      t.vl(px, 110, py, C.g4); forme(t, px - 7, py, px + 7, py + 8, (a, b) => (b > py + 4 && Math.abs(a - px) < 3 ? 0 : C.g5)); }
    { const hx = 470 + Math.sin(temps * 3.1) * 50, hy = 351 + Math.sin(temps * 4.3) * 12; t.rect(Math.round(hx) - 3, Math.round(hy) - 2, 7, 5, C.k); t.rect(Math.round(hx) - 2, Math.round(hy) - 1, 5, 3, C.r3); }
    t.rect(784, 476, 26, 16, (Math.floor(temps * 6) & 1) ? C.r3 : C.j2);
    // les îlots du milieu (bornes vues de face, petites)
    for (const [cx, cy] of ILOTS) {
      borne(t, cx - 40, cy - 104, 38, 104, C.p2); borne(t, cx + 2, cy - 104, 38, 104, C.c2);
      ecran(t, 'envahi', cx - 34, cy - 85, 26, 34, temps, cx); ecran(t, 'laby', cx + 8, cy - 85, 26, 34, temps, cy);
    }
    // LA BORNE GÉANTE : INSERT COIN, puis elle aspire
    const ex = 764, ey = 82, ew = 156, eh = 156;
    t.rect(ex, ey, ew, eh, C.k);
    if (ETAT.insert > 0) {
      for (let r = 0; r < 9; r++) { const a = temps * 6 + r, rr = (1 - ((temps * 1.6 + r / 9) % 1)) * 70; for (let k = 0; k < 24; k++) { const b = a + k / 24 * 6.283; t.rect(ex + ew / 2 + Math.cos(b) * rr, ey + eh / 2 + Math.sin(b) * rr * .9, 2, 2, r & 1 ? C.p2 : C.c2); } }
      halo(t, ex + ew / 2, ey + eh / 2, 200, C.u6, .3 * ETAT.insert);
    } else {
      for (let y = 0; y < eh; y += 3) t.hl(ex, ex + ew - 1, ey + y, C.u0);
      if ((temps * 2 | 0) & 1) { texte(t, 'INSERT', ex + 30, ey + 52, C.j2, 4); texte(t, 'COIN', ex + 46, ey + 82, C.j2, 4); }
      texte(t, 'HI-SCORE 999999', ex + 22, ey + 16, C.r3, 1);
      halo(t, ex + ew / 2, ey + eh / 2, 120, C.j2, .1);
    }
    halo(t, 840, SOL + 60, 120, C.u5, .12, 2);
    return t;
  }
  return { image };
}
void H; void cone; void N_CYAN; void N_JAUNE; void ombreSol;
