# -*- coding: utf-8 -*-
# LE FAUX MATCH DE NARUTO HD : le vrai jeu, autonome (un seul fichier), où
# Naruto joueur est dessiné en 64x80 et animé — pièces articulées ou images
# dessinées, au choix, en plein match. Rien ne change dans le jeu : les deux
# appels à window.__HD n'existent que dans ce fichier fabriqué.
#
# Lancer : py mockups/etudes/hd_match.py [sortie]
#   (après py mockups/etudes/hd_anim.py, qui refait les données)
import io, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import jeu_autonome as J

RUSTINES = {
    # 1. Le sprite du joueur : si le module HD le prend en charge, il le
    #    dessine lui-même (avec ses propres bascules de plongeon, etc.).
    'js/render/render.js': [
        ("  const img = jeu[fr] || c.frames[fr];\n  ctx.save();\n  ctx.translate(p.x, p.y - 30 * SCALE);",
         "  const img = jeu[fr] || c.frames[fr];\n  if (window.__HD && window.__HD.dessiner(ctx, p, fr)) { } else {\n"
         "  ctx.save();\n  ctx.translate(p.x, p.y - 30 * SCALE);"),
        ("  ctx.restore();\n  // Le pistolet, posé au bout du bras tendu",
         "  ctx.restore();\n  }\n  // Le pistolet, posé au bout du bras tendu"),
        # 2. Les fantômes du dash
        ("    const img = c.frames[g.fr];\n    ctx.save();",
         "    if (window.__HD && window.__HD.fantome(ctx, p, g)) continue;\n    const img = c.frames[g.fr];\n    ctx.save();"),
        # 3. Le canevas peut passer à la résolution de l'écran : le dessin du
        #    jeu reste pensé en 960x600, on l'agrandit d'un bloc.
        ("export function render() {\n  piloterVideoChien();\n  ctx.save();",
         "export function render() {\n  piloterVideoChien();\n"
         "  ctx.setTransform(ctx.canvas.width / W, 0, 0, ctx.canvas.height / H, 0, 0); ctx.imageSmoothingEnabled = false;\n"
         "  ctx.save();"),
    ],
    # 4. Le ralenti, pour bien voir une animation
    'js/game/loop.js': [("  accu += ecoule;", "  accu += ecoule * (window.__RALENTI || 1);")],
    # 5. Pas d'introduction : on arrive sur l'invitation à jouer
    'js/main.js': [("lancerIntro();", "// (essai Naruto HD : pas d'introduction)")],
}

