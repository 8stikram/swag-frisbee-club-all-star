# -*- coding: utf-8 -*-
# LA FICHE D'ANIMATION DE WINSTON HD — lue par le moteur hd_anim.py.
# Son dessin : hd_winston.py, pose « content » (le gorille voûté, en appui sur
# les poings) ; son grand sourire bouche ouverte (pose « joie ») aux temps
# forts de sa danse, quand il bondit et quand il se frappe la poitrine.
# Ses gestes (16/12/2026, refaits avec le dessin) :
#   - son attente est une DANSE SUR LES POINGS : il rebondit, plonge sur ses
#     phalanges à chaque temps, et lève un poing puis l'autre vers le ciel,
#     la tête qui dodeline ;
#   - il court au GALOP sur les poings : les grands bras qui vont chercher le
#     sol devant, les petites jambes qui suivent, le dos qui ondule ;
#   - le lancer : le CANON À ARCS, le bras lointain tendu devant, le recul ;
#   - la charge : il se dresse et se frappe la poitrine ;
#   - le dash : le BOND du gorille, bras levés, qui retombe poings au sol.
import hd_anim_commun as C
import hd_bestiaire as B

CLE = 'winston:64x80:content'
NOM_JS = 'WINSTON_HD'
SORTIE = 'winston-hd-anim.donnees.js'
FLOTTANT = None
VARIANTE_PIECE = 'tete'
# les lunettes se rééchantillonneraient : la tête reste droite
REDRESSER = {'tete': 10}

_D = {}


def _charger():
    if not _D:
        import hd_winston
        d, vis = B.charger(hd_winston, 'content', {'joie': 'joie'})
        _D.update(dessin=d, visages=vis)
    return _D


def dessin():
    return _charger()['dessin']


VISAGES = _charger()['visages']


def _contours():
    import hd_winston
    return B.contours(hd_winston, 'content')


CONTOURS = _contours()

# les articulations, en pixels du 64x80
EP_L, CO_L, MA_L = (41.3, 32.5), (49.6, 45.3), (51.7, 74.4)
EP_P, CO_P, MA_P = (22.1, 32.8), (16.8, 46.7), (20.8, 74.9)
PIECES = [
    # nom,            parent,          pivot,          calque,             règle
    ('bras_l_haut',   'torse',        EP_L,          'Bras lointain',   lambda x, y: y < 45),
    ('bras_l_avant',  'bras_l_haut',  CO_L,          'Bras lointain',   lambda x, y: y >= 45),
    ('cuisse_l',      'bassin',       (38.0, 59.5),  'Jambe lointaine', lambda x, y: y <= 67),
    ('tibia_l',       'cuisse_l',     (42.5, 67.5),  'Jambe lointaine', lambda x, y: y > 67),
    ('cuisse_p',      'bassin',       (28.0, 60.0),  'Jambe proche',    lambda x, y: y <= 67),
    ('tibia_p',       'cuisse_p',     (23.0, 68.0),  'Jambe proche',    lambda x, y: y > 67),
    ('torse',         'bassin',       (33.0, 60.0),  'Corps',           lambda x, y: True),
    ('tete',          'torse',        (43.0, 38.0),  'Tete',            lambda x, y: True),
    ('bras_p_haut',   'torse',        EP_P,          'Bras proche',     lambda x, y: y < 47),
    ('bras_p_avant',  'bras_p_haut',  CO_P,          'Bras proche',     lambda x, y: y >= 47),
    # l'épaulière proche, fixée au harnais : le bras tourne dessous
    ('epaule_p',      'torse',        EP_P,          'Epauliere',       lambda x, y: True),
]
RACINE = ('bassin', (33.0, 60.0))
# sa traînée : le cyan de son canon
FANTOME = {'couleur': '#62eaff', 'force': .7, 'opacite': .36}

REPOS_BRAS = {'p': C.repos_bras(EP_P, CO_P, MA_P), 'l': C.repos_bras(EP_L, CO_L, MA_L)}
bras = C.outil_bras(REPOS_BRAS)
RP, RL = REPOS_BRAS['p'], REPOS_BRAS['l']


def completer(pieces, devant):
    """Le dos, le plastron et la tête que cache le bras proche, repris du dessin rendu sans lui."""
    import hd_winston
    B.peindre_dessous(pieces, devant, dessin(), hd_winston.sans_devant('content'),
                      (('Corps', 'torse'), ('Tête', 'tete')), lambda n: n.startswith(('bras_p', 'epaule_p')))


def cache_permis(nom, devant):
    if nom in ('torse', 'tete') and devant.startswith(('bras_p', 'epaule_p')): return False
    if nom.startswith(('cuisse', 'tibia')) and devant.startswith('bras'): return False
    return True


P = C.pose


def au_sol(cote, d=0, corps=0):
    """Le bras posé, poing au sol (d : un peu plus devant / derrière)."""
    r = RP if cote == 'p' else RL
    return bras(cote, r[0] + d, r[1] + d, corps)


def poing_leve(cote, corps=0):
    """Le poing brandi vers le ciel, le coude plié."""
    # le proche se lève en arrière (au-dessus du dos), le lointain devant : jamais sur la tête
    # (232° = -128° pris par l'arrière : le bras passe derrière le dos, pas devant la tête)
    return bras(cote, 232, 264, corps) if cote == 'p' else bras(cote, -40, -96, corps)


