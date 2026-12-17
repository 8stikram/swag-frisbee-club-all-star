import { $, showScreen, curScreen } from '../core/dom.js';
import { G, Mouse, initMatch } from '../game/state.js';
import { DIFFS } from '../core/constants.js';
import { CHARS, ROSTER } from '../data/characters.js';
import { SPECIALS } from '../data/specials.js';
import { DISC_SKINS, getSkinId, setSkinId, drawSkinDisc, getFavSkin, setFavSkin, skinDebloque, randomSkinId } from '../data/skins.js';
import { MAPS, setMapId, mapDebloquee, nomAffiche, aDeuxNoms, basculerNom, getMapId } from '../data/maps.js';
import { getKey } from '../data/keymap.js';
import { MUSIC_TRACKS, getTrackId } from '../data/music.js';
import { sfx, playTrack, stopTrack, duckMusic } from '../audio/audio.js';
import { addPopup } from '../game/fx.js';
import { requestLock } from '../game/input.js';
import { refreshKeysUI } from './keybind-ui.js';
import { CHAPITRES, nbChapitresFaits, chapitreFait, tutoDejaPropose, marquerTutoPropose } from '../data/apprentissage.js';
import { lancerEntrainement } from './training.js';
import { lancerChapitre } from './tutoriel.js';
import { skinActif } from '../data/skins-perso.js';
import { ouvrirPanneauSkins, brancherSkins } from './skins-ui.js';
import { ouvrirEnLigne } from './online-ui.js';
import { ouvrirCasino } from '../casino/casino.js';
import { ouvrirInventaire } from './inventaire-ui.js';
import {
  annoncerPause, annoncerAbandon, quandPause, quandAbandon, arreterPartieReseau,
  demanderRevanche, demanderChangementPerso, quandRevanche, quandChangementPerso,
  Partie, annoncerIdentite, remplacerInviteParIA, quandDeconnexionEnMatch,
  annoncerVoteTerrain, quandVoteTerrain, quandResultatVote,
  Pret, annoncerPret, quandPretAdversaire, oublierPrets,
  relancerMemeMatch, preparerNouveauxChoix
} from '../reseau/partie.js';
import { fermer as fermerLiaison } from '../reseau/connexion.js';
import { Compte } from '../reseau/compte.js';
import { Rendu } from '../core/rendu.js';
import { portraitHD } from '../render/hd/persos-hd.js';
import { quandChoixFinal, adversairePartiEnFin } from './fin-de-match.js';

let selCharPlayer = 'naruto', selCharCPU = 'leon', diffIdx = 1;
let modeJ2J = false;
// Vrai quand les ecrans de choix preparent un match en ligne plutot qu'un match
// local : le bouton final ouvre alors l'arene au lieu de lancer la partie.
let modeEnLigne = false;
let adminMode = false;

export function isAdminMode() { return adminMode; }
export function setAdminMode(v) { adminMode = v; G.adminMode = v; $('admin-panel').classList.toggle('visible', v); }

/* ---------- outils de dessin ---------- */
// ck à null : on garde le gabarit du canvas mais on ne dessine rien. C'est ce
// qui masque un camp tiré au sort — le « ? » posé par-dessus est translucide,
// il ne suffisait pas à cacher la silhouette.
function drawSprite(canvasEl, ck, scale) {
  // Le portrait porte le skin choisi pour ce personnage, pas sa tenue d'origine.
  const base = CHARS[ck || ROSTER[0]];
  const sk = ck ? skinActif(ck) : null;
  // Son dessin HD (64×80, même rapport que le 16×20) à un facteur entier :
  // net, sans pixel de travers. Le 16×20 reste en secours.
  const hd = portraitHD(ck || ROSTER[0], sk);
  if (hd) {
    const f = Math.max(1, Math.round(scale / 4));
    canvasEl.width = 64 * f; canvasEl.height = 80 * f;
    const c = canvasEl.getContext('2d');
    c.clearRect(0, 0, canvasEl.width, canvasEl.height);
    if (!ck) return;
    c.imageSmoothingEnabled = false;
    c.drawImage(hd, 0, 0, canvasEl.width, canvasEl.height);
    return;
  }
  const src = (sk && base.skins && base.skins[sk] && base.skins[sk].idle) || base.frames.idle;
  canvasEl.width = src.width * scale;
  canvasEl.height = src.height * scale;
  const c = canvasEl.getContext('2d');
  c.clearRect(0, 0, canvasEl.width, canvasEl.height);
  if (!ck) return;
  c.imageSmoothingEnabled = false;
  c.drawImage(src, 0, 0, canvasEl.width, canvasEl.height);
}

// Éclaircit une couleur vers le blanc pour que le noir des contours reste lisible dessus.
function pale(hex, w) {
  const n = parseInt(hex.slice(1), 16);
  const m = v => Math.round(v + (255 - v) * w);
  return `rgb(${m((n >> 16) & 255)},${m((n >> 8) & 255)},${m(n & 255)})`;
}

// Remplit les filigranes déclarés en HTML via data-wm.
function buildWatermarks() {
  document.querySelectorAll('.watermark[data-wm]').forEach(el => {
    const txt = (el.dataset.wm + ' ').repeat(3);
    el.innerHTML = Array.from({ length: 6 }, () => `<div class="line">${txt}</div>`).join('');
  });
}

// Chaque bouton de menu reçoit une seconde icône identique à droite : le
// libellé se retrouve centré entre les deux, sans toucher au HTML de chaque
// bouton. On enveloppe au passage le texte pour pouvoir le centrer.
function mirrorButtonIcons() {
  document.querySelectorAll('.mbtn').forEach(b => {
    const ico = b.querySelector(':scope > .ico');
    if (!ico || b.querySelectorAll(':scope > .ico').length > 1) return;
    const lbl = document.createElement('span');
    lbl.className = 'lbl';
    [...b.childNodes].forEach(n => { if (n !== ico) lbl.appendChild(n); });
    b.appendChild(lbl);
    b.appendChild(ico.cloneNode(true));
  });
}

// Bouton plein écran de l'écran titre.
(function () {
  const b = $('fsBtn');
  if (!b) return;
  b.addEventListener('click', e => {
    e.stopPropagation();
    // On met le cadre du jeu en plein écran, pas la page entière : c'est le
    // carré de jeu qu'on veut voir occuper tout l'écran.
    if (document.fullscreenElement) document.exitFullscreen();
    else $('stage').requestFullscreen().catch(() => { });
  });
  // Le grand écran est le mode de base : au tout premier clic ou première
  // touche, le jeu passe en vrai plein écran (le navigateur exige un geste).
  // Une seule fois : si le joueur en sort, on ne l'y remet pas de force.
  const premier = () => {
    removeEventListener('pointerdown', premier, true); removeEventListener('keydown', premier, true);
    if (!document.fullscreenElement && document.fullscreenEnabled) $('stage').requestFullscreen().catch(() => { });
  };
  addEventListener('pointerdown', premier, true); addEventListener('keydown', premier, true);
})();

/* ---------- écran titre ---------- */
function renderTitleHero() {
  const ck = ROSTER[(Math.random() * ROSTER.length) | 0];
  drawSprite($('titleHero'), ck, 16);
}

/* ---------- sélection des personnages ----------
   Le choix est séquentiel : 1P d'abord, puis 2P/CPU. Tant que 1P n'a pas
   validé, le côté adverse reste verrouillé, et inversement. Échap revient en
   arrière tant que le second joueur n'a pas validé. */
let turn = 1;              // 1 = au tour de 1P, 2 = au tour de 2P/CPU, 0 = terminé
let lockedP1 = false, lockedP2 = false;
let rndP1 = false, rndP2 = false;   // camp tiré au sort : masqué jusqu'au match

export function resetSelectTurn(depart) {
  turn = depart || 1; lockedP1 = lockedP2 = false; rndP1 = rndP2 = false;
  previewP1 = previewP2 = false;
}

// Rôle voulu pour le prochain match en ligne, décidé avant le choix du
// personnage. C'est lui qui dit de quel côté on choisit : héberger tient le
// camp de gauche, rejoindre celui de droite, et on picke là où l'on jouera.
let roleEnLigne = null;

export function preparerChoixEnLigne(role) {
  roleEnLigne = role;
  modeEnLigne = true; modeJ2J = false;
  if (CHARS[selCharPlayer] && CHARS[selCharPlayer].histoire) selCharPlayer = ROSTER[0];
  if (CHARS[selCharCPU] && CHARS[selCharCPU].histoire) selCharCPU = ROSTER[1];
  musiqueDeMenu();
  resetSelectTurn(role === 'invite' ? 2 : 1);
  showScreen('select'); refreshSelect();
}

// Le personnage que ce joueur vient de choisir, du côté qui est le sien.
function monPersoChoisi() {
  return roleEnLigne === 'invite' ? selCharCPU : selCharPlayer;
}

// Suis-je verrouillé sur mon champion ?
function jeSuisPret() { return roleEnLigne === 'invite' ? lockedP2 : lockedP1; }

