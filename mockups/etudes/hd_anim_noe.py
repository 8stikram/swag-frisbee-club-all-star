# -*- coding: utf-8 -*-
# NOÉ HD (17/12/2026) — chapitre 6, « Laser Game ». Allié. Le futur Moon
# Knight Fricadelle, Gardien Éternel de la Fricadelle. Style Final Fantasy /
# Kingdom Hearts. Dessin ET fiche d'animation dans ce même fichier (lu par
# hd_anim.py, qui sort js/render/hd/donnees/noe.js).
# Le dessin (repère 48 x 60, sol en y = 60, rendu 64 x 80) :
#   - les cheveux ROUX en mèches pointues, le regard décidé ;
#   - le GILET de laser game à capteurs par-dessus une tenue blanche de
#     justicier (façon Moon Knight, sans logo) ;
#   - la CAPE DE SAUCE ANDALOUSE, orange-crème, qui flotte derrière ;
#   - le MÉDAILLON : une fricadelle dorée sur la poitrine ;
#   - l'AK DORÉ (un jouet) dans la main lointaine.
# Deux visages : « normale » et « cri » (le cri de guerre).
# Ses gestes :
#   - à l'attente, la POSE HÉROÏQUE : l'AK posé sur l'épaule, le poing sur la
#     hanche, le menton levé, la cape qui ondule ;
#   - le lancer : il épaule et TIRE, deux reculs secs ;
#   - la charge : il lève l'AK au ciel en criant ;
#   - le dash : il fonce, la cape qui claque derrière lui.
import sys, math
import hd_anim_commun as C
import hd_bestiaire as B
from hd_formes import Dessin, ton, ellipse_pts, membre, rendre
from hd_bestiaire import rendre_sans

MOI = sys.modules[__name__]

PEAU = ('#ffeadc', '#f8ccb0', '#e0a488', '#b0745e', '#4c2618')
ROUX = ('#ffb070', '#e2642a', '#b44418', '#7e2c0c', '#3a1204')
BLANC = ('#ffffff', '#eef0f6', '#c8ccdc', '#9aa0b8', '#464a62')
BLANC_LOIN = ('#f6f8ff', '#dfe3ee', '#b8bdd0', '#8c92ac', '#40445c')
GILET = ('#9098ae', '#40465a', '#30354a', '#222534', '#0c0d14')
CAPTEUR = ('#ffffff', '#ff8af0', '#e04ac8', '#a02a90', '#40083a')
SAUCE = ('#ffe8c0', '#ffb466', '#ee8a3c', '#c0622a', '#5a2a0e')
OR = ('#fff6b4', '#ffd23a', '#e0a010', '#a86c06', '#4a2c02')
BOTTE = ('#8a90a8', '#3a3e52', '#2c3042', '#1e2030', '#0c0d14')

MAT = {
    'cape': ton(*SAUCE, seuils=(.26, .56, .84), groupe='cape'),
    'ak': ton(*OR, seuils=(.26, .56, .84), groupe='ak'),
    'akfonce': ton('#c89a4a', '#8a5a1a', '#6a4210', '#4a2c08', '#201202', separe=False),
    'brasB': ton(*BLANC_LOIN, seuils=(.3, .6, .86), groupe='brasB'),
    'mainB': ton(*PEAU, seuils=(.3, .62, .88), groupe='mainB'),
    'jambeB': ton(*BLANC_LOIN, seuils=(.3, .6, .86), groupe='jambeB'),
    'piedB': ton(*BOTTE, seuils=(.3, .62, .88), groupe='piedB'),
    'jambeA': ton(*BLANC, seuils=(.28, .58, .86), groupe='jambeA'),
    'piedA': ton(*BOTTE, seuils=(.3, .62, .88), groupe='piedA'),
    'cou': ton(*PEAU, seuils=(.3, .62, .88), groupe='cou'),
    'tenue': ton(*BLANC, seuils=(.26, .6, .88), groupe='tenue'),
    'gilet': ton(*GILET, seuils=(.26, .6, .88), groupe='gilet'),
    'capteur': ton(*CAPTEUR, separe=False),
    'medaille': ton(*OR, seuils=(.3, .6, .86), groupe='medaille'),
    'cordon': ton(*OR, separe=False),
    'ceinture': ton(*SAUCE, seuils=(.3, .62, .88), groupe='ceinture'),
    'visage': ton(*PEAU, seuils=(.24, .6, .88), groupe='visage'),
    'tache': ton('#f0a080', '#e08a6a', '#c87458', '#a05a44', '#4a2418', separe=False),
    'cheveux': ton(*ROUX, seuils=(.22, .52, .8), groupe='cheveux'),
    'blanc': ton('#ffffff', '#ffffff', '#e4e6f0', '#c0c4d4', '#6a6e80', separe=False),
    'iris': ton('#9ae890', '#3a9a4a', '#2a7a3a', '#1a5228', '#0a2410', separe=False),
    'trait': ton('#7a3a1a', '#4a200c', '#4a200c', '#4a200c', '#200c04', separe=False),
    'bouche': ton('#c07068', '#a04c44', '#7a3a30', '#5e2a22', '#200a06', separe=False),
    'dents': ton('#ffffff', '#fffcf0', '#e6e0cc', '#c0b8a4', '#6a6050', separe=False),
    'brasA': ton(*BLANC, seuils=(.28, .6, .86), groupe='brasA'),
    'mainA': ton(*PEAU, seuils=(.3, .62, .88), groupe='mainA'),
}

