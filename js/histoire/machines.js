// ---------------------------------------------------------------------------
// LES MACHINES DU VAISSEAU : la machine à caisses (ouverture façon CSGO : le
// ruban défile, ralentit, s'arrête sur l'objet, éclat de lumière), la machine
// à sous (trois rouleaux, on mise des crédits), la garde-robe (équiper et
// déséquiper les armures, sur le héros en direct) et l'inventaire.
// ---------------------------------------------------------------------------
import { OBJETS, RARETES, CAISSES, EMPLACEMENTS, tirer } from './donnees/objets.js';
import { STATS, STATS_OBJETS, sauver, nouvelUid, statsEffectives } from './sauvegarde.js';
import { ecran, el, echapper, fermerEcrans, toast } from './ui.js';
import { sfx } from '../audio/audio.js';
import { apercu } from './creation.js';
import { iconeObjet } from './meubles.js';

// L'apparence du héros, armures équipées comprises
export function apparenceComplete(partie) {
  const a = structuredClone(partie.heros.apparence);
  a.armure = [];
  for (const uid of Object.values(partie.equipe || {})) {
    const o = partie.inventaire.find(i => i.uid === uid), d = o && OBJETS[o.id];
    if (d && d.piece) a.armure.push([d.piece[1], d.piece[2], d.piece[3]]);
  }
  return a;
}

// Donner un objet à la partie (les bonus s'appliquent tout de suite)
export function recevoir(partie, id) {
  const d = OBJETS[id];
  if (!d) return;
  if (d.type === 'bonus') {
    if (d.reinit) { partie.inventaire.push({ uid: nouvelUid(), id }); return; }
    for (const [k, v] of Object.entries(d.stats)) partie.bonus[k] = (partie.bonus[k] || 0) + v;
    return;
  }
  const o = { uid: nouvelUid(), id };
  partie.inventaire.push(o);
  if (d.type === 'meuble') {
    // posé tout seul dans le salon ; on le déplace ensuite à la main
    const n = partie.meubles.length;
    partie.meubles.push({ uid: o.uid, id, x: 300 + (n % 5) * 90, y: d.mural ? 200 : 330 + Math.floor(n / 5) * 60, rot: 1 });
  }
}

function carteObjet(id, extra = '') {
  const d = OBJETS[id], r = RARETES[d.rarete];
  const c = el('div', 'hObjet ' + extra);
  c.style.borderBottomColor = r.couleur; c.style.borderBottomWidth = '1cqh';
  const ic = el('div', 'ic'); ic.appendChild(iconeObjet(id)); c.appendChild(ic);
  c.appendChild(el('div', 'n', echapper(d.nom)));
  const r2 = el('div', 'r', r.nom); r2.style.color = r.couleur; c.appendChild(r2);
  return c;
}
const texteStats = s => Object.entries(s || {}).map(([k, v]) => `${v > 0 ? '+' : ''}${v} ${(STATS[k] || STATS_OBJETS[k]).nom}`).join(' · ') || 'Cosmétique';

