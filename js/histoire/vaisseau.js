// ---------------------------------------------------------------------------
// LE VAISSEAU AEROWORLD (le prompt, section 5) : on s'y promène librement.
//   à gauche   le COCKPIT (la carte de la planète, les chapitres)
//              la console DÉCO (placer les meubles, nom et couleur du vaisseau)
//   au centre  le SALON, ses meubles ; Léon, fixe ; Neegy sur son lit médical
//   à droite   la MACHINE À CAISSES, la MACHINE À SOUS juste à côté,
//              la GARDE-ROBE (mannequin) et le casier (inventaire)
// ---------------------------------------------------------------------------
import { M, ajouterPnj, ajouterProp, chargerSalle, texteFlottant, onde, eclat, sourisMonde } from './moteur.js';
const SM = () => sourisMonde();
import { C, L, parler, cine, entrerSalle, nouveauJoueur, preparerMonde } from './contexte.js';
import { APPARENCES, hdDe, faceDe } from './personnages.js';
import { portraitHD } from '../render/hd/persos-hd.js';
const QUI_FRIC = () => ({ qui: 'GARDIEN ÉTERNEL DE LA FRICADELLE', face: portraitHD('fricadelle'), couleur: '#c24f9a', droite: true });
import { machineCaisses, machineASous, gardeRobe, inventaire } from './machines.js';
import { peindreMeuble, peindreTexte, boiteMeuble, boiteTexte, auSol, COULEURS_DECO, COUL_ORIGINE, couleurDe, teinteDe, avecTeinte,
  STYLES_TEXTE, TAILLES_TEXTE, apercuTexte, iconeObjet } from './meubles.js';
import { OBJETS, RARETES } from './donnees/objets.js';
import { ecran, el, echapper, fermerEcrans, objectif, toast, hud, invite } from './ui.js';
import { sauver, nouvelUid } from './sauvegarde.js';
import { palette } from './creation.js';
import { keys } from '../game/input.js';
import { getKey } from '../data/keymap.js';
import { W } from '../core/dom.js';
import { ombreSol, neon } from './decors.js';
import { planete, projeter } from './planete.js';
import { Mouse } from '../game/state.js';
import { sfx, playTrack } from '../audio/audio.js';
import { getTrackId } from '../data/music.js';
import * as V_ANCIEN from './decors-hd/vaisseau.js';
import * as V_ZORD from './decors-hd/vaisseau_zord.js';
import { ouvrirSanctuaire } from './sanctuaire.js';
import { ouvrirCuisine } from './sandwich.js';

// Le vaisseau fait trois écrans de large (decors-hd/vaisseau.js) : cockpit, salon,
// quartiers et moteurs. La caméra suit le héros ; les meubles du décor sont des murs.
// Le décor donne tout en coordonnées de PIEDS ; le moteur place les persos par leur
// centre, 48 px plus haut.
const PIED = 48, cen = ([x, y]) => [x, y - PIED];
// Après le chapitre 10, le vaisseau est le Zord replié : mêmes places, une pièce de plus (LE HANGAR)
let V = V_ANCIEN;
export const SALLE_VAISSEAU = { id: 'vaisseau', decor: 'vaisseau', largeur: V.LARGEUR,
  bornes: [V.BORNES[0], V.BORNES[1] - PIED, V.BORNES[2], V.BORNES[3] - PIED], murs: V.OBSTACLES, depart: cen(V.DEPART) };
const SALLE_ZORD = { ...SALLE_VAISSEAU, decor: 'vaisseau_zord', largeur: V_ZORD.LARGEUR,
  bornes: [V_ZORD.BORNES[0], V_ZORD.BORNES[1] - PIED, V_ZORD.BORNES[2], V_ZORD.BORNES[3] - PIED], murs: V_ZORD.OBSTACLES };

// ---- les stations, dessinées au canvas ---------------------------------------
function station(x, y, nom, couleur, dessin, action, h = 80) {
  return ajouterProp({ x, y, h, portee: 86, invite: nom, dessiner(g, p, t) { dessin(g, x, y, t, couleur); }, action });
}
// les machines sont peintes dans le décor : ici, seulement l'endroit où on les utilise
function poste(cle, nom, action) {
  const [x, y] = cen(V.STATIONS[cle]);
  return ajouterProp({ x, y, h: 60, portee: 96, invite: nom, action });
}
// Tout est posé sur la grille des pixels du décor (2 unités du terrain)
const S = v => Math.round(v / 2) * 2;
function P(g, x, y, w, h, c) { g.fillStyle = c; g.fillRect(S(x), S(y), S(w), S(h)); }
// un bloc de métal : face, arête claire en haut, ombre en bas, contour sombre
function bloc(g, x, y, w, h, face = '#3a4462', clair = '#5a6684', sombre = '#232a3e') {
  P(g, x - 2, y - 2, w + 4, h + 4, '#0b0d16');
  P(g, x, y, w, h, face); P(g, x, y, w, 2, clair); P(g, x, y + h - 4, w, 4, sombre); P(g, x, y, 2, h, clair);
}
function ombre(g, x, y, l) { P(g, x - l, y - 2, l * 2, 6, 'rgba(0,0,10,.35)'); P(g, x - l + 6, y + 4, l * 2 - 12, 2, 'rgba(0,0,10,.25)'); }
function holoTable(g, x, y, t) {
  ombre(g, x, y + 4, 46);
  bloc(g, x - 42, y - 30, 84, 30);
  P(g, x - 46, y - 36, 92, 8, '#6a7898'); P(g, x - 46, y - 36, 92, 2, '#9aa8c8');
  P(g, x - 30, y - 22, 60, 6, '#0a1a24'); for (let k = 0; k < 5; k++) P(g, x - 28 + k * 12, y - 20, 6, 2, Math.floor(t * 4 + k) % 3 ? '#35e0ff' : '#5df08a');
  // le cône de lumière et la planète holographique qui tourne
  g.save(); g.globalAlpha = .2; P(g, x - 30, y - 70, 60, 34, '#35e0ff'); g.globalAlpha = .12; P(g, x - 38, y - 104, 76, 34, '#35e0ff'); g.restore();
  const img = planete(14, t * .6, { nuages: false, villes: false });
  g.save(); g.globalAlpha = .82 + .12 * Math.sin(t * 5);
  g.drawImage(img, S(x - 30), S(y - 104), img.width * 2, img.height * 2);
  g.restore();
  for (let k = 0; k < 3; k++) if ((Math.floor(t * 10) + k) % 4) P(g, x - 34 + k * 26, y - 40 - ((t * 30 + k * 13) % 50), 2, 2, '#9ff6ff');
}
function borne(g, x, y, t, c, icone) {
  ombre(g, x, y + 2, 32);
  bloc(g, x - 28, y - 98, 56, 98);
  P(g, x - 22, y - 90, 44, 40, '#0a0e18');
  P(g, x - 20, y - 88, 40, 36, '#101a2a');
  // l'écran : un pinceau et des carrés de couleur qui changent
  const cs = ['#35e0ff', '#f2698c', '#5df08a', '#ffd83a'];
  for (let k = 0; k < 4; k++) P(g, x - 16 + (k % 2) * 18, y - 84 + Math.floor(k / 2) * 16, 14, 12, cs[(k + Math.floor(t * 1.5)) % 4]);
  P(g, x - 22, y - 46, 44, 4, c); P(g, x - 22, y - 46, 44 * (.5 + .5 * Math.sin(t * 3)), 4, '#ffffff');
  for (let k = 0; k < 3; k++) P(g, x - 18 + k * 14, y - 34, 8, 8, k === Math.floor(t * 2) % 3 ? c : '#232a3e');
}
function machineCaisse(g, x, y, t) {
  ombre(g, x, y + 2, 42);
  bloc(g, x - 40, y - 112, 80, 112, '#2f5a46', '#4a8a6a', '#1e3a2e');
  P(g, x - 40, y - 112, 80, 14, '#5df08a'); P(g, x - 40, y - 112, 80, 2, '#b8ffd0');
  // la vitrine et la caisse qui tourne dedans
  P(g, x - 30, y - 92, 60, 52, '#0a0e18'); P(g, x - 28, y - 90, 56, 48, '#0e1a22');
  const k = Math.cos(t * 2.2), w = Math.max(4, Math.abs(k) * 30);
  P(g, x - w / 2, y - 78, w, 26, k > 0 ? '#8a5a2a' : '#6a4420'); P(g, x - w / 2, y - 78, w, 4, '#c8883a');
  P(g, x - w / 2, y - 68, w, 4, '#ffd83a'); if (w > 12) P(g, x - 2, y - 70, 4, 8, '#ffd83a');
  // le levier et les lumières
  P(g, x - 30, y - 34, 60, 10, '#0a0e18'); for (let i = 0; i < 6; i++) P(g, x - 28 + i * 10, y - 32, 6, 6, (Math.floor(t * 6) + i) % 2 ? '#5df08a' : '#1e3a2e');
  P(g, x + 40, y - 74, 6, 4, '#8a96b4'); P(g, x + 44, y - 92, 4, 20, '#8a96b4'); P(g, x + 40, y - 100, 12, 10, '#ff5340');
}
function machineSous(g, x, y, t) {
  ombre(g, x, y + 2, 38);
  bloc(g, x - 34, y - 116, 68, 116, '#a8344e', '#f2698c', '#6a1a2e');
  P(g, x - 30, y - 128, 60, 14, '#ffd83a'); P(g, x - 30, y - 128, 60, 2, '#fff6c8');
  for (let i = 0; i < 7; i++) P(g, x - 26 + i * 8, y - 124, 4, 4, (Math.floor(t * 8) + i) % 2 ? '#ff5340' : '#fff6c8');
  // les trois rouleaux
  P(g, x - 28, y - 96, 56, 30, '#0a0612');
  const sym = [['#ff5340', '#ff9aa8'], ['#ffd83a', '#fff6c8'], ['#35e0ff', '#c8f8ff'], ['#5df08a', '#c8ffd8']];
  for (let i = 0; i < 3; i++) {
    P(g, x - 26 + i * 18, y - 94, 16, 26, '#f4f0ff');
    const sy = (t * 40 * (1 + i * .3)) % 26;
    const [c1, c2] = sym[(Math.floor(t * 4 * (1 + i * .3)) + i) % 4];
    P(g, x - 22 + i * 18, y - 92 + sy * .4, 8, 8, c1); P(g, x - 22 + i * 18, y - 92 + sy * .4, 4, 4, c2);
  }
  P(g, x - 28, y - 58, 56, 14, '#2a0a14'); P(g, x - 22, y - 54, 44, 6, '#0a0612');
  // le bras
  P(g, x + 34, y - 84, 6, 30, '#c9ccd4'); P(g, x + 32, y - 96, 12, 12, '#ff5340'); P(g, x + 34, y - 94, 4, 4, '#ffb0b8');
}
function mannequin(g, x, y, t) {
  ombre(g, x, y + 2, 26);
  P(g, x - 20, y - 4, 40, 6, '#3a4462'); P(g, x - 2, y - 34, 4, 30, '#8a96b4');
  // le buste habillé d'une veste ambrée, qui tourne doucement sur son pied
  const k = Math.cos(t * .9), w = 20 + Math.abs(k) * 14;
  P(g, x - w / 2 - 2, y - 92, w + 4, 60, '#0b0d16'); P(g, x - w / 2, y - 90, w, 56, k > 0 ? '#ffb347' : '#c87a2a');
  P(g, x - w / 2, y - 90, w, 4, '#ffd890'); P(g, x - 2, y - 88, 4, 52, '#7a3a1a');
  P(g, x - 8, y - 106, 16, 16, '#0b0d16'); P(g, x - 6, y - 104, 12, 12, '#c9ccd4');
  // le cintre lumineux au-dessus
  P(g, x - 18, y - 118, 36, 4, '#35e0ff');
}
function casier(g, x, y) {
  ombre(g, x, y + 2, 30);
  bloc(g, x - 28, y - 96, 56, 96);
  P(g, x - 2, y - 94, 4, 92, '#1b2030');
  for (const dx of [-24, 4]) {
    for (let k = 0; k < 4; k++) P(g, x + dx + 4, y - 88 + k * 6, 14, 2, '#1b2030');
    P(g, x + dx + 16, y - 52, 4, 12, '#35e0ff');
  }
  P(g, x - 26, y - 20, 52, 4, '#ffb347');
}
function litMedical(g, x, y) {
  ombre(g, x, y + 4, 78);
  bloc(g, x - 72, y - 32, 144, 32, '#3a4462');
  P(g, x - 72, y - 44, 144, 14, '#dfe8f4'); P(g, x - 72, y - 44, 144, 2, '#ffffff'); P(g, x - 72, y - 32, 144, 2, '#9aa8c4');
  P(g, x - 78, y - 66, 8, 66, '#5a6684'); P(g, x + 70, y - 52, 8, 52, '#5a6684');
  // le moniteur cardiaque
  bloc(g, x + 78, y - 108, 46, 34, '#232a3e');
  P(g, x + 82, y - 104, 38, 26, '#04140c');
  for (let i = 0; i < 18; i++) { const v = (i * 2 + Math.floor(M.temps * 30)) % 36; P(g, x + 82 + i * 2, y - 92 - (v > 16 && v < 22 ? (v - 16) * 2 : 0), 2, 2, '#5df08a'); }
}

