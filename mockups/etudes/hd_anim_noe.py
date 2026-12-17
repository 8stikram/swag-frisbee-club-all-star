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
    'cheveux': ton(*ROUX, seuils=(.26, .56, .84), groupe='cheveux'),
    'blanc': ton('#ffffff', '#ffffff', '#e4e6f0', '#c0c4d4', '#6a6e80', separe=False),
    'iris': ton('#9ae890', '#3a9a4a', '#2a7a3a', '#1a5228', '#0a2410', separe=False),
    'trait': ton('#7a3a1a', '#4a200c', '#4a200c', '#4a200c', '#200c04', separe=False),
    'bouche': ton('#a8645a', '#7a3a30', '#5e2a22', '#421c16', '#200a06', separe=False),
    'dents': ton('#ffffff', '#fffcf0', '#e6e0cc', '#c0b8a4', '#6a6050', separe=False),
    'brasA': ton(*BLANC, seuils=(.28, .6, .86), groupe='brasA'),
    'mainA': ton(*PEAU, seuils=(.3, .62, .88), groupe='mainA'),
}

POSES = {'normale': dict(visage='normale'), 'cri': dict(visage='cri')}

# le bras lointain tient l'AK le long du corps, canon vers l'avant et le bas
BRAS = {'B': [(30.6, 24.4), (33.0, 31.0), (34.6, 36.0)],
        'A': [(19.0, 24.6), (15.8, 30.6), (18.8, 35.4)]}      # le poing sur la hanche
JAMBE = {'B': [(28.0, 39.6), (29.0, 48.2), (28.8, 56.6)],
         'A': [(21.2, 39.6), (20.6, 48.2), (19.8, 56.8)]}     # campé, jambes écartées


def botte(D, x, y, m):
    D.poly([(x - 2.4, y - 4.6), (x + 2.2, y - 4.6), (x + 2.4, y - 1.6), (x + 4.8, y - 1.0), (x + 5.0, y + 1.4),
            (x - 2.6, y + 1.4)], m)


