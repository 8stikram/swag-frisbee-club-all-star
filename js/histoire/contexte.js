// ---------------------------------------------------------------------------
// CE QUE PARTAGENT LE CHAPITRE, LE VAISSEAU ET LE CONTRÔLEUR : la partie en
// cours, le héros dans le monde, les visages des dialogues, les petits outils
// de mise en scène (marcher, attendre, couper la main au joueur).
// ---------------------------------------------------------------------------
import { M, creerJoueur, chargerSalle, lacherSuivi } from './moteur.js';
import { OBJETS } from './donnees/objets.js';
import { DIFFICULTES, statsEffectives, niveau, sauver } from './sauvegarde.js';
import { persoHeros, portraitHeros, couleurDe } from './heros-hd.js';
import { apparenceComplete } from './machines.js';
import { APPARENCES, faceDe, faceLeon } from './personnages.js';
import { dialogue, modeCine, majHud, hud, attendre, PASSE, finPasse } from './ui.js';
import { pvDe } from './pouvoirs.js';

export const C = { partie: null, joueur: null };

export function preparerMonde() {
  const p = C.partie;
  const d = DIFFICULTES[p.difficulte];
  M.difficulte = { vie: d.vie, degats: d.degats };
  M.niveau = niveau(p, OBJETS);
  M.stats = p.stats;
}

// Le héros, avec ses stats du moment (armures et bonus compris)
export function nouveauJoueur() {
  const p = C.partie;
  const app = apparenceComplete(p);
  const j = creerJoueur(persoHeros(app), statsEffectives(p, OBJETS), p.heros.nom);
  j.ultime = p.ultime || 'nova';
  j.pv = pvDe(p);
  C.joueur = j;
  majHud({ nom: p.heros.nom, vie: j.vie, vieMax: j.vieMax, ulti: 0, credits: p.monnaie, portrait: portraitHeros(app) });
  return j;
}

export function entrerSalle(def) {
  preparerMonde();
  const j = nouveauJoueur();
  chargerSalle(def, j);
  return j;
}

// ---- Les visages des dialogues --------------------------------------------------
const VISAGES = new Map();
function visage(cle, fn) { if (!VISAGES.has(cle)) VISAGES.set(cle, fn()); return VISAGES.get(cle); }
export const QUI = {
  heros: () => ({ qui: C.partie.heros.nom, face: portraitHeros(apparenceComplete(C.partie)), couleur: couleurDe(C.partie.heros.apparence), droite: false }),
  leon: () => ({ qui: 'LÉON', face: visage('leon', faceLeon), couleur: '#3f8fe0', droite: true }),
  neegy: () => ({ qui: 'NEEGY', face: visage('neegy', () => faceDe(APPARENCES.neegy)), couleur: '#c8901c', droite: true }),
  kirkito: () => ({ qui: 'DON KIRKITO', face: visage('kirkito', () => faceDe(APPARENCES.kirkito)), couleur: '#2a4ab0', droite: true }),
  fusion: () => ({ qui: 'NEEGITO', face: visage('fusion', () => faceDe(APPARENCES.fusion)), couleur: '#b08a10', droite: true }),
  policier: () => ({ qui: 'POLICIER', face: visage('policier', () => faceDe(APPARENCES.policier)), couleur: '#2a3a6a', droite: true }),
  concierge: () => ({ qui: 'CONCIERGE', face: visage('concierge', () => faceDe(APPARENCES.concierge)), couleur: '#6a2a2a', droite: true }),
  sansabri: () => ({ qui: 'SANS-ABRI', face: visage('sansabri', () => faceDe(APPARENCES.sansabri)), couleur: '#5a4a30', droite: true }),
};
// dire('leon', 'texte'), dire(null, 'narration')
export function L(qui, texte, plus = {}) {
  if (!qui) return { narrateur: true, texte, ...plus };
  if (typeof qui === 'object') return { ...qui, texte, ...plus };
  return { ...QUI[qui](), cle: qui, texte, ...plus };
}
export const parler = lignes => dialogue(lignes);

// ---- La mise en scène ---------------------------------------------------------------
export function cine(oui) {
  M.controle = !oui;
  modeCine(oui);
  hud(!oui);
  if (oui && M.joueur) { M.joueur.charging = false; M.joueur.charge = 0; }
  if (!oui) { lacherSuivi(); finPasse(); }
}
// Les marches en cours : si on passe la cinématique, chacun arrive d'un coup
const MARCHES = new Set();
export function marcher(p, x, y, v = 150) {
  if (PASSE.actif) { p.x = x; p.y = y; p.cible = null; return Promise.resolve(); }
  return new Promise(r => {
    const c = { x, y, v, fin: () => { MARCHES.delete(c); r(); }, p };
    MARCHES.add(c); p.cible = c;
  });
}
PASSE.hook = () => {
  for (const c of [...MARCHES]) { if (c.p.cible === c) { c.p.x = c.x; c.p.y = c.y; c.p.cible = null; } c.fin(); }
  M.ralenti = null; M.gel = 0;
};
export { attendre };

export function sauverPoint(salle) {
  const p = C.partie;
  p.progression.salle = salle;
  sauver(p);
}
