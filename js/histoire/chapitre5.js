// ---------------------------------------------------------------------------
// CHAPITRE 5 — « JINGLE BELLS ».
//
// Un SOS des lutins mène l'équipe au Pôle. Jingle Bells, le chevalier de Noël
// devenu surpuissant (une chaîne du Croupier lui serre le cœur : sa dette),
// écrase le héros dès le village. On repart plus fort : l'usine de cadeaux
// et sa grève (la CGT des lutins, le Père Noël en patron cruel), le
// traîneau-express tiré par Yuki (le chien maudit… qui est aussi Miguel, un
// homme cousu à son chien par un homme aux cheveux d'argent), et la salle des
// cloches, où l'on brise les ancres de la chaîne pour rendre Jingle à
// lui-même. À la fin, la grande chaîne du Croupier le tire au loin : le
// casino attend (chapitre 7).
//
// Ton : épique et tragique, un peu absurde au début. Mamie Trayette passe en
// livreuse à la mitraillette. Le Père Noël s'enfuit (on le reverra).
// ---------------------------------------------------------------------------
import { M, ajouterPnj, ajouterEnnemi, ajouterProp, tousVaincus, sortir, ouvrirSortie, quand, tirEnnemi, eclat, onde, texteFlottant, blesserJoueur, cibleProche, son, selonGroupe, FORMES_PROJ } from './moteur.js';
import { L, parler, cine, marcher, attendre, entrerSalle } from './contexte.js';
import { APPARENCES, hdDe, faceDe } from './personnages.js';
import { objectif, titreSalle, fondu, toast, barreBoss, choix } from './ui.js';
import { DESSINS_PROPS, propDessine, propCaisse, logoUmbra } from './chapitre1.js';
import { SALLE_VAISSEAU } from './vaisseau.js';
import { portraitHD, hdDe as hdPerso } from '../render/hd/persos-hd.js';
import { prechargerHD } from './decors-hd/index.js';
import { textePixel } from './decors.js';
import { cadre, cadrePerso, impact, onomato, ralenti, choc, clignote } from './cinema.js';
import { debloquerPouvoir } from './pouvoirs.js';
import * as DV from './decors-hd/village.js';
import * as DU from './decors-hd/usine.js';
import * as DT from './decors-hd/traineau.js';
import * as DC from './decors-hd/cloches.js';

const B = [50, 262, 910, 588];
export const SALLES = {
  village: { id: 'village', decor: 'village', bornes: B, depart: [110, 420], sortie: [870, 300, 960, 520], texteSortie: 'L\'USINE ►', titre: 'LE VILLAGE DU PÔLE', sous: 'LE PÔLE · SALLE 1' },
  usine: { id: 'usine', decor: 'usine', bornes: B, depart: [100, 440], sortie: [870, 300, 960, 520], texteSortie: 'LE QUAI ►', titre: 'L\'USINE À CADEAUX', sous: 'SALLE 2' },
  traineau: { id: 'traineau', decor: 'traineau', bornes: B, depart: [100, 420], sortie: [870, 300, 960, 500], texteSortie: 'WAGON SUIVANT ►', titre: 'LE TRAÎNEAU-EXPRESS', sous: 'SALLE 3' },
  cloches: { id: 'cloches', decor: 'cloches', bornes: B, depart: [480, 520], titre: 'LA SALLE DES CLOCHES', sous: 'SALLE 4 · JINGLE BELLS' },
};
SALLES.vaisseau_cine5 = { ...SALLE_VAISSEAU, id: 'vaisseau_cine5' };
export const ORDRE = ['village', 'usine', 'traineau', 'cloches'];
export const BOSS_FINAL = 'cloches';
export function brancherDecors(mods) {
  for (const [id, m] of Object.entries(mods)) {
    const S = SALLES[id]; if (!S || !m) continue;
    if (m.LARGEUR) S.largeur = m.LARGEUR;
    if (m.BORNES) S.bornes = [m.BORNES[0], m.BORNES[1] - 48, m.BORNES[2], m.BORNES[3] - 48];
    if (m.OBSTACLES) S.murs = m.OBSTACLES;
    if (m.SORTIE) S.sortie = m.SORTIE;
  }
}
brancherDecors({ village: DV, usine: DU, traineau: DT, cloches: DC });

// ---- LES GENS ----------------------------------------------------------------------------
function visage(ck, app) {
  try { const f = portraitHD(ck); if (f) return f; } catch (e) { }
  return app ? faceDe(app) : null;
}
// Les créatures du Pôle : leur dessin HD s'il existe, sinon une tenue en pièces
const SECOURS = {
  lutin: { peau: '#f3caa4', yeux: '#2a1c12', cheveux: ['court', '#8a3a1a', null], haut: ['sweat', '#2a8a3a', '#ff8a1a'], veste: ['gilet', '#ff8a1a', '#ffd83a'], bas: ['short', '#1a5a2a', '#0e3a1a'], chaussures: ['montantes', '#6a3a1a', '#3a1a0a'], chapeau: ['bonnet', '#2a8a3a', '#ffffff'] },
  bonhomme: { peau: '#f4f8ff', yeux: '#14161c', cheveux: null, haut: ['pull', '#f4f8ff', '#c8d4e6'], bas: ['jogging', '#f4f8ff', '#c8d4e6'], chaussures: ['baskets', '#f4f8ff', '#c8d4e6'], chapeau: ['bonnet', '#14161c', '#d42a2e'] },
  soldat_plomb: { peau: '#f3d0b0', yeux: '#14161c', cheveux: null, haut: ['uniforme', '#c8262c', '#f0c040'], bas: ['costume', '#2a3a8a', '#1a2a6a'], chaussures: ['rangers', '#14161c', '#000000'], chapeau: ['police', '#c8262c', '#f0c040'] },
  casse_noisette: { peau: '#e8c49a', yeux: '#14161c', cheveux: ['raie', '#f4f4f6', null], pilosite: ['moustache', '#f4f4f6', null], haut: ['uniforme', '#c8262c', '#f0c040'], bas: ['costume', '#f4f4f6', '#c8c8d0'], chaussures: ['rangers', '#14161c', '#000000'], chapeau: ['police', '#2a2a30', '#f0c040'] },
  pere_noel: { peau: '#f3caa4', yeux: '#14161c', cheveux: ['raie', '#f4f4f6', null], pilosite: ['barbe_longue', '#f4f4f6', null], haut: ['chemise_cravate', '#f4f4f6', '#c8262c'], veste: ['costume', '#c8262c', '#8a1a10'], bas: ['costume', '#c8262c', '#8a1a10'], chaussures: ['derbies', '#14161c', '#000000'], chapeau: ['bonnet', '#c8262c', '#ffffff'] },
};
// { ck } si le perso a son dessin HD, sinon { hd } composé
function dessin(ck) {
  try { if (hdPerso(ck)) return { ck, hd: null }; } catch (e) { }
  return { ck: null, hd: hdDe(SECOURS[ck]) };
}
const LUM = { femme: APPARENCES.femme };
const GENS = {
  jingle: () => ({ qui: 'JINGLE BELLS', face: visage('jingle'), couleur: '#ffd83a', droite: true }),
  mamie: () => ({ qui: 'MAMIE TRAYETTE', face: visage('mamie'), couleur: '#7a8a3a', droite: true }),
  yuki: () => ({ qui: 'YUKI', face: visage('yuki'), couleur: '#c8d4ff', droite: true }),
  miguel: () => ({ qui: 'MIGUEL (DANS YUKI)', face: visage('yuki'), couleur: '#9fe8ff', droite: true }),
  luminae: () => ({ qui: 'LUMINAE', face: faceDe(LUM.femme), couleur: '#f2698c', droite: true }),
  lutin: () => ({ qui: 'GÉGÉ, DÉLÉGUÉ DES LUTINS', face: visage('lutin', SECOURS.lutin), couleur: '#5af08a', droite: true }),
  lutine: () => ({ qui: 'MARTINE, LUTINE DE BASE', face: visage('lutin', SECOURS.lutin), couleur: '#ff8a1a', droite: true }),
  noel: () => ({ qui: 'LE PÈRE NOËL', face: visage('pere_noel', SECOURS.pere_noel), couleur: '#d42a2e', droite: true }),
  leon: () => ({ qui: 'LÉON', face: visage('leon'), couleur: '#3f8fe0', droite: true }),
};
const memo = new Map();
const G_ = k => { if (!memo.has(k)) memo.set(k, GENS[k]()); return memo.get(k); };
const D = (k, texte, plus) => L(G_(k), texte, plus);
const N = (texte, plus) => L(null, texte, plus);

