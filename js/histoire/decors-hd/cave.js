// ---------------------------------------------------------------------------
// CAVES D'AFFINAGE — repaire du Gardien du MAROILLES. Chapitre 2, salle 5.
// Pixel art HD, même moteur que les terrains du versus.
//
// LA LUMIÈRE, déclarée d'abord : sous terre, pas un rayon du jour. Cinq
// lanternes à bougie (orange chaud) : deux sur les piliers, deux pendues à
// la voûte par des chaînes, une au pied de l'escalier. Entre elles, le noir
// humide, à peine verdi par l'odeur du maroilles qui flotte au ras du sol.
// Les flaques renvoient les lanternes.
//
// LES MATIÈRES : voûte et murs de brique sombre trempée, bandeaux et piliers
// de craie (blocs crème, salpêtre, mousse), étagères de hêtre clair chargées
// de maroilles à croûte orange lavée, fer forgé des lanternes et des
// chaînes, dalles de grès inégales, eau stagnante.
//
// CE QUI BOUGE : la brume verte qui ondule (dense contre le mur du fond et au
// premier plan, presque rien au milieu où l'on se bat), les gouttes qui
// tombent de la voûte dans les flaques, les lanternes qui vacillent, deux
// mouches autour des fromages, le sceau de l'Ordre qui luit faiblement.
// ---------------------------------------------------------------------------
import { Toile, Palette, fbm, bruit, hacher, lisse, balayerDisque, balayerEllipse, balayerPoly, glyphes3x5 } from '../../render/pixelart.js';

const W = 960, H = 600;
const SOL = 288;
const IMPOSTE = 74;          // naissance de la voûte sur le mur du fond

