// ---------------------------------------------------------------------------
// LES FLANCS DU MONT TARGON — chapitre 4 « Le Projet Alphonse », salle 2.
// Deux écrans et demi de large (2400 × 600) : un long sentier de corniche qui
// grimpe vers la droite, la nuit, au-dessus d'une mer de nuages, jusqu'au
// plateau du sommet où le rayon céleste du Targon descend du ciel.
//
//   x 0–760      l'épaulement rocheux, le portique aux bannières, un brasero,
//                la corniche ouverte sur le vide ;
//   x 740–1390   la falaise au guerrier sculpté, flanquée de deux braseros ;
//   x 1400–1720  pierres levées, un piton rocheux ;
//   x 1700–2400  le plateau du sommet : second portique, la porte de pierre
//                (un trilithe) où tombe le rayon céleste, deux braseros.
//
// VUE : sans point de fuite (la caméra défile) : le fond est de face, ce qui
// recule sur le sol monte à la verticale. On sent la montée au fond : la mer
// de nuages descend de 40 px d'un bout à l'autre.
//
// LUMIÈRE (déclarée d'abord) :
//  - la galaxie et les étoiles : une lumière froide, BLEU-VIOLET, qui vient
//    d'en haut. Elle ourle le haut des nuages, l'arête des rochers, et donne
//    à la neige son bleu ;
//  - le rayon céleste, au sommet (x 2230) : une colonne blanc-bleu qui pulse,
//    tombe dans la porte de pierre et blanchit la neige autour ;
//  - cinq braseros : la seule lumière CHAUDE, orange, qui bat ; chacun pose
//    une flaque orange sur la neige et dore la pierre proche ; braises au vent ;
//  - plus on monte (vers la droite), plus la mer de nuages est bas.
//
// MATIÈRES : ciel de nuit tramé, poussière d'étoiles, nuages en rouleaux,
// roche sombre de montagne (granit bleu-noir), neige poudreuse ridée par le
// vent, neige tassée du sentier, pierre taillée des monolithes et de la porte
// (glyphes de soleil et de lune), toile rouge des bannières brodée d'or,
// bronze des braseros, bois des poutres, cuir des lanières.
//
// Plan vertical : ciel 0-176, mer de nuages 160-250, corniche (bord du vide)
// y 244, sol de neige où l'on se bat 250-600.
// SORTIE : la porte de pierre du sommet, passage x 2190-2270 ;
// SORTIE [2170, 206, 2290, 242] en centre de perso (convention des chapitres).
// ---------------------------------------------------------------------------
import { Toile, Palette, fbm, hacher, lisse, balayerDisque, balayerEllipse, balayerPoly } from '../../render/pixelart.js';

// ---------------------------------------------------------------------------
// Ce dont le jeu se sert (BORNES et OBSTACLES : les PIEDS des persos ;
// SORTIE : le centre du perso, comme dans les chapitres)
// ---------------------------------------------------------------------------
export const LARGEUR = 2400;
export const BORNES = [40, 258, 2360, 588];
export const SORTIE = [2170, 206, 2290, 242];
export const OBSTACLES = [
  [148, 352, 258, 396],     // la stèle tombée
  [0, 472, 128, 600],       // rocher du premier plan, à gauche
  [1180, 486, 1290, 600],   // rocher du premier plan, au milieu
  [2290, 456, 2400, 600]    // rocher du premier plan, à droite
];

const W = LARGEUR, H = 600;
const SOL = 250;
const BORD = 244;          // la ligne de la corniche

const PAL = new Palette({
  k: '#04040a',
  // Nuit
  n0: '#05060f', n1: '#0a0d1e', n2: '#11162e', n3: '#1a2142', n4: '#252e58', n5: '#33406e', n6: '#46558a',
  // Galaxie
  g1: '#2c1f52', g2: '#46307a', g3: '#6a4a9e', g4: '#9a78c4', g5: '#d0b8ea',
  // Étoiles
  e1: '#9fb4ff', e2: '#dfe8ff', e3: '#ffffff', e4: '#ffe2a8',
  // Nuages, neige
  w0: '#1c2342', w1: '#2a3358', w2: '#3c4a74', w3: '#55658f', w4: '#7385ab', w5: '#97a8c8', w6: '#bccae0', w7: '#e2ebf6',
  // Roche
  r0: '#0c0b14', r1: '#171523', r2: '#232033', r3: '#322e45', r4: '#454059', r5: '#5d5772', r6: '#7a738e',
  // Feu
  f1: '#5a1408', f2: '#a8300c', f3: '#e8641a', f4: '#ffa83a', f5: '#ffe08a', f6: '#fff6d8',
  // Bannières
  b1: '#3e0a10', b2: '#6e1418', b3: '#a42420', b4: '#d84a2a',
  // Bronze, or
  o1: '#4a2a0c', o2: '#7a4a14', o3: '#b07a22', o4: '#e0ae3a', o5: '#ffe07a',
  // Bois
  t1: '#2a180e', t2: '#4a2e18', t3: '#6e4626'
});
const C = PAL.c;
const CIEL = PAL.sous(['k', 'n0', 'n1', 'n2', 'n3', 'n4', 'n5', 'n6', 'g1', 'g2', 'g3', 'g4', 'g5']);
const NUAGE = PAL.sous(['n2', 'n3', 'n4', 'w0', 'w1', 'w2', 'w3', 'w4', 'w5', 'w6', 'w7', 'g2', 'g3']);
const NEIGE = PAL.sous(['w0', 'w1', 'w2', 'w3', 'w4', 'w5', 'w6', 'w7', 'e3']);
const ROCHE = PAL.sous(['k', 'r0', 'r1', 'r2', 'r3', 'r4', 'r5', 'r6']);
const LOIN = PAL.sous(['n1', 'n2', 'n3', 'n4', 'n5', 'n6', 'w2', 'w3', 'w4', 'w5', 'w6']);
const BRONZE = PAL.sous(['k', 'o1', 'o2', 'o3', 'o4', 'o5']);
const BOIS = PAL.sous(['k', 't1', 't2', 't3', 'o2']);

