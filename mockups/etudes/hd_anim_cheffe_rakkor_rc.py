# -*- coding: utf-8 -*-
# LA CHEFFE RAKKOR (ch. 4), REPRISE C (19/12/2026, paquet 6) : la même cheffe
# des cimes (hd_rakkor.py et hd_anim_cheffe_rakkor.py, pas touchés) — casque
# à cimier d'or, cuirasse de bronze aux runes, col de fourrure, cape indigo à
# constellation, lance étoilée, tresse noire. Mêmes formes, mêmes pièces,
# mêmes gestes ; repris à la main :
#   - le VISAGE : l'ombre du casque sur le front, les paupières, l'arête du
#     nez éclairée et sa narine, la pommette, la joue lointaine dans l'ombre,
#     la lèvre du bas, le menton ; la peinture de guerre et la cicatrice en
#     étoile gardées ;
#   - le BRONZE : biseaux éclairés, rivets, l'ombre sous le col de fourrure ;
#     le col en mèches ; les pans de la tunique plissés ;
#   - la CAPE (dans CAPES avec la tresse : remplie derrière, elle ondule) :
#     plis profonds, bord éclairé ; les bottes : plis du cuir, revers fourré ;
# puis le modelé riche (hd_boss_c2.Riche) : rampes de 8 tons, plus d'ombre.
import sys, importlib.util, os
import hd_anim_alphonse as A
import hd_rakkor_poses
from hd_alphonse import ORDRE, FAMILLE
from hd_boss_c2 import Riche
import hd_monstres_rc as MR

# une COPIE à part du dessin de la cheffe (l'original reste intact)
_ici = os.path.dirname(os.path.abspath(__file__))
_spec = importlib.util.spec_from_file_location('hd_rakkor__rc', os.path.join(_ici, 'hd_rakkor.py'))
R = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(R)
C = dict(R.C)
C.update({'f': 'fourrure:shade', 'F': 'fourrure:hi', 'g': 'bronze:hi', 'y': 'peau:hi', 'm': 'cuir:hi',
          'M': 'cuir:shade', 'j': 'cape:hi', 'J': 'cape:deep'})
_dessin0 = R.dessin


def rc_visage(F, visage):
    F.p('tete')
    pe = ('peau',)
    F.motif(25, 16, ["PPPPPPPPPPPPPPP"], C, sur=pe)                          # l'ombre du casque sur le front
    F.motif(33, 19, ["y", "y"], C, sur=pe)                                   # l'arête du nez éclairée
    F.motif(34, 22, ["k"], C, sur=pe)                                        # la narine
    F.motif(40, 18, ["P", "P", "P", "P", "P"], C, sur=pe)                    # la joue lointaine dans l'ombre
    F.motif(24, 20, ["yy", "y "], C, sur=pe)                                 # la pommette éclairée
    if visage == 'cri':
        F.motif(29, 27, ["PPPPPPPP"], C, sur=pe)
    else:
        F.motif(28, 20, [" PPP"], C, sur=pe)                                 # sous l'œil
        F.motif(31, 26, ["yyyy"], C, sur=pe)                                 # la lèvre du bas
        F.motif(31, 27, ["PPPP"], C, sur=pe)                                 # le menton
    F.motif(22, 9, ["g", "g", " g"], C, sur=('bronze',))                     # le casque éclairé
    F.motif(26, 7, ["ggg"], C, sur=('bronze',))


def rc_buste(F):
    """La cuirasse SIMPLIFIÉE : de grandes plaques lisibles (les runes et les
    petits rivets du plastron retirés), un seul biseau clair et l'ombre sous le col."""
    F.D.retouches[64] = [r for r in F.D.retouches.get(64, [])
                         if not (r[3][0] == 'torse' and r[2].split('@')[0] == 'bronze' and 33 <= r[1] <= 41)]
    F.p('torse')
    br = ('bronze',)
    F.motif(22, 32, ["yyyyy", " yyy"], {'y': 'bronze:hi'}, sur=br)                    # la grande plaque éclairée
    F.motif(25, 33, ["ZZZZZZZZZZZZZZ"], C, sur=br)                                     # l'ombre sous le col
    F.motif(24, 29, ["f F f F f F f F"], C, sur=('fourrure',))                         # le col en mèches
    for x in (26, 30, 34, 38):                                                         # les pans plissés
        F.motif(x, 49, ["P", "P", "P", "P"], {'P': 'indigo:shade'}, sur=('indigo',))


def rc_cape(F):
    F.p('dos_corps')
    F.trait([(23.0, 35.0), (17.0, 52.0), (13.0, 68.0)], .9, 'cape:deep')
    F.trait([(30.0, 37.0), (27.0, 52.0), (22.0, 67.0)], .9, 'cape:deep')
    F.trait([(21.6, 36.0), (15.6, 52.0), (11.6, 67.0)], .7, 'cape:hi')
    F.trait([(18.0, 36.0), (11.8, 55.0), (6.6, 67.0)], .7, 'cape:hi')


def rc_bottes(F):
    for c, cx in (('l', 39.6), ('p', 25.6)):
        F.p('pied_' + c)
        bx = int(cx - 4.2)
        F.motif(bx, 66, [" f f f f "], C, sur=('fourrure',))                   # le revers fourré
        F.motif(bx + 1, 70, ["mmmmm"], C, sur=('cuir',))
        F.motif(bx + 9, 74, ["mm"], C, sur=('cuir',))                        # le bout éclairé
        F.motif(bx + 2, 73, ["MM MM"], C, sur=('cuir',))                     # les plis du cuir


