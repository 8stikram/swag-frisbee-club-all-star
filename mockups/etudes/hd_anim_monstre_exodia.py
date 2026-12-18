# -*- coding: utf-8 -*-
# LE CINQUIÈME ET DERNIER MONSTRE DE KAIBAGRID (18/12/2026) — chapitre 9.
# Création originale en parodie, le titan, fusion de quatre :
#   - EXODIA : le corps de géant musclé, la grande coiffe d'or en éventail,
#     les bracelets d'or aux poignets et aux chevilles, les CHAÎNES brisées
#     qui pendent ;
#   - le DRAGON BLANC AUX YEUX BLEUS ULTIME : TROIS têtes de dragon blanches
#     aux yeux bleus, sur trois longs cous (celle du milieu porte la coiffe) ;
#   - RATHALOS : les grandes ailes rouges à bouts noirs, griffe au coude ;
#   - ARCEUS : l'anneau d'or à joyaux qui tourne autour de la taille, le
#     ventre gris-blanc.
# ÉNORME : dessiné en 128 x 160 (repère 48 x 60), deux fois Léon, pixels de
# même taille que tout le monde.
# Deux visages (tête du milieu) : « normale » et « rugit ».
# Ses gestes :
#   - à l'attente les TROIS TÊTES se balancent chacune à son rythme, les
#     ailes battent lentement, les chaînes se balancent ;
#   - le lancer : un grand ABATTAGE du bras, les trois têtes qui plongent ;
#   - la charge : il ouvre les ailes, croise les bras chargés de chaînes, les
#     trois têtes dressées ;
#   - le dash : un bond lourd, porté par un battement d'ailes.
import sys, math
import hd_ch9_commun as K
from hd_formes import Dessin, ton, ellipse_pts, membre

MOI = sys.modules[__name__]
NOM_JS, SORTIE, CLE = 'MONSTRE_EXODIA_HD', 'monstre_exodia-hd-anim.donnees.js', 'monstre_exodia:128x160:normale'

# palette accordée (18/12) : ivoire et ocre dominants, l'or en second, le
# rouge de Rathalos et le bleu des yeux en accents ; ombres vers le brun chaud
BLANC = ('#fffcf2', '#f2ead6', '#d6c8a8', '#a4927a', '#3a2c22')    # l'ivoire des dragons
OR = ('#fff4b8', '#f0c848', '#c8982a', '#8c6218', '#34200a')
ROUGE = ('#ff9a78', '#cc3a28', '#a0261e', '#6e1614', '#280604')
NOIR = ('#6a4a44', '#3a201e', '#2c1616', '#1e0e0e', '#0a0404')     # les bouts d'ailes, brun-noir chaud
BLEU = ('#e0f8ff', '#3ab4ff', '#1a84e0', '#0e56a8', '#041a40')
FER = ('#f0dcc0', '#a08a70', '#7c6650', '#564432', '#1c140c')      # les chaînes, bronze sombre
PEAU = ('#ffdca8', '#d8945a', '#b0703e', '#7c4a28', '#2e160a')     # la peau ocre d'Exodia

