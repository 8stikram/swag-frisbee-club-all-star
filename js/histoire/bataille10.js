// ---------------------------------------------------------------------------
// LA GRANDE BATAILLE (ch. 10, salle 5) : les neuf mondes recousus en un seul
// champ de bataille, et le palais de Kael au bout.
//
//   Dans chaque monde : une TOUR d'Umbra protège un DRAPEAU. On casse la tour,
//   on tient le cercle, le monde est à nous. L'équipe vote alors pour l'allié
//   qui reste le défendre. Umbra contre-attaque : la mini-carte dit où.
//   Six mondes tenus : le vaisseau arrive. Puis Giga-Flowser tombe du ciel et
//   saute de monde en monde jusqu'au palais.
//
// L'état de la carte tient dans M.X (envoyé avec la photo, peint par PEINT) :
//   m : par monde [à nous 0/1, prise 0..1, tour debout 0/1, attaqué 0/1, défenseurs]
// ---------------------------------------------------------------------------
import { M, IA, FX, PP, ovaleP, ton, ajouterPnj, ajouterEnnemi, blesserEnnemi, blesserJoueur, tirEnnemi, eclat, onde, texteFlottant, son, quand, cibleProche, vivants } from './moteur.js';
import { parler, cine, attendre } from './contexte.js';
import { hdDe } from './personnages.js';
import { hdDe as hdPerso } from '../render/hd/persos-hd.js';
import { objectif, toast, barreBoss, choix } from './ui.js';
import { danger } from './chapitre8.js';

export const LM = 960, NM = 9, LARGEUR = LM * (NM + 1);
const Y = y => y - 48, TAU = Math.PI * 2;
// (4 décimales pour ce qui s'accumule image par image : à 2, un gain de 0,002 par image disparaît)
const r4 = v => Math.round(v * 1e4) / 1e4;
const r2 = v => Math.round(v * 100) / 100, pris = l => l[Math.floor(Math.random() * l.length)], entre = (a, b) => a + Math.random() * (b - a);

export const MONDES = [
  { nom: 'AEROPOLIS', court: 'AÉRO', c: '#35e0ff', natif: ['mamie', 'MAMIE TRAYETTE'], puce: ['ducoebue', 'DUCOE BUE', '#5df08a'] },
  { nom: 'LE CH\'NORD', court: 'NORD', c: '#ff7fd0', natif: ['fricadelle', 'LA FRICADELLE'] },
  { nom: 'L\'ÎLE DES LAPINS', court: 'ÎLE', c: '#ff9ac8', natif: ['lapinroi', 'LE LAPIN-ROI'] },
  { nom: 'ZAUN', court: 'ZAUN', c: '#5df08a', natif: ['jinx', 'JINX'], puce: ['mordicus', 'MORDICUS', '#a050ff'] },
  { nom: 'LE PÔLE', court: 'PÔLE', c: '#9fe8ff', natif: ['jingle', 'JINGLE BELLS'], puce: ['pere_noel', 'LE PÈRE NOËL', '#ff5a5a'] },
  { nom: 'LE SLALOM CLUB', court: 'CLUB', c: '#b76cff', natif: ['massine', 'MASSINE'], puce: ['kyubi_smasher', 'KYUBI-SMASHER', '#ff8a3a'] },
  { nom: 'LA TOUR JACKPOT', court: 'CASINO', c: '#ffd83a', natif: ['mrfeast', 'MR FEAST'], puce: ['vigile_casino', 'LE PHYSIONOMISTE', '#ff3a6a'] },
  { nom: 'FORGOTTEN WORLD', court: 'OUBLIÉS', c: '#d0d0d0', natif: ['fantome_rond', 'BOUH'], puce: ['pac_mickelix', 'PAC-MICKELIX', '#f8b800'] },
  { nom: 'LE QUAI DE L\'HYDRE', court: 'HYDRE', c: '#ff8a3a', natif: ['matelot_costaud', 'LES MATELOTS LIBRES'], puce: ['bomb_usoprat', 'BOMB-USOPRAT', '#f0a020'] },
];
// ceux qui ont répondu à l'appel : l'équipe choisit qui reste où
const POOL = [['sora', 'SORA', '#ff5a5a', 'lame'], ['winston', 'WINSTON', '#7ad8ff', 'zap'], ['marco', 'MARCO', '#35e0ff', 'tir'], ['alberto', 'ALBERTO', '#ffb347', 'tir'], ['edouard', 'EDOUARD', '#5df08a', 'lame'],
  ['flo', 'FLO', '#2a8aff', 'tir'], ['noe', 'NOÉ', '#ff7a3a', 'lame'], ['mata', 'MATA', '#5df08a', 'zap'], ['vafc', 'GARDIEN DU VAFC', '#ff3a4a', 'lame'], ['biere', 'GARDIEN DE LA BIÈRE', '#ffb02e', 'tir'],
  ['maroilles', 'GARDIEN DU MAROILLES', '#9ae04a', 'zap'], ['batisseur', 'LE BÂTISSEUR', '#ffd83a', 'lame'], ['yuki', 'YUKI', '#9fe8ff', 'lame'], ['pikuriffleur', 'PIKURIFFLEUR', '#ffe23a', 'zap']];
