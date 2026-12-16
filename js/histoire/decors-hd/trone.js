// ---------------------------------------------------------------------------
// LA SALLE DU LAPIN-ROI — chapitre 3, salle 6 : le combat final. La
// passerelle du vaisseau d'or écrasé sur l'île, devenue salle du trône : un
// trône de cuvettes empilées et de carottes, des bannières à tête de lapin,
// la cage où le Lapin-Roi garde sa « reine », une boule à facettes.
//
// LUMIÈRE (déclarée d'abord) :
//  - le couchant entre par les grandes baies de la passerelle : un contre-
//    jour orange-rose qui découpe la cage et les bannières, et pose un liseré
//    chaud sur le bord des murs d'or ;
//  - la boule à facettes au plafond, prise dans deux projecteurs de fête :
//    des taches de couleur (magenta, cyan, jaune) qui balaient le sol et des
//    paillettes blanches qui courent sur les murs ;
//  - le trône rayonne d'or (il est en or, évidemment) ;
//  - dans les coins, la pénombre violette d'un vaisseau éteint.
//
// MATIÈRES : coque d'or rivetée (nervures, hublots), verre des baies fêlé,
// porcelaine des cuvettes, carottes orange vif à fanes vertes, velours
// rouge, tissu violet des bannières, barreaux d'or de la cage, plancher de
// plaques sombres à filets d'or.
//
// Plan : plafond 0-44, baies 34-300 et 660-926 (y 56-206), trône au centre
// (370-590), bannières 330 et 630, cage à gauche (x 150), sol 290-600.
// Pas de sortie : c'est la dernière salle.
// ---------------------------------------------------------------------------
import { Toile, Palette, fbm, hacher, lisse, balayerDisque, balayerEllipse, glyphes3x5 } from '../../render/pixelart.js';

const W = 960, H = 600;
const SOL = 290;
const YH = -260;

const PAL = new Palette({
  k: '#0a0610',
  // Pénombre violette
  n0: '#120a1c', n1: '#1c1028', n2: '#281838', n3: '#36214a',
  // Or de la coque
  o0: '#2a1606', o1: '#4a2a0a', o2: '#744212', o3: '#a2641c', o4: '#cc8c2a', o5: '#eeb844', o6: '#ffdf88', o7: '#fff6d6',
  // Ciel du couchant, mer
  c1: '#3a1c4e', c2: '#6a2a62', c3: '#a83c6a', c4: '#e0605a', c5: '#ff9a4e', c6: '#ffd070', c7: '#fff2b8',
  m1: '#14183e', m2: '#1e2e66', m3: '#2e4e8c', m4: '#5a7ab0',
  // Île : sable, palmiers
  i1: '#5a3a2a', i2: '#a0704a', i3: '#e0b070', f1: '#0e2a1a', f2: '#1e4a26', f3: '#3a7a2e',
  // Carottes, fanes
  a1: '#6a2006', a2: '#b84410', a3: '#ee7418', a4: '#ffa850', v1: '#14400e', v2: '#2a7a1a', v3: '#5ac02e', v4: '#a8f060',
  // Porcelaine
  w0: '#3a3a5a', w1: '#5a5e80', w2: '#8088a8', w3: '#aab4cc', w4: '#d0daea', w5: '#f0f4fa', w6: '#ffffff',
  // Velours, bannières
  r1: '#4a0a1a', r2: '#8a1430', r3: '#cc2a48', p1: '#2e0e4a', p2: '#521a7a', p3: '#7e30b0', p4: '#b060e0',
  // Lumières de fête
  l1: '#ff40c0', l2: '#40e8ff', l3: '#fff040', ro: '#ff9cc0', e2: '#2e7cc8', e3: '#7accf6'
});
const C = PAL.c;
const OR = PAL.sous(['k', 'n0', 'o0', 'o1', 'o2', 'o3', 'o4', 'o5', 'o6', 'o7']);
const CIEL = PAL.sous(['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7']);
const MER = PAL.sous(['m1', 'm2', 'm3', 'm4', 'c3', 'c4', 'c5']);
const PORC = PAL.sous(['k', 'n1', 'w0', 'w1', 'w2', 'w3', 'w4', 'w5', 'w6']);
const CAROTTE = PAL.sous(['k', 'a1', 'a2', 'a3', 'a4']);
const SOLP = PAL.sous(['k', 'n0', 'n1', 'n2', 'n3', 'o0', 'o1', 'o2']);
const VIOLET = PAL.sous(['k', 'p1', 'p2', 'p3', 'p4']);

