// ---------------------------------------------------------------------------
// LE COFFRE — chapitre 7, salle 3 : le braquage.
//
// LUMIÈRE (déclarée d'abord) :
//  - des RAMPES de néon blanc-bleu au plafond : une lumière froide de banque ;
//  - les GRILLES LASER rouges (trois colonnes) qui balaient le couloir, avec
//    un trou qui monte et descend : c'est par là qu'on passe ;
//  - quand l'ALARME sonne : gyrophares rouges qui tournent, tout vire au
//    rouge ;
//  - la PORTE DU COFFRE, ronde, à droite : quand elle s'ouvre, une lueur
//    dorée (les piles de jetons) sort de l'intérieur.
//
// MATIÈRES : acier brossé riveté, tôle larmée au sol, bandes jaunes et
// noires, verre des caméras, laiton de la roue de la porte, or des lingots.
//
// CE QUI BOUGE : les rampes de néon (calques : leur nappe de lumière sur
// l'acier s'éteint avec elles), la brume froide de la chambre forte qui rampe
// au sol et que les lasers font scintiller, les caméras qui balaient, le
// digicode à côté de la porte (voyants, code qui défile), l'alarme.
//
// Plan : caméras x 190 et 560, lasers x 330 / 480 / 630, porte x 720-910.
// L'état (alarme, lasers, porte) est piloté par le script du chapitre.
// ---------------------------------------------------------------------------
import { W, H, PAL, C, MARBRE, OR, texte, halo, forme, tube, gresille, vignette, ombreSol, remplir, cone, N_CYAN, Toile, fbm, hacher, lisse } from './casino.js';
import { calque, champ, fumee } from './vivant.js';

export const BORNES = [50, 262, 910, 588];
export const SORTIE = [870, 300, 960, 520];
export const OBSTACLES = [];
const SOL = 250;
// L'état que le script règle : lasers allumés, alarme, ouverture de la porte (0..1)
export const ETAT = { lasers: true, alarme: false, ouvert: 0 };
export const LASERS = [330, 480, 630];
// Le trou dans la grille i à l'instant t, en y du décor (pieds) : [haut, bas]
export function trou(i, t) {
  const c = 425 + Math.sin(t * (.8 + i * .17) + i * 2.1) * 120;
  return [c - 38, c + 38];
}

