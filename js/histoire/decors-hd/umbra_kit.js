// ---------------------------------------------------------------------------
// LE KIT DES DÉCORS DU CHAPITRE 10 (la cité d'Umbra). Pas un décor en soi :
// index.js ne le charge que par les salles umbra_*.
//
// Le principe, différent de hydre.js : pas de trame. Chaque matière a une
// RAMPE (peu de couleurs, beaucoup de tons) et se peint en couleur locale ;
// puis eclairer() pose la lumière du lieu par-dessus, en paliers francs.
//  - rampe(), T(), mix()             les tons ;
//  - piece()                          une forme pleine modelée par la lumière
//                                     (relief calculé depuis son contour) ;
//  - v…()                             les matières : blocs, briques, planches, tôles ;
//  - eclairer(), lueur(), lampe()     la lumière fixe, les halos, ce qui s'allume ;
//  - panache(), flamme(), brume()     fumée, feu, nappes (champ de bruit qui glisse) ;
//  - objet(), blit()                  les sprites découpés qui bougent ;
//  - parapluie(), tourPalais()        les signes d'Umbra.
// ---------------------------------------------------------------------------
import { Toile, fbm, bruit, hacher, lisse, glyphes3x5, balayerPoly, couleur } from '../../render/pixelart.js';
export { Toile, fbm, bruit, hacher, lisse, couleur };
export const W = 960, H = 600, SOL = 250, TAU = Math.PI * 2;
export const borne = (v, a, b) => v < a ? a : v > b ? b : v;

// ---- les tons ---------------------------------------------------------------------
export const rgb = (r, g, b) => (0xff000000 | (borne(b, 0, 255) << 16) | (borne(g, 0, 255) << 8) | borne(r, 0, 255)) >>> 0;
// mélange de deux couleurs, k de 0 à 1
export function mix(a, b, k) {
  const q = (k * 256) | 0; if (q <= 0) return a; if (q >= 256) return b;
  const p = 256 - q;
  return (0xff000000 | ((((a & 0xff00ff) * p + (b & 0xff00ff) * q) >>> 8) & 0xff00ff) | ((((a & 0xff00) * p + (b & 0xff00) * q) >>> 8) & 0xff00)) >>> 0;
}
// a + b × k, plafonné
export function plus(a, b, k) {
  const r = (a & 255) + (b & 255) * k, g = ((a >> 8) & 255) + ((b >> 8) & 255) * k, c = ((a >> 16) & 255) + ((b >> 16) & 255) * k;
  return (0xff000000 | ((c > 255 ? 255 : c) << 16) | ((g > 255 ? 255 : g) << 8) | (r > 255 ? 255 : r)) >>> 0;
}
export const hx = couleur;
// une rampe de n tons, du plus sombre au plus clair, depuis quelques couleurs clés
export function rampe(cles, n = 14) {
  const L = cles.map(c => typeof c === 'string' ? couleur(c) : c), R = new Uint32Array(n);
  for (let i = 0; i < n; i++) { const p = i / (n - 1) * (L.length - 1), k = Math.min(L.length - 2, p | 0); R[i] = mix(L[k], L[k + 1], p - k); }
  return R;
}
export const T = (R, v) => R[v <= 0 ? 0 : v >= 1 ? R.length - 1 : (v * R.length) | 0];

