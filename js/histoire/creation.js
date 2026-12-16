// ---------------------------------------------------------------------------
// LA CRÉATION DU HÉROS (le prompt, section 2) : plein écran, le héros en grand
// à gauche (il respire, on le tourne), les choix à droite par onglets. Nom
// libre, peau, yeux, 35 coiffures (couleur + dégradé), lunettes, masques,
// bandeaux, pilosité, chapeaux, haut + veste superposables (deux couleurs
// chacun), bas, chaussures. Puis les 10 points de statistiques.
// Chaque changement est sauvegardé tout de suite.
// ---------------------------------------------------------------------------
import { PIECES, PEAUX, APPARENCE_DEFAUT, composer, persoHeros } from './heros-hd.js';
import { STATS, POINTS_DEPART, POINTS_MAX_PAR_STAT, sauver, vetementsDebloques } from './sauvegarde.js';
import { ecran, el, echapper, fermerEcrans } from './ui.js';
import { sfx } from '../audio/audio.js';
import { DISC_SKINS } from '../data/skins.js';
import { editeurDisque, fairetourner, disqueLibre, choixDisque, estPerso, DISQUES_OFFERTS, dessinerDisqueHeros } from './disque-perso.js';

const CALQUES = ['Dos', 'Jambes', 'Pieds', 'Torse', 'Bras', 'Tete'];

// Un aperçu fixe (64×80), sans rien cuire : pour les vignettes
const APERCUS = new Map();
export function apercu(app) {
  const cle = JSON.stringify(app);
  if (APERCUS.has(cle)) return APERCUS.get(cle);
  const d = composer(app);
  const c = document.createElement('canvas'); c.width = 64; c.height = 80;
  const g = c.getContext('2d');
  for (const q of CALQUES) for (const [k, v] of d[q]) { const [x, y] = k.split(',').map(Number); g.fillStyle = v.c; g.fillRect(x, y, 1, 1); }
  if (APERCUS.size > 400) APERCUS.clear();
  APERCUS.set(cle, c);
  return c;
}
// les vignettes de la tête (coiffures, visage, chapeaux) sont cadrées sur elle
const TETE = new Set(['cheveux', 'lunettes', 'masque', 'bandeau', 'pilosite', 'chapeau']);
function vignette(c, cat) {
  if (!TETE.has(cat)) return copie(c);
  const n = document.createElement('canvas'); n.width = 44; n.height = 44;
  n.getContext('2d').drawImage(c, 10, 0, 44, 44, 0, 0, 44, 44);
  return n;
}
const copie = c => { const n = document.createElement('canvas'); n.width = c.width; n.height = c.height; n.getContext('2d').drawImage(c, 0, 0); return n; };

// ---- Les couleurs proposées (et la palette libre) ---------------------------
const NATURELLES = ['#1a1210', '#3a2414', '#5a3a22', '#8a5a2a', '#c8903a', '#e8c86a', '#f0e0a0', '#a83a1a', '#d8682a', '#9a9a9a', '#e8e8e8'];
const FANTAISIE = ['#f2698c', '#ff3aa0', '#b45cff', '#6a3ad0', '#2f6bff', '#35e0ff', '#2fbf8a', '#5df08a', '#ffd83a', '#ff8c1a', '#e5384f'];
const VETEMENTS = ['#f2f2f4', '#c9ccd4', '#6a6e79', '#2a2a30', '#14161c', '#c8302a', '#e5384f', '#f2698c', '#ff8c1a', '#ffd83a', '#5df08a', '#2fbf8a', '#35e0ff', '#2f6bff', '#2a3a6a', '#6a3ad0', '#b45cff', '#8a5a2a', '#d8c39a', '#4a5238'];
const YEUX = ['#2f7fe0', '#35e0ff', '#2f9a6a', '#5df08a', '#8a5a2a', '#3a2414', '#9a9a9a', '#b45cff', '#e5384f', '#ffd83a'];

