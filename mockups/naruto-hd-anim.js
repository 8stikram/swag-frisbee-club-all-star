// NARUTO HD, ANIMÉ, DANS LE VRAI JEU.
//
// Essai du 29/09/2026 : avant de refaire tout le roster en 64x80, voir comment
// ça rend EN MATCH une fois animé. Deux techniques, à comparer en jouant :
//   A — PIÈCES ARTICULÉES : son dessin découpé en 14 pièces (tête, pans du
//       bandeau, torse, bras en deux, jambes en trois) qui tournent autour de
//       leurs pivots, reposées 60 fois par seconde. Fluide, et rien à
//       redessiner : le même squelette servirait à tous les humains.
//   B — IMAGES DESSINÉES : les mêmes poses clés, figées en images, nettoyées
//       au pixel et enrichies de ce qu'une pièce rigide ne sait pas faire
//       (traînée du lancer, filets de vitesse). Jouées image par image, avec
//       leurs temps de pose, comme un sprite de jeu de combat.
// Le découpage, les poses et les images sortent de mockups/etudes/hd_anim.py.
//
// Branché par le mockup autonome (mockups/etudes/hd_match.py), qui glisse
// dans render.js deux appels : window.__HD.dessiner() à la place du sprite, et
// window.__HD.fantome() pour les images fantômes du dash. Rien dans le jeu
// lui-même ne connaît ce fichier.
import { NARUTO_HD as D } from './naruto-hd-anim.donnees.js';
import { DASH_TIME, DASH_GAP, DIVE_TIME, DIVE_WHIFF_DOWN } from '../js/core/constants.js';

const SCALE = 1.6;                 // celui de render.js
// La taille des persos sur le terrain : +25 % (demandé le 29/09), pour lui
// comme pour son adversaire (voir window.__TAILLE dans hd_match.py). Les pieds
// restent au même endroit, tout grandit vers le haut.
const TAILLE = 1.25;
const K = 48 * SCALE / 64 * TAILLE; // un pixel du 64x80 en unités du canevas : 1,5 (un motif régulier 1-2)
const { l: BL, h: BH, ox: OX, oy: OY } = D.boite;
const LANCER_T = .28;              // p.throwPoseT au lâcher (actions.js)
const FOULEE = 100;                // unités parcourues par cycle de course (deux pas)
const FONDU = .09;                 // A : le passage d'une animation à l'autre, en secondes

// ---- La palette : une lettre -> un index -> une couleur RGBA
const LETTRES = Object.keys(D.pal);
const IDX = {};
const RGBA = new Uint32Array(LETTRES.length + 1);
LETTRES.forEach((ch, i) => {
  IDX[ch] = i + 1;
  const h = D.pal[ch];
  const r = parseInt(h.slice(1, 3), 16), g = parseInt(h.slice(3, 5), 16), b = parseInt(h.slice(5, 7), 16);
  RGBA[i + 1] = (255 << 24 | b << 16 | g << 8 | r) >>> 0;   // petit-boutiste, comme tous les navigateurs courants
});

// ---- Scale2x, deux fois : la base du rendu façon RotSprite (même code que hd_anim.py)
function scale2x(g, w, h) {
  const o = new Uint8Array(4 * w * h), W2 = 2 * w;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const P = g[y * w + x];
    const A = y > 0 ? g[(y - 1) * w + x] : P, B = x < w - 1 ? g[y * w + x + 1] : P;
    const C = x > 0 ? g[y * w + x - 1] : P, Dd = y < h - 1 ? g[(y + 1) * w + x] : P;
    let e1 = P, e2 = P, e3 = P, e4 = P;
    if (C === A && C !== Dd && A !== B) e1 = A;
    if (A === B && A !== C && B !== Dd) e2 = B;
    if (Dd === C && Dd !== B && C !== A) e3 = C;
    if (B === Dd && B !== A && Dd !== C) e4 = Dd;
    o[2 * y * W2 + 2 * x] = e1; o[2 * y * W2 + 2 * x + 1] = e2;
    o[(2 * y + 1) * W2 + 2 * x] = e3; o[(2 * y + 1) * W2 + 2 * x + 1] = e4;
  }
  return o;
}

