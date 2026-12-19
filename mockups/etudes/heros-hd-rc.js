// COPIE DE js/histoire/heros-hd.js, VERSION C (19/12/2026) : seuls changent
// tons8 (rampe de 8 tons, le doré en métal), palCorps (la peau dorée en métal) et
// la lecture des lettres â á à / ê é è dans composer.
// ---------------------------------------------------------------------------
// LE HÉROS DU MODE HISTOIRE (et tous les PNJ humains), COMPOSÉ À LA VOLÉE.
//
// Le prompt : « un seul gabarit (celui de base du jeu — comme Léon/Naruto) ».
// Les pièces (js/histoire/donnees/pieces-heros.js, fabriquées par
// mockups/etudes/hd_heros.py) sont posées sur le corps de base, aux couleurs
// choisies ; le dessin 64×80 obtenu est découpé exactement comme celui de
// Leon (mêmes calques, mêmes règles, mêmes pivots) : il s'anime donc avec SES
// poses — attente, course, lancer, dash, plongeon, étourdi.
//
// Une apparence :
//   { peau, yeux, cheveux: [id, couleur, pointes], haut: [id, c1, c2],
//     veste, bas, chaussures, lunettes, masque, bandeau, chapeau, pilosite,
//     arme: [id…], armure: [[id, c1, c2], …] }
// ---------------------------------------------------------------------------
import { HEROS } from './donnees/pieces-heros.js';   // (version C : pieces-heros-rc.js)
import { LEON_OMBRES_C_HD as LEON_HD } from '../render/hd/donnees/leon.js';
import { creerPerso, poseA } from '../render/hd/persos-hd.js';

const L = 64, H = 80;

// ---- Les tons : le même calcul que hd_heros.tons() --------------------------
function hsl(hex) {
  const r = parseInt(hex.slice(1, 3), 16) / 255, g = parseInt(hex.slice(3, 5), 16) / 255, b = parseInt(hex.slice(5, 7), 16) / 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2;
  if (mx === mn) return [0, 0, l];
  const d = mx - mn, s = l > .5 ? d / (2 - mx - mn) : d / (mx + mn);
  const h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, s, l];
}
function hexDe(h, s, l) {
  h = (((h % 360) + 360) % 360) / 360; l = Math.max(0, Math.min(1, l)); s = Math.max(0, Math.min(1, s));
  const f = (p, q, t) => { t = ((t % 1) + 1) % 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < .5 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; };
  let v;
  if (s === 0) v = [l, l, l];
  else { const q = l < .5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q; v = [f(p, q, h + 1 / 3), f(p, q, h), f(p, q, h - 1 / 3)]; }
  return '#' + v.map(c => Math.round(c * 255).toString(16).padStart(2, '0')).join('');
}
export function tons(base, peau = false) {
  const [h, s, l] = hsl(base);
  if (peau) return [hexDe(h - 3, s * .9, l + (1 - l) * .45), base, hexDe(h + 2, s * .92, l * .88),
    hexDe(h + 4, s * .78, l * .72), hexDe(h + 6, s * .6, l * .40)];
  return [hexDe(h - 4, s * .94, l + (1 - l) * .30), base, hexDe(h + 4, Math.min(1, s * 1.03), l * .78),
    hexDe(h + 8, s * .97, l * .60), hexDe(h + 10, s * .88, l * .36)];
}
// VERSION C : la rampe de 8 tons d'un emplacement (hd_heros_rc.tons8) : les
// 5 tons de tons(), puis l'éclat, la base claire, la demi-ombre.
// le DORÉ (Neegy, la fusion, les robots) devient un vrai métal : reflets
// spéculaires, ombres brunes (hd_heros_rc.est_dore / tons8_metal)
const estDore = hex => { const [h, s, l] = hsl(hex); return h >= 36 && h <= 54 && s >= .55 && l >= .42 && l <= .64; };
function tons8Metal(hex) {
  const [h, s, l] = hsl(hex);
  return [hexDe(h + 4, s, l + (1 - l) * .5), hex, hexDe(h - 7, Math.min(1, s * 1.05), l * .74),
    hexDe(h - 12, s * .95, l * .5), hexDe(h - 16, s * .85, l * .26),
    hexDe(h + 8, .9, .95), hexDe(h + 2, s, l + (1 - l) * .24), hexDe(h - 4, s, l * .87)];
}
export function tons8(base) {
  if (estDore(base)) return tons8Metal(base);
  const t = tons(base), [h, s, l] = hsl(base);
  return t.concat([hexDe(h - 6, s * .82, l + (1 - l) * .56), hexDe(h - 2, s * .97, l + (1 - l) * .14),
    hexDe(h + 2, Math.min(1, s * 1.02), l * .89)]);
}
// les lettres d'un emplacement : a-e puis â á à (couleur 1), f-j puis ê é è (couleur 2)
const EMPL1 = 'abcdeâáà', EMPL2 = 'fghijêéè';
// le rang d'un ton dans l'ancienne rampe de 5 (le découpage repère le trait : 4)
const RANG5 = [0, 1, 2, 3, 4, 0, 1, 2];
export function melange(a, b, k) {
  const pa = [1, 3, 5].map(i => parseInt(a.slice(i, i + 2), 16)), pb = [1, 3, 5].map(i => parseInt(b.slice(i, i + 2), 16));
  return '#' + pa.map((v, i) => Math.round(v + (pb[i] - v) * k).toString(16).padStart(2, '0')).join('');
}
const lum = hex => .299 * parseInt(hex.slice(1, 3), 16) + .587 * parseInt(hex.slice(3, 5), 16) + .114 * parseInt(hex.slice(5, 7), 16);

