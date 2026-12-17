# -*- coding: utf-8 -*-
# FANTÔME ROND — PROPOSITION C « feu follet en cloche » (17/12/2026).
# APERÇU SEULEMENT : pas enregistré dans persos-hd.js, pas exporté. Création
# originale : une cloche de brume bleu pâle qui finit en QUEUE de fumée
# enroulée, deux orbites creuses noires aux pupilles blanches, la bouche
# en « o », deux petites mains fantômes.
# Même squelette et mêmes gestes que A (hd_anim_fantome_rond.py).
import sys, math
import hd_bestiaire as B
from hd_formes import Dessin, ton, ellipse_pts, rendre
from hd_bestiaire import rendre_sans
import hd_anim_fantome_rond as A
from hd_anim_fantome_rond import (POSES, FLOTTANT, VARIANTE_PIECE, REDRESSER, PIECES, RACINE, FANTOME,
                                  REPOS_BRAS, bras, RP, RL, cache_permis, ANIMS, TENIR, disque_dans, AU_SOL, CX)

MOI = sys.modules[__name__]
CLE = 'fantome_rond_c:64x80:normale'
NOM_JS, SORTIE = 'FANTOME_ROND_C_HD', 'fantome_rond_c-hd-anim.donnees.js'
BRUME = ('#ffffff', '#c8e4ff', '#98c0ee', '#6a8cc8', '#1a2a4a')
MAT = dict(A.MAT)
for k in ('brasB', 'bas', 'corps', 'brasA'):
    MAT[k] = ton(*BRUME, seuils=(.26, .56, .84), groupe=k)
MAT['orbite'] = ton('#3a3a5a', '#10102a', '#0a0a1e', '#060612', '#000000', separe=False)


def formes(nom='normale'):
    vis = POSES[nom]['visage']
    D = Dessin(MAT)
    D.calque('Bras lointain', 'Bras lointain')
    D.poly(ellipse_pts(34.6, 42.0, 2.0, 1.6), 'brasB')
    D.calque('Bas', 'Bas')
    D.poly([(CX - 7.4, 44.0), (CX + 7.0, 44.0), (CX + 3.0, 50.0), (CX - 2.0, 53.0), (CX - 7.0, 55.0),
            (CX - 10.4, 54.0), (CX - 11.0, 51.0), (CX - 8.6, 49.6), (CX - 8.0, 52.0), (CX - 5.4, 50.4)], 'bas')
    D.trait([(CX - 6.6, 45.0), (CX - 3.0, 50.6)], .6, 'bas:hi')
    D.trait([(CX + 5.6, 45.0), (CX + 2.0, 50.0)], .7, 'bas:shade')
    D.calque('Corps', 'Corps')
    D.poly(ellipse_pts(CX, 38.0, 8.0, 8.8), 'corps')
    D.rect(CX - 7.6, 38.0, CX + 7.6, 45.0, 'corps')
    D.poly(ellipse_pts(CX - 3.4, 33.0, 2.4, 2.0), 'corps:hi')
    D.trait([(CX + 6.8, 35.0), (CX + 7.0, 44.6)], .8, 'corps:shade')
    D.calque('Tête', 'Tête')
    for ex in (CX + .2, CX + 5.0):                                                       # les orbites creuses
        D.poly(ellipse_pts(ex, 37.4, 1.9, 2.6), 'orbite')
        D.rect(ex + .2, 36.4, ex + .9, 37.2, 'blanc')
    cles = {'b': 'orbite', 'B': 'orbite:hi'}
    if vis == 'crie':
        D.motif(64, 36, 55, [" bbb", "bbBbb", "bbbbb", " bbb"], cles)
    else:
        D.motif(64, 37, 56, [" b", "bBb", " b"], cles)
    D.calque('Bras proche', 'Bras proche')
    D.poly(ellipse_pts(16.6, 42.0, 2.2, 1.8), 'brasA')
    return D


PARTIES, DEVANT = A.PARTIES, A.DEVANT
PAIRES = (('Corps', 'torse'), ('Bas', 'bas'))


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