function preparer(boite, lignes) {
  const [x0, y0, w, h] = boite;
  const g = new Uint8Array(w * h);
  lignes.forEach((r, y) => { for (let x = 0; x < w; x++) g[y * w + x] = r[x] === '.' ? 0 : IDX[r[x]]; });
  const g4 = scale2x(scale2x(g, w, h), 2 * w, 2 * h);
  // le cœur de chaque pixel garde sa couleur : sans rotation, on retombe sur le dessin
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++)
    for (let dy = 1; dy <= 2; dy++) for (let dx = 1; dx <= 2; dx++) g4[(4 * y + dy) * 4 * w + 4 * x + dx] = g[y * w + x];
  return { x0, y0, w, h, g4 };
}

const PIECES = D.pieces.map(p => ({ nom: p.nom, parent: p.parent, pivot: p.pivot, ...preparer(p.boite, p.g) }));
const TETES = {};
for (const [v, t] of Object.entries(D.tetes)) TETES[v] = preparer(t.boite, t.g);

// ---- Les matrices (même calcul que hd_anim.py) ----
function mul(m, n) {
  return [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3],
    m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]];
}
function autour(px, py, a, sx = 1, sy = 1) {
  const co = Math.cos(a), si = Math.sin(a);
  return mul(mul([1, 0, 0, 1, px, py], [co * sx, si * sx, -si * sy, co * sy, 0, 0]), [1, 0, 0, 1, -px, -py]);
}
const RAD = Math.PI / 180;
// La tête reste droite tant qu'elle ne penche que de quelques degrés (même
// règle que REDRESSER dans hd_anim.py) : sinon un œil « saute » d'un pixel.
const REDRESSER = { tete: 12 * RAD };
function matrices(pose) {
  const M = {};
  const [rx, ry] = D.racine.pivot;
  M[D.racine.nom] = mul([1, 0, 0, 1, OX + (pose.x || 0), OY + (pose.y || 0)],
    autour(rx, ry, (pose.rot || 0) * RAD, pose.sx ?? 1, pose.sy ?? 1));
  const ang = pose.angles || {}, decal = pose.decal || {}, miroir = pose.miroir || [];
  const de = p => {
    if (M[p.nom]) return M[p.nom];
    const par = M[p.parent] || de(PIECES.find(q => q.nom === p.parent));
    const [dx, dy] = decal[p.nom] || [0, 0];
    const sx = miroir.includes(p.nom) ? -1 : 1;     // le pied proche retourné pour courir
    let a = (ang[p.nom] || 0) * RAD;
    if (REDRESSER[p.nom] !== undefined) {
      const haut = Math.atan2(par[1], par[0]);         // la bascule de ce qui la porte
      if (Math.abs(haut + a) < REDRESSER[p.nom]) a = -haut;
    }
    return (M[p.nom] = mul(mul(par, [1, 0, 0, 1, dx, dy]), autour(p.pivot[0], p.pivot[1], a, sx)));
  };
  for (const p of PIECES) de(p);
  // recalage au pixel entier : un pivot ne bouge que de pixels entiers
  for (const p of PIECES) {
    const m = M[p.nom], [px, py] = p.pivot;
    const dX = m[0] * px + m[2] * py + m[4] - (px + OX), dY = m[1] * px + m[3] * py + m[5] - (py + OY);
    m[4] += Math.floor(dX + .5) - dX; m[5] += Math.floor(dY + .5) - dY;
  }
  return M;
}

