// ---------------------------------------------------------------------------
// LA TRIADE à l'écran (la mécanique est dans game/triade.js) : le relais
// (le sortant file hors champ, le bandeau qui traverse l'écran), l'onde rose
// du rot de Bulldozer, le lasso d'Alberto, la gale d'Édouard sur l'adversaire
// et les « Zzz » de Marco. Rien ici ne touche au jeu.
// ---------------------------------------------------------------------------
import { CHARS } from '../data/characters.js';
import { imageHD, poserImageHD, portraitHD, mainHD } from './hd/persos-hd.js';
import { TR } from '../game/triade.js';
import { CATCH_RADIUS } from '../core/constants.js';

const SCALE = 1.6;   // celui de render.js
const TAU = Math.PI * 2;

// Un membre en pied, pieds en (x, y) : le dessin HD s'il existe, sinon le 16×20.
function membreEnPied(ctx, ck, x, y, face, nom = 'course', t = 0) {
  let im = null;
  try { im = imageHD(ck, nom, t) || imageHD(ck, 'attente', 0); } catch (e) { im = null; }
  if (im) { poserImageHD(ctx, im, x, y, im.K || 1, face); return; }
  const c = CHARS[ck];
  const img = c && c.frames && (c.frames.run1 || c.frames.idle);
  if (!img) return;
  ctx.save();
  ctx.translate(x, y);
  if (face < 0) ctx.scale(-1, 1);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(img, -24 * SCALE, -60 * SCALE, 48 * SCALE, 60 * SCALE);
  ctx.restore();
}

export function dessinerTriadeMonde(ctx, G) {
  const T = G.triade;
  const now = performance.now() / 1000;
  for (const p of [G.p1, G.p2]) {
    if (!p) continue;
    // La gale : des griffures vertes qui sautillent autour de lui
    if (p.gale > 0) {
      ctx.save();
      ctx.strokeStyle = '#7bff4a'; ctx.lineWidth = 2; ctx.lineCap = 'round';
      ctx.globalAlpha = Math.min(1, p.gale * 2) * .9;
      for (let i = 0; i < 3; i++) {
        const a = now * 7 + i * 2.1, r = 20 + Math.sin(now * 13 + i) * 4;
        const x = p.x + Math.cos(a) * r, y = p.y - 26 + Math.sin(a) * r * .8;
        ctx.beginPath();
        ctx.moveTo(x - 4, y - 3); ctx.lineTo(x, y + 1); ctx.lineTo(x + 4, y - 3);
        ctx.stroke();
      }
      ctx.restore();
    }
    if (!p.slot) continue;
    // Marco s'assoupit : des Z qui montent
    if (p.ck && p.ck.startsWith('marco') && p.zzzT > 1.6) {
      ctx.save();
      ctx.font = 'bold 12px "Archivo Black", system-ui, sans-serif';
      ctx.textAlign = 'center';
      for (let i = 0; i < 3; i++) {
        const k = ((now * .6 + i / 3) % 1);
        ctx.globalAlpha = Math.sin(k * Math.PI) * Math.min(1, p.zzzT - 1.6);
        ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#1a2030'; ctx.lineWidth = 3;
        const x = p.x + p.face * (10 + k * 16), y = p.y - 80 - k * 26;
        ctx.font = `bold ${10 + k * 8 | 0}px "Archivo Black", system-ui, sans-serif`;
        ctx.strokeText('Z', x, y); ctx.fillText('Z', x, y);
      }
      ctx.restore();
    }
    // Le lasso armé : une boucle qui tourne au-dessus d'Alberto
    if (p.lassoT > 0 && p.lasso === 'pret') {
      ctx.save();
      ctx.strokeStyle = '#c8935a'; ctx.lineWidth = 2;
      ctx.globalAlpha = Math.min(1, p.lassoT);
      const cx = p.x, cy = p.y - 88, a = now * 9;
      ctx.beginPath(); ctx.ellipse(cx + Math.cos(a) * 5, cy, 16, 5, 0, 0, TAU); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(p.x + p.face * 8, p.y - 40); ctx.lineTo(cx + Math.cos(a) * 5 + 16 * Math.cos(a), cy + 5 * Math.sin(a)); ctx.stroke();
      // la zone d'attrapé élargie, discrète
      ctx.globalAlpha = .18 + .08 * Math.sin(now * 6);
      ctx.strokeStyle = '#ff8ad0'; ctx.setLineDash([6, 6]);
      ctx.beginPath(); ctx.arc(p.x, p.y, p.char.catchR * CATCH_RADIUS * TR.lassoRayon, 0, TAU); ctx.stroke();
      ctx.restore();
    }
  }
  if (!T) return;
  for (const f of T.fx) {
    if (f.type === 'sortie') {
      // Le sortant détale vers son but et s'efface
      const k = Math.min(1, f.t / f.dur);
      ctx.save();
      ctx.globalAlpha = (1 - k) * .85;
      membreEnPied(ctx, f.ck, f.x + f.dir * k * 150, f.y + 30 * SCALE, f.dir, 'course', k);
      ctx.restore();
    } else if (f.type === 'entree') {
      // L'entrant atterrit dans un anneau à sa couleur
      const k = Math.min(1, f.t / f.dur), p = f.owner;
      ctx.save();
      ctx.globalAlpha = 1 - k;
      ctx.strokeStyle = f.couleur; ctx.lineWidth = 5 * (1 - k) + 1;
      ctx.beginPath(); ctx.ellipse(p.x, p.y + 20, 20 + k * 60, (20 + k * 60) * .35, 0, 0, TAU); ctx.stroke();
      ctx.fillStyle = f.couleur; ctx.globalAlpha = (1 - k) * .35;
      ctx.fillRect(p.x - 26, p.y - 900, 52, 920);
      ctx.restore();
    } else if (f.type === 'rot') {
      // Le rot de Bulldozer : trois cercles roses qui s'élargissent
      const r = f.t * TR.rotVitesse;
      ctx.save();
      for (let i = 0; i < 3; i++) {
        const ri = r - i * 34;
        if (ri <= 4) continue;
        ctx.globalAlpha = Math.max(0, 1 - ri / TR.rotPortee) * (.8 - i * .2);
        ctx.strokeStyle = i === 0 ? '#ff8ad0' : '#ffc2e6'; ctx.lineWidth = 7 - i * 2;
        ctx.beginPath(); ctx.ellipse(f.x, f.y, ri, ri * .62, 0, 0, TAU); ctx.stroke();
      }
      // le petit hamster qui rote, au départ
      if (f.t < .5) {
        ctx.globalAlpha = 1 - f.t / .5;
        ctx.font = 'bold 13px "Archivo Black", system-ui, sans-serif'; ctx.textAlign = 'center';
        ctx.fillStyle = '#ff8ad0'; ctx.strokeStyle = '#2a0f18'; ctx.lineWidth = 3;
        ctx.strokeText('BUUURP', f.x, f.y - 30 - f.t * 40); ctx.fillText('BUUURP', f.x, f.y - 30 - f.t * 40);
      }
      ctx.restore();
    } else if (f.type === 'lasso') {
      // La corde tendue entre la main d'Alberto et le disque
      const p = f.owner, d = G.disc;
      if (!d || !d.free) continue;
      let m = null;
      try { m = mainHD(p, G); } catch (e) { m = null; }
      const hx = m ? m.x : p.x + p.face * 14, hy = m ? m.y : p.y - 20;
      ctx.save();
      ctx.strokeStyle = '#c8935a'; ctx.lineWidth = 2.5;
      const mx = (hx + d.x) / 2, my = (hy + d.y) / 2 - 18 * (1 - f.t / f.dur);
      ctx.beginPath(); ctx.moveTo(hx, hy); ctx.quadraticCurveTo(mx, my, d.x, d.y); ctx.stroke();
      ctx.beginPath(); ctx.arc(d.x, d.y, 15, 0, TAU); ctx.stroke();
      ctx.restore();
    }
  }
}

