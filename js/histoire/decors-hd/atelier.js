// ---------------------------------------------------------------------------
// L'ATELIER — chapitre 9, salle 6 : le boss TORBJARIO FÉLISTEVE (tourelles,
// murs de blocs, saut-écrasement, marteau qui répare). L'atelier-forge.
//
// LUMIÈRE (déclarée d'abord) :
//  - la FORGE, à gauche : un foyer de briques où le charbon rougeoie, qui
//    respire au rythme du soufflet ; tout le coin est orangé ;
//  - le CREUSET de métal en fusion à côté de l'enclume, jaune vif ;
//  - la MEULE de l'établi : une gerbe d'étincelles, par à-coups ;
//  - la SOUDURE : un éclair blanc-bleu intermittent derrière l'établi ;
//  - le reste : la pénombre violette de la station.
//
// MATIÈRES : briques réfractaires noircies, fonte de l'enclume, cuivre et
// acier des tuyaux, manomètres de laiton, bois gras de l'établi, outils
// pendus au panneau, blocs cubiques empilés (terre et herbe, pierre,
// planches, minerai d'or, caisse BOUM), tôles du sol couvertes de suie.
//
// CE QUI BOUGE : le feu de la forge (flammes, braises qui montent dans la
// hotte), le soufflet, le métal du creuset qui bouillonne, la meule qui tourne
// et ses étincelles, l'éclair de soudure, les aiguilles des manomètres, la
// vapeur d'une vanne qui fuit, le chenillard rouge de la presse.
//
// Plan : forge x 60-260, enclume x 300-370, creuset x 400-450, établi x
// 540-760, blocs x 790-930. Le sol reste dégagé.
// ---------------------------------------------------------------------------
import { W, H, PAL, C, UMBRA, ACIER, ACIER_CHAUD, BRIQUE, BOIS, OR, ROUGE, FEU, CREME, VERT, lumiere, rangs, reflets, vueEspace, flaque, salir, cable, forme, texte, halo, gresille, ombrePied, ombreSol,
  embleme, Toile, fbm, hacher, lisse, bayer, calque, champ, fumee } from './hydre.js';

export const BORNES = [50, 262, 910, 588];
export const SORTIE = [870, 300, 960, 520];
export const OBSTACLES = [];

const SOL = 250, FORGE = [160, 196], CREUSET = [426, 226], MEULE = [600, 152];
const L = lumiere([.3, .26, .38], [.44, .4, .52], [
  { x: 160, y: 190, rx: 220, ry: 150, c: [1.25, .55, .2], k: 1.0, fy: 330, frx: 300, fry: 150, kf: 1.1 },
  { x: 426, y: 220, rx: 90, ry: 80, c: [1.2, .8, .25], k: .7, fy: 290, frx: 120, fry: 50, kf: .7 },
  { x: 650, y: 120, rx: 160, ry: 120, c: [.8, .8, 1.0], k: .4, fy: 300, frx: 160, fry: 60, kf: .35 },
  { x: 860, y: 140, rx: 120, ry: 130, c: [.7, .55, 1.0], k: .35 },
]);
const acier = (v, x, y, dur = 2) => L.mur(ACIER, v, v * .96, v * 1.08, x, y, dur);