// ---- tracés -----------------------------------------------------------------------
const fc = f => typeof f === 'function' ? f : () => f;
export function rectF(t, x0, y0, l, h, f) {
  f = fc(f); x0 = Math.round(x0); y0 = Math.round(y0); l = Math.round(l); h = Math.round(h);
  for (let y = Math.max(0, y0); y < Math.min(t.h, y0 + h); y++) for (let x = Math.max(0, x0); x < Math.min(t.l, x0 + l); x++) { const i = y * t.l + x, c = f(x, y, t.px[i], x - x0, y - y0); if (c) t.px[i] = c; }
}
export function poly(t, pts, f, bord = 0) {
  f = fc(f);
  if (bord) contourPts(t, pts, bord);
  balayerPoly(pts, (y, a, b) => { if (y < 0 || y >= t.h) return; for (let x = Math.max(0, a); x <= Math.min(t.l - 1, b); x++) { const i = y * t.l + x, c = f(x, y, t.px[i]); if (c) t.px[i] = c; } });
}
export function contourPts(t, pts, c) { for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; t.ligne(a[0], a[1], b[0], b[1], c); } }
export function trait(t, x0, y0, x1, y1, c, ep = 1) {
  const f = fc(c), n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), h = ep >> 1;
  for (let i = 0; i <= n; i++) { const x = Math.round(x0 + (x1 - x0) * i / n) - h, y = Math.round(y0 + (y1 - y0) * i / n) - h; for (let b = 0; b < ep; b++) for (let a = 0; a < ep; a++) t.pt(x + a, y + b, f(a, b, i / n)); }
}
// un câble qui pend entre deux points (creux en px) ; c = [haut, corps, bas]
export function cable(t, x0, y0, x1, y1, creux, c, ep = 3) {
  const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) + Math.abs(creux)) + 1;
  for (let i = 0; i <= n; i++) { const u = i / n, x = Math.round(x0 + (x1 - x0) * u), y = Math.round(y0 + (y1 - y0) * u + creux * 4 * u * (1 - u)); for (let k = 0; k < ep; k++) t.pt(x, y + k, c[k === 0 ? 0 : k === ep - 1 ? c.length - 1 : 1]); }
}
export const pointCable = (x0, y0, x1, y1, creux, u) => [x0 + (x1 - x0) * u, y0 + (y1 - y0) * u + creux * 4 * u * (1 - u)];
// contour lissé qui passe par les points
export function spline(pts, n = 8, ferme = true) {
  const o = [], N = pts.length, P = i => ferme ? pts[(i + N) % N] : pts[borne(i, 0, N - 1)];
  for (let i = 0; i < (ferme ? N : N - 1); i++) {
    const a = P(i - 1), b = P(i), c = P(i + 1), d = P(i + 2);
    for (let k = 0; k < n; k++) { const u = k / n, u2 = u * u, u3 = u2 * u; o.push([0, 1].map(q => .5 * (2 * b[q] + (c[q] - a[q]) * u + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * u2 + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * u3))); }
  }
  if (!ferme) o.push(pts[N - 1]);
  return o;
}
// une bande qui suit une ligne (mèches, cous, racines) : pts = [[x, y, demi-largeur]…]
export function ruban(pts, n = 8) {
  const o = [], N = pts.length, L = [];
  for (let i = 0; i < N - 1; i++) { const a = pts[Math.max(0, i - 1)], b = pts[i], c = pts[i + 1], d = pts[Math.min(N - 1, i + 2)]; for (let k = 0; k < n; k++) { const u = k / n; L.push([0, 1, 2].map(q => .5 * (2 * b[q] + (c[q] - a[q]) * u + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * u * u + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * u ** 3))); } }
  L.push(pts[N - 1]);
  const g = [], dr = [];
  L.forEach((p, i) => { const a = L[Math.max(0, i - 1)], b = L[Math.min(L.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], m = Math.hypot(dx, dy) || 1, w = Math.max(.3, p[2]); g.push([p[0] - dy / m * w, p[1] + dx / m * w]); dr.push([p[0] + dy / m * w, p[1] - dx / m * w]); });
  return o.concat(g, dr.reverse());
}
export const ellipse = (cx, cy, rx, ry, n = 40, a0 = 0) => Array.from({ length: n }, (_, i) => [cx + Math.cos(a0 + i / n * TAU) * rx, cy + Math.sin(a0 + i / n * TAU) * ry]);
export const tourner = (pts, cx, cy, a) => { const c = Math.cos(a), s = Math.sin(a); return pts.map(([x, y, w]) => [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c, w]); };

// ---- LA PIÈCE MODELÉE ---------------------------------------------------------------
// Une forme pleine : on calcule la distance au bord, on en tire un volume bombé
// (r = l'épaisseur de l'arrondi), éclairé depuis `lum`. detail(x, y) ajoute ou
// retire de la lumière (veines, joints) ; peut rendre une couleur entière.
export function piece(t, pts, R, o = {}) {
  const { r = 8, amb = .3, lum = [-.5, -.68, .54], detail = null, bord = 0, force = 1, plat = .0, couleurDe = null } = o;
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const [x, y] of pts) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  x0 = Math.floor(x0) - 2; y0 = Math.floor(y0) - 2; const l = Math.ceil(x1) - x0 + 3, h = Math.ceil(y1) - y0 + 3;
  if (l <= 0 || h <= 0 || l * h > 4e6) return;
  const D = new Float32Array(l * h);
  balayerPoly(pts, (y, a, b) => { for (let x = a; x <= b; x++) { const i = (y - y0) * l + x - x0; if (i >= 0 && i < D.length) D[i] = 1e4; } });
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < l - 1; x++) { const i = y * l + x; if (D[i]) D[i] = Math.min(D[i], D[i - 1] + 1, D[i - l] + 1, D[i - l - 1] + 1.41, D[i - l + 1] + 1.41); }
  for (let y = h - 2; y > 0; y--) for (let x = l - 2; x > 0; x--) { const i = y * l + x; if (D[i]) D[i] = Math.min(D[i], D[i + 1] + 1, D[i + l] + 1, D[i + l + 1] + 1.41, D[i + l - 1] + 1.41); }
  const Z = new Float32Array(l * h);
  for (let i = 0; i < Z.length; i++) if (D[i]) { const q = 1 - Math.min(1, D[i] / r); Z[i] = Math.sqrt(1 - q * q) * r; }
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < l - 1; x++) {
    const i = y * l + x, X = x0 + x, Y = y0 + y;
    if (!D[i]) { if (bord && (D[i - 1] || D[i + 1] || D[i - l] || D[i + l])) t.pt(X, Y, bord); continue; }
    if (X < 0 || Y < 0 || X >= t.l || Y >= t.h) continue;
    const s = (Z[i - l - 1] + Z[i - 1] * 2 + Z[i + l - 1]), e = (Z[i - l + 1] + Z[i + 1] * 2 + Z[i + l + 1]), n = (Z[i - l - 1] + Z[i - l] * 2 + Z[i - l + 1]), q = (Z[i + l - 1] + Z[i + l] * 2 + Z[i + l + 1]);
    let nx = (s - e) / 8 * force, ny = (n - q) / 8 * force; const m = Math.sqrt(nx * nx + ny * ny + 1);
    const d = Math.max(0, (nx * lum[0] + ny * lum[1] + lum[2]) / m);
    let v = amb + (1 - amb) * d + plat, c = 0;
    if (detail) { const k = detail(X, Y, D[i], v); if (k > 100) c = k; else v += k; }
    t.px[Y * t.l + X] = c || T(couleurDe ? couleurDe(X, Y) : R, v);
  }
}

