// ---------------------------------------------------------------------------
// CHAPITRE 1 — « LE KIDNAPPING » (le prompt, section 6).
//
// Cinématique d'ouverture, puis sept salles : le hall (le concierge, deux sbires),
// le centre-ville (2 400 px : la ruelle, la fontaine, le Recruteur au vieux
// théâtre, le colosse), le métro (2 400 px : quai A, le péage de Gros Tony à
// tenir 30 s, quai B, Gros Tony), la rue des Étoiles Noires (2 880 px : le bar,
// la pluie de clims, la voiture du gang), le toit (1 920 px : gardes, tireurs,
// puis Don Kirkito : phase à la première personne, puis match de frisbee), le
// couloir doré (2 400 px : robots, tourelles, portique laser, le Majordome), le
// bureau de Neegy (trois phases). Cinématique de fin, récompenses.
//
// Les salles larges ont des POINTS DE REPRISE : si le groupe tombe, il reprend à
// la dernière étape passée (REPRISE), pas au début de la salle.
//
// Chaque salle est un script (async). Si le héros tombe, le contrôleur relance
// la salle depuis son début ; `$()` coupe net un script devenu périmé.
// ---------------------------------------------------------------------------
import { M, ajouterPnj, ajouterEnnemi, ajouterProp, tousVaincus, sortir, ouvrirSortie, quand, tirEnnemi, eclat, onde, texteFlottant, pantin, blesserJoueur, cibleProche, son, selonGroupe, FORMES_PROJ } from './moteur.js';
import { cadre, cadrePerso, impact, onomato, ralenti } from './cinema.js';
import { debloquerPouvoir } from './pouvoirs.js';
import * as DCV from './decors-hd/centreville.js';
import * as DME from './decors-hd/metro.js';
import * as DRU from './decors-hd/rue.js';
import * as DTO from './decors-hd/toit.js';
import * as DCO from './decors-hd/couloir.js';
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
  // les salles du dehors sont larges (la caméra suit le groupe) ; les intérieurs restent à un écran
  centreville: { id: 'centreville', decor: 'centreville', bornes: B, depart: [120, 420], sortie: [870, 300, 960, 520], texteSortie: 'MÉTRO ►',
    murs: [[370, 386, 590, 428]], titre: 'CENTRE-VILLE', sous: 'SALLE 2',
    cassables: [['bouteilles', 150, 520], ['poubelle', 300, 300], ['borne', 640, 520], ['baril', 760, 300], ['cartons', 1300, 470], ['poubelle', 1460, 540],
      ['bouteilles', 1900, 300], ['baril', 2060, 500], ['cartons', 2240, 300]] },
  metro: { id: 'metro', decor: 'metro', bornes: B, depart: [80, 420], sortie: [40, 206, 920, 236], texteSortie: '▲ MONTE DANS LE MÉTRO', titre: 'STATION AEROPOLIS-CENTRE', sous: 'SALLE 3',
    cassables: [['poubelle', 120, 300], ['borne', 560, 340], ['cartons', 1000, 520], ['bouteilles', 1300, 340], ['poubelle', 1650, 520], ['cartons', 2000, 340], ['borne', 2200, 520]] },
  rue: { id: 'rue', decor: 'rue', bornes: B, depart: [80, 420], sortie: [830, 196, 930, 228], texteSortie: '▲ N°42', titre: 'RUE DES ÉTOILES NOIRES', sous: 'SALLE 4',
    cassables: [['poubelle', 360, 280], ['poubelle', 400, 290], ['cartons', 700, 290], ['bouteilles', 860, 500], ['baril', 560, 540],
      ['cartons', 1180, 520], ['poubelle', 1500, 290], ['bouteilles', 1950, 300], ['baril', 2300, 520], ['cartons', 2620, 300]] },
  toit: { id: 'toit', decor: 'toit', bornes: [50, 230, 910, 540], depart: [480, 520], titre: 'LE TOIT', sous: 'SALLE 5 · DON KIRKITO',
    cassables: [['cartons', 340, 520], ['baril', 980, 300], ['cartons', 1200, 520]] },
  couloir: { id: 'couloir', decor: 'couloir', bornes: B, depart: [80, 400], sortie: [860, 196, 950, 228], texteSortie: '▲ BUREAU', titre: 'LE COULOIR DORÉ', sous: 'SALLE 6',
    cassables: [['vase', 160, 280], ['vase', 520, 280], ['vase', 340, 540], ['vase', 700, 540], ['vase', 1100, 520], ['vase', 1250, 280], ['vase', 1900, 300], ['vase', 2100, 540], ['vase', 2250, 280]] },
  bureau: { id: 'bureau', decor: 'bureau', bornes: [50, 250, 910, 540], depart: [480, 530], murs: [[340, 290, 620, 322]], titre: 'LE BUREAU DE NEEGY', sous: 'SALLE 7 · BOSS' },
};
export const ORDRE = ['hall', 'centreville', 'metro', 'rue', 'toit', 'couloir', 'bureau'];
// Les vraies dimensions des décors larges (comme au chapitre 4) : BORNES et
// OBSTACLES par les pieds, SORTIE par le centre du perso (les pieds 48 px plus bas)
function brancherDecors(mods) {
  for (const [id, m] of Object.entries(mods)) {
    const S = SALLES[id]; if (!S || !m) continue;
    if (m.LARGEUR) S.largeur = m.LARGEUR;
    if (m.BORNES) S.bornes = [m.BORNES[0], m.BORNES[1] - 48, m.BORNES[2], m.BORNES[3] - 48];
    if (m.OBSTACLES) S.murs = m.OBSTACLES;
    if (m.SORTIE) S.sortie = m.SORTIE;
    if (m.ENTREE) S.depart = m.ENTREE;
  }
}
brancherDecors({ centreville: DCV, metro: DME, rue: DRU, toit: DTO, couloir: DCO });