function peindreMur(t) {
  for (let y = 0; y < SOL; y++) for (let x = 0; x < W; x++) {
    let v, c;
    if (y < 34) {
      // les gros tuyaux du plafond : un d'acier, un de cuivre
      if (y >= 6 && y <= 16) { const u = (y - 11) / 5; v = 60 + (1 - u * u) * 120 - u * 40; c = acier(v, x, y); }
      else if (y >= 20 && y <= 28) { const u = (y - 24) / 4; v = 60 + (1 - u * u) * 130 - u * 40; c = L.mur(OR, v * 1.1, v * .6, v * .35, x, y); }
      else c = L.mur(UMBRA, 20, 16, 30, x, y);
      if (x % 110 < 5 && y > 4 && y < 30) c = acier(x % 110 === 0 ? 150 : 60, x, y);
    } else {
      // tôles d'Umbra, épaisses, couvertes de suie près de la forge
      const jx = x % 72, jy = (y - 34) % 54;
      v = 66 + (hacher(Math.floor(x / 72), Math.floor((y - 34) / 54), 1200) - .5) * 10 + (fbm(x * .04, y * .04, 3, 1201) - .5) * 8;
      if (jx === 0 || jy === 0) v = 22; else if (jx === 1 || jy === 1) v += 22;
      if ((jx === 5 || jx === 66) && (jy === 5 || jy === 48)) v += 50;
      v -= Math.max(0, 1 - Math.hypot((x - 160) / 260, (y - 60) / 160)) * 40;       // la suie
      if (y > SOL - 14) v *= .7;
      const o = L.lire(false, x, y), l = (o.r + o.g + o.b) / 3;
      c = UMBRA.tramer(v * .8 * l, v * .64 * l, v * 1.08 * l, x, y, 2);
    }
    t.px[y * W + x] = c;
  }
  // les tuyaux qui descendent le long du mur, avec manomètres
  for (const [x0, cuivre] of [[476, true], [492, false], [778, true]]) {
    for (let y = 28; y < SOL; y++) for (let x = x0; x < x0 + 9; x++) {
      const u = (x - x0 - 4) / 4.5, v = 60 + (1 - u * u) * 120 - u * 40;
      t.px[y * W + x] = cuivre ? L.mur(OR, v * 1.1, v * .6, v * .35, x, y) : acier(v, x, y);
      if ((y - 28) % 60 < 4) t.px[y * W + x] = acier(y % 60 < 1 ? 160 : 80, x, y);
    }
  }
  for (const [cx, cy] of MANOS) forme(t, cx - 9, cy - 9, cx + 9, cy + 9, (x, y) => { const d = Math.hypot(x - cx, y - cy); return d > 9 ? 0 : d > 7 ? C.o4 : C.q4; }, C.o1);
  // la vanne qui fuit
  forme(t, 772, 70, 794, 80, (x, y) => (y < 73 ? C.r5 : C.r3));
  texte(t, 'ATELIER', 300, 52, C.u6, 2, C.u1);
  embleme(t, 284, 58, 1, C.u5, C.u1);
}
// le hublot de l'atelier : un astéroïde-lune qui tourne, et l'espace qui défile
const HUB = { x: 384, y: 128, r: 48 };
const dansHub = (x, y) => Math.hypot(x - HUB.x, y - HUB.y) < HUB.r - 7;
const VUE = vueEspace({ x0: HUB.x - HUB.r, y0: HUB.y - HUB.r, x1: HUB.x + HUB.r, y1: HUB.y + HUB.r, garder: dansHub, graine: 1220, neb: 'rouge', n: 50, vit: 3,
  planete: { x: HUB.x - 10, y: HUB.y + 22, r: 34, type: 'gaz', vit: 1.2, graine: 1221 }, lune: { x: HUB.x + 24, y: HUB.y - 22, r: 8, graine: 1222 } });
