// ---------------------------------------------------------------------------
// LE VAISSEAU AEROWORLD (le prompt, section 5) : on s'y promène librement.
//   à gauche   le COCKPIT (la carte de la planète, les chapitres)
//              la console DÉCO (placer les meubles, nom et couleur du vaisseau)
//   au centre  le SALON, ses meubles ; Léon, fixe ; Neegy sur son lit médical
//   à droite   la MACHINE À CAISSES, la MACHINE À SOUS juste à côté,
//              la GARDE-ROBE (mannequin) et le casier (inventaire)
// ---------------------------------------------------------------------------
import { M, ajouterPnj, ajouterProp, chargerSalle } from './moteur.js';
import { C, L, parler, cine, entrerSalle, nouveauJoueur, preparerMonde } from './contexte.js';
import { APPARENCES, hdDe } from './personnages.js';
import { machineCaisses, machineASous, gardeRobe, inventaire } from './machines.js';
import { dessinerMeuble } from './meubles.js';
import { OBJETS } from './donnees/objets.js';
import { ecran, el, echapper, fermerEcrans, objectif, toast, hud, invite } from './ui.js';
import { sauver } from './sauvegarde.js';
import { ombreSol, neon } from './decors.js';
import { Mouse } from '../game/state.js';
import { sfx } from '../audio/audio.js';

export const SALLE_VAISSEAU = { id: 'vaisseau', decor: 'vaisseau', bornes: [50, 206, 910, 540], depart: [480, 470] };

