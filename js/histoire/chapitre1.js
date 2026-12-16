// ---------------------------------------------------------------------------
// CHAPITRE 1 — « LE KIDNAPPING » (le prompt, section 6).
//
// Cinématique d'ouverture, puis sept salles : le hall, le centre-ville (trente
// hommes de main), le métro (trois trains, Gros Tony), la rue des Étoiles Noires, le toit (Don Kirkito : phase à
// la première personne, puis match de frisbee), le couloir des robots dorés,
// le bureau de Neegy (trois phases). Cinématique de fin, récompenses.
//
// Chaque salle est un script (async). Si le héros tombe, le contrôleur relance
// la salle depuis son début ; `$()` coupe net un script devenu périmé.
// ---------------------------------------------------------------------------
import { M, ajouterPnj, ajouterEnnemi, ajouterProp, tousVaincus, sortir, ouvrirSortie, quand, tirEnnemi, eclat, texteFlottant, pantin, blesserJoueur, cibleProche, son, selonGroupe } from './moteur.js';
import { C, L, parler, cine, marcher, attendre, entrerSalle, sauverPoint, preparerMonde } from './contexte.js';
import { APPARENCES, apparenceSbire, apparenceRobot, apparenceCostaud, apparenceLanceur, apparenceRapide, hdDe, faceDe } from './personnages.js';
import { objectif, titreSalle, fondu, toast, barreBoss, ecran, fermerEcrans, el } from './ui.js';
import { caisse, plante, ombreSol, neon, cassable, COULEURS_DEBRIS, train, TRAIN_PORTES } from './decors.js';
import { butin, OBJETS, RARETES, CAISSES, caisseConnue, mondeDuChapitre } from './donnees/objets.js';
// le monde du chapitre en cours (ses caisses, ses armures)
const mondeEnCours = () => mondeDuChapitre(C.partie && C.partie.progression && C.partie.progression.chapitre);
import { recevoir } from './machines.js';
import { sauver } from './sauvegarde.js';
import { sfx } from '../audio/audio.js';

export const ANNULE = { annule: true };
let run = 0;
export function nouveauRun() { return ++run; }
// attend une promesse, et abandonne si la salle a été relancée entre-temps
function garde(r) { return async p => { const v = await p; if (r !== run) throw ANNULE; return v; }; }

// Les salles : le décor, où l'on peut marcher (le centre du perso), la sortie
const B = [50, 206, 910, 540];
export const SALLES = {
  immeuble: { id: 'immeuble', decor: 'immeuble', bornes: [40, 340, 920, 540], depart: [480, 560] },
  appartement: { id: 'appartement', decor: 'appartement', bornes: B, depart: [96, 230] },
  hall: { id: 'hall', decor: 'hall', bornes: B, depart: [480, 520], sortie: [130, 196, 240, 226], texteSortie: '▲ SORTIE', titre: 'LE HALL', sous: 'SALLE 1',
    cassables: [['cartons', 820, 520], ['vase', 590, 270]] },
  centreville: { id: 'centreville', decor: 'centreville', bornes: B, depart: [120, 420], sortie: [870, 300, 960, 520], texteSortie: 'MÉTRO ►',
    murs: [[370, 386, 590, 428]], titre: 'CENTRE-VILLE', sous: 'SALLE 2',
    cassables: [['poubelle', 230, 300], ['borne', 300, 520], ['baril', 700, 300], ['cartons', 820, 470], ['poubelle', 640, 540], ['bouteilles', 150, 520]] },
  metro: { id: 'metro', decor: 'metro', bornes: B, depart: [80, 420], sortie: [40, 206, 920, 236], texteSortie: '▲ MONTE DANS LE MÉTRO', titre: 'STATION AEROPOLIS-CENTRE', sous: 'SALLE 3',
    cassables: [['poubelle', 120, 300], ['borne', 560, 290], ['cartons', 840, 520], ['bouteilles', 380, 540]] },
  rue: { id: 'rue', decor: 'rue', bornes: B, depart: [80, 420], sortie: [830, 196, 930, 228], texteSortie: '▲ N°42', titre: 'RUE DES ÉTOILES NOIRES', sous: 'SALLE 4',
    cassables: [['poubelle', 360, 280], ['poubelle', 400, 290], ['cartons', 700, 290], ['bouteilles', 860, 500], ['baril', 560, 540]] },
  toit: { id: 'toit', decor: 'toit', bornes: [50, 230, 910, 540], depart: [480, 520], titre: 'LE TOIT', sous: 'SALLE 5 · DON KIRKITO' },
  couloir: { id: 'couloir', decor: 'couloir', bornes: B, depart: [80, 400], sortie: [860, 196, 950, 228], texteSortie: '▲ BUREAU', titre: 'LE COULOIR DORÉ', sous: 'SALLE 6',
    cassables: [['vase', 160, 280], ['vase', 520, 280], ['vase', 340, 540], ['vase', 700, 540]] },
  bureau: { id: 'bureau', decor: 'bureau', bornes: [50, 250, 910, 540], depart: [480, 530], murs: [[340, 290, 620, 322]], titre: 'LE BUREAU DE NEEGY', sous: 'SALLE 7 · BOSS' },
};
export const ORDRE = ['hall', 'centreville', 'metro', 'rue', 'toit', 'couloir', 'bureau'];

