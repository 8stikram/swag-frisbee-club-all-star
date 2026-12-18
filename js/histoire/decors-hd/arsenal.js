// ---------------------------------------------------------------------------
// L'ARSENAL — chapitre 9, salle 8 : le boss BOMB-USOPRAT (bombes en grille,
// pneu qui roule, il explose et revient). La soute à munitions.
//
// LUMIÈRE (déclarée d'abord) :
//  - deux LANTERNES de sûreté dans leurs cages de fer : jaune chaud, qui
//    vacillent (on ne plaisante pas avec le feu ici) ;
//  - les SABORDS ouverts sur l'espace : une lumière d'étoiles froide,
//    violette, qui tombe en biais sur les canons ;
//  - le GYROPHARE rouge au-dessus de la porte de la sainte-barbe, lent.
//
// MATIÈRES : bordages de bois goudronné, membrures et cerclages d'acier
// d'Umbra, bronze des canons, fonte des boulets, bois des affûts et des
// caisses de poudre (pochoirs), râteliers de mousquets, tôle du sol en
// grandes dalles rivetées : une grille régulière (celle des bombes).
//
// CE QUI BOUGE : les flammes des lanternes, les étoiles qui défilent dans les
// sabords, la mèche qui grésille sur un tonneau (elle ne brûle jamais
// jusqu'au bout…), la poussière dans les rais de lumière, le gyrophare, un
// rat qui traverse au pied du mur de temps en temps.
//
// Plan : canons x 110-230 et 730-850 (sous les sabords), poudre x 270-420,
// râteliers x 560-690, porte x 450-530. Le sol : GRILLE (voir plus bas).
// ---------------------------------------------------------------------------
import { W, H, PAL, C, UMBRA, ACIER, BOIS, OR, ROUGE, CREME, FEU, lumiere, vueEspace, flaque, salir, forme, texte, halo, gresille, ombrePied, ombreSol, lampeGyro,
  espace, etoiles, scintiller, embleme, Toile, fbm, hacher, lisse, bayer, calque, champ, fumee } from './hydre.js';

export const BORNES = [50, 262, 910, 588];
export const SORTIE = [870, 300, 960, 520];
export const OBSTACLES = [];
// La grille du sol (les dalles), pour poser les bombes : la case (i, j) va de
// x0 + i·l à x0 + (i+1)·l, et de y0 + j·h à y0 + (j+1)·h (repère des pieds).
export const GRILLE = { x0: 64, y0: 268, l: 64, h: 40, nx: 13, ny: 8 };
export const centreCase = (i, j) => [GRILLE.x0 + (i + .5) * GRILLE.l, GRILLE.y0 + (j + .5) * GRILLE.h];

const SOL = 250, SABORDS = [[170, 104], [790, 104]], LANT = [[300, 70], [660, 70]];
const L = lumiere([.34, .28, .32], [.46, .4, .44], [
  ...LANT.map(([x, y]) => ({ x, y: y + 20, rx: 160, ry: 140, c: [1.15, .78, .38], k: .8, fy: 340, frx: 200, fry: 110, kf: .55 })),
  ...SABORDS.map(([x, y]) => ({ x, y: y + 50, rx: 110, ry: 110, c: [.55, .5, 1.05], k: .6, fy: 300, frx: 140, fry: 60, kf: .45 })),
  { x: 490, y: 60, rx: 120, ry: 100, c: [1.0, .35, .35], k: .3 },
]);
const bois = (v, x, y, dur = 2.2) => L.mur(BOIS, v, v * .6, v * .36, x, y, dur);

