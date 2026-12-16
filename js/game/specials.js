import { G, comment, Mouse } from './state.js';
import { SPECIALS, RUEE_DISQUE, RUEE_POUSSEE, RUEE_CTRL, RUEE_LARGEUR,
         WT_CHANT, WT_VITESSE, WT_RAYON, WT_BANDE, WT_STUN, WT_ATTIRE, WT_SORTIE,
         PS_CHANT, PS_CHUTE, PS_IMPACT, PS_DUREE, PS_SLOW, PS_DRAIN,
         LAME_REPOUSSE, LAME_ETOURDI, LAME_RECHARGE, LAME_PAR_GARDIEN }
  from '../data/specials.js';
import { COURT, CY, GOAL_TOP, GOAL_BOTTOM, TIR_ANGLE_MIN, DISC_RADIUS, throwSpeed } from '../core/constants.js';
import { COUP_ARME, COUP_COUPE, LAME_DEBUT, LAME_FIN, LAME_DEMI, epauleLame, angleCoupe, segmentLame, distanceSegment } from './lame-geo.js';
import { sfx } from '../audio/audio.js';
import { addPopup, burst, dust } from './fx.js';
import { dropDisc, onCatch, throwDisc, viseVersAvant } from './actions.js';
import { gauss, rand, pick, norm } from '../core/utils.js';
import { gaussJeu, randJeu, pickJeu, aleaJeu } from '../core/alea.js';
import { jeSimule, Partie, etiquetteJoueur } from '../reseau/partie.js';

export function trySpecial(p) {
  if (!p || G.demo || p.stun > 0 || G.cine) return;
  if (G.state !== 'play' && G.state !== 'serve') return;
  if (p.meter < 100) { addPopup('JAUGE SPÉCIAL VIDE', '#9fb4dd', 11, .7, p.y - 60); sfx('deny'); return; }
  const u = SPECIALS[p.char.ult];
  if (!u) return;
  if (u.needsDisc && !p.holding) { addPopup('IL FAUT LE DISQUE !', '#9fb4dd', 11, .7, p.y - 60); sfx('deny'); return; }
  u.cast(p);
}

export function launchCine(cine) {
  const u = SPECIALS[cine.ult];
  if (u && u.launch) u.launch(cine.p);
}

// La cloche se balance et sonne. À chaque coup, elle secoue l'écran et
// perturbe l'adversaire : sa visée part de travers un court instant. On agit
// sur son contrôle plutôt que sur le cadrage de sa moitié de terrain, qui
// aurait laissé apparaître des bords noirs en décalant l'image.
// Vitesse du balancement. La cloche sonne à chaque extrême de sa course, donc
// un coup tous les π/OSC ≈ 0,92 s — le rythme est porté par l'animation
// elle-même plutôt que par un minuteur qui vivrait à côté.
const OSC = 3.4;

export function updateBell(dt) {
  const b = G.bell;
  if (!b) return;
  b.t += dt;
  if (b.t >= b.dur) {
    G.bell = null;
    addPopup('LA CLOCHE SE TAIT', '#f5c542', 13, .9);
    return;
  }
  // L'angle est calculé ici et lu par le rendu : les deux ne peuvent donc pas
  // se désynchroniser, et le son tombe pile sur le changement de côté.
  b.bal = Math.sin(b.t * OSC);
  const sens = Math.cos(b.t * OSC) >= 0 ? 1 : -1;
  if (b.sens === undefined) b.sens = sens;
  if (sens !== b.sens) {               // elle vient de basculer : elle sonne
    b.sens = sens;
    b.ring = 1;
    G.shake = Math.max(G.shake, 7);
    sfx('bell');
    // L'étourdissement, lui, s'arbitre : il arrive à l'invité par l'état.
    const foe = jeSimule() ? b.owner.foe : null;
    if (foe) {
      foe.dizzy = .55;                 // sa course dérive pendant ce temps
      if (foe.ai) foe.ai.hesT = .4;    // et l'IA hésite tout autant
    }
  }
  b.ring = Math.max(0, b.ring - dt * 2.2);
  // Le blocage lui-même — aucun tir ne doit passer, quelle que soit sa
  // hauteur — vit dans disc.js, au point exact où un but se déciderait
  // sinon (voir clocheBloque()). Un cercle de 62 px centré ici ne couvrait
  // qu'environ 60 % de la hauteur du but : on pouvait viser au-dessus ou en
  // dessous et marquer quand même, alors que la tête dessinée fait déjà
  // presque toute la hauteur de la cage. Le blocage suit maintenant ce que
  // le joueur voit à l'écran, au lieu d'un cercle invisible plus petit.
}