const PAL = new Palette({
  n0: '#040605', n1: '#0a0d0b', n2: '#111512',
  // Brique trempée
  r0: '#1a0d0b', r1: '#2a1511', r2: '#3d1f18', r3: '#532a20', r4: '#6b382a', r5: '#864a36',
  // Craie
  c0: '#262620', c1: '#3c3b33', c2: '#57554a', c3: '#77735f', c4: '#99937a', c5: '#bbb397', c6: '#dbd3b4', c7: '#f2ecd2',
  // Hêtre
  h0: '#26170a', h1: '#432b15', h2: '#664423', h3: '#8c6236', h4: '#b0844e', h5: '#cfa66c',
  // Croûte du maroilles, pâte crème
  o0: '#3e1803', o1: '#6c2c07', o2: '#9a460c', o3: '#c46414', o4: '#e48a28', o5: '#f6b450', q1: '#c8b488', q2: '#ecdcb0',
  // Vert de l'odeur, mousse
  v0: '#0a160a', v1: '#163012', v2: '#284c1e', v3: '#42722c', v4: '#6c9e40', v5: '#a8d468',
  // Flamme des lanternes
  l0: '#5a2806', l1: '#b85e12', l2: '#ec9a2c', l3: '#ffcc66', l4: '#fff2c4',
  // Fer
  f0: '#111113', f1: '#212125', f2: '#36363c', f3: '#55555d', f4: '#7a7a84',
  // Eau, dalles de grès
  e1: '#0e1a1c', e2: '#1a3034', e3: '#2e5054', e4: '#58807a',
  s0: '#121010', s1: '#1c1916', s2: '#29241f', s3: '#38312a', s4: '#4a4137', s5: '#5e5345', s6: '#776a56'
});
const C = PAL.c;
const BRIQUE = PAL.sous(['n1', 'r0', 'r1', 'r2', 'r3', 'r4', 'r5', 'l1']);
const CRAIE = PAL.sous(['n1', 'c0', 'c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'l2']);
const HETRE = PAL.sous(['n1', 'h0', 'h1', 'h2', 'h3', 'h4', 'h5', 'l3']);
const CROUTE = PAL.sous(['n1', 'o0', 'o1', 'o2', 'o3', 'o4', 'o5', 'l3']);
const DALLE = PAL.sous(['n0', 's0', 's1', 's2', 's3', 's4', 's5', 's6', 'l1']);
const EAU = PAL.sous(['n0', 'e1', 'e2', 'e3', 'e4', 'l2', 'l3']);

// ---------------------------------------------------------------------------
// La lumière
// ---------------------------------------------------------------------------
const LANTERNES = [
  { x: 216, y: 168, type: 'mur' }, { x: 746, y: 168, type: 'mur' },
  { x: 350, y: 126, type: 'chaine' }, { x: 612, y: 120, type: 'chaine' },
  { x: 818, y: 196, type: 'mur' }
];
function lum(x, y) {
  let l = .14;
  for (const L of LANTERNES) {
    const dx = x - L.x, dy = (y - L.y) * (y > L.y ? .8 : 1.2);
    l += .78 * Math.exp(-(dx * dx + dy * dy) / (2 * 95 * 95));
  }
  return l;
}
function lumSol(x, y) {
  let l = .2 - (y - SOL) / 1500;
  for (const L of LANTERNES) {
    const dx = (x - L.x) / 130, dy = (y - SOL - 50) / 80;
    l += .38 * Math.exp(-(dx * dx + dy * dy) / 2);
  }
  return l;
}
// Lumière chaude des bougies, vert sombre de l'odeur dans l'ombre.
function eclairer(r, g, b, l) {
  const o = Math.max(0, .5 - l) * 18;
  return [r * l * 1.05, g * l * .86 + o, b * l * .62 + o * .4];
}

// ---------------------------------------------------------------------------
// Outils
// ---------------------------------------------------------------------------
function zone(t, x0, y0, x1, y1, f) {
  x0 = Math.max(0, x0 | 0); y0 = Math.max(0, y0 | 0); x1 = Math.min(W - 1, x1 | 0); y1 = Math.min(H - 1, y1 | 0);
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const c = f(x, y, t.px[y * W + x]);
    if (c) t.px[y * W + x] = c;
  }
}
function texte(t, s, x, y, e, c, ombre) {
  if (ombre) glyphes3x5(s, (gx, gy) => { for (let j = 0; j < e; j++) for (let i = 0; i < e; i++) t.pt(x + gx * e + i + 1, y + gy * e + j + 1, ombre); });
  glyphes3x5(s, (gx, gy) => { for (let j = 0; j < e; j++) for (let i = 0; i < e; i++) t.pt(x + gx * e + i, y + gy * e + j, typeof c === 'function' ? c(gx, gy, i, j) : c); });
}
const largeur = (s, e = 1) => glyphes3x5(s, () => {}) * e;

// Une brique (bx, rang, px, py) → couleur, sous la lumière l.
function brique(x, y, px, py, lb, hb, id, l, humide) {
  if (py === hb - 1 || px === lb - 1) {
    const v = 46 - humide * 16;
    const [r, g, b] = eclairer(v, v * .92, v * .8, l);
    return CRAIE.tramer(r, g, b, x, y, 2);
  }
  const h = hacher(id, hb, 5);
  let v = 104 + (h - .5) * 40 - humide * 50;
  if (py === 0) v += 16; else if (py === hb - 2 || px === lb - 2) v -= 18;
  v += (bruit(x * .4, y * .4, 6) - .5) * 22;
  const [r, g, b] = eclairer(v, v * .44, v * .33, l);
  return BRIQUE.tramer(r, g, b, x, y, 2.4);
}
// Bloc de craie : crème, piqué, salpêtre, éclats.
function craie(x, y, l, id, bord, humide) {
  let v = 150 + (hacher(id, 0, 7) - .5) * 30 - humide * 60;
  v += (fbm(x * .2, y * .2, 3, 8) - .5) * 40;
  if (bord === 0) v = 40; else if (bord === 1) v += 22;
  if (hacher(x, y, 9) < .04) v -= 40;            // piqûres
  const [r, g, b] = eclairer(v, v * .97, v * .82, l);
  return CRAIE.tramer(r, g, b, x, y, 2.2);
}

// ---------------------------------------------------------------------------
// La voûte
// ---------------------------------------------------------------------------
const PILIERS = [{ x0: 190, x1: 240 }, { x0: 426, x1: 534 }, { x0: 720, x1: 770 }];
const NICHES = [{ x0: 8, x1: 182 }, { x0: 248, x1: 418 }, { x0: 542, x1: 712 }];
const ESCALIER = { x0: 830, x1: 946, y0: 150 };
function voute(t) {
  for (let y = 0; y < IMPOSTE; y++) for (let x = 0; x < W; x++) {
    // rangs de briques qui s'élargissent vers nous (le haut de l'image)
    const s = (IMPOSTE - y) / IMPOSTE;
    const a = Math.pow(s, .8) * 9;
    const rang = Math.floor(a), fr = a - rang;
    const hb = Math.max(3, Math.round(4 + rang * 1.4));
    const py = Math.floor((1 - fr) * hb);
    const dec = (rang & 1) * 13;
    const lb = 26 + rang * 2;
    const bx = Math.floor((x + dec) / lb), px = (x + dec) % lb;
    const l = lum(x, y) * (.55 + s * .25);
    const humide = fbm(x * .015, y * .05, 3, 10);
    let c = brique(x, y, px, py, lb, hb, bx * 31 + rang, l, humide);
    // l'ombre au fond de la voûte, là où elle rejoint le mur
    if (s < .14) c = PAL.teinter(c, C.n0, .5 * (1 - s / .14), x, y);
    t.px[y * W + x] = c;
  }
  // arcs doubleaux en craie au droit des piliers : des blocs bombés, éclairés
  // par en dessous, qui s'élargissent en venant vers nous
  const bloc = y => Math.floor(Math.pow((IMPOSTE - y) / IMPOSTE, .8) * 6);
  for (const P of PILIERS) {
    for (let y = 0; y < IMPOSTE; y++) {
      const s = (IMPOSTE - y) / IMPOSTE, elarg = Math.round(s * 8);
      const x0 = P.x0 + 4 - elarg, x1 = P.x1 - 4 + elarg;
      const bl = bloc(y), joint = bloc(y + 1) !== bl;
      for (let x = x0; x <= x1; x++) {
        const nx = (x - x0) / (x1 - x0);
        const bombe = .55 + .55 * Math.sin(Math.PI * nx) - nx * .2;
        const l = (lum(x, y) * .7 + .06) * bombe * (1 - s * .35);
        let c = x === x0 || x === x1 || joint ? C.n1 : craie(x, y, l, bl * 7 + P.x0, joint ? 0 : 5, fbm(x * .03, y * .05, 2, 11) * .7);
        t.px[y * W + x] = c;
      }
      // ombre de l'arc sur la voûte
      for (let x = x1 + 1; x < x1 + 5; x++) t.teinte(x, y, PAL, C.n0, .5);
    }
  }
  // concrétions de calcaire : petites stalactites blanches et gouttes qui brillent
  for (let k = 0; k < 90; k++) {
    const x = Math.floor(hacher(k, 1, 12) * W), y = Math.floor(hacher(k, 2, 12) * (IMPOSTE - 6)) + 4;
    const long = 1 + Math.floor(hacher(k, 3, 12) * 4);
    for (let j = 0; j < long; j++) t.pt(x, y + j, j === long - 1 ? C.c4 : C.c5);
    if (hacher(k, 4, 12) < .4) t.pt(x, y + long, C.e4);
  }
  // imposte : bandeau de craie qui court sous la voûte
  zone(t, 0, IMPOSTE, W - 1, IMPOSTE + 9, (x, y) => {
    const id = Math.floor(x / 44);
    const bord = Math.min(y - IMPOSTE, IMPOSTE + 9 - y, x % 44 === 0 ? 0 : 9);
    return bord === 0 ? C.n1 : craie(x, y, lum(x, y), id, bord, .2);
  });
  for (let x = 0; x < W; x++) t.teinte(x, IMPOSTE + 10, PAL, C.n0, .6);
  // concrétions sous le bandeau
  for (let x = 2; x < W; x += 3) if (hacher(x, 5, 12) < .3) { const l = 1 + Math.floor(hacher(x, 6, 12) * 5); for (let j = 0; j < l; j++) t.pt(x, IMPOSTE + 10 + j, j < l - 1 ? C.c4 : C.e4); }
}

// ---------------------------------------------------------------------------
// Le mur du fond, les piliers, les niches à fromages
// ---------------------------------------------------------------------------
function mur(t) {
  for (let y = IMPOSTE + 10; y < SOL; y++) for (let x = 0; x < W; x++) {
    const rang = Math.floor(y / 8), py = y % 8;
    const dec = (rang & 1) * 12;
    const bx = Math.floor((x + dec) / 24), px = (x + dec) % 24;
    const humide = fbm(x * .02, y * .025, 3, 12) * .7 + lisse(SOL - 70, SOL, y) * .35;
    // un rang de craie tous les 6 rangs de brique (construction du Nord)
    let c;
    if (rang % 7 === 3) {
      const bx2 = Math.floor((x + rang * 9) / 34);
      const bord = Math.min(py, 7 - py, (x + rang * 9) % 34 === 0 ? 0 : 9);
      c = bord === 0 ? C.n1 : craie(x, y, lum(x, y), bx2 * 13 + rang, bord, humide);
    } else c = brique(x, y, px, py, 24, 8, bx * 17 + rang, lum(x, y), humide);
    t.px[y * W + x] = c;
  }
  // coulures noires et salpêtre blanc
  for (let x = 0; x < W; x++) {
    const n = fbm(x * .09, 0, 2, 13);
    if (n > .62) {
      const long = Math.floor((n - .62) * 500);
      for (let y = IMPOSTE + 10; y < IMPOSTE + 10 + long && y < SOL; y++) t.teinte(x, y, PAL, C.n0, .35);
    }
    for (let y = SOL - 50; y < SOL; y++) {
      const s = fbm(x * .07, y * .09, 3, 14);
      if (s > .66) t.teinte(x, y, PAL, C.c6, .35);
      else if (s < .3 && y > SOL - 22) t.teinte(x, y, PAL, C.v2, .55);
    }
  }
}
function pilier(t, P) {
  for (let y = IMPOSTE + 10; y < SOL; y++) {
    const rang = Math.floor((y - IMPOSTE - 10) / 14), py = (y - IMPOSTE - 10) % 14;
    const dec = (rang & 1) ? 18 : 0;
    for (let x = P.x0; x <= P.x1; x++) {
      const bx = Math.floor((x - P.x0 + dec) / 36), px = (x - P.x0 + dec) % 36;
      const bord = Math.min(py, 13 - py, px === 0 ? 0 : 9, x - P.x0, P.x1 - x);
      const humide = fbm(x * .04, y * .03, 3, 15) * .6 + lisse(SOL - 60, SOL, y) * .4;
      let c = bord === 0 ? C.n1 : craie(x, y, lum(x, y), bx * 5 + rang * 11 + P.x0, bord, humide);
      // arête : clair à gauche (lanterne), ombre à droite
      if (x === P.x0 + 1) c = PAL.teinter(c, C.c7, .25, x, y);
      if (x > P.x1 - 3) c = PAL.teinter(c, C.n0, .4, x, y);
      t.px[y * W + x] = c;
    }
  }
  // ombre portée du pilier sur le mur
  for (let y = IMPOSTE + 10; y < SOL; y++) for (let x = P.x1 + 1; x < P.x1 + 7; x++) t.teinte(x, y, PAL, C.n0, .45 - (x - P.x1) * .06);
}
// Un maroilles posé sur sa planche, (x, ybas) ; renvoie sa largeur.
function maroilles(t, x, yb, age, l) {
  const w = 17, h = 9;
  // couleur de la croûte selon l'âge : orangé clair jeune, rouge brique vieux
  const base = [[236, 140, 52], [222, 112, 34], [200, 88, 26], [172, 66, 20]][age];
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const X = x + i, Y = yb - h + j;
    if ((j === 0 || j === h - 1) && (i === 0 || i === w - 1)) continue;      // coins arrondis
    let k;
    if (j === 0) k = 1.45;                 // arête du dessus, mouillée
    else if (j < 3) k = 1.22;              // dessus
    else if (j === 3) k = .78;             // cassure dessus / flanc
    else k = 1 - (j - 4) * .07;            // flanc
    // empreinte quadrillée des claies sur la croûte
    if (j > 3 && (i % 4 === 1)) k -= .1;
    k += (hacher(X, Y, 16) - .5) * .1 + (i < 4 ? .06 : i > w - 4 ? -.1 : 0);
    const [r, g, b] = eclairer(base[0] * k, base[1] * k, base[2] * k, l * 1.1 + .08);
    let c = CROUTE.tramer(r, g, b, X, Y, 2);
    if (i === 0 || i === w - 1 || j === h - 1) c = C.o0;
    t.pt(X, Y, c);
  }
  // reflet humide de la croûte
  if (l > .35) { t.hl(x + 3, x + 5, yb - 8, C.o5); t.pt(x + 2, yb - 4, C.o4); }
  // un fromage entamé : la pâte crème, coin coupé
  if (hacher(x, yb, 17) < .14) {
    balayerPoly([[x + w - 7, yb - 9], [x + w, yb - 9], [x + w, yb - 1]], (y, a, b) => { for (let xx = a; xx <= b; xx++) t.pt(xx, y, 0); });
    balayerPoly([[x + w - 7, yb - 9], [x + w - 1, yb - 9], [x + w - 1, yb - 2]], (y, a, b) => t.hl(a, b, y, y < yb - 7 ? C.q2 : C.q1));
    t.ligne(x + w - 7, yb - 9, x + w - 1, yb - 2, C.o2);
  }
  // la claie de paille sous le fromage
  t.hl(x - 1, x + w, yb, C.h5);
  return w;
}
function niche(t, N, i) {
  const cx = (N.x0 + N.x1) / 2, r = (N.x1 - N.x0) / 2, ya = IMPOSTE + 18 + r * .35;
  const dans = (x, y) => y >= ya ? x >= N.x0 && x <= N.x1 : ((x - cx) / r) ** 2 + ((y - ya) / (r * .35)) ** 2 <= 1;
  // fond de la niche : brique plus sombre, en retrait
  for (let y = IMPOSTE + 16; y < SOL - 16; y++) for (let x = N.x0; x <= N.x1; x++) {
    if (!dans(x, y)) continue;
    const rang = Math.floor(y / 7), py = y % 7, dec = (rang & 1) * 10;
    const bx = Math.floor((x + dec) / 20), px = (x + dec) % 20;
    let c = brique(x, y, px, py, 20, 7, bx * 7 + rang + i * 99, lum(x, y) * .32, .6);
    // ombre de l'arc en haut et sur les côtés
    const dbord = Math.min(x - N.x0, N.x1 - x);
    if (dbord < 10) c = PAL.teinter(c, C.n0, .5 * (1 - dbord / 10), x, y);
    t.px[y * W + x] = c;
  }
  // claveaux de l'arc : craie et brique alternées
  for (let a = 0; a <= Math.PI; a += .004) {
    for (let e = 0; e < 9; e++) {
      const x = Math.round(cx - Math.cos(a) * (r + e)), y = Math.round(ya - Math.sin(a) * (r * .35 + e));
      const seg = Math.floor(a / Math.PI * 13);
      const bord = e === 0 || e === 8 || Math.abs((a / Math.PI * 13) % 1) < .03;
      t.pt(x, y, bord ? C.n1 : seg & 1 ? brique(x, y, 3, 3, 10, 8, seg, lum(x, y), .3) : craie(x, y, lum(x, y), seg + i, 5, .2));
    }
  }
  // tablette basse de la niche
  zone(t, N.x0 - 4, SOL - 16, N.x1 + 4, SOL - 10, (x, y) => y === SOL - 16 ? C.c5 : y === SOL - 10 ? C.n1 : craie(x, y, lum(x, y), 3, 3, .4));
  // étagères de hêtre
  const montants = [N.x0 + 4, Math.round(cx) - 1, N.x1 - 6];
  for (const mx of montants) zone(t, mx, ya - 4, mx + 3, SOL - 17, (x, y) => x === mx + 3 ? C.n1 : HETRE.tramer(...eclairer(x === mx ? 210 : 170, 150, 100, lum(x, y) * .9), x, y, 2));
  const niveaux = [];
  for (let y = Math.round(ya) + 8; y < SOL - 30; y += 32) niveaux.push(y);
  niveaux.push(SOL - 17);
  for (const yp of niveaux) {
    // fromages sur la planche
    let x = N.x0 + 9;
    while (x < N.x1 - 22) {
      if (montants.some(m => x + 18 >= m && x <= m + 4)) { x += 4; continue; }
      const h = hacher(x, yp, 18);
      if (h < .1) { x += 10; continue; }                // une place vide
      const age = Math.floor(hacher(x, yp, 19) * 4);
      const l = lum(x, yp - 4) * .9;
      maroilles(t, x, yp, age, l);
      if (hacher(x, yp, 20) < .25 && yp - 20 > ya) maroilles(t, x + 1, yp - 10, Math.min(3, age + 1), l * .95);   // pile de deux
      x += 20;
    }
    if (yp !== SOL - 17) zone(t, N.x0 + 2, yp, N.x1 - 2, yp + 3, (x, y) => {
      if (y === yp + 3) return C.n1;
      const v = y === yp ? 230 : 180;
      const [r, g, b] = eclairer(v, v * .74, v * .48, lum(x, y) * .9);
      return HETRE.tramer(r, g, b + (fbm(x * .1, y, 2, 21) - .5) * 20, x, y, 2);
    });
    // ombre sous la planche
    for (let x = N.x0 + 2; x <= N.x1 - 2; x++) for (let y = yp + 4; y < yp + 8; y++) t.teinte(x, y, PAL, C.n0, .4 - (y - yp - 4) * .08);
  }
  return niveaux;
}
function etiquette(t, x, y, s) {
  const l = largeur(s) + 5;
  zone(t, x, y, x + l, y + 8, (xx, yy) => (xx === x || yy === y || xx === x + l || yy === y + 8) ? C.h1 : C.q2);
  texte(t, s, x + 3, y + 2, 1, C.o0);
  t.pt(x + (l >> 1), y - 1, C.f3); t.pt(x + (l >> 1), y - 2, C.f3);
}