// ---------------------------------------------------------------------------
// Outils
// ---------------------------------------------------------------------------
function texte(t, s, x, y, c, ech = 1, ombre = 0) {
  if (ombre) glyphes3x5(s, (gx, gy) => t.rect(x + gx * ech + 1, y + gy * ech + 1, ech, ech, ombre));
  return glyphes3x5(s, (gx, gy) => t.rect(x + gx * ech, y + gy * ech, ech, ech, c)) * ech;
}
const largeurTexte = (s, ech = 1) => glyphes3x5(s, () => {}) * ech;
function solXZ(x, y) { const D = y - YH; return [(x - 480) * 852 / D, 51000 / D]; }
function halo(t, cx, cy, r, cible, k, ey = 1) {
  for (let y = Math.max(0, Math.floor(cy - r / ey)); y < Math.min(H, cy + r / ey); y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) {
    const d = Math.hypot(x - cx, (y - cy) * ey) / r;
    if (d < 1) t.teinte(x, y, PAL, cible, k * (1 - d) * (1 - d));
  }
}
function forme(t, x0, y0, x1, y1, f, bord = C.k) {
  x0 = Math.floor(x0); y0 = Math.floor(y0); x1 = Math.ceil(x1); y1 = Math.ceil(y1);
  const l = x1 - x0 + 1, h = y1 - y0 + 1, m = new Uint32Array(l * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < l; x++) m[y * l + x] = f(x0 + x, y0 + y) || 0;
  const v = (x, y) => x >= 0 && y >= 0 && x < l && y < h && m[y * l + x];
  for (let y = -1; y <= h; y++) for (let x = -1; x <= l; x++) {
    const c = v(x, y);
    if (c) t.pt(x0 + x, y0 + y, c);
    else if (bord && (v(x - 1, y) || v(x + 1, y) || v(x, y - 1) || v(x, y + 1))) t.pt(x0 + x, y0 + y, bord);
  }
}
function lapin(u, v) {
  let p = 0;
  for (const s of [-1, 1]) {
    const eu = u - s * .42, ev = v + 1.25, a = s * .18;
    const ru = eu * Math.cos(a) + ev * Math.sin(a), rv = -eu * Math.sin(a) + ev * Math.cos(a);
    if ((ru / .24) ** 2 + (rv / .78) ** 2 <= 1) p = (ru / .1) ** 2 + ((rv - .08) / .58) ** 2 <= 1 ? 2 : 1;
  }
  if (u * u + (v / .86) ** 2 <= 1) p = 1;
  for (const s of [-1, 1]) {
    const du = u - s * .34, dv = v + .2;
    if (du * du + dv * dv <= .37 * .37) { p = 3; const pu = s < 0 ? -.08 : .1, pv = s < 0 ? .06 : -.1; if ((du - pu) ** 2 + (dv - pv) ** 2 <= .01) p = 4; }
  }
  if ((u / .44) ** 2 + ((v - .44) / .26) ** 2 <= 1 && v > .3) { p = 5; if (Math.abs(u) < .15 && Math.abs(u) > .015 && v < .58) p = 6; }
  return p;
}
// Cuvette de face, abattant levé (même dessin que les Toilettes sacrées).
function toilette(t, cx, base, s, mat, bord = C.k) {
  const top = base - 54 * s;
  forme(t, cx - 21 * s - 1, top - 1, cx + 21 * s + 1, base, (x, y) => {
    const u = (x + .5 - cx) / s, v = (y + .5 - top) / s;
    let part = 0, l = 0, nx = 0;
    if (v < 3.2 && Math.abs(u) <= 18) { part = 1; l = v < 1.3 ? 1.12 : .86; nx = u / 18; }
    else if (v >= 3.2 && v < 22 && Math.abs(u) <= 16) { part = 2; l = .8 - (v - 3) * .006; nx = u / 16; }
    const lu = u / 13.5, lv = (v - 17) / 11;
    if (v > 7 && lu * lu + lv * lv <= 1) { part = 3; nx = lu; l = (u / 10) ** 2 + ((v - 17.5) / 7.5) ** 2 <= 1 ? .72 : .98; }
    if (v >= 31 && v < 45) { const q = (v - 31) / 14, w = 19 - q * q * 8.5; if (Math.abs(u) <= w) { part = 5; nx = u / w; l = .9 - q * .34; } }
    if (v >= 45 && v <= 54) { const w = 10 + Math.max(0, v - 50.5) * .9; if (Math.abs(u) <= w) { part = 6; nx = u / w; l = .6 - (v - 45) * .012; } }
    const su = u / 20, sv = (v - 31) / 7.5;
    if (su * su + sv * sv <= 1) {
      const hu = u / 12.5, hv = (v - 31.4) / 4.4;
      if (hu * hu + hv * hv <= 1) return hv > -.1 ? (hu < -.3 && hv < .5 ? C.e3 : C.e2) : C.k;
      part = 4; nx = su; l = sv < -.2 ? 1.14 : sv > .55 ? .7 : .96;
    }
    if (!part) return 0;
    let sh = l * (1.02 - nx * .3);
    if (Math.abs(nx) > .9) sh *= .72;
    if ((part === 2 || part === 5 || part === 3) && nx > -.62 && nx < -.46) sh += .34;
    return mat(sh, x, y);
  }, bord);
}
const matPorc = k => (l, x, y) => { const v = l * 215 * k; return PORC.tramer(v * .95, v * .95, v * 1.05, x, y, 2.2); };
const matOr = k => (l, x, y) => { const v = l * 200 * k; return OR.tramer(v * 1.12, v * .82, v * .34, x, y, 2.2); };

