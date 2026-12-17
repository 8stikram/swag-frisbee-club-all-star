# -*- coding: utf-8 -*-
# LA FICHE D'ANIMATION DU LAPIN-ROI HD — lue par le moteur hd_anim.py.
# Son dessin : hd_lapinroi.py, pose « trône » (la fiche le donne elle-même,
# comme celle du lapin crétin).
# Ses gestes (16/12/2026) :
#   - SUFFISANT à l'attente : il bombe le ventre, se penche en arrière, la cape
#     qui ondule ; le sceptre-ventouse reste droit au poing ;
#   - en courant, la cape vole derrière lui, le sceptre ne bouge presque pas ;
#   - le dash : la GLISSADE SUR LE VENTRE, cape au vent, la tête relevée,
#     les oreilles plaquées — un roi qui fait du toboggan sans se décoiffer.
import math
import hd_anim_commun as C
from hd_anim_lapin import calques_de, peindre_sous_les_bras

CLE = 'lapinroi:64x80:trone'
NOM_JS = 'LAPINROI_HD'
SORTIE = 'lapinroi-hd-anim.donnees.js'
FLOTTANT = None
VARIANTE_PIECE = 'tete'
VISAGES = {}
# la couronne, les yeux mi-clos et les dents se rééchantillonneraient
REDRESSER = {'tete': 10}
# plus gros que le lapin crétin, et un peu plus grand que lui
ECHELLE = 1.06


def dessin():
    import hd_lapinroi
    return calques_de(hd_lapinroi.rendu('trone'))


def _contours():
    import hd_lapinroi
    d = hd_lapinroi.rendu('trone')
    outs = {m['out'].lower() for n, m in hd_lapinroi.MAT.items() if m.get('separe', True)}
    return {l for l, h in d['pal'].items() if h.lower() in outs}


CONTOURS = _contours()

TOUT = lambda x, y: True
PIECES = [
    # nom,            parent,     pivot,          calque,              règle
    ('cape',          'torse',   (28.0, 49.0),  'Cape',              TOUT),
    ('oreille_l',     'tete',    (40.0, 26.0),  'Oreille lointaine', TOUT),
    ('oreille_p',     'tete',    (27.5, 26.5),  'Oreille proche',    TOUT),
    ('cuisse_l',      'bassin',  (41.0, 74.0),  'Jambe lointaine',   TOUT),
    ('cuisse_p',      'bassin',  (28.5, 74.0),  'Jambe proche',      TOUT),
    ('torse',         'bassin',  (34.0, 73.0),  'Corps',             TOUT),
    ('bras_l_haut',   'torse',   (46.5, 53.5),  'Bras lointain',     TOUT),
    ('tete',          'torse',   (34.0, 46.0),  'Tete',              TOUT),
    ('bras_p_haut',   'torse',   (22.0, 54.0),  'Bras proche',       TOUT),
]
RACINE = ('bassin', (34.0, 73.0))
# sa traînée de dash : le rouge de sa cape
FANTOME = {'couleur': '#e2383e', 'force': .7, 'opacite': .36}

MAIN = {'p': (16.5, 62.7), 'l': (49.1, 64.0)}
REPOS_BRAS = {'p': (C.angle((22.0, 54.0), MAIN['p']),) * 2, 'l': (C.angle((46.5, 53.5), MAIN['l']),) * 2}
bras = C.outil_bras(REPOS_BRAS)


def completer(pieces, devant):
    """Le gros ventre et la cape que cachent les bras et le sceptre, repris du
    dessin rendu sans eux."""
    import hd_lapinroi
    peindre_sous_les_bras(pieces, devant, dessin(), hd_lapinroi.sans_bras('trone'),
                          (('Corps', 'torse'), ('Tête', 'tete'), ('Cape', 'cape')))


def cache_permis(nom, devant):
    if nom.startswith('oreille') or devant.startswith('oreille'): return False
    if devant.startswith('bras') and nom in ('torse', 'tete'): return False
    if nom == 'cape' and devant.startswith(('cuisse', 'bras')): return False
    jambe = lambda n: n.startswith('cuisse')
    return not (jambe(nom) and devant.startswith('bras'))


def vivant(nom, t):
    """La cape ondule, les oreilles bougent à peine (il est au-dessus de ça)."""
    s = math.sin(2 * math.pi * t)
    if nom.startswith('attente'): return {'cape': 3 * s, 'oreille_p': -3 * s, 'oreille_l': 4 * s}
    if nom.startswith('course'): return {'cape': 24 + 8 * math.sin(4 * math.pi * t), 'oreille_p': -16, 'oreille_l': -12}
    if nom == 'etourdi': return {'cape': 4 * s, 'oreille_p': -96 + 12 * s, 'oreille_l': 84 - 12 * s}
    if nom == 'plongeon': return {'cape': -14, 'oreille_p': -60 - 80 * t, 'oreille_l': -50 - 70 * t}
    if nom == 'a_terre': return {'cape': -14, 'oreille_p': -140 + 100 * t, 'oreille_l': -120 + 90 * t}
    if nom == 'lancer': return {'cape': 14 if t < .3 else -6}
    if nom == 'dash_arriere': return {'cape': -14, 'oreille_p': 16, 'oreille_l': 12}
    return {}


P = C.pose


# Le dash : la glissade sur le ventre. Ramassé, il se jette en avant, se pose à
# plat ventre et glisse, la tête relevée, le sceptre pointé devant, la cape qui
# claque derrière ; il finit en se redressant à moitié.
def glisse(x, cape):
    return P({'cuisse_p': 8, 'cuisse_l': -6, 'torse': 0, 'tete': -42, 'cape': cape,
              'oreille_p': -118, 'oreille_l': -104},
             bras('p', REPOS_BRAS['p'][0] + 66, corps=84), bras('l', 30, corps=84), rot=84, x=x)


