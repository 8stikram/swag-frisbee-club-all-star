// ---------------------------------------------------------------------------
// L'HYDRE D'UMBRA — chapitre 9. Ce qui est commun aux salles de la station
// pirate : la palette (le métal noir violacé d'Umbra, son néon violet, le
// rouge sombre et l'or des pirates, l'acier, le bois des galions, le feu, la
// lueur cyan des hologrammes, le vert des bocaux, l'espace ; et pour notre
// soute, le bleu nuit et le rose du vaisseau Aeroworld) et les outils :
//  - lumiere() : une carte de lumière colorée (mur et sol), déclarée d'abord,
//    lue en bilinéaire ; une matière se peint « sous » la lumière du lieu ;
//  - rangs() : les rangées de dalles du sol, de plus en plus hautes vers nous ;
//  - tole() : les tôles rivetées ; reflets() : le sol poli reflète le mur ;
//  - logo() (le parapluie-ADN d'Umbra), embleme() (l'Hydre : trois têtes de
//    serpent qui sortent de la toile du parapluie), banniere() (qui ondule) ;
//  - espace() : nébuleuse et étoiles peintes une fois ; etoiles() les fait
//    scintiller et dériver ;
//  - gyrophare() : une lumière d'alarme rouge peinte une fois sur toute la
//    salle (un pixel sur deux), balayée par un faisceau qui tourne.
// Pas un décor en soi : index.js ne le charge que par les salles.
// ---------------------------------------------------------------------------
import { Toile, Palette, fbm, bruit, hacher, lisse, bayer, glyphes3x5 } from '../../render/pixelart.js';
import { calque, champ, fumee } from './vivant.js';

export const W = 960, H = 600, SOL = 250;
export const PAL = new Palette({
  k: '#05030a', w: '#ffffff',
  // Le métal d'Umbra : noir violacé
  u0: '#08060d', u1: '#0f0b17', u2: '#181222', u3: '#231a31', u4: '#302443', u5: '#41325a', u6: '#5a4878', u7: '#7e6aa0', u8: '#b4a4d0',
  // Le néon violet d'Umbra
  p1: '#2c0b44', p2: '#561a86', p3: '#8e34d8', p4: '#c07aff', p5: '#ecd2ff',
  // Le rouge sombre des pirates
  r0: '#170507', r1: '#2e0a0e', r2: '#4e1218', r3: '#781c24', r4: '#a82a30', r5: '#e04a42', r6: '#ff9a84',
  // L'or
  o1: '#2a1a06', o2: '#523610', o3: '#86601c', o4: '#bc8e2c', o5: '#e8be4c', o6: '#fff0a8',
  // L'acier
  m0: '#0d0d12', m1: '#18181f', m2: '#25252f', m3: '#363642', m4: '#4c4c5a', m5: '#6c6c7c', m6: '#9898a8', m7: '#cdcdd8',
  // Le bois des galions
  b0: '#120a07', b1: '#21120b', b2: '#351d10', b3: '#4e2b16', b4: '#6c3e1e', b5: '#8e5628', b6: '#b27236', b7: '#d89a54',
  // Le feu
  f1: '#5a1804', f2: '#a63a08', f3: '#e86e10', f4: '#ffae2c', f5: '#ffe07a', f6: '#fff8d8',
  // Le cyan des hologrammes
  c0: '#041820', c1: '#08384a', c2: '#0e6c8a', c3: '#22b4d6', c4: '#78e6ff', c5: '#dcfcff',
  // Le vert des bocaux et des écrans
  g0: '#03160c', g1: '#082e16', g2: '#125826', g3: '#22903c', g4: '#5cd468', g5: '#cdffc0',
  // Crème, toile, os, paille
  q0: '#3e3830', q1: '#6c6252', q2: '#a49680', q3: '#d6c8ac', q4: '#f4ecd8',
  // L'espace
  s0: '#020107', s1: '#05030f', s2: '#0b0720', s3: '#150c34', s4: '#24124e', s5: '#3a1c6a',
  // Le bleu nuit de NOTRE vaisseau, son rose de néon, le jaune des bandes de danger
  n0: '#0b0e1c', n1: '#111630', n2: '#192042', n3: '#222b55', n4: '#2e3869', n5: '#3e4a80', n6: '#56649a', n7: '#7a88b6', n8: '#aebcdc',
  e1: '#621244', e2: '#a4226a', e3: '#e6489a', e4: '#ff9ad0',
  a1: '#6a4a08', a2: '#c89a14', a3: '#ffd23a',
  // Le vert d'eau clinique (laque, carrelage)
  h0: '#121a1a', h1: '#1c2828', h2: '#2a3a39', h3: '#3e5250', h4: '#58706c', h5: '#7c968e', h6: '#a8c0b4', h7: '#d6e6da',
});
export const C = PAL.c;
export const UMBRA = PAL.sous(['k', 'u0', 'u1', 'u2', 'u3', 'u4', 'u5', 'u6', 'u7', 'u8', 'p1', 'p2', 'r1', 'r2', 'o1']);
export const ACIER = PAL.sous(['k', 'm0', 'm1', 'm2', 'm3', 'm4', 'm5', 'm6', 'm7', 'u2', 'u3', 'u4']);
export const OR = PAL.sous(['k', 'o1', 'o2', 'o3', 'o4', 'o5', 'o6', 'b2', 'b3']);
export const ROUGE = PAL.sous(['k', 'r0', 'r1', 'r2', 'r3', 'r4', 'r5', 'r6', 'u2']);
export const BOIS = PAL.sous(['k', 'b0', 'b1', 'b2', 'b3', 'b4', 'b5', 'b6', 'b7', 'o3', 'o4', 'u2', 'u3']);
export const FEU = PAL.sous(['k', 'f1', 'f2', 'f3', 'f4', 'f5', 'f6', 'r3', 'r4']);
export const CYAN = PAL.sous(['k', 'c0', 'c1', 'c2', 'c3', 'c4', 'c5', 'u2']);
export const VERT = PAL.sous(['k', 'g0', 'g1', 'g2', 'g3', 'g4', 'g5', 'u2']);
export const CREME = PAL.sous(['k', 'q0', 'q1', 'q2', 'q3', 'q4', 'w', 'b2', 'b3']);
export const ESPACE = PAL.sous(['s0', 's1', 's2', 's3', 's4', 's5', 'p1', 'p2', 'r1', 'u1', 'u2']);
export const BLEU = PAL.sous(['k', 'n0', 'n1', 'n2', 'n3', 'n4', 'n5', 'n6', 'n7', 'n8', 'c0', 'c1', 'e1', 'u2']);
export const BRIQUE = PAL.sous(['k', 'r0', 'r1', 'r2', 'r3', 'b1', 'b2', 'b3', 'b4', 'b5', 'f2', 'f3']);
export const ACIER_CHAUD = PAL.sous(['k', 'm0', 'm1', 'm2', 'm3', 'm4', 'm5', 'm6', 'u2', 'u3', 'b1', 'b2', 'b3', 'b4', 'r1', 'r2', 'o2', 'o3', 'f2']);
export const CLINIQUE = PAL.sous(['k', 'h0', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'h7', 'w']);
export const VIOLET = PAL.sous(['k', 'p1', 'p2', 'p3', 'p4', 'p5', 'u3', 'u4']);
export const N_VIOLET = [C.p3, C.p3, C.p5], N_ROUGE = [C.r5, C.r5, C.r6], N_CYAN = [C.c3, C.c4, C.c5], N_OR = [C.o4, C.o5, C.o6], N_ROSE = [C.e3, C.e3, C.e4];

