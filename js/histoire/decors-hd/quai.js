// ---------------------------------------------------------------------------
// LE QUAI — chapitre 9, salle 2 : on s'amarre à la station de l'Hydre.
//
// LUMIÈRE (déclarée d'abord) :
//  - l'espace : une nébuleuse violette et rouge sombre, froide, qui découpe
//    la station en contre-jour (un liseré violet sur ses arêtes) ;
//  - la STATION : des milliers de hublots orangés, ses trois têtes aux yeux
//    rouges, deux projecteurs qui fouillent le vide, le parapluie d'Umbra en
//    néon violet sur son ventre ;
//  - le PONTON : des lampadaires de quai, violet pâle ; le feu d'atterrissage
//    cyan de notre vaisseau, à gauche ;
//  - les BOUÉES-BALISES dans le vide : rouge à bâbord, vert à tribord.
//
// MATIÈRES : caillebotis et tôles d'acier noir violacé du ponton, bandes de
// bord jaunes usées, bittes d'amarrage en fonte, câbles ; la coque bleu nuit
// et laiton de notre vaisseau ; la station : blindage sombre en écailles.
//
// CE QUI BOUGE : les étoiles, les hublots de la station qui s'allument et
// s'éteignent, les projecteurs qui balaient, les navettes qui vont d'une tête
// à l'autre, les bouées qui tanguent et clignotent, les lampadaires (l'un
// grésille), le chenillard de guidage au bord du ponton, le feu de notre
// vaisseau et la lueur de ses tuyères.
// ---------------------------------------------------------------------------
import { W, H, PAL, C, UMBRA, ACIER, BLEU, OR, ESPACE, lumiere, rangs, reflets, vueEspace, flaque, salir, cable, forme, texte, halo, gresille, ombrePied, cone,
  espace, etoiles, scintiller, logo, embleme, Toile, fbm, hacher, lisse, bayer, calque } from './hydre.js';

export const BORNES = [50, 262, 910, 588];
export const SORTIE = [870, 300, 960, 520];
export const OBSTACLES = [];

const SOL = 250, BORD = 588;
const POSTES = [130, 330, 530, 730, 900];
const L = lumiere([.42, .34, .62], [.62, .54, .84], [
  { x: 80, y: 180, rx: 200, ry: 150, c: [.3, .8, 1.0], k: .6, fy: 300, frx: 200, fry: 60, kf: .5 },
  ...POSTES.map(x => ({ x, y: 150, rx: 70, ry: 90, c: [.8, .6, 1.0], k: .45, fy: 290, frx: 110, fry: 50, kf: .65 })),
  { x: 640, y: 120, rx: 260, ry: 120, c: [.9, .5, .3], k: .25, fy: 400, frx: 400, fry: 200, kf: .12 },
]);

