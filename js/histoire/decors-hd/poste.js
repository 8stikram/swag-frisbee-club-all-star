// ---------------------------------------------------------------------------
// LA POSTE DE BERGUES — chapitre 6 « Laser Game », salle 3. Téléportés en
// plein Nord, un soir de pluie : les guichets, le tri, la file d'attente.
//
// LUMIÈRE (déclarée d'abord) :
//  - des NÉONS BLANCS blafards au plafond (l'un d'eux clignote) qui tombent
//    droit et écrasent tout d'une lumière froide ;
//  - la lumière GRISE de la pluie par les grandes fenêtres de gauche : la
//    place de Bergues dehors, le beffroi en silhouette, des réverbères
//    orangés qui tremblent dans les flaques ;
//  - une petite lampe JAUNE au guichet du milieu, la seule lumière chaude.
//
// MATIÈRES : peinture crème administrative au mur et lambris de chêne en bas,
// guichets en bois verni et hygiaphones en plexiglas, carrelage en damier
// beige et gris mouillé par les semelles, casiers de tri en bois clair,
// sacs de courrier en toile jaune, colis en carton kraft.
//
// CE QUI BOUGE : la pluie derrière les vitres et les gouttes qui coulent
// dessus, les réverbères qui tremblent dans les flaques, l'ORAGE (un éclair
// blanchit les fenêtres et jette leur lumière sur le carrelage mouillé), le
// néon fatigué qui grésille (sa lumière sur le mur s'éteint avec lui), une
// fuite au plafond qui goutte dans la flaque près du panneau « sol glissant »
// (ronds dans l'eau), le tapis de tri, le numéro d'attente, l'horloge.
//
// Plan : mur 0-250. Fenêtres x 30-250, guichets x 290-650 avec l'enseigne
// (470, 40), casiers de tri x 680-900, tapis de tri au sol x 650-960
// y 262-296. Sortie à droite (vers Lille).
// ---------------------------------------------------------------------------
import { W, H, PAL, C, NUIT, BETON, OR, BRIQUE, BOIS, POSTAL, CHAUD, texte, halo, forme, tube, gresille, vignette, ombreSol, remplir, preparerPluie, pluie, Toile, fbm, hacher, lisse } from './neon.js';
import { calque } from './vivant.js';

export const BORNES = [50, 262, 910, 588];
export const SORTIE = [870, 300, 960, 520];
export const OBSTACLES = [];
const SOL = 250;
const CREME = PAL.sous(['g4', 'g5', 'g6', 'g7', 'l4', 'o5']);
const TUBES = [60, 330, 600, 820];
// la lumière froide des néons du plafond sur le mur : une nappe sous chaque tube
function lumTubes(x, y, sauf = -1) {
  let l = 0;
  for (const x0 of TUBES) { if (x0 === sauf) continue; const dx = Math.max(0, Math.abs(x - x0 - 60) - 50); l += Math.exp(-((dx / 70) ** 2)) * Math.exp(-y / 140); }
  return Math.min(1, l);
}
const CARRO = PAL.sous(['g2', 'g3', 'g4', 'g5', 'g6', 'g7']);
const N_BLANC = [C.g7, C.g7, C.w];

