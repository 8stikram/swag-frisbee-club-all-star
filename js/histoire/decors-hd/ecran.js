// ---------------------------------------------------------------------------
// LE GRAND ÉCRAN — chapitre 8, salle 5 : le boss. Un vieux cinéma immense ;
// on se bat sur la scène, devant l'écran, et l'écran change de jeu à chaque
// phase de PAC-MICKELIX INVADER (cartoon, palets, briques, labyrinthe).
//
// LUMIÈRE (déclarée d'abord) :
//  - L'ÉCRAN est la source : sa lumière blanche (ou la couleur de la phase)
//    tombe sur la scène et dessine le bord des rideaux ;
//  - le FAISCEAU du projecteur traverse la salle depuis la cabine (haut à
//    droite), plein de poussière qui danse ;
//  - la rampe de la scène : une rangée d'ampoules dorées au bord du plancher.
//
// MATIÈRES : velours rouge des rideaux (plis profonds), or du cadre de scène,
// plancher de bois ciré, toile de l'écran (grain), sièges rouges au fond.
//
// CE QUI BOUGE : l'écran (selon la phase) et SA LUMIÈRE, qui papillote comme
// un vieux projecteur sur le plancher et la tranche des rideaux (calques, un
// par couleur de phase) ; le faisceau du projecteur et sa poussière ; les
// deux poursuites qui balaient la scène ; les ampoules de la rampe qui
// scintillent une à une.
//
// ETAT.phase : 'toon' | 'pong' | 'tetris' | 'pac' (tenu par le script).
// ---------------------------------------------------------------------------
import { W, H, PAL, C, VELOURS, ROUILLE, texte, halo, forme, remplir, cone, bloc, carreBloc, COUL_BLOCS, ombreSol, Toile, fbm, hacher, lisse } from './oublie.js';
import { calque } from './vivant.js';

export const BORNES = [50, 262, 910, 588];
export const SORTIE = null;
export const OBSTACLES = [];
export const ETAT = { phase: (globalThis.process && process.env.PHASE) || 'toon', flash: 0 };
const SOL = 250;
const EC = { x0: 150, y0: 24, x1: 810, y1: 236 };