MAT = {
    'aile': ton(*ROUGE, seuils=(.24, .56, .84), groupe='aile', poids=(.4, .6)),
    'aile2': ton(*ROUGE, seuils=(.2, .5, .8), groupe='aile2', poids=(.4, .6)),
    'bout': ton(*NOIR, seuils=(.3, .6, .86), separe=False),
    'os': ton(*NOIR, seuils=(.3, .6, .86), groupe='os'),
    'couL': ton(*BLANC, seuils=(.24, .56, .86), groupe='couL'),
    'deltoB': ton(*PEAU, seuils=(.24, .56, .86), groupe='brasB'),
    'brasB': ton(*PEAU, seuils=(.26, .56, .86), groupe='brasB'),
    'avantB': ton(*PEAU, seuils=(.26, .56, .86), groupe='brasB'),
    'cuisseB': ton(*PEAU, seuils=(.24, .54, .86), groupe='jambeB'),
    'molletB': ton(*PEAU, seuils=(.26, .56, .86), groupe='jambeB'),
    'piedB': ton(*PEAU, seuils=(.3, .6, .86), groupe='jambeB'),
    'cuisseA': ton(*PEAU, seuils=(.22, .52, .84), groupe='jambeA'),
    'molletA': ton(*PEAU, seuils=(.24, .54, .84), groupe='jambeA'),
    'piedA': ton(*PEAU, seuils=(.28, .58, .86), groupe='jambeA'),
    'corps': ton(*PEAU, seuils=(.22, .52, .84), groupe='corps'),
    'pecA': ton(*PEAU, seuils=(.2, .5, .82), groupe='corps'),
    'pecB': ton(*PEAU, seuils=(.24, .54, .84), groupe='corps'),
    'ventre': ton(*BLANC, seuils=(.26, .56, .86), groupe='ventre'),
    'couM': ton(*BLANC, seuils=(.24, .56, .86), groupe='couM'),
    'or': ton(*OR, seuils=(.26, .58, .86), groupe='or'),
    'orL': ton(*OR, seuils=(.3, .6, .86), separe=False),
    'gemme': ton(*BLEU, separe=False),
    'fer': ton(*FER, seuils=(.3, .6, .86), separe=False),
    'tete': ton(*BLANC, seuils=(.22, .56, .84), groupe='tete'),
    'couP': ton(*BLANC, seuils=(.24, .56, .84), groupe='couP'),
    'oeil': ton(*BLEU, separe=False),
    'gueule': ton(ROUGE[3], ROUGE[4], ROUGE[4], ROUGE[4], '#000000', separe=False),
    'deltoA': ton(*PEAU, seuils=(.2, .5, .84), groupe='brasA'),
    'brasA': ton(*PEAU, seuils=(.22, .52, .84), groupe='brasA'),
    'avantA': ton(*PEAU, seuils=(.22, .52, .84), groupe='brasA'),
}
POSES = {'normale': dict(visage='normale'), 'rugit': dict(visage='rugit')}

BRAS = {'B': [(27.6, 25.0), (31.6, 31.4), (32.6, 37.6)],
        'A': [(17.0, 25.4), (13.0, 32.0), (14.0, 38.4)]}
JAMBE = {'B': [(25.0, 41.0), (27.0, 49.6), (27.0, 56.6)],
         'A': [(19.0, 41.0), (18.0, 49.6), (17.4, 56.6)]}


def tete_dragon(D, cx, cy, m, v='normale', k=None, oeil=None):
    """Une tête de dragon blanc : le crâne, le long museau, les cornes en
    arrière, l'œil bleu (bloc en pixels du 128)."""
    D.poly([(cx - 1.4, cy - 1.8), (cx - 6.0, cy - 4.4), (cx - 2.4, cy - 1.0)], m)            # les cornes
    D.poly([(cx - 2.0, cy - .6), (cx - 6.4, cy - 1.0), (cx - 2.4, cy + .8)], m)
    D.poly(ellipse_pts(cx, cy, 3.2, 2.6), m)
    if v == 'rugit':
        D.poly([(cx + 1.0, cy - 2.0), (cx + 7.0, cy - 1.2), (cx + 7.2, cy + .2), (cx + 1.4, cy + .6)], m)
        D.poly([(cx + 1.4, cy + .6), (cx + 7.0, cy + .4), (cx + 6.4, cy + 3.6), (cx + 1.4, cy + 2.6)], 'gueule')
        D.poly([(cx + 1.0, cy + 2.2), (cx + 6.4, cy + 3.4), (cx + 5.8, cy + 4.6), (cx + .8, cy + 3.4)], m)
    else:
        D.poly([(cx + 1.0, cy - 2.0), (cx + 7.0, cy - 1.0), (cx + 7.2, cy + .8), (cx + 1.2, cy + 2.2)], m)
        D.trait([(cx + 2.0, cy + 1.0), (cx + 6.8, cy + .4)], .3, m + ':deep')
    D.poly(ellipse_pts(cx - .8, cy - 1.2, 1.4, .7), m + ':hi')
    if oeil:
        D.motif(128, oeil[0], oeil[1], ["kkkk", " ooO", " ooo"], {'k': m + ':deep', 'o': 'oeil', 'O': 'oeil:hi'})


def chaine(D, pts):
    """Une chaîne brisée : des maillons alternés."""
    D.trait(list(pts), .5, 'fer:shade')
    for i, (x, y) in enumerate(pts):
        if i % 2: D.trait([(x - .7, y), (x + .7, y)], .9, 'fer')
        else: D.poly(ellipse_pts(x, y, .8, 1.0, 10), 'fer')
        D.px(128, [(round(x * 128 / 48) - 1, round(y * 128 / 48) - 1, 'fer:hi')])


