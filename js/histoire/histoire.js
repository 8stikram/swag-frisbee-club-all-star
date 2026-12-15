// ---------------------------------------------------------------------------
// LE MODE HISTOIRE : le contrôleur. On y entre par la tuile HISTOIRE du menu.
//
//   emplacements (un par difficulté) → création du héros → chapitre 1
//   → (fin) vaisseau AEROWORLD, d'où l'on relance les chapitres.
//
// Il prend la main sur la boucle et les commandes par le « mode libre »
// (core/mode-libre.js) : le match ne tourne pas dessous. Une seule exception,
// le match de frisbee contre Don Kirkito, qui est un vrai match du jeu.
// ---------------------------------------------------------------------------
import { ModeLibre } from '../core/mode-libre.js';
import { ctx, showScreen, $ } from '../core/dom.js';
import { G, Mouse } from '../game/state.js';
import { initMatch } from '../game/state.js';
import { setMapId, getMapId } from '../data/maps.js';
import { sfx, setDemoMuted, playTrack } from '../audio/audio.js';
import { M, majMonde, dessinerMonde, sourisHistoire, toucheHistoire } from './moteur.js';
import { DIFFICULTES, lister, charger, nouvellePartie, sauver, supprimer, POINTS_DEPART, STATS } from './sauvegarde.js';
import { C, cine, preparerMonde } from './contexte.js';
import { creerHeros, apercu } from './creation.js';
import { SALLES, ORDRE, SCRIPTS, ANNULE, nouveauRun, brancherButin } from './chapitre1.js';
import { entrerVaisseau, sourisDeco, majDeco, toucheDeco, DECO } from './vaisseau.js';
import { phaseFPS } from './fps.js';
import { apparenceComplete, recevoir } from './machines.js';
import { brancherJouables, brancherPourMatch } from './jouables.js';
import { CHARS, ROSTER } from '../data/characters.js';
import { tirer } from './donnees/objets.js';
import {
  afficherHistoire, ecran, fermerEcrans, ecranOuvert, el, echapper, toucheDialogue, dialogueOuvert, viderDialogues,
  fondu, toast, objectif, barreBoss, hud, modeCine, invite, couches,
} from './ui.js';

// ---- La scène en cours : le monde des salles, ou la phase à la 1re personne ----
const MONDE = { maj: dt => { majDeco(); majMonde(dt); }, dessiner: g => dessinerMonde(g) };
let scene = MONDE, pause = false;

function frame(dt) {
  if (C.partie && !pause) C.partie.tempsJeu += dt;
  if (!pause && !ecranOuvertBloquant()) scene.maj(Math.min(dt, 1 / 20));
  scene.dessiner(ctx);
}
// les écrans pleins (inventaire, caisses…) figent le monde, la déco non
const ecranOuvertBloquant = () => ecranOuvert() && !DECO.actif;

function clavier(e, bas) {
  if (!bas) return;
  if (dialogueOuvert()) { toucheDialogue(e.code); e.preventDefault(); return; }
  if (e.code === 'Escape' || e.code === 'KeyP') {
    if (DECO.actif) return;
    if (pause) { fermerPause(); return; }
    if (ecranOuvert()) return;
    if (C.partie && C.partie.heros) ouvrirPause();
    return;
  }
  if (pause || ecranOuvert() && !DECO.actif) return;
  if (toucheDeco(e.code)) return;
  if (scene === MONDE) toucheHistoire(e);
}
function souris(e, bas) {
  if (pause) return;
  if (sourisDeco(e, bas)) return;
  if (ecranOuvert()) return;
  if (scene.souris) scene.souris(e, bas); else sourisHistoire(e, bas);
}

// ---- Entrer, sortir --------------------------------------------------------------
let installe = false;
export function ouvrirHistoire() {
  if (!installe) {
    installe = true;
    window.addEventListener('contextmenu', e => { if (ModeLibre.actif) e.preventDefault(); });
    // la souris en coordonnées du terrain même sans verrou (input.js les met à jour)
  }
  ModeLibre.actif = true; ModeLibre.frame = frame; ModeLibre.clavier = clavier; ModeLibre.souris = souris;
  showScreen(null);
  if (document.pointerLockElement) document.exitPointerLock();
  setDemoMuted(false);
  afficherHistoire(true);
  scene = MONDE; pause = false;
  M.salle = null; M.joueur = null; M.ennemis.length = 0; M.pnjs.length = 0; M.props.length = 0;
  hud(false); objectif(''); barreBoss(null); modeCine(false);
  ecranEmplacements();
}
export function quitterHistoire() {
  nouveauRun();
  viderDialogues(); fermerEcrans(); invite(null);
  afficherHistoire(false);
  ModeLibre.actif = false; ModeLibre.frame = null;
  pause = false; C.partie = null;
  brancherJouables();
  import('../ui/menus.js').then(m => m.retourAuTitre());
}

