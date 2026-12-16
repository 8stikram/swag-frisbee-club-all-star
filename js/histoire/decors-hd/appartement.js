// ---------------------------------------------------------------------------
// L'APPARTEMENT DU HÉROS, SACCAGÉ — cinématique d'ouverture, en pixel art HD.
//
// Un intérieur chaleureux qu'on vient de retourner : papier peint mauve à
// motifs, lambris et parquet de chêne, grande fenêtre sur Aeropolis la nuit.
// Le canapé est renversé, la table couchée sur le flanc, le lampadaire à
// terre ; papiers, livres et éclats de verre partout. Au mur, la trace claire
// du cadre arraché — le cadre est par terre, au milieu du tapis froissé. Le
// gang de Kirkito a signé d'un « K » à la bombe.
//
// LUMIÈRE (déclarée d'abord) :
//   1. la ville, par la fenêtre : un bleu froid qui découpe sur le parquet
//      le dessin des carreaux (projeté en biais, vers la gauche) ;
//   2. le couloir, par la porte enfoncée : un coin d'ambre sur le sol ;
//   3. le lampadaire tombé : son abat-jour vise le sol, une flaque chaude
//      qui grésille (deux états pré-calculés) ;
//   4. les gyrophares de la rue, trois étages plus bas : ils montent par la
//      fenêtre et lavent le plafond et le mur, rouge puis bleu (états
//      pré-calculés, recopiés à l'image).
// Le reste de la pièce est dans la pénombre : chaude à gauche, froide à droite.
//
// MATIÈRES : papier peint à rayures et losanges, chêne (lambris, parquet en
// lames décalées), velours bordeaux du canapé, laine du tapis, verre.
// ---------------------------------------------------------------------------
import { Toile, Palette, fbm, bruit, hacher, lisse, balayerDisque, balayerEllipse, balayerPoly, glyphes3x5 } from '../../render/pixelart.js';

const W = 960, H = 600;
const PLINTHE = 238, SOL = 250;
const PORTE = { x0: 64, x1: 136, haut: 104, bas: SOL - 4 };
const FEN = { x0: 566, x1: 884, haut: 46, bas: 204 };
const MONTANTS = [645, 725, 805], TRAVERSE = 94;
const CASSE = { x: 846, y: 150 };            // l'impact dans le carreau du bas à droite
const ZONE_GYRO = [200, 0, 960, 450];
const ZONE_LAMPE = [40, 450, 470, 600];
const LAMPE = { bx: 82, by: 476, sx: 196, sy: 532 };

const PAL = new Palette({
  // Ciel et ville par la fenêtre
  k0: '#06041a', k1: '#0c0824', k2: '#140d32', k3: '#1e1242', k4: '#2c174e', k5: '#3f1c58', k6: '#58225e', k7: '#782c62',
  t0: '#08061a', t1: '#0e0a22', t2: '#17112e', t3: '#22183c', t4: '#33244e',
  // Papier peint mauve
  m0: '#150e1a', m1: '#1e1524', m2: '#281c30', m3: '#33243c', m4: '#3f2e4a', m5: '#4c3858', m6: '#5c4668', m7: '#70587c',
  // Chêne
  b0: '#140a06', b1: '#22130b', b2: '#331d11', b3: '#462918', b4: '#5c3720', b5: '#74482a', b6: '#8e5c36', b7: '#ab7646', b8: '#c8955e',
  // Velours bordeaux
  s0: '#1c0810', s1: '#33101c', s2: '#4c1a28', s3: '#682636', s4: '#863646', s5: '#a84c5c',
  // Tapis
  r1: '#10202a', r2: '#1a3240', r3: '#284a58', r4: '#843e24', r5: '#b05a30', r6: '#d8a464',
  // Ambre
  a0: '#2a160e', a1: '#4a2816', a2: '#84461e', a3: '#c4702a', a4: '#f0a040', a5: '#ffd070', a6: '#fff0c0',
  // Lumière froide de la ville
  c1: '#18204a', c2: '#283672', c3: '#4058a0', c4: '#7090d0', c5: '#b8ccff',
  // Néons de dehors
  p2: '#8a1c52', p3: '#e85a88', p4: '#ffa8c4', n2: '#10708a', n3: '#30d8f8', n4: '#a4f2ff', u3: '#b058f8',
  // Gyrophares
  x2: '#a0182a', x3: '#ff2a3a', x4: '#ff9aa4', y2: '#1a40aa', y3: '#2a6aff', y4: '#98beff',
  // Papier, verre, métal, plante, bombe
  w1: '#77737a', w2: '#aaa6a8', w3: '#d6d0c8', w4: '#f4f0e8',
  v1: '#2a3a5a', v2: '#5a7aa8', v3: '#a8c8f0', v4: '#e8f4ff',
  e1: '#1c1b24', e2: '#34333e', e3: '#5a5866', e4: '#8a8898', e5: '#c0bfcc',
  h1: '#0e2418', h2: '#1c4a2c', h3: '#2e7040', h4: '#4e9a52',
  q1: '#5a0a12', q2: '#a8141e', q3: '#e02a30',
  o: '#0a0610'
});
const C = PAL.c;
const MUR = PAL.sous(['m0', 'm1', 'm2', 'm3', 'm4', 'm5', 'm6', 'm7']);
const BOIS = PAL.sous(['b0', 'b1', 'b2', 'b3', 'b4', 'b5', 'b6', 'b7', 'b8']);
const CIEL = PAL.sous(['k0', 'k1', 'k2', 'k3', 'k4', 'k5', 'k6', 'k7']);
const AMBRE = PAL.sous(['a0', 'a1', 'a2', 'a3', 'a4', 'a5', 'a6']);
const VELOURS = PAL.sous(['s0', 's1', 's2', 's3', 's4', 's5']);

// ---------------------------------------------------------------------------
// Outils
// ---------------------------------------------------------------------------
function halo(t, cx, cy, rx, ry, cible, k, p = 1.5) {
  for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
    const d = Math.hypot((x - cx) / rx, (y - cy) / ry);
    if (d < 1) t.teinte(x, y, PAL, cible, k * (1 - d) ** p);
  }
}
// Un objet décrit dans son repère, tourné de `ang` autour de (cx, cy), puis
// cerné : f(lx, ly) renvoie une couleur ou 0. Ombre portée en option.
function objet(t, cx, cy, ang, R, f, ombre = 0) {
  const co = Math.cos(ang), si = Math.sin(ang);
  const x0 = Math.floor(cx - R), y0 = Math.floor(cy - R), n = 2 * R + 1;
  const m = new Uint32Array(n * n);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const dx = x0 + i + .5 - cx, dy = y0 + j + .5 - cy;
    const lx = dx * co + dy * si, ly = -dx * si + dy * co;
    m[j * n + i] = f(lx, ly, x0 + i, y0 + j) || 0;
  }
  if (ombre) for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    if (!m[j * n + i]) continue;
    for (let k = 1; k <= ombre; k++) { const jj = j + k, ii = i + k; if (jj < n && ii < n && !m[jj * n + ii]) t.teinte(x0 + ii, y0 + jj, PAL, C.b0, .5 * (1 - k / (ombre + 1))); }
  }
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const c = m[j * n + i];
    if (c) { t.pt(x0 + i, y0 + j, c); continue; }
    const v = (a, b) => a >= 0 && b >= 0 && a < n && b < n && m[b * n + a];
    if (v(i - 1, j) || v(i + 1, j) || v(i, j - 1) || v(i, j + 1)) t.pt(x0 + i, y0 + j, C.o);
  }
}
const arrondi = (lx, ly, x0, y0, x1, y1, r) => {
  const qx = Math.max(x0 + r - lx, 0, lx - (x1 - r)), qy = Math.max(y0 + r - ly, 0, ly - (y1 - r));
  return lx >= x0 && lx <= x1 && ly >= y0 && ly <= y1 && qx * qx + qy * qy <= r * r;
};

