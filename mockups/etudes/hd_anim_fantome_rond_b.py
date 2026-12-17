# -*- coding: utf-8 -*-
# FANTÔME ROND — PROPOSITION B « drap cyclope à chapeau » (17/12/2026).
# APERÇU SEULEMENT : pas enregistré dans persos-hd.js, pas exporté. Création
# originale : un drap vert d'eau, UN SEUL grand œil, un petit chapeau melon
# posé de travers, la bouche en croissant, le bas en longues pointes.
# Même squelette et mêmes gestes que A (hd_anim_fantome_rond.py).
import sys, math
import hd_bestiaire as B
from hd_formes import Dessin, ton, ellipse_pts, rendre
from hd_bestiaire import rendre_sans
import hd_anim_fantome_rond as A
from hd_anim_fantome_rond import (POSES, FLOTTANT, VARIANTE_PIECE, REDRESSER, PIECES, RACINE, FANTOME,
                                  REPOS_BRAS, bras, RP, RL, cache_permis, ANIMS, TENIR, disque_dans, AU_SOL, CX)

MOI = sys.modules[__name__]
CLE = 'fantome_rond_b:64x80:normale'
NOM_JS, SORTIE = 'FANTOME_ROND_B_HD', 'fantome_rond_b-hd-anim.donnees.js'
EAU = ('#d8fff0', '#6ad8b0', '#40b088', '#24785c', '#082a20')
MAT = dict(A.MAT)
for k in ('brasB', 'bas', 'corps', 'brasA'):
    MAT[k] = ton(*EAU, seuils=(.26, .56, .84), groupe=k)
MAT['chapeau'] = ton('#8a8a9a', '#2a2a36', '#20202a', '#16161e', '#06060a', separe=False)


def formes(nom='normale'):
    vis = POSES[nom]['visage']
    D = Dessin(MAT)
    D.calque('Bras lointain', 'Bras lointain')
    D.poly(ellipse_pts(34.0, 45.0, 2.6, 1.6), 'brasB')
    D.calque('Bas', 'Bas')
    D.rect(CX - 8.4, 45.0, CX + 8.4, 51.0, 'bas')
    for k in range(3):
        x = CX - 8.4 + 5.6 * k + 2.8
        D.poly([(x - 2.8, 50.8), (x + 2.8, 50.8), (x + .6, 55.6), (x - .4, 57.0), (x - 1.4, 54.6)], 'bas')
    D.trait([(CX - 7.8, 46.0), (CX - 7.6, 53.0)], .7, 'bas:hi')
    D.trait([(CX + 6.6, 46.0), (CX + 7.2, 53.4)], .8, 'bas:shade')
    D.calque('Corps', 'Corps')
    D.poly(ellipse_pts(CX, 38.0, 8.4, 9.0), 'corps')
    D.rect(CX - 8.4, 38.0, CX + 8.4, 46.0, 'corps')
    D.poly(ellipse_pts(CX - 3.6, 33.4, 2.6, 2.0), 'corps:hi')
    D.trait([(CX + 7.2, 35.0), (CX + 7.8, 45.6)], .8, 'corps:shade')
    D.calque('Tête', 'Tête')
    D.poly([(CX - 6.4, 30.4), (CX + 4.0, 28.6), (CX + 4.4, 29.8), (CX - 6.0, 31.8)], 'chapeau')   # le melon
    D.poly(ellipse_pts(CX - .8, 28.2, 3.6, 2.8), 'chapeau')
    D.trait([(CX - 4.0, 29.4), (CX + 2.6, 28.4)], .6, 'bouton' if 'bouton' in MAT else 'fil')
    D.poly(ellipse_pts(CX + 2.6, 37.4, 3.6, 3.8), 'blanc')                              # l'œil unique
    D.poly(ellipse_pts(CX + 3.8, 38.0, 2.0, 2.2), 'iris')
    D.poly(ellipse_pts(CX + 4.0, 38.2, .9, 1.0, 8), 'bouche')
    D.rect(CX + 3.0, 36.6, CX + 3.6, 37.2, 'blanc:hi')
    cles = {'b': 'bouche', 'B': 'bouche:hi'}
    if vis == 'crie':
        D.motif(64, 33, 56, [" bbbbbb", "bbBBBBbb", " bbbbbb"], cles)
    else:
        D.motif(64, 33, 56, ["b      b", " bbbbbb"], cles)
    D.calque('Bras proche', 'Bras proche')
    D.poly(ellipse_pts(16.4, 45.0, 2.8, 1.8), 'brasA')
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
