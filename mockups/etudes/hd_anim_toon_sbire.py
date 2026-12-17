# -*- coding: utf-8 -*-
# LE SBIRE TOON HD (17/12/2026) — chapitre 8, « Forgotten World », le
# quartier dessin animé des années 30, en noir et blanc. Ennemi. Dessin ET
# fiche d'animation dans ce même fichier (lu par hd_anim.py, qui sort
# js/render/hd/donnees/toon_sbire.js).
# Le dessin (repère 48 x 60, sol en y = 60, rendu 64 x 80) :
#   - un corps de HARICOT noir en caoutchouc, le ventre crème ;
#   - la tête ronde, le masque crème, les yeux « TARTE COUPÉE », le grand
#     sourire, le petit nez en bouton ;
#   - le CHAPEAU MELON cabossé, de travers ;
#   - les bras-TUYAUX sans coude, les GANTS blancs à trois traits ;
#   - les jambes-tuyaux, les grosses chaussures rondes.
# Deux visages : « normale » (le sourire) et « crie » (la bouche grande ouverte).
# Ses gestes :
#   - à l'attente il REBONDIT en rythme sur place, comme dans tous les vieux
#     cartoons : il s'écrase, il s'étire, le chapeau qui saute ;
#   - le lancer : un grand moulinet du bras-tuyau ;
#   - la charge : il se tord comme un ressort ; le dash : il file, étiré.
import sys, math
import hd_anim_commun as C
import hd_bestiaire as B
from hd_formes import Dessin, ton, ellipse_pts, membre, rendre
from hd_bestiaire import rendre_sans

MOI = sys.modules[__name__]

NOIR = ('#6e6a66', '#2a2826', '#1e1c1b', '#141312', '#040404')
NOIR_LOIN = ('#5e5a56', '#222020', '#181716', '#100f0e', '#030303')
CREME = ('#ffffff', '#efede4', '#cecbbf', '#9a978c', '#3c3a34')
GRIS = ('#d8d6d0', '#8e8b86', '#6c6964', '#4a4845', '#161514')

MAT = {
    'brasB': ton(*NOIR_LOIN, seuils=(.3, .6, .86), groupe='brasB'),
    'gantB': ton(*CREME, seuils=(.3, .62, .88), groupe='gantB'),
    'jambeB': ton(*NOIR_LOIN, seuils=(.3, .6, .86), groupe='jambeB'),
    'piedB': ton(*NOIR_LOIN, seuils=(.3, .62, .88), groupe='piedB'),
    'jambeA': ton(*NOIR, seuils=(.28, .58, .86), groupe='jambeA'),
    'piedA': ton(*NOIR, seuils=(.3, .62, .88), groupe='piedA'),
    'corps': ton(*NOIR, seuils=(.24, .56, .84), groupe='corps'),
    'ventre': ton(*CREME, seuils=(.3, .62, .88), groupe='ventre'),
    'tete': ton(*NOIR, seuils=(.24, .56, .84), groupe='tete'),
    'masque': ton(*CREME, seuils=(.24, .6, .88), groupe='masque'),
    'chapeau': ton(*GRIS, seuils=(.26, .56, .84), groupe='chapeau'),
    'oeil': ton('#3a3a3a', '#060606', '#060606', '#060606', '#000000', separe=False),
    'blanc': ton('#ffffff', '#ffffff', CREME[1], CREME[2], CREME[4], separe=False),
    'bouche': ton(GRIS[3], '#2a1a1a', '#1a0c0c', '#100606', '#000000', separe=False),
    'langue': ton('#d8d0cc', '#a8a09c', '#888080', '#605858', '#201c1c', separe=False),
    'brasA': ton(*NOIR, seuils=(.28, .6, .86), groupe='brasA'),
    'gantA': ton(*CREME, seuils=(.28, .6, .88), groupe='gantA'),
}

POSES = {'normale': dict(visage='normale'), 'crie': dict(visage='crie')}

# les bras-tuyaux : épaule, milieu (une courbe douce), main
BRAS = {'B': [(31.6, 27.0), (35.0, 32.0), (35.6, 37.8)],
        'A': [(19.6, 27.2), (16.0, 32.2), (15.6, 38.0)]}
JAMBE = {'B': [(28.0, 43.0), (29.0, 50.0), (29.4, 55.6)],
         'A': [(23.0, 43.2), (22.2, 50.2), (21.6, 55.8)]}


