// ---------------------------------------------------------------------------
// LE PENTHOUSE DU CROUPIER — chapitre 7, salle 4 : l'arène de Mikratos.
// Une scène de concert d'idole ET un temple grec en or, tout en haut de la
// Tour Jackpot. La ville est en bas, très loin, derrière les vitres.
//
// LUMIÈRE (déclarée d'abord) :
//  - l'ÉCRAN DE LED de la scène, turquoise : il pulse au tempo (140 BPM) ;
//  - des PROJECTEURS de concert qui balaient (turquoise, puis rouges en
//    phase 2) ;
//  - deux BRASEROS de bronze devant les colonnes : éteints en phase 1, ils
//    flambent quand la rage spartiate commence ;
//  - la VILLE de nuit derrière les vitres : des milliers de fenêtres.
//
// MATIÈRES : colonnes doriques en or, fronton à frise (notes de musique et
// chaînes), marbre blanc et or de l'arène, méandre grec au bord, caissons
// d'enceintes noirs, verre des baies, bannières de velours rouge.
//
// PROFONDEUR : derrière les vitres, trois plans de tours (les plus lointaines
// noyées dans la brume violette), et tout en bas une mer de nuages où l'on
// devine la ville ; reflets en biais sur le verre.
//
// CE QUI BOUGE : la mer de nuages qui dérive sous la tour, les feux rouges
// d'obstacle qui clignotent au sommet des tours, un avion qui passe au loin,
// des fenêtres qui s'allument et s'éteignent, l'écran de LED et sa lueur
// (calques), les anneaux de l'arène au tempo, les projecteurs, les braseros.
//
// Plan : baies x 0-960 y 0-230, colonnes x 70 / 210 / 750 / 890, scène
// x 300-660 y 140-250 et fronton au-dessus, braseros x 150 et 810, arène
// centrée (480, 420). Pas de sortie : on se bat ici.
// ---------------------------------------------------------------------------
import { W, H, PAL, C, VELOURS, OR, MARBRE, texte, halo, forme, tube, texteNeon, vignette, ombreSol, remplir, cone, N_MIKU, N_ROSE, Toile, fbm, hacher, lisse } from './casino.js';
import { calque, champ, fumee } from './vivant.js';

export const BORNES = [50, 262, 910, 588];
export const SORTIE = null;
export const OBSTACLES = [];
export const ETAT = { phase: 1 };
export const BPM = 140 / 60;
const SOL = 236;