// Rafale de Mamie Trayette. Deux règles portent tout l'ultime :
//
// 1. Chaque balle fige sa direction à l'instant du tir. Bouger la visée
//    ensuite réoriente le canon et les balles suivantes, jamais celles déjà
//    parties — sinon on téléguiderait la rafale après coup, et une balle
//    tirée à l'opposé reviendrait sur l'adversaire.
// 2. Mamie ne subit aucun recul : c'est l'adversaire qui recule, par à-coups,
//    une poussée par balle qui touche.
const CADENCE = .085;
const BALLE_V = 780;
const BALLE_R = 26;
// Poussée par balle. Volontairement forte : à 190 l'adversaire dérivait à
// peine plus qu'en marchant et la rafale se lisait comme un feu d'artifice
// sans effet. À cette valeur, une rafale complète le repousse d'un bon tiers
// de terrain — c'est le sens de l'ultime.
const POUSSEE = 420;

// ---------------------------------------------------------------------------
// Crochet de Chopper. Les cinq phases sont calquées sur le Chain Hook
// d'Overwatch, dont les proportions ont servi de repère de rythme :
// incantation 0,1 + 0,2 s, projectile à 62 m/s, latence de 0,3 s à l'accroche,
// puis la cible ramenée à 3 m devant — pas dans les mains, ce qui laisse la
// place au geste qui suit. Les durées ici sont un peu étirées : un terrain de
// disque n'a pas l'échelle d'un couloir d'Overwatch.
const GR_ARME = .3;        // armement, le bras part en arrière
const GR_ACCROCHE = .3;    // le temps d'arrêt qui donne son poids à la prise
const GR_FENETRE = .8;     // fenêtre de contrôle : le disque attend en main
const GR_V = 1150;         // vitesse du crochet, aller
const GR_RETOUR_V = 900;   // vitesse de la traction, retour
const GR_PORTEE = 900;     // portée : tout le terrain (court left 70 → right 890)
const GR_R = 30;           // rayon d'accroche sur le disque