// ---------------------------------------------------------------------------
// Tracés
// ---------------------------------------------------------------------------
export function texte(t, s, x, y, c, ech = 1, ombre = 0) {
  if (ombre) glyphes3x5(s, (gx, gy) => t.rect(x + gx * ech + 1, y + gy * ech + 1, ech, ech, ombre));
  return glyphes3x5(s, (gx, gy) => t.rect(x + gx * ech, y + gy * ech, ech, ech, c)) * ech;
}
export const largeurTexte = (s, ech = 1) => glyphes3x5(s, () => {}) * ech;
export function halo(t, cx, cy, r, cible, k, ey = 1) {
  for (let y = Math.max(0, Math.floor(cy - r / ey)); y < Math.min(t.h, cy + r / ey); y++) for (let x = Math.max(0, Math.floor(cx - r)); x <= Math.min(t.l - 1, cx + r); x++) {
    const d = Math.hypot(x - cx, (y - cy) * ey) / r;
    if (d < 1) t.teinte(x, y, PAL, cible, k * (1 - d) * (1 - d));
  }
}
// Une forme pleine cernée d'un pixel sombre : f(x, y) → couleur ou 0
export function forme(t, x0, y0, x1, y1, f, bord = C.k) {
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
export function remplir(t, x0, y0, x1, y1, f) {
  for (let y = Math.max(0, y0 | 0); y < Math.min(t.h, y1); y++) for (let x = Math.max(0, x0 | 0); x < Math.min(t.l, x1); x++) { const c = f(x, y, t.px[y * t.l + x]); if (c) t.px[y * t.l + x] = c; }
}
export function tube(t, x0, y0, x1, y1, teintes, k = 1, epais = 2) {
  const [lueur, coul, coeur] = teintes, n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
  if (k > .05) for (let i = 0; i <= n; i += 3) { const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n; halo(t, x, y, 16, lueur, .18 * k); }
  for (let i = 0; i <= n; i++) {
    const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
    if (k < .05) { t.rect(x, y, epais, epais, C.u3); continue; }
    t.rect(x, y, epais, epais, coul); if (epais > 1) t.pt(x, y, coeur);
  }
}
export function texteNeon(t, s, x, y, teintes, ech = 4, k = 1) {
  const [lueur, coul, coeur] = teintes, pts = [];
  glyphes3x5(s, (gx, gy) => pts.push([x + gx * ech, y + gy * ech]));
  if (k > .05) for (const [px, py] of pts) halo(t, px + ech / 2, py + ech / 2, ech * 3, lueur, .1 * k);
  for (const [px, py] of pts) {
    if (k < .05) { t.rect(px + 1, py + 1, ech - 2, ech - 2, C.u3); continue; }
    t.rect(px, py, ech, ech, coul); t.rect(px + 1, py + 1, Math.max(1, ech - 2), Math.max(1, ech - 2), coeur);
  }
}
// un néon qui grésille : 1 presque toujours, parfois un raté
export function gresille(temps, graine) {
  const s = Math.floor(temps * 12 + graine * 7), h = hacher(s, graine, 41);
  return h < .05 ? 0 : h < .09 ? .4 : 1;
}
export function cone(t, cx, y0, y1, r0, r1, cible, k) {
  for (let y = Math.max(0, y0 | 0); y < Math.min(t.h, y1); y++) {
    const p = (y - y0) / (y1 - y0), r = r0 + (r1 - r0) * p;
    for (let x = Math.floor(cx - r); x <= cx + r; x++) { const d = Math.abs(x - cx) / r; t.teinte(x, y, PAL, cible, k * (1 - d * d) * (1 - p * .4)); }
  }
}
export function vignette(t, cible = C.u0, force = .5) {
  for (let y = 0; y < t.h; y++) for (let x = 0; x < t.l; x++) {
    const k = lisse(.6, 1.2, Math.hypot((x - t.l / 2) / (t.l * .54), (y - 300) / 330)) * force;
    if (k > .05) t.teinte(x, y, PAL, cible, k);
  }
}
export function ombreSol(t, cx, cy, rx, ry, k = .5, cible = C.k) {
  for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
    const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2;
    if (d < 1) t.teinte(x, y, PAL, cible, k * (1 - d * .6));
  }
}
// Ombre de contact au pied d'un meuble.
export function ombrePied(t, x0, x1, y, prof = 8, k = .7) {
  for (let yy = y; yy < y + prof; yy++) for (let x = x0 - 3; x <= x1 + 3; x++) {
    const bordX = Math.min(1, Math.min(x - x0 + 4, x1 + 4 - x) / 6);
    t.teinte(x, yy, PAL, C.k, k * (1 - (yy - y) / prof) * bordX);
  }
}