export const PIECES = HEROS.pieces;
export const PEAUX = HEROS.peaux;
export const CATEGORIES = HEROS.ordre;

export const APPARENCE_DEFAUT = {
  peau: '#f3caa4', yeux: '#2f7fe0',
  cheveux: ['court', '#5a3a22', null], pilosite: null,
  haut: ['tshirt', null, null], veste: null, bas: ['jean', null, null], chaussures: ['baskets', null, null],
  lunettes: null, masque: null, bandeau: null, chapeau: null, armure: [], arme: null,
};

function palCorps(peau, yeux, cheveux) {
  const t = tons(peau, true), [h, s, l] = hsl(peau);
  const y = tons(yeux);
  return { M: t[0], N: t[1], J: t[2], K: t[3], L: t[4], 4: hexDe(h - 8, Math.min(1, s + .25), l * .82),
    O: '#ffffff', y: y[0], z: y[1], 0: y[3], 1: '#0a1830', 2: tons(cheveux)[3],
    // une peau dorée : le métal (Neegy, la fusion, les robots)
    ...(estDore(peau) ? { M: hexDe(h + 6, .92, .9), N: peau, J: hexDe(h - 7, s, l * .74), K: hexDe(h - 12, s * .95, l * .5),
      L: hexDe(h - 16, s * .85, l * .26), 4: hexDe(h - 4, s, l * .86) } : {}) };
}
const choix = (v, i, def) => (v && v[i + 1]) || def;

// Les pièces portées, dans l'ordre des catégories
function portees(app) {
  const out = [];
  for (const cat of CATEGORIES) {
    const v = app[cat];
    if (!v) continue;
    const liste = cat === 'armure' ? v : [v];
    for (const ch of liste) {
      if (!ch) continue;
      const c = Array.isArray(ch) ? ch : [ch];
      const p = PIECES[cat] && PIECES[cat][c[0]];
      if (p) out.push({ cat, p, ch: c });
    }
  }
  return out;
}
const remplir = (cible, rangees, fn) => {
  for (const [y, x0, s] of rangees) for (let i = 0; i < s.length; i++) if (s[i] !== '.') fn(x0 + i, y, s[i]);
};

