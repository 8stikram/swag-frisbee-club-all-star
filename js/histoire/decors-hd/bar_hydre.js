// ---------------------------------------------------------------------------
// LE BAR DES PIRATES — chapitre 9, salle 3 : « La Tête Coupée ». Bagarre
// générale, puis on écoute les rumeurs.
//
// LUMIÈRE (déclarée d'abord) :
//  - trois LANTERNES de cuivre pendues aux poutres : une lumière chaude,
//    orangée, qui fait trois flaques sur le plancher ;
//  - l'enseigne au néon VIOLET de l'Hydre, au-dessus des affiches ;
//  - le JUKE-BOX, à droite : ses tubes changent de couleur ;
//  - les BOUTEILLES rétroéclairées derrière le comptoir ;
//  - le reste dans la pénombre brune, la fumée accrochée sous les poutres.
//
// MATIÈRES : planches sombres et poutres de galion, membrures d'acier
// d'Umbra, cuivre des lanternes, laiton de la barre d'appui, verre des
// bouteilles, papier jauni des affiches WANTED, chrome et bakélite du
// juke-box, chêne cerclé des tonneaux.
//
// CE QUI BOUGE : les lanternes qui se balancent un peu (et leur flamme), la
// fumée sous les poutres, l'enseigne qui grésille, le juke-box (tubes, disque
// qui tourne, notes qui montent), les bougies des tables, un coin d'affiche
// qui se soulève, le scintillement des bouteilles, une étoile filante dans le
// hublot.
//
// Plan : comptoir x 50-390 (obstacle au fond), affiches x 420-760, juke-box
// x 790-860, tonneaux au fond à droite, tables à gauche et à droite.
// ---------------------------------------------------------------------------
import { W, H, PAL, C, UMBRA, ACIER, BOIS, OR, ROUGE, CREME, VERT, FEU, lumiere, rangs, reflets, vueEspace, flaque, salir, forme, texte, largeurTexte, halo, texteNeon, gresille,
  ombrePied, ombreSol, espace, embleme, N_VIOLET, Toile, fbm, hacher, lisse, bayer, calque, champ, fumee } from './hydre.js';

export const BORNES = [50, 262, 910, 588];
export const SORTIE = [870, 300, 960, 520];
// le comptoir (au fond, à gauche), les deux tables, les tonneaux du coin
export const OBSTACLES = [[50, 250, 390, 272], [96, 404, 226, 472], [716, 414, 846, 482], [866, 250, 940, 276]];

const SOL = 250;
const LANT = [[120, 54], [470, 54], [740, 54]];
const TABLES = [[161, 440], [781, 450]];
const L = lumiere([.38, .28, .26], [.4, .3, .25], [
  ...LANT.map(([x, y]) => ({ x, y: y + 20, rx: 170, ry: 150, c: [1.15, .72, .36], k: .85, fy: 360, frx: 220, fry: 130, kf: .75 })),
  { x: 600, y: 52, rx: 200, ry: 90, c: [.8, .4, 1.1], k: .5 },
  { x: 825, y: 190, rx: 90, ry: 110, c: [1.0, .5, .9], k: .55, fy: 300, frx: 110, fry: 50, kf: .45 },
  { x: 220, y: 130, rx: 200, ry: 70, c: [.6, .9, .7], k: .25 },
  ...TABLES.map(([x, y]) => ({ x, y: y - 30, rx: 60, ry: 40, c: [1.1, .7, .3], k: .0, fy: y, frx: 70, fry: 26, kf: .55 })),
]);
const bois = (v, x, y, sol = false, dur = 2.2) => (sol ? L.sol : L.mur)(BOIS, v, v * .6, v * .36, x, y, dur);

