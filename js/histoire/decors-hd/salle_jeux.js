// ---------------------------------------------------------------------------
// LA SALLE DES JEUX — chapitre 7, salle 2 : les quatre tables.
//
// LUMIÈRE (déclarée d'abord) :
//  - une LAMPE basse au-dessus de chaque table (cône chaud), tout le reste
//    dans la pénombre violette : on ne voit que le tapis vert et les mains ;
//  - la MACHINE 777 géante, à gauche : ampoules qui courent, rouleaux ;
//  - l'écran de la COURSE DE CANARDS, sur le mur du fond à droite : un
//    canal bleu où les canards avancent, chiffres lumineux ;
//  - des bandes de néon rose et cyan le long du plafond.
//
// MATIÈRES : moquette de casino (bordeaux à motifs dorés), tapis de feutre
// vert des tables, bois laqué des bords, jetons empilés, laiton de la roue,
// plastique de la grosse machine, eau du canal.
//
// CE QUI BOUGE : la fumée de cigare qui s'enroule dans le cône des lampes
// (et la poussière qui y danse), les cartes que le sabot distribue au
// blackjack, la roue et sa bille, les canards, les rouleaux et les ampoules
// de la 777, les néons du plafond et FAITES VOS JEUX (calques qui grésillent).
//
// Plan : machine 777 x 50-210, écran des canards x 540-910 y 50-190 et sa
// borne x 720-800, blackjack centré (250, 410), roulette centrée (600, 430).
// Sortie à droite : la porte de service.
// ---------------------------------------------------------------------------
import { W, H, PAL, C, VELOURS, OR, TAPIS, BOIS, texte, halo, forme, tube, texteNeon, gresille, ampoules, vignette, ombreSol, remplir, cone, N_ROSE, N_CYAN, N_OR, Toile, fbm, hacher, lisse } from './casino.js';
import { calque, champ, fumee } from './vivant.js';

export const BORNES = [50, 262, 910, 588];
export const SORTIE = [870, 300, 960, 520];
export const BJ = [270, 410], ROU = [620, 440], CAN = [680, 268], M777 = [130, 268];
export const OBSTACLES = [[BJ[0] - 92, BJ[1] - 30, BJ[0] + 92, BJ[1] + 30], [ROU[0] - 112, ROU[1] - 30, ROU[0] + 112, ROU[1] + 34], [50, 214, 212, 256], [642, 214, 720, 258]];
const SOL = 250;