// Le dessin 64×80, calque par calque : Map « x,y » -> couleur (et son ton)
export function composer(app) {
  app = { ...APPARENCE_DEFAUT, ...app };
  const ch = app.cheveux, pc = ch && PIECES.cheveux[ch[0]];
  const coulCheveux = (ch && ch[1]) || (pc ? pc.c[0] : '#5a3a22');
  const pal = palCorps(app.peau, app.yeux, coulCheveux);
  const out = {};
  for (const c of HEROS.calques) out[c] = new Map();
  for (const [c, rangees] of Object.entries(HEROS.base)) remplir(null, rangees, (x, y, t) => out[c].set(x + ',' + y, { c: pal[t], t }));
  const lot = portees(app);
  // ce que les chapeaux (et la cagoule) rabattent : les cheveux sous eux
  const cache = new Set();
  for (const { p } of lot) if (p.k) remplir(null, p.k, (x, y) => cache.add(x + ',' + y));
  for (const { cat, p, ch: c } of lot) {
    // la pilosité prend la couleur des cheveux si on ne lui en donne pas
    const c1 = choix(c, 0, cat === 'pilosite' ? coulCheveux : p.c[0]), c2 = choix(c, 1, p.c[1]);
    const t1 = tons8(c1), t2 = tons8(c2);
    const pointes = cat === 'cheveux' && c[2];
    for (const [cq, rangees] of Object.entries(p.q)) {
      remplir(null, rangees, (x, y, t) => {
        if (cat === 'cheveux' && cache.has(x + ',' + y)) return;
        let col, ton = -1;
        const i1 = EMPL1.indexOf(t), i2 = EMPL2.indexOf(t);
        if (i1 >= 0) {
          ton = RANG5[i1];
          // un dégradé : la racine foncée, les pointes claires (ou l'inverse)
          col = pointes ? tons8(melange(c1, pointes, Math.max(0, Math.min(1, (y - 6) / 32))))[i1] : t1[i1];
        } else if (i2 >= 0) { col = t2[i2]; ton = RANG5[i2]; }
        else if (p.f && p.f[t]) col = p.f[t];
        else if (pal[t]) col = pal[t];
        if (col) out[cq].set(x + ',' + y, { c: col, t: ton });
      });
    }
  }
  return out;
}

// ---- Le découpage : les règles de Leon (hd_anim_leon.py), plus le « dos » ----
const piedLoin = (x, y) => x >= 35 || (y <= 74 && x >= 34);
const REGLES = [
  ['dos', 'tete', [31.5, 27.5], 'Dos', () => true],
  ['bras_l_haut', 'torse', [42.5, 32.0], 'Bras', (x, y) => x >= 38 && y <= 42],
  ['pied_l', 'tibia_l', [37.0, 73.5], 'Pieds', piedLoin],
  ['tibia_l', 'cuisse_l', [36.5, 60.0], 'Jambes', (x, y) => x >= 33 && y >= 60],
  ['cuisse_l', 'bassin', [36.5, 49.0], 'Jambes', (x, y) => x >= 33 && y <= 59],
  ['pied_p', 'tibia_p', [27.0, 73.5], 'Pieds', (x, y) => !piedLoin(x, y)],
  ['tibia_p', 'cuisse_p', [27.0, 60.0], 'Jambes', (x, y) => x < 33 && x > 22 && y >= 60],
  ['cuisse_p', 'bassin', [27.5, 49.0], 'Jambes', (x, y) => x < 33 && (y <= 59 || x <= 22)],
  ['torse', 'bassin', [32.0, 47.5], 'Torse', () => true],
  ['tete', 'torse', [31.5, 27.5], 'Tete', () => true],
  ['bras_l_avant', 'bras_l_haut', [43.5, 42.5], 'Bras', (x, y) => x >= 38 && y >= 43],
  ['bras_p_haut', 'torse', [19.0, 32.0], 'Bras', (x, y) => x < 38 && y <= 41],
  ['bras_p_avant', 'bras_p_haut', [16.5, 41.5], 'Bras', (x, y) => x < 38 && y >= 42],
];
const jambe = n => /^(cuisse|tibia|pied)/.test(n);
// le dessous caché ne passe pas d'une jambe sous un bras (voir Leon)
const cachePermis = (nom, devant) => !(jambe(nom) && devant.startsWith('bras')) && nom !== 'dos' && devant !== 'dos';

