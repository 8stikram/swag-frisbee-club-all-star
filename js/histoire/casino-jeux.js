// ---------------------------------------------------------------------------
// LES TABLES DU CASINO (chapitre 7) : quatre mini-jeux courts (30-45 s),
// joués dans une fenêtre par-dessus la salle. Chacun rend les jetons gagnés
// (ou perdus : un nombre négatif).
//
//  - BLACKJACK : 3 mains contre le croupier. 1 = TIRER, 2 = RESTER.
//  - COURSE DE CANARDS : on choisit son canard (1-4), puis on martèle ESPACE
//    pour l'encourager ; il accélère tant qu'on tape.
//  - ROULETTE : on mise ROUGE / NOIR / VERT (1-3), la bille tourne, ESPACE
//    la lâche. Trois lancers. Le vert est minuscule et paie gros.
//  - MACHINE 777 : ESPACE arrête les rouleaux un par un. Trois essais.
//
// D.A. : celle du combat. Plaques blanches penchées, trait d'encre épais,
// ombre franche, étiquettes jaunes, chiffres qui claquent.
// ---------------------------------------------------------------------------
import { ecran } from './ui.js';
import { sfx } from '../audio/audio.js';

const LW = 720, LH = 450;
const ENCRE = '#111318', JAUNE = '#ffd83a', BLANC = '#f4f4f6', ROUGE = '#e5384f', VERT = '#2a9a5a', OR = '#ffd862';
const POLICE = s => `900 ${s}px "Archivo Black", Impact, sans-serif`;
const son = k => { try { sfx(k); } catch (e) { } };

// ---- outils de dessin -------------------------------------------------------------
function plaque(g, x, y, w, h, fond = BLANC, rot = -.02, ombre = 8) {
  g.save(); g.translate(x + w / 2, y + h / 2); g.rotate(rot);
  g.fillStyle = ENCRE; g.fillRect(-w / 2 + ombre, -h / 2 + ombre, w, h);
  g.fillStyle = fond; g.fillRect(-w / 2, -h / 2, w, h);
  g.lineWidth = 5; g.strokeStyle = ENCRE; g.strokeRect(-w / 2, -h / 2, w, h);
  g.restore();
}
function texte(g, s, x, y, taille, coul = ENCRE, align = 'center', contour = 0) {
  g.font = POLICE(taille); g.textAlign = align; g.textBaseline = 'middle';
  if (contour) { g.lineWidth = contour; g.strokeStyle = ENCRE; g.lineJoin = 'round'; g.strokeText(s, x, y); }
  g.fillStyle = coul; g.fillText(s, x, y);
}
function etiquette(g, s, x, y, fond = JAUNE, taille = 16) {
  g.font = POLICE(taille); const w = g.measureText(s).width + 22;
  g.save(); g.translate(x, y); g.rotate(-.04);
  g.fillStyle = ENCRE; g.fillRect(-w / 2 + 4, -taille * .8 + 4, w, taille * 1.6);
  g.fillStyle = fond; g.fillRect(-w / 2, -taille * .8, w, taille * 1.6);
  g.lineWidth = 3; g.strokeStyle = ENCRE; g.strokeRect(-w / 2, -taille * .8, w, taille * 1.6);
  texte(g, s, 0, 1, taille);
  g.restore();
}
// un bouton cliquable (zone mémorisée pour la souris)
function bouton(g, z, cle, s, x, y, w, h, actif = true, fond = JAUNE) {
  plaque(g, x, y, w, h, actif ? fond : '#8a8f9c', -.015, 5);
  texte(g, s, x + w / 2, y + h / 2 + 1, Math.min(20, h * .45));
  z.push({ cle, x, y, w, h, actif });
}
function carteJeu(g, x, y, c, cachee = false) {
  g.save(); g.translate(x, y); g.rotate((c && c.rot) || 0);
  g.fillStyle = ENCRE; g.fillRect(-26 + 4, -36 + 4, 52, 72);
  g.fillStyle = cachee ? '#3a1a5c' : BLANC; g.fillRect(-26, -36, 52, 72);
  g.lineWidth = 3; g.strokeStyle = ENCRE; g.strokeRect(-26, -36, 52, 72);
  if (cachee) { g.fillStyle = '#b07aff'; for (let i = -20; i < 22; i += 8) g.fillRect(i, -30, 4, 60); }
  else {
    const rouge = c.s === '♥' || c.s === '♦';
    texte(g, c.r, -14, -22, 16, rouge ? ROUGE : ENCRE);
    texte(g, c.s, 4, 6, 30, rouge ? ROUGE : ENCRE);
  }
  g.restore();
}
function fondTable(g, coul = '#0c4428') {
  const gr = g.createRadialGradient(LW / 2, LH * .45, 40, LW / 2, LH / 2, LW * .7);
  gr.addColorStop(0, coul); gr.addColorStop(1, '#03140c');
  g.fillStyle = gr; g.fillRect(0, 0, LW, LH);
  g.globalAlpha = .07; g.fillStyle = '#fff';
  for (let y = 0; y < LH; y += 4) g.fillRect(0, y, LW, 1);
  g.globalAlpha = 1;
}
function bandeauHaut(g, titre, sous, jetons) {
  g.fillStyle = ENCRE; g.fillRect(0, 0, LW, 56);
  g.fillStyle = JAUNE; g.fillRect(0, 56, LW, 4);
  texte(g, titre, 22, 29, 26, BLANC, 'left');
  texte(g, sous, 22 + g.measureText(titre).width + 18, 31, 13, JAUNE, 'left');
  etiquette(g, (jetons >= 0 ? '+' : '') + jetons + ' ◈', LW - 80, 29, jetons >= 0 ? JAUNE : ROUGE, 18);
}
function resultat(g, s, coul, k) {
  if (k <= 0) return;
  const e = 1 + Math.max(0, .4 - k) * 1.6;
  g.save(); g.translate(LW / 2, LH / 2); g.rotate(-.06); g.scale(e, e);
  texte(g, s, 0, 0, 46, coul, 'center', 10);
  g.restore();
}