export function updateGrappin(dt) {
  const g = G.grappin;
  if (!g) return;
  const p = g.owner;
  g.t += dt;

  // Il est planté pendant tout l'ultime, comme le Chain Hook qui est canalisé.
  // Sans ça il continuait de glisser sur le terrain, le crochet accroché au
  // disque, ce qui rendait la chaîne incompréhensible.
  p.vx = 0; p.vy = 0;

  const mainX = p.x + p.face * 14, mainY = p.y - 18;

  // Le disque reste figé pendant l'armement et le vol du crochet. C'est la
  // condition pour que l'ultime serve à quelque chose : sans ça le disque
  // franchissait la ligne avant que le crochet l'atteigne, et un ultime censé
  // annuler un but arrivait toujours trop tard.
  if (g.phase === 'arme' || g.phase === 'vol') {
    const d = G.disc;
    if (d && !d.heldBy) { d.vx = 0; d.vy = 0; }
  }

  if (g.phase === 'arme') {
    if (g.t >= GR_ARME) { g.phase = 'vol'; g.t = 0; g.hx = mainX; g.hy = mainY; sfx('dash'); }
    return;
  }

  if (g.phase === 'vol') {
    // Le crochet se guide sur le disque tant qu'il est libre : c'est un
    // ultime de sauvetage, il doit rattraper un disque qui bouge encore.
    const d = G.disc;
    if (g.verrou && d && !d.heldBy) {
      const dx = d.x - g.hx, dy = d.y - g.hy, n = Math.hypot(dx, dy) || 1;
      g.ax = dx / n; g.ay = dy / n;
    }
    g.hx += g.ax * GR_V * dt; g.hy += g.ay * GR_V * dt;
    const parcouru = Math.hypot(g.hx - mainX, g.hy - mainY);
    // L'accroche est de l'arbitrage : l'invité voit le crochet voler, mais
    // c'est l'hôte qui décide s'il mord et le lui envoie par l'état.
    if (jeSimule() && d && !d.heldBy && Math.hypot(d.x - g.hx, d.y - g.hy) < GR_R) {
      g.phase = 'accroche'; g.t = 0; g.prise = true;
      g.hx = d.x; g.hy = d.y;
      d.vx = 0; d.vy = 0; d.free = false;
      G.shake = Math.max(G.shake, 9);
      burst(d.x, d.y, '#e8c23a', 8); sfx('bigbounce');
      addPopup('HARPONNÉ !', '#e8c23a', 15, .9, d.y - 50);
    } else if (parcouru > GR_PORTEE) {
      // Rentré bredouille : la chaîne se ravale et l'ultime est perdu. Le
      // disque récupère la vitesse qu'il avait à l'activation — le laisser
      // figé aurait bloqué le point pour de bon.
      g.phase = 'vide'; g.t = 0; sfx('deny');
      if (d && !d.heldBy && g.vitesse) { d.vx = g.vitesse.x; d.vy = g.vitesse.y; }
      addPopup('DANS LE VIDE...', '#9fb4dd', 12, .8, p.y - 56);
    }
    return;
  }

  if (g.phase === 'accroche') {
    // Le disque reste collé au crochet pendant le temps d'arrêt.
    const d = G.disc;
    if (d && !d.heldBy) { d.x = g.hx; d.y = g.hy; d.vx = 0; d.vy = 0; }
    if (g.t >= GR_ACCROCHE) { g.phase = 'retour'; g.t = 0; }
    return;
  }

  if (g.phase === 'retour' || g.phase === 'vide') {
    // La chaîne se ravale vers la main. Dans les deux cas le crochet revient :
    // seule la présence du disque au bout change.
    const dx = mainX - g.hx, dy = mainY - g.hy, n = Math.hypot(dx, dy);
    const pas = GR_RETOUR_V * dt;
    if (n <= pas) {
      g.hx = mainX; g.hy = mainY;
      if (g.phase === 'vide') { G.grappin = null; return; }
      // Il récupère le disque. On passe par onCatch pour hériter de tout ce
      // qu'une réception normale déclenche (jauge, compteurs, replay), donc
      // uniquement chez celui qui simule — sans quoi l'invité jouerait une
      // prise que l'hôte n'a pas décidée.
      if (jeSimule()) {
        const d = G.disc;
        if (d && !d.heldBy) onCatch(p, 0, 0, 0);
      }
      g.phase = 'fenetre'; g.t = 0;
      G.shake = Math.max(G.shake, 6);
      return;
    }
    g.hx += dx / n * pas; g.hy += dy / n * pas;
    const d = G.disc;
    if (g.phase === 'retour' && d && !d.heldBy) { d.x = g.hx; d.y = g.hy; d.vx = 0; d.vy = 0; }
    return;
  }

  if (g.phase === 'fenetre') {
    // Fenêtre de contrôle : il garde le disque en main un instant, le temps
    // de viser sa relance. C'est l'équivalent du combo « crochet → tir » du
    // personnage d'origine, mais c'est le joueur qui choisit la direction.
    if (g.t >= GR_FENETRE || !p.holding) { G.grappin = null; }
    return;
  }
}

// ---------------------------------------------------------------------------
// La ruée des Yoshi. Un front vertical traverse le terrain d'un bord à l'autre.
// Tout ce qui se trouve dans son épaisseur est emporté : le disque prend au
// moins la vitesse de la horde, l'adversaire est bousculé et perd la main.
//
// La horde elle-même n'est que du décor — c'est le rendu qui dessine les seize
// Yoshi. Ici il n'y a qu'une position de front et ce qu'elle pousse, ce qui
// garde la logique arbitrable par l'hôte et légère à transmettre.
export function updateRuee(dt) {
  const r = G.ruee;
  if (!r) return;
  r.t += dt;
  // La traversée couvre toute la largeur plus les deux débordements.
  const course = (COURT.right - COURT.left) + 140;
  r.x += r.dir * course / r.dur * dt;
  if (r.t >= r.dur) {
    G.ruee = null;
    addPopup('LA HORDE S\'ÉLOIGNE', '#63c23c', 13, .9);
    return;
  }

  // Ce que la horde pousse est de l'arbitrage : l'invité la voit passer, mais
  // c'est l'hôte qui décide de ce qu'elle emporte et le lui envoie par l'état.
  if (!jeSimule()) return;

  const d = G.disc;
  // Le disque n'est poussé que s'il est libre : un disque tenu en main suit
  // son porteur, l'emporter reviendrait à le lui arracher — ce qui est
  // l'ultime de Chopper, pas celui-ci.
  if (d && !d.heldBy && Math.abs(d.x - r.x) < RUEE_LARGEUR) {
    d.vx = r.dir * Math.max(Math.abs(d.vx), RUEE_DISQUE);
    G.shake = Math.max(G.shake, 6);
  }

  const foe = r.owner.foe;
  if (foe && Math.abs(foe.x - r.x) < RUEE_LARGEUR) {
    foe.vx += r.dir * RUEE_POUSSEE * dt * 4;
    // L'IA n'a pas d'écran : sans ce handicap, se faire traverser par la horde
    // ne lui ferait rien du tout et l'ultime n'aurait aucun effet en solo.
    if (foe.ai) foe.ai.hesT = Math.max(foe.ai.hesT || 0, RUEE_CTRL);
    G.shake = Math.max(G.shake, 8);
  }
}