// ---- Les emplacements de sauvegarde -------------------------------------------------
function ecranEmplacements() {
  fermerEcrans();
  const parties = lister();
  const e = ecran(`<div class="hRangee"><div class="hTitre">MODE HISTOIRE<small>CHOISIS TA SAUVEGARDE · UNE PAR DIFFICULTÉ</small></div></div>
    <div class="hSlots"></div>
    <div class="hPied"><span class="hAide"><kbd>ZQSD</kbd>/<kbd>WASD</kbd> bouger · <kbd>CLIC</kbd> maintenu : charger et lancer le disque · <kbd>MAJ</kbd> dash · <kbd>CLIC DROIT</kbd> ultime · <kbd>E</kbd> parler / ouvrir · <kbd>ÉCHAP</kbd> pause</span><span style="flex:1"></span><button class="hBtn retour">MENU</button></div>`);
  const box = e.querySelector('.hSlots');
  for (const [d, def] of Object.entries(DIFFICULTES)) {
    const p = parties[d];
    const s = el('div', 'hSlot hCarte');
    s.style.boxShadow = `.7cqh .7cqh 0 ${def.couleur}`;
    const temps = p ? Math.floor(p.tempsJeu / 60) + ' min' : '';
    const ou = !p ? '' : !p.heros ? 'Création en cours' : p.progression.salle ? 'Chapitre 1 · ' + (SALLES[p.progression.salle] ? SALLES[p.progression.salle].titre : '') : p.progression.finis.length ? 'Vaisseau ' + echapper(p.vaisseau.nom) : 'Chapitre 1';
    s.innerHTML = `<div class="diff" style="color:${def.couleur};text-shadow:.3cqh .3cqh 0 #111318">${def.nom}</div>
      <div class="apercu">${p && p.heros ? '' : '<div class="vide">' + (p ? '…' : '+ NOUVELLE PARTIE') + '</div>'}</div>
      <div class="infos">${p && p.heros ? `<b>${echapper(p.heros.nom)}</b><br>${ou}<br>${temps} · ◈ ${p.monnaie}` : echapper(def.desc)}</div>`;
    if (p && p.heros) {
      const c = apercu(apparenceComplete(p)), big = document.createElement('canvas'); big.width = 64; big.height = 80; big.getContext('2d').drawImage(c, 0, 0);
      s.querySelector('.apercu').appendChild(big);
    }
    if (p) {
      const x = el('button', 'hBtn petit rouge suppr', '✕'); x.title = 'Effacer cette sauvegarde';
      x.onclick = ev => { ev.stopPropagation(); confirmer(`Effacer la sauvegarde ${def.nom} ? C'est définitif.`, () => { supprimer(d); ecranEmplacements(); }); };
      s.appendChild(x);
    }
    s.onclick = () => { sfx('select'); jouer(p || nouvellePartie(d)); };
    box.appendChild(s);
  }
  e.querySelector('.retour').onclick = () => { sfx('select'); quitterHistoire(); };
}
function confirmer(texte, oui) {
  const e = ecran(`<div class="hCarte" style="margin:auto;display:flex;flex-direction:column;gap:2cqh;align-items:center;max-width:50cqw;text-align:center">
    <b style="font:700 2.6cqh 'Chakra Petch'">${echapper(texte)}</b><div class="hRangee"><button class="hBtn non">ANNULER</button><button class="hBtn rouge oui">OUI</button></div></div>`, 'transparent');
  e.querySelector('.non').onclick = () => { sfx('select'); e.remove(); };
  e.querySelector('.oui').onclick = () => { sfx('select'); e.remove(); oui(); };
}

