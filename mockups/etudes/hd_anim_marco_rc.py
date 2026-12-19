# -*- coding: utf-8 -*-
# MARCO (ch. 4, la Triade), REPRISE C (19/12/2026, alliés paquet 1) : le même
# Yordle narcoleptique (hd_marco.py et hd_anim_marco.py, pas touchés), même
# grosse tête verte, même frange noire au carré, mêmes lunettes « meta »
# roses, même nez orange, mêmes oreilles (la lointaine scotchée), même ventre
# rond, mêmes bretelles, même baggy rose, mêmes pieds nus, mêmes gestes
# (il s'endort debout). Le design enrichi :
#   - son PISTOLET de flingueur, enfin dessiné au pixel : métal noir, acier
#     clair et reflet blanc, bouche rose, tenu canon vers le bas ;
#   - la coupe au bol EN MÈCHES : l'anneau de reflet sur le crâne, les creux
#     entre les mèches, l'épi et les mèches pointues qui débordent ;
#   - le visage plus expressif : le grand sourire carnassier (dents pointues,
#     gueule rouge, langue), le PANSEMENT sur la joue, le modelé des joues,
#     du menton et du nez ;
#   - le BAGGY plus large du bas, ses plis qui s'entassent sur les pieds, la
#     PIÈCE cousue, la poche cargo, le cordon ; le CALEÇON rayé qui dépasse ;
#   - la CHAÎNE en or au pendentif rose, les ANNEAUX d'or de l'oreille ;
# puis le modelé riche (hd_boss_c2.Riche) : rampes de 8 tons, contraste et
# ombre poussés.
# Les tenues des autres actes (targon, soude, final) passent par le même
# dessin_rc : à valider après la base.
import copy as _copy
import hd_anim_alphonse as A
from hd_alphonse import ORDRE, FAMILLE, ton
from hd_boss_c2 import Riche
import hd_monstres_rc as MR
import hd_sbires_rc as S
import hd_anim_marco as T0

M = S.figure('hd_marco.py', 'hd_marco__rc')
C = dict(M.C)
M.MAT['flingue'] = ton(('#f4f6fa', '#2a2c32', '#1c1d22', '#121317', '#060608'), seuils=(.28, .6, 9))
M.MAT['acier'] = ton(('#ffffff', '#c4c9d2', '#9aa0ac', '#6c727e', '#2a2e36'), separe=False)
M.MAT['crosse'] = ton(('#ffd0ec', '#ff4aa8', '#d02a86', '#9a1a62', '#4a0a2e'), seuils=(.28, .62, 9))
M.MAT['calecon'] = ton(('#ffffff', '#eef4ff', '#c4d0e4', '#8a98b4', '#3a4660'), separe=False)
M.MAT['rayure'] = ton(('#b8e0ff', '#3a8ae8', '#2a64b8', '#1a4080', '#0a1a3a'), separe=False)
M.MAT['piece'] = ton(('#e0fbff', '#5ad0e8', '#36a4c4', '#227490', '#0c3444'), seuils=(.28, .62, 9))
M.MAT['gueule'] = ton(('#ff8a9a', '#8a1a2a', '#6a0e1e', '#4a0612', '#200206'), separe=False)
M.MAT['langue'] = ton(('#ffc0d0', '#ff6a8a', '#e04a6a', '#a02a4a', '#4a0a1a'), separe=False)
M.MAT['pansement'] = ton(('#fff8e8', '#f4d8a8', '#d8b880', '#a88a58', '#5a4428'), separe=False)
_dessin0 = M.dessin

# le pistolet, posé au pixel (métal noir, acier clair, reflet blanc), canon
# vers le bas sous le poing : N noir profond, n noir, g acier, G reflet
PISTOLET = ["Nnnn    ",
            "NgGgnnnN",
            "NnnnnnnN",
            " NgGnN o",
            " NgGnNoo",
            " NgGnN  ",
            " NgGnN  ",
            " NggnN  ",
            " ppppp  ",
            "  NNN   "]
PISTOLET_K = {'N': 'flingue:deep', 'n': 'flingue', 'g': 'acier', 'G': 'acier:hi', 'p': 'crosse', 'o': 'or'}

