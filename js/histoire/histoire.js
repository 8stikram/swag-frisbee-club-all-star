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
import { ctx, showScreen, $, W, H } from '../core/dom.js';
import { G, Mouse } from '../game/state.js';
import { initMatch } from '../game/state.js';
import { setMapId, getMapId } from '../data/maps.js';
import { sfx, setDemoMuted, playTrack } from '../audio/audio.js';
import { M, majMonde, dessinerMonde, sourisHistoire, toucheHistoire, OPTS, reglerOpaciteAllies, couleurIdParmi, MAX_COOP } from './moteur.js';
import { DIFFICULTES, lister, charger, nouvellePartie, sauver, supprimer, POINTS_DEPART, POINTS_MAX_PAR_STAT, STATS, chargerCoop, nouvelleCoop } from './sauvegarde.js';
import { C, cine, preparerMonde } from './contexte.js';
import { creerHeros, apercu } from './creation.js';
import { SALLES, ORDRE, SCRIPTS, ANNULE, nouveauRun, brancherButin } from './chapitre1.js';
import * as CH2 from './chapitre2.js';
import * as CH3 from './chapitre3.js';
import * as CH4 from './chapitre4.js';
import * as CH5 from './chapitre5.js';
import { carteChapitre } from './cinema.js';
// Les chapitres : salles, ordre, scripts, salle du boss final, vêtements gagnés
const CHAPS = {
  1: { SALLES, ORDRE, SCRIPTS, BOSS: 'bureau' },
  2: { SALLES: CH2.SALLES, ORDRE: CH2.ORDRE, SCRIPTS: CH2.SCRIPTS, BOSS: CH2.BOSS_FINAL },
  3: { SALLES: CH3.SALLES, ORDRE: CH3.ORDRE, SCRIPTS: CH3.SCRIPTS, BOSS: CH3.BOSS_FINAL },
  4: { SALLES: CH4.SALLES, ORDRE: CH4.ORDRE, SCRIPTS: CH4.SCRIPTS, BOSS: CH4.BOSS_FINAL },
  5: { SALLES: CH5.SALLES, ORDRE: CH5.ORDRE, SCRIPTS: CH5.SCRIPTS, BOSS: CH5.BOSS_FINAL },
};
const chapDe = p => !p.progression.salle ? (p.progression.chapitre || 1) : CH5.SALLES[p.progression.salle] ? 5 : CH4.SALLES[p.progression.salle] ? 4 : CH3.SALLES[p.progression.salle] ? 3 : CH2.SALLES[p.progression.salle] ? 2 : 1;
import { entrerVaisseau, sourisDeco, majDeco, toucheDeco, DECO, sortirMusiqueVaisseau } from './vaisseau.js';
import { phaseFPS } from './fps.js';
import { apparenceComplete, recevoir } from './machines.js';
import { brancherJouables, brancherPourMatch } from './jouables.js';
import {
  COOP, ouvrirSalon, lancerCoop, majHote, annoncerPhase, annoncerKO, annoncerFin, fermerCoop, surEquipe, annoncerDifficulte,
  rejoindrePartie, demarrerInvite, majInvite, finInvite,
} from './coop.js';

import { CHARS, ROSTER } from '../data/characters.js';
import { tirer, texteCaisses } from './donnees/objets.js';
import {
  afficherHistoire, ecran, fermerEcrans, ecranOuvert, el, echapper, toucheDialogue, dialogueOuvert, viderDialogues, SPECTATEUR,
  fondu, toast, objectif, barreBoss, hud, modeCine, invite, couches,
} from './ui.js';

// ---- La scène en cours : le monde des salles, ou la phase à la 1re personne ----
const MONDE = { maj: dt => { majDeco(); majMonde(dt); }, dessiner: g => dessinerMonde(g) };
let scene = MONDE, pause = false;

function frame(dt) {
  // en coop, rien ne se fige : les autres continuent de jouer
  const fige = pause && !COOP.role;
  if (C.partie && !fige) C.partie.tempsJeu += dt;
  if (!fige && !ecranOuvertBloquant()) scene.maj(Math.min(dt, 1 / 20));
  if (COOP.role === 'hote') majHote(dt);
  scene.dessiner(ctx);
}
// les écrans pleins (inventaire, caisses…) figent le monde, la déco non
const ecranOuvertBloquant = () => ecranOuvert() && !DECO.actif && !COOP.role;
// Un coéquipier : son monde vient de l'hôte
const INVITE = {
  maj: dt => majInvite(dt),
  dessiner(g) {
    if (M.salle) { dessinerMonde(g); return; }
    const k = g.canvas.width / W;
    g.setTransform(k, 0, 0, k, 0, 0);
    g.fillStyle = '#0b0d14'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#35e0ff'; g.font = '16px "Archivo Black", system-ui, sans-serif'; g.textAlign = 'center';
    g.fillText('EN ATTENTE DE L\'HÔTE…', W / 2, H / 2);
  },
};