// ---- PROJECTILES ET ACCESSOIRES DU PÔLE ---------------------------------------------------
Object.assign(FORMES_PROJ, {
  boule(g, p) { g.save(); g.fillStyle = '#eef4fb'; g.beginPath(); g.arc(p.x, p.y, p.r, 0, Math.PI * 2); g.fill(); g.fillStyle = '#a8bcda'; g.beginPath(); g.arc(p.x + p.r * .3, p.y + p.r * .3, p.r * .55, 0, Math.PI * 2); g.fill(); g.fillStyle = '#ffffff'; g.fillRect(p.x - p.r * .5, p.y - p.r * .5, 3, 3); g.restore(); },
  cadeau(g, p) { g.save(); g.translate(p.x, p.y); g.rotate(p.rot || 0); g.fillStyle = '#d42a2e'; g.fillRect(-8, -8, 16, 16); g.fillStyle = '#f0c040'; g.fillRect(-2, -8, 4, 16); g.fillRect(-8, -2, 16, 4); g.restore(); },
  note(g, p) { g.save(); g.fillStyle = '#ffd83a'; g.beginPath(); g.ellipse(p.x, p.y, p.r * .7, p.r * .55, -.4, 0, Math.PI * 2); g.fill(); g.fillRect(p.x + p.r * .45, p.y - p.r * 1.6, 3, p.r * 1.6); g.fillRect(p.x + p.r * .45, p.y - p.r * 1.6, p.r * .8, 3); g.restore(); },
  balle(g, p) { const a = Math.atan2(p.vy || 0, p.vx || 1); g.save(); g.translate(p.x, p.y); g.rotate(a); g.fillStyle = '#c8a040'; g.fillRect(-6, -2, 10, 4); g.fillStyle = '#ffd83a'; g.globalAlpha = .5; g.fillRect(-18, -1, 12, 2); g.restore(); },
});
if (!DESSINS_PROPS.zoneRond) DESSINS_PROPS.zoneRond = (g, p, t, x, y, r, coul, t0, duree) => {
  const k = Math.min(1, (t - t0) / duree);
  g.save(); g.translate(x, y); g.scale(1, .45);
  g.globalAlpha = .16 + .1 * Math.sin(t * 28); g.fillStyle = coul; g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.fill();
  g.globalAlpha = .5; g.beginPath(); g.arc(0, 0, r * k, 0, Math.PI * 2); g.fill();
  g.globalAlpha = .9; g.strokeStyle = coul; g.lineWidth = 4; g.setLineDash([10, 8]); g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.stroke();
  g.restore();
};
// Une ancre de la chaîne du Croupier, plantée dans la glace, et sa chaîne
// tendue jusqu'au cœur de Jingle (on retrouve Jingle dans la liste des
// ennemis : la coop la dessine aussi chez les coéquipiers)
DESSINS_PROPS.ancreChaine = (g, p, t, x, y) => {
  const jg = M.ennemis.find(e => e.ck === 'jingle' && !e.mort) || M.pnjs.find(q => q.ck === 'jingle' && !q.cache);
  g.save();
  if (jg) {
    const tx = jg.x, ty = jg.y - 20, n = 18;
    for (let i = 0; i <= n; i++) {
      const k = i / n, sag = Math.sin(k * Math.PI) * 26 + Math.sin(t * 3 + i) * 2;
      const mx = x + (tx - x) * k, my = y - 8 + (ty - y + 8) * k + sag;
      g.fillStyle = i & 1 ? '#3a2a5a' : '#8a6ac8'; g.fillRect(mx - 4, my - 3, 8, 6);
      g.fillStyle = '#c8a8ff'; g.fillRect(mx - 3, my - 3, 3, 2);
    }
  }
  // l'ancre : un gros jeton de casino planté, qui pulse en violet
  g.globalAlpha = .35 + .2 * Math.sin(t * 5); g.fillStyle = '#a050ff';
  g.beginPath(); g.ellipse(x, y, 34, 12, 0, 0, Math.PI * 2); g.fill();
  g.globalAlpha = 1; g.fillStyle = '#1a1024'; g.fillRect(x - 16, y - 44, 32, 40);
  g.fillStyle = '#d42a2e'; g.fillRect(x - 14, y - 42, 28, 36);
  g.fillStyle = '#f4f4f6'; for (let k = 0; k < 4; k++) g.fillRect(x - 14 + k * 8, y - 42, 4, 36);
  g.fillStyle = '#ffd83a'; g.font = 'bold 12px monospace'; g.textAlign = 'center'; g.fillText('$', x, y - 20);
  g.restore();
};