// ---------------------------------------------------------------------------
// WHITE TIGER. Trois temps qui se suivent sans jamais se chevaucher :
//   le CHANT, ou le tigre n'est pas encore la et 2hollis s'annonce ;
//   la COURSE, en ligne droite jusqu'au bord ou jusqu'a la cible ;
//   la PRISE, ou l'adversaire est cloue et traine vers le lanceur.
//
// Le tigre DISPARAIT au contact au lieu de traverser : il frappe, il n'est
// plus la. C'est aussi ce que fait l'onde de Seraphine — elle ne se promene
// pas derriere la cible une fois qu'elle l'a touchee.
export function updateTigre(dt) {
  const w = G.tigre;
  if (!w) return;
  w.t += dt;

  // 1. LE CHANT. Le tigre reste colle a son lanceur, qui peut encore bouger :
  // on recalcule donc sa position au lieu de la figer au cast.
  if (w.t < WT_CHANT) { w.x = w.owner.x + w.dir * 30; w.y = w.owner.y; return; }

  // 3. LA PRISE. Elle se joue apres le contact, et c'est elle qui tire.
  if (w.touche) {
    w.prise += dt;
    if (w.prise >= WT_STUN) { G.tigre = null; return; }
    if (!jeSimule()) return;
    const foe = w.owner.foe;
    if (!foe) return;
    // On deplace la POSITION et non la vitesse : un joueur etourdi voit sa
    // vitesse ramenee a zero par sa propre mise a jour, l'attraction aurait
    // ete effacee une image sur deux.
    const dx = w.owner.x - foe.x, dy = w.owner.y - foe.y;
    const d = Math.hypot(dx, dy) || 1;
    // On s'arrete a soixante pixels : traine jusqu'a se superposer au lanceur,
    // il se retrouverait dans son dos, du mauvais cote du terrain.
    if (d > 60) {
      foe.x += dx / d * WT_ATTIRE * dt;
      foe.y += dy / d * WT_ATTIRE * dt;
      if (Math.random() < .35) dust(foe.x, foe.y + 18, 1);
    }
    return;
  }

  // 2. LA COURSE.
  w.x += w.dir * WT_VITESSE * dt;
  w.y = w.owner.y;
  const bout = w.dir > 0 ? COURT.right + 90 : COURT.left - 90;
  if ((w.dir > 0 && w.x > bout) || (w.dir < 0 && w.x < bout)) {
    G.tigre = null;
    addPopup('LE TIGRE S\'EFFACE', '#35e0ff', 13, .9);
    return;
  }

  // Ce que le tigre cloue est de l'arbitrage : l'invite le voit courir, mais
  // c'est l'hote qui decide de ce qu'il touche et le lui envoie par l'etat.
  if (!jeSimule()) return;
  const foe = w.owner.foe;
  if (foe && Math.abs(foe.x - w.x) < WT_RAYON && Math.abs(foe.y - w.y) < WT_BANDE) {
    w.touche = 1; w.prise = 0;
    foe.stun = Math.max(foe.stun, WT_STUN);
    foe.charging = false; foe.wasCharging = false; foe.charge = 0;
    // L'IA n'a pas d'ecran : sans ce handicap l'envoutement ne lui ferait
    // rien du tout et l'ultime n'aurait aucun effet en solo.
    if (foe.ai) foe.ai.hesT = Math.max(foe.ai.hesT || 0, WT_STUN + .3);
    // La secousse tombe ICI et nulle part ailleurs : c'est le seul instant de
    // l'ultime ou quelque chose frappe.
    G.shake = Math.max(G.shake, 11);
    burst(w.x, w.y, '#ffffff', 20);
    burst(w.x, w.y, '#35e0ff', 14);
    addPopup('ENVOUTE !', '#35e0ff', 16, 1.1);
    sfx('stun'); comment('LE TIGRE LE CLOUE !', undefined, 'ultimate');
  }
}

