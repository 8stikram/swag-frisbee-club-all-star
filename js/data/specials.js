import { G, Mouse, comment } from '../game/state.js';
import { COURT, CY, GOAL_TOP, GOAL_BOTTOM } from '../core/constants.js';
import { norm, gauss, clamp, pick } from '../core/utils.js';
import { gaussJeu, aleaJeu, pickJeu } from '../core/alea.js';
// `pick` (pas `pickJeu`) : ce choix ne décide de rien pour la simulation,
// seulement du texte affiché — comme pour les commentaires de but dans
// actions.js, pas besoin qu'il soit synchronisé entre l'hôte et l'invité.
import { Partie, etiquetteJoueur } from '../reseau/partie.js';
import { sfx } from '../audio/audio.js';
import { burst } from '../game/fx.js';
import { throwDisc, viseVersAvant } from '../game/actions.js';
import { buildSprite } from './characters.js';
// Le terminal du piratage vit dans son propre module, sans dépendance : le
// réseau doit pouvoir en fabriquer un chez l'invité, et l'importer d'ici
// aurait fermé un cycle (specials -> actions -> partie -> specials).
import { construireTerminal } from './hack-terminal.js';
import { lancerTrinite } from '../game/trinite.js';
import { relaisTriade, entreeTriade, entreeDe } from '../game/triade.js';

// Commentaire de déclenchement d'un ultime : varié, et cite le pseudo en
// ligne plutôt qu'un texte générique — en multi les deux joueurs sont de
// vraies personnes, pas un « P1 »/« CPU ». `nommes` reçoit ce pseudo et
// renvoie ses propres variantes (accord/place du nom changent selon la
// phrase, un simple gabarit commun n'aurait pas suffi).
function commentUlti(p, generiques, nommes) {
  const nom = Partie.active ? etiquetteJoueur(p) : null;
  comment(nom ? pick(nommes(nom)) : pick(generiques), undefined, 'ultimate');
}

// Sprite pixel-art de la Jambe de Maman (référence Binding of Isaac : chair
// pâle et grumeleuse/malsaine, pas une jambe humaine propre, qui se termine
// en escarpin rouge à talon aiguille). 16 large, du haut de cuisse (rang 0)
// au talon qui touche le sol (dernier rang), même technique que les persos
// (buildSprite).
const PAL_LEG = { S: '#f4c9c9', s: '#dba3a8', d: '#c47f86', R: '#d81c4a', r: '#8f0f2c', H: '#ff5c7a', E: '#2a0f18' };
const LEG_ROWS = [
  "..sSSSSSSSSSSs..", "..sSSdSSSSSSSs..", "..sSSSSSSSSSSs..", "..sSSSSSSSSdSs..",
  "...sSSSSSSSSs...", "...sSSSdSSSSs...", "...sSSSSSSSSs...", "...sSSSSdSSSs...", "...sSSSSSSSSs...", "...sSdSSSSSSs...",
  "....sSSSSSSs....", "....sSSSdSSs....", "....sSSSSSSs....", "....sSdSSSSs....", "....sSSSSSSs....", "....sSSSSdSs....",
  "....sSSSSSSs....", "....sSSdSSSs....",
  ".....sSSSSs.....", ".....sSdSSs.....", ".....sSSSSs.....", ".....sSSdSs.....", ".....sSSSSs.....", ".....sdSSSs.....",
  "....RRRRRRR.....",
  "....RRRRRRRR....", "...RRRRRRRRRR...", "..RRRRRRRRRRRR..", "..RRRRRHRRRRRR..",
  "..rr..RRRRRRRR..", "...r...RRRRRR...",
  "...E...EEEEEE...",
];
export const LEG_SPRITE = buildSprite(LEG_ROWS, PAL_LEG);
export const LEG_SPRITE_SCALE = 4;

// La Chiotte Royale du Lapin-Roi (même gabarit que la Jambe : 16×32, elle
// tombe du ciel au même endroit) : réservoir, abattant, cuvette, pied, en or.
const PAL_WC = { G: '#ffd83a', g: '#e0a820', o: '#a8700e', E: '#4a2a06', W: '#fff6c8', B: '#7ad0ff', b: '#3a8ad0', P: '#ff5c7a' };
const WC_ROWS = [
  "................", "...EEEEEEEEEE...", "..EWGGGGGGGGgE..", "..EGGGGGGGGGgE..", "..EGGGPPGGGGgE..",
  "..EGGGGGGGGGgE..", "..EGGGGGGGGGgE..", "..EgggggggggoE..", "...EEEEEEEEEE...", ".....EggggE.....",
  ".....EGGGgE.....", "..EEEEEEEEEEEE..", ".EWGGGGGGGGGGgE.", "EWGGGGGGGGGGGGgE", "EGGEEEEEEEEEEGgE",
  "EGEBBBBBBBBBBEgE", "EGEBbBBBBBBbBEgE", "EGEBBBBBBBBBBEgE", "EGGEEEEEEEEEEGgE", "EGGGGGGGGGGGGGoE",
  ".EgGGGGGGGGGGoE.", ".EggGGGGGGGGgoE.", "..EggGGGGGGgoE..", "...EggGGGGgoE...", "....EgGGGGoE....",
  "....EgGGGGoE....", "....EgGGGgoE....", "...EgGGGGGgoE...", "..EgGGGGGGGgoE..", "..EooooooooooE..",
  "..EEEEEEEEEEEE..", "................",
];
export const CHIOTTE_SPRITE = buildSprite(WC_ROWS, PAL_WC);

// La statue d'or de Neegy (16×32) qui s'écrase : un buste doré sur socle.
const PAL_NG = { G: '#ffd83a', g: '#e0a820', o: '#a8700e', E: '#4a2a06', W: '#fff6c8', D: '#2a1a06' };
const NG_ROWS = [
  "................", ".....EEEEEE.....", "....EWGGGGgE....", "...EWGGGGGGgE...", "...EGGDGGDGgE...",
  "...EGGGGGGGgE...", "...EGGGooGGgE...", "...EGGGGGGGoE...", "....EgGDDGgoE...", ".....EggggoE....",
  "......EGGoE.....", "...EEEGGGgEEE...", "..EWGGGGGGGGgE..", ".EWGGGGGGGGGGgE.", ".EGGGGGGGGGGGgE.",
  ".EGGgGGGGGGgGgE.", ".EGGgGGGGGGgGoE.", ".EgGgGGGGGGgGoE.", ".EgGEGGGGGGEGoE.", "..EE.EGGGGgE.EE.",
  ".....EGGGGgE....", ".....EGGGGgE....", "....EEEEEEEEE...", "...EWGGGGGGGgE..", "...EGGGGGGGGoE..",
  "...EEEEEEEEEEE..", "..EWGGGGGGGGGgE.", "..EGGGGGGGGGGoE.", "..EgggggggggooE.", "..EEEEEEEEEEEEE.",
  "................", "................",
];
export const STATUE_SPRITE = buildSprite(NG_ROWS, PAL_NG);

