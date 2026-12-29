// ---------------------------------------------------------------------------
// LES PERSOS DU MODE HISTOIRE JOUABLES EN VERSUS (le prompt, 2.9 et 6.9) :
// le héros créé (« jouable dans tous les modes après l'histoire »), Neegy et
// Don Kirkito (débloqués en finissant le chapitre 1).
//
// Ils entrent dans CHARS / ROSTER au lancement s'ils sont débloqués : leur
// dessin HD est composé (heros-hd.js) et inscrit parmi les persos HD, leur
// 16×20 (ce que lisent encore quelques écrans) est tiré du 64×80.
// Pas en ligne : l'adversaire n'aurait pas leur dessin.
// ---------------------------------------------------------------------------
import { CHARS, ROSTER } from '../data/characters.js';
import { SKINS } from '../data/skins-perso.js';
import { APPARENCES, inscrireJouables } from './personnages.js';
import { portraitHeros } from './heros-hd.js';
import { derniereAvecHeros, lister } from './sauvegarde.js';
import { apparenceComplete } from './machines.js';
import { DONNEES, enregistrerHD, portraitHD, prechargerPerso } from '../render/hd/persos-hd.js';

// le 16×20 : le 64×80 réduit (un pixel sur quatre, le plus présent du bloc)
function reduire(c64) {
  const src = c64.getContext('2d').getImageData(0, 0, 64, 80).data;
  const c = document.createElement('canvas'); c.width = 16; c.height = 20;
  const g = c.getContext('2d'), out = g.createImageData(16, 20);
  for (let y = 0; y < 20; y++) for (let x = 0; x < 16; x++) {
    const n = new Map();
    for (let dy = 0; dy < 4; dy++) for (let dx = 0; dx < 4; dx++) {
      const i = ((y * 4 + dy) * 64 + x * 4 + dx) * 4;
      if (src[i + 3] < 128) continue;
      const k = (src[i] << 16) | (src[i + 1] << 8) | src[i + 2];
      n.set(k, (n.get(k) || 0) + 1);
    }
    if (!n.size || [...n.values()].reduce((a, b) => a + b, 0) < 5) continue;
    const k = [...n.entries()].sort((a, b) => b[1] - a[1])[0][0], o = (y * 16 + x) * 4;
    out.data[o] = k >> 16; out.data[o + 1] = (k >> 8) & 255; out.data[o + 2] = k & 255; out.data[o + 3] = 255;
  }
  g.putImageData(out, 0, 0);
  return c;
}
function cadres(app) {
  const s = reduire(portraitHeros(app));
  return { idle: s, run1: s, run2: s, throw: s, dive: s, dash: s };
}

const FICHES = {
  heros: () => ({ name: 'HÉROS', short: 'HÉROS', icon: '★', universe: 'AEROPOLIS', speed: 330, power: 1.05, catchR: 31, chargeT: .85,
    color: '#35e0ff', accent: '#f2698c', stats: { spd: 4, pow: 4, ctl: 4 }, ult: 'disquegeant', histoire: true }),
  neegy: () => ({ name: 'NEEGY', short: 'NEEGY', icon: '🗿', universe: 'AEROPOLIS', speed: 312, power: 1.12, catchR: 33, chargeT: .9,
    color: '#e8b830', accent: '#ffe36a', stats: { spd: 3, pow: 4, ctl: 5 }, ult: 'statuedor', histoire: true }),
  maia: () => ({ name: 'LUMINAE', short: 'LUMINAE', icon: '✦', universe: 'LUMEN', speed: 336, power: 1.02, catchR: 33, chargeT: .82,
    color: '#f2698c', accent: '#ffe8a0', stats: { spd: 4, pow: 3, ctl: 5 }, ult: 'lumen', histoire: true }),
  kirkito: () => ({ name: 'DON KIRKITO', short: 'KIRKITO', icon: '🎩', universe: 'AEROPOLIS', speed: 318, power: 1.2, catchR: 30, chargeT: .95,
    color: '#2a4ab0', accent: '#ffd83a', stats: { spd: 3, pow: 5, ctl: 3 }, ult: 'famiglia', histoire: true }),
};

