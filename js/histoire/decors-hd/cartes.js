// ---------------------------------------------------------------------------
// LA SALLE DES CARTES — chapitre 9, salle 7 : le boss NAVIRAZE (« Recalcul »
// inverse les commandes, murs-cartes, éclairs, une fée).
//
// LUMIÈRE (déclarée d'abord) :
//  - la TABLE-CARTE holographique, au centre du sol : un disque de cuivre
//    d'où monte une carte des étoiles en lumière cyan, qui tourne ;
//  - le grand HUBLOT, à droite : une nébuleuse d'orage, froide, violette,
//    traversée d'éclairs qui illuminent toute la pièce ;
//  - deux APPLIQUES de laiton, chaudes, de part et d'autre des cartes ;
//  - le reste : le bois sombre, la pénombre.
//
// MATIÈRES : lambris de bois de galion, membrures d'acier d'Umbra, laiton
// des instruments (sphère armillaire, compas, lunette), parchemin des
// cartes du ciel, verre épais du hublot, plancher marqueté d'une rose des
// vents en laiton.
//
// CE QUI BOUGE : la carte holographique (anneaux, planètes, route en
// pointillés qui avance), les anneaux de la sphère armillaire, les éclairs
// dans le hublot, les étoiles, la flamme des appliques, la route qui se trace
// sur la grande carte, la poussière dans le faisceau du projecteur.
//
// Plan : cartes x 40-330, sphère armillaire x 360-440, hublot (720, 126),
// lunette x 600-660, table-carte au sol (480, 420) : on passe dessus.
// ---------------------------------------------------------------------------
import { W, H, PAL, C, UMBRA, ACIER, BOIS, OR, CREME, CYAN, ESPACE, lumiere, rangs, reflets, vueEspace, flaque, salir, forme, texte, halo, gresille, ombrePied, ombreSol,
  espace, etoiles, scintiller, embleme, Toile, fbm, hacher, lisse, bayer, calque, champ, fumee } from './hydre.js';

export const BORNES = [50, 262, 910, 588];
export const SORTIE = [870, 300, 960, 520];
export const OBSTACLES = [];

const SOL = 250, HUB = [736, 124, 86], TABLE = [480, 424], SPHERE = [400, 150];
const APPL = [[40, 110], [350, 92]];
const L = lumiere([.36, .3, .34], [.4, .34, .36], [
  { x: 480, y: 330, rx: 260, ry: 160, c: [.3, .9, 1.1], k: .6, fy: 424, frx: 230, fry: 110, kf: .8 },
  { x: 736, y: 124, rx: 200, ry: 160, c: [.6, .5, 1.1], k: .6, fy: 300, frx: 200, fry: 70, kf: .45 },
  ...APPL.map(([x, y]) => ({ x, y, rx: 110, ry: 100, c: [1.1, .75, .4], k: .6, fy: 290, frx: 100, fry: 40, kf: .35 })),
]);
const bois = (v, x, y, sol = false) => (sol ? L.sol : L.mur)(BOIS, v, v * .6, v * .36, x, y, 2.2);
const laiton = (v, x, y) => L.mur(OR, v * 1.1, v * .78, v * .34, x, y);