// les tours : trois plans, du plus lointain (pâle, dans la brume) au plus proche
const TOURS = [];
for (const [plan, n, g] of [[0, 34, 731], [1, 26, 741], [2, 16, 751]]) for (let i = 0; i < n; i++) {
  const x0 = Math.floor(hacher(i, 0, g) * W) - 10, l = 12 + plan * 6 + Math.floor(hacher(i, 1, g) * (16 + plan * 10)), h = 40 + plan * 20 + Math.floor(hacher(i, 2, g) * (70 + plan * 30));
  TOURS.push({ plan, x0, l, h, g: g + i });
}
function peindreVille(t) {
  remplir(t, 0, 0, W, SOL, (x, y) => {
    const v = 14 + y * .1 + lisse(120, 220, y) * 10;
    return PAL.sous(['k', 'n0', 'n1', 'n2', 'n3', 'n4']).tramer(v * .8, v * .7, v * 1.8, x, y, 1.2);
  });
  for (const T of TOURS) {
    const bas = SOL - 18 + T.plan * 6, haut = bas - T.h;
    const corps = [C.n3, C.n2, C.n1][T.plan], brume = [.45, .2, 0][T.plan];
    for (let y = haut; y < bas; y++) for (let x = T.x0; x < T.x0 + T.l; x++) {
      if (x < 0 || x >= W) continue;
      const fen = (x - T.x0) % (3 + T.plan) === 1 && (y - haut) % (4 + T.plan) === 2 && hacher(x, y, T.g) < .5;
      let c = fen ? (hacher(x, y, 733) < .75 ? C.l3 : C.c4) : (x === T.x0 + T.l - 1 ? C.n0 : corps);
      if (fen && T.plan === 0) c = C.l2;
      t.pt(x, y, c);
      if (brume > 0) t.teinte(x, y, PAL, C.n4, brume * lisse(haut, bas, y));
    }
    if (T.plan === 2 && T.h > 120) { t.vl(T.x0 + (T.l >> 1), haut - 14, haut, C.n1); }   // l'antenne
  }
  // les montants des baies vitrées, et les reflets en biais sur le verre
  for (let x = 0; x < W; x += 120) { t.rect(x, 0, 6, SOL, C.m2); t.vl(x + 1, 0, SOL, C.m4); }
  for (let y = 10; y < SOL; y++) for (let x = 0; x < W; x++) { const b = ((x + y * .6) % 120 + 120) % 120; if (b > 30 && b < 36 || b > 40 && b < 42) t.teinte(x, y, PAL, C.c4, .1); }
  t.rect(0, 0, W, 10, C.m1);
}
function colonne(t, x0) {
  forme(t, x0, 20, x0 + 44, SOL + 10, (x, y) => {
    if (y < 34) return (y & 1) ? C.o4 : C.o5;                                 // le chapiteau
    if (y > SOL - 6) return C.o3;                                              // la base
    const u = (x - x0) % 8, r = (x - x0) / 44;
    if (r > .82) return u === 0 ? C.o1 : u < 4 ? C.o3 : C.o2;                 // le côté dans l'ombre
    if (r < .12) return u < 3 ? C.o4 : C.o3;
    return u === 0 ? C.o2 : u < 3 ? (r > .3 && r < .5 ? C.o6 : C.o5) : u < 6 ? C.o4 : C.o3;   // les cannelures
  });
  t.hl(x0 - 6, x0 + 50, 18, C.o6); forme(t, x0 - 6, 10, x0 + 50, 19, () => C.o4);
  ombreSol(t, x0 + 22, SOL + 14, 34, 6, .6, C.k);
}
function peindreScene(t) {
  // la scène : plateau noir bordé d'or, marches
  forme(t, 290, 196, 670, SOL + 8, (x, y) => (y < 202 ? C.o5 : y > SOL ? C.o3 : ((x >> 3) + (y >> 2)) & 1 ? C.m1 : C.m0));
  // l'écran de LED (rempli à l'image) et son cadre
  forme(t, 330, 96, 630, 190, () => C.k, C.m4);
  // le fronton : triangle d'or, frise
  for (let y = 30; y < 92; y++) { const l = (y - 30) / 62 * 200; for (let x = 480 - l; x <= 480 + l; x++) t.pt(Math.round(x), y, y > 84 ? C.o3 : y > 80 ? C.o5 : ((x + y) & 3) ? C.o4 : C.o3); }
  for (let x = 300; x < 660; x++) { t.pt(x, 92, C.o6); t.pt(x, 93, C.o2); }
  texte(t, 'MIKRATOS', 448, 66, C.o1, 2);
  // les caissons d'enceintes
  for (const x0 of [262, 640]) for (let k = 0; k < 3; k++) forme(t, x0, 110 + k * 36, x0 + 56, 144 + k * 36, (x, y) => { const d = Math.hypot(x - x0 - 28, y - 127 - k * 36); return d < 13 ? (d < 5 ? C.m4 : C.m0) : C.m2; });
  // les bannières rouges à spirale
  for (const bx of [130, 830]) {
    forme(t, bx - 22, 40, bx + 22, 170, (x, y) => (y > 160 && Math.abs(x - bx) > (170 - y) * 2.2 ? 0 : y < 46 ? C.o4 : C.v3));
    for (let a = 0; a < 12; a += .05) { const r = a * 1.6; t.pt(Math.round(bx + Math.cos(a) * r), Math.round(100 + Math.sin(a) * r), C.o5); }
  }
}
function peindreArene(t) {
  for (let y = SOL; y < H; y++) for (let x = 0; x < W; x++) {
    const d = Math.hypot((x - 480) / 400, (y - 430) / 150);
    let c;
    if (d < .98) {
      const anneau = (d * 9) % 1 < .06;
      c = anneau ? OR.tramer(220, 160, 50, x, y, 1.5) : MARBRE.tramer(178, 170, 176 + (fbm(x * .02, y * .04, 3, 736) - .5) * 30, x, y, 1.2);
      if (d < .12) c = OR.tramer(236, 184, 70, x, y, 1.4);
    } else if (d < 1.06) {
      // le méandre grec du bord
      const a = Math.atan2((y - 430) / 150, (x - 480) / 400), s = Math.floor((a + Math.PI) * 40) % 4, r = (d - .98) / .08;
      c = (s === 0 || r < .2 || r > .8 || (s === 2 && r < .6)) ? C.o4 : C.v1;
    } else c = MARBRE.tramer(40, 36, 46, x, y, 1.3);
    t.px[y * W + x] = c;
  }
  for (let y = SOL; y < H; y++) for (let x = 0; x < W; x++) t.teinte(x, y, PAL, C.n1, .3);
}
// ---- ce qui bouge ---------------------------------------------------------------
const battement = temps => Math.max(0, 1 - ((temps * BPM) % 1) * 3);
function ecran(t, temps) {
  const b = battement(temps), rage = ETAT.phase > 1;
  for (let y = 98; y < 190; y += 3) for (let x = 332; x < 630; x += 3) {
    const u = (x - 480) / 150, v = (y - 143) / 46;
    // deux longues couettes qui ondulent (phase 1) ; des chaînes en phase 2
    const cou = Math.abs(Math.abs(u) - .55 - Math.sin(v * 3 + temps * 3) * .08) < .09 && v > -.6;
    const tete = Math.hypot(u * 2.2, v + .3) < .32;
    const eq = (v + 1) * 4 < (Math.sin(x * .05 + temps * 8) * .5 + .5) * (2 + b * 6) && Math.abs(u) > .8;
    const k = cou || tete ? 1 : eq ? .7 : .15 + b * .15;
    const c = rage ? (k > .6 ? C.r3 : k > .3 ? C.v3 : C.v1) : (k > .6 ? C.q4 : k > .3 ? C.q3 : C.q1);
    t.rect(x, y, 2, 2, c);
  }
}
function projecteurs(t, temps) {
  const rage = ETAT.phase > 1, b = battement(temps);
  for (let i = 0; i < 4; i++) {
    const sx = 300 + i * 120, a = Math.PI / 2 + Math.sin(temps * (.7 + i * .2) + i) * .55;
    const fx = sx + Math.cos(a) * 420, fy = 30 + Math.sin(a) * 420;
    const coul = rage ? (i & 1 ? C.r3 : C.l3) : (i & 1 ? C.q3 : C.p3);
    for (let k = 0; k < 1; k += .004) {
      const x = sx + (fx - sx) * k, y = 30 + (fy - 30) * k, r = 4 + k * 40;
      if (y > H) break;
      for (let dx = -r; dx <= r; dx += 2) if ((Math.round(x + dx) + Math.round(y)) & 1) t.teinte(Math.round(x + dx), Math.round(y), PAL, coul, (.08 + b * .05) * (1 - Math.abs(dx) / r));
    }
    halo(t, fx, Math.min(fy, H - 20), 60, coul, .14 + b * .08, 2.5);
    forme(t, sx - 6, 22, sx + 6, 32, () => C.m3);
  }
}
function braseros(t, temps) {
  const rage = ETAT.phase > 1;
  for (const bx of [150, 810]) {
    forme(t, bx - 20, SOL + 2, bx + 20, SOL + 14, (x, y) => (y < SOL + 5 ? C.o4 : C.o2));
    t.rect(bx - 3, SOL + 14, 6, 30, C.o3); forme(t, bx - 14, SOL + 42, bx + 14, SOL + 48, () => C.o2);
    if (!rage) continue;
    for (let i = 0; i < 70; i++) {
      const s = hacher(i, Math.floor(temps * 14), 734), h = s * 46, x = bx + (hacher(i, 1, 735) - .5) * 30 * (1 - s), y = SOL + 2 - h;
      t.rect(Math.round(x), Math.round(y), 2, 3, s < .3 ? C.o6 : s < .6 ? C.l3 : C.r3);
    }
    halo(t, bx, SOL - 20, 90, C.l3, .3 + .08 * Math.sin(temps * 13));
  }
}
const ANNEAUX = [];   // les pixels de chaque anneau de l'arène (un sur deux)
for (let n = 0; n < 9; n++) ANNEAUX.push([]);
for (let y = SOL; y < H; y += 2) for (let x = (y >> 1) & 1; x < W; x += 2) {
  const d = Math.hypot((x - 480) / 400, (y - 430) / 150);
  if (d < .98) ANNEAUX[Math.floor(d * 9)].push(y * W + x);
}
function sol(t, temps) {
  const b = battement(temps), rage = ETAT.phase > 1;
  // les anneaux de l'arène s'allument au tempo, du centre vers le bord
  const n = Math.floor(temps * BPM) % 8, cible = rage ? C.r3 : C.q3, k = .22 * (.4 + b);
  for (const i of ANNEAUX[n]) t.px[i] = PAL.teinter(t.px[i], cible, k, i % W, (i / W) | 0);
}
// la mer de nuages sous la tour, qui dérive (seulement sur le ciel, derrière tout)
const NUAGES = champ(.03, 737);
let CIEL = null;
function nuages(t, temps) {
  fumee(t, PAL, NUAGES, [0, 140, W, SOL], temps * 4, 0, .34, 1.5, C.m5, 2.4, (x, y) => (CIEL[y * W + x] ? .4 + lisse(140, 226, y) * .8 : 0));
  // les feux d'obstacle au sommet des plus hautes tours
  const on = (temps % 1.6) < .5;
  for (const T of TOURS) if (T.plan === 2 && T.h > 120) { const x = T.x0 + (T.l >> 1), y = SOL - 18 + 12 - T.h - 14; if (CIEL[y * W + x] !== undefined && on) { t.pt(x, y, C.r4); t.teinte(x - 1, y, PAL, C.r3, .6); t.teinte(x + 1, y, PAL, C.r3, .6); t.teinte(x, y - 1, PAL, C.r3, .6); } }
  // un avion, très loin, qui traverse lentement
  const ax = ((temps * 9) % (W + 200)) - 100, ay = 56 + Math.sin(temps * .1) * 4;
  if (ax > 0 && ax < W && CIEL[Math.round(ay) * W + Math.round(ax)]) { t.pt(Math.round(ax), Math.round(ay), C.m6); if ((temps * 2 % 1) < .3) t.pt(Math.round(ax) - 3, Math.round(ay), C.r4); }
  // des fenêtres qui s'allument et s'éteignent
  for (let i = 0; i < 20; i++) {
    const T = TOURS[(i * 7) % TOURS.length], c = Math.floor(temps * .4 + i * .37);
    const x = T.x0 + 1 + ((hacher(i, c, 738) * T.l) | 0), y = SOL - 18 + T.plan * 6 - 4 - ((hacher(i, c, 739) * (T.h - 8)) | 0);
    if (x >= 0 && x < W && CIEL[y * W + x]) t.pt(x, y, hacher(i, c, 740) < .5 ? C.l4 : C.n1);
  }
}

