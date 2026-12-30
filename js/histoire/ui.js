// ---------------------------------------------------------------------------
// L'INTERFACE DU MODE HISTOIRE : un calque DOM posé sur le canvas du jeu
// (#histoire, dans #stage), à la D.A. des menus (css/histoire.css).
// HUD des salles, boîte de dialogue, choix, fondus, messages, écrans pleins.
// ---------------------------------------------------------------------------
import { sfx } from '../audio/audio.js';

export const el = (tag, cls, html) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (html !== undefined) e.innerHTML = html;
  return e;
};
export const echapper = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

let racine = null;
const C = {};
export function racineHistoire() {
  if (racine) return racine;
  racine = el('div', 'hidden');
  racine.id = 'histoire';
  racine.innerHTML = `
    <div class="hCouche hMonde"></div>
    <div class="hHud cache">
      <div class="hPortrait"></div>
      <div class="hJauges">
        <div class="hNom"></div>
        <div class="hBarre vie"><b></b><i></i><span></span></div>
        <div class="hBarre ulti"><i></i></div>
      </div>
    </div>
    <div class="hCredits cache"></div>
    <div class="hObjectif"></div>
    <div class="hBoss cache"><div class="hNom"></div><div class="hBarre"><b></b><i></i></div></div>
    <div class="hSalle"><b></b><i></i></div>
    <div class="hBandeau h"></div><div class="hBandeau b"></div>
    <div class="hCouche hEcrans"></div>
    <div class="hCouche hDialogues"></div>
    <div class="hToasts"></div>
    <div class="hFondu"></div>`;
  document.getElementById('stage').appendChild(racine);
  for (const [k, s] of Object.entries({ monde: '.hMonde', hud: '.hHud', portrait: '.hPortrait', nom: '.hHud .hNom', vie: '.hBarre.vie',
    ulti: '.hBarre.ulti', credits: '.hCredits', objectif: '.hObjectif', boss: '.hBoss', salle: '.hSalle', ecrans: '.hEcrans',
    dialogues: '.hDialogues', toasts: '.hToasts', fondu: '.hFondu' })) C[k] = racine.querySelector(s);
  return racine;
}
export const couches = () => { racineHistoire(); return C; };

// Ce que voit l'hôte d'une partie en coop, recopié chez les coéquipiers :
// chaque changement fait monter n, la coop renvoie l'état quand n bouge.
// Le moteur s'abonne ici pour cadrer la caméra sur celui qui parle
export const UI_CAM = { surLigne: null };
// cinema.js s'y branche : la carte d'entrée d'un boss la première fois qu'on le voit
export const UI_HOOKS = { boss: null };
let camFin = null;
function cadrer(l) {
  clearTimeout(camFin);
  if (l) { if (UI_CAM.surLigne) UI_CAM.surLigne(l); }
  else camFin = setTimeout(() => UI_CAM.surLigne && UI_CAM.surLigne(null), 160);
}
export const UI_ETAT = { n: 0, obj: '', boss: null, cine: false, fondu: false, dlg: null, titre: null, choix: null };
const changer = (k, v) => { UI_ETAT[k] = v; UI_ETAT.n++; };

export function afficherHistoire(oui) { racineHistoire().classList.toggle('hidden', !oui); }
export function modeCine(oui) {
  const r = racineHistoire();
  r.classList.toggle('cine', !!oui); changer('cine', !!oui);
  let b = r.querySelector('.hPasse');
  if (oui && !b) { b = el('div', 'hPasse', '<kbd>ÉCHAP</kbd> passer'); r.appendChild(b); }
  if (!oui && b) b.remove();
  if (!oui) finPasse();      // la cinématique est finie : le temps reprend son cours
}

