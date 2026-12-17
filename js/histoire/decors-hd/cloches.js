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
import { W, H, PAL, C, GLACE, OR, ACIER, ROUGE, texte, halo, forme, vignette, ombreSol, Toile, fbm, hacher, lisse, flamme } from './pole.js';

export const BORNES = [50, 262, 910, 588];
export const SORTIE = null;
export const OBSTACLES = [];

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
    // la lumière passe mieux au milieu de chaque verre : un léger voile clair
    if (c !== C.k && c !== C.m3 && d > R * .58 && ((x + y) & 1) && hacher(x, y, 90) < .35) t.teinte(x, y, PAL, C.w, .3);
  }
  // l'encadrement : un anneau de glace taillée avec ses claveaux
  for (let a = 0; a < 360; a += 1) {
    const an = a * Math.PI / 180;
    for (let r = R + 1; r < R + 9; r++) {
      const x = Math.round(cx + Math.cos(an) * r), y = Math.round(cy + Math.sin(an) * r);
      const joint = a % 20 < 1.2;
      t.pt(x, y, joint ? C.g1 : r === R + 1 ? C.k : (Math.cos(an + 2.2) > 0 ? C.g4 : C.g2));
    }
  }
  halo(t, cx, cy, R + 50, C.g4, .22, 1);
}
function peindreCloche(t, cx, cy, s, ombre = 1, battant = 0) {
  const h = 80 * s, wb = 46 * s;
  // le battant, qui dépasse sous la bouche et suit le balancement à contretemps
  const bx = Math.round(cx + battant * 10 * s), by = Math.round(cy + h + 6 * s);
  t.vl(cx, cy + h * .4, by - 3, C.m2); t.rect(bx - 3 * s, by - 3 * s, 6 * s + 1, 6 * s + 1, C.m3); t.pt(bx - 1, by - 2, C.m5);
  forme(t, cx - wb - 4, cy - 4, cx + wb + 4, cy + h + 10, (x, y) => {
    const v0 = (y - cy) / h, u = (x - cx) / wb;
    if (v0 < 0) return 0;
    const larg = v0 < .15 ? .35 + v0 * 1.2 : v0 < .85 ? .55 + (v0 - .15) * .5 : 1 - (v0 - .85) * .2;
    if (Math.abs(u) > larg || v0 > 1.02) return 0;
    const n = u / larg;                                                // -1..1 sur la largeur
    if (v0 > .94 && Math.abs(n) < .86) return C.o1;                    // la bouche, sombre
    // modelé d'un métal rond : lumière à gauche, reflet vif, bord droit sombre
    let v = 175 - n * 95 - Math.max(0, n - .6) * 120 + Math.exp(-(((n + .45) / .12) ** 2)) * 90;
    if (Math.abs(v0 - .3) < .025 || Math.abs(v0 - .82) < .025) v -= 70; // les cordons moulés
    if (Math.abs(v0 - .3) < .05 && Math.abs(v0 - .3) >= .025) v += 25;
    if (v0 > .85) v += 20;
    v *= ombre;
    return OR.proche(v * 1.1, v * .85, v * .4);
  }, C.o1);
  // le joug en fer, boulonné
  t.rect(cx - 10 * s, cy - 8 * s, 20 * s + 1, 6 * s, C.m2); t.hl(cx - 10 * s, cx + 10 * s, cy - 8 * s, C.m4);
  t.rect(cx - 4 * s, cy - 14 * s, 8 * s + 1, 7 * s, C.m3);
  t.pt(cx - 7 * s, cy - 5 * s, C.m5); t.pt(cx + 7 * s, cy - 5 * s, C.m5);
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
  // le soubassement : une marche de glace, et le pied de chaque pilier
  for (let y = SOL - 10; y < SOL + 2; y++) for (let x = 0; x < W; x++) {
    const px = ((x % 160) + 160) % 160, base = px > -6 && px < 32 && y >= SOL - 10;
    let v = y < SOL - 8 ? 150 : y > SOL - 1 ? 50 : 95 + (fbm(x * .05, y * .2, 2, 91) - .5) * 30;
    if (base && px < 32) v += 18 - Math.abs(px - 13) * 1.5;
    t.px[y * W + x] = GLACE.tramer(v * .6, v * .85, v * 1.25, x, y, 1.6);
  }
  t.hl(0, W - 1, SOL - 10, C.g4);
  // le sceau du Croupier : un cercle de maillons gravé, des pips de cartes
  const sx = 480, sy = 420;
  for (let a = 0; a < 720; a++) {
    const an = a / 720 * Math.PI * 2;
    for (const rr of [158, 142]) { const x = Math.round(sx + Math.cos(an) * rr), y = Math.round(sy + Math.sin(an) * rr * .347); t.teinte(x, y, PAL, C.n1, .45); t.teinte(x, y + 1, PAL, C.g4, .35); }
  }
  for (let a = 0; a < 48; a++) {
    const an = a / 48 * Math.PI * 2, x = Math.round(sx + Math.cos(an) * 150), y = Math.round(sy + Math.sin(an) * 52);
    if (a & 1) { t.rect(x - 3, y - 1, 7, 3, C.m2); t.hl(x - 2, x + 2, y - 1, C.m4); t.pt(x, y, C.m1); }
    else { t.rect(x - 1, y - 2, 3, 5, C.m3); t.pt(x, y - 1, C.m5); }
  }
  // les quatre enseignes : coeur, pique, carreau, trèfle
  const ENS = [['..x.x..', '.xxxxx.', '..xxx..', '...x...'], ['...x...', '..xxx..', '.xxxxx.', '...x...'], ['...x...', '..xxx..', '..xxx..', '...x...'], ['..x.x..', '.xxxxx.', '...x...', '..xxx..']];
  ENS.forEach((m, k) => {
    const an = k * Math.PI / 2 + Math.PI / 4, x = Math.round(sx + Math.cos(an) * 100), y = Math.round(sy + Math.sin(an) * 34);
    const c = k % 2 ? C.k : C.r3;
    m.forEach((l, j) => [...l].forEach((ch, i) => { if (ch === 'x') { t.rect(x - 7 + i * 2, y - 4 + j * 2, 2, 2, c); } }));
    t.pt(x - 3, y - 2, C.w);
  });
  texte(t, 'LA MAISON GAGNE TOUJOURS', sx - 94, sy - 5, C.g4, 2, C.g1);
}
function peindreCierges(t) {
  for (const cx of [60, 900]) {
    ombreSol(t, cx, SOL + 34, 32, 6, .5, C.n0);
    halo(t, cx, SOL + 30, 46, C.l3, .12, .35);
    // le chandelier : un plateau de fer sur trois pieds
    t.rect(cx - 28, SOL + 28, 57, 4, C.m2); t.hl(cx - 28, cx + 28, SOL + 28, C.m4);
    for (const d of [-22, 0, 22]) t.rect(cx + d - 1, SOL + 32, 3, 3, C.m1);
    for (let k = 0; k < 5; k++) {
      const x = cx + (k - 2) * 10, h = 18 + ((k * 7) % 5) * 6, y = SOL + 28 - h;
      t.rect(x - 2, y, 5, h, C.i7); t.vl(x + 2, y, y + h - 1, C.i5); t.vl(x - 2, y, y + h - 1, C.w);
      // la cire qui a coulé
      const cl = 3 + (k * 5) % 7; t.vl(x + (k & 1 ? 2 : -2), y, y + cl, C.w); t.pt(x + (k & 1 ? 2 : -2), y + cl + 1, C.i7);
      t.hl(x - 2, x + 2, y, C.i5);
    }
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
    for (let k = 0; k < L - 12 * K.s; k += 6) {
      const x = Math.round(ax + Math.sin(a) * k), y = Math.round(ay + Math.cos(a) * k);
      if ((k / 6) & 1) { t.rect(x - 1, y, 3, 6, C.m1); t.vl(x, y + 1, y + 4, C.m4); }
      else { t.rect(x - 2, y + 1, 5, 4, C.m2); t.hl(x - 1, x + 1, y + 1, C.m5); t.pt(x, y + 3, C.n0); }
    }
    peindreCloche(t, Math.round(bx), Math.round(by), K.s, 1, -Math.sin(temps * .9 + i * 1.3 - .6));
    halo(t, bx - 10 * K.s, by + 30 * K.s, 30 * K.s, C.o5, .25 + .15 * Math.sin(temps * 2 + i), 1);
    // un éclat qui glisse sur l'or quand la cloche passe dans la lumière
    const gl = Math.round(bx + Math.sin(temps * .9 + i * 1.3) * 26 * K.s);
    for (let y = Math.round(by + 14 * K.s); y < by + 70 * K.s; y++) { t.teinte(gl, y, PAL, C.w, .55); t.teinte(gl + 1, y, PAL, C.o5, .4); }
    // son reflet dans la glace polie du sol : une tache d'or qui oscille
    const ry = SOL + 6, LR = 46 * K.s;
    for (let y = 0; y < LR; y += 2) {
      const f = 1 - y / LR, w = 22 * K.s * (.6 + .4 * f), dx = Math.sin(temps * 3 + y * .4) * 1.5 * (1 - f) + (bx - K.x) * .7;
      for (let x = Math.round(K.x + dx - w); x < K.x + dx + w; x++) if ((x + y) & 1) t.teinte(x, ry + y, PAL, C.o4, .55 * f * (1 - Math.abs(x - K.x - dx) / w));
    }
  }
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
for (let i = 0; i < 160; i++) GIVRE.push({ x: hacher(i, 0, 86), y: hacher(i, 1, 86), v: 6 + hacher(i, 2, 86) * 14, ph: hacher(i, 3, 86) * 6 });
function givre(t, temps) {
  for (const G of GIVRE) {
    const y = ((G.y * H - temps * G.v) % H + H) % H, x = G.x * W + Math.sin(temps * .7 + G.ph) * 10;
    if (Math.sin(temps * 3 + G.ph) > .2) {
      const dans = lumRose(x, y) > .45;
      t.pt(Math.round(x), Math.round(y), dans ? C.w : C.i5);
      if (dans && Math.sin(temps * 3 + G.ph) > .85) { t.pt(Math.round(x) - 1, Math.round(y), C.g4); t.pt(Math.round(x) + 1, Math.round(y), C.g4); t.pt(Math.round(x), Math.round(y) - 1, C.g4); t.pt(Math.round(x), Math.round(y) + 1, C.g4); }
    }
  }
}
// La rosace : les verres scintillent, la cloche du milieu respire
function rosace(t, temps) {
  const { x: cx, y: cy, r: R } = ROSE;
  halo(t, cx, cy, R * .5, C.o5, .2 + .15 * Math.sin(temps * 1.5), 1);
  for (let i = 0; i < 14; i++) {
    const a = hacher(i, 0, 92) * 6.28, d = R * (.6 + hacher(i, 1, 92) * .3), s = Math.sin(temps * 2.5 + i * 1.9);
    if (s > .6) { const x = Math.round(cx + Math.cos(a) * d), y = Math.round(cy + Math.sin(a) * d); t.teinte(x, y, PAL, C.w, .8); t.teinte(x - 1, y, PAL, C.w, .4); t.teinte(x + 1, y, PAL, C.w, .4); t.teinte(x, y - 1, PAL, C.w, .4); t.teinte(x, y + 1, PAL, C.w, .4); }
  }
}
// Le sceau du Croupier : une lueur qui court le long des maillons
function sceau(t, temps) {
  for (let k = 0; k < 3; k++) {
    const a0 = temps * .8 + k * 2.094;
    for (let j = 0; j < 40; j++) {
      const an = a0 - j * .02, x = Math.round(480 + Math.cos(an) * 150), y = Math.round(420 + Math.sin(an) * 52);
      t.teinte(x, y, PAL, C.g4, .7 * (1 - j / 40)); t.teinte(x, y - 1, PAL, C.g4, .4 * (1 - j / 40));
    }
  }
  // et les rayures de la glace qui accrochent un éclat ici et là
  for (let i = 0; i < 12; i++) { const x = Math.floor(hacher(i, 0, 93) * W), y = SOL + 10 + Math.floor(hacher(i, 1, 93) * 330); if (Math.sin(temps * 3 + i * 2.7) > .9) { t.pt(x, y, C.w); t.pt(x - 1, y, C.g4); t.pt(x + 1, y, C.g4); t.pt(x, y - 1, C.g4); t.pt(x, y + 1, C.g4); } }
}
function flammes(t, temps) {
  for (const cx of [60, 900]) for (let k = 0; k < 5; k++) {
    const x = cx + (k - 2) * 10, h = 18 + ((k * 7) % 5) * 6, y = SOL + 28 - h;
    t.pt(x, y - 1, C.k);
    flamme(t, temps, x, y - 2, 10, 1, k * 2 + cx);
    halo(t, x, y - 4, 16, C.l3, .3 + .1 * Math.sin(temps * 13 + k), 1);
    // le reflet tremblant de la flamme dans la glace
    for (let j = 0; j < 14; j += 2) t.teinte(x + Math.round(Math.sin(temps * 6 + j + k) * 1), SOL + 40 + j, PAL, C.l3, .5 * (1 - j / 14));
    // un fil de fumée
    for (let j = 0; j < 18; j++) t.teinte(x + Math.round(Math.sin(temps * 2 + j * .3 + k) * j * .2), y - 10 - j, PAL, C.i5, .25 * (1 - j / 18));
  }
}

let FOND = null;
function peindreFond() {
  const t = new Toile(W, H);
  peindreVoute(t);
  peindreRosace(t);
  // la très grande cloche, en haut, sombre, immobile (elle n'a pas sonné depuis mille ans)
  peindreSol(t);
  peindreCierges(t);
  vignette(t, C.n0, .3);
  FOND = t;
}
export function creer() {
  if (!FOND) peindreFond();
  const t = new Toile(W, H);
  function image(temps) {
    t.copier(FOND);
    rayons(t, temps);
    rosace(t, temps);
    sceau(t, temps);
    cloches(t, temps);
    flammes(t, temps);
    givre(t, temps);
    return t;
  }
  return { image };
}
