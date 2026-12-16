// ---------------------------------------------------------------------------
// CAVES D'AFFINAGE — repaire du Gardien du MAROILLES. Chapitre 2, salle 5.
// Pixel art HD, même moteur que les terrains du versus.
// Deux écrans et demi de large (2400 × 600) : la caméra suit le héros vers la
// droite. On arrive par la vieille galerie de mine, on passe sous l'arche, on
// traverse les caves et on ressort par l'escalier.
//
//   x 0–1380     « LA GALERIE D'ROULAGE » (voir plus bas, LA GALERIE) ;
//   x 1380–1452  la grande ARCHE de craie et de brique, mine → caves ;
//   x 1440–2400  les caves d'origine, décalées de OX = 1440 : niches à
//                maroilles, sceau de l'Ordre, escalier (la SORTIE).
//
// LA GALERIE, plan horizontal :
//   x 0–170      l'entrée dans le noir, le panneau « GALERIE D'ROULAGE »,
//                l'eau qui suinte de la roche ;
//   x 177–347    le PUITS de la fosse 9 : cuvelage, guides, la cage qui
//                oscille au bout de son câble, la barrière de recette ;
//   x 420–700    le panneau émaillé « DÉFENSE D'FUMER — GRISOU », trois
//                berlines pleines arrêtées sur la voie de garage ;
//   x 790–930    le tableau de la lampisterie (taillettes de laiton, il en
//                manque trois…) ;
//   x 940–1200   l'écurie abandonnée des chevaux du fond (BIJOU, CADET) ;
//   x 1200–1380  la roche qui pleure, le tas d'étançons, le butoir ;
//   au sol, de x 0 à 1362 : la VOIE des berlines (rails + traverses), y ≈ 430.
// VUE de la galerie : sans point de fuite (la caméra défile) : chapeaux du
// boisage qui s'élargissent vers nous au plafond, sol de terre noire dont la
// texture s'élargit vers nous, traverses aux bords verticaux.
// LUMIÈRE de la galerie : cinq lampes de mineur à flamme (orange chaud, halo
// court), le noir bleuté du charbon entre elles ; vers l'arche, l'ombre
// verdit (l'odeur du maroilles) et la lumière rejoint celle des caves.
// MATIÈRES de la galerie : schiste feuilleté, veine de charbon luisante,
// bois de boisage enfumé (montants, chapeaux, garnissage), fer et rouille
// (rails, berlines, cage), laiton (lampes, taillettes), tôle émaillée,
// terre noire, eau.
// CE QUI BOUGE dans la galerie : les flammes qui dansent et baissent, la cage
// qui balance, les gouttes, la poussière de charbon dans la lumière, la roue
// de la berline renversée qui tourne encore, la brume verte qui déborde de
// l'arche.
//
// LES CAVES — LA LUMIÈRE, déclarée d'abord : sous terre, pas un rayon du jour. Cinq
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

// ---------------------------------------------------------------------------
// Ce dont le jeu se sert (BORNES, OBSTACLES, RAILS_Y : les PIEDS des persos ;
// SORTIE : le centre du perso, les pieds sont 48 px plus bas).
// ---------------------------------------------------------------------------
export const LARGEUR = 2400;
export const OX = 1440;                      // décalage des caves d'origine
export const BORNES = [40, 298, 2360, 588];
export const SORTIE = [2270, 236, 2380, 262];
export const RAILS_Y = 430;                  // milieu de la voie (pieds)
export const RAILS = [0, 1362];              // étendue de la voie, butoir à droite
export const PUITS = 262;                    // milieu du puits et de sa cage
export const ARCHE = [1380, 1452];           // l'arche mine → caves
export const OBSTACLES = [
  [1188, 324, 1292, 348],   // le tas d'étançons, contre la roche
  [818, 506, 936, 542]      // la berline renversée et son charbon
];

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
  // l'arche de la galerie déborde ici de quelques pixels, la poussière de
  // charbon aussi, et la lampe de l'arche éclaire le début des caves
  raccordCaves(t);
  for (const L of LANTERNES) halo(t, L);
  for (const L of LANTERNES) lanterne(t, L);
  // vignettage (sur la salle large : plus d'assombrissement côté arche)
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const dx = x < 480 ? 0 : (x - 480) / 480, dy = (y - 300) / 300;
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
function creerCaves() {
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

// ===========================================================================
// LA GALERIE D'ROULAGE — x 0–1440, peinte dans sa propre toile, puis l'arche
// à cheval sur la jonction.
// ===========================================================================
const GW = OX;               // largeur de la toile de la galerie
const PLAF = 92;             // bas du plafond de la galerie (la longrine)

// La palette de la galerie : celle des caves (pour que l'arche et la brume se
// raccordent), plus le schiste, le bois de mine, le laiton, l'émail, la rouille.
const PALG = new Palette({
  ...PAL.def,
  k0: '#0a0b0f', k1: '#121419', k2: '#1b1e25', k3: '#272b33', k4: '#363b45', k5: '#4b515c', k6: '#6a717d', k7: '#9aa4b0',
  b0: '#1a120b', b1: '#2b1e13', b2: '#40301e', b3: '#58422a', b4: '#755836', b5: '#957147',
  j0: '#2e2006', j1: '#5a4410', j2: '#8a6c20', j3: '#c4a040', j4: '#ecd27a',
  a1: '#10285a', a2: '#1e4690', a3: '#3468b8',
  m1: '#5a120e', m2: '#961f17', m3: '#c8392a',
  u1: '#3e1e0e', u2: '#6a3416', u3: '#965024'
});
const G = PALG.c;
const SCHISTE = PALG.sous(['n0', 'k0', 'k1', 'k2', 'k3', 'k4', 'k5', 'k6', 'k7', 'l1', 'l2']);
const BOIS = PALG.sous(['n0', 'b0', 'b1', 'b2', 'b3', 'b4', 'b5', 'l1', 'l2']);
const BOUT = PALG.sous(['n0', 'b0', 'b1', 'b2', 'h2', 'h3', 'h4', 'h5']);
const FER = PALG.sous(['n0', 'f0', 'f1', 'f2', 'f3', 'f4', 'u1', 'u2', 'u3', 'l2', 'l3']);
const TERRE = PALG.sous(['n0', 'k0', 'k1', 'k2', 'k3', 'k4', 's1', 's2', 's3', 'l1']);
const LAITON = PALG.sous(['n0', 'j0', 'j1', 'j2', 'j3', 'j4']);
const CHARBON = PALG.sous(['n0', 'k0', 'k1', 'k2', 'k3', 'k5', 'k7', 'l2', 'l3']);
const EMAIL_R = PALG.sous(['n0', 'm1', 'm2', 'm3', 'c5', 'c7']);
const EMAIL_B = PALG.sous(['n0', 'a1', 'a2', 'a3', 'c5', 'c7']);
const EAUG = PALG.sous(['n0', 'k0', 'e1', 'e2', 'e3', 'e4', 'l2', 'l3']);

// ---------------------------------------------------------------------------
// La lumière de la galerie : cinq lampes de mineur, halo court, noir entre.
// ---------------------------------------------------------------------------
const LAMPES = [
  { x: 356, y: 152, pose: 'poteau' },   // au montant du puits
  { x: 612, y: 126, pose: 'longrine' }, // au-dessus des berlines
  { x: 924, y: 150, pose: 'poteau' },   // la lampe de la lampisterie
  { x: 1079, y: 124, pose: 'longrine' },// entre les deux stalles
  { x: 1418, y: 170, pose: 'poteau' }   // sur le jambage de l'arche
];
function lumG(x, y) {
  let l = .07 + .07 * lisse(1100, 1440, x);
  for (const L of LAMPES) {
    const dx = x - L.x;
    if (dx > 260 || dx < -260) continue;
    const dy = (y - L.y) * (y > L.y ? .8 : 1.2);
    l += .95 * Math.exp(-(dx * dx + dy * dy) / (2 * 68 * 68));
  }
  for (const L of LANTERNES) {
    const dx = x - OX - L.x;
    if (dx > 380 || dx < -380) continue;
    const dy = (y - L.y) * (y > L.y ? .8 : 1.2);
    l += .78 * Math.exp(-(dx * dx + dy * dy) / (2 * 95 * 95));
  }
  return l;
}
function lumSolG(x, y) {
  const v = lisse(1100, 1440, x);
  let l = (.13 - (y - SOL) / 3000) * (1 - v) + (.2 - (y - SOL) / 1500) * v;
  for (const L of LAMPES) {
    const dx = (x - L.x) / 115, dy = (y - SOL - 50) / 80, dy2 = (y - SOL - 150) / 150;
    l += .36 * Math.exp(-(dx * dx + dy * dy) / 2) + .1 * Math.exp(-(dx * dx / 4 + dy2 * dy2) / 2) * (1 - v);
  }
  for (const L of LANTERNES) {
    const dx = (x - OX - L.x) / 130, dy = (y - SOL - 50) / 80;
    l += .38 * Math.exp(-(dx * dx + dy * dy) / 2);
  }
  return l;
}
// Flamme orange dans la lumière ; dans l'ombre, le noir bleuté du charbon,
// qui verdit en approchant de l'arche (c'est l'éclairage des caves à x 1440).
function eclairerG(r, g, b, l, x) {
  const o = Math.max(0, .5 - l) * 18, v = lisse(1100, 1440, x);
  return [r * l * 1.05, g * l * .86 + o * (.3 + .7 * v), b * l * .62 + o * (.9 - .5 * v)];
}

// ---------------------------------------------------------------------------
// Outils (sur une toile de largeur quelconque)
// ---------------------------------------------------------------------------
function zoneG(t, x0, y0, x1, y1, f) {
  x0 = Math.max(0, x0 | 0); y0 = Math.max(0, y0 | 0); x1 = Math.min(t.l - 1, x1 | 0); y1 = Math.min(H - 1, y1 | 0);
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const c = f(x, y, t.px[y * t.l + x]);
    if (c) t.px[y * t.l + x] = c;
  }
}
// Un rondin de bois vu de face (montant, chapeau) : bombé, fibre, nœuds.
function bois(x, y, nx, l, graine, fibre) {
  const bombe = .5 + .62 * Math.sin(Math.PI * nx) - nx * .18;
  let v = 104 * bombe + (fbm(fibre ? x * .9 : x * .05, fibre ? y * .05 : y * .9, 2, graine) - .5) * 34;
  if (hacher(x >> 2, y >> 3, graine + 1) < .03) v -= 30;        // nœud, gerce
  const [r, g, b] = eclairerG(v, v * .74, v * .52, l, x);
  return BOIS.tramer(r, g, b, x, y, 2.2);
}