function peindreHublot(t) {
  VUE.peindre(t);
  forme(t, HUB.x - HUB.r, HUB.y - HUB.r, HUB.x + HUB.r, HUB.y + HUB.r, (x, y) => {
    const d = Math.hypot(x - HUB.x, y - HUB.y); if (d > HUB.r || d < HUB.r - 7) return 0;
    const a = Math.atan2(y - HUB.y, x - HUB.x), boulon = d > HUB.r - 5 && d < HUB.r - 2 && Math.abs(Math.sin(a * 5)) > .96;
    return boulon ? C.o5 : L.mur(OR, 150 - Math.cos(a + .8) * 70, 90 - Math.cos(a + .8) * 40, 50, x, y);
  });
  for (let k = -20; k < 20; k++) { const x = HUB.x - 16 + k, y = HUB.y - 24 + k; if (dansHub(x, y) && (k + 40) % 11 < 5) t.teinte(x, y, PAL, C.q4, .28); }
}
const MANOS = [[484, 96], [484, 150], [782, 120]];
function peindreForge(t) {
  // la hotte de briques et le foyer voûté
  forme(t, 60, 34, 260, 248, (x, y) => {
    const hotte = 34 + (y - 34), larg = Math.min(100, 50 + (y - 34) * .55);
    if (Math.abs(x - 160) > larg) return 0;
    void hotte;
    const ry = Math.floor(y / 9), bx = (x + (ry & 1) * 9) % 18, by = y % 9;
    let v = 80 + (hacher(Math.floor((x + (ry & 1) * 9) / 18), ry, 1202) - .5) * 36 + (fbm(x * .05, y * .05, 2, 1215) - .5) * 30;
    if (bx === 0 || by === 0) v = 30;
    v -= Math.max(0, 150 - y) * .45;                                                    // la suie monte
    v -= Math.max(0, Math.abs(x - 160) - larg + 14) * 2;
    return L.mur(BRIQUE, v * .95, v * .55, v * .44, x, y, 1.6);
  });
  // la bouche du foyer (le feu est animé), le charbon
  forme(t, 102, 160, 218, 232, (x, y) => {
    const u = (x - 160) / 58, arc = 160 + (1 - Math.sqrt(Math.max(0, 1 - u * u))) * 30;
    if (y < arc) return 0;
    return y > 214 ? ((x * 7 + y * 3) % 11 < 4 ? C.f2 : C.f1) : C.k;
  }, C.r1);
  // le soufflet de cuir
  forme(t, 222, 200, 262, 226, (x, y) => (y < 204 ? BOIS.tramer(140, 80, 40, x, y) : (x - 222) % 6 < 3 ? C.b3 : C.b2));
}
function peindreEnclume(t) {
  forme(t, 296, 200, 376, 214, (x, y) => (y < 203 ? acier(190, x, y) : x < 312 && y > 208 ? 0 : acier(110 - (x - 300) * .3, x, y)));
  forme(t, 316, 214, 356, 236, (x, y) => acier(70 + (x < 320 ? 40 : 0), x, y));
  forme(t, 304, 236, 368, 250, (x, y) => acier(y < 238 ? 120 : 60, x, y));
  // le marteau posé dessus
  forme(t, 330, 186, 350, 198, (x, y) => (y < 189 ? C.m7 : C.m4));
  forme(t, 338, 198, 342, 199, () => C.b4);
  forme(t, 350, 190, 384, 194, (x) => (x > 380 ? C.b3 : C.b5));
  ombrePied(t, 304, 368, 251);
  // le creuset sur son brasero
  forme(t, CREUSET[0] - 22, 232, CREUSET[0] + 22, 250, (x, y) => ((x - 400) % 6 < 3 && y > 236 ? C.k : C.m3));
  forme(t, CREUSET[0] - 18, 206, CREUSET[0] + 18, 232, (x, y) => (Math.abs(x - CREUSET[0]) > 18 - (y - 206) * .25 ? 0 : x < CREUSET[0] - 8 ? C.m5 : C.m3));
}
function peindreEtabli(t) {
  // le panneau à outils perforé
  forme(t, 540, 60, 760, 160, (x, y) => ((x - 540) % 8 === 4 && (y - 60) % 8 === 4 ? C.b1 : L.mur(BOIS, 150, 110, 70, x, y)));
  // les outils pendus (silhouettes à la craie + l'outil)
  const outil = (x, y, type) => {
    if (type === 0) { forme(t, x - 2, y, x + 2, y + 34, (xx) => (xx === x - 2 ? C.b6 : C.b4)); forme(t, x - 8, y - 6, x + 8, y + 2, (xx, yy) => (yy < y - 3 ? C.m7 : C.m4)); }
    else if (type === 1) { forme(t, x - 2, y, x + 2, y + 30, (xx) => (xx === x - 2 ? C.m7 : C.m5)); forme(t, x - 6, y - 8, x + 6, y + 2, (xx, yy) => (Math.abs(xx - x) < 2 && yy < y - 2 ? 0 : C.m5)); }
    else { for (let k = 0; k < 30; k++) { t.pt(x - 6 + Math.round(k * .4), y + k, C.r4); t.pt(x + 6 - Math.round(k * .4), y + k, C.r4); } }
  };
  [[566, 76, 0], [598, 76, 1], [628, 74, 2], [664, 76, 1], [700, 72, 0], [732, 78, 2]].forEach(([x, y, k]) => outil(x, y, k));
  // l'établi
  forme(t, 530, 176, 770, 188, (x, y) => L.mur(BOIS, y < 179 ? 220 : 150, y < 179 ? 150 : 96, 60, x, y));
  for (const px of [540, 756]) forme(t, px - 4, 188, px + 4, 248, (x) => L.mur(BOIS, x < px ? 130 : 80, 70, 40, x, 200));
  forme(t, 544, 214, 752, 220, () => L.mur(BOIS, 110, 66, 40, 640, 216));
  // la meule (la roue tourne), l'étau, et une tourelle à moitié montée
  forme(t, MEULE[0] - 10, MEULE[1] + 8, MEULE[0] + 10, 176, (x) => (x < MEULE[0] - 6 ? C.m5 : C.m3));
  forme(t, 660, 160, 690, 176, (x, y) => (y < 164 ? C.m6 : C.m4));
  forme(t, 704, 136, 750, 176, (x, y) => {
    const d = Math.hypot(x - 724, y - 154);
    if (y > 168) return x % 6 < 3 ? C.m3 : C.m4;
    if (d < 15) return d < 5 ? C.c3 : d < 7 ? C.k : (x - 724 + y - 154 < -6 ? C.m6 : C.m4);
    if (y > 148 && y < 158 && x > 734) return C.m5;
    return 0;
  });
  // les copeaux au pied de l'établi
  for (let i = 0; i < 20; i++) t.pt(560 + Math.floor(hacher(i, 0, 1203) * 180), 246 + Math.floor(hacher(i, 1, 1203) * 4), C.o4);
  ombrePied(t, 530, 770, 249);
}
// les blocs cubiques empilés : chacun une petite texture de 16 × 16 agrandie ×2
function bloc(t, x0, y0, type) {
  for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++) {
    const h = hacher(i, j, 1204 + type * 7);
    let c;
    if (type === 0) c = j < 3 + (h < .3 ? 1 : 0) ? (h < .5 ? C.g3 : C.g4) : h < .3 ? C.b2 : h < .7 ? C.b3 : C.b4;          // terre et herbe
    else if (type === 1) c = h < .25 ? C.m3 : h < .75 ? C.m4 : C.m5;                                                        // pierre
    else if (type === 2) c = j % 4 === 3 ? C.b2 : (i + (j >> 2) * 5) % 16 === 0 ? C.b3 : h < .5 ? C.b5 : C.b6;            // planches
    else if (type === 3) c = h < .12 ? C.o5 : h < .2 ? C.o6 : h < .5 ? C.m3 : C.m4;                                         // minerai d'or
    else c = j > 4 && j < 11 ? (i > 2 && i < 13 ? C.q4 : C.r4) : h < .5 ? C.r4 : C.r5;                                     // la caisse BOUM
    if (i === 0 || j === 0) c = PAL.teinter(c, C.w, .25, i, j);
    if (i === 15 || j === 15) c = PAL.teinter(c, C.k, .4, i, j);
    t.rect(x0 + i * 2, y0 + j * 2, 2, 2, c);
  }
  if (type === 4) texte(t, 'BOUM', x0 + 8, y0 + 13, C.k, 1);
}
function peindreBlocs(t) {
  const pile = [[790, 218, 1], [822, 218, 0], [854, 218, 2], [886, 218, 1], [806, 186, 3], [838, 186, 1], [870, 186, 4], [822, 154, 2], [854, 154, 0], [838, 122, 3]];
  for (const [x, y, k] of pile) bloc(t, x, y, k);
  ombrePied(t, 790, 918, 251);
}
const RG = rangs(SOL, 10, 18);
function peindreSol(t) {
  for (let y = SOL; y < H; y++) {
    const k = RG.R[y], jy = RG.J[y], rh = RG.RH[y];
    for (let x = 0; x < W; x++) {
      const pw = 120, jx = x % pw, pk = k >> 2;
      let v = 92 + (hacher(Math.floor(x / pw), pk, 1205) - .5) * 12 + (((x >> 2) + (y >> 1)) % 5 === 0 && (x & 3) < 2 ? 8 : 0) + (fbm(x * .03, y * .07, 3, 1206) - .5) * 7;
      if (jx === 0 || (k % 4 === 3 && jy === rh - 1)) v *= .45; else if (jx === 1 || (k % 4 === 0 && jy === 0)) v += 14;
      if ((jx === 6 || jx === pw - 7) && k % 4 === 0 && jy === 2) v += 40;
      v -= Math.max(0, fbm(x * .01, y * .025, 2, 1207) - .55) * 30;
      v *= y - SOL < 12 ? .55 + .45 * (y - SOL) / 12 : 1;
      const o = L.lire(true, x, y), l = (o.r + o.g + o.b) / 3, w = Math.exp(-(((x - 170) / 250) ** 2) - (((y - 270) / 110) ** 2));
      let c = ACIER.tramer(v * l, v * l * .96, v * l * 1.08, x, y, 1.6);
      if (bayer(x, y) < w * .45) c = PAL.teinter(c, C.f3, .55, x, y);          // la lueur de la forge, tramée
      t.px[y * W + x] = c;
    }
  }
}