// ---- Les accessoires des salles ----------------------------------------------------
// Chacun est dessiné par un dessin NOMMÉ, avec ses réglages : la coop en ligne
// envoie ce nom et ces réglages aux coéquipiers, qui le dessinent à l'identique.
export const DESSINS_PROPS = {
  // Le logo d'Umbra, caché dans les décors : un parapluie noir et violet dont le
  // manche est une double hélice d'ADN, un œil au centre de la toile. `a` : son
  // opacité (un tag à moitié effacé, un autocollant), `s` : sa taille.
  logoUmbra(g, p, t, x, y, s = 1, a = .8) {
    g.save(); g.globalAlpha = a;
    const u = 2 * s, P = (px, py, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x + px * u), Math.round(y + py * u), Math.ceil(w * u), Math.ceil(h * u)); };
    // la toile : un dôme en marches, bord festonné
    const R = 11;
    for (let i = -R; i <= R; i++) { const hh = Math.round(Math.sqrt(R * R - i * i) * .8); P(i, -hh - 2, 1, hh + 1, '#1a0f2a'); P(i, -hh - 1, 1, hh, Math.abs(i) % 4 < 2 ? '#5a2a8a' : '#3a1a5c'); }
    for (let i = -R; i <= R; i += 4) P(i, -2, 2, 2, '#1a0f2a');
    // l'œil
    P(-4, -6, 9, 3, '#1a0f2a'); P(-3, -6, 7, 3, '#efe6ff'); P(-1, -7, 3, 5, '#1a0f2a'); P(0, -6, 1, 3, '#b07aff');
    // le manche en double hélice, puis la crosse
    for (let k = 0; k < 14; k++) { const o = Math.round(Math.sin(k * .9) * 2); P(o, k, 1, 1, '#b07aff'); P(-o, k, 1, 1, '#6a3aa8'); if (k % 3 === 0) P(Math.min(o, -o), k, Math.abs(2 * o) + 1, 1, '#3a1a5c'); }
    P(-3, 14, 4, 1, '#1a0f2a'); P(-3, 12, 1, 2, '#1a0f2a');
    g.restore();
  },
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
  // ---- les salles larges : un accessoire n'est peint que dans une fenêtre autour
  // de son x, alors ce qui traverse la salle est posé en BANDE (une copie tous
  // les 300 px, chacune peint la même chose : voir bande())
  trainA(g, p, t, t0, reste, dx) { g.save(); g.translate(dx, 0); train(g, t, t0, reste); g.restore(); },
  // une zone qui va exploser (cercle qui se remplit)
  zoneDanger(g, p, t, x, y, r, coul, t0, duree) {
    const k = Math.min(1, (t - t0) / duree);
    g.save(); g.translate(x, y); g.scale(1, .45);
    g.globalAlpha = .16 + .1 * Math.sin(t * 28); g.fillStyle = coul; g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.fill();
    g.globalAlpha = .5; g.beginPath(); g.arc(0, 0, r * k, 0, Math.PI * 2); g.fill();
    g.globalAlpha = .9; g.strokeStyle = coul; g.lineWidth = 4; g.setLineDash([10, 8]); g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.stroke();
    g.restore();
  },
  // une clim qui tombe d'une fenêtre, puis ses morceaux au sol
  climChute(g, p, t, x, y, t0, delai) {
    const k = (t - t0) / delai;
    if (k < 1) {
      const yy = y - 250 * (1 - k * k);
      g.globalAlpha = .35 + .4 * k; g.fillStyle = '#05030a'; g.fillRect(x - 26 * k, y - 4, 52 * k, 8); g.globalAlpha = 1;
      pix(g, x - 26, yy - 40, 52, 36, '#1a1c26'); pix(g, x - 24, yy - 38, 48, 32, '#8a8e99'); pix(g, x - 24, yy - 38, 48, 4, '#c9ccd4');
      for (let i = 0; i < 5; i++) pix(g, x - 18 + i * 8, yy - 30, 4, 20, '#4a4e5c');
      pix(g, x + 14, yy - 34, 6, 4, '#5df08a');
    } else if (k < 1 + 2.4 / delai) {
      g.globalAlpha = Math.max(0, 1 - (k - 1) * delai / 2.4);
      for (let i = 0; i < 7; i++) { const a = i * 2.1; pix(g, x + Math.cos(a) * (14 + i * 4), y - 6 + Math.sin(a) * 6, 10 - i, 6, i % 2 ? '#8a8e99' : '#4a4e5c'); }
      g.globalAlpha = 1;
    }
  },
  // la voiture du gang : la voie s'allume (phares), puis elle traverse la rue
  voieDanger(g, p, t, t0, yl, avant) {
    const k = t - t0; if (k > avant + 2.6) return;
    g.save(); g.globalAlpha = k < avant ? .18 + .22 * (Math.sin(t * 22) > 0 ? 1 : 0) : Math.max(0, .25 - (k - avant) * .1);
    g.fillStyle = '#ffd83a'; g.fillRect(p.x - 170, yl + 26, 340, 44);
    g.globalAlpha *= 1.6; g.fillRect(p.x - 170, yl + 26, 340, 2); g.fillRect(p.x - 170, yl + 68, 340, 2);
    g.restore();
  },
  voiture(g, p, t, t0, yl, sens, vit, avant, xa, xb) {
    const x = xVoiture(t, t0, sens, vit, avant, xa, xb); if (x === null) return;
    const b = yl + 48, f = sens;
    // les phares devant
    g.save(); g.globalAlpha = .22; g.fillStyle = '#fff2b0';
    g.beginPath(); g.moveTo(x + f * 86, b - 26); g.lineTo(x + f * 300, b - 60); g.lineTo(x + f * 300, b + 10); g.closePath(); g.fill(); g.restore();
    g.globalAlpha = .45; g.fillStyle = '#05030a'; g.fillRect(x - 96, b - 6, 192, 10); g.globalAlpha = 1;
    pix(g, x - 92, b - 40, 184, 30, '#0a0c1a');
    pix(g, x - 90, b - 38, 180, 26, '#2a4ab0'); pix(g, x - 90, b - 38, 180, 4, '#4a7aff');
    pix(g, x - 90, b - 24, 180, 4, '#ffd83a');
    pix(g, x - 50, b - 58, 96, 20, '#0a0c1a'); pix(g, x - 46, b - 56, 88, 16, '#35e0ff'); pix(g, x - 4, b - 56, 6, 16, '#2a4ab0');
    pix(g, x + f * 84 - 6, b - 34, 12, 8, '#fff2b0'); pix(g, x - f * 88 - 4, b - 32, 8, 6, '#ff2a3a');
    for (const wx of [-56, 56]) { pix(g, x + wx - 14, b - 16, 28, 18, '#0a0c1a'); pix(g, x + wx - 8, b - 12, 16, 10, '#ffd83a'); }
  },
  // un faisceau laser du couloir (deux morceaux en hauteur : y haut et bas)
  laser(g, p, t, x0, mode, t0) {
    const L = etatLaser(t, x0, mode, t0); if (!L) return;
    const y0 = 240, y1 = 590;
    g.save();
    if (!L.on) { if (L.alerte) { g.globalAlpha = Math.sin(t * 30) > 0 ? .7 : .2; g.fillStyle = '#ff5340'; for (let y = y0; y < y1; y += 16) g.fillRect(L.x - 1, y, 2, 8); } g.restore(); return; }
    for (const [w, c, a] of [[14, '#ff2a3a', .18], [6, '#ff5340', .55], [2, '#fff2f0', 1]]) {
      g.globalAlpha = a; g.fillStyle = c;
      if (L.trou) { g.fillRect(L.x - w / 2, y0, w, L.trou[0] - y0); g.fillRect(L.x - w / 2, L.trou[1], w, y1 - L.trou[1]); }
      else g.fillRect(L.x - w / 2, y0, w, y1 - y0);
    }
    g.restore();
  },
  // des sacs de sable (le poste d'un tireur)
  sacs(g, p, t, x, y) {
    for (let i = 0; i < 5; i++) { const sx = x - 50 + i * 20 + (i > 2 ? 0 : 0), sy = y - (i % 2 ? 12 : 0); pix(g, sx - 2, sy - 2, 26, 16, '#1a1208'); pix(g, sx, sy, 22, 12, '#8a6a3a'); pix(g, sx, sy, 22, 3, '#b08a52'); }
    for (let i = 0; i < 4; i++) { const sx = x - 40 + i * 20; pix(g, sx - 2, y - 22, 26, 16, '#1a1208'); pix(g, sx, y - 20, 22, 12, '#7a5a2e'); pix(g, sx, y - 20, 22, 3, '#a8804a'); }
  },
  // la petite estrade du recruteur : un micro sur pied
  micro(g, p, t, x, y) { pix(g, x - 2, y - 70, 4, 70, '#2a2a33'); pix(g, x - 6, y - 78, 12, 10, '#8a8e99'); pix(g, x - 14, y - 2, 28, 4, '#2a2a33'); },
};
// un rectangle sur la grille de 2 unités (le pixel du décor)
function pix(g, x, y, w, h, c) { g.fillStyle = c; g.fillRect(Math.round(x / 2) * 2, Math.round(y / 2) * 2, Math.max(2, Math.round(w / 2) * 2), Math.max(2, Math.round(h / 2) * 2)); }
// où est la voiture (null : pas encore partie ou déjà passée)
function xVoiture(t, t0, sens, vit, avant, xa, xb) {
  const k = t - t0 - avant; if (k < 0) return null;
  const x = sens > 0 ? xa + k * vit : xb - k * vit;
  return x < xa - 10 || x > xb + 10 ? null : x;
}
// un laser : 'fixe' (allumé, éteint, il prévient avant), 'balaye' (il va et vient, avec un trou qui monte et descend)
function etatLaser(t, x0, mode, t0) {
  const k = t - t0; if (k < 0) return null;
  if (mode === 'fixe') { const c = k % 3; return { x: x0, on: c < 1.7, alerte: c > 2.4 }; }
  const trouY = 400 + 130 * Math.sin(k * 1.1 + x0);
  return { x: x0 + 110 * Math.sin(k * .9 + x0 * .01), on: true, trou: [trouY - 50, trouY + 50] };
}
// Les projectiles du chapitre : les contrats du recruteur, les plateaux du majordome
Object.assign(FORMES_PROJ, {
  contrat(g, p) { g.save(); g.translate(p.x, p.y); g.rotate((p.rot || 0) * .4); g.fillStyle = '#1a1210'; g.fillRect(-9, -11, 18, 22); g.fillStyle = '#f4f0e6'; g.fillRect(-8, -10, 16, 20); g.fillStyle = '#8a8e99'; for (let i = 0; i < 4; i++) g.fillRect(-6, -7 + i * 4, 12, 1); g.fillStyle = '#d8262c'; g.fillRect(2, 5, 4, 3); g.restore(); },
  plateau(g, p) { g.save(); g.translate(p.x, p.y); g.scale(1, .55); g.rotate(p.rot || 0); g.fillStyle = '#5a3a08'; g.beginPath(); g.arc(0, 0, p.r + 2, 0, Math.PI * 2); g.fill(); g.fillStyle = '#ffd83a'; g.beginPath(); g.arc(0, 0, p.r, 0, Math.PI * 2); g.fill(); g.fillStyle = '#fff2b0'; g.fillRect(-p.r * .6, -2, p.r * .5, 3); g.restore(); },
});
// Les objets qui cassent sous le disque (le moteur les pose à chaque salle)
M.creerCassable = ([type, x, y]) => propDessine('cassable', [type], { x, y, cassable: true, rayon: type === 'borne' ? 18 : 26, type });
// Le logo d'Umbra collé au mur (y : sa hauteur à l'écran ; il passe derrière tout le monde)
export function logoUmbra(x, y, s = 1, a = .8) { return propDessine('logoUmbra', [x, y, s, a], { x, y }); }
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
// un tireur posté : il ne bouge pas, il vise de loin
function tireur(x, y, plus = {}) { return lanceur(x, y, { vitesse: 0, portee: 560, nom: 'TIREUR', vie: 40, ...plus }); }