// ---- Jouer une partie -----------------------------------------------------------------
function jouer(partie) {
  C.partie = partie;
  sauver(partie);
  fermerEcrans();
  brancherButin();
  M.surMort = () => mort();
  if (!partie.heros || !partie.heros.stats || (POINTS_DEPART - Object.values(partie.heros.stats).reduce((a, b) => a + b, 0)) > 0 && !partie.progression.finis.length && !partie.progression.salle) {
    creerHeros(partie, () => lancerChapitre(1), { retour: ecranEmplacements });
    return;
  }
  if (partie.progression.salle) lancerChapitre(1, partie.progression.salle);
  else allerAuVaisseau();
}

// ---- Le vaisseau ------------------------------------------------------------------------
function allerAuVaisseau() {
  nouveauRun();
  scene = MONDE;
  C.partie.progression.salle = null; sauver(C.partie);
  entrerVaisseau(FX);
  fondu(false);
}
const FX = {
  lancerChapitre: n => lancerChapitre(n),
  rafraichir: () => { const j = M.joueur; const x = j ? j.x : 480, y = j ? j.y : 470; entrerVaisseau(FX); M.joueur.x = x; M.joueur.y = y; },
  creation: stats => creerHeros(C.partie, () => FX.rafraichir(), { retour: () => FX.rafraichir(), edition: !stats }),
};

// ---- Un chapitre ---------------------------------------------------------------------------
let mortEnCours = null;
async function lancerChapitre(n, depuis = null) {
  const p = C.partie;
  if (!depuis) {
    p.progression.debut = { ...p.stats, tempsJeu: p.tempsJeu };
    p.progression.mortsBoss = 0;
  }
  let i = depuis ? ORDRE.indexOf(depuis) : -1;
  // la cinématique d'ouverture (une seule fois par partie du chapitre)
  if (i < 0) {
    const ok = await executer(SCRIPTS.ouverture);
    if (!ok) return;
    i = 0;
  }
  for (; i < ORDRE.length; i++) {
    const id = ORDRE[i];
    p.progression.salle = id; sauver(p);
    // une salle se rejoue tant qu'on y tombe
    for (;;) {
      const r = await executer($ => id === 'toit' ? SCRIPTS.toit($, () => fps($), () => matchKirkito()) : SCRIPTS[id]($));
      if (r === 'quitte') return;
      if (r) break;
      if (id === 'bureau') p.progression.mortsBoss = (p.progression.mortsBoss || 0) + 1;
      const choix = await ecranMort();
      if (choix === 'quitter') { quitterHistoire(); return; }
    }
    // la salle est passée : sauvegarde automatique, vêtements débloqués
    finSalle(id);
  }
  // la fin du chapitre
  await executer($ => SCRIPTS.fin($, async () => { await finVaisseau($); }));
}
// lance un script de salle ; true = fini, false = mort, 'quitte'
async function executer(script) {
  const r = nouveauRun();
  const $ = SCRIPTS.garde(r);
  scene = MONDE;
  return new Promise(resolve => {
    mortEnCours = () => resolve(false);
    script($).then(() => resolve(true), err => {
      if (err === ANNULE) return;
      if (err && err.mort) { resolve(false); return; }
      console.error(err); resolve(false);
    });
  });
}
function mort() {
  cine(true);
  setTimeout(() => { if (mortEnCours) { const f = mortEnCours; mortEnCours = null; nouveauRun(); f(); } }, 1400);
}
function ecranMort() {
  viderDialogues(); barreBoss(null); objectif(''); hud(false); invite(null);
  scene = MONDE; phaseFPS.courant = null; mortEnCours = null;
  fondu(false);
  sfx('lose');
  return new Promise(r => {
    const e = ecran(`<div class="hFin"><div class="gros">K.O.</div><div class="hAide" style="font-size:2.2cqh">La salle recommence depuis son début.</div>
      <div class="hRangee"><button class="hBtn quitter">QUITTER</button><button class="hBtn jaune encore">RÉESSAYER</button></div></div>`, 'transparent');
    e.querySelector('.encore').onclick = () => { sfx('select'); fermerEcrans(); r('encore'); };
    e.querySelector('.quitter').onclick = () => { sfx('select'); fermerEcrans(); r('quitter'); };
  });
}
function finSalle(id) {
  const p = C.partie;
  import('./chapitre1.js').then(() => { });
  sauver(p);
  // les vêtements de la salle (commun à toutes les sauvegardes)
  debloquer(id);
}
import { debloquerVetement } from './sauvegarde.js';
import { PIECES } from './heros-hd.js';
const DEBLOCAGES = {
  hall: [['haut', 'pull'], ['veste', 'manteau']], centreville: [['haut', 'tactique'], ['bas', 'treillis']],
  rue: [['veste', 'perfecto'], ['chapeau', 'paille']], toit: [['veste', 'costume'], ['bas', 'costume'], ['haut', 'chemise_cravate']],
  couloir: [['veste', 'survetement'], ['haut', 'neon']],
  bureau: [['veste', 'kimono'], ['haut', 'uniforme'], ['bas', 'jupe'], ['chaussures', 'derbies'], ['lunettes', 'monocle'], ['lunettes', 'ski'], ['pilosite', 'barbe_longue'], ['arme', 'fusil']],
};
function debloquer(id) {
  for (const [cat, x] of DEBLOCAGES[id] || []) {
    debloquerVetement(cat, x);
    const nom = PIECES[cat] && PIECES[cat][x] ? PIECES[cat][x].nom : x;
    toast('👕 Débloqué : ' + nom, '#5df08a');
  }
}

