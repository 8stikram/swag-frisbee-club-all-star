// ---------------------------------------------------------------------------
// CE QUI REND UN DÉCOR VIVANT SANS LE RALENTIR — outils communs aux salles des
// chapitres 6, 7 et 8 (pas un décor en soi : index.js ne le charge que par
// les salles).
//
// - calque() : une lumière (néon, lampe, lueur d'écran…) peinte UNE fois, à
//   pleine qualité (halo, reflets au sol, couleur sur les murs), dans une
//   copie du fond. On ne garde que les pixels qui changent. À l'image, on
//   l'allume à k (0..1) par la trame de Bayer : un néon qui grésille, une
//   lampe qui respire, un éclair, pour le prix d'une recopie.
//   poserColonnes() / poserLignes() : k change le long de x (ou de y), pour
//   une vague de lumière qui balaie.
// - champ() : un bruit fbm précalculé, raccordé sur ses bords (256×256) ; la
//   fumée et la brume le font glisser au lieu de recalculer du bruit.
// ---------------------------------------------------------------------------
import { Toile, bayer, fbm, lisse } from '../../render/pixelart.js';

export function calque(base, peindre) {
  const l = base.l, t2 = new Toile(l, base.h);
  t2.copier(base); peindre(t2);
  const A = base.px, B = t2.px;
  let n = 0;
  for (let i = 0; i < A.length; i++) if (A[i] !== B[i]) n++;
  const idx = new Uint32Array(n), val = new Uint32Array(n), seuil = new Float32Array(n), xs = new Uint16Array(n), ys = new Uint16Array(n);
  for (let i = 0, j = 0; i < A.length; i++) if (A[i] !== B[i]) {
    const x = i % l, y = (i / l) | 0;
    idx[j] = i; val[j] = B[i]; seuil[j] = bayer(x, y); xs[j] = x; ys[j] = y; j++;
  }
  return {
    n,
    // allume le calque à k : les pixels dont le seuil de Bayer est sous k
    poser(t, k = 1) {
      if (k <= 0) return;
      const px = t.px;
      if (k >= 1) { for (let j = 0; j < n; j++) px[idx[j]] = val[j]; return; }
      for (let j = 0; j < n; j++) if (seuil[j] < k) px[idx[j]] = val[j];
    },
    // k par colonne (lut[x]) ou par ligne (lut[y])
    poserColonnes(t, lut) { const px = t.px; for (let j = 0; j < n; j++) if (seuil[j] < lut[xs[j]]) px[idx[j]] = val[j]; },
    poserLignes(t, lut) { const px = t.px; for (let j = 0; j < n; j++) if (seuil[j] < lut[ys[j]]) px[idx[j]] = val[j]; },
  };
}

// Un champ de bruit raccordé (256×256, valeurs 0..1) : lire(x, y) = F[((y & 255) << 8) | (x & 255)]
export function champ(echelle, graine, octaves = 3) {
  const L = 256, F = new Float32Array(L * L);
  let mn = 1, mx = 0;
  for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) {
    const f = (a, b) => fbm(a * echelle, b * echelle, octaves, graine);
    const u = x / L, v = y / L;
    const val = f(x, y) * (1 - u) * (1 - v) + f(x - L, y) * u * (1 - v) + f(x, y - L) * (1 - u) * v + f(x - L, y - L) * u * v;
    F[y * L + x] = val; if (val < mn) mn = val; if (val > mx) mx = val;
  }
  // on rend sa pleine amplitude au mélange (qui l'a aplati au milieu)
  for (let i = 0; i < F.length; i++) F[i] = lisse(mn, mx, F[i]);
  return F;
}

// Fumée ou brume : le champ glisse (ox, oy) ; un pixel sur deux en damier,
// teinté vers `cible` au-dessus du seuil. zone = [x0, y0, x1, y1].
// `masque(x, y)` (facultatif) module la densité selon l'endroit.
export function fumee(t, pal, F, zone, ox, oy, seuil, force, cible, etire = 1, masque = null) {
  const [x0, y0, x1, y1] = zone, ix = Math.floor(ox), iy = Math.floor(oy);
  for (let y = y0; y < y1; y += 2) {
    const ligne = (((Math.floor(y / etire) + iy) & 255) << 8);
    for (let x = x0 + ((y >> 1) & 1); x < x1; x += 2) {
      let f = F[ligne | ((x + ix) & 255)];
      if (masque) f *= masque(x, y);
      if (f > seuil) t.teinte(x, y, pal, cible, (f - seuil) * force);
    }
  }
}
