# -*- coding: utf-8 -*-
# FLO HD (17/12/2026) — chapitre 6, « Laser Game ». Allié. Le facteur
# légendaire à la méta-conscience. Style Final Fantasy / Kingdom Hearts.
# Dessin ET fiche d'animation dans ce même fichier (lu par hd_anim.py, qui
# sort js/render/hd/donnees/flo.js).
# Le dessin (repère 48 x 60, sol en y = 60, rendu 64 x 80) :
#   - les cheveux bruns en mèches pointues (façon KH), les LUNETTES rondes,
#     la BARBE LÉGÈRE de trois jours, le petit sourire en coin ;
#   - la tenue de FACTEUR bleue (chemise, pantalon marine) sous le GILET de
#     laser game gris à CAPTEURS lumineux cyan ;
#   - la SACOCHE de toile beige en bandoulière, qui bat sur la hanche ;
#   - des baskets.
# Deux visages : « normale » et « claque » (les yeux plissés, sûr de lui).
# Ses gestes :
#   - à l'attente il lève la main et CLAQUE DES DOIGTS (le temps se fige),
#     la sacoche qui se balance ;
#   - le lancer : le claquement de doigts jeté droit devant ;
#   - la charge : la main levée au-dessus de la tête, prête à claquer ;
#   - le dash : il file penché en avant, la sacoche qui vole derrière lui.
import sys, math
import hd_anim_commun as C
import hd_bestiaire as B
from hd_formes import Dessin, ton, ellipse_pts, membre, rendre
from hd_bestiaire import rendre_sans

MOI = sys.modules[__name__]

# ---------------------------------------------------------------------------
# LE DESSIN
# ---------------------------------------------------------------------------
PEAU = ('#ffe6d0', '#f6c4a0', '#dc9a7c', '#ac6c54', '#4c2618')
CHEVEUX = ('#b07a56', '#6c4228', '#4e2e1a', '#36200e', '#180c04')
BLEU = ('#a4c4ff', '#3c6cd4', '#2c52aa', '#1c387a', '#0a1636')
BLEU_LOIN = ('#94b4f0', '#345fc0', '#264898', '#18326c', '#0a1432')
MARINE = ('#7e8cc8', '#2e3c7a', '#222e60', '#161f44', '#080c1e')
GILET = ('#9098ae', '#40465a', '#30354a', '#222534', '#0c0d14')
CAPTEUR = ('#ffffff', '#6af2ff', '#24bce4', '#1080a8', '#04384a')
TOILE = ('#fff2d4', '#e2ca9a', '#c2a676', '#927a52', '#40341e')
BASKET = ('#ffffff', '#eceef4', '#c4c8d6', '#8e94a8', '#3c4052')