// ---- ce qui bouge -----------------------------------------------------------------
function feu(t, temps) {
  for (let x = 106; x < 214; x += 2) {
    const h = 10 + Math.abs(Math.sin(temps * 6 + x * .4)) * 16 + hacher(x, Math.floor(temps * 14), 1208) * 8;
    for (let k = 0; k < h; k++) {
      const y = 214 - k; if (y < 168) break;
      const xx = x + Math.round(Math.sin(temps * 10 + k * .3 + x) * k * .08);
      t.pt(xx, y, k < h * .25 ? C.f6 : k < h * .5 ? C.f5 : k < h * .75 ? C.f4 : C.f3);
    }
  }
  // les braises qui montent dans la hotte
  for (let i = 0; i < 10; i++) {
    const p = ((temps * .5 + hacher(i, 0, 1209)) % 1), x = Math.round(130 + hacher(i, 1, 1209) * 60 + Math.sin(p * 9 + i) * 8), y = Math.round(170 - p * 140);
    t.pt(x, y, p < .5 ? C.f5 : C.f3);
  }
  // le soufflet qui se gonfle et se vide
  const s = Math.sin(temps * 2) * 3;
  forme(t, 222, 204 - s, 262, 206, (x, y) => (y < 206 - s + 2 ? C.b5 : C.b3));
}
function creuset(t, temps) {
  const [cx] = CREUSET;
  for (let x = cx - 15; x <= cx + 15; x++) {
    const b = Math.sin(x * .7 + temps * 5) > .6 ? 1 : 0;
    t.pt(x, 208 - b, b ? C.f6 : C.f5); t.pt(x, 209, C.f4); t.pt(x, 210, C.f3);
  }
  if (Math.floor(temps * 2) % 3 === 0) { const x = cx - 8 + Math.floor(hacher(Math.floor(temps * 2), 0, 1210) * 16); t.pt(x, 204, C.f6); t.pt(x, 203, C.f5); }
}
function meule(t, temps) {
  const [cx, cy] = MEULE, a = temps * 18;
  forme(t, cx - 14, cy - 14, cx + 14, cy + 14, (x, y) => {
    const d = Math.hypot(x - cx, y - cy); if (d > 14) return 0;
    if (d < 3) return C.m7;
    const ang = Math.atan2(y - cy, x - cx) + a;
    return (Math.floor(ang * 3) & 1) ? C.m5 : C.m4;
  });
  // la gerbe d'étincelles, par à-coups (quand on y pose une pièce)
  const on = Math.sin(temps * 1.3) > 0;
  if (!on) return;
  for (let i = 0; i < 18; i++) {
    const p = ((temps * 2.2 + hacher(i, 0, 1211)) % 1), vx = -40 - hacher(i, 1, 1211) * 90, vy = -30 + hacher(i, 2, 1211) * 30;
    const x = Math.round(cx - 12 + vx * p), y = Math.round(cy + 6 + vy * p + 140 * p * p);
    if (y > SOL + 4) continue;
    t.pt(x, y, p < .3 ? C.f6 : p < .6 ? C.f5 : C.f3);
    if (p < .3) t.pt(x + 1, y, C.f5);
  }
  halo(t, cx - 12, cy + 6, 16, C.f5, .45);
}
function manos(t, temps) {
  MANOS.forEach(([cx, cy], i) => {
    const a = -2.2 + (Math.sin(temps * (1 + i * .4) + i) * .5 + .5) * 3 + hacher(i, Math.floor(temps * 10), 1212) * .15;
    for (let r = 0; r < 6; r++) t.pt(Math.round(cx + Math.cos(a) * r), Math.round(cy + Math.sin(a) * r), C.r4);
    t.pt(cx, cy, C.k);
  });
}
const VAP = champ(.06, 1213);
function vapeur(t, temps) {
  const fuit = (temps % 6) < 2.2;
  if (!fuit) return;
  fumee(t, PAL, VAP, [740, 30, 830, 90], -temps * 6, -temps * 40, .35, 1.6, C.q4, 1.2,
    (x, y) => { const p = (80 - y) / 50; return p < 0 ? 0 : 1.8 * Math.max(0, 1 - Math.abs(x - 790 + p * 14) / (4 + p * 26)) * (1 - p * .6); });
}