// ---- la station, au fond ---------------------------------------------------------
// les trois cous de l'Hydre : courbes de Bézier du corps vers la tête
const COUS = [
  { a: [540, 140], b: [430, 110], c: [408, 40], e: 30, s: -1 },
  { a: [680, 110], b: [670, 60], c: [690, 22], e: 32, s: 1 },
  { a: [820, 140], b: [920, 100], c: [920, 34], e: 30, s: 1 },
];
const bez = (P, u) => [0, 1].map(i => (1 - u) * (1 - u) * P.a[i] + 2 * (1 - u) * u * P.b[i] + u * u * P.c[i]);
const dessus = x => { const u = (x - 690) / 330; return 96 + u * u * 70 - Math.max(0, 1 - Math.abs(u) * 2.6) * 26; };
let MASQ = null;      // 0 vide, 1 station
function station(x, y) { return x >= 0 && y >= 0 && x < W && y < H && MASQ[y * W + x]; }
// la tête : un crâne de serpent, museau vers l'extérieur, crête de piquants
function tete(dx, dy, s) {
  const ux = dx * s;
  if (ux > 0) { const mus = 1 - ux / 58; return mus > 0 && dy > -20 * mus - 2 && dy < 16 * mus; }
  const arr = 1 + ux / 34; return arr > 0 && dy > -24 * arr && dy < 18 * arr;
}
function peindreStation(t) {
  MASQ = new Uint8Array(W * H);
  const mettre = (x, y, v) => { if (x >= 0 && y >= 0 && x < W && y < SOL) MASQ[y * W + x] = v; };
  // le corps : un ventre immense en écailles, posé sur l'horizon
  for (let y = 60; y < SOL; y++) for (let x = 330; x < 960; x++) if (y > dessus(x)) mettre(x, y, 1);
  // la tour de commandement, au milieu
  for (let y = 70; y < 120; y++) for (let x = 650; x < 730; x++) if (Math.abs(x - 690) < 18 + (y - 70) * .5) mettre(x, y, 1);
  // les cous, leurs piquants dorsaux, les têtes
  for (const P of COUS) {
    for (let u = 0; u <= 1; u += .003) {
      const [cx, cy] = bez(P, u), r = P.e * (1 - u * .4);
      for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if (dx * dx + dy * dy <= r * r) mettre(Math.round(cx + dx), Math.round(cy + dy), 1);
      if (u > .15 && u < .85 && Math.floor(u * 40) % 3 === 0) {
        const [nx, ny] = bez(P, u + .003), l = Math.hypot(nx - cx, ny - cy) || 1, ox = (ny - cy) / l * -P.s, oy = -(nx - cx) / l * -P.s;
        for (let k = 0; k < 10; k++) for (let w = -2 + k * .2; w <= 2 - k * .2; w++) mettre(Math.round(cx + ox * (r + k) + w * oy * .5), Math.round(cy + oy * (r + k) - w * ox * .5), 1);
      }
    }
    const [hx, hy] = P.c;
    for (let dy = -30; dy <= 20; dy++) for (let dx = -40; dx <= 60; dx++) if (tete(dx, dy, P.s)) mettre(hx + dx, hy + dy, 1);
    for (let k = 0; k < 5; k++) for (let j = 0; j < 12 - k * 2; j++) mettre(hx - P.s * (8 + k * 7), hy - 22 - j + k, 1);   // la crête
  }
  for (let y = 0; y < 22; y++) mettre(690, y, 1);
  // peinture : blindage en écailles, modelé (la nébuleuse éclaire de gauche),
  // liseré violet sur les arêtes, brume de distance
  for (let y = 0; y < SOL; y++) for (let x = 300; x < W; x++) {
    if (!station(x, y)) continue;
    const bordG = !station(x - 2, y) || !station(x - 1, y - 1);
    const bordH = !station(x, y - 2);
    const bordD = !station(x + 2, y);
    const ec = ((x + (Math.floor(y / 7) & 1) * 7) % 14), ey = y % 7;
    let v = 30 + (ec === 0 || ey === 0 ? -10 : 0) + (ey === 1 ? 7 : 0) + (fbm(x * .02, y * .02, 3, 970) - .5) * 20;
    // les bandes de blindage du ventre, plus claires
    if (y > dessus(x) + 6 && (y - Math.round(dessus(x))) % 34 < 3) v += 16;
    if (y > dessus(x) && (x - 330) % 70 < 2) v -= 12;
    let c = UMBRA.tramer(v * .8, v * .62, v * 1.25, x, y, 1.6);
    if (bordD) c = C.u1;
    if (bordG || bordH) c = bordG && bordH ? C.p4 : (y & 1 ? C.p3 : C.p2);
    t.px[y * W + x] = c;
  }
  // les têtes : gueule ouverte (une baie violette), crocs ; les yeux sont animés
  for (const P of COUS) {
    const [hx, hy] = P.c, sx = P.s;
    for (let dx = 4; dx < 52; dx++) for (let dy = 2; dy < 12 - dx * .16; dy++) t.pt(hx + dx * sx, hy + dy, dy < 4 ? C.p2 : dy < 7 ? C.p3 : C.p2);
    for (let dx = 8; dx < 48; dx += 6) { t.pt(hx + dx * sx, hy + 2, C.q4); t.pt(hx + dx * sx, hy + 3, C.q2); }
    t.rect(hx + 12 * sx - 2, hy - 10, 6, 3, C.k);
  }
  // les rangées de hublots du ventre
  HUBLOTS.length = 0;
  for (let y = 112; y < 236; y += 6) for (let x = 340; x < 958; x += 4) {
    if (!station(x, y) || !station(x, y - 5) || hacher(x, y, 971) < .5) continue;
    if (Math.abs(x - 690) < 60 && y > 150 && y < 220) continue;           // la baie du hangar
    const ch = hacher(x, y, 972);
    t.rect(x, y, 2, 1, ch < .7 ? C.f3 : ch < .9 ? C.o5 : C.p4);
    HUBLOTS.push([x, y, ch]);
  }
  // la baie du hangar de la station : une bouche orangée, les quais intérieurs
  for (let y = 158; y < 222; y++) for (let x = 630; x < 750; x++) {
    const u = Math.abs(x - 690) / 60, top = 158 + u * u * 14;
    if (y < top) continue;
    const k = (y - top) / 60;
    t.px[y * W + x] = y > 214 || u > .94 ? C.u1 : ((y >> 2) & 1) && k > .3 ? FEU_(x, y, k) : FEU_(x, y, k * .7);
  }
  // l'emblème de l'Hydre, en néon violet sur le ventre
  halo(t, 690, 132, 50, C.p3, .35);
  embleme(t, 690, 132, 3, C.p4, C.p1);
  // les antennes et les feux du ventre
  for (const [ax, ay, h] of [[380, 150, 40], [990 - 30, 110, 50], [560, 104, 24], [820, 104, 30]]) {
    if (ax >= W) continue;
    for (let y = ay - h; y < ay; y++) t.pt(ax, y, C.u4);
    t.hl(ax - 4, ax + 4, ay - h + 8, C.u4);
  }
  // la brume de distance sur le bas de la station
  for (let y = 170; y < SOL; y++) for (let x = 300; x < W; x++) if (station(x, y) && ((x + y) & 1)) t.teinte(x, y, PAL, C.s4, (y - 170) / 80 * .4);
}
const FEU_ = (x, y, k) => (k > .7 ? C.f4 : k > .45 ? C.f3 : k > .2 ? C.f2 : C.f1);
const HUBLOTS = [];

