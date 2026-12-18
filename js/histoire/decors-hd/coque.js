// ---------------------------------------------------------------------------
// LA COQUE — chapitre 9, salle 11 : on court sur la coque de la station vers
// le pont du capitaine, sous le feu des canons.
//
// LUMIÈRE (déclarée d'abord) :
//  - l'ESPACE : une nébuleuse violette et rouge sombre, des étoiles ; la
//    coque n'est éclairée que par elle (un liseré violet) et par :
//  - les BALISES de la coque, rouges, qui clignotent en chapelet ;
//  - les TOURELLES du fond : l'éclair de leurs tirs, orange ;
//  - au loin, à droite, la TOUR DU PONT, ses baies dorées ;
//  - les points VISÉS (ETAT.visee) : des cibles rouges qui battent au sol.
//
// MATIÈRES : grandes plaques de blindage d'Umbra, noir violacé, rivetées,
// courbes (on est sur un cylindre immense), joints soudés, trappes, câbles,
// antennes d'acier, dômes de tourelles ; notre vaisseau, bleu nuit, au loin.
//
// CE QUI BOUGE : les étoiles qui dérivent, les tourelles qui pivotent et
// tirent sur notre vaisseau (et le ratent), notre vaisseau qui suit en
// tanguant, les feux des antennes, le chapelet des balises, les baies du
// pont, des débris qui flottent, les cibles.
// ---------------------------------------------------------------------------
import { W, H, PAL, C, UMBRA, ACIER, BLEU, OR, ESPACE, lumiere, vueEspace, flaque, salir, cable, grilleSol, forme, texte, halo, gresille, ombrePied, ombreSol,
  espace, etoiles, scintiller, logo, embleme, Toile, fbm, hacher, lisse, bayer, calque } from './hydre.js';

export const BORNES = [50, 262, 910, 588];
export const SORTIE = [870, 300, 960, 520];
export const OBSTACLES = [];
// Ce que le script règle : les points visés par les canons, peints en rouge au
// sol. Chaque point : [x, y] ou [x, y, r] (r : rayon de la cible, 40 par
// défaut), ou { x, y, r }. Repère du décor (les pieds).
export const ETAT = { visee: [] };

// l'horizon de la coque : un cylindre immense, plus haut au milieu
const horizon = x => 222 + ((x - 480) / 480) ** 2 * 34;
const TOURELLES = [[170, 0], [430, 1], [690, 2]];
const VAISSEAU = [250, 96];
const L = lumiere([.4, .32, .6], [.42, .34, .62], [
  { x: 870, y: 120, rx: 160, ry: 160, c: [1.0, .75, .4], k: .45, fy: 320, frx: 200, fry: 80, kf: .25 },
  { x: 300, y: 0, rx: 500, ry: 300, c: [.6, .35, .9], k: .3, fy: 300, frx: 500, fry: 200, kf: .2 },
]);

