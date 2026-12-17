// ---------------------------------------------------------------------------
// LES OBJETS DU MODE HISTOIRE (le prompt, section 4) : armures (bonus de
// statistiques, visibles sur le héros), meubles (la déco du vaisseau), bonus
// permanents. Pas de consommables.
//
// Raretés, du plus courant au plus rare : COMMUN < RARE < ÉPIQUE < LÉGENDAIRE.
// « Seuls les objets rares (trouvés en caisses ou sur des ennemis) donnent des
// bonus de stats » : les armures communes sont surtout cosmétiques.
// ---------------------------------------------------------------------------
export const RARETES = {
  commun: { nom: 'COMMUN', couleur: '#b8c0cc', poids: 60 },
  rare: { nom: 'RARE', couleur: '#4a9aff', poids: 28 },
  epique: { nom: 'ÉPIQUE', couleur: '#b45cff', poids: 10 },
  legendaire: { nom: 'LÉGENDAIRE', couleur: '#ffc83a', poids: 2.5 },
};

// Les emplacements d'armure (un objet par emplacement)
export const EMPLACEMENTS = {
  tete: 'Tête', torse: 'Torse', epaules: 'Épaules', mains: 'Mains', jambes: 'Jambes', pieds: 'Pieds',
};

// type : 'armure' | 'meuble' | 'bonus'
// armure : { emplacement, piece: [cat, id, c1, c2] (son dessin sur le héros), stats }
export const OBJETS = {
  // --- ARMURES -------------------------------------------------------------
  casque_tactique: { type: 'armure', nom: 'Casque tactique', rarete: 'rare', emplacement: 'tete',
    piece: ['armure', 'casque', '#4a5238', '#2a2e22'], stats: { vitesse: 1 }, desc: 'Léger, il ne gêne pas la course.' },
  casque_chrome: { type: 'armure', nom: 'Casque chromé', rarete: 'epique', emplacement: 'tete',
    piece: ['armure', 'casque', '#c9ccd4', '#35e0ff'], stats: { vitesse: 1, defense: 1 }, desc: 'Le chrome d\'Aeropolis.' },
  casque_dore: { type: 'armure', nom: 'Casque doré', rarete: 'legendaire', emplacement: 'tete',
    piece: ['armure', 'casque', '#e8b830', '#8a5a10'], stats: { vitesse: 1, defense: 2, sante: 1 }, desc: 'Arraché à un robot de Neegy.' },
  gilet_toile: { type: 'armure', nom: 'Gilet de toile', rarete: 'commun', emplacement: 'torse',
    piece: ['armure', 'gilet', '#6a6040', '#4a4430'], stats: {}, desc: 'Des poches. Beaucoup de poches.' },
  gilet_renforce: { type: 'armure', nom: 'Gilet renforcé', rarete: 'rare', emplacement: 'torse',
    piece: ['armure', 'gilet', '#4a5238', '#2a2e22'], stats: { defense: 2 }, desc: 'Des plaques cousues dans la doublure.' },
  gilet_kevlar: { type: 'armure', nom: 'Gilet de kevlar', rarete: 'epique', emplacement: 'torse',
    piece: ['armure', 'gilet', '#2a2e3a', '#35e0ff'], stats: { defense: 3, sante: 1 }, desc: 'Celui des unités spéciales.' },
  gilet_or: { type: 'armure', nom: 'Plastron d\'or', rarete: 'legendaire', emplacement: 'torse',
    piece: ['armure', 'gilet', '#e8b830', '#8a5a10'], stats: { defense: 4, sante: 2 }, desc: 'Lourd, mais rien ne passe.' },
  epaulieres_acier: { type: 'armure', nom: 'Épaulières d\'acier', rarete: 'rare', emplacement: 'epaules',
    piece: ['armure', 'epaulieres', '#8a8e99', '#4a4e58'], stats: { attaque: 1 }, desc: 'Le lancer part de l\'épaule.' },
  epaulieres_neon: { type: 'armure', nom: 'Épaulières néon', rarete: 'epique', emplacement: 'epaules',
    piece: ['armure', 'epaulieres', '#2a2f3a', '#f2698c'], stats: { attaque: 2, cadence: 1 }, desc: 'Elles brillent dans le noir.' },
  gants_tactiques: { type: 'armure', nom: 'Gants tactiques', rarete: 'rare', emplacement: 'mains',
    piece: ['armure', 'gants', '#24262e', '#4a4e58'], stats: { cadence: 1 }, desc: 'Une prise sûre, un lancer rapide.' },
  gants_precision: { type: 'armure', nom: 'Gants de précision', rarete: 'epique', emplacement: 'mains',
    piece: ['armure', 'gants', '#2a4ab0', '#35e0ff'], stats: { cadence: 1, precision: 2 }, desc: 'Le disque va là où on le veut.' },
  genouilleres: { type: 'armure', nom: 'Genouillères', rarete: 'commun', emplacement: 'jambes',
    piece: ['armure', 'genouilleres', '#2a2e36', '#6a7080'], stats: {}, desc: 'Pour les plongeons.' },
  genouilleres_pro: { type: 'armure', nom: 'Genouillères pro', rarete: 'rare', emplacement: 'jambes',
    piece: ['armure', 'genouilleres', '#c8302a', '#2a2e36'], stats: { vitesse: 1, recuperation: 1 }, desc: 'On se relève plus vite.' },
  bottes_renforcees: { type: 'armure', nom: 'Bottes renforcées', rarete: 'rare', emplacement: 'pieds',
    piece: ['armure', 'bottes', '#3a3e48', '#8a8e99'], stats: { sante: 1 }, desc: 'Coquées.' },
  bottes_fusee: { type: 'armure', nom: 'Bottes fusées', rarete: 'legendaire', emplacement: 'pieds',
    piece: ['armure', 'bottes', '#c8302a', '#ffd83a'], stats: { vitesse: 3, sante: 1 }, desc: 'Le dash part tout seul.' },

  // --- BONUS PERMANENTS ------------------------------------------------------
  bonus_pv: { type: 'bonus', nom: '+1 Santé', rarete: 'commun', stats: { sante: 1 }, desc: 'Une vie un peu plus longue.' },
  bonus_vitesse: { type: 'bonus', nom: '+1 Vitesse', rarete: 'rare', stats: { vitesse: 1 }, desc: 'Des jambes plus légères.' },
  bonus_attaque: { type: 'bonus', nom: '+1 Attaque', rarete: 'rare', stats: { attaque: 1 }, desc: 'Un bras plus lourd.' },
  bonus_cadence: { type: 'bonus', nom: '+1 Vitesse d\'attaque', rarete: 'rare', stats: { cadence: 1 }, desc: 'Le poignet plus vif.' },
  bonus_portee: { type: 'bonus', nom: '+1 Zone de lancer', rarete: 'rare', stats: { portee: 1 }, desc: 'Le disque va plus loin.' },
  bonus_defense: { type: 'bonus', nom: '+1 Défense', rarete: 'epique', stats: { defense: 1 }, desc: 'La peau plus dure.' },
  bonus_recuperation: { type: 'bonus', nom: '+1 Récupération', rarete: 'epique', stats: { recuperation: 1 }, desc: 'On souffle et ça repart.' },
  bonus_reinit: { type: 'bonus', nom: 'Jeton de remise à zéro', rarete: 'legendaire', reinit: true,
    desc: 'Rend tous les points de statistiques, à redistribuer.' },

  // --- MEUBLES (la déco du vaisseau) ------------------------------------------
  canape: { type: 'meuble', nom: 'Canapé néon', rarete: 'commun', taille: [120, 46], desc: 'Pour souffler entre deux chapitres.' },
  plante: { type: 'meuble', nom: 'Plante en pot', rarete: 'commun', taille: [34, 44], desc: 'Elle pousse sans soleil.' },
  tableau: { type: 'meuble', nom: 'Tableau', rarete: 'commun', taille: [60, 40], mural: true, desc: 'Une toile d\'Aeropolis la nuit.' },
  neon_disque: { type: 'meuble', nom: 'Néon « disque »', rarete: 'rare', taille: [70, 36], mural: true, desc: 'Un disque qui clignote.' },
  tapis: { type: 'meuble', nom: 'Tapis rond', rarete: 'commun', taille: [110, 50], sol: true, desc: 'Moelleux.' },
  lampe: { type: 'meuble', nom: 'Lampe à lave', rarete: 'rare', taille: [22, 48], desc: 'Des bulles qui montent.' },
  borne: { type: 'meuble', nom: 'Borne d\'arcade', rarete: 'epique', taille: [40, 70], desc: 'Elle joue toute seule.' },
  aquarium: { type: 'meuble', nom: 'Aquarium', rarete: 'epique', taille: [80, 50], desc: 'Trois poissons et un disque.' },
  trophee: { type: 'meuble', nom: 'Trophée doré', rarete: 'legendaire', taille: [30, 50], desc: 'Le disque d\'or des champions.' },
  poster: { type: 'meuble', nom: 'Poster du club', rarete: 'rare', taille: [44, 56], mural: true, desc: 'SWAG FRISBEE CLUB.' },
  juke_box: { type: 'meuble', nom: 'Juke-box', rarete: 'epique', taille: [44, 64], desc: 'Il ne connaît qu\'un morceau.' },
  table_basse: { type: 'meuble', nom: 'Table basse', rarete: 'commun', taille: [70, 34], desc: 'En verre, forcément.' },

  // =========================================================================
  // LE CH'NORD (chapitre 2) : frites, bière, VAFC, Maroilles, il pleut.
  // =========================================================================
  fanion_vafc: { type: 'meuble', monde: 'nord', nom: 'Fanion du VAFC', rarete: 'commun', taille: [48, 60], mural: true, desc: 'Rouge et blanc. Allez VA !' },
  tireuse: { type: 'meuble', monde: 'nord', nom: 'Tireuse d\'estaminet', rarete: 'rare', taille: [44, 58], desc: 'Une pression, patron. Et une deuxième.' },
  baraque_frites: { type: 'meuble', monde: 'nord', nom: 'Baraque à frites', rarete: 'epique', taille: [84, 74], desc: 'Frites, fricadelle, sauce samouraï.' },
  geant_gayant: { type: 'meuble', monde: 'nord', nom: 'Géant de carnaval', rarete: 'legendaire', taille: [48, 100], desc: 'Il danse au carnaval. Il danse aussi dans ton vaisseau.' },
  cire_jaune: { type: 'armure', monde: 'nord', nom: 'Ciré de pêcheur', rarete: 'commun', emplacement: 'torse',
    piece: ['armure', 'gilet', '#ffd83a', '#b88a10'], stats: {}, desc: 'Dans l\'Ch\'Nord, il pleut. Et puis il repleut.' },
  casque_mineur: { type: 'armure', monde: 'nord', nom: 'Casque de mineur', rarete: 'rare', emplacement: 'tete',
    piece: ['armure', 'casque', '#3a3a40', '#ffd83a'], stats: { sante: 1, defense: 1 }, desc: 'Celui des corons. La lampe marche encore.' },
  echarpe_vafc: { type: 'armure', monde: 'nord', nom: 'Écharpe du stade', rarete: 'epique', emplacement: 'epaules',
    piece: ['armure', 'epaulieres', '#e5384f', '#f2f2f4'], stats: { attaque: 2, cadence: 1 }, desc: 'Rouge et blanche. Le virage chante pour toi.' },
  bonus_maroilles: { type: 'bonus', monde: 'nord', nom: 'Part de Maroilles', rarete: 'epique', emoji: '🧀', stats: { defense: 1 },
    desc: 'Ça sent si fort que les coups t\'évitent. +1 Défense.' },

  // =========================================================================
  // L'ÎLE DES LAPINS (chapitre 3) : BWAAAH, ventouses, fête foraine, toilettes d'or.
  // =========================================================================
  peluche_lapin: { type: 'meuble', monde: 'lapins', nom: 'Lapin en peluche', rarete: 'commun', taille: [32, 46], desc: 'Il crie quand on le serre. Il crie aussi sinon.' },
  ventouse_geante: { type: 'meuble', monde: 'lapins', nom: 'Ventouse géante', rarete: 'rare', taille: [30, 68], desc: 'L\'outil sacré du labo des lapins.' },
  barbe_a_papa: { type: 'meuble', monde: 'lapins', nom: 'Stand de barbe à papa', rarete: 'epique', taille: [58, 74], desc: 'Volé à la fête foraine. Ça colle partout.' },
  trone_wc: { type: 'meuble', monde: 'lapins', nom: 'Trône-toilettes doré', rarete: 'legendaire', taille: [52, 74], desc: 'Le trône du Lapin-Roi. Ne pas tirer la chasse.' },
  slip_tete: { type: 'armure', monde: 'lapins', nom: 'Slip sur la tête', rarete: 'commun', emplacement: 'tete',
    piece: ['armure', 'casque', '#f2f2f4', '#e5384f'], stats: {}, desc: 'Pour un lapin, c\'est un casque.' },
  bouee_canard: { type: 'armure', monde: 'lapins', nom: 'Bouée canard', rarete: 'rare', emplacement: 'torse',
    piece: ['armure', 'gilet', '#ffd83a', '#ff8c1a'], stats: { sante: 1, recuperation: 1 }, desc: 'Elle ne coule pas. Toi non plus.' },
  pattes_lapin: { type: 'armure', monde: 'lapins', nom: 'Pattes de lapin', rarete: 'epique', emplacement: 'pieds',
    piece: ['armure', 'bottes', '#f2f2f4', '#f2698c'], stats: { vitesse: 2, cadence: 1 }, desc: 'On rebondit partout. BWAAAH !' },
  bonus_carotte: { type: 'bonus', monde: 'lapins', nom: 'Carotte dorée', rarete: 'rare', emoji: '🥕', stats: { vitesse: 1 },
    desc: 'Croquée en courant. +1 Vitesse.' },

  // =========================================================================
  // LE PROJET ALPHONSE (chapitre 4) : Zaun, le Targon, le labo du poulet frit.
  // =========================================================================
  seau_poulet: { type: 'meuble', monde: 'alphonse', nom: 'Seau de poulet frit', rarete: 'commun', taille: [34, 40], desc: 'Le carburant du labo. Il reste deux pilons.' },
  tuyaux_zaun: { type: 'meuble', monde: 'alphonse', nom: 'Cuve de Zaun', rarete: 'rare', taille: [56, 66], desc: 'Du chemtech qui fait glouglou. Ne pas boire.' },
  cage_alphonse: { type: 'meuble', monde: 'alphonse', nom: 'Cage du Projet Alphonse', rarete: 'epique', taille: [66, 58], desc: 'Un hamster court dedans. Il ne s\'arrête jamais.' },
  astrolabe_targon: { type: 'meuble', monde: 'alphonse', nom: 'Astrolabe du Targon', rarete: 'legendaire', taille: [52, 78], desc: 'Les étoiles du mont Targon tournent dedans.' },
  masque_zaun: { type: 'armure', monde: 'alphonse', nom: 'Masque à gaz de Zaun', rarete: 'rare', emplacement: 'tete',
    piece: ['armure', 'casque', '#b07a30', '#5df08a'], stats: { precision: 1, defense: 1 }, desc: 'L\'air d\'en bas pique les yeux.' },
  plastron_poulet: { type: 'armure', monde: 'alphonse', nom: 'Armure en os de poulet', rarete: 'epique', emplacement: 'torse',
    piece: ['armure', 'gilet', '#ecd6a8', '#a8642a'], stats: { defense: 2, sante: 1 }, desc: 'Ducoe Bue n\'a rien jeté.' },
  pauldron_targon: { type: 'armure', monde: 'alphonse', nom: 'Épaulière céleste', rarete: 'legendaire', emplacement: 'epaules',
    piece: ['armure', 'epaulieres', '#ffd83a', '#3a2a8a'], stats: { attaque: 2, defense: 1, cadence: 1 }, desc: 'Forgée au sommet du Targon. Des étoiles bougent dedans.' },
  bonus_chemtech: { type: 'bonus', monde: 'alphonse', nom: 'Fiole chemtech', rarete: 'rare', emoji: '🧪', stats: { cadence: 1 },
    desc: 'Glouglou. Le poignet aussi. +1 Vitesse d\'attaque.' },

  // =========================================================================
  // LA TOUR JACKPOT (chapitre 7) : le casino du Croupier, au-dessus des nuages.
  // =========================================================================
  pile_jetons: { type: 'meuble', monde: 'casino', nom: 'Piles de jetons', rarete: 'commun', taille: [34, 36], desc: 'La cagnotte du chapitre. Massine en a déjà mangé un.' },
  neon_jackpot: { type: 'meuble', monde: 'casino', nom: 'Enseigne JACKPOT', rarete: 'rare', taille: [70, 40], desc: 'Volée au-dessus de l\'arche. Les ampoules courent toutes seules.' },
  machine_sous: { type: 'meuble', monde: 'casino', nom: 'Machine à sous', rarete: 'epique', taille: [40, 70], desc: 'Elle tourne. Elle ne paie jamais. C\'est une vraie.' },
  roue_roulette: { type: 'meuble', monde: 'casino', nom: 'Roue de roulette', rarete: 'legendaire', taille: [56, 60], desc: 'La bille tourne depuis le chapitre 7. Elle n\'a jamais choisi.' },
  visiere_croupier: { type: 'armure', monde: 'casino', nom: 'Visière de croupier', rarete: 'rare', emplacement: 'tete',
    piece: ['armure', 'casque', '#2a9a5a', '#ffd83a'], stats: { precision: 1, cadence: 1 }, desc: 'Pour lire les cartes. Et les gens.' },
  gilet_croupier: { type: 'armure', monde: 'casino', nom: 'Gilet de croupier', rarete: 'epique', emplacement: 'torse',
    piece: ['armure', 'gilet', '#901a2c', '#ffd83a'], stats: { defense: 2, recuperation: 1 }, desc: 'Velours rouge, boutons d\'or. La maison te protège.' },
  lames_chaos: { type: 'armure', monde: 'casino', nom: 'Spalières de Sparte', rarete: 'legendaire', emplacement: 'epaules',
    piece: ['armure', 'epaulieres', '#c42a40', '#22d4c4'], stats: { attaque: 2, vitesse: 1, cadence: 1 }, desc: 'Mikratos les portait pendant le refrain.' },
  bonus_jeton: { type: 'bonus', monde: 'casino', nom: 'Jeton porte-bonheur', rarete: 'rare', emoji: '🪙', stats: { precision: 1 },
    desc: 'Pile, tu vises mieux. Face aussi. +1 Précision.' },
};
// Les objets d'avant n'ont pas de monde : ils viennent d'Aeropolis
for (const o of Object.values(OBJETS)) if (!o.monde) o.monde = 'aeropolis';