// ---------------------------------------------------------------------------
// L'adversaire vient de verrouiller son champion.
//
// On le pose dans SON camp — celui d'en face — puis on le tamponne « PRÊT »
// comme le fait Smash : c'est le moment où l'on découvre contre qui on joue,
// et il mérite mieux qu'un changement de sprite silencieux.
// ---------------------------------------------------------------------------
function adversairePret(etape, valeur) {
  if (etape === 'terrain') { majBoutonTerrain(); return; }
  if (curScreen !== 'select') return;
  if (valeur && typeof valeur === 'string') {
    if (roleEnLigne === 'invite') selCharPlayer = valeur; else selCharCPU = valeur;
  }
  refreshSelect();
  if (!valeur) return;                       // il s'est ravisé : on efface juste
  const cote = roleEnLigne === 'invite' ? 1 : 2;
  tamponPret(cote);
  punchHero(cote);
  sfx('select');
  if (jeSuisPret()) setTimeout(versLesTerrains, 900);
}

// Le tampon « PRÊT ! » qui claque sur le portrait, à la Smash.
function tamponPret(cote) {
  const box = document.querySelectorAll('.scr-select .side .heroBox')[cote - 1];
  if (!box) return;
  box.querySelectorAll('.tamponPret').forEach(e => e.remove());
  const t = document.createElement('div');
  t.className = 'tamponPret';
  t.textContent = 'PRÊT !';
  box.appendChild(t);
}

function versLesTerrains() {
  if (curScreen !== 'select') return;
  terrainValide = false;
  showScreen('maps'); refreshMaps(); majBoutonTerrain();
}

// Ai-je verrouillé mon terrain ? Le pendant de `jeSuisPret`, côté terrains.
let terrainValide = false;

// Le bouton de lancement dit la même chose que celui des champions : combien
// de joueurs ont validé. Sans lui, valider son terrain ne produisait rien de
// visible et on ne savait pas si le clic avait été pris.
function majBoutonTerrain() {
  const b = document.querySelector('.scr-maps [data-act="startMatch"]');
  if (!b) return;
  if (!modeEnLigne) { b.classList.remove('enAttente'); b.textContent = 'LANCER LE MATCH'; return; }
  const prets = (terrainValide ? 1 : 0) + (Pret.adversaireTerrain ? 1 : 0);
  b.classList.toggle('enAttente', terrainValide && prets < 2);
  b.textContent = !terrainValide ? 'LANCER LE MATCH'
    : (prets < 2 ? 'EN ATTENTE… ' + prets + '/2' : 'PRÊTS 2/2');
}

// Quitter proprement le choix en ligne : la liaison se ferme et on revient au
// menu de l'arène. Sans ça, Échap ramenait au titre en laissant la session
// ouverte derrière — et un coup d'envoi pouvait démarrer un match depuis là.
function quitterChoixEnLigne() {
  modeEnLigne = false; roleEnLigne = null;
  terrainValide = false;
  oublierPrets();
  arreterPartieReseau(); fermerLiaison();
  ouvrirEnLigne();
}

// Disque préféré : le bouton ouvre un panneau où l'on VOIT les disques, plutôt
// que de les faire défiler à l'aveugle par leur nom.
(function () {
  const b = $('favSkin'), panel = $('skinPanel');
  if (!b || !panel) return;

  const label = () => {
    const f = getFavSkin();
    b.textContent = f ? ((DISC_SKINS.find(s => s.id === f) || {}).name || f) : 'ALÉATOIRE';
  };

  // Les vignettes du panneau, redessinées tant qu'il est ouvert. On repart de
  // zéro à chaque construction : les anciens canevas n'existent plus.
  const toilesPanneau = [];

  function buildPanel() {
    panel.innerHTML = '';
    toilesPanneau.length = 0;
    const fav = getFavSkin();
    // Case « aléatoire » en tête, puis un aperçu dessiné de chaque disque.
    const rnd = document.createElement('button');
    rnd.className = 'skinCell rnd' + (fav ? '' : ' on');
    rnd.innerHTML = '<span class="qm">?</span><em>Aléatoire</em>';
    rnd.addEventListener('click', e => { e.stopPropagation(); setFavSkin(null); sfx('select'); label(); buildPanel(); renderDisc(); });
    panel.appendChild(rnd);

    for (const s of DISC_SKINS) {
      const libre = skinDebloque(s);
      const cell = document.createElement('button');
      // Un disque encore verrouillé reste visible mais grisé et cadenassé :
      // il donne une raison de faire le tutoriel. L'infobulle dit comment.
      cell.className = 'skinCell' + (fav === s.id ? ' on' : '') + (libre ? '' : ' locked');
      if (!libre) cell.title = s.aide || 'Récompense à débloquer.';
      const cv = document.createElement('canvas');
      cv.width = cv.height = 72;
      drawSkinDisc(cv.getContext('2d'), 36, 36, 32, s.id, 0);
      // On garde de quoi redessiner : les faces sont animées, un dessin unique
      // à la construction donnerait un panneau de disques morts.
      toilesPanneau.push({ g: cv.getContext('2d'), id: s.id });
      cell.appendChild(cv);
      const em = document.createElement('em'); em.textContent = s.name;
      cell.appendChild(em);
      if (!libre) {
        const c = document.createElement('span');
        c.className = 'skinLock'; c.textContent = '🔒';
        cell.appendChild(c);
        const aide = document.createElement('span');
        aide.className = 'skinAide'; aide.textContent = s.aide || 'Récompense à débloquer.';
        cell.appendChild(aide);
      }
      cell.addEventListener('click', e => {
        e.stopPropagation();
        if (!libre) { sfx('deny'); return; }
        setFavSkin(s.id); sfx('select'); label(); buildPanel(); renderDisc();
      });
      panel.appendChild(cell);
    }
  }

  b.addEventListener('click', e => {
    e.stopPropagation();
    const ouvert = panel.classList.toggle('hidden');
    if (!ouvert) buildPanel();
    sfx('move');
  });

  // Une seule boucle pour tout le panneau, et seulement quand il est ouvert :
  // le menu n'a aucune raison de faire tourner onze canevas en fond.
  (function animerPanneau() {
    requestAnimationFrame(animerPanneau);
    // En mode allégé, les vignettes gardent le dessin fait à leur construction.
    if (Rendu.leger || panel.classList.contains('hidden') || !toilesPanneau.length) return;
    for (const t of toilesPanneau) {
      t.g.clearRect(0, 0, 72, 72);
      drawSkinDisc(t.g, 36, 36, 32, t.id, 0);
    }
  })();

  label();
})();

// « Clac » doux de validation : deux notes courtes et rondes, sans agressivité.
function clac() { sfx('select'); }

// Présélection : le clic sur une case ne fait que proposer un personnage. Rien
// n'est figé tant que le joueur n'a pas appuyé sur VALIDER sous son nom.
let previewP1 = false, previewP2 = false;

// Un clic suffit : le personnage est choisi et verrouillé dans la foulée, et
// la main passe aussitôt au camp suivant. Il n'y a plus d'étape de
// confirmation à part — on revient en arrière avec RETOUR si on s'est trompé.
function preselect(ck) {
  if (turn === 1) { selCharPlayer = ck; previewP1 = true; rndP1 = false; }
  else if (turn === 2) { selCharCPU = ck; previewP2 = true; rndP2 = false; }
  else return;
  validate(turn);
}

// Les persos du mode histoire (le héros créé, Neegy, Don Kirkito) n'existent
// que sur cette machine : l'adversaire en ligne ne saurait pas les dessiner.
const rosterJouable = () => modeEnLigne ? ROSTER.filter(ck => !(CHARS[ck] && CHARS[ck].histoire)) : ROSTER;

function preselectRandom() {
  const R = rosterJouable();
  const pick = R[(Math.random() * R.length) | 0];
  if (turn === 1) { selCharPlayer = pick; previewP1 = true; rndP1 = true; }
  else if (turn === 2) { selCharCPU = pick; previewP2 = true; rndP2 = true; }
  else return;
  validate(turn);
}

// Verrouille le choix et passe la main au camp suivant.
function validate(side) {
  // En ligne, il n'y a pas de second camp à choisir ici : l'adversaire choisit
  // le sien de son côté. On passe donc directement à la suite plutôt que
  // d'attendre une validation qui ne viendra jamais. Et on ne valide que SON
  // camp — celui d'en face n'est pas à nous.
  if (modeEnLigne) {
    const mien = roleEnLigne === 'invite' ? 2 : 1;
    if (side !== mien) return;
    if (mien === 1) { if (!previewP1 || lockedP1) return; lockedP1 = true; }
    else { if (!previewP2 || lockedP2) return; lockedP2 = true; }
    turn = 0;
    clac(); punchHero(mien);
    // On annonce son champion, et on ATTEND celui d'en face. L'écran filait
    // droit aux terrains sans se soucier de l'adversaire : on s'y retrouvait
    // à choisir un terrain pendant que l'autre cherchait encore son perso, et
    // on ne découvrait son champion qu'au coup d'envoi.
    annoncerPret('perso', monPersoChoisi(), true);
    refreshSelect();
    if (Pret.adversairePerso) versLesTerrains();
    return;
  }
  if (side === 1) { if (!previewP1 || lockedP1) return; lockedP1 = true; turn = 2; }
  else { if (!previewP2 || lockedP2) return; lockedP2 = true; turn = 0; }
  clac();
  refreshSelect();
  punchHero(side);
}

// Pose ou retire le grand « ? » par-dessus le portrait d'un côté.
function showRandomMask(i, on) {
  const box = document.querySelectorAll('.scr-select .side .heroBox')[i];
  if (!box) return;
  let m = box.querySelector('.rndMark');
  if (on && !m) { m = document.createElement('div'); m.className = 'rndMark'; m.textContent = '?'; box.appendChild(m); }
  else if (!on && m) m.remove();
}

