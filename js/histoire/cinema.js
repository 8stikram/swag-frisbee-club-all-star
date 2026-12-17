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
import { M, texteFlottant } from './moteur.js';
import { racineHistoire, el, echapper, attendre, UI_HOOKS } from './ui.js';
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
};
const dejaVus = new Set();
let salleVue = null;
export function cartonAuto(nom) {
  const id = M.salle && M.salle.id;
  if (salleVue !== id) { salleVue = id; dejaVus.clear(); }
  if (!CARTONS[nom] || dejaVus.has(nom)) return;
  dejaVus.add(nom);
  carton(nom);
}
export async function carton(nom, def = CARTONS[nom] || {}) {
  const r = racineHistoire();
  const c = def.c || '#ffd83a';
  const e = el('div', 'hCarton', `<div class="bande" style="--c:${c}"></div>
    <div class="txt"><b>${echapper(nom)}</b><i>${echapper(def.sous || '')}</i></div>`);
  r.appendChild(e);
  sfx('sixpaths');
  M.gel = Math.max(M.gel || 0, 1.5);           // l'image se fige
  M.flash = Math.max(M.flash || 0, .25); M.flashCouleur = c;
  await attendre(1650);
  e.classList.add('part');
  await attendre(350);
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