MAT = {
    'brasB': ton(*BLEU_LOIN, seuils=(.3, .6, .86), groupe='brasB'),
    'mainB': ton(*PEAU, seuils=(.3, .62, .88), groupe='mainB'),
    'jambeB': ton(*MARINE, seuils=(.3, .6, .86), groupe='jambeB'),
    'piedB': ton(*BASKET, seuils=(.3, .62, .88), groupe='piedB'),
    'jambeA': ton(*MARINE, seuils=(.28, .58, .86), groupe='jambeA'),
    'piedA': ton(*BASKET, seuils=(.3, .62, .88), groupe='piedA'),
    'semelle': ton('#5a6078', '#2a2e40', '#202332', '#161826', '#0a0b12', separe=False),
    'cou': ton(*PEAU, seuils=(.3, .62, .88), groupe='cou'),
    'chemise': ton(*BLEU, seuils=(.26, .6, .88), groupe='chemise'),
    'gilet': ton(*GILET, seuils=(.26, .6, .88), groupe='gilet'),
    'capteur': ton(*CAPTEUR, separe=False),
    'sangle': ton(*TOILE, seuils=(.3, .62, .9), groupe='sangle'),
    'sacoche': ton(*TOILE, seuils=(.28, .58, .86), groupe='sacoche'),
    'rabat': ton(*TOILE, seuils=(.3, .62, .9), groupe='rabat'),
    'boucle': ton('#fff6b4', '#ffd23a', '#e0a010', '#a86c06', '#4a2c02', separe=False),
    'visage': ton(*PEAU, seuils=(.24, .6, .88), groupe='visage'),
    'barbe': ton('#d8a07e', '#b88262', '#a87454', '#86563e', '#3a2014', separe=False),
    'cheveux': ton(*CHEVEUX, seuils=(.26, .56, .84), groupe='cheveux'),
    'monture': ton('#5a5a6e', '#22222c', '#22222c', '#22222c', '#101016', separe=False),
    'blanc': ton('#ffffff', '#ffffff', '#e4e6f0', '#c0c4d4', '#6a6e80', separe=False),
    'iris': ton('#b88a5a', '#6a4220', '#4e3016', '#36200c', '#1a0e04', separe=False),
    'bouche': ton('#a8645a', '#7a3a30', '#5e2a22', '#421c16', '#200a06', separe=False),
    'brasA': ton(*BLEU, seuils=(.28, .6, .86), groupe='brasA'),
    'mainA': ton(*PEAU, seuils=(.3, .62, .88), groupe='mainA'),
}

POSES = {'normale': dict(visage='normale'), 'claque': dict(visage='claque')}

# Les proportions (refonte du 17/12) : tête plus grosse (un quart de la
# hauteur), épaules larges, membres épais, grosses baskets — comme Leon.
BRAS = {'B': [(33.0, 24.8), (35.6, 31.8), (35.2, 38.4)],
        'A': [(17.4, 25.0), (15.0, 32.0), (16.0, 38.8)]}
JAMBE = {'B': [(28.8, 40.4), (30.2, 48.6), (30.8, 56.2)],
         'A': [(21.4, 40.6), (20.4, 48.8), (19.6, 56.4)]}


def basket(D, x, y, m):
    D.poly([(x - 3.0, y - 2.6), (x + 1.6, y - 2.8), (x + 3.8, y - 1.6), (x + 5.8, y - .6), (x + 6.0, y + 1.6),
            (x - 3.2, y + 1.6)], m)
    D.rect(x - 3.2, y + .8, x + 6.0, y + 1.6, 'semelle')
    D.trait([(x - .4, y - 2.2), (x + 2.6, y - 1.0)], .5, m + ':shade')                  # les lacets
    D.rect(x + 3.6, y - .4, x + 5.6, y + .3, m + ':hi')