const STYLE = { mamie: ['tir', '#9fe8ff'], fricadelle: ['lame', '#ff7fd0'], lapinroi: ['lame', '#ffd83a'], jinx: ['tir', '#ff5ad8'], jingle: ['zone', '#ffd83a'], massine: ['zone', '#b76cff'], mrfeast: ['tir', '#5df08a'], fantome_rond: ['zap', '#b48aea'], matelot_costaud: ['lame', '#ff8a3a'] };

const centre = i => i * LM + 480, mondeDe = x => Math.max(0, Math.min(NM, Math.floor(x / LM)));
const FY = Y(430), RX = 122, RY = 50;                    // le cercle du drapeau
const dansCercle = (p, i) => ((p.x - centre(i)) / RX) ** 2 + ((p.y - FY) / RY) ** 2 < 1;
const dessin = ck => (hdPerso(ck) ? { ck, hd: null } : { ck: null, hd: hdDe(SOLDATS[0]) });

// ---- Les soldats d'Umbra : plastron violet, masque d'or ------------------------------------------
const OR = '#ffd83a', NO = '#14121c', VI = '#5a2a8a';
const soldat = (haut, veste, ch) => ({ peau: '#d8b090', yeux: '#b07aff', cheveux: ch, haut: [haut, NO, VI], veste, bas: ['cargo', '#1e1a2a', VI], chaussures: ['rangers', '#14121c', OR], masque: ['hockey', OR, '#8a3ad0'] });
const soldatHd = i => hdDe(SOLDATS[i % 3]);
const SOLDATS = [soldat('sweat', null, ['rase', '#14121c', null]), soldat('tshirt', ['costume', '#241a34', VI], ['rase', '#14121c', null]), soldat('tunique', null, ['court', '#c9ccd4', null])];

