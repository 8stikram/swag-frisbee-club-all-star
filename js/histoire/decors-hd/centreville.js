// ---------------------------------------------------------------------------
// AEROPOLIS LA NUIT — CENTRE-VILLE, en pixel art HD (salle 2 du chapitre 1).
//
// Ce fichier porte aussi la boîte à outils des trois salles dehors
// d'Aeropolis (centreville, rue, toit) : palette, ciel, tours, pavés mouillés,
// néons, pluie, voitures volantes, drone du gang, pigeons, vapeur. rue.js et
// toit.js l'importent d'ici : une seule nuit, une seule pluie.
//
// LA LUMIÈRE, déclarée d'abord :
//  - la lune, froide, en haut à droite : elle pose une arête claire sur le
//    flanc droit des tours et des silhouettes du ciel ;
//  - les néons (rose, cyan, or) et les vitrines : des sources basses, saturées,
//    qui teintent la pierre autour d'elles par paliers tramés ;
//  - les lampadaires (rose à gauche, cyan à droite) : une flaque de lumière au
//    sol et un reflet vertical cassé dans les pavés ;
//  - la fontaine, éclairée par-dessous : c'est elle qui fait briller l'or de
//    la statue.
// Le sol est mouillé : c'est la seule surface qui reflète. Il reste sombre au
// milieu, pour que les persos (cernés, vifs) s'en détachent.
//
// LES MATIÈRES : ciel violet tramé, nuages bas éclairés par la ville ; tours
// en béton sombre ; pavés de granit bleu-violet (rangs en perspective) ; dalles
// claires de la place en couronnes ; pierre de la fontaine ; bronze doré de la
// statue (modelé en volumes, reflet spéculaire) ; eau bleu nuit ; métal noir
// des réverbères ; tubes de néon (support sombre, tube, cœur clair, halo).
// ---------------------------------------------------------------------------
import { Toile, Palette, fbm, bruit, hacher, lisse, balayerDisque, balayerEllipse, balayerPoly, spriteDe, glyphes3x5 } from '../../render/pixelart.js';

export const W = 960, H = 600;

export const PAL = new Palette({
  k: '#05040a',
  // Ciel de nuit violette, de haut en bas
  n0: '#06041a', n1: '#0c0826', n2: '#140c34', n3: '#1e1042', n4: '#2c1450', n5: '#401a5a', n6: '#5a2262', n7: '#7a2c66',
  // Tours lointaines, dans la brume violette
  v0: '#0a0816', v1: '#100c20', v2: '#18122c', v3: '#221a3a', v4: '#2e244a', v5: '#3e3260', v6: '#54467a',
  // Pierre et pavés, froids
  s0: '#0b0a12', s1: '#13111c', s2: '#1b1827', s3: '#242033', s4: '#2f2a41', s5: '#3d3752', s6: '#514a68', s7: '#6e6688', s8: '#948cae',
  // Brique
  r0: '#1a0c12', r1: '#28141c', r2: '#381c26', r3: '#4c2632', r4: '#643240', r5: '#7e4252',
  // Métal
  m0: '#08080e', m1: '#121219', m2: '#1e1e28', m3: '#2e2e3a', m4: '#444452', m5: '#62627a', m6: '#8e8ea6', m7: '#c4c4d6',
  // Néon rose
  p0: '#2a0a1e', p1: '#5a1438', p2: '#a8285e', p3: '#f2698c', p4: '#ffc4d4',
  // Néon cyan
  c0: '#06202c', c1: '#0a3a4e', c2: '#167a9a', c3: '#35e0ff', c4: '#c4f8ff',
  // Néon jaune
  y0: '#2e1c08', y1: '#5a3a10', y2: '#a8701a', y3: '#ffd83a', y4: '#fff4b8',
  // Néon rouge-orangé
  o0: '#2a080a', o1: '#4a0e10', o2: '#a0201e', o3: '#ff5340', o4: '#ffb4a4',
  // Néon violet
  u0: '#1a0a2e', u1: '#2e1450', u2: '#6a34b0', u3: '#b07aff', u4: '#e4d0ff',
  // Néon vert
  g0: '#06200f', g1: '#0e3a22', g2: '#1f8048', g3: '#5df08a', g4: '#ccffdc',
  // Bleu roi du gang de Kirkito
  b1: '#0c1448', b2: '#1a2a8e', b3: '#3450d0', b4: '#7a92ff',
  // Bronze doré
  d1: '#3a2410', d2: '#6a4618', d3: '#a8782e', d4: '#d8aa50', d5: '#f6d882', d6: '#fff6d0',
  // Eau
  e1: '#081c36', e2: '#0e3460', e3: '#1c5c94', e4: '#3a8cc8', e5: '#8ad0f4',
  // Fenêtres ambrées
  a1: '#3a1e0c', a2: '#7a4416', a3: '#c47a34', a4: '#ffb85e', a5: '#ffe2a8',
  // Blancs
  w1: '#a8a4bc', w2: '#dcd8ea', w3: '#ffffff',
  // Bois, carton
  t1: '#2e1e16', t2: '#4a3222', t3: '#6e4c32', t4: '#94704a'
});
export const C = PAL.c;
export const CIEL = PAL.sous(['n0', 'n1', 'n2', 'n3', 'n4', 'n5', 'n6', 'n7']);
export const TOURS = PAL.sous(['k', 'v0', 'v1', 'v2', 'v3', 'v4', 'v5', 'v6', 'n5', 'n6']);
export const PAVE = PAL.sous(['s0', 's1', 's2', 's3', 's4', 's5', 's6', 's7']);
export const PIERRE = PAL.sous(['s1', 's2', 's3', 's4', 's5', 's6', 's7', 's8']);
export const BRIQUE = PAL.sous(['r0', 'r1', 'r2', 'r3', 'r4', 'r5', 's2', 's3']);
export const METAL = PAL.sous(['m0', 'm1', 'm2', 'm3', 'm4', 'm5', 'm6', 'm7']);
export const OR = PAL.sous(['d1', 'd2', 'd3', 'd4', 'd5', 'd6']);
export const EAU = PAL.sous(['n1', 'e1', 'e2', 'e3', 'e4', 'e5']);

// Les rampes des néons : [support sombre, tube éteint, tube, cœur, couleur du halo]
export const NEONS = {
  rose: [C.p0, C.p1, C.p3, C.p4, C.p3], cyan: [C.c0, C.c1, C.c3, C.c4, C.c3], jaune: [C.y0, C.y1, C.y3, C.y4, C.y3],
  rouge: [C.o0, C.o1, C.o3, C.o4, C.o3], violet: [C.u0, C.u1, C.u3, C.u4, C.u3], vert: [C.g0, C.g1, C.g3, C.g4, C.g3],
  bleu: [C.b1, C.b2, C.b4, C.w2, C.b3]
};

// ---------------------------------------------------------------------------
// Calques : ce qui s'allume et s'éteint (néon qui grésille, fenêtre, lampe).
// On peint l'état éteint, puis l'état allumé par-dessus, et on garde la
// différence. En jeu, éteindre = reposer les pixels « éteints », seulement là
// où le fond n'a pas été recouvert depuis.
// ---------------------------------------------------------------------------
export function calque(t, eteint, allume) {
  if (eteint) eteint(t);
  const avant = t.px.slice();
  allume(t);
  const idx = [], a = [], b = [];
  for (let i = 0; i < t.px.length; i++) if (t.px[i] !== avant[i]) { idx.push(i); a.push(avant[i]); b.push(t.px[i]); }
  return { idx: Int32Array.from(idx), off: Uint32Array.from(a), on: Uint32Array.from(b) };
}
export function eteindre(t, cq) {
  const p = t.px, I = cq.idx, A = cq.off, B = cq.on;
  for (let i = 0; i < I.length; i++) if (p[I[i]] === B[i]) p[I[i]] = A[i];
}

// ---------------------------------------------------------------------------
// Petits tracés
// ---------------------------------------------------------------------------
// Une silhouette en rectangles, cernée automatiquement.
export function silhouette(l, h, rects, contour = C.k) {
  const px = new Uint32Array(l * h);
  for (const [x, y, w, hh, c] of rects) for (let j = y; j < y + hh; j++) for (let i = x; i < x + w; i++) if (i >= 0 && j >= 0 && i < l && j < h) px[j * l + i] = c;
  const out = px.slice();
  for (let j = 0; j < h; j++) for (let i = 0; i < l; i++) {
    if (px[j * l + i]) continue;
    const v = (a, b) => a >= 0 && b >= 0 && a < l && b < h && px[b * l + a];
    if (v(i - 1, j) || v(i + 1, j) || v(i, j - 1) || v(i, j + 1)) out[j * l + i] = contour;
  }
  return { l, h, px: out };
}
// Teinte d'une zone (rectangle) vers une couleur, en paliers tramés.
export function voile(t, x0, y0, l, h, cible, k) {
  for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + l; x++) t.teinte(x, y, PAL, cible, k);
}
// Halo elliptique : une couronne de pixels plus clairs, qui décroît.
export function halo(t, cx, cy, rx, ry, cible, k, puiss = 1.4, ymin = -1e9, ymax = 1e9) {
  const W = t.l;
  for (let y = Math.max(0, Math.floor(cy - ry), ymin); y <= Math.min(H - 1, cy + ry, ymax); y++) {
    const dy = (y - cy) / ry;
    for (let x = Math.max(0, Math.floor(cx - rx)); x <= Math.min(W - 1, cx + rx); x++) {
      const dx = (x - cx) / rx, d = dx * dx + dy * dy;
      if (d < 1) t.teinte(x, y, PAL, cible, k * (1 - Math.sqrt(d)) ** puiss);
    }
  }
}
// Ombre portée au sol (ellipse, bord tramé).
export function ombreSol(t, cx, cy, rx, ry, k = .55) {
  for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
    const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2;
    if (d < 1) t.teinte(x, y, PAL, C.k, k * Math.min(1, (1 - d) * 2.2));
  }
}
// Texte 3×5 agrandi, avec une ombre d'un pixel.
export function texte(t, txt, x, y, s, c, ombre = C.k, centre = true) {
  const pts = [];
  const larg = glyphes3x5(txt, (gx, gy) => pts.push(gx, gy));
  const x0 = Math.round(centre ? x - larg * s / 2 : x);
  for (const [dx, dy, col] of ombre ? [[1, 1, ombre], [0, 0, c]] : [[0, 0, c]])
    for (let i = 0; i < pts.length; i += 2) t.rect(x0 + pts[i] * s + dx, y + pts[i + 1] * s + dy, s, s, col);
  return larg * s;
}

// Un tube de néon en lettres 3×5 agrandies (s ≥ 2) : support sombre autour,
// tube de couleur, cœur clair d'un pixel qui suit le squelette des lettres,
// halo tramé autour. Renvoie la boîte englobante.
// Police 5×7 pour les grandes enseignes (le A et le M de la 3×5 se lisent mal
// en grand) : sept rangées de cinq bits.
const P57 = {
  A: [14, 17, 17, 31, 17, 17, 17], B: [30, 17, 17, 30, 17, 17, 30], C: [14, 17, 16, 16, 16, 17, 14], D: [28, 18, 17, 17, 17, 18, 28],
  E: [31, 16, 16, 30, 16, 16, 31], F: [31, 16, 16, 30, 16, 16, 16], G: [14, 17, 16, 23, 17, 17, 15], H: [17, 17, 17, 31, 17, 17, 17],
  I: [14, 4, 4, 4, 4, 4, 14], K: [17, 18, 20, 24, 20, 18, 17], L: [16, 16, 16, 16, 16, 16, 31], M: [17, 27, 21, 21, 17, 17, 17],
  N: [17, 17, 25, 21, 19, 17, 17], O: [14, 17, 17, 17, 17, 17, 14], P: [30, 17, 17, 30, 16, 16, 16], R: [30, 17, 17, 30, 20, 18, 17],
  S: [15, 16, 16, 14, 1, 1, 30], T: [31, 4, 4, 4, 4, 4, 4], U: [17, 17, 17, 17, 17, 17, 14], V: [17, 17, 17, 17, 17, 10, 4],
  X: [17, 17, 10, 4, 10, 17, 17], Y: [17, 17, 10, 4, 4, 4, 4], J: [7, 2, 2, 2, 2, 18, 12], Q: [14, 17, 17, 17, 21, 18, 13],
  W: [17, 17, 17, 21, 21, 21, 10], Z: [31, 1, 2, 4, 8, 16, 31], 0: [14, 17, 19, 21, 25, 17, 14], 1: [4, 12, 4, 4, 4, 4, 14],
  2: [14, 17, 1, 2, 4, 8, 31], 3: [31, 2, 4, 2, 1, 17, 14], 4: [2, 6, 10, 18, 31, 2, 2], 5: [31, 16, 30, 1, 1, 17, 14],
  6: [6, 8, 16, 30, 17, 17, 14], 7: [31, 1, 2, 4, 8, 8, 8], 8: [14, 17, 17, 14, 17, 17, 14], 9: [14, 17, 17, 15, 1, 2, 12], '!': [4, 4, 4, 4, 4, 0, 4],
  '°': [12, 18, 18, 12, 0, 0, 0], ' ': [0, 0, 0, 0, 0, 0, 0], "'": [4, 4, 8, 0, 0, 0, 0]
};
function glyphes5x7(txt, f) {
  const l = [...String(txt).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase()];
  l.forEach((ch, i) => { const g = P57[ch] || P57[' ']; for (let r = 0; r < 7; r++) for (let k = 0; k < 5; k++) if ((g[r] >> (4 - k)) & 1) f(i * 6 + k, r); });
  return l.length * 6 - 1;
}
export function neon(t, txt, x, y, s, rampe, { allume = true, halo: rh = 7, force = .42, centre = true, sombre = true, grand = false } = {}) {
  const cel = [];
  const larg = (grand ? glyphes5x7 : glyphes3x5)(txt, (gx, gy) => cel.push([gx, gy]));
  const x0 = Math.round(centre ? x - larg * s / 2 : x), y0 = Math.round(y);
  const plein = new Set(cel.map(([a, b]) => a + ',' + b));
  const L = larg * s, Hh = (grand ? 7 : 5) * s;
  if (allume && rh > 0) {
    for (let yy = y0 - rh; yy < y0 + Hh + rh; yy++) for (let xx = x0 - rh; xx < x0 + L + rh; xx++) {
      let d = 99;
      for (const [a, b] of cel) {
        const dx = Math.max(x0 + a * s - xx, 0, xx - (x0 + a * s + s - 1)), dy = Math.max(y0 + b * s - yy, 0, yy - (y0 + b * s + s - 1));
        const m = Math.max(dx, dy);
        if (m < d) { d = m; if (d === 0) break; }
      }
      if (d > 0 && d <= rh) t.teinte(xx, yy, PAL, rampe[4], force * (1 - (d - 1) / rh) ** 1.3);
    }
  }
  if (sombre) for (const [a, b] of cel) t.rect(x0 + a * s - 1, y0 + b * s - 1, s + 2, s + 2, rampe[0]);
  for (const [a, b] of cel) t.rect(x0 + a * s, y0 + b * s, s, s, allume ? rampe[2] : rampe[1]);
  if (s >= 3 || grand) {
    const c = allume ? rampe[3] : rampe[2], m = s >> 1;
    for (const [a, b] of cel) {
      const cx = x0 + a * s + m, cy = y0 + b * s + m;
      if (allume || ((a + b) & 1)) t.pt(cx, cy, c);
      if (!allume) continue;
      if (plein.has((a + 1) + ',' + b)) for (let k = 1; k < s; k++) t.pt(cx + k, cy, c);
      if (plein.has(a + ',' + (b + 1))) for (let k = 1; k < s; k++) t.pt(cx, cy + k, c);
    }
  }
  return { x0, y0, l: L, h: Hh };
}