// ---- la fenêtre commune : une boucle, le clavier, la souris -----------------------
function fenetre(jeu) {
  return new Promise(resolve => {
    const e = ecran('', 'transparent');
    e.style.alignItems = 'center'; e.style.justifyContent = 'center';
    const cv = document.createElement('canvas');
    cv.width = LW; cv.height = LH;
    cv.style.cssText = 'width:min(86cqw,138cqh);aspect-ratio:720/450;image-rendering:auto;border:.6cqh solid #111318;box-shadow:1.4cqh 1.4cqh 0 #111318;transform:rotate(-.6deg);cursor:pointer;background:#111318';
    e.appendChild(cv);
    const aide = document.createElement('div');
    aide.style.cssText = 'margin-top:2.4cqh;font:900 2.2cqh "Archivo Black",sans-serif;color:#ffd83a;text-shadow:.3cqh .3cqh 0 #111318;letter-spacing:.06em';
    aide.textContent = jeu.aide;
    e.appendChild(aide);
    const g = cv.getContext('2d');
    let fini = false, t0 = performance.now(), prec = t0, zones = [];
    const S = { t: 0, gain: 0, fin: null };
    const appuyer = cle => { if (!fini && !S.fin) jeu.touche(S, cle); };
    const clavier = ev => {
      const k = ev.key === ' ' ? 'espace' : ev.key;
      if (['1', '2', '3', '4', 'espace', 'Enter'].includes(k) || ev.code === 'Space') {
        ev.preventDefault(); ev.stopPropagation(); if (!ev.repeat || k === 'espace') appuyer(k === 'Enter' ? 'espace' : k);
      } else if (['z', 'q', 's', 'd', 'w', 'a', 'e', 'f', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Shift', 'r'].includes(k)) { ev.preventDefault(); ev.stopPropagation(); }
    };
    const souris = ev => {
      ev.stopPropagation();
      const r = cv.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width * LW, y = (ev.clientY - r.top) / r.height * LH;
      const z = zones.find(z => z.actif && x >= z.x && x <= z.x + z.w && y >= z.y && y <= z.y + z.h);
      appuyer(z ? z.cle : 'espace');
    };
    window.addEventListener('keydown', clavier, true);
    window.addEventListener('keyup', clavier, true);
    cv.addEventListener('mousedown', souris);
    jeu.init(S);
    // un minuteur plutôt que requestAnimationFrame : la table continue même si l'onglet perd la main
    const boucle = () => {
      const maintenant = performance.now();
      if (fini) return;
      const dt = Math.min(.05, (maintenant - prec) / 1000); prec = maintenant;
      S.t = (maintenant - t0) / 1000;
      if (!S.fin) jeu.maj(S, dt);
      zones = [];
      jeu.dessin(g, S, zones);
      if (S.fin) {
        S.fin.t += dt;
        resultat(g, S.fin.texte, S.fin.coul, S.fin.t);
        if (S.fin.t > 1.8) { fini = true; clearInterval(iv); window.removeEventListener('keydown', clavier, true); window.removeEventListener('keyup', clavier, true); e.remove(); resolve(S.gain); return; }
      }
    };
    const iv = setInterval(boucle, 16);
  });
}
const terminer = (S, texte, coul) => { S.fin = { texte, coul, t: 0 }; son(S.gain > 0 ? 'coGain' : S.gain < 0 ? 'bjPerte' : 'bjDingNeutre'); };

// ==========================================================================================
// BLACKJACK : 3 mains
// ==========================================================================================
const RANGS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'V', 'D', 'R'], SIGNES = ['♠', '♥', '♦', '♣'];
const tirerCarte = () => ({ r: RANGS[Math.floor(Math.random() * 13)], s: SIGNES[Math.floor(Math.random() * 4)], rot: (Math.random() - .5) * .14 });
function total(main) {
  let t = 0, as = 0;
  for (const c of main) { if (c.r === 'A') { as++; t += 11; } else t += 'VDR'.includes(c.r) ? 10 : +c.r; }
  while (t > 21 && as--) t -= 10;
  return t;
}
const BLACKJACK = {
  aide: '1 = TIRER · 2 = RESTER · 3 MAINS',
  init(S) { S.main = 0; S.msg = ''; S.msgT = 0; this.donne(S); },
  donne(S) {
    S.j = [tirerCarte(), tirerCarte()]; S.c = [tirerCarte(), tirerCarte()]; S.etat = 'joueur'; S.tc = 0; son('bjCarte');
    if (total(S.j) === 21) this.regler(S);
  },
  touche(S, k) {
    if (S.etat !== 'joueur') return;
    if (k === '1') { S.j.push(tirerCarte()); son('bjCarte'); if (total(S.j) > 21) this.regler(S); }
    else if (k === '2' || k === 'espace') { S.etat = 'croupier'; S.tc = 0; son('bjClic'); }
  },
  maj(S, dt) {
    S.msgT -= dt;
    if (S.etat === 'croupier') {
      S.tc += dt;
      if (S.tc > .55) { S.tc = 0; if (total(S.c) < 17) { S.c.push(tirerCarte()); son('bjCarte'); } else this.regler(S); }
    } else if (S.etat === 'pause') {
      S.tc += dt;
      if (S.tc > 1.3) { S.main++; if (S.main >= 3) terminer(S, S.gain > 0 ? 'LA BANQUE PAIE !' : S.gain < 0 ? 'LA BANQUE GAGNE' : 'ÉGALITÉ', S.gain > 0 ? JAUNE : S.gain < 0 ? ROUGE : BLANC); else this.donne(S); }
    }
  },
  regler(S) {
    const j = total(S.j), c = total(S.c), bj = j === 21 && S.j.length === 2;
    let g, m;
    if (j > 21) { g = -10; m = 'SAUTÉ !'; }
    else if (bj) { g = 60; m = 'BLACKJACK !'; }
    else if (c > 21 || j > c) { g = 40; m = 'GAGNÉ !'; }
    else if (j === c) { g = 0; m = 'ÉGALITÉ'; }
    else { g = -10; m = 'PERDU'; }
    S.gain += g; S.msg = m + (g ? ' ' + (g > 0 ? '+' : '') + g : ''); S.msgT = 1.3; S.etat = 'pause'; S.tc = 0;
    son(g > 0 ? 'bjGain' : g < 0 ? 'bjBuzzer' : 'bjDingNeutre');
  },
  dessin(g, S, z) {
    fondTable(g);
    bandeauHaut(g, 'BLACKJACK', 'MAIN ' + Math.min(3, S.main + 1) + '/3 · LE CROUPIER TIRE JUSQU\'À 17', S.gain);
    // l'arc doré du tapis
    g.strokeStyle = 'rgba(255,216,98,.5)'; g.lineWidth = 3; g.beginPath(); g.arc(LW / 2, -120, 380, .35 * Math.PI, .65 * Math.PI); g.stroke();
    texte(g, 'LA BANQUE', LW / 2, 84, 14, OR);
    const cache = S.etat === 'joueur';
    S.c.forEach((c, i) => carteJeu(g, LW / 2 - (S.c.length - 1) * 30 + i * 60, 150, c, cache && i === 1));
    if (!cache) etiquette(g, String(total(S.c)), LW / 2 + S.c.length * 30 + 40, 150, BLANC, 18);
    texte(g, 'TOI', LW / 2, 236, 14, OR);
    S.j.forEach((c, i) => carteJeu(g, LW / 2 - (S.j.length - 1) * 30 + i * 60, 300, c));
    etiquette(g, String(total(S.j)), LW / 2 + S.j.length * 30 + 40, 300, total(S.j) > 21 ? ROUGE : JAUNE, 18);
    const a = S.etat === 'joueur';
    bouton(g, z, '1', '1 · TIRER', 200, 370, 150, 50, a);
    bouton(g, z, '2', '2 · RESTER', 370, 370, 150, 50, a, BLANC);
    if (S.msgT > 0) { g.save(); g.globalAlpha = Math.min(1, S.msgT * 3); texte(g, S.msg, LW / 2, 226, 30, S.msg.startsWith('GAGN') || S.msg.startsWith('BLACK') ? JAUNE : BLANC, 'center', 8); g.restore(); }
  },
};

// ==========================================================================================
// COURSE DE CANARDS
// ==========================================================================================
const COUL_CANARDS = ['#ffd83a', '#ff7fbf', '#5ab8ff', '#7aff8a'];
const CANARDS = {
  aide: '1-4 = TON CANARD · PUIS MARTÈLE ESPACE !',
  init(S) { S.etat = 'choix'; S.x = [0, 0, 0, 0]; S.v = [0, 0, 0, 0]; S.choix = -1; S.tapes = 0; S.boost = 0; S.compte = 0; S.arrivee = []; },
  touche(S, k) {
    if (S.etat === 'choix' && '1234'.includes(k)) { S.choix = +k - 1; S.etat = 'compte'; S.compte = 2.2; son('rlJeton'); }
    else if (S.etat === 'course' && k === 'espace') { S.boost = Math.min(1, S.boost + .14); S.tapes++; if (S.tapes % 4 === 0) son('rlTic'); }
  },
  maj(S, dt) {
    if (S.etat === 'compte') { const a = Math.ceil(S.compte); S.compte -= dt; if (Math.ceil(S.compte) !== a) son(S.compte > 0 ? 'bjDing' : 'rlLancer'); if (S.compte <= 0) S.etat = 'course'; return; }
    if (S.etat !== 'course') return;
    S.boost = Math.max(0, S.boost - dt * .9);
    for (let i = 0; i < 4; i++) {
      if (S.arrivee.includes(i)) continue;
      // les adversaires : une vitesse qui varie (des à-coups de canard)
      const base = .085 + .03 * Math.sin(S.t * (1.3 + i * .4) + i * 2) + (Math.random() - .5) * .02;
      const v = i === S.choix ? .05 + S.boost * .14 : base;
      S.x[i] = Math.min(1, S.x[i] + v * dt);
      if (S.x[i] >= 1) { S.arrivee.push(i); son(i === S.choix ? 'bjDing' : 'rlTic'); }
    }
    if (S.arrivee.includes(S.choix) || S.arrivee.length >= 3) {
      const place = S.arrivee.indexOf(S.choix);
      S.gain = place === 0 ? 60 : place === 1 ? 20 : -10;
      terminer(S, place === 0 ? 'COIN COIN ! 1er' : place === 1 ? '2e PLACE' : 'COIN… PERDU', place === 0 ? JAUNE : place === 1 ? BLANC : ROUGE);
    }
  },
  dessin(g, S, z) {
    g.fillStyle = '#0a2a4a'; g.fillRect(0, 0, LW, LH);
    bandeauHaut(g, 'COURSE DE CANARDS', S.etat === 'choix' ? 'CHOISIS TON CANARD' : 'ENCOURAGE-LE !', S.gain);
    for (let i = 0; i < 4; i++) {
      const y = 104 + i * 74;
      g.fillStyle = i % 2 ? '#1a5a8a' : '#164e7a'; g.fillRect(40, y - 30, LW - 80, 60);
      for (let x = 40; x < LW - 40; x += 18) { g.fillStyle = 'rgba(200,240,255,.25)'; g.fillRect(x + ((S.t * 60 + i * 9) % 18), y + 14, 8, 2); }
      g.fillStyle = ENCRE; g.fillRect(40, y - 31, LW - 80, 3);
      const x = 70 + S.x[i] * (LW - 170), saut = S.etat === 'course' ? Math.abs(Math.sin(S.t * 9 + i)) * 4 : 0;
      // le canard
      g.save(); g.translate(x, y - saut);
      g.fillStyle = ENCRE; g.beginPath(); g.ellipse(2, 6, 24, 15, 0, 0, Math.PI * 2); g.fill(); g.beginPath(); g.arc(16, -10, 12, 0, Math.PI * 2); g.fill();
      g.fillStyle = COUL_CANARDS[i]; g.beginPath(); g.ellipse(0, 4, 22, 13, 0, 0, Math.PI * 2); g.fill(); g.beginPath(); g.arc(14, -12, 10, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#ff9a1a'; g.fillRect(22, -12, 12, 6); g.fillStyle = ENCRE; g.fillRect(16, -16, 3, 3);
      texte(g, String(i + 1), -2, 6, 14, ENCRE);
      g.restore();
      if (i === S.choix) etiquette(g, 'TOI', x, y - 42, JAUNE, 11);
      if (S.etat === 'choix') bouton(g, z, String(i + 1), String(i + 1), 6, y - 18, 30, 36, true);
    }
    // l'arrivée en damier
    for (let y = 70; y < 400; y += 10) for (let k = 0; k < 2; k++) { g.fillStyle = ((y / 10 + k) & 1) ? BLANC : ENCRE; g.fillRect(LW - 100 + k * 8, y, 8, 10); }
    if (S.etat === 'compte') texte(g, String(Math.ceil(S.compte)), LW / 2, LH / 2, 90, JAUNE, 'center', 12);
    if (S.etat === 'course') {
      plaque(g, 220, 404, 280, 34, BLANC, -.01, 4);
      g.fillStyle = JAUNE; g.fillRect(226, 410, 268 * S.boost, 22);
      texte(g, 'ESPACE ! ESPACE !', LW / 2, 421, 14);
    }
  },
};

// ==========================================================================================
// ROULETTE : 3 lancers
// ==========================================================================================
// La roue : 37 cases (0 vert, puis rouge/noir alternés)
const caseCouleur = n => (n === 0 ? 'vert' : n % 2 ? 'rouge' : 'noir');
const ROULETTE = {
  aide: '1 ROUGE · 2 NOIR · 3 VERT (×5) · ESPACE = LÂCHER LA BILLE',
  init(S) { S.lancer = 0; S.mise = null; S.etat = 'mise'; S.a = 0; S.va = 0; S.b = 0; S.vb = 0; S.res = null; S.histo = []; },
  touche(S, k) {
    if (S.etat === 'mise' && '123'.includes(k)) { S.mise = ['rouge', 'noir', 'vert'][+k - 1]; S.etat = 'tourne'; S.va = 4.2; S.vb = -9; son('rlJeton'); }
    else if (S.etat === 'tourne' && k === 'espace') { S.etat = 'roule'; son('rlLancer'); }
  },
  maj(S, dt) {
    S.a += S.va * dt;
    if (S.etat === 'tourne') { S.b += S.vb * dt; }
    else if (S.etat === 'roule') {
      S.b += S.vb * dt; S.vb *= Math.pow(.42, dt); S.va *= Math.pow(.7, dt);
      if (Math.abs(S.vb) < .8 && Math.random() < dt * 12) son('rlTic');
      if (Math.abs(S.vb) < .25) {
        // la case sous la bille
        const rel = ((S.b - S.a) / (Math.PI * 2) % 1 + 1) % 1, n = Math.floor(rel * 37);
        S.res = n; S.histo.push(n);
        const c = caseCouleur(n), g = c === S.mise ? (c === 'vert' ? 100 : 30) : -10;
        S.gain += g; S.msg = n + ' ' + c.toUpperCase() + (g > 0 ? ' · +' + g : ' · ' + g); S.etat = 'pause'; S.tp = 0;
        son(g > 0 ? 'bjGain' : 'bjBuzzer');
      }
    } else if (S.etat === 'pause') {
      S.tp += dt; S.va *= Math.pow(.6, dt); S.b = S.b + S.va * dt;
      if (S.tp > 1.5) { S.lancer++; if (S.lancer >= 3) terminer(S, S.gain > 0 ? 'FAITES VOS JEUX… GAGNÉ !' : 'RIEN NE VA PLUS', S.gain > 0 ? JAUNE : ROUGE); else { S.etat = 'mise'; S.mise = null; S.res = null; } }
    } else S.va = Math.max(.6, S.va * Math.pow(.6, dt));
  },
  dessin(g, S, z) {
    fondTable(g);
    bandeauHaut(g, 'ROULETTE', 'LANCER ' + Math.min(3, S.lancer + 1) + '/3', S.gain);
    const cx = 230, cy = 255, R = 150;
    g.fillStyle = ENCRE; g.beginPath(); g.arc(cx + 8, cy + 8, R + 14, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#7a4420'; g.beginPath(); g.arc(cx, cy, R + 14, 0, Math.PI * 2); g.fill();
    for (let n = 0; n < 37; n++) {
      const a0 = S.a + n / 37 * Math.PI * 2, a1 = S.a + (n + 1) / 37 * Math.PI * 2, c = caseCouleur(n);
      g.fillStyle = c === 'vert' ? VERT : c === 'rouge' ? ROUGE : '#1a1a22';
      g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, R, a0, a1); g.closePath(); g.fill();
      g.strokeStyle = OR; g.lineWidth = 1; g.stroke();
      if (n === S.res) { g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, R, a0, a1); g.closePath(); g.fill(); }
    }
    g.fillStyle = '#a4622e'; g.beginPath(); g.arc(cx, cy, R * .55, 0, Math.PI * 2); g.fill();
    g.fillStyle = OR; g.beginPath(); g.arc(cx, cy, R * .18, 0, Math.PI * 2); g.fill();
    g.strokeStyle = OR; g.lineWidth = 6; for (let k = 0; k < 4; k++) { const a = S.a * 1 + k * Math.PI / 2; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * R * .5, cy + Math.sin(a) * R * .5); g.stroke(); }
    if (S.etat !== 'mise') { const rb = S.etat === 'tourne' ? R + 6 : R - 10 + Math.min(1, Math.abs(S.vb) / 6) * 16; g.fillStyle = '#fff'; g.beginPath(); g.arc(cx + Math.cos(S.b) * rb, cy + Math.sin(S.b) * rb, 7, 0, Math.PI * 2); g.fill(); g.strokeStyle = ENCRE; g.lineWidth = 2; g.stroke(); }
    // les mises
    const a = S.etat === 'mise';
    bouton(g, z, '1', '1 · ROUGE', 440, 110, 230, 56, a, ROUGE);
    bouton(g, z, '2', '2 · NOIR', 440, 180, 230, 56, a, '#c9ccd4');
    bouton(g, z, '3', '3 · VERT ×5', 440, 250, 230, 56, a, '#5df08a');
    if (S.mise) etiquette(g, 'MISE : ' + S.mise.toUpperCase(), 555, 336, JAUNE, 16);
    if (S.etat === 'tourne') texte(g, 'ESPACE : LÂCHE LA BILLE !', 555, 384, 16, JAUNE, 'center', 6);
    if (S.etat === 'pause') texte(g, S.msg, 555, 384, 20, S.msg.includes('+') ? JAUNE : BLANC, 'center', 6);
    S.histo.forEach((n, i) => { const c = caseCouleur(n); g.fillStyle = c === 'vert' ? VERT : c === 'rouge' ? ROUGE : '#1a1a22'; g.fillRect(452 + i * 40, 410, 34, 26); g.strokeStyle = ENCRE; g.lineWidth = 2; g.strokeRect(452 + i * 40, 410, 34, 26); texte(g, String(n), 469 + i * 40, 424, 13, BLANC); });
  },
};

