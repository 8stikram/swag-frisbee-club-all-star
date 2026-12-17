// ---------------------------------------------------------------------------
// LA CUISINE DU VAISSEAU : le mini-jeu des SANDWICHS (le repas d'équipage).
//
// Comme les sandwichs de Pokémon Écarlate : la tranche du dessous vue de profil
// (un peu en perspective), on choisit un ingrédient, la pince le tient au-dessus,
// on le lâche. Il tombe, se pose, peut glisser et tomber si c'est mal posé ou si
// la pile penche. On referme avec le pain du dessus, qui tombe aussi. 30 s.
//
// SOLO : trois persos de l'équipage font aussi le leur (simulé), et le GARDIEN
// ÉTERNEL DE LA FRICADELLE juge en ch'ti : bronze, argent, or.
// COOP : chacun fait le sien en même temps, puis on vote pour ceux des AUTRES.
// Le gagnant (si c'est toi) reçoit un TITRE et un BONUS de stats pour le
// prochain chapitre : partie.repas = { titre, bonus: { attaque: 2, … }, nom, score }.
//
// Point d'entrée : ouvrirCuisine(partie, fermer) — fermer() est appelé en quittant.
// Fin du chapitre suivant : consommerRepas(partie) retire le repas (et sauve).
//
// ===================== L'INTERFACE RÉSEAU (à brancher dans coop) ===================
// En solo, rien de tout ça ne sert (SANDWICH_NET.actif reste false).
//
//   SANDWICH_NET = {
//     actif: false,        // true pendant une partie coop
//     envoyer: null,       // (message) => void : envoie le message à TOUS les autres joueurs
//     moi: null,           // mon identifiant : le même que le `qui` reçu chez les autres
//     hote: false,         // true chez l'hôte : lui seul lance le repas et proclame le résultat
//     joueurs: null,       // () => [{ qui, nom }] : tous les joueurs, moi compris (lu chez l'hôte)
//     surInvitation: null, // (message) => void : chez un invité dont la cuisine est fermée quand
//                          //   l'hôte lance ; y appeler ouvrirCuisine(partie, fermer), qui démarre direct
//   }
//   recevoirSandwich(qui, message) : à appeler pour chaque message reçu (qui = l'expéditeur).
//
// Les messages (tous ont un champ t qui commence par 'sw:') :
//   { t: 'sw:debut', duree: 30, joueurs: [{ qui, nom }] }    hôte → tous : on commence
//   { t: 'sw:fini', sandwich: DESC }                         chacun → tous : mon sandwich est fait
//   { t: 'sw:vote', or: qui, argent: qui, bronze: qui }     chacun → tous : mon vote (jamais pour soi ;
//                                                            argent/bronze absents s'il y a trop peu d'autres)
//   { t: 'sw:resultat', classement: [{ qui, points, or, argent, bronze }] }   hôte → tous
//   { t: 'sw:quitte' }                                       quelqu'un ferme la cuisine en cours de route
//   { t: 'sw:retire', qui: [ids] }                           hôte → tous : on n'attend plus ces joueurs
// DESC, le sandwich en données (pas en image) :
//   { ingr: [{ id, x }],   // de bas en haut ; x = décalage en pixels du centre du pain (−60…60)
//     tombes: [id],        // ce qui est tombé à côté
//     pain: 'parfait' | 'bien' | 'bancal' | 'rate', painX, penche (−1…1),
//     nom, auteur, score } // nom généré, auteur affiché ; score recalculé à la réception
// ---------------------------------------------------------------------------
import { ecran, el, echapper, fermerEcrans, toast } from './ui.js';
import { sauver, STATS, STATS_OBJETS } from './sauvegarde.js';
import { sfx } from '../audio/audio.js';
import { portraitHD } from '../render/hd/persos-hd.js';
import { APPARENCES, faceDe } from './personnages.js';

export const SANDWICH_NET = { actif: false, envoyer: null, moi: null, hote: false, joueurs: null, surInvitation: null };

let SESSION = null;     // la cuisine ouverte : { coop, surDebut, maj }
let INVITATION = null;  // un « début » reçu alors que la cuisine était fermée

export function recevoirSandwich(qui, m) {
  if (!SANDWICH_NET.actif || !m || typeof m.t !== 'string') return;
  if (m.t === 'sw:debut') {
    if (SESSION && SESSION.surDebut) { SESSION.surDebut(m); return; }
    INVITATION = m;
    if (SANDWICH_NET.surInvitation) SANDWICH_NET.surInvitation(m);
    return;
  }
  const S = SESSION && SESSION.coop;
  if (!S) return;
  if (m.t === 'sw:fini' && m.sandwich) S.finis.set(qui, nettoyer(m.sandwich, S.nomDe(qui)));
  else if (m.t === 'sw:vote') S.votes.set(qui, { or: m.or, argent: m.argent, bronze: m.bronze });
  else if (m.t === 'sw:resultat' && Array.isArray(m.classement)) S.resultat = m.classement;
  else if (m.t === 'sw:quitte') S.retirer([qui]);
  else if (m.t === 'sw:retire' && Array.isArray(m.qui)) S.retirer(m.qui);
  if (SESSION.maj) SESSION.maj();
}

// Le repas est mangé à la fin du chapitre qui suit : on le retire de la partie
export function consommerRepas(partie) {
  if (!partie || !partie.repas) return null;
  const r = partie.repas;
  delete partie.repas;
  sauver(partie);
  return r;
}

// ---- LES INGRÉDIENTS -----------------------------------------------------------------
// w : largeur, h : épaisseur de la face avant, D : profondeur du dessus (la perspective),
// T : ce qu'il ajoute à la pile, glisse : 0 colle … 1 savonnette, roule : cylindre,
// rebond : rebondit à l'arrivée. stat : la stat qu'il nourrit.
const ING = {
  fricadelle: { nom: 'Fricadelle', court: 'Fricadelle', adj: 'du Beffroi', stat: 'attaque', w: 54, h: 10, D: 0, T: 8, glisse: .55, roule: true, monde: 'Ch\'Nord' },
  maroilles: { nom: 'Maroilles', court: 'Maroilles', adj: 'qui pue', stat: 'defense', w: 34, h: 9, D: 8, T: 13, glisse: .12, monde: 'Ch\'Nord' },
  frites: { nom: 'Frites', court: 'Frites', adj: 'croustillant', stat: 'vitesse', w: 46, h: 7, D: 8, T: 10, glisse: .3, monde: 'Ch\'Nord' },
  samourai: { nom: 'Sauce samouraï', court: 'Samouraï', adj: 'qui pique', stat: 'attaque', w: 50, h: 3, D: 6, T: 2, glisse: .9, sauce: true, monde: 'Ch\'Nord' },
  carotte: { nom: 'Carotte des lapins', court: 'Carotte', adj: 'lapinesque', stat: 'vitesse', w: 48, h: 8, D: 0, T: 6, glisse: .7, roule: true, monde: 'Île des lapins' },
  poulet: { nom: 'Poulet', court: 'Poulet', adj: 'philosophique', stat: 'sante', w: 40, h: 10, D: 0, T: 8, glisse: .35, monde: 'Projet Alphonse' },
  pizza: { nom: 'Tranche de pizza', court: 'Pizza', adj: 'à l\'italienne', stat: 'cadence', w: 44, h: 4, D: 10, T: 7, glisse: .4, monde: 'Aeropolis' },
  cornichon: { nom: 'Cornichon', court: 'Cornichon', adj: 'vinaigré', stat: 'precision', w: 24, h: 7, D: 0, T: 5, glisse: .8, roule: true, rebond: .3, monde: 'Aeropolis' },
  salade: { nom: 'Salade', court: 'Salade', adj: 'presque sain', stat: 'recuperation', w: 56, h: 3, D: 8, T: 5, glisse: .05, monde: 'Île des lapins' },
  tomate: { nom: 'Tomate', court: 'Tomate', adj: 'juteux', stat: 'sante', w: 36, h: 4, D: 8, T: 7, glisse: .6, rebond: .2, monde: 'Aeropolis' },
  fromage: { nom: 'Fromage', court: 'Fromage', adj: 'fondant', stat: 'defense', w: 40, h: 3, D: 8, T: 5, glisse: .2, monde: 'Ch\'Nord' },
  banane: { nom: 'Banane', court: 'Banane', adj: 'tropical', stat: 'cadence', w: 44, h: 9, D: 0, T: 7, glisse: .75, roule: true, monde: 'Île des lapins' },
  sucre: { nom: 'Sucre d\'orge', court: 'Sucre d\'orge', adj: 'de Noël', stat: 'portee', w: 40, h: 8, D: 0, T: 5, glisse: .6, roule: true, monde: 'Le Pôle' },
  jeton: { nom: 'Jeton en chocolat', court: 'Jeton', adj: 'flambeur', stat: 'precision', w: 22, h: 3, D: 7, T: 6, glisse: .5, rebond: .35, monde: 'Casino' },
};
export const INGREDIENTS = Object.keys(ING);
const PAIN_HAUT = { nom: 'Pain', w: 120, h: 16, D: 0, T: 14, glisse: .25 };
for (const d of [...Object.values(ING), PAIN_HAUT]) d.masse = d.w * (d.h + d.D / 2) / 300;