function danger($, x, y, r, delai, degats, coul, texte = 'DING !') {
  const prop = propDessine('zoneRond', [x, y, r, coul, M.temps, delai], { x, y: 0, sol: true });
  $(attendre(delai * 1000)).then(() => {
    const i = M.props.indexOf(prop); if (i >= 0) M.props.splice(i, 1);
    M.secousse = Math.max(M.secousse, 8); son('bigbounce');
    onde(x, y - 10, coul, r * 1.1, .4); eclat(x, y - 20, coul, 14, 260);
    texteFlottant(x, y - 60, texte, coul, 18);
    for (const j of M.joueurs) if (!j.mort && Math.hypot(j.x - x, (j.y + 40 - y) / .45) < r + 10) blesserJoueur(degats, { x, y }, j);
  }).catch(() => { });
}
const retirer = p => { const i = M.props.indexOf(p); if (i >= 0) M.props.splice(i, 1); };

// ---- LES ENNEMIS ---------------------------------------------------------------------------
const ennemi = (type, ck, o) => ajouterEnnemi({ type, ...dessin(ck), entree: true, ...o });
const bonhomme = (x, y, o = {}) => ennemi('lanceur', 'bonhomme', { x, y, couleur: '#eef4fb', projForme: 'boule', projCouleur: '#eef4fb', vie: 30, ...o });
const bonhommeGros = (x, y, o = {}) => ennemi('costaud', 'bonhomme', { x, y, couleur: '#eef4fb', taille: 1.45, vie: 140, ...o });
const soldat = (x, y, o = {}) => ennemi('gangster', 'soldat_plomb', { x, y, couleur: '#d42a2e', ...o });
const soldatVif = (x, y, o = {}) => ennemi('rapide', 'soldat_plomb', { x, y, couleur: '#d42a2e', taille: .85, ...o });
const casse = (x, y, o = {}) => ennemi('costaud', 'casse_noisette', { x, y, couleur: '#f0c040', ...o });
const lutin = (x, y, o = {}) => ennemi('rapide', 'lutin', { x, y, couleur: '#5af08a', taille: .78, vie: 14, ...o });
const lutinLance = (x, y, o = {}) => ennemi('lanceur', 'lutin', { x, y, couleur: '#5af08a', taille: .78, projForme: 'cadeau', projCouleur: '#d42a2e', vie: 16, ...o });
const FABRIQUE = { b: bonhomme, B: bonhommeGros, s: soldat, v: soldatVif, c: casse, l: lutin, L: lutinLance };
const MAX_DEBOUT = 8;
const debout = () => M.ennemis.filter(e => !e.mort && !e.boss && !e.ancre).length;
// encore : si donné, le groupe s'arrête dès qu'il renvoie faux (un groupe lancé sans
// attendre pendant un boss ne doit plus faire apparaître personne une fois le boss tombé)
async function groupe($, v, ou, pause = 140, encore = null) {
  const l = [];
  for (const [k, n] of Object.entries(v)) for (let i = 0; i < selonGroupe(n); i++) l.push(k);
  for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; }
  for (const k of l) {
    if (encore && !encore()) return;
    await $(quand(() => debout() < MAX_DEBOUT || (encore && !encore())));
    if (encore && !encore()) return;
    const [x, y] = ou(k); FABRIQUE[k](x, y); await $(attendre(pause));
  }
}
const cote = c => () => {
  const b = M.salle.bornes;
  if (c === 'g') return [b[0], b[1] + 30 + Math.random() * (b[3] - b[1] - 30)];
  if (c === 'd') return [b[2], b[1] + 30 + Math.random() * (b[3] - b[1] - 30)];
  return [b[0] + 60 + Math.random() * (b[2] - b[0] - 120), b[1] - 10];
};
const bords = () => { const r = Math.random(); return r < .45 ? cote('d')() : r < .8 ? cote('g')() : cote('h')(); };
const vieBoss = base => base * selonGroupe(10) / 10;
const figer = l => { for (const p of l) { p._maj = p.maj; p.maj = null; p.moving = false; } };
const lacher = l => { for (const p of l) { if (p._maj) p.maj = p._maj; } };
const calmer = () => { for (const p of M.projectiles) if (p.camp === 'ennemi') p.mort = true; };
const nettoyer = () => { for (const e of M.ennemis) if (!e.mort && !e.boss) { e.vie = 0; e.mort = true; } calmer(); };

// Le DING de Jingle : il frappe sa cloche, une onde d'or part de lui ; seuls
// ceux qui sont DANS l'anneau au moment où il passe sont touchés (il faut
// le traverser au bon moment ou rester loin)
function ding(e, r = 260, degats = 14) {
  son('goal'); M.flash = .25; M.flashCouleur = '#ffd83a';
  onde(e.x, e.y, '#ffd83a', r, .6); texteFlottant(e.x, e.y - 110, 'DING !', '#ffd83a', 22);
  for (const j of M.joueurs) if (!j.mort && Math.hypot(j.x - e.x, (j.y - e.y) / .55) < r) blesserJoueur(degats, e, j);
}
function eventail(e, n, ecart, vit, o) {
  const q = cibleProche(e); if (!q) return;
  const a0 = Math.atan2(q.y - e.y, q.x - e.x);
  for (let i = 0; i < n; i++) { const a = a0 + (i - (n - 1) / 2) * ecart; tirEnnemi({ x: e.x, y: e.y - 30, vx: Math.cos(a) * vit, vy: Math.sin(a) * vit, ...o }); }
  e.throwPoseT = .3; son('throw');
}
function couronne(e, n, vit, o, dec = 0) {
  for (let i = 0; i < n; i++) { const a = dec + i / n * Math.PI * 2; tirEnnemi({ x: e.x, y: e.y - 24, vx: Math.cos(a) * vit, vy: Math.sin(a) * vit * .8, ...o }); }
}
function errer(e, vitesse, zone = [160, 280, 800, 480]) {
  if (!e.but || Math.hypot(e.but.x - e.x, e.but.y - e.y) < 12) e.but = { x: zone[0] + Math.random() * (zone[2] - zone[0]), y: zone[1] + Math.random() * (zone[3] - zone[1]) };
  const n = Math.hypot(e.but.x - e.x, e.but.y - e.y) || 1;
  e.dep = { x: (e.but.x - e.x) / n * vitesse, y: (e.but.y - e.y) / n * vitesse };
  const q = cibleProche(e); if (q) e.face = q.x >= e.x ? 1 : -1;
}