# le sourire carnassier, plus grand : les dents pointues, la gueule rouge, la langue
GRIN = ["K          K",
        "KKKKKKKKKKKK",
        "KWWWWWWWWWWK",
        "KgWgWgWgWgWK",
        "KggllllgggK ",
        " KKKKKKKKK  "]
GRIN_K = dict(C, g='gueule', l='langue')


def rc_design(F, sans, tenue):
    def ok(piece): return piece not in sans

    # ---- le baggy : plus large du bas, les plis qui s'entassent, la pièce
    # cousue, la poche cargo, le cordon
    for c, (gx, cx) in (('l', (37.8, 38.2)), ('p', (27.6, 27.0))):
        if ok('tibia_' + c):
            def evase(gx=gx, cx=cx, c=c):
                F.p('tibia_' + c)
                F.poly([(gx - 5.0, 71.0), (gx + 5.0, 71.0), (cx + 7.0, 75.0), (cx + 6.6, 77.8), (cx - 6.6, 77.8),
                        (cx - 7.0, 75.0)], 'baggy')
            MR.inserer(F.D, 'tibia_' + c, evase, derriere=True)

            def plis(gx=gx, cx=cx, c=c):
                F.p('tibia_' + c)
                F.trait([(cx - 6.0, 75.4), (cx - 2.4, 76.4), (cx + 1.6, 75.0), (cx + 6.0, 76.4)], .8, 'baggy:deep')
                F.trait([(cx - 5.4, 74.0), (cx - 1.6, 74.8), (cx + 2.4, 73.8)], .6, 'baggy:hi')
                F.trait([(gx - 3.6, 72.0), (gx + 1.0, 73.0)], .6, 'baggy:shade')
            MR.inserer(F.D, 'tibia_' + c, plis)
        if ok('cuisse_' + c):
            def pli_c(gx=gx, c=c):
                F.p('cuisse_' + c)
                F.trait([(gx - 3.4, 66.0), (gx - .4, 70.0)], .6, 'baggy:hi')
                F.trait([(gx + 3.6, 66.4), (gx + 1.6, 70.4)], .6, 'baggy:deep')
            MR.inserer(F.D, 'cuisse_' + c, pli_c)

    def piece():
        F.p('cuisse_p')
        F.rect(23, 67, 26, 70, 'piece')
        F.motif(23, 67, ["x  x", "", "", "x  x"], {'x': 'piece:deep'})
        F.motif(24, 68, ["X", " X"], {'X': 'piece:hi'})
    if ok('cuisse_p'): MR.inserer(F.D, 'cuisse_p', piece)

    def poche():
        F.p('cuisse_l')
        F.rect(38, 67, 42, 71, 'baggy:shade')
        F.rect(38, 66, 42, 67, 'baggy:deep')
        F.motif(40, 67, ["q"], C)
    if ok('cuisse_l'): MR.inserer(F.D, 'cuisse_l', poche)

    # ---- le buste : le caleçon à rayures, le cordon, la chaîne au pendentif
    def buste():
        F.p('torse')
        F.rect(23, 62, 43, 63, 'calecon')
        for x in range(23, 44, 3):
            F.rect(x, 62, x, 63, 'rayure')
        F.trait([(23.0, 64.0), (43.0, 64.0)], .7, 'baggy:deep')                     # la ceinture du baggy
        F.trait([(31.0, 64.2), (30.2, 67.6)], .6, 'calecon')                          # le cordon
        F.trait([(34.4, 64.2), (35.2, 67.4)], .6, 'calecon')
        F.trait([(28.0, 51.4), (30.0, 53.4), (33.0, 54.4), (36.0, 53.4), (38.0, 51.4)], .6, 'or')
        F.ell(33.0, 55.6, 1.4, 1.5, 'or')
        F.ell(33.0, 55.6, .8, .8, 'crosse')
        F.motif(25, 56, ["c", "", "c", "", "c"], C, sur=('cuir',))                    # les coutures des bretelles
        F.motif(41, 56, ["c", "", "c", "", "c"], C, sur=('cuir',))
        F.trait([(26.0, 61.2), (33.6, 62.0), (41.4, 61.0)], .8, 'peau:shade')        # l'ombre sous le ventre
    if ok('torse'): MR.inserer(F.D, 'torse', buste)

    # ---- la tête : la coupe au bol en volume (l'épi, les mèches pointues qui
    # débordent de la nuque et du crâne)
    def tete():
        F.p('tete')
        F.poly([(32.0, 25.8), (33.0, 22.6), (35.4, 20.8), (34.6, 23.0), (36.6, 22.4), (35.2, 25.8)], 'cheveux')
    if ok('tete'): MR.inserer(F.D, 'tete', tete)

    def meches():
        F.p('tete')
        F.poly([(20.0, 38.0), (16.6, 42.6), (19.4, 42.0), (17.4, 47.4), (20.4, 45.2), (19.6, 49.2), (22.6, 46.0),
                (22.0, 38.0)], 'cheveux')
        F.poly([(39.0, 26.6), (44.6, 23.6), (42.8, 27.4), (46.6, 27.0), (44.0, 30.0)], 'cheveux')
        F.poly([(23.0, 28.0), (19.6, 25.0), (24.0, 25.6)], 'cheveux')
    if ok('tete'): MR.inserer(F.D, 'tete', meches, derriere=True)

    # ---- le pistolet (posé au pixel) sous le poing
    if ok('bras_p_avant'):
        F.p('bras_p_avant')
        F.motif(17, 64, PISTOLET, PISTOLET_K)


