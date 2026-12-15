// ---------------------------------------------------------------------------
// LA PHASE À LA PREMIÈRE PERSONNE DU TOIT (le prompt, 6.6).
//
// On voit par les yeux du héros : Don Kirkito au fond du toit, qui se déplace
// et se cache derrière des caisses. Il épaule (un laser rouge prévient), puis
// tire : il faut s'écarter (Q/D ou A/D) avant le coup. On vise à la souris, la
// trajectoire du disque est dessinée ; clic = lancer. Trois disques en tout :
// il faut le toucher à la TÊTE. Trois ratés (ou plus de vie) : c'est perdu.
// ---------------------------------------------------------------------------
import { Mouse } from '../game/state.js';
import { keys } from '../game/input.js';
import { getKey } from '../data/keymap.js';
import { sfx } from '../audio/audio.js';
import { drawSkinDisc, getSkinId } from '../data/skins.js';

const W = 960, H = 600, TAU = Math.PI * 2;
const ECHELLE = 3.4;                 // un pixel du 64×80 de Kirkito à l'écran
const SOL = 470;                     // ses pieds

export function phaseFPS(Hk, difficulte = 1) {
  return new Promise(resolve => {
    const S = {
      t: 0, fini: false, essais: 3, vie: 3, dec: 0, decV: 0,
      // Kirkito : sa position (0..W), où il va, s'il est caché
      k: { x: 480, cible: 640, etat: 'marche', t: 0, cache: 0, vise: 0, tir: null, touche: 0 },
      disque: null, msg: 'VISE LA TÊTE · CLIC POUR LANCER · Q/D POUR ESQUIVER', msgT: 3.5,
      balles: [], flash: 0, rouge: 0, secousse: 0,
      caisses: [{ x: 230, w: 150, h: 110 }, { x: 520, w: 170, h: 120 }, { x: 790, w: 140, h: 100 }],
    };
    let resultat = null;

    function teteDe() {
      // sa tête dans le dessin 64×80 : x 20-44, y 2-30 ; elle suit la respiration
      const x0 = S.k.x - 32 * ECHELLE, y0 = SOL - 80 * ECHELLE;
      return { x: x0 + 20 * ECHELLE, y: y0 + 2 * ECHELLE, w: 26 * ECHELLE, h: 28 * ECHELLE };
    }
    function cacheDerriere() {
      // caché si une caisse le couvre (on voit alors sa tête dépasser, ou rien)
      return S.k.cache > .5;
    }

    function maj(dt) {
      S.t += dt;
      S.msgT -= dt; S.flash = Math.max(0, S.flash - dt * 3); S.rouge = Math.max(0, S.rouge - dt * 2); S.secousse = Math.max(0, S.secousse - dt * 30);
      // l'esquive : le héros se décale (l'écran glisse)
      let d = 0;
      if (keys.has(getKey('moveLeft')) || keys.has('ArrowLeft') || keys.has('KeyQ')) d -= 1;
      if (keys.has(getKey('moveRight')) || keys.has('ArrowRight') || keys.has('KeyD')) d += 1;
      S.decV += (d * 1.8 - S.decV) * Math.min(1, dt * 10);
      S.dec = Math.max(-1, Math.min(1, S.dec + S.decV * dt));
      if (!d) S.dec *= Math.pow(.25, dt);
      // Kirkito
      const k = S.k;
      k.t += dt; k.touche = Math.max(0, k.touche - dt);
      if (k.etat === 'marche') {
        const v = (S.t < 3 ? 170 : 260) * difficulte, dx = k.cible - k.x;
        if (Math.abs(dx) < v * dt) {
          k.x = k.cible;
          // il s'arrête : caisse proche -> il se cache un moment, sinon il épaule
          const c = S.caisses.find(c => Math.abs(c.x - k.x) < c.w / 2);
          // les premières secondes, il se met en place sans tirer
          if (S.t < 3) { k.cible = k.x < 480 ? 700 : 260; }
          else if (c && Math.random() < .5) { k.etat = 'cache'; k.t = 0; }
          else { k.etat = 'vise'; k.t = 0; k.visee = S.dec; }
        } else k.x += Math.sign(dx) * v * dt;
        k.cache = Math.max(0, k.cache - dt * 4);
      } else if (k.etat === 'cache') {
        k.cache = Math.min(1, k.cache + dt * 5);
        if (k.t > 1.1 + Math.random() * .6) { k.etat = 'vise'; k.t = 0; }
      } else if (k.etat === 'vise') {
        k.cache = Math.max(0, k.cache - dt * 5);
        // il suit le héros du canon pendant la visée, puis le fige
        if (k.t < .55) k.visee = S.dec;
        if (k.t > .85 / difficulte) {
          S.balles.push({ x: k.visee, t: 0 });
          sfx('bigbounce'); S.flash = .5;
          k.etat = 'marche'; k.t = 0;
          let c; do { c = 120 + Math.random() * 720; } while (Math.abs(c - k.x) < 160);
          k.cible = c;
        }
      }
      // les balles : elles arrivent en 0,35 s ; touché si on ne s'est pas écarté
      for (const b of S.balles) {
        b.t += dt;
        if (b.t >= .35 && !b.fait) {
          b.fait = true;
          if (Math.abs(S.dec - b.x) < .42) { S.vie--; S.rouge = 1; S.secousse = 12; sfx('lose'); if (S.vie <= 0) finir(false, 'TU AS ÉTÉ TOUCHÉ TROIS FOIS'); }
          else { S.msg = 'ESQUIVÉ !'; S.msgT = .8; sfx('swish'); }
        }
      }
      S.balles = S.balles.filter(b => b.t < .6);
      // le disque lancé
      if (S.disque) {
        const D = S.disque;
        D.t += dt / .55;
        if (D.t >= 1 && !D.fait) {
          D.fait = true;
          const tt = teteDe();
          const x = D.cx + S.dec * 96, y = D.cy;      // l'écran glisse de -dec×96 sur la scène
          const dansTete = x >= tt.x && x <= tt.x + tt.w && y >= tt.y && y <= tt.y + tt.h;
          const protege = S.k.cache > .5 && y > SOL - 110;
          if (dansTete && !(S.k.cache > .8)) { S.k.touche = 1; sfx('perfect'); finir(true); }
          else {
            S.essais--;
            sfx(protege ? 'bounce' : 'deny');
            S.msg = S.essais > 0 ? (protege ? 'IL S\'EST CACHÉ !' : 'RATÉ ! ' + S.essais + ' DISQUE' + (S.essais > 1 ? 'S' : '') + ' RESTANT' + (S.essais > 1 ? 'S' : '')) : 'PLUS DE DISQUE…';
            S.msgT = 1.4;
            if (S.essais <= 0) finir(false, 'TROIS DISQUES RATÉS');
          }
        }
        if (D.t >= 1.3) S.disque = null;
      }
    }
    function finir(ok, pourquoi) {
      if (S.fini) return;
      S.fini = true;
      resultat = { ok, pourquoi };
      setTimeout(() => resolve(resultat), ok ? 1300 : 1500);
    }

    function dessiner(g) {
      const k = g.canvas.width / W;
      g.setTransform(k, 0, 0, k, 0, 0); g.imageSmoothingEnabled = false;
      g.save();
      if (S.secousse > .3) g.translate((Math.random() - .5) * S.secousse, (Math.random() - .5) * S.secousse);
      const ox = -S.dec * 160;          // le décalage de l'esquive (parallaxe)
      // le ciel et la ville
      const d = g.createLinearGradient(0, 0, 0, 340); d.addColorStop(0, '#06041a'); d.addColorStop(.6, '#3a1450'); d.addColorStop(1, '#5a1a4a');
      g.fillStyle = d; g.fillRect(0, 0, W, 340);
      g.save(); g.translate(ox * .25, 0);
      let r = 12345;
      const al = () => { r = (r * 16807) % 2147483647; return r / 2147483647; };
      for (let x = -120; x < W + 120;) {
        const w = 40 + al() * 70, h = 80 + al() * 180;
        g.fillStyle = '#140c28'; g.fillRect(x, 340 - h, w, h);
        for (let yy = 340 - h + 8; yy < 336; yy += 10) for (let xx = x + 5; xx < x + w - 5; xx += 9) if (al() < .4) { g.fillStyle = al() < .8 ? 'rgba(255,216,106,.6)' : 'rgba(53,224,255,.7)'; g.fillRect(xx, yy, 4, 5); }
        x += w + 4;
      }
      g.restore();
      // le sol du toit, en perspective
      g.fillStyle = '#2a2836'; g.fillRect(0, 330, W, H - 330);
      g.strokeStyle = 'rgba(255,255,255,.06)'; g.lineWidth = 2;
      for (let i = -8; i <= 8; i++) { g.beginPath(); g.moveTo(480 + i * 60 + ox * .6, 330); g.lineTo(480 + i * 260 + ox * 1.4, H); g.stroke(); }
      for (const y of [360, 400, 460, 540]) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
      g.save(); g.translate(ox * .6, 0);
      // Kirkito, derrière les caisses quand il s'y cache
      const kx = S.k;
      const nom = kx.etat === 'vise' ? 'charge' : kx.etat === 'marche' ? 'course_tenir' : 'attente';
      const n = Hk.D.images[nom].length;
      const idx = nom === 'charge' ? Math.min(n - 1, Math.floor(kx.t / .85 * n)) : Math.floor(S.t * 8) % n;
      const img = Hk.image(nom, idx);
      const plonge = kx.cache * 90;
      g.save();
      g.beginPath(); g.rect(-200, 0, W + 400, SOL - 4 + (kx.cache > 0 ? 0 : 200)); g.clip();
      g.translate(Math.round(kx.x), SOL + plonge);
      if (kx.touche > 0) { g.globalAlpha = .5 + .5 * Math.sin(S.t * 50); }
      const face = kx.etat === 'marche' ? Math.sign(kx.cible - kx.x) || -1 : -1;
      g.scale(face, 1);
      g.drawImage(img, -(Hk.OX + 32) * ECHELLE, -(Hk.OY + 80) * ECHELLE, img.width * ECHELLE, img.height * ECHELLE);
      g.restore();
      // le laser de visée
      if (kx.etat === 'vise') {
        const x0 = kx.x - 40, y0 = SOL - 50 * ECHELLE;
        const ty = H + 40;
        g.save(); g.globalAlpha = .4 + .5 * Math.min(1, kx.t / .8); g.strokeStyle = '#ff2a3a'; g.lineWidth = 2;
        g.beginPath(); g.moveTo(x0, y0); g.lineTo(480 - ox * .6 + (kx.visee) * 160, ty); g.stroke(); g.restore();
      }
      // les caisses du premier plan (devant lui)
      for (const c of S.caisses) {
        const x = c.x - c.w / 2, y = SOL - c.h + 10;
        g.fillStyle = 'rgba(0,0,10,.4)'; g.fillRect(x + 6, SOL + 6, c.w, 12);
        g.fillStyle = '#6a4a2a'; g.fillRect(x, y, c.w, c.h);
        g.fillStyle = '#5a3a20'; g.fillRect(x, y + c.h - 18, c.w, 18);
        g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = 4; g.strokeRect(x + 2, y + 2, c.w - 4, c.h - 4);
        g.beginPath(); g.moveTo(x + 6, y + 6); g.lineTo(x + c.w - 6, y + c.h - 6); g.moveTo(x + c.w - 6, y + 6); g.lineTo(x + 6, y + c.h - 6); g.stroke();
        g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(x, y, c.w, 6);
      }
      g.restore();
      // le disque en vol : il rapetisse en s'éloignant
      if (S.disque) {
        const D = S.disque, t = Math.min(1, D.t);
        const x = D.x0 + (D.cx - D.x0) * t, y = D.y0 + (D.cy - D.y0) * t - Math.sin(t * Math.PI) * 60;
        drawSkinDisc(g, x, y, 34 * (1 - t) + 10, getSkinId(), S.t * 20);
      }
      g.restore();
      // les balles qui arrivent : un éclair vers l'endroit visé
      for (const b of S.balles) if (b.t < .35) {
        const x = 480 + (b.x - S.dec) * 160 * 2;
        g.save(); g.globalAlpha = .9; g.fillStyle = '#ffd86a'; const s = 4 + b.t * 60;
        g.beginPath(); g.arc(x, 300 + b.t * 600, s, 0, TAU); g.fill(); g.restore();
      }
      if (S.flash > 0) { g.fillStyle = `rgba(255,230,160,${S.flash * .25})`; g.fillRect(0, 0, W, H); }
      if (S.rouge > 0) { const v = g.createRadialGradient(480, 300, 200, 480, 300, 600); v.addColorStop(0, 'rgba(255,0,0,0)'); v.addColorStop(1, `rgba(255,0,20,${S.rouge * .6})`); g.fillStyle = v; g.fillRect(0, 0, W, H); }
      // le bras du héros et le disque en main (en bas à droite)
      if (!S.disque && S.essais > 0 && !S.fini) {
        g.fillStyle = '#2a2a30'; g.beginPath(); g.moveTo(700, H); g.lineTo(760, 470); g.lineTo(820, 480); g.lineTo(800, H); g.fill();
        drawSkinDisc(g, 770, 470, 30, getSkinId(), 0);
        // la trajectoire visible
        g.save(); g.setLineDash([8, 10]); g.strokeStyle = 'rgba(53,224,255,.7)'; g.lineWidth = 3;
        g.beginPath(); g.moveTo(770, 470); g.quadraticCurveTo((770 + Mouse.x) / 2, Math.min(470, Mouse.y) - 80, Mouse.x, Mouse.y); g.stroke(); g.restore();
      }
      // le viseur
      g.save(); g.strokeStyle = '#35e0ff'; g.lineWidth = 2;
      g.beginPath(); g.arc(Mouse.x, Mouse.y, 14, 0, TAU); g.stroke();
      g.beginPath(); g.moveTo(Mouse.x - 22, Mouse.y); g.lineTo(Mouse.x - 8, Mouse.y); g.moveTo(Mouse.x + 8, Mouse.y); g.lineTo(Mouse.x + 22, Mouse.y);
      g.moveTo(Mouse.x, Mouse.y - 22); g.lineTo(Mouse.x, Mouse.y - 8); g.moveTo(Mouse.x, Mouse.y + 8); g.lineTo(Mouse.x, Mouse.y + 22); g.stroke(); g.restore();
      // l'interface : disques restants, vie, message
      for (let i = 0; i < 3; i++) { g.globalAlpha = i < S.essais ? 1 : .2; drawSkinDisc(g, 40 + i * 44, H - 40, 16, getSkinId(), 0); }
      g.globalAlpha = 1;
      for (let i = 0; i < 3; i++) { g.fillStyle = i < S.vie ? '#ff5340' : '#3a2030'; g.font = '26px system-ui'; g.fillText('❤', 30 + i * 34, 44); }
      if (S.msgT > 0) {
        g.font = '20px "Archivo Black", system-ui'; g.textAlign = 'center'; g.lineWidth = 5; g.strokeStyle = '#111318';
        g.strokeText(S.msg, 480, 110); g.fillStyle = '#fff'; g.fillText(S.msg, 480, 110); g.textAlign = 'left';
      }
      if (S.fini && resultat) {
        g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(0, 0, W, H);
        g.font = '54px "Archivo Black", system-ui'; g.textAlign = 'center'; g.lineWidth = 8; g.strokeStyle = '#111318';
        const t = resultat.ok ? 'EN PLEINE TÊTE !' : 'ÉCHEC';
        g.strokeText(t, 480, 300); g.fillStyle = resultat.ok ? '#ffd83a' : '#ff5340'; g.fillText(t, 480, 300);
        if (!resultat.ok) { g.font = '18px "Chakra Petch", system-ui'; g.fillStyle = '#fff'; g.fillText(resultat.pourquoi, 480, 340); }
        g.textAlign = 'left';
      }
    }

    function souris(e, bas) {
      if (!bas || e.button !== 0 || S.disque || S.fini || S.essais <= 0) return;
      // le point visé à l'écran ; à l'arrivée, on le ramène sur la scène
      S.disque = { t: 0, x0: 770, y0: 470, cx: Mouse.x, cy: Mouse.y };
      sfx('throw');
    }
    phaseFPS.courant = { maj, dessiner, souris, S, teteDe };
  });
}