// Le sceau de l'Ordre, gravé dans un grand bloc de craie du pilier central.
const SCEAU = { x: 480, y: 136, r: 34 };
let MASQUE_SCEAU = [];
function sceau(t) {
  const { x: cx, y: cy, r } = SCEAU;
  // grand bloc lisse
  zone(t, cx - 46, cy - 46, cx + 46, cy + 64, (x, y) => {
    const bord = Math.min(x - (cx - 46), cx + 46 - x, y - (cy - 46), cy + 64 - y);
    return bord === 0 ? C.n1 : craie(x, y, lum(x, y) * 1.05 + .08, 77, bord, fbm(x * .05, y * .05, 2, 22) * .4);
  });
  const grave = [];
  const creuse = (x, y) => grave.push([x, y]);
  // anneaux
  for (let y = cy - r - 2; y <= cy + r + 2; y++) for (let x = cx - r - 2; x <= cx + r + 2; x++) {
    const d = Math.hypot(x - cx, y - cy);
    if (Math.abs(d - r) < 1.2 || Math.abs(d - r + 5) < .8) creuse(x, y);
    // graduations entre les deux anneaux
    const a = Math.atan2(y - cy, x - cx);
    if (d > r - 4.5 && d < r - .6 && Math.abs(((a / Math.PI * 24) % 1 + 1) % 1 - .5) < .08) creuse(x, y);
  }
  // le fromage carré au centre, et les quatre emblèmes autour
  for (let i = -10; i <= 10; i++) { creuse(cx + i, cy - 10); creuse(cx + i, cy + 10); creuse(cx - 10, cy + i); creuse(cx + 10, cy + i); }
  for (let i = -6; i <= 6; i += 3) for (let j = -6; j <= 6; j += 4) creuse(cx + i, cy + j);
  // chope (haut)
  for (let j = 0; j < 9; j++) { creuse(cx - 4, cy - 26 + j); creuse(cx + 3, cy - 26 + j); }
  for (let i = -4; i <= 3; i++) { creuse(cx + i, cy - 18); creuse(cx + i, cy - 27); }
  creuse(cx + 4, cy - 24); creuse(cx + 5, cy - 23); creuse(cx + 5, cy - 22); creuse(cx + 4, cy - 21);
  // ballon (droite)
  for (let a = 0; a < 6.28; a += .2) creuse(Math.round(cx + 22 + Math.cos(a) * 5), Math.round(cy + Math.sin(a) * 5));
  creuse(cx + 22, cy); creuse(cx + 21, cy - 1); creuse(cx + 23, cy + 1);
  // fricadelle (bas)
  for (let i = -6; i <= 6; i++) { creuse(cx + i, cy + 19); creuse(cx + i, cy + 24); }
  creuse(cx - 7, cy + 20); creuse(cx - 8, cy + 21); creuse(cx - 8, cy + 22); creuse(cx - 7, cy + 23);
  creuse(cx + 7, cy + 20); creuse(cx + 8, cy + 21); creuse(cx + 8, cy + 22); creuse(cx + 7, cy + 23);
  // fromage (gauche)
  for (let i = -4; i <= 4; i++) { creuse(cx - 22 + i, cy - 4); creuse(cx - 22 + i, cy + 4); creuse(cx - 26, cy + i); creuse(cx - 18, cy + i); }
  // gravure : creux sombre, arête claire en bas à droite
  for (const [x, y] of grave) { t.pt(x + 1, y + 1, C.c6); }
  for (const [x, y] of grave) { t.pt(x, y, C.c1); }
  MASQUE_SCEAU = grave;
  // inscription
  ['ORDRE DES', 'GARDIENS', 'ETERNELS'].forEach((s, j) => {
    const x = cx - (largeur(s) >> 1), y = cy + r + 8 + j * 7;
    glyphes3x5(s, (gx, gy) => { t.pt(x + gx + 1, y + gy + 1, C.c6); t.pt(x + gx, y + gy, C.c1); });
  });
}
// L'escalier qui remonte, la sortie.
function escalier(t) {
  const E = ESCALIER, cx = (E.x0 + E.x1) / 2, r = (E.x1 - E.x0) / 2, ya = E.y0 + 26;
  const dans = (x, y) => y >= ya ? x >= E.x0 && x <= E.x1 : ((x - cx) / r) ** 2 + ((y - ya) / 26) ** 2 <= 1;
  for (let y = E.y0; y < SOL; y++) for (let x = E.x0; x <= E.x1; x++) {
    if (!dans(x, y)) continue;
    // marches qui montent vers la droite et s'enfoncent dans le noir
    const pas = 12, hm = 7;
    const k = Math.floor((x - E.x0) / pas);
    const nez = SOL - 4 - k * hm;
    const fond = lisse(E.x0, E.x1, x);
    let c;
    if (y >= nez) {
      const dy = y - nez;
      const v = (dy === 0 ? 200 : dy < 2 ? 140 : 84) * (1 - fond * .55);
      const l = lum(x, y) + .3;
      const [r, g, b] = eclairer(v, v * .96, v * .82, l);
      c = CRAIE.tramer(r, g, b, x, y, 2);
      if ((x - E.x0) % pas === 0) c = C.n1;
    } else {
      // mur latéral de la cage d'escalier
      const v = (40 - fond * 30) + fbm(x * .1, y * .1, 2, 23) * 14;
      const [r, g, b] = eclairer(v * 1.6, v * .9, v * .7, lum(x, y));
      c = BRIQUE.tramer(r, g, b, x, y, 2);
      if (y < ya + 30 && x > E.x1 - 30) c = PAL.teinter(c, C.n0, .6, x, y);
    }
    t.px[y * W + x] = c;
  }
  // lueur tout en haut : la porte du dessus, entrouverte
  zone(t, E.x1 - 20, E.y0 + 8, E.x1 - 12, ya + 22, (x, y) => (x === E.x1 - 20 ? C.l1 : (y & 1) ? C.l2 : C.l1));
  // encadrement de craie et clé de voûte
  for (let a = 0; a <= Math.PI; a += .004) for (let e = 0; e < 8; e++) {
    const x = Math.round(cx - Math.cos(a) * (r + e)), y = Math.round(ya - Math.sin(a) * (26 + e));
    const seg = Math.floor(a / Math.PI * 9);
    const bord = e === 0 || e === 7 || Math.abs((a / Math.PI * 9) % 1) < .04;
    t.pt(x, y, bord ? C.n1 : craie(x, y, lum(x, y), seg + 50, e === 1 ? 1 : 4, .2));
  }
  for (const xs of [E.x0 - 8, E.x1 + 1]) zone(t, xs, ya, xs + 7, SOL - 1, (x, y) => {
    const b = Math.min(x - xs, xs + 7 - x, (y - ya) % 16 === 0 ? 0 : 9);
    return b === 0 ? C.n1 : craie(x, y, lum(x, y), Math.floor((y - ya) / 16) + xs, b, lisse(SOL - 60, SOL, y) * .5);
  });
  // rampe de fer
  for (let x = E.x0 + 8; x < E.x1 - 8; x++) {
    const y = Math.round(SOL - 38 - (x - E.x0 - 8) * (7 / 12));
    t.pt(x, y, C.f3); t.pt(x, y + 1, C.f1);
    if ((x - E.x0) % 24 === 8) t.vl(x, y + 2, Math.round(SOL - 4 - Math.floor((x - E.x0) / 12) * 7), C.f2);
  }
  // panneau de bois : « PAR ICHI ▲ »
  const s = 'PAR ICHI', l = largeur(s);
  zone(t, E.x0 - 26, ya - 6, E.x0 - 26 + l + 12, ya + 6, (x, y) => (x === E.x0 - 26 || y === ya - 6 || y === ya + 6 || x === E.x0 - 26 + l + 12) ? C.h0 : HETRE.tramer(...eclairer(160, 110, 60, lum(x, y) + .2), x, y, 2));
  texte(t, s, E.x0 - 22, ya - 2, 1, C.n1);
  balayerPoly([[E.x0 - 22 + l + 2, ya + 2], [E.x0 - 22 + l + 5, ya - 3], [E.x0 - 22 + l + 8, ya + 2]], (y, a, b) => t.hl(a, b, y, C.n1));
}