// ---------------------------------------------------------------------------
// PSYCHO-SHELL. Quatre temps : l'incantation ou le cercle s'ecrit, la chute ou
// la carapace se recompose, l'impact, puis LA ZONE — qui est le vrai ultime,
// les trois premiers temps n'etant que la mise en scene.
//
// Ce qui la separe de tout le reste du roster : elle DURE. La Jambe de Maman
// tombe elle aussi du ciel, mais elle ecrase et disparait en une seconde. Ici
// la carapace tombe et RESTE sept secondes, et c'est ce que l'adversaire doit
// contourner pendant tout ce temps.
export function updatePsycho(dt) {
  const z = G.psycho;
  if (!z) return;
  z.t += dt;
  const b = [PS_CHANT, PS_CHANT + PS_CHUTE, PS_CHANT + PS_CHUTE + PS_IMPACT];
  z.phase = z.t < b[0] ? 0 : z.t < b[1] ? 1 : z.t < b[2] ? 2 : 3;
  if (z.t >= b[2] + PS_DUREE) {
    G.psycho = null;
    const foe = z.owner.foe;
    if (foe) foe.ralenti = 0;
    addPopup('LA ZONE SE REFERME', '#8b4fd6', 13, .9);
    return;
  }
  if (z.phase !== 3) return;

  // Ce que la zone inflige est de l'arbitrage : l'invite la voit, mais c'est
  // l'hote qui decide de ce qu'elle ralentit et de ce qu'elle vide.
  if (!jeSimule()) return;
  const foe = z.owner.foe;
  if (!foe) return;
  // La hitbox est un CERCLE PARFAIT, et ce sont les PIEDS qui comptent : des
  // qu'ils touchent le bord lumineux, l'effet s'applique. C'est ce qui rend la
  // limite lisible — on voit exactement ou elle est.
  const dedans = Math.hypot(foe.x - z.x, foe.y - z.y) < z.r;
  foe.ralenti = dedans ? PS_SLOW : 0;
  if (dedans) {
    // Le DRAIN. Il vide sa jauge d'ultime tant qu'il reste : c'est la vraie
    // punition, le ralenti n'est que ce qui l'empeche de sortir vite.
    foe.meter = Math.max(0, foe.meter - PS_DRAIN * dt);
    if (foe.ai) foe.ai.hesT = Math.max(foe.ai.hesT || 0, .25);
    if (Math.random() < .5) dust(foe.x, foe.y + 16, 1);
  }
}

// ---------------------------------------------------------------------------
// SUSANO SSJ ROSE (Gardien Éternel de la Fricadelle). Modèle : la Lame du
// dragon de Genji — c'est le JOUEUR qui frappe, à chaque clic, là où il vise,
// et seule la lame dessinée touche. Tourne sur les deux machines pour le
// Susanoo qui suit et l'animation ; tout ce que la lame touche est de
// l'arbitrage, réservé à celui qui simule.
export function updateLame(dt) {
  for (const p of [G.p1, G.p2]) {
    if (!p || !(p.lameT > 0)) continue;
    // Comme le mode Six Paths, il ne s'écoule que balle en jeu : un but et sa
    // remise en jeu ne doivent pas dévorer l'ultime.
    if (G.state === 'play' || G.state === 'serve') p.lameT = Math.max(0, p.lameT - dt);
    // Le Susanoo le suit avec un temps de retard : il flotte derrière lui au
    // lieu d'y être vissé.
    const k = 1 - Math.exp(-7 * dt);
    p.susX = (p.susX ?? p.x) + (p.x - (p.susX ?? p.x)) * k;
    p.susY = (p.susY ?? p.y) + (p.y - (p.susY ?? p.y)) * k;
    const avant = p.lameCoupT ?? 9;
    p.lameCoupT = avant + dt;
    if (!jeSimule()) continue;
    if (p.ai) lameIA(p);
    // La coupe : on balaie la lame entre l'image précédente et celle-ci, en
    // plusieurs positions, pour qu'un disque rapide ne passe pas ENTRE deux
    // images sans être touché.
    const debut = COUP_ARME, fin = COUP_ARME + COUP_COUPE;
    if (p.lameCoupT <= debut || avant >= fin) continue;
    // Disque en main au moment du clic : il part dès que la lame s'abat, à
    // pleine puissance, comme un Dash Throw.
    if (p.holding && !p.lameFrappe) { p.lameFrappe = 1; renvoyer(p, null); }
    const k0 = Math.max(0, (avant - debut) / COUP_COUPE), k1 = Math.min(1, (p.lameCoupT - debut) / COUP_COUPE);
    for (let i = 0; i <= 5; i++) {
      const sg = segmentLame(p, angleCoupe(p, k0 + (k1 - k0) * i / 5));
      const d = G.disc;
      if (!p.lameFrappe && d.free && !d.heldBy && distanceSegment(sg, d.x, d.y) < LAME_DEMI + DISC_RADIUS + 6) {
        p.lameFrappe = 1; renvoyer(p, { x: d.x, y: d.y });
      }
      const f = p.foe;
      if (!p.lameCogne && f && Math.min(distanceSegment(sg, f.x, f.y), distanceSegment(sg, f.x, f.y - 30)) < LAME_DEMI + 20) {
        p.lameCogne = 1; cogner(p, f);
      }
    }
  }
}

