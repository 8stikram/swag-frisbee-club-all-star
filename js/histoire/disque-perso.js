// ---------------------------------------------------------------------------
// LE DISQUE DU HÉROS (mode histoire) : un disque du jeu au choix, ou un disque
// dessiné soi-même au pixel (32×32, rond).
//
// Dans la sauvegarde : partie.heros.disque = null (le disque du versus, comme
// avant), un id de DISC_SKINS, ou 'perso' ; partie.heros.disquePerso = le
// dessin, une chaîne courte « px1:<couleurs>:<pixels> » :
//   - <couleurs> : les couleurs utilisées, 6 chiffres hexa chacune, collées ;
//   - <pixels> : les pixels DANS le rond seulement, ligne par ligne, en plages
//     (un caractère pour la couleur — 0 = vide —, un pour la longueur - 1).
// Ce qui part avec l'apparence (et en coop) : l'id du disque, ou ce dessin.
// ---------------------------------------------------------------------------
import { DISC_SKINS, skinDebloque, drawSkinDisc, getSkinId } from '../data/skins.js';
import { sfx } from '../audio/audio.js';

export const TAILLE = 32;
const N = TAILLE * TAILLE;
// la couleur d'un pixel vide : le plastique blanc du disque
export const FOND = '#f2f2f4';
// toujours offerts en mode histoire, même pas encore achetés en versus
export const DISQUES_OFFERTS = ['captain', 'galaxy', 'gelatine'];
export const PALETTE = ['#111318', '#f2f2f4', '#9aa0ae', '#4a5068', '#c8302a', '#e5384f', '#ff8c1a', '#ffd83a',
  '#5df08a', '#2fbf8a', '#35e0ff', '#2f6bff', '#6a3ad0', '#b45cff', '#f2698c', '#8a5a2a'];
const ALPHA = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ-_';

// Les pixels qui sont dans le rond
export const MASQUE = new Uint8Array(N);
for (let y = 0; y < TAILLE; y++) for (let x = 0; x < TAILLE; x++) {
  const dx = x + .5 - TAILLE / 2, dy = y + .5 - TAILLE / 2;
  MASQUE[y * TAILLE + x] = dx * dx + dy * dy <= (TAILLE / 2) * (TAILLE / 2) ? 1 : 0;
}

export const estPerso = v => typeof v === 'string' && v.startsWith('px1:');