// Une carotte, pointe vers `(px, py)`, collet en `(cx, cy)`, demi-largeur r.
function carotte(t, cx, cy, px, py, r) {
  const L = Math.hypot(px - cx, py - cy), ux = (px - cx) / L, uy = (py - cy) / L;
  const x0 = Math.min(cx, px) - r - 14, x1 = Math.max(cx, px) + r + 14, y0 = Math.min(cy, py) - r - 14, y1 = Math.max(cy, py) + r + 14;
  // les fanes, derrière le collet
  forme(t, x0, y0, x1, y1, (x, y) => {
    for (let k = -1; k <= 1; k++) {
      const a = Math.atan2(-uy, -ux) + k * .5, dx = x - cx, dy = y - cy;
      const s = dx * Math.cos(a) + dy * Math.sin(a), q = -dx * Math.sin(a) + dy * Math.cos(a);
      if (s > 0 && s < r * 2.2 && Math.abs(q) < 2.4 * (1 - s / (r * 2.4))) return k === 0 ? C.v3 : s < r ? C.v2 : C.v3;
    }
    return 0;
  });
  forme(t, x0, y0, x1, y1, (x, y) => {
    const dx = x - cx, dy = y - cy, s = dx * ux + dy * uy, q = -dx * uy + dy * ux;
    if (s < -1 || s > L) return 0;
    const w = r * (s < 0 ? 1 : 1 - Math.pow(s / L, 1.15));
    if (Math.abs(q) > w) return 0;
    const n = q / Math.max(1, w);
    let v = 170 - n * 70 + (Math.abs(n + .45) < .15 ? 60 : 0);
    if ((Math.floor(s / 7) & 1) && Math.abs(n) > .25 && (s % 7) < 1.2) v *= .6;     // stries
    return CAROTTE.tramer(v * 1.3, v * .55, v * .15, x, y, 2);
  });
}

// ---------------------------------------------------------------------------
// La lumière : contre-jour du couchant, or du trône
// ---------------------------------------------------------------------------
function lumMur(x, y) {
  let l = .4;
  l += .5 * Math.exp(-(((x - 480) / 150) ** 2 + ((y - 170) / 140) ** 2));
  l += .25 * (Math.exp(-(((x - 167) / 160) ** 2)) + Math.exp(-(((x - 793) / 160) ** 2))) * lisse(300, 180, y);
  return l;
}