// Le disque géant du héros (16×32, vu de biais) qui tombe en tournant.
const PAL_DG = { C: '#35e0ff', c: '#1a8ab0', P: '#f2698c', W: '#ffffff', E: '#0a1a2a' };
const DG_ROWS = [
  ...Array(12).fill("................"),
  "....EEEEEEEE....", "..EECCCCCCCCEE..", ".ECCWWCCCCCCCcE.", "ECCWCCPPPPCCCCcE", "ECCCCPPWWPPCCCcE",
  "ECCCCPPPPPPCCCcE", ".EcCCCCCCCCCCcE.", "..EEccccccccEE..", "....EEEEEEEE....",
  ...Array(11).fill("................"),
];
export const DISQUE_SPRITE = buildSprite(DG_ROWS, PAL_DG);

// Cloche de Minuit : la tête de Jingle Bells, devenue géante. Dessinée en pixel
// art comme le reste du jeu plutôt qu'au vectoriel, pour rester dans le même
// langage visuel. 24 de large, du crochet jusqu'au battant.
// C'est la seule image importée du jeu : tous les autres sprites sont peints
// pixel par pixel ici. L'ultime a le droit de trancher — la cloche reste sept
// secondes à l'écran, en grand, c'est le moment spectaculaire du personnage.
// Elle se charge de façon asynchrone : le rendu vérifie donc `complete` avant
// de la dessiner, pour ne pas cracher si l'ultime part avant la fin du
// chargement.
export const BELL_SPRITE = new Image();
BELL_SPRITE.src = 'assets/img/cloche-ulti.png';

// ---------------------------------------------------------------------------
// WHITE TIGER, l'ultime de 2hollis. Modele : l'ultime de Seraphine dans League
// of Legends — une onde qui file en ligne droite, immobilise ce qu'elle touche
// et ATTIRE la cible vers le lanceur. Reglages arretes dans
// mockups/2hollis-ulti.html : 1A 2A 3A 4A 5B 6B 7A 8A.
export const WT_CHANT = .55;      // le chant AVANT que le tigre parte : c'est
                                  // l'annonce, et c'est elle qui le rend
                                  // esquivable. Sans elle l'adversaire subit
                                  // sans comprendre, ce qui se vit tres mal.
export const WT_VITESSE = 980;    // px/s, la traversee
export const WT_RAYON = 52;       // demi-largeur du contact
export const WT_BANDE = 62;       // demi-hauteur de la bande touchee
export const WT_STUN = 1.2;       // choix 6B, la valeur de Seraphine
export const WT_ATTIRE = 210;     // px/s, la vitesse a laquelle il est traine
export const WT_SORTIE = .22;     // le tigre s'efface au contact, en ce temps
// L'image du tigre, la seule que je ne peins pas pixel par pixel — comme la
// cloche de Jingle. Elle porte deja son canal alpha, aucun detourage.
export const TIGRE_SPRITE = new Image();
TIGRE_SPRITE.src = 'assets/img/2hollis-tigre.webp';

// ---------------------------------------------------------------------------
// PSYCHO-SHELL, l'ultime de Flowser-Two. Reglages arretes dans
// mockups/flowser-ulti.html : 1A 2ADE 3ABDEG 4ABEGH 5A 6ABC 7A 8A.
//
// C'est le seul ultime du jeu qui pose une ZONE QUI DURE, le seul qui draine
// la jauge d'en face, et le seul qui COUTE quelque chose a son lanceur pendant
// qu'il agit.
export const PS_CHANT = .55;    // l'incantation : le cercle de runes s'ecrit
export const PS_CHUTE = .45;    // la carapace se recompose et tombe
export const PS_IMPACT = .3;    // l'impact, sans secousse : la camera recule
export const PS_DUREE = 7;      // la flaque, et le gel de la jauge du lanceur
export const PS_SLOW = .25;     // ce qu'elle retire a la vitesse de l'adversaire
// Le drain est ecrit comme une PART DE LA JAUGE et non comme une vitesse : ce
// qu'on regle, c'est « combien il perd s'il reste du debut a la fin », et c'est
// la seule facon de le lire sans calculer. Il reste juste s'il change de duree.
export const PS_PART = 240;                   // % de sa jauge sur toute la zone
export const PS_DRAIN = PS_PART / PS_DUREE;   // soit 34,3 %/s sur sept secondes
// Le chiffre a fait l'aller-retour : 2,5, 7,5, 12, 60 %, 120 %, puis 240 %.
//
// Au-dessus de 100 %, rester dedans du debut a la fin n'a plus de sens : a
// 240 % la jauge est vide au bout de 2,9 s. Ce n'est pas le cas qu'on regle.
// En match personne ne reste sept secondes dans la zone — on la traverse pour
// aller chercher le disque et on en ressort — donc ce qui compte est ce qu'une
// TRAVERSEE coute : une seconde dedans prenait 8,6 points a 60 %, 17 a 120 %,
// et en prend 34 ici. A ce prix, meme un passage court se paie.
//
// A titre d'echelle : la jauge ne remonte que de 1,1 point par seconde de jeu,
// de 9 par disque attrape, et de 22 sur un plongeon parfait. Une seconde dans
// la zone efface donc pres de quatre attrapes.
//
// Le risque connu : a 12 %/s on avait vu la zone se faire contourner plutot que
// traverser. On est presque trois fois au-dessus. Si ca revient, c'est ce
// chiffre qu'on rebaisse.
export const PS_RAY = .30;      // part de l'aire de la moitie adverse
// Le rayon GRANDIT avec l'ecart entre les deux joueurs, jusqu'a moitie plus :
// ca recompense de poser la zone au bon moment plutot que sur lui.
export const PS_RAY_ECART = .5;