// ==========================================================================================
// LES MACHINES DE GUERRE (dessinées par FX : le nom voyage avec le perso, en coop aussi)
// ==========================================================================================
const M_ = ['#0c0a12', '#241d30', '#3d3350', '#5d5074', '#8478a0', '#b8b0cc'];     // l'acier violet d'Umbra
// un volume arrondi en rangées : clair en haut à gauche, sombre en bas à droite
function volume(g, x, y, w, h, r = 6, P = M_) {
  for (let j = 0; j < h; j += 2) {
    const e = j < r ? r - Math.sqrt(r * r - (r - j) ** 2) : j > h - r ? r - Math.sqrt(Math.max(0, r * r - (j - h + r) ** 2)) : 0, a = x + e, l = w - e * 2, k = j / h;
    PP(g, a - 2, y + j, l + 4, 2, P[0]);
    PP(g, a, y + j, l, 2, k < .16 ? P[4] : k < .5 ? P[3] : k < .8 ? P[2] : P[1]);
    PP(g, a, y + j, l * .22, 2, k < .16 ? P[5] : k < .5 ? P[4] : k < .8 ? P[3] : P[2]);
    PP(g, a + l - l * .18, y + j, l * .18, 2, k < .5 ? P[2] : P[1]);
  }
}
const embleme = (g, x, y, t) => { PP(g, x - 8, y, 16, 2, '#b07aff'); PP(g, x - 6, y - 4, 12, 4, '#8a3ad0'); PP(g, x - 2, y - 8, 4, 4, '#8a3ad0'); PP(g, x - 1, y + 2, 2, 8, '#b07aff'); if (Math.sin(t * 3) > 0) PP(g, x - 1, y - 2, 2, 2, '#ffffff'); };
Object.assign(FX, {
  tour10(g, e, t, avant) {
    if (!avant || e.mort) return;
    const x = e.x, b = e.y + 46, mal = e.vie / e.vieMax;
    g.fillStyle = 'rgba(5,2,12,.45)'; g.beginPath(); g.ellipse(x, b, 62, 13, 0, 0, TAU); g.fill();
    volume(g, x - 46, b - 34, 92, 34, 8); volume(g, x - 30, b - 150, 60, 122, 6); volume(g, x - 44, b - 186, 88, 42, 10);
    for (let k = 0; k < 4; k++) { PP(g, x - 26, b - 138 + k * 26, 52, 2, M_[1]); PP(g, x - 24, b - 134 + k * 26, 4, 4, M_[5]); PP(g, x + 18, b - 134 + k * 26, 4, 4, M_[2]); }
    embleme(g, x, b - 90, t); PP(g, x - 12, b - 24, 24, 24, M_[0]); PP(g, x - 10, b - 22, 20, 22, '#1a0f2a');
    // l'œil : une lentille qui suit et chauffe avant de tirer
    const ch = e.charging ? e.charge : 0, q = Math.sin(t * 1.3) * 12;
    ovaleP(g, x + q * .3, b - 166, 25, 15, M_[0]); ovaleP(g, x + q * .3, b - 166, 21, 12, ch > .4 ? '#ff5340' : '#5a2a9a'); ovaleP(g, x + q * .6, b - 166, 12, 8, ch > .4 ? '#ffd0a0' : '#b07aff'); ovaleP(g, x + q * .7, b - 167, 5, 4, '#ffffff');
    PP(g, x - 2, b - 226, 4, 40, M_[4]); PP(g, x, b - 226, 2, 40, M_[1]); if (Math.sin(t * 6) > 0) { ovaleP(g, x, b - 230, 7, 7, '#ff2a3a'); PP(g, x - 1, b - 232, 3, 3, '#ffffff'); }
    if (mal < .6) for (let i = 0; i < 5; i++) { const p = (t * .7 + i * .2) % 1; g.globalAlpha = .5 * (1 - p); ovaleP(g, x + 16 + Math.sin(i * 5 + t) * 8, b - 170 - p * 80, 8 + p * 16, 7 + p * 12, '#2a2430'); g.globalAlpha = 1; }
    if (mal < .35) for (let i = 0; i < 4; i++) PP(g, x - 26 + i * 14, b - 150 - Math.abs(Math.sin(t * 9 + i * 2)) * 20, 8, 20, i % 2 ? '#ff8a1a' : '#ffd83a');
  },
  tank10(g, e, t, avant) {
    if (!avant || e.mort) return;
    const f = e.face || 1, b = e.y + 48, x = e.x, rou = e.moving ? t * 60 : 0, rec = e.throwPoseT > 0 ? e.throwPoseT * 40 : 0;
    g.fillStyle = 'rgba(5,2,12,.45)'; g.beginPath(); g.ellipse(x, b, 78, 13, 0, 0, TAU); g.fill();
    volume(g, x - 72, b - 34, 144, 34, 16); for (let k = 0; k < 6; k++) { ovaleP(g, x - 56 + k * 22, b - 15, 11, 11, M_[0]); ovaleP(g, x - 57 + k * 22, b - 16, 8, 8, M_[3]); ovaleP(g, x - 58 + k * 22, b - 17, 3, 3, M_[5]); }
    for (let k = 0; k < 18; k++) { const u = ((k * 8 + rou * f) % 144 + 144) % 144; PP(g, x - 72 + u, b - 36, 4, 4, M_[1]); PP(g, x + 68 - u, b - 3, 4, 4, M_[0]); }
    volume(g, x - 58, b - 64, 116, 34, 8); volume(g, x - 34 - f * 6, b - 94, 68, 34, 12);
    const cx = x + f * (26 - rec); for (let i = 0; i < 58; i += 2) { const y = b - 80 - i * .16; PP(g, cx + f * i, y - 8, 2, 16, M_[0]); PP(g, cx + f * i, y - 6, 2, 4, M_[5]); PP(g, cx + f * i, y - 2, 2, 6, M_[3]); PP(g, cx + f * i, y + 3, 2, 3, M_[1]); }
    PP(g, cx + f * 56 - 4, b - 102, 10, 22, M_[0]); PP(g, cx + f * 56 - 2, b - 100, 6, 18, OR);
    embleme(g, x - f * 6, b - 76, t); PP(g, x + f * 48 - 4, b - 54, 10, 8, '#ffe9a0'); PP(g, x - 50, b - 48, 20, 4, OR);
    if (e.throwPoseT > .1) { ovaleP(g, cx + f * 76, b - 90, 20, 16, '#ff8a1a'); ovaleP(g, cx + f * 72, b - 90, 12, 10, '#fff2a0'); }
    for (let i = 0; i < 3; i++) { const p = (t + i * .33) % 1; g.globalAlpha = .35 * (1 - p); ovaleP(g, x - f * (66 + p * 26), b - 58 - p * 26, 6 + p * 9, 5 + p * 7, '#4a4456'); } g.globalAlpha = 1;
  },
  drone10(g, e, t, avant) {
    if (!avant || e.mort) return;
    const x = e.x, y = e.y - 40 + Math.sin(t * 4 + x * .01) * 5, a = e.charging ? e.charge : 0;
    for (const s of [-1, 1]) { PP(g, x + s * 12, y - 6, s * 0 + 14, 4, M_[2]); PP(g, x + s * 26 - 2, y - 16, 4, 12, M_[4]); g.globalAlpha = .6; const l = 18 * Math.abs(Math.cos(t * 50 + s)) + 4; PP(g, x + s * 26 - l, y - 19, l * 2, 2, '#d8d0ec'); g.globalAlpha = 1; }
    ovaleP(g, x, y, 19, 15, M_[0]); ovaleP(g, x, y, 17, 13, M_[2]); ovaleP(g, x - 3, y - 3, 13, 9, M_[3]); ovaleP(g, x - 6, y - 7, 6, 4, M_[5]);
    ovaleP(g, x + (e.face || 1) * 6, y + 1, 7, 7, M_[0]); ovaleP(g, x + (e.face || 1) * 6, y + 1, 5, 5, a > .4 ? '#ff5340' : '#b07aff'); PP(g, x + (e.face || 1) * 7, y - 1, 2, 2, '#ffffff');
  },
});