function peindreMur(t) {
  for (let y = 0; y < SOL; y++) for (let x = 0; x < W; x++) {
    let c;
    if (y < 24) {
      const v = (x % 80 < 14 ? 80 : 40) + (y > 20 ? -20 : 0);
      c = x % 80 < 14 ? bois(v, x, y) : L.mur(UMBRA, v * .7, v * .55, v, x, y);
    } else {
      // les bordages goudronnés, et les membrures d'acier tous les 160 px
      const memb = (x + 40) % 160 < 10;
      if (memb) {
        const u = ((x + 40) % 160) / 10, v = 60 + Math.sin(u * Math.PI) * 60 + ((y % 40) === 20 ? 60 : 0);
        c = L.mur(UMBRA, v * .75, v * .6, v * 1.05, x, y);
      } else {
        const bd = Math.floor((y - 24) / 18), jy = (y - 24) % 18, off = hacher(bd, 0, 1400) * 200;
        const lg = 220, jx = (x + off) % lg;
        let v = 70 + (hacher(Math.floor((x + off) / lg), bd, 1401) - .5) * 20 + (fbm(x * .2, y * .04, 3, 1402) - .5) * 30;
        if (jy === 0) v = 22; else if (jy === 1) v += 18; else if (jy === 17) v -= 16;
        if (jx < 2) v = 30;
        if ((jx === 8 || jx === lg - 8) && jy === 9) v = 140;                              // les chevilles
        if (y > SOL - 16) v *= .7;
        c = bois(v, x, y);
      }
    }
    t.px[y * W + x] = c;
  }
}
// un sabord ouvert sur l'espace, son mantelet relevé
const VUES = SABORDS.map(([cx, cy], i) => vueEspace({ x0: cx - 38, y0: cy - 28, x1: cx + 38, y1: cy + 28, garder: (x, y) => Math.abs(x - cx) < 38 && Math.abs(y - cy) < 28,
  graine: 1420 + i, neb: i ? 'rouge' : 'rose', n: 40, vit: 4, passants: true,
  planete: i ? { x: cx + 20, y: cy + 14, r: 24, type: 'umbra', vit: 1.8, graine: 1422 } : { x: cx - 12, y: cy + 18, r: 30, type: 'gaz', anneau: true, vit: 1.4, graine: 1423 },
  lune: i ? null : { x: cx + 26, y: cy - 14, r: 6, graine: 1424 } }));