function peindreMur(t) {
  for (let y = 0; y < SOL; y++) for (let x = 0; x < W; x++) {
    let c;
    if (y < 28) {
      // le plafond : membrures d'acier d'Umbra, une corniche de bois
      let v = y > 22 ? (y === 23 ? 150 : 70) : 30 + (x % 90 < 6 ? 30 : 0);
      c = y > 22 ? bois(v, x, y) : L.mur(UMBRA, v * .8, v * .62, v * 1.1, x, y);
    } else if (y > 236) {
      c = y === 237 ? bois(170, x, y) : bois(60 - (y - 237), x, y);                   // la plinthe
    } else {
      // le lambris à panneaux moulurés
      const px = x % 96, py = (y - 28) % 104;
      let v = 70 + (fbm(x * .25, y * .015, 3, 1300) - .5) * 26;
      const cadre = px < 6 || px > 89 || py < 6 || py > 97;
      if (cadre) v += 16;
      if (px === 6 || py === 6) v -= 26; else if (px === 89 || py === 97) v += 30;
      if (px === 0 || py === 0) v = 30;
      c = bois(v, x, y);
    }
    t.px[y * W + x] = c;
  }
}
function peindreCartes(t) {
  // deux grandes cartes du ciel en parchemin, épinglées
  for (const [x0, y0, x1, y1, g] of [[56, 44, 196, 200, 0], [208, 56, 330, 176, 1]]) {
    forme(t, x0, y0, x1, y1, (x, y) => {
      const bord = Math.min(x - x0, x1 - x, y - y0, y1 - y);
      let v = 190 + (fbm(x * .08, y * .08, 3, 1301 + g) - .5) * 50 - Math.max(0, 8 - bord) * 8;
      if (hacher(x, y, 1302) < .015) v -= 40;
      return L.mur(CREME, v, v * .88, v * .64, x, y, 1.6);
    }, C.b1);
    // les étoiles et les constellations, à l'encre
    const pts = [];
    for (let i = 0; i < 9; i++) pts.push([x0 + 14 + hacher(i, g, 1303) * (x1 - x0 - 28), y0 + 14 + hacher(i, g + 9, 1303) * (y1 - y0 - 28)]);
    for (let i = 0; i < pts.length - 1; i++) if (hacher(i, g, 1304) < .7) t.ligne(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], 0, (c, x, y) => ((x + y) & 1 ? PAL.teinter(c, C.b2, .5, x, y) : c));
    for (const [px, py] of pts) { t.rect(Math.round(px) - 1, Math.round(py) - 1, 3, 3, C.b2); t.pt(Math.round(px), Math.round(py), C.b1); }
    // la rose des vents dans un coin
    const [rx, ry] = [x1 - 22, y1 - 22];
    for (let a = 0; a < 8; a++) { const ang = a * Math.PI / 4, l = a & 1 ? 7 : 13; t.ligne(rx, ry, rx + Math.cos(ang) * l, ry + Math.sin(ang) * l, C.r3); }
    for (const [ex, ey] of [[x0 + 3, y0 + 3], [x1 - 5, y0 + 3]]) t.rect(ex, ey, 3, 3, C.r4);
  }
  texte(t, 'MER DES OMBRES', 74, 186, C.b2);
  // la Couronne d'Umbra, marquée d'une croix rouge sur la grande carte
  embleme(t, 160, 92, 1, C.p2);
}
function peindreSphereSocle(t) {
  const [cx, cy] = SPHERE;
  forme(t, cx - 6, cy + 30, cx + 6, 230, (x) => laiton(x < cx - 2 ? 200 : 110, x, 200));
  forme(t, cx - 22, 228, cx + 22, 248, (x, y) => bois(y < 232 ? 170 : 100, x, y));
  ombrePied(t, cx - 22, cx + 22, 249);
}
const VUE = vueEspace({ x0: HUB[0] - HUB[2], y0: HUB[1] - HUB[2], x1: HUB[0] + HUB[2], y1: HUB[1] + HUB[2], garder: (x, y) => Math.hypot(x - HUB[0], y - HUB[1]) < HUB[2] - 11,
  graine: 1312, neb: 'bleu', n: 60, vit: 2, planete: { x: HUB[0] - 22, y: HUB[1] - 14, r: 36, type: 'tellur', vit: 2, graine: 1313 }, lune: { x: HUB[0] + 34, y: HUB[1] - 40, r: 9, graine: 1314 }, passants: true });