// ---------------------------------------------------------------------------
// La lumière du lieu : amb (mur) / ambS (sol) et des sources { x, y, rx, ry,
// c: [r, g, b], k, fy, frx, fry, kf } (le halo sur le mur, la flaque au sol).
// ---------------------------------------------------------------------------
export function lumiere(amb, ambS, sources, l = W) {
  const LX = 8, NX = Math.ceil(l / LX) + 2, NY = Math.ceil(H / LX) + 2;
  const M = new Float32Array(NX * NY * 3), S = new Float32Array(NX * NY * 3);
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
    const x = i * LX, y = j * LX, o = (j * NX + i) * 3;
    let r = amb[0], g = amb[1], b = amb[2], rs = ambS[0], gs = ambS[1], bs = ambS[2];
    for (const L of sources) {
      const d = ((x - L.x) / L.rx) ** 2 + ((y - L.y) / L.ry) ** 2;
      if (d < 7) { const e = L.k * Math.exp(-d); r += L.c[0] * e; g += L.c[1] * e; b += L.c[2] * e; }
      if (L.kf) {
        const d2 = ((x - L.x) / L.frx) ** 2 + ((y - L.fy) / L.fry) ** 2;
        if (d2 < 7) { const e = L.kf * Math.exp(-d2); rs += L.c[0] * e; gs += L.c[1] * e; bs += L.c[2] * e; }
      }
    }
    M[o] = r; M[o + 1] = g; M[o + 2] = b; S[o] = rs; S[o + 1] = gs; S[o + 2] = bs;
  }
  const o = { r: 0, g: 0, b: 0 };
  function lire(T, x, y) {
    const fx = Math.max(0, Math.min(l - 1, x)) / LX, fy = Math.max(0, Math.min(H - 1, y)) / LX, i = fx | 0, j = fy | 0, u = fx - i, v = fy - j;
    const a0 = (j * NX + i) * 3, a1 = a0 + 3, a2 = a0 + NX * 3, a3 = a2 + 3;
    const A = (1 - u) * (1 - v), B = u * (1 - v), Cc = (1 - u) * v, D = u * v;
    o.r = T[a0] * A + T[a1] * B + T[a2] * Cc + T[a3] * D;
    o.g = T[a0 + 1] * A + T[a1 + 1] * B + T[a2 + 1] * Cc + T[a3 + 1] * D;
    o.b = T[a0 + 2] * A + T[a1 + 2] * B + T[a2 + 2] * Cc + T[a3 + 2] * D;
    return o;
  }
  return {
    o, lire: (sol, x, y) => lire(sol ? S : M, x, y),
    mur(P, r, g, b, x, y, dur = 2) { lire(M, x, y); return P.tramer(r * o.r, g * o.g, b * o.b, x, y, dur); },
    sol(P, r, g, b, x, y, dur = 2) { lire(S, x, y); return P.tramer(r * o.r, g * o.g, b * o.b, x, y, dur); },
  };
}

// Les rangées du sol : de 10 px au fond à ~18 px devant
export function rangs(sol = SOL, h0 = 10, h1 = 18) {
  const R = new Int16Array(H), J = new Int16Array(H), RH = new Int16Array(H);
  let y = sol, k = 0;
  while (y < H) { const h = Math.round(h0 + (h1 - h0) * (y - sol) / (H - sol)); for (let j = 0; j < h && y + j < H; j++) { R[y + j] = k; J[y + j] = j; RH[y + j] = h; } y += h; k++; }
  return { R, J, RH };
}
// La valeur d'une tôle rivetée (pw × ph, en partant de y0) au point (x, y)
export function tole(x, y, pw, ph, y0, graine, x0 = 0) {
  const row = Math.floor((y - y0) / ph), jy = (y - y0) % ph, col = Math.floor((x - x0) / pw), jx = ((x - x0) % pw + pw) % pw;
  let v = 90 + (hacher(col, row, graine) - .5) * 22 + (bruit(x * .09, y * .09, graine + 1) - .5) * 12;
  v -= Math.max(0, fbm(x * .015, y * .04, 2, graine + 2) - .58) * 70;        // les coulures, la crasse
  if (jx === pw - 1 || jy === ph - 1) v = 22;
  else if (jx < 2 || jy < 2) v += 24;
  else if (jx >= pw - 3 || jy >= ph - 3) v -= 26;
  if ((jx === 5 || jx === pw - 7) && (jy === 5 || jy === ph - 7)) v += 60;    // les rivets
  else if ((jx === 6 || jx === pw - 6) && (jy === 6 || jy === ph - 6)) v -= 34;
  return v;
}
// Le sol poli reflète un peu ce qui est au-dessus de lui (le mur), de moins
// en moins loin du mur. garder(x, y) : vrai là où le sol est nu.
export function reflets(t, sol, prof, k, garder = null) {
  for (let y = sol + 1; y < sol + prof; y++) {
    const ys = sol - (y - sol) - 1, k0 = Math.exp(-(y - sol) / (prof * .4)) * k;
    if (ys < 0) break;
    for (let x = 0; x < t.l; x++) {
      if (garder && !garder(x, y)) continue;
      t.teinte(x, y, PAL, t.px[ys * t.l + x], k0);
    }
  }
}

