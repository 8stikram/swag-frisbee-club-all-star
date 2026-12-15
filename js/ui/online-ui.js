import { $, showScreen } from '../core/dom.js';
import { portraitHD } from '../render/hd/persos-hd.js';
import { sfx, playTrack, stopTrack } from '../audio/audio.js';
import { getMap, getMapId } from '../data/maps.js';
import { semerAlea } from '../core/alea.js';
import { heberger, rejoindre, accepterReponse, surChangement, fermer, Reseau } from '../reseau/connexion.js';
import { demarrerPartieReseau, arreterPartieReseau, annoncerIdentite, surCoupDEnvoi, Partie, signalerDeconnexionEnMatch, signalerResultatVote } from '../reseau/partie.js';
import { initMatch, G } from '../game/state.js';
import { montrerPanneau } from './profil-ui.js';
import { ouvrirArene, lireArene, repondreArene, fermerArene, attendreReponse, codeValide } from '../reseau/arene.js';
import { Compte } from '../reseau/compte.js';

// ---------------------------------------------------------------------------
// Écran du match en ligne. Il ne fait que porter deux bouts de texte d'un
// joueur à l'autre : tout le reste se passe entre les deux navigateurs.
// ---------------------------------------------------------------------------
const dire = (txt, mauvais) => {
  const e = $('onEtat');
  if (!e) return;
  e.textContent = txt || '';
  e.classList.toggle('bad', !!mauvais);
};
const montrer = (id, oui) => { const e = $(id); if (e) e.classList.toggle('hidden', !oui); };

function copier(idZone, bouton) {
  const z = $(idZone); if (!z) return;
  z.select();
  navigator.clipboard?.writeText(z.value).catch(() => { });
  if (bouton) { bouton.textContent = 'COPIÉ'; setTimeout(() => { bouton.textContent = 'COPIER'; }, 900); }
  sfx('select');
}

export function ouvrirEnLigne() {
  fermer(); arreterPartieReseau();
  montrerPanneau('onChoix');
  montrer('onPas2Invite', false); montrer('onMaReponse', false); montrer('onCopier2', false);
  for (const id of ['onReponse', 'onCodeHote', 'areneEntree']) { const e = $(id); if (e) e.value = ''; }
  abandonnerArene();
  dire('');
  showScreen('online');
}

// Une fois la liaison ouverte, on lance le match des deux côtés. L'hôte tient
// le joueur de gauche, l'invité celui de droite — c'est la seule répartition
// possible : le camp qui simule ne peut pas être celui qu'on téléguide.
// La liaison est ouverte : chacun annonce qui il est et quel personnage il a
// choisi. Le match ne démarre qu'au coup d'envoi de l'hôte, une fois les deux
// choix connus — sinon chacun lancerait le sien avec ses suppositions.
// La liaison est ouverte : on sait enfin qui est en face et de quel côté on
// joue. C'est seulement maintenant qu'on choisit son personnage et son terrain
// — avant, on choisissait à l'aveugle, sans même savoir si l'on jouerait à
// gauche ou à droite, et le vote de terrain n'avait personne à qui s'adresser.
async function preparerMatch(role) {
  demarrerPartieReseau(role);
  dire('adversaire trouve — a vous de choisir.');
  const { preparerChoixEnLigne } = await import('./menus.js');
  preparerChoixEnLigne(role);
}

