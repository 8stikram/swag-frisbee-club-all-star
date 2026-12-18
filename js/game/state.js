import { W, H } from '../core/dom.js';
import { COURT, CX, CY, DIFFS } from '../core/constants.js';
import { TAU, rand } from '../core/utils.js';
import { semerAlea, graineNeuve } from '../core/alea.js';
import { CHARS } from '../data/characters.js';
import { skinActif } from './../data/skins-perso.js';
import { getMap } from '../data/maps.js';
import { sfx } from '../audio/audio.js';
import { setupServe } from './actions.js';

export const Mouse = { x: COURT.left + 120, y: CY, down: false, locked: false };

// Fiche d'intentions d'un joueur : ce qu'il veut faire, sans dire d'où ça
// vient. Définie ici et pas dans commandes.js à dessein — state.js ne doit
// importer personne qui le réimporte, ce genre de boucle a déjà cassé le jeu
// en production une fois.
function nouvelleCommande(side) {
  return {
    dep: { x: 0, y: 0 },                       // déplacement voulu, normalisé
    visee: { x: side === 1 ? 1 : -1, y: 0 },   // direction de tir voulue
    viseeDash: { x: side === 1 ? 1 : -1, y: 0 },
    tir: false,        // touche de tir maintenue
    dash: false,
    // Actions ponctuelles : posées par ce qui remplit la fiche, consommées par
    // le jeu qui les remet aussitôt à faux. Une intention qui resterait collée
    // se rejouerait à l'image suivante.
    plongeon: false, feinte: false, special: false, annuleDash: false,
    angle: 0           // visée au clavier : angle courant, en radians
  };
}

export const G = {
  state: 'menu', demo: true, now: 0,
  p1: null, p2: null, disc: null,
  decoys: [], particles: [], popups: [], trail: [],
  banner: null, timescale: 1, tsTimer: 0, shake: 0,
  goalT: 0, cdT: 0, cdN: -1, serveTo: 1, winner: null, goalFlash: [0, 0],
  // Ondes de choc en demi-cercle parties d'une cage au moment du but.
  ondesBut: [],
  // Tempête de sable de Dune de Râ : null quand le ciel est dégagé.
  tempete: null, brume: null,
  // Étoiles filantes du décor, propres au disque Galaxie.
  filantes: [],
  matchChar: 'naruto', matchCPU: 'leon', matchDiff: 1,
  crowd: [], stars: [], rally: 0, maxRally: 0,
  cine: null, leg: null, bell: null, rec: [], replay: null, comment: null,
  // Rafale de Mamie Trayette : null hors ultime. `balles` vit à part de
  // l'objet pour que le rendu puisse les dessiner même sur la dernière image,
  // quand la rafale vient de se terminer mais que les balles volent encore.
  rafale: null, balles: [],
  // Crochet de Chopper : null hors ultime. Contrairement à la rafale, tout
  // tient dans un seul objet — le crochet est unique et suit ses phases.
  grappin: null,
  // Chien de Yuki : null hors ultime. Il ne porte aucune position — il occupe
  // tout l'écran — seulement son propriétaire et son minuteur.
  chien: null,
  // TRINITÉ de Sora : Dingo, Donald et leurs horloges (voir game/trinite.js).
  trinite: null,
  // LA TRIADE : les effets du relais (rots, lasso, cut-in), voir game/triade.js.
  triade: null,
  // Mise en scène du Piratage de Cyberleek : le terminal qui défile.
  hack: null,
  // Cercles bonus au sol du Swag Frisbee Stadium. Vide partout ailleurs.
  cercles: [], prochainCercle: 0,
  idleT: 0, waveX: -200, mem: { t: 0, m: 0, b: 0 }, startCom: false,
  // Images écoulées depuis la dernière prise du disque. C'est de la SIMULATION
  // (elle recule avec un rembobinage), contrairement au tampon du rejeu — et
  // c'est ce qui permet au rejeu d'avoir la même durée sur les deux machines.
  depuisPrise: 0,
  // Vrai pendant qu'on rejoue des images déjà vécues : ce qui est cosmétique
  // ou non rembobinable (l'enregistrement du rejeu) s'abstient alors.
  rembobine: false,
  lungeBonus: false, lungeBonusTimer: 0, adminMode: false, isJ2J: false,
  pendingServe: 1,
  // Mise en scène du Perfect Dive : zoom caméra transitoire et flash lumineux.
  zoom: null, flash: 0,
  // Image du dernier attrapé : sert de point de départ au replay, dont la durée
  // s'adapte ainsi à l'action plutôt que d'être fixe.
  lastCatchIdx: -1,
  // Chronomètre de possession : depuis combien de temps le porteur ACTUEL
  // tient le disque, et qui c'est — pour détecter le changement de main.
  // possessionCdN retient le dernier chiffre affiché, pour ne pas rejouer le
  // même bip à chaque image tant qu'on est sur la même seconde.
  possessionT: 0, possessionDe: null, possessionCdN: 0
};

