// ---------------------------------------------------------------------------
// L'ARÈNE NÉON — chapitre 6 « Laser Game », salle 2 : le labyrinthe de jeu,
// là où les lasers deviennent réels (et où Kyubi-Smasher débarque).
//
// LUMIÈRE (déclarée d'abord) :
//  - le NOIR presque total d'une salle de laser game, avec de la fumée ;
//  - la base ROUGE à gauche et la base BLEUE à droite : deux tours dont la
//    cible brille et éclaire leur moitié de salle de leur couleur ;
//  - des LASERS verts qui balaient la fumée (on les voit dans la brume) ;
//  - le tableau des scores, en haut au centre, et un stroboscope qui blanchit
//    tout par instants.
//
// MATIÈRES : panneaux de contreplaqué peints en noir avec des tags fluo,
// passerelle en caillebotis de métal, sol en caoutchouc noir avec des flèches
// peintes, murets de mousse renforcée avec des bandes de néon.
//
// CE QUI BOUGE : la fumée qui roule, les lasers qui la traversent (et
// rebondissent au sol en étincelles), les projecteurs, les cibles des bases
// qui pulsent (et leur reflet sur le caoutchouc), les anneaux de respawn qui
// respirent, des joueurs qui passent derrière les meurtrières (on ne voit que
// les capteurs de leur gilet), le chrono et les scores, le stroboscope.
//
// Plan : fond 0-240 (labyrinthe, passerelle 92-126, tableau (480, 30)),
// tour rouge x 40-140, tour bleue x 820-920, deux murets au sol
// (300-372 et 588-660, y 380-430). Pas de sortie : on part en téléportation.
// ---------------------------------------------------------------------------
import { W, H, PAL, C, NUIT, BETON, ROUGE, BLEU, VERT, texte, halo, forme, tube, texteNeon, gresille, vignette, ombreSol, remplir, N_ROUGE, N_BLEU, N_VERT, N_MAGENTA, Toile, fbm, hacher, lisse } from './neon.js';
import { calque, champ, fumee as brume } from './vivant.js';

export const BORNES = [50, 262, 910, 588];
export const SORTIE = null;
export const OBSTACLES = [[300, 418, 372, 432], [588, 418, 660, 432]];
const SOL = 240;
const MURETS = [[300, 380, 372, 432], [588, 380, 660, 432]];