// ---- HUD ----------------------------------------------------------------
export function hud(visible) {
  couches(); C.hud.classList.toggle('cache', !visible); C.credits.classList.toggle('cache', !visible);
}
export function majHud({ nom, vie, vieMax, ulti, credits, portrait }) {
  couches();
  if (nom !== undefined) C.nom.textContent = nom;
  if (vie !== undefined) {
    const k = Math.max(0, Math.min(1, vie / vieMax)) * 100;
    C.vie.querySelector('i').style.width = k + '%';
    C.vie.querySelector('b').style.width = k + '%';
    C.vie.querySelector('span').textContent = Math.ceil(Math.max(0, vie)) + ' / ' + Math.round(vieMax);
  }
  if (ulti !== undefined) {
    C.ulti.querySelector('i').style.width = Math.min(100, ulti) + '%';
    C.ulti.classList.toggle('pleine', ulti >= 100);
  }
  if (credits !== undefined) C.credits.textContent = '◈ ' + credits;
  if (portrait && C.portrait.firstChild !== portrait) { C.portrait.innerHTML = ''; C.portrait.appendChild(portrait); }
}
export function objectif(texte) { couches(); C.objectif.textContent = texte || ''; if (UI_ETAT.obj !== (texte || '')) changer('obj', texte || ''); }
export function barreBoss(nom, k) {
  couches();
  if (nom === null) { C.boss.classList.add('cache'); if (UI_ETAT.boss) changer('boss', null); return; }
  const kk = Math.round(Math.max(0, Math.min(1, k)) * 100) / 100;
  if (!UI_ETAT.boss || UI_ETAT.boss[0] !== nom || UI_ETAT.boss[1] !== kk) changer('boss', [nom, kk]);
  if (C.boss.querySelector('.hNom').textContent !== nom || C.boss.classList.contains('cache')) { if (UI_HOOKS.boss) UI_HOOKS.boss(nom); }
  C.boss.classList.remove('cache');
  C.boss.querySelector('.hNom').textContent = nom;
  const p = Math.max(0, Math.min(1, k)) * 100 + '%';
  C.boss.querySelector('i').style.width = p; C.boss.querySelector('b').style.width = p;
}
export async function titreSalle(titre, sous) {
  couches();
  C.salle.querySelector('b').textContent = titre;
  C.salle.querySelector('i').textContent = sous || '';
  C.salle.classList.add('vu');
  changer('titre', [titre, sous || '', UI_ETAT.n]);
  await attendre(1700);
  C.salle.classList.remove('vu');
}

// ---- Fondus, messages ----------------------------------------------------
// PASSER UNE CINÉMATIQUE (Échap) : tant que PASSE.actif, les pauses durent 0 et les
// répliques se ferment seules ; tout se remet à la normale à la fin de la cinématique.
// En coop, c'est un vote (la moitié de l'équipe suffit), comme les dialogues.
export const PASSE = { actif: false, votes: new Set(), total: () => 1, hook: null };
export const attendre = ms => new Promise(r => setTimeout(r, PASSE.actif ? 0 : ms));
let forcerLigne = null;
export function passerCinematique() {
  if (PASSE.actif) return;
  PASSE.actif = true;
  if (forcerLigne) forcerLigne();
  if (PASSE.hook) PASSE.hook();
  sfx('select');
}
export function voterPasse(qui = 'moi') {
  if (PASSE.actif) return;
  PASSE.votes.add(qui);
  const n = PASSE.total(), besoin = Math.ceil(n / 2);
  const b = racineHistoire().querySelector('.hPasse');
  if (b && n > 1) b.dataset.v = PASSE.votes.size + '/' + besoin;
  if (PASSE.votes.size >= besoin) passerCinematique();
}
export function finPasse() { PASSE.actif = false; PASSE.votes.clear(); const b = racineHistoire().querySelector('.hPasse'); if (b) delete b.dataset.v; }
export async function fondu(noir) {
  couches();
  C.fondu.classList.toggle('noir', noir);
  changer('fondu', !!noir);
  await attendre(480);
}
// En coop, l'hôte fait aussi jouer ces moments chez ses coéquipiers (coop.js le branche).
export const DIFFUSER = { fn: null };
// perso : un message qui ne regarde que ce joueur (son butin)
export function toast(texte, couleur, perso) {
  if (!perso && DIFFUSER.fn) DIFFUSER.fn('toast', [texte, couleur]);
  couches();
  const t = el('div', 'hToast', echapper(texte));
  if (couleur) t.style.borderColor = couleur;
  C.toasts.appendChild(t);
  setTimeout(() => t.remove(), 3300);
}