// LE GEL : tant que le Susanoo est debout, la jauge du Gardien reste à zéro,
// quelle qu'en soit la source — recharge passive, attrapés, renvois, buts.
// Sans ça, dix secondes de coups d'épée la remplissaient assez pour relancer
// l'ultime aussitôt : c'était spammable. Elle repart de zéro à la fin.
// Appelé par la boucle APRÈS toute la simulation de l'image : posé au début,
// les gains arrivés ensuite restaient affichés une image dans le HUD.
export function gelerJaugeLame() {
  for (const p of [G.p1, G.p2]) if (p && p.lameT > 0) p.meter = 0;
}

// Le clic, pendant l'ultime : un coup d'épée vers la visée. Aucune recharge —
// il frappe autant qu'il clique, et un nouveau clic relance le coup.
export function coupDeLame(p, visee) {
  // La recharge. Le clic pendant ce temps ne fait rien du tout : ni son, ni
  // geste, ni refus sonore — un « deny » à chaque clic transformerait le
  // martèlement en vacarme. C'est la barre au-dessus de sa tête qui dit quand
  // la lame est prête.
  if ((p.lameCoupT ?? 9) < LAME_RECHARGE) return;
  let v = visee && (visee.x || visee.y) ? visee : { x: Mouse.x - p.x, y: Mouse.y - p.y };
  if (p.ai) v = viseeIA(p);
  p.lameVise = Math.atan2(v.y, v.x);
  p.lameCoupT = 0; p.lameFrappe = 0; p.lameCogne = 0;
  sfx('swish');
}

// Le renvoi : un tir PARFAIT — charge pleine, sans l'avoir chargé — vers la
// visée. `depuis` : le point d'impact d'un disque frappé en vol ; absent, le
// disque part de la main du Gardien.
function renvoyer(p, depuis) {
  const versAdv = p.side === 1 ? 1 : -1;
  let dir = norm(Math.cos(p.lameVise || 0), Math.sin(p.lameVise || 0));
  // Le coup est déjà parti, on ne peut pas le refuser comme un tir : une visée
  // vers l'arrière est retournée, et un tir presque vertical est redressé,
  // sinon il resterait piégé dans son propre camp (voir TIR_ANGLE_MIN).
  if (!viseVersAvant(p, dir)) dir = norm(-dir.x, dir.y);
  if (Math.abs(dir.x) < TIR_ANGLE_MIN + .05) {
    dir = norm(versAdv * (TIR_ANGLE_MIN + .05), Math.sign(dir.y || 1) * Math.sqrt(1 - (TIR_ANGLE_MIN + .05) ** 2));
  }
  p.face = dir.x >= 0 ? 1 : -1;
  p.charge = 1;
  throwDisc(p, dir, throwSpeed(1, p.char.power));
  // throwDisc pose le disque dans la main du lanceur ; frappé en vol, il
  // repart de là où la lame l'a touché.
  if (depuis) { G.disc.x = depuis.x; G.disc.y = depuis.y; }
  const d = G.disc;
  const coul = p.char.accent || '#ff7fd0';
  burst(d.x, d.y, coul, 18);
  G.shake = Math.max(G.shake, 9);
  addPopup('SUSANO !', coul, 14, .7, p.y - 60);
}

