# -*- coding: utf-8 -*-
# BOSS DU CHAPITRE 8 — PROPOSITION B « bête de cinéma » (17/12/2026).
# APERÇU SEULEMENT : pas enregistré dans persos-hd.js, pas exporté.
# Création originale : un gros toon de caoutchouc de pellicule rayée, la
# petite tête-boule jaune aux antennes de pixel vert, et surtout une GUEULE
# ÉNORME dans le VENTRE, à dents de scie, qui s'ouvre pour croquer ; les gros
# gants blancs, les grosses chaussures, la queue de chat qui boucle.
# Même squelette et mêmes gestes que la proposition A (hd_anim_pac_mickelix.py).
import sys, math
import hd_bestiaire as B
from hd_formes import Dessin, ton, ellipse_pts, membre, rendre
import hd_anim_pac_mickelix as A
from hd_anim_pac_mickelix import (JAMBE, BASE, CLE, FLOTTANT, REDRESSER, U, RACINE, FANTOME, REPOS_BRAS, bras,
                                  RP, RL, cache_permis, ANIMS, TENIR, AU_SOL, chaussure, gant, grain)

# le gros corps cache les bras de A : mêmes angles, épaules écartées
BRAS = {'B': [(x + 4.2, y) for x, y in A.BRAS['B']], 'A': [(x - 3.6, y) for x, y in A.BRAS['A']]}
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
NOM_JS = 'PAC_MICKELIX_B_HD'
SORTIE = 'pac_mickelix_b-hd-anim.donnees.js'
VARIANTE_PIECE = 'torse'           # c'est la gueule du ventre qui s'ouvre

MAT = dict(A.MAT)
MAT['levre'] = ton(*A.JAUNE, seuils=(.3, .6, .86), groupe='levre')
POSES = A.POSES