function peindreSalle(t) {
  // le mur noir du fond, le cadre de scène doré, les rideaux rouges
  remplir(t, 0, 0, W, SOL, (x, y) => (((x >> 3) + (y >> 3)) & 1 ? C.d1 : C.k));
  for (const [a, b] of [[0, 150], [810, 960]]) {
    remplir(t, a, 0, b, SOL, (x, y) => {
      // des plis ronds : crête claire, creux presque noir, le bas qui s'évase
      const ph = (x - a) * .2 + Math.sin(y * .02 + x * .01) * .4 + (y / SOL) ** 3 * .8, pli = Math.sin(ph) * .5 + .5;
      const v = 16 + pli ** 1.6 * 84 + (y / SOL) * 8 + (fbm(x * .02, y * .02, 2, 851) - .5) * 8 + (Math.cos(ph) > .85 ? 14 : 0);
      return VELOURS.tramer(v * 1.5, v * .3, v * .4, x, y, 1.6);
    });
  }
  // la cantonnière en haut, à franges
  remplir(t, 0, 0, W, 22, (x, y) => (y > 18 ? ((x >> 2) & 1 ? C.o4 : C.o2) : VELOURS.tramer(90 + Math.sin(x * .1) * 30, 18, 24, x, y, 1.5)));
  // le cadre doré autour de l'écran
  forme(t, EC.x0 - 10, EC.y0 - 6, EC.x1 + 10, EC.y1 + 6, (x, y) => (x < EC.x0 - 2 || x > EC.x1 + 2 || y < EC.y0 - 2 || y > EC.y1 + 2 ? (((x + y) >> 1) & 1 ? C.o4 : C.o3) : 0), C.o2);
}
function peindreSol(t) {
  // le plancher de la scène, en planches qui fuient vers nous
  remplir(t, 0, SOL, W, H, (x, y) => {
    const p = (y - SOL) / (H - SOL), u = (x - 480) / (1 + p * 1.4), larg = 26;
    const planche = Math.floor(u / larg + 100), joint = (((u % larg) + larg) % larg) < 1.2;
    if (joint) return C.z1;
    const v = 70 + (hacher(planche, 0, 852) - .5) * 24 + (fbm(u * .3, y * .02, 2, 853 + planche) - .5) * 18 - p * 18;
    return ROUILLE.tramer(v * 1.6, v * 1.05, v * .7, x, y, 1.4);
  });
  // le plancher hors de la lumière de l'écran (la lumière est un calque)
  for (let y = SOL; y < H; y++) for (let x = 0; x < W; x++) {
    const d = Math.hypot((x - 480) / 420, (y - SOL) / 230);
    const nuit = Math.min(1, Math.max(0, (d - .75) / .5));
    if (nuit > 0) t.teinte(x, y, PAL, C.k, .32 * nuit);
  }
  // la rampe : les ampoules au bord avant de la scène
  for (let x = 20; x < W; x += 26) { halo(t, x + 3, H - 12, 24, C.o5, .22); t.rect(x - 1, H - 8, 8, 3, C.o2); t.rect(x, H - 14, 6, 6, C.o4); t.rect(x + 1, H - 13, 3, 2, C.o6); }
}
// Les accessoires de la scène : deux vieilles enceintes, un micro sur pied, des marques de scotch au sol
function accessoires(t) {
  for (const x0 of [60, 840]) {
    forme(t, x0, 196, x0 + 60, 290, (x, y) => (x < x0 + 4 || x > x0 + 56 || y < 200 || y > 286 ? C.z1 : C.k), C.k);
    for (const [cy, r] of [[222, 14], [262, 20]]) forme(t, x0 + 30 - r, cy - r, x0 + 30 + r, cy + r, (x, y) => { const d = Math.hypot(x - x0 - 30, y - cy); return d < r ? (d < r * .35 ? C.g4 : d < r * .8 ? C.g2 : C.g3) : 0; }, 0);
    ombreSol(t, x0 + 30, 292, 40, 7, .7);
  }
  // le micro, au milieu, devant l'écran
  t.rect(479, 210, 3, 64, C.g2); forme(t, 474, 200, 486, 214, (x, y) => (y < 207 ? C.g5 : C.g3)); forme(t, 466, 272, 494, 278, () => C.g2); ombreSol(t, 480, 280, 22, 5, .6);
  // les croix de scotch blanc (les marques des comédiens)
  for (const [x, y] of [[200, 380], [760, 380], [480, 470], [300, 540], [660, 540]]) { t.ligne(x - 7, y - 4, x + 7, y + 4, C.g6); t.ligne(x - 7, y + 4, x + 7, y - 4, C.g6); }
}
let FOND = null, LUMIERE = null, FAISCEAU = null;
// la lumière de l'écran : sur le plancher (plus forte au fond), et sur la tranche des rideaux
function lumiereEcran(c, coul) {
  for (let y = SOL; y < H; y++) for (let x = 0; x < W; x++) {
    const d = Math.hypot((x - 480) / 420, (y - SOL) / 230);
    if (d < 1) c.teinte(x, y, PAL, coul, .26 * (1 - d));
  }
  for (const xe of [EC.x0 - 12, EC.x1 + 12]) for (let y = 22; y < SOL; y++) for (let x = xe - 70; x < xe + 70; x++) {
    const d = Math.abs(x - xe) / 70;
    if (d < 1) c.teinte(x, y, PAL, coul, .24 * (1 - d) ** 2);
  }
}
function peindreFond() {
  const t = new Toile(W, H);
  peindreSalle(t);
  peindreSol(t);
  accessoires(t);
  FOND = t;
  LUMIERE = { blanc: calque(t, c => lumiereEcran(c, C.o6)), cyan: calque(t, c => lumiereEcran(c, C.c2)), jaune: calque(t, c => lumiereEcran(c, C.j2)) };
  // le faisceau du projecteur : de la cabine (en haut à droite) vers l'écran
  FAISCEAU = calque(t, c => {
    for (let k = 0; k < 1; k += .0025) {
      const x = 950 - k * 470, y = 6 + k * 120, r = 3 + k * 70;
      for (let d = -r; d <= r; d += 1) { const yy = Math.round(y + d * .5), xx = Math.round(x + d * .3); if (yy < SOL && ((xx + yy) & 1)) c.teinte(xx, yy, PAL, C.o6, .1 * (1 - Math.abs(d) / r) * (1 - k * .5)); }
    }
  });
}
// ---- l'écran, selon la phase -------------------------------------------------------
function grain(t, temps, x0, y0, x1, y1, c, n) {
  const k = Math.floor(temps * 12);
  for (let i = 0; i < n; i++) t.pt(x0 + hacher(i, k, 854) * (x1 - x0), y0 + hacher(i, k + 1, 855) * (y1 - y0), c);
}
function ecranToon(t, temps) {
  remplir(t, EC.x0, EC.y0, EC.x1, EC.y1, (x, y) => (y > 190 ? C.g5 : C.g7));
  // un bateau à vapeur qui tangue, sa cheminée qui fume en ronds
  const bx = 300 + Math.sin(temps * .7) * 40, by = 180 + Math.sin(temps * 3) * 3;
  forme(t, bx - 60, by - 10, bx + 60, by + 14, (x, y) => (y < by ? C.g6 : C.g1), C.g0);
  forme(t, bx - 20, by - 40, bx + 24, by - 10, (x, y) => (y < by - 32 ? C.g1 : C.w), C.g0);
  for (const k of [0, 1]) forme(t, bx + k * 18 - 6, by - 70, bx + k * 18 + 4, by - 40, (x, y) => (y < by - 64 ? C.g0 : C.g3), C.g0);
  for (let i = 0; i < 4; i++) { const f = (temps * .6 + i / 4) % 1, cx = bx - 2 + f * 40, cy = by - 76 - f * 60, r = 4 + f * 10; forme(t, cx - r, cy - r, cx + r, cy + r, (x, y) => (Math.hypot(x - cx, y - cy) < r ? C.g6 : 0), C.g1); }
  for (let x = EC.x0; x < EC.x1; x += 4) t.pt(x, 192 + Math.round(Math.sin(x * .05 + temps * 4) * 3), C.g3);
  texte(t, 'STEAMBOAT', 600, 40, C.g1, 3);
  grain(t, temps, EC.x0, EC.y0, EC.x1, EC.y1, C.g3, 140);
  if (Math.floor(temps * 7) % 9 === 0) t.vl(EC.x0 + hacher(Math.floor(temps * 7), 0, 856) * 660, EC.y0, EC.y1, C.g2);
}
function ecranPong(t, temps) {
  remplir(t, EC.x0, EC.y0, EC.x1, EC.y1, () => C.k);
  for (let y = EC.y0 + 6; y < EC.y1; y += 16) t.rect(478, y, 4, 9, C.g5);
  texte(t, String(Math.floor(temps) % 10), 400, 40, C.g7, 6); texte(t, String((Math.floor(temps / 3) + 4) % 10), 528, 40, C.g7, 6);
  const by = EC.y0 + 20 + Math.abs(((temps * 120) % 360) - 180) * .9;
  t.rect(EC.x0 + 20, by - 26, 10, 52, C.w); t.rect(EC.x1 - 30, by - 30 + Math.sin(temps * 3) * 10, 10, 52, C.w);
}
function ecranTetris(t, temps) {
  remplir(t, EC.x0, EC.y0, EC.x1, EC.y1, (x, y) => (((x - EC.x0) % 22 < 1 || (y - EC.y0) % 22 < 1) ? C.b1 : C.k));
  for (let c = 0; c < 30; c++) { const h = 1 + (hacher(c, 0, 857) * 4 | 0); for (let r = 0; r < h; r++) carreBloc(t, EC.x0 + c * 22, EC.y1 - 22 - r * 22, 22, COUL_BLOCS['IOTLSZJ'[(c + r) % 7]]); }
  const k = Math.floor(temps * 1.2), y = EC.y0 + ((temps * 1.2) % 1) * 120;
  bloc(t, 'IOTLSZJ'[k % 7], EC.x0 + 200 + (k * 97) % 360, y, 22, k & 1);
}
function ecranPac(t, temps) {
  remplir(t, EC.x0, EC.y0, EC.x1, EC.y1, () => C.k);
  for (const y of [50, 130, 210]) { t.rect(EC.x0 + 20, y, 620, 3, C.b2); }
  for (let x = EC.x0 + 40; x < EC.x1 - 20; x += 24) for (const y of [90, 170]) t.rect(x, y, 4, 4, C.j3);
  const px = EC.x0 + 40 + ((temps * 120) % 600), bouche = Math.abs(Math.sin(temps * 12)) * .8;
  forme(t, px - 16, 74, px + 16, 106, (x, y) => { const a = Math.abs(Math.atan2(y - 90, x - px)); return Math.hypot(x - px, y - 90) < 16 && a > bouche ? C.j2 : 0; }, 0);
  for (let i = 0; i < 3; i++) { const gx = px - 70 - i * 44; forme(t, gx - 14, 152, gx + 14, 186, (x, y) => (Math.hypot(x - gx, y - 166) < 14 || (y > 166 && y < 184 && Math.abs(x - gx) < 14 && ((x + Math.floor(temps * 8)) % 6 < 4 || y < 180)) ? [C.r2, C.p2, C.c2][i] : 0), 0); t.rect(gx - 7, 160, 5, 6, C.w); t.rect(gx + 3, 160, 5, 6, C.w); }
}
export function creer() {
  if (!FOND) peindreFond();
  const t = new Toile(W, H);
  function image(temps) {
    t.copier(FOND);
    // la lumière de l'écran papillote comme un vieux projecteur
    const pap = .78 + .14 * Math.sin(temps * 23) * Math.sin(temps * 7.3) + (hacher(Math.floor(temps * 12), 0, 859) < .08 ? -.3 : 0);
    ({ tetris: LUMIERE.cyan, pac: LUMIERE.jaune }[ETAT.phase] || LUMIERE.blanc).poser(t, pap);
    FAISCEAU.poser(t, .7 + .3 * pap);
    const f = { toon: ecranToon, pong: ecranPong, tetris: ecranTetris, pac: ecranPac }[ETAT.phase] || ecranToon;
    f(t, temps);
    // la poussière qui danse dans le faisceau
    for (let i = 0; i < 46; i++) { const k = (temps * .04 + hacher(i, 1, 858)) % 1, d = (hacher(i, 0, 858) - .5) * 2 * (3 + k * 70); t.pt(Math.round(950 - k * 470 + d * .3 + Math.sin(temps + i) * 3), Math.round(6 + k * 120 + d * .5), (i & 3) ? C.o5 : C.o6); }
    // les ampoules de la rampe scintillent une à une
    for (let x = 20, i = 0; x < W; x += 26, i++) if (Math.sin(temps * 3 + i * 1.7) > .8) { t.rect(x, H - 14, 6, 6, C.o6); t.rect(x + 1, H - 13, 3, 2, C.w); }
    // au sol, la phase se dessine sur le plancher
    if (ETAT.phase === 'pong') for (let y = SOL + 10; y < H - 20; y += 22) t.rect(478, y, 4, 12, C.g6);
    if (ETAT.phase === 'pac') {
      for (const y of [330, 430, 530]) for (let x = 90; x < 870; x += 2) if (((x / 120) | 0) % 2 === ((y / 100) | 0) % 2) t.rect(x, y, 2, 3, C.b2);
      halo(t, 480, 430, 360, C.b2, .08, 2);
    }
    if (ETAT.phase === 'tetris') for (let x = 50; x < 910; x += 48) for (let y = SOL + 14; y < H; y += 4) t.pt(x, y, C.c1);
    for (const [x0, c] of [[300, C.o6], [660, C.o6]]) { const x = x0 + Math.sin(temps * .6 + x0) * 60; cone(t, x, 22, SOL + 180, 8, 80, c, .06); halo(t, x, SOL + 180, 80, c, .1, 2.4); }
    if (ETAT.flash > 0) halo(t, 480, 130, 420, C.w, ETAT.flash * .6);
    void cone; void fbm;
    return t;
  }
  return { image };
}
void H; void C;
