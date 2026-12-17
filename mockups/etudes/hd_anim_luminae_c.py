# -*- coding: utf-8 -*-
# LUMINAE — PROPOSITION C (17/12/2026). APERÇU SEULEMENT : pas enregistrée
# dans persos-hd.js. Même gabarit, même squelette et mêmes gestes que A
# (hd_anim_luminae.py), parti pris GUERRIÈRE :
#   - les cheveux d'argent tirés en QUEUE HAUTE qui fouette dans le dos, la
#     frange courte au-dessus des sourcils, un DIADÈME d'or sur le front ;
#   - le plastron d'or sur la veste blanche courte, l'ÉPAULIÈRE d'or sur
#     l'épaule proche, la jupe à TASSETTES (lames d'or sur l'indigo), les
#     gantelets, les bottes blanches renforcées ; un court pan de cape ;
#   - l'aile unique, la lame-clé, le disque de lumière.
import sys, math
import hd_bestiaire as B
from hd_formes import Dessin, ton, ellipse_pts, membre, rendre
from hd_bestiaire import rendre_sans
import hd_anim_luminae as A
from hd_anim_luminae import (BRAS, JAMBE, POSES, FLOTTANT, VARIANTE_PIECE, REDRESSER, PIECES, RACINE, FANTOME,
                             REPOS_BRAS, bras, RP, RL, cache_permis, ANIMS, TENIR, disque_dans, AU_SOL, botte)

MOI = sys.modules[__name__]
CLE = 'luminae_c:64x80:normale'
NOM_JS, SORTIE = 'LUMINAE_C_HD', 'luminae_c-hd-anim.donnees.js'
MAT = dict(A.MAT)
MAT['plastron'] = ton(*A.OR, seuils=(.26, .58, .86), groupe='plastron')

# la queue haute : le côté du crâne lissé vers l'arrière (pas de mèche
# sur la joue), le diadème (o/O) posé sur la frange
TETE_PX = ["       aaabbbbc     ",
           "     aabbbbbbbbcc   ",
           "    abbbbbbbbbbbcc  ",
           "   abbbbbbbbbbbbbcd ",
           "  abbbbbbbbbbbbbbbcd",
           " abbbbbbbbbbbbbbbbcd",
           " abbbbbbbbbbbbbbbbcd",
           "abbbbbbbbbbbbbbbbbcd",
           "abbbbbbbooooooooobcd",
           "abbbbbbbbbOOObbbbcd ",
           "abbbbbbbcbbbcbbcbcd ",
           "abbbbbbbKJJJJJJJJJcd",
           "abbcbcbbJ22JJJ222Jc ",
           " bbcNNNz11NKJ1z112  ",
           " bcNNNWyzzNKJWyzzK  ",
           "  cNNNNNNNNKJJJJJJ  ",
           "  NNNNNNNNNNKJJJJL  ",
           "   NNNNNNNNNNKLJJ   ",
           "    JNNNNNNLLJL     ",
           "      NNNNNJJK      ",
           "        NNNJK       "]
CRIE_PX = ["    JNNNNmmmmJL     ",
           "      NNNNmrrmK     ",
           "        NNNmJK      "]


