# -*- coding: utf-8 -*-
# PAC-MICKELIX, version C « améliorée » (19/12/2026, paquet 3 des boss). Il a
# été validé tel quel (« magnifique, il est parfait ») : son DESSIN NE CHANGE
# PAS. Même silhouette au point près, même visage (la tête camembert blanc
# crème, l'œil ovale entaillé, la part manquante qui fait la bouche), mêmes
# grandes oreilles, même borne d'arcade au ventre, même noir et blanc de vieux
# cartoon, mêmes pièces et animations (hd_anim_pac_mickelix.py). Seuls le
# volume, les matières et les petits détails gagnent, sous la lumière de la
# forme ultime du capitaine (en haut à gauche) :
#   - le caoutchouc noir des vieux dessins animés : bombé, avec son reflet
#     laqué, et le grain de pellicule gardé ;
#   - la tête crème modelée en boule (sans toucher l'œil ni la bouche) ;
#   - les gants en coton rebondis, les chaussures vernies qui brillent ;
#   - la borne : le chanfrein du bois peint, la vitre bombée, les boutons ;
#   - le short à carreaux en tissu, sa pièce rapportée cousue.
# Aperçu seulement : pas d'export, la fiche d'origine n'est pas touchée.
import sys, math, copy
from hd_anim_pac_mickelix import *       # pièces, poses, animations : les siennes
import hd_anim_pac_mickelix as O
import hd_bestiaire as B
import hd_boss_c as BC
from hd_ombres_outils import sphere, cylindre, relief, plus, lin, fuseau, clamp
from hd_formes import Dessin, ellipse_pts

MOI = sys.modules[__name__]
CLE = 'pac_mickelix_ombres_c:96x120:normale'
NOM_JS, SORTIE = 'PAC_MICKELIX_OMBRES_C_HD', 'pac_mickelix_ombres_c-hd-anim.donnees.js'
POSES, BRAS, JAMBE, PARTIES, DEVANT, BASE, TETE = O.POSES, O.BRAS, O.JAMBE, O.PARTIES, O.DEVANT, O.BASE, O.TETE

RAMPES = {
    'noir': ['#040404', '#100f0e', '#1a1918', '#262422', '#3a3734', '#5a5652', '#8a8680'],
    'creme': ['#3c3a34', '#8a877c', '#b4b1a5', '#d6d3c7', '#efede4', '#ffffff'],
    'gris': ['#161514', '#3a3836', '#55524e', '#73706b', '#9a9792', '#d8d6d0'],
    'vert': ['#1e8a14', '#3fd420', '#7cff3a', '#eaffb4'],
    'ecran': ['#050505', '#1c1b1a', '#2a2927', '#3a3936', '#f4f2ea'],
    'gueule': ['#000000', '#1a0404', '#2a0808'],
}
_F = (('queue', 'noir'), ('brasB', 'noir'), ('gantB', 'creme'), ('jambeB', 'noir'), ('piedB', 'noir'),
      ('jambeA', 'noir'), ('piedA', 'noir'), ('corps', 'noir'), ('poitrail', 'creme'), ('short', 'gris'),
      ('tete', 'creme'), ('borneT', 'gris'), ('oreille', 'noir'), ('brasA', 'noir'), ('gantA', 'creme'))
FAM = {n: (r, None, True) for n, r in _F}
FAM.update({n: (r, None, False) for n, r in (('oeil', 'noir'), ('blanc', 'creme'), ('ecranT', 'ecran'),
                                              ('gueule', 'gueule'))})
A = BC.Atelier(RAMPES, FAM, {'tete': .24, 'gantA': .2, 'gantB': .14, 'poitrail': .2, 'short': .24, 'borneT': .14},
               S=2.0, trame=2.5)
MAT, c, peint = A.MAT, A.c, A.peint

CAOUTCHOUC = dict(amb=.16, dif=.62, spec=.7)