// ---- Le pixel art (dessiné une fois, gardé en cache) ---------------------------------
const R = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
const toile = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const demiEllipse = (r, n, a) => { const t = (r + .5 - n / 2) / (n / 2); return a * Math.sqrt(Math.max(0, 1 - t * t)); };
function dalle(g, w, h, D, c) {
  for (let r = 0; r < D; r++) { const i = r === 0 ? 3 : r === 1 ? 1 : 0; R(g, i, r, w - 2 * i, 1, c.dessus); }
  R(g, 3, 0, w - 6, 1, c.clair || c.dessus);
  for (let r = 0; r < h; r++) { const i = r === h - 1 ? 1 : 0; R(g, i, D + r, w - 2 * i, 1, r === 0 ? (c.arete || c.face) : r >= h - 2 && h > 2 ? c.sombre : c.face); }
}
function disque(g, w, h, D, dessus, face, sombre) {
  const a = w / 2;
  for (let y = Math.floor(D / 2); y < D + h; y++) {
    const hw = Math.round(y < D / 2 + h ? a : demiEllipse(y - h, D, a));
    R(g, Math.round(a - hw), y, hw * 2, 1, y >= D / 2 + h - 1 ? sombre : face);
  }
  for (let r = 0; r < D; r++) { const hw = Math.round(demiEllipse(r, D, a)); R(g, Math.round(a - hw), r, hw * 2, 1, dessus); }
}
function tube(g, w, h, teintes, x0 = 0) {
  const rad = h / 2;
  for (let r = 0; r < h; r++) {
    const t = (r + .5 - rad) / rad, ins = Math.round(rad - rad * Math.sqrt(Math.max(0, 1 - t * t)));
    R(g, x0 + ins, r, w - 2 * ins, 1, teintes[Math.min(teintes.length - 1, Math.floor(r / h * teintes.length))]);
  }
}
const DESSINS = {
  fricadelle(g) {
    tube(g, 54, 10, ['#e0a066', '#c27a42', '#ad6532', '#9a552a', '#874822', '#743c1c', '#603016', '#4c2410']);
    R(g, 8, 1, 38, 1, '#f0b880');
    for (const x of [10, 20, 30, 40]) { R(g, x, 2, 2, 1, '#3e1c0a'); R(g, x + 1, 3, 2, 1, '#3e1c0a'); R(g, x + 2, 4, 2, 1, '#3e1c0a'); }
  },
  maroilles(g) {
    dalle(g, 34, 9, 8, { dessus: '#dd8a30', clair: '#f4ac58', face: '#f6e2a0', sombre: '#c8761e', arete: '#fff3c8' });
    for (let y = 1; y < 8; y++) for (let x = 2; x < 32; x++) if ((x * 3 + y * 7) % 11 === 0) R(g, x, y, 1, 1, '#b8661a');
    for (let y = 1; y < 8; y += 3) R(g, 4, y, 26, 1, 'rgba(255,200,120,.35)');
    R(g, 0, 8, 2, 8, '#d07a22'); R(g, 32, 8, 2, 8, '#d07a22');
  },
  frites(g) {
    const J = ['#ffd85a', '#f4c13e', '#ffe48a', '#e8ae30'];
    for (let r = 0; r < 8; r++) { const i = [4, 2, 1, 0, 0, 0, 0, 0][r]; R(g, i, r, 46 - 2 * i, 1, '#d08a26'); }
    [[4, 0, 14], [20, 0, 12], [2, 1, 16], [21, 1, 18], [1, 2, 11], [13, 2, 22], [36, 2, 9], [0, 3, 17], [19, 3, 19], [40, 3, 6], [2, 4, 12], [15, 4, 28],
      [0, 5, 21], [23, 5, 22], [3, 6, 18], [24, 6, 20], [1, 7, 15], [18, 7, 26]].forEach(([x, y, l], k) => { R(g, x, y, l, 1, J[k % 4]); R(g, x + l - 1, y, 1, 1, '#c07a20'); });
    for (let x = 0; x < 46; x += 3) { const l = 6 + (x * 7 % 3); R(g, x, 8, 2, l, J[(x / 3) % 4]); R(g, x + 2, 8, 1, l - 1, '#b8741c'); R(g, x, 8 + l - 1, 2, 1, '#d0901e'); }
  },
  samourai(g) {
    for (let x = 0; x < 50; x++) { const y = Math.round(2 + 2 * Math.sin(x * .55)); R(g, x, y, 1, 2, '#e44e24'); R(g, x, y, 1, 1, '#ff9e60'); }
    for (const x of [6, 17, 29, 41]) { R(g, x, 4, 1, 3 + (x % 3), '#d0441c'); R(g, x, 6 + (x % 3), 1, 1, '#ff7a40'); }
  },
  carotte(g) {
    R(g, 0, 1, 7, 1, '#5ad05a'); R(g, 1, 2, 8, 1, '#2e8a2e'); R(g, 0, 3, 9, 1, '#4cc04c'); R(g, 1, 4, 8, 1, '#2e8a2e'); R(g, 0, 5, 6, 1, '#5ad05a'); R(g, 2, 6, 5, 1, '#3aa03a');
    for (let x = 8; x < 48; x++) {
      const k = (x - 8) / 40, rad = 4 - 3 * k, top = Math.round(4 - rad), bot = Math.max(top + 1, Math.round(4 + rad));
      for (let y = top; y < bot; y++) { const t = (y - top) / (bot - top); R(g, x, y, 1, 1, t < .3 ? '#ffaa50' : t < .7 ? '#f2801e' : '#c85c0c'); }
      if (x % 6 === 0 && rad > 1.6) R(g, x, top + 1, 1, bot - top - 2, '#c85a10');
    }
  },
  poulet(g) {
    for (let x = 0; x < 31; x++) {
      const hw = 5 * Math.sqrt(Math.max(0, 1 - ((x - 15) / 15.5) ** 2)), t = Math.round(5 - hw), b = Math.round(5 + hw);
      for (let y = t; y < b; y++) { const k = (y - t) / Math.max(1, b - t); R(g, x, y, 1, 1, k < .25 ? '#f6be5c' : k < .62 ? '#dc9030' : '#a8621a'); }
    }
    for (let i = 0; i < 18; i++) R(g, 3 + (i * 7) % 25, 2 + (i * 5) % 6, 1, 1, i % 2 ? '#ffe0a0' : '#b86e1c');
    R(g, 29, 4, 8, 2, '#f4eee0'); R(g, 29, 5, 8, 1, '#d8cfbc'); R(g, 36, 2, 3, 3, '#fffaf0'); R(g, 36, 5, 3, 3, '#e4dccb'); R(g, 38, 3, 1, 4, '#cfc6b2');
  },
  pizza(g) {
    for (let x = 0; x < 44; x++) { const yb = Math.round(5 + 5 * (1 - x / 44)); R(g, x, yb, 1, 4, x < 4 ? '#c88a3c' : '#e8b860'); R(g, x, yb + 3, 1, 1, '#b87a30'); }
    for (let r = 0; r < 10; r++) {
      const t = Math.abs(r + .5 - 5) / 5, xe = Math.max(4, Math.round(44 * (1 - t)));
      R(g, 0, r, xe, 1, '#ffd24e'); R(g, xe - 1, r, 1, 1, '#d8402a'); R(g, 0, r, 4, 1, r % 3 ? '#d89a48' : '#e8b060');
    }
    R(g, 9, 3, 3, 2, '#b8282a'); R(g, 18, 5, 3, 2, '#b8282a'); R(g, 13, 6, 2, 1, '#c8382a'); R(g, 26, 4, 3, 2, '#b8282a'); R(g, 7, 6, 2, 2, '#b8282a');
    R(g, 10, 3, 1, 1, '#e06050'); R(g, 19, 5, 1, 1, '#e06050'); R(g, 27, 4, 1, 1, '#e06050');
  },
  cornichon(g) {
    tube(g, 24, 7, ['#8cc85a', '#6aa83a', '#5a9a32', '#4a8028', '#3a6a1e']);
    for (const [x, y] of [[4, 1], [9, 2], [14, 1], [19, 2], [7, 4], [12, 4], [17, 4]]) R(g, x, y, 1, 1, '#b4e07a');
  },
  salade(g) {
    for (let r = 0; r < 8; r++) { const i = [4, 2, 1, 0, 0, 0, 1, 0][r]; R(g, i, r, 56 - 2 * i, 1, r < 2 ? '#7ade52' : '#5cc83a'); }
    R(g, 4, 4, 48, 1, '#b4f084');
    for (let x = 8; x < 52; x += 8) { R(g, x, 2, 1, 2, '#9ae86a'); R(g, x + 2, 5, 1, 2, '#9ae86a'); }
    for (let x = 0; x < 56; x++) { const l = 2 + (Math.sin(x * .9) > .2 ? 1 : 0); R(g, x, 8, 1, l, '#3aa02a'); R(g, x, 8 + l - 1, 1, 1, '#287a1c'); }
  },
  tomate(g) {
    disque(g, 36, 4, 8, '#e8382a', '#c41e18', '#8a1010');
    for (let r = 1; r < 7; r++) { const hw = Math.round(demiEllipse(r, 8, 15)); R(g, 18 - hw, r, hw * 2, 1, '#ff5a40'); }
    for (const [x, y] of [[9, 3], [24, 3], [12, 5], [22, 5]]) { R(g, x, y, 3, 1, '#ffb090'); R(g, x + 1, y, 1, 1, '#ffe6a8'); }
    R(g, 16, 3, 4, 2, '#f07a60'); R(g, 4, 1, 4, 1, '#ff8a70');
  },
  fromage(g) {
    dalle(g, 40, 3, 8, { dessus: '#ffd84a', clair: '#fff09a', face: '#f0b820', sombre: '#c89010' });
    for (const [x, y, w] of [[6, 2, 3], [16, 4, 4], [28, 2, 3], [33, 5, 2], [10, 6, 2], [22, 1, 2]]) { R(g, x, y, w, 1, '#e8a818'); R(g, x, y + 1, w, 1, '#f8c830'); }
    R(g, 0, 11, 4, 2, '#f0b820'); R(g, 1, 13, 2, 1, '#c89010'); R(g, 36, 11, 4, 2, '#f0b820'); R(g, 37, 13, 2, 1, '#c89010');
  },
  banane(g) {
    for (let x = 0; x < 44; x++) {
      const u = (x - 22) / 22, yc = 6 - 3.2 * u * u, rad = 3.2 * Math.sqrt(Math.max(.08, 1 - u * u * .85));
      const t = Math.round(yc - rad), b = Math.round(yc + rad);
      for (let y = t; y < b; y++) { const k = (y - t) / Math.max(1, b - t); R(g, x, y, 1, 1, k < .3 ? '#fff27e' : k < .7 ? '#ffd83a' : '#e0aa10'); }
      if (x < 2 || x > 41) R(g, x, t, 1, b - t, '#5a3a14');
    }
    R(g, 12, 6, 1, 1, '#a87a2a'); R(g, 27, 7, 2, 1, '#a87a2a'); R(g, 33, 5, 1, 1, '#a87a2a');
  },
  sucre(g) {
    const rayure = (x, y) => ((x + y) >> 1) % 3 === 0 ? '#e0302a' : '#fff4f0';
    for (let x = 0; x < 33; x++) for (let y = 5; y < 8; y++) R(g, x, y, 1, 1, y === 7 ? (((x + y) >> 1) % 3 === 0 ? '#a81e18' : '#d8ccd0') : rayure(x, y));
    for (let x = 27; x < 40; x++) for (let y = 0; y < 8; y++) {
      const d = Math.hypot(x - 33.5, y - 4.5);
      if (d >= 2.2 && d <= 4.6 && (y <= 4.5 || x >= 33.5)) R(g, x, y, 1, 1, rayure(x, y));
    }
    R(g, 1, 5, 20, 1, 'rgba(255,255,255,.5)');
  },
  jeton(g) {
    disque(g, 22, 3, 7, '#ffd83a', '#c8961a', '#8a6410');
    for (let r = 1; r < 6; r++) { const hw = Math.round(demiEllipse(r, 7, 8)); R(g, 11 - hw, r, hw * 2, 1, '#f0c428'); }
    R(g, 10, 2, 2, 1, '#a87a10'); R(g, 9, 3, 4, 1, '#a87a10'); R(g, 10, 4, 2, 1, '#a87a10'); R(g, 4, 1, 3, 1, '#fff2a0');
  },
};
function dessinPainBas(g) {
  const w = 120, h = 10, D = 8;
  for (let r = 0; r < D; r++) { const i = [5, 2, 1, 0, 0, 0, 0, 1][r]; R(g, i, r, w - 2 * i, 1, r === 0 ? '#c8843a' : '#f6dca6'); R(g, i, r, 2, 1, '#c8843a'); R(g, w - i - 2, r, 2, 1, '#c8843a'); }
  for (let i = 0; i < 40; i++) R(g, 6 + (i * 37) % 106, 1 + (i * 3) % 6, 2, 1, '#e2bd78');
  for (let r = 0; r < h; r++) { const i = r >= h - 2 ? r - h + 3 : 0; R(g, i, D + r, w - 2 * i, 1, r === 0 ? '#e8a85a' : r >= h - 3 ? '#9a5a22' : '#c8843a'); }
}
function dessinPainHaut(g) {
  const w = 120, h = 16;
  for (let x = 0; x < w; x++) {
    const u = (x + .5 - w / 2) / (w / 2), hc = Math.max(3, Math.round(h * Math.pow(Math.max(0, 1 - u * u), .35)));
    for (let y = h - hc; y < h; y++) { const k = (y - (h - hc)) / hc; R(g, x, y, 1, 1, k < .12 ? '#eeb468' : k < .7 ? '#d08a3e' : k < .88 ? '#b06a2c' : '#f6dca6'); }
  }
  for (let i = 0; i < 16; i++) { const x = 10 + (i * 41) % 100, y = 3 + (i * 7) % 5; R(g, x, y, 2, 1, '#fff3c8'); R(g, x, y + 1, 2, 1, '#e8c890'); }
}
const SPRITES = {};
function sprite(id) {
  if (SPRITES[id]) return SPRITES[id];
  const d = id === 'painHaut' ? PAIN_HAUT : id === 'painBas' ? { w: 120, h: 10, D: 8 } : ING[id];
  const c = toile(d.w + 4, d.h + d.D + 8), g = c.getContext('2d');
  g.translate(2, 2);
  (id === 'painHaut' ? dessinPainHaut : id === 'painBas' ? dessinPainBas : DESSINS[id])(g);
  return (SPRITES[id] = c);
}
// Le sprite posé : bas-milieu en (x, y)
function poser(g, id, x, y, ang = 0, ecr = 0) {
  const d = id === 'painHaut' ? PAIN_HAUT : id === 'painBas' ? { w: 120, h: 10, D: 8 } : ING[id], s = sprite(id);
  if (!ang && !ecr) { g.drawImage(s, Math.round(x - d.w / 2 - 2), Math.round(y - d.h - d.D - 2)); return; }
  g.save(); g.translate(Math.round(x), Math.round(y)); g.rotate(ang); g.scale(1 + ecr * .6, 1 - ecr * 1.4);
  g.drawImage(s, -Math.round(d.w / 2) - 2, -d.h - d.D - 2); g.restore();
}
// Une icône pour l'interface : le sprite recadré au plus juste (le CSS l'agrandit, net)
function icone(id) {
  const s = sprite(id), px = s.getContext('2d').getImageData(0, 0, s.width, s.height).data;
  let x0 = s.width, y0 = s.height, x1 = 0, y1 = 0;
  for (let y = 0; y < s.height; y++) for (let x = 0; x < s.width; x++) if (px[(y * s.width + x) * 4 + 3]) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  const c = toile(x1 - x0 + 3, y1 - y0 + 3);
  c.getContext('2d').drawImage(s, x0 - 1, y0 - 1, c.width, c.height, 0, 0, c.width, c.height);
  return c;
}