// Le bandeau du relais, en espace écran : il traverse en biais, le sortant
// d'un côté, l'entrant de l'autre, et le nom du truc qui arrive.
export function dessinerTriadeEcran(ctx, G, W, H) {
  const T = G.triade;
  const c = T && T.cutin;
  if (!c) return;
  const k = c.t / c.dur;
  // entrée rapide, tenue, sortie rapide
  const glisse = k < .18 ? 1 - k / .18 : k > .82 ? -(k - .82) / .18 : 0;
  const sens = c.side === 1 ? 1 : -1;
  const dx = glisse * W * sens;
  // au-dessus de l'annonce (G.banner), qui crie déjà le truc du membre
  const y = H * .17, h = 96;
  ctx.save();
  ctx.translate(dx, 0);
  // la bande
  ctx.beginPath();
  ctx.moveTo(-40, y + 14); ctx.lineTo(W + 40, y - 14); ctx.lineTo(W + 40, y - 14 + h); ctx.lineTo(-40, y + 14 + h); ctx.closePath();
  ctx.fillStyle = 'rgba(12,14,22,.88)'; ctx.fill();
  ctx.lineWidth = 4; ctx.strokeStyle = c.couleur; ctx.stroke();
  // rayures de vitesse
  ctx.save(); ctx.clip();
  ctx.globalAlpha = .25; ctx.fillStyle = c.couleur;
  for (let i = 0; i < 9; i++) {
    const xx = ((i * 137 + c.t * 1600) % (W + 200)) - 100;
    ctx.fillRect(xx, y + 6 + (i * 29) % (h - 12), 90, 3);
  }
  ctx.restore();
  // portraits : le sortant (terni) puis l'entrant (en grand)
  const portrait = (ck, x, taille, terne) => {
    let pc = null;
    try { pc = portraitHD(ck); } catch (e) { pc = null; }
    const src = pc || (CHARS[ck] && CHARS[ck].frames.idle);
    if (!src) return;
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    if (terne) { ctx.globalAlpha = .5; ctx.filter = 'grayscale(1)'; }
    ctx.drawImage(src, x, y + h - taille * 1.25 + 8, taille, taille * 1.25);
    ctx.restore();
  };
  const gauche = W * .5 - 300;
  portrait(c.de, gauche, 64, true);
  ctx.font = 'bold 30px "Archivo Black", system-ui, sans-serif';
  ctx.textAlign = 'center'; ctx.fillStyle = '#ffffff';
  ctx.fillText('▶', gauche + 100, y + h / 2 + 12);
  portrait(c.vers, gauche + 130, 92, false);
  const nom = (CHARS[c.vers] && CHARS[c.vers].short) || c.vers;
  ctx.textAlign = 'left';
  ctx.font = 'bold 13px "Archivo Black", system-ui, sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,.7)';
  ctx.fillText('LA TRIADE · RELAIS', gauche + 250, y + 30);
  ctx.font = 'bold 34px "Archivo Black", system-ui, sans-serif';
  ctx.fillStyle = c.couleur;
  ctx.fillText(nom, gauche + 250, y + 70);
  ctx.restore();
}