function peindreMur(t) {
  remplir(t, 0, 0, W, SOL, (x, y) => {
    let v = 26 + (fbm(x * .01, y * .02, 3, 711) - .5) * 8 + (y / SOL) * 10 + lisse(60, 0, y) * 12;
    if ((x % 80) < 2) v += 10;                        // les joints des panneaux
    if ((x % 80) === 2) v -= 6;
    if (y > 196 && y < 200) v += 14;                  // la cimaise
    return PAL.sous(['k', 'n0', 'n1', 'n2', 'n3', 'n4']).tramer(v * .9, v * .7, v * 1.4, x, y, 1.4);
  });
  forme(t, 0, SOL - 10, W, SOL, (x, y) => (y < SOL - 7 ? C.o4 : C.b2), 0);
  // la porte de service, à droite
  forme(t, 852, 120, 930, SOL - 10, (x, y) => (x > 856 && x < 926 && y > 124 ? (((x - 856) % 34) < 2 ? C.m2 : C.m3) : C.m4));
  t.rect(910, 186, 8, 4, C.o4);
  forme(t, 846, 100, 936, 114, () => C.n0, C.m4); texte(t, 'PERSONNEL', 856, 104, C.r4);
}
function peindreMachine777(t) {
  forme(t, 50, 30, 212, SOL, (x, y) => {
    if (y < 60) return Math.hypot((x - 131) / 81, (y - 60) / 30) < 1 ? C.v3 : 0;
    if (y > 214) return y > 236 ? C.m2 : C.m4;
    const u = (x - 50) / 162;
    return u < .06 || u > .94 ? C.m6 : u < .1 || u > .9 ? C.m5 : C.v2;
  });
  forme(t, 66, 84, 196, 160, () => C.k);                          // la fenêtre des rouleaux
  forme(t, 70, 168, 192, 196, (x, y) => (y < 172 ? C.o5 : C.o3));
  texte(t, 'MEGA  777', 84, 176, C.v1, 2);
  t.rect(214, 100, 5, 90, C.m5); forme(t, 208, 84, 226, 102, () => C.r3);   // le levier géant
  ombreSol(t, 131, SOL + 6, 96, 8, .7, C.k);
}
function peindreEcranCanards(t) {
  forme(t, 456, 46, 834, 194, () => C.n0, C.m4);
  forme(t, 460, 50, 830, 190, (x, y) => (y < 66 ? C.n2 : C.c1), 0);
  texte(t, 'COURSE DE CANARDS', 480, 54, C.o5, 1);
  // la borne de pari
  forme(t, 644, 196, 718, SOL + 6, (x, y) => (y < 212 ? C.o4 : y < 230 ? C.n1 : C.m3));
  texte(t, 'PARIEZ', 660, 200, C.v1);
  ombreSol(t, 681, SOL + 10, 46, 5, .6, C.k);
}
function peindreSol(t) {
  // la moquette de casino : bordeaux, médaillons dorés, losanges
  for (let y = SOL; y < H; y++) for (let x = 0; x < W; x++) {
    const p = (y - SOL) / (H - SOL), ech = 1 + p * .8;
    const u = ((x - 480) / ech + 4000) % 32 - 16, v = ((y - SOL) / ech) % 26 - 13;
    const med = Math.abs(Math.hypot(u, v * 1.2) - 6) < 1, los = Math.abs(u) + Math.abs(v) < 2.5, fil = Math.abs(u) < .5 || Math.abs(v) < .5;
    let r = 70 + p * 20, g = 14, b = 26;
    if (fil) { r -= 22; }
    if (med || los) { r = 104; g = 58; b = 24; }
    t.px[y * W + x] = (med || los ? OR.tramer(r, g, b, x, y, 1.5) : VELOURS.tramer(r, g, b, x, y, 1.3));
  }
  for (let y = SOL; y < H; y++) for (let x = 0; x < W; x++) t.teinte(x, y, PAL, C.n0, .35 + (y - SOL) / (H - SOL) * .15);
}
function table(t, cx, cy, rx, ry, demiLune) {
  ombreSol(t, cx, cy + ry + 10, rx + 10, 10, .7, C.k);
  // le pied et la jupe en bois
  forme(t, cx - rx * .8, cy, cx + rx * .8, cy + ry + 12, (x, y) => (y > cy + ry + 6 ? C.b1 : ((x - cx) % 18 === 0 ? C.b2 : C.b3)));
  // le plateau : bord laqué + feutre vert
  forme(t, cx - rx - 6, cy - ry - 6, cx + rx + 6, cy + ry + 6, (x, y) => {
    const d = Math.hypot((x - cx) / (rx + 6), (y - cy) / (ry + 6));
    if (demiLune && y < cy - ry * .2) return 0;
    if (d > 1) return 0;
    const df = Math.hypot((x - cx) / rx, (y - cy) / ry);
    if (df > 1 || (demiLune && y < cy - ry * .2 + 4)) return d > .97 ? C.b2 : C.b4;
    return TAPIS.tramer(26, 96 - df * 30, 52, x, y, 1.4);
  });
}
function peindreTables(t) {
  // BLACKJACK : demi-lune, cases des joueurs, sabot, jetons
  const [bx, by] = BJ;
  table(t, bx, by, 96, 32, true);
  for (let i = 0; i < 5; i++) { const a = Math.PI * (.15 + i * .175), x = bx + Math.cos(a) * 62, y = by + Math.sin(a) * 18; forme(t, x - 8, y - 5, x + 8, y + 5, () => 0, C.t5); }
  texte(t, 'BLACKJACK PAYE 3 POUR 2', bx - 46, by - 1, C.o5);
  forme(t, bx + 50, by - 18, bx + 70, by - 6, (x, y) => (y < by - 14 ? C.m6 : C.v3));     // le sabot
  for (let k = 0; k < 4; k++) for (let s = 0; s < 5; s++) t.rect(bx - 70 + k * 9, by - 12 - s * 2, 7, 2, [C.r3, C.c3, C.o4, C.m7][k]);
  // ROULETTE : longue table, tapis des numéros, la roue à gauche (dessinée à l'image)
  const [rx, ry] = ROU;
  table(t, rx, ry, 116, 32, false);
  for (let i = 0; i < 12; i++) for (let j = 0; j < 3; j++) {
    const x = rx - 20 + i * 9, y = ry - 14 + j * 9;
    forme(t, x, y, x + 7, y + 7, () => ((i + j) & 1 ? C.r3 : C.k), C.t5);
  }
  forme(t, rx - 34, ry - 14, rx - 24, ry + 11, () => C.t3, C.t5); texte(t, '0', rx - 31, ry - 3, C.m7);
  // les tabourets de velours devant les tables
  for (const [x, y] of [[bx - 60, by + 54], [bx, by + 60], [bx + 60, by + 54], [rx - 70, ry + 58], [rx + 10, ry + 62], [rx + 90, ry + 58]]) {
    ombreSol(t, x, y + 18, 16, 4, .6, C.k);
    t.rect(x - 1, y + 4, 3, 14, C.o3);
    forme(t, x - 12, y - 4, x + 12, y + 5, (xx, yy) => (yy < y ? C.v4 : C.v2));
  }
}
// ---- ce qui bouge ---------------------------------------------------------------
function roue(t, temps) {
  const cx = ROU[0] - 70, cy = ROU[1] - 2, a0 = temps * 2.4;
  for (let y = -16; y <= 16; y++) for (let x = -32; x <= 32; x++) {
    const d = Math.hypot(x / 32, y / 16); if (d > 1) continue;
    let c;
    if (d > .86) c = C.b4; else if (d > .82) c = C.o5;
    else if (d > .42) { const a = Math.atan2(y * 2, x) + a0, s = Math.floor((a / (Math.PI * 2) + 10) * 37) % 37; c = s === 0 ? C.t3 : s & 1 ? C.r3 : C.k; }
    else c = d < .14 ? C.o6 : C.o3;
    t.pt(cx + x, cy + y, c);
  }
  const ab = -temps * 5.1; t.rect(Math.round(cx + Math.cos(ab) * 26) - 1, Math.round(cy + Math.sin(ab) * 13) - 1, 3, 3, C.w);   // la bille
}
function rouleaux(t, temps) {
  for (let r = 0; r < 3; r++) {
    const x = 72 + r * 42, roule = (temps * .6 + r * .2) % 3 < 1.8;
    t.rect(x, 88, 36, 68, C.m7);
    if (roule) for (let k = 0; k < 4; k++) t.rect(x + 6, 92 + ((k * 18 + temps * 300) % 64 | 0), 24, 6, C.m5);
    else texte(t, '7', x + 12, 110, C.r3, 4);
  }
  ampoules(t, 56, 64, 206, 204, temps, 10, 12);
  halo(t, 131, 120, 110, C.o5, .14 + .06 * Math.sin(temps * 8));
}
function canards(t, temps) {
  // le canal à 4 couloirs, les canards qui avancent et se doublent
  for (let i = 0; i < 4; i++) {
    const y = 76 + i * 28;
    for (let x = 468; x < 822; x++) t.pt(x, y + 22, C.c3);
    for (let x = 468; x < 822; x += 2) t.pt(x + ((Math.floor(temps * 8) + i) & 1), y + 20, C.c4);
    const p = ((temps * (.11 + .03 * Math.sin(temps * .7 + i * 2)) + i * .17) % 1);
    const x = 472 + p * 330;
    forme(t, x, y + 6, x + 18, y + 20, (xx, yy) => (Math.hypot((xx - x - 9) / 9, (yy - y - 15) / 5) < 1 || Math.hypot((xx - x - 14) / 4, (yy - y - 9) / 4) < 1 ? C.o5 : 0));
    t.rect(x + 17, y + 9, 4, 2, C.l3);
    texte(t, String(i + 1), x + 6, y + 13, C.v2);
  }
  t.vl(810, 72, 186, (Math.floor(temps * 4) & 1) ? C.w : C.m5);   // la ligne d'arrivée
}
// les deux lampes de table : leur lumière est peinte une fois dans le fond
function lumiereLampes(t) {
  for (const [cx, cy] of [BJ, ROU]) {
    const ly = cy - 150;
    t.vl(cx, 0, ly, C.m3);
    cone(t, cx, ly + 16, cy + 20, 30, 118, C.l4, .16);
    halo(t, cx, cy, 120, C.l3, .16, 2.4);
    forme(t, cx - 34, ly, cx + 34, ly + 16, (x, y) => (y < ly + 4 ? C.t4 : y > ly + 13 ? C.l4 : y === ly + 4 ? C.t5 : C.t2));
    t.hl(cx - 30, cx + 30, ly + 15, C.w);
  }
}
const FUMEE = champ(.05, 712);
function cigare(t, temps) {
  for (const [cx, cy] of [BJ, ROU]) {
    const ly = cy - 134;
    fumee(t, PAL, FUMEE, [cx - 110, ly, cx + 110, cy - 20], temps * 5 + cx, temps * 9, .56, 1.1, C.m7, 1.2, (x, y) => {
      const p = (y - ly) / (cy - 20 - ly), r = 30 + p * 80, d = Math.abs(x - cx - Math.sin(y * .03 + temps) * 8) / r;
      return d < 1 ? .7 + .5 * (1 - d * d) : 0;
    });
    // la poussière qui danse dans le cône
    for (let i = 0; i < 12; i++) {
      const q = (temps * (.03 + hacher(i, cx, 713) * .04) + hacher(i, 1, 713)) % 1, y = Math.round(ly + 10 + q * 120);
      const x = Math.round(cx + (hacher(i, 2, 713) - .5) * (40 + q * 140) + Math.sin(temps + i) * 5);
      if (Math.sin(q * Math.PI) > .3) t.teinte(x, y, PAL, C.l4, .8);
    }
  }
}
// le sabot distribue : une carte glisse vers chaque case de joueur, puis on ramasse
function cartes(t, temps) {
  const [bx, by] = BJ, cyc = temps % 12, n = Math.min(5, Math.floor(cyc / 1.2));
  if (cyc > 9.5) return;
  for (let i = 0; i <= n && i < 5; i++) {
    const a = Math.PI * (.15 + i * .175), tx = bx + Math.cos(a) * 62, ty = by + Math.sin(a) * 18;
    const q = i < n ? 1 : Math.min(1, (cyc - i * 1.2) / .4), sx = bx + 58, sy = by - 12;
    const x = Math.round(sx + (tx - sx) * q) - 4, y = Math.round(sy + (ty - sy) * q - Math.sin(q * Math.PI) * 6) - 5;
    t.rect(x, y, 9, 11, C.k); t.rect(x + 1, y + 1, 7, 9, q < 1 ? C.v3 : C.m7);
    if (q >= 1) { t.rect(x + 2, y + 2, 2, 2, (i & 1) ? C.r3 : C.k); t.rect(x + 5, y + 7, 2, 2, (i & 1) ? C.r3 : C.k); }
  }
}

