# -*- coding: utf-8 -*-
# MR FEAST (clin d'œil du ch. 4), REPRISE C (19/12/2026, alliés paquet 3,
# refait selon les retouches du joueur) : le même YouTubeur philanthrope
# surexcité (hd_parodies.py et hd_anim_mrfeast.py, pas touchés), même gabarit,
# mêmes pièces, même sweat bleu, même sourire immense, mêmes lunettes de
# soleil remontées, même éventail de billets, même chèque géant, mêmes gestes.
# Redessiné :
#   - sur la poitrine, à la place du « MF », une grande TÊTE DE PANTHÈRE
#     BLANCHE vue de profil, gueule ouverte, brodée et cernée de bleu nuit ;
#   - le sweat travaillé : la CAPUCHE rabattue et sa DOUBLURE grise, les
#     CORDONS à embouts, les PLIS du torse et des manches, la bande et les
#     poignets côtelés, la poche kangourou d'où DÉBORDENT LES LIASSES ;
#   - la CHAÎNE EN OR au cou (sans médaille) ;
#   - le visage et la coiffure : la HOUPPE en mèches pointues, les reflets
#     et les creux, les sourcils hauts d'excitation, la joue, le menton ;
#   - le CHÈQUE lisible : le bandeau bleu, le gros « $ », la signature ;
#   - la montre en or ; les baskets blanches unies (aucune marque) ;
# puis le modelé riche (hd_boss_c2.Riche) : rampes de tons ajoutées, plus d'ombre.
import math
import hd_anim_alphonse as A
import hd_parodies_poses
from hd_alphonse import ORDRE, FAMILLE, ton, Figure, rampe, capsule
from hd_boss_c2 import Riche
import hd_monstres_rc as MR
import hd_sbires_rc as S

P = S.figure('hd_parodies.py', 'hd_parodies__mrfeast_rc')
MAT = dict(P.MAT_FEAST)
MAT.update({
    'or':       ton(('#fff6c0', '#f2c640', '#c8961c', '#8a6210', '#4a3208'), seuils=(.3, .62, 9)),
    'signe':    ton(('#ff9a9a', '#e0283a', '#b01a2c', '#7a101e', '#2e0408'), separe=False),
    'doublure': ton(('#ffffff', '#d8dce6', '#b0b6c4', '#7a8296', '#3a4050'), seuils=(.3, .66, 9)),
    'cote':     ton(('#7ab8ff', '#1c58b8', '#164a9c', '#103878', '#061a40'), separe=False),
    'panthere': ton(('#ffffff', '#f4f6fa', '#c8d0e0', '#8a96b0', '#3a4460'), separe=False),
    'cordon':   ton(('#ffffff', '#eef1f6', '#c2c8d4', '#8c95a6', '#4a5262'), separe=False),
    'cheveux':  ton(rampe('#a06a3a', eclat=.2), seuils=(.24, .6, 9)),
})
C = dict(P.C, g='or', G='or:hi')

# la tête de panthère blanche, de profil (vers la droite), brodée sur le sweat
PANTHERE = ["   o     o         ",
            "  owo  owo         ",
            "  owwoowwo         ",
            " owwwwwwwwoooo     ",
            " owwhhwwwwwwwwoo   ",
            "owwhwwwwkkkwwwwwoo ",
            "owhwwwwwwwwkwwwwwoo",
            "owwwwwwwwwwwwwwwkko",
            "owwwwwwwwwwWrrrrroo",
            " owwwwwwwwrrrrro   ",
            "  owwwwwwwwWrrro   ",
            "   owwwwwwwwwwo    ",
            "    oooowwoooo     "]
PANTHERE_K = {'w': 'panthere', 'h': 'panthere:hi', 'W': 'panthere:hi', 's': 'panthere:shade', 'k': 'pupille',
              'r': 'signe:deep', 'o': 'sweat:deep'}