// ---- LA CINÉMATIQUE D'OUVERTURE : le SOS des lutins ----------------------------------------
async function ouverture($) {
  prechargerHD(ORDRE);
  const j = entrerSalle(SALLES.vaisseau_cine5);
  cine(true);
  const lu = ajouterPnj({ hd: hdDe(LUM.femme), x: j.x - 150, y: j.y, face: 1, nom: 'LUMINAE', couleurNom: '#f2698c' });
  ajouterPnj({ ck: 'leon', x: j.x + 150, y: j.y, face: -1, nom: 'LÉON', couleurNom: '#9fe8ff' });
  cadre(j.x, j.y - 60, .95, 9); await $(attendre(60));
  await $(fondu(false));
  cadre(j.x, j.y - 20, 1.25, .3);
  await $(parler([N('Le vaisseau file vers le nord. Les hublots se couvrent de givre. Puis la radio grésille.')]));
  // la radio : l'image grésille en bleu glacé
  const radio = clignote('#9fe8ff', '#0a1020', 110, .1);
  await $(parler([D('lutine', '(à la radio) …ici le Pôle… ici le Pôle… on a besoin d\'aide… il est revenu…')]));
  radio();
  choc(12, '#ffd83a', .6); onomato('DING…', j.x, j.y - 150, '#ffd83a', 32); ralenti(.35, 1000);
  await $(parler([D('lutine', '…il SONNE…')]));
  await $(parler([
    D('lutine', 'Et aussi on est en grève, mais ça c\'est pas lié. Enfin, un peu. Venez vite.'),
    D('leon', 'C\'est le signal de la cloche qu\'on a vue clignoter sur la carte. Jingle Bells.'),
  ]));
  cadrePerso(lu, 1.9, 1.5);
  await $(parler([D('luminae', 'Le chevalier de Noël ? On dit qu\'il n\'a jamais perdu un combat. Pas un seul. En mille ans.')]));
  cadrePerso(j, 2.1, 2.5);
  await $(parler([L('heros', 'Il y a un début à tout.')]));
  cadre((j.x + lu.x) / 2, j.y - 20, 1.6, 1.5);
  await $(parler([D('luminae', '(elle lui pince la joue) Toi, quand tu fais le malin, tu es mignon. Et un peu bête. Mets un bonnet.')]));
  cadre(j.x, j.y - 40, .95, .6); await $(attendre(500));
  void lu;
  M.flash = .8; M.flashCouleur = '#eef4fb'; son('sixpaths');
  await $(impact('CAP AU PÔLE !', '#9fe8ff'));
  await $(fondu(true));
  cadre(null);
}

// ---- SALLE 1 : LE VILLAGE — la défaite --------------------------------------------------------
async function village($) {
  const S = SALLES.village;
  const j = entrerSalle(S); objectif('');
  const gege = ajouterPnj({ ...dessin('lutin'), x: 300, y: 330, face: -1, nom: 'GÉGÉ', couleurNom: '#5af08a', taille: .8 });
  cine(true);
  await $(fondu(false));
  titreSalle(S.titre, S.sous);
  cadre(300, 320, 1.6, .7);
  const seul = M.joueurs.length <= 1;
  await $(parler([
    N('Le village du Pôle. Pas un bruit. Les volets sont fermés. Le grand sapin clignote tout seul, comme pour rien.'),
    D('lutin', seul ? '(il sort de derrière un tonneau) C\'est vous, les secours ? Vous êtes… un ? UN SEUL ?'
      : '(il sort de derrière un tonneau) C\'est vous, les secours ? Vous êtes… ' + M.joueurs.length + ' ? Contre JINGLE ?'),
    L('heros', seul ? 'Je suis venu avec le vaisseau.' : 'On a aussi un vaisseau.'),
    D('lutin', (seul ? 'Ah. Un seul. Bon.' : 'Ah. Bon.') + ' Écoute, petit : Jingle a perdu la tête. Il garde la salle des cloches, et les jouets sont devenus ses soldats. Les bonshommes de neige aussi. Même Bernard.'),
    D('lutin', 'Bernard, c\'était un bonhomme de neige SYMPA.'),
  ]));
  gege.cache = true;
  cadre(null);
  cine(false);
  objectif('Les bonshommes de neige attaquent !');
  await $(groupe($, { b: 4, s: 3 }, bords));
  await $(quand(() => debout() <= 2));
  await $(groupe($, { b: 2, s: 2, B: 1 }, bords));
  await $(tousVaincus());
  // JINGLE ARRIVE
  cine(true); calmer();
  const jg = ajouterEnnemi({ type: 'boss', boss: true, x: 700, y: 330, ck: 'jingle', hd: null, face: -1, vie: 99999, entree: false, rayon: 36, nom: 'JINGLE BELLS', invuln: true, taille: 1.3 });
  jg.ia = () => { };
  M.flash = 1; M.flashCouleur = '#ffd83a'; M.secousse = 14; son('goal');
  cadrePerso(jg, 1.9, 1);
  ralenti(.3, 1200);
  await $(impact('DING.', '#ffd83a'));
  await $(parler([
    N('La neige s\'arrête de tomber. En l\'air. Chaque flocon, figé. Puis un homme en armure d\'or descend du sapin, une main dans le dos.'),
    D('jingle', 'Un étranger. Au Pôle. Pendant que je monte la garde.'),
    D('jingle', 'Je ne me battrai qu\'avec une main. Ce n\'est pas de l\'orgueil. C\'est de la pitié.', { fx: 'zoom' }),
    N('Sur sa poitrine, sous l\'armure : une chaîne violette qui serre, serre, et un petit jeton de casino accroché au bout.', { fx: 'revel' }),
  ]));
  cadre(null); cine(false);
  objectif('Tiens bon… si tu peux');
  M.boss = jg;
  barreBoss('JINGLE BELLS', 1);
  jg.tirT = 1;
  jg.ia = (e, dt) => {
    if (!M.controle) return;
    errer(e, 70, [500, 290, 820, 470]);
    e.tirT -= dt;
    if (e.tirT <= 0) { e.tirT = 1.6; if (Math.random() < .5) ding(e, 230, 12); else eventail(e, 5, .22, 330, { degats: 9, r: 10, couleur: '#ffd83a', forme: 'note' }); }
  };
  // il ne prend même pas un coup : on tient quelques secondes
  const t0 = M.temps;
  await $(quand(() => M.temps - t0 > 9 || M.joueurs.every(q => q.mort || q.vie < q.vieMax * .35)));
  cine(true); calmer();
  jg.ia = () => { };
  cadrePerso(jg, 1.8, 1.4);
  await $(parler([D('jingle', 'Assez.')]));
  ralenti(.15, 1500);
  M.flash = 1; M.flashCouleur = '#ffffff'; M.secousse = 30; son('sixpaths');
  for (const q of M.joueurs) { onde(q.x, q.y, '#ffd83a', 120, .5); eclat(q.x, q.y - 30, '#ffd83a', 30, 400); q.vie = Math.max(1, Math.round(q.vieMax * .05)); }
  await $(impact('UNE SEULE MAIN', '#ffd83a'));
  await $(parler([
    N('Un seul coup. Le héros traverse la place, le stand de vin chaud, et la moitié d\'un bonhomme de neige. Le monde devient blanc.'),
    D('jingle', '(il s\'éloigne, sans se retourner) Rentrez chez vous. La maison gagne toujours.'),
  ]));
  jg.vie = 0; jg.mort = true; jg.cache = true; jg.invisible = true;
  barreBoss(null); M.boss = null;
  await $(fondu(true));
  // au réveil
  // tout le monde se réveille, même ceux qui étaient K.O. pendant la défaite
  for (const q of M.joueurs) { q.vie = q.vieMax; q.mort = false; q.koT = 0; q.reanimT = 0; }
  const mamie = ajouterPnj({ ck: 'mamie', x: j.x + 90, y: j.y, face: -1, nom: 'MAMIE TRAYETTE', couleurNom: '#9aaa4a' });
  const gg2 = ajouterPnj({ ...dessin('lutin'), x: j.x + 160, y: j.y + 20, face: -1, nom: 'GÉGÉ', couleurNom: '#5af08a', taille: .8 });
  cadre(j.x + 60, j.y - 20, 1.6, .6);
  await $(fondu(false));
  await $(parler([
    N('Une odeur de soupe. Un poêle qui ronfle. Et une mamie en treillis, une mitraillette sur les genoux, qui tricote.'),
    D('mamie', 'Il est réveillé, le petiot. Tiens, bois. C\'est de la soupe. Et un peu de poudre à canon, pour le goût.'),
    D('mamie', 'Mamie Trayette, livraisons express. Je livre les cadeaux que les lutins ne livrent plus. Ils sont en grève, tu comprends.'),
    D('lutin', 'Jingle n\'était pas comme ça, avant. Depuis qu\'il est revenu de LÀ-BAS, il a cette chaîne. Il dit qu\'il doit « rembourser ».'),
    L('heros', 'Rembourser quoi ? À qui ?'),
    D('lutin', 'Il parle d\'un casino. Tout en haut, dans le ciel. C\'est tout ce qu\'on sait.'),
    D('mamie', 'Pour atteindre la salle des cloches, il faut prendre le traîneau-express. Et le traîneau part de l\'usine. Et l\'usine…'),
    D('lutin', 'L\'usine est bloquée. Par nous. Désolé. On a des revendications.'),
  ]));
  void mamie; void gg2;
  cadre(null); cine(false);
  ouvrirSortie();
  objectif('Va à l\'usine ►');
  await $(sortir());
  await $(fondu(true));
}

