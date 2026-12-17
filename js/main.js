import { showScreen } from './core/dom.js';
import { initMatch } from './game/state.js';
import { frame } from './game/loop.js';
import { refreshSelect, brancherApercuTerrain } from './ui/menus.js';
import { peindreTerrain } from './render/render.js';
import { prechaufferTerrainsHD } from './render/hd/index.js';
import { lancerIntro } from './ui/intro.js';
import { brancherDos } from './casino/cartes.js';
import { equipeDe } from './data/inventaire.js';
import { dosHTML } from './ui/inventaire-visuels.js';
import { brancherChromas } from './render/hd/persos-hd.js';
import { CHARS } from './data/characters.js';
import { SKINS } from './data/skins-perso.js';
import './core/fond-ambiant.js';
import './game/input.js';
import './ui/keybind-ui.js';
import './ui/admin.js';
import './ui/online-ui.js';
import './ui/profil-ui.js';
import './ui/amis-ui.js';
import './ui/compte-pop.js';
import './ui/cadrage.js';
import './ui/alerte.js';

// L'écran de choix du terrain peint ses vignettes avec le moteur de rendu.
// Branché ici plutôt qu'importé là-bas : voir brancherApercuTerrain().
brancherApercuTerrain(peindreTerrain);

// Le dos de cartes acheté à la boutique s'applique aux tables du casino. Le
// carton (casino/cartes.js) ne dépend de rien exprès : c'est ici qu'on lui dit
// où regarder.
brancherDos(() => {
  const id = (equipeDe('dos') || 'dos:runes').split(':')[1];
  return id === 'runes' ? null : dosHTML(id);
});

// Les chromas (tenues qui ne changent que les couleurs) passent au dessin HD :
// le sprite 16×20 du chroma, comparé à celui d'origine, dit quelles couleurs
// deviennent quoi. Les tenues redessinées attendront leur version 64×80.
brancherChromas((ck, skin) => {
  const s = (SKINS[ck] || []).find(x => x.id === skin);
  const c = CHARS[ck];
  if (!s || !s.chroma || s.defaut || !c || !c.skins || !c.skins[skin]) return null;
  return { avant: c.frames, apres: c.skins[skin] };
}, (ck, skin) => {
  const s = (SKINS[ck] || []).find(x => x.id === skin);
  return !s || s.defaut ? 'defaut' : s.chroma ? 'chroma' : 'tenue';
});

// Les persos débloqués en mode histoire (le héros, Neegy, Don Kirkito)
// rejoignent le roster s'il y a une sauvegarde : rien n'est chargé sinon.
if (Object.keys(localStorage).some(k => k.startsWith('sbcbHistoire:'))) {
  try { (await import('./histoire/jouables.js')).brancherJouables(); } catch (e) { console.warn(e); }
}

initMatch(true);
showScreen('title');
refreshSelect();
requestAnimationFrame(frame);

// Séquence d'ouverture, jouée une fois avant le menu.
lancerIntro();

// Les fonds des terrains HD se préparent pendant que le navigateur est au
// repos, pour que l'écran de choix du terrain ne se fige pas à l'ouverture.
prechaufferTerrainsHD();

console.log('=== Swag Frisbee Club All Star ===');
console.log('5 clics sur le titre pour le Mode Admin.');
console.log('Options → Touches pour personnaliser.');
