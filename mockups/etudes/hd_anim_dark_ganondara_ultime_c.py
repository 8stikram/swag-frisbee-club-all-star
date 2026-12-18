# -*- coding: utf-8 -*-
# DARK GANONDARA NOIRE — LA FORME ULTIME, PROPOSITION C « le Seigneur » (18/12/2026).
# La phase finale du capitaine (chapitre 9) : à zéro, il revient, toute sa vie,
# debout, plus grand, à QUATRE BRAS. Ses cinq méchants passent à leur
# évolution (parodie originale, aucun logo) :
#   - le seigneur noir -> l'ARMURE LOURDE d'abord : grosses épaulières, le
#     boîtier de voyants, les tassettes rouge sombre, et DEUX SABRES rouges,
#     dont un DOUBLE qui TOURNE comme une roue ;
#   - le ninja légendaire -> le SUSANO en CAPE : l'immense manteau spectral
#     violet à plaques, au col dressé derrière la tête, et ses DEUX BRAS
#     spectraux qui sortent du dos pour tenir les sabres ;
#   - le pirate des ténèbres -> le TOURBILLON de ténèbres dans la main
#     ouverte (et la barbe, les dents qui manquent) ;
#   - le capitaine au crochet -> le CROCHET GÉANT dans la gueule du
#     CROCODILE à l'horloge (tic-tac) ;
#   - le roi du désert -> la peau verte, le regard de bête, les DÉFENSES qui
#     sortent de la barbe.
# On reconnaît le capitaine : tricorne à plume, visage vert, barbe noire, dents
# qui manquent, œil rouge.
# LA SILHOUETTE : une CLOCHE violette (la cape) sur laquelle les quatre bras
# dessinent un X : en haut les deux bras spectraux et leurs sabres en V, en
# bas le crochet et la main de ténèbres.
# Masses : VIOLET (la cape-Susano et ses bras), NOIR (l'armure), VERT
# (visage, croco) ; le rouge (sabres, tassettes, yeux) en accent.
# GÉANT : dessiné en 192 x 240 (repère 48 x 60, sol en y = 60), deux fois la
# grille des grands persos, pixels de même taille que les autres.
# APERÇU SEULEMENT : pas enregistré dans persos-hd.js, pas exporté.
# Deux visages : « normale » et « rage ».
# Ses gestes (à lui) :
#   - à l'attente le SABRE DOUBLE TOURNE comme une roue au bout du bras
#     spectral (un demi-tour par boucle), le tourbillon tourne dans la main,
#     la cape respire ; lui ne bouge pas ;
#   - le lancer : les QUATRE BRAS EN CASCADE, les deux sabres s'abattent, puis
#     le crochet fouette et décroche le disque ;
#   - la charge : EN CROIX, les quatre bras écartés, sabres croisés au-dessus
#     de la tricorne, le tourbillon tendu devant ;
#   - le dash : la GLISSADE du seigneur, droit comme un I, la cape à
#     l'horizontale, les sabres traînés derrière, la main de ténèbres devant.
import sys, math
import hd_ch9_commun as K
import hd_bestiaire as B
from hd_formes import Dessin, ton, ellipse_pts
from hd_anim_dark_ganondara import NOIR, ACIER
from hd_anim_dark_ganondara_ultime_a import (MAT_COMMUN, BASE_ULTIME, SUSANO, SUSANO_LOIN, SOMBRE, tete_capitaine,
                                            sabre, crochet_croco, tourbillon)

MOI = sys.modules[__name__]
NOM_JS, SORTIE = 'DARK_GANONDARA_ULTIME_C_HD', 'dark_ganondara_ultime_c-hd-anim.donnees.js'
CLE = 'dark_ganondara_ultime_c:192x240:normale'
VIOLET_NOIR = ('#8a6aa8', '#3e2a56', '#2e1e42', '#20142e', '#0a0612')