// ---- entrer dans le vaisseau --------------------------------------------------
// La musique du vaisseau : Stellar Orbital Station. On retient celle d'avant pour la
// remettre quand on part en chapitre (sortirMusiqueVaisseau).
let musiqueAvant = undefined;
export function sortirMusiqueVaisseau() {
  if (musiqueAvant !== undefined && getTrackId() === 'stellar') { if (musiqueAvant) playTrack(musiqueAvant); }
  musiqueAvant = undefined;
}
export function entrerVaisseau(fx) {
  const p = C.partie;
  if (getTrackId() !== 'stellar') { musiqueAvant = getTrackId(); playTrack('stellar'); }
  const zord = p.progression.finis.includes(10);
  V = zord ? V_ZORD : V_ANCIEN;
  const j = entrerSalle(zord ? SALLE_ZORD : SALLE_VAISSEAU);
  const chap1 = p.progression.finis.includes(1);
  // le nom du vaisseau, les textes et les meubles du joueur (on les change à la console DÉCO)
  remettreEnPlace(p);
  poserDeco(p);
  poste('carte', 'CARTE DU MONDE', () => carte(fx.lancerChapitre));
  poste('deco', 'DÉCO DU VAISSEAU', () => deco(fx.rafraichir));
  poste('caisses', 'MACHINE À CAISSES', () => machineCaisses(p, fx.rafraichir));
  poste('sous', 'MACHINE À SOUS', () => machineASous(p, fx.rafraichir));
  poste('garderobe', 'GARDE-ROBE', () => gardeRobe(p, fx.rafraichir, (stats) => fx.creation(stats)));
  poste('inventaire', 'INVENTAIRE', () => inventaire(p, fx.rafraichir));
  poste('sanctuaire', 'SANCTUAIRE DES POUVOIRS', () => ouvrirSanctuaire(p, fx.rafraichir));
  poste('cuisine', 'CUISINE · SANDWICHS', () => ouvrirCuisine(p, fx.rafraichir));
  const ou = k => { const [x, y] = cen(V.PNJ[k]); return { x, y }; };
  // Léon (fixe), et Neegy blessé après le chapitre 1
  const leon = ajouterPnj({ ck: 'leon', ...ou('leon'), face: 1, nom: 'LÉON', couleurNom: '#9fe8ff', invite: 'PARLER',
    async parler() { cine(true); await parler(dialogueLeon(p)); cine(false); } });
  if (p.progression.finis.includes(3)) lapinDeCompagnie(p);   // le lapin arrive avec Sora, après l'île des lapins
  const chap2 = p.progression.finis.includes(2);
  if (chap2) {
    // après le Ch'Nord : Neegy est debout, et le Gardien Éternel de la Fricadelle est à bord
    if (!zord) ajouterPnj({ ...ou('neegy'), hd: hdDe(APPARENCES.neegy), face: -1, nom: 'NEEGY', invite: 'PARLER',
      async parler() { cine(true); await parler(dialogueNeegy(p)); cine(false); } });
    ajouterPnj({ ck: 'fricadelle', ...ou('fricadelle'), face: 1, nom: 'GARDIEN DE LA FRICADELLE', couleurNom: '#ff7fd0', invite: 'PARLER',
      async parler() { cine(true); await parler(dialogueFricadelle(p)); cine(false); } });
    if (p.progression.finis.includes(3)) {
      // après l'île : Luminae et Sora sont à bord
      if (!zord) ajouterPnj({ ...ou('maia'), hd: hdDe(APPARENCES.femme), face: 1, nom: 'LUMINAE', couleurNom: '#f2698c', invite: 'PARLER',
        async parler() { cine(true); await parler(dialogueMaia(p)); cine(false); } });
      ajouterPnj({ ck: 'sora', ...ou('sora'), face: 1, nom: 'SORA', couleurNom: '#ff5a5a', invite: 'PARLER',
        async parler() { cine(true); await parler(dialogueSora(p)); cine(false); } });
    }
  } else if (chap1) {
    // Neegy, allongé sur son lit médical : le dessin debout, couché sur le côté
    const H = hdDe(APPARENCES.neegy), [lx, ly] = V.STATIONS.lit;
    ajouterProp({ x: lx, y: ly - PIED, h: 60, portee: 120, invite: 'PARLER À NEEGY', brut: true,
      dessiner(g, pr, t) {
        const img = H.image('attente', 0);
        if (img) {
          g.save(); g.translate(lx - 4, ly - 70 + Math.sin(t * 1.6) * .8); g.rotate(-Math.PI / 2);
          g.imageSmoothingEnabled = false; g.drawImage(img, -32 * 1.5, -40 * 1.5, 64 * 1.5, 80 * 1.5);
          g.restore();
        }
      },
      async action() { cine(true); await parler(dialogueNeegy(p)); cine(false); } });
  }
  if (zord) souvenirs(p);
  equipage(p);
  cine(false);
  objectif(p.caisses.length ? `📦 ${p.caisses.length} caisse${p.caisses.length > 1 ? 's' : ''} à ouvrir` : '');
  return j;
}

// Ce qui reste d'eux, à bord du Zord : la lumière de Luminae au poste de pilotage, le coffre de Neegy au hangar
function souvenirs(p) {
  const [cx, cy] = V.COEUR, attendre = ms => new Promise(r => setTimeout(r, ms));
  const cligner = async n => { for (let k = 0; k < n; k++) { onde(cx, cy, '#ffe58a', 70, .45); eclat(cx, cy, k % 2 ? '#ffffff' : '#ffd86a', 14, 170); sfx('perfect'); await attendre(330); } };
  const suivant = (cle, l) => { const n = p.progression.vus[cle] = (p.progression.vus[cle] || 0) + 1; sauver(p); return l[(n - 1) % l.length]; };
  poste('lumiere', 'PARLER À LA LUMIÈRE', async () => {
    const [n, avant, apres] = suivant('lumiere', [
      [2, [L('heros', 'Salut. C\'est moi. …T\'es là ?')], [L(null, 'Deux éclats. Oui.'), L('heros', 'Un pour non, deux pour oui, c\'est ça ?'), L(null, 'La lumière attend un peu. Exprès. Puis elle chauffe doucement la vitre.')]],
      [1, [L('heros', 'Je peux conduire, aujourd\'hui ?')], [L(null, 'Un seul éclat. Très net.'), L('heros', '…C\'était une fois, l\'astéroïde. UNE fois.')]],
      [2, [L('heros', 'On a lancé le disque au lever du soleil, ce matin. Tout le monde. Même le lapin. Tu as vu ?')], [L(null, 'Deux éclats. Et la cabine entière devient dorée, une seconde, comme un matin à Lumen.')]],
      [3, [L('heros', 'Tu me manques.')], [L(null, 'Trois éclats. Ce n\'est ni oui, ni non.'), L(null, 'Tu restes là un moment. Il fait bon, près d\'elle.')]],
    ]);
    cine(true); await parler(avant); await cligner(n); await parler(apres); cine(false);
  });
  poste('coffre', 'LE COFFRE DE NEEGY', async () => {
    const l = suivant('coffre', [
      [L(null, 'Le coffre a la tête de Neegy. Même en coffre, il fait la moue.'), L('heros', 'On a gagné, tu sais. …Tu aurais dit que c\'était grâce à toi.')],
      [L(null, 'Tu glisses une pièce entre ses dents. CLING. On jurerait qu\'il a souri.')],
      [L(null, 'Quelqu\'un a laissé une frite sur le couvercle. Et un mot : « POUR T\'N\'APRÈS-MIDI, HEIN BILOUTE. »')],
      [L('heros', 'Tu n\'étais pas un raté. Tu étais Neegy.')],
    ]);
    cine(true); eclat(V.COFFRE[0], V.COFFRE[1] - 130, '#ffd83a', 16, 220); sfx('coGain'); await parler(l); cine(false);
  });
}

