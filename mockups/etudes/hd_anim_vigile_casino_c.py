# -*- coding: utf-8 -*-
# LE PHYSIONOMISTE, VIDEUR DU CASINO, version C « améliorée » — vrai redessin
# (19/12/2026, paquet 3 des boss). Le même costaud (brosse, mâchoire carrée,
# lunettes noires, oreillette, costume noir, insigne doré, matraque), redessiné
# en formes avec la lumière de la forme ultime du capitaine (en haut à gauche),
# mêmes repères, mêmes pièces, mêmes animations (hd_anim_vigile_casino.py) :
#   - le COSTUME en laine fine : le buste bombé, les épaules carrées et leur
#     couture, les revers de satin qui luisent, la poche à rabat, deux boutons,
#     le pli du pantalon, les poignets de chemise qui dépassent ;
#   - la chemise blanche au col cassé, la cravate de soie et son nœud ;
#   - l'insigne doré : un écusson poli, l'étoile en relief ;
#   - des chaussures vernies (le reflet), la matraque en caoutchouc (les
#     stries de la poignée, la garde, le bout ferré) ;
#   - la TÊTE redessinée : la brosse en poils drus, la mâchoire carrée
#     modelée, l'ombre de la barbe rasée, les lunettes noires galbées et leur
#     reflet, l'oreille, l'oreillette et son fil en tire-bouchon, la bouche
#     serrée (et grande ouverte pour « HÉ, VOUS ! »).
# Aperçu seulement : pas d'export, la fiche d'origine n'est pas touchée.
import sys, math, copy
from hd_anim_vigile_casino import *      # pièces, poses, animations : les siennes
import hd_anim_vigile_casino as O
import hd_bestiaire as B
import hd_boss_c as BC
from hd_ombres_outils import sphere, cylindre, relief, plus, lin, fuseau, clamp
from hd_formes import Dessin, ellipse_pts

MOI = sys.modules[__name__]
CLE = 'vigile_casino_c:64x80:normale'
NOM_JS, SORTIE = 'VIGILE_CASINO_C_HD', 'vigile_casino_c-hd-anim.donnees.js'
POSES, BRAS, JAMBE, PARTIES, DEVANT = O.POSES, O.BRAS, O.JAMBE, O.PARTIES, O.DEVANT

RAMPES = {
    'noir': ['#050609', '#0d0f15', '#161922', '#212531', '#303646', '#454d63', '#66708a'],
    'satin': ['#07080c', '#141720', '#262b3a', '#3e465e', '#6a7494', '#a4aecb'],
    'blanc': ['#3a3e50', '#6a7088', '#9aa0b4', '#c8ccda', '#eaedf4', '#ffffff'],
    'peau': ['#46220f', '#7e4a32', '#b07454', '#d6996f', '#ecb98e', '#fcd8b8', '#fff0e0'],
    'barbe': ['#6e4a3a', '#9a6a52'],
    'cheveux': ['#060403', '#120d0b', '#221a16', '#362b25', '#544640', '#7a6c64'],
    'or': ['#4a2c02', '#a86c06', '#e0a010', '#ffd23a', '#fff1a0', '#ffffff'],
    'verre': ['#040408', '#10111a', '#262a3c', '#4a5272', '#9aa6d0', '#e6ecff'],
    'bouche': ['#2a0408', '#6e101c', '#a8303a'],
    'dent': ['#c8c4b8', '#fffdf4'],
    'acier': ['#0c0d12', '#1c1f28', '#30343e', '#4c5262', '#7a8296', '#c4ccdc'],
}
FAM = {n: (r, None, True) for n, r in (
    ('brasB', 'noir'), ('mainB', 'peau'), ('jambeB', 'noir'), ('piedB', 'noir'), ('jambeA', 'noir'),
    ('piedA', 'noir'), ('cou', 'peau'), ('chemise', 'blanc'), ('veste', 'noir'), ('revers', 'satin'),
    ('visage', 'peau'), ('oreille', 'peau'), ('cheveux', 'cheveux'), ('brasA', 'noir'), ('mainA', 'peau'),
    ('matraque', 'acier'), ('insigne', 'or'))}
FAM.update({n: (r, None, False) for n, r in (('lunettes', 'verre'), ('cravate', 'satin'), ('fil', 'blanc'), ('bouche', 'bouche'),
                                              ('dent', 'dent'), ('rase', 'barbe'), ('bouton', 'satin'))})
A = BC.Atelier(RAMPES, FAM, {'chemise': .22, 'visage': .16, 'oreille': .1, 'cheveux': .16, 'cou': .06, 'mainA': .1, 'mainB': .04, 'veste': .14,
                             'brasA': .12, 'brasB': .06, 'jambeA': .1, 'jambeB': .06, 'insigne': .1, 'piedA': .04})