// ---- les matières : valeurs de 0 à 1 (à passer dans une rampe) ------------------------------
export function vBlocs(x, y, pw, ph, g, usure = 1) {
  const r = Math.floor(y / ph), dx = (r & 1) * (pw >> 1) + Math.floor(hacher(r, 1, g) * 6), c = Math.floor((x + dx) / pw), u = (((x + dx) % pw) + pw) % pw, v = ((y % ph) + ph) % ph;
  let k = .5 + (hacher(c, r, g) - .5) * .2 + (fbm(x * .05, y * .07, 3, g + 1) - .5) * .34 * usure;
  if (u < 1 || v < 1) return k - .3; if (u < 2 || v < 2) return k + .12; if (u >= pw - 2 || v >= ph - 2) return k - .12;
  if (hacher(c * 7 + (u >> 2), r * 5 + (v >> 2), g + 2) > .985) k -= .14 * usure;
  return k;
}
export function vPlanches(x, y, ph, g, lg = 90) {
  const r = Math.floor(y / ph), v = ((y % ph) + ph) % ph, dx = Math.floor(hacher(r, 0, g) * lg), u = (((x + dx) % lg) + lg) % lg;
  let k = .5 + (hacher(Math.floor((x + dx) / lg), r, g) - .5) * .22 + (fbm(x * .025, y * .5, 3, g + 1) - .5) * .4;
  if (v === 0 || u === 0) return k - .28; if (v === 1) return k + .1;
  return k;
}
export function vTole(x, y, pw, ph, g) {
  const r = Math.floor(y / ph), c = Math.floor(x / pw), u = ((x % pw) + pw) % pw, v = ((y % ph) + ph) % ph;
  let k = .48 + (hacher(c, r, g) - .5) * .14 + (fbm(x * .03, y * .012, 3, g + 1) - .5) * .3;
  if (u === 0 || v === 0) return k - .3; if (u === 1 || v === 1) return k + .14; if (u === pw - 1 || v === ph - 1) return k - .12;
  const rx = Math.min(u, pw - u), ry = Math.min(v, ph - v);
  if (rx === 5 && ry === 5) return k + .28; if (rx === 5 && ry === 4 || rx === 4 && ry === 5) return k - .16;
  return k;
}

// ---- LA LUMIÈRE DU LIEU --------------------------------------------------------------
// amb [r, g, b] ; sources { x, y, rx, ry, c: [r, g, b], k } ; en paliers (n tons)
export function carteLumiere(amb, sources, l = W, h = H) {
  const P = 4, nx = Math.ceil(l / P) + 2, ny = Math.ceil(h / P) + 2, M = new Float32Array(nx * ny * 3);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const x = i * P, y = j * P, a = typeof amb === 'function' ? amb(x, y) : amb; let r = a[0], g = a[1], b = a[2];
    for (const s of sources) { const d = ((x - s.x) / s.rx) ** 2 + ((y - s.y) / s.ry) ** 2; if (d < 8) { const e = s.k * Math.exp(-d); r += s.c[0] * e; g += s.c[1] * e; b += s.c[2] * e; } }
    const o = (j * nx + i) * 3; M[o] = r; M[o + 1] = g; M[o + 2] = b;
  }
  return (x, y, o) => {
    const fx = x / P, fy = y / P, i = fx | 0, j = fy | 0, u = fx - i, v = fy - j, a = (j * nx + i) * 3, b = a + 3, c = a + nx * 3, d = c + 3, A = (1 - u) * (1 - v), B = u * (1 - v), E = (1 - u) * v, F = u * v;
    for (let k = 0; k < 3; k++) o[k] = M[a + k] * A + M[b + k] * B + M[c + k] * E + M[d + k] * F;
    return o;
  };
}
// multiplie toute l'image (ou une zone) par la lumière, en paliers de 1/n
export function eclairer(t, amb, sources, o = {}) {
  const { y0 = 0, y1 = t.h, x0 = 0, x1 = t.l, n = 18, grain = .9, garder = null } = o, L = carteLumiere(amb, sources, t.l, t.h), c = [0, 0, 0];
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    if (garder && !garder(x, y)) continue;
    const i = y * t.l + x, p = t.px[i]; if (!p) continue;
    L(x, y, c); const m = Math.max(c[0], c[1], c[2], .001), q = Math.ceil(m * n - .5 + (grain ? (fbm(x * .03, y * .03, 2, 77) - .5) * grain : 0)) / n / m;
    t.px[i] = rgb((p & 255) * c[0] * q, ((p >> 8) & 255) * c[1] * q, ((p >> 16) & 255) * c[2] * q);
  }
}
// un halo additif en paliers (peint)
export function lueur(t, cx, cy, rx, ry, coul, k, n = 9) {
  for (let y = Math.max(0, Math.floor(cy - ry)); y < Math.min(t.h, cy + ry); y++) for (let x = Math.max(0, Math.floor(cx - rx)); x < Math.min(t.l, cx + rx); x++) {
    const d = 1 - Math.hypot((x - cx) / rx, (y - cy) / ry); if (d <= 0) continue;
    const e = Math.ceil(d * d * n - .4) / n * k; if (e > 0) { const i = y * t.l + x; if (t.px[i]) t.px[i] = plus(t.px[i], coul, e); }
  }
}
// une ombre portée en paliers
export function ombre(t, cx, cy, rx, ry, k = .5, n = 5) {
  for (let y = Math.max(0, Math.floor(cy - ry)); y < Math.min(t.h, cy + ry); y++) for (let x = Math.max(0, Math.floor(cx - rx)); x < Math.min(t.l, cx + rx); x++) {
    const d = 1 - ((x - cx) / rx) ** 2 - ((y - cy) / ry) ** 2; if (d <= 0) continue;
    const i = y * t.l + x; t.px[i] = mix(t.px[i], 0xff0a0308, Math.ceil(Math.min(1, d * 1.5) * n) / n * k);
  }
}
// ce qui s'allume et s'éteint : peint une fois à fond, posé à k à l'image
export function lampe(base, peindre) {
  const c = new Toile(base.l, base.h); c.copier(base); peindre(c);
  const A = base.px, B = c.px; let n = 0; for (let i = 0; i < A.length; i++) if (A[i] !== B[i]) n++;
  const I = new Uint32Array(n), V = new Uint32Array(n); for (let i = 0, j = 0; i < A.length; i++) if (A[i] !== B[i]) { I[j] = i; V[j++] = B[i]; }
  return { n, poser(t, k) { const px = t.px, q = Math.round(borne(k, 0, 1) * 12) / 12; if (q <= 0) return; if (q >= 1) for (let j = 0; j < n; j++) px[I[j]] = V[j]; else for (let j = 0; j < n; j++) px[I[j]] = mix(px[I[j]], V[j], q); } };
}
// petit halo à l'image : quatre anneaux francs
const RONDS = new Map();
export function halo(t, cx, cy, r, coul, k = .5) {
  r = Math.round(r); cx = Math.round(cx); cy = Math.round(cy); if (r < 1) return;
  let m = RONDS.get(r); if (!m) { m = new Uint8Array((2 * r + 1) ** 2); for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) { const d = 1 - Math.hypot(x, y) / (r + .5); m[(y + r) * (2 * r + 1) + x + r] = d <= 0 ? 0 : Math.ceil(d * d * 5); } RONDS.set(r, m); }
  const l = 2 * r + 1; let e = 0;
  for (let y = 0; y < l; y++) { const Y = cy - r + y; if (Y < 0 || Y >= t.h) continue; for (let x = 0; x < l; x++) { const v = m[y * l + x], X = cx - r + x; if (!v || X < 0 || X >= t.l) continue; const i = Y * t.l + X; t.px[i] = plus(t.px[i], coul, v / 5 * k); e++; } }
  return e;
}
export const gresille = (temps, g, rate = .07) => { const h = hacher(Math.floor(temps * 14 + g * 7), g, 41); return h < rate ? .1 : h < rate * 2 ? .5 : 1; };

