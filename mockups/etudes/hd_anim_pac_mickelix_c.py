# -*- coding: utf-8 -*-
# BOSS DU CHAPITRE 8 — PROPOSITION C « machine d'arcade vivante » (17/12/2026).
# APERÇU SEULEMENT : pas enregistré dans persos-hd.js, pas exporté.
# Création originale : le TRONC est une petite borne d'arcade (caisse noire,
# bandeau lumineux sans nom, écran vert sur le ventre où s'agite un petit
# alien de pixel, tableau de commande avec manette et boutons) ; la TÊTE-BOULE
# jaune à mâchoire en dents de scie posée dessus, ses antennes de pixel ; les
# bras-tuyaux de caoutchouc et les gants blancs ; les courtes jambes-tuyaux ;
# la « queue » : le cordon d'alimentation qui boucle, sa prise au bout.
# Même squelette et mêmes gestes que la proposition A (hd_anim_pac_mickelix.py).
import sys, math
import hd_bestiaire as B
from hd_formes import Dessin, ton, ellipse_pts, membre, rendre
import hd_anim_pac_mickelix as A
from hd_anim_pac_mickelix import (BRAS, JAMBE, BASE, CLE, FLOTTANT, REDRESSER, U, EP_L, CO_L, MA_L, EP_P, CO_P,
                                  MA_P, PIECES, RACINE, FANTOME, REPOS_BRAS, bras, RP, RL, cache_permis, ANIMS,
                                  TENIR, disque_dans, AU_SOL, chaussure, gant)

MOI = sys.modules[__name__]
NOM_JS = 'PAC_MICKELIX_C_HD'
SORTIE = 'pac_mickelix_c-hd-anim.donnees.js'
VARIANTE_PIECE = 'tete'

MAT = dict(A.MAT)
MAT.update({
    'borne': ton('#6a6878', '#2c2a36', '#22202a', '#18161e', '#06060a', seuils=(.24, .56, .84), groupe='borne'),
    'bandeau': ton(*A.JAUNE, separe=False),
    'ecran': ton('#c8ffb0', '#3a8a2a', '#1e5a16', '#0e340a', '#020a02', separe=False),
    'bouton': ton('#ffb0b0', '#e83a3a', '#b02020', '#701010', '#200404', separe=False),
})
POSES = A.POSES


