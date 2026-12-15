// ---------------------------------------------------------------------------
// AEROWORLD, la planète, en pixel art : une sphère calculée pixel par pixel
// (continents en bruit, nuages qui tournent plus vite, ombre en trois paliers,
// liseré d'atmosphère). Sert au hublot du vaisseau et à la carte du monde.
// ---------------------------------------------------------------------------
const TAU = Math.PI * 2;

// un bruit de valeur 3D, semé
function hash(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = (h ^ (h >>> 13)) * 1274126177 | 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}
const lisse = t => t * t * (3 - 2 * t);
function bruit(x, y, z) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  const xf = lisse(x - xi), yf = lisse(y - yi), zf = lisse(z - zi);
  const l = (a, b, t) => a + (b - a) * t;
  const c = (dx, dy, dz) => hash(xi + dx, yi + dy, zi + dz);
  return l(l(l(c(0, 0, 0), c(1, 0, 0), xf), l(c(0, 1, 0), c(1, 1, 0), xf), yf), l(l(c(0, 0, 1), c(1, 0, 1), xf), l(c(0, 1, 1), c(1, 1, 1), xf), yf), zf);
}
function fbm(x, y, z, o = 4) {
  let v = 0, a = .5, f = 1;
  for (let i = 0; i < o; i++) { v += a * bruit(x * f, y * f, z * f); f *= 2.03; a *= .5; }
  return v / (1 - Math.pow(.5, o));
}

// les teintes, de l'abysse à la neige, chacune en [clair, moyen, sombre]
const BIOMES = [
  [.40, ['#2a6ad0', '#1a4aa8', '#0e2a6a']],   // océan profond
  [.47, ['#3a9ae8', '#2a74c8', '#16468a']],   // océan
  [.50, ['#7ad8f0', '#4ab0d8', '#2a7aa8']],   // lagon
  [.53, ['#f4e0a0', '#d8bc78', '#9a8050']],   // plage
  [.62, ['#7ae06a', '#4ab84a', '#2a7a3a']],   // plaine
  [.70, ['#3aa04a', '#2a7a3a', '#185028']],   // forêt
  [.78, ['#a89070', '#7a6a50', '#4a3e30']],   // montagne
  [1.1, ['#ffffff', '#d8e4f0', '#9aaac8']],   // neige
];
const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const TEINTES = BIOMES.map(([s, c]) => [s, c.map(hex)]);
const NUAGE = [hex('#ffffff'), hex('#dfe8f4'), hex('#9aa8c4')];
const NUIT = hex('#0a0e24');
const ATMO = hex('#7af0ff');

const CACHE = new Map();
// r : rayon en pixels de l'image ; rot : rotation (radians) ; renvoie une toile 2r×2r
export function planete(r, rot, { nuages = true, villes = true } = {}) {
  const pas = Math.round(((rot % TAU) + TAU) % TAU / TAU * 240);
  const cle = r + '|' + pas + '|' + nuages;
  let c = CACHE.get(cle);
  if (c) return c;
  if (CACHE.size > 600) CACHE.clear();
  const a = pas / 240 * TAU;
  c = document.createElement('canvas'); c.width = c.height = r * 2 + 2;
  const g = c.getContext('2d'), im = g.createImageData(c.width, c.height), d = im.data;
  const ca = Math.cos(a), sa = Math.sin(a), cn = Math.cos(a * 1.6 + 1), sn = Math.sin(a * 1.6 + 1);
  const L = [-.55, -.45, .7], ln = Math.hypot(...L);
  for (let py = 0; py < c.height; py++) for (let px = 0; px < c.width; px++) {
    const nx = (px - r - .5) / r, ny = (py - r - .5) / r, q = nx * nx + ny * ny;
    const i = (py * c.width + px) * 4;
    if (q > 1.06) continue;
    if (q > 1) {   // le liseré d'atmosphère
      d[i] = ATMO[0]; d[i + 1] = ATMO[1]; d[i + 2] = ATMO[2]; d[i + 3] = 150; continue;
    }
    const nz = Math.sqrt(1 - q);
    // la lumière, en trois paliers (pixel art)
    const lum = (nx * L[0] + ny * L[1] + nz * L[2]) / ln;
    const palier = lum > .45 ? 0 : lum > .05 ? 1 : 2;
    // la surface tourne autour de l'axe vertical
    const x = nx * ca + nz * sa, z = -nx * sa + nz * ca, y = ny;
    const h = fbm(x * 1.7 + 10, y * 1.7, z * 1.7 + 4);
    let col = TEINTES[TEINTES.length - 1][1][palier];
    for (const [s, cs] of TEINTES) if (h < s) { col = cs[palier]; break; }
    // les calottes polaires
    if (Math.abs(y) > .86) col = NUAGE[palier];
    // les nuages, qui tournent plus vite
    if (nuages) {
      const xn = nx * cn + nz * sn, zn = -nx * sn + nz * cn;
      const n = fbm(xn * 2.4 + 30, y * 3.2, zn * 2.4, 3);
      if (n > .6) col = NUAGE[Math.min(2, palier + (n < .64 ? 1 : 0))];
    }
    // la face cachée : la nuit, et les lumières des villes
    if (palier === 2 && lum < -.25) {
      col = NUIT;
      if (villes && h > .53 && h < .7 && hash(Math.floor(x * 40), Math.floor(y * 40), Math.floor(z * 40)) > .82) col = [255, 210, 120];
    }
    d[i] = col[0]; d[i + 1] = col[1]; d[i + 2] = col[2]; d[i + 3] = 255;
  }
  g.putImageData(im, 0, 0);
  CACHE.set(cle, c);
  return c;
}

// Où se trouve un point de la surface (lat, lon en degrés) à l'écran : {x, y} dans [-1, 1], et s'il est visible
export function projeter(lat, lon, rot) {
  const la = lat * Math.PI / 180, lo = lon * Math.PI / 180 - rot;
  const x = Math.cos(la) * Math.sin(lo), y = -Math.sin(la), z = Math.cos(la) * Math.cos(lo);
  return { x, y, visible: z > .08, z };
}
