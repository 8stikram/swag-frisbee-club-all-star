# -*- coding: utf-8 -*-
# LES CLINS D'ŒIL du chapitre 4 en 64x80 (16/12/2026) — des parodies, jamais
# un portrait : on les reconnaît à leurs COULEURS et à leurs ACCESSOIRES,
# pas à un visage ni à un nom.
#   - MR FEAST (mrfeast) : le YouTubeur philanthrope surexcité — le sweat à
#     capuche BLEU vif et son monogramme « MF » inventé, le sourire immense,
#     l'ÉVENTAIL DE BILLETS dans une main, le CHÈQUE GÉANT sous l'autre bras,
#     les lunettes de soleil remontées (l'île des cadeaux).
#   - LA BOÎTE ROUGE, le trio (chacun porte la petite boîte rouge, leur
#     emblème) :
#       * LE BÂTISSEUR (batisseur) : grand barbu, CASQUE de chantier rouge et
#         blanc, tee rouge, GILET fluo à bandes, MARTEAU et BRIQUE ;
#       * LE HURLEUR (hurleur) : grand maigre, SWEAT JAUNE à rayures noires,
#         le CASQUE-MICRO, la bouche grande ouverte (il crie tout le temps) ;
#       * LE POMPEUR (pompeur) : blond baraqué, DÉBARDEUR blanc, short rouge,
#         BANDEAU rouge, des bras énormes.
# Les poses communes : hd_anim_<clé>.py, gestes dans hd_parodies_poses.py.
import math
from hd_alphonse import Figure, rendre, ton, rampe, uni, PEAU_CLAIRE, PEAU_HALEE, capsule, membre_conique

SQUELETTE = {
    'cou': (31.5, 28.5), 'taille': (32.0, 47.0), 'bassin': (32.0, 48.5),
    'epaule_p': (19.0, 32.5), 'coude_p': (16.0, 41.5), 'main_p': (16.0, 50.0),
    'epaule_l': (44.5, 32.5), 'coude_l': (46.5, 41.5), 'main_l': (47.0, 49.5),
    'hanche_p': (27.5, 49.5), 'genou_p': (26.5, 61.0), 'cheville_p': (26.0, 71.0),
    'hanche_l': (37.0, 49.5), 'genou_l': (38.0, 61.0), 'cheville_l': (38.5, 71.0),
}

COMMUN = {
    'blanc':   uni('#ffffff'),
    'pupille': uni('#140c08'),
    'bouche':  uni('#6a1e18'),
    'dents':   uni('#fffdf6'),
    'langue':  uni('#e06070'),
    'boite':   ton(('#ff8a7a', '#e0262a', '#a8141c', '#700a10', '#3a0406'), separe=False),
    'semelle': ton(rampe('#e4e6ec', creux=.3), separe=False),
}

C = {'p': 'peau', 'P': 'peau:shade', 'k': 'peau:deep', 'K': 'peau:out', 'h': 'peau:hi',
     'W': 'blanc', 'o': 'pupille', 'r': 'bouche', 'd': 'dents', 'l': 'langue', 'n': 'cheveux:out',
     'c': 'cheveux', 'C': 'cheveux:shade', 'H': 'cheveux:hi', 'x': 'boite', 'X': 'boite:shade', 'Y': 'boite:hi',
     'i': 'iris', 'a': 'acc', 'A': 'acc:shade', 'B': 'acc:hi', 'z': 'acc2', 'Z': 'acc2:shade'}


def boite_rouge(F, x, y):
    """L'emblème du trio : une petite boîte rouge en perspective."""
    F.motif(x, y, [" YYY", "YxxxX", "xxxXX", "xxxXX", " xxX"], C)


def visage(F, v, x=28, y=19, iris='i', yeux_ouverts=True):
    """Les yeux (le proche à gauche, le lointain décalé à droite) et la bouche."""
    if v == 'cri':
        F.motif(x, y - 1, ["nnnn"], C); F.motif(x + 7, y - 1, ["nnnn"], C)
        F.motif(x, y, ["W" + iris + "oW", "W" + iris * 2 + "W", " WW "], C)
        F.motif(x + 7, y, ["W" + iris + "oW", "W" + iris * 2 + "W", " WW "], C)
    else:
        F.motif(x, y - 1, ["nnnn"], C); F.motif(x + 7, y - 1, ["nnnn"], C)
        F.motif(x, y, ["W" + iris + "o ", "W" + iris + iris + " "], C)
        F.motif(x + 7, y, ["W" + iris + "o", "W" + iris + iris], C)
    F.motif(x + 6, y + 2, [" P", "PK"], C, sur=('peau',))                         # le nez