// ---- Les outils des salles larges -------------------------------------------------
const largeur = () => (M.salle && M.salle.largeur) || 960;
// une copie de l'accessoire tous les 300 px, de x0 à x1 (chacune peint sa fenêtre)
function bande(nom, args, y, o = {}, x0 = 0, x1 = largeur()) {
  const l = [];
  for (let x = x0 + 150; x < x1 + 150; x += 300) l.push(propDessine(nom, args, { x, y, ...o }));
  return l;
}
function retirer(l) { for (const p of [].concat(l)) { const i = M.props.indexOf(p); if (i >= 0) M.props.splice(i, 1); } }
// une zone qui explose après `delai` secondes (centre au sol : les pieds)
function danger($, x, y, r, delai, degats, coul, texte = 'BAM !') {
  const prop = propDessine('zoneDanger', [x, y, r, coul, M.temps, delai], { x, y: y + 20, sol: true });
  return $(attendre(delai * 1000)).then(() => {
    retirer(prop);
    M.secousse = Math.max(M.secousse, 8); son('bigbounce');
    onde(x, y - 10, coul, r * 1.1, .4); eclat(x, y - 20, coul, 14, 260);
    if (texte) texteFlottant(x, y - 60, texte, coul, 18);
    for (const j of M.joueurs) if (!j.mort && Math.hypot(j.x - x, (j.y + 48 - y) / .45) < r + 10) blesserJoueur(degats, { x, y }, j);
  }).catch(() => { });
}
// un point libre (pas dans un mur) près de (x, y), en centre de perso
function libre(x, y) {
  const b = M.salle.bornes;
  x = Math.max(b[0], Math.min(b[2], x)); y = Math.max(b[1], Math.min(b[3], y));
  for (const m of M.salle.murs || []) if (x > m[0] - 20 && x < m[2] + 20 && y + 48 > m[1] - 10 && y + 48 < m[3] + 10) y = Math.min(b[3], m[3] + 14 - 48 + 10);
  return [x, y];
}
// d'où arrivent les renforts : les bords de l'écran (là où est la caméra)
const cote = c => () => {
  const b = M.salle.bornes, cx = M.cam.cx ?? 480;
  if (c === 'g') return libre(Math.max(b[0], cx - 470), b[1] + 30 + Math.random() * (b[3] - b[1] - 30));
  if (c === 'd') return libre(Math.min(b[2], cx + 470), b[1] + 30 + Math.random() * (b[3] - b[1] - 30));
  return libre(cx - 340 + Math.random() * 680, b[1]);
};
const bordsCam = () => { const r = Math.random(); return r < .45 ? cote('d')() : r < .8 ? cote('g')() : cote('h')(); };
// le groupe, quelque part au-delà de x (déclenche les embuscades)
const depasse = x => M.joueurs.some(j => !j.mort && j.x > x);
// tout le monde à un endroit (après une phase à part, ou à la reprise)
function placer(x, y) {
  M.joueurs.forEach((j, i) => {
    const a = i === 0 ? 0 : (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 46;
    [j.x, j.y] = libre(x + a, y + (i ? 18 : 0)); j.tp = (j.tp || 0) + 1;
  });
  M.cam.x = x; M.cam.y = y;
}
// LES POINTS DE REPRISE : une salle longue a des étapes ; si le groupe tombe, il
// reprend à la dernière étape passée au lieu du début de la salle.
let REPRISE = null;
function reprise(id) { if (!REPRISE || REPRISE.salle !== id) REPRISE = { salle: id, n: 0, x: 0, y: 0 }; return REPRISE.n; }
function point(n, x, y = 400) { REPRISE.n = n; REPRISE.x = x; REPRISE.y = y; toast('✔ Point de reprise', '#5df08a'); }
function reprendre() { if (REPRISE && REPRISE.n > 0) placer(REPRISE.x, REPRISE.y); }
const salleFinie = () => { REPRISE = null; };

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
  // les gyrophares : la nuit clignote rouge et bleu tant qu'on est devant l'immeuble
  let gy = 0;
  const gyro = setInterval(() => { gy++; M.flash = Math.max(M.flash, .1); M.flashCouleur = gy % 2 ? '#ff2a3a' : '#2a6aff'; }, 420);
  try {
    // plan d'ensemble : la caméra part haut sur la ville, puis descend sur la rue
    cadre(760, 260, 1.45, 9); await $(attendre(60));
    await $(fondu(false));
    cadre(520, 380, 1.05, .45);
    await $(parler([L(null, 'Aeropolis. Il est 2 h du matin. Les néons ne dorment jamais.')]));
    // travelling : on suit le héros qui arrive
    cadrePerso(j, 1.25, .8);
    await $(marcher(j, 430, 430, 260));
    j.face = 1;
    // gros plan sur le ruban de police, puis sur lui : le choc
    cadre(760, 400, 1.7, 1.4); await $(attendre(700));
    await $(parler([L(null, 'Un ruban jaune barre l\'entrée de son immeuble. Des voitures de police partout.')]));
    cadrePerso(j, 2.1, 2.2); await $(attendre(350));
    M.secousse = 10; M.flash = .45; M.flashCouleur = '#ffffff'; son('bigbounce');
    eclat(j.x, j.y - 60, '#ffffff', 10, 200);
    await $(parler([L('heros', '…Non. Non, non, non.')]));
    ralenti(.35, 900);
    cadrePerso(j, 1.4, 1);
    await $(marcher(j, 480, 380, 260));
    await $(fondu(true));
  } finally { clearInterval(gyro); cadre(null); }
  // Scène 2 : l'appartement retourné
  const j2 = entrerSalle(SALLES.appartement);
  cine(true);
  j2.x = 96; j2.y = 230;
  const policier = ajouterPnj({ x: 760, y: 380, hd: hdDe(APPARENCES.policier), face: -1, nom: 'POLICIER' });
  const leon = ajouterPnj({ hd: null, ck: 'leon', x: 1010, y: 300, face: -1, nom: 'LÉON', couleurNom: '#9fe8ff' });
  // l'appartement : plan large immobile, puis la caméra glisse lentement sur les dégâts
  cadre(480, 300, 1.0, 9); await $(attendre(60));
  await $(fondu(false));
  cadrePerso(j2, 1.2, .6);
  await $(marcher(j2, 300, 380, 140));
  cadre(520, 420, 1.35, .35);
  await $(parler([L(null, 'Les meubles renversés. Du verre partout. Des traces de lutte.')]));
  cadrePerso(j2, 1.5, .7);
  await $(marcher(j2, 460, 450, 110));
  j2.forceFr = 'dive'; j2.diveDown = .2;
  cadrePerso(j2, 2.3, .9);
  await $(attendre(600));
  await $(photo());
  j2.forceFr = null; j2.diveDown = 0;
  await $(parler([L(null, 'Il ramasse la photo de sa femme. Il la serre contre lui.')]));
  cadre(null);
  // Scène 3 : le policier
  await $(marcher(policier, 560, 430, 110));
  policier.face = -1; j2.face = 1;
  await $(parler([
    L('policier', 'Monsieur… nous avons constaté une effraction. Votre épouse a disparu.'),
  ]));
  // le mot tombe : zoom brutal sur le héros, flash, l'image tremble
  cadrePerso(j2, 2.2, 3); M.secousse = 12; M.flash = .5; M.flashCouleur = '#ffffff'; son('bigbounce');
  ralenti(.3, 700);
  await $(parler([
    L('heros', 'Disparu ? Qu\'est-ce que vous voulez dire par « disparu » ?'),
    L('policier', 'Nous ne pouvons pas encore vous dire qui nous soupçonnons. L\'enquête est en cours. Nous faisons tout notre possible.'),
    L(null, 'Il serre la photo plus fort.'),
  ]));
  cadre(null);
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
    L('leon', 'Les pistes mènent à Don Kirkito, un gangster du coin. Dangereux. Des hommes partout, des jeunes paumés qu\'il recrute… Il se planque en centre-ville.'),
    L('heros', 'Don Kirkito… C\'est lui qui l\'a prise ?'),
    L('leon', 'Je ne sais pas. Mais c\'est la seule piste qu\'on a. Enquête, pose des questions, mais ne cherche pas à te faire justice toi-même.'),
    L('leon', 'Si tu veux la retrouver, suis les règles. Et surtout…'),
  ]));
  // la réplique qui reste : gros plan lent sur Léon, le temps ralentit
  cadrePerso(leon, 2.3, 1.2); ralenti(.4, 1400); await $(attendre(500));
  await $(parler([L('leon', 'Ne fais confiance à personne. *Même pas à moi.*')]));
  cadre(null);
  await $(marcher(leon, 760, 400, 110));
  await $(parler([L(null, 'Léon pose une main sur son épaule, puis s\'éloigne. Par la fenêtre, la ville cyberpunk s\'étend à perte de vue.')]));
  j2.face = 1;
  // dernier plan : de son visage, la caméra recule lentement vers la ville
  cadrePerso(j2, 2.0, 2); await $(attendre(500));
  cadre(620, 240, .95, .3); await $(attendre(1800));
  cadre(null);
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