// ==========================================================================================
// LES COMBATTANTS
// ==========================================================================================
// un ennemi vise un joueur proche, sinon l'allié de son monde : la guerre continue sans nous
const alliesDe = i => M.pnjs.filter(p => p.soldat && p.monde === i);
function viser(e) {
  const q = cibleProche(e); if (q && Math.hypot(q.x - e.x, q.y - e.y) < 620) return q;
  let c = null, d = 1e9; for (const p of M.pnjs) if (p.soldat) { const n = Math.hypot(p.x - e.x, p.y - e.y); if (n < d && n < 760) { d = n; c = p; } }
  return c ? { x: c.x, y: c.y, mort: false, invulT: 9, dashT: 0, pnj: c } : null;
}
const iaGuerre = genre => (e, dt) => {
  if (!M.controle || e.stun > 0 || e.bloqueT > 0) return;
  const q = viser(e);
  if (q) IA[genre](e, q, dt);
  // personne en vue : il va tenir le drapeau
  else { const dx = centre(e.monde) - e.x, dy = FY - e.y, n = Math.hypot(dx, dy); if (n > 70) { e.face = dx > 0 ? 1 : -1; e.dep = { x: dx / n * (e.vitesse || 120), y: dy / n * (e.vitesse || 120) }; } }
};
const enne = (type, o) => ajouterEnnemi({ type, entree: true, couleur: '#b07aff', ...o });
export const FAB = {
  s: (x, y, m) => enne(Math.random() < .3 ? 'rapide' : 'gangster', { x, y, monde: m, hd: hdDe(pris(SOLDATS)), vie: 34, ia: iaGuerre('gangster') }),
  t: (x, y, m) => enne('lanceur', { x, y, monde: m, hd: hdDe(SOLDATS[1]), vie: 28, projForme: 'energie', projCouleur: '#b07aff', ia: iaGuerre('robot') }),
  r: (x, y, m) => enne('gangster', { x, y, monde: m, ...dessin(pris(['taureau76', 'hurleur', 'pompeur', 'edouard_poulet'])), vie: 60, taille: .95, couleur: '#5df08a', ia: iaGuerre('gangster') }),     // une fusion ratée
  d: (x, y, m) => enne('lanceur', { x, y, monde: m, fx: 'drone10', vie: 22, vitesse: 165, projForme: 'laserTir', projCouleur: '#ff5340', ia: iaGuerre('robot') }),
  k: (x, y, m) => enne('costaud', { x, y, monde: m, fx: 'tank10', vie: 170, rayon: 62, lourd: true, cd: 1.5, ia: iaTank }),
};
function iaTank(e, dt) {
  if (!M.controle) return;
  const q = viser(e); if (!q) { const dx = centre(e.monde) - e.x; if (Math.abs(dx) > 90) { e.face = dx > 0 ? 1 : -1; e.dep = { x: e.face * 55, y: 0 }; } return; }
  const dx = q.x - e.x; e.face = dx >= 0 ? 1 : -1;
  e.dep = Math.abs(dx) > 330 ? { x: e.face * 62, y: Math.sign(q.y - e.y) * 24 } : Math.abs(dx) < 170 ? { x: -e.face * 46, y: 0 } : null;
  if (e.cd <= 0) { e.cd = entre(2.2, 3); e.throwPoseT = .35; son('goal'); M.secousse = Math.max(M.secousse, 4); if (q.pnj) eclat(q.x, q.y + 30, '#ff8a1a', 12, 240); else danger(S.$, q.x, q.y + 48, 66, .95, 15, '#ff8a1a', 'BOUM !'); }
}
// l'attaque des boss pucés : une charge, puis des tirs en éventail
function pucer(i) {
  const [ck, nom, c] = MONDES[i].puce;
  const e = enne('costaud', { x: centre(i) + 150, y: FY - 10, monde: i, ...dessin(ck), nom, vie: 330, puce: true, couleur: c, taille: ck === 'mordicus' ? .95 : 1.05, rayon: 44, cd: 1.4 });
  let n = 0; e.degats = 14;
  e.ia = (e, dt) => {
    if (!M.controle) return; const q = viser(e); if (!q) return;
    if (['prepare', 'fonce', 'souffle', 'arme', 'frappe'].includes(e.etat)) { IA.costaud(e, q, dt); return; }
    if (e.cd <= 0 && n++ % 2 && !q.pnj) { e.cd = 1.7; e.throwPoseT = .35; son('throw'); const a0 = Math.atan2(q.y - e.y, q.x - e.x); for (let k = -2; k <= 2; k++) tirEnnemi({ x: e.x, y: e.y - 30, vx: Math.cos(a0 + k * .22) * 330, vy: Math.sin(a0 + k * .22) * 330, degats: 9, r: 10, couleur: c, forme: 'energie' }); return; }
    IA.costaud(e, q, dt);
  };
  e.surMort = () => { texteFlottant(e.x, e.y - 150, 'PUCE GRILLÉE !', '#d68bff', 20, { pop: 1.8 }); son('perfect'); };
  return e;
}

