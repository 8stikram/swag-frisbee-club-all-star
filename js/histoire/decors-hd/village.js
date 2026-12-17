// ---------------------------------------------------------------------------
// LE VILLAGE DU PÔLE — chapitre 5 « Jingle Bells », salle 1.
// La grand-place du village des lutins, la nuit. Une aurore boréale ondule
// au-dessus de montagnes de glace, des chalets de bois croulant sous la
// neige, et au milieu LE grand sapin, couvert de boules et de guirlandes,
// avec une cloche d'or tout en haut au lieu d'une étoile. Tout le monde a
// éteint sa lumière en vitesse : le village a PEUR (Jingle n'est pas loin).
//
// LUMIÈRE (déclarée d'abord) :
//  - l'aurore : des voiles VERTS et VIOLETS qui ondulent, la seule grande
//    lumière ; elle teinte la neige en vert froid ;
//  - les guirlandes du sapin et des lampadaires : petites ampoules rouge,
//    or, vert, bleu, qui clignotent ;
//  - deux fenêtres de chalet encore allumées, CHAUDES (orange), qui posent
//    un rectangle de lumière sur la neige devant elles ;
//  - la cloche d'or au sommet du sapin : un halo doré qui pulse.
//
// MATIÈRES : neige poudreuse et tassée, bois de rondins verni, toits de
// bardeaux sous la neige, glace bleue des montagnes, aiguilles de sapin,
// boules de verre, laiton des lampadaires, panneau de bois peint.
//
// Plan : ciel 0-170, montagnes 90-200, chalets 110-250 (gauche 40-300,
// droite 640-930), sapin x 480 (pointe y 30, pied 250), lampadaires x 340
// et 620, panneau « USINE » à droite (sortie), sol 250-600.
// ---------------------------------------------------------------------------
import { W, H, PAL, C, NEIGE, BOIS, ROUGE, OR, SAPIN, GLACE, texte, halo, forme, cielNuit, solNeige, preparerFlocons, neigeQuiTombe, vignette, ombreSol, brancheSapin, congereAvant, fumee, yeuxCaches, Toile, fbm, hacher, lisse,
  preparerEtoiles, scintiller, etoileFilante, preparerNeigeCouches, neigeCouches, flamme, lutin } from './pole.js';

export const BORNES = [50, 262, 910, 588];
export const SORTIE = [870, 300, 960, 520];
export const OBSTACLES = [[452, 250, 508, 268]];   // le pied du sapin

const SOL = 250;
const SAP = { x: 480, haut: 34, bas: 238 };
const FENETRES = [{ x: 120, y: 172, l: 26, h: 22 }, { x: 760, y: 168, l: 26, h: 22 }];
function lumFen(x, y) {
  let k = 0;
  for (const F of FENETRES) if (y > SOL) { const dx = (x - F.x - F.l / 2) / (40 + (y - SOL) * .5), dy = (y - SOL - 50) / 60; k += Math.exp(-(dx * dx + dy * dy) * 1.5); }
  return k;
}