def formes(nom='normale'):
    P = POSES[nom]
    D = Dessin(MAT)

    D.calque('Bras lointain', 'Bras lointain')
    membre(D, BRAS['B'], (4.6, 4.0), 'brasB')
    D.rect(33.4, 36.0, 37.0, 37.2, 'brasB:deep')                                        # le poignet de manche
    D.poly(ellipse_pts(35.2, 39.0, 2.2, 2.2), 'mainB')

    D.calque('Jambe lointaine', 'Jambe lointaine')
    membre(D, JAMBE['B'], (5.4, 4.6), 'jambeB')
    basket(D, 30.6, 57.8, 'piedB')
    D.calque('Jambe proche', 'Jambe proche')
    membre(D, JAMBE['A'], (5.8, 5.0), 'jambeA')
    D.trait([(19.8, 43.0), (20.8, 47.6)], .45, 'jambeA:shade')                         # le pli du pantalon
    D.trait([(19.0, 50.4), (19.8, 54.0)], .45, 'jambeA:shade')
    basket(D, 19.6, 58.0, 'piedA')

    # ---- le corps : chemise de facteur, gilet à capteurs, la sangle
    D.calque('Corps', 'Corps')
    D.rect(23.8, 19.0, 28.6, 23.4, 'cou')
    D.poly([(17.0, 22.6), (33.6, 22.4), (35.8, 24.8), (35.0, 31.0), (33.6, 41.2), (18.0, 41.4), (16.4, 31.0),
            (15.0, 25.0)], 'chemise')
    D.poly([(22.8, 22.4), (26.2, 26.4), (29.6, 22.4), (28.6, 21.6), (26.2, 24.0), (23.8, 21.6)], 'chemise:hi')  # le col
    # le gilet de laser game, ouvert devant, ses bords épais
    D.poly([(16.4, 23.2), (23.4, 23.0), (24.4, 39.8), (17.8, 40.0), (16.2, 31.0)], 'gilet')
    D.poly([(28.8, 23.0), (34.4, 23.4), (34.6, 31.0), (33.4, 39.8), (28.2, 40.0)], 'gilet')
    D.trait([(23.2, 23.4), (24.0, 39.4)], .5, 'gilet:hi')
    D.trait([(29.0, 23.4), (28.6, 39.4)], .5, 'gilet:hi')
    for (x, y) in ((20.0, 27.2), (31.4, 27.0), (20.4, 34.6), (31.0, 34.4)):           # les capteurs allumés
        D.poly(ellipse_pts(x, y, 1.4, 1.4), 'capteur:deep')
        D.poly(ellipse_pts(x, y, .9, .9), 'capteur')
        D.rect(x - .5, y - .5, x, y, 'capteur:hi')
    D.rect(16.6, 30.8, 24.0, 31.4, 'capteur:shade')                                     # la bande lumineuse
    D.rect(28.4, 30.8, 34.4, 31.4, 'capteur:shade')
    # la sangle de la sacoche, de l'épaule lointaine à la hanche proche, piquée
    D.trait([(32.6, 22.8), (18.6, 38.0)], 1.7, 'sangle')
    D.trait([(32.2, 23.2), (18.4, 37.6)], .35, 'sangle:shade')
    D.rect(25.0, 30.0, 26.6, 31.4, 'boucle')
    D.poly([(18.0, 39.8), (33.6, 39.6), (33.6, 41.6), (18.0, 41.8)], 'gilet:deep')     # la ceinture
    D.rect(25.0, 40.0, 26.6, 41.4, 'boucle')
    D.trait([(19.0, 31.6), (17.6, 38.4)], .45, 'chemise:shade')                         # les plis

    # ---- la sacoche sur la hanche : cuir de facteur, rabat, boucle, coutures
    D.calque('Sacoche', 'Sacoche')
    D.poly([(11.6, 35.2), (20.4, 34.8), (20.8, 43.0), (12.0, 43.4)], 'sacoche')
    D.poly([(11.4, 34.8), (20.6, 34.4), (20.6, 38.8), (16.0, 40.0), (11.6, 38.6)], 'rabat')
    D.trait([(12.2, 38.4), (16.0, 39.4), (19.8, 38.4)], .4, 'rabat:deep')               # la couture du rabat
    D.trait([(12.6, 42.2), (19.8, 42.0)], .4, 'sacoche:deep')
    D.rect(15.4, 38.4, 16.8, 40.6, 'boucle')
    D.rect(12.4, 35.4, 19.6, 35.9, 'rabat:hi')
    D.poly([(13.0, 40.6), (15.0, 40.4), (15.0, 41.6), (13.0, 41.8)], 'capteur')        # l'étiquette « PTT »

    # ---- la tête : mèches façon KH, lunettes, barbe légère
    D.calque('Tête', 'Tête')
    D.poly(ellipse_pts(26.4, 13.4, 7.4, 7.6), 'visage')
    D.poly(ellipse_pts(27.8, 17.4, 5.6, 4.6), 'visage')                               # la mâchoire, le menton               # la mâchoire
    D.poly([(22.0, 17.6), (24.2, 20.4), (27.4, 21.8), (30.8, 21.0), (33.2, 18.4), (33.0, 20.2), (30.6, 22.4),
            (26.6, 22.9), (23.0, 21.0)], 'barbe')                                        # la barbe de trois jours
    D.poly([(20.6, 15.6), (17.8, 12.4), (14.4, 12.8), (17.0, 10.2), (15.0, 6.6), (19.6, 7.4), (19.8, 3.0),
            (24.0, 5.4), (26.6, 1.2), (28.6, 5.0), (33.0, 2.8), (32.4, 6.8), (35.6, 7.6), (33.6, 10.2),
            (34.4, 12.0), (31.4, 10.8), (29.6, 12.6), (28.2, 10.4), (25.8, 12.6), (24.8, 10.2), (22.2, 13.0),
            (22.4, 16.2)], 'cheveux')
    D.trait([(19.4, 7.8), (23.6, 6.0)], .7, 'cheveux:hi')                               # les reflets
    D.trait([(26.0, 4.0), (28.4, 6.4)], .6, 'cheveux:hi')
    D.trait([(30.4, 5.0), (32.6, 7.4)], .5, 'cheveux:hi')
    D.trait([(22.6, 10.6), (24.4, 12.4)], .5, 'cheveux:deep')
    D.poly(ellipse_pts(21.6, 15.4, 1.6, 2.2), 'visage:shade')                          # l'oreille
    D.rect(21.2, 15.0, 21.8, 16.2, 'visage:deep')
    cles = {'M': 'monture', 'W': 'blanc', 'i': 'iris', 'k': 'cheveux:deep', 's': 'visage:shade',
            'r': 'blanc', 'b': 'bouche', 'h': 'visage:hi', 'd': 'blanc'}
    # les lunettes rondes, un reflet blanc sur chaque verre
    if P['visage'] == 'claque':
        yeux = [" MMMM  MMMM",
                "MrkkkMMrkkkM",
                "M    MM    M",
                "M ii M M ii M",
                " MMMM   MMM"]
        sourcils = ["kkkk    kkkk", " k        kk"]
        bouche = ["    b", "bbbb"]
    else:
        yeux = [" MMMM  MMMM",
                "MrWWWMMrWWWM",
                "M WiiMMWWiiM",
                "M Wii M Wii M",
                " MMMM   MMM"]
        sourcils = ["kkkk   kkkkk", "    k  k"]
        bouche = ["     b", " bbbb"]
    D.motif(64, 32, 19, yeux, cles)
    D.motif(64, 29, 19, ["MMM"], cles)                                                  # la branche
    D.motif(64, 32, 16, sourcils, cles)
    D.motif(64, 44, 22, [" s", "ss"], cles)                                             # le nez
    D.motif(64, 38, 26, bouche, cles)

    # ---- le bras proche
    D.calque('Bras proche', 'Bras proche')
    membre(D, BRAS['A'], (5.0, 4.4), 'brasA')
    D.trait([(16.4, 27.0), (15.4, 30.6)], .45, 'brasA:shade')
    D.rect(13.8, 36.2, 18.2, 37.4, 'brasA:deep')
    D.poly(ellipse_pts(16.0, 39.4, 2.3, 2.3), 'mainA')
    return D