// ---- Le dialogue -----------------------------------------------------------
// lignes : [{ qui, texte, face (canvas), couleur, droite, narrateur }]
// Clic, Espace ou Entrée : la ligne s'écrit d'un coup, puis on passe.
let ecoute = null;
// En coop, une ligne passe quand la moitié de l'équipe a appuyé (l'hôte compte
// comme un joueur) : VOTE.total() = nombre de joueurs, VOTE.qui = ceux qui ont voté.
export const VOTE = { total: () => 1, qui: new Set(), surChange: null };
export function voterDialogue(qui) { if (ecoute) ecoute(qui); }
export function toucheDialogue(code) {
  if (!ecoute) return false;
  if (['Space', 'Enter', 'KeyE', 'NumpadEnter'].includes(code)) { ecoute(); return true; }
  return ['ArrowUp', 'ArrowDown'].includes(code) ? true : false;
}
export function dialogueOuvert() { return !!ecoute; }

export async function dialogue(lignes) {
  couches();
  for (const l of lignes) await uneLigne(l);
}
function uneLigne(l) {
  return new Promise(resolve => {
    if (PASSE.actif) { resolve(); return; }
    if (l.fx && UI_HOOKS.ligneFx) UI_HOOKS.ligneFx(l.fx, l);
    const d = el('div', 'hDialogue' + (l.droite ? ' droite' : '') + (l.narrateur ? ' narrateur' : ''));
    const face = el('div', 'face');
    if (l.face) { const c = l.face.getContext ? clonerCanvas(l.face) : l.face; face.appendChild(c); }
    if (l.couleur) face.style.background = `radial-gradient(circle at 50% 30%, ${l.couleur}, #0d1222)`;
    const bulle = el('div', 'bulle');
    if (l.qui) { const q = el('div', 'qui', echapper(l.qui)); if (l.couleur) q.style.background = l.couleur; bulle.appendChild(q); }
    const texte = el('div', 'texte');
    bulle.appendChild(texte);
    const suite = el('div', 'suite', '▶ ESPACE');
    bulle.appendChild(suite);
    d.appendChild(face); d.appendChild(bulle);
    C.dialogues.appendChild(d);
    changer('dlg', { cle: l.cle || null, qui: l.qui || null, texte: l.texte, couleur: l.couleur || null, droite: !!l.droite, narrateur: !!l.narrateur, fx: l.fx || null, n: UI_ETAT.n });
    cadrer(l);
    d.classList.add('parle');
    const plein = echapper(l.texte).replace(/\*(.+?)\*/g, '<em>$1</em>');
    const brut = l.texte.replace(/\*/g, '');
    let i = 0, fini = false;
    sfx('move');
    const tic = setInterval(() => {
      i += 2;
      if (i >= brut.length) { finir(); return; }
      texte.textContent = brut.slice(0, i);
      // le petit bip de voix, toutes les quelques lettres
      if (!l.narrateur && i % 8 === 0) sfx('move');
    }, 22);
    function finir() { clearInterval(tic); texte.innerHTML = plein; fini = true; d.classList.remove('parle'); }
    VOTE.qui = new Set();
    const compte = () => {
      const n = VOTE.total(), besoin = Math.ceil(n / 2);
      suite.textContent = n > 1 ? `▶ ESPACE · ${VOTE.qui.size}/${besoin}` : '▶ ESPACE';
      if (VOTE.surChange) VOTE.surChange(VOTE.qui.size, besoin);
    };
    let minuteur = null;
    const passer = () => {
      clearTimeout(minuteur);
      clearInterval(tic); ecoute = null; forcerLigne = null; d.remove(); VOTE.qui = new Set(); if (VOTE.surChange) VOTE.surChange(0, 0);
      changer('dlg', null); cadrer(null); resolve();
    };
    const avancer = (qui = 'moi') => {
      // seul : le 1er appui écrit tout, le 2e passe ; à plusieurs : la majorité fait passer
      if (VOTE.total() <= 1) { if (!fini) { finir(); return; } }
      else {
        VOTE.qui.add(qui); compte();
        // à six ou sept, attendre la moitié du groupe à chaque réplique était long : dès qu'un
        // joueur a appuyé, la réplique passe toute seule 4 s plus tard (le temps de la lire)
        if (!minuteur) minuteur = setTimeout(() => { if (ecoute === avancer) passer(); }, 4000);
        if (VOTE.qui.size < Math.ceil(VOTE.total() / 2)) { if (qui === 'moi' && !fini) finir(); return; }
      }
      passer();
    };
    ecoute = avancer;
    forcerLigne = () => { clearInterval(tic); ecoute = null; forcerLigne = null; d.remove(); VOTE.qui = new Set(); if (VOTE.surChange) VOTE.surChange(0, 0); changer('dlg', null); cadrer(null); resolve(); };
    compte();
    d.addEventListener('click', () => avancer());
  });
}
// Le visage d'un dialogue : comme le HUD du match, seulement la tête. Un portrait en
// pied (plus haut que large) est recadré sur la tête : on cherche les pixels pleins
// du haut du dessin et on découpe un carré autour (mis en cache).
const TETES = new WeakMap();
function tete(c) {
  if (!c || !c.width || c.height < c.width * 1.1) return c;
  if (TETES.has(c)) return TETES.get(c);
  let r = c;
  try {
    const w = c.width, h = c.height, d = c.getContext('2d').getImageData(0, 0, w, h).data;
    let y0 = -1;
    for (let y = 0; y < h && y0 < 0; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 40) { y0 = y; break; }
    if (y0 >= 0) {
      const cote = Math.round(h * .44);           // la tête et le haut des épaules
      let x0 = w, x1 = -1;
      for (let y = y0; y < Math.min(h, y0 + Math.round(cote * .75)); y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 40) { if (x < x0) x0 = x; if (x > x1) x1 = x; }
      const cx = x1 >= x0 ? (x0 + x1 + 1) / 2 : w / 2;
      const sx = Math.round(Math.max(0, Math.min(w - cote, cx - cote / 2))), sy = Math.max(0, y0 - 2);
      r = document.createElement('canvas'); r.width = r.height = cote;
      r.getContext('2d').drawImage(c, sx, sy, cote, cote, 0, 0, cote, cote);
    }
  } catch (e) { r = c; }
  TETES.set(c, r);
  return r;
}
function clonerCanvas(c0) {
  const c = tete(c0);
  const n = document.createElement('canvas'); n.width = c.width; n.height = c.height;
  n.getContext('2d').drawImage(c, 0, 0); return n;
}

