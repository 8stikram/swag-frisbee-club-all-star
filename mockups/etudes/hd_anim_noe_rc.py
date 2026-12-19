# -*- coding: utf-8 -*-
# NOÉ, REDESSINÉ (19/12/2026, alliés paquet 2) : le futur Moon Knight
# Fricadelle (hd_anim_noe.py, pas touché). Même concept, mêmes couleurs, même
# taille, mêmes pièces, pivots et gestes ; le DESSIN est refait :
#   - la tête : les mèches ROUSSES en vraies pointes (sillons, reflets), le
#     regard décidé redessiné (iris verts, reflet), les taches de rousseur, le
#     sourire en coin ; (19/12) la moustache rousse, le mulet court, plus de cape ;
#   - la CAPE DE SAUCE ANDALOUSE : une pièce à part, remplie derrière le corps
#     (CAPES), de vrais plis en dégradé, la doublure qui se voit à l'ourlet,
#     des gouttes de sauce qui perlent au bord ;
#   - la tenue blanche de justicier : les BANDAGES enroulés façon Moon Knight
#     sur les bras et les jambes, les plis ;
#   - le gilet de laser game à capteurs roses : épaulettes, bords surpiqués ;
#   - le MÉDAILLON : une vraie fricadelle dorée (grillée, cerclée d'or) au
#     bout de son cordon ; la ceinture à boucle d'or et sa sacoche ;
#   - l'AK doré : carcasse, garde-main et crosse en bois veiné, chargeur
#     courbe nervuré, tube, guidon ; les bottes à sangle et boucle ;
# puis le modelé riche (hd_boss_c2.Riche) : rampes de 8 tons, plus d'ombre.
import sys, math
from hd_boss_c2 import Riche, copie_de, reprendre, trait_px, poly_px, couture, meche_pointe
from hd_formes import Dessin, ton, ellipse_pts as E, membre

V = copie_de('noe')
L = 64
# plus de cape (19/12, demande de l'utilisateur : c'est son design de départ)
V.CAPES = ()
V.PIECES = [p_ for p_ in V.PIECES if p_[0] != 'cape']
V.PARTIES = [p_ for p_ in V.PARTIES if p_ != 'Cape']


def _completer_sans_cape(pieces, devant):
    V.B.peindre_dessous(pieces, devant, V.dessin(), V.sans_devant('normale'),
                        (('Corps', 'torse'), ('Jambe proche', 'cuisse_p'), ('Jambe lointaine', 'cuisse_l')),
                        lambda n: n.startswith('bras_p'))


V.completer = _completer_sans_cape
V.MAT['doublure'] = ton('#ffd8a0', '#d8743a', '#b45a26', '#86401a', '#3a1806', separe=False)
V.MAT['fricadelle'] = ton('#e8a070', '#a85a30', '#86421e', '#5a2a10', '#240c02', seuils=(.3, .6, .86),
                          groupe='fricadelle')
V.MAT['bande'] = ton('#ffffff', '#e2e6f0', '#b8bed0', '#8a90a8', '#40445c', separe=False)
POLAIRE = ('#5a5e6c', '#2a2c34', '#1e2026', '#14151a', '#060608')
for n_ in ('tenue', 'brasA'):
    V.MAT[n_] = ton(*POLAIRE, seuils=(.26, .58, .86), groupe=n_)
V.MAT['brasB'] = ton('#4e525e', '#24262e', '#1a1c22', '#111216', '#050506', seuils=(.3, .6, .86), groupe='brasB')
V.MAT['passepoil'] = ton('#d0d4de', '#9a9eac', '#7a7e8c', '#5a5e6a', '#2a2c34', separe=False)
V.MAT['argent'] = ton('#ffffff', '#d4d8e2', '#a4aab8', '#6a7080', '#22242c', separe=False)
JEAN_NOIR = ('#7a7e8a', '#40434c', '#33353d', '#24262c', '#0c0d10')
V.MAT['jambeA'] = ton(*JEAN_NOIR, seuils=(.28, .58, .86), groupe='jambeA')
V.MAT['jambeB'] = ton('#6c707c', '#383a42', '#2c2e35', '#1e2025', '#0a0a0d', seuils=(.3, .6, .86), groupe='jambeB')
V.MAT['sangle'] = ton('#6a7088', '#2c3042', '#222534', '#181a26', '#08090e', separe=False)


