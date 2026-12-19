# -*- coding: utf-8 -*-
# LE SERPENT DU CIEL (Kaibagrid, ch. 9), REPRISE C (19/12/2026, paquet 6) : le
# même monstre (hd_anim_monstre_rayquaza.py, pas touché) — le long corps vert
# enroulé aux anneaux d'or, la crête d'épines qui crépite, la tête rouge à
# couronne et à double gueule. Mêmes formes, mêmes pièces, mêmes animations ;
# repris à la main :
#   - la TÊTE : plus de tache ronde sur le crâne ; l'arcade lourde au-dessus
#     de l'œil de basilic (reflet, pupille fendue, paupière basse), les
#     écailles de la joue et du museau, la narine, les babines, les crocs
#     ombrés ; la couronne de cornes nervurées ;
#   - le CORPS : écailles en chevrons, anneaux d'or qui brillent comme du
#     métal, épines éclairées d'un côté, plaques du ventre ;
# puis le modelé riche (hd_boss_c2.Riche) : rampes de 8 tons, plus d'ombre.
import sys, math
import hd_monstres_rc as MR
from hd_boss_c2 import effacer_motifs, trait_px, poly_px
from hd_formes import ellipse_pts as E

L = 96
TETE = (31.4, 16.6)
TACHES = ('tete', 'brasA')


def tp(D, pts, e, m, sur=None): trait_px(D, L, pts, e, m, sur=sur)


def rc_corps(D, V):
    D.calque('Corps', 'Corps')
    c = ('corps', 'anneauS')
    # les écailles en chevrons sur le cou et les anneaux au sol
    L_ = V.K.lisse([(28.0, 55.6, 7.8), (33.6, 52.6, 7.6), (35.4, 46.4, 7.2), (33.2, 39.8, 6.6), (29.0, 34.2, 6.0),
                    (26.6, 28.4, 5.4), (27.6, 22.6, 4.8), (29.4, 18.6, 4.4)], 4)
    for i in range(3, len(L_) - 3, 2):
        (ax, ay, w), (bx, by, _) = L_[i], L_[i + 1]
        dx, dy = bx - ax, by - ay
        m = math.hypot(dx, dy) or 1
        nx, ny = -dy / m, dx / m
        if nx > 0: nx, ny = -nx, -ny                                           # vers le dos
        x, y = ax + nx * w * .22, ay + ny * w * .22
        tp(D, [(x + nx * .9 - dx / m * .7, y + ny * .9 - dy / m * .7), (x, y),
               (x + nx * .9 + dx / m * .7, y + ny * .9 + dy / m * .7)], .3, 'corps:shade', c)
    for x in (10.0, 18.0, 26.0):
        for y in (52.4, 56.4):
            tp(D, [(x - 1.0, y - .5), (x, y + .3), (x + 1.0, y - .5)], .3, 'corps:shade', c)
    tp(D, [(9.6, 50.0), (16.0, 49.0), (24.0, 49.2)], .4, 'corps:hi', c)                    # le dos éclairé
    tp(D, [(30.4, 33.2), (27.6, 28.6), (28.0, 23.2)], .4, 'corps:hi', c)


def rc_tete(D, nom):
    D.calque('Tête', 'Tête')
    cx, cy = TETE
    effacer_motifs(D, L, 63, 25, 70, 31)
    k = {'y': 'oeil', 'Y': 'oeil:hi', 's': 'oeil:shade', 'k': 'pupille', 'b': 'tete:deep', 'B': 'tete:out',
         'w': 'dent'}
    D.motif(L, 62, 25, ["  BBBBBBB ",
                        " BbbbbbbbB",
                        "  ywYyyyb ",
                        "  yYykyyb ",
                        "  yyykyyb ",
                        "   sykss  "], k)                                                 # l'œil de basilic
    s = ('tete',)
    tp(D, [(cx - 3.6, cy - 3.6), (cx - .4, cy - 4.0), (cx + 2.4, cy - 3.0)], .4, 'tete:hi', s)   # le crâne éclairé
    tp(D, [(cx + 3.0, cy - 2.4), (cx + 10.2, cy - .8)], .4, 'tete:hi', s)                       # l'arête du museau
    tp(D, [(cx - 4.0, cy + 1.2), (cx - 1.4, cy + 2.6), (cx + 1.0, cy + 2.4)], .5, 'tete:shade', s)  # la joue
    for (x, y) in ((cx - 2.6, cy - .4), (cx - 1.0, cy + .6), (cx - 3.4, cy + .8), (cx + 4.6, cy - .6),
                   (cx + 6.6, cy - .2), (cx + 5.6, cy + .6)):                                    # les écailles
        tp(D, [(x - .5, y - .2), (x, y + .25), (x + .5, y - .2)], .28, 'tete:shade', s)
    poly_px(D, L, E(cx + 10.0, cy - .1, .3, .25, 6), 'tete:hi', sur=s)                          # la narine luisante
    for (a_, b_) in (((cx - 3.0, cy - 2.6), (cx - 8.6, cy - 7.4)), ((cx - 1.6, cy - 3.6), (cx - 4.6, cy - 10.4)),
                     ((cx - 4.0, cy - 1.0), (cx - 9.6, cy - 2.2))):
        tp(D, [a_, b_], .3, 'corne:shade', ('corne',))                                          # les cornes nervurées
    if nom == 'rugit':
        for (x0, y0, n) in ((68, 38, 6), (68, 41, 5), (66, 47, 4)):                             # les crocs ombrés
            for i in range(n):
                D.px(L, [(x0 + 2 * i + (1 if y0 == 41 else 0), y0 + (1 if y0 != 41 else -1), 'dent:shade')], ('gueule',))
    else:
        for (x0, y0, n) in ((68, 39, 5), (65, 46, 4)):
            for i in range(n):
                D.px(L, [(x0 + 3 * i, y0, 'dent:shade')], ('tete',))
        tp(D, [(cx + 1.8, cy + 3.0), (cx + 10.4, cy + 2.6)], .3, 'tete:hi', s)                 # la babine