def aile(D, racine, coude, poignet, doigts):
    """Une aile de Rathalos : la membrane en panneaux entre les doigts (bord
    de fuite creusé), les os par-dessus, la griffe au poignet, les bouts
    sombres."""
    pts = [coude] + list(doigts)
    corps_ = (racine[0] + (doigts[-1][0] - racine[0]) * .3, racine[1] + 7.0)
    for i in range(len(doigts) - 1):                                                       # les panneaux
        a_, b_ = doigts[i], doigts[i + 1]
        m = ((a_[0] + b_[0]) / 2 * .78 + poignet[0] * .22, (a_[1] + b_[1]) / 2 * .78 + poignet[1] * .22)
        D.poly([poignet, a_, m, b_], 'aile' if i % 2 else 'aile2')
    m = ((doigts[-1][0] + corps_[0]) / 2 * .8 + coude[0] * .2, (doigts[-1][1] + corps_[1]) / 2 * .8 + coude[1] * .2)
    D.poly([racine, coude, poignet, doigts[-1], m, corps_], 'aile')
    for (x, y) in doigts[:2]:                                                              # les bouts sombres
        dx, dy = x - poignet[0], y - poignet[1]
        D.poly([(x, y), (x - dx * .22 + dy * .08, y - dy * .22 - dx * .08), (x - dx * .22 - dy * .08, y - dy * .22 + dx * .08)],
               'bout')
    K.fuseau(D, [(racine[0], racine[1], 2.8), (coude[0], coude[1], 2.2), (poignet[0], poignet[1], 1.8)], 'os')
    for (x, y) in doigts:
        K.fuseau(D, [(poignet[0], poignet[1], 1.4), (x, y, .4)], 'os', bout_rond=False)
    D.poly([poignet, (poignet[0] + .6, poignet[1] - 3.0), (poignet[0] + 1.4, poignet[1] - .2)], 'orL')  # la griffe


def bras_titan(D, pts, delto, haut, avant, sens=1):
    """Le bras de titan : l'épaule ronde, le gros biceps, l'avant-bras qui
    s'élargit sous le coude, le bracelet d'or, le poing."""
    (ex, ey), (cx_, cy_), (mx, my) = pts
    D.poly(K.ovale(ex, ey + .4, 3.8, 3.4), delto)
    K.fuseau(D, [(ex, ey, 5.4), ((ex + cx_) / 2, (ey + cy_) / 2, 5.2), (cx_, cy_, 4.2)], haut)
    K.fuseau(D, [(cx_, cy_, 4.2), (cx_ + (mx - cx_) * .4, cy_ + (my - cy_) * .4, 4.8), (mx, my, 3.6)], avant)
    D.poly(K.ovale(ex - .8, ey - .4, 1.8, 1.2, -20), delto + ':hi')
    D.poly(K.ovale((ex + cx_) / 2 - .6, (ey + cy_) / 2 - .4, 1.4, 2.0, -30), haut + ':hi')
    by = cy_ + (my - cy_) * .7
    bx = cx_ + (mx - cx_) * .7
    D.poly(K.ovale(bx, by, 2.8, 1.5), 'orL')                                               # le bracelet d'or
    D.trait([(bx - 2.4, by + .5), (bx + 2.4, by + .5)], .4, 'orL:deep')
    D.poly(K.ovale(mx + .2, my + 1.6, 2.8, 2.5), avant)                                    # le poing
    for d in (-1.2, 0, 1.2):
        D.trait([(mx + d + .6 * sens, my + .8), (mx + d + .8 * sens, my + 3.2)], .35, avant + ':deep')
    return bx, by