// Un choix : renvoie l'indice de l'option prise
// En coop, chacun VOTE (souris ou touches 1, 2, 3…) : la majorité l'emporte ;
// tout le monde a voté, ou 15 s passées → on tranche (égalité : le choix de l'hôte).
let ecouteChoix = null;
export function voterChoix(qui, i) { if (ecouteChoix) ecouteChoix(qui, i); }
export function choix(question, options, l = {}) {
  couches();
  finPasse();
  return new Promise(resolve => {
    const d = el('div', 'hDialogue' + (l.narrateur ? ' narrateur' : ''));
    const face = el('div', 'face');
    if (l.face) face.appendChild(clonerCanvas(l.face));
    const bulle = el('div', 'bulle');
    if (l.qui) bulle.appendChild(el('div', 'qui', echapper(l.qui)));
    bulle.appendChild(el('div', 'texte', echapper(question)));
    const liste = el('div', 'hChoix');
    const multi = VOTE.total() > 1, votes = new Map(), boutons = [];
    const info = el('div', 'suite', '');
    options.forEach((o, i) => {
      const b = el('button', 'hBtn petit', (i + 1) + '. ' + echapper(o));
      b.onclick = e => { e.stopPropagation(); voter('moi', i); };
      liste.appendChild(b); boutons.push(b);
    });
    bulle.appendChild(liste);
    if (multi) bulle.appendChild(info);
    d.appendChild(face); d.appendChild(bulle);
    C.dialogues.appendChild(d);
    const t0 = performance.now();
    const comptes = () => options.map((_, i) => [...votes.values()].filter(v => v === i).length);
    const afficher = () => {
      if (!multi) return;
      const c = comptes();
      boutons.forEach((b, i) => { b.innerHTML = (i + 1) + '. ' + echapper(options[i]) + (c[i] ? ` <span class="hVotes">${'●'.repeat(c[i])}</span>` : ''); b.classList.toggle('vote', votes.get('moi') === i); });
      const reste = Math.max(0, Math.ceil(15 - (performance.now() - t0) / 1000));
      info.textContent = `VOTE · ${votes.size}/${VOTE.total()} · ${reste} s`;
      changer('choix', { q: question, o: options, v: c, qui: l.qui || null, r: reste });
    };
    const trancher = () => {
      const c = comptes(), m = Math.max(...c);
      const ex = c.map((v, i) => (v === m ? i : -1)).filter(i => i >= 0);
      return ex.length === 1 ? ex[0] : -1 - ex[Math.floor(Math.random() * ex.length)];
    };
    // égalité : le choix saute d'une option à l'autre, ralentit et s'arrête au hasard
    let tirage = false;
    const conclure = i => {
      if (i >= 0) { fin(i); return; }
      if (tirage) return; tirage = true; clearInterval(tic);
      const but = -1 - i, c = comptes(), m = Math.max(...c), ex = c.map((v, k) => (v === m ? k : -1)).filter(k => k >= 0);
      const bs = [...d.querySelectorAll('button')], pas = ex.length * 3 + ex.indexOf(but);
      info.textContent = 'ÉGALITÉ ! AU HASARD…';
      const saute = n => {
        if (fini) return;
        bs.forEach((b, k) => { b.style.outline = k === ex[n % ex.length] ? '4px solid #ffd83a' : ''; }); sfx('move');
        if (n >= pas) setTimeout(() => fin(but), 500); else setTimeout(() => saute(n + 1), 60 + 160 * (n / pas) ** 2);
      };
      saute(0);
    };
    const voter = (qui, i) => {
      if (!(i >= 0 && i < options.length)) return;
      if (!multi) { fin(i); return; }
      votes.set(qui, i); sfx('move'); afficher();
      if (votes.size >= VOTE.total() && !tirage) conclure(trancher());
    };
    ecouteChoix = voter;
    const tic = multi ? setInterval(() => { afficher(); if (performance.now() - t0 > 15000) conclure(votes.size ? trancher() : 0); }, 250) : null;
    afficher();
    const clavier = e => { const n = parseInt(e.key, 10); if (n >= 1 && n <= options.length) { e.preventDefault(); voter('moi', n - 1); } };
    window.addEventListener('keydown', clavier, true);
    let fini = false;
    function fin(i) {
      if (fini) return; fini = true;
      clearInterval(tic); ecouteChoix = null;
      window.removeEventListener('keydown', clavier, true); d.remove(); sfx('select');
      if (multi) { changer('choix', null); toast('L\'équipe a choisi : ' + options[i], '#ffd83a'); }
      resolve(i);
    }
  });
}
// Chez un coéquipier : le choix de l'hôte, à voter
let choixVu = null;
export const CHOIX_SPECTATEUR = { voter: null };
export function choixSpectateur(c) {
  couches();
  if (!c) { if (choixVu) { choixVu.d.remove(); choixVu = null; } return; }
  if (!choixVu || choixVu.q !== c.q) {
    if (choixVu) choixVu.d.remove();
    const d = el('div', 'hDialogue');
    const bulle = el('div', 'bulle');
    if (c.qui) bulle.appendChild(el('div', 'qui', echapper(c.qui)));
    bulle.appendChild(el('div', 'texte', echapper(c.q)));
    const liste = el('div', 'hChoix'), info = el('div', 'suite', '');
    const boutons = c.o.map((o, i) => { const b = el('button', 'hBtn petit', ''); b.onclick = e => { e.stopPropagation(); choisir(i); }; liste.appendChild(b); return b; });
    bulle.appendChild(liste); bulle.appendChild(info);
    d.appendChild(el('div', 'face')); d.appendChild(bulle);
    C.dialogues.appendChild(d);
    const choisir = i => { choixVu.moi = i; if (CHOIX_SPECTATEUR.voter) CHOIX_SPECTATEUR.voter(i); sfx('move'); choixSpectateur(choixVu.c); };
    const clavier = e => { const n = parseInt(e.key, 10); if (choixVu && n >= 1 && n <= c.o.length) { e.preventDefault(); choisir(n - 1); } };
    window.addEventListener('keydown', clavier, true);
    choixVu = { q: c.q, d, boutons, info, moi: -1, c, clavier };
    const ancien = d.remove.bind(d);
    d.remove = () => { window.removeEventListener('keydown', clavier, true); ancien(); };
  }
  choixVu.c = c;
  choixVu.boutons.forEach((b, i) => { b.innerHTML = (i + 1) + '. ' + echapper(c.o[i]) + (c.v[i] ? ` <span class="hVotes">${'●'.repeat(c.v[i])}</span>` : ''); b.classList.toggle('vote', choixVu.moi === i); });
  choixVu.info.textContent = (choixVu.moi < 0 ? 'VOTE ! touches 1, 2, 3… · ' : '✔ TU AS VOTÉ · ') + c.r + ' s';
}