// ---------------------------------------------------------------------------
// Le ciel : dégradé tramé, nuages bas éclairés par la ville, étoiles, lune.
// ---------------------------------------------------------------------------
export function ciel(t, h, graine = 7, lune = [820, 52]) {
  const W = t.l;
  for (let y = 0; y < h; y++) {
    const k = y / h;
    for (let x = 0; x < W; x++) {
      let r = 8 + 100 * k ** 2.4, g = 5 + 30 * k ** 2, b = 28 + 70 * k ** 1.3;
      const n = fbm(x * .0045 + 3, y * .022, 4, graine);
      const nuage = lisse(.5, .66, n) * (.35 + k * .9);
      const dessous = lisse(.5, .62, fbm(x * .0045 + 3, (y - 3) * .022, 4, graine)) - lisse(.5, .62, n);
      r += nuage * 36 + Math.max(0, dessous) * 22; g += nuage * 14 + Math.max(0, dessous) * 6; b += nuage * 34 + Math.max(0, dessous) * 16;
      if (lune) {
        const dl = Math.hypot(x - lune[0], (y - lune[1]) * 1.2);
        const ll = Math.max(0, 1 - dl / 190) ** 2;
        r += ll * 16 * (1 + nuage * 2); g += ll * 12 * (1 + nuage * 2); b += ll * 26 * (1 + nuage * 2);
      }
      t.px[y * W + x] = CIEL.tramer(r, g, b, x, y, 1.6);
    }
  }
  for (let i = 0; i < 140; i++) {
    const x = Math.floor(hacher(i, 1, graine + 90) * W), y = Math.floor(hacher(i, 2, graine + 90) * h * .55);
    if (fbm(x * .0045 + 3, y * .022, 4, graine) > .5) continue;
    const v = hacher(i, 3, graine + 90);
    t.pt(x, y, v > .85 ? C.w3 : v > .5 ? C.w1 : C.v6);
    if (v > .96) for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) t.pt(x + dx, y + dy, C.v6);
  }
  if (lune) {
    const [lx, ly] = lune;
    halo(t, lx, ly, 60, 56, C.w1, .3, 1.8);
    balayerDisque(lx, ly, 21, (yy, a, b) => t.hl(a, b, yy, C.v5));
    balayerDisque(lx, ly, 20, (yy, a, b) => {
      for (let x = a; x <= b; x++) {
        const dx = (x - lx) / 20, dy = (yy - ly) / 20;
        const l = -dx * .5 - dy * .6 + .2 + (fbm(x * .18, yy * .18, 3, 77) - .5) * 1.1;
        const cr = fbm(x * .11 + 5, yy * .11, 2, 78);
        t.pt(x, yy, cr > .62 ? (l > .3 ? C.w1 : C.s8) : l > .55 ? C.w3 : l > -.1 ? C.w2 : C.w1);
      }
    });
  }
}

// ---------------------------------------------------------------------------
// Une rangée de tours : béton sombre, arête droite éclairée par la lune,
// fenêtres en grille (ambre, cyan, rose), toits en gradins, antennes, et la
// brume violette de la ville qui monte du pied. `plan` : 0 loin, 1 milieu.
// Renvoie les feux d'antenne (pour les faire clignoter).
// ---------------------------------------------------------------------------
export function tours(t, base, graine, { hmin = 80, hmax = 200, larg = [40, 90], plan = 0, fen = .4, x0 = -20, x1 = t.l + 20, eviter = null } = {}) {
  const W = t.l;
  const feux = [];
  const corps = plan === 0 ? [34, 26, 58] : plan === 1 ? [22, 17, 40] : [15, 12, 28];
  const arete = plan === 0 ? C.v5 : plan === 1 ? C.v4 : C.v3;
  const fpas = plan === 0 ? [4, 5] : plan === 1 ? [6, 7] : [8, 9];
  const fdim = plan === 0 ? [2, 2] : plan === 1 ? [3, 4] : [4, 5];
  let x = x0, i = 0;
  while (x < x1) {
    const w = Math.round(larg[0] + hacher(i, 1, graine) * (larg[1] - larg[0]));
    const h = Math.round(hmin + hacher(i, 2, graine) ** 1.3 * (hmax - hmin)), top = base - h;
    const forme = hacher(i, 3, graine);
    const peindre = (xa, ya, wa, ha) => {
      for (let y = Math.max(0, ya); y < base; y++) for (let xx = xa; xx < xa + wa; xx++) {
        if (xx < 0 || xx >= W) continue;
        const brume = lisse(base - 70, base, y) * .9 + (plan === 0 ? .25 : 0);
        const g = (fbm(xx * .05, y * .05, 2, graine + i) - .5) * 6;
        const r = corps[0] + g + brume * 42, gg = corps[1] + g + brume * 14, b = corps[2] + g + brume * 34;
        let c = TOURS.tramer(r, gg, b, xx, y, 2);
        if (xx === xa) c = C.k;
        else if (xx >= xa + wa - 2) c = arete;
        if (y === ya) c = xx === xa ? C.k : arete;
        t.px[y * W + xx] = c;
      }
    };
    peindre(x, top, w, h);
    // Toit : gradin, réservoir, flèche ou antenne
    if (forme < .28) peindre(x + 5, top - 10, w - 10, 10);
    else if (forme < .45) {
      peindre(x + Math.round(w * .3), top - 18, Math.round(w * .4), 18);
      const ax = x + Math.round(w / 2);
      for (let y = top - 44; y < top - 18; y++) { t.pt(ax, y, C.k); t.pt(ax + 1, y, arete); }
      feux.push([ax, top - 45]);
    } else if (forme < .6) {
      const rx = x + w - 20;
      for (let y = top - 12; y < top; y++) for (let xx = rx; xx < rx + 12; xx++) t.pt(xx, y, xx === rx ? C.k : xx > rx + 9 ? arete : (y & 1) && xx % 3 === 0 ? C.v0 : C.v2);
      t.hl(rx - 1, rx + 12, top - 13, C.k);
    } else if (forme < .7) {
      const ax = x + 6;
      for (let y = top - 26; y < top; y++) t.pt(ax, y, arete);
      feux.push([ax, top - 27]);
    }
    // Fenêtres
    if (!eviter || !eviter(x, w)) {
      for (let y = top + 6, ry = 0; y < base - 8; y += fpas[1], ry++) {
        const etage = hacher(i, ry, graine + 5);
        for (let xx = x + 4, rx = 0; xx < x + w - 4 - fdim[0]; xx += fpas[0], rx++) {
          const v = hacher(i * 31 + rx, ry, graine + 6);
          let c = null;
          if (etage < .18) c = null;
          else if (v < fen) {
            const q = hacher(rx, ry, graine + i + 7);
            c = q < .6 ? [C.a4, C.a3] : q < .75 ? [C.c3, C.c2] : q < .87 ? [C.p3, C.p2] : [C.u3, C.u2];
          }
          for (let j = 0; j < fdim[1]; j++) for (let k2 = 0; k2 < fdim[0]; k2++) {
            const px = c ? (j === 0 && fdim[1] > 2 ? c[0] : (j === fdim[1] - 1 ? c[1] : c[0])) : (plan === 0 ? C.v2 : C.v1);
            t.pt(xx + k2, y + j, plan === 0 && c && hacher(xx, y, 3) < .5 ? c[1] : px);
          }
        }
      }
    }
    x += w + 2 + Math.round(hacher(i, 4, graine) * 6);
    i++;
  }
  return feux;
}

// ---------------------------------------------------------------------------
// Les pavés mouillés, en rangs de perspective : petits au fond, grands devant,
// de largeurs inégales. Chaque pavé : un ton (variation par pierre), une arête
// haute claire (elle renvoie le ciel), un pied sombre, des joints noirs.
// paver() renvoie un masque du sol (un octet par pixel) dont se servent les
// lumières et les reflets : un joint ne brille pas, une arête mouillée oui.
//   0 joint · 1 arête · 2 corps de pierre · 3 hors sol · 4 eau (flaque)
// ---------------------------------------------------------------------------
export const JOINT = 0, ARETE = 1, CORPS = 2, HORS = 3, FLAQUE = 4;
const GAIN = [.3, 1.6, .85, 1, 1.9];
export function paver(t, y0, { ton = [.86, .8, 1.16], base = 44, graine = 5, special = null, hmax = 15, fuite = 300, masque = null, xf = t.l / 2 } = {}) {
  const W = t.l;
  const M = masque || new Uint8Array(W * H).fill(HORS);
  // Perspective : les joints convergent vers un point de fuite au-dessus du
  // fond ; les rangs rapetissent en s'éloignant.
  const yv = y0 - fuite;
  let y = y0, k = 0;
  const ids = new Int16Array(W), us = new Int16Array(W), ls = new Int16Array(W);
  while (y < H) {
    const s0 = (y - yv) / (H - yv);
    const h = Math.max(5, Math.round(hmax * s0 * 1.04));
    const s = (y + h / 2 - yv) / (H - yv);
    // Les coupes du rang, en largeurs inégales mesurées au sol
    let c = 0, cut = xf - (xf + 10) / s - hacher(k, 0, graine) * hmax * 2, largU = 0, debut = 0;
    const suivante = () => { largU = hmax * (1.5 + hacher(c, k, graine + 1) * 1.0); cut += largU; c++; };
    suivante();
    for (let xx = 0; xx < W; xx++) {
      const u = xf + (xx - xf) / s;
      if (xx === 0) { while (cut <= u) suivante(); debut = 0; }
      else if (u >= cut) { while (cut <= u) suivante(); debut = xx; }
      ids[xx] = c; us[xx] = xx - debut; ls[xx] = Math.max(4, Math.round(largU * s));
    }
    for (let j = 0; j < h && y + j < H; j++) {
      const yy = y + j;
      for (let xx = 0; xx < W; xx++) {
        const q = yy * W + xx;
        if (special) {
          const sp = special(xx, yy);
          if (sp === false) continue;
          if (sp) { t.px[q] = PAVE.tramer(sp[0], sp[1], sp[2], xx, yy, 2); M[q] = sp[3]; continue; }
        }
        const u = us[xx], l = ls[xx], id = ids[xx];
        const hv = hacher(id, k, graine + 2), hv2 = hacher(id, k, graine + 3);
        let b = base + (hv - .5) * 22 + (fbm(xx * .21, yy * .37, 2, graine + 4) - .5) * 9 + (fbm(xx * .012, yy * .03, 2, graine + 6) - .5) * 14;
        let type = CORPS;
        // Pierre bombée aux coins arrondis : dessus clair, pied sombre
        const r = h > 9 ? 2 : 1, cu = Math.max(0, r - u, u - (l - 1 - r)), cv = Math.max(0, r - j, j - (h - 1 - r));
        const coin = cu > 0 && cv > 0 && cu + cv > r;
        b += (.45 - j / h) * 16 - (u / l - .3) * 6;
        if (u === 0 || j === 0 || coin) { b = b * .42; type = JOINT; }
        else if (j === 1 || (j === 2 && (u <= 2 || u >= l - 2))) { b += 14; type = ARETE; }
        else if (j === 2) b += 5;
        else if (u === 1) b += 4;
        else if (j >= h - 1) b -= 10;
        else if (u >= l - 1) b -= 6;
        if (type === CORPS && hacher(xx, yy, graine + 5) > .988) b += 13;
        // Quelques pierres plus froides, d'autres plus chaudes
        const vr = ton[0] + (hv2 - .5) * .16, vb = ton[2] + (hv2 - .5) * -.18;
        t.px[q] = PAVE.tramer(b * vr, b * ton[1], b * vb, xx, yy, 2);
        M[q] = type;
      }
    }
    y += h; k++;
  }
  return M;
}
// Une lumière au sol (ellipse), modulée par la matière : les arêtes mouillées
// s'allument, les joints restent noirs.
export function lumiere(t, M, cx, cy, rx, ry, cible, k, puiss = 1.3) {
  const W = t.l;
  for (let y = Math.max(0, Math.floor(cy - ry)); y <= Math.min(H - 1, cy + ry); y++) {
    const dy = (y - cy) / ry;
    for (let x = Math.max(0, Math.floor(cx - rx)); x <= Math.min(W - 1, cx + rx); x++) {
      const dx = (x - cx) / rx, d = dx * dx + dy * dy;
      if (d < 1) t.teinte(x, y, PAL, cible, k * GAIN[M[y * W + x]] * (1 - Math.sqrt(d)) ** puiss);
    }
  }
}
// Reflet vertical d'une lumière dans le sol mouillé : des traînées cassées,
// sous la source, qui s'effacent en descendant.
export function refletSol(t, M, x, y0, larg, long, cible, k, graine = 1) {
  const W = t.l;
  for (let y = Math.max(0, y0); y < Math.min(H, y0 + long); y++) {
    const f = 1 - (y - y0) / long;
    const ond = Math.sin(y * .35 + graine) * 1.5 * (1 - f);
    for (let xx = Math.max(0, Math.floor(x - larg / 2 - 2)); xx <= Math.min(W - 1, x + larg / 2 + 2); xx++) {
      const m = M[y * W + xx];
      if (m === JOINT || m === HORS) continue;
      const bord = Math.abs(xx - x - ond) / (larg / 2 + 1);
      if (bord > 1) continue;
      const casse = fbm(xx * .5, y * .08, 2, graine) > .45 ? 1 : .2;
      t.teinte(xx, y, PAL, cible, k * GAIN[m] * f ** 1.3 * casse * (1 - bord * bord));
    }
  }
}

// Une flaque : un miroir sombre qui renvoie le ciel, une lèvre claire sur son
// bord haut, et le reflet des couleurs qu'on lui donne (traits horizontaux).
// Avec `horizon` (la ligne où le sol rencontre les façades), la flaque renvoie
// vraiment ce qu'il y a au-dessus : les façades et leurs néons, à l'envers,
// tassés, assombris et ridés.
export function flaque(t, M, cx, cy, rx, ry, graine, horizon = null) {
  const W = t.l;
  const ytop = Math.floor(cy - ry - 3), src = t.px.slice(0, Math.max(1, (horizon || 1)) * W);
  for (let y = ytop; y <= cy + ry + 3; y++) for (let x = Math.floor(cx - rx - 6); x <= cx + rx + 6; x++) {
    if (x < 0 || x >= W || y < 0 || y >= H) continue;
    const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 + (fbm(x * .07, y * .14, 2, graine) - .5) * .8;
    if (d >= 1) continue;
    const k = (y - (cy - ry)) / (2 * ry);
    let c;
    if (horizon) {
      const ys = Math.round(horizon - 3 - (y - ytop) * 3.4 - (cy - horizon) * .22);
      const xs = Math.round(x + Math.sin(y * 1.7 + graine) * 1.2);
      c = ys >= 0 && xs >= 0 && xs < W ? PAL.teinter(src[ys * W + xs], C.n1, .25 + k * .15, x, y) : C.n2;
    } else c = CIEL.tramer(20 + k * 34, 10 + k * 10, 44 + k * 36, x, y, 2);
    if (d > .84) c = y < cy ? C.s6 : C.s1;
    else M[y * W + x] = FLAQUE;
    t.pt(x, y, c);
  }
}
// Les ronds de pluie dans une flaque.
export function ondes(t, temps, f, n = 3, graine = 0) {
  for (let i = 0; i < n; i++) {
    const per = .9 + hacher(i, 1, graine) * .5, ph = temps / per + hacher(i, 2, graine), cyc = Math.floor(ph), u = ph - cyc;
    const x = f.cx + (hacher(i, cyc, graine + 3) - .5) * f.rx * 1.2, y = f.cy + (hacher(i, cyc, graine + 4) - .5) * f.ry * .9;
    const r = 1.5 + u * f.rx * .28, k = .6 * (1 - u);
    for (let a = 0; a < 24; a++) {
      const an = a / 24 * Math.PI * 2;
      const px = Math.round(x + Math.cos(an) * r), py = Math.round(y + Math.sin(an) * r * .35);
      if (((px - f.cx) / f.rx) ** 2 + ((py - f.cy) / f.ry) ** 2 < .85) t.teinte(px, py, PAL, C.w2, k);
    }
  }
}