def jambe_titan(D, pts, cuisse, mollet, pied, x_pied):
    (hx, hy), (gx, gy), (cx_, cy_) = pts
    K.fuseau(D, [(hx + .4, hy - .6, 7.2), ((hx + gx) / 2, (hy + gy) / 2, 6.6), (gx, gy, 4.8)], cuisse)
    D.poly(K.ovale(hx - .8, hy + 2.4, 2.0, 3.0, -10), cuisse + ':hi')
    K.fuseau(D, [(gx, gy, 4.6), (gx + (cx_ - gx) * .35 - .3, gy + (cy_ - gy) * .35, 5.2), (cx_, cy_, 3.6)], mollet)
    D.poly(K.ovale(gx, gy + .2, 2.4, 1.8), mollet)                                         # le genou
    D.poly(K.ovale(gx - .6, gy - .4, 1.0, .7), mollet + ':hi')
    D.poly(K.ovale(cx_, cy_ - 1.4, 2.8, 1.0), 'orL')                                        # l'anneau de cheville
    D.poly([(cx_ - 3.0, cy_ - .6), (cx_ + 3.4, cy_ - .6), (x_pied + 3.6, 59.0), (x_pied + 3.4, 60.0),
            (cx_ - 3.6, 60.0), (cx_ - 3.6, 58.4)], pied)
    for x in (x_pied, x_pied + 2.0, x_pied + 3.8):
        D.poly([(x - .6, 59.8), (x + .4, 58.6), (x + 1.2, 60.0)], 'orL')                    # les griffes


