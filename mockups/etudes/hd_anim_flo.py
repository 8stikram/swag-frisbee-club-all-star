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
    'barbe': ton('#c89070', '#a06c50', '#86563e', '#6a402c', '#3a2014', separe=False),
    'cheveux': ton(*CHEVEUX, seuils=(.26, .56, .84), groupe='cheveux'),
    'monture': ton('#5a5a6e', '#22222c', '#22222c', '#22222c', '#101016', separe=False),
    'blanc': ton('#ffffff', '#ffffff', '#e4e6f0', '#c0c4d4', '#6a6e80', separe=False),
    'iris': ton('#b88a5a', '#6a4220', '#4e3016', '#36200c', '#1a0e04', separe=False),
    'bouche': ton('#a8645a', '#7a3a30', '#5e2a22', '#421c16', '#200a06', separe=False),
    'brasA': ton(*BLEU, seuils=(.28, .6, .86), groupe='brasA'),
    'mainA': ton(*PEAU, seuils=(.3, .62, .88), groupe='mainA'),
}

POSES = {'normale': dict(visage='normale'), 'claque': dict(visage='claque')}

BRAS = {'B': [(30.6, 24.4), (33.2, 31.0), (33.0, 37.2)],
        'A': [(19.0, 24.6), (16.8, 31.4), (17.8, 37.6)]}
JAMBE = {'B': [(27.4, 39.6), (27.8, 48.4), (27.6, 56.6)],
         'A': [(21.8, 39.6), (22.2, 48.4), (21.6, 56.8)]}


def basket(D, x, y, m):
    D.poly([(x - 2.4, y - 2.2), (x + 1.8, y - 2.4), (x + 4.6, y - .6), (x + 4.8, y + 1.4), (x - 2.6, y + 1.4)], m)
    D.rect(x - 2.6, y + .7, x + 4.8, y + 1.4, 'semelle')