// ---- Les accessoires des salles ----------------------------------------------------
// Chacun est dessiné par un dessin NOMMÉ, avec ses réglages : la coop en ligne
// envoie ce nom et ces réglages aux coéquipiers, qui le dessinent à l'identique.
export const DESSINS_PROPS = {
  caisseFouille(g, p, t, x, y) {
    caisse(g, x - 24, y - 6, 48, 42, p.fait ? '#4a3420' : '#6a4a2a');
    if (!p.fait) { g.save(); g.globalAlpha = .4 + .3 * Math.sin(t * 4); g.fillStyle = '#ffd83a'; g.fillRect(x - 24, y - 10, 48, 3); g.restore(); }
  },
  bureauConcierge(g) {
    ombreSol(g, 700, 330, 80, 10);
    g.fillStyle = '#5a3a22'; g.fillRect(630, 286, 140, 46); g.fillStyle = '#6a4a2a'; g.fillRect(626, 280, 148, 10);
    g.fillStyle = '#c8c0a8'; g.fillRect(650, 272, 24, 8); g.fillStyle = '#ffd86a'; g.fillRect(740, 266, 8, 14);
  },
  plante(g, p, t, x, y, k) { plante(g, x, y, k); },
  caisse(g, p, t, x, y, w, h, c) { caisse(g, x, y, w, h, c); },
  cassable(g, p, t, type) { cassable(g, type, p.x, p.y, p.fait, t); },
  train(g, p, t, t0, reste) { train(g, t, t0, reste); },
};
// Les objets qui cassent sous le disque (le moteur les pose à chaque salle)
M.creerCassable = ([type, x, y]) => propDessine('cassable', [type], { x, y, cassable: true, rayon: type === 'borne' ? 18 : 26, type });
export function propDessine(nom, args, o = {}) {
  return ajouterProp({ ...o, net: [nom, ...args], dessiner(g, p, t) { DESSINS_PROPS[nom](g, p, t, ...args); } });
}
// Ce qu'un joueur gagne en route : chez lui s'il joue sur cette machine, sinon
// envoyé à son navigateur par la coop.
export function donner(j, quoi) {
  if (j && j.distant && M.reseau && M.reseau.donner) {
    M.reseau.donner(j, quoi);
    if (quoi.credits) texteFlottant(j.x, j.y - 80, '+' + quoi.credits + ' ◈', '#ffd83a', 13);
    return;
  }
  recevoirDon(quoi, j || M.joueur);
}
export function recevoirDon(quoi, j) {
  const p = C.partie;
  if (quoi.caisse) {
    const t = caisseConnue(quoi.caisse);
    p.caisses.push(t);
    sfx('coGain');
    toast('📦 ' + CAISSES[t].nom + ' trouvée — à ouvrir dans le vaisseau', CAISSES[t].couleur);
  } else if (quoi.credits) {
    p.monnaie += quoi.credits;
    if (j) texteFlottant(j.x, j.y - 80, '+' + quoi.credits + ' ◈', '#ffd83a', 13);
    sfx('move');
  } else if (quoi.objet) {
    recevoir(p, quoi.objet);
    const d = OBJETS[quoi.objet];
    toast((d.type === 'armure' ? '🛡 ' : '✚ ') + d.nom + ' (' + RARETES[d.rarete].nom + ')', RARETES[d.rarete].couleur);
    sfx('coGain');
  }
  sauver(p);
}
export function propCaisse(x, y) {
  return propDessine('caisseFouille', [x, y], {
    x, y, h: 70, portee: 70, invite: 'FOUILLER',
    action(p, j) {
      p.fait = true;
      // la caisse du monde où l'on est (chapitre 2 : le Ch'Nord…) ; à Aeropolis, une des trois
      const m = mondeEnCours();
      const t = m !== 'aeropolis' ? m : Math.random() < .5 ? 'armure' : Math.random() < .5 ? 'meuble' : 'bonus';
      donner(j, { caisse: t });
      eclat(x, y, '#ffd83a', 20, 220);
    },
  });
}

// Les hommes de main, les robots
let nSbire = 0;
function sbire(x, y, plus = {}) {
  return ajouterEnnemi({ type: 'gangster', x, y, hd: hdDe(apparenceSbire(nSbire++)), entree: true, couleur: '#4a7aff', ...plus });
}
let nAutre = 0;
function rapide(x, y, plus = {}) { return ajouterEnnemi({ type: 'rapide', x, y, hd: hdDe(apparenceRapide(nAutre++)), entree: true, couleur: '#35e0ff', ...plus }); }
function lanceur(x, y, plus = {}) { return ajouterEnnemi({ type: 'lanceur', x, y, hd: hdDe(apparenceLanceur(nAutre++)), entree: true, couleur: '#5df08a', ...plus }); }
function costaud(x, y, plus = {}) { return ajouterEnnemi({ type: 'costaud', x, y, hd: hdDe(apparenceCostaud(nAutre++)), entree: true, couleur: '#ff9a2a', ...plus }); }
const FABRIQUE = { g: sbire, r: rapide, l: lanceur, c: costaud, b: (x, y, o) => robot(x, y, o), be: (x, y, o) => robot(x, y, { eventail: true, ...o }) };
// Une vague : { g: 4, l: 1, … } (batteurs, rapides, lanceurs, costauds, robots),
// multipliée selon le nombre de joueurs. Jamais plus de MAX debout à la fois :
// les suivants arrivent au fur et à mesure.
const MAX_DEBOUT = 8;
const debout = () => M.ennemis.filter(e => !e.mort).length;
function composer(v) {
  const l = [];
  for (const [k, n] of Object.entries(v)) for (let i = 0; i < selonGroupe(n); i++) l.push(k);
  // mélangés, pour que les types arrivent ensemble
  for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; }
  return l;
}
async function lacher($, v, ou, pause = 160) {
  const l = composer(v);
  for (const k of l) {
    await $(quand(() => debout() < MAX_DEBOUT));
    const [x, y] = ou(k); FABRIQUE[k](x, y); await $(attendre(pause));
  }
  return l.length;
}
function robot(x, y, plus = {}) {
  return ajouterEnnemi({ type: 'robot', x, y, hd: hdDe(apparenceRobot()), entree: true, lourd: true, couleur: '#ffd83a', rayon: 34, ...plus });
}