// Les dialogues évolutifs
const QUI_MAIA = () => ({ qui: 'LUMINAE', face: faceDe(APPARENCES.femme), couleur: '#f2698c', droite: true });
const QUI_SORA = () => ({ qui: 'SORA', face: portraitHD('sora'), couleur: '#d8262c', droite: true });
// ---- L'équipage qui vit à bord : la Triade (après le chapitre 4), la bande du Laser Game (après le 6)
const qui = (ck, nom, couleur) => () => ({ qui: nom, face: portraitHD(ck), couleur, droite: true });
const EQUIPAGE = {
  marco: { nom: 'MARCO', couleur: '#35e0ff', qui: qui('marco', 'MARCO', '#35e0ff'), apres: 4, lignes: () => [
    [L(null, 'Marco dort. Profondément. Un filet de bave brille au coin de sa bouche.'), L('heros', 'Marco ?'), L(null, '…'), L(null, 'Il ronfle en faisant le bruit d\'un poste à souder.')],
    [L(null, 'Marco dort debout, appuyé contre la cloison.'), L(EQUIPAGE.marco.qui(), '(en dormant) …le Taureau… soudez le Taureau…')],
    [L(EQUIPAGE.marco.qui(), '(sursaut) J\'DORMAIS PAS. J\'surveillais. Avec les yeux fermés. C\'est une technique.'), L(null, 'Il se rendort avant la fin de sa phrase.')],
  ] },
  alberto: { nom: 'ALBERTO', couleur: '#ffb347', qui: qui('alberto', 'ALBERTO', '#ffb347'), apres: 4, lignes: () => [
    [L(EQUIPAGE.alberto.qui(), '(face au miroir) Toi. Oui, toi. T\'es magnifique.'), L(EQUIPAGE.alberto.qui(), 'Bulldozer est d\'accord. Hein, Bulldozer ?'), L(null, 'Le hamster, dans sa poche, cligne d\'un œil.')],
    [L(EQUIPAGE.alberto.qui(), 'Le bâton de Targon, j\'le tiens mieux maintenant. Regarde.'), L(null, 'Il le fait tourner. Il se le prend dans le front.'), L(EQUIPAGE.alberto.qui(), '…Le miroir a rien vu.')],
    [L(EQUIPAGE.alberto.qui(), 'La cheffe Rakkor m\'a écrit. Enfin, elle a écrit « NON » sur une pierre et l\'a lancée sur le vaisseau.'), L('heros', 'Romantique.')],
  ] },
  edouard: { nom: 'EDOUARD', couleur: '#5df08a', qui: qui('edouard', 'EDOUARD', '#5df08a'), apres: 4, lignes: () => [
    [L(EQUIPAGE.edouard.qui(), 'J\'fabrique une armure. En os de poulet. Il m\'en manque que… trois cents.'), L('heros', 'Tu en as combien ?'), L(EQUIPAGE.edouard.qui(), 'Deux.')],
    [L(EQUIPAGE.edouard.qui(), 'Le réacteur, il fait le même bruit qu\'une friteuse. J\'trouve ça apaisant.')],
    [L(EQUIPAGE.edouard.qui(), 'Winston m\'a appris un truc : le poulet, c\'est pas un repas. C\'est une philosophie.')],
  ] },
  flo: { nom: 'FLO', couleur: '#2a8aff', qui: qui('flo', 'FLO', '#2a8aff'), apres: 6, lignes: () => [
    [L(EQUIPAGE.flo.qui(), 'J\'ai monté un bureau de poste. Ici. Dans le vaisseau. Tu as une lettre.'), L('heros', 'De qui ?'), L(EQUIPAGE.flo.qui(), 'De moi. C\'est pour dire que le bureau est ouvert.')],
    [L(EQUIPAGE.flo.qui(), 'Le prospectus du Laser Game, Mata l\'a tracé jusqu\'au casino. Quelqu\'un là-bas aime beaucoup les notifications.')],
    [L(EQUIPAGE.flo.qui(), 'Si un jour tu croises une chouette verte, tu claques des doigts. CLAC. Elle comprend.')],
  ] },
  noe: { nom: 'NOÉ', couleur: '#ff7a3a', qui: qui('noe', 'NOÉ', '#ff7a3a'), apres: 6, lignes: () => [
    [L(EQUIPAGE.noe.qui(), 'La friteuse du vaisseau, elle chauffe mieux que celle de Bergues. Mais chut, le dis pas au Gardien.')],
    [L(EQUIPAGE.noe.qui(), 'Le Susano de la Fricadelle… c\'était moi. Enfin, ce sera moi. Le temps, c\'est compliqué, biloute.')],
    [L(EQUIPAGE.noe.qui(), 'Kyubi m\'envoie des messages. Que des emojis de renard qui pleurent. On est en froid.')],
  ] },
  mata: { nom: 'MATA', couleur: '#5df08a', qui: qui('mata', 'MATA', '#5df08a'), apres: 6, lignes: () => [
    [L(EQUIPAGE.mata.qui(), '(un téléphone dans chaque main) Un pour la météo. Un pour les notifs. Les deux sont en silencieux. Pour toujours.')],
    [L(EQUIPAGE.mata.qui(), 'J\'ai capté un signal bizarre depuis le casino. Ça ressemble à… un chant. En boucle. Avec des chaînes.'), L('heros', 'Jingle…')],
    [L(EQUIPAGE.mata.qui(), 'MÉTÉO DU VAISSEAU : grand soleil dans le salon, risque d\'orage près de Marco. Il bave.')],
  ] },
  massine: { nom: 'MASSINE', couleur: '#b76cff', qui: qui('massine', 'MASSINE', '#b76cff'), apres: 6, lignes: () => [
    [L(EQUIPAGE.massine.qui(), '(platines) 150 BPM. Le vaisseau tient la cadence. Toi aussi ?'), L(null, 'Il fait un tour complet en rollers sans lâcher le son.')],
    [L(EQUIPAGE.massine.qui(), 'Le Roi du Slalom m\'a fait faire du « fait le mort » pendant trois ans. Maintenant je fais le vivant. C\'est mieux.')],
    [L(EQUIPAGE.massine.qui(), 'Les rollers que je t\'ai donnés, tu les entretiens ? Une roue qui couine, c\'est un DJ qui pleure.')],
  ] },
  jingle: { nom: 'JINGLE BELLS', couleur: '#ffd83a', qui: qui('jingle', 'JINGLE BELLS', '#ffd83a'), apres: 7, lignes: () => [
    [L(EQUIPAGE.jingle.qui(), '(il astique sa cloche) Elle n\'a pas sonné depuis mille ans. Elle attend une bonne raison.'), L('heros', 'Laquelle ?'), L(EQUIPAGE.jingle.qui(), 'Je te le dirai quand je l\'entendrai.')],
    [L(EQUIPAGE.jingle.qui(), 'Mikratos m\'a écrit. Une chanson. Elle s\'appelle « Pardon ». Elle dure neuf minutes. Le refrain, c\'est des cris.')],
    [L(EQUIPAGE.jingle.qui(), 'Miguel parle la nuit. Il dit que ce vaisseau sent la frite et l\'amitié. Il a raison sur les deux.')],
  ] },
};
function equipage(p) {
  const fini = n => p.progression.finis.includes(n);
  const dire = k => async () => {
    const E = EQUIPAGE[k], n = (p.progression.vus[k] = (p.progression.vus[k] || 0) + 1);
    sauver(p);
    const tout = E.lignes(), l = tout[(n - 1) % tout.length];
    cine(true); await parler(l); cine(false);
  };
  for (const k of Object.keys(EQUIPAGE)) {
    const E = EQUIPAGE[k];
    if (!fini(E.apres)) continue;
    let pos = V.PNJ[k];
    if (k === 'marco') pos = V.LITS_MARCO[(p.progression.finis.length + (p.progression.vus.marco || 0)) % V.LITS_MARCO.length];
    const [x, y] = cen(pos);
    const pnj = ajouterPnj({ ck: k, x, y, face: x > 1440 ? -1 : 1, nom: E.nom, couleurNom: E.couleur, invite: 'PARLER', parler: dire(k) });
    if (k === 'marco') pnj.dort = true;
  }
}
function dialogueMaia(p) {
  const n = (p.progression.vus.maia = (p.progression.vus.maia || 0) + 1);
  sauver(p);
  return [
    [L(QUI_MAIA(), 'Tu m\'en veux ? D\'être partie sans rien dire ?'), L('heros', 'Un peu. Beaucoup. Mais tu es là.'), L(QUI_MAIA(), 'Je suis là.')],
    [L(QUI_MAIA(), 'À Lumen, on lançait le disque au lever du soleil. Tout le monde. Même les vieux. Même les chiens.'), L(QUI_MAIA(), 'Un jour, on a arrêté de le lancer. Et le soleil ne s\'est plus levé.')],
    [L(QUI_MAIA(), 'Le Lapin-Roi m\'a écrit. Enfin… il a dessiné une carotte qui pleure. Je crois que ça veut dire « reviens ».')],
    [L(QUI_MAIA(), 'Ne t\'arrête jamais de lancer, d\'accord ? Même quand tout est fini. Surtout quand tout est fini.')],
  ][(n - 1) % 4];
}
function dialogueSora(p) {
  const n = (p.progression.vus.sora = (p.progression.vus.sora || 0) + 1);
  sauver(p);
  return [
    [L(QUI_SORA(), 'Joli vaisseau ! Le mien était fait de blocs. Et il avait des canons. Et une fois il a explosé. Deux fois, en fait.')],
    [L(QUI_SORA(), 'Ma Clé peut verrouiller un monde pour que personne ne le change en or. Mais il faut que le monde soit d\'accord.'), L('heros', 'Les mondes sont d\'accord ?'), L(QUI_SORA(), 'Ça dépend des jours.')],
    [L(QUI_SORA(), 'Le Pôle, c\'est froid. Genre, TRÈS froid. Prends une écharpe. Ou deux.')],
  ][(n - 1) % 3];
}
function dialogueFricadelle(p) {
  const n = (p.progression.vus.fricadelle = (p.progression.vus.fricadelle || 0) + 1);
  sauver(p);
  const l = [
    [L(QUI_FRIC(), 'Ah, t\'v\'là, biloute ! Ton vaisseau, i fait pas d\'bruit d\'friteuse. Cha m\'inquiète, hein.'), L('heros', 'On n\'a pas de friteuse.'), L(QUI_FRIC(), '… Pardon ? Mi, j\'redescinds, biloute.')],
    [L(QUI_FRIC(), 'Mille ans j\'ai gardé l\'Beffroi, biloute. Et l\'jour où on m\'ment, ch\'est pour te taper d\'sus. J\'ai honte, hein.'), L(QUI_FRIC(), 'Les masques d\'or, j\'les r\'trouverai. Et j\'leur f\'rai manger leur masque, biloute.')],
    [L(QUI_FRIC(), 'T\'sais pourquoi l\'Nord i drache depuis mille ans, biloute ? Ch\'est l\'ciel qui pleure, d\'avoir pas l\'droit d\'y habiter, hein.')],
    [L(QUI_FRIC(), 'Si t\'as b\'soin d\'un Susano, tu siffles, biloute. Même au milieu d\'la nuit, hein. Sauf l\'dimanche : l\'dimanche, ch\'est ducasse.')],
  ];
  return l[(n - 1) % l.length];
}
function dialogueLeon(p) {
  const n = (p.progression.vus.leon = (p.progression.vus.leon || 0) + 1);
  sauver(p);
  if (!p.progression.finis.includes(1)) return [L('leon', 'Le vaisseau est à toi. Le cockpit te mène où tu veux sur Aeroworld.')];
  if (p.progression.finis.includes(2)) return [
    [L('leon', 'Un vaisseau doré, par le ciel… Les masques d\'or ont des moyens que Kirkito n\'avait pas.'), L('heros', 'Alors on monte d\'un cran nous aussi.')],
    [L('leon', 'Ton nouvel ami a vidé le frigo. Trois fois. Je ne savais même pas qu\'on avait autant de frites.')],
    [L('leon', 'Les trois autres Gardiens t\'attendent en versus, si tu veux t\'entraîner. Ils cognent fort.')],
  ][(n - 1) % 3];
  const l = [
    [L('leon', 'Tu as fait ce qu\'il fallait. Il va s\'en sortir.'), L('leon', 'Laisse-le se reposer. Quand il pourra parler, on saura à qui on a affaire.')],
    [L('leon', 'J\'ai fouillé les archives de Raccoon City. Les robots dorés… leurs pièces viennent d\'une usine fermée depuis dix ans.'), L('heros', 'Fermée… mais quelqu\'un les fabrique encore.')],
    [L('leon', 'Ouvre tes caisses, équipe-toi. Ce qui nous attend sera pire que Kirkito.')],
  ];
  return l[(n - 1) % l.length];
}
function dialogueNeegy(p) {
  const n = (p.progression.vus.neegy = (p.progression.vus.neegy || 0) + 1);
  sauver(p);
  if (p.progression.finis.includes(2)) return [
    [L('neegy', 'Ils ont manipulé les Gardiens comme ils m\'ont manipulé moi. C\'est leur méthode : faire de toi le méchant.')],
    [L('neegy', 'Un vaisseau doré… Je n\'en connais qu\'un. Et il n\'était pas censé exister.')],
  ][(n - 1) % 2];
  const l = [
    [L('neegy', '…Tu m\'as ramené. Pourquoi ?'), L('heros', 'Parce que tu sais où elle est.'), L('neegy', 'Je sais qui l\'a prise. Pas où elle est. Pas encore.')],
    [L('neegy', 'Ce visage doré… c\'est leur marque. Tous ceux qui travaillent pour *lui* la portent.'), L('heros', 'Lui ? Qui ?'), L('neegy', 'Quelqu\'un qui a fait de Kirkito un simple coursier.')],
    [L('neegy', 'Repose-toi aussi. Le prochain chapitre ne sera pas tendre.')],
  ];
  return l[(n - 1) % l.length];
}

