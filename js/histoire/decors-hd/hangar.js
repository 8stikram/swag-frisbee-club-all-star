// ---------------------------------------------------------------------------
// LA SOUTE — chapitre 9, salle 1 : l'abordage. C'est NOTRE vaisseau (mêmes
// matières que le décor `vaisseau`) : des matelots-fusions de l'Hydre ont
// percé la coque et entrent par un tube d'abordage violet.
//
// LUMIÈRE (déclarée d'abord) :
//  - deux bandeaux cyan au plafond, la lumière de bord, froide ;
//  - par la BRÈCHE à droite, le violet du tube d'abordage : une lueur
//    organique qui pulse, qui coule sur le sol et remonte sur les tôles ;
//  - l'ALARME (ETAT.alarme) : deux gyrophares rouges, un faisceau qui tourne
//    et balaie la soute ; les bandeaux baissent.
//
// MATIÈRES : tôles bleu nuit rivetées, laiton, bois des caisses du club,
// bandes jaunes et noires, verre de la console ; le tube : chair violette
// annelée d'Umbra, crocs d'abordage noirs à pointe d'or ; la tôle déchirée,
// pliée vers l'intérieur, ses bords à vif.
//
// CE QUI BOUGE : les bandeaux qui grésillent, l'anneau de lumière qui court
// dans le tube (une onde qui s'enfonce), les étincelles des bords déchirés,
// la vapeur du tuyau crevé, le crochet du palan qui se balance, la console
// (ALERTE BRÈCHE, voyants), le balisage cyan au sol, l'alarme.
//
// Plan : caisses x 50-250, porte de soute x 360-640, console x 670-730,
// brèche (centre 872, 150) jusqu'au bord droit (la sortie : le tube).
// ---------------------------------------------------------------------------
import { W, H, PAL, C, BLEU, BOIS, OR, VIOLET, UMBRA, ACIER, lumiere, rangs, tole, vueEspace, flaque, salir, cable, grilleSol, reflets, forme, remplir, texte, halo, tube, gresille, ombrePied, ombreSol,
  gyrophare, lampeGyro, logo, Toile, fbm, hacher, lisse, bayer, calque, champ, fumee } from './hydre.js';

export const BORNES = [50, 262, 910, 588];
export const SORTIE = [870, 300, 960, 520];
export const OBSTACLES = [];
// Ce que le script règle : l'alarme qui tourne
export const ETAT = { alarme: true };

const PLAF = 40, SOL = 250, COUPE = 584;
const BR = { x: 872, y: 150, rx: 96, ry: 104 };        // la brèche
const FUITE = [790, 58];                                // le tuyau crevé

const L = lumiere([.3, .33, .5], [.36, .4, .58], [
  { x: 170, y: 40, rx: 220, ry: 170, c: [.45, .7, .95], k: .5, fy: 360, frx: 200, fry: 90, kf: .35 },
  { x: 500, y: 40, rx: 220, ry: 170, c: [.45, .7, .95], k: .5, fy: 360, frx: 200, fry: 90, kf: .35 },
  { x: 880, y: 160, rx: 210, ry: 190, c: [.95, .35, 1.25], k: .95, fy: 330, frx: 240, fry: 110, kf: .9 },
  { x: 700, y: 150, rx: 60, ry: 60, c: [.4, .9, 1.0], k: .35 },
]);
const metal = (v, x, y, dur = 2) => L.mur(BLEU, v * .55, v * .64, v * 1.02, x, y, dur);
const metalS = (v, x, y, dur = 2) => L.sol(BLEU, v * .55, v * .64, v * 1.02, x, y, dur);

// la brèche : d < 1 dedans (bord déchiré, irrégulier)
function breche(x, y) {
  const a = Math.atan2(y - BR.y, x - BR.x);
  const dent = (fbm(a * 3 + 10, 0, 3, 951) - .5) * .32 + (hacher(Math.floor(a * 14 + 50), 0, 952) - .5) * .12;
  return Math.hypot((x - BR.x) / BR.rx, (y - BR.y) / BR.ry) - dent;
}