MAT, c, peint = A.MAT, A.c, A.peint
K = 48 / 64                 # pixel du 64x80 -> unité


def chaussure(D, x, y, nom, k=1.0):
    P = [(x - 3.0, y - 2.4), (x + 1.8, y - 2.6), (x + 4.4, y - 1.4), (x + 6.0, y - .2), (x + 6.0, y + 1.0),
         (x - 3.2, y + 1.0)]
    A.vol(D, P, nom, plus(sphere(x + 1.0, y - 2.6, 6.4, 4.0, .18, .7, .9, 18), relief(P, .5, 0, .2)), k)
    D.rect(x - 3.2, y + .8, x + 6.0, y + 1.6, c(nom, 0))                               # la semelle
    D.trait([(x + 2.6, y - 1.6), (x + 4.8, y - .9)], .45, c(nom, 6))                    # le cirage qui brille
    D.trait([(x - 2.8, y - 1.8), (x + 1.4, y - 2.0)], .35, c(nom, 3))                   # le bord du pantalon


def corps(D):
    BUSTE = sphere(21.0, 27.0, 15.0, 17.0, .22, .76, .18, 14)
    A.vol(D, [(23.2, 18.8), (29.4, 18.8), (29.4, 23.4), (23.2, 23.4)], 'cou', cylindre((23.2, 21), (29.4, 21), 3.4, .2, .7))
    Ve = [(16.4, 22.6), (34.2, 22.4), (36.4, 25.0), (35.2, 31.4), (34.2, 42.0), (17.4, 42.2), (16.2, 31.4),
          (14.6, 25.2)]
    A.vol(D, Ve, 'veste', plus(BUSTE, relief(Ve, .8, 0, .12)), trame=4.0)
    D.trait([(16.0, 25.0), (19.0, 23.0)], .4, c('veste', 5))                            # la couture d'épaule
    D.trait([(35.4, 25.4), (33.6, 23.0)], .4, c('veste', 2))
    D.trait([(18.6, 30.0), (19.4, 41.4)], .35, c('veste', 2))                           # la pince du flanc
    D.trait([(33.0, 30.0), (32.4, 41.4)], .35, c('veste', 1))
    # la chemise, le col cassé, la cravate de soie
    A.vol(D, [(22.6, 22.4), (26.2, 32.0), (29.8, 22.4)], 'chemise', lin(-.04, .03, .62, 26, 26))
    Cr = [(25.4, 24.4), (27.0, 24.4), (27.6, 30.0), (26.2, 32.0), (24.8, 30.0)]
    A.vol(D, Cr, 'cravate', plus(lin(-.08, .01, .55, 26.2, 28), relief(Cr, .4, 0, .2)))
    A.vol(D, [(25.0, 23.0), (27.4, 23.0), (27.0, 24.6), (25.4, 24.6)], 'cravate', lin(-.1, -.1, .7, 26, 23.6))
    D.trait([(25.8, 25.4), (26.4, 30.8)], .3, c('cravate', 4))
    A.vol(D, [(22.4, 22.0), (25.8, 24.4), (24.2, 25.2), (21.6, 23.2)], 'chemise', lin(-.03, -.03, .82, 23, 23))
    A.vol(D, [(30.0, 22.0), (26.6, 24.4), (28.2, 25.2), (30.8, 23.2)], 'chemise', lin(-.03, -.03, .6, 29, 23))
    # les revers de satin
    Rg = [(21.4, 22.6), (25.4, 32.6), (23.6, 33.0), (19.8, 26.6)]
    A.vol(D, Rg, 'revers', plus(lin(-.05, -.02, .72, 22, 27), relief(Rg, .5, 0, .25)))
    Rd = [(31.0, 22.6), (27.0, 32.6), (28.6, 33.0), (32.4, 26.6)]
    A.vol(D, Rd, 'revers', plus(lin(-.05, -.02, .4, 30, 27), relief(Rd, .5, 0, .2)))
    D.trait([(20.4, 25.6), (23.6, 31.4)], .3, c('revers', 5))
    D.trait([(26.2, 32.4), (26.2, 41.8)], .4, c('veste', 0))                            # le bord du devant
    for y in (34.6, 38.0):
        D.poly(ellipse_pts(27.0, y + .4, .55, .55), c('bouton', 2))
        D.rect(26.7, y + .05, 27.1, y + .4, c('bouton', 4))
    # la poche à rabat
    Po = [(18.4, 36.2), (23.2, 36.0), (23.0, 37.4), (18.6, 37.6)]
    A.vol(D, Po, 'veste', plus(BUSTE, relief(Po, .4, 0, .25)))
    D.trait([(18.6, 37.8), (23.0, 37.6)], .35, c('veste', 0))
    # l'insigne doré : écusson poli, étoile en relief
    In = [(30.0, 27.2), (33.4, 27.0), (33.4, 29.8), (31.7, 31.2), (30.0, 29.8)]
    A.vol(D, In, 'insigne', plus(lin(-.06, -.06, .5, 31.7, 29), relief(In, .5, .2, .3)))
    D.rect(31.2, 28.0, 32.2, 29.2, c('insigne', 1))                                     # l'étoile
    D.rect(31.2, 28.0, 31.7, 28.5, c('insigne', 4))
    D.rect(30.4, 27.4, 31.0, 28.0, c('insigne', 5))
    D.trait([(22.2, 19.2), (21.6, 21.0), (22.2, 22.6)], .35, c('fil', 3))              # le fil de l'oreillette