// ---- les sprites ------------------------------------------------------------------
export function objet(l, h, peindre) { const t = new Toile(l, h); peindre(t); return t; }
export function cerner(t, c) {
  const s = t.px.slice(), l = t.l, h = t.h;
  for (let y = 0; y < h; y++) for (let x = 0; x < l; x++) { const i = y * l + x; if (!s[i] && ((x && s[i - 1]) || (x < l - 1 && s[i + 1]) || (y && s[i - l]) || (y < h - 1 && s[i + l]))) t.px[i] = c; }
  return t;
}
export function blit(t, s, x, y, miroir = false, voile = 0, kv = 0) {
  x = Math.round(x); y = Math.round(y);
  const x0 = Math.max(0, -x), x1 = Math.min(s.l, t.l - x), y0 = Math.max(0, -y), y1 = Math.min(s.h, t.h - y), A = s.px, B = t.px;
  for (let j = y0; j < y1; j++) { let o = (y + j) * t.l + x + x0; const r = j * s.l; for (let i = x0; i < x1; i++, o++) { const c = A[r + (miroir ? s.l - 1 - i : i)]; if (c) B[o] = kv ? mix(c, voile, kv) : c; } }
}
// une copie voilée d'un sprite (la nuit, la distance), à faire une fois
export function voiler(s, c, k) { const t = new Toile(s.l, s.h); for (let i = 0; i < s.px.length; i++) if (s.px[i]) t.px[i] = mix(s.px[i], c, k); return t; }
// sprite étiré en hauteur (un panneau qui tombe), posé par le bas
export function blitH(t, s, x, yb, k, kx = 1) {
  const h = Math.max(1, Math.round(s.h * k)), l = Math.max(1, Math.round(s.l * kx)); x = Math.round(x + (s.l - l) / 2);
  for (let j = 0; j < h; j++) { const Y = Math.round(yb - h + j); if (Y < 0 || Y >= t.h) continue; const r = Math.min(s.h - 1, (j / h * s.h) | 0) * s.l; for (let i = 0; i < l; i++) { const X = x + i; if (X < 0 || X >= t.l) continue; const c = s.px[r + ((i / kx) | 0)]; if (c) t.px[Y * t.l + X] = c; } }
}
// sprite tourné (débris, astéroïdes) : n images d'un tour, précalculées
export function tours(s, n) {
  const D = Math.ceil(Math.hypot(s.l, s.h)) + 2, L = [];
  for (let k = 0; k < n; k++) { const t = new Toile(D, D), a = k / n * TAU, c = Math.cos(a), q = Math.sin(a); for (let y = 0; y < D; y++) for (let x = 0; x < D; x++) { const u = x - D / 2, v = y - D / 2, X = Math.floor(u * c + v * q + s.l / 2), Y = Math.floor(-u * q + v * c + s.h / 2); if (X >= 0 && Y >= 0 && X < s.l && Y < s.h) t.px[y * D + x] = s.px[Y * s.l + X]; } L.push(t); }
  return L;
}
// étoffe qui ondule (drapeau tenu par le haut ou par la gauche)
export function etoffe(t, s, x, y, temps, amp = 4, ph = 0, haut = true, vit = 2) {
  const n = haut ? s.h : s.l;
  for (let k = 0; k < n; k++) {
    const p = k / n, a = temps * vit + ph - k * .07, d = Math.round(Math.sin(a) * amp * p), sh = Math.cos(a) * p;
    const m = haut ? s.l : s.h;
    for (let q = 0; q < m; q++) { const c = haut ? s.px[k * s.l + q] : s.px[q * s.l + k]; if (!c) continue; t.pt(haut ? x + q + d : x + k, haut ? y + k : y + q + d, sh > .35 ? mix(c, 0xff100510, .22) : sh < -.5 ? mix(c, 0xffffffff, .1) : c); }
  }
}

