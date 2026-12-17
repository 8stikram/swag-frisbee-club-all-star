// ---------------------------------------------------------------------------
// LES MEUBLES DU VAISSEAU (dessinés au canvas, en aplats ombrés comme le jeu),
// les TEXTES de la déco (néon, peint, pixel) et les icônes de l'inventaire.
//
// Chaque meuble a UNE couleur principale (m.coul, sinon sa couleur d'origine).
// On n'applique pas un filtre par-dessus : on en tire une rampe de cinq tons
// (sombre → clair, la teinte glisse vers le bleu dans l'ombre et vers le jaune
// dans la lumière, comme en pixel art) et le dessin pioche dedans.
// ---------------------------------------------------------------------------
import { OBJETS, RARETES } from './donnees/objets.js';
import { apercu } from './creation.js';
import { APPARENCE_DEFAUT } from './heros-hd.js';
import { glyphes3x5 } from '../render/pixelart.js';

const TAU = Math.PI * 2;
const borne = (v, a, b) => Math.max(a, Math.min(b, v));

// ---- Les couleurs ------------------------------------------------------------
export const COULEURS_DECO = ['#e5384f', '#ff8c1a', '#ffd83a', '#5df08a', '#2fbf8a', '#35e0ff', '#2f6bff', '#6a3ad0',
  '#b45cff', '#f2698c', '#8a5a2a', '#c9ccd4', '#f2f2f4', '#2a2a30'];
// la couleur d'origine de chaque meuble (celle de la caisse)
export const COUL_ORIGINE = {
  canape: '#3a4e8a', table_basse: '#8ad0ff', plante: '#f2f2f4', tableau: '#c8a040', neon_disque: '#f2698c', poster: '#ffd83a',
  tapis: '#b45cff', lampe: '#ff5ab0', borne: '#4a2a8a', aquarium: '#35a0ff', trophee: '#ffd83a', juke_box: '#c8302a',
  // le Ch'Nord
  fanion_vafc: '#e5384f', tireuse: '#8a5a2a', baraque_frites: '#e5384f', geant_gayant: '#2f6bff',
  // l'île des lapins
  peluche_lapin: '#f2f2f4', ventouse_geante: '#e5384f', barbe_a_papa: '#f2698c', trone_wc: '#ffd83a',
  // le Projet Alphonse
  seau_poulet: '#e5384f', tuyaux_zaun: '#5df08a', cage_alphonse: '#2fbf8a', astrolabe_targon: '#6a3ad0',
  // la Tour Jackpot
  pile_jetons: '#c42a40', neon_jackpot: '#ff2a5a', machine_sous: '#c42a40', roue_roulette: '#7a4420',
};
export const couleurDe = m => m.coul || COUL_ORIGINE[m.id] || '#c9ccd4';

