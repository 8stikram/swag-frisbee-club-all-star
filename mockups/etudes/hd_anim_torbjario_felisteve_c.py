# -*- coding: utf-8 -*-
# TORBJARIO FÉLISTEVE HD — PROPOSITION C « le marteau sauteur » (18/12/2026).
# Chapitre 9, le charpentier de l'Hydre d'Umbra (salle : l'atelier). APERÇU
# SEULEMENT : pas enregistré dans persos-hd.js, pas exporté. Création
# originale en parodie, aucun sprite recopié :
#   - FÉLIX FIX-IT JR. d'abord : la grosse tête ronde de gentil réparateur,
#     les grands yeux, les joues roses, la casquette BLEUE, la ceinture à
#     outils, l'ÉNORME MARTEAU DORÉ, tête au sol, comme une canne ;
#   - MARIO : le gros nez rond, la moustache brune, la chemise rouge, les
#     gants blancs, la salopette en jean ; il saute partout ;
#   - TORBJÖRN : deux NATTES rousses baguées d'or qui pendent des joues, et
#     sa TOURELLE portée en sac à dos (elle surveille ses arrières, l'œil
#     violet d'Umbra) ;
#   - STEVE : la pioche en diamant glissée dans la ceinture, un bloc de
#     terre-herbe accroché à la hanche.
# Couleurs d'Umbra : l'œil violet de la tourelle, le bouton violet de la
# casquette.
# Parti pris : une silhouette HAUTE et ÉLANCÉE, grosse tête, longues jambes
# à ressort, la tourelle qui dépasse au-dessus de l'épaule ; palette
# rouge-bleu vive, or, roux.
# Dessiné en 96 x 120 (repère 48 x 60, sol en y = 60).
# Trois visages : « normale » (grand sourire), « crie » (« wahou ! ») et
# « plisse » (les yeux fermés de joie).
# Ses gestes :
#   - à l'attente il REBONDIT sur la pointe des pieds, le poing sur la
#     hanche, le marteau qui tapote le sol en mesure ;
#   - le lancer : un grand COUP DE GOLF au marteau, de derrière vers l'avant ;
#   - la charge : il s'ACCROUPIT très bas pour le super-saut, le marteau
#     brandi ;
#   - le dash : un SAUT de plombier, le poing levé, les genoux repliés.
import sys, math
import hd_anim_commun as C
import hd_bestiaire as B
from hd_formes import Dessin, ton, ellipse_pts, membre, rendre, rotation

MOI = sys.modules[__name__]

CASQ = ('#c4eaff', '#2e9ae8', '#1e74c0', '#104a86', '#041c38')
JEAN = ('#b4c8ff', '#4a64c8', '#34489e', '#222e6a', '#0a0e2c')
ROUGE = ('#ff9a8a', '#e8323a', '#b81e2e', '#78101e', '#2c040c')
PEAU = ('#fff0dc', '#ffc9a0', '#e89e74', '#b46a48', '#4a2214')
ROUX = ('#ffd08a', '#f08a2a', '#c8601a', '#8a3a0e', '#341204')
BRUN = ('#c8946a', '#7a4a26', '#5c3418', '#3c200c', '#160a02')
OR = ('#fff4a4', '#ffd23a', '#e2a418', '#a8700c', '#4a2c04')
ACIER = ('#f0f2f8', '#a4aabc', '#7c8298', '#525870', '#1c1e2c')
BLANC = ('#ffffff', '#f4f1f8', '#d8d1e2', '#aa9ebe', '#463a5a')
CYAN = ('#d4fffc', '#3ed4d0', '#20a8aa', '#127274', '#06302e')
VIOLET = ('#f0dcff', '#c07cff', '#8c44e0', '#5a20a8', '#1e0a3c')
VERT = ('#c8f4a0', '#5cb83a', '#3e8a26', '#286016', '#0c2206')