// ---------------------------------------------------------------------------
// La pluie : deux plans de gouttes fines, inclinées par le vent, plus des
// éclaboussures au sol (couronne, puis rond qui s'élargit).
// ---------------------------------------------------------------------------
export function pluie(t, temps, { n = 260, vent = .16, graine = 1, sol = 248 } = {}) {
  const W = t.l;
  const P = t.px;
  for (let i = 0; i < n; i++) {
    const pres = i % 3 === 0;
    const v = pres ? 1050 : 760, L = pres ? 13 : 7, k = pres ? .55 : .32;
    const fin = pres ? sol + hacher(i, 3, graine) * (H - sol) : sol - 10 + hacher(i, 3, graine) * (H - sol);
    const y = (hacher(i, 2, graine) * (H + 80) + temps * v) % (H + 80) - 40;
    if (y > fin) continue;
    const x0 = hacher(i, 1, graine) * (W + 140) - 20;
    for (let j = 0; j < L; j++) {
      const yy = Math.round(y + j);
      if (yy < 0 || yy >= H || yy > fin) continue;
      const xx = Math.round(x0 - (y + j) * vent);
      if (xx < 0 || xx >= W) continue;
      const q = yy * W + xx;
      P[q] = PAL.teinter(P[q], C.w2, k * (.35 + .65 * j / L), xx, yy);
    }
  }
}
export function eclaboussures(t, temps, { n = 46, y0 = 252, y1 = H, graine = 2, sol = null } = {}) {
  const W = t.l;
  for (let i = 0; i < n; i++) {
    const per = .5 + hacher(i, 1, graine) * .45, ph = temps / per + hacher(i, 2, graine), cyc = Math.floor(ph), u = ph - cyc;
    const x = Math.round(8 + hacher(i, cyc, graine + 5) * (W - 16)), y = Math.round(y0 + hacher(i, cyc, graine + 6) ** .8 * (y1 - y0));
    if (sol && !sol(x, y)) continue;
    const e = .6 + (y - y0) / (H - y0) * .7;
    if (u < .14) {
      t.teinte(x, y, PAL, C.w3, .8); t.teinte(x, y - 1, PAL, C.w2, .6);
      t.teinte(x - 1, y - 2, PAL, C.w2, .5); t.teinte(x + 1, y - 2, PAL, C.w2, .5);
    } else if (u < .38) {
      const h2 = Math.round(2 * e);
      t.teinte(x - 2, y - 1 - h2, PAL, C.w2, .55); t.teinte(x + 2, y - 1 - h2, PAL, C.w2, .55);
      t.teinte(x - 1, y - 1, PAL, C.w2, .4); t.teinte(x + 1, y - 1, PAL, C.w2, .4);
      for (let dx = -2; dx <= 2; dx++) t.teinte(x + dx, y, PAL, C.w1, .35);
    } else if (u < .75) {
      const r = (2 + (u - .38) * 9) * e, k = .4 * (1 - (u - .38) / .37);
      for (let a = 0; a < 16; a++) {
        const an = a / 16 * Math.PI * 2;
        t.teinte(Math.round(x + Math.cos(an) * r), Math.round(y + Math.sin(an) * r * .3), PAL, C.w1, k);
      }
    }
  }
}

// ---------------------------------------------------------------------------
// Les voitures volantes d'Aeropolis, de profil : carrosserie, bulle vitrée,
// réacteur, néon sous caisse, phare et feu arrière. Elles regardent à droite.
// ---------------------------------------------------------------------------
function spriteVoiture(clair, moyen, fonce, glow) {
  return spriteDe([
    '.........kkkkkkk..........',
    '.......kkvVVvvvvkk........',
    '......kvVVvvvvvvvvk.......',
    '..kkkkkCCCCCCCCCCCCkkkk...',
    '.kccCCCCCCCCCCCCCCCCCCLk..',
    'kRmmmmmmmmmmmmmmmmmmmmmLk.',
    'kRmmmmmmmmmmmmmmmmmmmmmmk.',
    '.kffffffffffffffffffffk...',
    '..kkgggkkkkkkkkkkgggkk....'
  ], { k: C.k, v: C.c1, V: C.c2, C: clair, c: C.w2, m: moyen, f: fonce, L: C.y4, R: C.o3, g: glow });
}
const VOITURES_SP = [
  spriteVoiture(C.o3, C.o2, C.o1, C.c3), spriteVoiture(C.w2, C.w1, C.s5, C.p3),
  spriteVoiture(C.b4, C.b3, C.b2, C.y3), spriteVoiture(C.y3, C.y2, C.y1, C.c3),
  spriteVoiture(C.u3, C.u2, C.u1, C.g3)
];
export function voituresVolantes(t, temps, y0, { n = 7, xmin = -40, xmax = t.l + 40 } = {}) {
  for (let k = 0; k < n; k++) {
    const voie = k % 2, v = (voie ? -1 : 1) * (60 + (k * 37) % 55), y = Math.round(y0 + voie * 24 + (k % 3) * 5 + Math.sin(temps * 1.7 + k) * 1.2);
    const span = xmax - xmin;
    const x = Math.round((((k * 211 + temps * v) % span) + span) % span + xmin);
    const s = VOITURES_SP[k % VOITURES_SP.length], d = Math.sign(v);
    // Faisceau du phare, devant
    const fx = d > 0 ? x + 24 : x - s.l + 2;
    for (let i = 0; i < 34; i++) for (let j = -1 - (i >> 3); j <= 1 + (i >> 3); j++) t.teinte(fx + d * i, y - s.h + 5 + j, PAL, C.y4, .3 * (1 - i / 34));
    // Lueur sous caisse
    for (let i = 2; i < s.l - 4; i++) for (let j = 0; j < 3; j++) t.teinte(d > 0 ? x - s.l + i + 1 : x - i, y + 1 + j, PAL, s.px[8 * s.l + 4] || C.c3, .35 * (1 - j / 3));
    t.sprite(s, d > 0 ? x - s.l + 1 : x - s.l + 1, y - s.h + 1, d < 0);
  }
}

// Le drone du gang de Kirkito : coque bleu roi, liseré d'or, œil rouge,
// deux rotors, et son projecteur qui balaie le sol.
const DRONE = [0, 1].map(f => spriteDe([
  f ? 'kwwwwwk..........kwwwwwk' : '...kwk............kwk...',
  '....k..............k....',
  '...kkk...kkkkkk...kkk...',
  '..kbbbkkkbBBBBbkkkbbbk..',
  '...kkbbbbbBBBBbbbbbkk...',
  '.....kyyyyyyyyyyyyk.....',
  '......kbbbbrrbbbbk......',
  '.......kkkbbbbkkk.......',
  '..........kkkk..........'
], { k: C.k, w: C.m6, b: C.b2, B: C.b3, y: C.d4, r: C.o3 }));
export function drone(t, temps, y0, { xc = 480, amp = 380, sol = 470, cone = true, M = null } = {}) {
  const x = Math.round(xc + Math.sin(temps * .23) * amp), y = Math.round(y0 + Math.sin(temps * 1.3) * 5);
  if (cone) {
    // Le faisceau : une trame qui s'épaissit en descendant, et la tache au sol
    const gx = x + Math.round(Math.sin(temps * .9) * 50), gy = sol;
    const haut = y + 8, larg = 34;
    balayerPoly([[x - 2, haut], [x + 2, haut], [gx + larg, gy], [gx - larg, gy]], (yy, a, b) => {
      const f = (yy - haut) / (gy - haut);
      const m = a + (b - a) / 2, dmi = (b - a) / 2 + 1;
      for (let xx = a; xx <= b; xx++) {
        const bord = Math.abs(xx - m) / dmi;
        if (bord > .55 && ((xx + yy) & 1)) continue;
        if (f < .5 && ((xx ^ yy) & 3)) continue;
        t.teinte(xx, yy, PAL, C.a5, (.12 + f * .12) * (1 - bord * bord * .7));
      }
    });
    if (M) lumiere(t, M, gx, gy, larg + 12, 12, C.a5, .9, .8); else halo(t, gx, gy, larg + 12, 12, C.a5, .5, .8);
  }
  t.sprite(DRONE[Math.floor(temps * 24) & 1], x - 12, y - 4);
  if (Math.sin(temps * 6) > 0) { t.pt(x - 1, y + 2, C.o4); halo(t, x, y + 2, 5, 4, C.o3, .5); }
}

// Les pigeons : ils picorent, puis s'envolent tous d'un coup (toutes les 11 s).
const PIGEON = [spriteDe([
  '......kk.',
  '.....kwgk',
  '..kkkknkoo',
  '.kwwWWwwk.',
  'kWwwwwwwk.',
  '.kssssk..',
  '...o.o...'
], { k: C.k, w: C.s7, W: C.s8, g: C.s6, n: C.g2, s: C.s5, o: C.a3 }), spriteDe([
  '.........',
  '.........',
  '..kkkk...',
  '.kwwWWkk.',
  'kWwwwwnkk',
  '.ksssskwko',
  '...o.o.kk'
], { k: C.k, w: C.s7, W: C.s8, n: C.g2, s: C.s5, o: C.a3 })];
const PIGEON_VOL = [spriteDe([
  'kk.....kk',
  'kwk...kwk',
  '.kwkkkwk.',
  '..kWWWnko',
  '...kkkk..'
], { k: C.k, w: C.s7, W: C.s8, n: C.g2, o: C.a3 }), spriteDe([
  '.........',
  '..kkkkkk.',
  '.kwWWWnko',
  'kwwk.kkk.',
  'kk.......'
], { k: C.k, w: C.s7, W: C.s8, n: C.g2, o: C.a3 })];
export function pigeons(t, temps, x0, y0, n = 5) {
  const cycle = temps % 11, envol = cycle > 8 ? (cycle - 8) / 3 : 0;
  for (let k = 0; k < n; k++) {
    const bx = Math.round(x0 + k * 17 - 36 + Math.sin(k * 3) * 8), by = y0 + (k % 2) * 7;
    const mir = k % 2 === 1;
    if (envol > 0) {
      const x = bx + envol * (k % 2 ? 300 : -260), y = by - envol * envol * (360 + k * 40) - envol * 40;
      t.sprite(PIGEON_VOL[Math.floor(temps * 12 + k) & 1], x - 4, y - 4, !(k % 2));
    } else {
      ombreSol(t, bx, by, 6, 2, .4);
      const pique = Math.sin(temps * 4 + k * 2.3) > .55 ? 1 : 0;
      const pas = Math.round(Math.sin(temps * .7 + k) * 3);
      t.sprite(PIGEON[pique], bx - 4 + (mir ? -pas : pas), by - 7, mir);
    }
  }
}

// La vapeur d'une bouche d'égout : des bouffées tramées qui montent et se
// défont.
export function vapeur(t, temps, x0, y0, { n = 9, haut = 150, cible = C.s8 } = {}) {
  for (let k = 0; k < n; k++) {
    const ph = (temps * .3 + k / n) % 1;
    const x = x0 + Math.sin(ph * 5 + k) * (4 + ph * 22), y = y0 - ph * haut, r = 5 + ph * 20;
    const kk = .42 * (1 - ph) * Math.min(1, ph * 6);
    for (let yy = Math.floor(y - r * .7); yy <= y + r * .7; yy++) for (let xx = Math.floor(x - r); xx <= x + r; xx++) {
      const d = ((xx - x) / r) ** 2 + ((yy - y) / (r * .7)) ** 2;
      if (d < 1) {
        const f = kk * (1 - d) * (.6 + .8 * fbm(xx * .12, yy * .12 + temps * .6, 2, 9));
        if (f > .04) t.teinte(xx, yy, PAL, cible, f);
      }
    }
  }
}

// ---------------------------------------------------------------------------
// Un réverbère d'Aeropolis : mât noir cerclé, bras courbé, tête en tube de
// néon. Il pose sa flaque de lumière au sol (dans le fond fixe).
// ---------------------------------------------------------------------------
export function reverbere(t, x, ybase, h, rampe, sens = 1) {
  const yt = ybase - h;
  ombreSol(t, x + sens * 4, ybase + 1, 16, 4, .6);
  // Socle
  for (let j = 0; j < 12; j++) for (let i = -6; i <= 6; i++) {
    const w = 6 - (j > 8 ? 0 : j < 3 ? 0 : 1);
    if (Math.abs(i) > w) continue;
    t.pt(x + i, ybase - j, i === -w || j === 0 ? C.k : i >= w - 1 ? C.m4 : i < -w + 3 ? C.m1 : C.m2);
  }
  // Mât
  for (let y = yt; y < ybase - 11; y++) {
    t.pt(x - 2, y, C.k); t.pt(x - 1, y, C.m1); t.pt(x, y, C.m2); t.pt(x + 1, y, C.m4); t.pt(x + 2, y, C.k);
    if ((y - yt) % 38 === 20) { t.hl(x - 3, x + 3, y, C.k); t.hl(x - 2, x + 2, y + 1, C.m3); t.pt(x + 2, y + 1, C.m5); }
  }
  // Bras courbé et tête
  for (let i = 0; i <= 30; i++) {
    const xx = x + sens * i, yy = Math.round(yt - Math.sin(i / 30 * Math.PI * .5) * 8);
    t.pt(xx, yy - 1, C.k); t.pt(xx, yy, C.m4); t.pt(xx, yy + 1, C.m1); t.pt(xx, yy + 2, C.k);
  }
  const hx = x + sens * 30, hy = yt - 8;
  for (let j = 0; j < 7; j++) for (let i = -9; i <= 9; i++) {
    if (j === 0 && Math.abs(i) > 6) continue;
    t.pt(hx + i, hy + j, j === 0 || Math.abs(i) === 9 ? C.k : j < 3 ? C.m3 : C.m1);
  }
  return { hx, hy: hy + 7 };
}
export function lumiereReverbere(t, M, hx, hy, ybase, rampe, k = 1) {
  // Tube allumé
  t.hl(hx - 7, hx + 7, hy, rampe[2]); t.hl(hx - 6, hx + 6, hy + 1, rampe[3]); t.hl(hx - 7, hx + 7, hy + 2, rampe[2]);
  halo(t, hx, hy + 2, 26, 14, rampe[4], .5 * k);
  // Cône
  balayerPoly([[hx - 7, hy + 3], [hx + 7, hy + 3], [hx + 40, ybase], [hx - 40, ybase]], (yy, a, b) => {
    const f = (yy - hy) / (ybase - hy);
    for (let xx = a; xx <= b; xx++) {
      const bord = Math.abs(xx - hx) / (7 + 33 * f);
      if ((xx + yy) & 1 && f < .7) continue;
      t.teinte(xx, yy, PAL, rampe[4], .2 * k * (1 - bord * bord) * (1 - f * .4));
    }
  });
  // Flaque de lumière au sol, puis son reflet qui file vers l'avant
  lumiere(t, M, hx, ybase, 84, 26, rampe[4], .7 * k, 1.1);
  refletSol(t, M, hx, ybase, 20, 150, rampe[4], .55 * k, hx);
}

