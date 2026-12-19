# -*- coding: utf-8 -*-
# ALBERTO (ch. 4, la Triade), REPRISE C (19/12/2026, alliés paquet 1) : le
# même mage insupportablement beau (hd_alberto.py et hd_anim_alberto.py, pas
# touchés), même fusion Ranger noir × Taureaux Noirs, même bras de spandex
# rouge, même épaulière dorée, même Bulldozer sur l'épaule, même grappin tenu
# comme un sceptre, mêmes gestes. Le design enrichi :
#   - le GRIMOIRE des Taureaux Noirs à la hanche (couverture bordeaux, trèfle
#     d'or, coins dorés), pendu à la ceinture par sa chaînette ;
#   - les BANDES ARGENT du Ranger le long des jambes, les boucles d'argent
#     des bottes ;
#   - le MORPHER d'argent au poignet rouge, sa pierre rouge ;
#   - la chaîne d'or de la cape en travers du col, les rivets de l'épaulière,
#     l'ourlet d'or de la cape courte ;
#   - le CASQUE DE CHANTIER jaune de Bulldozer ;
#   - le grappin : le ruban rose noué sous le crochet, les éclats du cœur rose ;
#   - le visage : le reflet des yeux, le modelé des joues, les mèches ;
# puis le modelé riche (hd_boss_c2.Riche) : rampes de 8 tons, plus d'ombre.
# Les tenues des autres actes (targon, beau) passent par le même dessin_rc :
# à valider après la base.
import copy as _copy
import hd_anim_alphonse as A
from hd_alphonse import ORDRE, FAMILLE, ton
from hd_boss_c2 import Riche
import hd_monstres_rc as MR
import hd_sbires_rc as S
import hd_anim_alberto as T0

M = S.figure('hd_alberto.py', 'hd_alberto__rc')
C = dict(M.C)
M.MAT['grimoire'] = ton(('#ff9aa8', '#9a2a44', '#741a32', '#4e0e22', '#22040c'), seuils=(.24, .6, 9))
M.MAT['casque'] = ton(('#fffbd0', '#ffd23a', '#e0a41a', '#a8700e', '#4a3004'), seuils=(.3, .62, 9))
M.MAT['gemme'] = ton(('#ffe0e0', '#ff3a4a', '#d0182a', '#8a0a18', '#3a0408'), separe=False)
_dessin0 = M.dessin


def rc_design(F, sans, tenue):
    def ok(piece): return piece not in sans
    beau = tenue == 'beau'

    # ---- les jambes : la bande argent du Ranger, la boucle des bottes
    for c, (hx, gx, cx), cote in (('l', (37.5, 39.0, 39.5), 1), ('p', (27.0, 25.5, 25.0), -1)):
        if ok('cuisse_' + c):
            def bande(hx=hx, gx=gx, c=c, cote=cote):
                F.p('cuisse_' + c)
                F.trait([(hx + 3.6 * cote, 49.0), (gx + 3.2 * cote, 60.6)], .8, 'bandeR')
            MR.inserer(F.D, 'cuisse_' + c, bande)
        if ok('tibia_' + c):
            def boucle(gx=gx, cx=cx, c=c):
                F.p('tibia_' + c)
                F.rect(int(cx - 3), 63, int(cx + 3), 63, 'argent')
                F.rect(int(cx - 1), 62, int(cx), 64, 'argent')
            MR.inserer(F.D, 'tibia_' + c, boucle)

    # ---- le buste : le grimoire à la hanche, la chaîne de la cape
    def buste():
        F.p('torse')
        F.trait([(25.0, 46.6), (24.0, 48.4)], .7, 'argent')                          # la chaînette
        F.poly([(20.6, 48.0), (26.6, 47.6), (27.0, 55.4), (21.0, 55.8)], 'grimoire')
        F.rect(26, 48, 26, 55, 'blanc')                                              # la tranche des pages
        F.trait([(21.0, 48.2), (26.4, 47.8)], .6, 'grimoire:hi')
        for x, y in ((21, 48), (25, 48), (21, 55), (25, 54)):
            F.rect(x, y, x + 1, y, 'orfin')                                           # les coins dorés
        F.motif(22, 50, [" q ", "qQq", " q ", " Q "], C)                              # le trèfle d'or
        if not beau:
            F.trait([(33.6, 30.6), (29.0, 31.4), (24.6, 30.8)], .7, 'orfin')          # la chaîne de la cape
            F.trait([(40.2, 57.2), (42.4, 54.8), (44.6, 59.2), (46.6, 55.2), (48.6, 57.4)], .6, 'orfin')
    if ok('torse'): MR.inserer(F.D, 'torse', buste)

    def bulldozer():                                                                  # le casque de chantier
        F.p('torse')
        F.poly([(48.2, 21.0), (48.8, 18.8), (50.6, 17.4), (52.8, 17.4), (54.4, 18.8), (54.8, 21.0)], 'casque')
        F.trait([(47.4, 21.2), (55.6, 21.2)], .9, 'casque:shade')
        F.rect(51, 17, 51, 20, 'casque:hi')
    if ok('torse'): MR.inserer(F.D, 'torse', bulldozer)

    # ---- le grappin : le ruban rose sous le crochet, les éclats du cœur
    def grappin():
        F.p('compagnon')
        F.poly([(11.2, 24.4), (14.6, 26.0), (13.6, 30.4), (12.4, 27.6), (11.4, 26.0)], 'rosel')
        F.poly([(10.0, 24.4), (7.2, 26.6), (7.6, 30.0), (8.8, 27.4), (10.2, 26.0)], 'rosel')
        F.rect(10, 24, 11, 25, 'rosel')
        F.motif(13, 19, ["i"], C)
        F.motif(9, 15, ["i"], C)
    if ok('compagnon'): MR.inserer(F.D, 'compagnon', grappin)

    # ---- le bras proche : les rivets de l'épaulière, le morpher d'argent
    def epaule():
        F.p('bras_p_haut')
        F.motif(16, 31, ["t  t  t"], {'t': 'or:deep'}, sur=('or',))
    if ok('bras_p_haut'): MR.inserer(F.D, 'bras_p_haut', epaule)

    def morpher():
        F.p('bras_p_avant')
        F.rect(13, 45, 17, 46, 'chrome:shade')
        F.ell(15.2, 45.6, 1.3, 1.1, 'gemme')
        F.motif(14, 45, ["W"], {'W': 'gemme:hi'})
    if ok('bras_p_avant'): MR.inserer(F.D, 'bras_p_avant', morpher)