// Pose -> grille d'indices BL x BH ; renvoie les matrices (pour trouver la main)
function poser(pose, tete, out) {
  out.fill(0);
  const M = matrices(pose);
  for (const p of PIECES) {
    const src = p.nom === 'tete' ? (TETES[tete] || TETES.normale) : p;
    const [a, b, c, d, e, f] = M[p.nom];
    const det = a * d - b * c;
    const ia = d / det, ib = -b / det, ic = -c / det, id = a / det;
    const { x0, y0, w, h, g4 } = src, W4 = 4 * w, H4 = 4 * h;
    const cx = [x0, x0 + w, x0, x0 + w], cy = [y0, y0, y0 + h, y0 + h];
    let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9;
    for (let i = 0; i < 4; i++) {
      const X = a * cx[i] + c * cy[i] + e, Y = b * cx[i] + d * cy[i] + f;
      u0 = Math.min(u0, X); u1 = Math.max(u1, X); v0 = Math.min(v0, Y); v1 = Math.max(v1, Y);
    }
    u0 = Math.max(0, Math.floor(u0)); u1 = Math.min(BL - 1, Math.ceil(u1));
    v0 = Math.max(0, Math.floor(v0)); v1 = Math.min(BH - 1, Math.ceil(v1));
    for (let v = v0; v <= v1; v++) {
      for (let u = u0; u <= u1; u++) {
        const X = u + .5 - e, Y = v + .5 - f;
        const gx = Math.floor((ia * X + ic * Y - x0) * 4), gy = Math.floor((ib * X + id * Y - y0) * 4);
        if (gx < 0 || gy < 0 || gx >= W4 || gy >= H4) continue;
        const k = g4[gy * W4 + gx];
        if (k) out[v * BL + u] = k;
      }
    }
  }
  return M;
}
// Où dessiner le disque tenu, dans la boîte de sortie (même règle que
// disque_dans() dans hd_anim.py) : devant le poing de garde ; au dash, bras
// tendus derrière, dans la main proche et derrière elle.
function disqueDe(M, nom) {
  const [piece, dx] = nom.startsWith('dash') ? ['bras_p_avant', -4] : ['bras_l_avant', 5];
  const m = M[piece], [x, y] = D.mains[piece];
  return [m[0] * x + m[2] * y + m[4] + dx, m[1] * x + m[3] * y + m[5]];
}

// ---- L'interpolation des poses (même logique que hd_anim.py) ----
const adoucir = k => k * k * (3 - 2 * k);
function melanger(a, b, k) {
  const o = { angles: {}, decal: {} };
  for (const [ch, def] of [['x', 0], ['y', 0], ['rot', 0], ['sx', 1], ['sy', 1]]) {
    const va = a[ch] ?? def, vb = b[ch] ?? def; o[ch] = va + (vb - va) * k;
  }
  const aa = a.angles || {}, ba = b.angles || {};
  for (const n of new Set([...Object.keys(aa), ...Object.keys(ba)])) o.angles[n] = (aa[n] || 0) + ((ba[n] || 0) - (aa[n] || 0)) * k;
  const ad = a.decal || {}, bd = b.decal || {};
  for (const n of new Set([...Object.keys(ad), ...Object.keys(bd)])) {
    const [ax, ay] = ad[n] || [0, 0], [bx, by] = bd[n] || [0, 0];
    o.decal[n] = [ax + (bx - ax) * k, ay + (by - ay) * k];
  }
  o.miroir = ((k >= .5 ? b : a).miroir || []).slice();
  return o;
}
const enBoucle = a => a.type === 'boucle' || a.type === 'foulee';
function poseA(anim, t) {
  let cles = anim.cles;
  if (enBoucle(anim)) { t = ((t % 1) + 1) % 1; cles = [...cles, [1, cles[0][1]]]; }
  else t = Math.min(1, Math.max(0, t));
  for (let i = 0; i < cles.length - 1; i++) {
    const [t0, a] = cles[i], [t1, b] = cles[i + 1];
    if (t >= t0 && t <= t1) {
      const k = t1 > t0 ? (t - t0) / (t1 - t0) : 0;
      return melanger(a, b, anim.type === 'foulee' ? k : adoucir(k));
    }
  }
  return melanger(cles[cles.length - 1][1], cles[cles.length - 1][1], 0);
}
function teteA(anim, t) {
  let v = 'normale';
  const tt = enBoucle(anim) ? ((t % 1) + 1) % 1 : t;
  for (const [t0, nom] of anim.tete) if (tt >= t0) v = nom;
  return v;
}
function imageB(anim, t) {
  const im = anim.images;
  if (enBoucle(anim)) return Math.floor((((t % 1) + 1) % 1) * im.length) % im.length;
  let i = 0;
  for (let j = 0; j < im.length; j++) if (t >= im[j]) i = j;
  return i;
}

