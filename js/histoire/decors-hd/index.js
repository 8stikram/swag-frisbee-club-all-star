// ---------------------------------------------------------------------------
// LES DÉCORS HD DU MODE HISTOIRE — au niveau des terrains HD du versus.
//
// Chaque salle a son module (decors-hd/<id>.js), peint pixel par pixel avec le
// même moteur que les terrains du versus (render/pixelart.js : palette courte
// en rampes, trame de Bayer, aucun lissage), à la pleine résolution du monde
// (960×600, un pixel du décor = un pixel du terrain).
//
// Contrat d'un module : `export function creer()` renvoie `{ image(t) }`, où
// image(t) rend le décor à l'instant t (secondes) dans une Toile 960×600 et la
// renvoie. Le fond fixe est peint une fois dans creer() ; image(t) le recopie
// puis pose ce qui bouge. Aucun accès au DOM : le module se rend aussi hors
// navigateur (mockups/etudes/apercu_decor_hd.mjs).
//
// Ici : on charge le module à la première demande (en attendant, l'ancien
// décor reste affiché), on rend au plus trente fois par seconde, et on recopie
// l'image entre deux rendus.
// ---------------------------------------------------------------------------
const W = 960, H = 600, PAS = 1 / 30;

// Les décors qui ont leur version HD.
export const DECORS_HD = new Set([
  'immeuble', 'appartement', 'hall', 'centreville', 'metro', 'rue', 'toit', 'couloir', 'bureau',
  'gare', 'coron', 'estaminet', 'stade', 'cave', 'beffroi',
  'epave', 'foire', 'gonflable', 'wc', 'labo', 'trone',
  'vaisseau', 'vaisseau_zord',
  'zaun', 'targon', 'ecopoint', 'labopoulet', 'sommet',
  'village', 'usine', 'traineau', 'cloches',
  'accueil', 'arene', 'slalom', 'poste',
  'lobby', 'salle_jeux', 'coffre', 'penthouse',
  'decharge', 'arcade', 'rue_8bit', 'ville_toon', 'ecran',
  'hangar', 'quai', 'bar_hydre', 'cuisine', 'infirmerie', 'atelier', 'cartes', 'arsenal', 'menagerie', 'dojo', 'coque', 'pont_capitaine',
  'umbra_crash', 'umbra_parade', 'umbra_usine', 'umbra_chaine', 'umbra_forge', 'patchwork', 'umbra_palais', 'umbra_vide', 'umbra_etoiles',
]);

const etat = new Map();   // id -> { r, toile canvas, t } | 'charge' | 'echec'

// L'ÉTAT d'un décor (alarme, écran, phase…) : le script de l'hôte le change, la coop le lit
// ici et le recopie chez les invités (sinon ils gardent le décor du début)
const ETATS = new Map(), ATTENTE = new Map();
export const etatDecor = id => ETATS.get(id) || null;
export function poserEtatDecor(id, e) { const E = ETATS.get(id); if (E) Object.assign(E, e); else ATTENTE.set(id, e); }

function charger(id) {
  etat.set(id, 'charge');
  import('./' + id + '.js').then(m => {
    if (m.ETAT) { ETATS.set(id, m.ETAT); if (ATTENTE.has(id)) { Object.assign(m.ETAT, ATTENTE.get(id)); ATTENTE.delete(id); } }
    // un décor fait de morceaux d'autres décors (le patchwork du ch. 10) se dessine lui-même
    if (m.dessiner) { etat.set(id, { dessiner: m.dessiner }); return; }
    // un décor peut être plus large que l'écran (le vaisseau : trois écrans)
    const l = m.LARGEUR || W;
    const c = document.createElement('canvas'); c.width = l; c.height = H;
    etat.set(id, { r: m.creer(), c, g: c.getContext('2d'), t: -1, img: null, l });
  }).catch(e => { console.warn('décor HD', id, e); etat.set(id, 'echec'); });
}

// Vrai si le décor HD a été dessiné (sinon, à l'appelant de peindre l'ancien).
export function dessinerDecorHD(g, id, t) {
  if (!DECORS_HD.has(id)) return false;
  let e = etat.get(id);
  if (!e) { charger(id); return false; }
  if (typeof e === 'string') return false;
  if (e.dessiner) { tSource = t; e.dessiner(g, t, source); return true; }
  rendre(e, t, PAS);
  g.drawImage(e.c, 0, 0, e.l, H);
  return true;
}
function rendre(e, t, pas) {
  if (e.t < 0 || t < e.t || t - e.t >= pas) {
    const toile = e.r.image(t);
    if (!e.img || e.img.data.buffer !== toile.px.buffer) e.img = new ImageData(new Uint8ClampedArray(toile.px.buffer), e.l, H);
    e.g.putImageData(e.img, 0, 0);
    e.t = t;
  }
}
// le canvas d'un décor pour un autre décor (null tant qu'il charge)
let tSource = 0;
function source(id, pas) {
  const e = etat.get(id);
  if (!e) { charger(id); return null; }
  if (typeof e === 'string' || !e.r) return null;
  if (pas > 1e6) return e.t >= 0 ? e.c : null;      // juste précharger
  rendre(e, tSource, pas); return e.c;
}
export const decorHDPret = id => { const e = etat.get(id); return !!e && typeof e !== 'string'; };
// Précharger les décors d'un chapitre pendant une cinématique
export function prechargerHD(ids) { for (const id of ids) if (DECORS_HD.has(id) && !etat.has(id)) charger(id); }