// ---------------------------------------------------------------------------
// Le plafond bas : planches de garnissage le long de la galerie, chapeaux du
// boisage qui s'élargissent en venant vers nous.
// ---------------------------------------------------------------------------
const POTEAUX = [
  { x: 44, r: 7 }, { x: 186, r: 9 }, { x: 338, r: 9 }, { x: 420, r: 7 }, { x: 560, r: 7 },
  { x: 700, r: 7 }, { x: 790, r: 7 }, { x: 940, r: 7 }, { x: 1200, r: 7 }, { x: 1336, r: 7 }
];
function plafondG(t) {
  for (let y = 0; y < PLAF; y++) {
    const s = (PLAF - y) / PLAF;
    const a = Math.pow(s, .8) * 8, rang = Math.floor(a), fr = a - rang;
    const hb = Math.max(3, Math.round(4 + rang * 1.5));
    const py = Math.floor((1 - fr) * hb);
    const lp = 70 + hacher(rang, 3, 81) * 70, dec = hacher(rang, 4, 81) * 100;
    for (let x = 0; x < GW; x++) {
      const k = Math.floor((x + dec) / lp), px = x + dec - k * lp;
      const l = lumG(x, y) * (.5 + s * .3);
      let c;
      if (hacher(k, rang, 82) < .12) {
        // planche tombée : le schiste du toit
        const v = 34 + (fbm(x * .1, y * .2, 2, 83) - .5) * 24;
        c = SCHISTE.tramer(...eclairerG(v * .9, v * .95, v * 1.1, l, x), x, y, 2);
      } else if (py === hb - 1 || px < 1) c = G.k0;
      else {
        let v = 88 + (hacher(k, rang, 84) - .5) * 30 + (fbm(x * .04, y * 1.3, 2, 85) - .5) * 30;
        if (py === 0) v += 16;
        c = BOIS.tramer(...eclairerG(v, v * .76, v * .55, l, x), x, y, 2.2);
      }
      if (s < .12) c = PALG.teinter(c, G.n0, .55 * (1 - s / .12), x, y);
      t.px[y * GW + x] = c;
    }
  }
  // les chapeaux (poutres en travers) au droit de chaque montant
  for (const P of POTEAUX) {
    for (let y = 0; y < PLAF; y++) {
      const s = (PLAF - y) / PLAF, e = Math.round(s * 9);
      const x0 = P.x - P.r - e, x1 = P.x + P.r + e;
      for (let x = x0; x <= x1; x++) {
        if (x < 0 || x >= GW) continue;
        const nx = (x - x0) / (x1 - x0);
        const l = (lumG(x, y) * .75 + .05) * (1 - s * .3);
        t.px[y * GW + x] = x === x0 || x === x1 ? G.n0 : bois(x, y, nx, l, 86 + P.x, false);
      }
      for (let x = x1 + 1; x < x1 + 5; x++) t.teinte(x, y, PALG, G.n0, .5 - (x - x1) * .1);
      for (let x = x0 - 3; x < x0; x++) t.teinte(x, y, PALG, G.n0, .3);
    }
  }
  // la longrine : la poutre qui court le long du mur, sous le plafond
  zoneG(t, 0, PLAF, GW - 1, PLAF + 8, (x, y) => {
    if (y === PLAF + 8) return G.n0;
    if (x % 296 === 0) return G.n0;
    const l = lumG(x, y) * .9 + .04;
    return bois(x, y, (y - PLAF) / 8 * .9 + .05, l, 87, false);
  });
  for (let x = 0; x < GW; x++) for (let y = PLAF + 9; y < PLAF + 14; y++) t.teinte(x, y, PALG, G.n0, .5 - (y - PLAF - 9) * .1);
  // clameaux de fer aux joints de la longrine
  for (let x = 296; x < GW; x += 296) { t.vl(x - 2, PLAF + 1, PLAF + 7, G.f2); t.vl(x + 2, PLAF + 1, PLAF + 7, G.f2); t.hl(x - 2, x + 2, PLAF + 3, G.f3); }
}

// ---------------------------------------------------------------------------
// La paroi : schiste feuilleté, veine de charbon, eau qui suinte.
// ---------------------------------------------------------------------------
const SUINTES = [{ x: 96, w: 26 }, { x: 1270, w: 34 }, { x: 742, w: 14 }];
function suintement(x, y) {
  let h = 0;
  for (const S of SUINTES) {
    const d = (x - S.x) / S.w;
    if (d > -2.2 && d < 2.2) h += Math.exp(-d * d * 1.5) * (fbm(x * .35, y * .015, 2, 88) > .45 ? 1 : .35);
  }
  return Math.min(1, h);
}
function veine(x) { return 196 + Math.sin(x * .011) * 8 + (fbm(x * .02, 0, 2, 76) - .5) * 16; }
function paroiG(t) {
  for (let y = PLAF + 9; y < SOL; y++) for (let x = 0; x < GW; x++) {
    const l = lumG(x, y);
    const vc = veine(x), ep = 7 + fbm(x * .03, 1, 2, 77) * 8;
    const hum = suintement(x, y);
    let v, c;
    if (Math.abs(y - vc) < ep / 2) {
      // la veine : charbon en facettes ; certaines renvoient la flamme
      const fy = Math.floor(y / 3), fx = Math.floor((x + fy * 2) / 4);
      const h = hacher(fx, fy, 78);
      v = 20 + h * 22;
      if (Math.abs(y - vc) > ep / 2 - 1) v -= 8;
      let [r, g, b] = eclairerG(v * .85, v * .9, v * 1.1, l, x);
      if (h > .93) { const k = Math.min(1, Math.max(0, l - .12) * 2.2); r += 150 * k; g += 120 * k; b += 90 * k + 10; }
      c = CHARBON.tramer(r, g, b, x, y, 2.4);
    } else {
      // schiste : strates inclinées, débitées en blocs, fissures
      const sy = y + x * .035 + (fbm(x * .008, 3.1, 2, 71) - .5) * 40;
      const band = Math.floor(sy / 10), py = sy - band * 10;
      const blocL = 26 + hacher(band, 1, 74) * 44;
      const bxx = x + hacher(band, 2, 74) * 60;
      const bk = Math.floor(bxx / blocL), pbx = bxx - bk * blocL;
      v = 70 + (hacher(band, 0, 72) - .5) * 24 + (hacher(bk, band, 79) - .5) * 16 + (fbm(x * .06, y * .14, 3, 73) - .5) * 30;
      if (py < 1) v += 18; else if (py > 9) v -= 24;
      if (pbx < 1 && hacher(bk, band, 80) < .6) v -= 28;
      v -= hum * 18;
      v -= lisse(SOL - 30, SOL, y) * 14;
      c = SCHISTE.tramer(...eclairerG(v * .9, v * .95, v * 1.1, l, x), x, y, 2.2);
    }
    t.px[y * GW + x] = c;
  }
  // l'eau qui coule : quelques filets, noirs et luisants, coupés par endroits
  for (const S of SUINTES) for (let k = 0; k < 7; k++) {
    const x = S.x + Math.round((hacher(k, S.x, 89) - .5) * S.w * 1.6);
    const y0 = PLAF + 12 + Math.floor(hacher(k, S.x, 90) * 50);
    for (let y = y0; y < SOL - 2; y++) {
      if (fbm(x * .3, y * .06, 2, 91 + k) < .4) continue;
      const l = lumG(x, y);
      const brille = (y + k * 7) % 17 === 0 && l > .25;
      t.px[y * GW + x] = brille ? G.e3 : PALG.teinter(t.px[y * GW + x], G.e1, .5, x, y);
    }
  }
  // éboulis et poussière noire au pied de la paroi
  for (let x = 0; x < GW; x++) {
    const hh = 4 + Math.floor(fbm(x * .05, 9, 2, 90) * 12);
    for (let y = SOL - hh; y < SOL; y++) {
      if (hacher(x, y, 91) < .55) continue;
      const v = 30 + hacher(x >> 1, y >> 1, 92) * 34;
      t.pt(x, y, SCHISTE.tramer(...eclairerG(v, v, v * 1.1, lumG(x, y), x), x, y, 2));
    }
  }
}