// ---- LA CARTE DU MONDE (cockpit) ---------------------------------------------------
const CHAPITRES = [
  { n: 1, nom: 'LE KIDNAPPING', lieu: 'AEROPOLIS', lat: 14, lon: -20 },
  { n: 2, nom: 'LES GARDIENS DU CH\'NORD', lieu: 'LE CH\'NORD', lat: 32, lon: 70 },
  { n: 3, nom: 'L\'ÎLE DES LAPINS', lieu: 'ÎLE DES LAPINS', lat: -26, lon: 150 },
  { n: 4, nom: 'LE PROJET ALPHONSE', lieu: 'ZAUN · TARGON', lat: 62, lon: -120 },
  { n: 5, nom: 'JINGLE BELLS', lieu: 'LE PÔLE', lat: 80, lon: 20 },
  { n: 6, nom: 'LASER GAME', lieu: 'NEURAL ARENA · LE NORD', lat: 40, lon: 110 },
  { n: 7, nom: 'LA MAISON GAGNE TOUJOURS', lieu: 'TOUR JACKPOT · AU-DESSUS DES NUAGES', lat: -10, lon: -70 },
  { n: 8, nom: 'LE MONDE DES OUBLIÉS', lieu: 'FORGOTTEN WORLD · LA DÉCHARGE DES MONDES', lat: -40, lon: 40 },
  { n: 9, nom: 'L\'HYDRE D\'UMBRA', lieu: 'LA STATION PIRATE · EN ORBITE', lat: 20, lon: 120 },
  { n: 10, nom: 'UN SEUL MONDE', lieu: 'LA CITÉ D\'UMBRA', lat: -60, lon: -150 },
];
// La carte : la planète en pixel art qui tourne dans l'espace ; on la fait
// tourner à la souris (glisser) et les chapitres restent épinglés à leur ville
function carte(lancer) {
  const p = C.partie;
  const e = ecran(`<div class="hTitre">AEROWORLD<small>CARTE DU MONDE · CHOISIS UN CHAPITRE À GAUCHE · GLISSE POUR FAIRE TOURNER</small></div>
    <div class="hCarteBloc"><div class="hCarteListe"></div><div class="hCarteMonde"><canvas></canvas></div></div>
    <div class="hPied"><span class="hAide">Le retour au vaisseau n'est possible qu'à la fin d'un chapitre.</span><span style="flex:1"></span><button class="hBtn retour">RETOUR</button></div>`);
  const zone = e.querySelector('.hCarteMonde'), cv = zone.querySelector('canvas'), g = cv.getContext('2d');
  const LR = 160, R = 96;   // toile 320×320 pixels de jeu, planète de rayon 96
  cv.width = cv.height = LR * 2;
  // les étoiles du fond, fixes
  const etoiles = []; let s = 11;
  const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let k = 0; k < 140; k++) etoiles.push([Math.floor(r() * LR * 2), Math.floor(r() * LR * 2), r()]);
  // la liste des chapitres, toujours cliquable (la planète ne tourne que si on la tourne)
  const liste = e.querySelector('.hCarteListe');
  const viser = c => { cible = c.lon * Math.PI / 180 - .35; choisi = c; };
  const pins = CHAPITRES.map(c => {
    const ok = c.n === 1 || (c.n <= 10 && p.progression.finis.includes(c.n - 1)), fini = p.progression.finis.includes(c.n);
    const etat = ok ? (fini ? 'vert' : 'jaune') : '';
    const b = el('button', 'hBtn petit hPin ' + etat, `${ok ? (fini ? '✔' : '▶') : '🔒'} CH.${c.n} · ${c.nom}<br><small>${c.lieu}</small>`);
    const l = el('button', 'hBtn hCarteCh ' + etat, `<b>${ok ? (fini ? '✔' : '▶') : '🔒'} CHAPITRE ${c.n}</b><span>${ok ? c.nom : '???'}</span><small>${c.lieu}${fini ? ' · REJOUER' : ''}</small>`);
    if (!ok) { b.disabled = true; l.disabled = true; }
    const partir = () => { sfx('select'); fini0(); fermerEcrans(); lancer(c.n); };
    b.onclick = partir;
    l.onclick = partir;
    l.onmouseenter = () => viser(c);
    zone.appendChild(b); liste.appendChild(l);
    return { c, b };
  });
  // on vise le dernier chapitre ouvert au départ
  const dernier = [...pins].reverse().find(x => !x.b.disabled) || pins[0];
  let rot = dernier.c.lon * Math.PI / 180 - .35, cible = rot, choisi = dernier.c, glisse = null, t0 = performance.now(), vivant = true;
  cv.onpointerdown = ev => { glisse = { x: ev.clientX, rot }; cible = null; cv.setPointerCapture(ev.pointerId); };
  cv.onpointermove = ev => { if (glisse) { const k = cv.getBoundingClientRect().width; rot = glisse.rot - (ev.clientX - glisse.x) / k * 4; } };
  cv.onpointerup = () => { glisse = null; };
  function image(now) {
    if (!vivant || !e.isConnected) return;
    const t = (now - t0) / 1000;
    if (!glisse && cible != null) { let d = cible - rot; d = Math.atan2(Math.sin(d), Math.cos(d)); rot += d * .12; }
    g.clearRect(0, 0, cv.width, cv.height);
    for (const [x, y, a] of etoiles) { g.fillStyle = a > .85 ? '#ffffff' : a > .5 ? '#7a8ac8' : '#3a4270'; g.fillRect(x, y, a > .93 && Math.sin(t * 3 + x) > 0 ? 2 : 1, 1); }
    // le halo de l'atmosphère, en anneaux
    for (const [dr, a] of [[10, .08], [6, .14], [3, .22]]) { g.fillStyle = `rgba(122,240,255,${a})`; g.beginPath(); g.arc(LR, LR, R + dr, 0, Math.PI * 2); g.fill(); }
    const img = planete(R, rot);
    g.drawImage(img, LR - R - 1, LR - R - 1);
    // la lune
    const la = t * .4, lx = LR + Math.cos(la) * (R + 34), ly = LR + Math.sin(la) * 16 - 10;
    if (Math.sin(la) > 0 || Math.abs(lx - LR) > R) { g.fillStyle = '#c8c0d8'; g.fillRect(Math.round(lx) - 5, Math.round(ly) - 5, 10, 10); g.fillStyle = '#8a80a8'; g.fillRect(Math.round(lx), Math.round(ly) - 3, 5, 8); }
    // les épingles
    const kk = Math.min(zone.clientWidth, zone.clientHeight) / cv.width, oxx = (zone.clientWidth - cv.width * kk) / 2, oyy = (zone.clientHeight - cv.height * kk) / 2;
    for (const { c, b } of pins) {
      const q = projeter(c.lat, c.lon, rot);
      const px = LR + q.x * R, py = LR + q.y * R;
      // le point de la ville, qui bat
      if (q.visible) {
        const on = Math.sin(t * 6) > 0;
        g.fillStyle = '#0b0d16'; g.fillRect(Math.round(px) - 3, Math.round(py) - 3, 6, 6);
        g.fillStyle = c === choisi ? (on ? '#ffd83a' : '#ff5340') : '#8a96b4'; g.fillRect(Math.round(px) - 2, Math.round(py) - 2, 4, 4);
        g.fillStyle = '#0b0d16'; g.fillRect(Math.round(px), Math.round(py) - 22, 1, 18);
      }
      b.style.left = (oxx + px * kk) + 'px'; b.style.top = (oyy + (py - 24) * kk) + 'px';
      b.style.opacity = q.visible ? Math.min(1, q.z * 4) : 0;
      b.style.pointerEvents = q.visible && q.z > .2 ? 'auto' : 'none';
      b.style.zIndex = Math.round(q.z * 10) + 2;
    }
    requestAnimationFrame(image);
  }
  const fini0 = () => { vivant = false; };
  requestAnimationFrame(image);
  e.querySelector('.retour').onclick = () => { sfx('select'); fini0(); fermerEcrans(); };
}

// ---- LA DÉCO : placer les meubles, les textes, nommer et colorer le vaisseau ------------
// Tout se fait à la souris, dans le vaisseau même : la caméra se promène d'un bout à
// l'autre (glisser le vide, ◀ ▶, la molette, ou approcher un objet du bord), on clique
// un objet pour le choisir (cadre doré), on le glisse pour le déplacer (rouge = pas de
// place), le panneau de droite le recolore, le retourne, le range… La bande du bas
// contient ce qui reste à poser (meubles de l'inventaire, et les textes). Ctrl+Z annule.
//
// Sauvegarde : p.meubles[i] = { uid, id, x, y, rot, coul, z, v2 } ;
//   p.vaisseau.textes[i] = { uid, texte, style, taille, couleur, x, y, z } ;
//   p.vaisseau.enseigne = { x, y, style, taille, z } (le nom du vaisseau, au mur).
const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const XMIN = 40, xmax = () => V.LARGEUR - 30;
const MUR = [44, 294], SOLY = [304, 578];
const PAS = 16;                               // la grille magnétique
// la profondeur au sol de chaque meuble debout (son empreinte)
const PROF = { canape: 26, table_basse: 16, plante: 12, lampe: 10, borne: 18, aquarium: 18, trophee: 10, juke_box: 18 };
// les places à garder libres : là où l'on se sert des machines, où se tiennent les PNJ
const reserves = () => [...Object.values(V.STATIONS), ...Object.values(V.PNJ), V.DEPART].map(([x, y]) => [x - 30, y - 34, x + 30, y + 12]);
const zonesDeco = () => [['COCKPIT', 480], ['SALON', 1440], ['QUARTIERS', 2400], ...(V === V_ZORD ? [['HANGAR', 3360]] : [])];
const COUL_TEXTE = { neon: '#f2698c', peint: '#f2f2f4', pixel: '#ffd83a' };
const COUL_NOM = ['#35e0ff', '#f2698c', '#5df08a', '#ffd83a', '#b45cff', '#ff5340', '#ff8c1a', '#f2f2f4'];