let FOND = null, LUEUR = null;
function peindreFond() {
  const t = new Toile(W, H);
  peindreVille(t);
  const ville = t.px.slice(0, W * SOL);
  peindreArene(t);
  peindreScene(t);
  for (const x of [48, 188, 728, 868]) colonne(t, x);
  // ce qui est encore la ville, derrière les vitres (les nuages ne passent que là)
  CIEL = new Uint8Array(W * SOL);
  for (let k = 0; k < W * SOL; k++) CIEL[k] = t.px[k] === ville[k] ? 1 : 0;
  vignette(t, C.n0, .45);
  FOND = t;
  // la lueur de l'écran sur la scène, le fronton et l'arène
  const lueur = c0 => calque(t, c => { halo(c, 480, 143, 230, c0, .22); halo(c, 480, 300, 260, c0, .12, 2.4); });
  LUEUR = { miku: lueur(C.q3), rage: lueur(C.r3) };
}
export function creer() {
  if (!FOND) peindreFond();
  const t = new Toile(W, H);
  function image(temps) {
    t.copier(FOND);
    (ETAT.phase > 1 ? LUEUR.rage : LUEUR.miku).poser(t, .45 + battement(temps) * .55);
    nuages(t, temps);
    ecran(t, temps);
    sol(t, temps);
    braseros(t, temps);
    projecteurs(t, temps);
    return t;
  }
  return { image };
}
void VELOURS; void tube; void texteNeon; void N_MIKU; void N_ROSE; void cone; void fbm; void OR; void MARBRE; void texte; void ombreSol;