// ---- LA SCÈNE (coordonnées du petit canvas 256×160) ------------------------------------
const LARG = 256, HAUT = 160, BX = 128;
const SOL = 146, PLANCHE = 132, PLANCHE_X = [36, 220], PAIN_X = [68, 188], PAIN_S = 118;
const G = 520;
function fond(g, cy) {
  // le mur de la cuisine (il continue vers le haut quand la pile monte)
  R(g, 0, 0, LARG, HAUT, '#141a33');
  for (let y = ((cy % 32) + 32) % 32 - 32; y < 130; y += 32) { R(g, 0, y, LARG, 1, '#0d1222'); R(g, 0, y + 1, LARG, 1, '#1e2748'); for (let x = 6; x < LARG; x += 40) R(g, x, y + 4, 1, 1, '#2a3560'); }
  for (let x = 63; x < LARG; x += 64) R(g, x, 0, 1, 130, '#0d1222');
  // le hublot, les étoiles
  const hy = 44 + cy;
  if (hy > -30) {
    for (let y = -17; y <= 17; y++) { const hw = Math.round(Math.sqrt(289 - y * y)); R(g, 34 - hw - 2, hy + y, hw * 2 + 4, 1, '#3a4462'); }
    for (let y = -14; y <= 14; y++) { const hw = Math.round(Math.sqrt(196 - y * y)); R(g, 34 - hw, hy + y, hw * 2, 1, '#060914'); }
    for (const [x, y, c] of [[28, -8, '#fff'], [40, -3, '#9fe8ff'], [31, 6, '#fff'], [44, 7, '#f2698c'], [24, 1, '#9fe8ff'], [36, 10, '#fff']]) R(g, x, hy + y, 1, 1, c);
    R(g, 24, hy - 11, 6, 1, 'rgba(255,255,255,.25)');
  }
  // l'étagère et ses pots
  const ey = 70 + cy;
  if (ey > -20 && ey < 140) {
    R(g, 178, ey, 64, 3, '#5a6684'); R(g, 178, ey + 3, 64, 1, '#232a3e');
    for (const [x, c, l] of [[184, '#ffd83a', 'm'], [198, '#5a9a32', 'c'], [212, '#e0302a', 'k'], [226, '#f4eee0', 's']]) {
      R(g, x, ey - 12, 10, 12, c); R(g, x, ey - 14, 10, 2, '#3a4462'); R(g, x + 2, ey - 9, 2, 6, 'rgba(255,255,255,.35)');
    }
  }
  // le néon rose
  R(g, 84, 14 + cy, 88, 2, '#f2698c'); R(g, 84, 12 + cy, 88, 1, 'rgba(242,105,140,.35)'); R(g, 84, 16 + cy, 88, 1, 'rgba(242,105,140,.35)');
  // le plan de travail
  R(g, 0, 130 + cy, LARG, 16, '#5a6684'); R(g, 0, 130 + cy, LARG, 1, '#8a96b4'); R(g, 0, 146 + cy, LARG, 14, '#3a4462');
  R(g, 0, 146 + cy, LARG, 1, '#7a86a4'); R(g, 0, 156 + cy, LARG, 4, '#232a3e');
  // la planche à découper
  const [x0, x1] = PLANCHE_X;
  for (let r = 0; r < 8; r++) { const i = r === 0 ? 3 : r === 1 ? 1 : 0; R(g, x0 + i, 128 + r + cy - 4, x1 - x0 - 2 * i, 1, '#c89058'); }
  for (let i = 0; i < 9; i++) R(g, x0 + 8 + i * 19, 126 + (i % 3) + cy, 12, 1, '#b07a44');
  R(g, x0, 132 + cy, x1 - x0, 6, '#8a5a2a'); R(g, x0, 132 + cy, x1 - x0, 1, '#a87040'); R(g, x0 + 1, 138 + cy, x1 - x0 - 2, 1, '#5a3a1c');
}
function pince(g, x, y, ouverte) {
  R(g, x - 1, 0, 3, y - 6, '#5a6684'); R(g, x, 0, 1, y - 6, '#8a96b4');
  R(g, x - 4, y - 8, 9, 4, '#3a4462'); R(g, x - 3, y - 7, 7, 1, '#35e0ff');
  const o = ouverte ? 4 : 0;
  R(g, x - 6 - o, y - 5, 2, 7, '#c8d4ec'); R(g, x + 5 + o, y - 5, 2, 7, '#c8d4ec'); R(g, x - 6 - o, y + 1, 3, 1, '#8a96b4'); R(g, x + 4 + o, y + 1, 3, 1, '#8a96b4');
}

// ---- LE SCORE, LES COMBOS, LES NOMS ----------------------------------------------------
const PAIN_PTS = { parfait: 16, bien: 11, bancal: 5, rate: -12 };
const PAIN_NOM = { parfait: 'PARFAIT', bien: 'BIEN FERMÉ', bancal: 'BANCAL', rate: 'RATÉ' };
const COMBOS = [
  { id: 'chnord', joli: 'Le Ch\'Nord', nom: 'LE CH\'NORD', bonus: 15, titre: 'Gardien honoraire du Ch\'Nord', ok: c => c.fricadelle && c.maroilles && c.frites },
  { id: 'americain', joli: 'L\'Américain du Beffroi', nom: 'L\'AMÉRICAIN DU BEFFROI', bonus: 12, titre: 'Roi de la fricadelle', ok: c => c.fricadelle && c.frites && c.samourai },
  { id: 'grec', joli: 'Le Grec intersidéral', nom: 'LE GREC INTERSIDÉRAL', bonus: 12, titre: 'Empereur du kebab', ok: c => c.poulet && c.frites && c.samourai },
  { id: 'potager', joli: 'Le Potager des lapins', nom: 'LE POTAGER DES LAPINS', bonus: 10, titre: 'Ami des lapins', ok: c => c.carotte && c.salade && c.tomate },
  { id: 'pizza', joli: 'La Pizza à étages', nom: 'LA PIZZA À ÉTAGES', bonus: 10, titre: 'Pizzaïolo des étoiles', ok: c => c.pizza && c.fromage && c.tomate },
  { id: 'reveillon', joli: 'Le Réveillon du casino', nom: 'LE RÉVEILLON DU CASINO', bonus: 9, titre: 'Lutin du casino', ok: c => c.sucre && c.jeton },
  { id: 'bwaaah', joli: 'Le BWAAAAAH', nom: 'LE BWAAAAAH', bonus: 8, titre: 'Lapin crétin d\'honneur', ok: c => c.carotte && c.banane },
  { id: 'philo', joli: 'La Philosophie de Winston', nom: 'LA PHILOSOPHIE DE WINSTON', bonus: 8, titre: 'Disciple de Winston', ok: c => (c.poulet || 0) >= 3 },
  { id: 'vinaigrier', joli: 'Le Vinaigrier fou', nom: 'LE VINAIGRIER FOU', bonus: 6, titre: 'Baron du cornichon', ok: c => (c.cornichon || 0) >= 3 },
  { id: 'crime', joli: 'L\'Impardonnable', nom: 'L\'IMPARDONNABLE', bonus: 6, titre: 'Criminel culinaire', ok: c => c.banane && c.maroilles },
  { id: 'arcenciel', joli: 'L\'Arc-en-ciel d\'Aeroworld', nom: 'L\'ARC-EN-CIEL D\'AEROWORLD', bonus: 10, titre: 'Maître sandwich', ok: c => Object.keys(c).length >= 8 },
];
const TITRES = {
  fricadelle: 'Roi de la fricadelle', maroilles: 'Baron du maroilles', frites: 'Prince des frites', samourai: 'Samouraï de la sauce',
  carotte: 'Ami des lapins', poulet: 'Disciple de Winston', pizza: 'Pizzaïolo des étoiles', cornichon: 'Comte du cornichon',
  salade: 'Jardinier de l\'espace', tomate: 'Seigneur des tomates', fromage: 'Duc du fromage', banane: 'Maître de la banane',
  sucre: 'Lutin de Jingle', jeton: 'Flambeur du casino',
};
const compter = d => { const c = {}; for (const i of d.ingr) c[i.id] = (c[i.id] || 0) + 1; return c; };
const combosDe = d => { const c = compter(d); return COMBOS.filter(k => k.ok(c)); };
export function noter(d) {
  const n = d.ingr.length, c = compter(d), distinct = Object.keys(c).length;
  let s = 0;
  for (let i = 0; i < n; i++) s += i < 8 ? 7 : 2;
  s += Math.min(distinct, 7) * 4;
  if (n) s += Math.round((1 - Math.min(1, Math.abs(d.penche || 0) * 1.5)) * 12);
  s += PAIN_PTS[d.pain] ?? 0;
  s -= Math.min(12, (d.tombes || []).length * 2);
  for (const k of combosDe(d)) s += k.bonus;
  if (d.dore) s -= 14;
  return Math.max(0, Math.round(s));
}
// un petit hachage pour que le nom soit le même chez tout le monde
const hacher = d => { let h = 7; for (const i of d.ingr) for (const ch of i.id + i.x) h = (h * 31 + ch.charCodeAt(0)) | 0; return Math.abs(h); };
export function nommer(d) {
  const n = d.ingr.length, c = compter(d), tombes = (d.tombes || []).length;
  if (!n) return d.pain === 'rate' ? 'Le Rien du tout' : 'Le Courant d\'air';
  const cb = combosDe(d).sort((a, b) => b.bonus - a.bonus)[0];
  let nom;
  if (cb) nom = cb.joli;
  else {
    const tri = Object.entries(c).sort((a, b) => b[1] - a[1] || d.ingr.findLastIndex(i => i.id === b[0]) - d.ingr.findLastIndex(i => i.id === a[0]));
    const [dom, nb] = tri[0], deux = tri[1] && tri[1][0];
    const mult = nb >= 4 ? 'Méga ' : nb === 3 ? 'Triple ' : nb === 2 ? 'Double ' : '';
    if (n >= 9) nom = `La Tour de ${ING[dom].court} ${deux ? ING[deux].adj : ING[dom].adj}`;
    else nom = `Le ${mult}${ING[dom].court}${deux ? ' ' + ING[deux].adj : ''}`;
  }
  const suffixes = [];
  if (d.dore) suffixes.push('en or massif');
  if (d.pain === 'rate') suffixes.push('à ciel ouvert');
  else if (Math.abs(d.penche || 0) > .45) suffixes.push('penché');
  if (tombes >= 4) suffixes.push('(en miettes)');
  else if (!suffixes.length && hacher(d) % 4 === 0) suffixes.push(['d\'Aeropolis', 'de l\'espace', 'du dimanche', 'de compétition'][hacher(d) % 16 >> 2]);
  return (nom + (suffixes.length ? ' ' + suffixes.join(' ') : '')).replace(/\s+/g, ' ');
}
// La récompense du gagnant
function recompense(d, score) {
  const cb = combosDe(d).sort((a, b) => b.bonus - a.bonus)[0];
  const c = compter(d), parStat = {};
  for (const [id, n] of Object.entries(c)) parStat[ING[id].stat] = (parStat[ING[id].stat] || 0) + n;
  const tri = Object.entries(parStat).sort((a, b) => b[1] - a[1]);
  const dom = Object.entries(c).sort((a, b) => b[1] - a[1])[0];
  let titre = cb ? cb.titre : dom ? TITRES[dom[0]] : 'Maître sandwich';
  if (score >= 110) titre = 'Grand ' + titre.charAt(0).toLowerCase() + titre.slice(1);
  const bonus = {};
  if (tri[0]) bonus[tri[0][0]] = score >= 110 ? 3 : score >= 80 ? 2 : 1;
  if (tri[1] && score >= 70) bonus[tri[1][0]] = 1;
  if (!tri.length) bonus.sante = 1;
  return { titre, bonus, nom: d.nom, score };
}
const texteBonus = b => Object.entries(b).map(([k, v]) => `+${v} ${(STATS[k] || STATS_OBJETS[k] || { nom: k }).nom}`).join(' · ');