function peindreFondSalle(t) {
  // le fond : des panneaux de labyrinthe noirs, décalés en profondeur
  remplir(t, 0, 0, W, SOL, (x, y) => {
    const panneau = Math.floor(x / 80), prof = hacher(panneau, 0, 81);
    let v = 14 + prof * 12 + (fbm(x * .02, y * .03, 3, 82) - .5) * 8;
    if (x % 80 < 3) v -= 8;                                               // les joints
    const r = x < 480 ? 1.3 - x / 960 * .5 : .9, b = x > 480 ? .9 + x / 960 * .5 : .9;
    return NUIT.tramer(v * r, v * .7, v * 1.6 * b, x, y, 1.6);
  });
  // des tags fluo sur les panneaux (ils brillent sous la lumière noire)
  const TAGS = [['GG', 172, 150, C.p3], ['NOOB', 258, 176, C.v2], ['CAMPEUR', 640, 160, C.c3], ['RIP', 726, 182, C.o3], ['ZONE 51', 402, 196, C.p3]];
  for (const [s, x, y, c] of TAGS) texte(t, s, x, y, c, 2);
  for (let i = 0; i < 20; i++) { const x = hacher(i, 0, 83) * W, y = 140 + hacher(i, 1, 83) * 90; t.rect(Math.round(x), Math.round(y), 3, 2, [C.p3, C.c3, C.v2][i % 3]); }
  // la passerelle en caillebotis, avec sa rambarde
  remplir(t, 0, 112, W, 128, (x, y) => (((x >> 2) + (y >> 1)) & 1 ? C.g2 : C.g1));
  t.hl(0, W - 1, 112, C.g4); t.hl(0, W - 1, 127, C.k);
  t.hl(0, W - 1, 90, C.g4); t.hl(0, W - 1, 91, C.g2);
  for (let x = 6; x < W; x += 40) { t.vl(x, 90, 112, C.g3); t.vl(x + 1, 90, 112, C.g1); }
  // la plinthe
  t.rect(0, SOL - 6, W, 6, C.k); t.hl(0, W - 1, SOL - 6, C.g2);
}
function peindreTableau(t) {
  forme(t, 380, 8, 580, 70, (x, y) => (y < 12 || y > 66 || x < 384 || x > 576 ? C.g3 : C.n0));
  texte(t, 'ROUGE', 400, 20, C.r3, 2); texte(t, 'BLEU', 520, 20, C.c3, 2);
  t.vl(480, 16, 62, C.g2);
}
function peindreTour(t, cx, coul, teintes) {
  // une tour de base : un fût de métal, une cible ronde lumineuse en haut
  forme(t, cx - 34, 70, cx + 34, 252, (x, y) => {
    const u = (x - cx) / 34;
    if (y < 140) return 0;
    // un fût de tôle cylindrique : reflet vif d'un côté, bord éclairé par sa propre cible
    let v = 38 - u * 12 + Math.exp(-(((u + .45) / .14) ** 2)) * 26 + (fbm(x * .1, y * .05, 2, 84) - .5) * 8;
    v -= lisse(220, 252, y) * 10;
    if (Math.abs(y - 200) < 2) return coul;                                // le liseré
    if ((y - 140) % 30 === 0) return C.g1;                                  // les viroles
    if ((y - 140) % 30 === 1) v += 18;
    return BETON.tramer(v, v, v * 1.15, x, y, 1.6);
  });
  forme(t, cx - 30, 74, cx + 30, 140, (x, y) => {
    const d = Math.hypot(x - cx, y - 107) / 30;
    if (d > 1) return 0;
    return d > .85 ? C.g4 : d > .65 ? teintes[1] : d > .45 ? C.n0 : d > .25 ? teintes[1] : teintes[2];
  });
  ombreSol(t, cx, 256, 46, 8, .6, C.k);
  // la lumière de la cible sur le haut du fût
  for (let y = 140; y < 200; y++) for (let x = cx - 33; x <= cx + 33; x++) t.teinte(x, y, PAL, coul, .3 * (1 - (y - 140) / 60) * (1 - Math.abs(x - cx) / 40));
}
// Les panneaux du labyrinthe, debout devant le fond : des meurtrières, une
// bande de néon sur la tranche, rouge côté rouge, bleue côté bleu
const PANNEAUX = [[176, 136, 250], [300, 150, 236], [420, 128, 236], [560, 150, 236], [668, 136, 250]];
function peindrePanneaux(t) {
  for (const [x0, y0, larg] of PANNEAUX.map(([a, b, c]) => [a, b, c])) {
    const x1 = x0 + 90, y1 = 248, rouge = x0 < 480;
    ombreSol(t, x0 + 45, y1 + 4, 56, 6, .6, C.k);
    forme(t, x0, y0, x1, y1, (x, y) => {
      // les meurtrières
      if (y > y0 + 26 && y < y0 + 44 && ((x - x0) % 30 > 8 && (x - x0) % 30 < 22)) return C.n0;
      const v = 26 + (fbm(x * .05, y * .04, 2, 89) - .5) * 10 - (x > x1 - 6 ? 8 : 0);
      if (x - x0 < 3) return x - x0 === 1 ? (rouge ? C.r4 : C.c4) : rouge ? C.r2 : C.c2;
      if (y - y0 < 2) return C.n4;                                          // l'arête du haut
      const lueur = Math.max(0, 1 - (x - x0) / 26) * 14;                    // la tranche de néon éclaire le panneau
      return NUIT.tramer((v + (rouge ? lueur : 0)) * (rouge ? 1.3 : .9), v * .75, (v + (rouge ? 0 : lueur)) * (rouge ? 1.2 : 1.7), x, y, 1.4);
    });
    // camouflage fluo
    for (let i = 0; i < 14; i++) { const x = x0 + 6 + hacher(i, x0, 90) * 76, y = y0 + 52 + hacher(i, x0 + 1, 90) * (y1 - y0 - 60); t.rect(Math.round(x), Math.round(y), 5, 3, i & 1 ? C.n3 : C.p1); }
    void larg;
  }
}
function peindrePneus(t) {
  for (const [cx, n] of [[228, 3], [262, 2], [700, 3], [734, 2]]) {
    for (let k = 0; k < n; k++) {
      const y = 254 - k * 12;
      forme(t, cx - 16, y - 8, cx + 16, y + 4, (x, yy) => { const u = (x - cx) / 16, v = (yy - y + 2) / 6; return u * u + v * v > 1 ? 0 : (Math.abs(u) < .4 && v < .2 ? C.k : v < -.3 ? C.g3 : C.g1); });
    }
    ombreSol(t, cx, 262, 22, 4, .5, C.k);
  }
}
function peindreSol(t) {
  for (let y = SOL; y < H; y++) for (let x = 0; x < W; x++) {
    const p = (y - SOL) / (H - SOL);
    let v = 16 + p * 8 + (fbm(x * .03, y * .04, 2, 85) - .5) * 5;
    // la grille du caoutchouc, en perspective
    const dx = (x - 480) / (.4 + p * .6);
    if (Math.abs(dx % 64) < .9 || (y - SOL) % Math.round(18 + p * 30) === 0) v += 5;
    const r = 1 + Math.max(0, (300 - x) / 300) * .7, b = 1 + Math.max(0, (x - 660) / 300) * .7;
    t.px[y * W + x] = NUIT.tramer(v * r, v * .85, v * 1.4 * b, x, y, 1.4);
  }
  // les flèches peintes et la ligne médiane pointillée
  for (let y = SOL + 10; y < H; y += 14) t.rect(478, y, 4, 7, C.g3);
  for (const [x, y, s] of [[240, 520, 1], [720, 520, -1]]) {
    for (let k = 0; k < 18; k++) t.hl(x - s * k, x - s * k, y, C.o2), t.vl(x - s * k, y - Math.max(0, 6 - k), y + Math.max(0, 6 - k), C.o2);
    t.rect(x - (s > 0 ? 40 : -22), y - 2, 22, 4, C.o2);
  }
  // les zones de respawn devant chaque base : un anneau peint, des chevrons
  for (const [cx, c, c2] of [[150, C.r3, C.r1], [810, C.c3, C.c1]]) {
    for (let a = 0; a < 6.3; a += .01) for (const r of [70, 64]) t.pt(Math.round(cx + Math.cos(a) * r), Math.round(330 + Math.sin(a) * r * .32), r === 70 ? c : c2);
    texte(t, 'RESPAWN', cx - 27, 326, c, 2);
  }
  // des traces de semelles et un gilet oublié
  for (let i = 0; i < 40; i++) { const x = hacher(i, 0, 91) * W, y = SOL + 30 + hacher(i, 1, 91) * 320; t.rect(Math.round(x), Math.round(y), 4, 2, C.n3); }
  forme(t, 548, 520, 580, 534, (x, y) => (y < 524 ? C.g2 : C.n1)); t.rect(556, 524, 3, 3, C.r3); t.rect(568, 524, 3, 3, C.r3);
  ombreSol(t, 564, 536, 20, 3, .5, C.k);
  // la lueur des deux bases sur le sol
  halo(t, 90, 300, 260, C.r2, .2, 1.3);
  halo(t, 870, 300, 260, C.c2, .2, 1.3);
}
function peindreMurets(t) {
  for (const [x0, y0, x1, y1] of MURETS) {
    ombreSol(t, (x0 + x1) / 2, y1 + 2, (x1 - x0) / 2 + 10, 7, .65, C.k);
    forme(t, x0, y0, x1, y1, (x, y) => {
      if (y < y0 + 8) return C.g3;                                          // le dessus
      const v = 30 + (fbm(x * .1, y * .1, 2, 86) - .5) * 10;
      if (((x + y) >> 3) & 1 && y > y1 - 10) return C.o3;                  // les chevrons
      return NUIT.tramer(v, v, v * 1.4, x, y, 1.2);
    });
    t.hl(x0 + 1, x1 - 1, y0 + 8, C.v3); t.hl(x0 + 1, x1 - 1, y0 + 9, C.v2);  // la bande de néon
  }
}
// ---- ce qui bouge --------------------------------------------------------------
function chrono(t, temps) {
  // le chrono qui défile sur le tableau
  t.rect(400, 33, 160, 14, C.n0); t.vl(480, 33, 46, C.g2);
  const s = Math.max(0, 900 - Math.floor(temps)), mm = String(Math.floor(s / 60)).padStart(2, '0'), ss = String(s % 60).padStart(2, '0');
  texte(t, mm + ':' + ss, 466, 34, C.o4, 1);
  texte(t, String(Math.floor(temps * .3) % 99), 410, 34, C.r4, 2); texte(t, String(Math.floor(temps * .23) % 99), 530, 34, C.c4, 2);
}
const FUMEE = champ(.03, 88);
// les lasers qui balaient la fumée (la fumée les rend visibles par endroits)
function lasers(t, temps) {
  const L = [[160, 0, .7, 0], [800, 0, -.6, 1.3], [480, 0, .4, 2.4], [300, 0, -.5, 3.1]];
  const ox = (temps * 10) | 0;
  for (const [x0, y0, vit, ph] of L) {
    const a = Math.PI / 2 + Math.sin(temps * vit + ph) * .7;
    const dx = Math.cos(a), dy = Math.sin(a);
    for (let k = 0; k < 900; k += 1) {
      const x = Math.round(x0 + dx * k), y = Math.round(y0 + dy * k);
      if (y >= H - 40 || x < 0 || x >= W) break;
      const f = FUMEE[(((y >> 1) & 255) << 8) | ((x + ox) & 255)];
      const kk = Math.min(.95, .4 + Math.max(0, f - .45) * 1.6);
      t.teinte(x, y, PAL, C.v3, kk); t.teinte(x + 1, y, PAL, C.v3, kk * .6);
      if (k % 2 === 0) { t.teinte(x - 1, y, PAL, C.v2, .25); t.teinte(x + 2, y, PAL, C.v2, .25); }
    }
    // le point d'impact au sol, et ses étincelles
    const kf = (H - 40 - y0) / Math.max(.2, dy), ix = x0 + dx * kf;
    if (ix > 0 && ix < W) {
      t.rect(Math.round(ix) - 1, H - 41, 3, 3, C.v4); halo(t, ix, H - 40, 18, C.v3, .4);
      for (let e = 0; e < 4; e++) { const q = (temps * 3 + e / 4 + ph) % 1; const ex = ix + (hacher(e, Math.floor(temps * 3 + e / 4 + ph), 92) - .5) * 30 * q, ey = H - 40 - Math.sin(q * Math.PI) * 10; t.pt(Math.round(ex), Math.round(ey), q < .5 ? C.v4 : C.v2); }
    }
  }
}
function fumee(t, temps) {
  // la fumée prend la couleur des bases : rouge à gauche, bleue à droite, grise au milieu
  const ox = temps * 6, oy = -temps * 2.5;
  brume(t, PAL, FUMEE, [0, 150, 420, H], ox, oy, .5, .5, C.r2, 1.6, x => 1 - lisse(200, 420, x) * .6);
  brume(t, PAL, FUMEE, [300, 150, 660, H], ox, oy, .55, .34, C.g4, 1.6);
  brume(t, PAL, FUMEE, [540, 150, W, H], ox, oy, .5, .5, C.c2, 1.6, x => 1 - lisse(760, 540, x) * .6);
}
function projecteurs(t, temps) {
  for (const [x0, ph, c] of [[250, 0, C.p3], [710, 2, C.c3]]) {
    const a = Math.PI / 2 + Math.sin(temps * .6 + ph) * .5;
    for (let k = 20; k < 520; k += 2) {
      const w = 4 + k * .12, cx = x0 + Math.cos(a) * k, cy = 10 + Math.sin(a) * k;
      if (cy > H) break;
      for (let d = -w; d < w; d += 2) { const x = Math.round(cx + d * Math.sin(a)), y = Math.round(cy); if ((x + y) & 2) t.teinte(x, y, PAL, c, .15 * (1 - Math.abs(d) / w)); }
    }
    t.rect(x0 - 6, 6, 12, 8, C.g3); t.rect(x0 - 3, 12, 6, 3, c);
  }
}
// Des joueurs qui passent derrière les panneaux : par les meurtrières, on ne
// voit que leur silhouette et les capteurs de leur gilet
function joueurs(t, temps) {
  for (let j = 0; j < 3; j++) {
    const per = 7 + j * 2.3, q = ((temps + j * 3.1) % per) / per, sens = j & 1 ? -1 : 1;
    const x = sens > 0 ? 150 + q * 680 : 830 - q * 680, rouge = j !== 1;
    for (const [x0, y0] of PANNEAUX) {
      const ya = y0 + 27, yb = y0 + 43;
      for (let s = 0; s < 3; s++) {
        const a = x0 + s * 30 + 9, b = x0 + s * 30 + 21;
        if (x + 10 < a || x - 10 > b) continue;
        for (let y = ya; y <= yb; y++) for (let xx = Math.max(a, Math.round(x - 9)); xx <= Math.min(b, Math.round(x + 9)); xx++) {
          const tete = Math.hypot(xx - x, y - ya - 4) < 5, corps = y > ya + 8 && Math.abs(xx - x) < 9;
          if (tete || corps) t.pt(xx, y, C.n2);
        }
        for (const [cx, cy] of [[-5, 12], [5, 12], [0, 15]]) { const px = Math.round(x + cx); if (px >= a && px <= b) t.rect(px, ya + cy, 2, 2, (Math.floor(temps * 4 + j) & 1) ? (rouge ? C.r4 : C.c4) : (rouge ? C.r3 : C.c3)); }
      }
    }
  }
}
function strobo(t, temps) {
  const s = (temps * 1.1) % 3.7;
  if (s < .06 || (s > .14 && s < .18)) for (let i = 0; i < t.px.length; i += 2) t.px[i] = PAL.c.g6;
}
function respawn(t, c, c2, cx) {
  for (let a = 0; a < 6.3; a += .01) for (const r of [70, 64]) t.pt(Math.round(cx + Math.cos(a) * r), Math.round(330 + Math.sin(a) * r * .32), r === 70 ? c : c2);
}