function peindreCiel(t) {
  cielNuit(t, SOL, 5);
  // les montagnes de glace, deux plans
  for (const [base, amp, gr, sombre] of [[150, 70, 6, 1], [190, 40, 7, 0]]) {
    for (let x = 0; x < W; x++) {
      const top = Math.round(base - Math.abs(Math.sin(x * .007 + gr)) * amp - (fbm(x * .02, gr, 3, gr) - .5) * 30);
      for (let y = top; y < SOL; y++) {
        const arete = fbm(x * .03 + y * .02, y * .01, 2, gr + 2) > .6;
        let v = (sombre ? 70 : 100) + (y === top ? 70 : 0) + (arete ? 24 : 0) - (y - top) * .15;
        t.px[y * W + x] = GLACE.tramer(v * .6, v * .8, v * 1.2, x, y, 2);
      }
    }
  }
}
// Le village d'en haut : des maisonnettes lointaines sur la pente, presque
// toutes éteintes ; quelques fenêtres encore jaunes
function peindreLointain(t) {
  for (let i = 0; i < 16; i++) {
    const x = 300 + Math.floor(hacher(i, 0, 47) * 360), y = 196 + Math.floor(hacher(i, 1, 47) * 34), l = 12 + Math.floor(hacher(i, 2, 47) * 10);
    if (Math.abs(x - 480) < 70) continue;
    t.rect(x, y, l, 10, C.n2); t.vl(x, y, y + 9, C.n1);
    for (let k = 0; k <= l / 2 + 2; k++) t.hl(x + k - 2, x + l - k + 1, y - k, k === Math.floor(l / 2 + 2) ? C.i5 : C.i4);
    if (hacher(i, 3, 47) < .3) t.rect(x + 3, y + 3, 3, 3, C.l3); else t.rect(x + 3, y + 3, 3, 3, C.n0);
  }
  // une palissade de bois tout le long du fond de la place
  for (let x = 0; x < W; x++) {
    if (x > 300 && x < 640) continue;
    t.pt(x, SOL - 14, C.b2); t.pt(x, SOL - 8, C.b2);
    if (x % 9 === 0) { t.vl(x, SOL - 20, SOL - 1, C.b3); t.pt(x, SOL - 21, C.w); t.pt(x, SOL - 20, C.i7); }
  }
}
function peindreChalet(t, x0, x1, toitY, murY, porte) {
  const cx = (x0 + x1) / 2;
  // mur en rondins
  for (let y = murY; y < SOL; y++) for (let x = x0; x <= x1; x++) {
    const r = (y - murY) % 8;
    let v = 110 + (r === 0 ? -50 : r === 1 ? 30 : r > 5 ? -20 : 0) + (fbm(x * .1, y * .3, 2, 31) - .5) * 26 - (x - x0 < 3 || x1 - x < 3 ? 30 : 0);
    t.px[y * W + x] = BOIS.tramer(v * 1.1, v * .8, v * .55, x, y, 2);
  }
  // bouts de rondins aux coins
  for (let y = murY + 2; y < SOL; y += 8) for (const bx of [x0 - 3, x1 - 2]) { t.rect(bx, y, 6, 6, C.b3); t.rect(bx + 1, y + 1, 4, 4, C.b4); t.pt(bx + 2, y + 2, C.b2); }
  // toit en pente, couvert de neige épaisse qui déborde
  const pente = (toitY - murY);
  for (let y = toitY; y <= murY + 4; y++) {
    const w = (y - toitY) / (murY + 4 - toitY) * ((x1 - x0) / 2 + 18);
    for (let x = Math.round(cx - w); x <= Math.round(cx + w); x++) {
      const bord = Math.abs(x - cx) > w - 6;
      let v = 200 + (fbm(x * .06, y * .1, 2, 32) - .5) * 30 - (bord ? 30 : 0) - (y > murY ? 40 : 0);
      t.px[y * W + x] = NEIGE.tramer(v * .86, v * .92, v * 1.04, x, y, 2);
    }
  }
  void pente;
  // stalactites sous le toit
  for (let x = x0 - 14; x <= x1 + 14; x += 5) { const L = 2 + Math.floor(hacher(x, toitY, 33) * 8); for (let k = 0; k < L; k++) t.pt(x, murY + 5 + k, k === L - 1 ? C.g4 : C.i7); }
  // la porte
  if (porte) {
    const px = cx - 12;
    forme(t, px, SOL - 40, px + 24, SOL - 1, (x, y) => { const v = 80 + ((x - px) % 6 === 0 ? -30 : 0) + (y < SOL - 36 ? 20 : 0); return BOIS.proche(v * 1.1, v * .7, v * .5); });
    t.rect(px + 18, SOL - 22, 3, 3, C.o4);
    // couronne de houx sur la porte
    for (let a = 0; a < 18; a++) { const an = a / 18 * Math.PI * 2; t.pt(Math.round(cx + Math.cos(an) * 6), Math.round(SOL - 30 + Math.sin(an) * 6), a % 4 ? C.v3 : C.r3); }
  }
  // cheminée
  t.rect(x1 - 30, toitY + 4, 12, 22, C.q3); t.hl(x1 - 31, x1 - 18, toitY + 3, C.i7); t.hl(x1 - 31, x1 - 18, toitY + 4, C.w);
}
function peindreFenetres(t) {
  // fenêtres éteintes (volets clos) et deux encore allumées
  const ETEINTES = [{ x: 200, y: 172 }, { x: 690, y: 170 }, { x: 860, y: 172 }];
  for (const F of ETEINTES) {
    t.rect(F.x - 1, F.y - 1, 28, 24, C.k);
    t.rect(F.x, F.y, 13, 22, C.b2); t.rect(F.x + 13, F.y, 13, 22, C.b2);
    for (let y = F.y + 3; y < F.y + 22; y += 4) { t.hl(F.x + 1, F.x + 11, y, C.b1); t.hl(F.x + 14, F.x + 24, y, C.b1); }
    t.hl(F.x - 2, F.x + 27, F.y - 2, C.i7);
  }
  for (const F of FENETRES) {
    t.rect(F.x - 2, F.y - 2, F.l + 4, F.h + 4, C.b1);
    for (let y = F.y; y < F.y + F.h; y++) for (let x = F.x; x < F.x + F.l; x++) {
      const v = 200 - (y - F.y) * 3 + (fbm(x * .2, y * .2, 2, 34) - .5) * 30;
      t.pt(x, y, v > 200 ? C.l4 : v > 160 ? C.l3 : C.l2);
    }
    t.vl(F.x + F.l / 2, F.y, F.y + F.h - 1, C.b1); t.hl(F.x, F.x + F.l - 1, F.y + F.h / 2, C.b1);
    // une silhouette de lutin qui regarde par la fenêtre
    t.rect(F.x + 4, F.y + F.h - 9, 6, 9, C.b0); t.rect(F.x + 5, F.y + F.h - 13, 4, 4, C.b0); t.pt(F.x + 7, F.y + F.h - 15, C.b0); t.pt(F.x + 8, F.y + F.h - 16, C.b0);
    t.hl(F.x - 3, F.x + F.l + 2, F.y - 3, C.i7); t.hl(F.x - 3, F.x + F.l + 2, F.y + F.h + 2, C.w);
    halo(t, F.x + F.l / 2, F.y + F.h / 2, 40, C.l3, .35, 1);
  }
}
function peindreSapin(t) {
  const { x: cx, haut, bas } = SAP;
  forme(t, cx - 92, haut, cx + 92, bas, (x, y) => {
    const p = (y - haut) / (bas - haut);
    // trois étages de branches, en dents de scie
    const etage = (p * 4) % 1, w = 10 + p * 80 + etage * 14 - (p > .96 ? 70 : 0);
    if (Math.abs(x - cx) > w) return 0;
    const n = fbm(x * .12, y * .12, 3, 41);
    let v = 70 + n * 60 - Math.abs(x - cx) / w * 30 + (etage < .1 ? -30 : 0) + (x < cx ? 12 : -8);
    if (n > .8 && etage > .3) return y % 3 ? C.i7 : C.w;            // neige posée
    return SAPIN.tramer(v * .4, v * 1.1, v * .6, x, y, 2);
  }, C.v0);
  // le tronc
  t.rect(cx - 8, bas - 2, 16, SOL - bas + 10, C.b2); t.vl(cx - 8, bas - 2, SOL + 8, C.b1); t.vl(cx + 7, bas - 2, SOL + 8, C.b1);
  // les boules de verre (fixes) : rouge, or, bleu glace
  for (let i = 0; i < 26; i++) {
    const p = .12 + hacher(i, 0, 42) * .84, y = Math.round(haut + p * (bas - haut)), w = 10 + p * 76;
    const x = Math.round(cx + (hacher(i, 1, 42) - .5) * 2 * w * .85);
    const c = [C.r3, C.o4, C.g3][i % 3], c2 = [C.r1, C.o2, C.g1][i % 3];
    t.rect(x - 2, y - 2, 5, 5, c2); t.rect(x - 2, y - 2, 4, 4, c); t.pt(x - 1, y - 1, C.w); t.pt(x, y - 4, C.o3);
  }
  // la guirlande dorée, en festons
  for (let r = 0; r < 4; r++) {
    const y0 = haut + 40 + r * 46;
    for (let x = -70 - r * 4; x <= 70 + r * 4; x++) { const y = y0 + Math.round(Math.sin((x + r * 20) * .07) * 6 + x * .12); if (Math.abs(x) < 16 + (y - haut) * .4) t.pt(cx + x, y, (x & 3) ? C.o3 : C.o5); }
  }
}
// Les ampoules du sapin, des lampadaires et des fils (positions fixes)
const AMPOULES = [];
for (let i = 0; i < 46; i++) {
  const p = .1 + hacher(i, 0, 43) * .86, y = Math.round(SAP.haut + p * (SAP.bas - SAP.haut)), w = 10 + p * 76;
  AMPOULES.push({ x: Math.round(SAP.x + (hacher(i, 1, 43) - .5) * 2 * w * .9), y, c: i % 4, ph: hacher(i, 2, 43) * 6.3 });
}
const LAMPES = [340, 620];
for (const lx of LAMPES) for (let i = 0; i < 9; i++) { const x = lx + (lx < 480 ? -1 : 1) * (12 + i * 14), y = 110 + Math.round(Math.sin(i / 8 * Math.PI) * 18); AMPOULES.push({ x, y, c: i % 4, ph: i }); }
function peindreLampadaires(t) {
  for (const lx of LAMPES) {
    t.rect(lx - 2, 104, 5, SOL - 104 + 12, C.m2); t.vl(lx - 2, 104, SOL + 10, C.m4); t.vl(lx + 2, 104, SOL + 10, C.m1);
    t.rect(lx - 7, SOL + 6, 15, 6, C.m2); t.hl(lx - 7, lx + 7, SOL + 6, C.m4);
    t.rect(lx - 6, 92, 13, 14, C.o2); t.rect(lx - 4, 94, 9, 10, C.l4); t.hl(lx - 8, lx + 8, 91, C.o3); t.hl(lx - 8, lx + 8, 90, C.i7);
    // ruban rouge en spirale
    for (let y = 110; y < SOL; y++) if (((y + (lx >> 2)) % 14) < 4) t.pt(lx + (((y >> 2) & 1) ? 1 : -1), y, C.r3);
    // le fil de guirlande
    for (let i = 0; i < 9 * 14; i++) { const x = lx + (lx < 480 ? -1 : 1) * (12 + i), y = 110 + Math.round(Math.sin(i / (8 * 14) * Math.PI) * 18); t.pt(x, y - 1, C.m1); }
  }
}
function peindrePanneau(t) {
  // le poteau indicateur à droite : USINE ► et POLE NORD (planches peintes)
  const px = 900;
  t.rect(px - 2, 150, 5, SOL - 150 + 30, C.b2); t.vl(px - 2, 150, SOL + 28, C.b3);
  forme(t, px - 54, 156, px + 30, 172, (x, y) => BOIS.proche(140 - (y - 156) * 3, 100, 60));
  texte(t, 'USINE', px - 44, 161, C.i7); for (let k = 0; k < 4; k++) t.vl(px + 18 + k, 160 + k, 168 - k, C.i7);
  forme(t, px - 40, 178, px + 40, 192, (x, y) => BOIS.proche(120 - (y - 178) * 3, 90, 54));
  texte(t, 'POLE NORD 0 KM', px - 34, 183, C.o4);
  for (let x = px - 54; x < px + 31; x++) t.pt(x, 155, C.w);
}
function peindreSol(t) {
  solNeige(t, SOL, 44, (x, y) => {
    // la nuit sur la neige, sauf là où tombe la lumière (fenêtres, lampadaires, sapin)
    let k = lumFen(x, y) * .25 - .5 + (y - SOL) / (H - SOL) * .2;
    for (const lx of LAMPES) k += Math.exp(-(((x - lx) / 80) ** 2 + ((y - SOL - 8) / 26) ** 2)) * .6;
    k += Math.exp(-(((x - SAP.x) / 120) ** 2 + ((y - SOL - 10) / 34) ** 2)) * .4;
    return k;
  });
  // la lumière des fenêtres posée sur la neige
  for (let y = SOL; y < H; y++) for (let x = 0; x < W; x++) { const k = lumFen(x, y); if (k > .1) t.teinte(x, y, PAL, C.l4, k * .22); }
  // un bonhomme de neige décoratif, à gauche, sans visage (pas un ennemi : il dort)
  const bx = 60, by = 300;
  ombreSol(t, bx, by + 14, 22, 6, .5);
  for (const [dy, r] of [[0, 16], [-22, 12], [-38, 8]]) forme(t, bx - r, by + dy - r, bx + r, by + dy + r, (x, y) => { const d = Math.hypot(x - bx, y - by - dy); if (d > r) return 0; return NEIGE.proche(220 - (x - bx + y - by - dy) * 2, 230, 240); }, C.i3);
  t.rect(bx - 6, by - 50, 12, 6, C.k); t.rect(bx - 9, by - 45, 18, 2, C.k);
  // le sentier piétiné, du chalet de gauche vers le panneau de l'usine
  for (let x = 0; x < W; x++) {
    const yc = 300 + Math.sin(x * .006) * 30 + x * .05, w = 26 + Math.sin(x * .02) * 6;
    for (let y = Math.floor(yc - w); y < yc + w; y++) { const d = Math.abs(y - yc) / w; if (((x + y) & 1) || d < .6) t.teinte(x, y, PAL, C.i3, .35 * (1 - d)); }
  }
  // l'étang gelé (on marche dessus) : glace bleue, des rayures de patins
  const ex = 700, ey = 470;
  for (let y = ey - 46; y < ey + 46; y++) for (let x = ex - 150; x < ex + 150; x++) {
    const d = ((x - ex) / 150) ** 2 + ((y - ey) / 46) ** 2; if (d > 1) continue;
    let v = 120 + (1 - d) * 40 + (fbm(x * .03, y * .06, 2, 48) - .5) * 30;
    if (Math.abs(fbm(x * .02, y * .05, 2, 49) - .5) < .006) v += 60;
    t.pt(x, y, d > .92 ? C.i6 : GLACE.tramer(v * .6, v * .85, v * 1.2, x, y, 2));
  }
  // le stand de vin chaud, fermé (rideau baissé), guirlande éteinte
  const sx = 190, sy = 286;
  ombreSol(t, sx + 55, sy + 50, 70, 12, .5);
  forme(t, sx, sy, sx + 110, sy + 48, (x, y) => { const v = 110 + ((x - sx) % 10 === 0 ? -40 : 0) - (y - sy) * .6; return BOIS.proche(v * 1.1, v * .72, v * .5); });
  for (let x = sx - 6; x <= sx + 116; x++) for (let y = sy - 26; y < sy - 4; y++) { const bande = Math.floor((x - sx + 6) / 12) & 1; t.pt(x, y + Math.round(Math.sin((x - sx) * .26) * 2 * (y > sy - 8)), bande ? C.r3 : C.i7); }
  for (let x = sx - 6; x <= sx + 116; x++) { t.pt(x, sy - 27, C.w); t.pt(x, sy - 28, C.i7); }
  t.rect(sx + 8, sy + 4, 94, 18, C.b1);
  for (let y = sy + 5; y < sy + 22; y += 3) t.hl(sx + 9, sx + 101, y, C.m3);
  texte(t, 'VIN CHAUD', sx + 30, sy - 19, C.r1);
  texte(t, 'FERME', sx + 41, sy + 28, C.i7);
  // des tonneaux et des sacs de cadeaux devant le chalet de droite
  for (const [bx, by] of [[600, 300], [626, 306]]) {
    ombreSol(t, bx + 10, by + 30, 16, 5, .55);
    forme(t, bx, by, bx + 20, by + 30, (x, y) => { const u = (x - bx - 10) / 10; let v = 130 - u * 50 + ((y - by) % 10 === 0 ? -50 : 0); if ((y - by) % 10 === 1) v = 60; return BOIS.proche(v * 1.1, v * .7, v * .5); });
    t.hl(bx, bx + 20, by - 1, C.w); t.hl(bx + 1, bx + 19, by - 2, C.i7);
  }
  for (const [gx, gy, c] of [[560, 318, C.r2], [578, 324, C.v2], [664, 322, C.r2]]) {
    ombreSol(t, gx + 10, gy + 22, 14, 4, .5);
    forme(t, gx, gy, gx + 20, gy + 22, (x, y) => { const d = Math.hypot((x - gx - 10) / 10, (y - gy - 13) / 10); if (d > 1 && y > gy + 4) return 0; if (y < gy + 5 && Math.abs(x - gx - 10) > 3) return 0; return y < gy + 5 ? C.o4 : (x < gx + 8 ? c : PAL.proche(80, 20, 20)); });
  }
  // traîneau renversé, à moitié enfoui
  ombreSol(t, 215, 476, 70, 9, .5);
  forme(t, 160, 440, 270, 470, (x, y) => { if (y < 448 && x > 180) return 0; return ROUGE.proche(200 - (y - 440) * 3, 40, 40); });
  for (let x = 156; x < 276; x++) t.pt(x, 472 + Math.round(Math.sin((x - 156) * .05) * 2), C.o4);
  for (let x = 156; x < 280; x++) { const h = 3 + Math.round(fbm(x * .1, 1, 2, 45) * 5); for (let k = 0; k < h; k++) t.pt(x, 476 - k, k === h - 1 ? C.w : C.i6); }
}

