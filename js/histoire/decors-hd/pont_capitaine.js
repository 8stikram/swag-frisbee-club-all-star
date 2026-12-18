// ---------------------------------------------------------------------------
// LE PONT DU CAPITAINE — chapitre 9, salle 12 : le boss DARK GANONDARA
// NOIRE. Finale : Triforce Tengai, puis l'ultime : il fait couler la station
// (trou noir, astéroïdes).
//
// LUMIÈRE (déclarée d'abord) :
//  - la grande BAIE VITRÉE sur l'espace : une lumière d'étoiles violette qui
//    se reflète dans le sol d'obsidienne poli ;
//  - deux BRASEROS d'or où brûle un feu violet d'Umbra, de part et d'autre du
//    trône ;
//  - les voyants de la grande CONSOLE sous la baie ;
//  - phase « trou » : le TROU NOIR au centre de la baie, son disque
//    d'accrétion orangé qui tourne, une lueur qui pulse, tout PENCHE ;
//  - phase « naufrage » : en plus, l'ALARME rouge, la baie qui se fend, les
//    astéroïdes, les étincelles.
//
// MATIÈRES : obsidienne polie incrustée d'or, acier noir violacé, or des
// meneaux, des braseros et du gouvernail, bois sombre de la barre, velours
// rouge sombre du trône, verre de la baie.
//
// CE QUI BOUGE : les étoiles, les yeux des trois têtes de la station en bas
// de la baie, la barre qui tourne doucement, les flammes violettes, les
// voyants, la nébuleuse ; puis le trou noir, l'aspiration des étoiles, la
// bascule ; puis les fêlures, les astéroïdes, l'alarme, la pluie
// d'étincelles, les têtes qui se détachent.
//
// Plan : baie x 90-870 (y 26-200), console sous la baie, barre x 240,
// trône x 720, braseros x 636 et 804. Le centre du sol reste libre.
// ---------------------------------------------------------------------------
import { W, H, PAL, C, UMBRA, ACIER, BOIS, OR, ROUGE, ESPACE, VIOLET, lumiere, rangs, reflets, vueEspace, flaque, salir, forme, texte, halo, gresille, ombrePied, ombreSol,
  espace, etoiles, scintiller, embleme, gyrophare, lampeGyro, Toile, fbm, hacher, lisse, bayer, calque, champ, fumee } from './hydre.js';

export const BORNES = [50, 262, 910, 588];
export const SORTIE = null;
export const OBSTACLES = [];
// Ce que le script règle : 'normal', 'trou' (trou noir au centre de la baie,
// tout penche), 'naufrage' (la station se disloque : débris, alarme)
export const ETAT = { phase: 'normal' };

const SOL = 250, BAIE = { x0: 90, x1: 870, y0: 26, y1: 200 }, TROU = [480, 112], BARRE = [240, 168], TRONE = 720, BRAS = [636, 804];
const L = lumiere([.34, .3, .44], [.4, .34, .5], [
  { x: 480, y: 110, rx: 420, ry: 150, c: [.6, .5, 1.05], k: .55, fy: 330, frx: 420, fry: 120, kf: .45 },
  ...BRAS.map(x => ({ x, y: 190, rx: 90, ry: 90, c: [.9, .45, 1.2], k: .7, fy: 290, frx: 110, fry: 50, kf: .6 })),
]);
const dansBaie = (x, y) => {
  if (x < BAIE.x0 || x >= BAIE.x1 || y < BAIE.y0 || y >= BAIE.y1) return false;
  const r = 40, cx = x < BAIE.x0 + r ? BAIE.x0 + r : x > BAIE.x1 - r ? BAIE.x1 - r : x;
  return y > BAIE.y0 + r || Math.hypot(x - cx, y - BAIE.y0 - r) < r;
};
const MENEAUX = [246, 402, 558, 714];
const verreCalc = (x, y) => dansBaie(x, y) && !MENEAUX.some(m => Math.abs(x - m) < 4);
// le masque du verre, calculé une fois (les boucles par image le lisent)
const VM = new Uint8Array(W * BAIE.y1);
for (let y = 0; y < BAIE.y1; y++) for (let x = 0; x < W; x++) VM[y * W + x] = verreCalc(x, y) ? 1 : 0;
const verre = (x, y) => x >= 0 && x < W && y >= 0 && y < BAIE.y1 && VM[y * W + (x | 0)] === 1;
const VUE = vueEspace({ x0: BAIE.x0, y0: BAIE.y0, x1: BAIE.x1, y1: BAIE.y1, garder: verre, graine: 1820, neb: 'rouge', n: 180, vit: 2,
  planete: { x: 190, y: 92, r: 52, type: 'umbra', vit: 1.2, graine: 1821 }, lune: { x: 790, y: 70, r: 16, graine: 1822 }, passants: true });
