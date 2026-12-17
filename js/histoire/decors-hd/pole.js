// ---------------------------------------------------------------------------
// LE PÔLE — chapitre 5 « Jingle Bells ». Ce qui est commun aux quatre salles :
// la palette (nuit polaire, neige, bois verni, rouge et or de Noël, lumière
// chaude des fenêtres, aurore), et les outils (texte, halo, forme cernée,
// neige qui tombe, sol de neige tassée).
// Pas un décor en soi : index.js ne le charge que par les quatre salles.
// ---------------------------------------------------------------------------
import { Toile, Palette, fbm, hacher, lisse, glyphes3x5 } from '../../render/pixelart.js';

export const W = 960, H = 600;
export const PAL = new Palette({
  k: '#04050b',
  // Nuit polaire
  n0: '#060814', n1: '#0b1024', n2: '#121a38', n3: '#1c2850', n4: '#2a3a6a', n5: '#3e5488',
  // Neige (ombre bleue → blanc)
  i1: '#26344e', i2: '#3a4e70', i3: '#5a7298', i4: '#8098bc', i5: '#a8bcda', i6: '#d0dcee', i7: '#eef4fb', w: '#ffffff',
  // Glace
  g1: '#0c3a5a', g2: '#1a6a96', g3: '#48a8d8', g4: '#a6e2fa',
  // Bois
  b0: '#1a0e08', b1: '#2e1a0e', b2: '#4a2c16', b3: '#6e4422', b4: '#9a6634', b5: '#c89050',
  // Rouge de Noël
  r0: '#2a0608', r1: '#5a0c12', r2: '#9a1820', r3: '#d42a2e', r4: '#ff6a5a', r5: '#ffb4a4',
  // Or
  o1: '#3e2808', o2: '#7a5214', o3: '#c08a24', o4: '#f0c040', o5: '#fff0a0',
  // Vert sapin
  v0: '#061a10', v1: '#0c2e1a', v2: '#165028', v3: '#22783a', v4: '#46a85a',
  // Lumière chaude des fenêtres
  l1: '#6a3a10', l2: '#c87a20', l3: '#ffb84a', l4: '#ffe6a0',
  // Aurore
  a1: '#0a4a3a', a2: '#18a070', a3: '#5af0a8', a4: '#7a3ad0', a5: '#c890ff',
  // Acier, brique
  m1: '#1a1c24', m2: '#30343e', m3: '#4c525e', m4: '#757c88', m5: '#aab0ba',
  q1: '#2a0e0c', q2: '#4e1c16', q3: '#7a2e22', q4: '#a64632',
});
export const C = PAL.c;
export const NUIT = PAL.sous(['n0', 'n1', 'n2', 'n3', 'n4', 'n5', 'a1']);
export const NEIGE = PAL.sous(['i1', 'i2', 'i3', 'i4', 'i5', 'i6', 'i7', 'w']);
export const BOIS = PAL.sous(['k', 'b0', 'b1', 'b2', 'b3', 'b4', 'b5']);
export const ROUGE = PAL.sous(['k', 'r0', 'r1', 'r2', 'r3', 'r4', 'r5']);
export const OR = PAL.sous(['k', 'o1', 'o2', 'o3', 'o4', 'o5']);
export const SAPIN = PAL.sous(['k', 'v0', 'v1', 'v2', 'v3', 'v4']);
export const ACIER = PAL.sous(['k', 'm1', 'm2', 'm3', 'm4', 'm5']);
export const BRIQUE = PAL.sous(['k', 'q1', 'q2', 'q3', 'q4', 'b2']);
export const GLACE = PAL.sous(['n2', 'g1', 'g2', 'g3', 'g4', 'i7']);