MAT = {
    'tourelle': ton(*ACIER, seuils=(.26, .56, .84), groupe='tourelle'),
    'canon': ton(*ACIER, seuils=(.3, .6, .86), groupe='tourelle'),
    'brasB': ton(*ROUGE, seuils=(.3, .6, .86), groupe='brasB'),
    'gantB': ton(*BLANC, seuils=(.3, .62, .88), groupe='gantB'),
    'jambeB': ton(*JEAN, seuils=(.3, .6, .86), groupe='jambeB'),
    'botteB': ton(*BRUN, seuils=(.3, .62, .88), groupe='botteB'),
    'jambeA': ton(*JEAN, seuils=(.28, .58, .86), groupe='jambeA'),
    'botteA': ton(*BRUN, seuils=(.3, .62, .88), groupe='botteA'),
    'chemise': ton(*ROUGE, seuils=(.22, .56, .84), groupe='chemise'),
    'salopette': ton(*JEAN, seuils=(.22, .56, .84), groupe='salopette'),
    'ceinture': ton(*BRUN, seuils=(.3, .6, .86), groupe='ceinture'),
    'or': ton(*OR, separe=False),
    'diamant': ton(*CYAN, separe=False),
    'herbe': ton(*VERT, separe=False),
    'terre': ton(*BRUN, separe=False),
    'tete': ton(*PEAU, seuils=(.2, .56, .84), groupe='tete'),
    'nez': ton(*PEAU, seuils=(.3, .6, .86), groupe='nez'),
    'joue': ton('#ffd0d0', '#ff9a9a', '#f07a80', '#c85060', '#5a1020', separe=False),
    'natte': ton(*ROUX, seuils=(.26, .56, .84), groupe='natte'),
    'moustache': ton(*BRUN, seuils=(.26, .6, .86), groupe='moustache'),
    'casquette': ton(*CASQ, seuils=(.24, .56, .84), groupe='casquette'),
    'violet': ton(*VIOLET, separe=False),
    'blanc': ton('#ffffff', '#ffffff', BLANC[1], BLANC[2], BLANC[4], separe=False),
    'oeil': ton('#4a4458', '#0c0a12', '#0c0a12', '#0c0a12', '#000000', separe=False),
    'gueule': ton(ROUGE[3], ROUGE[4], ROUGE[4], ROUGE[4], '#000000', separe=False),
    'langue': ton(*ROUGE, separe=False),
    'manche': ton(*BRUN, seuils=(.3, .6, .86), groupe='marteau'),
    'marteau': ton(*OR, seuils=(.26, .56, .84), groupe='marteau'),
    'brasA': ton(*ROUGE, seuils=(.28, .6, .86), groupe='brasA'),
    'gantA': ton(*BLANC, seuils=(.28, .6, .88), groupe='gantA'),
}

POSES = {'normale': dict(visage='normale'), 'crie': dict(visage='crie'), 'plisse': dict(visage='plisse')}

BRAS = {'B': [(30.0, 28.4), (34.0, 33.2), (31.4, 37.6)],
        'A': [(19.4, 28.6), (16.4, 34.0), (17.6, 39.4)]}
JAMBE = {'B': [(27.2, 41.6), (28.0, 49.4), (28.4, 55.2)],
         'A': [(21.8, 41.8), (21.0, 49.6), (20.6, 55.4)]}
TETE = (25.6, 16.2)


def botte(D, x, y, m):
    D.poly(ellipse_pts(x + 2.2, y - .8, 4.8, 3.2), m)
    D.rect(x - 2.6, y + .8, x + 7.0, y + 2.4, m + ':deep')
    D.poly(ellipse_pts(x + 3.6, y - 2.2, 1.6, .9), m + ':hi')


def gant(D, x, y, m, k=1.0):
    D.poly(ellipse_pts(x, y, 2.4 * k, 2.3 * k), m)
    D.rect(x - 2.4 * k, y - 3.2 * k, x + 2.4 * k, y - 1.8 * k, m)
    D.trait([(x - 2.4 * k, y - 1.8 * k), (x + 2.4 * k, y - 1.8 * k)], .35, m + ':shade')
    D.poly(ellipse_pts(x - .8, y - .6, .8, .6, 8), m + ':hi')


