# -*- coding: utf-8 -*-
# LE QUATRIÈME MONSTRE DE KAIBAGRID (18/12/2026) — chapitre 9. Création
# originale en parodie, le grand serpent-dragon, fusion de quatre :
#   - RAYQUAZA : le long corps vert enroulé, les anneaux jaunes, les petits
#     bras, les longues antennes qui partent de la gueule ;
#   - LAGIACRUS : la crête dorsale d'épines blanches qui crépitent
#     d'électricité bleue, le ventre clair ;
#   - SLIFER (le dragon du ciel) : la tête rouge à couronne de cornes, et
#     surtout la SECONDE GUEULE sous la première ;
#   - le BASILIC : les grands yeux jaunes à pupille fendue, les écailles de
#     serpent.
# Dessiné grand (96 x 120, repère 48 x 60), pixels de même taille.
# Deux visages : « normale » (les deux gueules fermées, l'œil qui fixe) et
# « rugit » (les deux gueules grandes ouvertes).
# Ses gestes :
#   - à l'attente il ONDULE comme un cobra, la tête qui se balance, la queue
#     qui fouette derrière ;
#   - le lancer : il FRAPPE de la tête comme un serpent qui mord ;
#   - la charge : il se ramasse sur ses anneaux, la tête rejetée en arrière ;
#   - le dash : il RAMPE en avant, tout étiré, au ras du sol.
import sys, math
import hd_ch9_commun as K
from hd_formes import Dessin, ton, ellipse_pts

MOI = sys.modules[__name__]
NOM_JS, SORTIE, CLE = 'MONSTRE_RAYQUAZA_HD', 'monstre_rayquaza-hd-anim.donnees.js', 'monstre_rayquaza:96x120:normale'

VERT = ('#b4f0a0', '#3aa858', '#2a8446', '#1c5e34', '#082014')
JAUNE = ('#fff6b0', '#f6d23a', '#d8a81c', '#9a720c', '#3a2a04')
GLACE = ('#ffffff', '#dceef8', '#b0cce0', '#7c9ab4', '#26384a')
ECLAIR = ('#e8fbff', '#62d8ff', '#2aa8f0', '#1870c0', '#062a50')
ROUGE = ('#ff9a8a', '#d8283a', '#ac1a30', '#760e22', '#2a040c')

MAT = {
    'queue': ton(*VERT, seuils=(.26, .58, .86), groupe='queue'),
    'brasB': ton(*VERT, seuils=(.3, .6, .86), groupe='brasB'),
    'corps': ton(*VERT, seuils=(.22, .54, .84), groupe='corps'),
    'ventre': ton(*GLACE, seuils=(.26, .58, .86), groupe='corps'),
    'anneau': ton(*JAUNE, seuils=(.3, .6, .86), separe=False),
    'crete': ton(*GLACE, seuils=(.3, .6, .86), groupe='crete'),
    'eclair': ton(*ECLAIR, separe=False),
    'tete': ton(*ROUGE, seuils=(.22, .54, .84), groupe='tete'),
    'corne': ton(*ROUGE, seuils=(.3, .6, .86), groupe='corne'),
    'oeil': ton(*JAUNE, separe=False),
    'pupille': ton('#3a3020', '#0a0804', '#0a0804', '#0a0804', '#000000', separe=False),
    'gueule': ton(ROUGE[3], ROUGE[4], ROUGE[4], ROUGE[4], '#000000', separe=False),
    'dent': ton(*GLACE, separe=False),
    'brasA': ton(*VERT, seuils=(.28, .58, .86), groupe='brasA'),
}
POSES = {'normale': dict(visage='normale'), 'rugit': dict(visage='rugit')}

# l'échine : des anneaux du sol jusqu'au cou (x, y, largeur)
ECHINE = [(14.0, 54.4, 7.4), (20.0, 56.0, 7.6), (27.0, 55.6, 7.6), (33.0, 52.6, 7.4), (35.0, 46.6, 7.0),
          (33.0, 40.0, 6.6), (28.6, 34.4, 6.2), (26.2, 28.4, 5.6), (27.4, 22.6, 5.0)]
BRAS = {'B': [(33.6, 36.4), (37.6, 39.6)], 'A': [(29.0, 38.2), (33.0, 42.6)]}
TETE = (31.4, 16.6)