export const DECO = { actif: false, prise: null, sel: null, survol: null, pan: null, camX: 1440, glisse: false, surUI: false,
  grille: (() => { try { return localStorage.getItem('sbcbDecoGrille') === '1'; } catch (e) { return false; } })(),
  pile: [], refaire: [], ens: null, ui: null };

const estMural = m => !!(OBJETS[m.id] && OBJETS[m.id].mural);
const estPlat = m => !!(OBJETS[m.id] && (OBJETS[m.id].mural || OBJETS[m.id].sol));
const chevauche = (a, b) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];
const rectDe = b => [b.x0, b.y0, b.x0 + b.w, b.y0 + b.h];
const boiteDe = (type, o) => type === 'meuble' ? boiteMeuble(o) : boiteTexte(o);
function empreinte(m) { const [w] = OBJETS[m.id].taille, d = PROF[m.id] || 14; return [m.x - w * .45, m.y - d, m.x + w * .45, m.y + 2]; }

// Le nom du vaisseau, vu comme un texte (on le déplace, on change sa taille, son style…)
function enseigne(p) {
  const v = p.vaisseau;
  if (!v.enseigne) v.enseigne = { x: V.NOM[0], y: V.NOM[1] + 10, style: 'neon', taille: 3, z: 0 };
  const e = v.enseigne;
  return {
    nom: true, uid: 'nom',
    get texte() { return v.nom; }, set texte(s) { v.nom = String(s).toUpperCase() || 'AEROWORLD'; },
    get couleur() { return v.coque; }, set couleur(c) { v.coque = c; },
    get style() { return e.style; }, set style(s) { e.style = s; },
    get taille() { return e.taille; }, set taille(s) { e.taille = s; },
    get x() { return e.x; }, set x(n) { e.x = n; }, get y() { return e.y; }, set y(n) { e.y = n; },
    get z() { return e.z || 0; }, set z(n) { e.z = n; },
  };
}

// ---- Où l'on peut poser quoi ----------------------------------------------------------
function borner(o, type) {
  const b = boiteDe(type, o);
  o.x = clamp(o.x, XMIN + b.w / 2, xmax() - b.w / 2);
  if (type !== 'meuble') { o.y = clamp(o.y, MUR[0] + b.h / 2, 582 - b.h / 2); return; }
  if (estMural(o)) o.y = clamp(o.y, MUR[0] + b.h, MUR[1]);
  else if (o.id === 'tapis') o.y = clamp(o.y, 300 + b.h / 2, 582 - b.h / 2);
  else o.y = clamp(o.y, SOLY[0], SOLY[1]);
}
function placeLibre(p, o, type) {
  const b = boiteDe(type, o);
  if (b.x0 < XMIN - 1 || b.x0 + b.w > xmax() + 1) return false;
  if (type !== 'meuble') return auSol(o) ? b.y0 >= 300 && b.y0 + b.h <= 584 : b.y0 >= MUR[0] - 1 && b.y0 + b.h <= 297;
  if (estMural(o)) {
    if (b.y0 < MUR[0] - 1 || b.y0 + b.h > MUR[1] + 1) return false;
    const r = rectDe(b);
    // ni sur un autre meuble du mur, ni sur le nom du vaisseau
    if (chevauche(r, rectDe(boiteTexte(DECO.ens || enseigne(p))))) return false;
    return !p.meubles.some(m => m !== o && OBJETS[m.id] && estMural(m) && chevauche(r, rectDe(boiteMeuble(m))));
  }
  if (o.id === 'tapis') return b.y0 >= 299 && b.y0 + b.h <= 584;
  if (o.y < SOLY[0] - 1 || o.y > SOLY[1] + 1) return false;
  const e = empreinte(o);
  if (V.OBSTACLES.some(r => chevauche(e, r)) || reserves().some(r => chevauche(e, r))) return false;
  return !p.meubles.some(m => m !== o && OBJETS[m.id] && !estPlat(m) && chevauche(e, empreinte(m)));
}
// la place libre la plus proche (en spirale)
function placeProche(p, o, type, rmax = 400) {
  const x0 = o.x, y0 = o.y;
  for (let r = 0; r <= rmax; r += 8) {
    const n = r ? Math.max(8, Math.round(r / 5)) : 1;
    for (let k = 0; k < n; k++) {
      const a = k / n * TAU;
      o.x = x0 + Math.cos(a) * r; o.y = y0 + Math.sin(a) * r * .6;
      borner(o, type);
      if (placeLibre(p, o, type)) return true;
    }
  }
  o.x = x0; o.y = y0; borner(o, type);
  return false;
}
// À l'entrée du vaisseau : les meubles des anciennes sauvegardes (un vaisseau d'un seul
// écran, 960 de large) passent dans le salon, au milieu ; tout ce qui serait dans un mur
// glisse à la place libre la plus proche.
export function remettreEnPlace(p) {
  if (!p.vaisseau.textes) p.vaisseau.textes = [];
  DECO.ens = enseigne(p);
  let change = false;
  for (const m of p.meubles) {
    if (!OBJETS[m.id]) continue;
    const ax = m.x, ay = m.y;
    if (!Number.isFinite(m.x) || !Number.isFinite(m.y)) { m.x = 1440; m.y = estMural(m) ? 200 : 440; }
    if (!m.v2) { m.x += 960; m.v2 = 1; }
    borner(m, 'meuble');
    if (!placeLibre(p, m, 'meuble')) placeProche(p, m, 'meuble', 700);
    if (m.x !== ax || m.y !== ay || !m.v2) change = true;
  }
  for (const t of p.vaisseau.textes) { const ax = t.x, ay = t.y; borner(t, 'texte'); if (t.x !== ax || t.y !== ay) change = true; }
  if (change) sauver(p);
}

// ---- Les objets de la déco dans le monde ---------------------------------------------------
function etatDe(o) {
  const pr = DECO.prise;
  if (!DECO.actif || !pr || pr.attente || pr.o !== o) return {};
  return { alpha: .92, teinte: pr.ok ? null : 'rgba(255,48,64,.55)' };
}
function propDe(type, o, sol) {
  return { deco: type, obj: o, get x() { return o.x; }, set x(n) { o.x = n; }, get y() { return o.y; }, set y(n) { o.y = n; },
    sol, dy: sol ? 0 : -PIED, brut: true,
    dessiner(g, pr, t) { if (!enMain(o)) dessinerObjet(g, type, o, t); } };
}
// l'objet qu'on tient est dessiné par-dessus tout (dans la surcouche), pour toujours le voir
const enMain = o => DECO.actif && DECO.prise && !DECO.prise.attente && DECO.prise.o === o;
function dessinerObjet(g, type, o, t) { if (type === 'meuble') peindreMeuble(g, o, t, etatDe(o)); else peindreTexte(g, o, t, etatDe(o)); }
// (re)pose tout : les objets plats (au mur, au sol) dans l'ordre de leurs calques,
// les meubles debout rangés par leurs pieds avec les persos, et le calque des cadres
export function poserDeco(p) {
  for (let i = M.props.length; i--;) if (M.props[i].deco) M.props.splice(i, 1);
  if (!p.vaisseau.textes) p.vaisseau.textes = [];
  DECO.ens = enseigne(p);
  const plats = [['nom', DECO.ens], ...p.vaisseau.textes.map(o => ['texte', o]), ...p.meubles.filter(m => OBJETS[m.id] && estPlat(m)).map(o => ['meuble', o])];
  plats.sort((a, b) => (a[1].z || 0) - (b[1].z || 0));
  for (const [type, o] of plats) ajouterProp(propDe(type, o, true));
  for (const m of p.meubles) if (OBJETS[m.id] && !estPlat(m)) ajouterProp(propDe('meuble', m, false));
  ajouterProp({ deco: 'calque', x: 0, y: 1e5, brut: true, dessiner(g, pr, t) { surcouche(g, t); } });
}
function trouver(sel) {
  if (!sel) return null;
  const p = C.partie;
  if (sel.type === 'nom') return DECO.ens;
  if (sel.type === 'meuble') return p.meubles.find(m => m.uid === sel.uid) || null;
  return p.vaisseau.textes.find(t => t.uid === sel.uid) || null;
}
// l'objet sous la souris : le meuble debout le plus en avant, sinon le plat du dessus
function sous(x, y) {
  let mieux = null, cle = -Infinity;
  M.props.forEach((pr, i) => {
    if (!pr.deco || pr.deco === 'calque') return;
    const b = boiteDe(pr.deco, pr.obj), mg = 3;
    if (x < b.x0 - mg || x > b.x0 + b.w + mg || y < b.y0 - mg || y > b.y0 + b.h + mg) return;
    const k = pr.sol ? i - 1e6 : pr.obj.y;
    if (k > cle) { cle = k; mieux = pr; }
  });
  return mieux ? { type: mieux.deco, o: mieux.obj } : null;
}
const nomDe = (type, o) => type === 'meuble' ? OBJETS[o.id].nom.toUpperCase() : type === 'nom' ? 'NOM DU VAISSEAU' : 'TEXTE';
const libres = (p, id) => {
  const poses = new Set(p.meubles.map(m => m.uid));
  return p.inventaire.filter(o => OBJETS[o.id] && OBJETS[o.id].type === 'meuble' && !poses.has(o.uid) && (!id || o.id === id));
};
const zMax = p => Math.max(0, ...p.meubles.map(m => m.z || 0), ...p.vaisseau.textes.map(t => t.z || 0), DECO.ens ? DECO.ens.z : 0);
const zMin = p => Math.min(0, ...p.meubles.map(m => m.z || 0), ...p.vaisseau.textes.map(t => t.z || 0), DECO.ens ? DECO.ens.z : 0);

// ---- Annuler / refaire -------------------------------------------------------------------
const instantane = p => JSON.stringify({ m: p.meubles, t: p.vaisseau.textes, n: p.vaisseau.nom, c: p.vaisseau.coque, e: p.vaisseau.enseigne || null });
function memoriser(avant = instantane(C.partie)) {
  DECO.pile.push(avant); if (DECO.pile.length > 50) DECO.pile.shift();
  DECO.refaire.length = 0; majBoutons();
}
function retablir(s) {
  const p = C.partie, e = JSON.parse(s);
  p.meubles.splice(0, Infinity, ...e.m); p.vaisseau.textes = e.t; p.vaisseau.nom = e.n; p.vaisseau.coque = e.c;
  if (e.e) p.vaisseau.enseigne = e.e; else delete p.vaisseau.enseigne;
}
function annuler(refaire = false) {
  const p = C.partie, de = refaire ? DECO.refaire : DECO.pile, vers = refaire ? DECO.pile : DECO.refaire;
  if (!de.length) { sfx('move'); return; }
  if (DECO.prise) lacher(true);
  vers.push(instantane(p)); retablir(de.pop());
  poserDeco(p); sauver(p);
  if (!trouver(DECO.sel)) DECO.sel = null;
  panneau(); bande(); majBoutons(); sfx('select');
  toast(refaire ? '↷ Refait' : '↶ Annulé');
}