function decouper(dessin) {
  const pieces = REGLES.map(([nom, parent, pivot]) => ({ nom, parent, pivot, px: new Map(), cache: new Map() }));
  for (const [i, [, , , calque, regle]] of REGLES.entries()) {
    for (const [cle, v] of dessin[calque]) {
      const [x, y] = cle.split(',').map(Number);
      if (x < 0 || y < 0 || x >= L || y >= H) continue;
      if (v.pris) continue;
      if (regle(x, y)) { pieces[i].px.set(cle, v); v.pris = true; }
    }
  }
  // le dessous caché : chaque pièce s'étend de 3 pixels sous celles de devant
  const devant = new Map();
  pieces.forEach((p, i) => { for (const cle of p.px.keys()) devant.set(cle, i); });
  pieces.forEach((p, i) => {
    for (let pas = 0; pas < 3; pas++) {
      const neuf = new Map();
      for (const src of [...p.px.keys(), ...p.cache.keys()]) {
        const [x, y] = src.split(',').map(Number);
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const q = (x + dx) + ',' + (y + dy);
          if (p.px.has(q) || p.cache.has(q) || neuf.has(q)) continue;
          const d = devant.get(q);
          if (d === undefined || d <= i) continue;
          if (!cachePermis(p.nom, pieces[d].nom)) continue;
          let v = p.px.get(src) || p.cache.get(src);
          // un trait ne se prolonge pas : on prend la couleur juste dedans
          const ins = (x - dx) + ',' + (y - dy), vi = p.px.get(ins) || p.cache.get(ins);
          if (v.t === 4 && vi && vi.t !== 4) v = vi;
          neuf.set(q, v);
        }
      }
      for (const [q, v] of neuf) p.cache.set(q, v);
    }
  });
  return pieces;
}