def chaussure(D, x, y, m):
    """La grosse chaussure ronde de cartoon."""
    D.poly(ellipse_pts(x + 2.2, y - .6, 5.0, 2.8), m)
    D.rect(x - 2.8, y + .6, x + 7.0, y + 2.0, m + ':deep')
    D.poly(ellipse_pts(x + 3.6, y - 1.8, 1.6, .9), m + ':hi')


def gant(D, x, y, m, k=1.0):
    D.poly(ellipse_pts(x, y, 2.6 * k, 2.4 * k), m)
    D.rect(x - 2.4 * k, y - 2.9 * k, x + 2.4 * k, y - 1.7 * k, m)                     # le revers évasé
    D.trait([(x - 2.4 * k, y - 1.7 * k), (x + 2.4 * k, y - 1.7 * k)], .35, m + ':shade')
    for dx in (-.9, .4):                                                                # les trois traits du dos
        D.trait([(x + dx, y - .6), (x + dx, y + .8)], .3, m + ':deep')
    D.poly(ellipse_pts(x - .8, y - .6, .8, .6, 8), m + ':hi')


def formes(nom='normale'):
    P = POSES[nom]
    D = Dessin(MAT)

    D.calque('Bras lointain', 'Bras lointain')
    membre(D, BRAS['B'], (2.2, 2.2), 'brasB')
    gant(D, 35.6, 39.4, 'gantB', 1.05)

    D.calque('Jambe lointaine', 'Jambe lointaine')
    membre(D, JAMBE['B'], (2.6, 2.4), 'jambeB')
    chaussure(D, 29.4, 57.6, 'piedB')
    D.calque('Jambe proche', 'Jambe proche')
    membre(D, JAMBE['A'], (2.8, 2.6), 'jambeA')
    chaussure(D, 21.6, 57.8, 'piedA')

    # ---- le corps de haricot, le ventre crème
    D.calque('Corps', 'Corps')
    D.poly(ellipse_pts(25.8, 33.4, 7.2, 10.6), 'corps')
    D.poly(ellipse_pts(24.8, 40.0, 7.4, 4.6), 'corps')                                  # le bas du haricot, plus lourd
    D.poly(ellipse_pts(27.4, 37.0, 4.2, 5.8), 'ventre')
    D.trait([(20.6, 30.0), (20.4, 39.0)], .6, 'corps:hi')
    D.poly(ellipse_pts(21.6, 29.4, 1.4, 2.4), 'corps:hi')                               # le reflet de caoutchouc
    D.poly(ellipse_pts(26.2, 39.6, 2.0, 2.0), 'ventre:hi')

    # ---- la tête : masque crème, yeux tarte coupée, chapeau melon cabossé
    D.calque('Tête', 'Tête')
    D.poly(ellipse_pts(26.4, 15.0, 7.4, 7.0), 'tete')
    D.poly([(22.2, 14.6), (24.2, 11.4), (27.2, 13.4), (30.0, 11.0), (33.0, 13.6), (33.6, 18.4), (30.8, 21.6),
            (25.6, 22.0), (22.4, 19.4)], 'masque')
    D.poly(ellipse_pts(33.8, 16.6, 1.5, 1.3), 'oeil')                                   # le nez-bouton
    D.poly(ellipse_pts(33.4, 16.2, .5, .4, 8), 'oeil:hi')
    D.trait([(20.4, 12.0), (20.2, 17.0)], .6, 'tete:hi')
    # le chapeau melon, cabossé, de travers
    D.poly([(19.6, 9.6), (33.0, 8.0), (33.4, 9.4), (20.0, 11.2)], 'chapeau')              # le bord
    D.poly([(21.6, 9.6), (22.4, 4.6), (25.2, 2.6), (27.6, 4.0), (29.4, 2.8), (31.6, 4.8), (31.8, 8.6)],
           'chapeau')
    D.poly([(25.2, 2.8), (27.6, 4.2), (26.8, 5.4)], 'chapeau:deep')                     # la bosse enfoncée
    D.trait([(22.0, 8.2), (31.8, 7.0)], .8, 'chapeau:deep')                             # le ruban
    D.trait([(23.0, 5.0), (23.4, 7.4)], .5, 'chapeau:hi')
    cles = {'k': 'oeil', 'W': 'blanc', 'b': 'bouche', 'l': 'langue', 'd': 'blanc', 's': 'masque:shade'}
    # les yeux « tarte coupée » : ovale noir, une part blanche découpée
    D.motif(64, 34, 16, ["kkk  kkk",
                         "kWk  kkW",
                         "kkk  kkk",
                         "kkk  kkk",
                         " k    k"], cles)
    if P['visage'] == 'crie':
        D.motif(64, 34, 24, [" bbbbbb",
                             "bdbbbbdb",
                             "bbbbbbbb",
                             " bbllbb",
                             "  bbbb"], cles)
    else:
        D.motif(64, 32, 24, ["b        b",
                             " bbbbbbbb",
                             "  bbllbb",
                             "   bbbb"], cles)

    # ---- le bras proche
    D.calque('Bras proche', 'Bras proche')
    membre(D, BRAS['A'], (2.4, 2.4), 'brasA')
    D.trait([(19.0, 28.2), (16.4, 32.0)], .4, 'brasA:hi')
    gant(D, 15.6, 39.6, 'gantA', 1.15)
    return D


