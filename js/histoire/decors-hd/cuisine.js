// ---------------------------------------------------------------------------
// LA CUISINE — chapitre 9, salle 4 : le boss MAJIN REMINGO, le cuistot (il
// gonfle à chaque coup, puis éclate en bonbons). La grande cuisine du galion.
//
// LUMIÈRE (déclarée d'abord) :
//  - le FEU du grand fourneau, au centre : orange, il respire, il sort par
//    les grilles et les hublots des fours et fait une grande flaque chaude ;
//  - deux LAMPES sous la hotte, blanc chaud ;
//  - à droite, la CHAMBRE FROIDE : un bleu glacé filtre par son hublot givré
//    et sous sa porte ;
//  - à gauche, le GARDE-MANGER dans la pénombre, une veilleuse ambrée.
//
// MATIÈRES : carreaux de faïence crème (fêlés, gras), fonte noire du
// fourneau, cuivre des marmites et des casseroles, inox de la hotte et de la
// chambre froide, bois des étagères, toile des sacs, cire des fromages,
// carrelage du sol en damier rouge sombre et violet, usé.
//
// CE QUI BOUGE : les flammes sous les marmites, le bouillon qui bout (bulles
// qui crèvent), la vapeur qui monte vers la hotte, la lueur des fours qui
// respire, les saucisses et les louches qui se balancent, le froid qui coule
// sous la porte de la chambre froide, une mouche autour des jambons.
//
// Plan : garde-manger x 40-270, fourneau x 300-660 (centre), chambre froide
// x 716-836, ustensiles au-dessus à droite. Le sol reste dégagé.
// ---------------------------------------------------------------------------
import { W, H, PAL, C, UMBRA, ACIER, BOIS, OR, ROUGE, CREME, FEU, CYAN, lumiere, rangs, reflets, flaque, salir, grilleSol, forme, texte, halo, gresille, ombrePied, ombreSol, cone,
  logo, Toile, fbm, hacher, lisse, bayer, calque, champ, fumee } from './hydre.js';

export const BORNES = [50, 262, 910, 588];
export const SORTIE = [870, 300, 960, 520];
export const OBSTACLES = [];

const SOL = 250;
const MARMITES = [[372, 146, 30], [480, 126, 44], [588, 146, 30]];   // x, haut, rayon
const L = lumiere([.38, .32, .32], [.42, .37, .38], [
  { x: 480, y: 220, rx: 230, ry: 120, c: [1.2, .6, .25], k: 1.0, fy: 330, frx: 280, fry: 110, kf: .95 },
  { x: 400, y: 100, rx: 110, ry: 90, c: [1.0, .9, .7], k: .55, fy: 300, frx: 120, fry: 50, kf: .3 },
  { x: 560, y: 100, rx: 110, ry: 90, c: [1.0, .9, .7], k: .55, fy: 300, frx: 120, fry: 50, kf: .3 },
  { x: 776, y: 170, rx: 110, ry: 120, c: [.4, .8, 1.15], k: .6, fy: 290, frx: 120, fry: 50, kf: .65 },
  { x: 150, y: 120, rx: 140, ry: 110, c: [1.0, .7, .4], k: .35, fy: 300, frx: 140, fry: 60, kf: .25 },
]);