function peindreMur(t) {
  remplir(t, 0, 0, W, SOL, (x, y) => {
    if (y > 176) {                                                       // le lambris
      const v = 90 + (fbm(x * .3, y * .02, 2, 101) - .5) * 26 - ((x % 46) < 2 ? 40 : 0) + ((x % 46) === 2 ? 22 : 0) - (y < 180 ? -30 : 0) - lisse(205, 244, y) * 22;
      return BOIS.tramer(v * 1.2, v * .78, v * .5, x, y, 1.4);
    }
    const v = 150 + lumTubes(x, y, 600) * 52 + (fbm(x * .01, y * .02, 3, 102) - .5) * 16 - y * .1 + (fbm(x * .2, y * .2, 1, 111) - .5) * 4;
    return CREME.tramer(v * 1.03, v * .98, v * .84, x, y, 1.6);
  });
  t.hl(0, W - 1, 176, C.b2); t.hl(0, W - 1, 177, C.b4);
  t.rect(0, SOL - 6, W, 6, C.b1);
}
function peindreFenetres(t) {
  const PL = [[30, 130], [140, 250]];
  for (const [x0, x1] of PL) {
    const y0 = 36, y1 = 170;
    // dehors : le ciel d'orage, la place, le beffroi, les réverbères
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
      let v = 40 + (y - y0) * .2 + (fbm(x * .03, y * .03, 3, 103) - .5) * 16;
      let c = NUIT.tramer(v * .8, v * .85, v * 1.2, x, y, 1.6);
      // le beffroi, en silhouette, derrière la première fenêtre
      const bx = 84;
      if ((Math.abs(x - bx) < 9 && y > 60) || (Math.abs(x - bx) < 5 && y > 46) || (Math.abs(x - bx) < 2 && y > 38)) c = C.n1;
      // les toits de la place
      if (y > 128 - Math.abs(Math.sin(x * .08)) * 10) c = C.n2;
      if (y > 150) { const fl = fbm(x * .1, y * .3, 2, 104); c = fl > .55 ? C.g3 : C.n2; }    // les pavés mouillés
      t.px[y * W + x] = c;
    }
    // le cadre et les croisillons
    for (let y = y0 - 4; y < y1 + 4; y++) for (let x = x0 - 4; x < x1 + 4; x++) {
      const bord = x < x0 || x >= x1 || y < y0 || y >= y1, crois = Math.abs(x - (x0 + x1) / 2) < 2 || Math.abs(y - 100) < 2;
      if (bord || crois) t.pt(x, y, bord && (x < x0 - 2 || y < y0 - 2) ? C.g6 : C.g5);
    }
    t.rect(x0 - 8, y1 + 4, x1 - x0 + 16, 5, C.g6); t.hl(x0 - 8, x1 + 7, y1 + 9, C.g4);   // l'appui
  }
  // la lumière grise de la pluie qui entre
  halo(t, 140, 120, 220, C.g5, .1, .9);
}
function peindreGuichets(t) {
  // l'enseigne : POSTE DE BERGUES et un cor de postillon
  forme(t, 330, 18, 612, 58, (x, y) => (y < 21 || y > 55 ? C.o2 : C.o4));
  for (let a = 0; a < 6.3; a += .05) { t.pt(Math.round(354 + Math.cos(a) * 11), Math.round(38 + Math.sin(a) * 8), C.u2); }
  t.rect(362, 36, 14, 4, C.u2); t.rect(374, 32, 4, 12, C.u2);
  texte(t, 'POSTE DE BERGUES', 388, 31, C.u2, 2);
  // trois guichets : le comptoir, l'hygiaphone, le numéro
  for (let i = 0; i < 3; i++) {
    const x0 = 296 + i * 120, x1 = x0 + 112;
    forme(t, x0, 70, x1, 176, (x, y) => {
      if (y < 78) return BOIS.tramer(130, 84, 50, x, y, 1.2);
      if (x > x0 + 8 && x < x1 - 8 && y < 150) {                         // la vitre : on voit le fond du bureau
        const v = 60 + (y - 78) * .3 + (fbm(x * .05, y * .05, 2, 105 + i) - .5) * 10;
        const reflet = ((x - y * .5) % 40 + 40) % 40 < 5;
        return reflet ? C.g6 : CREME.tramer(v * .9, v * .9, v * .85, x, y, 1.4);
      }
      const v = 110 + (fbm(x * .3, y * .05, 2, 106) - .5) * 20;
      return BOIS.tramer(v * 1.2, v * .78, v * .48, x, y, 1.4);
    });
    // l'hygiaphone (rond percé) et la fente des papiers
    for (let a = 0; a < 6.3; a += .5) for (const r of [3, 6]) t.pt(Math.round(x0 + 56 + Math.cos(a) * r), Math.round(118 + Math.sin(a) * r), C.g4);
    t.rect(x0 + 30, 147, 52, 3, C.k);
    texte(t, String(i + 1), x0 + 52, 158, C.o4, 2);
    // la tablette, posée devant
    forme(t, x0 - 4, 176, x1 + 4, 186, (x, y) => (y < 179 ? C.b4 : C.b2));
  }
  // la lampe chaude du guichet du milieu, un tampon, un pot à stylos
  forme(t, 448, 148, 470, 176, (x, y) => (y < 156 ? (Math.abs(x - 459) < 9 ? C.o3 : 0) : Math.abs(x - 459) < 2 ? C.g3 : 0));
  halo(t, 459, 170, 80, C.l3, .22, 1.2);
  t.rect(360, 168, 10, 8, C.r2); t.rect(358, 166, 14, 3, C.b1);
  // les poteaux de file d'attente et leurs sangles
  for (let k = 0; k < 6; k++) {
    const x = 300 + k * 66;
    t.rect(x - 2, 226, 5, 40, C.g5); t.vl(x - 2, 226, 265, C.g7); t.rect(x - 5, 264, 11, 3, C.g3);
    if (k < 5) for (let s = 0; s < 66; s++) t.pt(x + s, 234 + Math.round(Math.sin(s / 66 * Math.PI) * 5), C.u3);
    ombreSol(t, x, 268, 10, 3, .5, C.k);
  }
}
function peindreTri(t) {
  // les casiers de tri : une grille de cases en bois, des lettres dedans
  forme(t, 680, 56, 904, 214, (x, y) => {
    const cx = (x - 684) % 22, cy = (y - 60) % 18;
    if (x < 684 || x > 900 || y < 60 || y > 210) return BOIS.tramer(150, 110, 70, x, y, 1.2);
    if (cx < 2 || cy < 2) return BOIS.tramer(170, 126, 80, x, y, 1.2);
    return cy > 12 && hacher(Math.floor((x - 684) / 22), Math.floor((y - 60) / 18), 107) < .7 ? (cx < 14 ? C.g7 : C.o5) : C.b1;
  });
  texte(t, 'TRI', 780, 46, C.u2, 2);
  // les sacs de courrier en toile jaune, des colis
  for (const [cx, cy] of [[700, 246], [740, 252], [884, 244]]) {
    forme(t, cx - 18, cy - 30, cx + 18, cy, (x, y) => { const u = (x - cx) / (14 + (y - cy + 30) * .15); if (Math.abs(u) > 1) return 0; const v = 170 - u * 50; return OR.tramer(v * 1.1, v * .85, v * .2, x, y, 1.4); });
    t.rect(cx - 6, cy - 34, 12, 5, C.o2); texte(t, 'P', cx - 1, cy - 20, C.u2);
    ombreSol(t, cx, cy + 2, 22, 4, .5, C.k);
  }
  for (const [x, y, w, h] of [[790, 222, 30, 24], [818, 230, 22, 16], [800, 206, 20, 16]]) {
    forme(t, x, y, x + w, y + h, (xx, yy) => (Math.abs(xx - x - w / 2) < 2 ? C.o4 : yy < y + 3 ? C.l4 : CHAUD.tramer(150, 100, 50, xx, yy, 1.2)));
  }
  ombreSol(t, 815, 248, 30, 4, .5, C.k);
}
function peindreAffiches(t) {
  // CARBONADE DU JOUR (la cantine d'en face), avis de passage, horloge
  forme(t, 262, 74, 290, 150, (x, y) => (y < 78 ? C.r2 : C.w));
  texte(t, 'CAR', 266, 86, C.r2); texte(t, 'BO', 268, 94, C.r2); texte(t, 'NADE', 264, 102, C.r2);
  texte(t, 'DU', 270, 116, C.b2); texte(t, 'JOUR', 264, 124, C.b2);
  forme(t, 268, 132, 284, 144, (x, y) => (Math.hypot(x - 276, y - 138) < 6 ? C.b2 : 0));
  forme(t, 640, 90, 668, 132, (x, y) => (y < 96 ? C.o4 : C.g7));
  texte(t, 'AVIS', 643, 100, C.u2); texte(t, 'DE', 648, 108, C.u2); texte(t, 'PASS', 643, 116, C.u2);
}
function peindreSol(t) {
  for (let y = SOL; y < H; y++) for (let x = 0; x < W; x++) {
    const p = (y - SOL) / (H - SOL);
    const dx = (x - 480) / (.35 + p * .65), dy = Math.pow(p, .8) * 16;
    const case_ = (Math.floor(dx / 44) + Math.floor(dy)) & 1;
    let v = (case_ ? 176 : 132) - p * 10;
    v += (fbm(x * .02, y * .04, 2, 108) - .5) * 10;
    // le mouillé : des flaques qui reflètent les néons (un peu plus clair)
    const fl = fbm(x * .008, y * .03, 3, 109);
    if (fl > .62) v += 14;
    t.px[y * W + x] = CARRO.tramer(v * 1.0, v * .97, v * .9, x, y, 1.2);
  }
  // le carrelage est mouillé : il reflète les fenêtres (bleu-gris), la lampe du
  // guichet (une traînée chaude) et les néons, plus fort dans les flaques
  reflets(t, 1);
  // les traces de semelles mouillées qui vont aux guichets
  for (let i = 0; i < 46; i++) {
    const k = i / 46, x = 80 + k * 380 + Math.sin(i) * 20 + (i & 1) * 12, y = 560 - k * 280;
    t.rect(Math.round(x), Math.round(y), 5, 3, C.g5); t.rect(Math.round(x) + 1, Math.round(y) + 3, 3, 2, C.g5);
  }
  // le panneau « sol glissant »
  forme(t, 150, 300, 176, 342, (x, y) => { const u = Math.abs(x - 163) / 13, v = (y - 300) / 42; return u < v * .9 + .1 ? (Math.abs(v - .55) < .12 ? C.k : C.o4) : 0; });
  ombreSol(t, 163, 344, 18, 4, .5, C.k);
}
// le reflet d'un néon du plafond sur le carrelage ciré : une bande pâle qui s'efface vers nous
function refletTube(t, x0, k) {
  for (let y = SOL + 2; y < SOL + 90; y++) {
    const p = (y - SOL) / 90, d = 60 * (1 + p * .5);
    for (let x = Math.round(x0 + 60 - d); x < x0 + 60 + d; x++) {
      const bord = 1 - Math.abs(x - x0 - 60) / d;
      if (bord > 0) t.teinte(x, y, PAL, C.w, k * (1 - p) * (1 - p) * Math.min(1, bord * 3) * (fbm(x * .008, y * .03, 3, 109) > .62 ? 1 : .55));
    }
  }
}
function reflets(t, k, eclair = false) {
  if (!eclair) for (const x0 of TUBES) if (x0 !== 600) refletTube(t, x0, .32);
  for (let y = SOL + 1; y < H; y++) {
    const p = (y - SOL) / (H - SOL);
    for (let x = 0; x < W; x++) {
      const fl = fbm(x * .008, y * .03, 3, 109), mouille = fl > .62 ? 1 : .45;
      let a = 0, cible = C.g7;
      // les fenêtres (x 30-130 et 140-250), étirées vers nous
      const fen = (x > 30 && x < 130) || (x > 140 && x < 250);
      if (fen && p < .55) { a = (1 - p / .55) * .42 * mouille; cible = eclair ? C.w : C.g6; }
      // la lampe du guichet
      const dl = Math.abs(x - 459);
      if (!eclair && dl < 14 && p < .4) { a = Math.max(a, (1 - dl / 14) * (1 - p / .4) * .5 * mouille); cible = a > .2 && dl < 14 ? C.l3 : cible; }
      if (a > .04) t.teinte(x, y, PAL, cible, a * k);
    }
  }
}
// Le tapis de tri : sa bande avance et emporte des colis
function tapis(t, temps) {
  for (let y = 262; y < 298; y++) for (let x = 650; x < W; x++) {
    let c;
    if (y < 266) c = C.g5; else if (y > 292) c = y > 295 ? C.g1 : C.g3;
    else c = ((x + Math.floor(temps * 40)) % 12) < 1 ? C.g2 : C.g1;
    t.pt(x, y, c);
  }
  for (let i = 0; i < 5; i++) {
    const x = 650 + ((i * 74 + temps * 40) % 330) - 20, y = 266;
    if (x < 648 || x > W) continue;
    forme(t, x, y - 14 - (i % 2) * 6, x + 20 + (i % 3) * 4, y + 6, (xx, yy) => (Math.abs(xx - x - 10) < 2 ? C.o4 : CHAUD.tramer(150, 100, 50, xx, yy, 1.2)));
  }
}
// La fuite au plafond : une goutte tombe dans la flaque près du panneau
const FUITE = [214, 352];
function fuite(t, temps) {
  const per = 1.7, q = (temps % per) / per, yc = q * q * (FUITE[1] + 20) - 20;
  if (yc < FUITE[1]) { const y = Math.round(yc); t.rect(FUITE[0], y, 2, 3, C.g7); t.pt(FUITE[0], y + 3, C.w); }
  // les ronds dans l'eau, puis une petite couronne d'éclaboussure
  const r0 = ((temps - FUITE[1] / (FUITE[1] + 20) * per) % per + per) % per;
  for (const d of [0, .45]) {
    const r = (r0 - d) * 26; if (r < 1 || r > 22) continue;
    for (let a = 0; a < 6.3; a += .12) t.teinte(Math.round(FUITE[0] + Math.cos(a) * r), Math.round(FUITE[1] + Math.sin(a) * r * .32), PAL, C.g7, .7 * (1 - r / 22));
  }
  if (r0 < .12) for (const dx of [-3, 3, 0]) t.pt(FUITE[0] + dx, FUITE[1] - 2 - Math.round(r0 * 40) + (dx ? 1 : 0), C.w);
}
const GOUTTES = preparerPluie(120, 110);
function dehors(t, temps) {
  for (const [x0, x1] of [[30, 130], [140, 250]]) {
    pluie(t, temps, GOUTTES, [x0, 36, x1, 170], C.g5);
    // les réverbères qui tremblent dans les flaques
    // des gouttes qui coulent lentement sur la vitre (en traînant un sillon)
    for (let g = 0; g < 4; g++) {
      const gx = x0 + 8 + Math.floor(hacher(g, x0, 112) * (x1 - x0 - 16)), q = (temps * (.05 + hacher(g, x0, 113) * .06) + hacher(g, x0, 114)) % 1, gy = 40 + Math.round(q * q * 124);
      for (let k = 1; k < 10; k++) if (gy - k > 38) t.teinte(gx, gy - k, PAL, C.g6, .35 * (1 - k / 10));
      t.rect(gx, gy, 2, 2, C.g7);
    }
    for (const rx of [x0 + 22, x1 - 26]) { t.rect(rx, 120, 2, 30, C.n0); t.rect(rx - 2, 118, 6, 3, C.l3); halo(t, rx, 120, 14, C.l3, .4); if (Math.sin(temps * 9 + rx) > -.3) t.rect(rx - 2, 158 + Math.round(Math.sin(temps * 3) * 1), 6, 1, C.l2); }
  }
}
function numero(t, temps) {
  // l'afficheur VOTRE NUMÉRO : il avance tout seul, très lentement
  forme(t, 448, 64, 496, 76, () => C.k);
  texte(t, String(40 + Math.floor(temps / 9) % 60).padStart(3, '0'), 462, 68, C.r3);
  // l'horloge
  const cx = 640, cy = 36;
  forme(t, cx - 12, cy - 12, cx + 12, cy + 12, (x, y) => (Math.hypot(x - cx, y - cy) < 11 ? C.w : 0), C.k);
  for (const [l, a] of [[7, temps * .02], [10, temps * .25]]) for (let k = 0; k < l; k++) t.pt(Math.round(cx + Math.sin(a) * k), Math.round(cy - Math.cos(a) * k), C.k);
}

