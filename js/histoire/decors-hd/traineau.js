// ---------------------------------------------------------------------------
// LE TRAÎNEAU-EXPRESS — chapitre 5 « Jingle Bells », salle 3.
// On se bat SUR le pont d'un train de traîneaux volants, lancé à pleine
// vitesse au-dessus d'une mer de nuages, sous une lune énorme. Le pont :
// des planches vernies bordées de rambardes dorées ; devant (à droite) le
// wagon suivant ; tout le décor du ciel défile vers la gauche : c'est la
// vitesse. Yuki tire le train.
//
// LUMIÈRE (déclarée d'abord) :
//  - la lune pleine, BLANC-BLEU, en haut à gauche : elle borde tout de
//    froid (le haut des rambardes, le dessus des nuages) ;
//  - les lanternes du train, ORANGE, accrochées aux rambardes : de petites
//    flaques chaudes sur le pont ;
//  - la traînée de paillettes dorées que laisse le train, en bas.
//
// MATIÈRES : nuages (cotonneux, tramés), bois verni rouge-brun du pont,
// laiton doré des rambardes, velours rouge des banquettes, fer noir des
// patins, verre des lanternes, poussière d'étoiles.
//
// Plan : ciel 0-250 (lune 150,80), nuages qui défilent 150-300 et en bas
// 520-600, pont 250-520 (planches en perspective), rambarde du fond y 236,
// rambarde de devant y 520, l'attelage vers le wagon suivant à droite.
// ---------------------------------------------------------------------------
import { W, H, PAL, C, NEIGE, BOIS, ROUGE, OR, ACIER, texte, halo, forme, cielNuit, vignette, ombreSol, Toile, fbm, hacher, lisse,
  preparerEtoiles, scintiller, etoileFilante, flamme, lutin } from './pole.js';

export const BORNES = [50, 268, 910, 560];
export const SORTIE = [870, 300, 960, 500];
export const OBSTACLES = [];

const PONT0 = 252, PONT1 = 520;
const LANTERNES = [150, 400, 650, 880];
function lumLant(x, y) { let k = 0; for (const lx of LANTERNES) k += Math.exp(-(((x - lx) / 70) ** 2 + ((y - 300) / 60) ** 2)); return k; }

