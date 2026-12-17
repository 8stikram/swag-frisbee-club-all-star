// ---------------------------------------------------------------------------
// LE SUSANO DU HÉROS (mode histoire, pouvoir du chapitre 2).
//
// Copie fidèle des pièces du mockup mockups/fricadelle-susanoo.html (le design
// du Susanoo des Gardiens) : 5 têtes, 5 coiffures, 5 épaules, 5 corps, 5 armes.
// Le joueur assemble le sien au sanctuaire. Le rose d'origine devient la
// couleur qu'il choisit : chaque teinte du mockup garde sa clarté, seule la
// couleur change.
//
// Repère : pieds en (0, 0), haut vers les y négatifs, tourné vers la droite.
// ---------------------------------------------------------------------------
import { armeGardien } from './susanoo.js';
const TAU = Math.PI * 2;
const alea = i => { const v = Math.sin(i * 12.9898) * 43758.5453; return v - Math.floor(v); };
function lueur(g, x, y, r, coul, alpha) {
  if (alpha <= 0 || r <= 0) return;
  const d = g.createRadialGradient(x, y, 0, x, y, r);
  d.addColorStop(0, coul); d.addColorStop(1, 'rgba(0,0,0,0)');
  g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha *= alpha;
  g.fillStyle = d; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.restore();
}

// La teinte : C = la couleur choisie. Un rose du mockup (255, G, B) va du rose
// saturé (G = 70) au blanc (G = 255) : on garde ce degré de blanc.
let C = [255, 70, 180];
const Z = (G, a) => {
  const w = Math.max(0, Math.min(1, (G - 70) / 185));
  return 'rgba(' + Math.round(C[0] + (255 - C[0]) * w) + ',' + Math.round(C[1] + (255 - C[1]) * w) + ',' + Math.round(C[2] + (255 - C[2]) * w) + ',' + a + ')';
};
export function teinteSusano(hex) {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex || '');
  const n = m ? parseInt(m[1], 16) : 0xff46b4;
  let c = [n >> 16 & 255, n >> 8 & 255, n & 255];
  // une couleur trop sombre ne brille pas : on la remonte un peu
  const l = Math.max(...c);
  if (l < 150) c = c.map(v => Math.min(255, v + (150 - l)));
  C = c;
}
const R = a => Z(150, a);
let BORD = Z(218, .92);
const CREUX = a => Z(70, a);
function forme(g, chemin, a = .5, bord = BORD, lw = 1.8) {
  g.fillStyle = R(a); g.fill(chemin);
  g.strokeStyle = bord; g.lineWidth = lw; g.stroke(chemin);
}
const path = f => { const p = new Path2D(); f(p); return p; };
function oeil(g, x, y, r = 5) { lueur(g, x, y, r * 1.8, 'rgba(255,250,255,1)', .95); }
const TETE_C = { x: 4, y: -222 };
const EPAULE_G = { x: -80, y: -176 }, EPAULE_D = { x: 80, y: -176 };
const BRAS_D = { x: 70, y: -150 };

// La fricadelle elle-meme : une capsule doree aux stries de cuisson. Elle sert
// a l'epee, aux epaulieres et au plastron — c'est la meme partout, sinon elle
// ne se reconnait plus d'une piece a l'autre.
function fricadelle(g, x0, x1, lar, stries = 5) {
  g.save();
  g.globalCompositeOperation = 'source-over';
  const p = path(q => {
    q.moveTo(x0 + lar, -lar); q.lineTo(x1 - lar, -lar);
    q.arc(x1 - lar, 0, lar, -Math.PI / 2, Math.PI / 2);
    q.lineTo(x0 + lar, lar); q.arc(x0 + lar, 0, lar, Math.PI / 2, Math.PI * 1.5);
  });
  const lg = g.createLinearGradient(0, -lar, 0, lar);
  lg.addColorStop(0, '#f6cc7a'); lg.addColorStop(.45, '#e8a94a'); lg.addColorStop(1, '#8a4f18');
  g.globalAlpha *= .95; g.fillStyle = lg; g.fill(p);
  g.strokeStyle = 'rgba(105,55,18,.6)'; g.lineWidth = Math.max(.8, lar * .16);
  for (let i = 1; i <= stries; i++) {
    const xx = x0 + i * (x1 - x0) / (stries + 1);
    g.beginPath(); g.moveTo(xx, -lar * .78); g.quadraticCurveTo(xx + lar * .35, 0, xx, lar * .78); g.stroke();
  }
  g.globalCompositeOperation = 'lighter';
  g.strokeStyle = Z(140, .9); g.lineWidth = Math.max(1, lar * .18); g.stroke(p);
  g.restore();
}

