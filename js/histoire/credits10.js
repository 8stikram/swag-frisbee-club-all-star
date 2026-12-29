// ---------------------------------------------------------------------------
// LES CRÉDITS (fin du ch. 10) : une photo souvenir par chapitre, et tous les
// persos et les boss du mode histoire qui défilent devant, avec leur nom.
// ---------------------------------------------------------------------------
import { ecran, racineHistoire } from './ui.js';
import { dessinerCorpsHD } from './moteur.js';
import { hdDe, APPARENCES } from './personnages.js';
import { prechargerPerso } from '../render/hd/persos-hd.js';
import { dessinerDecorHD, prechargerHD } from './decors-hd/index.js';
import { C } from './contexte.js';
import { persoHeros } from './heros-hd.js';
import { apparenceComplete } from './machines.js';
import { chargerGeants, GEANTS } from './geants10.js';
import { dessinerGeant } from '../render/hd/geants/geant.js';

// [chapitre, décor, début du cadre, sur la photo, ceux qui défilent]
const CH = [
  ['AEROPOLIS', 'toit', 0, ['heros', 'leon', '@neegy'], [['leon', 'LÉON'], ['@neegy', 'NEEGY'], ['@kirkito', 'DON KIRKITO']]],
  ['LE CH\'NORD', 'beffroi', 0, ['heros', 'fricadelle', '@neegy'], [['biere', 'GARDIEN DE LA BIÈRE'], ['vafc', 'GARDIEN DU VAFC'], ['maroilles', 'GARDIEN DU MAROILLES'], ['fricadelle', 'LE GARDIEN ÉTERNEL']]],
  ['L\'ÎLE DES LAPINS', 'trone', 0, ['heros', 'luminae', 'sora', 'lapin'], [['sora', 'SORA'], ['lapin', 'LAPIN CRÉTIN'], ['lapinroi', 'LE LAPIN-ROI'], ['luminae', 'LUMINAE']]],
  ['LE PROJET ALPHONSE', 'sommet', 0, ['marco', 'alberto', 'edouard', 'heros'], [['marco', 'MARCO'], ['alberto', 'ALBERTO'], ['edouard', 'EDOUARD'], ['jinx', 'JINX'], ['winston', 'WINSTON'], ['mordicus', 'MORDICUS'], ['cheffe_rakkor', 'LA CHEFFE RAKKOR'], ['ducoebue', 'DUCOE BUE']]],
  ['JINGLE BELLS', 'cloches', 0, ['heros', 'jingle', 'yuki'], [['lutin', 'LES LUTINS'], ['pere_noel', 'LE PÈRE NOËL'], ['yuki', 'YUKI'], ['jingle', 'JINGLE BELLS']]],
  ['LASER GAME', 'slalom', 0, ['flo', 'noe', 'mata', 'massine', 'heros'], [['flo', 'FLO'], ['noe', 'NOÉ'], ['mata', 'MATA'], ['massine', 'MASSINE'], ['lion_meca', 'LE LION MÉCANIQUE'], ['kyubi_smasher', 'KYUBI-SMASHER'], ['duolinguo', 'DUOLINGUO']]],
  ['LA TOUR JACKPOT', 'penthouse', 0, ['heros', 'mrfeast', 'jingle'], [['pikuriffleur', 'PIKURIFFLEUR'], ['mrfeast', 'MR FEAST'], ['vigile_casino', 'LE PHYSIONOMISTE'], ['mikratos', 'MIKRATOS']]],
  ['FORGOTTEN WORLD', 'ville_toon', 0, ['heros', 'luminae', '@neegy'], [['herisson_virus', 'LE HÉRISSON-VIRUS'], ['batisseur', 'LE BÂTISSEUR'], ['pac_mickelix', 'PAC-MICKELIX']]],
  ['L\'HYDRE D\'UMBRA', 'pont_capitaine', 0, ['heros', 'luminae', '@neegy'], [['majin_remingo', 'MAJIN REMINGO'], ['dr_marieggbouler', 'DR MARIEGGBOULER'], ['torbjario_felisteve', 'TORBJARIO FÉLISTEVE'], ['naviraze', 'NAVIRAZE'], ['bomb_usoprat', 'BOMB-USOPRAT'], ['kaibagrid_rocketmonster', 'KAIBAGRID ROCKETMONSTER'], ['rylo_zorgeta', 'RYLO ZORGETA'], ['dark_ganondara', 'DARK GANONDARA NOIRE']]],
  ['UN SEUL MONDE', 'umbra_etoiles', 0, ['zord'], [['flowser_boss', 'FLOWSER'], ['kael', 'KAEL UMBRA'], ['@neegy', 'NEEGY'], ['luminae', 'LUMINAE'], ['heros', '']]],
];
const V = 118, PAS = 330;       // la vitesse du défilé, l'écart entre deux
export async function credits() {
  prechargerHD(CH.map(c => c[1])); for (const c of CH) for (const [k] of c[4]) if (/^[a-z]/.test(k) && k !== 'heros') prechargerPerso(k);
  chargerGeants();
  const nomH = (C.partie && C.partie.heros.nom) || 'LE HÉROS', hero = persoHeros(apparenceComplete(C.partie));
  const corps = k => (k === 'heros' ? { ck: null, hd: hero } : k[0] === '@' ? { ck: null, hd: hdDe(APPARENCES[k.slice(1)]) } : { ck: k, hd: null });
  const perso = (k, x, y, face, marche, t) => ({ ...corps(k), x, y, face, side: 1, ghosts: [], walk: marche ? t * 9 : 0, moving: marche, mvx: marche ? face * V : 0, mvy: 0, vx: marche ? face * V : 0, vy: 0 });
  const durees = CH.map(c => Math.max(8, (c[4].length * PAS + 1100) / V)), debut = durees.map((_, i) => durees.slice(0, i).reduce((a, b) => a + b, 0)), total = debut.at(-1) + durees.at(-1);
  const e = ecran('<canvas width="1920" height="1200" style="position:absolute;inset:0;width:100%;height:100%"></canvas><button class="hBtn petit passer" style="position:absolute;right:2cqw;bottom:2cqh">PASSER LES CRÉDITS</button>', '#08060f');
  const cv = e.querySelector('canvas'), g = cv.getContext('2d'); void racineHistoire;
  const photo = Object.assign(document.createElement('canvas'), { width: 960, height: 600 }), q = photo.getContext('2d');
  return new Promise(fini => {
    let vivant = true; const t0 = performance.now(), stop = () => { if (!vivant) return; vivant = false; e.remove(); fini(); };
    e.querySelector('.passer').onclick = stop;
    const etoiles = [...Array(150)].map((_, i) => [(i * 733) % 960, (i * 389) % 600, 1 + i % 3]);
    const image = () => {
      if (!vivant) return; const t = (performance.now() - t0) / 1000; if (t > total + 7) return stop();
      g.setTransform(2, 0, 0, 2, 0, 0); g.imageSmoothingEnabled = false; g.fillStyle = '#08060f'; g.fillRect(0, 0, 960, 600);
      for (const [x, y, v] of etoiles) { g.globalAlpha = .4 + .5 * Math.abs(Math.sin(t + x)); g.fillStyle = v > 2 ? '#c8a0ff' : '#ffffff'; g.fillRect(((x - t * v * 6) % 960 + 960) % 960, y, v > 2 ? 2 : 1, v > 2 ? 2 : 1); } g.globalAlpha = 1;
      const ecrire = (s, x, y, tl, c, al = 'center') => { g.font = tl + 'px "Archivo Black", sans-serif'; g.textAlign = al; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = tl * .26; g.strokeStyle = '#111318'; g.strokeText(s, x + 2, y + 2); g.strokeText(s, x, y); g.fillStyle = c; g.fillText(s, x, y); };
      if (t >= total) { const k = Math.min(1, (t - total) / 1.2); g.globalAlpha = k; ecrire('SWAG FRISBEE CLUB ALL STAR', 480, 240, 38, '#f5e63d'); ecrire('Fin de l\'arc un.', 480, 300, 20, '#ffffff'); ecrire('Merci d\'avoir lancé.', 480, 336, 20, '#f2d46a'); g.globalAlpha = 1; requestAnimationFrame(image); return; }
      let n = debut.length - 1; while (debut[n] > t) n--; const c = CH[n], u = t - debut[n], D = durees[n];
      // la photo du chapitre : son décor, ceux qui y étaient
      q.setTransform(1, 0, 0, 1, 0, 0); q.imageSmoothingEnabled = false; q.fillStyle = '#1a1426'; q.fillRect(0, 0, 960, 600); q.save(); q.translate(-c[2], 0); dessinerDecorHD(q, c[1], t); q.restore();
      if (c[3][0] === 'zord') { if (GEANTS.zord) dessinerGeant(q, GEANTS.zord, 'attente', t, 480, 550, { echelle: .72 }); }
      else { q.save(); q.translate(480, 500); q.scale(2, 2); c[3].forEach((k, i) => { try { dessinerCorpsHD(q, perso(k, (i - (c[3].length - 1) / 2) * 74, i % 2 ? -52 : -40, i < c[3].length / 2 ? 1 : -1, false, t)); } catch (x) { } }); q.restore(); }
      const a = Math.min(1, u * 1.6, (D - u) * 1.6), pose = Math.max(0, 1 - u * 2.4);
      g.save(); g.globalAlpha = Math.max(0, a); g.translate(480, 212 - pose * 60); g.rotate((n % 2 ? 1 : -1) * (.028 + pose * .1)); g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(-268, -168, 548, 372); g.fillStyle = '#f7f3e8'; g.fillRect(-276, -176, 552, 376); g.fillStyle = '#d8d0bc'; g.fillRect(-276, 196, 552, 4); g.drawImage(photo, 0, 0, 960, 600, -260, -160, 520, 325);
      g.font = '20px "Archivo Black", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#2a2430'; g.fillText('CH. ' + (n + 1) + ' · ' + c[0], 0, 182); g.restore();
      // le défilé
      g.fillStyle = '#1c1430'; g.fillRect(0, 548, 960, 52); g.fillStyle = '#4a2f7a'; g.fillRect(0, 548, 960, 3); for (let x = 0; x < 1020; x += 60) { g.fillStyle = '#2c2048'; g.fillRect(((x - t * 40) % 1020 + 1020) % 1020 - 40, 566, 30, 4); }
      c[4].forEach(([k, nom], i) => { const x = -120 + u * V - i * PAS + 0; if (x < -140 || x > 1100) return; try { dessinerCorpsHD(g, perso(k, x, 508, 1, true, t)); } catch (y) { } ecrire(nom || nomH.toUpperCase(), x, 582, 14, i % 2 ? '#f5e63d' : '#ffffff'); });
      requestAnimationFrame(image);
    };
    image();
  });
}
