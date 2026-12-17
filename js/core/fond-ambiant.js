// Le fond ambiant : le jeu garde sa forme 16/10 (pas de dessin étiré), et la
// place qui reste autour, dans la fenêtre ou en plein écran, est remplie par
// une copie floue et assombrie de l'image du jeu, au lieu de bandes noires.
// Une toute petite copie (96×60), rafraîchie quelques fois par seconde, que le
// navigateur agrandit et floute : ça ne coûte presque rien.
const jeu = document.getElementById('game');
const fond = document.createElement('canvas');
fond.id = 'fondAmbiant'; fond.width = 96; fond.height = 60; fond.setAttribute('aria-hidden', 'true');
document.body.prepend(fond);
const g = fond.getContext('2d');
let n = 0;
function copier() {
  if (++n % 4 === 0 && jeu.width) {
    try { g.drawImage(jeu, 0, 0, fond.width, fond.height); } catch (e) { }
  }
  requestAnimationFrame(copier);
}
requestAnimationFrame(copier);
