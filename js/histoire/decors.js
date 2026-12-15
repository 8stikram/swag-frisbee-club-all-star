// ---------------------------------------------------------------------------
// LES DÉCORS DU MODE HISTOIRE : Aeropolis la nuit (néons, pluie fine), les
// intérieurs, le vaisseau AEROWORLD. Chaque décor est peint UNE fois dans un
// canvas à la résolution de l'écran (gardé tant que la taille ne change pas),
// puis les choses vivantes (néons qui clignotent, gyrophares, pluie, étoiles)
// se dessinent par-dessus à chaque image.
//
// Repère : le terrain 960×600. Le fond (murs, façades) occupe le haut, le sol
// où l'on marche commence vers y = 230.
// ---------------------------------------------------------------------------
const W = 960, H = 600, TAU = Math.PI * 2;

// un hasard semé : le même décor à chaque fois
function graine(s) { return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }

const CACHE = new Map();
function peint(id, k, fn) {
  const cle = id + '|' + k;
  let c = CACHE.get(cle);
  if (!c) {
    c = document.createElement('canvas');
    c.width = Math.round(W * k); c.height = Math.round(H * k);
    const g = c.getContext('2d');
    g.setTransform(k, 0, 0, k, 0, 0);
    fn(g);
    for (const cl of [...CACHE.keys()]) if (cl.startsWith(id + '|')) CACHE.delete(cl);
    CACHE.set(cle, c);
  }
  return c;
}