// ---------------------------------------------------------------------------
// Les baies : couchant, mer, île — l'horizon penche (le vaisseau s'est
// écrasé de travers), une vitre est fêlée.
// ---------------------------------------------------------------------------
const BAIES = [{ x0: 34, x1: 300 }, { x0: 660, x1: 926 }];
const BY0 = 58, BY1 = 206;
const horizon = x => 150 + (x - 480) * .06;
function peindreBaies(t) {
  for (const B of BAIES) for (let y = BY0; y < BY1; y++) for (let x = B.x0; x < B.x1; x++) {
    const hz = horizon(x);
    let c;
    if (y < hz) {
      const q = (y - BY0 + 30) / (hz - BY0 + 30);
      const n = fbm(x * .01, y * .06, 3, 3);
      let r = 60 + q * 200, g = 30 + q * q * 140, b = 90 - q * 20;
      if (n > .55 && q < .85) { r *= .8; g *= .7; b *= 1.05; if (n < .6) { r += 50; g += 30; } }      // nuages ourlés de lumière
      c = CIEL.tramer(r, g, b, x, y, 1.6);
      // le soleil qui se couche dans la baie de gauche
      const ds = Math.hypot(x - 150, (y - hz + 8) * 1.1);
      if (ds < 18 && y < hz) c = ds < 14 ? C.c7 : C.c6;
    } else {
      const q = (y - hz) / 60;
      const n = fbm(x * .03, y * .4, 2, 4);
      let v = 1 - q;
      c = MER.tramer(30 + v * 60, 40 + v * 30, 100 + v * 30, x, y, 2);
      // reflet du soleil sur la mer
      if (Math.abs(x - 150) < 10 + q * 26 && n > .5) c = n > .62 ? C.c6 : C.c4;
      else if (n > .7) c = C.m4;
    }
    t.px[y * W + x] = c;
  }
  // l'île : la plage, la jungle, deux palmiers, le vaisseau-amiral en flammes au loin
  const B = BAIES[1];
  for (let x = B.x0; x < B.x1; x++) {
    const u = (x - 690) / 200;
    if (u < 0 || u > 1) continue;
    const h = Math.sin(u * Math.PI) * 26 + fbm(x * .05, 1, 2, 5) * 6, hz = horizon(x);
    for (let y = Math.round(hz - h); y < hz + 4; y++) {
      const sable = y > hz - 5;
      t.pt(x, y, sable ? (y > hz + 1 ? C.i2 : C.i3) : (fbm(x * .1, y * .1, 2, 6) > .5 ? C.f2 : y < hz - h + 2 ? C.f3 : C.f1));
    }
  }
  for (const [px, hgt] of [[722, 40], [758, 50], [872, 36]]) {
    const base = horizon(px) - 4;
    for (let k = 0; k < hgt; k++) { const x = Math.round(px + Math.sin(k / hgt * 1.6) * 6); t.pt(x, base - k, C.i1); t.pt(x + 1, base - k, k % 4 ? C.i2 : C.i1); }
    const tx = Math.round(px + Math.sin(1.6) * 6), ty = base - hgt;
    for (let a = 0; a < 6; a++) {
      const an = -Math.PI / 2 + (a - 2.5) * .55;
      for (let k = 0; k < 16; k++) { const x = Math.round(tx + Math.cos(an) * k * 1.1), y = Math.round(ty + Math.sin(an) * k * .5 + k * k * .045); t.pt(x, y, C.f1); t.pt(x, y + 1, k < 10 ? C.f3 : C.f2); }
    }
  }
  // meneaux, cadre d'or des baies, fêlure
  for (const B of BAIES) {
    for (let y = BY0 - 6; y < BY1 + 8; y++) for (let x = B.x0 - 6; x < B.x1 + 6; x++) {
      const dedans = x >= B.x0 && x < B.x1 && y >= BY0 && y < BY1;
      const meneau = dedans && ((x - B.x0) % 67 < 5 && x > B.x0 + 4);
      if (dedans && !meneau) continue;
      const e = dedans ? Math.abs((x - B.x0) % 67 - 2) : Math.min(Math.abs(x - B.x0), Math.abs(x - B.x1), Math.abs(y - BY0), Math.abs(y - BY1));
      const v = (e === 0 ? 210 : e < 3 ? 150 : 80) * (.7 + lumMur(x, y) * .5);
      let c = OR.tramer(v * 1.12, v * .82, v * .32, x, y, 2);
      if ((meneau && (x - B.x0) % 67 === 4) || (!dedans && (x === B.x0 - 6 || x === B.x1 + 5 || y === BY0 - 6 || y === BY1 + 7))) c = C.k;
      t.pt(x, y, c);
    }
    // rivets du cadre
    for (let x = B.x0; x < B.x1; x += 12) { t.pt(x, BY0 - 3, C.o7); t.pt(x, BY1 + 4, C.o6); }
  }
  // fêlure en étoile sur une vitre de gauche
  const fx = 240, fy = 96;
  for (let a = 0; a < 7; a++) {
    let x = fx, y = fy, an = a / 7 * Math.PI * 2;
    for (let k = 0; k < 14 + (a % 3) * 6; k++) { an += (hacher(a, k, 9) - .5) * .5; x += Math.cos(an) * 1.5; y += Math.sin(an) * 1.5; if (x > 232 && x < 300 && y > BY0 && y < BY1) t.pt(Math.round(x), Math.round(y), C.c7); }
  }
}