// ---------------------------------------------------------------------------
// Outils
// ---------------------------------------------------------------------------
const solZ = y => 51000 / (y + 300);
function halo(t, cx, cy, r, cible, k, ey = 1) {
  for (let y = Math.max(0, Math.floor(cy - r / ey)); y < Math.min(H, cy + r / ey); y++) for (let x = Math.max(0, Math.floor(cx - r)); x <= Math.min(W - 1, cx + r); x++) {
    const d = Math.hypot(x - cx, (y - cy) * ey) / r;
    if (d < 1) t.teinte(x, y, PAL, cible, k * (1 - d) * (1 - d));
  }
}
// Bruit qui boucle sur la largeur : pour faire glisser les nuages.
function fbmT(x, y, oct, g, s) {
  x = ((x % W) + W) % W;
  return ((W - x) * fbm(x * s, y * s, oct, g) + x * fbm((x - W) * s, y * s, oct, g)) / W;
}

const BRASEROS = [{ x: 392, y: 190 }, { x: 1000, y: 190 }, { x: 1336, y: 190 }, { x: 2110, y: 190 }, { x: 2352, y: 190 }];
function lumF(x, y) { let k = 0; for (const B of BRASEROS) { const dx = (x - B.x) / 120; if (dx > -1.6 && dx < 1.6) k += Math.exp(-(dx * dx + ((y - B.y - 30) / 90) ** 2)); } return Math.min(1, k); }
const RAYON = { x: 2230, y1: 236 };
function lumR(x, y) { return Math.exp(-(((x - RAYON.x) / 110) ** 2 + ((y - 230) / 120) ** 2)); }
// La mer de nuages descend à mesure qu'on monte
const pente = x => Math.round(x / W * 40);

// ---------------------------------------------------------------------------
// Le ciel : nuit profonde, bande de galaxie, étoiles
// ---------------------------------------------------------------------------
function galaxie(x, y) {
  const ax = 0, ay = 230, bx = W, by = -40;
  const dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy);
  return ((x - ax) * dy - (y - ay) * dx) / L;
}
const ETOILES = [];
function peindreCiel(t) {
  for (let y = 0; y < 250; y++) for (let x = 0; x < W; x++) {
    const d = galaxie(x, y);
    const n = fbm(x * .012 + y * .004, y * .02, 4, 11);
    const bande = Math.exp(-((d / (60 + n * 50)) ** 2));
    const poussiere = lisse(.55, .7, fbm(x * .02 - y * .01, y * .03 + x * .006, 3, 12));
    const k = .14 + (y / 250) * .14 + bande * (.32 + n * .5) * (1 - poussiere * .7);
    t.px[y * W + x] = CIEL.tramer(10 + k * 60 + bande * 60 * n, 12 + k * 52, 30 + k * 150 + bande * 40, x, y, 1.6);
  }
  for (let i = 0; i < 12000 && ETOILES.length < 2600; i++) {
    const x = Math.floor(hacher(i, 0, 13) * W), y = Math.floor(hacher(i, 1, 13) * 230);
    const d = Math.abs(galaxie(x, y));
    if (hacher(i, 2, 13) > .22 + Math.exp(-((d / 80) ** 2)) * .7) continue;
    const h = hacher(i, 3, 13);
    const c = h < .04 ? C.e4 : h < .25 ? C.e3 : h < .6 ? C.e2 : C.e1;
    const grosse = hacher(i, 4, 13) < .025;
    t.pt(x, y, h > .85 ? C.n6 : c);
    if (grosse) { t.pt(x - 1, y, C.e1); t.pt(x + 1, y, C.e1); t.pt(x, y - 1, C.e1); t.pt(x, y + 1, C.e1); }
    ETOILES.push([x, y, c, hacher(i, 5, 13) * 6.3, grosse]);
  }
  // deux amas plus brillants dans la bande
  for (const [cx, cy] of [[700, 160], [1700, 60]]) { halo(t, cx, cy, 120, C.g4, .2, 1.4); halo(t, cx, cy, 50, C.g5, .18, 1.4); }
}

// ---------------------------------------------------------------------------
// Les autres cimes, au loin : bleutées, qui sortent des nuages
// ---------------------------------------------------------------------------
const CIMES = [[300, 116, 240], [640, 92, 300], [1450, 104, 260], [1960, 136, 230], [2380, 150, 260]];
function crete(x) {
  let top = 260;
  for (const [cx, cy, demi] of CIMES) {
    const g = Math.abs(x - cx) / demi;
    if (g < 1.6) top = Math.min(top, cy + Math.pow(g, .85) * 110 + (fbm(x * .03, cx, 3, 21) - .5) * 20 * Math.min(1, g * 3));
  }
  return top;
}
function peindreCimes(t) {
  for (let x = 0; x < W; x++) {
    const top = Math.round(crete(x));
    let pic = CIMES[0]; for (const P of CIMES) if (Math.abs(x - P[0]) < Math.abs(x - pic[0])) pic = P;
    for (let y = Math.max(0, top); y < 230; y++) {
            const face = fbm((x - pic[0]) / (y - pic[1] + 40) * 3 + pic[0], y * .01, 3, 22) > .5;
      const neige = fbm(x * .05, y * .04, 3, 23) + (1 - (y - pic[1]) / 140) * .5 > .7;
      let v = face ? 84 : 44;
      if (neige) v += face ? 66 : 28;
      v += (fbm(x * .1, y * .1, 2, 24) - .5) * 20;
      v *= 1 - lisse(130, 230, y) * .45;
      if (y === top) v = 200; else if (y === top + 1) v = face ? 150 : 100;
      t.px[y * W + x] = LOIN.tramer(v * .6, v * .7, v * 1.05, x, y, 1.8);
    }
  }
}

// ---------------------------------------------------------------------------
// La mer de nuages : trois rangs de rouleaux, dans un tampon qui boucle sur
// la largeur (elle glisse) ; chaque colonne est descendue de pente(x).
// ---------------------------------------------------------------------------
const NY0 = 160, NY1 = 252, NH = NY1 - NY0 + 40;
let NUAGES = null, NUAGES_A = null;
function hautRang(i, x) {
  const base = 186 + i * 18;
  const bosses = fbmT(x, i * 7.3, 3, 31 + i, .018);
  const rouleaux = Math.abs(Math.sin((x + i * 47) * (.045 - i * .008) + fbmT(x, i, 2, 35, .01) * 6));
  return base - bosses * (22 - i * 4) - rouleaux * (7 - i * 1.5);
}
function creerNuages() {
  NUAGES = new Uint32Array(W * NH); NUAGES_A = new Uint8Array(W * NH);
  for (let x = 0; x < W; x++) for (let i = 0; i < 3; i++) {
    const top = hautRang(i, x), topD = hautRang(i, x + 3);
    for (let y = Math.ceil(top); y < NY0 + NH; y++) {
      const p = y - top, pt = top - topD;
      let v = 120 - p * (2.2 - i * .4) + (fbmT(x, y * .7, 3, 40 + i, .05) - .5) * 40 + i * 14;
      if (p < 1.5) v = 225 + pt * 6; else if (p < 3) v = 170 + pt * 4;
      v = Math.max(26, v);
      NUAGES[(y - NY0) * W + x] = NUAGE.tramer(v * .64, v * .7, v * 1.04, x, y, 1.8); NUAGES_A[(y - NY0) * W + x] = 1;
    }
  }
}
let MASQUE_N = null, DESSOUS_N = null, MASQUE_CIEL = null;