// ---- Les gens des dialogues (en plus de QUI) ----------------------------------------
const SBF = n => ({ qui: 'SBIRE', face: faceDe(apparenceSbire(n)), couleur: '#2a4ab0', droite: true });
const TONY = () => ({ qui: 'GROS TONY', face: faceDe(apparenceCostaud(0)), couleur: '#ff9a2a', droite: true });
const RECRUTEUR = () => ({ qui: 'LE RECRUTEUR', face: faceDe(apparenceSbire(9)), couleur: '#ffd83a', droite: true });
const MAJORDOME = () => ({ qui: 'LE MAJORDOME', face: faceDe(apparenceRobot()), couleur: '#c8901c', droite: true });
const vieBoss = base => base * selonGroupe(10) / 10;
const auHasard = l => l[Math.floor(Math.random() * l.length)];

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
        L('concierge', 'Il traîne dans le coin, c\'est sûr. Il recrute des jeunes paumés et des ambitieux. Ses réunions ? Au centre-ville, près du vieux théâtre.'),
        L('concierge', 'C\'est tout ce que je sais. Je vous en prie, ne dites pas que c\'est moi…'),
        L(null, 'Le concierge regarde au loin, comme s\'il voyait un danger invisible.'),
      ]));
      else await $(parler([L('concierge', 'Le vieux théâtre, au centre-ville… Et je ne vous ai rien dit.')]));
      parle = true;
      cine(false);
    } });
  cine(false);
  objectif('Parle au concierge');
  await $(fondu(false));
  titreSalle(S.titre, S.sous);
  await $(quand(() => parle && M.controle));
  // le danger invisible : deux gars de Kirkito poussent la porte
  await $(attendre(500));
  cine(true);
  const s1 = ajouterPnj({ x: 185, y: 214, hd: hdDe(apparenceSbire(5)), face: 1, nom: 'SBIRE' });
  const s2 = ajouterPnj({ x: 185, y: 214, hd: hdDe(apparenceSbire(6)), face: 1, nom: 'SBIRE' });
  await Promise.all([$(marcher(s1, 330, 330, 170)), $(marcher(s2, 250, 400, 170))]);
  concierge.forceFr = 'dive'; concierge.diveDown = .3;
  await $(parler([
    L(SBF(5), 'Alors papy, on cause avec des inconnus ? Le Don aime pas les bavards.'),
    L('concierge', 'Je… je lui indiquais les toilettes !'),
    L(SBF(6), 'Les toilettes sont au vieux théâtre, maintenant ? T\'as cru qu\'on était sourds ?'),
    L('heros', 'Laissez-le tranquille. C\'est à moi que vous voulez parler.'),
    L(SBF(5), 'Parler ? Nous, on parle avec ÇA.'),
    L(null, 'Il sort une batte. Son copain aussi. Un troisième arrive en courant, en retard, essoufflé.'),
  ]));
  s1.cache = s2.cache = true;
  sbire(s1.x, s1.y, { entree: false }); sbire(s2.x, s2.y, { entree: false });
  cine(false);
  objectif('Corrige les sbires de Kirkito');
  await $(lacher($, { r: 1 }, () => [185, 214]));
  await $(tousVaincus());
  cine(true);
  concierge.forceFr = null; concierge.diveDown = 0;
  await $(parler([
    L('concierge', '(il ressort de sous le comptoir) Ils sont partis ? … Merci. Tenez, il a laissé tomber ça, le pressé.'),
    L(null, 'Un ticket de métro de la ligne 4. Au dos, griffonné : « RÉUNION THÉÂTRE 2H30 — VENIR EN BLEU ».'),
    L('heros', '2 h 30. C\'est dans vingt minutes.'),
    L('concierge', 'Et dites au Don que je monte plus son courrier. Que des menaces… et des catalogues de chaussures dorées.'),
  ]));
  cine(false);
  ouvrirSortie();
  objectif('Sors par la porte principale ▲');
  await $(sortir());
}