// ---- texte ------------------------------------------------------------------------
export function texte(t, s, x, y, c, ech = 1, om = 0) {
  if (om) glyphes3x5(s, (a, b) => t.rect(x + a * ech + Math.max(1, ech >> 1), y + b * ech + Math.max(1, ech >> 1), ech, ech, om));
  return glyphes3x5(s, (a, b) => t.rect(x + a * ech, y + b * ech, ech, ech, c)) * ech;
}
export const largeurTexte = (s, ech = 1) => glyphes3x5(s, () => { }) * ech;
export const texteC = (t, s, cx, y, c, ech = 1, om = 0) => texte(t, s, Math.round(cx - largeurTexte(s, ech) / 2), y, c, ech, om);

// ---- le bruit qui glisse (256 × 256, raccordé) ---------------------------------------------
function champ(e, g, oct) {
  const L = 256, F = new Float32Array(L * L), f = (a, b) => fbm(a * e, b * e, oct, g); let mn = 1, mx = 0;
  for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) { const u = lisse(.6, 1, x / L), v = lisse(.6, 1, y / L), k = f(x, y) * (1 - u) * (1 - v) + f(x - L, y) * u * (1 - v) + f(x, y - L) * (1 - u) * v + f(x - L, y - L) * u * v; F[y * L + x] = k; if (k < mn) mn = k; if (k > mx) mx = k; }
  for (let i = 0; i < F.length; i++) F[i] = (F[i] - mn) / (mx - mn);
  return F;
}
let F1 = null; export const bruitF = () => F1 || (F1 = champ(.035, 900, 4));