ENTREE = r"""
import './js/main.js';
import { G, initMatch } from './js/game/state.js';
import { showScreen } from './js/core/dom.js';
import { requestLock } from './js/game/input.js';
import { CHARS } from './js/data/characters.js';
import { installer, REGLAGES } from './mockups/naruto-hd-anim.js';

installer(G);
const $ = id => document.getElementById(id);
const cv = $('game');

// --- le canevas : 960x600 comme le jeu, ou à la résolution de l'écran
REGLAGES.canevas = 'jeu';
function resolution() {
  if (REGLAGES.canevas === 'net') {
    const r = cv.getBoundingClientRect(), d = window.devicePixelRatio || 1;
    cv.width = Math.round(r.width * d); cv.height = Math.round(r.height * d);
  } else { cv.width = 960; cv.height = 600; }
}
window.addEventListener('resize', resolution);

// --- l'adversaire
const sel = $('hdAdv');
for (const [k, c] of Object.entries(CHARS)) {
  if (c.cache || c.hidden) continue;
  const o = document.createElement('option'); o.value = k; o.textContent = (c.name || k) + (k === 'naruto' ? ' (16×20 du jeu)' : '');
  sel.appendChild(o);
}
sel.value = 'naruto';

function lancer() {
  showScreen(null);
  initMatch(false, 'naruto', sel.value, 1);
  requestLock();
  $('hdInvite').classList.add('hidden');
}
// IA contre IA : la démo du jeu (Naruto contre Leon), pour regarder les
// animations sans avoir à jouer. Naruto est toujours le joueur de gauche.
function regarder() {
  showScreen(null);
  initMatch(true);
  $('hdInvite').classList.add('hidden');
}

// --- les réglages
const RALENTIS = [1, .5, .25];
let ralenti = 0;
function maj() {
  for (const b of document.querySelectorAll('#hdPanneau [data-tech]')) b.classList.toggle('on', b.dataset.tech === REGLAGES.technique);
  for (const b of document.querySelectorAll('#hdPanneau [data-can]')) b.classList.toggle('on', b.dataset.can === REGLAGES.canevas);
  for (const b of document.querySelectorAll('#hdPanneau [data-ral]')) b.classList.toggle('on', +b.dataset.ral === ralenti);
  window.__RALENTI = RALENTIS[ralenti];
  $('hdEtat').textContent = { A: 'Pièces articulées', B: 'Images dessinées', jeu: 'Jeu actuel (16×20)' }[REGLAGES.technique]
    + (RALENTIS[ralenti] < 1 ? ' · ralenti ×' + RALENTIS[ralenti] : '');
}
function technique(t) { REGLAGES.technique = t; maj(); }
document.querySelectorAll('#hdPanneau [data-tech]').forEach(b => b.onclick = () => technique(b.dataset.tech));
document.querySelectorAll('#hdPanneau [data-can]').forEach(b => b.onclick = () => { REGLAGES.canevas = b.dataset.can; resolution(); maj(); });
document.querySelectorAll('#hdPanneau [data-ral]').forEach(b => b.onclick = () => { ralenti = +b.dataset.ral; maj(); });
$('hdRelancer').onclick = lancer;
$('hdJouer').onclick = lancer;
$('hdRegarder').onclick = regarder;
$('hdRegarder2').onclick = regarder;
$('hdReplier').onclick = () => $('hdPanneau').classList.toggle('replie');
// En plein match (souris capturée), les touches 1 à 5 suffisent.
window.addEventListener('keydown', e => {
  if (e.code === 'Digit1') technique('A');
  else if (e.code === 'Digit2') technique('B');
  else if (e.code === 'Digit3') technique('jeu');
  else if (e.code === 'Digit4') { REGLAGES.canevas = REGLAGES.canevas === 'net' ? 'jeu' : 'net'; resolution(); maj(); }
  else if (e.code === 'Digit5') { ralenti = (ralenti + 1) % RALENTIS.length; maj(); }
});
maj();
// Le jeu démarre sur l'écran titre ; on le cache sous l'invitation. Le calque
// de l'introduction, jamais jouée ici, resterait posé devant et boirait les clics.
showScreen(null);
$('scr-intro').classList.add('hidden');
"""