// ---- SALLE 2 : LE CENTRE-VILLE (2 400 px : la place, la fontaine, le théâtre, le métro) ----
async function centreville($) {
  const S = SALLES.centreville;
  const j = entrerSalle(S);
  const n0 = reprise('centreville');
  const TH = DCV.THEATRE || { x0: 1380, x1: 1880, porte: [1630, 206] };
  const RU = DCV.RUELLES || [490, 1241, 2014];
  const ruelle = x => () => libre(x + (Math.random() - .5) * 30, 214);
  propCaisse(600, 520); propCaisse(2150, 520);
  cine(false);
  reprendre();
  await $(fondu(false));
  titreSalle(S.titre, S.sous);
  // 1. le coin des noodles : ils sortent de la ruelle
  if (n0 < 1) {
    await $(attendre(500));
    cine(true); cadrePerso(j, 1.1, 1);
    await $(parler([
      L(null, 'La place d\'Aeropolis. Tout au bout, le vieux théâtre : on y entend un mégaphone… et des applaudissements pas très sincères.'),
      L('heros', 'Une réunion de recrutement. En pleine nuit. Sous la pluie. Ambiance.'),
    ]));
    cadre(null); cine(false);
    objectif('Va au vieux théâtre ►');
    await $(quand(() => depasse(380)));
    toast('Bleu et or : ils sortent de la ruelle !');
    objectif('Les hommes de main de Kirkito !');
    await $(lacher($, { g: 3, r: 1 }, () => Math.random() < .6 ? ruelle(RU[0])() : cote('g')()));
    await $(tousVaincus());
    point(1, 700);
  }
  // 2. la fontaine : des lanceurs de part et d'autre, puis des renforts par la deuxième ruelle
  if (n0 < 2) {
    objectif('Va au vieux théâtre ►');
    await $(quand(() => depasse(860)));
    toast('Des lanceurs autour de la fontaine !');
    objectif('Nettoie la place');
    await $(lacher($, { g: 2, l: 2 }, k => k === 'l' ? libre(1000 + (Math.random() < .5 ? -280 : 280), 240 + Math.random() * 220) : cote('d')()));
    await $(attendre(1500));
    await $(lacher($, { g: 2, r: 2 }, () => Math.random() < .5 ? ruelle(RU[1])() : cote('g')()));
    await $(tousVaincus());
    point(2, 1220);
  }
  // 3. LE VIEUX THÉÂTRE : la réunion, puis l'entretien d'embauche (mini-boss)
  if (n0 < 3) {
    objectif('Va au vieux théâtre ►');
    const [px, py] = TH.porte;
    const rec = ajouterPnj({ x: px, y: py + 4, hd: hdDe(apparenceSbire(9)), face: 1, nom: 'LE RECRUTEUR', couleurNom: '#ffd83a', taille: 1.25 });
    const micro = propDessine('micro', [px + 46, py + 50], { x: px + 46, y: py + 50 });
    const publicP = [0, 1, 2].map(i => ajouterPnj({ x: px - 130 + i * 130, y: py + 170 + (i % 2) * 34, hd: hdDe(apparenceSbire(10 + i)), face: i < 1 ? 1 : -1, nom: 'RECRUE' }));
    await $(quand(() => depasse(1290)));
    cine(true);
    cadre(px, py + 90, 1.2, .9);
    await $(parler([
      L(RECRUTEUR(), 'Chez Kirkito, on vous offre une batte, un costard bleu et des perspectives d\'évolution. Bon. Surtout la batte.'),
      L(RECRUTEUR(), 'Des questions ? Oui, toi, au fond.'),
      L(SBF(11), 'Y a des tickets resto ?'),
      L(RECRUTEUR(), 'Il y a des tickets. De métro. Pour aller casser des trucs. QUESTION SUIVANTE.'),
      L('heros', 'Moi, j\'en ai une. Elle est où, ma femme ?'),
      L(RECRUTEUR(), '…Une candidature spontanée ! J\'adore. On va faire l\'entretien d\'embauche… EN PRATIQUE.'),
    ]));
    retirer(micro);
    rec.cache = true;
    for (const p of publicP) { p.cache = true; sbire(p.x, p.y, { entree: false }); }
    const boss = ajouterEnnemi({ type: 'boss', boss: true, x: px, y: py + 4, hd: hdDe(apparenceSbire(9)), face: -1, nom: 'LE RECRUTEUR', vie: vieBoss(420),
      taille: 1.25, rayon: 36, lourd: true, entree: false, credits: [40, 70], invuln: true });
    boss.ia = () => { };
    M.secousse = 12; son('bigbounce');
    await $(impact('ENTRETIEN D\'EMBAUCHE !', '#ffd83a'));
    cadre(null); cine(false);
    M.boss = boss; boss.invuln = false;
    objectif('Bats le Recruteur');
    boss.tirT = 1.5; boss.crieT = 3.5; boss.appelT = 7;
    boss.ia = (e, dt) => {
      const q = cibleProche(e); if (!q || !M.controle || e.stun > 0) return;
      e.face = q.x >= e.x ? 1 : -1;
      e.tirT -= dt; e.crieT -= dt; e.appelT -= dt;
      const dx = q.x - e.x, dy = q.y - e.y, d = Math.hypot(dx, dy) || 1;
      e.dep = d > 280 ? { x: dx / d * 110, y: dy / d * 80 } : d < 170 ? { x: -dx / d * 90, y: -dy / d * 60 } : { x: -dy / d * 50, y: dx / d * 30 };
      // les contrats en éventail
      if (e.tirT <= 0) {
        e.tirT = e.rage ? 1.5 : 2.2; e.throwPoseT = .3;
        const a0 = Math.atan2(q.y - e.y, q.x - e.x), n = e.rage ? 7 : 5;
        for (let i = 0; i < n; i++) { const a = a0 + (i - (n - 1) / 2) * .2; tirEnnemi({ x: e.x, y: e.y - 30, vx: Math.cos(a) * 300, vy: Math.sin(a) * 300, degats: 8, r: 10, couleur: '#f4f0e6', forme: 'contrat' }); }
        son('throw');
      }
      // le mégaphone : ça explose sous les pieds
      if (e.crieT <= 0) {
        e.crieT = e.rage ? 4 : 5.5;
        texteFlottant(e.x, e.y - 110, auHasard(['ON RECRUTE !!!', 'CDI À VIE (COURTE) !', 'MUTUELLE : NON !', 'PRIME DE BATTE !']), '#ffd83a', 16, { vie: 1.4, vx: 0 });
        for (const p of M.joueurs) if (!p.mort) danger($, p.x, p.y + 48, 70, 1.1, 12, '#ffd83a', 'PROMO !');
      }
      // les stagiaires, par la porte du théâtre
      if (e.appelT <= 0) {
        e.appelT = 10;
        if (debout() < 6) { toast('« STAGIAIRES ! EN RENFORT ! »'); lacher($, { g: 2 }, () => libre(px + (Math.random() - .5) * 90, 214), 300).catch(() => { }); }
      }
    };
    await $(quand(() => {
      barreBoss('LE RECRUTEUR', Math.max(0, boss.vie / boss.vieMax));
      if (!boss.rage && boss.vie < boss.vieMax * .5) { boss.rage = true; texteFlottant(boss.x, boss.y - 120, 'HEURES SUP\' !', '#ff5340', 20); M.flash = .3; M.flashCouleur = '#ffd83a'; }
      return boss.mort;
    }));
    barreBoss(null); M.boss = null;
    await $(tousVaincus());
    cine(true); cadre(boss.x, boss.y + 30, 1.25, 1);
    await $(parler([
      L(null, 'Le Recruteur s\'effondre sur le tapis rouge. Son mégaphone grésille encore : « …postulez… en ligne… ».'),
      L('heros', 'Candidature retirée.'),
    ]));
    cadre(null); cine(false);
    point(3, 1760);
  }
  // 4. le métro : les derniers renforts, et le dernier qui file
  objectif('Rejoins le métro ►');
  await $(quand(() => depasse(1960)));
  toast('Le sol tremble : un colosse passe par la ruelle !');
  objectif('Les derniers hommes de main');
  await $(lacher($, { g: 3, r: 2, c: 1 }, k => k === 'c' ? ruelle(RU[2])() : Math.random() < .5 ? ruelle(RU[2])() : cote(Math.random() < .5 ? 'g' : 'd')()));
  await $(tousVaincus());
  // le dernier, qui tente de filer vers le métro : on l'attrape par le col
  cine(true);
  objectif('');
  const fuyard = ajouterPnj({ x: 2280, y: 300, hd: hdDe(apparenceSbire(3)), face: -1, nom: 'SBIRE' });
  cadre(2200, 330, 1.25, 1);
  await $(attendre(300));
  await $(marcher(j, 2200, 300, 420));
  j.face = 1;
  fuyard.forceFr = 'dive'; fuyard.stun = 9;
  await $(parler([
    L(null, 'Il attrape le dernier sbire par le col.'),
    L('heros', 'Toi, tu vas me dire où je peux trouver Kirkito, ou je te fais passer un sale quart d\'heure.'),
    L(SBF(3), 'D\'accord, d\'accord ! Kirkito est planqué au 42, rue des Étoiles Noires. Mais je vous préviens : il est pas seul.'),
    L('heros', 'Les Étoiles Noires… c\'est à l\'autre bout de la ville.'),
    L(SBF(3), 'Le métro… la ligne 4. Mais Gros Tony tient la station. Personne passe sans payer Gros Tony.'),
    L(SBF(3), 'Et euh… vous pourriez dire au Recruteur que je démissionne ? Par écrit, c\'est mieux.'),
  ]));
  fuyard.forceFr = null; fuyard.stun = 0;
  await $(marcher(fuyard, 2460, 300, 420));
  fuyard.cache = true;
  cadre(null); cine(false);
  salleFinie();
  ouvrirSortie();
  objectif('Prends le métro ►');
  await $(sortir());
}

// ---- SALLE 3 : LE MÉTRO (2 400 px : quai A, le péage, quai B ; trois trains, Gros Tony) ----
async function metro($) {
  const S = SALLES.metro;
  const j = entrerSalle(S);
  const n0 = reprise('metro');
  const [QA, QB] = DME.QUAIS || [0, 1440];
  propCaisse(760, 330); propCaisse(2150, 520);
  let trainProps = null;
  const arriver = (dx, reste = 5) => {
    if (trainProps) retirer(trainProps);
    trainProps = bande('trainA', [M.temps, reste, dx], 250, { sol: true });
    son('dash'); M.secousse = Math.max(M.secousse, 4);
  };
  // ils descendent du train, par les trois portes
  const porte = dx => () => libre(dx + TRAIN_PORTES[Math.floor(Math.random() * 3)] + (Math.random() - .5) * 30, 214);
  const quai = dx => k => k === 'l' ? libre(dx + (Math.random() < .5 ? 90 : 870), 300 + Math.random() * 200) : porte(dx)();
  cine(true);
  reprendre();
  await $(fondu(false));
  titreSalle(S.titre, S.sous);
  // 1. le quai A : le premier train
  if (n0 < 1) {
    await $(marcher(j, 220, 420, 150));
    await $(parler([
      L(null, 'La station est vide. Trop vide. Un grondement monte du tunnel.'),
      L('heros', 'Gros Tony… On va voir s\'il fait payer tout le monde.'),
    ]));
    cine(false);
    objectif('Train 1 / 3 : il arrive !');
    arriver(QA, 6);
    await $(attendre(1900));
    await $(lacher($, { g: 3, r: 2 }, quai(QA), 220));
    objectif('Train 1 / 3 : vide-le !');
    await $(tousVaincus());
    toast('Le train repart… le suivant arrive au quai B.');
    point(1, 700, 420);
  } else cine(false);
  // 2. le péage de Gros Tony : tenir le quai B jusqu'au train suivant
  if (n0 < 2) {
    objectif('Va au quai B ►');
    await $(quand(() => depasse(1000)));
    cine(true); cadrePerso(j, 1.1, 1);
    await $(parler([
      L(null, 'Les haut-parleurs grésillent. Une voix grasse, qui mâche quelque chose.'),
      L(TONY(), 'Annonce aux voyageurs : le péage de la ligne 4 est fixé à… TA TÊTE. Merci de votre compréhension.'),
      L(TONY(), 'Le prochain train arrive dans trente secondes. D\'ici là, mes gars vont te tenir compagnie. Ding-dong.'),
      L('heros', 'Trente secondes. Je tiens le quai B.'),
    ]));
    cadre(null); cine(false);
    // le compte ne tourne que si quelqu'un est sur le quai B ; les gars arrivent par petits groupes
    const GROUPES = [{ g: 2 }, { r: 2 }, { g: 1, l: 1 }, { g: 2, r: 1 }, { l: 1, r: 1 }, { g: 2 }];
    let reste = 30, avant = M.temps, prochain = M.temps + 1.5, n = 0;
    await $(quand(() => {
      const dt = Math.min(.1, M.temps - avant); avant = M.temps;
      const surQuai = M.joueurs.some(q => !q.mort && q.x > QB + 20);
      if (surQuai) reste -= dt;
      objectif(surQuai ? `Tiens le quai B : ${Math.ceil(Math.max(0, reste))} s` : 'Va sur le quai B ► (le compte est en pause)');
      if (M.temps > prochain && n < GROUPES.length && debout() < selonGroupe(4)) {
        prochain = M.temps + 5;
        lacher($, GROUPES[n++], () => Math.random() < .5 ? libre(2330, 220 + Math.random() * 60) : cote('g')(), 260).catch(() => { });
      }
      return reste <= 0;
    }));
    toast('Le train entre en gare !');
    objectif('Train 2 / 3 : il arrive !');
    arriver(QB, 6);
    await $(attendre(1900));
    await $(lacher($, { g: 2, l: 1, c: 1, r: 1 }, quai(QB), 220));
    objectif('Train 2 / 3 : vide le quai !');
    await $(tousVaincus());
    point(2, 1700, 420);
  }
  // 3. le troisième train : GROS TONY
  objectif('Train 3 / 3');
  arriver(QB, 9);
  await $(attendre(1900));
  const tony = costaud(QB + 486, 230, { nom: 'GROS TONY', vie: selonGroupe(1) * 300, taille: 1.5, degats: 22, entree: true, credits: [60, 90] });
  cine(true);
  cadrePerso(tony, 1.3, 1);
  await $(attendre(900));
  await $(parler([
    L(TONY(), 'C\'est toi qui casses tout dans MA ville ? Le ticket, c\'est ta tête.'),
    L(null, 'Il fait craquer ses doigts. Quand il gonfle, il va charger : écarte-toi, puis frappe pendant qu\'il souffle.'),
  ]));
  cadre(null); cine(false);
  await $(lacher($, { r: 2 }, porte(QB), 300));
  M.boss = tony;
  objectif('Bats Gros Tony');
  await $(quand(() => { barreBoss('GROS TONY', tony.vie / tony.vieMax); return tony.mort; }));
  barreBoss(null); M.boss = null;
  await $(tousVaincus());
  cine(true);
  cadrePerso(j, 1.15, 1);
  await $(parler([L('heros', 'Personne paie Gros Tony ce soir.'), L(null, 'Le train attend, portes ouvertes. Direction : les Étoiles Noires.')]));
  arriver(QB, 900);
  cadre(null); cine(false);
  salleFinie();
  ouvrirSortie();
  objectif('Monte dans le métro ▲');
  await $(sortir());
}

