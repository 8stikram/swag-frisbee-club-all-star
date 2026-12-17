// ---------------------------------------------------------------------------
// L'ACCUEIL DU LASER GAME — chapitre 6 « Laser Game », salle 1. Un vendredi
// soir à la « NEURAL ARENA » : le comptoir, l'écran des tarifs, le portant des
// gilets, les casiers des vestiaires et, au fond à droite, le sas de l'arène.
//
// LUMIÈRE (déclarée d'abord) :
//  - la LUMIÈRE NOIRE : un violet profond qui baigne tout et fait briller les
//    motifs fluo de la moquette, les éclaboussures de peinture du mur et le
//    blanc des tee-shirts ;
//  - deux longs tubes de néon au plafond, un ROUGE et un BLEU, qui posent une
//    lueur de leur couleur sur le haut des murs ;
//  - une lampe chaude au-dessus du comptoir (le seul coin « normal ») ;
//  - le sas de l'arène, au fond à droite : une lumière rouge qui pulse et de
//    la fumée qui s'en échappe.
//
// MATIÈRES : mur peint en noir mat, moquette de bowling fluo, comptoir en
// stratifié avec un bandeau lumineux, tôle des casiers, nylon noir des
// gilets et leurs capteurs en plastique, porte blindée du sas.
//
// Plan : mur 0-250, enseigne NEURAL ARENA (480, 46), comptoir x 60-320,
// borne d'arcade x 345, portant des gilets x 440-660, casiers x 690-850,
// sas x 870-960 (la sortie). Sol 250-600.
// ---------------------------------------------------------------------------
import { W, H, PAL, C, NUIT, BETON, ROUGE, BLEU, MAGENTA, OR, BOIS, texte, halo, forme, tube, texteNeon, gresille, vignette, ombreSol, remplir, N_ROUGE, N_BLEU, N_MAGENTA, N_VERT, Toile, fbm, hacher } from './neon.js';

export const BORNES = [50, 262, 910, 588];
export const SORTIE = [870, 300, 960, 520];
export const OBSTACLES = [];
const SOL = 250;