// ---- notre vaisseau, à gauche : le nez, amarré --------------------------------------
function peindreVaisseau(t) {
  const nez = y => 236 - 62 * ((y - 150) / 90) ** 2;      // le bout arrondi
  for (let y = 58; y < 244; y++) {
    const xe = nez(y);
    for (let x = 0; x <= xe; x++) {
      const u = (y - 58) / 186, bord = xe - x;
      let v = 96 + Math.cos(u * Math.PI - .5) * 40 - Math.max(0, 6 - bord) * 6;
      if ((x % 64) === 0 || (y - 58) % 46 === 0) v -= 40;
      let c = L.mur(BLEU, v * .55, v * .64, v * 1.02, x, y);
      if (y > 176 && y < 186) c = y === 176 || y === 185 ? C.k : y < 180 ? C.e3 : C.e2;          // la bande rose du club
      if (y > 100 && y < 150 && x > xe - 120 && x < xe - 14) {
        // la verrière du poste de pilotage
        const k = (x - (xe - 120)) / 106;
        c = (y - 100 + x * .5) % 40 < 4 ? C.c4 : k > .8 ? C.c2 : (y < 108 ? C.c3 : C.c1);
        if (y === 101 || y === 149) c = C.o3;
      }
      if (bord < 2) c = C.n8;
      t.px[y * W + x] = c;
    }
  }
  texte(t, 'AEROWORLD', 26, 196, C.n7, 2, C.n1);
  // la passerelle vers le ponton, et les câbles d'amarrage
  forme(t, 150, 228, 212, 250, (x, y) => (y < 232 ? C.m6 : (x - 150) % 8 < 2 ? C.m4 : C.m3));
  for (const [ax, ay, bx] of [[200, 210, 270], [120, 226, 310]]) for (let k = 0; k <= 1; k += .004) {
    const x = ax + (bx - ax) * k, y = ay + (248 - ay) * k + Math.sin(k * Math.PI) * 14;
    t.pt(Math.round(x), Math.round(y), C.o3); t.pt(Math.round(x), Math.round(y) + 1, C.o1);
  }
}

