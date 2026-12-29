// ---------------------------------------------------------------------------
// LES POUVOIRS DES HÉROS (mode histoire).
//
// Chaque monde en donne un, en plein milieu de son chapitre. On en équipe cinq
// (touches 1 à 5, au sanctuaire du vaisseau), et plusieurs se personnalisent
// (le Susano, l'armée de lapins, la cloche, les rollers, la machine 777).
//   - petits pouvoirs : rechargés au temps (cd en secondes) ;
//   - gros pouvoirs (Susano, cloche) : à la jauge de pouvoir (elle monte en tapant) ;
//   - les rollers : on les enfile, on les retire.
// Tout ce qui touche le monde se joue chez l'hôte (comme l'ultime) ; un
// coéquipier en ligne envoie juste « pouvoir n° i ».
// ---------------------------------------------------------------------------
import { M, POUV, FORMES_PROJ, FX, dessinerCorpsHD, blesserEnnemi, ecartHaut, texteFlottant, onde, eclat, son, sourisMonde, vivants, fxEcran } from './moteur.js';
import { ecran, fermerEcrans, toast } from './ui.js';
import { sauver } from './sauvegarde.js';
import { C } from './contexte.js';
import { susanooPerso, PIECES } from '../render/susanoo-perso.js';

const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const norm = (x, y) => { const d = Math.hypot(x, y) || 1; return { x: x / d, y: y / d }; };
const rand = (a, b) => a + Math.random() * (b - a);
const pick = l => l[Math.floor(Math.random() * l.length)];
const PIEDS = 48;

// ---- Le catalogue ------------------------------------------------------------------
export const POUVOIRS = {
  or: { nom: 'TOUCHER D\'OR', chap: 1, type: 'cd', cd: 9, couleur: '#ffd83a',
    desc: 'Tout ce qui est collé à toi devient une statue d\'or quelques secondes. Tes potes aussi. Surtout tes potes.' },
  susano: { nom: 'SUSANO', chap: 2, type: 'jauge', couleur: '#ff7fd0',
    desc: 'Un géant spectral sort de ton dos : il frappe pour toi et encaisse la moitié des coups. Se recharge en tapant.' },
  lapins: { nom: 'ARMÉE DE CRÉTINS', chap: 3, type: 'cd', cd: 14, couleur: '#f2f2f4',
    desc: 'Cinq lapins crétins débarquent en hurlant. Ils foncent, lancent des carottes ou te protègent (au choix).' },
  soleil: { nom: 'SOLEIL DE TARGON', chap: 4, type: 'cd', cd: 8, couleur: '#ffb02e', groupe: 'targon',
    desc: 'Un rayon de soleil en ligne droite, vers le viseur. Il traverse tout.' },
  lune: { nom: 'LUNE DE TARGON', chap: 4, type: 'cd', cd: 5, couleur: '#c9d8ff', groupe: 'targon',
    desc: 'Un croissant de lune qui part comme un boomerang et revient. Il coupe tout ce qu\'il croise, deux fois.' },
  etoile: { nom: 'ÉTOILE FILANTE', chap: 4, type: 'cd', cd: 4, couleur: '#5df0ff', groupe: 'targon',
    desc: 'Une fois : tu poses une étoile au viseur. Deux fois : tu te téléportes dessus, en explosant à l\'arrivée.' },
  constellation: { nom: 'CONSTELLATION', chap: 4, type: 'cd', cd: 12, couleur: '#b45cff', groupe: 'targon',
    desc: 'Relie les ennemis proches du viseur : un coup sur l\'un, la moitié pour tous les autres.' },
  cloche: { nom: 'CLOCHE DE JINGLE', chap: 5, type: 'jauge', couleur: '#ffd83a',
    desc: 'Une cloche géante tombe du ciel sur toi. DONG. Fige, ralentit ou repousse (au choix). Se recharge en tapant.' },
  rollers: { nom: 'ROLLERS DU SLALOM', chap: 6, type: 'bascule', couleur: '#b76cff',
    desc: 'Tu les enfiles, tu vas beaucoup plus vite et ton dash revient plus tôt. Tu les retires quand tu veux.' },
  machine: { nom: 'MACHINE 777', chap: 7, type: 'cd', cd: 16, couleur: '#ff3a6a',
    desc: 'Une machine à sous tombe au viseur et tourne. Du nul… au JACKPOT qui fait tout sauter.' },
};
export const TARGON = ['soleil', 'lune', 'etoile', 'constellation'];

// Ce qui se personnalise : [clé, nom affiché, valeur]
export const PERSO = {
  susano: {
    couleur: { nom: 'COULEUR', libre: true, choix: [['#ff7fd0', 'ROSE', '#ff7fd0'], ['#35b0ff', 'BLEU', '#35b0ff'], ['#5df08a', 'VERT', '#5df08a'], ['#b45cff', 'VIOLET', '#b45cff'], ['#ffd83a', 'OR', '#ffd83a'], ['#ff3a4a', 'ROUGE', '#ff3a4a'], ['#ff8c1a', 'ORANGE', '#ff8c1a'], ['#35e0ff', 'CYAN', '#35e0ff'], ['#f2f6ff', 'BLANC', '#f2f6ff']] },
    epee: { nom: 'ARME', def: 'A', choix: PIECES.epee },
    tete: { nom: 'TÊTE', def: 'D', choix: PIECES.tete },
    cheveux: { nom: 'CHEVEUX', def: 'C', choix: PIECES.cheveux },
    epaules: { nom: 'ÉPAULES', def: 'D', choix: PIECES.epaules },
    corps: { nom: 'CORPS', def: 'C', choix: PIECES.corps },
  },
  lapins: {
    costume: { nom: 'COSTUME', choix: [['nature', 'AU NATUREL'], ['ninja', 'NINJA'], ['pirate', 'PIRATE'], ['cosmo', 'COSMONAUTE'], ['plongeur', 'PLONGEUR']] },
    comportement: { nom: 'ILS…', choix: [['foncent', 'FONCENT'], ['lancent', 'LANCENT DES CAROTTES'], ['protegent', 'TE PROTÈGENT']] },
    cri: { nom: 'CRI', choix: [['bwaah', 'BWAAAH'], ['variantes', 'VARIANTES'], ['insultes', 'INSULTES']] },
    monture: { nom: 'MONTURE', choix: [['aucune', 'À PIED'], ['caddie', 'CADDIE'], ['bouee', 'BOUÉE'], ['wagon', 'WAGON']] },
  },
  cloche: {
    matiere: { nom: 'MATIÈRE', libre: true, choix: [['or', 'OR', '#ffd83a'], ['glace', 'GLACE', '#9fe8ff'], ['cristal', 'CRISTAL', '#ff9af0'], ['rouille', 'ROUILLÉE', '#b0643a']] },
    effet: { nom: 'EFFET', choix: [['figer', 'FIGER'], ['ralentir', 'RALENTIR'], ['onde', 'ONDE DE CHOC']] },
    zone: { nom: 'ZONE', choix: [['petite', 'PETITE ET FORTE'], ['grande', 'GRANDE ET FAIBLE']] },
  },
  rollers: {
    couleur: { nom: 'COULEUR', libre: true, choix: [['violet', 'VIOLET', '#b76cff'], ['cyan', 'CYAN', '#35e0ff'], ['rose', 'ROSE', '#ff5ad8'], ['vert', 'VERT', '#5df08a'], ['or', 'OR', '#ffd83a']] },
    roues: { nom: 'ROUES', choix: [['neon', 'NÉON'], ['classique', 'CLASSIQUES'], ['feu', 'EN FEU']] },
  },
  machine: {
    style: { nom: 'STYLE', libre: true, choix: [['neon', 'NÉON', '#ff3a6a'], ['or', 'OR MASSIF', '#ffd83a'], ['retro', 'RÉTRO', '#c24f2a']] },
  },
};
const defaut = id => Object.fromEntries(Object.entries(PERSO[id] || {}).map(([k, o]) => [k, o.def || o.choix[0][0]]));
// Une couleur libre (« #rrggbb ») est permise là où l'option le dit (libre: true),
// comme pour les vêtements : elle vaut [code, 'PERSO', code].
export const estHex = v => /^#[0-9a-f]{6}$/i.test(v || '');
export const choixDe = (id, k, v) => {
  const o = PERSO[id] && PERSO[id][k]; if (!o) return null;
  if (o.libre && estHex(v) && !o.choix.some(c => c[0] === v)) return [v, 'PERSO', v];
  return o.choix.find(c => c[0] === v) || o.choix.find(c => c[0] === o.def) || o.choix[0];
};
export const valeurPerso = (id, pv, k) => {
  const o = PERSO[id] && PERSO[id][k]; if (!o) return null;
  return choixDe(id, k, (pv && pv.perso && pv.perso[id] && pv.perso[id][k]) || o.def || o.choix[0][0]);
};

