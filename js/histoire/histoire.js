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
import { consommerRepas } from './sandwich.js';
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
import * as CH6 from './chapitre6.js';
import * as CH7 from './chapitre7.js';
import * as CH8 from './chapitre8.js';
import * as CH9 from './chapitre9.js';
import * as CH10 from './chapitre10.js';
import { carteChapitre, carteFin } from './cinema.js';
// Les chapitres : salles, ordre, scripts, salle du boss final, vêtements gagnés
const CHAPS = {
  1: { SALLES, ORDRE, SCRIPTS, BOSS: 'bureau' },
  2: { SALLES: CH2.SALLES, ORDRE: CH2.ORDRE, SCRIPTS: CH2.SCRIPTS, BOSS: CH2.BOSS_FINAL },
  3: { SALLES: CH3.SALLES, ORDRE: CH3.ORDRE, SCRIPTS: CH3.SCRIPTS, BOSS: CH3.BOSS_FINAL },
  4: { SALLES: CH4.SALLES, ORDRE: CH4.ORDRE, SCRIPTS: CH4.SCRIPTS, BOSS: CH4.BOSS_FINAL },
  5: { SALLES: CH5.SALLES, ORDRE: CH5.ORDRE, SCRIPTS: CH5.SCRIPTS, BOSS: CH5.BOSS_FINAL },
  6: { SALLES: CH6.SALLES, ORDRE: CH6.ORDRE, SCRIPTS: CH6.SCRIPTS, BOSS: CH6.BOSS_FINAL },
  7: { SALLES: CH7.SALLES, ORDRE: CH7.ORDRE, SCRIPTS: CH7.SCRIPTS, BOSS: CH7.BOSS_FINAL },
  8: { SALLES: CH8.SALLES, ORDRE: CH8.ORDRE, SCRIPTS: CH8.SCRIPTS, BOSS: CH8.BOSS_FINAL },
  9: { SALLES: CH9.SALLES, ORDRE: CH9.ORDRE, SCRIPTS: CH9.SCRIPTS, BOSS: CH9.BOSS_FINAL },
  10: { SALLES: CH10.SALLES, ORDRE: CH10.ORDRE, SCRIPTS: CH10.SCRIPTS, BOSS: CH10.BOSS_FINAL },
};
const chapDe = p => !p.progression.salle ? (p.progression.chapitre || 1) : CH10.SALLES[p.progression.salle] ? 10 : CH9.SALLES[p.progression.salle] ? 9 : CH8.SALLES[p.progression.salle] ? 8 : CH7.SALLES[p.progression.salle] ? 7 : CH6.SALLES[p.progression.salle] ? 6 : CH5.SALLES[p.progression.salle] ? 5 : CH4.SALLES[p.progression.salle] ? 4 : CH3.SALLES[p.progression.salle] ? 3 : CH2.SALLES[p.progression.salle] ? 2 : 1;
import { entrerVaisseau, sourisDeco, majDeco, toucheDeco, DECO, sortirMusiqueVaisseau } from './vaisseau.js';
import { phaseFPS } from './fps.js';
import { apparenceComplete, recevoir } from './machines.js';
import { brancherJouables, brancherPourMatch, brancherKael } from './jouables.js';
import {
  COOP, passerAuVaisseau, ouvrirSalon, lancerCoop, majHote, annoncerPhase, annoncerKO, annoncerFin, fermerCoop, surEquipe, annoncerDifficulte,
  rejoindrePartie, demarrerInvite, majInvite, finInvite, envoyerPasse,
} from './coop.js';

import { CHARS, ROSTER } from '../data/characters.js';
import { tirer, texteCaisses, caisseConnue, CAISSES } from './donnees/objets.js';
import {
  afficherHistoire, ecran, fermerEcrans, ecranOuvert, el, echapper, toucheDialogue, dialogueOuvert, viderDialogues, SPECTATEUR, racineHistoire, voterPasse,
  fondu, toast, objectif, barreBoss, hud, modeCine, invite, couches,
} from './ui.js';