// ---- LA MACHINE À CAISSES ----------------------------------------------------------
export function machineCaisses(partie, fermer) {
  const e = ecran(`<div class="hTitre">MACHINE À CAISSES<small>OUVRE CE QUE TU AS TROUVÉ</small></div>
    <div class="hRangee caisses" style="gap:2cqw;justify-content:center"></div>
    <div class="hRuban cache"><div class="repere"></div><div class="piste"></div></div>
    <div class="hGain"></div>
    <div class="hPied"><button class="hBtn retour">RETOUR</button></div>`);
  const rang = e.querySelector('.caisses'), ruban = e.querySelector('.hRuban'), piste = e.querySelector('.piste'), gain = e.querySelector('.hGain');
  let tourne = false;
  e.querySelector('.retour').onclick = () => { if (tourne) return; sfx('select'); fermerEcrans(); fermer(); };
  function rendre() {
    rang.innerHTML = '';
    for (const [t, c] of Object.entries(CAISSES)) {
      const n = partie.caisses.filter(x => x === t).length;
      const b = el('div', 'hCarte', `<div style="font-size:7cqh;text-align:center">📦</div><b style="font:900 2.2cqh 'Archivo Black'">${c.nom}</b><div class="hAide" style="color:#3a4256">${c.desc}</div>
        <div style="font:700 2.4cqh 'Chakra Petch';margin-top:.6cqh">× ${n}</div>`);
      b.style.cssText = `width:24cqw;text-align:center;border-color:#111318;background:${n ? '#fff' : '#c9ccd4'};cursor:${n ? 'pointer' : 'default'};box-shadow:.7cqh .7cqh 0 ${c.couleur}`;
      b.onclick = () => { if (n && !tourne) ouvrir(t); else if (!n) sfx('deny'); };
      rang.appendChild(b);
    }
  }
  function ouvrir(type) {
    tourne = true; gain.innerHTML = '';
    partie.caisses.splice(partie.caisses.indexOf(type), 1);
    const gagne = tirer(type);
    const N = 46, CIBLE = 38;
    piste.innerHTML = '';
    for (let i = 0; i < N; i++) {
      const id = i === CIBLE ? gagne : tirer(type);
      const d = OBJETS[id], c = el('div', 'case');
      c.style.borderBottomColor = RARETES[d.rarete].couleur;
      c.style.background = `linear-gradient(180deg,#1e2a48,${RARETES[d.rarete].couleur}55)`;
      const ic = el('div', 'ic'); ic.appendChild(iconeObjet(id)); ic.firstChild.style.cssText = 'width:9cqh;height:9cqh'; c.appendChild(ic);
      c.appendChild(el('div', 'n', echapper(d.nom)));
      piste.appendChild(c);
    }
    ruban.classList.remove('cache');
    const pasCase = piste.children[1].offsetLeft - piste.children[0].offsetLeft;
    const largeur = piste.children[0].offsetWidth;
    const fin = CIBLE * pasCase + largeur / 2 - ruban.clientWidth / 2 + (Math.random() - .5) * largeur * .7;
    const t0 = performance.now(), D = 5200;
    let derniere = -1;
    sfx('rlJeton');
    (function pas(t) {
      const k = Math.min(1, (t - t0) / D), ease = 1 - Math.pow(1 - k, 4);
      const x = fin * ease;
      piste.style.transform = `translateX(${-x}px)`;
      const i = Math.floor((x + ruban.clientWidth / 2) / pasCase);
      if (i !== derniere) { derniere = i; sfx('coCran'); }
      if (k < 1) requestAnimationFrame(pas);
      else {
        const d = OBJETS[gagne], r = RARETES[d.rarete];
        piste.children[CIBLE].style.boxShadow = `0 0 4cqh ${r.couleur}, 0 0 1cqh #fff inset`;
        piste.children[CIBLE].style.transform = 'scale(1.08)';
        sfx(d.rarete === 'legendaire' || d.rarete === 'epique' ? 'coGain' : 'catch');
        gain.innerHTML = `<span style="color:${r.couleur}">${r.nom}</span> · ${echapper(d.nom)}<div class="hAide" style="font-size:2cqh;text-shadow:none;margin-top:.6cqh">${echapper(d.desc)} ${d.stats ? '— ' + texteStats(d.stats) : ''}</div>`;
        recevoir(partie, gagne);
        sauver(partie);
        tourne = false;
        rendre();
      }
    })(t0);
  }
  rendre();
}

