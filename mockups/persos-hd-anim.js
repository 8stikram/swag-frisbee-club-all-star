// LES PERSOS HD, ANIMÉS, DANS LE VRAI JEU (Naruto, Jingle Bells…).
//
// Essai lancé le 29/09/2026 : avant de refaire tout le roster en 64x80, voir
// comment ça rend EN MATCH une fois animé. Deux techniques, à comparer :
//   B — IMAGES DESSINÉES (sa préférée) : les poses clés figées en images,
//       nettoyées au pixel, jouées image par image avec leurs temps de pose.
//   A — PIÈCES ARTICULÉES : son dessin découpé en pièces qui tournent autour
//       de leurs pivots, reposées 60 fois par seconde.
// Chaque perso : mockups/<perso>-hd-anim.donnees.js, fabriqué par
// mockups/etudes/hd_anim.py d'après sa fiche hd_anim_<perso>.py.
//
// Branché par le mockup autonome (mockups/etudes/hd_match.py), qui glisse
// dans render.js les appels à window.__HD. Rien dans le jeu ne connaît ce
// fichier.
import { NARUTO_HD } from './naruto-hd-anim.donnees.js';
import { JINGLE_HD } from './jingle-hd-anim.donnees.js';
import { LEON_HD } from './leon-hd-anim.donnees.js';
import { GARDIEN_HD } from './gardien-hd-anim.donnees.js';
import { MAMIE_HD } from './mamie-hd-anim.donnees.js';
import { YUKI_HD } from './yuki-hd-anim.donnees.js';
import { DASH_TIME, DASH_GAP, DIVE_TIME, DIVE_WHIFF_DOWN } from '../js/core/constants.js';

const SCALE = 1.6;                 // celui de render.js
// La taille des persos sur le terrain : +25 % (demandé le 29/09), pour tout
// le monde (voir window.__TAILLE dans hd_match.py). Les pieds restent au même
// endroit, tout grandit vers le haut.
const TAILLE = 1.25;
const K = 48 * SCALE / 64 * TAILLE; // un pixel du 64x80 en unités du canevas : 1,5 (un motif régulier 1-2)
const LANCER_T = .28;              // p.throwPoseT au lâcher (actions.js)
const FOULEE = 100;                // unités parcourues par cycle de course (deux pas)
const FONDU = .09;                 // A : le passage d'une animation à l'autre, en secondes
const RAD = Math.PI / 180;

// ---- Outils communs -------------------------------------------------------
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
function mul(m, n) {
  return [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3],
    m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]];
}
function autour(px, py, a, sx = 1, sy = 1) {
  const co = Math.cos(a), si = Math.sin(a);
  return mul(mul([1, 0, 0, 1, px, py], [co * sx, si * sx, -si * sy, co * sy, 0, 0]), [1, 0, 0, 1, -px, -py]);
}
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
function toile(l, h) {
  const c = document.createElement('canvas'); c.width = l; c.height = h;
  const g = c.getContext('2d');
  const img = g.createImageData(l, h);
  return { c, g, img, px: new Uint32Array(img.data.buffer) };
}

