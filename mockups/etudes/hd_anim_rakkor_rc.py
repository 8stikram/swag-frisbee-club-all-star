# -*- coding: utf-8 -*-
# LE GUERRIER RAKKOR (ch. 4), REPRISE C (19/12/2026, sbires lot A) : le même
# guerrier des cimes (hd_rakkor.py et hd_anim_rakkor.py, pas touchés), même
# casque de bronze à l'étoile, même cuirasse bordée de bleu, même bouclier
# rond, même lance étoilée, même tresse, mêmes gestes. Le design enrichi :
#   - la CRÊTE de crin bleu sur le casque ;
#   - la peinture de guerre bleue sur la joue ;
#   - le TABARD indigo au soleil d'or devant les pans de la tunique ;
#   - les trois FANIONS bleus sous le bouclier ;
#   - le ruban et la touffe de plumes de la lance ;
# puis le modelé riche (hd_boss_c2.Riche) : rampes de 8 tons, plus d'ombre.
import math
import hd_anim_alphonse as A
import hd_rakkor_poses
from hd_alphonse import ORDRE, FAMILLE
from hd_boss_c2 import Riche
import hd_monstres_rc as MR
import hd_sbires_rc as S

R = S.figure('hd_rakkor.py', 'hd_rakkor__guerrier_rc')
C = dict(R.C)
_dessin0 = R.dessin


def rc_design(F, sans):
    def ok(piece): return piece not in sans

    def bouclier():                                  # les fanions sous le bouclier
        F.p('dos_corps')
        for x, l in ((46.0, 10.0), (50.4, 12.6), (54.8, 10.0)):
            F.poly([(x - 1.6, 38.0), (x + 1.6, 38.0), (x + 1.4, 38.0 + l), (x, 36.0 + l), (x - 1.4, 38.0 + l)], 'cosmos')
            F.ell(x, 38.4, 1.0, 1.0, 'or')
    if ok('dos_corps'): MR.inserer(F.D, 'dos_corps', bouclier)

    def tabard():                                    # le tabard indigo au soleil d'or
        F.p('torse')
        F.poly([(28.4, 46.0), (36.0, 46.0), (35.6, 57.0), (32.2, 59.6), (28.8, 57.0)], 'indigo')
        F.trait([(28.6, 46.4), (28.8, 57.0), (32.2, 59.4), (35.6, 57.0), (35.8, 46.4)], .8, 'orfin')
        R.etoile(F, 32.2, 52.0, 3.2, 'or', 8, .42)
        F.ell(32.2, 52.0, .7, .7, 'orfin')
    if ok('torse'): MR.inserer(F.D, 'torse', tabard)

    def crete():                                     # la crête de crin bleu
        F.p('tete')
        F.poly([(21.0, 11.4), (22.4, 6.0), (26.6, 2.2), (32.0, 1.0), (38.0, 2.0), (43.6, 5.2), (46.6, 9.6),
                (47.0, 14.0), (43.4, 11.0), (40.0, 8.0), (32.0, 6.0), (25.6, 7.4)], 'cosmos')
    if ok('tete'): MR.inserer(F.D, 'tete', crete, derriere=True)

    def lance():                                     # le ruban qui flotte, la touffe de plumes
        F.p('bras_p_avant')
        F.poly([(13.6, 11.4), (11.0, 14.6), (8.0, 15.4), (5.0, 19.6), (7.4, 19.0), (9.6, 17.0), (12.0, 16.4), (14.0, 12.6)],
               'ruban')
        for dx, l in ((-1.6, 6.0), (0.0, 7.4), (1.6, 6.0)):
            F.poly([(12.6 + dx - .7, 12.0), (12.6 + dx + .7, 12.0), (12.6 + dx * 1.6, 12.0 + l)], 'fourrure')
    if ok('bras_p_avant'): MR.inserer(F.D, 'bras_p_avant', lance)


def rc_visage(F, visage):
    F.p('tete')
    pe = ('peau',)
    F.motif(27, 21, ["v v", "v v", "v v"], C, sur=pe)                                     # la peinture de guerre
    F.motif(25, 16, ["PPPPPPPPPPPPPPP"], C, sur=pe)                                      # l'ombre du casque
    F.motif(33, 19, ["h", "h"], C, sur=pe)                                               # l'arête du nez
    F.motif(40, 18, ["P", "P", "P", "P", "P"], C, sur=pe)                                # la joue lointaine
    F.motif(22, 9, ["Z", "Z", " Z"], {'Z': 'bronze:hi'}, sur=('bronze',))                # le casque éclairé
    F.motif(26, 7, ["ZZZ"], {'Z': 'bronze:hi'}, sur=('bronze',))


def dessin_rc(visage='normale', sans=(), cheffe=True):
    F = _dessin0(visage, sans, cheffe)
    if not cheffe:
        rc_design(F, set(sans))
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
          'cil', 'cicatrice', 'bois')
R.rendre = lambda F: MR.rendu_figure(RICHE, F, ORDRE, garder=GARDER)

bras = A.monter(globals(), 'rakkor_rc:64x80:guerrier', R.Guerrier, visages=R.VISAGES,
                fantome={'couleur': '#5a8cff', 'force': .7, 'opacite': .4})
NOM_JS = 'RAKKOR_HD'
ANIMS, TENIR = hd_rakkor_poses.poses(bras, cheffe=False)
AU_SOL = [('a_terre', 'toutes'), ('plongeon', [-1]), ('plongeon', 'pas_dessous')]
CAPES = ('dos_tete',)
assert len(dessin()['pal']) <= 62, len(dessin()['pal'])