# ---- LE DESIGN ENRICHI (accessoires, silhouette plus forte) -------------------
def rc_design(D, nom):
    cx, cy = TETE

    def nageoires():                                 # deux grandes nageoires à liseré d'or sur la nuque
        for (b1, tip, b2) in (((25.6, 23.6), (15.6, 22.4), (24.6, 29.6)), ((26.6, 32.0), (17.0, 35.4), (27.6, 37.6))):
            mid = ((tip[0] + b2[0]) / 2 + .4, (tip[1] + b2[1]) / 2 + 1.6)
            D.poly([b1, ((b1[0] + tip[0]) / 2, (b1[1] + tip[1]) / 2 - 1.2), tip, mid, b2], 'anneauS')
            D.trait([b1, ((b1[0] + tip[0]) / 2, (b1[1] + tip[1]) / 2 - 1.2), tip], .8, 'anneau')
            D.trait([(b1[0] - 1.0, b1[1] + 1.4), (tip[0] + 2.4, tip[1] + 1.0)], .4, 'anneauS:deep')
    MR.inserer(D, 'Corps', nageoires, derriere=True)

    def moustaches():                                # les longues antennes d'or, deux cornes de plus
        D.trait([(cx + .4, cy + 2.8), (cx - 4.0, cy + 3.6), (cx - 8.6, cy + 2.6), (cx - 12.6, cy + 4.0),
                 (cx - 15.4, cy + 7.2)], .9, 'anneau')
        D.poly([(cx - 2.2, cy - 3.2), (cx - 6.4, cy - 12.8), (cx - .8, cy - 4.0)], 'corne')
        D.poly([(cx - 4.4, cy - .2), (cx - 12.2, cy + 1.6), (cx - 4.2, cy + 1.8)], 'corne')
    MR.inserer(D, 'Tête', moustaches, derriere=True)

    def marques():                                   # la marque d'or derrière l'œil, la langue fourchue
        D.trait([(cx - 4.6, cy + .4), (cx - 1.6, cy - .8), (cx + .2, cy - .8)], .75, 'anneau')
        if nom == 'rugit':
            D.trait([(cx + 3.0, cy + 5.0), (cx + 9.6, cy + 5.2), (cx + 12.6, cy + 4.2)], .55, 'tete:hi')
            D.trait([(cx + 9.6, cy + 5.2), (cx + 12.4, cy + 6.4)], .45, 'tete:hi')
    MR.inserer(D, 'Tête', marques)


def rc_bras(D, calque, m, pts):
    D.calque(calque, calque)
    tp(D, pts, .35, m + ':hi', (m,))


def details(D, nom):
    D.formes = [f for f in D.formes if not (isinstance(f[1], str) and f[1].endswith(':hi')
                                            and f[1].split(':')[0] in TACHES)]
    rc_design(D, nom)
    D.calque('Queue', 'Queue')
    tp(D, [(6.4, 45.0), (5.0, 39.0), (6.0, 32.0), (9.4, 27.0)], .45, 'queue:hi', ('queue',))
    rc_bras(D, 'Bras lointain', 'brasB', [(33.8, 35.4), (37.2, 38.4)])
    rc_corps(D, MOD)
    rc_tete(D, nom)
    rc_bras(D, 'Bras proche', 'brasA', [(28.4, 37.0), (32.4, 41.4)])
    return D


class MOD:
    import hd_ch9_commun as K


MR.monstre(sys.modules[__name__], 'monstre_rayquaza', 'monstre_rayquaza_rc:96x120:normale', (('Corps', 'torse'),),
           visages=('rugit',), details=details, poids=.45, poids_tete=.58, contraste=1.6, ombre=.12,
           metal=('anneau', 'corne'))