def chaussure(D, x, y, nom, k=1.0):
    D.poly(ellipse_pts(x + 2.6, y - .8, 5.6, 3.2), peint(nom, sphere(x + 1.4, y - 2.6, 6.6, 4.4, .16, .7, .9, 20), k))
    D.rect(x - 3.0, y + .6, x + 8.2, y + 2.2, peint(nom, lin(-.03, -.25, .3, x + 2, y + 1.4), k))
    D.trait([(x - 2.8, y + .7), (x + 8.0, y + .7)], .25, c(nom, 4))
    D.poly(ellipse_pts(x + 4.2, y - 2.2, 1.8, 1.0), c(nom, 6))                         # le vernis qui brille


def gant(D, x, y, nom, k=1.0):
    D.poly(ellipse_pts(x, y, 2.9 * k, 2.6 * k), peint(nom, sphere(x - 1.0 * k, y - 1.0 * k, 3.6 * k, 3.4 * k,
                                                                     .26, .72, .15)))
    Mc = [(x - 2.7 * k, y - 3.2 * k), (x + 2.7 * k, y - 3.2 * k), (x + 2.7 * k, y - 1.9 * k), (x - 2.7 * k, y - 1.9 * k)]
    D.poly(Mc, peint(nom, cylindre((x - 2.7 * k, y - 2.5 * k), (x + 2.7 * k, y - 2.5 * k), .8 * k, .3, .7)))
    D.trait([(x - 2.7 * k, y - 1.9 * k), (x + 2.7 * k, y - 1.9 * k)], .35, c(nom, 2))
    for dx in (-1.0, .2, 1.4):
        D.trait([(x + dx, y - .8), (x + dx, y + .8)], .3, c(nom, 1))
    D.poly(ellipse_pts(x - .9, y - .7, .9, .6, 8), c(nom, 5))


def grain(D, nom, x0, y0, x1, y1, pas=2.3):
    y, r = y0, 0
    while y < y1:
        x = x0 + (pas / 2 if r % 2 else 0)
        while x < x1:
            D.rect(x, y, x + .5, y + .5, c(nom, 5))
            x += pas * 1.7
        y += pas; r += 1


def membre(D, pts, ws, nom, k=1.0):
    A.membre(D, pts, (ws[0], (ws[0] + ws[1]) / 2, ws[1]), nom, k, **CAOUTCHOUC)


