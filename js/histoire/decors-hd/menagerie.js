// ---------------------------------------------------------------------------
// LA MÉNAGERIE — chapitre 9, salle 9 : le boss KAIBAGRID ROCKETMONSTER (il
// lance des cages-balles, cinq monstres de plus en plus forts).
//
// LUMIÈRE (déclarée d'abord) :
//  - trois LAMPES DE CHANTIER sous grille, jaune-vert (sodium), pendues à
//    des chaînes : elles se balancent et leurs flaques bougent avec elles ;
//  - deux FEUX ROUGES au-dessus de la grande herse : ils tournent quand elle
//    se lève ;
//  - dans le noir des cages et du tunnel : des YEUX qui s'allument ;
//  - le reste dans une pénombre verdâtre, sale.
//
// MATIÈRES : barreaux d'acier, rivets, tôles d'Umbra lacérées de griffures,
// bois des enclos, foin, paille, chaînes, cadenas de laiton, bandes de
// danger, sol de tôle couvert de paille et de traces de griffes.
//
// CE QUI BOUGE : les lampes (et leur lumière), les yeux qui clignent dans
// les cages, la porte entrouverte d'une cage qui grince, les chaînes, la
// poussière de foin, le souffle qui sort du tunnel, la HERSE (ETAT.porte).
//
// Plan : cages x 50-330, grande herse x 380-580 (au fond, au centre), enclos
// et foin x 630-930.
// ---------------------------------------------------------------------------
import { W, H, PAL, C, UMBRA, ACIER, BOIS, OR, ROUGE, CREME, VERT, lumiere, rangs, reflets, flaque, salir, forme, texte, halo, gresille, ombrePied, ombreSol, lampeGyro,
  embleme, Toile, fbm, hacher, lisse, bayer, calque, champ, fumee } from './hydre.js';

export const BORNES = [50, 262, 910, 588];
export const SORTIE = [870, 300, 960, 520];
export const OBSTACLES = [];
// Ce que le script règle : la grande herse, de 0 (baissée) à 1 (levée)
export const ETAT = { porte: 0 };

const SOL = 250, HERSE = [384, 576, 84, 250], LAMPES = [[190, 92], [770, 92]];
const L = lumiere([.3, .32, .28], [.44, .45, .4], [
  ...LAMPES.map(([x, y]) => ({ x, y: y + 40, rx: 150, ry: 140, c: [1.05, 1.0, .5], k: .65, fy: 330, frx: 170, fry: 90, kf: .6 })),
  { x: 480, y: 60, rx: 160, ry: 80, c: [1.0, .3, .3], k: .25 },
]);
const metal = (v, x, y, dur = 2) => L.mur(UMBRA, v * .78, v * .66, v * 1.0, x, y, dur);
const acier = (v, x, y) => L.mur(ACIER, v, v, v * 1.04, x, y);
const bois = (v, x, y, sol = false) => (sol ? L.sol : L.mur)(BOIS, v, v * .62, v * .36, x, y, 2.2);

