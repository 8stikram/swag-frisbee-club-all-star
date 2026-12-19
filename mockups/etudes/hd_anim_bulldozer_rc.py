# -*- coding: utf-8 -*-
# BULLDOZER (ch. 4, le hamster d'Alberto), REPRISE C (19/12/2026, alliés
# paquet 3) : le même hamster vert fluo en boule (hd_bulldozer.py et
# hd_anim_bulldozer.py, pas touchés), mêmes bajoues pleines, mêmes gros yeux
# noirs, mêmes petites pattes roses, mêmes gestes (il grignote, trottine, roule
# en boule). Le design enrichi, lisible tout petit en jeu :
#   - le PELAGE EN MÈCHES : les touffes qui hérissent le dos, la nuque, les
#     bajoues et le poitrail, les mèches claires côté lumière, sombres
#     côté ombre ;
#   - le vrai CASQUE DE CHANTIER jaune (celui qu'il porte sur l'épaule
#     d'Alberto : c'est un bulldozer) : nervure, large rebord, la LAMPE dans
#     son boîtier noir ;
#   - l'EXPRESSION décidée : paupières froncées, yeux à deux reflets, le
#     sourire fier aux deux grandes incisives ;
#   - les bajoues et les pattes modelées : creux, reflets, doigts, orteils,
#     points des moustaches ;
#   - la GRAINE DE TOURNESOL serrée dans les pattes (il grignote) ;
# puis le modelé riche (hd_boss_c2.Riche) : rampes de 8 tons, plus d'ombre.
import os, re, sys
import hd_sbires_rc as S
from hd_boss_c2 import Riche
from hd_formes import ton, ellipse_pts as E
from hd_bestiaire import Repere, echelle

_H = S.figure('hd_bulldozer.py', 'hd_bulldozer__rc')
_H.MAT['casque'] = ton('#fffbd0', '#ffd23a', '#e0a41a', '#a8700e', '#4a3004', seuils=(.3, .62, .88), groupe='casque')
_H.MAT['meche'] = ton('#d0fa80', '#7ae034', '#46b028', '#247a20', '#0e4a16', separe=False)
_H.MAT['lampe'] = ton('#ffffff', '#fffbe0', '#f0e0a0', '#b8a060', '#5a4a20', separe=False)
_H.MAT['graine'] = ton('#8a8a9a', '#2a2a34', '#1c1c24', '#121218', '#060608', seuils=(.3, .62, .88), groupe='graine')
_H.MAT['raie'] = ton('#ffffff', '#f4f0e4', '#d8d0bc', '#a89c84', '#5a5040', separe=False)


import math


def touffes(D, cx, cy, rx, ry, angles, m, long=1.6, meche=True):
    """Les touffes de poil qui hérissent le bord d'une ellipse (lumière en haut à
    gauche) et, dedans, la mèche qui les prolonge : claire côté lumière,
    sombre côté ombre."""
    for a_ in angles:
        a = math.radians(a_)
        nx, ny = math.cos(a), math.sin(a)
        tx, ty = -ny, nx
        px, py = cx + rx * nx, cy + ry * ny
        D.poly([(px - tx * 1.1 - nx * .8, py - ty * 1.1 - ny * .8), (px + tx * 1.1 - nx * .8, py + ty * 1.1 - ny * .8),
                (px + nx * long + tx * .7, py + ny * long + ty * .7)], m)
        if meche:
            lum = -.7 * nx - .7 * ny
            D.trait([(px - nx * 1.0, py - ny * 1.0), (px - nx * 3.4 + tx * .9, py - ny * 3.4 + ty * .9)], .45,
                    m + (':hi' if lum > .35 else ':shade'))