// Un montant du boisage, posé contre la paroi.
function montant(t, P) {
  const x0 = P.x - P.r, x1 = P.x + P.r;
  for (let y = PLAF + 9; y <= SOL + 1; y++) {
    for (let x = x0; x <= x1; x++) {
      const nx = (x - x0) / (x1 - x0);
      const l = lumG(x, y) * .95 + .04;
      t.px[y * GW + x] = x === x0 || x === x1 ? G.n0 : bois(x, y, nx, l, 93 + P.x, true);
    }
    for (let x = x1 + 1; x < x1 + 6; x++) t.teinte(x, y, PALG, G.n0, .45 - (x - x1) * .07);
    t.teinte(x0 - 1, y, PALG, G.n0, .35);
  }
  // la cale sous la longrine, et le pied enterré
  zoneG(t, x0 + 1, PLAF + 9, x1 - 1, PLAF + 12, (x, y) => y === PLAF + 12 ? G.b0 : bois(x, y, .5, lumG(x, y) + .1, 94, false));
  t.hl(x0 - 1, x1 + 1, SOL + 2, G.k0);
}

// ---------------------------------------------------------------------------
// Le puits de la fosse 9 : cuvelage, guides, câble, cage, barrière.
// ---------------------------------------------------------------------------
const PU = { x0: 196, x1: 328, y0: 115 };
function puitsG(t) {
  // le cuvelage : maçonnerie noire, en anneaux, à peine éclairée
  for (let y = PU.y0; y < SOL - 4; y++) for (let x = PU.x0; x <= PU.x1; x++) {
    const rang = Math.floor(y / 6), py = y % 6, dec = (rang & 1) * 9;
    const px = (x + dec) % 18;
    const l = lumG(x, y) * .32;
    let v = py === 5 || px === 17 ? 14 : 40 + (hacher(Math.floor((x + dec) / 18), rang, 95) - .5) * 16;
    const fond = 1 - Math.min(1, Math.min(x - PU.x0, PU.x1 - x) / 22);
    v *= 1 - fond * .5;
    v *= .55 + .45 * lisse(PU.y0, PU.y0 + 60, y);           // le haut se perd dans le noir
    t.px[y * GW + x] = SCHISTE.tramer(...eclairerG(v * 1.2, v * .8, v * .7, l, x), x, y, 2);
  }
  // guides de bois verticaux, et câbles-guides
  for (const gx of [206, 314]) zoneG(t, gx, PU.y0, gx + 5, SOL - 4, (x, y) => x === gx + 5 ? G.n0 : bois(x, y, (x - gx) / 5, lumG(x, y) * .7, 96, true));
  for (const gx of [218, 306]) for (let y = PU.y0; y < SOL - 4; y++) t.pt(gx, y, (y & 3) ? G.f2 : G.f3);
  // plancher de recette : tôle striée
  zoneG(t, PU.x0, SOL - 4, PU.x1, SOL + 1, (x, y) => {
    if (y === SOL - 4) return G.f3;
    const v = ((x + y * 2) % 6 < 2 ? 80 : 56);
    return FER.tramer(...eclairerG(v, v, v * 1.05, lumG(x, y), x), x, y, 2);
  });
  // le chapeau du puits et sa plaque
  zoneG(t, 175, 100, 349, 114, (x, y) => (y === 114 ? G.n0 : bois(x, y, (y - 100) / 14 * .9 + .05, lumG(x, y) * .9 + .06, 97, false)));
  for (const r of [[208, 104], [316, 104]]) { t.pt(r[0], r[1], G.f3); t.pt(r[0], r[1] + 6, G.f3); }
  plaqueEmail(t, 231, 101, 62, 17, [40, 76, 160], EMAIL_B, [{ s: 'FOSSE 9', e: 2, y: 4 }]);
}
// La cage : sprite précalculé (fer, grillage, une berline dedans).
let CAGE = null;
const CG = { x0: 220, y0: 128, l: 86, h: 158 };
function peindreCage() {
  const s = new Toile(CG.l, CG.h);
  const pose = (i, j, c) => { if (i >= 0 && j >= 0 && i < CG.l && j < CG.h) s.px[j * CG.l + i] = c; };
  const coul = (i, j, v, k) => {
    const X = CG.x0 + i, Y = CG.y0 + j, l = lumG(X, Y) * 1.1 + .05;
    return FER.tramer(...eclairerG(v * (k ? 1.25 : .95), v * (k ? .7 : .95), v * (k ? .45 : 1.02), l, X), X, Y, 2);
  };
  const ix0 = 4, ix1 = 80, toit = 22, sol = 154;
  // intérieur sombre de la cage
  for (let j = toit; j <= sol; j++) for (let i = ix0; i <= ix1; i++) pose(i, j, (j + i) % 7 === 0 ? G.k2 : G.k0);
  // grillage du haut (losanges)
  for (let j = toit + 6; j < toit + 58; j++) for (let i = ix0; i <= ix1; i++)
    if ((i + j) % 6 === 0 || (i - j + 600) % 6 === 0) pose(i, j, coul(i, j, 96 + (i > 60 ? 30 : 0), false));
  // la berline dedans
  for (let j = 0; j < 30; j++) {
    const ins = Math.round(j / 30 * 3);
    for (let i = 12 + ins; i <= 72 - ins; i++) {
      const bord = i === 12 + ins || i === 72 - ins || j === 29;
      const v = 70 + (j < 2 ? 36 : 0) + (i === 32 || i === 52 ? 18 : 0);
      pose(i, 112 + j, bord ? G.n0 : coul(i, 112 + j, v, fbm(i * .1, j * .2, 2, 98) > .62));
    }
  }
  for (let i = 15; i <= 69; i++) { const hm = Math.round(6 * Math.sin(Math.PI * (i - 15) / 54)); for (let j = 112 - hm; j < 112; j++) pose(i, j, hacher(i >> 1, j, 99) > .88 ? G.k5 : G.k1); }
  for (const rx of [24, 60]) balayerDisque(rx, 146, 5, (y, a, b) => { for (let x = a; x <= b; x++) { const d = Math.hypot(x - rx, y - 146); pose(x, y, d > 4 ? G.f1 : d < 2 ? G.f3 : G.f2); } });
  // barre de sécurité
  for (let i = ix0; i <= ix1; i++) { pose(i, toit + 66, coul(i, toit + 66, 130, false)); pose(i, toit + 67, G.f0); }
  // cadre : montants, toit riveté, plancher
  for (const [a, b] of [[ix0 - 3, ix0], [41, 43], [ix1, ix1 + 3]]) for (let j = toit; j <= sol + 2; j++) for (let i = a; i <= b; i++)
    pose(i, j, i === b ? G.f0 : coul(i, j, i === a ? 150 : 110, fbm(i * .3, j * .1, 2, 100) > .66));
  for (let j = toit - 5; j <= toit; j++) for (let i = ix0 - 4; i <= ix1 + 4; i++)
    pose(i, j, j === toit ? G.f0 : coul(i, j, j === toit - 5 ? 160 : 100, false));
  for (let i = ix0; i <= ix1; i += 6) pose(i, toit - 3, coul(i, toit - 3, 190, false));
  for (let j = sol; j <= sol + 3; j++) for (let i = ix0 - 3; i <= ix1 + 3; i++) pose(i, j, j === sol + 3 ? G.n0 : coul(i, j, 90, true));
  // les chaînes de suspension jusqu'à l'anneau
  for (const a of [ix0, ix1]) for (let k = 0; k <= 20; k++) {
    const i = Math.round(a + (42 - a) * k / 20), j = Math.round(toit - 5 - (toit - 10) * k / 20);
    pose(i, j, k & 1 ? G.f3 : G.f1);
  }
  balayerDisque(42, 6, 3, (y, a, b) => { for (let x = a; x <= b; x++) if (Math.hypot(x - 42, y - 6) > 1.6) pose(x, y, G.f3); });
  CAGE = s;
}
// La barrière de recette : posée devant la cage, redessinée à chaque image.
let BARRIERE = null;
function peindreBarriere() {
  const pts = [];
  for (const px of [199, 323]) for (let y = 228; y <= SOL; y++) for (let x = px; x <= px + 2; x++) pts.push(x, y, x === px + 2 ? G.n0 : x === px ? G.f3 : G.f2);
  for (let y = 230; y <= 234; y++) for (let x = 199; x <= 325; x++) {
    const rouge = Math.floor((x - y + 300) / 9) & 1;
    const l = lumG(x, y) * 1.1 + .1;
    const base = rouge ? [170, 40, 30] : [220, 214, 190];
    const c = y === 234 ? G.n0 : EMAIL_R.tramer(...eclairerG(base[0] * (y === 230 ? 1.2 : 1), base[1], base[2], l, x), x, y, 2);
    pts.push(x, y, c);
  }
  BARRIERE = pts;
}

