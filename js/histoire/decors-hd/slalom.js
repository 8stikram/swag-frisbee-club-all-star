// ---------------------------------------------------------------------------
// LE SLALOM CLUB — chapitre 6 « Laser Game », salle 3 : le bunker underground
// de Lille où l'on danse le hardstyle EN ROLLERS (c'est obligatoire).
//
// LUMIÈRE (déclarée d'abord) :
//  - le MUR DE LED derrière les platines : il pulse au rythme (150 BPM) et
//    change de couleur, il éclaire la cabine du DJ et la fumée ;
//  - la PISTE à dalles lumineuses : chaque dalle s'allume à son tour ;
//  - des LASERS VERTS en éventail depuis la cabine, visibles dans la fumée ;
//  - au-dessus de l'entrée, une ampoule rouge de bunker (tout le reste est
//    du béton dans le noir).
//
// MATIÈRES : béton brut coffré (on voit les planches du coffrage), voûte en
// berceau, tags, caissons de basses en contreplaqué noir, grille de métal
// de la cabine, dalles de plexiglas de la piste, rollers sur leur étagère.
//
// CE QUI BOUGE : le mur de LED (sa lumière, peinte une fois par couleur,
// éclaire la voûte, la cabine et se reflète sur le béton ciré du sol), les
// dalles de la piste, les lasers dans la fumée qui roule, les membranes des
// caissons qui cognent au tempo, l'ampoule de bunker, les néons qui grésillent.
//
// Plan : voûte et mur 0-250, mur de LED x 350-610 y 40-150, cabine du DJ
// x 330-630 y 150-250, caissons x 60-180 et 780-900, étagère à rollers
// x 200-300, piste au sol x 250-710 y 300-520. Sortie à droite (l'escalier).
// ---------------------------------------------------------------------------
import { W, H, PAL, C, NUIT, BETON, ROUGE, VERT, MAGENTA, BLEU, OR, texte, halo, forme, tube, texteNeon, gresille, vignette, ombreSol, remplir, N_VERT, N_MAGENTA, N_ROUGE, Toile, fbm, hacher, lisse } from './neon.js';
import { calque, champ, fumee as brume } from './vivant.js';

export const BORNES = [50, 262, 910, 588];
export const SORTIE = [870, 300, 960, 520];
export const OBSTACLES = [];
const SOL = 250;
const BPM = 150 / 60;
export const PISTE = { x0: 250, x1: 710, y0: 300, y1: 520, n: 8, m: 5 };