PARTIES = ['Bras lointain', 'Jambe lointaine', 'Jambe proche', 'Corps', 'Tête', 'Bras proche']
DEVANT = ('Bras proche',)


def rendu(nom='normale'):
    return rendre(formes(nom), PARTIES)


def sans_devant(nom='normale'):
    return rendre_sans(formes(nom), PARTIES, DEVANT)


CLE = 'toon_sbire:64x80:normale'
NOM_JS = 'TOON_SBIRE_HD'
SORTIE = 'toon_sbire-hd-anim.donnees.js'
FLOTTANT = None
VARIANTE_PIECE = 'tete'
REDRESSER = {'tete': 10}

_D = {}


def _charger():
    if not _D:
        d, vis = B.charger(MOI, 'normale', {'crie': 'crie'})
        _D.update(dessin=d, visages=vis)
    return _D


def dessin():
    return _charger()['dessin']


VISAGES = _charger()['visages']
CONTOURS = B.contours(MOI, 'normale')

U = lambda p: (round(p[0] * 4 / 3, 1), round(p[1] * 4 / 3, 1))
EP_L, CO_L, MA_L = U(BRAS['B'][0]), U(BRAS['B'][1]), U(BRAS['B'][2])
EP_P, CO_P, MA_P = U(BRAS['A'][0]), U(BRAS['A'][1]), U(BRAS['A'][2])
avant_l = B.plus_pres((CO_L, MA_L), (EP_L, CO_L))
avant_p = B.plus_pres((CO_P, MA_P), (EP_P, CO_P))
GENOU = 67
TOUT = lambda x, y: True

PIECES = [
    ('bras_l_haut',   'torse',        EP_L,          'Bras lointain',   lambda x, y: not avant_l(x, y)),
    ('bras_l_avant',  'bras_l_haut',  CO_L,          'Bras lointain',   avant_l),
    ('cuisse_l',      'bassin',       U(JAMBE['B'][0]), 'Jambe lointaine', lambda x, y: y <= GENOU),
    ('tibia_l',       'cuisse_l',     U(JAMBE['B'][1]), 'Jambe lointaine', lambda x, y: y > GENOU),
    ('cuisse_p',      'bassin',       U(JAMBE['A'][0]), 'Jambe proche',    lambda x, y: y <= GENOU),
    ('tibia_p',       'cuisse_p',     U(JAMBE['A'][1]), 'Jambe proche',    lambda x, y: y > GENOU),
    ('torse',         'bassin',       U((25.6, 43.0)), 'Corps',           TOUT),
    ('tete',          'torse',        U((26.4, 22.6)), 'Tete',            TOUT),
    ('bras_p_haut',   'torse',        EP_P,          'Bras proche',     lambda x, y: not avant_p(x, y)),
    ('bras_p_avant',  'bras_p_haut',  CO_P,          'Bras proche',     avant_p),
]
RACINE = ('bassin', U((25.6, 43.0)))
# sa traînée : le gris de la vieille pellicule
FANTOME = {'couleur': '#cecbbf', 'force': .7, 'opacite': .36}

REPOS_BRAS = {'p': C.repos_bras(EP_P, CO_P, MA_P), 'l': C.repos_bras(EP_L, CO_L, MA_L)}
bras = C.outil_bras(REPOS_BRAS)
RP, RL = REPOS_BRAS['p'], REPOS_BRAS['l']


def completer(pieces, devant):
    B.peindre_dessous(pieces, devant, dessin(), sans_devant('normale'),
                      (('Corps', 'torse'), ('Jambe proche', 'cuisse_p'), ('Jambe lointaine', 'cuisse_l')),
                      lambda n: n.startswith('bras_p'))


def cache_permis(nom, devant):
    if nom == 'torse' and devant.startswith('bras_p'): return False
    if nom.startswith(('cuisse', 'tibia')) and devant in ('torse', 'bras_p_avant', 'bras_p_haut'):
        return False
    return True