// Une colonne de fumée : volutes découpées par le bruit, éclairées d'un côté
// R : 4 à 7 tons, du creux à la crête ; chaud : couleur du pied (feu dessous)
export function panache(t, o, temps) {
  const F = bruitF(), { x, y, h, l0 = 14, l1 = 60, vent = .3, R, vit = 26, g = 0, chaud = 0, dens = 1, opa = .86, pas = 1 } = o, px = t.px, L = t.l, nR = R.length;
  for (let Y = Math.max(0, Math.floor(y - h)); Y < Math.min(t.h, y); Y += pas) {
    const p = (y - Y) / h, cx = x + vent * h * p * p + Math.sin(p * 5 - temps * .7 + g) * 9 * p, w = l0 + (l1 - l0) * Math.sqrt(p), sy = ((Y + temps * vit + g * 37) & 255) << 8, sy2 = (((Y * 2 + temps * vit * 2.6) | 0) + g * 11 & 255) << 8;
    const x0 = Math.max(0, Math.floor(cx - w)), x1 = Math.min(L, Math.ceil(cx + w)), haut = p * p * .5, sy3 = ((Y + 5 + temps * vit + g * 37) & 255) << 8;
    for (let X = x0; X < x1; X++) {
      const u = (X - cx) / w, a = X + g * 53, n = F[sy | (a & 255)] * .68 + F[sy2 | ((a * 2) & 255)] * .32, d = (n + .42 - u * u * .85 - haut) * dens;
      if (d < .34) continue;
      let v = .5 + (n - F[sy3 | ((a + 4) & 255)]) * 1.7 - u * .22 + (d - .6) * .3, c = R[v <= 0 ? 0 : v >= 1 ? nR - 1 : (v * nR) | 0];
      if (chaud && p < .4) { const k = (1 - p / .4) * (.35 + n * .6); c = mix(c, chaud, ((k * 6) | 0) / 6); }
      const i = Y * L + X; px[i] = mix(px[i], c, d < .42 ? opa * .45 : opa);
    }
  }
}
// Un feu : langues découpées par le bruit. R : du bord (sombre) au cœur (clair)
export const FEU = rampe(['#5e1206', '#b8300a', '#f06a12', '#ffb02e', '#ffe58a', '#fffbe0'], 6);
export const FEUV = rampe(['#2a0a5a', '#6a1ac0', '#b04cff', '#e0a0ff', '#fff0ff'], 6);
export function flamme(t, x, y, l, h, temps, g = 0, R = FEU) {
  const F = bruitF(), px = t.px, L = t.l, n = R.length;
  for (let Y = Math.max(0, Math.round(y - h)); Y < Math.min(t.h, y); Y++) {
    const p = (y - Y) / h, sy = (((Y * 1.6 + temps * 150) | 0) + g * 31 & 255) << 8, cx = x + Math.sin(temps * 6 + p * 5 + g) * l * .16 * p;
    for (let X = Math.max(0, Math.floor(x - l)); X < Math.min(L, x + l); X++) {
      const u = (X - cx) / (l * .62), d = F[sy | (((X * 2.4) | 0) + g * 71 & 255)] * 1.15 + .42 - p * 1.12 - u * u * (.5 + p * .8);
      if (d <= .1) continue; px[Y * L + X] = R[Math.min(n - 1, (d * n * 1.05) | 0)];
    }
  }
}
// Une nappe de brume dans une zone : aplats translucides qui glissent
export function brume(t, x0, y0, x1, y1, coul, temps, o = {}) {
  const F = bruitF(), { vx = 8, k = .3, seuil = .5, etire = 2, g = 0 } = o, px = t.px, L = t.l;
  for (let y = Math.max(0, y0); y < Math.min(t.h, y1); y++) {
    const p = Math.min(1, Math.min(y - y0, y1 - y) / ((y1 - y0) * .4)), s = seuil + (1 - p) * .5, r = ((y * etire + g * 60) & 255) << 8, dx = (temps * vx) | 0;
    if (s >= 1) continue;
    const q1 = (k * 128) | 0, q2 = q1 * 2, rb = coul & 0xff00ff, ve = coul & 0xff00;
    for (let x = x0, i = y * L + x0; x < x1; x += 2, i += 2) { const n = F[r | (((x >> 1) + dx + g * 40) & 255)]; if (n <= s) continue; const q = n > s + .16 ? q2 : q1, p = 256 - q, a = px[i], b = px[i + 1]; px[i] = (0xff000000 | ((((a & 0xff00ff) * p + rb * q) >>> 8) & 0xff00ff) | ((((a & 0xff00) * p + ve * q) >>> 8) & 0xff00)) >>> 0; px[i + 1] = (0xff000000 | ((((b & 0xff00ff) * p + rb * q) >>> 8) & 0xff00ff) | ((((b & 0xff00) * p + ve * q) >>> 8) & 0xff00)) >>> 0; }
  }
}
// ---- les particules : fonctions pures du temps ------------------------------------------
// braises qui montent
export function braises(t, n, x0, x1, y0, h, temps, g, R = FEU, vent = 20) {
  for (let i = 0; i < n; i++) { const per = 2.4 + hacher(i, 0, g) * 3, p = (temps / per + hacher(i, 1, g)) % 1, x = x0 + hacher(i, 2, g) * (x1 - x0) + Math.sin(p * 9 + i) * 7 + p * vent, y = y0 - p * h * (.5 + hacher(i, 3, g) * .5), c = R[Math.max(1, ((1 - p) * (R.length - 1)) | 0)]; if (hacher(i, (temps * 8) | 0, g) < .15) continue; t.pt(x, y, c); if (i % 3 === 0 && p < .6) { t.pt(x + 1, y, c); t.pt(x, y + 1, R[1]); } }
}
// gerbe d'étincelles par à-coups depuis un point
export function gerbe(t, x, y, temps, g, o = {}) {
  const { per = 2.2, n = 16, v = 120, c = [0xffffffff, 0xff8ae5ff, 0xff2eb0ff], dir = 1, large = 1 } = o, a = temps / per + hacher(g, 0, 5), k = Math.floor(a), p = (a - k) * per; if (p > .8) return 0;
  for (let i = 0; i < n; i++) { const an = -1.2 + (hacher(i, k, g) - .5) * 2.2 * large, s = v * (.3 + hacher(i, k, g + 1) * .8), q = p * (.8 + hacher(i, 2, g) * .6); if (q > .7) continue; for (let z = 0; z < 3; z++) { const w = q - z * .018; if (w < 0) break; t.pt(x + Math.cos(an) * s * w * dir, y + Math.sin(an) * s * w + 260 * w * w, c[Math.min(2, z + (q > .4 ? 1 : 0))]); } }
  if (p < .12) halo(t, x, y, 16, c[1], .5);
  return p < .2 ? 1 - p * 5 : 0;
}