function versHsl(hex) {
  const r = parseInt(hex.slice(1, 3), 16) / 255, g = parseInt(hex.slice(3, 5), 16) / 255, b = parseInt(hex.slice(5, 7), 16) / 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
  const s = d ? d / (1 - Math.abs(2 * l - 1)) : 0;
  let h = !d ? 0 : mx === r ? 60 * (((g - b) / d) % 6) : mx === g ? 60 * ((b - r) / d + 2) : 60 * ((r - g) / d + 4);
  if (h < 0) h += 360;
  return [h, s, l];
}
export function versHex(h, s, l) {
  const f = n => { const k = (n + h / 30) % 12, a = s * Math.min(l, 1 - l); return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, '0'); };
  return '#' + f(0) + f(8) + f(4);
}
export const teinteDe = hex => Math.round(versHsl(hex)[0]);
// la même couleur, une autre teinte (le curseur TEINTE du panneau)
export function avecTeinte(hex, h) { const [, s, l] = versHsl(hex); return versHex(h, Math.max(s, .35), borne(l, .2, .8)); }
// glisse la teinte h vers la cible, d'au plus n degrés
function vers(h, cible, n) { let d = ((cible - h + 540) % 360) - 180; return (h + Math.sign(d) * Math.min(Math.abs(d), n) + 360) % 360; }
const RAMPES = new Map();
// k0 très sombre, k1 sombre, b la couleur, c1 clair, c2 très clair
export function rampe(hex) {
  let r = RAMPES.get(hex);
  if (r) return r;
  const [h, s, l] = versHsl(/^#[0-9a-f]{6}$/i.test(hex) ? hex : '#c9ccd4');
  const ton = (dl, cible, n, ds) => versHex(vers(h, cible, n), borne(s + ds, 0, 1), borne(l + dl, .05, .95));
  r = { k0: ton(-.3, 250, 26, .05), k1: ton(-.15, 250, 13, .03), b: hex, c1: ton(.13, 60, 12, -.02), c2: ton(.27, 60, 22, -.08) };
  RAMPES.set(hex, r);
  return r;
}
const alphaDe = (hex, a) => `rgba(${parseInt(hex.slice(1, 3), 16)},${parseInt(hex.slice(3, 5), 16)},${parseInt(hex.slice(5, 7), 16)},${a})`;

// ---- Le dessin d'un meuble ------------------------------------------------------
// (x, y) = le milieu du pied du meuble (le centre pour le tapis) ; rot = 1 ou -1.
// partie : 0 tout, 1 l'ombre seule, 2 le meuble sans l'ombre
const OMBRES = { canape: .55, table_basse: .5, plante: 18, lampe: 12, borne: 24, aquarium: .5, trophee: 14, juke_box: 24,
  tireuse: .5, baraque_frites: .5, geant_gayant: 24, peluche_lapin: 14, ventouse_geante: 15, barbe_a_papa: .5, trone_wc: .48,
  seau_poulet: 15, tuyaux_zaun: .5, cage_alphonse: .5, astrolabe_targon: 20,
  pile_jetons: 16, machine_sous: 22, roue_roulette: 24 };
function ombre(g, rx) { g.fillStyle = 'rgba(10,14,40,.32)'; g.beginPath(); g.ellipse(0, 0, rx, Math.max(3, rx * .22), 0, 0, TAU); g.fill(); }
// des lettres de la police 3×5 du jeu, centrées sur x (s unités par pixel de lettre)
function lettres(g, txt, x, y, c, s = 2) {
  const l = glyphes3x5(txt, () => {});
  g.fillStyle = c;
  // calées sur les vrais pixels de la toile (où que soit posé le meuble) : sinon elles bavent
  const T = g.getTransform();
  const cale = (v, k, o) => (k ? (Math.round(k * v + o) - o) / k : v);
  const x0 = cale(x - l * s / 2, T.a, T.e), y0 = cale(y, T.d, T.f);
  // un meuble retourné (rot -1) ne doit pas écrire à l'envers
  glyphes3x5(txt, (gx, gy) => g.fillRect(x0 + gx * s, y0 + gy * s, s, s), T.a < 0);
}
// un polygone plein
function poly(g, c, pts) { g.fillStyle = c; g.beginPath(); g.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]); g.closePath(); g.fill(); }
function rond(g, c, x, y, rx, ry = rx) { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); g.fill(); }
export function dessinerMeuble(g, m, t = 0, partie = 0) {
  const d = OBJETS[m.id];
  if (!d) return;
  const [w, h] = d.taille;
  g.save(); g.translate(m.x, m.y); if (m.rot < 0) g.scale(-1, 1);
  // l'origine calée sur un vrai pixel de la toile : les petits détails restent nets
  const T0 = g.getTransform();
  if (T0.a && T0.d && !T0.b && !T0.c) g.translate((Math.round(T0.e) - T0.e) / T0.a, (Math.round(T0.f) - T0.f) / T0.d);
  const o = OMBRES[m.id];
  if (o && partie !== 2) ombre(g, o < 1 ? w * o : o);
  if (partie === 1) { g.restore(); return; }
  const R = rampe(couleurDe(m));
  const F = (c, x, y, ww, hh) => { g.fillStyle = c; g.fillRect(x, y, ww, hh); };
  switch (m.id) {
    case 'canape':
      // dossier, assise, accoudoirs, pieds ; le liseré néon dessous
      g.fillStyle = R.k1; g.beginPath(); g.roundRect(-w / 2 + 4, -h, w - 8, h - 6, 8); g.fill();
      F(R.b, -w / 2 + 10, -h + 3, w - 20, 4);
      g.fillStyle = R.b; g.beginPath(); g.roundRect(-w / 2 + 8, -h * .6, w - 16, h * .4, 6); g.fill();
      F(R.c1, -w / 2 + 12, -h * .58, w / 2 - 16, 6); F(R.c1, 4, -h * .58, w / 2 - 16, 6);
      F(R.k1, -2, -h * .6, 4, h * .4);
      g.fillStyle = R.k0; g.beginPath(); g.roundRect(-w / 2, -h * .72, 12, h * .72 - 6, 5); g.roundRect(w / 2 - 12, -h * .72, 12, h * .72 - 6, 5); g.fill();
      F(R.k1, -w / 2 + 2, -h * .72, 8, 3); F(R.k1, w / 2 - 10, -h * .72, 8, 3);
      F('#16161e', -w / 2 + 6, -6, 6, 6); F('#16161e', w / 2 - 12, -6, 6, 6);
      F('#35e0ff', -w / 2 + 12, -6, w - 24, 2);
      break;
    case 'table_basse':
      F('#8a8e99', -w / 2 + 6, -h + 10, 4, h - 10); F('#c9ccd4', -w / 2 + 4, -h + 10, 3, h - 10);
      F('#8a8e99', w / 2 - 9, -h + 10, 4, h - 10); F('#c9ccd4', w / 2 - 10, -h + 10, 3, h - 10);
      g.fillStyle = alphaDe(R.b, .55); g.fillRect(-w / 2, -h, w, 10);
      F(R.c2, -w / 2, -h, w, 2); F(R.k1, -w / 2, -h + 8, w, 2);
      F('rgba(255,255,255,.7)', -w / 2 + 8, -h + 3, 10, 2);
      break;
    case 'plante': {
      // les feuilles derrière, puis le pot
      for (let i = 0; i < 7; i++) {
        const a = -Math.PI / 2 + (i - 3) * .36 + Math.sin(t * 1.3 + i) * .03;
        g.strokeStyle = i % 2 ? '#2f8a4a' : '#4fc46a'; g.lineWidth = 5; g.lineCap = 'round';
        g.beginPath(); g.moveTo(0, -22); g.lineTo(Math.cos(a) * 26, -22 + Math.sin(a) * 26); g.stroke();
      }
      g.fillStyle = R.b; g.beginPath(); g.moveTo(-12, -22); g.lineTo(12, -22); g.lineTo(9, 0); g.lineTo(-9, 0); g.fill();
      g.fillStyle = R.k1; g.beginPath(); g.moveTo(5, -22); g.lineTo(12, -22); g.lineTo(9, 0); g.lineTo(4, 0); g.fill();
      F(R.c1, -14, -24, 28, 4); F(R.c2, -12, -24, 10, 2);
      break;
    }
    case 'tableau':
      F(R.k1, -w / 2, -h, w, h); F(R.b, -w / 2, -h, w - 2, h - 2); F(R.c2, -w / 2, -h, w - 2, 2); F(R.c1, -w / 2, -h, 2, h - 2);
      F('#1a0d3a', -w / 2 + 5, -h + 5, w - 10, h - 10);
      F('#3a1a6a', -w / 2 + 5, -h + 5, w - 10, 8);
      F('#fff6c8', w / 2 - 16, -h + 8, 4, 4);
      F('#f2698c', -w / 2 + 10, -14, 10, 9); F('#35e0ff', -4, -24, 8, 19); F('#ffd86a', 10, -18, 12, 13);
      F('#0a0612', -w / 2 + 5, -6, w - 10, 1);
      break;
    case 'neon_disque': {
      const on = Math.sin(t * 4) > -.85 || Math.sin(t * 31) > .2;
      g.lineCap = 'round';
      const anneaux = (lw, c) => { g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); g.ellipse(0, -h / 2, w / 2 - 6, h / 2 - 8, 0, 0, TAU); g.stroke(); g.beginPath(); g.ellipse(0, -h / 2, 8, 5, 0, 0, TAU); g.stroke(); };
      F('#2a2f3a', -w / 2 + 4, -h / 2 - 2, 4, 4); F('#2a2f3a', w / 2 - 8, -h / 2 - 2, 4, 4);
      if (on) { anneaux(10, alphaDe(R.b, .25)); anneaux(4, R.b); anneaux(2, R.c2); } else anneaux(4, R.k0);
      break;
    }
    case 'poster':
      F('#111318', -w / 2, -h, w, h);
      F(R.b, -w / 2 + 3, -h + 3, w - 6, h - 6); F(R.c1, -w / 2 + 3, -h + 3, w - 6, 3); F(R.k1, -w / 2 + 3, -6, w - 6, 3);
      g.fillStyle = '#111318'; g.font = '8px "Archivo Black"'; g.textAlign = 'center';
      g.fillText('SWAG', 0, -h + 18); g.fillText('FRISBEE', 0, -h + 28); g.fillText('CLUB', 0, -h + 38);
      F('rgba(255,255,255,.55)', -w / 2 - 2, -h - 2, 10, 5); F('rgba(255,255,255,.55)', w / 2 - 8, -h - 2, 10, 5);
      break;
    case 'tapis':
      g.fillStyle = R.k1; g.beginPath(); g.ellipse(0, 1, w / 2, h / 2, 0, 0, TAU); g.fill();
      g.fillStyle = R.b; g.beginPath(); g.ellipse(0, 0, w / 2 - 2, h / 2 - 2, 0, 0, TAU); g.fill();
      g.strokeStyle = R.c2; g.lineWidth = 2; g.beginPath(); g.ellipse(0, 0, w / 2 - 9, h / 2 - 7, 0, 0, TAU); g.stroke();
      g.fillStyle = R.c1; g.beginPath(); g.ellipse(0, 0, w / 4, h / 5, 0, 0, TAU); g.fill();
      g.fillStyle = R.k1; g.beginPath(); g.ellipse(0, 0, w / 9, h / 10, 0, 0, TAU); g.fill();
      break;
    case 'lampe': {
      F('#2a2a30', -9, -10, 18, 10); F('#4a4a54', -9, -10, 18, 2); F('#2a2a30', -6, -h, 12, 8); F('#4a4a54', -6, -h, 12, 2);
      g.fillStyle = alphaDe(R.b, .85); g.fillRect(-7, -h + 8, 14, h - 18);
      F(R.c1, -7, -h + 8, 3, h - 18);
      g.fillStyle = R.c2;
      for (let i = 0; i < 3; i++) { const y = -12 - ((t * 14 + i * 11) % (h - 24)); g.beginPath(); g.arc(Math.sin(t + i) * 2, y, 3, 0, TAU); g.fill(); }
      break;
    }
    case 'borne': {
      F(R.k0, -w / 2, -h, w, h); F(R.k1, -w / 2 + 3, -h, w - 6, h); F(R.b, -w / 2 + 3, -h + 40, w - 6, 12);
      F('#111', -w / 2 + 5, -h + 10, w - 10, 26);
      F(['#35e0ff', '#f2698c', '#5df08a'][Math.floor(t * 3) % 3], -w / 2 + 8, -h + 13, w - 16, 20);
      F('rgba(255,255,255,.35)', -w / 2 + 8, -h + 13, w - 16, 3);
      F('#ffd83a', -w / 2, -h, w, 6); F('#fff6c8', -w / 2, -h, w, 2);
      g.fillStyle = '#e5384f'; g.beginPath(); g.arc(-6, -h + 46, 4, 0, TAU); g.fill();
      g.fillStyle = '#35e0ff'; g.beginPath(); g.arc(6, -h + 46, 4, 0, TAU); g.fill();
      F(R.c1, -w / 2 + 3, -h + 6, 2, h - 6);
      break;
    }
    case 'aquarium': {
      F('#2a2a30', -w / 2, -14, w, 14); F('#4a4a54', -w / 2, -14, w, 2);
      g.fillStyle = alphaDe(R.b, .5); g.fillRect(-w / 2, -h, w, h - 14);
      g.fillStyle = alphaDe(R.k1, .6); g.fillRect(-w / 2, -h + 22, w, h - 36);
      F('#e8d8a0', -w / 2 + 2, -18, w - 4, 4);
      for (let i = 0; i < 3; i++) { const x = Math.sin(t * .8 + i * 2) * (w / 2 - 12), y = -h + 12 + i * 10; g.fillStyle = ['#ff8c1a', '#ffd83a', '#f2698c'][i]; g.beginPath(); g.ellipse(x, y, 5, 3, 0, 0, TAU); g.fill(); }
      g.strokeStyle = '#cfe6f6'; g.lineWidth = 2; g.strokeRect(-w / 2 + 1, -h + 1, w - 2, h - 15);
      F('rgba(255,255,255,.6)', -w / 2 + 4, -h + 4, 3, 14);
      break;
    }
    case 'trophee':
      F('#3a2a1a', -12, -10, 24, 10); F('#5a4430', -12, -10, 24, 2);
      F(R.k1, -3, -26, 6, 16); F(R.b, -3, -26, 3, 16);
      g.fillStyle = R.k1; g.beginPath(); g.ellipse(0, -36, 14, 8, 0, 0, TAU); g.fill();
      g.fillStyle = R.b; g.beginPath(); g.ellipse(-1, -37, 12, 6, 0, 0, TAU); g.fill();
      g.fillStyle = R.c2; g.beginPath(); g.ellipse(-5, -39, 5, 2, 0, 0, TAU); g.fill();
      break;
    case 'juke_box':
      g.fillStyle = R.k1; g.beginPath(); g.roundRect(-w / 2, -h, w, h, [20, 20, 4, 4]); g.fill();
      g.fillStyle = R.b; g.beginPath(); g.roundRect(-w / 2 + 3, -h + 2, w - 6, h - 4, [18, 18, 3, 3]); g.fill();
      g.fillStyle = '#ffd83a'; g.beginPath(); g.arc(0, -h + 22, 14, Math.PI, 0); g.fill();
      g.fillStyle = '#fff6c8'; g.beginPath(); g.arc(0, -h + 22, 8, Math.PI, 0); g.fill();
      for (let i = 0; i < 4; i++) { g.fillStyle = `hsl(${(t * 120 + i * 60) % 360},90%,60%)`; g.fillRect(-w / 2 + 6 + i * 9, -h + 38, 6, 18); }
      F(R.c1, -w / 2 + 4, -h + 14, 2, h - 18); F(R.k0, -w / 2 + 3, -4, w - 6, 4);
      break;

    // ===== LE CH'NORD =====================================================
    case 'fanion_vafc': {
      // le clou, le cordon, la tringle à franges, le fanion rouge « VA » qui ondule
      const s = Math.round(Math.sin(t * 2.2) * 2), y0 = -h + 14;
      g.strokeStyle = '#d8c8a0'; g.lineWidth = 2; g.beginPath(); g.moveTo(-18, y0 - 2); g.lineTo(0, -h + 3); g.lineTo(18, y0 - 2); g.stroke();
      F('#c9ccd4', -2, -h, 4, 4);
      F('#8a5a2a', -22, y0 - 4, 44, 4); F('#c8904a', -22, y0 - 4, 44, 2); F('#ffd83a', -24, y0 - 6, 4, 8); F('#ffd83a', 20, y0 - 6, 4, 8);
      poly(g, R.b, [-20, y0, 20, y0, s, -2]);
      poly(g, R.k1, [6, y0, 20, y0, s, -2]);
      F('#f2f2f4', -20, y0, 40, 4);
      g.save(); g.beginPath(); g.moveTo(-20, y0); g.lineTo(20, y0); g.lineTo(s, -2); g.closePath(); g.clip();
      F('#f2f2f4', -20, y0 + 22, 40, 4);
      g.restore();
      lettres(g, 'VA', 0, y0 + 8, '#f2f2f4');
      for (let x = -18; x < 19; x += 6) F('#ffd83a', x, y0 + 4, 2, 4);
      break;
    }
    case 'tireuse': {
      // le comptoir de bois, la colonne de cuivre, la chope qui mousse
      F(R.k1, -22, -30, 44, 30); F(R.b, -20, -28, 40, 24);
      F(R.k1, -8, -28, 2, 24); F(R.k1, 6, -28, 2, 24);
      F(R.c1, -24, -33, 48, 5); F(R.c2, -24, -33, 48, 2); F(R.k0, -22, -4, 44, 4);
      F('#b07a30', -12, -50, 7, 17); F('#e8b830', -12, -50, 2, 17); F('#e8b830', -14, -52, 11, 3);
      F('#c9ccd4', -5, -48, 8, 3); F('#c9ccd4', 0, -46, 3, 4);
      F('#1a1a20', -11, -58, 4, 7); F('#e5384f', -12, -58, 6, 3);
      // la goutte qui tombe du bec
      const dg = (t * 1.4) % 1;
      if (dg < .6) F('#ffb82a', 1, -42 + dg * 12, 2, 2);
      // la chope
      F('#cfe6f6', 17, -45, 4, 2); F('#cfe6f6', 19, -45, 2, 9); F('#cfe6f6', 17, -38, 4, 2);
      F('#e89a1a', 5, -46, 13, 13); F('#ffb82a', 5, -46, 9, 13); F('rgba(255,255,255,.7)', 7, -44, 2, 9);
      F('#fff6e0', 4, -50, 15, 5); rond(g, '#fff6e0', 8, -50, 3); rond(g, '#fff6e0', 14, -51, 3);
      for (let i = 0; i < 3; i++) { const y = -36 - ((t * 9 + i * 4) % 10); F('#fff2c0', 8 + i * 3, y, 2, 2); }
      break;
    }
    case 'baraque_frites': {
      // la baraque : roues, caisse, comptoir, store rayé, l'enseigne-cornet sur le toit
      F(R.k1, -38, -46, 76, 40); F(R.b, -36, -44, 72, 36);
      F('#1a1420', -30, -42, 60, 20);
      F('#4a3a2a', -26, -30, 20, 8); F('#ffb82a', -24, -30, 16, 3);
      for (let i = 0; i < 3; i++) {
        const k = (t * .7 + i / 3) % 1;
        g.fillStyle = `rgba(255,255,255,${.55 * (1 - k)})`; g.beginPath(); g.arc(-16 + Math.sin(t * 2 + i) * 3, -34 - k * 14, 3 + k * 3, 0, TAU); g.fill();
      }
      F('#8a4a22', -2, -26, 14, 4); F('#b06a32', -2, -26, 14, 2);
      F('#ffd83a', 17, -32, 2, 6); F('#ffd83a', 20, -33, 2, 7); F('#ffe890', 23, -32, 2, 6);
      poly(g, '#f2f2f4', [15, -27, 27, -27, 21, -20]); F('#e5384f', 17, -27, 2, 3); F('#e5384f', 23, -27, 2, 3);
      F('#c9ccd4', -32, -22, 64, 4); F('#f2f2f4', -32, -22, 64, 2);
      F(R.c1, -36, -18, 72, 2);
      lettres(g, 'FRITES', 0, -17, '#ffd83a');
      // le store
      for (let i = 0; i < 11; i++) {
        const x = -42 + i * 8, c = i % 2 ? '#f2f2f4' : R.b;
        F(c, x, -58, 8, 10); g.fillStyle = c; g.beginPath(); g.arc(x + 4, -48, 4, 0, Math.PI); g.fill();
      }
      F(R.k0, -40, -60, 80, 3);
      // l'enseigne : un cornet de frites géant, et deux ampoules qui clignotent
      for (let i = 0; i < 5; i++) F(i % 2 ? '#ffe890' : '#ffd83a', -8 + i * 3.5, -74 + (i % 2) * 2, 3, 10);
      poly(g, '#f2f2f4', [-10, -66, 10, -66, 5, -60, -5, -60]); F('#e5384f', -6, -66, 3, 6); F('#e5384f', 3, -66, 3, 6);
      const on = Math.sin(t * 5) > 0;
      rond(g, on ? '#fff6c8' : '#8a7a40', -32, -63, 3); rond(g, on ? '#8a7a40' : '#fff6c8', 32, -63, 3);
      // roues
      for (const x of [-30, 30]) { rond(g, '#1a1a20', x, -6, 6.5); rond(g, '#8a8e99', x, -6, 3); }
      break;
    }
    case 'geant_gayant': {
      // le géant du carnaval : grande jupe d'osier, cuirasse, grosse tête moustachue, hallebarde
      const d = Math.round(Math.sin(t * 1.8) * 2);
      F('#1a1a20', -14, -3, 7, 3); F('#1a1a20', 7, -3, 7, 3); F('#3a4e8a', -12, -7, 4, 4); F('#3a4e8a', 8, -7, 4, 4);
      poly(g, R.b, [-11 + d, -60, 11 + d, -60, 24, -6, -24, -6]);
      poly(g, R.k1, [4 + d, -60, 11 + d, -60, 24, -6, 10, -6]);
      for (const x of [-14, -4]) poly(g, R.c1, [x / 2 + d, -58, x / 2 + 2 + d, -58, x + 3, -8, x, -8]);
      F('#ffd83a', -24, -9, 48, 3); F('#b88a10', -24, -7, 48, 1);
      for (let x = -20; x < 22; x += 8) F('#ffd83a', x, -36, 3, 3);
      // le haut du corps
      F('#c9ccd4', -11 + d, -78, 22, 18); F('#8a8e99', 3 + d, -78, 8, 18); F('#f2f2f4', -9 + d, -76, 3, 10);
      F('#ffd83a', -12 + d, -63, 24, 3);
      F(R.b, -15 + d, -79, 7, 6); F(R.b, 8 + d, -79, 7, 6);
      F(R.k1, -16 + d, -73, 4, 14); F(R.k1, 12 + d, -73, 4, 14);
      F('#f2c8a0', -16 + d, -59, 4, 4); F('#f2c8a0', 12 + d, -59, 4, 4);
      // la hallebarde
      F('#8a5a2a', 18 + d, -96, 2, 40); poly(g, '#c9ccd4', [20 + d, -96, 25 + d, -92, 20 + d, -88]); F('#e8eaf0', 17 + d, -99, 4, 4);
      // la tête
      g.fillStyle = '#f2c8a0'; g.beginPath(); g.roundRect(-8 + d, -95, 16, 17, 5); g.fill();
      F('#d8a880', 3 + d, -92, 5, 13);
      F('#1a1a20', -5 + d, -89, 2, 3); F('#1a1a20', 2 + d, -89, 2, 3);
      F('#f2698c', -7 + d, -85, 3, 2); F('#f2698c', 4 + d, -85, 3, 2);
      F('#3a2a1a', -6 + d, -84, 12, 2); F('#3a2a1a', -8 + d, -86, 3, 2); F('#3a2a1a', 5 + d, -86, 3, 2);
      // le casque à plumet
      g.fillStyle = '#c9ccd4'; g.beginPath(); g.roundRect(-9 + d, -99, 18, 7, [6, 6, 1, 1]); g.fill();
      F('#f2f2f4', -6 + d, -98, 4, 2); F('#ffd83a', -9 + d, -94, 18, 2);
      F('#e5384f', 5 + d, -100, 4, 5); F('#ff7a8a', 7 + d, -100, 3, 3);
      break;
    }

    // ===== L'ÎLE DES LAPINS =============================================
    case 'peluche_lapin': {
      // un lapin crétin en peluche, bras en l'air, qui hurle (et tremble de temps en temps)
      const tr = (t % 3.2) < .5 ? (Math.sin(t * 60) > 0 ? 1 : -1) : 0;
      g.translate(tr, 0);
      rond(g, R.c1, -7, -3, 6, 3); rond(g, R.c1, 7, -3, 6, 3);
      rond(g, R.b, 0, -13, 11, 11); rond(g, R.k1, 5, -12, 6, 9);
      rond(g, R.b, -12, -24, 3, 7); rond(g, R.b, 12, -24, 3, 7);
      // la tête, les oreilles (une pliée)
      rond(g, R.b, -4, -40, 3, 8); rond(g, '#f2698c', -4, -40, 1.5, 5);
      poly(g, R.b, [3, -34, 8, -34, 9, -44, 14, -46, 13, -42, 7, -33]);
      rond(g, R.b, 0, -27, 11, 9);
      // de grands yeux fous (pas pareils), la bouche grande ouverte : BWAAAH
      F('#1a1a20', -10, -34, 8, 8); F('#ffffff', -8, -32, 4, 4); F('#1a1a20', -6, -30, 2, 2);
      F('#1a1a20', 2, -36, 8, 8); F('#ffffff', 4, -34, 4, 4); F('#1a1a20', 4, -34, 2, 2);
      F('#5a1020', -4, -24, 8, 6); F('#f2698c', -2, -20, 4, 2);
      F('#ffffff', -4, -24, 2, 2); F('#ffffff', 2, -24, 2, 2);
      break;
    }
    case 'ventouse_geante': {
      // la ventouse posée sur sa cloche de caoutchouc ; le manche se dandine
      g.save(); g.translate(0, -14); g.rotate(Math.sin(t * 2) * .05);
      F('#c8904a', -3, -52, 6, 40); F('#e8b87a', -3, -52, 2, 40); F('#8a5a2a', 1, -52, 2, 40);
      F('#8a5a2a', -4, -54, 8, 3);
      g.restore();
      g.fillStyle = R.b; g.beginPath(); g.ellipse(0, -3, 15, 17, 0, Math.PI, TAU); g.fill();
      g.fillStyle = R.k1; g.beginPath(); g.ellipse(4, -3, 11, 16, 0, Math.PI * 1.5, TAU); g.lineTo(4, -3); g.fill();
      F(R.c1, -10, -14, 4, 7); F(R.c2, -9, -13, 2, 3);
      F(R.k0, -15, -4, 30, 4); F(R.k1, -14, -4, 28, 1);
      break;
    }
    case 'barbe_a_papa': {
      // le chariot de fête foraine, la cuve, le nuage rose qui tourne
      F('#c9ccd4', -26, -68, 3, 34); F('#c9ccd4', 23, -68, 3, 34);
      for (let i = 0; i < 8; i++) {
        const x = -30 + i * 7.5, c = i % 2 ? '#f2f2f4' : R.b;
        F(c, x, -74, 7.5, 8); g.fillStyle = c; g.beginPath(); g.arc(x + 3.75, -66, 3.75, 0, Math.PI); g.fill();
      }
      F(R.k0, -30, -75, 60, 2); F('#ffd83a', -2, -74, 4, 4);
      F(R.k1, -26, -36, 52, 28); F(R.b, -24, -34, 48, 24);
      for (let x = -20; x < 22; x += 10) F('#f2f2f4', x, -34, 4, 24);
      F(R.c1, -28, -38, 56, 4); F(R.c2, -28, -38, 56, 1);
      // la cuve et le nuage
      poly(g, '#c9ccd4', [-14, -48, 14, -48, 10, -38, -10, -38]); F('#f2f2f4', -12, -48, 4, 8);
      for (let i = 0; i < 6; i++) {
        const a = t * 3 + i * TAU / 6;
        rond(g, i % 2 ? '#ffd6ec' : '#ffb0d8', Math.cos(a) * 8, -50 + Math.sin(a) * 2, 5, 4);
      }
      // un bâton de barbe à papa, prêt
      F('#f2f2f4', 16, -52, 2, 14); rond(g, '#ffb0d8', 17, -56, 6, 6); rond(g, '#ffd6ec', 15, -58, 3, 3);
      for (const x of [-15, 15]) { rond(g, '#2a2a30', x, -7, 7); rond(g, '#ffd83a', x, -7, 2.5); F('#c9ccd4', x - 6, -8, 12, 1); }
      break;
    }
    case 'trone_wc': {
      // le trône-toilettes du Lapin-Roi : dossier capitonné, couronne, cuvette d'or
      F('#c8302a', -24, -4, 48, 4); F('#e85a4a', -24, -4, 48, 1);
      g.fillStyle = R.k1; g.beginPath(); g.roundRect(-18, -66, 36, 38, [14, 14, 2, 2]); g.fill();
      g.fillStyle = R.b; g.beginPath(); g.roundRect(-17, -65, 33, 36, [13, 13, 2, 2]); g.fill();
      g.fillStyle = '#a8202a'; g.beginPath(); g.roundRect(-12, -60, 24, 28, [9, 9, 1, 1]); g.fill();
      for (const [x, y] of [[-6, -54], [6, -54], [0, -46], [-6, -38], [6, -38]]) F(R.c1, x - 1, y - 1, 2, 2);
      F(R.c2, -15, -60, 2, 26);
      poly(g, R.b, [-10, -66, -10, -74, -5, -69, 0, -75, 5, -69, 10, -74, 10, -66]);
      F('#e5384f', -1, -71, 2, 2); F('#35e0ff', -8, -70, 2, 2); F('#35e0ff', 7, -70, 2, 2);
      F(R.c1, 16, -48, 6, 3); F(R.c2, 20, -50, 3, 3);
      poly(g, R.b, [-19, -28, 19, -28, 11, -6, -11, -6]);
      poly(g, R.k1, [6, -28, 19, -28, 11, -6, 4, -6]);
      F(R.c2, -15, -26, 3, 14);
      rond(g, R.c1, 0, -29, 20, 5); rond(g, '#5a3a10', 0, -29, 13, 2.5);
      F(R.k1, -12, -6, 24, 3);
      // ça brille
      for (let i = 0; i < 3; i++) {
        const k = (t * 1.3 + i * .37) % 1;
        if (k < .35) { const [x, y] = [[-14, -62], [15, -40], [-4, -12]][i]; F('#fff6c8', x - 3, y, 7, 1.5); F('#fff6c8', x, y - 3, 1.5, 7); }
      }
      break;
    }

    // ===== LE PROJET ALPHONSE ==========================================
    case 'seau_poulet': {
      // le seau rayé, les pilons qui dépassent, un peu de vapeur
      for (const [x, y, a] of [[-8, -30, -.5], [1, -33, .1], [9, -30, .55]]) {
        g.save(); g.translate(x, y); g.rotate(a);
        F('#f2ead8', -1.5, -10, 3, 6); rond(g, '#f2ead8', -2, -11, 2); rond(g, '#f2ead8', 2, -11, 2);
        rond(g, '#a8642a', 0, 0, 5, 7); rond(g, '#d8904a', -1.5, -1, 2.5, 4);
        g.restore();
      }
      g.save(); g.beginPath(); g.moveTo(-15, -26); g.lineTo(15, -26); g.lineTo(11, 0); g.lineTo(-11, 0); g.closePath(); g.clip();
      F('#f2f2f4', -16, -26, 32, 26);
      for (let x = -15; x < 16; x += 8) F(R.b, x, -26, 4, 26);
      F('rgba(20,20,40,.18)', 6, -26, 10, 26);
      g.restore();
      F('#f2f2f4', -16, -29, 32, 4); F('#c9ccd4', -16, -26, 32, 1);
      rond(g, '#f2f2f4', 0, -13, 6); rond(g, R.k1, 0, -13, 4.5);
      rond(g, '#f2ead8', -1, -14, 2); F('#f2ead8', 0, -13, 3, 2);
      break;
    }
    case 'tuyaux_zaun': {
      // une cuve de verre pleine de chemtech, ses tuyaux de cuivre, un manomètre
      F('#4a3a2a', -26, -8, 52, 8); F('#6a5440', -26, -8, 52, 2);
      for (const x of [-22, -8, 6, 20]) F('#b07a30', x, -6, 2, 2);
      poly(g, '#ffd83a', [-24, -1, -19, -7, -14, -1]); F('#1a1a20', -20, -4, 2, 2);
      F('#b07a30', -4, -66, 7, 10); F('#b07a30', -4, -66, 30, 6); F('#b07a30', 20, -66, 6, 58);
      F('#e8b830', -4, -66, 30, 2); F('#e8b830', 20, -60, 2, 52);
      F('#e8b830', 18, -38, 10, 4); F('#e8b830', 18, -66, 10, 6);
      // la cuve
      F('#1a2a24', -14, -56, 28, 46);
      const niv = -44 + Math.sin(t * 2) * 1.5;
      g.fillStyle = alphaDe(R.b, .9); g.fillRect(-14, niv, 28, -10 - niv);
      F(R.c1, -14, niv, 28, 2);
      F(alphaDe(R.k1, .9), 6, niv + 2, 8, -12 - niv);
      g.fillStyle = R.c2;
      for (let i = 0; i < 4; i++) { const y = -14 - ((t * 16 + i * 9) % (-14 - niv)); g.fillRect(-9 + i * 5 + Math.sin(t * 3 + i) * 1.5, y, 2, 2); }
      F('rgba(255,255,255,.55)', -11, -54, 2, 40);
      F('#b07a30', -16, -60, 32, 5); F('#e8b830', -16, -60, 32, 2); F('#b07a30', -16, -12, 32, 4); F('#e8b830', -16, -12, 32, 1);
      // le manomètre
      F('#8a5a20', -26, -40, 12, 4);
      rond(g, '#b07a30', -22, -46, 6); rond(g, '#f2ead8', -22, -46, 4.5);
      const a = -Math.PI / 2 + Math.sin(t * 1.7) * .9 + Math.sin(t * 9) * .1;
      g.strokeStyle = '#e5384f'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-22, -46); g.lineTo(-22 + Math.cos(a) * 4, -46 + Math.sin(a) * 4); g.stroke();
      // la goutte qui fuit du raccord
      const dg = (t * .8) % 1;
      if (dg < .7) F(R.b, 23, -34 + dg * 24, 2, 3);
      break;
    }
    case 'pile_jetons': {
      // quatre piles de jetons, de hauteurs différentes, un jeton qui roule
      const piles = [[-12, 5, R.b], [-2, 8, '#2a9a5a'], [8, 4, '#2a5adf'], [-6, 3, '#f2f2f4']];
      piles.forEach(([x, n, c], i) => {
        const dx = i === 3 ? 4 : 0, dy = i === 3 ? 4 : 0;
        for (let k = 0; k < n; k++) {
          const y = -4 - k * 3 + dy;
          F('#111318', x - 6 + dx, y - 1, 13, 4); F(c, x - 5 + dx, y - 1, 11, 3); F('#f2f2f4', x - 2 + dx, y - 1, 2, 3); F('#f2f2f4', x + 3 + dx, y - 1, 1, 3);
        }
      });
      const r = (t * .6) % 1, xr = -16 + r * 34;
      g.save(); g.translate(xr, -3); g.scale(Math.abs(Math.cos(t * 9)) * .7 + .3, 1); rond(g, '#111318', 0, 0, 4); rond(g, '#ffd83a', 0, 0, 3); g.restore();
      break;
    }
    case 'neon_jackpot': {
      // un panneau noir à cadre d'ampoules, JACKPOT en néon rose
      F('#5a5e6c', -28, -4, 3, 4); F('#5a5e6c', 25, -4, 3, 4);
      F('#111318', -35, -40, 70, 36); F('#1a1420', -33, -38, 66, 32);
      const n = 22, k0 = Math.floor(t * 10);
      for (let i = 0; i < n; i++) {
        const p = i / n, on = (i + k0) % 3 === 0;
        let x, y;
        if (p < .35) { x = -32 + p / .35 * 63; y = -39; } else if (p < .5) { x = 31; y = -39 + (p - .35) / .15 * 30; }
        else if (p < .85) { x = 31 - (p - .5) / .35 * 63; y = -9; } else { x = -32; y = -9 - (p - .85) / .15 * 30; }
        F(on ? '#fff4c0' : '#6e4a0a', x, y, 2, 2);
      }
      g.fillStyle = alphaDe(R.b, .25 + .1 * Math.sin(t * 5)); g.fillRect(-30, -34, 60, 22);
      lettres(g, 'JACKPOT', 0, -28, Math.sin(t * 17) > -.9 ? R.c2 : R.k1, 2);
      break;
    }
    case 'machine_sous': {
      // le meuble chromé, la lampe, trois rouleaux qui tournent, le levier
      F('#8a8e99', -18, -8, 36, 8); F('#5a5e6c', -18, -2, 36, 2);
      F('#c9ccd4', -18, -62, 36, 54); F(R.b, -15, -58, 30, 50); F(R.c1, -15, -58, 30, 2);
      rond(g, R.c2, 0, -64, 8, 5); F(R.b, -8, -66, 16, 3);
      F('#111318', -12, -50, 24, 18); F('#f2f2f4', -11, -49, 22, 16);
      for (let i = 0; i < 3; i++) {
        const tourne = (t * .5 + i * .2) % 2 < 1.2, x = -10 + i * 7;
        if (tourne) for (let k = 0; k < 3; k++) F('#c9ccd4', x + 1, -48 + ((k * 6 + t * 90) % 14), 4, 2);
        else lettres(g, '7', x + 2.5, -44, '#e5384f', 1);
      }
      F('#ffd83a', -12, -28, 24, 6); F('#b88a10', -12, -23, 24, 1);
      F('#111318', -5, -16, 10, 4);
      F('#8a8e99', 19, -44, 2, 20); rond(g, '#e5384f', 20, -46, 3);
      break;
    }
    case 'roue_roulette': {
      // la roue sur son pied : cases rouges et noires qui tournent, la bille
      F(R.k1, -6, -24, 12, 18); F(R.b, -14, -8, 28, 8); F(R.c1, -14, -8, 28, 2);
      const cx = 0, cy = -40, rx = 26, ry = 14, a0 = t * 1.6;
      g.fillStyle = R.k0; g.beginPath(); g.ellipse(cx, cy + 3, rx + 2, ry + 2, 0, 0, TAU); g.fill();
      g.fillStyle = R.b; g.beginPath(); g.ellipse(cx, cy, rx + 1, ry + 1, 0, 0, TAU); g.fill();
      for (let i = 0; i < 18; i++) {
        const a = a0 + i / 18 * TAU, b = a0 + (i + 1) / 18 * TAU;
        g.fillStyle = i === 0 ? '#2a9a5a' : i % 2 ? '#e5384f' : '#16161e';
        g.beginPath(); g.moveTo(cx, cy); g.ellipse(cx, cy, rx - 2, ry - 1, 0, a, b); g.closePath(); g.fill();
      }
      g.fillStyle = R.c1; g.beginPath(); g.ellipse(cx, cy, rx * .45, ry * .45, 0, 0, TAU); g.fill();
      rond(g, '#ffd83a', cx, cy - 1, 3, 2);
      const ab = -t * 3.2; rond(g, '#ffffff', cx + Math.cos(ab) * (rx - 5), cy + Math.sin(ab) * (ry - 3), 1.6);
      break;
    }
    case 'cage_alphonse': {
      // la cage du labo, la roue, le hamster (Bulldozer ?) qui court sans fin
      F(R.k1, -32, -8, 64, 8); F(R.b, -32, -12, 64, 5); F(R.c1, -32, -12, 64, 2);
      F('#e8d08a', -29, -15, 58, 3); F('#c8a85a', -20, -15, 6, 1); F('#c8a85a', 8, -15, 8, 1);
      // la roue
      const cx = 8, cy = -32, r = 15, a0 = t * 5;
      F('#8a8e99', cx - 2, -16, 4, 4); F('#8a8e99', cx - 1, cy, 2, 16);
      g.strokeStyle = '#c9ccd4'; g.lineWidth = 3; g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.stroke();
      g.strokeStyle = '#8a8e99'; g.lineWidth = 1.5;
      for (let i = 0; i < 4; i++) { const a = a0 + i * Math.PI / 4; g.beginPath(); g.moveTo(cx - Math.cos(a) * r, cy - Math.sin(a) * r); g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); g.stroke(); }
      // le hamster
      const pas = Math.sin(t * 20) > 0;
      rond(g, '#e8a050', cx, cy + 10, 6, 4); rond(g, '#f2ead8', cx - 1, cy + 12, 4, 2);
      rond(g, '#e8a050', cx - 5, cy + 8, 3.5); F('#1a1a20', cx - 7, cy + 7, 2, 2); F('#f2698c', cx - 9, cy + 8, 1.5, 1.5);
      F('#c87a30', cx - 4, cy + 4, 2, 2);
      F('#c87a30', pas ? cx - 3 : cx + 2, cy + 13, 2, 2); F('#c87a30', pas ? cx + 3 : cx - 2, cy + 13, 2, 2);
      // la bouteille d'eau
      F('#8ad0ff', -27, -46, 6, 13); F('#cfeeff', -27, -46, 2, 13); F('#8a8e99', -25, -33, 2, 4);
      // les barreaux, le toit, l'étiquette « PA »
      for (let x = -30; x <= 30; x += 7.5) F('#c9ccd4', x, -52, 1.5, 40);
      F(R.b, -32, -55, 64, 4); F(R.c1, -32, -55, 64, 1.5); F(R.k1, -10, -58, 20, 3);
      F('#ffd83a', -22, -30, 18, 14); F('#b88a10', -22, -18, 18, 2);
      lettres(g, 'PA', -13, -28, '#1a1a20');
      break;
    }
    case 'astrolabe_targon': {
      // la colonne d'étoiles, les anneaux d'or qui tournent autour d'un cœur céleste
      F(R.k1, -18, -8, 36, 8); F('#ffd83a', -18, -10, 36, 2);
      F(R.b, -8, -38, 16, 28); F(R.c1, -8, -38, 3, 28); F(R.k1, 4, -38, 4, 28);
      for (const [x, y] of [[-2, -30], [2, -22], [-3, -16]]) F(R.c2, x, y, 1.5, 1.5);
      F(R.k1, -14, -42, 28, 4); F('#ffd83a', -14, -42, 28, 2);
      const cy = -58;
      g.fillStyle = alphaDe(R.c2, .4); g.beginPath(); g.arc(0, cy, 10 + Math.sin(t * 3) * 1.5, 0, TAU); g.fill();
      rond(g, '#fff6c8', 0, cy, 5); rond(g, '#ffffff', -1, cy - 1, 2);
      g.strokeStyle = '#e8b830'; g.lineWidth = 2.5;
      g.beginPath(); g.ellipse(0, cy, 20, 6, Math.sin(t * .5) * .4, 0, TAU); g.stroke();
      g.beginPath(); g.ellipse(0, cy, Math.abs(Math.cos(t * .9)) * 17 + 1, 18, 0, 0, TAU); g.stroke();
      g.strokeStyle = '#b88a10'; g.lineWidth = 2;
      g.beginPath(); g.ellipse(0, cy, 14, Math.abs(Math.sin(t * .7)) * 12 + 1, .5, 0, TAU); g.stroke();
      F('#e8b830', -2, cy + 18, 4, 4);
      for (let i = 0; i < 5; i++) {
        const a = t * .4 + i * TAU / 5, x = Math.cos(a) * 22, y = cy + Math.sin(a) * 9;
        if (Math.sin(t * 4 + i * 2) > -.3) { F(R.c2, x - 2, y, 5, 1.5); F(R.c2, x, y - 2, 1.5, 5); }
      }
      break;
    }
    default:
      F(R.b, -w / 2, -h, w, h);
  }
  g.restore();
}