def rc_botte(D, x, y, m):
    D.poly([(x - 3.2, y - 5.6), (x + 2.8, y - 5.6), (x + 3.0, y - 2.2), (x + 5.8, y - 1.4), (x + 6.2, y + 1.6),
            (x - 3.4, y + 1.6)], m)
    D.rect(x - 3.4, y + .6, x + 6.2, y + 1.8, m + ':deep')                                  # la semelle
    D.rect(x - 3.2, y - 5.8, x + 2.8, y - 4.4, m + ':hi')                                   # le revers
    trait_px(D, L, [(x - 3.0, y - 4.4), (x + 2.6, y - 4.4)], .3, m + ':deep', sur=(m,))
    D.rect(x - 3.2, y - 3.0, x + 2.6, y - 2.0, 'sangle')                                    # la sangle
    D.rect(x + .2, y - 3.2, x + 1.6, y - 1.8, 'ak')                                         # sa boucle d'or
    trait_px(D, L, [(x + 3.2, y - 1.2), (x + 5.6, y - .6)], .35, m + ':hi', sur=(m,))
    trait_px(D, L, [(x - 3.2, y + .5), (x + 6.0, y + .5)], .3, m + ':shade', sur=(m,))


def bandages(D, a, b, m, n=4):
    """Les bandages enroulés de Moon Knight : des bandes en biais sur le membre."""
    for i in range(n):
        u = (i + .5) / n
        x, y = a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u
        trait_px(D, L, [(x - 2.4, y - .6), (x + 2.4, y + .8)], .35, m + ':deep', sur=(m,))
        trait_px(D, L, [(x - 2.2, y - 1.2), (x + 2.0, y)], .3, m + ':hi', sur=(m,))


def capteur(D, x, y):
    D.poly(E(x, y, 1.5, 1.45, 14), 'capteur:deep')
    poly_px(D, L, E(x, y, 1.05, 1.0, 12), 'capteur', sur=('capteur',))
    poly_px(D, L, [(x - .6, y - .6), (x, y - .6), (x, y), (x - .6, y)], 'capteur:hi', sur=('capteur',))


def baggy(D, pts, m, w0, w1, bas, couture_vague=None):
    """Une jambe de jean BAGGY : large dès la hanche, qui s'évase et s'empile
    sur la chaussure ; l'arête claire, le pli du genou, les plis empilés en
    bas, et (option) des coutures en vagues."""
    (a, b, c) = pts
    D.poly([(a[0] - w0 / 2, a[1] - .4), (a[0] + w0 / 2, a[1] - .4), (b[0] + (w0 + w1) / 4, b[1]),
            (c[0] + w1 / 2, bas - .8), (c[0] + w1 / 2 - .4, bas), (c[0] - w1 / 2 + .2, bas),
            (c[0] - w1 / 2, bas - .8), (b[0] - (w0 + w1) / 4, b[1])], m)
    trait_px(D, L, [(a[0] - w0 / 2 + 1.2, a[1] + 1.0), (b[0] - (w0 + w1) / 4 + 1.2, b[1]),
                    (c[0] - w1 / 2 + 1.4, bas - 2.6)], .45, m + ':hi', sur=(m,))                  # l'arête claire
    trait_px(D, L, [(b[0] - 2.4, b[1] - 1.0), (b[0] + .8, b[1] + .4)], .4, m + ':deep', sur=(m,))  # le genou
    for j, dy in enumerate((3.4, 2.0, .8)):                                                      # les plis empilés
        y = bas - dy
        trait_px(D, L, [(c[0] - w1 / 2 + .6, y), (c[0] - .6, y + .6 - j * .2), (c[0] + w1 / 2 - .6, y - .2)], .35,
                 m + ':deep', sur=(m,))
    trait_px(D, L, [(c[0] - w1 / 2 + .4, bas - .3), (c[0] + w1 / 2 - .6, bas - .3)], .35, m + ':shade', sur=(m,))
    if couture_vague:
        for k_, off in enumerate((-w0 / 4, w0 / 5)):
            p_ = []
            for i in range(9):
                u_ = i / 8
                x = a[0] + off + (c[0] - a[0]) * u_ + math.sin(u_ * 7 + k_ * 2) * 1.1
                y = a[1] + 1.4 + (bas - 4.0 - a[1] - 1.4) * u_
                p_.append((x, y))
            trait_px(D, L, p_, .3, couture_vague, sur=(m,))