// ---------------------------------------------------------------------------
// Chaînes, lanternes
// ---------------------------------------------------------------------------
function chaine(t, x, y0, y1) {
  for (let y = y0; y < y1; y++) {
    const k = (y - y0) % 6;
    if (k < 4) { t.pt(x - 1, y, k === 0 || k === 3 ? C.f2 : C.f3); t.pt(x + 1, y, C.f1); if (k === 0 || k === 3) t.pt(x, y, C.f2); }
    else t.pt(x, y, C.f3);
  }
}
function lanterne(t, L) {
  if (L.type === 'chaine') chaine(t, L.x, 0, L.y - 14);
  else {
    // potence de fer forgé
    t.hl(L.x - 14, L.x, L.y - 16, C.f2); t.hl(L.x - 14, L.x, L.y - 15, C.f0);
    t.ligne(L.x - 14, L.y - 6, L.x - 4, L.y - 15, C.f2);
    t.vl(L.x - 15, L.y - 18, L.y - 4, C.f1);
    t.vl(L.x, L.y - 15, L.y - 13, C.f3);
  }
  // chapeau, cage, vitres, bougie
  balayerPoly([[L.x - 7, L.y - 8], [L.x, L.y - 14], [L.x + 7, L.y - 8]], (y, a, b) => { t.hl(a, b, y, C.f1); t.pt(a, y, C.f3); });
  t.hl(L.x - 1, L.x + 1, L.y - 15, C.f3);
  zone(t, L.x - 6, L.y - 8, L.x + 6, L.y + 8, (x, y) => {
    if (x === L.x - 6 || x === L.x + 6 || x === L.x || y === L.y - 8 || y === L.y + 8) return C.f1;
    const d = Math.hypot(x - L.x, y - L.y - 1);
    return d < 3 ? C.l3 : d < 5 ? C.l2 : C.l1;
  });
  t.hl(L.x - 7, L.x + 7, L.y + 9, C.f2); t.hl(L.x - 5, L.x + 5, L.y + 10, C.f0);
  t.vl(L.x, L.y + 1, L.y + 6, C.q2);
}
function halo(t, L) {
  for (let y = L.y - 60; y < L.y + 70; y++) for (let x = L.x - 70; x <= L.x + 70; x++) {
    const d = Math.hypot(x - L.x, (y - L.y) * 1.1);
    if (d < 8) continue;
    t.teinte(x, y, PAL, C.l2, .5 * Math.exp(-d * d / (2 * 24 * 24)));
  }
}

