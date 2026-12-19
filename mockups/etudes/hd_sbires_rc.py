# -*- coding: utf-8 -*-
# LES SBIRES, REPRISE C (19/12/2026, lot A) — l'outil commun des fiches
# hd_anim_<id>_rc.py des ennemis de base.
#
#   - bestiaire(...) : pour les fiches « hd_anim_commun + hd_bestiaire » (lutin,
#     bonhomme, casse-noisette, soldat de plomb) : une COPIE de la fiche
#     d'origine, ses formes enrichies (details), le modelé riche de
#     hd_boss_c2.Riche branché sur son rendu ; la fiche _rc reprend tout
#     (pièces, pivots, gestes, dessous caché) ;
#   - figure(...) : une COPIE d'un module de dessin hd_alphonse (hd_rakkor,
#     hd_parodies) pour le Rakkor guerrier, le Hurleur, le Pompeur.
# Les fiches d'origine ne sont pas touchées.
import copy as _copy, importlib.util, os
import hd_bestiaire as B
from hd_boss_c2 import Riche, copie_de

_ICI = os.path.dirname(os.path.abspath(__file__))


def bestiaire(moi, nom, pose, cle, details, capes=None, **cfg):
    V = copie_de(nom)
    R = Riche(V, **cfg)
    R.brancher()
    f0 = V.formes
    V.formes = lambda n=pose: details(f0(n), n)
    if hasattr(V, '_D'): V._D.clear()
    for n in dir(V):
        if n.startswith('__') or n == 'MOI': continue
        setattr(moi, n, getattr(V, n))
    moi.CLE = cle
    moi.SORTIE = cle.split(':')[0] + '-hd-anim.donnees.js'
    d = V._charger()
    moi.VISAGES = d['visages']
    moi.dessin = V.dessin
    moi.CONTOURS = B.contours(V, pose)
    moi.ANIMS = _copy.deepcopy(V.ANIMS)
    if capes: moi.CAPES = tuple(capes)
    moi.R, moi.V = R, V
    assert len(d['dessin']['pal']) <= 62, len(d['dessin']['pal'])
    return V


def figure(fichier, alias):
    """Une copie à part d'un module de dessin (hd_rakkor.py, hd_parodies.py…)."""
    spec = importlib.util.spec_from_file_location(alias, os.path.join(_ICI, fichier))
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return m
