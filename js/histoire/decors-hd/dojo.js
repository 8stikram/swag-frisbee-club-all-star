// ---------------------------------------------------------------------------
// LE DOJO DU SECOND — chapitre 9, salle 10 : le boss RYLO ZORGETA (Final
// Flash, portails des ténèbres, trois sabres laser). Salle d'armes sombre.
//
// LUMIÈRE (déclarée d'abord) :
//  - trois hautes MEURTRIÈRES sur l'espace : une lumière froide, blanc-bleu,
//    qui tombe en rais obliques sur les tatamis (de la poussière y flotte) ;
//  - les TROIS SABRES LASER du râtelier (rouge à garde, violet, bleu) : ils
//    bourdonnent, leur lueur tremble sur le bois laqué ;
//  - derrière les cloisons de papier, un VIOLET sourd d'Umbra ;
//  - deux bougies au pied de l'armure.
//
// MATIÈRES : bois laqué noir, cloisons de papier tendues sur des lattes,
// tatamis noirs bordés de violet, étoffe des bannières de l'Hydre, acier
// noir et cordons rouges de l'armure, bois des sabres d'entraînement,
// bronze du brûle-parfum.
//
// CE QUI BOUGE : les bannières qui ondulent, les sabres (bourdonnement,
// lueur), la fumée d'encens, la poussière dans les rais, les étoiles et la
// planète dans les meurtrières, les bougies.
//
// Plan : armure x 60-170, bannières x 226 et 690, meurtrières x 330-630,
// râtelier des sabres x 400-560, sabres de bois x 800-920.
// ---------------------------------------------------------------------------
import { W, H, PAL, C, UMBRA, ACIER, BOIS, OR, ROUGE, CREME, VIOLET, lumiere, rangs, reflets, vueEspace, flaque, salir, forme, texte, halo, gresille, ombrePied, ombreSol,
  espace, etoiles, scintiller, banniere, poserBanniere, embleme, Toile, fbm, hacher, lisse, bayer, calque, champ, fumee } from './hydre.js';

export const BORNES = [50, 262, 910, 588];
export const SORTIE = [870, 300, 960, 520];
export const OBSTACLES = [];

const SOL = 250, FENTES = [360, 480, 600], SABRES = [[C.r5, C.r6, 0], [C.p4, C.p5, 1], [C.c4, C.c5, 2]];
const L = lumiere([.32, .3, .4], [.5, .46, .6], [
  ...FENTES.map(x => ({ x, y: 120, rx: 70, ry: 120, c: [.7, .85, 1.15], k: .45, fy: 360, frx: 90, fry: 120, kf: .4 })),
  { x: 480, y: 210, rx: 150, ry: 70, c: [.9, .5, 1.0], k: .45, fy: 290, frx: 160, fry: 50, kf: .35 },
  { x: 115, y: 200, rx: 80, ry: 70, c: [1.1, .7, .4], k: .35, fy: 280, frx: 80, fry: 30, kf: .3 },
]);
const laque = (v, x, y, sol = false) => (sol ? L.sol : L.mur)(UMBRA, v * .7, v * .6, v * .95, x, y, 2);

function peindreMur(t) {
  for (let y = 0; y < SOL; y++) for (let x = 0; x < W; x++) {
    let c;
    if (y < 30 || y > 228) {
      // la poutre haute et la plinthe de bois laqué noir, un reflet net
      const v = y < 30 ? (y === 27 ? 130 : y > 27 ? 20 : 46) : (y === 229 ? 140 : 40);
      c = laque(v, x, y);
    } else {
      // les cloisons de papier tendu, lattes noires, lumière violette derrière
      const px = x % 120, lx = px % 30, ly = (y - 30) % 33;
      if (px < 6) { c = laque(px === 1 ? 110 : 44, x, y); }
      else if (lx === 0 || ly === 0) c = laque(30, x, y);
      else {
        const v = 70 + (fbm(x * .05, y * .05, 2, 1600) - .5) * 10 + Math.max(0, 1 - Math.abs(y - 140) / 120) * 30;
        c = L.mur(VIOLET, v * .55, v * .35, v * .9, x, y, 1.6);
      }
    }
    t.px[y * W + x] = c;
  }
}
// les meurtrières : trois fentes hautes sur l'espace, une planète pâle
const PLA = [500, 110, 54];
const dansFente = (x, y) => y > 44 && y < 196 && FENTES.some(f => Math.abs(x - f) < 16);
const VUE = vueEspace({ x0: 330, y0: 40, x1: 640, y1: 200, garder: dansFente, graine: 1620, neb: 'bleu', n: 70, vit: 2.5,
  planete: { x: PLA[0], y: PLA[1] + 10, r: 70, type: 'glace', vit: 1.2, graine: 1621 }, lune: { x: 368, y: 72, r: 8, graine: 1622 } });