// ---- LES SIGNES D'UMBRA -------------------------------------------------------------
// Le parapluie : toile à huit pans, manche en double hélice. s : demi-largeur.
export function parapluie(t, cx, cy, s, R, o = {}) {
  const { fond = 0, manche = true, oeil = true } = o, h = s * .78, nP = 6;
  for (let y = -Math.ceil(h); y <= 3; y++) for (let x = -s; x <= s; x++) {
    const u = x / s, d = Math.sqrt(Math.max(0, 1 - u * u)) * h; if (-y > d) continue;
    const f = (u + 1) / 2 * nP, k = Math.floor(f), fr = f - k, creux = Math.sin(fr * Math.PI) * s * .16; if (y > 0 - creux + 1) continue;
    const py = -y / h, ax = Math.sqrt(Math.max(.02, 1 - py * py)), ff = (u / ax + 1) / 2 * nP, kk = Math.floor(ff), g = ff - kk;
    let v = (kk & 1 ? .34 : .62) + (1 - Math.abs(u + .35)) * .2 + (g < .12 ? .16 : 0); t.pt(cx + x, cy + y, T(R, v));
  }
  t.rect(cx - Math.max(1, s >> 5), cy - h - s * .12, Math.max(2, s >> 4), s * .16, T(R, .8));
  if (oeil && s > 10) { const rx = s * .3, ry = s * .13, oy = cy - h * .42; for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) if (Math.abs(y) < ry * (1 - (x / rx) ** 2)) t.pt(cx + x, oy + y, Math.hypot(x, y) < ry * .75 ? T(R, .02) : T(R, 1)); t.rect(cx - 1, oy - 1, 2, 2, T(R, .9)); }
  if (!manche) return;
  const L = s * 1.15, ep = Math.max(1, s / 14 | 0);
  for (let y = 0; y < L; y++) { const a = y / s * 7, w = s * .13, x = Math.sin(a) * w; if (y % Math.max(3, s >> 3) === 0) t.hl(cx - Math.abs(x), cx + Math.abs(x), cy + y, T(R, .3)); t.rect(cx - x - ep / 2, cy + y, ep, 1, T(R, .5)); t.rect(cx + x - ep / 2, cy + y, ep, 1, T(R, .85)); }
  for (let a = 0; a < Math.PI; a += .05) t.rect(cx - s * .16 + Math.cos(a) * s * .16, cy + L + Math.sin(a) * s * .16, ep + 1, ep + 1, T(R, .7));
  void fond;
}
// La tour-palais noire de Kael au loin : flèches, contreforts, l'œil violet.
// R : la rampe (déjà voilée par la distance) ; rend la position de l'œil.
export function tourPalais(t, cx, yb, h, R, lum) {
  const f = h / 200, P = (pts, r = 5) => piece(t, pts.map(([x, y]) => [cx + x * f, yb - y * f]), R, { r: r * f, amb: .3, lum: [-.7, -.3, .6], detail: (x, y) => ((y - yb) % Math.max(4, Math.round(9 * f)) === 0 ? -.12 : 0) + (hacher(x >> 1, Math.round((yb - y) / 5), 61) > .86 && ((yb - y) % 5) < 2 && lum ? lum : 0) });
  for (const s of [-1, 1]) { P([[s * 30, 0], [s * 58, 0], [s * 52, 60], [s * 47, 96], [s * 43, 62], [s * 34, 56]]); P([[s * 56, 0], [s * 78, 0], [s * 72, 34], [s * 67, 58], [s * 62, 34]]); }
  P([[-34, 0], [34, 0], [27, 80], [22, 130], [15, 140], [12, 168], [4, 176], [0, 214], [-4, 176], [-12, 168], [-15, 140], [-22, 130], [-27, 80]], 14);
  for (const s of [-1, 1]) { P([[s * 12, 130], [s * 30, 120], [s * 34, 172], [s * 25, 146]], 4); P([[s * 8, 150], [s * 17, 150], [s * 20, 192], [s * 12, 172]], 3); }
  return [cx, yb - 150 * f];
}
// ---- le sol en perspective douce : coordonnées de dalle au point (x, y) --------------------
// hor : la ligne de fuite (plus elle est haute, plus la fuite est douce)
export function persp(x, y, cx = 480, hor = -60, pas = 46) { const s = (y - hor) / (600 - hor); return [(x - cx) / s, pas * 11 / s, s]; }
// ---- communs à l'usine et à la chaîne -----------------------------------------------------
// un bras, une bielle, une barre : un cylindre franc entre deux points (à l'image)
export function barreau(t, x0, y0, x1, y1, w0, w1, R, bord = 0) {
  const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, m = Math.max(w0, w1) + 1, X0 = Math.floor(Math.min(x0, x1) - m), X1 = Math.ceil(Math.max(x0, x1) + m), Y0 = Math.max(0, Math.floor(Math.min(y0, y1) - m)), Y1 = Math.min(t.h - 1, Math.ceil(Math.max(y0, y1) + m)), s = ux < 0 || (ux === 0 && uy > 0) ? -1 : 1;
  for (let y = Y0; y <= Y1; y++) for (let x = Math.max(0, X0); x <= Math.min(t.l - 1, X1); x++) {
    const a = (x - x0) * ux + (y - y0) * uy; if (a < 0 || a > L) continue; const b = (-(x - x0) * uy + (y - y0) * ux) * s, w = w0 + (w1 - w0) * a / L, q = b / w; if (q < -1 || q > 1) continue;
    t.px[y * t.l + x] = bord && (q < -1 + 1.2 / w || q > 1 - 1.2 / w) ? bord : T(R, .78 - (q + .35) * (q + .35) * .55 - (q > .3 ? .12 : 0));
  }
}
export function rotule(t, cx, cy, r, R, bord = 0) { for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) { const d = Math.hypot(x, y); if (d > r + .3) continue; t.pt(cx + x, cy + y, bord && d > r - .8 ? bord : d < r * .35 ? T(R, .15) : T(R, .6 - (x + y) / r * .28)); } }
// Les dormeurs des cuves : des corps recousus, en ombre violette. genre 0..5 ; 64 × 124
export function dormeur(genre, R, bord) {
  return objet(64, 124, t => {
    const o = { r: 9, amb: .2, lum: [-.55, -.5, .5], bord: 0 }, P = (p, r = 9) => piece(t, p, R, { ...o, r }), B = (p, r = 7) => P(ruban(p, 6), r), S = p => P(spline(p, 6), 11);
    const G = genre % 6;
    if (G === 0) { B([[22, 58, 5], [14, 76, 4], [24, 88, 3]]); B([[26, 82, 7], [22, 102, 5], [28, 121, 3]]); B([[38, 82, 7], [43, 100, 5], [37, 119, 3]]); S([[21, 52], [32, 47], [43, 52], [42, 72], [40, 86], [25, 86], [22, 70]]); B([[42, 57, 5], [49, 74, 4], [40, 86, 3]]); B([[26, 16, 5], [16, 34, 5], [20, 56, 4], [14, 70, 1]]); B([[40, 16, 5], [48, 32, 5], [45, 54, 3], [50, 64, 1]]); S([[23, 26], [32, 14], [42, 26], [39, 40], [32, 46], [26, 40]]); }                    // longs cheveux
    else if (G === 1) { B([[26, 24, 5], [21, 8, 5], [24, -2, 2]]); B([[38, 24, 5], [46, 12, 5], [54, 14, 2]]); S([[18, 60], [32, 50], [46, 60], [50, 82], [40, 98], [24, 98], [14, 82]]); B([[20, 66, 5], [28, 78, 5], [34, 80, 4]]); B([[24, 96, 7], [22, 110, 6], [32, 116, 5]]); B([[40, 96, 7], [44, 108, 6], [38, 117, 5]]); S([[20, 34], [32, 22], [45, 34], [42, 50], [32, 54], [22, 50]]); }             // lapin
    else if (G === 2) { B([[24, 24, 4], [10, 20, 4], [6, 6, 1]]); B([[40, 24, 4], [54, 20, 4], [58, 6, 1]]); S([[8, 56], [20, 42], [44, 42], [56, 56], [52, 76], [42, 92], [22, 92], [12, 76]]); B([[12, 58, 7], [5, 78, 6], [14, 94, 5]]); B([[52, 58, 7], [59, 78, 6], [50, 94, 5]]); B([[25, 90, 8], [22, 106, 6], [26, 121, 5]]); B([[40, 90, 8], [43, 106, 6], [38, 121, 5]]); S([[23, 26], [32, 18], [41, 26], [39, 42], [32, 48], [25, 42]]); }     // taureau
    else if (G === 3) { S([[14, 74], [22, 54], [40, 52], [52, 68], [50, 90], [34, 100], [18, 94]]); B([[46, 66, 7], [58, 60, 5], [62, 50, 1]]); B([[27, 98, 4], [24, 112, 3], [18, 120, 2]]); B([[38, 98, 4], [40, 112, 3], [46, 120, 2]]); B([[28, 60, 8], [26, 44, 7], [28, 34, 7]]); S([[18, 32], [28, 22], [38, 30], [34, 42], [22, 42]]); P([[19, 32], [6, 38], [20, 40]], 4); P([[24, 24], [24, 14], [29, 19], [33, 12], [36, 26]], 3); }                               // poulet
    else if (G === 4) { P([[18, 50], [46, 50], [44, 86], [20, 86]], 6); P([[20, 20], [44, 20], [46, 44], [18, 44]], 7); B([[32, 20, 1.5], [32, 8, 1.5]]); B([[18, 54, 5], [9, 70, 5], [16, 86, 4]]); B([[46, 54, 5], [55, 70, 5], [48, 86, 4]]); B([[25, 86, 6], [25, 104, 5], [25, 118, 6]]); B([[39, 86, 6], [39, 104, 5], [39, 118, 6]]); }                 // robot
    else { S([[16, 66], [24, 50], [42, 50], [50, 66], [48, 88], [36, 98], [22, 92]]); B([[44, 60, 6], [40, 76, 6], [26, 80, 5]]); B([[42, 90, 9], [30, 106, 7], [18, 98, 5]]); B([[24, 92, 7], [34, 112, 6], [48, 110, 4]]); S([[20, 38], [28, 24], [42, 26], [46, 40], [38, 52], [26, 52]]); }                                              // roulé en boule
    cerner(t, bord);
    for (let y = 0; y < 124; y++) for (let x = 0; x < 64; x++) if (t.lire(x, y) && x === 32 + Math.round(Math.sin(y * .13) * 1.5)) { t.pt(x, y, bord); if (y % 5 < 2) t.rect(x - 2, y, 5, 1, T(R, 1)); }
  });
}
// une cuve de verre : { fond, reflet, x, y, l, h } ; le liquide est peint une fois
export function cuve(l, h, R, g) {
  const V = objet(l, h, t => rectF(t, 0, 0, l, h, (x, y) => { const u = Math.abs(x / (l - 1) * 2 - 1); return T(R, .5 - u * u * .3 + (1 - y / h) * .1 + (fbm(x * .05, y * .03, 3, g) - .5) * .3 - (u > .93 ? .14 : 0)); }));
  return V;
}
export function refletCuve(t, x, y, l, h, c) { // les deux traits du verre, le bord
  const L = t.l, px = t.px, A = [[.1, .07, .42], [.2, .03, .3], [.86, .05, .22]];
  for (const [a, w, k] of A) { const x0 = Math.round(x + l * a), n = Math.max(1, Math.round(l * w)); for (let j = 4; j < h - 4; j++) { const Y = y + j; if (Y < 0 || Y >= t.h) continue; for (let i = 0; i < n; i++) { const q = Y * L + x0 + i; px[q] = mix(px[q], c, j < h * .6 ? k : k * .5); } } }
}
export function bulles(t, x, y, l, h, n, s, g, c) { for (let i = 0; i < n; i++) { const per = 2.5 + hacher(i, 0, g) * 3, p = (s / per + hacher(i, 1, g)) % 1, X = x + l * (.12 + .76 * hacher(i, 2, g)) + Math.sin(p * 12 + i) * 2, Y = y + h * (1 - p), r = i % 4 === 0 ? 2 : 1; if (Y < y + 3) continue; t.rect(X, Y, r + 1, r, c); if (r > 1) { t.pt(X + 1, Y - 1, c); t.pt(X, Y, 0xffffffff); } } }
// sol reflétant le mur : copie renversée, de moins en moins forte
export function reflet(t, sol, prof, k, garder = null) { for (let y = 1; y < prof; y++) { const q = Math.ceil((1 - y / prof) * 8) / 8 * k; for (let x = 0; x < t.l; x++) { if (garder && !garder(x, sol + y)) continue; const i = (sol + y) * t.l + x; t.px[i] = mix(t.px[i], t.px[(sol - y) * t.l + x], q); } } }