PANNEAU = r"""
<style>
#hdPanneau{position:fixed;top:10px;left:10px;z-index:9999;width:252px;font:600 12px/1.35 'Barlow',system-ui,sans-serif;
  color:#eaf2ff;background:rgba(10,14,26,.92);border:2px solid #2a3a6a;border-radius:10px;padding:10px 10px 8px;
  box-shadow:0 10px 30px rgba(0,0,0,.5)}
#hdPanneau h2{font:14px 'Archivo Black',sans-serif;color:#ffd83a;letter-spacing:.5px;margin:0 0 6px;display:flex;justify-content:space-between;align-items:center}
#hdPanneau h2 button{background:none;border:0;color:#8fa3cc;font:700 14px system-ui;cursor:pointer;padding:0 2px}
#hdPanneau .lbl{color:#8fa3cc;font-size:11px;text-transform:uppercase;letter-spacing:.8px;margin:8px 0 3px}
#hdPanneau .seg{display:flex;gap:3px}
#hdPanneau .seg button,#hdPanneau .act{flex:1;background:#18213d;border:1px solid #2e3d6e;color:#cfe0ff;border-radius:6px;
  padding:5px 4px;font:700 11.5px 'Barlow',system-ui,sans-serif;cursor:pointer;line-height:1.15}
#hdPanneau .seg button.on{background:#ffd83a;border-color:#ffd83a;color:#141824}
#hdPanneau .seg button small{display:block;font-weight:600;font-size:10px;opacity:.7}
#hdPanneau select{width:100%;background:#18213d;border:1px solid #2e3d6e;color:#cfe0ff;border-radius:6px;padding:4px;font:600 12px 'Barlow',sans-serif}
#hdPanneau .act{display:block;width:100%;margin-top:5px;background:#2f6bff;border-color:#2f6bff;color:#fff}
#hdPanneau .aide{color:#8fa3cc;font-size:11px;margin-top:8px}
#hdPanneau .aide b{color:#cfe0ff}
#hdPanneau #hdEtat{color:#5df08a;font-size:11.5px}
#hdPanneau.replie .corps{display:none}
#hdInvite{position:absolute;inset:0;z-index:60;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;
  background:rgba(8,10,20,.72);font-family:'Archivo Black',sans-serif;color:#fff;text-align:center}
#hdInvite p{font:600 15px 'Barlow',sans-serif;color:#cfe0ff;max-width:520px}
#hdInvite button{font:22px 'Archivo Black',sans-serif;background:#ffd83a;color:#141824;border:0;border-radius:12px;padding:14px 28px;cursor:pointer;
  box-shadow:0 6px 0 #b3400a}
</style>
<div id="hdPanneau">
  <h2>Naruto HD — essai <button id="hdReplier" title="Replier">▾</button></h2>
  <div id="hdEtat"></div>
  <div class="corps">
    <div class="lbl">Technique d'animation</div>
    <div class="seg">
      <button data-tech="A">Pièces articulées<small>touche 1</small></button>
      <button data-tech="B">Images dessinées<small>touche 2</small></button>
      <button data-tech="jeu">Jeu actuel<small>touche 3</small></button>
    </div>
    <div class="lbl">Canevas du jeu</div>
    <div class="seg">
      <button data-can="jeu">960×600 (actuel)</button>
      <button data-can="net">Net (écran)<small>touche 4</small></button>
    </div>
    <div class="lbl">Vitesse</div>
    <div class="seg">
      <button data-ral="0">×1</button><button data-ral="1">×½</button><button data-ral="2">×¼<small>touche 5</small></button>
    </div>
    <div class="lbl">Adversaire</div>
    <select id="hdAdv"></select>
    <button class="act" id="hdRelancer">Relancer le match</button>
    <button class="act" id="hdRegarder2" style="background:#18213d;border-color:#2e3d6e">Regarder (IA contre IA)</button>
    <div class="aide">Tu joues Naruto (à gauche). <b>Échap</b> met en pause et libère la souris pour cliquer ici ; en plein match, les touches <b>1 à 5</b> suffisent.</div>
  </div>
</div>
"""

INVITE = r"""<div id="hdInvite"><div style="font-size:28px;color:#ffd83a">NARUTO HD — FAUX MATCH</div>
<p>Le vrai jeu, avec ton Naruto 64×80 animé. Change de technique en plein match avec les touches 1, 2 et 3 pour comparer.</p>
<div style="display:flex;gap:14px"><button id="hdJouer">JOUER</button><button id="hdRegarder" style="background:#2f6bff;color:#fff;box-shadow:0 6px 0 #1a3a99">REGARDER L'IA</button></div></div>"""


def fabriquer(sortie):
    lire = lambda c: io.open(os.path.join(J.REPO, c), encoding='utf-8').read()
    modules = {c: lire(c) for c in ('mockups/naruto-hd-anim.js', 'mockups/naruto-hd-anim.donnees.js')}
    n = J.fabriquer(sortie, rustines=RUSTINES, modules_en_plus=modules, entree=ENTREE,
                    corps_en_plus=PANNEAU, titre='Naruto HD — faux match')
    # l'invitation à jouer, posée dans le cadre du jeu
    html = io.open(sortie, encoding='utf-8').read()
    ancre = '<canvas id="game" width="960" height="600"></canvas>'
    assert html.count(ancre) == 1
    html = html.replace(ancre, ancre + '\n' + INVITE)
    io.open(sortie, 'w', encoding='utf-8', newline='\n').write(html)
    return len(html)


if __name__ == '__main__':
    sortie = sys.argv[1] if len(sys.argv) > 1 else os.path.join(J.REPO, '.essais', 'naruto-hd-match.html')
    print(sortie, fabriquer(sortie), 'caractères')