def formes(nom='normale'):
    P = POSES[nom]
    D = Dessin(MAT)

    D.calque('Bras lointain', 'Bras lointain')
    membre(D, BRAS['B'], (3.8, 3.4), 'brasB')
    D.poly(ellipse_pts(33.0, 37.6, 1.8, 1.8), 'mainB')

    D.calque('Jambe lointaine', 'Jambe lointaine')
    membre(D, JAMBE['B'], (4.0, 3.6), 'jambeB')
    basket(D, 27.8, 58.4, 'piedB')
    D.calque('Jambe proche', 'Jambe proche')
    membre(D, JAMBE['A'], (4.4, 3.8), 'jambeA')
    basket(D, 21.8, 58.6, 'piedA')

    # ---- le corps : chemise de facteur, gilet à capteurs, la sangle
    D.calque('Corps', 'Corps')
    D.poly(ellipse_pts(25.2, 22.0, 2.4, 1.8), 'cou')
    D.poly([(18.0, 23.0), (31.8, 22.8), (32.4, 30.0), (31.0, 40.6), (19.0, 40.8), (17.6, 30.0)], 'chemise')
    D.poly([(23.2, 23.0), (27.0, 23.0), (25.2, 26.0)], 'cou')                           # le col ouvert
    # le gilet de laser game, ouvert devant
    D.poly([(18.2, 23.6), (23.2, 23.4), (23.8, 38.6), (18.8, 38.8), (17.8, 30.0)], 'gilet')
    D.poly([(27.4, 23.4), (31.6, 23.4), (32.2, 30.0), (31.0, 38.4), (27.0, 38.6)], 'gilet')
    for (x, y) in ((20.6, 27.4), (29.4, 27.2), (21.0, 34.2), (29.0, 34.0)):           # les capteurs
        D.poly(ellipse_pts(x, y, .9, .9), 'capteur')
    D.rect(18.4, 30.6, 23.6, 31.2, 'capteur:shade')                                     # la bande lumineuse
    D.rect(27.2, 30.6, 31.8, 31.2, 'capteur:shade')
    # la sangle de la sacoche, de l'épaule lointaine à la hanche proche
    D.trait([(30.4, 23.4), (19.0, 36.8)], 1.3, 'sangle')
    D.rect(23.6, 39.0, 29.0, 40.6, 'gilet:deep')                                        # la ceinture

    # ---- la sacoche sur la hanche
    D.calque('Sacoche', 'Sacoche')
    D.poly([(13.4, 35.4), (20.2, 35.0), (20.6, 41.8), (13.8, 42.2)], 'sacoche')
    D.poly([(13.2, 35.2), (20.4, 34.8), (20.4, 38.0), (16.8, 38.8), (13.4, 37.8)], 'rabat')
    D.rect(16.4, 37.4, 17.4, 38.6, 'boucle')

    # ---- la tête : mèches façon KH, lunettes, barbe légère
    D.calque('Tête', 'Tête')
    D.poly(ellipse_pts(25.6, 14.8, 6.0, 6.6), 'visage')
    D.poly([(20.0, 16.6), (23.4, 20.4), (27.4, 21.4), (30.8, 19.6), (31.2, 17.4), (30.2, 19.0), (27.0, 20.0),
            (23.6, 19.0), (20.6, 15.0)], 'barbe')
    D.poly([(19.0, 16.4), (17.2, 13.0), (14.6, 12.6), (17.0, 10.8), (15.8, 7.4), (19.6, 8.4), (20.4, 4.4),
            (23.8, 6.6), (26.4, 2.6), (28.2, 6.4), (32.0, 4.8), (31.2, 8.4), (33.6, 9.6), (31.6, 11.4),
            (29.6, 10.6), (27.4, 12.6), (26.6, 10.6), (24.2, 12.8), (23.8, 10.8), (21.4, 13.4), (21.0, 16.6)],
           'cheveux')
    D.poly(ellipse_pts(20.6, 15.6, 1.4, 1.9), 'visage:shade')                          # l'oreille
    D.trait([(22.6, 8.6), (25.4, 7.2)], .6, 'cheveux:hi')
    # les yeux derrière les lunettes rondes (au pixel)
    cles = {'M': 'monture', 'W': 'blanc', 'i': 'iris', 'k': 'cheveux:deep', 's': 'visage:shade'}
    if P['visage'] == 'claque':
        yeux = [" MMM  MMM", "M   MM  M", "MkkkM Mkk", "M   M M  M", " MMM   MM"]
    else:
        yeux = [" MMM  MMM", "MkkkMMkkkM", "MWiWM MiW", "MWiiM Mii", " MMM   MM"]
    D.motif(64, 33, 18, yeux, cles)
    D.motif(64, 31, 18, ["MM"], cles)                                                   # la branche
    D.motif(64, 33, 16, ["kkk  kkk"], cles)                                              # les sourcils
    D.motif(64, 40, 23, ["s"], cles)                                                     # le nez
    D.motif(64, 37, 26, ["bb" if P['visage'] == 'normale' else " bb"], {'b': 'bouche'})

    # ---- le bras proche
    D.calque('Bras proche', 'Bras proche')
    membre(D, BRAS['A'], (4.0, 3.6), 'brasA')
    D.poly(ellipse_pts(17.8, 38.0, 1.9, 1.9), 'mainA')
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
    ('torse',         'bassin',       (32.0, 53.0),  'Corps',           lambda x, y: True),
    ('sacoche',       'torse',        U((16.8, 35.2)), 'Sacoche',       lambda x, y: True),
    ('tete',          'torse',        (33.6, 29.0),  'Tete',            lambda x, y: True),
    ('bras_p_haut',   'torse',        EP_P,          'Bras proche',     lambda x, y: not avant_p(x, y)),
    ('bras_p_avant',  'bras_p_haut',  CO_P,          'Bras proche',     avant_p),
]
RACINE = ('bassin', (32.0, 53.0))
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

# L'attente : il lève la main et claque des doigts, le temps se fige.
ATTENTE = [
    (0, P({}, *REPOS)),
    (.3, P({'tete': -2}, PRET, bras('p', RP[0], RP[1]))),
    (.42, P({'tete': -2}, PRET, bras('p', RP[0], RP[1]))),
    (.46, P({'tete': 3, 'torse': 1}, CLAC, bras('p', RP[0], RP[1]), decal={'tete': (0, 1)})),
    (.64, P({'tete': 3, 'torse': 1}, CLAC, bras('p', RP[0], RP[1]))),
    (.85, P({}, *REPOS, decal={'torse': (0, 1)})),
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