function peindreMur(t) {
  for (let y = 0; y < SOL; y++) for (let x = 0; x < W; x++) {
    let c;
    if (y < 26) {
      // les poutres du plafond et les membrures d'acier entre elles
      const p = x % 120;
      if (p < 18) { const v = 70 + (p < 3 ? 40 : p > 15 ? -30 : 0) + (fbm(x * .5, y * .1, 2, 980) - .5) * 30; c = bois(v, x, y); }
      else c = L.mur(UMBRA, 24, 18, 34, x, y);
      if (y > 22) c = C.k;
    } else if (y < 40) {
      // la grosse poutre longitudinale
      const v = (y === 26 ? 140 : y > 37 ? 40 : 90) + (fbm(x * .2, y * .5, 2, 981) - .5) * 40;
      c = bois(v, x, y);
    } else if (y < 150) {
      // la cloison haute : tôle d'Umbra rivetée, membrures
      const jx = x % 120, jy = (y - 40) % 55;
      let v = 46 + (fbm(x * .02, y * .03, 3, 982) - .5) * 18;
      if (jx < 6) v = jx === 0 ? 20 : jx === 1 ? 80 : 60;
      else if (jy === 0) v = 20; else if (jy === 1) v += 14;
      if ((jx === 12 || jx === 112) && jy % 11 === 5) v += 50;
      c = L.mur(UMBRA, v * .8, v * .6, v * 1.1, x, y);
    } else if (y < 156) c = y === 150 ? C.k : L.mur(OR, 220, 160, 70, x, y, 2);      // la cimaise de laiton
    else {
      // le lambris de planches
      const pl = Math.floor(x / 26), jx = x % 26;
      let v = 84 + (hacher(pl, 0, 983) - .5) * 26 + (fbm(x * .3, y * .02, 3, 984) - .5) * 40;
      if (jx === 0) v = 26; else if (jx === 1) v += 22;
      if (y > SOL - 8) v *= .6;
      c = bois(v, x, y);
    }
    t.px[y * W + x] = c;
  }
}
// le comptoir et l'arrière-bar
const BOUTEILLES = [];
function peindreComptoir(t) {
  // le miroir et les étagères
  forme(t, 60, 56, 384, 180, (x, y) => {
    if (x < 66 || x > 378 || y < 62) return bois(110, x, y);
    if ((y - 62) % 40 > 35) return bois((y - 62) % 40 === 36 ? 150 : 80, x, y);
    return UMBRA.tramer(30 + (x - y) % 60 / 6, 26, 44, x, y, 1.4);                // le miroir sombre
  });
  for (let r = 0; r < 3; r++) for (let x = 72; x < 372; x += 9 + Math.floor(hacher(x, r, 985) * 5)) {
    const h = 14 + Math.floor(hacher(x, r, 986) * 14), y1 = 62 + r * 40 + 36, ch = hacher(x, r, 987);
    const coul = ch < .3 ? [C.g2, C.g4, C.g5] : ch < .55 ? [C.r3, C.r5, C.r6] : ch < .8 ? [C.o3, C.o5, C.o6] : [C.c2, C.c4, C.c5];
    forme(t, x, y1 - h, x + 5, y1 - 1, (xx, yy) => (yy < y1 - h + 5 ? (xx === x + 2 || xx === x + 3 ? coul[0] : 0) : xx === x + 1 ? coul[2] : xx === x + 4 ? coul[0] : coul[1]));
    BOUTEILLES.push([x + 1, y1 - h + 7, coul[2]]);
  }
  texte(t, 'LA TETE COUPEE', 158, 64, C.o4, 2, C.k);
  // le comptoir : plateau, façade de planches, barre d'appui en laiton
  forme(t, 50, 190, 390, 258, (x, y) => {
    if (y < 198) return y < 192 ? bois(190, x, y) : bois(130 - (y - 192) * 8, x, y);
    if (y > 248 && y < 252) return L.mur(OR, 250, 190, 90, x, y, 2);
    const pl = (x - 50) % 34;
    let v = 90 + (fbm(x * .4, y * .04, 3, 988) - .5) * 40 + (pl < 2 ? -50 : pl < 4 ? 20 : 0);
    if ((y - 198) % 26 < 2) v -= 30;
    return bois(v, x, y);
  });
  ombrePied(t, 50, 390, 259, 8, .7);
  // les chopes posées et les tireuses
  for (const [cx, k] of [[120, 0], [262, 1], [330, 2]]) forme(t, cx - 5, 176, cx + 5, 190, (x, y) => (x === cx + 5 ? C.m4 : y < 180 ? C.q4 : k === 1 && y > 184 ? C.o4 : C.m6));
  for (const cx of [180, 200, 220]) { forme(t, cx - 2, 160, cx + 2, 190, (x) => (x === cx - 2 ? C.o5 : C.o3)); t.rect(cx - 3, 156, 7, 5, C.r4); }
}
// les affiches WANTED des huit membres de l'Hydre (silhouettes)
const MEMBRES = ['CUISTOT', 'MEDECIN', 'CHARPENTIER', 'NAVIGATRICE', 'CANONNIER', 'DOMPTEUR', 'SECOND', 'CAPITAINE'];
function silhouette(t, i, cx, cy, c) {
  const E = (x0, y0, rx, ry) => { for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) if ((x / rx) ** 2 + (y / ry) ** 2 <= 1) t.pt(cx + x0 + x, cy + y0 + y, c); };
  const R = (x0, y0, l, h) => t.rect(cx + x0, cy + y0, l, h, c);
  E(0, 12, 12, 9);                                         // les épaules
  if (i === 0) { E(0, 6, 14, 12); E(0, -8, 7, 7); R(-6, -20, 12, 6); E(0, -20, 8, 4); }      // gros, toque
  else if (i === 1) { E(0, -2, 11, 11); R(-1, -16, 2, 4); E(-10, 8, 3, 3); E(10, 8, 3, 3); }  // capsule
  else if (i === 2) { E(0, -6, 7, 8); R(-10, -16, 20, 4); R(8, -4, 4, 16); R(4, -8, 12, 5); } // chapeau, marteau
  else if (i === 3) { E(0, -6, 6, 8); E(-9, -10, 5, 3); E(9, -10, 5, 3); E(10, -18, 3, 3); }  // ailes, fée
  else if (i === 4) { E(0, -6, 7, 8); E(11, 2, 6, 6); R(15, -6, 2, 5); }                     // la bombe
  else if (i === 5) { E(0, -6, 7, 8); for (let k = -3; k <= 3; k++) R(k * 3, -18 + Math.abs(k) * 2, 2, 6); }  // cheveux en pics
  else if (i === 6) { E(0, -6, 7, 8); R(-6, -18, 2, 6); R(4, -18, 2, 6); R(-14, 2, 4, 14); R(10, 2, 4, 14); } // cornes, cape
  else { E(0, -8, 8, 9); R(-12, -20, 4, 10); R(8, -20, 4, 10); R(-9, -22, 18, 4); E(0, 14, 15, 9); }  // la couronne, le colosse
}
function peindreAffiches(t) {
  for (let i = 0; i < 8; i++) {
    const col = i % 4, row = i >> 2;
    const x0 = 420 + col * 84 + (row ? 10 : 0), y0 = 70 + row * 70 + (hacher(i, 0, 989) * 4 | 0), l = 60, h = 64;
    forme(t, x0, y0, x0 + l, y0 + h, (x, y) => {
      let v = 190 + (fbm(x * .1, y * .1, 3, 990 + i) - .5) * 60 - (Math.hypot(x - x0 - l / 2, y - y0 - h / 2) / 40) * 40;
      if (hacher(x, y, 991) < .02) v -= 50;
      return L.mur(CREME, v, v * .9, v * .66, x, y, 1.6);
    }, C.b0);
    texte(t, 'WANTED', x0 + 8, y0 + 4, C.b2, 2);
    silhouette(t, i, x0 + 30, y0 + 34, C.b1);
    const nom = MEMBRES[i];
    texte(t, nom, x0 + 30 - (largeurTexte(nom) >> 1), y0 + 50, C.r3);
    texte(t, 'B ' + (i + 2) * 11 + '000000', x0 + 6, y0 + 57, C.b2);
    t.rect(x0 + 28, y0 + 1, 3, 3, C.m5);                     // la punaise
  }
}
function peindreJukebox(t) {
  const x0 = 788, x1 = 862, y0 = 128, y1 = 256;
  forme(t, x0, y0, x1, y1, (x, y) => {
    const u = (x - (x0 + x1) / 2) / 37, arc = y0 + 22 - Math.sqrt(Math.max(0, 1 - u * u)) * 22;
    if (y < arc) return 0;
    if (y > 226) return (x + y) % 4 < 2 ? C.m4 : C.m2;                               // la grille du haut-parleur
    if (Math.abs(u) > .8) return u < 0 ? C.m6 : C.m3;                                // le chrome
    if (y > 150 && y < 194 && Math.abs(u) < .62) return C.k;                         // la vitre (disque dessous)
    return u < 0 ? C.b4 : C.b3;
  });
  ombrePied(t, x0, x1, y1 + 1);
}
function peindreTonneaux(t) {
  const tonneau = (cx, by, r, h) => forme(t, cx - r, by - h, cx + r, by, (x, y) => {
    const u = (x - cx) / r, bombe = 1 - Math.abs((y - by + h / 2) / (h / 2)) ** 2 * .12;
    if (Math.abs(u) > bombe) return 0;
    const cercle = [6, h - 8, h >> 1].some(c => Math.abs(by - y - c) < 2);
    if (cercle) return L.mur(ACIER, 120 - u * 50, 110 - u * 50, 130 - u * 50, x, y);
    const dou = Math.floor((u + 1) * 5);
    return bois(110 - u * 50 + (dou & 1 ? 10 : -10) + (fbm(x * .3, y * .05, 2, 992) - .5) * 30, x, y);
  });
  tonneau(888, 256, 24, 46); tonneau(926, 252, 22, 42); tonneau(906, 212, 22, 40);
  texte(t, 'RHUM', 875, 226, C.b1);
}
const RG = rangs(SOL, 9, 17);
function peindreSol(t) {
  for (let y = SOL; y < H; y++) {
    const k = RG.R[y], jy = RG.J[y], rh = RG.RH[y];
    for (let x = 0; x < W; x++) {
      const lg = 120 + Math.floor(hacher(k, 0, 993) * 80), off = Math.floor(hacher(k, 1, 993) * lg);
      const id = Math.floor((x + off) / lg), jx = (x + off) % lg;
      let v = 96 + (hacher(id, k, 994) - .5) * 24 + (fbm(x * .04 + id * 7.3, y * .4, 2, 995) - .5) * 26;
      if (jy === rh - 1 || jx === 0) v = 28; else if (jy === 0) v += 14;
      if (jx === 6 && jy === (rh >> 1)) v = 40;                                         // les chevilles
      v *= y - SOL < 12 ? .55 + .45 * (y - SOL) / 12 : 1;
      t.px[y * W + x] = bois(v, x, y, true, 2);
    }
  }
  // le grand tapis ovale (rouge sombre, bordure d'or, l'Hydre délavée au centre)
  for (let y = 330; y < 520; y++) for (let x = 230; x < 730; x++) {
    const d = Math.hypot((x - 480) / 236, (y - 424) / 84);
    if (d > 1) continue;
    const u = fbm(x * .05, y * .1, 2, 1000);
    let r = 96, g = 20, b = 26, or = false;
    if (d > .9) or = true;                                                  // la bordure d'or
    else if (d > .84) { r = 70; g = 14; b = 20; }
    else if (d > .78) { const a = Math.atan2((y - 424) / 84, (x - 480) / 236); if (Math.abs(Math.sin(a * 18)) > .7) or = true; }
    else if ((Math.abs((x - 480) / 236) + Math.abs((y - 424) / 84) * 1.4) % .18 < .02) { r = 140; g = 40; b = 36; }   // les losanges
    const usure = lisse(.55, .8, u) * .4;
    r *= 1 - usure; g *= 1 - usure * .6; b *= 1 - usure * .6;
    const o = L.lire(true, x, y), l = (o.r + o.g + o.b) / 3;
    t.px[y * W + x] = or ? OR.tramer(200 * l * (1 - usure), 140 * l * (1 - usure), 50 * l, x, y, 1.6) : ROUGE.tramer(r * l * 1.1, g * l, b * l, x, y, 1.6);
    if (d > .99 && (x & 3) === 0 && y > 424) t.pt(x, y + 1, C.o3);                            // les franges
  }
  embleme(t, 480, 424, 4, C.r2, 0, .7);
  // les flaques de lumière des lanternes
  for (const [lx] of LANT) flaque(t, lx, 296, 110, 36, C.f4, .3);
  // une tache de rhum renversé, des traces de bagarre
  for (let y = 540; y < 580; y++) for (let x = 560; x < 660; x++) if (fbm(x * .05, y * .12, 3, 996) * (1.3 - Math.hypot((x - 610) / 50, (y - 560) / 18)) > .55) t.teinte(x, y, PAL, C.b0, .45);
  salir(t, 0, SOL + 6, W, H, 1001, { taches: 0, eraflures: 60, grains: 260, clair: C.b6, fonce: C.b0 });
  // ce qui traîne au pied du comptoir : écales, cartes, une bouteille cassée, une chope renversée
  for (let i = 0; i < 40; i++) { const x = 60 + hacher(i, 0, 1002) * 330, y = 278 + hacher(i, 1, 1002) * 22; t.rect(Math.round(x), Math.round(y), 2, 1, hacher(i, 2, 1002) < .5 ? C.q2 : C.b6); }
  for (const [cx, cy, a] of [[300, 294, .3], [318, 300, -.4], [880, 560, .2]]) forme(t, cx - 6, cy - 4, cx + 6, cy + 4, (x, y) => { const u = (x - cx) * Math.cos(a) + (y - cy) * Math.sin(a), v = -(x - cx) * Math.sin(a) + (y - cy) * Math.cos(a); return Math.abs(u) < 5 && Math.abs(v) < 3.5 ? (Math.abs(u) < 2 && Math.abs(v) < 1.5 ? C.r4 : C.q4) : 0; });
  forme(t, 200, 286, 218, 296, (x, y) => (Math.hypot((x - 209) / 9, (y - 291) / 5) < 1 ? (x < 206 ? C.g4 : C.g2) : 0));
  for (let i = 0; i < 7; i++) t.pt(222 + i * 3, 292 + (i & 1), C.g5);
  forme(t, 120, 560, 140, 574, (x, y) => (y < 563 ? C.q4 : x < 124 ? C.m6 : C.m4));
  for (let y = 572; y < 582; y++) for (let x = 140; x < 176; x++) if (Math.hypot((x - 156) / 18, (y - 577) / 5) < 1) t.teinte(x, y, PAL, C.f4, .35);
}
// une table ronde, ses tabourets, sa bougie (la flamme est animée)
function peindreTable(t, cx, cy) {
  const boisS = (v, x, y) => bois(v * 1.25, x, y, true);
  ombreSol(t, cx, cy + 8, 68, 16, .6);
  for (const [dx, dy] of [[-70, 4], [70, 0], [-26, 28], [34, 30]]) {
    forme(t, cx + dx - 13, cy + dy - 26, cx + dx + 13, cy + dy, (x, y) => (y < cy + dy - 20 ? boisS(y < cy + dy - 24 ? 170 : 130, x, y) : Math.abs(x - cx - dx) > 9 ? 0 : (x - cx - dx + 9) % 6 < 2 ? 0 : boisS(70, x, y)));
  }
  forme(t, cx - 6, cy - 38, cx + 6, cy, (x) => boisS(x < cx ? 100 : 50, x, cy));
  forme(t, cx - 15, cy - 4, cx + 15, cy, () => boisS(60, cx, cy));
  forme(t, cx - 58, cy - 54, cx + 58, cy - 30, (x, y) => {
    const d = Math.hypot((x - cx) / 58, (y - cy + 44) / 11);
    if (d > 1 && !(y > cy - 44 && Math.abs(x - cx) < 58 * Math.sqrt(Math.max(0, 1 - 0)) && Math.hypot((x - cx) / 58, (y - cy + 38) / 11) < 1)) return 0;
    if (d > 1) return boisS(60 + (x - cx) * -.2, x, y);
    return boisS(160 - d * 50 + (fbm(x * .2, y * .5, 2, 997) - .5) * 30 + ((x - cx + 200) % 23 === 0 ? -30 : 0), x, y);
  });
  forme(t, cx + 18, cy - 64, cx + 28, cy - 46, (x, y) => (x === cx + 28 ? C.m4 : y < cy - 60 ? C.q4 : C.m6));
  forme(t, cx + 30, cy - 58, cx + 32, cy - 50, () => C.m5);
  t.rect(cx - 14, cy - 58, 6, 10, C.q3); t.rect(cx - 13, cy - 58, 3, 10, C.q4);
  forme(t, cx - 34, cy - 50, cx - 20, cy - 45, (x, y) => (y === cy - 50 ? C.o6 : C.o4));
  forme(t, cx - 2, cy - 52, cx + 12, cy - 44, (x, y) => (y < cy - 49 ? C.q3 : C.q2));   // des cartes
}