// ---------------------------------------------------------------------------
// Le sol : dalles de grès, flaques
// ---------------------------------------------------------------------------
const VY = -520, BU = 17.2, AV = 26000;
const FLAQUES = [{ x: 330, y: 330, rx: 60, ry: 9 }, { x: 640, y: 312, rx: 46, ry: 7 }, { x: 180, y: 470, rx: 70, ry: 12 }, { x: 760, y: 500, rx: 64, ry: 11 }, { x: 470, y: 404, rx: 34, ry: 6 }];
function sol(t) {
  for (let y = SOL; y < H; y++) {
    const d = y - VY, z = AV / d, pu = d / BU, pz = d * d / AV;
    for (let x = 0; x < W; x++) {
      const u = (x - 480) * BU / d + 200;
      // rangs de dalles de largeur variable, décalés
      const rang = Math.floor(z * .9), fz = z * .9 - rang;
      const larg = 1.3 + hacher(rang, 0, 30) * .8;
      const uu = u + hacher(rang, 1, 30) * 3;
      const iu = Math.floor(uu / larg), fu = uu / larg - iu;
      const id = iu * 131 + rang;
      const joint = fu * pu * larg < 1.5 || fz * pz / .9 < 1.4;
      const l = lumSol(x, y);
      let c;
      if (joint) {
        const v = 24;
        c = (hacher(x, y >> 1, 31) < .3 && l < .5) ? C.v1 : DALLE.tramer(v * l * 2, v * l * 1.8, v * l * 1.5, x, y, 2);
      } else {
        // une dalle : un ton propre, usée et bombée au milieu, arête claire
        const h = hacher(id, 2, 32);
        let v = 96 + (h - .5) * 36 + (fbm(u * 2, z * 2, 3, 33) - .5) * 30;
        if (fz > .9) v += 12;
        if (fu < .06) v -= 14;
        const [r, g, b] = eclairer(v, v * .9, v * .76, l);
        c = DALLE.tramer(r, g, b, x, y, 2.4);
      }
      t.px[y * W + x] = c;
    }
  }
  // flaques : eau sombre, reflet des lanternes
  for (const F of FLAQUES) {
    for (let y = F.y - F.ry - 2; y <= F.y + F.ry + 2; y++) for (let x = F.x - F.rx - 4; x <= F.x + F.rx + 4; x++) {
      const dd = Math.hypot((x - F.x) / F.rx, (y - F.y) / F.ry) + (fbm(x * .06, y * .2, 2, 35) - .5) * .5;
      if (dd > 1) continue;
      const i = y * W + x;
      if (dd > .88) { t.px[i] = PAL.teinter(t.px[i], C.n0, .5, x, y); continue; }
      // eau noire qui renvoie le mur ; reflet des lanternes en traînée verticale
      let v = 30 + (1 - dd) * 16 + (bruit(x * .3, y * .9, 36) - .5) * 8;
      t.px[i] = EAU.tramer(v * .7, v, v * 1.1, x, y, 2);
      for (const L of LANTERNES) {
        const e = Math.exp(-((x - L.x) ** 2) / (2 * 5 * 5)) * lisse(L.x - 160, L.x, x) * (1 - lisse(L.x, L.x + 160, x));
        const prox = Math.exp(-((F.x - L.x) ** 2) / (2 * 120 * 120));
        if (e * prox > .05 && ((y + (x >> 1)) & 1)) t.px[i] = PAL.teinter(t.px[i], C.l2, e * prox * .9, x, y);
      }
    }
    t.hl(F.x - (F.rx >> 1), F.x - (F.rx >> 2), F.y - F.ry + 2, C.e4);
  }
  // bouche d'égout en fonte au milieu, d'où monte l'odeur
  balayerEllipse(480, 468, 30, 7, (y, x0, x1) => { for (let x = x0; x <= x1; x++) t.pt(x, y, C.f0); });
  balayerEllipse(480, 468, 27, 6, (y, x0, x1) => { for (let x = x0; x <= x1; x++) t.pt(x, y, ((x - 480) % 5 === 0 || y === 468) ? C.n0 : y < 466 ? C.f3 : C.f2); });
  balayerEllipse(480, 468, 8, 2, (y, x0, x1) => { for (let x = x0; x <= x1; x++) t.pt(x, y, C.v1); });
  // brins de paille tombés des claies
  for (let k = 0; k < 120; k++) {
    const x = Math.floor(hacher(k, 1, 37) * W), y = SOL + 4 + Math.floor(hacher(k, 2, 37) ** 2 * 120);
    const c = hacher(k, 3, 37) < .5 ? C.h4 : C.h3;
    t.pt(x, y, c); t.pt(x + 1, y + (k & 1 ? 1 : 0), c); if (k % 3 === 0) t.pt(x + 2, y + (k & 1 ? 1 : 0), C.h2);
  }
  // ombre au pied du mur
  for (let y = SOL; y < SOL + 10; y++) for (let x = 0; x < W; x++) t.teinte(x, y, PAL, C.n0, .55 - (y - SOL) * .05);
}