function punchHero(side) {
  const box = document.querySelectorAll('.scr-select .side .heroBox')[side === 1 ? 0 : 1];
  if (!box) return;
  box.classList.remove('punch');
  void box.offsetWidth;              // relance l'animation
  box.classList.add('punch');
}

// Échap : le joueur en cours revient sur son choix, tant que 2P n'a pas validé.
export function undoSelect() {
  // En ligne, on peut se raviser tant que l'adversaire n'a pas verrouillé —
  // une fois qu'il l'a fait, l'écran part aux terrains et il n'y a plus rien
  // à défaire. On retire alors aussi son « prêt », sinon l'autre continuerait
  // de nous croire décidé.
  if (modeEnLigne) {
    const mien = roleEnLigne === 'invite' ? 2 : 1;
    const verrouille = mien === 1 ? lockedP1 : lockedP2;
    if (!verrouille || Pret.adversairePerso) return false;
    if (mien === 1) lockedP1 = false; else lockedP2 = false;
    turn = mien;
    annoncerPret('perso', null, false);
    sfx('deny'); refreshSelect();
    return true;
  }
  if (turn === 0 && lockedP2) { lockedP2 = false; turn = 2; sfx('deny'); refreshSelect(); return true; }
  if (turn === 2 && lockedP1) { lockedP1 = false; turn = 1; sfx('deny'); refreshSelect(); return true; }
  return false;
}

function pickPlayer(c) { selCharPlayer = c; sfx('move'); refreshSelect(); }
function pickCPU(c) { selCharCPU = c; sfx('move'); refreshSelect(); }
function changeDiff(d) { diffIdx = (diffIdx + d + DIFFS.length) % DIFFS.length; sfx('move'); refreshSelect(); }

// ch à null : barres vides et grises, pour ne pas trahir un camp tiré au sort
// — un profil de statistiques identifie un personnage aussi sûrement qu'un nom.
function renderStats(el, ch) {
  const rows = ch
    ? [['VITESSE', ch.stats.spd, '#5df08a'], ['PUISSANCE', ch.stats.pow, '#ff5f6d'], ['CONTRÔLE', ch.stats.ctl, '#35e0ff']]
    : [['VITESSE', 0, '#6b7280'], ['PUISSANCE', 0, '#6b7280'], ['CONTRÔLE', 0, '#6b7280']];
  el.innerHTML = rows.map(([label, val, col]) =>
    `<div class="statRow"><span class="lbl">${label}</span>` +
    `<div class="bar"><i style="width:${val / 5 * 100}%;background:${col}"></i></div></div>`
  ).join('');
}

// L'espace de la grille, en hauteur d'écran (cqh) : entre les deux étiquettes
// de nom en largeur, et entre « AU TOUR DE » et la ligne IA en hauteur — qui
// doit elle-même rester au-dessus de la description de l'ultime. Mesuré sur
// l'écran de sélection, avec une marge.
const GRILLE_L = 35, GRILLE_H = 48, GRILLE_ECART = .7, CASE_MAX = 9.4;

// Le nombre de colonnes qui donne les plus grandes cases sans sortir de cet
// espace. Recalculé à chaque dessin : un perso de plus ne demande rien.
function miseEnPageGrille(n) {
  let mieux = { cols: 3, cell: 0 };
  for (let cols = 2; cols <= 8; cols++) {
    const rangs = Math.ceil(n / cols);
    const cell = Math.min(CASE_MAX,
      (GRILLE_H - (rangs - 1) * GRILLE_ECART) / rangs,
      (GRILLE_L - (cols - 1) * GRILLE_ECART) / cols);
    if (cell > mieux.cell + .01) mieux = { cols, cell };
  }
  return mieux;
}

function renderCharGrid() {
  const grid = $('charGrid');
  grid.innerHTML = '';
  // + 1 : la case aléatoire.
  const ROSTER_VU = rosterJouable();
  const { cols, cell } = miseEnPageGrille(ROSTER_VU.length + 1);
  grid.style.setProperty('--cols', cols);
  grid.style.setProperty('--cell', cell.toFixed(2) + 'cqh');
  for (const ck of ROSTER_VU) {
    const cell = document.createElement('div');
    cell.className = 'cell';
    const cv = document.createElement('canvas');
    drawSprite(cv, ck, 5);
    cell.appendChild(cv);
    // Contour dessiné + tag de la couleur du camp, posé à la validation.
    // Un camp tiré au sort ne pose son étiquette que sur la case « ? » : la
    // poser aussi sur le personnage réellement tiré vendait la mèche.
    if (lockedP1 && !rndP1 && selCharPlayer === ck) markPicked(cell, 'p1', '1P');
    if (lockedP2 && !rndP2 && selCharCPU === ck) markPicked(cell, modeJ2J ? 'p2' : 'cpu', modeJ2J ? '2P' : 'CPU');
    // Cliquer un personnage ouvre ses tenues, et c'est en choisissant la tenue
    // qu'on arrête son choix. Le personnage et sa tenue sont une seule
    // décision : les séparer en deux gestes faisait oublier le second, et on
    // partait au match avec la tenue de la partie précédente.
    cell.addEventListener('click', () => {
      if (turn !== 1 && turn !== 2) return;
      sfx('move');
      ouvrirPanneauSkins(turn, ck, { auChoix: () => preselect(ck) });
    });
    grid.appendChild(cell);
  }
  // Case aléatoire : ne tire que pour le camp dont c'est le tour, et le
  // personnage reste masqué derrière un « ? » jusqu'au lancement du match.
  const rnd = document.createElement('div');
  rnd.className = 'cell rndCell';
  rnd.innerHTML = '<span class="qm">?</span>';
  rnd.title = 'Personnage aléatoire';
  if (lockedP1 && rndP1) markPicked(rnd, 'p1', '1P');
  if (lockedP2 && rndP2) markPicked(rnd, modeJ2J ? 'p2' : 'cpu', modeJ2J ? '2P' : 'CPU');
  rnd.addEventListener('click', preselectRandom);
  grid.appendChild(rnd);
  grid.classList.toggle('locked', turn === 0);
}

function markPicked(cell, kind, label) {
  cell.classList.add('picked', 'pick-' + kind);
  const ring = document.createElement('i');
  ring.className = 'pickRing';
  cell.appendChild(ring);
  const tag = document.createElement('span');
  tag.className = 'pickTag';
  tag.innerHTML = '<span>' + label + '</span>';
  cell.appendChild(tag);
}

export function refreshSelect() {
  const p1 = CHARS[selCharPlayer], p2 = CHARS[selCharCPU];
  // En ligne, le camp d'en face n'est pas un choix : c'est quelqu'un qu'on ne
  // connaît pas encore. L'afficher avec un personnage par défaut laissait
  // croire qu'on allait affronter Leon, alors que rien n'est décidé. C'est le
  // camp opposé au nôtre qu'on masque, et notre camp dépend du rôle : héberger
  // tient la gauche, rejoindre la droite.
  // …jusqu'à ce qu'il verrouille : à partir de là on le montre, c'est le
  // moment de la révélation.
  const jeSuisInvite = modeEnLigne && roleEnLigne === 'invite';
  const advConnu = modeEnLigne && !!Pret.adversairePerso;
  const advGauche = jeSuisInvite && !advConnu;
  const advDroite = modeEnLigne && !jeSuisInvite && !advConnu;
  const cacheP1 = rndP1 || advGauche;
  const cacheP2 = rndP2 || advDroite;
  // Un camp tiré au sort est masqué de bout en bout jusqu'au coup d'envoi :
  // sprite, univers, statistiques, ultime et couleur d'ambiance. Chacun de ces
  // détails suffisait à reconnaître le personnage malgré le « ? ».
  $('selUni1').textContent = advGauche ? 'EN LIGNE' : (rndP1 ? '???' : p1.universe);
  $('selUni2').textContent = advDroite ? 'EN LIGNE' : (rndP2 ? '???' : p2.universe);
  $('selName1').textContent = advGauche ? 'ADVERSAIRE' : (rndP1 ? '???' : p1.short);
  $('selName2').textContent = advDroite ? 'ADVERSAIRE' : (rndP2 ? '???' : p2.short);
  drawSprite($('selHero1'), cacheP1 ? null : selCharPlayer, 12);
  drawSprite($('selHero2'), cacheP2 ? null : selCharCPU, 12);
  showRandomMask(0, cacheP1);
  showRandomMask(1, cacheP2);

  // Plus de grisage : le camp en cours se lit au bandeau clignotant et aux
  // contours posés sur les cases. COMBATTRE n'apparaît qu'une fois les deux
  // camps verrouillés — avant, il n'y a rien à lancer.
  const fight = $('fightBtn');
  if (fight) {
    // En ligne, ce bouton devient un compteur d'attente : une fois son champion
    // verrouillé, il dit combien de joueurs sont prêts au lieu de disparaître.
    // C'est là que l'œil se trouve au moment de valider, donc c'est là qu'il
    // faut dire pourquoi rien ne se passe.
    if (modeEnLigne) {
      const prets = (jeSuisPret() ? 1 : 0) + (Pret.adversairePerso ? 1 : 0);
      fight.classList.toggle('hidden', !jeSuisPret());
      fight.classList.toggle('enAttente', prets < 2);
      fight.textContent = prets < 2 ? 'EN ATTENTE… ' + prets + '/2' : 'PRÊTS 2/2';
    } else {
      fight.classList.remove('enAttente');
      fight.textContent = 'COMBATTRE';
      fight.classList.toggle('hidden', !(lockedP1 && lockedP2));
    }
  }
  const hint = $('turnHint');
  if (hint) {
    hint.className = 'turnHint ' + (turn === 1 ? 'p1' : turn === 2 ? 'p2' : 'done');
    hint.textContent = turn === 1 ? 'AU TOUR DE 1P'
      : turn === 2 ? (modeJ2J ? 'AU TOUR DE 2P' : 'AU TOUR DU CPU') : '';
    // En ligne, l'hote tient le camp de gauche et l'invite celui de droite. On
    // le dit ici plutot que de laisser le joueur le decouvrir au coup d'envoi.
    if (modeEnLigne && turn !== 0) hint.textContent = roleEnLigne === 'invite'
      ? 'TU REJOINS — TON CHAMPION EST A DROITE'
      : 'TU HEBERGES — TON CHAMPION EST A GAUCHE';
  }
  renderStats($('selStats1'), cacheP1 ? null : p1);
  renderStats($('selStats2'), cacheP2 ? null : p2);
  renderCharGrid();

  // L'ultime affiche est celui de NOTRE personnage, pas systematiquement celui
  // de gauche : en invite, celui de gauche est l'adversaire inconnu.
  const perso = modeEnLigne ? CHARS[monPersoChoisi()] : p1;
  const sp = (modeEnLigne ? false : rndP1) ? null : SPECIALS[perso.ult];
  $('specialName').textContent = sp ? sp.name : '???';
  $('specialDesc').textContent = sp ? sp.desc : 'Tirage au sort — révélé au coup d\'envoi.';
  $('diffName').textContent = DIFFS[diffIdx].label;

  // Halos + fond en dégradé de la couleur J1 vers celle de J2. Un camp masqué
  // vire au gris neutre : sa couleur d'ambiance le désignait aussi sûrement.
  const NEUTRE = '#6b7280';
  const c1 = cacheP1 ? NEUTRE : p1.color, c2 = cacheP2 ? NEUTRE : p2.color;
  // Par la variable et non par `background` : le halo est un dégradé qui
  // imite un flou (voir .charglow dans style.css), c'est sa teinte qu'on règle.
  $('selGlow1').style.setProperty('--halo', c1);
  $('selGlow2').style.setProperty('--halo', c2);
  document.querySelector('.bg-select').style.background =
    `linear-gradient(100deg, ${pale(c1, .55)} 0%, ${pale(c1, .44)} 26%, ` +
    `${pale(c2, .44)} 74%, ${pale(c2, .55)} 100%)`;
}