// ---- Un perso : son squelette, ses poses, ses images ------------------------
function creerPerso(D) {
  const { l: BL, h: BH, ox: OX, oy: OY } = D.boite;
  const LETTRES = Object.keys(D.pal), IDX = {};
  const RGBA = new Uint32Array(LETTRES.length + 1);
  LETTRES.forEach((ch, i) => {
    IDX[ch] = i + 1;
    const h = D.pal[ch];
    const r = parseInt(h.slice(1, 3), 16), g = parseInt(h.slice(3, 5), 16), b = parseInt(h.slice(5, 7), 16);
    RGBA[i + 1] = (255 << 24 | b << 16 | g << 8 | r) >>> 0;   // petit-boutiste, comme tous les navigateurs courants
  });
  const peindre = (t, grille) => { for (let i = 0; i < grille.length; i++) t.px[i] = RGBA[grille[i]]; t.g.putImageData(t.img, 0, 0); };

  function preparer(boite, lignes) {
    const [x0, y0, w, h] = boite;
    const g = new Uint8Array(w * h);
    lignes.forEach((r, y) => { for (let x = 0; x < w; x++) g[y * w + x] = r[x] === '.' ? 0 : IDX[r[x]]; });
    const g4 = scale2x(scale2x(g, w, h), 2 * w, 2 * h);
    // le cœur de chaque pixel garde sa couleur : sans rotation, on retombe sur le dessin
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++)
      for (let dy = 1; dy <= 2; dy++) for (let dx = 1; dx <= 2; dx++) g4[(4 * y + dy) * 4 * w + 4 * x + dx] = g[y * w + x];
    return { x0, y0, w, h, g4, g, lignes };
  }
  const PIECES = D.pieces.map(p => ({ nom: p.nom, parent: p.parent, pivot: p.pivot, ...preparer(p.boite, p.g) }));
  const VARIANTES = {};
  for (const [v, t] of Object.entries(D.tetes)) VARIANTES[v] = preparer(t.boite, t.g);
  const REDRESSER = {};
  for (const [n, deg] of Object.entries(D.redresser || {})) REDRESSER[n] = deg * RAD;

  // La pièce qui flotte (la cloche de Jingle), dessinée à part, droite : son
  // image et son pivot dans cette image.
  let FLOTTE = null;
  if (D.flottant) {
    const p = PIECES.find(q => q.nom === D.flottant);
    const t = toile(p.w, p.h);
    const grille = new Uint8Array(p.w * p.h);
    p.lignes.forEach((r, y) => { for (let x = 0; x < p.w; x++) if (r[x] !== '.') grille[y * p.w + x] = IDX[r[x]]; });
    peindre(t, grille);
    FLOTTE = { c: t.c, px: p.pivot[0] - p.x0, py: p.pivot[1] - p.y0, w: p.w, h: p.h, pivot: p.pivot };
  }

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
      const sx = miroir.includes(p.nom) ? -1 : 1;
      let a = (ang[p.nom] || 0) * RAD;
      // la tête reste droite tant qu'elle ne penche que de quelques degrés
      if (REDRESSER[p.nom] !== undefined) {
        const haut = Math.atan2(par[1], par[0]);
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

  // Pose -> grille d'indices BL x BH (sans la pièce qui flotte) ; renvoie les matrices
  function poser(pose, variante, out) {
    out.fill(0);
    const M = matrices(pose);
    for (const p of PIECES) {
      if (p.nom === D.flottant) continue;
      const src = (p.nom === D.variante && VARIANTES[variante]) || p;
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
  const point = (M, piece, [x, y]) => { const m = M[piece]; return [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]]; };
  // Où dessiner le disque tenu (même règle que disque_dans() de sa fiche)
  function disqueDe(M, nom) {
    const [piece, pt, dx] = nom.startsWith('dash') ? D.disque.dash : D.disque.defaut;
    const [x, y] = point(M, piece, pt);
    return [x + dx, y];
  }

  // Les images dessinées, peintes une fois pour toutes
  const IMAGES = {};
  for (const [nom, liste] of Object.entries(D.images)) {
    IMAGES[nom] = liste.map(({ x, y, l, main, flotte }) => {
      const grille = new Uint8Array(BL * BH);
      l.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] !== '.') grille[(y + j) * BL + x + i] = IDX[r[i]]; });
      const t = toile(BL, BH); peindre(t, grille);
      t.c.main = main; t.c.flotte = flotte;
      return t.c;
    });
  }

  // K propre au perso : sa fiche peut le grandir un peu (Mamie, trop petite
  // à côté des autres), depuis les pieds.
  const KP = K * (D.echelle || 1);
  return { D, BL, BH, OX, OY, K: KP, PIECES, FLOTTE, IMAGES, poser, peindre, disqueDe, point, toile: () => toile(BL, BH) };
}

const PERSOS = { naruto: creerPerso(NARUTO_HD), jingle: creerPerso(JINGLE_HD), leon: creerPerso(LEON_HD),
  fricadelle: creerPerso(GARDIEN_HD), mamie: creerPerso(MAMIE_HD), yuki: creerPerso(YUKI_HD) };