// ---------------------------------------------------------------------------
// Les signes d'Umbra
// ---------------------------------------------------------------------------
// Le parapluie noir et violet dont le manche est une double hélice d'ADN, un
// œil au centre de la toile (la version pixel de logoUmbra du chapitre 1).
export function logo(t, x, y, s = 1, k = 1) {
  const u = 2 * s;
  const P = (px, py, w, h, c) => {
    const X = Math.round(x + px * u), Y = Math.round(y + py * u), L = Math.ceil(w * u), Hh = Math.ceil(h * u);
    for (let j = Y; j < Y + Hh; j++) for (let i = X; i < X + L; i++) if (k >= 1 || bayer(i, j) < k) t.pt(i, j, c);
  };
  const R = 11;
  for (let i = -R; i <= R; i++) { const hh = Math.round(Math.sqrt(R * R - i * i) * .8); P(i, -hh - 2, 1, hh + 1, C.u2); P(i, -hh - 1, 1, hh, Math.abs(i) % 4 < 2 ? C.p2 : C.p1); }
  for (let i = -R; i <= R; i += 4) P(i, -2, 2, 2, C.u2);
  P(-4, -6, 9, 3, C.u2); P(-3, -6, 7, 3, C.p5); P(-1, -7, 3, 5, C.u2); P(0, -6, 1, 3, C.p4);
  for (let q = 0; q < 14; q++) { const o = Math.round(Math.sin(q * .9) * 2); P(o, q, 1, 1, C.p4); P(-o, q, 1, 1, C.p3); if (q % 3 === 0) P(Math.min(o, -o), q, Math.abs(2 * o) + 1, 1, C.p1); }
  P(-3, 14, 4, 1, C.u2); P(-3, 12, 1, 2, C.u2);
}
// L'emblème de l'Hydre d'Umbra : trois têtes de serpent qui sortent de la
// toile du parapluie, la crosse en dessous. 23 × 17 cases.
const EMBLEME = [
  '..XXX.....XXX.....XXX..',
  '.XX.X....XX.XX....X.XX.',
  '.XXXXX...XXXXX...XXXXX.',
  '...XX......X......XX...',
  '...XX......X......XX...',
  '....XX.....X.....XX....',
  '.....XX....X....XX.....',
  '......XX...X...XX......',
  '.......XXXXXXXXX.......',
  '.....XXXXXXXXXXXXX.....',
  '...XXXXXXXXXXXXXXXXX...',
  '..XXXXXXXXXXXXXXXXXXX..',
  '.X.X.X.X.X.X.X.X.X.X.X.',
  '...........X...........',
  '...........X...........',
  '.......X...X...........',
  '........XXX............',
];
export const EMB_L = 23, EMB_H = 17;
// c : la couleur, ombre : celle du relief (en bas à droite), ech : la taille d'une case
export function embleme(t, cx, cy, ech, c, ombre = 0, k = 1) {
  const x0 = Math.round(cx - EMB_L * ech / 2), y0 = Math.round(cy - EMB_H * ech / 2);
  for (let j = 0; j < EMB_H; j++) for (let i = 0; i < EMB_L; i++) {
    if (EMBLEME[j][i] !== 'X') continue;
    for (let b = 0; b < ech; b++) for (let a = 0; a < ech; a++) {
      const X = x0 + i * ech + a, Y = y0 + j * ech + b;
      if (k < 1 && bayer(X, Y) >= k) continue;
      if (ombre) t.pt(X + 1, Y + 1, ombre);
    }
  }
  for (let j = 0; j < EMB_H; j++) for (let i = 0; i < EMB_L; i++) {
    if (EMBLEME[j][i] !== 'X') continue;
    for (let b = 0; b < ech; b++) for (let a = 0; a < ech; a++) {
      const X = x0 + i * ech + a, Y = y0 + j * ech + b;
      if (k < 1 && bayer(X, Y) >= k) continue;
      t.pt(X, Y, c);
    }
  }
}
// Une bannière de l'Hydre (étoffe violet sombre, bordée de rouge, l'emblème
// en or) : peinte une fois dans un tampon, puis posée en ondulant.
export function banniere(l, h, graine = 0, fond = 'violet') {
  const px = new Uint32Array(l * h), t = { l, h, px, pt(x, y, c) { if (x >= 0 && y >= 0 && x < l && y < h) px[y * l + x] = c; } };
  const P = fond === 'rouge' ? ROUGE : UMBRA;
  for (let y = 0; y < h; y++) for (let x = 0; x < l; x++) {
    const pointe = y > h - 14 && Math.abs(x - l / 2) > (h - y) * l / 28;   // le bas en pointe
    if (pointe) continue;
    const pli = Math.sin(x * .45 + graine) * 10 + (fbm(x * .2, y * .05, 2, 900 + graine) - .5) * 16;
    const bord = x < 3 || x >= l - 3 || (y > h - 17 && !pointe && Math.abs(x - l / 2) > (h - y - 3) * l / 28);
    let v = 70 + pli - (x < 6 ? 14 : 0) + (x > l - 7 ? -20 : 0);
    if (bord) px[y * l + x] = ROUGE.tramer(v * 1.6, v * .4, v * .42, x, y, 2);
    else px[y * l + x] = fond === 'rouge' ? ROUGE.tramer(v * 1.5, v * .36, v * .4, x, y, 2) : P.tramer(v * .55, v * .4, v * .9, x, y, 2);
  }
  // la hampe (en haut) et l'emblème
  for (let x = 0; x < l; x++) for (let y = 0; y < 4; y++) px[y * l + x] = y === 0 ? C.o5 : y === 3 ? C.o2 : C.o4;
  const ech = Math.max(1, Math.floor((l - 10) / EMB_L));
  embleme(t, l / 2, 18 + EMB_H * ech / 2 + 4, ech, C.o4, C.o1);
  return { l, h, px };
}
// pose une bannière : chaque colonne descend un peu selon le vent, le bas flotte
export function poserBanniere(t, B, x0, y0, temps, force = 1, ph = 0) {
  const { l, h, px } = B;
  for (let y = 0; y < h; y++) {
    const p = y / h, dx = Math.round(Math.sin(temps * 1.7 + ph + y * .06) * 3 * p * p * force);
    const sombre = Math.sin(temps * 1.7 + ph + y * .06 + .8) * p * force;
    for (let x = 0; x < l; x++) {
      let c = px[y * l + x]; if (!c) continue;
      if (sombre > .4 && ((x + y) & 1)) c = PAL.teinter(c, C.k, .25, x, y);
      t.pt(x0 + x + dx, y0 + y, c);
    }
  }
}