// ---- La sauvegarde ---------------------------------------------------------------
export function etatPouvoirs(p) {
  if (!p.pouvoirs) p.pouvoirs = { debloques: [], equipes: [null, null, null, null, null], perso: {} };
  const P = p.pouvoirs;
  if (!Array.isArray(P.equipes)) P.equipes = [null, null, null, null, null];
  while (P.equipes.length < 5) P.equipes.push(null);
  P.perso = P.perso || {};
  for (const id of Object.keys(PERSO)) P.perso[id] = { ...defaut(id), ...(P.perso[id] || {}) };
  // une partie déjà avancée : les pouvoirs des chapitres finis sont là d'office
  const finis = (p.progression && p.progression.finis) || [];
  for (const [id, d] of Object.entries(POUVOIRS)) {
    if (d.groupe === 'targon') continue;
    if (finis.includes(d.chap) && !P.debloques.includes(id)) P.debloques.push(id);
  }
  if (finis.includes(4) && !P.debloques.some(id => TARGON.includes(id))) P.debloques.push('soleil');
  for (const id of P.debloques) if (!P.equipes.includes(id) && P.equipes.includes(null)) P.equipes[P.equipes.indexOf(null)] = id;
  P.equipes = P.equipes.map(id => (id && P.debloques.includes(id) ? id : null));
  return P;
}
// ce qui part avec le joueur (et chez l'hôte, pour un coéquipier)
export function pvDe(p) {
  const P = etatPouvoirs(p);
  return { equipes: [...P.equipes], perso: JSON.parse(JSON.stringify(P.perso)) };
}
export function nettoyerPv(pv) {
  const ok = id => (id && POUVOIRS[id] ? id : null);
  return { equipes: (pv && Array.isArray(pv.equipes) ? pv.equipes : []).slice(0, 5).map(ok).concat([null, null, null, null, null]).slice(0, 5),
    perso: (pv && pv.perso) || {} };
}
// le joueur du monde, rafraîchi après un changement au sanctuaire
export function rafraichirJoueur() {
  const p = C.partie, j = M.joueur;
  if (!p || !j) return;
  j.pv = pvDe(p);
  if (POUV.envoyerPv) POUV.envoyerPv(j.pv);
  majSlots(true);
}

// ---- Débloquer, en pleine histoire -----------------------------------------------
// await debloquerPouvoir('susano') ; pour Targon : await debloquerPouvoir('targon')
// (chacun choisit le sien). Chez l'hôte en coop, les coéquipiers le reçoivent aussi.
export async function debloquerPouvoir(id, { reseau = true } = {}) {
  const p = C.partie;
  if (!p) return null;
  const P = etatPouvoirs(p);
  if (reseau && POUV.annoncer) POUV.annoncer(id);
  if (id === 'targon') {
    if (P.debloques.some(x => TARGON.includes(x))) return P.debloques.find(x => TARGON.includes(x));
    id = await carteTargon();
  } else if (P.debloques.includes(id)) return id;
  P.debloques.push(id);
  const libre = P.equipes.indexOf(null);
  if (libre >= 0) P.equipes[libre] = id;
  sauver(p);
  rafraichirJoueur();
  son('special');
  await momentPouvoir(id);
  await carteNouveau(id, libre >= 0 ? libre + 1 : 0);
  return id;
}
// Le moment où le pouvoir arrive : gros plan sur le héros, le temps ralentit, une
// lumière à la couleur du pouvoir monte autour de lui.
async function momentPouvoir(id) {
  const j = M.joueur, d = POUVOIRS[id];
  if (!j || !d) return;
  const plan = { p: j, z: 2, v: 2.4 }, avant = M.cam.plan;
  M.cam.plan = plan;
  M.ralenti = { k: .3, fin: performance.now() + 1300 };
  for (let i = 0; i < 4; i++) setTimeout(() => { onde(j.x, j.y + 30, i % 2 ? '#ffffff' : d.couleur, 70 + i * 40, .45); eclat(j.x, j.y - 30, d.couleur, 10, 200); }, i * 230);
  crier(j.x, j.y - 130, d.nom, d.couleur, 22);
  await new Promise(r => setTimeout(r, 1300));
  M.flash = .6; M.flashCouleur = d.couleur;
  if (M.cam.plan === plan) M.cam.plan = avant || null;
}
function iconeHTML(id, taille = 96) {
  const c = document.createElement('canvas'); c.width = c.height = 48;
  dessinerIcone(c.getContext('2d'), id, 48);
  return `<img class="pvIcone" style="width:${taille}px;height:${taille}px" src="${c.toDataURL()}">`;
}
function carteNouveau(id, touche) {
  const d = POUVOIRS[id];
  return new Promise(res => {
    const e = ecran(`<div class="pvCarte" style="--pc:${d.couleur}">
      <div class="pvSur">NOUVEAU POUVOIR</div>
      ${iconeHTML(id, 120)}
      <div class="pvNom">${d.nom}</div>
      <div class="pvDesc">${d.desc}</div>
      <div class="pvTouche">${touche ? `Équipé sur la touche <kbd>${touche}</kbd>` : 'Équipe-le au <b>SANCTUAIRE</b> du vaisseau'}${PERSO[id] ? ' · personnalisable au sanctuaire' : ''}</div>
      <button class="hBtn pvOk">TROP BIEN</button></div>`, 'pvFond');
    const fin = () => { window.removeEventListener('keydown', k, true); e.remove(); res(); };
    const k = ev => { if (ev.code === 'Enter' || ev.code === 'Space' || ev.code === 'KeyE') { ev.preventDefault(); ev.stopPropagation(); fin(); } };
    setTimeout(() => window.addEventListener('keydown', k, true), 400);
    e.querySelector('.pvOk').onclick = fin;
  });
}
function carteTargon() {
  return new Promise(res => {
    const e = ecran(`<div class="pvCarte large" style="--pc:#ffb02e">
      <div class="pvSur">LE MONT TARGON T'OFFRE UN POUVOIR</div>
      <div class="pvDesc">Choisis-en un. Tu pourras en changer au sanctuaire du vaisseau.</div>
      <div class="pvChoix">${TARGON.map(id => `<button class="pvOption" data-id="${id}" style="--pc:${POUVOIRS[id].couleur}">${iconeHTML(id, 72)}<b>${POUVOIRS[id].nom}</b><span>${POUVOIRS[id].desc}</span></button>`).join('')}</div></div>`, 'pvFond');
    for (const b of e.querySelectorAll('.pvOption')) b.onclick = () => { e.remove(); res(b.dataset.id); };
  });
}

// ---- Utiliser un pouvoir (chez l'hôte, ou en solo) ------------------------------------------
function idSlot(j, i) { return j.pv && j.pv.equipes ? j.pv.equipes[i] : null; }
export function pret(j, id) {
  const d = POUVOIRS[id]; if (!d) return false;
  if (d.type === 'jauge') return (j.jp || 0) >= 100;
  if (d.type === 'bascule') return true;
  return !((j.pcd || {})[id] > 0);
}
export function utiliser(j, i, vise) {
  const id = idSlot(j, i);
  if (!id || j.mort || !M.controle || !M.salle) return false;
  if (M.salle.gestes && M.salle.gestes(j, 'pouvoir', { i })) return true;      // le Zord (ch. 10) : le pouvoir en géant
  if (!pret(j, id)) { if (j.local) { son('wall'); texteFlottant(j.x, j.y - 96, 'PAS PRÊT', '#9aa0b8', 12); } return false; }
  const d = POUVOIRS[id];
  j.pcd = j.pcd || {};
  const v = vise || viseeDe(j);
  const ok = ACTIONS[id](j, v, persoDe(j, id));
  if (ok === false) return false;
  M.dernierPouv = id;      // Kael (ch. 10) copie le dernier pouvoir utilisé
  if (d.type === 'jauge') j.jp = 0;
  else if (d.type === 'cd') j.pcd[id] = typeof ok === 'number' ? ok : d.cd;
  return true;
}
const persoDe = (j, id) => Object.fromEntries(Object.keys(PERSO[id] || {}).map(k => [k, valeurPerso(id, j.pv, k)]));
function viseeDe(j) { return j.local ? sourisMonde() : (j.entree && j.entree.vise) || { x: j.x + j.face * 120, y: j.y - 22 }; }
const ennemisVivants = () => M.ennemis.filter(e => !e.mort && !(e.entreeT > 0) && !e.cache);
const dansSalle = (x, y) => { const b = M.salle.bornes; return { x: clamp(x, b[0], b[2]), y: clamp(y, b[1], b[3]) }; };
function crier(x, y, texte, couleur = '#fff', taille = 16) { texteFlottant(x, y, texte, couleur, taille, { pop: 1.7, vie: 1 }); }

