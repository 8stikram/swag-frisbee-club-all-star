// ---------------------------------------------------------------------------
// LE HALL DE LA TOUR JACKPOT — chapitre 7, salle 1.
//
// LUMIÈRE (déclarée d'abord) :
//  - deux LUSTRES de cristal (x 300 et 640) : lumière chaude qui tombe en
//    nappe sur le marbre, scintillements qui bougent ;
//  - l'ARCHE dorée de la salle des jeux, à droite : la lueur rose et cyan des
//    machines passe par l'ouverture et colore le sol ;
//  - l'enseigne JACKPOT au-dessus de l'arche : néon rose + cadre d'ampoules
//    qui courent ;
//  - les écrans des MACHINES À SOUS, à gauche, qui roulent sans fin.
//
// MATIÈRES : velours rouge à damas, pilastres en feuille d'or, marbre noir et
// blanc en damier, tapis rouge à liseré d'or, laiton de la caisse et sa
// grille, plastique chromé des machines.
//
// Plan : machines x 60-330, lustres x 300 et 640, caisse x 420-640,
// arche x 740-910 (sortie à droite), tapis du bas vers l'arche.
// ---------------------------------------------------------------------------
import { W, H, PAL, C, VELOURS, OR, MARBRE, texte, largeurTexte, halo, forme, tube, texteNeon, gresille, ampoules, damas, marbre, vignette, ombreSol, remplir, cone, pilastre, N_ROSE, N_CYAN, N_OR, Toile, fbm, hacher } from './casino.js';

export const BORNES = [50, 262, 910, 588];
export const SORTIE = [870, 300, 960, 520];
export const OBSTACLES = [[60, 214, 336, 250], [420, 214, 646, 252]];
const SOL = 250;
const MACHINES = [70, 136, 202, 268];