function peindreFentes(t) {
  VUE.peindre(t);
  for (const f of FENTES) forme(t, f - 20, 38, f + 20, 202, (x, y) => (Math.abs(x - f) < 16 && y > 44 && y < 196 ? 0 : laque(Math.abs(x - f) > 18 ? 120 : 60, x, y)));
}
function peindreArmure(t) {
  const cx = 115;
  // le présentoir, l'armure noire aux cordons rouges, le casque à cornes, le masque
  forme(t, cx - 40, 234, cx + 40, 248, (x, y) => laque(y < 237 ? 140 : 50, x, y));
  forme(t, cx - 26, 150, cx + 26, 234, (x, y) => {
    const u = (x - cx) / 26, v = (y - 150) / 84;
    const larg = v < .3 ? 1 : v < .55 ? .8 : .95;
    if (Math.abs(u) > larg) return 0;
    if ((y - 150) % 9 === 0) return C.r3;                                                   // les laçages rouges
    return laque(70 - u * 40 + ((x - cx + 40) % 8 < 2 ? 20 : 0), x, y);
  });
  forme(t, cx - 16, 110, cx + 16, 150, (x, y) => {
    const d = Math.hypot((x - cx) / 16, (y - 132) / 20);
    if (d > 1) return 0;
    if (y > 130 && y < 140 && Math.abs(x - cx) < 10) return Math.abs(x - cx) < 1 ? C.u3 : C.k;   // la fente du masque
    return laque(90 - (x - cx) * 2, x, y);
  });
  for (const s of [-1, 1]) for (let k = 0; k < 22; k++) t.rect(cx + s * (10 + k * .8), 116 - k * 1.2, 2, 2, k > 16 ? C.o5 : C.o3);   // les cornes dorées
  embleme(t, cx, 186, 1, C.o3);
  ombrePied(t, cx - 40, cx + 40, 249);
}
function peindreRatelier(t) {
  forme(t, 396, 182, 564, 192, (x, y) => laque(y < 185 ? 150 : 60, x, y));
  for (const px of [404, 556]) forme(t, px - 4, 192, px + 4, 248, (x) => laque(x < px ? 110 : 40, x, 220));
  forme(t, 396, 236, 564, 242, (x, y) => laque(y < 238 ? 120 : 50, x, y));
  // les trois poignées (les lames de lumière sont animées)
  SABRES.forEach((_, i) => {
    const y = 198 + i * 13;
    forme(t, 420, y - 3, 452, y + 3, (x, yy) => (yy < y - 1 ? C.m7 : (x - 420) % 6 < 2 ? C.k : C.m4));
    if (i === 0) forme(t, 452, y - 6, 456, y + 6, () => C.m5);                                     // la garde
  });
  ombrePied(t, 396, 564, 249);
}
function peindreBokken(t) {
  forme(t, 796, 120, 924, 128, (x, y) => laque(y < 122 ? 150 : 60, x, y));
  forme(t, 796, 230, 924, 238, (x, y) => laque(y < 232 ? 150 : 60, x, y));
  for (let i = 0; i < 6; i++) {
    const x = 806 + i * 21, h = i === 2 ? 150 : 106;
    forme(t, x - 2, 238 - h, x + 2, 236, (xx, y) => (y < 238 - h + 4 && i === 2 ? C.m6 : L.mur(BOIS, xx === x - 2 ? 210 : 140, xx === x - 2 ? 150 : 96, 60, xx, y)));
    if (i === 2) forme(t, x - 6, 150, x + 6, 156, () => C.r3);
  }
  ombrePied(t, 796, 924, 249);
}
const RG = rangs(SOL, 12, 22);
function peindreSol(t) {
  for (let y = SOL; y < H; y++) {
    const k = RG.R[y], jy = RG.J[y], rh = RG.RH[y];
    for (let x = 0; x < W; x++) {
      // les tatamis : grands rectangles, deux rangées par tatami, en quinconce
      const tat = k >> 1, off = (tat & 1) * 80, p = (y - SOL) / (H - SOL), xs = 480 + (x - 480) / (.72 + p * .28), jx = ((xs + off) % 160 + 160) % 160;
      const bordH = (k & 1) === 0 && jy < 2, bordB = (k & 1) === 1 && jy >= rh - 2, bordV = jx < 2.5;
      let v = 78 + (fbm(xs * .02, y * .5, 2, 1603) - .5) * 8 + (y % 3 === 0 ? -8 : y % 3 === 1 ? 5 : 0);
      const o = L.lire(true, x, y), l = (o.r + o.g + o.b) / 3;
      let c;
      if (bordH || bordB || bordV) c = VIOLET.tramer(60 * l, 22 * l, 90 * l, x, y, 1.6);
      else c = UMBRA.tramer(v * .72 * l, v * .66 * l, v * .9 * l, x, y, 1.6);
      t.px[y * W + x] = c;
    }
  }
}

