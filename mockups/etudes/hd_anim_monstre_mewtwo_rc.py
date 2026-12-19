# -*- coding: utf-8 -*-
# LE MAGE PSY (Kaibagrid, ch. 9), REPRISE C (19/12/2026, paquet 6) : le même
# monstre (hd_anim_monstre_mewtwo.py, pas touché) — la tête lilas de Mewtwo
# sous le chapeau pointu du Magicien Sombre, la cape noire en lambeaux du
# Détraqueur, le bras-aile à lames de Nargacuga, le sceptre. Mêmes formes,
# mêmes pièces, mêmes animations ; repris à la main :
#   - le VISAGE : l'arcade lourde, l'œil rouge en amande (reflet, pupille),
#     l'ombre sous l'œil, l'arête du museau éclairée, la mâchoire ; regard
#     « psy » : l'œil qui flambe et sa traînée ;
#   - plus de taches rondes (front, chapeau, bout de queue) : un vrai volume ;
#   - le CHAPEAU : le bord éclairé, les plis du feutre, la gemme du ruban ;
#   - la CAPE : plis profonds éclairés d'un côté, la doublure plissée ;
#   - épaulières rivetées, sceptre bagué, gemme qui brille, lames affûtées ;
# puis le modelé riche (hd_boss_c2.Riche) : rampes de 8 tons, plus d'ombre.
import sys, math
import hd_monstres_rc as MR
import hd_ch9_commun as K9
from hd_boss_c2 import effacer_motifs, trait_px, poly_px
from hd_formes import ellipse_pts as E

L = 84
TETE = (25.6, 17.6)
TACHES = ('tete', 'chapeau', 'bout')


def tp(D, pts, e, m, sur=None): trait_px(D, L, pts, e, m, sur=sur)


def rc_queue(D):
    D.calque('Queue', 'Queue')
    tp(D, [(19.6, 46.0), (14.6, 50.0), (9.4, 51.0), (6.6, 48.6)], .6, 'queue:shade', ('queue',))
    tp(D, [(18.6, 42.6), (14.4, 46.8), (9.6, 47.8), (7.0, 45.4)], .4, 'queue:hi', ('queue',))
    tp(D, [(4.4, 40.6), (5.2, 38.8), (6.6, 38.4)], .45, 'bout:hi', ('bout',))


def rc_bras_loin(D):
    D.calque('Bras lointain', 'Bras lointain')
    for y in (25.0, 38.0, 44.0):                                                            # les bagues du sceptre
        tp(D, [(39.8, y), (41.4, y)], .5, 'baton:deep', ('baton',))
    tp(D, [(40.2, 22.0), (39.8, 46.4)], .3, 'baton:hi', ('baton',))
    poly_px(D, L, E(40.8, 19.0, .35, .35, 6), 'gemme:hi', sur=('gemme',))
    tp(D, [(39.6, 32.4), (41.0, 32.6)], .35, 'mainB:shade', ('mainB',))


def rc_corps(D):
    D.calque('Corps', 'Corps')
    c = ('cape', 'pan')
    for (a_, b_) in (((23.6, 38.0), (22.8, 53.0)), ((33.2, 40.0), (34.8, 53.0)), ((17.0, 40.0), (14.6, 52.0))):
        tp(D, [a_, b_], .55, 'cape:deep', c)
        tp(D, [(a_[0] - .8, a_[1] + 1.0), (b_[0] - .8, b_[1] - 1.0)], .35, 'cape:hi', c)
    tp(D, [(26.4, 26.0), (26.8, 49.4)], .5, 'doublure:shade', ('doublure',))               # la doublure plissée
    tp(D, [(25.2, 26.0), (24.8, 48.6)], .35, 'doublure:hi', ('doublure',))
    tp(D, [(17.0, 22.2), (21.4, 21.6)], .4, 'epaule:hi', ('epaule',))                       # les épaulières
    tp(D, [(28.2, 21.8), (31.4, 21.8)], .35, 'epaule:hi', ('epaule',))
    for (x, y) in ((18.0, 25.2), (21.4, 24.8), (29.0, 25.0), (31.8, 25.2)):
        poly_px(D, L, E(x, y, .4, .4, 6), 'or:hi', sur=('or', 'epaule'))
    tp(D, [(24.0, 23.2), (24.2, 20.2)], .4, 'cou:shade', ('cou',))                          # le cou sous la mâchoire
    tp(D, [(21.2, 18.8), (19.8, 20.8), (20.2, 23.2)], .35, 'tube:hi', ('tube',))