// ---- La scène en cours : le monde des salles, ou la phase à la 1re personne ----
const MONDE = { maj: dt => { majDeco(); majMonde(dt); }, dessiner: g => dessinerMonde(g) };
let scene = MONDE, pause = false;

function frame(dt) {
  // en coop, rien ne se fige : les autres continuent de jouer
  const fige = pause && !enCoop();
  if (C.partie && !fige) C.partie.tempsJeu += dt;
  if (!fige && !ecranOuvertBloquant()) scene.maj(Math.min(dt, 1 / 20));
  if (COOP.role === 'hote' && !COOP.vaisseau) majHote(dt);
  scene.dessiner(ctx);
}
// les écrans pleins (inventaire, caisses…) figent le monde, la déco non
const enCoop = () => !!COOP.role && !COOP.vaisseau;
const ecranOuvertBloquant = () => ecranOuvert() && !DECO.actif && !enCoop();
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
  // en cinématique, Échap la passe (en coop : un vote, envoyé à l'hôte)
  if (e.code === 'Escape' && !pause && racineHistoire().classList.contains('cine') && !ecranOuvert()) {
    if (COOP.role === 'invite' && !COOP.vaisseau) envoyerPasse(); else voterPasse('moi');
    e.preventDefault(); return;
  }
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
  finInvite(); passerAuVaisseau();
  scene = MONDE;
  const p = partie;
  p.progression.debut = { ...p.stats, tempsJeu: p.tempsJeu - (m.duree || 0) };
  p.stats.degatsInfliges += moi.di; p.stats.degatsRecus += moi.dr; p.stats.ennemis += moi.en;
  p.progression.mortsBoss = m.mortsBoss || 0;
  const nc = m.chapitre || 1;
  p.progression.finis = [...new Set([...p.progression.finis, nc])];
  p.progression.salle = null;
  for (const id of CHAPS[nc].ORDRE) debloquer(id, true);
  consommerRepas(p);   // le bonus du sandwich en or ne dure qu'un chapitre
  sauver(p);
  viderDialogues(); objectif(''); barreBoss(null); modeCine(false);
  if (nc === 10) { const D = await import('./decors-hd/index.js'); D.prechargerHD(['vaisseau_zord']); for (let i = 0; i < 40 && !D.decorHDPret('vaisseau_zord'); i++) await new Promise(r => setTimeout(r, 100)); }
  entrerVaisseau(FX);
  if (nc === 10) { M.joueur.x = 640; M.joueur.y = 300; cine(true); await fondu(false); await feteCh10(q => q); await fondu(true); cine(false); const { credits } = await import('./credits10.js'); fondu(false); await credits(); }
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
  if (COOP.vaisseau) fermerCoop();   // on repart en chapitre : le vaisseau en coop se ferme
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
      const r = await executer($ => n === 1 && id === 'toit' ? SCRIPTS.toit($, () => fps($), () => matchKirkito()) : id === 'vide10' ? SCRIPTS[id]($, () => matchKael()) : SCRIPTS[id]($));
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
    // on ne se quitte plus : l'équipe garde le lien dans le vaisseau (la cuisine à plusieurs)
    setTimeout(() => passerAuVaisseau(), 1500);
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
  ...CH6.DEBLOCAGES,
  ...CH7.DEBLOCAGES,
  ...CH8.DEBLOCAGES,
  ...CH9.DEBLOCAGES,
  ...CH10.DEBLOCAGES,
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
// Le duel du vide (ch. 10) : un seul point. Kael l'emporte ou non, l'histoire continue.
async function matchKael() {
  await brancherKael(C.partie);
  return matchHistoire('kael', 'temple', 1, 'affronte Kael Umbra. Un seul point.');
}
const matchKirkito = () => matchHistoire('kirkito', 'raccoon', 10, 'affronte Don Kirkito au frisbee…');
function matchHistoire(rival, terrain, cible, texte) {
  return new Promise(resolve => {
    const p = C.partie;
    brancherPourMatch(p);
    viderDialogues(); afficherHistoire(false);
    ModeLibre.actif = false;
    const carte = getMapId();
    setMapId(terrain);
    annoncerPhase('duel', (p.heros.nom || 'L\'hôte') + ' ' + texte);
    G.histoireFin = victoire => {
      G.histoireFin = null;
      annoncerPhase(null);
      setMapId(carte);
      // Kirkito et le héros ne restent dans le roster que s'ils sont débloqués
      if (!p.progression.finis.includes(1)) for (const ck of ['kirkito', 'heros']) { const i = ROSTER.indexOf(ck); if (i >= 0) ROSTER.splice(i, 1); }
      if (rival === 'kael') { const i = ROSTER.indexOf('kael'); if (i >= 0) ROSTER.splice(i, 1); }
      initMatch(true);
      showScreen(null);
      if (document.pointerLockElement) document.exitPointerLock();
      ModeLibre.actif = true; afficherHistoire(true);
      resolve(victoire);
    };
    showScreen(null);
    fondu(false);
    initMatch(false, 'heros', rival, { facile: 0, normal: 1, difficile: 2 }[p.difficulte]);
    G.cibleScore = cible;   // le duel du toit : premier à 10 (le match normal va à 35, trop long ici)
  });
}