DASH = [
    (0, P({'torse': 6, 'cuisse_p': -8, 'cuisse_l': 8, 'cape': 6}, y=3, sx=1.1, sy=.9)),
    (.15, P({'torse': 2, 'tete': -22, 'cuisse_p': 20, 'cuisse_l': 30, 'cape': 26, 'oreille_p': -70, 'oreille_l': -60},
            bras('p', REPOS_BRAS['p'][0] + 30, corps=52), bras('l', 10, corps=52), rot=52, x=4, y=-6)),
    (.32, glisse(4, -6)),
    (.52, glisse(5, -22)),
    (.74, glisse(6, -8)),
    (1, P({'torse': 4, 'tete': -30, 'cuisse_p': 10, 'cuisse_l': -8, 'cape': 12, 'oreille_p': -80, 'oreille_l': -70},
          bras('p', REPOS_BRAS['p'][0] + 50, corps=66), bras('l', 20, corps=66), rot=66, x=6)),
]

# L'attente : le COUP DE SCEPTRE. Il lève le sceptre en gonflant le torse, le
# menton en l'air… et le plante au sol d'un coup sec (tout le ventre
# s'écrase), puis rebondit et savoure.
RP0, RL0 = REPOS_BRAS['p'][0], REPOS_BRAS['l'][0]
ATTENTE = [
    (0, P({})),
    (.16, P({'torse': -2, 'tete': -3, 'oreille_p': -4}, bras('p', RP0 + 6), decal={'bras_p_haut': (0, -2)},
            sy=1.02)),
    (.34, P({'torse': -5, 'tete': -8, 'oreille_p': -10, 'oreille_l': 8}, bras('p', RP0 + 10),
            decal={'bras_p_haut': (0, -5), 'torse': (0, -1)}, sx=.98, sy=1.04)),
    (.46, P({'torse': 2, 'tete': 3, 'oreille_p': 14, 'oreille_l': -14}, bras('p', RP0 - 2),
            decal={'bras_p_haut': (0, 1)}, sx=1.07, sy=.92)),
    (.58, P({'torse': -1, 'tete': -2, 'oreille_p': -6, 'oreille_l': 6}, sx=.98, sy=1.03)),
    (.74, P({'torse': -3, 'tete': -4}, decal={'torse': (0, -1)})),
    (.9, P({'torse': -1, 'tete': -1})),
]

# Le lancer : le revers MÉPRISANT. Il se penche en arrière, le disque armé
# derrière la cape, puis le renvoie d'un revers en pointant le sceptre vers
# l'adversaire, nez en l'air ; le ventre s'écrase au moment du coup.
LANCER = [
    (0, P({'torse': -10, 'tete': -8, 'cuisse_p': 6, 'cuisse_l': -4, 'oreille_p': -8, 'oreille_l': -6, 'cape': 10},
          bras('l', 165), bras('p', RP0 - 16), rot=-3, x=-2, sx=.97, sy=1.04)),
    (.3, P({'torse': 12, 'tete': -6, 'cuisse_p': -10, 'cuisse_l': 12, 'oreille_p': 10, 'oreille_l': 8, 'cape': 22},
           bras('l', -20), bras('p', RP0 + 14), rot=6, x=3, sx=1.07, sy=.93)),
    (.6, P({'torse': 6, 'tete': -10, 'cuisse_p': -6, 'cuisse_l': 8, 'oreille_p': 6, 'oreille_l': 4, 'cape': 6},
           bras('l', 20), bras('p', RP0 + 8), rot=3, x=2, sy=1.03)),
    (1, P({})),
]

# La charge : il BRANDIT le sceptre, haut et penché vers l'arrière, se ramasse
# sur ses petites jambes, le disque caché derrière lui.
CHARGE = [
    (0, P({})),
    (1, P({'torse': -8, 'tete': -10, 'cuisse_p': 10, 'cuisse_l': -8, 'oreille_p': -8, 'oreille_l': -6, 'cape': 14},
          bras('p', RP0 - 20), bras('l', 150), decal={'bras_p_haut': (0, -6)}, rot=-3, y=2, sx=1.06, sy=.94)),
]


# en courant : le sceptre reste presque droit, l'autre bras balance
def bras_course(s, corps):
    return bras('p', REPOS_BRAS['p'][0] + 10 * s, corps=corps), bras('l', 80 - 34 * s, corps=corps)


ANIMS, TENIR = C.standard(bras, tenir=bras('l', 25), jambes=.7, vivant=vivant, dash=DASH, attente=ATTENTE,
                          lancer=LANCER, charge=CHARGE,
                          tete_course=2, bras_course=bras_course)


def disque_dans(nom):
    return 'bras_l_haut', (49.1, 63.5), 3


# couché par terre, il repose sur le sol (hd_anim.caler_au_sol) ; la glissade
# du dash, elle, est posée pile sur le sol
AU_SOL = [('a_terre', 'toutes'), ('plongeon', [-1]), ('plongeon', 'pas_dessous'), ('dash', [2, 3, 4, 5]),
          ('dash', 'pas_dessous')]


# sa marche à lui (hd_marches.py), à la place de la foulée commune
import hd_marches
hd_marches.appliquer(ANIMS, TENIR, hd_marches.lapinroi(bras, REPOS_BRAS['p'][0]), globals().get('vivant'))