// ---- La phase FPS et le match contre Kirkito ---------------------------------------------
async function fps($) {
  const { persoHeros } = await import('./heros-hd.js');
  const { APPARENCES } = await import('./personnages.js');
  await fondu(false);
  hud(false); objectif(''); modeCine(false);
  const pr = phaseFPS(persoHeros(APPARENCES.kirkito), { facile: .8, normal: 1, difficile: 1.25 }[C.partie.difficulte]);
  scene = phaseFPS.courant;
  const r = await pr;
  await fondu(true);
  scene = MONDE;
  return r;
}
function matchKirkito() {
  return new Promise(resolve => {
    const p = C.partie;
    brancherPourMatch(p);
    viderDialogues(); afficherHistoire(false);
    ModeLibre.actif = false;
    const carte = getMapId();
    setMapId('raccoon');
    G.histoireFin = victoire => {
      G.histoireFin = null;
      setMapId(carte);
      // Kirkito et le héros ne restent dans le roster que s'ils sont débloqués
      if (!p.progression.finis.includes(1)) for (const ck of ['kirkito', 'heros']) { const i = ROSTER.indexOf(ck); if (i >= 0) ROSTER.splice(i, 1); }
      initMatch(true);
      showScreen(null);
      if (document.pointerLockElement) document.exitPointerLock();
      ModeLibre.actif = true; afficherHistoire(true);
      resolve(victoire);
    };
    showScreen(null);
    fondu(false);
    initMatch(false, 'heros', 'kirkito', { facile: 0, normal: 1, difficile: 2 }[p.difficulte]);
  });
}