async function lancerMatch(persoHote, persoInvite, graine) {
  // Chacun joue avec son disque préféré, de son côté. Le disque est dessiné
  // localement et n'a aucune incidence sur le jeu : rien n'oblige les deux
  // joueurs à voir le même, et personne n'a envie de se faire imposer celui
  // d'en face. Sans préféré, on en tire un — c'est déjà le comportement solo.
  const { getFavSkin, setSkinId, randomSkinId } = await import('../data/skins.js');
  setSkinId(getFavSkin() || randomSkinId());
  // L'hôte tient toujours le joueur de gauche : le camp qui simule ne peut pas
  // être celui qu'on téléguide.
  // `false` en dernier argument, et c'est le correctif le plus important du
  // mode en ligne. Avec `true`, le match tournait en « deux joueurs sur le même
  // canapé » : le joueur de droite passait alors par updatePlayer2, un chemin
  // de code écrit pour un second clavier, jamais pour être prédit à distance.
  // Son dash n'y était même pas le même coup — poussée décroissante au lieu
  // d'une distance fixe — et il intégrait sa vitesse avec une image de retard.
  // Le bon modèle n'est pas le JcJ local : c'est le mode contre l'IA, où
  // l'adversaire occupe simplement la place du pilote automatique.
  initMatch(false, persoHote, persoInvite, 1, false);
  G.p2.human = true; G.p2.ai = null;
  // Marque le joueur piloté par la liaison. Personne ne s'en sert encore, mais
  // c'est ce drapeau qui portera la reprise par l'IA à la déconnexion.
  G.p1.distant = Partie.role === 'invite';
  G.p2.distant = Partie.role === 'hote';
  // Après initMatch, qui vient d'en tirer une neuve pour le solo. À partir
  // d'ici, les deux machines tirent exactement les mêmes nombres : mêmes
  // tempêtes de sable, même dispersion du disque lâché, mêmes décisions d'IA.
  if (graine !== undefined) semerAlea(graine);
  // La musique du match. En ligne, l'écran de sélection sort avant de la lancer
  // — c'est l'hôte qui tranche le terrain, donc on ne peut pas la choisir
  // avant le coup d'envoi. Sans cet appel, les deux joueurs restaient sur le
  // thème des menus, et l'invité n'entendait jamais l'OST du terrain.
  const ost = getMap().ost;
  if (ost) playTrack(ost); else stopTrack();
  showScreen(null);
  dire('');
  // Tirage au sort à montrer : seulement si les deux avaient vraiment choisi
  // des terrains différents. S'ils sont tombés d'accord, il n'y a rien à
  // dramatiser — l'animation ne se pose que sur un vrai désaccord tranché.
  if (Partie.monTerrain && Partie.adversaire && Partie.adversaire.terrain
    && Partie.monTerrain !== Partie.adversaire.terrain) {
    signalerResultatVote(Partie.monTerrain, Partie.adversaire.terrain, getMapId());
  }
}

(function cabler() {
  const bh = $('onHeberger'), br = $('onRejoindre');
  if (!bh || !br) return;

  bh.addEventListener('click', () => { sfx('select'); lancerArene('hote'); });

  // ARENE ouvre le choix entre heberger et rejoindre : deux gestes differents,
  // mais une seule entree au menu, parce qu'on vient pour la meme chose.
  $('onArene')?.addEventListener('click', () => { sfx('select'); montrerPanneau('onChoixArene'); dire(''); });
  $('onRetourMenu')?.addEventListener('click', () => { sfx('select'); montrerPanneau('onChoix'); dire(''); });

  br.addEventListener('click', () => { sfx('select'); lancerArene('invite'); });

  $('onRejoindreCode')?.addEventListener('click', () => { sfx('select'); rejoindreAvecCode(); });
  $('areneEntree')?.addEventListener('keydown', e => {
    e.stopPropagation();
    if (e.key === 'Enter') rejoindreAvecCode();
  });

  // On copie le code lui-même, pas le pavé technique : c'est lui qu'on envoie.
  $('onCopier')?.addEventListener('click', e => {
    const t = $('areneCode').textContent.trim();
    navigator.clipboard?.writeText(t).catch(() => { });
    // On retient le bouton dans une variable : le navigateur vide
    // `currentTarget` dès que le gestionnaire rend la main, et le libellé
    // revenait donc sur un `null` neuf cents millisecondes plus tard.
    const bouton = e.currentTarget;
    bouton.textContent = 'COPIÉ';
    setTimeout(() => { bouton.textContent = 'COPIER LE CODE'; }, 900);
    sfx('select');
  });
  $('onCopier2')?.addEventListener('click', e => copier('onMaReponse', e.currentTarget));

  $('onValiderHote')?.addEventListener('click', async () => {
    const t = $('onCodeHote').value.trim();
    if (!t) { dire('colle d\'abord le code de l\'hôte.', true); return; }
    dire('lecture du code…');
    try {
      $('onMaReponse').value = await rejoindre(t);
      montrer('onPas2Invite', true); montrer('onMaReponse', true); montrer('onCopier2', true);
      dire('renvoie cette réponse à l\'hôte, puis attends.');
    } catch (e) { dire('ce code n\'est pas lisible.', true); }
  });

  $('onValiderReponse')?.addEventListener('click', async () => {
    const t = $('onReponse').value.trim();
    if (!t) { dire('colle d\'abord sa réponse.', true); return; }
    dire('connexion…');
    try { await accepterReponse(t); } catch (e) { dire('cette réponse n\'est pas lisible.', true); }
  });

  surChangement(e => {
    if (e === 'connecte') { clearTimeout(veilleLiaison); sfx('go'); preparerMatch(Reseau.role); }
    else if (e === 'perdu') {
      // En plein match, une coupure ne renvoie plus directement au menu :
      // c'est menus.js qui prend le relais, avec la pause de dix secondes et
      // le choix décidés pour ce cas précis. Avant le coup d'envoi (recherche
      // d'adversaire, écran de choix), rien de tout ça n'a de sens — on garde
      // alors le retour immédiat d'origine.
      if (Partie.active) { signalerDeconnexionEnMatch(); return; }
      arreterPartieReseau();
      clearTimeout(veilleLiaison);
      // Pas encore de partie : la liaison n'a jamais tenu. C'est presque
      // toujours un réseau qui bloque la connexion directe, pas une coupure.
      dire('la connexion directe a echoue entre vos deux reseaux (4G, wifi d ecole ou d entreprise, box stricte...). essayez depuis un autre reseau.', true);
      showScreen('online');
      montrerPanneau('onChoix');
    }
  });
})();