def tete(D, crie):
    VIS = sphere(24.0, 10.0, 14.0, 14.0, .34, .66, .1, 12)

    def visage(u, v):
        I = VIS(u, v)
        if u > 30.2: I -= .1 + .02 * (u - 30.2)               # le côté lointain, tourné vers la droite
        return I
    D.poly(ellipse_pts(26.6, 13.0, 7.4, 7.8), peint('visage', visage))
    Ma = [(22.0, 16.0), (33.6, 15.4), (34.0, 19.2), (31.6, 22.0), (25.4, 22.2), (22.6, 19.6)]
    A.vol(D, Ma, 'visage', plus(visage, relief(Ma, .5, 0, .1)))                        # la mâchoire carrée
    D.trait([(31.0, 21.6), (33.4, 19.6)], .35, c('visage', 3))                         # le bord de la mâchoire
    # la brosse : poils drus, dessus plat
    Br = [(19.2, 11.4), (19.8, 6.4), (23.2, 4.2), (29.0, 3.8), (33.6, 5.8), (34.4, 9.0), (30.8, 7.6), (24.4, 8.0),
          (21.6, 9.4), (21.6, 13.0)]
    A.vol(D, Br, 'cheveux', plus(sphere(24.0, 3.0, 10.0, 7.0, .2, .8, .2), relief(Br, .6, 0, .2)), trame=6.0)
    D.trait([(20.4, 6.0), (23.4, 4.6), (28.6, 4.4)], .45, c('cheveux', 4))              # le dessus plat qui luit
    for x in (22.4, 25.0, 27.6, 30.2):
        D.trait([(x, 5.4), (x + .4, 7.4)], .3, c('cheveux', 1))                         # les poils drus
    D.trait([(20.2, 8.2), (20.6, 11.6)], .4, c('cheveux', 1))
    # l'oreille, l'oreillette et son fil
    D.poly(ellipse_pts(21.6, 15.0, 1.6, 2.2), peint('oreille', sphere(21.0, 14.2, 1.9, 2.6, .22, .7)))
    D.trait([(21.9, 13.8), (21.9, 16.2)], .4, c('oreille', 2))
    D.poly(ellipse_pts(21.8, 15.2, .9, 1.0), peint('fil', sphere(21.5, 14.9, 1.0, 1.1, .3, .7, .6)))
    D.trait([(21.4, 16.4), (22.4, 17.4), (21.4, 18.2), (22.4, 19.0)], .35, c('fil', 3))
    # les lunettes noires galbées et leur reflet
    Lu = [(22.4, 13.4), (32.2, 13.4), (31.8, 15.4), (30.4, 16.0), (28.6, 15.8), (27.8, 14.3), (27.0, 14.3),
          (26.2, 15.8), (24.4, 16.0), (23.0, 15.4)]
    A.vol(D, Lu, 'lunettes', plus(lin(.01, .05, .2, 27, 13.4), relief(Lu, .3, .2, .15)), trame=40.0)
    D.trait([(22.4, 13.5), (32.2, 13.5)], .45, c('lunettes', 0))                        # la monture
    D.trait([(23.6, 14.0), (24.6, 15.2)], .35, c('lunettes', 5))                        # le reflet en biais
    D.trait([(28.8, 14.0), (29.8, 15.2)], .35, c('lunettes', 4))
    D.trait([(21.0, 13.8), (22.4, 13.8)], .4, c('lunettes', 1))                         # la branche
    # le nez, la bouche serrée, le menton
    D.poly([(32.4, 15.6), (34.2, 17.6), (32.4, 18.0)], peint('visage', lambda u, v: visage(u, v) + .1))
    D.trait([(32.6, 18.2), (33.4, 18.2)], .3, c('visage', 2))
    if crie:
        D.poly([(27.6, 18.8), (31.6, 18.6), (31.4, 21.0), (28.2, 21.2)], c('bouche', 0))
        D.rect(28.0, 18.8, 31.4, 19.4, c('dent', 1))
        D.poly(ellipse_pts(29.6, 20.5, 1.2, .5), c('bouche', 2))
    else:
        D.trait([(27.8, 19.7), (31.2, 19.6)], .55, c('bouche', 1))
        D.trait([(28.4, 20.4), (30.6, 20.4)], .3, c('visage', 5))                         # la lèvre du bas
    D.trait([(28.0, 21.4), (30.2, 21.4)], .35, c('visage', 2))                           # le menton