MAT = dict(MAT_COMMUN, **{
    'cape': ton(*SUSANO, seuils=(.24, .56, .84), groupe='cape'),
    'doublure': ton(*VIOLET_NOIR, seuils=(.3, .6, .86), groupe='cape'),
    'susB': ton(*SUSANO_LOIN, seuils=(.3, .6, .86), groupe='susB'),
    'susA': ton(*SUSANO, seuils=(.26, .58, .86), groupe='susA'),
    'brasB': ton(*NOIR, seuils=(.3, .6, .86), groupe='brasB'),
    'jambeB': ton(*NOIR, seuils=(.3, .6, .86), groupe='jambeB'),
    'jambeA': ton(*NOIR, seuils=(.28, .58, .86), groupe='jambeA'),
    'basque': ton(*SOMBRE, seuils=(.24, .56, .84), groupe='basque'),
    'corps': ton(*NOIR, seuils=(.24, .56, .84), groupe='corps'),
    'plastron': ton(*VIOLET_NOIR, seuils=(.24, .56, .84), groupe='plastron'),
    'boitier': ton(ACIER[1], ACIER[3], ACIER[3], ACIER[4], ACIER[4], separe=False),
    'voyant': ton('#ff4050', '#40e070', '#4aa0ff', '#e8202e', '#ffd040', separe=False),
    'epaulette': ton(*NOIR, seuils=(.22, .52, .84), groupe='epaulette'),
    'brasA': ton(*NOIR, seuils=(.28, .6, .86), groupe='brasA'),
})

POSES = {'normale': dict(visage='normale'), 'rage': dict(visage='rage')}

# ses deux bras à lui (en bas) : le proche porte le crochet, le lointain le tourbillon
BRAS = {'B': [(33.6, 22.6), (38.0, 29.4), (40.6, 31.6)],
        'A': [(16.6, 22.8), (13.4, 30.2), (14.0, 36.4)]}
JAMBE = {'B': [(28.8, 40.6), (29.6, 49.4), (30.0, 56.2)],
         'A': [(21.4, 40.8), (20.6, 49.6), (20.0, 56.4)]}
TETE = (26.2, 12.6)
# les deux bras du Susano (en haut) : épaule, coude, main
SUS = {'B': [(33.6, 18.4), (39.4, 16.6), (40.6, 11.2)],
       'A': [(16.0, 18.6), (8.4, 18.4), (8.6, 12.4)]}
SABRE_B = {'garde': [(40.4, 12.8), (41.4, 8.6)], 'lame': [(41.5, 8.0), (43.6, .6)]}
DOUBLE_ANG, DOUBLE_L = -112, 10.4                   # le sabre double : son angle au repos, la longueur d'une lame
VORTEX = (41.0, 27.0, 3.4)


def botte(D, x, m):
    """La botte d'armure : la jambière, le cou-de-pied, la semelle."""
    D.poly([(x - 3.4, 51.6), (x + 3.0, 51.4), (x + 3.2, 56.4), (x + 6.6, 57.6), (x + 7.0, 60.0), (x - 3.6, 60.0)], m)
    D.trait([(x - 3.2, 52.4), (x + 2.8, 52.2)], .5, m + ':hi')
    D.rect(x - 3.6, 59.2, x + 7.0, 60.0, m + ':deep')


def bras_spectral(D, pts, m, ep=(4.6, 4.0, 3.4)):
    """Un bras du Susano : le bras spectral à plaques, la main griffue."""
    (ex, ey), (cx_, cy_), (mx, my) = pts
    K.fuseau(D, [(ex, ey, ep[0]), (cx_, cy_, ep[1])], m)
    K.fuseau(D, [(cx_, cy_, ep[1]), (mx, my, ep[2])], m)
    D.poly(K.ovale(cx_, cy_, ep[1] * .62, ep[1] * .55), m)                               # le coude cuirassé
    D.trait([((ex + cx_) / 2, (ey + cy_) / 2 - ep[0] * .3), ((ex + 3 * cx_) / 4, (ey + 3 * cy_) / 4 - ep[0] * .3)],
            .5, m + ':hi')
    D.poly(K.ovale(mx, my, ep[2] * .7, ep[2] * .62), m)                                  # le poing