// ---- LE GARDIEN JUGE (en ch'ti) --------------------------------------------------------
function avisDuGardien(d, score) {
  const c = compter(d), n = d.ingr.length, tombes = (d.tombes || []).length, cb = combosDe(d).map(k => k.id);
  if (!n) return 'Ch\'est du pain avec du vent d\'dans, biloute. Même l\'courant d\'air i s\'ennuie.';
  if (d.dore) return 'I brille, i brille… Mais j\'ai cassé eune dent d\'sus, biloute. Ch\'est pas mangeable, l\'or.';
  if (cb.includes('chnord')) return 'LE CH\'NORD ! Fricadelle, maroilles, frites… J\'pleure, biloute. Ch\'est beau comme un beffroi.';
  if (cb.includes('crime')) return 'Banane… et maroilles ?! Biloute… Ch\'est un crime. Mais j\'respecte l\'culot, hein.';
  if (d.pain === 'rate') return 'L\'pain d\'eud\'sus, i s\'est carapaté ! On mange avec les mains, hein ? Ch\'est du propre.';
  if (cb.includes('americain')) return 'L\'américain du Beffroi ! Ch\'est d\'la cuisine d\'chez nous, cha. J\'suis fier, biloute.';
  if (cb.includes('arcenciel')) return 'Y a tout l\'vaisseau là-d\'dans ! Ch\'est l\'arc-en-ciel d\'Aeroworld, biloute !';
  if (tombes >= 4) return 'T\'as mis plus d\'ingrédients par terre que d\'dans, biloute. L\'planche al se régale.';
  if (n >= 9) return 'Ch\'est pas un sandwich, ch\'est un beffroi ! I faut eune échelle pour l\'manger.';
  if (Math.abs(d.penche || 0) > .45) return 'I penche, i penche… Comme mi après la ducasse, hein.';
  if ((c.fricadelle || 0) >= 3) return 'Trois fricadelles ! T\'as compris la vie, biloute.';
  if (Object.keys(c).length === 1 && n >= 3) return 'Que d\'la même chose ? Ch\'est un sandwich ou eune punition, hein ?';
  if (cb.includes('grec')) return 'Un grec avec d\'la samouraï ! Ch\'est pas d\'chez nous, mais ch\'est d\'chez nous quand même.';
  if (cb.includes('potager') || cb.includes('bwaaah')) return 'Ch\'est un sandwich d\'lapin, cha. BWAAAH, comme i disent. J\'aime bien, hein.';
  if (cb.length) return 'Eune vraie recette ! Ch\'est pas du hasard, cha, biloute.';
  if (c.banane) return 'Eune banane… dans un sandwich… Hein ?! Bon. J\'goûte. … Ch\'est pas si pire.';
  if (n <= 2) return 'Ch\'est maigrichon, biloute. Même un lapin i mangerait plus.';
  if (!c.fricadelle && n >= 3) return score >= 85 ? 'Pas d\'fricadelle… mais ch\'est bon. J\'vais faire comme si j\'avais rien vu, hein.' : 'Pas d\'fricadelle ? Biloute… J\'vais faire comme si j\'avais rien vu.';
  if (d.pain === 'parfait' && n >= 4) return 'Bien r\'fermé, bien rempli. Ch\'est du travail d\'ch\'ti, cha.';
  if (score >= 90) return 'Ch\'est un sandwich d\'champion. J\'dis rien d\'plus, j\'ai la bouche pleine.';
  if (score >= 60) return 'Ch\'est mangeable. Ch\'est déjà cha, hein, biloute.';
  return 'Hmm. J\'vais l\'donner au lapin, biloute. I mange tout, li.';
}

// ---- L'ÉQUIPAGE AUX FOURNEAUX (solo, simulé) -------------------------------------------
const hasard = a => a[Math.floor(Math.random() * a.length)];
const entre = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
function fabriquer(ids, { pain = 'bien', tombes = [], penche = 0, ecart = 16, dore = false } = {}) {
  const ingr = ids.map(id => ({ id, x: Math.round((Math.random() - .5) * 2 * ecart + penche * 30) }));
  return { ingr, tombes, pain, painX: Math.round((Math.random() - .5) * (pain === 'parfait' ? 8 : pain === 'bien' ? 26 : 50)), penche: Math.round(penche * 100) / 100, dore };
}
const quelques = (n, parmi = INGREDIENTS) => Array.from({ length: n }, () => hasard(parmi));
const CUISTOTS = {
  leon: { nom: 'LÉON', couleur: '#9fe8ff', depuis: 0, faire() {
    const d = fabriquer(quelques(entre(4, 6), ['salade', 'tomate', 'fromage', 'poulet', 'cornichon', 'fricadelle', 'frites']), { pain: Math.random() < .45 ? 'parfait' : 'bien', tombes: Math.random() < .4 ? ['cornichon'] : [], ecart: 8 });
    return [d, hasard(['Léon a tout coupé au millimètre. Il a même nettoyé la planche.', 'Léon l\'a fait en silence, comme une mission. Il a vérifié les angles.'])];
  } },
  neegy: { nom: 'NEEGY', couleur: '#ffd83a', depuis: 2, faire() {
    return [fabriquer(quelques(entre(4, 5)), { dore: true }), 'Neegy l\'a touché. Il est en or. Il a cassé une dent dessus et il ne comprend pas pourquoi.'];
  } },
  luminae: { nom: 'LUMINAE', couleur: '#f2698c', depuis: 3, faire() {
    return [fabriquer(['salade', 'tomate', 'fromage', ...quelques(entre(0, 2), ['cornichon', 'tomate', 'poulet'])], { pain: 'parfait', ecart: 6 }), '« À Lumen, on le mangeait au lever du soleil. » Elle l\'a coupé en triangles.'];
  } },
  sora: { nom: 'SORA', couleur: '#d8262c', depuis: 3, faire() {
    return [fabriquer(quelques(entre(4, 6), ['sucre', 'banane', 'jeton', 'pizza', 'fromage']), { tombes: quelques(entre(1, 2), ['jeton', 'banane']), ecart: 20 }), 'Sora a mis tout ce qui brille. « C\'est un sandwich de héros ! »'];
  } },
  lapin: { nom: 'LE LAPIN', couleur: '#ffffff', depuis: 3, faire() {
    const rate = Math.random() < .5;
    return [fabriquer(quelques(entre(2, 3), ['carotte', 'carotte', 'banane', 'salade']), { pain: rate ? 'rate' : 'bancal', tombes: ['carotte', 'carotte'], ecart: 22 }),
      rate ? 'BWAAAH ! Le lapin a mangé le pain du dessus. Et la moitié des carottes.' : 'BWAH ! Le lapin a mangé la moitié des carottes avant la fin.'];
  } },
  marco: { nom: 'MARCO', couleur: '#35e0ff', depuis: 4, faire() {
    const dort = Math.random() < .55;
    return [fabriquer(quelques(entre(1, 3)), { pain: dort ? 'rate' : 'bancal', tombes: quelques(entre(0, 2)), ecart: 24 }),
      dort ? 'Marco s\'est endormi dessus. Le pain du dessus, c\'est sa joue.' : 'Marco a ronflé tout le long. Le sandwich s\'est un peu fait tout seul.'];
  } },
  alberto: { nom: 'ALBERTO', couleur: '#ffb347', depuis: 4, faire() {
    const vide = Math.random() < .5;
    return [fabriquer(vide ? [] : ['salade'], { pain: 'parfait', ecart: 0 }),
      vide ? 'Beau. Parfait. Vide. Alberto l\'a pris en photo devant le miroir.' : 'Une feuille de salade, centrée au millimètre. « C\'est l\'élégance. » Bulldozer a faim.'];
  } },
  edouard: { nom: 'EDOUARD', couleur: '#5df08a', depuis: 4, faire() {
    const n = entre(3, 5);
    return [fabriquer([...Array(n).fill('poulet'), ...(Math.random() < .5 ? ['frites'] : [])], { pain: Math.random() < .5 ? 'bien' : 'bancal', penche: (Math.random() - .5) * .5 }),
      `« Le poulet, c'est une philosophie. » Il y a ${n} étages de poulet.`];
  } },
  noe: { nom: 'NOÉ', couleur: '#ff7a3a', depuis: 6, faire() {
    return [fabriquer(['fricadelle', 'maroilles', 'frites', ...(Math.random() < .6 ? ['samourai'] : [])], { pain: Math.random() < .6 ? 'bien' : 'bancal', tombes: Math.random() < .5 ? ['frites'] : [] }),
      'Noé connaît la recette par cœur. « Ch\'est l\'mien, celui-là, biloute ! »'];
  } },
  flo: { nom: 'FLO', couleur: '#2a8aff', depuis: 6, faire() {
    return [fabriquer(quelques(entre(4, 5), ['salade', 'fromage', 'tomate', 'poulet', 'cornichon']), { pain: 'parfait', ecart: 8 }), 'Flo a glissé une lettre dedans. Elle dit « bon appétit ». C\'est la seule chose qui croustille.'];
  } },
  mata: { nom: 'MATA', couleur: '#5df08a', depuis: 6, faire() {
    return [fabriquer(quelques(3), { pain: 'bancal', tombes: quelques(entre(3, 4)), ecart: 20 }), 'Mata l\'a fait d\'une main, en regardant la météo de l\'autre. Il va pleuvoir des cornichons.'];
  } },
  massine: { nom: 'MASSINE', couleur: '#b76cff', depuis: 6, faire() {
    return [fabriquer(quelques(entre(9, 11)), { pain: Math.random() < .5 ? 'bancal' : 'rate', tombes: quelques(2), penche: .6 * (Math.random() < .5 ? -1 : 1) }), 'Massine a empilé au rythme de 150 BPM. Ça penche. Le son aussi.'];
  } },
  jingle: { nom: 'JINGLE BELLS', couleur: '#ffd83a', depuis: 7, faire() {
    return [fabriquer(['sucre', 'fromage', 'jeton', 'sucre'], { pain: 'parfait', ecart: 10 }), 'Jingle l\'a béni d\'un coup de cloche. Elle n\'a pas sonné. Le sandwich, si.'];
  } },
};
function choisirCuistots(partie) {
  const finis = (partie.progression && partie.progression.finis) || [];
  const ok = k => CUISTOTS[k].depuis === 0 || finis.includes(CUISTOTS[k].depuis);
  const dispo = Object.keys(CUISTOTS).filter(ok).sort(() => Math.random() - .5);
  for (const k of ['leon', 'neegy', 'lapin']) if (dispo.length < 3 && !dispo.includes(k)) dispo.push(k);
  return dispo.slice(0, 3);
}
function cloner(c) { if (!c || !c.getContext) return null; const n = toile(c.width, c.height); n.getContext('2d').drawImage(c, 0, 0); return n; }
function visage(ck, partie) {
  try {
    if (ck === 'heros') return cloner(faceDe(partie.heros.apparence));
    if (ck === 'neegy') return cloner(faceDe(APPARENCES.neegy));
    if (ck === 'luminae') return cloner(faceDe(APPARENCES.femme));
    return cloner(portraitHD(ck));
  } catch (e) { return null; }
}