def dessin_c(nom='normale'):
    P = POSES[nom]
    D = Dessin(MAT)
    D.calque('Queue', 'Queue')
    q = [(19.6, 40.0), (15.0, 41.6), (11.0, 40.0), (8.6, 35.4), (8.4, 30.4), (10.2, 27.6), (12.6, 28.4),
         (12.4, 31.0), (10.4, 31.0)]
    D.trait(q, 1.3, c('queue', 2))
    D.trait(q[:6], .45, c('queue', 4))
    D.trait([(15.0, 41.0), (11.4, 39.4)], .4, c('queue', 6))

    D.calque('Bras lointain', 'Bras lointain')
    membre(D, BRAS['B'], (3.0, 2.8), 'brasB', .84)
    gant(D, 35.0, 40.0, 'gantB', .92)
    D.calque('Jambe lointaine', 'Jambe lointaine')
    membre(D, JAMBE['B'], (3.6, 3.2), 'jambeB', .84)
    chaussure(D, 29.4, 57.6, 'piedB', .86)
    D.calque('Jambe proche', 'Jambe proche')
    membre(D, JAMBE['A'], (3.8, 3.4), 'jambeA')
    chaussure(D, 20.4, 57.8, 'piedA')

    # ---- le corps de caoutchouc et la borne d'arcade
    D.calque('Corps', 'Corps')
    D.rect(23.2, 21.4, 27.0, 25.0, peint('corps', cylindre((23.2, 23), (27.0, 23), 1.9, .16, .66, .4)))
    D.poly(ellipse_pts(24.8, 31.8, 7.4, 8.8), peint('corps', sphere(21.6, 27.6, 9.6, 11.2, .14, .7, .8, 18)))
    Bo = [(20.2, 24.6), (30.2, 24.4), (30.6, 36.0), (19.8, 36.2)]
    D.poly(Bo, peint('borneT', plus(lin(-.05, -.02, .5, 25.2, 30), relief(Bo, .9, 0, .35, .2))))
    D.trait([(20.2, 24.6), (19.8, 36.2)], .6, c('borneT', 5))                          # le chanfrein éclairé
    D.trait([(30.2, 24.4), (30.6, 36.0)], .6, c('borneT', 1))
    D.rect(20.8, 24.9, 29.8, 26.2, peint('poitrail', lin(-.03, -.2, .62, 25, 25.5)))   # le bandeau lumineux
    for x in (21.8, 23.6, 25.4, 27.2, 29.0):
        D.rect(x, 25.3, x + .6, 25.8, c('poitrail', 2))
    D.rect(20.8, 26.6, 29.8, 31.4, c('borneT', 1))                                     # le cadre de l'écran
    D.trait([(20.8, 31.3), (29.8, 31.3)], .25, c('borneT', 3))
    D.rect(21.4, 27.0, 29.2, 31.0, peint('ecranT', sphere(23.0, 27.6, 7.0, 5.0, .0, .55), trame=40.0))   # la vitre bombée
    D.motif(96, 47, 55, [" W   W ",
                         "  WWW  ",
                         " WWWWW ",
                         "WW W WW",
                         "W W W W"], {'W': c('ecranT', 4)})
    D.rect(21.4, 27.0, 29.2, 27.5, c('ecranT', 4))                                     # le reflet de la vitre
    D.rect(21.8, 27.8, 22.3, 29.0, c('ecranT', 3))
    Tc = [(20.0, 31.6), (30.4, 31.4), (31.2, 33.8), (19.4, 34.0)]
    D.poly(Tc, peint('borneT', plus(lin(-.04, -.12, .72, 25, 32.6), relief(Tc, .5, 0, .2))))   # le tableau de commande
    D.trait([(19.6, 33.8), (31.0, 33.6)], .3, c('borneT', 1))
    D.trait([(22.6, 32.6), (22.6, 31.0)], .5, c('borneT', 0))                          # la manette
    D.poly(ellipse_pts(22.6, 30.9, .9, .9, 8), peint('oeil', sphere(22.2, 30.5, 1.1, 1.1, .1, .5, .9)))
    D.rect(22.2, 30.4, 22.6, 30.8, c('oeil', 6))
    for x in (26.2, 27.8, 29.4):
        D.poly(ellipse_pts(x, 32.7, .7, .45, 8), c('poitrail', 4))
        D.trait([(x - .6, 33.1), (x + .6, 33.1)], .2, c('poitrail', 1))
    D.rect(24.0, 34.4, 26.6, 35.6, c('borneT', 1))                                     # la fente à pièces
    D.rect(25.0, 34.7, 25.5, 35.3, c('poitrail', 4))
    D.poly(ellipse_pts(20.6, 27.4, 1.2, 2.4), c('corps', 5))                           # le reflet laqué
    D.rect(20.2, 26.2, 20.7, 27.2, c('corps', 6))
    grain(D, 'corps', 19.0, 26.0, 22.4, 39.0)
    Sh = [(17.0, 36.4), (32.6, 36.0), (33.4, 44.0), (26.0, 44.4), (24.8, 41.0), (23.6, 44.6), (16.4, 44.4)]
    D.poly(Sh, peint('short', plus(sphere(20.0, 36.0, 16.0, 12.0, .24, .66), relief(Sh, .6, 0, .15)), trame=40.0))
    for x in (19.6, 23.2, 26.8, 30.4):                                                 # les carreaux
        D.trait([(x, 36.6), (x + .4, 44.2)], .45, c('short', 1))
    for y in (38.8, 41.6):
        D.trait([(17.0, y), (33.0, y)], .45, c('short', 1))
    D.rect(28.0, 39.2, 31.2, 42.2, peint('poitrail', lin(-.06, -.06, .4, 29.6, 40.7)))  # la pièce rapportée
    D.trait([(28.0, 39.2), (31.2, 39.2), (31.2, 42.2), (28.0, 42.2), (28.0, 39.2)], .3, c('short', 0))
    for i in range(4):                                                                  # les points de couture
        D.rect(28.4 + .8 * i, 39.5, 28.7 + .8 * i, 39.8, c('short', 2))
    D.trait([(17.2, 37.0), (32.4, 36.6)], .6, c('short', 5))
    D.trait([(24.8, 41.0), (24.8, 44.0)], .45, c('short', 0))

    # ---- la tête : SA géométrie, modelée en boule
    D.calque('Tête', 'Tête')
    cx, cy = TETE
    for (ox, oy, r) in ((cx - 6.6, cy - 6.6, 4.0), (cx + 3.0, cy - 9.6, 4.2)):
        D.poly(ellipse_pts(ox, oy, r, r), peint('oreille', sphere(ox - r * .4, oy - r * .45, r * 1.4, r * 1.4,
                                                                  .12, .7, .8, 18)))
        D.poly(ellipse_pts(ox - r * .35, oy - r * .4, r * .32, r * .26, 8), c('oreille', 6))
    ouv = {'croque': 44, 'siffle': 9}.get(P['visage'], 26)
    R = 8.0
    pts = [(cx - .6, cy + .8)]
    for k in range(0, 41):
        a = math.radians(ouv + (360 - 2 * ouv) * k / 40)
        pts.append((cx + math.cos(a) * R, cy + .8 - math.sin(a) * R))
    D.poly(pts, peint('tete', sphere(cx - 3.2, cy - 3.0, 12.0, 12.0, .3, .66, .12, 14), trame=40.0))
    D.poly(ellipse_pts(cx - 3.6, cy - 3.8, 2.6, 1.8), c('tete', 5))
    D.trait([(cx - 7.4, cy - .4), (cx - 6.8, cy + 4.4)], .7, c('tete', 5))
    D.trait([pts[0], pts[1]], .5, c('tete', 1))                                        # les lèvres du camembert
    D.trait([pts[0], pts[-1]], .5, c('tete', 1))
    D.poly(ellipse_pts(cx - 1.4, cy + 6.6, 4.6, 1.2), c('tete', 2))
    ey = cy - 4.0 - (1.0 if P['visage'] == 'croque' else 0)
    D.poly(ellipse_pts(cx + 1.4, ey, 1.4, 2.4, 12), c('oeil', 0))
    D.poly([(cx + 1.6, ey - 1.6), (cx + 2.4, ey - 1.0), (cx + 1.7, ey - .2)], c('blanc', 5))
    D.trait([(cx - .6, ey - 3.0), (cx + 3.0, ey - 3.6 + (1.2 if P['visage'] == 'croque' else 0))], .6, c('oeil', 0))
    if P['visage'] == 'siffle':
        D.motif(96, 70, 26, ["  W", " W", "W"], {'W': c('blanc', 5)})

    D.calque('Bras proche', 'Bras proche')
    membre(D, BRAS['A'], (3.2, 3.0), 'brasA')
    D.trait([(18.2, 28.8), (15.4, 32.4)], .4, c('brasA', 6))
    gant(D, 14.6, 40.2, 'gantA')
    return D


_R = {}
_PT = dict(L=96, H=120, trame=False)


def rendu(nom='normale'):
    if nom not in _R: _R[nom] = BC.rendre_kit(dessin_c(nom), PARTIES, A.KIT, **_PT)
    return _R[nom]


def sans_devant(nom='normale', cacher=DEVANT):
    return BC.rendre_kit(dessin_c(nom), PARTIES, A.KIT, cacher=cacher, **_PT)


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
ANIMS = copy.deepcopy(O.ANIMS)


def completer(pieces, devant):
    B.peindre_dessous(pieces, devant, dessin(), sans_devant('normale'),
                      (('Corps', 'torse'), ('Jambe proche', 'cuisse_p'), ('Jambe lointaine', 'cuisse_l'),
                       ('Tête', 'tete')),
                      lambda n: n.startswith('bras_p'))