function peindreMur(t) {
  remplir(t, 0, 0, W, SOL, (x, y) => {
    let v = 26 + (fbm(x * .01, y * .02, 3, 61) - .5) * 14 + (y / SOL) * 8;
    // la lueur des tubes du plafond sur le haut du mur
    v += Math.max(0, 1 - y / 70) * 18;
    const r = x < 480 ? 1.25 : .8, b = x < 480 ? .9 : 1.35;
    return NUIT.tramer(v * r, v * .8, v * 1.5 * b, x, y, 1.6);
  });
  // des éclaboussures de peinture fluo (elles brillent sous la lumière noire)
  for (let i = 0; i < 26; i++) {
    const cx = hacher(i, 0, 62) * W, cy = 90 + hacher(i, 1, 62) * 140, r = 3 + hacher(i, 2, 62) * 8;
    const c = [C.p4, C.c4, C.v3, C.o4][i % 4];
    if (cx > 860 || (cx > 60 && cx < 330 && cy > 150)) continue;
    for (let k = 0; k < 9; k++) {
      const a = hacher(i, k, 63) * 6.3, d = r * (.4 + hacher(i, k, 64) * 1.2);
      const x = Math.round(cx + Math.cos(a) * d), y = Math.round(cy + Math.sin(a) * d * .8);
      t.rect(x - 1, y - 1, 2 + (k & 1), 2, c);
    }
    t.rect(Math.round(cx - r * .4), Math.round(cy - r * .3), Math.round(r * .8), Math.round(r * .6), c);
    if (hacher(i, 9, 65) < .5) for (let y = 0; y < 6 + r * 2; y++) t.pt(Math.round(cx), Math.round(cy + r * .3 + y), c);   // une coulure
  }
  // la plinthe et le bandeau lumineux en bas du mur
  t.rect(0, SOL - 8, W, 8, C.g1); t.hl(0, W - 1, SOL - 8, C.g3);
  for (let x = 0; x < W; x += 2) t.pt(x, SOL - 4, (x >> 4) & 1 ? C.p3 : C.c3);
}
function peindreEnseigne(t) {
  // un panneau noir encadré, et les lettres en tubes rouges
  forme(t, 300, 22, 660, 86, (x, y) => (Math.abs(y - 22) < 2 || Math.abs(y - 86) < 2 ? C.g3 : C.n0), C.k);
  // la cible du logo, en tubes bleus
  for (let a = 0; a < 360; a += 4) { const an = a * Math.PI / 180; for (const r of [18, 10]) t.pt(Math.round(332 + Math.cos(an) * r), Math.round(54 + Math.sin(an) * r), C.c4); }
  t.rect(331, 53, 3, 3, C.c5);
}
function peindreAffiche(t) {
  // l'affiche du patron : un masque blanc au sourire beaucoup trop large
  forme(t, 392, 100, 496, 220, (x, y) => (x < 396 || x > 492 || y < 104 || y > 216 ? C.g3 : C.n1));
  const cx = 444, cy = 146;
  forme(t, cx - 40, cy - 34, cx + 40, cy + 34, (x, y) => {
    const u = (x - cx) / 40, v = (y - cy) / 34;
    if (u * u + v * v * (v > 0 ? .8 : 1.15) > 1) return 0;
    // la bouche : un croissant d'une joue à l'autre, les dents dedans
    const haut = .02 + u * u * .35, bas = .55 - u * u * .2;
    if (v > haut && v < bas && Math.abs(u) < .88) {
      if (v < haut + .08 || v > bas - .07) return C.k;
      return ((x - cx + 200) % 7 < 1) ? C.g5 : (v < (haut + bas) / 2 ? C.w : C.g7);
    }
    // les yeux plissés, en virgules
    for (const s of [-1, 1]) { const ex = (u - s * .38) / .2, ey = (v + .32 - (u * s - .38) * .25) / .07; if (ex * ex + ey * ey < 1) return C.k; }
    if (Math.abs(v + .5) < .05 && Math.abs(Math.abs(u) - .4) < .2) return C.g4;  // les sourcils
    return u > .55 ? C.g6 : C.w;
  });
  texte(t, 'LE PATRON VOUS', 403, 188, C.o4); texte(t, 'SOUHAITE UNE', 408, 196, C.o4); texte(t, 'BONNE PARTIE', 409, 205, C.r4);
}
function peindreComptoir(t) {
  // l'écran des tarifs, au-dessus
  forme(t, 90, 96, 230, 160, (x, y) => (y < 100 || y > 156 || x < 94 || x > 226 ? C.g2 : C.n0));
  texte(t, 'TARIFS', 140, 104, C.c4);
  texte(t, '1 PARTIE     9 E', 102, 118, C.o4); texte(t, '3 PARTIES   25 E', 102, 128, C.o4);
  texte(t, 'VENDREDI NOCTURNE', 100, 142, C.p4);
  // le comptoir : le dessus, la face avant avec son bandeau lumineux
  forme(t, 60, 186, 320, 272, (x, y) => {
    if (y < 196) return y < 189 ? C.g6 : C.g4;                       // le plateau
    if (y > 262) return C.g1;
    if (Math.abs(y - 226) < 3) return (x >> 3) & 1 ? C.c4 : C.c3;       // le bandeau
    const v = 40 + (fbm(x * .05, y * .05, 2, 66) - .5) * 10 + (x > 300 ? -14 : 0);
    return BETON.tramer(v * .9, v * .85, v * 1.3, x, y, 1.4);
  });
  // la caisse, un bocal de bonbons, une sonnette
  forme(t, 96, 166, 136, 188, (x, y) => (y < 172 ? C.g2 : y < 180 ? C.g4 : C.g3));
  t.rect(100, 168, 18, 5, C.v3);
  forme(t, 240, 162, 264, 188, (x, y) => { const d = Math.hypot(x - 252, y - 176) < 11; return d ? [C.p4, C.c4, C.o4, C.v3, C.r4][(x * 3 + y * 7) % 5] : 0; });
  t.rect(244, 158, 16, 5, C.g5);
  forme(t, 284, 178, 296, 188, (x, y) => (y < 184 ? C.o4 : C.o2)); t.pt(290, 176, C.o5);
  // la lampe chaude au-dessus
  t.vl(190, 0, 70, C.g3); forme(t, 176, 70, 204, 80, (x, y) => (y < 74 ? C.g4 : C.l3));
  halo(t, 190, 150, 140, C.l3, .13, .8);
  ombreSol(t, 190, 276, 150, 10, .55, C.k);
}
function peindreArcade(t) {
  forme(t, 334, 146, 380, 262, (x, y) => {
    if (y < 158) return C.p2;                                              // le fronton
    if (y > 168 && y < 200 && x > 340 && x < 374) return C.n0;              // l'écran
    if (y > 206 && y < 214) return C.g5;                                    // le panneau des boutons
    return x > 372 ? C.n2 : C.n3;
  });
  texte(t, 'FRISBEE', 341, 150, C.o4);
  t.rect(346, 208, 3, 3, C.r3); t.rect(354, 208, 3, 3, C.c3); t.rect(362, 208, 3, 3, C.v3);
  ombreSol(t, 357, 264, 26, 5, .6, C.k);
}
function peindrePortant(t) {
  // la barre et ses crochets
  t.hl(508, 682, 112, C.g5); t.hl(508, 682, 113, C.g3); t.vl(508, 112, 250, C.g3); t.vl(682, 112, 250, C.g3);
  ombreSol(t, 595, 254, 96, 6, .5, C.k);
  for (let i = 0; i < 6; i++) {
    const cx = 520 + i * 30;
    t.vl(cx, 113, 120, C.g5);
    forme(t, cx - 12, 120, cx + 12, 196, (x, y) => {
      const u = Math.abs(x - cx);
      if (y < 132 && u < 6) return 0;                                    // l'encolure
      if (y > 188 && u > 10) return 0;
      const v = 22 + (u > 9 ? 8 : 0) + (fbm(x * .2, y * .1, 2, 67 + i) - .5) * 8;
      if (Math.abs(y - 158) < 1) return C.g3;                            // la sangle
      return NUIT.tramer(v, v, v * 1.3, x, y, 1.2);
    });
    t.rect(cx - 2, 140, 5, 4, C.g4);                                       // le boîtier de poitrine (les capteurs sont animés)
  }
}
function peindreCasiers(t) {
  for (let i = 0; i < 5; i++) {
    const x0 = 696 + i * 32, ouvert = i === 3;
    forme(t, x0, 108, x0 + 30, 250, (x, y) => {
      if (ouvert && x > x0 + 2 && x < x0 + 28 && y > 112 && y < 246) return y > 200 ? C.n2 : C.n0;   // l'intérieur, sombre
      const v = 62 + (x - x0) * .6 - (x > x0 + 26 ? 20 : 0) + (fbm(x * .1, y * .05, 2, 68) - .5) * 10;
      if (Math.abs(y - 178) < 1) return C.g2;
      if (y > 118 && y < 136 && x > x0 + 6 && x < x0 + 24 && (y & 3) === 0) return C.g2;           // les fentes d'aération
      return BLEU.tramer(v * .55, v * .7, v * 1, x, y, 1.4);
    });
    if (ouvert) {
      // la porte ouverte, de biais, et ce qui traîne dedans : une basket, un sweat
      forme(t, x0 + 30, 104, x0 + 44, 254, (x, y) => (y < 104 + (x - x0 - 30) * .3 || y > 254 - (x - x0 - 30) * .3 ? 0 : BLEU.tramer(30, 40, 60, x, y, 1.2)));
      t.rect(x0 + 6, 236, 14, 8, C.w); t.rect(x0 + 6, 242, 16, 3, C.r3);
      forme(t, x0 + 4, 120, x0 + 24, 160, (x, y) => (y < 124 && Math.abs(x - x0 - 14) > 3 ? 0 : C.p2));
    } else { t.rect(x0 + 22, 166, 3, 8, C.g6); }
    texte(t, String(i + 11), x0 + 10, 144, ouvert ? C.g3 : C.w);
  }
  // le banc
  forme(t, 688, 232, 856, 270, (x, y) => (y < 238 ? BOIS.tramer(110, 70, 40, x, y, 1.2) : (x - 694) % 150 < 6 && y < 268 ? C.g3 : 0));
  ombreSol(t, 772, 274, 90, 5, .5, C.k);
  texte(t, 'VESTIAIRES', 734, 92, C.c4);
}
function peindreSas(t) {
  // le cadre blindé et la porte entrouverte : du rouge et de la fumée derrière
  forme(t, 868, 60, 960, 262, (x, y) => {
    if (x > 884 && x < 956 && y > 84) {
      const v = 30 + Math.max(0, 1 - (y - 84) / 160) * 30;
      return ROUGE.tramer(v * 2.2, v * .4, v * .6, x, y, 1.6);
    }
    const v = 56 + (x - 868) * .2 + (fbm(x * .1, y * .1, 2, 69) - .5) * 10;
    if ((Math.floor(y / 10) + Math.floor(x / 10)) & 1 && y < 84) return C.o3;   // les chevrons de danger
    return BETON.tramer(v, v, v * 1.1, x, y, 1.4);
  });
  for (let y = 60; y < 84; y++) for (let x = 868; x < 960; x++) if (((x + y) >> 3) & 1) t.pt(x, y, C.k);
  texte(t, 'ARENE', 896, 70, C.w);
}
function peindreSol(t) {
  for (let y = SOL; y < H; y++) for (let x = 0; x < W; x++) {
    const p = (y - SOL) / (H - SOL);
    let v = 18 + p * 10 + (fbm(x * .02, y * .03, 2, 70) - .5) * 6;
    t.px[y * W + x] = NUIT.tramer(v * 1.1, v * .8, v * 1.7, x, y, 1.4);
  }
  // les motifs fluo de la moquette : triangles, gribouillis, ronds, éclairs
  // (posés en perspective : plus petits et plus serrés vers le fond)
  for (let i = 0; i < 520; i++) {
    const px = hacher(i, 0, 71), py = hacher(i, 1, 71) ** 1.15;
    const y = SOL + 6 + py * (H - SOL - 10), p = (y - SOL) / (H - SOL), x = (px - .5) * W * (.85 + p * .4) + 480;
    const s = 4 + p * 10, c = [C.p3, C.c3, C.v2, C.o3][i % 4], f = i % 5;
    if (f === 0) { for (let k = 0; k < s; k++) t.hl(Math.round(x - k * .6), Math.round(x + k * .6), Math.round(y + k * .5), c); }
    else if (f === 1) { for (let k = 0; k < s * 3; k++) t.pt(Math.round(x + k), Math.round(y + Math.sin(k * .7) * s * .3), c); }
    else if (f === 2) { for (let a = 0; a < 6.3; a += .3) t.pt(Math.round(x + Math.cos(a) * s), Math.round(y + Math.sin(a) * s * .45), c); }
    else if (f === 3) { t.hl(Math.round(x), Math.round(x + s), Math.round(y), c); t.hl(Math.round(x + s * .5), Math.round(x + s * 1.5), Math.round(y + s * .4), c); t.pt(Math.round(x + s), Math.round(y + s * .2), c); }
    else { t.rect(Math.round(x), Math.round(y), Math.max(1, Math.round(s * .4)), Math.max(1, Math.round(s * .25)), c); }
  }
  // la lueur rouge du sas qui coule sur la moquette
  halo(t, 930, 290, 200, C.r2, .14, 1.4);
  halo(t, 190, 290, 170, C.l2, .08, 1.6);
}
// ---- ce qui bouge -------------------------------------------------------------
function plafond(t, temps) {
  tube(t, 20, 8, 470, 8, N_ROUGE, gresille(temps, 1), 3);
  tube(t, 490, 8, 940, 8, N_BLEU, gresille(temps, 2), 3);
  const k = gresille(temps * .7, 3);
  texteNeon(t, 'NEURAL ARENA', 362, 40, N_ROUGE, 5, k);
  texteNeon(t, 'ACCUEIL', 126, 74, N_BLEU, 2, 1);
}
function capteurs(t, temps) {
  for (let i = 0; i < 6; i++) {
    const cx = 520 + i * 30, on = Math.sin(temps * 3 + i * 1.7) > 0;
    const c = [C.r3, C.v3, C.c3][(i + Math.floor(temps * .5)) % 3];
    for (const [dx, dy] of [[-8, 150], [8, 150], [0, 142], [-6, 176], [6, 176]]) t.rect(cx + dx - 1, dy - 1, 3, 3, on ? c : C.g2);
    if (on) halo(t, cx, 150, 14, c, .2);
  }
}
function ecranArcade(t, temps) {
  for (let y = 170; y < 199; y++) for (let x = 342; x < 373; x++) {
    const s = Math.sin(x * .3 + temps * 4) + Math.cos(y * .4 - temps * 3);
    t.pt(x, y, s > 1.2 ? C.o4 : s > .4 ? C.p3 : s > -.6 ? C.c2 : C.n1);
  }
  // un petit disque qui traverse l'écran
  const dx = 342 + ((temps * 26) % 30), dy = 184 + Math.sin(temps * 5) * 8;
  t.rect(Math.round(dx), Math.round(dy), 3, 2, C.w);
}
function sas(t, temps) {
  const k = .5 + .5 * Math.sin(temps * 2.5);
  halo(t, 920, 170, 90, C.r3, .25 * k);
  // la fumée qui sort du sas et rampe sur le sol
  for (let i = 0; i < 30; i++) {
    const ph = (temps * .25 + hacher(i, 0, 72)) % 1, x = 900 - ph * 220 + Math.sin(temps + i) * 10, y = 250 + hacher(i, 1, 72) * 40 + ph * 30;
    const r = 8 + ph * 26;
    for (let yy = -r * .4; yy < r * .4; yy += 2) for (let xx = -r; xx < r; xx += 2) if ((xx * xx) / (r * r) + (yy * yy) / (r * r * .16) < 1 && hacher(Math.round(x + xx), Math.round(y + yy), 73) < .5) t.teinte(Math.round(x + xx), Math.round(y + yy), PAL, C.g6, .12 * (1 - ph));
  }
}

let FOND = null;
function peindreFond() {
  const t = new Toile(W, H);
  peindreMur(t);
  peindreEnseigne(t);
  peindreAffiche(t);
  peindreSas(t);
  peindreSol(t);
  peindreComptoir(t);
  peindreArcade(t);
  peindrePortant(t);
  peindreCasiers(t);
  vignette(t, C.n0, .45);
  FOND = t;
}
export function creer() {
  if (!FOND) peindreFond();
  const t = new Toile(W, H);
  function image(temps) {
    t.copier(FOND);
    plafond(t, temps);
    capteurs(t, temps);
    ecranArcade(t, temps);
    sas(t, temps);
    return t;
  }
  return { image };
}
void MAGENTA; void OR; void N_MAGENTA; void N_VERT;
