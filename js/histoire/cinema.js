// ---------------------------------------------------------------------------
// LA MISE EN SCÈNE DU MODE HISTOIRE : les outils des cinématiques.
//
//  - cadre(x, y, z, vitesse) : la caméra quitte le joueur et va cadrer un point
//    (un plan large, un gros plan, un travelling si on enchaîne) ; cadre(null)
//    rend la main à la caméra normale.
//  - carton(nom) : la carte d'entrée d'un boss (image figée, nom en grand, une
//    phrase qui le résume). Appelée toute seule par barreBoss la première fois
//    qu'un boss connu apparaît dans une salle.
//  - carteChapitre(n) : la grande carte d'ouverture d'un chapitre.
//  - impact(texte) : un coup qui claque (flash, gel d'image, gros texte).
//  - onomato(texte, x, y) : une onomatopée de BD dans le monde.
//  - ralenti(k, ms) : le temps ralentit un moment.
// ---------------------------------------------------------------------------
import { M, texteFlottant, eclat, onde, CINE_HOOKS } from './moteur.js';
import { racineHistoire, el, echapper, attendre, UI_HOOKS, DIFFUSER } from './ui.js';
import { sfx } from '../audio/audio.js';

// ---- La caméra de cinéma -------------------------------------------------------------
export function cadre(x, y, z = 1.3, vitesse = 1) {
  if (x === null || x === undefined) { M.cam.plan = null; return; }
  M.cam.plan = { x, y, z, v: vitesse };
}
// cadrer un perso (il peut bouger : la caméra le suit)
export function cadrePerso(p, z = 1.5, vitesse = 1) { M.cam.plan = { p, z, v: vitesse }; }

// ---- Le temps -------------------------------------------------------------------------
export function ralenti(k = .25, ms = 900) { M.ralenti = { k, fin: performance.now() + ms }; }