export function selectScreenKey(code) {
  const ROSTER = rosterJouable();
  const i = ROSTER.indexOf(selCharPlayer), j = ROSTER.indexOf(selCharCPU);
  if (code === 'ArrowLeft') pickCPU(ROSTER[(j + ROSTER.length - 1) % ROSTER.length]);
  else if (code === 'ArrowRight') pickCPU(ROSTER[(j + 1) % ROSTER.length]);
  else if (code === getKey('moveLeft')) pickPlayer(ROSTER[(i + ROSTER.length - 1) % ROSTER.length]);
  else if (code === getKey('moveRight')) pickPlayer(ROSTER[(i + 1) % ROSTER.length]);
  else if (code === 'ArrowUp' || code === getKey('moveUp')) changeDiff(-1);
  else if (code === 'ArrowDown' || code === getKey('moveDown')) changeDiff(1);
  else if (code === 'KeyR') {
    selCharPlayer = ROSTER[(Math.random() * ROSTER.length) | 0];
    selCharCPU = ROSTER[(Math.random() * ROSTER.length) | 0];
    sfx('select'); refreshSelect();
  }
  else if (code === 'Enter' || code === 'Space') { sfx('select'); doAct('fight'); }
  // Échap revient sur le choix en cours tant que le second joueur n'a pas
  // validé ; sinon seulement, il quitte l'écran.
  else if (code === getKey('pause')) { if (!undoSelect()) doAct('back'); }
}

/* ---------- carrousel de disque ---------- */
// Le carrousel se recalcule à l'ouverture : un disque débloqué en cours de
// session doit y apparaître sans relancer le jeu.
let DISC_CHOICES = [];
let discIdx = 0;
function majChoixDisques() {
  DISC_CHOICES = [...DISC_SKINS.filter(skinDebloque).map(s => ({ id: s.id, name: s.name })),
                  { id: '__random', name: 'ALÉATOIRE' }];
  discIdx = Math.max(0, DISC_CHOICES.findIndex(c => c.id === getSkinId()));
}
majChoixDisques();

// Cases du carrousel encore à l'écran, redessinées tant qu'il est visible.
const toilesCarrousel = [];

// Peint une case du carrousel (grande au centre, petites sur les côtés).
function paintDiscSlot(el, choice, size) {
  el.innerHTML = '';
  el.classList.toggle('rnd', choice.id === '__random');
  if (choice.id === '__random') {
    el.textContent = '?';
    return;
  }
  const cv = document.createElement('canvas');
  cv.width = size; cv.height = size;
  const g = cv.getContext('2d');
  drawSkinDisc(g, size / 2, size / 2, size / 2 - 2, choice.id, 0);
  toilesCarrousel.push({ g, id: choice.id, size });
  el.appendChild(cv);
}

// Une seule boucle pour les trois cases, et seulement quand l'écran de choix
// est ouvert : ailleurs, ces canevas n'existent même plus à l'écran.
(function animerCarrousel() {
  requestAnimationFrame(animerCarrousel);
  const scr = $('scr-select');
  // Même règle que le panneau : en mode allégé, le premier dessin suffit.
  if (Rendu.leger || !scr || scr.classList.contains('hidden') || !toilesCarrousel.length) return;
  for (const t of toilesCarrousel) {
    t.g.clearRect(0, 0, t.size, t.size);
    drawSkinDisc(t.g, t.size / 2, t.size / 2, t.size / 2 - 2, t.id, 0);
  }
})();

function renderDisc() {
  const n = DISC_CHOICES.length;
  const ch = DISC_CHOICES[discIdx];
  toilesCarrousel.length = 0;   // les canevas précédents viennent d'être jetés
  paintDiscSlot($('discView'), ch, 90);
  paintDiscSlot($('discLeft'), DISC_CHOICES[(discIdx - 1 + n) % n], 56);
  paintDiscSlot($('discRight'), DISC_CHOICES[(discIdx + 1) % n], 56);
  if (ch.id !== '__random') setSkinId(ch.id);
  $('discName').textContent = ch.name;
}
function cycleDisc(d) {
  discIdx = (discIdx + d + DISC_CHOICES.length) % DISC_CHOICES.length;
  sfx('move'); renderDisc();
}
// Un skin "aléatoire" doit être résolu au moment de lancer le match.
function resolveSkin() {
  // Même règle que pour les terrains : le tirage ne donne jamais un disque
  // encore verrouillé. randomSkinId() n'ouvre que ce qui est débloqué.
  if (DISC_CHOICES[discIdx].id === '__random') setSkinId(randomSkinId());
}

/* ---------- sélection du terrain ---------- */
// La salle d'entraînement est un décor de travail, pas un terrain de match :
// elle est écartée de la sélection. Le terrain secret n'y entre qu'une fois
// gagné — la liste se recalcule donc à chaque ouverture de l'écran.
let MAP_CHOICES = [];
function majChoixTerrains() {
  // Les terrains verrouillés restent dans la liste, cadenassés : les cacher
  // reviendrait à ne donner aucune raison de les gagner.
  MAP_CHOICES = [...MAPS.filter(m => !m.horsSelection),
                 { id: '__random', name: 'ALÉATOIRE' }];
  if (mapIdx >= MAP_CHOICES.length) mapIdx = 0;
  // On peut s'arrêter sur un terrain verrouillé : c'est là qu'on lit comment le
  // gagner. Renvoyer d'office au premier terrain rendait la flèche droite
  // inutilisable — on rebondissait sur le cadenas sans jamais atteindre ce qui
  // vient après — et masquait la marche à suivre. Le lancement, lui, reste
  // fermé : bouton JOUER caché, Entrée refusée, vignette non cliquable.
}

function verrouille(c) { return !!(c && c.id !== '__random' && !mapDebloquee(c)); }