// ---- SALLE 4 : LA RUE (2 880 px : le bar, les clims, la voiture du gang, le n°42) ----
async function rue($) {
  const S = SALLES.rue;
  const j = entrerSalle(S);
  const n0 = reprise('rue');
  // gardé ici : salleFinie() remet REPRISE à null, et on peut encore lui parler en allant vers la sortie
  const R = REPRISE;
  const BAR = DRU.BAR || [620, 214];
  const b = S.bornes;
  propCaisse(380, 520); propCaisse(1600, 520); propCaisse(2450, 340);
  ajouterPnj({ x: 1520, y: 222, hd: hdDe(APPARENCES.sansabri), face: -1, nom: 'SANS-ABRI', invite: 'PARLER', forceFr: 'dive', diveDown: .3,
    async parler() {
      cine(true);
      if (!R.parle) await $(parler([
        L('heros', 'Excusez-moi… vous savez où est Kirkito ?'),
        L('sansabri', 'T\'as pas une pièce ?'),
        L('heros', '…Non.'),
        L('sansabri', 'Bon. Je te le dis quand même, je suis pas rancunier. Il est en haut du 42… il t\'attend.'),
        L('sansabri', 'Et regarde en l\'air, dans cette rue. Les clims tombent toutes seules. Surtout sur les gens que Kirkito aime pas.'),
      ]));
      else await $(parler([L('sansabri', 'En haut du 42. Et regarde en l\'air, petit.')]));
      R.parle = true; cine(false);
    } });
  cine(false);
  reprendre();
  await $(fondu(false));
  titreSalle(S.titre, S.sous);
  // 1. les gardes, puis l'embuscade du BAR 24H
  if (n0 < 1) {
    objectif('Avance dans la rue ►');
    await $(quand(() => depasse(300)));
    objectif('Débarrasse-toi des gardes');
    await $(lacher($, { g: 3 }, cote('d')));
    await $(attendre(1800));
    await $(lacher($, { g: 2, r: 1 }, cote('g')));
    await $(tousVaincus());
    // ils sortent du bar et jettent des bouteilles depuis l'escalier de secours
    await $(attendre(600));
    toast('Ils sortent du BAR 24H !');
    await $(lacher($, { g: 2, l: 2, c: 1 }, k => k === 'l' ? libre(BAR[0] - 140 + Math.random() * 300, 214) : libre(BAR[0] + Math.random() * 60, 230)));
    await $(tousVaincus());
    point(1, 900);
  }
  // 2. LA PLUIE DE CLIMS : il faut lire les ombres au sol
  if (n0 < 2) {
    objectif('Avance dans la rue ►');
    await $(quand(() => depasse(1150)));
    cine(true); cadre(Math.max(1150, j.x + 120), 300, 1.05, 1);
    await $(parler([
      L(null, 'Là-haut, aux fenêtres, des silhouettes bleu et or. Elles poussent quelque chose de lourd.'),
      L(SBF(7), 'KIRKITO TE VOIT ! Et il t\'envoie un petit cadeau… CLIMATISÉ !'),
    ]));
    cadre(null); cine(false);
    objectif('Esquive les clims ! (une ombre au sol = ça tombe)');
    lacher($, { r: 2 }, cote('d')).catch(() => { });
    const total = Math.min(18, 10 + 2 * (M.joueurs.length - 1));
    for (let n = 0; n < total; n++) {
      const vivants = M.joueurs.filter(q => !q.mort); if (!vivants.length) break;
      const q = vivants[n % vivants.length];
      const x = Math.max(b[0], Math.min(b[2], q.x + (q.mvx || 0) * .35 + (Math.random() - .5) * 100));
      const yf = Math.max(b[1] + 48, Math.min(b[3] + 48, q.y + 48 + (q.mvy || 0) * .35 + (Math.random() - .5) * 50));
      const clim = propDessine('climChute', [x, yf, M.temps, 1], { x, y: yf });
      danger($, x, yf, 54, 1, 14, '#ff9a2a', 'CLONG !');
      $(attendre(3600)).then(() => retirer(clim)).catch(() => { });
      await $(attendre(Math.max(450, 1050 - 60 * M.joueurs.length)));
    }
    await $(attendre(1400));
    await $(tousVaincus());
    point(2, 1750);
  }
  // 3. LA VOITURE DU GANG : la voie s'allume, puis elle passe ; cinq passages
  if (n0 < 3) {
    objectif('Avance vers le n°42 ►');
    await $(quand(() => depasse(1850)));
    cine(true); cadre(2200, 360, 1, .8);
    await $(parler([
      L(null, 'Des phares, au bout de la rue. Un moteur qui rugit. La caisse du gang fonce… et fait demi-tour pour revenir.'),
      L('heros', 'Il a pas le permis, lui.'),
    ]));
    cadre(null); cine(false);
    objectif('Esquive la voiture ! (la voie s\'allume avant qu\'elle passe)');
    const xa = 1100, xb = 3100, AVANT = 1.2;
    for (let p = 0; p < 5; p++) {
      const vivants = M.joueurs.filter(q => !q.mort); if (!vivants.length) break;
      const q = auHasard(vivants);
      const yl = Math.max(b[1] + 14, Math.min(b[3] - 10, q.y));
      const sens = p % 2 ? 1 : -1, vit = 1450 + p * 120, t0 = M.temps;
      const voie = bande('voieDanger', [t0, yl, AVANT], yl + 40, { sol: true }, xa - 150, 2880);
      const auto = bande('voiture', [t0, yl, sens, vit, AVANT, xa, xb], yl, {}, xa - 150, 3000);
      son('dash');
      const touches = new Set();
      await $(quand(() => {
        const x = xVoiture(M.temps, t0, sens, vit, AVANT, xa, xb);
        if (x !== null) for (const pj of M.joueurs) if (!pj.mort && !touches.has(pj) && Math.abs(pj.y - yl) < 32 && Math.abs(pj.x - x) < 100) {
          if (blesserJoueur(20, { x: x - sens * 60, y: yl }, pj)) { touches.add(pj); texteFlottant(pj.x, pj.y - 90, 'POUET !', '#ffd83a', 18); }
        }
        return M.temps - t0 > AVANT + (xb - xa) / vit + .2;
      }));
      retirer(voie); retirer(auto);
      if (p === 1) lacher($, { g: 2 }, cote('g')).catch(() => { });
      await $(attendre(500));
    }
    // le dernier virage : dans le grillage du terrain vague
    cine(true); cadre(2070, 330, 1.2, 1);
    await $(parler([L(null, 'Au dernier virage, la voiture rate le trottoir et s\'encastre dans le grillage du terrain vague.')]));
    M.secousse = 22; M.flash = .4; M.flashCouleur = '#ff9a2a'; son('bigbounce');
    eclat(2070, 240, '#ff9a2a', 30, 380); eclat(2070, 240, '#2a4ab0', 20, 300); onde(2070, 250, '#ffd83a', 120, .5);
    onomato('CRAAASH !', 2070, 160, '#ff9a2a', 30);
    await $(attendre(900));
    await $(parler([
      L(null, 'Les portières s\'ouvrent. Le chauffeur sort, sonné. Son passager aussi. Le passager est… très large.'),
      L(SBF(8), 'T\'as rayé la caisse du Don ! Il va te faire payer la carrosserie !'),
      L('heros', 'C\'est TOI qui conduisais !'),
    ]));
    cadre(null); cine(false);
    objectif('Le chauffeur et son copain');
    await $(lacher($, { c: 1, g: 2 }, () => libre(2070 + (Math.random() - .5) * 90, 220)));
    await $(tousVaincus());
    point(3, 2450);
  }
  objectif(R.parle ? 'Entre au n°42 ▲' : '◄ Parle au sans-abri (devant la pharmacie), puis entre au n°42');
  await $(quand(() => R.parle));
  salleFinie();
  ouvrirSortie();
  objectif('Entre au n°42 ▲');
  await $(sortir());
}

