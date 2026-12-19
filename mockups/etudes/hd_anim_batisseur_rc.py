# -*- coding: utf-8 -*-
# LE BÂTISSEUR (clin d'œil du ch. 4, la Boîte rouge), REPRISE C (19/12/2026,
# alliés paquet 3, refait selon les retouches du joueur) : le même grand gars
# de la Boîte rouge (hd_parodies.py et hd_anim_batisseur.py, pas touchés),
# même gabarit, mêmes pièces, même marteau, mêmes gestes (il tape du marteau
# dans le vide). La tenue redessinée :
#   - PLUS DE CASQUE NI DE GILET, PLUS DE BARBE : les CHEVEUX en mèches (la
#     frange en pointes, les reflets, les creux entre les mèches), le visage
#     rasé, les yeux expressifs (sourcils épais, reflet), le sourire ;
#   - le SWEAT NOIR, son col et ses poignets côtelés, ses plis, et sur la
#     poitrine la FUSÉE blanche et rouge (hublot bleu, ailerons) et sa
#     FLAMME orange ;
#   - le MARTEAU dans une main, un HAMBURGER dans l'autre (pain doré à
#     sésame, salade, fromage qui coule, steak) ;
#   - le jean plus riche (coutures, plis aux genoux), les chaussures lacées ;
# puis le modelé riche (hd_boss_c2.Riche) : rampes de tons ajoutées, plus d'ombre.
import hd_anim_alphonse as A
import hd_parodies_poses
from hd_alphonse import ORDRE, FAMILLE, ton, Figure, rampe, capsule, membre_conique
from hd_boss_c2 import Riche
import hd_monstres_rc as MR
import hd_sbires_rc as S

P = S.figure('hd_parodies.py', 'hd_parodies__batisseur_rc')
MAT = dict(P.MAT_BATI)
MAT.update({
    'sweat':   ton(('#7a7a8c', '#2a2a34', '#1c1c24', '#121218', '#050508'), seuils=(.22, .6, 9)),
    'cote':    ton(('#5a5a6a', '#1c1c24', '#141418', '#0c0c10', '#040406'), separe=False),
    'fusee':   ton(('#ffffff', '#f2f4f8', '#c8ccd8', '#8a90a4', '#3a3e4c'), seuils=(.3, .66, 9)),
    'hublot':  ton(('#e0f6ff', '#4ab8f0', '#2a84c8', '#1a5490', '#0a2440'), separe=False),
    'flamme':  ton(('#fff6a0', '#ffa21a', '#f06a10', '#b0400a', '#501802'), separe=False),
    'pain':    ton(('#ffe0a0', '#e8a040', '#c47a24', '#8a5014', '#3a2006'), seuils=(.3, .62, 9)),
    'sesame':  ton(('#ffffff', '#fff6dc', '#e8d8b0', '#b8a47c', '#5a4a30'), separe=False),
    'salade':  ton(('#e0ffb0', '#6ad83a', '#40a828', '#2a7a1c', '#0e3a0a'), separe=False),
    'fromage': ton(('#fffac0', '#ffd21a', '#f0b010', '#b07a08', '#503404'), separe=False),
    'steak':   ton(('#c08060', '#6a3420', '#542818', '#3a1a0e', '#160804'), seuils=(.3, .62, 9)),
    'cheveux': ton(rampe('#9a6438', eclat=.2), seuils=(.24, .6, 9)),
    'lacet':   ton(('#ffffff', '#e8e4dc', '#c4bcae', '#8a8070', '#3a342a'), separe=False),
})
C = dict(P.C)

# le hamburger (pixels du 64x80, tenu dans la main lointaine)
BURGER = ["   PPPPPP   ",
          " PPhPPPhPPP ",
          "PPPPPhPPPPhP",
          "PPPPPPPPPPPS",
          "gGgGgGgGgGgG",
          "FFFFFFFFFFFF",
          "kKkkFkkkkFkk",
          "kkkkFkkkkkkk",
          " ppppFppppS ",
          "  SSSSSSSS  "]
BURGER_K = {'P': 'pain', 'h': 'sesame', 'S': 'pain:shade', 'p': 'pain', 'g': 'salade', 'G': 'salade:hi',
            'F': 'fromage', 'k': 'steak', 'K': 'steak:hi'}