// ---- Les cartes de boss -----------------------------------------------------------------
// Une phrase pour chaque boss : ce qu'on retient de lui avant de le taper.
export const CARTONS = {
  'LE CHAR DE KAEL': { sous: 'La fête est obligatoire.', c: '#ff5ad8' },
  'FLOWSER': { sous: 'Un roi, un clone psychique. Et Florian.', c: '#b45cff' },
  'GIGA-FLOWSER': { sous: 'Impressionnant. Enfin.', c: '#b45cff' },
  'KAEL UMBRA': { sous: 'Neuf mondes à ses pieds. Personne au-dessus.', c: '#b45cff' },
  'GROS TONY': { sous: 'Gros bras du gang. Cerveau en option.', c: '#4a7aff' },
  'NEEGY': { sous: 'Patron d\'Aeropolis. Doré jusqu\'à l\'âme.', c: '#ffd83a' },
  'L\'GÉANT GAYANT': { sous: 'Six mètres d\'osier et de rancune.', c: '#c8a060' },
  'GARDIEN DE LA BIÈRE': { sous: 'Il a jamais perdu une tournée. Jamais.', c: '#f0a020' },
  'GARDIEN DU VAFC': { sous: 'Supporter éternel. Arbitre de rien.', c: '#d8262c' },
  'GARDIEN DU MAROILLES': { sous: 'On le sent avant de le voir.', c: '#e88a34' },
  'GARDIEN ÉTERNEL DE LA FRICADELLE': { sous: 'Le plus fort du Ch\'Nord. Le plus triste aussi.', c: '#ff7fd0' },
  'LAPIN BARBE-À-PAPA': { sous: 'BWAAAH. (Collant.)', c: '#ff9ac8' },
  'LE LAPIN-ROI': { sous: 'Roi de l\'île. Roi des toilettes. Roi de rien.', c: '#ffd83a' },
  'MORDICUS': { sous: 'Blaireau du Shimmer. Quatre mètres. Aucune limite.', c: '#a050ff' },
  'LA CHEFFE RAKKOR': { sous: 'Guerrière du Targon. Célibataire.', c: '#e0b040' },
  'DUCOE BUE': { sous: 'Singe savant. Voleur de corps. Ingénieur diplômé.', c: '#7a3aa0' },
  'LE RECRUTEUR': { sous: 'Il recrute pour Kirkito. Contrat à vie, salaire à jamais.', c: '#6a7088' },
  'LE MAJORDOME': { sous: 'Sert le thé. Sert les coups. Toujours poli.', c: '#c9ccd4' },
  'CAPITAINE SANS-VISAGE': { sous: 'Pas de visage. Pas de pitié. Pas de nom.', c: '#8a5ad0' },
  'LAPIN MAÎTRE-NAGEUR': { sous: 'Interdit de courir au bord du bassin. BWAH.', c: '#35b0ff' },
  'LE PÈRE NOËL': { sous: 'Patron du Pôle. Les lutins le détestent.', c: '#e5384f' },
  'YUKI': { sous: 'Chien maudit. Un humain dort dedans.', c: '#9fe8ff' },
  'JINGLE BELLS': { sous: 'Chevalier de Noël. Enchaîné au Croupier.', c: '#ffd83a' },
  'LE LION MÉCANIQUE': { sous: 'Robot de foire. Rugit en Bluetooth.', c: '#f0b020' },
  'KYUBI-SMASHER': { sous: 'Neuf queues. Un bras chromé. Zéro pitié.', c: '#ff5a1a' },
  'DUOLINGUO': { sous: 'Tu as oublié ta leçon. Lui, il n\'oublie rien.', c: '#58cc02' },
  'LE PHYSIONOMISTE': { sous: 'Pas de baskets. Pas de héros. Pas ce soir.', c: '#c42a40' },
  'MIKRATOS': { sous: 'Une idole. Un dieu de la guerre. Les deux à la fois.', c: '#22d4c4' },
  'PAC-MICKELIX': { sous: 'Vieux cartoon. Vieille borne. Faim éternelle.', c: '#f2eee0' },
  'MAJIN REMINGO': { sous: 'Cuistot de l\'Hydre. Plus tu tapes, plus il gonfle.', c: '#f0a0c0' },
  'DR MARIEGGBOULER': { sous: 'Quatre docteurs. Zéro diplôme. Ça va buzzer.', c: '#e04080' },
  'TORBJARIO FÉLISTEVE': { sous: 'Petit. Carré. Répare tout, sauf vous.', c: '#d8263a' },
  'NAVIRAZE': { sous: 'Recalcul de l\'itinéraire. Destination : le vide.', c: '#5ac8f0' },
  'BOMB-USOPRAT': { sous: 'Huit mille bombes. Une seule vérité.', c: '#f0a020' },
  'KAIBAGRID ROCKETMONSTER': { sous: 'Cinq cages. Une devise. Jamais finie.', c: '#e8e8f0' },
  'RYLO ZORGETA': { sous: 'Le second. Trois sabres. Aucune patience.', c: '#d8263a' },
  'DARK GANONDARA NOIRE': { sous: 'Capitaine de l\'Hydre. Cinq légendes, une seule ambition.', c: '#8a3ad0' },
  'EXODIA DRAGON SUPRÊME': { sous: 'La cinquième cage. Personne ne l\'avait vue s\'ouvrir.', c: '#f0c020' },
};
// La signature de chaque boss à son entrée et à sa mort : son cri, sa dernière phrase,
// sa matière (ce qui gicle autour de lui).
const SIGNES = {
  'LE CHAR DE KAEL': { geste: 'calme', cri: '♪ UN SEUL MONDE ♪', mort: '♪ …un seul… mon… ♪', mat: '#ff5ad8' },
  'FLOWSER': { geste: 'pietine', cri: 'REGARDEZ-MOI !', mort: 'Mes lunettes…', mat: '#b45cff' },
  'GIGA-FLOWSER': { geste: 'pietine', cri: 'GRAAAAAAAH !', mort: 'C\'était… comment ?', mat: '#b45cff' },
  'KAEL UMBRA': { geste: 'calme', cri: 'À GENOUX.', mort: '…', mat: '#b45cff' },
  'GROS TONY': { geste: 'pietine', cri: 'J\'VAIS T\'ÉCRASER !', mort: 'Maman…', mat: '#4a7aff' },
  'LE RECRUTEUR': { geste: 'salut', cri: 'SIGNE ICI !', mort: 'Démission… acceptée…', mat: '#c9ccd4' },
  'LE MAJORDOME': { geste: 'salut', cri: 'MONSIEUR EST SERVI.', mort: 'Le thé… va refroidir…', mat: '#f2f2f4' },
  'NEEGY': { geste: 'ricane', cri: 'TOUT CE QUI BRILLE EST À MOI !', mort: 'Mon or… mon nom…', mat: '#ffd83a' },
  'L\'GÉANT GAYANT': { geste: 'surgit', cri: 'GAYAAAANT !', mort: 'Ch\'suis qu\'d\'l\'osier…', mat: '#c8a060' },
  'GARDIEN DE LA BIÈRE': { geste: 'gonfle', cri: 'UNE TOURNÉE !', mort: 'J\'ai… perdu… eune tournée…', mat: '#f0a020' },
  'GARDIEN DU VAFC': { geste: 'tourne', cri: 'ALLEZ VALENCIENNES !', mort: 'Carton rouge… pour mi…', mat: '#d8262c' },
  'GARDIEN DU MAROILLES': { geste: 'gonfle', cri: 'SENS ÇA, BILOUTE !', mort: 'Ça sent… la fin…', mat: '#e88a34' },
  'GARDIEN ÉTERNEL DE LA FRICADELLE': { geste: 'charge', cri: 'SUSANO !', mort: 'T\'es fort… biloute…', mat: '#ff7fd0' },
  'LAPIN BARBE-À-PAPA': { geste: 'bonds', cri: 'BWAAAAAAH !', mort: 'bwah…', mat: '#ff9ac8' },
  'LAPIN MAÎTRE-NAGEUR': { geste: 'bonds', cri: 'PRRRRRT !', mort: 'Plouf.', mat: '#35b0ff' },
  'LE LAPIN-ROI': { geste: 'bonds', cri: 'À GENOUX, BWAH !', mort: 'Mon trône… mes toilettes…', mat: '#ffd83a' },
  'CAPITAINE SANS-VISAGE': { geste: 'calme', cri: '…', mort: '…', mat: '#8a5ad0' },
  'MORDICUS': { geste: 'cabre', cri: 'GRAAAOUR !', mort: 'Le Shimmer… s\'éteint…', mat: '#a050ff' },
  'LA CHEFFE RAKKOR': { geste: 'charge', cri: 'POUR TARGON !', mort: 'Toujours… célibataire…', mat: '#e0b040' },
  'DUCOE BUE': { geste: 'ricane', cri: 'HOUK HOUK HOUK !', mort: 'Mon… projet…', mat: '#7a3aa0' },
  'LE PÈRE NOËL': { geste: 'gonfle', cri: 'HO HO… AU BOULOT !', mort: 'Pas de cadeau… cette année…', mat: '#e5384f' },
  'YUKI': { geste: 'cabre', cri: 'WOUAAAF !', mort: '…merci… (une voix d\'homme)', mat: '#9fe8ff' },
  'JINGLE BELLS': { geste: 'calme', cri: 'DING. DONG.', mort: 'La chaîne… est cassée…', mat: '#ffd83a' },
  'LE LION MÉCANIQUE': { geste: 'cabre', cri: 'GRRR… BZZT !', mort: 'Batterie… faible…', mat: '#f0b020' },
  'KYUBI-SMASHER': { geste: 'pietine', cri: 'NEUF QUEUES. ZÉRO PITIÉ.', mort: 'Je ne suis… qu\'un prototype…', mat: '#ff5a1a' },
  'DUOLINGUO': { geste: 'calme', cri: 'C\'EST L\'HEURE DE TA LEÇON !', mort: 'Notifications… désactivées…', mat: '#58cc02' },
  'LE PHYSIONOMISTE': { geste: 'gonfle', cri: 'PAS CE SOIR !', mort: 'Bon… entrez…', mat: '#c42a40' },
  'MIKRATOS': { geste: 'charge', cri: 'POUR LA SCÈNE ! POUR SPARTE !', mort: '…enfin… le silence…', mat: '#22d4c4' },
  'PAC-MICKELIX': { geste: 'ricane', cri: 'WAKA WAKA… HA HA HA !', mort: 'Game… over…', mat: '#f2eee0' },
  'MAJIN REMINGO': { geste: 'gonfle', cri: 'MIAM ! LE DÎNER EST SERVI !', mort: 'C\'était bon… quand même…', mat: '#ff7fd0' },
  'DR MARIEGGBOULER': { geste: 'ricane', cri: 'LE DOCTEUR EST LÀ !', mort: 'Diagnostic… défaite…', mat: '#e04080' },
  'TORBJARIO FÉLISTEVE': { geste: 'pietine', cri: 'AU BOULOT !', mort: 'Bon boulot… vraiment…', mat: '#ffd83a' },
  'NAVIRAZE': { geste: 'tourne', cri: 'RECALCUL DE L\'ITINÉRAIRE !', mort: 'Vous avez… quitté l\'itinéraire…', mat: '#5ac8f0' },
  'BOMB-USOPRAT': { geste: 'bonds', cri: 'HÉ HÉ HÉ ! BOUM !', mort: 'J\'ai fait exprès…', mat: '#ff6a1a' },
  'KAIBAGRID ROCKETMONSTER': { geste: 'salut', cri: 'PRÉPAREZ-VOUS AUX ENNUIS !', mort: 'Une erreur… de règlement…', mat: '#e8e8f0' },
  'RYLO ZORGETA': { geste: 'calme', cri: 'VOUS ÊTES UNE MARCHE.', mort: 'J\'attends… mon tour…', mat: '#ff3a3a' },
  'DARK GANONDARA NOIRE': { geste: 'cabre', cri: 'À L\'ABORDAGE !', mort: 'L\'Hydre… se recoud…', mat: '#8a3ad0' },
  'EXODIA DRAGON SUPRÊME': { geste: 'surgit', cri: 'OBLITÉRATION !', mort: '…', mat: '#f0c020' },
};
// Le moment où chaque geste « frappe » (en secondes), et ce qui arrive à cet instant
const TEMPS_GESTE = { pietine: .45, salut: .55, surgit: .8, gonfle: .7, bonds: 1.0, charge: .9, cabre: .5, calme: .8, ricane: .4, tourne: .9 };
const EFFET_GESTE = {
  pietine: (e, c) => { onde(e.x, e.y + 40, '#ffffff', 260, .5); onde(e.x, e.y + 40, c, 170, .45); M.secousse = Math.max(M.secousse, 22); },
  surgit: (e, c) => { for (let i = 0; i < 3; i++) eclat(e.x + (i - 1) * 40, e.y + 40, '#c8a060', 10, 260); M.secousse = Math.max(M.secousse, 24); },
  gonfle: (e, c) => { eclat(e.x, e.y - 70, c, 26, 420); },
  charge: (e, c) => { M.flash = Math.max(M.flash, .55); M.flashCouleur = c; onde(e.x, e.y - 40, c, 300, .6); },
  cabre: (e, c) => { onde(e.x, e.y - 60, c, 240, .6); onde(e.x, e.y - 60, c, 140, .5); },
  calme: (e, c) => { M.flash = Math.max(M.flash, .4); M.flashCouleur = c; onde(e.x, e.y - 50, c, 340, .8); },
  salut: (e, c) => { eclat(e.x, e.y - 40, '#ffffff', 6, 120); },
  tourne: (e, c) => { eclat(e.x, e.y - 40, '#ffffff', 16, 380); eclat(e.x, e.y - 40, c, 16, 380); },
};
const signe = nom => SIGNES[nom] || { cri: '', mort: '', mat: (CARTONS[nom] || {}).c || '#ffd83a' };
// l'ennemi qui porte ce nom (sinon le boss en vie le plus proche du joueur)
function bossNomme(nom) {
  const vivants = M.ennemis.filter(e => e.boss && !e.mort);
  const k = String(nom).toUpperCase();
  return vivants.find(e => e.nom && String(e.nom).toUpperCase() === k) || vivants[0] || null;
}
const dejaVus = new Set();
let salleVue = null;
export function cartonAuto(nom) {
  nom = String(nom).split(' · ')[0];
  const id = M.salle && M.salle.id;
  if (salleVue !== id) { salleVue = id; dejaVus.clear(); }
  if (!CARTONS[nom] || dejaVus.has(nom)) return;
  dejaVus.add(nom);
  carton(nom);
}
export async function carton(nom, def = CARTONS[nom] || {}) {
  const r = racineHistoire();
  const c = def.c || '#ffd83a';
  // L'ENTRÉE : la caméra plonge sur lui, le temps ralentit, il pose son geste et crie
  const e = bossNomme(nom), sg = signe(nom);
  let plan = null, avant = M.cam.plan;
  if (e) {
    e.nomCine = nom;
    plan = { p: e, z: 1.85, v: 2.6 }; M.cam.plan = plan;
    r.classList.add('cineBoss');
    M.ralenti = { k: .3, fin: performance.now() + 1100 };
    // son geste à lui (moteur.js, GESTES), puis l'effet au moment où il frappe
    const geste = sg.geste || 'charge', T = TEMPS_GESTE[geste] || .7;
    e.geste = { type: geste, t0: performance.now(), d: 1.3 };
    onde(e.x, e.y + 30, sg.mat, 120, .5);
    await attendre(T * 1000);
    if (sg.cri) texteFlottant(e.x, e.y - 150, sg.cri, sg.mat, 26, { vx: 0, pop: 2, vie: 1.6 });
    EFFET_GESTE[geste] ? EFFET_GESTE[geste](e, sg.mat) : null;
    eclat(e.x, e.y - 30, sg.mat, 22, 340); eclat(e.x, e.y - 30, '#ffffff', 10, 420);
    onde(e.x, e.y - 20, sg.mat, 200, .55); onde(e.x, e.y - 20, '#ffffff', 110, .35);
    M.secousse = Math.max(M.secousse || 0, 14);
    sfx('bigbounce');
    await attendre(Math.max(250, 1300 - T * 1000));
  }
  const carte = el('div', 'hCarton', `<div class="bande" style="--c:${c}"></div>
    <div class="txt"><b>${echapper(nom)}</b><i>${echapper(def.sous || '')}</i></div>`);
  r.appendChild(carte);
  sfx('sixpaths');
  M.gel = Math.max(M.gel || 0, 1.5);           // l'image se fige
  M.flash = Math.max(M.flash || 0, .25); M.flashCouleur = c;
  await attendre(1650);
  carte.classList.add('part');
  await attendre(350);
  carte.remove();
  if (e) { e.geste = null; e.forceFr = null; r.classList.remove('cineBoss'); }
  if (plan && M.cam.plan === plan) M.cam.plan = avant || null;
}