/* =====================================================================
   1 · LES TETES
   ===================================================================== */
const TETES = {
  A: { nom: 'CASQUE ROND', f(g, t) {
      const c = TETE_C;
      forme(g, path(p => p.ellipse(c.x, c.y, 26, 30, 0, 0, TAU)), .5);
      oeil(g, c.x - 7, c.y + 2); oeil(g, c.x + 13, c.y + 2);
    } },
  B: { nom: 'MASQUE DE TENGU', f(g, t) {
      const c = TETE_C;
      forme(g, path(p => {
        p.moveTo(c.x - 26, c.y - 20); p.lineTo(c.x + 22, c.y - 26); p.lineTo(c.x + 30, c.y - 6);
        p.lineTo(c.x + 62, c.y + 10); p.lineTo(c.x + 26, c.y + 14); p.lineTo(c.x + 12, c.y + 32);
        p.lineTo(c.x - 16, c.y + 28); p.lineTo(c.x - 30, c.y + 2); p.closePath();
      }), .55);
      forme(g, path(p => { p.moveTo(c.x - 2, c.y - 24); p.lineTo(c.x + 8, c.y - 50); p.lineTo(c.x + 14, c.y - 25); p.closePath(); }), .45);
      g.strokeStyle = Z(250, .95); g.lineWidth = 3.4; g.lineCap = 'round';
      g.beginPath(); g.moveTo(c.x - 14, c.y - 8); g.lineTo(c.x - 2, c.y - 2); g.stroke();
      g.beginPath(); g.moveTo(c.x + 8, c.y - 6); g.lineTo(c.x + 22, c.y - 12); g.stroke();
      oeil(g, c.x - 7, c.y - 4, 3.5); oeil(g, c.x + 15, c.y - 8, 3.5);
    } },
  C: { nom: 'VISAGE DE GOKU BLACK', f(g, t) {
      const c = TETE_C;
      forme(g, path(p => {
        p.moveTo(c.x - 22, c.y - 24); p.quadraticCurveTo(c.x, c.y - 34, c.x + 22, c.y - 24);
        p.lineTo(c.x + 25, c.y + 2); p.quadraticCurveTo(c.x + 20, c.y + 24, c.x + 4, c.y + 32);
        p.quadraticCurveTo(c.x - 14, c.y + 26, c.x - 24, c.y + 4); p.closePath();
      }), .5);
      for (const sx of [-1, 1]) forme(g, path(p => p.ellipse(c.x + sx * 27, c.y + 2, 5, 9, 0, 0, TAU)), .45);
      g.strokeStyle = BORD; g.lineWidth = 2.4; g.lineCap = 'round';
      g.beginPath(); g.moveTo(c.x - 16, c.y - 10); g.lineTo(c.x - 3, c.y - 5); g.stroke();
      g.beginPath(); g.moveTo(c.x + 22, c.y - 10); g.lineTo(c.x + 9, c.y - 5); g.stroke();
      g.beginPath(); g.moveTo(c.x - 4, c.y + 18); g.quadraticCurveTo(c.x + 4, c.y + 15, c.x + 12, c.y + 18); g.stroke();
      for (const x of [c.x - 9, c.x + 15]) {
        g.fillStyle = Z(250, .95);
        g.beginPath(); g.moveTo(x - 5, c.y); g.lineTo(x + 5, c.y - 2); g.lineTo(x + 3, c.y + 3); g.lineTo(x - 4, c.y + 3); g.fill();
        oeil(g, x, c.y + 1, 2.5);
      }
    } },
  D: { nom: 'KABUTO A CORNES', f(g, t) {
      const c = TETE_C;
      for (const sx of [-1, 1]) forme(g, path(p => {
        p.moveTo(c.x + sx * 18, c.y - 16);
        p.bezierCurveTo(c.x + sx * 60, c.y - 30, c.x + sx * 70, c.y - 70, c.x + sx * 44, c.y - 96);
        p.bezierCurveTo(c.x + sx * 54, c.y - 64, c.x + sx * 42, c.y - 36, c.x + sx * 14, c.y - 6);
        p.closePath();
      }), .6);
      forme(g, path(p => { p.moveTo(c.x - 26, c.y + 4); p.quadraticCurveTo(c.x, c.y - 52, c.x + 26, c.y + 4); p.closePath(); }), .55);
      forme(g, path(p => {
        p.moveTo(c.x - 30, c.y + 2); p.lineTo(c.x + 30, c.y + 2); p.lineTo(c.x + 22, c.y + 30);
        p.lineTo(c.x - 22, c.y + 30); p.closePath();
      }), .4);
      g.fillStyle = CREUX(.7); g.fillRect(c.x - 20, c.y + 8, 40, 7);
      oeil(g, c.x - 8, c.y + 11, 3); oeil(g, c.x + 14, c.y + 11, 3);
    } },
  E: { nom: 'CRANE', f(g, t) {
      const c = TETE_C;
      const crane = path(p => {
        p.ellipse(c.x, c.y - 6, 27, 26, 0, 0, TAU);
        p.moveTo(c.x - 3, c.y - 2); p.ellipse(c.x - 9, c.y - 2, 8, 9, 0, 0, TAU);
        p.moveTo(c.x + 25, c.y - 2); p.ellipse(c.x + 17, c.y - 2, 8, 9, 0, 0, TAU);
      });
      g.fillStyle = R(.55); g.fill(crane, 'evenodd');
      g.strokeStyle = BORD; g.lineWidth = 1.8; g.stroke(crane);
      forme(g, path(p => { p.moveTo(c.x - 15, c.y + 14); p.lineTo(c.x + 21, c.y + 14); p.lineTo(c.x + 17, c.y + 32); p.lineTo(c.x - 11, c.y + 32); p.closePath(); }), .45);
      g.strokeStyle = BORD; g.lineWidth = 1.4;
      for (let i = 0; i < 5; i++) { const x = c.x - 9 + i * 7; g.beginPath(); g.moveTo(x, c.y + 16); g.lineTo(x, c.y + 26); g.stroke(); }
      oeil(g, c.x - 9, c.y - 1, 2.6); oeil(g, c.x + 17, c.y - 1, 2.6);
    } },
};