function peindreCiel(t) {
  espace(t, 0, 0, W, 260, 1700, (x, y) => y < horizon(x) + 1);
  VUE.peindre(t);
}
// la tour du pont du capitaine, au loin à droite, sur la courbe de la coque
function peindreTour(t) {
  for (let y = 20; y < 250; y++) for (let x = 790; x < W; x++) {
    if (y > horizon(x)) continue;
    const u = (x - 880) / 90, larg = y < 60 ? .55 : y < 90 ? .75 : 1;
    if (Math.abs(u) > larg) continue;
    let v = 30 + (fbm(x * .04, y * .04, 2, 1701) - .5) * 12 - u * 10;
    if (Math.abs(u) > larg - .05) v = u < 0 ? 70 : 14;
    if (y > 40 && y < 56 && Math.abs(u) < .5) { t.px[y * W + x] = (x + y) % 5 === 0 ? C.o6 : C.o4; continue; }   // la grande baie du pont
    t.px[y * W + x] = UMBRA.tramer(v * .8, v * .62, v * 1.2, x, y, 1.6);
    if (y > 70 && (y - 70) % 16 < 2 && (x - 790) % 10 < 4 && Math.abs(u) < larg - .1) t.px[y * W + x] = hacher(x, y, 1702) < .6 ? C.f3 : C.o5;
  }
  for (let y = 0; y < 22; y++) t.pt(880, y, C.u5);
  // la brume de distance
  for (let y = 120; y < 250; y++) for (let x = 790; x < W; x++) if (y <= horizon(x) && ((x + y) & 1)) t.teinte(x, y, PAL, C.s4, (y - 120) / 130 * .5);
}
// la coque : grandes plaques courbes, en perspective
function plaque(x, y) {
  const yh = horizon(x), p = (y - yh) / (H - yh);           // 0 à l'horizon, 1 devant
  const z = 1 / (0.12 + p);                                   // la profondeur
  const rang = z * 2.2, xs = 480 + (x - 480) * (0.25 + p * 0.9);
  return [rang, xs, p];
}
function peindreCoque(t) {
  for (let x = 0; x < W; x++) for (let y = Math.floor(horizon(x)); y < H; y++) {
    const [rang, xs, p] = plaque(x, y);
    const jr = rang % 1, ix = Math.floor(xs / 96), jx = ((xs % 96) + 96) % 96;
    const ir = Math.floor(rang);
    let v = 80 + (hacher(ix, ir, 1703) - .5) * 14 + (fbm(xs * .03, rang * 3, 2, 1704) - .5) * 8;
    const ep = .012 + p * .02;
    if (jr < ep * 1.5 || jx < .6 + p * 1.4) v *= .45;                  // les joints soudés
    else if (jr < ep * 3) v += 14;
    if (Math.abs(jx - 6) < .5 + p && Math.abs(jr - .12) < ep * 2) v += 40;   // les rivets
    if (Math.abs(jx - 90) < .5 + p && Math.abs(jr - .12) < ep * 2) v += 40;
    // le liseré violet de la nébuleuse sur la crête
    if (y - horizon(x) < 2) { t.px[y * W + x] = y - horizon(x) < 1 ? C.p4 : C.p2; continue; }
    v *= .7 + p * .4;
    const o = L.lire(true, x, y), l = (o.r + o.g + o.b) / 3;
    t.px[y * W + x] = UMBRA.tramer(v * .8 * l, v * .64 * l, v * 1.1 * l, x, y, 1.6);
  }
  // une bande de câbles qui court sur la coque, une trappe, des inscriptions
  for (let x = 0; x < W; x++) {
    const y0 = Math.round(horizon(x) + 30 + ((x - 480) / 480) ** 2 * 8);
    for (let k = 0; k < 5; k++) t.pt(x, y0 + k, k === 0 ? C.u6 : k === 4 ? C.k : (x + k) % 7 < 2 ? C.u3 : C.u4);
  }
  forme(t, 600, 470, 700, 510, (x, y) => (Math.min(x - 600, 700 - x, y - 470, 510 - y) < 3 ? (((x + y) >> 2) & 1 ? C.a2 : C.k) : (y === 490 ? C.u5 : 0)), 0);
  embleme(t, 280, 420, 4, C.u4, 0);                                    // l'emblème de l'Hydre, peint en très grand, usé
  // la lumière orangée de la géante gazeuse sur la crête de la coque, des feux de position
  flaque(t, 400, 268, 300, 40, C.f3, .4);
  salir(t, 0, 262, W, H, 1723, { taches: .35, cible: C.u1, k: .4, eraflures: 50, grains: 300, clair: C.u7, fonce: C.u0 });
  // des bandes de danger, des évents, une conduite qui plonge vers nous
  grilleSol(t, 120, 480, 70, 22); grilleSol(t, 820, 520, 70, 22);
  for (let y = 270; y < H; y++) { const p = (y - 262) / (H - 262), x0 = Math.round(820 + p * 120), w = Math.round(6 + p * 14);
    for (let x = x0; x < x0 + w; x++) t.px[y * W + x] = x === x0 ? C.u7 : x === x0 + w - 1 ? C.k : (y % 30 < 2 ? C.m5 : x < x0 + w / 2 ? C.m4 : C.m3); }
  for (let x = 0; x < 160; x++) for (let y = 560; y < 572; y++) t.px[y * W + x] = (((x + y) >> 3) & 1) ? C.a2 : C.k;
  texte(t, '07-B', 60, 540, C.a2, 2);
  texte(t, 'SECTEUR 7', 720, 400, C.u4, 3);
}
// les antennes plantées dans la coque (leurs feux sont animés)
const ANTENNES = [[60, 300, 120], [610, 264, 90], [900, 330, 140]];
function peindreAntennes(t) {
  for (const [x, yb, h] of ANTENNES) {
    forme(t, x - 6, yb - 4, x + 6, yb + 2, () => C.u4);
    for (let y = yb - h; y < yb; y++) { t.pt(x, y, C.m5); t.pt(x + 1, y, C.m2); }
    for (let k = 1; k < 4; k++) { const y = yb - h + k * h / 4; t.hl(x - 8 + k * 2, x + 9 - k * 2, Math.round(y), C.m4); }
    ombreSol(t, x, yb + 2, 14, 3, .5);
  }
}
function peindreTourelles(t) {
  for (const [x] of TOURELLES) {
    const yb = Math.round(horizon(x)) + 2;
    forme(t, x - 26, yb - 22, x + 26, yb, (xx, y) => {
      const d = Math.hypot((xx - x) / 26, (y - yb) / 22);
      if (d > 1) return 0;
      const l = -((xx - x) / 26 * .6 + (y - yb) / 22 * .8);
      return UMBRA.tramer(40 + l * 30, 30 + l * 24, 60 + l * 40, xx, y, 1.6);
    });
    t.hl(x - 26, x + 26, yb, C.k);
  }
}

