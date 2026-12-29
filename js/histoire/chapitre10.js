// ---------------------------------------------------------------------------
// CHAPITRE 10 — « UN SEUL MONDE ». Le dernier de l'arc.
//
//  0. LE CRASH : la station de l'Hydre et notre vaisseau tombent sur la cité
//     d'Umbra. L'équipage répare, nous partons à pied.
//  1. LA PARADE : le discours de Kael, puis son CHAR géant.
//  2. L'USINE À FUSIONS : en blouse, sous l'œil des gardes et des caméras.
//  3. LA CHAÎNE : trois machines à saboter, puis le dossier de Neegy.
//  4. LA FORGE : FLOWSER.
//  5. LE PATCHWORK : la grande bataille (bataille10.js).
//  6. LE VIDE : un point de frisbee contre KAEL, puis Kael.
//  7. LES ÉTOILES : le Zord contre le kaiju (geants10.js).
// Fin : la fête à bord, les crédits (histoire.js, credits10.js).
// ---------------------------------------------------------------------------
import { M, FX, PP, ovaleP, ton, ajouterPnj, ajouterEnnemi, ajouterProp, tousVaincus, sortir, ouvrirSortie, quand, tirEnnemi, eclat, onde, texteFlottant, blesserJoueur, cibleProche, son, vivants, bandeAttaque, genreBande, sonAttaque, dessinerCorpsHD, IA } from './moteur.js';
import { L, parler, cine, attendre, entrerSalle, C } from './contexte.js';
import { hdDe, faceDe, APPARENCES } from './personnages.js';
import { objectif, titreSalle, fondu, toast, barreBoss } from './ui.js';
import { donner, DESSINS_PROPS, propDessine } from './chapitre1.js';
import { appelerLuminae, lacher, figer, danger, eventail } from './chapitre8.js';
import { portraitHD, hdDe as hdPerso, prechargerPerso, echelleEcran } from '../render/hd/persos-hd.js';
import { prechargerHD, decorHDPret } from './decors-hd/index.js';
import { cadre, cadrePerso, impact, ralenti, defaiteBoss, phaseBoss } from './cinema.js';
import { chargerGeant, dessinerGeant } from '../render/hd/geants/geant.js';
import { persoHeros } from './heros-hd.js';
import { apparenceComplete } from './machines.js';
import * as BAT from './bataille10.js';
import * as GEA from './geants10.js';
import * as D1 from './decors-hd/umbra_parade.js';
import * as D2 from './decors-hd/umbra_usine.js';
import * as D3 from './decors-hd/umbra_chaine.js';
import * as D4 from './decors-hd/umbra_forge.js';
import * as D6 from './decors-hd/umbra_vide.js';

const TAU = Math.PI * 2, Y = y => y - 48, B = [50, 262, 910, 540];
// (4 décimales pour ce qui s'accumule image par image : à 2, un gain de 0,002 par image disparaît)
const r4 = v => Math.round(v * 1e4) / 1e4;
const r2 = v => Math.round(v * 100) / 100, borne = (v, a, b) => Math.max(a, Math.min(b, v)), pris = l => l[Math.floor(Math.random() * l.length)];
const pied = j => j.y + 48, retirer = p => { const i = M.props.indexOf(p); if (i >= 0) M.props.splice(i, 1); };
const VI = '#b45cff', RO = '#ff2a3a';

// ==========================================================================================
// LES SALLES
// ==========================================================================================
const sous = (n, t) => 'LA CITÉ D\'UMBRA · SALLE ' + n + (t ? ' · ' + t : '');
const SORTIE = [870, 300, 960, 588];
export const SALLES = {
  crash10: { id: 'crash10', decor: 'umbra_crash', bornes: B, depart: [330, 420] },
  parade10: { id: 'parade10', decor: 'umbra_parade', bornes: B, depart: [150, 440], sortie: SORTIE, texteSortie: 'L\'USINE ►', titre: 'LA PARADE D\'UMBRA', sous: sous(1) },
  usine10: { id: 'usine10', decor: 'umbra_usine', largeur: 1920, bornes: [50, 262, 1870, 540], depart: [110, 440], sortie: [1830, 300, 1920, 588], texteSortie: 'LA CHAÎNE ►', titre: 'L\'USINE À FUSIONS', sous: sous(2, 'EN BLOUSE') },
  chaine10: { id: 'chaine10', decor: 'umbra_chaine', largeur: 1920, bornes: [50, 262, 1870, 540], depart: [110, 440], sortie: [1830, 300, 1920, 588], texteSortie: 'LA FORGE ►', titre: 'LA CHAÎNE', sous: sous(3, 'SABOTAGE') },
  forge10: { id: 'forge10', decor: 'umbra_forge', bornes: B, depart: [150, 440], sortie: SORTIE, texteSortie: 'DEHORS ►', titre: 'LA FORGE', sous: sous(4, 'FLOWSER') },
  patchwork: { id: 'patchwork', decor: 'patchwork', largeur: BAT.LARGEUR, bornes: [50, 262, BAT.LARGEUR - 50, 536], depart: [220, 440], sortie: [BAT.LARGEUR - 130, 300, BAT.LARGEUR, 588], texteSortie: 'LE PALAIS ►', titre: 'LE PATCHWORK', sous: 'NEUF MONDES RECOUSUS · LA GRANDE BATAILLE', camLocale: true, peint: BAT.PEINT },
  vide10: { id: 'vide10', decor: 'umbra_vide', bornes: B, depart: [230, 430], titre: 'LE VIDE ENTRE LES MONDES', sous: 'KAEL UMBRA' },
  etoiles10: { id: 'etoiles10', decor: 'umbra_etoiles', bornes: B, depart: [250, 440], titre: 'LES ÉTOILES', sous: 'LE ZORD CONTRE LE KAIJU', sansPersos: X => !!X.g, gestes: GEA.gestes, peint: GEA.PEINT },
};
export const ORDRE = ['parade10', 'usine10', 'chaine10', 'forge10', 'patchwork', 'vide10', 'etoiles10'];
export const BOSS_FINAL = 'etoiles10';
for (const [id, m] of Object.entries({ parade10: D1, usine10: D2, chaine10: D3, forge10: D4, vide10: D6 })) if (m.OBSTACLES && m.OBSTACLES.length) SALLES[id].murs = m.OBSTACLES;
const ETAT = m => m.ETAT || {};

// ==========================================================================================
// LES GENS
// ==========================================================================================
const dessin = (ck, app) => { try { if (hdPerso(ck)) return { ck, hd: null }; } catch (e) { } return { ck: null, hd: hdDe(app || APPARENCES.robot || APPARENCES.kirkito) }; };
const visage = ck => { try { return portraitHD(ck) || null; } catch (e) { return null; } };
const GENS = {
  luminae: ['LUMINAE', 'luminae', '#f2d46a'], leon: ['LÉON', 'leon', '#3f8fe0'], kael: ['KAEL UMBRA', 'kael', VI], kaelT: ['KAEL UMBRA', 'kael_torse', RO], flowser: ['FLOWSER', 'flowser_boss', '#b45cff'], giga: ['GIGA-FLOWSER', 'giga_flowser', '#8a3ad0'],
  jingle: ['JINGLE BELLS', 'jingle', '#ffd83a'], fricadelle: ['LA FRICADELLE', 'fricadelle', '#ff7fd0'], marco: ['MARCO', 'marco', '#35e0ff'], alberto: ['ALBERTO', 'alberto', '#ffb347'], massine: ['MASSINE', 'massine', '#b76cff'], ganon: ['DARK GANONDARA NOIRE', 'dark_ganondara', '#8a3ad0'],
};
// un visage chargé à part (Kael, Giga-Flowser) n'est gardé que quand il est prêt
const FACES = new Map();
const D = (k, texte, plus) => { const [qui, ck, couleur] = GENS[k]; if (!FACES.get(k)) FACES.set(k, visage(ck)); return L({ qui, face: FACES.get(k), couleur, droite: true }, texte, plus); };
const N = (texte, plus) => L(null, texte, plus);
const H = (texte, plus) => L('heros', texte, plus);
// attendre un dessin chargé à part (six secondes au plus)
async function pret(ck) { prechargerPerso(ck); for (let i = 0; i < 60; i++) { try { if (hdPerso(ck)) return true; } catch (e) { } await new Promise(r => setTimeout(r, 100)); } return false; }

// ==========================================================================================
// LES OUTILS DE COMBAT (les bandes voyagent jusqu'aux coéquipiers : propDessine)
// ==========================================================================================
DESSINS_PROPS.bande = (g, p, t, x0, y0, x1, y1, c, t0, d, genre, dir) => bandeAttaque(g, [x0, y0, x1, y1], c, t0, d, genre, t, dir ? { dir } : {});
const TOUCHE = (j, x0, y0, x1, y1) => !j.mort && j.x > x0 - 10 && j.x < x1 + 10 && pied(j) > y0 - 8 && pied(j) < y1 + 8;
function bande($, x0, y0, x1, y1, delai, degats, c, texte = '', genre = genreBande(texte), dir = 0) {
  const p = propDessine('bande', [Math.round(x0), Math.round(y0), Math.round(x1), Math.round(y1), c, r2(M.temps), delai, genre, dir], { x: (x0 + x1) / 2, y: y1 - 48, brut: true, sol: true });
  sonAttaque(genre, 0);
  return $(attendre(delai * 1000)).then(() => {
    setTimeout(() => retirer(p), 600);
    M.secousse = Math.max(M.secousse, 11); son('bigbounce'); sonAttaque(genre, 1);
    if (texte) texteFlottant((x0 + x1) / 2, (y0 + y1) / 2 - 70, texte, c, 18);
    for (const j of M.joueurs) if (TOUCHE(j, x0, y0, x1, y1)) blesserJoueur(degats, { x: j.x - (dir || 0) * 20, y: j.y }, j);
  }).catch(() => { });
}
const rayon = ($, y, ep, delai, d, c, texte, genre, dir) => bande($, M.salle.bornes[0] - 40, y - ep, M.salle.bornes[2] + 40, y + ep, delai, d, c, texte, genre, dir);
const calmer = () => { for (const p of M.projectiles) if (p.camp === 'ennemi') p.mort = true; };
const finir = e => { e.vie = 0; e.mort = true; e.cache = true; e.invisible = true; e.mortT = 9; };
const nettoyer = () => { for (const e of M.ennemis) if (!e.mort && !e.boss) finir(e); calmer(); };
const debout = () => M.ennemis.filter(e => !e.mort && !e.boss).length;
const barre = (e, nom, ph) => barreBoss(nom + (ph ? ' · ' + ph : ''), Math.max(0, e.vie / e.vieMax));
const boss = (ck, nom, vie, o = {}) => ajouterEnnemi({ type: 'boss', boss: true, ...dessin(ck), face: -1, vie, entree: false, rayon: 46, nom, lourd: true, ...o });
const vers = (e, q, v, loin = 120) => { const dx = q.x - e.x, dy = q.y - e.y, n = Math.hypot(dx, dy) || 1; e.face = dx >= 0 ? 1 : -1; e.dep = n > loin ? { x: dx / n * v, y: dy / n * v } : { x: 0, y: 0 }; return n; };
// à plusieurs, les boss enchaînent plus vite (seul : le rythme d'origine)
const cadence = () => 1 + .07 * Math.max(0, M.joueurs.length - 1);
const immobile = e => { e.ia = () => { }; e.dep = { x: 0, y: 0 }; e.invuln = true; };
async function troupe($, v, ou, max = 8) {
  for (const [k, n] of Object.entries(v)) for (let i = 0; i < n; i++) { await $(quand(() => debout() < max)); const [x, y] = ou(); BAT.FAB[k](x, y, 0); await $(attendre(180)); }
}
const bords = () => { const b = M.salle.bornes, vx = M.joueur ? M.joueur.x : 480, g = Math.random() < .4; return [borne(vx + (g ? -1 : 1) * 460, b[0], b[2]), b[1] + 20 + Math.random() * (b[3] - b[1] - 20)]; };
async function sortieSalle($, texte) { ouvrirSortie(); objectif(texte); await $(sortir()); await $(fondu(true)); }
// Neegy à nos côtés
function appelerNeegy(j) { return BAT.suivant('neegy', 'NEEGY', '#ffd83a', 'lame', APPARENCES.neegy, j); }