// ---- ce qui bouge -----------------------------------------------------------------
const BAN = [banniere(64, 170, 0), banniere(64, 170, 2)];
const ETS = etoiles(50, 330, 44, 640, 196, 1604);
function sabres(t, temps) {
  SABRES.forEach(([coul, coeur, i]) => {
    const y = 198 + i * 13, x0 = 456, l = 92 + Math.round(Math.sin(temps * 40 + i) * 1.2);
    const hum = .8 + .2 * Math.sin(temps * 23 + i * 2);
    for (let x = x0; x < x0 + l; x++) {
      const crepi = i === 0 ? Math.round(hacher(x, Math.floor(temps * 24), 1605) * 2 - 1) : 0;   // la lame instable, rouge
      t.pt(x, y - 1 + (crepi < 0 ? -1 : 0), coul); t.pt(x, y, coeur); t.pt(x, y + 1 + (crepi > 0 ? 1 : 0), coul);
    }
    t.pt(x0 + l, y, coul);
    for (let x = x0; x < x0 + l; x += 4) halo(t, x, y, 9, coul, .14 * hum);
    if (i === 0) for (const s of [-1, 1]) for (let k = 0; k < 8; k++) t.pt(454, y + s * (6 + k), k < 6 ? coeur : coul);   // la garde
  });
}
const ENC = champ(.05, 1606);
function encens(t, temps) {
  // le brûle-parfum de bronze devant le râtelier, et sa fumée en volutes
  forme(t, 470, 246, 490, 256, (x, y) => (y < 248 ? C.o5 : C.o3));
  t.pt(480, 245, Math.floor(temps * 3) & 1 ? C.f5 : C.f3);
  fumee(t, PAL, ENC, [440, 120, 520, 246], Math.sin(temps * .4) * 8, -temps * 14, .35, 1.6, C.u8, 1.2,
    (x, y) => { const p = (246 - y) / 126, cx = 480 + Math.sin(p * 6 + temps * .8) * (6 + p * 12); return 1.8 * Math.max(0, 1 - Math.abs(x - cx) / (3 + p * 14)) * (1 - p * .7); });
}
function poussiere(t, temps) {
  FENTES.forEach((f, i) => {
    for (let k = 0; k < 10; k++) {
      const p = (temps * .04 + hacher(k, i, 1607)) % 1, y = Math.round(200 + p * 260), x = Math.round(f + (y - 200) * .55 - 14 + hacher(k, i + 3, 1607) * 28 + Math.sin(temps * .6 + k) * 4);
      if ((Math.floor(temps * 1.5) + k) % 3) t.pt(x, y, C.u8);
    }
  });
}
function bougies(t, temps) {
  for (const [x, i] of [[78, 0], [152, 1]]) {
    t.rect(x - 2, 226, 4, 8, C.q4);
    const f = Math.sin(temps * 12 + i * 2) * .5 + .5;
    t.rect(x - 1, 222 - Math.round(f), 2, 4, C.f4); t.pt(x, 221 - Math.round(f), C.f6);
    halo(t, x, 223, 12, C.f4, .3);
  }
}