// ---- SALLE 2 : L'USINE — la grève et le Père Noël -------------------------------------------------
async function usine($) {
  const S = SALLES.usine;
  const j = entrerSalle(S); objectif('');
  propCaisse(860, 520);
  // les pancartes du piquet : rangées avec les persos (on passe derrière)
  for (const [px, py, txt] of DU.PANCARTES) {
    const l = txt.length * 12 + 8;          // une lettre pixel = 6 × 2 px
    ajouterProp({ x: px, y: py + 40 - 48, brut: true, dessiner(g, p, tps) {
      const bal = Math.round(Math.sin(tps * 2 + px) * 1);
      g.fillStyle = '#5a3a22'; g.fillRect(px, py + bal, 3, 40 - bal);
      g.fillStyle = '#111318'; g.fillRect(px - l / 2, py - 23 + bal, l + 2, 24);
      g.fillStyle = '#c8bea0'; g.fillRect(px - l / 2 + 1, py - 22 + bal, l, 22);
      textePixel(g, txt, px + 1, py - 11 + bal, '#a8282a', 7, { ombre: null });
    } });
  }
  logoUmbra(700, 120, .7, .5);   // sur une caisse de pièces détachées
  const lutins = [];
  for (let i = 0; i < 5; i++) lutins.push(ajouterPnj({ ...dessin('lutin'), x: 600 + (i % 3) * 50, y: 330 + Math.floor(i / 3) * 70 + (i % 2) * 10, face: -1, nom: i === 0 ? 'GÉGÉ' : '', couleurNom: '#5af08a', taille: .8 }));
  cine(true);
  await $(fondu(false));
  titreSalle(S.titre, S.sous);
  cadre(640, 340, 1.5, .7);
  await $(parler([
    N('L\'usine à cadeaux. Les tapis roulants tournent à vide. Un brasero. Des pancartes. Et un mur de lutins aux bras croisés.'),
    D('lutin', 'Halte ! Piquet de grève ! Personne ne passe. Même pas les héros. SURTOUT pas les héros, ils sont toujours pressés.'),
    D('lutine', 'Trois cent soixante-quatre jours de travail par an. Et le jour de repos, c\'est Noël. Le jour où on livre.'),
  ]));
  // la négociation
  const r1 = await $(choix('Que dis-tu aux grévistes ?', ['« Je comprends. Qu\'est-ce que vous demandez ? »', '« Poussez-vous, j\'ai un chevalier à battre. »', '« Je vous paie un café. »'], G_('lutin')));
  let bagarre = false;
  if (r1 === 0) {
    await $(parler([
      D('lutin', 'Enfin quelqu\'un qui écoute ! Un jour de repos. Un vrai. Et que le patron arrête de nous siffler dessus.'),
      L('heros', 'Le patron ?'),
      D('lutine', 'Le Père Noël. Depuis qu\'il a revendu les jouets à un casino, il dit qu\'il faut « optimiser la joie ».'),
    ]));
  } else if (r1 === 1) {
    bagarre = true;
    await $(parler([D('lutin', 'Pousse-toi TOI-MÊME. Camarades ! Défendons le piquet !')]));
  } else {
    await $(parler([
      D('lutin', '…Un café. Tu crois qu\'on se vend pour un café ?'),
      D('lutine', 'Il est sucré, le café ?'),
      D('lutin', 'MARTINE ! Bon. Assieds-toi. On t\'explique. Le patron, le Père Noël, il a revendu les jouets à un casino.'),
    ]));
  }
  if (bagarre) {
    for (const p of lutins) p.cache = true;
    cadre(null); cine(false);
    objectif('Les lutins défendent le piquet ! (pas d\'inquiétude, ils se relèvent)');
    await $(groupe($, { l: 5, L: 3 }, bords));
    await $(tousVaincus());
    cine(true);
    for (const p of lutins) p.cache = false;
    await $(parler([
      D('lutin', '(assis par terre) Bon. D\'accord. Tu frappes fort. On t\'écoute. Le Père Noël a revendu les jouets à un casino, et il nous fait travailler jour et nuit.'),
    ]));
  }
  // LE PÈRE NOËL
  const pn = ajouterEnnemi({ type: 'boss', boss: true, x: 900, y: 330, ...dessin('pere_noel'), face: -1, vie: vieBoss(520), entree: false, rayon: 36, nom: 'LE PÈRE NOËL', invuln: true, taille: 1.3 });
  pn.ia = () => { };
  son('special');
  cadrePerso(pn, 1.7, 1);
  await $(marcher(pn, 760, 330, 120));
  await $(parler([
    N('Un coup de sifflet. Un vrai, de contremaître. Les lutins sursautent tous en même temps.'),
    D('noel', 'HO. HO. HO. Qu\'est-ce que c\'est que cette réunion ? On est en retard de quatre millions de cadeaux.'),
    D('noel', 'Tu débauches mon personnel ? Mes jouets sont VENDUS. Le Croupier paie bien, et Jingle rembourse sa dette en gardant les cloches. Tout le monde y gagne.'),
    D('lutin', 'Sauf nous !'),
    D('noel', 'Vous ? Vous êtes du COÛT. Soldats ! Casse-noisettes ! Montrez à ce monsieur la sortie.'),
  ]));
  for (const p of lutins) p.cache = true;
  cadre(null); cine(false);
  M.boss = pn; pn.invuln = false;
  const barre = () => barreBoss('LE PÈRE NOËL', Math.max(0, pn.vie / pn.vieMax));
  objectif('Bats le Père Noël');
  pn.tirT = 1.2;
  pn.ia = (e, dt) => {
    if (!M.controle || e.stun > 0) return;
    errer(e, 80);
    e.tirT -= dt;
    if (e.tirT <= 0) {
      e.tirT = 1.5;
      const r = Math.random();
      if (r < .45) eventail(e, 3 + (e.vie < e.vieMax * .5 ? 2 : 0), .3, 300, { degats: 10, r: 11, couleur: '#d42a2e', forme: 'cadeau' });
      else if (r < .75) { for (const q of M.joueurs) if (!q.mort) danger($, q.x, q.y + 40, 60, 1, 12, '#d42a2e', 'HO HO !'); }
      else { texteFlottant(e.x, e.y - 100, 'COUP DE SIFFLET !', '#f4f4f6', 16); son('special'); if (debout() < 5) { soldatVif(cote('d')()[0], cote('d')()[1]); soldat(cote('g')()[0], cote('g')()[1]); } }
    }
  };
  // les renforts lancés pendant le combat s'arrêtent quand il est battu
  let pnFini = false;
  const renforts = () => !pnFini;
  groupe($, { s: 2, c: 1 }, bords, 140, renforts).catch(() => { });
  pn.plancher = pn.vieMax * .5;
  await $(quand(() => { barre(); return pn.vie <= pn.vieMax * .5; }));
  toast('Les lutins reprennent courage !', '#5af08a');
  groupe($, { v: 2, c: 1 }, bords, 140, renforts).catch(() => { });
  pn.plancher = pn.vieMax * .05;
  await $(quand(() => { barre(); return pn.vie <= pn.vieMax * .05; }));
  // il est battu : les lutins le virent
  pnFini = true;
  pn.invuln = true; pn.ia = () => { }; pn.dep = { x: 0, y: 0 };
  nettoyer();
  cine(true);
  for (const p of lutins) { p.cache = false; p.face = 1; }
  cadrePerso(pn, 1.7, 1);
  await $(parler([
    D('noel', '(à genoux, la barbe de travers) Vous ne savez pas qui je sers… Le Croupier… et au-dessus de lui… un homme qui recoud les mondes…'),
    D('lutin', 'Camarades ! Motion de licenciement ! Qui vote pour ?'),
    N('Cinq cents petites mains se lèvent. Le Père Noël regarde ses lutins. Pour la première fois, il a peur d\'eux.'),
    D('lutine', 'Adopté. Dehors.'),
    D('noel', 'Vous le regretterez ! On se reverra ! Quand le ciel tombera, je serai du BON côté !'),
  ]));
  await $(marcher(pn, 1000, 330, 260));
  pn.vie = 0; pn.mort = true; pn.cache = true; pn.invisible = true;
  barreBoss(null); M.boss = null;
  await $(parler([
    D('lutin', 'Bon. On reprend le travail. Mais à NOS conditions. Et le traîneau-express est à toi : quai numéro 3.'),
    D('lutine', 'Attention, c\'est Yuki qui le tire. Le chien de Jingle. Il ne laisse monter personne.'),
  ]));
  cadre(null); cine(false);
  ouvrirSortie();
  objectif('Va au quai du traîneau ►');
  await $(sortir());
  await $(fondu(true));
}