// ---- LES MONDES (un par chapitre) : leurs couleurs, leurs sons d'ouverture -------
// sons : des clés de sfx() qui existent (audio.js / sons-match.js)
export const MONDES = {
  aeropolis: { nom: 'AEROPOLIS', chapitre: 1, couleur: '#35e0ff', emoji: '🌃', cri: 'BLING !', flash: '#ffd83a',
    sons: { debut: 'rlJeton', cran: 'coCran', gain: 'coGain', legende: 'special' } },
  nord: { nom: 'LE CH\'NORD', chapitre: 2, couleur: '#ff7fd0', emoji: '🍺', cri: 'BILOUTE !', flash: '#ff7fd0',
    sons: { debut: 'bell', cran: 'coCran', gain: 'bjDing', legende: 'susanoo' } },
  lapins: { nom: 'L\'ÎLE DES LAPINS', chapitre: 3, couleur: '#ffd83a', emoji: '🐰', cri: 'BWAAAH !', flash: '#fff2a0',
    sons: { debut: 'ctPoof', cran: 'rlTic', gain: 'bounce', legende: 'roar' } },
  alphonse: { nom: 'LE PROJET ALPHONSE', chapitre: 4, couleur: '#5df08a', emoji: '🧪', cri: 'OUH OUH AH AH !', flash: '#5df08a',
    sons: { debut: 'hack', cran: 'coCran', gain: 'bjDing', legende: 'trinite' } },
  casino: { nom: 'LA TOUR JACKPOT', chapitre: 7, couleur: '#ffd83a', emoji: '🎰', cri: 'JACKPOT !', flash: '#ffd862',
    sons: { debut: 'rlLancer', cran: 'rlTic', gain: 'coGain', legende: 'bjExplosion' } },
};
const PAR_CHAPITRE = { 1: 'aeropolis', 2: 'nord', 3: 'lapins', 4: 'alphonse', 7: 'casino' };
export const mondeDuChapitre = n => PAR_CHAPITRE[n] || 'aeropolis';