const ACTIONS = {
  // TOUCHER D'OR : tout ce qui touche devient statue (les potes aussi : le gag)
  // (essai à sept : sa portée de 92 px ne touchait presque jamais rien dans un jeu de lancer)
  or(j) {
    let n = 0;
    const R = 165;
    for (const e of ennemisVivants()) {
      if (Math.hypot(e.x - j.x, (e.y - j.y) * 1.4) > R) continue;
      const t = e.boss ? 1.6 : 3.6;
      e.doreT = Math.max(e.doreT || 0, t); e.stun = Math.max(e.stun || 0, e.boss ? .6 : t);
      blesserEnnemi(e, j.degats * .8, { x: j.x, y: j.y, owner: j });
      eclat(e.x, e.y - 30, '#ffd83a', 14, 240); eclat(e.x, e.y - 50, '#fff6c8', 6, 120); n++;
    }
    // les rayons d'or qui partent du héros
    for (let k = 0; k < 10; k++) { const a = k / 10 * TAU; M.particules.push({ x: j.x + Math.cos(a) * 20, y: j.y - 24 + Math.sin(a) * 12, vx: Math.cos(a) * 520, vy: Math.sin(a) * 300, vie: .32, t: 0, couleur: k % 2 ? '#ffd83a' : '#fff6c8', r: 5 }); }
    for (const o of M.joueurs) {
      if (o === j || o.mort || Math.hypot(o.x - j.x, (o.y - j.y) * 1.4) > 70) continue;
      o.doreT = 1.4; o.stun = Math.max(o.stun || 0, 1.4);
      crier(o.x, o.y - 100, 'OUPS. DORÉ.', '#ffd83a', 14);
    }
    onde(j.x, j.y - 20, '#ffd83a', R, .5); onde(j.x, j.y - 20, '#fff6c8', R * .55, .35);
    eclat(j.x, j.y - 30, '#ffd83a', 18, 260);
    crier(j.x, j.y - 104, n ? 'TOUCHER D\'OR !' + (n > 2 ? ' ×' + n : '') : 'TOUCHER D\'OR… (dans le vide)', '#ffd83a', n ? 20 : 13);
    M.secousse = Math.max(M.secousse, 6); son('coGain');
  },
  // SUSANO : 9 s de géant spectral
  susano(j, v, P) {
    j.susT = 10; j.susCoupT = .3;
    // la colonne de lumière qui monte quand il sort du dos
    for (let k = 0; k < 26; k++) M.particules.push({ x: j.x + rand(-40, 40), y: j.y + rand(-10, 30), vx: rand(-30, 30), vy: -rand(260, 620), vie: rand(.4, .8), t: 0, couleur: k % 3 ? P.couleur[2] : '#ffffff', r: rand(3, 6) });
    j.fx = 'sush|' + [P.couleur[0], P.tete[0], P.cheveux[0], P.epaules[0], P.corps[0], P.epee[0]].join('|');
    fxEcran(j, .5, P.couleur[2], 12, .15);
    onde(j.x, j.y - 30, P.couleur[2], 200, .6); eclat(j.x, j.y - 40, P.couleur[2], 30, 360);
    crier(j.x, j.y - 150, 'SUSANO !', P.couleur[2], 26);
    son('special');
  },
  // L'ARMÉE DE CRÉTINS
  lapins(j, v, P) {
    const cris = {
      bwaah: ['BWAAAH !'],
      variantes: ['BWAAAH !', 'BWOUAAAH !', 'BWA ?', 'BWAAAAAAAAH !!', 'bwah.', 'BWAH BWAH !'],
      insultes: ['T\'ES NUL !', 'RENDS LA CAROTTE !', 'TA MÈRE LA CAROTTE !', 'BWAH… NUL !', 'MANGE TES MORTS… EN CAROTTE !', 'GROS NAZE !'],
    }[P.cri[0]];
    for (let k = 0; k < 5; k++) {
      const a = k / 5 * TAU + rand(-.2, .2);
      const L = { camp: 'pouvoir', owner: j, x: j.x + Math.cos(a) * 30, y: j.y + 30 + Math.sin(a) * 14, vx: 0, vy: 0, r: 12, rot: 0,
        forme: 'lapin|' + P.costume[0] + '|' + P.monture[0], vie: 7.5, mode: P.comportement[0], cdT: rand(0, .5), ang: a, touches: new Set(),
        degats: j.degats * (P.comportement[0] === 'foncent' ? 1.1 : .7), maj: majLapin };
      M.projectiles.push(L);
      setTimeout(() => crier(L.x, L.y - 40, pick(cris), '#f2f2f4', 12), k * 140);
    }
    eclat(j.x, j.y, '#f2f2f4', 16, 240); son('coGain');
  },
  soleil(j, v) {
    const n = norm(v.x - j.x, v.y - (j.y - 22)), L = 560;
    const R = { camp: 'pouvoir', owner: j, x: j.x, y: j.y - 22, vx: n.x * L, vy: n.y * L, r: 26, rot: 0, forme: 'rayon', vie: .5, t: 0, fait: false, maj: majRayon };
    M.projectiles.push(R);
    fxEcran(j, .25, '#ffb02e', 8); son('special');
  },
  lune(j, v) {
    const n = norm(v.x - j.x, v.y - (j.y - 22));
    M.projectiles.push({ camp: 'pouvoir', owner: j, x: j.x, y: j.y - 22, vx: n.x * 640, vy: n.y * 640, r: 22, rot: 0, forme: 'lune', vie: 3, parcouru: 0, retour: false, touches: new Set(), degats: j.degats * 1.35, maj: majLune });
    son('throw');
  },
  etoile(j, v) {
    const ex = M.projectiles.find(p => p.forme === 'etoile' && p.owner === j && !p.mort);
    if (!ex) {
      const q = dansSalle(v.x, v.y + 30);
      M.projectiles.push({ camp: 'pouvoir', owner: j, x: q.x, y: q.y, vx: 0, vy: 0, r: 16, rot: 0, forme: 'etoile', vie: 25, maj: (p, dt) => { p.rot += dt * 3; } });
      onde(q.x, q.y, '#5df0ff', 50, .3); son('catch');
      return .6;
    }
    ex.mort = true;
    eclat(j.x, j.y - 30, '#5df0ff', 14, 260);
    j.x = ex.x; j.y = ex.y - 30; j.tp = (j.tp || 0) + 1; j.recul = { x: 0, y: 0 };
    j.invulT = Math.max(j.invulT, .5);
    for (const e of ennemisVivants()) if (Math.hypot(e.x - j.x, (e.y - j.y) * 1.3) < 110) blesserEnnemi(e, j.degats * 1.4, { x: j.x, y: j.y, owner: j });
    onde(j.x, j.y - 10, '#5df0ff', 120, .4); eclat(j.x, j.y - 20, '#ffffff', 20, 320);
    crier(j.x, j.y - 100, 'FIIIOU !', '#5df0ff', 18); son('dash');
  },
  constellation(j, v) {
    const l = ennemisVivants().filter(e => Math.hypot(e.x - v.x, e.y - 30 - v.y) < 300).sort((a, b) => Math.hypot(a.x - v.x, a.y - v.y) - Math.hypot(b.x - v.x, b.y - v.y)).slice(0, 7);
    if (l.length < 2) { if (j.local) crier(j.x, j.y - 96, 'IL FAUT 2 ENNEMIS', '#b45cff', 12); return false; }
    const g = Math.random();
    for (const e of l) { e.lienT = 6.5; e.lienG = g; onde(e.x, e.y - 30, '#b45cff', 50, .35); }
    crier(v.x, v.y - 40, 'CONSTELLATION !', '#b45cff', 18); son('special');
  },
  cloche(j, v, P) {
    M.projectiles.push({ camp: 'pouvoir', owner: j, x: j.x, y: j.y - 380, ty: j.y + 10, vx: 0, vy: 0, r: 40, rot: 0,
      forme: 'cloche|' + P.matiere[0], vie: 2.2, t: 0, tombe: true, P: { effet: P.effet[0], zone: P.zone[0], c: P.matiere[2] }, maj: majCloche });
    crier(j.x, j.y - 130, 'DING…', P.matiere[2], 18); son('coGain');
  },
  rollers(j) {
    j.rollers = !j.rollers;
    crier(j.x, j.y - 96, j.rollers ? 'ROLLERS ON !' : 'ROLLERS OFF', '#b76cff', 14);
    son(j.rollers ? 'dash' : 'catch');
  },
  machine(j, v, P) {
    const q = dansSalle(v.x, v.y + 30);
    M.projectiles.push({ camp: 'pouvoir', owner: j, x: q.x, y: q.y - 300, ty: q.y, vx: 0, vy: 0, r: 30, rot: 0, forme: 'machine|' + P.style[0], vie: 4.5, t: 0, etat: 'tombe', maj: majMachine });
    son('throw');
  },
};

