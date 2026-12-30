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
import * as ARES from './penthouse_ares.js';
import { mix, plus, hx, blit, gerbe, halo as haloKit, flamme, braises } from './umbra_kit.js';

export const BORNES = [50, 262, 910, 588];
export const SORTIE = null;
export const OBSTACLES = [];
// phase : 1 le concert · 'mue' le passage (commencé à t0) · 2 le temple d'Arès (penthouse_ares.js)
// ecran : ce que montrent les écrans du temple ; yeux : ceux du colosse
export const ETAT = { phase: 1, t0: 0, ecran: 'rage', yeux: 1 };
export const MUE = 7.2;   // durée du passage, en secondes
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
const COLS = [48, 188, 728, 868];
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

let FOND = null, LUEUR = null, NU = null;   // NU : la salle sans ses colonnes
function peindreFond() {
  const t = new Toile(W, H);
  peindreVille(t);
  const ville = t.px.slice(0, W * SOL);
  peindreArene(t);
  peindreScene(t);
  NU = new Toile(W, H); NU.copier(t); vignette(NU, C.n0, .45);
  for (const x of COLS) colonne(t, x);
  // ce qui est encore la ville, derrière les vitres (les nuages ne passent que là)
  CIEL = new Uint8Array(W * SOL);
  for (let k = 0; k < W * SOL; k++) CIEL[k] = t.px[k] === ville[k] ? 1 : 0;
  vignette(t, C.n0, .45);
  FOND = t;
  // la lueur de l'écran sur la scène, le fronton et l'arène
  const lueur = c0 => calque(t, c => { halo(c, 480, 143, 230, c0, .22); halo(c, 480, 300, 260, c0, .12, 2.4); });
  LUEUR = { miku: lueur(C.q3), rage: lueur(C.r3) };
}
// ---- LE PASSAGE : tout casse, une chose après l'autre ------------------------------------
//  0,0 → 1,7  l'ÉCRAN : l'image déraille, il se fend, il explose
//  1,7 → 3,5  les COLONNES : elles cassent une par une et s'effondrent
//  3,5 → 5,4  le MUR : des fêlures de lumière rouge, puis il tombe par plaques
//  4,5 → 5,6  le SOL : une onde partie du pied de la scène change le marbre
//  5,7 → 7,2  les YEUX du colosse s'allument
const T_COL = [1.7, 2.1, 2.5, 2.9], ORDRE_COL = [1, 2, 0, 3];
let PLAQUES = null;
function plaques() {
  // le mur découpé en éclats (chaque pixel va au germe le plus proche) ; ceux du centre partent d'abord
  const G = []; for (let j = 0; j < 5; j++) for (let i = 0; i < 13; i++) G.push([(i + .15 + hacher(i, j, 771) * .7) * W / 13, (j + .1 + hacher(i, j, 772) * .8) * (SOL + 16) / 5]);
  const N = W * (SOL + 14), A = new Uint8Array(N), BORD = [];
  for (let y = 0; y < SOL + 14; y++) for (let x = 0; x < W; x++) { let m = 1e9, k = 0; const X = x + (fbm(x * .05, y * .05, 2, 773) - .5) * 26, Y = y + (fbm(x * .05, y * .05, 2, 774) - .5) * 26; for (let n = 0; n < G.length; n++) { const d = (G[n][0] - X) ** 2 + (G[n][1] - Y) ** 2; if (d < m) { m = d; k = n; } } A[y * W + x] = k; }
  for (let y = 1; y < SOL + 13; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; if (A[i] !== A[i - 1] || A[i] !== A[i - W]) BORD.push(i); }
  PLAQUES = { BORD: Int32Array.from(BORD), L: G.map(([gx, gy], n) => {
    let x0 = W, x1 = 0, y0 = H, y1 = 0; for (let y = 0; y < SOL + 14; y++) for (let x = 0; x < W; x++) if (A[y * W + x] === n) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    const s = new Toile(Math.max(1, x1 - x0 + 1), Math.max(1, y1 - y0 + 1)); for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (A[y * W + x] === n) s.px[(y - y0) * s.l + x - x0] = NU.px[y * W + x];
    return { s, x0, y0, t: 3.95 + Math.hypot((gx - 480) / 480, (gy - 110) / 260) * .95 + hacher(n, 1, 775) * .25, vx: (gx - 480) * .16 + (hacher(n, 2, 775) - .5) * 40, g: n };
  }) };
}
const ROUGE = hx('#ff4a2a'), CHAUD = hx('#ffd890'), POUS = hx('#8a7a80');
// un nuage de poussière qui gonfle et s'efface
function poussiere(t, x, y, r, u, g) {
  if (u <= 0 || u >= 1) return; const R = r * (.35 + Math.sqrt(u) * .75), k = (1 - u) * .6;
  for (let j = -R; j <= R * .5; j++) for (let i = -R; i <= R; i++) { const d = Math.hypot(i / R, j / (R * .7)) + (fbm((x + i) * .05 + g, (y + j) * .05 - u * 2, 3, 776) - .5) * .9; if (d > .8) continue; const X = Math.round(x + i), Y = Math.round(y + j); if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const n = Y * W + X; t.px[n] = mix(t.px[n], POUS, d < .45 ? k : k * .5); }
}
function mue(t, u, temps, ares) {
  if (!PLAQUES) plaques();
  // le dessous : l'ancienne salle, ou déjà le temple là où le mur est tombé
  const yeux = Math.max(0, Math.min(1, (u - 5.7) / .35)) * (u < 6.3 && hacher(Math.floor(u * 22), 1, 777) < .3 ? .4 : 1);
  if (u > 3.9) {
    t.copier(ares.image(temps, yeux, u < 6 ? 'noir' : 'rage'));
    // le sol : l'onde qui change le marbre
    const r = Math.max(0, (u - 4.5) / 1.1) * 640;
    for (let y = SOL + 14; y < H; y++) for (let x = 0; x < W; x++) { const d = Math.hypot(x - 480, (y - 280) * 2.1) + (fbm(x * .04, y * .06, 2, 778) - .5) * 40, i = y * W + x; if (d > r) t.px[i] = NU.px[i]; else if (d > r - 9) t.px[i] = CHAUD; else if (d > r - 34) t.px[i] = plus(t.px[i], ROUGE, .6 * (1 - (r - d) / 34)); }
  } else t.copier(NU);
  if (u < 3.95) { nuages(t, temps); braseros(t, temps); }
  // l'écran : il déraille, se fend, saute
  if (u < 1.25) { ecran(t, temps + (hacher(Math.floor(u * 18), 2, 779) < u * .6 ? u * 40 : 0)); }
  if (u > .35 && u < 3.95) {
    const n = Math.min(1, (u - .35) / .8);
    for (let k = 0; k < 9; k++) { let x = 500, y = 138, a = k / 9 * 6.283 + hacher(k, 3, 780); for (let i = 0; i < 14 * n; i++) { const X = x + Math.cos(a) * 13, Y = y + Math.sin(a) * 9; if (X < 334 || X > 626 || Y < 99 || Y > 187) break; t.ligne(x, y, X, Y, u < 1.25 ? C.w || 0xffffffff : C.m4); x = X; y = Y; a += (hacher(i, k, 781) - .5) * 1.1; } }
    if (u > 1.25) for (let y = 98; y < 190; y += 3) for (let x = 332; x < 630; x += 3) if (hacher(x, y + Math.floor(temps * 9) * 1000, 782) > .985) t.rect(x, y, 2, 2, C.q3);
  }
  if (u > 1.22 && u < 1.4) haloKit(t, 480, 143, 260, 0xffffffff, (1.4 - u) * 5);
  if (u > 1.25 && u < 2.9) { // les morceaux de verre et de LED qui volent
    const q = u - 1.25; for (let i = 0; i < 190; i++) { const a = hacher(i, 0, 783) * 6.283, v = 60 + hacher(i, 1, 783) * 330, x = 480 + (hacher(i, 2, 783) - .5) * 260 + Math.cos(a) * v * q, y = 143 + (hacher(i, 3, 783) - .5) * 70 + Math.sin(a) * v * q * .6 + 330 * q * q; if (y > 420) continue; const r = 2 + (i % 4); t.rect(Math.round(x), Math.round(y), r, 1 + (i + Math.floor(temps * 12)) % r, i % 3 ? C.q4 : i % 2 ? C.q2 : C.m5); }
  }
  // les colonnes
  if (u < 3.95 + .6) COLS.forEach((cx, n) => {
    const q = u - T_COL[ORDRE_COL.indexOf(n)], s = COL_S;
    if (q < 0) { if (u < 3.95) blit(t, s, cx - 8 + (u > 1.5 ? Math.round(Math.sin(temps * 70 + n)) : 0), 8); return; }
    // cassée en trois tronçons, qui basculent chacun de leur côté
    for (let k = 0; k < 3; k++) { const c = COL_T[k], d = Math.max(0, q - k * .1), sg = (n + k) % 2 ? 1 : -1, y = c.y + 380 * d * d * (1.2 - k * .1), a = sg * d * (1.1 + k * .5), bas = SOL + 36 + k * 6; if (y > bas || d > 1.1) continue; tourne(t, c.s, cx + 22 + sg * d * 46, y, a); }
    poussiere(t, cx + 22, SOL + 14, 74, (q - .35) / 1.1, n); if (q < .1) haloKit(t, cx + 22, 120, 60, CHAUD, .7 - q * 6);
  });
  // le mur : les fêlures s'allument, puis chaque plaque tombe
  if (u > 3.4) {
    for (const p of PLAQUES.L) { const q = u - p.t; if (q < 0) { if (u > 3.9) blit(t, p.s, p.x0 + Math.round(Math.sin(temps * 60 + p.g) * Math.min(1, (u - 3.4))), p.y0); continue; } const y = p.y0 + 420 * q * q, x = p.x0 + p.vx * q; if (y > SOL + 60 || q > .95) continue; tourne(t, p.s, x + p.s.l / 2, y + p.s.h / 2, (p.g % 2 ? 1 : -1) * q * .9, 1 - q * .25); }
    const k = Math.min(1, (u - 3.4) / .55); if (u < 4.6) { const B = PLAQUES.BORD, v = plus(ROUGE, CHAUD, Math.max(0, k - .4)); for (let i = 0; i < B.length; i++) { const p = B[i], x = p % W, d = Math.abs(x - 480) / 480; if (d > k * 1.2) continue; const L = PLAQUES.L; void L; if (t.px[p] === NU.px[p] || u < 3.95) { t.px[p] = v; t.px[p + W] = mix(t.px[p + W], ROUGE, .5); } } }
    for (let i = 0; i < 9; i++) poussiere(t, 60 + i * 105, SOL + 6, 96, (u - 4.3 - Math.abs(i - 4) * .13) / 1.7, i + 9);
  }
  braises(t, 50, 40, 920, SOL + 40, 260, temps, 784);
}
// un morceau posé tourné autour de son centre
function tourne(t, s, cx, cy, a, k = 1) {
  const c = Math.cos(a) / k, q = Math.sin(a) / k, D = Math.ceil(Math.hypot(s.l, s.h) * k / 2) + 1; cx = Math.round(cx); cy = Math.round(cy);
  for (let y = -D; y <= D; y++) { const Y = cy + y; if (Y < 0 || Y >= H) continue; for (let x = -D; x <= D; x++) { const X = cx + x; if (X < 0 || X >= W) continue; const u = Math.floor(x * c + y * q + s.l / 2), v = Math.floor(-x * q + y * c + s.h / 2); if (u < 0 || v < 0 || u >= s.l || v >= s.h) continue; const p = s.px[v * s.l + u]; if (p) t.px[Y * W + X] = p; } }
}
let COL_S = null, COL_T = null;
function morceaux() {
  const p = new Toile(W, H); colonne(p, COLS[0]);
  COL_S = new Toile(60, SOL + 4); for (let y = 0; y < SOL + 4; y++) for (let x = 0; x < 60; x++) { const c = p.px[(y + 8) * W + x + 40]; COL_S.px[y * 60 + x] = c || 0; }
  COL_T = [0, 1, 2].map(k => { const h = 80, s = new Toile(60, h); for (let y = 0; y < h; y++) for (let x = 0; x < 60; x++) { const e = (fbm(x * .16, k, 3, 785) - .5) * 16; if (y < e + 4 && k || y > h - 6 + e) continue; s.px[y * 60 + x] = COL_S.px[Math.min(SOL + 3, y + k * 78) * 60 + x]; } return { s, y: 8 + k * 78 + h / 2 }; });
}
export function creer() {
  if (!FOND) peindreFond();
  if (!COL_S) morceaux();
  if (!PLAQUES) plaques();
  const t = new Toile(W, H), ares = ARES.creer();
  ares.image(0);   // une première image tout de suite : sinon l'à-coup tombe en pleine cinématique
  function image(temps) {
    if (ETAT.phase === 2) return ares.image(temps, ETAT.yeux, ETAT.ecran);
    if (ETAT.phase === 'mue') { mue(t, Math.max(0, temps - ETAT.t0), temps, ares); return t; }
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