def formes(nom='normale'):
    P = POSES[nom]
    D = Dessin(MAT)

    # ---- la cape de sauce andalouse, derrière tout
    D.calque('Cape', 'Cape')
    D.poly([(17.6, 22.4), (27.0, 22.2), (24.0, 34.0), (22.4, 44.0), (20.4, 51.6), (17.8, 50.0), (15.4, 52.4),
            (12.8, 50.4), (10.0, 52.0), (9.4, 46.0), (11.6, 36.0), (14.2, 27.0)], 'cape')
    D.trait([(14.0, 30.0), (11.4, 48.6)], .8, 'cape:hi')
    D.trait([(17.6, 32.0), (15.2, 49.6)], .7, 'cape:shade')

    # ---- l'AK doré et le bras lointain
    D.calque('Bras lointain', 'Bras lointain')
    D.poly([(30.4, 35.2), (41.6, 36.2), (41.4, 37.8), (30.2, 37.0)], 'ak')             # le corps
    D.rect(41.0, 36.4, 44.4, 37.2, 'ak')                                                # le canon
    D.poly([(26.2, 34.4), (30.6, 35.2), (30.4, 37.4), (26.6, 38.6)], 'ak')              # la crosse
    D.poly([(35.4, 37.4), (37.2, 37.6), (38.4, 41.4), (36.6, 41.6)], 'akfonce')        # le chargeur courbe
    D.rect(32.4, 37.0, 33.4, 39.0, 'akfonce')                                           # la poignée
    membre(D, BRAS['B'], (3.8, 3.4), 'brasB')
    D.poly(ellipse_pts(34.4, 36.4, 1.8, 1.8), 'mainB')

    D.calque('Jambe lointaine', 'Jambe lointaine')
    membre(D, JAMBE['B'], (4.0, 3.6), 'jambeB')
    botte(D, 29.0, 58.4, 'piedB')
    D.calque('Jambe proche', 'Jambe proche')
    membre(D, JAMBE['A'], (4.4, 3.8), 'jambeA')
    botte(D, 20.0, 58.6, 'piedA')

    # ---- le corps : tenue blanche, gilet, médaillon fricadelle
    D.calque('Corps', 'Corps')
    D.poly(ellipse_pts(25.2, 22.0, 2.4, 1.8), 'cou')
    D.poly([(18.0, 23.0), (31.8, 22.8), (32.4, 30.0), (31.0, 40.6), (19.0, 40.8), (17.6, 30.0)], 'tenue')
    D.poly([(18.2, 23.6), (23.0, 23.4), (23.4, 38.6), (18.8, 38.8), (17.8, 30.0)], 'gilet')
    D.poly([(27.6, 23.4), (31.6, 23.4), (32.2, 30.0), (31.0, 38.4), (27.2, 38.6)], 'gilet')
    for (x, y) in ((20.6, 27.0), (29.6, 26.8), (21.0, 34.4), (29.2, 34.2)):
        D.poly(ellipse_pts(x, y, .9, .9), 'capteur')
    # le médaillon : une fricadelle dorée au bout d'un cordon
    D.trait([(23.2, 23.4), (25.2, 27.4), (27.4, 23.4)], .5, 'cordon')
    D.poly([(23.4, 27.6), (27.4, 27.2), (27.8, 29.0), (23.8, 29.4)], 'medaille')
    D.rect(24.2, 28.0, 27.0, 28.4, 'medaille:hi')
    D.poly([(18.8, 38.4), (31.2, 38.2), (31.2, 40.4), (18.8, 40.6)], 'ceinture')

    # ---- la tête rousse
    D.calque('Tête', 'Tête')
    D.poly(ellipse_pts(25.6, 14.8, 6.0, 6.6), 'visage')
    D.poly([(19.2, 16.6), (16.4, 14.4), (17.6, 12.6), (14.4, 10.6), (18.0, 9.6), (16.8, 5.6), (21.0, 7.4),
            (22.2, 3.0), (25.4, 6.4), (28.6, 2.4), (29.4, 6.6), (33.6, 5.6), (32.0, 9.2), (34.2, 11.6),
            (31.0, 11.6), (30.0, 13.6), (28.2, 11.4), (26.2, 13.0), (24.8, 10.8), (22.6, 13.4), (21.8, 11.6),
            (21.0, 16.8)], 'cheveux')
    D.poly(ellipse_pts(20.6, 15.6, 1.4, 1.9), 'visage:shade')
    D.trait([(21.4, 7.8), (24.4, 6.6)], .6, 'cheveux:hi')
    cles = {'W': 'blanc', 'i': 'iris', 'k': 'trait', 's': 'visage:shade', 't': 'tache', 'b': 'bouche', 'd': 'dents'}
    D.motif(64, 33, 16, ["kkk  kk", "     "], cles)                                      # les sourcils droits
    D.motif(64, 33, 18, ["kkkk kkk", "WWii Wii", "Wiik Wik"], cles)
    D.motif(64, 33, 22, [" t t"], cles)                                                   # les taches de rousseur
    D.motif(64, 40, 22, ["s"], cles)
    if P['visage'] == 'cri':
        D.motif(64, 35, 25, ["bbbb", "bddb", " bb"], cles)
        D.motif(64, 33, 16, ["kk    k", "  kk kk"], cles)
    else:
        D.motif(64, 36, 26, ["bbb"], cles)

    # ---- le bras proche, poing sur la hanche
    D.calque('Bras proche', 'Bras proche')
    membre(D, BRAS['A'], (4.0, 3.6), 'brasA')
    D.poly(ellipse_pts(18.8, 35.8, 1.9, 1.9), 'mainA')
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
avant_l = lambda x, y: y >= 45 or B.plus_pres((CO_L, MA_L), (EP_L, CO_L))(x, y)
avant_p = B.plus_pres((CO_P, MA_P), (EP_P, CO_P))
GENOU = 65

PIECES = [
    ('cape',          'torse',        U((22.0, 23.0)), 'Cape',          lambda x, y: True),
    ('bras_l_haut',   'torse',        EP_L,          'Bras lointain',   lambda x, y: not avant_l(x, y)),
    ('bras_l_avant',  'bras_l_haut',  CO_L,          'Bras lointain',   avant_l),
    ('cuisse_l',      'bassin',       U(JAMBE['B'][0]), 'Jambe lointaine', lambda x, y: y <= GENOU),
    ('tibia_l',       'cuisse_l',     U(JAMBE['B'][1]), 'Jambe lointaine', lambda x, y: y > GENOU),
    ('cuisse_p',      'bassin',       U(JAMBE['A'][0]), 'Jambe proche',    lambda x, y: y <= GENOU),
    ('tibia_p',       'cuisse_p',     U(JAMBE['A'][1]), 'Jambe proche',    lambda x, y: y > GENOU),
    ('torse',         'bassin',       (32.0, 53.0),  'Corps',           lambda x, y: True),
    ('tete',          'torse',        (33.6, 29.0),  'Tete',            lambda x, y: True),
    ('bras_p_haut',   'torse',        EP_P,          'Bras proche',     lambda x, y: not avant_p(x, y)),
    ('bras_p_avant',  'bras_p_haut',  CO_P,          'Bras proche',     avant_p),
]
RACINE = ('bassin', (32.0, 53.0))
# sa traînée : l'orange de la sauce andalouse
FANTOME = {'couleur': '#ffb466', 'force': .7, 'opacite': .36}