const VUE_PLA = (x, y) => Math.hypot(x - HUB[0] + 22, y - HUB[1] + 14) < 40;
// le casier à cartes roulées, à droite du hublot
function peindreCasier(t) {
  forme(t, 846, 50, 952, 248, (x, y) => {
    const bx = (x - 846) % 21, by = (y - 50) % 28;
    if (bx < 3 || by < 3 || y > 238) return bois(bx < 2 || by < 2 ? 150 : 70, x, y);
    return bois(56, x, y);
  });
  for (let i = 0; i < 5; i++) for (let j = 0; j < 7; j++) {
    if (hacher(i, j, 1315) < .25) continue;
    const x0 = 846 + i * 21 + 4, y0 = 50 + j * 28 + 5, n = 1 + Math.floor(hacher(i, j + 9, 1315) * 3);
    for (let k = 0; k < n; k++) forme(t, x0 + k * 5, y0 + 6 + k * 3, x0 + k * 5 + 7, y0 + 14 + k * 3, (x, y) => (Math.hypot(x - x0 - k * 5 - 3.5, y - y0 - 10 - k * 3) < 3.6 ? (Math.hypot(x - x0 - k * 5 - 3.5, y - y0 - 10 - k * 3) < 1.5 ? C.q1 : x < x0 + k * 5 + 3 ? C.q4 : C.q3) : 0));
  }
  ombrePied(t, 846, 952, 249);
}
function peindreHublot(t) {
  const [cx, cy, r] = HUB;
  VUE.peindre(t);
  // l'orage : des nuages de nébuleuse plus denses en bas
  for (let y = cy - r; y < cy + r; y++) for (let x = cx - r; x < cx + r; x++) {
    if (Math.hypot(x - cx, y - cy) >= r - 10) continue;
    const n = fbm(x * .03, y * .05, 4, 1306), k = lisse(.45, .75, n) * lisse(cy - 30, cy + r, y);
    if (k > .1 && !VUE_PLA(x, y)) t.px[y * W + x] = ESPACE.tramer(30 + k * 60, 20 + k * 30, 70 + k * 80, x, y, 1.4);
  }
  // le cadre de laiton à rivets, épais
  for (let y = cy - r - 2; y <= cy + r + 2; y++) for (let x = cx - r - 2; x <= cx + r + 2; x++) {
    const d = Math.hypot(x - cx, y - cy);
    if (d < r - 10 || d > r + 2) continue;
    const a = Math.atan2(y - cy, x - cx), lum = Math.cos(a + 2.3);
    let v = d > r ? 60 : d < r - 8 ? 80 : 170 + lum * 60;
    if (d > r - 6 && d < r - 2 && ((a * 16 / Math.PI + 32) % 2) < .25) v = 250;
    t.px[y * W + x] = laiton(v, x, y);
  }
  // les croisillons du verre
  for (let k = -r + 10; k < r - 10; k++) { t.teinte(cx + k, cy, PAL, C.u5, .5); t.teinte(cx, cy + k, PAL, C.u5, .5); }
}
function peindreLunette(t) {
  // la lunette astronomique sur son trépied, pointée vers le hublot
  for (const [dx, dy] of [[-16, 0], [0, 0], [16, 0]]) t.ligne(626, 186, 626 + dx, 248 + dy, C.b4);
  for (let k = 0; k < 66; k++) {
    const x = 596 + k, y = 196 - Math.round(k * .7), e = 3 + Math.floor(k / 22);
    for (let j = -e; j <= e; j++) t.pt(x, y + j, j < -e + 2 ? C.o5 : j > e - 1 ? C.o1 : C.o3);
  }
  t.rect(594, 192, 4, 9, C.k);
}
const RG = rangs(SOL, 10, 18);
function peindreSol(t) {
  for (let y = SOL; y < H; y++) {
    const k = RG.R[y], jy = RG.J[y], rh = RG.RH[y];
    for (let x = 0; x < W; x++) {
      const lg = 140 + Math.floor(hacher(k, 0, 1307) * 60), off = Math.floor(hacher(k, 1, 1307) * lg);
      const id = Math.floor((x + off) / lg), jx = (x + off) % lg;
      let v = 92 + (hacher(id, k, 1308) - .5) * 20 + (fbm(x * .04 + id * 7.3, y * .4, 2, 1309) - .5) * 18;
      if (jy === rh - 1 || jx === 0) v = 24; else if (jy === 0) v += 12;
      v *= y - SOL < 12 ? .55 + .45 * (y - SOL) / 12 : 1;
      t.px[y * W + x] = bois(v, x, y, true);
    }
  }
  salir(t, 0, SOL + 6, W, H, 1316, { taches: .25, cible: C.b1, k: .3, eraflures: 50, grains: 200, clair: C.b6, fonce: C.b0 });
  // les flaques de lumière : appliques (chaudes), hublot (froide)
  for (const [ax] of APPL) flaque(t, ax + 20, 296, 110, 32, C.f4, .32);
  flaque(t, 730, 300, 150, 40, C.u8, .3);
  // un coffre entrouvert, devant à gauche ; un globe terrestre sur pied, devant à droite
  forme(t, 14, 478, 96, 522, (x, y) => (Math.abs(x - 55) < 41 && y > 478 + Math.abs(x - 55) * .05 ? ((x - 14) % 26 < 4 ? C.o4 : y < 484 ? C.b6 : C.b4) : 0));   // le couvercle relevé
  forme(t, 10, 516, 100, 532, (x, y) => (Math.hypot((x - 55) / 44, (y - 530) / 14) < 1 ? (fbm(x * .4, y * .4, 1, 1319) > .5 ? C.o6 : C.o5) : 0), 0);   // l'or qui déborde
  forme(t, 10, 526, 100, 580, (x, y) => ((x - 10) % 30 < 4 || y > 574 || y < 530 ? C.o3 : (y - 526) % 12 === 0 ? C.b3 : x < 16 ? C.b6 : C.b5));
  ombrePied(t, 10, 100, 581, 6, .6);
  forme(t, 880, 440, 930, 490, (x, y) => { const d = Math.hypot(x - 905, y - 465); return d < 24 ? (fbm(x * .15, y * .15, 2, 1318) > .52 ? (x < 900 ? C.g4 : C.g3) : (x < 900 ? C.c3 : C.c2)) : (d < 26.5 ? C.o4 : 0); });
  for (let y = 490; y < 566; y++) t.rect(904, y, 3, 1, C.b4);
  forme(t, 884, 564, 926, 572, (x, y) => (y < 567 ? C.b5 : C.b3));
  // la marqueterie : une grande rose des vents en laiton autour du projecteur
  const [cx, cy] = TABLE;
  for (let y = cy - 80; y < cy + 80; y++) for (let x = cx - 240; x < cx + 240; x++) {
    const dx = (x - cx) / 230, dy = (y - cy) / 76, d = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
    if (d > 1) continue;
    const branche = Math.abs(Math.cos(a * 4)) ** 20 * (Math.abs(Math.cos(a * 2)) > .9 ? 1 : .6);
    const sur = Math.abs(d - .98) < .015 || Math.abs(d - .9) < .01 || (d < .95 && d > .3 && d < .3 + branche * .62);
    if (sur) t.px[y * W + x] = L.sol(OR, 130 + (d < .6 ? 30 : 0), 96, 44, x, y, 2);
  }
  // le disque du projecteur, à fleur du plancher
  for (let y = cy - 24; y < cy + 24; y++) for (let x = cx - 74; x < cx + 74; x++) {
    const d = Math.hypot((x - cx) / 72, (y - cy) / 22);
    if (d > 1) continue;
    t.px[y * W + x] = d > .9 ? laiton(200, x, y) : d > .82 ? C.k : ((Math.atan2(y - cy, x - cx) * 6 / Math.PI + 12) % 1 < .1 ? C.c1 : C.c0);
  }
}