// ---- SALLE 5 : LE TOIT (1 920 px ; Don Kirkito au bout, près de l'héliport) ---------
async function toit($, fps, matchKirkito) {
  const S = SALLES.toit;
  const j = entrerSalle(S);
  const n0 = reprise('toit');
  const KX = (DTO.HELI || [1440, 410])[0], KY = 250;
  propDessine('caisse', [1140, 270, 70, 56], { x: 1175, y: 300 });
  propDessine('caisse', [1190, 296, 46, 40, '#5a3e22'], { x: 1213, y: 302 });
  propDessine('caisse', [1680, 300, 80, 60, '#5a3e22'], { x: 1720, y: 330 });
  propCaisse(560, 500);
  ajouterPnj({ x: KX, y: KY, hd: hdDe(APPARENCES.kirkito), face: -1, nom: 'DON KIRKITO', couleurNom: '#ffd83a' });
  cine(true);
  reprendre();
  await $(fondu(false));
  titreSalle(S.titre, S.sous);
  // 1. les gardes du corps
  if (n0 < 1) {
    cadre(KX, KY + 60, 1.2, .7);
    await $(parler([
      L(null, 'Le toit du 42. Tout au bout, près de l\'héliport, une silhouette en costard bleu. Un fusil à la main.'),
      L('kirkito', M.joueurs.length > 1 ? 'Oh ? Le petit mari est monté avec ses copains ? Les gars, occupez-vous d\'eux. Moi, je finis mon expresso.' : 'Oh ? Le petit mari est monté tout seul ? Les gars, occupez-vous de lui. Moi, je finis mon expresso.'),
      L(null, 'Il boit son café. Sous la pluie. Le petit doigt levé.'),
    ]));
    cadre(null); cine(false);
    objectif('Rejoins Don Kirkito ►');
    await $(quand(() => depasse(300)));
    toast('Les gardes du corps du Don !');
    objectif('Les gardes du corps');
    await $(lacher($, { g: 2, r: 2, l: 1 }, bordsCam));
    await $(tousVaincus());
    point(1, 700, 330);
  } else cine(false);
  // 2. deux tireurs derrière des sacs de sable, et leurs copains
  if (n0 < 2) {
    objectif('Rejoins Don Kirkito ►');
    await $(quand(() => depasse(820)));
    toast('Des tireurs derrière les sacs de sable !');
    objectif('Les tireurs du Don');
    for (const x of [1080, 1300]) { tireur(x, 236); propDessine('sacs', [x, 300], { x, y: 252 }); }
    await $(attendre(800));
    await $(lacher($, { g: 2, c: 1 }, cote('d')));
    await $(tousVaincus());
    point(2, 1150, 420);
  }
  // 3. DON KIRKITO
  cine(true);
  cadre(KX, KY + 90, 1.2, .8);
  await $(marcher(j, KX, 430, 170));
  await $(parler([
    L(null, 'Don Kirkito pose sa tasse. Il est au bord du toit, son fusil à la main.'),
    L('kirkito', 'Ah, te voilà. Tout ce chemin pour venir te faire tuer. Quel dévouement.'),
    L(null, 'Le héros ne répond pas. Il sort un disque.'),
  ]));
  cadre(null);
  // LA PHASE À LA PREMIÈRE PERSONNE
  await $(fondu(true));
  const r = await $(fps());
  if (!r.ok) throw { mort: true, pourquoi: r.pourquoi };
  // Kirkito touché : au sol
  const auSol = () => {
    entrerSalle(S);
    ajouterPnj({ x: KX + 40, y: KY + 10, hd: hdDe(APPARENCES.kirkito), face: -1, nom: 'DON KIRKITO', forceFr: 'dive', diveDown: .2 });
    placer(KX, 430);
    cine(true); cadre(KX, KY + 90, 1.2, 1);
  };
  auSol();
  await $(fondu(false));
  await $(parler([
    L('kirkito', 'Bien joué… mais t\'as rien compris. Mon boss… Neegy… il est en haut. Bonne chance.'),
    L('kirkito', 'Et entre nous… c\'est même pas lui qui paie. L\'argent arrivait dans des enveloppes noires. Avec un petit parapluie dessiné dessus.'),
    L('kirkito', 'Mais tu ne passeras pas comme ça. Un vrai match, comme au club. Tu gagnes, la porte est à toi.'),
  ]));
  // LE MATCH DE FRISBEE CLASSIQUE
  let gagne = false;
  while (!gagne) {
    await $(fondu(true));
    gagne = await $(matchKirkito());
    auSol();
    await $(fondu(false));
    if (!gagne) await $(parler([L('kirkito', 'Hé hé… Pas assez bon. On recommence ?')]));
  }
  await $(parler([L('kirkito', 'Pff… Vas-y. Il t\'attend.'), L(null, 'Kirkito s\'évanouit. Ou fait semblant.')]));
  cadre(null);
  cine(false);
  salleFinie();
}