def rc_visage(F, visage):
    F.p('tete')
    pe = ('peau',)
    if visage != 'clin':
        F.motif(36, 21, ["W"], {'W': 'blanc'}, sur=('iris',))                        # le reflet de l'œil lointain
    F.motif(29, 21, ["W"], {'W': 'blanc'}, sur=('iris',))
    F.motif(24, 23, ["P", "PP", " PP"], C, sur=pe)                                     # le modelé de la joue
    F.motif(39, 22, ["P", "P"], C, sur=pe)
    F.motif(26, 19, ["hh"], C, sur=pe)                                                 # le front éclairé
    F.motif(29, 27, ["kkkk"], C, sur=pe)                                               # le dessous de la lèvre
    F.motif(24, 9, ["m", " m"], {'m': 'cheveux:hi'}, sur=('cheveux',))                                   # les mèches brillantes
    F.motif(39, 8, ["m", " m"], {'m': 'cheveux:hi'}, sur=('cheveux',))


def dessin_rc(visage='normale', sans=(), tenue='acte1'):
    F = _dessin0(visage, sans, tenue)
    rc_design(F, set(sans), tenue)
    if 'tete' not in sans: rc_visage(F, visage)
    return F


_fam = sorted(set(FAMILLE.values()))
_avec = lambda *noms: tuple(n + '@' + f for n in noms for f in _fam)


class _V:
    formes = None
    rendre = None


# le noir domine : les matières noires gardent leur fond sombre
_NOIRS = {n: .1 for n in _avec('ranger', 'taureau', 'botte', 'manche', 'mantelet', 'cheveux')}
RICHE = Riche(_V, tete=('tete',), poids=.66, poids_tete=.8, contraste=1.45, ombre=.05, ombre_mat=_NOIRS,
              metal=_avec('or', 'orfin', 'chrome', 'laiton', 'argent', 'bandeR', 'casque'))
GARDER = ('blanc', 'iris', 'pupille', 'bouche', 'dents', 'langue', 'argent', 'rosel', 'aura', 'rune', 'chenille',
          'orfin', 'gemme')
M.rendre = lambda F: MR.rendu_figure(RICHE, F, ORDRE, garder=GARDER)
M.dessin = dessin_rc

bras = A.monter(globals(), 'alberto_rc:64x80:debout', M.variante('acte1'), visages=M.VISAGES,
                parents={'compagnon': 'bras_p_avant'}, nom_js='ALBERTO_HD',
                fantome={'couleur': '#ff4ac2', 'force': .7, 'opacite': .4})
ANIMS = _copy.deepcopy(T0.ANIMS)
TENIR = T0.TENIR
AU_SOL = T0.AU_SOL
CAPES = ('dos_corps', 'dos_tete')                 # la cape des Taureaux Noirs, la cascade de cheveux
assert len(dessin()['pal']) <= 62, len(dessin()['pal'])