/* =====================================================================
   2 · LES CHEVEUX
   `derriere` : la meche passe dans le dos, donc se peint AVANT le corps.
   ===================================================================== */
function pic(g, bx, by, a, L, lar) {
  const n = { x: -Math.sin(a) * lar, y: Math.cos(a) * lar };
  forme(g, path(p => {
    p.moveTo(bx - n.x, by - n.y); p.lineTo(bx + Math.cos(a) * L, by + Math.sin(a) * L);
    p.lineTo(bx + n.x, by + n.y); p.closePath();
  }), .68, Z(228, .88), 1.4);
}
const CHEVEUX = {
  A: { nom: 'EN ETOILE', f(g, t) {
      const c = TETE_C;
      for (let i = 0; i < 9; i++) {
        const a = -Math.PI / 2 + (i - 4) * .3;
        pic(g, c.x + Math.cos(a) * 18, c.y - 16 + Math.sin(a) * 10, a,
            (48 + alea(i + 3) * 30) * (1 + Math.sin(t * 7 + i) * .04), 9);
      }
    } },
  B: { nom: 'BALAYES EN ARRIERE', f(g, t) {
      const c = TETE_C;
      for (let i = 0; i < 7; i++) {
        const a = -2.55 + i * .2;
        pic(g, c.x + 6 - i * 3, c.y - 22 + i * 2, a, (70 + alea(i + 9) * 40) * (1 + Math.sin(t * 5 + i) * .03), 11);
      }
      pic(g, c.x + 6, c.y - 22, .95, 26, 5);
      pic(g, c.x + 16, c.y - 20, .7, 22, 4);
    } },
  C: { nom: 'EN FLAMMES', f(g, t) {
      const c = TETE_C;
      for (let i = 0; i < 7; i++) {
        const bx = c.x - 24 + i * 8, by = c.y - 20 + Math.abs(i - 3) * 3;
        const L = 50 + (3 - Math.abs(i - 3)) * 16 + Math.sin(t * 6 + i * 1.7) * 8;
        const sw = Math.sin(t * 4 + i) * 10;
        forme(g, path(p => {
          p.moveTo(bx - 7, by);
          p.bezierCurveTo(bx - 10 + sw * .3, by - L * .4, bx + sw, by - L * .7, bx + sw * 1.2, by - L);
          p.bezierCurveTo(bx + 4 + sw * .6, by - L * .6, bx + 12, by - L * .35, bx + 7, by);
          p.closePath();
        }), .6, Z(228, .85), 1.3);
      }
    } },
  D: { nom: 'CRINIERE JUSQU AUX REINS', derriere: true,
    f(g, t) {
      const c = TETE_C;
      for (let i = 0; i < 10; i++) {
        const a = -1.75 - i * .19;
        const L = 60 + i * 13 + alea(i + 20) * 14;
        pic(g, c.x - 4 - i * 2, c.y - 18 + i * 3, a + Math.sin(t * 3 + i) * .03, L, 12);
      }
      for (let i = 0; i < 5; i++) pic(g, c.x + 4, c.y - 22, -1.55 + i * .22, 40 + alea(i) * 16, 8);
    } },
  E: { nom: 'CRETE UNIQUE', f(g, t) {
      const c = TETE_C;
      for (let i = 0; i < 7; i++) {
        const k = 1 - Math.abs(i - 3) / 3.6;
        pic(g, c.x - 18 + i * 6, c.y - 26, -Math.PI / 2 - (i - 3) * .06, 30 + k * 62, 5);
      }
    } },
};