// ==========================================================================================
// MACHINE 777 : 3 essais, ESPACE arrête les rouleaux un par un
// ==========================================================================================
const SYMBOLES = ['7', '🍒', '◆', 'BAR', '🔔', '7', '🍋', '★'];
const MACHINE = {
  aide: 'ESPACE = ARRÊTER UN ROULEAU · 3 ESSAIS',
  init(S) { S.essai = 0; this.relancer(S); },
  relancer(S) { S.p = [Math.random() * 8, Math.random() * 8, Math.random() * 8]; S.v = [11, 13, 15]; S.arret = 0; S.etat = 'roule'; S.tp = 0; son('rlLancer'); },
  touche(S, k) {
    if (S.etat !== 'roule' || k !== 'espace') return;
    // le rouleau se cale sur le symbole le plus proche (un petit coup de pouce)
    const i = S.arret; S.p[i] = Math.round(S.p[i]); S.v[i] = 0; S.arret++; son('coCran');
    if (S.arret >= 3) this.regler(S);
  },
  maj(S, dt) {
    for (let i = 0; i < 3; i++) S.p[i] = (S.p[i] + S.v[i] * dt) % 8;
    if (S.etat === 'pause') { S.tp += dt; if (S.tp > 1.4) { S.essai++; if (S.essai >= 3) terminer(S, S.gain >= 100 ? 'JACKPOT !!!' : S.gain > 0 ? 'ÇA PAIE !' : 'LA MACHINE GAGNE', S.gain > 0 ? JAUNE : ROUGE); else this.relancer(S); } }
  },
  regler(S) {
    const s = S.p.map(p => SYMBOLES[Math.round(p) % 8]);
    const sept = s.filter(x => x === '7').length, pareil = s[0] === s[1] && s[1] === s[2];
    const g = sept === 3 ? 120 : pareil ? 50 : sept === 2 ? 30 : -10;
    S.gain += g; S.msg = g >= 120 ? '7 7 7 · +120' : pareil ? 'BRELAN · +50' : sept === 2 ? 'DEUX 7 · +30' : 'RIEN · -10';
    S.etat = 'pause'; S.tp = 0;
    son(g >= 120 ? 'bjExplosion' : g > 0 ? 'bjGain' : 'bjBuzzer');
  },
  dessin(g, S, z) {
    g.fillStyle = '#1c0408'; g.fillRect(0, 0, LW, LH);
    bandeauHaut(g, 'MEGA 777', 'ESSAI ' + Math.min(3, S.essai + 1) + '/3 · 777 = +120', S.gain);
    // le meuble : chromé, rouge, ampoules
    plaque(g, 150, 84, 420, 300, '#901a2c', -.01, 8);
    for (let i = 0; i < 26; i++) { const on = (i + Math.floor(S.t * 10)) % 3 === 0; g.fillStyle = on ? '#fff4c0' : '#6e4a0a'; const x = 166 + i * 15.4; g.fillRect(x, 96, 6, 6); g.fillRect(x, 364, 6, 6); }
    for (let i = 0; i < 3; i++) {
      const x = 186 + i * 120, y = 128;
      g.fillStyle = ENCRE; g.fillRect(x - 4, y - 4, 108, 208);
      g.fillStyle = BLANC; g.fillRect(x, y, 100, 200);
      g.save(); g.beginPath(); g.rect(x, y, 100, 200); g.clip();
      for (let k = -2; k <= 2; k++) {
        const p = S.p[i], n = ((Math.floor(p) + k) % 8 + 8) % 8, dy = (k - (p - Math.floor(p))) * 70;
        const s = SYMBOLES[n];
        texte(g, s, x + 50, y + 100 + dy, s === 'BAR' ? 30 : 48, s === '7' ? ROUGE : s === 'BAR' ? ENCRE : '#c42a40');
      }
      g.fillStyle = 'rgba(17,19,24,.35)'; g.fillRect(x, y, 100, 40); g.fillRect(x, y + 160, 100, 40);
      g.restore();
      if (S.v[i] === 0) etiquette(g, 'STOP', x + 50, y + 214, JAUNE, 11);
    }
    g.fillStyle = JAUNE; g.fillRect(176, 226, 368, 3);
    if (S.etat === 'roule') bouton(g, z, 'espace', 'ESPACE · STOP', 260, 396, 200, 44, true);
    else texte(g, S.msg, LW / 2, 412, 22, S.msg.includes('+') ? JAUNE : BLANC, 'center', 7);
  },
};

export const JEUX = { blackjack: BLACKJACK, canards: CANARDS, roulette: ROULETTE, machine: MACHINE };
export const NOMS_JEUX = { blackjack: 'BLACKJACK', canards: 'COURSE DE CANARDS', roulette: 'ROULETTE', machine: 'MEGA 777' };
export function jouerTable(id) { return fenetre(JEUX[id]); }
// Pour un coéquipier distant (la table se joue chez lui, l'hôte n'a que le résultat) :
// un tirage au sort de la même espérance
export function tableAuHasard() { const r = Math.random(); return r < .3 ? -10 : r < .65 ? 30 : r < .92 ? 50 : 100; }