def fourrure(D, cx, cy, r, mats, n=22, tourne=0.0):
    """Le pelage EN MÈCHES, peint au pixel sur les matières `mats` (pas sur le
    trait) : la lumière en haut à gauche en dégradé de 8 verts, et des mèches
    en coin qui rayonnent du centre, chacune claire d'un côté, sombre de
    l'autre."""
    G = D.rendre(64, 80, contour='jingle', interdites=4)
    tons = ('d', 'D', 's', 'S', 'b', 'B', 'h', 'H')
    rows = []
    for y in range(80):
        ln = ''
        for x in range(64):
            c = G[y][x]
            if not c or c[0] not in mats or c[1] in ('out', 'deep'):
                ln += ' '; continue
            dx, dy = (x - cx) / r, (y - cy) / r
            d = (dx * dx + dy * dy) ** .5
            l = (-.6 * dx - .8 * dy) * .6 + .36 - .5 * max(0, d - .7)
            rang = int(d * 4.2)                                                  # les rangs de touffes
            t = (math.atan2(dy, dx) / (2 * math.pi) * n + tourne + rang * .5 + d * .8) % 1
            fr = (d * 4.2) % 1
            l += (.3 * (t - .5) + .16 * (fr - .5)) * min(1, d * 1.8)
            ln += tons[max(0, min(7, int(l * 8)))]
        rows.append(ln)
    return rows