// ---------------------------------------------------------------------------
// La roche : un granit bleu-noir en strates, neige sur les replats
// ---------------------------------------------------------------------------
// Une masse de roche, remplie colonne par colonne sous un profil dentelé :
// facettes (chacune sa lumière, plus claire si elle regarde à droite, vers la
// galaxie), arêtes claires, fissures, neige sur les replats.
function roche(t, P, graine, lum = 1) {
  const xa = P[0][0], xb = P[P.length - 1][0];
  for (let x = Math.max(0, xa); x <= Math.min(W - 1, xb); x++) {
    let i = 0; while (i < P.length - 2 && P[i + 1][0] < x) i++;
    const [x0, y0] = P[i], [x1, y1] = P[i + 1];
    const u = (x - x0) / Math.max(1, x1 - x0);
    const crete = Math.abs(fbm(x * .03, graine, 3, graine) - .5) * 2;
    let top = y0 + (y1 - y0) * u - (1 - crete) * 14 + crete * 8 + (fbm(x * .25, graine, 1, graine + 1) - .5) * 4;
    const bord = Math.min(x - xa, xb - x);
    if (bord < 12) top += (12 - bord) * 3;
    top = Math.round(top);
    for (let y = Math.max(0, top); y < SOL + 4; y++) {
      // des strates penchées, chacune sa teinte ; le haut de chaque strate est
      // une corniche éclairée (parfois enneigée), le bas une ombre
      const sy = y + (fbm(x * .015, graine, 2, graine + 2) - .5) * 40 + x * .12;
      const b = Math.floor(sy / 13), fb = sy / 13 - b, h = hacher(b, graine, 3);
      let v = 34 + h * 18 + (fbm(x * .1, y * .1, 2, graine + 4) - .5) * 14;
      if (fb < .12) v += 30; else if (fb > .85) v -= 14;
      const neige = fb < .2 && fbm(x * .04, b, 2, graine + 5) > .58;
      // fissures verticales
      if (Math.abs(fbm(x * .05, b * .7, 2, graine + 6) - .5) < .02) v -= 18;
      const prof = y - top;
      if (prof < 2) v = 170; else if (prof < 4) v += 36;
      v *= (.85 + lumF(x, y) * .5 + lumR(x, y) * .5) * lum * (1 - lisse(150, SOL, y) * .25);
      const vn = neige ? 150 - fb * 200 : v;
      t.px[y * W + x] = neige || prof < 2 ? NEIGE.tramer(vn * .75, vn * .82, vn, x, y, 2) : ROCHE.tramer(v * .9, v * .86, v * 1.15, x, y, 2);
    }
  }
}
const ROC_G = [[0, 50], [26, 46], [54, 66], [80, 96], [104, 146], [120, 196], [136, 240]];
const FALAISE = [[736, 236], [758, 186], [784, 140], [820, 104], [870, 82], [930, 62], [1000, 54], [1080, 40], [1160, 34], [1240, 40], [1300, 60], [1340, 104], [1366, 166], [1390, 236]];
const FALAISE2 = [[1516, 236], [1540, 190], [1566, 150], [1600, 116], [1630, 128], [1660, 112], [1698, 170], [1724, 236]];

// Le guerrier sculpté dans la falaise : un visage casqué, yeux clos
function peindreRelief(t) {
  const cx = 1168, cy = 140;
  for (let y = 54; y < SOL; y++) for (let x = 1060; x < 1278; x++) {
    const u = (x - cx) / 90, v = (y - cy) / 100;
    // casque : dôme + couvre-joues ; visage : ovale
    const casque = u * u + Math.pow(Math.max(0, -v), 2) * 1.6 < 1 && v < .55;
    const visage = (u / .62) ** 2 + ((v - .15) / .72) ** 2 < 1;
    if (!casque && !visage) continue;
    let l = 60 + (fbm(x * .08, y * .08, 3, 140) - .5) * 20;
    // modelé : la lumière vient d'en haut à droite
    l += (u * .4 - v * .5) * 40;
    if (visage) {
      // arcade, nez, bouche, yeux clos
      if (Math.abs(v + .12) < .025 && Math.abs(u) < .5) l -= 36;
      if (Math.abs(v + .08) < .02 && Math.abs(Math.abs(u) - .26) < .14) l -= 30;
      if (Math.abs(u) < .07 && v > -.08 && v < .3) l += u > 0 ? 30 : -20;
      if (Math.abs(v - .45) < .02 && Math.abs(u) < .22) l -= 34;
      if (casque && Math.abs((u / .62) ** 2 + ((v - .15) / .72) ** 2 - 1) < .08) l -= 40;
    } else {
      // crête et rivets du casque
      if (Math.abs(u) < .04 && v < -.2) l += 40;
      if (Math.abs(v + .5) < .03) l -= 30;
    }
    l *= .85 + lumF(x, y) * .6;
    t.px[y * W + x] = ROCHE.tramer(l * 1.02, l * .94, l * 1.08, x, y, 2);
  }
  // un soleil gravé sur le front du casque
  for (let a = 0; a < 8; a++) { const an = a * Math.PI / 4; for (let s = 6; s < 10; s++) t.pt(Math.round(cx + Math.cos(an) * s), Math.round(cy - 66 + Math.sin(an) * s), C.o3); }
  balayerDisque(cx, cy - 66, 4, (y, a, b) => { for (let x = a; x <= b; x++) t.pt(x, y, C.o4); });
  // neige posée sur le casque
  for (let x = 1080; x < 1258; x++) {
    const u = (x - cx) / 90, y = Math.round(cy - 100 * Math.sqrt(Math.max(0, 1 - u * u)) / Math.sqrt(1.6));
    const h = 2 + Math.round(fbm(x * .1, 0, 2, 141) * 4);
    for (let k = 0; k < h; k++) t.pt(x, y - k + 1, k === h - 1 ? C.w7 : C.w6);
  }
}