// ---- Ce que fait le perso, lu dans l'état du jeu ----
function choisir(p, fr, G, st, D) {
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

// ---- L'état de chaque joueur ----
const ETATS = new WeakMap();
function etat(p, H) {
  let st = ETATS.get(p);
  if (!st || st.H !== H) {
    st = { H, phase: 0, derT: null, nom: null, pose: null, depart: null, fondu: 0, grille: new Uint8Array(H.BL * H.BH),
      toile: H.toile(), dernier: null, cle: null, main: null, flotte: null, lag: { x: 0, y: 0 } };
    ETATS.set(p, st);
  }
  return st;
}

export const REGLAGES = { technique: 'B' };   // il préfère les images dessinées (29/09)

function persoDe(p, G) {
  if (REGLAGES.technique === 'jeu' || p !== G.p1 || p.sixT > 0) return null;
  return PERSOS[p.ck] || null;
}

// L'image du joueur pour cette frame (un canvas BL x BH), calculée une seule
// fois par instant du jeu : la main du disque et le dessin la partagent.
function imageDe(p, fr, G, H) {
  const st = etat(p, H);
  const cle = G.now + '|' + REGLAGES.technique;
  if (st.cle === cle && st.dernier) return st.dernier;
  st.cle = cle;
  st.dernier = calculer(p, fr, G, st, H);
  return st.dernier;
}

function calculer(p, fr, G, st, H) {
  const now = G.now;
  let dt = st.derT === null || now < st.derT ? 0 : Math.min(.1, now - st.derT);
  st.derT = now;
  // la foulée : la phase avance avec la distance VRAIMENT parcourue
  const v = Math.hypot(p.mvx || 0, p.mvy || 0);
  const recule = (p.mvx || 0) * p.face < -.35 * v;
  st.phase += (recule ? -1 : 1) * v * dt / FOULEE;
  // la cloche (ou toute pièce qui flotte) prend du retard sur les mouvements,
  // comme dans le jeu (bellLag de render.js)
  const vx = p.vx + (p.dashV ? p.dashV.x : 0), vy = p.vy + (p.dashV ? p.dashV.y : 0);
  st.lag.x += (-vx * .012 - st.lag.x) * .18;
  st.lag.y += (-vy * .010 - st.lag.y) * .18;
  const [nom, t] = choisir(p, fr, G, st, H.D);
  const anim = H.D.anims[nom];
  if (REGLAGES.technique === 'B') {
    st.nom = nom; st.pose = null;
    const img = H.IMAGES[nom][imageB(anim, t)];
    st.main = img.main; st.flotte = img.flotte;
    return img;
  }
  // A : la pose interpolée, et un fondu entre deux animations
  let pose = poseA(anim, t);
  if (pose.angles.pan_haut !== undefined || pose.angles.pan_bas !== undefined) {
    pose.angles.pan_haut = (pose.angles.pan_haut || 0) + 3 * Math.sin(now * 11 + p.side);
    pose.angles.pan_bas = (pose.angles.pan_bas || 0) + 3 * Math.sin(now * 13 + 1.3 + p.side);
  }
  if (st.nom !== nom) {
    if (st.pose && st.nom) { st.depart = st.pose; st.fondu = FONDU; }
    st.nom = nom;
  }
  if (st.fondu > 0 && st.depart) {
    st.fondu = Math.max(0, st.fondu - dt);
    pose = melanger(st.depart, pose, adoucir(1 - st.fondu / FONDU));
  }
  st.pose = pose;
  const M = H.poser(pose, teteA(anim, t), st.grille);
  st.main = H.disqueDe(M, nom);
  st.flotte = H.FLOTTE ? H.point(M, H.D.flottant, H.FLOTTE.pivot) : null;
  H.peindre(st.toile, st.grille);
  st.toile.c.cle = (st.toile.c.cle || 0) + 1;       // l'image a changé : sa teinte est à refaire
  return st.toile.c;
}

const gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) * .8;

// Le point d'ancrage au pixel près : un sprite qui glisse d'une fraction de
// pixel du canevas se déforme (une colonne tantôt de 1, tantôt de 2 pixels).
function cale(g, v, axe) {
  const m = g.getTransform(), k = Math.abs(axe === 'x' ? m.a : m.d) || 1;
  return Math.round(v * k) / k;
}

