import { G } from './state.js';
import { CX, COURT } from '../core/constants.js';
import { CHARS } from '../data/characters.js';
import { skinActif } from '../data/skins-perso.js';
import { sfx } from '../audio/audio.js';
import { addPopup, burst } from './fx.js';
import { norm, gauss, rand } from '../core/utils.js';
import { jeSimule } from '../reseau/partie.js';

// ---------------------------------------------------------------------------
// LA TRIADE — Marco, Alberto et Édouard dans une seule case du roster, façon
// Dresseur Pokémon. On joue l'un après l'autre ; l'ultime (RELAIS) fait entrer
// le suivant : Marco → Alberto → Édouard → Marco. Le relais change le perso
// POUR DE BON : ck, fiche (vitesse, bras, mains, charge), dessin HD, timbre,
// style de l'IA. Tout ce qui lit `p.char` ou `p.ck` suit sans rien savoir.
// `p.slot` garde la case (« triade ») pour ce qui la crédite.
//
// Chacun a son truc, qui part à son entrée :
//   MARCO   — BALLES DE 9 MM : son tir suivant part en double, plus vite.
//   ALBERTO — YIHAAAH : quelques secondes de lasso (grosse zone d'attrapé, et
//             le disque libre dans son camp est ramené à lui une fois) ;
//             Bulldozer rote une onde rose qui repousse l'adversaire.
//   ÉDOUARD — LA GALE DE BOBIGNY : l'adversaire se gratte (lent, il tremble) ;
//             tant qu'Édouard joue, ses tirs laissent une traînée verte, et
//             qui les attrape se gratte un instant.
// Hors ligne seulement (fiches `histoire`) : rien à arbitrer pour un invité,
// mais les effets restent derrière jeSimule() comme les autres ultimes.
// ---------------------------------------------------------------------------
export const TR = {
  // Marco
  neufVitesse: 1.25,     // le tir de 9 mm part 25 % plus vite
  neufEcart: .13,        // écart (radians) du second disque
  // Alberto
  lassoDuree: 4,         // secondes de lasso
  lassoRayon: 1.8,       // zone d'attrapé multipliée pendant ce temps
  lassoTraction: 820,    // px/s du disque ramené
  lassoGuidage: .7,      // le disque ramené se recale sur lui ce temps-là
  rotVitesse: 900,       // px/s du front de l'onde de Bulldozer
  rotPoussee: 720,       // élan donné à l'adversaire touché
  rotPortee: 760,        // au-delà, l'onde s'éteint
  // Édouard
  galeDuree: 4,          // secondes de gale à son entrée
  galeLenteur: .3,       // 30 % de vitesse en moins
  galeTremble: 2600,     // les secousses de la démangeaison (px/s²)
  galeContact: 1,        // attraper un tir d'Édouard : une seconde de gale
};

// Ce que chacun crie en entrant
const ENTREES = {
  marco: { coup: 'BALLES DE 9MM', cri: 'BALLES DE 9MM !!', couleur: '#35e0ff',
    coms: ['MARCO SE RÉVEILLE !', 'ALPHONSE, SORS DE CE CORPS !', 'LES LUNETTES BRILLENT…'] },
  alberto: { coup: 'YIHAAAH', cri: 'YIHAAAH !!', couleur: '#ff8ad0',
    coms: ['ALBERTO SORT LE LASSO !', 'BULLDOZER A MANGÉ ÉPICÉ !', 'YIHAAAAAAH !'] },
  edouard: { coup: 'LA GALE DE BOBIGNY', cri: 'LA GALE DE BOBIGNY !!', couleur: '#7bff4a',
    coms: ['ÇA GRATTE !', 'LA RÉVOLUTION DÉMANGE !', 'ÉDOUARD ARRIVE DE BOBIGNY !'] },
};
export const entreeDe = ck => ENTREES[ck] || null;

function etat() {
  if (!G.triade) G.triade = { fx: [], cutin: null };
  return G.triade;
}