// ---------------------------------------------------------------------------
// Tirage au sort du terrain. Ne se pose que sur un vrai désaccord (voir
// online-ui.js) : deux vignettes, un mouvement qui hésite entre les deux puis
// ralentit et se pose sur celui que terrainDuMatch() a déjà tranché — jamais
// un troisième terrain, l'issue est connue avant même que l'animation ne
// commence, elle ne fait que la raconter.
//
// Se pose PAR-DESSUS le match qui vient de démarrer, sans rien bloquer : le
// coup d'envoi n'attend pas la fin de l'animation, elle n'est que cosmétique.
// ---------------------------------------------------------------------------
function afficherResultatVote(mien, son, resultat) {
  const mienMap = MAPS.find(m => m.id === mien), sonMap = MAPS.find(m => m.id === son);
  if (!mienMap || !sonMap) return;
  const gagneMien = resultat === mien;

  const overlay = document.createElement('div');
  overlay.className = 'voteResultOverlay';
  overlay.innerHTML = `
    <div class="voteResultTitre">TERRAIN…</div>
    <div class="voteResultRangee">
      <div class="voteResultCase" data-side="mien"><canvas width="160" height="160"></canvas><div class="label"></div></div>
      <div class="voteResultVs">VS</div>
      <div class="voteResultCase" data-side="son"><canvas width="160" height="160"></canvas><div class="label"></div></div>
    </div>`;
  const caseMien = overlay.querySelector('[data-side="mien"]');
  const caseSon = overlay.querySelector('[data-side="son"]');
  drawArena(caseMien.querySelector('canvas'), mienMap, false);
  caseMien.querySelector('.label').textContent = nomAffiche(mienMap);
  drawArena(caseSon.querySelector('canvas'), sonMap, false);
  caseSon.querySelector('.label').textContent = nomAffiche(sonMap);
  document.body.appendChild(overlay);
  sfx('move');

  // Hésite entre les deux cases à un rythme qui ralentit — le classique du
  // tirage à la roulette — puis se fixe sur le bon côté.
  let tick = 0;
  const PAS = [70, 70, 80, 90, 110, 140, 180, 230, 300];
  const suivant = () => {
    caseMien.classList.remove('lit'); caseSon.classList.remove('lit');
    const surMien = tick % 2 === 0;
    (surMien ? caseMien : caseSon).classList.add('lit');
    tick++;
    if (tick < PAS.length) { sfx('move'); setTimeout(suivant, PAS[tick]); return; }
    // Dernier pas : on force le côté gagnant, quelle que soit la parité où le
    // décompte s'est arrêté — le hasard visuel ne doit jamais contredire
    // l'issue déjà décidée par terrainDuMatch().
    caseMien.classList.remove('lit'); caseSon.classList.remove('lit');
    (gagneMien ? caseMien : caseSon).classList.add('gagnant');
    sfx('go');
    overlay.querySelector('.voteResultTitre').textContent =
      nomAffiche(gagneMien ? mienMap : sonMap).toUpperCase();
    setTimeout(() => {
      overlay.classList.add('sortie');
      setTimeout(() => overlay.remove(), 400);
    }, 1100);
  };
  setTimeout(suivant, PAS[0]);
}
let mapIdx = 0;

// Le vrai terrain, peint par le moteur lui-même puis réduit. Avant, cette
// fonction redessinait un rectangle générique à partir de sept couleurs de
// thème : toutes les maps s'y ressemblaient à la teinte près, et le décor —
// gradins, dunes, sapins, façades — n'apparaissait nulle part au moment où le
// joueur choisit.
//
// On le reçoit par injection au lieu d'importer render.js : render.js importe
// admin.js, qui importe menus.js. L'importer d'ici fermerait le cycle, et un
// import circulaire a déjà cassé la production une fois. Même convention que
// brancherVerrouTutoMap() et brancherSkins(). Le branchement est fait dans
// main.js, qui importe déjà tout le monde.
let _peindreTerrain = null;
export function brancherApercuTerrain(fn) { _peindreTerrain = fn; }

function drawArena(cv, map, big) {
  if (_peindreTerrain) { _peindreTerrain(cv, map.id); return; }
  // Repli avant branchement : un aplat aux couleurs du terrain vaut mieux
  // qu'un cadre vide, qui se lirait comme une erreur de chargement.
  const g = cv.getContext('2d');
  g.fillStyle = map.theme.bgOuter;
  g.fillRect(0, 0, cv.width, cv.height);
}

// Badge rond posé sur une vignette : la photo si le profil en a une, sinon
// une initiale sur fond de couleur — jamais un cadre vide, qui se lirait
// comme une erreur de chargement plutôt que comme une absence de photo.
function badgeVote(pseudo, avatar, mien) {
  const b = document.createElement('div');
  b.className = 'voteBadge' + (mien ? ' mien' : '');
  if (avatar) {
    const img = document.createElement('img');
    img.src = avatar; img.alt = '';
    b.appendChild(img);
  } else {
    b.textContent = ((pseudo || '?')[0] || '?').toUpperCase();
  }
  if (pseudo) b.title = pseudo;
  return b;
}

function renderMapThumbs() {
  const row = $('mapThumbs');
  // La rangée défile quand il y a beaucoup de terrains : on garde sa position
  // d'un rafraîchissement à l'autre, et on amène la vignette choisie en vue.
  const defile = row.scrollLeft;
  row.innerHTML = '';
  // Qui vote pour quoi, en ce moment — seulement si un match en ligne est
  // réellement en cours : hors ligne, il n'y a personne en face à afficher.
  const enLigne = modeEnLigne && Partie.active;
  const monVote = enLigne ? MAP_CHOICES[mapIdx].id : null;
  const advVote = enLigne && Partie.voteAdversaire ? Partie.voteAdversaire.terrain : null;
  MAP_CHOICES.forEach((c, i) => {
    const ferme = verrouille(c);
    const el = document.createElement('div');
    el.className = 'thumb' + (i === mapIdx ? ' on' : '') + (ferme ? ' locked' : '');
    if (ferme) el.title = c.aide || 'Terrain à débloquer.';
    if (c.id === '__random') {
      el.innerHTML = '<div class="rndFace">?</div><div class="label">ALÉATOIRE</div>';
    } else {
      const cv = document.createElement('canvas'); cv.width = 160; cv.height = 160;
      drawArena(cv, c, false);
      el.appendChild(cv);
      const label = document.createElement('div'); label.className = 'label'; label.textContent = c.name;
      el.appendChild(label);
      if (ferme) {
        const lock = document.createElement('span');
        lock.className = 'mapLock'; lock.textContent = '🔒';
        el.appendChild(lock);
      }
      if (c.id === monVote) {
        el.appendChild(badgeVote((Compte.profil && Compte.profil.pseudo) || 'TOI', Compte.profil && Compte.profil.avatar, true));
      }
      if (c.id === advVote) {
        el.appendChild(badgeVote(Partie.voteAdversaire.pseudo || 'ADVERSAIRE', Partie.voteAdversaire.avatar, false));
      }
    }
    // On peut regarder un terrain verrouillé, pas le choisir.
    el.addEventListener('click', () => {
      if (ferme) { sfx('deny'); return; }
      mapIdx = i; sfx('move'); refreshMaps();
    });
    row.appendChild(el);
  });
  row.scrollLeft = defile;
  const choisie = row.children[mapIdx];
  if (choisie) {
    const g = choisie.offsetLeft - 12, d = choisie.offsetLeft + choisie.offsetWidth + 12;
    if (g < row.scrollLeft) row.scrollLeft = g;
    else if (d > row.scrollLeft + row.clientWidth) row.scrollLeft = d - row.clientWidth;
  }
}

export function refreshMaps() {
  majChoixTerrains();
  const c = MAP_CHOICES[mapIdx];
  // On annonce ce qu'on survole, pas seulement ce qu'on valide : c'est ce qui
  // permet à l'autre de voir en direct qui penche pour quoi. Sans effet hors
  // ligne — annoncerVoteTerrain sort tout de suite si aucun match n'est actif.
  if (c.id !== '__random') annoncerVoteTerrain(c.id);
  $('mapName').textContent = nomAffiche(c);
  const big = $('mapPreview');
  const bg = $('mapsBg');
  if (c.id === '__random') {
    const g = big.getContext('2d');
    g.clearRect(0, 0, big.width, big.height);
    g.fillStyle = '#0d0f16'; g.fillRect(0, 0, big.width, big.height);
    g.fillStyle = '#fff'; g.font = '700 120px "Archivo Black", sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('?', big.width / 2, big.height / 2 + 10);
    bg.style.background = 'radial-gradient(120cqh 90cqh at 50% 42%,rgba(36,22,54,.94) 0%,rgba(18,10,28,.95) 55%,rgba(4,2,6,.96) 100%)';
    bg.style.setProperty('--accent', '#c86bff');
  } else {
    drawArena(big, c, true);
    const t = c.theme;
    bg.style.background = `radial-gradient(120cqh 90cqh at 50% 42%, ${t.bgInner} 0%, ${t.bgOuter} 68%, #020408 100%)`;
    bg.style.setProperty('--accent', t.goalStroke);
    // Chaque terrain a son OST : la choisir la met en route d'office. Le joueur
    // reste libre d'en changer juste en dessous, son choix n'est pas écrasé.
    if (c.ost && !musicTouchee) selectTrack(c.ost);
  }
  // Terrain encore à gagner : aperçu éteint, cadenas, et la marche à suivre.
  const ferme = verrouille(c);
  $('mapName').textContent = ferme ? '🔒 ' + nomAffiche(c) : nomAffiche(c);
  // Le bouton n'apparaît que pour les terrains qui ont bien deux noms.
  const alt = $('mapAlt');
  if (alt) alt.classList.toggle('hidden', !aDeuxNoms(c));
  big.classList.toggle('locked', ferme);
  const aide = $('mapAide');
  if (aide) {
    aide.textContent = ferme ? (c.aide || 'Terrain à débloquer.') : '';
    aide.classList.toggle('hidden', !ferme);
  }
  const go = document.querySelector('.mapGoBtn');
  if (go) go.classList.toggle('hidden', ferme);
  renderMapThumbs();
}