let FOND = null, CAL = null;
function peindreFond() {
  const t = new Toile(W, H);
  peindreFondSalle(t);
  peindreTableau(t);
  peindreSol(t);
  peindrePanneaux(t);
  peindrePneus(t);
  peindreTour(t, 90, C.r3, N_ROUGE);
  peindreTour(t, 870, C.c3, N_BLEU);
  peindreMurets(t);
  vignette(t, C.n0, .5);
  tube(t, 160, 4, 440, 4, N_ROUGE, 0, 2); tube(t, 520, 4, 800, 4, N_BLEU, 0, 2);
  texteNeon(t, 'NEURAL ARENA', 412, 48, N_MAGENTA, 2, 0);
  FOND = t;
  // les calques de lumière : peints une fois, allumés à l'image
  const cible = (c, cx, teintes) => {
    halo(c, cx, 107, 70, teintes[0], .3);
    for (let a = 0; a < 6.3; a += .05) c.pt(Math.round(cx + Math.cos(a) * 20), Math.round(107 + Math.sin(a) * 20), teintes[2]);
    // le reflet de la cible sur le caoutchouc : une traînée verticale floue
    for (let y = 262; y < 420; y++) for (let x = cx - 26; x <= cx + 26; x++) {
      const k = (1 - (y - 262) / 158) * Math.exp(-(((x - cx) / 12) ** 2));
      if ((x + y) & 1) c.teinte(x, y, PAL, teintes[1], .6 * k);
    }
  };
  CAL = {
    rouge: calque(t, c => tube(c, 160, 4, 440, 4, N_ROUGE, 1, 2)),
    bleu: calque(t, c => tube(c, 520, 4, 800, 4, N_BLEU, 1, 2)),
    titre: calque(t, c => texteNeon(c, 'NEURAL ARENA', 412, 48, N_MAGENTA, 2, 1)),
    cibleR: calque(t, c => cible(c, 90, N_ROUGE)),
    cibleB: calque(t, c => cible(c, 870, N_BLEU)),
    spawnR: calque(t, c => { respawn(c, C.r5, C.r3, 150); halo(c, 150, 330, 80, C.r3, .22, 3); }),
    spawnB: calque(t, c => { respawn(c, C.c5, C.c3, 810); halo(c, 810, 330, 80, C.c3, .22, 3); }),
  };
}
export function creer() {
  if (!FOND) peindreFond();
  const t = new Toile(W, H);
  function image(temps) {
    t.copier(FOND);
    CAL.cibleR.poser(t, .6 + .4 * Math.sin(temps * 3));
    CAL.cibleB.poser(t, .6 + .4 * Math.sin(temps * 3 + 1.6));
    CAL.spawnR.poser(t, .5 + .5 * Math.sin(temps * 2));
    CAL.spawnB.poser(t, .5 + .5 * Math.sin(temps * 2 + 2));
    CAL.rouge.poser(t, gresille(temps, 5)); CAL.bleu.poser(t, gresille(temps, 6));
    CAL.titre.poser(t, gresille(temps * .6, 7));
    chrono(t, temps);
    joueurs(t, temps);
    fumee(t, temps);
    projecteurs(t, temps);
    lasers(t, temps);
    strobo(t, temps);
    return t;
  }
  return { image };
}
void ROUGE; void BLEU; void VERT; void N_VERT; void fbm;
