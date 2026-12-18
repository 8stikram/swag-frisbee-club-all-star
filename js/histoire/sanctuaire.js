// ---------------------------------------------------------------------------
// LE SANCTUAIRE DES POUVOIRS (vaisseau, ancienne cabine 2).
// Un ciel d'étoiles, les pouvoirs qui flottent : on en équipe cinq (touches 1
// à 5) et on personnalise ceux qui s'y prêtent, avec un aperçu animé.
// ---------------------------------------------------------------------------
import { M, FX, FORMES_PROJ, POUV } from './moteur.js';
import { ecran } from './ui.js';
import { sauver } from './sauvegarde.js';
import { POUVOIRS, PERSO, TARGON, etatPouvoirs, valeurPerso, rafraichirJoueur, dessinerIcone } from './pouvoirs.js';
import { dessinerHD } from '../render/hd/persos-hd.js';
import { sfx } from '../audio/audio.js';
import { palette } from './creation.js';

const TAU = Math.PI * 2;
const ORDRE = ['or', 'susano', 'lapins', 'soleil', 'lune', 'etoile', 'constellation', 'cloche', 'rollers', 'machine'];
const TYPE = { cd: s => `Recharge : ${s} s`, jauge: () => 'Jauge de pouvoir (elle monte en tapant)', bascule: () => 'On les enfile, on les retire' };

function icone(id, n = 48) {
  const c = document.createElement('canvas'); c.width = c.height = n;
  dessinerIcone(c.getContext('2d'), id, n);
  return c;
}