// ---------------------------------------------------------------------------
// SUSANO SSJ ROSE, l'ultime du Gardien Éternel de la Fricadelle (d'abord
// appelé Lame du dragon). Modèle : la Lame du dragon de Genji dans Overwatch.
// Le Susanoo qui porte l'épée est dessiné dans render/susanoo.js, la
// géométrie de sa lame vit dans game/lame-geo.js.
//
// Pendant LD_DUREE, CHAQUE CLIC fait frapper le Susanoo là où il vise, sans
// recharge. Un disque touché par la lame dessinée repart en tir parfait vers
// la visée ; un disque en main part aussitôt, pleine puissance, comme un Dash
// Throw. Il attrape toujours normalement. La lame repousse aussi l'adversaire
// qu'elle touche.
export const LD_DUREE = 10;
export const LD_INVOC = .8;     // le Susanoo monte derrière lui
// Ce que la lame fait à l'adversaire : une poussée (px/s ajoutés à son élan)
// et un court étourdissement. À l'essai : l'utilisateur jugera si c'est trop
// fort, auquel cas la poussée s'enlève.
export const LAME_REPOUSSE = 520;
export const LAME_ETOURDI = .4;
// Le temps entre deux coups d'épée. Sans lui, marteler le clic donnait un coup
// par image : l'ultime se jouait au poignet plutôt qu'au placement, et un
// disque finissait toujours par croiser une lame. À cette valeur il reste
// vingt coups sur les dix secondes — assez pour ne jamais se sentir bridé,
// assez pour qu'un coup raté se paie.
export const LAME_RECHARGE = .5;
// LES AUTRES GARDIENS DU CH'NORD (débloqués au chapitre 2 du mode histoire) :
// le même Susanoo, la même lame, mais chacun cogne à sa façon. La Bière fait
// glisser (long étourdissement, peu de poussée) ; le VAFC dégage (grosse
// poussée) ; le Maroilles asphyxie (étourdissement moyen, poussée moyenne).
export const LAME_PAR_GARDIEN = {
  fricadelle: { repousse: LAME_REPOUSSE, etourdi: LAME_ETOURDI },
  biere: { repousse: 330, etourdi: .85 },
  vafc: { repousse: 760, etourdi: .3 },
  maroilles: { repousse: 450, etourdi: .65 },
};

// Le Susanoo d'un Gardien : la même invocation que la Fricadelle, son nom à lui.
// Un objet géant qui tombe sur l'adversaire (même mécanique que la Jambe de Maman ;
// render choisit le dessin selon le perso qui l'a lancé).
function chute(name, color, desc) {
  return {
    name, desc, needsDisc: false,
    cast(p) {
      const foe = p.foe;
      p.meter = 0; p.stats.specials++;
      const err = p.ai ? p.ai.diff.err * .5 : 0;
      const tx = clamp(foe.x + foe.vx * .35 + gaussJeu() * err, COURT.left + 40, COURT.right - 40);
      const ty = clamp(foe.y + foe.vy * .35 + gaussJeu() * 20, COURT.top + 46, COURT.bottom - 46);
      G.leg = { x: tx, yTarget: ty, phase: 'shadow', t: 0, caster: p, side: foe.side, aiDodges: foe.ai ? aleaJeu() < foe.ai.diff.smart : false };
      G.banner = { text: name + ' !!', color, t: 0, dur: 1.2 };
      sfx('legcast');
    }
  };
}

function susanoGardien(name, color, desc, phrases, phrasesN) {
  return {
    name, desc, needsDisc: false,
    cast(p) {
      p.meter = 0; p.stats.specials++;
      p.lameT = LD_DUREE;
      p.susX = p.x; p.susY = p.y;
      p.lameVu = p.stats.catches;
      p.lameCoupT = 9; p.lameFrappe = 0; p.lameCogne = 0;
      G.banner = { text: name + ' !!', color, t: 0, dur: 1.3 };
      G.shake = 8; G.flash = .7;
      sfx('susanoo'); commentUlti(p, phrases, phrasesN);
    }
  };
}

// Registre des attaques spéciales. Pour ajouter une spéciale : une entrée ici,
// puis `ult:'<clé>'` sur le personnage dans data/characters.js.
//   needsDisc : refuse le cast si le perso n'a pas le disque
//   cast(p)   : déclenche la spéciale
//   launch(p) : optionnel, appelé par la boucle à la fin de la cinématique
// Le bleu du Rasengan, porté par le tir : traînée, disque et impacts. La tenue
// et les orbes restent dorées — le chakra ne vire au bleu qu'au moment du tir.
export const RASENGAN = '#5ad2ff';

// Durée de la tenue Six Paths après le cast. À 4,2 s elle ne couvrait guère
// que le tir d'ultime et un échange ; à 8 s elle laisse le temps de plusieurs
// Rasengan, ce qui en fait un vrai passage de puissance et plus un éclair.
export const SIX_DUREE = 8;
// Les six orbes : rayon de l'anneau, hauteur au-dessus des pieds, et vitesse de
// rotation. Volontairement lente — à pleine vitesse elles tiraient l'œil hors
// du disque, qui est la seule chose que le joueur doit suivre.
export const SIX_ORBES = { n: 6, rayon: 40, hauteur: 34, vitesse: .55 };

// Durée pendant laquelle Leon garde le bras tendu après le Tir Matilda.
export const MATILDA_VISEE = .75;
// Le pistolet, tenu au bout du bras tendu. Dessiné en pixel art comme le reste.
// buildSprite produit toujours une toile de 16 de large : le pistolet n'occupe
// que les 8 premières colonnes, le rendu ne découpe donc que cette moitié.
const PAL_GUN = { K: '#23262e', k: '#14161c', V: '#8b929e', B: '#5a4028' };
export const GUN_SPRITE = buildSprite([
  "KKKKKKV.",
  "KkkkkkV.",
  "KKKKKKK.",
  ".BBK.K..",
  ".BBK....",
  ".BB.....",
  "..B.....",
  "........"
], PAL_GUN);