const TETES = [[300, 196, -1], [480, 188, 1], [660, 196, 1]];

function peindreMur(t) {
  for (let y = 0; y < SOL; y++) for (let x = 0; x < W; x++) {
    let v = 46 + (fbm(x * .03, y * .03, 3, 1800) - .5) * 12;
    const jx = x % 90, jy = y % 60;
    if (jx === 0 || jy === 0) v = 20; else if (jx === 1 || jy === 1) v += 16;
    if (y < 12) v = y === 11 ? 120 : 30;
    t.px[y * W + x] = L.mur(UMBRA, v * .8, v * .62, v * 1.1, x, y);
  }
}
function peindreBaie(t) {
  VUE.peindre(t);
  // les trois têtes de la station, en contrebas : silhouettes
  for (const [hx, hy, s] of TETES) for (let y = hy - 30; y < BAIE.y1; y++) for (let x = hx - 70; x < hx + 70; x++) {
    if (!verre(x, y)) continue;
    const cou = Math.abs(x - hx + (y - hy) * .4 * s) < 16 && y > hy;
    const ux = (x - hx) * s, tete = ux > -30 && ux < 50 && Math.abs(y - hy) < 16 * (ux > 0 ? 1 - ux / 54 : 1);
    if (cou || tete) t.px[y * W + x] = (x + y) % 5 === 0 ? C.u3 : y < hy - 12 ? C.p2 : C.u2;
  }
  // l'encadrement : meneaux d'or, cadre noir épais
  for (let y = BAIE.y0 - 8; y < BAIE.y1 + 4; y++) for (let x = BAIE.x0 - 8; x < BAIE.x1 + 8; x++) {
    if (verre(x, y)) continue;
    const pres = dansBaie(x, y) || [[4, 0], [-4, 0], [0, 4], [0, -4], [8, 0], [-8, 0], [0, 8], [0, -8]].some(([a, b]) => dansBaie(x + a, y + b));
    if (!pres) continue;
    const m = MENEAUX.find(mm => Math.abs(x - mm) < 4);
    if (m !== undefined && dansBaie(x, y)) { t.px[y * W + x] = L.mur(OR, x < m ? 240 : 120, x < m ? 180 : 80, 60, x, y); continue; }
    t.px[y * W + x] = dansBaie(x, y) ? C.k : L.mur(OR, 170, 120, 50, x, y);
  }
  // le reflet du verre : deux traits en biais
  for (let k = 0; k < 120; k++) for (const [ox, w] of [[160, 3], [190, 1], [620, 2]]) { const x = ox + k, y = BAIE.y0 + 30 + k; if (verre(x, y)) for (let j = 0; j < w; j++) t.teinte(x + j, y, PAL, C.u8, .3); }
}
function peindreConsole(t) {
  forme(t, BAIE.x0 - 10, 200, BAIE.x1 + 10, 246, (x, y) => {
    if (y < 204) return L.mur(OR, 220, 160, 60, x, y);
    if (y < 214) return L.mur(ACIER, 90, 84, 110, x, y);
    return L.mur(UMBRA, 50 - (y - 214) * .5, 40, 70, x, y);
  });
  for (let x = BAIE.x0 + 10; x < BAIE.x1 - 10; x += 60) {
    if (Math.abs(x - TRONE) < 60 || Math.abs(x - BARRE[0]) < 50) continue;
    forme(t, x, 216, x + 40, 234, (xx, y) => (y < 218 ? C.m5 : C.u1));
  }
  ombrePied(t, BAIE.x0 - 10, BAIE.x1 + 10, 247, 8);
}
function peindreTrone(t) {
  const cx = TRONE;
  // les marches
  forme(t, cx - 80, 226, cx + 80, 250, (x, y) => L.mur(UMBRA, y % 8 < 2 ? 110 : 60, y % 8 < 2 ? 90 : 46, y % 8 < 2 ? 150 : 90, x, y));
  // le dossier haut : trois têtes de l'Hydre forgées en couronne
  forme(t, cx - 40, 92, cx + 40, 226, (x, y) => {
    const u = (x - cx) / 40;
    if (y < 130) {
      const tete = [-.7, 0, .7].some(c => Math.abs(u - c) < .18 && y > 100 - (c === 0 ? 8 : 0)) || (y > 118 && Math.abs(u) < .9);
      if (!tete) return 0;
      return L.mur(OR, 200 - u * 80, 140 - u * 60, 50, x, y);
    }
    if (Math.abs(u) > .85) return L.mur(OR, 200 - u * 60, 140, 50, x, y);
    if (y > 186 && y < 196) return L.mur(OR, 220, 160, 60, x, y);
    return L.mur(ROUGE, 110 - u * 40 + ((x + y) % 9 === 0 ? -20 : 0), 30, 34, x, y);       // le velours
  });
  for (const c of [-.7, 0, .7]) { const x = Math.round(cx + c * 40); t.rect(x - 2, c === 0 ? 96 : 104, 2, 2, C.r6); }   // les yeux de rubis
  forme(t, cx - 50, 190, cx - 38, 222, (x) => L.mur(OR, x < cx - 46 ? 230 : 140, 120, 50, x, 200));
  forme(t, cx + 38, 190, cx + 50, 222, (x) => L.mur(OR, x < cx + 42 ? 230 : 140, 120, 50, x, 200));
  embleme(t, cx, 156, 1, C.o4, C.r1);
  ombrePied(t, cx - 80, cx + 80, 251);
}
function peindreBarre(t) {
  const [cx, cy] = BARRE;
  forme(t, cx - 14, cy + 6, cx + 14, 244, (x) => L.mur(BOIS, x < cx - 6 ? 170 : 90, 70, 40, x, 220));
  forme(t, cx - 34, 238, cx + 34, 250, (x, y) => L.mur(OR, y < 241 ? 230 : 120, 150, 50, x, y));
  ombrePied(t, cx - 34, cx + 34, 251);
}
function peindreBraseros(t) {
  for (const x of BRAS) {
    forme(t, x - 4, 200, x + 4, 246, (xx) => L.mur(OR, xx < x ? 230 : 110, 130, 50, xx, 220));
    forme(t, x - 16, 186, x + 16, 200, (xx, y) => (Math.abs(xx - x) < 16 - (200 - y) * .1 ? L.mur(OR, 240 - (xx - x) * 4, 160, 60, xx, y) : 0));
    forme(t, x - 14, 244, x + 14, 250, () => C.o2);
  }
}
const RG = rangs(SOL, 12, 22);
function peindreSol(t) {
  for (let y = SOL; y < H; y++) {
    const k = RG.R[y], jy = RG.J[y], rh = RG.RH[y];
    for (let x = 0; x < W; x++) {
      const p = (y - SOL) / (H - SOL), xs = 480 + (x - 480) / (.6 + p * .4), jx = ((xs % 120) + 120) % 120;
      let v = 34 + (fbm(xs * .02, y * .05, 3, 1802) - .5) * 8;
      const veine = Math.abs(Math.sin(xs * .02 + fbm(xs * .01, y * .03, 3, 1803) * 6)) < .03;
      if (veine) v += 14;
      let c;
      if ((jx < 1.4 || (k % 3 === 2 && jy === rh - 1))) c = L.sol(OR, 150, 100, 40, x, y);    // les filets d'or
      else c = L.sol(UMBRA, v * .8, v * .66, v * 1.1, x, y, 1.6);
      t.px[y * W + x] = c;
    }
  }
}