let FOND = null, NEON3 = null, ECLAIR = null;
function peindreFond() {
  const t = new Toile(W, H);
  peindreMur(t);
  peindreFenetres(t);
  peindreGuichets(t);
  peindreTri(t);
  peindreAffiches(t);
  peindreSol(t);
  // la flaque de la fuite
  forme(t, FUITE[0] - 26, FUITE[1] - 7, FUITE[0] + 26, FUITE[1] + 7, (x, y) => (Math.hypot((x - FUITE[0]) / 26, (y - FUITE[1]) / 7) + (hacher(x >> 2, y >> 1, 115) - .5) * .2 < 1 ? (y < FUITE[1] - 2 ? C.g7 : C.g6) : 0), 0);
  vignette(t, C.n1, .35);
  // trois néons tiennent bon, le quatrième (x 600) est un calque qui grésille
  for (const x0 of TUBES) tube(t, x0, 4, x0 + 120, 4, N_BLANC, x0 === 600 ? 0 : 1, 3);
  FOND = t;
  NEON3 = calque(t, c => {
    tube(c, 600, 4, 720, 4, N_BLANC, 1, 3);
    for (let y = 8; y < 176; y++) for (let x = 520; x < 800; x++) { const l = lumTubes(x, y) - lumTubes(x, y, 600); if (l > .04) c.teinte(x, y, PAL, C.w, l * .3); }
    refletTube(c, 600, .32);
  });
  // l'éclair : le ciel blanchit derrière les vitres, sa lumière entre et glisse sur le carrelage
  ECLAIR = calque(t, c => {
    for (const [x0, x1] of [[30, 130], [140, 250]]) for (let y = 36; y < 150; y++) for (let x = x0; x < x1; x++) {
      const v = c.px[y * W + x];
      if (v !== C.n1 && v !== C.n2 && v !== C.g5 && v !== C.g6) c.px[y * W + x] = (fbm(x * .05, y * .05, 2, 116) > .55) ? C.w : (x + y) & 1 ? C.c5 : C.g7;
    }
    halo(c, 140, 110, 260, C.c5, .22, .9);
    reflets(c, 1.2, true);
  });
}
export function creer() {
  if (!FOND) peindreFond();
  const t = new Toile(W, H);
  function image(temps) {
    t.copier(FOND);
    // l'orage : un double éclair toutes les neuf secondes environ
    const e = temps % 9.3;
    const ke = e < .08 ? 1 : e < .16 ? .3 : e < .26 ? .85 : e < .6 ? .85 * (1 - (e - .26) / .34) : 0;
    if (ke > 0) ECLAIR.poser(t, ke);
    NEON3.poser(t, gresille(temps * 1.6, 13));
    dehors(t, temps);
    tapis(t, temps);
    numero(t, temps);
    fuite(t, temps);
    return t;
  }
  return { image };
}
void BETON; void BRIQUE; void POSTAL;