// LA MORT D'UN BOSS (appelée par le moteur) : gros plan plus serré, ralenti, sa dernière
// phrase, sa matière qui éclate. Le moteur fait déjà le K.O. et le ralenti de base.
CINE_HOOKS.mortBoss = e => {
  if (DIFFUSER.fn) DIFFUSER.fn('mortBoss', [e._u || 0]);
  const nom = e.nomCine || e.nom || '', sg = signe(String(nom).toUpperCase());
  const r = racineHistoire();
  r.classList.add('cineBoss');
  const plan = { p: e, z: 2, v: 2.4 }; const avant = M.cam.plan;
  M.cam.plan = plan;
  M.ralenti = { k: .15, fin: performance.now() + 1800 };
  M.flash = .8; M.flashCouleur = sg.mat;
  for (let i = 0; i < 3; i++) setTimeout(() => { onde(e.x, e.y - 20, i % 2 ? '#ffffff' : sg.mat, 120 + i * 80, .5); eclat(e.x, e.y - 30, sg.mat, 16, 300 + i * 80); }, i * 220);
  if (sg.mort) setTimeout(() => texteFlottant(e.x, e.y - 190, sg.mort, '#ffffff', 18, { vx: 0, pop: 1.4, vie: 2.2 }), 500);
  setTimeout(() => { r.classList.remove('cineBoss'); if (M.cam.plan === plan) M.cam.plan = avant && avant.p !== e ? avant : null; }, 2600);
};