// ---- Les gestes ----------------------------------------------------------------------------
function choisir(type, o) {
  DECO.sel = o ? { type, uid: o.uid } : null;
  if (DECO.ui) DECO.ui.querySelectorAll('.hPalette').forEach(x => x.remove());
  panneau();
}
function prendre(type, o, sm, avant, neuf = false) {
  DECO.prise = { type, o, dx: o.x - sm.x, dy: o.y - sm.y, x0: o.x, y0: o.y, ok: true, avant, neuf, bouge: neuf };
  DECO.glisse = false;
}
// relâcher l'objet tenu (annule = Échap : il revient où il était)
function lacher(annule = false) {
  const p = C.partie, pr = DECO.prise;
  DECO.prise = null;
  if (!pr) return;
  if (pr.attente) { if (!annule && pr.clic && DECO.surUI) placerAuCentre(pr.carte); return; }
  const o = pr.o;
  if (annule || (pr.neuf && DECO.surUI)) {
    if (pr.neuf) { retirer(pr.type, o); if (!annule) toast('Remis dans la bande'); }
    else { o.x = pr.x0; o.y = pr.y0; }
    sfx('move'); bande(); return;
  }
  if (!placeLibre(p, o, pr.type) && !placeProche(p, o, pr.type, 56)) {
    if (pr.neuf && placeProche(p, o, pr.type, 900)) toast('Posé à la place libre la plus proche');
    else { o.x = pr.x0; o.y = pr.y0; toast('Pas de place ici : il revient à sa place'); sfx('bigbounce'); return; }
  }
  if (pr.neuf || o.x !== pr.x0 || o.y !== pr.y0) memoriser(pr.avant);
  sauver(p); sfx('catch'); panneau(); bande();
}
function retirer(type, o) {
  const p = C.partie;
  if (type === 'meuble') { const i = p.meubles.indexOf(o); if (i >= 0) p.meubles.splice(i, 1); }
  else if (type === 'texte') { const i = p.vaisseau.textes.indexOf(o); if (i >= 0) p.vaisseau.textes.splice(i, 1); }
  if (DECO.sel && DECO.sel.uid === o.uid) DECO.sel = null;
  poserDeco(p); panneau();
}
function nouvelObjet(carte, x, y) {
  const p = C.partie;
  if (carte.kind === 'meuble') {
    const l = libres(p, carte.id)[0];
    if (!l) return null;
    const d = OBJETS[carte.id], h = d.taille[1];
    const m = { uid: l.uid, id: carte.id, x, y: carte.id === 'tapis' ? y : y + h / 2, rot: 1, v2: 1, z: zMax(p) + 1 };
    if (carte.coul) m.coul = carte.coul;
    p.meubles.push(m);
    return ['meuble', m];
  }
  const t = { uid: nouvelUid(), texte: carte.texte || 'MON TEXTE', style: carte.style, taille: carte.taille || 2, couleur: carte.couleur || COUL_TEXTE[carte.style], x, y, z: zMax(p) + 1 };
  p.vaisseau.textes.push(t);
  return ['texte', t];
}
// la carte de la bande est sortie dans le vaisseau : l'objet apparaît sous la souris
function sortirCarte(pr) {
  const p = C.partie, sm = SM(), avant = instantane(p);
  const r = nouvelObjet(pr.carte, sm.x, sm.y);
  if (!r) { DECO.prise = null; return; }
  poserDeco(p);
  prendre(r[0], r[1], sm, avant, true);
  DECO.sel = { type: r[0], uid: r[1].uid };
  sfx('select');
}
// un simple clic sur une carte : posé au milieu de ce qu'on voit
function placerAuCentre(carte) {
  const p = C.partie, avant = instantane(p);
  const mural = carte.kind === 'meuble' ? estMural({ id: carte.id }) : true;
  const r = nouvelObjet(carte, DECO.camX + (Math.random() - .5) * 120, mural ? 180 : 450);
  if (!r) return;
  borner(r[1], r[0]);
  if (!placeLibre(p, r[1], r[0])) placeProche(p, r[1], r[0], 900);
  memoriser(avant); poserDeco(p); sauver(p); sfx('catch');
  choisir(r[0], r[1]); bande();
  if (r[0] === 'texte') focusTexte();
}
function retourner(o) { o.rot = -(o.rot || 1); sfx('move'); }
function dupliquer() {
  const p = C.partie, s = DECO.sel, o = trouver(s);
  if (!o || s.type === 'nom') return;
  const avant = instantane(p);
  let r;
  if (s.type === 'meuble') {
    const l = libres(p, o.id)[0];
    if (!l) { toast('Tu n\'en as pas d\'autre : ouvre des caisses meuble !'); sfx('move'); return; }
    r = ['meuble', { ...o, uid: l.uid, x: o.x + 36, z: zMax(p) + 1 }];
    p.meubles.push(r[1]);
  } else {
    r = ['texte', { ...o, uid: nouvelUid(), x: o.x + 24, y: o.y + 24, z: zMax(p) + 1 }];
    p.vaisseau.textes.push(r[1]);
  }
  borner(r[1], r[0]); if (!placeLibre(p, r[1], r[0])) placeProche(p, r[1], r[0], 600);
  memoriser(avant); poserDeco(p); sauver(p); sfx('catch'); choisir(r[0], r[1]); bande();
}
function supprimer() {
  const p = C.partie, s = DECO.sel, o = trouver(s);
  if (!o || s.type === 'nom') return;
  memoriser(); retirer(s.type, o); sauver(p); bande(); sfx('move');
  toast(s.type === 'meuble' ? '📦 Rangé dans la bande du bas' : 'Texte effacé · Ctrl+Z pour le retrouver');
}
function calque(sens) {
  const p = C.partie, o = trouver(DECO.sel);
  if (!o) return;
  memoriser(); o.z = sens > 0 ? zMax(p) + 1 : zMin(p) - 1;
  poserDeco(p); sauver(p); sfx('move');
}

// ---- La souris, le clavier, la molette (appelés par le contrôleur) ---------------------------
const SEL_UI = '.hDecoUI, .hPalette';
export function sourisDeco(ev, bas) {
  if (!DECO.actif) return false;
  const surUI = !!(ev.target && ev.target.closest && ev.target.closest(SEL_UI));
  if (bas) {
    if (surUI) return true;
    const sm = SM(), h = sous(sm.x, sm.y);
    if (ev.button === 2) {
      if (DECO.prise && DECO.prise.type === 'meuble') retourner(DECO.prise.o);
      else if (h && h.type === 'meuble') { memoriser(); retourner(h.o); sauver(C.partie); choisir(h.type, h.o); }
      return true;
    }
    if (ev.button !== 0) return true;
    if (h) { choisir(h.type, h.o); prendre(h.type, h.o, sm, instantane(C.partie)); sfx('select'); }
    else DECO.pan = { mx: Mouse.x, camX: DECO.camX, bouge: false };
  } else if (ev.button === 0 || ev.button === undefined) {
    if (DECO.prise) lacher();
    else if (DECO.pan) { if (!DECO.pan.bouge && !surUI) choisir(null); DECO.pan = null; }
  }
  return true;
}
export function toucheDeco() { return DECO.actif; }
function clavierDeco(e) {
  if (!DECO.actif) return;
  const t = e.target;
  if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA')) { if (e.code === 'Enter' || e.code === 'Escape') t.blur(); return; }
  const k = (e.key || '').toLowerCase(), ctrl = e.ctrlKey || e.metaKey;
  if (ctrl && k === 'z') { e.preventDefault(); annuler(e.shiftKey); return; }
  if (ctrl && k === 'y') { e.preventDefault(); annuler(true); return; }
  if (ctrl && k === 'd') { e.preventDefault(); dupliquer(); return; }
  if (e.repeat || ctrl) return;
  if (k === 'r') {
    const o = DECO.prise && !DECO.prise.attente ? DECO.prise.o : trouver(DECO.sel), type = DECO.prise ? DECO.prise.type : DECO.sel && DECO.sel.type;
    if (o && type === 'meuble') { if (!DECO.prise) { memoriser(); sauver(C.partie); } retourner(o); }
  } else if (e.code === 'Delete' || e.code === 'Backspace') { e.preventDefault(); if (!DECO.prise) supprimer(); }
  else if (k === 'g') basculerGrille();
  else if (e.code === 'Escape') { if (DECO.prise) lacher(true); else if (DECO.sel) choisir(null); else terminer(); }
}
function moletteDeco(e) {
  if (!DECO.actif) return;
  const bandeau = e.target.closest && e.target.closest('.hDecoBande');
  if (bandeau) { bandeau.scrollLeft += e.deltaY + e.deltaX; e.preventDefault(); return; }
  if (e.target.closest && e.target.closest(SEL_UI)) return;
  DECO.camX += (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) * 1.3; DECO.glisse = false;
  e.preventDefault();
}
function survolUI(e) { DECO.surUI = !!(e.target && e.target.closest && e.target.closest(SEL_UI)); }
function basculerGrille() {
  DECO.grille = !DECO.grille;
  try { localStorage.setItem('sbcbDecoGrille', DECO.grille ? '1' : '0'); } catch (e) { }
  majBoutons(); sfx('move');
}

// ---- Chaque image -----------------------------------------------------------------------------
let avantT = 0;
export function majDeco() {
  if (!DECO.actif) return;
  const now = performance.now(), dt = Math.min(.05, (now - (avantT || now)) / 1000); avantT = now;
  // la caméra : clavier, glisser le vide, bord de l'écran quand on tient un objet
  let v = 0;
  if (keys.has(getKey('moveLeft')) || keys.has('ArrowLeft')) v -= 1;
  if (keys.has(getKey('moveRight')) || keys.has('ArrowRight')) v += 1;
  if (v) { DECO.camX += v * 900 * dt; DECO.glisse = false; }
  if (DECO.pan) {
    if (Math.abs(Mouse.x - DECO.pan.mx) > 4) DECO.pan.bouge = true;
    if (DECO.pan.bouge) { DECO.camX = DECO.pan.camX - (Mouse.x - DECO.pan.mx); DECO.glisse = false; }
  }
  const pr = DECO.prise;
  if (pr && !pr.attente) {
    const bord = 64;
    if (Mouse.x < bord) DECO.camX -= 800 * dt * (1.2 - Mouse.x / bord);
    else if (Mouse.x > W - bord) DECO.camX += 800 * dt * (1.2 - (W - Mouse.x) / bord);
  }
  DECO.camX = clamp(DECO.camX, W / 2, V.LARGEUR - W / 2);
  M.cam.plan = { z: 1, x: DECO.camX, y: 300, v: DECO.glisse ? 3 : 40 };
  M.cam.cible = null;
  // l'objet tenu suit la souris
  if (pr && pr.attente && !DECO.surUI) sortirCarte(pr);
  const q = DECO.prise;
  if (q && !q.attente) {
    const sm = SM(), o = q.o;
    let x = sm.x + q.dx, y = sm.y + q.dy;
    if (DECO.grille) { x = Math.round(x / PAS) * PAS; y = Math.round(y / PAS) * PAS; }
    o.x = x; o.y = y; borner(o, q.type);
    q.ok = placeLibre(C.partie, o, q.type);
  }
  DECO.survol = DECO.prise || DECO.pan || DECO.surUI ? null : (() => { const sm = SM(); return sous(sm.x, sm.y); })();
  majBandeau();
}