// ==========================================================================================
// 0. LE CRASH
// ==========================================================================================
async function ouverture($) {
  prechargerHD(['umbra_crash', 'umbra_parade', 'umbra_usine', 'umbra_chaine']); prechargerPerso('kael'); prechargerPerso('majorette'); chargerChar();
  const j = entrerSalle(SALLES.crash10);
  cine(true);
  const lu = ajouterPnj({ ...dessin('luminae'), x: 250, y: 400, face: 1, nom: 'LUMINAE', couleurNom: '#f2d46a' });
  const ne = ajouterPnj({ ...dessin('neegy', APPARENCES.neegy), hd: hdDe(APPARENCES.neegy), ck: null, x: 420, y: 440, face: -1, nom: 'NEEGY', couleurNom: '#ffd83a' });
  ajouterPnj({ ...dessin('leon'), x: 560, y: 380, face: -1, nom: 'LÉON', couleurNom: '#3f8fe0' });
  ajouterPnj({ ...dessin('marco'), x: 640, y: 440, face: -1, nom: 'MARCO', couleurNom: '#35e0ff' });
  M.nuit = 0; M.flash = 1; M.flashCouleur = '#ffffff'; M.secousse = 40;
  cadre(480, 230, 1.05, .5);
  await $(fondu(false));
  son('goal'); await $(impact('CRASH !', '#ff8a3a'));
  await $(parler([
    N('Le cœur de l\'Hydre n\'a jamais atteint son port. Notre vaisseau non plus. Ils sont tombés ensemble, comme deux étoiles attachées, au milieu de la cité d\'Umbra.'),
    N('Dans la coque noire, plus rien ne bouge. Les pirates respirent encore. C\'est tout ce qu\'ils font.'),
  ]));
  cadrePerso(j, 1.6, .7);
  await $(parler([
    L('leon', '(du sang sur la tempe, la voix calme) Tout le monde répond ? Bien. Le vaisseau, lui, ne répond plus. Moteur gauche mort. Coque ouverte. Il me faut tous les bras.'),
    D('marco', '…Je peux dormir sous le moteur ? (Léon le regarde) Je peux réparer sous le moteur.'),
    L('neegy', 'Kael est à deux kilomètres d\'ici. Je le sens dans mes mains. (l\'or tremble au bout de ses doigts) Il faut que j\'y aille.'),
    D('luminae', 'On y va à trois. Léon, combien de temps ?'),
    L('leon', 'Trop. Mais on arrivera. Au pire moment pour lui, si possible.'),
    H('Alors on l\'occupe en attendant.'),
    N('Au bout de l\'avenue, de la musique. Des tambours, des trompettes, des milliers de voix. Une ville entière en train de faire la fête.'),
  ]));
  void lu; void ne;
  await $(fondu(true)); cadre(null);
}

// ==========================================================================================
// 1. LA PARADE — le char géant
// ==========================================================================================
let CHAR = null, enChar = null;
function chargerChar() { return enChar || (enChar = import('../render/hd/geants/char.js').then(m => chargerGeant(m.CHAR, new URL('../render/hd/geants/char.png', import.meta.url))).then(c => { CHAR = c; return c; }).catch(e => { console.warn('char', e); })); }
DESSINS_PROPS.char10 = (g, p, t) => {
  const c = M.X.char; if (!c) return;
  if (!CHAR) { chargerChar(); return; }
  g.fillStyle = 'rgba(5,2,12,.4)'; g.beginPath(); g.ellipse(c.x, c.y + 2, 180, 20, 0, 0, TAU); g.fill();
  dessinerGeant(g, CHAR, CHAR.donnees.anims[c.a] ? c.a : 'attente', t - c.t0, c.x, c.y, { echelle: 1 });
};
async function parade10($) {
  const S = SALLES.parade10, E = ETAT(D1); E.ecran = 'pub'; E.fissure = 0;
  await $(Promise.race([Promise.all([chargerChar(), pret('kael'), pret('majorette')]), attendre(6000)]));
  const j = entrerSalle(S); objectif('');
  const lu = appelerLuminae(j), ne = appelerNeegy(j);
  M.X.char = { x: 690, y: 452, a: 'attente', t0: 0 };
  const anim = a => { M.X.char.a = a; M.X.char.t0 = r2(M.temps); };
  propDessine('char10', [], { x: 690, y: 404, brut: true });
  cine(true);
  await $(fondu(false));
  titreSalle(S.titre, S.sous);
  cadre(480, 330, 1.02, .5);
  await $(parler([
    N('Des façades roses. Des ballons. Des confettis qui ne touchent jamais le sol. Et partout, des habitants recousus, deux visages pour un sourire, qui agitent des drapeaux.'),
    D('luminae', 'Ils ont l\'air heureux.'), L('neegy', 'Ils ont l\'air réglés.'),
  ]));
  E.ecran = 'kael'; son('sixpaths'); M.flash = .5; M.flashCouleur = VI;
  cadre(480, 150, 1.7, .7);
  await $(parler([
    N('L\'écran géant s\'allume. La musique s\'arrête au milieu d\'une note.'),
    D('kael', 'Mon peuple. On vous a menti toute votre vie. On vous a dit qu\'un monde se perd, et qu\'il faut l\'accepter.'),
    D('kael', 'J\'ai perdu le mien en une nuit. Je n\'ai rien accepté. J\'ai ramassé vos morceaux, un par un, de mes mains, et je les ai cousus. Ce soir, je fais le dernier point.'),
    D('kael', 'Un seul monde. Sans frontière. Sans fin. Sans adieu. Vous n\'aurez plus jamais rien à pleurer. Parce qu\'il n\'y aura plus jamais rien d\'autre que moi.'),
    N('La foule hurle de joie. Alors, lentement, les yeux de l\'écran descendent. Ils cherchent dans la foule. Ils s\'arrêtent.'),
    D('kael', 'Et vous voilà. Trois points de couture qui dépassent. (il sourit à peine) Bienvenue chez moi, ma fille.', { fx: 'zoom' }),
    D('luminae', '…Il m\'a trouvée en une seconde.'),
    D('kael', 'Ne vous arrêtez pas pour eux. Que la fête continue. Écrasez-les en musique.'),
  ]));
  E.ecran = 'pub';
  const e = ajouterEnnemi({ type: 'boss', boss: true, ck: null, hd: null, x: 690, y: 404, vie: 1650, entree: false, rayon: 105, nom: 'LE CHAR DE KAEL', lourd: true, puce: false });
  e.ia = () => { };
  cadre(690, 330, 1.5, .8); anim('regard');
  await $(attendre(900));
  cadre(null); cine(false); lacher(lu); M.boss = e;
  objectif('Démolis le char de Kael !');
  let vie = e.vie, hue = 0, libre = 0; e.cd = 1.6; e.phase = 1;
  // une rangée de majorettes-robots qui charge, avec un trou pour passer
  const majorettes = () => {
    const n = 5, trou = Math.floor(Math.random() * n), dir = Math.random() < .5 ? -1 : 1, b = M.salle.bornes;
    texteFlottant(480, 200, 'EN AVANT… MARCHE !', '#ff9ac8', 22, { pop: 1.6 }); son('coGain');
    for (let i = 0; i < n; i++) if (i !== trou) {
      const m = ajouterEnnemi({ type: 'rapide', ...dessin('majorette', APPARENCES.concierge), x: dir < 0 ? b[2] : b[0], y: b[1] + 24 + i * (b[3] - b[1] - 30) / (n - 1), vie: 14, entree: false, couleur: '#ff9ac8', credits: [1, 3] });
      m.ia = mm => { mm.face = dir; mm.dep = { x: dir * (e.phase > 1 ? 290 : 235), y: 0 }; for (const q of vivants()) if (Math.hypot(q.x - mm.x, q.y - mm.y) < 40) blesserJoueur(9, mm, q); if (dir < 0 ? mm.x <= b[0] + 6 : mm.x >= b[2] - 6) finir(mm); };
    }
  };
  e.ia = (e, dt) => {
    e.recul = { x: 0, y: 0 }; e.dep = null; M.X.char.x = Math.round(e.x);
    if (e.vie < vie - e.vieMax * .03) { vie = e.vie; if (M.temps > hue) { hue = M.temps + 3; texteFlottant(150 + Math.random() * 660, 120, pris(['BOUUUH !', 'PAS LE CHAR !', 'KA-EL ! KA-EL !', 'HOUUUU !']), '#ff9ac8', 20, { pop: 1.5 }); } }
    if (!M.controle || M.temps < libre) return;
    if (M.X.char.a !== 'attente') anim('attente');
    e.cd -= dt * cadence() * (e.phase > 1 ? 1.35 : 1); if (e.cd > 0) return;
    const q = cibleProche(e); if (!q) return;
    const r = Math.random();
    if (r < .38) {
      anim('canon'); e.cd = 1.7; libre = M.temps + 1.65;
      const l = [...vivants()], n = 3 + e.phase + Math.min(3, M.joueurs.length - 1);
      for (let i = 0; i < n; i++) { const c = l[i % l.length], o = i < l.length ? 0 : 150; $(attendre(580 + i * 130)).then(() => { son('throw'); danger($, borne(c.x + (Math.random() - .5) * o * 2, 80, 880), borne(pied(c) + (Math.random() - .5) * o, 320, 586), 62, 1, 13, pris(['#ff5ad8', '#ffd83a', '#35e0ff', '#5df08a']), 'BOUM !'); }).catch(() => { }); }
    } else if (r < .6) { anim('regard'); e.cd = 1.5; libre = M.temps + 2.4; rayon($, pied(q), 30, 1.25, 16, RO, 'BZZZT !', 'flash', -1); if (e.phase > 1) { const q2 = pris(vivants()); if (q2 && Math.abs(pied(q2) - pied(q)) > 70) rayon($, pied(q2), 26, 1.5, 14, RO, '', 'flash', -1); } }
    else if (r < .82) { e.cd = 2.6; majorettes(); }
    else {
      anim('ecrase'); e.cd = 1.9; libre = M.temps + 2.15;
      const x = borne(q.x, 180, 520); texteFlottant(e.x, 180, 'IL AVANCE !', '#ffd83a', 22, { pop: 1.6 });
      bande($, x - 150, 330, e.x - 60, 588, 1, 20, '#ff8a3a', 'ÉCRASÉ !', 'charge', -1).then(() => { M.secousse = 20; });
    }
  };
  await $(quand(() => { barre(e, 'LE CHAR DE KAEL', e.phase > 1 ? 'SANS FREINS' : 'LA FÊTE'); return e.vie <= e.vieMax * .5; }));
  e.phase = 2; E.fissure = .5; phaseBoss(e, 'LE DÉCOR TOMBE !'); toast('Derrière le carton-pâte rose : des ruines. De vrais mondes, morts.', '#ff9ac8');
  await $(quand(() => { barre(e, 'LE CHAR DE KAEL', 'SANS FREINS'); return e.mort || e.vie <= 0; }));
  anim('casse'); E.fissure = 1; nettoyer(); barreBoss(null); M.boss = null; figer(lu);
  for (let i = 0; i < 6; i++) $(attendre(i * 180)).then(() => { eclat(560 + Math.random() * 260, 200 + Math.random() * 220, i % 2 ? '#ff8a1a' : '#ff5ad8', 20, 420); son('goal'); M.secousse = 18; }).catch(() => { });
  await $(attendre(1500)); cine(true); E.ecran = 'kael'; cadre(480, 150, 1.6, .7);
  await $(parler([
    N('Le char s\'effondre. La foule continue d\'applaudir. Personne ne lui a dit d\'arrêter.'),
    D('kael', '(sur l\'écran fissuré) Vous cassez un jouet et vous vous croyez en guerre. Ma fille, dis-leur. Dis-leur ce que je fais quand on me prend quelque chose.'),
    D('luminae', '(elle éteint l\'écran d\'un trait de lumière) Il fabrique. Là-bas. L\'usine.'),
  ]));
  E.ecran = 'off'; cadre(null); cine(false); lacher(lu); void ne;
  await $(sortieSalle($, 'Entre dans l\'usine ►'));
}