// Le butin des ennemis et ce qu'on ramasse
export function brancherButin() {
  M.surButin = e => butin(e.type, Math.random, mondeEnCours());
  M.surRamasser = (b, j) => donner(j, b.type === 'credits' ? { credits: b.n } : { objet: b.id });
}

// ---- LA CINÉMATIQUE D'OUVERTURE ---------------------------------------------------
async function ouverture($) {
  // Scène 1 : l'immeuble, la nuit, le ruban de police
  const j = entrerSalle(SALLES.immeuble);
  cine(true);
  j.x = 60; j.y = 470;
  const pol = ajouterPnj({ x: 760, y: 440, hd: hdDe(APPARENCES.policier), face: -1, nom: 'POLICE' });
  await $(fondu(false));
  await $(parler([L(null, 'Aeropolis. Il est 2 h du matin. Les néons ne dorment jamais.')]));
  await $(marcher(j, 430, 430, 260));
  j.face = 1;
  await $(attendre(500));
  await $(parler([L(null, 'Un ruban jaune barre l\'entrée de son immeuble. Des voitures de police partout.'), L('heros', '…Non. Non, non, non.')]));
  await $(marcher(j, 480, 380, 260));
  await $(fondu(true));
  // Scène 2 : l'appartement retourné
  const j2 = entrerSalle(SALLES.appartement);
  cine(true);
  j2.x = 96; j2.y = 230;
  const policier = ajouterPnj({ x: 760, y: 380, hd: hdDe(APPARENCES.policier), face: -1, nom: 'POLICIER' });
  const leon = ajouterPnj({ hd: null, ck: 'leon', x: 1010, y: 300, face: -1, nom: 'LÉON', couleurNom: '#9fe8ff' });
  await $(fondu(false));
  await $(marcher(j2, 300, 380, 140));
  await $(parler([L(null, 'Les meubles renversés. Du verre partout. Des traces de lutte.')]));
  await $(marcher(j2, 460, 450, 110));
  j2.forceFr = 'dive'; j2.diveDown = .2;
  await $(attendre(600));
  await $(photo());
  j2.forceFr = null; j2.diveDown = 0;
  await $(parler([L(null, 'Il ramasse la photo de sa femme. Il la serre contre lui.')]));
  // Scène 3 : le policier
  await $(marcher(policier, 560, 430, 110));
  policier.face = -1; j2.face = 1;
  await $(parler([
    L('policier', 'Monsieur… nous avons constaté une effraction. Votre épouse a disparu.'),
    L('heros', 'Disparu ? Qu\'est-ce que vous voulez dire par « disparu » ?'),
    L('policier', 'Pour l\'instant, nous ne pouvons pas vous dire qui nous soupçonnons. L\'enquête est en cours. Nous faisons tout notre possible.'),
    L(null, 'Il serre la photo plus fort.'),
  ]));
  // Scène 4 : Léon, en privé
  await $(marcher(leon, 700, 330, 170));
  leon.face = -1;
  await $(attendre(300));
  await $(marcher(policier, 820, 470, 120));
  await $(parler([L(null, 'Léon jette un coup d\'œil au policier, puis prend le héros à part, près de la fenêtre.')]));
  await Promise.all([$(marcher(leon, 700, 250, 130)), $(marcher(j2, 610, 260, 130))]);
  leon.face = -1; j2.face = 1;
  await $(parler([
    L('leon', 'Écoute, je vais te dire ce que je sais, mais tu ne dois rien faire de stupide.'),
    L('heros', 'Je veux juste retrouver ma femme, Léon.'),
    L('leon', 'Les pistes mènent vers Don Kirkito. Un gangster local, dangereux. Il a des hommes partout, il recrute des jeunes paumés… Il se cache dans le centre-ville.'),
    L('heros', 'Don Kirkito… C\'est lui qui l\'a prise ?'),
    L('leon', 'Je ne sais pas. Mais c\'est la seule piste qu\'on a. Enquête, pose des questions, mais ne cherche pas à te faire justice toi-même.'),
    L('leon', 'Si tu veux la retrouver, suis les règles. Et surtout… ne fais confiance à personne. *Même pas à moi.*'),
  ]));
  await $(marcher(leon, 760, 400, 110));
  await $(parler([L(null, 'Léon pose une main sur son épaule, puis s\'éloigne. Par la fenêtre, la ville cyberpunk s\'étend à perte de vue.')]));
  j2.face = 1;
  await $(attendre(900));
  await $(marcher(j2, 96, 236, 220));
  await $(fondu(true));
}
function photo() {
  return new Promise(r => {
    const e = ecran(`<div style="margin:auto;display:flex;flex-direction:column;align-items:center;gap:2cqh">
      <div class="hCarte" style="transform:rotate(-4deg);padding:1.4cqh 1.4cqh 4cqh;background:#f8f4ea">
        <div style="width:26cqh;height:30cqh;background:linear-gradient(180deg,#f2a0b8,#7a3a6a);display:flex;align-items:flex-end;justify-content:center;overflow:hidden" class="ph"></div>
        <div style="font:400 3cqh 'Great Vibes',cursive;text-align:center;margin-top:1cqh;color:#3a2a2a">Pour toujours ♥</div>
      </div><div class="hAide">ESPACE / CLIC</div></div>`, 'transparent');
    const c = faceDe(APPARENCES.femme), big = document.createElement('canvas');
    big.width = 64; big.height = 80; big.getContext('2d').drawImage(c, 0, 0);
    big.style.cssText = 'height:118%;image-rendering:pixelated;margin-bottom:-12%';
    e.querySelector('.ph').appendChild(big);
    const fin = () => { window.removeEventListener('keydown', k, true); e.remove(); r(); };
    const k = ev => { if (['Space', 'Enter', 'KeyE'].includes(ev.code)) { ev.preventDefault(); ev.stopPropagation(); fin(); } };
    setTimeout(() => { window.addEventListener('keydown', k, true); e.onclick = fin; }, 400);
  });
}