// ---- les stations, dessinées au canvas ---------------------------------------
function station(x, y, nom, couleur, dessin, action, h = 80) {
  return ajouterProp({ x, y, h, portee: 86, invite: nom, dessiner(g, p, t) { dessin(g, x, y, t, couleur); }, action });
}
function holoTable(g, x, y, t) {
  ombreSol(g, x, y + 4, 50, 10);
  g.fillStyle = '#9aaac0'; g.fillRect(x - 40, y - 26, 80, 26); g.fillStyle = '#c8d4e2'; g.fillRect(x - 44, y - 32, 88, 8);
  // la planète holographique qui tourne
  g.save(); g.globalAlpha = .55 + .15 * Math.sin(t * 3);
  const d = g.createRadialGradient(x, y - 70, 4, x, y - 70, 30); d.addColorStop(0, '#9ff6ff'); d.addColorStop(1, 'rgba(53,224,255,.1)');
  g.fillStyle = d; g.beginPath(); g.arc(x, y - 70, 28, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#35e0ff'; g.lineWidth = 1.5;
  for (let i = 0; i < 3; i++) { g.beginPath(); g.ellipse(x, y - 70, 28 * Math.abs(Math.cos(t + i)), 28, 0, 0, Math.PI * 2); g.stroke(); }
  g.fillStyle = 'rgba(53,224,255,.18)'; g.beginPath(); g.moveTo(x - 30, y - 32); g.lineTo(x - 22, y - 70); g.lineTo(x + 22, y - 70); g.lineTo(x + 30, y - 32); g.fill();
  g.restore();
}
function borne(g, x, y, t, c, ecranTxt) {
  ombreSol(g, x, y + 2, 34, 8);
  g.fillStyle = '#e8eef6'; g.beginPath(); g.roundRect(x - 30, y - 96, 60, 96, 10); g.fill();
  g.strokeStyle = '#9aaac0'; g.lineWidth = 2; g.stroke();
  g.fillStyle = '#0d1222'; g.fillRect(x - 22, y - 86, 44, 36);
  g.save(); g.shadowColor = c; g.shadowBlur = 12; g.fillStyle = c; g.font = '9px "Archivo Black"'; g.textAlign = 'center'; g.fillText(ecranTxt, x, y - 64); g.restore();
  g.fillStyle = c; g.globalAlpha = .6 + .4 * Math.sin(t * 4 + x); g.fillRect(x - 22, y - 44, 44, 4); g.globalAlpha = 1;
}
function machineCaisse(g, x, y, t) {
  ombreSol(g, x, y + 2, 44, 9);
  g.fillStyle = '#e8eef6'; g.beginPath(); g.roundRect(x - 40, y - 104, 80, 104, 12); g.fill();
  g.fillStyle = '#0d1222'; g.beginPath(); g.roundRect(x - 30, y - 94, 60, 52, 6); g.fill();
  // la caisse qui tourne dans la vitrine
  g.save(); g.translate(x, y - 68); g.scale(Math.cos(t * 2), 1);
  g.fillStyle = '#6a4a2a'; g.fillRect(-14, -12, 28, 24); g.strokeStyle = '#ffd83a'; g.lineWidth = 2; g.strokeRect(-14, -12, 28, 24); g.restore();
  g.fillStyle = '#5df08a'; g.fillRect(x - 30, y - 34, 60, 8);
  g.fillStyle = '#111318'; g.font = '8px "Archivo Black"'; g.textAlign = 'center'; g.fillText('CAISSES', x, y - 27);
}
function machineSous(g, x, y, t) {
  ombreSol(g, x, y + 2, 40, 9);
  g.fillStyle = '#f2698c'; g.beginPath(); g.roundRect(x - 34, y - 110, 68, 110, [24, 24, 8, 8]); g.fill();
  g.fillStyle = '#fff'; g.fillRect(x - 26, y - 82, 52, 26);
  const s = ['❤️', '⚡', '💥'];
  g.font = '14px system-ui'; g.textAlign = 'center'; for (let i = 0; i < 3; i++) g.fillText(s[(Math.floor(t * 6) + i) % 3], x - 17 + i * 17, y - 63);
  for (let i = 0; i < 8; i++) { g.fillStyle = Math.floor(t * 8 + i) % 2 ? '#ffd83a' : '#fff6c8'; g.beginPath(); g.arc(x - 28 + i * 8, y - 100, 2.5, 0, Math.PI * 2); g.fill(); }
  g.strokeStyle = '#c8302a'; g.lineWidth = 4; g.beginPath(); g.moveTo(x + 34, y - 70); g.lineTo(x + 44, y - 90); g.stroke();
  g.fillStyle = '#c8302a'; g.beginPath(); g.arc(x + 44, y - 92, 5, 0, Math.PI * 2); g.fill();
}
function mannequin(g, x, y, t) {
  ombreSol(g, x, y + 2, 26, 7);
  g.fillStyle = '#c9ccd4'; g.fillRect(x - 3, y - 30, 6, 30); g.fillRect(x - 16, y - 2, 32, 4);
  g.fillStyle = '#e8eef6'; g.beginPath(); g.ellipse(x, y - 62, 18, 30, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#ffd83a'; g.fillRect(x - 18, y - 70, 36, 8);
  g.beginPath(); g.arc(x, y - 98, 9, 0, Math.PI * 2); g.fillStyle = '#e8eef6'; g.fill();
}
function casier(g, x, y) {
  ombreSol(g, x, y + 2, 30, 7);
  g.fillStyle = '#c8d4e2'; g.fillRect(x - 26, y - 90, 52, 90);
  g.strokeStyle = '#9aaac0'; g.lineWidth = 2; g.strokeRect(x - 26, y - 90, 26, 90); g.strokeRect(x, y - 90, 26, 90);
  g.fillStyle = '#35e0ff'; g.fillRect(x - 6, y - 50, 3, 10); g.fillRect(x + 3, y - 50, 3, 10);
}
function litMedical(g, x, y) {
  ombreSol(g, x, y + 4, 80, 12);
  g.fillStyle = '#c9ccd4'; g.fillRect(x - 70, y - 30, 140, 30);
  g.fillStyle = '#f4f8fc'; g.fillRect(x - 70, y - 40, 140, 14);
  g.fillStyle = '#9aaac0'; g.fillRect(x - 74, y - 60, 8, 60);
  // le moniteur cardiaque
  g.fillStyle = '#0d1222'; g.fillRect(x + 76, y - 100, 44, 30);
  g.strokeStyle = '#5df08a'; g.lineWidth = 1.5; g.beginPath();
  for (let i = 0; i <= 40; i++) { const v = (i + M.temps * 30) % 40; g.lineTo(x + 78 + i, y - 85 - (v > 18 && v < 22 ? (v - 18) * 4 : 0)); }
  g.stroke();
}

// ---- entrer dans le vaisseau --------------------------------------------------
export function entrerVaisseau(fx) {
  const p = C.partie;
  const j = entrerSalle(SALLE_VAISSEAU);
  const chap1 = p.progression.finis.includes(1);
  // le nom du vaisseau, au mur (on le change à la console DÉCO)
  ajouterProp({ x: 480, y: 0, sol: true, dessiner(g) { neon(g, p.vaisseau.nom, 480, 198, p.vaisseau.coque, 15); } });
  // les meubles du joueur
  for (const m of p.meubles) ajouterProp({ meuble: m, x: m.x, y: m.y, sol: !!(OBJETS[m.id] && OBJETS[m.id].sol), dy: 0, dessiner(g, pr, t) { dessinerMeuble(g, pr.meuble, t); } });
  station(110, 262, 'CARTE DU MONDE', '#35e0ff', holoTable, () => carte(fx.lancerChapitre));
  station(250, 250, 'DÉCO DU VAISSEAU', '#f2698c', (g, x, y, t, c) => borne(g, x, y, t, c, 'DÉCO'), () => deco(fx.rafraichir));
  station(600, 250, 'MACHINE À CAISSES', '#5df08a', machineCaisse, () => machineCaisses(p, fx.rafraichir));
  station(700, 250, 'MACHINE À SOUS', '#f2698c', machineSous, () => machineASous(p, fx.rafraichir));
  station(800, 252, 'GARDE-ROBE', '#ffd83a', mannequin, () => gardeRobe(p, fx.rafraichir, (stats) => fx.creation(stats)));
  station(888, 252, 'INVENTAIRE', '#35e0ff', casier, () => inventaire(p, fx.rafraichir));
  // Léon (fixe), et Neegy blessé après le chapitre 1
  const leon = ajouterPnj({ ck: 'leon', x: 200, y: 420, face: 1, nom: 'LÉON', couleurNom: '#9fe8ff', invite: 'PARLER',
    async parler() { cine(true); await parler(dialogueLeon(p)); cine(false); } });
  if (chap1) {
    // Neegy, allongé sur son lit médical : le dessin debout, couché sur le côté
    const H = hdDe(APPARENCES.neegy);
    ajouterProp({ x: 760, y: 470, h: 60, portee: 110, invite: 'PARLER À NEEGY',
      dessiner(g, pr, t) {
        litMedical(g, 760, 470);
        const img = H.image('attente', 0);
        if (img) {
          g.save(); g.translate(756, 404 + Math.sin(t * 1.6) * .8); g.rotate(-Math.PI / 2);
          g.imageSmoothingEnabled = false; g.drawImage(img, -32 * 1.5, -40 * 1.5, 64 * 1.5, 80 * 1.5);
          g.restore();
        }
        // la couverture
        g.fillStyle = '#9fd8ff'; g.fillRect(770, 418, 54, 26); g.fillStyle = '#c8ecff'; g.fillRect(770, 418, 54, 5);
      },
      async action() { cine(true); await parler(dialogueNeegy(p)); cine(false); } });
  }
  cine(false);
  objectif(p.caisses.length ? `📦 ${p.caisses.length} caisse${p.caisses.length > 1 ? 's' : ''} à ouvrir` : '');
  return j;
}

// Les dialogues évolutifs
function dialogueLeon(p) {
  const n = (p.progression.vus.leon = (p.progression.vus.leon || 0) + 1);
  sauver(p);
  if (!p.progression.finis.includes(1)) return [L('leon', 'Le vaisseau est à toi. Le cockpit te mène où tu veux sur Aeroworld.')];
  const l = [
    [L('leon', 'Tu as fait ce qu\'il fallait. Il va s\'en sortir.'), L('leon', 'Laisse-le se reposer. Quand il pourra parler, on saura à qui on a affaire.')],
    [L('leon', 'J\'ai fouillé les archives de Raccoon City. Les robots dorés… leurs pièces viennent d\'une usine fermée depuis dix ans.'), L('heros', 'Fermée… mais quelqu\'un les fabrique encore.')],
    [L('leon', 'Ouvre tes caisses, équipe-toi. Ce qui nous attend sera pire que Kirkito.')],
  ];
  return l[(n - 1) % l.length];
}
function dialogueNeegy(p) {
  const n = (p.progression.vus.neegy = (p.progression.vus.neegy || 0) + 1);
  sauver(p);
  const l = [
    [L('neegy', '…Tu m\'as ramené. Pourquoi ?'), L('heros', 'Parce que tu sais où elle est.'), L('neegy', 'Je sais qui l\'a prise. Pas où elle est. Pas encore.')],
    [L('neegy', 'Ce visage doré… c\'est leur marque. Tous ceux qui travaillent pour *lui* la portent.'), L('heros', 'Lui ? Qui ?'), L('neegy', 'Quelqu\'un qui a fait de Kirkito un simple coursier.')],
    [L('neegy', 'Repose-toi aussi. Le prochain chapitre ne sera pas tendre.')],
  ];
  return l[(n - 1) % l.length];
}

// ---- LA CARTE DU MONDE (cockpit) ---------------------------------------------------
const CHAPITRES = [
  { n: 1, nom: 'LE KIDNAPPING', lieu: 'AEROPOLIS', x: 38, y: 46 },
  { n: 2, nom: '???', lieu: 'BIENTÔT', x: 62, y: 32 },
  { n: 3, nom: '???', lieu: 'BIENTÔT', x: 58, y: 66 },
];
function carte(lancer) {
  const p = C.partie;
  const e = ecran(`<div class="hTitre">AEROWORLD<small>CARTE DU MONDE · CHOISIS TA DESTINATION</small></div>
    <div style="position:relative;flex:1;min-height:0;display:flex;align-items:center;justify-content:center">
      <div class="planete" style="position:relative;height:100%;aspect-ratio:1;border-radius:50%;background:radial-gradient(circle at 30% 28%,rgba(255,255,255,.45),transparent 22%),radial-gradient(ellipse 16% 11% at 36% 48%,#5df08a 60%,transparent 64%),radial-gradient(ellipse 9% 14% at 44% 56%,#3cbf68 60%,transparent 64%),radial-gradient(ellipse 13% 8% at 64% 33%,#e8d080 60%,transparent 64%),radial-gradient(ellipse 8% 6% at 70% 38%,#c8a860 60%,transparent 64%),radial-gradient(ellipse 12% 9% at 58% 68%,#5df08a 60%,transparent 64%),radial-gradient(ellipse 22% 6% at 50% 12%,#f4fbff 60%,transparent 64%),radial-gradient(circle at 35% 30%,#9ff6ff,#2a6ab0 45%,#0a1a3a 75%);
        box-shadow:0 0 6cqh rgba(53,224,255,.5), inset -4cqh -3cqh 6cqh rgba(0,0,20,.6);border:.5cqh solid #111318"></div>
    </div>
    <div class="hPied"><span class="hAide">Le retour au vaisseau n'est possible qu'à la fin d'un chapitre.</span><span style="flex:1"></span><button class="hBtn retour">RETOUR</button></div>`);
  const pl = e.querySelector('.planete');
  for (const c of CHAPITRES) {
    const ok = c.n === 1, fini = p.progression.finis.includes(c.n);
    const b = el('button', 'hBtn petit ' + (ok ? (fini ? 'vert' : 'jaune') : ''), `${ok ? (fini ? '✔' : '▶') : '🔒'} CH.${c.n} · ${c.nom}<br><small style="font-size:1.2cqh;opacity:.7">${c.lieu}</small>`);
    b.style.cssText = `position:absolute;left:${c.x}%;top:${c.y}%;transform:translate(-50%,-50%);text-align:center;line-height:1.1`;
    if (!ok) b.disabled = true;
    b.onclick = () => { sfx('select'); fermerEcrans(); lancer(c.n); };
    pl.appendChild(b);
  }
  e.querySelector('.retour').onclick = () => { sfx('select'); fermerEcrans(); };
}

// ---- LA DÉCO : placer les meubles, nommer et colorer le vaisseau ----------------------
export const DECO = { actif: false, prise: null };
function deco(rafraichir) {
  const p = C.partie;
  DECO.actif = true; DECO.prise = null;
  M.controle = false; hud(false); invite(null);
  const e = ecran(`<div class="hCarte" style="margin-top:auto;display:flex;gap:1.4cqw;align-items:center;padding:1.4cqh 1.4cqw">
      <b style="font:900 2.4cqh 'Archivo Black'">DÉCO</b>
      <span class="hAide" style="color:#3a4256;flex:1">Glisse un meuble à la souris · <kbd>R</kbd> ou clic droit : le retourner. ${p.meubles.length ? '' : 'Ouvre des caisses meuble pour en avoir !'}</span>
      <span class="hEtiquette" style="color:#3a4256;min-width:0">NOM</span><input class="hChamp nom" maxlength="16" style="width:16cqw;font-size:2cqh;padding:.4cqh .6cqw">
      <span class="hEtiquette" style="color:#3a4256;min-width:0">NÉONS</span><div class="hCouleurs neons"></div>
      <button class="hBtn vert fini">TERMINÉ</button></div>`, 'transparent');
  e.style.background = 'none'; e.style.pointerEvents = 'none';
  e.firstElementChild.style.pointerEvents = 'auto';
  const nom = e.querySelector('.nom'); nom.value = p.vaisseau.nom;
  nom.oninput = () => { p.vaisseau.nom = nom.value.toUpperCase() || 'AEROWORLD'; sauver(p); };
  const box = e.querySelector('.neons');
  for (const c of ['#35e0ff', '#f2698c', '#5df08a', '#ffd83a', '#b45cff', '#ff5340']) {
    const d = el('div', 'hPastille' + (p.vaisseau.coque === c ? ' on' : '')); d.style.background = c;
    d.onclick = () => { p.vaisseau.coque = c; sauver(p); box.querySelectorAll('.hPastille').forEach(x => x.classList.toggle('on', x === d)); sfx('move'); };
    box.appendChild(d);
  }
  e.querySelector('.fini').onclick = () => { DECO.actif = false; sauver(p); fermerEcrans(); M.controle = true; hud(true); sfx('select'); rafraichir(); };
}
// la souris pendant la déco (appelée par le contrôleur)
export function sourisDeco(ev, bas) {
  if (!DECO.actif) return false;
  const p = C.partie;
  if (bas) {
    let mieux = null, dm = 60;
    for (const pr of M.props) if (pr.meuble) {
      const d = OBJETS[pr.meuble.id], [w, h] = d.taille;
      const dx = Math.abs(Mouse.x - pr.x), dy = pr.y - Mouse.y;
      if (dx < w / 2 + 6 && dy > -10 && dy < h + 10 && dx < dm) { dm = dx; mieux = pr; }
    }
    if (mieux && ev.button === 2) { mieux.meuble.rot = -(mieux.meuble.rot || 1); sfx('move'); sauver(p); return true; }
    DECO.prise = mieux ? { pr: mieux, dx: mieux.x - Mouse.x, dy: mieux.y - Mouse.y } : null;
    if (mieux) sfx('select');
  } else if (DECO.prise) { DECO.prise = null; sauver(p); sfx('catch'); }
  return true;
}
export function majDeco() {
  if (!DECO.actif || !DECO.prise) return;
  const { pr, dx, dy } = DECO.prise, d = OBJETS[pr.meuble.id];
  pr.x = pr.meuble.x = Math.max(40, Math.min(920, Mouse.x + dx));
  pr.y = pr.meuble.y = Math.max(d.mural ? 60 : 250, Math.min(d.mural ? 230 : 590, Mouse.y + dy));
}
export function toucheDeco(code) {
  if (!DECO.actif) return false;
  if (code === 'KeyR' && DECO.prise) { DECO.prise.pr.meuble.rot = -(DECO.prise.pr.meuble.rot || 1); sfx('move'); }
  return true;
}