// ---- Les cadres dessinés par-dessus le monde ----------------------------------------------------
function cadre(g, b, couleur, t, pointille) {
  g.save();
  g.lineWidth = 2; g.strokeStyle = '#07060e';
  g.strokeRect(Math.round(b.x0) - 4, Math.round(b.y0) - 4, Math.round(b.w) + 8, Math.round(b.h) + 8);
  g.strokeStyle = couleur;
  if (pointille) { g.setLineDash([6, 4]); g.lineDashOffset = -t * 24; }
  g.strokeRect(Math.round(b.x0) - 3, Math.round(b.y0) - 3, Math.round(b.w) + 6, Math.round(b.h) + 6);
  if (!pointille) {
    g.fillStyle = couleur;
    for (const [x, y] of [[b.x0, b.y0], [b.x0 + b.w, b.y0], [b.x0, b.y0 + b.h], [b.x0 + b.w, b.y0 + b.h]]) g.fillRect(Math.round(x) - 6, Math.round(y) - 6, 6, 6);
  }
  g.restore();
}
function etiquette(g, b, texte, fond, encre) {
  g.save();
  g.font = '700 11px "Chakra Petch", sans-serif';
  const l = Math.ceil(g.measureText(texte).width) + 12, h = 17;
  let x = Math.round(b.x0 + b.w / 2 - l / 2), y = Math.round(b.y0 - h - 10);
  if (y < 46) y = Math.round(b.y0 + b.h + 10);
  x = clamp(x, DECO.camX - W / 2 + 4, DECO.camX + W / 2 - l - 4);
  g.fillStyle = '#07060e'; g.fillRect(x + 2, y + 2, l, h);
  g.fillStyle = fond; g.fillRect(x, y, l, h);
  g.strokeStyle = '#07060e'; g.lineWidth = 2; g.strokeRect(x, y, l, h);
  g.fillStyle = encre; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(texte, x + l / 2, y + h / 2 + 1);
  g.restore();
}
function surcouche(g, t) {
  if (!DECO.actif) return;
  const pr = DECO.prise && !DECO.prise.attente ? DECO.prise : null;
  if (pr) {
    const o = pr.o, b = boiteDe(pr.type, o);
    // la grille magnétique, sur le mur ou le sol où l'on se trouve
    if (DECO.grille) {
      const mur = pr.type === 'meuble' ? estMural(o) : !auSol(o);
      const [ya, yb] = mur ? [48, 292] : [304, 576];
      g.fillStyle = 'rgba(255,255,255,.28)';
      for (let x = Math.ceil((DECO.camX - W / 2) / PAS) * PAS; x < DECO.camX + W / 2; x += PAS)
        for (let y = Math.ceil(ya / PAS) * PAS; y <= yb; y += PAS) g.fillRect(x - 1, y - 1, 2, 2);
    }
    // là où il était
    if (!pr.neuf) {
      const ax = o.x, ay = o.y; o.x = pr.x0; o.y = pr.y0;
      const b0 = boiteDe(pr.type, o); o.x = ax; o.y = ay;
      g.save(); g.globalAlpha = .55; g.setLineDash([4, 4]); g.strokeStyle = '#ffffff'; g.lineWidth = 2;
      g.strokeRect(Math.round(b0.x0), Math.round(b0.y0), Math.round(b0.w), Math.round(b0.h)); g.restore();
    }
    // son empreinte au sol (verte : libre, rouge : bloquée)
    if (pr.type === 'meuble' && !estPlat(o)) {
      const e = empreinte(o);
      g.save(); g.fillStyle = pr.ok ? 'rgba(93,240,138,.35)' : 'rgba(255,48,64,.45)'; g.fillRect(e[0], e[1], e[2] - e[0], e[3] - e[1]);
      g.strokeStyle = pr.ok ? '#5df08a' : '#ff3040'; g.lineWidth = 2; g.strokeRect(e[0], e[1], e[2] - e[0], e[3] - e[1]); g.restore();
    }
    dessinerObjet(g, pr.type, o, t);
    cadre(g, b, pr.ok ? '#ffd83a' : '#ff3040', t, false);
    if (!pr.ok) etiquette(g, b, '✖ PAS ICI', '#ff3040', '#ffffff');
    return;
  }
  const so = trouver(DECO.sel), sv = DECO.survol;
  if (sv && sv.o !== so) { const b = boiteDe(sv.type, sv.o); cadre(g, b, '#ffffff', t, true); etiquette(g, b, nomDe(sv.type, sv.o), '#ffffff', '#111318'); }
  if (so) { const b = boiteDe(DECO.sel.type, so); cadre(g, b, '#ffd83a', t, false); etiquette(g, b, nomDe(DECO.sel.type, so), '#ffd83a', '#111318'); }
}

// ---- L'écran de la DÉCO ---------------------------------------------------------------------------
let RAFRAICHIR = null;
function deco(rafraichir) {
  const p = C.partie;
  RAFRAICHIR = rafraichir;
  Object.assign(DECO, { actif: true, prise: null, sel: null, survol: null, pan: null, glisse: false, surUI: false, pile: [], refaire: [] });
  DECO.camX = clamp(M.cam.cx || (M.joueur ? M.joueur.x : 1440), W / 2, V.LARGEUR - W / 2);
  M.controle = false; hud(false); invite(null); objectif('');
  const e = ecran(`
    <div class="hDecoHaut hDecoUI">
      <b class="titre">DÉCO</b>
      <div class="hDecoZones">${zonesDeco().map(([n], i) => `<button data-z="${i}">${n}</button>`).join('')}</div>
      <span class="hDecoAide"></span>
      <button class="hBtn petit grille" title="Grille magnétique (G)">▦ GRILLE</button>
      <button class="hBtn petit annuler" title="Annuler (Ctrl+Z)">↶</button>
      <button class="hBtn petit refaire" title="Refaire (Ctrl+Y)">↷</button>
      <button class="hBtn vert fini">TERMINER ✔</button>
    </div>
    <div class="hDecoPanneau hDecoUI"></div>
    <div class="hDecoBas hDecoUI"><div class="hDecoEtiq">À POSER<small>glisse-les dans le vaisseau</small></div><div class="hDecoBande"></div></div>
    <div class="hDecoFleche g">◀</div><div class="hDecoFleche d">▶</div>`, 'hDeco');
  e.style.pointerEvents = 'none';
  DECO.ui = e;
  e.querySelectorAll('.hDecoZones button').forEach(b => b.onclick = () => { DECO.camX = zonesDeco()[+b.dataset.z][1]; DECO.glisse = true; sfx('move'); });
  e.querySelector('.grille').onclick = basculerGrille;
  e.querySelector('.annuler').onclick = () => annuler(false);
  e.querySelector('.refaire').onclick = () => annuler(true);
  e.querySelector('.fini').onclick = terminer;
  window.addEventListener('keydown', clavierDeco, true);
  window.addEventListener('wheel', moletteDeco, { passive: false });
  window.addEventListener('pointermove', survolUI, true);
  panneau(); bande(); majBoutons();
  sfx('select');
}
function terminer() {
  if (!DECO.actif) return;
  const p = C.partie;
  if (DECO.prise) lacher(true);
  DECO.actif = false; DECO.prise = null; DECO.pan = null; DECO.sel = null; DECO.ui = null;
  window.removeEventListener('keydown', clavierDeco, true);
  window.removeEventListener('wheel', moletteDeco, { passive: false });
  window.removeEventListener('pointermove', survolUI, true);
  M.cam.plan = null;
  sauver(p); fermerEcrans(); M.controle = true; hud(true); sfx('select');
  if (RAFRAICHIR) RAFRAICHIR();
}
function majBoutons() {
  const e = DECO.ui; if (!e) return;
  e.querySelector('.grille').classList.toggle('cyan', DECO.grille);
  e.querySelector('.annuler').disabled = !DECO.pile.length;
  e.querySelector('.refaire').disabled = !DECO.refaire.length;
}
// l'aide en haut, la zone en cours, les flèches de bord : seulement quand ça change
let derniereAide = '';
function majBandeau() {
  const e = DECO.ui; if (!e) return;
  const pr = DECO.prise && !DECO.prise.attente ? DECO.prise : null;
  const aide = pr ? `<b>Lâche</b> pour poser · approche du bord pour aller plus loin · <kbd>R</kbd> retourner · <kbd>Échap</kbd> annuler${pr.ok ? '' : ' · <b class="non">PAS ICI : c\'est bloqué</b>'}`
    : DECO.sel ? `<b>Glisse-le</b> pour le déplacer · réglages à droite · <kbd>Suppr</kbd> ranger · <kbd>Ctrl</kbd>+<kbd>Z</kbd> annuler`
      : `<b>Clique</b> un objet pour le choisir · <b>glisse</b> le vide, <kbd>◀</kbd> <kbd>▶</kbd> ou la molette pour parcourir le vaisseau`;
  if (aide !== derniereAide) { derniereAide = aide; e.querySelector('.hDecoAide').innerHTML = aide; }
  const z = DECO.camX < 960 ? 0 : DECO.camX < 1920 ? 1 : 2;
  e.querySelectorAll('.hDecoZones button').forEach((b, i) => b.classList.toggle('on', i === z));
  e.classList.toggle('glisse', !!pr);
  // le panneau passe à gauche quand l'objet choisi est dans la moitié droite (pour ne pas le cacher)
  const so = trouver(DECO.sel);
  const xs = so ? so.x - DECO.camX + W / 2 : 0;
  const gauche = !!so && (e.classList.contains('gauche') ? xs > W * .42 : xs > W * .55);
  e.classList.toggle('gauche', gauche);
  e.classList.toggle('vide', !so);
}

// la rangée de pastilles de couleur (+ la couleur d'origine, + la couleur libre)
function pastilles(actuelle, origine, liste, surChoix) {
  const box = el('div', 'hCouleurs');
  const marquer = c => box.querySelectorAll('.hPastille').forEach(x => x.classList.toggle('on', x.dataset.c === c));
  const ajouter = (c, cls, titre) => {
    const d = el('div', 'hPastille ' + cls); if (c) { d.style.background = c; d.dataset.c = c; } d.title = titre || '';
    box.appendChild(d); return d;
  };
  if (origine) ajouter(origine, 'origine', 'Couleur d\'origine').onclick = () => { memoriser(); surChoix(null); marquer(origine); sfx('move'); };
  for (const c of liste) ajouter(c, '').onclick = () => { memoriser(); surChoix(c); marquer(c); sfx('move'); };
  ajouter(null, 'libre', 'Couleur libre').onclick = ev => {
    memoriser();
    const r = DECO.ui.getBoundingClientRect(), pn = DECO.ui.querySelector('.hDecoPanneau').getBoundingClientRect();
    const pl = palette(DECO.ui, actuelle(), (c) => { surChoix(c); marquer(c); }, 0, 0);
    pl.classList.add('hDecoUI');
    pl.style.left = Math.max(4, pn.left - r.left - pl.offsetWidth - 10) + 'px'; pl.style.top = (pn.top - r.top) + 'px';
  };
  marquer(actuelle());
  return box;
}
// le curseur de teinte (on garde la clarté et la saturation, on tourne la couleur)
function curseurTeinte(actuelle, surChoix) {
  const r = el('div', 'hDecoTeinte', `<span class="hEtiquette">TEINTE</span><input type="range" min="0" max="359">`);
  const i = r.querySelector('input'); let base = null;
  i.value = teinteDe(actuelle());
  i.onpointerdown = () => { memoriser(); base = actuelle(); };
  i.oninput = () => surChoix(avecTeinte(base || actuelle(), +i.value));
  i.onchange = () => { base = null; sauver(C.partie); };
  return r;
}
function boutons(liste) {
  const r = el('div', 'hDecoActions');
  for (const [txt, cls, fn, off, titre] of liste) {
    const b = el('button', 'hBtn petit ' + (cls || ''), txt); b.onclick = () => { fn(); }; if (off) b.disabled = true; if (titre) b.title = titre;
    r.appendChild(b);
  }
  return r;
}
function focusTexte() { setTimeout(() => { const i = DECO.ui && DECO.ui.querySelector('.hDecoPanneau input.texte'); if (i) { i.focus(); i.select(); } }, 30); }