// ---------------------------------------------------------------------------
// La coque d'or : nervures, plaques rivetées, hublots, plafond, consoles
// ---------------------------------------------------------------------------
function peindreCoque(t) {
  for (let y = 0; y < SOL; y++) for (let x = 0; x < W; x++) {
    const l = lumMur(x, y);
    let v;
    if (y < 44) {
      // plafond : poutres d'or qui convergent vers la boule à facettes
      const a = Math.atan2(y + 60, x - 480), raie = Math.abs(((a / .14) % 1 + 1) % 1 - .5) < .12;
      v = (raie ? 120 : 46) * (.6 + y / 44 * .5);
    } else {
      const pw = 56, ph = 40, ry = Math.floor((y - 44) / ph), rx = Math.floor((x + (ry & 1) * 28) / pw);
      const jx = (x + (ry & 1) * 28) - rx * pw, jy = (y - 44) - ry * ph;
      v = 104 + (hacher(rx, ry, 11) - .5) * 30 + (fbm(x * .06, y * .06, 3, 12) - .5) * 40;
      if (jx === 0 || jy === 0) v *= 1.3; else if (jx === pw - 1 || jy === ph - 1) v *= .4;
      if ((jx === 4 || jx === pw - 5) && (jy === 4 || jy === ph - 5)) v *= 1.6;
      // bosse de l'écrasement, à droite
    }
    v *= l;
    let c = OR.tramer(v * 1.1, v * .8, v * .4 + 10, x, y, 2);
    // dans les coins, la pénombre violette
    const sombre = lisse(.6, 1.1, Math.hypot((x - 480) / 480, (y - 140) / 260));
    if (sombre > .05) c = PAL.teinter(c, C.n1, sombre * .7, x, y);
    t.px[y * W + x] = c;
  }
  // grande nervure au-dessus des baies et sous elles (le bastingage)
  for (let x = 0; x < W; x++) {
    for (const [y, c] of [[44, C.k], [45, C.o6], [46, C.o4], [47, C.o2], [48, C.k], [218, C.k], [219, C.o6], [220, C.o5], [221, C.o3], [222, C.o2], [223, C.k], [SOL - 1, C.k]]) t.pt(x, y, c);
  }
  // consoles basses sous les baies, écrans éteints et voyants
  for (const B of BAIES) {
    for (let y = 236; y < SOL - 4; y++) for (let x = B.x0 + 10; x < B.x1 - 10; x++) {
      const v = (y < 240 ? 120 : 50) * (.8 + lumMur(x, y) * .3);
      t.pt(x, y, x === B.x0 + 10 || x === B.x1 - 11 || y === 236 || y === SOL - 5 ? C.k : OR.tramer(v, v * .7, v * .5, x, y, 2));
    }
    for (let x = B.x0 + 20; x < B.x1 - 30; x += 46) { t.rect(x, 246, 30, 18, C.k); t.rect(x + 1, 247, 28, 16, C.n2); t.hl(x + 2, x + 20, 249, C.n3); }
  }
}

// ---------------------------------------------------------------------------
// La cage de la reine, pendue à gauche devant la baie : vide, porte ouverte.
// ---------------------------------------------------------------------------
const CAGE = { x: 150, y0: 92, y1: 214, r: 34 };
function peindreCage(t) {
  const { x: cx, y0, y1, r } = CAGE;
  // chaîne jusqu'au plafond
  for (let y = 0; y < y0 - 18; y++) { const m = y % 6; t.pt(cx - 1, y, m < 3 ? C.o5 : C.k); t.pt(cx, y, m < 3 ? C.o3 : C.o5); t.pt(cx + 1, y, m < 3 ? C.k : C.o3); }
  // anneau du sommet
  balayerDisque(cx, y0 - 16, 4, (y, a, b) => { t.pt(a, y, C.k); t.pt(b, y, C.k); t.pt(a + 1, y, C.o5); t.pt(b - 1, y, C.o3); });
  // le dôme : arceaux
  for (let k = -4; k <= 4; k++) {
    const rx = r * k / 4;
    for (let a = 0; a <= 1; a += .01) {
      const x = Math.round(cx + rx * Math.sin(a * Math.PI / 2)), y = Math.round(y0 - 12 * Math.cos(a * Math.PI / 2) + 12 * 0 + (a < 1 ? 0 : 0) - 0) ;
      t.pt(x, Math.round(y0 - 12 + 12 * a), C.o5);
    }
  }
  for (let x = cx - r; x <= cx + r; x++) {
    const u = (x - cx) / r, y = Math.round(y0 - 14 * Math.sqrt(1 - u * u));
    t.pt(x, y, C.o6); t.pt(x, y + 1, C.o4); t.pt(x, y - 1, C.k);
  }
  // barreaux, contre-jour : sombres côté baie, liseré chaud côté couchant
  for (let x = cx - r; x <= cx + r; x += 6) {
    const porte = x > cx + 2 && x < cx + 26;
    for (let y = y0; y < y1; y++) {
      if (porte) continue;
      t.pt(x, y, C.o2); t.pt(x + 1, y, x < cx ? C.o5 : C.o4); t.pt(x - 1, y, C.k);
    }
  }
  // anneaux horizontaux, socle, perchoir
  for (const y of [y0, y0 + 40, y0 + 80]) { t.hl(cx - r, cx + r, y, C.o5); t.hl(cx - r, cx + r, y + 1, C.o2); }
  forme(t, cx - r - 4, y1, cx + r + 4, y1 + 9, (x, y) => (y === y1 ? C.o6 : y < y1 + 4 ? C.o4 : C.o2));
  t.hl(cx - 20, cx + 20, y0 + 64, C.i2); t.hl(cx - 20, cx + 20, y0 + 65, C.i1);
  // la porte de la cage, ouverte, qui pend de travers
  for (let k = 0; k < 4; k++) {
    const xa = cx + 26 + k * 6, xb = xa + 10;
    t.ligne(xa + 4, y0 + 4 + k * 2, xb + 6, y1 - 20 + k * 4, C.o4);
  }
  t.ligne(cx + 30, y0 + 4, cx + 52, y0 + 12, C.o5); t.ligne(cx + 34, y1 - 18, cx + 62, y1 - 6, C.o5);
  // le petit coussin de la reine, et une pantoufle tombée
  forme(t, cx - 16, y1 - 8, cx + 4, y1 - 1, (x, y) => (y < y1 - 5 ? C.r3 : C.r2));
  forme(t, cx + 10, y1 - 4, cx + 20, y1 - 1, () => C.ro);
  // panneau « LA REINE »
  t.rect(cx - 20, y1 + 14, 41, 11, C.k); t.rect(cx - 19, y1 + 15, 39, 9, C.i3);
  texte(t, 'LA REINE', cx - 15, y1 + 17, C.r2);
  t.ligne(cx - 16, y1 + 14, cx - 6, y1 + 9, C.k); t.ligne(cx + 16, y1 + 14, cx + 6, y1 + 9, C.k);
}