// ---------------------------------------------------------------------------
// Sculpture en volumes : capsules et ellipsoïdes éclairés (Lambert + reflet),
// ramenés à une rampe tramée, cernés. Pour la statue dorée.
// ---------------------------------------------------------------------------
export function sculpter(t, formes, rampeRGB, pal, lum = [-.55, -.55, .63], { contour = C.k, interieur = null, spec = null } = {}) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const f of formes) {
    const r = Math.max(f.r0 || f.rx || 0, f.r1 || f.ry || 0) + 2;
    const xs = f.cap ? [f.x0, f.x1] : [f.cx], ys = f.cap ? [f.y0, f.y1] : [f.cy];
    x0 = Math.min(x0, ...xs.map(v => v - r)); x1 = Math.max(x1, ...xs.map(v => v + r));
    y0 = Math.min(y0, ...ys.map(v => v - r)); y1 = Math.max(y1, ...ys.map(v => v + r));
  }
  x0 = Math.floor(x0) - 1; y0 = Math.floor(y0) - 1; x1 = Math.ceil(x1) + 1; y1 = Math.ceil(y1) + 1;
  const l = x1 - x0 + 1, h = y1 - y0 + 1;
  const ombre = new Float32Array(l * h), id = new Int16Array(l * h).fill(-1);
  formes.forEach((f, n) => {
    for (let j = 0; j < h; j++) for (let i = 0; i < l; i++) {
      const px = x0 + i + .5, py = y0 + j + .5;
      let nx, ny, inside = false;
      if (f.cap) {
        const dx = f.x1 - f.x0, dy = f.y1 - f.y0, L2 = dx * dx + dy * dy || 1;
        let s = ((px - f.x0) * dx + (py - f.y0) * dy) / L2; s = Math.max(0, Math.min(1, s));
        const cx = f.x0 + dx * s, cy = f.y0 + dy * s, r = f.r0 + (f.r1 - f.r0) * s;
        const ex = px - cx, ey = py - cy, d = Math.hypot(ex, ey);
        if (d <= r) { inside = true; nx = ex / r; ny = ey / r; }
      } else {
        const ex = (px - f.cx) / f.rx, ey = (py - f.cy) / f.ry, d = ex * ex + ey * ey;
        if (d <= 1) { inside = true; nx = ex; ny = ey; }
      }
      if (!inside) continue;
      const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      let v = nx * lum[0] + ny * lum[1] + nz * lum[2];
      // Lumière de dessous (la fontaine) : un rebord chaud
      v = Math.max(v, (ny * .9 + nz * .1) * .42 - .05);
      ombre[j * l + i] = v; id[j * l + i] = f.teinte !== undefined ? 1000 + n : n;
    }
  });
  for (let j = 0; j < h; j++) for (let i = 0; i < l; i++) {
    const q = j * l + i, x = x0 + i, y = y0 + j;
    if (id[q] < 0) {
      const v = (a, b) => a >= 0 && b >= 0 && a < l && b < h && id[b * l + a] >= 0;
      if (v(i - 1, j) || v(i + 1, j) || v(i, j - 1) || v(i, j + 1)) t.pt(x, y, contour);
      continue;
    }
    const f = formes[id[q] % 1000];
    const rr = f.rampe || rampeRGB;
    const s = Math.max(0, Math.min(1, (ombre[q] + .2) / 1.2));
    const a = Math.min(rr.length - 2, Math.floor(s * (rr.length - 1))), fr = s * (rr.length - 1) - a;
    const c0 = rr[a], c1 = rr[a + 1];
    let c = (f.pal || pal).tramer(c0[0] + (c1[0] - c0[0]) * fr, c0[1] + (c1[1] - c0[1]) * fr, c0[2] + (c1[2] - c0[2]) * fr, x, y, 2.2);
    if (spec && ombre[q] > .9) c = spec;
    // Un trait intérieur là où un volume passe devant un autre
    if (interieur && j > 0 && id[q - l] >= 0 && id[q - l] !== id[q] && Math.abs(ombre[q - l] - ombre[q]) > .18) c = interieur;
    t.pt(x, y, c);
  }
}

// ---------------------------------------------------------------------------
// LA SALLE : CENTRE-VILLE — deux écrans et demi de large (2400 × 600) : la
// caméra suit le héros vers la droite, jusqu'à l'entrée du métro.
//
//   x 0–700      le quartier des nouilles : NOODLES, PACHINKO, ARCADE, l'abri
//                de bus et sa pub holographique, AERO COLA et SWAG CLUB sur
//                les toits, une ruelle (x 470–510) ;
//   x 700–1300   la place de la fontaine (statue dorée, cx 1000) : le kiosque
//                AERO NEWS, SUSHI, DONUTS, KARAOKE, DISQUE D'OR au-dessus,
//                une ruelle (x 1220–1262) ;
//   x 1380–1880  le VIEUX THÉÂTRE : façade de brique et de pierre, fenêtres en
//                arc aux rideaux rouges, marquise à ampoules « CE SOIR :
//                RECRUTEMENT », colonnes, double porte, affiches du gang, tapis
//                rouge à plat devant la porte (THEATRE.porte : le Recruteur) ;
//   x 1880–2400  la charrette à yakitori, une ruelle (x 1994–2034), HOTEL,
//                MANGA, BAR, AERO TAXI sur le toit, et l'entrée du métro tout
//                à droite (la sortie).
//
// LUMIÈRES EN PLUS (en plus de la lune, des néons et des vitrines) :
//  - la marquise du théâtre : une rangée d'ampoules chaudes qui courent (elles
//    s'allument à tour de rôle), qui dore la façade sous elle, le trottoir,
//    le tapis rouge et les pavés devant ;
//  - trois réverbères : rose (x 120, faux contact), jaune (x 1300), cyan
//    (x 2260, devant le métro) ;
//  - la pub holographique de l'abri de bus : cyan, balayée par une ligne ;
//  - au fond de chaque ruelle, une ampoule ambrée au-dessus d'une porte de
//    service ; de la vapeur sort du caniveau à l'entrée ;
//  - le kiosque et la charrette : de petites ampoules chaudes à l'intérieur.
// MATIÈRES EN PLUS : brique rouge du théâtre, pierre de taille des colonnes et
// de la corniche, dorures, velours rouge (rideaux, tapis, cordons), bois de
// la charrette, tôle verte du kiosque et des bennes, verre de l'abri de bus.
// ---------------------------------------------------------------------------
export const LARGEUR = 2400;
// Ce dont le jeu se sert : BORNES et OBSTACLES par les PIEDS des persos ;
// SORTIE et THEATRE.porte au centre du perso (les pieds 48 px plus bas).
export const BORNES = [50, 254, 2350, 588];
export const OBSTACLES = [[890, 386, 1110, 428]];          // le bassin de la fontaine
export const SORTIE = [2290, 300, 2400, 520];               // l'entrée du métro
export const THEATRE = { x0: 1380, x1: 1880, porte: [1630, 206] };
export const RUELLES = [490, 1241, 2014];                   // le milieu des trois ruelles (pieds à y ≈ 254)

const LW = LARGEUR;
const SOL = 248;                       // le sol commence ici (bordure du trottoir au-dessus)
const FONT = { cx: 1000, cy: 406, rx: 112, ry: 32, mur: 15 };
const PLACE = { cx: 1000, cy: 410, rx: 210, ry: 70 };
const DX = FONT.cx - 480;              // la statue a été dessinée pour cx 480
const LAMPES = [{ x: 120, base: 300, h: 148, r: NEONS.rose, s: 1 }, { x: 1300, base: 300, h: 148, r: NEONS.jaune, s: -1 }, { x: 2260, base: 300, h: 148, r: NEONS.cyan, s: -1 }];
const FLAQUES = [
  { cx: 214, cy: 330, rx: 44, ry: 8 }, { cx: 640, cy: 470, rx: 30, ry: 6 }, { cx: 330, cy: 548, rx: 62, ry: 11 },
  { cx: 760, cy: 370, rx: 40, ry: 7 }, { cx: 900, cy: 560, rx: 46, ry: 9 }, { cx: 1290, cy: 500, rx: 50, ry: 9 },
  { cx: 1480, cy: 360, rx: 40, ry: 7 }, { cx: 1770, cy: 530, rx: 60, ry: 10 }, { cx: 1990, cy: 336, rx: 44, ry: 8 },
  { cx: 2140, cy: 470, rx: 36, ry: 7 }, { cx: 2330, cy: 566, rx: 46, ry: 9 }
];
const EGOUTS = [{ x: 470, y: 556 }, { x: 1850, y: 456 }];
const RUE_HAUT = { 490: 170, 1241: 156, 2014: 166 };      // le haut de chaque ruelle (le toit le plus bas des deux voisins)
const dansPlace = (x, y) => ((x - PLACE.cx) / PLACE.rx) ** 2 + ((y - PLACE.cy) / PLACE.ry) ** 2 < 1;
const dansBassin = (x, y) => ((x - FONT.cx) / FONT.rx) ** 2 + ((y - FONT.cy) / FONT.ry) ** 2 < 1.02 || (Math.abs(x - FONT.cx) < FONT.rx && y >= FONT.cy && y < FONT.cy + FONT.ry + FONT.mur + 1);
// le tapis rouge, à plat, de la porte du théâtre jusqu'aux pavés
const TAPIS = { y0: 226, y1: 326, l0: 22, l1: 36 };
const dansTapis = (x, y) => y >= TAPIS.y0 && y < TAPIS.y1 && Math.abs(x - THEATRE.porte[0]) <= TAPIS.l0 + (TAPIS.l1 - TAPIS.l0) * (y - TAPIS.y0) / (TAPIS.y1 - TAPIS.y0);

// Les grands panneaux publicitaires sur les toits.
const PANNEAUX = [
  { x: 60, y: 40, l: 170, h: 90, titre: 'AERO COLA', rampe: NEONS.rose, fond: [[58, 10, 74], [138, 26, 106]], motif: 'cola' },
  { x: 420, y: 30, l: 150, h: 70, titre: 'SWAG CLUB', rampe: NEONS.violet, fond: [[34, 12, 70], [90, 36, 140]], motif: 'disque' },
  { x: 900, y: 20, l: 200, h: 70, titre: "DISQUE D'OR", rampe: NEONS.cyan, fond: [[10, 42, 74], [26, 106, 138]], motif: 'disque' },
  { x: 1545, y: 4, l: 170, h: 66, titre: 'VIEUX THEATRE', rampe: NEONS.jaune, fond: [[74, 42, 10], [138, 90, 26]], motif: 'theatre' },
  { x: 1960, y: 40, l: 160, h: 80, titre: 'AERO TAXI', rampe: NEONS.vert, fond: [[8, 50, 30], [20, 110, 70]], motif: 'taxi' }
];
const P_THEATRE = 3;

function panneau(t, P) {
  const { x, y, l, h } = P;
  // Pieds et passerelle
  for (const px of [x + Math.round(l * .22), x + Math.round(l * .78)]) {
    for (let yy = y + h + 5; yy < y + h + 64; yy++) { t.pt(px - 1, yy, C.k); t.pt(px, yy, C.m3); t.pt(px + 1, yy, C.m2); t.pt(px + 2, yy, C.k); }
    for (let k = 0; k < 4; k++) t.ligne(px - 8 + (k & 1) * 16, y + h + 8 + k * 14, px + 8 - (k & 1) * 16, y + h + 22 + k * 14, C.m1);
  }
  t.rect(x - 4, y + h + 4, l + 8, 3, C.k); t.hl(x - 3, x + l + 3, y + h + 5, C.m3);
  // Cadre
  t.rect(x - 4, y - 4, l + 8, h + 8, C.k);
  t.hl(x - 3, x + l + 2, y - 3, C.m5); t.rect(x - 3, y - 2, l + 6, 1, C.m3);
  t.rect(x - 3, y + h + 1, l + 6, 2, C.m2);
  // Affiche : dégradé tramé et motif
  const [f0, f1] = P.fond;
  for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + l; xx++) {
    const k = (yy - y) / h, g = (fbm(xx * .06, yy * .06, 2, 50) - .5) * 10;
    t.pt(xx, yy, PAL.tramer(f0[0] + (f1[0] - f0[0]) * k + g, f0[1] + (f1[1] - f0[1]) * k + g, f0[2] + (f1[2] - f0[2]) * k + g, xx, yy, 1.5));
  }
  if (P.motif === 'cola') {
    // La bouteille, la vague de soda, des bulles
    const bx = x + l - 30, by = y + 10;
    for (let j = 0; j < h - 16; j++) {
      const w = j < 12 ? 3 : j < 22 ? 3 + (j - 12) * .6 : 9;
      for (let i = -Math.round(w); i <= Math.round(w); i++) t.pt(bx + i, by + j, Math.abs(i) === Math.round(w) ? C.k : i < -w + 3 ? C.p4 : j > 30 && j < 42 ? C.w2 : C.p1);
    }
    t.rect(bx - 3, by - 3, 7, 3, C.o3);
    for (let i = 0; i < 9; i++) t.pt(x + 14 + hacher(i, 1, 51) * (l - 60), y + h - 14 - hacher(i, 2, 51) * 40, C.p4);
    for (let xx = x; xx < x + l; xx++) { const yy = Math.round(y + h - 10 + Math.sin(xx * .12) * 3); for (let j = yy; j < y + h; j++) t.pt(xx, j, j === yy ? C.p4 : C.p2); }
  } else if (P.motif === 'disque') {
    const dx = x + 26, dy = y + h / 2;
    balayerEllipse(dx, dy, 18, 18, (yy, a, b) => { for (let xx = a; xx <= b; xx++) { const r = Math.hypot(xx - dx, yy - dy); t.pt(xx, yy, r > 16 ? C.k : r < 4 ? C.d2 : (xx - dx) + (yy - dy) < -8 ? C.d6 : r % 5 < 1 ? C.d3 : C.d4); } });
    for (let k = 0; k < 4; k++) t.hl(x + 48, x + 56 + k * 4, y + 14 + k * 4, C.c2);
  } else if (P.motif === 'theatre') {
    // Les deux masques
    for (const [mx, triste] of [[x + 18, 0], [x + l - 20, 1]]) {
      balayerEllipse(mx, y + h / 2 - 4, 10, 13, (yy, a, b) => { for (let xx = a; xx <= b; xx++) t.pt(xx, yy, xx === a || xx === b ? C.k : xx < mx - 4 ? C.w3 : C.w2); });
      t.rect(mx - 6, y + h / 2 - 9, 3, 2, C.k); t.rect(mx + 3, y + h / 2 - 9, 3, 2, C.k);
      for (let i = -4; i <= 4; i++) t.pt(mx + i, y + h / 2 + 2 + Math.round((triste ? -1 : 1) * (4 - Math.abs(i)) * .5), C.k);
    }
  } else if (P.motif === 'taxi') {
    // Un taxi volant jaune, en grand, qui file vers la droite, et ses traits de vitesse
    const s = VOITURES_SP[3];
    for (let j = 0; j < s.h; j++) for (let i = 0; i < s.l; i++) { const c = s.px[j * s.l + i]; if (c) t.rect(x + 14 + i * 2, y + 6 + j * 2, 2, 2, c); }
    for (let k = 0; k < 4; k++) t.hl(x + 4, x + 10 + (k & 1) * 4, y + 12 + k * 5, C.g3);
  }
  // Spots au-dessus, et leur lumière sur l'affiche
  for (const sx of [x + 18, x + l - 22]) {
    t.rect(sx - 1, y - 12, 3, 8, C.k); t.pt(sx, y - 11, C.m4); t.rect(sx - 3, y - 14, 7, 3, C.m2); t.hl(sx - 3, sx + 3, y - 15, C.k);
    balayerPoly([[sx - 2, y - 4], [sx + 2, y - 4], [sx + 30, y + h], [sx - 30, y + h]], (yy, a, b) => {
      for (let xx = a; xx <= b; xx++) if (xx >= x && xx < x + l) t.teinte(xx, yy, PAL, C.y4, .2 * (1 - (yy - y) / h * .8));
    });
  }
}

