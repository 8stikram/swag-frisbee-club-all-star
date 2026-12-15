// ---------------------------------------------------------------------------
// LES MEUBLES DU VAISSEAU (dessinés au canvas, en aplats ombrés comme le jeu)
// et les icônes des objets de l'inventaire.
// ---------------------------------------------------------------------------
import { OBJETS, RARETES } from './donnees/objets.js';
import { apercu } from './creation.js';
import { APPARENCE_DEFAUT } from './heros-hd.js';

const TAU = Math.PI * 2;
function ombre(g, x, y, rx) { g.fillStyle = 'rgba(20,40,80,.22)'; g.beginPath(); g.ellipse(x, y, rx, rx * .22, 0, 0, TAU); g.fill(); }

// (x, y) = le milieu du pied du meuble ; rot = 1 ou -1 (retourné)
export function dessinerMeuble(g, m, t = 0) {
  const d = OBJETS[m.id];
  if (!d) return;
  const [w, h] = d.taille;
  g.save(); g.translate(m.x, m.y); if (m.rot < 0) g.scale(-1, 1);
  const c = m.coul;
  switch (m.id) {
    case 'canape':
      ombre(g, 0, 0, w * .55);
      g.fillStyle = c || '#2a3a6a'; g.beginPath(); g.roundRect(-w / 2, -h, w, h - 4, 8); g.fill();
      g.fillStyle = '#3a4e8a'; g.beginPath(); g.roundRect(-w / 2 + 8, -h * .6, w - 16, h * .4, 6); g.fill();
      g.fillStyle = '#4a62a8'; g.fillRect(-w / 2 + 12, -h * .58, w / 2 - 16, 8); g.fillRect(4, -h * .58, w / 2 - 16, 8);
      g.fillStyle = '#35e0ff'; g.fillRect(-w / 2, -6, w, 2);
      break;
    case 'table_basse':
      ombre(g, 0, 0, w * .5);
      g.fillStyle = 'rgba(160,220,255,.5)'; g.fillRect(-w / 2, -h, w, 10);
      g.fillStyle = '#c9ccd4'; g.fillRect(-w / 2 + 4, -h + 10, 4, h - 10); g.fillRect(w / 2 - 8, -h + 10, 4, h - 10);
      break;
    case 'plante': {
      ombre(g, 0, 0, 18);
      g.fillStyle = '#f4f4f6'; g.beginPath(); g.moveTo(-12, -22); g.lineTo(12, -22); g.lineTo(9, 0); g.lineTo(-9, 0); g.fill();
      for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i - 3) * .35; g.strokeStyle = i % 2 ? '#2f8a4a' : '#3fae5a'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, -22); g.lineTo(Math.cos(a) * 26, -22 + Math.sin(a) * 26); g.stroke(); }
      break;
    }
    case 'tableau':
      g.fillStyle = '#c8a040'; g.fillRect(-w / 2, -h, w, h);
      g.fillStyle = '#1a0d3a'; g.fillRect(-w / 2 + 4, -h + 4, w - 8, h - 8);
      g.fillStyle = '#f2698c'; g.fillRect(-w / 2 + 10, -14, 10, 10); g.fillStyle = '#35e0ff'; g.fillRect(-4, -24, 8, 20); g.fillStyle = '#ffd86a'; g.fillRect(10, -18, 12, 14);
      break;
    case 'neon_disque': {
      const on = Math.sin(t * 4) > -.8;
      g.save(); g.shadowColor = '#f2698c'; g.shadowBlur = on ? 14 : 0; g.strokeStyle = on ? '#f2698c' : '#6a2a3a'; g.lineWidth = 4;
      g.beginPath(); g.ellipse(0, -h / 2, w / 2 - 6, h / 2 - 8, 0, 0, TAU); g.stroke(); g.beginPath(); g.ellipse(0, -h / 2, 8, 5, 0, 0, TAU); g.stroke(); g.restore();
      break;
    }
    case 'poster':
      g.fillStyle = '#111318'; g.fillRect(-w / 2, -h, w, h);
      g.fillStyle = '#ffd83a'; g.fillRect(-w / 2 + 3, -h + 3, w - 6, h - 6);
      g.fillStyle = '#111318'; g.font = '8px "Archivo Black"'; g.textAlign = 'center'; g.fillText('SWAG', 0, -h + 18); g.fillText('FRISBEE', 0, -h + 28); g.fillText('CLUB', 0, -h + 38);
      break;
    case 'tapis':
      g.fillStyle = c || '#b45cff'; g.globalAlpha = .7; g.beginPath(); g.ellipse(0, 0, w / 2, h / 2, 0, 0, TAU); g.fill();
      g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.ellipse(0, 0, w / 2 - 8, h / 2 - 6, 0, 0, TAU); g.stroke(); g.globalAlpha = 1;
      break;
    case 'lampe': {
      ombre(g, 0, 0, 12);
      g.fillStyle = '#2a2a30'; g.fillRect(-8, -10, 16, 10); g.fillRect(-6, -h, 12, 8);
      g.fillStyle = '#ff5ab0'; g.globalAlpha = .8; g.fillRect(-7, -h + 8, 14, h - 18); g.globalAlpha = 1;
      g.fillStyle = '#ffd83a'; for (let i = 0; i < 3; i++) { const y = -12 - ((t * 14 + i * 11) % (h - 22)); g.beginPath(); g.arc(Math.sin(t + i) * 2, y, 3, 0, TAU); g.fill(); }
      break;
    }
    case 'borne': {
      ombre(g, 0, 0, 24);
      g.fillStyle = '#2a1a4a'; g.fillRect(-w / 2, -h, w, h);
      g.fillStyle = '#111'; g.fillRect(-w / 2 + 5, -h + 10, w - 10, 26);
      g.fillStyle = ['#35e0ff', '#f2698c', '#5df08a'][Math.floor(t * 3) % 3]; g.fillRect(-w / 2 + 8, -h + 13, w - 16, 20);
      g.fillStyle = '#ffd83a'; g.fillRect(-w / 2, -h, w, 6);
      g.fillStyle = '#e5384f'; g.beginPath(); g.arc(-6, -h + 46, 4, 0, TAU); g.fill(); g.fillStyle = '#35e0ff'; g.beginPath(); g.arc(6, -h + 46, 4, 0, TAU); g.fill();
      break;
    }
    case 'aquarium': {
      ombre(g, 0, 0, w * .5);
      g.fillStyle = '#2a2a30'; g.fillRect(-w / 2, -14, w, 14);
      g.fillStyle = 'rgba(53,160,255,.45)'; g.fillRect(-w / 2, -h, w, h - 14);
      g.strokeStyle = '#cfe6f6'; g.lineWidth = 2; g.strokeRect(-w / 2, -h, w, h - 14);
      for (let i = 0; i < 3; i++) { const x = Math.sin(t * .8 + i * 2) * (w / 2 - 12), y = -h + 12 + i * 10; g.fillStyle = ['#ff8c1a', '#ffd83a', '#f2698c'][i]; g.beginPath(); g.ellipse(x, y, 5, 3, 0, 0, TAU); g.fill(); }
      break;
    }
    case 'trophee':
      ombre(g, 0, 0, 14);
      g.fillStyle = '#5a4410'; g.fillRect(-12, -10, 24, 10);
      g.fillStyle = '#ffd83a'; g.fillRect(-3, -26, 6, 16); g.beginPath(); g.ellipse(0, -36, 14, 8, 0, 0, TAU); g.fill();
      g.fillStyle = '#fff6c8'; g.beginPath(); g.ellipse(-4, -38, 5, 2, 0, 0, TAU); g.fill();
      break;
    case 'juke_box':
      ombre(g, 0, 0, 24);
      g.fillStyle = '#c8302a'; g.beginPath(); g.roundRect(-w / 2, -h, w, h, [20, 20, 4, 4]); g.fill();
      g.fillStyle = '#ffd83a'; g.beginPath(); g.arc(0, -h + 22, 14, Math.PI, 0); g.fill();
      for (let i = 0; i < 4; i++) { g.fillStyle = `hsl(${(t * 120 + i * 60) % 360},90%,60%)`; g.fillRect(-w / 2 + 6 + i * 9, -h + 38, 6, 18); }
      break;
    default:
      g.fillStyle = '#c9ccd4'; g.fillRect(-w / 2, -h, w, h);
  }
  g.restore();
}

// Les icônes de l'inventaire : l'armure portée par le héros, le meuble, le bonus
const ICONES = new Map();
const EMOJI_BONUS = { sante: '❤️', vitesse: '💨', attaque: '💥', cadence: '⚡', portee: '🎯', defense: '🛡', recuperation: '✚', precision: '◎' };
export function iconeObjet(id) {
  const d = OBJETS[id];
  let c = ICONES.get(id);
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
      dessinerMeuble(g, { id, x: c.width / s / 2, y: c.height / s / 2 + (d.sol ? 0 : h / 2), rot: 1 }, 0);
    } else {
      c.width = c.height = 64;
      const g = c.getContext('2d');
      g.fillStyle = RARETES[d.rarete].couleur; g.beginPath(); g.arc(32, 32, 28, 0, TAU); g.fill();
      g.font = '32px system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(d.reinit ? '↺' : EMOJI_BONUS[Object.keys(d.stats)[0]] || '★', 32, 34);
    }
    ICONES.set(id, c);
  }
  const n = document.createElement('canvas'); n.width = c.width; n.height = c.height; n.getContext('2d').drawImage(c, 0, 0);
  return n;
}