// ---- L'APERÇU D'UN SANDWICH (depuis sa description) -------------------------------------
export function apercuSandwich(d) {
  const hm = new Float32Array(LARG).fill(PAIN_S + 99);
  for (let x = PAIN_X[0]; x < PAIN_X[1]; x++) hm[x] = PAIN_S;
  const poses = [];
  const pied = (x, w) => [Math.max(0, Math.round(x - w / 2)), Math.min(LARG, Math.round(x + w / 2))];
  for (const i of d.ingr) {
    const def = ING[i.id]; if (!def) continue;
    const x = BX + i.x, [a, b] = pied(x, def.w);
    let top = PAIN_S + 99; for (let c = a; c < b; c++) top = Math.min(top, hm[c]);
    if (top > PAIN_S) top = PAIN_S;
    poses.push([i.id, x, top]);
    for (let c = a; c < b; c++) hm[c] = Math.min(hm[c], top - def.T);
  }
  let pain = null;
  if (d.pain && d.pain !== 'rate') {
    const x = BX + (d.painX || 0), [a, b] = pied(x, 120);
    let top = PAIN_S; for (let c = a; c < b; c++) top = Math.min(top, hm[c]);
    pain = [x, top];
  }
  const sommet = Math.min(PAIN_S - 10, ...poses.map(p => p[2] - ING[p[0]].h - ING[p[0]].D), pain ? pain[1] - 18 : PAIN_S);
  const Hc = Math.max(HAUT, HAUT - sommet + 12), dy = Hc - HAUT;
  const c = toile(LARG, Hc), g = c.getContext('2d');
  g.translate(0, dy); fond(g, 0);
  if (dy) { g.save(); g.translate(0, -dy); R(g, 0, 0, LARG, dy, '#141a33'); g.restore(); }
  // ce qui est tombé, sur la planche
  (d.tombes || []).slice(0, 6).forEach((id, k) => { if (ING[id]) poser(g, id, k % 2 ? 214 - (k >> 1) * 8 : 44 + (k >> 1) * 8, PLANCHE + 2, k % 2 ? .25 : -.2); });
  if (d.pain === 'rate') poser(g, 'painHaut', 196, SOL + 1, .22);
  const couche = toile(LARG, Hc), g2 = couche.getContext('2d');
  g2.translate(0, dy);
  poser(g2, 'painBas', BX, PLANCHE);
  const pen = d.penche || 0;
  for (const [id, x, y] of poses) poser(g2, id, x + pen * (PAIN_S - y) * .06, y);
  if (pain) poser(g2, 'painHaut', pain[0] + pen * (PAIN_S - pain[1]) * .06, pain[1]);
  if (d.dore) { g2.setTransform(1, 0, 0, 1, 0, 0); g2.globalCompositeOperation = 'source-atop'; g2.fillStyle = 'rgba(255,205,40,.62)'; g2.fillRect(0, 0, LARG, Hc); }
  g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(couche, 0, 0);
  // recadré autour du sandwich (la planche, un peu de mur au-dessus)
  const haut = Math.max(0, sommet + dy - 14), bas = SOL + dy + 2, X0 = 30, X1 = 226;
  const r = toile(X1 - X0, bas - haut);
  r.getContext('2d').drawImage(c, X0, haut, r.width, r.height, 0, 0, r.width, r.height);
  r.className = 'swApercu';
  return r;
}

// Ce qui arrive du réseau : on ne garde que des données propres
function nettoyer(s, auteur) {
  const num = (v, a, b) => Math.max(a, Math.min(b, Math.round(+v || 0)));
  const d = {
    ingr: (Array.isArray(s.ingr) ? s.ingr : []).slice(0, 40).filter(i => i && ING[i.id]).map(i => ({ id: i.id, x: num(i.x, -90, 90) })),
    tombes: (Array.isArray(s.tombes) ? s.tombes : []).slice(0, 40).filter(id => ING[id]),
    pain: PAIN_PTS[s.pain] !== undefined ? s.pain : 'rate', painX: num(s.painX, -120, 120),
    penche: Math.max(-1, Math.min(1, +s.penche || 0)), dore: false,
  };
  d.nom = nommer(d); d.auteur = String(auteur || s.auteur || '???').slice(0, 24); d.score = noter(d);
  return d;
}