// ---------------------------------------------------------------------------
// Monolithes, portiques et bannières, bouclier et lances
// ---------------------------------------------------------------------------
const PORTIQUES = [{ xa: 150, xb: 296, y0: 96, poutre: 106 }, { xa: 1800, xb: 1946, y0: 108, poutre: 118 }];
const BANNIERES = [{ x: 172, L: 34, H: 100, p: 0 }, { x: 236, L: 34, H: 92, p: 0 }, { x: 1822, L: 34, H: 96, p: 1 }, { x: 1886, L: 34, H: 88, p: 1 }];
function monolithe(t, mx, y0, l = 11) {
  for (let y = y0; y < SOL + 6; y++) for (let x = mx - l; x <= mx + l; x++) {
    const u = (x - mx) / l;
    const haut = y0 + Math.round(Math.abs(u) * 6);
    if (y < haut) continue;
    let v = 64 + (1 - u * u) * 30 + u * 18 + (fbm(x * .1, y * .06, 3, 55 + mx) - .5) * 26;
    if ((y - y0) % 30 < 2) v -= 26;
    v *= .8 + lumF(x, y) * .7 + lumR(x, y) * .5;
    let c = ROCHE.tramer(v, v * .92, v * 1.08, x, y, 2);
    if (Math.abs(u) > .9 || y === haut) c = y === haut ? C.w6 : C.r1;
    t.pt(x, y, c);
  }
  if (l < 11) { for (let x = mx - l + 1; x <= mx + l - 1; x++) t.pt(x, y0 + Math.round(Math.abs(x - mx) / l * 6) - 1, C.w7); return; }
  const gy = y0 + 54;
  balayerDisque(mx, gy, 5, (y, a, b) => { t.pt(a, y, C.r1); t.pt(b, y, C.r1); });
  for (let a = 0; a < 8; a++) { const an = a * Math.PI / 4; t.pt(Math.round(mx + Math.cos(an) * 8), Math.round(gy + Math.sin(an) * 8), C.r1); }
  t.ligne(mx - 6, gy + 30, mx + 6, gy + 46, C.r1); t.ligne(mx + 6, gy + 30, mx - 6, gy + 46, C.r1);
  balayerDisque(mx, gy + 68, 5, (y, a, b) => { for (let x = a; x <= b; x++) if (Math.hypot(x - mx - 2, y - gy - 67) > 4) t.pt(x, y, C.r1); });
  for (let x = mx - l + 1; x <= mx + l - 1; x++) t.pt(x, y0 + Math.round(Math.abs(x - mx) / l * 6) - 1, C.w7);
}
function peindrePortiques(t) {
  for (const P of PORTIQUES) {
    const { xa, xb, y0, poutre } = P;
    monolithe(t, xa, y0); monolithe(t, xb, y0);
    for (let y = poutre; y < poutre + 8; y++) for (let x = xa - 22; x <= xb + 22; x++) {
      const v = y === poutre ? 120 : y === poutre + 7 ? 26 : 70 + ((x * 5 + y * 3) % 17 === 0 ? -30 : 0);
      t.pt(x, y, BOIS.tramer(v * 1.1, v * .8, v * .55, x, y, 2));
    }
    for (const mx of [xa, xb]) for (let k = 0; k < 4; k++) { t.vl(mx - 9 + k * 6, poutre - 1, poutre + 8, C.t1); t.vl(mx - 8 + k * 6, poutre - 1, poutre + 8, C.o2); }
    for (let x = xa - 22; x <= xb + 22; x++) t.pt(x, poutre - 1, hacher(x, 0, 56) < .7 ? C.w6 : C.w5);
  }
  // lances et bouclier rond contre le premier portique
  const xb = PORTIQUES[0].xb;
  t.ligne(xb + 18, SOL + 2, xb + 4, 120, C.t3); t.ligne(xb + 19, SOL + 2, xb + 5, 120, C.t1);
  t.ligne(xb + 24, SOL + 2, xb + 30, 126, C.t3); t.ligne(xb + 25, SOL + 2, xb + 31, 126, C.t1);
  for (const [px, py] of [[xb + 4, 120], [xb + 30, 126]]) balayerPoly([[px - 3, py + 2], [px, py - 12], [px + 3, py + 2]], (y, a, b) => { for (let x = a; x <= b; x++) t.pt(x, y, x <= px ? C.w6 : C.r5); });
  balayerDisque(xb + 22, 222, 18, (y, a, b) => {
    for (let x = a; x <= b; x++) {
      const d = Math.hypot(x - xb - 22, y - 222);
      let c = d > 16 ? C.o2 : d > 14 ? C.o4 : (x - xb - 22) + (y - 222) < -6 ? C.b4 : C.b3;
      if (d < 5) c = d < 3 ? C.o5 : C.o3;
      if (Math.abs(x - xb - 22) < 1.5 && d < 14) c = C.o3;
      t.pt(x, y, c);
    }
  });
  // pierres levées sur la corniche ouverte
  for (const [mx, y0, l] of [[540, 196, 7], [640, 210, 6], [1460, 200, 7]]) monolithe(t, mx, y0, l);
}