// ---- SALLE 3 : LE TRAÎNEAU-EXPRESS — Yuki (et Miguel) ------------------------------------------------
async function traineau($) {
  const S = SALLES.traineau;
  const j = entrerSalle(S); objectif('');
  cine(true);
  await $(fondu(false));
  titreSalle(S.titre, S.sous);
  cadre(480, 300, 1.2, .8);
  await $(parler([
    N('Le traîneau-express arrache le quai, plonge dans le vide, et remonte au-dessus des nuages. Le vent hurle. Les lanternes tanguent.'),
    N('Et tout à l\'avant, tirant le convoi entier : un chien blanc aux yeux qui brillent, enchaîné comme son maître.'),
  ]));
  cadre(null); cine(false);
  objectif('Repousse les jouets qui ont pris le train !');
  const mamieSur = () => {
    (async () => {
      await $(attendre(4000));
      const m = ajouterPnj({ ck: 'mamie', x: -40, y: 300, face: 1, nom: 'MAMIE TRAYETTE', couleurNom: '#9aaa4a' });
      toast('MAMIE TRAYETTE : « LIVRAISON EXPRESS ! »', '#9aaa4a');
      son('special');
      for (let k = 0; k < 40; k++) {
        m.x += 26; m.y = 300 + Math.sin(k * .4) * 20; m.face = 1;
        if (k % 4 === 0) { const c = M.ennemis.find(e => !e.mort && !e.boss && e.entreeT <= 0); if (c) { const ex = c.x - m.x, ey = c.y - 30 - m.y, n = Math.hypot(ex, ey) || 1; M.projectiles.push({ camp: 'nova', x: m.x, y: m.y - 20, vx: ex / n * 760, vy: ey / n * 760, r: 7, degats: 16, vie: 1, rot: 0, touches: new Set(), owner: M.joueur, forme: 'balle', couleur: '#ffd83a' }); son('throw'); } }
        await $(attendre(60));
      }
      m.cache = true;
    })().catch(() => { });
  };
  mamieSur();
  await $(groupe($, { s: 3, v: 2, b: 2 }, bords));
  await $(quand(() => debout() <= 2));
  await $(groupe($, { c: 1, v: 3, b: 2 }, bords));
  await $(tousVaincus());
  // YUKI
  cine(true); calmer();
  const yk = ajouterEnnemi({ type: 'boss', boss: true, x: 980, y: 340, ck: 'yuki', hd: null, face: -1, vie: vieBoss(700), entree: false, rayon: 34, nom: 'YUKI', invuln: true, taille: 1.35 });
  yk.ia = () => { };
  cadrePerso(yk, 1.7, 1);
  await $(marcher(yk, 760, 340, 300));
  M.flash = .6; M.flashCouleur = '#c8d4ff'; son('sixpaths');
  await $(impact('YUKI !', '#c8d4ff'));
  await $(parler([
    N('Le chien a lâché les harnais. Le train continue tout seul, sur son élan. Yuki grogne. Ses yeux ne sont pas ceux d\'un chien.'),
  ]));
  cadre(null); cine(false);
  M.boss = yk; yk.invuln = false;
  const barre = () => barreBoss('YUKI', Math.max(0, yk.vie / yk.vieMax));
  objectif('Calme Yuki');
  yk.tirT = 1; yk.charge = null;
  yk.ia = (e, dt) => {
    if (!M.controle || e.stun > 0) return;
    const q = cibleProche(e); if (!q) return;
    if (e.ruee) {
      e.ruee.t += dt;
      if (e.ruee.t < .5) { e.dep = { x: 0, y: 0 }; e.charging = true; e.charge = e.ruee.t / .5; return; }
      e.charging = false; e.forceFr = 'dash';
      e.dep = { x: e.ruee.dx * 620, y: e.ruee.dy * 620 };
      for (const p of M.joueurs) if (!e.ruee.touche && !p.mort && Math.hypot(p.x - e.x, p.y - e.y) < 60) { e.ruee.touche = true; blesserJoueur(15, e, p); }
      if (e.ruee.t > 1.1) { e.ruee = null; e.forceFr = null; }
      return;
    }
    errer(e, 130);
    e.tirT -= dt;
    if (e.tirT <= 0) {
      e.tirT = e.vie < e.vieMax * .5 ? 1.1 : 1.6;
      const r = Math.random();
      if (r < .45) { const dx = q.x - e.x, dy = q.y - e.y, n = Math.hypot(dx, dy) || 1; e.ruee = { t: 0, dx: dx / n, dy: dy / n, touche: false }; son('dash'); }
      else if (r < .75) couronne(e, e.vie < e.vieMax * .5 ? 12 : 8, 260, { degats: 9, r: 10, couleur: '#c8d4ff', forme: 'boule' }, M.temps);
      else { texteFlottant(e.x, e.y - 90, 'AOUUUUH !', '#c8d4ff', 18); for (const p of M.joueurs) if (!p.mort) danger($, p.x + (Math.random() - .5) * 80, p.y + 40, 54, 1, 11, '#9fe8ff', 'BLIZZARD !'); }
    }
  };
  yk.plancher = yk.vieMax * .05;
  await $(quand(() => { barre(); return yk.vie <= yk.vieMax * .05; }));
  yk.invuln = true; yk.ia = () => { }; yk.dep = { x: 0, y: 0 }; yk.ruee = null;
  nettoyer();
  cine(true);
  cadrePerso(yk, 1.9, .8);
  await $(parler([
    N('Yuki s\'effondre sur le pont. Il tremble. Et quand il ouvre la gueule, ce n\'est pas un aboiement qui sort.'),
    D('miguel', '…Merci. Ça fait si longtemps que je n\'avais pas pensé avec ma tête à moi.'),
    L('heros', 'Tu… parles ?'),
    D('miguel', 'Je m\'appelle Miguel. J\'étais un homme. Lui, c\'était mon chien, Yuki. Un homme aux cheveux d\'argent nous a recousus ensemble, pour « voir ce que ça donnait ».'),
    D('miguel', 'Puis il nous a vendus à Jingle, comme compagnon. Et un soir, c\'est lui qui a assis Jingle à la table du Croupier.'),
    D('miguel', 'Jingle ne sait rien de tout ça. Il croit que je suis juste un bon chien.'),
    D('miguel', 'Ne lui dites pas. Il a déjà assez de chaînes. Brisez la sienne. Les ancres sont dans la salle des cloches.'),
    D('miguel', 'Prends ça. La clochette de mon collier. C\'est Jingle qui l\'a forgée… elle sonne bien plus fort qu\'elle n\'en a l\'air.'),
  ]));
  await $(debloquerPouvoir('cloche'));
  await $(parler([
    N('Yuki pousse un petit gémissement, redevient chien, et se remet aux harnais. Le train vire vers la montagne de glace.'),
  ]));
  yk.vie = 0; yk.mort = true; yk.cache = true; yk.invisible = true;
  barreBoss(null); M.boss = null;
  cadre(null); cine(false);
  ouvrirSortie();
  objectif('Passe au wagon de tête ►');
  await $(sortir());
  await $(fondu(true));
}