// ---- La fin du chapitre : le vaisseau, Léon et Neegy, les récompenses -------------------------
async function finVaisseau($) {
  const p = C.partie;
  p.progression.finis = [...new Set([...p.progression.finis, 1])];
  p.progression.salle = null;
  const { L, parler } = await import('./contexte.js');
  entrerVaisseau(FX);
  const j = M.joueur;
  j.x = 640; j.y = 300; j.face = 1;
  cine(true);
  await $(fondu(false));
  await $(parler([
    L(null, 'Plus tard. À bord du vaisseau.'),
    L('leon', 'Tu as fait ce qu\'il fallait. Il va s\'en sortir.'),
    L(null, 'Il regarde au loin, par le hublot. La planète Aeroworld tourne en silence.'),
    L('heros', 'Je vais la retrouver. Peu importe ce qu\'il m\'arrive.'),
  ]));
  await $(recompenses());
  cine(false);
  allerAuVaisseau();
}
function recompenses() {
  const p = C.partie;
  const d = p.progression.debut || { degatsInfliges: 0, degatsRecus: 0, ennemis: 0, tempsJeu: 0 };
  const sansMourir = !(p.progression.mortsBoss > 0);
  // 2 caisses : une meuble, une armure ou bonus
  p.caisses.push('meuble', Math.random() < .5 ? 'armure' : 'bonus');
  if (sansMourir) p.heros.pointsBonus = (p.heros.pointsBonus || 0) + 3;
  p.jouables = [...new Set([...(p.jouables || []), 'neegy', 'kirkito', 'heros'])];
  p.ultimes = [...new Set([...(p.ultimes || []), 'meteore'])];
  sauver(p);
  brancherJouables();
  const t = Math.round((p.tempsJeu - d.tempsJeu) / 60);
  return new Promise(r => {
    const e = ecran(`<div class="hFin" style="gap:2.4cqh">
      <div class="gros" style="font-size:6cqh;text-shadow:.6cqh .6cqh 0 #111318,0 0 3cqh rgba(53,224,255,.7)">FIN DU CHAPITRE 1</div>
      <div class="hStatsFin">
        <div><span>DÉGÂTS INFLIGÉS</span>${Math.round(p.stats.degatsInfliges - d.degatsInfliges)}</div>
        <div><span>DÉGÂTS PRIS</span>${Math.round(p.stats.degatsRecus - d.degatsRecus)}</div>
        <div><span>ENNEMIS VAINCUS</span>${p.stats.ennemis - d.ennemis}</div>
        <div><span>TEMPS</span>${t} min</div>
      </div>
      <div class="hCarte" style="text-align:left;font:700 2cqh 'Chakra Petch';line-height:1.6">
        📦 2 caisses (meuble + ${p.caisses[p.caisses.length - 1]}) à ouvrir dans le vaisseau<br>
        🗿 <b>NEEGY</b> et 🎩 <b>DON KIRKITO</b> jouables en versus — ton héros aussi<br>
        ☄ Nouvel ultime : PLUIE DE MÉTÉORES (à choisir dans le menu pause du vaisseau)<br>
        ${sansMourir ? '★ Boss battu sans tomber : <b>+3 points de stats</b>' : '✕ Pas de points de stats (tombé contre le boss)'}
      </div>
      <div class="pts"></div>
      <button class="hBtn jaune ok">CONTINUER</button></div>`, 'transparent');
    const pts = e.querySelector('.pts');
    const rendre = () => {
      pts.innerHTML = '';
      if (!(p.heros.pointsBonus > 0)) return;
      pts.appendChild(el('div', 'hAide', `Place tes ${p.heros.pointsBonus} point(s) :`));
      const r2 = el('div', 'hRangee');
      for (const [k, s] of Object.entries(STATS)) {
        const b = el('button', 'hBtn petit', `${s.icone} ${s.nom} (${p.heros.stats[k]})`);
        b.onclick = () => { p.heros.stats[k]++; p.heros.pointsBonus--; sfx('select'); sauver(p); rendre(); };
        r2.appendChild(b);
      }
      pts.appendChild(r2);
    };
    rendre();
    e.querySelector('.ok').onclick = () => { sfx('select'); fermerEcrans(); r(); };
  });
}

// ---- La pause ------------------------------------------------------------------------------
function ouvrirPause() {
  pause = true; sfx('select');
  const p = C.partie;
  const enChapitre = !!p.progression.salle;
  const e = ecran(`<div class="hCarte" style="margin:auto;display:flex;flex-direction:column;gap:1.4cqh;min-width:34cqw;align-items:stretch">
    <div style="font:900 4cqh 'Archivo Black';text-align:center">PAUSE</div>
    <button class="hBtn jaune reprendre">REPRENDRE</button>
    <button class="hBtn sauver">SAUVEGARDER</button>
    ${enChapitre ? '' : '<button class="hBtn ulti">ULTIME : ' + (p.ultime === 'meteore' ? 'PLUIE DE MÉTÉORES' : 'DISQUE NOVA') + '</button>'}
    <button class="hBtn rouge quitter">QUITTER AU MENU</button>
    <div class="hAide" style="color:#3a4256;text-align:center">${enChapitre ? 'En chapitre, on reprend au début de la salle.' : ''}</div></div>`, 'transparent');
  e.querySelector('.reprendre').onclick = fermerPause;
  e.querySelector('.sauver').onclick = () => { sauver(p); toast('💾 Partie sauvegardée'); sfx('catch'); };
  const u = e.querySelector('.ulti');
  if (u) u.onclick = () => {
    const l = p.ultimes || ['nova'];
    p.ultime = l[(l.indexOf(p.ultime) + 1) % l.length]; sauver(p); if (M.joueur) M.joueur.ultime = p.ultime;
    u.textContent = 'ULTIME : ' + (p.ultime === 'meteore' ? 'PLUIE DE MÉTÉORES' : 'DISQUE NOVA'); sfx('move');
  };
  e.querySelector('.quitter').onclick = () => { sauver(p); pause = false; quitterHistoire(); };
}
function fermerPause() { pause = false; fermerEcrans(); sfx('select'); }