// ---- LE JEU : garnir, refermer --------------------------------------------------------------
function jouer(e, { duree = 30, sous = '' }, fin) {
  e.innerHTML = `<div class="swTete"><div class="hTitre">LA CUISINE<small>${echapper(sous)}</small></div>
      <div class="swCompte"><span class="swSur">0</span> SUR LE PAIN · <span class="swTombe">0</span> TOMBÉ</div><div class="swChrono">${duree}</div></div>
    <div class="swJeu">
      <div class="swScene"><canvas width="${LARG}" height="${HAUT}"></canvas><div class="swMsgs"></div><div class="swBandeau"></div></div>
      <div class="swCote">
        <div class="swPalette"></div>
        <div class="hAide swAideJeu"><kbd>CLIC</kbd> ou <kbd>ESPACE</kbd> lâcher · <kbd>MOLETTE</kbd> changer d'ingrédient · lâche quand la pince est immobile !</div>
        <button class="hBtn jaune swRefermer">REFERMER LE SANDWICH</button>
      </div>
    </div>`;
  const $ = s => e.querySelector(s);
  const cv = $('canvas'), g = cv.getContext('2d'), msgs = $('.swMsgs'), bandeau = $('.swBandeau'), chrono = $('.swChrono');
  const palette = $('.swPalette'), btnFermer = $('.swRefermer'), nSur = $('.swSur'), nTombe = $('.swTombe');
  g.imageSmoothingEnabled = false;

  // le terrain : la hauteur sous chaque colonne (y à l'écran, petit = haut)
  const SOLS = new Float32Array(LARG), BASE = new Float32Array(LARG), BASE_S = new Uint8Array(LARG), BASE_G = new Float32Array(LARG);
  for (let x = 0; x < LARG; x++) {
    SOLS[x] = x >= PLANCHE_X[0] && x < PLANCHE_X[1] ? PLANCHE : SOL;
    const pain = x >= PAIN_X[0] && x < PAIN_X[1];
    BASE[x] = pain ? PAIN_S : SOLS[x]; BASE_S[x] = pain ? 1 : 0; BASE_G[x] = pain ? .35 : .5;
  }
  const hm = new Float32Array(LARG), hmS = new Uint8Array(LARG), hmG = new Float32Array(LARG);
  const items = [];
  let sel = 'fricadelle', recharge = 0, phase = 'garnir', reste = duree, restePain = 6, painHaut = null, finT = 0, fini = false;
  let hx = BX, htx = BX, hv = 0, cy = 0, t = 0, penche = 0, instab = 0, poussee = 0, ordre = 0, dernierTic = 99, painT = 0;
  const parts = [];
  e.__sandwich = { items, hm };   // pour les essais depuis la console

  const pied =(x, w) => [Math.max(0, Math.round(x - w / 2)), Math.min(LARG, Math.round(x + w / 2))];
  const defDe = it => it.id === 'painHaut' ? PAIN_HAUT : ING[it.id];
  function recalc() {
    hm.set(BASE); hmS.set(BASE_S); hmG.set(BASE_G);
    const ps = items.filter(i => i.etat === 'pose' && i.sur).sort((a, b) => b.y - a.y);
    let m = 0, mx = 0;
    for (const it of ps) {
      const d = defDe(it), [a, b] = pied(it.x, d.w), top = it.y - d.T;
      for (let c = a; c < b; c++) if (top < hm[c]) { hm[c] = top; hmS[c] = 1; hmG[c] = d.glisse; }
      m += d.masse; mx += d.masse * (it.x - BX);
    }
    penche = m ? mx / m / 60 : 0;
    let sommet = PAIN_S; for (let c = PAIN_X[0]; c < PAIN_X[1]; c++) sommet = Math.min(sommet, hm[c]);
    instab = Math.abs(penche) * (.6 + (PAIN_S - sommet) / 45);
  }
  const surface = (x, w, tab = hm) => { const [a, b] = pied(x, w); let top = 999; for (let c = a; c < b; c++) top = Math.min(top, tab[c]); return top; };
  // Sur quoi l'ingrédient s'appuie : les colonnes qui le touchent, et la pente de ce
  // contact. Centre au-dessus des appuis : il tient à plat. Sinon il pivote sur le bord ;
  // s'il touche quelque chose de l'autre côté sans trop pencher, il tient de travers
  // (et glisse dans la pente), sinon il bascule.
  function appuis(x, w, top) {
    const [a, b] = pied(x, w);
    let sL = 999, sR = -1, sur = false, gl = 0, n = 0;
    for (let c = a; c < b; c++) if (hm[c] <= top + 1.5) { sL = Math.min(sL, c); sR = Math.max(sR, c); if (hmS[c]) sur = true; gl += hmG[c]; n++; }
    let stable = x >= sL - 1.5 && x <= sR + 2.5, pente = 0;
    if (!stable && sR >= 0) {
      const gauche = x < sL, pivot = gauche ? sL : sR + 1;
      let mini = 9;
      for (let c = gauche ? a : sR + 1; c < (gauche ? sL : b); c++) mini = Math.min(mini, (hm[c] - top) / Math.max(1, Math.abs(pivot - c)));
      if (mini < .45) { stable = true; pente = gauche ? -mini : mini; }
    }
    return { sL, sR, sur, glisse: n ? gl / n : .5, stable, pente };
  }
  function message(txt, x, y, cls = '') {
    const m = el('div', 'swMsg ' + cls, echapper(txt));
    m.style.left = (x / LARG * 100) + '%'; m.style.top = ((y + cy) / HAUT * 100) + '%';
    msgs.appendChild(m); setTimeout(() => m.remove(), 1300);
  }
  function miettes(x, y, c, n = 5) { for (let i = 0; i < n; i++) parts.push({ x: x + (Math.random() - .5) * 20, y: y - 2, vx: (Math.random() - .5) * 60, vy: -30 - Math.random() * 50, c, v: .5 }); }
  const COUL = { fricadelle: '#9a552a', maroilles: '#f6e2a0', frites: '#ffd85a', samourai: '#e44e24', carotte: '#f2801e', poulet: '#dc9030', pizza: '#ffd24e',
    cornichon: '#6aa83a', salade: '#5cc83a', tomate: '#e8382a', fromage: '#ffd84a', banane: '#ffd83a', sucre: '#e0302a', jeton: '#ffd83a', painHaut: '#d08a3e' };
  function basculer(it, s) {
    const dir = it.x < (s.sL + s.sR) / 2 ? -1 : 1;
    it.etat = 'chute'; it.perdu = true; it.vx = dir * 60; it.vy = -40; it.va = dir * 6;
    if (it.id !== 'painHaut') message(hasard(['OUPS !', 'ÇA GLISSE !', 'NOOON !', 'ADIEU !']), it.x, it.y - 12, 'rouge');
    sfx('deny'); recalc();
  }
  function auSol(it) {
    it.etat = 'sol'; it.perdu = true; it.vx = 0; it.vy = 0; it.va = 0;
    it.ang = Math.max(-.3, Math.min(.3, it.ang % (Math.PI * 2)));
    miettes(it.x, it.y, COUL[it.id], 4); sfx('lose');
  }
  function majItem(it, dt) {
    const d = defDe(it), w = d.w;
    if (it.ecrase > 0) it.ecrase = Math.max(0, it.ecrase - dt);
    if (it.etat === 'chute') {
      it.vy += G * dt; it.x += it.vx * dt; it.y += it.vy * dt; it.ang += it.va * dt;
      if (it.perdu) { const top = surface(it.x, w, SOLS); if (it.y >= top) { it.y = top; auSol(it); } return; }
      const top = surface(it.x, w);
      if (it.y < top) return;
      const vy = it.vy; it.y = top;
      const s = appuis(it.x, w, top);
      if (!s.sur) { auSol(it); if (it.id !== 'painHaut') message('À CÔTÉ !', it.x, it.y - 14, 'rouge'); return; }
      if (d.rebond && vy > 150) { it.vy = -vy * d.rebond; it.vx *= .7; sfx('bigbounce'); return; }
      it.vy = 0; it.ang = 0; it.va = 0; it.ecrase = .16;
      miettes(it.x, top - 2, COUL[it.id], 3); sfx('catch');
      if (d.sauce) { it.etat = 'pose'; recalc(); return; }
      if (!s.stable) { basculer(it, s); return; }
      it.etat = 'glisse'; it.vx *= .45; it.repos = 0;
      return;
    }
    if (it.etat === 'glisse') {
      if (surface(it.x, w) > it.y + .5) { it.etat = 'chute'; return; }
      const s = appuis(it.x, w, it.y);
      if (!s.stable) { basculer(it, s); return; }
      const pente = s.pente, gl = (d.glisse + s.glisse) / 2;
      const a = G * pente * gl * 1.2 + (instab > .3 ? penche * 70 * gl : 0);
      it.ang = Math.max(-.35, Math.min(.35, Math.atan(pente)));
      if (it.pousse > 0) it.pousse -= dt;
      it.vx += a * dt; it.vx -= it.vx * Math.min(1, (it.pousse > 0 ? 1.2 : d.roule ? 1.3 : 2 + 9 * (1 - gl)) * dt);
      const nx = it.x + it.vx * dt, nt = surface(nx, w);
      if (nt < it.y - 2.5) it.vx = 0;
      else { it.x = nx; if (nt <= it.y + .5) it.y = nt; }
      if (!(it.pousse > 0) && Math.abs(it.vx) < 4 && Math.abs(a) < 30) { if ((it.repos += dt) > .14) { it.etat = 'pose'; it.vx = 0; it.ang = 0; recalc(); } }
      else it.repos = 0;
    }
  }
  // la pile qui penche trop : l'ingrédient du haut part
  function verifierPenche(dt) {
    poussee -= dt;
    if (instab < .5 || poussee > 0) return;
    const ps = items.filter(i => i.etat === 'pose' && i.sur && !defDe(i).sauce);
    if (!ps.length) return;
    const haut = ps.reduce((a, b) => (b.y - defDe(b).T < a.y - defDe(a).T ? b : a));
    haut.etat = 'glisse'; haut.vx = Math.sign(penche) * (50 + 120 * (instab - .5)); haut.pousse = .6; haut.repos = 0; recalc();
    message('ÇA PENCHE !', haut.x, haut.y - 18, 'or'); sfx('swish');
    poussee = Math.max(.35, .8 - instab * .3);
  }
  function lacher() {
    if (fini || recharge > 0) return;
    if (phase === 'garnir' && !sel) return;
    if (phase === 'garnir' && reste <= 0) return;
    const id = phase === 'pain' ? 'painHaut' : sel, d = defDe({ id });
    if (phase === 'pain' && painHaut) return;
    const it = { id, x: hx, y: (30 - cy) + 3 + d.D + d.h, vx: Math.max(-110, Math.min(110, hv * .55)), vy: 0, ang: 0, va: 0, etat: 'chute', sur: true, perdu: false, ecrase: 0, ordre: ordre++ };
    items.push(it);
    if (phase === 'pain') { painHaut = it; painT = 0; }
    recharge = phase === 'pain' ? 99 : .35;
    sfx('throw');
  }
  function passerAuPain() {
    if (phase !== 'garnir') return;
    phase = 'pain'; recharge = .45; restePain = 6;
    btnFermer.disabled = true; palette.classList.add('off');
    bandeau.textContent = 'REFERME AVEC LE PAIN !'; bandeau.classList.add('on');
    sfx('select');
  }
  function evaluerPain() {
    const p = painHaut;
    let pain;
    if (p.perdu || !p.sur) pain = 'rate';
    else { const q = 1 - Math.abs(p.x - BX) / 45; pain = q >= .85 ? 'parfait' : q >= .55 ? 'bien' : 'bancal'; }
    fini = true; finT = 1.7;
    const txt = { parfait: 'PARFAIT !', bien: 'BIEN FERMÉ !', bancal: 'BANCAL…', rate: 'RATÉ !' }[pain];
    message(txt, BX, Math.min(p.y, 100) - 26, 'gros ' + (pain === 'rate' ? 'rouge' : pain === 'parfait' ? 'or' : ''));
    sfx(pain === 'parfait' ? 'perfect' : pain === 'rate' ? 'bjPerte' : 'catch');
    bandeau.classList.remove('on');
    return pain;
  }
  let painRes = null;
  function terminer() {
    const sur = items.filter(i => i !== painHaut && i.sur && !i.perdu && (i.etat === 'pose' || i.etat === 'glisse')).sort((a, b) => b.y - a.y || a.ordre - b.ordre);
    const tombes = items.filter(i => i !== painHaut && i.perdu).map(i => i.id);
    const desc = { ingr: sur.map(i => ({ id: i.id, x: Math.round(i.x - BX) })), tombes, pain: painRes, painX: Math.round(painHaut.x - BX), penche: Math.round(penche * 100) / 100 };
    arreter();
    fin(desc);
  }

  // ---- la palette ----
  for (const id of INGREDIENTS) {
    const b = el('button', 'swIngr' + (id === sel ? ' on' : ''));
    b.dataset.id = id; b.title = `${ING[id].nom} · ${ING[id].monde}`;
    b.appendChild(icone(id)); b.appendChild(el('span', '', echapper(ING[id].nom)));
    b.onclick = () => choisir(id);
    palette.appendChild(b);
  }
  function choisir(id) {
    if (phase !== 'garnir' || fini) return;
    sel = id; sfx('move');
    for (const b of palette.children) b.classList.toggle('on', b.dataset.id === id);
  }
  btnFermer.onclick = () => passerAuPain();
  const pos = ev => { const r = cv.getBoundingClientRect(); return (ev.clientX - r.left) / r.width * LARG; };
  cv.onmousemove = ev => { htx = Math.max(20, Math.min(LARG - 20, pos(ev))); };
  cv.onmousedown = ev => { ev.preventDefault(); htx = Math.max(20, Math.min(LARG - 20, pos(ev))); lacher(); };
  cv.onwheel = ev => {
    ev.preventDefault();
    const i = INGREDIENTS.indexOf(sel), n = INGREDIENTS.length;
    choisir(INGREDIENTS[(i + (ev.deltaY > 0 ? 1 : -1) + n) % n]);
  };
  const touche = ev => {
    if (ev.code === 'Space') { ev.preventDefault(); ev.stopPropagation(); lacher(); }
    else if (ev.code === 'Enter' || ev.code === 'NumpadEnter') { ev.preventDefault(); ev.stopPropagation(); passerAuPain(); }
  };
  window.addEventListener('keydown', touche, true);

  // ---- la boucle ----
  let vivant = true, avant = performance.now(), acc = 0;
  function arreter() { vivant = false; window.removeEventListener('keydown', touche, true); }
  recalc();
  function pas(dt) {
    t += dt;
    if (!fini) {
      if (phase === 'garnir') {
        reste -= dt;
        const s = Math.ceil(reste);
        if (s <= 5 && s !== dernierTic && s > 0) { dernierTic = s; sfx('rlTic'); }
        if (reste <= 0) { reste = 0; passerAuPain(); }
      } else if (!painHaut) {
        restePain -= dt;
        if (restePain <= 0) lacher();
      }
    }
    recharge = Math.max(0, recharge - dt);
    // la pince suit la souris, avec un petit balancement
    const vise = htx + Math.sin(t * 2.3) * 3 + Math.sin(t * 5.1) * 1.2;
    const nhx = hx + (vise - hx) * Math.min(1, dt * 10);
    hv = (nhx - hx) / dt; hx = nhx;
    for (const it of items) majItem(it, dt);
    verifierPenche(dt);
    if (painHaut && !painRes) {
      painT += dt;
      if (painHaut.etat === 'sol' || painHaut.etat === 'pose' || (painHaut.etat === 'glisse' && painT > 3.5)) painRes = evaluerPain();
    }
    if (fini && (finT -= dt) <= 0) { terminer(); return; }
    for (const p of parts) { p.vy += 300 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.v -= dt; }
    for (let i = parts.length - 1; i >= 0; i--) if (parts[i].v <= 0) parts.splice(i, 1);
    // le maroilles pue (un peu)
    if (Math.random() < dt * 1.6) { const m = items.filter(i => i.id === 'maroilles' && i.etat === 'pose' && i.sur); if (m.length) { const i = hasard(m); parts.push({ x: i.x + (Math.random() - .5) * 20, y: i.y - 16, vx: 0, vy: -22, c: 'rgba(140,220,90,.8)', v: 1.1, pue: true }); } }
    // la caméra suit le haut de la pile
    let sommet = PAIN_S; for (let c = PAIN_X[0]; c < PAIN_X[1]; c++) sommet = Math.min(sommet, hm[c]);
    cy += (Math.max(0, 70 - sommet) - cy) * Math.min(1, dt * 3);
  }
  function dessiner() {
    g.setTransform(1, 0, 0, 1, 0, 0);
    fond(g, Math.round(cy));
    g.translate(0, Math.round(cy));
    for (const it of items) if (it.etat === 'sol') poser(g, it.id, it.x, it.y, it.ang);
    poser(g, 'painBas', BX, PLANCHE);
    // l'ombre de visée
    if (!fini && recharge <= 0 && (phase === 'pain' ? !painHaut : sel)) {
      const d = defDe({ id: phase === 'pain' ? 'painHaut' : sel }), top = surface(hx, d.w);
      g.fillStyle = 'rgba(0,0,0,.32)'; g.fillRect(Math.round(hx - d.w / 2), Math.round(top - 3), d.w, 2);
      g.fillStyle = 'rgba(53,224,255,.35)'; for (let y = 34 - cy; y < top - 6; y += 6) g.fillRect(Math.round(hx), Math.round(y), 1, 3);
    }
    const sway = instab > .3 ? Math.sin(t * 9) * Math.min(3, (instab - .3) * 6) : 0;
    const dxDe = it => it.sur && !it.perdu ? (penche * .06 + sway / 60) * (PAIN_S - it.y) : 0;
    const vol = items.filter(i => i.etat !== 'sol').sort((a, b) => (a.etat === 'chute') - (b.etat === 'chute') || b.y - a.y);
    for (const it of vol) poser(g, it.id, it.x + (it.etat === 'pose' ? dxDe(it) : 0), it.y, it.ang, it.ecrase || 0);
    for (const p of parts) { g.fillStyle = p.c; g.fillRect(Math.round(p.x), Math.round(p.y), p.pue ? 1 : 2, p.pue ? 3 : 2); }
    // la pince et ce qu'elle tient
    const hy = 30 - cy;
    const tient = !fini && recharge <= 0 && (phase === 'pain' ? !painHaut : sel && reste > 0);
    if (tient) { const id = phase === 'pain' ? 'painHaut' : sel, d = defDe({ id }); poser(g, id, hx, hy + 3 + d.D + d.h, Math.sin(t * 3) * .03); }
    pince(g, Math.round(hx), Math.round(hy + 2), !tient);
  }
  function boucle(maintenant) {
    if (!vivant || !e.isConnected) { arreter(); return; }
    acc += Math.min(.1, (maintenant - avant) / 1000); avant = maintenant;
    while (acc >= 1 / 120 && vivant) { pas(1 / 120); acc -= 1 / 120; }
    if (!vivant) return;
    dessiner();
    const sur = items.filter(i => i !== painHaut && i.sur && !i.perdu).length, tb = items.filter(i => i !== painHaut && i.perdu).length;
    nSur.textContent = sur; nTombe.textContent = tb;
    const aff = phase === 'garnir' ? Math.ceil(reste) : painHaut ? 0 : Math.ceil(restePain);
    if (chrono.textContent !== String(aff)) chrono.textContent = aff;
    chrono.classList.toggle('urgent', phase === 'pain' ? !painHaut : reste <= 5);
    requestAnimationFrame(boucle);
  }
  requestAnimationFrame(boucle);
  return arreter;
}