def rc_tete(D, nom):
    D.calque('Tête', 'Tête')
    cx, cy = TETE
    effacer_motifs(D, L, 44, 28, 58, 33)
    k = {'k': 'oeil', 'K': 'oeil:hi', 'r': 'rouge', 'R': 'rouge:hi', 'b': 'tete:deep', 'B': 'tete:out',
         'w': 'blanc', 'P': 'oeil:out', 's': 'tete:shade'}
    if nom == 'psy':
        D.motif(L, 43, 29, ["     BBBBBBB",
                            "rrRRrkwwKkb ",
                            " rrrrkKwwkb ",
                            "     skkkb  ",
                            "      sss   "], k)
    else:
        D.motif(L, 48, 29, ["BBBBBBB",
                            " wkkKkb",
                            " kkPPkb",
                            " skkkb ",
                            "  sss  "], k)
    tp(D, [(cx + 2.0, cy - .6), (cx + 5.8, cy + 1.2)], .4, 'tete:hi', ('tete',))            # l'arête du museau
    tp(D, [(cx - 3.2, cy + 1.6), (cx - .6, cy + 3.8), (cx + 1.6, cy + 3.8)], .5, 'tete:shade', ('tete',))  # la mâchoire
    tp(D, [(cx - 2.6, cy - 3.0), (cx - 3.8, cy - 5.6)], .35, 'tete:hi', ('tete',))          # la corne éclairée
    tp(D, [(cx - 3.6, cy - 2.4), (cx - 3.8, cy + .6)], .35, 'tete:hi', ('tete',))           # le front
    # le chapeau : le bord éclairé, les plis du feutre, la gemme du ruban
    tp(D, [(cx - 5.8, cy - 4.4), (cx - 4.0, cy - 9.0), (cx - 3.9, cy - 13.4)], .5, 'chapeau:hi', ('chapeau',))
    tp(D, [(cx - 1.4, cy - 4.6), (cx - .2, cy - 9.0)], .45, 'chapeau:shade', ('chapeau',))
    tp(D, [(cx + 2.8, cy - 4.4), (cx + 1.8, cy - 7.4)], .45, 'chapeau:shade', ('chapeau',))
    tp(D, [(cx - 3.4, cy - 14.4), (cx - 6.4, cy - 16.4)], .35, 'chapeau:hi', ('chapeau',))
    tp(D, [(cx - 6.0, cy - 4.0), (cx + 6.0, cy - 3.4)], .3, 'or:hi', ('or',))


def rc_bras_pres(D):
    D.calque('Bras proche', 'Bras proche')
    for i in range(4):                                                                      # le fil des lames
        t = i / 3
        x, y = 16.0 + 2.6 * t, 32.6 + 4.2 * t
        L_ = 6.4 - 1.4 * t
        r = math.radians(150 - 18 * t)
        bx, by = x + L_ * math.cos(r), y + L_ * math.sin(r)
        tp(D, [(x - .4, y - .6), (bx + .4, by - .3)], .3, 'lame1:hi', ('lame1', 'lame2'))
    tp(D, [(17.0, 25.0), (16.0, 29.2)], .4, 'manche:hi', ('manche',))
    tp(D, [(14.6, 31.0), (19.8, 30.8)], .3, 'or:hi', ('or',))