// ---------------------------------------------------------------------------
// Panneaux émaillés, planches peintes
// ---------------------------------------------------------------------------
function plaqueEmail(t, x0, y0, w, h, rgb, pal, lignes) {
  for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) {
    const bx = Math.min(x - x0, x0 + w - 1 - x), by = Math.min(y - y0, y0 + h - 1 - y);
    if (bx === 0 && by === 0) continue;
    const l = .28 + lumG(x, y) * .85;
    let c;
    if (bx === 0 || by === 0) c = G.n0;
    else if (bx === 2 || by === 2) c = pal.tramer(...eclairerG(230, 222, 200, l, x), x, y, 2);
    else {
      const k = 1.15 - (y - y0) / h * .3 - (x - x0) / w * .1;
      c = pal.tramer(...eclairerG(rgb[0] * k, rgb[1] * k, rgb[2] * k, l, x), x, y, 2);
    }
    // éclats d'émail : le fer noir et la rouille
    if (Math.min(bx, by) < 4 && hacher(x >> 1, y >> 1, 101) < .07) c = hacher(x, y, 102) < .5 ? G.n0 : G.u2;
    t.pt(x, y, c);
  }
  for (const L of lignes) {
    const lw = largeur(L.s, L.e);
    const lx = x0 + Math.round((w - lw) / 2);
    const lumi = .28 + lumG(lx, y0 + L.y) * .85;
    texte(t, L.s, lx, y0 + L.y, L.e, lumi > .5 ? G.c7 : G.c5);
  }
  t.pt(x0 + 1, y0 + 1, G.f3); t.pt(x0 + w - 2, y0 + 1, G.f3); t.pt(x0 + 1, y0 + h - 2, G.f3); t.pt(x0 + w - 2, y0 + h - 2, G.f3);
}
function planche(t, x0, y0, w, h, s, encre) {
  zoneG(t, x0, y0, x0 + w - 1, y0 + h - 1, (x, y) => {
    if (x === x0 || y === y0 || x === x0 + w - 1 || y === y0 + h - 1) return G.b0;
    const v = 120 + (fbm(x * .05, y * .8, 2, 103) - .5) * 40;
    return BOIS.tramer(...eclairerG(v, v * .76, v * .55, lumG(x, y) + .08, x), x, y, 2);
  });
  texte(t, s, x0 + Math.round((w - largeur(s)) / 2), y0 + Math.round((h - 5) / 2), 1, encre);
  t.pt(x0 + 2, y0 + 2, G.f3); t.pt(x0 + w - 3, y0 + 2, G.f3);
}

// ---------------------------------------------------------------------------
// Les berlines
// ---------------------------------------------------------------------------
function roue(t, cx, cy, a) {
  balayerDisque(cx, cy, 6, (y, x0, x1) => {
    for (let x = x0; x <= x1; x++) {
      const d = Math.hypot(x - cx, y - cy);
      let c;
      if (d > 5.2) c = G.f0;
      else if (d > 4.1) c = (y < cy ? G.f3 : G.f2);
      else if (d < 1.6) c = G.f3;
      else {
        const an = Math.atan2(y - cy, x - cx) - a;
        c = Math.abs(Math.sin(an * 2)) < .38 ? G.f2 : G.n0;
      }
      t.pt(x, y, c);
    }
  });
}
function berline(t, x, yb, num, inverse) {
  const w = 66, ht = 30;
  const top = inverse ? yb - 31 : yb - 44;
  for (let j = 0; j <= ht; j++) {
    const jj = inverse ? ht - j : j;               // 0 = le rebord, ht = le fond
    const ins = Math.round(jj / ht * 4), y = top + j;
    for (let i = ins; i <= w - ins; i++) {
      const X = x + i;
      const bord = i === ins || i === w - ins || j === 0 || j === ht;
      let v = 82 + (fbm(X * .2, y * .2, 2, 110) - .5) * 24;
      if (jj < 2) v += 40;
      if (i === 22 || i === 44) v += 22; else if (i === 23 || i === 45) v -= 26;
      if ((i === 21 || i === 43) && y % 5 === 0) v += 46;
      if (i < ins + 3) v += 12; else if (i > w - ins - 4) v -= 22;
      const l = inverse ? lumSolG(X, y) * 1.4 + .16 : lumG(X, y) * 1.05 + .04;
      const rouille = fbm(X * .08, y * .15, 3, 111) > .6;
      const c = FER.tramer(...eclairerG(v * (rouille ? 1.25 : .95), v * (rouille ? .7 : .95), v * (rouille ? .45 : 1.02), l, X), X, y, 2);
      t.pt(X, y, bord ? G.n0 : c);
    }
  }
  if (num) texte(t, num, x + 33 - (largeur(num) >> 1), top + (inverse ? 14 : 12), 1, G.c4);
  // longeron et roues
  const yc = inverse ? top - 4 : top + ht + 1;
  zoneG(t, x + 5, yc, x + 61, yc + 3, (X, y) => y === yc + 3 ? G.n0 : FER.tramer(...eclairerG(y === yc ? 130 : 84, y === yc ? 126 : 80, y === yc ? 130 : 84, (inverse ? lumSolG(X, y) * 1.4 + .16 : lumG(X, y)) + .04, X), X, y, 2));
  if (!inverse) { roue(t, x + 15, yc + 9, .3); roue(t, x + 51, yc + 9, 1.1); }
  else for (const ax of [x + 15, x + 51]) { t.vl(ax - 4, yc - 4, yc, G.f2); t.vl(ax + 4, yc - 4, yc, G.f2); t.vl(ax + 5, yc - 3, yc, G.f0); }
  // le charbon qui dépasse
  if (!inverse) for (let i = 4; i <= 62; i++) {
    const hm = Math.round(9 * Math.sin(Math.PI * (i - 4) / 58) + (hacher(x + i, 0, 112) - .5) * 3);
    for (let y = top - hm; y < top; y++) {
      const X = x + i, h = hacher(Math.floor((X + y * 2) / 3), y >> 1, 113);
      let [r, g, b] = eclairerG(18 + h * 22, 19 + h * 22, 24 + h * 24, lumG(X, y), X);
      if (h > .9) { const k = Math.min(1, lumG(X, y) * 1.6); r += 140 * k; g += 110 * k; b += 80 * k + 30; }
      t.pt(X, y, CHARBON.tramer(r, g, b, X, y, 2));
    }
  }
}
function tasCharbon(t, cx, yb, rx, h) {
  for (let y = yb - h; y <= yb; y++) {
    const k = (yb - y) / h, w = Math.round(rx * Math.sqrt(Math.max(0, 1 - k * k)) * (1 - k * .3));
    for (let x = cx - w; x <= cx + w; x++) {
      const hh = hacher(Math.floor((x + y * 2) / 3), y >> 1, 114);
      const dessus = y < yb - h * .4 ? 18 : 0;
      let [r, g, b] = eclairerG(30 + hh * 34 + dessus, 32 + hh * 34 + dessus, 40 + hh * 38 + dessus, lumSolG(x, y) * 1.4 + .2, x);
      if (hh > .82) { r += 50; g += 52; b += 60; }
      if (y === yb) { r *= .4; g *= .4; b *= .4; }
      t.pt(x, y, CHARBON.tramer(r, g, b, x, y, 2));
    }
  }
}