function peindrePlafond(t) {
  for (let y = 0; y < PLAF; y++) for (let x = 0; x < W; x++) {
    let c;
    if (y === 0) c = C.n6;
    else if (y < 4) c = y === 1 ? C.n5 : C.n4;
    else if (y < 10) { const nerv = x % 160 < 6; c = nerv ? (x % 160 === 0 ? C.n5 : C.n3) : ((x + y) % 6 < 2 ? C.n3 : C.n1); }
    else if (y === 10) c = C.k;
    else {
      let v = 30 + (y - 10) * .6, P = BLEU, tr = [.55, .64, 1.02];
      if (y >= 13 && y <= 21) { const u = (y - 17) / 4.5; v = 70 + (1 - u * u) * 90 - u * 40; if (y === 13 || y === 21) v = 12; }
      else if (y >= 24 && y <= 30) { const u = (y - 27) / 3.5; v = 60 + (1 - u * u) * 100 - u * 40; if (y === 24 || y === 30) v = 12; else { P = OR; tr = [1.25, .85, .45]; } }
      if (x % 96 < 5 && y >= 11 && y <= 33) { const cx = x % 96; v = cx === 0 ? 120 : cx === 4 ? 20 : 64; P = BLEU; tr = [.55, .64, 1.02]; }
      if (y >= 33) { v = y === 33 ? 110 : y === 39 ? 14 : 50; P = BLEU; tr = [.55, .64, 1.02]; }
      L.lire(false, x, y + 30);
      c = P.tramer(v * tr[0] * L.o.r, v * tr[1] * L.o.g, v * tr[2] * L.o.b, x, y, 2);
    }
    t.px[y * W + x] = c;
  }
  // le tuyau de laiton crevé au-dessus de la brèche : il fuit
  forme(t, FUITE[0] - 6, 22, FUITE[0] + 6, 32, (x, y) => (Math.hypot(x - FUITE[0], y - 27) < 5 ? (y < 26 ? C.o5 : C.o2) : 0));
  t.rect(FUITE[0] - 2, 30, 4, 3, C.k);
  // les vannes rouges, les bandeaux de lumière (éteints : ils sont dans un calque)
  for (const vx of [260, 620]) forme(t, vx - 7, 10, vx + 7, 24, (x, y) => {
    const d = Math.hypot(x - vx, (y - 17) * 1.1);
    if (d > 7) return 0; if (d > 5) return y < 17 ? C.r5 : C.r3;
    if (Math.abs(x - vx) < 1 || Math.abs(y - 17) < 1) return C.r3; return d < 2 ? C.m7 : 0;
  });
  for (const [a, b] of BANDEAUX) { t.rect(a, 34, b - a, 5, C.k); t.hl(a + 1, b - 2, 35, C.n4); t.hl(a + 1, b - 2, 36, C.n5); t.hl(a + 1, b - 2, 37, C.n4); }
  // le rail du palan
  t.rect(0, 40, 700, 6, C.n2); t.hl(0, 700, 40, C.n6); t.hl(0, 700, 45, C.k);
  for (let x = 20; x < 700; x += 60) t.rect(x, 41, 3, 4, C.n5);
}
const BANDEAUX = [[60, 280], [380, 620]];

function peindreMur(t) {
  for (let y = PLAF + 6; y < SOL; y++) for (let x = 0; x < W; x++) {
    let c;
    if (y < 52) c = metal(y === PLAF + 6 ? 16 : y === PLAF + 7 ? 120 : 66 - (y - 47) * 4, x, y);
    else if (y >= 186 && y < 194) {
      // la baguette de lumière du vaisseau (cyan), coupée par la brèche
      c = y === 186 || y === 193 ? C.k : y === 187 || y === 192 ? metal(70, x, y) : y === 189 ? C.c5 : C.c3;
      if (x > 700) c = y === 189 ? C.c1 : y === 186 || y === 193 ? C.k : C.n2;   // morte après la console
    } else if (y >= 230) {
      // plinthe : bandes de danger (la soute)
      if (y === 230) c = metal(110, x, y); else if (y === SOL - 1) c = C.k;
      else c = ((x + y) >> 3) & 1 ? L.mur(OR, 255, 210, 60, x, y, 3) : C.k;
    } else {
      const ph = y < 186 ? 67 : 36, y0 = y < 186 ? 52 : 194;
      let v = tole(x, y, 64, ph, y0, 953 + (y0 > 52 ? 7 : 0));
      v *= 1 - lisse(SOL - 40, SOL, y) * .25;
      c = metal(v, x, y);
    }
    t.px[y * W + x] = c;
  }
  // l'inscription au pochoir
  texte(t, 'SOUTE', 56, 62, C.n6, 3, C.n1); texte(t, 'B2', 130, 62, C.a2, 3, C.k);
  texte(t, 'AEROWORLD', 818, 62, C.n5, 1);
}