// ---- Le rendu en pixels (2 unités du monde = 1 pixel), avec un contour d'encre ----
// Le moteur ne sait peindre en pixels que dans le premier écran (960 de large) : le
// vaisseau en fait trois, on a donc notre propre brouillon, à la taille de l'objet.
const T1 = document.createElement('canvas'), G1 = T1.getContext('2d', { willReadFrequently: true });
const T2 = document.createElement('canvas'), G2 = T2.getContext('2d');
function agrandir(lw, lh) {
  if (T1.width < lw || T1.height < lh) {
    T1.width = T2.width = Math.max(T1.width, lw); T1.height = T2.height = Math.max(T1.height, lh);
  }
}
// x0, y0, w, h : la zone du monde ; fn(g) dessine en coordonnées du monde
function enPixels(g, x0, y0, w, h, fn, { contour = true, alpha = 1, teinte = null, sy = 1, net = true } = {}) {
  x0 = Math.floor(x0 / 2) * 2; y0 = Math.floor(y0 / 2) * 2;
  const lw = Math.ceil(w / 2) + 4, lh = Math.ceil(h / 2) + 4;
  agrandir(lw, lh);
  G1.setTransform(1, 0, 0, 1, 0, 0); G1.clearRect(0, 0, lw, lh);
  G1.setTransform(.5, 0, 0, .5, -x0 / 2 + 2, -y0 / 2 + 2);
  fn(G1);
  G1.setTransform(1, 0, 0, 1, 0, 0);
  // pas de bords flous : un pixel est là ou n'y est pas
  if (net) {
    const im = G1.getImageData(0, 0, lw, lh), d = im.data;
    for (let i = 3; i < d.length; i += 4) if (d[i] < 56) d[i] = 0; else if (d[i] > 200) d[i] = 255;
    G1.putImageData(im, 0, 0);
  }
  G2.setTransform(1, 0, 0, 1, 0, 0); G2.globalCompositeOperation = 'source-over'; G2.globalAlpha = 1; G2.clearRect(0, 0, lw, lh);
  if (contour) {
    for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) G2.drawImage(T1, 0, 0, lw, lh, dx, dy, lw, lh);
    G2.globalCompositeOperation = 'source-in'; G2.fillStyle = '#07060e'; G2.fillRect(0, 0, lw, lh);
    G2.globalCompositeOperation = 'source-over';
  }
  G2.drawImage(T1, 0, 0);
  if (teinte) { G2.globalCompositeOperation = 'source-atop'; G2.fillStyle = teinte; G2.fillRect(0, 0, lw, lh); G2.globalCompositeOperation = 'source-over'; }
  g.save(); g.imageSmoothingEnabled = false; g.globalAlpha *= alpha;
  const hh = lh * 2 * sy;
  g.drawImage(T2, 0, 0, lw, lh, x0 - 4, y0 - 4 + (lh * 2 - hh) / 2, lw * 2, hh);
  g.restore();
}

