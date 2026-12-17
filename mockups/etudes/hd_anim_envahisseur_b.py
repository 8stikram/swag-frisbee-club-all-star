# -*- coding: utf-8 -*-
# ENVAHISSEUR — PROPOSITION B « méduse de borne » (17/12/2026). APERÇU
# SEULEMENT : pas enregistré dans persos-hd.js, pas exporté. Création
# originale à gros pixels : un dôme haut jaune-vert, DEUX yeux ronds, des
# nageoires sur les côtés et TROIS tentacules qui ondulent en dessous.
# Même squelette et mêmes gestes que A (hd_anim_envahisseur.py).
import sys
import hd_bestiaire as B
from hd_formes import Dessin, ton, rendre
from hd_bestiaire import rendre_sans
import hd_anim_envahisseur as A
from hd_anim_envahisseur import (POSES, FLOTTANT, VARIANTE_PIECE, REDRESSER, PIECES, RACINE, FANTOME,
                                 REPOS_BRAS, bras, RP, RL, cache_permis, ANIMS, TENIR, disque_dans, AU_SOL, gros)

MOI = sys.modules[__name__]
CLE = 'envahisseur_b:64x80:normale'
NOM_JS, SORTIE = 'ENVAHISSEUR_B_HD', 'envahisseur_b-hd-anim.donnees.js'
JV = ('#f6ffc0', '#c8f040', '#96c820', '#5a8a10', '#1a3004')
MAT = {k: ton(*JV, separe=False) for k in ('pinceB', 'patteB', 'patteA', 'corps', 'tete', 'pinceA')}
MAT.update({'blanc': A.MAT['blanc'], 'pupille': A.MAT['pupille']})


def formes(nom='normale'):
    vis = POSES[nom]['visage']
    D = Dessin(MAT)
    D.calque('Pince lointaine', 'Pince lointaine')
    gros(D, ["          G", "          g"], {'G': 'pinceB:shade', 'g': 'pinceB:deep'}, 0, 3)
    D.calque('Pattes lointaines', 'Pattes lointaines')
    gros(D, ["       g", "      g", "       d"], {'g': 'patteB:shade', 'd': 'patteB:deep'}, 0, 7)
    D.calque('Pattes proches', 'Pattes proches')
    gros(D, ["  g  g", "   g  g", "  d  d"], {'g': 'patteA', 'd': 'patteA:shade'}, 0, 7)
    D.calque('Corps', 'Corps')
    gros(D, ["    HHH",
             "  HHHGGHH",
             " HHGGGGGGG",
             " GGGGGGGGG",
             " GGGGGGGGG",
             " gGGGGGGGg",
             " ggggggggg",
             "  dddddd"], {'H': 'corps:hi', 'G': 'corps', 'g': 'corps:shade', 'd': 'corps:deep'}, 0, -1)
    D.calque('Tête', 'Tête')
    cles = {'W': 'blanc', 'p': 'pupille', 'd': 'tete:deep', 'G': 'tete'}
    gros(D, ["    WW WW", "    Wp Wp"], cles, 0, 2)
    gros(D, ["     dddd", "     dWWd", "      dd"] if vis == 'crie' else ["     dGGd"], cles, 0, 4)
    D.calque('Pince proche', 'Pince proche')
    gros(D, ["G", "g"], {'G': 'pinceA', 'g': 'pinceA:shade'}, 0, 3)
    return D


PARTIES, DEVANT = A.PARTIES, A.DEVANT
PAIRES = (('Corps', 'torse'),)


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