/* =====================================================================
   3 · LES EPAULES
   ===================================================================== */
const EPAULES = {
  A: { nom: 'OVALES', f(g, t) {
      for (const [e, sx] of [[EPAULE_G, -1], [EPAULE_D, 1]])
        forme(g, path(p => p.ellipse(e.x, e.y, 28, 16, sx * .35, 0, TAU)), .45);
    } },
  B: { nom: 'A PICS', f(g, t) {
      for (const [e, sx] of [[EPAULE_G, -1], [EPAULE_D, 1]]) {
        for (let i = 0; i < 3; i++) {
          const a = sx > 0 ? -.9 + i * .45 : Math.PI + .9 - i * .45;
          pic(g, e.x, e.y - 4, a, 34 + (i === 1 ? 12 : 0), 7);
        }
        forme(g, path(p => p.ellipse(e.x, e.y, 26, 15, sx * .3, 0, TAU)), .5);
      }
    } },
  C: { nom: 'EN FRICADELLES', f(g, t) {
      for (const [e, sx] of [[EPAULE_G, -1], [EPAULE_D, 1]]) {
        for (let i = 0; i < 3; i++) {
          g.save(); g.translate(e.x + sx * (i * 7 - 4), e.y - 8 + i * 9); g.rotate(sx * (.25 + i * .12));
          fricadelle(g, -22, 22, 6.5, 4); g.restore();
        }
      }
    } },
  D: { nom: 'EN EVENTAIL', f(g, t) {
      for (const [e, sx] of [[EPAULE_G, -1], [EPAULE_D, 1]]) {
        for (let i = 2; i >= 0; i--) {
          forme(g, path(p => {
            const y0 = e.y - 10 + i * 13, x0 = e.x - sx * 14;
            p.moveTo(x0, y0); p.quadraticCurveTo(e.x + sx * 18, y0 - 8, e.x + sx * 36, y0 + 4);
            p.lineTo(e.x + sx * 32, y0 + 16); p.quadraticCurveTo(e.x + sx * 12, y0 + 6, x0 + sx * 2, y0 + 12);
            p.closePath();
          }), .42 + i * .06);
        }
      }
    } },
  E: { nom: 'NUES ET MUSCLEES', f(g, t) {
      for (const [e, sx] of [[EPAULE_G, -1], [EPAULE_D, 1]]) {
        forme(g, path(p => p.ellipse(e.x + sx * 2, e.y + 6, 20, 20, 0, 0, TAU)), .4);
        g.strokeStyle = BORD; g.lineWidth = 1.4;
        g.beginPath(); g.moveTo(e.x + sx * -6, e.y - 4); g.quadraticCurveTo(e.x + sx * 14, e.y + 4, e.x + sx * 8, e.y + 22); g.stroke();
      }
    } },
};