// La boîte d'un meuble dans le monde : { x0, y0, w, h }
export function boiteMeuble(m) {
  const d = OBJETS[m.id]; if (!d) return { x0: m.x - 10, y0: m.y - 10, w: 20, h: 20 };
  const [w, h] = d.taille;
  return m.id === 'tapis' ? { x0: m.x - w / 2, y0: m.y - h / 2, w, h } : { x0: m.x - w / 2, y0: m.y - h, w, h };
}
// o : { alpha, teinte } (fantôme pendant qu'on le déplace, rouge si la place est prise)
export function peindreMeuble(g, m, t, o = {}) {
  const b = boiteMeuble(m), r = OMBRES[m.id] ? (OMBRES[m.id] < 1 ? b.w * OMBRES[m.id] : OMBRES[m.id]) : 0, mg = 8;
  const x0 = Math.min(b.x0, m.x - r) - mg, x1 = Math.max(b.x0 + b.w, m.x + r) + mg;
  const y0 = b.y0 - mg, y1 = Math.max(b.y0 + b.h, m.y + 8) + mg;
  // l'ombre sans contour, puis le meuble avec
  if (r) enPixels(g, x0, y0, x1 - x0, y1 - y0, v => dessinerMeuble(v, m, t, 1), { contour: false, alpha: o.alpha, net: false });
  const brille = m.id === 'neon_disque';
  enPixels(g, x0, y0, x1 - x0, y1 - y0, v => dessinerMeuble(v, m, t, 2), { contour: !brille, alpha: o.alpha, teinte: o.teinte });
}