// Ouvre l'étape correspondant au rôle déjà décidé. Appelé une fois le
// personnage et le terrain choisis : à ce moment on sait quoi apporter, donc
// on peut vraiment ouvrir l'arène ou aller en rejoindre une.
export function lancerArene(role) {
  showScreen('online');
  if (role === 'invite') {
    montrerPanneau('onEtapeInvite');
    dire('tape le code que ton adversaire t\'a donné.');
    const c = $('areneEntree');
    if (c) { c.value = ''; c.focus(); }
    return;
  }
  montrerPanneau('onEtapeHote');
  hebergerAvecCode();
}

// --- Code d'arene ----------------------------------------------------------
// Le copier-coller marche toujours, mais il reste replie : il ne sert que si
// le service est injoignable. Ce qu'on montre d'abord, c'est le code.
let areneCourante = null, arretAttente = null;

// Le code a fait son travail, les deux navigateurs se connaissent : reste à
// ouvrir la liaison directe. Elle échoue quand l'un des deux réseaux la bloque
// (4G, box en « NAT strict », wifi d'école ou d'entreprise) — et l'écran
// restait alors figé sur « connexion… », sans rien dire. Passé ce délai, on
// explique ce qui se passe au lieu de laisser les joueurs attendre.
const DELAI_LIAISON = 20000;
let veilleLiaison = null;
function surveillerLiaison() {
  clearTimeout(veilleLiaison);
  veilleLiaison = setTimeout(() => {
    if (Reseau.etat === 'connecte') return;
    dire('la connexion directe ne passe pas entre vos deux reseaux (4G, wifi d ecole ou d entreprise, box stricte...). essayez depuis un autre reseau.', true);
  }, DELAI_LIAISON);
}

export function abandonnerArene() {
  if (arretAttente) { arretAttente(); arretAttente = null; }
  if (areneCourante) { fermerArene(areneCourante); areneCourante = null; }
}

async function hebergerAvecCode() {
  dire('preparation de l arene...');
  $('areneCode').textContent = '·····';
  $('onAttente').textContent = 'preparation...';
  try {
    const offre = await heberger();
    $('onMonCode').value = offre;
    const pseudo = (Compte.profil && Compte.profil.pseudo) || null;
    areneCourante = await ouvrirArene(offre, pseudo);
    $('areneCode').textContent = areneCourante;
    $('onAttente').textContent = 'En attente d un adversaire...';
    dire('donne ce code a ton adversaire.');
    arretAttente = attendreReponse(areneCourante, async (reponse, souci) => {
      if (souci || !reponse) { dire(souci || 'personne n a rejoint.', true); return; }
      dire('adversaire trouve, connexion...');
      surveillerLiaison();
      try { await accepterReponse(reponse); fermerArene(areneCourante); areneCourante = null; }
      catch (e) { dire('sa reponse est illisible.', true); }
    });
  } catch (e) {
    $('areneCode').textContent = '—';
    $('onAttente').textContent = 'service injoignable : passe par l echange manuel.';
    dire(e.message, true);
  }
}