def corps_le_long(D, pts, mat):
    """Le gros serpent en capsules, de plus en plus fines."""
    for (ax, ay, ea), (bx, by, eb) in zip(pts, pts[1:]):
        D.trait([(ax, ay), (bx, by)], (ea + eb) / 2, mat)


def ecailles(D):
    """Les écailles de basilic : un treillis de petits chevrons sombres sur le dos."""
    for (ax, ay, ea), (bx, by, eb) in zip(ECHINE[1:], ECHINE[2:]):
        for t in (.25, .75):
            x, y = ax + (bx - ax) * t, ay + (by - ay) * t
            D.trait([(x - 1.2, y - .6), (x - .4, y + .4), (x + .4, y - .6)], .45, 'corps:shade')


def formes(nom='normale'):
    v = POSES[nom]['visage']
    D = Dessin(MAT)

    # la longue queue qui monte derrière et fouette
    D.calque('Queue', 'Queue')
    D.trait([(13.0, 52.0), (7.6, 46.0), (5.4, 38.0), (7.0, 30.0), (11.6, 24.6)], 5.0, 'queue')
    D.trait([(11.6, 24.6), (15.0, 21.6), (16.8, 18.0)], 3.4, 'queue')
    D.poly([(16.0, 18.6), (17.2, 13.4), (20.4, 15.0), (18.0, 19.4)], 'crete')               # le bout en lame
    for (x, y) in ((5.4, 36.0), (6.8, 29.6), (11.0, 25.0)):
        D.trait([(x - 1.6, y - .4), (x + 1.6, y + .4)], .9, 'anneau')
    D.poly([(4.6, 42.0), (1.4, 40.0), (4.4, 39.0)], 'crete')
    D.poly([(4.2, 34.0), (1.0, 31.4), (4.6, 31.0)], 'crete')

    D.calque('Bras lointain', 'Bras lointain')
    D.trait(BRAS['B'], 2.8, 'brasB')
    for d in (-1.2, .2, 1.6):
        D.trait([(37.6, 39.6), (39.6 + d * .3, 40.6 + d)], .8, 'crete')

    # le corps enroulé : l'anneau au sol, le cou qui se dresse, le ventre clair
    D.calque('Corps', 'Corps')
    # deux anneaux empilés au sol (le dessous puis le dessus), un sillon sombre entre
    D.trait([(33.0, 57.0), (22.0, 57.4), (11.0, 57.0), (7.4, 55.0)], 5.2, 'corps')
    D.trait([(30.0, 58.8), (20.0, 59.4), (11.0, 58.8)], 1.4, 'ventre')
    D.trait([(8.4, 54.4), (12.0, 52.4), (20.0, 51.4), (28.0, 52.0)], 5.0, 'corps')
    D.trait([(10.0, 54.6), (14.0, 54.2), (21.0, 54.0), (29.0, 54.6)], .5, 'corps:deep')    # le sillon
    corps_le_long(D, ECHINE[2:], 'corps')
    D.trait([(36.2, 50.0), (37.2, 46.0), (35.6, 41.4), (31.6, 36.6), (29.4, 32.0), (29.0, 27.6)], 2.6, 'ventre')
    for (x, y) in ((14.0, 57.0), (22.0, 57.4), (16.0, 51.8), (24.0, 51.6)):                # les anneaux au sol
        D.trait([(x - .4, y - 2.2), (x + .4, y + 1.6)], 1.1, 'anneau')
    for (ax, ay, ea), (bx, by, eb) in zip(ECHINE[2:], ECHINE[3:]):                         # les anneaux du cou
        dx, dy = bx - ax, by - ay
        n = math.hypot(dx, dy)
        nx, ny = -dy / n, dx / n
        x, y = (ax + bx) / 2, (ay + by) / 2
        e = (ea + eb) / 2 * .46
        D.trait([(x - nx * e, y - ny * e), (x + nx * e * .5, y + ny * e * .5)], 1.1, 'anneau')
    ecailles(D)
    # la crête de Lagiacrus : des épines de glace plantées le long du dos, qui crépitent
    epines = [(12.0, 50.0, -115), (19.0, 49.0, -95), (26.0, 49.4, -80)]
    for (ax, ay, ea), (bx, by, eb) in zip(ECHINE[3:8], ECHINE[4:9]):
        dx, dy = bx - ax, by - ay
        n = math.hypot(dx, dy)
        nx, ny = dy / n, -dx / n                                                            # vers le dos
        if nx > 0: nx, ny = -nx, -ny
        e = (ea + eb) / 4 - .4
        epines.append(((ax + bx) / 2 + nx * e, (ay + by) / 2 + ny * e, math.degrees(math.atan2(ny, nx)) - 20))
    for (x, y, a_) in epines:
        r = math.radians(a_)
        bx, by = x + 3.6 * math.cos(r), y + 3.6 * math.sin(r)
        px_, py_ = -math.sin(r) * 1.3, math.cos(r) * 1.3
        D.poly([(x - px_, y - py_), (bx, by), (x + px_, y + py_)], 'crete')
        D.trait([(bx - .6 * math.sin(r), by + .6 * math.cos(r)), (bx, by)], .7, 'eclair')

    # la tête rouge de Slifer : la couronne, les deux gueules, l'œil de basilic
    D.calque('Tête', 'Tête')
    cx, cy = TETE
    D.poly([(cx - 3.0, cy - 2.6), (cx - 9.4, cy - 8.0), (cx - 4.0, cy - 5.6)], 'corne')     # la couronne
    D.poly([(cx - 1.6, cy - 3.6), (cx - 5.0, cy - 11.4), (cx + .2, cy - 4.4)], 'corne')
    D.poly([(cx - 4.0, cy - 1.0), (cx - 10.4, cy - 2.4), (cx - 4.6, cy + 1.4)], 'corne')
    D.trait([(cx - 2.0, cy + 1.4), (cx - 7.0, cy + .4), (cx - 11.0, cy - 1.8), (cx - 13.4, cy + .6)], .9, 'anneau')
    D.trait([(cx - 2.0, cy + 2.6), (cx - 6.6, cy + 3.4), (cx - 10.0, cy + 2.4), (cx - 12.0, cy + 4.6)], .9, 'anneau')
    D.poly(ellipse_pts(cx - 1.0, cy, 5.0, 4.4), 'tete')
    D.poly([(cx + 1.0, cy - 3.0), (cx + 10.6, cy - 1.0), (cx + 11.0, cy + 1.6), (cx + 1.6, cy + 2.4)], 'tete')
    if v == 'rugit':
        D.poly([(cx + 1.6, cy + 2.0), (cx + 11.0, cy + 1.8), (cx + 9.6, cy + 6.0), (cx + 2.0, cy + 4.6)], 'gueule')
        D.poly([(cx + 1.0, cy + 4.2), (cx + 10.0, cy + 5.6), (cx + 8.6, cy + 7.6), (cx + .6, cy + 6.6)], 'tete')
        D.poly([(cx + .4, cy + 6.4), (cx + 7.6, cy + 7.6), (cx + 6.2, cy + 10.6), (cx + .2, cy + 9.0)], 'gueule')
        D.poly([(cx - .6, cy + 8.6), (cx + 6.4, cy + 10.2), (cx + 4.6, cy + 12.0), (cx - .8, cy + 10.8)], 'tete')
    else:
        D.poly([(cx + 1.4, cy + 2.0), (cx + 10.8, cy + 1.6), (cx + 10.0, cy + 4.0), (cx + 1.8, cy + 4.6)], 'tete')
        D.poly([(cx + .4, cy + 4.6), (cx + 8.4, cy + 4.4), (cx + 7.4, cy + 7.6), (cx + .2, cy + 7.6)], 'tete')
    D.poly(ellipse_pts(cx - 2.4, cy - 2.0, 1.8, 1.0), 'tete:hi')
    # les antennes de Rayquaza, depuis le coin de la gueule
    k = {'y': 'oeil', 'Y': 'oeil:hi', 'k': 'pupille', 'b': 'tete:deep', 'w': 'dent', 'r': 'gueule', 'R': 'tete:deep'}
    D.motif(96, 64, 26, ["bbbbbb", " yyYyy", " yykyy", " yykyy", "  yky"], k)              # l'œil de basilic
    D.motif(96, 84, 31, ["R"], k)                                                           # la narine
    if v == 'rugit':
        D.motif(96, 68, 38, ["w w w w w w"], k)
        D.motif(96, 68, 41, [" w w w w w"], k)
        D.motif(96, 66, 47, ["w w w w"], k)
    else:
        D.motif(96, 66, 37, ["bbbbbbbbbbbbbbbbb", "  w  w  w  w  w"], k)                  # la première gueule
        D.motif(96, 64, 44, ["bbbbbbbbbbbbb", " w  w  w  w"], k)                            # la seconde gueule

    D.calque('Bras proche', 'Bras proche')
    D.trait(BRAS['A'], 3.0, 'brasA')
    D.poly(ellipse_pts(30.6, 39.6, 1.2, .8), 'brasA:hi')
    for d in (-1.2, .2, 1.6):
        D.trait([(33.0, 42.6), (35.0 + d * .3, 43.6 + d)], .8, 'crete')
    return D