// La lame touche l'adversaire : il est repoussé loin du Gardien et étourdi un
// instant. Réglage à l'essai : l'utilisateur jugera en jouant si c'est trop fort.
function cogner(p, f) {
  const v = norm(f.x - p.x, f.y - p.y);
  const r = LAME_PAR_GARDIEN[p.ck] || { repousse: LAME_REPOUSSE, etourdi: LAME_ETOURDI };
  f.dashV.x += v.x * r.repousse; f.dashV.y += v.y * r.repousse;
  f.stun = Math.max(f.stun || 0, r.etourdi);
  burst(f.x, f.y - 20, p.char.accent || '#ff7fd0', 14);
  G.shake = Math.max(G.shake, 7);
  sfx('stun');
}

// L'IA n'a pas de souris. Elle garde le renvoi automatique à l'attrapé, et
// frappe en plus un disque adverse qui passe à portée de lame.
function viseeIA(p) {
  // Semé : ça décide de l'issue du point.
  const zy = pickJeu([GOAL_TOP + 34, GOAL_BOTTOM - 34, CY]);
  const tx = p.side === 1 ? COURT.right : COURT.left;
  return { x: tx - p.x, y: zy + gaussJeu() * 40 - p.y };
}
function lameIA(p) {
  if ((p.lameCoupT ?? 9) < COUP_ARME + COUP_COUPE + .1) return;
  if (p.stats.catches !== p.lameVu) {
    p.lameVu = p.stats.catches;
    if (p.holding) { coupDeLame(p, null); return; }
  }
  const d = G.disc;
  if (!d.free || d.heldBy || d.thrower === p) return;
  const E = epauleLame(p), dist = Math.hypot(d.x - E.x, d.y - E.y);
  if (dist < LAME_FIN && dist > LAME_DEBUT && aleaJeu() < .35) coupDeLame(p, null);
}

// ---------------------------------------------------------------------------
// Le chien de Yuki. Il ne bouge pas et n'a pas de position : il occupe tout
// l'écran de l'adversaire. Tout ce qui se passe ici, c'est le minuteur — et le
// handicap infligé à celui qui le subit.
export function updateChien(dt) {
  const c = G.chien;
  if (!c) return;
  c.t += dt;
  if (c.t >= c.dur) {
    G.chien = null;
    addPopup('LE CHIEN S\'EN VA', '#3a86d6', 13, .9);
    return;
  }
  // L'adversaire ne voit plus rien. Pour un joueur humain, l'écran suffit :
  // c'est le rendu qui l'aveugle. Pour une IA, qui n'a pas d'écran, il faut
  // traduire la cécité en comportement — sans quoi l'ultime n'aurait aucun
  // effet en solo. On réutilise l'hésitation déjà employée par la cloche.
  if (jeSimule()) {
    const foe = c.owner.foe;
    if (foe && foe.ai) foe.ai.hesT = Math.max(foe.ai.hesT || 0, .3);
  }
}

export function updateRafale(dt) {
  const r = G.rafale;
  if (r) {
    r.t += dt;
    if (r.t >= r.dur) {
      G.rafale = null;
      addPopup('PLUS DE MUNITIONS', '#c9b380', 13, .9);
    } else {
      const p = r.owner;
      // La visée vient de la fiche d'intentions, jamais de la souris : un
      // joueur distant n'a pas de curseur sur cette machine, et sa rafale
      // partirait vers le curseur de l'hôte.
      const c = p.cmd;
      const vx = (c && (c.visee.x || c.visee.y)) ? c.visee.x : (p.side === 1 ? 1 : -1);
      const vy = (c && (c.visee.x || c.visee.y)) ? c.visee.y : 0;
      const a0 = Math.atan2(vy, vx);
      p.face = vx >= 0 ? 1 : -1;
      r.prochainTir -= dt;
      if (r.prochainTir <= 0) {
        r.prochainTir = CADENCE;
        // Gerbe conique : la dispersion est tirée à la naissance de la balle,
        // elle fait donc partie de sa trajectoire figée.
        //
        // Tirage DÉCORATIF, pas semé, et c'est délibéré : les deux machines
        // font naître leurs propres balles, à des instants qui diffèrent de
        // quelques millisecondes puisque le minuteur de l'invité arrive par le
        // réseau. Puiser ici dans la suite semée aurait donc consommé un nombre
        // de tirages différent de chaque côté et décalé tout le hasard partagé
        // — trajectoires du disque et décisions d'IA comprises. Ce que la
        // dispersion décide vraiment (qui est touché) reste arbitré par l'hôte
        // plus bas, sous `jeSimule()`.
        const a = a0 + gauss() * .06;
        G.balles.push({
          x: p.x + Math.cos(a) * 22, y: p.y + Math.sin(a) * 22,
          vx: Math.cos(a) * BALLE_V, vy: Math.sin(a) * BALLE_V,
          a, vie: .9, owner: p
        });
        G.shake = Math.max(G.shake, 3);
        sfx('charge');
      }
    }
  }

  // Les balles vivent au-delà de la fin de la rafale : celles déjà en l'air
  // finissent leur course au lieu de disparaître d'un coup.
  for (let i = G.balles.length - 1; i >= 0; i--) {
    const b = G.balles[i];
    b.x += b.vx * dt; b.y += b.vy * dt; b.vie -= dt;
    let fini = b.vie <= 0;
    // Le knockback est de l'arbitrage : l'invité voit les balles voler, mais
    // c'est l'hôte qui décide qui est touché et le lui envoie par l'état.
    if (!fini && jeSimule()) {
      const foe = b.owner.foe;
      if (foe && Math.hypot(foe.x - b.x, foe.y - b.y) < BALLE_R) {
        foe.vx += Math.cos(b.a) * POUSSEE;
        foe.vy += Math.sin(b.a) * POUSSEE;
        if (foe.ai) foe.ai.hesT = Math.max(foe.ai.hesT || 0, .12);
        G.shake = Math.max(G.shake, 5);
        burst(b.x, b.y, '#ffb020', 5);
        fini = true;
      }
    }
    if (fini) G.balles.splice(i, 1);
  }
}