function peindreMur(t) {
  for (let y = 0; y < SOL; y++) for (let x = 0; x < W; x++) {
    let c;
    if (y < 30) {
      // le plafond : tôle d'Umbra et une poutre
      let v = y > 24 ? 20 : 40 + (x % 80 < 3 ? 30 : 0) + (fbm(x * .03, y * .1, 2, 1000) - .5) * 16;
      if (y === 29) v = 10;
      c = L.mur(UMBRA, v * .8, v * .6, v * 1.1, x, y);
    } else {
      // la faïence : petits carreaux crème, joints gris, fêlures, graisse
      const jx = x % 16, jy = (y - 30) % 10, id = Math.floor(x / 16) * 31 + Math.floor((y - 30) / 10);
      let v = 150 + (hacher(id, 0, 1001) - .5) * 24 - (y > 160 ? (y - 160) * .5 : 0);
      if (jx === 0 || jy === 0) v = 80; else if (jx === 1 || jy === 1) v += 18;
      v -= Math.max(0, fbm(x * .02, y * .05, 3, 1002) - .52) * 260;                    // la graisse, la suie
      if (hacher(id, 1, 1001) < .04 && Math.abs((x % 16) - (y - 30) % 10) < 1) v -= 60;  // fêlures
      // une frise de carreaux rouges à mi-hauteur
      if (y >= 150 && y < 160) { c = jx === 0 || jy === 0 ? L.mur(CREME, 70, 60, 50, x, y) : L.mur(ROUGE, 150, 40, 40, x, y); t.px[y * W + x] = c; continue; }
      c = L.mur(CREME, v, v * .93, v * .78, x, y, 1.8);
    }
    t.px[y * W + x] = c;
  }
}
function peindreGardeManger(t) {
  // trois étagères de bois
  for (const ye of [92, 150, 208]) {
    forme(t, 40, ye, 270, ye + 6, (x, y) => L.mur(BOIS, y === ye ? 200 : 110, y === ye ? 130 : 66, 40, x, y));
    for (const xx of [50, 260]) forme(t, xx, ye + 7, xx + 4, ye + 14, (x, y) => L.mur(BOIS, 80, 48, 30, x, y));
  }
  // des sacs de farine, des bocaux, des fromages, des bonbons (le cuistot)
  const sac = (cx, by, l, h, txt) => {
    forme(t, cx - l / 2, by - h, cx + l / 2, by - 1, (x, y) => {
      const u = (x - cx) / (l / 2), v = (by - y) / h;
      if (Math.abs(u) > 1 - Math.max(0, v - .8) * 2.4) return 0;
      const s = 170 - u * 60 + (fbm(x * .3, y * .3, 2, 1003) - .5) * 30;
      return L.mur(CREME, s, s * .9, s * .7, x, y, 1.6);
    });
    if (txt) texte(t, txt, cx - 6, by - h / 2, C.b3);
  };
  sac(70, 208, 34, 40, 'BLE'); sac(108, 208, 30, 34, ''); sac(232, 208, 38, 44, 'SEL');
  for (let i = 0; i < 6; i++) {
    const x = 140 + i * 14, h = 18 + (i % 3) * 4, by = 150;
    const cc = [[C.r4, C.r6], [C.g3, C.g5], [C.o4, C.o6], [C.e3, C.e4], [C.c3, C.c5], [C.p3, C.p5]][i];
    forme(t, x, by - h, x + 10, by - 1, (xx, yy) => (yy < by - h + 3 ? C.m5 : xx === x + 1 ? C.q4 : (xx + yy) % 5 < 2 ? cc[1] : cc[0]));
  }
  texte(t, 'BONBONS', 150, 112, C.o5, 1, C.k);
  for (let i = 0; i < 3; i++) {
    const cx = 64 + i * 32;
    forme(t, cx - 14, 132, cx + 14, 149, (x, y) => (y < 137 ? L.mur(OR, 240, 200, 90, x, y) : L.mur(OR, 200 - (x - cx) * 3, 150, 50, x, y)));
  }
  for (let i = 0; i < 5; i++) forme(t, 56 + i * 40, 76, 76 + i * 40, 91, (x, y) => (y < 79 ? C.m6 : (x + y) % 7 < 2 ? C.g4 : C.g3));
}
function peindreFourneau(t) {
  // la hotte d'inox
  forme(t, 300, 30, 660, 108, (x, y) => {
    const u = (y - 30) / 78, ev = 300 + (1 - u) * 40, ev2 = 660 - (1 - u) * 40;
    if (x < ev || x > ev2) return 0;
    let v = 120 + (x - 480) * -.1 + ((x - 300) % 40 < 2 ? 30 : 0) - u * 20;
    if (y > 102) v = y === 103 ? 200 : 70;
    return L.mur(ACIER, v, v, v * 1.08, x, y);
  });
  texte(t, 'CAMBUSE', 452, 50, C.m3, 1);
  logo(t, 480, 80, .6, .5);
  // le fourneau de fonte : plaque, fours, grilles où l'on voit le feu
  forme(t, 300, 180, 660, 256, (x, y) => {
    if (y < 188) return y < 182 ? C.m5 : C.m2;
    const pf = (x - 300) % 120;
    if (pf < 6 || pf > 114) return L.mur(ACIER, 50, 46, 56, x, y);
    if (y > 196 && y < 236 && pf > 14 && pf < 106) {
      if (Math.hypot(pf - 60, y - 216) < 15) return C.k;                                // le hublot du four (lueur dans un calque)
      return L.mur(ACIER, 70 + (pf < 18 || y < 200 ? 40 : 0), 66, 78, x, y);
    }
    if (y > 240 && pf > 20 && pf < 100) return (x % 6) < 3 ? C.k : C.f1;              // la grille du foyer
    return L.mur(ACIER, 40, 36, 46, x, y);
  });
  for (const px of [360, 480, 600]) { t.rect(px - 10, 232, 20, 3, C.o4); t.hl(px - 9, px + 8, 232, C.o6); }   // les poignées de laiton
  ombrePied(t, 300, 660, 257, 8);
  // les marmites de cuivre
  for (const [cx, haut, r] of MARMITES) {
    forme(t, cx - r, haut, cx + r, 172, (x, y) => {
      const u = (x - cx) / r, q = (y - haut) / (172 - haut);
      if (Math.abs(u) > 1 - Math.max(0, q - .7) ** 2 * 2.4 || Math.abs(u) > .9 + Math.sin(q * Math.PI) * .1) return 0;
      if (y < haut + 6) return Math.abs(u) > .96 ? 0 : (y < haut + 2 ? C.o6 : C.o3);
      const s = 215 - (u + .35) ** 2 * 150 + (u < -.45 && u > -.6 ? 50 : 0) - (q > .85 ? 50 : 0);
      return L.mur(OR, s * 1.15, s * .58, s * .3, x, y);
    });
    // les anses
    for (const sx of [-1, 1]) forme(t, cx + sx * (r + 2) - 3, haut + 8, cx + sx * (r + 2) + 3, haut + 14, (x, y) => ((x + y) & 1 || y === haut + 8 ? C.o4 : C.o2));
  }
}
function peindreFroid(t) {
  // la porte de la chambre froide
  forme(t, 716, 70, 836, 250, (x, y) => {
    if (x < 724 || x > 828 || y < 78) return L.mur(ACIER, 150, 150, 170, x, y);
    const v = 110 + ((y - 78) % 34 < 2 ? 40 : 0) + (x > 812 ? -30 : 0) + (fbm(x * .05, y * .02, 2, 1004) - .5) * 20;
    if (Math.hypot(x - 776, y - 124) < 20) return C.c1;                                // le hublot (givre dans un calque)
    return L.mur(ACIER, v, v, v * 1.1, x, y);
  });
  for (const yy of [100, 210]) forme(t, 814, yy, 840, yy + 12, (x, y) => (y < yy + 3 ? C.m6 : C.m4));   // les gonds
  forme(t, 730, 154, 744, 168, (x, y) => (x < 733 ? C.m7 : C.m5));                                    // la poignée
  texte(t, '-30', 760, 158, C.c2, 2);
  t.rect(776 - 26, 250, 52, 2, C.c3);                                                                  // le filet de froid sous la porte
}
// les ustensiles pendus au-dessus de la chambre froide (louches et casseroles : animés)
const USTENSILES = [[690, 'l'], [708, 'c'], [858, 'c'], [880, 'l'], [900, 'k'], [920, 'l']];
const JAMBONS = [[96, 30], [150, 30], [200, 30]];
const RG = rangs(SOL, 10, 20);
function peindreSol(t) {
  for (let y = SOL; y < H; y++) {
    const k = RG.R[y], jy = RG.J[y], rh = RG.RH[y];
    for (let x = 0; x < W; x++) {
      // le damier perspectif : les colonnes convergent vers le fond
      const p = (y - SOL) / (H - SOL), xs = 480 + (x - 480) / (.7 + p * .3), id = Math.floor(xs / 64), jx = ((xs % 64) + 64) % 64;
      const rouge = (id + (k >> 1)) & 1, jy2 = (k & 1) ? jy + 100 : jy;
      let v = (rouge ? 88 : 104) + (fbm(x * .03, y * .06, 3, 1005) - .5) * 16;
      if (((k & 1) && jy === rh - 1) || jx < 1.2) v *= .5; else if (!(k & 1) && jy === 0) v += 14;
      if (!rouge && jx > 3 && jx < 9 && ((k & 1) ? jy > rh - 5 : jy < 4)) v += 10;               // le reflet vernissé
      void jy2;
      v -= Math.max(0, fbm(x * .015, y * .03, 2, 1006) - .58) * 30;                 // le gras, l'usure
      v *= (y - SOL < 12 ? .6 + .4 * (y - SOL) / 12 : 1) * (1 - lisse(420, 600, y) * .25);
      t.px[y * W + x] = rouge ? L.sol(ROUGE, v * 1.4, v * .4, v * .4, x, y) : L.sol(CREME, v * 1.62, v * 1.46, v * 1.22, x, y);
    }
  }
  salir(t, 0, SOL + 6, W, H, 1013, { taches: .25, cible: C.b2, k: .25, eraflures: 0, grains: 0 });
  // la bonde au milieu du carrelage (de la vapeur en sort)
  grilleSol(t, 452, 520, 56, 14);
  // des empreintes de farine qui vont du garde-manger au fourneau
  for (let i = 0; i < 8; i++) { const x = 120 + i * 30, y = 300 - i * 4 + (i & 1) * 8; forme(t, x - 4, y - 2, x + 4, y + 3, (xx, yy) => (Math.hypot((xx - x) / 4, (yy - y) / 2.5) < 1 && fbm(xx * .5, yy, 1, 1014) > .35 ? C.q4 : 0), 0); }
  // une caisse de légumes et un sac de farine posés en bord de cuisine
  forme(t, 6, 520, 82, 576, (x, y) => (y < 530 ? 0 : (x - 6) % 19 < 3 || y > 570 ? C.b3 : C.b5));
  for (let i = 0; i < 9; i++) { const x = 16 + (i % 5) * 14, y = 522 + (i > 4 ? 6 : 0), c = [C.r4, C.g3, C.a3, C.f3, C.g4][i % 5]; forme(t, x - 6, y - 6, x + 6, y + 4, (xx, yy) => (Math.hypot(xx - x, yy - y) < 6 ? (xx < x - 1 && yy < y - 1 ? PAL.teinter(c, C.w, .3, xx, yy) : c) : 0)); }
  forme(t, 890, 500, 950, 572, (x, y) => { const u = (x - 920) / 30, top = 508 + Math.abs(u) * 8; if (y < top || Math.abs(u) > 1 - (y - 500) * .001) return 0; return y < top + 6 ? C.q3 : (u < -.4 ? C.q4 : u < .4 ? C.q3 : C.q2); });
  texte(t, 'FARINE', 902, 532, C.b3, 1); ombrePied(t, 890, 950, 573, 6, .5);
  // une flaque de bouillon renversé, des épluchures
  for (let y = 300; y < 340; y++) for (let x = 520; x < 640; x++) if (fbm(x * .05, y * .1, 3, 1007) * (1.4 - Math.hypot((x - 580) / 60, (y - 320) / 20)) > .55) t.teinte(x, y, PAL, C.o2, .5);
  for (let i = 0; i < 10; i++) { const x = 240 + hacher(i, 0, 1008) * 120, y = 280 + hacher(i, 1, 1008) * 60; t.rect(Math.round(x), Math.round(y), 3, 1, C.g3); t.pt(Math.round(x) + 3, Math.round(y) + 1, C.g2); }
}