def formes(nom='normale'):
    vis = POSES[nom]['visage']
    D = Dessin(MAT)

    # ---- le cordon d'alimentation qui boucle, la prise au bout
    D.calque('Queue', 'Queue')
    D.trait([(17.0, 42.0), (12.0, 44.0), (8.6, 41.0), (8.4, 36.4), (10.8, 34.6), (12.6, 36.6), (10.6, 38.4),
             (8.0, 36.0), (7.6, 31.0)], 1.1, 'queue')
    D.rect(6.4, 27.6, 8.8, 31.2, 'short')                                             # la prise
    D.rect(6.8, 26.2, 7.2, 27.6, 'chaineA' if 'chaineA' in MAT else 'short:hi')
    D.rect(8.0, 26.2, 8.4, 27.6, 'short:hi')

    D.calque('Bras lointain', 'Bras lointain')
    membre(D, BRAS['B'], (3.0, 2.8), 'brasB')
    gant(D, 35.0, 40.0, 'gantB', 1.0)

    D.calque('Jambe lointaine', 'Jambe lointaine')
    membre(D, JAMBE['B'], (3.6, 3.2), 'jambeB')
    chaussure(D, 29.4, 57.6, 'piedB')
    D.calque('Jambe proche', 'Jambe proche')
    membre(D, JAMBE['A'], (3.8, 3.4), 'jambeA')
    chaussure(D, 20.4, 57.8, 'piedA')

    # ---- le tronc-borne : caisse, bandeau, écran, tableau de commande
    D.calque('Corps', 'Corps')
    D.poly([(17.6, 22.0), (32.4, 21.6), (32.8, 44.0), (17.2, 44.4)], 'borne')
    D.poly([(17.6, 22.0), (19.4, 22.0), (19.0, 44.2), (17.2, 44.4)], 'borne:hi')        # le flanc éclairé
    D.trait([(31.6, 22.4), (32.0, 43.6)], .7, 'borne:deep')
    D.rect(18.6, 22.6, 31.8, 25.0, 'bandeau')                                           # le bandeau lumineux, sans nom
    for x in (20.0, 23.0, 26.0, 29.0):
        D.rect(x, 23.2, x + 1.4, 24.4, 'bandeau:hi')
    D.rect(19.6, 26.0, 30.8, 33.0, 'borne:deep')                                         # le cadre de l'écran
    D.rect(20.4, 26.6, 30.0, 32.4, 'ecran')
    cles = {'G': 'antenne', 'g': 'antenne:shade', 'W': 'blanc', 'e': 'ecran:hi', 'b': 'bouton', 'B': 'bouton:hi',
            'k': 'borne:deep', 'K': 'oeil'}
    D.motif(96, 46, 56, ["G  G", " GG", "GGGG", "GKGG", "G  G"], cles)              # le petit alien à l'écran
    D.motif(96, 54, 55, ["eee e ee"], cles)                                            # le score
    D.motif(96, 42, 54, ["e", "", "", "", "e"], cles)                                  # le reflet de la vitre
    D.poly([(17.0, 34.0), (33.2, 33.6), (34.0, 36.6), (16.4, 37.0)], 'borne')          # le tableau de commande
    D.trait([(17.0, 34.0), (33.2, 33.6)], .5, 'borne:hi')
    D.trait([(22.0, 34.6), (22.0, 32.4)], .5, 'gantA:shade')                           # la manette
    D.poly(ellipse_pts(22.0, 32.2, .9, .9, 8), 'bouton')
    for x in (26.0, 28.4, 30.8):
        D.poly(ellipse_pts(x, 35.0, .8, .5, 8), 'bouton' if x != 28.4 else 'bandeau')
    D.rect(23.0, 39.0, 27.0, 41.6, 'borne:deep')                                         # la fente à pièces
    D.rect(24.6, 39.6, 25.4, 41.0, 'bandeau:shade')
    D.rect(17.4, 43.0, 32.6, 44.6, 'borne:deep')

    # ---- la tête-boule jaune, sa mâchoire, ses antennes
    D.calque('Tête', 'Tête')
    cx, cy = 25.2, 13.0
    for (bx, by, hx) in ((20.8, 8.0, 18.0), (29.6, 7.6, 32.2)):
        D.rect(bx - .7, by - 3.2, bx + .7, by, 'antenne')
        D.rect(min(bx, hx) - .7, by - 3.2, max(bx, hx) + .7, by - 2.0, 'antenne')
        D.rect(hx - .7, by - 3.4, hx + .7, by - 2.0, 'antenne')
        D.poly(ellipse_pts(hx, by - 4.8, 2.0, 2.0), 'boule')
        D.poly(ellipse_pts(hx - .6, by - 5.4, .6, .5, 8), 'boule:hi')
    D.poly(ellipse_pts(cx, cy, 7.4, 7.2), 'tete')
    D.poly(ellipse_pts(cx - 3.0, cy - 4.0, 2.2, 1.5), 'tete:hi')
    D.poly(ellipse_pts(cx + 1.0, cy + 5.8, 5.4, 1.3), 'tete:shade')
    ck = {'k': 'oeil', 'W': 'blanc', 'g': 'gueule', 'G': 'gueule:hi', 'd': 'blanc', 'l': 'langue',
          'L': 'langue:hi', 'S': 'tete:deep'}
    D.motif(96, 52, 15, ["kkk   kkk", "kWk   kkW", "kkk   kkk", "kkk   kkk", " k     k"], ck)
    D.motif(96, 50, 13, ["SSS     SSS"], ck)
    if vis == 'croque':
        D.motif(96, 46, 22, ["dddddddddddddd", "gdgdgdgdgdgdgd", "gggggGGGGggggg", "gggggggggggggg",
                             "gggglllllllggg", "ggglLLlllllggg", "gdgdgdgdgdgdgd", "dddddddddddddd"], ck)
    elif vis == 'siffle':
        D.motif(96, 57, 24, [" SSS", "SgggS", "SgggS", " SSS"], ck)
    else:
        D.motif(96, 46, 24, ["S            S", "gdgdgdgdgdgdgg", " gggggggggggg", "  gdgdgdgdgd", "   SSSSSSSS"], ck)

    D.calque('Bras proche', 'Bras proche')
    membre(D, BRAS['A'], (3.2, 3.0), 'brasA')
    D.trait([(18.2, 28.8), (15.4, 32.4)], .4, 'brasA:hi')
    gant(D, 14.6, 40.2, 'gantA')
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