// ---- LES CARTES DE RÉSULTAT --------------------------------------------------------------
function carteSandwich(d, { auteur, face, couleur, commentaire, moi }) {
  const c = el('div', 'swCarte' + (moi ? ' moi' : ''));
  if (couleur) c.style.setProperty('--sc', couleur);
  const ap = el('div', 'swCadre'); ap.appendChild(apercuSandwich(d)); c.appendChild(ap);
  c.appendChild(el('div', 'swNomS', echapper(d.nom)));
  const qui = el('div', 'swQui');
  const f = el('span', 'swFace'); if (face) f.appendChild(face); qui.appendChild(f);
  qui.appendChild(el('b', '', echapper(auteur)));
  c.appendChild(qui);
  c.appendChild(el('div', 'swDetail', `${d.ingr.length} ingrédient${d.ingr.length > 1 ? 's' : ''} · ${(d.tombes || []).length} tombé${(d.tombes || []).length > 1 ? 's' : ''} · pain ${PAIN_NOM[d.pain] || '?'}`));
  if (commentaire) c.appendChild(el('div', 'swComm', echapper(commentaire)));
  c.appendChild(el('div', 'swScore cache', d.score + ' PTS'));
  return c;
}
const MEDAILLES = [['or', 'OR', '#ffd83a'], ['argent', 'ARGENT', '#d8e4f4'], ['bronze', 'BRONZE', '#e0905a']];
function tamponner(carte, rang) {
  const [k, nom] = MEDAILLES[rang] || ['carton', 'CARTON'];
  const m = el('div', 'swMedaille ' + k, `<i></i><b>${nom}</b>`);
  carte.appendChild(m); carte.classList.add('rang' + rang);
  const sc = carte.querySelector('.swScore'); if (sc) sc.classList.remove('cache');
  sfx(rang === 0 ? 'goal' : rang < 3 ? 'catch' : 'bjPerte');
}
function bulleGardien(zone, texte) {
  zone.innerHTML = '';
  const f = el('div', 'face'); const v = visage('fricadelle'); if (v) f.appendChild(v);
  const b = el('div', 'bulle', `<div class="qui">GARDIEN ÉTERNEL DE LA FRICADELLE</div><div class="texte">${echapper(texte)}</div>`);
  zone.append(f, b);
  zone.classList.remove('parle'); void zone.offsetWidth; zone.classList.add('parle');
}
const attendre = ms => new Promise(r => setTimeout(r, ms));
function appliquerRepas(partie, d) {
  const r = recompense(d, d.score);
  partie.repas = r;
  sauver(partie);
  return r;
}
function carteRepas(r) {
  return `<div class="swRepas"><div class="t">🏆 TON SANDWICH L'EMPORTE</div><div class="titre">« ${echapper(r.titre)} »</div>
    <div class="b">${echapper(texteBonus(r.bonus))} <small>· pour le prochain chapitre</small></div></div>`;
}

