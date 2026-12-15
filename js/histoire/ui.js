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

export function afficherHistoire(oui) { racineHistoire().classList.toggle('hidden', !oui); }
export function modeCine(oui) { racineHistoire().classList.toggle('cine', !!oui); }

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
export function objectif(texte) { couches(); C.objectif.textContent = texte || ''; }
export function barreBoss(nom, k) {
  couches();
  if (nom === null) { C.boss.classList.add('cache'); return; }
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
  await attendre(1700);
  C.salle.classList.remove('vu');
}

// ---- Fondus, messages ----------------------------------------------------
export const attendre = ms => new Promise(r => setTimeout(r, ms));
export async function fondu(noir) {
  couches();
  C.fondu.classList.toggle('noir', noir);
  await attendre(480);
}
export function toast(texte, couleur) {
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
    const d = el('div', 'hDialogue' + (l.droite ? ' droite' : '') + (l.narrateur ? ' narrateur' : ''));
    const face = el('div', 'face');
    if (l.face) { const c = l.face.cloneNode ? clonerCanvas(l.face) : l.face; face.appendChild(c); }
    if (l.couleur) face.style.background = `radial-gradient(circle at 50% 30%, ${l.couleur}, #0d1222)`;
    const bulle = el('div', 'bulle');
    if (l.qui) { const q = el('div', 'qui', echapper(l.qui)); if (l.couleur) q.style.background = l.couleur; bulle.appendChild(q); }
    const texte = el('div', 'texte');
    bulle.appendChild(texte);
    const suite = el('div', 'suite', '▶ ESPACE');
    bulle.appendChild(suite);
    d.appendChild(face); d.appendChild(bulle);
    C.dialogues.appendChild(d);
    const plein = echapper(l.texte).replace(/\*(.+?)\*/g, '<em>$1</em>');
    const brut = l.texte.replace(/\*/g, '');
    let i = 0, fini = false;
    sfx('move');
    const tic = setInterval(() => {
      i += 2;
      if (i >= brut.length) { finir(); return; }
      texte.textContent = brut.slice(0, i);
    }, 22);
    function finir() { clearInterval(tic); texte.innerHTML = plein; fini = true; }
    const avancer = () => {
      if (!fini) { finir(); return; }
      ecoute = null; d.remove(); resolve();
    };
    ecoute = avancer;
    d.addEventListener('click', avancer);
  });
}
function clonerCanvas(c) {
  const n = document.createElement('canvas'); n.width = c.width; n.height = c.height;
  n.getContext('2d').drawImage(c, 0, 0); return n;
}

// Un choix : renvoie l'indice de l'option prise
export function choix(question, options, l = {}) {
  couches();
  return new Promise(resolve => {
    const d = el('div', 'hDialogue' + (l.narrateur ? ' narrateur' : ''));
    const face = el('div', 'face');
    if (l.face) face.appendChild(clonerCanvas(l.face));
    const bulle = el('div', 'bulle');
    if (l.qui) bulle.appendChild(el('div', 'qui', echapper(l.qui)));
    bulle.appendChild(el('div', 'texte', echapper(question)));
    const liste = el('div', 'hChoix');
    options.forEach((o, i) => {
      const b = el('button', 'hBtn petit', (i + 1) + '. ' + echapper(o));
      b.onclick = e => { e.stopPropagation(); fin(i); };
      liste.appendChild(b);
    });
    bulle.appendChild(liste);
    d.appendChild(face); d.appendChild(bulle);
    C.dialogues.appendChild(d);
    const clavier = e => { const n = parseInt(e.key, 10); if (n >= 1 && n <= options.length) { e.preventDefault(); fin(n - 1); } };
    window.addEventListener('keydown', clavier, true);
    function fin(i) { window.removeEventListener('keydown', clavier, true); d.remove(); sfx('select'); resolve(i); }
  });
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
