import { G } from './state.js';
import {
  COURT, CX, GOAL_TOP, GOAL_BOTTOM, DISC_RADIUS, DISC_BIG_RADIUS, DASH_CATCH_MULT,
  FEINT_TIME, FEINT_FREE, FEINT_CD, FEINT_REACH, METER_GAIN, CATCH_RADIUS
} from '../core/constants.js';
import { norm, gauss, clamp, rand } from '../core/utils.js';
import { gaussJeu } from '../core/alea.js';
import { sfx } from '../audio/audio.js';
import { sonMatch, forceDeVitesse } from './sons.js';
import { disqueImmobile, testerPanier } from './zones.js';
import { burst, dust, addPopup } from './fx.js';
import { onCatch, scoreGoal, setupServe } from './actions.js';
import { rayonTriade } from './triade.js';
import { disqueVuPar, skinDuDisque } from '../reseau/partie.js';
import { RASENGAN } from '../data/specials.js';
import { couleurTrainee, semerEnVol, eclatDeRebond } from '../data/disc-fx.js';
import { teinteDeCharge, chaufferCouleur } from '../data/skins.js';

export const DISC_R = () => G.disc.big ? DISC_BIG_RADIUS : DISC_RADIUS;

export function updateDisc(dt) {
  const d = G.disc;
  if (d.heldBy) {
    const h = d.heldBy;
    d.x = h.x + h.face * 20; d.y = h.y + Math.sin(G.now * 6) * 2; d.spin += dt * 4;
    // Feinte : le disque s'élance puis claque dans la main. La sortie est rapide
    // et le retour encore plus, pour tromper le réflexe de l'adversaire.
    if (h.feintT > 0) {
      const k = h.feintT / FEINT_TIME;             // 1 au départ -> 0 à la fin
      const out = Math.sin(k * Math.PI) * FEINT_REACH;
      d.x += h.feintDir.x * out; d.y += h.feintDir.y * out;
      d.spin += dt * 26;
      // Pendant FEINT_FREE le disque est réellement interceptable : un adversaire
      // collé au bon moment peut le voler. C'est le risque de la feinte.
      if (h.feintT > FEINT_TIME - FEINT_FREE) {
        const foe = h.foe;
        if (foe && !foe.holding && foe.throwCd <= 0 && foe.stun <= 0
          && foe.diveT <= 0 && foe.diveDown <= 0
          && Math.hypot(d.x - foe.x, d.y - foe.y) < foe.char.catchR * CATCH_RADIUS * .8) {
          h.holding = false; h.feintT = 0; h.charging = false; h.charge = 0;
          d.heldBy = null; d.free = true; d.thrower = h; d.thrownAt = G.now - 1;
          addPopup('INTERCEPTION !', '#ff5340', 15, .9, foe.y - 56);
          onCatch(foe, 0, 0, 0);
        }
      }
    } else if (h.feintCd > 0 && h.feintCd < FEINT_CD + .02 && !h.feintSwish) {
      // Le disque vient de revenir en main : petit claquement sec.
      h.feintSwish = true; sfx('swish');
    }
    if (h.feintT <= 0 && h.feintCd <= 0) h.feintSwish = false;
    return;
  }
  if (!d.free) return;
  d.age += dt;
  d.spin += Math.hypot(d.vx, d.vy) * dt * .06;
  if (d.kind === 'kurama') {
    const s = Math.hypot(d.vx, d.vy) || 1;
    d.vx *= d.kSpeed / s; d.vy *= d.kSpeed / s;
    // Étincelles semées par le tir en vol : bleu Rasengan, comme le disque.
    if (Math.random() < .7) G.particles.push({ x: d.x, y: d.y, vx: gauss() * 70, vy: gauss() * 70, life: .35, c: Math.random() < .5 ? RASENGAN : '#c8f0ff', s: 3, g: 0 });
  } else { d.vx *= Math.exp(-.08 * dt); d.vy *= Math.exp(-.08 * dt); }
  // Étincelles du tir chargé, dans la couleur du disque : le rouge unique
  // effaçait son identité autant que le rond rouge le faisait. Et deux fois
  // moins nombreuses qu'avant (.35 au lieu de .6) — à ce rythme-là, ce seul
  // état remplissait le plafond de particules à lui tout seul.
  if (d.super && Math.random() < .35) {
    G.particles.push({
      x: d.x + gauss() * 8, y: d.y + gauss() * 8,
      vx: gauss() * 28, vy: gauss() * 28, life: .35,
      c: chaufferCouleur(teinteDeCharge(skinDuDisque()), .5), s: 2, g: 0
    });
  }
  if (d.gale && Math.random() < .5) G.particles.push({ x: d.x + gauss() * 6, y: d.y + gauss() * 6, vx: gauss() * 30, vy: rand(-20, 40), life: .5, c: Math.random() < .5 ? '#7bff4a' : '#c8ff9a', s: 2, g: 60 });
  if (d.thrower && d.thrower.ck === 'isaac' && Math.random() < .35) G.particles.push({ x: d.x, y: d.y, vx: gauss() * 30, vy: rand(20, 90), life: .5, c: '#7fd8ff', s: 2, g: 400 });
  d.x += d.vx * dt; d.y += d.vy * dt;
  // Hors coups spéciaux, la traînée et ce que le disque sème appartiennent au
  // disque lui-même : chacun a les siens, décrits en un seul endroit.
  const ordinaire = d.kind !== 'kurama' && d.kind !== 'matilda' && !d.super;
  G.trail.push({
    x: d.x, y: d.y,
    c: d.kind === 'kurama' ? RASENGAN
      : d.gale ? (Math.random() < .5 ? '#7bff4a' : '#3ad01a')   // la gale d'Édouard (LA TRIADE)
      : (d.super ? chaufferCouleur(teinteDeCharge(skinDuDisque()), .35)
        : (d.kind === 'matilda' ? '#8dff6a' : couleurTrainee(skinDuDisque(), d.spin)))
  });
  if (ordinaire) semerEnVol(skinDuDisque(), d, G.particles);
  // Tremblement laissé par un rebond de Gélatine : il s'amortit vite, sinon le
  // disque a l'air cassé plutôt qu'élastique.
  if (d.wobble > 0) d.wobble = Math.max(0, d.wobble - dt * 2.6);
  if (G.trail.length > 26) G.trail.shift();
  const sp = Math.hypot(d.vx, d.vy);
  const rest = d.kind === 'kurama' ? 1 : .99;
  const dirB = norm(d.vx, d.vy);
  const r = DISC_R();
  if (d.y < COURT.top + r) { d.y = COURT.top + r; d.vy = Math.abs(d.vy) * rest; onBounce(d); }
  if (d.y > COURT.bottom - r) { d.y = COURT.bottom - r; d.vy = -Math.abs(d.vy) * rest; onBounce(d); }
  const inGoalY = d.y > GOAL_TOP && d.y < GOAL_BOTTOM;
  // Un disque qui revient de ricochet peut parfaitement finir dans sa propre
  // cage, même si c'est soi qui l'a lancé : c'est le risque des tirs par la
  // bande. Ce qui est interdit, c'est de VISER en arrière — voir viseVersAvant().
  if (d.x < COURT.left + r) {
    if (inGoalY && clocheBloque(1)) { repousseParLaCloche(d, 1); return; }
    if (inGoalY) { if (d.x < COURT.left - r) { scoreGoal(G.p2, d.y); return; } }
    // Rebondir fort sur son propre mur payait une faute (−1 point) : puni
    // deux fois pour le même geste, une fois ici et une fois par la jauge
    // qui ne monte plus au rattrapage (voir onCatch, onBounce). La faute
    // coupait le rythme sur des tirs par la bande tout à fait normaux, sans
    // rien retirer de plus à l'exploit que la jauge ne retirait déjà.
    else { d.x = COURT.left + r; d.vx = Math.abs(d.vx) * rest; onBounce(d); }
  }
  if (d.x > COURT.right + r) {
    if (inGoalY && clocheBloque(2)) { repousseParLaCloche(d, -1); return; }
    if (inGoalY) { if (d.x > COURT.right + r) { scoreGoal(G.p1, d.y); return; } }
    else { d.x = COURT.right + r; d.vx = -Math.abs(d.vx) * rest; onBounce(d); }
  }
  testerPanier(d);
  if (sp < 70 && !d.big) {
    d.stall += dt;
    if (d.stall > 1.6) {
      // Au Stadium, un disque qui s'arrête dans un cercle ou dans la zone de
      // dunk rapporte des points au lieu d'être perdu : c'est tout l'intérêt
      // d'y placer son tir plutôt que de viser la cage à tout prix.
      const recompense = disqueImmobile(d);
      if (!recompense) addPopup('DISQUE MORT', '#9fb4dd', 13, 1);
      setupServe(d.thrower === G.p1 ? 2 : 1);
    }
  } else d.stall = 0;
  for (const p of [G.p1, G.p2]) {
    if (p.holding || p.throwCd > 0 || p.stun > 0) continue;
    // Le plongeon ne rattrape jamais : il ne fait que repousser (voir doDive).
    if (p.diveT > 0 || p.diveDown > 0) continue;
    if (G.now - d.thrownAt < .24 && d.thrower === p && !d.bounced) continue;
    // Dasher vers le disque élargit nettement la fenêtre d'attrapé : c'est la
    // récompense du joueur qui va le chercher.
    // La hitbox élargie vaut pendant le dash et survit brièvement à un Cancel Dash.
    const dashBonus = (p.dashT > 0 || p.cancelCatchT > 0) ? DASH_CATCH_MULT : 1;
    // rayonTriade : le lasso d'Alberto (LA TRIADE) élargit ses mains un moment.
    const r2 = p.char.catchR * CATCH_RADIUS * (d.kind === 'kurama' ? .5 : 1) * (p.lunge > 0 ? 1.45 : 1) * dashBonus * rayonTriade(p) + (d.big ? 8 : 0);
    // On juge la réception d'un joueur distant sur le disque qu'IL a vu, pas
    // sur celui d'ici : son personnage, chez l'hôte, avance avec des intentions
    // vieilles d'un aller simple, et le comparer au disque de maintenant lui
    // refusait des réceptions qu'il avait vues réussir. Rien ne change pour le
    // joueur local ni hors ligne — disqueVuPar renvoie null et on compare le
    // disque réel, comme depuis toujours.
    const vu = disqueVuPar(p) || d;
    if (Math.hypot(vu.x - p.x, vu.y - p.y) < r2) { onCatch(p, sp, dirB.x, dirB.y); break; }
  }
}