function peindreBunker(t) {
  remplir(t, 0, 0, W, SOL, (x, y) => {
    // la voûte en berceau : plus sombre vers les bords hauts
    const voute = Math.max(0, 1 - Math.hypot((x - 480) / 560, y / 90)) * 0;
    let v = 30 + (fbm(x * .015, y * .03, 4, 121) - .5) * 18 + y * .06 + voute;
    if (y % 22 === 0) v -= 8;                                              // les planches du coffrage
    if (hacher(x >> 2, y >> 2, 122) < .02) v -= 10;                         // les trous de banche
    return BETON.tramer(v * .9, v * .9, v * 1.05, x, y, 1.6);
  });
  // l'arc de la voûte
  for (let x = 0; x < W; x++) { const y = Math.round(30 - Math.sqrt(Math.max(0, 1 - ((x - 480) / 520) ** 2)) * 28); for (let k = 0; k <= y; k++) t.pt(x, k, C.k); t.pt(x, y + 1, C.g2); }
  // des tags sur le béton
  const TAGS = [['HARD', 40, 120, C.p3, 3], ['STYLE', 690, 70, C.v2, 3], ['BASSEM', 214, 72, C.g4, 2], ['150', 660, 190, C.o3, 2]];
  for (const [s, x, y, c, e] of TAGS) texte(t, s, x, y, c, e);
  t.rect(0, SOL - 6, W, 6, C.k);
}
function peindreCabine(t) {
  // le cadre du mur de LED
  forme(t, 342, 34, 618, 156, (x, y) => (x < 350 || x > 610 || y < 40 || y > 150 ? C.g2 : C.k));
  // la cabine : une console en grille de métal, platines et table de mixage
  forme(t, 320, 150, 640, 252, (x, y) => {
    if (y < 160) return C.g4;
    if (((x >> 1) + (y >> 1)) & 1 && y > 170) return C.g1;
    return C.g2;
  });
  for (const cx of [380, 580]) {
    forme(t, cx - 26, 134, cx + 26, 152, (x, y) => (y < 138 ? C.g4 : C.g2));
    for (let a = 0; a < 6.3; a += .08) t.pt(Math.round(cx + Math.cos(a) * 16), Math.round(142 + Math.sin(a) * 4), C.g6);
  }
  forme(t, 440, 132, 520, 152, (x, y) => (y < 136 ? C.g5 : ((x >> 2) & 1 && y > 140 && y < 148) ? C.g6 : C.g2));
  texteNeon(t, 'SLALOM CLUB', 382, 170, N_MAGENTA, 3, 1);
  ombreSol(t, 480, 256, 170, 8, .6, C.k);
}
function peindreCaissons(t) {
  for (const x0 of [60, 120, 780, 840]) for (let k = 0; k < 2; k++) {
    const y0 = 150 + k * 50;
    forme(t, x0, y0, x0 + 56, y0 + 48, (x, y) => {
      const d = Math.hypot(x - x0 - 28, y - y0 - 24);
      if (d < 18) return d < 6 ? C.g3 : d < 16 ? (y - y0 - 24 < -(d * .5) ? C.g2 : C.g1) : d < 17 ? C.g5 : C.g4;
      if (x - x0 < 2 || y - y0 < 2) return C.n3;                            // l'arête du contreplaqué
      return (x + y) % 5 ? C.n1 : C.n2;
    });
  }
  ombreSol(t, 120, 252, 70, 6, .6, C.k); ombreSol(t, 840, 252, 70, 6, .6, C.k);
}
function peindreRollers(t) {
  // l'étagère à rollers et le panneau
  forme(t, 196, 96, 304, 112, () => C.o4);
  texte(t, 'ROLLERS', 216, 99, C.k); texte(t, 'OBLIGATOIRES', 202, 106, C.k);
  for (let r = 0; r < 3; r++) {
    const y = 140 + r * 36;
    t.rect(196, y + 22, 108, 4, C.b3); t.hl(196, 303, y + 22, C.b4);
    for (let i = 0; i < 4; i++) {
      const x = 204 + i * 26, c = [C.p3, C.c3, C.v2, C.o3][(i + r) % 4];
      forme(t, x, y, x + 18, y + 22, (xx, yy) => (yy > y + 17 ? (((xx - x) % 6) < 4 ? C.g6 : 0) : yy < y + 4 && xx > x + 12 ? 0 : c));
    }
  }
}
function peindreEntree(t) {
  // l'escalier vers la surface, à droite : une porte blindée ouverte
  forme(t, 880, 60, 960, 252, (x, y) => {
    if (x > 892 && y > 76) return y > 240 - (x - 892) * .8 && ((y - (240 - (x - 892) * .8)) % 12 < 2) ? C.g3 : C.n0;
    return BETON.tramer(50, 50, 56, x, y, 1.4);
  });
  texte(t, 'SORTIE', 902, 64, C.v3);
}
function peindreSol(t) {
  for (let y = SOL; y < H; y++) for (let x = 0; x < W; x++) {
    const p = (y - SOL) / (H - SOL);
    let v = 22 + p * 10 + (fbm(x * .02, y * .04, 3, 123) - .5) * 8;
    if (hacher(x >> 1, y >> 1, 124) < .015) v += 12;                         // les gravillons
    t.px[y * W + x] = BETON.tramer(v, v * .95, v * 1.1, x, y, 1.4);
  }
  // les rayures des roues de rollers : de grandes courbes
  for (let i = 0; i < 18; i++) {
    const cx = 480 + (hacher(i, 0, 125) - .5) * 700, cy = 420 + (hacher(i, 1, 125) - .5) * 200, r = 60 + hacher(i, 2, 125) * 160, a0 = hacher(i, 3, 125) * 6.3;
    for (let a = a0; a < a0 + 1.4; a += .01) t.teinte(Math.round(cx + Math.cos(a) * r), Math.round(cy + Math.sin(a) * r * .35), PAL, C.g5, .35);
  }
}
// ---- ce qui bouge ---------------------------------------------------------------
function battement(temps) { const b = (temps * BPM) % 1; return Math.max(0, 1 - b * 3); }
const COULS = [[C.p3, C.p4], [C.v2, C.v3], [C.c3, C.c4], [C.r3, C.r4]];
function murLed(t, temps) {
  const beat = battement(temps), mesure = Math.floor(temps * BPM / 4) % 4;
  const couls = COULS[mesure];
  for (let y = 42; y < 150; y += 4) for (let x = 352; x < 610; x += 4) {
    const u = (x - 480) / 130, v = (y - 96) / 54;
    const onde = Math.sin(Math.hypot(u, v) * 7 - temps * 6) * .5 + .5;
    const k = onde * (.4 + beat * .6);
    t.rect(x, y, 3, 3, k > .66 ? couls[1] : k > .33 ? couls[0] : C.n1);
  }
}
function piste(t, temps) {
  const { x0, x1, y0, y1 } = PISTE, n = 8, m = 5, beat = battement(temps);
  const pas = Math.floor(temps * BPM * 2);
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) {
    const p0 = j / m, p1 = (j + 1) / m;
    const ya = Math.round(y0 + (y1 - y0) * p0), yb = Math.round(y0 + (y1 - y0) * p1);
    const allume = hacher(i, j + pas * 13, 126) < .45, c = [C.p3, C.v3, C.c3, C.o4, C.r3][(i + j + pas) % 5];
    for (let y = ya + 1; y < yb - 1; y++) {
      const p = (y - y0) / (y1 - y0), w = (x1 - x0) * (.82 + p * .18), cx = (x0 + x1) / 2;
      const xa = Math.round(cx - w / 2 + w * i / n), xb = Math.round(cx - w / 2 + w * (i + 1) / n);
      for (let x = xa + 1; x < xb - 1; x++) {
        const bord = x === xa + 1 || x === xb - 2 || y === ya + 1 || y === yb - 2;
        if (bord) t.teinte(x, y, PAL, allume ? c : C.g4, allume ? .7 : .35);
        else if (allume) t.teinte(x, y, PAL, c, .26 + beat * .26);
        else if (((x + y) & 3) === 0) t.teinte(x, y, PAL, C.g4, .15);
      }
    }
  }
}
const FUMEE = champ(.028, 128);
function lasers(t, temps) {
  const beat = battement(temps), ox = (temps * 9) | 0;
  for (let i = 0; i < 9; i++) {
    const a = Math.PI / 2 + (i - 4) * .22 + Math.sin(temps * 1.3) * .25;
    for (let k = 10; k < 700; k += 1) {
      const x = Math.round(480 + Math.cos(a) * k), y = Math.round(150 + Math.sin(a) * k * .7);
      if (y >= H || x < 0 || x >= W) break;
      if (FUMEE[(((y >> 1) & 255) << 8) | ((x + ox) & 255)] > .5 || k % 4 === 0) t.teinte(x, y, PAL, C.v3, .3 + beat * .4);
    }
  }
}
function fumee(t, temps) {
  brume(t, PAL, FUMEE, [0, 120, W, H], temps * 7, -temps * 3, .55, .3, C.g5, 1.6);
}
// les membranes des caissons cognent au tempo
function caissons(t, temps) {
  const b = battement(temps);
  for (const x0 of [60, 120, 780, 840]) for (let k = 0; k < 2; k++) {
    const cx = x0 + 28, cy = 150 + k * 50 + 24, r = 6 + Math.round(b * 3);
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) { const d = Math.hypot(x, y); if (d <= r) t.pt(cx + x, cy + y, d < 3 ? C.g5 : d > r - 1 ? C.g1 : C.g3); }
  }
}
function ampoule(t, temps) {
  const k = .6 + .4 * Math.sin(temps * 1.7);
  t.rect(918, 40, 6, 8, C.r3); t.pt(920, 42, C.r5); halo(t, 921, 46, 50, C.r3, .35 * k);
}