// ---- Ce que font les invocations, image par image ---------------------------------------
function proche(p, max = 9999) {
  let m = null, dm = max;
  for (const e of ennemisVivants()) { const d = Math.hypot(e.x - p.x, e.y - p.y); if (d < dm) { dm = d; m = e; } }
  return m;
}
function majLapin(p, dt) {
  p.vie -= dt; p.cdT -= dt;
  const j = p.owner, cible = proche(p, 700);
  let tx, ty, vit = 250;
  if (p.mode === 'protegent' || !cible) {
    p.ang += dt * 2.4; tx = j.x + Math.cos(p.ang) * 62; ty = j.y + 30 + Math.sin(p.ang) * 22; vit = 340;
    // il gobe les projectiles ennemis
    for (const q of M.projectiles) if (q.camp === 'ennemi' && !q.mort && !q.indestructible && Math.hypot(q.x - p.x, q.y - p.y) < 26) { q.mort = true; eclat(q.x, q.y, '#f2f2f4', 6); }
  } else if (p.mode === 'lancent') {
    const d = Math.hypot(cible.x - p.x, cible.y - p.y), n = norm(p.x - cible.x, p.y - cible.y);
    tx = d < 180 ? p.x + n.x * 60 : cible.x + n.x * 210; ty = d < 180 ? p.y + n.y * 60 : cible.y + n.y * 120;
    if (p.cdT <= 0) {
      p.cdT = 1.1;
      const m = norm(cible.x - p.x, cible.y - 30 - p.y);
      M.projectiles.push({ camp: 'pouvoir', owner: j, x: p.x, y: p.y - 10, vx: m.x * 520, vy: m.y * 520, r: 9, rot: 0, forme: 'carotte', vie: 1.2, degats: p.degats, touches: new Set(), maj: majBalle });
    }
  } else { tx = cible.x; ty = cible.y + 20; vit = 300; }
  const n = norm(tx - p.x, ty - p.y), d = Math.hypot(tx - p.x, ty - p.y);
  const s = Math.min(d, vit * dt);
  p.vx = n.x * s / Math.max(dt, 1e-3); p.vy = n.y * s / Math.max(dt, 1e-3);
  p.x += n.x * s; p.y += n.y * s;
  p.rot = Math.sin(M.temps * 18 + p.ang * 5) * .25;
  // au contact : ça tape
  for (const e of ennemisVivants()) {
    if (Math.hypot(e.x - p.x, e.y + 10 - p.y) > (e.rayon || 32) + 10) continue;
    if (p.mode === 'foncent') { blesserEnnemi(e, p.degats, p); eclat(p.x, p.y, '#ff8a3a', 14, 280); crier(p.x, p.y - 30, 'BWAH !', '#ff8a3a', 12); p.mort = true; return; }
    if (p.cdT <= 0 && p.mode === 'protegent') { p.cdT = .6; blesserEnnemi(e, p.degats * .6, p); }
  }
  if (p.vie <= 0) { p.mort = true; eclat(p.x, p.y, '#f2f2f4', 8, 160); }
}
function majBalle(p, dt) {
  p.x += p.vx * dt; p.y += p.vy * dt; p.vie -= dt; p.rot += dt * 14;
  for (const e of ennemisVivants()) if (!p.touches.has(e) && Math.hypot(e.x - p.x, ecartHaut(e, p.y)) < (e.rayon || 32) + p.r) { p.touches.add(e); blesserEnnemi(e, p.degats, p); p.mort = true; return; }
  if (p.vie <= 0) p.mort = true;
}
function majRayon(p, dt) {
  p.t += dt; p.vie -= dt;
  if (!p.fait && p.t > .06) {
    p.fait = true;
    const L = Math.hypot(p.vx, p.vy), n = norm(p.vx, p.vy);
    for (const e of ennemisVivants()) {
      const dx = e.x - p.x, dy = e.y - 30 - p.y, s = dx * n.x + dy * n.y;
      if (s < 0 || s > L) continue;
      if (Math.abs(dx * n.y - dy * n.x) < p.r + (e.rayon || 30) * .8) { blesserEnnemi(e, p.owner.degats * 2.4, { x: e.x - n.x * 10, y: e.y - n.y * 10, owner: p.owner, plein: true }); }
    }
    for (let k = 0; k < 14; k++) { const s = Math.random() * L; eclat(p.x + n.x * s, p.y + n.y * s, '#ffd83a', 2, 200); }
  }
  if (p.vie <= 0) p.mort = true;
}
function majLune(p, dt) {
  const j = p.owner;
  p.rot += dt * 16; p.vie -= dt;
  if (!p.retour) { p.x += p.vx * dt; p.y += p.vy * dt; p.parcouru += 640 * dt; if (p.parcouru > 400) { p.retour = true; p.touches = new Set(); } }
  else {
    const n = norm(j.x - p.x, j.y - 22 - p.y);
    p.vx += (n.x * 760 - p.vx) * Math.min(1, dt * 6); p.vy += (n.y * 760 - p.vy) * Math.min(1, dt * 6);
    p.x += p.vx * dt; p.y += p.vy * dt;
    if (Math.hypot(j.x - p.x, j.y - 22 - p.y) < 36) p.mort = true;
  }
  for (const e of ennemisVivants()) if (!p.touches.has(e) && Math.hypot(e.x - p.x, ecartHaut(e, p.y)) < (e.rayon || 32) + p.r) { p.touches.add(e); blesserEnnemi(e, p.degats, p); }
  if (p.vie <= 0) p.mort = true;
}
function majCloche(p, dt) {
  p.t += dt; p.vie -= dt;
  if (p.tombe) {
    p.vy = Math.min(1600, p.vy + 3800 * dt); p.y += p.vy * dt;
    if (p.y >= p.ty) {
      p.y = p.ty; p.tombe = false; p.t = 0;
      const grande = p.P.zone === 'grande', R = grande ? 290 : 160, deg = p.owner.degats * (grande ? 1.3 : 2.7);
      for (const e of ennemisVivants()) {
        const d = Math.hypot(e.x - p.x, (e.y - p.y) * 1.3);
        if (d > R) continue;
        blesserEnnemi(e, deg, { x: p.x, y: p.y, owner: p.owner, plein: !grande });
        if (p.P.effet === 'figer' && !e.boss) { e.stun = Math.max(e.stun || 0, 2.6); e.doreT = 0; e.gelT = 2.6; }
        else if (p.P.effet === 'ralentir') e.lentT = Math.max(e.lentT || 0, 5);
        else if (p.P.effet === 'onde') { const n = norm(e.x - p.x, e.y - p.y); e.recul = { x: n.x * (e.lourd ? 300 : 900), y: n.y * (e.lourd ? 200 : 520) }; }
      }
      fxEcran(p.owner, .55, p.P.c, 20, .18);
      onde(p.x, p.y - 10, p.P.c, R, .7); onde(p.x, p.y - 10, '#ffffff', R * .6, .5);
      eclat(p.x, p.y - 30, p.P.c, 34, 420);
      crier(p.x, p.y - 140, 'DONG !!!', p.P.c, 34); son('bigbounce');
    }
  }
  if (p.vie <= 0) p.mort = true;
}
function majMachine(p, dt) {
  p.t += dt; p.vie -= dt;
  if (p.etat === 'tombe') {
    p.vy = Math.min(1500, p.vy + 3600 * dt); p.y += p.vy * dt;
    if (p.y >= p.ty) { p.y = p.ty; p.etat = 'tourne'; p.t = 0; M.secousse = Math.max(M.secousse, 8); eclat(p.x, p.y, '#c9ccd4', 12, 200); son('bigbounce'); }
    return;
  }
  if (p.etat === 'tourne') {
    p.rot += dt * 30;
    if (p.t > 1.3) {
      p.etat = 'fini'; p.t = 0;
      const r = Math.random(), j = p.owner;
      p.res = r < .22 ? 'nul' : r < .5 ? 'cerises' : r < .8 ? 'bar' : '777';   // « perdu » moins souvent : il servait une fois sur trois à rien
      if (p.res === 'nul') { crier(p.x, p.y - 110, 'PERDU… PFF', '#9aa0b8', 18); son('wall'); }
      else if (p.res === 'cerises') {
        for (const o of vivants()) if (Math.hypot(o.x - p.x, o.y - p.y) < 260) { o.vie = Math.min(o.vieMax, o.vie + 28); crier(o.x, o.y - 90, '+28', '#5df08a', 16); }
        crier(p.x, p.y - 110, 'CERISES ! ON SE SOIGNE', '#ff3a6a', 18); onde(p.x, p.y - 30, '#5df08a', 260, .5); son('coGain');
      } else if (p.res === 'bar') {
        const l = ennemisVivants().filter(e => Math.hypot(e.x - p.x, e.y - p.y) < 340);
        for (let k = 0; k < 9; k++) {
          const e = l.length ? l[k % l.length] : null;
          M.projectiles.push({ camp: 'meteore', x: (e ? e.x : p.x + rand(-160, 160)) + rand(-20, 20), y: -40 - k * 50, cible: e, vx: 0, vy: 900, r: 10, degats: j.degats * 1.2, rot: 0, vie: 2, owner: j, forme: 'piece' });
        }
        crier(p.x, p.y - 110, 'BAR ! PLUIE DE PIÈCES', '#ffd83a', 20); son('coGain');
      } else {
        for (const e of ennemisVivants()) if (Math.hypot(e.x - p.x, (e.y - p.y) * 1.3) < 260) blesserEnnemi(e, j.degats * 3.6, { x: p.x, y: p.y, owner: j, plein: true });
        fxEcran(j, .7, '#ffd83a', 22, .25);
        onde(p.x, p.y - 30, '#ffd83a', 260, .7); onde(p.x, p.y - 30, '#ff3a6a', 180, .5); eclat(p.x, p.y - 40, '#ffd83a', 40, 460);
        for (let k = 0; k < 6; k++) M.butins.push({ x: p.x + rand(-70, 70), y: p.y + rand(-10, 40), type: 'credits', n: 5, t: 0, vy: -rand(120, 260) });
        crier(p.x, p.y - 120, '7 7 7  JACKPOT !!!', '#ffd83a', 30); son('special');
      }
    }
    return;
  }
  if (p.t > 1.1) { p.mort = true; eclat(p.x, p.y - 30, '#c9ccd4', 14, 220); }
}