function peindreMur(t) {
  remplir(t, 0, 0, W, SOL, (x, y) => {
    let v = 70 + (fbm(x * .2, y * .004, 2, 721) - .5) * 14 + (y / SOL) * 16;   // l'acier brossé
    const px = x % 96, py = y % 62;
    if (px < 2 || py < 2) v -= 26;                                              // les joints des plaques
    if ((px === 6 || px === 90) && (py === 6 || py === 56)) v += 40;           // les rivets
    return MARBRE.tramer(v * .9, v * .95, v * 1.1, x, y, 1.6);
  });
  forme(t, 0, SOL - 14, W, SOL, (x, y) => (((x + y) >> 3) & 1 ? C.o4 : C.k), 0);   // la bande jaune et noire
  // le mur des coffres individuels : petites portes numérotées en laiton
  forme(t, 236, 104, 684, 226, () => C.m2);
  for (let j = 0; j < 5; j++) for (let i = 0; i < 18; i++) {
    const x = 240 + i * 24.6, y = 108 + j * 23.6;
    forme(t, x, y, x + 21, y + 20, (xx, yy) => (yy < y + 2 ? C.m6 : xx > x + 18 ? C.m3 : C.m5), C.m1);
    t.rect(Math.round(x + 15), Math.round(y + 9), 3, 3, C.o4);
    if (hacher(i, j, 724) < .3) t.rect(Math.round(x + 3), Math.round(y + 4), 6, 2, C.m3);
  }
  texte(t, 'ZONE FORTE', 40, 60, C.m5, 2);
  texte(t, 'NIVEAU -3', 40, 76, C.m4, 1);
}
function peindreSol(t) {
  for (let y = SOL; y < H; y++) for (let x = 0; x < W; x++) {
    const p = (y - SOL) / (H - SOL);
    let v = 44 + p * 10 + (fbm(x * .03, y * .05, 2, 722) - .5) * 8;
    const u = (x + (y >> 1)) % 14, w = (x - (y >> 1) + 1400) % 14;              // la tôle larmée
    if ((u < 2 && ((y >> 2) & 1)) || (w < 2 && !((y >> 2) & 1))) v += 18;
    t.px[y * W + x] = MARBRE.tramer(v * .9, v * .95, v * 1.08, x, y, 1.4);
  }
  // l'anneau jaune et noir devant la porte, les traces des chariots
  for (let y = SOL; y < SOL + 70; y++) for (let x = 690; x < 940; x++) {
    const d = Math.hypot((x - 815) / 120, (y - SOL - 10) / 40);
    if (d > .9 && d < 1) t.px[y * W + x] = ((x + y) >> 3) & 1 ? C.o4 : C.k;
  }
  for (const yy of [SOL + 40, SOL + 62]) for (let x = 60; x < 700; x++) if (((x >> 2) & 3) !== 0) t.teinte(x, yy + Math.round(Math.sin(x * .01) * 3), PAL, C.m6, .3);
  // les socles des émetteurs laser
  for (const x of LASERS) { forme(t, x - 8, SOL, x + 8, SOL + 10, () => C.m3); forme(t, x - 8, H - 12, x + 8, H, () => C.m3); }
}
function peindrePorte(t) {
  const cx = 815, cy = 150, R = 98;
  forme(t, cx - R - 12, cy - R - 12, cx + R + 12, SOL, (x, y) => (Math.hypot(x - cx, y - cy) < R + 12 || y > cy ? C.m3 : 0));
  // l'intérieur (visible quand la porte s'ouvre) : piles de lingots
  for (let y = cy - R; y < cy + R; y++) for (let x = cx - R; x < cx + R; x++) {
    if (Math.hypot(x - cx, y - cy) > R) continue;
    const pile = y > cy + 10 + Math.sin(x * .3) * 4 && ((x >> 3) + (y >> 2)) & 1;
    t.pt(x, y, pile ? C.o4 : y > cy ? C.o2 : C.n1);
  }
}
// ---- ce qui bouge ---------------------------------------------------------------
// la couleur d'un point du battant (d : distance au centre, a : angle) : acier
// bombé éclairé d'en haut à gauche, anneaux, roue de laiton, verrous
function pointPorte(x, y, R, rot) {
  const d = Math.hypot(x, y), a = Math.atan2(y, x);
  const lum = -Math.cos(a + 2.35) * Math.min(1, d / R);   // + vers le haut-gauche
  const m = [C.m1, C.m2, C.m3, C.m4, C.m5, C.m6, C.m7];
  const pick = (base) => m[Math.max(0, Math.min(6, base + Math.round(lum * 1.4)))];
  if (d > R - 6) return pick(5);
  if (d > R - 10) return C.m1;
  if (d > R - 18 && d < R - 12 && ((a * 8 / Math.PI + 16) % 2) < .3) return C.m7;       // les verrous
  if (Math.abs(d - 60) < 3) return pick(Math.abs(d - 60) < 1 ? 5 : 3);
  if (d < 34) { const aa = a + rot; return Math.abs(Math.sin(aa * 3)) < .18 || d < 8 ? (d < 4 ? C.o6 : C.o5) : d > 30 ? C.o3 : d > 28 ? C.o5 : C.m2; }
  return pick(3);
}
let PORTE = null;   // le battant fermé, immobile : peint une fois
function porte(t, temps) {
  const cx = 815, cy = 150, R = 98, o = ETAT.ouvert;
  if (o > 0) halo(t, cx, cy + 30, 160, C.o5, .25 * o + .05 * Math.sin(temps * 6) * o);
  if (o === 0 && !ETAT.alarme) {
    if (!PORTE) { PORTE = []; for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) if (Math.hypot(x, y) <= R) PORTE.push((cy + y) * W + cx + x, pointPorte(x, y, R, 0)); }
    for (let k = 0; k < PORTE.length; k += 2) t.px[PORTE[k]] = PORTE[k + 1];
    return;
  }
  // le battant pivote : il s'écrase vers la droite
  const ech = 1 - o * .85, bx = cx + R * (1 - ech), rot = temps * (ETAT.alarme ? 2 : 0);
  if (ech < .05) return;
  for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) {
    if (Math.hypot(x, y) > R) continue;
    t.pt(Math.round(bx + x * ech), cy + y, pointPorte(x, y, R, rot));
  }
}
function lasers(t, temps) {
  if (!ETAT.lasers) return;
  LASERS.forEach((x, i) => {
    const [ya, yb] = trou(i, temps);
    for (let y = SOL + 10; y < H - 12; y++) {
      if (y > ya && y < yb) continue;
      const k = .7 + .3 * Math.sin(y * .3 + temps * 30);
      t.pt(x - 1, y, C.r3); t.pt(x, y, k > .8 ? C.r5 : C.r4); t.pt(x + 1, y, C.r3);
      for (let d = 2; d < 8; d++) { t.teinte(x - d, y, PAL, C.r3, .9 / d); t.teinte(x + d, y, PAL, C.r3, .9 / d); }
    }
    halo(t, x, ya, 12, C.r3, .5); halo(t, x, yb, 12, C.r3, .5);
    // les rayons horizontaux du trou (repères) : deux petits traits
    t.hl(x - 6, x + 6, Math.round(ya), C.r5); t.hl(x - 6, x + 6, Math.round(yb), C.r5);
  });
}
function cameras(t, temps) {
  for (const [cx, ph] of [[190, 0], [560, 1.7]]) {
    const a = Math.sin(temps * .7 + ph) * .6;
    forme(t, cx - 6, 70, cx + 6, 84, () => C.m4);
    forme(t, cx - 16 + a * 8, 80, cx + 16 + a * 8, 96, (x, y) => (x > cx + 10 + a * 8 ? C.k : C.m5));
    t.rect(Math.round(cx + 12 + a * 8), 86, 3, 3, (Math.floor(temps * 3) & 1) ? C.r3 : C.r1);
    if (ETAT.lasers) {
      // le champ de vision : un cône bleuté au sol
      const fx = cx + a * 260;
      for (let y = SOL + 10; y < SOL + 160; y++) { const p = (y - SOL) / 160, r = 20 + p * 70, ccx = cx + (fx - cx) * p; for (let x = Math.floor(ccx - r); x < ccx + r; x += 1) if ((x + y) & 1) t.teinte(x, y, PAL, C.c3, .12 * (1 - Math.abs(x - ccx) / r)); }
    }
  }
}
function plafond(t, temps) {
  NEONS.forEach((n, i) => n.poser(t, ETAT.alarme ? .3 : gresille(temps, [60, 320, 580][i] % 17)));
}
function alarme(t, temps) {
  if (!ETAT.alarme) return;
  // l'alarme : tout rougit, deux gyrophares tournent
  const k = .5 + .5 * Math.sin(temps * 9);
  for (let y = 0; y < H; y += 2) for (let x = (y >> 1) & 1; x < W; x += 2) t.teinte(x, y, PAL, C.r3, .1 + k * .1);
  for (const gx of [120, 600]) {
    forme(t, gx - 8, 30, gx + 8, 44, () => C.r3);
    const a = temps * 7, fx = gx + Math.cos(a) * 200;
    cone(t, gx, 44, SOL + 60, 6, 70, C.r3, .14 * (Math.cos(a) * .5 + .5));
    halo(t, fx, SOL + 40, 70, C.r3, .2, 2);
  }
  texte(t, 'ALERTE', 400, 60, (Math.floor(temps * 4) & 1) ? C.r3 : C.r5, 4);
}
// la brume froide de la chambre forte, au ras du sol ; les lasers la font scintiller
const BRUME = champ(.03, 725);
function brume(t, temps) {
  fumee(t, PAL, BRUME, [0, SOL + 4, W, H], temps * 8, temps * 1.5, .5, .4, ETAT.alarme ? C.r4 : C.c4, 2.2, (x, y) => .6 + lisse(SOL + 4, SOL + 120, y) * .5);
  if (!ETAT.lasers) return;
  LASERS.forEach((x, i) => {
    for (let k = 0; k < 6; k++) {
      const y = SOL + 14 + Math.floor(hacher(k, Math.floor(temps * 8) + i * 9, 726) * (H - SOL - 30));
      const [ya, yb] = trou(i, temps);
      if (y > ya && y < yb) continue;
      if (BRUME[((((y >> 1) + (temps * 1.5 | 0)) & 255) << 8) | ((x + (temps * 8 | 0)) & 255)] > .5) { t.pt(x - 2, y, C.r5); t.pt(x + 2, y + 1, C.r4); }
    }
  });
}
// le digicode à gauche de la porte : voyants, code qui défile
function digicode(t, temps) {
  const x0 = 694, y0 = 134;
  t.rect(x0 + 3, y0 + 3, 14, 6, C.k);
  const code = String(Math.floor(hacher(Math.floor(temps * 3), 0, 727) * 9000) + 1000);
  if (!ETAT.alarme) for (let i = 0; i < 4; i++) t.rect(x0 + 4 + i * 3, y0 + 5, 2, 2, (Math.floor(temps * 6) + i) % 4 === 0 ? C.q4 : C.q2); else texte(t, 'X', x0 + 8, y0 + 3, C.r3);
  void code;
  t.rect(x0 + 4, y0 + 34, 3, 3, ETAT.alarme ? ((Math.floor(temps * 8) & 1) ? C.r5 : C.r3) : C.r1);
  t.rect(x0 + 13, y0 + 34, 3, 3, ETAT.ouvert > 0 ? C.q4 : (Math.floor(temps * 1.5) % 3 === 0 ? C.q3 : C.q1));
}