def tete(F, menton=28.4):
    F.poly([(27.6, 24.0), (35.0, 24.0), (35.0, 29.6), (27.6, 29.6)], 'peau')
    F.rect(28, 28, 35, 28, 'peau:deep')
    F.poly([(22.2, 13.6), (40.2, 13.4), (41.0, 17.0), (41.0, 21.4), (40.4, 24.4), (38.4, 26.8), (35.0, menton - .2),
            (30.6, menton), (27.0, 27.0), (24.4, 25.0), (22.6, 22.0), (21.8, 18.0)], 'peau')
    F.ell(22.4, 21.0, 1.9, 2.6, 'peau')
    F.pt(22, 21, 'peau:shade'); F.pt(22, 22, 'peau:shade')


def jambes(F, pantalon, chaussure, court=False, bout='semelle', jx=0.0):
    """Les jambes : pantalon (ou short + jambes nues), chaussures."""
    for c, (hx, gx, cx) in (('l', (37.0, 38.0 + jx, 38.5 + jx)), ('p', (27.5, 26.5 - jx, 26.0 - jx))):
        F.p('cuisse_' + c)
        F.poly([(hx - 4.8, 48.0), (hx + 4.6, 48.0), (gx + 4.0, 61.5), (gx - 4.0, 61.5)], 'peau' if court else pantalon)
        if court:
            F.poly([(hx - 5.2, 48.0), (hx + 5.0, 48.0), (hx + 5.0, 56.0), (hx - 5.0, 56.0)], pantalon)
            F.trait([(hx - 5.0, 55.6), (hx + 4.8, 55.6)], .9, pantalon + ':shade')
        else:
            F.trait([(hx + 1.0, 51.0), (gx + 1.8, 60.0)], .8, pantalon + ':shade')
        F.p('tibia_' + c)
        F.poly([(gx - 4.0, 60.5), (gx + 4.0, 60.5), (cx + 3.2, 70.6), (cx - 3.2, 70.6)], 'peau' if court else pantalon)
        if court:
            F.trait([(gx - 2.4, 62.0), (cx - 2.0, 68.0)], .8, 'peau:hi')                # le mollet
        F.p('pied_' + c)
        bx = cx - 4.4
        F.poly([(bx, 69.6), (bx + 7.6, 69.6), (bx + 8.6, 72.4), (bx + 12.0, 73.6), (bx + 12.8, 75.6),
                (bx + 12.8, 77.2), (bx, 77.2)], chaussure)
        F.rect(int(bx), 76, int(bx + 12), 78, bout)


# =========================================================================
# MR FEAST — le philanthrope surexcité
# =========================================================================
MAT_FEAST = dict(COMMUN, **{
    'sweat':   ton(('#9ad0ff', '#2a7ae8', '#1c58b8', '#123a84', '#081c48'), seuils=(.2, .62, 9)),
    'jean':    ton(rampe('#3a4a6a')),
    'basket':  ton(('#ffffff', '#eef1f6', '#c2c8d4', '#8c95a6', '#4a5262')),
    'peau':    ton(PEAU_CLAIRE, seuils=(.16, .66, 9)),
    'cheveux': ton(rampe('#8a5a34', eclat=.18), seuils=(.24, .6, 9)),
    'iris':    uni('#3a6ab8'),
    'acc':     ton(('#e8ffe0', '#7ad06a', '#4aa040', '#2a6a28', '#123a12'), separe=False),     # les billets
    'acc2':    ton(('#ffffff', '#f6f4ec', '#d8d2c0', '#a8a08a', '#5a5444'), seuils=(.3, .66, 9)),   # le chèque
    'lunettes': ton(rampe('#2a2a34'), separe=False),
    'logo':    uni('#ffffff'),
})