// ---------------------------------------------------------------------------
// Cloche de Minuit : tant qu'elle sonne, plus aucun but n'est possible côté
// protégé — au-dessus comme en dessous. Testé ici, au même point exact que
// la décision de marquer, avec le même GOAL_TOP/GOAL_BOTTOM : c'est ce qui
// garantit qu'aucune hauteur ne peut filer entre les deux tests. Un cercle
// séparé, plus petit, avait laissé passer des tirs visant les extrémités du
// but pendant que la tête dessinée, elle, semblait déjà tout couvrir.
// ---------------------------------------------------------------------------
function clocheBloque(side) {
  const b = G.bell;
  return !!b && b.side === side;
}

function repousseParLaCloche(d, versLeCentre) {
  d.x = versLeCentre > 0 ? COURT.left + DISC_R() : COURT.right - DISC_R();
  d.vx = Math.abs(d.vx || 500) * versLeCentre * 1.1;
  d.vy += gaussJeu() * 160;                 // semé : trajectoire du disque
  d.bounced = true;
  G.shake = Math.max(G.shake, 9);
  sfx('bigbounce');
  burst(d.x, d.y, '#f5c542', 14);
  addPopup('REPOUSSÉ !', '#f5c542', 14, .7, d.y - 40);
}

export function onBounce(d) {
  d.bounced = true;
  if (d.kind === 'kurama') { sfx('bigbounce'); G.shake = Math.max(G.shake, 8); burst(d.x, d.y, RASENGAN, 16); }
  else {
    sonMatch('bounce', forceDeVitesse(Math.hypot(d.vx, d.vy)), d.thrower); dust(d.x, d.y, 6); G.shake = Math.max(G.shake, 3);
    // Chaque disque a son éclat de rebond : la rosace, la pyramide, l'éruption.
    eclatDeRebond(skinDuDisque(), d, G.particles);
  }
  if (d.thrower) {
    // Une seule règle pour « ce rebond a atterri dans le camp du lanceur » :
    // toute sa moitié de terrain, comparée à CX comme le reste du jeu. Il y en
    // avait deux avant, mesurées différemment — celle-ci et une version
    // resserrée aux 14 px autour du mur exact, gardée pour les cinq points de
    // jauge du rebond mais oubliée pour la marque du disque. Un tir presque
    // vertical tapait le plafond au milieu du camp, hors de cette bande
    // étroite, et rapportait donc les cinq points À CHAQUE rebond : coincé à
    // ricocher plafond-sol dans son coin, il payait sept fois en moins de
    // trois secondes sans même être rattrapé. La même mesure sert maintenant
    // aux deux : ni le rebond, ni le rattrapage qui suit (voir onCatch) ne
    // rapportent quoi que ce soit tant que le disque reste chez son lanceur.
    const proprCote = d.thrower.side === 1 ? d.x < CX : d.x > CX;
    if (!proprCote) { d.thrower.meter = clamp(d.thrower.meter + 5 * METER_GAIN, 0, 100); }
    else d.rebondPropreCamp = true;
  }
}