// ---- le ponton --------------------------------------------------------------------
const RG = rangs(SOL, 9, 20);
function peindrePonton(t) {
  for (let y = SOL; y < H; y++) {
    const k = RG.R[y], jy = RG.J[y], rh = RG.RH[y];
    for (let x = 0; x < W; x++) {
      let c;
      if (y >= BORD + 4) {   // la poutre du bord, puis le vide
        c = y < BORD + 8 ? ((x + y) >> 2 & 1 ? C.u4 : C.u2) : C.s1;
      } else if (y < SOL + 6) {
        // la bande jaune du bord arrière
        c = y === SOL ? C.k : (((x + 2 * y) >> 4) & 1 ? L.sol(OR, 230, 170, 40, x, y, 3) : L.sol(UMBRA, 30, 26, 40, x, y));
      } else {
        // caillebotis au centre, tôles larmées sur les côtés (le chemin piéton)
        const allee = x > 180 && x < 780;
        let v;
        if (allee) {
          const gx = x % 12, bord = jy === 0 || jy === rh - 1;
          v = gx < 2 || bord ? 92 + (gx === 0 || jy === 0 ? 14 : 0) : 58 + ((jy & 1) ? 8 : 0);
        } else {
          const pw = 90, jx = x % pw;
          v = 92 + (hacher(Math.floor(x / pw), k >> 2, 973) - .5) * 14;
          if (jx === 0 || (k % 4 === 3 && jy === rh - 1)) v = 24; else if (jx === 1) v += 16;
          if ((x % 8) < 3 && ((jy >> 1) & 1) === ((x >> 3) & 1)) v += 10;
        }
        v += (fbm(x * .02, y * .06, 2, 974) - .5) * 14;
        v *= .7 + .3 * lisse(SOL, SOL + 40, y);
        c = L.sol(UMBRA, v * .78, v * .66, v * 1.05, x, y);
        if (allee && (x === 180 || x === 780)) c = L.sol(OR, 200, 150, 40, x, y, 3);
      }
      t.px[y * W + x] = c;
    }
  }
  // QUAI 3, peint en grand au sol, usé par les semelles et les chariots
  const M = new Toile(W, H);
  texte(M, 'QUAI 3', 376, 450, 1, 9);
  for (let y = 430; y < 520; y++) for (let x = 300; x < 700; x++) {
    if (!M.px[y * W + x]) continue;
    if (fbm(x * .06, y * .12, 3, 979) < .36) continue;
    t.teinte(x, y, PAL, C.a3, .5);
  }
  // la crasse, les éraflures des chariots, les anneaux d'arrimage, des flèches
  salir(t, 0, SOL + 8, W, BORD - 2, 990, { taches: .35, cible: C.u1, k: .4, eraflures: 40, grains: 450, clair: C.u7, fonce: C.u1 });
  for (let x = 120; x < W; x += 180) for (const y of [300, 520]) {
    forme(t, x - 5, y - 3, x + 5, y + 3, (xx, yy) => { const d = Math.hypot((xx - x) / 5, (yy - y) / 3); return d < 1 && d > .5 ? (yy < y ? C.m6 : C.m3) : 0; }, 0);
  }
  for (const [ax, ay] of [[240, 560], [700, 560]]) for (let k = 0; k < 3; k++) forme(t, ax + k * 26, ay - 6, ax + k * 26 + 16, ay + 6, (x, y) => (Math.abs(y - ay) < 6 - (x - ax - k * 26) * .37 ? C.a2 : 0), 0);
  // le tuyau d'avitaillement de notre vaisseau, jusqu'à la borne
  cable(t, [[214, 236], [180, 330], [60, 300], [20, 380]], [C.k, C.n3, C.n6], 4);
  forme(t, 4, 360, 40, 420, (x, y) => (y < 366 ? C.n7 : x < 10 ? C.n6 : C.n4));
  t.rect(12, 374, 18, 10, C.k); texte(t, 'H2', 14, 376, C.c4, 1);
  // les conteneurs empilés au bout du quai, à droite, devant
  for (const [cx, cy, c1, c2] of [[928, 588, C.r3, C.r5], [928, 540, C.c1, C.c3]]) forme(t, cx - 34, cy - 46, cx + 34, cy, (x, y) => {
    const u = x - cx + 34; if (y > cy - 4) return C.k;
    return u % 8 < 2 ? c1 : y < cy - 42 ? c2 : PAL.teinter(c1, c2, .35, x, y);
  });
  // la rambarde du fond : poteaux, deux lisses ; on voit le vide à travers
  for (let x = 0; x < W; x++) for (const yy of [208, 228]) {
    t.px[yy * W + x] = L.mur(ACIER, 120, 110, 140, x, yy); t.px[(yy + 1) * W + x] = C.k;
  }
  for (let x = 20; x < W; x += 50) { forme(t, x, 204, x + 4, SOL - 1, (xx) => (xx === x ? C.m6 : C.m3)); }
  // les bittes d'amarrage
  for (const bx of [270, 310]) {
    forme(t, bx - 8, 236, bx + 8, 252, (x, y) => (y < 240 ? C.m5 : x < bx - 3 ? C.m4 : x > bx + 4 ? C.m1 : C.m3));
    ombrePied(t, bx - 8, bx + 8, 253, 5, .6);
  }
  // les lampadaires
  for (const x of POSTES) {
    forme(t, x - 2, 120, x + 2, SOL + 2, (xx) => (xx === x - 2 ? C.m5 : C.m2));
    forme(t, x - 9, 112, x + 9, 122, (xx, y) => (y < 115 ? C.m4 : C.m2));
    t.rect(x - 6, 122, 13, 3, C.u4);
    forme(t, x - 6, SOL - 2, x + 6, SOL + 4, () => C.m3);
  }
}