// ---------------------------------------------------------------------------
// 1. Les murs
// ---------------------------------------------------------------------------
// La fenêtre projetée sur le parquet : un point du sol → un point de la vitre.
function versVitre(x, y) {
  const wy = FEN.bas - (y - 262) / 1.05;
  return [x + 150 + (FEN.bas - wy) * .85, wy];
}
function dansCarreau(wx, wy) {
  if (wx < FEN.x0 || wx >= FEN.x1 || wy < FEN.haut || wy >= FEN.bas) return false;
  for (const m of MONTANTS) if (Math.abs(wx - m) < 4) return false;
  if (Math.abs(wy - TRAVERSE) < 3) return false;
  return true;
}

function couleurMur(x, y) {
  // rayures larges de 24 : une bande claire, un filet, et un losange entre deux
  const rx = x % 24, ry = (y + (Math.floor(x / 24) % 2) * 16) % 32;
  let v = 0;
  if (rx < 6) v = 4; else if (rx === 6 || rx === 23) v = -3;
  const lx = Math.abs(rx - 15), ly = Math.abs(ry - 16);
  if (lx + ly * .6 < 4) v += lx + ly * .6 < 2 ? 6 : 3;
  let r = 66 + v, g = 50 + v * .8, b = 80 + v;
  const use = fbm(x * .03, y * .04, 3, 11);
  r += (use - .5) * 10; g += (use - .5) * 8; b += (use - .5) * 10;
  // pénombre : plus sombre en haut et dans les coins
  const pen = .55 + .45 * lisse(0, 200, y) - .18 * Math.exp(-x / 90) - .12 * Math.exp(-(W - x) / 60);
  r *= pen; g *= pen; b *= pen;
  // froid près de la fenêtre, chaud près de la porte
  const froid = Math.exp(-(((x - 725) / 260) ** 2) - (((y - 125) / 170) ** 2));
  r += -6 * froid; g += 6 * froid; b += 30 * froid;
  const chaud = Math.exp(-(((x - 100) / 110) ** 2) - (((y - 200) / 110) ** 2));
  r += 30 * chaud; g += 14 * chaud; b -= 6 * chaud;
  return [r, g, b];
}
function peindreMur(t) {
  for (let y = 0; y < 166; y++) for (let x = 0; x < W; x++) {
    const [r, g, b] = couleurMur(x, y);
    t.px[y * W + x] = MUR.tramer(r, g, b, x, y, 2);
  }
  // corniche
  for (let y = 0; y < 9; y++) t.hl(0, W - 1, y, y < 3 ? C.m2 : y === 3 ? C.m6 : y < 7 ? C.m4 : y === 7 ? C.m1 : C.m0);
  for (let x = 4; x < W; x += 10) { t.pt(x, 5, C.m2); t.pt(x + 1, 5, C.m6); }
  // lambris : cimaise, panneaux à plate-bande
  for (let y = 166; y < PLINTHE; y++) for (let x = 0; x < W; x++) {
    const v = 62 + (fbm(x * .02, y * .5, 2, 12) - .5) * 12;
    const pen = .62 + .38 * lisse(0, 300, x) * (1 - .3 * lisse(700, 960, x));
    t.px[y * W + x] = BOIS.tramer(v * 1.5 * pen, v * .95 * pen, v * .62 * pen, x, y, 2);
  }
  t.hl(0, W - 1, 166, C.b7); t.hl(0, W - 1, 167, C.b5); t.hl(0, W - 1, 168, C.b2); t.hl(0, W - 1, 169, C.b1);
  for (let x = 6; x < W - 60; x += 78) {
    const x1 = x + 66, y0 = 178, y1 = 228;
    t.hl(x, x1, y0, C.b1); t.vl(x, y0, y1, C.b1); t.hl(x, x1, y1, C.b6); t.vl(x1, y0, y1, C.b5);
    t.hl(x + 1, x1 - 1, y0 + 1, C.b2); t.vl(x + 1, y0 + 1, y1 - 1, C.b2);
    t.hl(x + 5, x1 - 5, y0 + 5, C.b6); t.vl(x + 5, y0 + 5, y1 - 5, C.b6); t.hl(x + 5, x1 - 5, y1 - 5, C.b2); t.vl(x1 - 5, y0 + 5, y1 - 5, C.b2);
  }
  // plinthe
  for (let y = PLINTHE; y < SOL; y++) t.hl(0, W - 1, y, y === PLINTHE ? C.b6 : y === PLINTHE + 1 ? C.b4 : y < SOL - 2 ? C.b2 : C.b0);
}

// La porte d'entrée, enfoncée : le couloir allumé derrière, le battant ouvert
// vers nous, la gâche arrachée.
function peindrePorte(t) {
  const P = PORTE;
  // chambranle
  for (let y = P.haut - 8; y < P.bas + 1; y++) for (let x = P.x0 - 8; x < P.x1 + 8; x++) {
    const dans = x >= P.x0 && x < P.x1 && y >= P.haut;
    if (dans) continue;
    const bx = Math.min(x - (P.x0 - 8), P.x1 + 7 - x), by = y - (P.haut - 8);
    t.pt(x, y, bx === 0 || by === 0 ? C.o : bx === 1 || by === 1 ? C.b7 : bx < 6 && by > 5 ? (bx === 5 ? C.b3 : C.b5) : by < 6 ? (by === 5 ? C.b3 : C.b5) : C.b5);
  }
  // le couloir : mur ambre, sol, plafonnier
  for (let y = P.haut; y < P.bas; y++) for (let x = P.x0; x < P.x1; x++) {
    const u = (y - P.haut) / (P.bas - P.haut);
    let c;
    if (y > P.bas - 22) c = AMBRE.tramer(150 + u * 40, 90 + u * 20, 40, x, y, 2);
    else c = AMBRE.tramer(230 - Math.abs(x - 100) * 1.4, 150 - Math.abs(x - 100) * 1.2, 70 - u * 20, x, y, 2);
    if (y === P.bas - 22) c = C.a1;
    // la porte du voisin, en face, entrouverte
    if (x > 78 && x < 110 && y > P.haut + 26 && y < P.bas - 22) c = x === 79 || y === P.haut + 27 ? C.a1 : x > 104 ? C.a0 : C.a2;
    if (x === 106 && y > P.haut + 60 && y < P.haut + 64) c = C.a5;
    t.pt(x, y, c);
  }
  halo(t, 100, P.haut + 6, 26, 8, C.a6, .6, 1);
  t.hl(92, 108, P.haut + 2, C.a6);
  // le battant, ouvert vers la pièce
  balayerPoly([[P.x1, P.haut], [P.x1 + 24, P.haut + 12], [P.x1 + 24, P.bas + 20], [P.x1, P.bas]], (y, a, b) => {
    for (let x = a; x <= b; x++) {
      const u = (x - P.x1) / 24, v = (y - P.haut - u * 12) / (P.bas - P.haut + u * 8);
      let c = BOIS.tramer(120 - u * 30, 74 - u * 20, 46 - u * 12, x, y, 2);
      if (Math.abs(v - .3) < .012 || Math.abs(v - .72) < .012) c = C.b2;
      if (x === b) c = C.b7;
      t.pt(x, y, c);
    }
  });
  t.ligne(P.x1, P.haut, P.x1 + 24, P.haut + 12, C.o); t.ligne(P.x1 + 24, P.haut + 12, P.x1 + 24, P.bas + 20, C.o); t.ligne(P.x1, P.bas, P.x1 + 24, P.bas + 20, C.o);
  // la gâche arrachée : bois éclaté côté chambranle
  for (let k = 0; k < 9; k++) { const y = 168 + k * 2; t.hl(P.x0 - 7, P.x0 - 4 + (k % 3), y, k % 2 ? C.b8 : C.b6); }
  t.rect(P.x0 - 5, 170, 3, 5, C.e3);
  // interrupteur, patères, manteau tombé
  t.rect(P.x1 + 32, 150, 7, 10, C.o); t.rect(P.x1 + 33, 151, 5, 8, C.w3); t.pt(P.x1 + 35, 154, C.w1);
  for (const px of [P.x1 + 50, P.x1 + 62]) { t.rect(px, 116, 3, 3, C.e4); t.pt(px + 1, 119, C.e3); }
}

