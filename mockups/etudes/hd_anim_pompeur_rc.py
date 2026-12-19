# -*- coding: utf-8 -*-
# LE POMPEUR (clin d'œil du ch. 4), REPRISE C (19/12/2026, sbires lot A) : le
# même baraqué (hd_parodies.py et hd_anim_pompeur.py, pas touchés), même
# carrure, même boîte rouge, mêmes gestes. Le design enrichi :
#   - NOUVELLE TENUE (demande du 19/12) : cheveux châtain brun, DÉBARDEUR
#     NOIR à l'inscription blanche « PUMP », JOGGING GRIS long (chevilles
#     resserrées, cordon), plus de bandeau ;
#   - l'HALTÈRE de fonte tenue droite le long du corps ;
#   - les POIGNETS-éponges rouges ;
#   - la SERVIETTE bleue sur l'épaule ; la bande rouge des baskets ;
# puis le modelé riche (hd_boss_c2.Riche) : rampes de 8 tons, plus d'ombre.
import hd_anim_alphonse as A
import hd_parodies_poses
from hd_alphonse import ORDRE, FAMILLE, ton
from hd_boss_c2 import Riche
import hd_monstres_rc as MR
import hd_sbires_rc as S

P = S.figure('hd_parodies.py', 'hd_parodies__pompeur_rc')
P.MAT_POMPE['fonte'] = ton(('#b8c0d0', '#5a6274', '#424858', '#2c303c', '#101218'), seuils=(.3, .6, 9))
P.MAT_POMPE['serviette'] = ton(('#e0f4ff', '#7ac0f0', '#4a90d0', '#2a5a98', '#10284a'), seuils=(.26, .62, 9))
# LA NOUVELLE TENUE (demande du 19/12) : cheveux châtain brun, débardeur noir
# à inscription blanche, jogging gris long, plus de bandeau
P.MAT_POMPE['cheveux'] = ton(('#e0b080', '#8a5a34', '#6a4224', '#462a14', '#1e1008'), seuils=(.26, .6, 9))
P.MAT_POMPE['debardeur'] = ton(('#70748a', '#2c2e3a', '#20222c', '#15161e', '#06070a'), seuils=(.2, .62, 9))
P.MAT_POMPE['short'] = ton(('#e6e8ee', '#a4a8b4', '#80848f', '#5a5e6a', '#24262e'), seuils=(.22, .62, 9))   # le jogging
P.MAT_POMPE['poignet'] = P.MAT_POMPE['acc']
_jambes0 = P.jambes
P.jambes = lambda F, pantalon, chaussure, court=False, bout='semelle', jx=0.0: _jambes0(F, pantalon, chaussure, False, bout, jx)
_dessin0 = P.dessin_pompe
TEXTE = ["XX  X X X X XX ",
         "X X X X XXX X X",
         "XX  X X X X XX ",
         "X   X X X X X  ",
         "X   XXX X X X  "]


def rc_design(F, sans):
    def ok(piece): return piece not in sans

    def jogging():                                  # les chevilles resserrées du jogging
        for c, cx in (('l', 38.5 + .8), ('p', 26.0 - .8)):
            if ok('tibia_' + c):
                def f(cx=cx, c=c):
                    F.p('tibia_' + c)
                    F.trait([(cx - 3.2, 69.4), (cx + 3.2, 69.4)], 1.6, 'short:shade')
                MR.inserer(F.D, 'tibia_' + c, f)
    jogging()

    def torse():                                     # la serviette sur l'épaule
        F.p('torse')
        F.poly([(38.6, 28.8), (43.4, 29.6), (43.0, 38.6), (40.6, 39.8), (38.6, 38.6)], 'serviette')
        F.trait([(38.8, 36.6), (43.0, 36.6)], .8, 'debardeur')
        F.trait([(31.0, 47.6), (30.4, 51.6)], .6, 'blanc')                                      # le cordon du jogging
        F.trait([(33.4, 47.6), (34.0, 51.4)], .6, 'blanc')
    if ok('torse'): MR.inserer(F.D, 'torse', torse)

    def haltere():                                   # le poignet-éponge, l'haltère
        F.p('bras_p_avant')
        F.trait([(12.6, 46.6), (19.2, 46.6)], 2.2, 'poignet')
        F.trait([(16.0, 43.6), (16.0, 57.6)], 1.4, 'fonte')                                   # tenue sur le côté
        for y0 in (41, 56):
            F.rect(11, y0, 20, y0 + 2, 'fonte')
        F.ell(16.0, 50.2, 3.2, 3.0, 'peau')
        F.motif(14, 50, ["  kk", " kkk"], P.C, sur=('peau',))
    if ok('bras_p_avant'): MR.inserer(F.D, 'bras_p_avant', haltere)

    def poignet():
        F.p('bras_l_avant')
        F.trait([(44.2, 46.8), (50.2, 46.8)], 2.0, 'poignet')
        F.ell(47.2, 50.0, 3.0, 2.8, 'peau')
    if ok('bras_l_avant'): MR.inserer(F.D, 'bras_l_avant', poignet)

    for c, cx in (('l', 38.5 + .8), ('p', 26.0 - .8)):   # la bande rouge des baskets
        def bande(c=c, cx=cx):
            F.p('pied_' + c)
            bx = cx - 4.4
            F.trait([(bx + 2.0, 72.6), (bx + 8.6, 74.8)], 1.0, 'acc')
        if ok('pied_' + c): MR.inserer(F.D, 'pied_' + c, bande)


def dessin_rc(visage_='normale', sans=()):
    F = _dessin0(visage_, sans)
    # plus de bandeau : ses formes retirées de la tête
    F.D.formes = [f for f in F.D.formes if not (f[4][0] == 'tete' and f[1].split(':')[0].startswith('acc@'))]
    rc_design(F, set(sans))
    if 'torse' not in sans:                                                 # l'inscription blanche
        F.p('torse')
        F.motif(23, 34, TEXTE, {'X': 'blanc'}, sur=('debardeur',))
    return F


_fam = sorted(set(FAMILLE.values()))
_avec = lambda *noms: tuple(n + '@' + f for n in noms for f in _fam)


class _V:
    formes = None
    rendre = None


RICHE = Riche(_V, tete=('tete',), poids=.62, poids_tete=.74, contraste=1.45, ombre=.06,
              metal=_avec('fonte'))
GARDER = ('blanc', 'pupille', 'bouche', 'dents', 'langue', 'iris', 'boite')
P.rendre = lambda F: MR.rendu_figure(RICHE, F, ORDRE, garder=GARDER)
P.POMPEUR.f = dessin_rc
_D = P.POMPEUR

bras = A.monter(globals(), 'pompeur_rc:64x80:debout', _D, visages=_D.VISAGES,
                fantome={'couleur': '#e0262a', 'force': .6, 'opacite': .38})
NOM_JS = 'POMPEUR_HD'
ANIMS, TENIR = hd_parodies_poses.poses('pompeur', bras)
AU_SOL = [('a_terre', 'toutes'), ('plongeon', [-1]), ('plongeon', 'pas_dessous')]
assert len(dessin()['pal']) <= 62, len(dessin()['pal'])