// ---- ce qui bouge -----------------------------------------------------------------
const ETS = etoiles(170, 0, 0, W, 250, 1705);
void ETS;
const ciel = (x, y) => y < horizon(x) && !(x > 790 && y > 20 && Math.abs(x - 880) < 92);
const VUE = vueEspace({ x0: 0, y0: 0, x1: W, y1: 262, garder: ciel, graine: 1720, neb: 'rose', n: 200, vit: 1.5,
  planete: { x: 400, y: 250, r: 140, type: 'gaz', anneau: true, vit: .8, graine: 1721 }, lune: { x: 640, y: 60, r: 14, graine: 1722 }, passants: false });
// les tourelles pivotent vers notre vaisseau et tirent par salves
function tourelles(t, temps) {
  const [vx, vy] = vaisseauPos(temps);
  TOURELLES.forEach(([x, i]) => {
    const yb = Math.round(horizon(x)) + 2, cx = x, cy = yb - 14;
    const a = Math.atan2(vy - cy, vx - cx) + Math.sin(temps * .7 + i) * .15;
    const per = 2.6 + i * .5, ph = (temps + i * .9) % per, tir = ph < .1;
    const recul = ph < .25 ? Math.round((.25 - ph) * 24) : 0;
    for (const off of [-3, 3]) for (let k = 6; k < 34 - recul; k++) {
      const px = Math.round(cx + Math.cos(a) * k - Math.sin(a) * off), py = Math.round(cy + Math.sin(a) * k + Math.cos(a) * off);
      t.pt(px, py, k > 30 - recul ? C.m6 : off < 0 ? C.m4 : C.m2);
    }
    if (tir) {
      const mx = cx + Math.cos(a) * 36, my = cy + Math.sin(a) * 36;
      halo(t, mx, my, 22, C.f5, .8); t.rect(Math.round(mx) - 2, Math.round(my) - 2, 5, 5, C.f6);
    }
    // le tir : un trait orange qui file vers le vaisseau et le manque
    if (ph < .9) {
      const u = ph / .9, ex = vx + 40 * Math.sin(i * 2.3 + Math.floor((temps + i * .9) / per)), ey = vy - 20;
      const hx = cx + (ex - cx) * u * 1.3, hy = cy + (ey - cy) * u * 1.3;
      for (let k = 0; k < 14; k++) {
        const px = Math.round(hx - (ex - cx) * k * .006), py = Math.round(hy - (ey - cy) * k * .006);
        if (ciel(px, py)) t.pt(px, py, k < 3 ? C.f6 : k < 8 ? C.f4 : C.f2);
      }
    }
  });
}
function vaisseauPos(temps) { return [VAISSEAU[0] + Math.sin(temps * .4) * 30, VAISSEAU[1] + Math.sin(temps * .9) * 6]; }
function vaisseau(t, temps) {
  const [x, y] = vaisseauPos(temps).map(Math.round);
  // notre vaisseau, petit, de profil : coque bleu nuit, bande rose, verrière cyan
  forme(t, x - 26, y - 8, x + 26, y + 8, (xx, yy) => {
    const u = (xx - x) / 26, h = 8 * Math.sqrt(Math.max(0, 1 - Math.max(0, u) ** 2 * 1.2));
    if (Math.abs(yy - y) > h) return 0;
    if (Math.abs(yy - y - 2) < 1) return C.e3;
    if (u > .3 && u < .7 && yy < y - 1) return C.c3;
    return yy < y - 3 ? C.n6 : yy > y + 4 ? C.n2 : C.n4;
  });
  const f = .6 + .4 * Math.sin(temps * 20);
  for (let k = 0; k < 8 + f * 4; k++) t.pt(x - 27 - k, y + (k & 1), k < 4 ? C.c5 : C.c3);
  halo(t, x - 28, y, 10, C.c4, .4 * f);
  if (Math.floor(temps * 2) & 1) t.pt(x + 2, y - 9, C.r6);
}
function balises(t, temps) {
  const k0 = Math.floor(temps * 6);
  for (let i = 0, x = 20; x < W; x += 40, i++) {
    const y = Math.round(horizon(x) + 30 + ((x - 480) / 480) ** 2 * 8) - 2;
    const on = ((i - k0) % 8 + 8) % 8 === 0;
    t.rect(x, y, 3, 2, on ? C.r6 : C.r2);
    if (on) halo(t, x + 1, y, 10, C.r5, .5);
  }
  for (const [x, yb, h] of ANTENNES) if ((Math.floor(temps * 1.4 + x) & 1)) { t.rect(x - 1, yb - h - 2, 3, 3, C.r6); halo(t, x, yb - h, 10, C.r5, .5); }
}
function debris(t, temps) {
  for (let i = 0; i < 5; i++) {
    const per = 14 + i * 3, p = ((temps + i * 5) % per) / per;
    const x = Math.round(W + 20 - p * (W + 60)), y = Math.round(40 + hacher(i, 0, 1706) * 150 + Math.sin(p * 6 + i) * 6);
    if (!ciel(x, y)) continue;
    const a = temps * (1 + i * .3);
    for (let k = -3; k <= 3; k++) t.pt(Math.round(x + Math.cos(a) * k), Math.round(y + Math.sin(a) * k * .5), k === 0 ? C.u7 : C.u5);
  }
}
function baies(t, temps) {
  const k = Math.floor(temps * 2);
  for (let i = 0; i < 6; i++) { const x = 800 + Math.floor(hacher(i, k, 1707) * 150), y = 72 + Math.floor(hacher(i, k + 1, 1707) * 8) * 16; if (y < horizon(x) && Math.abs(x - 880) < 80) t.rect(x, y, 4, 2, i & 1 ? C.u3 : C.o6); }
}
// les cibles : un anneau rouge qui bat, une croix, la tôle qui rougit
function cibles(t, temps) {
  const V = ETAT.visee; if (!V || !V.length) return;
  for (const p of V) {
    const x = Array.isArray(p) ? p[0] : p.x, y = Array.isArray(p) ? p[1] : p.y, r = (Array.isArray(p) ? p[2] : p.r) || 40;
    const bat = .5 + .5 * Math.sin(temps * 12), rr = r * (1 + bat * .15), ry = rr * .38;
    for (let yy = Math.floor(y - ry * 1.2); yy <= y + ry * 1.2; yy++) for (let xx = Math.floor(x - rr * 1.2); xx <= x + rr * 1.2; xx++) {
      const d = Math.hypot((xx - x) / rr, (yy - y) / ry);
      if (d < 1 && ((xx + yy) & 1)) t.teinte(xx, yy, PAL, C.r4, .35 * (1 - d) + .1);
      else if (Math.abs(d - 1) < .08) t.pt(xx, yy, bat > .5 ? C.r6 : C.r5);
    }
    t.hl(Math.round(x - rr * .5), Math.round(x + rr * .5), Math.round(y), C.r5);
    t.vl(Math.round(x), Math.round(y - ry * .5), Math.round(y + ry * .5), C.r5);
  }
}