def dessin_feast(visage_='normale', sans=()):
    F = Figure(MAT_FEAST, sans)
    F.p('bras_l_haut')
    capsule(F, (44.4, 33.0), (46.6, 41.6), 7.0, 'sweat')
    jambes(F, 'jean', 'basket')
    for c in 'pl':
        F.p('pied_' + c)
    F.p('torse')
    F.poly([(16.8, 33.2), (20.4, 30.6), (27.0, 29.4), (37.0, 29.4), (43.6, 30.6), (47.0, 33.4), (45.2, 39.4),
            (44.0, 45.0), (44.6, 50.0), (19.6, 50.0), (20.2, 45.0), (18.6, 39.4)], 'sweat')
    F.rect(20, 48, 44, 50, 'sweat:shade')                                          # la bande du bas
    F.poly([(24.0, 41.0), (40.0, 41.0), (41.0, 47.0), (23.0, 47.0)], 'sweat')      # la poche kangourou
    F.trait([(23.4, 41.0), (40.4, 41.0)], .8, 'sweat:shade')
    # le monogramme « MF », inventé, en grosses lettres blanches
    F.motif(26, 33, ["W   W  WWWW", "WW WW  W   ", "W W W  WWW ", "W   W  W   ", "W   W  W   "], C)
    # la capuche rabattue autour du cou, les cordons
    F.poly([(23.0, 27.6), (40.4, 27.6), (41.6, 31.0), (36.0, 32.4), (28.0, 32.4), (21.8, 31.0)], 'sweat')
    F.trait([(23.4, 30.6), (40.6, 30.6)], .8, 'sweat:shade')
    F.motif(29, 32, ["W  W", "W  W", "W  W"], C)
    F.p('tete')
    tete(F)
    # les cheveux châtains courts, coiffés en avant, et les LUNETTES DE SOLEIL remontées
    F.poly([(20.4, 20.0), (19.6, 13.0), (22.0, 8.6), (28.0, 6.4), (35.0, 6.6), (40.4, 9.0), (42.4, 13.6),
            (40.6, 14.6), (26.0, 14.6), (24.6, 18.4), (22.4, 21.4)], 'cheveux')
    F.trait([(25.0, 8.6), (32.0, 7.6)], .8, 'cheveux:hi')
    F.poly([(24.4, 11.0), (41.0, 10.6), (41.2, 13.6), (35.6, 14.0), (33.4, 12.6), (31.0, 14.0), (24.6, 13.8)], 'lunettes')
    F.trait([(25.6, 11.6), (29.0, 11.6)], .6, 'lunettes:hi')
    # les yeux écarquillés de joie, LE SOURIRE IMMENSE
    visage(F, 'cri')
    if visage_ == 'cri':
        F.motif(27, 23, ["rddddddddr", "rrllllllrr", " rrrrrrrr"], C)
    else:
        F.motif(27, 23, ["rddddddddr", " rdddddddr", "  rrrrrr"], C)
    F.motif(25, 22, ["k"], C, sur=('peau',)); F.motif(38, 22, ["k"], C, sur=('peau',))
    # ---- le bras lointain (avant) : l'ÉVENTAIL DE BILLETS levé
    F.p('bras_l_avant')
    capsule(F, (46.6, 41.6), (47.0, 47.4), 6.4, 'sweat')
    F.rect(44, 46, 50, 47, 'sweat:shade')
    for k in range(5):
        a = math.radians(-150 + k * 22)
        F.poly([(47.0, 50.0), (47.0 + math.cos(a - .12) * 11, 50.0 + math.sin(a - .12) * 11),
                (47.0 + math.cos(a + .12) * 11, 50.0 + math.sin(a + .12) * 11)], 'acc')
        F.motif(int(47 + math.cos(a) * 8), int(50 + math.sin(a) * 8), ["B"], C)
    F.ell(47.0, 50.2, 2.5, 2.4, 'peau')
    # ---- le bras proche : LE CHÈQUE GÉANT tenu le long du corps
    F.p('bras_p_haut')
    capsule(F, (19.2, 33.0), (16.2, 41.6), 7.4, 'sweat')
    F.p('bras_p_avant')
    F.poly([(2.0, 44.0), (16.6, 44.0), (16.6, 62.0), (2.0, 62.0)], 'acc2')         # le chèque, de profil
    F.trait([(4.0, 47.0), (14.6, 47.0)], .8, 'acc2:shade')
    F.motif(4, 50, ["zzzzzzzzz", "", "zzzz zzzzz", "", " a$$$$$a"], dict(C, **{'$': 'acc:shade'}))
    F.motif(5, 58, ["ZZZZ   ZZ"], C)
    capsule(F, (16.2, 41.6), (15.8, 47.4), 6.8, 'sweat')
    F.rect(12, 46, 19, 47, 'sweat:shade')
    F.ell(16.0, 49.8, 2.7, 2.6, 'peau')
    F.motif(15, 50, ["  k", " kk"], C, sur=('peau',))
    return F