function resolveMap() {
  const c = MAP_CHOICES[mapIdx];
  if (c.id !== '__random') { setMapId(c.id); return; }
  // ALÉATOIRE ne tire que parmi les terrains réellement proposés : piocher dans
  // la liste brute sortait la salle d'entraînement, et offrait la récompense du
  // tutoriel à qui ne l'avait pas gagnée.
  const libres = MAPS.filter(m => !m.horsSelection && mapDebloquee(m));
  setMapId(libres[(Math.random() * libres.length) | 0].id);
}

export function mapsScreenKey(code) {
  if (code === 'ArrowLeft') { mapIdx = (mapIdx + MAP_CHOICES.length - 1) % MAP_CHOICES.length; sfx('move'); refreshMaps(); }
  else if (code === 'ArrowRight') { mapIdx = (mapIdx + 1) % MAP_CHOICES.length; sfx('move'); refreshMaps(); }
  // On ne lance pas un terrain qu'on n'a pas encore gagné.
  else if (code === 'Enter' || code === 'Space') {
    if (verrouille(MAP_CHOICES[mapIdx])) { sfx('deny'); return; }
    sfx('select'); doAct('startMatch');
  }
  else if (code === getKey('pause')) { sfx('select'); showScreen('select'); }
}

/* ---------- choix de la musique ----------
   Les pistes viennent de data/music.js — en ajouter une là suffit à
   l'ajouter ici. "Aucune" (id null) coupe la musique sans couper les SFX. */
const MUSIC_CHOICES = [...MUSIC_TRACKS, { id: null, name: 'Aucune musique' }];
let musicIdx = Math.max(0, MUSIC_CHOICES.findIndex(t => t.id === getTrackId()));

// Vrai dès que le joueur touche au sélecteur : à partir de là, changer de
// terrain n'écrase plus son choix de musique.
let musicTouchee = false;

function renderMusic() {
  const c = MUSIC_CHOICES[musicIdx];
  $('musicName').textContent = c.name;
  if (c.id) playTrack(c.id); else stopTrack();
}

// Les écrans de navigation ont leur propre thème : la piste choisie pour le
// match ne prend le relais qu'au coup d'envoi. L'écran des terrains fait
// exception, il la joue en aperçu pour qu'on puisse la choisir à l'oreille.
// playTrack() relance la lecture depuis le début : on ne l'appelle donc que si
// la piste change vraiment, sinon la musique repartirait à chaque écran.
const PISTE_MENU = 'menu-ost';
function musiqueDeMenu() {
  if (getTrackId() !== PISTE_MENU) playTrack(PISTE_MENU);
}
// Piste retenue pour le match, lancée au coup d'envoi.
function musiqueDuMatch() {
  const c = MUSIC_CHOICES[musicIdx];
  if (!c.id) { stopTrack(); return; }
  if (getTrackId() !== c.id) playTrack(c.id);
}
// Retient la piste d'un terrain sans la lancer : on est encore dans les menus,
// qui gardent leur propre thème. Elle ne se fera entendre qu'au coup d'envoi —
// ou tout de suite si le joueur va la chercher lui-même avec les flèches.
function selectTrack(id) {
  const i = MUSIC_CHOICES.findIndex(t => t.id === id);
  if (i < 0) return;
  musicIdx = i;
  $('musicName').textContent = MUSIC_CHOICES[i].name;
}
function cycleMusic(d) {
  musicIdx = (musicIdx + d + MUSIC_CHOICES.length) % MUSIC_CHOICES.length;
  musicTouchee = true;
  sfx('move'); renderMusic();
}

/* ---------- skins ----------
   Le grand portrait de chaque camp ouvre le choix des skins. On ne l'ouvre
   que pour un camp déjà verrouillé et non tiré au sort : sinon on dévoilerait
   un personnage encore secret. */
(function cablerPortraits() {
  const boites = document.querySelectorAll('.scr-select .side .heroBox');
  boites.forEach((box, i) => {
    box.addEventListener('click', () => {
      const camp = i + 1;
      const aleatoire = camp === 1 ? rndP1 : rndP2;
      if (aleatoire) { sfx('deny'); return; }
      const ck = camp === 1 ? selCharPlayer : selCharCPU;
      box.classList.remove('punchSkin'); void box.offsetWidth; box.classList.add('punchSkin');
      sfx('select');
      ouvrirPanneauSkins(camp, ck);
    });
  });
  // Changer de skin redessine tout de suite portraits et grille.
  brancherSkins(() => refreshSelect());
})();

/* ---------- apprentissage ---------- */
function ouvrirApprentissage() {
  const p = $('tutoProg');
  if (p) p.textContent = nbChapitresFaits() + ' / ' + CHAPITRES.length + ' chapitres';
  majMusiqueCarte();
  showScreen('learn');
}

// Choix de la musique de l'entraînement, sous les deux cartes : elle vaut pour
// la séance et se règle avant d'entrer.
let musTrIdx = 0;
function majMusiqueCarte() {
  const el = $('musTrNom');
  if (el) el.textContent = MUSIC_CHOICES[musTrIdx].name;
}
(function cablerMusiqueCarte() {
  const bouger = d => {
    musTrIdx = (musTrIdx + d + MUSIC_CHOICES.length) % MUSIC_CHOICES.length;
    sfx('move'); majMusiqueCarte();
  };
  const prev = $('musTrPrev'), next = $('musTrNext');
  if (prev) prev.addEventListener('click', () => bouger(-1));
  if (next) next.addEventListener('click', () => bouger(1));
})();

// La piste est passée à l'entraînement au lancement plutôt que lue depuis
// training.js : cela éviterait un import croisé entre les deux modules.
function jouerMusiqueEntrainement() {
  const id = MUSIC_CHOICES[musTrIdx].id;
  if (!id) { stopTrack(); return; }
  if (getTrackId() !== id) playTrack(id);
}

// Les chapitres se présentent dans l'ordre conseillé, mais rien n'oblige à le
// suivre : chacun est jouable seul, et ceux déjà faits portent leur coche.
function ouvrirChapitres() {
  const wrap = $('chapWrap');
  if (wrap) {
    wrap.innerHTML = '';
    CHAPITRES.forEach((c, i) => {
      const fait = chapitreFait(c.id);
      const b = document.createElement('button');
      b.className = 'chapCard' + (fait ? ' fait' : '');
      b.style.animationDelay = (i * .06) + 's';
      b.innerHTML = '<span class="num">' + c.num + '</span>'
        + '<span class="nom">' + c.nom + '</span>'
        + '<span class="desc">' + c.desc + '</span>'
        + (fait ? '<span class="coche">✓</span>' : '');
      b.addEventListener('click', () => { sfx('select'); lancerChapitre(c.id); });
      wrap.appendChild(b);
    });
  }
  const n = nbChapitresFaits();
  const bar = $('chapBar'), txt = $('chapProgTxt');
  if (bar) bar.style.width = Math.round(100 * n / CHAPITRES.length) + '%';
  if (txt) txt.textContent = n + ' / ' + CHAPITRES.length + ' CHAPITRES';
  showScreen('chap');
}

// Au tout premier lancement, on propose le tutoriel une seule fois. Appelé par
// l'introduction quand elle rend la main, pour ne pas passer devant elle.
export function proposerTutoSiPremiereFois() {
  if (tutoDejaPropose()) return false;
  marquerTutoPropose();
  showScreen('firstrun');
  return true;
}

/* ---------- navigation ---------- */
export function pauseGame(venantDuReseau) {
  // Remet l'écran dans son état par défaut : une alerte de déconnexion passée
  // a pu changer son titre, cacher ses boutons — une pause normale, qui
  // partage le même écran, ne doit jamais hériter de ce qu'elle a laissé.
  refermerAlerteDeconnexion();
  Mouse.down = false; duckMusic(true); showScreen('pause');
  // On prévient l'autre, sauf si c'est justement lui qui vient de nous
  // prévenir : sinon les deux se renvoient la pause indéfiniment.
  if (!venantDuReseau) annoncerPause(true);
}

// Reprise et abandon, tous deux répercutés à l'autre bout.
export function reprendreJeu(venantDuReseau) {
  duckMusic(false); showScreen(null);
  if (!venantDuReseau) { annoncerPause(false); requestLock(); }
}

// Abandonner met fin au match des deux côtés et renvoie chacun au titre.
export function abandonnerMatch(venantDuReseau) {
  refermerAlerteDeconnexion();
  if (!venantDuReseau) annoncerAbandon();
  arreterPartieReseau(); fermerLiaison();
  duckMusic(false);
  initMatch(true);
  showScreen('title'); renderTitleHero();
  $('admin-panel').classList.remove('visible');
}

// ---------------------------------------------------------------------------
// Coupure en plein match. Avant, n'importe quelle coupure — même au milieu
// d'un échange — renvoyait les deux instantanément au menu : le pire symptôme
// possible, une partie qui s'arrête sans prévenir. Dix secondes de pause
// annoncée, puis un choix : abandonner, ou — côté hôte seulement, lui seul
// simule le match — continuer contre l'IA à la place de l'adversaire parti.
//
// Cette architecture (codes échangés à la main, sans serveur de
// signalisation) ne peut pas détecter un retour de connexion : la coupure est
// donc traitée comme définitive dès le départ, le décompte n'est qu'un temps
// de battement pour lire le message avant qu'on ne propose quoi que ce soit.
// ---------------------------------------------------------------------------
const ATTENTE_DECONNEXION = 10;
let deconnexionMinuteur = null;