POSES = {'normale': dict(visage='normale'), 'cri': dict(visage='cri')}

# Les proportions (refonte du 17/12) : tête plus grosse, épaules larges,
# membres épais, campé jambes écartées ; la cape tombe des deux épaules.
# le bras PROCHE tient l'AK doré à la hanche, canon vers l'avant (bien lisible
# devant la tunique blanche) ; le lointain, le poing sur la hanche
BRAS = {'B': [(33.0, 24.8), (36.6, 30.8), (33.6, 35.6)],
        'A': [(17.4, 25.0), (15.6, 32.0), (18.0, 38.4)]}
JAMBE = {'B': [(28.8, 40.4), (30.8, 48.4), (31.6, 56.2)],
         'A': [(21.2, 40.6), (19.6, 48.6), (18.4, 56.4)]}     # campé, jambes écartées


def botte(D, x, y, m):
    D.poly([(x - 3.0, y - 5.4), (x + 2.6, y - 5.4), (x + 2.8, y - 2.0), (x + 5.6, y - 1.2), (x + 6.0, y + 1.6),
            (x - 3.2, y + 1.6)], m)
    D.rect(x - 3.2, y + .8, x + 6.0, y + 1.6, m + ':deep')                               # la semelle
    D.rect(x - 3.0, y - 5.4, x + 2.6, y - 4.4, m + ':hi')                               # le revers