// La pièce qui flotte, par-dessus le corps : droite (pas de rotation, pour
// rester nette), décalée d'un nombre entier de pixels HD.
function dessinerFlotte(g, p, G, H, st, sansRetard) {
  if (!H.FLOTTE || !st.flotte) return;
  if (G.bell && G.bell.owner === p) return;        // son ultime : la cloche est partie
  const F = H.FLOTTE;
  let dx = 0, dy = 0;
  if (!sansRetard) {
    const flot = Math.sin(G.now * 2.4 + p.side) * 2.4;
    dx = Math.round(st.lag.x * SCALE * p.face / H.K);  // le repère est retourné quand il regarde à gauche
    dy = Math.round((st.lag.y * SCALE + flot) / H.K);
  }
  const [fx, fy] = st.flotte;
  const x = Math.round(fx) + dx - F.px, y = Math.round(fy) + dy - F.py;
  g.drawImage(F.c, (x - H.OX - 32) * H.K, (y - H.OY - 80) * H.K, F.w * H.K, F.h * H.K);
}

function dessiner(g, p, fr, G) {
  const H = persoDe(p, G);
  if (!H) return false;
  const img = imageDe(p, fr, G, H);
  const st = etat(p, H);
  g.save();
  // l'origine aux pieds : le sol du dessin (sa ligne 80) tombe sur p.y + 30*SCALE
  g.translate(cale(g, p.x, 'x'), cale(g, p.y + 30 * SCALE, 'y'));
  if (p.face < 0) g.scale(-1, 1);
  if (p.charging && p.charge > 0 && !G.replay) g.translate(gauss() * p.charge * 2.4, gauss() * p.charge * 2.4);
  g.imageSmoothingEnabled = false;
  g.drawImage(img, -(H.OX + 32) * H.K, -(H.OY + 80) * H.K, H.BL * H.K, H.BH * H.K);
  dessinerFlotte(g, p, G, H, st, false);
  g.restore();
  return true;
}

// Où dessiner le disque qu'il tient, en coordonnées du terrain. null si ce
// n'est pas un perso HD.
function mainDisque(p, G) {
  const H = persoDe(p, G);
  if (!H) return null;
  imageDe(p, frDe(p), G, H);
  const st = etat(p, H);
  if (!st.main) return null;
  const [bx, by] = st.main;
  return { x: p.x + p.face * (bx - H.OX - 32) * H.K, y: p.y + 30 * SCALE + (by - H.OY - 80) * H.K };
}

// La silhouette recolorée pour une traînée : la couleur posée sur l'image
// (source-atop : seulement là où il y a des pixels). Gardée tant que l'image
// ne change pas.
const TEINTES = new WeakMap();
function teinter(img, T) {
  let t = TEINTES.get(img);
  if (t && t.cle === img.cle) return t.c;
  const c = t ? t.c : document.createElement('canvas');
  c.width = img.width; c.height = img.height;
  const g = c.getContext('2d');
  g.clearRect(0, 0, c.width, c.height);
  g.drawImage(img, 0, 0);
  g.globalCompositeOperation = 'source-atop';
  g.globalAlpha = T.force;
  g.fillStyle = T.couleur;
  g.fillRect(0, 0, c.width, c.height);
  TEINTES.set(img, { c, cle: img.cle });
  return c;
}

// Les fantômes du dash reprennent l'image du moment, pas le sprite 16x20.
function fantome(g, p, gh, G) {
  const H = persoDe(p, G);
  if (!H) return false;
  const st = etat(p, H);
  if (!st.dernier) return false;
  const k = Math.min(1, Math.max(0, gh.life / .55));
  // Une traînée teintée si le perso en a une (le Gardien : le rose de ses
  // pouvoirs) ; sinon la silhouette telle quelle, comme dans le jeu.
  const T = H.D.fantome;
  const img = T ? teinter(st.dernier, T) : st.dernier;
  g.save();
  g.globalAlpha = k * k * k * (T ? T.opacite : .22);
  g.translate(gh.x, gh.y + 30 * SCALE);
  if (gh.face < 0) g.scale(-1, 1);
  g.imageSmoothingEnabled = false;
  g.drawImage(img, -(H.OX + 32) * H.K, -(H.OY + 80) * H.K, H.BL * H.K, H.BH * H.K);
  dessinerFlotte(g, p, G, H, st, true);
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
export const PERSOS_HD = Object.keys(PERSOS);
