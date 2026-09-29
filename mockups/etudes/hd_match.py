# -*- coding: utf-8 -*-
# LE FAUX MATCH DES PERSOS HD : le vrai jeu, autonome (un seul fichier), où
# le joueur de gauche (Naruto ou Jingle Bells) est dessiné en 64x80 et animé —
# images dessinées ou pièces articulées, au choix, en plein match. Rien ne change dans le jeu : les deux
# appels à window.__HD n'existent que dans ce fichier fabriqué.
#
# Lancer : py mockups/etudes/hd_match.py [sortie]
#   (après py mockups/etudes/hd_anim.py tous, qui refait les données)
import io, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import jeu_autonome as J

# Les persos grandissent de 25 % sur le terrain (demandé le 29/09) : le
# DESSIN seulement, la zone d'attrapé et tout le gameplay restent les mêmes.
# Tout grandit depuis les pieds (p.y + 30*SCALE) ; ce qui se place par rapport
# au sprite (ombre, étiquette P1, orbes, pistolet, disque tenu) suit.
PIEDS = "ctx.translate(0, 60 * SCALE); ctx.scale(TAILLE_(), TAILLE_()); ctx.translate(0, -60 * SCALE);"

RUSTINES = {
    # 1. Le sprite du joueur : si le module HD le prend en charge, il le
    #    dessine lui-même (avec ses propres bascules de plongeon, etc.).
    'js/render/render.js': [
        ("const SCALE = 1.6;", "const SCALE = 1.6;\nconst TAILLE_ = () => window.__TAILLE || 1;"),
        ("  const img = jeu[fr] || c.frames[fr];\n  ctx.save();\n  ctx.translate(p.x, p.y - 30 * SCALE);",
         "  const img = jeu[fr] || c.frames[fr];\n  if (window.__HD && window.__HD.dessiner(ctx, p, fr)) { } else {\n"
         "  ctx.save();\n  ctx.translate(p.x, p.y - 30 * SCALE);\n  " + PIEDS),
        ("  drawShadow(p.x, p.y, 17 * SCALE * (",
         "  drawShadow(p.x, p.y - (TAILLE_() - 1) * 22, TAILLE_() * 17 * SCALE * ("),
        ("    ctx.translate(g.x, g.y - 30 * SCALE);", "    ctx.translate(g.x, g.y - 30 * SCALE);\n    " + PIEDS),
        ("texteMonde(etiquetteJoueur(p), p.x, p.y - 48 * SCALE);",
         "texteMonde(etiquetteJoueur(p), p.x, p.y - 48 * SCALE - (TAILLE_() - 1) * 96);"),
        ("  const y = p.y - 52 * SCALE;", "  const y = p.y - 52 * SCALE - (TAILLE_() - 1) * 96;"),
        ("  const cy = p.y - 30 * SCALE + 13 * 3 * SCALE;", "  const cy = p.y + 30 * SCALE - TAILLE_() * 21 * SCALE;"),
        ("    const l = 8 * 3 * SCALE, h = 8 * 3 * SCALE;\n    ctx.save();\n    ctx.translate(p.x + p.face * 20 * SCALE, p.y + 5 * SCALE);",
         "    const l = 8 * 3 * SCALE * TAILLE_(), h = 8 * 3 * SCALE * TAILLE_();\n    ctx.save();\n"
         "    ctx.translate(p.x + p.face * 20 * SCALE * TAILLE_(), p.y + 30 * SCALE - 25 * SCALE * TAILLE_());"),
        # Le disque tenu se DESSINE dans la main (window.__disqueTenu) ; sa
        # position de jeu ne change pas. Il se range avec les joueurs selon
        # cette place dessinée.
        ("    let drewDisc = false;\n    for (const p of ps) {\n      if (!drewDisc && G.disc.y < p.y) { drawDisc(); drewDisc = true; }",
         "    let drewDisc = false;\n"
         "    const dv = window.__disqueTenu ? window.__disqueTenu(G.disc) : null;\n"
         "    const drawDiscVu = () => { if (!dv) return drawDisc(); const x = G.disc.x, y = G.disc.y;"
         " G.disc.x = dv.x; G.disc.y = dv.y; drawDisc(); G.disc.x = x; G.disc.y = y; };\n"
         "    for (const p of ps) {\n      if (!drewDisc && (dv ? dv.y : G.disc.y) < p.y) { drawDiscVu(); drewDisc = true; }"),
        ("    if (!drewDisc) drawDisc();\n    // Le Brasier de Donald", "    if (!drewDisc) drawDiscVu();\n    // Le Brasier de Donald"),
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
    # 6. Après un but, la démo repart avec SON perso HD, pas Naruto contre Leon
    'js/game/actions.js': [("if (G.demo) { initMatch(true); return; }",
                            "if (G.demo) { if (window.__rejouerDemo) window.__rejouerDemo(); else initMatch(true); return; }")],
}

ENTREE = r"""
import './js/main.js';
import { G, initMatch } from './js/game/state.js';
import { showScreen } from './js/core/dom.js';
import { requestLock } from './js/game/input.js';
import { CHARS } from './js/data/characters.js';
import { makePlayer } from './js/game/state.js';
import { installer, REGLAGES, PERSOS_HD } from './mockups/persos-hd-anim.js';

installer(G);
const $ = id => document.getElementById(id);

// --- les persos +25 % (le dessin seulement) et le disque tenu dans la main
window.__TAILLE = 1.25;
window.__disqueTenu = d => {
  const h = d.heldBy;
  if (!h) return null;
  // ce que le jeu ajoute à la place « tenue » : le flottement, et la feinte
  const bob = Math.sin(G.now * 6) * 2;
  const ex = d.x - (h.x + h.face * 20), ey = d.y - h.y - bob;
  // À l'engagement, le jeu tient le disque ailleurs : on le laisse où il est.
  if (Math.abs(ex) > 80 || Math.abs(ey) > 80) return null;
  const fx = h.feintT > 0 ? ex : 0, fy = h.feintT > 0 ? ey : 0;
  const m = window.__HD.main(h);
  // Naruto HD : dans sa main, sans flotter
  if (m) return { x: m.x + fx, y: m.y + fy };
  // les persos 16x20 : leurs mains tombent sur la rangée 12-13 du sprite
  return { x: h.x + h.face * 27 + fx, y: h.y + 3 + bob + fy };
};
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

// --- son perso HD
const selPerso = $('hdPerso');
const NOMS = { naruto: 'Naruto', jingle: 'Jingle Bells', leon: 'Leon', fricadelle: 'Gardien Éternel', mamie: 'Mamie Trayette', yuki: 'Yuki' };
for (const k of PERSOS_HD) {
  const o = document.createElement('option'); o.value = k; o.textContent = NOMS[k] || k; selPerso.appendChild(o);
}
selPerso.value = 'yuki';
// --- l'adversaire
const sel = $('hdAdv');
for (const [k, c] of Object.entries(CHARS)) {
  if (c.cache || c.hidden) continue;
  const o = document.createElement('option'); o.value = k; o.textContent = (c.name || k) + ' (16×20 du jeu)';
  sel.appendChild(o);
}
sel.value = 'naruto';

function lancer() {
  window.__rejouerDemo = null;
  showScreen(null);
  initMatch(false, selPerso.value, sel.value, 1);
  requestLock();
  $('hdInvite').classList.add('hidden');
}
// IA contre IA : la démo du jeu, avec SON perso HD à gauche et l'adversaire
// choisi, pour regarder les animations sans avoir à jouer.
function regarder() {
  showScreen(null);
  window.__rejouerDemo = rejouer;
  rejouer();
  $('hdInvite').classList.add('hidden');
}
function rejouer() {
  initMatch(true);
  const a = makePlayer(selPerso.value, 1, false, 1), b = makePlayer(sel.value, 2, false, 1);
  a.foe = b; b.foe = a;
  G.p1 = a; G.p2 = b;
  G.disc.heldBy = a; a.holding = true;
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
  if (e.code === 'Digit1') technique('B');
  else if (e.code === 'Digit2') technique('A');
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
  <h2>Persos HD — essai <button id="hdReplier" title="Replier">▾</button></h2>
  <div id="hdEtat"></div>
  <div class="corps">
    <div class="lbl">Technique d'animation</div>
    <div class="seg">
      <button data-tech="B">Images dessinées<small>touche 1</small></button>
      <button data-tech="A">Pièces articulées<small>touche 2</small></button>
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
    <div class="lbl">Ton perso HD</div>
    <select id="hdPerso"></select>
    <div class="lbl">Adversaire</div>
    <select id="hdAdv"></select>
    <button class="act" id="hdRelancer">Relancer le match</button>
    <button class="act" id="hdRegarder2" style="background:#18213d;border-color:#2e3d6e">Regarder (IA contre IA)</button>
    <div class="aide">Tu joues ton perso HD (à gauche). <b>Échap</b> met en pause et libère la souris pour cliquer ici ; en plein match, les touches <b>1 à 5</b> suffisent.</div>
  </div>
</div>
"""

INVITE = r"""<div id="hdInvite"><div style="font-size:28px;color:#ffd83a">PERSOS HD — FAUX MATCH</div>
<p>Le vrai jeu, avec tes persos 64×80 animés (Yuki, Mamie, Gardien, Leon, Jingle Bells ou Naruto, à choisir dans le panneau), 25 % plus grands. Touche 1 : images dessinées ; 2 : pièces articulées ; 3 : le jeu actuel.</p>
<div style="display:flex;gap:14px"><button id="hdJouer">JOUER</button><button id="hdRegarder" style="background:#2f6bff;color:#fff;box-shadow:0 6px 0 #1a3a99">REGARDER L'IA</button></div></div>"""


def fabriquer(sortie):
    lire = lambda c: io.open(os.path.join(J.REPO, c), encoding='utf-8').read()
    modules = {c: lire(c) for c in ('mockups/persos-hd-anim.js', 'mockups/naruto-hd-anim.donnees.js',
                                    'mockups/jingle-hd-anim.donnees.js', 'mockups/leon-hd-anim.donnees.js',
                                    'mockups/gardien-hd-anim.donnees.js', 'mockups/mamie-hd-anim.donnees.js',
                                    'mockups/yuki-hd-anim.donnees.js')}
    n = J.fabriquer(sortie, rustines=RUSTINES, modules_en_plus=modules, entree=ENTREE,
                    corps_en_plus=PANNEAU, titre='Persos HD — faux match')
    # l'invitation à jouer, posée dans le cadre du jeu
    html = io.open(sortie, encoding='utf-8').read()
    ancre = '<canvas id="game" width="960" height="600"></canvas>'
    assert html.count(ancre) == 1
    html = html.replace(ancre, ancre + '\n' + INVITE)
    io.open(sortie, 'w', encoding='utf-8', newline='\n').write(html)
    return len(html)


if __name__ == '__main__':
    sortie = sys.argv[1] if len(sys.argv) > 1 else os.path.join(J.REPO, '.essais', 'persos-hd-match.html')
    print(sortie, fabriquer(sortie), 'caractères')