def formes(nom='normale'):
    v = POSES[nom]['visage']
    D = Dessin(MAT)

    # les deux grandes ailes de Rathalos
    D.calque('Ailes', 'Ailes')
    aile(D, (18.0, 23.0), (12.4, 14.4), (6.4, 8.0), [(1.2, 2.6), (.8, 13.0), (2.0, 22.4), (7.0, 29.4)])
    aile(D, (29.0, 22.4), (35.0, 13.0), (40.0, 6.6), [(44.6, 1.8), (45.0, 10.4), (44.0, 18.4), (38.4, 25.0)])

    # la tête de derrière, haut à gauche, sur son long cou
    D.calque('Cou loin', 'Cou loin')
    K.fuseau(D, [(19.0, 24.0, 5.4), (16.0, 17.0, 4.2), (14.4, 11.0, 3.4), (14.0, 8.6, 3.2)], 'couL')
    D.trait([(17.8, 22.0), (15.6, 15.2), (15.4, 11.0)], .4, 'couL:shade')
    tete_dragon(D, 14.4, 7.4, 'couL', oeil=(38, 15))

    D.calque('Bras lointain', 'Bras lointain')
    bx, by = bras_titan(D, BRAS['B'], 'deltoB', 'brasB', 'avantB')
    chaine(D, [(bx + 1.8, by + 1.2), (bx + 2.6, by + 2.8), (bx + 3.0, by + 4.6), (bx + 3.2, by + 6.4)])

    D.calque('Jambe lointaine', 'Jambe lointaine')
    jambe_titan(D, JAMBE['B'], 'cuisseB', 'molletB', 'piedB', 30.0)
    D.calque('Jambe proche', 'Jambe proche')
    jambe_titan(D, JAMBE['A'], 'cuisseA', 'molletA', 'piedA', 20.4)
    chaine(D, [(14.6, 55.4), (13.2, 56.4), (12.2, 57.8), (11.6, 59.2)])

    # le torse de titan : les trapèzes, les pectoraux, le ventre d'ivoire
    # d'Arceus, l'emblème d'or, l'anneau à joyaux autour de la taille
    D.calque('Corps', 'Corps')
    anneau = ellipse_pts(23.0, 38.2, 13.4, 3.4, 40)
    D.trait([p for p in anneau if p[1] <= 38.2], 1.8, 'or')                                  # l'arc de derrière
    D.poly([(13.4, 23.6), (17.0, 21.4), (28.6, 21.0), (32.4, 23.2), (31.8, 30.0), (29.4, 36.0), (28.4, 42.4),
            (17.4, 42.4), (16.4, 36.0), (14.2, 30.0)], 'corps')
    D.poly(K.ovale(19.6, 27.6, 4.8, 3.4, -6), 'pecA')
    D.poly(K.ovale(27.0, 27.4, 4.4, 3.2, 6), 'pecB')
    D.trait([(15.6, 30.4), (19.6, 31.2), (23.0, 30.2)], .4, 'corps:deep')                 # le bas des pectoraux
    D.trait([(23.4, 30.2), (27.2, 30.8), (30.6, 29.6)], .4, 'corps:deep')
    D.poly([(19.0, 31.8), (27.4, 31.6), (26.6, 41.8), (19.6, 42.0)], 'ventre')              # le ventre d'Arceus
    for y in (34.2, 36.6, 39.0):
        D.trait([(19.4, y), (26.8, y - .2)], .4, 'ventre:shade')
    D.trait([(23.1, 32.0), (23.0, 41.6)], .35, 'ventre:shade')
    D.poly([(20.4, 23.6), (26.0, 23.6), (23.2, 28.6)], 'or')                                # l'emblème
    D.poly(ellipse_pts(23.2, 25.2, 1.2, 1.2, 12), 'gemme')
    D.trait([p for p in anneau if p[1] >= 38.2], 1.8, 'or')                                  # l'arc de devant
    for (x, y) in ((10.0, 39.2), (17.0, 41.2), (29.0, 41.2), (36.0, 39.2)):
        D.poly(ellipse_pts(x, y, 1.2, 1.0, 12), 'gemme')
    # le cou du milieu, épais à la base
    K.fuseau(D, [(22.8, 24.4, 6.0), (23.6, 19.0, 4.6), (25.6, 14.4, 3.6), (26.8, 12.0, 3.4)], 'couM')
    D.trait([(24.6, 22.6), (25.0, 18.0), (26.6, 14.6)], .4, 'couM:shade')

    # la tête du milieu, coiffée de l'éventail d'or d'Exodia
    D.calque('Tête', 'Tête')
    cx, cy = 28.0, 10.6
    for i in range(6):
        a = math.radians(-175 + i * 26)
        D.poly([(cx - 1.2, cy - .6), (cx - 1.2 + 8.0 * math.cos(a - .12), cy - .6 + 8.0 * math.sin(a - .12)),
                (cx - 1.2 + 8.6 * math.cos(a + .1), cy - .6 + 8.6 * math.sin(a + .1))], 'or')
    D.poly(ellipse_pts(cx - 1.2, cy - .6, 4.6, 3.6), 'or')
    tete_dragon(D, cx, cy, 'tete', v)
    D.trait([(cx - 3.0, cy - 2.6), (cx + 1.6, cy - 2.6)], .8, 'orL')                         # le bandeau
    D.poly(ellipse_pts(cx - .6, cy - 2.6, .6, .6, 10), 'gemme')
    k = {'k': 'tete:deep', 'o': 'oeil', 'O': 'oeil:hi', 'w': 'blanc'}
    D.motif(128, 76, 27, ["kkkkk", " oooO", " oooo", "  oo"], k)
    if v == 'rugit':
        D.motif(128, 79, 30, ["        ", " o o o o"], {'o': 'oeil:hi'})

    # la tête de devant, plus bas à droite
    D.calque('Cou pres', 'Cou pres')
    K.fuseau(D, [(26.4, 27.0, 5.6), (31.6, 24.0, 4.4), (34.6, 20.8, 3.6), (35.6, 19.4, 3.4)], 'couP')
    D.trait([(28.0, 27.6), (32.4, 25.2), (35.0, 21.8)], .4, 'couP:shade')
    tete_dragon(D, 36.4, 18.4, 'couP', oeil=(100, 44))

    D.calque('Bras proche', 'Bras proche')
    bx, by = bras_titan(D, BRAS['A'], 'deltoA', 'brasA', 'avantA', -1)
    chaine(D, [(bx - 2.2, by + 1.2), (bx - 3.0, by + 3.0), (bx - 3.6, by + 4.8), (bx - 3.8, by + 6.6), (bx - 3.6, by + 8.4)])
    return D


K.monter(MOI, base=(128, 160),
         parties=['Ailes', 'Cou loin', 'Bras lointain', 'Jambe lointaine', 'Jambe proche', 'Corps', 'Tête',
                  'Cou pres', 'Bras proche'],
         visages=('rugit',), bras=BRAS, jambes=JAMBE, genou=49.6, racine=(22.6, 41.0), tete=(23.6, 20.0),
         fond=[('ailes', 'torse', (23.0, 23.0), 'Ailes'), ('cou_l', 'torse', (19.0, 23.0), 'Cou loin')],
         milieu=[('cou_p', 'torse', (27.0, 26.0), 'Cou pres')],
         peindre=(('Corps', 'torse'), ('Jambe proche', 'cuisse_p'), ('Jambe lointaine', 'cuisse_l')), redresser=0)
P, bras, RL, RP, REPOS = MOI.P, MOI.bras, MOI.RL, MOI.RP, MOI.REPOS
FANTOME = {'couleur': '#f2c43a', 'force': .8, 'opacite': .4}