// ---------------------------------------------------------------------------
// Fond fixe
// ---------------------------------------------------------------------------
let FOND = null, SOMBRES = null, BRUME = null;
const BL = 256, BH = 96;
function peindreFond() {
  const t = new Toile(W, H);
  voute(t);
  mur(t);
  sol(t);
  NICHES.forEach((N, i) => niche(t, N, i));
  for (const P of PILIERS) pilier(t, P);
  sceau(t);
  escalier(t);
  // étiquettes pendues aux étagères
  etiquette(t, 40, 196, '1000 ANS');
  etiquette(t, 300, 228, 'NE PAS TOUQUER');
  etiquette(t, 600, 164, 'AFFINE');
  etiquette(t, 640, 260, "CH'EST MUR");
  // inscriptions à la craie sur les piliers
  texte(t, "ICHI CH'EST", 195, 230, 1, C.c6);
  texte(t, "L'NORD", 203, 238, 1, C.c6);
  for (let k = 0; k < 7; k++) t.vl(726 + k * 4, 228, 236, C.c6);
  t.ligne(724, 234, 752, 230, C.c6);
  texte(t, 'DEFINDU', 727, 244, 1, C.c5);
  texte(t, "D'INTRER", 726, 252, 1, C.c5);
  // chaînes qui pendent de la voûte
  for (const [x, y1] of [[120, 92], [290, 60], [528, 40], [690, 82], [900, 56]]) {
    chaine(t, x, 0, y1);
    t.pt(x, y1, C.f3); t.pt(x + 1, y1 + 1, C.f3); t.pt(x + 1, y1 + 2, C.f2); t.pt(x, y1 + 3, C.f3);
  }
  for (const L of LANTERNES) halo(t, L);
  for (const L of LANTERNES) lanterne(t, L);
  // vignettage
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const dx = (x - 480) / 480, dy = (y - 300) / 300;
    const k = (dx * dx * .7 + dy * dy * .5) - .35;
    if (k > 0) t.teinte(x, y, PAL, C.n0, k * .8);
  }
  // versions atténuées autour de chaque lanterne, pour le vacillement
  SOMBRES = LANTERNES.map(L => {
    const idx = [], col = [];
    for (let y = Math.max(0, L.y - 70); y < Math.min(H, L.y + 110); y++) for (let x = Math.max(0, L.x - 90); x <= Math.min(W - 1, L.x + 90); x++) {
      const d = Math.hypot(x - L.x, (y - L.y) * .9);
      const k = .45 * Math.exp(-d * d / (2 * 45 * 45));
      if (k < .08 || d < 9) continue;
      const i = y * W + x;
      idx.push(i); col.push(PAL.teinter(t.px[i], C.n0, k, x, y));
    }
    return [Uint32Array.from(idx), Uint32Array.from(col)];
  });
  // brume : une texture de bruit qui se répète, balayée à chaque image
  BRUME = new Float32Array(BL * BH);
  for (let y = 0; y < BH; y++) for (let x = 0; x < BL; x++) {
    // bruit périodique : on mélange les bords
    const a = fbm(x * .03, y * .07, 4, 40), b = fbm((x - BL) * .03, y * .07, 4, 40);
    const k = x / BL;
    BRUME[y * BL + x] = a * (1 - k) + b * k;
  }
  FOND = t;
}