def visage(D, v):
    cx, cy = TETE
    k = {'k': 'oeil', 'w': 'blanc', 'r': 'gueule', 't': 'blanc', 'l': 'langue', 'b': 'moustache:base'}
    ex, ey = int((cx + 1.8) * 2), int((cy - 2.4) * 2)
    fx, fy = int((cx + 5.8) * 2), int((cy - 2.6) * 2)
    # les sourcils bruns
    D.motif(96, ex - 2, ey - 5, [" bbb ", "b   b"] if v != 'crie' else ["  bbb", " b   "], k)
    D.motif(96, fx - 1, fy - 5, [" bb ", "b  b"] if v != 'crie' else ["  bb", " b  "], k)
    if v == 'plisse':
        D.motif(96, ex - 2, ey + 1, ["k   k", " kkk "], k)
        D.motif(96, fx - 1, fy + 1, ["k  k", " kk "], k)
    else:
        # les grands yeux de Félix : blancs, la pupille noire vers l'avant
        D.motif(96, ex - 3, ey - 3, [" wwww ", "wwwwkk", "wwwkkk", "wwwkkk", "wwwkkk", "wwwwkk", " wwww "], k)
        D.motif(96, fx - 1, fy - 3, [" www ", "wwwkk", "wwkkk", "wwkkk", "wwkkk", "wwwkk", " www "], k)
    bx, by = int((cx + 2.0) * 2), int((cy + 4.8) * 2)
    if v == 'crie':
        D.motif(96, bx, by, ["rttttttr", "rrrrrrrr", "rrrllrrr", " rrllrr ", "  rrrr  "], k)
    elif v == 'plisse':
        D.motif(96, bx, by, ["rttttttr", " rrrrrr ", "  rrrr  "], k)
    else:
        D.motif(96, bx, by, ["rttttttr", " rrrrrr "], k)