def formes(nom='normale'):
    P = POSES[nom]
    D = Dessin(MAT)

    D.calque('Aile', 'Aile')
    for k, (a, l) in enumerate(((-140, 13.0), (-155, 15.0), (-170, 15.6), (-185, 14.4), (-200, 12.0),
                                (-215, 9.0))):
        r = math.radians(a)
        x0, y0 = 18.6, 25.6
        x1, y1 = x0 + l * math.cos(r), y0 + l * math.sin(r) * .82
        D.trait([(x0, y0), ((x0 + x1) / 2, (y0 + y1) / 2 - 1.4), (x1, y1)], 3.0 - k * .25, 'aile')
        D.trait([(x0 - 1, y0 - .4), ((x0 + x1) / 2, (y0 + y1) / 2 - 2.0), (x1 + 1.0, y1 - .4)], .6, 'aile:hi')
    D.poly(ellipse_pts(18.0, 25.0, 3.0, 2.4), 'aile')

    # ---- un court pan de cape, derrière la hanche lointaine
    D.calque('Cape', 'Cape')
    D.poly([(27.0, 30.0), (31.0, 30.0), (33.2, 39.0), (30.6, 40.4), (28.0, 39.0)], 'cape')
    D.trait([(31.8, 32.0), (32.8, 38.6)], .45, 'cape:hi')
    D.trait([(33.2, 39.0), (30.6, 40.4), (28.0, 39.0)], .5, 'or')

    # ---- la queue haute qui fouette derrière
    D.calque('Cheveux dos', 'Cheveux dos')
    D.poly([(19.6, 6.4), (22.6, 5.0), (22.0, 8.6), (18.8, 10.6), (15.4, 14.0), (13.4, 20.0), (12.6, 27.0),
            (11.0, 31.0), (10.8, 26.0), (12.0, 17.0), (15.4, 10.0)], 'cheveuxB')
    D.trait([(17.6, 9.6), (13.6, 17.0), (12.0, 27.0)], .5, 'cheveuxB:hi')
    D.trait([(16.4, 13.0), (13.8, 22.0), (12.8, 28.0)], .45, 'cheveuxB:shade')
    D.poly(ellipse_pts(19.8, 7.0, 1.6, 1.3, 10), 'or')                                 # l'anneau d'or

    D.calque('Bras lointain', 'Bras lointain')
    membre(D, BRAS['B'], (3.6, 3.2), 'brasB')
    D.poly([(30.6, 33.6), (34.4, 33.2), (34.6, 37.0), (30.8, 37.0)], 'or')             # le gantelet
    D.poly(ellipse_pts(32.6, 38.0, 1.8, 1.8), 'mainB')

    D.calque('Lame', 'Lame')
    D.trait([(32.6, 37.6), (34.4, 41.0)], 1.2, 'garde:shade')
    D.trait([(34.4, 41.0), (40.8, 54.8)], 3.4, 'lame')
    D.trait([(33.8, 41.6), (39.8, 54.4)], .7, 'lame:hi')
    D.trait([(35.8, 41.0), (41.8, 53.6)], .6, 'garde')
    D.poly([(39.6, 52.0), (41.8, 51.0), (42.6, 52.6), (41.8, 53.0), (42.2, 54.2), (41.0, 55.2)], 'lame')
    D.trait([(31.6, 43.6), (37.2, 38.4)], 1.0, 'garde')                                # la garde en croix
    D.poly(ellipse_pts(34.4, 41.0, 1.6, 1.6), 'garde')
    D.poly(ellipse_pts(34.1, 40.7, .6, .6, 8), 'garde:hi')
    D.poly(ellipse_pts(32.6, 38.0, 1.8, 1.8), 'mainB')

    D.calque('Jambe lointaine', 'Jambe lointaine')
    membre(D, JAMBE['B'], (3.6, 3.0), 'jambeB')
    botte(D, 27.6, 58.0, 'bottesB')
    D.poly(ellipse_pts(27.4, 45.2, 1.9, 1.5), 'or')                                    # la genouillère
    D.calque('Jambe proche', 'Jambe proche')
    membre(D, JAMBE['A'], (4.0, 3.2), 'jambeA')
    botte(D, 20.2, 58.2, 'bottesA')
    D.poly(ellipse_pts(20.6, 45.2, 2.1, 1.6), 'or')
    D.rect(20.4, 44.6, 21.4, 45.2, 'or:hi')

    # ---- le corps : veste blanche, plastron d'or, jupe à tassettes
    D.calque('Corps', 'Corps')
    D.rect(22.4, 20.0, 26.2, 23.4, 'cou')
    D.poly([(19.0, 36.0), (29.0, 35.8), (31.2, 42.0), (16.8, 42.2)], 'jupe')
    for x0 in (17.4, 21.0, 24.6, 28.0):                                                # les tassettes
        D.poly([(x0 + .6, 36.4), (x0 + 3.0, 36.4), (x0 + 3.0 + (x0 - 23) * .1, 40.6),
                (x0 + 1.8, 41.6), (x0 + .4 + (x0 - 23) * .1, 40.6)], 'plastron')
        D.trait([(x0 + 1.0, 36.8), (x0 + 1.0, 40.4)], .4, 'plastron:hi')
    D.poly([(16.8, 23.2), (21.0, 22.0), (27.6, 22.0), (31.6, 23.2), (30.8, 30.6), (29.2, 36.4), (19.6, 36.6),
            (17.6, 30.6)], 'veste')
    D.poly([(19.6, 24.6), (28.6, 24.6), (28.4, 31.0), (27.2, 35.4), (24.0, 36.2), (20.8, 35.4), (19.8, 31.0)],
           'plastron')                                                                  # le plastron d'or
    D.trait([(24.0, 25.4), (24.0, 35.4)], .45, 'plastron:deep')
    D.trait([(21.0, 26.0), (21.2, 33.0)], .6, 'plastron:hi')
    D.poly([(21.4, 28.2), (24.0, 26.8), (26.6, 28.2), (24.0, 30.8)], 'lame')            # l'étoile de lumière
    D.rect(23.6, 28.2, 24.4, 29.0, 'lame:hi')
    D.trait([(19.2, 36.2), (29.2, 36.0)], .8, 'plastron:deep')
    D.trait([(17.6, 24.0), (18.0, 30.0)], .45, 'veste:shade')
    D.trait([(30.6, 24.0), (30.0, 30.0)], .45, 'veste:shade')

    D.calque('Tête', 'Tête')
    cles = {'a': 'cheveux:hi', 'b': 'cheveux', 'c': 'cheveux:shade', 'd': 'cheveux:deep',
            'N': 'visage:hi', 'J': 'visage', 'K': 'visage:shade', 'L': 'visage:deep',
            'W': 'blanc', 'y': 'yeux:hi', 'z': 'yeux', '1': 'yeux:deep', '2': 'sourcil:deep',
            'm': 'bouche:deep', 'r': 'bouche', 'o': 'or', 'O': 'or:hi'}
    rows = TETE_PX if P['visage'] != 'crie' else TETE_PX[:18] + CRIE_PX
    D.motif(64, 22, 8, rows, cles)
    D.motif(64, 32, 17, ["L"], {'L': 'lame:hi'})                                        # la gemme du diadème

    D.calque('Bras proche', 'Bras proche')
    membre(D, BRAS['A'], (3.8, 3.4), 'brasA')
    D.poly([(12.8, 22.4), (18.0, 21.8), (19.4, 25.6), (17.8, 28.4), (12.4, 28.0), (11.6, 25.0)], 'plastron')
    D.trait([(13.0, 23.4), (17.6, 22.8)], .6, 'plastron:hi')                            # l'épaulière d'or
    D.trait([(12.2, 26.6), (17.8, 27.0)], .45, 'plastron:deep')
    D.poly([(12.4, 33.6), (16.6, 33.2), (16.6, 37.0), (12.6, 37.0)], 'or')             # le gantelet
    D.rect(12.8, 33.8, 13.6, 36.6, 'or:hi')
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