// ---------------------------------------------------------------------------
// Ce qui bouge
// ---------------------------------------------------------------------------
const GOUTTES = [[268, 330], [640, 312], [172, 470], [770, 500], [470, 404], [356, 330]];
export function creer() {
  if (!FOND) peindreFond();
  const t = new Toile(W, H);

  function image(temps) {
    t.copier(FOND);

    // Lanternes : la flamme danse, et de temps en temps la lumière baisse.
    LANTERNES.forEach((L, i) => {
      const n = Math.floor(temps * 12);
      const baisse = hacher(n, i, 50) < .06;
      if (baisse) { const [idx, col] = SOMBRES[i]; for (let k = 0; k < idx.length; k++) t.px[idx[k]] = col[k]; }
      const hf = 3 + Math.round(hacher(n, i, 51) * 2) - (baisse ? 2 : 0);
      const dx = Math.round(Math.sin(temps * 9 + i) * .7);
      for (let j = 0; j < hf; j++) t.pt(L.x + (j > 1 ? dx : 0), L.y - j, j === 0 ? C.l4 : j < hf - 1 ? C.l3 : C.l2);
    });

    // Le sceau luit faiblement, d'un vert d'odeur, en respirant.
    const sv = .22 + Math.sin(temps * 1.3) * .14;
    if (sv > .12) for (let k = 0; k < MASQUE_SCEAU.length; k += 1) { const [x, y] = MASQUE_SCEAU[k]; t.teinte(x, y, PAL, C.v4, sv); }

    // Gouttes qui tombent de la voûte jusque dans les flaques.
    GOUTTES.forEach(([gx, gy], i) => {
      const per = 1.6 + hacher(i, 1, 60) * 1.4;
      const ph = (temps + hacher(i, 2, 60) * per) % per;
      const chute = .55;
      // la goutte part du haut de l'image (la voûte au-dessus de nous)
      if (ph < chute) {
        const k = ph / chute, y = Math.round(k * k * gy);
        t.pt(gx, y, C.e4); t.pt(gx, y - 1, C.e3); t.pt(gx, y - 2, C.e2);
      } else if (ph < chute + .45) {
        // ronds dans l'eau
        const k = (ph - chute) / .45;
        const r1 = 2 + k * 12, r2 = k * 7;
        for (const [rr, a] of [[r1, .6 * (1 - k)], [r2, .5 * (1 - k)]]) {
          if (rr < 1) continue;
          for (let s = 0; s < 6.28; s += 1.5 / rr) t.teinte(Math.round(gx + Math.cos(s) * rr), Math.round(gy + Math.sin(s) * rr * .28), PAL, C.e4, a);
        }
        if (k < .3) { t.pt(gx, gy - 2 - Math.round(k * 10), C.e4); t.pt(gx - 2, gy - 1 - Math.round(k * 6), C.e3); t.pt(gx + 2, gy - 1 - Math.round(k * 6), C.e3); }
      }
    });

    // Brume verte : dense contre le mur et au premier plan, très légère au
    // milieu où l'on se bat. Deux couches qui glissent en sens contraires.
    const o1 = Math.floor(temps * 9), o2 = Math.floor(temps * -6);
    const bandes = [[SOL - 26, SOL + 46, 1], [H - 56, H - 1, 1]];
    for (const [ya, yb] of bandes) {
      for (let y = ya; y <= yb; y++) {
        const dens = ya < 400 ? (y < SOL ? lisse(SOL - 26, SOL + 4, y) : 1 - lisse(SOL + 8, SOL + 46, y)) : lisse(H - 56, H - 4, y) * .7;
        if (dens < .05) continue;
        const ondule = Math.round(Math.sin(y * .09 + temps * .8) * 4);
        const ry = ((y + ondule) % BH + BH) % BH, ry2 = ((y * 2 + 17) % BH + BH) % BH;
        const seuil = .58 - dens * .16;
        for (let x = 0; x < W; x++) {
          const v = (BRUME[ry * BL + ((x + o1) & 255)] + BRUME[ry2 * BL + ((x + o2 + 91) & 255)]) * .5;
          if (v > seuil) t.teinte(x, y, PAL, C.v4, Math.min(.36, (v - seuil) * 2.4) * dens);
        }
      }
    }
    // volutes qui montent des niches à fromages
    for (let k = 0; k < 10; k++) {
      const N = NICHES[k % 3];
      const x0 = N.x0 + 20 + hacher(k, 1, 61) * (N.x1 - N.x0 - 40);
      const age = (temps * .25 + hacher(k, 2, 61)) % 1;
      const y = SOL - 18 - age * 120, x = x0 + Math.sin(age * 7 + k) * 8;
      const a = .35 * Math.sin(age * Math.PI);
      for (let j = 0; j < 14; j++) {
        const xx = Math.round(x + Math.sin(j * .5 + temps * 2 + k) * 2), yy = Math.round(y + j);
        t.teinte(xx, yy, PAL, C.v4, a * (1 - j / 14)); t.teinte(xx + 1, yy, PAL, C.v3, a * .6 * (1 - j / 14));
      }
    }

    // Deux mouches qui tournent autour des maroilles.
    for (let m = 0; m < 2; m++) {
      const N = NICHES[m === 0 ? 1 : 2];
      const cx = (N.x0 + N.x1) / 2, cy = 190;
      const x = Math.round(cx + Math.sin(temps * (2.3 + m * .7) + m) * 50 + Math.sin(temps * 7.1 + m * 3) * 9);
      const y = Math.round(cy + Math.sin(temps * (3.1 + m * .4)) * 30 + Math.cos(temps * 8.3 + m) * 5);
      t.pt(x, y, C.n0); t.pt(x + 1, y, C.n0);
      const aile = Math.floor(temps * 30 + m) & 1;
      t.pt(x + aile, y - 1, C.c4); t.pt(x + 1 - aile, y - 1, C.c3);
    }
    return t;
  }
  return { image };
}