/* =====================================================================
   4 · LES CORPS
   ===================================================================== */
// Le contour commun a tous les corps. Le premier avait des flancs droits et
// evases : un seau renverse, qui ne se lisait pas comme un torse. Celui-ci a
// une poitrine large, une TAILLE marquee, et un leger evasement aux hanches.
const SILHOUETTE = path(p => {
  p.moveTo(-34, -40);
  p.bezierCurveTo(-36, -60, -32, -70, -30, -85);
  p.bezierCurveTo(-28, -105, -50, -115, -56, -132);
  p.bezierCurveTo(-64, -150, -86, -160, -84, -182);
  p.bezierCurveTo(-60, -192, -30, -196, -22, -196);
  p.lineTo(22, -196);
  p.bezierCurveTo(30, -196, 60, -192, 84, -182);
  p.bezierCurveTo(86, -160, 64, -150, 56, -132);
  p.bezierCurveTo(50, -115, 28, -105, 30, -85);
  p.bezierCurveTo(32, -70, 36, -60, 34, -40);
  p.bezierCurveTo(12, -32, -12, -32, -34, -40);
  p.closePath();
});
const CORPS = {
  A: { nom: 'CUIRASSE EN V', f(g, t) {
      forme(g, SILHOUETTE, .42);
      g.strokeStyle = Z(195, .55); g.lineWidth = 1.5;
      for (const [y, w] of [[-165, 70], [-143, 58], [-121, 46], [-99, 34]]) {
        g.beginPath(); g.moveTo(-w, y); g.quadraticCurveTo(0, y + 14, w, y); g.stroke();
      }
    } },
  B: { nom: 'CAGE THORACIQUE', f(g, t) {
      g.strokeStyle = BORD; g.lineWidth = 3; g.lineCap = 'round';
      g.beginPath(); g.moveTo(0, -192); g.lineTo(0, -40); g.stroke();
      for (let i = 0; i < 6; i++) {
        const y = -176 + i * 22, w = 70 - i * 7;
        for (const sx of [-1, 1]) {
          g.lineWidth = 3.2 - i * .25;
          g.beginPath(); g.moveTo(0, y);
          g.bezierCurveTo(sx * w * .6, y - 10, sx * w, y + 4, sx * w * .82, y + 22); g.stroke();
          lueur(g, sx * w * .82, y + 22, 5, Z(190, 1), .4);
        }
      }
      forme(g, path(p => p.ellipse(0, -36, 30, 12, 0, 0, TAU)), .35);
      lueur(g, 0, -120, 60, Z(90, 1), .25);
    } },
  C: { nom: 'TORSE MUSCLE', f(g, t) {
      forme(g, SILHOUETTE, .5);
      g.strokeStyle = BORD; g.lineWidth = 1.6;
      for (const sx of [-1, 1]) {
        g.beginPath(); g.moveTo(0, -176); g.quadraticCurveTo(sx * 40, -182, sx * 58, -150);
        g.quadraticCurveTo(sx * 30, -130, 0, -140); g.stroke();
        for (let i = 0; i < 3; i++) {
          g.beginPath(); g.roundRect(sx > 0 ? 3 : -21, -126 + i * 22, 18, 18, 6); g.stroke();
        }
        g.beginPath(); g.moveTo(sx * 30, -130); g.quadraticCurveTo(sx * 40, -90, sx * 30, -50); g.stroke();
      }
    } },
  D: { nom: 'ARMURE DE SAMOURAI', f(g, t) {
      forme(g, SILHOUETTE, .38);
      for (const [i, w] of [[0, 80], [1, 64], [2, 50], [3, 36], [4, 32]]) {
        const y = -172 + i * 24;
        forme(g, path(p => { p.moveTo(-w, y); p.quadraticCurveTo(0, y + 10, w, y); p.lineTo(w - 4, y + 18); p.quadraticCurveTo(0, y + 28, -w + 4, y + 18); p.closePath(); }), .32);
      }
      forme(g, path(p => p.rect(-40, -48, 80, 10)), .6);
      for (let i = 0; i < 4; i++) {
        const x = -44 + i * 22;
        forme(g, path(p => { p.moveTo(x, -38); p.lineTo(x + 22, -38); p.lineTo(x + 24 + (i - 1.5) * 3, 0); p.lineTo(x - 2 + (i - 1.5) * 3, 0); p.closePath(); }), .34);
      }
    } },
  E: { nom: 'PLASTRON FRICADELLE', f(g, t) {
      forme(g, SILHOUETTE, .42);
      forme(g, path(p => { p.moveTo(-20, -186); p.lineTo(20, -186); p.lineTo(16, -60); p.lineTo(-16, -60); p.closePath(); }), .75, Z(245, .95));
      for (const sx of [-1, 1]) { g.save(); g.translate(sx * 44, -152); fricadelle(g, -20, 20, 8, 3); g.restore(); }
      for (const sx of [-1, 1]) { g.save(); g.translate(sx * 34, -114); fricadelle(g, -12, 12, 6.5, 2); g.restore(); }
    } },
};