// --- Piratage de Cyberleek --------------------------------------------------
// Six secondes de commandes inversées. Assez pour perdre un échange, trop court
// pour rendre la partie injouable — c'est le réglage qu'on cherche : l'ultime
// doit coûter un point, pas la partie.
export const PIRATAGE_DUREE = 6;
export const PIRATAGE_INTRO = 1.35;

// --- La ruée des Yoshi -------------------------------------------------------
// Choix arrêtés dans mockups/yoshi-ulti.html : 1A 2A 3A 4J 5B 6B 7E 8C. La
// horde débarque de derrière Yoshi, pousse le disque devant elle ET bouscule
// l'adversaire, en grappe désordonnée multicolore, sur un réglage agressif.
//
// Elle cumule donc les deux effets, ce que le mockup signalait comme le vrai
// risque d'équilibrage : sur ce réglage elle peut gagner le point à elle
// seule. Le premier bouton à baisser, si ça se confirme en match, est
// RUEE_POUSSEE — pas la durée, qui est déjà la plus courte du roster.
export const RUEE_DUREE = 1.2;      // la traversée, d'un bord à l'autre
export const RUEE_N = 16;           // seize Yoshi, en grappe désordonnée
export const RUEE_POUSSEE = 540;    // ce que la horde ajoute à la vitesse de l'adversaire
export const RUEE_DISQUE = 430;     // la vitesse minimale qu'elle impose au disque
export const RUEE_CTRL = 1;         // seconde de contrôle perdu par l'adversaire
export const RUEE_LARGEUR = 46;     // demi-épaisseur du front, en unités de terrain

// --- Le chien de Yuki --------------------------------------------------------
// Trois secondes plein écran. C'est long : dans un jeu de disque, ne pas voir
// le disque pendant trois secondes revient à ne pas pouvoir l'attraper. Le
// réglage est assumé tel quel pour l'instant, à revoir en jouant.
export const CHIEN_DUREE = 3;
// La vidéo du chien, détourée à la volée. Muette et en boucle — on lui prend
// son image courante à chaque rendu.
//
// Elle était téléchargée ET lue en boucle dès l'ouverture du site : deux
// mégaoctets et demi à l'arrivée sur la page, puis un décodage vidéo continu,
// invisible, pendant toute la session — menus, casino, matchs sans Yuki
// compris. C'est render.js qui la pilote désormais (voir piloterVideoChien) :
// préparée dès qu'un match avec Yuki commence, lue le temps de l'ultime, en
// pause le reste du temps. Préparée à l'avance et non au moment du cast, pour
// que le chien ne surgisse pas une demi-seconde trop tard.
export const CHIEN_VIDEO = document.createElement('video');
CHIEN_VIDEO.muted = true; CHIEN_VIDEO.loop = true;
CHIEN_VIDEO.playsInline = true; CHIEN_VIDEO.preload = 'none';
CHIEN_VIDEO.src = 'assets/video/yuki-chien.mp4';