def rc_visage(F, visage):
    F.p('tete')
    pe = ('peau',)
    ch = ('cheveux',)
    # les mèches : le reflet en anneau sur le crâne, les creux entre les mèches
    F.motif(24, 28, ["   aaa  aaaa  ", "aaa          a"], C, sur=ch)
    for x0 in (27, 32, 37, 41):
        for y in range(31, 36):
            x = int(round(x0 + (y - 31) * (.4 if x0 > 33 else -.3)))
            F.motif(x, y, ["A"], C, sur=ch)
            if y in (32, 33, 34): F.motif(x + 1, y, ["a"], C, sur=ch)
    F.motif(21, 38, ["a", "a", " a"], C, sur=ch)
    # le visage : le grand sourire carnassier, le pansement, les joues
    if visage == 'normale':
        F.motif(30, 44, GRIN, GRIN_K)
    F.motif(11, 39, ["q", "Q"], C)                                                     # les anneaux d'or
    F.motif(15, 40, ["q", "Q"], C)
    F.motif(30, 38, ["w"], C, sur=('verre',))                                          # le reflet des verres
    F.motif(39, 38, ["w"], C, sur=('verre',))
    F.motif(24, 43, ["ppp", "pxp"], {'p': 'pansement', 'x': 'pansement:shade'}, sur=pe)   # le pansement
    F.motif(28, 42, ["hh"], C, sur=pe)                                                 # le haut des joues
    F.motif(42, 46, ["PP", " P"], C, sur=pe)
    F.motif(32, 50, ["PPPPPP"], C, sur=pe)                                             # l'ombre du menton
    F.motif(41, 42, ["h"], {'h': 'nez:hi'}, sur=('nez',))                              # le nez en volume
    F.motif(43, 44, ["s", "s"], {'s': 'nez:shade'}, sur=('nez',))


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


RICHE = Riche(_V, tete=('tete',), poids=.6, poids_tete=.78, contraste=1.6, ombre=.08,
              metal=_avec('or', 'laiton', 'soudure'))
GARDER = ('blanc', 'iris', 'pupille', 'verre', 'monture', 'rec', 'z', 'bave', 'or', 'scotch', 'calecon', 'rayure',
          'flocon', 'lueur', 'irrite', 'moisi', 'raie', 'gueule', 'langue', 'pansement', 'acier', 'flingue')
M.rendre = lambda F: MR.rendu_figure(RICHE, F, ORDRE, garder=GARDER)
M.dessin = dessin_rc

bras = A.monter(globals(), 'marco_rc:64x80:debout', M.variante('acte1'), visages=M.VISAGES,
                fantome={'couleur': '#9cf53a', 'force': .7, 'opacite': .4}, nom_js='MARCO_HD')
ANIMS = _copy.deepcopy(T0.ANIMS)
TENIR = T0.TENIR
AU_SOL = T0.AU_SOL
assert len(dessin()['pal']) <= 62, len(dessin()['pal'])
