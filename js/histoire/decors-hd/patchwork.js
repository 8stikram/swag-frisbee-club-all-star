// ---------------------------------------------------------------------------
// LE PATCHWORK (ch. 10) : neuf de nos mondes recousus côte à côte, en guerre,
// et le palais de Kael au bout. 9 600 pixels de large.
//
// Chaque tuile de 960 est un morceau du décor d'un chapitre passé (rendu par
// son propre module, à cadence réduite), assombri, puis couvert des traces de
// la guerre (peintes une fois). Entre deux mondes : une couture déchirée qui
// laisse voir le vide violet, tenue par des agrafes.
// index.js appelle dessiner(g, t, source) : source(id, pas) rend le canvas d'un
// décor (null s'il charge encore). Seules les tuiles visibles sont peintes.
// ---------------------------------------------------------------------------
const L = 960, H = 600;
export const LARGEUR = 9600;
export const BORNES = [50, 310, 9550, 588];
export const OBSTACLES = [];
// [décor, début du morceau dans sa largeur, teinte de guerre]
export const TUILES = [
  ['centreville', 1240, '#8a6a9a'], ['coron', 420, '#8a6a7a'], ['foire', 380, '#a87a8a'], ['zaun', 420, '#7a9a8a'], ['village', 0, '#8a8ab8'],
  ['slalom', 0, '#9a7ab0'], ['salle_jeux', 0, '#a07a78'], ['ville_toon', 0, '#8a7a98'], ['quai', 0, '#a08aa8'], ['umbra_palais', 0, null],
];
const alea = s => () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
const toile = (l, h) => Object.assign(document.createElement('canvas'), { width: l, height: h });
const R = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x | 0, y | 0, Math.max(1, w | 0), Math.max(1, h | 0)); };
const ovale = (g, x, y, rx, ry, c) => { g.fillStyle = c; for (let j = -ry; j <= ry; j++) { const l = Math.round(rx * Math.sqrt(Math.max(0, 1 - (j / ry) ** 2))); if (l) g.fillRect((x - l) | 0, (y + j) | 0, l * 2, 1); } };