def formes(nom='normale'):
    v = POSES[nom]['visage']
    D = Dessin(MAT)

    # ---- la tourelle de Torbjörn, portée en sac à dos, qui surveille derrière
    D.calque('Dos', 'Dos')
    D.trait([(20.0, 28.6), (17.6, 33.0)], .8, 'ceinture')                               # la sangle
    D.poly([(11.6, 28.6), (20.0, 28.2), (20.4, 39.6), (12.2, 40.0)], 'tourelle')        # le bâti du sac
    D.trait([(12.0, 34.0), (20.2, 33.8)], .5, 'tourelle:deep')
    D.rect(13.6, 30.0, 15.0, 31.0, 'or')                                                 # les rivets
    D.rect(17.2, 30.0, 18.6, 31.0, 'or')
    D.trait([(15.6, 28.6), (15.2, 26.4)], 1.6, 'canon')                                  # le pivot
    D.poly(ellipse_pts(15.0, 24.4, 5.0, 3.4, 28), 'tourelle')                            # la tête de tourelle
    D.trait([(10.6, 23.6), (3.8, 23.4)], 2.2, 'canon')                                   # le double canon, vers l'arrière
    D.trait([(10.6, 26.0), (5.0, 26.0)], 1.2, 'canon')
    D.rect(3.0, 22.0, 4.4, 25.0, 'canon:deep')
    D.poly(ellipse_pts(12.0, 24.2, 1.6, 1.5, 12), 'violet')                              # l'œil d'Umbra
    D.poly(ellipse_pts(11.6, 23.8, .5, .5, 6), 'violet:hi')
    D.poly(ellipse_pts(15.6, 22.0, 2.0, .7), 'tourelle:hi')
    D.trait([(17.6, 21.4), (19.0, 18.4)], .4, 'canon:deep')                              # l'antenne
    D.poly(ellipse_pts(19.0, 18.2, .5, .5, 6), 'violet')

    D.calque('Bras lointain', 'Bras lointain')
    membre(D, BRAS['B'], (3.6, 3.2), 'brasB')
    gant(D, 31.0, 39.0, 'gantB', .9)

    D.calque('Jambe lointaine', 'Jambe lointaine')
    membre(D, JAMBE['B'], (3.6, 3.2), 'jambeB')
    botte(D, 28.4, 57.0, 'botteB')
    D.calque('Jambe proche', 'Jambe proche')
    membre(D, JAMBE['A'], (4.0, 3.4), 'jambeA')
    botte(D, 20.6, 57.2, 'botteA')

    # ---- le buste : chemise rouge, salopette en jean, ceinture à outils
    D.calque('Corps', 'Corps')
    D.rect(23.6, 22.4, 27.6, 27.6, 'tete:shade')                                          # le cou
    D.poly([(19.0, 27.4), (31.4, 27.2), (32.0, 39.0), (18.4, 39.2)], 'chemise')
    D.poly([(19.6, 32.6), (31.0, 32.4), (31.8, 42.4), (19.0, 42.6)], 'salopette')
    D.trait([(20.4, 32.8), (20.6, 27.4)], 1.3, 'salopette')
    D.trait([(29.8, 32.6), (29.6, 27.2)], 1.2, 'salopette')
    for x in (20.6, 29.6):
        D.poly(ellipse_pts(x, 33.4, .9, .9, 10), 'or')
    D.trait([(18.6, 39.0), (32.0, 38.8)], 1.8, 'ceinture')
    D.rect(24.0, 38.0, 26.2, 39.8, 'or')
    D.rect(19.4, 39.4, 22.4, 42.6, 'ceinture:shade')                                      # la sacoche
    D.trait([(19.4, 39.6), (22.4, 39.6)], .4, 'ceinture:hi')
    # la pioche en diamant de Steve, glissée dans la ceinture
    D.trait([(28.0, 36.0), (31.4, 44.0)], .9, 'manche')
    D.poly([(26.2, 37.6), (27.6, 35.4), (30.0, 34.6), (32.0, 35.2), (29.6, 35.8), (27.8, 37.0)], 'diamant')
    D.trait([(27.8, 35.6), (29.8, 35.0)], .4, 'diamant:hi')
    # le bloc de terre-herbe accroché à la hanche
    D.rect(31.0, 39.6, 34.4, 43.0, 'terre:base')
    D.rect(31.0, 39.6, 34.4, 40.6, 'herbe:base')
    D.rect(31.0, 40.6, 31.8, 41.4, 'herbe:shade')
    D.rect(33.0, 40.6, 33.6, 41.2, 'herbe:shade')
    D.rect(32.0, 41.8, 32.6, 42.4, 'terre:shade')
    D.trait([(22.6, 28.0), (28.0, 27.8)], .5, 'chemise:hi')

    # ---- la grosse tête ronde, la casquette, les nattes
    D.calque('Tête', 'Tête')
    cx, cy = TETE
    # les deux nattes rousses de Torbjörn qui pendent des joues
    for (x0, y0, x1, y1) in ((cx - 5.4, cy + 4.0, cx - 6.0, cy + 15.0), (cx + 5.0, cy + 6.0, cx + 5.6, cy + 15.4)):
        D.trait([(x0, y0), (x1, y1)], 2.4, 'natte')
        for j in range(4):
            y = y0 + 2.0 + j * 2.2
            x = x0 + (x1 - x0) * (y - y0) / (y1 - y0)
            D.trait([(x - 1.0, y), (x + 1.0, y + .8)], .4, 'natte:deep')
        D.rect(x1 - 1.3, y1 - 2.4, x1 + 1.3, y1 - 1.2, 'or')
    D.poly(ellipse_pts(cx, cy, 8.4, 7.8, 36), 'tete')
    D.poly(ellipse_pts(cx - 7.6, cy + .8, 1.4, 2.0, 12), 'tete')                          # l'oreille
    D.poly(ellipse_pts(cx - 7.6, cy + .8, .6, 1.0, 8), 'tete:shade')
    D.poly([(cx - 8.2, cy - 2.6), (cx - 3.6, cy - 2.8), (cx - 4.4, cy + .4), (cx - 6.0, cy - .2),
            (cx - 6.4, cy + 2.6), (cx - 8.0, cy + 1.0)], 'moustache')                       # les cheveux bruns
    D.poly(ellipse_pts(cx - 1.8, cy + 3.0, 1.6, 1.0, 12), 'joue')                           # les joues roses
    D.poly(ellipse_pts(cx + 7.2, cy + 2.4, 1.0, .9, 10), 'joue')
    # la casquette bleue de Félix, la visière vers l'avant, le bouton violet
    D.poly([(cx - 8.6, cy - 2.4), (cx - 8.0, cy - 7.4), (cx - 3.0, cy - 10.4), (cx + 3.6, cy - 10.2),
            (cx + 7.8, cy - 7.0), (cx + 8.6, cy - 3.0)], 'casquette')
    D.poly([(cx + 4.4, cy - 4.4), (cx + 13.0, cy - 3.6), (cx + 12.6, cy - 2.0), (cx + 4.4, cy - 2.4)],
           'casquette:shade')
    D.trait([(cx - 8.4, cy - 2.6), (cx + 8.4, cy - 3.0)], .6, 'casquette:deep')
    D.poly(ellipse_pts(cx - .2, cy - 10.4, 1.2, .7, 10), 'violet')
    D.poly(ellipse_pts(cx - 4.0, cy - 7.8, 1.6, .9), 'casquette:hi')
    # le gros nez rond et la moustache brune de Mario
    D.trait([(cx + 1.6, cy + 3.8), (cx + 4.0, cy + 2.8), (cx + 7.0, cy + 3.0), (cx + 9.0, cy + 4.2)], 2.0,
            'moustache')
    D.trait([(cx + 2.6, cy + 3.2), (cx + 5.0, cy + 2.6)], .4, 'moustache:hi')
    D.poly(ellipse_pts(cx + 6.6, cy + .6, 2.4, 2.1, 18), 'nez')
    D.poly(ellipse_pts(cx + 5.8, cy - .2, .7, .5, 8), 'nez:hi')
    visage(D, v)

    # ---- le bras proche, l'énorme marteau doré, tête posée au sol
    D.calque('Bras proche', 'Bras proche')
    D.trait([(17.6, 40.0), (13.4, 50.0)], 1.7, 'manche')
    D.poly([(7.0, 49.4), (19.0, 49.0), (19.2, 56.8), (7.2, 57.2)], 'marteau')
    D.rect(7.0, 49.4, 8.8, 57.2, 'marteau:deep')
    D.rect(17.4, 49.0, 19.2, 56.8, 'marteau:deep')
    D.trait([(9.4, 50.0), (16.8, 49.6)], .8, 'marteau:hi')
    D.poly(ellipse_pts(13.2, 52.6, 1.3, 1.3, 10), 'marteau:hi')                            # l'éclat qui brille
    D.trait([(9.4, 56.2), (17.0, 56.0)], .6, 'marteau:shade')
    D.trait([(11.2, 52.6), (15.2, 52.6)], .4, 'marteau:hi')
    membre(D, BRAS['A'], (3.8, 3.4), 'brasA')
    D.trait([(18.8, 29.8), (16.6, 33.4)], .5, 'brasA:hi')
    gant(D, 17.6, 40.6, 'gantA')
    return D