# ---- LE DESIGN ENRICHI (accessoires, silhouette plus forte) -------------------
def rc_design(F, sans):
    import math

    def ok(piece): return piece not in sans

    def cape():                                      # la cape plus ample, l'ourlet d'or en pointes, le mantelet de fourrure
        F.p('dos_corps')
        F.poly([(14.0, 36.0), (8.0, 50.0), (3.0, 62.0), (1.0, 70.4), (5.0, 69.0)], 'cape')
        bas = [(1.6, 70.6), (4.6, 73.6), (8.0, 71.2), (11.4, 74.4), (14.6, 71.6), (18.0, 73.8), (21.4, 70.6),
               (25.0, 72.2), (27.6, 68.6)]
        F.poly(bas + [(24.0, 66.0), (5.0, 66.0)], 'cape')
        F.trait(bas, 1.0, 'doublure')
        F.poly([(16.0, 31.0), (22.0, 28.6), (42.0, 28.6), (47.0, 31.6), (44.0, 35.0), (20.0, 35.4)], 'fourrure')
    if ok('dos_corps'): MR.inserer(F.D, 'dos_corps', cape)

    def tabard():                                    # le tabard indigo au soleil d'or, les glands de l'astrolabe
        F.p('torse')
        F.poly([(28.4, 46.6), (36.0, 46.6), (35.6, 56.0), (32.2, 58.6), (28.8, 56.0)], 'indigo')
        F.trait([(28.6, 47.0), (28.8, 56.0), (32.2, 58.4), (35.6, 56.0), (35.8, 47.0)], .8, 'orfin')
        R.etoile(F, 32.2, 51.6, 3.4, 'or', 8, .42)
        F.ell(32.2, 51.6, .7, .7, 'orfin')
        for x in (38.6, 40.6):
            F.trait([(x, 50.0), (x + .2, 54.0)], .7, 'ruban')
            F.ell(x + .2, 54.4, .8, .8, 'or')
    if ok('torse'): MR.inserer(F.D, 'torse', tabard)

    def casque():                                    # deux grands rayons de plus au cimier, le panache bleu
        F.p('tete')
        for a, r in ((-178, 14.0), (-160, 13.4), (-20, 13.4), (-2, 14.0)):
            t = math.radians(a)
            F.poly([(31.4 + math.cos(t - .09) * 7.0, 12.0 + math.sin(t - .09) * 7.0), (31.4 + math.cos(t) * r, 12.0 + math.sin(t) * r),
                    (31.4 + math.cos(t + .09) * 7.0, 12.0 + math.sin(t + .09) * 7.0)], 'or')
    if ok('tete'): MR.inserer(F.D, 'tete', casque, derriere=True)

    def epauliere():                                 # les rayons de l'épaulière lointaine
        F.p('bras_l_haut')
        for a in (-2.2, -1.5, -.8):
            F.poly([(45.8 + math.cos(a) * 4.2, 31.4 + math.sin(a) * 3.2), (45.8 + math.cos(a + .2) * 7.0, 31.4 + math.sin(a + .2) * 5.6),
                    (45.8 + math.cos(a + .4) * 4.2, 31.4 + math.sin(a + .4) * 3.2)], 'bronze')
    if ok('bras_l_haut'): MR.inserer(F.D, 'bras_l_haut', epauliere, derriere=True)

    def ruban():                                     # le long ruban de la lance qui flotte
        F.p('bras_p_avant')
        F.poly([(13.6, 11.4), (11.0, 14.6), (8.0, 15.4), (5.0, 19.6), (7.4, 19.0), (9.6, 17.0), (12.0, 16.4), (14.0, 12.6)],
               'ruban')
    if ok('bras_p_avant'): MR.inserer(F.D, 'bras_p_avant', ruban)


def dessin_rc(visage='normale', sans=(), cheffe=True):
    F = _dessin0(visage, sans, cheffe)
    if cheffe:
        rc_design(F, set(sans))
        rc_cape(F)
        rc_bottes(F)
        rc_buste(F)
        rc_visage(F, visage)
    return F


_fam = sorted(set(FAMILLE.values()))
_avec = lambda *noms: tuple(n + '@' + f for n in noms for f in _fam)


class _V:                                                                  # ce que Riche lit de la fiche
    formes = None
    rendre = None


RICHE = Riche(_V, tete=('tete',), poids=.68, poids_tete=.76, contraste=1.45, ombre=.07,
              metal=_avec('or', 'orfin'), poil=_avec('fourrure'))
R.dessin = dessin_rc
GARDER = ('bronze', 'cosmos', 'or', 'orfin', 'etoile', 'fil', 'ruban', 'blanc', 'iris', 'pupille', 'peint', 'bouche', 'dents',
          'cil', 'cicatrice', 'bois', 'doublure')
R.rendre = lambda F: MR.rendu_figure(RICHE, F, ORDRE, garder=GARDER)

bras = A.monter(globals(), 'cheffe_rakkor_rc:64x80:cheffe', R, visages=R.VISAGES,
                fantome={'couleur': '#f2c640', 'force': .7, 'opacite': .42}, echelle=1.18)
NOM_JS = 'CHEFFE_RAKKOR_HD'
ANIMS, TENIR = hd_rakkor_poses.poses(bras, cheffe=True)
AU_SOL = [('a_terre', 'toutes'), ('plongeon', [-1]), ('plongeon', 'pas_dessous')]
CAPES = ('dos_corps', 'dos_tete')
assert len(dessin()['pal']) <= 62, len(dessin()['pal'])
