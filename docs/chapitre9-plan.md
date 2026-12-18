# Chapitre 9 — « L'HYDRE D'UMBRA » : plan de construction

Station pirate de l'Hydre d'Umbra (la station se détachera pour devenir leur navire). Couleurs d'Umbra : noir et violet, touches de rouge sombre et d'or. Logo d'Umbra (parapluie-ADN) : `logoUmbra` de chapitre1.js. Le héros y va avec Luminae (pilote, alliée qui soigne, comme au ch. 8).

Monde : 960×600, sol jouable `BORNES = [50, 262, 910, 588]` (repère décor) sauf mention, `SORTIE` à droite `[870, 300, 960, 520]` sauf la dernière salle de boss (`SORTIE = null`).

| # | id décor | Salle | Ce qui s'y passe | Besoins du décor |
|---|---|---|---|---|
| 1 | `hangar` | Notre vaisseau, la soute-hangar | Des matelots-fusions abordent notre vaisseau par un tube d'abordage. Combat. | Soute de NOTRE vaisseau (mêmes matières que le décor `vaisseau`), sas défoncé à droite d'où sort un tube d'abordage violet, alarme rouge qui tourne. `ETAT.alarme` (bool). |
| 2 | `quai` | Le quai de la station | On s'amarre, la station de l'Hydre domine. Combat matelots. | Ponton métallique au-dessus du vide spatial, notre vaisseau amarré à gauche (bout visible), la station immense au fond, bouées-balises. |
| 3 | `bar_hydre` | Le bar des pirates | Bagarre de bar générale, puis on écoute les rumeurs (PNJ). | Taverne spatiale : comptoir, tonneaux, tables (OBSTACLES), affiches « WANTED » des 8 membres (silhouettes), juke-box, lumière chaude + néon violet. |
| 4 | `cuisine` | La cuisine | Boss MAJIN REMINGO (cuistot : gonfle à chaque coup puis éclate en bonbons ; rayon bonbon, aspiration, plats lancés). | Grande cuisine de galion spatial : fourneaux, marmites qui fument, garde-manger, carrelage. Zone centrale dégagée (il grossit). |
| 5 | `infirmerie` | L'infirmerie | Boss DR MARIEGGBOULER (capsule volante : pilules, mini-jeu d'opération, robots). | Infirmerie de savant fou : lits, écrans de constantes, bocaux, grand plateau d'opération (référence jeu de société) au mur. |
| 6 | `atelier` | L'atelier | Boss TORBJARIO FÉLISTEVE (tourelles, murs de blocs, saut-écrasement, marteau qui répare). | Atelier-forge : enclume, établis, blocs cubiques empilés, tuyaux, étincelles. |
| 7 | `cartes` | La salle des cartes | Boss NAVIRAZE (« Recalcul » = contrôles inversés, murs-cartes, éclairs, fée). | Salle de navigation : grande table-carte holographique au centre (pas un obstacle), sphère armillaire, cartes au mur, hublot sur les étoiles. |
| 8 | `arsenal` | L'arsenal | Boss BOMB-USOPRAT (bombes en grille, pneu roulant, il explose et revient). | Soute à munitions : caisses de poudre, canons, boulets en pyramide, râteliers. Sol en grille pour les bombes. |
| 9 | `menagerie` | La ménagerie | Boss KAIBAGRID ROCKETMONSTER (lance des cages-balles, 5 monstres de plus en plus forts). | Ménagerie : cages vides, enclos, foin, griffures, une grande porte de cage au fond. |
| 10 | `dojo` | Le dojo du second | Boss RYLO ZORGETA (Final Flash, portails des ténèbres, 3 sabres laser). | Dojo-salle d'armes sombre : tatamis noirs, râteliers de sabres, bannières de l'Hydre, lumière froide. |
| 11 | `coque` | La coque | Course sur la coque vers le pont du capitaine, sous le feu des canons de la station. | Coque extérieure de la station dans l'espace : plaques rivetées, antennes, canons-tourelles, étoiles, notre vaisseau qui suit au loin. `ETAT.visee` (liste de points ciblés, peints en rouge). |
| 12 | `pont_capitaine` | Le pont du capitaine | Boss DARK GANONDARA NOIRE. Finale : Triforce Tengai, puis l'ultime : il fait couler la station (trou noir, astéroïdes). | Grand pont de commandement : barre/gouvernail, baie vitrée sur l'espace, trône. `ETAT.phase` : `normal`, `trou` (trou noir au centre de la baie, tout penche), `naufrage` (la station se disloque, débris, alarme). |

Après la dernière salle : retour au vaisseau ; l'appel radio pour le raid (on ne sait pas qui viendra) ; carte de fin.

Ennemis de base : MATELOTS-FUSIONS (pirates recousus, bras de l'un, tête de l'autre, coutures violettes), 3 sortes.