// ---- Les alliés : ils tiennent leur monde, vraiment -------------------------------------------
function allie(ck, nom, c, style, i, x = centre(i) + entre(-90, 90), y = FY + entre(-40, 70)) {
  const p = ajouterPnj({ ...dessin(ck), x, y, face: 1, nom, couleurNom: c });
  p.soldat = true; p.monde = i; p.cd = entre(.2, 1); p.style = style; p.c = c;
  p.maj = (p, dt) => {
    p.cd -= dt;
    const suit = p.monde < 0 ? M.joueur : null, ax = suit ? suit.x - 90 * (suit.face || 1) : centre(p.monde), ay = suit ? suit.y + 20 : FY;
    let e = null, d = 1e9; for (const q of M.ennemis) { if (q.mort || q.invuln || q.entreeT > 0) continue; const n = Math.hypot(q.x - p.x, q.y - p.y); if (n < d && Math.abs(q.x - ax) < 470) { d = n; e = q; } }
    const loin = style === 'lame' ? 60 : 230, bx = e ? e.x + Math.sign(p.x - e.x || 1) * loin : ax + p.dx, by = e ? e.y + 4 : ay + p.dy, n = Math.hypot(bx - p.x, by - p.y);
    if (n > 16) { const v = suit ? 270 : 190, b = M.salle.bornes; p.mvx = (bx - p.x) / n * v; p.mvy = (by - p.y) / n * v; p.x += p.mvx * dt; p.y = Math.max(b[1], Math.min(b[3], p.y + p.mvy * dt)); p.moving = true; p.walk += dt * 10; } else { p.moving = false; p.mvx = p.mvy = 0; }
    p.face = (e ? e.x : bx) >= p.x ? 1 : -1;
    if (!e || p.cd > 0) return;
    const deg = 9, src = { x: p.x, y: p.y, owner: FANTOME };
    if (style === 'lame') { if (d < 96) { p.cd = .8; p.throwPoseT = .28; blesserEnnemi(e, deg + 3, src); eclat(e.x, e.y - 34, c, 8, 220); } }
    else if (style === 'zone') { if (d < 260) { p.cd = 1.9; p.throwPoseT = .4; onde(p.x, p.y + 20, c, 170, .5); son(ck === 'jingle' ? 'coGain' : 'bigbounce'); for (const q of M.ennemis) if (!q.mort && Math.hypot(q.x - p.x, q.y - p.y) < 190) blesserEnnemi(q, deg, src); } }
    else if (d < 480) { p.cd = style === 'zap' ? 1.15 : .95; p.throwPoseT = .28; son('throw'); const ex = e.x - p.x, ey = e.y - 30 - (p.y - 22), l = Math.hypot(ex, ey) || 1; M.projectiles.push({ camp: 'nova', x: p.x + ex / l * 20, y: p.y - 22, vx: ex / l * 620, vy: ey / l * 620, r: 9, degats: deg, vie: 1, rot: 0, touches: new Set(), owner: FANTOME, forme: 'disqueLumiere', couleur: c }); }
  };
  p.dx = entre(-80, 80); p.dy = entre(-36, 60);
  return p;
}

// ==========================================================================================
// LA PARTIE
// ==========================================================================================
let S = null;
const FANTOME = { nom: '', distant: true, ulti: 0, jp: 0 };
export const DECORS = ['centreville', 'coron', 'foire', 'zaun', 'village', 'slalom', 'salle_jeux', 'ville_toon', 'quai', 'umbra_palais'];
export const REPRISE = { m: null, ph: 0, t: 0 };         // tombés : on reprend avec les mondes déjà tenus
const tenus = () => M.X.m.filter(w => w[0]).length;
const MAXI = () => 8 + Math.min(11, Math.round(M.joueurs.length * 1.5));
const presents = i => M.ennemis.filter(e => !e.mort && e.monde === i && !e.tour);