function peindreSabord(t, cx, cy) {
  VUES[cx === SABORDS[0][0] ? 0 : 1].peindre(t);
  forme(t, cx - 46, cy - 36, cx + 46, cy + 36, (x, y) => (Math.abs(x - cx) < 38 && Math.abs(y - cy) < 28 ? 0 : bois(Math.abs(x - cx) > 42 || Math.abs(y - cy) > 32 ? 150 : 90, x, y)));
  // le mantelet (le volet) relevé au-dessus
  forme(t, cx - 44, cy - 66, cx + 44, cy - 40, (x, y) => bois(110 + ((y - cy) % 6 === 0 ? -40 : 0) - (x - cx) * .3, x, y));
  for (const dx of [-30, 30]) t.ligne(cx + dx, cy - 40, cx + dx * .6, cy - 34, C.m4);
}
function peindreCanon(t, cx) {
  // l'affût de bois, ses roues, le canon de bronze pointé dans le sabord
  forme(t, cx - 50, 210, cx + 50, 236, (x, y) => bois(y < 214 ? 160 : 100 - (x - cx) * .2, x, y));
  for (const dx of [-36, 36]) forme(t, cx + dx - 14, 222, cx + dx + 14, 250, (x, y) => {
    const d = Math.hypot(x - cx - dx, y - 236); if (d > 14) return 0;
    if (d < 3) return C.m6;
    const a = Math.atan2(y - 236, x - cx - dx);
    return d > 11 ? L.mur(ACIER, 110, 110, 120, x, y) : (Math.abs(Math.sin(a * 3)) < .25 ? bois(140, x, y) : bois(70, x, y));
  });
  forme(t, cx - 44, 162, cx + 30, 212, (x, y) => {
    const u = (x - cx + 44) / 74, r = 15 - u * 4 + (u < .08 ? 2 : 0) + (u > .94 ? 2 : 0), yc = 192 - u * 12;
    const d = (y - yc) / r; if (Math.abs(d) > 1) return 0;
    const bague = [.1, .45, .85].some(b => Math.abs(u - b) < .03);
    const v = 170 - d * 80 - Math.abs(d) ** 4 * 60 + (bague ? 60 : 0);
    return L.mur(OR, v * 1.0, v * .72, v * .4, x, y);
  });
  forme(t, cx + 27, 168, cx + 33, 192, (x, y) => (Math.hypot((x - cx - 30) / 3, (y - 180) / 10) < 1 ? C.k : 0), C.o3);
  forme(t, cx - 54, 184, cx - 44, 196, (x, y) => (Math.hypot(x - cx + 49, y - 190) < 5 ? (x < cx - 49 ? C.o5 : C.o3) : 0));
  ombrePied(t, cx - 52, cx + 52, 251);
}
function peindreBoulets(t, cx, by) {
  const r = 7;
  for (let rang = 0; rang < 4; rang++) for (let i = 0; i < 4 - rang; i++) {
    const x = cx + (i - (3 - rang) / 2) * (r * 2), y = by - r - rang * (r * 1.7);
    forme(t, x - r, y - r, x + r, y + r, (xx, yy) => {
      const d = Math.hypot(xx - x, yy - y); if (d > r) return 0;
      const l = -((xx - x) + (yy - y)) / r;
      return L.mur(ACIER, 70 + l * 40 + (d < 2.5 && l > .3 ? 80 : 0), 66 + l * 40, 80 + l * 40, xx, yy);
    }, C.u0);
  }
  ombrePied(t, cx - 30, cx + 30, by + 1, 6);
}
function peindrePoudre(t) {
  const caisse = (x0, y0, x1, y1, txt) => {
    forme(t, x0, y0, x1, y1, (x, y) => {
      const bx = x - x0, by = y - y0, l = x1 - x0, h = y1 - y0;
      const bord = bx < 3 || bx > l - 3 || by < 3 || by > h - 3;
      let v = 120 + (fbm(x * .3, y * .05, 2, 1404) - .5) * 30 + (by % 10 === 0 ? -40 : 0) + (bord ? 20 : 0);
      return bois(v * (.95 - bx / l * .25), x, y);
    });
    if (txt) { texte(t, txt, x0 + 6, y0 + 8, C.r3, 1); embleme(t, (x0 + x1) / 2, y1 - 14, 1, C.b1); }
  };
  caisse(270, 196, 340, 250, 'POUDRE'); caisse(344, 204, 414, 250, 'POUDRE'); caisse(296, 150, 380, 194, 'FRAGILE');
  // un tonneau de poudre (la mèche est animée)
  forme(t, 420, 206, 452, 250, (x, y) => {
    const u = (x - 436) / 16, cercle = [212, 244, 228].some(c => Math.abs(y - c) < 2);
    return cercle ? L.mur(ACIER, 110 - u * 40, 110, 120, x, y) : bois(110 - u * 60 + (Math.floor((u + 1) * 5) & 1 ? 10 : -10), x, y);
  });
  ombrePied(t, 270, 452, 251);
}
function peindreRateliers(t) {
  forme(t, 556, 96, 694, 104, (x, y) => bois(y < 98 ? 170 : 100, x, y));
  forme(t, 556, 196, 694, 204, (x, y) => bois(y < 198 ? 170 : 100, x, y));
  for (let i = 0; i < 7; i++) {
    const x = 566 + i * 19, tromblon = i % 3 === 1;
    forme(t, x - 2, 104, x + 2, 196, (xx) => (xx === x - 2 ? C.m6 : C.m3));                  // le canon
    forme(t, x - 4, 160, x + 4, 210, (xx, y) => bois(xx < x ? 150 : 90, xx, y));             // la crosse
    if (tromblon) forme(t, x - 5, 98, x + 5, 108, (xx) => (xx < x - 2 ? C.o5 : C.o3));
  }
  texte(t, 'MOUSQUETS', 590, 86, C.b5, 1);
}
function peindrePorte(t) {
  forme(t, 450, 110, 530, 250, (x, y) => {
    if (x < 456 || x > 524 || y < 116) return L.mur(UMBRA, 90, 70, 120, x, y);
    let v = 80 + ((x - 456) % 17 < 2 ? -40 : 0) + (fbm(x * .2, y * .05, 2, 1405) - .5) * 20;
    if (y > 140 && y < 148) v = 140;
    if (y > 216 && y < 224) v = 140;
    return bois(v, x, y);
  });
  texte(t, 'SAINTE-BARBE', 452, 96, C.r4, 1);
  // le panneau DÉFENSE DE FUMER (une bombe barrée)
  forme(t, 466, 158, 514, 202, (x, y) => (Math.hypot(x - 490, y - 180) < 22 ? (Math.hypot(x - 490, y - 180) > 18 ? C.r4 : C.q4) : 0));
  forme(t, 482, 174, 496, 190, (x, y) => (Math.hypot(x - 489, y - 182) < 7 ? C.k : 0));
  t.ligne(493, 174, 498, 168, C.b4); t.ligne(474, 166, 506, 196, C.r4); t.ligne(475, 166, 507, 196, C.r4);
}
function peindreSol(t) {
  const G = GRILLE;
  for (let y = SOL; y < H; y++) for (let x = 0; x < W; x++) {
    // les dalles de la grille : joints francs, rivets aux coins, un léger relief
    const gx = ((x - G.x0) % G.l + G.l) % G.l, gy = ((y - G.y0) % G.h + G.h) % G.h;
    const dedans = x >= G.x0 && x < G.x0 + G.l * G.nx && y >= G.y0;
    let v = 84 + (hacher(Math.floor((x - G.x0) / G.l), Math.floor((y - G.y0) / G.h), 1406) - .5) * 10 + (fbm(x * .03, y * .05, 2, 1407) - .5) * 8;
    if (y < G.y0) v = 40 + (y - SOL) * .8;
    if (dedans) {
      if (gx === 0 || gy === 0) v = 26; else if (gx === 1 || gy === 1) v += 16; else if (gx === G.l - 1 || gy === G.h - 1) v -= 10;
      if ((gx === 4 || gx === G.l - 5) && (gy === 4 || gy === G.h - 5)) v += 34;
      // des larmes de tôle très douces
      if (((x >> 3) + (y >> 2)) & 1 && (x & 7) < 3 && (y & 3) === 1) v += 5;
    }
    const o = L.lire(true, x, y), l = (o.r + o.g + o.b) / 3;
    let c = ACIER.tramer(v * l, v * l * .95, v * l * 1.05, x, y, 1.6);
    t.px[y * W + x] = c;
  }
  // les traces de brûlé des bombes, la poudre, les cordages, les seaux, les boulets égarés
  for (const [bx, by, r] of [[330, 420, 40], [640, 360, 32], [520, 520, 36], [180, 330, 26]]) for (let y = by - r; y < by + r; y++) for (let x = bx - r * 2; x < bx + r * 2; x++) {
    const d = Math.hypot((x - bx) / (r * 2), (y - by) / r) + (fbm(x * .1, y * .1, 2, 1425) - .5) * .5;
    if (d < 1) t.teinte(x, y, PAL, C.k, (1 - d) * .55);
    if (d > .9 && d < 1 && hacher(x, y, 1426) < .03) t.pt(x, y, C.f2);
  }
  salir(t, 0, SOL + 6, W, H, 1427, { taches: .3, cible: C.m1, k: .3, eraflures: 50, grains: 300, clair: C.m6, fonce: C.k });
  for (const [cx, cy] of [[40, 560], [930, 470]]) for (let r = 4; r < 26; r += 4) for (let a = 0; a < 6.28; a += .04) {
    const x = Math.round(cx + Math.cos(a) * r * 1.4), y = Math.round(cy + Math.sin(a) * r * .55);
    t.pt(x, y, ((a * 8) | 0) & 1 ? C.q2 : C.q1); t.pt(x, y + 1, C.b1);
  }
  for (const [sx, sy] of [[880, 560], [906, 576]]) forme(t, sx - 12, sy - 22, sx + 12, sy, (x, y) => { const u = (x - sx) / (12 - (sy - y) * .08); if (Math.abs(u) > 1) return 0; if (y < sy - 19) return C.c2; return [sy - 16, sy - 5].some(c => Math.abs(y - c) < 1.5) ? C.m5 : bois(130 - u * 50, x, y); });
  for (const [bx, by] of [[110, 290], [760, 300], [60, 470]]) forme(t, bx - 7, by - 7, bx + 7, by + 7, (x, y) => { const d = Math.hypot(x - bx, y - by); if (d > 7) return 0; const l = -((x - bx) + (y - by)) / 7; return l > .6 && d < 4 ? C.m6 : l > 0 ? C.m3 : C.m1; });
  for (const [lx] of LANT) flaque(t, lx, 300, 130, 40, C.f4, .35);
  for (const [sx] of SABORDS) flaque(t, sx + (sx < 480 ? 60 : -60), 330, 90, 36, C.u8, .3);
  // les traînées de poudre noire, le long du mur
  for (let x = 260; x < 470; x++) for (let y = SOL + 2; y < SOL + 16; y++) if (fbm(x * .1, y * .3, 2, 1408) > .55) t.teinte(x, y, PAL, C.k, .5);
}