// ---- Chaque image : recharges, Susano, rollers (chez l'hôte et en solo) -----------------
function majPouvoirs(dt) {
  for (const j of M.joueurs) {
    if (j.pcd) for (const k in j.pcd) j.pcd[k] = Math.max(0, j.pcd[k] - dt);
    if (!j.mort && M.controle) j.jp = Math.min(100, (j.jp || 0) + dt * 1.2);
    if (j.doreT > 0) j.doreT = Math.max(0, j.doreT - dt);
    if (j.susT > 0) {
      j.susT -= dt;
      if (j.susT <= 0 || j.mort) { j.susT = 0; if (String(j.fx || '').startsWith('sush')) j.fx = null; continue; }
      j.susCoupT -= dt;
      if (j.susCoupT <= 0) coupSusano(j);
    }
    if (j.rollers && j.moving && Math.random() < .5) {
      const c = valeurPerso('rollers', j.pv, 'couleur')[2], feu = valeurPerso('rollers', j.pv, 'roues')[0] === 'feu';
      M.particules.push({ x: j.x + rand(-8, 8), y: j.y + PIEDS - 2, vx: -j.mvx * .1, vy: -rand(10, 40), vie: .35, t: 0, couleur: feu ? pick(['#ff8a3a', '#ffd83a', '#ff3a3a']) : c, r: 4 });
    }
  }
  for (const e of M.ennemis) {
    if (e.doreT > 0) e.doreT = Math.max(0, e.doreT - dt);
    if (e.gelT > 0) e.gelT = Math.max(0, e.gelT - dt);
    if (e.lienT > 0) e.lienT = Math.max(0, e.lienT - dt);
  }
  majSlots();
}
// CHAQUE ARME DU SUSANO SE JOUE DIFFÉREMMENT (avant : toutes faisaient la même chose)
//   arc : un grand coup en croissant devant lui ; estoc : une ligne droite très longue ;
//   onde : le coup + une vague d'énergie qui traverse tout ; zone : tout autour, avec un effet
const ARMES_SUS = {
  A: { forme: 'arc', R: 230, k: 1.6, cd: .85, cri: null },                         // lame fricadelle
  B: { forme: 'arc', R: 240, k: 1.25, cd: .55, cri: null },                        // katana fricadelle : vif
  C: { forme: 'arc', R: 280, k: 2.6, cd: 1.5, cri: 'ESPADON !', choc: true },       // espadon : lent, énorme
  D: { forme: 'estoc', R: 380, k: 1.9, cd: .95, cri: null },                       // brochette : l'estoc
  E: { forme: 'onde', R: 220, k: 1.3, cd: 1.1, cri: null },                        // lame d'énergie : la vague
  BIERE: { forme: 'zone', R: 210, k: 1.4, cd: 1.2, cri: 'SANTÉ !', effet: 'lent' }, // la bière : tout autour, ralentit
  VAFC: { forme: 'arc', R: 270, k: 1.3, cd: 1, cri: 'ALLEZ VA !', recul: true },   // le drapeau : balaie et repousse
  MAROILLES: { forme: 'zone', R: 230, k: 1.1, cd: 1.1, cri: 'ÇA PUE !', effet: 'puant' },
  FRITE: { forme: 'estoc', R: 320, k: 1.05, cd: .45, cri: null },                  // la frite : piques rapides
  KATANA: { forme: 'arc', R: 250, k: 1.3, cd: .5, cri: null, double: true },       // le katana : deux coups croisés
};
function coupSusano(j) {
  const parts = String(j.fx).split('|'), coul = couleurSus(j.fx);
  const A = ARMES_SUS[parts[6]] || ARMES_SUS.A;
  const portee = A.forme === 'estoc' ? A.R : A.R + 20;
  const proches = ennemisVivants().filter(e => Math.hypot(e.x - j.x, (e.y - j.y) * 1.3) < portee + 60);
  if (!proches.length) { j.susCoupT = .2; return; }
  const c = proches.sort((a, b) => Math.hypot(a.x - j.x, a.y - j.y) - Math.hypot(b.x - j.x, b.y - j.y))[0];
  j.face = c.x >= j.x ? 1 : -1;
  const ox = j.x + j.face * 20, oy = j.y - 30, ang = Math.atan2(c.y - 30 - oy, c.x - ox);
  const touche = [];
  for (const e of proches) {
    const dx = e.x - ox, dy = e.y - 30 - oy, d = Math.hypot(dx, dy * 1.3);
    if (A.forme === 'zone') { if (d < A.R) touche.push(e); continue; }
    if (A.forme === 'estoc') {
      const s = dx * Math.cos(ang) + dy * Math.sin(ang), l = Math.abs(dx * Math.sin(ang) - dy * Math.cos(ang));
      if (s > -20 && s < A.R && l < 46 + (e.rayon || 30) * .6) touche.push(e);
      continue;
    }
    let da = Math.abs(Math.atan2(dy, dx) - ang); if (da > Math.PI) da = TAU - da;
    if (d < A.R && da < 1.25) touche.push(e);
  }
  for (const e of touche) {
    blesserEnnemi(e, j.degats * A.k, { x: j.x, y: j.y, owner: j, plein: A.k >= 2 });
    if (A.effet === 'lent') e.lentT = Math.max(e.lentT || 0, 3);
    if (A.effet === 'puant') { e.lentT = Math.max(e.lentT || 0, 2); e.stun = Math.max(e.stun || 0, e.boss ? 0 : .5); }
    if (A.recul && !e.lourd) { const n = norm(e.x - j.x, e.y - j.y); e.recul = { x: n.x * 900, y: n.y * 520 }; }
  }
  // le dessin du coup : un croissant, une ligne d'estoc, ou un anneau
  const VFX = (a0, sens) => M.projectiles.push({ camp: 'pouvoir', owner: j, x: ox, y: oy, vx: 0, vy: 0, r: 0, rot: a0, sens, forme: 'entaille|' + coul + '|' + A.forme + '|' + Math.round(A.R) + '|' + sens + '|' + M.temps.toFixed(2), vie: .26, maj: (p, dt) => { p.vie -= dt; if (p.vie <= 0) p.mort = true; } });
  VFX(ang, 1);
  if (A.double) setTimeout(() => { if (j.susT > 0) { VFX(ang, -1); for (const e of touche) if (!e.mort) blesserEnnemi(e, j.degats * A.k * .6, { x: j.x, y: j.y, owner: j }); } }, 140);
  if (A.forme === 'onde') {
    const n = { x: Math.cos(ang), y: Math.sin(ang) };
    M.projectiles.push({ camp: 'pouvoir', owner: j, x: ox + n.x * 40, y: oy + n.y * 40, vx: n.x * 760, vy: n.y * 760, r: 34, rot: ang, forme: 'vague|' + coul, vie: .9, degats: j.degats * 1.1, touches: new Set(touche), maj: majVague });
  }
  if (A.choc || A.forme === 'zone') { M.secousse = Math.max(M.secousse, A.choc ? 10 : 6); onde(A.forme === 'zone' ? j.x : c.x, A.forme === 'zone' ? j.y - 20 : c.y - 30, coul, A.forme === 'zone' ? A.R : 90, .35); }
  if (A.cri && touche.length && Math.random() < .5) crier(c.x, c.y - 90, A.cri, coul, 15);
  j.susFrappe = .25;
  j.susCoupT = A.cd;
  son(A.k >= 2 ? 'bigbounce' : 'throw');
}
// la vague de la lame d'énergie : elle traverse tout
function majVague(p, dt) {
  p.x += p.vx * dt; p.y += p.vy * dt; p.vie -= dt;
  for (const e of ennemisVivants()) if (!p.touches.has(e) && Math.hypot(e.x - p.x, e.y - 30 - p.y) < (e.rayon || 32) + p.r) { p.touches.add(e); blesserEnnemi(e, p.degats, p); }
  if (p.vie <= 0) p.mort = true;
}