(function initBackground() {
  // Drones-caméras qui gravitent autour de l'arène, à la place du public.
  // Chacun suit une petite orbite elliptique autour d'un point d'ancrage.
  const cols = getMap().theme.crowdColors;
  for (let i = 0; i < 26; i++) {
    const side = rand(4) | 0;
    let x, y;
    if (side === 0) { x = rand(W); y = rand(14, COURT.top - 26); }
    else if (side === 1) { x = rand(W); y = rand(COURT.bottom + 26, H - 14); }
    else if (side === 2) { x = rand(14, COURT.left - 26); y = rand(COURT.top - 10, COURT.bottom + 10); }
    else { x = rand(COURT.right + 26, W - 14); y = rand(COURT.top - 10, COURT.bottom + 10); }
    G.crowd.push({
      x, y,
      c: cols[(Math.random() * cols.length) | 0],
      ph: rand(TAU),                 // phase de l'orbite
      s: rand(4, 7),                 // taille du fuselage
      orbit: rand(6, 16),            // rayon de l'orbite
      speed: rand(0.4, 1.1),         // vitesse orbitale
      blink: rand(TAU)               // phase du feu de position
    });
  }
  for (let i = 0; i < 300; i++) {
    G.stars.push({ x: rand(W), y: rand(H), size: rand(1, 3), twinkle: rand(TAU), speed: rand(0.5, 2), color: getMap().theme.starColor });
  }
})();