// les caisses du club, empilées contre le mur
function caisse(t, x0, y0, x1, y1, graine, marque) {
  forme(t, x0, y0, x1, y1, (x, y) => {
    const bx = x - x0, by = y - y0, l = x1 - x0, h = y1 - y0;
    const bord = bx < 4 || bx > l - 4 || by < 4 || by > h - 4;
    const diag = Math.abs((bx / l) - (by / h)) < .05;
    const coin = (bx < 7 || bx > l - 7) && (by < 7 || by > h - 7);
    if (coin) return L.mur(OR, 230, 160, 60, x, y, 2);
    let v = 120 + (hacher(Math.floor(by / 9), graine, 954) - .5) * 30 + (fbm(x * .4, y * .05, 2, 955) - .5) * 30;
    if (by % 9 === 0) v = 50;
    if (bord || diag) v += 25;
    v *= .95 - (bx / l) * .25;
    return L.mur(BOIS, v * 1.5, v * .78, v * .36, x, y, 2.2);
  });
  if (marque) {
    const cx = (x0 + x1) >> 1, cy = (y0 + y1) >> 1;
    texte(t, 'SFC', cx - 11, cy - 12, C.b1, 2);
    for (let a = 0; a < 6.28; a += .05) { t.pt(Math.round(cx + Math.cos(a) * 13), Math.round(cy + 7 + Math.sin(a) * 4), C.e2); t.pt(Math.round(cx + Math.cos(a) * 13), Math.round(cy + 8 + Math.sin(a) * 4), C.b1); }
  }
  ombrePied(t, x0, x1, y1 + 1, 6, .6);
}
function peindreCaisses(t) {
  caisse(t, 52, 170, 142, 249, 1, true);
  caisse(t, 146, 182, 236, 249, 2, false);
  caisse(t, 84, 108, 184, 168, 3, true);
}
// le grand hublot de la soute : l'espace, une planète de glace qui tourne
const HUB = { x: 272, y: 116, r: 42 };
const dansHub = (x, y) => Math.hypot(x - HUB.x, y - HUB.y) < HUB.r - 6;
const VUE = vueEspace({ x0: HUB.x - HUB.r, y0: HUB.y - HUB.r, x1: HUB.x + HUB.r, y1: HUB.y + HUB.r, garder: dansHub, graine: 970, neb: 'bleu', n: 40, vit: 2.5,
  planete: { x: HUB.x + 16, y: HUB.y + 18, r: 30, type: 'glace', vit: 1.6, graine: 971 }, passants: true });