// ---- Les TEXTES de la déco --------------------------------------------------------
// tx : { texte, style: 'neon' | 'peint' | 'pixel', taille: 1..4, couleur, x, y }
// (x, y) = le centre. Au-dessus de y 298 il est au mur, en dessous il est au sol
// (on le couche : il s'écrase en hauteur, comme un marquage).
export const STYLES_TEXTE = { neon: 'NÉON', peint: 'PEINT', pixel: 'PIXEL' };
export const TAILLES_TEXTE = ['P', 'M', 'G', 'XL'];
export const SOL_TEXTE = 298;
export const auSol = tx => tx.y > SOL_TEXTE;
// quelques signes que la police 3×5 du jeu n'a pas
const EXTRA = { '?': '110001010000010', ',': '000000000010100', '(': '010100100100010', ')': '010001001001010', '*': '000101010101000',
  '#': '101111101111101', '=': '000111000111000', '"': '101101000000000', '<': '001010100010001', '>': '100010001010100', '_': '000000000000111',
  '♥': '000101111111010', '&': '010101010101011', '%': '101001010100101', '$': '011110010011110', '@': '010101111100011' };
function points(texte, f) {
  let x = 0;
  for (const ch of [...String(texte)]) {
    const e = EXTRA[ch];
    if (e) { for (let i = 0; i < 15; i++) if (e[i] === '1') f(x + (i % 3), (i / 3) | 0); x += 4; continue; }
    x += glyphes3x5(ch, (gx, gy) => f(x + gx, gy)) + 1;
  }
  return Math.max(0, x - 1);
}
const CACHE_TEXTES = new Map();
function hache(s) { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; }
// la toile du texte, en pixels bas (1 = 2 unités du monde)
function toileTexte(texte, style, taille, couleur, eteint = false) {
  const cle = [texte, style, taille, couleur, eteint].join('|');
  let c = CACHE_TEXTES.get(cle);
  if (c) return c;
  const R = rampe(couleur), s = borne(taille | 0, 1, 4);
  c = document.createElement('canvas');
  const g = c.getContext('2d');
  if (style === 'peint') {
    const fs = [9, 12, 16, 22][s - 1];
    g.font = `${fs}px "Archivo Black"`;
    const lw = Math.ceil(g.measureText(texte || ' ').width) + 8, lh = Math.ceil(fs * 1.6) + 6;
    c.width = lw; c.height = lh;
    g.font = `${fs}px "Archivo Black"`; g.textBaseline = 'alphabetic'; g.textAlign = 'left';
    const yb = Math.round(fs * 1.05) + 2;
    g.fillStyle = R.b; g.fillText(texte, 3, yb);
    // on rend les bords nets
    const im = g.getImageData(0, 0, lw, lh), d = im.data;
    for (let i = 3; i < d.length; i += 4) d[i] = d[i] < 110 ? 0 : 255;
    g.putImageData(im, 0, 0);
    // la peinture a coulé un peu, ici et là, sous les lettres
    let r = hache(texte);
    const al = (x, y) => x >= 0 && y >= 0 && x < lw && y < lh && d[(y * lw + x) * 4 + 3] > 0;
    for (let x = 3; x < lw - 3; x++) {
      let y = yb; while (y > 0 && !al(x, y)) y--;
      if (y < yb - 3) continue;
      r = Math.imul(r ^ (r >>> 13), 1274126177) >>> 0;
      if (r % 9) continue;
      const n = 2 + (r >>> 8) % Math.max(2, Math.round(fs / 4));
      g.fillStyle = R.b; g.fillRect(x, y + 1, 1, n); g.fillStyle = R.k1; g.fillRect(x, y + n, 1, 1);
    }
    // un coup de pinceau plus clair en haut des lettres
    g.globalCompositeOperation = 'source-atop';
    g.fillStyle = R.c1; for (let y = 0; y < yb - fs * .55; y += 3) g.fillRect(0, y, lw, 1);
    g.fillStyle = R.k1; g.fillRect(0, yb - 2, lw, 2);
    g.globalCompositeOperation = 'source-over';
  } else {
    const pts = [];
    const larg = points(texte, (x, y) => pts.push([x, y]));
    const m = style === 'neon' ? s + 2 : 2;
    c.width = Math.max(4, larg * s + m * 2); c.height = 5 * s + m * 2;
    const rect = (dil, col) => { g.fillStyle = col; for (const [x, y] of pts) g.fillRect(m + x * s - dil, m + y * s - dil, s + dil * 2, s + dil * 2); };
    if (style === 'neon') {
      // halo, tube, cœur clair ; éteint : le tube gris d'un néon qui grésille
      if (eteint) { rect(1, '#0a0612'); rect(0, R.k0); }
      else {
        g.globalAlpha = .28; rect(s + 1, R.b); g.globalAlpha = 1;
        rect(1, '#0a0612'); rect(s > 1 ? 1 : 0, s > 1 ? R.k0 : R.b); rect(0, R.b);
        // le cœur clair, continu le long du tube (il rejoint les points voisins)
        if (s > 2) {
          const a = new Set(pts.map(([x, y]) => x + ',' + y));
          g.fillStyle = R.c2;
          for (const [x, y] of pts) g.fillRect(m + x * s + 1, m + y * s + 1, s - 2 + (a.has((x + 1) + ',' + y) ? 2 : 0), s - 2 + (a.has(x + ',' + (y + 1)) ? 2 : 0));
        }
      }
    } else {
      // pixel : deux tons (clair en haut, sombre en bas) et un contour d'encre
      rect(1, '#0a0612');
      g.fillStyle = '#0a0612'; for (const [x, y] of pts) g.fillRect(m + x * s + 1, m + y * s + 1, s, s);
      for (const [x, y] of pts) { g.fillStyle = y < 2 ? R.c1 : y < 3 ? R.b : R.k1; g.fillRect(m + x * s, m + y * s, s, s); }
    }
  }
  if (CACHE_TEXTES.size > 300) CACHE_TEXTES.clear();
  CACHE_TEXTES.set(cle, c);
  return c;
}
const texteAffiche = tx => (tx.style === 'peint' ? String(tx.texte || '') : String(tx.texte || '').toUpperCase()).trim() || '…';
// la boîte d'un texte dans le monde
export function boiteTexte(tx) {
  const c = toileTexte(texteAffiche(tx), tx.style, tx.taille, tx.couleur);
  const w = c.width * 2, h = c.height * 2 * (auSol(tx) ? .6 : 1);
  return { x0: tx.x - w / 2, y0: tx.y - h / 2, w, h };
}
export function peindreTexte(g, tx, t, o = {}) {
  // un néon grésille de temps en temps (chacun à son rythme)
  const ph = (hache(tx.uid || tx.texte || '') % 997) / 97;
  const eteint = tx.style === 'neon' && Math.sin(t * 1.7 + ph) > .985 && Math.sin(t * 40) > 0;
  const c = toileTexte(texteAffiche(tx), tx.style, tx.taille, tx.couleur, eteint);
  const sy = auSol(tx) ? .6 : 1, w = c.width * 2, h = c.height * 2 * sy;
  const x0 = Math.round((tx.x - w / 2) / 2) * 2, y0 = Math.round((tx.y - h / 2) / 2) * 2;
  g.save(); g.imageSmoothingEnabled = false; g.globalAlpha *= (o.alpha ?? 1) * (auSol(tx) ? .92 : 1);
  g.drawImage(c, x0, y0, w, h);
  g.restore();
  if (o.teinte) { g.save(); g.globalAlpha = .4; g.fillStyle = '#ff3040'; g.fillRect(x0, y0, w, h); g.restore(); }
}
// l'aperçu d'un style de texte (les cartes « + TEXTE » de la déco)
export function apercuTexte(style, couleur) {
  const c = toileTexte(style === 'peint' ? 'Abc' : 'ABC', style, 3, couleur);
  const n = document.createElement('canvas'); n.width = c.width; n.height = c.height; n.getContext('2d').drawImage(c, 0, 0);
  return n;
}