let FOND = null, CAL = null;
function peindreFond() {
  const t = new Toile(W, H);
  peindreMur(t);
  peindreSol(t);
  peindreMachine777(t);
  peindreEcranCanards(t);
  peindreTables(t);
  lumiereLampes(t);
  vignette(t, C.n0, .5);
  tube(t, 0, 8, W, 8, N_ROSE, 0, 2); tube(t, 0, 40, 500, 40, N_CYAN, 0, 1);
  texteNeon(t, 'FAITES VOS JEUX', 260, 120, N_OR, 3, 0);
  FOND = t;
  CAL = {
    rose: calque(t, c => tube(c, 0, 8, W, 8, N_ROSE, 1, 2)),
    cyan: calque(t, c => tube(c, 0, 40, 500, 40, N_CYAN, 1, 1)),
    jeux: calque(t, c => texteNeon(c, 'FAITES VOS JEUX', 260, 120, N_OR, 3, 1)),
  };
}
export function creer() {
  if (!FOND) peindreFond();
  const t = new Toile(W, H);
  function image(temps) {
    t.copier(FOND);
    CAL.rose.poser(t, gresille(temps, 3)); CAL.cyan.poser(t, gresille(temps, 9)); CAL.jeux.poser(t, gresille(temps, 13));
    rouleaux(t, temps);
    canards(t, temps);
    roue(t, temps);
    cartes(t, temps);
    cigare(t, temps);
    return t;
  }
  return { image };
}
void BOIS; void N_CYAN; void hacher;