def formes(nom='normale'):
    P = POSES[nom]
    D = Dessin(MAT)

    # ---- la cape de sauce andalouse, derrière tout : nouée au cou, elle
    # tombe en plis jusqu'aux mollets, l'ourlet en vagues
    D.calque('Cape', 'Cape')
    D.poly([(18.2, 21.6), (31.0, 21.4), (33.2, 24.0), (28.0, 30.0), (24.4, 38.0), (22.0, 46.0), (20.6, 52.6),
            (18.4, 51.0), (16.4, 53.6), (14.0, 51.4), (11.6, 53.4), (9.6, 51.0), (7.6, 52.2), (8.4, 45.0),
            (10.6, 36.0), (13.6, 27.0)], 'cape')
    for (a, b, m) in (((14.6, 27.0), (10.2, 50.4), 'cape:hi'), ((17.0, 28.0), (14.4, 51.6), 'cape:shade'),
                      ((19.6, 28.4), (18.4, 50.6), 'cape:hi'), ((12.4, 33.0), (9.4, 46.0), 'cape:shade')):
        D.trait([a, b], .7, m)                                                           # les plis
    D.trait([(8.6, 50.6), (20.0, 51.4)], .5, 'cape:deep')                              # l'ourlet

    # ---- l'AK doré et le bras lointain
    D.calque('Bras lointain', 'Bras lointain')
    membre(D, BRAS['B'], (4.6, 4.0), 'brasB')
    D.poly(ellipse_pts(33.6, 35.8, 2.2, 2.2), 'mainB')

    D.calque('Jambe lointaine', 'Jambe lointaine')
    membre(D, JAMBE['B'], (5.4, 4.6), 'jambeB')
    botte(D, 31.6, 57.8, 'piedB')
    D.calque('Jambe proche', 'Jambe proche')
    membre(D, JAMBE['A'], (5.8, 5.0), 'jambeA')
    D.trait([(20.6, 43.0), (20.0, 47.6)], .45, 'jambeA:shade')
    botte(D, 18.4, 58.0, 'piedA')

    # ---- le corps : tenue blanche, gilet à capteurs roses, médaillon fricadelle
    D.calque('Corps', 'Corps')
    D.rect(23.8, 19.0, 28.6, 23.4, 'cou')
    D.poly([(17.0, 22.6), (33.6, 22.4), (35.8, 24.8), (35.0, 31.0), (33.6, 41.2), (18.0, 41.4), (16.4, 31.0),
            (15.0, 25.0)], 'tenue')
    D.poly([(16.4, 23.2), (23.2, 23.0), (24.0, 39.8), (17.8, 40.0), (16.2, 31.0)], 'gilet')
    D.poly([(29.0, 23.0), (34.4, 23.4), (34.6, 31.0), (33.4, 39.8), (28.4, 40.0)], 'gilet')
    D.trait([(23.0, 23.4), (23.6, 39.4)], .5, 'gilet:hi')
    D.trait([(29.2, 23.4), (28.8, 39.4)], .5, 'gilet:hi')
    for (x, y) in ((20.0, 27.2), (31.4, 27.0), (20.4, 34.6), (31.0, 34.4)):
        D.poly(ellipse_pts(x, y, 1.4, 1.4), 'capteur:deep')
        D.poly(ellipse_pts(x, y, .9, .9), 'capteur')
        D.rect(x - .5, y - .5, x, y, 'capteur:hi')
    D.trait([(25.0, 26.0), (25.4, 36.0)], .45, 'tenue:shade')                           # le pli de la tunique
    # le nœud de la cape au cou
    D.poly(ellipse_pts(24.2, 22.8, 1.6, 1.2), 'cape')
    D.poly(ellipse_pts(28.2, 22.8, 1.6, 1.2), 'cape')
    D.poly(ellipse_pts(26.2, 23.0, 1.1, 1.1), 'cape:deep')
    # le médaillon : une fricadelle dorée au bout d'un cordon
    D.trait([(24.0, 23.6), (26.2, 28.0), (28.4, 23.6)], .5, 'cordon')
    D.poly([(24.0, 28.2), (28.4, 27.8), (28.8, 29.8), (24.4, 30.2)], 'medaille')
    D.rect(24.8, 28.6, 27.8, 29.0, 'medaille:hi')
    D.poly([(18.0, 39.6), (33.6, 39.4), (33.6, 41.6), (18.0, 41.8)], 'ceinture')
    D.rect(25.0, 39.8, 26.8, 41.4, 'medaille')

    # ---- la tête rousse, les mèches en pointes
    D.calque('Tête', 'Tête')
    D.poly(ellipse_pts(26.4, 13.4, 7.4, 7.6), 'visage')
    D.poly(ellipse_pts(27.8, 17.4, 5.6, 4.6), 'visage')                               # la mâchoire, le menton
    D.poly([(20.8, 17.0), (17.4, 15.0), (18.6, 12.8), (14.6, 11.2), (18.4, 9.6), (15.6, 5.4), (20.6, 6.6),
            (20.6, 1.6), (24.6, 4.8), (27.4, .2), (29.0, 4.6), (33.6, 2.0), (32.8, 6.4), (37.0, 6.6),
            (34.0, 9.4), (36.2, 11.6), (32.2, 11.0), (31.0, 13.4), (29.2, 10.8), (27.0, 12.8), (25.8, 10.4),
            (23.4, 13.0), (22.6, 11.2), (21.8, 17.0)], 'cheveux')
    for (a, b) in (((18.2, 9.0), (22.4, 7.0)), ((21.6, 3.2), (24.2, 6.6)), ((27.4, 1.6), (28.6, 5.6)),
                   ((32.4, 3.4), (31.6, 6.8))):
        D.trait([a, b], .7, 'cheveux:hi')                                                # les reflets des mèches
    D.trait([(24.0, 11.0), (25.4, 9.0)], .5, 'cheveux:deep')
    D.poly(ellipse_pts(21.6, 15.4, 1.6, 2.2), 'visage:shade')                          # l'oreille
    D.rect(21.2, 15.0, 21.8, 16.2, 'visage:deep')
    cles = {'W': 'blanc', 'i': 'iris', 'k': 'trait', 's': 'visage:shade', 't': 'tache', 'b': 'bouche',
            'd': 'dents', 'r': 'blanc'}
    if P['visage'] == 'cri':
        D.motif(64, 35, 16, ["kk      k", " kkk  kkk", "   k  k"], cles)                     # sourcils furieux
        D.motif(64, 35, 19, ["kkkk  kkkk", "WWiik Wiik", " Wii   ii"], cles)
        D.motif(64, 38, 24, ["bbbbb", "bddddb", "bbbbbb", " bbbb"], cles)
    else:
        D.motif(64, 35, 16, ["kkkk  kkkk", "    k"], cles)                                 # le sourcil sûr de lui
        D.motif(64, 35, 18, ["          ", "kkkk  kkkk", "WriiW Wrii", " Wii   Wi"], cles)
        D.motif(64, 40, 26, ["    b", "bbbb"], cles)                                        # le sourire en coin
    D.motif(64, 35, 23, [" t t  t"], cles)                                                   # les taches de rousseur
    D.motif(64, 44, 22, [" s", "ss"], cles)

    # ---- le bras proche et l'AK doré, tenu à la hanche, canon devant
    D.calque('Bras proche', 'Bras proche')
    D.poly([(9.6, 37.0), (14.6, 37.6), (14.4, 40.0), (10.0, 41.6)], 'akfonce')         # la crosse en bois
    D.trait([(10.4, 38.2), (13.8, 38.6)], .4, 'akfonce:hi')
    D.poly([(14.4, 37.2), (27.6, 37.6), (27.4, 40.0), (14.4, 39.8)], 'ak')             # la carcasse
    D.rect(15.0, 37.6, 26.8, 38.1, 'ak:hi')
    D.poly([(22.0, 37.0), (27.6, 37.2), (27.6, 38.0), (22.0, 37.8)], 'akfonce')        # le garde-main
    D.rect(27.2, 38.0, 31.8, 39.0, 'ak')                                                # le canon
    D.rect(30.6, 37.0, 31.2, 38.0, 'ak:deep')                                           # le guidon
    D.poly([(21.0, 39.8), (23.2, 39.8), (24.8, 44.4), (22.6, 44.8)], 'akfonce')        # le chargeur courbe
    D.rect(17.4, 39.6, 18.8, 42.4, 'akfonce')                                           # la poignée
    membre(D, BRAS['A'], (5.0, 4.4), 'brasA')
    D.trait([(16.8, 27.0), (16.0, 30.6)], .45, 'brasA:shade')
    D.poly(ellipse_pts(18.0, 39.0, 2.3, 2.3), 'mainA')
    return D