// ---- ce qui bouge -----------------------------------------------------------------
const ETOILES = etoiles(160, 0, 0, W, 205, 976);
let CIEL = null;     // 1 là où l'on voit le ciel (calculé après la peinture du vaisseau)
const VUE = vueEspace({ x0: 0, y0: 0, x1: W, y1: 206, garder: (x, y) => (CIEL ? CIEL[y * W + x] === 1 : !MASQ || !station(x, y)), graine: 991, neb: 'rose', n: 160, vit: 2,
  planete: { x: 298, y: 54, r: 44, type: 'gaz', anneau: true, vit: 1.4, graine: 992 }, lune: { x: 220, y: 24, r: 10, graine: 993 } });
const masqueCiel = (x, y) => y < 204 && !station(x, y) && !(x < 240 && y > 50);
function fenetres(t, temps) {
  const k = Math.floor(temps * 1.5);
  for (let i = 0; i < HUBLOTS.length; i += 7) {
    const [x, y, ch] = HUBLOTS[(i + k * 13) % HUBLOTS.length];
    if (hacher(x, k, 977) < .5) t.rect(x, y, 2, 1, C.u3); else t.rect(x, y, 2, 1, ch < .5 ? C.f5 : C.f3);
  }
  // les yeux des têtes : ils respirent
  COUS.forEach((P, i) => {
    const [hx, hy] = P.c, sx = P.s;
    const e = .5 + .5 * Math.sin(temps * 1.6 + i * 2.1);
    t.rect(hx + 12 * sx - 1, hy - 10, 4, 2, e > .5 ? C.r6 : C.r5); halo(t, hx + 12 * sx, hy - 9, 12, C.r5, .25 + e * .35);
  });
  // le feu de l'antenne
  if (Math.floor(temps * 1.2) % 2 === 0) { t.rect(689, 0, 3, 2, C.r6); halo(t, 690, 1, 8, C.r5, .5); }
  // la bouche du hangar : des navettes y entrent, la lumière y vacille
  const v = .5 + .5 * Math.sin(temps * 3.1) * Math.sin(temps * 1.3);
  if (v > .6) for (let x = 640; x < 740; x += 2) t.pt(x + (Math.floor(temps * 20) & 1), 200, C.f5);
}
function projecteurs(t, temps) {
  for (const i of [0, 2]) {
    const P = COUS[i], [hx, hy] = P.c, sx = P.s;
    const a = (sx < 0 ? Math.PI : 0) + sx * (.35 + Math.sin(temps * .4 + i * 2) * .3);   // vers l'extérieur, un peu vers le bas
    const ox = hx + 54 * sx, oy = hy + 4, ca = Math.cos(a), sa = Math.sin(a);
    for (let d = 6; d < 300; d++) {
      const r = 1 + d * .1, k = .55 * (1 - d / 300) * Math.min(1, d / 30);
      const x = ox + ca * d, y = oy + sa * d;
      for (let j = -r; j <= r; j++) {
        const X = Math.round(x - sa * j), Y = Math.round(y + ca * j);
        if (Y >= 0 && Y < 204 && X >= 0 && X < W && ((X + Y) & 1) && !station(X, Y)) t.teinte(X, Y, PAL, C.p5, k * (1 - (j / r) ** 2));
      }
    }
  }
}
function navettes(t, temps) {
  for (let i = 0; i < 3; i++) {
    const per = 7 + i * 3, u = ((temps + i * 4.1) % per) / per;
    const A = COUS[i].c, B = COUS[(i + 1) % 3].c;
    const x = A[0] + (B[0] - A[0]) * u, y = A[1] + 30 + (B[1] - A[1]) * u - Math.sin(u * Math.PI) * 40;
    const X = Math.round(x), Y = Math.round(y);
    t.rect(X - 2, Y, 5, 2, C.u7); t.pt(X + (B[0] > A[0] ? 3 : -3), Y, C.c4);
    for (let q = 1; q < 6; q++) t.pt(X - Math.sign(B[0] - A[0]) * (2 + q * 2), Y + 1, q < 3 ? C.c3 : C.c1);
  }
}
const BOUEES = [[360, 196, 0], [480, 190, 1], [610, 198, 0], [790, 192, 1], [250, 190, 1]];
function bouees(t, temps) {
  BOUEES.forEach(([bx, by, vert], i) => {
    const dy = Math.round(Math.sin(temps * 1.3 + i * 1.7) * 3), a = Math.sin(temps * 1.1 + i) * .2;
    const y = by + dy;
    forme(t, bx - 5, y - 4, bx + 5, y + 6, (x, yy) => (Math.abs(x - bx - (yy - y) * a) < 5 - Math.abs(yy - y - 1) * .4 ? (yy < y ? C.m5 : yy > y + 3 ? C.m1 : C.m3) : 0));
    t.rect(Math.round(bx - 1 - 10 * a), y - 10, 2, 6, C.m4);
    const on = Math.floor(temps * 1.6 + i * .7) % 2 === 0;
    const c = vert ? (on ? C.g5 : C.g2) : (on ? C.r6 : C.r2);
    t.rect(Math.round(bx - 2 - 10 * a), y - 13, 4, 3, c);
    if (on) halo(t, bx - 10 * a, y - 12, 14, vert ? C.g4 : C.r5, .45);
  });
}
function chenillard(t, temps) {
  const k0 = Math.floor(temps * 10);
  for (let i = 0, x = 20; x < W; x += 30, i++) {
    const on = ((i - k0) % 10 + 10) % 10;
    t.rect(x, BORD - 2, 8, 3, on === 0 ? C.c5 : on < 3 ? C.c3 : C.c1);
    if (on === 0) for (let dx = -8; dx < 16; dx++) for (let dy = -10; dy < 0; dy++) if ((dx + dy) & 1) t.teinte(x + dx, BORD + dy, PAL, C.c3, .3 * (1 + dy / 10));
  }
}