function clavier(e, bas) {
  if (!bas) return;
  if (dialogueOuvert()) { toucheDialogue(e.code); e.preventDefault(); return; }
  if (SPECTATEUR.ligne && ['Space', 'Enter', 'KeyE', 'NumpadEnter'].includes(e.code)) { SPECTATEUR.ligne(); e.preventDefault(); return; }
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
  sortirMusiqueVaisseau();
  if (COOP.role) { finInvite(); fermerCoop('L\'hôte a quitté la partie.'); }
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
    <div class="hCarte hCoop"><div class="perso"></div><div><b>COOP EN LIGNE</b><small>DE 2 À 8 JOUEURS · TON HÉROS COOP A SA PROPRE SAUVEGARDE</small><div class="qui"></div></div>
      <span style="flex:1"></span><button class="hBtn monheros"></button><button class="hBtn vaisseau">VAISSEAU</button><button class="hBtn rejoindre">REJOINDRE</button><button class="hBtn jaune heberger">HÉBERGER</button></div>
    <div class="hPied"><span class="hAide"><kbd>ZQSD</kbd>/<kbd>WASD</kbd> bouger · <kbd>CLIC</kbd> maintenu : charger et lancer le disque · <kbd>MAJ</kbd> dash · <kbd>CLIC DROIT</kbd> ultime · <kbd>E</kbd> parler / ouvrir · <kbd>ÉCHAP</kbd> pause</span><span style="flex:1"></span><button class="hBtn retour">MENU</button></div>`);
  const box = e.querySelector('.hSlots');
  for (const [d, def] of Object.entries(DIFFICULTES)) {
    const p = parties[d];
    const s = el('div', 'hSlot hCarte');
    s.style.boxShadow = `.7cqh .7cqh 0 ${def.couleur}`;
    const temps = p ? Math.floor(p.tempsJeu / 60) + ' min' : '';
    const ou = !p ? '' : !p.heros ? 'Création en cours' : p.progression.salle ? 'Chapitre ' + chapDe(p) + ' · ' + ((CHAPS[chapDe(p)].SALLES[p.progression.salle] || {}).titre || '') : p.progression.finis.length ? 'Vaisseau ' + echapper(p.vaisseau.nom) : 'Chapitre 1';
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
  // la coop : son héros à elle, créé ici, rangé dans sa propre sauvegarde
  const pc = chargerCoop();
  const pret = herosPret(pc);
  const banniere = e.querySelector('.hCoop');
  if (pret) {
    banniere.querySelector('.perso').appendChild(miniature(apparenceComplete(pc)));
    banniere.querySelector('.qui').innerHTML = `TON HÉROS COOP : <b>${echapper(pc.heros.nom)}</b> · ◈ ${pc.monnaie}${pc.caisses.length ? ' · 📦 ' + pc.caisses.length : ''}`;
    const x = el('button', 'hBtn petit rouge suppr', '✕'); x.title = 'Effacer le héros coop';
    x.onclick = ev => { ev.stopPropagation(); confirmer('Effacer ton héros coop et sa sauvegarde ? C\'est définitif.', () => { supprimer('coop'); ecranEmplacements(); }); };
    banniere.appendChild(x);
  } else {
    banniere.querySelector('.perso').innerHTML = '<div class="vide">?</div>';
    banniere.querySelector('.qui').textContent = 'Crée ton héros coop pour jouer avec tes amis.';
  }
  const mh = banniere.querySelector('.monheros');
  mh.textContent = pret ? 'MON HÉROS' : '+ CRÉER MON HÉROS';
  if (!pret) mh.classList.add('jaune');
  banniere.querySelector('.vaisseau').classList.toggle('cache', !pret);
  mh.onclick = () => {
    sfx('select');
    if (!pret) { avecHerosCoop(() => ecranEmplacements()); return; }
    C.partie = pc;
    fermerEcrans();
    creerHeros(pc, () => ecranEmplacements(), { retour: ecranEmplacements, edition: true });
  };
  banniere.querySelector('.vaisseau').onclick = () => { sfx('select'); vaisseauCoop(pc); };
  e.querySelector('.heberger').onclick = () => { sfx('select'); avecHerosCoop(salonHote); };
  e.querySelector('.rejoindre').onclick = () => { sfx('select'); avecHerosCoop(salonInvite); };
}

// ---- La coop : le héros coop, le salon de l'hôte, rejoindre un ami ------------------------------
// Le héros est prêt quand ses points de départ sont tous placés (la création les exige).
const herosPret = p => !!(p && p.heros && p.heros.stats && Object.values(p.heros.stats).reduce((a, b) => a + b, 0) >= POINTS_DEPART);
function avecHerosCoop(suite) {
  const p = chargerCoop() || nouvelleCoop();
  if (herosPret(p)) { suite(p); return; }
  C.partie = p;
  sauver(p);
  fermerEcrans();
  creerHeros(p, () => { sauver(p); suite(p); }, { retour: ecranEmplacements, finTexte: 'MON HÉROS COOP EST PRÊT ▶' });
}
// Le vaisseau du héros coop : ouvrir ses caisses, s'habiller, placer ses points
function vaisseauCoop(p) {
  C.partie = p;
  fermerEcrans();
  brancherButin();
  M.surMort = () => mort();
  nouveauRun();
  scene = MONDE;
  entrerVaisseau(FX);
  fondu(false);
}
function miniature(app) {
  const c = apercu(app), big = document.createElement('canvas'); big.width = 64; big.height = 80; big.getContext('2d').drawImage(c, 0, 0);
  return big;
}
// L'équipe du salon : une carte par joueur, à sa couleur (la même que son anneau en
// jeu). Un nouveau venu arrive avec un flash et un bandeau « NOUVEAU JOUEUR ! ».
function listeEquipe(box, liste) {
  const deja = box._vus || new Set(), ids = liste.map((m, i) => m.id || (i === 0 ? 'hote' : 'j' + i));
  box.innerHTML = '';
  let nouveau = null;
  liste.forEach((m, i) => {
    const id = ids[i], c = couleurIdParmi(id, ids), neuf = box._vus && !deja.has(id);
    const d = el('div', 'hMembre' + (neuf ? ' arrive' : ''));
    d.style.setProperty('--cj', c);
    d.appendChild(el('div', 'num', 'J' + (i + 1)));
    if (i === 0) d.appendChild(el('div', 'chef', '👑 HÔTE'));
    if (m.app) d.appendChild(miniature(m.app));
    d.appendChild(el('div', 'nom', echapper(m.nom)));
    box.appendChild(d);
    if (neuf) nouveau = m;
  });
  for (let i = liste.length; i < MAX_COOP; i++) box.appendChild(el('div', 'hMembre vide', '<div class="num">J' + (i + 1) + '</div><div class="nom">EN ATTENTE</div>'));
  box._vus = new Set(ids);
  if (nouveau) {
    sfx('goal');
    const b = el('div', 'hNouveau', '<span>NOUVEAU JOUEUR !</span><b>' + echapper(nouveau.nom) + '</b>');
    box.parentNode.appendChild(b); setTimeout(() => b.remove(), 2200);
  }
}
async function salonHote(partie) {
  C.partie = partie;
  fermerEcrans();
  const e = ecran(`<div class="hRangee"><div class="hTitre">SALON COOP<small>DONNE CE CODE À TES AMIS · ILS CLIQUENT SUR REJOINDRE</small></div></div>
    <div class="hSalon"><div class="hCode">· · · · ·</div><div class="hAide etat">Ouverture du salon…</div>
      <div class="hRangee hDiffs"><span class="hAide">DIFFICULTÉ</span></div><div class="hEquipe"></div></div>
    <div class="hPied"><span class="hAide">Les amis peuvent aussi arriver en cours de partie, avec le même code. La difficulté se change aussi en pause.</span><span style="flex:1"></span>
      <button class="hBtn annuler">ANNULER</button><button class="hBtn jaune lancer" disabled>LANCER</button></div>`);
  const eq = e.querySelector('.hEquipe');
  const diffs = e.querySelector('.hDiffs');
  const rendreDiffs = () => {
    diffs.querySelectorAll('button').forEach(b => b.remove());
    for (const [d, def] of Object.entries(DIFFICULTES)) {
      const b = el('button', 'hBtn petit' + (partie.difficulte === d ? ' jaune' : ''), def.nom);
      b.title = def.desc;
      b.onclick = () => { if (partie.difficulte === d) return; sfx('move'); partie.difficulte = d; sauver(partie); rendreDiffs(); annoncerDifficulte(); };
      diffs.appendChild(b);
    }
  };
  rendreDiffs();
  surEquipe.fn = liste => {
    listeEquipe(eq, liste);
    const n = liste.length;
    e.querySelector('.etat').textContent = n > 1 ? n + ' joueurs · prêts quand tu veux' : 'En attente de tes amis…';
    e.querySelector('.lancer').disabled = n < 2;
  };
  listeEquipe(eq, [{ nom: partie.heros.nom, app: apparenceComplete(partie) }]);
  e.querySelector('.annuler').onclick = () => { sfx('select'); surEquipe.fn = null; fermerCoop(); ecranEmplacements(); };
  let code;
  try { code = await ouvrirSalon(partie, partie.heros.nom); }
  catch (err) { toast('Salon impossible : ' + err.message, '#ff5340'); fermerCoop(); ecranEmplacements(); return; }
  if (!e.isConnected) { fermerCoop(); return; }
  e.querySelector('.hCode').textContent = code;
  e.querySelector('.etat').textContent = 'En attente de tes amis…';
  e.querySelector('.lancer').onclick = () => {
    sfx('select'); surEquipe.fn = null;
    lancerCoop();
    jouerCoop(partie);
  };
}
function jouerCoop(partie) {
  C.partie = partie;
  fermerEcrans();
  brancherButin();
  M.surMort = () => mort();
  lancerChapitre(partie.progression.salle ? chapDe(partie) : (partie.progression.chapitre || 1), partie.progression.salle || null);
}
function salonInvite(partie) {
  C.partie = partie;
  fermerEcrans();
  const e = ecran(`<div class="hRangee"><div class="hTitre">REJOINDRE<small>ENTRE LE CODE DU SALON DE TON AMI</small></div></div>
    <div class="hSalon"><input class="hCodeSaisie" maxlength="5" placeholder="CODE" spellcheck="false" autocomplete="off">
      <div class="hAide etat">${echapper(partie.heros.nom)} est prêt.</div><div class="hEquipe"></div></div>
    <div class="hPied"><span style="flex:1"></span><button class="hBtn retour">RETOUR</button><button class="hBtn jaune go">REJOINDRE</button></div>`);
  const champ = e.querySelector('.hCodeSaisie'), etat = e.querySelector('.etat'), go = e.querySelector('.go');
  champ.oninput = () => { champ.value = champ.value.toUpperCase().replace(/[^A-Z0-9]/g, ''); };
  champ.onkeydown = ev => { ev.stopPropagation(); if (ev.key === 'Enter') go.click(); };
  setTimeout(() => champ.focus(), 50);
  e.querySelector('.retour').onclick = () => { sfx('select'); surEquipe.fn = null; fermerCoop(); ecranEmplacements(); };
  go.onclick = async () => {
    if (champ.value.length !== 5) { etat.textContent = 'Le code fait 5 caractères.'; return; }
    sfx('select');
    go.disabled = true; champ.disabled = true; etat.textContent = 'Connexion…';
    surEquipe.fn = (liste, diff) => {
      listeEquipe(e.querySelector('.hEquipe'), liste);
      const def = DIFFICULTES[diff];
      etat.innerHTML = 'Connecté ! En attente du lancement par ' + echapper(liste[0] ? liste[0].nom : 'l\'hôte') + '…' + (def ? `<br>Difficulté : <b style="color:${def.couleur}">${def.nom}</b>` : '');
    };
    try {
      await rejoindrePartie(champ.value, partie, {
        go: () => entrerCoopInvite(partie),
        fin: m => finCoopInvite(partie, m),
        quitte: raison => quitterCoopInvite(raison),
      });
    } catch (err) {
      fermerCoop();
      if (!e.isConnected) return;
      etat.textContent = 'Échec : ' + err.message; go.disabled = false; champ.disabled = false;
    }
  };
}
function entrerCoopInvite(partie) {
  surEquipe.fn = null;
  nouveauRun();
  fermerEcrans(); viderDialogues(); invite(null);
  demarrerInvite(partie);
  scene = INVITE;
  hud(true);
  fondu(false);
}
function quitterCoopInvite(raison) {
  if (COOP.role !== 'invite') return;
  finInvite(); fermerCoop();
  scene = MONDE; M.salle = null; M.joueur = null; M.joueurs = [];
  hud(false); objectif(''); barreBoss(null); modeCine(false); fondu(false);
  fermerEcrans();
  const e = ecran(`<div class="hFin"><div class="gros" style="font-size:5cqh">PARTIE TERMINÉE</div><div class="hAide" style="font-size:2.2cqh">${echapper(raison)}</div>
    <button class="hBtn jaune ok">OK</button></div>`, 'transparent');
  e.querySelector('.ok').onclick = () => { sfx('select'); ecranEmplacements(); };
}
// La fin du chapitre chez un coéquipier : ses récompenses, dans SA sauvegarde, puis son vaisseau
async function finCoopInvite(partie, m) {
  const moi = (m.joueurs || {})[COOP.monId] || { di: 0, dr: 0, en: 0 };
  finInvite(); fermerCoop();
  scene = MONDE;
  const p = partie;
  p.progression.debut = { ...p.stats, tempsJeu: p.tempsJeu - (m.duree || 0) };
  p.stats.degatsInfliges += moi.di; p.stats.degatsRecus += moi.dr; p.stats.ennemis += moi.en;
  p.progression.mortsBoss = m.mortsBoss || 0;
  const nc = m.chapitre || 1;
  p.progression.finis = [...new Set([...p.progression.finis, nc])];
  p.progression.salle = null;
  for (const id of CHAPS[nc].ORDRE) debloquer(id, true);
  sauver(p);
  viderDialogues(); objectif(''); barreBoss(null); modeCine(false);
  entrerVaisseau(FX);
  await fondu(false);
  await recompenses(nc);
  allerAuVaisseau();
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
  if (partie.progression.salle) lancerChapitre(chapDe(partie), partie.progression.salle);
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
  sortirMusiqueVaisseau();
  const { ORDRE, SCRIPTS, BOSS } = CHAPS[n] || CHAPS[1];
  p.progression.chapitre = n;
  if (!depuis) {
    p.progression.debut = { ...p.stats, tempsJeu: p.tempsJeu };
    p.progression.mortsBoss = 0;
  }
  let i = depuis ? ORDRE.indexOf(depuis) : -1;
  // la cinématique d'ouverture (une seule fois par partie du chapitre)
  if (i < 0) {
    await carteChapitre(n);
    const ok = await executer(SCRIPTS.ouverture);
    if (!ok) return;
    i = 0;
  }
  for (; i < ORDRE.length; i++) {
    const id = ORDRE[i];
    p.progression.salle = id; sauver(p);
    // une salle se rejoue tant qu'on y tombe
    for (;;) {
      const r = await executer($ => n === 1 && id === 'toit' ? SCRIPTS.toit($, () => fps($), () => matchKirkito()) : SCRIPTS[id]($));
      if (r === 'quitte') return;
      if (r) break;
      if (id === BOSS) p.progression.mortsBoss = (p.progression.mortsBoss || 0) + 1;
      const choix = await ecranMort();
      if (choix === 'quitter') { quitterHistoire(); return; }
      annoncerPhase(null);
    }
    // la salle est passée : sauvegarde automatique, vêtements débloqués
    finSalle(id);
  }
  // la fin du chapitre ; en coop, chacun rentre dans son vaisseau avec ses récompenses
  if (COOP.role === 'hote') {
    const joueurs = {};
    for (const j of M.distants) joueurs[j.idNet] = j.sNet || { di: 0, dr: 0, en: 0 };
    annoncerFin({ chapitre: n, joueurs, mortsBoss: p.progression.mortsBoss || 0, duree: p.tempsJeu - ((p.progression.debut && p.progression.debut.tempsJeu) || 0) });
    setTimeout(() => fermerCoop(), 1500);
  }
  await executer($ => SCRIPTS.fin($, async () => { await finVaisseau($, n); }));
}
// lance un script de salle ; true = fini, false = mort, 'quitte'
async function executer(script) {
  const r = nouveauRun();
  const $ = CHAPS[1].SCRIPTS.garde(r);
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
  annoncerKO();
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
  hall: [['haut', 'pull'], ['veste', 'manteau']], centreville: [['haut', 'tactique'], ['bas', 'treillis']], metro: [['veste', 'teddy'], ['lunettes', 'solaires']],
  rue: [['veste', 'perfecto'], ['chapeau', 'paille'], ['veste', 'trench']], toit: [['veste', 'costume'], ['bas', 'costume'], ['haut', 'chemise_cravate']],
  couloir: [['veste', 'survetement'], ['haut', 'neon']],
  bureau: [['veste', 'kimono'], ['haut', 'uniforme'], ['bas', 'jupe'], ['chaussures', 'derbies'], ['lunettes', 'monocle'], ['lunettes', 'ski'], ['pilosite', 'barbe_longue'], ['arme', 'fusil']],
  ...CH2.DEBLOCAGES,
  ...CH3.DEBLOCAGES,
  ...CH4.DEBLOCAGES,
  ...CH5.DEBLOCAGES,
};
function debloquer(id, discret) {
  for (const [cat, x] of DEBLOCAGES[id] || []) {
    debloquerVetement(cat, x);
    if (discret) continue;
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
  annoncerPhase('duel', (C.partie.heros.nom || 'L\'hôte') + ' vise Don Kirkito depuis le toit…');
  const pr = phaseFPS(persoHeros(APPARENCES.kirkito), { facile: .8, normal: 1, difficile: 1.25 }[C.partie.difficulte]);
  scene = phaseFPS.courant;
  const r = await pr;
  await fondu(true);
  scene = MONDE;
  annoncerPhase(null);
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
    annoncerPhase('duel', (p.heros.nom || 'L\'hôte') + ' affronte Don Kirkito au frisbee…');
    G.histoireFin = victoire => {
      G.histoireFin = null;
      annoncerPhase(null);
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
async function finVaisseau($, n = 1) {
  const p = C.partie;
  p.progression.finis = [...new Set([...p.progression.finis, n])];
  p.progression.salle = null;
  const { L, parler } = await import('./contexte.js');
  entrerVaisseau(FX);
  const j = M.joueur;
  j.x = 640; j.y = 300; j.face = 1;
  cine(true);
  await $(fondu(false));
  if (n === 5) {
    const { portraitHD } = await import('../render/hd/persos-hd.js');
    const YU = { qui: 'YUKI', face: portraitHD('yuki'), couleur: '#c8d4ff', droite: true };
    await $(parler([
      L(null, 'Plus tard. À bord du vaisseau. Un chien blanc dort devant le radiateur. Il ronfle comme un homme.'),
      L('leon', 'Un casino au-dessus des nuages. Ça ne figure sur aucune carte.'),
      L('neegy', 'Si, sur une. La mienne. (il fouille ses poches) …Je ne sais pas pourquoi je sais ça.'),
      L(YU, 'Ouaf.'),
      L('heros', 'On va chercher Jingle. Et on va voir qui se cache derrière la vitre.'),
      L(null, 'Sur la carte du monde, très haut au-dessus des nuages, un jeton de casino s\'est mis à tourner.'),
    ]));
  } else if (n === 4) {
    await $(parler([
      L(null, 'Plus tard. À bord du vaisseau. Il y a des paillettes partout. Dans les conduits d\'aération, dans le café, dans les cheveux de Léon.'),
      L('leon', 'Une pièce d\'un centime de Piltover. Ça ne vaut rien. Garde-la quand même, elle te va bien.'),
      L('heros', 'Et Marco ? Sa dette ?'),
      L('neegy', 'Une dette envers Jingle Bells, ça ne s\'efface pas. Ça se paie. Et le créancier vient d\'ouvrir les yeux.'),
      L(null, 'Sur la carte du monde, tout au nord, une petite cloche dorée s\'est mise à clignoter.'),
    ]));
  } else if (n === 3) {
    const { portraitHD } = await import('../render/hd/persos-hd.js');
    const { APPARENCES, faceDe } = await import('./personnages.js');
    const MA = { qui: 'LUMINAE', face: faceDe(APPARENCES.femme), couleur: '#f2698c', droite: true };
    const SO = { qui: 'SORA', face: portraitHD('sora'), couleur: '#d8262c', droite: true };
    await $(parler([
      L(null, 'Plus tard. À bord du vaisseau. Pour la première fois depuis longtemps, il y a quelqu\'un dans la cabine d\'à côté.'),
      L(MA, 'Il est petit, ton vaisseau.'),
      L('heros', 'Il a traversé trois mondes pour te retrouver.'),
      L(MA, '…Je sais. Merci.'),
      L(SO, 'Cap au nord du Nord ! Je déverrouille le chemin dès qu\'on y est. Ça va secouer.'),
      L('neegy', 'Le Pôle. Personne n\'en est revenu depuis mille ans.'),
      L(MA, 'Alors on sera les premiers.'),
    ]));
  } else if (n === 2) {
    const { portraitHD } = await import('../render/hd/persos-hd.js');
    const F = { qui: 'GARDIEN ÉTERNEL DE LA FRICADELLE', face: portraitHD('fricadelle'), couleur: '#c24f9a', droite: true };
    await $(parler([
      L(null, 'Plus tard. À bord du vaisseau. Il drache encore sur le hublot, comme si le Nord ne voulait pas les laisser partir.'),
      L(F, 'Ch\'est donc cha, un vaisseau, biloute ? Cha sint l\'neuf. Faudra mettre une friteuse, hein.'),
      L('leon', 'Bienvenue à bord. On a plus de place que de frites, désolé.'),
      L('neegy', 'Un vaisseau doré qui descend du ciel… Ce n\'est plus une bande de gangsters. C\'est une armée.'),
      L('heros', 'Alors on ira la chercher, cette armée.'),
      L(F, 'Et l\'Ch\'Nord i s\'ra derrière ti, biloute. Tout l\'Ch\'Nord, hein.'),
    ]));
  } else await $(parler([
    L(null, 'Plus tard. À bord du vaisseau.'),
    L('leon', 'Tu as fait ce qu\'il fallait. Il va s\'en sortir.'),
    L(null, 'Il regarde au loin, par le hublot. La planète Aeroworld tourne en silence.'),
    L('heros', 'Je vais la retrouver. Peu importe ce qu\'il m\'arrive.'),
  ]));
  await $(recompenses(n));
  cine(false);
  allerAuVaisseau();
}
function recompenses(n = 1) {
  const p = C.partie;
  if (n === 2) return recompenses2();
  if (n === 3) return recompenses3();
  if (n === 4) return recompenses4();
  if (n === 5) return recompenses5();
  const d = p.progression.debut || { degatsInfliges: 0, degatsRecus: 0, ennemis: 0, tempsJeu: 0 };
  const sansMourir = !(p.progression.mortsBoss > 0);
  // 2 caisses d'Aeropolis : une meuble, une armure ou bonus
  const gagnees = ['meuble', Math.random() < .5 ? 'armure' : 'bonus'];
  p.caisses.push(...gagnees);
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
        📦 ${texteCaisses(gagnees)} — à ouvrir à la machine à caisses du vaisseau<br>
        🗿 <b>NEEGY</b> et 🎩 <b>DON KIRKITO</b> jouables en versus — ton héros aussi<br>
        ☄ Nouvel ultime : PLUIE DE MÉTÉORES (à choisir dans le menu pause du vaisseau)<br>
        ${sansMourir ? '★ Boss battu sans tomber : <b>+3 points de stats</b>' : '✕ Pas de points de stats (tombé contre le boss)'}
      </div>
      <div class="pts"></div>
      <button class="hBtn jaune ok">CONTINUER</button></div>`, 'transparent');
    const pts = e.querySelector('.pts');
    choisirPoints(pts, p);
    e.querySelector('.ok').onclick = () => { sfx('select'); fermerEcrans(); r(); };
  });
}

