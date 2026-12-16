// ---------------------------------------------------------------------------
// CHAPITRE 3 — « L'ÎLE DES LAPINS CRÉTINS ». (salles d'abord ; scripts à suivre)
// ---------------------------------------------------------------------------
const B = [50, 206, 910, 540], B2 = [50, 250, 910, 540];
export const SALLES = {
  epave: { id: 'epave', decor: 'epave', bornes: B, depart: [90, 420], sortie: [870, 300, 960, 520], texteSortie: 'FÊTE FORAINE ►', titre: 'L\'ÉPAVE DORÉE', sous: 'SALLE 1' },
  foire: { id: 'foire', decor: 'foire', bornes: B, depart: [80, 420], sortie: [800, 196, 900, 228], texteSortie: '▲ CHÂTEAU', titre: 'LA FÊTE FORAINE DES LAPINS', sous: 'SALLE 2' },
  gonflable: { id: 'gonflable', decor: 'gonflable', bornes: B2, depart: [120, 470], sortie: [60, 236, 170, 262], texteSortie: '▲ LES TOILETTES', titre: 'LE CHÂTEAU GONFLABLE', sous: 'SALLE 3' },
  wc: { id: 'wc', decor: 'wc', bornes: B2, depart: [100, 470], sortie: [860, 236, 950, 262], texteSortie: '▲ LE LABO', titre: 'LES TOILETTES SACRÉES', sous: 'SALLE 4' },
  labo: { id: 'labo', decor: 'labo', bornes: B, depart: [90, 420], sortie: [400, 196, 560, 228], texteSortie: '▲ LA SALLE DU TRÔNE', titre: 'LE LABO DES VENTOUSES', sous: 'SALLE 5' },
  trone: { id: 'trone', decor: 'trone', bornes: B2, depart: [480, 520], titre: 'LA SALLE DU LAPIN-ROI', sous: 'SALLE 6 · LE LAPIN-ROI' },
};
export const ORDRE = ['epave', 'foire', 'gonflable', 'wc', 'labo', 'trone'];
export const BOSS_FINAL = 'trone';
