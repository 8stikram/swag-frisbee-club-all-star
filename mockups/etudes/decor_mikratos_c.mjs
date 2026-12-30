// C · LA TÊTE DE L'IDOLE. Le toit s'est arraché : l'arène pend au-dessus de la ville, tenue
// par des chaînes. LUMIÈRE : la pleine lune, froide, en haut à gauche ; les couettes de
// néon turquoise qui grésillent ; les lames du Chaos plantées, braise orange.
import { K, N, MAR, ORR, FER, VEL, CX, CY, poser, colonne, tambour, gravats, treillis, enceinte, ecranLed, arene, felures, chaineG, cendres, cone } from './decor_mikratos_commun.mjs';
const { Toile, W, H, TAU, fbm, hacher, hx, mix, rampe, T, rectF, poly, spline, ruban, ellipse, tourner, piece, eclairer, lueur, ombre, lampe, halo, gresille, objet, blit, flamme, braises, gerbe, brume, FEU, trait } = K;
const MIK = rampe(['#041418', '#083c42', '#0e8a88', '#28dccb', '#9cfff0', '#f4fffd'], 18), STA = rampe(['#0c1020', '#262e46', '#4c5a78', '#8494ac', '#bccad8', '#f2faff'], 24), LAM = rampe(['#0c080a', '#2a1c1e', '#5a4040', '#98807a', '#e0d0c0', '#ffffff'], 20);
let F = null;
function vide(t) {
  // le ciel, la lune, les nuages ; tout en bas, la ville vue d'en haut
  const CI = rampe(['#04060f', '#0a1024', '#16203e', '#2a3a60', '#5a7496', '#a8c4d8'], 24);
  rectF(t, 0, 0, W, 300, (x, y) => { const d = Math.hypot((x - 176) / 460, (y - 62) / 230), n = fbm(x * .006 + fbm(x * .008, y * .02, 3, 200), y * .019, 5, 201); const v = .52 - d * .34 + (n - .5) * .74; return v < .16 && hacher(x, y, 202) > .9965 ? hx('#dfeaff') : T(CI, v); });
  for (let y = 0; y < 130; y++) for (let x = 110; x < 242; x++) { const d = Math.hypot(x - 176, y - 62); if (d < 48) t.pt(x, y, T(STA, .98 - (fbm(x * .05, y * .05, 4, 203) > .55 ? .2 : 0) - (d > 45 ? .16 : 0) - Math.max(0, (x - 176 + y - 62) / 48) * .1)); }
  // la ville : avenues en perspective plongeante, fenêtres
  const VI = rampe(['#05060e', '#0c1020', '#1a2036', '#343450'], 10);
  rectF(t, 0, 236, W, H - 236, (x, y) => { const s = (y - 130) / 200, X = (x - 480) / s, Y = 9000 / (y - 130), u = ((X % 54) + 54) % 54, v = ((Y * 4) % 44 + 44) % 44, c = Math.floor(X / 54), r = Math.floor(Y * 4 / 44); if (u < 7 || v < 7) return hacher(x >> 1, y >> 1, 205) > .8 ? (u < 3 || v < 3 ? hx('#ffb45a') : hx('#c0503a')) : T(VI, .5); return hacher(Math.floor(u / 5) + c * 11, Math.floor(v / 4) + r * 13, 206) > .74 && (x & 1) ? (hacher(c, r, 207) > .5 ? hx('#d0a060') : hx('#5a86a8')) : T(VI, .06 + hacher(c, r, 208) * .3); });
}
// la tranche de l'arène : la dalle est cassée, on voit le béton, les fers, le dessous
function bord(t) {
  for (let x = 40; x < 920; x++) { const q = (x - CX) / 428; if (Math.abs(q) >= 1) continue; const y0 = CY + Math.sqrt(1 - q * q) * 160, e = 26 + (fbm(x * .05, 2, 4, 211) - .5) * 40; for (let y = y0 | 0; y < Math.min(H, y0 + e); y++) t.pt(x, y, T(STA, .3 - (y - y0) * .008 + (fbm(x * .08, y * .1, 3, 212) - .5) * .4 + (y - y0 < 2 ? .4 : 0))); }
}
// LA TÊTE : une idole de marbre à couettes, couchée sur la joue, fendue
function tete() {
  return objet(260, 230, g => {
    const gr = (x, y) => (fbm(x * .05, y * .05, 4, 221) - .5) * .16, M = (p, r, o = {}) => piece(g, p, STA, { r, amb: .3, bord: N, lum: [-.5, -.6, .6], detail: gr, ...o }), P = (p, r, o = {}) => piece(g, p, PAT, { r, amb: .22, bord: N, lum: [-.5, -.66, .5], ...o }), X = (s, v) => 130 + s * v;
    const crin = (x, y) => Math.sin(Math.atan2(y - 40, x - 130) * 34 + fbm(x * .03, y * .03, 2, 227) * 5) * .1 + gr(x, y);
    M([[108, 172], [152, 172], [156, 204], [146, 214], [134, 204], [120, 220], [104, 206]], 16);                      // le cou brisé
    P(spline([[130, 8], [180, 16], [212, 52], [218, 104], [206, 150], [184, 178], [76, 178], [54, 150], [42, 104], [48, 52], [80, 16]], 7), 30, { detail: crin });
    // le visage : ovale lisse, menton fin, une seule grande lumière
    M(spline([[130, 50], [180, 60], [191, 104], [180, 142], [152, 176], [130, 186], [108, 176], [80, 142], [69, 104], [80, 60]], 7), 34, { amb: .42 });
    // LES YEUX, grands et vides : cils épais, creux noir, un reste d'iris allumé
    for (const s of [-1, 1]) { poly(g, spline([[X(s, 14), 118], [X(s, 20), 104], [X(s, 36), 99], [X(s, 51), 106], [X(s, 53), 122], [X(s, 42), 138], [X(s, 24), 138], [X(s, 15), 130]], 6), (x, y) => T(STA, .03 + Math.max(0, y - 128) * .02), N); poly(g, ellipse(X(s, 33), 120, 11, 15, 24), (x, y) => T(MIK, .16 + (y - 106) * .018), N); poly(g, ellipse(X(s, 33), 118, 5, 8, 16), N); g.rect(X(s, 33) - 7, 109, 5, 5, T(STA, 1));
      piece(g, ruban([[X(s, 10), 114, 1.5], [X(s, 20), 102, 3.4], [X(s, 37), 97, 4], [X(s, 52), 104, 3.4], [X(s, 60), 113, .8]], 7), rampe(['#050308', '#1c1826'], 4), { r: 3 }); piece(g, ruban([[X(s, 12), 90, 2], [X(s, 32), 83, 2.8], [X(s, 54), 90, 1]], 7), PAT, { r: 3, amb: .3, bord: N }); }
    // le nez, la bouche ouverte sur le noir, les larmes d'encre
    g.ligne(130, 140, 127, 148, T(STA, .4)); g.ligne(127, 148, 132, 149, T(STA, .3));
    poly(g, spline([[116, 158], [130, 155], [144, 158], [138, 168], [130, 171], [122, 168]], 6), N, T(STA, .3)); g.hl(121, 139, 159, T(STA, .95));
    piece(g, ruban([[162, 138, 4], [165, 152, 3], [161, 168, .8]], 6), rampe(['#050308', '#1c1826'], 4), { r: 3 });
    // la peinture rouge de Kratos qui barre l'œil gauche
    poly(g, [[86, 72], [100, 70], [108, 100], [104, 140], [108, 164], [94, 154], [92, 110]], (x, y, o) => (fbm(x * .09, y * .06, 3, 228) > .37 ? mix(o, hx('#c81626'), .72) : o));
    // la frange : grandes mèches pointues, par-dessus
    for (const [a, b, c, d, w] of [[64, 48, 58, 138, 13], [198, 48, 203, 140, 13], [82, 34, 80, 104, 16], [178, 34, 180, 102, 16], [104, 28, 106, 88, 16], [156, 28, 156, 86, 16], [131, 26, 126, 98, 14]]) P(ruban([[a, b, w], [(a + c) / 2 + (a < 130 ? -5 : 5), b + (d - b) * .5, w * .86], [c, d, .6]], 8), 11, { amb: .3, detail: (x, y) => Math.sin((x - a) * .9) * .07 + gr(x, y) });
    P(spline([[130, 6], [172, 14], [198, 42], [172, 44], [130, 36], [88, 44], [62, 42], [88, 14]], 7), 16, { amb: .34, detail: crin });
    // les deux nœuds, le casque et son micro
    for (const s of [-1, 1]) { piece(g, tourner([[X(s, 78), 22], [X(s, 104), 14], [X(s, 114), 48], [X(s, 88), 56]], X(s, 96), 36, 0), VEL, { r: 8, amb: .36, bord: N }); piece(g, ellipse(X(s, 72), 118, 13, 20, 24), FER, { r: 9, amb: .3, bord: N }); piece(g, ellipse(X(s, 73), 118, 7, 12, 20), MIK, { r: 5, amb: .4, bord: N }); }
    piece(g, ruban([[58, 132, 2.4], [70, 158, 2.2], [104, 170, 2.6]], 7), FER, { r: 3, amb: .5, bord: N }); piece(g, ellipse(108, 171, 9, 6, 16), FER, { r: 5, amb: .4, bord: N });
    // LA FENTE qui la traverse, l'éclat qui manque au crâne
    const Z = [[176, 6], [168, 28], [178, 46], [166, 66], [172, 84], [160, 100], [164, 134], [150, 150], [154, 176]]; for (let i = 0; i < Z.length - 1; i++) { trait(g, ...Z[i], ...Z[i + 1], N, i < 3 ? 5 : i < 6 ? 3 : 2); trait(g, Z[i][0] + 3, Z[i][1], Z[i + 1][0] + 3, Z[i + 1][1], T(STA, .98), 1); }
    poly(g, [[176, 8], [204, 26], [216, 60], [204, 56], [198, 66], [188, 48], [180, 46]], (x, y) => T(STA, .1 + (fbm(x * .1, y * .1, 3, 226) - .5) * .3), T(STA, .9));
  });
}
const PAT = rampe(['#061a20', '#0e3a40', '#1c6a68', '#3a9c94', '#7cd0c2', '#d8fff4'], 22);
// UNE LAME DU CHAOS géante, plantée : dos droit, tranchant en crans, gravures en braise
function lame() {
  return objet(110, 262, g => {
    const B = [[44, 66], [74, 70], [92, 92], [84, 100], [94, 126], [82, 132], [88, 160], [74, 168], [76, 194], [62, 206], [52, 256], [40, 214], [34, 160], [20, 120], [34, 100]];
    piece(g, B, LAM, { r: 17, amb: .2, bord: N, lum: [-.6, -.4, .6], force: 1.2, detail: (x, y) => (fbm(x * .05, y * .1, 3, 231) - .5) * .3 });
    for (const [a, b, c, d] of [[52, 82, 66, 112], [66, 112, 50, 138], [50, 138, 62, 170], [62, 170, 52, 204], [66, 112, 80, 118], [50, 138, 38, 132], [62, 170, 72, 176]]) { trait(g, a, b, c, d, N, 5); trait(g, a, b, c, d, hx('#ff7a24'), 3); trait(g, a, b, c, d, hx('#ffd880'), 1); }
    piece(g, [[10, 44], [36, 56], [74, 54], [102, 40], [96, 66], [76, 80], [32, 80], [14, 68]], BRO2, { r: 9, amb: .26, bord: N }); piece(g, ellipse(55, 68, 10, 9, 20), VEL, { r: 7, amb: .5, bord: N });
    piece(g, [[46, 8], [64, 8], [66, 56], [44, 56]], VEL, { r: 7, amb: .28, bord: N, detail: (x, y) => ((x + y) % 10 < 2 ? -.24 : 0) }); piece(g, ellipse(55, 9, 13, 9, 20), BRO2, { r: 7, amb: .3, bord: N });
  });
}
const BRO2 = rampe(['#0e0608', '#2e1612', '#5e321c', '#94602c', '#ccA05a', '#ffe8b0'], 18);
// une mèche de couette : la même courbe, décalée de d (en largeurs), large de w
const MEC = [[-.75, .5], [.75, .5], [-.3, .52], [.34, .5]];
const meche = (q, d, w) => q.map(([x, y, r], i) => { const a = q[Math.max(0, i - 1)], b = q[Math.min(q.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], m = Math.hypot(dx, dy) || 1, o = r * d * (1 + i * .12); return [x - dy / m * o + (i === q.length - 1 ? d * 22 : 0), y + dx / m * o, i === q.length - 1 ? .8 : r * w]; });
function peindre() {
  const t = new Toile(W, H); vide(t);
  arene(t, { k0: .56, R: STA, dehors: (x, y, d, o) => (y < 290 && d < 1.42 + (fbm(x * .03, y * .05, 3, 214) - .5) * .3 ? T(STA, .3 + (K.vBlocs(x, y - 236, 70, 30, 215, 1) - .5) * .8) : o) }); bord(t);
  // les restes du mur : montants tordus, deux colonnes, un pan de fronton debout
  colonne(t, 58, 92, 262, 50, STA, { g: 21, casse: true, lum: -.5 }); colonne(t, 152, 168, 262, 46, STA, { g: 23, casse: true, lum: -.5 }); colonne(t, 902, 60, 262, 50, STA, { g: 26, casse: true, lum: -.5 });
  // la scène fendue, inclinée vers le vide, à droite
  poser(t, objet(250, 66, g => piece(g, [[2, 8], [248, 2], [240, 60], [226, 48], [206, 62], [10, 62]], FER, { r: 7, amb: .22, bord: N, detail: (x, y) => (y < 14 ? .3 : (x % 32 < 2 ? -.2 : 0)) })), 712, 236, .07);
  poser(t, treillis(270, 26, 13, 4), 746, 128, -.98); for (const [x, y, a, g] of [[646, 204, -.1, 14], [650, 146, .12, 15], [832, 214, .3, 16]]) poser(t, enceinte(54, 68, g), x, y, a);
  // LES COUETTES de la statue : tubes de néon dans la pierre
  const TE = tete(); 
  const Q = [[[290, 48, 17], [232, 64, 25], [204, 128, 28], [212, 190, 26], [158, 236, 21], [84, 246, 12], [44, 262, 2]], [[474, 86, 17], [530, 82, 25], [566, 134, 27], [552, 194, 24], [582, 236, 16], [628, 248, 2]]];
  for (const q of Q) for (const [d, w] of MEC) piece(t, ruban(meche(q, d, w), 9), PAT, { r: 10, amb: .2, bord: N, lum: [-.5, -.6, .5], detail: (x, y) => (fbm(x * .05, y * .12, 3, 241) - .5) * .3 });
  poser(t, TE, 372, 164, .2, 1);
  // le tas de ruines où elle s'est plantée : blocs du toit, gravats serrés contre le cou
  ombre(t, 366, 276, 150, 16, .7); for (const [x, y, l, h, a] of [[300, 262, 74, 34, -.12], [424, 264, 80, 32, .14], [360, 272, 84, 30, .04]]) piece(t, tourner([[x - l / 2, y - h / 2], [x + l / 2 - 8, y - h / 2 - 3], [x + l / 2, y + h / 2], [x - l / 2 + 5, y + h / 2]], x, y, a), STA, { r: 8, amb: .22, bord: N, detail: (X, Y) => (fbm(X * .07, Y * .08, 3, 247) - .5) * .4 }); gravats(t, 46, (i, h) => [262 + h(0) * 208, 252 + h(1) * 30], STA, 248, 4, 13);
  tambour(t, 40, 286, 70, 20, STA, 1, 242); tambour(t, 902, 280, 66, 20, STA, -1, 243);
  // LES LAMES
  const L = lame(); ombre(t, 828, 330, 60, 12, .6); poser(t, L, 800, 208, .2, 1);
  gravats(t, 90, (i, h) => { const a = h(0) * TAU, d = 1.03 + h(1) * .12, x = CX + Math.cos(a) * 400 * d, y = CY + Math.sin(a) * 150 * d; return y > 262 && y < 560 ? [x, y] : null; }, STA, 244, 2, 10); gravats(t, 34, (i, h) => [70 + h(0) * 820, 292 + h(1) * 270], STA, 245, 1.5, 3.4);
  const fe = felures(t, 812, 326, 8, 420, 246, STA);
  eclairer(t, (x, y) => (y < 236 ? [.8, .84, .96] : Math.hypot((x - 480) / 432, (y - 430) / 190) > 1 ? [.26, .3, .44] : [.46, .54, .72]), [{ x: 340, y: 330, rx: 360, ry: 150, c: [.5, .66, .82], k: .6 }, { x: 540, y: 200, rx: 110, ry: 110, c: [.2, .9, .84], k: .5 }, { x: 160, y: 250, rx: 130, ry: 70, c: [.2, .9, .84], k: .5 }, { x: 812, y: 320, rx: 170, ry: 80, c: [1.1, .5, .24], k: .7 }], { n: 20 });
  lueur(t, 176, 62, 230, 170, hx('#a8c8e8'), .3, 30);
  // les chaînes qui tiennent l'arène
  for (const [x0, y0, x1, y1, c, s] of [[-20, 60, 86, 372, 30, 17], [980, 40, 880, 368, 30, 17], [300, -20, 258, 306, -6, 11], [610, -20, 664, 300, 6, 11]]) { chaineG(t, x0, y0, x1, y1, c, s, FER); piece(t, ellipse(x1, y1 + 4, s * 1.3, s * .6, 22), ORR, { r: 6, amb: .3, bord: N }); }
  const NEON = lampe(t, g => { for (const q of Q) { for (const [d, w] of MEC) for (const [k, c, e] of [[0, T(MIK, .72), .3], [1, T(MIK, 1), .1]]) poly(g, ruban(meche(q, d, w * e), 9), (x, y, o) => mix(o, c, k ? .95 : .7)); } lueur(g, 540, 170, 170, 150, hx('#1ad8c8'), .42, 10); lueur(g, 150, 240, 190, 90, hx('#1ad8c8'), .42, 10); lueur(g, 470, 320, 330, 80, hx('#1ad8c8'), .14, 6); poser(g, TE, 372, 164, .2, 1); for (let y = 40; y < 270; y++) for (let x = 230; x < 515; x++) { if (y > 244) break; const i = y * W + x; if (F0[i] !== undefined && g.px[i] === undefined) g.px[i] = F0[i]; } });
  // la tête ne doit pas s'éclaircir quand le néon s'allume : on la repose à l'image
  const TL = new Toile(TE.l, TE.h); for (let i = 0; i < TE.px.length; i++) if (TE.px[i]) { const p = TE.px[i], x = i % TE.l, k = .84, b = x > 196 || x < 64 ? .14 : 0; TL.px[i] = mix(K.rgb((p & 255) * k * .92, ((p >> 8) & 255) * k, ((p >> 16) & 255) * k * 1.04), hx('#28dccb'), b); }
  F = { t, fe, NEON, TL, BR: lampe(t, g => { lueur(g, 806, 300, 170, 110, hx('#ff6a24'), .5, 10); }) };
}
const F0 = [];
export function creer() { if (!F) peindre(); const t = new Toile(W, H);
  return { image(s) {
    t.copier(F.t); const b = Math.max(0, 1 - ((s * 140 / 60) % 1) * 3), g = gresille(s, 3, .05); F.NEON.poser(t, g * (.62 + b * .3)); F.BR.poser(t, .5 + .3 * Math.sin(s * 2.4)); poser(t, F.TL, 372, 164, .2, 1);
    // les gravures des lames
    for (const [x, y, k, z, e] of F.fe) { const q = (.45 + .35 * Math.sin(s * 3 - k * 6)) * k; if (q > .06 && z < e) { const i = y * W + x; t.px[i] = mix(t.px[i], T(FEU, .16 + k * .42), Math.min(1, q * 1.8)); } }
    flamme(t, 816, 330, 22, 40, s, 2); flamme(t, 834, 326, 14, 28, s, 5); flamme(t, 650, 116, 15, 38, s, 6); flamme(t, 152, 172, 13, 30, s, 7);
    gerbe(t, 590, 244, s, 51, { c: [0xffffffff, 0xffffffb0, 0xffe0f020] }); gerbe(t, 60, 260, s + 1, 52, { c: [0xffffffff, 0xffffffb0, 0xffe0f020] }); gerbe(t, 742, 120, s + .4, 53, {});
    brume(t, 0, 470, W, 600, hx('#6a84a8'), s, { vx: 16, k: .4, seuil: .56, etire: 1.4 }); brume(t, 0, 120, W, 236, hx('#5a7498'), s, { vx: 26, k: .2, seuil: .6, etire: 2, g: 2 });
    braises(t, 46, 700, 930, 340, 300, s, 54, FEU, -40); cendres(t, 170, s, 55, [hx('#c8d8ea'), hx('#8a9cb8'), hx('#4e5e7a')], 40);
    return t; } }; }
void ORR; void ecranLed; void cone;
