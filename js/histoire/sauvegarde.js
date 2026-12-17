// ---------------------------------------------------------------------------
// LES SAUVEGARDES DU MODE HISTOIRE.
//
// Le prompt : « plusieurs slots de sauvegarde (un par difficulté d'histoire) »,
// « automatique après chaque salle, après chaque boss ; manuelle via le menu »,
// « vêtements débloqués partagés entre tous les personnages ».
//
// Trois emplacements (facile, normal, difficile), chacun sa clé locale ; les
// vêtements débloqués ont la leur, commune aux trois.
// ---------------------------------------------------------------------------
const VERSION = 1;
const cle = d => 'sbcbHistoire:' + d;
const CLE_VETEMENTS = 'sbcbHistoireVetements';

export const DIFFICULTES = {
  facile: { nom: 'FACILE', desc: 'Pour l\'histoire : les ennemis tapent moins fort et tombent plus vite.', vie: .75, degats: .65, couleur: '#5df08a' },
  normal: { nom: 'NORMAL', desc: 'L\'aventure telle qu\'elle est pensée.', vie: 1, degats: 1, couleur: '#ffd83a' },
  difficile: { nom: 'DIFFICILE', desc: 'Les gangs d\'Aeropolis ne pardonnent rien.', vie: 1.35, degats: 1.35, couleur: '#ff5340' },
};

// Les cinq statistiques du héros (et celles que seuls les objets donnent)
export const STATS = {
  vitesse: { nom: 'Vitesse', desc: 'Déplacement sur le terrain', icone: '💨' },
  attaque: { nom: 'Attaque', desc: 'Puissance des lancers', icone: '💥' },
  cadence: { nom: 'Vitesse d\'attaque', desc: 'Cadence des lancers', icone: '⚡' },
  portee: { nom: 'Zone de lancer', desc: 'Portée du disque', icone: '🎯' },
  sante: { nom: 'Santé', desc: 'Points de vie', icone: '❤️' },
};
export const STATS_OBJETS = {
  defense: { nom: 'Défense', desc: 'Dégâts reçus réduits', icone: '🛡' },
  precision: { nom: 'Précision', desc: 'Le disque file vers la cible', icone: '◎' },
  recuperation: { nom: 'Récupération', desc: 'Les PV reviennent avec le temps', icone: '✚' },
};
export const POINTS_DEPART = 10;
export const POINTS_MAX_PAR_STAT = 10;

function lireJSON(k, def) {
  try { const v = JSON.parse(localStorage.getItem(k) || 'null'); return v ?? def; } catch (e) { return def; }
}
function ecrireJSON(k, v) {
  try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; }
}

export function nouvellePartie(difficulte) {
  return {
    version: VERSION, difficulte, cree: Date.now(), maj: Date.now(), tempsJeu: 0,
    heros: null,                       // { nom, apparence, stats, pointsLibres, disque, disquePerso } — à la création
                                       // disque : null (celui du versus) | id de DISC_SKINS | 'perso' ; disquePerso : 'px1:…' (disque-perso.js)
    inventaire: [],                    // objets possédés : { uid, id }
    equipe: {},                        // emplacement d'armure -> uid
    caisses: [],                       // caisses à ouvrir : 'meuble' | 'armure' | 'bonus'
    meubles: [],                       // meubles posés : { uid, id, x, y, rot, coul }
    bonus: {},                         // bonus permanents cumulés : stat -> valeur
    monnaie: 150,                      // des crédits Aero
    vaisseau: { nom: 'AEROWORLD', coque: '#35e0ff' },
    progression: { chapitre: 1, salle: null, finis: [], vus: {}, mortsChapitre: 0 },
    stats: { degatsInfliges: 0, degatsRecus: 0, ennemis: 0, temps: 0, morts: 0 },
    ultimes: ['nova'], ultime: 'nova',
    jouables: [],                      // persos débloqués pour le versus (neegy, kirkito)
  };
}

export function charger(difficulte) {
  const p = lireJSON(cle(difficulte), null);
  if (!p || p.version !== VERSION) return null;
  // le disque du héros (ajouté après coup) : null = celui du versus, comme avant
  if (p.heros && p.heros.disque === undefined) { p.heros.disque = null; p.heros.disquePerso = null; }
  return p;
}

export function sauver(partie) {
  if (!partie) return false;
  partie.maj = Date.now();
  return ecrireJSON(cle(partie.slot || partie.difficulte), partie);
}

// ---- La sauvegarde COOP : un héros rien que pour jouer entre amis ------------
// À part des trois sauvegardes solo ; sa difficulté est celle que l'hôte choisit.
export function chargerCoop() {
  const p = charger('coop');
  if (p) p.slot = 'coop';
  return p;
}
export function nouvelleCoop() {
  const p = nouvellePartie('normal');
  p.slot = 'coop';
  return p;
}

export function supprimer(difficulte) {
  try { localStorage.removeItem(cle(difficulte)); } catch (e) { }
}

export function lister() {
  const out = {};
  for (const d of Object.keys(DIFFICULTES)) out[d] = charger(d);
  return out;
}

// La dernière partie jouée (pour le héros jouable en versus)
export function derniereAvecHeros() {
  let mieux = null;
  for (const p of [...Object.values(lister()), chargerCoop()]) if (p && p.heros && (!mieux || p.maj > mieux.maj)) mieux = p;
  return mieux;
}

// ---- Les vêtements débloqués : communs aux trois emplacements ---------------
export function vetementsDebloques() { return new Set(lireJSON(CLE_VETEMENTS, [])); }
export function debloquerVetement(cat, id) {
  const s = vetementsDebloques(); s.add(cat + ':' + id);
  ecrireJSON(CLE_VETEMENTS, [...s]);
}

// ---- Les statistiques effectives (base + objets équipés + bonus + repas) ----
// partie.repas : le sandwich gagnant de la cuisine du vaisseau (sandwich.js),
// { titre, bonus: { attaque: 2, … } }, valable jusqu'à la fin du chapitre suivant.
// sansRepas : pour le niveau de la difficulté adaptative, qui ne doit pas l'annuler.
export function statsEffectives(partie, OBJETS, sansRepas = false) {
  const s = { vitesse: 0, attaque: 0, cadence: 0, portee: 0, sante: 0, defense: 0, precision: 0, recuperation: 0 };
  if (partie.heros) for (const k of Object.keys(STATS)) s[k] += partie.heros.stats[k] || 0;
  for (const uid of Object.values(partie.equipe || {})) {
    const o = (partie.inventaire || []).find(i => i.uid === uid);
    const def = o && OBJETS[o.id];
    if (def && def.stats) for (const [k, v] of Object.entries(def.stats)) s[k] = (s[k] || 0) + v;
  }
  for (const [k, v] of Object.entries(partie.bonus || {})) s[k] = (s[k] || 0) + v;
  if (!sansRepas && partie.repas && partie.repas.bonus) for (const [k, v] of Object.entries(partie.repas.bonus)) s[k] = (s[k] || 0) + (+v || 0);
  return s;
}

// Le niveau global (ce que la difficulté adaptative regarde) : la somme des
// points de statistiques, objets compris.
export function niveau(partie, OBJETS) {
  const s = statsEffectives(partie, OBJETS, true);
  return Math.round(s.vitesse + s.attaque + s.cadence + s.portee + s.sante + s.defense * .7);
}

let uidN = Date.now() % 100000;
export const nouvelUid = () => 'o' + (uidN++).toString(36) + Math.floor(Math.random() * 1e4).toString(36);