let FOND = null, NEONS = null;
function peindreFond() {
  const t = new Toile(W, H);
  peindreMur(t);
  peindreSol(t);
  peindrePorte(t);
  // le boîtier du digicode
  forme(t, 694, 134, 714, 174, (x, y) => (x === 694 || y === 134 ? C.m6 : y > 142 && y < 168 && x > 697 && x < 711 && ((x - 698) % 5 < 3) && ((y - 143) % 6 < 4) ? C.m3 : C.m4));
  vignette(t, C.n0, .45);
  for (const x0 of [60, 320, 580]) tube(t, x0, 24, x0 + 200, 24, N_CYAN, 0, 2);
  FOND = t;
  // chaque rampe et sa nappe de lumière froide sur l'acier brossé
  NEONS = [60, 320, 580].map(x0 => calque(t, c => {
    tube(c, x0, 24, x0 + 200, 24, N_CYAN, 1, 2);
    for (let y = 28; y < SOL - 14; y++) for (let x = Math.max(0, x0 - 130); x < Math.min(W, x0 + 330); x++) {
      const dx = Math.max(0, Math.abs(x - x0 - 100) - 80), k = Math.exp(-((dx / 50) ** 2)) * Math.exp(-(y - 28) / 90);
      if (k > .05) c.teinte(x, y, PAL, C.c5, k * .32);
    }
    for (let y = SOL + 2; y < SOL + 60; y++) for (let x = x0; x < x0 + 200; x++) c.teinte(x, y, PAL, C.c4, .18 * (1 - (y - SOL) / 60));
  }));
}
export function creer() {
  if (!FOND) peindreFond();
  const t = new Toile(W, H);
  function image(temps) {
    t.copier(FOND);
    plafond(t, temps);
    porte(t, temps);
    brume(t, temps);
    cameras(t, temps);
    lasers(t, temps);
    digicode(t, temps);
    alarme(t, temps);
    return t;
  }
  return { image };
}
void OR; void hacher; void ombreSol;