/* =====================================================================
   5 · LES EPEES — dessinees le long de +x a partir de la main
   ===================================================================== */
const EPEES = {
  A: { nom: 'LAME FRICADELLE', long: 170,
    f(g, t) {
      forme(g, path(p => p.ellipse(6, 0, 5, 20, 0, 0, TAU)), .8);
      fricadelle(g, 10, 170, 13, 6);
      lueur(g, 95, 0, 42, Z(110, 1), .22);
    } },
  B: { nom: 'KATANA FRICADELLE', long: 180,
    f(g, t) {
      g.fillStyle = Z(200, .9); g.beginPath(); g.ellipse(4, 0, 4, 13, 0, 0, TAU); g.fill();
      g.save(); g.globalCompositeOperation = 'source-over';
      const lame = path(p => { p.moveTo(8, -5); p.quadraticCurveTo(100, -22, 182, -30); p.quadraticCurveTo(110, -10, 8, 5); p.closePath(); });
      const lg = g.createLinearGradient(0, -20, 0, 6);
      lg.addColorStop(0, '#f6cc7a'); lg.addColorStop(1, '#9a5a1c');
      g.fillStyle = lg; g.fill(lame);
      g.strokeStyle = 'rgba(105,55,18,.55)'; g.lineWidth = 1.4;
      for (let i = 1; i < 7; i++) { const x = 8 + i * 24; const y = -5 - (x / 182) * 20; g.beginPath(); g.moveTo(x, y - 3); g.lineTo(x + 4, y + 5); g.stroke(); }
      g.globalCompositeOperation = 'lighter';
      g.strokeStyle = Z(150, .95); g.lineWidth = 2; g.stroke(lame);
      g.restore();
      g.strokeStyle = Z(190, .8); g.lineWidth = 5;
      g.beginPath(); g.moveTo(0, 0); g.lineTo(-26, 3); g.stroke();
    } },
  C: { nom: 'ESPADON', long: 190,
    f(g, t) {
      forme(g, path(p => p.rect(-2, -34, 12, 68)), .8);
      g.save(); g.globalCompositeOperation = 'source-over';
      const lame = path(p => { p.moveTo(12, -22); p.lineTo(160, -22); p.lineTo(194, 0); p.lineTo(160, 22); p.lineTo(12, 22); p.closePath(); });
      const lg = g.createLinearGradient(0, -22, 0, 22);
      lg.addColorStop(0, '#f6cc7a'); lg.addColorStop(.5, '#e8a94a'); lg.addColorStop(1, '#8a4f18');
      g.fillStyle = lg; g.fill(lame);
      g.strokeStyle = 'rgba(105,55,18,.5)'; g.lineWidth = 2.4;
      for (let i = 1; i < 7; i++) { const x = 12 + i * 22; g.beginPath(); g.moveTo(x, -18); g.quadraticCurveTo(x + 8, 0, x, 18); g.stroke(); }
      g.globalCompositeOperation = 'lighter';
      g.strokeStyle = Z(140, .95); g.lineWidth = 2.6; g.stroke(lame);
      g.restore();
    } },
  D: { nom: 'BROCHETTE', long: 200,
    f(g, t) {
      g.strokeStyle = Z(215, .95); g.lineWidth = 4; g.lineCap = 'round';
      g.beginPath(); g.moveTo(-18, 0); g.lineTo(200, 0); g.stroke();
      forme(g, path(p => p.ellipse(4, 0, 4, 12, 0, 0, TAU)), .8);
      for (let i = 0; i < 3; i++) fricadelle(g, 22 + i * 54, 70 + i * 54, 12, 3);
      lueur(g, 200, 0, 10, Z(240, 1), .8);
    } },
  E: { nom: 'LAME D ENERGIE', long: 185,
    f(g, t) {
      g.save(); g.translate(-30, 0); fricadelle(g, -4, 30, 8, 3); g.restore();
      forme(g, path(p => p.ellipse(4, 0, 4, 14, 0, 0, TAU)), .9);
      const pulse = 1 + Math.sin(t * 20) * .06;
      for (let i = 0; i < 12; i++) {
        const x = 16 + i * 14;
        lueur(g, x, 0, 22 * pulse, Z(90, 1), .32);
      }
      g.strokeStyle = Z(255, .95); g.lineWidth = 5; g.lineCap = 'round';
      g.beginPath(); g.moveTo(12, 0); g.lineTo(180, 0); g.stroke();
      g.strokeStyle = Z(150, .8); g.lineWidth = 11;
      g.beginPath(); g.moveTo(12, 0); g.lineTo(182, 0); g.stroke();
    } },
};