// ---- L'ENTRÉE : LA CUISINE ----------------------------------------------------------------
export function ouvrirCuisine(partie, fermer) {
  const e = ecran('', 'swEcran');
  let arret = null;
  const etape = html => { if (arret) arret(); arret = null; e.innerHTML = html; };
  const nomHeros = (partie.heros && partie.heros.nom) || 'TOI';
  const quitter = () => {
    if (arret) arret(); arret = null;
    if (SANDWICH_NET.actif && SESSION && SESSION.coop && !SESSION.coop.resultat && SANDWICH_NET.envoyer) SANDWICH_NET.envoyer({ t: 'sw:quitte' });
    SESSION = null;
    sfx('select'); fermerEcrans(); fermer();
  };
  SESSION = { coop: null, surDebut: null, maj: null };
  const repasActuel = () => partie.repas ? `<div class="swRepasActuel">🍽 Repas en cours : <b>« ${echapper(partie.repas.titre)} »</b> · ${echapper(texteBonus(partie.repas.bonus || {}))} — pour le prochain chapitre. Un nouveau sandwich gagnant le remplace.</div>` : '';
  const regles = `<ul class="swRegles"><li>Choisis un ingrédient à droite : la pince le prend.</li><li>Vise, puis <b>clic</b> (ou <b>Espace</b>) pour le lâcher. Pile mal posée = ça glisse, ça tombe.</li>
    <li>Tu as <b>30 secondes</b>. Puis referme avec le pain du dessus : mal posé, c'est raté.</li><li>Points : ingrédients restés dessus, variété, équilibre, pain bien fermé… et des <b>recettes secrètes</b>.</li></ul>`;

  // ---------- SOLO ----------
  function accueilSolo() {
    const cuistots = choisirCuistots(partie);
    etape(`<div class="hTitre">LA CUISINE DU VAISSEAU<small>REPAS D'ÉQUIPAGE · LE GARDIEN JUGE</small></div>
      <div class="swAccueil">
        <div class="swJuge parle"></div>
        <div class="hCarte sombre swInfos">${regles}
          <div class="swContre"><b>CONTRE L'ÉQUIPAGE</b><div class="swRivaux"></div></div>
          ${repasActuel()}</div>
      </div>
      <div class="hPied"><button class="hBtn retour">RETOUR</button><button class="hBtn jaune go">CUISINER !</button></div>`);
    bulleGardien(e.querySelector('.swJuge'), hasard([
      'Ah, t\'v\'là, biloute ! Ch\'est l\'heure du repas d\'équipage. Tu fais ton sandwich, i font l\'leur, et mi, j\'goûte tout. Et j\'suis sévère, hein.',
      'Un bon sandwich, biloute, ch\'est comme un beffroi : faut qu\'i tienne debout. Et qu\'i y ait d\'la fricadelle d\'dans, si possible.',
      'Trente secondes, biloute. Pas eune de plus. Ch\'est la règle d\'la cuisine du Nord, même dans l\'espace.',
    ]));
    const riv = e.querySelector('.swRivaux');
    for (const k of cuistots) {
      const r = el('div', 'swRival'); r.style.setProperty('--sc', CUISTOTS[k].couleur);
      const f = el('span', 'swFace'); const v = visage(k, partie); if (v) f.appendChild(v);
      r.append(f, el('b', '', echapper(CUISTOTS[k].nom)));
      riv.appendChild(r);
    }
    e.querySelector('.retour').onclick = quitter;
    e.querySelector('.go').onclick = () => { sfx('select'); partieSolo(cuistots); };
  }
  function partieSolo(cuistots) {
    etape('');
    arret = jouer(e, { duree: 30, sous: 'GARNIS · LÂCHE · REFERME' }, d => {
      arret = null;
      d.auteur = nomHeros; d.nom = nommer(d); d.score = noter(d);
      resultatsSolo(d, cuistots);
    });
  }
  async function resultatsSolo(mien, cuistots) {
    const autres = cuistots.map(k => { const [d, comm] = CUISTOTS[k].faire(); d.nom = nommer(d); d.score = noter(d); d.auteur = CUISTOTS[k].nom; return { k, d, comm }; });
    etape(`<div class="hTitre">LE VERDICT<small>DU GARDIEN ÉTERNEL DE LA FRICADELLE</small></div>
      <div class="swCartes"></div><div class="swJuge"></div>
      <div class="hPied"><span class="swGain"></span><span style="flex:1"></span><button class="hBtn passer">PASSER ▶▶</button><button class="hBtn retour cache">RETOUR</button><button class="hBtn jaune encore cache">REJOUER</button></div>`);
    const zone = e.querySelector('.swCartes'), juge = e.querySelector('.swJuge'), gain = e.querySelector('.swGain');
    const tous = [{ k: 'heros', d: mien, comm: null, moi: true }, ...autres];
    for (const s of tous) s.carte = carteSandwich(s.d, { auteur: s.moi ? nomHeros : CUISTOTS[s.k].nom, face: visage(s.k, partie), couleur: s.moi ? '#35e0ff' : CUISTOTS[s.k].couleur, commentaire: s.comm, moi: s.moi });
    tous.forEach((s, i) => { s.carte.style.animationDelay = (i * .12) + 's'; zone.appendChild(s.carte); });
    let vite = false;
    const pause = async ms => { if (!vite) await Promise.race([attendre(ms), new Promise(r => (pause.r = r))]); };
    e.querySelector('.passer').onclick = () => { vite = true; if (pause.r) pause.r(); };
    e.querySelector('.retour').onclick = quitter;
    e.querySelector('.encore').onclick = () => { sfx('select'); accueilSolo(); };
    // le Gardien goûte, un par un (le joueur en dernier)
    for (const s of [...tous.slice(1), tous[0]]) {
      if (!e.isConnected) return;
      for (const t of tous) t.carte.classList.toggle('goute', t === s);
      bulleGardien(juge, avisDuGardien(s.d, s.d.score)); sfx('move');
      await pause(2600);
    }
    if (!e.isConnected) return;
    for (const t of tous) t.carte.classList.remove('goute');
    const classes = [...tous].sort((a, b) => b.d.score - a.d.score || (a.moi ? -1 : b.moi ? 1 : 0));
    for (let r = classes.length - 1; r >= 0; r--) { tamponner(classes[r].carte, r); await pause(700); if (!e.isConnected) return; }
    const gagnant = classes[0];
    if (gagnant.moi) {
      const rep = appliquerRepas(partie, mien);
      bulleGardien(juge, hasard(['Ch\'est TI l\'meilleur, biloute ! J\'te donne un titre. Et l\'bonus, tu l\'manges avant l\'prochain combat, hein.', 'Médaille d\'or, biloute ! Ch\'est pas tous les jours qu\'j\'dis cha. Profite, hein.']));
      gain.innerHTML = carteRepas(rep); sfx('coGain');
      toast(`Titre « ${rep.titre} » · ${texteBonus(rep.bonus)} au prochain chapitre`, '#ffd83a');
    } else {
      bulleGardien(juge, `L'or, ch'est pour ${gagnant.d.auteur}, biloute. ${hasard(['Toi, tu r\'viens quand tu veux, hein. La cuisine al ferme jamais.', 'Pas d\'bonus pour ti c\'te fois. R\'fais-en un, biloute !'])}`);
      gain.innerHTML = '<span class="hAide">Pas de titre cette fois : seul le sandwich en or donne un bonus.</span>';
    }
    e.querySelector('.passer').classList.add('cache');
    e.querySelector('.retour').classList.remove('cache'); e.querySelector('.encore').classList.remove('cache');
  }

  // ---------- COOP ----------
  function etatCoop(m) {
    const S = {
      joueurs: (m.joueurs || []).map(j => ({ qui: j.qui, nom: String(j.nom || '???').slice(0, 24) })),
      finis: new Map(), votes: new Map(), resultat: null, etape: 'jeu', depuis: 0,
      nomDe: q => { const j = S.joueurs.find(j => j.qui === q); return j ? j.nom : '???'; },
      retirer(l) { S.joueurs = S.joueurs.filter(j => !l.includes(j.qui) || j.qui === SANDWICH_NET.moi); for (const q of l) if (q !== SANDWICH_NET.moi) { S.finis.delete(q); S.votes.delete(q); } },
    };
    if (!S.joueurs.some(j => j.qui === SANDWICH_NET.moi)) S.joueurs.push({ qui: SANDWICH_NET.moi, nom: nomHeros });
    return S;
  }
  const envoyer = m => { if (SANDWICH_NET.actif && SANDWICH_NET.envoyer) SANDWICH_NET.envoyer(m); };
  function accueilCoop() {
    const hote = SANDWICH_NET.hote;
    const joueurs = hote && SANDWICH_NET.joueurs ? SANDWICH_NET.joueurs() : [];
    etape(`<div class="hTitre">LA CUISINE DU VAISSEAU<small>REPAS D'ÉQUIPAGE · EN ÉQUIPE</small></div>
      <div class="swAccueil"><div class="swJuge parle"></div>
        <div class="hCarte sombre swInfos">${regles}<div class="swContre"><b>${hote ? 'LA TABLÉE' : 'EN ATTENTE DE L\'HÔTE'}</b>
          <div class="hAide">${hote ? 'Tout le monde cuisine en même temps, puis chacun vote pour les sandwichs des AUTRES : or, argent, bronze.' : 'L\'hôte lance le repas pour toute l\'équipe. Reste ici : ça démarre tout seul.'}</div>
          <div class="swRivaux">${joueurs.map(j => `<div class="swRival"><b>${echapper(j.nom)}</b></div>`).join('')}</div></div>${repasActuel()}</div></div>
      <div class="hPied"><button class="hBtn retour">RETOUR</button>${hote ? `<button class="hBtn jaune go">LANCER LE REPAS (${joueurs.length || 1})</button>` : ''}</div>`);
    bulleGardien(e.querySelector('.swJuge'), 'Toute la tablée aux fourneaux, biloute ! Et on vote pas pour sin propre sandwich, hein. J\'surveille.');
    e.querySelector('.retour').onclick = quitter;
    if (hote) e.querySelector('.go').onclick = () => {
      const l = (SANDWICH_NET.joueurs ? SANDWICH_NET.joueurs() : []).map(j => ({ qui: j.qui, nom: j.nom }));
      const m = { t: 'sw:debut', duree: 30, joueurs: l };
      envoyer(m); sfx('select'); demarrerCoop(m);
    };
  }
  function demarrerCoop(m) {
    const S = etatCoop(m);
    SESSION.coop = S; SESSION.maj = () => majCoop();
    etape('');
    arret = jouer(e, { duree: Math.max(10, Math.min(60, +m.duree || 30)), sous: 'TOUTE L\'ÉQUIPE CUISINE EN MÊME TEMPS' }, d => {
      arret = null;
      d.auteur = nomHeros; d.nom = nommer(d); d.score = noter(d);
      S.finis.set(SANDWICH_NET.moi, d);
      envoyer({ t: 'sw:fini', sandwich: { ingr: d.ingr, tombes: d.tombes, pain: d.pain, painX: d.painX, penche: d.penche, nom: d.nom, auteur: d.auteur } });
      S.etape = 'attente'; S.depuis = performance.now();
      majCoop();
    });
  }
  const presents = S => S.joueurs.map(j => j.qui);
  function majCoop() {
    const S = SESSION && SESSION.coop;
    if (!S || !e.isConnected) return;
    if (S.resultat && S.etape !== 'resultat') { resultatsCoop(); return; }
    if (S.etape === 'attente') {
      if (presents(S).every(q => S.finis.has(q))) { S.etape = 'vote'; S.depuis = performance.now(); ecranVote(); return; }
      ecranAttente('Les autres finissent leur sandwich…', q => S.finis.has(q));
    } else if (S.etape === 'attenteVotes') {
      if (SANDWICH_NET.hote && presents(S).every(q => S.votes.has(q) || q === SANDWICH_NET.moi && S.votes.has(q))) { proclamer(); return; }
      ecranAttente('Les autres votent…', q => S.votes.has(q));
    } else if (S.etape === 'vote') {
      // un joueur parti : on refait l'écran de vote s'il comptait
      if (S.voteVu && S.voteVu !== presents(S).join()) ecranVote();
    }
  }
  function ecranAttente(titre, fait) {
    const S = SESSION.coop, moi = S.finis.get(SANDWICH_NET.moi);
    if (!e.querySelector('.swAttente')) {
      etape(`<div class="hTitre">EN CUISINE<small>${echapper(titre.toUpperCase())}</small></div>
        <div class="swAttente"><div class="swMien"></div><div class="hCarte sombre swListe"></div></div>
        <div class="hPied"><button class="hBtn retour">QUITTER</button><span style="flex:1"></span><button class="hBtn rouge forcer cache">NE PLUS ATTENDRE</button></div>`);
      if (moi) e.querySelector('.swMien').appendChild(carteSandwich(moi, { auteur: nomHeros, face: visage('heros', partie), couleur: '#35e0ff', moi: true }));
      e.querySelector('.retour').onclick = quitter;
      e.querySelector('.forcer').onclick = () => {
        const manque = presents(S).filter(q => !fait(q) && q !== SANDWICH_NET.moi);
        envoyer({ t: 'sw:retire', qui: manque }); S.retirer(manque); sfx('select'); majCoop();
      };
      const tic = setInterval(() => { if (!e.isConnected || !e.querySelector('.swAttente')) { clearInterval(tic); return; }
        if (SANDWICH_NET.hote && performance.now() - S.depuis > 15000) e.querySelector('.forcer').classList.remove('cache'); }, 1000);
    }
    e.querySelector('.hTitre small').textContent = titre.toUpperCase();
    e.querySelector('.swListe').innerHTML = '<b>LA TABLÉE</b>' + S.joueurs.map(j => `<div class="swLigne${fait(j.qui) ? ' ok' : ''}"><span>${fait(j.qui) ? '✔' : '…'}</span>${echapper(j.nom)}${j.qui === SANDWICH_NET.moi ? ' <i>(toi)</i>' : ''}</div>`).join('');
  }
  function ecranVote() {
    const S = SESSION.coop;
    S.voteVu = presents(S).join();
    const autres = S.joueurs.filter(j => j.qui !== SANDWICH_NET.moi && S.finis.has(j.qui));
    const nMed = Math.min(3, autres.length);
    if (!nMed) { envoyerVote({}); return; }
    etape(`<div class="hTitre">LE VOTE<small>DONNE TES MÉDAILLES AUX SANDWICHS DES AUTRES</small></div>
      <div class="swCartes vote"></div>
      <div class="hPied"><span class="hAide">Clique une médaille sous un sandwich. Jamais pour le tien : le Gardien surveille.</span><span style="flex:1"></span><button class="hBtn retour">QUITTER</button><button class="hBtn jaune valider" disabled>VALIDER MON VOTE</button></div>`);
    const zone = e.querySelector('.swCartes'), btn = e.querySelector('.valider');
    const choix = {};
    const cartes = autres.map(j => {
      const c = carteSandwich(S.finis.get(j.qui), { auteur: j.nom, couleur: '#f2698c' });
      const rg = el('div', 'swVoteBtns');
      MEDAILLES.slice(0, nMed).forEach(([k, nom]) => {
        const b = el('button', 'swVoteBtn ' + k, nom);
        b.onclick = () => { choix[k] = j.qui; for (const kk of Object.keys(choix)) if (kk !== k && choix[kk] === j.qui) delete choix[kk]; sfx('move'); rendre(); };
        rg.appendChild(b);
      });
      c.appendChild(rg); zone.appendChild(c);
      return [j.qui, c];
    });
    function rendre() {
      for (const [q, c] of cartes) for (const b of c.querySelectorAll('.swVoteBtn')) b.classList.toggle('on', MEDAILLES.some(([k]) => b.classList.contains(k) && choix[k] === q));
      btn.disabled = Object.keys(choix).length < nMed;
    }
    e.querySelector('.retour').onclick = quitter;
    btn.onclick = () => { sfx('select'); envoyerVote(choix); };
  }
  function envoyerVote(choix) {
    const S = SESSION.coop;
    S.votes.set(SANDWICH_NET.moi, { ...choix });
    envoyer({ t: 'sw:vote', ...choix });
    S.etape = 'attenteVotes'; S.depuis = performance.now();
    majCoop();
  }
  function proclamer() {
    const S = SESSION.coop, pts = {};
    for (const q of presents(S)) pts[q] = { qui: q, points: 0, or: 0, argent: 0, bronze: 0 };
    for (const [votant, v] of S.votes) {
      if (!pts[votant]) continue;
      MEDAILLES.forEach(([k], i) => { const c = v[k]; if (c && c !== votant && pts[c]) { pts[c].points += 3 - i; pts[c][k]++; } });
    }
    const score = q => (S.finis.get(q) || { score: 0 }).score;
    const classement = Object.values(pts).sort((a, b) => b.points - a.points || score(b.qui) - score(a.qui));
    envoyer({ t: 'sw:resultat', classement });
    S.resultat = classement;
    resultatsCoop();
  }
  async function resultatsCoop() {
    const S = SESSION.coop;
    S.etape = 'resultat';
    const cl = S.resultat.filter(r => S.finis.has(r.qui));
    etape(`<div class="hTitre">LE PALMARÈS<small>LES VOTES DE LA TABLÉE</small></div>
      <div class="swCartes"></div><div class="swJuge"></div>
      <div class="hPied"><span class="swGain"></span><span style="flex:1"></span><button class="hBtn retour">RETOUR</button></div>`);
    e.querySelector('.retour').onclick = quitter;
    const zone = e.querySelector('.swCartes'), juge = e.querySelector('.swJuge'), gain = e.querySelector('.swGain');
    const cartes = cl.map(r => {
      const moi = r.qui === SANDWICH_NET.moi, d = S.finis.get(r.qui);
      const c = carteSandwich(d, { auteur: moi ? nomHeros : S.nomDe(r.qui), face: moi ? visage('heros', partie) : null, couleur: moi ? '#35e0ff' : '#f2698c', moi,
        commentaire: `${r.points} pt${r.points > 1 ? 's' : ''} de votes · ${'🥇'.repeat(r.or || 0)}${'🥈'.repeat(r.argent || 0)}${'🥉'.repeat(r.bronze || 0)}` });
      zone.appendChild(c); return c;
    });
    if (cl[0]) bulleGardien(juge, avisDuGardien(S.finis.get(cl[0].qui), S.finis.get(cl[0].qui).score));
    for (let i = Math.min(cartes.length, 4) - 1; i >= 0; i--) { await attendre(650); if (!e.isConnected) return; tamponner(cartes[i], i); }
    if (cl.length > 1 && cl[0].points === cl[1].points) bulleGardien(juge, 'Égalité aux votes ! Alors ch\'est mi qui tranche, biloute : ' + S.nomDe(cl[0].qui) + ' l\'emporte au goût.');
    if (cl[0] && cl[0].qui === SANDWICH_NET.moi) {
      const rep = appliquerRepas(partie, S.finis.get(SANDWICH_NET.moi));
      gain.innerHTML = carteRepas(rep); sfx('coGain');
      toast(`Titre « ${rep.titre} » · ${texteBonus(rep.bonus)} au prochain chapitre`, '#ffd83a');
    } else gain.innerHTML = '<span class="hAide">Seul le sandwich en or reçoit un titre et un bonus.</span>';
  }

  // ---------- le départ ----------
  if (SANDWICH_NET.actif) {
    SESSION.surDebut = m => { INVITATION = null; demarrerCoop(m); };
    if (INVITATION) { const m = INVITATION; INVITATION = null; demarrerCoop(m); }
    else accueilCoop();
  } else accueilSolo();
}