// ---- Les briques communes ------------------------------------------------------
function degrade(g, y0, y1, stops, x0 = 0, x1 = W) {
  const d = g.createLinearGradient(0, y0, 0, y1);
  stops.forEach((c, i) => d.addColorStop(i / (stops.length - 1), c));
  g.fillStyle = d; g.fillRect(x0, y0, x1 - x0, y1 - y0);
}
function ciel(g, h = 240) {
  degrade(g, 0, h, ['#06041a', '#1a0d3a', '#3a1450', '#5a1a4a']);
  const r = graine(7);
  for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(255,255,255,${.2 + r() * .5})`; g.fillRect(r() * W, r() * h * .6, 1.5, 1.5); }
}
// une ligne d'immeubles aux fenêtres allumées
function skyline(g, base, seed, { hmin = 80, hmax = 220, couleur = '#120c24', fen = .45, larg = [40, 90] } = {}) {
  const r = graine(seed);
  let x = -20;
  while (x < W + 20) {
    const w = larg[0] + r() * (larg[1] - larg[0]), h = hmin + r() * (hmax - hmin);
    g.fillStyle = couleur; g.fillRect(x, base - h, w, h);
    if (r() < .35) { g.fillRect(x + w * .4, base - h - 18, 3, 18); }
    const cols = ['#ffd86a', '#35e0ff', '#f2698c', '#b45cff'];
    for (let yy = base - h + 8; yy < base - 6; yy += 9) for (let xx = x + 5; xx < x + w - 6; xx += 8)
      if (r() < fen) { g.fillStyle = cols[r() < .7 ? 0 : Math.floor(r() * 4)]; g.globalAlpha = .35 + r() * .5; g.fillRect(xx, yy, 4, 5); g.globalAlpha = 1; }
    x += w + 2 + r() * 6;
  }
}
function neon(g, texte, x, y, couleur, taille = 22, police = 'Archivo Black') {
  g.save();
  g.font = `${taille}px "${police}", system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.shadowColor = couleur; g.shadowBlur = taille * .8;
  g.fillStyle = couleur; g.fillText(texte, x, y);
  g.shadowBlur = 0; g.fillStyle = '#ffffff'; g.globalAlpha = .55; g.fillText(texte, x, y);
  g.restore();
}
function cadreNeon(g, x, y, w, h, couleur, e = 3) {
  g.save(); g.shadowColor = couleur; g.shadowBlur = 14; g.strokeStyle = couleur; g.lineWidth = e;
  g.strokeRect(x, y, w, h); g.restore();
}
function pave(g, y0, couleurs = ['#1c1a2a', '#221f33'], taille = 40, reflets = true) {
  for (let y = y0; y < H; y += taille / 2) for (let x = -(y / 2 % taille); x < W; x += taille) {
    g.fillStyle = couleurs[((x / taille | 0) + (y / taille * 2 | 0)) & 1]; g.fillRect(x, y, taille - 2, taille / 2 - 2);
  }
  if (reflets) degrade(g, y0, H, ['rgba(242,105,140,.12)', 'rgba(53,224,255,.06)', 'rgba(0,0,0,.25)']);
}
function parquet(g, y0, c1 = '#5a3a28', c2 = '#4a2e1e') {
  for (let y = y0; y < H; y += 14) {
    g.fillStyle = (y / 14 | 0) % 2 ? c1 : c2; g.fillRect(0, y, W, 13);
    g.fillStyle = 'rgba(0,0,0,.25)';
    for (let x = ((y / 14 | 0) * 37) % 120; x < W; x += 120) g.fillRect(x, y, 2, 13);
  }
}
function ombreSol(g, x, y, rx, ry = 8) {
  g.fillStyle = 'rgba(0,0,10,.35)'; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); g.fill();
}
function caisse(g, x, y, w = 46, h = 40, c = '#6a4a2a') {
  ombreSol(g, x + w / 2, y + h, w * .6, 7);
  g.fillStyle = c; g.fillRect(x, y, w, h);
  g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(x, y + h - 8, w, 8);
  g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = 2; g.strokeRect(x + 1, y + 1, w - 2, h - 2);
  g.beginPath(); g.moveTo(x + 3, y + 3); g.lineTo(x + w - 3, y + h - 3); g.moveTo(x + w - 3, y + 3); g.lineTo(x + 3, y + h - 3); g.stroke();
  g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(x, y, w, 4);
}
function porte(g, x, y, w = 70, h = 120, c = '#2a2438', lum = null) {
  g.fillStyle = '#0c0a14'; g.fillRect(x - 5, y - 5, w + 10, h + 5);
  g.fillStyle = c; g.fillRect(x, y, w, h);
  g.fillStyle = 'rgba(255,255,255,.07)'; g.fillRect(x + 6, y + 8, w - 12, h * .4); g.fillRect(x + 6, y + h * .5, w - 12, h * .42);
  g.fillStyle = '#c9ccd4'; g.fillRect(x + w - 14, y + h * .52, 6, 4);
  if (lum) { g.fillStyle = lum; g.fillRect(x, y - 9, w, 3); }
}
function plante(g, x, y, s = 1) {
  ombreSol(g, x, y + 2, 20 * s, 6 * s);
  g.fillStyle = '#5a3a2a'; g.beginPath(); g.moveTo(x - 14 * s, y - 26 * s); g.lineTo(x + 14 * s, y - 26 * s); g.lineTo(x + 10 * s, y); g.lineTo(x - 10 * s, y); g.fill();
  const r = graine(Math.round(x * 3 + y));
  for (let i = 0; i < 9; i++) {
    const a = -Math.PI / 2 + (r() - .5) * 2.2, l = (26 + r() * 22) * s;
    g.strokeStyle = i % 2 ? '#2f8a4a' : '#3fae5a'; g.lineWidth = 6 * s; g.lineCap = 'round';
    g.beginPath(); g.moveTo(x, y - 26 * s); g.quadraticCurveTo(x + Math.cos(a) * l * .3, y - 26 * s + Math.sin(a) * l * .8, x + Math.cos(a) * l, y - 26 * s + Math.sin(a) * l); g.stroke();
  }
}
function lampadaire(g, x, y, h = 190, couleur = '#ffd86a') {
  g.fillStyle = '#1a1a24'; g.fillRect(x - 3, y - h, 6, h); g.fillRect(x - 3, y - h, 34, 5);
  g.fillStyle = couleur; g.fillRect(x + 20, y - h + 5, 16, 5);
}
function affiche(g, x, y, w, h, fond, titre, couleur) {
  g.fillStyle = '#0a0814'; g.fillRect(x - 4, y - 4, w + 8, h + 8);
  const d = g.createLinearGradient(x, y, x + w, y + h); d.addColorStop(0, fond[0]); d.addColorStop(1, fond[1]);
  g.fillStyle = d; g.fillRect(x, y, w, h);
  neon(g, titre, x + w / 2, y + h / 2, couleur, Math.min(28, w / titre.length * 1.5));
}
function voiturePolice(g, x, y, dir = 1) {
  g.save(); g.translate(x, y); g.scale(dir, 1);
  ombreSol(g, 0, 18, 76, 10);
  g.fillStyle = '#e8ecf4'; g.beginPath(); g.roundRect(-74, -22, 148, 36, 10); g.fill();
  g.fillStyle = '#14161c'; g.fillRect(-74, -4, 148, 10);
  g.fillStyle = '#1a2a4a'; g.beginPath(); g.roundRect(-36, -42, 70, 24, 8); g.fill();
  g.fillStyle = '#5a8ac8'; g.fillRect(-30, -38, 26, 16); g.fillRect(2, -38, 26, 16);
  g.fillStyle = '#14161c'; g.beginPath(); g.arc(-44, 14, 11, 0, TAU); g.arc(44, 14, 11, 0, TAU); g.fill();
  g.font = '10px "Archivo Black"'; g.fillStyle = '#2a4ab0'; g.textAlign = 'center'; g.fillText('POLICE', 0, 5);
  g.restore();
}
function graffiti(g, texte, x, y, couleur, rot = -.06, taille = 30) {
  g.save(); g.translate(x, y); g.rotate(rot);
  g.font = `${taille}px "Russo One", "Archivo Black", sans-serif`; g.textAlign = 'center';
  g.lineWidth = 6; g.strokeStyle = 'rgba(0,0,0,.6)'; g.strokeText(texte, 0, 0);
  g.fillStyle = couleur; g.fillText(texte, 0, 0);
  g.fillStyle = couleur; g.globalAlpha = .7;
  for (let i = 0; i < 5; i++) g.fillRect(-taille * texte.length * .25 + i * taille * .55, 4, 2, 8 + (i * 7) % 14);
  g.restore();
}
function fenetrePano(g, x, y, w, h, seed) {
  g.save();
  g.beginPath(); g.rect(x, y, w, h); g.clip();
  degrade(g, y, y + h, ['#0a0620', '#2a1048', '#5a1a4a'], x, x + w);
  g.translate(0, 0);
  skyline(g, y + h, seed, { hmin: h * .3, hmax: h * .9, couleur: '#140c28' });
  skyline(g, y + h + 10, seed + 3, { hmin: h * .2, hmax: h * .5, couleur: '#0a0618', fen: .3 });
  g.restore();
  g.strokeStyle = '#2a2a3a'; g.lineWidth = 6; g.strokeRect(x, y, w, h);
  g.lineWidth = 3; for (let xx = x + w / 4; xx < x + w; xx += w / 4) { g.beginPath(); g.moveTo(xx, y); g.lineTo(xx, y + h); g.stroke(); }
}