def dessin_rc(visage_='normale', sans=()):
    F = Figure(MAT, sans)
    # ---- le bras lointain (haut) : la manche noire
    F.p('bras_l_haut')
    capsule(F, (44.4, 33.0), (46.6, 41.6), 7.6, 'sweat')
    F.trait([(45.0, 35.0), (47.0, 39.6)], .6, 'sweat:shade')
    P.jambes(F, 'jean', 'chaussure', bout='chaussure:out', jx=.6)
    # le jean : la couture, les plis aux genoux ; les lacets
    for c, (hx, gx, cx) in (('l', (37.0, 38.6, 39.1)), ('p', (27.5, 25.9, 25.4))):
        F.p('cuisse_' + c)
        F.trait([(hx - 2.6, 49.0), (gx - 2.2, 61.0)], .5, 'jean:hi')
        F.trait([(gx - 2.4, 58.4), (gx + 1.0, 59.6)], .6, 'jean:deep')
        F.p('tibia_' + c)
        F.trait([(gx - 2.0, 62.0), (cx - 1.8, 69.0)], .5, 'jean:hi')
        F.trait([(gx + 1.4, 63.4), (gx + 3.0, 64.4)], .6, 'jean:deep')
        F.rect(int(cx - 4), 69, int(cx + 3), 70, 'jean:shade')                     # l'ourlet
        F.p('pied_' + c)
        F.motif(int(cx - 2), 71, ["l l", " l ", "l l"], {'l': 'lacet'})
    # ---- le torse : le sweat noir, ses côtes, ses plis, la fusée
    F.p('torse')
    F.poly([(15.8, 33.0), (20.0, 30.0), (27.0, 29.0), (37.0, 29.0), (44.0, 30.0), (48.0, 33.2), (46.4, 40.0),
            (45.6, 46.0), (45.6, 50.0), (18.6, 50.0), (18.8, 46.0), (17.6, 40.0)], 'sweat')
    F.rect(19, 47, 45, 50, 'cote')                                                 # la bande côtelée
    for x in range(20, 45, 2):
        F.rect(x, 47, x, 50, 'cote:hi')
    F.poly([(25.0, 28.4), (38.0, 28.4), (37.0, 31.2), (31.4, 32.4), (26.0, 31.2)], 'cote')   # le col rond
    F.trait([(26.0, 30.6), (31.4, 31.8), (37.0, 30.6)], .5, 'cote:hi')
    for pts in ([(20.4, 36.0), (23.4, 42.0)], [(42.4, 36.4), (40.4, 43.0)], [(22.0, 44.0), (26.0, 46.4)],
                [(41.6, 44.6), (38.0, 46.4)]):                                     # les plis
        F.trait(pts, .7, 'sweat:shade')
    F.trait([(19.0, 34.0), (21.0, 38.6)], .6, 'sweat:hi')
    # la fusée blanche et rouge, son hublot, ses ailerons, sa flamme
    F.poly([(28.8, 36.6), (31.8, 31.0), (34.8, 36.6)], 'tee')                       # la coiffe rouge
    F.poly([(28.8, 36.4), (34.8, 36.4), (35.0, 43.4), (28.6, 43.4)], 'fusee')
    F.trait([(29.6, 37.0), (29.6, 42.8)], .6, 'fusee:hi')
    F.trait([(34.2, 37.0), (34.2, 42.8)], .6, 'fusee:shade')
    F.ell(31.8, 39.0, 1.4, 1.4, 'acc')
    F.ell(31.8, 39.0, .9, .9, 'hublot')
    F.pt(31, 38, 'hublot:hi')
    F.poly([(28.6, 39.6), (25.6, 45.0), (28.8, 44.4)], 'tee')                       # les ailerons
    F.poly([(35.0, 39.6), (38.0, 45.0), (34.8, 44.4)], 'tee')
    F.rect(29, 43, 34, 44, 'tee')
    F.poly([(29.4, 44.8), (34.2, 44.8), (33.4, 47.6), (31.8, 50.4), (30.2, 47.6)], 'flamme')
    F.poly([(30.6, 45.0), (33.0, 45.0), (31.8, 47.8)], 'flamme:hi')
    # ---- la tête : rasée, sans barbe ; les cheveux en mèches
    F.p('tete')
    P.tete(F, menton=29.0)
    F.trait([(24.0, 24.6), (27.4, 27.6), (31.0, 28.8)], .6, 'peau:shade')          # la mâchoire
    F.trait([(36.6, 27.6), (39.6, 24.6)], .6, 'peau:shade')
    if visage_ == 'cri':
        F.motif(30, 24, ["rddddr", "rllllr", " rrrr"], C)
    else:
        F.motif(30, 25, ["rddddr", " rrrr"], C)
    P.visage(F, visage_)
    F.motif(27, 16, ["nnnnn"], C); F.motif(34, 16, ["nnnnn"], C)                    # les sourcils épais
    F.motif(27, 17, ["n"], C); F.motif(38, 17, ["n"], C)
    F.motif(28, 20, ["  P"], C, sur=('peau',))
    F.motif(25, 22, ["P", "PP"], C, sur=('peau',))                                   # la joue
    F.motif(26, 19, ["hh"], C, sur=('peau',))
    # la coiffure : le dessus en mèches, la frange en pointes sur le front
    F.poly([(21.0, 20.6), (20.2, 13.6), (21.6, 9.0), (25.4, 5.6), (31.0, 4.0), (37.0, 4.6), (41.4, 7.6),
            (43.0, 12.4), (42.4, 16.8), (41.0, 15.0), (39.4, 13.2), (37.6, 15.4), (35.6, 12.8), (33.6, 15.0),
            (31.4, 12.6), (29.2, 14.8), (27.2, 12.6), (25.6, 15.6), (23.8, 14.4), (23.0, 18.0)], 'cheveux')
    for pts in ([(24.0, 8.4), (28.0, 6.0)], [(26.6, 11.0), (31.0, 7.6)], [(33.0, 6.0), (37.4, 7.6)],
                [(36.0, 9.6), (40.4, 11.6)]):
        F.trait(pts, .6, 'cheveux:hi')                                             # les reflets des mèches
    for pts in ([(29.0, 8.6), (27.8, 12.6)], [(34.0, 8.4), (33.6, 13.0)], [(39.0, 9.6), (39.4, 12.8)],
                [(23.6, 11.0), (22.4, 16.0)]):
        F.trait(pts, .5, 'cheveux:shade')                                          # les creux entre les mèches
    # ---- le bras lointain (avant) : le HAMBURGER
    F.p('bras_l_avant')
    capsule(F, (46.6, 41.6), (47.0, 46.4), 6.6, 'sweat')
    F.rect(43, 45, 50, 47, 'cote')                                                 # le poignet côtelé
    F.motif(41, 39, BURGER, BURGER_K)
    F.ell(47.0, 49.8, 2.6, 2.2, 'peau')
    F.motif(45, 49, ["kkk"], C, sur=('peau',))
    # ---- le bras proche : la manche, le MARTEAU, manche dans le poing, tête en bas
    F.p('bras_p_haut')
    capsule(F, (19.2, 33.0), (16.2, 41.6), 8.0, 'sweat')
    F.trait([(18.0, 35.0), (16.0, 39.6)], .6, 'sweat:hi')
    F.p('bras_p_avant')
    capsule(F, (16.2, 41.6), (16.0, 46.6), 7.0, 'sweat')
    F.rect(12, 45, 20, 47, 'cote')
    F.trait([(15.6, 49.0), (13.0, 61.0)], 2.0, 'manche')
    F.poly([(7.4, 59.6), (17.6, 61.4), (17.0, 65.0), (7.0, 63.4)], 'acc')           # la tête de marteau
    F.poly([(7.0, 60.0), (5.0, 58.6), (4.6, 62.4), (7.0, 63.4)], 'acc')             # le pied-de-biche
    F.trait([(8.0, 60.4), (16.6, 61.8)], .5, 'acc:hi')
    F.ell(16.0, 49.8, 2.9, 2.7, 'peau')
    F.motif(15, 50, ["  k", " kk"], C, sur=('peau',))
    return F