// La fenêtre : la ville de nuit, le carreau brisé, les rideaux.
const TOURS = [];
{
  let x = FEN.x0 - 6, i = 0;
  while (x < FEN.x1 + 6) {
    const l = 22 + Math.round(hacher(i, 1, 21) * 34), h = 40 + Math.round(hacher(i, 2, 21) * 110);
    TOURS.push({ x, l, top: FEN.bas - h, loin: i % 2 === 0 });
    x += l - 4 + Math.round(hacher(i, 3, 21) * 6); i++;
  }
}
function peindreFenetre(t) {
  const F = FEN;
  // ciel
  for (let y = F.haut; y < F.bas; y++) for (let x = F.x0; x < F.x1; x++) {
    const k = (y - F.haut) / (F.bas - F.haut);
    const nu = lisse(.5, .72, fbm(x * .012, y * .05, 4, 22));
    let r = 10 + 70 * k ** 3 + 24 * nu * k, g = 6 + 14 * k ** 3 + 10 * nu, b = 30 + 40 * k ** 2 + 20 * nu;
    t.px[y * W + x] = CIEL.tramer(r, g, b, x, y, 1.6);
  }
  // tours : les lointaines en silhouettes, les proches criblées de fenêtres
  for (const loin of [true, false]) for (const tr of TOURS) {
    if (tr.loin !== loin) continue;
    const top = loin ? tr.top - 20 : tr.top + 10;
    for (let y = Math.max(F.haut, top); y < F.bas; y++) for (let x = Math.max(F.x0, tr.x); x < Math.min(F.x1, tr.x + tr.l); x++) {
      let c = loin ? (x === tr.x ? C.t3 : C.t2) : (x === tr.x ? C.k6 : x === tr.x + 1 ? C.t4 : C.t1);
      if (y === top) c = loin ? C.t4 : C.k7;
      if (!loin && (x - tr.x) % 6 > 2 && (y - top) % 8 > 3 && x < tr.x + tr.l - 3 && y > top + 4) {
        const v = hacher(x >> 2, y >> 3, 23);
        c = v < .22 ? ((y - top) % 8 === 4 ? C.a5 : C.a4) : v < .28 ? C.c4 : v < .3 ? C.p3 : C.t0;
      } else if (loin && (x - tr.x) % 4 === 2 && (y - top) % 6 === 3 && hacher(x, y, 24) < .2) c = C.a3;
      t.pt(x, y, c);
    }
  }
  // enseignes au loin
  for (let x = 600; x < 628; x++) for (let y = 150; y < 155; y++) t.pt(x, y, y === 150 ? C.p4 : C.p3);
  halo(t, 614, 152, 22, 8, C.p3, .35, 1.2);
  for (let y = 120; y < 160; y++) { t.pt(760, y, C.n3); t.pt(761, y, C.n4); }
  halo(t, 760.5, 140, 8, 26, C.n3, .3, 1.2);
  // reflets sur la vitre
  for (let y = F.haut; y < F.bas; y++) for (let x = F.x0; x < F.x1; x++) {
    const d = (x - F.x0 + (y - F.haut) * .9) % 90;
    if (d < 3) t.teinte(x, y, PAL, C.c5, d < 1 ? .3 : .18);
  }
  // le carreau brisé : trou, fêlures en étoile, éclats restés dans le cadre
  for (let y = TRAVERSE + 3; y < F.bas; y++) for (let x = MONTANTS[2] + 4; x < F.x1; x++) {
    const a = Math.atan2(y - CASSE.y, x - CASSE.x), d = Math.hypot(x - CASSE.x, y - CASSE.y);
    const bord = 14 + 10 * bruit(a * 3 + 5, 0, 25);
    if (d < bord) continue;  // le trou : on voit la ville sans reflet (déjà peinte)
    let fele = false;
    for (let k = 0; k < 7; k++) {
      const ak = k * .9 + .3;
      let da = Math.abs(((a - ak) % (Math.PI * 2) + Math.PI * 3) % (Math.PI * 2) - Math.PI);
      if (da * d < 1 && d < 70) fele = true;
    }
    if (fele) t.pt(x, y, C.v4);
    else if (Math.abs(d - bord) < 1.5) t.pt(x, y, C.v3);
    else if (Math.abs(d - 34 - 6 * bruit(a * 4, 1, 26)) < .7) t.pt(x, y, C.v2);
  }
  // le cadre et les montants, en bois peint sombre
  const cadre = (x, y) => t.pt(x, y, C.b2);
  for (const m of MONTANTS) for (let y = F.haut; y < F.bas; y++) { t.pt(m - 3, y, C.o); t.pt(m - 2, y, C.b5); t.pt(m - 1, y, C.b4); t.pt(m, y, C.b3); t.pt(m + 1, y, C.b3); t.pt(m + 2, y, C.b2); t.pt(m + 3, y, C.o); }
  for (let x = F.x0; x < F.x1; x++) { t.pt(x, TRAVERSE - 2, C.o); t.pt(x, TRAVERSE - 1, C.b5); t.pt(x, TRAVERSE, C.b3); t.pt(x, TRAVERSE + 1, C.b2); t.pt(x, TRAVERSE + 2, C.o); }
  for (let y = F.haut - 10; y < F.bas + 6; y++) for (let x = F.x0 - 10; x < F.x1 + 10; x++) {
    if (x >= F.x0 && x < F.x1 && y >= F.haut && y < F.bas) continue;
    const bx = Math.min(x - (F.x0 - 10), F.x1 + 9 - x), by = Math.min(y - (F.haut - 10), F.bas + 5 - y);
    const b = Math.min(bx, by);
    t.pt(x, y, b === 0 ? C.o : b === 1 ? C.b7 : b < 8 ? (bx === b ? C.b4 : C.b5) : C.b3);
    if (b === 9) t.pt(x, y, C.o);
  }
  // l'appui, profond, qui prend la lumière froide
  for (let y = F.bas + 6; y < F.bas + 14; y++) for (let x = F.x0 - 16; x < F.x1 + 16; x++) t.pt(x, y, y === F.bas + 6 ? C.b8 : y < F.bas + 10 ? C.b6 : y < F.bas + 13 ? C.b4 : C.o);
  for (let y = F.bas + 14; y < F.bas + 20; y++) for (let x = F.x0 - 14; x < F.x1 + 14; x++) t.teinte(x, y, PAL, C.m0, .5 * (1 - (y - F.bas - 14) / 6));
  // éclats de verre sur l'appui
  for (let i = 0; i < 14; i++) {
    const x = Math.round(MONTANTS[2] - 10 + hacher(i, 1, 27) * 100), y = F.bas + 6 + Math.round(hacher(i, 2, 27) * 3);
    t.pt(x, y, C.v3); if (i % 3 === 0) t.pt(x + 1, y, C.v4);
  }
  // tringle et rideau de gauche, tiré
  t.hl(F.x0 - 30, F.x1 + 30, F.haut - 18, C.e4); t.hl(F.x0 - 30, F.x1 + 30, F.haut - 17, C.e2);
  for (const x of [F.x0 - 32, F.x1 + 31]) balayerDisque(x, F.haut - 17, 3, (y, a, b) => t.hl(a, b, y, C.e3));
  rideau(t, F.x0 - 26, F.x0 + 22, 0, 1);
}
// Un rideau à plis : x0..x1, balancement `sw` (pixels au bas), sens de la lumière.
function rideau(t, x0, x1, sw, cote) {
  const y0 = FEN.haut - 16, y1 = PLINTHE - 6;
  for (let y = y0; y < y1; y++) {
    const u = (y - y0) / (y1 - y0);
    const dec = Math.round(sw * u * u), resserre = Math.round((x1 - x0) * .18 * Math.sin(u * Math.PI) * (cote > 0 ? 1 : 0));
    const a = x0 + dec + (cote > 0 ? 0 : resserre), b = x1 + dec - (cote > 0 ? resserre : 0);
    for (let x = a; x <= b; x++) {
      const pli = Math.sin((x - a) / (b - a + 1) * Math.PI * 5);
      const lum = pli * 40 + (cote > 0 ? (x - a) / (b - a) * 30 : (b - x) / (b - a) * 30);
      let c = PAL.tramer(30 + lum * .5, 60 + lum, 76 + lum, x, y, 2);
      if (x === a || x === b) c = C.o;
      t.pt(x, y, c);
    }
    if (y === y0 || y === y0 + 1) for (let x = a; x <= b; x += 6) t.pt(x, y, C.e4);
  }
}