// ---- Le perso du moteur HD : ses pièces, ses poses (celles de Leon) ---------
function construireDonnees(app) {
  const dessin = composer(app);
  const pieces = decouper(dessin);
  // une lettre par couleur
  const pal = {}, lettre = new Map();
  const lettreDe = c => {
    if (!lettre.has(c)) { const l = String.fromCharCode(0x100 + lettre.size); lettre.set(c, l); pal[l] = c; }
    return lettre.get(c);
  };
  const D = {
    boite: LEON_HD.boite, racine: LEON_HD.racine, redresser: LEON_HD.redresser, variante: 'tete', flottant: null,
    disque: LEON_HD.disque, echelle: 1, anims: LEON_HD.anims, pal, images: {}, tetes: {},
    pieces: pieces.map(p => {
      const tout = new Map([...p.cache, ...p.px]);
      if (!tout.size) tout.set(Math.round(p.pivot[0]) + ',' + Math.round(p.pivot[1]), null);
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      for (const cle of tout.keys()) { const [x, y] = cle.split(',').map(Number); x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
      const w = x1 - x0 + 1, h = y1 - y0 + 1;
      const g = Array.from({ length: h }, () => Array(w).fill('.'));
      for (const [cle, v] of tout) { if (!v) continue; const [x, y] = cle.split(',').map(Number); g[y - y0][x - x0] = lettreDe(v.c); }
      return { nom: p.nom, parent: p.parent, pivot: p.pivot, boite: [x0, y0, w, h], g: g.map(r => r.join('')) };
    }),
  };
  const t = D.pieces.find(p => p.nom === 'tete');
  D.tetes.normale = { boite: t.boite, g: t.g };
  // la traînée de son dash : la couleur de sa veste, sinon de son haut
  const hautVu = app.veste || app.haut;
  if (hautVu) {
    const p = PIECES[app.veste ? 'veste' : 'haut'][hautVu[0]];
    if (p) D.fantome = { couleur: (hautVu[1] || p.c[0]), force: .7, opacite: .38 };
  }
  return D;
}

// Les images dessinées : chaque pose clé posée une fois, nettoyée au pixel
// (comme hd_anim.image_b) — un PNJ en a besoin, il y en a parfois trente à
// l'écran ; le héros du joueur se pose en direct (technique A) et s'en sert
// pour l'interface.
function nettoyer(g, BL, BH) {
  const at = (x, y) => (x >= 0 && y >= 0 && x < BL && y < BH ? g[y * BL + x] : 0);
  const o = g.slice();
  for (let y = 0; y < BH; y++) for (let x = 0; x < BL; x++) {
    const k = g[y * BL + x];
    if (!k) {
      const v = [at(x + 1, y), at(x - 1, y), at(x, y + 1), at(x, y - 1)];
      if (!v.includes(0)) {
        const n = new Map(); for (const c of v) n.set(c, (n.get(c) || 0) + 1);
        o[y * BL + x] = [...n.entries()].sort((a, b) => b[1] - a[1])[0][0];
      }
    } else {
      let seul = true;
      for (let dy = -1; dy <= 1 && seul; dy++) for (let dx = -1; dx <= 1; dx++) if ((dx || dy) && at(x + dx, y + dy)) { seul = false; break; }
      if (seul) o[y * BL + x] = 0;
    }
  }
  return o;
}
function cuireImages(D) {
  const H0 = creerPerso(D);
  const lettres = Object.keys(D.pal);
  const { l: BL, h: BH } = D.boite;
  const grille = new Uint8Array(BL * BH);
  for (const [nom, anim] of Object.entries(D.anims)) {
    D.images[nom] = anim.images.map(t => {
      const M = H0.poser(poseA(anim, t), 'normale', grille);
      const g = nettoyer(grille, BL, BH);
      let x0 = BL, y0 = BH, x1 = -1, y1 = -1;
      for (let y = 0; y < BH; y++) for (let x = 0; x < BL; x++) if (g[y * BL + x]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      if (x1 < 0) { x0 = y0 = 0; x1 = y1 = 0; }
      const l = [];
      for (let y = y0; y <= y1; y++) {
        let r = '';
        for (let x = x0; x <= x1; x++) { const k = g[y * BL + x]; r += k ? lettres[k - 1] : '.'; }
        l.push(r);
      }
      const [mx, my] = H0.disqueDe(M, nom);
      return { x: x0, y: y0, l, main: [Math.round(mx * 10) / 10, Math.round(my * 10) / 10], flotte: null };
    });
  }
}

// Un perso HD prêt à jouer, pour une apparence. Gardé : deux PNJ habillés
// pareil partagent leurs images.
const CACHE = new Map();
export function persoHeros(app) {
  const cle = JSON.stringify(app);
  if (CACHE.has(cle)) return CACHE.get(cle);
  const D = construireDonnees(app);
  cuireImages(D);
  const H = creerPerso(D);
  H.apparence = app;
  CACHE.set(cle, H);
  if (CACHE.size > 60) CACHE.delete(CACHE.keys().next().value);
  return H;
}

// Les données d'un perso composé, images cuites : de quoi l'inscrire parmi
// les persos HD du jeu (enregistrerHD) et le jouer en versus comme les autres.
export function donneesHeros(app) {
  const D = construireDonnees(app);
  cuireImages(D);
  return D;
}

// Le dessin 64×80 au repos (portrait, aperçus) : un canvas
export function portraitHeros(app) {
  const H = persoHeros(app);
  const im = H.image('attente', 0);
  const c = document.createElement('canvas'); c.width = 64; c.height = 80;
  c.getContext('2d').drawImage(im, H.OX + 32 - 32, H.OY + 80 - 80, 64, 80, 0, 0, 64, 80);
  return c;
}

// Une couleur pour l'interface : la couleur « du perso » (le haut porté)
export function couleurDe(app) {
  const v = app.veste || app.haut;
  if (!v) return '#35e0ff';
  const p = PIECES[app.veste ? 'veste' : 'haut'][v[0]];
  const c = v[1] || (p && p.c[0]) || '#35e0ff';
  return lum(c) > 200 ? (v[2] || (p && p.c[1]) || '#35e0ff') : c;
}