// ---- ce qui bouge -----------------------------------------------------------------
function flammes(t, temps) {
  // les brûleurs : une couronne de flammes bleues et orangées entre la plaque et le fond de la marmite
  for (const [cx, , r] of MARMITES) {
    for (let i = -r + 2; i <= r - 2; i += 3) {
      const h = 3 + Math.abs(Math.sin(temps * 9 + i * .7 + cx)) * 5 + hacher(i, Math.floor(temps * 12), cx) * 3;
      for (let k = 0; k < h; k++) t.pt(cx + i, 181 - k, k < 2 ? C.c4 : k < h * .6 ? C.f4 : C.f3);
    }
    // deux langues qui lèchent les flancs
    for (const sx of [-1, 1]) {
      const h = 10 + Math.sin(temps * 7 + cx + sx) * 4;
      for (let k = 0; k < h; k++) t.pt(cx + sx * (r - 1 + Math.round(Math.sin(k * .5 + temps * 12) * 1.2)), 178 - k, k < h * .5 ? C.f4 : C.f2);
    }
    halo(t, cx, 176, r + 8, C.f4, .35);
  }
  // dans les grilles du foyer
  for (let x = 322; x < 640; x += 3) {
    if ((x - 300) % 120 < 20 || (x - 300) % 120 > 100) continue;
    const k = Math.sin(temps * 7 + x * .3) * .5 + .5;
    if (k > .3) t.pt(x, 248 - Math.floor(k * 4), k > .8 ? C.f5 : C.f3);
  }
}
function bouillon(t, temps) {
  for (const [cx, haut, r] of MARMITES) {
    // la surface : une ellipse de bouillon, des bulles qui crèvent
    for (let x = cx - r + 6; x <= cx + r - 6; x++) {
      const u = (x - cx) / (r - 6), dy = Math.round(Math.sqrt(1 - u * u) * 2);
      for (let y = haut + 2 - dy; y <= haut + 3 + dy; y++) t.pt(x, y, (x + y + Math.floor(temps * 6)) % 9 === 0 ? C.r6 : cx === 480 ? C.r4 : C.o4);
    }
    for (let i = 0; i < 4; i++) {
      const ph = (temps * 1.6 + hacher(i, cx, 1009)) % 1, bx = cx + Math.round((hacher(i, Math.floor(temps * 1.6 + hacher(i, cx, 1009)), cx) - .5) * (r - 12) * 2);
      const rr = Math.round(ph * 3);
      if (ph < .85) { t.rect(bx - rr, haut + 2 - rr, rr * 2 + 1, rr + 1, cx === 480 ? C.r5 : C.o5); t.pt(bx - rr + 1, haut + 2 - rr, C.w); }
      else t.pt(bx, haut - 1 - Math.round((ph - .85) * 30), C.o6);
    }
  }
}
const VAP = champ(.04, 1010);
function vapeur(t, temps) {
  for (const [cx, haut, r] of MARMITES) {
    fumee(t, PAL, VAP, [cx - r - 24, 30, cx + r + 24, haut + 2], cx * 3 + Math.sin(temps * .7) * 6, -temps * 30 + cx, .45, 1.6, C.w, 1.3,
      (x, y) => { const p = (haut - y) / (haut - 30), larg = r * (.7 + p * 1.1); return 2.2 * Math.max(0, 1 - (Math.abs(x - cx - Math.sin(p * 3 + temps) * 6) / larg) ** 2) * (1 - p * .85); });
  }
}
function ustensiles(t, temps) {
  for (const [x, type] of USTENSILES) {
    const a = Math.sin(temps * 1.6 + x * .1) * .08, y0 = 60;
    const bout = (l) => [Math.round(x + Math.sin(a) * l), Math.round(y0 + Math.cos(a) * l)];
    t.rect(x - 1, y0 - 3, 3, 3, C.m6);
    if (type === 'l') {      // une louche
      for (let l = 0; l < 44; l++) { const [px, py] = bout(l); t.pt(px, py, C.m6); }
      const [px, py] = bout(50); forme(t, px - 6, py - 5, px + 6, py + 4, (xx, yy) => (Math.hypot(xx - px, (yy - py) * 1.3) < 6 ? (xx < px ? C.m7 : C.m4) : 0));
    } else if (type === 'c') { // une casserole de cuivre
      for (let l = 0; l < 26; l++) { const [px, py] = bout(l); t.pt(px, py, C.b4); t.pt(px + 1, py, C.b3); }
      const [px, py] = bout(40); forme(t, px - 13, py - 13, px + 13, py + 13, (xx, yy) => { const d = Math.hypot(xx - px, yy - py); return d < 13 ? (d < 9 ? (xx - px + yy - py < -4 ? C.o5 : C.o3) : C.o2) : 0; });
    } else {                 // le hachoir
      for (let l = 0; l < 14; l++) { const [px, py] = bout(l); t.pt(px, py, C.b4); }
      const [px, py] = bout(26); forme(t, px - 8, py - 12, px + 8, py + 12, (xx, yy) => (xx < px - 6 ? C.m7 : C.m5));
    }
  }
}
function jambons(t, temps) {
  JAMBONS.forEach(([x, y0], i) => {
    const a = Math.sin(temps * 1.3 + i * 2.2) * .09, l = 28;
    for (let k = 0; k < l; k++) t.pt(Math.round(x + Math.sin(a) * k), y0 + k, C.q2);
    const px = Math.round(x + Math.sin(a) * (l + 12)), py = y0 + l + 12;
    forme(t, px - 9, py - 12, px + 9, py + 14, (xx, yy) => {
      const d = Math.hypot((xx - px) / 9, (yy - py) / (yy < py ? 12 : 14));
      if (d > 1) return 0;
      return d > .8 ? C.r2 : xx - px < -3 ? C.r5 : (xx + yy) % 7 === 0 ? C.q3 : C.r4;
    });
  });
  // la mouche
  const a = temps * 5, mx = Math.round(150 + Math.cos(a) * 30 + Math.sin(a * 2.3) * 8), my = Math.round(70 + Math.sin(a * 1.4) * 14);
  t.pt(mx, my, C.k); t.pt(mx + 1, my, C.k); if (Math.floor(temps * 30) & 1) { t.pt(mx, my - 1, C.m6); t.pt(mx + 1, my - 1, C.m6); }
}
const FROID = champ(.05, 1011);
function froid(t, temps) {
  fumee(t, PAL, FROID, [680, 236, 880, 320], temps * 6, -temps * 3, .45, 1.1, C.c4, 1.6,
    (x, y) => Math.max(0, 1 - Math.abs(x - 776) / (40 + (y - 236) * 1.6)) * (1 - (y - 236) / 84));
}