PARTIES = ['Dos', 'Bras lointain', 'Jambe lointaine', 'Jambe proche', 'Corps', 'Tête', 'Bras proche']
DEVANT = ('Bras proche',)
BASE = (96, 120)


def rendu(nom='normale'):
    return rendre(formes(nom), PARTIES, L=BASE[0], H=BASE[1])


def sans_devant(nom='normale', cacher=DEVANT):
    D = formes(nom)
    D.formes = [f for f in D.formes if f[4][0] not in cacher]
    for L_ in D.retouches:
        D.retouches[L_] = [r for r in D.retouches[L_] if r[3][0] not in cacher]
    return rendre(D, [p for p in PARTIES if p not in cacher], L=BASE[0], H=BASE[1])


# ---------------------------------------------------------------------------
# LA FICHE D'ANIMATION
# ---------------------------------------------------------------------------
CLE = 'torbjario_felisteve_c:96x120:normale'
NOM_JS = 'TORBJARIO_FELISTEVE_C_HD'
SORTIE = 'torbjario_felisteve_c-hd-anim.donnees.js'
FLOTTANT = None
VARIANTE_PIECE = 'tete'
REDRESSER = {'tete': 6}

_D = {}


def _charger():
    if not _D:
        d, vis = B.charger(MOI, 'normale', {'crie': 'crie', 'plisse': 'plisse'})
        _D.update(dessin=d, visages=vis)
    return _D


def dessin():
    return _charger()['dessin']


VISAGES = _charger()['visages']
CONTOURS = B.contours(MOI, 'normale')