// ==========================================================================================
// 2. L'USINE — l'infiltration
// ==========================================================================================
const ROUGES = [[430, 312, 640, 432], [880, 474, 1170, 588], [1370, 312, 1560, 436]], BLEUES = [[260, 484, 410, 588], [700, 312, 850, 420], [1215, 312, 1335, 420], [1590, 484, 1745, 588]];
const CONSOLES = [[770, 360, 0], [1275, 360, 0], [1668, 540, 0]];
const dans = (l, x, y) => l.some(z => x > z[0] && x < z[2] && y > z[1] && y < z[3]);
// un cône de vue posé au sol : (ox, oy) l'œil, a la direction, l la longueur
const voit = (x, y, ox, oy, a, l, o = .42) => { const dx = x - ox, dy = (y - oy) / .62, d = Math.hypot(dx, dy); let da = Math.atan2(dy, dx) - a; da = Math.atan2(Math.sin(da), Math.cos(da)); return d < l && Math.abs(da) < o; };
function cone(g, ox, oy, a, l, s, t) {
  const c = s > .99 ? RO : s > .05 ? '#ff9a3a' : '#ffe58a';
  g.save();
  for (const [k, al] of [[1, .13], [.72, .12], [.42, .12]]) { g.globalAlpha = al + s * .1; g.fillStyle = c; g.beginPath(); g.moveTo(ox, oy); for (let i = 0; i <= 12; i++) { const b = a - .42 + .84 * i / 12; g.lineTo(ox + Math.cos(b) * l * k, oy + Math.sin(b) * l * k * .62); } g.fill(); }
  g.globalAlpha = .9; for (let i = 0; i <= 16; i++) { if ((i + Math.floor(t * 6)) % 2) continue; const b = a - .42 + .84 * i / 16; PP(g, ox + Math.cos(b) * l - 3, oy + Math.sin(b) * l * .62 - 2, 6, 4, c); }
  g.restore();
}
// la blouse : chez chacun, son propre héros l'enfile (les autres joueurs aussi, si on connaît leur tenue)
const BLOUSE = app => ({ ...app, veste: ['manteau', '#f2f5fa', '#b8c4d4'], haut: ['chemise_cravate', '#ffffff', '#5a2a8a'], lunettes: ['ski', '#2a2a34', '#b45cff'], armure: null });
let blouses = null;
function enfiler() {
  const j = M.joueur; if (!j || j.blouse || !C.partie) return;
  try { if (!blouses) blouses = persoHeros(BLOUSE(apparenceComplete(C.partie))); j.hd = blouses; j.blouse = true; } catch (e) { j.blouse = true; }
}
SALLES.usine10.peint = {
  sol(g, X, t) {
    if (!X.us) return; enfiler();
    for (const [l, c, c2] of [[ROUGES, '#c8202e', '#ff5a5a'], [BLEUES, '#1a6ad8', '#6ac8ff']]) for (const z of l) {
      g.globalAlpha = .26; g.fillStyle = c; g.fillRect(z[0], z[1], z[2] - z[0], z[3] - z[1]); g.globalAlpha = .5;
      if (l === ROUGES) { g.save(); g.beginPath(); g.rect(z[0], z[1], z[2] - z[0], z[3] - z[1]); g.clip(); for (let x = z[0] - 140; x < z[2]; x += 34) for (let y = 0; y < 130; y += 4) PP(g, x + y, z[1] + y, 14, 4, c); g.restore(); }
      g.globalAlpha = .95; for (let x = z[0]; x < z[2]; x += 16) { PP(g, x, z[1], 10, 3, c2); PP(g, x, z[3] - 3, 10, 3, c2); } for (let y = z[1]; y < z[3]; y += 14) { PP(g, z[0], y, 3, 9, c2); PP(g, z[2] - 3, y, 3, 9, c2); }
    }
    g.globalAlpha = 1;
    for (const c of X.cam || []) cone(g, c[0], 312, c[1], 235, c[2], t);
    for (const c of X.g || []) if (!X.al) cone(g, c[0], c[1], c[2], 215, c[3], t);
    for (const [x, y, k] of X.co || []) { for (let i = 0; i < 48; i++) { const a = i / 48 * TAU - Math.PI / 2; PP(g, x + Math.cos(a) * 46 - 3, y + Math.sin(a) * 19 - 2, 6, 4, i / 48 < k ? '#5df08a' : '#3a5a7a'); } }
  },
  dessus(g, X, t) {
    if (!X.us) return;
    for (const c of X.cam || []) { ovaleP(g, c[0], 226, 13, 10, '#0c0a12'); ovaleP(g, c[0], 225, 11, 8, '#5d5074'); PP(g, c[0] - 3, 196, 6, 24, '#3d3350'); ovaleP(g, c[0] + Math.cos(c[1]) * 8, 230, 5, 5, c[2] > .05 ? RO : '#ffe58a'); }
    for (const [x, y, k] of X.co || []) { const o = k >= 1; PP(g, x - 17, y - 66, 34, 60, '#0c0a12'); PP(g, x - 15, y - 64, 30, 56, '#3d3350'); PP(g, x - 15, y - 64, 8, 56, '#5d5074'); PP(g, x - 12, y - 60, 24, 20, '#0e1a24'); PP(g, x - 10, y - 58, 20, 16, o ? '#1a6a3a' : '#1a3a5a'); for (let i = 0; i < 4; i++) PP(g, x - 8, y - 56 + i * 4, 6 + (i * 5 + Math.floor(t * 5)) % 10, 2, o ? '#5df08a' : '#6ac8ff'); PP(g, x - 10, y - 32, 6, 5, o ? '#5df08a' : '#ffd83a'); PP(g, x + 2, y - 32, 6, 5, RO); }
    g.font = '30px "Archivo Black", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 6; g.strokeStyle = '#111318';
    for (const c of [...(X.al ? [] : (X.g || []).map(c => [c[0], c[1] - 118, c[3]])), ...(X.cam || []).map(c => [c[0], 176, c[2]])]) if (c[2] > .05) { const s = c[2] > .99 ? '!' : '?'; g.strokeText(s, c[0], c[1]); g.fillStyle = s === '!' ? RO : '#ffd83a'; g.fillText(s, c[0], c[1]); if (s === '?') { PP(g, c[0] - 18, c[1] + 19, 36, 5, '#111318'); PP(g, c[0] - 17, c[1] + 20, 34 * c[2], 3, '#ffd83a'); } }
  },
  ecran(g, X, t) { if (X.al && Math.sin(t * 9) > 0) { g.globalAlpha = .14; g.fillStyle = RO; g.fillRect(0, 0, 960, 600); g.globalAlpha = 1; } },
};
async function usine10($) {
  const S = SALLES.usine10, X0 = () => M.X;
  const j = entrerSalle(S); objectif('');
  Object.assign(M.X, { us: 1, al: 0, g: [], cam: [[560, 1.57, 0], [1100, 1.57, 0], [1480, 1.57, 0]], co: CONSOLES.map(c => [...c]) });
  const lu = ajouterPnj({ ...dessin('luminae'), x: j.x - 50, y: j.y - 40, face: 1, nom: 'LUMINAE', couleurNom: '#f2d46a' });
  const gardes = [[520, 510, 330, 830], [940, 400, 860, 1190], [1420, 510, 1200, 1570], [1700, 400, 1580, 1840]].map(([x, y, a, b]) => {
    const e = ajouterEnnemi({ type: 'gangster', hd: BAT.soldat(0), x, y: Y(y), entree: false, vie: 30, couleur: VI, rayon: 28 });
    e.r = [a, b]; e.dirG = 1; e.s = 0; e.pauseG = 0; return e;
  });
  cine(true); await $(fondu(false)); titreSalle(S.titre, S.sous);
  cadre(480, 330, 1.05, .6);
  await $(parler([
    N('Une odeur de fer chaud et de produit ménager. Derrière les vitres, des cuves. Dans les cuves, des gens.'),
    D('luminae', '(elle décroche des blouses blanches) Mets ça. Marche. Ne cours pas. Ne lance rien. Dans une usine, personne ne regarde quelqu\'un qui a l\'air de travailler.'),
    L('neegy', '(la blouse craque sur ses épaules en or) …Moi, on va me regarder. Je passe par les conduits.'),
  ]));
  cadre(1000, 330, 1, .9);
  await $(parler([D('luminae', 'Sol bleu : on ne te voit pas. Sol rouge : interdit. Trois consoles à pirater pour ouvrir la porte du fond.')]));
  cadre(null); cine(false);
  let tAl = 0, alarmes = 0, vus = 0;
  // Luminae suit de zone bleue en zone bleue
  lu.maj = (p, dt) => { const q = M.joueur; if (!q) return; const dx = q.x - 64 - p.x, dy = q.y - 16 - p.y, n = Math.hypot(dx, dy); p.moving = n > 26; if (p.moving) { p.x += dx / n * 215 * dt; p.y += dy / n * 215 * dt; p.face = dx > 0 ? 1 : -1; p.walk += dt * 10; } };
  for (const e of gardes) e.ia = (e, dt) => {
    if (!M.controle) return;
    if (M.X.al) { const q = cibleProche(e); if (q) IA.gangster(e, q, dt); return; }
    e.pauseG -= dt; if (e.pauseG > 0) { e.dep = null; return; }
    if (e.dirG > 0 ? e.x > e.r[1] : e.x < e.r[0]) { e.dirG *= -1; e.pauseG = 1.1; e.face = e.dirG; return; }
    e.face = e.dirG; e.dep = { x: e.dirG * 78, y: 0 };
  };
  const chef = ajouterPnj({ cache: true, x: 0, y: 0 });
  chef.maj = (_, dt) => {
    const X = X0(), t = M.temps;
    X.cam.forEach((c, i) => { c[1] = r2(1.57 + Math.sin(t * .7 + i * 2) * .75); });
    const vivs = gardes.filter(e => !e.mort);
    if (X.al) {
      X.g = [];
      if (t > tAl + 3 && !M.ennemis.some(e => !e.mort && e.renfort)) { X.al = 0; X.cam.forEach(c => { c[2] = 0; }); for (const e of vivs) { e.s = 0; e.etat = 'approche'; } toast('L\'alarme retombe. Reprends l\'air de travailler.', '#5df08a'); objectifU(); }
      return;
    }
    // qui voit qui
    const soup = (ox, oy, a, l) => { let v = 0; for (const q of vivants()) { const y = pied(q); if (dans(BLEUES, q.x, y)) continue; if (!voit(q.x, y, ox, oy, a, l)) continue; const vite = q.dashT > 0 || !q.holding || dans(ROUGES, q.x, y), bouge = q.moving || Math.hypot(q.vx || 0, q.vy || 0) > 20; v = Math.max(v, vite ? 3.2 : bouge ? .62 : .3); } return v; };
    let pris0 = false;
    X.g = vivs.map(e => { const a = e.face > 0 ? 0 : Math.PI, v = soup(e.x, pied(e), a, 215); e.s = borne(e.s + (v ? v : -.7) * dt, 0, 1); if (v) e.pauseG = Math.max(e.pauseG, .2); if (e.s >= 1) pris0 = true; return [Math.round(e.x), Math.round(pied(e)), a, r2(e.s)]; });
    X.cam.forEach(c => { const v = soup(c[0], 312, c[1], 235); c[2] = r4(borne(c[2] + (v ? v : -.7) * dt, 0, 1)); if (c[2] >= 1) pris0 = true; });
    // toucher un garde de dos l'assomme sans bruit ; le rater, c'est l'alarme
    if (pris0) {
      X.al = 1; tAl = t; alarmes++; vus++; son('wall'); son('sixpaths'); M.secousse = 12; texteFlottant(M.joueur.x, 180, 'INTRUS !', RO, 30, { pop: 2 }); objectif('REPÉRÉ ! Bats les renforts, l\'alarme retombera.');
      const n = 3 + Math.min(3, M.joueurs.length - 1); for (let i = 0; i < n; i++) { const e = BAT.FAB[i % 3 === 2 ? 't' : 's'](...bords(), 0); e.renfort = true; }
      return;
    }
    // les consoles : rester à côté
    X.co.forEach((c, i) => { if (c[2] >= 1) return; const l = vivants().filter(q => Math.hypot(q.x - c[0], (pied(q) - c[1]) / .45) < 58).length; c[2] = r4(borne(c[2] + (l ? .55 * Math.min(2, l) : -.25) * dt, 0, 1)); if (c[2] >= 1) { son('perfect'); toast('Console ' + (i + 1) + ' piratée', '#5df08a'); eclat(c[0], c[1] - 50, '#5df08a', 14, 240); objectifU(); } });
  };
  const objectifU = () => objectif(M.X.co.every(c => c[2] >= 1) ? (M.X.al ? 'REPÉRÉ ! Bats les renforts, l\'alarme retombera.' : 'La porte est ouverte : la chaîne ►') : 'Pirate les consoles sans te faire voir · ' + M.X.co.filter(c => c[2] >= 1).length + ' / 3');
  objectifU();
  await $(quand(() => M.X.co.every(c => c[2] >= 1) && !M.X.al));
  if (!vus) { toast('★ Jamais vu : +60 crédits', '#ffd83a'); for (const q of M.joueurs) donner(q, { credits: 60 }); }
  await $(sortieSalle($, 'La porte est ouverte : la chaîne ►'));
}