export function preparer($) {
  // les coups des alliés ne comptent pour personne (ni combo, ni jauge)
  S = { $, garnison: new Set(), pool: [...POOL], tContre: 26, vagueT: 0, fini: false, votes: [] };
  const vieux = REPRISE.m && performance.now() - REPRISE.t < 900000 ? REPRISE.m : null;
  M.X = { b: 1, ph: 1, t: 0, m: MONDES.map((_, i) => (vieux && vieux[i][0] ? [1, 1, 0, 0, vieux[i][4]] : [0, 0, 1, 0, ''])) };
  MONDES.forEach((w, i) => { if (M.X.m[i][0]) { placerNatif(i); for (const ck of M.X.m[i][4].split(',').filter(Boolean)) { const a = POOL.find(p => p[0] === ck); if (a) { allie(a[0], a[1], a[2], a[3], i); S.pool = S.pool.filter(p => p[0] !== ck); } } } else tour(i); });
  return S;
}
export const garder = () => { REPRISE.m = M.X.m.map(w => [...w]); REPRISE.ph = M.X.ph; REPRISE.t = performance.now(); };
function placerNatif(i) { const [ck, nom] = MONDES[i].natif, [st, c] = STYLE[ck]; return allie(ck, nom, c, st, i); }
function tour(i) {
  const e = enne('robot', { x: centre(i), y: Y(318), monde: i, fx: 'tour10', vie: 190, rayon: 50, lourd: true, tour: true, entree: false, nom: 'TOUR', couleur: '#b07aff', credits: [14, 24] });
  e.ia = (e, dt) => {
    e.recul = { x: 0, y: 0 }; e.dep = null; if (!M.controle) return;
    const q = cibleProche(e); if (!q || Math.abs(q.x - e.x) > 560) { e.charging = false; e.charge = 0; return; }
    if (e.cd <= 0) { e.charging = true; e.charge = Math.min(1, (e.charge || 0) + dt / .8); if (e.charge >= 1) { e.charging = false; e.charge = 0; e.cd = entre(1.5, 2.1); son('special'); const a = Math.atan2(q.y - 12 - (e.y - 120), q.x - e.x); for (const k of [-.16, 0, .16]) tirEnnemi({ x: e.x, y: e.y - 116, vx: Math.cos(a + k) * 350, vy: Math.sin(a + k) * 350, degats: 10, r: 10, couleur: '#b07aff', forme: 'energie' }); } }
  };
  e.surMort = () => { M.X.m[i][2] = 0; M.secousse = 20; for (let k = 0; k < 6; k++) eclat(e.x + entre(-40, 40), e.y - 20 - k * 28, k % 2 ? '#ff8a1a' : '#b07aff', 14, 380); onde(e.x, e.y, '#ff8a1a', 220, .6); toast('Tour détruite ! Tenez le cercle du drapeau.', MONDES[i].c); };
  return e;
}
async function vague(i, v, ou) {
  for (const [k, n] of Object.entries(v)) for (let q = 0; q < n; q++) {
    if (M.ennemis.filter(e => !e.mort && !e.tour).length >= MAXI()) return;
    const c = Math.random() < .5 ? -1 : 1, x = ou ? ou() : centre(i) + c * entre(330, 440);
    FAB[k](Math.max(80, Math.min(LARGEUR - 80, x)), Y(entre(330, 560)), i); await S.$(attendre(170));
  }
}
const GARNISON = [{ s: 3, t: 1 }, { s: 3, t: 2 }, { s: 3, r: 2 }, { r: 3, t: 1 }, { s: 3, d: 2 }, { t: 3, d: 2 }, { s: 3, t: 2, d: 1 }, { r: 3, d: 2 }, { s: 2, t: 2, k: 1 }];

// une image de la bataille : posée sur un PNJ caché (elle ne tourne que quand on a la main)
export function brancher() {
  const c = ajouterPnj({ cache: true, x: 480, y: 300 });
  c.maj = (_, dt) => { if (S && !S.fini && M.X.ph <= 2) tic(dt); };
}
function tic(dt) {
  const X = M.X, js = vivants(), ici = new Set(js.map(j => mondeDe(j.x)));
  for (const i of ici) if (i < NM && !X.m[i][0] && !S.garnison.has(i)) {
    S.garnison.add(i); vague(i, GARNISON[i]).catch(() => { }); if (M.joueurs.length > 3) vague(i, { s: 2, t: M.joueurs.length > 5 ? 2 : 1, d: 1 }).catch(() => { });
    if (MONDES[i].puce) { const e = pucer(i); toast(e.nom + ' est PUCÉ : il se bat pour Umbra !', '#d68bff'); }
  }
  // la prise des mondes
  X.m.forEach((w, i) => {
    const nous = js.filter(j => dansCercle(j, i)).length, eux = presents(i).filter(e => dansCercle(e, i)).length;
    if (!w[0]) {
      if (w[2]) return;
      if (nous && nous >= eux * .5) w[1] = Math.min(1, r4(w[1] + dt * (.12 + .05 * Math.min(4, nous - 1)))), S.fin = 0; else if (!nous) w[1] = Math.max(0, w[1] - dt * .03);
      if (w[1] >= 1) { w[0] = 1; w[3] = 0; capturer(i); }
    } else {
      const amis = alliesDe(i).length + nous * 2;
      if (eux > amis) { w[1] = Math.max(0, w[1] - dt * .05 * (eux - amis)); if (w[1] <= 0) perdre(i); } else if (w[1] < 1) w[1] = Math.min(1, w[1] + dt * .05);
      const a = presents(i).length ? 1 : 0; if (w[3] && !a) { w[3] = 0; toast(MONDES[i].nom + ' a tenu !', '#5df08a'); } else if (a && i !== undefined) w[3] = 1;
    }
  });
  // Umbra contre-attaque un monde tenu, loin de nous de préférence
  S.tContre -= dt;
  if (S.tContre <= 0) {
    const l = X.m.map((w, i) => i).filter(i => X.m[i][0] && !X.m[i][3]), loin = l.filter(i => !ici.has(i)), i = pris(loin.length ? loin : l);
    S.tContre = X.ph === 2 ? 13 : 30;
    if (i !== undefined) { X.m[i][3] = 1; toast('⚠ ' + MONDES[i].nom + ' est attaqué !', '#ff5340'); son('wall'); vague(i, X.ph === 2 ? { s: 2, r: 1, d: 1 } : { s: 2, t: 1 }).catch(() => { }); }
  }
  // un monde où l'on se bat ne se vide jamais trop vite
  S.vagueT -= dt;
  if (S.vagueT <= 0) { S.vagueT = 7; for (const i of ici) if (i < NM && !X.m[i][0] && S.garnison.has(i) && presents(i).length < 2) vague(i, pris([{ s: 2 }, { s: 1, t: 1 }, { r: 1, d: 1 }])).catch(() => { }); }
  if (X.ph === 2) { X.t = Math.max(0, r4(X.t - dt * (tenus() >= 5 ? 1 : .35))); }
}
function capturer(i) {
  son('perfect'); M.flash = .35; M.flashCouleur = MONDES[i].c; onde(centre(i), FY, MONDES[i].c, 260, .7); texteFlottant(centre(i), FY - 120, MONDES[i].nom + ' EST LIBRE !', MONDES[i].c, 28, { pop: 2, vie: 1.8, vx: 0 });
  for (const e of presents(i)) { e.vie = 0; blesserEnnemi(e, 999, { x: centre(i), y: FY }); }
  placerNatif(i); S.votes.push(i); garder();
  for (const j of M.joueurs) { if (!j.mort) j.vie = Math.min(j.vieMax, j.vie + j.vieMax * .35); }
}
function perdre(i) { const w = M.X.m[i]; w[0] = 0; w[1] = .3; w[3] = 0; w[4] = ''; for (const p of alliesDe(i)) { eclat(p.x, p.y - 30, '#8a8aa0', 14, 260); const a = POOL.find(q => q[1] === p.nom); if (a) S.pool.push(a); M.pnjs.splice(M.pnjs.indexOf(p), 1); } toast('✕ ' + MONDES[i].nom + ' est repris par Umbra !', '#ff5340'); son('wall'); garder(); }