// ---- Les images dessinées, peintes une fois pour toutes ----
function toile(l, h) {
  const c = document.createElement('canvas'); c.width = l; c.height = h;
  const g = c.getContext('2d');
  const img = g.createImageData(l, h);
  return { c, g, img, px: new Uint32Array(img.data.buffer) };
}
function peindre(t, grille) {
  for (let i = 0; i < grille.length; i++) t.px[i] = RGBA[grille[i]];
  t.g.putImageData(t.img, 0, 0);
}
const IMAGES = {};
for (const [nom, liste] of Object.entries(D.images)) {
  IMAGES[nom] = liste.map(({ x, y, l, main }) => {
    const grille = new Uint8Array(BL * BH);
    l.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] !== '.') grille[(y + j) * BL + x + i] = IDX[r[i]]; });
    const t = toile(BL, BH); peindre(t, grille);
    t.c.main = main;
    return t.c;
  });
}

// ---- Ce que fait le perso, lu dans l'état du jeu ----
function choisir(p, fr, G, st) {
  const now = G.now;
  if (p.stun > 0) return ['etourdi', now / D.anims.etourdi.duree];
  if (fr === 'dive') return p.diveT > 0 ? ['plongeon', 1 - p.diveT / DIVE_TIME] : ['a_terre', 1 - p.diveDown / DIVE_WHIFF_DOWN];
  if (fr === 'dash') {
    const av = (p.dashDir ? p.dashDir.x : 1) * p.face;
    return [av < -.3 ? 'dash_arriere' : 'dash', p.dashT > 0 ? 1 - p.dashT / DASH_TIME : 1];
  }
  if (fr === 'throw') return p.charging ? ['charge', Math.min(1, Math.max(0, p.charge))] : ['lancer', 1 - p.throwPoseT / LANCER_T];
  const tenir = p.holding ? '_tenir' : '';
  if (fr === 'run1' || fr === 'run2') return ['course' + tenir, st.phase];
  return ['attente' + tenir, now / D.anims.attente.duree + p.side * .37];
}

// ---- L'état de chaque joueur ----
const ETATS = new WeakMap();
function etat(p) {
  let st = ETATS.get(p);
  if (!st) {
    st = { phase: 0, derT: null, nom: null, pose: null, depart: null, fondu: 0, grille: new Uint8Array(BL * BH), toile: toile(BL, BH),
      dernier: null, cle: null, main: null };
    ETATS.set(p, st);
  }
  return st;
}

export const REGLAGES = { technique: 'B' };   // il préfère les images dessinées (29/09)

function actif(p, G) {
  return REGLAGES.technique !== 'jeu' && p === G.p1 && p.ck === 'naruto' && !(p.sixT > 0);
}

// La pose que le jeu choisirait (même logique que drawPlayer dans render.js) :
// le disque se dessine parfois AVANT son porteur, il faut connaître sa main
// sans attendre que le jeu le dessine.
function frDe(p) {
  if (p.forceFr) return p.forceFr;
  if (p.viseT > 0) return 'throw';
  if (p.diveT > 0 || p.diveDown > 0) return 'dive';
  if (p.dashT > 0 || p.dashGap > DASH_GAP - .28) return 'dash';
  if (p.holding && (p.charging || p.throwPoseT > 0)) return 'throw';
  if (p.moving) return (Math.floor(p.walk) % 2) ? 'run1' : 'run2';
  return 'idle';
}

// L'image du joueur pour cette frame (un canvas BL x BH), calculée une seule
// fois par instant du jeu : la main du disque et le dessin la partagent.
function imageDe(p, fr, G) {
  const st = etat(p);
  const cle = G.now + '|' + REGLAGES.technique;
  if (st.cle === cle && st.dernier) return st.dernier;
  st.cle = cle;
  st.dernier = calculer(p, fr, G, st);
  return st.dernier;
}