// Placer ses points de stats en fin de chapitre : une carte par stat (icône, nom,
// ce qu'elle fait, barre de niveau) avec + et − ; le − ne reprend que les points
// placés sur cet écran, et rien n'est perdu si on continue sans tout placer.
function choisirPoints(pts, p) {
  const places = {};
  const rendre = () => {
    pts.innerHTML = '';
    const reste = p.heros.pointsBonus || 0, deja = Object.values(places).reduce((a, b) => a + b, 0);
    if (!reste && !deja) return;
    pts.appendChild(el('div', 'hPtsTitre', reste ? `<b>${reste}</b> POINT${reste > 1 ? 'S' : ''} À PLACER` : '✔ TOUT EST PLACÉ'));
    const grille = el('div', 'hPtsGrille');
    for (const [k, s] of Object.entries(STATS)) {
      const v = p.heros.stats[k] || 0, max = POINTS_MAX_PAR_STAT;
      const c = el('div', 'hPtsCarte' + (places[k] ? ' on' : ''), `<i>${s.icone}</i><b>${s.nom}</b><small>${s.desc}</small>
        <div class="hPtsBarre">${Array.from({ length: max }, (_, i) => `<span class="${i < v - (places[k] || 0) ? 'a' : i < v ? 'n' : ''}"></span>`).join('')}</div>`);
      const moins = el('button', 'hBtn petit', '−'), plus = el('button', 'hBtn petit jaune', '+');
      moins.disabled = !places[k]; plus.disabled = !reste || v >= max;
      moins.onclick = () => { p.heros.stats[k]--; p.heros.pointsBonus++; places[k]--; sfx('move'); sauver(p); rendre(); };
      plus.onclick = () => { p.heros.stats[k]++; p.heros.pointsBonus--; places[k] = (places[k] || 0) + 1; sfx('select'); sauver(p); rendre(); };
      const r = el('div', 'hPtsBtns'); r.append(moins, plus); c.appendChild(r);
      grille.appendChild(c);
    }
    pts.appendChild(grille);
    if (reste) pts.appendChild(el('div', 'hAide', 'Pas obligé de tout placer maintenant : les points restants se placent aussi au vaisseau (MON HÉROS).'));
  };
  rendre();
}