// le vote : qui reste ici ? (à égalité, le sort tranche)
async function voter($, i) {
  const l = []; const p = [...S.pool]; while (l.length < 3 && p.length) l.push(p.splice(Math.floor(Math.random() * p.length), 1)[0]);
  if (!l.length) return;
  cine(true);
  const k = await $(choix('Qui reste défendre ' + MONDES[i].nom + ' ?', l.map(a => a[1]), { qui: 'POSITION PRISE', couleur: MONDES[i].c }));
  const a = l[k] || l[0]; S.pool = S.pool.filter(q => q !== a); M.X.m[i][4] = [M.X.m[i][4], a[0]].filter(Boolean).join(',');
  const q = allie(a[0], a[1], a[2], a[3], i, centre(i) - 60, FY + 20); onde(q.x, q.y, a[2], 90, .4); son('coGain');
  cine(false); garder();
}
// tourne jusqu'à ce que n mondes soient tenus ; surMonde(n) : les moments de l'histoire
export async function conquerir($, but, surMonde) {
  for (;;) {
    await $(quand(() => { objectif('Prenez les mondes · ' + tenus() + ' / ' + but + (M.X.m.some((w, i) => !w[0] && w[2] && vivants().some(j => mondeDe(j.x) === i)) ? ' · CASSEZ LA TOUR' : '')); return S.votes.length || tenus() >= but; }));
    while (S.votes.length) await voter($, S.votes.shift());
    if (surMonde) await surMonde(tenus());
    if (tenus() >= but) return;
  }
}
export async function tenirJusquAuVaisseau($, secondes) {
  M.X.ph = 2; M.X.t = secondes; S.tContre = 3; garder();
  await $(quand(() => { objectif('TENEZ LES MONDES · le vaisseau arrive dans ' + Math.ceil(M.X.t) + ' s'); barreBoss('LE VAISSEAU ARRIVE', 1 - M.X.t / secondes); while (S.votes.length) S.votes.shift(); return M.X.t <= 0; }));
  barreBoss(null);
}
export function finirGuerre() {
  M.X.ph = 3; S.fini = true;
  for (const e of M.ennemis) if (!e.mort && !e.boss) { e.surMort = null; e.vie = 0; blesserEnnemi(e, 9999, { x: e.x - 40, y: e.y }); eclat(e.x, e.y - 30, '#35e0ff', 16, 320); }
  M.X.m.forEach((w, i) => { if (!w[0]) { w[0] = 1; w[1] = 1; w[2] = 0; placerNatif(i); } w[3] = 0; });
}
export const suivant = (ck, nom, c, style, app, j = M.joueur) => { const p = allie(ck, nom, c, style, -1, j.x - 70, j.y + 14); if (app) { p.ck = null; p.hd = hdDe(app); } p.dx = 0; p.dy = 0; return p; };
export { volume, soldatHd as soldat };
void blesserJoueur; void parler;