// Chez un coéquipier : le même gros plan (les éclats, les mots et le ralenti arrivent de l'hôte)
export function mortBossInvite(p) {
  if (!p) return;
  const r = racineHistoire(), plan = { p, z: 2, v: 2.4 };
  r.classList.add('cineBoss'); M.cam.plan = plan;
  setTimeout(() => { r.classList.remove('cineBoss'); if (M.cam.plan === plan) M.cam.plan = null; }, 2600);
}

// Un boss battu sans mourir (il se rend, il parle) : le même coup final au ralenti
export function defaiteBoss(e, nom) {
  if (!e) return;
  if (nom) e.nomCine = nom;
  texteFlottant(e.x, e.y - 140, 'K.O. !!', '#ffd83a', 34, { vx: 0, pop: 2.2, vie: 1.6 });
  M.gel = Math.max(M.gel || 0, .3); M.secousse = Math.max(M.secousse || 0, 16);
  sfx('goal');
  CINE_HOOKS.mortBoss(e);
}
// Un boss change de phase : flash à sa couleur, ralenti court, l'image tremble
export function phaseBoss(e, texte = 'PHASE 2 !') {
  if (!e) return;
  const sg = signe(String(e.nomCine || e.nom || '').toUpperCase());
  ralenti(.3, 700); M.flash = Math.max(M.flash, .6); M.flashCouleur = sg.mat; M.secousse = Math.max(M.secousse, 14);
  onde(e.x, e.y - 30, sg.mat, 220, .5); onde(e.x, e.y - 30, '#ffffff', 130, .4);
  texteFlottant(e.x, e.y - 160, texte, sg.mat, 26, { vx: 0, pop: 2, vie: 1.3 });
  sfx('sixpaths');
}