// ==========================================================================================
// 3. LA CHAÎNE — le sabotage, puis le dossier de Neegy
// ==========================================================================================
Object.assign(FX, {
  machine10(g, e, t, avant) {
    if (!avant) return; const x = e.x, b = e.y + 48, ko = e.mort, k = ko ? 0 : (t * .5 + x * .01) % 1, d = k < .7 ? 0 : Math.sin((k - .7) / .3 * Math.PI) * 44;
    g.fillStyle = 'rgba(5,2,12,.45)'; g.beginPath(); g.ellipse(x, b, 74, 14, 0, 0, TAU); g.fill();
    const V = BAT.volume; V(g, x - 66, b - 30, 132, 30, 6); V(g, x - 64, b - 196, 22, 170, 5); V(g, x + 42, b - 196, 22, 170, 5); V(g, x - 70, b - 222, 140, 34, 8);
    PP(g, x - 6, b - 190, 12, 40 + d, '#b8b0cc'); PP(g, x + 2, b - 190, 4, 40 + d, '#5d5074'); V(g, x - 34, b - 152 + d, 68, 26, 5);
    // la capsule et celui qui dort dedans
    if (!ko) { g.globalAlpha = .85; ovaleP(g, x, b - 62, 30, 34, '#0c0a12'); ovaleP(g, x, b - 62, 27, 31, '#4a1f7a'); ovaleP(g, x, b - 60, 22, 26, '#8a3ad0'); g.globalAlpha = 1; ovaleP(g, x - 3, b - 74, 8, 9, '#2a1240'); PP(g, x - 9, b - 64, 14, 26, '#2a1240'); PP(g, x - 18, b - 84, 5, 20, '#e8d0ff'); for (let i = 0; i < 5; i++) { const p = (t * .6 + i * .2) % 1; PP(g, x - 14 + i * 7, b - 38 - p * 48, 3, 3, '#d68bff'); } PP(g, x - 60, b - 214, 120 * (e.vie / e.vieMax), 5, '#5df08a'); }
    else for (let i = 0; i < 6; i++) { const p = (t * .5 + i / 6) % 1; g.globalAlpha = .5 * (1 - p); ovaleP(g, x + Math.sin(i * 3 + t) * 20, b - 60 - p * 120, 10 + p * 18, 8 + p * 12, '#2a2430'); g.globalAlpha = 1; PP(g, x - 30 + i * 11, b - 34 - Math.abs(Math.sin(t * 9 + i)) * 18, 7, 18, i % 2 ? '#ff8a1a' : '#ffd83a'); }
  },
});
async function chaine10($) {
  const S = SALLES.chaine10; prechargerPerso('flowser_boss'); prechargerHD(['umbra_forge']);
  const j = entrerSalle(S); objectif('');
  const lu = appelerLuminae(j), ne = appelerNeegy(j);
  const machines = [430, 800, 1170].map(x => { const e = ajouterEnnemi({ type: 'robot', ck: null, hd: null, fx: 'machine10', x, y: Y(400), vie: 170, entree: false, rayon: 58, lourd: true, credits: [10, 18] }); e.ia = e => { e.recul = { x: 0, y: 0 }; e.dep = null; }; e.machine = true; return e; });
  // un raté libéré : il file vers la sortie, sans se retourner
  const RATES = ['taureau76', 'hurleur', 'pompeur', 'edouard_poulet', 'poulet'];
  machines.forEach((m, i) => { m.surMort = () => {
    son('goal'); M.secousse = 20; for (let k = 0; k < 4; k++) eclat(m.x, m.y - 40 - k * 40, k % 2 ? '#ff8a1a' : VI, 16, 380);
    for (let k = 0; k < 3; k++) { const p = ajouterPnj({ ...dessin(RATES[(i * 2 + k) % 5]), x: m.x - 20 + k * 20, y: m.y + 20 + k * 14, face: -1 }); p.maj = (p, dt) => { p.moving = true; p.walk += dt * 14; p.x -= (240 + k * 40) * dt; p.face = -1; if (p.x < 0) { p.cache = true; p.maj = null; } }; texteFlottant(p.x, p.y - 90, ['LIBRE !', 'MERCI !', 'COUREZ !'][k], '#5df08a', 16); }
    toast('Machine sabotée. Les recousus s\'enfuient.', '#5df08a');
  }; });
  cine(true); await $(fondu(false)); titreSalle(S.titre, S.sous); cadre(800, 320, 1, .6);
  await $(parler([
    N('Une chaîne de montage. D\'un côté, des gens différents. De l\'autre, des gens pareils.'),
    L('neegy', '(il fixe la presse) Je connais ce bruit. Je l\'entends quand je dors.'),
    H('Alors on l\'arrête.'),
  ]));
  cadre(null); cine(false); lacher(lu);
  // les vagues suivent les machines ; les presses tapent autour des joueurs
  let presse = 3; const chef = ajouterPnj({ cache: true, x: 0, y: 0 });
  chef.maj = (_, dt) => { const n = machines.filter(m => !m.mort).length; if (!n) return; presse -= dt; if (presse <= 0) { presse = 2.6; for (const q of vivants().slice(0, 4)) danger($, q.x, pied(q), 58, 1.05, 13, '#ff8a3a', 'CLONK !', 'piston'); } };
  const V = [{ s: 3, t: 1 }, { s: 3, t: 2, d: 1 }, { s: 3, t: 1, d: 2, k: 1 }];
  let vu = -1;
  for (;;) {
    const n = machines.filter(m => m.mort).length; if (n > vu && n < 3) { vu = n; troupe($, V[n], bords, 9 + 3 - n).catch(() => { }); }
    objectif('Sabote les machines à fusion · ' + n + ' / 3'); if (n >= 3) break;
    await $(quand(() => machines.filter(m => m.mort).length > n));
  }
  objectif('Nettoie la salle !'); await $(attendre(600)); await $(tousVaincus());
  // LE DOSSIER
  figer(lu); ne.maj = null; cine(true); await $(fondu(true));
  j.x = 1560; j.y = 420; ne.x = 1690; ne.y = 400; ne.face = 1; lu.x = 1490; lu.y = 400; for (const q of M.joueurs) if (q !== j) { q.x = 1500; q.y = 450; q.tp = (q.tp || 0) + 1; }
  cadre(1640, 340, 1.5, 9); await $(attendre(200)); await $(fondu(false));
  await $(parler([
    N('Le bureau des archives. Des milliers de dossiers violets. Un seul est doré.'),
    L('neegy', '« Sujet 001. » (il l\'ouvre) « Premier essai de fusion stable. »'),
    L('neegy', '« Donneur A : MIDAS. » Bon. Ça, je m\'en doutais. (il montre ses mains, essaie de rire) « Donneur B… »'),
    N('Il s\'arrête. Il lit la ligne une deuxième fois. Puis il lève les yeux vers toi, comme s\'il te voyait pour la première fois.'),
    L('neegy', '« Donneur B : ' + ((C.partie && C.partie.heros.nom) || 'LE HÉROS').toUpperCase() + '. Prélevé pendant son sommeil. Échantillon parfait. »', { fx: 'revel' }),
    H('…Moi ?'),
    L('neegy', '« Résultat : arrogant, instable, sans mémoire. À JETER. » (la page se change en or sous ses doigts) Pas « à libérer ». Pas « à soigner ». À jeter.'),
    L('neegy', 'J\'ai kidnappé ta femme. Je croyais que je te détestais. En fait, je voulais juste… ta vie. Parce que c\'était la mienne. Presque.'),
    H('Neegy. Tu n\'es pas un morceau de moi. Tu es mon pote.'),
    L('neegy', '(les yeux baissés) J\'ai besoin d\'être seul. Rien qu\'une fois. Voir ce que ça fait, d\'être quelqu\'un.'),
    N('Il pose le dossier. La porte se referme derrière lui, sans bruit. Sur la poignée, il reste une trace d\'or.'),
    D('luminae', 'Laisse-le partir. Il reviendra. (plus bas) Les gens comme lui reviennent toujours.'),
  ]));
  M.pnjs.splice(M.pnjs.indexOf(ne), 1); eclat(ne.x, ne.y - 30, '#ffd83a', 14, 160);
  cadre(null); cine(false); lacher(lu);
  await $(sortieSalle($, 'Continue vers la forge ►'));
}

// ==========================================================================================
// 4. LA FORGE — FLOWSER
// ==========================================================================================
DESSINS_PROPS.flaque10 = (g, p, t, x, y) => { const k = Math.min(1, t * .0 + 1); ovaleP(g, x, y, 54 * k, 15 * k, '#8a7410'); ovaleP(g, x - 2, y - 1, 50 * k, 13 * k, '#e8cc2a'); ovaleP(g, x - 12, y - 4, 20, 4, '#fff6a0'); ovaleP(g, x + 46, y + 9, 11, 4, '#e8cc2a'); };
async function forge10($) {
  const S = SALLES.forge10; await $(pret('flowser_boss')); prechargerPerso('giga_flowser'); prechargerHD(['patchwork', 'centreville', 'coron']);
  const j = entrerSalle(S); objectif(''); const lu = appelerLuminae(j);
  const e = boss('flowser_boss', 'FLOWSER', 2000, { x: 660, y: Y(420), rayon: 54 }); immobile(e);
  cine(true); await $(fondu(false)); titreSalle(S.titre, S.sous); cadrePerso(e, 1.5, .7);
  await $(parler([
    N('La dernière cuve est ouverte. Vide. Devant elle, une carapace noire à piques, une queue de chat psychique, et des lunettes de vue impeccables.'),
    D('flowser', 'Halte. (il remonte ses lunettes) Je suis la fusion totale. La force d\'un roi-tortue. L\'esprit d\'un clone psychique. Et… Florian.'),
    H('Qui est Florian ?'), D('flowser', 'Personne ne demande jamais qui est Florian. (ses yeux s\'allument en violet) C\'est pour ça que je suis en colère.'),
  ]));
  cadre(null); cine(false); lacher(lu); e.invuln = false; M.boss = e; e.cd = 1.2; e.phase = 1; objectif('Bats Flowser !');
  let occupe = 0, gag = false;
  const souffle = q => { // le feu de Bowser, tenu par l'esprit de Mewtwo : la flamme violette vire
    e.forceFr = 'throw'; e.throwPoseT = 1.2; occupe = M.temps + 1.4; const d = e.face, x0 = d > 0 ? e.x + 30 : 10, x1 = d > 0 ? 950 : e.x - 30; texteFlottant(e.x, e.y - 150, 'SOUFFLE PSY !', VI, 20, { pop: 1.6 });
    bande($, x0, pied(e) - 44, x1, pied(e) + 44, .95, 17, VI, '', 'flash', d).then(() => { e.forceFr = null; if (e.phase > 1 && !e.mort) for (const q2 of vivants().slice(0, 3)) danger($, q2.x, pied(q2), 60, .9, 13, '#ff5ad8', 'FEU FOLLET !', 'meteore'); }); void q;
  };
  const carapace = q => { // la carapace de Bowser, lancée par télékinésie : elle rebondit
    occupe = M.temps + (e.phase > 1 ? 4.1 : 3); e.forceFr = 'dash'; texteFlottant(e.x, e.y - 150, 'CARAPACE LÉVITANTE !', '#5df08a', 20, { pop: 1.6 });
    let n = e.phase > 1 ? 4 : 3; const a = Math.atan2(q.y - e.y, q.x - e.x); e.car = { t: .55, vx: Math.cos(a) * 560, vy: Math.sin(a) * 400, n };
  };
  const ia = (e, dt) => {
    const b = M.salle.bornes;
    if (e.car) {
      const c = e.car; c.t -= dt; e.dep = null; if (c.t > 0) { e.recul = { x: Math.sin(M.temps * 70) * 60, y: 0 }; return; }
      e.x += c.vx * dt; e.y += c.vy * dt; e.recul = { x: 0, y: 0 }; if (Math.random() < .5) eclat(e.x, e.y + 34, VI, 2, 140);
      if (e.x < b[0] + 20 && c.vx < 0 || e.x > b[2] - 20 && c.vx > 0) { c.vx *= -1; c.n--; son('bigbounce'); M.secousse = 12; onde(e.x, e.y, VI, 90, .3); }
      if (e.y < b[1] + 10 && c.vy < 0 || e.y > b[3] - 10 && c.vy > 0) { c.vy *= -1; son('wall'); }
      for (const q of vivants()) if (Math.hypot(q.x - e.x, q.y - e.y) < 62) blesserJoueur(16, e, q);
      if (c.n <= 0 || M.temps > occupe) { e.car = null; e.forceFr = null; e.cd = 1.3; e.stun = .9; } return;
    }
    e.x = borne(e.x, 120, 840);      // jamais à moitié hors de l'écran
    if (!M.controle || e.stun > 0) return; const q = cibleProche(e); if (!q) return;
    if (M.temps < occupe) { e.dep = null; return; }
    const n = vers(e, q, e.phase > 1 ? 145 : 115, 130); e.cd -= dt * cadence() * (e.phase > 1 ? 1.25 : 1); if (e.cd > 0) return; const r = Math.random();
    if (r < .3) { e.cd = 1.5; souffle(q); } else if (r < .55) { e.cd = .8; carapace(q); }
    else if (r < .78) { e.cd = 1.5; texteFlottant(e.x, e.y - 150, 'BALL\'OMBRE !', '#8a3ad0', 18); eventail(e, e.phase > 1 ? 5 : 3, .26, 330, { degats: 12, r: 15, forme: 'energie', couleur: '#8a3ad0', vie: 4 }); }
    else { e.cd = 1.9; e.throwPoseT = .6; texteFlottant(e.x, e.y - 150, 'TÉLÉKINÉSIE !', '#ff7fd0', 18, { pop: 1.6 }); for (const q2 of vivants()) for (let i = 0; i < 2; i++) $(attendre(i * 420)).then(() => danger($, q2.x + (i ? (Math.random() - .5) * 150 : 0), pied(q2), 60, 1, 14, '#ff8a3a', 'CAISSE !', 'bombe')).catch(() => { }); }
    void n;
  };
  e.ia = ia;
  await $(quand(() => { barre(e, 'FLOWSER', e.phase > 1 ? 'EN COLÈRE' : 'FUSION TOTALE'); if (e.vie <= e.vieMax * .72 && !gag && !e.car) { gag = true; return true; } return false; }));
  // LE GAG
  immobile(e); e.car = null; e.forceFr = null; calmer(); cine(true); cadrePerso(e, 1.8, .9);
  await $(parler([D('flowser', 'Et maintenant, ma concentration absolue ! Je vide mon esprit ! Je vide TOUT mon—')]));
  propDessine('flaque10', [Math.round(e.x), Math.round(pied(e) + 2)], { x: e.x, y: e.y, sol: true, brut: true }); son('throw'); texteFlottant(e.x, e.y - 150, 'PSSSSSSS…', '#ffe23a', 26, { vie: 2 });
  await $(attendre(1300));
  await $(parler([D('flowser', '…'), D('luminae', '…'), H('…C\'est Florian, ça ?'), D('flowser', '(les lunettes embuées) PERSONNE N\'A RIEN VU !')]));
  cadre(null); cine(false); e.invuln = false; e.stun = 3.2; e.phase = 2; e.ia = ia; e.cd = .6; toast('Il a trop honte pour bouger : tape !', '#ffe23a'); $(attendre(3200)).then(() => phaseBoss(e, 'LA HONTE !')).catch(() => { });
  e.plancher = e.vieMax * .02;
  await $(quand(() => { barre(e, 'FLOWSER', 'EN COLÈRE'); return e.vie <= e.vieMax * .025; }));
  defaiteBoss(e, 'FLOWSER'); immobile(e); e.car = null; e.forceFr = 'etourdi'; nettoyer(); barreBoss(null); M.boss = null; figer(lu); cine(true); cadrePerso(e, 1.6, .8);
  await $(parler([
    D('flowser', '(assis dans sa flaque) Dites-lui… que j\'ai essayé d\'être impressionnant.'), D('luminae', 'Tu l\'étais. Jusqu\'à la moitié.'),
    N('Un point violet se met à clignoter sur sa nuque. Le même que sur tous les autres, depuis le premier jour.'),
    D('flowser', 'Non. Non, pas la puce. Maître, je peux encore— (ses yeux se vident)'),
  ]));
  M.flash = 1; M.flashCouleur = VI; son('sixpaths'); M.secousse = 30; onde(e.x, e.y, VI, 300, .8); eclat(e.x, e.y - 40, VI, 40, 460); finir(e);
  await $(impact('LE SOL SE DÉCHIRE', VI));
  cadre(null); cine(false); lacher(lu); await $(sortieSalle($, 'Dehors, vite ►'));
}