// ---- ce qui bouge -----------------------------------------------------------------
function lanternes(t, temps) {
  LANT.forEach(([x, y], i) => {
    const a = Math.sin(temps * 1.1 + i * 1.9) * .05, lx = Math.round(x + Math.sin(a) * (y - 26)), ly = y;
    for (let yy = 40; yy < ly - 10; yy += 2) t.pt(Math.round(x + (lx - x) * (yy - 40) / (ly - 50)), yy, (yy >> 1) & 1 ? C.m5 : C.m3);
    forme(t, lx - 9, ly - 12, lx + 9, ly + 14, (xx, yy) => {
      if (yy < ly - 8) return xx > lx - 5 && xx < lx + 5 ? C.o3 : 0;
      if (yy > ly + 10) return C.o2;
      if (Math.abs(xx - lx) > 7) return C.o4;
      if ((xx - lx + 9) % 6 === 0) return C.o2;
      const fl = Math.hypot((xx - lx) / 4, (yy - ly - 3) / (6 + Math.sin(temps * 9 + i) * 1.5));
      return fl < .5 ? C.f6 : fl < 1 ? C.f4 : C.f3;
    });
    halo(t, lx, ly + 2, 26, C.f4, .3 + .05 * Math.sin(temps * 11 + i * 3));
  });
}
const FUM = champ(.03, 998);
// le masque de la fumée haute (plus dense près des lanternes), calculé une fois
const MASQUE_FUM = new Float32Array(W * 110);
for (let y = 40; y < 150; y++) for (let x = 0; x < W; x++) MASQUE_FUM[(y - 40) * W + x] = (1 - (y - 40) / 110) * (.6 + .4 * Math.exp(-Math.min(...LANT.map(([lx]) => Math.abs(x - lx))) / 120));
function fumeeHaute(t, temps) {
  fumee(t, PAL, FUM, [0, 40, W, 150], temps * 6, temps * 1.2, .52, .9, C.q2, 2.4, (x, y) => MASQUE_FUM[(y - 40) * W + x]);
}
function jukebox(t, temps) {
  const x0 = 788, x1 = 862, cx = (x0 + x1) >> 1;
  const teintes = [C.e3, C.o5, C.c4, C.g4, C.p4, C.r5];
  // les deux tubes du bord qui changent de couleur, en vagues
  for (let y = 130; y < 226; y++) {
    const k = Math.floor((y + temps * 60) / 12) % teintes.length;
    const u = 1 - Math.min(1, (y - 130) / 30), dx = Math.round(Math.sqrt(Math.max(0, 1 - (1 - u) ** 2)) * 4);
    t.pt(x0 + 5 + (y < 150 ? 8 - dx * 2 : 0), y, teintes[k]); t.pt(x1 - 5 - (y < 150 ? 8 - dx * 2 : 0), y, teintes[(k + 3) % 6]);
  }
  // l'arc du haut
  for (let a = 0; a <= Math.PI; a += .04) { const k = Math.floor(a * 3 + temps * 5) % 6; t.pt(Math.round(cx - Math.cos(a) * 30), Math.round(150 - Math.sin(a) * 18), teintes[k]); }
  // le disque qui tourne derrière la vitre
  const a0 = temps * 5;
  for (let r = 3; r < 15; r++) for (let q = 0; q < 24; q++) {
    const a = a0 + q / 24 * Math.PI * 2, x = Math.round(cx + Math.cos(a) * r), y = Math.round(176 + Math.sin(a) * r * .45);
    t.pt(x, y, r < 5 ? C.r5 : (q + r) % 5 === 0 ? C.m5 : C.m1);
  }
  t.rect(cx - 16, 158, 33, 3, C.m4);                                                     // le bras
  // les notes qui montent
  for (let i = 0; i < 3; i++) {
    const p = ((temps * .4 + i / 3) % 1), x = Math.round(cx - 20 + i * 18 + Math.sin(p * 7 + i) * 6), y = Math.round(124 - p * 70);
    if (p > .85) continue;
    const c = teintes[(i * 2 + Math.floor(temps)) % 6];
    t.rect(x, y, 3, 2, c); t.vl(x + 2, y - 6, y, c); t.hl(x + 2, x + 4, y - 6, c);
  }
}
function bougies(t, temps) {
  TABLES.forEach(([cx, cy], i) => {
    const f = Math.sin(temps * 13 + i * 2) * .5 + Math.sin(temps * 7.3 + i) * .5;
    const x = cx - 12 + (f > .6 ? 1 : 0), y = cy - 62;
    t.rect(x - 1, y, 3, 3, C.f4); t.pt(x, y - 1, C.f6); t.pt(x + (f > .2 ? 0 : -1), y - 2, C.f5);
    halo(t, x, y + 1, 18, C.f4, .3 + .1 * f);
  });
}
function bouteilles(t, temps) {
  const k = Math.floor(temps * 3);
  for (let i = 0; i < 4; i++) { const [x, y, c] = BOUTEILLES[(k * 7 + i * 11) % BOUTEILLES.length]; t.pt(x, y, C.w); t.pt(x, y + 1, c); }
}
// le coin de l'affiche du capitaine qui se soulève dans le courant d'air
function coinAffiche(t, temps) {
  const x0 = 430 + 3 * 84, y0 = 140 + (hacher(7, 0, 989) * 4 | 0), lev = Math.max(0, Math.sin(temps * 1.7) * Math.sin(temps * .6)) * 7;
  if (lev < 1) return;
  for (let j = 0; j < 10; j++) for (let i = 0; i < 10 - j; i++) {
    const x = x0 + 60 - i, y = y0 + 64 - j;
    t.pt(x - Math.round(lev * (10 - i - j) / 10), y - Math.round(lev * (10 - i - j) / 10), C.q2);
    if (i + j > 8 - lev / 2) t.pt(x, y, C.b0);
  }
}
const ETOILE = [826, 72];
const VUE = vueEspace({ x0: 802, y0: 48, x1: 850, y1: 96, garder: (x, y) => Math.hypot(x - ETOILE[0], y - ETOILE[1]) < 22, graine: 1003, neb: 'rose', n: 24, vit: 2,
  planete: { x: 836, y: 82, r: 16, type: 'umbra', vit: 2, graine: 1004 }, passants: false });