function reglerBoutonsDeconnexion(revele, hote) {
  $('scr-pause')?.querySelectorAll('[data-act="resume"],[data-act="restart"]')
    .forEach(b => b.classList.add('hidden'));
  const ia = $('scr-pause')?.querySelector('[data-act="continuerIA"]');
  if (ia) ia.classList.toggle('hidden', !(revele && hote));
}

export function alerterDeconnexion() {
  // Le match est fini : il n'y a plus de partie à suspendre. Le départ se
  // lit sur l'écran de fin, comme un MENU choisi en face.
  if (curScreen === 'over') { adversairePartiEnFin(); return; }
  // Idempotent, et c'est indispensable : une même coupure fait traverser
  // plusieurs états de connexion l'un après l'autre (« disconnected » puis
  // « failed » puis « closed »), et chacun déclenche son propre signal
  // « perdu ». Sans cette garde, le décompte repartait de dix à chaque
  // palier — la proposition n'arrivait jamais.
  if (deconnexionMinuteur !== null) return;
  const hote = Partie.role === 'hote';
  Mouse.down = false; duckMusic(true); showScreen('pause');
  $('pauseTitre').textContent = 'CONNEXION PERDUE';
  const sous = $('pauseSousTitre');
  sous.classList.remove('hidden');
  reglerBoutonsDeconnexion(false, hote);
  let reste = ATTENTE_DECONNEXION;
  const majTexte = () => {
    sous.textContent = hote
      ? `L'adversaire a disparu. Proposition dans ${reste} s…`
      : `L'hôte a disparu. Message dans ${reste} s…`;
  };
  majTexte();
  deconnexionMinuteur = setInterval(() => {
    reste--;
    if (reste <= 0) {
      clearInterval(deconnexionMinuteur); deconnexionMinuteur = null;
      sous.textContent = hote
        ? 'L\'adversaire ne revient pas. Continuer contre l\'IA, ou abandonner ?'
        : 'L\'hôte ne revient pas. La partie ne peut pas continuer sans lui.';
      reglerBoutonsDeconnexion(true, hote);
      return;
    }
    majTexte();
  }, 1000);
}

// Referme l'alerte sans laisser le minuteur tourner dans le vide, et remet
// l'écran de pause dans son état normal pour la prochaine fois qu'il sert.
function refermerAlerteDeconnexion() {
  clearInterval(deconnexionMinuteur); deconnexionMinuteur = null;
  $('pauseTitre').textContent = 'PAUSE';
  $('pauseSousTitre')?.classList.add('hidden');
  $('scr-pause')?.querySelectorAll('[data-act="resume"],[data-act="restart"]')
    .forEach(b => b.classList.remove('hidden'));
  // Celui-là ne revient PAS avec les deux autres : il ne doit jamais
  // apparaître hors d'un vrai décompte de déconnexion terminé.
  $('scr-pause')?.querySelector('[data-act="continuerIA"]')?.classList.add('hidden');
}

// L'hôte prend la main sur le personnage parti : le match continue, sans
// écran de fin ni retour au menu — seule sa case a changé de pilote.
function continuerContreIA() {
  refermerAlerteDeconnexion();
  remplacerInviteParIA();
  duckMusic(false);
  showScreen(null);
  addPopup('L\'IA PREND LE RELAIS', '#ffd23e', 14, 1.6);
  requestLock();
}

// Retour au choix du personnage sans couper la liaison : on rejoue avec le
// même adversaire, seulement pas avec le même personnage. Rouvrir l'arène
// fermerait la connexion et il faudrait tout réétablir.
function retourChoixEnLigne() {
  modeEnLigne = true; modeJ2J = false;
  initMatch(true);
  musiqueDeMenu();
  resetSelectTurn();
  showScreen('select'); refreshSelect();
  $('admin-panel').classList.remove('visible');
}

// MENU en ligne, décidé par le vote de fin : chacun rentre au menu. On lâche la
// partie tout de suite, pour que plus rien ne réagisse à la liaison, mais on ne
// la ferme qu'un instant plus tard : le choix vient de partir vers l'autre, il
// doit avoir le temps d'arriver.
function quitterFinEnLigne() {
  modeEnLigne = false; roleEnLigne = null; terrainValide = false;
  oublierPrets();
  arreterPartieReseau();
  setTimeout(fermerLiaison, 400);
  duckMusic(false);
  initMatch(true);
  showScreen('title'); renderTitleHero();
  $('admin-panel').classList.remove('visible');
}

// Les boutons de l'écran de fin (js/ui/fin-de-match.js). Hors ligne, un clic
// décide seul. En ligne, le choix a déjà été voté et tranché des deux côtés :
// il ne reste qu'à l'exécuter. La revanche, elle, reste lancée par l'hôte seul
// — deux relances indépendantes donneraient deux matchs différents.
quandChoixFinal(choix => {
  if (!Partie.active) {
    doAct(choix === 'revanche' ? 'rematch' : choix === 'perso' ? 'changeChar' : 'menu');
    return;
  }
  if (choix === 'revanche') { if (Partie.role === 'hote') relancerMemeMatch(); return; }
  if (choix === 'perso') { preparerNouveauxChoix(); retourChoixEnLigne(); return; }
  quitterFinEnLigne();
});

// Branchements réseau : la pause, l'abandon et le changement de personnage
// d'en face nous concernent.
quandChangementPerso(() => {
  addPopup('CHANGEMENT DE PERSO', '#35e0ff', 13, 1.4);
  retourChoixEnLigne();
});
quandPause(on => { if (on) pauseGame(true); else reprendreJeu(true); });
quandAbandon(() => {
  addPopup('ADVERSAIRE PARTI', '#ff5340', 15, 1.6);
  abandonnerMatch(true);
});
quandDeconnexionEnMatch(alerterDeconnexion);
// Le vote de l'adversaire vient de mettre à jour Partie.voteAdversaire (voir
// partie.js) : il ne reste qu'à redessiner les vignettes pour que son avatar
// apparaisse, si c'est bien cet écran-là qu'on regarde en ce moment.
quandVoteTerrain(() => { if (curScreen === 'maps') renderMapThumbs(); });
quandResultatVote(afficherResultatVote);
// L'adversaire vient de verrouiller son champion ou son terrain.
quandPretAdversaire(adversairePret);

function startMatch() {
  resolveSkin();
  resolveMap();
  // En ligne, ces deux écrans ne lancent pas le match : ils préparent ce qu'on
  // apporte à la table. Le personnage et le terrain choisis partent avec notre
  // présentation, et c'est l'hôte qui tranche entre les deux terrains.
  if (modeEnLigne) {
    G.matchChar = monPersoChoisi();
    musiqueDeMenu();
    // Déjà en liaison — on revient d'un changement de personnage : on renvoie
    // simplement sa présentation et on attend le coup d'envoi de l'hôte.
    // Rouvrir l'arène couperait la connexion et il faudrait tout réétablir.
    // La liaison est déjà ouverte à ce stade : on annonce ce qu'on apporte, et
    // l'hôte donnera le coup d'envoi quand il aura les deux choix.
    if (Partie.active) {
      // On annonce ce qu'on apporte — c'est ce qui déclenche le coup d'envoi
      // chez l'hôte quand il a les deux — et on affiche l'attente en même
      // temps, pour qu'un écran figé s'explique de lui-même.
      annoncerIdentite(monPersoChoisi());
      terrainValide = true;
      annoncerPret('terrain', getMapId(), true);
      majBoutonTerrain();
      return;
    }
    // Liaison perdue entre-temps : on ne lance rien dans le vide, on renvoie au
    // menu de l'arène pour retrouver un adversaire.
    ouvrirEnLigne();
    return;
  }
  musiqueDuMatch();
  showScreen(null);
  initMatch(false, selCharPlayer, selCharCPU, diffIdx, modeJ2J);
  requestLock();
  $('admin-panel').classList.toggle('visible', adminMode);
}