def dessin_rc(visage_='normale', sans=()):
    F = Figure(MAT, sans)
    # ---- le bras lointain (haut) : la manche, son pli
    F.p('bras_l_haut')
    capsule(F, (44.4, 33.0), (46.6, 41.6), 7.0, 'sweat')
    F.trait([(44.6, 35.0), (46.8, 39.4)], .6, 'sweat:shade')
    P.jambes(F, 'jean', 'basket')
    for c, cx in (('l', 38.5), ('p', 26.0)):
        F.p('cuisse_' + c)
        F.trait([(cx - 1.0, 56.0), (cx + 2.4, 57.0)], .6, 'jean:deep')              # le pli du genou
        F.p('pied_' + c)
        F.motif(int(cx - 2), 71, ["W W", " W "], {'W': 'cordon:shade'})               # les lacets
    # ---- le torse : le sweat, ses plis, la poche, la panthère
    F.p('torse')
    # la capuche rabattue derrière le cou : le bord bleu, la doublure grise
    F.poly([(20.4, 31.0), (21.6, 26.6), (26.0, 25.2), (38.0, 25.2), (42.4, 26.6), (43.6, 31.0)], 'sweat')
    F.poly([(22.6, 30.0), (23.4, 27.2), (27.0, 26.2), (37.0, 26.2), (40.6, 27.2), (41.4, 30.0)], 'doublure')
    F.poly([(16.8, 33.2), (20.4, 30.6), (27.0, 29.4), (37.0, 29.4), (43.6, 30.6), (47.0, 33.4), (45.2, 39.4),
            (44.0, 45.0), (44.6, 50.0), (19.6, 50.0), (20.2, 45.0), (18.6, 39.4)], 'sweat')
    F.trait([(21.4, 31.4), (27.0, 30.0), (37.0, 30.0), (42.6, 31.4)], 1.0, 'sweat:shade')   # le bord de la capuche
    F.rect(20, 48, 44, 50, 'cote')                                                 # la bande côtelée
    for x in range(21, 44, 2):
        F.rect(x, 48, x, 50, 'cote:hi')
    for pts in ([(20.4, 35.0), (23.0, 40.6)], [(43.6, 35.4), (41.4, 41.0)], [(21.4, 44.6), (25.0, 47.4)],
                [(42.6, 44.6), (39.0, 47.4)], [(27.0, 46.0), (29.6, 47.6)]):        # les plis
        F.trait(pts, .7, 'sweat:shade')
    F.trait([(19.4, 33.4), (21.2, 38.0)], .6, 'sweat:hi')
    # la tête de panthère brodée : le fil blanc cerné de bleu nuit
    F.motif(23, 33, PANTHERE, PANTHERE_K)
    # les cordons de la capuche, leurs embouts
    for (x0, x1) in ((28.6, 28.0), (35.4, 36.2)):
        F.trait([(x0, 30.2), (x1, 32.6)], .7, 'cordon')
        F.rect(int(x1) - 1, 33, int(x1), 33, 'cordon:shade')
    # les liasses qui débordent de la poche kangourou
    F.poly([(22.4, 45.6), (23.0, 40.6), (26.4, 40.2), (26.6, 45.6)], 'acc')
    F.poly([(37.8, 45.6), (38.2, 40.4), (41.6, 40.8), (41.4, 45.6)], 'acc')
    F.trait([(23.6, 41.2), (23.6, 44.2)], .5, 'acc:hi'); F.trait([(39.2, 41.0), (39.0, 44.2)], .5, 'acc:hi')
    F.trait([(25.4, 41.0), (25.4, 44.6)], .5, 'acc:deep'); F.trait([(40.6, 41.4), (40.6, 44.4)], .5, 'acc:deep')
    F.poly([(22.0, 44.0), (42.0, 44.0), (42.6, 48.0), (21.4, 48.0)], 'sweat')     # la poche kangourou
    F.trait([(22.2, 44.0), (41.8, 44.0)], .8, 'sweat:deep')
    F.trait([(22.6, 44.8), (41.4, 44.8)], .4, 'sweat:hi')
    # la chaîne en or au cou
    F.trait([(25.4, 30.6), (28.6, 32.6), (32.0, 33.0), (35.4, 32.6), (38.6, 30.6)], .8, 'or')
    for x in (27, 30, 33, 36):
        F.pt(x, 32, 'or:hi')
    # ---- la tête
    F.p('tete')
    P.tete(F)
    F.trait([(24.4, 24.4), (27.4, 27.2), (30.8, 28.4)], .6, 'peau:shade')          # la mâchoire
    F.trait([(37.0, 27.0), (40.0, 24.0)], .6, 'peau:shade')
    # la houppe en mèches pointues
    F.poly([(20.4, 20.6), (19.4, 13.4), (21.0, 9.4), (24.0, 6.4), (27.0, 5.6), (29.0, 3.0), (31.2, 5.0),
            (33.8, 2.4), (35.4, 5.0), (38.6, 4.0), (39.0, 7.0), (42.0, 8.6), (43.2, 12.6), (42.0, 15.2),
            (40.6, 14.0), (38.6, 15.4), (36.8, 14.0), (34.6, 15.2), (32.6, 14.0), (30.0, 15.0), (27.4, 14.0),
            (25.4, 15.8), (24.6, 18.4), (22.6, 21.4)], 'cheveux')
    for pts in ([(22.6, 9.6), (26.6, 6.4)], [(27.6, 7.0), (29.4, 4.2)], [(32.2, 6.4), (33.8, 3.6)],
                [(36.4, 6.6), (38.6, 5.0)], [(25.0, 12.6), (28.4, 9.6)]):
        F.trait(pts, .6, 'cheveux:hi')                                             # les reflets des mèches
    for pts in ([(30.4, 6.2), (29.6, 9.6)], [(35.0, 6.4), (34.4, 9.6)], [(39.6, 8.6), (40.4, 11.0)],
                [(22.0, 13.0), (21.6, 17.6)]):
        F.trait(pts, .5, 'cheveux:shade')                                          # les creux entre les mèches
    # les lunettes de soleil remontées, leur reflet
    F.poly([(24.4, 10.6), (41.0, 10.2), (41.2, 13.4), (35.6, 13.8), (33.4, 12.4), (31.0, 13.8), (24.6, 13.6)],
           'lunettes')
    F.trait([(25.6, 11.4), (28.6, 11.4)], .6, 'lunettes:hi')
    F.trait([(35.4, 11.2), (37.6, 11.2)], .5, 'lunettes:hi')
    # les yeux écarquillés, les sourcils hauts d'excitation, LE SOURIRE IMMENSE
    P.visage(F, 'cri')
    F.motif(27, 16, ["nnnn"], C); F.motif(34, 16, ["nnnn"], C)
    if visage_ == 'cri':
        F.motif(27, 23, ["rddddddddr", "rrllllllrr", " rrrrrrrr"], C)
    else:
        F.motif(27, 23, ["rddddddddr", " rdddddddr", "  rrrrrr"], C)
    F.motif(38, 22, ["k"], C, sur=('peau',))                                        # la fossette
    F.motif(24, 20, ["P", "PP"], C, sur=('peau',))                                   # la joue
    F.motif(26, 18, ["hh"], C, sur=('peau',))
    F.motif(30, 27, ["hh"], C, sur=('peau',))                                        # le menton
    # ---- le bras lointain (avant) : l'ÉVENTAIL DE BILLETS levé
    F.p('bras_l_avant')
    capsule(F, (46.6, 41.6), (47.0, 46.6), 6.4, 'sweat')
    F.rect(44, 45, 50, 47, 'cote')
    for k in range(5):
        a = math.radians(-150 + k * 22)
        F.poly([(47.0, 50.0), (47.0 + math.cos(a - .12) * 11, 50.0 + math.sin(a - .12) * 11),
                (47.0 + math.cos(a + .12) * 11, 50.0 + math.sin(a + .12) * 11)], 'acc')
        F.motif(int(47 + math.cos(a) * 8), int(50 + math.sin(a) * 8), ["B"], dict(C, B='acc:hi'))
    F.ell(47.0, 50.2, 2.5, 2.4, 'peau')
    # ---- le bras proche : LE CHÈQUE GÉANT, la montre en or
    F.p('bras_p_haut')
    capsule(F, (19.2, 33.0), (16.2, 41.6), 7.4, 'sweat')
    F.trait([(18.6, 35.0), (16.4, 39.6)], .6, 'sweat:hi')
    F.p('bras_p_avant')
    F.poly([(2.0, 44.0), (16.6, 44.0), (16.6, 62.0), (2.0, 62.0)], 'acc2')
    F.rect(2, 44, 16, 46, 'sweat')                                                 # le bandeau bleu
    F.motif(5, 48, ["  g  ", " gggg", "g g  ", " ggg ", "  g g", "gggg ", "  g  "], dict(C, g='acc:deep'))
    F.trait([(4.0, 56.4), (8.0, 56.4)], .5, 'acc2:shade')
    F.trait([(9.4, 57.6), (11.0, 56.4), (12.4, 58.0), (14.0, 56.6)], .6, 'signe')   # la signature
    capsule(F, (16.2, 41.6), (15.8, 46.6), 6.8, 'sweat')
    F.rect(12, 45, 19, 47, 'cote')
    F.rect(13, 47, 19, 48, 'or')                                                   # la montre en or
    F.ell(16.0, 49.8, 2.7, 2.6, 'peau')
    F.motif(15, 50, ["  k", " kk"], C, sur=('peau',))
    return F