// ---- ce qui bouge -----------------------------------------------------------------
const ETS = etoiles(160, BAIE.x0, BAIE.y0, BAIE.x1, BAIE.y1, 1804);
void ETS;
function barre(t, temps, vit) {
  const [cx, cy] = BARRE, a = temps * vit, R = 40;
  for (let k = 0; k < 8; k++) {
    const ang = a + k * Math.PI / 4;
    for (let r = 6; r < R + 10; r++) { const x = Math.round(cx + Math.cos(ang) * r), y = Math.round(cy + Math.sin(ang) * r); t.pt(x, y, r > R + 2 ? C.b5 : C.b3); if (r < R) t.pt(x + 1, y, C.b2); }
    const x = Math.round(cx + Math.cos(ang) * (R + 10)), y = Math.round(cy + Math.sin(ang) * (R + 10)); t.rect(x - 2, y - 2, 4, 4, C.o4);
  }
  for (let ang = 0; ang < Math.PI * 2; ang += .02) for (const r of [R - 2, R - 1, R, R + 1]) { const x = Math.round(cx + Math.cos(ang) * r), y = Math.round(cy + Math.sin(ang) * r); t.pt(x, y, r === R - 2 ? C.b5 : r === R + 1 ? C.b1 : C.b4); }
  forme(t, cx - 7, cy - 7, cx + 7, cy + 7, (x, y) => (Math.hypot(x - cx, y - cy) < 7 ? (x - cx + y - cy < -3 ? C.o6 : C.o4) : 0));
}
function flammes(t, temps, coul) {
  for (const x0 of BRAS) {
    for (let i = -12; i <= 12; i += 2) {
      const h = 10 + Math.abs(Math.sin(temps * 8 + i * .6 + x0)) * 14 * (1 - Math.abs(i) / 16) + hacher(i, Math.floor(temps * 12), x0) * 5;
      for (let k = 0; k < h; k++) t.pt(x0 + i + Math.round(Math.sin(temps * 11 + k * .4 + i) * k * .1), 186 - k, k < h * .3 ? coul[2] : k < h * .7 ? coul[1] : coul[0]);
    }
    halo(t, x0, 176, 30, coul[1], .35);
  }
}
function tetes(t, temps, naufrage) {
  TETES.forEach(([hx, hy, s], i) => {
    const e = .5 + .5 * Math.sin(temps * 1.4 + i * 2);
    const dy = naufrage ? Math.round(((temps * 6 + i * 13) % 40)) : 0;
    const x = hx + 14 * s, y = hy - 4 + dy;
    if (verre(x, y)) { t.rect(x - 1, y, 4, 2, e > .5 ? C.r6 : C.r5); halo(t, x, y, 10, C.r5, .25 + .3 * e); }
  });
}
function voyants(t, temps) {
  for (let x = BAIE.x0 + 10, i = 0; x < BAIE.x1 - 10; x += 60, i++) {
    if (Math.abs(x - TRONE) < 60 || Math.abs(x - BARRE[0]) < 50) continue;
    for (let k = 0; k < 6; k++) {
      const on = hacher(i * 7 + k, Math.floor(temps * 3 + i), 1805) < .45;
      t.rect(x + 3 + k * 6, 226, 3, 2, on ? (ETAT.phase === 'naufrage' ? C.r5 : [C.c4, C.g4, C.p4, C.o5][(i + k) % 4]) : C.u2);
    }
    t.hl(x + 2, x + 2 + Math.floor((Math.sin(temps * 2 + i) * .5 + .5) * 36), 220, C.c3);
  }
}
// le trou noir : coordonnées polaires précalculées autour du centre
const TR = { rx: 150, ry: 80 };
let POL = null;
const SIN = new Float32Array(1024); for (let i = 0; i < 1024; i++) SIN[i] = Math.sin(i / 1024 * Math.PI * 2) * .5 + .5;
function preparerTrou() {
  const I = [], RD = [], A0 = [], WV = [], RR = [], XY = [];
  for (let y = TROU[1] - TR.ry; y < TROU[1] + TR.ry; y++) for (let x = TROU[0] - TR.rx; x < TROU[0] + TR.rx; x++) {
    if (!verre(x, y)) continue;
    const dx = x - TROU[0], dy = (y - TROU[1]) / .32;                     // le disque, vu presque de profil
    const rd = Math.hypot(dx, dy), rr = Math.hypot(x - TROU[0], y - TROU[1]);
    if (rd > 140 && rr > 60) continue;
    I.push(y * W + x); RD.push(rd); RR.push(rr); XY.push(x + y);
    A0.push((Math.atan2(dy, dx) + Math.log(rd + 1) * 2) * 3); WV.push(3 * 40 / (rd + 10));
  }
  POL = { n: I.length, I: Int32Array.from(I), RD: Float32Array.from(RD), RR: Float32Array.from(RR), XY: Int32Array.from(XY), A0: Float32Array.from(A0), WV: Float32Array.from(WV) };
}
function trou(t, temps, k) {
  if (!POL) preparerTrou();
  const px = t.px, hor = 16 * k, rmax = 140 * k, K = 1024 / (Math.PI * 2), tk = Math.floor(temps * 10);
  const { n, I, RD, RR, XY, A0, WV } = POL;
  for (let i = 0; i < n; i++) {
    const idx = I[i], rr = RR[i], rd = RD[i];
    if (rr < hor) { px[idx] = C.k; continue; }
    if (rr < hor + 2) { px[idx] = C.f6; continue; }                                     // l'anneau de photons
    // le disque d'accrétion : spirales qui tournent, plus vite près du centre
    if (rd < rmax && rd > hor * 1.2) {
      const bande = SIN[((A0[i] - temps * WV[i]) * K) & 1023] * (1 - rd / rmax);
      if (bande > .25) { px[idx] = bande > .7 ? C.f5 : bande > .5 ? C.f4 : bande > .35 ? C.f3 : C.f2; continue; }
    }
    // la lentille : les étoiles proches tournent autour
    if (rr < 60 * k && (XY[i] + tk) % 7 === 0) px[idx] = C.p4;
  }
}
// les étoiles aspirées : des traits qui filent vers le trou
function aspiration(t, temps) {
  for (let i = 0; i < 26; i++) {
    const per = 2 + hacher(i, 0, 1806) * 2, p = ((temps / per + hacher(i, 1, 1806)) % 1);
    const a0 = hacher(i, 2, 1806) * 6.28 + p * 2, r = 260 * (1 - p);
    const x = Math.round(TROU[0] + Math.cos(a0) * r), y = Math.round(TROU[1] + Math.sin(a0) * r * .5);
    for (let k = 0; k < 6; k++) { const xx = Math.round(x + Math.cos(a0 - .3) * k * 2), yy = Math.round(y + Math.sin(a0 - .3) * k); if (verre(xx, yy)) t.pt(xx, yy, k < 2 ? C.w : C.u7); }
  }
}
// naufrage : astéroïdes qui traversent la baie, fêlures, étincelles du plafond
function asteroides(t, temps) {
  for (let i = 0; i < 6; i++) {
    const per = 3 + i * .7, p = ((temps + i * 1.3) % per) / per, r = 6 + Math.floor(hacher(i, 0, 1807) * 10);
    const x = Math.round(BAIE.x1 + 40 - p * (BAIE.x1 - BAIE.x0 + 80)), y = Math.round(40 + hacher(i, 1, 1807) * 140 + p * 30 * (i & 1 ? 1 : -1));
    for (let yy = y - r; yy <= y + r; yy++) for (let xx = x - r; xx <= x + r; xx++) {
      const d = Math.hypot(xx - x, yy - y) + (hacher(xx, yy, 1808) - .5) * 2;
      if (d < r && verre(xx, yy)) t.pt(xx, yy, (xx - x) + (yy - y) < -r * .4 ? C.q2 : d > r - 2 ? C.q0 : C.q1);
    }
    for (let k = 1; k < 14; k++) if (verre(x + r + k, y)) t.teinte(x + r + k, y, PAL, C.f4, .5 - k * .03);
  }
}
const FELURES = [];
for (let i = 0; i < 5; i++) {
  let x = 200 + hacher(i, 0, 1809) * 560, y = 40 + hacher(i, 1, 1809) * 100; const seg = [];
  for (let k = 0; k < 12; k++) { const nx = x + (hacher(i, k, 1810) - .5) * 40, ny = y + (hacher(i, k, 1811) - .3) * 20; seg.push([x, y, nx, ny]); x = nx; y = ny; }
  FELURES.push(seg);
}
function felures(t, n) {
  FELURES.slice(0, n).forEach(seg => seg.forEach(([a, b, c, d]) => t.ligne(a, b, c, d, 0, (col, x, y) => (verre(x, y) ? C.u8 : col))));
}
function etincelles(t, temps) {
  for (let i = 0; i < 14; i++) {
    const per = .8 + hacher(i, 0, 1812) * .8, p = ((temps / per + hacher(i, 1, 1812)) % 1), x0 = 60 + hacher(i, Math.floor(temps / per + hacher(i, 1, 1812)), 1813) * 840;
    for (let q = 0; q < 3; q++) { const tt = p - q * .03; if (tt < 0) continue; t.pt(Math.round(x0 + tt * 20), Math.round(12 + tt * tt * 400), q === 0 ? C.f6 : C.f4); }
  }
}
// tout penche : une rotation par deux cisaillements (colonnes, puis lignes)
const DCOL = new Int32Array(W);
function pencher(t, a) {
  if (Math.abs(a) < .002) return;
  const px = t.px, fond = C.s1;
  // 1) les colonnes glissent : par paquets de colonnes de même décalage, des
  //    copies de mémoire en place (copyWithin), sans tampon
  const ta = Math.tan(a);
  for (let x = 0; x < W; x++) DCOL[x] = 2 * Math.round((x - 480) * ta / 2);       // décalages pairs : le tramage ne moire pas
  for (let xa = 0; xa < W;) {
    const d = DCOL[xa]; let xb = xa + 1; while (xb < W && DCOL[xb] === d) xb++;
    if (d > 0) {
      for (let y = H - 1; y >= d; y--) px.copyWithin(y * W + xa, (y - d) * W + xa, (y - d) * W + xb);
      for (let y = 0; y < d; y++) px.fill(fond, y * W + xa, y * W + xb);
    } else if (d < 0) {
      for (let y = 0; y < H + d; y++) px.copyWithin(y * W + xa, (y - d) * W + xa, (y - d) * W + xb);
      for (let y = H + d; y < H; y++) px.fill(fond, y * W + xa, y * W + xb);
    }
    xa = xb;
  }
  // 2) les lignes glissent
  const sa = Math.sin(a);
  for (let y = 0, o = 0; y < H; y++, o += W) {
    const d = 2 * Math.round(-(y - 300) * sa / 2);
    if (d > 0) { px.copyWithin(o + d, o, o + W - d); px.fill(fond, o, o + d); }
    else if (d < 0) { px.copyWithin(o, o - d, o + W); px.fill(fond, o + W + d, o + W); }
  }
}