export function doAct(act) {
  switch (act) {
    case 'play': sfx('select'); modeJ2J = false; modeEnLigne = false; musiqueDeMenu(); resetSelectTurn(); showScreen('select'); refreshSelect(); break;
    case 'j2j': sfx('select'); modeJ2J = true; musiqueDeMenu(); resetSelectTurn(); showScreen('select'); refreshSelect(); break;
    case 'options': sfx('select'); musiqueDeMenu(); showScreen('options'); refreshKeysUI(); break;
    // En ligne comme contre l'ordinateur : on choisit son personnage, puis son
    // terrain, et seulement ensuite on va chercher un adversaire.
    // On revient au menu de l'arene : on y decide d'abord d'heberger ou de
    // rejoindre, et c'est ce choix qui dit de quel cote on va choisir son
    // personnage. L'inverse obligeait a picker a gauche pour jouer a droite.
    case 'online': sfx('select'); modeJ2J = false; modeEnLigne = false; musiqueDeMenu(); ouvrirEnLigne(); break;
    case 'learn': sfx('select'); musiqueDeMenu(); ouvrirApprentissage(); break;
    case 'casino': sfx('select'); musiqueDeMenu(); ouvrirCasino(); break;
    // Le mode histoire se charge à la demande : il n'alourdit pas le démarrage
    case 'histoire': sfx('select'); import('../histoire/histoire.js').then(m => m.ouvrirHistoire()); break;
    case 'inventaire': sfx('select'); musiqueDeMenu(); ouvrirInventaire(); break;
    case 'training': sfx('select'); jouerMusiqueEntrainement(); lancerEntrainement(); break;
    case 'tuto': sfx('select'); musiqueDeMenu(); ouvrirChapitres(); break;
    // Refuser le tutoriel au premier lancement ne doit se demander qu'une fois.
    case 'skipTuto': sfx('select'); marquerTutoPropose(); showScreen('title'); break;
    // Quitter l'écran de choix en ligne ne peut pas se contenter de montrer le
    // titre : la liaison resterait ouverte et la partie active derrière, si
    // bien qu'un coup d'envoi de l'hôte pouvait démarrer un match depuis
    // l'écran-titre. Échap et « retour » ferment donc vraiment la session et
    // ramènent au menu de l'arène, d'où l'on peut rechercher quelqu'un.
    case 'back': {
      sfx('select'); musiqueDeMenu();
      if (modeEnLigne) { quitterChoixEnLigne(); break; }
      // Depuis une table du casino, on ne repart pas au titre : on revient au
      // comptoir, et par un fondu court. Aussi cérémonieux que l'entrée, ça
      // pèserait dès le troisième aller-retour.
      const table = document.querySelector(
        '#scr-blackjack:not(.hidden), #scr-poker:not(.hidden), #scr-roulette:not(.hidden), #scr-caisses:not(.hidden)');
      if (table) {
        import('../casino/animations.js')
          .then(m => m.transitionRetour(table, () => showScreen('casino')))
          .catch(() => showScreen('casino'));
        break;
      }
      showScreen('title');
      break;
    }
    // En ligne, ce bouton n'est plus une porte : c'est un compteur d'attente.
    // Cliquer dessus avant que les deux soient prêts doit rester sans effet,
    // sinon on repasserait devant l'adversaire encore en train de choisir.
    case 'fight':
      if (modeEnLigne) { if (Pret.adversairePerso && jeSuisPret()) versLesTerrains(); break; }
      sfx('select'); showScreen('maps'); refreshMaps(); break;
    // Même chose côté terrains : une fois validé, on attend, on ne relance pas.
    case 'startMatch':
      if (modeEnLigne && terrainValide) break;
      sfx('select'); startMatch(); break;
    case 'resume': sfx('select'); reprendreJeu(); break;
    case 'abandon': sfx('select'); abandonnerMatch(); break;
    case 'continuerIA': sfx('select'); continuerContreIA(); break;
    case 'restart': sfx('select'); showScreen(null); initMatch(false, G.matchChar, G.matchCPU, G.matchDiff, G.isJ2J); requestLock(); break;
    // En ligne, une revanche ne peut pas etre decidee dans son coin : elle est
    // demandee, et c'est l'hote qui relance les deux cotes ensemble.
    case 'rematch':
      sfx('select');
      if (demanderRevanche()) { addPopup('REVANCHE DEMANDEE', '#35e0ff', 13, 1.2); break; }
      showScreen(null); initMatch(false, G.matchChar, G.matchCPU, G.matchDiff, G.isJ2J); requestLock(); break;
    case 'changeChar':
      sfx('select');
      if (demanderChangementPerso()) { retourChoixEnLigne(); break; }
      initMatch(true); showScreen('select'); refreshSelect();
      $('admin-panel').classList.remove('visible'); break;
    case 'menu': sfx('select'); G.histoireFin = null; initMatch(true); showScreen('title'); renderTitleHero(); $('admin-panel').classList.remove('visible'); break;
  }
}

/* ---------- câblage ---------- */
buildWatermarks();
mirrorButtonIcons();
renderTitleHero();
renderDisc();
renderMusic();

$('discPrev').addEventListener('click', () => cycleDisc(-1));
$('discNext').addEventListener('click', () => cycleDisc(1));
$('musicPrev').addEventListener('click', () => cycleMusic(-1));
$('musicNext').addEventListener('click', () => cycleMusic(1));
// Bascule entre les deux noms du terrain. On ne rafraîchit que le bandeau :
// rien d'autre ne change, c'est le même terrain sous un autre titre.
$('mapAlt')?.addEventListener('click', e => {
  e.stopPropagation();
  basculerNom(MAP_CHOICES[mapIdx]);
  sfx('move');
  refreshMaps();
});
$('discLeft').addEventListener('click', () => cycleDisc(-1));
$('discRight').addEventListener('click', () => cycleDisc(1));
$('diffL').addEventListener('click', () => changeDiff(-1));
$('diffR').addEventListener('click', () => changeDiff(1));

// Le clic droit sert à choisir le perso du CPU : on neutralise le menu contextuel.
$('scr-select').addEventListener('contextmenu', e => e.preventDefault());

document.querySelectorAll('.tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
    const target = $('tab-' + tab.dataset.tab);
    if (target) target.classList.add('active');
    if (tab.dataset.tab === 'keys') refreshKeysUI();
  });
});

// Bouton retour de la barre du haut. Il remonte d'un cran selon l'ecran, comme
// le ferait Echap : chaque ecran sait ou il doit ramener.
// L'inventaire demande deux choses au menu : lancer une partie avec ce qu'on
// vient de tirer au sort, et ouvrir le casino. Par événement plutôt que par
// import, pour qu'il n'ait pas à dépendre de ce fichier qui l'importe déjà.
document.addEventListener('inventaireJouer', e => {
  const t = e.detail && e.detail.tenue;
  if (t) { const [, ck, sid] = t.split(':'); setSkinActifDepuisFavori(ck, sid); }
  doAct('play');
});
document.addEventListener('inventaireCasino', () => doAct('casino'));
function setSkinActifDepuisFavori(ck, sid) {
  // Le perso tiré au sort part avec sa tenue favorite, et l'écran de sélection
  // s'ouvre sur lui.
  import('../data/skins-perso.js').then(m => { m.setSkinActif(ck, sid); selCharPlayer = ck; refreshSelect(); });
}

(function cablerRetour() {
  const b = $('btnRetour');
  if (!b) return;
  b.addEventListener('click', async () => {
    sfx('select');
    if (curScreen === 'chap') { doAct('learn'); return; }
    if (curScreen === 'maps') { showScreen('select'); refreshSelect(); return; }
    // Quitter une table du casino ramène au comptoir, pas au menu principal :
    // on se lève de la table, on ne sort pas de l'établissement.
    if (curScreen === 'blackjack') { ouvrirCasino(); return; }
    // En ligne, il remonte d'abord d'un panneau : quitter l'écran entier parce
    // qu'on voulait sortir du classement serait un cran de trop.
    if (curScreen === 'online') {
      const { panneauOuvert, montrerPanneau } = await import('./profil-ui.js');
      const ou = panneauOuvert();
      if (ou === 'onEtapeHote' || ou === 'onEtapeInvite') { montrerPanneau('onChoixArene'); return; }
      if (ou && ou !== 'onChoix') { montrerPanneau('onChoix'); return; }
    }
    doAct('back');
  });
})();

// --- Options graphiques ------------------------------------------------------
// Quatre reglages, tous appliques immediatement : personne n'a envie de
// relancer une partie pour savoir si baisser l'intensite a servi a quelque
// chose. Ils sont retenus par disc-fx.js, qui les ecrit dans le stockage local.
(function cablerGraphismes() {
  const curseur = $('fxIntensite'), vIntensite = $('fxIntensiteVal');
  const bPart = $('fxParticules'), bOmbres = $('fxOmbres'), bPlein = $('fxPleinEcran');
  if (!curseur) return;

  const OMBRES = ['faible', 'moyenne', 'elevee'];
  const NOM_OMBRES = { faible: 'FAIBLE', moyenne: 'MOYENNE', elevee: 'ÉLEVÉE' };

  import('../data/disc-fx.js').then(({ Reglages, setIntensiteFX, setParticulesFX, setOmbresFX }) => {
    const rafraichir = () => {
      const pct = Math.round(Reglages.intensite * 100);
      curseur.value = pct;
      vIntensite.textContent = pct + '%';
      bPart.textContent = Reglages.particules ? 'ACTIVÉES' : 'COUPÉES';
      bOmbres.textContent = NOM_OMBRES[Reglages.ombres];
    };

    curseur.addEventListener('input', () => {
      setIntensiteFX(curseur.value / 100);
      vIntensite.textContent = curseur.value + '%';
    });
    bPart.addEventListener('click', () => {
      sfx('select'); setParticulesFX(!Reglages.particules); rafraichir();
    });
    bOmbres.addEventListener('click', () => {
      sfx('select');
      setOmbresFX(OMBRES[(OMBRES.indexOf(Reglages.ombres) + 1) % OMBRES.length]);
      rafraichir();
    });
    rafraichir();
  });

  // Le plein ecran ne se retient pas : le navigateur le refuse hors d'un clic,
  // donc le retablir au chargement echouerait de toute facon. Le bouton se
  // contente de suivre l'etat reel.
  const suivrePlein = () => {
    bPlein.textContent = document.fullscreenElement ? 'QUITTER' : 'ACTIVER';
  };
  bPlein.addEventListener('click', () => {
    sfx('select');
    if (document.fullscreenElement) document.exitFullscreen().catch(() => { });
    else document.documentElement.requestFullscreen().catch(() => { });
  });
  document.addEventListener('fullscreenchange', suivrePlein);
  suivrePlein();
})();

// Le retour au menu titre depuis le mode histoire
export function retourAuTitre() {
  initMatch(true);
  musiqueDeMenu();
  showScreen('title');
  renderTitleHero();
}