_fam = sorted(set(FAMILLE.values()))
_avec = lambda *noms: tuple(n + '@' + f for n in noms for f in _fam)


class _V:
    formes = None
    rendre = None


RICHE = Riche(_V, tete=('tete',), poids=.55, poids_tete=.74, contraste=1.6, ombre=.08, plafond=60, budget=12,
              metal=_avec('or', 'lunettes'), ombre_mat={n: -.1 for n in _avec('cheveux')})
GARDER = ('blanc', 'pupille', 'bouche', 'dents', 'langue', 'iris', 'or', 'signe', 'logo', 'panthere', 'cordon',
          'cote', 'doublure')
P.rendre = lambda F: MR.rendu_figure(RICHE, F, ORDRE, garder=GARDER)
P.MRFEAST.f = dessin_rc
P.MRFEAST.MAT = MAT
_D = P.MRFEAST

bras = A.monter(globals(), 'mrfeast_rc:64x80:debout', _D, visages=_D.VISAGES,
                fantome={'couleur': '#2a7ae8', 'force': .6, 'opacite': .38})
NOM_JS = 'MRFEAST_HD'
ANIMS, TENIR = hd_parodies_poses.poses('mrfeast', bras)
AU_SOL = [('a_terre', 'toutes'), ('plongeon', [-1]), ('plongeon', 'pas_dessous')]
assert len(dessin()['pal']) <= 62, len(dessin()['pal'])