// ---------------------------------------------------------------------------
// Le trône : pyramide de cuvettes (porcelaine, l'or au sommet), éventail de
// carottes en couronne, siège de velours entre deux carottes géantes.
// ---------------------------------------------------------------------------
function peindreTrone(t) {
  // l'auréole : éventail de carottes géantes plantées en rayons
  for (let k = 0; k < 9; k++) {
    const a = Math.PI * (1.1 + k * .1), L = 150;
    carotte(t, 480 + Math.cos(a) * L, 196 + Math.sin(a) * L * .9, 480 + Math.cos(a) * 40, 196 + Math.sin(a) * 36, 11);
  }
  // marches du trône
  for (const [a, b, y0, y1] of [[356, 604, 272, SOL], [380, 580, 258, 272]]) {
    for (let y = y0; y < y1; y++) for (let x = a; x < b; x++) {
      const v = (y === y0 ? 220 : 120 - (y - y0) * 3) * (.8 + lumMur(x, y) * .3);
      t.pt(x, y, x === a || x === b - 1 || y === y1 - 1 ? C.k : OR.tramer(v * 1.1, v * .8, v * .34, x, y, 2));
    }
  }
  // la pyramide de cuvettes
  for (const x of [412, 480, 548]) toilette(t, x, 258, 1.12, matPorc(1));
  for (const x of [446, 514]) toilette(t, x, 196, 1.04, matPorc(.95));
  toilette(t, 480, 138, 1.04, matOr(1.1));
  // siège : coussin de velours rouge posé sur la cuvette du milieu
  forme(t, 444, 218, 516, 236, (x, y) => {
    const u = (x - 480) / 36, v = (y - 218) / 18;
    if (Math.abs(u) > 1 - v * v * .1) return 0;
    const l = 160 - Math.abs(u) * 60 - v * 50 + (v < .2 ? 40 : 0);
    if ((x === 460 || x === 500) && v > .3 && v < .6) return C.o6;      // boutons de capiton
    return PAL.tramer(l, l * .15, l * .3, x, y, 2);
  });
  for (let x = 446; x <= 514; x++) if (x % 4 < 2) t.pt(x, 237, C.o5);    // franges
  // accoudoirs : deux carottes géantes, pointe au sol
  carotte(t, 368, 140, 384, 264, 17);
  carotte(t, 592, 140, 576, 264, 17);
  // la couronne au-dessus de la cuvette d'or
  forme(t, 456, 64, 504, 82, (x, y) => {
    const u = x - 480, v = y - 64;
    const pointe = v >= 9 || (Math.abs(((u + 24) % 12) - 6) < 6 - v * .66);
    if (!pointe) return 0;
    if (v > 12) return C.o3;
    return Math.abs(((u + 24) % 12) - 6) < 2 ? C.o7 : C.o5;
  });
  for (const [x, c] of [[468, C.r3], [480, C.l2], [492, C.r3]]) { t.rect(x - 1, 76, 3, 3, c); }
  // inscription sur la marche
  const s = 'LAPIN-ROI';
  texte(t, s, 480 - largeurTexte(s) / 2, 263, C.o1);
  halo(t, 480, 190, 170, C.o5, .22, 1);
}