// Les récompenses du chapitre 4 : 3 caisses, la Triade jouable en versus, la pièce d'Alphonse
function recompenses5() {
  const p = C.partie;
  const d = p.progression.debut || { degatsInfliges: 0, degatsRecus: 0, ennemis: 0, tempsJeu: 0 };
  const sansMourir = !(p.progression.mortsBoss > 0);
  // les caisses du Projet Alphonse (meubles, armures et bonus du monde), plus une armure
  const gagnees = ['bonus', 'armure', 'meuble'];
  p.caisses.push(...gagnees);
  if (sansMourir) p.heros.pointsBonus = (p.heros.pointsBonus || 0) + 3;
  p.trophees = [...new Set([...(p.trophees || []), 'cloche_jingle'])];
  sauver(p);
  brancherJouables();
  const t = Math.round((p.tempsJeu - d.tempsJeu) / 60);
  return new Promise(r => {
    const e = ecran(`<div class="hFin" style="gap:2.4cqh">
      <div class="gros" style="font-size:6cqh;text-shadow:.6cqh .6cqh 0 #111318,0 0 3cqh rgba(255,216,58,.7)">FIN DU CHAPITRE 5</div>
      <div class="hStatsFin">
        <div><span>DÉGÂTS INFLIGÉS</span>${Math.round(p.stats.degatsInfliges - d.degatsInfliges)}</div>
        <div><span>DÉGÂTS PRIS</span>${Math.round(p.stats.degatsRecus - d.degatsRecus)}</div>
        <div><span>ENNEMIS VAINCUS</span>${p.stats.ennemis - d.ennemis}</div>
        <div><span>TEMPS</span>${t} min</div>
      </div>
      <div class="hCarte" style="text-align:left;font:700 2cqh 'Chakra Petch';line-height:1.6">
        📦 ${texteCaisses(gagnees)} — à ouvrir à la machine à caisses du vaisseau<br>
                🔔 Trophée : la petite cloche de Jingle (la dette de Marco est annulée)<br>
        ${sansMourir ? '★ Jingle libéré sans tomber : <b>+3 points de stats</b>' : '✕ Pas de points de stats (tombé contre Jingle)'}
      </div>
      <div class="pts"></div>
      <button class="hBtn jaune ok">CONTINUER</button></div>`, 'transparent');
    const pts = e.querySelector('.pts');
    choisirPoints(pts, p);
    e.querySelector('.ok').onclick = () => { sfx('select'); fermerEcrans(); r(); };
  });
}