PARTIES = ['Bras lointain', 'Jambe lointaine', 'Jambe proche', 'Corps', 'Sacoche', 'Tête', 'Bras proche']
DEVANT = ('Bras proche', 'Sacoche')


def rendu(nom='normale'):
    return rendre(formes(nom), PARTIES)


def sans_devant(nom='normale'):
    return rendre_sans(formes(nom), PARTIES, DEVANT)


# ---------------------------------------------------------------------------
# LA FICHE D'ANIMATION
# ---------------------------------------------------------------------------
CLE = 'flo:64x80:normale'
NOM_JS = 'FLO_HD'
SORTIE = 'flo-hd-anim.donnees.js'
FLOTTANT = None
VARIANTE_PIECE = 'tete'
REDRESSER = {'tete': 8}

_D = {}


def _charger():
    if not _D:
        d, vis = B.charger(MOI, 'normale', {'claque': 'claque'})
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
GENOU = 65

PIECES = [
    ('bras_l_haut',   'torse',        EP_L,          'Bras lointain',   lambda x, y: not avant_l(x, y)),
    ('bras_l_avant',  'bras_l_haut',  CO_L,          'Bras lointain',   avant_l),
    ('cuisse_l',      'bassin',       U(JAMBE['B'][0]), 'Jambe lointaine', lambda x, y: y <= GENOU),
    ('tibia_l',       'cuisse_l',     U(JAMBE['B'][1]), 'Jambe lointaine', lambda x, y: y > GENOU),
    ('cuisse_p',      'bassin',       U(JAMBE['A'][0]), 'Jambe proche',    lambda x, y: y <= GENOU),
    ('tibia_p',       'cuisse_p',     U(JAMBE['A'][1]), 'Jambe proche',    lambda x, y: y > GENOU),
    ('torse',         'bassin',       U((25.0, 40.6)), 'Corps',           lambda x, y: True),
    ('sacoche',       'torse',        U((16.0, 35.0)), 'Sacoche',       lambda x, y: True),
    ('tete',          'torse',        U((26.2, 21.6)), 'Tete',            lambda x, y: True),
    ('bras_p_haut',   'torse',        EP_P,          'Bras proche',     lambda x, y: not avant_p(x, y)),
    ('bras_p_avant',  'bras_p_haut',  CO_P,          'Bras proche',     avant_p),
]
RACINE = ('bassin', U((25.0, 40.6)))
# sa traînée : le cyan des capteurs
FANTOME = {'couleur': '#6af2ff', 'force': .7, 'opacite': .36}