def formes(nom='normale'):
    rage = POSES[nom]['visage'] == 'rage'
    D = Dessin(MAT)

    # ---- la cape-Susano : la cloche violette à plaques, le col dressé
    D.calque('Cape', 'Cape')
    bas = [(44.4, 59.6), (39.0, 58.2), (33.6, 59.6), (28.2, 58.2), (22.8, 59.6), (17.4, 58.2), (12.0, 59.6),
           (6.6, 58.2), (2.4, 59.6)]
    D.poly([(15.0, 17.4), (36.4, 17.2), (40.4, 30.0), (43.4, 46.0)] + bas + [(4.4, 46.0), (9.0, 30.0)], 'cape')
    for y, (x0, x1) in ((48.6, (4.0, 43.4)), (53.8, (3.2, 44.0))):                       # les plaques du bas
        D.trait([(x0, y), (x1, y)], .55, 'cape:deep')
        for x in range(int(x0) + 3, int(x1), 5):
            D.trait([(x, y), (x + .4, y + 2.2)], .4, 'cape:shade')
    D.trait([(8.6, 31.0), (5.0, 46.0), (3.4, 58.0)], .7, 'cape:hi')
    D.poly([(13.4, 38.0), (36.0, 38.0), (38.4, 58.4), (33.6, 59.0), (17.4, 59.0), (11.4, 58.4)], 'doublure')
    # le haut col dressé derrière la tête (le col du Susano)
    D.poly([(14.8, 19.0), (12.0, 7.4), (15.4, 8.8), (18.2, 3.6), (19.6, 12.0), (20.4, 18.6)], 'cape')
    D.poly([(31.6, 18.6), (33.4, 11.0), (35.4, 4.4), (37.2, 9.6), (40.2, 8.6), (37.6, 19.4)], 'cape')
    D.trait([(13.4, 8.6), (15.2, 15.0)], .5, 'cape:hi')

    # ---- les deux bras du Susano qui sortent du dos, et leurs sabres
    D.calque('Susano loin', 'Susano loin')
    sabre(D, SABRE_B['garde'], SABRE_B['lame'], 2.4)
    bras_spectral(D, SUS['B'], 'susB')
    D.calque('Susano pres', 'Susano pres')
    bras_spectral(D, SUS['A'], 'susA', (4.4, 3.8, 3.4))
    D.calque('Sabre double', 'Sabre double')
    hx, hy = SUS['A'][2]
    a = math.radians(DOUBLE_ANG)
    dx, dy = math.cos(a), math.sin(a)
    sabre(D, [(hx - dx * 1.8, hy - dy * 1.8), (hx + dx * .9, hy + dy * .9)],
          [(hx + dx * 1.4, hy + dy * 1.4), (hx + dx * DOUBLE_L, hy + dy * DOUBLE_L)], 2.2)
    sabre(D, [(hx + dx * 1.8, hy + dy * 1.8), (hx - dx * .9, hy - dy * .9)],
          [(hx - dx * 1.4, hy - dy * 1.4), (hx - dx * DOUBLE_L, hy - dy * DOUBLE_L)], 2.2)
    D.poly(K.ovale(hx, hy, 2.0, 1.8), 'susA')                                            # la main qui le tient

    # ---- son bras lointain : la main ouverte, paume en l'air, le tourbillon
    D.calque('Bras lointain', 'Bras lointain')
    K.fuseau(D, [(BRAS['B'][0][0], BRAS['B'][0][1], 6.0), (BRAS['B'][1][0], BRAS['B'][1][1], 5.0)], 'brasB')
    K.fuseau(D, [(BRAS['B'][1][0], BRAS['B'][1][1], 5.0), (BRAS['B'][2][0], BRAS['B'][2][1], 4.2)], 'brasB')
    D.poly([(38.4, 30.4), (43.8, 30.0), (44.4, 31.8), (42.2, 33.4), (38.6, 33.2)], 'brasB')  # la main ouverte
    for x in (40.0, 41.6, 43.2):
        D.poly([(x - .6, 30.4), (x, 28.8), (x + .6, 30.2)], 'brasB')                      # les doigts griffus
    D.calque('Vortex', 'Vortex')
    tourbillon(D, *VORTEX)

    D.calque('Jambe lointaine', 'Jambe lointaine')
    K.fuseau(D, [(JAMBE['B'][0][0], JAMBE['B'][0][1], 6.4), (JAMBE['B'][1][0], JAMBE['B'][1][1], 5.2),
                 (JAMBE['B'][2][0], JAMBE['B'][2][1], 4.6)], 'jambeB')
    botte(D, 30.0, 'jambeB')
    D.calque('Jambe proche', 'Jambe proche')
    K.fuseau(D, [(JAMBE['A'][0][0], JAMBE['A'][0][1], 6.8), (JAMBE['A'][1][0], JAMBE['A'][1][1], 5.6),
                 (JAMBE['A'][2][0], JAMBE['A'][2][1], 5.0)], 'jambeA')
    botte(D, 20.0, 'jambeA')

    # ---- l'armure lourde du seigneur noir
    D.calque('Corps', 'Corps')
    D.poly([(17.4, 41.0), (25.0, 41.2), (24.8, 48.0), (17.8, 48.8)], 'basque')            # les tassettes
    D.poly([(26.4, 41.0), (33.4, 40.8), (33.8, 48.2), (26.6, 47.8)], 'basque')
    for y in (43.4, 45.8):
        D.trait([(17.6, y), (24.6, y)], .45, 'basque:deep')
        D.trait([(26.6, y), (33.6, y - .2)], .45, 'basque:deep')
    D.poly([(17.0, 20.0), (35.4, 19.8), (34.4, 31.0), (33.8, 41.4), (17.6, 41.6), (17.6, 31.0)], 'corps')
    D.poly([(20.6, 22.0), (32.0, 21.8), (31.4, 32.6), (26.2, 36.6), (21.0, 32.6)], 'plastron')
    D.trait([(17.8, 23.0), (18.6, 38.0)], .55, 'corps:hi')
    D.poly([(17.2, 38.4), (34.2, 38.2), (34.2, 41.6), (17.2, 41.8)], 'corps:deep')        # la ceinture
    D.rect(24.2, 38.4, 28.0, 41.8, 'or:base')
    D.rect(25.0, 39.2, 27.2, 41.0, 'corps:deep')
    D.rect(22.2, 28.6, 28.4, 32.6, 'boitier')                                            # le boîtier de voyants
    D.trait([(22.2, 28.6), (28.4, 28.6)], .4, 'boitier:hi')
    for i, c in enumerate(('voyant:hi', 'voyant:base', 'voyant:shade', 'voyant:out')):
        D.rect(23.0 + 1.4 * i, 29.6, 23.8 + 1.4 * i, 30.4, c)
    D.rect(23.0, 31.2, 27.6, 31.8, 'boitier:deep')
    # les grosses épaulières rondes
    D.poly(K.ovale(17.0, 21.4, 4.4, 3.6, -8), 'epaulette')
    D.poly(K.ovale(34.6, 21.0, 4.0, 3.4, 8), 'epaulette')
    D.trait([(13.8, 21.2), (17.0, 18.6), (20.0, 19.4)], .55, 'epaulette:hi')
    D.trait([(13.4, 23.0), (17.0, 24.4), (20.8, 23.2)], .45, 'epaulette:deep')

    # ---- la tête du capitaine, les défenses de la bête
    D.calque('Tête', 'Tête')
    tete_capitaine(D, TETE[0], TETE[1], .72, rage, plume=True, defenses=True)

    # ---- son bras proche : le crochet géant dans la gueule du crocodile
    D.calque('Bras proche', 'Bras proche')
    K.fuseau(D, [(BRAS['A'][0][0], BRAS['A'][0][1], 6.2), (BRAS['A'][1][0], BRAS['A'][1][1], 5.4)], 'brasA')
    K.fuseau(D, [(BRAS['A'][1][0], BRAS['A'][1][1], 5.2), (BRAS['A'][2][0], BRAS['A'][2][1], 5.0)], 'brasA')
    D.trait([(15.0, 24.6), (13.4, 29.0)], .55, 'brasA:hi')
    crochet_croco(D, 14.0, 36.0, .95)
    return D


