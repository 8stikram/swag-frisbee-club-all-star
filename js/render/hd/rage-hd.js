// ---------------------------------------------------------------------------
// LA FORME DE RAGE DU HÉROS (ch. 10, après la mort de Neegy) : le dessin
// validé le 19/12 (mockups/etudes/planche_rage_heros.py, « --final »), porté
// tel quel. Il repeint l'image du moment de N'IMPORTE quel héros composé : il
// retrouve la peau et les yeux par leurs couleurs (la palette du héros), puis
// pose l'encre sur la moitié du visage et la main, les yeux blancs et leur
// traînée, les cornes noires, le manteau d'encre vivant, la queue, les braises.
// Rendu gardé tant que ni l'image ni le pas d'animation ne changent.
// ---------------------------------------------------------------------------
export const MARGE = 26, HAUT = 26;
const hx = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const U = h => { const [r, g, b] = hx(h); return (255 << 24 | b << 16 | g << 8 | r) >>> 0; };
const mix = (a, b, k) => { let o = 255 << 24; for (let s = 0; s < 24; s += 8) { const u = a >>> s & 255, v = b >>> s & 255; o |= Math.round(u + (v - u) * k) << s; } return o >>> 0; };
const ENC = ['#d8283c', '#8a1428', '#4a0a1a', '#1e0812', '#0a0408'].map(U), ROUGE = U('#c8203a'), VIF = U('#ff5a6a'), BLANC = U('#ffffff');
const NOIR = { M: '#3a3444', N: '#1e1a26', 4: '#1e1a26', J: '#14101a', K: '#0c0a10', L: '#040306' };
for (const k in NOIR) NOIR[k] = U(NOIR[k]);
const dent = (v, pas, amp) => { const f = ((v / pas) % 1 + 1) % 1; return amp * (1 - 4 * Math.abs(f - .5)); };
const V4 = [[1, 0], [-1, 0], [0, -1], [0, 1]];
const CACHE = new WeakMap();
let dernier = -1, faits = 0;