// un wagonnet chargé de blocs qui passe sur les rails, tout devant (de temps en temps)
function wagonnet(t, temps) {
  const per = 14, p = (temps % per) / 5; if (p >= 1) return;
  const x = Math.round(-60 + p * (W + 120)), y = 584;
  forme(t, x - 26, y - 26, x + 26, y, (xx, yy) => (yy < y - 22 ? C.m6 : (xx - x + 26) % 13 < 2 ? C.m3 : C.m4));
  for (const [dx, c1, c2] of [[-14, C.g3, C.b5], [8, C.o5, C.o3]]) forme(t, x + dx - 9, y - 40, x + dx + 9, y - 24, (xx, yy) => (yy < y - 36 ? c1 : c2));
  for (const dx of [-16, 16]) forme(t, x + dx - 6, y - 4, x + dx + 6, y + 8, (xx, yy) => { const d = Math.hypot(xx - x - dx, yy - y - 2); return d < 6 ? (Math.abs(Math.sin(Math.atan2(yy - y - 2, xx - x - dx) * 2 + temps * 14)) < .3 ? C.m6 : C.m2) : 0; });
}
let FOND = null, FOYER = null, SOUDURE = null;
function peindreFond() {
  const t = new Toile(W, H);
  peindreMur(t);
  peindreForge(t);
  peindreEnclume(t);
  peindreEtabli(t);
  peindreBlocs(t);
  peindreHublot(t);
  peindreSol(t);
  reflets(t, SOL, 44, .2);
  // la zone chaude de la forge, marquée au sol ; la suie, les copeaux, les boulons
  for (let x = 30; x < 300; x++) for (let y = 300; y < 306; y++) { const yy = y + Math.round(((x - 165) / 135) ** 2 * -30); if (fbm(x * .1, y, 2, 1223) > .35) t.px[yy * W + x] = (((x + y) >> 3) & 1) ? C.a2 : C.k; }
  salir(t, 0, SOL + 6, W, 584, 1224, { taches: .4, cible: C.m1, k: .4, eraflures: 40, grains: 350, clair: C.m6, fonce: C.k });
  for (let i = 0; i < 60; i++) { const a = hacher(i, 0, 1225) * 6.28, r = 20 + hacher(i, 1, 1225) * 60, x = Math.round(330 + Math.cos(a) * r), y = Math.round(272 + Math.sin(a) * r * .3); t.pt(x, y, C.m7); t.pt(x + 1, y, C.o4); }
  for (const [bx, by] of [[600, 280], [640, 292], [700, 286], [130, 560], [860, 560]]) forme(t, bx - 3, by - 2, bx + 3, by + 2, (x, y) => (Math.hypot(x - bx, (y - by) * 1.5) < 3 ? (x < bx ? C.m6 : C.m4) : 0));
  // les câbles du poste à souder qui serpentent depuis l'établi
  cable(t, [[700, 240], [720, 320], [900, 300], [960, 360]], [C.k, C.r2, C.r4]);
  cable(t, [[712, 240], [760, 300], [940, 340], [960, 420]], [C.k, C.m2, C.m4]);
  // les rails du wagonnet, tout devant
  for (let x = 0; x < W; x++) { t.px[586 * W + x] = C.m6; t.px[587 * W + x] = C.m3; t.px[596 * W + x] = C.m6; t.px[597 * W + x] = C.m3; if (x % 22 < 6) for (let y = 588; y < 596; y++) t.px[y * W + x] = (x % 22 < 1) ? C.b5 : C.b3; }
  FOND = t;
  // la respiration du foyer : tout le coin s'embrase un peu plus
  FOYER = calque(t, c => {
    for (let y = 0; y < H; y++) for (let x = 0; x < 520; x++) {
      const k = Math.exp(-(((x - 160) / 200) ** 2) - (((y - (y < SOL ? 200 : 300)) / (y < SOL ? 140 : 90)) ** 2)) * .4;
      if (k > .05 && ((x + y) & 1)) c.teinte(x, y, PAL, C.f4, k);
    }
  });
  // l'éclair de soudure, derrière la tourelle
  SOUDURE = calque(t, c => {
    halo(c, 726, 150, 30, C.w, .9);
    for (let y = 40; y < SOL + 90; y++) for (let x = 520; x < 900; x++) {
      const k = Math.exp(-(((x - 726) / 150) ** 2) - (((y - 150) / 140) ** 2)) * .35;
      if (k > .05 && ((x + y) & 1)) c.teinte(x, y, PAL, C.c5, k);
    }
  });
}
export function creer() {
  if (!FOND) peindreFond();
  const t = new Toile(W, H);
  function image(temps) {
    t.copier(FOND);
    FOYER.poser(t, .55 + .35 * Math.sin(temps * 2) + .1 * Math.sin(temps * 9.1));
    const s = (temps % 4.7);
    if (s < 1.2) SOUDURE.poser(t, hacher(Math.floor(temps * 20), 0, 1214) < .6 ? 1 : .3);
    feu(t, temps);
    creuset(t, temps);
    meule(t, temps);
    manos(t, temps);
    vapeur(t, temps);
    VUE.image(t, temps);
    wagonnet(t, temps);
    return t;
  }
  return { image };
}
void FEU; void CREME; void VERT; void gresille; void ombreSol; void lisse; void bayer;
