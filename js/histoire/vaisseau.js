// ---------------------------------------------------------------------------
// LE VAISSEAU AEROWORLD (le prompt, section 5) : on s'y promène librement.
//   à gauche   le COCKPIT (la carte de la planète, les chapitres)
//              la console DÉCO (placer les meubles, nom et couleur du vaisseau)
//   au centre  le SALON, ses meubles ; Léon, fixe ; Neegy sur son lit médical
//   à droite   la MACHINE À CAISSES, la MACHINE À SOUS juste à côté,
//              la GARDE-ROBE (mannequin) et le casier (inventaire)
// ---------------------------------------------------------------------------
import { M, ajouterPnj, ajouterProp, chargerSalle, texteFlottant, onde } from './moteur.js';
import { C, L, parler, cine, entrerSalle, nouveauJoueur, preparerMonde } from './contexte.js';
import { APPARENCES, hdDe, faceDe } from './personnages.js';
import { portraitHD } from '../render/hd/persos-hd.js';
const QUI_FRIC = () => ({ qui: 'GARDIEN ÉTERNEL DE LA FRICADELLE', face: portraitHD('fricadelle'), couleur: '#c24f9a', droite: true });
import { machineCaisses, machineASous, gardeRobe, inventaire } from './machines.js';
import { dessinerMeuble } from './meubles.js';
import { OBJETS } from './donnees/objets.js';
import { ecran, el, echapper, fermerEcrans, objectif, toast, hud, invite } from './ui.js';
import { sauver } from './sauvegarde.js';
import { ombreSol, neon } from './decors.js';
import { planete, projeter } from './planete.js';
import { Mouse } from '../game/state.js';
import { sfx } from '../audio/audio.js';

export const SALLE_VAISSEAU = { id: 'vaisseau', decor: 'vaisseau', fixe: true, bornes: [50, 206, 910, 540], depart: [480, 470] };