// ---- ce qui bouge -----------------------------------------------------------------
const ETS = SABORDS.map(([cx, cy], i) => etoiles(26, cx - 38, cy - 28, cx + 38, cy + 28, 1409 + i));
void ETS;
function sabords(t, temps) {
  SABORDS.forEach(([cx, cy], i) => scintiller(t, ETS[i], temps, (x, y) => Math.abs(x - cx) < 38 && Math.abs(y - cy) < 28, 4, cx - 38, cx + 38));
}
function lanternes(t, temps) {
  LANT.forEach(([x, y], i) => {
    const a = Math.sin(temps * .9 + i * 2) * .04, lx = Math.round(x + a * 50);
    t.vl(x, 24, y - 14, C.m3);
    forme(t, lx - 10, y - 14, lx + 10, y + 16, (xx, yy) => {
      if (yy < y - 10 || yy > y + 12) return C.m3;
      if ((xx - lx + 10) % 5 === 0 || (yy - y) % 8 === 0) return C.m2;                       // la cage de fer
      const fl = Math.hypot((xx - lx) / 4, (yy - y - 3) / (6 + Math.sin(temps * 10 + i) * 1.5));
      return fl < .5 ? C.f6 : fl < 1 ? C.f4 : C.o2;
    });
    halo(t, lx, y + 1, 28, C.f4, .28 + .06 * Math.sin(temps * 13 + i * 5));
  });
}
function meche(t, temps) {
  // la mèche qui sort du tonneau : l'étincelle avance, puis recule (« ouf »)
  const p = (Math.sin(temps * .35) * .5 + .5) * .8;
  const pts = []; for (let k = 0; k <= 20; k++) pts.push([436 + k * .6 + Math.sin(k * .5) * 3, 206 - k * 1.2]);
  pts.forEach(([x, y], k) => { if (k / 20 > p) t.pt(Math.round(x), Math.round(y), C.q2); });
  const [ex, ey] = pts[Math.round(p * 20)];
  for (let i = 0; i < 5; i++) { const a = hacher(i, Math.floor(temps * 20), 1410) * 6.28, r = hacher(i, Math.floor(temps * 20), 1411) * 4; t.pt(Math.round(ex + Math.cos(a) * r), Math.round(ey + Math.sin(a) * r - 1), i < 2 ? C.f6 : C.f4); }
  halo(t, ex, ey, 10, C.f5, .5);
}
const POUSS = champ(.05, 1412);
function rais(t, temps) {
  // la poussière dans la lumière des sabords : deux rais en biais vers le sol
  SABORDS.forEach(([cx, cy], i) => {
    for (let k = 0; k < 14; k++) {
      const p = (temps * .07 + hacher(k, i, 1413)) % 1, y = Math.round(cy + 30 + p * 120), x = Math.round(cx - 30 + hacher(k, i + 3, 1413) * 60 + (y - cy) * (i ? -.4 : .4) + Math.sin(temps + k) * 3);
      if ((Math.floor(temps * 2) + k) % 3) t.pt(x, y, C.u7);
    }
  });
}
function rat(t, temps) {
  const per = 11, p = (temps % per) / 2.2; if (p >= 1) return;
  const x = Math.round(40 + p * 880), y = 246, pas = Math.floor(temps * 16) & 1;
  forme(t, x - 6, y - 4, x + 6, y + 1, (xx, yy) => (Math.hypot((xx - x) / 6, (yy - y + 1.5) / 2.8) < 1 ? (yy < y - 2 ? C.m5 : C.m3) : 0), C.k);
  t.pt(x + 6, y - 3, C.q3); t.pt(x + 4, y - 3, C.k); t.rect(x + 2, y - 6, 2, 2, C.e3);
  for (let k = 1; k < 8; k++) t.pt(x - 6 - k, y - 1 + Math.round(Math.sin(k * .8 + temps * 10)), C.e2);
  t.pt(x - 3 + pas, y + 1, C.k); t.pt(x + 3 - pas, y + 1, C.k);
}