async function rejoindreAvecCode() {
  const code = ($('areneEntree').value || '').trim().toUpperCase();
  if (!codeValide(code)) { dire('un code fait cinq caracteres.', true); return; }
  dire('recherche de l arene...');
  try {
    const a = await lireArene(code);
    if (!a) { dire('aucune arene sous ce code.', true); return; }
    const reponse = await rejoindre(a.offre);
    $('onMaReponse').value = reponse;
    await repondreArene(code, reponse);
    dire(a.hote ? ('arene de ' + a.hote + ' — connexion...') : 'connexion...');
    surveillerLiaison();
  } catch (e) { dire(e.message, true); }
}

// --- Invitations entre amis ------------------------------------------------
// Inviter, c'est ouvrir une arene et deposer le code chez l'ami : il le verra
// dans sa liste et entrera d'un clic, sans rien recopier.
export async function inviterAmi(id, pseudo) {
  const { inviter } = await import('../reseau/compte.js');
  montrerPanneau('onEtapeHote');
  await hebergerAvecCode();
  if (!areneCourante) { dire('impossible d ouvrir l arene.', true); return; }
  try {
    await inviter(id, areneCourante);
    dire(pseudo + ' est invite — il verra le code dans sa liste d amis.');
  } catch (e) { dire('invitation impossible : ' + e.message, true); }
}

export async function rejoindreDepuisAmi(code) {
  montrerPanneau('onEtapeInvite');
  const champ = $('areneEntree');
  if (champ) champ.value = code;
  await rejoindreAvecCode();
}

// Coup d'envoi commun : les deux cotes demarrent sur les memes personnages et
// le meme terrain, annonces par l'hote.
surCoupDEnvoi((p1, p2, terrain, graine) => { sfx('go'); lancerMatch(p1, p2, graine); });

// --- Vitrine du roster -------------------------------------------------
// Ancienne zone de choix, retirée : le vrai choix (perso + tenue) se fait sur
// l'écran de sélection complet une fois l'adversaire trouvé (menus.js,
// monPersoChoisi()), donc le proposer aussi ici ne faisait que doubler le
// geste pour un résultat écrasé plus tard — d'où le contour jaune qui
// laissait croire à un choix qui ne comptait déjà plus. À la place, deux
// vedettes tournent chacune de leur côté (une à gauche, une à droite),
// indépendamment l'une de l'autre pour ne pas avoir l'air synchronisées, et
// laissent le centre entièrement dégagé pour HÉBERGER / REJOINDRE.
(function cablerPersos() {
  const gauche = $('persoGauche'), droite = $('persoDroite');
  if (!gauche || !droite) return;
  import('../data/characters.js').then(({ CHARS, ROSTER }) => {
    const carte = (ck) => {
      const c = document.createElement('canvas');
      const hd = portraitHD(ck);
      c.width = hd ? 64 : 16; c.height = hd ? 80 : 20;
      c.getContext('2d').drawImage(hd || CHARS[ck].frames.idle, 0, 0);
      return c;
    };
    const tourne = (host, depart) => {
      let i = depart;
      const montre = () => { host.innerHTML = ''; host.appendChild(carte(ROSTER[i % ROSTER.length])); i++; };
      montre();
      setInterval(montre, 3600);
    };
    tourne(gauche, 0);
    // Décalées d'un demi-roster et d'un peu de temps : sans ça, les deux
    // côtés changeaient le même perso au même instant, ce qui trahissait
    // aussitôt qu'il n'y avait qu'un seul minuteur derrière les deux.
    setTimeout(() => tourne(droite, Math.floor(ROSTER.length / 2)), 1400);
  });
})();