export function ouvrirSanctuaire(partie, fermer) {
  const P = etatPouvoirs(partie);
  let choisi = P.equipes.find(Boolean) || P.debloques[0] || 'or';
  let slotActif = -1;
  const e = ecran(`<div class="snFond"><div class="snEtoiles"></div>
    <div class="snCadre">
      <div class="snTitre">SANCTUAIRE DES POUVOIRS</div>
      <div class="snSous">Clique un emplacement, puis un pouvoir. Touches <kbd>1</kbd> à <kbd>5</kbd> en combat.</div>
      <div class="snSlots"></div>
      <div class="snCorps">
        <div class="snGrille"></div>
        <div class="snFiche"></div>
      </div>
      <button class="hBtn snFermer">FERMER</button>
    </div></div>`, 'snEcran');
  const slots = e.querySelector('.snSlots'), grille = e.querySelector('.snGrille'), fiche = e.querySelector('.snFiche');
  let anim = 0, apercu = null;

  const fermerTout = () => { cancelAnimationFrame(anim); window.removeEventListener('keydown', clavier, true); e.remove(); sauver(partie); rafraichirJoueur(); if (fermer) fermer(); };
  const clavier = ev => {
    if (ev.code === 'Escape') { ev.preventDefault(); ev.stopPropagation(); fermerTout(); }
    const m = /^(?:Digit|Numpad)([1-5])$/.exec(ev.code);
    if (m) { ev.preventDefault(); ev.stopPropagation(); equiper(+m[1] - 1, choisi); }
  };
  window.addEventListener('keydown', clavier, true);
  e.querySelector('.snFermer').onclick = fermerTout;

  function equiper(i, id) {
    if (!id || !P.debloques.includes(id)) return;
    const avant = P.equipes.indexOf(id);
    if (avant >= 0) P.equipes[avant] = P.equipes[i];       // il change de place : on échange
    P.equipes[i] = id;
    slotActif = -1;
    sfx('catch'); sauver(partie); rafraichirJoueur();
    rendre();
  }
  function rendre() {
    // les cinq emplacements
    slots.innerHTML = '';
    P.equipes.forEach((id, i) => {
      const b = document.createElement('button');
      b.className = 'snSlot' + (id ? '' : ' vide') + (slotActif === i ? ' actif' : '');
      if (id) { b.style.setProperty('--pc', POUVOIRS[id].couleur); b.appendChild(icone(id, 48)); }
      b.insertAdjacentHTML('beforeend', `<kbd>${i + 1}</kbd><span>${id ? POUVOIRS[id].nom : 'VIDE'}</span>`);
      b.onclick = () => {
        if (slotActif === -1 && choisi && P.debloques.includes(choisi) && P.equipes[i] !== choisi) { equiper(i, choisi); return; }
        slotActif = slotActif === i ? -1 : i; if (id) choisi = id; rendre();
      };
      b.oncontextmenu = ev => { ev.preventDefault(); P.equipes[i] = null; sauver(partie); rafraichirJoueur(); rendre(); };
      slots.appendChild(b);
    });
    // la grille de tous les pouvoirs
    grille.innerHTML = '';
    const targonPris = P.debloques.find(id => TARGON.includes(id));
    for (const id of ORDRE) {
      const d = POUVOIRS[id], a = P.debloques.includes(id);
      // Targon : on ne montre que celui qu'on a (les autres se changent dans sa fiche)
      if (d.groupe === 'targon' && targonPris && id !== targonPris) continue;
      if (d.groupe === 'targon' && !targonPris && id !== 'soleil') continue;
      const b = document.createElement('button');
      b.className = 'snCase' + (a ? '' : ' verrou') + (choisi === id ? ' sel' : '') + (P.equipes.includes(id) ? ' equipe' : '');
      b.style.setProperty('--pc', d.couleur);
      if (a) b.appendChild(icone(id, 48));
      else b.insertAdjacentHTML('beforeend', '<i>?</i>');
      b.insertAdjacentHTML('beforeend', `<b>${a ? d.nom : (d.groupe === 'targon' ? 'POUVOIR COSMIQUE' : '???')}</b><small>${a ? (P.equipes.includes(id) ? 'TOUCHE ' + (P.equipes.indexOf(id) + 1) : 'non équipé') : 'Chapitre ' + d.chap}</small>`);
      b.onclick = () => {
        if (!a) { sfx('wall'); return; }
        if (slotActif >= 0) { equiper(slotActif, id); choisi = id; return; }
        choisi = id; rendre();
      };
      b.ondblclick = () => { if (a) { const libre = P.equipes.indexOf(null); if (libre >= 0) equiper(libre, id); } };
      grille.appendChild(b);
    }
    rendreFiche();
  }
  function rendreFiche() {
    const id = choisi, d = POUVOIRS[id];
    if (!d || !P.debloques.includes(id)) { fiche.innerHTML = '<div class="snVide">Choisis un pouvoir.</div>'; apercu = null; return; }
    const perso = PERSO[id] || (d.groupe === 'targon' ? null : null);
    fiche.innerHTML = `<div class="snNom" style="--pc:${d.couleur}">${d.nom}</div>
      <canvas class="snApercu" width="320" height="240"></canvas>
      <div class="snDesc">${d.desc}</div>
      <div class="snType">${TYPE[d.type](d.cd)}</div>
      <div class="snOptions"></div>`;
    apercu = fiche.querySelector('.snApercu');
    const opts = fiche.querySelector('.snOptions');
    // Targon : changer d'étoile
    if (d.groupe === 'targon') {
      const l = document.createElement('div'); l.className = 'snOpt';
      l.innerHTML = '<b>L\'ÉTOILE DU TARGON</b>';
      const r = document.createElement('div'); r.className = 'snChips';
      for (const t of TARGON) {
        const c = document.createElement('button'); c.className = 'snChip' + (t === id ? ' sel' : ''); c.textContent = POUVOIRS[t].nom.replace(' DE TARGON', '');
        c.onclick = () => {
          if (t === id) return;
          const i = P.debloques.indexOf(id); P.debloques[i] = t;
          const k = P.equipes.indexOf(id); if (k >= 0) P.equipes[k] = t;
          choisi = t; sfx('coGain'); sauver(partie); rafraichirJoueur(); rendre();
        };
        r.appendChild(c);
      }
      l.appendChild(r); opts.appendChild(l);
    }
    if (PERSO[id]) for (const [k, o] of Object.entries(PERSO[id])) {
      const l = document.createElement('div'); l.className = 'snOpt';
      l.innerHTML = `<b>${o.nom}</b>`;
      const r = document.createElement('div'); r.className = 'snChips';
      const v = valeurPerso(id, { perso: P.perso }, k)[0];
      for (const ch of o.choix) {
        const c = document.createElement('button'); c.className = 'snChip' + (ch[0] === v ? ' sel' : '');
        if (ch[2]) c.insertAdjacentHTML('beforeend', `<i style="background:${ch[2]}"></i>`);
        c.insertAdjacentHTML('beforeend', ch[1]);
        c.onclick = () => { P.perso[id][k] = ch[0]; sfx('catch'); sauver(partie); rafraichirJoueur(); rendreFiche(); };
        r.appendChild(c);
      }
      // la couleur libre, comme pour les vêtements
      if (o.libre) {
        const libre = !o.choix.some(ch => ch[0] === v);
        const c = document.createElement('button'); c.className = 'snChip snLibre' + (libre ? ' sel' : '');
        c.insertAdjacentHTML('beforeend', `<i style="background:${libre ? v : 'conic-gradient(#ff3a4a,#ffd83a,#5df08a,#35e0ff,#6a3ad0,#ff3aa0,#ff3a4a)'}"></i>LIBRE`);
        c.onclick = ev => {
          ev.stopPropagation();
          const rb = e.getBoundingClientRect(), rl = c.getBoundingClientRect();
          const depart = libre ? v : (o.choix.find(ch => ch[0] === v) || o.choix[0])[2] || '#ff7fd0';
          palette(e, depart, (hex, enCours) => {
            P.perso[id][k] = hex; rafraichirJoueur();
            if (!enCours) { sfx('catch'); sauver(partie); rendreFiche(); }
          }, Math.min(rl.left - rb.left, rb.width * .66), Math.min(rl.bottom - rb.top + 6, rb.height * .5));
        };
        r.appendChild(c);
      }
      l.appendChild(r); opts.appendChild(l);
    }
    if (!P.equipes.includes(id)) {
      const b = document.createElement('button'); b.className = 'hBtn petit jaune snEquiper'; b.textContent = 'ÉQUIPER';
      b.onclick = () => { const libre = P.equipes.indexOf(null); equiper(libre >= 0 ? libre : 4, id); };
      opts.appendChild(b);
    }
  }

  // ---- l'aperçu animé ----
  const heros = M.joueur ? { ...M.joueur, ghosts: [], fx: null, mort: false, charging: false, holding: false, moving: false, touchT: 0, invulT: 0 } : null;
  const t0 = performance.now();
  function boucle() {
    anim = requestAnimationFrame(boucle);
    if (!apercu || !apercu.isConnected) return;
    const g = apercu.getContext('2d'), t = (performance.now() - t0) / 1000, id = choisi;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 320, 240); g.translate(0, 26);
    g.imageSmoothingEnabled = false;
    // le sol du sanctuaire
    const gr = g.createRadialGradient(160, 190, 10, 160, 190, 150); gr.addColorStop(0, 'rgba(180,92,255,.35)'); gr.addColorStop(1, 'rgba(180,92,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 320, 220);
    g.fillStyle = 'rgba(0,0,20,.35)'; g.beginPath(); g.ellipse(160, 196, 60, 12, 0, 0, TAU); g.fill();
    const pv = { equipes: P.equipes, perso: P.perso };
    const k = id === 'susano' ? .62 : 1.05;
    g.save(); g.translate(160, 196); g.scale(k, k); g.translate(-160, -196);
    const h = heros ? Object.assign(heros, { x: 160, y: 148, face: 1, pv, rollers: id === 'rollers', walk: t * 8, moving: id === 'rollers' }) : null;
    if (id === 'susano' && h) {
      const S = ['couleur', 'tete', 'cheveux', 'epaules', 'corps', 'epee'].map(c => valeurPerso('susano', pv, c)[0]);
      h.fx = 'sush|' + S.join('|'); h.susT = 5; h.susFrappe = (t % 1.4) < .25 ? .25 - (t % 1.4) : 0;
      FX.sush(g, h, t, true);
    }
    if (h) { try { dessinerHD(g, h, null, { now: t, replay: null, bell: null }); } catch (er) { } }
    if (id === 'susano' && h) FX.sush(g, h, t, false);
    if (id === 'rollers' && h && POUV.perso) POUV.perso(g, h, false);
    g.restore();
    if (id === 'lapins') {
      const L = ['costume', 'monture'].map(c => valeurPerso('lapins', pv, c)[0]);
      for (let i = 0; i < 3; i++) FORMES_PROJ.lapin(g, { x: 70 + i * 90 + Math.sin(t * 2 + i) * 10, y: 190, vx: Math.cos(t * 2 + i) * 50, forme: 'lapin|' + L.join('|') }, t + i);
    } else if (id === 'cloche') {
      const m = valeurPerso('cloche', pv, 'matiere')[0], ph = t % 2.2;
      const y = ph < .45 ? 40 + ph / .45 * 150 : 190;
      FORMES_PROJ.cloche(g, { x: 160, y, ty: 190, forme: 'cloche|' + m, tombe: ph < .45, t: ph - .45, vie: 2.2 - ph }, t);
      if (ph >= .45 && ph < .8) { g.strokeStyle = valeurPerso('cloche', pv, 'matiere')[2]; g.lineWidth = 4; g.globalAlpha = 1 - (ph - .45) / .35; g.beginPath(); g.ellipse(160, 190, (ph - .45) * 400, (ph - .45) * 120, 0, 0, TAU); g.stroke(); g.globalAlpha = 1; }
    } else if (id === 'machine') {
      const st = valeurPerso('machine', pv, 'style')[0], ph = t % 3;
      FORMES_PROJ.machine(g, { x: 160, y: 196, ty: 196, forme: 'machine|' + st, etat: ph < 1.6 ? 'tourne' : 'fini', res: '777' }, t);
    } else if (id === 'soleil') {
      FORMES_PROJ.rayon(g, { x: 40, y: 120, vx: 260, vy: 0, r: 18, vie: .25 + .25 * Math.abs(Math.sin(t * 2)) }, t);
    } else if (id === 'lune') {
      FORMES_PROJ.lune(g, { x: 160 + Math.sin(t * 2) * 110, y: 110, r: 22, rot: t * 12 }, t);
    } else if (id === 'etoile') {
      FORMES_PROJ.etoile(g, { x: 250, y: 190, rot: t * 3 }, t);
    } else if (id === 'constellation') {
      const pts = [[60, 80], [130, 130], [200, 70], [270, 120]];
      g.strokeStyle = '#b45cff'; g.lineWidth = 2; g.shadowColor = '#b45cff'; g.shadowBlur = 10; g.beginPath();
      pts.forEach(([x, y], i) => i ? g.lineTo(x, y + Math.sin(t * 2 + i) * 4) : g.moveTo(x, y)); g.stroke(); g.shadowBlur = 0;
      for (const [x, y] of pts) { g.fillStyle = '#fff'; g.fillRect(x - 3, y - 3, 6, 6); }
    } else if (id === 'or') {
      g.globalAlpha = .5 + .5 * Math.sin(t * 4); g.strokeStyle = '#ffd83a'; g.lineWidth = 4; g.beginPath(); g.ellipse(160, 160, 80 + (t * 60) % 40, 30, 0, 0, TAU); g.stroke(); g.globalAlpha = 1;
    }
  }
  boucle();
  rendre();
  return e;
}
