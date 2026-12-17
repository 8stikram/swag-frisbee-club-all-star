# -*- coding: utf-8 -*-
# ENVAHISSEUR — PROPOSITION C « soucoupe-crabe » (17/12/2026). APERÇU
# SEULEMENT : pas enregistré dans persos-hd.js, pas exporté. Création
# originale à gros pixels : une soucoupe plate cyan à hublots, une bulle de
# verre sur le dessus où l'on voit le petit pilote à un œil, deux GROSSES
# pinces sur les côtés, quatre pattes courtes.
# Même squelette et mêmes gestes que A (hd_anim_envahisseur.py).
import sys
import hd_bestiaire as B
from hd_formes import Dessin, ton, rendre
from hd_bestiaire import rendre_sans
import hd_anim_envahisseur as A
from hd_anim_envahisseur import (POSES, FLOTTANT, VARIANTE_PIECE, REDRESSER, PIECES, RACINE, FANTOME,
                                 REPOS_BRAS, bras, RP, RL, cache_permis, ANIMS, TENIR, disque_dans, AU_SOL, gros)

MOI = sys.modules[__name__]
CLE = 'envahisseur_c:64x80:normale'
NOM_JS, SORTIE = 'ENVAHISSEUR_C_HD', 'envahisseur_c-hd-anim.donnees.js'
CY = ('#d0ffff', '#40e0f0', '#20a8c8', '#106a8a', '#04202e')
MAT = {k: ton(*CY, separe=False) for k in ('pinceB', 'patteB', 'patteA', 'corps', 'pinceA')}
MAT.update({'tete': ton('#ffffff', '#c8f8ff', '#90d8e8', '#5aa0b8', '#1a3a48', separe=False),
            'blanc': A.MAT['blanc'], 'pupille': A.MAT['pupille'],
            'pilote': ton(*A.VERT, separe=False), 'hublot': ton('#fff6a0', '#ffd83a', '#e0a010', '#906006', '#302002',
                                                               separe=False)})


def formes(nom='normale'):
    vis = POSES[nom]['visage']
    D = Dessin(MAT)
    D.calque('Pince lointaine', 'Pince lointaine')
    gros(D, ["          GG", "          gG", "          g"], {'G': 'pinceB', 'g': 'pinceB:shade'}, 0, 3)
    D.calque('Pattes lointaines', 'Pattes lointaines')
    gros(D, ["       g  g", "       d  d"], {'g': 'patteB:shade', 'd': 'patteB:deep'}, 0, 9)
    D.calque('Pattes proches', 'Pattes proches')
    gros(D, [" g  g", " d  d"], {'g': 'patteA:shade', 'd': 'patteA:deep'}, 0, 9)
    D.calque('Corps', 'Corps')
    gros(D, ["   GGGGG",
             " HHHHHHHHH",
             "GGoGGoGGoGG",
             "gggggggggg",
             "  dddddd"], {'H': 'corps:hi', 'G': 'corps', 'g': 'corps:shade', 'd': 'corps:deep',
                           'o': 'hublot'}, 0, 4)
    D.calque('Tête', 'Tête')
    cles = {'H': 'tete:hi', 'T': 'tete', 'P': 'pilote', 'W': 'blanc', 'p': 'pupille', 'd': 'pilote:deep'}
    gros(D, ["    HTT", "   HPPPT", "   TWpPT"], cles, 0, 1)
    gros(D, ["    PddP"] if vis == 'crie' else ["    PPPP"], cles, 0, 4)
    D.calque('Pince proche', 'Pince proche')
    gros(D, ["GG", "Gg", " g"], {'G': 'pinceA', 'g': 'pinceA:shade'}, -1, 3)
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