// ---- Les touches 1 à 5 ---------------------------------------------------------
export function slotTouche(e) {
  const m = /^(?:Digit|Numpad)([1-5])$/.exec(e.code);
  return m ? +m[1] - 1 : -1;
}
function toucheLocale(j, e) {
  const i = slotTouche(e);
  if (i < 0) return false;
  utiliser(j, i);
  return true;
}

// ---- Les dessins -----------------------------------------------------------------
const S = v => Math.round(v / 2) * 2;
function P(g, x, y, w, h, c) { g.fillStyle = c; g.fillRect(S(x), S(y), S(w), S(h)); }
function couleurSus(fx) { const c = String(fx).split('|')[1]; return /^#[0-9a-f]{6}$/i.test(c || '') ? c : '#ff7fd0'; }

// Le Susano du héros, derrière lui (avant = true) et son arme, devant (avant = false)
FX.sush = function (g, p, t, avant) {
  if (!avant) return;
  const [, coul, tete, cheveux, epaules, corps, epee] = String(p.fx).split('|');
  const k = Math.min(1, (10 - (p.susT || 0)) * 4, (p.susT || 10) * 2);   // apparaît et s'efface (il dure 10 s)
  const f = p.face || 1, fr = p.susFrappe > 0 ? p.susFrappe / .25 : 0;
  // au repos l'arme est levée sur le côté ; au coup elle s'abat et remonte
  const sabre = fr > 0 ? -1.15 + 2.9 * Math.pow(fr, .6) : -1.15 + Math.sin(t * 1.3) * .1;
  g.save(); g.translate(p.x - 16 * f, p.y + PIEDS + 4); g.scale(f, 1);
  susanooPerso(g, 0, 0, .78, t, { tete, cheveux, epaules, corps, epee }, sabre, fr, k, couleurSus(p.fx));
  g.restore();
};

// Les formes des invocations (dessinées aussi chez les coéquipiers : elles voyagent dans « forme »)
const arg = (p, i) => String(p.forme).split('|')[i];
FORMES_PROJ.lapin = function (g, p, t) {
  const costume = arg(p, 1), monture = arg(p, 2);
  g.save(); g.translate(S(p.x), S(p.y)); g.scale(p.vx < -5 ? -1 : 1, 1);
  const saut = Math.abs(Math.sin(t * 14 + p.x * .05)) * 6;
  P(g, -14, 8, 28, 5, 'rgba(0,0,20,.3)');
  if (monture === 'caddie') { P(g, -20, -8, 40, 18, '#c9ccd4'); P(g, -18, -6, 36, 2, '#6a7088'); P(g, -18, 0, 36, 2, '#6a7088'); P(g, -16, 10, 6, 6, '#222'); P(g, 10, 10, 6, 6, '#222'); }
  else if (monture === 'bouee') { P(g, -18, 0, 36, 10, '#ff5a3a'); P(g, -10, 0, 6, 10, '#fff'); P(g, 6, 0, 6, 10, '#fff'); }
  else if (monture === 'wagon') { P(g, -20, -4, 40, 16, '#6a4a2a'); P(g, -20, -4, 40, 3, '#3a2a1a'); P(g, -16, 10, 6, 6, '#333'); P(g, 10, 10, 6, 6, '#333'); }
  const y0 = monture === 'aucune' ? -saut : -12;
  g.restore();
  // le vrai lapin du jeu, en HD (un corps par lapin : son animation de course le suit)
  const c = p.corps || (p.corps = { ck: 'lapin', taille: .6, ghosts: [], walk: 0 });
  c.x = p.x; c.y = p.y + 8 + y0 - 48; c.face = p.vx < -5 ? -1 : 1; c.moving = monture === 'aucune'; c.walk = t * 9;
  try { dessinerCorpsHD(g, c); } catch (e) { }
  // le costume, par-dessus la tête
  g.save(); g.translate(S(p.x), S(p.y + y0)); g.scale(c.face, 1);
  const h = -58;
  if (costume === 'ninja') { P(g, -14, h, 28, 6, '#222'); P(g, 12, h - 2, 10, 4, '#222'); P(g, 18, h + 4, 8, 3, '#222'); }
  else if (costume === 'pirate') { P(g, -16, h - 8, 32, 8, '#222'); P(g, -10, h - 14, 20, 6, '#222'); P(g, -2, h - 6, 4, 4, '#fff'); }
  else if (costume === 'cosmo') { g.globalAlpha = .35; g.fillStyle = '#9fe8ff'; g.beginPath(); g.arc(0, h + 4, 24, 0, TAU); g.fill(); g.globalAlpha = 1; g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke(); }
  else if (costume === 'plongeur') { P(g, -14, h + 6, 28, 8, '#35b0ff'); P(g, -10, h + 7, 8, 6, '#cff6ff'); P(g, 2, h + 7, 8, 6, '#cff6ff'); P(g, 14, h - 6, 4, 18, '#ffd83a'); }
  g.restore();
};
FORMES_PROJ.carotte = function (g, p) {
  g.save(); g.translate(p.x, p.y); g.rotate(p.rot);
  P(g, -10, -3, 16, 6, '#ff8a1a'); P(g, -6, -2, 4, 2, '#ffb060'); P(g, 6, -5, 6, 3, '#3a9a3a'); P(g, 6, 2, 6, 3, '#5ad05a');
  g.restore();
};
FORMES_PROJ.rayon = function (g, p, t) {
  const L = Math.hypot(p.vx, p.vy), a = Math.atan2(p.vy, p.vx), k = Math.max(0, p.vie / .5);
  g.save(); g.translate(p.x, p.y); g.rotate(a);
  g.globalAlpha = k; g.shadowColor = '#ffb02e'; g.shadowBlur = 30;
  g.fillStyle = '#ffb02e'; g.fillRect(0, -p.r, L, p.r * 2);
  g.fillStyle = '#ffe680'; g.fillRect(0, -p.r * .55, L, p.r * 1.1);
  g.fillStyle = '#ffffff'; g.fillRect(0, -p.r * .2, L, p.r * .4);
  g.shadowBlur = 0;
  g.beginPath(); g.arc(0, 0, p.r * 1.5 + Math.sin(t * 40) * 4, 0, TAU); g.fill();
  g.restore();
};
FORMES_PROJ.lune = function (g, p) {
  g.save(); g.translate(p.x, p.y); g.rotate(p.rot);
  g.shadowColor = '#c9d8ff'; g.shadowBlur = 16;
  g.fillStyle = '#e8f0ff'; g.beginPath(); g.arc(0, 0, p.r, 0, TAU); g.fill();
  g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(p.r * .45, -p.r * .1, p.r * .85, 0, TAU); g.fill();
  g.restore();
};
FORMES_PROJ.etoile = function (g, p, t) {
  g.save(); g.translate(p.x, p.y);
  g.fillStyle = 'rgba(0,0,20,.3)'; g.beginPath(); g.ellipse(0, 6, 16, 5, 0, 0, TAU); g.fill();
  g.translate(0, -28 + Math.sin(t * 4) * 4); g.rotate(p.rot * .3);
  g.shadowColor = '#5df0ff'; g.shadowBlur = 18; g.fillStyle = '#5df0ff';
  g.beginPath();
  for (let i = 0; i < 10; i++) { const r = i % 2 ? 7 : 17, a = i / 10 * TAU - Math.PI / 2; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
  g.closePath(); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(0, 0, 4, 0, TAU); g.fill();
  g.restore();
};
FORMES_PROJ.cloche = function (g, p, t) {
  const c = choixDe('cloche', 'matiere', arg(p, 1))[2];
  const k = p.tombe ? 1 : Math.max(0, Math.min(1, p.vie / .6));
  const vib = p.tombe ? 0 : Math.sin(p.t * 60) * Math.max(0, 1 - p.t * 2) * 4;
  g.save(); g.translate(S(p.x + vib), S(p.y)); g.globalAlpha = k;
  if (p.tombe) { g.fillStyle = 'rgba(0,0,20,.35)'; g.beginPath(); g.ellipse(0, p.ty - p.y + 8, 50, 14, 0, 0, TAU); g.fill(); }
  // la cloche : dôme, jupe évasée, lèvre, battant
  P(g, -10, -128, 20, 10, '#3a2a10');
  P(g, -26, -118, 52, 20, c); P(g, -34, -98, 68, 40, c); P(g, -44, -58, 88, 30, c); P(g, -54, -28, 108, 14, c);
  P(g, -54, -16, 108, 6, 'rgba(0,0,0,.35)');
  P(g, -20, -110, 8, 60, 'rgba(255,255,255,.55)'); P(g, -30, -50, 6, 22, 'rgba(255,255,255,.35)');
  P(g, 18, -100, 10, 70, 'rgba(0,0,0,.18)');
  P(g, -6, -12, 12, 12, '#3a2a10');
  g.restore();
};
FORMES_PROJ.machine = function (g, p, t) {
  const st = arg(p, 1), c = choixDe('machine', 'style', st)[2];
  g.save(); g.translate(S(p.x), S(p.y));
  if (p.etat === 'tombe') { g.fillStyle = 'rgba(0,0,20,.35)'; g.beginPath(); g.ellipse(0, (p.ty || p.y) - p.y + 6, 36, 10, 0, 0, TAU); g.fill(); }
  else { g.fillStyle = 'rgba(0,0,20,.35)'; g.beginPath(); g.ellipse(0, 6, 36, 10, 0, 0, TAU); g.fill(); }
  const fini = p.etat === 'fini';
  P(g, -30, -96, 60, 96, c); P(g, -30, -96, 60, 6, '#ffffff'); P(g, -26, -84, 52, 30, '#111318');
  P(g, -30, -100, 60, 6, st === 'or' ? '#fff2b0' : '#ffd83a');
  // les trois rouleaux
  const sym = fini ? ({ nul: ['🍋', '7', '🔔'], cerises: ['🍒', '🍒', '🍒'], bar: ['BAR', 'BAR', 'BAR'], '777': ['7', '7', '7'] }[p.res] || ['?', '?', '?']) : null;
  for (let i = 0; i < 3; i++) {
    P(g, -22 + i * 16, -80, 12, 22, '#f2f2f4');
    g.fillStyle = '#ff3a3a'; g.font = 'bold 12px "Archivo Black", sans-serif'; g.textAlign = 'center';
    const s = sym ? sym[i] : ['7', '🍒', 'BAR', '🔔'][Math.floor(t * 18 + i * 3) % 4];
    g.fillText(s === 'BAR' ? 'B' : s, -16 + i * 16, -64);
  }
  // le levier et les lumières
  P(g, 30, -80, 6, 30, '#c9ccd4'); P(g, 28, p.etat === 'tourne' ? -58 : -88, 10, 10, '#ff3a3a');
  for (let i = 0; i < 5; i++) P(g, -26 + i * 12, -46, 6, 6, Math.floor(t * 10 + i) % 2 ? '#ffd83a' : '#ff3a6a');
  P(g, -24, -32, 48, 8, '#111318'); P(g, -20, -30, 40, 4, '#ffd83a');
  g.restore();
};
// le coup du Susano : un croissant lumineux (arc), une ligne d'estoc, ou un anneau (zone)
FORMES_PROJ.entaille = function (g, p) {
  // tout est dans « forme » (couleur, type, portée, sens, naissance) : les coéquipiers en ligne le dessinent pareil
  const c = arg(p, 1), f = arg(p, 2), R = +arg(p, 3) || 220, k = Math.max(0, Math.min(1, 1 - (M.temps - (+arg(p, 5) || M.temps)) / .26)), av = 1 - k;
  g.save(); g.translate(p.x, p.y); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
  if (f === 'zone') {
    g.globalAlpha = k * .8; g.strokeStyle = c; g.lineWidth = 18 * k + 2;
    g.beginPath(); g.ellipse(0, 20, R * (.5 + av * .55), R * (.5 + av * .55) * .45, 0, 0, TAU); g.stroke();
    g.globalAlpha = k * .5; g.strokeStyle = '#ffffff'; g.lineWidth = 4;
    g.beginPath(); g.ellipse(0, 20, R * (.45 + av * .5), R * (.45 + av * .5) * .45, 0, 0, TAU); g.stroke();
  } else if (f === 'estoc') {
    g.rotate(p.rot); const L = R * (.4 + av * .7);
    g.globalAlpha = k; g.shadowColor = c; g.shadowBlur = 18;
    g.fillStyle = c; g.beginPath(); g.moveTo(10, -14 * k - 3); g.lineTo(L, 0); g.lineTo(10, 14 * k + 3); g.closePath(); g.fill();
    g.fillStyle = '#ffffff'; g.fillRect(10, -2, L - 20, 4);
  } else {
    // le croissant : il balaie de haut en bas (ou l'inverse pour le second coup du katana)
    const s = +arg(p, 4) || 1, a0 = p.rot - 1.1 * s, a1 = p.rot - 1.1 * s + 2.2 * s * Math.min(1, av * 3);
    g.shadowColor = c; g.shadowBlur = 22;
    for (const [w, col, al] of [[26, c, .55], [12, c, .9], [4, '#ffffff', 1]]) {
      g.globalAlpha = al * k; g.strokeStyle = col; g.lineWidth = w * (.5 + k * .5);
      g.beginPath(); g.ellipse(0, 0, R * .6, R * .38, 0, Math.min(a0, a1), Math.max(a0, a1)); g.stroke();
    }
  }
  g.restore();
};
FORMES_PROJ.vague = function (g, p, t) {
  const c = arg(p, 1);
  g.save(); g.translate(p.x, p.y); g.rotate(p.rot); g.globalCompositeOperation = 'lighter';
  g.shadowColor = c; g.shadowBlur = 24; g.globalAlpha = p.vie != null ? Math.min(1, p.vie * 3) : 1;
  g.strokeStyle = c; g.lineWidth = 12; g.beginPath(); g.ellipse(0, 0, 18, 42, 0, -1.3, 1.3); g.stroke();
  g.strokeStyle = '#ffffff'; g.lineWidth = 4; g.beginPath(); g.ellipse(2, 0, 16, 36, 0, -1.2, 1.2); g.stroke();
  for (let k = 0; k < 3; k++) { g.globalAlpha = .4 - k * .12; g.strokeStyle = c; g.lineWidth = 6; g.beginPath(); g.ellipse(-14 - k * 14, 0, 14, 34 - k * 6, 0, -1.2, 1.2); g.stroke(); }
  g.restore();
};
FORMES_PROJ.piece = function (g, p) { P(g, p.x - 7, p.y - 7, 14, 14, '#ffd83a'); P(g, p.x - 3, p.y - 5, 4, 10, '#fff2b0'); P(g, p.x + 5, p.y - 7, 2, 14, '#a8780a'); };
FORMES_PROJ.fleche = function (g, p) {
  const c = couleurSus('x|' + arg(p, 1));
  g.save(); g.translate(p.x, p.y); g.rotate(p.rot); g.shadowColor = c; g.shadowBlur = 12;
  g.fillStyle = c; g.fillRect(-26, -3, 40, 6); g.beginPath(); g.moveTo(14, -9); g.lineTo(26, 0); g.lineTo(14, 9); g.fill();
  g.fillStyle = '#ffffff'; g.fillRect(-22, -1, 34, 2);
  g.restore();
};

// Par-dessus un perso : statue d'or, glace, rollers, et les liens de la constellation
function filtrePerso(p) {
  if (p.doreT > 0) return 'sepia(1) saturate(6) hue-rotate(-12deg) brightness(1.15)';
  if (p.gelT > 0) return 'grayscale(.6) sepia(.3) hue-rotate(160deg) saturate(2.2) brightness(1.15)';
  if (p.lentT > 0) return 'hue-rotate(180deg) saturate(1.3)';
  return null;
}
function dessinPerso(g, p, avant) {
  if (avant) return;
  if (p.rollers && !p.mort) {
    const c = valeurPerso('rollers', p.pv, 'couleur'), roues = valeurPerso('rollers', p.pv, 'roues')[0];
    const col = c ? c[2] : '#b76cff';
    for (const dx of [-10, 6]) {
      P(g, p.x + dx - 2, p.y + PIEDS - 8, 12, 6, col);
      const rc = roues === 'neon' ? (Math.floor(M.temps * 12) % 2 ? '#35e0ff' : '#ff5ad8') : roues === 'feu' ? '#ff8a1a' : '#222';
      P(g, p.x + dx - 2, p.y + PIEDS - 2, 4, 4, rc); P(g, p.x + dx + 6, p.y + PIEDS - 2, 4, 4, rc);
    }
  }
  if (p.doreT > 0 && Math.random() < .3) P(g, p.x + rand(-20, 20), p.y + rand(-40, 30), 4, 4, '#fff6c8');
}
function dessinSur(g) {
  // la constellation : des traits d'étoiles entre les ennemis liés
  const l = M.ennemis.filter(e => e.lienT > 0 && !e.mort);
  if (l.length < 2) return;
  g.save(); g.strokeStyle = '#b45cff'; g.lineWidth = 2; g.shadowColor = '#b45cff'; g.shadowBlur = 10; g.globalAlpha = .7 + .3 * Math.sin(M.temps * 8);
  const groupes = new Map();
  for (const e of l) { if (!groupes.has(e.lienG)) groupes.set(e.lienG, []); groupes.get(e.lienG).push(e); }
  for (const gr of groupes.values()) {
    g.beginPath();
    gr.forEach((e, i) => { if (i) g.lineTo(e.x, e.y - 40); else g.moveTo(e.x, e.y - 40); });
    g.stroke();
    for (const e of gr) { g.fillStyle = '#ffffff'; g.fillRect(e.x - 3, e.y - 43, 6, 6); }
  }
  g.restore();
}

// ---- Les icônes (HUD, sanctuaire, cartes) -------------------------------------------
export function dessinerIcone(g, id, n = 48) {
  const k = n / 24, R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x * k, y * k, w * k, h * k); };
  g.clearRect(0, 0, n, n);
  const d = POUVOIRS[id];
  if (!d) return;
  switch (id) {
    case 'or': R(7, 3, 10, 4, '#ffd83a'); R(5, 7, 14, 10, '#ffd83a'); R(7, 17, 10, 4, '#ffd83a'); R(8, 6, 3, 9, '#fff2b0'); R(15, 8, 2, 10, '#a8780a'); R(3, 10, 2, 2, '#fff6c8'); R(19, 5, 2, 2, '#fff6c8'); break;
    case 'susano': R(8, 2, 8, 7, '#ff7fd0'); R(4, 9, 16, 9, '#ff7fd0'); R(2, 9, 3, 10, '#ff7fd0'); R(19, 9, 3, 10, '#ff7fd0'); R(9, 5, 2, 1, '#fff'); R(13, 5, 2, 1, '#fff'); R(21, 1, 2, 18, '#ffffff'); R(7, 12, 10, 1, '#ffd0f0'); R(7, 15, 10, 1, '#ffd0f0'); break;
    case 'lapins': for (const [x, y] of [[2, 8], [9, 4], [16, 8]]) { R(x + 1, y, 2, 6, '#f2f2f4'); R(x + 4, y, 2, 6, '#f2f2f4'); R(x, y + 6, 7, 8, '#f2f2f4'); R(x + 1, y + 8, 2, 2, '#ff2a2a'); R(x + 4, y + 8, 2, 2, '#ff2a2a'); R(x + 2, y + 11, 3, 2, '#7a0a1a'); } break;
    case 'soleil': R(8, 8, 8, 8, '#ffb02e'); R(10, 10, 4, 4, '#fff2b0'); for (const [x, y] of [[11, 2], [11, 19], [2, 11], [19, 11], [5, 5], [17, 5], [5, 17], [17, 17]]) R(x, y, 3, 3, '#ffd83a'); break;
    case 'lune': R(8, 3, 8, 3, '#e8f0ff'); R(5, 6, 6, 12, '#e8f0ff'); R(8, 18, 8, 3, '#e8f0ff'); R(16, 5, 3, 3, '#c9d8ff'); R(16, 16, 3, 3, '#c9d8ff'); R(7, 8, 2, 8, '#ffffff'); break;
    case 'etoile': R(11, 2, 3, 20, '#5df0ff'); R(2, 10, 20, 3, '#5df0ff'); R(7, 7, 10, 10, '#5df0ff'); R(10, 10, 4, 4, '#ffffff'); R(1, 20, 6, 2, '#9ff8ff'); R(3, 17, 4, 2, '#9ff8ff'); break;
    case 'constellation': { const pts = [[4, 18], [9, 7], [15, 13], [20, 4]]; g.strokeStyle = '#b45cff'; g.lineWidth = 1.5 * k; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo((x + 1) * k, (y + 1) * k) : g.moveTo((x + 1) * k, (y + 1) * k)); g.stroke(); for (const [x, y] of pts) R(x, y, 3, 3, '#ffffff'); break; }
    case 'cloche': R(10, 2, 4, 2, '#3a2a10'); R(8, 4, 8, 4, '#ffd83a'); R(6, 8, 12, 6, '#ffd83a'); R(4, 14, 16, 4, '#ffd83a'); R(3, 18, 18, 2, '#c8901c'); R(10, 20, 4, 3, '#3a2a10'); R(8, 6, 2, 8, '#fff2b0'); break;
    case 'rollers': R(4, 4, 8, 10, '#b76cff'); R(4, 14, 16, 4, '#b76cff'); R(4, 2, 8, 2, '#f2f2f4'); R(5, 19, 4, 4, '#35e0ff'); R(14, 19, 4, 4, '#ff5ad8'); R(6, 8, 6, 1, '#f2f2f4'); R(6, 11, 6, 1, '#f2f2f4'); break;
    case 'machine': R(4, 3, 16, 19, '#ff3a6a'); R(6, 6, 12, 7, '#111318'); R(7, 7, 2, 5, '#ffd83a'); R(11, 7, 2, 5, '#ffd83a'); R(15, 7, 2, 5, '#ffd83a'); R(20, 6, 2, 8, '#c9ccd4'); R(19, 4, 4, 3, '#ff3a3a'); R(6, 16, 12, 2, '#ffd83a'); break;
  }
}