// Le relais : le membre suivant entre. Renvoie faux si ce n'est pas la Triade.
export function relaisTriade(p) {
  const case_ = p && p.slot && CHARS[p.slot];
  if (!case_ || !case_.membres) return false;
  const n = case_.membres.length;
  let i = p.membre, ck = null;
  // le suivant qui existe (un membre pas encore inscrit est sauté)
  for (let k = 1; k <= n; k++) { const c = case_.membres[(p.membre + k) % n]; if (CHARS[c]) { i = (p.membre + k) % n; ck = c; break; } }
  if (!ck || ck === p.ck) return false;
  const avant = p.ck, c = CHARS[ck];
  p.membre = i; p.ck = ck; p.char = c; p.speed = c.speed;
  const sk = skinActif(ck);
  p.skinId = sk;
  p.frames = (c.skins && c.skins[sk]) || c.frames;
  // Ce que le sortant laissait en route s'en va avec lui
  p.neufmm = false; p.lassoT = 0; p.lasso = null; p.zzzT = 0;
  const T = etat(), E = ENTREES[ck] || { coup: c.short, cri: c.short + ' !!', couleur: c.accent, coms: [c.short + ' ENTRE !'] };
  T.cutin = { t: 0, dur: 1.35, de: avant, vers: ck, side: p.side, couleur: E.couleur, coup: E.coup };
  T.fx.push({ type: 'sortie', t: 0, dur: .55, x: p.x, y: p.y, ck: avant, face: p.face, dir: p.side === 1 ? -1 : 1 });
  T.fx.push({ type: 'entree', t: 0, dur: .5, owner: p, couleur: E.couleur });
  burst(p.x, p.y - 20, E.couleur, 26);
  burst(p.x, p.y - 20, '#ffffff', 10);
  G.banner = { text: E.cri, color: E.couleur, t: 0, dur: 1.3 };
  G.shake = Math.max(G.shake, 9); G.flash = Math.max(G.flash, .45);
  G.timescale = .35; G.tsTimer = .3;
  return { E, ck };
}

// Les entrées de chacun (appelé par l'ultime, après relaisTriade)
export function entreeTriade(p) {
  const foe = p.foe;
  if (p.ck === 'marco') {
    p.neufmm = true;
    sfx('special');
  } else if (p.ck === 'alberto') {
    p.lassoT = TR.lassoDuree; p.lasso = 'pret';
    // Bulldozer rote : une onde rose part de l'épaule d'Alberto
    etat().fx.push({ type: 'rot', t: 0, x: p.x, y: p.y - 22, touche: false, owner: p });
    sfx('roar');
  } else if (p.ck === 'edouard') {
    if (foe && jeSimule()) foe.gale = Math.max(foe.gale || 0, TR.galeDuree);
    if (foe) { burst(foe.x, foe.y - 20, '#7bff4a', 22); addPopup('ÇA GRATTE !', '#7bff4a', 13, 1, foe.y - 64); }
    sfx('splat');
  }
}

// Le tir de Marco en 9 mm : appelé par throwDisc pour un tir ordinaire.
// Renvoie le multiplicateur de vitesse (1 si rien ne change) ; le second
// disque est posé par apresTirTriade, une fois le vrai parti.
export function vitesseTirTriade(p, kind) {
  return (kind === 'normal' && p.neufmm) ? TR.neufVitesse : 1;
}
export function apresTirTriade(p, d, kind) {
  d.gale = p.ck === 'edouard';
  if (!(kind === 'normal' && p.neufmm)) return false;
  p.neufmm = false;
  d.super = true;
  // Le second disque : un leurre qui marque s'il passe (comme ceux du Tir
  // Matilda), écarté vers le milieu du terrain.
  const a0 = Math.atan2(d.vy, d.vx), s = Math.hypot(d.vx, d.vy);
  // l'écart penche vers le milieu de la hauteur (sinon le second disque
  // partait parfois droit dans la bande)
  const sens = d.y < (COURT.top + COURT.bottom) / 2 ? 1 : -1;
  const a = a0 + sens * TR.neufEcart * (Math.sign(Math.cos(a0)) || 1);
  G.decoys.push({ x: d.x + Math.cos(a + Math.PI / 2) * 10, y: d.y + Math.sin(a + Math.PI / 2) * 10,
    vx: Math.cos(a) * s * .97, vy: Math.sin(a) * s * .97, life: 2.2, real: false, thrower: p, c: '#35e0ff' });
  burst(p.x, p.y - 18, '#35e0ff', 18);
  addPopup('9 MM !', '#35e0ff', 14, .8, p.y - 60);
  G.shake = Math.max(G.shake, 6);
  return true;
}
// Attraper un tir d'Édouard démange (une seconde) : appelé par onCatch.
export function attrapeTriade(p, d) {
  if (d.gale && d.thrower && d.thrower !== p && jeSimule()) {
    p.gale = Math.max(p.gale || 0, TR.galeContact);
    burst(p.x, p.y - 18, '#7bff4a', 10);
  }
  d.gale = false;
}
// La zone d'attrapé d'Alberto au lasso
export const rayonTriade = p => (p.lassoT > 0 ? TR.lassoRayon : 1);