function peindreFond() {
  const t = new Toile(LW, H);
  ciel(t, 236, 7, [2300, 50]);
  // Deux plans de tours : la ville au loin, puis le quartier.
  const feux = tours(t, 236, 31, { hmin: 120, hmax: 220, larg: [30, 70], plan: 0, fen: .35 });
  feux.push(...tours(t, 238, 37, { hmin: 70, hmax: 150, larg: [50, 100], plan: 1, fen: .3 }));
  for (const P of PANNEAUX) panneau(t, P);
  // Façades basses du quartier : rez-de-chaussée en vitrines, ruelles, théâtre
  facadesBasses(t);
  for (const x of RUELLES) ruelle(t, x);
  theatre(t);
  // Trottoir : dalles de béton, bordure de granit éclairée, caniveau
  for (let y = 226; y < SOL; y++) for (let x = 0; x < LW; x++) {
    let c;
    if (y < 239) {
      const joint = (x + (y < 232 ? 0 : 23)) % 46 === 0 || y === 232;
      const v = 40 + (hacher(Math.floor((x + (y < 232 ? 0 : 23)) / 46), y < 232 ? 0 : 1, 61) - .5) * 8 + (fbm(x * .12, y * .3, 2, 60) - .5) * 9;
      c = joint ? C.s1 : PIERRE.tramer(v * .92, v * .86, v * 1.12, x, y, 2);
    }
    else if (y === 239) c = C.k; else if (y === 240) c = C.s7; else if (y === 241) c = C.s5; else if (y < 245) c = (x % 31 === 0 ? C.s2 : C.s4); else if (y === 245) c = C.s1; else c = C.k;
    t.px[y * LW + x] = c;
  }
  // Les pavés, et la place en couronnes de dalles claires autour de la fontaine
  const M = paver(t, SOL, {
    special: (x, y) => {
      if (!dansPlace(x, y)) return null;
      const dx = (x - PLACE.cx) / PLACE.rx, dy = (y - PLACE.cy) / PLACE.ry, rn = Math.hypot(dx, dy);
      const anneau = Math.floor(rn * 8), a = Math.atan2(dy, dx);
      const nb = 12 + anneau * 8, pos = (a / (Math.PI * 2) + .5 + anneau * .037) * nb;
      const sect = Math.floor(pos), fr = rn * 8 - anneau, fa = pos - sect;
      const larg = rn * PLACE.rx * Math.PI * 2 / nb;
      const joint = fr < .1 || fa * larg < 1;
      let v = 60 + (hacher(anneau, sect, 44) - .5) * 14 + (fbm(x * .2, y * .3, 2, 45) - .5) * 8, type = CORPS;
      if (joint) { v *= .42; type = JOINT; } else if (fr < .24 && dy < 0) { v += 10; type = ARETE; }
      if (anneau === 7) v *= .8;
      return [v * .92, v * .84, v * 1.1, type];
    }
  });
  // La pierre s'assombrit vers l'avant : le fond est éclairé par les vitrines
  for (let y = SOL; y < H; y++) { const k = lisse(SOL + 60, H, y) * .4; if (k > 0) for (let x = 0; x < LW; x++) t.teinte(x, y, PAL, C.k, k); }
  // Lumière des vitrines au sol, et celle, chaude, de la marquise du théâtre
  for (const v of VITRINES) lumiere(t, M, v.x + v.l / 2, SOL, v.l * .75, 36, C.a4, .42);
  lumiere(t, M, THEATRE.porte[0], SOL + 4, 230, 64, C.a5, .5, 1.2);
  for (const x of RUELLES) lumiere(t, M, x, SOL, 34, 16, C.a3, .35);
  lumiere(t, M, 600, SOL, 60, 20, C.c3, .4);                  // la pub holographique de l'abri de bus
  // Le tapis rouge du théâtre, à plat (trottoir puis pavés), posé après les lumières : il reste rouge
  tapis(t, M);
  // Bouches d'égout
  for (const E of EGOUTS) {
    balayerEllipse(E.x, E.y, 28, 8, (y, a, b) => { t.hl(a, b, y, C.k); for (let x = a; x <= b; x++) M[y * LW + x] = HORS; });
    balayerEllipse(E.x, E.y - 1, 25, 6, (y, a, b) => { for (let x = a; x <= b; x++) t.pt(x, y, (x - E.x) % 5 === 0 ? C.m0 : y < E.y - 3 ? C.m4 : C.m2); });
    ecrireDiscret(t, 'AERO', E.x, E.y - 3);
  }
  // Flaques
  for (const f of FLAQUES) flaque(t, M, f.cx, f.cy, f.rx, f.ry, Math.round(f.cx), 239);
  // Ce que la nuit laisse traîner : prospectus du gang, papiers, canettes
  for (let i = 0; i < 86; i++) {
    const x = Math.round(20 + hacher(i, 1, 66) * (LW - 40)), y = Math.round(SOL + 14 + hacher(i, 2, 66) ** .8 * (H - SOL - 20));
    if (dansBassin(x, y) || dansTapis(x, y) || M[y * LW + x] === FLAQUE || M[y * LW + x] === HORS) continue;
    const s = 1 + (y - SOL) / (H - SOL);
    if (i % 4 === 0) {
      // Prospectus bleu roi et or : la tête de Kirkito
      const l = Math.round(6 * s), h = Math.round(4 * s);
      for (let j = 0; j < h; j++) for (let k = 0; k < l; k++) t.pt(x + k + (j >> 1), y + j, j === 0 || k === 0 ? C.b3 : (k === l >> 1 && j === h >> 1) ? C.d4 : C.b2);
      t.hl(x + 1, x + l, y + h, C.k);
    } else if (i % 4 === 1) { t.pt(x, y, C.o3); t.pt(x + 1, y, C.w2); t.pt(x + 2, y, C.o2); t.hl(x, x + 2, y + 1, C.k); }
    else { const l = Math.round(4 * s); t.hl(x, x + l, y, C.w1); t.hl(x + 1, x + l - 1, y - 1, C.w2); t.hl(x, x + l, y + 1, C.s1); }
  }
  // Le mobilier du trottoir
  abriBus(t);
  kiosque(t);
  charrette(t);
  cordons(t);
  // Entrée du métro, à droite
  entreeMetro(t);
  // La fontaine
  fontaine(t);
  for (let y = FONT.cy - FONT.ry - 2; y < FONT.cy + FONT.ry + FONT.mur + 2; y++) for (let x = FONT.cx - FONT.rx - 2; x <= FONT.cx + FONT.rx + 2; x++) if (dansBassin(x, y)) M[y * LW + x] = HORS;
  // Réverbères
  const tetes = LAMPES.map(L => reverbere(t, L.x, L.base, L.h, L.r, L.s));
  // Reflets verticaux dans les pavés mouillés : vitrines, panneaux, marquise, fontaine
  for (const v of VITRINES) refletSol(t, M, v.x + v.l / 2, SOL + 1, v.l * .6, 90, v.c, .55, v.x);
  const RP = [C.p3, C.u3, C.c3, C.y3, C.g3];
  PANNEAUX.forEach((P, i) => refletSol(t, M, P.x + P.l / 2, SOL + 1, P.l * .45, 120 + (i & 1) * 30, RP[i], .36, 3 + i));
  refletSol(t, M, TOTEM, SOL + 1, 14, 60, C.y3, .5, 8);
  refletSol(t, M, THEATRE.porte[0] - 120, SOL + 1, 50, 120, C.a4, .4, 11);
  refletSol(t, M, THEATRE.porte[0] + 120, SOL + 1, 50, 120, C.a4, .4, 12);
  refletSol(t, M, 600, SOL + 1, 30, 80, C.c3, .4, 13);
  refletSol(t, M, FONT.cx, FONT.cy + FONT.ry + FONT.mur + 1, 50, 110, C.d5, .5, 6);
  // Feux des antennes des tours (rouge sombre ; on les allume à l'image)
  for (const [x, y] of feux) t.pt(x, y, C.o1);
  // Calques de ce qui s'allume
  const cq = {};
  cq.lampes = LAMPES.map((L, i) => calque(t, null, tt => lumiereReverbere(tt, M, tetes[i].hx, tetes[i].hy, L.base, L.r)));
  cq.neons = PANNEAUX.map(P => calque(t, tt => neon(tt, P.titre, P.x + P.l / 2, P.y + P.h - 23, 2, P.rampe, { allume: false, grand: true }),
    tt => neon(tt, P.titre, P.x + P.l / 2, P.y + P.h - 23, 2, P.rampe, { grand: true, halo: 8, force: .5 })));
  cq.enseignes = VITRINES.map(v => calque(t, tt => neon(tt, v.nom, v.x + v.l / 2, 182, 2, v.r, { allume: false, halo: 0 }),
    tt => neon(tt, v.nom, v.x + v.l / 2, 182, 2, v.r, { halo: 5, force: .45 })));
  return { t, feux, cq, M };
}

function ecrireDiscret(t, txt, x, y) {
  glyphes3x5(txt, (gx, gy) => t.pt(Math.round(x - 7 + gx), y - 2 + gy, C.m1));
}

// Les façades basses entre les tours : rez-de-chaussée vitré, auvents, petites
// enseignes au néon.
const VITRINES = [
  { x: 6, l: 86, nom: 'NOODLES', r: NEONS.rouge, c: C.o3 },
  { x: 262, l: 92, nom: 'PACHINKO', r: NEONS.violet, c: C.u3, genre: 'pachinko' },
  { x: 376, l: 82, nom: 'ARCADE', r: NEONS.cyan, c: C.c3, genre: 'pachinko' },
  { x: 800, l: 72, nom: 'SUSHI', r: NEONS.rouge, c: C.o3 },
  { x: 1010, l: 86, nom: 'DONUTS', r: NEONS.rose, c: C.p3, genre: 'hall' },
  { x: 1124, l: 86, nom: 'KARAOKE', r: NEONS.violet, c: C.u3, genre: 'bar' },
  { x: 2044, l: 96, nom: 'HOTEL', r: NEONS.vert, c: C.g3, genre: 'hall' },
  { x: 2162, l: 86, nom: 'MANGA', r: NEONS.jaune, c: C.y3 },
  { x: 2342, l: 50, nom: 'BAR', r: NEONS.rose, c: C.p3, genre: 'bar' }
];
// Les immeubles bas : [x0, largeur, toit] (les trous entre eux : les ruelles, le théâtre)
const BLOCS = [
  [0, 100, 156], [100, 150, 176], [250, 116, 150], [366, 104, 160],
  [510, 130, 170], [640, 110, 150], [750, 130, 180], [880, 120, 160], [1000, 110, 172], [1110, 110, 150],
  [1262, 118, 156],
  [1880, 114, 166], [2034, 116, 146], [2150, 130, 180], [2280, 120, 160]
];
function facadesBasses(t) {
  BLOCS.forEach(([x0, l, top], n) => {
    const brique = n % 2 === 0;
    for (let y = top; y < 226; y++) for (let x = x0; x < x0 + l && x < LW; x++) {
      let c;
      if (brique) {
        const rang = Math.floor((y - top) / 4), dec = rang & 1 ? 5 : 0;
        const joint = (y - top) % 4 === 3 || (x + dec) % 10 === 0;
        const v = (hacher(Math.floor((x + dec) / 10), rang, 80 + n) - .5) * 12 + (fbm(x * .06, y * .06, 2, 81) - .5) * 14;
        c = BRIQUE.tramer(joint ? 30 : 52 + v, joint ? 16 : 24 + v * .5, joint ? 24 : 34 + v * .6, x, y, 2);
      } else {
        const v = (fbm(x * .05, y * .08, 3, 82 + n) - .5) * 12 + ((y - top) % 22 === 0 ? -10 : 0);
        c = PIERRE.tramer(34 + v, 31 + v, 46 + v, x, y, 2);
      }
      if (x === x0) c = C.k; else if (x >= x0 + l - 2) c = C.s5;
      t.px[y * LW + x] = c;
    }
    // Corniche
    t.hl(x0, x0 + l - 1, top, C.k); t.hl(x0, x0 + l - 1, top + 1, brique ? C.r5 : C.s6); t.hl(x0, x0 + l - 1, top + 2, C.s2);
    // Fenêtres des étages
    for (let y = top + 8; y < 186; y += 20) for (let x = x0 + 8; x < x0 + l - 18; x += 22) {
      const on = hacher(x, y, 83) < .38, q = hacher(x, y, 84);
      const coul = q < .7 ? [C.a4, C.a3, C.a2] : [C.c3, C.c2, C.c1];
      for (let j = -1; j < 13; j++) for (let i = -1; i < 13; i++) {
        let c;
        if (i < 0 || j < 0 || i > 11 || j > 11) c = C.k;
        else if (i === 6 || j === 5) c = C.k;
        else if (on) c = j < 2 ? coul[0] : (i + j) % 7 === 0 ? coul[2] : coul[1];
        else c = (i + j < 6 && j < 4) ? C.v4 : C.v1;
        t.pt(x + i, y + j, c);
      }
      t.hl(x - 2, x + 13, y + 13, C.s6); t.hl(x - 2, x + 13, y + 14, C.s1);
      if (on) halo(t, x + 6, y + 6, 14, 12, coul[0], .18, 1.5);
    }
  });
  // Les vitrines du rez-de-chaussée
  for (const v of VITRINES) vitrine(t, v, 201, 25);
}