// ---- SALLE 1 : LE HALL -------------------------------------------------------------
async function hall($) {
  const S = SALLES.hall;
  entrerSalle(S);
  // le bureau du concierge, les plantes
  propDessine('bureauConcierge', [], { x: 700, y: 292, dy: 30 });
  propDessine('plante', [330, 262, 1.1], { x: 330, y: 262 });
  propDessine('plante', [880, 262, 1.2], { x: 880, y: 262 });
  propCaisse(110, 470);
  let parle = false;
  const concierge = ajouterPnj({ x: 700, y: 250, hd: hdDe(APPARENCES.concierge), face: -1, nom: 'CONCIERGE', invite: 'PARLER',
    async parler() {
      cine(true);
      if (!parle) await $(parler([
        L('heros', 'Bonjour. Je cherche des informations sur Don Kirkito.'),
        L('concierge', 'Don Kirkito ? Monsieur, je ne veux pas de problèmes…'),
        L('heros', 'Je ne vous causerai pas d\'ennuis. Je veux juste savoir.'),
        L('concierge', 'Il traîne dans le coin, c\'est sûr. Il recrute des jeunes paumés, des gens ambitieux. Il organise des réunions… dans le centre-ville, près du vieux théâtre.'),
        L('concierge', 'C\'est tout ce que je sais. Je vous en prie, ne dites pas que c\'est moi…'),
        L(null, 'Le concierge regarde au loin, comme s\'il voyait un danger invisible.'),
      ]));
      else await $(parler([L('concierge', 'Le vieux théâtre, au centre-ville… Et je ne vous ai rien dit.')]));
      parle = true;
      cine(false);
      ouvrirSortie();
      objectif('Sors par la porte principale');
    } });
  cine(false);
  objectif('Parle au concierge');
  await $(fondu(false));
  titreSalle(S.titre, S.sous);
  await $(sortir());
}

// ---- SALLE 2 : LE CENTRE-VILLE -------------------------------------------------------
async function centreville($) {
  const S = SALLES.centreville;
  const j = entrerSalle(S);
  cine(false);
  await $(fondu(false));
  titreSalle(S.titre, S.sous);
  // cinq vagues qui montent en puissance : batteurs, puis lanceurs, rapides, et un costaud pour finir
  const VAGUES = [{ g: 4 }, { g: 4, l: 1 }, { g: 3, r: 2, l: 1 }, { g: 4, l: 2, r: 2 }, { g: 5, c: 1, r: 2 }];
  const TOTAL = VAGUES.reduce((n, v) => n + Object.values(v).reduce((a, k) => a + selonGroupe(k), 0), 0);
  let venus = 0;
  const vaincus = () => M.ennemis.filter(e => e.mort).length;
  const majObj = () => objectif(`Hommes de main de Kirkito : ${vaincus()} / ${TOTAL}`);
  const bords = () => {
    const r = Math.random();
    if (r < .35) return [930, 230 + Math.random() * 300];
    if (r < .6) return [40, 230 + Math.random() * 300];
    return [80 + Math.random() * 800, 210];
  };
  await $(attendre(900));
  await $(parler([L(null, 'Des silhouettes sortent des ruelles. Bleu et or : les couleurs de Kirkito. Ils l\'attendaient.')]));
  for (let v = 0; v < VAGUES.length; v++) {
    if (v === 4) await $(parler([L(null, 'Le sol tremble. Un colosse pousse les autres pour passer devant.')]));
    venus += await lacher($, VAGUES[v], bords);
    majObj();
    // la vague suivante arrive quand il n'en reste que deux debout
    await $(quand(() => { majObj(); return debout() <= (venus >= TOTAL ? 0 : 2); }));
  }
  majObj();
  await $(tousVaincus());
  // le dernier, qui tente de filer : on l'attrape par le col
  cine(true);
  objectif('');
  const fuyard = ajouterPnj({ x: 900, y: 300, hd: hdDe(apparenceSbire(3)), face: -1, nom: 'SBIRE' });
  await $(attendre(300));
  await $(marcher(j, 820, 300, 420));
  j.face = 1;
  fuyard.forceFr = 'dive'; fuyard.stun = 9;
  await $(parler([
    L(null, 'Il attrape le dernier sbire par le col.'),
    L('heros', 'Toi, tu vas me dire où je peux trouver Kirkito, ou je te fais passer un sale quart d\'heure.'),
    L({ qui: 'SBIRE', face: faceDe(apparenceSbire(3)), couleur: '#2a4ab0', droite: true }, 'D\'accord, d\'accord ! Kirkito est planqué rue des Étoiles Noires, au 42. C\'est un vieux bâtiment, à l\'angle de la rue… mais je vous préviens, il est pas seul.'),
    L('heros', 'Les Étoiles Noires… c\'est à l\'autre bout de la ville.'),
    L({ qui: 'SBIRE', face: faceDe(apparenceSbire(3)), couleur: '#2a4ab0', droite: true }, 'Le métro… la ligne 4. Mais Gros Tony tient la station. Personne passe sans payer Gros Tony.'),
  ]));
  fuyard.forceFr = null; fuyard.stun = 0;
  await $(marcher(fuyard, 1040, 200, 420));
  fuyard.cache = true;
  cine(false);
  ouvrirSortie();
  objectif('Prends le métro');
  await $(sortir());
}

