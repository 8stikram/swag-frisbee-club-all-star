// ---------------------------------------------------------------------------
// LA DÉCHARGE DES MONDES OUBLIÉS — chapitre 8, salle 1.
//
// LUMIÈRE (déclarée d'abord) :
//  - le VIDE d'Umbra en haut : un ciel violet sans soleil, où flottent des
//    bouts de mondes recousus ; la lumière vient des COUTURES, qui pulsent ;
//  - l'enseigne FORGOTTEN WORLD, de travers sur la montagne de déchets :
//    néon cyan qui grésille, quelques lettres mortes ;
//  - au sol, chaque bout de terrain garde la lumière de son monde : le damier
//    8 bits reste vif, le pavé du cartoon reste gris.
//
// MATIÈRES : carton et rouille de la décharge, plastique de bornes d'arcade
// cassées, bandes de cassettes vidéo, bobines de film, gros blocs de briques
// colorés, tuyaux verts, pavés de cartoon en noir et blanc.
//
// PROFONDEUR : un second tas, lointain et noyé de brume violette, derrière le
// premier ; la crête du tas prend la lumière violette du trou (un liseré).
//
// CE QUI BOUGE (en plus du ciel) : des fumerolles qui montent du tas, des
// étincelles qui sautent de la borne cassée, la neige des vieilles télés au
// sol, les flaques d'encre qui miroitent, les coutures qui pulsent.
//
// Plan : tas de déchets au fond (y < 250) ; enseigne x 560-900 ; sol en
// patchwork de trois mondes recousus ; sortie à droite (la salle d'arcade).
// ---------------------------------------------------------------------------
import { W, H, PAL, C, VIDE, GRIS, ROUILLE, texte, halo, forme, texteNeon, gresille, vignette, ombreSol, remplir, couture, bloc, N_CYAN, N_VIOLET, Toile, fbm, hacher, lisse } from './oublie.js';
import { calque, champ, fumee } from './vivant.js';

export const BORNES = [50, 262, 910, 588];
export const SORTIE = [870, 300, 960, 520];
export const OBSTACLES = [[170, 222, 290, 258], [640, 222, 740, 256]];
const SOL = 250;