// Une vitrine éclairée de l'intérieur : salle chaude, étagères et leurs
// bouteilles, lampes suspendues, clients à contre-jour, comptoir, montants,
// reflets obliques sur la vitre. L'auvent rayé au-dessus.
export function vitrine(t, v, y0, h, genre = v.genre || 'resto') {
  const { x, l } = v;
  for (let j = 0; j < h; j++) for (let i = 0; i < l; i++) {
    const k = j / h;
    let c = PAL.tramer(255 - k * 70, 196 - k * 86, 120 - k * 80, x + i, y0 + j, 1.6);
    // Étagères du fond et ce qu'elles portent
    if (j === 9 || j === 15) c = C.a2;
    else if ((j === 7 || j === 8 || j === 13 || j === 14) && (i & 1) && hacher(i >> 1, j >> 3, x) < .7) {
      const q = hacher(i, j >> 3, x + 1);
      c = q < .25 ? C.o3 : q < .45 ? C.c3 : q < .6 ? C.g3 : q < .75 ? C.w2 : q < .88 ? C.u3 : C.y3;
      if (j === 7 || j === 13) c = PAL.teinter(c, C.w3, .3, x + i, y0 + j);
    }
    if (genre === 'pachinko' && j > 3 && j < h - 6 && i % 12 < 7) {
      // Rangées de machines : façades chromées, billes, petits écrans
      const u = i % 12;
      c = u === 0 || u === 6 ? C.m1 : j < 8 ? ((i + j) & 1 ? C.c3 : C.c4) : j === 12 ? C.y3 : (u + j) % 3 === 0 ? C.w3 : C.m5;
    }
    t.pt(x + i, y0 + j, c);
  }
  // Lampes suspendues (lanternes rouges pour les nouilles)
  for (let i = 9; i < l - 6; i += 22) {
    for (let j = 0; j < 4; j++) t.pt(x + i, y0 + j, C.a1);
    if (genre === 'resto') {
      balayerEllipse(x + i, y0 + 6, 3, 2, (yy, a, b) => { for (let xx = a; xx <= b; xx++) t.pt(xx, yy, yy < y0 + 6 ? C.o4 : C.o3); });
      t.pt(x + i, y0 + 9, C.y3);
    } else { t.rect(x + i - 1, y0 + 4, 3, 2, C.w3); t.pt(x + i, y0 + 6, C.a5); }
  }
  // Clients à contre-jour, assis au comptoir
  for (let n = 0; n < Math.max(1, Math.floor(l / 40)); n++) {
    const cx = x + 14 + Math.round(hacher(n, 1, x) * (l - 28)), dos = hacher(n, 2, x) > .5;
    balayerDisque(cx, y0 + 11, 3, (yy, a, b) => t.hl(a, b, yy, C.a1));
    for (let j = 14; j < h - 5; j++) { const w = j < 16 ? 4 : 6; t.hl(cx - w, cx + w, y0 + j, C.a1); }
    t.pt(cx + (dos ? -3 : 3), y0 + 10, C.a2);
    if (genre === 'resto') { t.hl(cx + 5, cx + 9, y0 + 14, C.a1); t.pt(cx + 9, y0 + 13, C.w2); }   // les baguettes
  }
  // Comptoir
  for (let j = h - 6; j < h; j++) for (let i = 0; i < l; i++) t.pt(x + i, y0 + j, j === h - 6 ? C.t4 : j === h - 5 ? C.t3 : i % 7 === 0 ? C.t1 : C.t2);
  // Reflets obliques sur la vitre
  for (let j = 0; j < h; j++) for (let i = 0; i < l; i++) {
    const d = (i + j * .8 + x) % 41;
    if (d < 2 || (d > 5 && d < 6.5)) t.teinte(x + i, y0 + j, PAL, C.w3, .45);
  }
  // Cadre, montants, appui
  for (let j = -1; j <= h; j++) { t.pt(x - 1, y0 + j, C.k); t.pt(x, y0 + j, C.m2); t.pt(x + l - 1, y0 + j, C.m2); t.pt(x + l, y0 + j, C.k); }
  for (let i = 30; i < l - 10; i += 30) for (let j = 0; j < h; j++) { t.pt(x + i, y0 + j, C.m1); t.pt(x + i + 1, y0 + j, C.m3); }
  t.hl(x - 2, x + l + 1, y0 + h, C.s6); t.hl(x - 2, x + l + 1, y0 + h + 1, C.s2);
  // Auvent rayé, son ourlet festonné et son ombre
  for (let i = -4; i < l + 4; i++) for (let j = 0; j < 7; j++) {
    const raie = ((i + 40) >> 3) & 1;
    let c = raie ? (j < 2 ? v.r[3] : j < 5 ? v.r[2] : v.r[1]) : (j < 2 ? C.w3 : j < 5 ? C.w2 : C.w1);
    if (j === 6 && (i & 3) === 3) continue;
    t.pt(x + i, y0 - 7 + j, c);
  }
  t.hl(x - 5, x + l + 4, y0 - 8, C.k);
  for (let i = -4; i < l + 4; i++) if ((i & 3) !== 3) t.pt(x + i, y0, C.k);
  halo(t, x + l / 2, y0 + 14, l * .75, 24, C.a4, .28, 1.4, y0 + h + 2);
}

// Une ruelle entre deux immeubles : un couloir sombre qui s'enfonce, une porte
// de service sous son ampoule, un escalier de secours, une benne, des sacs.
// C'est par là que sortent les hommes de main.
function ruelle(t, xc) {
  const a = xc - 20, b = xc + 20, top = RUE_HAUT[xc], fond = { a: xc - 9, b: xc + 9, y0: top + 12, y1: 210 };
  for (let y = top; y < 226; y++) for (let x = a; x <= b; x++) {
    let c;
    const dedans = x >= fond.a && x <= fond.b && y >= fond.y0 && y < fond.y1;
    if (dedans) {
      // le mur du fond, très loin : brique noyée d'ombre, plus claire sous l'ampoule
      const l = Math.max(0, 1 - Math.hypot(x - xc, (y - fond.y0 - 6) * 1.4) / 26);
      const j = (y % 3 === 0) || ((x + (Math.floor(y / 3) & 1) * 2) % 5 === 0);
      c = BRIQUE.tramer((j ? 16 : 24) + l * 40, (j ? 9 : 12) + l * 22, (j ? 14 : 18) + l * 12, x, y, 2);
    } else if (y >= fond.y1) {
      // le sol de la ruelle, mouillé, qui vient vers nous
      const k = (y - fond.y1) / (226 - fond.y1);
      c = PAVE.tramer(14 + k * 10, 12 + k * 9, 22 + k * 14, x, y, 2);
      if (Math.abs(x - xc) < 3 + k * 6 && (y & 1)) c = C.s3;          // la rigole au milieu
    } else {
      // les murs latéraux, en biais : plus clairs à gauche (lune), noirs à droite
      const g = x < xc;
      const v = (fbm(x * .2, y * .08, 2, 150 + xc) - .5) * 6;
      c = g ? PIERRE.tramer(22 + v, 19 + v, 32 + v, x, y, 2) : TOURS.tramer(9 + v, 7 + v, 16 + v, x, y, 2);
      if (((y - top) + Math.abs(x - xc) * 2) % 9 === 0) c = g ? C.s2 : C.k;
    }
    t.px[y * LW + x] = c;
  }
  // arêtes des deux immeubles
  for (let y = top; y < 226; y++) { t.pt(a - 1, y, C.k); t.pt(b + 1, y, C.k); }
  // la porte de service et son ampoule
  t.rect(xc - 5, fond.y1 - 22, 10, 22, C.k); t.rect(xc - 4, fond.y1 - 21, 8, 21, C.m2); t.pt(xc + 2, fond.y1 - 11, C.d4);
  t.rect(xc - 2, fond.y1 - 28, 4, 3, C.k); t.pt(xc - 1, fond.y1 - 26, C.a5); t.pt(xc, fond.y1 - 26, C.a5);
  halo(t, xc, fond.y1 - 24, 22, 18, C.a4, .42, 1.4);
  // l'escalier de secours, contre le mur de droite
  for (let k = 0; k < 3; k++) {
    const y = top + 14 + k * 22;
    if (y > 200) break;
    t.hl(xc + 6, b, y, C.m4); t.hl(xc + 6, b, y + 1, C.k);
    t.ligne(xc + 8, y + 1, b - 2, y + 20, C.m3);
    for (let x = xc + 6; x <= b; x += 4) t.pt(x, y - 3, C.m3);
    t.hl(xc + 6, b, y - 4, C.m3);
  }
  // la benne verte, couvercle relevé, et des sacs-poubelle
  const bx = a + 2;
  for (let y = 210; y < 226; y++) for (let x = bx; x < bx + 16; x++) {
    const bord = x === bx || x === bx + 15 || y === 225;
    t.pt(x, y, bord ? C.k : y === 210 ? C.g2 : (x - bx) % 4 === 0 ? C.g0 : C.g1);
  }
  t.ligne(bx, 209, bx + 6, 202, C.k); t.ligne(bx + 1, 209, bx + 7, 202, C.g2); t.hl(bx + 6, bx + 16, 202, C.k);
  ecrireDiscret(t, 'AERO', bx + 9, 217);
  for (const [sx, sy, r] of [[b - 5, 222, 4], [b - 11, 224, 3]]) {
    balayerDisque(sx, sy, r + 1, (y, x0, x1) => t.hl(x0, x1, y, C.k));
    balayerDisque(sx, sy, r, (y, x0, x1) => { for (let x = x0; x <= x1; x++) t.pt(x, y, x - sx + y - sy < -2 ? C.s4 : C.s1); });
  }
}

// LE VIEUX THÉÂTRE : brique rouge, pierre de taille, dorures ; marquise à
// ampoules, colonnes, double porte, affiches du gang.
const MARQUISE = { x0: 1444, x1: 1816, y0: 146, y1: 168 };
const AMPOULES = [];
for (let x = MARQUISE.x0 + 4; x <= MARQUISE.x1 - 4; x += 7) { AMPOULES.push([x, MARQUISE.y0 + 1]); AMPOULES.push([x + 3, MARQUISE.y1 - 1]); }
function theatre(t) {
  const { x0, x1 } = THEATRE, xc = THEATRE.porte[0], TOP = 96;
  // Le corps : brique rouge sombre
  for (let y = TOP; y < 226; y++) for (let x = x0; x < x1; x++) {
    const rang = Math.floor((y - TOP) / 4), dec = rang & 1 ? 5 : 0;
    const joint = (y - TOP) % 4 === 3 || (x + dec) % 10 === 0;
    const v = (hacher(Math.floor((x + dec) / 10), rang, 140) - .5) * 12 + (fbm(x * .05, y * .06, 2, 141) - .5) * 12;
    t.px[y * LW + x] = BRIQUE.tramer(joint ? 34 : 64 + v, joint ? 16 : 26 + v * .5, joint ? 22 : 34 + v * .6, x, y, 2);
  }
  const pierre = (x, y, l) => PIERRE.tramer(l * .98, l * .9, l * 1.02, x, y, 2);
  // Pilastres de pierre aux deux bouts
  for (const px of [x0, x1 - 16]) for (let y = TOP; y < 226; y++) for (let x = px; x < px + 16; x++) {
    const i = x - px, v = 70 - i * 1.6 + ((y - TOP) % 14 === 0 ? -22 : 0) + (fbm(x * .2, y * .1, 2, 142) - .5) * 8;
    t.pt(x, y, i === 0 || i === 15 ? C.k : pierre(x, y, v));
  }
  // Balustrade et corniche à denticules, liseré d'or
  for (let x = x0 - 4; x < x1 + 4; x++) {
    t.pt(x, 82, C.k); t.pt(x, 83, C.s7); t.pt(x, 84, C.s5); t.pt(x, 85, C.k);
    if ((x - x0) % 7 === 0) for (let y = 86; y < 96; y++) { t.pt(x, y, C.k); t.pt(x + 1, y, y === 90 ? C.s5 : C.s6); t.pt(x + 2, y, C.s4); t.pt(x + 3, y, C.k); }
    for (let y = 96; y < 106; y++) t.pt(x, y, y === 96 ? C.k : y === 97 ? C.s8 : y < 100 ? C.s6 : y === 105 ? C.d4 : (x % 4 < 2 && y < 104) ? C.s2 : C.s5);
    t.pt(x, 106, C.k);
  }
  // Étage : cinq fenêtres en arc, rideaux de velours rouge, lumière ambrée
  for (let k = -2; k <= 2; k++) {
    const wx = xc + k * 80, a = wx - 11, b = wx + 11, y0 = 112, y1 = 140;
    for (let y = y0 - 3; y <= y1 + 2; y++) for (let x = a - 3; x <= b + 3; x++) {
      const arc = y < y0 + 11 ? Math.hypot(x - wx, y - (y0 + 11)) : Math.abs(x - wx) * .99;
      if (arc > 14.5) continue;
      let c;
      if (arc > 11.5 || y > y1) c = arc > 13.5 || y > y1 + 1 ? C.k : pierre(x, y, 86);
      else {
        const u = (x - a) / 22, kk = (y - y0) / (y1 - y0);
        c = PAL.tramer(255 - kk * 60, 184 - kk * 70, 96 - kk * 50, x, y, 1.6);
        // les rideaux, noués sur les côtés
        const pli = Math.abs(u - .5) > .5 - (.18 + .14 * Math.sin(kk * Math.PI));
        if (pli) c = ((x + y) % 3 === 0) ? C.o1 : (x % 2 ? C.o2 : C.r4);
        if (x === wx && !pli && y > y0 + 2) c = C.a2;
      }
      t.pt(x, y, c);
    }
    halo(t, wx, 128, 30, 24, C.a4, .22, 1.5, 106, 145);
    // clé de voûte dorée
    t.rect(wx - 2, y0 - 5, 5, 4, C.k); t.rect(wx - 1, y0 - 4, 3, 2, C.d4);
  }
  // Frise sous l'étage
  for (let x = x0 + 16; x < x1 - 16; x++) { t.pt(x, 142, C.k); t.pt(x, 143, C.d3); t.pt(x, 144, C.s6); t.pt(x, 145, C.k); }
  // Rez-de-chaussée : la façade sous la marquise, dorée par les ampoules
  for (let y = 168; y < 226; y++) for (let x = x0 + 16; x < x1 - 16; x++) t.teinte(x, y, PAL, C.a4, .26 * (1 - (y - 168) / 70));
  // Colonnes de pierre (fût cannelé, chapiteau, base)
  for (const cx of [xc - 162, xc - 90, xc + 90, xc + 162]) {
    for (let y = 168; y < 226; y++) for (let x = cx - 6; x <= cx + 6; x++) {
      const i = x - cx;
      let v = 92 - i * 3.2 + (Math.abs(i) % 3 === 0 ? -12 : 0);
      if (y < 174 || y > 219) v = 104 - i * 2;
      let c = pierre(x, y, v);
      if (Math.abs(i) === 6 || y === 174 || y === 219) c = C.k;
      t.pt(x, y, c);
    }
    t.hl(cx - 8, cx + 8, 168, C.k); t.hl(cx - 7, cx + 7, 169, C.d4); t.hl(cx - 8, cx + 8, 225, C.k);
  }
  // La double porte : cadre doré, battants de bois rouge, hublots éclairés
  const pa = xc - 30, pb = xc + 30, py = 178;
  for (let y = py - 4; y < 226; y++) for (let x = pa - 4; x <= pb + 4; x++) {
    let c;
    if (x < pa || x > pb || y < py) c = (x === pa - 4 || x === pb + 4 || y === py - 4) ? C.k : (x + y) % 5 === 0 ? C.d3 : C.d4;
    else if (x === xc) c = C.k;
    else {
      const u = (x - pa) % 30;
      c = u === 0 || u === 29 || (y - py) % 16 === 0 ? C.t1 : (u < 3 ? C.r5 : C.r3);
      if (y > py + 5 && y < py + 15 && Math.hypot(u - 15, y - py - 10) < 5) c = Math.hypot(u - 13, y - py - 8) < 2 ? C.a5 : C.a4;
      if ((u === 26 || u === 3) && y > 204 && y < 210) c = C.d5;
    }
    t.pt(x, y, c);
  }
  halo(t, xc, 196, 50, 30, C.a4, .2, 1.4, 170, 226);
  // Les affiches du gang, entre les colonnes
  affiche(t, x0 + 22, 176, 54, 42, ['DON', 'KIRKITO', 'EMBAUCHE'], C.b1, C.y3, true);
  affiche(t, xc - 136 + 1, 180, 38, 30, ['SANS', 'CV'], C.y2, C.k);
  affiche(t, xc + 98 + 1, 180, 38, 30, ['BATTE', 'FOURNIE'], C.y2, C.k);
  affiche(t, x1 - 76, 176, 54, 42, ['MUTUELLE', 'NON', 'INCLUSE'], C.w2, C.o2);
  // La marquise : panneau à lettres, bords dorés, ampoules (éteintes ici ;
  // elles courent à l'image), tiges qui la tiennent à la façade
  const { x0: ma, x1: mb, y0: my, y1: mz } = MARQUISE;
  for (const tx of [ma + 20, mb - 20]) t.ligne(tx, 108, tx + (tx < xc ? -10 : 10), my, C.m2);
  for (let y = my; y <= mz + 3; y++) for (let x = ma; x <= mb; x++) {
    let c;
    if (y > mz) c = y === mz + 3 ? C.k : C.t1;                       // le dessous, dans l'ombre
    else if (x === ma || x === mb || y === my || y === mz) c = C.k;
    else if (y < my + 3 || y > mz - 3) c = (x + y) % 6 === 0 ? C.d3 : C.d5;
    else c = (y - my) % 5 === 0 ? C.s7 : C.w2;                     // le panneau blanc à rainures
    t.pt(x, y, c);
  }
  texte(t, 'CE SOIR : RECRUTEMENT', xc, my + 6, 2, C.k, null);
  for (const [x, y] of AMPOULES) { t.pt(x, y, C.y1); }
}
// Une affiche collée : fond, bord, lignes de texte (3×5) ; le gang y met la
// tête de Kirkito (chapeau, lunettes, costard bleu roi).
function affiche(t, x, y, l, h, lignes, fond, encre, tete = false) {
  t.rect(x - 1, y - 1, l + 2, h + 2, C.k);
  for (let j = 0; j < h; j++) for (let i = 0; i < l; i++) t.pt(x + i, y + j, hacher(i, j, x) > .94 ? C.s5 : fond);
  if (tete) {
    const cx = x + l - 13, cy = y + 13;
    for (let j = 0; j < 12; j++) for (let i = -7; i <= 7; i++) if (Math.abs(i) < 7 - (j < 4 ? 0 : j - 4) * .2) t.pt(cx + i, cy + 6 + j * .5, C.b3);
    balayerDisque(cx, cy, 5, (yy, a, b) => t.hl(a, b, yy, C.d4));
    t.hl(cx - 4, cx + 4, cy - 1, C.k);
    t.rect(cx - 7, cy - 6, 15, 2, C.b2); t.rect(cx - 4, cy - 10, 9, 5, C.b2); t.hl(cx - 4, cx + 4, cy - 7, C.d4);
  }
  lignes.forEach((s, k) => texte(t, s, tete ? x + 3 : x + l / 2, y + 4 + k * 8 + (tete && k === 2 ? 6 : 0), 1, encre, null, !tete));
  // coin décollé
  t.pt(x + l - 1, y + h - 1, C.w1); t.pt(x + l - 2, y + h - 1, C.w1); t.pt(x + l - 1, y + h - 2, C.w1);
}
// le tapis rouge, à plat sur le trottoir puis les pavés, liseré d'or
function tapis(t, M) {
  const xc = THEATRE.porte[0];
  for (let y = TAPIS.y0; y < TAPIS.y1; y++) {
    const l = TAPIS.l0 + (TAPIS.l1 - TAPIS.l0) * (y - TAPIS.y0) / (TAPIS.y1 - TAPIS.y0);
    for (let x = Math.round(xc - l); x <= Math.round(xc + l); x++) {
      const bord = Math.abs(x - xc) > l - 2.5, f = (y - TAPIS.y0) / (TAPIS.y1 - TAPIS.y0);
      const v = (fbm(x * .15, y * .2, 2, 143) - .5) * 14;
      const c = bord ? (y & 1 ? C.d4 : C.d3) : PAL.tramer(128 + v - f * 40 + (1 - f) * 30, 20 + v * .3 + (1 - f) * 12, 36 + v * .4, x, y, 2);
      t.pt(x, y, c); M[y * LW + x] = HORS;      // le velours ne renvoie pas les reflets
    }
    if (y === TAPIS.y1 - 1) t.hl(Math.round(xc - l), Math.round(xc + l), y, C.r1);
  }
}
// Les cordons de velours, sur le trottoir, de part et d'autre du tapis
function cordons(t) {
  const xc = THEATRE.porte[0];
  for (const s of [-1, 1]) {
    const p = [xc + s * 34, xc + s * 70, xc + s * 106];
    for (const px of p) {
      ombreSol(t, px, 246, 5, 2, .5);
      for (let y = 228; y < 246; y++) { t.pt(px - 1, y, C.k); t.pt(px, y, C.d5); t.pt(px + 1, y, C.d3); t.pt(px + 2, y, C.k); }
      balayerDisque(px, 227, 2, (y, a, b) => { for (let x = a; x <= b; x++) t.pt(x, y, x < px ? C.d6 : C.d4); });
      t.hl(px - 3, px + 3, 246, C.k);
    }
    for (let k = 0; k < 2; k++) {
      const a = Math.min(p[k], p[k + 1]), b = Math.max(p[k], p[k + 1]);
      for (let x = a + 2; x < b - 1; x++) { const u = (x - a) / (b - a), y = Math.round(231 + Math.sin(u * Math.PI) * 6); t.pt(x, y, C.o2); t.pt(x, y + 1, C.r2); }
    }
  }
}