def formes(nom='normale'):
    vis = POSES[nom]['visage']
    D = Dessin(MAT)

    D.calque('Queue', 'Queue')
    D.trait([(16.0, 42.0), (11.0, 43.0), (7.6, 39.4), (7.0, 34.0), (8.6, 30.6), (11.0, 31.0), (11.0, 33.6),
             (9.0, 33.6)], 1.8, 'queue')

    D.calque('Bras lointain', 'Bras lointain')
    membre(D, BRAS['B'], (4.0, 3.6), 'brasB')
    gant(D, BRAS['B'][2][0], BRAS['B'][2][1] + 1.6, 'gantB', 1.15)

    D.calque('Jambe lointaine', 'Jambe lointaine')
    membre(D, JAMBE['B'], (4.6, 4.2), 'jambeB')
    chaussure(D, 29.4, 57.6, 'piedB')
    D.calque('Jambe proche', 'Jambe proche')
    membre(D, JAMBE['A'], (5.0, 4.6), 'jambeA')
    chaussure(D, 20.4, 57.8, 'piedA')

    # ---- le gros corps de caoutchouc et sa gueule de ventre
    D.calque('Corps', 'Corps')
    D.poly(ellipse_pts(25.0, 33.2, 11.0, 12.4), 'corps')
    D.poly(ellipse_pts(18.4, 27.0, 2.2, 4.0), 'corps:hi')
    grain(D, 'corps:hi', 15.0, 24.0, 20.0, 42.0)
    D.trait([(15.6, 30.0), (15.0, 38.0)], .7, 'corps:hi')
    D.poly([(16.0, 42.4), (34.0, 42.0), (34.6, 45.2), (15.4, 45.6)], 'short')          # le bout de short
    for x in (19.0, 23.0, 27.0, 31.0):
        D.trait([(x, 42.4), (x, 45.4)], .45, 'short:shade')
    cles = {'y': 'levre', 'Y': 'levre:hi', 'g': 'gueule', 'G': 'gueule:hi', 'd': 'blanc', 'l': 'langue',
            'L': 'langue:hi', 's': 'levre:shade'}
    W = 28
    def bouche(haut):
        """La gueule du ventre, W pixels de large, haut lignes d'intérieur."""
        rows = ["  " + "y" * (W - 4), " yY" + "dg" * ((W - 6) // 2) + "dy"]
        for k in range(haut):
            mid = "g" * (W - 4)
            if haut > 4 and k == 1: mid = "gggg" + "G" * (W - 12) + "gggg"
            if haut > 4 and k == haut - 3: mid = "gggggg" + "l" * (W - 14) + "gggg"
            if haut > 4 and k == haut - 2: mid = "ggggglLL" + "l" * (W - 16) + "ggg"
            rows.append(" y" + mid[:W - 4] + "y")
        rows += [" ys" + "dg" * ((W - 6) // 2) + "sy", "  " + "y" * (W - 4)]
        return rows
    if vis == 'croque':
        D.motif(96, 36, 50, bouche(9), cles)
    else:
        D.motif(96, 36, 55, bouche(2), cles)

    # ---- la petite tête-boule jaune, les antennes, les yeux tarte coupée
    D.calque('Tête', 'Tête')
    cx, cy = 26.0, 14.6
    for (bx, by, hx) in ((22.6, 10.6, 19.8), (29.6, 10.2, 32.0)):
        D.rect(bx - .7, by - 3.2, bx + .7, by, 'antenne')
        D.rect(min(bx, hx) - .7, by - 3.2, max(bx, hx) + .7, by - 2.0, 'antenne')
        D.rect(hx - .7, by - 3.4, hx + .7, by - 2.0, 'antenne')
        D.poly(ellipse_pts(hx, by - 4.8, 2.0, 2.0), 'boule')
        D.poly(ellipse_pts(hx - .6, by - 5.4, .6, .5, 8), 'boule:hi')
    D.poly(ellipse_pts(cx, cy, 5.8, 5.4), 'tete')
    D.poly(ellipse_pts(cx - 2.4, cy - 3.0, 1.8, 1.2), 'tete:hi')
    D.poly(ellipse_pts(cx + .8, cy + 4.2, 4.2, 1.0), 'tete:shade')
    ck = {'k': 'oeil', 'W': 'blanc', 'S': 'tete:deep', 'g': 'gueule'}
    D.motif(96, 52, 24, ["kkk  kkk", "kWk  kkW", "kkk  kkk", " k    k"], ck)
    D.motif(96, 50, 22, ["SSS    SSS"], ck)
    if vis == 'siffle':
        D.motif(96, 56, 32, [" S", "SgS", " S"], ck)
    else:
        D.motif(96, 54, 33, ["SSSSS"], ck)

    D.calque('Bras proche', 'Bras proche')
    membre(D, BRAS['A'], (4.2, 3.8), 'brasA')
    D.trait([(14.6, 29.0), (11.6, 32.4)], .5, 'brasA:hi')
    gant(D, BRAS['A'][2][0], BRAS['A'][2][1] + 1.6, 'gantA', 1.2)
    return D


PARTIES = A.PARTIES
DEVANT = A.DEVANT


def rendu(nom='normale'):
    return rendre(formes(nom), PARTIES, L=BASE[0], H=BASE[1])


def sans_devant(nom='normale', cacher=DEVANT):
    D = formes(nom)
    D.formes = [f for f in D.formes if f[4][0] not in cacher]
    for L_ in D.retouches:
        D.retouches[L_] = [r for r in D.retouches[L_] if r[3][0] not in cacher]
    return rendre(D, [p for p in PARTIES if p not in cacher], L=BASE[0], H=BASE[1])


_D = {}


def _charger():
    if not _D:
        d, vis = B.charger(MOI, 'normale', {'croque': 'croque', 'siffle': 'siffle'})
        _D.update(dessin=d, visages=vis)
    return _D


def dessin():
    return _charger()['dessin']


VISAGES = _charger()['visages']
CONTOURS = B.contours(MOI, 'normale')


def completer(pieces, devant):
    B.peindre_dessous(pieces, devant, dessin(), sans_devant('normale'),
                      (('Corps', 'torse'), ('Jambe proche', 'cuisse_p'), ('Jambe lointaine', 'cuisse_l'),
                       ('Tête', 'tete')),
                      lambda n: n.startswith('bras_p'))