function ajouter(ck, app, nom) {
  const f = FICHES[ck]();
  if (nom) { f.name = nom; f.short = nom; }
  f.frames = cadres(app);
  f.skins = { defaut: null };
  f.skins.defaut = f.frames;
  CHARS[ck] = f;
  if (!SKINS[ck]) SKINS[ck] = [{ id: 'defaut', nom: 'TENUE D\'ORIGINE', defaut: true }];
  if (!ROSTER.includes(ck)) ROSTER.push(ck);
}

// Au lancement du jeu, et à la fin du chapitre 1
export function brancherJouables() {
  try {
    const p = derniereAvecHeros();
    const fini = Object.values(lister()).some(x => x && x.progression && x.progression.finis.includes(1));
    // Les trois Gardiens du Ch'Nord, battus au chapitre 2 : leurs dessins sont
    // dans le code (data/characters.js), il suffit de les ouvrir au roster.
    if (Object.values(lister()).some(x => x && x.progression && x.progression.finis.includes(2))) ouvrirGardiens();
    if (Object.values(lister()).some(x => x && x.progression && x.progression.finis.includes(3))) ouvrirLapins();
    // La Triade (Marco, Alberto, Édouard), au bout du chapitre 4
    if (Object.values(lister()).some(x => x && x.progression && x.progression.finis.includes(4))) ouvrirTriade();
    if (!p && !fini) return;
    const heros = p && fini ? { apparence: apparenceComplete(p), nom: p.heros.nom } : null;
    inscrireJouables(heros);
    if (fini) { ajouter('neegy', APPARENCES.neegy); ajouter('kirkito', APPARENCES.kirkito); }
    if (Object.values(lister()).some(x => x && x.progression && x.progression.finis.includes(3))) ajouter('maia', APPARENCES.femme, 'LUMINAE');
    if (heros) ajouter('heros', heros.apparence, heros.nom);
  } catch (e) { console.warn('persos du mode histoire non chargés', e); }
}
// Pour le match du toit : Kirkito (et le héros) doivent exister même avant la fin
export function brancherPourMatch(partie) {
  const heros = { apparence: apparenceComplete(partie), nom: partie.heros.nom };
  inscrireJouables(heros);
  ajouter('kirkito', APPARENCES.kirkito);
  ajouter('heros', heros.apparence, heros.nom);
}
// Pour le duel du ch. 10 : Kael (son dessin est chargé à part), le temps d'un point
export async function brancherKael(partie) {
  const heros = { apparence: apparenceComplete(partie), nom: partie.heros.nom };
  inscrireJouables(heros); ajouter('heros', heros.apparence, heros.nom);
  prechargerPerso('kael'); for (let i = 0; i < 80 && !DONNEES.kael; i++) await new Promise(r => setTimeout(r, 100));
  const s = reduire(portraitHD('kael') || portraitHeros(APPARENCES.kirkito)), f = { idle: s, run1: s, run2: s, throw: s, dive: s, dash: s };
  CHARS.kael = { name: 'KAEL UMBRA', short: 'KAEL', icon: '☂', universe: 'UMBRA', speed: 335, power: 1.18, catchR: 33, chargeT: .8, color: '#b45cff', accent: '#e8e0ff', stats: { spd: 4, pow: 5, ctl: 5 }, ult: 'famiglia', histoire: true, frames: f, skins: { defaut: f } };
  SKINS.kael = [{ id: 'defaut', nom: 'TENUE D\'ORIGINE', defaut: true }];
}
export const GARDIENS = ['biere', 'vafc', 'maroilles'];
export function ouvrirGardiens() {
  const i = ROSTER.indexOf('fricadelle');
  for (const ck of GARDIENS) if (CHARS[ck] && !ROSTER.includes(ck)) ROSTER.splice(i >= 0 ? ROSTER.indexOf('fricadelle') + 1 + GARDIENS.indexOf(ck) : ROSTER.length, 0, ck);
}
export const estDuModeHistoire = ck => !!(CHARS[ck] && CHARS[ck].histoire);
export function ouvrirLapins() {
  for (const ck of ['lapin', 'lapinroi']) if (CHARS[ck] && !ROSTER.includes(ck)) ROSTER.push(ck);
}