REPOS_BRAS = {'p': C.repos_bras(EP_P, CO_P, MA_P), 'l': C.repos_bras(EP_L, CO_L, MA_L)}
bras = C.outil_bras(REPOS_BRAS)
RP, RL = REPOS_BRAS['p'], REPOS_BRAS['l']


def completer(pieces, devant):
    B.peindre_dessous(pieces, devant, dessin(), sans_devant('normale'), (('Corps', 'torse'),),
                      lambda n: n.startswith('bras_p') or n == 'sacoche')


def cache_permis(nom, devant):
    if nom == 'torse' and (devant.startswith('bras_p') or devant == 'sacoche'): return False
    if nom.startswith(('cuisse', 'tibia')) and devant in ('torse', 'sacoche', 'bras_p_avant', 'bras_p_haut'): return False
    return True


def vivant(nom, t):
    """La sacoche bat contre la hanche."""
    if nom.startswith('attente'): return {'sacoche': 3 * math.sin(2 * math.pi * t)}
    if nom.startswith('course'): return {'sacoche': 10 + 10 * math.sin(4 * math.pi * t)}
    if nom in ('dash', 'plongeon'): return {'sacoche': 40}
    if nom == 'etourdi': return {'sacoche': 12 * math.sin(2 * math.pi * t)}
    return {'sacoche': 6}


P = C.pose
REPOS = (bras('l', RL[0], RL[1]), bras('p', RP[0], RP[1]))
PRET = bras('l', 50, -70, 0)                     # la main levée à l'épaule, doigts prêts
CLAC = bras('l', 44, -84, 0)                     # le claquement : le poignet qui tombe

# L'attente : déhanché sur une jambe, la main proche à la sangle de sa
# sacoche (le facteur), l'autre se lève et CLAQUE DES DOIGTS : le temps se fige.
SANGLE = bras('p', 116, 24)
CAMPE = {'cuisse_p': -6, 'tibia_p': 4, 'cuisse_l': 5, 'tibia_l': -2, 'torse': -2, 'tete': 3}


def _c(**k):
    d = dict(CAMPE); d.update(k); return d