// ---- Les traces de la guerre (tout est posé AU SOL ou au fond : rien ne bloque) --------------------
function cratere(g, r, x, y, s) {
  const rx = 46 * s, ry = 15 * s;
  ovale(g, x, y, rx + 9, ry + 5, 'rgba(20,12,18,.45)');
  ovale(g, x, y - 2, rx + 3, ry + 2, '#6a5650'); ovale(g, x, y, rx, ry, '#2c2024'); ovale(g, x + 3, y + 3, rx * .78, ry * .7, '#1a1218'); ovale(g, x + 5, y + 5, rx * .45, ry * .4, '#0e0a10');
  for (let i = 0; i < 26; i++) { const a = r() * 6.28, d = 1 + r() * .5, l = 2 + r() * 5 | 0, px = x + Math.cos(a) * rx * d, py = y + Math.sin(a) * ry * d; R(g, px, py, l, l * .7, '#241a1e'); R(g, px, py, l - 1, 1, '#8a746a'); }
}
function sacs(g, r, x, y, n) {
  for (let k = 0; k < 3; k++) for (let i = 0; i < n - k; i++) {
    const X = x + i * 25 + k * 12 + (r() * 3 | 0), Yy = y - k * 12;
    ovale(g, X + 12, Yy + 1, 14, 8, '#17110f'); ovale(g, X + 12, Yy, 12, 7, '#6e5c42'); ovale(g, X + 11, Yy - 2, 10, 4, '#94805c'); ovale(g, X + 9, Yy - 4, 5, 1, '#b8a47c');
    R(g, X + 12, Yy - 5, 1, 9, '#4e4030'); R(g, X + 2, Yy + 3, 18, 2, '#4a3c2c');
  }
}
function barbele(g, r, x, y, l) {
  for (let i = 0; i <= l; i += 62) { for (const s of [-1, 1]) for (let k = 0; k < 24; k++) R(g, x + i + s * (12 - k), y - k, 3, 1, k % 6 ? '#4a3a34' : '#6e5a4e'); }
  for (const h of [5, 13, 20]) for (let i = -6; i < l + 6; i++) { const yy = y - h + Math.sin(i * .1 + h) * 3; R(g, x + i, yy, 1, 1, '#16141c'); R(g, x + i, yy - 1, 1, 1, '#8a8aa0'); if (i % 13 === (h | 0) % 13) { R(g, x + i - 2, yy - 3, 1, 5, '#b8b8cc'); R(g, x + i + 1, yy - 2, 1, 4, '#6a6a80'); } }
}
function tranchee(g, r, x, y, l) {
  for (let i = 0; i < l; i++) { const o = Math.sin(i * .05) * 4 + Math.sin(i * .17) * 2, p = Math.min(1, i / 16, (l - i) / 16) * 20; if (p < 2) continue; R(g, x + i, y + o - 4, 1, 4, i % 7 < 3 ? '#8a7060' : '#6e584c'); R(g, x + i, y + o, 1, p, '#1c1418'); R(g, x + i, y + o + 1, 1, 4, '#0e0a0e'); R(g, x + i, y + o + p * .55, 1, p * .4, '#3c2c2a'); R(g, x + i, y + o + p, 1, 2, '#7e685a'); if (i % 22 < 3) R(g, x + i, y + o + 2, 1, p - 2, i % 22 ? '#5a4234' : '#7a5c46'); }
}
function gravats(g, r, x, y, c) {
  for (let i = 0; i < 22; i++) { const l = 5 + r() * 16 | 0, h = l * .6 | 0, X = x + (r() - .5) * 110, Yy = y - Math.abs(r() - .5) * 26 - h; R(g, X - 1, Yy - 1, l + 2, h + 2, '#120c12'); R(g, X, Yy, l, h, c[1]); R(g, X, Yy, l, 2, c[0]); R(g, X + l * .6, Yy + 2, l * .4, h - 2, c[2]); }
  R(g, x - 20, y - 46, 3, 40, '#2a2028'); R(g, x - 18, y - 46, 1, 40, '#8a6a5a'); R(g, x + 24, y - 38, 3, 32, '#2a2028');
}
function affiche(g, x, y) { R(g, x - 1, y - 1, 30, 42, '#100a14'); R(g, x, y, 28, 40, '#3a1a5a'); R(g, x, y, 28, 2, '#7a4aa8'); for (let i = 0; i < 9; i++) R(g, x + 14 - i, y + 10 + i * .7, i * 2, 1, '#b07aff'); R(g, x + 13, y + 16, 2, 10, '#b07aff'); R(g, x + 5, y + 30, 18, 2, '#d8c8f0'); R(g, x + 8, y + 34, 12, 2, '#a88ac8'); }
const GUERRE = new Map();
function guerre(n) {
  let c = GUERRE.get(n); if (c) return c;
  c = toile(L, H); const g = c.getContext('2d'), r = alea(7919 * (n + 3)), pierre = [['#a090a0', '#6e6070', '#443848'], ['#b86a50', '#8a4634', '#5a2a24'], ['#d0a0b0', '#9a6a80', '#62405a'], ['#8aa090', '#5a7064', '#38483e'], ['#d8e4f0', '#98a8c0', '#5a6884'], ['#9a80b8', '#64508a', '#3a2e58'], ['#c8a070', '#8a6440', '#583c28'], ['#c8c8c8', '#888888', '#505050'], ['#9a80a0', '#5e4a68', '#382a42']][n % 9];
  // au fond : barricades et affiches ; au milieu : cratères et tranchée ; devant : barbelés
  sacs(g, r, 120 + r() * 60, 303, 5); sacs(g, r, 690 + r() * 60, 303, 5); gravats(g, r, 330 + r() * 40, 306, pierre); gravats(g, r, 630 + r() * 30, 304, pierre);
  affiche(g, 270 + r() * 30, 232); affiche(g, 640 + r() * 40, 226);
  for (const [x, y, s] of [[180, 430, 1.1], [790, 400, .9], [700, 545, 1.2], [270, 560, .8]]) cratere(g, r, x + r() * 40, y + r() * 14, s);
  tranchee(g, r, 60, 498 + r() * 14, 190); tranchee(g, r, 720, 470 + r() * 10, 190);
  barbele(g, r, 90, 597, 250); barbele(g, r, 620, 597, 250);
  for (let i = 0; i < 40; i++) { const x = r() * L, y = 325 + r() * 260; R(g, x, y, 3, 1, '#caa040'); R(g, x + 3, y, 1, 1, '#6a4a18'); }     // des douilles
  GUERRE.set(n, c); return c;
}
// la couture : le vide violet dans une déchirure, des étoiles, des agrafes d'acier
const COUT = [];
function couture(n, img) {
  const cle = n * 8 + img; if (COUT[cle]) return COUT[cle];
  const c = toile(96, H), g = c.getContext('2d'), r = alea(991 * (n + 1)), f = [r() * 6, r() * 6, r() * 6];
  for (let y = 0; y < H; y++) {
    const m = 48 + Math.sin(y * .021 + f[0]) * 13 + Math.sin(y * .073 + f[1]) * 6 + Math.sin(y * .31 + f[2]) * 2, e = 9 + 8 * Math.abs(Math.sin(y * .017 + f[1])) + Math.sin(y * .5) * 1.5;
    R(g, m - e - 5, y, 3, 1, 'rgba(10,4,16,.55)'); R(g, m + e + 2, y, 4, 1, 'rgba(10,4,16,.55)');
    R(g, m - e - 2, y, 2, 1, '#d68bff'); R(g, m + e, y, 2, 1, '#8a3ad0'); R(g, m - e, y, e * 2, 1, '#0c0618');
    for (let k = 0; k < 4; k++) { const u = Math.sin(y * .04 + k * 2.1 + img * .785) * .5 + .5, w = e * (.9 - k * .2); if (u > .35) R(g, m - w * u, y, w * u * 1.5, 1, ['#1c0c34', '#2e1454', '#4a1f7a', '#6a30a8'][k]); }
  }
  for (let i = 0; i < 26; i++) { const y = r() * H, b = (i + img) % 8; if (b < 5) R(g, 42 + r() * 12, y, b < 2 ? 2 : 1, b < 2 ? 2 : 1, b < 2 ? '#ffffff' : '#c8a0ff'); else r(); }
  for (let y = 24; y < H; y += 74) { const m = 48 + Math.sin(y * .021 + f[0]) * 13; for (let k = -24; k < 24; k++) { const yy = y + k * .18 + 3; R(g, m + k, yy - 1, 1, 7, '#0e0c14'); R(g, m + k, yy, 1, 2, '#c8c4d8'); R(g, m + k, yy + 2, 1, 2, '#7a7690'); R(g, m + k, yy + 4, 1, 1, '#45415a'); } for (const s of [-24, 23]) R(g, m + s - 1, y + s * .18, 3, 12, '#0e0c14'), R(g, m + s, y + s * .18 + 1, 1, 9, '#a8a4bc'); }
  return COUT[cle] = c;
}
const CACHE = [];
let repeint = false;
// Certains mondes sont de nuit : sous la teinte de guerre, leur sol devenait noir et on ne
// voyait plus les persos. On mesure la clarté du sol une fois, et on la remonte s'il le faut.
const VISEE = 62;
function eclaircir(g, c) {
  if (c.gain === undefined) {
    const p = toile(32, 10), q = p.getContext('2d'); q.drawImage(g.canvas, 0, 300, L, H - 300, 0, 0, 32, 10);
    const d = q.getImageData(0, 0, 32, 10).data; let v = 0; for (let i = 0; i < d.length; i += 4) v += d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11;
    c.gain = Math.max(1, Math.min(2.7, VISEE / Math.max(1, v / 320)));
  }
  if (c.gain < 1.05) return;
  const k = Math.round((1 - 1 / c.gain) * 255), e = Math.round((c.gain - 1) * 13);
  g.globalCompositeOperation = 'color-dodge'; g.fillStyle = `rgb(${k},${k},${k})`; g.fillRect(0, 0, L, H);
  g.globalCompositeOperation = 'screen'; g.fillStyle = `rgb(${e},${e * .8 | 0},${e * 1.3 | 0})`; g.fillRect(0, 0, L, H);
}
// une tuile finie : morceau du décor + teinte + guerre, refaite dix fois par seconde
function tuile(n, t, source) {
  const [id, x0, teinte] = TUILES[n], large = x0 > 0, pas = large ? 9e4 : .2;
  let c = CACHE[n]; if (!c) { c = CACHE[n] = { c: toile(L, H), t: -9, ok: false }; }
  // un décor entier coûte cher à repeindre : les très larges une seule fois (la guerre
  // bouge par-dessus), les autres cinq fois par seconde, et jamais deux dans la même image
  if (c.ok && t >= c.t && (t - c.t < pas || repeint)) return c.c;
  const s = source(id, pas);
  if (!s) return c.ok ? c.c : null;
  repeint = true;
  const g = c.c.getContext('2d'); g.globalCompositeOperation = 'source-over'; g.drawImage(s, x0, 0, L, H, 0, 0, L, H);
  if (teinte) { g.globalCompositeOperation = 'multiply'; g.fillStyle = teinte; g.fillRect(0, 0, L, H); eclaircir(g, c); g.globalCompositeOperation = 'source-over'; g.drawImage(guerre(n), 0, 0); }
  c.t = t; c.ok = true; return c.c;
}
// la fumée et les braises de guerre, derrière les combattants
function fumees(g, x0, n, t) {
  for (let f = 0; f < 3; f++) { const X = x0 + [210, 520, 800][f] + (n * 37) % 60, Yy = 236 + f * 14; for (let i = 0; i < 7; i++) { const p = (t * .16 + i / 7 + f * .3) % 1; g.globalAlpha = .34 * Math.sin(p * Math.PI); ovale(g, X + Math.sin(p * 5 + i) * 14 + p * 46, Yy - p * 190, 10 + p * 34, 8 + p * 22, i % 2 ? '#2a2230' : '#3c3242'); } g.globalAlpha = .9; for (let i = 0; i < 5; i++) { const h = 9 + 9 * Math.abs(Math.sin(t * 8 + i * 1.7 + f)); R(g, X - 14 + i * 6, Yy + 8 - h, 5, h, i % 2 ? '#ff8a1a' : '#e8501a'); R(g, X - 13 + i * 6, Yy + 8 - h * .5, 3, h * .5, '#ffd83a'); } }
  for (let i = 0; i < 12; i++) { const p = (t * (.1 + (i % 4) * .03) + i * .083) % 1; g.globalAlpha = (1 - p) * .9; R(g, x0 + (i * 83 + n * 31) % 960 + Math.sin(t + i) * 12, 560 - p * 520, 2, 2, i % 3 ? '#ff9a3a' : '#d68bff'); }
  g.globalAlpha = 1;
}
export function dessiner(g, t, source) {
  repeint = false;
  const m = g.getTransform(), a = m.a || 1, x0 = -m.e / a, x1 = x0 + g.canvas.width / a;
  for (let n = 0; n < TUILES.length; n++) {
    const X = n * L; if (X > x1 + 20 || X + L < x0 - 20) { if (Math.abs(X - x0) < 1500) source(TUILES[n][0], 9e9); continue; }
    const c = tuile(n, t, source); if (c) g.drawImage(c, X, 0); else R(g, X, 0, L, H, '#1a1024');
    if (TUILES[n][2]) fumees(g, X, n, t);
  }
  for (let n = 1; n < TUILES.length; n++) { const X = n * L; if (X > x0 - 60 && X < x1 + 60) g.drawImage(couture(n, Math.floor(t * 7) % 8), X - 48, 0); }
}