export function imageRage(img, p, H, temps) {
  const tic = Math.floor(temps * 9), cle = img.cle + '|' + tic;
  let e = CACHE.get(img);
  if (e && e.cle === cle) return e.c;
  // à sept en rage : deux manteaux repeints par image au plus, les autres gardent le leur un instant
  if (temps !== dernier) { dernier = temps; faits = 0; }
  if (e && e.cle && faits >= 2) return e.c;
  faits++;
  const W = img.width + 2 * MARGE, HH = img.height + HAUT;
  if (!e) { const c = document.createElement('canvas'); c.width = W; c.height = HH; e = { c, g: c.getContext('2d', { willReadFrequently: true }) }; CACHE.set(img, e); }
  e.cle = cle;
  const { c, g: ctx } = e, t = tic * .55;
  ctx.clearRect(0, 0, W, HH); ctx.drawImage(img, MARGE, HAUT);
  const D = ctx.getImageData(0, 0, W, HH), G = new Uint32Array(D.data.buffer), pal = H.D.corps || H.D.pal;
  const I = (x, y) => y * W + x, dans = (x, y) => x >= 0 && y >= 0 && x < W && y < HH;
  const peau = new Map(), yeux = new Set();
  for (const k of 'MNJKL4') if (pal[k]) peau.set(U(pal[k]), k);
  for (const k of 'Oyz01') if (pal[k]) yeux.add(U(pal[k]));
  // la silhouette, la peau, l'œil
  const sil = [], skin = [];
  let x0 = 1e9, x1 = -1, y0 = 1e9, y1 = -1, ph = 1e9;
  for (let y = 0; y < HH; y++) for (let x = 0; x < W; x++) {
    const v = G[I(x, y)]; if (!(v >>> 24)) continue;
    sil.push(x, y); if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    if (peau.has(v)) { skin.push(x, y); if (y < ph) ph = y; }
  }
  if (!sil.length || !skin.length) return c;
  const corps = new Uint8Array(W * HH); for (let i = 0; i < sil.length; i += 2) corps[I(sil[i], sil[i + 1])] = 1;
  const estPeau = new Uint8Array(W * HH); for (let i = 0; i < skin.length; i += 2) estPeau[I(skin[i], skin[i + 1])] = 1;
  const oeil = []; let sx = 0;
  for (let y = ph; y < Math.min(HH, ph + 18); y++) for (let x = x0; x <= x1; x++) if (yeux.has(G[I(x, y)])) { oeil.push([x, y]); sx += x; }
  let tx0 = 1e9, tx1 = -1, bx0 = 1e9, bx1 = -1;
  for (let i = 0; i < skin.length; i += 2) { const x = skin[i]; if (skin[i + 1] < ph + 17) { tx0 = Math.min(tx0, x); tx1 = Math.max(tx1, x); } else { bx0 = Math.min(bx0, x); bx1 = Math.max(bx1, x); } }
  const mx = oeil.length ? sx / oeil.length : (tx0 + tx1) / 2, cx = bx1 >= 0 ? (bx0 + bx1) / 2 : mx, pulse = tic % 2 ? VIF : ROUGE;
  // l'encre : la moitié arrière du visage et la main proche, bords en pointes
  let yb = -1; for (let i = 0; i < skin.length; i += 2) if (skin[i + 1] >= ph + 17 && skin[i] < cx - 2) yb = Math.max(yb, skin[i + 1]);
  const noir = new Uint8Array(W * HH), noirs = [];
  for (let i = 0; i < skin.length; i += 2) {
    const x = skin[i], y = skin[i + 1], q = I(x, y);
    const oui = y < ph + 17 ? x < mx - .4 + dent(y, 3, 1.8) : x < cx - 2 && y > yb - 9 + dent(x, 2.6, 2);
    if (oui) { G[q] = NOIR[peau.get(G[q])]; noir[q] = 1; noirs.push([x, y]); }
  }
  if (yb > 0) { // les griffes
    const xs = []; for (let x = x0; x < cx - 2; x++) if (estPeau[I(x, yb)] || estPeau[I(x, yb - 1)]) xs.push(x);
    xs.filter((_, i) => i % 2 === 0).slice(0, 3).forEach((x, i) => { for (let k = 1; k < 4; k++) { const X = x + (k > 1 ? i - 1 : 0); if (dans(X, yb + k)) { G[I(X, yb + k)] = k < 3 ? NOIR.K : ROUGE; corps[I(X, yb + k)] = 1; } } });
  }
  for (const [x, y] of noirs) if ((x + y) % 3 === 0 && V4.some(([a, b]) => estPeau[I(x + a, y + b)] && !noir[I(x + a, y + b)])) {
    G[I(x, y)] = pulse; const q = y < ph + 17 ? I(x - 1, y + 1) : I(x, y + 1); if (noir[q]) G[q] = U('#6a0c18');
  }
  // les yeux sans pupille
  const so = new Set(oeil.map(([x, y]) => I(x, y)));
  for (const [x, y] of oeil) G[I(x, y)] = BLANC;
  for (const [x, y] of oeil) for (const [a, b] of V4) { const q = I(x + a, y + b); if (!so.has(q) && corps[q]) G[q] = mix(G[q], U('#ffd8e0'), .5); }
  // le haut de la tête (les cheveux au-dessus de la peau)
  const hxx = (tx0 + tx1) / 2; let top = ph;
  for (let y = y0; y < ph; y++) { let n = 0; for (let x = Math.round(tx0); x <= tx1; x++) n += corps[I(x, y)]; if (n > 3) { top = y; break; } }
  const cornes = new Set();
  const corne = (P, larg) => {
    const cs = new Map();
    for (let i = 0; i <= 60; i++) {
      const s = i / 60, u = 1 - s, x = u * u * P[0][0] + 2 * u * s * P[1][0] + s * s * P[2][0], y = u * u * P[0][1] + 2 * u * s * P[1][1] + s * s * P[2][1], w = larg * u ** .9 + .35;
      for (let d = -5; d <= 5; d += .25) { if (Math.abs(d) > w) continue; const q = I(Math.round(x + d), Math.round(y)), k = d / Math.max(.6, w); if (!cs.has(q) || Math.abs(k) < Math.abs(cs.get(q)[0])) cs.set(q, [k, s]); }
    }
    for (const [q, [u, s]] of cs) {
      const dd = cs.has(q + 1) && cs.has(q - 1) && cs.has(q + W) && cs.has(q - W);
      G[q] = U(!dd ? (s < .8 ? '#000000' : '#3a0610') : u < -.3 ? (s < .55 ? '#6a6478' : '#8a2a3a') : u < .25 ? (s < .6 ? '#241e2c' : s < .82 ? '#5a0c1c' : '#c8203a') : (s < .6 ? '#100c14' : s < .82 ? '#3a0812' : '#8a1428'));
      cornes.add(q); 
    }
  };
  corne([[hxx - 5, top + 6], [hxx - 15, top], [hxx - 11, top - 13]], 3.2);
  corne([[hxx + 4, top + 5], [hxx + 8, top + 1], [hxx + 7, top - 5]], 2.4);
  // le manteau vivant : une bande qui suit le corps, des langues, la queue
  const champ = new Float32Array(W * HH).fill(9), met = (x, y, v) => { x = Math.round(x); y = Math.round(y); if (dans(x, y) && v < champ[I(x, y)]) champ[I(x, y)] = v; };
  let front = []; const vus = corps.slice(); for (let i = 0; i < sil.length; i += 2) front.push([sil[i], sil[i + 1]]);
  for (let k = 1; k <= 7; k++) {
    const neuf = [];
    for (const [x, y] of front) for (const [a, b] of V4) {
      const X = x + a, Y = y + b; if (!dans(X, Y) || Y > y1 - 1 || vus[I(X, Y)]) continue;
      vus[I(X, Y)] = 1; neuf.push([X, Y]);
      const h = (y1 - Y) / Math.max(1, y1 - y0), R = 1 + 4.2 * h ** 1.2 + 1.1 * Math.sin(Y * .45 + t * 1.6 + X * .15) * h;
      if (k <= R) met(X, Y, (k - 1) / Math.max(1, R) * .75);
    }
    front = neuf;
  }
  const hautc = new Int16Array(W).fill(999); for (let i = 0; i < sil.length; i += 2) hautc[sil[i]] = Math.min(hautc[sil[i]], sil[i + 1]);
  for (let i = 0; i < 7; i++) {
    const f = (i + .5) / 7, ax = Math.round(x0 + 1 + f * (x1 - x0 - 2)); let ay = Math.min(hautc[ax], hautc[ax - 1], hautc[ax + 1]); if (ay > 900) continue;
    const cote = (f - .5) * 2; let h = (14 + 10 * (1 - Math.abs(cote))) * (.88 + .12 * Math.sin(i * 2.3 + t * 1.7)) * (Math.abs(cote) > .5 ? 1.25 : 1); ay += 6; h = Math.min(h, ay - 2);
    const w0 = 6 * (.85 + .15 * (1 - Math.abs(cote)));
    for (let k = 0; k <= h; k++) { const s = k / h, X = ax + cote * 11 * s ** 1.3 + 3 * Math.sin(s * 3.3 + t * 2.1 + i) * s, w = w0 * (1 - s) ** .75; for (let x = Math.floor(X - w); x <= X + w + 1; x++) { const u = Math.abs(x - X) / Math.max(.5, w); if (u <= 1) met(x, ay - k, .15 + .85 * (.55 * s + .5 * u)); } }
  }
  const qx = x0 + 7, qy = y1 - 30, Q = [[qx, qy], [qx - 22, qy + 6], [qx - 4 + 2 * Math.sin(t), qy - 26], [qx - 20 + 3 * Math.sin(t * 1.4), qy - 44]];
  for (let i = 0; i < 140; i++) {
    const s = i / 139, u = 1 - s, b = [u ** 3, 3 * u * u * s, 3 * u * s * s, s ** 3], X = b.reduce((v, k, n) => v + k * Q[n][0], 0), Y = b.reduce((v, k, n) => v + k * Q[n][1], 0), w = 4.4 * u ** .85 + .5;
    for (let y = Math.floor(Y - w); y <= Y + w + 1; y++) for (let x = Math.floor(X - w); x <= X + w + 1; x++) { const d = Math.hypot(x - X, y - Y) / w; if (d <= 1) met(x, y, s < .86 ? .1 + .75 * d : .02 + .5 * d); }
  }
  const O = G.slice();
  for (let y = 0; y < HH; y++) for (let x = 0; x < W; x++) {
    const q = I(x, y), v = champ[q]; if (v > 8 || corps[q] || cornes.has(q)) continue;
    const vide = (X, Y) => dans(X, Y) && champ[I(X, Y)] > 8 && !corps[I(X, Y)];
    const dehors = V4.some(([a, b]) => vide(x + a, y + b));
    O[q] = dehors ? (vide(x, y - 1) || y < y0 + 20 ? ROUGE : ENC[4]) : ENC[Math.min(4, v * 5 | 0)];
  }
  for (let i = 0; i < 9; i++) { // cendres, braises, étincelles
    const x = Math.round(x0 - 4 + (i * 37 % 100) / 100 * (x1 - x0 + 8) + 2 * Math.sin(i + t * .8)), y = Math.round(y0 + 34 + (i * 53 % 100) / 100 * 20 - ((tic * 2.2 + i * 17) % 52));
    if (!dans(x, y) || y < 1 || corps[I(x, y)] || champ[I(x, y)] < 9) continue;
    O[I(x, y)] = i % 3 === 0 ? VIF : i % 3 === 1 ? U('#5a5262') : U('#ffd0d8'); if (i % 3 === 0 && dans(x, y + 1)) O[I(x, y + 1)] = U('#6a0c18');
  }
  if (oeil.length) { // la traînée de l'œil noirci
    const ox = Math.min(...oeil.map(q => q[0])), oy = Math.min(...oeil.filter(q => q[0] <= ox + 1).map(q => q[1]));
    for (let k = 1; k <= 7 + tic % 2; k++) { const x = ox - k, y = oy - (k / 3 | 0); if (dans(x, y)) O[I(x, y)] = k <= 2 ? BLANC : k <= 4 ? U('#ffc0c8') : k <= 6 ? VIF : ROUGE; }
  }
  G.set(O); ctx.putImageData(D, 0, 0);
  c.cle = cle;
  return c;
}
