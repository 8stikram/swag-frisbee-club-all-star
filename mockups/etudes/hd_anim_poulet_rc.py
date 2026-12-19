# -*- coding: utf-8 -*-
# LE POULET-BOT (ch. 4, le labo poulet), REPRISE C (19/12/2026, alliés
# paquet 3) : le même poulet frit robotisé (hd_poulet.py et hd_anim_poulet.py,
# pas touchés), même corps pané, mêmes pilons sur os, même tête de métal à
# l'œil-diode rouge, même antenne, même bec orange, mêmes gestes (il picore,
# court en battant des ailes, donne des coups de bec). Le design enrichi, pour
# qu'on voie au premier coup d'œil qu'il est À LA FOIS poulet et robot :
#   - la CRÊTE et le BARBILLON en métal rouge (la poule, en robot) ;
#   - le RÉACTEUR dans le poitrail : une grande plaque d'acier rivetée qui
#     perce la panure, sa fenêtre où luit un cœur cyan ;
#   - les GENOUX articulés (bagues d'acier entre la chair et l'os) et les
#     pieds de robot à trois griffes ;
#   - la PANURE EN ÉCAILLES : des rangs de plaques en quinconce, chacune
#     éclairée en haut, bordée d'ombre en bas (plus de miettes semées) ;
#   - les ARTICULATIONS d'acier : l'épaule boulonnée, les vérins des hanches,
#     le COU EN ANNEAUX ;
#   - l'ŒIL ROBOT net : la visière cerclée, la diode et sa lueur, la ligne de
#     visée, le sourcil d'acier ; le réacteur et son HALO cyan ;
# puis le modelé riche (hd_boss_c2.Riche) : rampes de 8 tons, plus d'ombre.
import os, re, sys, math
import hd_sbires_rc as S
import hd_monstres_rc as MR
from hd_boss_c2 import Riche
from hd_formes import ton, ellipse_pts as E
from hd_bestiaire import Repere, echelle

_H = S.figure('hd_poulet.py', 'hd_poulet__rc')
_H.MAT['crete'] = ton('#ffc0b0', '#f0302a', '#c01c20', '#801014', '#3a0406', seuils=(.3, .62, .88), groupe='crete')
_H.MAT['coeur'] = ton('#f0ffff', '#4af0ff', '#1ab8d8', '#0a7898', '#043040', separe=False)
_H.MAT['panure2'] = ton('#fff0c0', '#f4b850', '#d88c30', '#a8601a', '#4a2208', separe=False)
_H.MAT['plaque'] = ton('#f2f6fc', '#bac4d6', '#8c98ae', '#606c84', '#262c3a', seuils=(.3, .62, .9), groupe='plaque')


def pied(D, x, y, m, s=1.0):
    """Le pied de robot : trois griffes d'acier qui pointent devant."""
    for dx, dy in ((-2.6, .4), (1.0, 0.0), (4.2, .4)):
        D.poly([(x + dx - 1.0 * s, y + 11.2), (x + dx + 1.0 * s, y + 11.2), (x + dx + 1.6 * s, y + 12.8 + dy),
                (x + dx - .6 * s, y + 12.8 + dy)], m)


def ecailles(D, cx, cy, rx, ry, mats):
    """La panure en PLAQUES D'ÉCAILLES lisibles, peinte au pixel sur `mats`
    (pas sur le trait) : des rangs d'écailles en quinconce, chacune éclairée
    en haut et bordée d'ombre en bas, le tout en dégradé (lumière en haut à
    gauche)."""
    G = D.rendre(64, 80, contour='jingle', interdites=4)
    tons = ('d', 's', 'S', 'b', 'B', 'h', 'H')
    rows = []
    for y in range(80):
        ln = ''
        for x in range(64):
            c = G[y][x]
            if not c or c[0] not in mats or c[1] in ('out', 'deep'):
                ln += ' '; continue
            dx, dy = (x - cx) / rx, (y - cy) / ry
            d = (dx * dx + dy * dy) ** .5
            l = (-.6 * dx - .8 * dy) * .45 + .58 - .45 * max(0, d - .75)
            rang = y // 3
            u, v = (x + (rang % 2) * 2) % 4, y % 3
            l += ((-.15, .22, .22, -.15), (-.25, .06, .06, -.25), (-.38, -.3, -.3, -.38))[v][u]   # l'écaille
            ln += tons[max(0, min(6, int(l * 7)))]
        rows.append(ln)
    return rows