// Le terminal du Piratage : il défile, puis s'efface. L'inversion, elle, a déjà
// commencé au lancement — cette fonction ne fait que la mise en scène, et la
// fin de l'animation ne doit surtout pas y toucher.
export function updateHack(dt) {
  const h = G.hack;
  if (!h) return;
  h.t += dt;
  if (h.t >= h.dur) {
    G.hack = null;
    addPopup('COMMANDES INVERSÉES !', '#4fe8ff', 15, 1.2, (h.cible ? h.cible.y : 0) - 60);
    sfx('inverse');
  }
}

export function updateLeg(dt) {
  const L = G.leg;
  if (!L) return;
  L.t += dt;
  if (L.phase === 'shadow' && L.t > .55) { L.phase = 'fall'; L.t = 0; sfx('dash'); }
  else if (L.phase === 'fall' && L.t > .16) { L.phase = 'impact'; L.t = 0; legImpact(L); }
  else if (L.phase === 'impact' && L.t > .4) { G.leg = null; }
}

function legImpact(L) {
  G.shake = 18; sfx('splat');
  dust(L.x, L.yTarget, 22);
  burst(L.x, L.yTarget, '#c98686', 24);
  burst(L.x, L.yTarget, '#ff6a7a', 14);
  addPopup('SPLAT !', '#ff6a7a', 22, 1);
  // Ce qui suit est de l'arbitrage : étourdir quelqu'un, lui faire lâcher le
  // disque, envoyer celui-ci ailleurs. L'invité joue la scène — l'ombre, la
  // chute, l'impact, la poussière — mais ses conséquences lui arrivent par
  // l'état, comme les réceptions et les buts. Sans cette garde, il les
  // appliquerait une seconde fois, avec ses propres tirages au sort.
  if (!jeSimule()) return;
  const foe = L.caster.foe;
  if (Math.hypot(foe.x - L.x, foe.y - L.yTarget) < 88) {
    foe.stun = 2.0;
    if (foe.holding) dropDisc(foe);
    foe.charging = false; foe.wasCharging = false; foe.charge = 0;
    addPopup('ÉTOURDI !', '#ffd23e', 15, 1.1);
    sfx('stun');
    {
      const nom = Partie.active ? etiquetteJoueur(L.caster) : null;
      comment(nom
        ? pick([`${nom} L'ÉCRASE !`, `${nom} FAIT TREMBLER LE SOL !`, `LA JAMBE DE ${nom} S'ABAT !`])
        : pick(['ÉCRASÉ !', 'ÇA TREMBLE !', 'LA JAMBE S\'ABAT !']), undefined, 'ultimate');
    }
  }
  if (G.disc.free && Math.hypot(G.disc.x - L.x, G.disc.y - L.yTarget) < 95) {
    G.disc.vx = gaussJeu() * 380;           // semé : trajectoire du disque
    G.disc.vy = -randJeu(220, 400);
  }
}