// Le mur entre la porte et la fenêtre : tableau de travers, étagère pillée,
// la trace du cadre arraché, l'horloge arrêtée, le K du gang.
function peindreMurDetails(t) {
  // tableau de travers (un paysage)
  objet(t, 230, 76, .13, 40, (lx, ly) => {
    if (Math.abs(lx) > 30 || Math.abs(ly) > 22) return 0;
    if (Math.abs(lx) > 26 || Math.abs(ly) > 18) return Math.abs(lx) > 28 || Math.abs(ly) > 20 ? C.b6 : C.b4;
    if (ly < -4 + Math.sin(lx * .2) * 4) return ly < -12 ? C.c3 : C.c4;
    if (ly < 6) return lx > 6 ? C.h3 : C.h2;
    return C.b5;
  }, 3);
  // étagère, livres renversés
  t.rect(300, 100, 150, 5, C.b6); t.hl(300, 449, 100, C.b8); t.hl(300, 449, 105, C.o);
  for (const x of [310, 436]) { t.rect(x, 106, 4, 10, C.e2); t.pt(x, 106, C.e4); }
  for (let y = 106; y < 112; y++) t.hl(302, 448, y, PAL.teinter(t.lire(302, y), C.m0, .5, 302, y)) ;
  const livres = [[304, 24, 'q2'], [310, 26, 'r3'], [316, 22, 'b6'], [321, 25, 'c3']];
  for (const [x, h, c] of livres) { t.rect(x, 100 - h, 5, h, C[c]); t.vl(x, 100 - h, 99, C.o); t.hl(x, x + 4, 100 - h, C.w2); }
  objet(t, 342, 90, -.6, 16, (lx, ly) => Math.abs(lx) < 4 && Math.abs(ly) < 12 ? (Math.abs(lx) < 3 ? C.h3 : C.h1) : 0);
  objet(t, 356, 94, -1.1, 14, (lx, ly) => Math.abs(lx) < 3 && Math.abs(ly) < 10 ? C.s4 : 0);
  // un livre qui pend dans le vide, retenu par la couverture
  objet(t, 452, 110, .35, 14, (lx, ly) => Math.abs(lx) < 4 && ly > -10 && ly < 10 ? (lx > 2 ? C.w3 : C.r5) : 0, 2);
  // pied de vase cassé
  t.rect(400, 92, 12, 8, C.c3); t.hl(400, 411, 92, C.c5); t.pt(402, 91, C.c4); t.pt(408, 90, C.c4);
  // la trace du cadre arraché : un rectangle de papier peint non passé, un clou
  for (let y = 120; y < 156; y++) for (let x = 386; x < 420; x++) t.teinte(x, y, PAL, C.m7, x === 386 || y === 120 || x === 419 || y === 155 ? .25 : .5);
  t.pt(402, 116, C.e5); t.pt(402, 117, C.e3);
  // l'horloge arrêtée à deux heures dix
  balayerDisque(500, 58, 15, (y, a, b) => t.hl(a, b, y, C.o));
  balayerDisque(500, 58, 14, (y, a, b) => t.hl(a, b, y, C.b5));
  balayerDisque(500, 58, 11, (y, a, b) => { for (let x = a; x <= b; x++) t.pt(x, y, x - 500 + y - 58 < -6 ? C.w4 : C.w3); });
  for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; t.pt(Math.round(500 + Math.cos(a) * 9), Math.round(58 + Math.sin(a) * 9), C.w1); }
  t.ligne(500, 58, 505, 55, C.o); t.ligne(500, 58, 500, 50, C.o); t.ligne(500, 58, 498, 66, C.q2);
  t.ligne(493, 52, 507, 64, C.w1);   // le verre fendu
  // le K à la bombe : trois traits épais, la brume de peinture, les coulures
  const bombe = (x0, y0, x1, y1, e) => {
    const n = Math.hypot(x1 - x0, y1 - y0);
    for (let k = 0; k <= n; k++) {
      const x = x0 + (x1 - x0) * k / n, y = y0 + (y1 - y0) * k / n;
      for (let j = -e; j <= e; j++) for (let i = -e; i <= e; i++) {
        const d = Math.hypot(i, j);
        if (d <= e - .5) t.pt(Math.round(x + i), Math.round(y + j), hacher(Math.round(x + i), Math.round(y + j), 28) > .12 ? C.q2 : C.q1);
        else if (d < e + 3 && hacher(Math.round(x + i), Math.round(y + j), 29) > .7) t.teinte(Math.round(x + i), Math.round(y + j), PAL, C.q2, .5);
      }
      for (let j = -e + 1; j < 0; j++) t.pt(Math.round(x - 1), Math.round(y + j), C.q3);
    }
  };
  bombe(306, 122, 304, 156, 3);
  bombe(330, 120, 309, 139, 3);
  bombe(310, 137, 332, 156, 3);
  for (const [dx, y0, l] of [[305, 158, 9], [331, 158, 14], [321, 141, 6], [303, 140, 4]]) for (let k = 0; k < l; k++) t.pt(dx, y0 + k, k > l - 2 ? C.q3 : C.q2);
}