export function makePlayer(ck, side, human, diffIdx) {
  // LA TRIADE : la case du roster n'est qu'une étiquette. Son premier membre
  // entre sur le terrain, et `slot` garde la case pour ce qui la crédite (fin
  // de match, compteurs). Chaque relais change ensuite le perso pour de bon
  // (game/triade.js) : ck, fiche, stats et dessin.
  let slot = null;
  if (CHARS[ck] && CHARS[ck].membres && CHARS[CHARS[ck].membres[0]]) { slot = ck; ck = CHARS[ck].membres[0]; }
  const c = CHARS[ck];
  // Jeu de sprites effectivement porté : celui du skin choisi, ou la tenue
  // d'origine. Résolu une fois ici plutôt qu'à chaque image du rendu.
  const sk = skinActif(ck);
  const p = {
    ck, char: c, side, human, slot, membre: 0,
    frames: (c.skins && c.skins[sk]) ? c.skins[sk] : c.frames,
    // la tenue portée : le dessin HD en tire ses couleurs quand c'est un chroma
    skinId: sk,
    x: side === 1 ? COURT.left + 120 : COURT.right - 120, y: CY,
    // vx/vy : ce que la commande demande. mvx/mvy : ce qui a réellement
    // déplacé le joueur à la dernière image, dash et sables compris. C'est
    // cette seconde paire que le réseau transmet, voir integratePlayer.
    vx: 0, vy: 0, mvx: 0, mvy: 0, face: side === 1 ? 1 : -1,
    holding: false, charging: false, wasCharging: false, charge: 0, fullFlash: false,
    throwCd: 0, throwPoseT: 0, lunge: 0, lungeCd: 0, dashCd: 0, dashV: { x: 0, y: 0 },
    walk: 0, moving: false, meter: 0, score: 0, speed: c.speed, stun: 0, ralenti: 0,
    ghosts: [], ghostT: 0, forceFr: null,
    // catches, specials, fautes et possession (en secondes) alimentent l'écran
    // de fin de match, et buts / thrown sa précision. perfects et dashThrows
    // servent aux conditions de déblocage des skins.
    stats: { catches: 0, specials: 0, thrown: 0, buts: 0, z5: 0, z3: 0, dashCatches: 0, perfects: 0, dashThrows: 0, fautes: 0, possession: 0 },
    ai: null, foe: null,
    home: { x: side === 1 ? COURT.left + 120 : COURT.right - 120, y: CY },
    holdTimer: 0,
    // --- Dash : dashT décompte le dash en cours, dashGap l'anti-spam,
    // dashThrowT la fenêtre pendant laquelle un tir part instantanément à fond.
    dashT: 0, dashGap: 0, dashDir: { x: 1, y: 0 }, dashThrowT: 0, dashEnding: false,
    // cancelCatchT : la hitbox élargie survit un instant au freinage.
    cancelCatchT: 0,
    // Feinte de tir : feintT anime le geste, feintCd empêche d'enchaîner.
    // feintBoostT : fenêtre pendant laquelle la charge qui suit va ×4.
    feintT: 0, feintCd: 0, feintDir: { x: 1, y: 0 }, feintBoostT: 0,
    // --- Plongeon : diveT pendant l'action, diveDown le temps au sol après un
    // plongeon dans le vide (whiff), pendant lequel le joueur est vulnérable.
    diveT: 0, diveDown: 0, diveDir: { x: 1, y: 0 }, diveHit: false,
    // Désorienté par la cloche de Jingle : sa course dérive un court instant.
    dizzy: 0,
    // Fiche d'intentions : ce que ce joueur veut faire, quelle que soit la
    // provenance — souris, clavier du J2, ou réseau plus tard.
    cmd: nouvelleCommande(side),
    // Mode Six Paths de Naruto : temps restant, et angle de l'anneau d'orbes.
    sixT: 0, sixA: 0,
    // Bras tendu de Leon pendant le Tir Matilda : durée de la pose.
    viseT: 0,
    // Dernier état connu de la touche de tir : sert à repérer le relâchement.
    tirTenu: false,
    // Dernier état connu de la touche de dash : le dash part à l'appui, et une
    // touche maintenue ne doit pas en enchaîner un toutes les demi-secondes.
    dashTenu: false,
    // Bouclier du disque Captain : bref halo autour de celui qui attrape.
    bouclierT: 0,
    // Piraté par Cyberleek : ses déplacements partent à l'envers.
    piratage: 0,
    // Susano SSJ Rose du Gardien : temps restant, temps depuis le dernier coup
    // d'épée, direction visée par ce coup (radians), ce qu'il a déjà touché
    // (le disque, l'adversaire : une fois chacun par coup), et nombre
    // d'attrapés déjà vus — c'est ainsi que l'IA repère un nouvel attrapé.
    lameT: 0, lameCoupT: 9, lameVise: 0, lameFrappe: 0, lameCogne: 0, lameVu: 0,
    // TRINITÉ de Sora : Donald a enflammé le disque, le prochain tir part en
    // tir parfait (voir throwDisc).
    triniteFeu: false
  };
  if (!human) {
    p.ai = {
      diff: DIFFS[diffIdx], reactAt: 0, plan: null, miss: false, missOff: 0, tracked: null,
      target: { x: p.home.x, y: p.home.y }, fleeing: false, aggro: 0, hesT: 0, hes: { x: 0, y: 0 },
      state: 'READY', stateTimer: 0, aimLock: 0, aimCorner: 1, emaTarget: { x: 0, y: 0 },
      strikeDrive: false, shootTimer: 0, forceShoot: false, lastLog: 0, superCommit: false
    };
  }
  return p;
}