// ---- La fin d'un chapitre : le tampon « TERMINÉ » et ce qui vient ensuite ---------------
export async function carteFin(n) {
  const [titre] = CHAPITRES[n] || [''];
  if (!titre) return;
  const suivant = CHAPITRES[n + 1];
  const r = racineHistoire();
  const e = el('div', 'hChap hFinChap', `<div class="num">CHAPITRE ${n}</div><div class="titre">${echapper(titre)}</div>
    <div class="tampon">TERMINÉ</div>${suivant ? `<div class="sous">Prochaine destination : <b>${echapper(suivant[0])}</b></div>` : ''}`);
  r.appendChild(e);
  sfx('goal');
  await attendre(900); sfx('bigbounce');
  await attendre(2600);
  e.classList.add('part');
  await attendre(500);
  e.remove();
}

// ---- La carte d'ouverture d'un chapitre -----------------------------------------------
export const CHAPITRES = {
  1: ['AEROPOLIS', 'Le gang de Kirkito'],
  2: ['LES GARDIENS DU CH\'NORD', 'Ch\'est pas d\'ici, ti'],
  3: ['L\'ÎLE DES LAPINS', 'BWAAAAAAAAH'],
  4: ['LE PROJET ALPHONSE', 'Une légende absurde de Runeterra'],
  5: ['JINGLE BELLS', 'La maison gagne toujours'],
  6: ['LASER GAME', 'Le patron vous souhaite une bonne partie'],
  7: ['LA TOUR JACKPOT', 'Faites vos jeux'],
  8: ['FORGOTTEN WORLD', 'Le monde des oubliés'],
  9: ['L\'HYDRE D\'UMBRA', 'Coupe une tête, elle se recoud'],
  10: ['UN SEUL MONDE', 'Le dernier point de couture'],
};
export async function carteChapitre(n) {
  const [titre, sous] = CHAPITRES[n] || ['', ''];
  if (!titre) return;
  const r = racineHistoire();
  const e = el('div', 'hChap', `<div class="num">CHAPITRE ${n}</div><div class="titre">${echapper(titre)}</div><div class="sous">${echapper(sous)}</div>`);
  r.appendChild(e);
  sfx('goal');
  await attendre(2800);
  e.classList.add('part');
  await attendre(500);
  e.remove();
}