const dansPorte = (x, y) => [440, 560].some(cx => Math.hypot(x - cx, y - 126) < 13);
const VUEP = vueEspace({ x0: 420, y0: 108, x1: 580, y1: 144, garder: dansPorte, graine: 972, neb: 'rose', n: 30, vit: 3, passants: false });
function peindreHublot(t) {
  VUE.peindre(t);
  forme(t, HUB.x - HUB.r, HUB.y - HUB.r, HUB.x + HUB.r, HUB.y + HUB.r, (x, y) => {
    const d = Math.hypot(x - HUB.x, y - HUB.y);
    if (d > HUB.r || d < HUB.r - 6) return 0;
    const a = Math.atan2(y - HUB.y, x - HUB.x), riv = d > HUB.r - 4 && d < HUB.r - 2 && Math.abs(Math.sin(a * 6)) > .97;
    const l = -Math.cos(a + .8);
    return riv ? C.n8 : metal(d > HUB.r - 2 ? 60 : 120 + l * 50, x, y);
  });
  // le reflet sur la vitre
  for (let k = -18; k < 18; k++) { const x = HUB.x - 14 + k, y = HUB.y - 22 + k; if (dansHub(x, y) && k % 9 < 5) t.teinte(x, y, PAL, C.c5, .3); }
  texte(t, 'NE PAS OUVRIR', HUB.x - 25, HUB.y + HUB.r + 4, C.n6, 1);
}
// la grande porte de soute (fermée) et ses chevrons
function peindrePorte(t) {
  forme(t, 360, 70, 640, 249, (x, y) => {
    const bx = x - 360, by = y - 70;
    if (bx < 12 || bx > 268 || by < 12) return ((x + y) >> 4) & 1 ? L.mur(OR, 255, 210, 60, x, y, 3) : C.k;
    if (Math.abs(x - 500) < 2) return C.k;
    let v = 96 + ((by % 26) < 2 ? -40 : (by % 26) < 4 ? 30 : 0) + (fbm(x * .1, y * .02, 2, 956) - .5) * 14;
    if (by % 26 > 22) v -= 18;
    if ((bx - 30) % 70 < 3 && by % 26 > 6 && by % 26 < 20) v += 40;
    return metal(v, x, y);
  });
  // le hublot rond de la porte et le volant
  for (const cx of [440, 560]) forme(t, cx - 16, 110, cx + 16, 142, (x, y) => {
    const d = Math.hypot(x - cx, y - 126);
    if (d > 16) return 0; if (d > 13) return L.mur(OR, 240, 170, 60, x, y, 2);
    return 0;
  });
  VUEP.peindre(t);
  texte(t, 'CHARGE MAX 40T', 446, 214, C.n6, 1);
}
function peindreConsole(t) {
  forme(t, 668, 120, 734, 196, (x, y) => (y < 124 ? C.n6 : x > 728 ? C.n2 : C.n3));
  t.rect(674, 128, 54, 32, C.k);
  forme(t, 674, 166, 728, 190, (x, y) => ((x - 674) % 9 < 6 && (y - 166) % 8 < 5 ? C.n2 : C.n4), 0);
}
// la brèche : le tube d'abordage vu de face, ses anneaux qui s'enfoncent
function peindreBreche(t) {
  const V = [910, 138];
  for (let y = PLAF + 6; y < SOL + 8; y++) for (let x = 760; x < W; x++) {
    const d = breche(x, y);
    if (d >= 1.14 || y > SOL + 6) continue;
    if (d >= 1) {
      // la tôle déchirée, repliée vers nous : bords à vif
      const k = (d - 1) / .14;
      const c = k < .25 ? C.n8 : k < .5 ? metal(150, x, y) : metal(60 + k * 30, x, y);
      t.px[y * W + x] = c; continue;
    }
    // dans le tube : profondeur par l'ellipse de la brèche, vers le point de fuite
    const dx = (x - V[0]) / BR.rx, dy = (y - V[1]) / BR.ry, r = Math.hypot(dx, dy);
    const prof = 1 / Math.max(.08, r);                    // 1 au bord, grand au fond
    const anneau = (prof * 2.2) % 1;
    let v = 150 / prof;
    if (anneau < .18) v *= 1.6; else if (anneau < .3) v *= .55;
    v += (fbm(Math.atan2(dy, dx) * 6, prof * 3, 2, 957) - .5) * 30 / prof;
    const bas = dy > .25 ? .7 : 1;                         // le plancher du tube, plus sombre
    let c = VIOLET.tramer(v * .8 * bas, v * .22 * bas, v * 1.1 * bas, x, y, 1.6);
    if (r < .12) c = (x + y) & 1 ? C.p2 : C.p1;           // le fond, où brûle la station
    t.px[y * W + x] = c;
  }
  // les crocs d'abordage plantés dans la coque
  for (const a of [-2.3, -1.1, -.2, 2.6]) {
    const ex = BR.x + Math.cos(a) * BR.rx * 1.06, ey = BR.y + Math.sin(a) * BR.ry * 1.06;
    const ox = BR.x + Math.cos(a) * BR.rx * 1.3, oy = BR.y + Math.sin(a) * BR.ry * 1.3;
    for (let k = 0; k <= 1; k += .01) {
      const x = ex + (ox - ex) * k, y = ey + (oy - ey) * k - Math.sin(k * Math.PI) * 8, e = 6 - k * 4;
      for (let j = -e; j <= e; j++) t.pt(Math.round(x), Math.round(y + j), j < -e + 1.5 ? C.u7 : j > e - 1.5 ? C.k : (k * 10 | 0) & 1 ? C.u4 : C.u3);
    }
    forme(t, ox - 3, oy - 3, ox + 3, oy + 7, (x, y) => (Math.abs(x - ox) < 3.5 - (y - oy + 3) * .35 ? (x < ox ? C.o6 : C.o4) : 0));
  }
}
const RG = rangs(SOL, 10, 18);
function peindreSol(t) {
  for (let y = SOL; y < COUPE; y++) {
    const k = RG.R[y], jy = RG.J[y], rh = RG.RH[y], prof = (y - SOL) / (COUPE - SOL);
    const pk = Math.floor(k / 3), kk = k % 3;
    for (let x = 0; x < W; x++) {
      const pw = 96, id = Math.floor(x / pw), jx = x % pw, damier = (id + pk) & 1;
      let v = 96 + damier * 12 + (hacher(id, pk, 958) - .5) * 10 + (fbm(x * .03, y * .1, 2, 959) - .5) * 10;
      const haut = kk === 0 && jy === 0, bas = kk === 2 && jy === rh - 1;
      if (jx === 0 || bas) v *= .42; else if (jx === 1 || haut) v += 18; else if (jx === pw - 1) v -= 12;
      if ((jx === 5 || jx === pw - 6) && kk === 0 && jy === 3) v += 46;
      v *= (y - SOL < 14 ? .55 + .45 * (y - SOL) / 14 : 1) * (1 - lisse(.75, 1, prof) * .25);
      t.px[y * W + x] = metalS(v, x, y);
    }
  }
  // traînées de brûlé et débris devant la brèche
  for (let y = SOL; y < SOL + 130; y++) for (let x = 700; x < W; x++) {
    const n = fbm(x * .03, y * .07, 3, 960), d = Math.hypot((x - 880) / 160, (y - SOL - 20) / 90);
    if (n * (1.2 - d) > .45) t.teinte(x, y, PAL, C.k, .5);
  }
  for (let i = 0; i < 26; i++) {
    const x = 720 + hacher(i, 0, 961) * 220, y = SOL + 8 + hacher(i, 1, 961) ** 2 * 110, l = 2 + hacher(i, 2, 961) * 7;
    t.rect(Math.round(x), Math.round(y), Math.round(l), 2, C.n6); t.hl(Math.round(x), Math.round(x + l - 1), Math.round(y) + 2, C.k);
  }
  // la zone de chargement peinte devant la porte, usée
  for (let y = SOL + 14; y < SOL + 60; y++) for (let x = 372; x < 628; x++) {
    const bord = y < SOL + 18 || y > SOL + 55 || x < 376 || x > 623;
    if (!bord) continue;
    if (fbm(x * .2, y * .3, 2, 975) < .38) continue;                      // la peinture écaillée
    t.px[y * W + x] = (((x + y) >> 3) & 1) ? (y & 1 ? C.a2 : C.a3) : C.n1;
  }
  texte(t, 'ZONE DE CHARGEMENT', 446, SOL + 32, C.a1, 1);
  // les grilles d'aération (la vapeur en sort), les traces de chariot, la crasse
  grilleSol(t, 96, 300, 60, 16); grilleSol(t, 690, 500, 60, 18);
  for (const yy of [430, 446]) for (let x = 0; x < W; x++) if (fbm(x * .01, yy, 2, 977) > .45) t.teinte(x, yy + Math.round(Math.sin(x * .01) * 6), PAL, C.k, .35);
  salir(t, 0, SOL + 4, W, COUPE - 4, 978, { taches: .4, cible: C.n1, k: .4, eraflures: 50, grains: 500, clair: C.n7, fonce: C.n1 });
  // une flaque d'huile qui reflète les néons
  for (let y = 480; y < 522; y++) for (let x = 226; x < 356; x++) {
    const d = Math.hypot((x - 290) / 62, (y - 501) / 17) + (fbm(x * .06, y * .15, 2, 979) - .5) * .45;
    if (d > 1) continue;
    let c = d > .86 ? C.n1 : C.k;
    if (d < .86 && (y % 3 === 0) && fbm(x * .05, y, 2, 981) > .55) c = (x >> 4) & 1 ? C.e1 : C.c1;   // les néons reflétés
    t.px[y * W + x] = c;
  }
  // une palette de fûts sanglés dans le coin, devant
  forme(t, -4, 520, 70, 590, (x, y) => (y > 578 ? ((x >> 3) & 1 ? C.b4 : C.b2) : 0));
  for (const [fx, fy] of [[14, 576], [48, 576]]) forme(t, fx - 15, fy - 52, fx + 15, fy, (x, y) => {
    const u = (x - fx) / 15; if (Math.abs(u) > 1) return 0;
    if (y < fy - 48) return u < -.3 ? C.n7 : C.n5;
    const cercle = [fy - 40, fy - 14].some(c => Math.abs(y - c) < 2);
    return cercle ? C.n7 : (u < -.4 ? C.e3 : u < .4 ? C.e2 : C.e1);
  });
  t.hl(0, 64, 548, C.a2); t.hl(0, 64, 549, C.a1);
  texte(t, 'AERO', 4, 556, C.e4, 1);
  // les câbles de la console qui courent jusqu'au bord
  cable(t, [[700, 248], [700, 300], [880, 290], [960, 340]], [C.k, C.n2, C.n5]);
  cable(t, [[716, 248], [730, 330], [870, 330], [960, 380]], [C.k, C.e1, C.e2]);
  // les flaques de lumière cyan des bandeaux
  flaque(t, 170, 310, 200, 46, C.c3, .32); flaque(t, 500, 310, 190, 46, C.c3, .32);
  // la tranche du pont, en bas
  for (let y = COUPE; y < H; y++) for (let x = 0; x < W; x++) {
    let c;
    if (y === COUPE) c = C.n6; else if (y === COUPE + 1) c = C.k;
    else if (y === COUPE + 7 || y === COUPE + 8) c = y === COUPE + 7 ? C.c3 : C.c2;
    else c = (x + y) % 6 < 2 ? C.n3 : C.n1;
    if (x % 160 < 6 && y > COUPE + 1 && (y < COUPE + 7 || y > COUPE + 8)) c = x % 160 === 0 ? C.n5 : C.n3;
    t.px[y * W + x] = c;
  }
}