export function resetDisc() {
  return {
    x: CX, y: CY, vx: 0, vy: 0, heldBy: null, kind: 'normal', spin: 0, age: 0,
    thrower: null, thrownAt: -9, bounced: false, stall: 0, free: false, big: false,
    kSpeed: 0, super: false, wobble: 0,
    // A ricoché sur le mur ou le plafond de SON PROPRE lanceur pendant ce vol.
    // Voir onCatch (actions.js) : ça retire la jauge d'un rattrapage, sinon
    // se renvoyer le disque dans son propre camp en boucle la faisait monter
    // gratuitement, sans le moindre risque ni le moindre adversaire impliqué.
    rebondPropreCamp: false
  };
}

export function initMatch(demo, ck, cpu, diffIdx, j2j) {
  // Graine neuve à chaque match. En ligne, le message de coup d'envoi la
  // remplacera aussitôt par celle de l'hôte : c'est voulu, ce qui compte ici
  // est qu'un match solo ne rejoue jamais deux fois la même partie.
  semerAlea(graineNeuve());
  G.demo = demo; G.now = 0; G.winner = null; G.cibleScore = null; G.banner = null; G.cine = null; G.leg = null; G.bell = null; G.replay = null;
  G.hack = null;
  G.rafale = null; G.balles.length = 0; G.grappin = null; G.chien = null; G.trinite = null;
  G.triade = null;
  G.particles.length = 0; G.popups.length = 0; G.trail.length = 0; G.decoys.length = 0; G.rec.length = 0;
  // `tsTimer`, `goalT` et `pendingServe` manquaient à cette remise à zéro, et
  // ça se voyait : un match relancé juste après un but héritait du ralenti du
  // précédent, parce que `timescale` revenait bien à 1 mais que le minuteur qui
  // le tient l'écrasait aussitôt. Trouvé en cherchant pourquoi deux matchs
  // partis de la même graine ne se déroulaient pas pareil.
  G.timescale = 1; G.tsTimer = 0; G.goalT = 0; G.pendingServe = 1;
  G.shake = 0; G.rally = 0; G.maxRally = 0; G.comments = []; G.idleT = 0;
  G.mem = { t: 0, m: 0, b: 0 }; G.startCom = false; G.lungeBonus = false; G.lungeBonusTimer = 0;
  G.zoom = null; G.flash = 0; G.lastCatchIdx = -1;
  G.possessionT = 0; G.possessionDe = null; G.possessionCdN = 0;
  G.ondesBut.length = 0; G.filantes.length = 0; G.tempete = null; G.brume = null;
  G.cercles.length = 0; G.prochainCercle = 0;
  // Repères pour les conditions de déblocage des skins : depuis quand le match
  // dure, et si le joueur s'est autorisé un dash.
  G.debutMatch = performance.now();
  G.aDashe = false;
  G.isJ2J = j2j || false;
  if (demo) {
    G.p1 = makePlayer('naruto', 1, false, 0);
    G.p2 = makePlayer('leon', 2, false, 1);
    G.p1.foe = G.p2; G.p2.foe = G.p1;
    G.disc = resetDisc(); G.disc.heldBy = G.p1; G.p1.holding = true;
    G.state = 'play';
  } else {
    G.p1 = makePlayer(ck, 1, true, 0);
    G.p2 = makePlayer(cpu, 2, !G.isJ2J ? false : true, diffIdx);
    G.p1.foe = G.p2; G.p2.foe = G.p1;
    G.disc = resetDisc();
    G.matchChar = ck; G.matchCPU = cpu; G.matchDiff = diffIdx;
    Mouse.x = COURT.left + 120; Mouse.y = CY;
    setupServe(1);
    G.state = 'countdown'; G.cdT = 3.7; G.cdN = 4;
  }
}

// `cat` pilote la couleur/lueur du liseré dans drawCommentator() : standard
// (jaune), defense, but (jaune BUT!, distinct de standard côté texte mais pas
// besoin d'une teinte à part), ultimate, legendary. Pile de 2 maximum — au-delà
// le plus ancien est simplement oublié, pas la peine de le garder en mémoire
// pour un message qu'on ne montrera jamais.
export function comment(txt, dur = 2.4, cat = 'standard') {
  G.comments.push({ text: txt, cat, t: 0, dur });
  if (G.comments.length > 2) G.comments.shift();
  G.idleT = 0; sfx('talk');
}