// ---------------------------------------------------------------------------
// L'espace : nébuleuse violette et rouge sombre, étoiles. masque(x, y) dit où
// l'espace se voit (une baie, un hublot, le ciel au-dessus d'une coque).
// ---------------------------------------------------------------------------
export function espace(t, x0, y0, x1, y1, graine, masque = null, ech = 1) {
  for (let y = Math.max(0, y0); y < Math.min(t.h, y1); y++) for (let x = Math.max(0, x0); x < Math.min(t.l, x1); x++) {
    if (masque && !masque(x, y)) continue;
    const n = fbm(x * .006 / ech, y * .011 / ech, 4, graine), m = fbm(x * .013 / ech + 9, y * .02 / ech, 3, graine + 1);
    const neb = lisse(.42, .8, n), rouge = lisse(.55, .85, m) * neb;
    let r = 8 + neb * 44 + rouge * 60, g = 4 + neb * 16, b = 18 + neb * 80 - rouge * 20;
    const h = hacher(x, y, graine + 2);
    if (h > .9975) { r = g = b = 220; } else if (h > .992) { r += 60; g += 56; b += 80; }
    t.px[y * t.l + x] = ESPACE.tramer(r, g, b, x, y, 1.4);
  }
}
// Des étoiles qui scintillent (et dérivent si vx) : liste précalculée
export function etoiles(n, x0, y0, x1, y1, graine) {
  const L = [];
  for (let i = 0; i < n; i++) L.push({ x: x0 + hacher(i, 0, graine) * (x1 - x0), y: Math.floor(y0 + hacher(i, 1, graine) * (y1 - y0)), h: hacher(i, 2, graine), p: i % 3 });
  return L;
}
export function scintiller(t, L, temps, masque = null, vx = 0, x0 = 0, x1 = W) {
  const span = x1 - x0;
  for (const s of L) {
    let x = s.x; if (vx) x = x0 + ((s.x - x0 + temps * vx * (s.p + 1)) % span + span) % span;
    x = Math.floor(x);
    if (masque && !masque(x, s.y)) continue;
    const k = .5 + .5 * Math.sin(temps * (1.5 + s.h * 4) + s.h * 40);
    if (s.p === 2 && k > .55) {
      t.pt(x, s.y, C.w);
      if (k > .9) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!masque || masque(x + dx, s.y + dy)) t.pt(x + dx, s.y + dy, C.u8);
    } else if (k > .3) t.pt(x, s.y, s.p ? C.u8 : C.u6);
  }
}

// ---------------------------------------------------------------------------
// Le gyrophare d'alarme : toute la salle rougie (un pixel sur deux), peinte
// une fois ; à l'image, un faisceau balaie les colonnes en tournant.
// ---------------------------------------------------------------------------
export function gyrophare(base, force = .5, zone = [0, 0, W, H]) {
  const [x0, y0, x1, y1] = zone;
  const cal = calque(base, c => {
    for (let y = y0; y < y1; y++) for (let x = x0 + (y & 1); x < x1; x += 2) c.teinte(x, y, PAL, C.r5, force);
  });
  const lut = new Float32Array(base.l);
  return {
    // cx : l'axe du gyrophare, temps, vitesse (tours/s), largeur du faisceau
    poser(t, temps, cx = base.l / 2, vit = .8, larg = 240) {
      const a = temps * vit * Math.PI * 2, fx = cx + Math.sin(a) * base.l * .7, face = .55 + .45 * Math.cos(a);
      for (let x = 0; x < base.l; x++) {
        const d = (x - fx) / larg;
        lut[x] = .12 + Math.exp(-d * d) * face * .8;
      }
      cal.poserColonnes(t, lut);
    },
  };
}
// La lampe d'un gyrophare (le dôme et son éclat qui tourne)
export function lampeGyro(t, cx, cy, temps, vit = .8, allume = true) {
  forme(t, cx - 9, cy - 4, cx + 9, cy + 2, () => C.m3);
  const a = temps * vit * Math.PI * 2;
  forme(t, cx - 7, cy - 14, cx + 7, cy - 4, (x, y) => {
    if (Math.hypot((x - cx) / 7, (y - cy + 4) / 10) > 1) return 0;
    if (!allume) return C.r2;
    const u = (x - cx) / 7, lum = Math.cos(Math.asin(Math.max(-1, Math.min(1, u))) - Math.sin(a) * 1.3);
    return lum > .9 ? C.r6 : lum > .5 ? C.r5 : lum > 0 ? C.r4 : C.r3;
  });
  if (allume) halo(t, cx, cy - 9, 30, C.r5, .35 * (.6 + .4 * Math.cos(a)));
}