function peindreMur(t) {
  for (let y = 0; y < SOL; y++) for (let x = 0; x < W; x++) {
    let v;
    if (y < 30) v = y > 26 ? 18 : 34 + (x % 64 < 4 ? 24 : 0);
    else {
      const jx = x % 88, jy = (y - 30) % 70;
      v = 62 + (hacher(Math.floor(x / 88), Math.floor((y - 30) / 70), 1500) - .5) * 12 + (fbm(x * .03, y * .04, 3, 1501) - .5) * 14;
      if (jx === 0 || jy === 0) v = 22; else if (jx === 1 || jy === 1) v += 18;
      if ((jx === 6 || jx === 82) && (jy === 6 || jy === 64)) v += 44;
      v -= Math.max(0, fbm(x * .02, y * .01, 2, 1502) - .55) * 80;                 // la crasse qui coule
      if (y > SOL - 20) v *= .75;
    }
    t.px[y * W + x] = metal(v, x, y);
  }
  // les griffures : des faisceaux de trois entailles claires bordées de noir
  for (const [gx, gy, a, l] of [[340, 60, .5, 60], [600, 120, -.6, 70], [880, 50, .4, 50], [620, 50, .7, 40], [120, 30, -.3, 40]]) {
    for (let k = 0; k < 3; k++) for (let s = 0; s < l; s++) {
      const x = Math.round(gx + k * 6 + Math.sin(a) * s + Math.sin(s * .1) * 2), y = Math.round(gy + Math.cos(a) * s);
      const e = Math.sin(s / l * Math.PI);
      t.pt(x, y, e > .3 ? C.u7 : C.u5); t.pt(x + 1, y, C.k);
    }
  }
}
function peindreCages(t) {
  for (const [x0, x1] of [[50, 180], [196, 326]]) {
    // le fond de la cage, sombre, la paille, la gamelle
    forme(t, x0, 96, x1, 248, (x, y) => {
      if (y > 236) return y > 244 ? acier(60, x, y) : acier(130, x, y);
      if (y < 102) return acier(y < 98 ? 150 : 90, x, y);
      return (x + y) % 3 === 0 ? C.u1 : C.u0;
    });
    for (let i = 0; i < 40; i++) { const x = x0 + 6 + Math.floor(hacher(i, x0, 1503) * (x1 - x0 - 12)), y = 228 + Math.floor(hacher(i, x0 + 1, 1503) * 8); t.ligne(x, y, x + 6 - Math.floor(hacher(i, 2, 1503) * 12), y - 2, C.o3); }
    forme(t, x0 + 14, 226, x0 + 34, 234, (x, y) => (y < 228 ? C.m6 : C.m3));
    // les barreaux (la porte de la seconde cage est à part : elle bouge)
    for (let x = x0 + 4; x < x1; x += 10) {
      if (x0 === 196 && x > x0 + 50 && x < x0 + 100) continue;
      for (let y = 102; y < 236; y++) { t.pt(x, y, acier(170, x, y)); t.pt(x + 1, y, acier(80, x, y)); }
    }
    t.rect(x0, 160, x1 - x0, 3, acier(120, x0, 160));
    ombrePied(t, x0, x1, 249);
  }
  texte(t, 'N 1', 60, 84, C.a2, 1); texte(t, 'N 2', 206, 84, C.a2, 1);
}
function peindreHerseCadre(t) {
  const [x0, x1, y0, y1] = HERSE;
  // l'encadrement d'acier à bandes de danger, et le noir du tunnel derrière
  forme(t, x0 - 20, y0 - 30, x1 + 20, y1, (x, y) => {
    if (x >= x0 && x <= x1 && y >= y0) {
      const p = (y - y0) / (y1 - y0), d = Math.abs(x - 480) / 96;
      return d > .9 - p * .1 ? C.u1 : (bayer(x, y) < .2 * (1 - p) ? C.u1 : C.k);
    }
    const bande = (x < x0 || x > x1) && y > y0;
    if (bande) return (((x + y) >> 3) & 1) ? L.mur(OR, 240, 200, 60, x, y, 3) : C.k;
    return acier(y < y0 - 26 ? 160 : 100 + ((x - x0) % 40 < 2 ? -40 : 0), x, y);
  });
  texte(t, 'NE PAS NOURRIR', 432, y0 - 22, C.r4, 1);
  // l'emblème de l'Hydre, peint de travers sur les bandes de danger
  embleme(t, x0 - 10, y0 + 40, 1, C.p3);
}
// le râtelier des cages-balles (ce qu'il lance), au mur au-dessus de l'enclos
function peindreBalles(t) {
  forme(t, 636, 128, 796, 136, (x, y) => bois(y < 130 ? 170 : 90, x, y));
  for (let i = 0; i < 6; i++) {
    const cx = 650 + i * 26, cy = 116;
    forme(t, cx - 11, cy - 11, cx + 11, cy + 11, (x, y) => {
      const d = Math.hypot(x - cx, y - cy); if (d > 11) return 0;
      if (Math.abs(y - cy) < 2) return C.k;
      if (d < 4) return d < 2.5 ? C.q4 : C.k;
      const l = -((x - cx) + (y - cy)) / 11;
      return y < cy ? (i === 3 ? (l > .4 ? C.p5 : C.p3) : (l > .4 ? C.r6 : C.r4)) : (l > .2 ? C.q4 : C.q2);
    });
    for (let k = -8; k <= 8; k += 4) t.vl(cx + k, cy - Math.round(Math.sqrt(121 - k * k)) + 1, cy - 2, C.m3);   // la cage
  }
  texte(t, 'NE PAS LANCER', 668, 142, C.a2, 1);
}
function peindreEnclos(t) {
  // les bottes de foin, la palissade, l'abreuvoir
  const botte = (x0, y0, l, h) => forme(t, x0, y0, x0 + l, y0 + h, (x, y) => {
    let v = 160 + (hacher(x, y, 1504) - .5) * 70 - ((y - y0) / h) * 40;
    if ((y - y0) % 14 < 2) v -= 50;
    if (Math.abs(x - x0 - l * .3) < 2 || Math.abs(x - x0 - l * .7) < 2) return L.mur(BOIS, 90, 50, 30, x, y);
    return L.mur(OR, v * 1.05, v * .86, v * .4, x, y, 1.4);
  });
  botte(800, 204, 70, 44); botte(866, 214, 56, 34); botte(830, 168, 60, 36);
  for (let x = 636; x < 800; x += 22) forme(t, x, 150, x + 16, 248, (xx, y) => {
    const pointe = y < 150 + Math.abs(xx - x - 8) * 1.2;
    if (pointe) return 0;
    return bois(110 + (xx - x < 3 ? 40 : 0) + (fbm(xx * .4, y * .05, 2, 1505) - .5) * 40, xx, y);
  });
  for (const yy of [176, 222]) forme(t, 630, yy, 800, yy + 8, (x, y) => bois(y < yy + 2 ? 170 : 90, x, y));
  forme(t, 660, 226, 740, 248, (x, y) => (y < 230 ? bois(160, x, y) : bois(80, x, y)));
  ombrePied(t, 630, 920, 249);
  // la chaîne et le cadenas de laiton sur la palissade
  forme(t, 712, 186, 726, 204, (x, y) => (y < 192 ? (Math.abs(x - 719) > 3 ? C.o3 : 0) : x < 716 ? C.o5 : C.o3));
}
const RG = rangs(SOL, 10, 18);
function peindreSol(t) {
  for (let y = SOL; y < H; y++) {
    const k = RG.R[y], jy = RG.J[y], rh = RG.RH[y];
    for (let x = 0; x < W; x++) {
      const pw = 110, jx = x % pw, pk = k >> 2;
      let v = 80 + (hacher(Math.floor(x / pw), pk, 1506) - .5) * 10 + (fbm(x * .03, y * .07, 2, 1507) - .5) * 8;
      if (jx === 0 || (k % 4 === 3 && jy === rh - 1)) v *= .5; else if (jx === 1 || (k % 4 === 0 && jy === 0)) v += 12;
      v *= y - SOL < 12 ? .55 + .45 * (y - SOL) / 12 : 1;
      const o = L.lire(true, x, y), l = (o.r + o.g + o.b) / 3;
      t.px[y * W + x] = ACIER.tramer(v * l * .96, v * l, v * l * .92, x, y, 1.6);
    }
  }
  // le terrain de dressage peint au sol (un clin d'œil aux arènes de combat de
  // monstres) : cadre, ligne médiane, rond central, usés par les griffes
  const P = (x, y) => { const p = (y - SOL) / (H - SOL); return 480 + (x - 480) * (.72 + p * .28); };
  for (let y = 290; y < 580; y++) for (let xs = 120; xs < 840; xs++) {
    const x = Math.round(P(xs, y)), cy = 432, d = Math.hypot((xs - 480) / 90, (y - cy) / 44);
    const trait = y === 290 || y === 291 || y === 578 || y === 579 || xs === 120 || xs === 121 || xs === 838 || xs === 839 || (xs === 480 || xs === 481) || Math.abs(d - 1) < .025;
    if (!trait || fbm(xs * .08, y * .1, 2, 1511) < .4) continue;
    t.teinte(x, y, PAL, C.q4, .5);
  }
  for (let y = 412; y < 452; y++) for (let x = 460; x < 500; x++) { const d = Math.hypot(x - 480, (y - 432) * 2); if (d < 18 && d > 12) t.teinte(x, y, PAL, C.r5, .5); }
  salir(t, 0, SOL + 6, W, H, 1512, { taches: .35, cible: C.b1, k: .35, eraflures: 0, grains: 200, clair: C.o3, fonce: C.b1 });
  for (const [lx] of LAMPES) flaque(t, lx, 300, 120, 40, C.a3, .4);
  flaque(t, 480, 268, 110, 22, C.r5, .25);
  // l'abreuvoir déborde : une flaque d'eau verdâtre
  for (let y = 252; y < 272; y++) for (let x = 650; x < 760; x++) if (Math.hypot((x - 700) / 56, (y - 258) / 12) + (fbm(x * .1, y * .2, 2, 1513) - .5) * .4 < 1) t.px[y * W + x] = (x + y) % 7 ? C.g1 : C.g2;
  // la paille éparpillée près des murs et sous l'enclos (pas au milieu)
  for (let i = 0; i < 260; i++) {
    const cote = i % 3, x = cote === 0 ? 40 + hacher(i, 0, 1508) * 300 : cote === 1 ? 620 + hacher(i, 0, 1508) * 320 : 380 + hacher(i, 0, 1508) * 200;
    const y = SOL + 4 + hacher(i, 1, 1508) ** (cote === 2 ? 3 : 1.6) * (cote === 2 ? 40 : 110);
    const a = hacher(i, 2, 1508) * 3.14, l = 4 + hacher(i, 3, 1508) * 6;
    t.ligne(x, y, x + Math.cos(a) * l, y + Math.sin(a) * l * .3, hacher(i, 4, 1508) < .5 ? C.o3 : C.o2);
  }
  // les traces de griffes dans la tôle, en arc, devant la herse
  for (let k = 0; k < 4; k++) for (let s = 0; s < 80; s++) {
    const x = Math.round(420 + k * 7 + s * 1.2), y = Math.round(330 + s * .3 + Math.sin(s * .05) * 6);
    t.teinte(x, y, PAL, C.m6, .4 * Math.sin(s / 80 * Math.PI)); t.teinte(x, y + 1, PAL, C.k, .3);
  }
}

