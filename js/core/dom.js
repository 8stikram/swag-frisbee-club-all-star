import { sfx } from '../audio/audio.js';

export const $ = id => document.getElementById(id);
export const cv = $('game');
// `let` et non `const` : l'écran de choix du terrain a besoin de faire peindre
// le vrai terrain dans un canvas hors écran, et render.js dessine toujours dans
// ce `ctx`. C'est une liaison vivante, donc le basculer ici le bascule là-bas.
// Seuls render.js et les terrains HD qu'il appelle (render/hd/index.js)
// l'importent — voir viserCanvas().
export let ctx = cv.getContext('2d');
const ctxJeu = ctx;
// Détourne le dessin vers un autre canvas. Appeler sans argument pour revenir
// à celui du jeu ; toujours dans un `finally`, sinon le jeu peint dans le vide.
export function viserCanvas(autre) {
  ctx = autre || ctxJeu;
  ctx.imageSmoothingEnabled = false;
}
export const W = 960, H = 600;

// Le canevas du jeu a la définition de l'ÉCRAN, pas 960×600 : le jeu reste
// pensé en 960×600 (render() pose l'échelle d'un bloc), mais les persos HD
// (64×80) y tombent au pixel près au lieu d'être rééchantillonnés par le
// navigateur — une colonne de 1 pixel puis de 2, ça « grouillait ». Bornes :
// jamais moins que 960 (les calques du décor supposent une échelle ≥ 1),
// jamais plus que 2560 (au-delà, le coût du dessin ne se voit plus).
export function ajusterCanevas() {
  const r = cv.getBoundingClientRect();
  if (!r.width) return;
  const d = Math.min(window.devicePixelRatio || 1, 2);
  const l = Math.max(W, Math.min(2560, Math.round(r.width * d)));
  const h = Math.round(l * H / W);
  if (cv.width !== l || cv.height !== h) { cv.width = l; cv.height = h; ctxJeu.imageSmoothingEnabled = false; }
}
if (typeof ResizeObserver !== 'undefined') new ResizeObserver(ajusterCanevas).observe(cv);
window.addEventListener('resize', ajusterCanevas);
ajusterCanevas();

export const SCREENS = {
  title: 'scr-title', select: 'scr-select', maps: 'scr-maps', options: 'scr-options',
  pause: 'scr-pause', over: 'scr-over',
  learn: 'scr-learn', firstrun: 'scr-firstrun', chap: 'scr-chap', online: 'scr-online',
  casino: 'scr-casino', blackjack: 'scr-blackjack', poker: 'scr-poker',
  roulette: 'scr-roulette', caisses: 'scr-caisses',
  inventaire: 'scr-inventaire'
};

export let curScreen = 'title';
const selIdx = { title: 0, options: 0, pause: 0, over: 0, learn: 0, firstrun: 0, chap: 0, online: 0 };

// Le liseré de sélection n'apparaît qu'après une vraie navigation au clavier :
// à la souris, un bouton entouré en permanence n'a aucun sens.
let kbNav = false;

export function showScreen(name) {
  for (const k in SCREENS) $(SCREENS[k]).classList.toggle('hidden', k !== name);
  curScreen = name;
  // La barre du haut n'appartient à aucun écran : elle suit simplement le fait
  // qu'on soit dans un menu ou en plein match. L'écran de fin la cache aussi :
  // le retour y couperait le vote en ligne, et elle recouvrait le badge.
  for (const id of ['topBar', 'topBarG']) {
    const tb = document.getElementById(id);
    if (tb) tb.classList.toggle('hidden', name === null || name === 'over');
  }
  // Pas de retour sur l'ecran titre : il n'y a rien au-dessus.
  const g = document.getElementById('topBarG');
  if (g && name !== null && name !== 'over') g.classList.toggle('hidden', name === 'title');
  kbNav = false;
  if (name) { selIdx[name] = selIdx[name] || 0; refreshMenu(name); }
}
// Les tuiles de l'écran titre se parcourent au clavier comme des boutons.
export function menuButtons(name) { return [...$(SCREENS[name]).querySelectorAll('.mbtn, .tuile')]; }
export function refreshMenu(name) {
  menuButtons(name).forEach((b, i) => b.classList.toggle('sel', kbNav && i === selIdx[name]));
}
export function moveMenu(name, d) {
  const n = menuButtons(name).length; if (!n) return;
  kbNav = true;
  selIdx[name] = (selIdx[name] + d + n) % n;
  refreshMenu(name); sfx('move');
}
export function activateMenu(name) { const b = menuButtons(name)[selIdx[name]]; if (b) b.click(); }
export function setSelIdx(name, i) { selIdx[name] = i; }