// ---------------------------------------------------------------------------
// La porte de pierre du sommet (un trilithe) et son escalier dans la lumière
// ---------------------------------------------------------------------------
const PORTE = { x0: 2190, x1: 2270, y0: 112, y1: SOL };
function peindrePorte(t) {
  const P = PORTE;
  for (let y = P.y0; y < P.y1; y++) for (let x = P.x0; x < P.x1; x++) {
    const p = (y - P.y0) / (P.y1 - P.y0);
    const m = (Math.pow(1 - p, 1.6) * 12) % 1;
    let v = 60 + p * 40;
    const neigeM = m < .3;
    if (neigeM) v = 140 + p * 60; else if (m > .85) v *= .6;
    v += Math.exp(-(((x - RAYON.x) / 22) ** 2)) * 90 * (1 - p * .5);
    t.px[y * W + x] = neigeM ? NEIGE.tramer(v * .72, v * .8, v, x, y, 2) : ROCHE.tramer(v * .8, v * .84, v * 1.2, x, y, 2);
  }
  const bloc = (x0, y0, x1, y1, graine) => {
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
      const e = Math.min(x - x0, x1 - 1 - x, y - y0, y1 - 1 - y);
      let v = 70 + (fbm(x * .08, y * .08, 3, graine) - .5) * 30 + (hacher(Math.floor(y / 24), graine, 44) - .5) * 14;
      if ((y - y0) % 24 === 0 && y > y0) v = 30;
      if (x > x1 - 5) v *= .6;
      if (x < x0 + 2 || y < y0 + 2) v += 34;
      v *= .85 + lumF(x, y) * .6 + lumR(x, y) * .6;
      t.pt(x, y, e === 0 ? C.k : ROCHE.tramer(v * 1.02, v * .92, v * 1.05, x, y, 2));
    }
  };
  bloc(2160, 112, 2190, SOL + 4, 45);
  bloc(2270, 112, 2300, SOL + 4, 46);
  bloc(2146, 86, 2314, 112, 47);
  for (let x = 2144; x < 2316; x++) { const h = 2 + Math.round(fbm(x * .1, 0, 2, 48) * 4); for (let k = 0; k < h; k++) t.pt(x, 86 - k + 1, k === h - 1 ? C.w7 : C.w6); t.pt(x, 87, C.w4); }
  // glyphe du soleil et de la lune (inventé) sur le linteau
  const gx = 2230, gy = 99;
  for (let a = 0; a < 8; a++) { const an = a * Math.PI / 4; for (let s = 7; s < 11; s++) t.pt(Math.round(gx + Math.cos(an) * s), Math.round(gy + Math.sin(an) * s * .8), C.o4); }
  balayerDisque(gx, gy, 5, (y, a, b) => { for (let x = a; x <= b; x++) t.pt(x, y, x < gx ? C.o5 : C.o3); });
  for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { t.hl(gx + s * (24 + k * 20) - 4, gx + s * (24 + k * 20) + 4, gy + (k & 1 ? -3 : 3), C.r1); t.vl(gx + s * (24 + k * 20), gy - 6, gy + 6, C.r1); }
  for (const mx of [2175, 2285]) for (let k = 0; k < 4; k++) {
    const cy = 134 + k * 28;
    balayerDisque(mx, cy, 5, (y, a, b) => { for (let x = a; x <= b; x++) if (Math.hypot(x - mx - 2, y - cy + 1) > 4) t.pt(x, y, C.r1); });
  }
  for (const [lx, L] of [[2200, 20], [2214, 14], [2248, 18], [2262, 12]]) {
    t.vl(lx, 112, 112 + L, C.t2);
    balayerDisque(lx, 112 + L + 2, 2, (y, a, b) => { for (let x = a; x <= b; x++) t.pt(x, y, x <= lx ? C.o4 : C.o2); });
  }
}

// ---------------------------------------------------------------------------
// Les braseros : socle de pierre, vasque de bronze (le feu est dans image())
// ---------------------------------------------------------------------------
function peindreBraseros(t) {
  for (const B of BRASEROS) {
    const { x: bx, y: by } = B;
    for (const [w, ya, yb] of [[16, by + 12, by + 34], [12, by + 34, SOL - 6], [20, SOL - 6, SOL + 6]]) for (let y = ya; y < yb; y++) for (let x = bx - w; x <= bx + w; x++) {
      const u = (x - bx) / w;
      let v = 60 + (1 - u * u) * 30 - u * 14 + (fbm(x * .12, y * .1, 2, 61 + bx) - .5) * 20 + (y === ya ? 40 : 0);
      v *= .9 + Math.max(0, 1 - (y - by) / 70) * .8;
      t.pt(x, y, Math.abs(u) > .95 ? C.k : ROCHE.tramer(v * 1.15, v * .9, v * .9, x, y, 2));
    }
    for (let y = by; y < by + 13; y++) {
      const w = 26 - Math.round(Math.pow((y - by) / 13, 1.6) * 14);
      for (let x = bx - w; x <= bx + w; x++) {
        const u = (x - bx) / w;
        const v = 120 - u * 50 + (y === by ? 80 : 0) + ((y - by) === 5 ? -40 : 0);
        t.pt(x, y, Math.abs(u) > .95 ? C.k : BRONZE.tramer(v * 1.2, v * .85, v * .4, x, y, 2));
      }
    }
    balayerEllipse(bx, by, 24, 3, (y, a, b) => { for (let x = a; x <= b; x++) t.pt(x, y, C.f2); });
  }
}