def details(D, nom):
    # ---- la panure plus lisible : les creux sombres semés retirés
    D.formes = [f for f in D.formes if f[1] != 'miette:deep']
    D.formes = [f for f in D.formes if not f[1].startswith('miette')]

    # ---- les genoux articulés et les pieds à griffes
    for calque, (x, y), mo, mp, s in (('Jambe lointaine', (28.4, 47.4), 'osB', 'piedB', .95),
                                       ('Jambe proche', (20.2, 47.6), 'osA', 'piedA', 1.0)):
        D.calque(calque, calque)
        D.poly(E(x + .3, y + 6.6, 2.4 * s, 1.3, 12), 'plaque')
        D.trait([(x - 2.0 * s, y + 7.6), (x + 2.6 * s, y + 7.6)], .5, 'plaque:deep')
        D.trait([(x - 1.4 * s, y + 5.8), (x + 1.6 * s, y + 5.8)], .4, 'plaque:hi')
        pied(D, x, y, mp, s)

    # ---- le réacteur du poitrail
    D.calque('Corps', 'Corps')
    D.poly([(25.6, 36.4), (32.4, 35.8), (33.0, 42.8), (26.2, 43.4)], 'plaque')
    D.trait([(25.8, 36.6), (32.2, 36.0)], .45, 'plaque:hi')
    D.poly(E(29.4, 39.6, 2.2, 2.2, 14), 'plaque:deep')
    D.poly(E(29.4, 39.6, 1.6, 1.6, 12), 'coeur')
    D.rect(28.7, 38.8, 29.3, 39.3, 'coeur:hi')
    for (x, y) in ((26.6, 37.0), (31.6, 36.6), (27.0, 42.4), (32.0, 42.0)):
        D.rect(x - .3, y - .3, x + .3, y + .3, 'rivet:deep')

    # la panure en écailles (peinte par-dessus le corps, sous les pièces de métal)
    D.motif(64, 0, 0, ecailles(D, 31.7, 50.1, 15.2, 12.5, ('corps', 'queue')),
            {'d': 'corps:deep', 's': 'corps:shade', 'S': 'panure2:shade', 'b': 'corps', 'B': 'panure2',
             'h': 'panure2:hi', 'H': 'corps:hi'})
    # le halo cyan du réacteur sur la panure, les rayons
    for (x, y) in ((33.4, 39.0), (25.0, 39.8), (29.4, 35.0), (29.6, 44.4)):
        D.poly(E(x, y, .6, .6, 8), 'coeur:shade')
    D.poly(E(29.4, 39.6, 2.4, 2.4, 14), 'plaque:deep')
    D.poly(E(29.4, 39.6, 1.8, 1.8, 14), 'coeur')
    D.poly(E(29.4, 39.6, 1.0, 1.0, 10), 'coeur:hi')
    # l'épaule : l'articulation d'acier de l'aile, son boulon
    D.calque('Bras proche', 'Bras proche')
    D.poly(E(18.6, 33.4, 2.2, 2.2, 14), 'plaque')
    D.poly(E(18.6, 33.4, .8, .8, 8), 'plaque:deep')
    D.rect(17.6, 32.2, 18.2, 32.8, 'plaque:hi')
    # les hanches : les vérins d'acier au-dessus des pilons
    for calque, (x, y) in (('Jambe lointaine', (28.4, 47.4)), ('Jambe proche', (20.2, 47.6))):
        D.calque(calque, calque)
        D.rect(x - .6, y - 2.4, x + 1.2, y + .6, 'plaque:shade')
        D.rect(x - .2, y - 2.4, x + .4, y + .6, 'plaque:hi')

    # ---- la tête : la crête en métal rouge, le barbillon sous le bec
    D.calque('Tête', 'Tête')
    R = Repere(D, echelle(31.0, 26.0, 1.12, 0, -1.4), 1.12)
    # la crête en trois lobes nets, posée au pixel
    D.motif(64, 38, 15, ["  hc  hc  hc ",
                         " hccdhccdhccd",
                         " cccdcccdcccd",
                         "cccccccccccdd",
                         "ccccccccccddd"], {'h': 'crete:hi', 'c': 'crete', 'd': 'crete:shade'})
    R.trait([(28.0, 17.0), (27.6, 14.6)], .8, 'antenne')                          # l'antenne passe devant
    R.poly(E(27.5, 14.0, 1.2, 1.2), 'boule')
    # le cou d'acier en anneaux
    for yy in (30.4, 31.8):
        R.poly(E(30.6, yy, 3.2, .8, 12), 'plaque')
        R.trait([(27.8, yy + .5), (33.4, yy + .5)], .3, 'plaque:deep')
    # l'œil robot : la visière cerclée d'acier, la diode nette, sa lueur, la ligne de visée
    R.poly(E(33.2, 25.0, 3.0, 2.8, 16), 'plaque:deep')
    R.poly(E(33.2, 25.0, 2.4, 2.2, 16), 'visiere')
    if nom == 'allume':
        R.poly(E(33.4, 25.0, 1.6, 1.6, 12), 'led:shade')
        R.poly(E(33.4, 25.0, 1.0, 1.0, 10), 'led')
        R.rect(32.9, 24.4, 33.4, 24.9, 'led:hi')
        R.trait([(30.8, 25.0), (35.8, 25.0)], .2, 'led:shade')
    else:
        R.trait([(31.6, 25.2), (35.0, 25.2)], .5, 'ledoff:hi')
    R.trait([(30.0, 22.4), (36.0, 22.0)], .5, 'plaque')                          # le sourcil d'acier
    R.poly(E(35.4, 29.8, 1.1, 1.6, 10), 'crete')
    R.rect(35.0, 29.0, 35.4, 29.6, 'crete:hi')
    return D


_H.formes = _H.dessin
RICHE = Riche(_H, details=details, poids=.5, poids_tete=.8, contraste=1.6, ombre=.08, plafond=60, budget=10,
              metal=('tete', 'plaque', 'piedA', 'piedB', 'crete', 'antenne', 'trappe'), doux=('coeur', 'led'))
RICHE.brancher()
_H.dessin = _H.formes

# la fiche d'origine, relue telle quelle sur ce dessin enrichi
_src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'hd_anim_poulet.py'), encoding='utf-8').read()
_src = re.sub(r'(?m)^(\s*)import hd_poulet$', r'\1hd_poulet = _H', _src)
for _a, _b in (("CLE = 'poulet:64x80:allume'", "CLE = 'poulet_rc:64x80:allume'"),
               ("SORTIE = 'poulet-hd-anim.donnees.js'", "SORTIE = 'poulet_rc-hd-anim.donnees.js'")):
    assert _src.count(_a) == 1, _a
    _src = _src.replace(_a, _b)
exec(compile(_src, 'hd_anim_poulet.py', 'exec'))
NOM_JS = 'POULET_HD'
assert len(dessin()['pal']) <= 62, len(dessin()['pal'])