# L'attente : la danse sur les poings. Un temps : il plonge sur ses phalanges ;
# contretemps : il rebondit en brandissant un poing, puis l'autre.
ATTENTE = [
    (0, P({'torse': 4, 'tete': 4, 'cuisse_p': -10, 'tibia_p': 16, 'cuisse_l': -8, 'tibia_l': 14},
          au_sol('p', 6, 4), au_sol('l', 6, 4), y=3, sx=1.05, sy=.94)),
    (.25, P({'torse': -6, 'tete': -8}, poing_leve('p', -6), au_sol('l', -4, -6), y=-2, sy=1.03)),
    (.5, P({'torse': 4, 'tete': 4, 'cuisse_p': -10, 'tibia_p': 16, 'cuisse_l': -8, 'tibia_l': 14},
           au_sol('p', 6, 4), au_sol('l', 6, 4), y=3, sx=1.05, sy=.94)),
    (.75, P({'torse': -6, 'tete': 6}, au_sol('p', -4, -6), poing_leve('l', -6), y=-2, sy=1.03)),
]


def bras_course(s, corps):
    """Le galop : les grands bras vont chercher le sol devant, l'un après l'autre."""
    return bras('p', RP[0] - 16 * s, RP[1] - 22 * s, corps), bras('l', RL[0] + 28 * s, RL[1] + 36 * s, corps)


# Le canon à arcs : le bras lointain tendu devant, le recul.
LANCER = [
    (0, P({'torse': -4, 'tete': -2}, bras('l', 30, 10, -4), au_sol('p', -6, -4), rot=-2)),
    (.3, P({'torse': -8, 'tete': -4, 'cuisse_p': -6, 'cuisse_l': 6}, bras('l', 4, -6, -10), au_sol('p', -10, -10),
           rot=-4, x=-2)),
    (.6, P({'torse': -6, 'tete': -3}, bras('l', 8, -2, -8), au_sol('p', -8, -8), rot=-3, x=-1)),
    (1, P({})),
]

# La charge : il se dresse et se frappe la poitrine.
CHARGE = [
    (0, P({})),
    (1, P({'torse': -20, 'tete': -10, 'cuisse_p': -6, 'tibia_p': 8, 'cuisse_l': 6, 'tibia_l': 4},
          bras('p', 50, -60, -22), bras('l', 40, -70, -22), rot=-6, y=-2)),
]

# Le dash : le bond. Ramassé, il s'envole bras levés et retombe poings au sol.
DASH = [
    (0, P({'torse': 8, 'tete': 4, 'cuisse_p': -18, 'tibia_p': 28, 'cuisse_l': -14, 'tibia_l': 24},
          au_sol('p', 14, 8), au_sol('l', 14, 8), y=4, sx=1.08, sy=.9)),
    (.25, P({'torse': -6, 'tete': -10, 'cuisse_p': 30, 'tibia_p': 30, 'cuisse_l': 40, 'tibia_l': 24},
            bras('p', -40, -60, -12), bras('l', -20, -50, -12), rot=-6, x=4, y=-12)),
    (.5, P({'torse': -10, 'tete': -8, 'cuisse_p': 24, 'tibia_p': 34, 'cuisse_l': 36, 'tibia_l': 28},
           bras('p', -90, -110, -16), bras('l', -70, -100, -16), rot=-6, x=5, y=-14)),
    (.75, P({'torse': 10, 'tete': 6, 'cuisse_p': -20, 'tibia_p': 30, 'cuisse_l': -10, 'tibia_l': 24},
            au_sol('p', -10, 14), au_sol('l', -10, 14), rot=8, x=5, y=3, sx=1.08, sy=.92)),
    (1, P({'torse': 4, 'tete': 2}, au_sol('p', 0, 4), au_sol('l', 0, 4), rot=3, x=3, y=1)),
]

ANIMS, TENIR = C.standard(bras, tenir=bras('l', 30, 10), jambes=.6, attente=ATTENTE, dash=DASH, course_rot=8,
                          tete_course=4, bras_course=bras_course, lancer=LANCER, charge=CHARGE)
# une danse se joue vite : deux temps forts par seconde
ANIMS['attente']['duree'] = ANIMS['attente_tenir']['duree'] = 1.0
ANIMS['attente']['tete'] = [(0, 'normale'), (.2, 'joie'), (.45, 'normale'), (.7, 'joie'), (.95, 'normale')]
ANIMS['charge']['tete'] = [(0, 'normale'), (.5, 'joie')]
ANIMS['dash']['tete'] = [(.2, 'joie'), (.8, 'normale')]
ANIMS['lancer']['images'] = [0, .15, .32, .65]


def disque_dans(nom):
    return 'bras_l_avant', MA_L, 3


AU_SOL = [('a_terre', 'toutes'), ('plongeon', [-1]), ('plongeon', 'pas_dessous'), ('dash', 'pas_dessous'),
          ('attente', 'pas_dessous'), ('attente_tenir', 'pas_dessous'), ('course', 'pas_dessous'),
          ('course_tenir', 'pas_dessous'), ('charge', 'pas_dessous'), ('lancer', 'pas_dessous')]