function peindreMur(t) {
  remplir(t, 0, 0, W, SOL, (x, y) => (y < 14 ? C.n0 : damas(x, y, y * .08)));
  // la corniche dorée et la plinthe
  forme(t, 0, 14, W, 30, (x, y) => (y < 18 ? C.o5 : y > 27 ? C.o2 : ((x >> 2) & 1) ? C.o4 : C.o3), 0);
  for (let x = 4; x < W; x += 16) t.rect(x, 22, 6, 3, C.o2);
  forme(t, 0, SOL - 12, W, SOL, (x, y) => (y < SOL - 9 ? C.o4 : C.b2), 0);
  for (const x of [20, 350, 700]) pilastre(t, x, 30, x + 22, SOL - 12);
}
function peindreMachines(t) {
  for (const x0 of MACHINES) {
    // le meuble : chromé, haut arrondi, lumière en haut, écran, tiroir à pièces
    forme(t, x0, 112, x0 + 58, SOL, (x, y) => {
      const u = (x - x0) / 58;
      if (y < 130 && Math.hypot((x - x0 - 29) / 29, (y - 130) / 18) > 1) return 0;
      if (y < 134) return C.r3;
      const chrome = u < .1 || u > .9 ? C.m5 : u < .16 || u > .84 ? C.m6 : C.v2;
      if (y > 222) return y > 240 ? C.m2 : C.m4;
      return chrome;
    });
    forme(t, x0 + 8, 144, x0 + 50, 186, () => C.k);           // l'écran (rempli à l'image)
    forme(t, x0 + 10, 192, x0 + 48, 208, (x, y) => (y < 196 ? C.o4 : C.o2));   // le bandeau doré
    texte(t, '777', x0 + 19, 198, C.v1);
    t.rect(x0 + 20, 226, 18, 8, C.k);                          // le tiroir à pièces
    // le levier
    t.rect(x0 + 60, 150, 3, 50, C.m5); forme(t, x0 + 57, 140, x0 + 66, 149, () => C.r3);
    ombreSol(t, x0 + 29, SOL + 4, 34, 5, .6, C.k);
  }
  // un tabouret devant chaque machine
  for (const x0 of MACHINES) { forme(t, x0 + 18, SOL + 2, x0 + 40, SOL + 10, (x, y) => (y < SOL + 5 ? C.v4 : C.v2)); t.rect(x0 + 28, SOL + 10, 3, 14, C.o3); ombreSol(t, x0 + 29, SOL + 26, 16, 4, .6, C.k); }
}
function peindreCaisse(t) {
  // le comptoir en bois laqué, la grille en laiton, l'enseigne JETONS
  forme(t, 420, 150, 646, SOL, (x, y) => {
    if (y < 158) return C.o4;
    if (y < 214) {
      if ((x - 420) % 56 < 4) return C.o3;                         // les montants
      if (y > 172 && y < 208 && ((x - 424) % 8 === 0)) return C.o5; // les barreaux de la grille
      return C.n1;
    }
    if (y < 218) return C.o5;
    return ((x - 420) % 28 < 2) ? C.b2 : y < 222 ? C.b5 : C.b3;
  });
  // les guichets : de petites fenêtres éclairées derrière la grille
  for (let i = 0; i < 4; i++) { const x = 432 + i * 56; t.rect(x, 176, 34, 30, C.l2); t.rect(x + 2, 178, 30, 10, C.l3); }
  texte(t, 'CAISSE', 506, 224, C.o5, 2, C.b1);
  ombreSol(t, 533, SOL + 4, 120, 6, .6, C.k);
}
function peindreArche(t) {
  // l'arche dorée et sa profondeur (la salle des jeux, au loin)
  forme(t, 744, 64, 916, SOL, (x, y) => {
    const cx = 830, dans = x > 766 && x < 894 && (y > 120 || Math.hypot((x - cx) / 64, (y - 120) / 56) < 1);
    if (dans) return C.n1;
    return ((x + y) & 3) ? C.o3 : C.o4;
  });
  for (let a = Math.PI; a <= Math.PI * 2; a += .015) t.pt(Math.round(830 + Math.cos(a) * 66), Math.round(120 + Math.sin(a) * 58), C.o6);
  // dans l'ouverture : des silhouettes de machines au loin
  for (let i = 0; i < 6; i++) forme(t, 772 + i * 20, 168 - (i % 2) * 8, 786 + i * 20, SOL - 2, () => C.n3, C.n0);
  texte(t, 'SALLE DES JEUX', 776, 236, C.o6, 1, C.k);
}
function peindreSol(t) {
  for (let y = SOL; y < H; y++) for (let x = 0; x < W; x++) {
    const p = (y - SOL) / (H - SOL), w = 40 + p * 30;
    const u = Math.floor((x - 480) / w + 100), v = Math.floor((y - SOL) / (16 + p * 18));
    t.px[y * W + x] = marbre(x, y, (u + v) & 1);
  }
  // le marbre est ciré : il reflète les lustres, l'arche et les machines
  for (let y = SOL; y < H; y++) for (let x = 0; x < W; x++) {
    const p = (y - SOL) / (H - SOL);
    t.teinte(x, y, PAL, C.n1, .28 + p * .22);                 // la salle est tamisée
    for (const cx of [300, 640]) { const d = Math.hypot((x - cx) / 120, (y - SOL - 60) / 70); if (d < 1) t.teinte(x, y, PAL, C.l3, .3 * (1 - d)); }
    if (x < 340) { const d = Math.hypot((x - 200) / 160, (y - SOL - 16) / 30); if (d < 1) t.teinte(x, y, PAL, C.c3, .16 * (1 - d)); }
  }
  // le tapis rouge : de bas au centre vers l'arche à droite, liseré d'or
  for (let y = SOL + 30; y < H; y++) {
    const p = (y - SOL - 30) / (H - SOL - 30);
    const xa = Math.round(640 - p * 260), xb = Math.round(760 - p * 160);
    for (let x = xa; x < xb; x++) {
      const bord = x - xa < 3 || xb - x <= 3;
      t.px[y * W + x] = bord ? (x - xa === 1 || xb - x === 2 ? C.o5 : C.o3) : VELOURS.tramer(140 - p * 20, 22, 34, x, y, 1.4);
    }
  }
  for (let y = SOL; y < SOL + 30; y++) for (let x = 760; x < 900; x++) t.px[y * W + x] = (x < 763 || x > 896) ? C.o4 : VELOURS.tramer(150, 24, 36, x, y, 1.4);
}
// ---- ce qui bouge ---------------------------------------------------------------
const SYMB = ['7', '$', '*', 'BAR', '?'];
function ecrans(t, temps) {
  MACHINES.forEach((x0, i) => {
    const gagne = Math.floor(temps / 4 + i) % 5 === 0 && (temps % 4) > 2.4;
    for (let r = 0; r < 3; r++) {
      const x = x0 + 9 + r * 14, roule = !gagne && (temps * 3 + i + r * .3) % 4 < 2.2;
      t.rect(x, 146, 12, 38, C.m7);
      const s = gagne ? '7' : SYMB[Math.floor(temps * (roule ? 18 : 0) + i * 7 + r * 3) % SYMB.length];
      const c = s === '7' ? C.r3 : s === '$' ? C.t3 : C.v2;
      if (roule) for (let k = 0; k < 3; k++) t.rect(x + 2, 150 + k * 12 + ((temps * 120) % 12 | 0), 8, 3, C.m5);
      else texte(t, s.length > 1 ? 'B' : s, x + 4, 162, c, 1);
    }
    t.rect(x0 + 8, 133, 42, 4, (Math.floor(temps * 6 + i) & 1) ? C.r4 : C.r3);
    if (gagne) { halo(t, x0 + 29, 165, 60, C.o5, .35 * (Math.sin(temps * 20) * .5 + .5)); texte(t, 'JACKPOT', x0 + 16, 120, C.o6); }
    else halo(t, x0 + 29, 165, 34, C.c3, .12);
  });
}
function lustres(t, temps) {
  for (const cx of [300, 640]) {
    tube(t, cx, 0, cx, 34, [C.o2, C.o3, C.o4], 1, 1);
    // les étages de pampilles
    for (let e = 0; e < 3; e++) {
      const y = 38 + e * 10, r = 30 - e * 8;
      for (let x = cx - r; x <= cx + r; x += 3) {
        const s = hacher(x, Math.floor(temps * 8) + e, 703) > .82;
        t.rect(x, y, 2, 5 + ((x >> 1) & 1) * 2, s ? C.w : C.o5);
      }
      t.hl(cx - r - 2, cx + r + 2, y - 1, C.o3);
    }
    halo(t, cx, 50, 120, C.l4, .22);
    cone(t, cx, 70, SOL + 90, 40, 150, C.l3, .07);
    ombreSol(t, cx, SOL + 80, 110, 22, -.0, C.k);
    halo(t, cx, SOL + 70, 130, C.l4, .1, 3);
  }
}
function enseigne(t, temps) {
  forme(t, 744, 22, 916, 60, () => C.n0, C.o3);
  ampoules(t, 748, 26, 912, 56, temps);
  texteNeon(t, 'JACKPOT', 770, 32, N_ROSE, 4, gresille(temps, 7));
  texteNeon(t, 'JETONS', 492, 120, N_CYAN, 3, gresille(temps, 11));
  // la lueur de la salle des jeux par l'arche
  const k = .5 + .5 * Math.sin(temps * 2.2);
  halo(t, 830, 190, 70, C.r3, .18 + k * .1); halo(t, 830, 190, 70, C.c3, .1 + (1 - k) * .1);
  halo(t, 830, SOL + 40, 110, C.p3, .12, 3);
}

let FOND = null;
function peindreFond() {
  const t = new Toile(W, H);
  peindreMur(t);
  peindreSol(t);
  peindreMachines(t);
  peindreCaisse(t);
  peindreArche(t);
  vignette(t, C.n0, .45);
  FOND = t;
}
export function creer() {
  if (!FOND) peindreFond();
  const t = new Toile(W, H);
  function image(temps) {
    t.copier(FOND);
    ecrans(t, temps);
    lustres(t, temps);
    enseigne(t, temps);
    return t;
  }
  return { image };
}
void PAL; void OR; void MARBRE; void largeurTexte; void fbm; void N_OR;