// ---------------------------------------------------------------------------
// Les bannières violettes à tête de lapin (dessinées à chaque image : elles
// ondulent dans le courant d'air de la coque percée).
// ---------------------------------------------------------------------------
const BANN = [{ x: 330, y0: 52, h: 150 }, { x: 630, y0: 52, h: 150 }];
function banniere(t, B, temps, i) {
  const L = 44;
  // tringle d'or
  t.rect(B.x - L / 2 - 6, B.y0 - 4, L + 12, 4, C.o5); t.hl(B.x - L / 2 - 6, B.x + L / 2 + 5, B.y0 - 1, C.o2);
  for (const s of [-1, 1]) t.rect(B.x + s * (L / 2 + 6) - 2, B.y0 - 6, 5, 7, C.o6);
  for (let y = 0; y < B.h; y++) {
    const q = y / B.h, dx = Math.round(Math.sin(temps * 1.8 + i * 2 + y * .045) * q * 5);
    const pointe = y > B.h - 18 ? Math.abs(y - B.h + 18) * 1.25 : 0;      // queue d'aronde
    for (let x = 0; x < L; x++) {
      const u = x - L / 2;
      if (pointe && Math.abs(u) < pointe) continue;
      const pli = Math.sin(x * .42 + temps * 1.8 + i) * .5 + .5;
      let v = 90 + pli * 70 - (x === 0 || x === L - 1 ? 50 : 0);
      let c;
      // bordure d'or, tête de lapin brodée
      if (x < 3 || x > L - 4 || y < 3) c = x < 2 || y < 1 ? C.o6 : C.o4;
      else {
        const p = lapin(u / 12, (y - 70) / 12);
        c = p === 1 ? (pli > .5 ? C.w5 : C.w3) : p === 2 ? C.ro : p === 3 || p === 6 ? C.w6 : p === 4 ? C.k : p === 5 ? C.r2 : 0;
        if (!c) c = VIOLET.tramer(v * .7, v * .3, v, B.x + x, B.y0 + y, 2);
        if (y > 112 && y < 116) c = C.o5;
      }
      t.pt(B.x - L / 2 + x + dx, B.y0 + y, c);
    }
    t.pt(B.x - L / 2 - 1 + dx, B.y0 + y, C.k); t.pt(B.x + L / 2 + dx, B.y0 + y, C.k);
  }
}

// ---------------------------------------------------------------------------
// Le plancher : plaques sombres à filets d'or, tapis rouge vers le trône
// ---------------------------------------------------------------------------
function peindreSol(t) {
  const src = new Uint32Array(t.px);
  for (let y = SOL; y < H; y++) for (let x = 0; x < W; x++) {
    const [X, Z] = solXZ(x, y), D = y - YH;
    const tx = (X + 3000) / 60, tz = (Z - 40) / 3.4;
    const ix = Math.floor(tx), iz = Math.floor(tz), fx = tx - ix, fz = tz - iz;
    const px = 60 * 852 / D, pz = 3.4 * D * D / 51000;
    let v = 66 + (hacher(ix, iz, 21) - .5) * 14 + (fbm(X * .02, Z * .4, 3, 22) - .5) * 16;
    let r = v * .8, g = v * .62, b = v * 1.1;
    if (fx * px < 1.3 || fz * pz < 1.3) { r = 150; g = 100; b = 40; }      // filets d'or
    else if (fz * pz < 2.6) { r += 14; g += 10; b += 14; }
    const o = Math.exp(-(((x - 480) / 220) ** 2 + ((y - SOL) / 140) ** 2));
    const l = .7 + o * .6 - (y - SOL) / 1100;
    r *= l; g *= l; b *= l;
    // reflet poli du mur
    const ys = Math.round(SOL - (y - SOL) * .9 - 2);
    if (ys > 50) { const c = src[ys * W + x], m = .2 * Math.exp(-(y - SOL) / 150); r = r * (1 - m) + (c & 255) * m; g = g * (1 - m) + ((c >>> 8) & 255) * m; b = b * (1 - m) + ((c >>> 16) & 255) * m; }
    t.px[y * W + x] = SOLP.tramer(r, g, b, x, y, 2);
  }
  for (let x = 0; x < W; x++) { t.pt(x, SOL, C.o5); t.pt(x, SOL + 1, C.o2); t.pt(x, SOL + 2, C.k); }
  // tapis rouge
  for (let y = SOL + 3; y < H; y++) {
    const D = y - YH, w = 34 * 852 / D;
    for (let x = Math.round(480 - w - 2); x <= 480 + w + 2; x++) {
      const e = Math.abs(x - 480) / w;
      if (e > 1.05) { t.pt(x, y, C.k); continue; }
      const l = .8 + .4 * Math.exp(-(y - SOL) / 120);
      t.pt(x, y, e > .86 ? C.o4 : PAL.tramer(150 * l, 24 * l, 46 * l, x, y, 2));
    }
  }
  // faisceaux des projecteurs de fête, des coins du plafond vers le sol
  for (const [sx, cib] of [[40, C.l1], [920, C.l2]]) {
    const tx = sx < 480 ? 380 : 580;
    for (let y = 30; y < 470; y++) {
      const q = (y - 30) / 440, xc = sx + (tx - sx) * q, w = 6 + q * 60;
      for (let x = Math.round(xc - w); x <= xc + w; x++) { const e = Math.abs(x - xc) / w; if (((x + y) & 1) === 0) t.teinte(x, y, PAL, cib, .14 * (1 - e * e)); }
    }
  }
}