// Le panneau de droite : le vaisseau, le meuble choisi ou le texte choisi
function panneau() {
  const e = DECO.ui; if (!e) return;
  const p = C.partie, box = e.querySelector('.hDecoPanneau');
  box.innerHTML = '';
  const s = DECO.sel, o = trouver(s);
  const titre = (t, sous, c) => box.appendChild(el('div', 'hDecoTete', `<div><b>${echapper(t)}</b>${sous ? `<small style="color:${c || '#3a4256'}">${sous}</small>` : ''}</div>`));
  const etiq = t => box.appendChild(el('div', 'hEtiquette', t));
  if (!o) {
    titre('TON VAISSEAU', 'Rien de choisi');
    etiq('NOM');
    const nom = el('input', 'hChamp'); nom.maxLength = 16; nom.value = p.vaisseau.nom;
    nom.onfocus = () => memoriser();
    nom.oninput = () => { p.vaisseau.nom = nom.value.toUpperCase() || 'AEROWORLD'; sauver(p); };
    box.appendChild(nom);
    etiq('COULEUR DU NOM');
    box.appendChild(pastilles(() => p.vaisseau.coque, null, COUL_NOM, c => { p.vaisseau.coque = c || '#35e0ff'; sauver(p); }));
    box.appendChild(el('div', 'hDecoAstuces', `<b>COMMENT ÇA MARCHE</b>
      <p><i>1</i> <b>Glisse</b> un meuble ou un texte de la bande du bas dans le vaisseau.</p>
      <p><i>2</i> <b>Clique</b> un objet : il se cerne d'or. Change sa couleur, retourne-le, range-le…</p>
      <p><i>3</i> <b>Glisse-le</b> pour le déplacer. <span class="non">Rouge</span> = pas de place.</p>
      <p><i>4</i> Tu t'es trompé ? <kbd>Ctrl</kbd>+<kbd>Z</kbd>.</p>`));
    return;
  }
  if (s.type === 'meuble') {
    const d = OBJETS[o.id], r = RARETES[d.rarete];
    const tete = titre(d.nom.toUpperCase(), (d.mural ? 'Au mur · ' : d.sol ? 'Au sol · ' : '') + r.nom, r.couleur);
    const ic = el('div', 'ic'); ic.appendChild(iconeObjet(o.id, o.coul)); tete.prepend(ic);
    const peindre = c => { if (c) o.coul = c; else delete o.coul; ic.innerHTML = ''; ic.appendChild(iconeObjet(o.id, o.coul)); sauver(p); };
    etiq('COULEUR');
    box.appendChild(pastilles(() => couleurDe(o), COUL_ORIGINE[o.id], COULEURS_DECO, peindre));
    box.appendChild(curseurTeinte(() => couleurDe(o), peindre));
    const n = libres(p, o.id).length;
    box.appendChild(boutons([
      ['↔ RETOURNER', '', () => { memoriser(); retourner(o); sauver(p); }, false, 'R ou clic droit'],
      [`⧉ DUPLIQUER${n ? ' (' + n + ')' : ''}`, '', dupliquer, !n, n ? 'Ctrl+D' : 'Il faut en avoir un autre dans la bande'],
      ...(estPlat(o) ? [['▲ DEVANT', '', () => calque(1)], ['▼ DERRIÈRE', '', () => calque(-1)]] : []),
      ['📦 RANGER', 'rouge', supprimer, false, 'Suppr : le remettre dans la bande'],
    ]));
    if (!estPlat(o)) box.appendChild(el('div', 'hAide hDecoNote', 'Debout, il passe devant ou derrière selon sa place au sol.'));
    return;
  }
  // un texte (ou le nom du vaisseau)
  titre(s.type === 'nom' ? 'NOM DU VAISSEAU' : 'TEXTE', auSol(o) ? 'Peint au sol' : 'Au mur');
  const champ = el('input', 'hChamp texte'); champ.maxLength = s.type === 'nom' ? 16 : 24; champ.value = o.texte;
  champ.onfocus = () => memoriser();
  champ.oninput = () => { o.texte = s.type === 'nom' ? champ.value : champ.value; sauver(p); };
  box.appendChild(champ);
  const choix = (liste, actuel, fn) => {
    const r = el('div', 'hDecoChoix');
    for (const [v, txt] of liste) {
      const b = el('button', 'hOnglet' + (v === actuel ? ' on' : ''), txt);
      b.onclick = () => { memoriser(); fn(v); r.querySelectorAll('.hOnglet').forEach(x => x.classList.toggle('on', x === b)); borner(o, s.type); sauver(p); sfx('move'); };
      r.appendChild(b);
    }
    box.appendChild(r);
  };
  etiq('STYLE'); choix(Object.entries(STYLES_TEXTE), o.style, v => { o.style = v; });
  etiq('TAILLE'); choix(TAILLES_TEXTE.map((t, i) => [i + 1, t]), o.taille, v => { o.taille = v; });
  etiq('COULEUR');
  const peindre = c => { o.couleur = c || COUL_TEXTE[o.style]; sauver(p); };
  box.appendChild(pastilles(() => o.couleur, null, COULEURS_DECO, peindre));
  box.appendChild(curseurTeinte(() => o.couleur, peindre));
  box.appendChild(boutons(s.type === 'nom' ? [['▲ DEVANT', '', () => calque(1)], ['▼ DERRIÈRE', '', () => calque(-1)]] : [
    ['⧉ DUPLIQUER', '', dupliquer, false, 'Ctrl+D'],
    ['▲ DEVANT', '', () => calque(1)], ['▼ DERRIÈRE', '', () => calque(-1)],
    ['🗑 EFFACER', 'rouge', supprimer, false, 'Suppr'],
  ]));
}

// La bande du bas : les textes à poser, puis les meubles de l'inventaire pas encore posés
function bande() {
  const e = DECO.ui; if (!e) return;
  const p = C.partie, box = e.querySelector('.hDecoBande');
  const sx = box.scrollLeft;
  box.innerHTML = '';
  const carte = (cls, ic, nom, info, carteDef) => {
    const c = el('div', 'hDecoCarte ' + cls, `<div class="ic"></div><div class="n">${nom}</div>${info ? `<div class="x">${info}</div>` : ''}`);
    c.querySelector('.ic').appendChild(ic);
    c.title = 'Glisse-le dans le vaisseau (ou clique pour le poser au milieu)';
    c.ondragstart = ev => ev.preventDefault();
    c.onpointerdown = ev => { if (ev.button !== 0) return; ev.preventDefault(); DECO.prise = { attente: true, carte: carteDef, clic: true }; DECO.surUI = true; sfx('move'); };
    box.appendChild(c);
    return c;
  };
  for (const st of Object.keys(STYLES_TEXTE)) carte('texte', apercuTexte(st, COUL_TEXTE[st]), '+ TEXTE<br>' + STYLES_TEXTE[st], null, { kind: 'texte', style: st });
  const groupes = new Map();
  for (const o of libres(p)) groupes.set(o.id, (groupes.get(o.id) || 0) + 1);
  for (const [id, n] of groupes) {
    const d = OBJETS[id], c = carte('', iconeObjet(id), echapper(d.nom), n > 1 ? '×' + n : null, { kind: 'meuble', id });
    c.style.borderBottomColor = RARETES[d.rarete].couleur;
  }
  if (!groupes.size) box.appendChild(el('div', 'hDecoVide', p.meubles.length
    ? 'Tous tes meubles sont posés.<br>Ouvre des <b>caisses</b> (chaque monde a les siennes) pour en avoir d\'autres !'
    : 'Pas encore de meuble.<br>Ouvre des <b>caisses</b> à la machine à caisses !'));
  box.scrollLeft = sx;
}


// ---- Le lapin de compagnie --------------------------------------------------------------
// Un lapin crétin clandestin a élu domicile à bord : il colle aux basques du héros,
// trottine derrière lui et crie de temps en temps. On peut le caresser (E).
const CRIS_LAPIN = ['BWAH ?', 'BWAAAAH !', 'bwah…', 'BWAH BWAH !', '*renifle*', 'BWAAAAAAAAAH !!!'];
const PAROLES_LAPIN = [
  ['BWAAAH ! ♥', '#ff7fd0'], ['bwah… (il se frotte contre ta jambe)', '#ffffff'],
  ['BWAH ! (il te mord un peu le doigt)', '#ffd83a'], ['BWAAAAAH !!! (il fait le tour du vaisseau en hurlant)', '#ff5a5a'],
  ['*il te tend une ventouse, c\'est un cadeau*', '#9fe8ff'],
];
function lapinDeCompagnie(p) {
  const nom = (p.lapin && p.lapin.nom) || 'BWABWA';
  let criT = 4 + Math.random() * 6, n = 0;
  const l = ajouterPnj({ ck: 'lapin', x: V.DEPART[0] - 60, y: V.DEPART[1] - PIED + 20, face: 1, taille: .62, nom, couleurNom: '#ffffff', invite: 'CARESSER',
    async parler() {
      const [t, c] = PAROLES_LAPIN[n++ % PAROLES_LAPIN.length];
      texteFlottant(l.x, l.y - 70, t, c, 13); onde(l.x, l.y + 30, '#ff7fd0', 60, .35); sfx('catch');
      l.sautT = .5;
    },
    maj(q, dt) {
      const j = M.joueur; if (!j) return;
      // il suit le héros, un peu derrière lui, sans lui marcher dessus
      const bx = j.x - (j.face || 1) * 56, by = j.y + 18, d = Math.hypot(bx - q.x, by - q.y);
      if (d > 46 && !q.cible) q.cible = { x: bx, y: by, v: Math.min(330, 120 + d * 1.4) };
      if (q.cible && Math.hypot(q.cible.x - bx, q.cible.y - by) > 30) { q.cible.x = bx; q.cible.y = by; }
      if (!q.cible && Math.abs(j.x - q.x) > 4) q.face = j.x > q.x ? 1 : -1;
      // de petits bonds quand il trottine, un grand quand on le caresse
      q.sautT = Math.max(0, (q.sautT || 0) - dt);
      q.z = q.sautT > 0 ? Math.sin((1 - q.sautT / .5) * Math.PI) * 26 : q.moving ? Math.abs(Math.sin(M.temps * 14)) * 6 : 0;
      criT -= dt;
      if (criT <= 0) { criT = 6 + Math.random() * 9; texteFlottant(q.x, q.y - 64, CRIS_LAPIN[Math.floor(Math.random() * CRIS_LAPIN.length)], '#ffffff', 10); }
    } });
  return l;
}