def cache_permis(nom, dev):
    if nom in ('ailes', 'cou_l', 'cou_p'): return False
    if nom in ('torse', 'tete') and dev.startswith('bras_p'): return False
    if nom.startswith(('cuisse', 'tibia')) and dev in ('torse', 'bras_p_avant', 'bras_p_haut'): return False
    return True


def vivant(nom, t):
    if nom.startswith('course'): return {'ailes': 6 * math.sin(4 * math.pi * t)}
    if nom in ('dash', 'plongeon', 'dash_arriere'): return {'ailes': -10}
    return {}


def trois_tetes(i):
    """Image i (sur 8) : les trois têtes se balancent chacune à son rythme,
    les ailes battent lentement, le titan respire."""
    t = i / 8
    s = math.sin(2 * math.pi * t)
    return P({'cou_l': 6 * math.sin(2 * math.pi * (t + .33)), 'tete': -4 * s, 'cou_p': 6 * math.sin(2 * math.pi * (t + .66)),
              'ailes': -4 + 5 * math.sin(2 * math.pi * (t - .15)), 'torse': 1.5 * s},
             bras('l', RL[0] + 4 * s, RL[1] + 6 * s), bras('p', RP[0] - 4 * s, RP[1] - 6 * s),
             sy=1 + .012 * s, y=-.3 * s)


ATTENTE = [(i / 8, trois_tetes(i)) for i in range(8)]
LANCER = [
    (0, P({'torse': -10, 'tete': -10, 'cou_l': -12, 'cou_p': -8, 'ailes': -12, 'cuisse_p': 10, 'cuisse_l': -8},
          bras('l', 170, 100, -10), bras('p', -110, -150, -10), rot=-4, x=-2)),
    (.3, P({'torse': 12, 'tete': 14, 'cou_l': 16, 'cou_p': 18, 'ailes': 8, 'cuisse_p': -16, 'cuisse_l': 14},
           bras('l', 150, 130, 12), bras('p', 0, -6, 12), rot=5, x=3)),
    (.62, P({'torse': 8, 'tete': 10, 'cou_l': 10, 'cou_p': 12, 'ailes': 4, 'cuisse_p': -12, 'cuisse_l': 10},
            bras('l', 140, 120, 8), bras('p', 10, 4, 8), rot=3, x=2)),
    (1, P({}, *REPOS)),
]
CHARGE = [
    (0, P({}, *REPOS)),
    (1, P({'torse': -4, 'tete': -12, 'cou_l': -14, 'cou_p': -10, 'ailes': -18, 'cuisse_p': -8, 'tibia_p': 14,
           'cuisse_l': 10, 'tibia_l': 10},
          bras('l', -20, 160, -4), bras('p', 20, 200, -4), y=2, sx=1.03, sy=.97)),
]
DASH = [
    (0, P({'torse': 6, 'ailes': -16, 'cuisse_p': -10, 'tibia_p': 20, 'cuisse_l': 8, 'tibia_l': 16},
          bras('l', 100, 80), bras('p', 80, 60), y=2, sx=1.04, sy=.96)),
    (.25, P({'torse': 14, 'tete': 8, 'cou_l': 8, 'cou_p': 10, 'ailes': 16, 'cuisse_p': -30, 'tibia_p': 30,
             'cuisse_l': 24, 'tibia_l': 20}, bras('l', 140, 140, 14), bras('p', 40, 40, 14), rot=8, x=5, y=-3)),
    (.6, P({'torse': 12, 'tete': 6, 'cou_l': 6, 'cou_p': 8, 'ailes': -10, 'cuisse_p': -24, 'tibia_p': 26,
            'cuisse_l': 20, 'tibia_l': 18}, bras('l', 136, 136, 12), bras('p', 44, 44, 12), rot=7, x=5, y=-1)),
    (1, P({'torse': 3}, *REPOS, x=2)),
]
K.finir(MOI, ATTENTE, LANCER, CHARGE, DASH, tenir=bras('l', 40, 0), jambes=.7, vivant=vivant, course_rot=5,
        tetes={'attente': [(0, 'normale')], 'lancer': [(0, 'rugit'), (.7, 'normale')], 'charge': [(.3, 'rugit')],
               'dash': [(0, 'rugit')]})