// ---- LE CIEL QUI CRAQUE (animé) ---------------------------------------------------
// Un réseau de fissures part d'un point du ciel. Les fissures respirent (elles
// s'ouvrent et se referment), laissent voir la lumière d'autres mondes, des
// branches neuves poussent puis se font recoudre par Umbra, des éclats de ciel
// tombent, des débris sont aspirés vers le trou, et un éclair traverse tout.
function fissure(x, y, a, l, n, graine, prof, out) {
  const pts = [[x, y]];
  for (let k = 1; k <= n; k++) {
    a += (hacher(k, prof, graine) - .5) * .9;
    x += Math.cos(a) * l / n; y += Math.sin(a) * l / n;
    pts.push([x, y]);
    if (prof < 2 && hacher(k, prof, graine + 7) > .72) fissure(x, y, a + (hacher(k, 1, graine) > .5 ? .9 : -.9), l * .5, Math.max(3, n >> 1), graine * 3 + k, prof + 1, out);
  }
  out.push({ pts, prof });
  return out;
}
const CREUX = [470, 46];                                   // le cœur de la déchirure
const RESEAU = (() => {
  const out = [];
  [[-2.7, 260], [-.35, 290], [2.2, 150], [.9, 120], [-1.5, 80], [3.0, 200]].forEach(([a, l], i) => fissure(CREUX[0], CREUX[1], a, l, 9, 900 + i * 13, 0, out));
  return out;
})();
// les fenêtres : là où la fissure s'ouvre en grand, on voit un autre monde
const FENETRES = [
  { x: 470, y: 46, rx: 30, ry: 15, monde: 'vide' },
  { x: 330, y: 74, rx: 17, ry: 8, monde: 'ciel8' },
  { x: 640, y: 64, rx: 18, ry: 8, monde: 'film' },
  { x: 230, y: 32, rx: 13, ry: 6, monde: 'herbe8' },
];
function vueMonde(m, x, y, temps) {
  if (m === 'ciel8') { const nx = (x + temps * 30) | 0; return ((nx >> 3) + (y >> 3)) % 7 === 0 && (y & 7) < 4 ? C.w : C.b3; }
  if (m === 'film') { const g = hacher(x >> 1, (y >> 1) + (temps * 24 | 0), 931); return g > .9 ? C.g7 : g < .06 ? C.g1 : (((x + (temps * 40 | 0)) % 40) < 2 ? C.g3 : C.g5); }
  if (m === 'herbe8') return (((x + (temps * 20 | 0)) >> 2) + (y >> 2)) & 1 ? C.e3 : C.e2;
  // le vide : une spirale de lumière qui tourne
  const dx = x - CREUX[0], dy = (y - CREUX[1]) * 2, r = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
  const sp = Math.sin(a * 3 + r * .25 - temps * 4);
  return r < 6 ? C.w : sp > .55 ? C.u7 : sp > 0 ? C.u6 : C.c2;
}
function cielCraque(t, temps) {
  const souffle = .5 + .5 * Math.sin(temps * 1.3);
  const cycle = temps % 6, eclair = cycle < .35;            // un éclair toutes les 6 s
  // le halo violet autour du trou, qui pulse
  LUEURS.trou.poser(t, .55 + souffle * .45);
  if (eclair) LUEURS.eclair.poser(t, 1 - cycle / .35);
  // les fissures : bord sombre, lèvres violettes, cœur blanc qui court le long
  for (const { pts, prof } of RESEAU) {
    const larg = (prof === 0 ? 6.5 : prof === 1 ? 3.6 : 1.8) * (.75 + souffle * .5);
    let lg = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
      const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0))), nx = -(y1 - y0) / n, ny = (x1 - x0) / n;
      for (let k = 0; k <= n; k++, lg++) {
        const x = x0 + (x1 - x0) * k / n, y = y0 + (y1 - y0) * k / n;
        if (y > 236) continue;
        const w = Math.max(.6, larg * (1 - lg / 330));    // plus fin au bout
        const onde = Math.sin(lg * .12 - temps * 6) > .7;  // une pulsation qui court
        for (let o = -w - 1; o <= w + 1; o++) {
          const px = Math.round(x + nx * o), py = Math.round(y + ny * o), d = Math.abs(o) / (w + 1);
          // bord noir, lèvre claire (la cassure du ciel), dedans : la lumière d'en face
          t.pt(px, py, d > .8 ? C.k : d > .62 ? (eclair ? C.w : C.u5) : (onde || eclair) ? (d < .45 ? C.w : C.u7) : d < .25 ? C.u7 : d < .45 ? C.u6 : C.c2);
        }
      }
    }
  }
  // les fenêtres sur d'autres mondes, qui s'ouvrent et se referment
  FENETRES.forEach((F, i) => {
    const s = i === 0 ? .75 + souffle * .35 : Math.max(0, Math.sin(temps * .9 + i * 2.1)) * 1.1;
    if (s < .15) return;
    const rx = F.rx * s, ry = F.ry * s;
    forme(t, F.x - rx - 2, F.y - ry - 2, F.x + rx + 2, F.y + ry + 2, (x, y) => {
      const d = Math.hypot((x - F.x) / rx, (y - F.y) / ry) + (hacher(x >> 1, y >> 1, 940 + i) - .5) * .3;
      return d < 1 ? (d > .82 ? C.u6 : vueMonde(F.monde, x, y, temps)) : 0;
    }, C.u1);
    halo(t, F.x, F.y, rx * 2.4, C.u6, .14, 1.5);
  });
  // une branche neuve pousse, brille, puis Umbra la recoud (points de fil)
  {
    const c = (temps / 5) | 0, ph = (temps % 5) / 5;
    const a = hacher(c, 1, 951) * 6.28, l = 70 + hacher(c, 2, 951) * 70;
    const x0 = CREUX[0] + Math.cos(a) * 40, y0 = CREUX[1] + Math.sin(a) * 20;
    const br = fissure(x0, y0, a, l, 8, 960 + c, 2, [])[0].pts;
    const vu = Math.min(1, ph / .3) * br.length | 0;
    for (let i = 0; i < vu - 1; i++) {
      if (br[i][1] > 236) break;
      if (ph < .65) t.ligne(br[i][0], br[i][1], br[i + 1][0], br[i + 1][1], ph < .5 ? C.w : C.u6);
      else couture(t, [br[i], br[i + 1]], 1 - (ph - .65) / .35, 4);
    }
  }
  // l'éclair : un zigzag qui tombe du trou jusqu'au tas
  if (eclair) {
    let x = CREUX[0], y = CREUX[1];
    for (let k = 0; k < 9; k++) {
      const nx = x + (hacher(k, (temps / 6) | 0, 971) - .5) * 60, ny = y + 22;
      t.ligne(x, y, nx, ny, C.w); t.ligne(x + 1, y, nx + 1, ny, C.u7);
      x = nx; y = ny;
    }
  }
  // des éclats de ciel qui se détachent et tombent en tournant
  for (let i = 0; i < 9; i++) {
    const per = 3.4 + hacher(i, 1, 981) * 2, ph = ((temps + hacher(i, 2, 981) * per) % per) / per;
    const P = RESEAU[i % RESEAU.length].pts, p0 = P[Math.min(P.length - 1, 1 + (i % 4))];
    const x = p0[0] + Math.sin(ph * 3 + i) * 14, y = p0[1] + ph * ph * 200, rot = ph * 6 + i, r = 5 + (i % 3) * 2;
    if (y > 232) continue;
    const v = [0, 1, 2].map(k => [x + Math.cos(rot + k * 2.1) * r, y + Math.sin(rot + k * 2.1) * r * .8]);
    forme(t, x - r - 1, y - r - 1, x + r + 1, y + r + 1, (px, py) => {
      const sgn = (a, b, c) => (px - c[0]) * (a[1] - c[1]) - (a[0] - c[0]) * (py - c[1]);
      const d1 = sgn(v[0], v[1], v[2]) >= 0, d2 = sgn(v[1], v[2], v[0]) >= 0, d3 = sgn(v[2], v[0], v[1]) >= 0;
      return d1 === d2 && d2 === d3 ? (py < y ? C.u4 : C.u3) : 0;
    }, C.u6);
  }
  // les débris aspirés en spirale vers le trou
  for (let i = 0; i < 24; i++) {
    const ph = ((temps * .25 + hacher(i, 1, 991)) % 1), a = hacher(i, 2, 991) * 6.28 + ph * 5, r = (1 - ph) * (120 + hacher(i, 3, 991) * 120);
    const x = CREUX[0] + Math.cos(a) * r, y = CREUX[1] + Math.sin(a) * r * .45;
    if (y > 236 || y < 0) continue;
    const c = [C.c2, C.u7, C.j2, C.e3, C.p2][i % 5];
    t.rect(Math.round(x), Math.round(y), i % 4 ? 2 : 3, i % 4 ? 2 : 3, c);
  }
  // des objets oubliés qui dérivent dans le ciel
  const derive = (k, vit, y0) => ((temps * vit + k) % (W + 120)) - 60;
  { const x = derive(100, 14, 0), y = 150 + Math.sin(temps * .8) * 6; bloc(t, 'T', x, y, 7); }
  { const x = W - derive(500, 10, 0), y = 120 + Math.sin(temps * .7 + 1) * 5;
    forme(t, x, y, x + 22, y + 13, (a, b) => (b < y + 3 ? C.g2 : C.g1)); t.rect(x + 3, y + 3, 16, 4, C.g6); t.rect(x + 5, y + 8, 3, 3, C.g4); t.rect(x + 14, y + 8, 3, 3, C.g4); }
  { const x = derive(300, 8, 0), y = 196 + Math.sin(temps + 2) * 4; t.rect(x, y, 14, 18, C.k); t.rect(x + 1, y + 1, 12, 16, C.r2); texte(t, '1UP', x + 1, y + 6, C.w); }
}
function peindreCiel(t) {
  remplir(t, 0, 0, W, SOL, (x, y) => {
    const n = fbm(x * .006, y * .01, 4, 801), v = 18 + y * .1 + n * 26;
    return VIDE.tramer(v * .9, v * .5, v * 1.5, x, y, 1.6);
  });
  // des étoiles mortes
  for (let i = 0; i < 90; i++) {
    const x = hacher(i, 1, 802) * W | 0, y = hacher(i, 2, 802) * 200 | 0;
    t.pt(x, y, hacher(i, 3, 802) > .8 ? C.u7 : C.u5);
  }
}
// Les bouts de mondes qui flottent (dessinés à chaque image : ils dérivent)
const ILES = [
  { x: 90, y: 70, l: 90, type: 'herbe8' }, { x: 300, y: 40, l: 70, type: 'toon' }, { x: 470, y: 86, l: 60, type: 'brique' },
  { x: 760, y: 30, l: 110, type: 'nuage8' }, { x: 900, y: 96, l: 50, type: 'toon' },
];
function ile(t, I, temps, i) {
  const y0 = Math.round(I.y + Math.sin(temps * .6 + i * 1.7) * 4), x0 = I.x - I.l / 2;
  // le dessous, en roche arrachée
  forme(t, x0, y0 + 10, x0 + I.l, y0 + 28, (x, y) => {
    const u = (x - x0) / I.l, fond = y0 + 10 + (1 - Math.abs(u - .5) * 2) * 18 + (hacher(x >> 2, 0, 803 + i) - .5) * 6;
    return y < fond ? (y < y0 + 14 ? C.z3 : C.z2) : 0;
  });
  // le dessus : un morceau de son monde
  forme(t, x0, y0, x0 + I.l, y0 + 10, (x, y) => {
    if (I.type === 'herbe8') return y < y0 + 3 ? C.e3 : ((x + y) >> 2 & 1) ? C.e2 : C.i2;
    if (I.type === 'brique') return (y - y0) % 5 === 0 || ((x - x0 + ((y - y0) / 5 | 0) * 4) % 8 === 0) ? C.i1 : C.i2;
    if (I.type === 'nuage8') return (x >> 3) % 3 === 0 && y < y0 + 4 ? C.b4 : C.w;
    return y < y0 + 2 ? C.g7 : ((x >> 1) & 1) ? C.g5 : C.g6;
  });
  if (I.type === 'toon') {      // une petite maison de cartoon qui respire
    const s = 1 + Math.sin(temps * 3 + i) * .06, hx = I.x, hh = Math.round(18 * s);
    forme(t, hx - 9, y0 - hh, hx + 9, y0 - 1, (x, y) => (y < y0 - hh + 6 ? C.g2 : C.g7));
    t.rect(hx - 2, y0 - 8, 4, 7, C.g1);
  }
  if (I.type === 'brique') t.rect(I.x - 6, y0 - 12, 12, 12, C.j2), texte(t, '?', I.x - 1, y0 - 9, C.i1);
  // la couture qui la relie au vide
  couture(t, [[x0 + 4, y0 + 22], [x0 + I.l - 4, y0 + 22]], .4 + .4 * Math.sin(temps * 2 + i), 9);
}
const crete = x => 150 + Math.sin(x * .012) * 26 + Math.sin(x * .031 + 1) * 12 + fbm(x * .02, 0, 3, 804) * 30;
function peindreTas(t) {
  // au loin, un autre tas, plus haut, noyé dans la brume violette
  remplir(t, 0, 100, W, SOL, (x, y) => {
    const c2 = 128 + Math.sin(x * .008 + 2) * 30 + fbm(x * .015, 3, 3, 807) * 34;
    if (y < c2) return 0;
    const v = 30 + (fbm(x * .04, y * .04, 2, 808) - .5) * 10 + (y - c2) * .05;
    return VIDE.tramer(v * 1.1, v * .7, v * 1.6, x, y, 1.6);
  });
  // la montagne de déchets, du fond au sol
  remplir(t, 0, 140, W, SOL, (x, y) => {
    const cr = crete(x);
    if (y < cr) return 0;
    const v = 30 + (y - cr) * .2 + (fbm(x * .05, y * .05, 3, 805) - .5) * 30;
    return ROUILLE.tramer(v * 1.4, v, v * .7, x, y, 1.4);
  });
  // des cassettes vidéo, des bobines, des manettes, des blocs, des tuyaux, jetés dans le tas
  for (let i = 0; i < 70; i++) {
    const x = 10 + hacher(i, 1, 806) * 940 | 0, y = 168 + Math.pow(hacher(i, 2, 806), .7) * 74 | 0, k = hacher(i, 3, 806);
    if (k < .25) { forme(t, x, y, x + 22, y + 13, (a, b) => (b < y + 3 ? C.g2 : C.g1)); t.rect(x + 4, y + 5, 5, 5, C.g5); t.rect(x + 13, y + 5, 5, 5, C.g5); }
    else if (k < .45) { forme(t, x, y, x + 20, y + 20, (a, b) => { const d = Math.hypot(a - x - 10, b - y - 10); return d < 10 ? (d < 3 ? C.g6 : (Math.atan2(b - y - 10, a - x - 10) * 3 | 0) & 1 ? C.g3 : C.g4) : 0; }); }
    else if (k < .6) bloc(t, 'IOTLSZJ'[i % 7], x, y, 8, i & 1);
    else if (k < .88) { forme(t, x, y, x + 16, y + 9, (a, b) => (b < y + 2 ? C.g6 : C.g4)); t.rect(x + 3, y + 3, 2, 2, C.r2); t.rect(x + 10, y + 3, 2, 2, C.b2); }
    else forme(t, x, y, x + 14, y + 26, (a, b) => (a < x + 3 ? C.e4 : a > x + 10 ? C.e1 : C.e2));
  }
  // la crête prend la lumière violette du trou (plus fort près de lui), le bas s'enfonce dans l'ombre
  for (let x = 0; x < W; x++) {
    const cr = Math.ceil(crete(x)), k = .75 - Math.abs(x - CREUX[0]) / 900;
    for (let d = 0; d < 9; d++) t.teinte(x, cr + d, PAL, d < 2 ? C.u6 : C.u5, k * (1 - d / 9));
  }
  for (let y = 200; y < SOL; y++) for (let x = 0; x < W; x++) t.teinte(x, y, PAL, C.u0, .3 * (y - 200) / 50);
  // deux bornes d'arcade cassées, de travers (gauche), et un vieux projecteur (droite)
  for (const [x0, pench] of [[176, -.12], [246, .1]]) {
    forme(t, x0, 168, x0 + 40, SOL + 6, (x, y) => {
      const u = x - x0 - (y - 168) * pench;
      if (u < 0 || u > 40) return 0;
      if (y > 186 && y < 212 && u > 6 && u < 34) return C.k;
      return u < 4 || u > 36 ? C.u3 : y < 180 ? C.p1 : C.u4;
    });
  }
  // le projecteur de cinéma rouillé, et ses deux bobines
  forme(t, 650, 196, 734, SOL + 4, (x, y) => (y < 210 ? C.g3 : x < 660 ? C.g4 : C.g2));
  for (const cx of [668, 712]) forme(t, cx - 16, 164, cx + 16, 196, (x, y) => (Math.hypot(x - cx, y - 180) < 15 ? ((Math.hypot(x - cx, y - 180) < 4) ? C.g6 : C.g4) : 0));
}
function peindreSol(t) {
  // trois mondes recousus : la pelouse 8 bits (gauche), le pavé du cartoon
  // (milieu), le damier violet d'Umbra (droite, vers la sortie)
  const zone = (x, y) => {
    const a = 330 + Math.sin(y * .04) * 20, b = 640 + Math.sin(y * .05 + 2) * 18;
    return x < a ? 0 : x < b ? 1 : 2;
  };
  remplir(t, 0, SOL, W, H, (x, y) => {
    const z = zone(x, y), p = (y - SOL) / (H - SOL);
    if (z === 0) {
      // la pelouse 8 bits, en damier qui fuit vers le fond, l'herbe en touffes carrées
      const w = 34 + p * 22, c = (Math.floor((x - 480) / w + 50) + Math.floor((y - SOL) / (12 + p * 14))) & 1;
      if (y < SOL + 3) return C.e4;
      const touffe = hacher(x >> 2, y >> 2, 811) > .985;
      return touffe ? C.e3 : c ? C.e2 : C.e1;
    }
    if (z === 1) {
      const rang = (y - SOL) / (10 + p * 12) | 0, dec = rang & 1 ? 14 : 0, joint = (x + dec) % 28 < 2 || ((y - SOL) % (10 + p * 12 | 0)) < 1.5;
      if (joint) return C.g1;
      const usure = fbm(x * .04, y * .06, 3, 812);
      return GRIS.tramer(150 + usure * 50 - p * 30, 150 + usure * 50 - p * 30, 144 + usure * 50 - p * 30, x, y, 1.4);
    }
    const w = 36 + p * 24, c = (Math.floor((x - 480) / w + 50) + Math.floor((y - SOL) / (14 + p * 16))) & 1;
    const ligne = ((x - 480) / w + 50) % 1 < .04 || ((y - SOL) / (14 + p * 16)) % 1 < .06;
    return ligne ? C.u4 : c ? C.u3 : C.u2;
  });
  // la pelouse est vieille : ses couleurs ont passé
  for (let y = SOL; y < H; y++) for (let x = 0; x < 380; x++) if (x < 330 + Math.sin(y * .04) * 20) t.teinte(x, y, PAL, C.u1, .22);
  // le sol est plus sombre au fond, contre le tas
  for (let y = SOL; y < SOL + 70; y++) for (let x = 0; x < W; x++) t.teinte(x, y, PAL, C.k, .45 * (1 - (y - SOL) / 70));
  // des débris posés au sol, sur les bords (on ne marche pas dessus : ils sont plats)
  for (const [x, y, k] of [[70, 560, 0], [140, 300, 1], [420, 572, 2], [520, 296, 3], [880, 566, 4], [300, 470, 5]]) {
    if (k === 0 || k === 4) { // une bande de film déroulée
      for (let i = 0; i < 9; i++) { t.rect(x + i * 7, y + Math.round(Math.sin(i * .8) * 3), 7, 9, C.g1); t.rect(x + i * 7 + 1, y + 2 + Math.round(Math.sin(i * .8) * 3), 5, 5, C.g5); }
    } else if (k === 1) bloc(t, 'T', x, y, 10);
    else if (k === 2) { forme(t, x, y, x + 26, y + 12, (a, b) => (b < y + 3 ? C.g6 : C.g4)); t.rect(x + 4, y + 4, 3, 3, C.r2); t.rect(x + 18, y + 4, 3, 3, C.b2); }
    else if (k === 3) { forme(t, x, y, x + 18, y + 8, (a, b) => (Math.hypot((a - x - 9) / 9, (b - y - 4) / 4) < 1 ? (b < y + 3 ? C.j3 : C.j2) : 0)); }
    else forme(t, x, y, x + 12, y + 12, (a, b) => ((a + b) & 2 ? C.g6 : C.g2));
    ombreSol(t, x + 12, y + 12, 16, 4, .4);
  }
  // les coutures entre les trois mondes
  const a = [], b = [];
  for (let y = SOL; y <= H; y += 12) { a.push([330 + Math.sin(y * .04) * 20, y]); b.push([640 + Math.sin(y * .05 + 2) * 18, y]); }
  couture(t, a, .8); couture(t, b, .8);
  // l'ombre du tas sur le sol
  remplir(t, 0, SOL, W, SOL + 26, (x, y) => { t.teinte(x, y, PAL, C.k, .5 * (1 - (y - SOL) / 26)); return 0; });
}
// La matière en plus : la pelouse vieillie, de la terre, des flaques d'encre violette
// le long des coutures, des débris posés sur les bords, une brume violette au fond.
function enrichir(t) {
  const bord = y => 330 + Math.sin(y * .04) * 20;
  for (let y = SOL; y < H; y++) for (let x = 0; x < W; x++) {
    const p = (y - SOL) / (H - SOL);
    if (x < bord(y)) {
      t.teinte(x, y, PAL, C.u1, .18);
      const terre = fbm(x * .025, y * .04, 3, 861);
      if (terre > .62) t.px[y * t.l + x] = ROUILLE.tramer(110 + (terre - .62) * 200, 70, 40, x, y, 1.4);
      else if (terre > .57) t.teinte(x, y, PAL, C.z3, .4);
    }
    // la brume violette, là où le sol touche le tas
    if (p < .2) t.teinte(x, y, PAL, C.u4, .32 * (1 - p / .2));
  }
  // les flaques d'encre violette qui suintent des coutures (brillantes)
  for (const [cx, cy, r] of [[338, 330, 30], [318, 470, 40], [652, 380, 34], [636, 540, 44], [470, 560, 22]]) {
    forme(t, cx - r, cy - r * .35, cx + r, cy + r * .35, (x, y) => {
      const d = Math.hypot((x - cx) / r, (y - cy) / (r * .35)) + (hacher(x >> 2, y >> 2, 862) - .5) * .25;
      return d < 1 ? (d < .45 && y < cy ? C.u6 : d < .8 ? C.u4 : C.u3) : 0;
    }, C.u1);
    t.rect(cx - r * .4, cy - r * .18, 4, 2, C.u7);
  }
  // les débris sur les bords de la salle (le milieu reste libre pour se battre)
  const tele = (x, y) => {                 // une vieille télé cathodique, écran fendu
    forme(t, x, y, x + 46, y + 38, (a, b) => (b < y + 4 ? C.g5 : a > x + 40 ? C.g2 : C.g3));
    forme(t, x + 5, y + 6, x + 34, y + 30, (a, b) => (((a + b) >> 2) & 1 ? C.b1 : C.k), 0);
    t.ligne(x + 10, y + 8, x + 26, y + 28, C.c3); t.ligne(x + 26, y + 28, x + 30, y + 18, C.c3);
    t.rect(x + 37, y + 10, 3, 3, C.r2); t.rect(x + 37, y + 18, 3, 3, C.g6);
    ombreSol(t, x + 23, y + 40, 30, 6, .55);
  };
  const pneu = (x, y) => { forme(t, x - 16, y - 9, x + 16, y + 9, (a, b) => { const d = Math.hypot((a - x) / 16, (b - y) / 9); return d < 1 ? (d < .45 ? C.k : d < .55 ? C.g3 : C.g1) : 0; }); ombreSol(t, x, y + 10, 20, 4, .5); };
  const manette = (x, y) => { forme(t, x, y, x + 30, y + 14, (a, b) => (b < y + 3 ? C.g6 : C.g5)); t.rect(x + 5, y + 5, 6, 2, C.k); t.rect(x + 7, y + 3, 2, 6, C.k); t.rect(x + 20, y + 5, 3, 3, C.r2); t.rect(x + 24, y + 4, 3, 3, C.r2); t.ligne(x + 15, y, x + 22, y - 14, C.g1); ombreSol(t, x + 15, y + 15, 20, 4, .5); };
  const cassette = (x, y) => { forme(t, x, y, x + 28, y + 16, (a, b) => (b < y + 3 ? C.g2 : C.g1)); t.rect(x + 3, y + 3, 22, 6, C.g6); t.rect(x + 6, y + 10, 4, 4, C.g4); t.rect(x + 18, y + 10, 4, 4, C.g4); for (let i = 0; i < 14; i++) t.pt(x + 28 + i * 2, y + 12 + Math.round(Math.sin(i * .7) * 3), C.g2); ombreSol(t, x + 14, y + 17, 18, 4, .5); };
  tele(64, 300); pneu(240, 560); manette(120, 470); cassette(560, 574);
  tele(860, 520); pneu(800, 300); cassette(720, 470); manette(400, 284);
  bloc(t, 'L', 30, 540, 10); bloc(t, 'S', 900, 400, 10); bloc(t, 'O', 520, 300, 10);
}
let FOND = null, DEVANT = null, LUEURS = null;
function peindreFond() {
  const t = new Toile(W, H);
  peindreCiel(t);
  const ciel = t.px.slice(0, W * SOL);
  peindreTas(t);
  peindreSol(t);
  enrichir(t);
  panneau(t);
  // le masque du premier plan : tous les pixels du haut qui ne sont plus du ciel
  DEVANT = [];
  for (let k = 0; k < W * SOL; k++) if (t.px[k] !== ciel[k]) DEVANT.push(k);
  vignette(t, C.u0, .5);
  FOND = t;
  const devant = new Uint8Array(W * SOL); for (const k of DEVANT) devant[k] = 1;
  // ne garder d'un calque que le ciel (posé avant les fissures) ou que ce qui est devant (posé après)
  const garder = (c, ciel) => { for (let k = 0; k < W * SOL; k++) if (!!devant[k] === ciel) c.px[k] = t.px[k]; };
  LUEURS = {
    trou: calque(t, c => { halo(c, CREUX[0], CREUX[1], 135, C.u5, .24, 1.6); garder(c, true); }),
    eclair: calque(t, c => { halo(c, CREUX[0], CREUX[1] + 20, 300, C.u7, .22, 1.4); garder(c, true); }),
    panneauCiel: calque(t, c => { halo(c, 730, 120, 170, C.c2, .08); garder(c, true); }),
    panneauBas: calque(t, c => { halo(c, 730, 120, 170, C.c2, .08); halo(c, 760, 330, 150, C.c2, .1, 2.2); garder(c, false); }),
    forgotten: calque(t, c => texteNeon(c, 'FORGOTTEN', 574, 100, N_CYAN, 4, 1)),
    world: calque(t, c => texteNeon(c, 'WORLD', 760, 122, N_VIOLET, 4, 1)),
    coutureA: calque(t, c => { for (let y = SOL + 10; y < H; y += 46) halo(c, 330 + Math.sin(y * .04) * 20, y, 26, C.u6, .1); }),
    coutureB: calque(t, c => { for (let y = SOL + 10; y < H; y += 46) halo(c, 640 + Math.sin(y * .05 + 2) * 18, y, 26, C.u6, .1); }),
  };
}
// FORGOTTEN WORLD : penchée sur le tas, deux lettres mortes qui grésillent.
// Le panneau est dans le fond ; ses lettres et sa lueur sont des calques.
function panneau(t) {
  forme(t, 560, 92, 900, 146, () => C.u1, C.u4);
  t.rect(600, 146, 4, 40, C.z2); t.rect(860, 146, 4, 40, C.z2);
  texteNeon(t, 'FORGOTTEN', 574, 100, N_CYAN, 4, 0);
  texteNeon(t, 'WORLD', 760, 122, N_VIOLET, 4, 0);
}
function enseigne(t, temps) {
  const k = gresille(temps, 3);
  LUEURS.forgotten.poser(t, k); LUEURS.world.poser(t, gresille(temps, 9));
  if (k > .5) LUEURS.panneauBas.poser(t, 1);
}
// les coutures du sol pulsent doucement (l'une après l'autre)
function coutures(t, temps) {
  const k = .5 + .5 * Math.sin(temps * 2.4);
  LUEURS.coutureA.poser(t, k); LUEURS.coutureB.poser(t, 1 - k);
}
// des fumerolles qui montent du tas
const VOLUTES = champ(.06, 870);
function fumerolles(t, temps) {
  for (const [cx, base] of [[120, 196], [540, 190], [880, 188]]) {
    fumee(t, PAL, VOLUTES, [cx - 30, base - 110, cx + 30, base], temps * 3 + cx, temps * 22, .5, .6, C.u5, 1, (x, y) => {
      const p = (base - y) / 110, w = 6 + p * 22, d = Math.abs(x - cx - Math.sin(y * .05 + temps) * 6 * p) / w;
      return d < 1 ? (1 - d) * (1 - p * .6) * 1.6 : 0;
    });
  }
}
// les étincelles de la borne cassée, la neige des télés, les flaques qui miroitent
function petitsRiens(t, temps) {
  const c = Math.floor(temps * 2.5);
  if (hacher(c, 0, 871) < .6) for (let i = 0; i < 6; i++) {
    const q = (temps * 2.5) % 1, a = -1.2 - hacher(c, i, 872) * 1.6, v = 20 + hacher(c, i + 9, 872) * 30;
    const x = Math.round(210 + Math.cos(a) * v * q), y = Math.round(214 + Math.sin(a) * v * q + q * q * 40);
    t.pt(x, y, q < .4 ? C.w : C.j2);
  }
  for (const [x, y] of [[64, 300], [860, 520]]) for (let yy = y + 7; yy < y + 30; yy++) for (let xx = x + 6; xx < x + 34; xx++) {
    if (((xx + yy) >> 2) & 1 && hacher(xx, yy + Math.floor(temps * 15) * 97, 873) > .55) t.pt(xx, yy, hacher(xx, yy, Math.floor(temps * 15)) > .5 ? C.g5 : C.g3);
  }
  for (const [cx, cy, r] of [[338, 330, 30], [318, 470, 40], [652, 380, 34], [636, 540, 44], [470, 560, 22]]) {
    const q = (temps * .4 + cx * .01) % 1, x = Math.round(cx - r * .7 + q * r * 1.4);
    t.hl(x - 2, x + 2, Math.round(cy - r * .12), C.u7); t.pt(x, Math.round(cy - r * .12) - 1, C.w);
  }
}
export function creer() {
  if (!FOND) peindreFond();
  const t = new Toile(W, H);
  function image(temps) {
    t.copier(FOND);
    if (gresille(temps, 3) > .5) LUEURS.panneauCiel.poser(t, 1);
    cielCraque(t, temps);
    for (const k of DEVANT) t.px[k] = FOND.px[k];      // le tas repasse devant le ciel
    fumerolles(t, temps);
    ILES.forEach((I, i) => ile(t, I, temps, i));
    enseigne(t, temps);
    coutures(t, temps);
    petitsRiens(t, temps);
    // l'écran d'une borne cassée qui clignote encore
    if (Math.sin(temps * 5) > -.3) { t.rect(186, 190, 22, 18, (Math.floor(temps * 3) & 1) ? C.c1 : C.b1); texte(t, 'GAME', 188, 193, C.c3); texte(t, 'OVER', 188, 200, C.r3); }
    ombreSol(t, 480, SOL + 2, 1, 1, 0);
    return t;
  }
  return { image };
}
void H; void GRIS;