// ---- ce qui bouge -----------------------------------------------------------------
function lampes(t, temps) {
  LAMPES.forEach(([x, y], i) => {
    const a = Math.sin(temps * 1.1 + i * 2) * .06, l = y - 26, lx = Math.round(x + Math.sin(a) * l), ly = 26 + Math.round(Math.cos(a) * l);
    for (let k = 0; k < l; k += 3) t.rect(Math.round(x + Math.sin(a) * k) - 1, 26 + k, 2, 2, (k / 3) & 1 ? C.m5 : C.m3);
    forme(t, lx - 10, ly, lx + 10, ly + 14, (xx, yy) => {
      if (yy < ly + 4) return C.m4;
      if ((xx - lx + 10) % 5 === 0) return C.m2;
      return Math.hypot(xx - lx, yy - ly - 8) < 5 ? C.g5 : C.a3;
    });
    halo(t, lx, ly + 10, 26, C.a3, .3);
  });
}
function cages(t, temps) {
  // des yeux dans le noir (seulement dans la cage 1, et parfois au fond de la 2)
  for (const [ex, ey, ph] of [[110, 186, 0], [262, 200, 3.1]]) {
    const cl = (temps * .4 + ph) % 4;
    if (cl > 3.2) continue;
    const blink = cl % 1.6 < .08, dx = Math.round(Math.sin(temps * .5 + ph) * 3);
    if (!blink) { t.rect(ex + dx - 7, ey, 4, 2, C.g5); t.rect(ex + dx + 3, ey, 4, 2, C.g5); halo(t, ex + dx, ey, 12, C.g4, .3); }
  }
  // la porte entrouverte de la cage 2, qui grince
  const a = .35 + Math.sin(temps * .8) * .15, x0 = 246;
  for (let k = 0; k < 5; k++) {
    const dx = Math.round(k * 10 * Math.cos(a));
    for (let y = 102; y < 236; y++) { t.pt(x0 + dx, y + Math.round(k * 10 * Math.sin(a) * .2), C.m6); t.pt(x0 + dx + 1, y + Math.round(k * 10 * Math.sin(a) * .2), C.m3); }
  }
}
function herse(t, temps) {
  const [x0, x1, y0, y1] = HERSE, p = ETAT.porte, lev = Math.round(p * (y1 - y0 - 10));
  // des yeux énormes au fond du tunnel quand la herse se lève
  if (p > .05) {
    const cl = temps % 3 < .1;
    if (!cl) { const ey = 170 - lev * .1; for (const dx of [-24, 24]) { forme(t, 480 + dx - 8, ey - 3, 480 + dx + 8, ey + 3, (x, y) => (Math.hypot((x - 480 - dx) / 8, (y - ey) / 3) < 1 ? (Math.abs(x - 480 - dx) < 2 ? C.k : C.r5) : 0), 0); } halo(t, 480, ey, 60, C.r4, .2 * p); }
    // le souffle chaud qui sort
    for (let i = 0; i < 8; i++) { const q = ((temps * .5 + i / 8) % 1), x = Math.round(430 + hacher(i, 0, 1509) * 100), y = Math.round(240 - q * 60 * p); if ((x + y) & 1) t.teinte(x, y, PAL, C.q2, .4 * (1 - q)); }
  }
  // la herse : barreaux verticaux, traverses, pointes en bas
  for (let x = x0 + 6; x < x1; x += 14) for (let y = y0 - lev; y < y1 - lev; y++) {
    if (y < y0 - 28) continue;
    t.pt(x, y, C.m6); t.pt(x + 1, y, C.m5); t.pt(x + 2, y, C.m2);
  }
  for (const yy of [y0 + 30, y0 + 90, y0 + 150]) { const y = yy - lev; if (y > y0 - 28) { t.rect(x0 + 2, y, x1 - x0 - 4, 4, C.m4); t.hl(x0 + 2, x1 - 3, y, C.m6); } }
  for (let x = x0 + 6; x < x1; x += 14) { const y = y1 - lev; if (y > y0 - 28) { t.pt(x + 1, y, C.m6); t.pt(x + 1, y + 1, C.m4); } }
}
function poussiere(t, temps) {
  LAMPES.forEach(([x], i) => {
    for (let k = 0; k < 8; k++) {
      const p = (temps * .05 + hacher(k, i, 1510)) % 1, px = Math.round(x - 60 + hacher(k, i + 4, 1510) * 120 + Math.sin(temps * .7 + k) * 6), py = Math.round(120 + p * 150);
      if ((Math.floor(temps * 2) + k) % 4) t.pt(px, py, C.a2);
    }
  });
}
function chaines(t, temps) {
  for (const [x, l, ph] of [[352, 70, 0], [608, 90, 1.7], [940, 60, .6]]) {
    const a = Math.sin(temps * .9 + ph) * .05;
    for (let k = 0; k < l; k += 4) { const cx = Math.round(x + Math.sin(a) * k), cy = 26 + k; forme(t, cx - 2, cy, cx + 2, cy + 4, (xx, yy) => ((xx === cx - 2 || xx === cx + 2 || yy === cy || yy === cy + 4) ? ((k / 4) & 1 ? C.m6 : C.m4) : 0), 0); }
    const cx = Math.round(x + Math.sin(a) * l);
    forme(t, cx - 4, 26 + l, cx + 4, 26 + l + 10, (xx, yy) => (Math.abs(xx - cx) > 2 || yy > 26 + l + 6 ? C.m5 : 0));
  }
}