// ---- SALLE 3 : LE MÉTRO (trois trains, Gros Tony) -----------------------------------
async function metro($) {
  const S = SALLES.metro;
  const j = entrerSalle(S);
  propCaisse(860, 330);
  let trainProp = null;
  const arriver = (reste = 5) => {
    if (trainProp) M.props.splice(M.props.indexOf(trainProp), 1);
    trainProp = propDessine('train', [M.temps, reste], { x: 480, y: 0, sol: true });
    son('dash'); M.secousse = Math.max(M.secousse, 4);
  };
  // ils descendent du train, par les trois portes
  const porte = () => [TRAIN_PORTES[Math.floor(Math.random() * 3)] + (Math.random() - .5) * 30, 214];
  const quai = k => k === 'l' ? [Math.random() < .5 ? 60 : 900, 300 + Math.random() * 200] : porte();
  cine(true);
  await $(fondu(false));
  titreSalle(S.titre, S.sous);
  await $(marcher(j, 200, 420, 150));
  await $(parler([
    L(null, 'La station est vide. Trop vide. Un grondement monte du tunnel.'),
    L('heros', 'Gros Tony… On va voir s\'il fait payer tout le monde.'),
  ]));
  cine(false);
  const TRAINS = [{ g: 3, r: 2 }, { g: 2, l: 2, c: 1, r: 1 }];
  let n = 0;
  for (let k = 0; k < TRAINS.length; k++) {
    objectif(`Train ${k + 1} / 3 : il arrive !`);
    arriver(6);
    await $(attendre(1900));
    n += await lacher($, TRAINS[k], quai, 220);
    objectif(`Train ${k + 1} / 3 : vide-le !`);
    await $(tousVaincus());
    if (k === 0) { toast('Le train repart… le suivant est déjà là.'); await $(attendre(1200)); }
  }
  // le troisième train : GROS TONY
  objectif('Train 3 / 3');
  arriver(9);
  await $(attendre(1900));
  const tony = costaud(486, 230, { nom: 'GROS TONY', vie: selonGroupe(1) * 300, taille: 1.5, degats: 22, entree: true, credits: [60, 90] });
  cine(true);
  await $(attendre(900));
  await $(parler([
    L({ qui: 'GROS TONY', face: faceDe(apparenceCostaud(0)), couleur: '#ff9a2a', droite: true }, 'C\'est toi qui casses tout dans MA ville ? Le ticket, c\'est ta tête.'),
    L(null, 'Il fait craquer ses doigts. Quand il gonfle, il va charger : écarte-toi, puis frappe pendant qu\'il souffle.'),
  ]));
  cine(false);
  await $(lacher($, { r: 2 }, porte, 300));
  M.boss = tony;
  objectif('Bats Gros Tony');
  await $(quand(() => { barreBoss('GROS TONY', tony.vie / tony.vieMax); return tony.mort; }));
  barreBoss(null); M.boss = null;
  await $(tousVaincus());
  cine(true);
  await $(parler([L('heros', 'Personne paie Gros Tony ce soir.'), L(null, 'Le train attend, portes ouvertes. Direction : les Étoiles Noires.')]));
  arriver(60);
  cine(false);
  ouvrirSortie();
  objectif('Monte dans le métro');
  await $(sortir());
}