export function texte(t, s, x, y, c, ech = 1, ombre = 0) {
  if (ombre) glyphes3x5(s, (gx, gy) => t.rect(x + gx * ech + 1, y + gy * ech + 1, ech, ech, ombre));
  return glyphes3x5(s, (gx, gy) => t.rect(x + gx * ech, y + gy * ech, ech, ech, c)) * ech;
}
export const largeurTexte = (s, ech = 1) => glyphes3x5(s, () => {}) * ech;
export function halo(t, cx, cy, r, cible, k, ey = 1) {
  for (let y = Math.max(0, Math.floor(cy - r / ey)); y < Math.min(H, cy + r / ey); y++) for (let x = Math.max(0, Math.floor(cx - r)); x <= Math.min(t.l - 1, cx + r); x++) {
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
// Ciel de nuit polaire étoilé (y0 → y1), un peu plus clair vers l'horizon
export function cielNuit(t, y1, graine = 1, x0 = 0, x1 = t.l) {
  for (let y = 0; y < y1; y++) for (let x = x0; x < x1; x++) {
    const v = 30 + (y / y1) * 60 + (fbm(x * .004, y * .008, 3, graine) - .5) * 26;
    t.px[y * t.l + x] = NUIT.tramer(v * .55, v * .7, v * 1.3, x, y, 1.6);
  }
  for (let i = 0; i < 380; i++) {
    const x = Math.floor(x0 + hacher(i, 0, graine + 50) * (x1 - x0)), y = Math.floor(hacher(i, 1, graine + 50) * y1 * .85);
    const h = hacher(i, 2, graine + 50);
    t.pt(x, y, h < .12 ? C.w : h < .5 ? C.i6 : C.i4);
    if (h < .04) { t.pt(x - 1, y, C.i4); t.pt(x + 1, y, C.i4); t.pt(x, y - 1, C.i4); t.pt(x, y + 1, C.i4); }
  }
}
// Le sol de neige tassée, en perspective (y0 → bas), traces de pas et sillons
export function solNeige(t, y0, graine = 3, lumiere = () => 0, x0 = 0, x1 = t.l) {
  for (let y = y0; y < H; y++) for (let x = x0; x < x1; x++) {
    const p = (y - y0) / (H - y0);
    let v = 170 + p * 40 + (fbm(x * .012 / (.4 + p), y * .03, 3, graine) - .5) * 40;
    const sil = Math.sin((x - 480) * .02 / (.3 + p) + fbm(x * .01, y * .01, 2, graine + 1) * 4);
    if (sil > .985) v -= 14;
    v += lumiere(x, y) * 60;
    t.px[y * t.l + x] = NEIGE.tramer(v * .82, v * .9, v * 1.04, x, y, 1.8);
  }
  // traces de pas
  for (let i = 0; i < 70; i++) {
    const x = x0 + Math.floor(hacher(i, 0, graine + 9) * (x1 - x0)), y = y0 + 20 + Math.floor(hacher(i, 1, graine + 9) * (H - y0 - 30));
    t.rect(x, y, 4, 2, C.i4); t.hl(x, x + 3, y + 2, C.i6); t.rect(x + 7, y + 6, 4, 2, C.i4); t.hl(x + 7, x + 10, y + 8, C.i6);
  }
  // le bord de la neige, gonflé
  for (let x = x0; x < x1; x++) { t.pt(x, y0, C.w); t.pt(x, y0 + 1, C.i7); }
}
// Des flocons qui tombent (n, vent vers la gauche)
export function preparerFlocons(n, graine) {
  const L = [];
  for (let i = 0; i < n; i++) { const p = hacher(i, 0, graine); L.push({ x: hacher(i, 1, graine), y: hacher(i, 2, graine), v: 40 + p * 90, p, ph: hacher(i, 3, graine) * 6.3 }); }
  return L;
}
export function neigeQuiTombe(t, temps, L, vent = 30) {
  for (const F of L) {
    const y = ((F.y * H + temps * F.v) % H + H) % H;
    const x = ((F.x * (t.l + 100) - temps * vent * F.p + Math.sin(temps * 1.4 + F.ph) * 8) % (t.l + 100) + t.l + 100) % (t.l + 100) - 50;
    const xi = Math.round(x), yi = Math.round(y);
    if (F.p > .8) { t.rect(xi, yi, 2, 2, C.w); } else t.pt(xi, yi, F.p > .4 ? C.i7 : C.i5);
  }
}
// La vignette : la nuit gagne les bords
export function vignette(t, cible = C.n0, force = .5) {
  for (let y = 0; y < H; y++) for (let x = 0; x < t.l; x++) {
    const k = lisse(.6, 1.2, Math.hypot((x - t.l / 2) / (t.l * .54), (y - 300) / 330)) * force;
    if (k > .05) t.teinte(x, y, PAL, cible, k);
  }
}
export { Toile, fbm, hacher, lisse };

// ---- Les outils de « remplissage » : ce qui donne de la profondeur ------
// Une ombre de contact au sol, sous un objet posé
export function ombreSol(t, cx, cy, rx, ry, k = .5, cible = C.n0) {
  for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
    const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2;
    if (d < 1) t.teinte(x, y, PAL, cible, k * (1 - d * .6));
  }
}
// Une branche de sapin enneigée qui entre dans le cadre (premier plan).
// sens : 1 = vient de la gauche, -1 = de la droite ; ang : penche vers le bas
export function brancheSapin(t, x0, y0, long, sens = 1, ang = .25, graine = 1) {
  for (let k = 0; k < long; k++) {
    const x = Math.round(x0 + sens * k), y = Math.round(y0 + k * ang + Math.sin(k * .05) * 3);
    t.rect(x, y - 1, 1, 3, C.b1);
    // les aiguilles, en peigne, plus courtes vers le bout
    const L = Math.round(30 * (1 - k / long) + 6);
    for (let j = 1; j < L; j++) {
      if ((k + j) % 2 && j > 3) continue;
      const c = j < 4 ? C.v1 : (hacher(k, j, graine) > .72 ? C.v4 : hacher(k, j, graine + 1) > .4 ? C.v3 : C.v2);
      t.pt(x + sens * Math.round(j * .45), y - Math.round(j * .8), c);
      t.pt(x + sens * Math.round(j * .45), y + Math.round(j * .9), j > L - 6 ? C.v0 : C.v1);
    }
    // la neige posée dessus
    const n = Math.round(5 * (1 - k / long) + 1 + Math.sin(k * .3) * 2);
    for (let j = 0; j < n; j++) t.pt(x, y - L + 2 - j, j === n - 1 ? C.i6 : C.w);
  }
}
// Une congère au premier plan, en bas de l'écran (x0 → x1, sommet h)
export function congereAvant(t, x0, x1, h, graine = 2) {
  for (let x = Math.max(0, x0); x < Math.min(t.l, x1); x++) {
    const q = (x - x0) / (x1 - x0);
    const top = Math.round(H - h * Math.sin(q * Math.PI) ** .6 - (fbm(x * .03, graine, 2, graine) - .5) * 14);
    for (let y = top; y < H; y++) {
      const v = (y === top ? 250 : 200 - (y - top) * .8) + (fbm(x * .05, y * .05, 2, graine + 1) - .5) * 30;
      t.pt(x, y, NEIGE.tramer(v * .84, v * .9, v * 1.02, x, y, 2));
    }
  }
}
// Une fumée qui monte (cheminée, brasero), n bouffées
export function fumee(t, temps, x, y, haut = 90, n = 8, cible = C.i5, force = .35) {
  for (let i = 0; i < n; i++) {
    const q = (temps * .3 + i / n) % 1;
    const cx = x + Math.sin(temps * 1.2 + i * 1.7) * 4 + q * 26, cy = y - q * haut, r = 3 + q * 13, k = force * (q < .15 ? q / .15 : 1 - q);
    for (let yy = Math.floor(cy - r); yy <= cy + r; yy++) for (let xx = Math.floor(cx - r); xx <= cx + r; xx++) {
      const d = ((xx - cx) ** 2 + (yy - cy) ** 2) / (r * r);
      if (d < 1 && ((xx + yy) & 1)) t.teinte(xx, yy, PAL, cible, k * (1 - d));
    }
  }
}
// Deux yeux qui clignent dans le noir (un lutin caché qui épie)
export function yeuxCaches(t, temps, x, y, ph = 0, c = C.l4) {
  const cligne = ((temps + ph) % 3.7) < .12;
  if (cligne) { t.hl(x, x + 1, y + 1, C.k); t.hl(x + 5, x + 6, y + 1, C.k); return; }
  t.rect(x, y, 2, 2, c); t.rect(x + 5, y, 2, 2, c);
}

// ---- Ce qui bouge, partagé par les salles --------------------------------
// Des étoiles qui scintillent (n étoiles tirées dans le ciel, y < yMax)
export function preparerEtoiles(n, yMax, graine, x0 = 0, x1 = W) {
  const L = [];
  for (let i = 0; i < n; i++) L.push({ x: Math.floor(x0 + hacher(i, 0, graine) * (x1 - x0)), y: Math.floor(4 + hacher(i, 1, graine) * yMax), ph: hacher(i, 2, graine) * 9, f: 1.5 + hacher(i, 3, graine) * 3 });
  return L;
}
export function scintiller(t, temps, L) {
  for (const E of L) {
    const s = Math.sin(temps * E.f + E.ph);
    if (s < .55) continue;
    t.pt(E.x, E.y, C.w);
    if (s > .85) { t.pt(E.x - 1, E.y, C.i6); t.pt(E.x + 1, E.y, C.i6); t.pt(E.x, E.y - 1, C.i6); t.pt(E.x, E.y + 1, C.i6); if (s > .97) { t.pt(E.x - 2, E.y, C.i4); t.pt(E.x + 2, E.y, C.i4); } }
  }
}
// Une étoile filante toutes les `per` secondes, dans la bande y0-y1
export function etoileFilante(t, temps, per = 5, y0 = 10, y1 = 120, graine = 7) {
  const n = Math.floor(temps / per), u = (temps - n * per) / .7;
  if (u > 1) return;
  const x = 120 + hacher(n, 0, graine) * (t.l - 240), y = y0 + hacher(n, 1, graine) * (y1 - y0);
  const hx = x - u * 160, hy = y + u * 60;
  for (let k = 0; k < 26; k++) t.teinte(Math.round(hx + k * 2.6), Math.round(hy - k), PAL, C.w, (1 - k / 26) * (1 - u * .6));
  t.pt(Math.round(hx), Math.round(hy), C.w);
}
// La neige en trois couches : loin (fine, lente), milieu, près (gros flocons rapides, traînés)
export function preparerNeigeCouches(n, graine) {
  return [preparerFlocons(n, graine), preparerFlocons(n >> 1, graine + 1), preparerFlocons(n >> 3, graine + 2)];
}
export function neigeCouches(t, temps, C3, vent = 20) {
  const [loin, mil, pres] = C3;
  for (const F of loin) {
    const y = ((F.y * H + temps * F.v * .35) % H + H) % H, x = ((F.x * t.l - temps * vent * .5 + Math.sin(temps + F.ph) * 4) % t.l + t.l) % t.l;
    t.teinte(x, y, PAL, C.i6, .5);
  }
  neigeQuiTombe(t, temps, mil, vent);
  for (const F of pres) {
    const y = ((F.y * H + temps * F.v * 2.2) % H + H) % H, x = ((F.x * (t.l + 100) - temps * vent * 2.5 + Math.sin(temps * 1.1 + F.ph) * 14) % (t.l + 100) + t.l + 100) % (t.l + 100) - 50;
    const xi = Math.round(x), yi = Math.round(y);
    t.rect(xi, yi, 3, 3, C.w); t.pt(xi - 1, yi + 1, C.i7); t.pt(xi + 3, yi + 1, C.i7); t.pt(xi + 1, yi - 1, C.i7); t.pt(xi + 1, yi + 3, C.i7);
    t.teinte(xi + 1, yi - 3, PAL, C.w, .5); t.teinte(xi + 1, yi - 5, PAL, C.w, .25);
  }
}
// Une flamme qui danse (base cx, by ; hauteur h ; largeur demi-l)
export function flamme(t, temps, cx, by, h, l, ph = 0) {
  for (let i = -l; i <= l; i++) {
    const hm = h * (1 - Math.abs(i) / (l + 1)) * (.65 + .35 * Math.sin(temps * 11 + i * 1.7 + ph)) + 2 * Math.sin(temps * 23 + i * 3 + ph);
    for (let j = 0; j < hm; j++) {
      const f = j / hm, x = cx + i + Math.round(Math.sin(temps * 9 + j * .5 + ph) * (j / 8));
      t.pt(x, by - j, f < .3 ? C.l4 : f < .6 ? C.l3 : f < .85 ? C.l2 : C.r3);
    }
  }
}
// Un lutin (silhouette 9×16) : bonnet pointu, visage, corps. dx : décalage du bout du bonnet
export function lutin(t, x, y, corps = C.v2, bonnet = C.r3, dx = 0, face = 1) {
  for (let k = 0; k < 6; k++) t.hl(x + 4 - (k >> 1) + Math.round(dx * (1 - k / 6)), x + 4 + (k >> 1) + Math.round(dx * (1 - k / 6)), y + k, bonnet);
  t.pt(x + 4 + dx, y - 1, C.w);
  t.hl(x + 1, x + 7, y + 6, C.w);
  t.rect(x + 2, y + 7, 5, 4, face ? C.r5 : C.b0); if (face) { t.pt(x + 3, y + 8, C.k); t.pt(x + 5, y + 8, C.k); t.pt(x + 6, y + 9, C.r4); }
  t.rect(x + 1, y + 11, 7, 4, corps); t.hl(x + 1, x + 7, y + 13, C.k); t.pt(x + 4, y + 13, C.o4);
  t.rect(x + 2, y + 15, 2, 1, C.b1); t.rect(x + 5, y + 15, 2, 1, C.b1);
}