// ---- ce qui bouge -----------------------------------------------------------------
// la carte holographique : un disque de lumière, des anneaux d'orbites, des
// planètes, la route du capitaine en pointillés, un faisceau qui monte
const PLANETES = [[.3, 0, C.o5], [.5, 2, C.c4], [.72, 4, C.p4], [.9, 1, C.r5]];
function holo(t, temps) {
  const [cx, cy] = TABLE, hy = cy - 70;
  // le faisceau : un cône de lumière qui monte du disque
  for (let y = hy; y < cy; y++) {
    const p = (y - hy) / (cy - hy), r = 92 - p * 24;
    for (let x = Math.floor(cx - r); x <= cx + r; x += 1) if ((x + y) & 1) t.teinte(x, y, PAL, C.c4, .6 * (1 - Math.abs(x - cx) / r) * (.4 + p * .6));
  }
  // le disque de la carte, en lumière, et sa grille
  for (let y = hy - 26; y <= hy + 26; y++) for (let x = cx - 106; x <= cx + 106; x++) {
    const d = Math.hypot((x - cx) / 104, (y - hy) / 25);
    if (d > 1) continue;
    if (d > .96 || ((x - cx + 208) % 26 === 0 && bayer(x, y) < .5)) t.pt(x, y, C.c3);
    else if ((x + y) & 1) t.teinte(x, y, PAL, C.c2, .35);
  }
  // les orbites, vues de biais
  for (const [ro, ph, coul] of PLANETES) {
    const rx = ro * 100, ry = ro * 24;
    for (let a = 0; a < Math.PI * 2; a += 2 / rx) {
      const x = Math.round(cx + Math.cos(a) * rx), y = Math.round(hy + Math.sin(a) * ry);
      if (((a * rx) | 0) % 2 === 0) t.pt(x, y, Math.sin(a) > 0 ? C.c5 : C.c3);
    }
    const a = temps * (.6 / ro) + ph, px = Math.round(cx + Math.cos(a) * rx), py = Math.round(hy + Math.sin(a) * ry);
    t.rect(px - 2, py - 2, 5, 5, coul); t.pt(px - 1, py - 1, C.w);
  }
  // le soleil central (une étoile qui pulse) et la station de l'Hydre, en rouge
  const s = 4 + Math.round(Math.sin(temps * 3) * 1.5);
  halo(t, cx, hy, 16, C.c5, .6); t.rect(cx - s / 2, hy - s / 2, s, s, C.c5);
  const ah = temps * .5 + 3, hx = Math.round(cx + Math.cos(ah) * 80), hhy = Math.round(hy + Math.sin(ah) * 19);
  if (Math.floor(temps * 4) & 1) { t.rect(hx - 3, hhy - 3, 7, 7, C.r5); t.pt(hx, hhy, C.r6); }
  // la route du capitaine : des pointillés qui avancent de la planète rouge vers nous
  for (let k = 0; k < 24; k++) {
    const u = ((k / 24 + temps * .15) % 1), x = Math.round(hx + (cx - 60 - hx) * u), y = Math.round(hhy + (hy + 30 - hhy) * u - Math.sin(u * Math.PI) * 26);
    if (k % 2 === 0) t.pt(x, y, C.c5);
  }
  // la poussière dans le faisceau
  for (let i = 0; i < 12; i++) {
    const p = ((temps * .12 + hacher(i, 0, 1310)) % 1), x = Math.round(cx - 70 + hacher(i, 1, 1310) * 140 + Math.sin(temps + i) * 4), y = Math.round(cy - p * 80);
    if (Math.floor(temps * 3 + i) % 3) t.pt(x, y, C.c4);
  }
}
function sphere(t, temps) {
  const [cx, cy] = SPHERE;
  const anneaux = [[30, 30, temps * .7, 0], [27, 27, -temps * 1.1, 1.2], [24, 24, temps * .4 + 1, .4]];
  anneaux.forEach(([rx, ry, rot, tilt], i) => {
    for (let a = 0; a < Math.PI * 2; a += .03) {
      const x0 = Math.cos(a) * rx, y0 = Math.sin(a) * ry;
      // l'anneau tourne autour d'un axe incliné : on écrase selon cos(rot)
      const x = x0 * Math.cos(rot), z = x0 * Math.sin(rot);
      const X = Math.round(cx + x * Math.cos(tilt) - y0 * Math.sin(tilt) * .3), Y = Math.round(cy + y0 * Math.cos(tilt * .3) + x * Math.sin(tilt) * .3);
      t.pt(X, Y, z > 0 ? (i === 0 ? C.o6 : C.o5) : C.o3);
    }
  });
  // l'axe et le petit monde au centre
  t.ligne(cx - 20, cy + 28, cx + 20, cy - 28, C.o4);
  forme(t, cx - 6, cy - 6, cx + 6, cy + 6, (x, y) => (Math.hypot(x - cx, y - cy) < 6 ? (x - cx + y - cy < -3 ? C.c4 : (x * 3 + y + Math.floor(temps * 4)) % 5 < 2 ? C.g3 : C.c2) : 0));
}
const ETOILES = etoiles(70, HUB[0] - HUB[2], HUB[1] - HUB[2], HUB[0] + HUB[2], HUB[1] + HUB[2], 1311);
const dansHub = (x, y) => Math.hypot(x - HUB[0], y - HUB[1]) < HUB[2] - 11;
// les éclairs de l'orage dans le hublot : une ligne brisée, qui illumine la salle
function eclair(t, temps, cyc) {
  const [cx, cy, r] = HUB;
  let x = cx - 40 + hacher(cyc, 0, 1312) * 80, y = cy - r + 14;
  while (y < cy + r - 20) {
    const nx = x + (hacher(Math.floor(y), cyc, 1313) - .5) * 18, ny = y + 6 + hacher(Math.floor(y), cyc, 1314) * 6;
    t.ligne(x, y, nx, ny, 0, (c, X, Y) => (dansHub(X, Y) ? C.w : c));
    t.ligne(x + 1, y, nx + 1, ny, 0, (c, X, Y) => (dansHub(X, Y) ? C.p5 : c));
    x = nx; y = ny;
  }
}
function appliques(t, temps) {
  APPL.forEach(([x, y], i) => {
    forme(t, x - 6, y + 6, x + 6, y + 16, (xx, yy) => (yy < y + 8 ? C.o5 : C.o3));
    const f = Math.sin(temps * 11 + i * 3) * .5 + .5;
    t.rect(x - 2, y - 2 - Math.round(f), 4, 6, C.f4); t.rect(x - 1, y - 1, 2, 3, C.f6);
    halo(t, x, y + 1, 18, C.f4, .3 + f * .1);
  });
}
function route(t, temps) {
  // la route qui se trace sur la grande carte, point par point, puis s'efface
  const pts = [[80, 170], [104, 140], [136, 128], [150, 104], [160, 92]], p = (temps % 8) / 6;
  for (let k = 0; k < 40; k++) {
    const u = k / 40; if (u > p) break;
    const s = Math.min(3, Math.floor(u * 4)), f = u * 4 - s, [ax, ay] = pts[s], [bx, by] = pts[s + 1];
    if (k % 2 === 0) t.pt(Math.round(ax + (bx - ax) * f), Math.round(ay + (by - ay) * f), C.r4);
  }
  if (p > 1 && Math.floor(temps * 4) & 1) { t.ligne(155, 87, 165, 97, C.r5); t.ligne(165, 87, 155, 97, C.r5); }
}