let FOND = null, LAMPES = null, TUYERE = null;
function peindreFond() {
  const t = new Toile(W, H);
  espace(t, 0, 0, W, SOL, 978);
  peindreStation(t);
  VUE.peindre(t);
  const avant = t.px.slice(0, 206 * W);
  peindreVaisseau(t);
  CIEL = new Uint8Array(206 * W);
  for (let i = 0; i < 206 * W; i++) CIEL[i] = avant[i] === t.px[i] && !station(i % W, (i / W) | 0) ? 1 : 0;
  peindrePonton(t);
  reflets(t, SOL + 6, 50, .14);
  for (const x of POSTES) flaque(t, x, 296, 70, 30, C.p5, .4);
  flaque(t, 120, 290, 140, 34, C.c3, .3);
  FOND = t;
  LAMPES = POSTES.map(x => calque(t, c => {
    c.rect(x - 6, 122, 13, 3, C.p5); c.hl(x - 5, x + 5, 123, C.w);
    for (let y = 124; y < BORD; y++) {
      const p = (y - 124) / 200, r = 12 + p * 90;
      for (let xx = Math.floor(x - r); xx <= x + r; xx++) {
        const d = Math.abs(xx - x) / r, k = (1 - d * d) * (y < SOL ? .2 : .32 * Math.exp(-(y - SOL) / 90));
        if (k > .04 && ((xx + y) & 1)) c.teinte(xx, y, PAL, C.p5, k);
      }
    }
    halo(c, x, 124, 22, C.p5, .5);
  }));
  TUYERE = calque(t, c => {
    halo(c, 230, 214, 30, C.c4, .7);
    for (let y = 250; y < 330; y++) for (let x = 0; x < 300; x++) {
      const k = Math.exp(-(((x - 130) / 150) ** 2) - (((y - 270) / 40) ** 2)) * .4;
      if (k > .05 && ((x + y) & 1)) c.teinte(x, y, PAL, C.c3, k);
    }
  });
}
export function creer() {
  if (!FOND) peindreFond();
  const t = new Toile(W, H);
  function image(temps) {
    t.copier(FOND);
    LAMPES.forEach((l, i) => l.poser(t, i === 2 ? gresille(temps, 9) : 1));
    TUYERE.poser(t, .6 + .4 * Math.sin(temps * 2.4));
    VUE.image(t, temps);
    projecteurs(t, temps);
    fenetres(t, temps);
    navettes(t, temps);
    bouees(t, temps);
    chenillard(t, temps);
    // le feu d'atterrissage de notre vaisseau
    const f = Math.floor(temps * 2) % 3 === 0;
    t.rect(228, 212, 5, 4, f ? C.c5 : C.c2);
    return t;
  }
  return { image };
}
void ESPACE; void texte; void cone; void bayer; void embleme;