// ==========================================================================================
// 5. LE PATCHWORK — la grande bataille
// ==========================================================================================
// un perso coupé en tranches qui glissent (Neegy : une statue d'or qu'on débite)
const TRANCHES = new Map();
DESSINS_PROPS.tranches10 = (g, p, t, x, y, t0) => {
  let c = TRANCHES.get('neegy');
  if (!c) { c = document.createElement('canvas'); c.width = 240; c.height = 260; const q = c.getContext('2d'); q.imageSmoothingEnabled = false; dessinerCorpsHD(q, { x: 120, y: 180, face: 1, side: 1, hd: hdDe(APPARENCES.neegy), ck: null, ghosts: [], walk: 0, vx: 0, vy: 0 }); q.globalCompositeOperation = 'source-atop'; q.globalAlpha = .45; q.fillStyle = '#ffc81e'; q.fillRect(0, 0, 240, 260); TRANCHES.set('neegy', c); }
  const d = Math.max(0, t - t0), N0 = 7;
  for (let i = 0; i < N0; i++) {
    const h = 150 / N0, yh = 84 + i * h, s = i % 2 ? 1 : -1, k = Math.max(0, d - .5), tombe = Math.min(150 - (i + .5) * h, 420 * k * k * .5 * (1 + i * .1));
    g.save(); g.globalAlpha = Math.max(0, 1 - Math.max(0, d - 3) / 1.2); g.translate(Math.round(x + s * Math.min(70, k * (26 + i * 9))), Math.round(y - 180 + yh + tombe)); g.rotate(s * Math.min(1.3, k * .7)); g.beginPath(); g.moveTo(-120, -2); g.lineTo(120, -12); g.lineTo(120, h - 12); g.lineTo(-120, h - 2); g.clip(); g.drawImage(c, -120, -yh); g.restore();
  }
  // les traits de coupe
  if (d < .9) for (let i = 0; i < N0; i++) { const k = d * 9 - i; if (k <= 0) continue; const w = Math.max(0, 6 - Math.max(0, d - .25) * 11), yy = y - 180 + 84 + i * 150 / N0; for (let q = -150; q < 150 * Math.min(1, k * 2) * 2 - 150; q += 6) { PP(g, x + q, yy - q * .045 - w / 2, 8, w + 2, VI); PP(g, x + q, yy - q * .045 - w / 4, 8, w / 2, '#ffffff'); } }
};
DESSINS_PROPS.vaisseau10 = (g, p, t, x, t0) => { // notre vaisseau perce le ciel : sa silhouette, ses réacteurs, ses canons
  const d = t - t0, X = x - 900 + 900 * Math.min(1, 1 - (1 - Math.min(1, d / 2.2)) ** 3) + Math.max(0, d - 6) ** 2 * 60, y0 = 150 + Math.sin(t * 1.6) * 5, V = BAT.volume, P = ['#0c1420', '#24344e', '#3e5a80', '#6a8fb8', '#a8c8e4', '#e8f4ff'];
  for (let i = 0; i < 26; i++) { const k = i / 26; g.globalAlpha = 1 - k; ovaleP(g, X - 150 - i * 11, y0 + 6 + Math.sin(t * 40 + i) * 2, 13, 20 * (1 - k) + 2, k < .25 ? '#ffffff' : k < .55 ? '#7ae8ff' : '#2a6ad8'); } g.globalAlpha = 1;
  V(g, X - 150, y0 - 24, 250, 56, 26, P); V(g, X - 90, y0 - 58, 120, 40, 18, P); V(g, X - 140, y0 + 24, 150, 18, 8, P); V(g, X - 160, y0 - 74, 34, 60, 8, P);
  for (let i = 0; i < 60; i += 2) { const h = 24 * (1 - (i / 60) ** 1.6); PP(g, X + 98 + i, y0 + 3 - h, 2, h * 2, i % 3 ? P[3] : P[2]); PP(g, X + 98 + i, y0 + 3 - h, 2, 3, P[5]); }
  for (let i = 0; i < 5; i++) { ovaleP(g, X - 66 + i * 22, y0 - 38, 7, 7, P[0]); ovaleP(g, X - 66 + i * 22, y0 - 38, 5, 5, '#ffe58a'); } PP(g, X - 120, y0 - 4, 190, 6, '#f2d46a'); ovaleP(g, X + 40, y0 + 2, 15, 15, '#ffffff'); ovaleP(g, X + 40, y0 + 2, 11, 11, '#35e0ff'); ovaleP(g, X + 40, y0 + 2, 4, 4, '#ffffff');
  if (d > 2 && d < 5.5 && Math.sin(t * 26) > 0) for (let k = -2; k < 3; k++) { g.strokeStyle = '#7ae8ff'; g.lineWidth = 7; g.beginPath(); g.moveTo(X + 20, y0 + 30); g.lineTo(X + k * 190 + 60, 520); g.stroke(); g.strokeStyle = '#ffffff'; g.lineWidth = 3; g.stroke(); }
};
async function patchwork($) {
  const S = SALLES.patchwork; prechargerPerso('kael'); prechargerPerso('giga_flowser'); prechargerHD(BAT.DECORS);
  const j = entrerSalle(S); objectif('');
  const R = BAT.REPRISE, reprise = R.m && performance.now() - R.t < 900000;
  if (!reprise) { R.m = null; R.nee = false; R.ph = 0; }
  BAT.preparer($); const lu = appelerLuminae(j);
  cine(true); await $(fondu(false)); titreSalle(S.titre, S.sous);
  if (!reprise) {
    cadre(480, 300, 1, .4); M.flash = .8; M.flashCouleur = VI; M.secousse = 26;
    await $(parler([
      N('Le ciel est cousu. On voit les points. Aeropolis touche le Ch\'Nord. Le Ch\'Nord touche une île. L\'île touche Zaun. Neuf mondes, bord à bord, qui saignent du violet par les coutures.'),
      D('kael', '(sa voix sort du ciel) Le dernier point est fait. Voyez comme c\'est simple. Voyez comme c\'est calme.'),
      N('Ce n\'est pas calme. Des tours noires poussent dans chaque monde. Des colonnes de soldats descendent. Et quelque part, une cloche se met à sonner. Puis une corne de brume. Puis un BWAAAAH.'),
      D('jingle', '(à la radio, une voix très vieille) Nous avons reçu votre appel, voyageur. Nous étions seulement… un peu loin.'),
      D('fricadelle', '(à la radio) Biloute ! L\'Ch\'Nord il est là ! Tins bon min fieu, on arrive par tous les bouts !'),
      D('luminae', '(elle ne dit rien ; elle s\'essuie les yeux avec sa manche) Ils sont venus. Tous.', { fx: 'coeur' }),
    ]));
    cadrePerso(j, 1.9, .5);
    await $(parler([
      N('Devant eux, l\'armée. Derrière eux, une seconde de silence. Une seule.'),
      D('luminae', 'Tu sais à quoi je pense ? À la machine à laver. On l\'a laissée tourner. Le jour où on m\'a enlevée.'),
      H('…J\'ai étendu le linge.'), D('luminae', 'Mal ?'), H('Très mal.'),
      D('luminae', '(elle rit, le front contre le sien) Quand on rentre, je recommence tout. Et tu regardes.', { fx: 'coeur' }),
    ]));
    cadre(BAT.MONDES.length * 480, 300, 1, .5);
    toast('Chaque monde : casse la TOUR, tiens le CERCLE du drapeau.', '#35e0ff');
    await $(attendre(700)); toast('La carte en haut dit où ça chauffe. Séparez-vous ou restez groupés.', '#ffd83a');
  }
  cadre(null); cine(false); lacher(lu); BAT.brancher();
  const total = 6;
  if (R.ph < 3) {
    await BAT.conquerir($, total, async n => { if (n >= 4 && !R.nee) { R.nee = true; await mortDeNeegy($, lu); BAT.garder(); } });
    toast('Six mondes tiennent. Léon : « On décolle. Une minute. »', '#5df08a');
    await BAT.tenirJusquAuVaisseau($, 55);
    BAT.finirGuerre(); BAT.garder();
    const q = M.joueur, v = propDessine('vaisseau10', [Math.round(q.x), r2(M.temps)], { x: q.x, y: 0, brut: true, dy: 9000 });
    cine(true); figer(lu); cadre(q.x, 260, 1.02, 1); son('special'); M.secousse = 24;
    await $(attendre(2300)); await $(impact('LE VAISSEAU !', '#7ae8ff')); M.flash = .9; M.flashCouleur = '#7ae8ff';
    await $(parler([L('leon', '(à la radio) Désolé pour le retard. Il a fallu réveiller Marco.'), D('marco', '(au loin) C\'ÉTAIT UNE SIESTE TECHNIQUE.'), N('Les canons balaient la plaine. Les tours tombent l\'une après l\'autre. D\'un bout à l\'autre du patchwork, neuf drapeaux se lèvent.')]));
    retirer(v); cadre(null); cine(false); lacher(lu);
  } else BAT.finirGuerre();
  await gigaFlowser($, lu);
  R.m = null; R.nee = false; R.ph = 0;
  await $(sortieSalle($, 'Le palais est ouvert. Kael t\'attend ►'));
}
// Neegy revient. Trois secondes.
async function mortDeNeegy($, lu) {
  await $(pret('kael')); const h = M.joueur, b = M.salle.bornes, x = borne(h.x + 210, 420, BAT.LARGEUR - 500), y = Y(440);
  cine(true); figer(lu); calmer(); lu.x = h.x - 60; lu.y = h.y; h.y = Y(440); h.x = x - 210; h.face = 1;
  // les alliés du monde ne restent pas empilés sur le héros : ils reculent en ligne (ils reviendront seuls)
  lu.x = h.x - 84; lu.y = h.y - 26;
  M.pnjs.filter(p => p !== lu && !p.cache && Math.abs(p.x - x) < 620).forEach((p, k) => { p.x = h.x - 170 - k * 74; p.y = h.y + (k % 2 ? 34 : -38); p.face = 1; p.moving = false; });
  cadre(x - 60, 330, 1.45, 1);
  const ne = ajouterPnj({ ck: null, hd: hdDe(APPARENCES.neegy), x: x - 520, y, face: 1, nom: 'NEEGY', couleurNom: '#ffd83a' });
  const ka = ajouterPnj({ ...dessin('kael'), x: x + 150, y, face: -1, nom: 'KAEL UMBRA', couleurNom: VI, fx: 'aura10|' + VI }); ka.cache = true;
  await $(parler([N('D\'un coup, les soldats s\'écartent. Tous. Sans un ordre.')]));
  M.flash = .8; M.flashCouleur = VI; son('sixpaths'); onde(ka.x, ka.y, VI, 180, .6); ka.cache = false; M.secousse = 16; cadrePerso(ka, 1.8, .8);
  await $(parler([
    N('Il est là. En vrai. Il marche au milieu de la bataille comme on traverse son salon.'),
    D('kael', 'Quatre mondes. Vous m\'avez décousu quatre mondes. (il regarde sa main) Savez-vous combien de temps il faut pour bien coudre ?'),
    D('luminae', 'N\'approchez pas. Personne. (sa voix tremble) S\'il vous plaît.'),
  ]));
  cadre(x - 60, 330, 1.45, 1.4); ne.moving = true;
  await $(parler([L('neegy', '(il arrive en courant, couvert d\'or des pieds à la tête) KAEEEEL ! REGARDE-MOI ! JE NE SUIS PAS « À JETER » ! JE M\'APPELLE NEEGY !', { fx: 'choc' })]));
  // la course, puis le temps qui s'arrête
  const t0 = M.temps, x0 = ne.x; son('dash');
  await $(quand(() => { const k = Math.min(1, (M.temps - t0) / .85); ne.x = x0 + (ka.x - 70 - x0) * k; ne.moving = true; ne.walk += .5; if (Math.random() < .6) eclat(ne.x, ne.y + 40, '#ffd83a', 3, 200); return k >= 1; }));
  M.gel = .5; M.flash = 1; M.flashCouleur = '#ffffff'; await $(attendre(420));
  ka.x += 0; ka.throwPoseT = .8; son('perfect'); ne.cache = true; ne.nom = null;
  const tr = propDessine('tranches10', [Math.round(ne.x), Math.round(ne.y), r2(M.temps)], { x: ne.x, y: ne.y, brut: true });
  ralenti(.35, 1900); await $(attendre(250)); for (let i = 0; i < 5; i++) { eclat(ne.x, ne.y - 60 + i * 24, i % 2 ? '#ffffff' : '#ffd83a', 14, 420); }
  son('bigbounce'); M.secousse = 20; await $(attendre(1900));
  await $(parler([N('On n\'a pas vu le sabre. On n\'a entendu qu\'un seul bruit. Sept morceaux d\'or tombent dans la boue.')]));
  await $(impact('NAAAAAN !', RO)); await $(impact('NEEGYYYYYY !!!', RO));
  // LA RAGE, pour tout le monde
  for (const q of M.joueurs) { q.rageT = 90; onde(q.x, q.y, RO, 190, .7); eclat(q.x, q.y - 40, '#1a0a10', 26, 380); } M.flash = 1; M.flashCouleur = RO; M.secousse = 40; son('sixpaths'); cadrePerso(h, 2.1, 1.2);
  await $(attendre(1300));
  await $(parler([
    H('JE VAIS TE TUER. JE VAIS TE— LÂCHE-MOI ! LÂCHE-MOI !', { fx: 'choc' }),
    D('luminae', '(elle le tient à deux bras, de toutes ses forces, brûlée par l\'aura) Pas maintenant ! Regarde-moi ! PAS MAINTENANT ! Il t\'aurait coupé aussi vite !'),
  ])); cadrePerso(ka, 1.8, 1);
  await $(parler([
    D('kael', '(il essuie une poussière d\'or sur sa lame) Le 001. Je me souviens de lui. Il pleurait déjà, dans la cuve.'),
    D('kael', 'Venez au palais quand vous aurez fini de jouer à la guerre. J\'ai une place pour chacun de vous. (à toi) Même pour ce que tu es en train de devenir.'),
  ]));
  onde(ka.x, ka.y, VI, 200, .6); eclat(ka.x, ka.y - 50, VI, 30, 300); son('dash'); M.pnjs.splice(M.pnjs.indexOf(ka), 1); M.pnjs.splice(M.pnjs.indexOf(ne), 1);
  cadre(x - 90, 380, 1.6, .7);
  await $(parler([N('L\'aura noire s\'éteint, mais pas la colère. Dans la boue, tu ramasses une petite pièce d\'or. Elle est encore chaude.'), H('…On finit ça. Pour lui.')]));
  for (const q of M.joueurs) q.rageT = 0; retirer(tr); cadre(null); cine(false); lacher(lu); void b;
}
// Giga-Flowser : il tombe du ciel, et saute de monde en monde jusqu'au palais
async function gigaFlowser($, lu) {
  await $(pret('giga_flowser')); const h = M.joueur; figer(lu); cine(true);
  let i = borne(Math.floor(h.x / BAT.LM), 0, 8); if (i > 6) i = 6; const X = n => n * BAT.LM + 560;
  const e = boss('giga_flowser', 'GIGA-FLOWSER', 2500, { x: X(i), y: Y(400), rayon: 92 }); immobile(e); e.cache = true; e.z = 700; e.taille = 1;
  h.x = X(i) - 330; h.y = Y(450); h.face = 1; for (const q of M.joueurs) if (q !== h) { q.x = h.x - 40; q.y = h.y; q.tp = (q.tp || 0) + 1; }
  cadre(X(i) - 60, 280, 1.05, 1.4); const o = ajouterPnj({ cache: true, x: X(i), y: Y(400) }); void o;
  await $(parler([N('L\'ombre arrive avant lui. Elle couvre un monde entier.')]));
  const saut = async (x, y) => { // l'atterrissage : un cratère, tout le monde le sent
    danger($, x, y + 48, 150, 1.15, 24, VI, 'KABOUUUM !', 'sparte'); await $(attendre(500)); e.x = x; e.y = y; e.cache = false; e.invisible = false; const t0 = M.temps; await $(quand(() => { const k = Math.min(1, (M.temps - t0) / .6); e.z = 700 * (1 - k * k); return k >= 1; })); e.z = 0; M.secousse = 34; son('goal'); onde(x, y + 40, '#ffffff', 340, .6); onde(x, y + 40, VI, 240, .7); for (let k = 0; k < 5; k++) eclat(x - 120 + k * 60, y + 40, '#8a746a', 12, 380);
  };
  await saut(X(i), Y(400)); await $(impact('GIGA-FLOWSER', VI));
  await $(parler([D('giga', '(quatre voix dans la même gorge ; les lunettes cassées pendent à son cou) JE. SUIS. IMPRESSIONNANT. MAINTENANT.'), D('luminae', 'La puce l\'a poussé trop loin. Il ne s\'arrêtera pas tout seul !')]));
  cadre(null); cine(false); lacher(lu); M.boss = e; e.invuln = false; e.cd = 1.4; objectif('Arrête Giga-Flowser avant le palais !');
  let occupe = 0;
  const ia = (e, dt) => {
    if (!M.controle || e.stun > 0) return; const q = cibleProche(e); if (!q || M.temps < occupe) { e.dep = null; return; }
    if (Math.abs(q.x - e.x) > 760) { e.dep = null; return; }
    const n = vers(e, q, 92, 190), rage = e.vie < e.vieMax * .4; e.cd -= dt * cadence() * (rage ? 1.35 : 1); if (e.cd > 0) return; const r = Math.random(), a = e.x, dir = e.face;
    if (r < .27) { e.cd = 1.7; occupe = M.temps + 1.3; e.throwPoseT = 1.2; texteFlottant(e.x, e.y - 230, 'SOUFFLE NOIR !', VI, 24, { pop: 1.7 }); bande($, dir > 0 ? a + 40 : a - 620, pied(q) - 52, dir > 0 ? a + 620 : a - 40, pied(q) + 52, 1.1, 20, VI, '', 'flash', dir); }
    else if (r < .5) { e.cd = 2.2; occupe = M.temps + 1.7; texteFlottant(e.x, e.y - 230, 'SÉISME !', '#ffd83a', 24, { pop: 1.7 }); for (const [R0, d] of [[130, .8], [205, 1.35]]) danger($, a, pied(e), R0, d, 17, '#ffb02e', 'BOUM !', 'seisme'); }
    else if (r < .75) { e.cd = 1.7; e.throwPoseT = .7; texteFlottant(e.x, e.y - 230, 'ÉTOILES OBSCURES !', '#8a3ad0', 22, { pop: 1.7 }); const N1 = rage ? 12 : 9; for (let k = 0; k < N1; k++) { const an = k / N1 * TAU; tirEnnemi({ x: e.x, y: e.y - 40, vx: Math.cos(an) * 260, vy: Math.sin(an) * 200, degats: 12, r: 14, couleur: '#8a3ad0', forme: 'energie', vie: 3 }); } son('special'); }
    else { e.cd = 2; for (const q2 of vivants()) if (Math.abs(q2.x - e.x) < 700) for (let k = 0; k < (rage ? 3 : 2); k++) $(attendre(k * 380)).then(() => danger($, q2.x, pied(q2), 66, .95, 15, '#ff5ad8', 'MÉTÉORE !', 'meteore')).catch(() => { }); }
    void n;
  };
  e.ia = ia; const cibles = [...new Set([Math.min(9, i + Math.ceil((9 - i) / 2)), 9])]; if (i >= 8) cibles.shift();
  let k = 0;
  for (const n of cibles) {
    k++; const seuil = 1 - k / (cibles.length + 1);
    e.plancher = e.vieMax * seuil * .98;
    await $(quand(() => { barre(e, 'GIGA-FLOWSER', BAT.MONDES[i] ? BAT.MONDES[i].nom : ''); return e.vie <= e.vieMax * seuil; }));
    immobile(e); calmer(); texteFlottant(e.x, e.y - 230, 'IL SAUTE !', '#ffd83a', 28, { pop: 2 }); son('dash'); const t0 = M.temps; await $(quand(() => { const u = Math.min(1, (M.temps - t0) / .7); e.z = 700 * u * u; return u >= 1; }));
    i = n; e.x = X(n); objectif(n === 9 ? 'Il est devant le palais ! Suis-le ►' : 'Il a sauté vers ' + BAT.MONDES[n].nom + ' ! Suis-le ►');
    await $(quand(() => { barreBoss('GIGA-FLOWSER', e.vie / e.vieMax); return vivants().some(q => Math.abs(q.x - X(n)) < 640); }));
    await saut(X(n), Y(400)); e.invuln = false; e.ia = ia; e.cd = 1; objectif('Arrête Giga-Flowser !');
  }
  e.plancher = e.vieMax * .02;
  await $(quand(() => { barre(e, 'GIGA-FLOWSER', 'DEVANT LE PALAIS'); return e.vie <= e.vieMax * .025; }));
  defaiteBoss(e, 'GIGA-FLOWSER'); immobile(e); calmer(); barreBoss(null); M.boss = null; figer(lu); cine(true); cadrePerso(e, 1.3, .8);
  await $(parler([D('giga', '(il rapetisse ; il ramasse ses lunettes) …J\'étais… comment ?'), H('Impressionnant, Florian.'), D('giga', '(il sourit) Il a dit mon nom.'), N('La puce s\'allume. Il n\'est plus là. Elle l\'a rappelé, lui aussi, quelque part au-dessus du palais.')]));
  M.flash = .8; M.flashCouleur = VI; eclat(e.x, e.y - 60, VI, 40, 420); finir(e); cadre(null); cine(false); lacher(lu);
  for (const q of M.joueurs) if (!q.mort) q.vie = q.vieMax;
}