export function susanooPerso(g, ox, oy, s, t, ch, sabre, trace, force = 1, hex) {
  if (force <= 0) return;
  if (hex) teinteSusano(hex);
  BORD = Z(218, .92);
  ch = { tete: TETES[ch.tete] ? ch.tete : 'A', cheveux: CHEVEUX[ch.cheveux] ? ch.cheveux : 'B', epaules: EPAULES[ch.epaules] ? ch.epaules : 'A', corps: CORPS[ch.corps] ? ch.corps : 'A', epee: EPEES[ch.epee] ? ch.epee : 'A' };
  const cheveux = CHEVEUX[ch.cheveux];
  g.save();
  g.translate(ox, oy); g.scale(s, s);
  g.globalCompositeOperation = 'lighter';
  g.globalAlpha *= Math.min(1, force);

  lueur(g, 0, -120, 170, Z(110, 1), .2);
  lueur(g, 0, 0, 90, Z(90, 1), .28);

  if (cheveux.derriere) cheveux.f(g, t);
  // Le bras gauche, qui pend.
  g.strokeStyle = R(.55); g.lineWidth = 15; g.lineCap = 'round';
  g.beginPath(); g.moveTo(-74, -164); g.quadraticCurveTo(-96, -120, -92, -74); g.stroke();
  lueur(g, -92, -70, 12, Z(200, 1), .6);

  CORPS[ch.corps].f(g, t);
  if (!cheveux.derriere) cheveux.f(g, t);
  TETES[ch.tete].f(g, t);
  EPAULES[ch.epaules].f(g, t);

  // Le bras qui porte l'epee, puis l'epee.
  const mx = BRAS_D.x + Math.cos(sabre) * 58, my = BRAS_D.y + Math.sin(sabre) * 58;
  g.strokeStyle = R(.7); g.lineWidth = 15; g.lineCap = 'round';
  g.beginPath(); g.moveTo(BRAS_D.x, BRAS_D.y); g.lineTo(mx, my); g.stroke();
  if (trace > 0) {
    const L = EPEES[ch.epee].long;
    for (let i = 0; i < 14; i++) {
      const aa = sabre - (i / 14) * 1.5;
      lueur(g, mx + Math.cos(aa) * L * .85, my + Math.sin(aa) * L * .85, 26, Z(120, 1), .35 * (1 - i / 14) * trace);
    }
  }
  g.save(); g.translate(mx, my); g.rotate(sabre); EPEES[ch.epee].f(g, t); g.restore();

  for (let i = 0; i < 16; i++) {
    const cyc = (t * .6 + alea(i)) % 1;
    lueur(g, (alea(i + 40) - .5) * 170, -cyc * 260, 3.5, Z(200, 1), .7 * (1 - cyc));
  }
  g.restore();
}