// ---- La barre des pouvoirs (HUD) -----------------------------------------------------
let barre = null, dernier = '';
function barreDOM() {
  const hud = document.querySelector('#histoire');
  if (!hud) return null;
  if (barre && barre.isConnected) return barre;
  barre = document.createElement('div');
  barre.className = 'hPouvoirs';
  for (let i = 0; i < 5; i++) barre.insertAdjacentHTML('beforeend', `<div class="hPvSlot" data-i="${i}"><canvas width="48" height="48"></canvas><i></i><kbd>${i + 1}</kbd><b></b></div>`);
  hud.appendChild(barre);
  dernier = '';
  return barre;
}
let tSlots = 0;
export function majSlots(force) {
  const now = performance.now();
  if (!force && now - tSlots < 90) return;
  tSlots = now;
  const j = M.joueur, B = barreDOM();
  if (!B) return;
  const montrer = !!(j && M.actif && j.pv && j.pv.equipes.some(Boolean));
  B.classList.toggle('cache', !montrer || !M.controle);
  if (!montrer) return;
  const ids = j.pv.equipes.join(',');
  const slots = B.children;
  if (ids !== dernier) {
    dernier = ids;
    j.pv.equipes.forEach((id, i) => {
      const s = slots[i]; s.classList.toggle('vide', !id); s.title = id ? POUVOIRS[id].nom : '';
      dessinerIcone(s.querySelector('canvas').getContext('2d'), id, 48);
      s.style.setProperty('--pc', id ? POUVOIRS[id].couleur : '#3a4462');
    });
  }
  j.pv.equipes.forEach((id, i) => {
    if (!id) return;
    const s = slots[i], d = POUVOIRS[id];
    let k = 1, txt = '';
    if (d.type === 'jauge') { k = Math.min(1, (j.jp || 0) / 100); txt = k < 1 ? Math.floor(k * 100) + '%' : ''; }
    else if (d.type === 'cd') { const r = (j.pcd || {})[id] || 0; k = 1 - r / d.cd; txt = r > 0 ? Math.ceil(r) + '' : ''; }
    s.style.setProperty('--k', k.toFixed(3));
    s.classList.toggle('pret', k >= 1);
    s.classList.toggle('actif', (id === 'rollers' && !!j.rollers) || (id === 'susano' && j.susT > 0));
    const b = s.querySelector('b'); if (b.textContent !== txt) b.textContent = txt;
  });
}

// ---- Branchement au moteur ---------------------------------------------------------
POUV.touche = toucheLocale;
POUV.maj = majPouvoirs;
POUV.geste = (j, g) => utiliser(j, g.i, g.vise);
POUV.perso = dessinPerso;
POUV.filtre = filtrePerso;
POUV.sur = dessinSur;
POUV.hud = majSlots;