// ---- SALLE 3 : LA RUE ---------------------------------------------------------------
async function rue($) {
  const S = SALLES.rue;
  const j = entrerSalle(S);
  propCaisse(380, 520);
  let parle = false;
  ajouterPnj({ x: 640, y: 222, hd: hdDe(APPARENCES.sansabri), face: -1, nom: 'SANS-ABRI', invite: 'PARLER', forceFr: 'dive', diveDown: .3,
    async parler(p) {
      cine(true);
      await $(parler([L('heros', 'Excusez-moi… vous savez où est Kirkito ?'), L('sansabri', 'Il est en haut… il t\'attend.')]));
      parle = true; cine(false);
      objectif(M.ennemis.some(e => !e.mort) ? 'Débarrasse-toi des gardes' : 'Entre au n°42');
    } });
  cine(false);
  objectif('Avance dans la rue');
  await $(fondu(false));
  titreSalle(S.titre, S.sous);
  await $(quand(() => j.x > 300));
  objectif('Débarrasse-toi des gardes');
  await $(lacher($, { g: 3 }, () => [930, 280 + Math.random() * 200]));
  await $(attendre(1800));
  await $(lacher($, { g: 2, r: 1 }, () => [40, 260 + Math.random() * 220]));
  await $(tousVaincus());
  // l'embuscade : ils sortent du bar et jettent des bouteilles depuis l'escalier de secours
  await $(attendre(600));
  toast('Ils sortent du BAR 24H !');
  await $(lacher($, { g: 2, l: 2, c: 1 }, k => k === 'l' ? [480 + Math.random() * 300, 214] : [620 + Math.random() * 60, 230]));
  await $(tousVaincus());
  objectif(parle ? 'Entre au n°42' : 'Parle au sans-abri, puis entre au n°42');
  await $(quand(() => parle));
  ouvrirSortie();
  objectif('Entre au n°42');
  await $(sortir());
}

// ---- SALLE 4 : LE TOIT (Don Kirkito) ---------------------------------------------
async function toit($, fps, matchKirkito) {
  const S = SALLES.toit;
  const j = entrerSalle(S);
  propDessine('caisse', [180, 270, 70, 56], { x: 215, y: 300 });
  propDessine('caisse', [230, 296, 46, 40, '#5a3e22'], { x: 253, y: 302 });
  propDessine('caisse', [720, 300, 80, 60, '#5a3e22'], { x: 760, y: 330 });
  const k = ajouterPnj({ x: 480, y: 250, hd: hdDe(APPARENCES.kirkito), face: -1, nom: 'DON KIRKITO', couleurNom: '#ffd83a' });
  cine(true);
  await $(fondu(false));
  titreSalle(S.titre, S.sous);
  await $(marcher(j, 480, 430, 140));
  await $(parler([
    L(null, 'Don Kirkito est au bord du toit, un fusil à la main.'),
    L('kirkito', 'Ah, te voilà. Tu as fait du chemin pour venir te faire tuer. Avec ou sans la violence de mon gang ?'),
    L(null, 'Il ne répond pas. Il sort un disque.'),
  ]));
  // LA PHASE À LA PREMIÈRE PERSONNE
  await $(fondu(true));
  const r = await $(fps());
  if (!r.ok) throw { mort: true, pourquoi: r.pourquoi };
  // Kirkito touché : au sol
  entrerSalle(S);
  const k2 = ajouterPnj({ x: 520, y: 260, hd: hdDe(APPARENCES.kirkito), face: -1, nom: 'DON KIRKITO', forceFr: 'dive', diveDown: .2 });
  M.joueur.x = 480; M.joueur.y = 430;
  cine(true);
  await $(fondu(false));
  await $(parler([
    L('kirkito', 'Bien joué… mais t\'as rien compris. Mon boss… Neegy… il est en haut. Bonne chance.'),
    L('kirkito', 'Mais avant… un vrai match. Comme au club. Si tu gagnes, la porte est à toi.'),
  ]));
  // LE MATCH DE FRISBEE CLASSIQUE
  let gagne = false;
  while (!gagne) {
    await $(fondu(true));
    gagne = await $(matchKirkito());
    entrerSalle(S);
    ajouterPnj({ x: 520, y: 260, hd: hdDe(APPARENCES.kirkito), face: -1, nom: 'DON KIRKITO', forceFr: 'dive', diveDown: .2 });
    M.joueur.x = 480; M.joueur.y = 430;
    cine(true);
    await $(fondu(false));
    if (!gagne) await $(parler([L('kirkito', 'Hé hé… Pas assez bon. On recommence ?')]));
  }
  await $(parler([L('kirkito', 'Pff… Vas-y. Il t\'attend.'), L(null, 'Kirkito s\'évanouit. Ou fait semblant.')]));
  cine(false);
}

// ---- SALLE 5 : LE COULOIR DES ROBOTS DORÉS --------------------------------------------
async function couloir($) {
  const S = SALLES.couloir;
  const j = entrerSalle(S);
  const pos = [[330, 300], [520, 260], [520, 470], [700, 330], [780, 450], [620, 400], [430, 360], [760, 260]];
  const gardes = pos.slice(0, Math.min(pos.length, selonGroupe(5))).map(([x, y]) => robot(x, y, { entree: false, face: -1 }));
  cine(true);
  await $(fondu(false));
  titreSalle(S.titre, S.sous);
  await $(marcher(j, 200, 400, 140));
  await $(parler([L({ qui: 'GARDE', face: faceDe(apparenceRobot()), couleur: '#8a5a10', droite: true }, 'LE BOSS SAVAIT QUE TU VIENDRAIS. IL T\'ATTEND.')]));
  cine(false);
  const total = gardes.length + selonGroupe(3);
  const majObj = () => objectif(`Robots dorés : ${M.ennemis.filter(e => e.mort && e.type === 'robot').length} / ${total}`);
  majObj();
  await $(quand(() => { majObj(); return gardes.filter(g => !g.mort).length <= 1; }));
  // la relève : les portes du couloir s'ouvrent, des robots à disques en éventail
  toast('Les portes s\'ouvrent : la relève arrive !');
  await $(lacher($, { b: 2, be: 1 }, () => [Math.random() < .5 ? 60 : 900, 260 + Math.random() * 240], 400));
  await $(quand(() => { majObj(); return M.ennemis.every(e => e.mort); }));
  ouvrirSortie();
  objectif('Ouvre la porte du bureau');
  await $(sortir());
}