// ---- SALLE 4 : LA SALLE DES CLOCHES — JINGLE BELLS ----------------------------------------------------
async function cloches($) {
  const S = SALLES.cloches;
  const j = entrerSalle(S); objectif('');
  const jg = ajouterEnnemi({ type: 'boss', boss: true, x: 480, y: 330, ck: 'jingle', hd: null, face: 1, vie: vieBoss(1500), entree: false, rayon: 38, nom: 'JINGLE BELLS', invuln: true, taille: 1.4, lourd: true });
  jg.ia = () => { };
  const ANCRES = [[200, 470], [760, 470], [480, 560]];
  const props = ANCRES.map(([x, y]) => propDessine('ancreChaine', [x, y], { x, y: 0, sol: true }));
  cine(true);
  await $(fondu(false));
  titreSalle(S.titre, S.sous);
  cadrePerso(jg, 1.8, .7);
  await $(parler([
    N('La salle des cloches. Une cathédrale de glace sous le Pôle, des cloches d\'or qui se balancent sans un bruit. Au milieu, Jingle, enchaîné au sol par trois ancres violettes.'),
    D('jingle', 'Tu es revenu. Tu as battu le Père Noël. Tu as pris le train de Yuki. Tu es têtu.'),
    D('jingle', 'Moi aussi, j\'étais têtu. Un soir, j\'ai joué. J\'ai perdu. Le Croupier a dit : « Tu garderas mes cloches jusqu\'à ce que ta dette soit payée. » Elle ne l\'est jamais.'),
    L('heros', 'Alors on casse la chaîne.'),
    D('jingle', 'Personne ne casse la chaîne. La maison gagne TOUJOURS.'),
    D('jingle', '(il sort la deuxième main de son dos) Cette fois, je me bats avec les deux.', { fx: 'choc' }),
  ]));
  M.flash = 1; M.flashCouleur = '#ffd83a'; M.secousse = 20; son('sixpaths');
  await $(impact('JINGLE BELLS, DEUX MAINS', '#ffd83a'));
  cadre(null); cine(false);
  M.boss = jg;
  // les ancres : des cibles immobiles (invisibles : le dessin est l'accessoire)
  const ancres = ANCRES.map(([x, y], i) => {
    const a = ajouterEnnemi({ type: 'boss', x, y: y - 48, hd: null, ck: null, face: -1, vie: vieBoss(260), entree: false, rayon: 30, nom: 'ANCRE ' + (i + 1), ancre: true });
    a.ia = (e) => { e.dep = { x: 0, y: 0 }; };
    a.prop = props[i];
    return a;
  });
  const restantes = () => ancres.filter(a => !a.mort).length;
  const barre = () => barreBoss('JINGLE BELLS · CHAÎNE ' + restantes() + '/3', restantes() / 3);
  objectif('Brise les 3 ancres de la chaîne !');
  jg.tirT = 1.4;
  jg.ia = (e, dt) => {
    if (!M.controle) return;
    const rage = 3 - restantes();
    errer(e, 80 + rage * 25, [220, 290, 740, 440]);
    e.tirT -= dt;
    if (e.tirT <= 0) {
      e.tirT = 1.7 - rage * .25;
      const r = Math.random();
      if (r < .3) ding(e, 220 + rage * 40, 13);
      else if (r < .6) eventail(e, 5 + rage * 2, .2, 320, { degats: 10, r: 10, couleur: '#ffd83a', forme: 'note' });
      else if (r < .85) { for (const q of M.joueurs) if (!q.mort) danger($, q.x, q.y + 40, 64 + rage * 10, 1.1, 14, '#ffd83a', 'DONG !'); }
      else couronne(e, 10 + rage * 4, 230, { degats: 9, r: 9, couleur: '#ffd83a', forme: 'note' }, M.temps);
    }
  };
  // chaque ancre brisée : Jingle souffre, la chaîne cède un peu, des jouets accourent
  let vu = 3;
  // les jouets appelés en renfort s'arrêtent d'arriver dès que la chaîne est brisée
  const renforts = () => vu > 0;
  const surAncre = async () => {
    for (;;) {
      await $(quand(() => { barre(); return restantes() < vu; }));
      vu = restantes();
      for (const a of ancres) if (a.mort && a.prop) { retirer(a.prop); onde(a.x, a.y + 48, '#a050ff', 120, .5); eclat(a.x, a.y, '#a050ff', 30, 360); a.prop = null; }
      M.flash = .6; M.flashCouleur = '#a050ff'; M.secousse = 16; son('bigbounce');
      texteFlottant(jg.x, jg.y - 120, vu ? 'LA CHAÎNE CÈDE !' : 'LA CHAÎNE SE BRISE !', '#c8a8ff', 20);
      if (vu === 2) { toast('Jingle : « Arrête… ARRÊTE ! »', '#ffd83a'); groupe($, { s: 2, v: 2 }, bords, 140, renforts).catch(() => { }); }
      if (vu === 1) { toast('Jingle : « Je… je sens mon cœur… »', '#ffd83a'); groupe($, { c: 1, b: 2 }, bords, 140, renforts).catch(() => { }); }
      if (vu === 0) return;
    }
  };
  await $(surAncre());
  // LA CHAÎNE EST BRISÉE
  jg.ia = () => { }; jg.dep = { x: 0, y: 0 };
  nettoyer();
  barreBoss(null); M.boss = null;
  cine(true);
  cadrePerso(jg, 1.9, .8);
  ralenti(.3, 1500);
  M.flash = 1; M.flashCouleur = '#ffffff'; son('sixpaths');
  await $(impact('LA CHAÎNE SE BRISE', '#c8a8ff'));
  await $(parler([
    N('Jingle tombe à genoux. L\'or de son armure se ternit, puis se rallume, doux comme une bougie. Pour la première fois depuis la chaîne, toutes les cloches sonnent. Ensemble. Juste.'),
    D('jingle', '…J\'entends à nouveau la musique. Depuis cette chaîne, je ne l\'entendais plus.'),
    D('jingle', 'Merci, étranger. Personne ne m\'avait battu. Retiens bien ce nom : le CROUPIER. Son casino flotte au-dessus des nuages, là où l\'argent n\'a pas de fond.'),
    D('jingle', 'Il ne travaille pas seul. Il y a quelqu\'un au-dessus de lui. Je ne l\'ai jamais vu. Juste une ombre, derrière la vitre de la loge.', { fx: 'revel' }),
    D('jingle', 'Et dis à Marco que sa dette… (il sourit) …est annulée. Le tiramisu était bon.'),
  ]));
  // la grande chaîne du Croupier le tire au loin
  son('special'); M.secousse = 24;
  M.flash = 1; M.flashCouleur = '#a050ff';
  await $(impact('CLAC !', '#a050ff'));
  await $(parler([
    N('Un autre maillon, énorme, tombe du plafond et se referme sur la cheville de Jingle. Une chaîne qui monte, monte, à travers la glace, vers le ciel.', { fx: 'choc' }),
    D('jingle', '(tiré vers le haut) Ah. Bien sûr. La maison… gagne… toujours… YUKI ! Va avec eux ! Veille sur eux !'),
    L('heros', 'JINGLE ! On viendra te chercher ! Au casino !'),
    D('jingle', '(de très loin) …Alors prends des jetons. Beaucoup.'),
  ]));
  for (let k = 0; k < 30; k++) { jg.y -= 18; jg.z = (jg.z || 0) + 6; await $(attendre(30)); }
  jg.vie = 0; jg.mort = true; jg.cache = true; jg.invisible = true;
  for (const a of ancres) { a.vie = 0; a.mort = true; }
  await $(attendre(500));
}