// ---------------------------------------------------------------------------
// La lampisterie, l'écurie
// ---------------------------------------------------------------------------
function lampisterie(t) {
  const x0 = 800, x1 = 918, y0 = 128, y1 = 246;
  zoneG(t, x0, y0, x1, y1, (x, y) => {
    if (x === x0 || x === x1 || y === y0 || y === y1) return G.b0;
    if ((x - x0) % 20 === 0) return G.b1;
    const v = 96 + (hacher(Math.floor((x - x0) / 20), 0, 115) - .5) * 24 + (fbm(x * .7, y * .04, 2, 116) - .5) * 26;
    return BOIS.tramer(...eclairerG(v, v * .76, v * .55, lumG(x, y) + .05, x), x, y, 2);
  });
  zoneG(t, x0 + 3, y0 + 3, x1 - 3, y0 + 12, (x, y) => SCHISTE.tramer(...eclairerG(30, 30, 34, lumG(x, y), x), x, y, 2));
  const s = 'LAMPISTERIE';
  texte(t, s, ((x0 + x1) >> 1) - (largeur(s) >> 1), y0 + 5, 1, G.c5);
  const MANQUE = [4, 13, 22];
  for (let j = 0; j < 5; j++) for (let i = 0; i < 6; i++) {
    const n = j * 6 + i, cx = x0 + 14 + i * 18, cy = y0 + 30 + j * 19;
    t.pt(cx, cy - 7, G.f3); t.pt(cx, cy - 6, G.f1);
    if (MANQUE.includes(n)) {
      // la place vide : le bois plus clair où pendait la taillette
      for (let a = 0; a < 6.28; a += .25) t.teinte(Math.round(cx + Math.cos(a) * 4), Math.round(cy + Math.sin(a) * 4), PALG, G.b5, .5);
      continue;
    }
    balayerDisque(cx, cy, 5, (y, a, b) => { for (let x = a; x <= b; x++) {
      const d = Math.hypot(x - cx + 1.5, y - cy + 1.5);
      const v = 200 - d * 18;
      t.pt(x, y, Math.hypot(x - cx, y - cy) > 4.6 ? G.j0 : LAITON.tramer(...eclairerG(v, v * .82, v * .4, lumG(x, y) * 1.2 + .15, x), x, y, 2));
    } });
    const num = String(n + 1);
    glyphes3x5(num, (gx, gy) => t.pt(cx - (num.length * 2 - 1) + gx, cy - 2 + gy, G.j1));
  }
  // l'ardoise, à la craie
  zoneG(t, 820, 252, 858, 264, (x, y) => (x === 820 || x === 858 || y === 252 || y === 264) ? G.b1 : G.k2);
  texte(t, 'MANQUE 3', 823, 256, 1, G.c4);
  t.ligne(822, 252, 839, 247, G.h3); t.ligne(856, 252, 839, 247, G.h3);
}
function ecurie(t) {
  const X0 = 948, X1 = 1192, Y0 = 134;
  // fond des stalles : planches verticales dans l'ombre
  zoneG(t, X0, Y0 + 8, X1, SOL, (x, y) => {
    if ((x - X0) % 11 === 0) return G.n0;
    const v = 58 + (hacher(Math.floor((x - X0) / 11), 1, 117) - .5) * 20 + (fbm(x * .8, y * .03, 2, 118) - .5) * 22 - (1 - lisse(Y0 + 8, Y0 + 30, y)) * 26;
    return BOIS.tramer(...eclairerG(v, v * .76, v * .55, lumG(x, y) * .65, x), x, y, 2);
  });
  // le linteau
  zoneG(t, X0 - 4, Y0, X1 + 4, Y0 + 8, (x, y) => y === Y0 + 8 ? G.n0 : bois(x, y, (y - Y0) / 8 * .9 + .05, lumG(x, y) + .04, 119, false));
  for (let x = X0 - 4; x <= X1 + 4; x++) for (let y = Y0 + 9; y < Y0 + 16; y++) t.teinte(x, y, PALG, G.n0, .5 - (y - Y0 - 9) * .07);
  // la cloison du milieu
  zoneG(t, 1076, Y0 + 8, 1082, SOL + 1, (x, y) => x === 1082 ? G.n0 : bois(x, y, (x - 1076) / 6, lumG(x, y) + .04, 120, true));
  // mangeoires et foin
  for (const [a, b] of [[956, 1070], [1088, 1186]]) {
    zoneG(t, a, 212, b, 226, (x, y) => (y === 212 || y === 226 || x === a || x === b) ? G.b0 : bois(x, y, (y - 212) / 14, lumG(x, y) + .04, 121, false));
    for (let k = 0; k < 70; k++) {
      const x = a + 3 + Math.floor(hacher(k, a, 122) * (b - a - 6)), h = 2 + Math.floor(hacher(k, a, 123) * 8);
      const dx = hacher(k, a, 124) < .5 ? -1 : 1;
      for (let j = 0; j < h; j++) t.pt(x + (j > h / 2 ? dx : 0), 212 - j, j === h - 1 ? C.h5 : hacher(k, j, 125) < .5 ? C.h4 : C.h3);
    }
  }
  // portes basses : la première fermée, la seconde arrachée et penchée
  zoneG(t, 956, 240, 1070, SOL, (x, y) => {
    if (y === 240 || x === 956 || x === 1070 || (y - 240) % 12 === 11) return G.b0;
    const diag = Math.abs((x - 956) - (y - 240) * 2.3);
    const v = diag < 3 ? 130 : 104 + (fbm(x * .05, y * .9, 2, 126) - .5) * 30;
    return BOIS.tramer(...eclairerG(v, v * .76, v * .55, lumG(x, y) + .04, x), x, y, 2);
  });
  balayerPoly([[1094, 252], [1170, 236], [1176, 262], [1100, 288]], (y, a, b) => { for (let x = a; x <= b; x++) {
    const bord = x === a || x === b;
    const v = 100 + (fbm(x * .9, y * .05, 2, 127) - .5) * 30 - ((x + y * 3) % 13 === 0 ? 50 : 0);
    t.pt(x, y, bord ? G.b0 : BOIS.tramer(...eclairerG(v, v * .76, v * .55, lumG(x, y) + .04, x), x, y, 2));
  } });
  // plaques des chevaux, fer à cheval, toiles d'araignée
  planche(t, 986, Y0 + 14, 31, 11, 'BIJOU', G.b0);
  planche(t, 1118, Y0 + 14, 31, 11, 'CADET', G.b0);
  for (let a = 0; a <= Math.PI; a += .15) t.pt(Math.round(1079 + Math.cos(a) * 4), Math.round(196 + Math.sin(a) * 5), G.f3);
  t.pt(1075, 195, G.f4); t.pt(1083, 195, G.f4);
  for (const [cx, cy, sx] of [[X0, Y0 + 9, 1], [X1, Y0 + 9, -1], [1082, Y0 + 9, 1]]) {
    for (let k = 0; k < 5; k++) t.ligne(cx, cy, cx + sx * (16 - k * 3), cy + k * 4, G.c3);
    for (let r = 5; r < 16; r += 5) for (let k = 0; k < 5; k++) t.pt(cx + sx * Math.round(r * (1 - k * .18)), cy + Math.round(r * k * .26), G.c4);
  }
}

