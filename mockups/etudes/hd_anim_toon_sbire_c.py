# -*- coding: utf-8 -*-
# SBIRE TOON — PROPOSITION C « boule de gomme » (17/12/2026). APERÇU
# SEULEMENT : pas enregistré dans persos-hd.js, pas exporté. Création
# originale : une boule de caoutchouc noir sans cou, le visage dessiné à même
# le corps (masque crème, yeux tarte coupée, grande bouche), une petite
# casquette à hélice sur le dessus, les bras-tuyaux, les grands pieds.
# Même squelette et mêmes gestes que A (hd_anim_toon_sbire.py).
import sys, math
import hd_bestiaire as B
from hd_formes import Dessin, ton, ellipse_pts, membre, rendre
from hd_bestiaire import rendre_sans
import hd_anim_toon_sbire as A
from hd_anim_toon_sbire import (JAMBE, POSES, FLOTTANT, VARIANTE_PIECE, REDRESSER, RACINE, U,
                                FANTOME, REPOS_BRAS, bras, RP, RL, cache_permis, ANIMS, TENIR, AU_SOL,
                                chaussure, gant)

# la boule cache les bras de A : mêmes angles, épaules écartées
BRAS = {'B': [(x + 4.0, y + 3.0) for x, y in A.BRAS['B']], 'A': [(x - 4.0, y + 3.0) for x, y in A.BRAS['A']]}
EP_L, CO_L, MA_L = U(BRAS['B'][0]), U(BRAS['B'][1]), U(BRAS['B'][2])
EP_P, CO_P, MA_P = U(BRAS['A'][0]), U(BRAS['A'][1]), U(BRAS['A'][2])
avant_l = B.plus_pres((CO_L, MA_L), (EP_L, CO_L))
avant_p = B.plus_pres((CO_P, MA_P), (EP_P, CO_P))
_regles = {'bras_l_haut': (EP_L, lambda x, y: not avant_l(x, y)), 'bras_l_avant': (CO_L, avant_l),
           'bras_p_haut': (EP_P, lambda x, y: not avant_p(x, y)), 'bras_p_avant': (CO_P, avant_p)}
PIECES = [(n, p, _regles[n][0], c, _regles[n][1]) if n in _regles else (n, p, piv, c, r)
          for n, p, piv, c, r in A.PIECES]


def disque_dans(nom):
    return 'bras_l_avant', MA_L, 2

MOI = sys.modules[__name__]
CLE = 'toon_sbire_c:64x80:normale'
NOM_JS, SORTIE = 'TOON_SBIRE_C_HD', 'toon_sbire_c-hd-anim.donnees.js'
MAT = dict(A.MAT)


def formes(nom='normale'):
    vis = POSES[nom]['visage']
    D = Dessin(MAT)
    D.calque('Bras lointain', 'Bras lointain')
    membre(D, BRAS['B'], (2.4, 2.4), 'brasB')
    gant(D, BRAS['B'][2][0], BRAS['B'][2][1] + 1.6, 'gantB', 1.0)
    D.calque('Jambe lointaine', 'Jambe lointaine')
    membre(D, JAMBE['B'], (2.6, 2.4), 'jambeB')
    chaussure(D, 29.4, 57.6, 'piedB')
    D.calque('Jambe proche', 'Jambe proche')
    membre(D, JAMBE['A'], (2.8, 2.6), 'jambeA')
    chaussure(D, 21.6, 57.8, 'piedA')

    # ---- la boule de caoutchouc
    D.calque('Corps', 'Corps')
    D.poly(ellipse_pts(25.6, 33.0, 10.6, 11.2), 'corps')
    D.poly(ellipse_pts(20.6, 26.4, 2.4, 3.2), 'corps:hi')
    D.trait([(15.6, 30.0), (15.6, 38.0)], .6, 'corps:hi')

    # ---- le visage à même le corps, la casquette à hélice
    D.calque('Tête', 'Tête')
    D.poly([(21.0, 28.0), (24.0, 25.0), (27.4, 27.0), (30.4, 24.6), (34.4, 27.0), (35.0, 34.0), (32.0, 39.0),
            (25.6, 40.0), (21.4, 36.6)], 'masque')
    D.poly([(19.6, 23.4), (22.0, 19.6), (28.0, 18.6), (32.0, 20.4), (33.6, 23.0), (36.6, 23.2), (36.4, 24.4),
            (19.4, 24.6)], 'chapeau')                                                   # la casquette et sa visière
    D.trait([(22.0, 20.4), (28.0, 19.4)], .5, 'chapeau:hi')
    D.trait([(26.4, 18.8), (26.4, 16.4)], .6, 'oeil')                                   # l'hélice
    D.trait([(22.8, 16.0), (30.0, 16.6)], 1.0, 'chapeau:hi')
    D.poly(ellipse_pts(26.4, 16.3, .7, .7, 8), 'oeil')
    cles = {'k': 'oeil', 'W': 'blanc', 'b': 'bouche', 'l': 'langue', 'd': 'blanc'}
    D.motif(64, 32, 38, ["kkk  kkk", "kWk  kkW", "kkk  kkk", "kkk  kkk", " k    k"], cles)
    if vis == 'crie':
        D.motif(64, 30, 46, [" bbbbbbbb", "bdbbbbbbdb", "bbbbllbbbb", " bbbllbbb", "  bbbbbb"], cles)
    else:
        D.motif(64, 30, 46, ["b         b", " bbbbbbbbb", "  bbbllbb", "   bbbb"], cles)

    D.calque('Bras proche', 'Bras proche')
    membre(D, BRAS['A'], (2.6, 2.6), 'brasA')
    gant(D, BRAS['A'][2][0], BRAS['A'][2][1] + 1.6, 'gantA', 1.1)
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