function recompenses4() {
  const p = C.partie;
  const d = p.progression.debut || { degatsInfliges: 0, degatsRecus: 0, ennemis: 0, tempsJeu: 0 };
  const sansMourir = !(p.progression.mortsBoss > 0);
  // les caisses du Projet Alphonse (meubles, armures et bonus du monde), plus une armure
  const gagnees = ['alphonse', 'alphonse', 'armure'];
  p.caisses.push(...gagnees);
  if (sansMourir) p.heros.pointsBonus = (p.heros.pointsBonus || 0) + 3;
  p.jouables = [...new Set([...(p.jouables || []), 'triade'])];
  p.trophees = [...new Set([...(p.trophees || []), 'piece_piltover'])];
  sauver(p);
  brancherJouables();
  const t = Math.round((p.tempsJeu - d.tempsJeu) / 60);
  return new Promise(r => {
    const e = ecran(`<div class="hFin" style="gap:2.4cqh">
      <div class="gros" style="font-size:6cqh;text-shadow:.6cqh .6cqh 0 #111318,0 0 3cqh rgba(160,80,255,.7)">FIN DU CHAPITRE 4</div>
      <div class="hStatsFin">
        <div><span>DÉGÂTS INFLIGÉS</span>${Math.round(p.stats.degatsInfliges - d.degatsInfliges)}</div>
        <div><span>DÉGÂTS PRIS</span>${Math.round(p.stats.degatsRecus - d.degatsRecus)}</div>
        <div><span>ENNEMIS VAINCUS</span>${p.stats.ennemis - d.ennemis}</div>
        <div><span>TEMPS</span>${t} min</div>
      </div>
      <div class="hCarte" style="text-align:left;font:700 2cqh 'Chakra Petch';line-height:1.6">
        📦 ${texteCaisses(gagnees)} — à ouvrir à la machine à caisses du vaisseau<br>
        🐹 <b>LA TRIADE</b> jouable en versus : Marco, Alberto et Edouard, l'ultime les fait tourner<br>
        🪙 Trophée : la pièce d'un centime de Piltover<br>
        ${sansMourir ? '★ Ducoe Bue battu sans tomber : <b>+3 points de stats</b>' : '✕ Pas de points de stats (tombé contre Ducoe Bue)'}
      </div>
      <div class="pts"></div>
      <button class="hBtn jaune ok">CONTINUER</button></div>`, 'transparent');
    const pts = e.querySelector('.pts');
    choisirPoints(pts, p);
    e.querySelector('.ok').onclick = () => { sfx('select'); fermerEcrans(); r(); };
  });
}