U = lambda p: (round(p[0] * 2, 1), round(p[1] * 2, 1))        # unités -> pixels du 96x120
EP_L, CO_L, MA_L = U(BRAS['B'][0]), U(BRAS['B'][1]), U(BRAS['B'][2])
EP_P, CO_P, MA_P = U(BRAS['A'][0]), U(BRAS['A'][1]), U(BRAS['A'][2])
avant_l = B.plus_pres((CO_L, MA_L), (EP_L, CO_L))
avant_p = B.plus_pres((CO_P, MA_P), (EP_P, CO_P))
# le marteau (manche + tête dorée) suit la main qui le tient
_ap = lambda x, y: avant_p(x, y) or x < 2 * 16.0 or y > 2 * 38.0
GENOU = 99
TOUT = lambda x, y: True

PIECES = [
    ('bras_l_haut',   'torse',        EP_L,          'Bras lointain',   lambda x, y: not avant_l(x, y)),
    ('bras_l_avant',  'bras_l_haut',  CO_L,          'Bras lointain',   avant_l),
    ('cuisse_l',      'bassin',       U(JAMBE['B'][0]), 'Jambe lointaine', lambda x, y: y <= GENOU),
    ('tibia_l',       'cuisse_l',     U(JAMBE['B'][1]), 'Jambe lointaine', lambda x, y: y > GENOU),
    ('cuisse_p',      'bassin',       U(JAMBE['A'][0]), 'Jambe proche',    lambda x, y: y <= GENOU),
    ('tibia_p',       'cuisse_p',     U(JAMBE['A'][1]), 'Jambe proche',    lambda x, y: y > GENOU),
    ('torse',         'bassin',       U((25.0, 41.0)), 'Dos+Corps',       TOUT),
    ('tete',          'torse',        U((25.6, 24.0)), 'Tete',            TOUT),
    ('bras_p_haut',   'torse',        EP_P,          'Bras proche',     lambda x, y: not _ap(x, y)),
    ('bras_p_avant',  'bras_p_haut',  CO_P,          'Bras proche',     _ap),
]
RACINE = ('bassin', U((25.0, 41.0)))
# sa traînée : l'or du marteau
FANTOME = {'couleur': '#ffd23a', 'force': .7, 'opacite': .38}

REPOS_BRAS = {'p': C.repos_bras(EP_P, CO_P, MA_P), 'l': C.repos_bras(EP_L, CO_L, MA_L)}
bras = C.outil_bras(REPOS_BRAS)
RP, RL = REPOS_BRAS['p'], REPOS_BRAS['l']


def completer(pieces, devant):
    B.peindre_dessous(pieces, devant, dessin(), sans_devant('normale'),
                      (('Corps', 'torse'), ('Jambe proche', 'cuisse_p'), ('Jambe lointaine', 'cuisse_l'),
                       ('Tête', 'tete')),
                      lambda n: n.startswith('bras_p'))


def cache_permis(nom, devant):
    if nom in ('torse', 'tete') and devant.startswith('bras_p'): return False
    if nom.startswith(('cuisse', 'tibia')) and devant in ('torse', 'bras_p_avant', 'bras_p_haut'):
        return False
    return True


def P(*morceaux, **champs):
    """Une pose : ses décalages sont écrits en pixels du 64x80, comme pour
    tous ; ici ils valent 1,5 pixel du 96x120."""
    for k in ('x', 'y'):
        if k in champs: champs[k] = champs[k] * 1.5
    if 'decal' in champs: champs['decal'] = {n: (a * 1.5, b * 1.5) for n, (a, b) in champs['decal'].items()}
    return C.pose(*morceaux, **champs)


REPOS = (bras('l', RL[0], RL[1]), bras('p', RP[0], RP[1]))


def rebondit(i):
    """L'image i (sur 8) : il rebondit sur la pointe des pieds (deux rebonds
    par boucle), le poing sur la hanche, le marteau qui tapote le sol."""
    t = i / 8
    r = abs(math.sin(2 * math.pi * t))            # en l'air
    plie = 1 - r
    s = math.sin(2 * math.pi * t)
    return P({'torse': 2 * s, 'tete': -3 * s, 'cuisse_p': -8 * plie, 'tibia_p': 14 * plie,
              'cuisse_l': -6 * plie, 'tibia_l': 12 * plie},
             bras('l', RL[0], RL[1]), bras('p', RP[0] - 8 * r, RP[1] - 14 * r),
             y=-1.6 * r + .8 * plie, sx=1 - .02 * r + .03 * plie, sy=1 + .03 * r - .03 * plie)