export function updateTriade(dt) {
  const T = G.triade;
  const jeu = G.state === 'play' || G.state === 'serve';
  for (const p of [G.p1, G.p2]) {
    if (!p) continue;
    // La gale : des grattouilles vertes tant qu'elle dure
    if (p.gale > 0 && Math.random() < .5) G.particles.push({ x: p.x + gauss() * 16, y: p.y - rand(4, 40), vx: gauss() * 50, vy: -rand(10, 60), life: .4, c: Math.random() < .6 ? '#7bff4a' : '#c8ff9a', s: 2, g: 0 });
    if (!p.slot) continue;
    // Marco s'endort dès qu'on le laisse tranquille (pour rire)
    if (p.ck === 'marco' && !p.moving && !p.holding && !p.charging) p.zzzT = (p.zzzT || 0) + dt; else p.zzzT = 0;
    // Marco chargé en 9 mm : le canon fume
    if (p.neufmm && Math.random() < .3) G.particles.push({ x: p.x + p.face * 14, y: p.y - 24, vx: gauss() * 12, vy: -rand(20, 50), life: .5, c: '#9fe8ff', s: 2, g: 0 });
    // Le lasso d'Alberto : le premier disque libre dans son camp revient à lui
    if (p.lassoT > 0 && p.lasso === 'pret' && jeu && jeSimule()) {
      const d = G.disc;
      const chezLui = d && (p.side === 1 ? d.x < CX : d.x > CX);
      const sonTir = d && d.thrower === p && G.now - d.thrownAt < .5;
      if (d && d.free && !d.heldBy && chezLui && !sonTir) {
        p.lasso = 'tire';
        const u = norm(p.x - d.x, p.y - d.y);
        d.vx = u.x * TR.lassoTraction; d.vy = u.y * TR.lassoTraction;
        d.super = false;
        etat().fx.push({ type: 'lasso', t: 0, dur: TR.lassoGuidage, owner: p });
        addPopup('YIHAAAH !', '#ff8ad0', 14, .8, p.y - 60);
        sfx('swish');
      }
    }
  }
  if (!T) return;
  if (T.cutin) { T.cutin.t += dt; if (T.cutin.t >= T.cutin.dur) T.cutin = null; }
  for (let i = T.fx.length - 1; i >= 0; i--) {
    const f = T.fx[i];
    f.t += dt;
    if (f.type === 'rot') {
      const r = f.t * TR.rotVitesse, foe = f.owner.foe;
      if (!f.touche && foe && Math.hypot(foe.x - f.x, foe.y - f.y) <= r) {
        f.touche = true;
        if (jeSimule()) {
          const sens = f.owner.side === 1 ? 1 : -1;
          foe.dashV.x += sens * TR.rotPoussee;
          foe.dashV.y += Math.sign(foe.y - f.y) * TR.rotPoussee * .15;
          if (foe.ai) foe.ai.hesT = Math.max(foe.ai.hesT || 0, .25);
        }
        burst(foe.x, foe.y - 20, '#ff8ad0', 16);
        addPopup('BUUURP !', '#ff8ad0', 13, .8, foe.y - 60);
      }
      if (r > TR.rotPortee) T.fx.splice(i, 1);
      continue;
    }
    if (f.type === 'lasso') {
      // Le disque ramené se recale sur Alberto tant qu'il vole
      const d = G.disc, p = f.owner;
      if (!d || !d.free || d.heldBy || f.t >= f.dur) { T.fx.splice(i, 1); continue; }
      if (jeSimule()) {
        const u = norm(p.x - d.x, p.y - d.y), s = Math.max(TR.lassoTraction, Math.hypot(d.vx, d.vy));
        d.vx = u.x * s; d.vy = u.y * s;
      }
      continue;
    }
    if (f.t >= f.dur) T.fx.splice(i, 1);
  }
}