// Les récompenses du chapitre 3 : 3 caisses, Luminae et les lapins jouables en versus
function recompenses3() {
  const p = C.partie;
  const d = p.progression.debut || { degatsInfliges: 0, degatsRecus: 0, ennemis: 0, tempsJeu: 0 };
  const sansMourir = !(p.progression.mortsBoss > 0);
  // les caisses lapines (meubles, armures et bonus de l'île), plus une caisse bonus
  const gagnees = ['lapins', 'lapins', 'bonus'];
  p.caisses.push(...gagnees);
  if (sansMourir) p.heros.pointsBonus = (p.heros.pointsBonus || 0) + 3;
  p.jouables = [...new Set([...(p.jouables || []), 'maia', 'lapin', 'lapinroi'])];
  sauver(p);
  brancherJouables();
  const t = Math.round((p.tempsJeu - d.tempsJeu) / 60);
  return new Promise(r => {
    const e = ecran(`<div class="hFin" style="gap:2.4cqh">
      <div class="gros" style="font-size:6cqh;text-shadow:.6cqh .6cqh 0 #111318,0 0 3cqh rgba(255,232,160,.7)">FIN DU CHAPITRE 3</div>
      <div class="hStatsFin">
        <div><span>DÉGÂTS INFLIGÉS</span>${Math.round(p.stats.degatsInfliges - d.degatsInfliges)}</div>
        <div><span>DÉGÂTS PRIS</span>${Math.round(p.stats.degatsRecus - d.degatsRecus)}</div>
        <div><span>ENNEMIS VAINCUS</span>${p.stats.ennemis - d.ennemis}</div>
        <div><span>TEMPS</span>${t} min</div>
      </div>
      <div class="hCarte" style="text-align:left;font:700 2cqh 'Chakra Petch';line-height:1.6">
        📦 ${texteCaisses(gagnees)} — à ouvrir à la machine à caisses du vaisseau<br>
        ✦ <b>LUMINAE</b> jouable en versus, avec son ultime LUMIÈRE DE LUMEN<br>
        🐰 <b>LE LAPIN CRÉTIN</b> et 👑 <b>LE LAPIN-ROI</b> jouables en versus<br>
        ${sansMourir ? '★ Lapin-Roi battu sans tomber : <b>+3 points de stats</b>' : '✕ Pas de points de stats (tombé contre le Lapin-Roi)'}
      </div>
      <div class="pts"></div>
      <button class="hBtn jaune ok">CONTINUER</button></div>`, 'transparent');
    const pts = e.querySelector('.pts');
    choisirPoints(pts, p);
    e.querySelector('.ok').onclick = () => { sfx('select'); fermerEcrans(); r(); };
  });
}