PARTIES = ['Cape', 'Bras lointain', 'Jambe lointaine', 'Jambe proche', 'Corps', 'Tête', 'Bras proche']
DEVANT = ('Bras proche',)


def rendu(nom='normale'):
    return rendre(formes(nom), PARTIES)


def sans_devant(nom='normale'):
    return rendre_sans(formes(nom), PARTIES, DEVANT)


CLE = 'noe:64x80:normale'
NOM_JS = 'NOE_HD'
SORTIE = 'noe-hd-anim.donnees.js'
FLOTTANT = None
VARIANTE_PIECE = 'tete'
REDRESSER = {'tete': 8}

_D = {}


def _charger():
    if not _D:
        d, vis = B.charger(MOI, 'normale', {'cri': 'cri'})
        _D.update(dessin=d, visages=vis)
    return _D


def dessin():
    return _charger()['dessin']


VISAGES = _charger()['visages']
CONTOURS = B.contours(MOI, 'normale')

U = lambda p: (round(p[0] * 4 / 3, 1), round(p[1] * 4 / 3, 1))
EP_L, CO_L, MA_L = U(BRAS['B'][0]), U(BRAS['B'][1]), U(BRAS['B'][2])
EP_P, CO_P, MA_P = U(BRAS['A'][0]), U(BRAS['A'][1]), U(BRAS['A'][2])
# l'AK suit l'avant-bras
avant_l = B.plus_pres((CO_L, MA_L), (EP_L, CO_L))
# l'AK suit l'avant-bras proche
avant_p = lambda x, y: y >= 48 or B.plus_pres((CO_P, MA_P), (EP_P, CO_P))(x, y)
GENOU = 65

