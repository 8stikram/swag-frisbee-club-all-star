// ---------------------------------------------------------------------------
// LA SALLE DES CLOCHES — chapitre 5 « Jingle Bells », salle 4 : l'arène de
// Jingle. Une cathédrale taillée dans la glace, sous le Pôle. Au fond, une
// rosace de vitrail en forme de cloche ; tout autour, des CLOCHES GÉANTES
// en or qui pendent de chaînes et se balancent doucement ; au centre du sol,
// le sceau du Croupier : un cercle de chaîne gravé dans la glace, d'où part
// la chaîne qui retient Jingle (le moteur la dessine sur lui).
//
// LUMIÈRE (déclarée d'abord) :
//  - la rosace : une lumière froide BLEU-CYAN qui descend en rayons dans la
//    poussière de givre, et pose une rosace pâle sur le sol ;
//  - l'or des cloches : chaque cloche renvoie un reflet chaud qui bouge avec
//    elle ;
//  - des cierges sur les côtés : petites flammes jaunes.
//
// MATIÈRES : glace bleue translucide (piliers, voûte), vitrail (verre
// coloré serti de plomb), or des cloches, fer noir des chaînes, cire des
// cierges, sol de glace polie qui reflète.
//
// Plan : voûte et piliers 0-250, rosace (480, 110) r 80, cinq cloches
// suspendues (x 120, 270, 690, 840 et une énorme au-dessus de la rosace,
// hors d'atteinte), cierges x 60 et 900, sol de glace 250-600 avec le sceau
// (480, 420). Pas de sortie : SORTIE à null.
// ---------------------------------------------------------------------------
import { W, H, PAL, C, GLACE, OR, ACIER, ROUGE, texte, halo, forme, vignette, ombreSol, Toile, fbm, hacher, lisse } from './pole.js';

export const BORNES = [50, 262, 910, 588];
export const SORTIE = null;
export const OBSTACLES = [[124, 360, 176, 374], [784, 360, 836, 374], [84, 500, 136, 514]];   // les challengers gelés

const SOL = 250;
const ROSE = { x: 480, y: 112, r: 78 };
const CLOCHES = [{ x: 120, y: 120, s: .8 }, { x: 270, y: 70, s: .65 }, { x: 690, y: 70, s: .65 }, { x: 840, y: 120, s: .8 }];
function lumRose(x, y) {
  if (y < ROSE.y) return Math.exp(-((Math.hypot(x - ROSE.x, y - ROSE.y) / 110) ** 2));
  const w = 70 + (y - ROSE.y) * .55, d = Math.abs(x - ROSE.x) / w;
  return d < 1 ? (1 - d * d) * .8 : 0;
}