// ---- Les icônes de l'inventaire : l'armure portée par le héros, le meuble, le bonus ----
const ICONES = new Map();
const EMOJI_BONUS = { sante: '❤️', vitesse: '💨', attaque: '💥', cadence: '⚡', portee: '🎯', defense: '🛡', recuperation: '✚', precision: '◎' };
export function iconeObjet(id, coul) {
  const d = OBJETS[id];
  const cle = id + (coul || '');
  let c = ICONES.get(cle);
  if (!c) {
    c = document.createElement('canvas');
    if (d.type === 'armure') {
      const a = { ...APPARENCE_DEFAUT, cheveux: ['court', '#5a3a22', null], armure: [[d.piece[1], d.piece[2], d.piece[3]]] };
      const im = apercu(a);
      // cadré sur l'emplacement
      const zone = { tete: [16, 0, 32], torse: [14, 26, 36], epaules: [14, 24, 36], mains: [10, 36, 40], jambes: [14, 44, 36], pieds: [14, 50, 36] }[d.emplacement];
      c.width = c.height = zone[2];
      c.getContext('2d').drawImage(im, zone[0], zone[1], zone[2], zone[2], 0, 0, zone[2], zone[2]);
    } else if (d.type === 'meuble') {
      const [w, h] = d.taille, s = 1.4;
      c.width = Math.round((Math.max(w, h) + 16) * s); c.height = c.width;
      const g = c.getContext('2d'); g.scale(s, s);
      dessinerMeuble(g, { id, x: c.width / s / 2, y: c.height / s / 2 + (id === 'tapis' ? 0 : h / 2), rot: 1, coul }, 0);
    } else {
      c.width = c.height = 64;
      const g = c.getContext('2d');
      g.fillStyle = RARETES[d.rarete].couleur; g.beginPath(); g.arc(32, 32, 28, 0, TAU); g.fill();
      g.font = '32px system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(d.reinit ? '↺' : d.emoji || EMOJI_BONUS[Object.keys(d.stats)[0]] || '★', 32, 34);
    }
    if (ICONES.size > 200) ICONES.clear();
    ICONES.set(cle, c);
  }
  const n = document.createElement('canvas'); n.width = c.width; n.height = c.height; n.getContext('2d').drawImage(c, 0, 0);
  return n;
}