// ---- Le bilan d'équipe à la fin d'une salle (à plusieurs) ----------------------
export function bilanEquipe(l) {
  couches();
  const b = el('div', 'hBilan', '<div class="titre">BILAN DE LA SALLE</div>' + l.map(([titre, nom, detail]) =>
    `<div class="ligne"><span class="t">${echapper(titre)}</span><b>${echapper(nom)}</b><i>${echapper(detail)}</i></div>`).join(''));
  C.toasts.parentNode.appendChild(b);
  sfx('select');
  setTimeout(() => b.remove(), 5600);
}

// ---- Les écrans pleins -------------------------------------------------------
export function ecran(html, cls = '') {
  couches();
  const e = el('div', 'hEcran ' + cls, html);
  C.ecrans.appendChild(e);
  return e;
}
export function fermerEcrans() { couches(); C.ecrans.innerHTML = ''; }
export function ecranOuvert() { couches(); return C.ecrans.children.length > 0; }

// Une invite au-dessus d'un objet du monde (« E PARLER »), en coordonnées 960×600
export function invite(texte, x, y) {
  couches();
  let i = C.monde.querySelector('.hInvite');
  if (!texte) { if (i) i.remove(); return; }
  if (!i) { i = el('div', 'hInvite'); C.monde.appendChild(i); }
  i.innerHTML = texte;
  i.style.left = (x / 960 * 100) + '%'; i.style.top = (y / 600 * 100) + '%';
}