// ---------------------------------------------------------------------------
// Le sol : neige ridée par le vent, sentier tassé qui serpente, dalles,
// flaques de lumière.
// ---------------------------------------------------------------------------
const sentierY = x => 420 + Math.sin(x * .0042) * 70 + Math.sin(x * .011) * 16;
const MARCHES = [];
function dansMarches(x) { for (const M of MARCHES) if (x >= M.x0 && x < M.x0 + M.n * 24) return M; return null; }
function peindreSol(t) {
  for (let y = BORD; y < H; y++) {
    const Z = solZ(y);
    for (let x = 0; x < W; x++) {
      const n = fbm(x * .008, Z * .09, 3, 71);
      let v = 160 + (n - .5) * 30 - lisse(SOL, H, y) * 30;
      const ride = Math.sin(Z * 1.6 + fbm(x * .01, Z * .06, 3, 72) * 8 + x * .004);
      if (ride > .96) v += 16; else if (ride < -.97) v -= 10;
      const ds = Math.abs(y - sentierY(x)) / (26 + (y - SOL) * .08);
      let pierre = false;
      if (ds < 1 && y > SOL + 4) {
        const kk = 1 - lisse(.7, 1, ds);
        v -= kk * 40;
        const dz = Math.floor(Z / 4.5), dx2 = Math.floor((x + dz * 13) / 40);
        if (kk > .6 && fbm(x * .03, Z * .5, 2, 73) > .62 && hacher(dx2, dz, 74) < .5) pierre = true;
      }
      if (y < SOL + 4) v += 30 - (y - BORD) * 4;
      if (pierre) {
        const vv = 60 + (fbm(x * .1, Z * 1.2, 2, 75) - .5) * 30;
        t.px[y * W + x] = ROCHE.tramer(vv, vv * .95, vv * 1.15, x, y, 2);
      } else t.px[y * W + x] = NEIGE.tramer(v * .76, v * .84, v * 1.04, x, y, 2.2);
    }
  }
  // les volées de marches : chaque marche, un nez de pierre éclairé (vertical,
  // il recule) et une contremarche sombre, de la neige dans les coins
  for (const M of MARCHES) for (let i = 0; i < M.n; i++) {
    const xs = M.x0 + i * 24;
    for (let y = BORD + 2; y < H; y++) for (let x = xs; x < xs + 24; x++) {
      const fx = x - xs;
      let v, c;
      if (fx < 4) { v = fx < 2 ? 120 : 90; c = ROCHE.tramer(v * 1.02, v * .95, v * 1.1, x, y, 2); }
      else if (fx < 10) { v = 36 + fx; c = ROCHE.tramer(v, v * .95, v * 1.15, x, y, 2); }
      else {
        const neige = fbm(x * .1, y * .05, 2, 76 + i) > .48 - (fx - 10) * .02;
        v = neige ? 160 + (fbm(x * .2, y * .2, 2, 77) - .5) * 30 : 66 + (fbm(x * .1, y * .1, 2, 78) - .5) * 20;
        c = neige ? NEIGE.tramer(v * .76, v * .84, v * 1.04, x, y, 2) : ROCHE.tramer(v, v * .95, v * 1.12, x, y, 2);
      }
      if ((y + i * 7) % 46 === 0 && fx > 4) c = C.r1;      // joints des dalles
      t.px[y * W + x] = c;
    }
  }
  for (let x = 0; x < W; x++) {
    const y = BORD + Math.round(Math.sin(x * .07) + fbm(x * .05, 3, 2, 76) * 2);
    if (dansMarches(x)) continue;
    t.pt(x, y, C.w7); t.pt(x, y + 1, C.w6); t.pt(x, y - 1, C.w4);
  }
  // traces de pas le long du sentier
  for (let x = 60; x < W - 60; x += 15) {
    if (dansMarches(x)) continue;
    const i = Math.round(x / 15), y = Math.round(sentierY(x) + (i & 1 ? 5 : -5));
    const s = 1 + (y - SOL) / 220;
    balayerEllipse(x, y, 2 * s, 1 * s, (yy, a, b) => { for (let xx = a; xx <= b; xx++) t.pt(xx, yy, yy > y ? C.w4 : C.w3); });
  }
  for (const B of BRASEROS) { halo(t, B.x, SOL + 40, 190, C.f4, .3, 2.2); }
  halo(t, RAYON.x, SOL + 30, 220, C.e2, .3, 2.2);
  halo(t, RAYON.x, SOL + 10, 90, C.e3, .3, 2.4);
  for (const B of BRASEROS) for (let y = SOL + 4; y < SOL + 30; y++) for (let x = B.x - 18; x <= B.x + 18; x++) t.teinte(x + Math.round((y - SOL) * .3), y, PAL, C.w1, .5 * (1 - (y - SOL) / 30));
}

// ---------------------------------------------------------------------------
// Premier plan : rochers enneigés, une stèle tombée
// ---------------------------------------------------------------------------
function rocher(t, P, graine, neigeHaut) {
  let ymin = Infinity; for (const [, y] of P) ymin = Math.min(ymin, y);
  balayerPoly(P, (y, a, b) => {
    for (let x = a; x <= b; x++) {
      const cx = Math.floor((x + y * .5) / 20), cy = Math.floor((y - x * .3) / 16);
      let v = 30 + (hacher(cx, cy, graine) - .5) * 20 + (fbm(x * .08, y * .08, 3, graine + 1) - .5) * 20 + (x - a) / Math.max(1, b - a) * 20;
      const neige = y - ymin < neigeHaut + (fbm(x * .1, 0, 2, graine + 2) - .5) * 10;
      if (neige) v = 170 + (fbm(x * .2, y * .2, 2, graine + 3) - .5) * 30 - (y - ymin) * 2;
      t.pt(x, y, neige ? NEIGE.tramer(v * .76, v * .84, v * 1.04, x, y, 2) : ROCHE.tramer(v * .9, v * .86, v * 1.15, x, y, 2));
    }
  });
  for (let i = 0; i < P.length; i++) { const [ax, ay] = P[i], [bx, by] = P[(i + 1) % P.length]; t.ligne(ax, ay, bx, by, ay < ymin + neigeHaut ? C.w4 : C.k); }
}
function peindrePremierPlan(t) {
  rocher(t, [[0, 600], [0, 486], [30, 470], [72, 478], [104, 506], [122, 552], [130, 600]], 81, 12);
  rocher(t, [[1180, 600], [1192, 530], [1214, 498], [1250, 490], [1280, 520], [1292, 600]], 82, 12);
  rocher(t, [[W, 600], [W, 456], [W - 30, 450], [W - 68, 470], [W - 90, 512], [W - 102, 560], [W - 108, 600]], 83, 14);
  balayerPoly([[150, 372], [246, 352], [256, 372], [160, 394]], (y, a, b) => {
    for (let x = a; x <= b; x++) {
      let v = 70 + (fbm(x * .1, y * .1, 2, 85) - .5) * 26 - (y - 352) * .8;
      v *= .85 + lumF(x, y) * .6;
      t.pt(x, y, ROCHE.tramer(v, v * .92, v * 1.08, x, y, 2));
    }
  });
  t.ligne(150, 372, 246, 352, C.w6); t.ligne(160, 394, 256, 372, C.k);
  for (let k = 0; k < 5; k++) { const x = 172 + k * 16, y = 372 - Math.round(k * 3.5); balayerDisque(x, y, 3, (yy, a, b) => { t.pt(a, yy, C.r1); t.pt(b, yy, C.r1); }); }
  for (let x = 140; x < 270; x++) { const y = 392 - Math.round((x - 140) * .21) + Math.round(fbm(x * .1, 2, 2, 86) * 4); for (let k = 0; k < 4; k++) t.pt(x, y + k, k === 0 ? C.w7 : C.w6); }
}