// Les armes en plus : celles des trois autres Gardiens, la frite et un vrai katana.
Object.assign(EPEES, {
  BIERE: { nom: 'BOUTEILLE DE BIÈRE', long: 170, f(g, t) { armeGardien(g, 'biere', t); } },
  VAFC: { nom: 'DRAPEAU DU VAFC', long: 170, f(g, t) { armeGardien(g, 'vafc', t); } },
  MAROILLES: { nom: 'MAROILLES', long: 170, f(g, t) { armeGardien(g, 'maroilles', t); } },
  FRITE: { nom: 'FRITE GÉANTE', long: 175,
    f(g, t) {
      g.save(); g.globalCompositeOperation = 'source-over';
      const fr = path(p => { p.moveTo(10, -9); p.lineTo(170, -11); p.lineTo(178, 0); p.lineTo(170, 11); p.lineTo(10, 9); p.closePath(); });
      const lg = g.createLinearGradient(0, -11, 0, 11);
      lg.addColorStop(0, '#fff0a0'); lg.addColorStop(.5, '#f6c64a'); lg.addColorStop(1, '#b07818');
      g.fillStyle = lg; g.fill(fr);
      g.fillStyle = 'rgba(160,100,20,.5)'; for (let i = 0; i < 5; i++) g.fillRect(30 + i * 28, -6, 6, 3);
      g.fillStyle = '#ffffff'; for (let i = 0; i < 6; i++) g.fillRect(24 + i * 25, -8 + (i % 2) * 12, 2, 2);
      g.globalCompositeOperation = 'lighter'; g.strokeStyle = Z(140, .9); g.lineWidth = 2.2; g.stroke(fr);
      g.restore();
      lueur(g, 95, 0, 40, Z(110, 1), .2);
    } },
  KATANA: { nom: 'KATANA', long: 185,
    f(g, t) {
      g.save(); g.globalCompositeOperation = 'source-over';
      g.fillStyle = '#2a2a30'; g.fillRect(4, -4, 34, 8);
      g.fillStyle = '#c8302a'; for (let i = 0; i < 4; i++) g.fillRect(8 + i * 8, -4, 3, 8);
      g.fillStyle = '#ffd83a'; g.beginPath(); g.ellipse(40, 0, 3, 10, 0, 0, TAU); g.fill();
      const lame = path(p => { p.moveTo(42, -4); p.quadraticCurveTo(120, -8, 192, -18); p.quadraticCurveTo(130, 0, 42, 4); p.closePath(); });
      const lg = g.createLinearGradient(0, -12, 0, 4);
      lg.addColorStop(0, '#ffffff'); lg.addColorStop(.5, '#c4cbd6'); lg.addColorStop(1, '#6a7088');
      g.fillStyle = lg; g.fill(lame);
      g.globalCompositeOperation = 'lighter'; g.strokeStyle = Z(150, .9); g.lineWidth = 2; g.stroke(lame);
      g.restore();
      lueur(g, 110, -6, 40, Z(110, 1), .2);
    } },
});

// Les choix proposés au sanctuaire : [clé, nom]
export const PIECES = {
  tete: Object.entries(TETES).map(([k, v]) => [k, v.nom]),
  cheveux: Object.entries(CHEVEUX).map(([k, v]) => [k, v.nom]),
  epaules: Object.entries(EPAULES).map(([k, v]) => [k, v.nom]),
  corps: Object.entries(CORPS).map(([k, v]) => [k, v.nom]),
  epee: Object.entries(EPEES).map(([k, v]) => [k, v.nom]),
};