// des jets de gaz froid qui fusent des évents, par bouffées
function events(t, temps) {
  for (const [gx, gy, ph] of [[155, 480, 0], [855, 520, 1.7]]) {
    const c = (temps + ph) % 3; if (c > 1.2) continue;
    for (let i = 0; i < 30; i++) { const q = (c / 1.2 + i / 30) % 1, x = Math.round(gx + (hacher(i, 0, 1724) - .5) * 30 * q), y = Math.round(gy - q * 80); if ((x + y) & 1) t.teinte(x, y, PAL, C.c5, .6 * (1 - q)); }
  }
}
// les feux de position bleus le long des joints, qui courent vers nous
function feuxCoque(t, temps) {
  for (let i = 0; i < 10; i++) {
    const p = ((temps * .25 + i / 10) % 1), y = Math.round(262 + p * p * 330), x = Math.round(480 + (i & 1 ? -1 : 1) * (60 + p * 280));
    t.rect(x, y, 2 + Math.round(p * 2), 2, C.c4); halo(t, x, y, 6 + p * 8, C.c3, .4);
  }
}
let FOND = null;
function peindreFond() {
  const t = new Toile(W, H);
  peindreCiel(t);
  peindreTour(t);
  peindreCoque(t);
  peindreTourelles(t);
  peindreAntennes(t);
  FOND = t;
}
export function creer() {
  if (!FOND) peindreFond();
  const t = new Toile(W, H);
  function image(temps) {
    t.copier(FOND);
    VUE.image(t, temps);
    debris(t, temps);
    vaisseau(t, temps);
    tourelles(t, temps);
    baies(t, temps);
    balises(t, temps);
    cibles(t, temps);
    events(t, temps);
    feuxCoque(t, temps);
    return t;
  }
  return { image };
}
void logo; void ACIER; void BLEU; void OR; void ESPACE; void gresille; void ombrePied; void lisse; void bayer; void calque;
