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
};

// Ce que contient chaque caisse
export const CAISSES = {
  meuble: { nom: 'CAISSE MEUBLE', couleur: '#5df08a', types: ['meuble'], desc: 'Un meuble pour décorer le vaisseau.' },
  armure: { nom: 'CAISSE ARMURE', couleur: '#4a9aff', types: ['armure'], desc: 'Un équipement à bonus de statistiques.' },
  bonus: { nom: 'CAISSE BONUS', couleur: '#ffc83a', types: ['bonus'], desc: 'Un bonus de statistiques permanent.' },
};

// Tirage d'un objet d'une caisse, pondéré par la rareté
export function tirer(typeCaisse, alea = Math.random) {
  const types = CAISSES[typeCaisse].types;
  const lot = Object.entries(OBJETS).filter(([, o]) => types.includes(o.type));
  const total = lot.reduce((s, [, o]) => s + RARETES[o.rarete].poids, 0);
  let r = alea() * total;
  for (const [id, o] of lot) { r -= RARETES[o.rarete].poids; if (r <= 0) return id; }
  return lot[lot.length - 1][0];
}

// Ce que les ennemis lâchent (en plus des crédits) : rarement un objet
export function butin(type, alea = Math.random) {
  const r = alea();
  if (type === 'robot' && r < .12) return tirer(alea() < .7 ? 'armure' : 'bonus', alea);
  if (r < .04) return tirer('armure', alea);
  return null;
}