// ---- LA MACHINE À SOUS -------------------------------------------------------------
const SYMBOLES = [
  { s: '❤️', stat: 'sante' }, { s: '💨', stat: 'vitesse' }, { s: '💥', stat: 'attaque' }, { s: '⚡', stat: 'cadence' },
  { s: '🎯', stat: 'portee' }, { s: '🛡', stat: 'defense' }, { s: '◆', stat: null },
];
const MISE = 40;
export function machineASous(partie, fermer) {
  const e = ecran(`<div class="hTitre">MACHINE À SOUS<small>MISE ${MISE} ◈ · TENTE UN BONUS DE STATS</small></div>
    <div class="hCarte" style="align-self:center;display:flex;flex-direction:column;gap:2cqh;align-items:center;background:linear-gradient(180deg,#f2698c,#b45cff);padding:3cqh 3cqw">
      <div class="hRouleaux"></div>
      <div class="hGain" style="min-height:5cqh;color:#fff"></div>
      <button class="hBtn jaune lancer">LANCER · ${MISE} ◈</button>
    </div>
    <div class="hAide" style="text-align:center">Trois symboles pareils : +1 dans la stat. Deux : +0,2. Trois ◆ : une caisse bonus.</div>
    <div class="hPied"><span class="credits" style="font:700 2.4cqh 'Chakra Petch';color:#ffd83a"></span><span style="flex:1"></span><button class="hBtn retour">RETOUR</button></div>`);
  const zone = e.querySelector('.hRouleaux'), gain = e.querySelector('.hGain'), btn = e.querySelector('.lancer'), cr = e.querySelector('.credits');
  let tourne = false;
  const rouleaux = [0, 1, 2].map(() => {
    const r = el('div', 'hRouleau'), b = el('div', 'bande');
    for (let i = 0; i < 30; i++) b.appendChild(el('div', '', SYMBOLES[i % SYMBOLES.length].s));
    r.appendChild(b); zone.appendChild(r);
    return b;
  });
  const maj = () => { cr.textContent = '◈ ' + partie.monnaie; btn.disabled = partie.monnaie < MISE; };
  e.querySelector('.retour').onclick = () => { if (tourne) return; sfx('select'); fermerEcrans(); fermer(); };
  btn.onclick = () => {
    if (tourne || partie.monnaie < MISE) return;
    tourne = true; partie.monnaie -= MISE; maj(); gain.textContent = ''; sfx('rlJeton');
    // le tirage : un peu de chance d'aligner, sinon trois au hasard
    const r = Math.random();
    let res;
    if (r < .09) { const k = Math.floor(Math.random() * 7); res = [k, k, k]; }
    else if (r < .45) { const k = Math.floor(Math.random() * 7); let o = (k + 1 + Math.floor(Math.random() * 6)) % 7; res = [k, k, o].sort(() => Math.random() - .5); }
    else res = [0, 1, 2].map(() => Math.floor(Math.random() * 7));
    const h = rouleaux[0].firstChild.offsetHeight;
    let finis = 0;
    rouleaux.forEach((b, i) => {
      const cible = 21 + res[i], t0 = performance.now(), D = 1400 + i * 550;
      b.style.transition = 'none'; b.style.transform = 'translateY(0)';
      (function pas(t) {
        const k = Math.min(1, (t - t0) / D), ease = 1 - Math.pow(1 - k, 3);
        b.style.transform = `translateY(${-ease * cible * h}px)`;
        if (Math.floor(ease * cible) !== b._d) { b._d = Math.floor(ease * cible); if (b._d % 2 === 0) sfx('rlTic'); }
        if (k < 1) requestAnimationFrame(pas);
        else { sfx('rlChute'); if (++finis === 3) resultat(res); }
      })(t0);
    });
  };
  function resultat(res) {
    tourne = false;
    const compte = {};
    for (const k of res) compte[k] = (compte[k] || 0) + 1;
    const [k, n] = Object.entries(compte).sort((a, b) => b[1] - a[1])[0];
    const sym = SYMBOLES[k];
    if (n === 3 && !sym.stat) { partie.caisses.push('bonus'); gain.textContent = 'JACKPOT ! UNE CAISSE BONUS'; sfx('coGain'); }
    else if (n >= 2 && sym.stat) {
      const v = n === 3 ? 1 : .2;
      partie.bonus[sym.stat] = Math.round(((partie.bonus[sym.stat] || 0) + v) * 10) / 10;
      const nom = (STATS[sym.stat] || STATS_OBJETS[sym.stat]).nom;
      gain.textContent = `+${String(v).replace('.', ',')} ${nom.toUpperCase()} !`; sfx(n === 3 ? 'coGain' : 'catch');
    } else { gain.textContent = 'PERDU…'; sfx('bjPerte'); }
    sauver(partie); maj();
  }
  maj();
}