// deux lanternes de papier rouge qui se balancent devant les bannières
const LANTERNES_P = [[160, 60], [800, 60]];
function lanternesP(t, temps) {
  LANTERNES_P.forEach(([x, y], i) => {
    const a = Math.sin(temps * .9 + i * 2) * .06, lx = Math.round(x + Math.sin(a) * 40), ly = y + 40;
    t.ligne(x, 30, lx, ly - 18, C.k);
    forme(t, lx - 15, ly - 20, lx + 15, ly + 20, (xx, yy) => {
      const u = (xx - lx) / 15, v = (yy - ly) / 20; if (u * u + v * v > 1) return 0;
      if (Math.abs(v) > .85) return C.k;
      if ((yy - ly + 16) % 6 === 0) return C.r3;
      return Math.abs(u) < .45 ? C.r6 : Math.abs(u) < .8 ? C.r5 : C.r4;
    });
    halo(t, lx, ly, 34, C.r5, .25 + .05 * Math.sin(temps * 7 + i));
  });
}
// des pétales roses qui tombent du bonsaï, lentement
function petales(t, temps) {
  for (let i = 0; i < 7; i++) {
    const per = 5 + i * .7, p = ((temps + i * 1.3) % per) / per, x = Math.round(40 + hacher(i, 0, 1624) * 50 + Math.sin(p * 9 + i) * 10 + p * 40), y = Math.round(500 + p * 80);
    t.pt(x, y, C.e4); t.pt(x + 1, y, C.e3);
  }
}
let FOND = null, RAIS = null, LUEURS = null;
function peindreFond() {
  const t = new Toile(W, H);
  peindreMur(t);
  peindreFentes(t);
  peindreArmure(t);
  peindreRatelier(t);
  peindreBokken(t);
  peindreSol(t);
  reflets(t, SOL, 70, .24);
  salir(t, 0, SOL + 6, W, H, 1623, { taches: 0, eraflures: 30, grains: 0, clair: C.u6 });
  // l'ensō (le cercle à l'encre) peint sur un rouleau, au-dessus des sabres de bois
  forme(t, 828, 34, 892, 112, (x, y) => (y < 38 || y > 108 ? C.b3 : C.q3));
  for (let a = .3; a < 6.0; a += .01) { const r = 20 + Math.sin(a * 3) * 1.5, e = 2 + Math.sin(a) * 1.5; for (let k = 0; k < e; k++) t.pt(Math.round(860 + Math.cos(a) * (r + k)), Math.round(72 + Math.sin(a) * (r + k)), C.k); }
  t.rect(888, 96, 4, 4, C.r4);
  // un bonsaï devant à gauche, un gong devant à droite
  forme(t, 14, 556, 74, 580, (x, y) => (y < 560 ? C.r4 : x < 20 ? C.r5 : C.r3));
  for (let i = 0; i < 26; i++) { const a = -1.4 + (i / 26) * 1.6, l = 20 + (i % 5) * 6; t.ligne(44, 556, Math.round(44 + Math.cos(a) * l), Math.round(556 + Math.sin(a) * l * .8 - 10), C.b3); }
  for (const [fx, fy, r] of [[30, 518, 14], [62, 510, 16], [46, 496, 12], [74, 528, 10]]) forme(t, fx - r, fy - r * .6, fx + r, fy + r * .6, (x, y) => { const d = Math.hypot((x - fx) / r, (y - fy) / (r * .6)) + (fbm(x * .3, y * .3, 2, 1625) - .5) * .6; if (d > 1) return 0; const f = fbm(x * .5, y * .5, 1, 1626); return f > .6 ? C.e4 : f > .38 ? C.e3 : C.e2; }, 0);
  forme(t, 884, 470, 950, 580, (x, y) => ((x < 890 || x > 944) && y > 474 ? L.mur(BOIS, 150, 90, 50, x, y) : y < 478 ? L.mur(BOIS, 170, 100, 60, x, y) : 0));
  forme(t, 892, 486, 942, 536, (x, y) => { const d = Math.hypot(x - 917, y - 511); return d < 24 ? (d < 6 ? C.o5 : d > 21 ? C.o3 : (x + y) % 9 === 0 ? C.o6 : C.o4) : 0; });
  for (const [lx] of LANTERNES_P) flaque(t, lx, 290, 80, 24, C.f3, .25);
  FOND = t;
  // les rais de lumière froide, obliques, jusqu'aux tatamis
  RAIS = calque(t, c => {
    for (const f of FENTES) for (let y = 196; y < H; y++) {
      const dx = (y - 196) * .55, r = 14 + (y - 196) * .06;
      for (let x = Math.floor(f + dx - r); x <= f + dx + r; x++) {
        const k = (1 - Math.abs(x - f - dx) / r) * (y < SOL ? .3 : .34 * Math.exp(-(y - SOL) / 220));
        if (k > .04 && ((x + y) & 1)) c.teinte(x, y, PAL, C.c5, k);
      }
    }
  });
  // la lueur des sabres sur le bois laqué et les tatamis
  LUEURS = SABRES.map(([coul, , i]) => calque(t, c => {
    for (let y = 120; y < 380; y++) for (let x = 330; x < 680; x++) {
      const g = Math.exp(-(((x - 500) / 90) ** 2) - (((y - 205 - i * 13) / 45) ** 2)) * .2;
      if (bayer(x + i * 3, y) < g) c.teinte(x, y, PAL, coul, .35);
    }
  }));
}
export function creer() {
  if (!FOND) peindreFond();
  const t = new Toile(W, H);
  function image(temps) {
    t.copier(FOND);
    RAIS.poser(t, .8 + .2 * Math.sin(temps * .5));
    LUEURS.forEach((l, i) => l.poser(t, .7 + .3 * Math.sin(temps * 17 + i * 2.3) * Math.sin(temps * 3.1 + i)));
    VUE.image(t, temps);
    lanternesP(t, temps);
    petales(t, temps);
    poserBanniere(t, BAN[0], 194, 34, temps, 1, 0);
    poserBanniere(t, BAN[1], 658, 34, temps, 1, 1.4);
    poussiere(t, temps);
    sabres(t, temps);
    encens(t, temps);
    bougies(t, temps);
    return t;
  }
  return { image };
}
void ACIER; void OR; void ROUGE; void CREME; void texte; void gresille; void ombreSol; void lisse;