// ---------------------------------------------------------------------------
// Le sol : terre noire et poussière de charbon, rigole, flaques, la voie.
// ---------------------------------------------------------------------------
const FLAQUES_G = [{ x: 112, y: 324, rx: 44, ry: 7 }, { x: 520, y: 532, rx: 56, ry: 10 }, { x: 1010, y: 362, rx: 40, ry: 7 }, { x: 1318, y: 308, rx: 26, ry: 5 }];
const RY_F = 420, RY_N = 438;          // champignons des deux rails
function solG(t) {
  for (let y = SOL; y < H; y++) {
    const f = 15 / (y + 200);
    for (let x = 0; x < GW; x++) {
      const l = lumSolG(x, y);
      let v = 60 + (fbm(x * f, y * f * 2.6, 3, 130) - .5) * 18 + (fbm(x * f * 4, y * f * 10, 2, 136) - .5) * 10;
      const h = hacher(Math.floor(x / 5), Math.floor(y / 3), 131);
      if (h < .02) v += (x % 5 === 0 ? -10 : 22) * (y % 3 === 2 ? -.6 : 1);     // éclats de schiste
      else if (hacher(x, y, 132) < .03) v -= 18;                                 // grains de charbon
      t.px[y * GW + x] = TERRE.tramer(...eclairerG(v * .92, v * .9, v * .98, l, x), x, y, 1.5);
    }
  }
  // la rigole au pied de la paroi
  for (let x = 0; x < GW; x++) for (let y = SOL + 1; y <= SOL + 4; y++) {
    if (y < SOL + 3 && POTEAUX.some(P => Math.abs(x - P.x) <= P.r)) continue;
    const l = lumSolG(x, y);
    let c = EAUG.tramer(...eclairerG(22, 30, 36, l, x), x, y, 2);
    if (y === SOL + 2 && hacher(x >> 2, 0, 133) < .2 + l * .3) c = l > .35 ? G.l2 : G.e3;
    t.px[y * GW + x] = c;
  }
  // flaques : eau noire, traînée de la lampe la plus proche
  for (const F of FLAQUES_G) {
    for (let y = F.y - F.ry - 2; y <= F.y + F.ry + 2; y++) for (let x = F.x - F.rx - 4; x <= F.x + F.rx + 4; x++) {
      const dd = Math.hypot((x - F.x) / F.rx, (y - F.y) / F.ry) + (fbm(x * .06, y * .2, 2, 134) - .5) * .5;
      if (dd > 1 || x < 0 || x >= GW) continue;
      const i = y * GW + x;
      if (dd > .88) { t.px[i] = PALG.teinter(t.px[i], G.n0, .5, x, y); continue; }
      const v = 26 + (1 - dd) * 14 + (bruit(x * .3, y * .9, 135) - .5) * 8;
      t.px[i] = EAUG.tramer(v * .7, v, v * 1.15, x, y, 2);
      for (const L of LAMPES) {
        const e = Math.exp(-((x - L.x) ** 2) / (2 * 5 * 5));
        const prox = Math.exp(-((F.x - L.x) ** 2) / (2 * 110 * 110));
        if (e * prox > .05 && ((y + (x >> 1)) & 1)) t.px[i] = PALG.teinter(t.px[i], G.l2, e * prox * .9, x, y);
      }
    }
    t.hl(F.x - (F.rx >> 1), F.x - (F.rx >> 2), F.y - F.ry + 2, G.e3);
  }
  // ombre au pied de la paroi (comme dans les caves)
  for (let y = SOL; y < SOL + 10; y++) for (let x = 0; x < GW; x++) t.teinte(x, y, PALG, G.n0, .55 - (y - SOL) * .05);
  voie(t);
}
// La voie de roulage : ballast de schiste, traverses, deux rails, butoir.
function voie(t) {
  const xf = RAILS[1];
  // ballast, un peu plus clair et grumeleux que la terre
  for (let y = RY_F - 9; y <= RY_N + 12; y++) for (let x = 0; x < xf + 6; x++) {
    const bordure = y === RY_F - 9 || y === RY_N + 12;
    if (bordure && hacher(x, y, 140) < .5) continue;
    const h = hacher(x >> 1, y >> 1, 141);
    const v = 50 + h * 26 - (y > RY_N + 9 ? 12 : 0);
    t.px[y * GW + x] = TERRE.tramer(...eclairerG(v * .9, v * .9, v, lumSolG(x, y) * 1.25 + .03, x), x, y, 2);
  }
  // traverses : bois noirci, bords verticaux (pas de point de fuite)
  for (let x0 = 3; x0 < xf - 6; x0 += 26) {
    const k = x0 / 26 | 0;
    if (hacher(k, 0, 142) < .06) continue;                     // une traverse pourrie, partie
    const casse = hacher(k, 1, 142) < .1;
    for (let y = RY_F - 7; y <= RY_N + 10; y++) for (let x = x0; x < x0 + 11; x++) {
      if (casse && y > RY_N + 2 && x > x0 + 6) continue;
      const face = y > RY_N + 7;                                // la tranche, vers nous
      let v = face ? 46 : 84 + (fbm(x * .6, y * .05, 2, 143 + k) - .5) * 30;
      if (x === x0 || x === x0 + 10) v -= 26;
      if (!face && x === x0 + 1) v += 12;
      t.px[y * GW + x] = (y === RY_F - 7 || y === RY_N + 10) ? G.k0 : BOIS.tramer(...eclairerG(v, v * .76, v * .58, lumSolG(x, y) * 1.5 + .08, x), x, y, 2);
    }
    // crampons
    for (const ry of [RY_F + 3, RY_N + 4]) { t.pt(x0 + 2, ry, G.f3); t.pt(x0 + 8, ry, G.f3); }
  }
  // les rails : champignon brillant, âme dans l'ombre, patin rouillé
  const rail = (yh, epais) => {
    for (let x = 0; x <= xf; x++) {
      const l = lumSolG(x, yh);
      const eclisse = x % 156 > 150;
      const reflet = l > .34 && ((x + yh) % 3 !== 0) ? (l > .48 ? G.l3 : G.l2) : G.f4;
      t.pt(x, yh, x % 156 === 0 ? G.f1 : reflet);
      t.pt(x, yh + 1, G.f3);
      if (epais) t.pt(x, yh + 2, G.f2);
      const ya = yh + (epais ? 3 : 2);
      t.pt(x, ya, eclisse ? G.f3 : G.f0);
      t.pt(x, ya + 1, hacher(x, yh, 144) < .3 ? G.u1 : G.f1);
      t.teinte(x, ya + 2, PALG, G.n0, .5);
    }
  };
  rail(RY_F, false);
  rail(RY_N, true);
  // le butoir : madrier en travers de la voie, rayé rouge et blanc
  const bx = xf - 2;
  for (let y = RY_F - 26; y <= RY_N + 10; y++) for (let x = bx; x <= bx + 12; x++) {
    const dessus = y < RY_N - 12;
    let c;
    if (x === bx || x === bx + 12 || y === RY_F - 26) c = G.n0;
    else if (dessus) c = BOIS.tramer(...eclairerG(110, 84, 60, lumSolG(x, y) + .1, x), x, y, 2);
    else {
      const rouge = Math.floor((y + x) / 6) & 1;
      const base = rouge ? [160, 36, 28] : [200, 196, 176];
      c = EMAIL_R.tramer(...eclairerG(base[0], base[1], base[2], lumSolG(x, y) + .14, x), x, y, 2);
    }
    t.pt(x, y, c);
  }
  // jambes de force et sacs de sable derrière
  t.ligne(bx + 12, RY_F - 20, bx + 24, RY_F - 4, G.b2); t.ligne(bx + 12, RY_F - 19, bx + 24, RY_F - 3, G.b0);
  t.ligne(bx + 12, RY_N - 4, bx + 24, RY_N + 8, G.b2); t.ligne(bx + 12, RY_N - 3, bx + 24, RY_N + 9, G.b0);
  for (const [sx, sy] of [[bx + 16, RY_F + 6], [bx + 26, RY_F + 12], [bx + 18, RY_N + 2]]) balayerEllipse(sx, sy, 7, 4, (y, a, b) => { for (let x = a; x <= b; x++) t.pt(x, y, y === sy + 4 ? G.k0 : BOUT.tramer(...eclairerG(110, 92, 64, lumSolG(x, y) + .05, x), x, y, 2)); });
}

// Les étançons empilés (obstacle), bouts sciés vers nous.
function tasEtancons(t, cx, yf) {
  for (const [n, rg] of [[5, 0], [4, 1], [3, 2]]) {
    const r = 8, cy = yf - r - rg * 14;
    for (let i = 0; i < n; i++) {
      const lx = cx + (i - (n - 1) / 2) * 17 + (hacher(i, rg, 150) - .5) * 2;
      // le dessus du rondin, qui recule vers la paroi
      for (let y = cy - 22; y < cy; y++) for (let x = Math.round(lx - r); x <= Math.round(lx + r); x++) {
        const nx = (x - lx + r) / (2 * r);
        t.pt(x, y, Math.abs(x - lx) > r - .6 ? G.n0 : bois(x, y, nx, lumSolG(x, y) * 1.3 + .1, 151 + i, true));
      }
      // le bout scié : aubier clair, cernes, écorce
      balayerDisque(Math.round(lx), cy, r, (y, a, b) => { for (let x = a; x <= b; x++) {
        const d = Math.hypot(x - lx, y - cy);
        const l = lumSolG(x, y) * 1.4 + .12;
        let c;
        if (d > r - .4) c = G.b0;
        else if (d > r - 1.6) c = BOUT.tramer(...eclairerG(70, 50, 34, l, x), x, y, 2);
        else {
          const cerne = Math.abs(Math.sin(d * 1.7)) < .25;
          const v = (cerne ? 150 : 200) - d * 6 - (y > cy ? 20 : 0);
          c = BOUT.tramer(...eclairerG(v, v * .78, v * .5, l, x), x, y, 2);
        }
        t.pt(x, y, c);
      } });
    }
  }
  // un étançon appuyé de travers sur le tas
  for (let k = 0; k < 4; k++) t.ligne(cx - 58 + k, yf - 2, cx + 6 + k, yf - 58, k === 0 || k === 3 ? G.b0 : k === 1 ? G.b4 : G.b3);
  // ombre au sol
  for (let x = cx - 50; x <= cx + 52; x++) for (let y = yf + 1; y < yf + 4; y++) t.teinte(x, y, PALG, G.n0, .5);
}

// ---------------------------------------------------------------------------
// Les lampes de mineur
// ---------------------------------------------------------------------------
function lampeMineur(t, L) {
  const x = L.x, y = L.y;
  if (L.pose === 'longrine') { for (let j = PLAF + 9; j < y - 15; j++) t.pt(x, j, (j & 1) ? G.f3 : G.f1); }
  else { t.pt(x, y - 19, G.f4); t.pt(x + 1, y - 19, G.f2); }
  // crochet
  t.pt(x, y - 18, G.f3); t.pt(x - 1, y - 17, G.f3); t.pt(x - 1, y - 16, G.f3); t.pt(x, y - 15, G.f3);
  // bonnet, tamis
  for (let j = 0; j < 3; j++) { t.hl(x - 1 - j, x + 1 + j, y - 14 + j, j === 0 ? G.f3 : G.f2); t.pt(x + 1 + j, y - 14 + j, G.f1); }
  for (let j = y - 11; j <= y - 6; j++) for (let i = x - 3; i <= x + 3; i++) t.pt(i, j, (i === x - 3 || i === x + 3) ? G.f1 : ((i + j) & 1) ? G.f2 : G.l1);
  // le verre et ses colonnettes, la flamme
  for (let j = y - 5; j <= y + 3; j++) for (let i = x - 4; i <= x + 4; i++) {
    if (i === x - 4 || i === x + 4) { t.pt(i, j, G.f1); continue; }
    const d = Math.hypot(i - x, (j - y) * .8);
    t.pt(i, j, d < 1.5 ? G.l4 : d < 2.6 ? G.l3 : d < 3.6 ? G.l2 : G.l1);
  }
  // le pot de laiton
  for (let j = 0; j < 6; j++) for (let i = x - 4; i <= x + 4; i++) {
    const v = [210, 170, 150, 130, 100, 60][j] - (i > x + 1 ? 40 : 0) + (i === x - 3 ? 30 : 0);
    t.pt(i, y + 4 + j, j === 5 ? G.j0 : LAITON.tramer(v, v * .82, v * .4, i, y + 4 + j, 2));
  }
}
function haloG(t, L, ox) {
  for (let y = L.y - 58; y < L.y + 66; y++) for (let xg = L.x - 66; xg <= L.x + 66; xg++) {
    const x = xg - ox;
    if (x < 0 || x >= t.l) continue;
    const d = Math.hypot(xg - L.x, (y - L.y) * 1.1);
    if (d < 9) continue;
    const k = .42 * Math.exp(-d * d / (2 * 17 * 17));
    if (k > .04) t.teinte(x, y, PALG, G.l2, k);
  }
}

