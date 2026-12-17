# -*- coding: utf-8 -*-
# SBIRE TOON — PROPOSITION B « gentleman nouille » (17/12/2026). APERÇU
# SEULEMENT : pas enregistré dans persos-hd.js, pas exporté. Création
# originale : un grand toon de caoutchouc tout en longueur, maigre comme une
# nouille, le HAUT-DE-FORME démesuré, le NŒUD PAPILLON blanc, le gros nez en
# boule, le masque blanc aux yeux « tarte coupée », la moustache en guidon.
# Même squelette et mêmes gestes que A (hd_anim_toon_sbire.py).
import sys, math
import hd_bestiaire as B
from hd_formes import Dessin, ton, ellipse_pts, membre, rendre
from hd_bestiaire import rendre_sans
import hd_anim_toon_sbire as A
from hd_anim_toon_sbire import (BRAS, JAMBE, POSES, FLOTTANT, VARIANTE_PIECE, REDRESSER, PIECES, RACINE,
                                FANTOME, REPOS_BRAS, bras, RP, RL, cache_permis, ANIMS, TENIR, disque_dans, AU_SOL,
                                chaussure, gant)

MOI = sys.modules[__name__]
CLE = 'toon_sbire_b:64x80:normale'
NOM_JS, SORTIE = 'TOON_SBIRE_B_HD', 'toon_sbire_b-hd-anim.donnees.js'
MAT = dict(A.MAT)


def formes(nom='normale'):
    vis = POSES[nom]['visage']
    D = Dessin(MAT)
    D.calque('Bras lointain', 'Bras lointain')
    membre(D, BRAS['B'], (1.8, 1.8), 'brasB')
    gant(D, 35.6, 39.4, 'gantB', .9)
    D.calque('Jambe lointaine', 'Jambe lointaine')
    membre(D, JAMBE['B'], (1.8, 1.6), 'jambeB')
    chaussure(D, 29.4, 57.6, 'piedB')
    D.calque('Jambe proche', 'Jambe proche')
    membre(D, JAMBE['A'], (2.0, 1.8), 'jambeA')
    chaussure(D, 21.6, 57.8, 'piedA')

    # ---- le corps de nouille, le nœud papillon
    D.calque('Corps', 'Corps')
    D.poly([(22.4, 22.0), (29.0, 22.0), (30.6, 30.0), (30.0, 40.0), (28.4, 44.4), (22.6, 44.4), (21.0, 40.0),
            (20.6, 30.0)], 'corps')
    D.trait([(21.8, 25.0), (21.6, 40.0)], .6, 'corps:hi')
    D.poly([(22.8, 22.4), (25.6, 24.2), (28.6, 22.4), (28.6, 25.6), (25.6, 24.6), (22.8, 25.6)], 'blanc')
    D.poly(ellipse_pts(25.7, 24.2, .8, .8, 8), 'ventre:shade')
    for y in (29.0, 33.0, 37.0):                                                        # les gros boutons
        D.poly(ellipse_pts(27.0, y, .8, .8, 8), 'ventre')

    # ---- la tête : masque blanc, nez en boule, moustache, haut-de-forme
    D.calque('Tête', 'Tête')
    D.poly(ellipse_pts(26.0, 15.6, 6.0, 6.4), 'tete')
    D.poly([(22.0, 14.0), (24.0, 11.6), (27.0, 13.0), (29.6, 11.0), (31.6, 13.6), (31.8, 18.6), (29.0, 21.4),
            (24.6, 21.6), (22.2, 19.0)], 'masque')
    D.poly([(19.6, 10.4), (32.6, 9.2), (32.8, 10.8), (19.8, 11.8)], 'chapeau')          # le bord
    D.poly([(21.4, 10.2), (21.0, .8), (31.0, .4), (31.0, 9.6)], 'chapeau')              # le tuyau de poêle
    D.rect(21.2, 7.0, 31.0, 8.6, 'chapeau:deep')
    D.trait([(22.4, 1.4), (22.4, 6.6)], .7, 'chapeau:hi')
    D.poly(ellipse_pts(33.2, 16.4, 2.0, 1.8), 'oeil')                                   # le gros nez
    D.poly(ellipse_pts(32.6, 15.8, .6, .5, 8), 'oeil:hi')
    D.trait([(27.6, 18.4), (30.0, 17.8), (32.4, 18.2), (34.2, 17.2)], .8, 'oeil')       # la moustache en guidon
    cles = {'k': 'oeil', 'W': 'blanc', 'b': 'bouche', 'l': 'langue', 'd': 'blanc'}
    D.motif(64, 33, 16, ["kk  kk", "Wk  kW", "kk  kk", " k   k"], cles)
    if vis == 'crie':
        D.motif(64, 35, 26, ["bbbb", "bllb", " bb"], cles)
    else:
        D.motif(64, 35, 26, ["bbbb"], cles)

    D.calque('Bras proche', 'Bras proche')
    membre(D, BRAS['A'], (2.0, 2.0), 'brasA')
    gant(D, 15.6, 39.6, 'gantA')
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
    B.peindre_dessous(pieces, devant, dessin(), sans_devant('normale'), PAIRES, lambda n: n.startswith('bras_p'))