// ---------------------------------------------------------------------------
// 2. Le parquet, le tapis, la lumière de la ville
// ---------------------------------------------------------------------------
const RANGS = [];
{ let y = SOL; while (y < H) { RANGS.push(y); y += Math.round(12 + (y - SOL) / 60); } RANGS.push(H); }
function peindreParquet(t) {
  for (let r = 0; r + 1 < RANGS.length; r++) {
    const y0 = RANGS[r], y1 = RANGS[r + 1];
    let x = -Math.round(hacher(r, 1, 31) * 120), p = 0;
    while (x < W) {
      const l = 90 + Math.round(hacher(r, p, 32) * 80), ton = (hacher(r, p, 33) - .5) * 16;
      for (let y = y0; y < y1; y++) for (let xx = Math.max(0, x); xx < Math.min(W, x + l); xx++) {
        let v = 60 + ton + (fbm(xx * .015 + p * 7, y * .5 + r * 3, 3, 34) - .5) * 18;
        const fil = Math.sin(xx * .05 + fbm(xx * .01, y * .2, 2, 35) * 9 + y * .4);
        v += fil * 3;
        if (y === y0) v -= 22;
        else if (y === y0 + 1) v += 6;
        if (xx === x) v -= 20;
        // pénombre : le fond de la pièce plus chaud, le bas plus sombre
        v *= .9 - .18 * lisse(300, 600, y) + .1 * Math.exp(-(((xx - 120) / 200) ** 2) - (((y - 300) / 80) ** 2));
        t.px[y * W + xx] = BOIS.tramer(v * 1.55, v * .98, v * .66, xx, y, 2);
      }
      // un nœud dans le bois, de temps en temps
      if (hacher(r, p, 36) > .86) { const nx = x + 20 + Math.round(hacher(r, p, 37) * (l - 40)), ny = (y0 + y1) >> 1; t.pt(nx, ny, C.b1); t.pt(nx + 1, ny, C.b2); t.pt(nx - 1, ny, C.b3); }
      x += l; p++;
    }
  }
  // ombre au pied du mur
  for (let y = SOL; y < SOL + 8; y++) for (let x = 0; x < W; x++) t.teinte(x, y, PAL, C.b0, .45 * (1 - (y - SOL) / 8));
}
// La lumière de la ville, projetée : le dessin des carreaux sur le parquet.
function peindreLumiereVille(t, cible = C.c4, k0 = .24) {
  for (let y = SOL; y < 460; y++) for (let x = 230; x < 760; x++) {
    const [wx, wy] = versVitre(x, y);
    if (!dansCarreau(wx, wy)) continue;
    const loin = (y - SOL) / 210;
    // pénombre : les bords de chaque carreau s'adoucissent en s'éloignant
    let bord = 99;
    for (const m of MONTANTS) bord = Math.min(bord, Math.abs(wx - m) - 4);
    bord = Math.min(bord, Math.abs(wy - TRAVERSE) - 3, wx - FEN.x0, FEN.x1 - wx, wy - FEN.haut, FEN.bas - wy);
    const doux = Math.min(1, bord / (1 + loin * 6));
    // un quart plein au cœur (aplat net), tramé seulement sur la pénombre des bords
    t.teinte(x, y, PAL, cible, doux >= 1 ? .25 : k0 * (.4 + .6 * doux) * (1 - loin * .3));
  }
}
function peindreTapis(t) {
  // un tapis rectangulaire, poussé de travers ; le coin du haut à droite replié
  const cx = 486, cy = 458, ang = -.06;
  const co = Math.cos(ang), si = Math.sin(ang);
  for (let y = 380; y < 540; y++) for (let x = 300; x < 680; x++) {
    const dx = x + .5 - cx, dy = y + .5 - cy;
    const lx = dx * co + dy * si, ly = -dx * si + dy * co;
    if (Math.abs(lx) > 160 || Math.abs(ly) > 62) continue;
    // le coin replié : on voit l'envers, sous le pli
    if (lx - ly > 160 + 62 - 46) continue;
    let c;
    const bx = 160 - Math.abs(lx), by = 62 - Math.abs(ly), b = Math.min(bx, by);
    if (Math.abs(lx) > 156) c = (Math.floor(ly) % 3 === 0) ? C.w2 : C.w3;          // franges
    else if (b < 2) c = C.r1;
    else if (b < 8) c = ((Math.floor(lx / 4) + Math.floor(ly / 4)) & 1) ? C.r4 : C.r5;
    else if (b < 10) c = C.r6;
    else {
      const m = Math.abs(lx) / 90 + Math.abs(ly) / 40;
      c = m < .5 ? (m < .25 ? C.r6 : C.r5) : m < .58 ? C.r6 : m < 1 ? C.r3 : C.r2;
      if (m > 1 && (Math.floor(lx / 10) + Math.floor(ly / 10)) % 4 === 0 && (Math.floor(lx) + Math.floor(ly)) % 3 === 0) c = C.r3;
    }
    // laine : un grain discret
    if (hacher(x, y, 38) > .9) c = PAL.teinter(c, C.b0, .4, x, y);
    // plis du tapis froissé
    const pli = Math.sin(lx * .045 + ly * .03 + 1) + fbm(lx * .02, ly * .05, 2, 43) * .6;
    if (Math.abs(pli - .9) < .03) c = PAL.teinter(c, C.w3, .3, x, y); else if (Math.abs(pli - .82) < .05) c = PAL.teinter(c, C.b0, .45, x, y);
    t.pt(x, y, c);
  }
  // le rabat replié : l'envers, toile beige, et son ombre
  const coin = (lx, ly) => [cx + lx * co - ly * si, cy + lx * si + ly * co];
  const A = coin(160 - 46, -62), B = coin(160, -62 + 46), Cc = coin(160 - 46 - 10, -62 + 30);
  balayerPoly([A, B, Cc], (y, a, b) => { for (let x = a; x <= b; x++) t.pt(x, y, (x + y) % 5 === 0 ? C.b5 : C.b6); });
  t.ligne(A[0], A[1], B[0], B[1], C.b7); t.ligne(B[0], B[1], Cc[0], Cc[1], C.o); t.ligne(Cc[0], Cc[1], A[0], A[1], C.o);
  // ombre du tapis sur le parquet (bord bas)
  for (let x = 300; x < 680; x++) for (let k = 1; k < 3; k++) {
    for (let y = 520; y < 530; y++) { /* bord bas approché par balayage */ }
  }
}