// ---------------------------------------------------------------------------
// L'arche : à cheval sur la jonction, peinte dans les deux toiles (ox = 0
// pour la galerie, ox = OX pour les caves).
// ---------------------------------------------------------------------------
const AR = { x0: 1386, x1: 1446 };
function arche(t, ox) {
  const put = (xg, y, c) => { const x = xg - ox; if (x >= 0 && x < t.l && y >= 0 && y < H) t.px[y * t.l + x] = c; };
  const tein = (xg, y, k) => { const x = xg - ox; if (x >= 0 && x < t.l) t.teinte(x, y, PALG, G.n0, k); };
  // 1. l'intrados, au plafond : claveaux craie / brique, qui s'élargissent vers nous
  const Y1 = PLAF + 4;
  const bloc = y => Math.floor(Math.pow((Y1 - y) / Y1, .8) * 7);
  for (let y = 0; y < Y1; y++) {
    const s = (Y1 - y) / Y1, e = Math.round(s * 10);
    const x0 = AR.x0 - e, x1 = AR.x1 + e;
    const bl = bloc(y), joint = bloc(y + 1) !== bl;
    for (let x = x0; x <= x1; x++) {
      const nx = (x - x0) / (x1 - x0);
      const bombe = .55 + .55 * Math.sin(Math.PI * nx) - nx * .15;
      const l = (lumG(x, y) * .75 + .08) * bombe * (1 - s * .3);
      let c;
      if (x === x0 || x === x1 || joint) c = C.n1;
      else if (bl & 1) c = brique(x, y, 5, 3, 12, 8, bl * 3 + (x > (x0 + x1) / 2 ? 1 : 0), l, .3);
      else c = craie(x, y, l, bl * 7 + 5, 5, fbm(x * .03, y * .05, 2, 160) * .6);
      if (x === Math.round((x0 + x1) / 2) && !(bl & 1)) c = C.n1;
      put(x, y, c);
    }
    for (let k = 1; k < 5; k++) { tein(x0 - k, y, .5 - k * .09); tein(x1 + k, y, .5 - k * .09); }
  }
  // 2. le jambage, dans le plan du mur : blocs de craie, une assise de brique
  //    toutes les trois, l'imposte en saillie
  for (let y = Y1; y <= SOL + 1; y++) {
    const rang = Math.floor((y - Y1) / 14), py = (y - Y1) % 14;
    const dec = (rang & 1) ? 15 : 0;
    for (let x = AR.x0; x <= AR.x1; x++) {
      const l = lumG(x, y) * .95 + .05;
      const humide = fbm(x * .04, y * .03, 3, 161) * .6 + lisse(SOL - 60, SOL, y) * .4;
      let c;
      if (rang % 3 === 2) {
        const sh = py > 6 ? 6 : 0;
        const bx = Math.floor((x - AR.x0 + sh) / 12), pxx = (x - AR.x0 + sh) % 12;
        c = brique(x, y, pxx, py % 7, 12, 7, bx * 7 + rang * 13 + sh, l, humide);
      } else {
        const bx = Math.floor((x - AR.x0 + dec) / 30), pxx = (x - AR.x0 + dec) % 30;
        const bord = Math.min(py, 13 - py, pxx === 0 ? 0 : 9, x - AR.x0, AR.x1 - x);
        c = bord === 0 ? C.n1 : craie(x, y, l, bx * 5 + rang * 11 + 3, bord, humide);
      }
      if (x === AR.x0 + 1) c = PAL.teinter(c, C.c7, .2, x, y);
      if (x > AR.x1 - 3) c = PAL.teinter(c, C.n0, .35, x, y);
      put(x, y, c);
    }
    for (let k = 1; k < 7; k++) { tein(AR.x0 - k, y, .45 - k * .06); tein(AR.x1 + k, y, .45 - k * .06); }
  }
  // imposte : bandeau de craie en saillie
  for (let y = Y1; y <= Y1 + 8; y++) for (let x = AR.x0 - 5; x <= AR.x1 + 5; x++) {
    const bord = Math.min(y - Y1, Y1 + 8 - y, x - AR.x0 + 5, AR.x1 + 5 - x);
    put(x, y, bord === 0 ? C.n1 : craie(x, y, lumG(x, y) + .06, 170 + Math.floor(x / 22), bord, .2));
  }
  for (let x = AR.x0 - 5; x <= AR.x1 + 5; x++) for (let y = Y1 + 9; y < Y1 + 13; y++) tein(x, y, .45 - (y - Y1 - 9) * .1);
  // « CAVES » gravé dans la craie, et la date
  for (const [s, yy] of [['CAVES', 222], ["D'AFFINAGE", 230]]) {
    const xx = ((AR.x0 + AR.x1) >> 1) - (largeur(s) >> 1);
    glyphes3x5(s, (gx, gy) => { put(xx + gx + 1, yy + gy + 1, C.c6); put(xx + gx, yy + gy, C.c1); });
  }
  // 3. le seuil au sol : grandes dalles de craie usées, à fleur de terre
  for (let y = SOL + 1; y < H; y++) {
    const d = y - VY, z = AV / d, rang = Math.floor(z * .9), fz = z * .9 - rang;
    for (let x = AR.x0 + 2; x <= AR.x1 - 2; x++) {
      const l = lumSolG(x, y);
      const joint = x === AR.x0 + 2 || x === AR.x1 - 2 || fz * d * d / AV / .9 < 1.4 || x === AR.x0 + 30 + (rang & 1) * 6;
      let v = 80 + (hacher(rang, x > AR.x0 + 30 ? 1 : 0, 171) - .5) * 14 + (fbm(x * .1, y * .1, 2, 172) - .5) * 20;
      v -= Math.exp(-(((x - (AR.x0 + AR.x1) / 2) / 14) ** 2)) * 12;   // usé au milieu
      const [r, g, b] = eclairer(v, v * .95, v * .8, l);
      put(x, y, joint ? DALLE.tramer(r * .4, g * .4, b * .4, x, y, 2) : CRAIE.tramer(r, g, b, x, y, 2));
    }
  }
}
// Ce que la galerie laisse dans les caves : le bout de l'arche, le halo de sa
// lampe, la poussière de charbon apportée par les berlines.
function raccordCaves(t) {
  arche(t, OX);
  for (let y = SOL + 1; y < H; y++) for (let x = AR.x1 - OX - 1; x < 110; x++) {
    const xg = x + OX;
    const k = (1 - lisse(AR.x1 - 4, 1550, xg)) * (.5 + fbm(xg * .05, y * .08, 3, 173));
    if (k > .55) t.px[y * t.l + x] = PAL.teinter(t.px[y * t.l + x], C.n1, Math.min(.75, (k - .4) * 1.2), x, y);
    if (hacher(xg, y, 174) < .03 * (1 - lisse(1446, 1530, xg))) t.px[y * t.l + x] = C.n0;
  }
  haloG(t, LAMPES[4], OX);
}

// ---------------------------------------------------------------------------
// Le fond fixe de la galerie
// ---------------------------------------------------------------------------
let FOND_G = null, SOMBRES_G = null;
function peindreGalerie() {
  const t = new Toile(GW, H);
  plafondG(t);
  paroiG(t);
  solG(t);
  puitsG(t);
  for (const P of POTEAUX) montant(t, P);
  // les panneaux
  planche(t, 56, 116, 76, 13, "GALERIE D'ROULAGE", G.c4);
  plaqueEmail(t, 452, 112, 72, 30, [150, 32, 24], EMAIL_R, [{ s: "DEFENSE D'FUMER", e: 1, y: 4 }, { s: 'GRISOU', e: 2, y: 13 }]);
  // la voie de garage au pied de la paroi, et ses trois berlines pleines
  for (let x = 440; x < 700; x++) { t.pt(x, SOL + 3, G.f3); t.pt(x, SOL + 4, G.f1); }
  berline(t, 470, SOL + 4, '12', false);
  berline(t, 542, SOL + 4, '47', false);
  berline(t, 614, SOL + 4, '9', false);
  for (const x of [536, 608]) { t.hl(x, x + 6, SOL - 12, G.f3); t.pt(x + 3, SOL - 11, G.f2); }
  lampisterie(t);
  ecurie(t);
  // à la craie sur le schiste, dans le noir entre deux lampes
  texte(t, 'BILOUTE', 722, 232, 1, G.c4);
  for (let k = 0; k < 9; k++) t.vl(724 + k * 3, 242, 248, G.c4);
  t.ligne(722, 247, 750, 243, G.c4);
  // la berline renversée (obstacle), son charbon répandu
  tasCharbon(t, 834, 541, 26, 12);
  tasCharbon(t, 920, 541, 20, 9);
  for (let k = 0; k < 26; k++) {
    const x = 800 + Math.floor(hacher(k, 1, 115) * 150), y = 526 + Math.floor(hacher(k, 2, 115) * 22);
    if (x > 846 && x < 906) continue;
    t.pt(x, y, G.k3); t.pt(x + 1, y, G.k1); t.pt(x, y + 1, G.n0); if (k % 3 === 0) t.pt(x, y - 1, G.k5);
  }
  berline(t, 844, 540, '33', true);
  for (let x = 844; x <= 910; x++) for (let y = 541; y < 545; y++) t.teinte(x, y, PALG, G.n0, .5);
  // le tas d'étançons (obstacle)
  tasEtancons(t, 1240, 346);
  arche(t, 0);
  for (const L of LAMPES) haloG(t, L, 0);
  for (const L of LAMPES) lampeMineur(t, L);
  // vignettage : le même que les caves (vertical), plus le noir de l'entrée
  for (let y = 0; y < H; y++) for (let x = 0; x < GW; x++) {
    const dx = x < 480 ? (x - 480) / 480 : 0, dy = (y - 300) / 300;
    const k = (dx * dx * .4 + dy * dy * .5) - .35;
    if (k > 0) t.teinte(x, y, PALG, G.n0, k * .8);
  }
  FOND_G = t;
  peindreCage();
  peindreBarriere();
}