REPOS_BRAS = {'p': C.repos_bras(EP_P, CO_P, MA_P), 'l': C.repos_bras(EP_L, CO_L, MA_L)}
bras = C.outil_bras(REPOS_BRAS)
RP, RL = REPOS_BRAS['p'], REPOS_BRAS['l']


def completer(pieces, devant):
    B.peindre_dessous(pieces, devant, dessin(), sans_devant('normale'), (('Corps', 'torse'),),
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
EPAULE = bras('l', 84, -16, 0)                   # l'AK présenté droit devant la poitrine, canon en l'air
HANCHE = bras('p', RP[0], RP[1])

# L'attente : la pose héroïque, l'AK sur l'épaule, le menton levé.
ATTENTE = [
    (0, P({'tete': -4}, EPAULE, HANCHE)),
    (.3, P({'tete': -6, 'torse': -2}, bras('l', 82, -20, -2), HANCHE, decal={'torse': (0, -1)})),
    (.6, P({'tete': -3}, EPAULE, HANCHE)),
    (.8, P({'tete': -5, 'torse': -1}, EPAULE, HANCHE, sx=1.02)),
]

# Le lancer : il épaule et tire, deux reculs secs.
VISE = bras('l', 8, 72, 4)
RECUL = bras('l', 16, 58, 0)
LANCER = [
    (0, P({'torse': 4, 'cuisse_p': -14, 'tibia_p': 10, 'cuisse_l': 16}, VISE, HANCHE, x=1)),
    (.15, P({'torse': -2, 'tete': -2, 'cuisse_p': -14, 'tibia_p': 10, 'cuisse_l': 16}, RECUL, HANCHE, x=-1)),
    (.3, P({'torse': 4, 'cuisse_p': -14, 'tibia_p': 10, 'cuisse_l': 16}, VISE, HANCHE, x=1)),
    (.45, P({'torse': -2, 'tete': -2, 'cuisse_p': -14, 'tibia_p': 10, 'cuisse_l': 16}, RECUL, HANCHE, x=-1)),
    (1, P({'tete': -4}, EPAULE, HANCHE)),
]

# La charge : l'AK levé au ciel, le cri de guerre.
CHARGE = [
    (0, P({'tete': -4}, EPAULE, HANCHE)),
    (1, P({'torse': -8, 'tete': -12, 'cuisse_p': -10, 'tibia_p': 8, 'cuisse_l': 10},
          bras('l', -96, -110, -8), bras('p', 100, 50, -8), rot=-2, y=-1)),
]

# Le dash : il fonce, la cape qui claque.
DASH = [
    (0, P({'torse': 6, 'cuisse_p': -14, 'tibia_p': 22, 'cuisse_l': -6, 'tibia_l': 18}, VISE, HANCHE,
          y=2, sx=1.05, sy=.94)),
    (.25, P({'torse': 10, 'tete': -6, 'cuisse_p': -42, 'tibia_p': 48, 'cuisse_l': 34, 'tibia_l': 30},
            bras('l', 20, 70, 18), bras('p', 160, 150, 18), rot=16, x=4, y=-3)),
    (.6, P({'torse': 10, 'tete': -6, 'cuisse_p': -36, 'tibia_p': 42, 'cuisse_l': 30, 'tibia_l': 26},
           bras('l', 22, 72, 16), bras('p', 158, 150, 16), rot=14, x=5, y=-1)),
    (1, P({'tete': -4}, EPAULE, HANCHE, rot=4, x=2)),
]

ANIMS, TENIR = C.standard(bras, tenir=bras('l', 40, -10), jambes=.9, vivant=vivant, dash=DASH, attente=ATTENTE,
                          lancer=LANCER, charge=CHARGE, tete_course=-3,
                          bras_course=lambda s, corps: (bras('p', RP[0] + 30 * s, RP[1] + 40 * s, corps),
                                                        bras('l', 84, -16, corps)))
ANIMS['lancer']['images'] = [0, .15, .3, .45, .75]
ANIMS['lancer']['tete'] = [(0, 'cri')]
ANIMS['charge']['tete'] = [(0, 'normale'), (.4, 'cri')]
ANIMS['dash']['tete'] = [(0, 'cri')]


def disque_dans(nom):
    return 'bras_l_avant', MA_L, 2


AU_SOL = [('a_terre', 'toutes'), ('plongeon', [-1]), ('plongeon', 'pas_dessous'), ('dash', 'pas_dessous'),
          ('lancer', 'pas_dessous')]