function hublot(t, temps) {
  const p = (temps % 9) / 1.2; if (p >= 1) return;
  for (let k = 0; k < 8; k++) {
    const x = Math.round(ETOILE[0] + 20 - p * 40 - k), y = Math.round(ETOILE[1] - 10 + p * 18 + k * .4);
    if (Math.hypot(x - ETOILE[0], y - ETOILE[1]) < 21) t.pt(x, y, k < 2 ? C.w : C.u7);
  }
}

// le perroquet du bar, perché sur le juke-box : il dodeline, cligne, bat des ailes
function perroquet(t, temps) {
  const x = 812, y = 130, cyc = temps % 6, bat = cyc > 5.2, hoche = Math.round(Math.sin(temps * 2.3) * 1.5) + (Math.floor(temps * 4) % 7 === 0 ? 2 : 0);
  forme(t, x - 6, y - 18, x + 6, y, (xx, yy) => {
    if (Math.hypot((xx - x) / 6, (yy - y + 8) / 9) > 1) return 0;
    return yy > y - 4 ? C.c3 : xx < x - 2 ? C.r6 : C.r5;
  });
  forme(t, x - 5, y - 28 + hoche, x + 6, y - 16 + hoche, (xx, yy) => (Math.hypot((xx - x) / 5.5, (yy - y + 22 - hoche) / 6) < 1 ? (yy < y - 25 + hoche ? C.r6 : C.r5) : 0));
  t.rect(x + 6, y - 23 + hoche, 3, 2, C.q4); t.pt(x + 8, y - 21 + hoche, C.q2);
  if (!(temps % 3.7 < .12)) t.pt(x + 2, y - 24 + hoche, C.k); else t.pt(x + 2, y - 24 + hoche, C.r4);
  for (let k = 0; k < 8; k++) t.pt(x - 5 - (k >> 1), y - 4 + k, k < 4 ? C.c4 : C.a3);                        // la queue
  if (bat) { const a = Math.sin(temps * 40) * 6; forme(t, x - 16, y - 16 - a, x - 4, y - 8, (xx, yy) => (Math.abs(yy - (y - 12 - a * (x - 4 - xx) / 12)) < 3 ? (xx < x - 10 ? C.c4 : C.a3) : 0)); }
  t.pt(x - 2, y, C.k); t.pt(x + 2, y, C.k);
}
// la poussière qui danse dans la lumière des lanternes
function poussiere(t, temps) {
  LANT.forEach(([lx, ly], i) => {
    for (let k = 0; k < 10; k++) {
      const p = (temps * .05 + hacher(k, i, 1005)) % 1, x = Math.round(lx - 50 + hacher(k, i + 3, 1005) * 100 + Math.sin(temps * .8 + k) * 6), y = Math.round(ly + 20 + p * 200);
      if ((Math.floor(temps * 2) + k) % 3) t.pt(x, y, C.f5);
    }
  });
}
let FOND = null, ENSEIGNE = null, MASQ = null;
function peindreFond() {
  const t = new Toile(W, H);
  peindreMur(t);
  // le hublot, au-dessus du juke-box
  VUE.peindre(t);
  for (let a = 0; a < 6.3; a += .01) for (let r = 22; r < 28; r++) {
    const x = Math.round(ETOILE[0] + Math.cos(a) * r), y = Math.round(ETOILE[1] + Math.sin(a) * r);
    t.pt(x, y, L.mur(OR, r < 24 ? 120 : 230 - Math.sin(a + .8) * 80, r < 24 ? 80 : 170 - Math.sin(a + .8) * 60, 60, x, y));
  }
  peindreComptoir(t);
  peindreAffiches(t);
  peindreJukebox(t);
  peindreTonneaux(t);
  peindreSol(t);
  reflets(t, SOL, 40, .16);
  for (const [x, y] of TABLES) peindreTable(t, x, y);
  // l'enseigne, éteinte
  embleme(t, 546, 52, 1, C.u4);
  texteNeon(t, "L'HYDRE", 566, 45, N_VIOLET, 3, 0);
  FOND = t;
  ENSEIGNE = calque(t, c => {
    texteNeon(c, "L'HYDRE", 566, 45, N_VIOLET, 3, 1);
    embleme(c, 546, 52, 1, C.p4);
    halo(c, 546, 52, 26, C.p3, .4);
    for (let y = 40; y < 210; y++) for (let x = 400; x < 800; x++) {
      const k = Math.exp(-(((x - 600) / 150) ** 2) - ((y - 50) / 70)) * .4;
      if (k > .05 && ((x + y) & 1)) c.teinte(x, y, PAL, C.p3, k);
    }
  });
  void MASQ;
}
export function creer() {
  if (!FOND) peindreFond();
  const t = new Toile(W, H);
  function image(temps) {
    t.copier(FOND);
    ENSEIGNE.poser(t, gresille(temps, 4));
    fumeeHaute(t, temps);
    lanternes(t, temps);
    jukebox(t, temps);
    bougies(t, temps);
    bouteilles(t, temps);
    coinAffiche(t, temps);
    VUE.image(t, temps);
    hublot(t, temps);
    perroquet(t, temps);
    poussiere(t, temps);
    return t;
  }
  return { image };
}
void ROUGE; void VERT; void FEU; void lisse; void bayer;