// ---- La fin du chapitre : le vaisseau, Léon et Neegy, les récompenses -------------------------
// la fête à bord, après le ch. 10 (l'hôte et chaque coéquipier la vivent chez eux)
async function feteCh10($) {
  const { L, parler } = await import('./contexte.js');
  const { portraitHD } = await import('../render/hd/persos-hd.js');
  const Q = (k, nom, c) => { let f = null; try { f = portraitHD(k); } catch (e) { } return { qui: nom, face: f, couleur: c, droite: true }; };
  await $(parler([
    L(null, 'Le Zord s\'est replié. Il n\'est pas redevenu l\'ancien vaisseau : il a gardé ses épaules, son torse, son nez qui sourit. Dedans, il y a une pièce de plus. Elle bat, doucement, comme un cœur.'),
    L(null, 'Au fond, un coffre immense. Personne ne l\'a commandé. Il a la forme d\'une tête que tout le monde reconnaît. Dorée. L\'air vexé.'),
    L('heros', '(il glisse la petite pièce d\'or dans la fente) Garde-nous ça, Neegy.'),
    L(Q('fricadelle', 'LA FRICADELLE', '#ff7fd0'), '(elle renifle) Bon. I aurait pas voulu qu\'on braie, hein, biloute. I aurait voulu qu\'on minge. CONCOURS D\'SANDWICHS !'),
    L(Q('massine', 'MASSINE', '#b76cff'), '150 BPM. En son honneur. Le sol va s\'en souvenir.'),
    L(Q('lapinroi', 'LE LAPIN-ROI', '#ffd83a'), 'BWAAAAAAAAAH !'),
    L(Q('marco', 'MARCO', '#35e0ff'), '(la tête dans le gâteau) …zzz… soudez le gâteau…'),
    L(Q('jingle', 'JINGLE BELLS', '#ffd83a'), '(il lève sa cloche ; pour la première fois depuis mille ans, elle sonne) Voilà. C\'était celle-là, la bonne raison.', { fx: 'coeur' }),
    L(Q('pikuriffleur', 'PIKURIFFLEUR', '#ffe23a'), 'Pika. (il a déjà les poches pleines)'),
    L('leon', 'On va où, maintenant ?'),
    L(null, 'Au poste de pilotage, une petite lumière dorée clignote deux fois. Le vaisseau tourne, tout seul, vers une étoile.'),
    L('heros', '(il sourit) C\'est elle qui conduit.'),
  ]));
}
async function finVaisseau($, n = 1) {
  const p = C.partie;
  p.progression.finis = [...new Set([...p.progression.finis, n])];
  p.progression.salle = null;
  consommerRepas(p);   // le bonus du sandwich en or ne dure qu'un chapitre
  const { L, parler } = await import('./contexte.js');
  if (n === 10) import('./decors-hd/index.js').then(D => D.prechargerHD(['vaisseau_zord']));   // le Zord replié se peint pendant la carte de fin
  await carteFin(n);
  entrerVaisseau(FX);
  const j = M.joueur;
  j.x = 640; j.y = 300; j.face = 1;
  cine(true);
  await $(fondu(false));
  if (n === 10) {
    await feteCh10($);
    await $(fondu(true));
    const { credits } = await import('./credits10.js'); fondu(false); await $(credits());
  } else if (n === 9) {
    const { portraitHD } = await import('../render/hd/persos-hd.js');
    const fc = k => { try { return portraitHD(k); } catch (e) { return null; } };
    const LU = { qui: 'LUMINAE', face: fc('luminae'), couleur: '#f2d46a', droite: true };
    await $(parler([
      L(null, 'Plus tard. À bord du vaisseau. Tout le monde est réuni au poste de pilotage. Personne ne s\'assoit.'),
      L(LU, 'Le cœur de la station est parti vers le point violet. Chez lui. On ne gagnera pas seuls, là-bas.'),
      L('neegy', 'Alors on appelle. Tous ceux qu\'on a croisés. Tous ceux qu\'on a aidés.'),
      L('heros', '(il prend la radio) Ici le vaisseau. À tous ceux qui nous entendent : on attaque Umbra. Chez lui. Si vous voulez en être… on vous attend.'),
      L(null, 'Il relâche le bouton. La radio grésille. Puis rien. Juste le souffle des étoiles.'),
      L(LU, '(elle pose la main sur la sienne) Ils viendront. Ou ils ne viendront pas. Nous, on y va.', { fx: 'coeur' }),
    ]));
  } else if (n === 8) {
    const { portraitHD } = await import('../render/hd/persos-hd.js');
    const fc = k => { try { return portraitHD(k); } catch (e) { return null; } };
    const LU = { qui: 'LUMINAE', face: fc('luminae'), couleur: '#f2d46a', droite: true };
    const JG = { qui: 'JINGLE BELLS', face: fc('jingle'), couleur: '#ffd83a', droite: true };
    await $(parler([
      L(null, 'Plus tard. À bord du vaisseau. Luminae est au poste de pilotage. Elle ne pilote pas. Elle regarde la bobine de film posée sur le tableau de bord.'),
      L(LU, 'Je ne me souvenais pas de sa voix. Juste de ses cheveux. Les mêmes que les miens.'),
      L('neegy', 'Tu n\'es pas lui. (il hésite) Je ne sais pas qui je suis, moi. Mais toi, je sais : tu es celle qui pilote.'),
      L(JG, 'Mille ans que je connais des pères. Aucun n\'a jamais choisi à la place de ses enfants. Ils essaient. Ils perdent.'),
      L('heros', 'On ne te laisse pas. On va jusqu\'à lui. Ensemble.'),
      L(null, 'Sur la carte du monde, un point violet s\'allume, puis un deuxième. Une station. Et sous sa coque, une tête d\'hydre à plusieurs bouches.'),
    ]));
  } else if (n === 7) {
    const { portraitHD } = await import('../render/hd/persos-hd.js');
    const fc = k => { try { return portraitHD(k); } catch (e) { return null; } };
    const JG = { qui: 'JINGLE BELLS', face: fc('jingle'), couleur: '#ffd83a', droite: true };
    const MT = { qui: 'MATA', face: fc('mata'), couleur: '#5df08a', droite: true };
    await $(parler([
      L(null, 'Plus tard. À bord du vaisseau. Un vieux chevalier s\'est installé près du hublot. Il astique une petite cloche, très lentement. Yuki dort sur ses bottes.'),
      L(JG, 'Mille ans de garde. Et maintenant, je ne garde plus rien. C\'est étrange, la liberté. Ça ne fait pas de bruit.'),
      L('neegy', 'Kael Umbra. (il fixe ses mains dorées) Ce nom… il me fait mal quelque part. Je ne sais pas où.'),
      L(MT, 'J\'ai cherché « Umbra » sur mes deux téléphones. Un seul résultat. Une adresse qui change toutes les cinq secondes. Comme si un monde entier bougeait.'),
      L('heros', 'Alors on le suivra. Monde après monde.'),
      L(null, 'Sur la carte du monde, quelque chose clignote. Pas une ville. Un trou. Un endroit où des morceaux de mondes flottent, recousus n\'importe comment.'),
    ]));
  } else if (n === 6) {
    const { portraitHD } = await import('../render/hd/persos-hd.js');
    const fc = k => { try { return portraitHD(k); } catch (e) { return null; } };
    const MT = { qui: 'MATA', face: fc('mata'), couleur: '#5df08a', droite: true };
    const FL = { qui: 'FLO', face: fc('flo'), couleur: '#2a8aff', droite: true };
    await $(parler([
      L(null, 'Plus tard. À bord du vaisseau. Il y a maintenant un bureau de poste dans le couloir, une friteuse dans la cuisine, des platines dans la soute et un mur entier de téléphones qui chargent.'),
      L(FL, 'Courrier ! Une lettre pour Léon. Une pour Neegy. Et une pour… « le héros ». Pas de timbre. Elle est arrivée toute seule.'),
      L('leon', 'Comme le flyer du laser game.'),
      L(MT, '(il fixe ses deux téléphones) Le signal qui a envoyé le flyer. Je l\'ai remonté. Il vient de très haut. D\'un casino, au-dessus des nuages.'),
      L('neegy', 'Le casino. Celui de Jingle.'),
      L('heros', 'Alors on y va. On a une dette à annuler, et un patron à rencontrer.'),
      L(null, 'Sur la carte du monde, au-dessus des nuages, le jeton de casino tourne plus vite.'),
    ]));
  } else if (n === 5) {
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
    L('heros', 'Je vais la retrouver. Peu importe ce qu\'il m\'en coûte.'),
  ]));
  await $(recompenses(n));
  cine(false);
  allerAuVaisseau();
}
// ---- L'écran de fin de chapitre ----------------------------------------------------------
// Même D.A. que le combat (compteur de coups, carte de salle) : plaques blanches
// penchées, trait d'encre épais, ombre franche, étiquettes jaunes. Le titre
// claque, le rang tombe comme un tampon, les chiffres défilent, puis les
// récompenses arrivent une par une.
const FINS = {
  9: { nom: 'L\'HYDRE D\'UMBRA', coul: '#b45cff', boss: 'le capitaine', caisses: () => ['bonus', 'armure', 'meuble'],
    gains: [['🐍', 'L\'HYDRE', 'huit têtes coupées, le capitaine en fuite'], ['📡', 'L\'APPEL', 'la radio a parlé à tous les mondes'], ['🟣', 'LE POINT VIOLET', 'on sait où habite Kael']] },
  10: { nom: 'UN SEUL MONDE', coul: '#ffe58a', boss: 'le kaiju', caisses: () => ['bonus', 'bonus', 'armure', 'meuble'],
    gains: [['🤖', 'LE NOUVEAU VAISSEAU', 'le Zord replié : plus grand, avec un cœur'], ['🗿', 'LE COFFRE DE NEEGY', 'il garde tes affaires, l\'air vexé'], ['✦', 'LA LUMIÈRE DE LUMINAE', 'au poste de pilotage, elle conduit']] },
  1: { nom: 'AEROPOLIS', coul: '#35e0ff', boss: 'le boss', caisses: () => ['meuble', Math.random() < .5 ? 'armure' : 'bonus'],
    jouables: ['neegy', 'kirkito', 'heros'], ultimes: ['meteore'],
    gains: [['🗿', 'NEEGY ET DON KIRKITO', 'jouables en versus, ton héros aussi'], ['☄', 'PLUIE DE MÉTÉORES', 'nouvel ultime (menu pause du vaisseau)']] },
  2: { nom: 'LE CH\'NORD', coul: '#ff7fd0', boss: 'le Gardien Éternel', caisses: () => ['nord', 'nord', Math.random() < .5 ? 'armure' : 'bonus'],
    jouables: ['biere', 'vafc', 'maroilles'],
    gains: [['🍺', 'LES TROIS GARDIENS', 'Bière, VAFC et Maroilles jouables en versus, avec leur Susano'], ['🌭', 'LA FRICADELLE', 'le Gardien Éternel rejoint le vaisseau']] },
  3: { nom: 'L\'ÎLE DES LAPINS', coul: '#ffd83a', boss: 'le Lapin-Roi', caisses: () => ['lapins', 'lapins', 'bonus'],
    jouables: ['maia', 'lapin', 'lapinroi'],
    gains: [['✦', 'LUMINAE', 'jouable en versus, ultime LUMIÈRE DE LUMEN'], ['🐰', 'LAPIN CRÉTIN ET LAPIN-ROI', 'jouables en versus']] },
  4: { nom: 'LE PROJET ALPHONSE', coul: '#5df08a', boss: 'Ducoe Bue', caisses: () => ['alphonse', 'alphonse', 'armure'],
    jouables: ['triade'], trophee: 'piece_piltover',
    gains: [['🐹', 'LA TRIADE', 'Marco, Alberto et Edouard jouables en versus'], ['🪙', 'TROPHÉE', 'la pièce d\'un centime de Piltover']] },
  5: { nom: 'JINGLE BELLS', coul: '#ffd83a', boss: 'Jingle', caisses: () => ['bonus', 'armure', 'meuble'],
    trophee: 'cloche_jingle',
    gains: [['🔔', 'TROPHÉE', 'la petite cloche de Jingle'], ['📜', 'DETTE ANNULÉE', 'Marco ne doit plus rien au Pôle']] },
  6: { nom: 'LASER GAME', coul: '#ff3fa8', boss: 'Duolinguo', caisses: () => ['bonus', 'meuble', Math.random() < .5 ? 'armure' : 'bonus'],
    trophee: 'sifflet_or',
    gains: [['🛼', 'LES ROLLERS DE MASSINE', 'tu cours plus vite'], ['📮', 'NOUVEL ÉQUIPAGE', 'Flo, Noé, Mata et Massine montent à bord'], ['🎺', 'TROPHÉE', 'le Sifflet d\'Or']] },
  8: { nom: 'FORGOTTEN WORLD', coul: '#b48aea', boss: 'Pac-Mickelix Invader', caisses: () => ['bonus', 'meuble', Math.random() < .5 ? 'armure' : 'bonus'],
    trophee: 'bobine_film',
    gains: [['🎞', 'TROPHÉE', 'la bobine du souvenir de Luminae'], ['🕹', 'VIEILLES CONSOLES', 'le monde oublié est libéré'], ['✦', 'LUMINAE', 'elle sait qui est son père']] },
  7: { nom: 'LA TOUR JACKPOT', coul: '#ffd83a', boss: 'Mikratos', caisses: () => ['casino', 'casino', Math.random() < .5 ? 'armure' : 'bonus'],
    trophee: 'jeton_or',
    gains: [['🎰', 'LOT DU CASINO', 'deux caisses de la Tour Jackpot'], ['◈', 'LA CAGNOTTE', 'convertie en crédits'], ['🔔', 'JINGLE BELLS', 'libre, il rejoint le vaisseau']] },
};
const COUL_RANG_FIN = { S: '#f5e63d', A: '#5df08a', B: '#35e0ff', C: '#c9ccd4' };
function rangChapitre(p, n) {
  const salles = ((CHAPS[n] && CHAPS[n].ORDRE) || []).length || 4;
  const r = (p.stats.rangs || []).slice(-salles);
  if (!r.length) return 'B';
  const pts = { S: 3, A: 2, B: 1, C: 0 }, moy = r.reduce((a, l) => a + pts[l], 0) / r.length;
  return moy >= 2.6 ? 'S' : moy >= 1.7 ? 'A' : moy >= .8 ? 'B' : 'C';
}
function recompenses(n = 1) {
  const p = C.partie, F = FINS[n] || FINS[1];
  const d = p.progression.debut || { degatsInfliges: 0, degatsRecus: 0, ennemis: 0, tempsJeu: 0 };
  const sansMourir = !(p.progression.mortsBoss > 0);
  const gagnees = F.caisses();
  p.caisses.push(...gagnees);
  if (sansMourir) p.heros.pointsBonus = (p.heros.pointsBonus || 0) + 3;
  if (F.jouables) p.jouables = [...new Set([...(p.jouables || []), ...F.jouables])];
  if (F.ultimes) p.ultimes = [...new Set([...(p.ultimes || []), ...F.ultimes])];
  if (F.trophee) p.trophees = [...new Set([...(p.trophees || []), F.trophee])];
  sauver(p);
  brancherJouables();
  const minutes = Math.max(1, Math.round((p.tempsJeu - d.tempsJeu) / 60));
  const rang = rangChapitre(p, n);
  const stats = [
    ['DÉGÂTS', Math.round(p.stats.degatsInfliges - d.degatsInfliges), ''],
    ['PV PERDUS', Math.round(p.stats.degatsRecus - d.degatsRecus), ''],
    ['K.O.', p.stats.ennemis - d.ennemis, ''],
    ['TEMPS', minutes, ' MIN'],
  ];
  // les caisses identiques sont regroupées : « ×2 »
  const nb = {}; for (const t of gagnees) { const c = caisseConnue(t); nb[c] = (nb[c] || 0) + 1; }
  let i = 0;
  const carte = (html, coul, cls = '') => `<div class="hFcCarte ${cls}" style="--c:${coul};--i:${i++}">${html}</div>`;
  const cartes = [
    ...Object.entries(nb).map(([t, k]) => carte(`<i>${CAISSES[t].embleme}</i><b>${CAISSES[t].nom}</b><small>à ouvrir au vaisseau</small>${k > 1 ? `<em>×${k}</em>` : ''}`, CAISSES[t].couleur)),
    ...F.gains.map(([ic, nom, txt]) => carte(`<i>${ic}</i><b>${nom}</b><small>${txt}</small>`, F.coul)),
    carte(sansMourir ? `<i>★</i><b>+3 POINTS</b><small>${F.boss} battu sans tomber</small>` : `<i>✕</i><b>PAS DE BONUS</b><small>tombé contre ${F.boss}</small>`, sansMourir ? '#5df08a' : '#8a8f9c', sansMourir ? '' : 'rate'),
  ];
  return new Promise(r => {
    const e = ecran(`<div class="hFc" style="--chap:${F.coul}">
      <div class="hFcBande"></div>
      <div class="hFcTete">
        <div class="hFcTag">CHAPITRE ${n}</div>
        <div class="hFcTitre">${F.nom}</div>
        <div class="hFcTampon">TERMINÉ</div>
      </div>
      <div class="hFcRang" style="--r:${COUL_RANG_FIN[rang]}"><span>RANG</span><b>${rang}</b></div>
      <div class="hFcStats">${stats.map(([l, v, u], k) => `<div class="hFcStat" style="--i:${k}"><span>${l}</span><b data-v="${v}" data-u="${u}">0${u}</b></div>`).join('')}</div>
      <div class="hFcSous">RÉCOMPENSES</div>
      <div class="hFcCartes">${cartes.join('')}</div>
      <div class="pts hFcPts"></div>
      <button class="hBtn jaune ok hFcOk">CONTINUER ►</button>
    </div>`, 'transparent');
    // les chiffres qui défilent
    const t0 = performance.now();
    const compter = () => {
      if (!e.isConnected) return;
      const k = Math.min(1, Math.max(0, (performance.now() - t0 - 700) / 900)), ease = 1 - Math.pow(1 - k, 3);
      for (const b of e.querySelectorAll('.hFcStat b')) b.textContent = Math.round(+b.dataset.v * ease) + b.dataset.u;
      if (k < 1) requestAnimationFrame(compter);
    };
    requestAnimationFrame(compter);
    setTimeout(() => sfx(rang === 'S' ? 'perfect' : 'select'), 520);
    choisirPoints(e.querySelector('.pts'), p);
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
    if (COOP.role === 'invite' && !COOP.vaisseau) { quitterCoopInvite('Tu as quitté la partie.'); fermerEcrans(); ecranEmplacements(); return; }
    quitterHistoire();
  };
}
function fermerPause() { pause = false; fermerEcrans(); sfx('select'); }