// ---------------------------------------------------------------------------
// VUE SUR L'ESPACE (comme la baie du vaisseau) : une nébuleuse en couleurs
// peinte une fois, des étoiles en trois plans qui défilent (la station
// tourne), une planète texturée qui tourne sur elle-même (disque précalculé,
// on ne décale que la colonne de texture), une lune, et de temps en temps
// une étoile filante ou une navette qui passe.
//   vueEspace({ x0, y0, x1, y1, garder, graine, neb: 'rose'|'bleu'|'rouge',
//     planete: { x, y, r, type: 'gaz'|'tellur'|'glace'|'umbra', anneau },
//     lune: { x, y, r, type }, n, vit, passants })
//   → { peindre(t) (le fixe), image(t, temps) (ce qui bouge) }
// ---------------------------------------------------------------------------
export const ESPACE2 = PAL.sous(['s0', 's1', 's2', 's3', 's4', 's5', 'p1', 'p2', 'p3', 'e1', 'e2', 'n1', 'n2', 'n3', 'n4', 'c1', 'c2', 'r1', 'r2', 'r3', 'u2', 'u3']);
const TW = 160, TH = 80;
const TYPES = {
  // chaque classe : [nuit, ombre, jour, éclat]
  gaz: [['s1', 'f1', 'f2', 'f3'], ['s1', 'r2', 'r3', 'r4'], ['s1', 'b4', 'b6', 'b7'], ['s1', 'q1', 'q2', 'q3'], ['s1', 'r3', 'r5', 'r6'], ['s1', 'b5', 'f3', 'f4']],
  tellur: [['s1', 'n2', 'n3', 'n4'], ['s1', 'n3', 'n5', 'c2'], ['s1', 'g1', 'g2', 'g3'], ['s1', 'g2', 'g3', 'b5'], ['m2', 'm6', 'm7', 'w'], ['m2', 'm6', 'm7', 'w']],
  glace: [['s1', 'c1', 'c2', 'c3'], ['s1', 'c2', 'c3', 'c4'], ['s1', 'n5', 'n7', 'n8'], ['s1', 'n6', 'n8', 'c5'], ['m2', 'm7', 'c5', 'w'], ['m2', 'm7', 'c5', 'w']],
  umbra: [['s1', 'p1', 'p2', 'p3'], ['s1', 'u3', 'u5', 'u7'], ['s1', 'p2', 'p3', 'p4'], ['s1', 'e1', 'e2', 'e3'], ['u2', 'u6', 'u8', 'p5'], ['u2', 'u6', 'u8', 'p5']],
  lune: [['s1', 'm2', 'm3', 'm4'], ['s1', 'm3', 'm4', 'm5'], ['s1', 'm4', 'm5', 'm6'], ['s1', 'm2', 'm3', 'm5'], ['s1', 'm5', 'm6', 'm7'], ['s1', 'm5', 'm6', 'm7']],
};
function textureAstre(type, graine) {
  const T = new Uint8Array(TW * TH);
  for (let j = 0; j < TH; j++) {
    const lat = (j + .5) / TH * Math.PI - Math.PI / 2;
    for (let i = 0; i < TW; i++) {
      const th = i / TW * Math.PI * 2, co = Math.cos(th), si = Math.sin(th);
      const n = (fbm(4 + 1.4 * co, 6 + lat * 1.5, 4, graine) + fbm(11 + 1.4 * si, 2 + lat * 1.5, 4, graine + 1)) / 2;
      let cl;
      if (type === 'gaz') {
        const b = Math.sin(lat * 9 + (n - .5) * 7) * .5 + .5;
        cl = b > .8 ? 3 : b > .55 ? 2 : b > .3 ? 0 : 1;
        if (Math.hypot((th - 2) * .7, (lat - .35) * 3) < .35) cl = 4;          // la grande tache
        if (Math.abs(lat) < .12 && n > .55) cl = 5;
      } else if (type === 'lune') {
        cl = n > .56 ? 4 : n > .5 ? 2 : n > .45 ? 1 : 3;
        const cr = fbm(20 + 3 * co, 20 + lat * 3, 2, graine + 3);
        if (cr > .62) cl = 0;
      } else {
        const nu = (fbm(20 + 2 * co, 30 + lat * 3.4, 3, graine + 2) + fbm(25 + 2 * si, 33 + lat * 3.4, 3, graine + 3)) / 2;
        cl = n > .55 ? 3 : n > .515 ? 2 : n > .49 ? 1 : 0;
        if (nu > .56) cl = 4;
        if (Math.abs(lat) > 1.22 + (n - .5) * .8) cl = 5;
      }
      T[j * TW + i] = cl;
    }
  }
  return T;
}
function astre(a, garder, l) {
  const { x: cx, y: cy, r } = a, Ld = [-.62, -.45, .64], nL = Math.hypot(...Ld);
  const idx = [], col = [], row = [], sh = [], bord = [];
  for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) {
    const u = (x - cx) / r, v = (y - cy) / r, d2 = u * u + v * v;
    if (d2 > 1 || !garder(x, y)) continue;
    const z = Math.sqrt(1 - d2);
    idx.push(y * l + x); col.push((Math.atan2(u, z) / (Math.PI * 2) + .5) * TW);
    row.push(Math.min(TH - 1, Math.floor((Math.asin(v) / Math.PI + .5) * TH)));
    sh.push((u * Ld[0] + v * Ld[1] + z * Ld[2]) / nL); bord.push(d2 > .88 ? 1 : 0);
  }
  const R = TYPES[a.type || 'tellur'].map(q => q.map(n => C[n]));
  return { idx: Int32Array.from(idx), col: Float32Array.from(col), row: Int16Array.from(row), sh: Float32Array.from(sh), bord: Uint8Array.from(bord), n: idx.length,
    T: textureAstre(a.type || 'tellur', a.graine || 90), R, vit: a.vit ?? 2.2, atmo: a.atmo ?? (a.type === 'gaz' ? C.f4 : a.type === 'glace' ? C.c4 : a.type === 'umbra' ? C.p4 : a.type === 'lune' ? 0 : C.c4) };
}
function poserAstre(t, D, temps) {
  const px = t.px, rot = temps * D.vit, l = t.l;
  for (let i = 0; i < D.n; i++) {
    const p = D.idx[i], x = p % l, y = (p / l) | 0;
    const ci = (((D.col[i] + rot) % TW) + TW) % TW | 0, cl = D.T[D.row[i] * TW + ci], s = D.sh[i];
    let c;
    if (s <= .04) c = D.R[cl][0];
    else c = D.R[cl][Math.min(3, 1 + ((s * 2.6 + bayer(x, y) * .9 - .2) | 0))];
    if (D.bord[i] && D.atmo && s > .05) c = s > .45 ? D.atmo : PAL.teinter(c, D.atmo, .5, x, y);
    px[p] = c;
  }
}
export function vueEspace(o) {
  const { x0, y0, x1, y1, garder = () => true, graine = 7, neb = 'rose', n = 140, vit = 3, passants = true } = o;
  const G = (x, y) => x >= x0 && x < x1 && y >= y0 && y < y1 && garder(x, y);
  const NEB = { rose: [[70, 10, 60], [20, 40, 90]], bleu: [[16, 50, 100], [60, 16, 80]], rouge: [[90, 20, 20], [50, 10, 70]] }[neb];
  let P = null, Lu = null, anneau = null;
  const couches = [0, 1, 2].map(k => etoiles(Math.round(n * [.55, .3, .15][k]), x0, y0, x1, y1, graine + 10 + k));
  function peindre(t) {
    for (let y = Math.max(0, y0); y < Math.min(t.h, y1); y++) for (let x = Math.max(0, x0); x < Math.min(t.l, x1); x++) {
      if (!G(x, y)) continue;
      const nn = fbm(x * .007, y * .013, 4, graine), m = fbm(x * .016 + 9, y * .026, 3, graine + 1), q = fbm(x * .03, y * .05, 2, graine + 2);
      const a = lisse(.45, .78, nn), b = lisse(.55, .8, m) * (1 - a * .5);
      let r = 4 + a * NEB[0][0] * (.6 + q * .7) + b * NEB[1][0], g = 3 + a * NEB[0][1] + b * NEB[1][1], bb = 14 + a * NEB[0][2] * (.6 + q * .7) + b * NEB[1][2];
      const h = hacher(x, y, graine + 3);
      if (h > .997) { r = g = bb = 230; } else if (h > .99) { r += 50; g += 50; bb += 70; }
      t.px[y * t.l + x] = ESPACE2.tramer(r, g, bb, x, y, 1.3);
    }
    if (o.planete) {
      const a = o.planete;
      // le halo de l'atmosphère, la lumière du soleil
      halo(t, a.x - a.r * .2, a.y - a.r * .2, a.r * 1.5, a.type === 'gaz' ? C.f3 : a.type === 'umbra' ? C.p3 : C.c3, .22);
      if (a.anneau) {
        anneau = [];
        for (let y = Math.floor(a.y - a.r * .6); y <= a.y + a.r * .6; y++) for (let x = Math.floor(a.x - a.r * 2.1); x <= a.x + a.r * 2.1; x++) {
          const d = Math.hypot((x - a.x) / (a.r * 2.05), (y - a.y) / (a.r * .5));
          if (d > 1 || d < .66 || !G(x, y)) continue;
          const bande = Math.sin(d * 40) > -.2, c = d > .9 ? C.b5 : d > .8 ? C.q2 : C.b6;
          if (!bande) continue;
          t.px[y * t.l + x] = c;
          if (y > a.y) anneau.push(y * t.l + x, c);                      // la moitié de devant
        }
        anneau = Int32Array.from(anneau);
      }
    }
    P = o.planete ? astre(o.planete, G, t.l) : null;
    Lu = o.lune ? astre({ type: 'lune', vit: 1, ...o.lune }, G, t.l) : null;
  }
  function image(t, temps) {
    couches.forEach((L, k) => scintiller(t, L, temps, G, vit * (k + 1) * .25, x0, x1));
    if (P) poserAstre(t, P, temps);
    if (anneau) for (let i = 0; i < anneau.length; i += 2) t.px[anneau[i]] = anneau[i + 1];
    if (Lu) poserAstre(t, Lu, temps);
    if (!passants) return;
    // une étoile filante toutes les ~7 s
    const pf = (temps % 7.3) / .7;
    if (pf < 1) {
      const sx = x0 + (x1 - x0) * (.2 + hacher(Math.floor(temps / 7.3), 0, graine) * .6), sy = y0 + (y1 - y0) * .2;
      for (let k = 0; k < 16; k++) { const x = Math.round(sx + (pf * 80) - k * 2), y = Math.round(sy + pf * 30 - k * .75); if (G(x, y)) t.pt(x, y, k < 2 ? C.w : k < 7 ? C.c4 : C.u6); }
    }
    // une navette lointaine qui traverse, feux clignotants
    const pn = (temps % 13) / 9;
    if (pn < 1) {
      const x = Math.round(x1 - pn * (x1 - x0)), y = Math.round(y0 + (y1 - y0) * .7 - pn * 10);
      if (G(x, y)) { t.rect(x, y, 5, 2, C.m6); t.pt(x - 1, y + 1, C.m4); if (Math.floor(temps * 3) & 1) t.pt(x + 5, y, C.r5); }
      if (G(x + 6, y + 1)) t.pt(x + 6, y + 1, C.c4);
    }
  }
  return { peindre, image, garder: G };
}