P = C.pose
REPOS = (bras('l', RL[0], RL[1]), bras('p', RP[0], RP[1]))


def rebond(i, n=8):
    """Le rebond des vieux cartoons, deux par boucle : il s'écrase au sol,
    il s'étire en l'air, les bras-tuyaux qui battent la mesure."""
    t = i / n
    h = abs(math.sin(2 * math.pi * t))                    # 0 au sol, 1 en haut
    ecrase = 1 - h
    plie = 14 * ecrase
    q = {'cuisse_p': -plie, 'tibia_p': 2 * plie, 'cuisse_l': -plie * .8, 'tibia_l': 1.6 * plie,
         'tete': -4 * h + 3 * ecrase}
    bp = bras('p', RP[0] - 30 * h, RP[1] - 60 * h)
    bl = bras('l', RL[0] + 24 * h, RL[1] + 50 * h)
    return P(q, bp, bl, y=-4 * h + 1.5 * ecrase, sx=1 + .1 * ecrase - .05 * h, sy=1 - .1 * ecrase + .07 * h,
             decal={'tete': (0, -1.5 * h)})


ATTENTE = [(i / 8, rebond(i)) for i in range(8)]

# Le lancer : un grand moulinet du bras-tuyau.
LANCER = [
    (0, P({'torse': -10, 'tete': -6, 'cuisse_p': -8, 'tibia_p': 8, 'cuisse_l': 10},
          bras('l', -150, -120, -10), bras('p', 60, 30, -10), rot=-4, x=-2, sx=.94, sy=1.06)),
    (.3, P({'torse': 14, 'tete': 6, 'cuisse_p': -24, 'tibia_p': 14, 'cuisse_l': 18, 'tibia_l': 8},
           bras('l', -10, 10, 14), bras('p', 150, 130, 14), rot=6, x=3, sx=1.08, sy=.94)),
    (.65, P({'torse': 10, 'tete': 4, 'cuisse_p': -22, 'tibia_p': 12, 'cuisse_l': 16, 'tibia_l': 8},
            bras('l', 0, 20, 12), bras('p', 140, 120, 12), rot=5, x=3)),
    (1, P({}, *REPOS)),
]

# La charge : il se tord comme un ressort.
CHARGE = [
    (0, P({}, *REPOS)),
    (1, P({'torse': -10, 'tete': -10, 'cuisse_p': -20, 'tibia_p': 30, 'cuisse_l': 14, 'tibia_l': 20},
          bras('l', -120, -170, -10), bras('p', 140, 170, -10), rot=-4, y=3, sx=1.12, sy=.86)),
]

# Le dash : il file, tout étiré.
DASH = [
    (0, P({'torse': 6, 'cuisse_p': -14, 'tibia_p': 22, 'cuisse_l': -6, 'tibia_l': 18},
          bras('l', 120, 90, 6), bras('p', 110, 80, 6), y=2, sx=1.1, sy=.9)),
    (.25, P({'torse': 16, 'tete': -10, 'cuisse_p': -44, 'tibia_p': 40, 'cuisse_l': 36, 'tibia_l': 30},
            bras('l', 170, 175, 20), bras('p', 175, 178, 20), rot=18, x=5, y=-2, sx=1.12, sy=.9)),
    (.6, P({'torse': 14, 'tete': -8, 'cuisse_p': -38, 'tibia_p': 36, 'cuisse_l': 30, 'tibia_l': 26},
           bras('l', 168, 172, 18), bras('p', 172, 176, 18), rot=16, x=6, y=-1, sx=1.08, sy=.94)),
    (1, P({'torse': 3}, *REPOS, rot=4, x=2)),
]

ANIMS, TENIR = C.standard(bras, tenir=bras('l', 40, -10), jambes=1.1, dash=DASH, attente=ATTENTE,
                          lancer=LANCER, charge=CHARGE, tete_course=-4)
ANIMS['attente']['duree'] = 1.2
ANIMS['lancer']['images'] = [0, .15, .32, .7]
ANIMS['attente']['tete'] = [(0, 'normale')]
ANIMS['lancer']['tete'] = [(.1, 'crie')]
ANIMS['charge']['tete'] = [(0, 'normale'), (.6, 'crie')]
ANIMS['dash']['tete'] = [(0, 'crie')]


def disque_dans(nom):
    return 'bras_l_avant', MA_L, 2


AU_SOL = [('a_terre', 'toutes'), ('plongeon', [-1]), ('plongeon', 'pas_dessous'), ('dash', 'pas_dessous'),
          ('lancer', 'pas_dessous'), ('attente', 'pas_dessous')]
