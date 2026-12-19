# -*- coding: utf-8 -*-
# LE HURLEUR (clin d'œil du ch. 4), REPRISE C (19/12/2026, sbires lot A) : le
# même streameur qui crie (hd_parodies.py et hd_anim_hurleur.py, pas touchés),
# même sweat jaune rayé de noir trop grand, même tignasse, même casque-micro,
# même boîte rouge, mêmes gestes. Le design enrichi :
#   - le gros CASQUE GAMER : arceau épais, écouteur à anneau lumineux cyan ;
#   - la MANETTE serrée dans la main proche ;
#   - la CANETTE de boisson énergisante verte dans la main lointaine ;
#   - les cordons blancs de la capuche, la bande rouge des baskets ;
# puis le modelé riche (hd_boss_c2.Riche) : rampes de 8 tons, plus d'ombre.
import hd_anim_alphonse as A
import hd_parodies_poses
from hd_alphonse import ORDRE, FAMILLE, ton
from hd_boss_c2 import Riche
import hd_monstres_rc as MR
import hd_sbires_rc as S

P = S.figure('hd_parodies.py', 'hd_parodies__hurleur_rc')
P.MAT_HURLE['led'] = ton(('#e0ffff', '#3ae8f0', '#1ab0c8', '#0a7088', '#04303c'), separe=False)
P.MAT_HURLE['canette'] = ton(('#eaffb4', '#8ae02a', '#5aa818', '#3a7010', '#163006'), seuils=(.3, .6, 9))
_dessin0 = P.dessin_hurle


def rc_design(F, sans):
    def ok(piece): return piece not in sans

    def tete():                                      # le gros casque gamer
        F.p('tete')
        F.trait([(22.0, 13.0), (30.0, 6.0), (40.6, 7.6)], 2.2, 'acc')
        F.ell(22.8, 18.2, 3.8, 4.4, 'acc')
        F.ell(22.8, 18.2, 2.4, 3.0, 'led')
        F.ell(22.8, 18.2, 1.2, 1.8, 'acc')
    if ok('tete'): MR.inserer(F.D, 'tete', tete)

    def torse():                                     # les cordons de la capuche
        F.p('torse')
        for (x0, x1) in ((28.4, 28.0), (34.6, 35.0)):
            F.trait([(x0, 30.6), (x1, 36.4)], .9, 'basket')
            F.ell(x1, 37.0, .8, .8, 'basket')
    if ok('torse'): MR.inserer(F.D, 'torse', torse)

    def manette():                                   # la manette dans la main proche
        F.p('bras_p_avant')
        F.poly([(9.6, 47.4), (23.4, 47.4), (24.6, 51.6), (22.0, 53.4), (19.4, 51.2), (13.8, 51.2), (11.2, 53.4),
                (8.6, 51.6)], 'basket')
        F.motif(20, 48, ["x x", " L "], {'x': 'acc2', 'L': 'led'})
        F.motif(11, 49, [" a ", "aaa", " a "], {'a': 'acc'})
        F.ell(16.6, 49.0, 2.4, 2.4, 'peau')
    if ok('bras_p_avant'): MR.inserer(F.D, 'bras_p_avant', manette)

    def canette():                                   # la canette dans la main lointaine
        F.p('bras_l_avant')
        F.rect(45, 44, 49, 53, 'canette')
        F.rect(45, 44, 49, 44, 'basket')
        F.rect(45, 53, 49, 53, 'basket')
        F.ell(46.8, 49.4, 2.4, 2.2, 'peau')
    if ok('bras_l_avant'): MR.inserer(F.D, 'bras_l_avant', canette)

    for c, cx in (('l', 38.5), ('p', 26.0)):         # la bande rouge des baskets
        def bande(c=c, cx=cx):
            F.p('pied_' + c)
            bx = cx - 4.4
            F.trait([(bx + 2.0, 72.6), (bx + 8.6, 74.8)], 1.0, 'boite')
        if ok('pied_' + c): MR.inserer(F.D, 'pied_' + c, bande)


def dessin_rc(visage_='cri', sans=()):
    F = _dessin0(visage_, sans)
    rc_design(F, set(sans))
    return F


_fam = sorted(set(FAMILLE.values()))
_avec = lambda *noms: tuple(n + '@' + f for n in noms for f in _fam)


class _V:
    formes = None
    rendre = None


RICHE = Riche(_V, tete=('tete',), poids=.62, poids_tete=.74, contraste=1.45, ombre=.06,
              metal=_avec('canette', 'acc'))
GARDER = ('blanc', 'pupille', 'bouche', 'dents', 'langue', 'iris', 'boite', 'acc2', 'led', 'rayure')
P.rendre = lambda F: MR.rendu_figure(RICHE, F, ORDRE, garder=GARDER)
P.HURLEUR.f = dessin_rc
_D = P.HURLEUR

bras = A.monter(globals(), 'hurleur_rc:64x80:debout', _D, visages=_D.VISAGES,
                fantome={'couleur': '#e0262a', 'force': .6, 'opacite': .38})
NOM_JS = 'HURLEUR_HD'
ANIMS, TENIR = hd_parodies_poses.poses('hurleur', bras)
AU_SOL = [('a_terre', 'toutes'), ('plongeon', [-1]), ('plongeon', 'pas_dessous')]
assert len(dessin()['pal']) <= 62, len(dessin()['pal'])
