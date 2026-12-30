// Pièces communes aux 3 propositions de la salle de Mikratos en PHASE 2
// (concert détruit × temple grec en ruine). Mêmes repères que penthouse.js :
// arène centrée (480, 430), rayons 400 × 150, marche x 50-910, y 262-588.
import * as K from '../../js/histoire/decors-hd/umbra_kit.js';
const { Toile, W, H, TAU, fbm, hacher, hx, mix, plus, rampe, T, rectF, poly, trait, spline, ruban, ellipse, piece, ombre, objet, borne, cerner } = K;
export const N = hx('#07040a');
export const MAR = rampe(['#120e16', '#2c2632', '#544c58', '#867c84', '#b8aeb0', '#e6dedc', '#fffaf2'], 24);
export const ORR = rampe(['#1c0a06', '#4a200a', '#8a4a12', '#c8821e', '#f0b83c', '#ffe48a', '#fffbe0'], 20);
export const FER = rampe(['#07060a', '#15131a', '#292630', '#46424e', '#6e6876', '#a8a2ae', '#e4e0e8'], 20);
export const VEL = rampe(['#14030a', '#3a0812', '#6e101e', '#a81e2e', '#e0444a'], 14);
export const CX = 480, CY = 430;

// pose un sprite tourné autour de son centre
export function poser(t, s, cx, cy, a = 0, k = 1) {
  const c = Math.cos(a) / k, q = Math.sin(a) / k, D = Math.ceil(Math.hypot(s.l, s.h) * k / 2) + 1;
  for (let y = -D; y <= D; y++) for (let x = -D; x <= D; x++) { const u = Math.floor(x * c + y * q + s.l / 2), v = Math.floor(-x * q + y * c + s.h / 2); if (u < 0 || v < 0 || u >= s.l || v >= s.h) continue; const p = s.px[v * s.l + u]; if (p) t.pt(Math.round(cx) + x, Math.round(cy) + y, p); }
}
// UNE COLONNE cannelée. haut : 'chapiteau' ou 'casse'
export function colonne(t, cx, y0, y1, l, R, o = {}) {
  const { casse = false, g = 1, lum = -.4, or = ORR } = o, r = l / 2;
  const crete = x => casse ? y0 + (fbm(x * .11, g, 3, g + 40) - .5) * 60 + Math.abs(((x + g * 7) % 13) - 6) * 1.4 : y0;
  for (let y = Math.floor(y0 - 34); y < y1; y++) for (let x = Math.ceil(cx - r); x <= cx + r; x++) {
    if (y < crete(x)) continue;
    const u = (x - cx) / r, an = Math.asin(borne(u, -1, 1)), can = Math.cos(an * 11), dr = ((y - y0) % 46 + 46) % 46;
    let v = .6 - (u - lum) * (u - lum) * .34 + can * .11 + (fbm(x * .06, y * .05, 3, g) - .5) * .28;
    if (dr < 1) v -= .3; else if (dr < 2) v += .12;
    if (hacher((x + g * 3) >> 2, y >> 2, g + 5) > .975) v -= .2;
    if (casse && y < crete(x) + 3) v += .22;
    if (Math.abs(u) > .95) v -= .25;
    // une fêlure qui descend
    if (Math.abs(x - cx - (fbm(y * .05, g, 3, g + 9) - .5) * l * 1.3) < 1) v -= .34;
    t.pt(x, y, T(R, v));
  }
  const bl = { r: 6, amb: .28, bord: N, lum: [lum, -.6, .6] };
  for (const [a, b, w] of [[y1 - 14, y1 - 6, r + 5], [y1 - 7, y1 + 3, r + 10]]) piece(t, [[cx - w, a], [cx + w, a], [cx + w, b], [cx - w, b]], or, bl);
  if (!casse) { piece(t, spline([[cx - r, y0 + 4], [cx - r - 9, y0 - 8], [cx + r + 9, y0 - 8], [cx + r, y0 + 4]], 4), or, bl); piece(t, [[cx - r - 13, y0 - 20], [cx + r + 13, y0 - 20], [cx + r + 13, y0 - 8], [cx - r - 13, y0 - 8]], or, { ...bl, detail: (x, y) => ((x + 900) % 9 < 2 && y > y0 - 17 && y < y0 - 11 ? -.24 : 0) }); }
}
// un tambour de colonne couché
export function tambour(t, cx, cy, L, r, R, sens = 1, g = 1) {
  ombre(t, cx, cy + r * .9, L * .62, r * .5, .65);
  for (let y = -r; y <= r; y++) for (let x = -L / 2; x <= L / 2; x++) { const u = y / r, bout = Math.sqrt(Math.max(0, 1 - u * u)) * r * .42; if (x * sens < -L / 2 + (r * .42 - bout)) continue; let v = .62 - (u + .45) ** 2 * .42 + Math.cos(Math.asin(u) * 9) * .1 + (fbm((cx + x) * .06, (cy + y) * .06, 3, g) - .5) * .28; t.pt(cx + x, cy + y, T(R, v)); }
  const ex = cx + sens * L / 2; poly(t, ellipse(ex, cy, r * .42, r, 28), (x, y) => { const d = Math.hypot((x - ex) / (r * .42), (y - cy) / r); return T(R, .74 - d * .16 + (d > .78 && d < .86 ? -.2 : 0) + (d < .18 ? -.3 : 0) + (fbm(x * .1, y * .1, 2, g) - .5) * .2); }, N);
}
// gravats : petits blocs facettés
export function gravats(t, n, f, R, g, s0 = 3, s1 = 12) {
  for (let i = 0; i < n; i++) { const p = f(i, k => hacher(i, k, g)); if (!p) continue; const [x, y] = p, s = s0 + hacher(i, 8, g) ** 2 * (s1 - s0), a = hacher(i, 9, g) * 6;
    if (s > 5) ombre(t, x + 1, y + s * .7, s * 1.4, s * .5, .5);
    const P = [0, 1, 2, 3, 4].map(k => { const b = a + k * TAU / 5, q = s * (.7 + hacher(i, 10 + k, g) * .5); return [x + Math.cos(b) * q, y + Math.sin(b) * q * .72]; });
    piece(t, P, R, { r: Math.max(2, s * .5), amb: .22, bord: s > 5 ? N : 0, detail: (X, Y) => (X - x + (Y - y) * .6 > s * .3 ? -.16 : .06) }); }
}
// LE TREILLIS de scène (sprite horizontal), avec ses projecteurs
export function treillis(L, h, g = 1, spots = 4) {
  return objet(L, h + 30, t => {
    for (let x = 4; x < L - 14; x += 22) { trait(t, x, 5, x + 11, h - 4, (a, b) => T(FER, b ? .3 : .55), 2); trait(t, x + 11, h - 4, x + 22, 5, (a, b) => T(FER, b ? .24 : .45), 2); }
    for (const y of [2, h - 6]) rectF(t, 0, y, L, 6, (x, Y, o, u, v) => T(FER, v < 1 ? .85 : v < 3 ? .6 : v < 5 ? .36 : .12));
    for (let x = 0; x < L; x += 66) rectF(t, x, 0, 6, h, (X, Y, o, u) => T(FER, .75 - u * .1));
    for (let i = 0; i < spots; i++) { const x = (i + .5) / spots * L; piece(t, [[x - 9, h + 2], [x + 9, h + 2], [x + 12, h + 22], [x - 12, h + 22]], FER, { r: 6, amb: .24, bord: N }); poly(t, ellipse(x, h + 22, 11, 5, 18), (X, Y) => (hacher(i, 2, g) < .5 ? T(FER, .1) : hx('#ff5a4a')), N); }
    cerner(t, N);
  });
}
export function enceinte(l, h, g = 1) {
  return objet(l + 2, h + 2, t => {
    piece(t, [[1, 1], [l, 1], [l, h], [1, h]], FER, { r: 5, amb: .22, detail: (x, y) => (((x + y) & 3) === 0 ? -.07 : 0) - .16 });
    for (const [q, r] of [[.29, .3], [.72, .38]]) { const cy = h * q, R = Math.min(l * r, h * .23); poly(t, ellipse(l / 2, cy, R, R, 30), (x, y) => { const d = Math.hypot(x - l / 2, y - cy) / R; return T(FER, d > .88 ? .72 - (y - cy) / R * .3 : d > .8 ? .1 : d > .34 ? .2 + d * .2 - (x - l / 2 + y - cy) / R * .13 : .52 - (x - l / 2 + y - cy) / R * .5); }, N); }
    if (hacher(g, 1, 7) > .4) { const R = l * .3; poly(t, [[l * .3, h * .55], [l * .6, h * .62], [l * .7, h * .84], [l * .42, h * .78]], N); void R; }
    cerner(t, N);
  });
}
// UN ÉCRAN DE LED (sprite) : lit(u, v) → 0..1, dessiné en points ; cassures noires
export function ecranLed(l, h, g) {
  const cass = objet(l, h, t => { for (let k = 0; k < 6; k++) { let x = l * (.72 + hacher(k, 0, g) * .2), y = h * .16, a = k / 9 * TAU + hacher(k, 1, g); for (let i = 0; i < 11; i++) { const X = x + Math.cos(a) * l * .05, Y = y + Math.sin(a) * h * .08; trait(t, x, y, X, Y, N, i < 5 ? 3 : 1); x = X; y = Y; a += (hacher(i, k, g + 1) - .5) * 1.2; } } });
  return { l, h, dessiner(t, f, R) { rectF(t, 0, 0, l, h, (x, y, o, u, v) => (u < 5 || v < 5 || u >= l - 5 || v >= h - 5 ? T(FER, u < 1 || v < 1 ? .8 : .34) : N)); for (let y = 6; y < h - 7; y += 3) for (let x = 6; x < l - 7; x += 3) { if (cass.lire(x, y)) continue; const mort = hacher(Math.floor(x / 27), Math.floor(y / 21), g) < .05, k = mort ? 0 : f((x / l) * 2 - 1, (y / h) * 2 - 1); if (k > .02) t.rect(x, y, 2, 2, T(R, k)); else t.pt(x, y, T(R, .05)); } } };
}
// LE VISAGE EN RAGE de Mikratos en points de lumière : yeux obliques, peinture, dents, couettes
export function visage(u, v, s) {
  if (Math.floor(s * 9) % 17 === 0 && Math.floor(v * 6) % 3 === 0) u += .12;
  const q = Math.abs(u) * 1.8, P = (a, b, c, d) => q > a && q < b && v > c && v < d;
  // les yeux : deux lames obliques, la pupille ; les sourcils froncés
  const h = -.42 + (.72 - q) * .55, b = -.02 - (q - .4) ** 2 * .7;
  if (q > .1 && q < .74 && v > h && v < b) return Math.hypot((q - .38) * 1, (v + .16) * .9) < .075 ? .02 : 1;
  if (q > .02 && q < .86 && v > h - .24 && v < h - .08) return .6;
  if (P(0, .05, -.02, .2)) return .4;
  // la bouche qui hurle : dents du haut et du bas, le noir au milieu
  const l = .5 - (v - .55) ** 2 * 1.6; if (q < l && v > .3 && v < .86) { if (v < .44 || v > .72) return Math.floor((u + 2) * 16) % 3 ? .95 : .1; return .06; }
  if (q < l + .07 && v > .22 && v < .94) return .5;
  // les couettes raides comme des chaînes
  const c = q - 1.38 - Math.sin(v * 3 + s * 4) * .07 * (v + 1); if (Math.abs(c) < .19 && v > -.8) return Math.floor(v * 7 + 9 - s * 2) % 2 ? .72 : .42;
  if (q < 1.0 - v * v * .22 && v > -.93) return .15;
  return .03;
}
// L'ARÈNE : marbre en anneaux et en rayons, filets d'or, méandre du bord
export function arene(t, o = {}) {
  const { dehors, R = MAR, k0 = .5, bordOr = ORR } = o;
  rectF(t, 0, 236, W, H - 236, (x, y, old) => {
    const dx = (x - CX) / 400, dy = (y - CY) / 150, d = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
    if (d > 1.07) return dehors(x, y, d, old);
    if (d > 1.055) return N;
    if (d > .97) { const r = (d - .97) / .085, p = ((a / TAU + 1) * 58) % 1; const on = r < .14 || r > .86 || (p < .16) || (p < .74 && r > .7) || (p > .58 && p < .74 && r > .36) || (p > .32 && p < .74 && r > .36 && r < .5); return on ? T(bordOr, .56 - dy * .1 + (hacher(x >> 1, y >> 1, 3) - .5) * .12) : T(VEL, .16); }
    const L = [.13, .38, .68, .97], n = d < L[0] ? 0 : d < L[1] ? 1 : d < L[2] ? 2 : 3, S = [1, 10, 18, 26][n], q = ((a / TAU + 1 + n * .013) * S) % 1, c = Math.floor((a / TAU + 1 + n * .013) * S), w = Math.min(q, 1 - q) * TAU / S * d * 400, e = (L[n] - d) * 150;
    if (n && e < 1.6 || n === 0 && d > .11) return T(bordOr, .5 + (d > .11 && n === 0 ? .1 : 0));
    if (n === 0) return T(bordOr, .44 + (Math.cos(a * 8) > .3 ? .2 : 0) - d);
    let v = k0 + (hacher(c, n, 21) - .5) * .13 + (fbm(x * .018, y * .034, 4, 22) - .5) * .3;
    const ve = Math.abs(fbm(x * .014 + n, y * .03, 4, 23) - .5); if (ve < .012) v -= .15; else if (ve < .02) v += .06;
    if (w < 1.2) v -= .24; else if (w < 2.6) v += .08; if (e < 3.4) v -= .1;
    return T(R, v);
  });
}
// des fêlures en étoile autour d'un impact : rend la liste des pixels du fond (pour la braise)
export function felures(t, cx, cy, n, L, g, R = MAR) {
  const I = []; for (let k = 0; k < n; k++) { let x = cx, y = cy, a = k / n * TAU + hacher(k, 0, g) * .5, w = 5; const pas = 13; for (let d = 0; d < L * (.55 + hacher(k, 1, g) * .5); d += pas) { const X = x + Math.cos(a) * pas, Y = y + Math.sin(a) * pas * .42; for (let i = 0; i <= pas; i++) { const px = Math.round(x + (X - x) * i / pas), py = Math.round(y + (Y - y) * i / pas), e = Math.max(1, Math.round(w)); for (let z = 0; z < e; z++) { t.pt(px, py + z, N); if (py >= 0 && py < H) I.push([px, py + z, 1 - d / L, z, e]); } t.pt(px, py + e, T(R, .78)); }
      x = X; y = Y; a += (hacher(d, k, g + 2) - .5) * .8 * (d % 26 ? 1 : -1); w = Math.max(1, w - .2); if (hypot2(x, y) > 1) break; } } return I;
}
const hypot2 = (x, y) => Math.hypot((x - CX) / 385, (y - CY) / 144);
// une chaîne à gros maillons entre deux points
export function chaineG(t, x0, y0, x1, y1, creux, s, R, bord = N) {
  const L = Math.hypot(x1 - x0, y1 - y0) + Math.abs(creux), n = Math.max(2, Math.round(L / (s * 1.5))); let p = K.pointCable(x0, y0, x1, y1, creux, 0);
  for (let i = 1; i <= n; i++) { const q = K.pointCable(x0, y0, x1, y1, creux, i / n), a = Math.atan2(q[1] - p[1], q[0] - p[0]), mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2, w = i & 1 ? s * .62 : s * .24, lg = s * 1.02, tr = pts => pts.map(([u, v]) => [mx + u * Math.cos(a) - v * Math.sin(a), my + u * Math.sin(a) + v * Math.cos(a)]);
    const ext = tr(ellipse(0, 0, lg, w, 22)); if (i & 1) { const E = objet(Math.ceil(lg * 2 + 6), Math.ceil(lg * 2 + 6), g => { const c = lg + 3, de = ([u, v]) => [u - mx + c, v - my + c]; piece(g, ext.map(de), R, { r: s * .26, amb: .26, bord }); poly(g, tr(ellipse(0, 0, lg * .62, w * .42, 18)).map(de), 0xff010101, bord); }); for (let k = 0; k < E.px.length; k++) if (E.px[k] === 0xff010101) E.px[k] = 0; K.blit(t, E, mx - lg - 3, my - lg - 3); } else piece(t, ext, R, { r: s * .24, amb: .3, bord });
    p = q; }
}
// un projecteur rouge qui balaie : cône additif, à l'image
export function cone(t, x0, y0, a, L, ouv, coul, k) {
  const ca = Math.cos(a), sa = Math.sin(a); for (let y = Math.max(0, y0 | 0); y < Math.min(H, y0 + sa * L); y++) { const p = (y - y0) / (sa * L), xc = x0 + ca * L * p, r = 4 + ouv * p; for (let x = Math.max(0, xc - r | 0); x < Math.min(W, xc + r); x++) { const e = 1 - Math.abs(x - xc) / r, q = Math.ceil(e * 4) / 4 * (1 - p * .75) * k; const i = y * W + x; t.px[i] = plus(t.px[i], coul, q); } }
}
// cendres qui tombent
export function cendres(t, n, s, g, C, vent = 14) { for (let i = 0; i < n; i++) { const per = 6 + hacher(i, 0, g) * 7, p = (s / per + hacher(i, 1, g)) % 1, x = ((hacher(i, 2, g) * W + p * vent * per + Math.sin(p * 11 + i) * 9) % W + W) % W; t.rect(x, p * H, 1 + (i % 5 === 0), 1 + (i % 7 === 0), C[i % C.length]); } }
export { K };