def details(D, nom):
    # ---- le corps : le pelage hérissé en touffes, les mèches qui suivent la boule
    D.calque('Corps', 'Corps')
    # le ventre : la touffe claire du poitrail, le creux du ventre
    touffes(D, 30.0, 47.0, 8.6, 9.4, (205, 225, 245), 'ventre', 1.2, meche=False)
    D.trait([(25.6, 50.4), (27.0, 53.8), (30.0, 55.4)], .5, 'ventre:shade')
    # les petits pieds : les orteils, le coussinet
    for calque, (x, y, m) in (('Jambe lointaine', (33.6, 58.6, 'piedB')), ('Jambe proche', (22.4, 58.7, 'piedA'))):
        D.calque(calque, calque)
        for dx in (.6, 1.8):
            D.trait([(x + dx, y - .6), (x + dx + .4, y + .8)], .35, m + ':deep')
        D.trait([(x - 2.4, y - .6), (x - .6, y - 1.2)], .4, m + ':hi')

    # ---- la tête (même repère que le dessin : la grosse tête ×1.12)
    D.calque('Tête', 'Tête')
    T = D
    R = Repere(T, echelle(31.0, 30.0, 1.12, 0, -.6), 1.12)
    # les bajoues modelées : le creux sous la joue, le reflet, les touffes
    touffes(R, 27.6, 35.2, 6.0, 4.8, (120, 145, 170), 'joue', 1.2, meche=False)
    R.trait([(23.2, 37.0), (26.4, 39.4), (30.4, 39.2)], .55, 'joue:shade')
    R.trait([(24.4, 33.0), (27.0, 31.6)], .5, 'joue:hi')
    R.trait([(37.0, 37.8), (40.2, 37.6), (42.0, 35.8)], .5, 'joue:shade')
    for (x, y) in ((40.4, 33.6), (41.4, 34.4), (40.2, 35.0)):                      # les points des moustaches
        R.rect(x, y, x + .4, y + .4, 'museau:deep')
    # le casque de chantier : le dôme jaune, la nervure, le large rebord, la lampe
    R.poly([(22.6, 23.6), (23.2, 19.6), (25.8, 16.4), (30.0, 15.2), (34.2, 16.0), (37.2, 18.8), (38.4, 23.2)], 'casque')
    R.poly([(29.0, 15.4), (31.2, 15.2), (31.6, 23.2), (29.2, 23.4)], 'casque:shade')  # la nervure
    R.trait([(29.6, 15.8), (29.8, 22.6)], .35, 'casque:hi')
    R.trait([(24.6, 20.6), (27.0, 17.4)], .7, 'casque:hi')
    R.trait([(21.0, 23.8), (41.4, 23.0)], 1.4, 'casque')                            # le rebord, plus long devant
    R.trait([(21.2, 24.6), (41.2, 23.8)], .5, 'casque:deep')
    R.trait([(22.0, 23.2), (36.0, 22.6)], .4, 'casque:hi')
    R.poly([(33.8, 18.6), (37.8, 18.2), (38.2, 22.2), (34.2, 22.4)], 'graine')   # la lampe : le boîtier
    R.poly(E(36.0, 20.3, 1.4, 1.4, 12), 'lampe')                                    # le verre qui luit
    R.rect(35.4, 19.6, 35.9, 20.1, 'lampe:hi')
    # l'oreille proche qui dépasse du casque
    R.poly(E(22.8, 22.4, 2.6, 2.4), 'oreille')
    R.poly(E(23.0, 22.6, 1.3, 1.3), 'creux:base')
    # les joues roses
    R.poly(E(27.0, 34.2, 2.2, 1.3, 10), 'nez:hi')
    R.poly(E(39.8, 34.0, 1.2, 1.0, 8), 'nez:hi')
    # l'expression : les paupières froncées, décidées (« BOUCLIER ! »)
    # le sourire fier, les deux grandes incisives
    R.rect(38.2, 33.0, 39.8, 35.0, 'dents')
    R.trait([(39.0, 33.2), (39.0, 35.0)], .25, 'dents:shade')
    R.trait([(37.2, 32.2), (38.4, 33.0), (39.8, 33.0), (41.0, 32.0)], .5, 'bouche')
    # les gros yeux noirs au pixel (noir franc, deux reflets), la paupière
    # qui tombe sur le coin intérieur
    if nom == 'boule':
        k = {'P': 'oeil', 'K': 'oeil:hi', 'd': 'tete:out'}
        T.motif(64, 39, 32, [" dd", " ddddd", " PKKdd", "PPKPPP", " PPPKP", " PPPP"], k)
        T.motif(64, 50, 32, ["  dd", "ddd", "dKPP", "PPPK", "PPP"], k)
    # ---- le pelage en mèches, peint en dernier (le dos et la tête)
    k8 = {'d': 'corps:deep', 'D': 'meche:deep', 's': 'corps:shade', 'S': 'meche:shade', 'b': 'corps',
          'B': 'meche', 'h': 'meche:hi', 'H': 'corps:hi'}
    T.motif(64, 0, 0, fourrure(T, 33.9, 60.3, 17.9, ('corps',), 18), k8)
    T.motif(64, 0, 0, fourrure(T, 38.9, 38.6, 15.5, ('tete', 'oreille'), 15, .3),
            dict(k8, d='tete:deep', s='tete:shade', b='tete', H='tete:hi'))
    # ---- la graine de tournesol serrée dans les pattes
    D.calque('Bras proche', 'Bras proche')
    D.poly([(30.6, 36.6), (32.4, 35.8), (34.0, 37.4), (33.6, 41.2), (31.6, 42.2), (30.4, 40.0)], 'graine')
    D.motif(64, 42, 50, ["r", "r", "r"], {'r': 'raie:hi'})                          # la raie blanche
    D.trait([(27.0, 40.2), (30.6, 42.6)], 2.8, 'brasA')                              # la patte par-dessus
    for dx in (0.0, 1.0, 2.0):                                                       # les doigts
        D.trait([(29.0 + dx * .6, 42.4 + dx * .2), (29.6 + dx * .6, 43.6 + dx * .2)], .3, 'brasA:deep')
    D.trait([(26.6, 39.6), (29.4, 41.0)], .4, 'brasA:hi')
    return D


_H.formes = _H.dessin
RICHE = Riche(_H, details=details, poids=.5, poids_tete=.78, contraste=1.6, ombre=.08, plafond=60, budget=12,
              metal=('casque',), doux=('ventre', 'museau', 'joue'))
RICHE.brancher()
_H.dessin = _H.formes

# la fiche d'origine, relue telle quelle sur ce dessin enrichi
_src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'hd_anim_bulldozer.py'), encoding='utf-8').read()
_src = re.sub(r'(?m)^(\s*)import hd_bulldozer$', r'\1hd_bulldozer = _H', _src)
for _a, _b in (("CLE = 'bulldozer:64x80:boule'", "CLE = 'bulldozer_rc:64x80:boule'"),
               ("SORTIE = 'bulldozer-hd-anim.donnees.js'", "SORTIE = 'bulldozer_rc-hd-anim.donnees.js'")):
    assert _src.count(_a) == 1, _a
    _src = _src.replace(_a, _b)
exec(compile(_src, 'hd_anim_bulldozer.py', 'exec'))
NOM_JS = 'BULLDOZER_HD'
CAPES = ()
assert len(dessin()['pal']) <= 62, len(dessin()['pal'])
