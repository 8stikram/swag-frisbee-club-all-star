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
// Plan : baies x 0-960 y 0-230, colonnes x 70 / 210 / 750 / 890, scène
// x 300-660 y 140-250 et fronton au-dessus, braseros x 150 et 810, arène
// centrée (480, 420). Pas de sortie : on se bat ici.
// ---------------------------------------------------------------------------
import { W, H, PAL, C, VELOURS, OR, MARBRE, texte, halo, forme, tube, texteNeon, vignette, ombreSol, remplir, cone, N_MIKU, N_ROSE, Toile, fbm, hacher } from './casino.js';

export const BORNES = [50, 262, 910, 588];
export const SORTIE = null;
export const OBSTACLES = [];
export const ETAT = { phase: 1 };
export const BPM = 140 / 60;
const SOL = 236;

function peindreVille(t) {
  remplir(t, 0, 0, W, SOL, (x, y) => {
    const v = 14 + y * .1;
    return PAL.sous(['k', 'n0', 'n1', 'n2', 'n3', 'n4']).tramer(v * .8, v * .7, v * 1.8, x, y, 1.2);
  });
  // les tours de la ville, en contrebas : fenêtres allumées
  for (let i = 0; i < 40; i++) {
    const x0 = Math.floor(hacher(i, 0, 731) * W), l = 14 + Math.floor(hacher(i, 1, 731) * 30), h = 30 + Math.floor(hacher(i, 2, 731) * 120);
    for (let y = SOL - h; y < SOL; y++) for (let x = x0; x < x0 + l; x++) {
      const f = (x - x0) % 4 === 1 && (y % 5) === 2 && hacher(x, y, 732) < .55;
      t.pt(x, y, f ? (hacher(x, y, 733) < .7 ? C.l3 : C.c4) : C.n1);
    }
  }
  // les montants des baies vitrées
  for (let x = 0; x < W; x += 120) t.rect(x, 0, 6, SOL, C.m2);
  t.rect(0, 0, W, 10, C.m1);
}
function colonne(t, x0) {
  forme(t, x0, 20, x0 + 44, SOL + 10, (x, y) => {
    if (y < 34) return (y & 1) ? C.o4 : C.o5;                                 // le chapiteau
    if (y > SOL - 6) return C.o3;                                              // la base
    const u = (x - x0) % 8;
    return u === 0 ? C.o2 : u < 3 ? C.o5 : u < 6 ? C.o4 : C.o3;               // les cannelures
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
  halo(t, 480, 143, 220, rage ? C.r3 : C.q3, .1 + b * .12);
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
function sol(t, temps) {
  const b = battement(temps), rage = ETAT.phase > 1;
  // les anneaux de l'arène s'allument au tempo, du centre vers le bord
  const n = Math.floor(temps * BPM) % 8;
  for (let y = SOL; y < H; y += 2) for (let x = (y >> 1) & 1; x < W; x += 2) {
    const d = Math.hypot((x - 480) / 400, (y - 430) / 150);
    if (d < .98 && Math.floor(d * 9) === n) t.teinte(x, y, PAL, rage ? C.r3 : C.q3, .22 * (.4 + b));
  }
}

let FOND = null;
function peindreFond() {
  const t = new Toile(W, H);
  peindreVille(t);
  peindreArene(t);
  peindreScene(t);
  for (const x of [48, 188, 728, 868]) colonne(t, x);
  vignette(t, C.n0, .45);
  FOND = t;
}
export function creer() {
  if (!FOND) peindreFond();
  const t = new Toile(W, H);
  function image(temps) {
    t.copier(FOND);
    ecran(t, temps);
    sol(t, temps);
    braseros(t, temps);
    projecteurs(t, temps);
    return t;
  }
  return { image };
}
void VELOURS; void tube; void texteNeon; void N_MIKU; void N_ROSE; void cone; void fbm;