K.monter(MOI, base=(96, 120), parties=['Queue', 'Bras lointain', 'Corps', 'Tête', 'Bras proche'],
         visages=('rugit',), bras=BRAS, racine=(24.0, 54.0), tete=(27.6, 22.0),
         fond=[('queue', 'torse', (12.0, 51.0), 'Queue')], peindre=(('Corps', 'torse'),), redresser=0)
P, bras, RL, RP, REPOS = MOI.P, MOI.bras, MOI.RL, MOI.RP, MOI.REPOS
FANTOME = {'couleur': '#3aa858', 'force': .8, 'opacite': .4}


def cache_permis(nom, dev):
    return nom != 'queue' and not (nom in ('torse', 'tete') and dev.startswith('bras_p'))


def vivant(nom, t):
    if nom.startswith('course'): return {'queue': 10 * math.sin(4 * math.pi * t)}
    if nom in ('dash', 'plongeon', 'dash_arriere'): return {'queue': 24}
    return {'queue': 7 * math.sin(2 * math.pi * t)}


def ondule(i):
    """Image i (sur 8) : il ondule comme un cobra, la tête en retard sur le
    corps, la queue qui fouette à contretemps."""
    t = i / 8
    s = math.sin(2 * math.pi * t)
    c = math.sin(2 * math.pi * (t - .2))
    return P({'torse': 3 * s, 'tete': -5 * c, 'queue': 10 * math.sin(2 * math.pi * (t + .3))},
             bras('l', RL[0] + 12 * c), bras('p', RP[0] - 12 * c), sy=1 + .015 * s)