// ---- ce qui bouge ---------------------------------------------------------------
function palan(t, temps) {
  const ax = 312, ay = 46, n = 80, a = Math.sin(temps * 1.25) * .07 + Math.sin(temps * .53) * .03;
  let x = ax, y = ay;
  for (let i = 0; i < n; i += 3) {
    x = ax + Math.sin(a) * i; y = ay + Math.cos(a) * i;
    t.rect(Math.round(x) - 1, Math.round(y), 3, 3, (i / 3) & 1 ? C.n8 : C.n6); t.pt(Math.round(x), Math.round(y) + 1, C.k);
  }
  const hx = Math.round(x), hy = Math.round(y);
  forme(t, hx - 8, hy, hx + 8, hy + 12, (x, y) => (y < hy + 3 ? C.a3 : x > hx + 4 ? C.a1 : C.a2));
  t.rect(hx - 1, hy + 13, 3, 6, C.n7);
  for (let k = 0; k < 20; k++) { const ang = k / 19 * Math.PI * 1.25 - .15; t.rect(Math.round(hx + Math.cos(ang) * 9) - 1, Math.round(hy + 27 + Math.sin(ang) * 9) - 1, 3, 3, k < 4 ? C.n8 : k > 15 ? C.n5 : C.n7); }
}
function console_(t, temps) {
  const al = ETAT.alarme;
  if (al && (Math.floor(temps * 3) & 1)) { t.rect(675, 129, 52, 30, C.r2); texte(t, 'ALERTE', 688, 134, C.r6); texte(t, 'BRECHE', 688, 146, C.r6); }
  else if (al) { texte(t, 'ALERTE', 688, 134, C.r4); texte(t, 'BRECHE', 688, 146, C.r4); }
  else { const k = Math.floor(temps * 2) % 4; texte(t, 'COQUE', 690, 134, C.c3); for (let i = 0; i < 4; i++) t.rect(684 + i * 9, 148, 6, 4, i <= k ? C.c4 : C.c1); }
  for (let i = 0; i < 5; i++) t.rect(678 + i * 10, 176, 3, 3, hacher(i, Math.floor(temps * 4), 962) < .5 ? (al ? C.r5 : C.g4) : C.n2);
}
// les étincelles qui tombent des bords déchirés
const BORD = [];
for (let a = -2.9; a < .4; a += .05) BORD.push([BR.x + Math.cos(a) * BR.rx, BR.y + Math.sin(a) * BR.ry]);
function etincelles(t, temps) {
  for (let i = 0; i < 9; i++) {
    const per = .9 + hacher(i, 0, 963) * .7, ph = (temps / per + hacher(i, 1, 963)) % 1, cyc = Math.floor(temps / per + hacher(i, 1, 963));
    const [bx, by] = BORD[Math.floor(hacher(i, cyc, 964) * BORD.length)];
    const vx = (hacher(i, cyc, 965) - .5) * 60, g = 260;
    for (let q = 0; q < 3; q++) {
      const tt = ph * .7 - q * .02; if (tt < 0) continue;
      const x = Math.round(bx + vx * tt), y = Math.round(by + 30 * tt + g * tt * tt);
      if (y > SOL + 40) continue;
      t.pt(x, y, q === 0 ? C.f6 : q === 1 ? C.f4 : C.f2);
    }
    if (ph < .08) halo(t, bx, by, 10, C.f4, .6);
  }
}
const VAP = champ(.05, 966);
function vapeur(t, temps) {
  fumee(t, PAL, VAP, [FUITE[0] - 60, 30, FUITE[0] + 30, 160], -temps * 10, -temps * 26, .5, 1.1, C.n8, 1.4,
    (x, y) => { const p = (y - 30) / 130, cx = FUITE[0] - p * 40; return Math.max(0, 1 - Math.abs(x - cx) / (8 + p * 34)) * (1 - p * .7); });
}
// la vapeur des grilles d'aération, l'éclat qui glisse sur la flaque d'huile
const SOUF = champ(.07, 980);
function souffles(t, temps) {
  for (const [gx, gy, l] of [[96, 300, 60], [690, 500, 60]]) fumee(t, PAL, SOUF, [gx - 10, gy - 70, gx + l + 10, gy + 4], temps * 4, temps * 30, .5, 1.2, C.n8, 1.2,
    (x, y) => { const p = (gy + 4 - y) / 74; return Math.max(0, 1 - Math.abs(x - gx - l / 2) / (l / 2 + p * 10)) * (1 - p) * 1.6; });
}
function huile(t, temps) {
  for (let k = 0; k < 3; k++) {
    const x = Math.round(248 + ((temps * 14 + k * 30) % 86)), y = 497 + k * 4;
    for (let j = 0; j < 6; j++) if ((x + j - 290) ** 2 / 2600 + (y - 501) ** 2 / 200 < .8) t.pt(x + j, y, k === 1 ? C.e3 : C.c3);
  }
}
function balisage(t, temps) {
  const k0 = Math.floor(temps * 8);
  for (let i = 0, x = 60; x < 930; x += 24, i++) {
    const on = (i - k0) % 12 === 0 || (i - k0) % 12 === -12;
    if (on) { t.rect(x, 552, 6, 2, C.c5); for (let dx = -6; dx < 12; dx++) t.teinte(x + dx, 554, PAL, C.c3, .5); }
  }
}

