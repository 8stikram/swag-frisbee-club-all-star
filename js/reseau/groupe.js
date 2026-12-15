// ---------------------------------------------------------------------------
// Liaisons directes à PLUSIEURS (la coop du mode histoire, jusqu'à 8 joueurs).
//
// Même mécanique que connexion.js, mais en étoile : l'hôte tient une liaison
// par coéquipier. Les présentations passent par la même table `arenes` :
//   - une ligne au code à 5 lettres que l'hôte donne à ses amis, qui ne porte
//     qu'une fiche (« COOP » + qui héberge + la liste des places) ;
//   - une ligne par PLACE (7 places), chacune avec sa propre invitation.
// Un coéquipier lit la fiche, prend la première place libre (une écriture
// conditionnelle : si deux arrivent en même temps, un seul l'obtient, l'autre
// passe à la suivante), et l'hôte accepte sa réponse en relisant les places.
// ---------------------------------------------------------------------------
import { codeAuHasard, codeValide } from './arene.js';

const BASE = 'https://uxyxwjhtddydbmnkdgsw.supabase.co';
const CLE = 'sb_publishable_5v1KZLiUboQHx5yytAOvCQ_rXBC0j9b';
const GLACE = [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun1.l.google.com:19302'] }];
export const PLACES = 7;                    // + l'hôte = 8 joueurs
const MARQUE = 'COOP:';

function entetes(plus = {}) { return { apikey: CLE, 'Content-Type': 'application/json', Authorization: 'Bearer ' + CLE, ...plus }; }
async function appel(chemin, options = {}, plus) {
  const r = await fetch(BASE + chemin, { headers: entetes(plus), ...options });
  const txt = await r.text();
  let corps = null;
  try { corps = txt ? JSON.parse(txt) : null; } catch (e) { corps = txt; }
  if (!r.ok) throw new Error((corps && (corps.message || corps.error)) || ('erreur ' + r.status));
  return corps;
}
const emballer = o => btoa(unescape(encodeURIComponent(JSON.stringify(o))));
const deballer = t => JSON.parse(decodeURIComponent(escape(atob(t.trim()))));
// les codes des places : minuscules, jamais confondus avec un code d'arène
const codePlace = () => codeAuHasard().toLowerCase();

function attendreAdresses(p) {
  return new Promise(resolve => {
    if (p.iceGatheringState === 'complete') return resolve();
    const verif = () => { if (p.iceGatheringState === 'complete') { p.removeEventListener('icegatheringstatechange', verif); resolve(); } };
    p.addEventListener('icegatheringstatechange', verif);
    setTimeout(resolve, 2500);
  });
}

// Une liaison : deux canaux, l'un rapide et sans retransmission (l'état du jeu),
// l'autre fiable et ordonné (arrivées, départs, récompenses).
function lier(pair, pc, quand) {
  const brancher = c => {
    if (c.label === 'ordres') pair.ordres = c; else pair.jeu = c;
    c.onmessage = e => { let m; try { m = JSON.parse(e.data); } catch (err) { return; } quand.message(pair, m); };
    c.onopen = () => { if (pair.jeu && pair.ordres && pair.jeu.readyState === 'open' && pair.ordres.readyState === 'open' && !pair.ouvert) { pair.ouvert = true; quand.ouvert(pair); } };
    c.onclose = () => quand.ferme(pair);
  };
  pair.brancher = brancher;
  pc.onconnectionstatechange = () => {
    if (['failed', 'closed'].includes(pc.connectionState)) quand.ferme(pair);
    // une liaison coupée (onglet fermé, wifi perdu) : on lui laisse 6 s pour revenir
    if (pc.connectionState === 'disconnected') setTimeout(() => { if (pc.connectionState === 'disconnected') quand.ferme(pair); }, 6000);
  };
  return brancher;
}
export function envoyerA(pair, obj, fiable) {
  const c = fiable ? pair.ordres : pair.jeu;
  if (!c || c.readyState !== 'open') return false;
  if (!fiable && c.bufferedAmount > 96 * 1024) return false;   // un état périmé ne vaut pas qu'on attende
  c.send(JSON.stringify(obj));
  return true;
}

// ---- L'HÔTE ---------------------------------------------------------------------
// quand : { arrivee(pair), message(pair, m), depart(pair) }
export async function heberger(fiche, quand) {
  const G = { code: null, places: [], ferme: false, quand };
  const surEtat = {
    message: (pair, m) => quand.message(pair, m),
    ouvert: pair => { pair.etat = 'connecte'; quand.arrivee(pair); },
    ferme: pair => {
      if (pair.etat === 'parti' || G.ferme) return;
      const avant = pair.etat; pair.etat = 'parti';
      if (avant === 'connecte') quand.depart(pair);
      recycler(pair.place);
    },
  };
  async function preparer(place) {
    const pc = new RTCPeerConnection({ iceServers: GLACE });
    const pair = { id: 'p' + Math.random().toString(36).slice(2, 8), place, pc, etat: 'libre', jeu: null, ordres: null };
    const b = lier(pair, pc, surEtat);
    b(pc.createDataChannel('jeu', { ordered: false, maxRetransmits: 0 }));
    b(pc.createDataChannel('ordres'));
    await pc.setLocalDescription(await pc.createOffer());
    await attendreAdresses(pc);
    place.pair = pair;
    return emballer(pc.localDescription);
  }
  // une place se libère (départ, ou réponse jamais aboutie) : nouvelle invitation
  async function recycler(place) {
    if (G.ferme || !place) return;
    try { if (place.pair) place.pair.pc.close(); } catch (e) { }
    place.pair = null; place.accepte = false; place.depuis = 0;
    const offre = await preparer(place);
    try { await appel('/rest/v1/arenes?code=eq.' + place.code, { method: 'PATCH', body: JSON.stringify({ offre, reponse: null }) }); } catch (e) { }
  }
  // les places, puis la fiche
  // les sept invitations se préparent en même temps (chacune attend ses adresses réseau)
  G.places = await Promise.all(Array.from({ length: PLACES }, async () => {
    const place = { code: codePlace(), pair: null, accepte: false };
    const offre = await preparer(place);
    await appel('/rest/v1/arenes', { method: 'POST', body: JSON.stringify({ code: place.code, offre, hote: null }) });
    return place;
  }));
  for (let essai = 0; essai < 5 && !G.code; essai++) {
    const code = codeAuHasard();
    try {
      await appel('/rest/v1/arenes', { method: 'POST', body: JSON.stringify({ code, offre: MARQUE + JSON.stringify({ ...fiche, places: G.places.map(p => p.code) }), hote: fiche.hote || null }) });
      G.code = code;
    } catch (e) { if (!/duplicate|unique|23505/i.test(e.message)) throw e; }
  }
  if (!G.code) throw new Error('impossible de trouver un code libre');
  // la relève des réponses
  const tour = async () => {
    if (G.ferme) return;
    try {
      const l = await appel('/rest/v1/arenes?select=code,reponse&code=in.(' + G.places.map(p => p.code).join(',') + ')');
      for (const r of l || []) {
        const place = G.places.find(p => p.code === r.code);
        if (!place || !r.reponse || place.accepte || !place.pair) continue;
        place.accepte = true; place.depuis = Date.now();
        place.pair.etat = 'attente';
        try { await place.pair.pc.setRemoteDescription(deballer(r.reponse)); } catch (e) { recycler(place); }
      }
      // une réponse acceptée qui n'aboutit pas en 25 s : la place est rouverte
      for (const place of G.places) if (place.accepte && place.pair && place.pair.etat === 'attente' && Date.now() - place.depuis > 25000) recycler(place);
    } catch (e) { /* on retentera */ }
    setTimeout(tour, 1500);
  };
  setTimeout(tour, 1200);
  G.diffuser = (obj, fiable) => { for (const p of G.places) if (p.pair && p.pair.etat === 'connecte') envoyerA(p.pair, obj, fiable); };
  G.connectes = () => G.places.filter(p => p.pair && p.pair.etat === 'connecte').map(p => p.pair);
  // fermer la porte (la partie commence) : la fiche disparaît, les places aussi
  G.verrouiller = async () => {
    try { await appel('/rest/v1/arenes?code=eq.' + G.code, { method: 'DELETE' }); } catch (e) { }
  };
  G.fermer = async () => {
    G.ferme = true;
    for (const p of G.places) { try { if (p.pair) p.pair.pc.close(); } catch (e) { } }
    const codes = [G.code, ...G.places.map(p => p.code)].filter(Boolean);
    try { await appel('/rest/v1/arenes?code=in.(' + codes.join(',') + ')', { method: 'DELETE' }); } catch (e) { }
  };
  return G;
}

// ---- UN COÉQUIPIER ----------------------------------------------------------------
export async function rejoindre(code, quand) {
  code = String(code || '').trim().toUpperCase();
  if (!codeValide(code)) throw new Error('code invalide');
  const l = await appel('/rest/v1/arenes?code=eq.' + code + '&select=*');
  const a = l && l[0];
  if (!a) throw new Error('aucune partie à ce code');
  if (!a.offre || !a.offre.startsWith(MARQUE)) throw new Error('ce code est celui d\'un match, pas d\'une partie en coop');
  const fiche = JSON.parse(a.offre.slice(MARQUE.length));
  for (const pc0 of fiche.places) {
    const r = await appel('/rest/v1/arenes?code=eq.' + pc0 + '&select=*');
    const place = r && r[0];
    if (!place || place.reponse) continue;
    const pc = new RTCPeerConnection({ iceServers: GLACE });
    const pair = { id: 'hote', pc, etat: 'attente', jeu: null, ordres: null };
    let fini = false;
    const ouvert = new Promise((resolve, reject) => {
      const b = lier(pair, pc, {
        message: (p, m) => quand.message(p, m),
        ouvert: p => { p.etat = 'connecte'; resolve(); },
        ferme: p => { if (p.etat === 'parti') return; const avant = p.etat; p.etat = 'parti'; if (avant === 'connecte') quand.depart(p); else reject(new Error('liaison refusée')); },
      });
      pc.ondatachannel = e => b(e.channel);
      setTimeout(() => { if (!fini) reject(new Error('l\'hôte ne répond pas')); }, 25000);
    });
    ouvert.catch(() => { });
    try {
      await pc.setRemoteDescription(deballer(place.offre));
      await pc.setLocalDescription(await pc.createAnswer());
      await attendreAdresses(pc);
      // la place n'est à nous que si personne ne l'a prise entre-temps
      const pris = await appel('/rest/v1/arenes?code=eq.' + pc0 + '&reponse=is.null', { method: 'PATCH', body: JSON.stringify({ reponse: emballer(pc.localDescription) }) }, { Prefer: 'return=representation' });
      if (!pris || !pris.length) { pc.close(); continue; }
      await ouvert;
      fini = true;
      return { fiche, pair, fermer: () => { pair.etat = 'parti'; try { pc.close(); } catch (e) { } } };
    } catch (e) {
      fini = true;
      try { pc.close(); } catch (e2) { }
      throw e;
    }
  }
  throw new Error('la partie est pleine (8 joueurs)');
}