// ---- SALLE 6 : NEEGY ---------------------------------------------------------------
async function bureau($) {
  const S = SALLES.bureau;
  const j = entrerSalle(S);
  const VIE = 900;
  const neegy = ajouterEnnemi({ type: 'boss', boss: true, x: 480, y: 270, hd: hdDe(APPARENCES.neegy), face: -1, vie: VIE, entree: false, lourd: true, rayon: 36, nom: 'NEEGY' });
  neegy.ia = () => { };
  neegy.invuln = true;
  cine(true);
  await $(fondu(false));
  titreSalle(S.titre, S.sous);
  neegy.face = 1;           // dos tourné : il regarde la ville
  await $(marcher(j, 480, 470, 140));
  await $(parler([L('neegy', 'Je savais que tu viendrais.'), L('heros', 'Où est ma femme ?')]));
  neegy.face = -1;
  await $(parler([
    L(null, 'Il se retourne. Son visage est en or.'),
    L('neegy', 'Je ne sais pas où elle est, je te jure. Je ne suis qu\'un pion dans cette histoire.'),
    L('heros', 'Tu mens.'),
    L('neegy', 'Non. Je suis un agent infiltré. Le vrai responsable est plus haut placé. Mais tu ne me croiras pas, donc… *bats-toi.*'),
  ]));
  cine(false);
  M.boss = neegy;
  neegy.invuln = false;
  const majBarre = (nom = 'NEEGY') => barreBoss(nom, neegy.vie / neegy.vieMax);
  objectif('Bats Neegy');
  // PHASE 1 : il lance des disques dorés, se protège d'un bouclier
  neegy.ia = (e, dt) => iaNeegy1(e, dt);
  neegy.renvoie = (e, p) => {
    if (!e.bouclier) return false;
    p.retour = true; p.vx *= -1; p.vy *= -1; son('bounce'); eclat(p.x, p.y, '#ffd83a', 8); return true;
  };
  await $(quand(() => { majBarre(); return neegy.vie <= neegy.vieMax * .5; }));
  // PHASE 2 : la statue dorée, invulnérable, et ses robots
  neegy.vie = neegy.vieMax * .5; neegy.invuln = true; neegy.bouclier = 0;
  M.flash = .5; M.flashCouleur = '#ffd83a'; son('sixpaths');
  neegy.forceFr = 'idle'; neegy.charging = false; neegy.sixT = 999;
  texteFlottant(neegy.x, neegy.y - 100, 'STATUE DORÉE', '#ffd83a', 22);
  neegy.fx = 'statue';
  neegy.ia = (e, dt) => iaStatue(e, dt);
  const robots = [];
  for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; robots.push(robot(480 + Math.cos(a) * 330, 400 + Math.sin(a) * 130)); await $(attendre(250)); }
  objectif('Détruis les robots dorés pour briser la statue');
  await $(quand(() => robots.every(r => r.mort)));
  neegy.invuln = false; neegy.forceFr = null; neegy.sixT = 0; neegy.fx = null;
  son('goal'); M.flash = .3;
  texteFlottant(neegy.x, neegy.y - 100, 'LA STATUE SE FISSURE !', '#fff', 18);
  objectif('Bats Neegy');
  neegy.ia = (e, dt) => iaNeegy1(e, dt, 1.25);
  await $(quand(() => { majBarre(); return neegy.vie <= neegy.vieMax * .25; }));
  // PHASE 3 : Kirkito arrive en douce… la fusion
  neegy.invuln = true; neegy.ia = () => { }; neegy.bouclier = 0; neegy.charging = false; neegy.forceFr = null;
  for (const p of M.projectiles) if (p.camp === 'ennemi') p.mort = true;
  cine(true);
  const k = ajouterPnj({ x: -40, y: 520, hd: hdDe(APPARENCES.kirkito), face: 1, nom: 'DON KIRKITO' });
  await $(marcher(k, neegy.x - 60, neegy.y + 20, 120));
  await $(parler([L(null, 'Kirkito arrive en douce, couvert de bandages. Il pose la main sur l\'épaule de Neegy…')]));
  M.flash = 1; M.flashCouleur = '#ffffff'; son('special'); M.secousse = 16;
  k.cache = true;
  neegy.hd = hdDe(APPARENCES.fusion);
  neegy.nom = 'NEEGITO';
  neegy.fx = 'halo';          // le halo lumineux qui flotte derrière eux
  await $(attendre(900));
  await $(parler([L('fusion', 'Je suis bien plus puissant qu\'à notre dernière rencontre. J\'ai survécu, et je ne te dirai jamais où elle est. Elle sert une cause bien plus noble que toi.')]));
  neegy.vieMax = VIE * .7; neegy.vie = neegy.vieMax; neegy.invuln = false;
  cine(false);
  objectif('Bats la fusion — ton ultime est prêt quand la jauge brille');
  for (const q of M.joueurs) q.ulti = Math.max(q.ulti, 70);
  neegy.ia = (e, dt) => iaFusion(e, dt);
  await $(quand(() => { majBarre('NEEGITO'); return neegy.mort; }));
  barreBoss(null);
  objectif('');
}