// ---- LA FIN : la cloche du Pôle sonne pour eux ---------------------------------------------------
async function fin($, entrerVaisseau) {
  cine(true);
  for (const p of M.projectiles) p.mort = true;
  const yk = ajouterPnj({ ck: 'yuki', x: 420, y: 420, face: 1, nom: 'YUKI', couleurNom: '#c8d4ff' });
  const gg = ajouterPnj({ ...dessin('lutin'), x: 560, y: 430, face: -1, nom: 'GÉGÉ', couleurNom: '#5af08a', taille: .8 });
  cadre(490, 400, 1.6, .6);
  await $(parler([
    N('Le silence revient. Yuki pose sa tête sur les genoux du héros. Les lutins descendent, un par un, avec des lampes.'),
    D('lutin', 'Il est parti au casino, hein. Bon. On garde le Pôle pour lui. Le chien, lui, vous suit : têtu comme son maître. Il mange quoi, un chien maudit ?'),
    D('miguel', '(tout bas, pour le héros seul) Des croquettes. Et parfois du jambon. Merci.'),
    N('Au fond de la salle, la plus grande cloche, celle que plus personne n\'osait sonner, donne un seul coup. Pour eux.', { fx: 'coeur' }),
  ]));
  void yk; void gg;
  await $(fondu(true));
  await $(entrerVaisseau(true));
}

export const SCRIPTS = { ouverture, village, usine, traineau, cloches, fin };
// Les vêtements gagnés salle par salle
export const DEBLOCAGES = {
  village: [['chapeau', 'bonnet_pointu']], usine: [['veste', 'salopette']], traineau: [['haut', 'pull']],
};
void onomato;