K.monter(MOI, base=BASE_ULTIME,
         parties=['Cape', 'Susano loin', 'Susano pres', 'Sabre double', 'Bras lointain', 'Vortex', 'Jambe lointaine',
                  'Jambe proche', 'Corps', 'Tête', 'Bras proche'],
         visages=('rage',), bras=BRAS, jambes=JAMBE, genou=49.4, racine=(25.6, 41.0), tete=(26.2, 20.0),
         fond=[('cape', 'torse', (25.6, 18.0), 'Cape'), ('susano_l', 'torse', SUS['B'][0], 'Susano loin'),
               ('susano_p', 'torse', SUS['A'][0], 'Susano pres'),
               ('sabre_double', 'susano_p', SUS['A'][2], 'Sabre double')],
         avant=[('vortex', 'bras_l_avant', VORTEX[:2], 'Vortex')],
         peindre=(('Corps', 'torse'), ('Jambe proche', 'cuisse_p'), ('Cape', 'cape')), redresser=0)
P, bras, RL, RP, REPOS = MOI.P, MOI.bras, MOI.RL, MOI.RP, MOI.REPOS
FANTOME = {'couleur': '#9050dc', 'force': .75, 'opacite': .4}


def cache_permis(nom, dev):
    if nom in ('cape', 'susano_l', 'susano_p', 'sabre_double', 'vortex'): return False
    if nom in ('torse', 'tete') and dev.startswith('bras_p'): return False
    if nom.startswith(('cuisse', 'tibia')) and dev in ('torse', 'bras_p_avant', 'bras_p_haut'): return False
    return True