// ---- LA GARDE-ROBE (équipement) ------------------------------------------------------
export function gardeRobe(partie, fermer, ouvrirCreation) {
  const e = ecran(`<div class="hTitre">GARDE-ROBE<small>ARMURES · ÉQUIPEMENT · STATISTIQUES</small></div>
    <div class="hCreation">
      <div class="hScene mannequin"></div>
      <div style="display:flex;flex-direction:column;gap:1.4cqh;min-height:0">
        <div class="hCarte sombre stats" style="display:grid;grid-template-columns:repeat(4,1fr);gap:.6cqh 1cqw;font:700 1.7cqh 'Chakra Petch'"></div>
        <div class="hCarte sombre" style="flex:1;min-height:0;display:flex;flex-direction:column;gap:1cqh">
          <b style="font:700 1.9cqh 'Chakra Petch';letter-spacing:.08em">TES ARMURES — clique pour équiper / déséquiper</b>
          <div class="hGrille liste" style="flex:1"></div>
          <div class="hAide detail">Survole un objet pour le détail.</div>
        </div>
      </div>
    </div>
    <div class="hPied"><button class="hBtn style">CHANGER DE STYLE</button><button class="hBtn reinit cache">UTILISER LE JETON DE REMISE À ZÉRO</button><span style="flex:1"></span><button class="hBtn retour">RETOUR</button></div>`);
  const man = e.querySelector('.mannequin'), liste = e.querySelector('.liste'), detail = e.querySelector('.detail'), st = e.querySelector('.stats');
  e.querySelector('.retour').onclick = () => { sfx('select'); fermerEcrans(); fermer(); };
  e.querySelector('.style').onclick = () => { sfx('select'); fermerEcrans(); ouvrirCreation(); };
  const jeton = () => partie.inventaire.find(o => OBJETS[o.id].reinit);
  const br = e.querySelector('.reinit');
  br.onclick = () => {
    const j = jeton(); if (!j) return;
    partie.inventaire.splice(partie.inventaire.indexOf(j), 1);
    for (const k of Object.keys(partie.heros.stats)) partie.heros.stats[k] = 0;
    sauver(partie); sfx('special'); fermerEcrans();
    // on repasse par l'écran des stats de la création
    ouvrirCreation(true);
  };
  function rendre() {
    br.classList.toggle('cache', !jeton());
    man.innerHTML = '';
    const c = apercu(apparenceComplete(partie)), big = document.createElement('canvas');
    big.width = 64; big.height = 80; big.getContext('2d').drawImage(c, 0, 0);
    big.style.cssText = 'position:absolute;inset:auto;left:50%;bottom:6%;height:80%;width:auto;aspect-ratio:64/80;transform:translateX(-50%);image-rendering:pixelated';
    man.appendChild(big);
    const s = statsEffectives(partie, OBJETS);
    st.innerHTML = Object.entries({ ...STATS, ...STATS_OBJETS }).map(([k, d]) => `<div>${d.icone} ${d.nom}<br><b style="color:#35e0ff;font-size:2.2cqh">${Math.round(s[k] * 10) / 10}</b></div>`).join('');
    liste.innerHTML = '';
    const armures = partie.inventaire.filter(o => OBJETS[o.id].type === 'armure');
    if (!armures.length) liste.appendChild(el('div', 'hAide', 'Aucune armure pour l\'instant : les ennemis en lâchent, les caisses armure aussi.'));
    for (const o of armures) {
      const d = OBJETS[o.id], equipe = partie.equipe[d.emplacement] === o.uid;
      const c2 = carteObjet(o.id, equipe ? 'equipe' : '');
      c2.onmouseenter = () => { detail.innerHTML = `<b style="color:${RARETES[d.rarete].couleur}">${echapper(d.nom)}</b> (${EMPLACEMENTS[d.emplacement]}) — ${texteStats(d.stats)}. ${echapper(d.desc)}`; };
      c2.onclick = () => {
        if (equipe) delete partie.equipe[d.emplacement]; else partie.equipe[d.emplacement] = o.uid;
        sfx(equipe ? 'move' : 'catch'); sauver(partie); rendre();
      };
      liste.appendChild(c2);
    }
  }
  rendre();
}

// ---- L'INVENTAIRE (tout ce qu'on possède) ------------------------------------------
export function inventaire(partie, fermer) {
  const e = ecran(`<div class="hTitre">INVENTAIRE<small>${partie.inventaire.length} OBJETS · ${partie.caisses.length} CAISSES À OUVRIR</small></div>
    <div class="hCarte sombre" style="flex:1;min-height:0;display:flex;flex-direction:column;gap:1cqh"><div class="hGrille liste" style="flex:1"></div><div class="hAide detail"></div></div>
    <div class="hPied"><span class="hAide">Bonus permanents : ${Object.entries(partie.bonus).map(([k, v]) => `+${String(v).replace('.', ',')} ${(STATS[k] || STATS_OBJETS[k]).nom}`).join(' · ') || 'aucun'}</span><span style="flex:1"></span><button class="hBtn retour">RETOUR</button></div>`);
  const liste = e.querySelector('.liste'), detail = e.querySelector('.detail');
  e.querySelector('.retour').onclick = () => { sfx('select'); fermerEcrans(); fermer(); };
  if (!partie.inventaire.length) liste.appendChild(el('div', 'hAide', 'Rien pour l\'instant.'));
  for (const o of partie.inventaire) {
    const d = OBJETS[o.id], c = carteObjet(o.id);
    c.onmouseenter = () => { detail.innerHTML = `<b style="color:${RARETES[d.rarete].couleur}">${echapper(d.nom)}</b> — ${d.type === 'meuble' ? 'Meuble' : texteStats(d.stats)}. ${echapper(d.desc)}`; };
    liste.appendChild(c);
  }
}