function peindreCiel(t) {
  cielNuit(t, H, 71);
  // la lune
  const lx = 150, ly = 84, R = 46;
  halo(t, lx, ly, 150, C.i5, .3, 1);
  for (let y = ly - R; y <= ly + R; y++) for (let x = lx - R; x <= lx + R; x++) {
    const d = Math.hypot(x - lx, y - ly); if (d > R) continue;
    let v = 230 - (x - lx + y - ly) * .5 + (fbm(x * .08, y * .08, 3, 72) > .62 ? -40 : 0);
    if (d > R - 2) v -= 30;
    t.pt(x, y, NEIGE.tramer(v * .92, v * .96, v, x, y, 2));
  }
}
function peindrePont(t) {
  // le pont en planches, perspective légère
  for (let y = PONT0; y < PONT1; y++) {
    const p = (y - PONT0) / (PONT1 - PONT0);
    for (let x = 0; x < W; x++) {
      const pl = (y - PONT0) % Math.round(10 + p * 8);
      const jx = (x + Math.floor((y - PONT0) / 14) * 37) % 140;
      let v = 110 + p * 20 + (fbm(x * .02, y * .2, 3, 73) - .5) * 40 + (pl === 0 ? -50 : pl === 1 ? 26 : 0) + (jx === 0 ? -40 : 0);
      if ((x * 7 + y * 13) % 61 === 0) v -= 30;                     // les clous
      v += lumLant(x, y) * 22 - lisse(.25, 0, p) * 40;
      t.px[y * W + x] = BOIS.tramer(v * 1.12, v * .7, v * .5, x, y, 2);
    }
  }
  // tapis rouge au milieu du pont
  for (let y = PONT0 + 60; y < PONT0 + 150; y++) for (let x = 0; x < W; x++) {
    const bord = y < PONT0 + 64 || y > PONT0 + 145;
    let v = (bord ? 210 : 140) + (fbm(x * .05, y * .05, 2, 74) - .5) * 24 + (y - PONT0 - 60) * .3;
    // des losanges dorés brodés sur le velours
    const lx = (x % 48) - 24, ly = (y - PONT0 - 105);
    const losange = !bord && Math.abs(Math.abs(lx) + Math.abs(ly) * 1.2 - 16) < 1.4;
    t.px[y * W + x] = bord || losange ? OR.tramer(v * 1.2, v * .95, v * .45, x, y, 2) : ROUGE.tramer(v, v * .3, v * .3, x, y, 2);
  }
}
function rambarde(t, y, haut) {
  // main courante en laiton, balustres
  for (let x = 0; x < W; x++) { t.pt(x, y - haut, C.o5); t.pt(x, y - haut + 1, C.o4); t.pt(x, y - haut + 2, C.o2); }
  for (let x = 6; x < W; x += 24) { t.rect(x, y - haut + 3, 3, haut - 3, C.o3); t.vl(x, y - haut + 3, y, C.o4); t.vl(x + 2, y - haut + 3, y, C.o1); }
  t.hl(0, W - 1, y, C.o2); t.hl(0, W - 1, y + 1, C.k);
}
function peindreBagages(t) {
  // banquettes de velours rouge contre la rambarde du fond, et une pile de cadeaux
  for (const bx of [260, 560]) {
    forme(t, bx, PONT0 - 6, bx + 90, PONT0 + 22, (x, y) => { const v = 150 - (y - PONT0) * 2 + ((x - bx) % 18 === 0 ? -40 : 0); return y < PONT0 + 2 ? OR.proche(200, 160, 60) : ROUGE.proche(v, v * .25, v * .3); });
    t.rect(bx + 4, PONT0 + 22, 4, 8, C.o2); t.rect(bx + 82, PONT0 + 22, 4, 8, C.o2);
  }
  // le mât central, son fanion à cloche, ses haubans
  const mx = 480;
  t.rect(mx - 4, 120, 9, PONT0 + 30 - 120, C.b2); t.vl(mx - 4, 120, PONT0 + 30, C.b4); t.vl(mx + 4, 120, PONT0 + 30, C.b0);
  t.rect(mx - 6, 116, 13, 5, C.o4);
  t.ligne(mx, 124, 300, PONT0 - 18, C.b1); t.ligne(mx, 124, 660, PONT0 - 18, C.b1);
  ombreSol(t, mx, PONT0 + 32, 26, 6, .5, C.k);
  // des sacs de courrier ficelés, des rouleaux de corde, de la neige dans les coins
  for (const [gx, gy] of [[700, 448], [730, 456], [712, 428]]) {
    ombreSol(t, gx + 14, gy + 28, 18, 5, .5, C.k);
    forme(t, gx, gy, gx + 28, gy + 28, (x, y) => { const d = Math.hypot((x - gx - 14) / 14, (y - gy - 16) / 12); if (d > 1 && y > gy + 5) return 0; if (y <= gy + 5 && Math.abs(x - gx - 14) > 4) return 0; return y <= gy + 5 ? C.b4 : PAL.proche(190 - (x - gx) * 3, 170 - (x - gx) * 3, 130); });
  }
  texte(t, 'POSTE', 702, 468, C.r2);
  for (const [rx, ry] of [[860, 300], [140, 290]]) {
    ombreSol(t, rx, ry + 10, 22, 5, .5, C.k);
    for (let r = 4; r < 20; r += 3) for (let a = 0; a < 40; a++) { const an = a / 40 * Math.PI * 2; t.pt(Math.round(rx + Math.cos(an) * r), Math.round(ry + Math.sin(an) * r * .35), r % 2 ? C.b4 : C.b3); }
  }
  for (const [x0, x1, y0] of [[0, 120, PONT0], [820, 920, PONT0]]) for (let x = x0; x < x1; x++) {
    const h = Math.round(8 * Math.sin((x - x0) / (x1 - x0) * Math.PI) + (fbm(x * .1, 1, 2, 78) - .5) * 4);
    for (let k = 0; k < h; k++) t.pt(x, y0 + 2 + k, k === 0 ? C.w : C.i6);
  }
  const PILE = [[40, 470, 40, 30, C.r3, C.o4], [86, 480, 30, 22, C.v3, C.r3], [56, 444, 28, 26, C.o4, C.r2]];
  ombreSol(t, 80, 502, 56, 8, .5, C.k);
  for (const [x, y, l, h, c, r] of PILE) forme(t, x, y, x + l, y + h, (px, py) => (Math.abs(px - x - l / 2) < 2 || Math.abs(py - y - h / 2) < 2 ? r : py === y ? C.w : c));
}
function peindreAttelage(t) {
  // le wagon suivant, à droite : sa paroi arrière rouge avec une porte
  forme(t, 920, 180, 960, PONT1, (x, y) => { const v = 120 + (y % 20 === 0 ? -40 : 0) - (x - 920) * .5; return ROUGE.proche(v, v * .3, v * .3); });
  forme(t, 928, 230, 960, 300, () => C.b1);
  texte(t, 'WAGON 2', 926, 196, C.o4);
  // les patins de fer sous le pont
  for (let x = 0; x < W; x++) { const y = PONT1 + 18 + Math.round(Math.sin(x * .012) * 2); t.pt(x, y, C.m3); t.pt(x, y + 1, C.m1); }
  for (let x = 40; x < W; x += 130) { t.rect(x, PONT1 + 2, 6, 18, C.m2); t.vl(x, PONT1 + 2, PONT1 + 20, C.m4); }
  // la face du traîneau : bois rouge laqué à volutes d'or
  for (let y = PONT1 + 2; y < PONT1 + 16; y++) for (let x = 0; x < W; x++) t.pt(x, y, (Math.sin(x * .1) * 3 + y - PONT1 > 9 && (x % 40) < 20) ? C.o4 : y === PONT1 + 2 ? C.r4 : C.r2);
}
// Ce qui bouge : nuages qui filent, étoiles filantes, lanternes qui
// balancent, paillettes
const ETOILES = preparerEtoiles(90, 240, 14);
const NUAGES = [];
for (let i = 0; i < 22; i++) NUAGES.push({ x: hacher(i, 0, 75), y: 150 + hacher(i, 1, 75) * 110, r: 18 + hacher(i, 2, 75) * 36, v: 160 + hacher(i, 3, 75) * 220, bas: i > 15 });
// Chaque nuage est peint une fois dans son petit sprite ; on le pose à sa place
for (const N of NUAGES) {
  const r = N.r, cy = N.bas ? 560 + (N.y - 150) * .3 : N.y, x0 = Math.floor(-1.9 * r) - 1, x1 = Math.ceil(1.9 * r) + 1;
  const y0 = Math.max(0, Math.floor(cy - 1.35 * r)), y1 = Math.min(N.bas ? H : PONT0 + 4, Math.ceil(cy + .7 * r));
  const l = x1 - x0, h = Math.max(0, y1 - y0), px = new Uint32Array(l * h);
  for (let k = 0; k < 3; k++) {
    const bx = (k - 1) * r * .9, by = cy - (k === 1 ? r * .35 : 0), rr = r * (k === 1 ? 1 : .75);
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
      const d = Math.hypot(x - bx, (y - by) * 1.3) / rr;
      if (d >= 1 || y >= by + rr * .7) continue;
      const haut = (y - (by - rr)) / (rr * 1.7);
      if (d > .85 && ((x + y) & 1)) continue;
      px[(y - y0) * l + x - x0] = haut < .25 ? C.i7 : haut < .55 ? C.i5 : C.i3;
    }
  }
  N.sp = { px, l, h, x0, y0 };
}
function nuages(t, temps) {
  for (const N of NUAGES) {
    const per = W + N.r * 6, S = N.sp;
    const cx = Math.round(((N.x * per - temps * N.v * (N.bas ? 2.2 : 1)) % per + per) % per - N.r * 3);
    for (let y = 0; y < S.h; y++) {
      const o = (S.y0 + y) * W;
      for (let x = Math.max(0, -(cx + S.x0)); x < S.l; x++) { const X = cx + S.x0 + x; if (X >= W) break; const c = S.px[y * S.l + x]; if (c) t.px[o + X] = c; }
    }
  }
}
// D'autres traîneaux du convoi, loin dans le ciel, lanternes allumées
function convoi(t, temps) {
  for (let i = 0; i < 3; i++) {
    const per = W + 300, x = ((i * 380 - temps * (30 + i * 12)) % per + per) % per - 150, y = 60 + i * 34 + Math.sin(temps + i) * 4, s = .5 + i * .2;
    // l'attelage de rennes, devant (à droite), au galop
    for (let r = 0; r < 3; r++) {
      const rx = Math.round(x + 4 * 46 * s + 8 + r * 26 * s), ry = Math.round(y + Math.sin(temps * 9 + r) * 1.5), g = Math.sin(temps * 14 + r * 1.3);
      t.hl(rx, rx + Math.round(14 * s), ry, C.b2); t.hl(rx, rx + Math.round(14 * s), ry + 1, C.b1); t.hl(rx + 1, rx + Math.round(13 * s), ry + 2, C.b1);
      const tx = rx + Math.round(14 * s); t.vl(tx, ry - 4, ry, C.b2); t.hl(tx, tx + 2, ry - 4, C.b2); t.pt(tx - 1, ry - 6, C.b3); t.pt(tx + 1, ry - 6, C.b3); t.pt(tx - 2, ry - 7, C.b3); t.pt(tx + 2, ry - 7, C.b3);
      if (r === 2) t.pt(tx + 3, ry - 4, C.r4);
      for (const [lx, ph] of [[rx + 1, 0], [rx + 3, 1], [rx + Math.round(12 * s), 2], [rx + Math.round(10 * s), 3]]) t.ligne(lx, ry + 2, lx + Math.round((ph & 1 ? g : -g) * 3), ry + 5, C.b1);
      t.ligne(rx - 1, ry + 1, rx - Math.round(26 * s) + 1, ry + 1, C.o2);
    }
    for (let k = 0; k < 4; k++) {
      const wx = Math.round(x + k * 46 * s), wy = Math.round(y);
      const l = Math.round(38 * s), h = Math.round(10 * s);
      for (let yy = 0; yy < h; yy++) t.hl(wx + (yy < 3 ? 0 : 0), wx + l - Math.max(0, 3 - yy), wy + yy, yy < 2 ? C.r3 : C.r1);
      t.vl(wx + l, wy - 4, wy + h - 2, C.r2); t.pt(wx + l + 1, wy - 5, C.r3);   // la proue recourbée
      const py = wy + h + 2; t.hl(wx - 2, wx + l, py, C.o3); t.pt(wx + l + 1, py - 1, C.o3); t.pt(wx + l + 2, py - 2, C.o3);
      t.vl(wx + 4, wy + h, py, C.o2); t.vl(wx + l - 6, wy + h, py, C.o2);
      if (Math.sin(temps * 4 + k + i) > -.3) t.pt(wx + Math.round(19 * s), wy - 2, C.l4);
    }
  }
}
function lignesVitesse(t, temps) {
  for (let i = 0; i < 30; i++) {
    const y = 20 + Math.floor(hacher(i, 0, 76) * 230), L = 20 + hacher(i, 1, 76) * 60, v = 900 + hacher(i, 2, 76) * 800;
    const x = ((hacher(i, 3, 76) * (W + 200) - temps * v) % (W + 200) + W + 200) % (W + 200) - 100;
    for (let k = 0; k < L; k++) if (k & 1) t.teinte(Math.round(x + k), y, PAL, C.i6, .5 * (1 - k / L));
  }
}
function lanternes(t, temps) {
  for (const lx of LANTERNES) {
    const bal = Math.sin(temps * 6 + lx) * 3;
    halo(t, lx + bal, 222, 40, C.l3, .45, 1);
    t.vl(lx, 216, 222, C.o2);
    forme(t, lx - 5 + bal, 222, lx + 5 + bal, 236, (x, y) => (y < 224 || y > 233 ? C.o2 : C.l2));
    flamme(t, temps, Math.round(lx + bal), 233, 8, 2, lx);
    // la flaque chaude sur le pont suit le balancement
    halo(t, lx + bal * 4, 268, 60, C.l3, .3 + .06 * Math.sin(temps * 13 + lx), 2.6);
  }
}
// Le fanion du mât, qui claque au vent de la course
function fanion(t, temps) {
  const mx = 480;
  for (let x = 0; x < 60; x++) for (let y = 0; y < 26; y++) {
    const ond = Math.round(Math.sin(x * .2 - temps * 12) * (x / 60) * 4);
    if (y > 26 - x * .2 || y < x * .2) continue;
    const xx = mx - 4 - x, yy = 124 + y + ond;
    const bell = Math.hypot(x - 22, y - 13) < 6;
    t.pt(xx, yy, bell ? C.o4 : ((x + temps * 30 | 0) % 18 < 2 ? C.r2 : C.r3));
  }
}
// La rambarde de devant, au premier plan, et la neige qui gicle des patins
function devant(t, temps) {
  const y = PONT1 + 2;
  for (let x = 0; x < W; x++) { t.pt(x, y - 16, C.o5); t.pt(x, y - 15, C.o4); t.pt(x, y - 14, C.o2); }
  for (let x = 10; x < W; x += 40) { t.rect(x, y - 13, 4, 14, C.o3); t.vl(x, y - 13, y, C.o5); t.vl(x + 3, y - 13, y, C.o1); }
  for (let i = 0; i < 40; i++) {
    const q = (temps * 2 + hacher(i, 0, 79)) % 1, x = Math.round(W - 60 - q * 500 * hacher(i, 1, 79)), yy = Math.round(PONT1 + 30 - Math.sin(q * Math.PI) * 30 * hacher(i, 2, 79));
    t.pt(x, yy, q < .5 ? C.w : C.i5);
  }
}
// La poudrerie : la neige soulevée par la vitesse file au ras du pont
const POUDRE = []; for (let i = 0; i < 26; i++) POUDRE.push({ y: PONT0 + 6 + hacher(i, 0, 90) * (PONT1 - PONT0 - 20), x: hacher(i, 1, 90), v: 500 + hacher(i, 2, 90) * 500, L: 30 + hacher(i, 3, 90) * 60 });
function poudrerie(t, temps) {
  for (const P of POUDRE) {
    const x = ((P.x * (W + 200) - temps * P.v) % (W + 200) + W + 200) % (W + 200) - 100;
    for (let k = 0; k < P.L; k++) { const xx = Math.round(x + k), yy = Math.round(P.y + Math.sin((x + k) * .05) * 3); if ((k & 1) === 0) t.teinte(xx, yy, PAL, C.i7, .5 * (1 - k / P.L)); }
  }
  // des flocons qui filent à l'horizontale dans le ciel, en trois couches
  for (let i = 0; i < 90; i++) {
    const c = i % 3, v = [700, 1100, 1700][c], y = Math.floor(hacher(i, 0, 91) * H);
    if (y > PONT0 && y < PONT1 + 20 && c < 2) continue;
    const x = Math.round(((hacher(i, 1, 91) * (W + 100) - temps * v) % (W + 100) + W + 100) % (W + 100) - 50), L = 3 + c * 5;
    for (let k = 0; k < L; k++) t.teinte(x + k, y + (k >> 3), PAL, C.w, (c === 2 ? .9 : .6) * (1 - k / L));
  }
}
// Le poêle du wagon suivant : sa fumée rabattue par la vitesse ; son hublot
// allumé, où un lutin vient coller son nez
function wagon(t, temps) {
  const cx = 940, cy = 170;
  t.rect(cx - 4, cy, 9, 12, C.m2); t.rect(cx - 6, cy - 3, 13, 4, C.m3); t.hl(cx - 6, cx + 6, cy - 3, C.m5);
  for (let i = 0; i < 12; i++) {
    const q = (temps * 1.4 + i / 12) % 1, x = cx - q * 220, y = cy - 6 - Math.sqrt(q) * 26 + Math.sin(temps * 5 + i) * 2, r = 3 + q * 10;
    for (let yy = Math.floor(y - r); yy <= y + r; yy++) for (let xx = Math.floor(x - r * 1.6); xx <= x + r * 1.6; xx++) if (((xx + yy) & 1) && ((xx - x) / 1.6) ** 2 + (yy - y) ** 2 < r * r) t.teinte(xx, yy, PAL, C.i4, .45 * (1 - q));
  }
  if (Math.sin(temps * 9) > .3) { t.pt(cx + 1, cy - 6, C.l4); t.pt(cx - 2, cy - 9, C.l3); }
  const hx = 944, hy = 250, fl = .5 + .5 * Math.sin(temps * 8) * Math.sin(temps * 3);
  for (let y = -9; y <= 9; y++) for (let x = -9; x <= 9; x++) { const d = x * x + y * y; if (d < 81) t.pt(hx + x, hy + y, d > 60 ? C.o3 : fl > .5 ? C.l4 : C.l3); }
  if ((temps % 5) > 2.5) { lutin(t, hx - 4, hy - 6 + ((temps % 5) < 2.8 ? 6 : 0), C.v2, C.r3, 0, 1); for (let y = -9; y <= 9; y++) for (let x = -9; x <= 9; x++) { const d = x * x + y * y; if (d >= 81 && d < 110) t.pt(hx + x, hy + y, C.o2); } }
  halo(t, hx, hy, 30, C.l3, .3 * fl + .1, 1);
}
// La clochette du mât, qui balance et tinte
function clochette(t, temps) {
  const a = Math.sin(temps * 7) * .5, x = 480 + Math.round(Math.sin(a) * 10), y = 150 + Math.round(Math.cos(a) * 10);
  t.ligne(480, 150, x, y, C.o2);
  for (let k = 0; k < 7; k++) t.hl(x - 1 - (k >> 1), x + 1 + (k >> 1), y + k, k < 2 ? C.o5 : C.o4);
  t.pt(x + Math.round(Math.sin(-a) * 2), y + 7, C.o2);
  if (Math.abs(Math.sin(temps * 7)) > .97) halo(t, x, y + 4, 12, C.o5, .6, 1);
}
function paillettes(t, temps) {
  for (let i = 0; i < 70; i++) {
    const q = (temps * (.6 + hacher(i, 0, 77) * .6) + hacher(i, 1, 77)) % 1;
    const x = Math.round(W - q * (W + 40)), y = Math.round(PONT1 + 30 + hacher(i, 2, 77) * 50 + Math.sin(q * 9 + i) * 6);
    t.pt(x, y, q < .5 ? C.o5 : C.o3);
  }
}

let FOND = null;
function peindreFond() {
  const t = new Toile(W, H);
  peindreCiel(t);
  peindrePont(t);
  peindreAttelage(t);
  peindreBagages(t);
  // pas de vignette : sur le velours rouge elle dessinait un anneau
  FOND = t;
}
export function creer() {
  if (!FOND) peindreFond();
  const t = new Toile(W, H);
  const pont = new Toile(W, H);
  function image(temps) {
    t.copier(FOND);
    scintiller(t, temps, ETOILES);
    etoileFilante(t, temps, 3.5, 10, 120, 13);
    convoi(t, temps);
    lignesVitesse(t, temps);
    nuages(t, temps);
    // le pont repasse par-dessus les nuages du fond
    for (let y = PONT0; y < PONT1 + 20; y++) { const o = y * W; t.px.set(FOND.px.subarray(o + 0, o + W), o); }
    rambarde(t, PONT0, 18);
    lanternes(t, temps);
    fanion(t, temps);
    clochette(t, temps);
    wagon(t, temps);
    poudrerie(t, temps);
    paillettes(t, temps);
    devant(t, temps);
    void pont;
    return t;
  }
  return { image };
}