def vivant(nom, t):
    """La cape qui suit, le sabre double qui tourne toujours un peu, le
    tourbillon qui tourne dans la main."""
    if nom.startswith('course'):
        return {'cape': 6 + 2 * math.sin(4 * math.pi * t), 'sabre_double': -90 * t, 'vortex': -180 * t,
                'susano_l': -6, 'susano_p': 6}
    if nom in ('dash', 'dash_arriere', 'plongeon'): return {'cape': 12, 'susano_l': -10, 'susano_p': 12}
    if nom == 'etourdi': return {'cape': 4 * math.sin(2 * math.pi * t), 'susano_l': 8 * math.sin(2 * math.pi * t)}
    return {}


def roue(i):
    """L'image i (sur 8) de l'attente : le SABRE DOUBLE TOURNE comme une roue
    au bout du bras spectral (22,5° par image : un demi-tour par boucle, et
    une lame double revient sur elle-même), le tourbillon tourne dans la main,
    la cape et les bras du Susano respirent ; lui reste de marbre."""
    t = i / 8
    s = math.sin(2 * math.pi * t)
    return P({'sabre_double': 22.5 * i, 'vortex': -45 * i, 'cape': -1.5 * s, 'susano_l': 3 * s,
              'susano_p': -3 * math.sin(2 * math.pi * (t + .25)), 'tete': -1 + .8 * s},
             bras('p', RP[0], RP[1]), bras('l', RL[0] - 2 * s, RL[1] - 3 * s), sy=1 + .006 * s)