PIECES = [
    ('cape',          'torse',        U((24.0, 22.6)), 'Cape',          lambda x, y: True),
    ('bras_l_haut',   'torse',        EP_L,          'Bras lointain',   lambda x, y: not avant_l(x, y)),
    ('bras_l_avant',  'bras_l_haut',  CO_L,          'Bras lointain',   avant_l),
    ('cuisse_l',      'bassin',       U(JAMBE['B'][0]), 'Jambe lointaine', lambda x, y: y <= GENOU),
    ('tibia_l',       'cuisse_l',     U(JAMBE['B'][1]), 'Jambe lointaine', lambda x, y: y > GENOU),
    ('cuisse_p',      'bassin',       U(JAMBE['A'][0]), 'Jambe proche',    lambda x, y: y <= GENOU),
    ('tibia_p',       'cuisse_p',     U(JAMBE['A'][1]), 'Jambe proche',    lambda x, y: y > GENOU),
    ('torse',         'bassin',       U((25.0, 40.6)), 'Corps',           lambda x, y: True),
    ('tete',          'torse',        U((26.2, 21.6)), 'Tete',            lambda x, y: True),
    ('bras_p_haut',   'torse',        EP_P,          'Bras proche',     lambda x, y: not avant_p(x, y)),
    ('bras_p_avant',  'bras_p_haut',  CO_P,          'Bras proche',     avant_p),
]
RACINE = ('bassin', U((25.0, 40.6)))
# sa traînée : l'orange de la sauce andalouse
FANTOME = {'couleur': '#ffb466', 'force': .7, 'opacite': .36}

REPOS_BRAS = {'p': C.repos_bras(EP_P, CO_P, MA_P), 'l': C.repos_bras(EP_L, CO_L, MA_L)}
bras = C.outil_bras(REPOS_BRAS)
RP, RL = REPOS_BRAS['p'], REPOS_BRAS['l']


def completer(pieces, devant):
    B.peindre_dessous(pieces, devant, dessin(), sans_devant('normale'), (('Corps', 'torse'), ('Cape', 'cape'), ('Jambe proche', 'cuisse_p'), ('Jambe lointaine', 'cuisse_l')),
                      lambda n: n.startswith('bras_p'))


def cache_permis(nom, devant):
    if nom == 'torse' and devant.startswith('bras_p'): return False
    if nom == 'cape': return False
    if nom.startswith(('cuisse', 'tibia')) and devant in ('torse', 'bras_p_avant', 'bras_p_haut'): return False
    return True


def vivant(nom, t):
    """La cape ondule, claque en courant."""
    if nom.startswith('attente'): return {'cape': 4 + 5 * math.sin(2 * math.pi * t)}
    if nom.startswith('course'): return {'cape': 26 + 6 * math.sin(4 * math.pi * t)}
    if nom == 'dash': return {'cape': 40}
    if nom == 'plongeon': return {'cape': -10 + 14 * t}
    if nom == 'a_terre': return {'cape': -24}
    if nom == 'dash_arriere': return {'cape': -6}
    if nom == 'etourdi': return {'cape': 8 * math.sin(2 * math.pi * t)}
    return {'cape': 12}


P = C.pose
# l'AK est dans la main PROCHE : son angle = celui de l'avant-bras - 69°
EPAULE = bras('p', 84, 6, 0)                     # l'AK présenté en travers de la poitrine, canon en l'air
HANCHE = bras('l', RL[0], RL[1])                 # l'autre poing sur la hanche
CAMPE = {'cuisse_p': -4, 'tibia_p': 2, 'cuisse_l': 4, 'tete': -5, 'torse': -2}