// ---- les stations, dessinées au canvas ---------------------------------------
function station(x, y, nom, couleur, dessin, action, h = 80) {
  return ajouterProp({ x, y, h, portee: 86, invite: nom, dessiner(g, p, t) { dessin(g, x, y, t, couleur); }, action });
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
export function entrerVaisseau(fx) {
  const p = C.partie;
  const j = entrerSalle(SALLE_VAISSEAU);
  const chap1 = p.progression.finis.includes(1);
  // le nom du vaisseau, au mur (on le change à la console DÉCO)
  ajouterProp({ x: 480, y: 0, sol: true, dessiner(g) { neon(g, p.vaisseau.nom, 480, 198, p.vaisseau.coque, 15); } });
  // les meubles du joueur
  for (const m of p.meubles) ajouterProp({ meuble: m, x: m.x, y: m.y, sol: !!(OBJETS[m.id] && OBJETS[m.id].sol), dy: 0, dessiner(g, pr, t) { dessinerMeuble(g, pr.meuble, t); } });
  station(110, 262, 'CARTE DU MONDE', '#35e0ff', holoTable, () => carte(fx.lancerChapitre));
  station(250, 250, 'DÉCO DU VAISSEAU', '#f2698c', (g, x, y, t, c) => borne(g, x, y, t, c), () => deco(fx.rafraichir));
  station(600, 250, 'MACHINE À CAISSES', '#5df08a', machineCaisse, () => machineCaisses(p, fx.rafraichir));
  station(700, 250, 'MACHINE À SOUS', '#f2698c', machineSous, () => machineASous(p, fx.rafraichir));
  station(800, 252, 'GARDE-ROBE', '#ffd83a', mannequin, () => gardeRobe(p, fx.rafraichir, (stats) => fx.creation(stats)));
  station(888, 252, 'INVENTAIRE', '#35e0ff', casier, () => inventaire(p, fx.rafraichir));
  // Léon (fixe), et Neegy blessé après le chapitre 1
  const leon = ajouterPnj({ ck: 'leon', x: 200, y: 420, face: 1, nom: 'LÉON', couleurNom: '#9fe8ff', invite: 'PARLER',
    async parler() { cine(true); await parler(dialogueLeon(p)); cine(false); } });
  lapinDeCompagnie(p);
  const chap2 = p.progression.finis.includes(2);
  if (chap2) {
    // après le Ch'Nord : Neegy est debout, et le Gardien Éternel de la Fricadelle est à bord
    ajouterPnj({ x: 640, y: 400, hd: hdDe(APPARENCES.neegy), face: -1, nom: 'NEEGY', invite: 'PARLER',
      async parler() { cine(true); await parler(dialogueNeegy(p)); cine(false); } });
    ajouterPnj({ ck: 'fricadelle', x: 300, y: 505, face: 1, nom: 'GARDIEN DE LA FRICADELLE', couleurNom: '#ff7fd0', invite: 'PARLER',
      async parler() { cine(true); await parler(dialogueFricadelle(p)); cine(false); } });
    if (p.progression.finis.includes(3)) {
      // après l'île : Maïa et Sora sont à bord
      ajouterPnj({ x: 520, y: 330, hd: hdDe(APPARENCES.femme), face: 1, nom: 'MAÏA', couleurNom: '#f2698c', invite: 'PARLER',
        async parler() { cine(true); await parler(dialogueMaia(p)); cine(false); } });
      ajouterPnj({ ck: 'sora', x: 860, y: 470, face: -1, nom: 'SORA', couleurNom: '#ff5a5a', invite: 'PARLER',
        async parler() { cine(true); await parler(dialogueSora(p)); cine(false); } });
    }
  } else if (chap1) {
    // Neegy, allongé sur son lit médical : le dessin debout, couché sur le côté
    const H = hdDe(APPARENCES.neegy);
    ajouterProp({ x: 760, y: 470, h: 60, dessiner(g) { litMedical(g, 760, 470); } });
    ajouterProp({ x: 760, y: 471, h: 60, portee: 110, invite: 'PARLER À NEEGY', brut: true,
      dessiner(g, pr, t) {
        const img = H.image('attente', 0);
        if (img) {
          g.save(); g.translate(756, 404 + Math.sin(t * 1.6) * .8); g.rotate(-Math.PI / 2);
          g.imageSmoothingEnabled = false; g.drawImage(img, -32 * 1.5, -40 * 1.5, 64 * 1.5, 80 * 1.5);
          g.restore();
        }
        // la couverture
        g.fillStyle = '#4a7ab8'; g.fillRect(770, 418, 54, 26); g.fillStyle = '#7aaae0'; g.fillRect(770, 418, 54, 4); g.fillStyle = '#2a4a80'; g.fillRect(770, 440, 54, 4);
      },
      async action() { cine(true); await parler(dialogueNeegy(p)); cine(false); } });
  }
  cine(false);
  objectif(p.caisses.length ? `📦 ${p.caisses.length} caisse${p.caisses.length > 1 ? 's' : ''} à ouvrir` : '');
  return j;
}

// Les dialogues évolutifs
const QUI_MAIA = () => ({ qui: 'MAÏA', face: faceDe(APPARENCES.femme), couleur: '#f2698c', droite: true });
const QUI_SORA = () => ({ qui: 'SORA', face: portraitHD('sora'), couleur: '#d8262c', droite: true });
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
  { n: 4, nom: '???', lieu: 'BIENTÔT', lat: 62, lon: -120 },
];
// La carte : la planète en pixel art qui tourne dans l'espace ; on la fait
// tourner à la souris (glisser) et les chapitres restent épinglés à leur ville
function carte(lancer) {
  const p = C.partie;
  const e = ecran(`<div class="hTitre">AEROWORLD<small>CARTE DU MONDE · GLISSE POUR FAIRE TOURNER · CHOISIS TA DESTINATION</small></div>
    <div class="hCarteMonde"><canvas></canvas></div>
    <div class="hPied"><span class="hAide">Le retour au vaisseau n'est possible qu'à la fin d'un chapitre.</span><span style="flex:1"></span><button class="hBtn retour">RETOUR</button></div>`);
  const zone = e.querySelector('.hCarteMonde'), cv = zone.querySelector('canvas'), g = cv.getContext('2d');
  const LR = 160, R = 96;   // toile 320×320 pixels de jeu, planète de rayon 96
  cv.width = cv.height = LR * 2;
  // les étoiles du fond, fixes
  const etoiles = []; let s = 11;
  const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let k = 0; k < 140; k++) etoiles.push([Math.floor(r() * LR * 2), Math.floor(r() * LR * 2), r()]);
  const pins = CHAPITRES.map(c => {
    const ok = c.n === 1 || (c.n <= 3 && p.progression.finis.includes(c.n - 1)), fini = p.progression.finis.includes(c.n);
    const b = el('button', 'hBtn petit hPin ' + (ok ? (fini ? 'vert' : 'jaune') : ''), `${ok ? (fini ? '✔' : '▶') : '🔒'} CH.${c.n} · ${c.nom}<br><small>${c.lieu}</small>`);
    if (!ok) b.disabled = true;
    b.onclick = () => { sfx('select'); fini0(); fermerEcrans(); lancer(c.n); };
    zone.appendChild(b);
    return { c, b };
  });
  // on vise le chapitre 1 au départ
  let rot = CHAPITRES[0].lon * Math.PI / 180 - .35, vit = .12, glisse = null, t0 = performance.now(), vivant = true;
  cv.onpointerdown = ev => { glisse = { x: ev.clientX, rot }; cv.setPointerCapture(ev.pointerId); };
  cv.onpointermove = ev => { if (glisse) { const k = cv.getBoundingClientRect().width; rot = glisse.rot - (ev.clientX - glisse.x) / k * 4; } };
  cv.onpointerup = () => { glisse = null; };
  function image(now) {
    if (!vivant || !e.isConnected) return;
    const t = (now - t0) / 1000;
    if (!glisse) rot += vit / 60;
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
        g.fillStyle = c.n === 1 ? (on ? '#ffd83a' : '#ff5340') : '#8a96b4'; g.fillRect(Math.round(px) - 2, Math.round(py) - 2, 4, 4);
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

// ---- LA DÉCO : placer les meubles, nommer et colorer le vaisseau ----------------------
export const DECO = { actif: false, prise: null };
function deco(rafraichir) {
  const p = C.partie;
  DECO.actif = true; DECO.prise = null;
  M.controle = false; hud(false); invite(null);
  const e = ecran(`<div class="hCarte" style="margin-top:auto;display:flex;gap:1.4cqw;align-items:center;padding:1.4cqh 1.4cqw">
      <b style="font:900 2.4cqh 'Archivo Black'">DÉCO</b>
      <span class="hAide" style="color:#3a4256;flex:1">Glisse un meuble à la souris · <kbd>R</kbd> ou clic droit : le retourner. ${p.meubles.length ? '' : 'Ouvre des caisses meuble pour en avoir !'}</span>
      <span class="hEtiquette" style="color:#3a4256;min-width:0">NOM</span><input class="hChamp nom" maxlength="16" style="width:16cqw;font-size:2cqh;padding:.4cqh .6cqw">
      <span class="hEtiquette" style="color:#3a4256;min-width:0">NÉONS</span><div class="hCouleurs neons"></div>
      <button class="hBtn vert fini">TERMINÉ</button></div>`, 'transparent');
  e.style.background = 'none'; e.style.pointerEvents = 'none';
  e.firstElementChild.style.pointerEvents = 'auto';
  const nom = e.querySelector('.nom'); nom.value = p.vaisseau.nom;
  nom.oninput = () => { p.vaisseau.nom = nom.value.toUpperCase() || 'AEROWORLD'; sauver(p); };
  const box = e.querySelector('.neons');
  for (const c of ['#35e0ff', '#f2698c', '#5df08a', '#ffd83a', '#b45cff', '#ff5340']) {
    const d = el('div', 'hPastille' + (p.vaisseau.coque === c ? ' on' : '')); d.style.background = c;
    d.onclick = () => { p.vaisseau.coque = c; sauver(p); box.querySelectorAll('.hPastille').forEach(x => x.classList.toggle('on', x === d)); sfx('move'); };
    box.appendChild(d);
  }
  e.querySelector('.fini').onclick = () => { DECO.actif = false; sauver(p); fermerEcrans(); M.controle = true; hud(true); sfx('select'); rafraichir(); };
}
// la souris pendant la déco (appelée par le contrôleur)
export function sourisDeco(ev, bas) {
  if (!DECO.actif) return false;
  const p = C.partie;
  if (bas) {
    let mieux = null, dm = 60;
    for (const pr of M.props) if (pr.meuble) {
      const d = OBJETS[pr.meuble.id], [w, h] = d.taille;
      const dx = Math.abs(Mouse.x - pr.x), dy = pr.y - Mouse.y;
      if (dx < w / 2 + 6 && dy > -10 && dy < h + 10 && dx < dm) { dm = dx; mieux = pr; }
    }
    if (mieux && ev.button === 2) { mieux.meuble.rot = -(mieux.meuble.rot || 1); sfx('move'); sauver(p); return true; }
    DECO.prise = mieux ? { pr: mieux, dx: mieux.x - Mouse.x, dy: mieux.y - Mouse.y } : null;
    if (mieux) sfx('select');
  } else if (DECO.prise) { DECO.prise = null; sauver(p); sfx('catch'); }
  return true;
}
export function majDeco() {
  if (!DECO.actif || !DECO.prise) return;
  const { pr, dx, dy } = DECO.prise, d = OBJETS[pr.meuble.id];
  pr.x = pr.meuble.x = Math.max(40, Math.min(920, Mouse.x + dx));
  pr.y = pr.meuble.y = Math.max(d.mural ? 60 : 250, Math.min(d.mural ? 230 : 590, Mouse.y + dy));
}
export function toucheDeco(code) {
  if (!DECO.actif) return false;
  if (code === 'KeyR' && DECO.prise) { DECO.prise.pr.meuble.rot = -(DECO.prise.pr.meuble.rot || 1); sfx('move'); }
  return true;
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
  const l = ajouterPnj({ ck: 'lapin', x: 470, y: 480, face: 1, taille: .62, nom, couleurNom: '#ffffff', invite: 'CARESSER',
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