// ---------------------------------------------------------------------------
// Ce qui bouge dans la galerie, et l'assemblage
// ---------------------------------------------------------------------------
const GOUTTES_G = [[112, 324], [1318, 308], [1010, 362], [742, 300]];
const RT_X = 859, RT_Y = 502;
const FX = new Float32Array(OX), SX = new Float32Array(OX);      // la roue en l'air de la berline renversée
export function creer() {
  const caves = creerCaves();
  if (!FOND_G) peindreGalerie();
  const T = new Toile(LARGEUR, H);
  // versions atténuées autour de chaque lampe (vacillement), prises sur le
  // fond assemblé, au-dessus de la brume du pied de mur
  if (!SOMBRES_G) {
    const ref = caves.image(0);
    const compose = new Toile(LARGEUR, H);
    for (let y = 0; y < H; y++) {
      compose.px.set(FOND_G.px.subarray(y * GW, y * GW + GW), y * LARGEUR);
      compose.px.set(ref.px.subarray(y * W, y * W + W), y * LARGEUR + OX);
    }
    SOMBRES_G = LAMPES.map(L => {
      const idx = [], col = [];
      for (let y = Math.max(0, L.y - 66); y < Math.min(SOL - 28, L.y + 100); y++) for (let x = L.x - 84; x <= L.x + 84; x++) {
        const d = Math.hypot(x - L.x, (y - L.y) * .9);
        const k = .45 * Math.exp(-d * d / (2 * 42 * 42));
        if (k < .08 || d < 10) continue;
        if (x >= CG.x0 - 3 && x < CG.x0 + CG.l + 3 && y >= CG.y0) continue;      // la cage bouge
        if (x >= 196 && x <= 328 && y >= 228) continue;                           // la barrière
        const i = y * LARGEUR + x;
        idx.push(i); col.push(PALG.teinter(compose.px[i], G.n0, k, x, y));
      }
      return [Uint32Array.from(idx), Uint32Array.from(col)];
    });
  }

  function image(temps) {
    const c = caves.image(temps);
    const px = T.px;
    for (let y = 0; y < H; y++) {
      px.set(FOND_G.px.subarray(y * GW, y * GW + GW), y * LARGEUR);
      px.set(c.px.subarray(y * W, y * W + W), y * LARGEUR + OX);
    }

    // Lampes : la flamme danse, et de temps en temps la lumière baisse.
    LAMPES.forEach((L, i) => {
      const n = Math.floor(temps * 11);
      const baisse = hacher(n, i, 180) < .07;
      if (baisse) { const [idx, col] = SOMBRES_G[i]; for (let k = 0; k < idx.length; k++) px[idx[k]] = col[k]; }
      const hf = 3 + Math.round(hacher(n, i, 181) * 2) - (baisse ? 2 : 0);
      const dx = Math.round(Math.sin(temps * 8 + i * 2) * .7);
      for (let j = 0; j < hf; j++) T.pt(L.x + (j > 1 ? dx : 0), L.y + 1 - j, j === 0 ? G.l4 : j < hf - 1 ? G.l3 : G.l2);
    });

    // La cage balance doucement au bout de son câble.
    const ox = Math.round(Math.sin(temps * 1.2) * 1.4);
    for (let y = PU.y0; y < CG.y0 + 4; y++) {
      const d = y > CG.y0 - 6 ? ox : 0;
      T.pt(PUITS - 1 + d, y, G.f1); T.pt(PUITS + d, y, (y & 1) ? G.f3 : G.f2);
    }
    for (let j = 0; j < CG.h; j++) {
      const ligne = (CG.y0 + j) * LARGEUR + CG.x0 + ox, s = j * CG.l;
      for (let i = 0; i < CG.l; i++) { const v = CAGE.px[s + i]; if (v) px[ligne + i] = v; }
    }
    for (let k = 0; k < BARRIERE.length; k += 3) px[BARRIERE[k + 1] * LARGEUR + BARRIERE[k]] = BARRIERE[k + 2];

    // La roue de la berline renversée tourne encore.
    roue(T, RT_X, RT_Y, temps * 1.7);
    roue(T, RT_X + 36, RT_Y, .4);

    // Gouttes qui tombent du plafond dans les flaques.
    GOUTTES_G.forEach(([gx, gy], i) => {
      const per = 1.8 + hacher(i, 1, 182) * 1.6;
      const ph = (temps + hacher(i, 2, 182) * per) % per;
      const chute = .5, y0 = Math.round(PLAF * (1 - (gy - SOL) / (H - SOL)));
      if (ph < chute) {
        const k = ph / chute, y = Math.round(y0 + k * k * (gy - y0));
        T.pt(gx, y, G.e4); T.pt(gx, y - 1, G.e3); T.pt(gx, y - 2, G.e2);
      } else if (ph < chute + .45) {
        const k = (ph - chute) / .45, r1 = 2 + k * 10, r2 = k * 6;
        for (const [rr, a] of [[r1, .6 * (1 - k)], [r2, .5 * (1 - k)]]) {
          if (rr < 1) continue;
          for (let s = 0; s < 6.28; s += 1.5 / rr) T.teinte(Math.round(gx + Math.cos(s) * rr), Math.round(gy + Math.sin(s) * rr * .28), PALG, G.e4, a);
        }
        if (k < .3) { T.pt(gx, gy - 2 - Math.round(k * 10), G.e4); T.pt(gx - 2, gy - 1 - Math.round(k * 6), G.e3); T.pt(gx + 2, gy - 1 - Math.round(k * 6), G.e3); }
      }
    });

    // Poussière de charbon qui flotte dans la lumière des lampes.
    for (let k = 0; k < 40; k++) {
      const L = LAMPES[k % 5];
      const x = Math.round(L.x + (hacher(k, 1, 183) - .5) * 110 + Math.sin(temps * .7 + k) * 6);
      const y = Math.round(L.y - 50 + ((hacher(k, 2, 183) + temps * (.025 + hacher(k, 3, 183) * .035)) % 1) * 150);
      const d = Math.hypot(x - L.x, y - L.y);
      const a = .8 * Math.exp(-d * d / (2 * 38 * 38));
      if (a > .12 && d > 10) T.teinte(x, y, PALG, G.l3, a);
    }

    // La brume verte des caves déborde par l'arche et rampe dans la galerie.
    const o1 = Math.floor(temps * 9), o2 = Math.floor(temps * -6);
    for (const [ya, yb] of [[SOL - 26, SOL + 46], [H - 56, H - 1]]) {
      const front = (ya < 400 ? 1060 : 1200) + Math.sin(temps * .5) * 40;    // la nappe respire
      const xa = Math.max(0, Math.floor(front));
      for (let x = xa; x < OX; x++) { const f = lisse(front, OX, x); FX[x - xa] = f; SX[x - xa] = (1 - f) * .07; }
      for (let y = ya; y <= yb; y++) {
        const dens = ya < 400 ? (y < SOL ? lisse(SOL - 26, SOL + 4, y) : 1 - lisse(SOL + 8, SOL + 46, y)) : lisse(H - 56, H - 4, y) * .7;
        if (dens < .05) continue;
        const ondule = Math.round(Math.sin(y * .09 + temps * .8) * 4);
        const ry = ((y + ondule) % BH + BH) % BH, ry2 = ((y * 2 + 17) % BH + BH) % BH;
        const b1 = ry * BL, b2 = ry2 * BL, s0 = .58 - dens * .16;
        for (let x = xa; x < OX; x++) {
          const fx = FX[x - xa];
          if (fx < .04) continue;
          const v = (BRUME[b1 + ((x - OX + o1) & 255)] + BRUME[b2 + ((x - OX + o2 + 91) & 255)]) * .5;
          const seuil = s0 + SX[x - xa];
          if (v > seuil) T.teinte(x, y, PALG, C.v4, Math.min(.36, (v - seuil) * 2.4) * dens * (.35 + .65 * fx));
        }
      }
    }
    return T;
  }
  return { image };
}