# ---- LE DESIGN ENRICHI (accessoires, silhouette plus forte) -------------------
def rc_design(D):
    cx, cy = TETE

    def col():                                       # le grand col dressé en pointes derrière la tête
        D.poly([(18.4, 24.6), (13.4, 16.4), (15.6, 16.8), (14.6, 11.6), (17.6, 14.6), (18.2, 9.4), (20.6, 13.6),
                (22.8, 22.6)], 'capuche')
        D.poly([(19.0, 23.4), (16.2, 17.4), (18.2, 16.0), (19.4, 13.0), (20.8, 16.4), (21.6, 22.0)], 'doublure')
    MR.inserer(D, 'Corps', col, derriere=True)

    def devant():
        for (x, y, d) in ((19.8, 22.0, -1), (30.2, 22.0, 1)):                  # les pointes des épaulières
            D.poly([(x - 1.4, y + .6), (x + .8 * d - .6, y - 3.4), (x + .4, y + .2)], 'epaule')
            D.poly([(x + 1.2 * d, y + .8), (x + 2.6 * d, y - 2.0), (x + 2.2 * d, y + 1.2)], 'epaule')
        D.poly([(16.0, 36.8), (34.4, 36.6), (34.6, 38.0), (15.6, 38.2)], 'lameN')     # la ceinture rouge
        D.poly([(27.8, 38.0), (29.0, 38.0), (29.6, 44.6), (28.6, 45.6), (27.6, 44.4)], 'lameN')  # le pan noué
        D.poly(E(28.4, 37.6, 1.3, 1.1, 10), 'or')
        D.poly(E(25.8, 24.6, 1.4, 1.2, 12), 'or')                               # l'agrafe du col
        D.poly(E(25.8, 24.6, .8, .7, 10), 'gemme')
        for i in range(11):                                                     # les runes rouges de l'ourlet
            x = 13.2 + i * 2.0
            D.trait([(x, 50.6 + (i % 2) * .6), (x + .8, 49.8 + (i % 2) * .6)], .45, 'rouge')
    MR.inserer(D, 'Corps', devant)

    def chapeau():                                   # le bord plus large, la boucle-étoile, la lune au bout
        D.poly([(cx - 8.0, cy - 3.2), (cx + 8.2, cy - 2.4), (cx + 7.0, cy - 1.6), (cx - 7.0, cy - 2.4)], 'chapeau')
        D.trait([(cx - 6.4, cy - 3.6), (cx + 6.4, cy - 2.8)], 1.1, 'or')
        st = [(cx + 1.2 + (1.3 if k % 2 == 0 else .5) * math.cos(math.pi * k / 4 - math.pi / 2),
               cy - 4.2 + (1.3 if k % 2 == 0 else .5) * math.sin(math.pi * k / 4 - math.pi / 2)) for k in range(8)]
        D.poly(st, 'or')                                                          # la boucle-étoile du ruban
        D.poly(E(cx + 1.2, cy - 4.2, .4, .4, 8), 'gemme')
    MR.inserer(D, 'Tête', chapeau)

    def sceptre():                                   # le croissant autour de la gemme, l'orbe psy
        D.poly([(39.0, 17.0), (40.2, 15.0), (42.6, 14.6), (44.4, 16.2), (44.8, 18.8), (43.6, 21.2), (43.8, 18.8),
                (42.8, 16.6), (41.0, 16.4)], 'baton')
        D.poly(E(41.2, 19.4, 1.6, 1.6, 14), 'rouge')
        D.poly(E(41.2, 19.4, 1.0, 1.0, 10), 'gemme')
    MR.inserer(D, 'Bras lointain', sceptre)


def details(D, nom):
    D.formes = [f for f in D.formes if not (isinstance(f[1], str) and f[1].endswith(':hi')
                                            and f[1].split(':')[0] in TACHES)]
    rc_design(D)
    rc_queue(D)
    rc_bras_loin(D)
    rc_corps(D)
    rc_tete(D, nom)
    rc_bras_pres(D)
    return D


MR.monstre(sys.modules[__name__], 'monstre_mewtwo', 'monstre_mewtwo_rc:84x105:normale', (('Corps', 'torse'),),
           visages=('psy',), details=details, poids=.45, poids_tete=.6, contraste=1.6, ombre=.1)