// ---- LA TRIADE (chapitre 4) -------------------------------------------------
// Trois amis dans UNE case du roster, façon Dresseur Pokémon : on joue l'un
// après l'autre, l'ultime passe le relais au suivant (game/triade.js). La case
// `triade` n'est qu'une étiquette : au coup d'envoi, makePlayer (state.js) met
// Marco sur le terrain, et chaque relais change le perso pour de bon (ck,
// stats, dessin). Les trois fiches ne sont PAS au roster.
// Leurs dessins HD (clés marco / alberto / edouard) sont faits main et vivent
// dans render/hd/persos-hd.js ; le 16×20 de secours en est tiré, ou à défaut
// de l'apparence du mode histoire.
export const TRIADE = ['marco', 'alberto', 'edouard'];
const FICHES_TRIADE = {
  // Le bras le plus lourd de la Triade, les pieds les plus lents.
  marco: { name: 'MARCO', short: 'MARCO', icon: '💤', universe: 'LA TRIADE', speed: 300, power: 1.18, catchR: 29, chargeT: .9,
    color: '#5a6270', accent: '#35e0ff', stats: { spd: 2, pow: 5, ctl: 3 } },
  // L'équilibré aux grandes mains (le lasso n'est jamais loin).
  alberto: { name: 'ALBERTO', short: 'ALBERTO', icon: '🤠', universe: 'LA TRIADE', speed: 328, power: 1.02, catchR: 35, chargeT: .8,
    color: '#c8302a', accent: '#ff8ad0', stats: { spd: 3, pow: 3, ctl: 5 } },
  // Le plus rapide des trois, le bras le plus léger.
  edouard: { name: 'ÉDOUARD', short: 'ÉDOUARD', icon: '✊', universe: 'LA TRIADE', speed: 364, power: .9, catchR: 28, chargeT: .7,
    color: '#d8262c', accent: '#7bff4a', stats: { spd: 5, pow: 2, ctl: 3 } },
};
function cadresTriade(ck) {
  let src = null;
  try { src = portraitHD(ck); } catch (e) { src = null; }
  if (!src) src = portraitHeros(APPARENCES[ck]);
  const s = reduire(src);
  return { idle: s, run1: s, run2: s, throw: s, dive: s, dash: s };
}
export function ouvrirTriade() {
  for (const ck of TRIADE) {
    if (!CHARS[ck]) {
      const f = { ...FICHES_TRIADE[ck], ult: 'relais', histoire: true, triade: true };
      f.frames = cadresTriade(ck);
      f.skins = { defaut: f.frames };
      CHARS[ck] = f;
    }
    if (!SKINS[ck]) SKINS[ck] = [{ id: 'defaut', nom: 'TENUE D\'ORIGINE', defaut: true }];
  }
  if (!CHARS.triade) {
    // La case du roster : les stats affichées sont la moyenne des trois, le
    // portrait est celui de Marco (le premier à entrer).
    CHARS.triade = { name: 'LA TRIADE', short: 'LA TRIADE', icon: '🔺', universe: 'LA TRIADE',
      speed: CHARS.marco.speed, power: CHARS.marco.power, catchR: CHARS.marco.catchR, chargeT: CHARS.marco.chargeT,
      color: '#35e0ff', accent: '#7bff4a', stats: { spd: 3, pow: 3, ctl: 4 },
      ult: 'relais', histoire: true, membres: TRIADE,
      frames: CHARS.marco.frames, skins: { defaut: CHARS.marco.frames } };
  }
  if (!SKINS.triade) SKINS.triade = [{ id: 'defaut', nom: 'TENUE D\'ORIGINE', defaut: true }];
  // Le portrait HD de la case : celui de Marco, s'il est déjà dessiné.
  if (DONNEES.marco && DONNEES.triade !== DONNEES.marco) enregistrerHD('triade', DONNEES.marco);
  if (!ROSTER.includes('triade')) ROSTER.push('triade');
}