# =========================================================================
# LE BÂTISSEUR — barbu, casque, gilet fluo, marteau et brique
# =========================================================================
MAT_BATI = dict(COMMUN, **{
    'tee':     ton(rampe('#d8262c')),
    'gilet':   ton(('#fff6a0', '#ff9a1a', '#e07010', '#a84a08', '#582404'), seuils=(.2, .62, 9)),
    'bande':   ton(('#ffffff', '#e4e8ee', '#b8bec8', '#868c98', '#4a4e58'), separe=False),
    'jean':    ton(rampe('#3c5480')),
    'chaussure': ton(rampe('#7a5230', eclat=.16)),
    'casque':  ton(('#ffffff', '#f4f4f6', '#ccced6', '#989aa6', '#50525c'), seuils=(.26, .62, 9)),
    'peau':    ton(PEAU_HALEE, seuils=(.16, .66, 9)),
    'cheveux': ton(rampe('#5a3a22', eclat=.18), seuils=(.24, .6, 9)),
    'iris':    uni('#4a2e1a'),
    'acc':     ton(rampe('#8a909e', eclat=.2), seuils=(.3, .6, 9)),                # la tête du marteau
    'acc2':    ton(rampe('#c05a3a', eclat=.16), seuils=(.26, .62, 9)),             # la brique
    'manche':  ton(rampe('#c89048'), separe=False),
})


def dessin_bati(visage_='normale', sans=()):
    F = Figure(MAT_BATI, sans)
    F.p('bras_l_haut')
    capsule(F, (44.4, 33.0), (46.6, 41.6), 7.8, 'tee')
    jambes(F, 'jean', 'chaussure', bout='chaussure:out', jx=.6)
    F.p('torse')
    # le tee rouge, large, et le GILET fluo ouvert par-dessus
    F.poly([(15.8, 33.0), (20.0, 30.0), (27.0, 29.0), (37.0, 29.0), (44.0, 30.0), (48.0, 33.2), (46.4, 40.0),
            (45.6, 46.0), (45.6, 50.0), (18.6, 50.0), (18.8, 46.0), (17.6, 40.0)], 'tee')
    F.poly([(17.4, 33.0), (22.6, 30.0), (28.6, 30.6), (28.0, 50.0), (18.6, 50.0), (18.8, 46.0), (17.6, 40.0)], 'gilet')
    F.poly([(36.0, 30.6), (42.0, 30.0), (47.0, 33.2), (45.6, 40.0), (45.0, 46.0), (45.6, 50.0), (36.4, 50.0)], 'gilet')
    for y in (39.0, 44.4):
        F.trait([(18.0, y), (28.0, y)], 1.4, 'bande'); F.trait([(36.4, y), (45.6, y)], 1.4, 'bande')
    boite_rouge(F, 38, 32)
    F.rect(19, 49, 45, 50, 'chaussure:shade')                                      # la ceinture
    F.p('tete')
    tete(F, menton=29.0)
    # la grosse BARBE brune qui mange le bas du visage
    F.poly([(23.6, 21.0), (26.0, 22.4), (30.0, 23.4), (36.0, 23.0), (40.6, 21.0), (41.0, 25.0), (38.6, 29.6),
            (33.0, 32.0), (27.0, 31.0), (23.6, 27.0)], 'cheveux')
    F.trait([(26.0, 27.0), (30.0, 30.4)], .7, 'cheveux:shade')
    F.trait([(35.0, 27.0), (38.0, 28.0)], .7, 'cheveux:hi')
    if visage_ == 'cri':
        F.motif(30, 25, ["rddddr", "rrllrr", " rrrr"], C)
    else:
        F.motif(30, 25, ["rddddr", " rrrr"], C)
    visage(F, visage_)
    # le CASQUE de chantier rouge et blanc, sa visière
    F.poly([(20.4, 14.6), (21.6, 9.0), (26.0, 5.4), (32.0, 4.6), (38.0, 5.8), (42.0, 9.6), (43.0, 14.6)], 'casque')
    F.poly([(29.6, 4.8), (34.4, 4.8), (34.6, 14.4), (29.4, 14.4)], 'tee')         # la crête rouge
    F.poly([(19.0, 14.0), (44.0, 13.6), (47.4, 15.4), (19.6, 16.0)], 'casque')     # le rebord
    F.trait([(19.6, 15.6), (46.6, 15.2)], .8, 'casque:shade')
    F.trait([(23.0, 9.6), (26.0, 6.6)], .8, 'casque:hi')
    # ---- le bras lointain (avant) : la BRIQUE dans la main
    F.p('bras_l_avant')
    membre_conique(F, (46.6, 41.6), (47.0, 47.4), 6.4, 5.6, 'peau')
    F.trait([(45.0, 43.0), (47.6, 46.0)], .7, 'cheveux')                           # les poils de bras
    F.poly([(43.6, 48.0), (52.6, 46.6), (53.6, 51.6), (44.6, 53.0)], 'acc2')
    F.trait([(44.0, 50.4), (53.0, 49.0)], .6, 'acc2:shade')
    F.ell(46.6, 50.0, 2.6, 2.4, 'peau')
    # ---- le bras proche : LE MARTEAU, manche dans le poing, tête en bas
    F.p('bras_p_haut')
    capsule(F, (19.2, 33.0), (16.2, 41.6), 8.0, 'tee')
    F.p('bras_p_avant')
    membre_conique(F, (16.2, 41.6), (16.0, 47.4), 6.6, 5.8, 'peau')
    F.trait([(15.6, 49.0), (13.0, 61.0)], 2.0, 'manche')
    F.poly([(7.4, 59.6), (17.6, 61.4), (17.0, 65.0), (7.0, 63.4)], 'acc')           # la tête de marteau
    F.poly([(7.0, 60.0), (5.0, 58.6), (4.6, 62.4), (7.0, 63.4)], 'acc')             # le pied-de-biche
    F.ell(16.0, 49.8, 2.9, 2.7, 'peau')
    F.motif(15, 50, ["  k", " kk"], C, sur=('peau',))
    return F