ATTENTE = [
    (0, P(_c(), bras('l', RL[0], RL[1]), SANGLE)),
    (.22, P(_c(torse=-3), bras('l', RL[0] - 10, RL[1] - 6), SANGLE, decal={'torse': (0, 1)})),
    (.3, P(_c(tete=-2), PRET, SANGLE)),
    (.42, P(_c(tete=-2), PRET, SANGLE)),
    (.46, P(_c(tete=6, torse=0), CLAC, SANGLE, decal={'tete': (0, 1)})),
    (.64, P(_c(tete=5, torse=0), CLAC, SANGLE)),
    (.85, P(_c(), bras('l', RL[0], RL[1]), SANGLE, decal={'torse': (0, 1)})),
]

# Le lancer : le claquement de doigts jeté droit devant.
LANCER = [
    (0, P({'torse': -8, 'tete': -4, 'cuisse_p': -8, 'tibia_p': 8, 'cuisse_l': 10},
          bras('l', 120, 60, -8), bras('p', 60, 20, -8), rot=-3, x=-1)),
    (.3, P({'torse': 10, 'tete': 4, 'cuisse_p': -24, 'tibia_p': 14, 'cuisse_l': 18, 'tibia_l': 8},
           bras('l', -6, -40, 12), bras('p', 140, 120, 12), rot=5, x=3)),
    (.65, P({'torse': 8, 'tete': 4, 'cuisse_p': -22, 'tibia_p': 12, 'cuisse_l': 16, 'tibia_l': 8},
            bras('l', -4, -50, 10), bras('p', 136, 120, 10), rot=4, x=3)),
    (1, P({}, *REPOS)),
]

# La charge : la main levée au-dessus de la tête.
CHARGE = [
    (0, P({}, *REPOS)),
    (1, P({'torse': -6, 'tete': -8, 'cuisse_p': -8, 'tibia_p': 6, 'cuisse_l': 8},
          bras('l', -80, -100, -6), bras('p', 110, 70, -6), rot=-2, y=-1)),
]

# Le dash : penché, la sacoche qui vole derrière.
DASH = [
    (0, P({'torse': 6, 'cuisse_p': -14, 'tibia_p': 22, 'cuisse_l': -6, 'tibia_l': 18},
          bras('l', 120, 90, 6), bras('p', 110, 80, 6), y=2, sx=1.05, sy=.94)),
    (.25, P({'torse': 12, 'tete': -4, 'cuisse_p': -40, 'tibia_p': 46, 'cuisse_l': 32, 'tibia_l': 28},
            bras('l', 160, 150, 20), bras('p', 165, 160, 20), rot=16, x=4, y=-2)),
    (.6, P({'torse': 10, 'tete': -4, 'cuisse_p': -34, 'tibia_p': 40, 'cuisse_l': 28, 'tibia_l': 24},
           bras('l', 158, 150, 18), bras('p', 162, 158, 18), rot=14, x=5, y=-1)),
    (1, P({'torse': 3}, *REPOS, rot=4, x=2)),
]

ANIMS, TENIR = C.standard(bras, tenir=bras('l', 40, -10), jambes=.9, vivant=vivant, dash=DASH, attente=ATTENTE,
                          lancer=LANCER, charge=CHARGE, tete_course=-3)
ANIMS['lancer']['images'] = [0, .15, .32, .7]
ANIMS['attente']['tete'] = [(0, 'normale'), (.44, 'claque'), (.7, 'normale')]
ANIMS['lancer']['tete'] = [(.1, 'claque')]
ANIMS['charge']['tete'] = [(0, 'normale'), (.5, 'claque')]


def disque_dans(nom):
    return 'bras_l_avant', MA_L, 2


AU_SOL = [('a_terre', 'toutes'), ('plongeon', [-1]), ('plongeon', 'pas_dessous'), ('dash', 'pas_dessous'),
          ('lancer', 'pas_dessous')]