def bras_lointain(D):
    A.membre(D, BRAS['B'], (5.4, 4.9, 4.6), 'brasB', .86)
    D.trait([(35.4, 30.6), (36.6, 31.6)], .35, c('brasB', 1))                          # le pli du coude
    A.vol(D, [(33.6, 36.2), (37.6, 36.2), (37.6, 37.4), (33.6, 37.4)], 'chemise', lin(-.04, -.1, .5, 35, 36.8))
    D.poly(ellipse_pts(35.6, 39.2, 2.3, 2.3), peint('mainB', sphere(35.0, 38.4, 2.6, 2.6, .22, .74)))


def bras_proche(D):
    A.membre(D, BRAS['A'], (5.8, 5.2, 5.0), 'brasA')
    D.trait([(16.6, 26.6), (15.2, 30.6)], .4, c('brasA', 5))                           # l'arête qui luit
    D.trait([(13.6, 31.4), (15.4, 32.6)], .35, c('brasA', 1))                          # le pli du coude
    A.vol(D, [(13.0, 36.4), (17.8, 36.4), (17.8, 37.6), (13.0, 37.6)], 'chemise', lin(-.05, -.1, .72, 15, 37))


def matraque(D):
    a, b = (15.0, 36.6), (17.6, 49.6)
    A.vol(D, fuseau([(a[0], a[1], 2.3), (b[0], b[1], 2.3)]), 'matraque', cylindre(a, b, 1.15, .2, .74, .7, 16))
    for t in (.55, .64, .73, .82):                                                      # les stries
        x, y = a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t
        D.trait([(x - 1.0, y + .2), (x + 1.0, y - .2)], .3, c('matraque', 1))
    D.poly(ellipse_pts(17.5, 49.4, 1.3, .9), peint('matraque', sphere(17.1, 49.0, 1.4, 1.0, .3, .7, .8)))  # le bout ferré
    A.vol(D, [(13.6, 41.2), (17.4, 41.2), (17.4, 42.2), (13.6, 42.2)], 'matraque',
          plus(lin(-.03, -.15, .55, 15.5, 41.7), relief([(13.6, 41.2), (17.4, 41.2), (17.4, 42.2), (13.6, 42.2)], .4, 0, .25)))
    D.poly(ellipse_pts(15.4, 39.4, 2.3, 2.3), peint('mainA', sphere(14.6, 38.6, 2.7, 2.7, .22, .76)))  # les doigts
    D.trait([(14.0, 39.6), (16.8, 39.2)], .35, c('mainA', 2))
    D.trait([(14.2, 38.6), (15.6, 38.4)], .3, c('mainA', 6))


def dessin_c(nom='normale', cacher=()):
    crie = POSES[nom]['visage'] == 'crie'
    D = Dessin(MAT)
    D.calque('Bras lointain', 'Bras lointain'); bras_lointain(D)
    D.calque('Jambe lointaine', 'Jambe lointaine')
    A.membre(D, JAMBE['B'], (5.6, 5.2, 4.8), 'jambeB', .86)
    chaussure(D, 30.6, 57.8, 'piedB', .88)
    D.calque('Jambe proche', 'Jambe proche')
    A.membre(D, JAMBE['A'], (6.0, 5.6, 5.2), 'jambeA')
    D.trait([(20.6, 43.0), (20.0, 54.6)], .4, c('jambeA', 5))                          # le pli du pantalon
    D.trait([(21.4, 43.0), (20.8, 54.6)], .3, c('jambeA', 2))
    chaussure(D, 19.6, 58.0, 'piedA')
    D.calque('Corps', 'Corps'); corps(D)
    D.calque('Tête', 'Tête'); tete(D, crie)
    D.calque('Bras proche', 'Bras proche'); bras_proche(D)
    D.calque('Matraque', 'Matraque'); matraque(D)
    return D


_R = {}


def rendu(nom='normale'):
    if nom not in _R: _R[nom] = BC.rendre_kit(dessin_c(nom), PARTIES, A.KIT, trame=False)
    return _R[nom]


def sans_devant(nom='normale'):
    return BC.rendre_kit(dessin_c(nom), PARTIES, A.KIT, cacher=DEVANT, trame=False)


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
ANIMS = copy.deepcopy(O.ANIMS)


def completer(pieces, devant):
    B.peindre_dessous(pieces, devant, dessin(), sans_devant('normale'),
                      (('Corps', 'torse'), ('Jambe proche', 'cuisse_p'), ('Jambe lointaine', 'cuisse_l')),
                      lambda n: n.startswith('bras_p') or n == 'matraque')