ATTENTE = [(i / 8, roue(i)) for i in range(8)]
# Le lancer : les QUATRE BRAS EN CASCADE, les deux sabres s'abattent, puis le
# crochet fouette et décroche le disque.
LANCER = [
    (0, P({'susano_l': -30, 'susano_p': 30, 'sabre_double': -40, 'torse': -4, 'tete': -4, 'cape': -4},
          bras('p', 200, 230, -4), bras('l', RL[0] - 30, RL[1] - 40, -4), rot=-2, x=-1)),
    (.3, P({'susano_l': 60, 'susano_p': -50, 'sabre_double': 80, 'torse': 8, 'tete': 4, 'cape': 6, 'cuisse_p': -14,
            'tibia_p': 6, 'cuisse_l': 10}, bras('p', 20, -10, 8), bras('l', RL[0] + 10, RL[1] + 10, 8), rot=3, x=2)),
    (.65, P({'susano_l': 50, 'susano_p': -40, 'sabre_double': 120, 'torse': 6, 'tete': 3, 'cape': 5,
             'cuisse_p': -10, 'tibia_p': 4, 'cuisse_l': 8}, bras('p', 36, 14, 6), bras('l', RL[0] + 6, RL[1] + 6, 6),
            rot=2, x=2)),
    (1, P({}, *REPOS)),
]
# La charge : EN CROIX, les quatre bras écartés, sabres croisés au-dessus du
# tricorne, le tourbillon tendu devant lui.
CHARGE = [
    (0, P({}, *REPOS)),
    (1, P({'susano_l': -34, 'susano_p': 34, 'sabre_double': 50, 'torse': -3, 'tete': -6, 'cape': -6, 'vortex': -90,
           'cuisse_p': -10, 'tibia_p': 10, 'cuisse_l': 10, 'tibia_l': 6},
          bras('p', 160, 140, -3), bras('l', -8, -12, -3), rot=-2, y=1, sx=1.02, sy=.98)),
]
# Le dash : la GLISSADE du seigneur, droit, la cape à l'horizontale, les
# sabres traînés derrière, la main de ténèbres tendue devant.
DASH = [
    (0, P({'torse': -2, 'cape': 4, 'cuisse_p': -4, 'tibia_p': 8, 'cuisse_l': 4, 'tibia_l': 6},
          bras('p', 120, 100, -2), bras('l', RL[0], RL[1], -2), y=1, sx=1.03, sy=.97)),
    (.25, P({'torse': -6, 'tete': 4, 'cape': 22, 'susano_l': 40, 'susano_p': 30, 'sabre_double': 60,
             'cuisse_p': -8, 'tibia_p': 6, 'cuisse_l': 6, 'tibia_l': 4},
            bras('p', 150, 160, -6), bras('l', -6, -10, -6), rot=-4, x=6, y=-2)),
    (.6, P({'torse': -5, 'tete': 3, 'cape': 20, 'susano_l': 36, 'susano_p': 28, 'sabre_double': 70,
            'cuisse_p': -7, 'tibia_p': 6, 'cuisse_l': 6, 'tibia_l': 4},
           bras('p', 146, 156, -5), bras('l', -4, -8, -5), rot=-3, x=7, y=-2)),
    (1, P({'torse': 1}, *REPOS, x=2)),
]
K.finir(MOI, ATTENTE, LANCER, CHARGE, DASH, tenir=bras('p', 100, 70), jambes=.75, vivant=vivant, course_rot=4,
        tete_course=-2,
        tetes={'attente': [(0, 'normale')], 'lancer': [(.1, 'rage'), (.8, 'normale')], 'charge': [(.5, 'rage')],
               'dash': [(0, 'normale')]})
ANIMS['attente']['duree'] = ANIMS['attente_tenir']['duree'] = 2.4


def disque_dans(nom):
    """Le disque pend au crochet, dans la gueule du crocodile."""
    return 'bras_p_avant', MOI.U((15.5, 54.6)), 0