def rc_formes(nom='normale'):
    v = V.POSES[nom]['visage']
    D = Dessin(V.MAT)
    BR, JA = V.BRAS, V.JAMBE

    # ---- le bras lointain : la manche de polaire tech noire, son passepoil gris
    D.calque('Bras lointain', 'Bras lointain')
    membre(D, BR['B'], (4.0, 3.6), 'brasB')
    trait_px(D, L, [BR['B'][0], BR['B'][1], BR['B'][2]], .3, 'passepoil:shade', sur=('brasB',))
    trait_px(D, L, [(33.4, 30.0), (35.2, 31.2)], .4, 'brasB:deep', sur=('brasB',))
    D.poly(E(33.6, 35.8, 2.3, 2.3, 16), 'mainB')
    trait_px(D, L, [(32.4, 36.6), (34.6, 37.2)], .3, 'mainB:deep', sur=('mainB',))

    D.calque('Jambe lointaine', 'Jambe lointaine')
    rc_botte(D, 31.6, 57.6, 'piedB')
    baggy(D, JA['B'], 'jambeB', 6.6, 8.2, 56.6, 'jambeB:hi')
    D.calque('Jambe proche', 'Jambe proche')
    rc_botte(D, 18.4, 57.8, 'piedA')
    baggy(D, JA['A'], 'jambeA', 7.0, 8.8, 56.8, 'jambeA:hi')

    # ---- le corps : la polaire tech noire zippée, passepoils gris, la chaîne
    # d'argent et le médaillon-fricadelle
    D.calque('Corps', 'Corps')
    D.rect(23.8, 18.8, 28.8, 23.4, 'cou')
    trait_px(D, L, [(24.2, 21.0), (28.4, 21.6)], .6, 'cou:deep', sur=('cou',))
    D.poly([(19.0, 22.4), (31.6, 22.2), (33.4, 23.8), (32.0, 30.0), (31.4, 41.6), (20.4, 41.8), (20.2, 30.0),
            (17.4, 24.0)], 'tenue')
    D.poly([(22.2, 21.4), (30.4, 21.2), (30.6, 23.6), (22.0, 23.8)], 'tenue')                    # le col montant
    trait_px(D, L, [(22.4, 21.6), (30.2, 21.4)], .4, 'tenue:hi', sur=('tenue',))
    D.trait([(26.6, 22.0), (26.8, 41.4)], .5, 'passepoil:shade')                                 # la fermeture éclair
    poly_px(D, L, E(26.8, 25.0, .5, .7, 6), 'argent', sur=('tenue', 'passepoil'))              # le curseur
    # les passepoils gris en courbes, comme la vraie polaire
    trait_px(D, L, [(22.6, 23.6), (21.6, 28.0), (21.4, 33.0), (22.0, 40.6)], .35, 'passepoil', sur=('tenue',))
    trait_px(D, L, [(30.4, 23.4), (31.2, 28.6), (30.8, 34.0), (30.2, 40.6)], .35, 'passepoil', sur=('tenue',))
    
    # le volume : lumière sur l'épaule proche, plis de la polaire, poche zippée
    trait_px(D, L, [(17.0, 23.6), (21.8, 23.2)], .5, 'tenue:hi', sur=('tenue',))
    trait_px(D, L, [(31.8, 23.2), (34.8, 24.6)], .4, 'tenue:hi', sur=('tenue',))
    trait_px(D, L, [(18.6, 25.0), (20.6, 31.4)], .4, 'tenue:hi', sur=('tenue',))
    for a_, b_ in (((23.6, 30.0), (24.6, 36.0)), ((29.0, 29.6), (28.6, 35.0)), ((20.8, 36.0), (22.6, 40.8))):
        trait_px(D, L, [a_, b_], .4, 'tenue:deep', sur=('tenue',))
    trait_px(D, L, [(28.4, 36.6), (31.6, 34.6)], .35, 'passepoil:shade', sur=('tenue',))
    D.rect(20.0, 40.0, 31.8, 41.8, 'tenue:shade')                                                # le bas élastique
    trait_px(D, L, [(20.2, 40.2), (31.6, 40.0)], .3, 'tenue:deep', sur=('tenue',))
    # la chaîne d'argent en maillons, le médaillon-fricadelle au bout
    for pts, y_bas in (([(22.6, 23.2), (23.8, 25.8), (26.6, 27.6), (29.4, 25.8), (30.6, 23.0)], 0),
                       ([(22.0, 23.8), (23.2, 28.6), (25.0, 32.0), (26.8, 32.8), (28.6, 32.0), (30.4, 28.4),
                         (31.2, 23.6)], 1)):
        trait_px(D, L, pts, .4, 'argent', sur=('tenue', 'passepoil', 'cou'))
        for (x_, y_) in pts[1:-1]:
            poly_px(D, L, E(x_, y_, .3, .3, 6), 'argent:deep', sur=('argent',))
    D.poly([(23.6, 27.6), (29.4, 27.2), (29.8, 30.2), (24.0, 30.6)], 'medaille')
    D.poly(E(26.7, 28.9, 2.4, .95, 14), 'fricadelle')
    for x in (25.4, 26.8, 28.2):                                                               # les marques du grill
        trait_px(D, L, [(x, 28.2), (x - .6, 29.6)], .3, 'fricadelle:deep', sur=('fricadelle',))
    trait_px(D, L, [(24.8, 28.4), (28.4, 28.2)], .3, 'fricadelle:hi', sur=('fricadelle',))
    trait_px(D, L, [(23.8, 27.6), (29.2, 27.2)], .3, 'medaille:hi', sur=('medaille',))
    # la ceinture de sauce, sa boucle d'or
    D.poly([(18.0, 41.0), (33.6, 40.8), (33.6, 42.6), (18.0, 42.8)], 'ceinture')
    trait_px(D, L, [(18.2, 41.2), (33.4, 41.0)], .3, 'ceinture:hi', sur=('ceinture',))
    D.rect(24.8, 40.8, 27.0, 42.8, 'medaille')
    poly_px(D, L, [(25.4, 41.4), (26.4, 41.4), (26.4, 42.2), (25.4, 42.2)], 'ceinture:deep', sur=('medaille',))

    # ---- la tête rousse : le MULET, court dessus et sur les côtés, long à la
    # nuque jusqu'aux épaules
    D.calque('Tête', 'Tête')
    D.poly(E(26.4, 13.4, 7.4, 7.6, 30), 'visage')
    D.poly(E(27.8, 17.4, 5.6, 4.6, 24), 'visage')
    D.poly(E(21.4, 15.4, 1.7, 2.3, 12), 'visage')                                               # l'oreille
    trait_px(D, L, [(21.2, 14.4), (21.0, 16.4)], .4, 'visage:deep', sur=('visage',))
    trait_px(D, L, [(20.4, 14.0), (20.2, 16.6)], .3, 'visage:hi', sur=('visage',))
    D.poly([(22.4, 17.4), (21.8, 19.2), (20.4, 20.4), (18.6, 20.6), (17.6, 19.6), (17.8, 16.0),
            (18.2, 11.0), (19.8, 7.0), (23.2, 4.2), (27.6, 3.4), (31.8, 4.0), (34.8, 6.0), (36.2, 9.0),
            (35.8, 11.0), (33.8, 10.0), (31.4, 10.8), (29.0, 9.8), (26.6, 10.8), (24.4, 10.2), (23.0, 12.6),
            (22.6, 15.0)], 'cheveux')
    D.poly([(20.0, 8.8), (22.6, 5.8), (26.8, 4.6), (25.0, 7.0), (21.6, 10.4)], 'cheveux:hi')    # la lumière du dessus
    # les mèches courtes du dessus, peignées vers l'avant
    for pts in ([(24.4, 5.2), (25.4, 8.0), (25.6, 10.2)], [(27.6, 4.4), (29.0, 7.2), (29.4, 9.6)],
                [(30.8, 4.6), (32.6, 7.2), (33.4, 9.8)], [(33.6, 6.0), (35.2, 8.6)]):
        trait_px(D, L, pts, .35, 'cheveux:deep', sur=('cheveux',))
        trait_px(D, L, [(x - .8, y) for x, y in pts[:2]], .3, 'cheveux:hi', sur=('cheveux',))
    # la nuque longue : des mèches qui descendent et rebiquent sur l'épaule
    for pts in ([(19.4, 12.0), (19.2, 16.6), (18.8, 19.8)],
                [(21.0, 14.0), (20.8, 17.6), (20.2, 19.8)],
                [(18.6, 9.6), (18.2, 14.6), (18.0, 18.6)]):
        trait_px(D, L, pts, .35, 'cheveux:deep', sur=('cheveux',))
    trait_px(D, L, [(18.6, 12.0), (18.4, 16.4), (18.6, 19.2)], .35, 'cheveux:hi', sur=('cheveux',))
    trait_px(D, L, [(21.6, 17.4), (20.8, 19.8)], .4, 'cheveux:shade', sur=('cheveux',))
    trait_px(D, L, [(22.6, 13.0), (22.4, 16.8)], .35, 'cheveux:deep', sur=('cheveux',))           # le côté dégagé
    trait_px(D, L, [(24.6, 11.2), (34.6, 10.8)], .4, 'visage:shade', sur=('visage',))
    k = {'W': 'blanc', 'w': 'blanc:shade', 'i': 'iris', 'I': 'iris:hi', 'p': 'iris:deep', 'K': 'trait',
         's': 'visage:shade', 'S': 'visage:deep', 't': 'tache', 'b': 'bouche', 'B': 'bouche:deep', 'd': 'dents',
         'h': 'visage:hi'}
    if v == 'cri':
        D.motif(L, 35, 16, ["KK      K", " KKK  KKK", "   K  K"], k)                                 # sourcils furieux
        D.motif(L, 35, 19, ["KKKK  KKKK", "WIpiK WIpK", " wii   iw"], k)
        D.motif(L, 38, 24, ["BBBBB", "Bdddddb", "BBBBBb", " BbbB"], k)
    else:
        D.motif(L, 35, 16, [" KKKK  KKKK", "K         K"], k)                                     # le sourcil sûr de lui
        D.motif(L, 35, 18, ["KKKKK KKKKK", "SWIpiK WIpi", " wiii  wii"], k)
        D.motif(L, 40, 26, ["    b", "BBBb"], k)                                                   # le sourire en coin
    D.motif(L, 35, 23, [" t t  t t"], k, sur=('visage',))                              # les taches de rousseur
    km = {'h': 'cheveux:hi', 'o': 'cheveux', 'O': 'cheveux:shade', 'D': 'cheveux:deep'}
    D.motif(L, 39, 24, [" hhooo", "oOOOOOO", "D     D"], km)                                     # la moustache rousse
    D.motif(L, 44, 22, [" s", "sS"], k)

    # ---- le bras proche et l'AK doré, tenu à la hanche, canon devant
    D.calque('Bras proche', 'Bras proche')
    D.poly([(9.4, 37.0), (14.6, 37.6), (14.4, 40.2), (9.8, 41.8)], 'akfonce')                    # la crosse en bois
    trait_px(D, L, [(10.0, 38.2), (14.0, 38.6)], .35, 'akfonce:hi', sur=('akfonce',))
    trait_px(D, L, [(10.4, 40.2), (13.8, 39.6)], .3, 'akfonce:deep', sur=('akfonce',))           # le veinage
    D.poly([(14.4, 37.0), (27.6, 37.4), (27.4, 40.2), (14.4, 40.0)], 'ak')                       # la carcasse
    trait_px(D, L, [(15.0, 37.4), (26.8, 37.8)], .4, 'ak:hi', sur=('ak',))
    trait_px(D, L, [(15.0, 39.6), (27.0, 39.8)], .35, 'ak:deep', sur=('ak',))
    poly_px(D, L, [(18.6, 38.0), (21.0, 38.0), (21.0, 38.8), (18.6, 38.8)], 'ak:deep', sur=('ak',))  # la fenêtre
    D.poly([(22.0, 36.8), (27.8, 37.0), (27.8, 38.2), (22.0, 38.0)], 'akfonce')                  # le garde-main
    trait_px(D, L, [(22.4, 37.2), (27.4, 37.4)], .3, 'akfonce:hi', sur=('akfonce',))
    D.rect(27.2, 37.0, 31.4, 37.6, 'ak:shade')                                                    # le tube
    D.rect(27.2, 38.0, 32.2, 39.0, 'ak')                                                          # le canon
    trait_px(D, L, [(27.4, 38.2), (31.8, 38.2)], .3, 'ak:hi', sur=('ak',))
    D.rect(30.8, 36.6, 31.4, 38.0, 'ak:deep')                                                     # le guidon
    D.poly([(21.0, 39.8), (23.4, 39.8), (25.4, 44.4), (23.0, 45.0)], 'akfonce')                  # le chargeur courbe
    for j in range(3):                                                                            # ses nervures
        y = 41.0 + j * 1.3
        trait_px(D, L, [(21.6 + j * .5, y), (23.8 + j * .5, y - .2)], .3, 'akfonce:deep', sur=('akfonce',))
    D.rect(17.4, 39.6, 18.8, 42.6, 'akfonce')                                                     # la poignée
    membre(D, BR['A'], (4.4, 3.8), 'brasA')
    trait_px(D, L, [BR['A'][0], BR['A'][1], BR['A'][2]], .3, 'passepoil', sur=('brasA',))
    trait_px(D, L, [(16.8, 26.6), (16.0, 30.6)], .4, 'brasA:hi', sur=('brasA',))
    trait_px(D, L, [(14.0, 31.6), (16.6, 33.4)], .4, 'brasA:deep', sur=('brasA',))
    D.poly(E(18.0, 39.0, 2.4, 2.4, 16), 'mainA')
    trait_px(D, L, [(16.6, 40.0), (19.2, 40.4)], .3, 'mainA:deep', sur=('mainA',))              # les doigts
    trait_px(D, L, [(16.8, 38.2), (17.6, 37.8)], .3, 'mainA:hi', sur=('mainA',))
    return D


V.formes = rc_formes
R = Riche(V, poids=.5, poids_tete=.7, contraste=1.45, ombre=.06, ombre_mat={'visage': -.14, 'cou': -.06},
          doux=('visage', 'cou', 'mainA', 'mainB', 'tenue', 'brasA', 'brasB', 'jambeA', 'jambeB'),
          metal=('ak', 'medaille', 'cordon'))
R.brancher()
reprendre(sys.modules[__name__], V, 'noe_rc:64x80:normale')
NOM_JS = 'NOE_RC_HD'
CAPES = ()