// Tout ce qui est en cours d'affichage s'en va (mort, sortie du mode)
export function viderDialogues() {
  couches();
  C.dialogues.innerHTML = '';
  ecoute = null;
}

// Chez un coéquipier : la ligne de dialogue de l'hôte, affichée telle quelle
// (c'est l'hôte qui fait avancer). face : le visage, fabriqué sur place.
let ligneVue = null;
export const SPECTATEUR = { voter: null, ligne: null };
export function ligneSpectateur(l, face) {
  couches();
  if (ligneVue) { ligneVue.remove(); ligneVue = null; }
  SPECTATEUR.ligne = null;
  cadrer(l);
  if (!l) return;
  if (l.fx && UI_HOOKS.ligneFx) UI_HOOKS.ligneFx(l.fx, l);   // chez un coéquipier aussi
  const d = el('div', 'hDialogue' + (l.droite ? ' droite' : '') + (l.narrateur ? ' narrateur' : ''));
  const f = el('div', 'face');
  if (face) f.appendChild(clonerCanvas(face));
  if (l.couleur) f.style.background = `radial-gradient(circle at 50% 30%, ${l.couleur}, #0d1222)`;
  const bulle = el('div', 'bulle');
  if (l.qui) { const q = el('div', 'qui', echapper(l.qui)); if (l.couleur) q.style.background = l.couleur; bulle.appendChild(q); }
  bulle.appendChild(el('div', 'texte', echapper(l.texte).replace(/\*(.+?)\*/g, '<em>$1</em>')));
  const suite = el('div', 'suite', '▶ ESPACE pour passer');
  bulle.appendChild(suite);
  d.appendChild(f); d.appendChild(bulle);
  C.dialogues.appendChild(d);
  ligneVue = d;
  // le coéquipier vote aussi pour passer la ligne
  const voter = () => { if (SPECTATEUR.voter) SPECTATEUR.voter(); suite.textContent = '✔ TU AS VOTÉ · on attend la moitié de l\'équipe'; };
  d.addEventListener('click', voter);
  SPECTATEUR.ligne = voter;
  sfx('move');
}