let FOND = null, ALARME = null, LUEUR = null, HALO = null;
function peindreFond() {
  const t = new Toile(W, H);
  peindreMur(t);
  peindreBaie(t);
  peindreConsole(t);
  peindreBarre(t);
  peindreBraseros(t);
  peindreTrone(t);
  peindreSol(t);
  reflets(t, SOL, 120, .32);
  // le tapis rouge du trône, qui descend jusqu'à nous ; la lueur violette des braseros
  for (let y = 250; y < H; y++) { const p = (y - 250) / (H - 250), cx = 720 + p * 60, w = 46 + p * 40;
    for (let x = Math.floor(cx - w); x < cx + w; x++) {
      const u = (x - cx) / w, bord = Math.abs(u) > .86, mot = ((Math.abs(u) * 10 + (y >> 3)) | 0) % 4 === 0 && Math.abs(u) < .7;
      const o = L.lire(true, x, y), l = (o.r + o.g + o.b) / 3;
      t.px[y * W + x] = bord ? OR.tramer(220 * l, 150 * l, 50 * l, x, y, 1.6) : ROUGE.tramer((mot ? 150 : 120) * l, (mot ? 40 : 24) * l, 30 * l, x, y, 1.6);
    } }
  for (const bx of BRAS) flaque(t, bx, 292, 90, 26, C.p4, .4);
  flaque(t, 480, 300, 330, 46, C.u8, .3);
  salir(t, 0, SOL + 6, W, H, 1823, { taches: 0, eraflures: 30, grains: 220, clair: C.o5, fonce: C.k });
  FOND = t;
  HALO = calque(t, c => halo(c, TROU[0], TROU[1], 70, C.p3, .35));
  ALARME = gyrophare(t, .25, [0, 0, W, 470]);
  LUEUR = calque(t, c => {
    // la lueur du trou noir sur le sol poli : un fondu tramé (pas de bord net)
    for (let y = SOL; y < 470; y++) for (let x = 120; x < 840; x++) {
      const g = Math.exp(-(((x - 480) / 210) ** 2) - (((y - 290) / 80) ** 2)) * .4;
      if (bayer(x, y) < g) c.teinte(x, y, PAL, C.p4, .45);
    }
  });
}
let debut = { phase: 'normal', t: 0 };
export function creer() {
  if (!FOND) peindreFond();
  const t = new Toile(W, H);
  function image(temps) {
    const ph = ETAT.phase;
    if (ph !== debut.phase) debut = { phase: ph, t: temps };
    const depuis = Math.max(0, temps - debut.t), monte = Math.min(1, depuis / 2.5);
    const trouK = ph === 'trou' ? monte : ph === 'naufrage' ? 1 : 0;
    t.copier(FOND);
    if (trouK > 0) { LUEUR.poser(t, (.5 + .3 * Math.sin(temps * 2.2)) * trouK); HALO.poser(t, trouK); }
    if (ph === 'naufrage') ALARME.poser(t, temps, 480, .8, 260);
    VUE.image(t, temps);
    if (trouK > 0) { trou(t, temps, trouK); aspiration(t, temps); }
    if (ph === 'naufrage') { asteroides(t, temps); felures(t, Math.min(5, 1 + Math.floor(depuis * 1.5))); }
    tetes(t, temps, ph === 'naufrage');
    voyants(t, temps);
    barre(t, temps, ph === 'normal' ? .15 : ph === 'trou' ? 1.4 : 4);
    flammes(t, temps, trouK ? [C.p2, C.p4, C.p5] : [C.p1, C.p3, C.p5]);
    if (ph === 'naufrage') { etincelles(t, temps); lampeGyro(t, 60, 40, temps, .8, true); lampeGyro(t, 900, 40, temps + .4, .8, true); }
    // tout penche vers le trou : la bascule s'installe, puis tangue
    const a = ph === 'trou' ? monte * (.05 + Math.sin(temps * .8) * .01) : ph === 'naufrage' ? .06 + Math.sin(temps * 1.7) * .03 + Math.sin(temps * 9) * .004 : 0;
    pencher(t, a);
    return t;
  }
  return { image };
}
void ESPACE; void VIOLET; void texte; void gresille; void ombreSol; void lisse; void bayer; void champ; void fumee;