export const SPECIALS = {
  kurama: {
    name: 'SIX PATHS',
    desc: 'Passe en mode Six Paths : tenue dorée, six orbes, et un tir qui traverse tout.',
    needsDisc: true,
    cast(p) {
      p.meter = 0; p.stats.specials++;
      p.charging = false; p.wasCharging = false; p.charge = 0;
      G.cine = { t: 0, p, launched: false, ult: 'kurama' };
      G.timescale = .22; G.tsTimer = 1.0; G.shake = 10;
      G.banner = { text: 'SIX PATHS !!!', color: '#ffd23e', t: 0, dur: 1.3 };
      // L'écran blanchit d'un coup : quand il redevient lisible, Naruto a
      // changé de tenue. La transformation ne se regarde pas, elle se constate
      // — c'est ce qui la rend brutale plutôt que longue.
      // Volontairement en dessous du seuil de saturation (1.82) : l'écran
      // s'éclaircit fortement sans jamais devenir entièrement blanc, et
      // s'éteint en six dixièmes. On perd le voile aveuglant, on garde la
      // bascule — c'est encore le flash qui cache le changement de tenue.
      G.flash = 1.3;
      // Tenue dorée et six orbes, le temps que l'échange se joue.
      p.sixT = SIX_DUREE; p.sixA = 0;
      sfx('sixpaths'); commentUlti(p,
        ['LES SIX CHEMINS !!', 'LE MODE SIX CHEMINS !!', 'NARUTO LIBÈRE LE CHAKRA !'],
        n => [`${n} PASSE EN SIX CHEMINS !!`, `${n} LIBÈRE TOUT SON CHAKRA !`, `LE MODE SIX CHEMINS DE ${n} !!`]);
    },
    launch(p) {
      let dir;
      if (p.human) {
        dir = norm(Mouse.x - p.x, Mouse.y - p.y);
        // L'ultime est déjà consommé quand on arrive ici : contrairement à un
        // tir ordinaire, on ne peut pas simplement l'annuler. Une visée partie
        // vers l'arrière est donc retournée vers la cage adverse.
        if (!viseVersAvant(p, dir)) dir = norm(-dir.x, dir.y);
      } else {
        // Semé : ce tirage choisit où part le disque, donc l'issue du point.
        const zy = pickJeu([GOAL_TOP + 34, GOAL_BOTTOM - 34, CY]);
        const tx = p.side === 1 ? COURT.right : COURT.left;
        dir = norm(tx - p.x, zy + gaussJeu() * 40 - p.y);
      }
      p.face = dir.x >= 0 ? 1 : -1;
      throwDisc(p, dir, 1150 * p.char.power, 'kurama');
      burst(p.x + dir.x * 30, p.y + dir.y * 30, RASENGAN, 30);
      G.shake = 16; sfx('special');
    }
  },

  matilda: {
    name: 'TIR MATILDA',
    desc: 'Rafale triple.',
    needsDisc: true,
    cast(p) {
      p.meter = 0; p.stats.specials++;
      G.banner = { text: 'TIR MATILDA !!', color: '#9fe8ff', t: 0, dur: 1.2 };
      G.timescale = .15; G.tsTimer = .14;
      // Bras tendu, canon à l'horizontale : la lecture la plus directe, on voit
      // qu'il vise avant même que les disques partent.
      p.viseT = MATILDA_VISEE;
      sfx('special'); commentUlti(p,
        ['RAFALE TRIPLE !', 'TIR MATILDA !', 'TROIS DISQUES D\'UN COUP !'],
        n => [`RAFALE TRIPLE DE ${n} !`, `${n} DÉGAINE LE TIR MATILDA !`, `${n} ENVOIE TROIS DISQUES D'UN COUP !`]);
      let dir;
      if (p.human) { dir = norm(Mouse.x - p.x, Mouse.y - p.y); }
      else {
        // Semé : ce tirage choisit où part le disque, donc l'issue du point.
        const zy = pickJeu([GOAL_TOP + 34, GOAL_BOTTOM - 34, CY]);
        const tx = p.side === 1 ? COURT.right : COURT.left;
        dir = norm(tx - p.x, zy + gaussJeu() * 30 - p.y);
      }
      const a0 = Math.atan2(dir.y, dir.x), sp = 980 * p.char.power;
      throwDisc(p, { x: Math.cos(a0), y: Math.sin(a0) }, sp, 'matilda');
      for (const off of [-.26, .26]) {
        const a = a0 + off;
        G.decoys.push({ x: p.x + Math.cos(a) * 22, y: p.y + Math.sin(a) * 22, vx: Math.cos(a) * sp * .93, vy: Math.sin(a) * sp * .93, life: 2.0, real: false, thrower: p });
      }
      // Semé : c'est une décision d'IA, et deux IA qui ne suivent pas le même
      // leurre ne jouent plus le même match.
      if (p.foe.ai) p.foe.ai.tracked = aleaJeu() < p.foe.ai.diff.smart ? G.disc : G.decoys[(aleaJeu() * 2) | 0];
    }
  },

  // eslint-disable-next-line no-unused-vars
  bell: {
    name: 'CLOCHE DE MINUIT',
    desc: 'Sa tête devient une cloche géante qui protège sa cage.',
    needsDisc: false,
    cast(p) {
      p.meter = 0; p.stats.specials++;
      // Sa tête quitte ses épaules pour aller grossir devant sa propre cage.
      // 2,5 s (était 7) : ce n'est plus une nuisance qui traîne, c'est un
      // arrêt décisif — de quoi couper un échange dangereux d'un coup, pas
      // tenir un siège. Elle couvre toute la hauteur du but pendant qu'elle
      // sonne (voir clocheBloque() dans disc.js) : rien ne passe au-dessus
      // ni en dessous, mais ça ne dure plus longtemps que ça.
      G.bell = {
        owner: p, side: p.side, t: 0, dur: 2.5,
        x: p.side === 1 ? COURT.left + 54 : COURT.right - 54,
        y: CY, ring: 0, bal: 0, sens: undefined
      };
      G.banner = { text: 'CLOCHE DE MINUIT !!', color: '#f5c542', t: 0, dur: 1.3 };
      G.shake = 12;
      sfx('roar'); commentUlti(p,
        ['LA CLOCHE SONNE MINUIT !', 'MINUIT SONNE !', 'LA CLOCHE DE MINUIT !!'],
        n => [`${n} FAIT SONNER MINUIT !`, `LA CLOCHE DE ${n} RETENTIT !`, `${n} DÉCLENCHE LA CLOCHE DE MINUIT !`]);
    }
  },

  whitetiger: {
    name: 'WHITE TIGER',
    desc: 'Il chante, un tigre blanc file droit devant, immobilise l\'adversaire et l\'attire vers lui.',
    // Il part MEME DISQUE EN MAIN : aucune condition de possession, la jauge
    // pleine suffit. C'est ce qui le separe du grappin de Chopper, qui n'a de
    // sens que sans le disque.
    needsDisc: false,
    cast(p) {
      p.meter = 0; p.stats.specials++;
      const dir = p.side === 1 ? 1 : -1;
      G.tigre = { owner: p, t: 0, dir, x: p.x + dir * 30, y: p.y,
                  touche: 0, prise: 0 };
      G.banner = { text: 'WHITE TIGER !!', color: '#35e0ff', t: 0, dur: 1.3 };
      // Pas de secousse au cast : l'annonce retenue est la pose de chant
      // (section 7, variante A), pas un tremblement. La secousse est reservee
      // au CONTACT, ou elle veut dire quelque chose.
      sfx('whiteTiger'); comment('IL CHANTE !!', undefined, 'ultimate');
    }
  },

  psychoshell: {
    name: 'PSYCHO-SHELL',
    desc: 'Une carapace psychique s\'ecrase et laisse une zone qui ralentit l\'adversaire et vide sa jauge.',
    // Il part meme disque en main : c'est une pose de zone, pas un tir.
    needsDisc: false,
    cast(p) {
      p.meter = 0; p.stats.specials++;
      const dir = p.side === 1 ? 1 : -1;
      // PLACEMENT LIBRE A LA SOURIS, borne au camp d'en face. Sans cette borne
      // il pourrait se poser la zone sur lui-meme pour couvrir son propre but,
      // ce qui n'a aucun sens pour un ultime qui ne genera que l'adversaire.
      // Le milieu se recalcule : ce module importe COURT mais pas CX.
      const mid = (COURT.left + COURT.right) / 2;
      const minX = dir > 0 ? mid + 60 : COURT.left + 80;
      const maxX = dir > 0 ? COURT.right - 80 : mid - 60;
      const foe = p.foe;
      // L'IA n'a pas de souris : elle vise l'adversaire, decale devant lui.
      const vx = p.human ? Mouse.x : (foe ? foe.x + dir * 40 : (minX + maxX) / 2);
      const vy = p.human ? Mouse.y : (foe ? foe.y : CY);
      const ecart = foe ? Math.min(1, Math.abs(foe.x - p.x) / ((COURT.right - COURT.left) * .8)) : .5;
      const part = PS_RAY * (1 + ecart * PS_RAY_ECART);
      const r = Math.sqrt(part * ((COURT.right - COURT.left) / 2)
                          * (COURT.bottom - COURT.top) / Math.PI);
      G.psycho = {
        owner: p, t: 0, phase: 0,
        x: clamp(vx, minX, maxX),
        y: clamp(vy, COURT.top + r * .4, COURT.bottom - r * .4),
        r
      };
      G.banner = { text: 'PSYCHO-SHELL !!', color: '#8b4fd6', t: 0, dur: 1.3 };
      // Pas de secousse au cast NI a l'impact : la camera recule au lieu de
      // trembler. C'est le seul ultime du jeu qui fait ca, et c'est voulu —
      // ce qui compte n'est pas le point de chute mais l'etendue de ce qui
      // vient d'etre pose.
      sfx('psycho'); comment('LA CARAPACE TOMBE !!', undefined, 'ultimate');
    }
  },

  lamedragon: {
    name: 'SUSANO SSJ ROSE',
    desc: 'Le Susanoo rose se dresse 10 s : chaque clic abat son épée là où tu vises, et tout disque touché repart en tir parfait.',
    // Il part les mains vides aussi : c'est une posture qui dure, pas un tir.
    needsDisc: false,
    cast(p) {
      p.meter = 0; p.stats.specials++;
      p.lameT = LD_DUREE;
      p.susX = p.x; p.susY = p.y;
      // Les attrapés se repèrent au compteur : l'IA, qui n'a pas de souris,
      // frappe d'elle-même ce qu'elle attrape APRÈS l'invocation.
      p.lameVu = p.stats.catches;
      p.lameCoupT = 9; p.lameFrappe = 0; p.lameCogne = 0;
      G.banner = { text: 'SUSANO SSJ ROSE !!', color: '#ff7fd0', t: 0, dur: 1.3 };
      G.shake = 8; G.flash = .7;
      sfx('susanoo'); commentUlti(p,
        ['LE SUSANO SSJ ROSE !!', 'LE SUSANO DE LA FRICADELLE SE LÈVE !', 'LE DIEU DE LA FRICADELLE SORT LA LAME !'],
        n => [`${n} INVOQUE LE SUSANO !!`, `LE SUSANO SSJ ROSE DE ${n} !`, `${n} RÉVEILLE LE DIEU DE LA FRICADELLE !`]);
    }
  },

  susanobiere: susanoGardien('SUSANO DE LA MOUSSE', '#ffb02e',
    'Le Susanoo ambré se dresse 10 s : sa bouteille géante frappe là où tu vises ; l\'adversaire touché glisse et titube longtemps.',
    ['LE SUSANO DE LA MOUSSE !!', 'LA BIÈRE ÉTERNELLE DÉBORDE !', 'UNE TOURNÉE DE SUSANO !'],
    n => [`${n} FAIT MOUSSER LE SUSANO !!`, `LE SUSANO AMBRÉ DE ${n} !`, `${n} OUVRE LA BOUTEILLE SACRÉE !`]),
  susanovafc: susanoGardien('SUSANO ALLEZ VA', '#ff3a4a',
    'Le Susanoo rouge et blanc se dresse 10 s : son drapeau de coin frappe là où tu vises ; l\'adversaire touché est dégagé très loin.',
    ['ALLEZ VA !!', 'LE SUSANO DU HAINAUT SE LÈVE !', 'TOUTE LA TRIBUNE EST DEBOUT !'],
    n => [`${n} LANCE LE CHANT DU SUSANO !!`, `LE SUSANO ROUGE ET BLANC DE ${n} !`, `${n} FAIT LEVER LE STADE !`]),
  susanomaroilles: susanoGardien('SUSANO DU MAROILLES', '#9ae04a',
    'Le Susanoo vert se dresse 10 s : son couteau à fromage frappe là où tu vises ; l\'odeur assomme l\'adversaire touché.',
    ['LE SUSANO DU MAROILLES !!', 'ÇA SENT LA FIN !', 'L\'ODEUR SACRÉE SE RÉPAND !'],
    n => [`${n} LIBÈRE L'ODEUR SACRÉE !!`, `LE SUSANO PUANT DE ${n} !`, `${n} SORT LE MAROILLES ÉTERNEL !`]),

  ruee: {
    name: 'LA RUÉE DES YOSHI',
    desc: 'Une horde traverse le terrain, pousse le disque et bouscule l\'adversaire.',
    // Elle part de DERRIÈRE Yoshi et fonce vers le but adverse : elle va
    // toujours dans le sens de son attaque, jamais contre lui.
    needsDisc: false,
    cast(p) {
      p.meter = 0; p.stats.specials++;
      const dir = p.side === 1 ? 1 : -1;
      G.ruee = {
        owner: p, t: 0, dur: RUEE_DUREE, dir,
        // Le front part hors du terrain, derrière la ligne de fond de Yoshi.
        x: dir > 0 ? COURT.left - 70 : COURT.right + 70
      };
      G.banner = { text: 'LA RUÉE DES YOSHI !!', color: '#63c23c', t: 0, dur: 1.3 };
      // La secousse EST l'annonce : c'est la variante retenue en section 7.
      // Sans elle l'adversaire subirait une horde sortie de nulle part.
      G.shake = 18;
      sfx('roar'); commentUlti(p,
        ['LA HORDE DÉBOULE !!', 'LA RUÉE DES YOSHI !!', 'ÇA CHARGE DE PARTOUT !'],
        n => [`${n} LÂCHE LA HORDE !!`, `LA RUÉE DES YOSHI DE ${n} !!`, `${n} FAIT DÉBOULER LA HORDE !`]);
    }
  },

  chien: {
    name: 'LE CHIEN DE YUKI',
    desc: 'Un chien débarque plein écran et aveugle l\'adversaire.',
    // Comme l'objet Nintendogs de Smash : aucun dégât, il masque la vue. Ici
    // il ne masque que celle de l'ADVERSAIRE — Yuki continue de voir le
    // terrain. C'est un choix assumé, plus fort que l'objet d'origine qui
    // aveugle tout le monde.
    needsDisc: false,
    cast(p) {
      p.meter = 0; p.stats.specials++;
      // Le chien apparaît d'un coup, sans entrée : `t` sert seulement à savoir
      // quand il repart, et à faire trembler l'image à l'instant du surgissement.
      G.chien = { owner: p, t: 0, dur: CHIEN_DUREE };
      G.banner = { text: 'LE CHIEN DE YUKI !!', color: '#3a86d6', t: 0, dur: 1.3 };
      G.shake = 14;
      sfx('roar'); comment('MAIS D\'OÙ SORT CE CHIEN ?!', undefined, 'ultimate');
    }
  },

  grappin: {
    name: 'CROCHET DE CHOPPER',
    desc: 'Il harponne le disque en vol et se le ramène en main.',
    // Il ne doit PAS avoir le disque : tout l'ultime consiste à aller le
    // chercher. Le garde-fou est dans `cast` — sans disque libre à accrocher,
    // le crochet part dans le vide et gâche la jauge.
    needsDisc: false,
    cast(p) {
      p.meter = 0; p.stats.specials++;
      const d = G.disc;
      // La visée vient de la fiche d'intentions, jamais de la souris : un
      // joueur distant n'a pas de curseur sur cette machine, et son crochet
      // partirait vers le curseur de l'hôte.
      const c = p.cmd;
      let vx = (c && (c.visee.x || c.visee.y)) ? c.visee.x : (p.side === 1 ? 1 : -1);
      let vy = (c && (c.visee.x || c.visee.y)) ? c.visee.y : 0;
      // Si le disque est libre et à portée, le crochet se verrouille dessus :
      // c'est un ultime de sauvetage, pas un tir d'adresse. Sinon il part
      // droit devant et revient bredouille.
      const cible = (d && !d.heldBy) ? d : null;
      if (cible) { const dx = cible.x - p.x, dy = cible.y - p.y;
        const n = Math.hypot(dx, dy) || 1; vx = dx / n; vy = dy / n; }
      p.face = vx >= 0 ? 1 : -1;
      // Le disque se fige à l'instant de l'activation, et reste figé jusqu'à
      // ce que le crochet le morde. Sans ça l'ultime ne servait à rien : le
      // disque franchissait la ligne pendant l'armement et le vol du crochet,
      // alors que tout son intérêt est d'annuler un but déjà parti. Sa vitesse
      // est mise de côté pour lui être rendue si le crochet le rate.
      const vitesse = cible ? { x: cible.vx, y: cible.vy } : null;
      if (cible) { cible.vx = 0; cible.vy = 0; }
      // Les cinq phases du Chain Hook d'origine : armement, vol, accroche,
      // traction, fenêtre de contrôle. `phase` avance dans updateGrappin.
      G.grappin = {
        owner: p, phase: 'arme', t: 0,
        ax: vx, ay: vy,
        hx: p.x, hy: p.y - 18,      // position courante du crochet
        prise: false, verrou: !!cible, vitesse
      };
      G.banner = { text: 'CROCHET DE CHOPPER !!', color: '#e8c23a', t: 0, dur: 1.3 };
      G.shake = 8;
      sfx('throw'); commentUlti(p,
        ['IL VA CHERCHER LE DISQUE !', 'LE CROCHET DE CHOPPER !', 'ACCROCHE-LE !'],
        n => [`${n} VA CHERCHER LE DISQUE !`, `LE CROCHET DE ${n} PART !`, `${n} DÉGAINE LE CROCHET !`]);
    }
  },

  rafale: {
    name: 'RAFALE DE MAMIE',
    desc: 'Elle mitraille dans la direction visée et repousse l\'adversaire.',
    // Comme le Piratage, cet ultime ne touche pas au disque : Mamie tire même
    // les mains vides, ce qui en fait une arme de harcèlement plutôt qu'une
    // conclusion de point.
    needsDisc: false,
    cast(p) {
      p.meter = 0; p.stats.specials++;
      // La rafale dure le temps de la jauge, sans dépendre d'un appui
      // maintenu : en ligne, l'invité n'a pas le clavier de l'hôte, et faire
      // dépendre la durée d'une touche aurait coupé la rafale chez lui.
      G.rafale = { owner: p, t: 0, dur: 2.6, prochainTir: 0 };
      G.banner = { text: 'RAFALE DE MAMIE !!', color: '#c9b380', t: 0, dur: 1.3 };
      G.shake = 10;
      sfx('mamie-ulti'); commentUlti(p,
        ['C\'EST L\'HEURE DE LA RAFALE !', 'MAMIE SORT LA MITRAILLETTE !', 'ATTENTION, RAFALE !'],
        n => [`${n} SORT LA MITRAILLETTE !`, `C'EST L'HEURE DE LA RAFALE DE ${n} !`, `${n} OUVRE LE FEU !`]);
    }
  },

  piratage: {
    name: 'PIRATAGE',
    desc: 'Prend la main sur l\'adversaire : ses commandes partent à l\'envers.',
    // Le seul ultime du jeu qui ne touche ni au disque ni au terrain. Il ne
    // demande donc pas le disque : Cyberleek frappe quand il n'a rien, ce qui
    // en fait une riposte plutôt qu'une conclusion.
    needsDisc: false,
    cast(p) {
      p.meter = 0; p.stats.specials++;
      const foe = p.foe;
      // L'inversion part tout de suite, l'animation se joue par-dessus. La
      // faire attendre la fin du terminal offrirait une seconde de répit à
      // l'adversaire, exactement quand il vient de voir qu'il allait la subir.
      if (foe) foe.piratage = PIRATAGE_DUREE;
      G.hack = { t: 0, dur: PIRATAGE_INTRO, source: p, cible: foe, lignes: construireTerminal() };
      G.timescale = .3; G.tsTimer = .55; G.shake = 9;
      G.banner = { text: 'PIRATAGE !!', color: '#4fe8ff', t: 0, dur: 1.3 };
      sfx('hack'); commentUlti(p,
        ['IL PREND LA MAIN !', 'PIRATAGE EN COURS !', 'LES COMMANDES PARTENT À L\'ENVERS !'],
        n => [`${n} PREND LA MAIN !`, `${n} LANCE LE PIRATAGE !`, `${n} INVERSE LES COMMANDES !`]);
    }
  },

  trinite: {
    name: 'TRINITÉ',
    desc: 'Donald et Dingo débarquent 5 s : Dingo garde le but et renvoie le disque à Sora, Donald l\'enflamme en tir parfait.',
    // Sora n'a pas besoin du disque : Dingo garde son but tout de suite, et
    // Donald attend que Sora l'ait en main pour lancer Brasier.
    needsDisc: false,
    cast(p) {
      p.meter = 0; p.stats.specials++;
      lancerTrinite(p);
      G.banner = { text: 'TRINITÉ !!', color: '#f8c81c', t: 0, dur: 1.3 };
      G.shake = 8; G.flash = .35;
      sfx('trinite'); commentUlti(p,
        ['DONALD ET DINGO DÉBARQUENT !', 'TRINITÉ !!', 'LE TRIO EST RÉUNI !'],
        n => [`${n} APPELLE DONALD ET DINGO !`, `LA TRINITÉ DE ${n} !!`, `${n} N'EST PLUS SEUL !`]);
    }
  },

  // LA TRIADE : le relais. Le membre suivant entre (Marco → Alberto →
  // Édouard → Marco), avec ses stats, son dessin et son truc (game/triade.js).
  relais: {
    name: 'RELAIS DE LA TRIADE',
    desc: 'Le suivant entre en jeu, avec ses stats et son truc : Marco tire en double (9 mm), Alberto sort le lasso et Bulldozer rote, Édouard file la gale à l\'adversaire.',
    // Pas besoin du disque : on peut passer le relais n'importe quand.
    needsDisc: false,
    cast(p) {
      if (!relaisTriade(p)) return;
      p.meter = 0; p.stats.specials++;
      entreeTriade(p);
      const E = entreeDe(p.ck);
      commentUlti(p, E ? E.coms : [p.char.short + ' ENTRE EN JEU !'],
        n => [`${n} PASSE LE RELAIS À ${p.char.short} !`, `${p.char.short} ENTRE POUR ${n} !`, `LA TRIADE DE ${n} TOURNE !`]);
    }
  },

  // LE LAPIN CRÉTIN : la Ruée des Yoshi, mais en lapins (render/drawRuee lit le perso)
  rueelapins: {
    name: 'LA RUÉE DES LAPINS',
    desc: 'Une horde de lapins crétins traverse le terrain en hurlant, pousse le disque et bouscule l\'adversaire.',
    needsDisc: false,
    cast(p) {
      p.meter = 0; p.stats.specials++;
      const dir = p.side === 1 ? 1 : -1;
      G.ruee = { owner: p, t: 0, dur: RUEE_DUREE, dir, x: dir > 0 ? COURT.left - 70 : COURT.right + 70 };
      G.banner = { text: 'BWAAAAAAAAH !!', color: '#ffffff', t: 0, dur: 1.3 };
      G.shake = 18;
      sfx('roar'); commentUlti(p,
        ['BWAAAAAH !!', 'LA RUÉE DES LAPINS !!', 'ILS SONT DES CENTAINES !'],
        n => [`${n} LÂCHE LES LAPINS !!`, `LA RUÉE DES LAPINS DE ${n} !!`, `${n} : BWAAAAAAH !`]);
    }
  },
  // LE LAPIN-ROI : la Jambe de Maman, mais c'est sa chiotte en or qui tombe
  chiotteroyale: {
    name: 'LA CHIOTTE ROYALE',
    desc: 'Le trône en or du Lapin-Roi tombe du ciel sur l\'adversaire.',
    needsDisc: false,
    cast(p) {
      const foe = p.foe;
      p.meter = 0; p.stats.specials++;
      const err = p.ai ? p.ai.diff.err * .5 : 0;
      const tx = clamp(foe.x + foe.vx * .35 + gaussJeu() * err, COURT.left + 40, COURT.right - 40);
      const ty = clamp(foe.y + foe.vy * .35 + gaussJeu() * 20, COURT.top + 46, COURT.bottom - 46);
      G.leg = { x: tx, yTarget: ty, phase: 'shadow', t: 0, caster: p, side: foe.side, aiDodges: foe.ai ? aleaJeu() < foe.ai.diff.smart : false };
      G.banner = { text: 'LA CHIOTTE ROYALE !!', color: '#ffd83a', t: 0, dur: 1.2 };
      sfx('legcast');
    }
  },
  // NEEGY : sa statue d'or s'écrase sur l'adversaire (même mécanique que la Jambe)
  statuedor: chute('LA STATUE D\'OR', '#ffd83a',
    'Une statue d\'or géante de Neegy s\'écrase sur l\'adversaire.'),
  // LE HÉROS : un disque géant tombe du ciel
  lumen: chute('LUMIÈRE DE LUMEN', '#ffe8a0',
    'Luminae rappelle le disque de son monde perdu : il tombe du ciel, tout en or.'),
  disquegeant: chute('DISQUE GÉANT', '#35e0ff',
    'Un disque géant tombe du ciel sur l\'adversaire.'),
  // DON KIRKITO : toute la famille déboule (la Ruée, en Kirkito)
  famiglia: {
    name: 'LA FAMIGLIA',
    desc: 'Une horde de Don Kirkito traverse le terrain, pousse le disque et bouscule l\'adversaire.',
    needsDisc: false,
    cast(p) {
      p.meter = 0; p.stats.specials++;
      const dir = p.side === 1 ? 1 : -1;
      G.ruee = { owner: p, t: 0, dur: RUEE_DUREE, dir, x: dir > 0 ? COURT.left - 70 : COURT.right + 70 };
      G.banner = { text: 'LA FAMIGLIA !!', color: '#ffd83a', t: 0, dur: 1.3 };
      G.shake = 16;
      sfx('roar'); commentUlti(p,
        ['TOUTE LA FAMIGLIA DÉBARQUE !', 'ON NE TOUCHE PAS À LA FAMIGLIA !', 'LA FAMIGLIA !!'],
        n => [`${n} APPELLE LA FAMIGLIA !!`, `LA FAMIGLIA DE ${n} !`, `${n} SIFFLE SES COUSINS !`]);
    }
  },
  leg: {
    name: 'LA JAMBE DE MAMAN',
    desc: 'La jambe de Mom tombe du ciel.',
    needsDisc: false,
    cast(p) {
      const foe = p.foe;
      p.meter = 0; p.stats.specials++;
      const err = p.ai ? p.ai.diff.err * .5 : 0;
      const tx = clamp(foe.x + foe.vx * .35 + gaussJeu() * err, COURT.left + 40, COURT.right - 40);
      const ty = clamp(foe.y + foe.vy * .35 + gaussJeu() * 20, COURT.top + 46, COURT.bottom - 46);
      G.leg = { x: tx, yTarget: ty, phase: 'shadow', t: 0, caster: p, side: foe.side, aiDodges: foe.ai ? aleaJeu() < foe.ai.diff.smart : false };
      G.banner = { text: 'LA JAMBE DE MAMAN !!', color: '#ff6a7a', t: 0, dur: 1.2 };
      sfx('legcast');
    }
  }
};