// ---------------------------------------------------------------------------
// LE SOL VIVANT : ce qui rend un sol riche sans le rendre bruyant.
// ---------------------------------------------------------------------------
// Une flaque de lumière colorée, tramée (forte au centre, qui s'éteint en
// pointillés) : cx, cy, rx, ry, la teinte, la force (0..1)
export function flaque(t, cx, cy, rx, ry, cible, k = .6, garder = null) {
  for (let y = Math.max(0, Math.floor(cy - ry)); y < Math.min(t.h, cy + ry); y++) for (let x = Math.max(0, Math.floor(cx - rx)); x < Math.min(t.l, cx + rx); x++) {
    const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2;
    if (d >= 1 || (garder && !garder(x, y))) continue;
    const g = (1 - d) * (1 - d) * k, b = bayer(x, y);
    if (b < g) t.px[y * t.l + x] = PAL.teinter(t.px[y * t.l + x], cible, b < g * .4 ? .5 : .3, x, y);
  }
}
// Des taches (huile, crasse, encre), des éraflures claires, des gravillons
export function salir(t, x0, y0, x1, y1, graine, o = {}) {
  const { taches = .5, cible = C.k, k = .35, eraflures = 30, grains = 400, clair = C.m6, fonce = C.k } = o;
  if (taches) for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    const f = fbm(x * .02, y * .05, 3, graine);
    if (f > 1 - taches * .5) t.teinte(x, y, PAL, cible, Math.min(1, (f - (1 - taches * .5)) * 6) * k);
  }
  for (let i = 0; i < eraflures; i++) {
    const x = x0 + hacher(i, 0, graine) * (x1 - x0), y = y0 + hacher(i, 1, graine) * (y1 - y0), a = (hacher(i, 2, graine) - .5) * .8, l = 6 + hacher(i, 3, graine) * 22;
    for (let s = 0; s < l; s++) { const xx = Math.round(x + Math.cos(a) * s), yy = Math.round(y + Math.sin(a) * s * .4); t.teinte(xx, yy, PAL, clair, .35 * Math.sin(s / l * Math.PI)); }
  }
  for (let i = 0; i < grains; i++) {
    const x = Math.floor(x0 + hacher(i, 4, graine) * (x1 - x0)), y = Math.floor(y0 + hacher(i, 5, graine) * (y1 - y0));
    t.pt(x, y, hacher(i, 6, graine) < .6 ? clair : fonce);
  }
}
// Un câble posé au sol (ou au mur) : une courbe de Bézier épaisse, ombrée
export function cable(t, pts, c = [C.k, C.m2, C.m4], ep = 3) {
  const [a, b, c2, d] = pts.length === 4 ? pts : [pts[0], pts[0], pts[1], pts[1]];
  const n = Math.ceil(Math.hypot(d[0] - a[0], d[1] - a[1]) * 1.4);
  for (let i = 0; i <= n; i++) {
    const u = i / n, v = 1 - u;
    const x = v * v * v * a[0] + 3 * v * v * u * b[0] + 3 * v * u * u * c2[0] + u * u * u * d[0];
    const y = v * v * v * a[1] + 3 * v * v * u * b[1] + 3 * v * u * u * c2[1] + u * u * u * d[1];
    t.teinte(Math.round(x), Math.round(y + ep), PAL, C.k, .5);
    for (let k = 0; k < ep; k++) t.pt(Math.round(x), Math.round(y) + k, k === 0 ? c[2] : k === ep - 1 ? c[0] : c[1]);
  }
}
// Une grille d'aération au sol (fentes sombres, cadre clair) ; la vapeur
// qui en sort est à animer à part
export function grilleSol(t, x, y, l, h, P = ACIER) {
  for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + l; xx++) {
    const bord = xx === x || yy === y || xx === x + l - 1 || yy === y + h - 1;
    const fente = !bord && (yy - y) % 4 < 2 && xx > x + 2 && xx < x + l - 3;
    t.px[yy * t.l + xx] = bord ? (yy === y ? C.m6 : C.m4) : fente ? C.k : C.m3;
  }
}

export { Toile, fbm, bruit, hacher, lisse, bayer, calque, champ, fumee };