// ==========================================================================================
// LE DESSIN (chez tous)
// ==========================================================================================
function drapeau(g, x, y, c, t, haut, umbra) {
  PP(g, x - 3, y - 148, 6, 150, '#14101a'); PP(g, x - 2, y - 146, 2, 146, '#d8d4e4'); PP(g, x, y - 146, 2, 146, '#7a748c'); ovaleP(g, x, y - 150, 6, 6, OR);
  const y0 = y - 142 + (1 - haut) * 78;
  for (let i = 0; i < 66; i += 2) { const o = Math.sin(i * .1 - t * 5) * (2 + i * .09), h = 42 - (i > 54 ? (i - 54) * 1.2 : 0), k = Math.cos(i * .1 - t * 5); PP(g, x + 4 + i, y0 + o - 2, 2, h + 4, '#14101a'); PP(g, x + 4 + i, y0 + o, 2, h, k > .35 ? ton(c, .22) : k < -.35 ? ton(c, -.3) : c); }
  const o = Math.sin(3.2 - t * 5) * 4; if (umbra) embleme(g, x + 36, y0 + 20 + o, t); else { ovaleP(g, x + 36, y0 + 21 + o, 14, 10, '#ffffff'); ovaleP(g, x + 36, y0 + 21 + o, 9, 6, ton(c, -.2)); ovaleP(g, x + 36, y0 + 21 + o, 4, 3, '#ffffff'); }
}
export const PEINT = {
  sol(g, X, t) {
    if (!X.b) return;
    const cam = M.cam.cx || 480;
    X.m.forEach((w, i) => {
      const x = centre(i); if (Math.abs(x - cam) > 760) return;
      const c = w[0] ? MONDES[i].c : '#8a3ad0', y = FY + 48;
      // le cercle : un anneau de tirets qui se remplit
      for (let k = 0; k < 72; k++) { const a = k / 72 * TAU - Math.PI / 2, plein = k / 72 < w[1]; if (!plein && (k + Math.floor(t * 6)) % 3 === 0) continue; g.globalAlpha = w[2] && !w[0] ? .35 : .95; PP(g, x + Math.cos(a) * RX - 4, y + Math.sin(a) * RY - 2, 8, 4, plein ? (w[0] ? c : '#ffffff') : c); }
      g.globalAlpha = .1 + (w[3] ? .12 * Math.sin(t * 9) + .1 : 0); ovaleP(g, x, y, RX - 6, RY - 4, w[3] ? '#ff2a3a' : c); g.globalAlpha = 1;
      drapeau(g, x + 96, Y(330) + 48, w[0] ? c : '#4a1f7a', t, w[0] ? 1 : 1 - w[1], !w[0]);
    });
  },
  ecran(g, X, t) {
    if (!X.b || !M.controle || !M.joueur) return;
    // la mini-carte : neuf mondes et le palais, qui les tient, où l'on se bat, où sont les potes
    const l = 62, x0 = 480 - (NM * l + 52) / 2, y0 = 92,   // en haut : en bas, la barre des pouvoirs la cachait
      P = p => x0 + Math.min(NM * l + 48, p.x / LM * l);
    g.save(); g.fillStyle = '#111318'; g.fillRect(x0 - 5, y0 - 5, NM * l + 62, 42); g.textAlign = 'center'; g.textBaseline = 'middle';
    X.m.forEach((w, i) => {
      const x = x0 + i * l, c = w[0] ? MONDES[i].c : '#3a2a56', a = w[3] && Math.sin(t * 10) > 0;
      g.fillStyle = a ? '#ff2a3a' : c; g.fillRect(x, y0, l - 3, 22); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(x, y0, l - 3, 3);
      if (!w[0] && w[1] > 0) { g.fillStyle = '#ffffff'; g.fillRect(x, y0 + 18, (l - 3) * w[1], 4); }
      g.font = '9px "Archivo Black", sans-serif'; g.fillStyle = w[0] && !a ? '#111318' : '#ffffff'; g.fillText(w[2] && !w[0] ? '▲ ' + MONDES[i].court : MONDES[i].court, x + l / 2 - 1, y0 + 11);
    });
    g.fillStyle = X.ph >= 3 ? '#ff2a3a' : '#1c1426'; g.fillRect(x0 + NM * l, y0, 52, 22); g.fillStyle = '#d68bff'; g.font = '9px "Archivo Black", sans-serif'; g.fillText('PALAIS', x0 + NM * l + 26, y0 + 11);
    for (const j of [...M.joueurs].sort((a, b) => (a === M.joueur) - (b === M.joueur))) { const moi = j === M.joueur, x = Math.round(P(j)); g.fillStyle = j.mort ? '#ff5340' : moi ? '#ffffff' : '#5df08a'; g.beginPath(); g.moveTo(x, y0 + 24); g.lineTo(x - (moi ? 6 : 4), y0 + 34); g.lineTo(x + (moi ? 6 : 4), y0 + 34); g.fill(); }
    for (const e of M.ennemis) if (e.boss && !e.mort) { const x = Math.round(P(e)); g.fillStyle = Math.sin(t * 8) > 0 ? '#ff2a3a' : '#ffd83a'; g.fillRect(x - 4, y0 - 4, 9, 9); }
    g.restore();
  },
};