// ==========================================================================================
// 6. KAEL
// ==========================================================================================
// son aura : un second contour, de couleur, collé à lui (l'image du corps teintée, décalée tout autour)
let AT = null;
FX.aura10 = (g, e, t, avant) => {
  if (!avant || e.mort || e.cache) return;
  const c = String(e.fx).split('|')[1] || VI, W0 = 460, H0 = 420, X = Math.round((e.x - W0 / 2) / 2) * 2, Y0 = Math.round((e.y - H0 + 90) / 2) * 2;
  if (!AT) AT = [0, 1].map(() => Object.assign(document.createElement('canvas'), { width: W0, height: H0 }));
  // le corps, puis la même silhouette élargie ; on retire le corps : il ne reste que le contour,
  // et Kael garde ses couleurs même quand sept joueurs le tapent sans arrêt
  const q = AT[0].getContext('2d'), a = AT[1].getContext('2d');
  q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, W0, H0); q.imageSmoothingEnabled = false; q.save(); q.translate(-X, -Y0); const mt = g.getTransform(); echelleEcran(Math.hypot(mt.a, mt.b)); try { dessinerCorpsHD(q, e); } catch (x) { } echelleEcran(0); q.restore();
  a.globalCompositeOperation = 'source-over'; a.clearRect(0, 0, W0, H0); a.imageSmoothingEnabled = false;
  q.globalCompositeOperation = 'source-in';
  for (const [r, col, op] of [[6, ton(c, -.45), .6], [4, c, 1], [2, ton(c, .5), 1]]) { q.fillStyle = col; q.fillRect(0, 0, W0, H0); a.globalAlpha = op; for (let i = 0; i < 12; i++) { const an = i / 12 * TAU, rr = r + 1.2 * Math.sin(t * 9 + i * 2.1 + r); a.drawImage(AT[0], Math.round(Math.cos(an) * rr / 2) * 2, Math.round((Math.sin(an) * rr - (Math.sin(an) < 0 ? 2 : 0)) / 2) * 2); } }
  a.globalAlpha = 1; a.globalCompositeOperation = 'destination-out'; a.drawImage(AT[0], 0, 0);
  g.save(); g.imageSmoothingEnabled = false; g.drawImage(AT[1], X, Y0);
  for (let i = 0; i < 12; i++) { const p = (t * .8 + i / 12) % 1; g.globalAlpha = 1 - p; PP(g, e.x + Math.sin(i * 5.1) * 52, e.y + 44 - p * 150, 4 - p * 2, 8 - p * 4, i % 3 ? c : ton(c, .6)); }
  g.restore();
};
// les zones d'ombre : tout le sol brûle, sauf les ronds de lumière
SALLES.vide10.peint = {
  sol(g, X, t) {
    const o = X.omb; if (!o) return; const k = borne((t - o.t0) / o.d, 0, 1), u = t - o.t0 - o.d; if (u > .5) return;
    g.save(); g.beginPath(); g.rect(-20, 306, 1000, 320); for (const [x, y, r] of o.c) { g.moveTo(x + r, y); g.ellipse(x, y, r, r * .45, 0, 0, TAU); } g.clip('evenodd');
    g.globalAlpha = u > 0 ? .9 * (1 - u * 2) : .2 + .5 * k; g.fillStyle = u > 0 ? '#c890ff' : '#0a0412'; g.fillRect(-20, 306, 1000, 320);
    if (u < 0) for (let i = 0; i < 70; i++) { const p = (t * .7 + i * .137) % 1; g.globalAlpha = k * (1 - p); PP(g, (i * 137) % 960, 312 + (i * 71) % 280 - p * 34, 4, 8, i % 3 ? '#4a1f7a' : VI); } g.restore();
    for (const [x, y, r] of o.c) { g.globalAlpha = .28; ovaleP(g, x, y, r, r * .45, '#fff2b0'); g.globalAlpha = 1; for (let i = 0; i < 40; i++) { const a = i / 40 * TAU; PP(g, x + Math.cos(a) * r - 3, y + Math.sin(a) * r * .45 - 2, 6, 4, (i + Math.floor(t * 8)) % 3 ? '#ffe58a' : '#ffffff'); } } g.globalAlpha = 1;
  },
  dessus(g, X, t) { // le bouclier-disque quand il vole
    const b = X.bou; if (!b) return; for (let i = 5; i >= 0; i--) { g.globalAlpha = i ? .12 * (6 - i) : 1; const x = b[0] - b[2] * i * 9, y = b[1] - b[3] * i * 9, s = Math.abs(Math.cos(t * 16)) * .5 + .5; ovaleP(g, x, y, 36, 32 * s, i ? VI : '#0c0a12'); if (!i) { ovaleP(g, x, y, 33, 29 * s, '#3d3350'); ovaleP(g, x - 3, y - 3 * s, 27, 22 * s, '#8478a0'); ovaleP(g, x, y, 20, 17 * s, '#241d30'); ovaleP(g, x, y, 14, 12 * s, VI); ovaleP(g, x, y, 5, 5 * s, '#ffffff'); } } g.globalAlpha = 1;
  },
};
const REP_KAEL = { t: 0, torse: false };
async function vide10($, match) {
  const S = SALLES.vide10; await $(pret('kael')); prechargerPerso('kael_torse'); prechargerHD(['umbra_etoiles']);
  const direct = REP_KAEL.t && performance.now() - REP_KAEL.t < 900000; if (!direct) REP_KAEL.torse = false;
  let j = entrerSalle(S), lu = appelerLuminae(j), e = boss('kael', 'KAEL UMBRA', 2700, { x: 690, y: Y(400), rayon: 46, fx: 'aura10|' + VI }); immobile(e); objectif('');
  cine(true); await $(fondu(false));
  if (!direct) {
    titreSalle(S.titre, S.sous); cadre(480, 300, 1, .4);
    await $(parler([
      N('Il n\'y a plus de palais. Il n\'y a plus de ciel. Le patchwork s\'effiloche dans un vide couleur d\'orage : un beffroi à l\'envers, une cloche fendue, une rue qui ne mène nulle part.'),
      N('Au milieu, un trône. Vide. Il est debout à côté.'),
    ])); cadrePerso(e, 1.7, .6);
    await $(parler([
      D('kael', 'Regardez ce que vous avez fait. C\'était fini. C\'était parfait. Et vous avez tiré sur le fil.'),
      D('luminae', 'Papa.'), N('Le mot reste suspendu. Quelque chose bouge dans son visage. Puis plus rien.'),
      D('kael', 'Ne m\'appelle pas ainsi. Celui-là suppliait. À genoux, dans les cendres, il demandait à qui voudrait bien l\'entendre de lui rendre une seule heure. Personne n\'a répondu. J\'ai compris ce jour-là qu\'il n\'y avait personne au-dessus de moi.'),
      D('kael', 'On me dit fou. Un fou se trompe. Moi, j\'ai recousu neuf mondes à la main. Lequel de vos dieux en a fait autant ?'),
      H('Tu as tué Neegy.'), D('kael', '…Qui ?', { fx: 'zoom' }),
      D('kael', 'Je fus champion, autrefois. Le disque ne ment pas. (un disque noir s\'allume dans sa main) Un seul point. Si tu le gagnes, tu m\'auras au moins appris quelque chose.'),
    ])); await $(fondu(true));
    const gagne = await $(match());
    REP_KAEL.t = performance.now();
    j = entrerSalle(S); lu = appelerLuminae(j); e = boss('kael', 'KAEL UMBRA', 2700, { x: 640, y: Y(400), rayon: 46, fx: 'aura10|' + VI }); immobile(e); cine(true); cadrePerso(e, 1.6, 9); await $(fondu(false));
    await $(parler(gagne ? [N('Le disque passe. Le point est pour toi. Pour la première fois, Kael regarde ses mains sans comprendre.'), D('kael', 'Bien joué. (il s\'incline, très bas) Vraiment. Bien. Joué.')]
      : [N('Le disque passe. Le point est pour lui. Il ne sourit même pas.'), D('kael', 'Tu vois. Il n\'y a personne au-dessus de moi. (il te tend la main) Relève-toi.')]));
    M.gel = .3; M.flash = 1; M.flashCouleur = VI; son('perfect'); e.throwPoseT = .5; for (const q of vivants()) { q.invulT = 0; blesserJoueur(12, e, q); }
    await $(impact('TRAÎTRE !', RO)); await $(parler([D('luminae', 'Il ne sait plus perdre. Il ne sait plus gagner non plus. RECULE !')]));
  } else await $(parler([D('kael', 'Encore debout. (il penche la tête) Je commence à voir ce qu\'elle te trouve.')]));
  cadre(null); cine(false); lacher(lu); M.boss = e; e.invuln = false; objectif('Bats Kael Umbra !');

  // ---- LES PATTERNS ----
  const b = S.bornes; let occupe = 0, dernier = '', bouc = null, torse = false, ph = 1;
  const cri = (t, c = VI) => texteFlottant(e.x, e.y - 165, t, c, 22, { pop: 1.7 });
  const col = () => ph === 1 ? VI : ph === 2 ? RO : '#3a1a4a';
  const P = {
    // les disques qui rebondissent : leurs angles se lisent
    disques() { cri('LE DISQUE NE MENT PAS'); const n = ph + 1 + (torse ? 1 : 0), q = cibleProche(e), a0 = Math.atan2(q.y - e.y, q.x - e.x); e.throwPoseT = .5; son('throw'); for (let i = 0; i < n; i++) { const a = a0 + (i - (n - 1) / 2) * .5, p = tirEnnemi({ x: e.x, y: e.y - 20, vx: Math.cos(a) * 340, vy: Math.sin(a) * 340, degats: 13, r: 15, couleur: ton(col(), .2), vie: 5.5 }); p.reb = 4 + ph; } return 1.6; },
    // le combo au sabre : trois temps, le dernier plus lent (la fenêtre pour esquiver)
    combo() { const q = cibleProche(e), pas = torse ? [.55, .42, .42, .85] : [.62, .5, .9]; let t = 0; cri(torse ? 'QUATRE POINTS DE SUTURE' : 'TROIS POINTS DE SUTURE'); pas.forEach((d, i) => { $(attendre(t * 1000)).then(() => { if (e.invuln) return; const f = q.x >= e.x ? 1 : -1, fin = i === pas.length - 1; e.face = f; e.throwPoseT = d; const dx = borne(q.x - e.x - f * 110, -210, 210); e.x = borne(e.x + dx * .8, b[0], b[2]); e.y = borne(e.y + (q.y - e.y) * .8, b[1], b[3]); son('dash'); const L0 = fin ? 400 : 270, x0 = f > 0 ? e.x - 40 : e.x - L0, x1 = f > 0 ? e.x + L0 : e.x + 40; bande($, x0, pied(e) - (fin ? 54 : 34), x1, pied(e) + (fin ? 54 : 34), d, fin ? 21 : 13, fin ? RO : VI, fin ? 'TRANCHÉ !' : '', 'susano', f); }).catch(() => { }); t += d; }); return t + .9; },
    // le bouclier lancé : il part, il s'arrête, il revient par un autre chemin
    bouclier() { if (bouc) return .3; const q = cibleProche(e); cri('TIENS.'); e.throwPoseT = .5; son('throw'); const a = Math.atan2(q.y - e.y, q.x - e.x); bouc = { x: e.x, y: e.y, vx: Math.cos(a) * 640, vy: Math.sin(a) * 640, t: .95, n: ph + 1, touche: 0 }; return 1.2; },
    // l'ombre : le sol brûle, on court vers la lumière
    ombre() { cri('ÉTEIGNEZ-VOUS', '#ffe58a'); const n = Math.max(1, 3 - (torse ? 1 : 0)), c = []; for (let i = 0; i < n; i++) c.push([Math.round(150 + (i + .5) * 660 / n + (Math.random() - .5) * 120), Math.round(370 + Math.random() * 170), torse ? 84 : 98]); const d = torse ? 1.9 : 2.3; M.X.omb = { t0: r2(M.temps), d, c }; son('sixpaths'); objectif('Va dans la LUMIÈRE !'); $(attendre(d * 1000)).then(() => { M.secousse = 22; son('special'); for (const q of vivants()) if (!c.some(([x, y, r]) => ((q.x - x) / (r + 8)) ** 2 + ((pied(q) - y) / ((r + 8) * .45)) ** 2 < 1)) blesserJoueur(24, e, q); objectif('Bats Kael Umbra !'); }).catch(() => { }); return d + .5; },
    // la copie : ton dernier pouvoir, retourné contre toi
    copie() { const id = M.dernierPouv || pris(['susano', 'cloche', 'machine', 'lapins', 'or', 'soleil']), q = cibleProche(e), nom = { susano: 'TON SUSANO', cloche: 'TA CLOCHE', machine: 'TON JACKPOT', lapins: 'TES LAPINS', or: 'TON OR', rollers: 'TES ROLLERS' }[id] || 'TA LUMIÈRE'; cri('JE COPIE ' + nom, '#ffd83a'); son('special');
      if (id === 'susano') { bande($, q.x - 95, b[1] + 48, q.x + 95, b[3] + 48, 1.2, 21, '#ff7fd0', 'TRANCHÉ !', 'susano'); return 1.7; }
      if (id === 'cloche') { for (const [r, d] of [[110, .8], [190, 1.3], [270, 1.8]]) danger($, e.x, pied(e), r, d, 15, '#ffd83a', 'DONG !', 'cloche'); return 2.3; }
      if (id === 'machine') { for (let i = 0; i < 7; i++) $(attendre(i * 190)).then(() => danger($, 100 + i * 127, 340 + (i * 137) % 230, 66, .9, 14, '#ff3a6a', '7', 'bombe')).catch(() => { }); return 2.2; }
      if (id === 'lapins') { for (let i = 0; i < 6; i++) $(attendre(i * 230)).then(() => { const v = pris(vivants()); if (v) danger($, v.x + (Math.random() - .5) * 90, pied(v), 58, .85, 12, '#ff9ac8', 'BWAAAH !', 'meteore'); }).catch(() => { }); return 2; }
      if (id === 'or') { for (const v of vivants()) danger($, v.x, pied(v), 70, 1, 16, '#ffd83a', 'EN OR !', 'seisme'); return 1.5; }
      if (id === 'rollers') { const f = q.x >= e.x ? 1 : -1; bande($, b[0], pied(q) - 40, b[2], pied(q) + 40, .85, 17, '#b76cff', 'CHARGE !', 'charge', f).then(() => { if (!e.invuln) { e.x = f > 0 ? b[2] - 60 : b[0] + 60; e.y = q.y; } }); return 1.7; }
      rayon($, pied(q), 46, 1.1, 18, '#ffb02e', '', 'flash', q.x >= e.x ? 1 : -1); return 1.7; },
    // torse nu : il disparaît, et le sabre arrive de partout
    couture() { cri('JE VOUS RECOUDS', RO); const n = 5; for (let i = 0; i < n; i++) $(attendre(i * 330)).then(() => { const v = pris(vivants()); if (!v) return; if (i % 2) bande($, v.x - 42, b[1] + 48, v.x + 42, b[3] + 48, .75, 15, VI, '', 'susano'); else rayon($, pied(v), 24, .75, 15, RO, '', 'susano', 1); }).catch(() => { }); return n * .33 + 1; },
  };
  const LISTE = () => ['disques', 'combo', 'combo', 'bouclier', ...(ph > 1 ? ['ombre', 'copie'] : []), ...(torse ? ['couture', 'couture'] : [])];
  const ia = (e, dt) => {
    // les disques rebondissent, le bouclier vit sa vie
    for (const p of M.projectiles) if (p.reb > 0 && !p.mort) { const y0 = b[1] - 8, y1 = b[3] + 20; if (p.x < b[0] - 14 && p.vx < 0 || p.x > b[2] + 14 && p.vx > 0) { p.vx *= -1; p.reb--; son('wall'); eclat(p.x, p.y, VI, 5, 160); } if (p.y < y0 && p.vy < 0 || p.y > y1 && p.vy > 0) { p.vy *= -1; p.reb--; son('wall'); eclat(p.x, p.y, VI, 5, 160); } if (p.reb <= 0) p.vie = Math.min(p.vie, .6); }
    if (bouc) {
      const c = bouc; c.t -= dt; c.touche -= dt; c.x += c.vx * dt; c.y += c.vy * dt; if (c.x < b[0] || c.x > b[2]) { c.vx *= -1; c.x = borne(c.x, b[0], b[2]); son('wall'); } if (c.y < b[1] || c.y > b[3]) { c.vy *= -1; c.y = borne(c.y, b[1], b[3]); son('wall'); }
      if (c.touche <= 0) for (const q of vivants()) if (Math.hypot(q.x - c.x, q.y - c.y) < 46) { blesserJoueur(15, c, q); c.touche = .3; }
      if (c.t <= 0) { c.n--; const q = c.n > 0 ? pris(vivants()) : e; if (!q) { bouc = null; } else { const a = Math.atan2(q.y - c.y, q.x - c.x); c.vx = Math.cos(a) * 640; c.vy = Math.sin(a) * 640; c.t = c.n > 0 ? .85 : Math.hypot(q.x - c.x, q.y - c.y) / 640; if (c.n < 0) { bouc = null; son('catch'); } } }
      M.X.bou = bouc ? [Math.round(bouc.x), Math.round(bouc.y - 14), r2(bouc.vx / 640), r2(bouc.vy / 640)] : null;
    } else if (M.X.bou) M.X.bou = null;
    e.x = borne(e.x, 130, 830);      // jamais à moitié hors de l'écran, même poussé par sept joueurs
    if (!M.controle || e.stun > 0) return; const q = cibleProche(e); if (!q) return;
    if (M.temps < occupe) { e.dep = null; return; }
    vers(e, q, torse ? 165 : 120, 150); e.cd -= dt * cadence(); if (e.cd > 0) return;
    const l = LISTE().filter(k => k !== dernier), k = pris(l); dernier = k; e.dep = null; occupe = M.temps + P[k](); e.cd = torse ? .35 : ph === 2 ? .55 : .8;
  };
  e.ia = ia; e.cd = 1;
  const pause = () => { immobile(e); calmer(); bouc = null; M.X.bou = null; M.X.omb = null; };
  const insulte = async (lignes, s) => { pause(); cine(true); figer(lu); cadrePerso(e, 1.8, .9); await $(parler(lignes)); for (const q of M.joueurs) { q.rageT = s; onde(q.x, q.y, RO, 170, .6); eclat(q.x, q.y - 40, '#1a0a10', 22, 340); } M.flash = .9; M.flashCouleur = RO; M.secousse = 28; son('sixpaths'); cadrePerso(M.joueur, 1.9, 1.2); await $(impact('LA RAGE', RO)); cadre(null); cine(false); lacher(lu); toast('Dégâts ×2 pendant ' + s + ' secondes !', RO); e.invuln = false; e.ia = ia; occupe = M.temps + .8; };
  if (!REP_KAEL.torse) {
    e.plancher = e.vieMax * .02;
    await $(quand(() => { barre(e, 'KAEL UMBRA', 'LE CHAMPION'); return e.vie <= e.vieMax * .66; }));
    ph = 2; e.fx = 'aura10|' + RO; phaseBoss(e, 'ASSEZ.'); toast('Il copie ton dernier pouvoir. Et quand le sol noircit : dans la lumière !', RO);
    await $(quand(() => { barre(e, 'KAEL UMBRA', 'LE ROI'); return e.vie <= e.vieMax * .36; }));
    await insulte([D('kael', 'Je me souviens, maintenant. Celui en or. Le raté. (il goûte le mot) Il a crié son nom en courant vers moi. Comme si un nom suffisait.'), D('kael', 'Il était faible. Il est mort faible. C\'est tout ce qu\'il avait de toi.'), H('…', { fx: 'choc' })], 14);
    await $(quand(() => { barre(e, 'KAEL UMBRA', 'LE ROI'); return e.vie <= e.vieMax * .025; }));
    defaiteBoss(e, 'KAEL UMBRA'); await $(attendre(1200));
  }
  // TORSE NU
  await $(pret('kael_torse')); pause(); nettoyer(); cine(true); figer(lu); cadrePerso(e, 1.7, .8);
  if (!REP_KAEL.torse) await $(parler([N('Il met un genou à terre. Une seconde. Puis il attrape sa tunique, et l\'arrache comme on arrache un pansement.'), N('Sur sa poitrine, une fissure de lumière : la nuit où son monde est tombé. Tout autour, des puces. Des dizaines. Elles clignotent. Il se les est posées lui-même.'), D('kael', 'Vous croyiez que je faisais ça aux autres sans l\'avoir fait à moi ?')]));
  Object.assign(e, dessin('kael_torse')); e.fx = 'aura10|#2a1038'; e.vie = e.vieMax * .85; torse = true; ph = 3; REP_KAEL.torse = true; REP_KAEL.t = performance.now(); M.flash = 1; M.flashCouleur = '#14041e'; M.secousse = 32; son('sixpaths'); onde(e.x, e.y, '#ffffff', 280, .7);
  await $(impact('LE ROI SANS MONDE', RO)); toast('✔ Point de reprise', '#5df08a'); cadre(null); cine(false); lacher(lu); e.invuln = false; e.ia = ia; e.cd = .8; occupe = 0; e.plancher = e.vieMax * .02;
  await $(quand(() => { barre(e, 'KAEL UMBRA', 'SANS MONDE'); return e.vie <= e.vieMax * .4; }));
  await insulte([D('kael', '(il rit, sans joie) Encore lui, dans tes yeux. Tu te bats pour une statue en morceaux !'), H('IL S\'APPELAIT NEEGY !', { fx: 'choc' })], 18);
  await $(quand(() => { barre(e, 'KAEL UMBRA', 'SANS MONDE'); return e.vie <= e.vieMax * .025; }));
  // LES PUCES
  defaiteBoss(e, 'KAEL UMBRA'); pause(); nettoyer(); barreBoss(null); M.boss = null; figer(lu); for (const q of M.joueurs) q.rageT = 0; await $(attendre(1200)); cine(true); cadrePerso(e, 1.7, .8);
  await $(parler([
    D('kael', '(à genoux ; il ne regarde plus personne) J\'ai demandé une heure. Une seule heure.'), D('luminae', '(elle fait un pas) Papa. Je suis là. C\'est fini.'),
    N('Il lève la tête. Il la voit. Il tend la main vers elle. Et sa main se referme.'), D('kael', 'Non. Rien ne finit. Je l\'ai interdit.', { fx: 'zoom' }),
  ]));
  E6().puces = 1; M.flash = 1; M.flashCouleur = VI; son('sixpaths'); M.secousse = 40; cadre(480, 260, 1, .8);
  for (let i = 0; i < 12; i++) $(attendre(i * 110)).then(() => { const a = Math.random() * TAU, x = e.x + Math.cos(a) * 400, y = 300 + Math.sin(a) * 220; onde(x, y, VI, 60, .4); eclat(x, y, VI, 14, 300); son('coCran'); }).catch(() => { });
  await $(parler([N('Partout, dans les neuf mondes, les puces s\'allument en même temps. Mordicus. Kyubi-Smasher. Mikratos. Flowser. Le capitaine et tout son équipage. Tous s\'arrêtent. Tous s\'élèvent.'), N('Et tous tombent sur lui.')]));
  await $(impact('FUSION TOTALE', VI)); REP_KAEL.t = 0; REP_KAEL.torse = false; finir(e); await $(fondu(true)); cadre(null);
}
const E6 = () => ETAT(D6);