// Ce que contient chaque caisse. Les trois d'Aeropolis ne donnent qu'une sorte
// d'objet ; celles des autres mondes mélangent meubles, armures et bonus de leur
// monde, avec un peu de chance d'un bonus de stats commun (bonusCommun).
export const CAISSES = {
  meuble: { nom: 'CAISSE MEUBLE', monde: 'aeropolis', couleur: '#5df08a', embleme: '🛋️', types: ['meuble'], desc: 'Un meuble d\'Aeropolis pour le vaisseau.' },
  armure: { nom: 'CAISSE ARMURE', monde: 'aeropolis', couleur: '#4a9aff', embleme: '🛡️', types: ['armure'], desc: 'Une armure à bonus de statistiques.' },
  bonus: { nom: 'CAISSE BONUS', monde: 'aeropolis', couleur: '#ffc83a', embleme: '✚', types: ['bonus'], desc: 'Un bonus de statistiques pour toujours.' },
  nord: { nom: 'CAISSE DU CH\'NORD', monde: 'nord', couleur: '#5a8ac8', embleme: '🍟', types: ['meuble', 'armure', 'bonus'], bonusCommun: .12,
    desc: 'Meubles, armures et bonus du Ch\'Nord.' },
  lapins: { nom: 'CAISSE LAPINE', monde: 'lapins', couleur: '#ff7fbf', embleme: '🪠', types: ['meuble', 'armure', 'bonus'], bonusCommun: .12,
    desc: 'Meubles, armures et bonus de l\'île des lapins.' },
  alphonse: { nom: 'CAISSE TOXIQUE', monde: 'alphonse', couleur: '#3fbf5a', embleme: '☣️', types: ['meuble', 'armure', 'bonus'], bonusCommun: .12,
    desc: 'Meubles, armures et bonus du Projet Alphonse.' },
  casino: { nom: 'CAISSE JACKPOT', monde: 'casino', couleur: '#ffd83a', embleme: '🎰', types: ['meuble', 'armure', 'bonus'], bonusCommun: .12,
    desc: 'Meubles, armures et bonus de la Tour Jackpot.' },
};
// une vieille sauvegarde peut garder une caisse qui n'existe plus : elle devient une caisse meuble
export const caisseConnue = t => (CAISSES[t] ? t : 'meuble');
// « 2 × CAISSE DU CH'NORD · 1 × CAISSE ARMURE »
export function texteCaisses(liste) {
  const n = {};
  for (const t of liste) n[caisseConnue(t)] = (n[caisseConnue(t)] || 0) + 1;
  return Object.entries(n).map(([t, k]) => `${k} × ${CAISSES[t].nom}`).join(' · ');
}