// La palette libre : un carré teinte/saturation, la luminosité, le code
export function palette(parent, couleur, surChoix, x, y) {
  parent.querySelectorAll('.hPalette').forEach(p => p.remove());
  const p = el('div', 'hPalette');
  p.innerHTML = `<div class="rangee"><b style="font:700 1.8cqh 'Chakra Petch'">COULEUR LIBRE</b><span style="flex:1"></span><div class="temoin"></div></div>
    <canvas width="240" height="120"></canvas>
    <div class="rangee"><span style="font:700 1.4cqh 'Chakra Petch';min-width:7cqw">LUMIÈRE</span><input type="range" min="5" max="95" value="50"></div>
    <div class="rangee"><input class="hChamp" style="font-size:2cqh;padding:.3cqh .6cqw" maxlength="7"><button class="hBtn petit vert">OK</button></div>`;
  parent.appendChild(p);
  p.style.left = x + 'px'; p.style.top = y + 'px';
  const cv = p.querySelector('canvas'), g = cv.getContext('2d'), lum = p.querySelector('input[type=range]'), champ = p.querySelector('input.hChamp'), temoin = p.querySelector('.temoin');
  let h = 0, s = 1, l = .5;
  const hex = () => { const f = n => { const k = (n + h / 30) % 12, a = s * Math.min(l, 1 - l); return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, '0'); }; return '#' + f(0) + f(8) + f(4); };
  const lire = c => { const r = parseInt(c.slice(1, 3), 16) / 255, gg = parseInt(c.slice(3, 5), 16) / 255, b = parseInt(c.slice(5, 7), 16) / 255; const mx = Math.max(r, gg, b), mn = Math.min(r, gg, b); l = (mx + mn) / 2; const d = mx - mn; s = d ? d / (1 - Math.abs(2 * l - 1)) : 0; h = !d ? 0 : mx === r ? 60 * (((gg - b) / d) % 6) : mx === gg ? 60 * ((b - r) / d + 2) : 60 * ((r - gg) / d + 4); if (h < 0) h += 360; };
  function peindre() {
    for (let x = 0; x < 240; x += 2) for (let yy = 0; yy < 120; yy += 2) { g.fillStyle = `hsl(${x / 240 * 360},${100 - yy / 120 * 100}%,${l * 100}%)`; g.fillRect(x, yy, 2, 2); }
    const c = hex(); temoin.style.background = c; champ.value = c; lum.value = l * 100;
  }
  if (/^#[0-9a-f]{6}$/i.test(couleur || '')) lire(couleur);
  peindre();
  const viser = e => { const r = cv.getBoundingClientRect(); h = Math.max(0, Math.min(359, (e.clientX - r.left) / r.width * 360)); s = Math.max(0, Math.min(1, 1 - (e.clientY - r.top) / r.height)); peindre(); surChoix(hex(), true); };
  let bas = false;
  cv.onpointerdown = e => { bas = true; viser(e); cv.setPointerCapture(e.pointerId); };
  cv.onpointermove = e => { if (bas) viser(e); };
  cv.onpointerup = () => { bas = false; };
  lum.oninput = () => { l = lum.value / 100; peindre(); surChoix(hex(), true); };
  champ.onchange = () => { if (/^#[0-9a-f]{6}$/i.test(champ.value)) { lire(champ.value); peindre(); surChoix(hex(), true); } };
  p.querySelector('.hBtn').onclick = () => { p.remove(); surChoix(hex(), false); };
  p.onclick = e => e.stopPropagation();
  return p;
}

// ---- Les onglets -----------------------------------------------------------------
const ONGLETS = [
  { id: 'identite', nom: 'IDENTITÉ' },
  { id: 'ensembles', nom: 'ENSEMBLES' },
  { id: 'cheveux', nom: 'COIFFURE', cat: 'cheveux' },
  { id: 'visage', nom: 'VISAGE', cats: ['lunettes', 'masque', 'bandeau', 'pilosite'] },
  { id: 'chapeau', nom: 'CHAPEAU', cat: 'chapeau' },
  { id: 'haut', nom: 'HAUT', cat: 'haut' },
  { id: 'veste', nom: 'VESTE', cat: 'veste' },
  { id: 'bas', nom: 'BAS', cat: 'bas' },
  { id: 'chaussures', nom: 'CHAUSSURES', cat: 'chaussures' },
  { id: 'accessoire', nom: 'ACCESSOIRE', cat: 'accessoire' },
  { id: 'disque', nom: 'DISQUE' },
];
const NOMS_CAT = { lunettes: 'LUNETTES', masque: 'MASQUES', bandeau: 'BANDEAUX', pilosite: 'BARBE' };
const SANS = new Set(['veste', 'accessoire', 'lunettes', 'masque', 'bandeau', 'pilosite', 'chapeau', 'cheveux']);

// Les ensembles tout prêts : une tenue complète en un clic (les couleurs aussi).
// Chacun est UN personnage (roster, animé, SF, jeu vidéo), rangé sous son
// groupe ; la liste est fabriquée par mockups/etudes/hd_heros.py --ensembles.
// Un ensemble remplace toute la tenue (et les accessoires de tête) ; la
// coiffure et la peau ne changent que s'il en donne une.
const ENSEMBLES = [
  { groupe: 'LE ROSTER', nom: 'NARUTO', cheveux: ['pics', '#f6c81e'], bandeau: ['plaque', '#1e1e28', null], haut: ['ninja', '#ff8c1a', '#1e1e24'], bas: ['ninja', '#ff8c1a', '#2a3a6a'], chaussures: ['sandales', '#1e2a48', null] },
  { groupe: 'LE ROSTER', nom: 'SORA', cheveux: ['sora', '#7e5028'], haut: null, veste: ['sora', '#1e1e24', '#d8263a'], bas: ['sora', '#d8263a', '#2a5ad0'], chaussures: ['geantes', '#f2c81a', '#1e1e24'], accessoire: null },
  { groupe: 'LE ROSTER', nom: 'LÉON', cheveux: ['rideaux', '#7a5230'], haut: ['chemise', '#b3bac6', '#42537d'], veste: ['gilet_police', '#2b2d35', '#5a5e6a'], bas: ['cargo', '#37467c', '#28345e'], chaussures: ['rangers', '#1b1f2a', null] },
  { groupe: 'LE ROSTER', nom: 'ISAAC', cheveux: ['chauve', null], masque: ['larmes', null, null], haut: null, bas: ['short', '#e2b8b4', null], chaussures: null },
  { groupe: 'LE ROSTER', nom: 'CHOPPER', cheveux: ['chauve', null], masque: ['groin', null, null], haut: null, veste: ['harnais', null, null], bas: ['cargo', '#4a4e58', '#2a2e36'], chaussures: ['rangers', null, null] },
  { groupe: 'LE ROSTER', nom: 'YOSHI', chapeau: ['capuche_dino', null, null], haut: ['peluche', '#4ac03a', '#f4f2e8'], bas: null, chaussures: ['geantes', '#e8702a', '#e8702a'] },
  { groupe: 'LE ROSTER', nom: '2HOLLIS', cheveux: ['long_lisse', '#e8d8a8'], lunettes: ['wayfarer', null, null], haut: null, bas: ['jean', '#1e1e24', null], accessoire: ['chaine', null, null], chaussures: ['rangers', '#16161a', null] },
  { groupe: 'LE ROSTER', nom: 'CYBERLEEK', cheveux: ['poireau', '#4ab83a'], lunettes: ['visiere', '#1a1a22', '#35e0ff'], haut: ['combi_cyber', '#2a5ad0', '#1a1a22'], bas: null, chaussures: ['bottes_hautes', '#2a5ad0', '#1a1a22'] },
  { groupe: 'LE ROSTER', nom: 'MAMIE TRAYETTE', cheveux: ['chignon', '#c8c8cc'], lunettes: ['rondes', null, null], haut: ['tshirt', '#5a6a3a', '#3a4426'], veste: ['camo', null, null], bas: ['treillis', null, null], chaussures: ['rangers', null, null] },
  { groupe: 'LE ROSTER', nom: 'YUKI', chapeau: ['capuche_loup', '#e8eaee', '#c8302a'], haut: ['peluche', '#e8eaee', '#ffffff'], bas: null, chaussures: ['geantes', '#e8eaee', '#c8302a'] },
  { groupe: 'LE ROSTER', nom: 'JINGLE BELLS', masque: ['casque_spartiate', '#c8302a', '#5df08a'], haut: ['combi_noire', '#2a2c34', null], veste: ['cuirasse', '#c8302a', '#2a8a4a'], bas: null, chaussures: ['bottes_hautes', '#2a8a4a', null] },
  { groupe: 'LE ROSTER', nom: 'GARDIEN DE LA FRICADELLE', cheveux: ['plaque', '#1e1a18'], haut: ['gardien', '#f2f4f8', '#e8a94a'], bas: ['gardien', '#f2f4f8', '#e8a94a'], chaussures: ['bottes_hautes', '#f2f4f8', null] },
  { groupe: 'ANIMÉ', nom: 'GOKU', cheveux: ['combattant', '#16141a'], haut: ['gi', '#ff8a1a', '#2a4ab0'], bas: ['gi', '#ff8a1a', null], chaussures: ['bottes_combat', '#2a4ab0', '#d8302a'] },
  { groupe: 'ANIMÉ', nom: 'SUPER GUERRIER DORÉ', cheveux: ['super', '#ffd83a'], haut: ['gi', '#ff8a1a', '#2a4ab0'], bas: ['gi', '#ff8a1a', null], chaussures: ['bottes_combat', '#2a4ab0', '#d8302a'] },
  { groupe: 'ANIMÉ', nom: 'LUFFY', cheveux: ['rebelle', '#16141a'], chapeau: ['paille', '#e8c870', '#c8302a'], haut: null, veste: ['gilet_pirate', '#d8263a', null], bas: ['bermuda', '#3a6ad0', '#f2c81a'], chaussures: ['sandales', '#6a4024', null] },
  { groupe: 'ANIMÉ', nom: 'GOJO', cheveux: ['rebelle', '#eef2f8'], bandeau: ['bandeau_yeux', null, null], haut: ['gakuran', '#1e2238', '#e8b830'], bas: ['costume', '#1e2238', null], chaussures: ['derbies', '#16161a', null] },
  { groupe: 'ANIMÉ', nom: 'KAKASHI', cheveux: ['pics', '#d8dce4'], masque: ['kakashi', '#2a3048', null], bandeau: ['plaque', '#1e2a48', null], haut: ['tactique', '#2a3048', '#3a4258'], veste: ['gilet_ninja', null, null], bas: ['ninja', '#2a3048', '#2a3048'], chaussures: ['sandales', '#1e2a48', null] },
  { groupe: 'ANIMÉ', nom: 'GON', cheveux: ['pics', '#16141a'], haut: ['chasseur', null, null], bas: ['short', '#2a8a4a', null], chaussures: ['montantes', '#2a8a4a', '#f2f2f4'] },
  { groupe: 'SCIENCE-FICTION', nom: 'SUPER-SOLDAT', masque: ['casque_spartiate', null, null], haut: ['combi_noire', null, null], veste: ['cuirasse', '#5a7a3a', '#2a2c34'], bas: null, chaussures: ['bottes_hautes', '#5a7a3a', null] },
  { groupe: 'SCIENCE-FICTION', nom: 'CHASSEUR DE PRIMES', masque: ['casque_t', null, null], haut: ['combi_noire', '#4a4038', '#6a5a48'], veste: ['cuirasse', '#b8bec8', '#4a4038'], accessoire: ['jetpack', null, null], bas: null, chaussures: ['bottes_hautes', '#6a5a48', null] },
  { groupe: 'SCIENCE-FICTION', nom: 'SEIGNEUR NOIR', masque: ['casque_sombre', null, null], haut: ['combi_noire', '#16161c', '#3a3a44'], veste: null, accessoire: ['cape', '#16161c', '#2a2a30'], bas: null, chaussures: ['bottes_hautes', '#16161c', null] },
  { groupe: 'SCIENCE-FICTION', nom: 'EDGERUNNER', cheveux: ['undercut', '#2a2a30'], lunettes: ['visiere', '#2a2f3a', '#35e0ff'], haut: ['tshirt', '#1e1e24', '#35e0ff'], veste: ['edgerunner', null, null], bas: ['techpant', '#24262e', '#35e0ff'], chaussures: ['montantes', '#1e1e24', '#35e0ff'] },
  { groupe: 'SCIENCE-FICTION', nom: 'CAPITAINE', cheveux: ['raie', '#3a2414'], haut: ['capitaine', null, null], bas: ['costume', '#1e1e24', null], chaussures: ['bottes_hautes', '#1e1e24', null] },
  { groupe: 'SCIENCE-FICTION', nom: 'HABITANT DE L\'ABRI', haut: ['abri', null, null], bas: null, chaussures: ['rangers', '#3a2d24', null] },
  { groupe: 'JEU VIDÉO', nom: 'MARIO', cheveux: ['court', '#3a2414'], chapeau: ['casquette', '#d8263a', '#d8263a'], pilosite: ['moustache_plombier', '#2a1c12', null], haut: ['chemise', '#d8263a', '#d8263a'], veste: ['salopette', '#2a4ad0', null], accessoire: ['gants_blancs', null, null], chaussures: ['geantes', '#6a4024', '#6a4024'] },
  { groupe: 'JEU VIDÉO', nom: 'LUIGI', cheveux: ['court', '#3a2414'], chapeau: ['casquette', '#2a9a3a', '#2a9a3a'], pilosite: ['moustache_plombier', '#2a1c12', null], haut: ['chemise', '#2a9a3a', '#2a9a3a'], veste: ['salopette', '#2a3aa0', null], accessoire: ['gants_blancs', null, null], chaussures: ['geantes', '#6a4024', '#6a4024'] },
  { groupe: 'JEU VIDÉO', nom: 'LINK', cheveux: ['mi_long', '#e8c860'], chapeau: ['bonnet_pointu', null, null], haut: ['tunique', null, null], bas: ['collant', null, null], chaussures: ['bottes_cuir', null, null] },
  { groupe: 'JEU VIDÉO', nom: 'CLOUD', cheveux: ['pics', '#f0d870'], haut: ['soldat', null, null], bas: ['baggy', '#2a2e4a', null], chaussures: ['rangers', '#4a2c14', null] },
  { groupe: 'JEU VIDÉO', nom: 'KRATOS', cheveux: ['chauve', null], pilosite: ['bouc', '#16141a', null], masque: ['peinture_guerre', null, null], haut: ['spartiate', null, null], bas: ['pagne', null, null], chaussures: ['sandales', '#6a4024', null] },
  { groupe: 'JEU VIDÉO', nom: 'GERALT', cheveux: ['queue', '#e8eaee'], haut: ['tactique', '#2a2622', '#3a342e'], veste: ['sorceleur', null, null], bas: ['jean', '#2a2622', null], chaussures: ['bottes_cuir', '#2a2622', '#3a342e'] },
  { groupe: 'JEU VIDÉO', nom: 'MIKU', cheveux: ['couettes_longues', '#35c8c0'], haut: ['chanteuse', null, null], bas: ['jupe', '#2a2a30', '#35c8c0'], chaussures: ['cuissardes', null, null] },
  { groupe: 'JEU VIDÉO', nom: 'HOMME-ARAIGNÉE', masque: ['masque_araignee', null, null], haut: ['araignee', null, null], bas: null, chaussures: null },
  { groupe: 'JEU VIDÉO', nom: 'HÉRISSON BLEU', cheveux: ['pics', '#2a5ae0'], haut: ['peluche', '#2a5ae0', '#f2c890'], accessoire: ['gants_blancs', null, null], bas: null, chaussures: ['geantes', '#d8263a', '#f4f4f6'] },
  { groupe: 'JEU VIDÉO', nom: 'TUEUR EN COSTUME', cheveux: ['chauve', null], haut: ['chemise_cravate', '#f2f2f4', '#c8302a'], veste: ['costume', '#16161c', '#16161c'], bas: ['costume', '#16161c', null], chaussures: ['derbies', '#16161a', null] },
  { groupe: 'JEU VIDÉO', nom: 'MERCENAIRE MASQUÉ', masque: ['hockey', null, null], haut: ['tactique', '#3a3a32', '#4a4a40'], bas: ['treillis', null, null], chaussures: ['rangers', null, null] },
  { groupe: 'STYLES DU CLUB', nom: 'CLUB', haut: ['maillot', '#2a6ad0', '#ffd83a'], veste: null, bas: ['short', '#f2f2f4', null], chaussures: ['baskets', null, null] },
  { groupe: 'STYLES DU CLUB', nom: 'STREET', haut: ['sweat', '#2a2a30', '#e8e8ec'], veste: ['doudoune', '#e8622a', null], bas: ['baggy', '#4a6aa8', null], chaussures: ['montantes', null, null] },
  { groupe: 'STYLES DU CLUB', nom: 'TECHWEAR', haut: ['techwear', '#1e2028', '#c8ff3a'], veste: null, bas: ['techpant', '#24262e', '#c8ff3a'], chaussures: ['rangers', null, null] },
  { groupe: 'STYLES DU CLUB', nom: 'VARSITY', haut: ['tshirt', '#f2f2f4', '#7a1a2a'], veste: ['teddy', '#7a1a2a', '#f2ead8'], bas: ['jean', '#2a3a6a', null], chaussures: ['baskets', null, null] },
  { groupe: 'STYLES DU CLUB', nom: 'VACANCES', haut: ['hawai', '#1aa89a', '#ff7a8a'], veste: null, bas: ['short', '#d8c39a', null], chaussures: ['baskets', '#f2f2f4', '#1aa89a'] },
  { groupe: 'STYLES DU CLUB', nom: 'DÉTECTIVE', haut: ['chemise', '#f2f2f4', '#3a6fd0'], veste: ['trench', '#c8a46a', '#5a4024'], bas: ['costume', '#2a3048', null], chaussures: ['derbies', null, null] },
  { groupe: 'STYLES DU CLUB', nom: 'RIDER', haut: ['tshirt', '#1e1e24', '#d63a3a'], veste: ['perfecto', '#1e1e24', null], bas: ['jean', '#1e2430', null], chaussures: ['rangers', null, null] },
  { groupe: 'STYLES DU CLUB', nom: 'SPORTIF', haut: ['tshirt', '#f2f2f4', '#2a4ab0'], veste: ['survetement', '#2a4ab0', '#f2f2f4'], bas: ['jogging', '#2a4ab0', '#f2f2f4'], chaussures: ['baskets', null, null] },
];
// Ce qu'un PNJ porte et qu'on ne choisit jamais à la création
const CACHES = { masque: ['neegy'], chaussures: ['neegy'] };
const libre = (cat, id, deb) => PIECES[cat][id].d || deb.has(cat + ':' + id);

// partie.heros = { nom, apparence, stats, pointsLibres } ; fini(partie) à la fin
export function creerHeros(partie, fini, { retour, edition, finTexte, onglet: ongletDepart } = {}) {
  const deb = vetementsDebloques();
  const app = structuredClone(partie.heros ? partie.heros.apparence : APPARENCE_DEFAUT);
  let nom = partie.heros ? partie.heros.nom : '';
  // le disque : null = celui du versus ; un id de disque ; 'perso' = le dessin
  let disque = partie.heros ? partie.heros.disque ?? null : null;
  let disquePerso = partie.heros ? partie.heros.disquePerso ?? null : null;
  let onglet = ONGLETS.some(o => o.id === ongletDepart) ? ongletDepart : 'identite', etape = edition ? 'apparence' : 'apparence';
  const stats = partie.heros ? { ...partie.heros.stats } : { vitesse: 0, attaque: 0, cadence: 0, portee: 0, sante: 0 };
  let face = 1;

  const e = ecran(`
    <div class="hRangee"><div class="hTitre">${edition ? 'GARDE-ROBE' : 'TON HÉROS'}<small>${edition ? 'CHANGE DE STYLE QUAND TU VEUX' : 'MODE HISTOIRE · CRÉATION'}</small></div></div>
    <div class="hCreation">
      <div class="hScene"><canvas></canvas><div class="tourner"><button class="hBtn petit" data-t="-1">◀</button><button class="hBtn petit" data-t="1">▶</button></div></div>
      <div style="display:flex;flex-direction:column;gap:1.4cqh;min-height:0">
        <div class="hOnglets"></div>
        <div class="hCarte sombre corps" style="flex:1;min-height:0;display:flex;flex-direction:column;gap:1.2cqh;overflow:hidden"></div>
      </div>
    </div>
    <div class="hPied"><span class="hAide"></span><span style="flex:1"></span><button class="hBtn retour">RETOUR</button><button class="hBtn jaune suite"></button></div>`);
  const scene = e.querySelector('.hScene canvas'), g = scene.getContext('2d');
  const corps = e.querySelector('.corps'), onglets = e.querySelector('.hOnglets');
  const suite = e.querySelector('.suite'), aide = e.querySelector('.hAide');
  e.querySelectorAll('.tourner button').forEach(b => b.onclick = () => { face = +b.dataset.t; sfx('move'); });
  e.querySelector('.retour').onclick = () => {
    if (etape === 'stats') { etape = 'apparence'; rendre(); return; }
    sfx('select'); fermerEcrans(); if (retour) retour();
  };

  // ---- l'aperçu animé : la vraie animation d'attente, cuite après coup ------
  let H = null, cleH = '', minuteur = null, anim = 0;
  function rebatir() {
    clearTimeout(minuteur);
    minuteur = setTimeout(() => { const c = JSON.stringify(app); if (c !== cleH) { cleH = c; H = persoHeros(structuredClone(app)); } }, 260);
  }
  function boucle(t) {
    if (!e.isConnected) return;
    const r = scene.getBoundingClientRect();
    if (scene.width !== Math.round(r.width) || scene.height !== Math.round(r.height)) { scene.width = Math.round(r.width); scene.height = Math.round(r.height); }
    const W = scene.width, Hh = scene.height;
    const d = g.createLinearGradient(0, 0, 0, Hh); d.addColorStop(0, '#1e2a48'); d.addColorStop(.7, '#0d1222'); d.addColorStop(1, '#070a14');
    g.fillStyle = d; g.fillRect(0, 0, W, Hh);
    // le socle lumineux
    g.fillStyle = 'rgba(53,224,255,.16)'; g.beginPath(); g.ellipse(W / 2, Hh * .84, W * .32, Hh * .045, 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = 'rgba(53,224,255,.6)'; g.lineWidth = 2; g.stroke();
    const k = Math.max(1, Math.floor(Math.min(W / 80, Hh * .78 / 80)));
    g.imageSmoothingEnabled = false;
    g.save(); g.translate(Math.round(W / 2), Math.round(Hh * .84)); if (face < 0) g.scale(-1, 1);
    const voulu = JSON.stringify(app);
    if (H && cleH === voulu && H.D.images.attente) {
      const n = H.D.images.attente.length, i = Math.floor(t / 1000 / H.D.anims.attente.duree * n) % n;
      const im = H.image('attente', i);
      g.drawImage(im, -(H.OX + 32) * k, -(H.OY + 80) * k, im.width * k, im.height * k);
    } else {
      const c = apercu(app);
      g.drawImage(c, -32 * k, -80 * k, 64 * k, 80 * k);
    }
    g.restore();
    // l'onglet DISQUE : le disque choisi flotte à côté du héros
    if (onglet === 'disque' && etape === 'apparence') {
      const rr = 9 * k, dx = W / 2 + face * 30 * k, dy = Hh * .84 - 44 * k + Math.sin(t / 400) * 2 * k;
      g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(dx, Hh * .84, rr * .9, rr * .25, 0, 0, Math.PI * 2); g.fill();
      try { dessinerDisqueHeros(g, dx, dy, rr, choixDisque({ disque, disquePerso }), t / 1000 * 6); } catch (err) { }
    }
    anim = requestAnimationFrame(boucle);
  }
  anim = requestAnimationFrame(boucle);

  function changer() { rebatir(); sauvegarder(); }
  function sauvegarder() {
    partie.heros = { nom: nom.trim() || 'HÉROS', apparence: structuredClone(app), stats: { ...stats }, pointsLibres: POINTS_DEPART - Object.values(stats).reduce((a, b) => a + b, 0), disque, disquePerso };
    sauver(partie);
  }

  // ---- une rangée de pastilles de couleur ---------------------------------
  function rangeeCouleurs(titre, liste, actuelle, poser, avecAucun = false) {
    const r = el('div', 'hRangee');
    r.appendChild(el('span', 'hEtiquette', titre));
    const box = el('div', 'hCouleurs');
    if (avecAucun) { const a = el('div', 'hPastille' + (!actuelle ? ' on' : ''), ''); a.title = 'Aucun'; a.style.background = 'repeating-linear-gradient(45deg,#fff 0 4px,#c8302a 4px 6px)'; a.onclick = () => { poser(null); rendre(); }; box.appendChild(a); }
    for (const c of liste) {
      const p = el('div', 'hPastille' + (actuelle === c ? ' on' : ''));
      p.style.background = c; p.onclick = () => { sfx('move'); poser(c); changer(); rendre(); };
      box.appendChild(p);
    }
    const lib = el('div', 'hPastille libre' + (actuelle && !liste.includes(actuelle) ? ' on' : ''));
    lib.title = 'Couleur libre';
    lib.onclick = ev => {
      const rb = e.getBoundingClientRect(), rl = lib.getBoundingClientRect();
      palette(e, actuelle || liste[0], (c, enCours) => { poser(c); if (enCours) rebatir(); else { changer(); rendre(); } },
        Math.min(rl.left - rb.left, rb.width * .66), Math.min(rl.bottom - rb.top + 6, rb.height * .5));
      ev.stopPropagation();
    };
    box.appendChild(lib);
    r.appendChild(box);
    return r;
  }

  // ---- la grille des pièces d'une catégorie -----------------------------
  function grille(cat) {
    const liste = el('div', 'hChoixListe');
    const cur = app[cat];
    if (SANS.has(cat)) {
      const v = el('div', 'hVignette aucun' + (!cur ? ' on' : ''), 'AUCUN');
      if (TETE.has(cat)) v.style.aspectRatio = '1';
      v.onclick = () => { sfx('move'); app[cat] = null; changer(); rendre(); };
      liste.appendChild(v);
    }
    for (const [id, p] of Object.entries(PIECES[cat])) {
      if ((CACHES[cat] || []).includes(id)) continue;
      if (cat === 'cheveux' && id === 'chauve') continue;
      const ok = libre(cat, id, deb);
      const essai = { ...app, [cat]: [id, cur && cur[0] !== id ? cur[1] || null : (cur ? cur[1] : null), cur ? cur[2] : null] };
      if (cat === 'cheveux') essai.chapeau = null;
      const v = el('div', 'hVignette' + (cur && cur[0] === id ? ' on' : '') + (ok ? '' : ' verrou'));
      v.title = p.nom + (ok ? '' : ' — à débloquer en jouant');
      v.appendChild(vignette(apercu(essai), cat)); if (TETE.has(cat)) v.style.aspectRatio = '1';
      v.appendChild(el('div', 'nomV', echapper(p.nom)));
      v.onclick = () => {
        if (!ok) { sfx('deny'); return; }
        sfx('move');
        app[cat] = [id, cur ? cur[1] : null, cur ? cur[2] : null];
        changer(); rendre();
      };
      liste.appendChild(v);
    }
    // Boule à zéro en premier pour les coiffures
    if (cat === 'cheveux') {
      const v = el('div', 'hVignette' + (cur && cur[0] === 'chauve' ? ' on' : ''));
      v.appendChild(vignette(apercu({ ...app, cheveux: ['chauve'], chapeau: null }), 'cheveux')); v.style.aspectRatio = '1';
      v.appendChild(el('div', 'nomV', 'Boule à zéro'));
      v.onclick = () => { sfx('move'); app.cheveux = ['chauve', cur ? cur[1] : null, null]; changer(); rendre(); };
      liste.prepend(v);
    }
    return liste;
  }
  function couleursPiece(cat) {
    const v = app[cat], p = v && PIECES[cat][v[0]];
    const box = el('div', '', '');
    box.style.cssText = 'display:flex;flex-direction:column;gap:.8cqh';
    if (!p) return box;
    const c1 = v[1] || p.c[0], c2 = v[2] || p.c[1];
    if (cat === 'cheveux') {
      box.appendChild(rangeeCouleurs('COULEUR', [...NATURELLES, ...FANTAISIE.slice(0, 6)], c1, c => { v[1] = c; }));
      box.appendChild(rangeeCouleurs('DÉGRADÉ', [...FANTAISIE, '#ffffff'], v[2], c => { v[2] = c; changer(); }, true));
      return box;
    }
    const nom = cat === 'lunettes' ? 'MONTURE' : 'COULEUR 1';
    box.appendChild(rangeeCouleurs(nom, VETEMENTS, c1, c => { v[1] = c; }));
    if (cat !== 'pilosite') box.appendChild(rangeeCouleurs(cat === 'lunettes' ? 'VERRES' : 'COULEUR 2', VETEMENTS, c2, c => { v[2] = c; }));
    return box;
  }

  function rendre() {
    e.querySelectorAll('.hPalette').forEach(p => p.remove());
    corps.innerHTML = ''; onglets.innerHTML = '';
    if (etape === 'stats') return rendreStats();
    for (const o of ONGLETS) {
      const b = el('button', 'hOnglet' + (o.id === onglet ? ' on' : ''), o.nom);
      b.onclick = () => { sfx('move'); onglet = o.id; rendre(); };
      onglets.appendChild(b);
    }
    const o = ONGLETS.find(x => x.id === onglet);
    if (o.id === 'identite') {
      const r = el('div', 'hRangee'); r.appendChild(el('span', 'hEtiquette', 'NOM'));
      const champ = el('input', 'hChamp'); champ.maxLength = 14; champ.value = nom; champ.placeholder = 'Ton nom';
      champ.oninput = () => { nom = champ.value.toUpperCase(); champ.value = nom; sauvegarder(); majSuite(); };
      r.appendChild(champ); corps.appendChild(r);
      corps.appendChild(rangeeCouleurs('PEAU', Object.values(PEAUX), app.peau, c => { app.peau = c; delete app.peauPerso; }));
      corps.appendChild(rangeeCouleurs('YEUX', YEUX, app.yeux, c => { app.yeux = c; }));
      const n = el('div', 'hAide', 'Un seul gabarit, celui des champions du club. Toutes les couleurs sont libres : la pastille arc-en-ciel ouvre la palette.');
      corps.appendChild(n);
      setTimeout(() => champ.focus(), 50);
    } else if (o.id === 'ensembles') {
      corps.appendChild(el('div', 'hAide', 'Une tenue complète en un clic. Tu peux tout retoucher ensuite dans les autres onglets. 🔒 = une pièce à débloquer en jouant.'));
      const gr = el('div', 'hGrille ensembles');
      // tout ce qu'un ensemble remplace ; la coiffure et la peau seulement s'il en donne
      const PORTE = ['haut', 'veste', 'bas', 'chaussures', 'accessoire', 'chapeau', 'masque', 'lunettes', 'bandeau', 'pilosite'];
      // une peau de costume (si un ensemble en donne une) : la vraie peau revient à l'ensemble suivant
      const enfiler = (cible, en, vrai) => {
        for (const k of PORTE) cible[k] = en[k] ? [...en[k]] : null;
        if (en.cheveux) cible.cheveux = [en.cheveux[0], en.cheveux[1] || null, null];
        if (en.peau) { if (vrai && !cible.peauPerso) cible.peauPerso = cible.peau; cible.peau = en.peau; }
        else if (cible.peauPerso) { cible.peau = cible.peauPerso; if (vrai) delete cible.peauPerso; }
        return cible;
      };
      let groupe = null;
      for (const en of ENSEMBLES) {
        if (en.groupe !== groupe) { groupe = en.groupe; gr.appendChild(el('div', 'hGroupeEns', groupe)); }
        const ok = [...PORTE, 'cheveux'].filter(c => en[c]).every(c => PIECES[c] && PIECES[c][en[c][0]] && libre(c, en[c][0], deb));
        const b = el('button', 'hVignette ensemble' + (ok ? '' : ' verrou'));
        const c = apercu(enfiler({ ...app }, en)); c.style.imageRendering = 'pixelated';
        b.appendChild(c); b.appendChild(el('span', '', (ok ? '' : '🔒 ') + en.nom));
        b.title = en.nom;
        b.disabled = !ok;
        b.onclick = () => { enfiler(app, en, true); sfx('select'); sauvegarder(); rebatir(); };
        gr.appendChild(b);
      }
      corps.appendChild(gr);
    } else if (o.id === 'disque') {
      rendreDisques();
    } else if (o.cats) {
      // le visage : quatre familles dans le même onglet
      let sous = corps.dataset.sous && o.cats.includes(corps.dataset.sous) ? corps.dataset.sous : o.cats[0];
      const r = el('div', 'hOnglets');
      for (const c of o.cats) { const b = el('button', 'hOnglet' + (c === sous ? ' on' : ''), NOMS_CAT[c]); b.onclick = () => { corps.dataset.sous = c; rendre(); }; r.appendChild(b); }
      corps.appendChild(r);
      corps.appendChild(grille(sous));
      corps.appendChild(couleursPiece(sous));
    } else {
      corps.appendChild(grille(o.cat));
      corps.appendChild(couleursPiece(o.cat));
      if (o.cat === 'veste') corps.prepend(el('div', 'hAide', 'La veste se porte PAR-DESSUS le haut : t-shirt + blouson, chemise + gilet…'));
      if (['haut', 'veste', 'bas'].includes(o.cat)) corps.appendChild(el('div', 'hAide', '🔒 Les modèles grisés se débloquent en jouant (ils sont partagés entre tes sauvegardes).'));
    }
    majSuite();
  }
  // ---- l'onglet DISQUE : les disques du jeu qui tournent, et le sien dessiné ----
  function ouvrirEditeur() {
    sfx('select');
    editeurDisque(e, disquePerso, {
      palette,
      fini: res => {
        if (res === undefined) return;
        disquePerso = res; disque = 'perso';
        sauvegarder(); rendre();
      },
    });
  }
  function rendreDisques() {
    corps.appendChild(el('div', 'hAide', 'Le disque que ton héros lance dans l\'histoire. Ceux de ta collection du versus, trois offerts, ou le tien, dessiné au pixel.'));
    const gr = el('div', 'hGrille hDisques');
    const tourne = [];
    const choisi = choixDisque({ disque, disquePerso });
    function carte(choix, nom, on, ok, titre) {
      const b = el('button', 'hDisqueCarte' + (on ? ' on' : '') + (ok ? '' : ' verrou'));
      const cv = document.createElement('canvas'); cv.width = cv.height = 96;
      b.appendChild(cv); b.appendChild(el('span', 'nomD', (ok ? '' : '🔒 ') + echapper(nom)));
      if (titre) b.title = titre;
      tourne.push({ cv, choix, r: 44 });
      gr.appendChild(b);
      return b;
    }
    // le sien : dessiné (on le choisit, on le retouche) ou à dessiner
    if (estPerso(disquePerso)) {
      const b = carte(disquePerso, 'MON DISQUE', disque === 'perso', true);
      b.classList.add('perso');
      b.onclick = () => { sfx('move'); disque = 'perso'; sauvegarder(); rendre(); };
      const m = el('button', 'hBtn petit jaune modif', '✏ MODIFIER');
      m.onclick = ev => { ev.stopPropagation(); ouvrirEditeur(); };
      b.appendChild(m);
    } else {
      const b = el('button', 'hDisqueCarte dessiner', '<i>✏</i><span class="nomD">DESSINER MON DISQUE</span>');
      b.onclick = ouvrirEditeur;
      gr.appendChild(b);
    }
    // celui du versus (le comportement d'avant)
    const v = carte(null, 'COMME EN VERSUS', !choisi, true, 'Le disque choisi dans le menu du versus');
    v.onclick = () => { sfx('move'); disque = null; sauvegarder(); rendre(); };
    for (const s of DISC_SKINS) {
      const ok = disqueLibre(s);
      const b = carte(s.id, s.name + (DISQUES_OFFERTS.includes(s.id) ? ' ★' : ''), choisi === s.id, ok,
        ok ? (DISQUES_OFFERTS.includes(s.id) ? 'Offert en mode histoire' : '') : (s.aide || 'À débloquer dans le jeu (boutique du versus)'));
      b.onclick = () => {
        if (!ok) { sfx('deny'); return; }
        sfx('move'); disque = s.id; sauvegarder(); rendre();
      };
    }
    corps.appendChild(gr);
    corps.appendChild(el('div', 'hAide', '★ = offert en mode histoire · 🔒 = à débloquer dans le versus'));
    fairetourner(tourne, gr);
  }

  function majSuite() {
    suite.textContent = etape === 'stats' ? (edition ? 'TERMINER' : finTexte || 'COMMENCER L\'HISTOIRE ▶') : (edition ? 'TERMINER' : 'STATISTIQUES ▶');
    aide.innerHTML = etape === 'stats' ? '' : 'Sauvegarde automatique à chaque changement';
    const reste = POINTS_DEPART - Object.values(stats).reduce((a, b) => a + b, 0);
    suite.disabled = (etape === 'apparence' && !nom.trim()) || (etape === 'stats' && reste > 0);
  }
  function rendreStats() {
    const reste = POINTS_DEPART - Object.values(stats).reduce((a, b) => a + b, 0);
    corps.appendChild(el('div', 'hRangee', `<b style="font:900 3cqh 'Archivo Black'">STATISTIQUES</b><span style="flex:1"></span><b style="font:700 2.4cqh 'Chakra Petch';color:${reste ? '#ffd83a' : '#5df08a'}">${reste} POINT${reste > 1 ? 'S' : ''} À PLACER</b>`));
    corps.appendChild(el('div', 'hAide', 'Répartis 10 points. Ils sont fixés pour l\'aventure : seul un jeton de remise à zéro (rare) permettra de les redistribuer. Les armures et les bonus s\'y ajoutent.'));
    for (const [k, s] of Object.entries(STATS)) {
      const r = el('div', 'hStat');
      const cases = Array.from({ length: POINTS_MAX_PAR_STAT }, (_, i) => `<i class="${i < stats[k] ? 'p' : ''}"></i>`).join('');
      r.innerHTML = `<span class="ico">${s.icone}</span><span>${s.nom.toUpperCase()}<small>${s.desc}</small></span><div class="cases">${cases}</div><button ${stats[k] <= 0 ? 'disabled' : ''}>−</button><button ${reste <= 0 || stats[k] >= POINTS_MAX_PAR_STAT ? 'disabled' : ''}>+</button>`;
      const [moins, plus] = r.querySelectorAll('button');
      moins.onclick = () => { stats[k]--; sfx('move'); sauvegarder(); rendre(); };
      plus.onclick = () => { stats[k]++; sfx('select'); sauvegarder(); rendre(); };
      corps.appendChild(r);
    }
    majSuite();
  }
  suite.onclick = () => {
    if (suite.disabled) return;
    sfx('select');
    if (etape === 'apparence' && !edition) { etape = 'stats'; rendre(); return; }
    sauvegarder();
    cancelAnimationFrame(anim);
    fermerEcrans();
    fini(partie);
  };
  rebatir();
  rendre();
}