// ---- Les comportements de Neegy ---------------------------------------------------
function versJoueur(e) { const j = cibleProche(e) || M.joueur; const dx = j.x - e.x, dy = j.y - 12 - (e.y - 24), d = Math.hypot(dx, dy) || 1; return { x: dx / d, y: dy / d, d }; }
function iaNeegy1(e, dt, k = 1) {
  const j = cibleProche(e); if (!j || !M.controle) return;
  e.cd -= dt * 0; e.bouclier = Math.max(0, (e.bouclier || 0) - dt);
  e.face = j.x >= e.x ? 1 : -1;
  // il dérive sur la moitié haute de la pièce
  e.but = e.but && Math.hypot(e.but.x - e.x, e.but.y - e.y) > 10 ? e.but : { x: 160 + Math.random() * 640, y: 280 + Math.random() * 120 };
  if (!e.charging) { const n = Math.hypot(e.but.x - e.x, e.but.y - e.y) || 1; e.dep = { x: (e.but.x - e.x) / n * 140 * k, y: (e.but.y - e.y) / n * 140 * k }; }
  if (e.cd > 0) return;
  const r = Math.random();
  if (r < .2 && !e.bouclier) { e.bouclier = 2.2; e.cd = 1; son('trinite-bouclier'); return; }
  e.charging = true; e.charge = 0; e.forceFr = 'throw';
  e.cd = 99;
  setTimeout(() => {
    if (e.mort || e.invuln) { e.charging = false; e.forceFr = null; e.cd = 1; return; }
    const v = versJoueur(e), a0 = Math.atan2(v.y, v.x), vit = 380 * k;
    const n = r < .6 ? 3 : 1;
    for (let i = 0; i < n; i++) { const a = a0 + (i - (n - 1) / 2) * .28; tirEnnemi({ x: e.x + v.x * 30, y: e.y - 24, vx: Math.cos(a) * vit, vy: Math.sin(a) * vit, degats: 11, r: 11 }); }
    son('throw'); e.charging = false; e.forceFr = null; e.throwPoseT = .28; e.cd = (.9 + Math.random() * .6) / k;
  }, 420);
}
function iaStatue(e, dt) {
  // l'éventail en spirale, en continu (bullet hell léger)
  if (!M.controle) return;
  e.spir = (e.spir || 0) + dt;
  e.tirT = (e.tirT || 0) - dt;
  if (e.tirT <= 0) {
    e.tirT = .32;
    for (let i = 0; i < 6; i++) {
      const a = e.spir * 1.3 + i / 6 * Math.PI * 2;
      tirEnnemi({ x: e.x, y: e.y - 24, vx: Math.cos(a) * 200, vy: Math.sin(a) * 200 * .8, degats: 8, r: 8, vie: 4, couleur: '#ffe36a' });
    }
  }
}
function iaFusion(e, dt) {
  const j = cibleProche(e); if (!j || !M.controle) return;
  iaNeegy1(e, dt, 1.35);
  e.spir = (e.spir || 0) + dt;
  e.tirT = (e.tirT || 0) - dt;
  if (e.tirT <= 0) {
    e.tirT = 1.6;
    // une couronne de disques, et un tir de fusil au costard bleu
    for (let i = 0; i < 10; i++) { const a = e.spir + i / 10 * Math.PI * 2; tirEnnemi({ x: e.x, y: e.y - 24, vx: Math.cos(a) * 230, vy: Math.sin(a) * 190, degats: 9, r: 8, vie: 4, couleur: '#ffe36a' }); }
    const v = versJoueur(e);
    tirEnnemi({ x: e.x + v.x * 30, y: e.y - 30, vx: v.x * 620, vy: v.y * 620, degats: 14, r: 5, couleur: '#ff5340' });
    son('bigbounce');
  }
}

// ---- LA CINÉMATIQUE DE FIN -----------------------------------------------------------
async function fin($, entrerVaisseau) {
  const j = M.joueur, n = M.boss;
  cine(true);
  for (const p of M.projectiles) p.mort = true;
  await $(attendre(1200));
  // ils se séparent
  n.hd = hdDe(APPARENCES.neegy); n.fx = null;
  M.flash = .6; M.flashCouleur = '#fff';
  const k = ajouterPnj({ x: n.x + 70, y: n.y + 30, hd: hdDe(APPARENCES.kirkito), face: -1, nom: '', forceFr: 'dive', diveDown: .2 });
  await $(parler([L(null, 'La fusion s\'effondre. Neegy et Kirkito se séparent. Kirkito ne bouge plus.'), L(null, 'Neegy est au sol, affaibli. L\'or de son visage s\'éteint.')]));
  await $(marcher(j, n.x - 60, n.y + 30, 140));
  j.face = 1;
  await $(parler([
    L('heros', 'Parle. Où est-elle ?'),
    L('neegy', 'T\'as vu, je t\'avais dit… Là, je suis mal en point… Mets-toi à l\'abri, on n\'est pas en sécurité ici…'),
    L('heros', 'Je veux juste la retrouver !'),
    L('neegy', 'Je t\'expliquerai tout, mais pas maintenant… Ils vont venir, et ils te tueront… Fais-moi confiance… pas à moi, mais… *à la vérité.*'),
    L(null, 'Il hésite. Il regarde Kirkito, puis Neegy. Il prend une décision.'),
  ]));
  await $(fondu(true));
  // Le vaisseau, plus tard
  await $(entrerVaisseau(true));
}

export const SCRIPTS = { ouverture, hall, centreville, metro, rue, toit, couloir, bureau, fin, garde };