// L'abri de bus (x 560–650) : poteaux, toit, vitre, banc, et la pub
// holographique (une ligne la balaie à l'image).
const HOLO = { x: 574, y: 198, l: 44, h: 36 };
function abriBus(t) {
  const a = 560, b = 650;
  ombreSol(t, 605, 246, 50, 4, .5);
  // la vitre du fond
  for (let y = 194; y < 240; y++) for (let x = a + 2; x < b - 2; x++) t.teinte(x, y, PAL, C.c1, .45);
  for (let x = a + 2; x < b - 2; x++) if ((x - a) % 17 === 3) for (let y = 194; y < 240; y++) if ((x + y) % 23 < 2) t.teinte(x, y, PAL, C.w3, .35);
  // la pub holographique
  for (let y = HOLO.y; y < HOLO.y + HOLO.h; y++) for (let x = HOLO.x; x < HOLO.x + HOLO.l; x++) {
    const bord = x === HOLO.x || x === HOLO.x + HOLO.l - 1 || y === HOLO.y || y === HOLO.y + HOLO.h - 1;
    t.pt(x, y, bord ? C.c2 : (y & 1) ? C.c0 : C.c1);
  }
  texte(t, 'AERO', HOLO.x + HOLO.l / 2, HOLO.y + 5, 1, C.c4, null);
  texte(t, 'COLA', HOLO.x + HOLO.l / 2, HOLO.y + 12, 1, C.c3, null);
  texte(t, '0 SUCRE', HOLO.x + HOLO.l / 2, HOLO.y + 22, 1, C.c3, null);
  texte(t, '100 NEON', HOLO.x + HOLO.l / 2, HOLO.y + 28, 1, C.c4, null);
  halo(t, HOLO.x + HOLO.l / 2, HOLO.y + HOLO.h / 2, 46, 34, C.c3, .25, 1.5);
  // poteaux et toit
  for (const px of [a, b]) for (let y = 186; y < 246; y++) { t.pt(px - 1, y, C.k); t.pt(px, y, C.m4); t.pt(px + 1, y, C.m2); t.pt(px + 2, y, C.k); }
  for (let x = a - 6; x <= b + 6; x++) for (let y = 184; y < 192; y++) t.pt(x, y, y === 184 || y === 191 || x === a - 6 || x === b + 6 ? C.k : y < 186 ? C.m5 : C.m3);
  // le banc
  for (let x = a + 52; x < b - 4; x++) { t.pt(x, 230, C.k); t.pt(x, 231, C.t4); t.pt(x, 232, C.t2); t.pt(x, 233, C.k); }
  for (const px of [a + 54, b - 8]) for (let y = 234; y < 246; y++) t.pt(px, y, C.m2);
  // le panneau de la ligne
  const sx = b + 12;
  for (let y = 176; y < 246; y++) { t.pt(sx, y, C.k); t.pt(sx + 1, y, C.m4); t.pt(sx + 2, y, C.k); }
  balayerDisque(sx + 1, 172, 9, (y, x0, x1) => t.hl(x0, x1, y, C.k));
  balayerDisque(sx + 1, 172, 8, (y, x0, x1) => { for (let x = x0; x <= x1; x++) t.pt(x, y, C.b2); });
  texte(t, '42', sx + 2, 170, 1, C.w3, null);
}

// Le kiosque à journaux AERO NEWS (x 716–792) : tôle verte, auvent rayé,
// magazines en éventail, une ampoule.
function kiosque(t) {
  const a = 716, b = 792;
  ombreSol(t, (a + b) / 2, 246, 44, 4, .55);
  for (let y = 192; y < 246; y++) for (let x = a; x <= b; x++) {
    let c;
    if (x === a || x === b || y === 245) c = C.k;
    else if (y < 202) c = y === 192 ? C.k : y < 196 ? C.g2 : C.g1;
    else if (y >= 206 && y < 226 && x > a + 6 && x < b - 6) {
      // l'ouverture : l'intérieur éclairé, les magazines
      const i = x - a - 7, rang = y < 216 ? 0 : 1;
      c = PAL.tramer(220 - (y - 206) * 4, 160 - (y - 206) * 4, 90, x, y, 1.6);
      if ((y - 206) % 10 > 1 && i % 8 < 6) { const q = hacher(Math.floor(i / 8), rang, 160); c = q < .25 ? C.p3 : q < .45 ? C.c3 : q < .6 ? C.y3 : q < .8 ? C.w2 : C.o3; if ((y - 206) % 10 === 2) c = PAL.teinter(c, C.w3, .4, x, y); }
    }
    else if (y >= 226 && y < 230) c = y === 226 ? C.k : C.t4;                      // le comptoir
    else c = (x - a) % 6 === 0 ? C.g0 : (y > 230 ? C.g1 : C.g2);
    t.pt(x, y, c);
  }
  // l'auvent rayé vert et blanc
  for (let x = a - 5; x <= b + 5; x++) for (let j = 0; j < 7; j++) {
    if (j === 6 && (x & 3) === 3) continue;
    t.pt(x, 186 + j, j === 0 ? C.k : ((x >> 3) & 1) ? (j < 3 ? C.g3 : C.g2) : (j < 3 ? C.w3 : C.w1));
  }
  texte(t, 'AERO NEWS', (a + b) / 2, 196, 1, C.y3, C.k);
  halo(t, (a + b) / 2, 214, 40, 22, C.a4, .3, 1.4);
  // journaux empilés devant
  for (let k = 0; k < 3; k++) for (let y = 238 - k * 3; y < 241 - k * 3; y++) for (let x = b + 4 + k; x < b + 18 - k; x++) t.pt(x, y, y === 238 - k * 3 ? C.w3 : C.w1);
}

// La charrette à yakitori (x 1896–1976) : bois, noren rouge, lanternes, un
// barbecue qui fume (la fumée bouge à l'image).
const GRILL = { x: 1946, y: 212 };
function charrette(t) {
  const a = 1896, b = 1976;
  ombreSol(t, (a + b) / 2, 246, 46, 4, .55);
  // le toit et ses montants
  for (const px of [a + 2, b - 2]) for (let y = 186; y < 222; y++) { t.pt(px - 1, y, C.k); t.pt(px, y, C.t3); t.pt(px + 1, y, C.k); }
  for (let x = a - 4; x <= b + 4; x++) for (let y = 182; y < 188; y++) t.pt(x, y, y === 182 || y === 187 ? C.k : y < 184 ? C.t4 : C.t2);
  // le noren rouge, en lés
  for (let x = a + 3; x < b - 2; x++) for (let y = 188; y < 200; y++) { if ((x - a) % 13 === 0) continue; t.pt(x, y, y === 199 ? C.k : (x + y) % 9 === 0 ? C.o1 : C.o2); }
  texte(t, 'YAKITORI', (a + b) / 2, 191, 1, C.w3, null);
  // la caisse en bois
  for (let y = 214; y < 238; y++) for (let x = a; x <= b; x++) {
    const bord = x === a || x === b || y === 214 || y === 237;
    t.pt(x, y, bord ? C.k : y < 218 ? C.t4 : (x - a) % 10 === 0 ? C.t1 : (y % 6 === 0 ? C.t2 : C.t3));
  }
  // les roues
  for (const rx of [a + 14, b - 14]) {
    balayerDisque(rx, 240, 6, (y, x0, x1) => t.hl(x0, x1, y, C.k));
    balayerDisque(rx, 240, 4, (y, x0, x1) => { for (let x = x0; x <= x1; x++) t.pt(x, y, (x + y) & 1 ? C.t3 : C.t2); });
    t.pt(rx, 240, C.k);
  }
  // le grill et les brochettes
  t.rect(GRILL.x - 14, GRILL.y, 28, 3, C.k); t.hl(GRILL.x - 13, GRILL.x + 13, GRILL.y + 1, C.o3);
  for (let k = 0; k < 5; k++) { const x = GRILL.x - 11 + k * 5; t.pt(x, GRILL.y - 1, C.t4); t.pt(x + 1, GRILL.y - 1, C.a3); t.pt(x + 2, GRILL.y - 1, C.a2); }
  halo(t, GRILL.x, GRILL.y, 24, 10, C.o3, .3);
  // les lanternes rouges
  for (const lx of [a + 12, b - 12]) {
    t.pt(lx, 200, C.k); t.pt(lx, 201, C.k);
    balayerEllipse(lx, 206, 4, 5, (y, x0, x1) => { for (let x = x0; x <= x1; x++) t.pt(x, y, x === x0 || x === x1 ? C.k : x < lx ? C.o4 : C.o3); });
    halo(t, lx, 206, 16, 14, C.o3, .3);
  }
}

// L'entrée du métro, à droite : rambarde art-déco verte et totem « M ».
const TOTEM = 2308;
function entreeMetro(t) {
  const x0 = 2318, y0 = 262;
  // La trémie (escalier qui descend), vue de biais
  for (let y = y0; y < y0 + 38; y++) for (let x = x0; x < LW; x++) {
    const marche = Math.floor((y - y0) / 5);
    t.pt(x, y, (y - y0) % 5 === 0 ? C.s5 : PAVE.tramer(18 - marche * 2, 16 - marche * 2, 28 - marche * 3, x, y, 2));
  }
  // Rambarde
  for (let x = x0 - 2; x < LW; x++) {
    t.pt(x, y0 - 14, C.k); t.pt(x, y0 - 13, C.g2); t.pt(x, y0 - 12, C.g1); t.pt(x, y0 - 11, C.k);
    if ((x - x0) % 8 === 0) for (let y = y0 - 11; y < y0; y++) { t.pt(x, y, C.k); t.pt(x + 1, y, C.g1); }
    if ((x - x0) % 16 === 4) { balayerDisque(x + 4, y0 - 6, 2, (yy, a, b) => { t.pt(a, yy, C.g1); t.pt(b, yy, C.g1); }); }
  }
  for (let y = y0 - 11; y < y0 + 38; y++) { t.pt(x0 - 2, y, C.k); t.pt(x0 - 1, y, C.g2); t.pt(x0, y, C.k); }
  // Totem
  const tx = TOTEM;
  for (let y = 196; y < 262; y++) { t.pt(tx - 2, y, C.k); t.pt(tx - 1, y, C.m2); t.pt(tx, y, C.m4); t.pt(tx + 1, y, C.m2); t.pt(tx + 2, y, C.k); }
  ombreSol(t, tx, 262, 10, 3);
  balayerDisque(tx, 186, 13, (y, a, b) => t.hl(a, b, y, C.k));
  balayerDisque(tx, 186, 12, (y, a, b) => { for (let x = a; x <= b; x++) t.pt(x, y, (x - tx) + (y - 186) < -10 ? C.y4 : C.y3); });
  halo(t, tx, 186, 30, 28, C.y3, .4);
  texte(t, 'M', tx, 179, 3, C.k, null);
  // Panneau « METRO » sous le totem
  t.rect(tx - 22, 204, 45, 11, C.k); t.rect(tx - 21, 205, 43, 9, C.b2); t.hl(tx - 21, tx + 21, 205, C.b3);
  texte(t, 'METRO', tx + 1, 207, 1, C.w3, C.b1);
}

