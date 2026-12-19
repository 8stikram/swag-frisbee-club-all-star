# -*- coding: utf-8 -*-
# TAUREAU NOIR 76 (ch. 4), REPRISE C (19/12/2026, sbires lot B) : le même
# vétéran-taureau (hd_taureau76.py et hd_anim_taureau76.py, pas touchés), même
# chapeau de cow-boy entre les cornes, même visière rouge, même anneau d'or,
# même blouson au « 76 », même épaulière d'or de Targon, même fusil, mêmes
# gestes. Le design enrichi :
#   - la CARTOUCHIÈRE en travers du gilet, ses balles dorées ;
#   - les EMBOUTS D'OR au bout des cornes ;
#   - l'ÉCHARPE rouge qui flotte derrière l'épaule ;
#   - la GRENADE à la ceinture, la ligne bleue lumineuse du fusil ;
# puis le modelé riche (hd_boss_c2.Riche) : rampes de 8 tons, plus d'ombre.
import hd_anim_alphonse as A
from hd_alphonse import ORDRE, FAMILLE
from hd_boss_c2 import Riche
import hd_monstres_rc as MR
import hd_sbires_rc as S
import hd_anim_taureau76 as T0

T = S.figure('hd_taureau76.py', 'hd_taureau76__rc')
C = dict(T.C)
_dessin0 = T.dessin


def rc_design(F, sans):
    def ok(piece): return piece not in sans

    def echarpe():                                   # l'écharpe rouge qui flotte, derrière
        F.p('torse')
        F.poly([(21.0, 29.0), (14.0, 31.0), (7.0, 31.6), (2.4, 35.6), (7.4, 35.8), (3.6, 40.8), (10.0, 37.6),
                (16.6, 34.6), (21.0, 33.0)], 'rouge')
        F.trait([(18.0, 31.6), (8.0, 33.6), (4.4, 35.4)], .6, 'rouge:shade')
    if ok('torse'): MR.inserer(F.D, 'torse', echarpe, derriere=True)

    def gilet():                                     # la cartouchière, la grenade
        F.p('torse')
        F.trait([(22.0, 32.6), (43.0, 46.0)], 2.6, 'mufle:shade')
        for k in range(6):
            x, y = 24.4 + k * 3.4, 34.4 + k * 2.15
            F.poly([(x - .6, y - 1.6), (x + .6, y - 1.6), (x + .6, y + .4), (x - .6, y + .4)], 'or')
        F.ell(42.0, 44.0, 1.8, 2.0, 'gilet')
        F.rect(41, 41, 42, 42, 'or')
    if ok('torse'): MR.inserer(F.D, 'torse', gilet)

    def cornes():                                    # les embouts d'or des cornes
        F.p('tete')
        F.poly([(9.2, 2.0), (13.6, 5.8), (12.2, 8.4), (9.4, 6.4)], 'or')
        F.poly([(52.8, 1.8), (52.2, 7.4), (49.4, 7.8), (50.4, 4.4)], 'or')
    if ok('tete'): MR.inserer(F.D, 'tete', cornes)

    def fusil():                                     # la ligne bleue lumineuse du fusil
        F.p('bras_p_avant')
        F.trait([(14.6, 50.0), (14.6, 66.6)], .7, 'cosmos')
        F.ell(15.6, 49.8, 3.0, 2.8, 'ranger')
        F.motif(14, 49, ["gg"], C)
    if ok('bras_p_avant'): MR.inserer(F.D, 'bras_p_avant', fusil)


def dessin_rc(visage='normale', sans=()):
    F = _dessin0(visage, sans)
    rc_design(F, set(sans))
    return F


_fam = sorted(set(FAMILLE.values()))
_avec = lambda *noms: tuple(n + '@' + f for n in noms for f in _fam)


class _V:
    formes = None
    rendre = None


RICHE = Riche(_V, tete=('tete',), poids=.62, poids_tete=.74, contraste=1.45, ombre=.06,
              metal=_avec('or', 'fusil'), poil=_avec('mouton', 'poil'))
GARDER = ('blanc', 'bouche', 'langue', 'narine', 'orfin', 'cosmos', 'visiere', 'gris')
T.rendre = lambda F: MR.rendu_figure(RICHE, F, ORDRE, garder=GARDER)
T.dessin = dessin_rc

bras = A.monter(globals(), 'taureau76_rc:64x80:debout', T, visages=T.VISAGES,
                fantome={'couleur': '#e0262a', 'force': .7, 'opacite': .42})
NOM_JS = 'TAUREAU76_HD'
import copy as _copy
ANIMS = _copy.deepcopy(T0.ANIMS)
TENIR = T0.TENIR
AU_SOL = T0.AU_SOL
assert len(dessin()['pal']) <= 62, len(dessin()['pal'])