// ---------------------------------------------------------------------------
// 3. Les meubles renversés et ce qui traîne
// ---------------------------------------------------------------------------
function canape(t) {
  // de face, couché de travers : une extrémité sur un coussin tombé
  objet(t, 240, 326, -.3, 100, (lx, ly, x, y) => {
    let c = 0, v = 0;
    if (arrondi(lx, ly, -80, -46, 80, -10, 8)) { v = 70 - (ly + 46) * .6 + (Math.abs(lx) < 40 ? 6 : 0) + (Math.abs(Math.abs(lx) - 40) < 2 ? -18 : 0); c = 1; }
    if (arrondi(lx, ly, -90, -30, -66, 18, 9) || arrondi(lx, ly, 66, -30, 90, 18, 9)) { v = 96 - (ly + 30) * .5 - (Math.abs(lx) > 86 ? 20 : 0); c = 1; }
    if (lx > -66 && lx < 66 && ly > -10 && ly < 8) { v = ly < -6 ? 110 : 84 - (ly + 6) * 1.5 + (Math.abs(lx) < 1.5 ? -30 : 0); c = 1; }
    if (lx > -88 && lx < 88 && ly >= 8 && ly < 20) { v = ly < 10 ? 70 : 50; c = 1; if (((lx + 88) | 0) % 8 === 0) v -= 10; }
    if ((Math.abs(lx - 80) < 3 || Math.abs(lx + 80) < 3) && ly >= 20 && ly < 28) return ly < 22 ? C.b6 : C.b3;
    if (!c) return 0;
    // déchirure et rembourrage qui sort
    if (Math.hypot(lx - 30, ly + 28) < 8 && bruit(lx * .4, ly * .4, 39) > .35) return hacher(x, y, 40) > .4 ? C.w4 : C.w3;
    if (Math.abs(Math.hypot(lx - 30, ly + 28) - 8) < 1) return C.s0;
    v += (fbm(x * .2, y * .2, 2, 41) - .5) * 10;
    return VELOURS.tramer(v * 1.6, v * .5, v * .72, x, y, 2);
  }, 6);
  // les coussins tombés
  objet(t, 344, 370, .5, 22, (lx, ly, x, y) => arrondi(lx, ly, -18, -10, 18, 10, 6) ? VELOURS.tramer(130 - ly * 3, 40, 60, x, y, 2) : 0, 4);
  objet(t, 128, 384, -.2, 22, (lx, ly, x, y) => arrondi(lx, ly, -17, -9, 17, 9, 6) ? (Math.abs(lx) < 1 ? C.s2 : VELOURS.tramer(120 - ly * 3, 36, 56, x, y, 2)) : 0, 4);
}
function table(t) {
  // la table basse, couchée sur le flanc, deux pieds en l'air
  objet(t, 704, 418, .95, 64, (lx, ly, x, y) => {
    if (lx > -50 && lx < 50 && ly > -8 && ly < 6) {
      const v = ly < -5 ? 150 : ly > 3 ? 70 : 110 + (fbm(x * .1, y * .3, 2, 42) - .5) * 20;
      return BOIS.tramer(v * .9, v * .56, v * .36, x, y, 2);
    }
    if ((Math.abs(lx - 38) < 3.5 || Math.abs(lx + 38) < 3.5) && ly >= 6 && ly < 44) return Math.abs(lx) > 38 ? C.b6 : C.b4;
    if (lx > -38 && lx < 38 && ly >= 6 && ly < 11) return C.b3;
    return 0;
  }, 6);
  // la chaise renversée sur le dos
  objet(t, 812, 486, 1.62, 40, (lx, ly) => {
    if (lx > -16 && lx < 16 && ly > -2 && ly < 4) return ly < 0 ? C.b7 : C.b5;
    if (lx > -16 && lx < 16 && ly > -36 && ly <= -2) {
      if (Math.abs(lx) > 13 || ly < -32) return C.b5;
      if (ly < -10 && Math.abs(lx) < 11 && (Math.floor(lx + 16) % 7) < 3) return C.b4;
      return 0;
    }
    if ((Math.abs(lx - 13) < 2 || Math.abs(lx + 13) < 2) && ly >= 4 && ly < 30) return C.b4;
    if (Math.abs(ly - 20) < 1 && Math.abs(lx) < 13) return C.b3;
    return 0;
  }, 4);
}
// Le lampadaire tombé : pied, fût, abat-jour. `allume` règle l'ampoule.
function lampadaire(t, allume) {
  const L = LAMPE;
  balayerEllipse(L.bx - 4, L.by + 2, 8, 15, (y, a, b) => t.hl(a, b, y, C.o));
  balayerEllipse(L.bx - 4, L.by + 2, 7, 14, (y, a, b) => { for (let x = a; x <= b; x++) t.pt(x, y, x < L.bx - 6 ? C.e5 : x < L.bx - 1 ? C.e4 : C.e2); });
  const n = Math.hypot(L.sx - L.bx, L.sy - L.by);
  for (let k = 0; k < n; k++) {
    const x = Math.round(L.bx + (L.sx - L.bx) * k / n), y = Math.round(L.by + (L.sy - L.by) * k / n);
    t.pt(x, y - 2, C.o); t.pt(x, y - 1, C.e5); t.pt(x, y, C.e4); t.pt(x, y + 1, C.e2); t.pt(x, y + 2, C.o);
  }
  // abat-jour : cône tissu, bouche vers la droite et le bas
  const ang = Math.atan2(L.sy - L.by, L.sx - L.bx);
  objet(t, L.sx + Math.cos(ang) * 16, L.sy + Math.sin(ang) * 16, ang, 28, (lx, ly) => {
    if (lx < -15 || lx > 15) return 0;
    const w = 7 + (lx + 15) * .5;
    if (Math.abs(ly) > w) return 0;
    if (Math.abs(lx + 2) < 1) return allume ? C.a2 : C.a0;
    if (lx > 13) return allume ? (Math.abs(ly) < w - 3 ? C.a6 : C.a5) : (Math.abs(ly) < w - 3 ? C.a2 : C.a1);
    return allume ? (ly < 0 ? C.a4 : C.a3) : (ly < 0 ? C.a2 : C.a1);
  });
}
function lumiereLampe(t) {
  const L = LAMPE, ang = Math.atan2(L.sy - L.by, L.sx - L.bx);
  const ox = L.sx + Math.cos(ang) * 30, oy = L.sy + Math.sin(ang) * 30;
  for (let y = ZONE_LAMPE[1]; y < H; y++) for (let x = Math.round(ox - 20); x < ZONE_LAMPE[2]; x++) {
    const dx = x - ox, dy = (y - oy) * 1.8;
    const d = Math.hypot(dx, dy), a = Math.atan2(dy, dx) - ang * .3;
    if (d > 220 || Math.abs(a) > .75) continue;
    t.teinte(x, y, PAL, C.a4, .5 * (1 - d / 220) ** 1.3 * (1 - Math.abs(a) / .75) ** .6);
  }
  halo(t, ox, oy, 30, 20, C.a5, .5, 1);
}
function debris(t) {
  // papiers éparpillés, lignes d'écriture
  const tas = [[180, 400], [300, 330], [640, 360], [760, 430], [560, 560], [150, 520], [860, 520]];
  for (let i = 0; i < 18; i++) {
    const [tx, ty] = tas[i % tas.length];
    const x = tx + (hacher(i, 1, 51) - .5) * 90, y = ty + (hacher(i, 2, 51) - .5) * 50, a = hacher(i, 3, 51) * 3;
    if (Math.abs(x - 470) < 30 && Math.abs(y - 470) < 24) continue;
    const l = 8 + hacher(i, 4, 51) * 5, h = 6 + hacher(i, 5, 51) * 3;
    objet(t, x, y, a, 12, (lx, ly) => {
      if (Math.abs(lx) > l / 2 || Math.abs(ly) > h / 2) return 0;
      if (Math.abs(ly) < h / 2 - 1.5 && Math.floor(ly + h) % 2 === 0 && Math.abs(lx) < l / 2 - 1.5) return C.w1;
      return i % 7 === 0 ? C.c4 : ly < 0 ? C.w3 : C.w2;
    }, 1);
  }
  // livres tombés, l'un ouvert
  for (const [x, y, a, c] of [[420, 300, .4, 'q2'], [446, 310, -.3, 'c3'], [600, 290, 1.2, 'h3'], [880, 560, .2, 'b6']])
    objet(t, x, y, a, 14, (lx, ly) => Math.abs(lx) < 9 && Math.abs(ly) < 6 ? (Math.abs(ly) > 4.5 ? C.w3 : C[c]) : 0, 2);
  objet(t, 250, 560, -.15, 18, (lx, ly) => Math.abs(lx) < 14 && Math.abs(ly) < 8 ? (Math.abs(lx) < 1 ? C.w1 : (Math.floor(ly + 8) % 2 && Math.abs(lx) > 2 && Math.abs(lx) < 12 ? C.w2 : C.w4)) : 0, 2);
  // le vase brisé, ses fleurs, l'eau répandue
  balayerEllipse(392, 288, 34, 7, (y, a, b) => { for (let x = a; x <= b; x++) if (fbm(x * .08, y * .3, 2, 52) > .38) t.teinte(x, y, PAL, C.b0, .55); });
  for (let x = 366; x < 418; x++) if (fbm(x * .08, 283 * .3, 2, 52) > .45) t.teinte(x, 283, PAL, C.c4, .5);
  for (let i = 0; i < 7; i++) {
    const x = 368 + hacher(i, 1, 53) * 48, y = 280 + hacher(i, 2, 53) * 14;
    objet(t, x, y, hacher(i, 3, 53) * 3, 6, (lx, ly) => Math.abs(lx) < 3.5 && Math.abs(ly) < 2 ? (ly < 0 ? C.w4 : lx < 0 ? C.c3 : C.w2) : 0);
  }
  for (const [x, y, c] of [[404, 280, 'q3'], [412, 288, 'w4'], [378, 292, 'q3']]) {
    t.ligne(x - 12, y + 4, x, y, C.h2);
    balayerDisque(x, y, 2, (yy, a, b) => t.hl(a, b, yy, C[c]));
    t.pt(x, y, C.a5);
  }
  // éclats de verre sous la fenêtre (le carreau brisé)
  for (let i = 0; i < 26; i++) {
    const x = Math.round(740 + hacher(i, 1, 54) * 180), y = Math.round(262 + hacher(i, 2, 54) * 60);
    t.pt(x, y, C.v3); if (i % 2) t.pt(x + 1, y, C.v2); if (i % 4 === 0) { t.pt(x, y - 1, C.v4); t.pt(x + 1, y + 1, C.v1); }
  }
  // la plante renversée, la terre répandue
  objet(t, 906, 300, -1.45, 26, (lx, ly) => {
    if (ly > 4 && ly < 22 && Math.abs(lx) < 9 + (ly - 4) * -.15 + 3) return Math.abs(lx) > 9 ? C.b4 : lx < -3 ? C.r5 : C.r4;
    if (ly <= 4 && ly > -22 && Math.abs(lx + Math.sin(ly * .4) * 4) < 8 - Math.abs(ly) * .2) return (Math.floor(ly) + Math.floor(lx)) % 3 ? C.h3 : C.h4;
    return 0;
  }, 4);
  for (let i = 0; i < 40; i++) { const x = 870 + hacher(i, 1, 55) * 30, y = 296 + hacher(i, 2, 55) * 16; t.pt(x, y, i % 3 ? C.b1 : C.b2); }
}
// Le cadre photo, au milieu du tapis : la photo du couple sous le verre fêlé.
function cadrePhoto(t) {
  objet(t, 470, 470, .18, 20, (lx, ly, x, y) => {
    if (Math.abs(lx) > 13 || Math.abs(ly) > 10) return 0;
    if (Math.abs(lx) > 10 || Math.abs(ly) > 7) return ly < -8 ? C.a4 : C.a3;
    // la photo : ciel, deux silhouettes
    let c = ly < -1 ? C.c4 : C.b6;
    if (Math.hypot(lx + 3, ly + 2) < 2.2 || (Math.abs(lx + 3) < 2.2 && ly > 0)) c = C.b2;
    if (Math.hypot(lx - 3, ly + 1.5) < 2.2 || (Math.abs(lx - 3) < 2.6 && ly > 0.5)) c = C.s3;
    if (Math.abs(lx * .7 + ly - 1) < .5) c = C.w4;
    return c;
  }, 2);
}