// ---- coder / décoder un dessin --------------------------------------------------
// pix : tableau de N cases, null (vide) ou '#rrggbb'
export function encoder(pix) {
  const couleurs = [];
  const idx = new Array(N).fill(0);
  for (let i = 0; i < N; i++) {
    const c = pix[i];
    if (!MASQUE[i] || !c) continue;
    let k = couleurs.indexOf(c);
    if (k < 0) {
      if (couleurs.length < ALPHA.length - 1) { couleurs.push(c); k = couleurs.length - 1; }
      else k = plusProche(c, couleurs);
    }
    idx[i] = k + 1;
  }
  let s = '', cur = -1, n = 0;
  const pousser = () => { if (n) s += ALPHA[cur] + ALPHA[n - 1]; };
  for (let i = 0; i < N; i++) {
    if (!MASQUE[i]) continue;
    if (idx[i] === cur && n < ALPHA.length) { n++; continue; }
    pousser(); cur = idx[i]; n = 1;
  }
  pousser();
  return 'px1:' + couleurs.map(c => c.slice(1).toLowerCase()).join('') + ':' + s;
}
function plusProche(c, liste) {
  const v = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const a = v(c); let m = 0, dm = Infinity;
  liste.forEach((h, i) => { const b = v(h), d = (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2; if (d < dm) { dm = d; m = i; } });
  return m;
}
export function decoder(code) {
  const pix = new Array(N).fill(null);
  if (!estPerso(code)) return pix;
  const [, hex = '', s = ''] = code.split(':');
  const couleurs = [];
  for (let i = 0; i + 6 <= hex.length; i += 6) couleurs.push('#' + hex.slice(i, i + 6));
  let i = 0;
  const suivant = () => { while (i < N && !MASQUE[i]) i++; };
  for (let k = 0; k + 1 < s.length; k += 2) {
    const c = ALPHA.indexOf(s[k]), n = ALPHA.indexOf(s[k + 1]) + 1;
    for (let r = 0; r < n; r++) { suivant(); if (i >= N) break; pix[i] = c > 0 ? couleurs[c - 1] || null : null; i++; }
  }
  return pix;
}

// ---- le dessin, en image (gardée) -----------------------------------------------
const IMAGES = new Map();
export function imageDisque(code) {
  if (IMAGES.has(code)) return IMAGES.get(code);
  const pix = decoder(code);
  const c = document.createElement('canvas'); c.width = TAILLE; c.height = TAILLE;
  const g = c.getContext('2d');
  for (let i = 0; i < N; i++) {
    if (!MASQUE[i]) continue;
    g.fillStyle = pix[i] || FOND; g.fillRect(i % TAILLE, (i / TAILLE) | 0, 1, 1);
  }
  if (IMAGES.size > 40) IMAGES.delete(IMAGES.keys().next().value);
  IMAGES.set(code, c);
  return c;
}
export function dessinerDisquePerso(g, x, y, r, code, rot = 0) {
  const im = imageDisque(code);
  g.save();
  g.translate(x, y); g.rotate(rot);
  g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.clip();
  const lisse = g.imageSmoothingEnabled;
  g.imageSmoothingEnabled = false;
  g.drawImage(im, -r, -r, r * 2, r * 2);
  g.imageSmoothingEnabled = lisse;
  g.restore();
  g.save();
  g.strokeStyle = 'rgba(17,19,24,.55)'; g.lineWidth = Math.max(.8, r * .08);
  g.beginPath(); g.arc(x, y, r - g.lineWidth / 2, 0, Math.PI * 2); g.stroke();
  g.restore();
}

// Le disque d'un héros, quel que soit son choix (null : celui du versus)
export function dessinerDisqueHeros(g, x, y, r, choix, rot = 0) {
  if (estPerso(choix)) { dessinerDisquePerso(g, x, y, r, choix, rot); return; }
  const id = choix && DISC_SKINS.some(s => s.id === choix) ? choix : getSkinId();
  drawSkinDisc(g, x, y, r, id, rot);
}
// Ce qu'un perso du moteur tient : lu dans son apparence (undefined : le versus)
export const disqueDuPerso = j => (j && j.hd && j.hd.apparence ? j.hd.apparence.disque : undefined);

// Ce qui part avec l'apparence du héros
export function choixDisque(heros) {
  if (!heros) return null;
  if (heros.disque === 'perso') return estPerso(heros.disquePerso) ? heros.disquePerso : null;
  return heros.disque && DISC_SKINS.some(s => s.id === heros.disque) ? heros.disque : null;
}
// En mode histoire : ce qui est débloqué en versus, plus quelques disques offerts
export const disqueLibre = s => DISQUES_OFFERTS.includes(s.id) || skinDebloque(s);

// ---- des disques qui tournent dans des canvas (tant qu'ils sont affichés) --------
// liste : [{ cv, choix, r }]
export function fairetourner(liste, racine) {
  const t0 = performance.now();
  function f(t) {
    if (!racine.isConnected) return;
    const a = (t - t0) / 1000 * 2.4;
    for (const o of liste) {
      const g = o.cv.getContext('2d');
      g.clearRect(0, 0, o.cv.width, o.cv.height);
      try { dessinerDisqueHeros(g, o.cv.width / 2, o.cv.height / 2, o.r || o.cv.width / 2 - 2, typeof o.choix === 'function' ? o.choix() : o.choix, a); } catch (e) { }
    }
    requestAnimationFrame(f);
  }
  requestAnimationFrame(f);
}

// =====================================================================================
// L'ÉDITEUR : crayon, gomme, pot de peinture, symétrie, annuler / refaire
// parent : l'écran où le poser ; code : le dessin de départ (ou null)
// o.palette(parent, couleur, surChoix, x, y) : la palette libre de la création
// o.fini(code | undefined) : undefined = annulé
// =====================================================================================
export function editeurDisque(parent, code, o = {}) {
  const ov = document.createElement('div');
  ov.className = 'hDisqueEd';
  ov.innerHTML = `<div class="fen">
      <div class="tete"><b>DESSINE TON DISQUE</b><span>32 × 32 PIXELS · IL TOURNE EN JEU</span></div>
      <div class="milieu">
        <div class="toile"><canvas class="dessin" width="384" height="384"></canvas></div>
        <div class="outils">
          <span class="hEtiquette">OUTIL</span>
          <div class="rang outil">
            <button class="hBtn petit" data-o="crayon">✏ CRAYON</button><button class="hBtn petit" data-o="gomme">⌫ GOMME</button><button class="hBtn petit" data-o="pot">🪣 POT</button>
          </div>
          <span class="hEtiquette">SYMÉTRIE</span>
          <div class="rang sym">
            <button class="hBtn petit" data-s="0">AUCUNE</button><button class="hBtn petit" data-s="1">↔ MIROIR</button><button class="hBtn petit" data-s="2">✚ 4 CÔTÉS</button>
          </div>
          <span class="hEtiquette">COULEURS</span>
          <div class="hCouleurs pal"></div>
          <div class="rang">
            <button class="hBtn petit annuler" title="Ctrl+Z">↶ ANNULER</button><button class="hBtn petit refaire" title="Ctrl+Y">↷ REFAIRE</button><button class="hBtn petit rouge effacer">TOUT EFFACER</button>
          </div>
          <div class="apercus">
            <div><canvas class="petit" width="24" height="24"></canvas><small>EN JEU</small></div>
            <div><canvas class="grand" width="96" height="96"></canvas><small>EN GRAND</small></div>
          </div>
        </div>
      </div>
      <div class="hPied"><span class="hAide">Clique ou glisse pour dessiner. Le blanc, c'est le plastique du disque.</span><span style="flex:1"></span>
        <button class="hBtn quitter">ANNULER</button><button class="hBtn vert garder">GARDER CE DISQUE ✓</button></div>
    </div>`;
  parent.appendChild(ov);
  const cv = ov.querySelector('.dessin'), g = cv.getContext('2d');
  const K = cv.width / TAILLE;
  let pix = decoder(code);
  let outil = 'crayon', sym = 1, couleur = PALETTE[0];
  const avant = [], apres = [];

  // ---- le dessin à l'écran ------------------------------------------------------
  function peindre() {
    g.clearRect(0, 0, cv.width, cv.height);
    for (let i = 0; i < N; i++) {
      const x = i % TAILLE, y = (i / TAILLE) | 0;
      if (!MASQUE[i]) { g.fillStyle = (x + y) % 2 ? '#1a2240' : '#141a32'; g.fillRect(x * K, y * K, K, K); continue; }
      g.fillStyle = pix[i] || FOND; g.fillRect(x * K, y * K, K, K);
    }
    // la grille
    g.strokeStyle = 'rgba(128,136,160,.28)'; g.lineWidth = 1;
    g.beginPath();
    for (let k = 1; k < TAILLE; k++) { g.moveTo(k * K + .5, 0); g.lineTo(k * K + .5, cv.height); g.moveTo(0, k * K + .5); g.lineTo(cv.width, k * K + .5); }
    g.stroke();
    // les axes de symétrie
    if (sym) {
      g.strokeStyle = 'rgba(242,105,140,.75)'; g.lineWidth = 2; g.setLineDash([6, 6]);
      g.beginPath(); g.moveTo(cv.width / 2, 0); g.lineTo(cv.width / 2, cv.height);
      if (sym === 2) { g.moveTo(0, cv.height / 2); g.lineTo(cv.width, cv.height / 2); }
      g.stroke(); g.setLineDash([]);
    }
    g.strokeStyle = '#35e0ff'; g.lineWidth = 3;
    g.beginPath(); g.arc(cv.width / 2, cv.height / 2, cv.width / 2 - 1.5, 0, Math.PI * 2); g.stroke();
    apercuCode = encoder(pix);
  }
  let apercuCode = null;

  // ---- les outils -------------------------------------------------------------
  const miroirs = (x, y) => {
    const l = [[x, y]];
    if (sym >= 1) l.push([TAILLE - 1 - x, y]);
    if (sym === 2) l.push([x, TAILLE - 1 - y], [TAILLE - 1 - x, TAILLE - 1 - y]);
    return l;
  };
  function poser(x, y) {
    const c = outil === 'gomme' ? null : couleur;
    for (const [a, b] of miroirs(x, y)) { const i = b * TAILLE + a; if (MASQUE[i]) pix[i] = c; }
  }
  function remplir(x, y) {
    for (const [a, b] of miroirs(x, y)) {
      const i0 = b * TAILLE + a;
      if (!MASQUE[i0]) continue;
      const cible = pix[i0], c = couleur;
      if (cible === c) continue;
      const pile = [i0];
      while (pile.length) {
        const i = pile.pop();
        if (!MASQUE[i] || pix[i] !== cible) continue;
        pix[i] = c;
        const px = i % TAILLE;
        if (px > 0) pile.push(i - 1);
        if (px < TAILLE - 1) pile.push(i + 1);
        if (i >= TAILLE) pile.push(i - TAILLE);
        if (i < N - TAILLE) pile.push(i + TAILLE);
      }
    }
  }
  const memoriser = () => { avant.push(pix.slice()); if (avant.length > 60) avant.shift(); apres.length = 0; };
  function annuler() { if (!avant.length) return; apres.push(pix); pix = avant.pop(); sfx('move'); peindre(); majBoutons(); }
  function refaire() { if (!apres.length) return; avant.push(pix); pix = apres.pop(); sfx('move'); peindre(); majBoutons(); }

  const case_ = e => {
    const r = cv.getBoundingClientRect();
    return [Math.floor((e.clientX - r.left) / r.width * TAILLE), Math.floor((e.clientY - r.top) / r.height * TAILLE)];
  };
  let bas = false, dernier = null;
  cv.onpointerdown = e => {
    if (e.button !== 0) return;
    ov.querySelectorAll('.hPalette').forEach(p => p.remove());
    const [x, y] = case_(e);
    if (x < 0 || y < 0 || x >= TAILLE || y >= TAILLE) return;
    memoriser();
    if (outil === 'pot') { remplir(x, y); sfx('select'); peindre(); majBoutons(); return; }
    bas = true; dernier = [x, y];
    cv.setPointerCapture(e.pointerId);
    poser(x, y); peindre(); majBoutons();
  };
  cv.onpointermove = e => {
    if (!bas) return;
    const [x, y] = case_(e);
    // une ligne depuis la dernière case : pas de trous quand on va vite
    const [x0, y0] = dernier, n = Math.max(Math.abs(x - x0), Math.abs(y - y0));
    for (let k = 1; k <= n; k++) {
      const a = Math.round(x0 + (x - x0) * k / n), b = Math.round(y0 + (y - y0) * k / n);
      if (a >= 0 && b >= 0 && a < TAILLE && b < TAILLE) poser(a, b);
    }
    dernier = [x, y];
    if (n) peindre();
  };
  cv.onpointerup = cv.onpointercancel = () => { bas = false; };

  // ---- les boutons ------------------------------------------------------------
  const bOutils = ov.querySelectorAll('[data-o]'), bSym = ov.querySelectorAll('[data-s]');
  const bAnn = ov.querySelector('.annuler'), bRef = ov.querySelector('.refaire');
  function majBoutons() {
    bOutils.forEach(b => b.classList.toggle('sel', b.dataset.o === outil));
    bSym.forEach(b => b.classList.toggle('sel', +b.dataset.s === sym));
    bAnn.disabled = !avant.length; bRef.disabled = !apres.length;
  }
  bOutils.forEach(b => b.onclick = () => { outil = b.dataset.o; sfx('move'); majBoutons(); });
  bSym.forEach(b => b.onclick = () => { sym = +b.dataset.s; sfx('move'); peindre(); majBoutons(); });
  bAnn.onclick = annuler; bRef.onclick = refaire;
  ov.querySelector('.effacer').onclick = () => { if (pix.every(c => !c)) return; memoriser(); pix = new Array(N).fill(null); sfx('deny'); peindre(); majBoutons(); };

  const pal = ov.querySelector('.pal');
  function majPalette() {
    pal.innerHTML = '';
    for (const c of PALETTE) {
      const p = document.createElement('div');
      p.className = 'hPastille' + (c === couleur ? ' on' : ''); p.style.background = c;
      p.onclick = () => { couleur = c; if (outil === 'gomme') outil = 'crayon'; sfx('move'); majPalette(); majBoutons(); };
      pal.appendChild(p);
    }
    const lib = document.createElement('div');
    lib.className = 'hPastille libre' + (!PALETTE.includes(couleur) ? ' on' : '');
    lib.title = 'Couleur libre';
    if (!PALETTE.includes(couleur)) lib.style.boxShadow = `inset 0 0 0 .6cqh ${couleur}`;
    lib.onclick = ev => {
      ev.stopPropagation();
      if (!o.palette) return;
      const rb = ov.getBoundingClientRect(), rl = lib.getBoundingClientRect();
      o.palette(ov, couleur, (c, enCours) => { couleur = c; if (outil === 'gomme') outil = 'crayon'; if (!enCours) { majPalette(); majBoutons(); } },
        Math.min(rl.left - rb.left, rb.width * .66), Math.min(rl.bottom - rb.top + 6, rb.height * .45));
    };
    pal.appendChild(lib);
  }

  // ---- clavier : Ctrl+Z / Ctrl+Y (rien d'autre ne passe pendant l'édition) -------
  function clavier(e) {
    if (!ov.isConnected) { window.removeEventListener('keydown', clavier, true); return; }
    if (e.target && e.target.tagName === 'INPUT') return;
    const k = e.key.toLowerCase();
    if ((e.ctrlKey || e.metaKey) && k === 'z') { e.preventDefault(); e.stopPropagation(); if (e.shiftKey) refaire(); else annuler(); }
    else if ((e.ctrlKey || e.metaKey) && k === 'y') { e.preventDefault(); e.stopPropagation(); refaire(); }
    else if (k === 'escape') { e.preventDefault(); e.stopPropagation(); fermer(undefined); }
  }
  window.addEventListener('keydown', clavier, true);

  function fermer(res) {
    window.removeEventListener('keydown', clavier, true);
    ov.remove();
    if (o.fini) o.fini(res);
  }
  ov.querySelector('.quitter').onclick = () => { sfx('select'); fermer(undefined); };
  ov.querySelector('.garder').onclick = () => { sfx('special'); fermer(encoder(pix)); };

  fairetourner([
    { cv: ov.querySelector('canvas.petit'), choix: () => apercuCode, r: 11 },
    { cv: ov.querySelector('canvas.grand'), choix: () => apercuCode, r: 44 },
  ], ov);
  majPalette(); majBoutons(); peindre();
  return ov;
}