// le canon de gauche vient de tirer : une fumée lente sort de sa gueule
const FUMC = champ(.06, 1428);
function fumeeCanon(t, temps) {
  const [cx] = SABORDS[0], mx = cx + 30, my = 176;
  fumee(t, PAL, FUMC, [mx - 30, 70, mx + 50, my + 6], -temps * 6, temps * 18, .48, 1.2, C.q3, 1.3,
    (x, y) => { const p = (my + 6 - y) / 112; return Math.max(0, 1 - Math.abs(x - mx - p * 14 - Math.sin(p * 4 + temps) * 4) / (4 + p * 22)) * (1 - p) * 1.6; });
}
let FOND = null, RAIS = null;
function peindreFond() {
  const t = new Toile(W, H);
  peindreMur(t);
  for (const [cx, cy] of SABORDS) peindreSabord(t, cx, cy);
  for (const [cx] of SABORDS) peindreCanon(t, cx);
  peindreBoulets(t, 86, 250); peindreBoulets(t, 896, 250);
  peindrePoudre(t);
  peindreRateliers(t);
  peindrePorte(t);
  peindreSol(t);
  FOND = t;
  // les rais de lumière des sabords (ils respirent avec les nébuleuses qui passent)
  RAIS = calque(t, c => SABORDS.forEach(([cx, cy], i) => {
    for (let y = cy + 28; y < SOL + 90; y++) {
      const p = (y - cy - 28) / (SOL + 62 - cy), dx = (y - cy) * (i ? -.4 : .4), r = 36 + p * 30;
      for (let x = Math.floor(cx + dx - r); x <= cx + dx + r; x++) if ((x + y) & 1) c.teinte(x, y, PAL, C.u8, .4 * (1 - Math.abs(x - cx - dx) / r) * (1 - p * .6));
    }
  }));
}
export function creer() {
  if (!FOND) peindreFond();
  const t = new Toile(W, H);
  function image(temps) {
    t.copier(FOND);
    RAIS.poser(t, .7 + .3 * Math.sin(temps * .6));
    VUES.forEach(v => v.image(t, temps));
    rais(t, temps);
    lanternes(t, temps);
    meche(t, temps);
    lampeGyro(t, 490, 36, temps, .35, true);
    rat(t, temps);
    fumeeCanon(t, temps);
    return t;
  }
  return { image };
}
void CREME; void FEU; void ROUGE; void gresille; void ombreSol; void lisse; void POUSS;
