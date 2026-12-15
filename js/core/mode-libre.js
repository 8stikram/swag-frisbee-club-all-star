// ---------------------------------------------------------------------------
// LE MODE LIBRE : un mode de jeu qui prend la main sur la boucle et les
// commandes (le mode histoire). Ce module n'importe RIEN, exprès : loop.js et
// input.js le lisent, le mode histoire le remplit — aucun cycle d'imports.
//
//   ModeLibre.actif   : la boucle du match ne tourne plus, frame() est appelé
//   ModeLibre.frame(dt, t) : met à jour ET dessine (dt en secondes)
//   ModeLibre.clavier(e, bas) / souris(e, bas) : renvoient true si consommé
// ---------------------------------------------------------------------------
export const ModeLibre = { actif: false, frame: null, clavier: null, souris: null, molette: null };