// ==========================================================================================
// 7. LES ÉTOILES — les géants
// ==========================================================================================
const REP_GEANT = { t: 0, ph: 1 };
async function etoiles10($) {
  const S = SALLES.etoiles10, direct = REP_GEANT.t && performance.now() - REP_GEANT.t < 900000; if (!direct) REP_GEANT.ph = 1;
  await $(GEA.chargerGeants()); const j = entrerSalle(S); objectif('');
  cine(true); GEA.ouvrirCombat({ phase: REP_GEANT.ph }); const X = M.X;
  if (!direct) {
    X.sz = 1; X.k.x = 480; X.k.a = 'rugissement'; X.k.t0 = r2(M.temps); cadre(480, 380, 1.5, 9); await $(fondu(false)); M.secousse = 36; son('goal'); titreSalle(S.titre, S.sous);
    await $(attendre(1500)); X.k.a = 'attente'; cadre(480, 300, 1, .5);
    await $(parler([
      N('Il est plus haut que les mondes. La gueule de Giga-Flowser. Le croc du capitaine. L\'œil de Kyubi, les chaînes de Mikratos, les sceaux d\'Exodia. Et au milieu de la poitrine, des cheveux d\'argent. Kael.'),
      L('leon', '(à la radio) Le vaisseau a une forme de combat. Je l\'ai trouvée en réparant. Mais il faut une énergie qu\'on n\'a pas. Même pas à nous tous.'),
      N('Luminae regarde ses mains. Elles brillent. Elles ont toujours brillé.'),
      D('luminae', 'Lumen. Ma ville. « La lumière qui ne s\'éteint pas. » (un petit rire) J\'ai toujours cru que c\'était une chanson.'),
      H('Non. Non, on trouve autre chose. LUMINAE.'),
      D('luminae', '(elle lui remet une mèche en place) Tu étendras le linge à l\'endroit, cette fois.', { fx: 'coeur' }),
      D('luminae', 'Et arrête de faire cette tête. Je ne pars pas. Je conduis.'),
    ]));
    M.flash = 1; M.flashCouleur = '#fff6c8'; son('perfect'); await $(attendre(500)); await $(fondu(true));
    X.sz = 0; X.z.x = 240; X.k.x = 730; X.z.a = 'garde_pose'; X.z.t0 = r2(M.temps); cadre(240, 390, 1.8, 9); await $(fondu(false)); M.flash = 1; M.flashCouleur = '#ffe58a'; M.secousse = 30; son('special');
    await $(attendre(900)); await $(impact('SWAG FRISBEE ZORD', '#35e0ff')); X.z.a = 'attente'; cadre(730, 380, 1.6, .8); X.k.a = 'rugissement'; X.k.t0 = r2(M.temps); M.secousse = 34; son('goal');
    await $(parler([D('kael', '(au milieu du monstre, il a vu la lumière ; il hurle) RENDEZ-LA-MOI ! RENDEZ-MOI MA FILLE !', { fx: 'choc' }), N('Pour la première fois depuis longtemps, c\'est un père qui crie.')])); X.k.a = 'attente';
  } else { cadre(480, 330, 1.05, 9); await $(fondu(false)); }
  cadre(null); cine(false); objectif('Abats le kaiju !');
  const maj = ajouterPnj({ cache: true, x: 480, y: 300 }); let perdu = false;
  maj.maj = (_, dt) => { GEA.majCombat(dt); const s = GEA.etatCombat(); if (s && s.vieZ <= 0 && !perdu && X.m === 'duel') { perdu = true; X.m = 'pause'; for (const q of M.joueurs) q.vie = 0, q.mort = true; if (M.surMort) M.surMort(); } };
  const s = GEA.etatCombat(), jauge = nom => { barreBoss('LE KAIJU · ' + nom, s.vieK / s.vieKMax); };
  const etape = async (seuil, nom) => $(quand(() => { jauge(nom); return s.vieK <= s.vieKMax * seuil; }));
  const palier = async (n, titre, lignes) => { X.ph = n; X.P = []; REP_GEANT.ph = n; REP_GEANT.t = performance.now(); X.m = 'pause'; X.k.a = 'rugissement'; X.k.t0 = r2(M.temps); cine(true); cadre(X.k.x - 20, 380, 1.6, 1); M.secousse = 34; son('goal'); await $(impact(titre, VI)); await $(parler(lignes)); X.k.a = 'attente'; s.vieZ = Math.min(s.vieZMax, s.vieZ + s.vieZMax * .4); cadre(null); cine(false); X.m = 'duel'; toast('✔ Point de reprise', '#5df08a'); };
  if (REP_GEANT.ph < 2) { await etape(.66, 'LA BÊTE'); await palier(2, 'IL SE SOUVIENT', [N('Les visages bougent sous sa peau. Rylo. Kyubi. Mikratos. Chacun lui rend son attaque.')]); }
  if (REP_GEANT.ph < 3) { await etape(.33, 'LES PUCÉS'); await palier(3, 'EXODIA S\'ÉVEILLE', [D('luminae', '(une voix claire, dans tout le cockpit) Je suis là. Je tiens. Finissez-le.')]); }
  await etape(0, 'LA FIN DE TOUT');
  // LE COUP FINAL
  X.m = 'pause'; X.P = []; X.F = []; barreBoss(null); cine(true); X.k.a = 'touche'; X.k.t0 = r2(M.temps); cadre(X.k.x, 390, 1.6, .9); M.gel = .2;
  await $(parler([D('kael', 'Je suis… tous les mondes… Vous ne pouvez pas… me lâcher…'), H('Neegy. Luminae. Tout le monde. AVEC MOI !', { fx: 'choc' })]));
  X.z.a = 'final'; X.z.t0 = r2(M.temps); X.ch = 0; X.m = 'charge'; cadre(null); cine(false); objectif('MARTÈLE !');
  await $(quand(() => X.ch >= 1)); X.m = 'tire'; cine(true); objectif('');
  cadre(480, 320, 1.12, 2); X.z.t0 = r2(M.temps - 20 / 12); ralenti(.4, 900); await $(attendre(700)); X.lum = r2(M.temps); M.flash = 1; M.flashCouleur = '#ffffff'; M.secousse = 40; son('special'); await $(impact('POUR EUX', '#ffe58a'));
  await $(attendre(300)); X.k.a = 'touche'; X.k.t0 = r2(M.temps); X.m = 'poussiere'; M.flash = 1; M.flashCouleur = '#fff6c8'; M.secousse = 46; son('goal'); cadre(X.k.x - 40, 380, 1.5, .7);
  await $(attendre(1500));
  await $(parler([N('Le disque ne le coupe pas. Il l\'éclaire. Les boss s\'en vont un par un, comme des lampions qu\'on lâche.'), D('kael', '(il n\'est plus grand ; il n\'est plus rien qu\'un homme, au milieu de la lumière) …Il fait jour ?'), N('Puis il n\'y a plus personne pour répondre.')]));
  X.m = 'fini'; X.lum = 0; REP_GEANT.t = 0; REP_GEANT.ph = 1; await $(fondu(true)); cadre(null); void j;
}
async function fin($, entrerVaisseau) {
  cine(true); for (const q of M.joueurs) donner(q, { credits: 300 });
  cadre(480, 280, 1.1, .4); if (M.X) { M.X.lum = 0; M.X.m = 'fini'; if (M.X.z) { M.X.z.x = 480; M.X.z.a = 'attente'; } }
  await $(fondu(false));
  await $(parler([
    N('Les coutures lâchent, une par une, sans bruit. Aeropolis rentre chez elle. L\'île aussi, en criant BWAAAH. Neuf mondes, chacun à sa place, avec leurs bords et leurs adieux.'),
    H('Luminae ?'), N('Rien. Puis, sur le tableau de bord, une petite lumière dorée. Elle s\'allume. Elle s\'éteint. Deux fois.'), H('(il pose la main dessus) …D\'accord. Tu conduis.', { fx: 'coeur' }),
  ]));
  await $(fondu(true)); await $(entrerVaisseau(true)); GEA.oublierGeants();
}
// Chaque salle attend son décor (écran noir, quatre secondes au plus) et prépare celui d'après
const SUITE = { ouverture: ['umbra_crash', 'umbra_parade'], parade10: ['umbra_parade', 'umbra_usine'], usine10: ['umbra_usine', 'umbra_chaine'], chaine10: ['umbra_chaine', 'umbra_forge'], forge10: ['umbra_forge', 'patchwork'], patchwork: ['patchwork', 'umbra_vide'], vide10: ['umbra_vide', 'umbra_etoiles'], etoiles10: ['umbra_etoiles'] };
const avecDecor = (id, f) => async ($, ...a) => {
  const l = SUITE[id]; if (l) { prechargerHD(id === 'patchwork' ? [...l, ...BAT.DECORS.slice(0, 2)] : l); for (let i = 0; i < 40 && !decorHDPret(l[0]); i++) await $(new Promise(r => setTimeout(r, 100))); }
  return f($, ...a);
};
export const SCRIPTS = Object.fromEntries(Object.entries({ ouverture, parade10, usine10, chaine10, forge10, patchwork, vide10, etoiles10, fin }).map(([id, f]) => [id, avecDecor(id, f)]));
export const DEBLOCAGES = {};
void faceDe; void ajouterProp;