let FOND = null, LED = null, TUBES = null;
function peindreFond() {
  const t = new Toile(W, H);
  peindreBunker(t);
  peindreCabine(t);
  peindreCaissons(t);
  peindreRollers(t);
  peindreEntree(t);
  peindreSol(t);
  vignette(t, C.n0, .5);
  tube(t, 40, 40, 40, 230, N_VERT, 0, 2); tube(t, 920, 90, 920, 230, N_ROUGE, 0, 2);
  FOND = t;
  // la lumière du mur de LED, une par couleur : la voûte, la cabine, et le
  // reflet sur le béton ciré (une nappe étirée sous la cabine)
  LED = COULS.map(([c0]) => calque(t, c => {
    halo(c, 480, 96, 330, c0, .3, 1);
    for (let y = SOL + 2; y < H; y++) for (let x = 260; x < 700; x++) {
      const p = (y - SOL) / (H - SOL), d = Math.abs(x - 480) / (170 + p * 50);
      if (d < 1) c.teinte(x, y, PAL, c0, .5 * (1 - d) * (1 - p) ** 1.5);
    }
  }));
  TUBES = [
    calque(t, c => { tube(c, 40, 40, 40, 230, N_VERT, 1, 2); for (let y = SOL + 2; y < SOL + 70; y++) for (let x = 30; x < 52; x++) c.teinte(x, y, PAL, C.v2, .3 * (1 - (y - SOL) / 70) * (1 - Math.abs(x - 41) / 11)); }),
    calque(t, c => { tube(c, 920, 90, 920, 230, N_ROUGE, 1, 2); for (let y = SOL + 2; y < SOL + 70; y++) for (let x = 908; x < 932; x++) c.teinte(x, y, PAL, C.r2, .3 * (1 - (y - SOL) / 70) * (1 - Math.abs(x - 921) / 12)); }),
  ];
}
export function creer() {
  if (!FOND) peindreFond();
  const t = new Toile(W, H);
  function image(temps) {
    t.copier(FOND);
    const beat = battement(temps), mesure = Math.floor(temps * BPM / 4) % 4;
    LED[mesure].poser(t, .45 + beat * .55);
    TUBES[0].poser(t, gresille(temps, 21)); TUBES[1].poser(t, 1);
    murLed(t, temps);
    caissons(t, temps);
    piste(t, temps);
    fumee(t, temps);
    lasers(t, temps);
    ampoule(t, temps);
    return t;
  }
  return { image };
}
void NUIT; void ROUGE; void VERT; void MAGENTA; void BLEU; void OR; void lisse; void fbm;
