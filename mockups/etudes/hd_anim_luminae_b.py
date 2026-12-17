# -*- coding: utf-8 -*-
# LUMINAE — PROPOSITION B (17/12/2026). APERÇU SEULEMENT : pas enregistrée
# dans persos-hd.js. Même gabarit, même squelette et mêmes gestes que A
# (hd_anim_luminae.py), silhouette très différente :
#   - les cheveux d'argent coupés au CARRÉ net, la frange droite au-dessus des
#     sourcils, la nuque dégagée ;
#   - une LONGUE VESTE blanche ouverte, liserée d'or, qui descend aux genoux
#     en deux pans (pas de cape : les pans font la silhouette), la tunique
#     indigo et la ceinture d'or, les bas sombres, les bottes hautes ;
#   - l'aile unique, la lame-clé, le disque de lumière.
import sys, math
import hd_bestiaire as B
from hd_formes import Dessin, ton, ellipse_pts, membre, rendre
from hd_bestiaire import rendre_sans
import hd_anim_luminae as A
from hd_anim_luminae import (BRAS, JAMBE, POSES, FLOTTANT, VARIANTE_PIECE, REDRESSER, PIECES, RACINE, FANTOME,
                             REPOS_BRAS, bras, RP, RL, cache_permis, ANIMS, TENIR, disque_dans, AU_SOL, botte)

MOI = sys.modules[__name__]
CLE = 'luminae_b:64x80:normale'
NOM_JS, SORTIE = 'LUMINAE_B_HD', 'luminae_b-hd-anim.donnees.js'
MAT = dict(A.MAT)

TETE_PX = ["       aaabbbbc     ",
           "     aabbbbbbbbcc   ",
           "    abbaabbbbbbbcc  ",
           "   abbabbbbbbbbbbcd ",
           "  abbabbbbbbbbbbbbcd",
           " abbabbbbbbbbbbbbbcd",
           " abbabbbbbbbbbbbbbcd",
           "abbabbbbbbbbbbbbbbcd",
           "abbabbbbbbbbbbbbbbcd",
           "abbabbbbbbbbbbbbbbcd",
           "abbabbbbccccccccccd ",
           "abbabbcbKJJJJJJJJJcd",
           "abbcNcbbJ22JJJ222Jcd",
           "abbcNNcz11NKJ1z112cd",
           "abbcNNWyzzNKJWyzzKcd",
           "abbbNNNNNNNKJJJJJJcd",
           "abbcNNNNNNNNKJJJJLcd",
           "dccd NNNNNNNNKLJJ cd",
           " dd  JNNNNNNLLJL   d",
           "      NNNNNJJK      ",
           "        NNNJK       "]
CRIE_PX = [" dd  JNNNNmmmmJL   d",
           "      NNNNmrrmK     ",
           "        NNNmJK      "]