function peindreVoute(t) {
  for (let y = 0; y < SOL; y++) for (let x = 0; x < W; x++) {
    // des piliers de glace, une voûte en ogives
    const px = ((x % 160) + 160) % 160, pil = px < 26;
    const ogive = y < 70 && Math.abs(px - 80) > 80 * Math.sqrt(Math.max(0, 1 - (y / 70) ** 2)) - 2;
    let v = 60 + (fbm(x * .02, y * .03, 4, 81) - .5) * 40 + lumRose(x, y) * 80;
    if (pil || ogive) v += 50 - (pil ? Math.abs(px - 13) * 3 : 0) + (fbm(x * .1, y * .02, 2, 82) > .6 ? 30 : 0);
    const fissure = Math.abs(fbm(x * .04, y * .04, 3, 83) - .5) < .004;
    if (fissure) v += 50;
    t.px[y * W + x] = GLACE.tramer(v * .6, v * .85, v * 1.25, x, y, 1.6);
  }
}
function peindreRosace(t) {
  const { x: cx, y: cy, r: R } = ROSE;
  const VERRES = [C.g3, C.a4, C.o4, C.r3, C.v4, C.g4];
  for (let y = cy - R; y <= cy + R; y++) for (let x = cx - R; x <= cx + R; x++) {
    const d = Math.hypot(x - cx, y - cy); if (d > R) continue;
    const a = Math.atan2(y - cy, x - cx);
    let c;
    if (d > R - 5) c = d > R - 2 ? C.k : C.m3;                          // la couronne
    else if (Math.abs(((a / (Math.PI / 6)) % 1 + 1) % 1 - .5) > .46 || Math.abs(d - R * .55) < 1.5) c = C.k;   // les plombs
    else {
      // au centre, une cloche dorée
      const u = (x - cx) / (R * .45), v = (y - cy) / (R * .45);
      if (d < R * .55) {
        const inCloche = v > -.7 && v < .55 && Math.abs(u) < .25 + (v + .7) * .45;
        c = inCloche ? (u < -.1 ? C.o5 : C.o4) : (v > .55 && v < .7 && Math.abs(u) < .2 ? C.o3 : C.n3);
      } else c = VERRES[(Math.floor((a + Math.PI) / (Math.PI / 6)) + (d > R * .78 ? 3 : 0)) % VERRES.length];
    }
    t.pt(x, y, c);
  }
  halo(t, cx, cy, R + 40, C.g4, .25, 1);
}
function peindreCloche(t, cx, cy, s, ombre = 1) {
  const h = 80 * s, wb = 46 * s;
  forme(t, cx - wb - 4, cy - 4, cx + wb + 4, cy + h + 10, (x, y) => {
    const v0 = (y - cy) / h, u = (x - cx) / wb;
    if (v0 < 0) return 0;
    const larg = v0 < .15 ? .35 + v0 * 1.2 : v0 < .85 ? .55 + (v0 - .15) * .5 : 1 - (v0 - .85) * .2;
    if (Math.abs(u) > larg || v0 > 1.02) return 0;
    let v = 150 - u * 90 + (v0 > .85 ? 30 : 0) + (Math.abs(v0 - .3) < .03 || Math.abs(v0 - .82) < .03 ? -60 : 0);
    v *= ombre;
    return OR.proche(v * 1.1, v * .85, v * .4);
  }, C.o1);
  t.rect(cx - 6 * s, cy - 10 * s, 12 * s, 10 * s, C.o2);              // l'anse
}
function peindreSol(t) {
  for (let y = SOL; y < H; y++) for (let x = 0; x < W; x++) {
    const p = (y - SOL) / (H - SOL);
    let v = 70 + p * 50 + (fbm(x * .01 / (.4 + p), y * .02, 3, 84) - .5) * 22 + lumRose(x, y) * 50;
    // les dalles de glace taillées
    const dx = (x - 480) / (.35 + p * .65);
    if (Math.abs(dx % 90) < 1.1 || (y - SOL) % Math.round(26 + p * 34) === 0) v -= 26;
    // reflet de la voûte (un écho des piliers)
    const px = ((x % 160) + 160) % 160;
    if (px < 26 && p < .4) v += (.4 - p) * 60;
    if (Math.abs(fbm(x * .03, y * .05, 3, 85) - .5) < .004) v += 40;  // rayures du patin
    t.px[y * W + x] = GLACE.tramer(v * .62, v * .85, v * 1.18, x, y, 1.6);
  }
  t.hl(0, W - 1, SOL, C.g4); t.hl(0, W - 1, SOL + 1, C.g2);
  // le sceau du Croupier : un cercle de maillons gravé, des pips de cartes
  const sx = 480, sy = 420;
  for (let a = 0; a < 64; a++) {
    const an = a / 64 * Math.PI * 2, x = Math.round(sx + Math.cos(an) * 150), y = Math.round(sy + Math.sin(an) * 52);
    t.rect(x - 2, y - 1, 5, 3, a & 1 ? C.m4 : C.m2); t.pt(x, y, C.n1);
  }
  for (const [k, c] of [[0, C.r3], [1, C.k], [2, C.r3], [3, C.k]]) {
    const an = k * Math.PI / 2 + Math.PI / 4, x = Math.round(sx + Math.cos(an) * 100), y = Math.round(sy + Math.sin(an) * 34);
    t.rect(x - 3, y - 3, 7, 7, c); t.pt(x, y, C.w);
  }
  texte(t, 'LA MAISON GAGNE TOUJOURS', sx - 94, sy - 5, C.g4, 2, C.g1);
}
// Les anciens challengers de Jingle, figés dans des blocs de glace, et ce
// qui traîne dans l'arène : jetons du Croupier, éclat de cloche, bannières
function peindreArene(t) {
  const STATUES = [[150, 330, 0], [810, 330, 1], [110, 470, 2]];
  for (const [sx, sy, i] of STATUES) {
    ombreSol(t, sx, sy + 40, 34, 8, .55, C.n0);
    forme(t, sx - 26, sy - 50, sx + 26, sy + 40, (x, y) => {
      const u = (x - sx) / 26, v = (y - sy + 50) / 90;
      if (Math.abs(u) > 1 - Math.max(0, .2 - v) * 2) return 0;
      // la silhouette prise dedans : un chevalier, un boxeur, un cuisinier
      const tete = Math.hypot(x - sx, y - (sy - 28)) < 7, corps = Math.abs(x - sx) < 9 - (i === 1 ? -3 : 0) && y > sy - 21 && y < sy + 12, jambes = Math.abs(Math.abs(x - sx) - 5) < 3 && y >= sy + 12 && y < sy + 36;
      const bras = i === 0 ? (y > sy - 20 && y < sy - 14 && x > sx && x < sx + 22) : i === 1 ? (Math.hypot(x - sx - 14, y - sy + 18) < 5 || Math.hypot(x - sx + 14, y - sy + 18) < 5) : (y > sy - 22 && y < sy - 16 && Math.abs(x - sx) < 20);
      const dedans = tete || corps || jambes || bras;
      let val = 150 - u * 60 + (dedans ? -70 : 0) + (Math.abs(u + .5) < .06 ? 60 : 0);
      return GLACE.proche(val * .62, val * .86, val * 1.2);
    }, C.g1);
    // le chapeau ou le casque du prisonnier
    if (i === 0) t.rect(sx - 6, sy - 40, 12, 5, C.m3); else if (i === 2) t.rect(sx - 5, sy - 44, 10, 8, C.i6);
  }
  // les plaques au pied des statues
  texte(t, 'DEFI 4021', 126, 376, C.g3); texte(t, 'DEFI 7777', 786, 376, C.g3);
  // les piles de jetons du Croupier, éparpillées
  for (let i = 0; i < 9; i++) {
    const x = 300 + Math.floor(hacher(i, 0, 87) * 360), y = 500 + Math.floor(hacher(i, 1, 87) * 70), n = 1 + Math.floor(hacher(i, 2, 87) * 5);
    if (Math.abs(x - 480) < 60 && Math.abs(y - 420) < 50) continue;
    ombreSol(t, x + 5, y + 3, 9, 3, .5, C.n0);
    for (let k = 0; k < n; k++) { const c = [C.r3, C.k, C.o4][(i + k) % 3]; t.rect(x, y - k * 3, 11, 3, c); t.hl(x + 1, x + 9, y - k * 3, C.w); t.pt(x + 3, y - k * 3 + 1, C.w); t.pt(x + 7, y - k * 3 + 1, C.w); }
  }
  // un éclat de cloche fendue, planté dans la glace
  ombreSol(t, 640, 520, 40, 8, .55, C.n0);
  forme(t, 604, 470, 676, 520, (x, y) => { const u = (x - 640) / 36, v = (y - 470) / 50; if (v < Math.abs(u) * .9 - .1 || (x - 604) * .6 > (520 - y) + 30) return 0; return OR.proche(170 - u * 80 - v * 40, 130, 50); }, C.o1);
  // les bannières de Jingle (une cloche brodée), entre les piliers
  for (const bx of [338, 622]) {
    forme(t, bx - 20, 20, bx + 20, 140, (x, y) => { if (y > 128 && Math.abs(x - bx) > (140 - y)) return 0; const v = 150 - Math.abs(x - bx) * 2 + (Math.abs(x - bx) > 16 ? 60 : 0); return Math.abs(x - bx) > 16 ? C.o3 : ROUGE.proche(v, v * .25, v * .3); });
    for (let y = 0; y < 22; y++) { const w = 3 + Math.round(y * .4); t.hl(bx - w, bx + w, 60 + y, C.o4); }
    t.hl(bx - 14, bx + 14, 82, C.o3); t.rect(bx - 2, 84, 5, 4, C.o4);
  }
}
function peindreCierges(t) {
  for (const cx of [60, 900]) for (let k = 0; k < 5; k++) {
    const x = cx + (k - 2) * 10, h = 18 + ((k * 7) % 5) * 6, y = SOL + 30 - h;
    t.rect(x - 2, y, 5, h, C.i7); t.vl(x + 2, y, y + h, C.i4); t.pt(x - 2, y + 3, C.w);
  }
}
// Ce qui bouge : les cloches qui se balancent, la grande cloche, les rayons
// de la rosace, le givre qui flotte, les flammes
function cloches(t, temps) {
  for (let i = 0; i < CLOCHES.length; i++) {
    const K = CLOCHES[i];
    const a = Math.sin(temps * .9 + i * 1.3) * .12;
    const ax = K.x, ay = 0;
    const L = K.y;
    const bx = ax + Math.sin(a) * L, by = ay + Math.cos(a) * L;
    for (let k = 0; k < L; k += 4) { const x = Math.round(ax + Math.sin(a) * k), y = Math.round(ay + Math.cos(a) * k); t.rect(x - 1, y, 3, 3, (k >> 2) & 1 ? C.m4 : C.m2); }
    peindreCloche(t, Math.round(bx), Math.round(by), K.s);
    halo(t, bx - 10 * K.s, by + 30 * K.s, 30 * K.s, C.o5, .25 + .15 * Math.sin(temps * 2 + i), 1);
  }
}
// Le reflet des cloches dans la glace du sol
function reflets(t, temps) {
  for (let i = 0; i < CLOCHES.length; i++) {
    const K = CLOCHES[i], a = Math.sin(temps * .9 + i * 1.3) * .12, bx = K.x + Math.sin(a) * K.y;
    const ry = SOL + 30;
    for (let y = 0; y < 40 * K.s; y++) for (let x = -24 * K.s; x < 24 * K.s; x++) if (((x + y) & 1) && Math.abs(x) < (12 + y * .5) * K.s) t.teinte(Math.round(bx + x), ry + y, PAL, C.o4, .22 * (1 - y / (40 * K.s)));
  }
}
// Premier plan : des stalactites qui pendent en haut, des éclats de glace en bas
let AVANT = null;
function avant(t) {
  if (!AVANT) {
    AVANT = new Toile(W, H);
    for (let i = 0; i < 40; i++) {
      const x = Math.floor(hacher(i, 0, 88) * W), L = 10 + Math.floor(hacher(i, 1, 88) * 40) * (x < 200 || x > 760 ? 1 : .4);
      for (let k = 0; k < L; k++) { const w = Math.max(0, Math.round((1 - k / L) * 4)); for (let d = -w; d <= w; d++) AVANT.pt(x + d, k, d < -1 ? C.g4 : d > 1 ? C.g1 : C.g3); }
    }
    for (const [x0, h] of [[0, 60], [880, 70]]) for (let k = 0; k < 6; k++) {
      const cx = x0 + k * 14 + 8, top = H - h + Math.floor(hacher(k, x0, 89) * 30);
      for (let y = top; y < H; y++) { const w = Math.round((y - top) * .3) + 1; for (let d = -w; d <= w; d++) AVANT.pt(cx + d, y, d < 0 ? C.g4 : C.g2); }
    }
  }
  const a = AVANT.px, d = t.px;
  for (let i = 0; i < a.length; i++) if (a[i]) d[i] = a[i];
}
function rayons(t, temps) {
  for (let r = 0; r < 5; r++) {
    const off = (r - 2) * 34 + Math.sin(temps * .3 + r) * 6;
    for (let y = ROSE.y + 40; y < 470; y += 2) {
      const x0 = ROSE.x + off * (1 + (y - ROSE.y) / 220);
      const w = 6 + (y - ROSE.y) * .04, k = .18 * (1 - (y - ROSE.y) / 360) * (.7 + .3 * Math.sin(temps * 1.3 + r * 2));
      for (let x = Math.floor(x0 - w); x < x0 + w; x++) if (((x + y) >> 1) & 1) t.teinte(x, y, PAL, C.g4, k);
    }
  }
}
const GIVRE = [];
for (let i = 0; i < 90; i++) GIVRE.push({ x: hacher(i, 0, 86), y: hacher(i, 1, 86), v: 6 + hacher(i, 2, 86) * 14, ph: hacher(i, 3, 86) * 6 });
function givre(t, temps) {
  for (const G of GIVRE) {
    const y = ((G.y * H - temps * G.v) % H + H) % H, x = G.x * W + Math.sin(temps * .7 + G.ph) * 10;
    if (Math.sin(temps * 3 + G.ph) > .2) t.pt(Math.round(x), Math.round(y), C.i7);
  }
}
function flammes(t, temps) {
  for (const cx of [60, 900]) for (let k = 0; k < 5; k++) {
    const x = cx + (k - 2) * 10, h = 18 + ((k * 7) % 5) * 6, y = SOL + 30 - h;
    const f = Math.sin(temps * 14 + k * 3) > 0 ? 1 : 0;
    t.pt(x, y - 1, C.k); t.rect(x - 1, y - 5 - f, 3, 3, C.l3); t.pt(x, y - 6 - f, C.l4); t.pt(x, y - 3, C.w);
    halo(t, x, y - 4, 14, C.l3, .3, 1);
  }
}

let FOND = null;
function peindreFond() {
  const t = new Toile(W, H);
  peindreVoute(t);
  peindreRosace(t);
  // la très grande cloche, en haut, sombre, immobile (elle n'a pas sonné depuis mille ans)
  peindreSol(t);
  peindreArene(t);
  peindreCierges(t);
  vignette(t, C.n0, .3);
  FOND = t;
}
export function creer() {
  if (!FOND) peindreFond();
  const t = new Toile(W, H);
  function image(temps) {
    t.copier(FOND);
    reflets(t, temps);
    rayons(t, temps);
    cloches(t, temps);
    flammes(t, temps);
    givre(t, temps);
    avant(t);
    return t;
  }
  return { image };
}