ATTENTE = [(i / 8, ondule(i)) for i in range(8)]
LANCER = [
    (0, P({'torse': -12, 'tete': -18, 'queue': 20}, bras('l', -60), bras('p', -40), rot=-4, x=-2)),
    (.3, P({'torse': 12, 'tete': 16, 'queue': -24}, bras('l', 10), bras('p', 20), rot=6, x=4)),
    (.62, P({'torse': 8, 'tete': 10, 'queue': -14}, bras('l', 20), bras('p', 30), rot=4, x=3)),
    (1, P({}, *REPOS)),
]
CHARGE = [
    (0, P({}, *REPOS)),
    (1, P({'torse': -10, 'tete': -24, 'queue': 26}, bras('l', -80), bras('p', -60), y=3, sx=1.06, sy=.92, x=-2)),
]
DASH = [
    (0, P({'torse': 6}, bras('l', 60), bras('p', 60), sx=1.04, sy=.96)),
    (.25, P({'torse': 24, 'tete': 6, 'queue': 30}, bras('l', 120), bras('p', 110), rot=14, x=6, y=3, sx=1.12,
            sy=.88)),
    (.6, P({'torse': 20, 'tete': 4, 'queue': 24}, bras('l', 116), bras('p', 106), rot=12, x=6, y=3, sx=1.08,
           sy=.9)),
    (1, P({}, *REPOS, x=2)),
]
K.finir(MOI, ATTENTE, LANCER, CHARGE, DASH, tenir=bras('l', 10), vivant=vivant, course_rot=8,
        tetes={'attente': [(0, 'normale')], 'lancer': [(0, 'rugit'), (.7, 'normale')], 'charge': [(.3, 'rugit')],
               'dash': [(0, 'rugit')]})