const BOND = champ(.07, 1015);
function bonde(t, temps) {
  fumee(t, PAL, BOND, [440, 440, 520, 524], temps * 3, temps * 24, .5, 1.3, C.q4, 1.2,
    (x, y) => { const p = (524 - y) / 84; return Math.max(0, 1 - Math.abs(x - 480 + Math.sin(p * 5 + temps) * 6) / (22 + p * 16)) * (1 - p) * 1.8; });
}
// des bulles qui crèvent dans la flaque de bouillon
function bulles(t, temps) {
  for (let i = 0; i < 4; i++) {
    const per = 1.4 + i * .3, p = ((temps + i * .5) % per) / per, x = 560 + Math.round(hacher(i, Math.floor((temps + i * .5) / per), 1016) * 40), y = 314 + (i & 1) * 8;
    if (p < .7) { const r = Math.round(p * 4); forme(t, x - r, y - r, x + r, y + r, (xx, yy) => (Math.abs(Math.hypot(xx - x, yy - y) - r) < .8 ? C.o5 : 0), 0); }
    else if (p < .8) { t.pt(x - 2, y - 1, C.o6); t.pt(x + 2, y - 2, C.o6); }
  }
}
let FOND = null, FOURS = null, LAMPES = null, GIVRE = null;
function peindreFond() {
  const t = new Toile(W, H);
  peindreMur(t);
  peindreGardeManger(t);
  peindreFourneau(t);
  peindreFroid(t);
  peindreSol(t);
  reflets(t, SOL, 70, .26);
  flaque(t, 776, 296, 80, 22, C.c4, .25);
  flaque(t, 400, 300, 80, 24, C.q4, .3); flaque(t, 560, 300, 80, 24, C.q4, .3);
  // les lampes de la hotte, éteintes
  for (const x of [400, 560]) { t.rect(x - 8, 104, 16, 4, C.m3); }
  FOND = t;
  FOURS = calque(t, c => {
    for (const px of [360, 480, 600]) {
      for (let y = 201; y < 232; y++) for (let x = px - 15; x <= px + 15; x++) {
        const d = Math.hypot(x - px, y - 216);
        if (d < 15) c.pt(x, y, d < 6 ? C.f5 : d < 11 ? C.f4 : C.f3);
      }
      halo(c, px, 216, 50, C.f3, .35);
    }
    for (let y = 252; y < 380; y++) for (let x = 280; x < 680; x++) {
      const k = Math.exp(-(((x - 480) / 200) ** 2) - (((y - 260) / 60) ** 2)) * .45;
      if (k > .05 && ((x + y) & 1)) c.teinte(x, y, PAL, C.f3, k);
    }
  });
  LAMPES = [400, 560].map(x => calque(t, c => {
    c.rect(x - 8, 104, 16, 4, C.q4); c.hl(x - 7, x + 6, 105, C.w);
    for (let y = 108; y < 182; y++) { const p = (y - 108) / 74, r = 10 + p * 40; for (let xx = Math.floor(x - r); xx <= x + r; xx++) if ((xx + y) & 1) c.teinte(xx, y, PAL, C.q4, .3 * (1 - Math.abs(xx - x) / r)); }
  }));
  GIVRE = calque(t, c => {
    for (let y = 104; y < 145; y++) for (let x = 756; x < 797; x++) {
      const d = Math.hypot(x - 776, y - 124);
      if (d < 20) c.pt(x, y, fbm(x * .3, y * .3, 2, 1012) > .55 ? C.c5 : d > 16 ? C.c3 : C.c2);
    }
    halo(c, 776, 124, 44, C.c3, .3);
  });
}
export function creer() {
  if (!FOND) peindreFond();
  const t = new Toile(W, H);
  function image(temps) {
    t.copier(FOND);
    FOURS.poser(t, .65 + .25 * Math.sin(temps * 3.3) + .1 * Math.sin(temps * 11.7));
    LAMPES.forEach((l, i) => l.poser(t, i === 1 ? gresille(temps, 6) : 1));
    GIVRE.poser(t, .8 + .2 * Math.sin(temps * .9));
    flammes(t, temps);
    bouillon(t, temps);
    vapeur(t, temps);
    ustensiles(t, temps);
    jambons(t, temps);
    froid(t, temps);
    bonde(t, temps);
    bulles(t, temps);
    return t;
  }
  return { image };
}
void FEU; void CYAN; void ombreSol; void cone; void lisse; void bayer;