// les reflets qui glissent sur la flaque de l'abreuvoir
function eau(t, temps) {
  for (let k = 0; k < 4; k++) { const x = 660 + Math.round(((temps * 10 + k * 25) % 90)), y = 255 + (k % 3) * 4; t.hl(x, x + 4, y, C.g4); }
}
// la cage n° 1 tremble quand la bête se jette contre les barreaux
function secousse(t, temps) {
  const c = temps % 5;
  if (c > .5) return;
  const dx = Math.round(Math.sin(temps * 60) * 2);
  for (let x = 54; x < 180; x += 10) for (let y = 104; y < 234; y += 1) t.pt(x + dx, y, C.m6);
  for (const [px, py] of [[60, 90], [170, 92]]) { t.rect(px, py - (c * 20 | 0), 2, 4, C.q4); }
  halo(t, 116, 170, 40, C.g4, .2);
}
let FOND = null, LUM = null;
function peindreFond() {
  const t = new Toile(W, H);
  peindreMur(t);
  peindreCages(t);
  peindreHerseCadre(t);
  peindreEnclos(t);
  peindreBalles(t);
  peindreSol(t);
  reflets(t, SOL, 36, .14);
  FOND = t;
  // la lumière des lampes : chacune a sa flaque au sol (posée selon le balancement)
  LUM = LAMPES.map(([x, y]) => calque(t, c => {
    for (let yy = y + 14; yy < H; yy++) {
      const p = (yy - y) / (H - y), r = 16 + p * 170;
      for (let xx = Math.floor(x - r); xx <= x + r; xx++) {
        const d = Math.abs(xx - x) / r, k = (1 - d * d) * (yy < SOL ? .3 : .55 * Math.exp(-(yy - SOL) / 160));
        if (k > .05 && ((xx + yy) & 1)) c.teinte(xx, yy, PAL, C.a3, Math.min(.6, k));
      }
    }
  }));
}
export function creer() {
  if (!FOND) peindreFond();
  const t = new Toile(W, H);
  function image(temps) {
    t.copier(FOND);
    LUM.forEach((l, i) => l.poser(t, (i === 1 ? gresille(temps, 2) : 1) * (.75 + .25 * Math.cos(temps * 1.1 + i * 2))));
    cages(t, temps);
    herse(t, temps);
    poussiere(t, temps);
    chaines(t, temps);
    lampes(t, temps);
    eau(t, temps);
    secousse(t, temps);
    const p = ETAT.porte > 0;
    lampeGyro(t, 360, 70, temps, .9, p); lampeGyro(t, 600, 70, temps + .5, .9, p);
    return t;
  }
  return { image };
}
void ROUGE; void CREME; void VERT; void ombreSol; void lisse; void champ; void fumee;