// Les récompenses du chapitre 2 : 3 caisses, les trois Gardiens jouables en versus
function recompenses2() {
  const p = C.partie;
  const d = p.progression.debut || { degatsInfliges: 0, degatsRecus: 0, ennemis: 0, tempsJeu: 0 };
  const sansMourir = !(p.progression.mortsBoss > 0);
  // les caisses du Ch'Nord (meubles, armures et bonus du monde), plus une armure ou un bonus
  const gagnees = ['nord', 'nord', Math.random() < .5 ? 'armure' : 'bonus'];
  p.caisses.push(...gagnees);
  if (sansMourir) p.heros.pointsBonus = (p.heros.pointsBonus || 0) + 3;
  p.jouables = [...new Set([...(p.jouables || []), 'biere', 'vafc', 'maroilles'])];
  sauver(p);
  brancherJouables();
  const t = Math.round((p.tempsJeu - d.tempsJeu) / 60);
  return new Promise(r => {
    const e = ecran(`<div class="hFin" style="gap:2.4cqh">
      <div class="gros" style="font-size:6cqh;text-shadow:.6cqh .6cqh 0 #111318,0 0 3cqh rgba(255,127,208,.7)">FIN DU CHAPITRE 2</div>
      <div class="hStatsFin">
        <div><span>DÉGÂTS INFLIGÉS</span>${Math.round(p.stats.degatsInfliges - d.degatsInfliges)}</div>
        <div><span>DÉGÂTS PRIS</span>${Math.round(p.stats.degatsRecus - d.degatsRecus)}</div>
        <div><span>ENNEMIS VAINCUS</span>${p.stats.ennemis - d.ennemis}</div>
        <div><span>TEMPS</span>${t} min</div>
      </div>
      <div class="hCarte" style="text-align:left;font:700 2cqh 'Chakra Petch';line-height:1.6">
        📦 ${texteCaisses(gagnees)} — à ouvrir à la machine à caisses du vaisseau<br>
        🍺 <b>GARDIEN DE LA BIÈRE</b>, ⚽ <b>GARDIEN DU VAFC</b> et 🧀 <b>GARDIEN DU MAROILLES</b> jouables en versus, avec leur Susano<br>
        🌭 Le <b>GARDIEN ÉTERNEL DE LA FRICADELLE</b> rejoint le vaisseau<br>
        ${sansMourir ? '★ Gardien Éternel battu sans tomber : <b>+3 points de stats</b>' : '✕ Pas de points de stats (tombé contre le Gardien Éternel)'}
      </div>
      <div class="pts"></div>
      <button class="hBtn jaune ok">CONTINUER</button></div>`, 'transparent');
    const pts = e.querySelector('.pts');
    choisirPoints(pts, p);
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
    ${COOP.role ? '<button class="hBtn allies">ALLIÉS : ' + Math.round(OPTS.allies * 100) + ' % VISIBLES</button>' : ''}
    ${COOP.role === 'hote' ? '<button class="hBtn diff">DIFFICULTÉ : ' + DIFFICULTES[p.difficulte].nom + '</button>' : ''}
    <button class="hBtn rouge quitter">QUITTER AU MENU</button>
    <div class="hAide" style="color:#3a4256;text-align:center">${COOP.role ? 'La partie continue pour les autres pendant ta pause : mets-toi à l\'abri !' : enChapitre ? 'En chapitre, on reprend au début de la salle.' : ''}</div></div>`, 'transparent');
  e.querySelector('.reprendre').onclick = fermerPause;
  e.querySelector('.sauver').onclick = () => { sauver(p); toast('💾 Partie sauvegardée'); sfx('catch'); };
  const u = e.querySelector('.ulti');
  if (u) u.onclick = () => {
    const l = p.ultimes || ['nova'];
    p.ultime = l[(l.indexOf(p.ultime) + 1) % l.length]; sauver(p); if (M.joueur) M.joueur.ultime = p.ultime;
    u.textContent = 'ULTIME : ' + (p.ultime === 'meteore' ? 'PLUIE DE MÉTÉORES' : 'DISQUE NOVA'); sfx('move');
  };
  const ba = e.querySelector('.allies');
  if (ba) ba.onclick = () => {
    const l = [1, .6, .35], v = l[(l.indexOf(OPTS.allies) + 1) % l.length] ?? 1;
    reglerOpaciteAllies(v); sfx('move');
    ba.textContent = 'ALLIÉS : ' + Math.round(v * 100) + ' % VISIBLES';
  };
  const bd = e.querySelector('.diff');
  if (bd) bd.onclick = () => {
    const l = Object.keys(DIFFICULTES);
    p.difficulte = l[(l.indexOf(p.difficulte) + 1) % l.length];
    const d = DIFFICULTES[p.difficulte];
    M.difficulte = { vie: d.vie, degats: d.degats };   // les dégâts tout de suite, la vie aux prochains ennemis
    sauver(p); annoncerDifficulte(); sfx('move');
    bd.textContent = 'DIFFICULTÉ : ' + d.nom;
  };
  e.querySelector('.quitter').onclick = () => {
    sauver(p); pause = false;
    if (COOP.role === 'invite') { quitterCoopInvite('Tu as quitté la partie.'); fermerEcrans(); ecranEmplacements(); return; }
    quitterHistoire();
  };
}
function fermerPause() { pause = false; fermerEcrans(); sfx('select'); }