// un éclat qui court sur l'or du coffre
function globe(t, temps) {
  const p = (temps % 3) / 3, x = Math.round(20 + p * 76), y = 526;
  if (p < .9) { t.pt(x, y - 1, C.w); t.pt(x - 1, y, C.o6); t.pt(x + 1, y, C.o6); t.pt(x, y + 1, C.o6); }
}
let FOND = null, FLASH = null, LUEUR = null;
function peindreFond() {
  const t = new Toile(W, H);
  peindreMur(t);
  peindreCartes(t);
  peindreSphereSocle(t);
  peindreHublot(t);
  peindreLunette(t);
  peindreCasier(t);
  peindreSol(t);
  reflets(t, SOL, 40, .16);
  for (const [x, y] of APPL) forme(t, x - 3, y + 14, x + 3, y + 24, () => C.o2);
  FOND = t;
  LUEUR = calque(t, c => {
    for (let y = 150; y < H; y++) for (let x = 200; x < 760; x++) {
      const k = Math.exp(-(((x - 480) / 220) ** 2) - (((y - 410) / 110) ** 2)) * .6;
      if (k > .05 && ((x + y) & 1)) c.teinte(x, y, PAL, C.c4, k);
    }
  });
  FLASH = calque(t, c => {
    for (let y = 0; y < H; y++) for (let x = 300; x < W; x++) {
      const dh = Math.hypot(x - HUB[0], y - HUB[1]);
      if (dh < HUB[2] - 10) { if ((x + y) & 1) c.teinte(x, y, PAL, C.p4, .4); continue; }
      const k = Math.exp(-(((x - 736) / 260) ** 2) - (((y - (y < SOL ? 124 : 320)) / (y < SOL ? 200 : 120)) ** 2)) * .45;
      if (k > .05 && ((x + y) & 1)) c.teinte(x, y, PAL, C.p5, k);
    }
  });
}
export function creer() {
  if (!FOND) peindreFond();
  const t = new Toile(W, H);
  function image(temps) {
    t.copier(FOND);
    const per = 5.3, ph = temps % per, cyc = Math.floor(temps / per);
    const flash = ph < .08 ? 1 : ph > .16 && ph < .22 ? .6 : 0;
    LUEUR.poser(t, .6 + .25 * Math.sin(temps * 2.1) + .15 * Math.sin(temps * 7.3));
    if (flash) FLASH.poser(t, flash);
    VUE.image(t, temps);
    globe(t, temps);
    if (flash) eclair(t, temps, cyc);
    holo(t, temps);
    sphere(t, temps);
    appliques(t, temps);
    route(t, temps);
    return t;
  }
  return { image };
}
void UMBRA; void ACIER; void CYAN; void gresille; void ombreSol; void champ; void fumee;