// ---------------------------------------------------------------------------
// Ce qui bouge : la boule à facettes, ses paillettes, les taches de couleur
// ---------------------------------------------------------------------------
const BOULE = { x: 480, y: 30, r: 15 };
function boule(t, temps) {
  const { x: cx, y: cy, r } = BOULE;
  t.vl(cx, 0, cy - r - 1, C.w2);
  const rot = temps * 1.6;
  for (let y = cy - r - 1; y <= cy + r + 1; y++) for (let x = cx - r - 1; x <= cx + r + 1; x++) {
    const u = (x - cx) / r, v = (y - cy) / r, d = u * u + v * v;
    if (d > 1.12) continue;
    if (d > 1) { t.pt(x, y, C.k); continue; }
    const lon = Math.asin(Math.max(-1, Math.min(1, u / Math.sqrt(1 - v * v + 1e-6)))) + rot, lat = Math.asin(v);
    const fi = Math.floor(lon / .45), fj = Math.floor(lat / .32);
    const bord = (lon / .45 - fi) < .18 || (lat / .32 - fj) < .2;
    const h = hacher(fi & 15, fj, 90);
    let c = bord ? C.w0 : h < .12 ? C.w6 : h < .2 ? [C.l1, C.l2, C.l3][(fi + fj) % 3 & 3] || C.l3 : h < .6 ? C.w3 : C.w2;
    if (u > .4 && !bord) c = c === C.w6 ? C.w4 : C.w1;
    t.pt(x, y, c);
  }
}
function paillettes(t, temps) {
  for (let i = 0; i < 90; i++) {
    const ang = hacher(i, 0, 91) * Math.PI * 2 + temps * .5, el = hacher(i, 1, 91);
    // les reflets tournent avec la boule : ils filent de gauche à droite
    const x = Math.round(((hacher(i, 2, 91) * W + temps * 60 * (.6 + el)) % (W + 40)) - 20);
    const y = Math.round(50 + el * 520 + Math.sin(ang) * 4);
    if (y > 44 && y < 300 && x > 360 && x < 600) continue;   // pas sur le trône
    const k = .5 + .5 * Math.sin(temps * 5 + i);
    if (k < .3) continue;
    const c = i % 3 === 0 ? C.l2 : i % 3 === 1 ? C.l1 : C.w6;
    t.teinte(x, y, PAL, c, .9); t.teinte(x + 1, y, PAL, c, .5); t.teinte(x - 1, y, PAL, c, .5); t.teinte(x, y - 1, PAL, c, .4); t.teinte(x, y + 1, PAL, c, .4);
  }
}
function taches(t, temps) {
  const T = [[C.l1, 1], [C.l2, 1.3], [C.l3, .8], [C.l1, .6]];
  for (let i = 0; i < T.length; i++) {
    const [c, v] = T[i];
    const cx = 480 + Math.sin(temps * .7 * v + i * 1.9) * 330, cy = 430 + Math.sin(temps * .9 * v + i * 2.7) * 110;
    const rx = 46 + (cy - 300) * .12, ry = rx * .38;
    for (let y = Math.round(cy - ry); y <= cy + ry; y++) for (let x = Math.round(cx - rx); x <= cx + rx; x++) {
      const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2;
      if (d < 1) t.teinte(x, y, PAL, c, d > .75 ? .28 : d > .4 ? .4 : .5);
    }
  }
}
function mer(t, temps) {
  // scintillement du soleil sur la mer
  for (let i = 0; i < 24; i++) {
    const x = 150 + Math.round((hacher(i, 0, 95) - .5) * 60), y = Math.round(horizon(x) + 3 + hacher(i, 1, 95) * 40);
    if (Math.sin(temps * 4 + i * 1.3) > .6 && y < BY1) { const xx = x + ((x - 150) % 67 === 0 ? 1 : 0); if (((xx - BAIES[0].x0) % 67) >= 5) t.pt(xx, y, C.c7); }
  }
}

let FOND = null;
function peindreFond() {
  const t = new Toile(W, H);
  peindreCoque(t);
  peindreBaies(t);
  peindreSol(t);
  peindreTrone(t);
  peindreCage(t);
  // projecteurs dans les coins du plafond
  for (const sx of [40, 920]) forme(t, sx - 12, 22, sx + 12, 42, (x, y) => { const u = (x - sx) / 12; return y > 36 ? C.l3 : u < -.3 ? C.w2 : C.w0; });
  // vignette
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const k = lisse(.62, 1.2, Math.hypot((x - 480) / 520, (y - 300) / 330)) * .6;
    if (k > .05) t.teinte(x, y, PAL, C.n0, k);
  }
  FOND = t;
}

export function creer() {
  if (!FOND) peindreFond();
  const t = new Toile(W, H);
  function image(temps) {
    t.copier(FOND);
    mer(t, temps);
    taches(t, temps);
    for (let i = 0; i < BANN.length; i++) banniere(t, BANN[i], temps, i);
    boule(t, temps);
    paillettes(t, temps);
    return t;
  }
  return { image };
}