let FOND = null, BAND = null, TUBE = null, ALARME = null;
function peindreFond() {
  const t = new Toile(W, H);
  peindrePlafond(t);
  peindreMur(t);
  peindreCaisses(t);
  peindrePorte(t);
  peindreConsole(t);
  peindreHublot(t);
  peindreSol(t);
  reflets(t, SOL, 70, .22, (x, y) => !(x > 700 && y < SOL + 60));
  peindreBreche(t);
  // le balisage éteint
  for (let x = 60; x < 930; x += 24) t.rect(x, 552, 6, 2, C.c1);
  logo(t, 600, 60, .6, .25);   // gratté sur la porte par un matelot, en passant
  FOND = t;
  // les bandeaux cyan et leur lumière
  BAND = BANDEAUX.map(([a, b]) => calque(t, c => {
    c.hl(a + 1, b - 2, 35, C.c4); c.hl(a + 1, b - 2, 36, C.c5); c.hl(a + 1, b - 2, 37, C.c4);
    for (let y = 46; y < 186; y++) for (let x = a - 60; x < b + 60; x++) {
      const dx = Math.max(0, Math.max(a - x, x - b)), k = Math.exp(-((dx / 40) ** 2)) * Math.exp(-(y - 46) / 80);
      if (k > .06 && !(x > 760 && breche(x, y) < 1.14)) c.teinte(x, y, PAL, C.c4, k * .3);
    }
  }));
  // la lueur violette du tube : anneaux, lèvres, flaque au sol
  TUBE = calque(t, c => {
    for (let y = PLAF + 6; y < H; y++) for (let x = 600; x < W; x++) {
      const d = breche(x, y);
      if (y <= SOL + 6 && d < 1) {
        const dx = (x - 910) / BR.rx, dy = (y - 138) / BR.ry, r = Math.hypot(dx, dy), prof = 1 / Math.max(.08, r);
        if ((prof * 2.2) % 1 < .2) c.teinte(x, y, PAL, C.p4, .55 / Math.sqrt(prof));
        if (r < .25) c.teinte(x, y, PAL, C.p4, .5 * (1 - r / .25));
      } else if (y <= SOL) {
        const k = Math.exp(-((d - 1) / .5)) * .4;
        if (k > .05 && ((x + y) & 1)) c.teinte(x, y, PAL, C.p3, k);
      } else {
        const k = Math.exp(-(((x - 880) / 200) ** 2) - (((y - SOL - 30) / 70) ** 2)) * .45;
        if (k > .05 && ((x + y) & 1)) c.teinte(x, y, PAL, C.p3, k);
      }
    }
  });
  ALARME = gyrophare(t, .22, [0, 0, W, COUPE]);
}
const LUT = new Float32Array(W);
export function creer() {
  if (!FOND) peindreFond();
  const t = new Toile(W, H);
  function image(temps) {
    t.copier(FOND);
    const al = ETAT.alarme;
    BAND.forEach((b, i) => b.poser(t, (al ? .45 : 1) * gresille(temps, 3 + i * 5)));
    // l'onde de lumière qui s'enfonce dans le tube
    for (let x = 600; x < W; x++) LUT[x] = .55 + .45 * Math.sin(x * .06 - temps * 3.2);
    TUBE.poserColonnes(t, LUT);
    if (al) ALARME.poser(t, temps, 480, .7, 220);
    VUE.image(t, temps); VUEP.image(t, temps);
    palan(t, temps);
    vapeur(t, temps);
    souffles(t, temps);
    huile(t, temps);
    etincelles(t, temps);
    console_(t, temps);
    balisage(t, temps);
    lampeGyro(t, 250, 62, temps, .7, al); lampeGyro(t, 700, 62, temps + .35, .7, al);
    return t;
  }
  return { image };
}
void ACIER; void UMBRA; void remplir; void tube; void ombreSol; void bayer; void halo;