// ---------------------------------------------------------------------------
// Le fond fixe et ses états
// ---------------------------------------------------------------------------
let FOND = null;
const GYRO = [], LAMPE_ETEINTE = [];
function zone(toile, [x0, y0, x1, y1]) {
  const l = x1 - x0, z = new Uint32Array(l * (y1 - y0));
  for (let y = y0; y < y1; y++) z.set(toile.px.subarray(y * W + x0, y * W + x1), (y - y0) * l);
  return z;
}
function recopier(t, z, [x0, y0, x1, y1]) {
  const l = x1 - x0;
  for (let y = y0; y < y1; y++) t.px.set(z.subarray((y - y0) * l, (y - y0 + 1) * l), y * W + x0);
}
function peindreFond() {
  const t = new Toile(W, H);
  peindreMur(t);
  peindreFenetre(t);
  peindrePorte(t);
  peindreMurDetails(t);
  peindreParquet(t);
  // le coin d'ambre du couloir sur le parquet
  balayerPoly([[PORTE.x0, SOL], [PORTE.x1 + 6, SOL], [PORTE.x1 + 110, 340], [PORTE.x0 - 30, 340]], (y, a, b) => {
    for (let x = a; x <= b; x++) t.teinte(x, y, PAL, C.a4, .42 * (1 - (y - SOL) / 90) * (1 - Math.abs((x - a) / (b - a + 1) - .5) * .8));
  });
  peindreTapis(t);
  peindreLumiereVille(t);
  canape(t);
  table(t);
  debris(t);
  cadrePhoto(t);
  // l'état « lampe éteinte » : la zone de la lampe avant sa flaque de lumière
  const sansLampe = new Toile(W, H); sansLampe.copier(t);
  lampadaire(sansLampe, false);
  halo(sansLampe, LAMPE.sx + 20, LAMPE.sy + 10, 70, 40, C.b0, .3, 1);
  LAMPE_ETEINTE.push(zone(sansLampe, ZONE_LAMPE));
  lumiereLampe(t);
  lampadaire(t, true);
  FOND = t;
  // les gyrophares de la rue : le plafond, le mur, la fenêtre, le sol
  for (const [cible, I] of [[C.x3, 1], [C.x3, .5], [C.y3, 1], [C.y3, .5]]) {
    const v = new Toile(W, H); v.copier(FOND);
    const [x0, y0, x1, y1] = ZONE_GYRO;
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
      let k = 0;
      // la lueur monte de la rue : forte sous le plafond au-dessus de la fenêtre
      const d = Math.hypot((x - 725) / 340, (y + 10) / 130);
      if (d < 1) k += .36 * (1 - d) ** 2;
      if (y >= FEN.haut && y < FEN.bas && x >= FEN.x0 && x < FEN.x1) k += .12 * (y - FEN.haut) / (FEN.bas - FEN.haut);
      if (y >= SOL) { /* le sol garde la lumière froide de la ville */ }
      else if (Math.abs(x - 725) < 200) k += .08 * (1 - Math.abs(x - 725) / 200);
      if (k > .01) v.teinte(x, y, PAL, cible, k * I);
    }
    GYRO.push(zone(v, ZONE_GYRO));
  }
}