// ---- SALLE 6 : LE COULOIR DORÉ (2 400 px : robots, tourelles, portique laser, le Majordome) ----
async function couloir($) {
  const S = SALLES.couloir;
  const j = entrerSalle(S);
  logoUmbra(1620, 150, 1, .35); // un indice, sous la dorure
  const n0 = reprise('couloir');
  const AL = DCO.ALCOVES || [1000, 1820], LX = DCO.LASER_X || 1400;
  const GARDE = { qui: 'GARDE', face: faceDe(apparenceRobot()), couleur: '#8a5a10', droite: true };
  propCaisse(2000, 520);
  cine(true);
  reprendre();
  await $(fondu(false));
  titreSalle(S.titre, S.sous);
  const majObj = () => objectif(`Robots dorés : ${M.ennemis.filter(e => e.mort && e.type === 'robot').length} détruits`);
  // 1. les gardes de l'entrée
  if (n0 < 1) {
    const pos = [[330, 300], [520, 260], [520, 470], [700, 400], [780, 470], [620, 360], [430, 380], [800, 260]];
    const gardes = pos.slice(0, Math.min(pos.length, selonGroupe(4))).map(([x, y]) => robot(x, y, { entree: false, face: -1 }));
    await $(marcher(j, 200, 400, 140));
    await $(parler([L(GARDE, 'LE BOSS SAVAIT QUE TU VIENDRAIS. IL T\'ATTEND.'), L(GARDE, 'VEUILLEZ ESSUYER VOS PIEDS. PUIS MOURIR.')]));
    cine(false);
    await $(quand(() => { majObj(); return gardes.every(g => g.mort); }));
    await $(tousVaincus());
    cine(true);
    await $(parler([
      L(null, 'Le dernier robot doré explose. Une poussière d\'or te saute dessus… et reste collée à tes mains.'),
      L('heros', 'C\'est chaud. Ça brille. Et ça gratte.'),
      L(null, 'Tu frôles un débris : il se change en or massif. Pareil pour la plante verte. Pareil pour ta chaussure.'),
    ]));
    await $(debloquerPouvoir('or'));
    cine(false);
    point(1, 820);
  } else cine(false);
  // 2. la tourelle de la première alcôve, et la relève
  if (n0 < 2) {
    objectif('Avance vers le bureau ►');
    await $(quand(() => depasse(760)));
    toast('Une tourelle dans l\'alcôve ! Les portes s\'ouvrent : la relève arrive.');
    robot(AL[0], 214, { vitesse: 0, eventail: true, portee: 560, nom: 'TOURELLE', vie: 110 });
    await $(lacher($, { b: 2, be: 1 }, bordsCam, 400));
    await $(quand(() => { majObj(); return M.ennemis.every(e => e.mort); }));
    point(2, 1220);
  }
  // 3. LE PORTIQUE LASER : un faisceau qui clignote, deux qui balayent (avec un trou qui monte et descend)
  if (n0 < 3) {
    objectif('Avance vers le bureau ►');
    await $(quand(() => depasse(1240)));
    const t0 = M.temps;
    const LASERS = [[LX, 'fixe'], [LX + 160, 'balaye'], [LX + 320, 'balaye']];
    const props = LASERS.flatMap(([x, m]) => [propDessine('laser', [x, m, t0], { x, y: 330, sol: true }), propDessine('laser', [x, m, t0], { x, y: 600, sol: true })]);
    son('sixpaths');
    cine(true); cadre(LX + 160, 380, 1.05, .8);
    await $(parler([
      L(null, 'Un portique de sécurité. Les lasers s\'allument l\'un après l\'autre. Une voix douce tombe du plafond.'),
      L(MAJORDOME(), 'Bienvenue chez Monsieur Neegy. Veuillez traverser le portique. Les lasers ne brûlent que les visiteurs sans rendez-vous.'),
      L(null, 'Astuce : un dash traverse les lasers. Les faisceaux qui balayent ont un trou qui monte et qui descend.'),
    ]));
    cadre(null); cine(false);
    objectif('Traverse le portique laser ► (dash, ou passe par le trou)');
    await $(quand(() => {
      for (const [x0, mode] of LASERS) {
        const L = etatLaser(M.temps, x0, mode, t0); if (!L || !L.on) continue;
        for (const p of M.joueurs) {
          if (p.mort || Math.abs(p.x - L.x) > 10) continue;
          const pied = p.y + 48;
          if (L.trou && pied > L.trou[0] && pied < L.trou[1]) continue;
          if (blesserJoueur(12, { x: L.x, y: p.y }, p)) eclat(p.x, p.y - 20, '#ff5340', 10, 200);
        }
      }
      const vivants = M.joueurs.filter(p => !p.mort);
      return vivants.length > 0 && vivants.every(p => p.x > LX + 380);
    }));
    retirer(props);
    son('goal');
    toast('Le portique s\'éteint derrière toi.');
    point(3, 1840);
  }
  // 4. LE MAJORDOME (mini-boss)
  objectif('Avance vers le bureau ►');
  await $(quand(() => depasse(1820)));
  cine(true);
  const maj = ajouterEnnemi({ type: 'boss', boss: true, x: 2150, y: 300, hd: hdDe(apparenceRobot()), face: -1, nom: 'LE MAJORDOME', vie: vieBoss(650),
    taille: 1.6, rayon: 46, lourd: true, entree: true, couleur: '#ffd83a', invuln: true, credits: [50, 80] });
  maj.ia = () => { };
  cadre(2080, 330, 1.25, .8);
  await $(attendre(900));
  await $(parler([
    L(MAJORDOME(), 'Bonsoir. Monsieur Neegy ne reçoit pas sans rendez-vous. Avez-vous un rendez-vous ?'),
    L('heros', 'J\'ai un disque.'),
    L(MAJORDOME(), '…Un disque n\'est pas un rendez-vous, monsieur. C\'est une agression. Je vais devoir vous raccompagner.'),
    L(MAJORDOME(), 'Thé ou café ? Peu importe. Ce sera servi BRÛLANT.'),
  ]));
  await $(impact('LE MAJORDOME', '#ffd83a'));
  cadre(null); cine(false);
  M.boss = maj; maj.invuln = false;
  objectif('Bats le Majordome');
  maj.tirT = 1.4; maj.servT = 4;
  maj.ia = (e, dt) => {
    if (!M.controle || e.stun > 0 || e.service) return;
    const q = cibleProche(e); if (!q) return;
    e.face = q.x >= e.x ? 1 : -1;
    e.tirT -= dt; e.servT -= dt;
    const dx = q.x - e.x, dy = q.y - e.y, d = Math.hypot(dx, dy) || 1;
    e.dep = d > 300 ? { x: dx / d * 120, y: dy / d * 90 } : d < 180 ? { x: -dx / d * 100, y: -dy / d * 70 } : { x: -dy / d * 60, y: dx / d * 40 };
    // les plateaux dorés
    if (e.tirT <= 0) {
      e.tirT = e.rage ? 1.3 : 1.9; e.throwPoseT = .3;
      const a0 = Math.atan2(q.y - e.y, q.x - e.x), n = e.rage ? 5 : 3;
      for (let i = 0; i < n; i++) { const a = a0 + (i - (n - 1) / 2) * .3; tirEnnemi({ x: e.x, y: e.y - 40, vx: Math.cos(a) * 330, vy: Math.sin(a) * 330, degats: 10, r: 13, forme: 'plateau', couleur: '#ffd83a', vie: 3 }); }
      son('throw');
    }
    // LE THÉ EST SERVI : il prévient, puis il se pose là, brûlant
    if (e.servT <= 0) {
      e.servT = e.rage ? 4.5 : 6; e.service = true;
      const tx = q.x, ty = q.y + 48;
      texteFlottant(e.x, e.y - 140, 'LE THÉ EST SERVI !', '#fff2b0', 16, { vie: 1.3, vx: 0 });
      danger($, tx, ty, 80, 1.1, 16, '#ffd83a', 'SERVI !');
      $(attendre(1000)).then(() => {
        if (!e.mort) { eclat(e.x, e.y - 30, '#ffd83a', 16, 260); [e.x, e.y] = libre(tx, ty - 48); eclat(e.x, e.y - 30, '#fff2b0', 16, 260); son('dash'); }
        e.service = false;
      }).catch(() => { e.service = false; });
    }
  };
  await $(quand(() => {
    barreBoss('LE MAJORDOME', Math.max(0, maj.vie / maj.vieMax));
    if (!maj.rage && maj.vie < maj.vieMax * .5) {
      maj.rage = true;
      texteFlottant(maj.x, maj.y - 150, 'PERSONNEL, EN SALLE !', '#ffd83a', 20, { vie: 1.6, vx: 0 });
      robot(AL[1], 214, { vitesse: 0, eventail: true, portee: 560, nom: 'TOURELLE', vie: 110 });
      lacher($, { b: 1 }, bordsCam, 400).catch(() => { });
    }
    return maj.mort;
  }));
  barreBoss(null); M.boss = null;
  await $(tousVaincus());
  cine(true); cadre(maj.x, maj.y + 20, 1.25, 1);
  await $(parler([
    L(null, 'Le Majordome s\'incline une dernière fois, puis s\'éteint. Poli jusqu\'au bout.'),
    L(null, 'Sur son plateau, une petite carte dorée : « Rendez-vous : MAINTENANT. — N. »', { fx: 'revel' }),
  ]));
  cadre(null); cine(false);
  salleFinie();
  ouvrirSortie();
  objectif('Ouvre la porte du bureau ▲');
  await $(sortir());
}

// ---- SALLE 7 : NEEGY ---------------------------------------------------------------
async function bureau($) {
  const S = SALLES.bureau;
  const j = entrerSalle(S);
  logoUmbra(860, 170, .7, .5);
  const VIE = 900;
  const neegy = ajouterEnnemi({ type: 'boss', boss: true, x: 480, y: 270, hd: hdDe(APPARENCES.neegy), face: -1, vie: VIE, entree: false, lourd: true, rayon: 36, nom: 'NEEGY' });
  const kVie = neegy.vieMax / VIE;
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
    L('neegy', 'Je ne sais pas où elle est, je te jure. Je ne sais même pas qui je suis.'),
    L('heros', 'Tu mens.'),
    L('neegy', 'Je me suis réveillé ici, avec ce visage. Une voix m\'a dit de t\'attendre. Une voix sous un parapluie noir. Tu ne me croiras pas, donc… *bats-toi.*'),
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
  neegy.plancher = neegy.vieMax * .5;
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
  neegy.plancher = neegy.vieMax * .25;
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
  await $(parler([L('fusion', 'Je suis bien plus fort qu\'à notre dernière rencontre. J\'ai survécu, et tu ne la retrouveras pas : tu la cherches au mauvais endroit.')]));
  neegy.vieMax = VIE * .7 * kVie; neegy.vie = neegy.vieMax; neegy.invuln = false;   // kVie : le bonus du groupe et de la difficulté
  cine(false);
  objectif('Bats la fusion — ton ultime est prêt quand la jauge brille');
  for (const q of M.joueurs) q.ulti = Math.max(q.ulti, 70);
  neegy.ia = (e, dt) => iaFusion(e, dt);
  neegy.plancher = null;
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
    L('neegy', 'Je te l\'avais dit… je ne sais rien. Je suis mal en point… Mets-toi à l\'abri, on n\'est pas en sécurité ici.'),
    L('heros', 'Je veux juste la retrouver !'),
    L('neegy', 'Je ne sais pas tout… Mais ceux qui m\'ont fait ça vont venir, et ils ne te rateront pas. Fais-moi confiance… non, pas à moi. *À la vérité.*'),
    L(null, 'Le héros hésite. Il regarde Kirkito, puis Neegy. Il prend sa décision.'),
  ]));
  await $(fondu(true));
  // Le vaisseau, plus tard
  await $(entrerVaisseau(true));
}

export const SCRIPTS = { ouverture, hall, centreville, metro, rue, toit, couloir, bureau, fin, garde };