// ---------------------------------------------------------------------------
// Ce qui bouge
// ---------------------------------------------------------------------------
function etoiles(t, temps) {
  const f = Math.floor(temps * 8);
  for (let i = 0; i < ETOILES.length; i += 3) {
    const [x, y, , ph, grosse] = ETOILES[i];
    if (!MASQUE_CIEL[y * W + x]) continue;
    const v = Math.sin(temps * (1.5 + (i % 7) * .3) + ph);
    if (v < -.6) t.pt(x, y, C.n3);
    else if (v > .85 && grosse) { t.pt(x - 2, y, C.e1); t.pt(x + 2, y, C.e1); t.pt(x, y - 2, C.e1); t.pt(x, y + 2, C.e1); t.pt(x, y, C.e3); }
    else if (v > .9 && hacher(i, f, 91) < .5) t.pt(x, y, C.e3);
  }
  // deux étoiles filantes décalées
  for (let s = 0; s < 2; s++) {
    const per = 6.1 + s * 2.3, cyc = Math.floor(temps / per), u = temps - cyc * per;
    if (u > .7) continue;
    const x0 = s * 1200 + 100 + hacher(cyc, s, 92) * 900, y0 = 10 + hacher(cyc, 1 + s, 92) * 70;
    const q = u / .7;
    for (let k = 0; k < 40; k++) {
      const d = q * 200 - k * 1.6;
      if (d < 0) continue;
      const x = Math.round(x0 + d), y = Math.round(y0 + d * .32);
      if (x < 0 || x >= W || y < 0 || y >= 250 || !MASQUE_CIEL[y * W + x]) continue;
      t.pt(x, y, k < 3 ? C.e3 : k < 12 ? C.e2 : C.e1);
    }
  }
}
// Le rayon céleste : une colonne qui pulse et des grains de lumière qui
// descendent ; il passe derrière le linteau et retombe dans la porte.
function rayon(t, temps) {
  const k = .55 + .25 * Math.sin(temps * 2.2) + .1 * Math.sin(temps * 7.1);
  const fr = Math.floor(temps * 20);
  for (let y = 0; y < RAYON.y1; y++) {
    if (y >= 80 && y < 112) continue;                         // le linteau
    const dedans = y >= 112;
    for (let dx = -10; dx <= 10; dx++) {
      const x = RAYON.x + dx, i = y * W + x;
      if (!dedans && !MASQUE_CIEL[i]) continue;
      const a = Math.abs(dx);
      if (a <= 1) { t.px[i] = C.e3; continue; }
      const kk = k * (1 - a / 11) * (a < 4 ? 1 : ((y + fr + dx) % 5 < 3 ? .8 : .4));
      if (kk > .06) t.teinte(x, y, PAL, a < 5 ? C.e2 : C.e1, kk);
    }
  }
  for (let i = 0; i < 24; i++) {
    const q = ((temps * .35 + hacher(i, 0, 93)) % 1);
    const y = Math.round(q * RAYON.y1), x = Math.round(RAYON.x + (hacher(i, 1, 93) - .5) * 26 + Math.sin(temps * 2 + i) * 3);
    if (y >= 80 && y < 112) continue;
    if (y < 80 && !MASQUE_CIEL[y * W + x]) continue;
    t.pt(x, y, i & 1 ? C.e3 : C.e2);
  }
}
function nuages(t, temps) {
  const dec = Math.floor(temps * 6) % W;
  for (let y = NY0; y < NY1; y++) {
    for (let x = 0; x < W; x++) {
      const i = y * W + x;
      if (!MASQUE_N[i]) continue;
      const ry = y - NY0 - pente(x);
      let sx = x + dec; if (sx >= W) sx -= W;
      const j = ry * W + sx;
      t.px[i] = ry >= 0 && NUAGES_A[j] ? NUAGES[j] : DESSOUS_N[i];
    }
  }
}
function motifBanniere(u, v) {
  if (u < .1 || u > .9) return 3;
  const cx = .5, cy = .34;
  const d = Math.hypot(u - cx, (v - cy) * 2.9);
  if (d < .14) return 1;
  if (d < .2 && d > .17) return 2;
  const an = Math.atan2((v - cy) * 2.9, u - cx);
  if (d > .22 && d < .34 && Math.abs(Math.sin(an * 4)) > .92) return 1;
  const d2 = Math.hypot(u - .5, (v - .66) * 2.9), d3 = Math.hypot(u - .56, (v - .63) * 2.9);
  if (d2 < .2 && d3 > .19) return 1;
  if (v > .84 && v < .87) return 2;
  return 0;
}
function bannieres(t, temps) {
  for (let b = 0; b < BANNIERES.length; b++) {
    const B = BANNIERES[b], y0 = PORTIQUES[B.p].poutre + 8;
    for (let j = 0; j < B.H; j++) {
      const v = j / B.H;
      const ph = temps * 5.5 + b * 2 - j * .09;
      const dx = Math.round((Math.sin(ph) * 5 + 6) * v * v + Math.sin(ph * 1.7) * v);
      const pli = Math.cos(ph);
      for (let i = 0; i < B.L; i++) {
        const u = i / (B.L - 1);
        if (v > .9 && ((i >> 1) & 1) && v > .9 + hacher(i, b, 93) * .1) continue;
        if (v > .96 && hacher(i, b, 94) < .5) continue;
        const m = motifBanniere(u, v);
        const ombre = pli < -.3 && u > .5 || pli > .3 && u < .4;
        let c = m === 1 ? (ombre ? C.o3 : C.o4) : m === 2 ? C.o2 : m === 3 ? C.b1 : (ombre ? C.b2 : C.b3);
        if (m === 0 && !ombre && u < .3 && pli > .6) c = C.b4;
        t.pt(B.x + i + dx, y0 + j, c);
      }
    }
  }
}
function feu(t, temps, B, graine) {
  const f = Math.floor(temps * 14);
  const { x: bx, y: by } = B;
  for (let k = -20; k <= 20; k++) {
    const prof = Math.pow(Math.max(0, 1 - (k / 21) ** 2), .7);
    const h = Math.round(prof * 34 * (.65 + hacher(k >> 1, f, graine) * .6));
    for (let j = 0; j < h; j++) {
      const q = j / Math.max(1, h);
      const x = bx + k + Math.round(Math.sin(temps * 9 + j * .3 + k) * q * 2);
      t.pt(x, by - 1 - j, q < .25 && Math.abs(k) < 10 ? C.f6 : q < .45 ? C.f5 : q < .7 ? C.f4 : q < .9 ? C.f3 : C.f2);
    }
  }
  for (let i = 0; i < 4; i++) {
    const q = (temps * 2.2 + i * .27 + hacher(i, 0, graine)) % 1;
    const x = Math.round(bx + (hacher(i, Math.floor(temps * 2.2 + i * .27), graine + 1) - .5) * 24), y = Math.round(by - 30 - q * 20);
    if (q < .8) { t.pt(x, y, q < .4 ? C.f4 : C.f3); t.pt(x, y - 1, C.f3); t.pt(x, y + 1, C.f4); }
  }
  const k = .14 + .06 * Math.sin(temps * 11 + graine) + .04 * Math.sin(temps * 23);
  for (let y = by - 50; y < by + 80; y += 2) for (let x = bx - 76; x <= bx + 76; x += 2) {
    const d = Math.hypot(x - bx, (y - by + 10) * 1.2) / 76;
    if (d < 1 && d > .25) t.teinte(x + ((y >> 1) & 1), y, PAL, C.f4, k * (1 - d));
  }
}
function braises(t, temps) {
  for (let b = 0; b < BRASEROS.length; b++) {
    const B = BRASEROS[b];
    for (let i = 0; i < 14; i++) {
      const per = 1.6 + hacher(i, b, 95) * 1.6, q = ((temps / per) + hacher(i, b, 96)) % 1;
      const x = Math.round(B.x + (hacher(i, b, 97) - .5) * 20 + q * (60 + hacher(i, b, 98) * 90) + Math.sin(temps * 4 + i) * 4);
      const y = Math.round(B.y - 20 - q * (90 + hacher(i, b, 99) * 60));
      t.pt(x, y, q < .3 ? C.f5 : q < .7 ? C.f4 : C.f3);
    }
  }
}
// La neige soufflée de gauche à droite, à trois profondeurs, et des voiles
// de poudre qui rasent le sol.
const FLOCONS = [];
for (let i = 0; i < 560; i++) {
  const p = hacher(i, 0, 101);
  FLOCONS.push({ y: hacher(i, 1, 101) * H, v: 160 + p * 380, L: p < .5 ? 1 : p < .85 ? 3 : 6, ph: hacher(i, 2, 101), c: p < .5 ? C.w5 : p < .85 ? C.w6 : C.w7, oz: 8 + hacher(i, 3, 101) * 20 });
}
function neige(t, temps) {
  for (const F of FLOCONS) {
    const x0 = ((temps * F.v + F.ph * (W + 100)) % (W + 100)) - 50;
    const y = Math.round(F.y + Math.sin(temps * 1.3 + F.ph * 20) * F.oz + (x0 % 960) * .08) % H;
    for (let k = 0; k < F.L; k++) t.pt(Math.round(x0 - k), y, k === 0 ? F.c : C.w5);
  }
  for (let v = 0; v < 14; v++) {
    const yb = SOL + 30 + (v % 6) * 52 + Math.round(hacher(v, 0, 102) * 30);
    const xc = ((temps * (140 + (v % 5) * 20) + hacher(v, 1, 102) * (W + 440)) % (W + 440)) - 220;
    for (let y = yb - 4; y <= yb; y++) for (let x = Math.max(0, Math.floor(xc - 90)); x < Math.min(W, xc + 90); x++) {
      if ((x + y) & 1) continue;
      const d = Math.abs(x - xc) / 90, n = Math.sin(x * .2 - temps * 8 + y) * .5 + .5;
      const k = (1 - d) * (1 - (yb - y) / 5) * .45 * n;
      if (k > .08) t.teinte(x, y, PAL, C.w7, k);
    }
  }
}
const CRISTAUX = [];
for (let i = 0; i < 240; i++) CRISTAUX.push([Math.floor(hacher(i, 0, 103) * W), SOL + 8 + Math.floor(hacher(i, 1, 103) * (H - SOL - 10)), hacher(i, 2, 103) * 6.3]);
function cristaux(t, temps) {
  for (const [x, y, ph] of CRISTAUX) {
    const v = Math.sin(temps * 2.4 + ph * 3);
    if (v > .85) { t.pt(x, y, C.e3); if (v > .96) { t.pt(x - 1, y, C.w7); t.pt(x + 1, y, C.w7); t.pt(x, y - 1, C.w7); } }
  }
}