def _c(**k):
    d = dict(CAMPE); d.update(k); return d


# L'attente : la pose héroïque, campé, l'AK en travers, le menton levé ; la
# cape ondule et il fait sauter l'arme d'un coup de poignet.
ATTENTE = [
    (0, P(_c(), EPAULE, HANCHE)),
    (.3, P(_c(tete=-7, torse=-3), bras('p', 80, -4, -3), HANCHE, decal={'torse': (0, -1)})),
    (.42, P(_c(tete=-6, torse=-3), bras('p', 82, 0, -3), HANCHE, decal={'torse': (0, -1)})),
    (.6, P(_c(), EPAULE, HANCHE)),
    (.8, P(_c(tete=-6, torse=-1), EPAULE, HANCHE, sx=1.02)),
]

# Le lancer : il épaule et tire, deux reculs secs, la tête qui encaisse.
VISE = bras('p', -6, 69, 4)
RECUL = bras('p', -14, 56, 0)
LANCER = [
    (0, P({'torse': 4, 'cuisse_p': -14, 'tibia_p': 10, 'cuisse_l': 16}, VISE, HANCHE, x=1)),
    (.15, P({'torse': -4, 'tete': -6, 'cuisse_p': -14, 'tibia_p': 10, 'cuisse_l': 16}, RECUL, HANCHE, x=-2)),
    (.3, P({'torse': 4, 'cuisse_p': -14, 'tibia_p': 10, 'cuisse_l': 16}, VISE, HANCHE, x=1)),
    (.45, P({'torse': -4, 'tete': -6, 'cuisse_p': -14, 'tibia_p': 10, 'cuisse_l': 16}, RECUL, HANCHE, x=-2)),
    (1, P(_c(), EPAULE, HANCHE)),
]

# La charge : l'AK levé au ciel, le cri de guerre.
CHARGE = [
    (0, P(_c(), EPAULE, HANCHE)),
    (1, P({'torse': -8, 'tete': -12, 'cuisse_p': -10, 'tibia_p': 8, 'cuisse_l': 10},
          bras('p', -100, -24, -8), bras('l', 100, 50, -8), rot=-2, y=-1)),
]

# Le dash : il fonce l'arme en avant, la cape qui claque.
DASH = [
    (0, P({'torse': 6, 'cuisse_p': -14, 'tibia_p': 22, 'cuisse_l': -6, 'tibia_l': 18}, VISE, HANCHE,
          y=2, sx=1.05, sy=.94)),
    (.25, P({'torse': 10, 'tete': -6, 'cuisse_p': -42, 'tibia_p': 48, 'cuisse_l': 34, 'tibia_l': 30},
            bras('p', 10, 70, 18), bras('l', 160, 150, 18), rot=16, x=4, y=-3)),
    (.6, P({'torse': 10, 'tete': -6, 'cuisse_p': -36, 'tibia_p': 42, 'cuisse_l': 30, 'tibia_l': 26},
           bras('p', 12, 72, 16), bras('l', 158, 150, 16), rot=14, x=5, y=-1)),
    (1, P(_c(), EPAULE, HANCHE, rot=4, x=2)),
]

ANIMS, TENIR = C.standard(bras, tenir=bras('l', 40, -10), jambes=.9, vivant=vivant, dash=DASH, attente=ATTENTE,
                          lancer=LANCER, charge=CHARGE, tete_course=-3,
                          bras_course=lambda s, corps: (bras('p', 84 + 6 * s, 6 + 8 * s, corps),
                                                        bras('l', RL[0] - 40 * s, RL[1] - 50 * s, corps)))
ANIMS['lancer']['images'] = [0, .15, .3, .45, .75]
ANIMS['lancer']['tete'] = [(0, 'cri')]
ANIMS['charge']['tete'] = [(0, 'normale'), (.4, 'cri')]
ANIMS['dash']['tete'] = [(0, 'cri')]


def disque_dans(nom):
    return 'bras_l_avant', MA_L, 2


AU_SOL = [('a_terre', 'toutes'), ('plongeon', [-1]), ('plongeon', 'pas_dessous'), ('dash', 'pas_dessous'),
          ('lancer', 'pas_dessous')]