export function updateDecoys(dt) {
  for (let i = G.decoys.length - 1; i >= 0; i--) {
    const o = G.decoys[i];
    o.x += o.vx * dt; o.y += o.vy * dt; o.life -= dt;
    if (o.y < COURT.top + 9 || o.y > COURT.bottom - 9) o.vy *= -1;
    const inGoalY = o.y > GOAL_TOP && o.y < GOAL_BOTTOM;
    // Même garde que le disque réel : un leurre qui filerait au but pendant
    // que la Cloche sonne serait un but que personne n'a vu venir passer.
    if (o.x < COURT.left - DISC_R() && inGoalY) {
      if (!clocheBloque(1)) { scoreGoal(G.p2, o.y); G.decoys.splice(i, 1); continue; }
    } else if (o.x > COURT.right + DISC_R() && inGoalY) {
      if (!clocheBloque(2)) { scoreGoal(G.p1, o.y); G.decoys.splice(i, 1); continue; }
    }
    const foe = o.thrower.foe;
    if (foe && !foe.holding && Math.hypot(o.x - foe.x, o.y - foe.y) < foe.char.catchR * CATCH_RADIUS) {
      sfx('catch');
      addPopup('DÉCOY DÉTRUIT !', '#9fe8ff', 12, .6, foe.y - 40);
      G.decoys.splice(i, 1); continue;
    }
    if (o.life <= 0 || o.x < COURT.left - 30 || o.x > COURT.right + 30) G.decoys.splice(i, 1);
  }
}