# =========================================================================
# LE HURLEUR — grand maigre en sweat jaune rayé, casque-micro, il CRIE
# =========================================================================
MAT_HURLE = dict(COMMUN, **{
    'sweat':   ton(('#fffac0', '#ffd21a', '#e0a80a', '#a87808', '#584004'), seuils=(.2, .62, 9)),
    'rayure':  ton(rampe('#22222a'), separe=False),
    'jogging': ton(rampe('#2a2a34', eclat=.16)),
    'basket':  ton(('#ffffff', '#eef1f6', '#c2c8d4', '#8c95a6', '#4a5262')),
    'peau':    ton(PEAU_CLAIRE, seuils=(.16, .66, 9)),
    'cheveux': ton(rampe('#2a1e18', eclat=.18), seuils=(.24, .6, 9)),
    'iris':    uni('#4a6a2a'),
    'acc':     ton(rampe('#2a2a34', eclat=.2), seuils=(.3, .6, 9)),                # le casque-micro
    'acc2':    uni('#ff3a3a'),
})


def dessin_hurle(visage_='cri', sans=()):
    F = Figure(MAT_HURLE, sans)
    F.p('bras_l_haut')
    capsule(F, (44.0, 33.0), (46.2, 41.6), 5.8, 'sweat')
    jambes(F, 'jogging', 'basket')
    F.p('torse')
    # le sweat jaune trop grand pour lui, aux rayures noires
    F.poly([(18.4, 33.2), (21.4, 30.6), (27.0, 29.6), (37.0, 29.6), (42.6, 30.6), (45.4, 33.4), (44.0, 39.4),
            (43.0, 45.0), (43.6, 50.0), (20.6, 50.0), (21.2, 45.0), (20.0, 39.4)], 'sweat')
    for y in (36.0, 41.4, 46.4):
        F.trait([(19.6, y), (44.4, y)], 1.4, 'rayure')
    F.rect(21, 48, 43, 50, 'sweat:shade')
    boite_rouge(F, 26, 38)
    F.poly([(23.0, 27.6), (40.0, 27.6), (41.0, 31.0), (28.0, 32.0), (22.0, 31.0)], 'sweat')   # la capuche
    F.p('tete')
    tete(F, menton=30.0)
    # la tignasse brune ébouriffée (les cheveux dressés sur la tête)
    F.poly([(19.6, 19.0), (19.0, 12.0), (20.4, 6.0), (24.0, 7.6), (25.6, 2.6), (29.6, 6.0), (32.0, 1.6), (35.0, 5.6),
            (39.0, 3.0), (40.0, 7.6), (44.0, 7.0), (42.0, 12.0), (42.6, 15.0), (38.0, 13.0), (26.0, 14.4),
            (24.6, 18.6), (21.8, 21.4)], 'cheveux')
    F.trait([(24.6, 8.6), (29.6, 7.4)], .8, 'cheveux:hi')
    # LE CASQUE-MICRO : l'arceau, l'écouteur, la tige et le micro devant la bouche
    F.trait([(22.4, 12.0), (30.0, 6.4), (40.0, 8.0)], 1.4, 'acc')
    F.ell(23.0, 18.0, 2.8, 3.4, 'acc')
    F.trait([(23.6, 20.6), (27.4, 27.0), (30.0, 28.0)], .9, 'acc')
    F.motif(29, 27, ["BA", "AA"], C)
    F.motif(22, 17, ["z"], C)                                                      # la diode rouge
    # LA BOUCHE GRANDE OUVERTE (son visage par défaut : il crie)
    visage(F, 'cri', y=18)
    if visage_ == 'cri':
        F.motif(30, 22, ["rddddr", "rrrrrrr", "rrllllr", "rllllr", " rrrr"], C)
    else:
        F.motif(30, 23, ["rddddr", "rrlllr", " rrrr"], C)
    # ---- le bras lointain (avant), maigre
    F.p('bras_l_avant')
    capsule(F, (46.2, 41.6), (46.6, 46.6), 5.2, 'sweat')
    F.trait([(44.0, 44.0), (49.0, 44.0)], 1.2, 'rayure')
    F.ell(46.8, 49.2, 2.3, 2.4, 'peau')
    # ---- le bras proche, maigre
    F.p('bras_p_haut')
    capsule(F, (19.6, 33.0), (17.0, 41.6), 6.0, 'sweat')
    F.trait([(15.4, 37.0), (21.6, 37.6)], 1.2, 'rayure')
    F.p('bras_p_avant')
    capsule(F, (17.0, 41.6), (16.6, 46.6), 5.4, 'sweat')
    F.trait([(14.0, 44.0), (19.4, 44.0)], 1.2, 'rayure')
    F.ell(16.6, 49.2, 2.4, 2.4, 'peau')
    F.motif(15, 49, ["  k", " kk"], C, sur=('peau',))
    return F