function calculer(p, fr, G, st) {
  const now = G.now;
  let dt = st.derT === null || now < st.derT ? 0 : Math.min(.1, now - st.derT);
  st.derT = now;
  // la foulée : la phase avance avec la distance VRAIMENT parcourue
  const v = Math.hypot(p.mvx || 0, p.mvy || 0);
  const recule = (p.mvx || 0) * p.face < -.35 * v;
  st.phase += (recule ? -1 : 1) * v * dt / FOULEE;
  const [nom, t] = choisir(p, fr, G, st);
  const anim = D.anims[nom];
  if (REGLAGES.technique === 'B') {
    st.nom = nom; st.pose = null;
    const img = IMAGES[nom][imageB(anim, t)];
    st.main = img.main;
    return img;
  }
  // A : la pose interpolée, les pans qui flottent, et un fondu entre deux animations
  let pose = poseA(anim, t);
  const fl = Math.sin(now * 11 + p.side), fl2 = Math.sin(now * 13 + 1.3 + p.side);
  pose.angles.pan_haut = (pose.angles.pan_haut || 0) + 3 * fl;
  pose.angles.pan_bas = (pose.angles.pan_bas || 0) + 3 * fl2;
  if (st.nom !== nom) {
    if (st.pose && st.nom) { st.depart = st.pose; st.fondu = FONDU; }
    st.nom = nom;
  }
  if (st.fondu > 0 && st.depart) {
    st.fondu = Math.max(0, st.fondu - dt);
    pose = melanger(st.depart, pose, adoucir(1 - st.fondu / FONDU));
  }
  st.pose = pose;
  st.main = disqueDe(poser(pose, teteA(anim, t), st.grille), nom);
  peindre(st.toile, st.grille);
  return st.toile.c;
}

const gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) * .8;

// Le point d'ancrage au pixel près : un sprite qui glisse d'une fraction de
// pixel du canevas se déforme (une colonne tantôt de 1, tantôt de 2 pixels).
function cale(g, v, axe) {
  const m = g.getTransform(), k = Math.abs(axe === 'x' ? m.a : m.d) || 1;
  return Math.round(v * k) / k;
}

function dessiner(g, p, fr, G) {
  if (!actif(p, G)) return false;
  const img = imageDe(p, fr, G);
  g.save();
  // l'origine aux pieds : le sol du dessin (sa ligne 80) tombe sur p.y + 30*SCALE
  g.translate(cale(g, p.x, 'x'), cale(g, p.y + 30 * SCALE, 'y'));
  if (p.face < 0) g.scale(-1, 1);
  if (p.charging && p.charge > 0 && !G.replay) g.translate(gauss() * p.charge * 2.4, gauss() * p.charge * 2.4);
  g.imageSmoothingEnabled = false;
  g.drawImage(img, -(OX + 32) * K, -(OY + 80) * K, BL * K, BH * K);
  g.restore();
  return true;
}

// Où dessiner le disque qu'il tient, en coordonnées du terrain (voir
// disqueDe). null si ce n'est pas lui.
function mainDisque(p, G) {
  if (!actif(p, G)) return null;
  imageDe(p, frDe(p), G);
  const st = etat(p);
  if (!st.main) return null;
  const [bx, by] = st.main;
  return { x: p.x + p.face * (bx - OX - 32) * K, y: p.y + 30 * SCALE + (by - OY - 80) * K };
}

// Les fantômes du dash reprennent l'image du moment, pas le sprite 16x20.
function fantome(g, p, gh, G) {
  if (!actif(p, G)) return false;
  const st = etat(p);
  if (!st.dernier) return false;
  const k = Math.min(1, Math.max(0, gh.life / .55));
  g.save();
  g.globalAlpha = k * k * k * .22;
  g.translate(gh.x, gh.y + 30 * SCALE);
  if (gh.face < 0) g.scale(-1, 1);
  g.imageSmoothingEnabled = false;
  g.drawImage(st.dernier, -(OX + 32) * K, -(OY + 80) * K, BL * K, BH * K);
  g.restore();
  return true;
}

export function installer(G) {
  window.__HD = {
    dessiner: (g, p, fr) => dessiner(g, p, fr, G),
    fantome: (g, p, gh) => fantome(g, p, gh, G),
    main: p => mainDisque(p, G),
    reglages: REGLAGES,
  };
}

// Pour la vitrine : une animation donnée, à un instant donné.
export function imageVitrine(nom, t, technique) {
  const anim = D.anims[nom];
  if (technique === 'B') return IMAGES[nom][imageB(anim, t)];
  const tt = toile(BL, BH), grille = new Uint8Array(BL * BH);
  poser(poseA(anim, t), teteA(anim, t), grille);
  peindre(tt, grille);
  return tt.c;
}
export const ANIMS_HD = Object.keys(D.anims);
export const BOITE_HD = { BL, BH, OX, OY, K };