// ---- Les coups qui claquent -------------------------------------------------------------
export async function impact(texte, couleur = '#ffd83a') {
  if (DIFFUSER.fn) DIFFUSER.fn('impact', [texte, couleur]);
  const r = racineHistoire();
  const e = el('div', 'hImpact', `<b style="--c:${couleur}">${echapper(texte)}</b>`);
  r.appendChild(e);
  sfx('bigbounce');
  M.gel = Math.max(M.gel || 0, .35);
  M.secousse = Math.max(M.secousse || 0, 14);
  M.flash = Math.max(M.flash || 0, .3); M.flashCouleur = '#ffffff';
  await attendre(900);
  e.remove();
}
export function onomato(texte, x, y, couleur = '#ffd83a', taille = 26) {
  texteFlottant(x, y, texte, couleur, taille);
}

UI_HOOKS.boss = cartonAuto;

// ---- Les moments clés : un effet collé à une réplique ({ fx: '…' } dans L/D/N) -------------
//  choc     : l'image tremble, flash blanc, coup sourd
//  revel    : une révélation : ralenti, flash couleur, gros « ! » au-dessus de celui qui parle
//  zoom     : la caméra fonce sur celui qui parle
//  ciel     : quelque chose arrive d'en haut : secousse longue, flash or
//  coeur    : un moment tendre : la caméra s'approche lentement, lumière rose
UI_HOOKS.ligneFx = (fx, l) => {
  const qui = M.cam.cible || M.joueur, c = l.couleur || '#ffd83a';
  if (fx === 'choc') choc(12, '#ffffff', .45);
  else if (fx === 'revel') {
    ralenti(.3, 900); M.flash = Math.max(M.flash, .5); M.flashCouleur = c; sfx('sixpaths');
    if (qui) { M.cam.cibleT = 0; texteFlottant(qui.x, qui.y - 120, '!', c, 46, { vx: 0, pop: 2.4, vie: 1.1 }); onde(qui.x, qui.y - 30, c, 110, .4); }
  } else if (fx === 'zoom') { M.cam.cibleT = 99; M.secousse = Math.max(M.secousse, 6); sfx('bigbounce'); }
  else if (fx === 'ciel') { M.secousse = Math.max(M.secousse, 18); M.flash = Math.max(M.flash, .7); M.flashCouleur = '#ffd83a'; sfx('sixpaths'); }
  else if (fx === 'coeur') { M.flash = Math.max(M.flash, .25); M.flashCouleur = '#ff8ac8'; if (qui) { eclat(qui.x, qui.y - 60, '#ff8ac8', 8, 120); } }
};

// ---- Petites aides --------------------------------------------------------------------
export const pause = attendre;

// ---- Un choc de mise en scène : l'image tremble, un flash, un coup sourd ----------------
export function choc(force = 10, couleur = '#ffffff', flash = .45) {
  M.secousse = Math.max(M.secousse, force); M.flash = Math.max(M.flash, flash); M.flashCouleur = couleur;
  sfx('bigbounce');
}
// Les gyrophares / éclairs / néons : l'écran clignote de deux couleurs jusqu'à stop()
// (il s'arrête aussi tout seul si on change de salle ou après maxMs : jamais de clignotement orphelin)
export function clignote(c1, c2, ms = 420, force = .1, maxMs = 20000) {
  let n = 0; const salle = M.salle, t0 = performance.now();
  const id = setInterval(() => {
    if (M.salle !== salle || performance.now() - t0 > maxMs) { clearInterval(id); return; }
    n++; M.flash = Math.max(M.flash, force); M.flashCouleur = n % 2 ? c1 : c2;
  }, ms);
  return () => clearInterval(id);
}