// Le contenu d'une caisse : [{ id, p }] (p = la chance de tomber dessus, 0..1).
// Le tirage et l'écran « VOIR LE CONTENU » s'en servent tous les deux.
const CONTENUS = new Map();
export function contenu(typeCaisse) {
  const t = caisseConnue(typeCaisse);
  let l = CONTENUS.get(t);
  if (l) return l;
  const c = CAISSES[t];
  const somme = lot => lot.reduce((s, [, o]) => s + RARETES[o.rarete].poids, 0);
  const lot = Object.entries(OBJETS).filter(([, o]) => o.monde === c.monde && c.types.includes(o.type));
  const pb = c.bonusCommun || 0, W = somme(lot);
  l = lot.map(([id, o]) => ({ id, p: (1 - pb) * RARETES[o.rarete].poids / W }));
  if (pb) {
    const lb = Object.entries(OBJETS).filter(([, o]) => o.type === 'bonus' && o.monde === 'aeropolis'), Wb = somme(lb);
    for (const [id, o] of lb) l.push({ id, p: pb * RARETES[o.rarete].poids / Wb, commun: true });
  }
  CONTENUS.set(t, l);
  return l;
}

// Tirage d'un objet d'une caisse, pondéré par la rareté
export function tirer(typeCaisse, alea = Math.random) {
  const l = contenu(typeCaisse);
  let r = alea();
  for (const { id, p } of l) { r -= p; if (r <= 0) return id; }
  return l[l.length - 1].id;
}

// Ce que les ennemis lâchent (en plus des crédits) : rarement un objet. Hors
// d'Aeropolis, une fois sur deux, c'est une armure du monde où l'on se bat.
function armureDuMonde(monde, alea) {
  const lot = Object.entries(OBJETS).filter(([, o]) => o.type === 'armure' && o.monde === monde);
  if (!lot.length) return tirer('armure', alea);
  const W = lot.reduce((s, [, o]) => s + RARETES[o.rarete].poids, 0);
  let r = alea() * W;
  for (const [id, o] of lot) { r -= RARETES[o.rarete].poids; if (r <= 0) return id; }
  return lot[lot.length - 1][0];
}
export function butin(type, alea = Math.random, monde = 'aeropolis') {
  const r = alea();
  const armure = () => (monde !== 'aeropolis' && alea() < .5 ? armureDuMonde(monde, alea) : tirer('armure', alea));
  if (type === 'robot' && r < .12) return alea() < .7 ? armure() : tirer('bonus', alea);
  if (r < .04) return armure();
  return null;
}