ATTENTE = [(i / 8, rebondit(i)) for i in range(8)]

# Le lancer : un grand coup de golf au marteau, de derrière vers l'avant.
LANCER = [
    (0, P({'torse': -14, 'tete': -6, 'cuisse_p': -6, 'tibia_p': 10, 'cuisse_l': 12},
          bras('l', -60, -100, -14), bras('p', -150, -120, -14), rot=-5, x=-2, sx=.97, sy=1.03)),
    (.3, P({'torse': 14, 'tete': 6, 'cuisse_p': -26, 'tibia_p': 14, 'cuisse_l': 18, 'tibia_l': 10},
           bras('l', 20, 10, 14), bras('p', 20, 40, 14), rot=7, x=3, decal={'tete': (1, 0)})),
    (.65, P({'torse': 10, 'tete': 4, 'cuisse_p': -22, 'tibia_p': 12, 'cuisse_l': 14, 'tibia_l': 8},
            bras('l', 40, 30, 10), bras('p', -20, 10, 10), rot=5, x=2)),
    (1, P({}, *REPOS)),
]

# La charge : il s'accroupit très bas pour le super-saut, le marteau brandi.
CHARGE = [
    (0, P({}, *REPOS)),
    (1, P({'torse': 8, 'tete': -8, 'cuisse_p': -50, 'tibia_p': 80, 'cuisse_l': -40, 'tibia_l': 70},
          bras('l', 130, 80, 8), bras('p', -100, -140, 8), y=3, sx=1.04, sy=.96)),
]

# Le dash : un saut de plombier, le poing levé, les genoux repliés.
DASH = [
    (0, P({'cuisse_p': -30, 'tibia_p': 50, 'cuisse_l': -24, 'tibia_l': 44}, bras('l', 120, 90),
          bras('p', 100, 60), y=4, sx=1.06, sy=.94)),
    (.25, P({'torse': 6, 'cuisse_p': -60, 'tibia_p': 70, 'cuisse_l': 10, 'tibia_l': 60},
            bras('l', -70, -80, 6), bras('p', 150, 110, 6), rot=4, x=4, y=-10)),
    (.6, P({'torse': 4, 'cuisse_p': -50, 'tibia_p': 60, 'cuisse_l': 6, 'tibia_l': 50},
           bras('l', -60, -70, 4), bras('p', 140, 100, 4), rot=3, x=5, y=-6)),
    (1, P({}, *REPOS, x=2)),
]

ANIMS, TENIR = C.standard(bras, tenir=bras('l', 40, -10), jambes=1.0, dash=DASH, attente=ATTENTE,
                          lancer=LANCER, charge=CHARGE, tete_course=-4)
_vus = set(id(q) for _, q in ATTENTE + LANCER + CHARGE + DASH)
for _n in ('attente_tenir', 'course', 'course_tenir', 'dash_arriere', 'plongeon', 'a_terre', 'etourdi'):
    for _, _q in ANIMS[_n]['cles']:
        if id(_q) in _vus: continue
        _vus.add(id(_q))
        if _n == 'attente_tenir': continue
        for _k in ('x', 'y'):
            if _k in _q: _q[_k] = _q[_k] * 1.5
        if _q.get('decal'): _q['decal'] = {n: (a * 1.5, b * 1.5) for n, (a, b) in _q['decal'].items()}
ANIMS['lancer']['images'] = [0, .15, .32, .7]
ANIMS['attente']['tete'] = [(0, 'normale')]
ANIMS['attente_tenir']['tete'] = [(0, 'normale')]
ANIMS['lancer']['tete'] = [(0, 'normale'), (.25, 'crie')]
ANIMS['charge']['tete'] = [(0, 'normale'), (.5, 'plisse')]
ANIMS['etourdi']['tete'] = [(0, 'plisse')]
ANIMS['dash']['tete'] = [(0, 'crie')]


def disque_dans(nom):
    return 'bras_l_avant', MA_L, 2


AU_SOL = [('a_terre', 'toutes'), ('plongeon', [-1]), ('plongeon', 'pas_dessous'), ('dash', 'pas_dessous'),
          ('lancer', 'pas_dessous'), ('attente', 'pas_dessous')]