# =========================================================================
# LE POMPEUR — blond baraqué, débardeur blanc, short rouge, bandeau
# =========================================================================
MAT_POMPE = dict(COMMUN, **{
    'debardeur': ton(('#ffffff', '#f2f4f8', '#c8ccd8', '#9096a6', '#4c5262'), seuils=(.2, .62, 9)),
    'short':   ton(rampe('#d8262c')),
    'basket':  ton(('#ffffff', '#eef1f6', '#c2c8d4', '#8c95a6', '#4a5262')),
    'peau':    ton(PEAU_HALEE, seuils=(.18, .62, 9)),
    'cheveux': ton(('#fff8c0', '#f2d060', '#c8a038', '#8a6a20', '#4a3410'), seuils=(.26, .6, 9)),
    'iris':    uni('#3a7ac8'),
    'acc':     ton(rampe('#e0262a'), separe=False),                                 # le bandeau
})


def dessin_pompe(visage_='normale', sans=()):
    F = Figure(MAT_POMPE, sans)
    F.p('bras_l_haut')
    membre_conique(F, (44.6, 32.6), (47.0, 41.6), 9.4, 7.4, 'peau')
    F.trait([(46.4, 34.6), (48.4, 39.0)], .8, 'peau:hi')
    jambes(F, 'short', 'basket', court=True, jx=.8)
    F.p('torse')
    # le buste en V, les pectoraux qui tendent le débardeur blanc
    F.poly([(15.0, 32.6), (20.0, 29.6), (27.0, 28.6), (37.0, 28.6), (44.6, 29.6), (49.0, 32.8), (46.0, 40.0),
            (42.6, 46.0), (42.6, 49.0), (21.4, 49.0), (21.4, 46.0), (18.0, 40.0)], 'peau')
    F.poly([(21.6, 31.0), (26.6, 30.0), (29.4, 33.6), (35.4, 33.6), (38.0, 30.0), (42.6, 31.0), (43.0, 38.0),
            (41.0, 46.0), (41.6, 49.0), (22.4, 49.0), (22.6, 46.0), (20.6, 38.0)], 'debardeur')
    F.trait([(24.0, 38.4), (31.6, 39.6)], .8, 'debardeur:shade')                   # le dessous des pectoraux
    F.trait([(33.0, 39.6), (40.0, 38.4)], .8, 'debardeur:shade')
    F.trait([(32.2, 40.0), (32.2, 47.0)], .6, 'debardeur:shade')
    boite_rouge(F, 34, 41)
    F.rect(21, 47, 43, 49, 'short')
    F.p('tete')
    tete(F, menton=28.8)
    F.poly([(26.0, 27.0), (36.6, 27.0), (35.0, 29.2), (28.0, 29.0)], 'peau')        # la mâchoire carrée
    # la coupe blonde courte, en brosse
    F.poly([(20.6, 19.0), (20.0, 12.6), (22.4, 8.0), (28.0, 6.0), (35.0, 6.0), (40.4, 8.4), (42.4, 13.0),
            (40.0, 12.4), (24.6, 13.0), (24.0, 18.0), (22.4, 21.0)], 'cheveux')
    for x in range(23, 41, 3):
        F.motif(x, 6 if 26 <= x <= 36 else 7, ["H"], C)
    # LE BANDEAU rouge, ses pans noués derrière
    F.poly([(20.2, 12.0), (42.0, 11.0), (42.4, 14.0), (20.6, 15.0)], 'acc')
    F.poly([(20.6, 12.6), (16.0, 13.0), (13.6, 17.0), (17.0, 15.6), (16.6, 19.0), (20.6, 15.0)], 'acc')
    visage(F, visage_, y=19)
    if visage_ == 'cri':
        F.motif(30, 24, ["rddddr", "rrrrrr", " rrrr"], C)
    else:
        F.motif(30, 25, ["rdddddr"], C)                                            # le sourire carnassier
    # ---- les bras ÉNORMES
    F.p('bras_l_avant')
    membre_conique(F, (47.0, 41.6), (47.2, 47.6), 7.6, 6.4, 'peau')
    F.ell(47.2, 50.0, 3.0, 2.8, 'peau')
    F.p('bras_p_haut')
    membre_conique(F, (18.8, 32.6), (16.0, 41.6), 10.4, 8.2, 'peau')
    F.ell(17.0, 36.4, 4.0, 3.4, 'peau')                                            # le biceps
    F.trait([(15.0, 34.6), (16.6, 38.6)], .9, 'peau:hi')
    F.p('bras_p_avant')
    membre_conique(F, (16.0, 41.6), (15.8, 47.6), 8.0, 6.6, 'peau')
    F.trait([(13.6, 43.0), (14.2, 47.0)], .8, 'peau:hi')
    F.ell(16.0, 50.2, 3.2, 3.0, 'peau')
    F.motif(14, 50, ["  kk", " kkk"], C, sur=('peau',))
    return F


class _Perso:
    def __init__(self, f, mat, visages, defaut='normale'):
        self.f, self.VISAGES, self.defaut = f, visages, defaut
        self.SQUELETTE, self.MAT = SQUELETTE, mat

    def rendu(self, visage='normale'):
        if visage == 'normale': visage = self.defaut
        return rendre(self.f(visage))

    def sans_bras(self):
        return rendre(self.f(self.defaut, sans=('bras_p_haut', 'bras_p_avant', 'bras_l_haut', 'bras_l_avant')))


MRFEAST = _Perso(dessin_feast, MAT_FEAST, ['cri'])
BATISSEUR = _Perso(dessin_bati, MAT_BATI, ['cri'])
HURLEUR = _Perso(dessin_hurle, MAT_HURLE, ['calme'], defaut='cri')
POMPEUR = _Perso(dessin_pompe, MAT_POMPE, ['cri'])

if __name__ == '__main__':
    import sys
    from hd_alphonse import planche_dessins
    d = []
    for P in (MRFEAST, BATISSEUR, HURLEUR, POMPEUR):
        d += [P.rendu('normale'), P.rendu(P.VISAGES[0])]
    print(planche_dessins(sys.argv[1] if len(sys.argv) > 1 else 'parodies.png', d, k=5))