// Ce qui bouge : l'aurore, les ampoules, la cloche du sapin, la neige
function aurore(t, temps) {
  for (let x = 0; x < W; x += 2) {
    for (let b = 0; b < 3; b++) {
      const yc = 40 + b * 30 + Math.sin(x * .008 + temps * .4 + b * 1.7) * 22 + Math.sin(x * .021 - temps * .7 + b) * 8;
      const h = 34 + Math.sin(x * .013 + temps * .3 + b) * 14;
      const c = b === 1 ? C.a4 : C.a2, c2 = b === 1 ? C.a5 : C.a3;
      for (let y = Math.max(0, Math.floor(yc - h)); y < Math.min(SOL - 60, yc + 6); y++) {
        const q = (y - (yc - h)) / (h + 6);
        const k = .32 * Math.sin(q * Math.PI) * (.6 + .4 * Math.sin(x * .05 + temps * 2 + b));
        if (k > .03) { t.teinte(x, y, PAL, q > .8 ? c2 : c, k); t.teinte(x + 1, y, PAL, q > .8 ? c2 : c, k * .8); }
      }
    }
  }
}
const COUL_AMP = () => [C.r4, C.o5, C.v4, C.g4];
function ampoules(t, temps) {
  const cs = COUL_AMP();
  for (const A of AMPOULES) {
    const on = Math.sin(temps * 3 + A.ph) > -.2;
    t.pt(A.x, A.y, on ? cs[A.c] : C.n2); t.pt(A.x, A.y + 1, on ? C.w : C.n1);
    if (on && Math.sin(temps * 3 + A.ph) > .7) { t.teinte(A.x - 1, A.y, PAL, cs[A.c], .6); t.teinte(A.x + 1, A.y, PAL, cs[A.c], .6); t.teinte(A.x, A.y - 1, PAL, cs[A.c], .6); }
  }
  // la cloche d'or au sommet, qui pulse
  const cx = SAP.x, cy = SAP.haut - 8, k = .5 + .3 * Math.sin(temps * 2);
  halo(t, cx, cy, 34, C.o4, k * .7, 1);
  for (let y = 0; y < 14; y++) { const w = 3 + Math.round(y * .45); for (let x = -w; x <= w; x++) t.pt(cx + x, cy - 6 + y, x < -w + 2 ? C.o5 : x > w - 2 ? C.o2 : C.o4); }
  t.hl(cx - 8, cx + 8, cy + 8, C.o3); t.rect(cx - 1, cy + 9, 3, 3, C.o5); t.rect(cx - 1, cy - 9, 3, 3, C.o3);
}
const FLOCONS = preparerNeigeCouches(240, 46);
const ETOILES = preparerEtoiles(70, 150, 12);
// Les lanternes des lampadaires : une flamme qui vacille, un halo qui respire
function lampes(t, temps) {
  for (const lx of LAMPES) {
    const k = .25 + .08 * Math.sin(temps * 7 + lx) + .05 * Math.sin(temps * 17 + lx);
    halo(t, lx, 99, 34, C.l4, k, 1);
    t.rect(lx - 4, 94, 9, 10, C.l2);
    flamme(t, temps, lx, 103, 8, 2, lx);
  }
}
// Les fenêtres allumées : le feu de la cheminée fait danser la lumière ;
// un deuxième lutin passe la tête, regarde, et se recache
function fenetres(t, temps) {
  FENETRES.forEach((F, i) => {
    const fl = .5 + .5 * Math.sin(temps * 9 + i * 2) * Math.sin(temps * 3.7 + i);
    for (let y = F.y; y < F.y + F.h; y++) for (let x = F.x; x < F.x + F.l; x++) if (((x + y) & 1) && t.px[y * W + x] !== C.b1 && t.px[y * W + x] !== C.b0) t.teinte(x, y, PAL, fl > .5 ? C.l4 : C.l2, Math.abs(fl - .5) * .9);
    halo(t, F.x + F.l / 2, SOL + 14, 36, C.l3, .12 + fl * .14, 2.4);
    const u = ((temps + i * 2.3) % 5) / 5, h = u < .15 ? u / .15 : u < .45 ? 1 : u < .55 ? (.55 - u) / .1 : 0;
    if (h > 0) { const x = F.x + 17, y = F.y + F.h - 1 - Math.round(h * 10); for (let yy = y; yy < F.y + F.h; yy++) t.hl(x, x + 4, yy, C.b0); t.pt(x + 2, y - 1, C.b0); t.pt(x + 3, y - 2, C.b0); if (h > .9 && (temps * 2 % 1) > .1) { t.pt(x + 1, y + 2, C.l4); t.pt(x + 3, y + 2, C.l4); } }
  });
}
// L'étang gelé : un reflet qui glisse sur la glace, et la lanterne qui s'y mire
function etang(t, temps) {
  const ex = 700, ey = 470, pos = ((temps * 90) % 560) - 280;
  for (let y = ey - 44; y < ey + 44; y++) {
    const dy = (y - ey) / 46, w = 150 * Math.sqrt(Math.max(0, 1 - dy * dy)) - 6;
    for (let x = Math.round(ex - w); x < ex + w; x++) {
      const b = Math.abs((x - ex) + (y - ey) * 1.6 - pos);
      if (b < 10) t.teinte(x, y, PAL, C.w, .4 * (1 - b / 10));
      else if (b > 18 && b < 22) t.teinte(x, y, PAL, C.g4, .2);
    }
  }
  for (let i = 0; i < 10; i++) { const x = ex - 120 + Math.floor(hacher(i, 0, 49) * 240), y = ey - 30 + Math.floor(hacher(i, 1, 49) * 60); if (Math.sin(temps * 4 + i * 2.1) > .8) { t.pt(x, y, C.w); t.pt(x - 1, y, C.g4); t.pt(x + 1, y, C.g4); t.pt(x, y - 1, C.g4); t.pt(x, y + 1, C.g4); } }
}
// L'écharpe rouge du bonhomme de neige, qui claque au vent
function echarpe(t, temps) {
  const bx = 60, y = 286;
  for (let x = bx - 10; x <= bx + 10; x++) { t.pt(x, y, C.r3); t.pt(x, y + 1, C.r3); t.pt(x, y + 2, C.r1); }
  for (let k = 0; k < 16; k++) {
    const x = bx + 10 + k, yy = y + 1 + Math.round(Math.sin(temps * 8 - k * .5) * k * .22 + k * .15);
    t.pt(x, yy, k % 5 === 4 ? C.w : C.r3); t.pt(x, yy + 1, C.r2); t.pt(x, yy + 2, k % 5 === 4 ? C.w : C.r1);
  }
  for (let k = 0; k < 3; k++) t.pt(bx + 26 + Math.round(Math.sin(temps * 9 + k) * 1), y + 4 + k + Math.round(Math.sin(temps * 8 - 8) * 3), C.r4);
}
// Un lutin caché derrière le tronc du sapin : il se penche, regarde, se recache
let TRONC = null;
function lutinSapin(t, temps) {
  const u = temps % 6, s = u < .4 ? u / .4 : u < 2.6 ? 1 : u < 3 ? (3 - u) / .4 : 0;
  if (s <= 0) return;
  const x = 480 + Math.round(s * 9), bal = Math.round(Math.sin(temps * 3) * 1);
  lutin(t, x, 236, C.v2, C.r3, bal + 2, 1);
  if (u > 1.2 && u < 1.35) { t.pt(x + 3, 244, C.r5); t.pt(x + 5, 244, C.r5); }
  // le tronc repasse devant
  if (!TRONC) TRONC = FOND.px;
  for (let y = 232; y < 254; y++) for (let xx = 472; xx < 488; xx++) t.px[y * W + xx] = TRONC[y * W + xx];
}