let FOND = null;
function peindreFond() {
  const t = new Toile(W, H);
  peindreCiel(t);
  peindreCimes(t);
  const ciel = new Uint32Array(t.px);
  // la mer de nuages, à l'arrêt, puis ce qu'il y a dessous
  creerNuages();
  DESSOUS_N = new Uint32Array(t.px);
  for (let y = NY0; y < NY1; y++) for (let x = 0; x < W; x++) {
    const ry = y - NY0 - pente(x);
    if (ry >= 0 && NUAGES_A[ry * W + x]) t.px[y * W + x] = NUAGES[ry * W + x];
  }
  const avant = new Uint32Array(t.px);
  peindreSol(t);
  roche(t, ROC_G, 51);
  for (let x = 0; x < 60; x++) { const h = 3 + Math.round(fbm(x * .1, 1, 2, 54) * 4); for (let k = 0; k < h; k++) t.pt(x, Math.round(58 + Math.abs(x - 26) * .3) - k + 2, k === h - 1 ? C.w7 : C.w6); }
  roche(t, FALAISE, 41);
  peindreRelief(t);
  roche(t, FALAISE2, 61);
  peindrePorte(t);
  peindrePortiques(t);
  peindreBraseros(t);
  for (const B of BRASEROS) halo(t, B.x, B.y, 150, C.f4, .2, 1);
  halo(t, RAYON.x, 180, 150, C.e2, .2, 1);
  peindrePremierPlan(t);
  // assombrir le bas (pas de vignette sur les côtés : la caméra défile)
  for (let y = 440; y < H; y++) { const k = lisse(440, 640, y) * .5; for (let x = 0; x < W; x++) t.teinte(x, y, PAL, C.n0, k); }
  MASQUE_N = new Uint8Array(W * H);
  for (let y = NY0; y < NY1; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (t.px[i] === avant[i]) MASQUE_N[i] = 1; }
  // le ciel encore libre (étoiles, rayon) : rien n'a été peint par-dessus
  MASQUE_CIEL = new Uint8Array(W * H);
  for (let y = 0; y < 250; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, ry = y - NY0 - pente(x);
    const sousNuage = ry >= 0 && ry < NH && NUAGES_A[ry * W + x];
    if (t.px[i] === ciel[i] && !sousNuage) MASQUE_CIEL[i] = 1;
  }
  FOND = t;
}

export function creer() {
  if (!FOND) peindreFond();
  const t = new Toile(W, H);
  function image(temps) {
    t.copier(FOND);
    nuages(t, temps);
    etoiles(t, temps);
    rayon(t, temps);
    bannieres(t, temps);
    for (let b = 0; b < BRASEROS.length; b++) feu(t, temps, BRASEROS[b], 111 + b * 7);
    braises(t, temps);
    neige(t, temps);
    cristaux(t, temps);
    return t;
  }
  return { image };
}