// ---- L'icône d'une caisse (l'écran de la machine à caisses) ----------------------
// Une caisse en pixels, de la couleur de la caisse, marquée selon son monde :
// des clous d'or (Aeropolis), des gouttes de pluie (Ch'Nord), des rayures de
// fête foraine (lapins), un ruban « danger » (Projet Alphonse).
export function iconeCaisse(couleur, monde) {
  const c = document.createElement('canvas');
  c.width = 40; c.height = 36;
  const g = c.getContext('2d'), R = rampe(couleur);
  const F = (col, x, y, w, h) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  F('#07060e', 3, 7, 34, 28);
  F(R.b, 4, 8, 32, 26); F(R.k1, 4, 26, 32, 8); F(R.c1, 4, 8, 32, 2);
  F(R.k0, 4, 17, 32, 2);
  F('#07060e', 2, 3, 36, 7); F(R.c1, 3, 4, 34, 5); F(R.c2, 3, 4, 34, 1);
  if (monde === 'nord') { for (const [x, y] of [[8, 12], [28, 22], [15, 28], [31, 12]]) F('#cfe6ff', x, y, 1, 3); }
  else if (monde === 'lapins') { for (let x = 6; x < 36; x += 6) F('#f2f2f4', x, 20, 3, 6); }
  else if (monde === 'alphonse') { for (let x = 4; x < 36; x += 4) F((x / 4) % 2 ? '#ffd83a' : '#1a1a20', x, 20, 4, 3); }
  else { for (const [x, y] of [[6, 11], [32, 11], [6, 30], [32, 30]]) F('#ffd83a', x, y, 2, 2); }
  F('#07060e', 17, 9, 6, 6); F('#ffd83a', 18, 10, 4, 4); F('#fff6c8', 18, 10, 2, 1);
  return c;
}