// Le premier plan du bas, fixe, peint une fois dans son propre calque
let AVANT = null;
function avant(t) {
  if (!AVANT) {
    AVANT = new Toile(W, H);
    congereAvant(AVANT, -40, 220, 46, 8);
    congereAvant(AVANT, 760, 1000, 54, 9);
    brancheSapin(AVANT, -4, 8, 190, 1, .28, 3);
    brancheSapin(AVANT, -4, 70, 110, 1, .18, 4);
    brancheSapin(AVANT, W + 3, 20, 170, -1, .3, 5);
  }
  const a = AVANT.px, d = t.px;
  for (let i = 0; i < 150 * W; i++) if (a[i]) d[i] = a[i];
  for (let i = (H - 70) * W; i < a.length; i++) if (a[i]) d[i] = a[i];
}
let FOND = null;
function peindreFond() {
  const t = new Toile(W, H);
  peindreCiel(t);
  peindreLointain(t);
  peindreChalet(t, 40, 290, 96, 150, true);
  peindreChalet(t, 650, 930, 92, 146, true);
  peindreFenetres(t);
  peindreLampadaires(t);
  peindreSapin(t);
  peindreSol(t);
  peindrePanneau(t);
  // la lumière posée sur la neige : flaques chaudes sous les lampadaires,
  // lueur colorée des guirlandes au pied du sapin, ombre portée du sapin
  for (const lx of LAMPES) { halo(t, lx, SOL + 8, 100, C.l3, .4, 3); halo(t, lx, SOL + 6, 40, C.l4, .35, 3); halo(t, lx, 98, 46, C.l3, .3, 1); }
  halo(t, SAP.x, SOL + 10, 130, C.o4, .35, 3); halo(t, SAP.x - 50, SOL + 8, 60, C.r3, .3, 3); halo(t, SAP.x + 50, SOL + 8, 60, C.g3, .3, 3);
  for (let y = SOL + 2; y < SOL + 40; y++) for (let x = SAP.x - 60; x < SAP.x + 60; x++) { const d = Math.hypot((x - SAP.x - (y - SOL) * .8) / 60, (y - SOL - 14) / 22); if (d < 1 ) t.teinte(x, y, PAL, C.n1, .45 * (1 - d)); }
  vignette(t, C.n0, .5);
  FOND = t;
}
export function creer() {
  if (!FOND) peindreFond();
  const t = new Toile(W, H);
  function image(temps) {
    t.copier(FOND);
    aurore(t, temps);
    ampoules(t, temps);
    fumee(t, temps, 266, 100, 100, 9);
    fumee(t, temps, 906, 96, 100, 9);
    // des lutins qui épient : derrière les tonneaux, sous le stand, à une lucarne
    yeuxCaches(t, temps, 650, 312, 0);
    yeuxCaches(t, temps, 230, 318, 1.3);
    yeuxCaches(t, temps, 846, 206, 2.2);
    scintiller(t, temps, ETOILES);
    etoileFilante(t, temps, 4.5, 10, 90, 11);
    lampes(t, temps);
    fenetres(t, temps);
    etang(t, temps);
    echarpe(t, temps);
    lutinSapin(t, temps);
    neigeCouches(t, temps, FLOCONS, 20);
    // le premier plan : branches de sapin en haut, congères en bas
    avant(t);
    return t;
  }
  return { image };
}