// La fontaine : bassin de pierre, eau bleu nuit, colonne cannelée, vasque, et
// la statue dorée du lanceur de disque.
function fontaine(t) {
  const F = FONT;
  ombreSol(t, F.cx + 6, F.cy + F.ry + F.mur, F.rx + 16, 10, .6);
  // Mur avant du bassin (pierre de taille)
  for (let y = F.cy; y < F.cy + F.ry + F.mur; y++) for (let x = F.cx - F.rx; x <= F.cx + F.rx; x++) {
    const dx = (x - F.cx) / F.rx, yb = F.cy + F.ry * Math.sqrt(Math.max(0, 1 - dx * dx));
    if (y < yb - 1 || y > yb + F.mur) continue;
    const j = y - yb, bloc = Math.floor((x + (Math.floor(j / 8) & 1) * 9) / 18);
    const joint = Math.floor(j) % 8 === 0 || (x + (Math.floor(j / 8) & 1) * 9) % 18 === 0;
    const lum = .55 + (-dx) * .25 + (1 - j / F.mur) * .2;
    let v = 70 * lum + (hacher(bloc, Math.floor(j / 8), 90) - .5) * 12 + (fbm(x * .2, y * .2, 2, 91) - .5) * 10;
    if (joint) v *= .6;
    let c = PIERRE.tramer(v * .92, v * .88, v * 1.08, x, y, 2);
    if (y >= yb + F.mur - 1 || Math.abs(dx) > .985) c = C.k;
    t.pt(x, y, c);
  }
  // Margelle (anneau supérieur) et eau
  for (let y = F.cy - F.ry - 1; y <= F.cy + F.ry; y++) for (let x = F.cx - F.rx - 1; x <= F.cx + F.rx + 1; x++) {
    const d = ((x - F.cx) / F.rx) ** 2 + ((y - F.cy) / F.ry) ** 2;
    const di = ((x - F.cx) / (F.rx - 12)) ** 2 + ((y - F.cy + 2) / (F.ry - 8)) ** 2;
    if (d > 1.04) continue;
    if (d > .955) { t.pt(x, y, C.k); continue; }
    if (di >= 1) {
      // Margelle : pierre claire, plus claire sur le dessus, ombrée côté fond
      const haut = y < F.cy;
      const v = (haut ? 64 : 92) + (hacher(Math.floor(Math.atan2(y - F.cy, (x - F.cx) / 3.5) * 14), 0, 92) - .5) * 10;
      let c = PIERRE.tramer(v * .92, v * .88, v * 1.06, x, y, 2);
      if (di < 1.08) c = C.s2;
      t.pt(x, y, c);
    } else {
      // L'eau : sombre au fond, plus claire devant, reflets de la statue
      const k = (y - (F.cy - F.ry + 8)) / (2 * (F.ry - 8));
      const ref = Math.exp(-((x - F.cx) ** 2) / 300) * (.5 + .5 * Math.sin(y * 1.3)) * 30;
      const ond = (fbm(x * .05, y * .3, 2, 93) - .5) * 16;
      t.pt(x, y, EAU.tramer(14 + k * 20 + ref * .9 + ond * .3, 40 + k * 40 + ref * .7 + ond, 80 + k * 60 + ond, x, y, 2));
    }
  }
  // Lumière dans l'eau (spots immergés)
  for (const sx of [F.cx - 60, F.cx + 60]) halo(t, sx, F.cy + 6, 30, 9, C.e5, .35, 1.2);
  // Colonne cannelée
  const cx = F.cx;
  for (let y = 362; y < F.cy + 4; y++) for (let x = cx - 10; x <= cx + 10; x++) {
    const i = x - cx;
    let v = 66 + (-i) * 2.4 + (Math.abs(i) % 4 === 0 ? -16 : 0);
    if (Math.abs(i) === 10) { t.pt(x, y, C.k); continue; }
    t.pt(x, y, PIERRE.tramer(v * .92, v * .88, v * 1.06, x, y, 2));
  }
  // Pied de colonne dans l'eau, ondes fixes
  balayerEllipse(cx, F.cy + 4, 16, 3, (y, a, b) => { for (let x = a; x <= b; x++) t.pt(x, y, y < F.cy + 3 ? C.e4 : C.e3); });
  // Vasque
  for (let j = 0; j < 12; j++) {
    const w = 32 - j * 1.6;
    for (let i = -Math.round(w); i <= Math.round(w); i++) {
      const v = 80 - j * 3 + (-i / w) * 18;
      t.pt(cx + i, 352 + j, Math.abs(i) >= Math.round(w) - 0 || j === 11 ? C.k : PIERRE.tramer(v * .92, v * .88, v * 1.06, cx + i, 352 + j, 2));
    }
  }
  balayerEllipse(cx, 351, 32, 6, (y, a, b) => t.hl(a, b, y, C.k));
  balayerEllipse(cx, 351, 31, 5, (y, a, b) => { for (let x = a; x <= b; x++) t.pt(x, y, y < 349 ? C.s7 : C.s6); });
  balayerEllipse(cx, 352, 26, 3, (y, a, b) => { for (let x = a; x <= b; x++) t.pt(x, y, EAU.tramer(30, 80, 140, x, y, 2)); });
  // Socle de la statue
  for (let y = 338; y < 350; y++) for (let x = cx - 14; x <= cx + 14; x++) {
    const v = 74 + (cx - x) * 1.2 + (y < 340 ? 18 : 0);
    t.pt(x, y, x === cx - 14 || x === cx + 14 || y === 338 ? C.k : PIERRE.tramer(v * .92, v * .88, v * 1.06, x, y, 2));
  }
  texte(t, 'SWAG', cx, 343, 1, C.d3, C.s2);
  // Halo d'or autour de la statue (les spots de la fontaine l'éclairent)
  halo(t, cx + 8, 300, 70, 56, C.d5, .22, 1.6);
  // La statue
  const GOLD = [[26, 14, 6], [58, 34, 12], [102, 68, 24], [152, 108, 42], [202, 156, 68], [242, 208, 122]];
  sculpter(t, [
    // Jambe arrière (gauche), basket
    { cap: 1, x0: 465 + DX, y0: 327, x1: 460 + DX, y1: 336, r0: 3.6, r1: 3 },
    { cx: 459 + DX, cy: 338, rx: 5, ry: 2.6 },
    // Jambe avant (droite), basket
    { cap: 1, x0: 496 + DX, y0: 324, x1: 498 + DX, y1: 335, r0: 3.6, r1: 3 },
    { cx: 501 + DX, cy: 338, rx: 5.5, ry: 2.6 },
    // Short ample
    { cap: 1, x0: 475 + DX, y0: 314, x1: 466 + DX, y1: 327, r0: 6, r1: 5 },
    { cap: 1, x0: 484 + DX, y0: 314, x1: 495 + DX, y1: 324, r0: 6, r1: 5 },
    // Torse vrillé (maillot), épaules
    { cap: 1, x0: 479 + DX, y0: 313, x1: 482 + DX, y1: 293, r0: 8, r1: 9.5 },
    { cap: 1, x0: 472 + DX, y0: 290, x1: 491 + DX, y1: 289, r0: 4.5, r1: 4.5 },
    // Bras arrière, tendu vers la gauche pour l'équilibre
    { cap: 1, x0: 471 + DX, y0: 290, x1: 458 + DX, y1: 296, r0: 3.6, r1: 3 }, { cap: 1, x0: 458 + DX, y0: 296, x1: 447 + DX, y1: 299, r0: 3, r1: 2.4 },
    { cx: 446 + DX, cy: 299, rx: 2.6, ry: 2.6 },
    // Cou, tête, casquette à l'envers
    { cap: 1, x0: 483 + DX, y0: 287, x1: 485 + DX, y1: 281, r0: 3, r1: 3 },
    { cx: 486 + DX, cy: 275, rx: 6.5, ry: 7 },
    { cx: 485 + DX, cy: 270, rx: 7, ry: 4 },
    { cap: 1, x0: 480 + DX, y0: 270, x1: 472 + DX, y1: 272, r0: 2, r1: 1.6 },
    // Bras lanceur, tendu vers la droite
    { cap: 1, x0: 491 + DX, y0: 289, x1: 508 + DX, y1: 291, r0: 4, r1: 3.4 }, { cap: 1, x0: 508 + DX, y0: 291, x1: 523 + DX, y1: 294, r0: 3.4, r1: 2.8 },
    { cx: 526 + DX, cy: 295, rx: 3, ry: 3 }
  ], GOLD, OR, [-.72, -.42, .55], { interieur: C.d1, spec: C.d6 });
  // Le disque, tenu du bout des doigts, en or plus vif
  balayerEllipse(538 + DX, 296, 11, 4, (y, a, b) => t.hl(a - 1, b + 1, y, C.k));
  balayerEllipse(538 + DX, 296, 10, 3, (y, a, b) => { for (let x = a; x <= b; x++) t.pt(x, y, y < 295 ? C.y4 : y > 297 ? C.y2 : C.y3); });
  t.hl(532 + DX, 540 + DX, 294, C.w3);
  t.rect(527 + DX, 293, 3, 3, C.d4);
}

// ---------------------------------------------------------------------------
// Ce qui bouge
// ---------------------------------------------------------------------------
// Le jet de la fontaine : une gerbe qui monte de la vasque, retombe dans le
// bassin, des filets d'eau qui coulent du bord de la vasque.
function jet(t, temps) {
  const cx = FONT.cx;
  for (let k = 0; k < 30; k++) {
    const ph = (temps * 1.1 + k / 30) % 1, a = (k * 2.39996) % (Math.PI * 2);
    const vx = Math.cos(a) * 30, z = Math.sin(a);
    const x = Math.round(cx + vx * ph * 1.2), y = Math.round(350 - (ph * 70 - ph * ph * 70) * .55 + ph * 8 + z * ph * 3);
    if (x > cx - 16 && x < cx + 16 && y > 262 && y < 348) continue;   // derrière la statue
    t.pt(x, y, ph < .4 ? C.e5 : C.e4);
    if (ph < .6) t.teinte(x, y + 1, PAL, C.e5, .5);
  }
  // Filets qui tombent du bord de la vasque dans le bassin
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
    const x = cx + s * (27 + i * 2);
    for (let y = 356; y < FONT.cy - 4 + i * 2; y++) {
      const ph = ((y - temps * 90 + i * 7) % 9 + 9) % 9;
      if (ph < 5) t.teinte(x, y, PAL, ph < 2 ? C.e5 : C.e4, .7);
    }
    // éclaboussure au pied du filet
    const u = (temps * 3 + i * .3 + (s > 0 ? .5 : 0)) % 1;
    t.teinte(x - 1, FONT.cy - 4 + i * 2 - Math.round(u * 3), PAL, C.e5, .7 * (1 - u));
    t.teinte(x + 1, FONT.cy - 4 + i * 2 - Math.round(u * 2), PAL, C.e5, .6 * (1 - u));
  }
  // Ronds dans le bassin
  for (let i = 0; i < 3; i++) {
    const u = (temps * .6 + i / 3) % 1, r = 18 + u * 66;
    for (let a = 0; a < 48; a++) {
      const an = a / 48 * Math.PI * 2;
      const x = Math.round(cx + Math.cos(an) * r), y = Math.round(FONT.cy + 2 + Math.sin(an) * r * .2);
      if (((x - cx) / (FONT.rx - 13)) ** 2 + ((y - FONT.cy - 2) / (FONT.ry - 9)) ** 2 < 1 && (an < .3 || an > 2.8 || Math.sin(an) > 0)) t.teinte(x, y, PAL, C.e5, .45 * (1 - u));
    }
  }
  // Scintillement de l'or (reflets d'eau sur la statue)
  for (let k = 0; k < 4; k++) {
    const u = (temps * .8 + k * .25) % 1;
    if (u < .25) t.pt(470 + DX + k * 13, 290 + ((k * 7) % 20), C.d6);
  }
}

export function creer() {
  const { t: FOND, feux, cq, M } = peindreFond();
  const t = new Toile(LW, H);
  const surSol = (x, y) => M[y * LW + x] !== HORS;
  function image(temps) {
    t.copier(FOND);
    // Les néons qui grésillent : le théâtre souvent, AERO COLA de temps en temps
    const gres = (f, ph) => Math.sin(temps * f + ph) + Math.sin(temps * f * 2.7 + ph * 2) < -1.35;
    if (gres(3.1, 0)) eteindre(t, cq.neons[P_THEATRE]);
    if (gres(1.3, 2) && Math.sin(temps * 31) > 0) eteindre(t, cq.neons[0]);
    cq.enseignes.forEach((c, i) => { if (gres(2.2 + i * 1.7, i * 3)) eteindre(t, c); });
    // Le réverbère rose a un faux contact
    if ((Math.sin(temps * 23) + Math.sin(temps * 7.3)) < -1.5) eteindre(t, cq.lampes[0]);
    // Feux d'antennes
    feux.forEach(([x, y], i) => { if (Math.sin(temps * 2.4 + i * 1.7) > .2) { t.pt(x, y, C.o4); t.teinte(x - 1, y, PAL, C.o3, .6); t.teinte(x + 1, y, PAL, C.o3, .6); t.teinte(x, y - 1, PAL, C.o3, .6); } });
    // Les ampoules de la marquise courent (une sur trois éteinte, qui avance)
    const pas = Math.floor(temps * 7);
    AMPOULES.forEach(([x, y], i) => { if ((i >> 1) % 3 !== pas % 3) { t.pt(x, y, C.y4); t.teinte(x - 1, y, PAL, C.y3, .5); t.teinte(x + 1, y, PAL, C.y3, .5); } else t.pt(x, y, C.y2); });
    // La pub holographique : une ligne claire qui descend, et un hoquet de temps en temps
    const hy = HOLO.y + Math.floor((temps * 26) % HOLO.h);
    for (let x = HOLO.x + 1; x < HOLO.x + HOLO.l - 1; x++) { t.teinte(x, hy, PAL, C.c4, .6); t.teinte(x, hy - 1, PAL, C.c3, .3); }
    if (Math.sin(temps * 5.3) + Math.sin(temps * 13.1) > 1.7) for (let y = HOLO.y; y < HOLO.y + HOLO.h; y += 2) for (let x = HOLO.x; x < HOLO.x + HOLO.l; x++) t.teinte(x, y, PAL, C.c0, .5);
    voituresVolantes(t, temps, 112, { n: 17 });
    jet(t, temps);
    for (const f of FLAQUES) ondes(t, temps, f, 3, f.cx);
    for (const E of EGOUTS) vapeur(t, temps + E.x, E.x, E.y - 4);
    for (const x of RUELLES) vapeur(t, temps + x * .01, x + 6, 226, { n: 4, haut: 70 });
    vapeur(t, temps * 1.4, GRILL.x, GRILL.y - 2, { n: 4, haut: 60, cible: C.w1 });
    pigeons(t, temps, 1180, 500);
    pigeons(t, temps + 5, 420, 330, 4);
    drone(t, temps, 40, { xc: 1200, amp: 1050, sol: 452, M });
    pluie(t, temps, { sol: SOL, n: 650 });
    eclaboussures(t, temps, { y0: SOL + 2, sol: surSol, n: 115 });
    return t;
  }
  return { image };
}