def formes(nom='normale'):
    P = POSES[nom]
    D = Dessin(MAT)

    D.calque('Aile', 'Aile')
    for k, (a, l) in enumerate(((-145, 14.0), (-160, 15.4), (-175, 15.0), (-190, 13.2), (-205, 10.6))):
        r = math.radians(a)
        x0, y0 = 18.6, 25.6
        x1, y1 = x0 + l * math.cos(r), y0 + l * math.sin(r) * .82
        D.trait([(x0, y0), ((x0 + x1) / 2, (y0 + y1) / 2 - 1.2), (x1, y1)], 3.2 - k * .25, 'aile')
        D.trait([(x0 - 1, y0 - .4), ((x0 + x1) / 2, (y0 + y1) / 2 - 1.8), (x1 + 1.0, y1 - .4)], .6, 'aile:hi')
    D.poly(ellipse_pts(18.0, 25.0, 3.0, 2.4), 'aile')

    # ---- le dos de la longue veste, entre les jambes (« Cape » : la pièce qui flotte)
    D.calque('Cape', 'Cape')
    D.poly([(18.6, 34.0), (30.2, 34.0), (31.6, 47.4), (17.0, 47.6)], 'veste:shade')
    D.trait([(17.2, 47.0), (31.4, 46.8)], .6, 'or:shade')

    # ---- la nuque : le carré n'a presque rien derrière
    D.calque('Cheveux dos', 'Cheveux dos')
    D.poly([(16.8, 10.0), (19.0, 7.0), (23.0, 6.4), (23.4, 18.0), (21.4, 22.0), (17.4, 21.6), (16.4, 16.0)],
           'cheveuxB')
    D.trait([(17.6, 14.0), (17.8, 21.0)], .45, 'cheveuxB:shade')

    D.calque('Bras lointain', 'Bras lointain')
    membre(D, BRAS['B'], (3.6, 3.2), 'brasB')
    D.rect(31.0, 34.8, 34.4, 35.8, 'or')
    D.poly(ellipse_pts(32.6, 38.0, 1.8, 1.8), 'mainB')

    D.calque('Lame', 'Lame')
    D.trait([(32.6, 37.6), (34.4, 41.0)], 1.2, 'garde:shade')
    D.trait([(34.4, 41.0), (40.8, 54.8)], 3.0, 'lame')
    D.trait([(33.8, 41.6), (39.8, 54.4)], .7, 'lame:hi')
    D.trait([(35.6, 41.0), (41.6, 53.6)], .6, 'garde')
    D.poly([(39.6, 52.0), (41.8, 51.0), (42.6, 52.6), (41.8, 53.0), (42.2, 54.2), (41.0, 55.2)], 'lame')
    for k in range(8):
        a = math.radians(45 * k + 22)
        D.trait([(34.4, 41.0), (34.4 + 2.6 * math.cos(a), 41.0 + 2.6 * math.sin(a))], .6, 'garde')
    D.poly(ellipse_pts(34.4, 41.0, 1.6, 1.6), 'garde')
    D.poly(ellipse_pts(32.6, 38.0, 1.8, 1.8), 'mainB')

    D.calque('Jambe lointaine', 'Jambe lointaine')
    membre(D, JAMBE['B'], (3.4, 3.0), 'jambeB')
    botte(D, 27.6, 58.0, 'bottesB')
    D.rect(25.4, 48.6, 29.6, 50.4, 'bottesB')                                         # la botte haute
    D.calque('Jambe proche', 'Jambe proche')
    membre(D, JAMBE['A'], (3.8, 3.2), 'jambeA')
    botte(D, 20.2, 58.2, 'bottesA')
    D.rect(18.0, 48.8, 22.4, 50.6, 'bottesA')

    # ---- la tunique indigo, la longue veste ouverte en deux pans
    D.calque('Corps', 'Corps')
    D.rect(22.4, 20.0, 26.2, 23.4, 'cou')
    D.poly([(19.4, 24.0), (28.8, 24.0), (28.4, 31.0), (29.0, 38.4), (19.4, 38.6), (20.0, 31.0)], 'jupe')
    D.trait([(24.0, 26.0), (24.0, 38.0)], .4, 'jupe:hi')
    D.trait([(19.8, 33.4), (28.8, 33.2)], .9, 'or')                                     # la ceinture haute
    D.rect(23.2, 32.6, 25.0, 34.0, 'or:hi')
    # le pan proche : de l'épaule au genou, évasé
    D.poly([(16.4, 23.4), (21.0, 22.0), (22.6, 22.6), (21.6, 33.0), (20.6, 40.0), (19.6, 47.6), (15.0, 47.2),
            (16.0, 36.0), (16.8, 28.0)], 'veste')
    D.poly([(26.0, 22.6), (28.0, 22.0), (31.6, 23.2), (31.0, 28.0), (31.4, 36.0), (32.8, 46.8), (28.6, 47.2),
            (27.6, 40.0), (26.8, 33.0)], 'veste')
    D.trait([(22.4, 22.8), (21.6, 33.0), (20.6, 40.0), (19.6, 47.4), (15.0, 47.2)], .5, 'or')
    D.trait([(26.2, 22.8), (26.8, 33.0), (27.6, 40.0), (28.6, 47.0), (32.8, 46.8)], .5, 'or')
    D.trait([(17.4, 30.0), (16.2, 46.0)], .45, 'veste:shade')
    D.trait([(30.6, 28.0), (31.8, 45.6)], .45, 'veste:shade')
    D.trait([(20.0, 26.0), (19.2, 45.0)], .4, 'veste:hi')
    D.poly([(21.0, 22.0), (22.8, 22.4), (22.4, 26.0), (20.4, 24.4)], 'veste:hi')          # le col montant
    D.poly([(26.0, 22.4), (28.0, 22.0), (27.8, 24.4), (26.4, 26.0)], 'veste:shade')
    for y in (36.0, 40.0, 44.0):                                                       # les attaches dorées
        D.rect(20.4, y, 21.2, y + .8, 'or')

    D.calque('Tête', 'Tête')
    cles = {'a': 'cheveux:hi', 'b': 'cheveux', 'c': 'cheveux:shade', 'd': 'cheveux:deep',
            'N': 'visage:hi', 'J': 'visage', 'K': 'visage:shade', 'L': 'visage:deep',
            'W': 'blanc', 'y': 'yeux:hi', 'z': 'yeux', '1': 'yeux:deep', '2': 'sourcil:deep',
            'm': 'bouche:deep', 'r': 'bouche'}
    rows = TETE_PX if P['visage'] != 'crie' else TETE_PX[:18] + CRIE_PX
    D.motif(64, 22, 8, rows, cles)

    D.calque('Bras proche', 'Bras proche')
    membre(D, BRAS['A'], (3.8, 3.4), 'brasA')
    D.trait([(15.8, 26.0), (14.8, 30.0)], .45, 'brasA:hi')
    D.rect(12.6, 35.0, 16.2, 36.0, 'or')
    D.poly(ellipse_pts(14.6, 38.2, 1.9, 1.9), 'mainA')
    D.trait([(14.2, 39.6), (13.8, 41.4)], .7, 'mainA')
    D.calque('Disque', 'Disque')
    D.poly(ellipse_pts(13.6, 43.2, 3.6, 1.9), 'disque:deep')
    D.poly(ellipse_pts(13.6, 43.0, 3.0, 1.5), 'disque:shade')
    D.poly(ellipse_pts(13.6, 42.8, 2.2, 1.0), 'disque')
    D.rect(11.8, 42.4, 12.8, 43.0, 'disque:hi')
    return D


PARTIES, DEVANT = A.PARTIES, A.DEVANT
PAIRES = (('Corps', 'torse'), ('Jambe proche', 'cuisse_p'), ('Jambe lointaine', 'cuisse_l'))


def rendu(nom='normale'):
    return rendre(formes(nom), PARTIES)


def sans_devant(nom='normale'):
    return rendre_sans(formes(nom), PARTIES, DEVANT)


_D = {}


def _charger():
    if not _D:
        d, vis = B.charger(MOI, 'normale', {'crie': 'crie'})
        _D.update(dessin=d, visages=vis)
    return _D


def dessin():
    return _charger()['dessin']


VISAGES = _charger()['visages']
CONTOURS = B.contours(MOI, 'normale')


def completer(pieces, devant):
    B.peindre_dessous(pieces, devant, dessin(), sans_devant('normale'), PAIRES,
                      lambda n: n.startswith('bras_p') or n == 'disque')