_fam = sorted(set(FAMILLE.values()))
_avec = lambda *noms: tuple(n + '@' + f for n in noms for f in _fam)


class _V:
    formes = None
    rendre = None


RICHE = Riche(_V, tete=('tete',), poids=.55, poids_tete=.74, contraste=1.6, ombre=.08, plafond=60, budget=12,
              metal=_avec('acc'), ombre_mat=dict({n: .06 for n in _avec('sweat')}, **{n: -.14 for n in _avec('cheveux')}))
GARDER = ('blanc', 'pupille', 'bouche', 'dents', 'langue', 'iris', 'hublot', 'sesame', 'salade', 'fromage',
          'lacet', 'cote', 'flamme', 'fusee')
P.rendre = lambda F: MR.rendu_figure(RICHE, F, ORDRE, garder=GARDER)
P.BATISSEUR.f = dessin_rc
P.BATISSEUR.MAT = MAT
_D = P.BATISSEUR

bras = A.monter(globals(), 'batisseur_rc:64x80:debout', _D, visages=_D.VISAGES,
                fantome={'couleur': '#e0262a', 'force': .6, 'opacite': .38})
NOM_JS = 'BATISSEUR_HD'
ANIMS, TENIR = hd_parodies_poses.poses('batisseur', bras)
AU_SOL = [('a_terre', 'toutes'), ('plongeon', [-1]), ('plongeon', 'pas_dessous')]
assert len(dessin()['pal']) <= 62, len(dessin()['pal'])