// ---------------------------------------------------------------------------
// Ce qui bouge
// ---------------------------------------------------------------------------
const GOUTTES_VITRE = [];
for (let i = 0; i < 18; i++) GOUTTES_VITRE.push({ x: FEN.x0 + 4 + Math.round(hacher(i, 1, 61) * (FEN.x1 - FEN.x0 - 8)), v: 14 + hacher(i, 2, 61) * 24, ph: hacher(i, 3, 61) });
const POUSSIERES = [];
for (let i = 0; i < 26; i++) POUSSIERES.push({ x: hacher(i, 1, 62), y: hacher(i, 2, 62), ph: hacher(i, 3, 62) * 6 });
const ECLATS = [];
for (let i = 0; i < 26; i += 3) ECLATS.push({ x: Math.round(740 + hacher(i, 1, 54) * 180), y: Math.round(262 + hacher(i, 2, 54) * 60), ph: hacher(i, 4, 63) * 7 });

function sequenceGyro(t) {
  const p = (t * 1.4) % 1;
  return p < .18 ? 0 : p < .26 ? 1 : p < .32 ? -1 : p < .42 ? 0 : p < .5 ? 1 : p < .68 ? 2 : p < .76 ? 3 : p < .82 ? -1 : p < .92 ? 2 : 3;
}

export function creer() {
  peindreFond();
  const t = new Toile(W, H);
  function image(temps) {
    t.copier(FOND);
    const s = sequenceGyro(temps);
    if (s >= 0) recopier(t, GYRO[s], ZONE_GYRO);
    // la lampe qui grésille
    const gres = hacher(Math.floor(temps * 12), 3, 64);
    if (gres < .1 || (gres < .16 && Math.floor(temps * 24) % 2)) recopier(t, LAMPE_ETEINTE[0], ZONE_LAMPE);

    // la ville par la fenêtre : voitures volantes, enseigne qui clignote
    for (const [y, v, ph, c] of [[112, 30, 0, C.x3], [132, -20, .5, C.a5], [100, 14, .2, C.n3]]) {
      const x = Math.round(FEN.x0 + ((ph * 400 + temps * v) % 400 + 400) % 400 - 40);
      if (x < FEN.x0 || x >= FEN.x1 - 2) continue;
      if (MONTANTS.some(m => Math.abs(x - m) < 4) || Math.abs(y - TRAVERSE) < 3) continue;
      t.pt(x, y, c); t.pt(x + Math.sign(v), y, C.a6); t.pt(x - Math.sign(v), y, C.t4);
    }
    if (Math.sin(temps * 2.5) > .3) { t.pt(780, 108, C.x4); t.pt(781, 108, C.x3); }
    if (hacher(Math.floor(temps * 8), 1, 65) < .12) for (let x = 600; x < 628; x++) for (let y = 150; y < 155; y++) t.pt(x, y, C.p2);
    // les gouttes qui coulent sur la vitre
    for (const g of GOUTTES_VITRE) {
      const y = FEN.haut + ((g.ph + temps * g.v / (FEN.bas - FEN.haut)) % 1) * (FEN.bas - FEN.haut);
      const x = g.x + Math.round(Math.sin(y * .1 + g.ph * 9));
      if (MONTANTS.some(m => Math.abs(x - m) < 4) || Math.abs(y - TRAVERSE) < 4) continue;
      t.teinte(x, Math.round(y), PAL, C.v4, .7); t.teinte(x, Math.round(y) + 1, PAL, C.v3, .5);
      for (let k = 2; k < 9; k++) t.teinte(x, Math.round(y) - k, PAL, C.v3, .25 * (1 - k / 9));
    }
    // le rideau de droite, déchiré, que le vent du carreau brisé soulève
    const sw = Math.round(10 + Math.sin(temps * 2.1) * 7 + Math.sin(temps * 5.3) * 3);
    rideau(t, FEN.x1 - 16, FEN.x1 + 30, sw, -1);
    // la suspension décrochée qui se balance
    {
      const a = Math.sin(temps * 1.3) * .22, L = 64, ax = 410, ay = 9;
      const bx = ax + Math.sin(a) * L, by = ay + Math.cos(a) * L;
      t.ligne(ax, ay, bx, by, C.o);
      objet(t, bx + Math.sin(a) * 8, by + Math.cos(a) * 8, -a, 16, (lx, ly) => {
        if (ly < -8 || ly > 6) return 0;
        const w = 4 + (ly + 8) * .75;
        if (Math.abs(lx) > w) return 0;
        return ly > 4 ? C.e1 : lx < -w * .3 ? C.e4 : lx > w * .5 ? C.e2 : C.e3;
      });
      t.rect(ax - 6, ay - 1, 13, 3, C.e2); t.hl(ax - 6, ax + 6, ay - 1, C.e4);
    }
    // éclats de verre qui accrochent la lumière
    for (const e of ECLATS) {
      const k = Math.sin(temps * 2 + e.ph);
      if (k > .85) { t.pt(e.x, e.y, C.v4); t.pt(e.x - 1, e.y, C.v3); t.pt(e.x + 1, e.y, C.v3); t.pt(e.x, e.y - 1, C.v3); t.pt(e.x, e.y + 1, C.v3); }
    }
    // poussière qui danse dans la lumière de la fenêtre
    for (const p of POUSSIERES) {
      const x = Math.round(380 + p.x * 420 + Math.sin(temps * .4 + p.ph) * 14);
      const y = Math.round(80 + ((p.y * 300 + temps * 6) % 300));
      const [wx, wy] = [x, y];
      if (y > 380) continue;
      if (Math.sin(temps * 1.5 + p.ph) > -.2) t.teinte(wx, wy, PAL, C.c5, .45);
    }
    return t;
  }
  return { image };
}