// ---- Les décors ----------------------------------------------------------------------
const DECORS = {
  // L'extérieur de l'immeuble (cinématique d'ouverture)
  immeuble(g) {
    ciel(g, 300);
    skyline(g, 300, 11, { hmin: 120, hmax: 260 });
    // l'immeuble moderne du héros, au centre
    g.fillStyle = '#1e1a34'; g.fillRect(300, 20, 360, 300);
    for (let y = 40; y < 290; y += 34) for (let x = 320; x < 640; x += 44) {
      g.fillStyle = (x * 7 + y) % 5 ? '#2a3a6a' : '#ffd86a'; g.globalAlpha = (x * 7 + y) % 5 ? .6 : .8; g.fillRect(x, y, 28, 20); g.globalAlpha = 1;
    }
    cadreNeon(g, 300, 20, 360, 300, '#35e0ff', 2);
    neon(g, 'RÉSIDENCE ÉTOILE', 480, 34, '#f2698c', 16);
    g.fillStyle = '#0c0a14'; g.fillRect(430, 230, 100, 90);
    g.fillStyle = '#ffd86a'; g.globalAlpha = .25; g.fillRect(436, 236, 88, 84); g.globalAlpha = 1;
    pave(g, 320, ['#1a1828', '#201d30'], 46);
    // le ruban de police devant la porte
    g.save(); g.translate(0, 0);
    for (const [x0, y0, x1, y1] of [[380, 300, 580, 318], [384, 322, 576, 302]]) {
      g.strokeStyle = '#ffd83a'; g.lineWidth = 7; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
      g.strokeStyle = '#111'; g.lineWidth = 7; g.setLineDash([10, 14]); g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); g.setLineDash([]);
    }
    g.fillStyle = '#c9ccd4'; g.fillRect(376, 290, 6, 46); g.fillRect(578, 290, 6, 46);
    g.restore();
    voiturePolice(g, 170, 470, 1); voiturePolice(g, 800, 430, -1);
    lampadaire(g, 90, 360); lampadaire(g, 880, 360);
  },
  // L'appartement retourné
  appartement(g) {
    degrade(g, 0, 250, ['#2a2236', '#342a42']);
    g.fillStyle = '#3a2f48'; for (let x = 0; x < W; x += 60) g.fillRect(x, 0, 2, 250);
    fenetrePano(g, 560, 40, 330, 170, 21);
    g.fillStyle = '#1a1424'; g.fillRect(0, 238, W, 12);
    parquet(g, 250, '#4a3428', '#3e2a20');
    // les meubles renversés, les traces de lutte
    g.fillStyle = '#5a2a3a'; g.save(); g.translate(240, 330); g.rotate(-.35); g.fillRect(-70, -24, 140, 40); g.fillStyle = '#6a3448'; g.fillRect(-70, -40, 140, 18); g.restore();
    g.fillStyle = '#3a2a1e'; g.save(); g.translate(700, 420); g.rotate(.9); g.fillRect(-40, -12, 80, 24); g.restore();
    g.fillStyle = '#2a1e16'; g.fillRect(660, 438, 6, 30); g.fillRect(716, 400, 6, 30);
    // des papiers, du verre brisé, un cadre au sol
    const r = graine(5);
    for (let i = 0; i < 22; i++) { g.fillStyle = r() < .5 ? '#e8e4d8' : '#cfe6f6'; g.save(); g.translate(120 + r() * 720, 300 + r() * 260); g.rotate(r() * 3); g.fillRect(-6, -4, 12 * (.5 + r()), 8 * (.4 + r() * .6)); g.restore(); }
    g.fillStyle = '#6a4a2a'; g.save(); g.translate(470, 470); g.rotate(.2); g.fillRect(-16, -12, 32, 24); g.fillStyle = '#e8d8c0'; g.fillRect(-12, -8, 24, 16); g.restore();
    // la lampe tombée
    g.strokeStyle = '#c9ccd4'; g.lineWidth = 4; g.beginPath(); g.moveTo(90, 520); g.lineTo(190, 470); g.stroke();
    g.fillStyle = '#ffd86a'; g.beginPath(); g.ellipse(195, 466, 18, 12, -.4, 0, TAU); g.fill();
    porte(g, 60, 118, 72, 124, '#3a2a20');
  },
  // Salle 1 : le hall
  hall(g) {
    degrade(g, 0, 250, ['#3a3226', '#4a3e2c']);
    g.fillStyle = '#5a4a34'; for (let x = 0; x < W; x += 80) g.fillRect(x, 0, 6, 250);
    g.fillStyle = '#2a2218'; g.fillRect(0, 236, W, 14);
    // l'ascenseur
    g.fillStyle = '#8a8e99'; g.fillRect(400, 70, 160, 170);
    g.fillStyle = '#6a6e79'; g.fillRect(410, 80, 68, 160); g.fillRect(482, 80, 68, 160);
    g.fillStyle = '#ffd86a'; g.fillRect(468, 50, 24, 12);
    g.font = '9px "Archivo Black"'; g.fillStyle = '#3a2a10'; g.textAlign = 'center'; g.fillText('3', 480, 59);
    // carrelage en damier, usé
    for (let y = 250; y < H; y += 32) for (let x = 0; x < W; x += 32) { g.fillStyle = ((x + y) / 32) % 2 ? '#c8bfa8' : '#8a7e66'; g.fillRect(x, y, 32, 32); }
    degrade(g, 250, H, ['rgba(0,0,0,.05)', 'rgba(0,0,0,.35)']);
    g.fillStyle = '#7a2a2a'; g.fillRect(380, 260, 200, 340);
    g.fillStyle = '#8a3434'; g.fillRect(392, 260, 176, 340);
    // boîtes aux lettres
    for (let i = 0; i < 12; i++) { g.fillStyle = '#6a5a3a'; g.fillRect(620 + (i % 6) * 34, 110 + (i / 6 | 0) * 40, 30, 34); g.fillStyle = '#2a2016'; g.fillRect(626 + (i % 6) * 34, 120 + (i / 6 | 0) * 40, 18, 3); }
    porte(g, 140, 116, 90, 128, '#4a3820', '#ffd86a');
    neon(g, 'SORTIE', 185, 100, '#5df08a', 12);
  },
  // Salle 2 : le centre-ville
  centreville(g) {
    ciel(g, 230);
    skyline(g, 232, 31, { hmin: 140, hmax: 230 });
    skyline(g, 240, 37, { hmin: 60, hmax: 140, couleur: '#1a1230', fen: .6 });
    affiche(g, 60, 40, 170, 90, ['#3a0a4a', '#8a1a6a'], 'AERO COLA', '#f2698c');
    affiche(g, 380, 20, 200, 70, ['#0a2a4a', '#1a6a8a'], 'DISQUE D\'OR', '#35e0ff');
    affiche(g, 730, 50, 170, 80, ['#4a2a0a', '#8a5a1a'], 'VIEUX THÉÂTRE', '#ffd83a');
    g.fillStyle = '#0c0a18'; g.fillRect(0, 238, W, 10);
    pave(g, 248, ['#1e1b2e', '#262238'], 48);
    // la fontaine au centre de la place
    ombreSol(g, 480, 420, 120, 26);
    g.fillStyle = '#4a4660'; g.beginPath(); g.ellipse(480, 400, 110, 34, 0, 0, TAU); g.fill();
    g.fillStyle = '#1a4a6a'; g.beginPath(); g.ellipse(480, 396, 96, 26, 0, 0, TAU); g.fill();
    g.fillStyle = '#5a5670'; g.fillRect(470, 340, 20, 56);
    lampadaire(g, 120, 300, 170, '#f2698c'); lampadaire(g, 820, 300, 170, '#35e0ff');
  },
  // Salle 3 : la rue des Étoiles Noires
  rue(g) {
    degrade(g, 0, 250, ['#08060e', '#14101e']);
    // les façades serrées de chaque côté
    g.fillStyle = '#1e1a26'; g.fillRect(0, 0, W, 240);
    for (let x = 0; x < W; x += 150) { g.fillStyle = x % 300 ? '#241e2e' : '#1a1622'; g.fillRect(x, 0, 148, 240); }
    for (let x = 20; x < W; x += 75) for (let y = 30; y < 160; y += 60) { g.fillStyle = '#0c0a12'; g.fillRect(x, y, 34, 40); g.fillStyle = (x + y) % 7 === 0 ? 'rgba(255,216,106,.35)' : 'rgba(53,224,255,.06)'; g.fillRect(x + 3, y + 3, 28, 34); }
    graffiti(g, 'KIRKITO TE VOIT', 250, 205, '#ff5340', -.05, 30);
    graffiti(g, "T'ES MORT", 690, 190, '#5df08a', .04, 34);
    neon(g, 'N°42', 880, 120, '#f2698c', 18);
    porte(g, 845, 136, 70, 104, '#2a1a1a', '#f2698c');
    g.fillStyle = '#0a0810'; g.fillRect(0, 238, W, 10);
    pave(g, 248, ['#16141e', '#1b1824'], 40);
    // les flaques
    g.fillStyle = 'rgba(53,224,255,.08)'; for (const [x, y, w] of [[200, 430, 90], [600, 520, 120], [420, 330, 60]]) { g.beginPath(); g.ellipse(x, y, w, w * .18, 0, 0, TAU); g.fill(); }
    // la poubelle renversée
    g.save(); g.translate(130, 330); g.rotate(1.45);
    g.fillStyle = '#3a4a3a'; g.fillRect(-26, -22, 52, 46); g.fillStyle = '#2a362a'; for (let i = -20; i < 26; i += 9) g.fillRect(i, -22, 3, 46);
    g.restore();
    const r = graine(9);
    for (let i = 0; i < 12; i++) { g.fillStyle = ['#8a8a7a', '#5a6a5a', '#c8c0a8'][i % 3]; g.fillRect(150 + r() * 120, 330 + r() * 60, 8 + r() * 10, 6 + r() * 6); }
    lampadaire(g, 520, 300, 170, '#ffd86a');
  },
  // Salle 4 : le toit
  toit(g) {
    ciel(g, 260);
    skyline(g, 262, 51, { hmin: 60, hmax: 200 });
    skyline(g, 262, 57, { hmin: 30, hmax: 90, couleur: '#1a1230', fen: .6 });
    g.fillStyle = '#3a3646'; g.fillRect(0, 250, W, 16);
    g.fillStyle = '#2a2836'; g.fillRect(0, 262, W, H - 262);
    for (let y = 270; y < H; y += 26) { g.fillStyle = 'rgba(255,255,255,.03)'; g.fillRect(0, y, W, 2); }
    // les climatiseurs, les tuyaux, l'antenne
    g.fillStyle = '#5a5e6a'; g.fillRect(40, 470, 90, 70); g.fillStyle = '#3a3e48'; g.beginPath(); g.arc(85, 505, 26, 0, TAU); g.fill();
    g.fillStyle = '#4a4e58'; g.fillRect(860, 300, 14, 220); g.fillRect(820, 300, 80, 10);
    g.strokeStyle = '#4a4e58'; g.lineWidth = 8; g.beginPath(); g.moveTo(0, 560); g.lineTo(300, 560); g.lineTo(300, H); g.stroke();
    neon(g, 'AEROPOLIS', 480, 210, '#35e0ff', 26);
  },
  // Salle 5 : le couloir de Neegy
  couloir(g) {
    degrade(g, 0, 250, ['#0a0810', '#161220']);
    for (let x = 30; x < W; x += 180) {
      porte(g, x, 104, 80, 136, '#1e1a2a', x % 360 ? '#ffd83a' : '#35e0ff');
      g.fillStyle = '#ffd83a'; g.globalAlpha = .1; g.fillRect(x - 10, 236, 100, 30); g.globalAlpha = 1;
    }
    g.fillStyle = '#ffd83a'; for (let x = 0; x < W; x += 6) g.fillRect(x, 60, 3, 2);
    g.fillStyle = '#0a0810'; g.fillRect(0, 238, W, 10);
    for (let y = 248; y < H; y += 30) { g.fillStyle = (y / 30 | 0) % 2 ? '#1a1622' : '#16131e'; g.fillRect(0, y, W, 30); }
    // le tapis doré jusqu'au bureau
    g.fillStyle = '#4a3a10'; g.fillRect(0, 380, W, 70); g.fillStyle = '#6a5418'; g.fillRect(0, 386, W, 58);
    g.fillStyle = '#ffd83a'; g.globalAlpha = .4; g.fillRect(0, 388, W, 2); g.fillRect(0, 440, W, 2); g.globalAlpha = 1;
    porte(g, 870, 90, 80, 150, '#5a4410', '#ffd83a');
    neon(g, 'NEEGY', 910, 74, '#ffd83a', 14);
  },
  // Salle 6 : le bureau de Neegy
  bureau(g) {
    degrade(g, 0, 260, ['#0a0812', '#14101e']);
    fenetrePano(g, 40, 20, 880, 210, 77);
    g.fillStyle = '#0c0a14'; g.fillRect(0, 230, W, 18);
    g.fillStyle = '#ffd83a'; g.fillRect(0, 230, W, 3);
    // le sol de marbre noir aux veines dorées
    degrade(g, 248, H, ['#16131e', '#0e0c14']);
    g.strokeStyle = 'rgba(255,216,58,.18)'; g.lineWidth = 1.5;
    const r = graine(13);
    for (let i = 0; i < 16; i++) { g.beginPath(); let x = r() * W, y = 250 + r() * 350; g.moveTo(x, y); for (let j = 0; j < 4; j++) { x += 40 + r() * 60; y += (r() - .5) * 50; g.lineTo(x, y); } g.stroke(); }
    // le grand bureau de verre
    ombreSol(g, 480, 300, 150, 18);
    g.fillStyle = 'rgba(160,220,255,.25)'; g.fillRect(340, 262, 280, 36);
    g.strokeStyle = 'rgba(200,240,255,.6)'; g.lineWidth = 2; g.strokeRect(340, 262, 280, 36);
    g.fillStyle = '#ffd83a'; g.fillRect(350, 298, 6, 22); g.fillRect(604, 298, 6, 22);
    cadreNeon(g, 6, 6, W - 12, 240, '#35e0ff', 2);
  },
  // Le vaisseau AEROWORLD
  vaisseau(g) {
    // le mur blanc courbé, les hublots sur l'espace
    degrade(g, 0, 250, ['#d8e4f0', '#eef4fa']);
    for (const x of [70, 330, 590]) {
      g.fillStyle = '#c0ccd8'; g.beginPath(); g.roundRect(x - 6, 34, 232, 132, 34); g.fill();
      g.save(); g.beginPath(); g.roundRect(x, 40, 220, 120, 30); g.clip();
      degrade(g, 40, 160, ['#020210', '#0a0a2a', '#1a0a3a'], x, x + 220);
      const r = graine(x);
      for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(255,255,255,${.3 + r() * .7})`; g.fillRect(x + r() * 220, 40 + r() * 120, 1.5, 1.5); }
      if (x === 330) { // la planète AEROWORLD
        const d = g.createRadialGradient(400, 150, 10, 420, 170, 90); d.addColorStop(0, '#5df0ff'); d.addColorStop(.6, '#2a6ab0'); d.addColorStop(1, '#0a1a3a');
        g.fillStyle = d; g.beginPath(); g.arc(430, 180, 80, 0, TAU); g.fill();
        g.strokeStyle = 'rgba(255,216,106,.6)'; g.lineWidth = 3; g.beginPath(); g.ellipse(430, 180, 120, 18, -.2, 0, TAU); g.stroke();
      }
      g.restore();
      cadreNeon(g, x, 40, 220, 120, '#35e0ff', 2);
    }
    g.fillStyle = '#9aaac0'; g.fillRect(0, 232, W, 16);
    g.fillStyle = '#35e0ff'; g.fillRect(0, 240, W, 3);
    // le sol blanc, ses dalles et ses lignes de lumière
    degrade(g, 248, H, ['#e4ecf4', '#c8d4e2']);
    g.strokeStyle = 'rgba(80,110,150,.18)'; g.lineWidth = 2;
    for (let x = 0; x < W; x += 80) { g.beginPath(); g.moveTo(x, 248); g.lineTo(x - (x - 480) * .25, H); g.stroke(); }
    for (let y = 290; y < H; y += 50) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
    g.fillStyle = 'rgba(53,224,255,.5)'; g.fillRect(0, 590, W, 3);
  },
};

// Les zones du vaisseau, dessinées par-dessus (elles changent avec la partie)
export function dessinerDecor(g, salle, t) {
  if (!salle) { g.fillStyle = '#05080f'; g.fillRect(0, 0, W, H); return; }
  const k = g.canvas.width / W;
  const fn = DECORS[salle.decor];
  if (fn) {
    const c = peint(salle.decor, k, fn);
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(c, 0, 0); g.restore();
  }
  vivant(g, salle.decor, t);
}

// Ce qui bouge dans chaque décor
function vivant(g, id, t) {
  if (id === 'immeuble') {
    // les gyrophares
    for (const [x, y] of [[170, 426], [800, 386]]) {
      const a = Math.sin(t * 10) > 0;
      g.save(); g.globalAlpha = .9; g.fillStyle = a ? '#ff2a3a' : '#2a6aff';
      g.shadowColor = g.fillStyle; g.shadowBlur = 24; g.fillRect(x - 12, y - 4, 24, 7); g.restore();
      g.save(); g.globalAlpha = .08; g.fillStyle = a ? '#ff2a3a' : '#2a6aff'; g.fillRect(0, 0, W, H); g.restore();
    }
  }
  if (id === 'rue') {
    // le lampadaire qui clignote
    const on = (Math.sin(t * 23) + Math.sin(t * 7.3)) > -.4;
    if (on) { g.save(); const d = g.createRadialGradient(548, 140, 4, 548, 300, 180); d.addColorStop(0, 'rgba(255,216,106,.35)'); d.addColorStop(1, 'rgba(255,216,106,0)'); g.fillStyle = d; g.fillRect(360, 120, 380, 360); g.restore(); }
  }
  if (id === 'centreville' || id === 'toit' || id === 'bureau') {
    // le néon d'une enseigne qui grésille
    if (Math.sin(t * 31) > .93) { g.save(); g.globalAlpha = .06; g.fillStyle = '#f2698c'; g.fillRect(0, 0, W, 240); g.restore(); }
  }
  if (id === 'vaisseau') {
    // les lignes de lumière qui courent au sol
    g.save(); g.fillStyle = 'rgba(53,224,255,.55)';
    const x = (t * 160) % (W + 200) - 100; g.fillRect(x, 589, 90, 5);
    g.restore();
  }
}

// La pluie fine d'Aeropolis et le voile sur les extérieurs
export function dessinerDevant(g, salle, t) {
  if (!salle) return;
  if (['immeuble', 'centreville', 'rue', 'toit'].includes(salle.decor)) {
    g.save(); g.strokeStyle = 'rgba(180,200,255,.22)'; g.lineWidth = 1;
    g.beginPath();
    for (let i = 0; i < 90; i++) {
      const x = (i * 97.3 + t * 60) % (W + 40) - 20, y = (i * 53.7 + t * 620) % (H + 40) - 20;
      g.moveTo(x, y); g.lineTo(x - 3, y + 14);
    }
    g.stroke(); g.restore();
  }
  // une vignette douce sur les bords
  const d = g.createRadialGradient(W / 2, H / 2, H * .45, W / 2, H / 2, H * .95);
  d.addColorStop(0, 'rgba(0,0,0,0)'); d.addColorStop(1, salle.decor === 'vaisseau' ? 'rgba(20,40,80,.18)' : 'rgba(0,0,10,.5)');
  g.fillStyle = d; g.fillRect(0, 0, W, H);
}

export { caisse, plante, ombreSol, neon };
