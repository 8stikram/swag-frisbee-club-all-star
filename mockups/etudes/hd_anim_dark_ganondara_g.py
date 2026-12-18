# -*- coding: utf-8 -*-
# DARK GANONDARA NOIRE HD — PROPOSITION G « le Colosse » (18/12/2026).
# Troisième tour, REFAIT À ZÉRO après « trop fouillis » : une silhouette forte
# et simple, peu de grandes masses, un ou deux signes par référence
# (création originale en parodie, aucun logo).
# APERÇU : pas encore enregistré dans persos-hd.js. Dessin ET fiche
# d'animation complètes (lu par hd_anim.py). Reprend la tête et le tricorne
# de la proposition F (hd_anim_dark_ganondara_f.py).
# LA SILHOUETTE : un TRIANGLE À L'ENVERS. D'énormes épaulières de plaques
# rouge sombre (l'armure de A, en deux blocs seulement), le buste noir qui se
# resserre, la tête enfoncée entre les épaules, les bras verts massifs, une
# cape courte derrière. Quatre masses : ROUGE SOMBRE (épaules), NOIR (corps),
# VERT (tête et bras), VIOLET (doublure).
#   - le roi du désert : la CARRURE de colosse, les bras VERTS nus et la peau ;
#   - le ninja légendaire : l'ARMURE DE PLAQUES rouge et la CRINIÈRE en pétard ;
#   - le seigneur noir : la CAPE et le SABRE LASER rouge ;
#   - le pirate des ténèbres : la BARBE et les DENTS qui manquent ;
#   - le capitaine au crochet : le CROCHET et le TRICORNE à plume.
# Ses gestes (à lui) :
#   - à l'attente il GRONDE : les épaules qui montent et retombent, lourdes,
#     les genoux qui plient, le poing serré ;
#   - le lancer : l'UPPERCUT, le crochet part d'en bas derrière lui et
#     remonte devant ;
#   - la charge : les BRAS EN CROIX, accroupi, il prend toute la place ;
#   - le dash : le TAUREAU, tête baissée, épaule devant, bras en arrière.
import sys, math
import hd_anim_commun as C
import hd_bestiaire as B
from hd_formes import Dessin, ton, ellipse_pts, membre, rendre
from hd_anim_dark_ganondara import (ruban, botte_pirate, crochet, sabre_laser,
                                    NOIR, CRIN, ROUGE, OR, VIOLET, VIOLET_NOIR, ACIER, SABRE)
from hd_anim_dark_ganondara_f import tete_pirate, tricorne, VERT, DOUBLURE

MOI = sys.modules[__name__]

# ---------------------------------------------------------------------------
# LE DESSIN
# ---------------------------------------------------------------------------
SOMBRE = ('#d0605c', '#8c1c24', '#6c121a', '#4c0a12', '#1e0306')    # le rouge sombre des plaques

MAT = {
    'cape': ton(*NOIR, seuils=(.26, .58, .86), groupe='cape'),
    'doublure': ton(*DOUBLURE, seuils=(.3, .6, .86), groupe='cape'),
    'cheveux': ton(*CRIN, seuils=(.26, .58, .86), groupe='cheveux'),
    'plume': ton(*VIOLET, seuils=(.26, .58, .86), groupe='plume'),
    'brasB': ton(*VERT, seuils=(.3, .6, .86), groupe='brasB'),
    'epauleB': ton(*SOMBRE, seuils=(.26, .58, .86), groupe='epauleB'),
    'gant': ton(*NOIR, seuils=(.3, .62, .88), groupe='gant'),
    'garde': ton(*ACIER, seuils=(.3, .6, .86), groupe='garde'),
    'sabre': ton(*SABRE, separe=False),
    'jambeB': ton(*NOIR, seuils=(.3, .6, .86), groupe='jambeB'),
    'jambeA': ton(*NOIR, seuils=(.28, .58, .86), groupe='jambeA'),
    'corps': ton(*VIOLET_NOIR, seuils=(.24, .56, .84), groupe='corps'),
    'or': ton(*OR, separe=False),
    'visage': ton(*VERT, seuils=(.22, .58, .86), groupe='visage'),
    'barbe': ton(*CRIN, seuils=(.3, .6, .86), groupe='barbe'),
    'roux': ton('#ffb070', '#e0582a', '#b83e18', '#7e2a10', '#2e0e04', separe=False),
    'oeil': ton('#ffb0a0', SABRE[2], SABRE[4], '#0a0808', '#0a0808', separe=False),
    'dent': ton('#ffffff', '#f2eee0', '#cfc8b0', '#8a8270', '#2a2620', separe=False),
    'gueule': ton('#6a2020', '#3a0c10', '#240608', '#140204', '#060000', separe=False),
    'chapeau': ton(*NOIR, seuils=(.24, .56, .84), groupe='chapeau'),
    'brasA': ton(*VERT, seuils=(.28, .6, .86), groupe='brasA'),
    'epauleA': ton(*SOMBRE, seuils=(.24, .56, .84), groupe='epauleA'),
    'crochet': ton(*ACIER, seuils=(.3, .6, .86), groupe='crochet'),
}

POSES = {'normale': dict(visage='normale'), 'rage': dict(visage='rage')}

BRAS = {'B': [(37.4, 25.4), (39.8, 32.2), (39.6, 38.6)],
        'A': [(12.4, 25.6), (9.4, 32.6), (10.4, 39.0)]}
JAMBE = {'B': [(30.0, 41.6), (32.2, 49.2), (33.2, 55.4)],
         'A': [(21.0, 41.8), (19.0, 49.4), (17.8, 55.6)]}
TETE = (27.2, 16.8)
CROCHET = [(10.4, 40.2), (10.4, 43.2), (10.8, 45.4), (12.8, 46.8), (15.0, 45.8), (15.6, 43.6), (14.6, 42.0)]
SABRE_PTS = {'garde': [(39.6, 36.8), (39.6, 42.2)], 'lame': [(39.6, 42.8), (39.6, 57.6)]}


def epauliere(D, pts, m, bandes):
    """Une épaulière de plaques : un seul bloc, deux lignes de lames, un liseré d'or."""
    D.poly(pts, m)
    xs = [x for x, _ in pts]
    for y in bandes:
        D.trait([(min(xs) + .6, y), (max(xs) - .6, y - .6)], .6, m + ':deep')
        D.trait([(min(xs) + .8, y + .7), (max(xs) - .8, y + .1)], .35, m + ':hi')
    D.trait(pts[:2], .6, 'or:base')


def formes(nom='normale'):
    P = POSES[nom]
    rage = P['visage'] == 'rage'
    D = Dessin(MAT)

    # ---- la cape courte, tombant des épaules jusqu'aux mollets
    D.calque('Cape', 'Cape')
    D.poly([(9.0, 21.0), (41.0, 20.6), (43.4, 36.0), (42.4, 51.0), (38.0, 49.8), (33.0, 51.6), (27.0, 50.0),
            (21.0, 51.6), (15.0, 50.0), (9.6, 51.6), (7.0, 36.0)], 'cape')
    D.poly([(12.0, 36.0), (40.0, 36.0), (40.6, 49.8), (33.0, 50.6), (27.0, 49.4), (21.0, 50.6), (14.0, 49.4)],
           'doublure')
    D.trait([(12.0, 37.0), (11.4, 49.0)], .6, 'doublure:hi')
    D.trait([(8.0, 30.0), (8.4, 48.0)], .6, 'cape:hi')

    # ---- la crinière en pétard, énorme, qui monte et retombe derrière
    D.calque('Cheveux', 'Cheveux')
    D.poly([(24.0, 9.4), (18.0, 8.0), (13.0, 2.6), (14.6, 8.6), (7.4, 6.4), (11.6, 11.4), (3.4, 12.8),
            (10.4, 15.6), (3.6, 20.2), (11.0, 20.0), (8.0, 25.4), (15.0, 22.0), (19.0, 20.0), (22.4, 17.0)],
           'cheveux')
    for (a, b) in (((19.4, 10.4), (14.4, 4.6)), ((18.8, 12.0), (8.6, 8.4)), ((18.4, 14.6), (5.6, 13.6))):
        D.trait([a, b], .5, 'cheveux:hi')
    for (a, b) in (((19.6, 16.0), (6.4, 20.0)), ((20.4, 18.0), (10.6, 23.6))):
        D.trait([a, b], .45, 'cheveux:shade')

    D.calque('Plume', 'Plume')
    ruban(D, [(22.0, 6.6), (17.8, 4.0), (12.6, 3.6), (8.4, 5.6), (5.8, 9.2)], (1.6, 3.4, 3.8, 3.0, 1.2), 'plume')

    # ---- le bras lointain : l'épaulière, le bras vert, le gant noir, le sabre
    D.calque('Bras lointain', 'Bras lointain')
    membre(D, BRAS['B'], (7.2, 6.4), 'brasB')
    D.trait([(38.6, 28.6), (40.0, 31.6)], .5, 'brasB:hi')
    D.poly([(36.6, 34.6), (42.8, 34.4), (42.6, 38.8), (36.8, 39.0)], 'gant')               # le gantelet
    D.trait([(37.0, 35.2), (42.4, 35.0)], .4, 'gant:hi')
    epauliere(D, [(32.6, 19.4), (41.0, 19.8), (44.2, 24.0), (43.6, 29.6), (35.0, 30.2), (32.4, 24.0)],
              'epauleB', (23.6, 26.8))
    D.poly(ellipse_pts(39.6, 40.0, 2.6, 2.4), 'gant')
    D.calque('Sabre', 'Sabre')
    sabre_laser(D, SABRE_PTS['garde'], SABRE_PTS['lame'], 'garde', 'sabre')
    D.poly(ellipse_pts(39.8, 40.2, 1.9, 1.5), 'gant')

    D.calque('Jambe lointaine', 'Jambe lointaine')
    membre(D, JAMBE['B'], (7.4, 6.0), 'jambeB')
    botte_pirate(D, 33.2, 57.8, 'jambeB')
    D.calque('Jambe proche', 'Jambe proche')
    membre(D, JAMBE['A'], (7.8, 6.4), 'jambeA')
    botte_pirate(D, 17.8, 58.0, 'jambeA')

    # ---- le buste noir qui se resserre jusqu'à la taille
    D.calque('Corps', 'Corps')
    D.poly([(13.6, 21.0), (37.6, 20.6), (35.4, 31.0), (33.6, 42.6), (18.0, 42.8), (16.0, 31.0)], 'corps')
    D.poly([(20.0, 22.0), (27.0, 21.6), (26.6, 28.4), (20.8, 29.0)], 'corps:hi')
    D.trait([(25.6, 30.0), (25.8, 38.0)], .5, 'corps:deep')                                  # les abdos
    D.trait([(19.6, 33.8), (32.4, 33.6)], .45, 'corps:deep')
    D.poly([(17.6, 39.0), (34.0, 38.8), (33.8, 42.8), (17.8, 43.0)], 'gant')               # la ceinture
    D.rect(24.0, 39.0, 27.8, 42.8, 'or:base')
    D.rect(24.8, 39.8, 27.0, 42.0, 'gant:deep')

    # ---- la tête enfoncée entre les épaules
    D.calque('Tête', 'Tête')
    tete_pirate(D, *TETE, rage)
    tricorne(D, -.4, 2.2)

    # ---- le bras proche : l'énorme épaulière, le bras vert, le crochet
    D.calque('Bras proche', 'Bras proche')
    membre(D, BRAS['A'], (7.6, 6.8), 'brasA')
    D.trait([(11.6, 28.6), (9.8, 31.8)], .6, 'brasA:hi')
    D.poly([(6.6, 35.0), (13.8, 34.8), (13.8, 39.6), (6.8, 39.8)], 'gant')                  # le gantelet
    D.trait([(7.0, 35.6), (13.4, 35.4)], .4, 'gant:hi')
    epauliere(D, [(3.6, 20.6), (17.8, 18.8), (20.4, 22.6), (19.6, 30.4), (6.0, 31.6), (2.8, 26.0)],
              'epauleA', (24.2, 27.8))
    crochet(D, CROCHET, 'crochet', 'gant')
    return D


PARTIES = ['Cape', 'Cheveux', 'Plume', 'Bras lointain', 'Sabre', 'Jambe lointaine', 'Jambe proche',
           'Corps', 'Tête', 'Bras proche']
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
CLE = 'dark_ganondara_g:96x120:normale'
NOM_JS = 'DARK_GANONDARA_G_HD'
SORTIE = 'dark_ganondara_g-hd-anim.donnees.js'
FLOTTANT = None
VARIANTE_PIECE = 'tete'
REDRESSER = {'tete': 6}

_D = {}


def _charger():
    if not _D:
        d, vis = B.charger(MOI, 'normale', {'rage': 'rage'})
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
GENOU = 98
TOUT = lambda x, y: True

PIECES = [
    ('cape',          'torse',        U((25.0, 20.6)), 'Cape',           TOUT),
    ('cheveux',       'tete',         U((22.0, 10.0)), 'Cheveux',        TOUT),
    ('plume',         'tete',         U((22.0, 6.6)), 'Plume',           TOUT),
    ('bras_l_haut',   'torse',        EP_L,          'Bras lointain',   lambda x, y: not avant_l(x, y)),
    ('bras_l_avant',  'bras_l_haut',  CO_L,          'Bras lointain',   avant_l),
    ('sabre',         'bras_l_avant', MA_L,          'Sabre',           TOUT),
    ('cuisse_l',      'bassin',       U(JAMBE['B'][0]), 'Jambe lointaine', lambda x, y: y <= GENOU),
    ('tibia_l',       'cuisse_l',     U(JAMBE['B'][1]), 'Jambe lointaine', lambda x, y: y > GENOU),
    ('cuisse_p',      'bassin',       U(JAMBE['A'][0]), 'Jambe proche',    lambda x, y: y <= GENOU),
    ('tibia_p',       'cuisse_p',     U(JAMBE['A'][1]), 'Jambe proche',    lambda x, y: y > GENOU),
    ('torse',         'bassin',       U((25.6, 42.0)), 'Corps',           TOUT),
    ('tete',          'torse',        U((27.0, 23.0)), 'Tete',            TOUT),
    ('bras_p_haut',   'torse',        EP_P,          'Bras proche',     lambda x, y: not avant_p(x, y)),
    ('bras_p_avant',  'bras_p_haut',  CO_P,          'Bras proche',     avant_p),
]
RACINE = ('bassin', U((25.6, 42.0)))
FANTOME = {'couleur': '#8c1c24', 'force': .7, 'opacite': .36}

REPOS_BRAS = {'p': C.repos_bras(EP_P, CO_P, MA_P), 'l': C.repos_bras(EP_L, CO_L, MA_L)}
bras = C.outil_bras(REPOS_BRAS)
RP, RL = REPOS_BRAS['p'], REPOS_BRAS['l']
LAME0 = C.angle(*SABRE_PTS['lame'])


def lame(avant_ecran, vise):
    """L'angle de la pièce « sabre » pour que la lame pointe vers `vise`."""
    return vise - LAME0 - (avant_ecran - RL[1])


def completer(pieces, devant):
    B.peindre_dessous(pieces, devant, dessin(), sans_devant('normale'),
                      (('Corps', 'torse'), ('Jambe proche', 'cuisse_p'),
                       ('Jambe proche', 'tibia_p'), ('Cheveux', 'cheveux'), ('Cape', 'cape'), ('Tête', 'tete')),
                      lambda n: n.startswith('bras_p'))


def cache_permis(nom, devant):
    if nom in ('torse', 'tete', 'basques', 'cheveux', 'cape') and devant.startswith('bras_p'):
        return False
    if nom.startswith(('cuisse', 'tibia')) and devant in ('torse', 'basques', 'bras_p_avant', 'bras_p_haut'):
        return False
    if nom in ('sabre', 'cape') and devant.startswith(('cuisse', 'tibia', 'torse', 'basques')):
        return False
    return True


def vivant(nom, t):
    """La cape lourde qui balance, la crinière et la plume qui flottent."""
    s = math.sin(2 * math.pi * t)
    if nom.startswith('attente'): return {'cape': -3 * s, 'cheveux': 2 * s, 'plume': 4 * math.sin(2 * math.pi * t + 1)}
    if nom.startswith('course'): return {'cape': 8 + 3 * math.sin(4 * math.pi * t), 'cheveux': 10, 'plume': 12}
    if nom in ('dash', 'dash_arriere'): return {'cape': 14, 'cheveux': 16, 'plume': 16}
    if nom == 'plongeon': return {'cape': 8, 'cheveux': 12, 'plume': 12}
    if nom == 'etourdi': return {'cape': 4 * s, 'cheveux': 8 * s, 'plume': 10 * s}
    return {'cape': 3, 'cheveux': 4, 'plume': 5}


def P(*morceaux, **champs):
    """Une pose : décalages écrits en pixels du 64x80 (×1,5 ici)."""
    for k in ('x', 'y'):
        if k in champs: champs[k] = champs[k] * 1.5
    if 'decal' in champs: champs['decal'] = {n: (a * 1.5, b * 1.5) for n, (a, b) in champs['decal'].items()}
    return C.pose(*morceaux, **champs)


REPOS = (bras('l', RL[0], RL[1]), bras('p', RP[0], RP[1]))




def gronde(i):
    """L'image i (sur 8) de l'attente : il gronde, les épaules montent et
    retombent lourdement, les genoux plient, le poing se serre."""
    t = i / 8
    c = (1 - math.cos(2 * math.pi * t)) / 2
    return P({'torse': 2 * c, 'tete': 3 - 4 * c, 'cuisse_p': -4 * c, 'tibia_p': 6 * c, 'cuisse_l': 4 * c,
              'tibia_l': 4 * c, 'sabre': 0},
             bras('p', RP[0] + 6 * c, RP[1] - 14 * c), bras('l', RL[0] - 4 * c, RL[1] - 6 * c),
             y=1.2 * c, sx=1 + .025 * c, sy=1 - .02 * c)


ATTENTE = [(i / 8, gronde(i)) for i in range(8)]

# Le lancer : l'UPPERCUT, le crochet part d'en bas derrière et remonte devant.
LANCER = [
    (0, P({'torse': -6, 'tete': 4, 'cuisse_p': -8, 'tibia_p': 12, 'cuisse_l': 10, 'tibia_l': 8},
          bras('p', 150, 120, -6), bras('l', RL[0] + 6, RL[1] + 8, -6), rot=-3, x=-2, y=2)),
    (.3, P({'torse': 10, 'tete': -6, 'cuisse_p': -22, 'tibia_p': 8, 'cuisse_l': 18, 'tibia_l': 4},
           bras('p', 34, 0, 10), bras('l', 120, 130, 10), rot=3, x=3, y=-1)),
    (.65, P({'torse': 8, 'tete': -4, 'cuisse_p': -20, 'tibia_p': 8, 'cuisse_l': 16, 'tibia_l': 4},
            bras('p', 44, 24, 8), bras('l', 116, 124, 8), rot=3, x=3)),
    (1, P({}, *REPOS)),
]

# La charge : les BRAS EN CROIX, accroupi, il prend toute la place.
CHARGE = [
    (0, P({}, *REPOS)),
    (1, P({'torse': -2, 'tete': -6, 'cuisse_p': -16, 'tibia_p': 20, 'cuisse_l': 16, 'tibia_l': 14,
           'sabre': lame(-10, -40)}, bras('p', 175, -150, -2), bras('l', 0, -10, -2), y=3, sx=1.04, sy=.95)),
]

# Le dash : le TAUREAU, tête baissée, épaule devant, bras en arrière.
DASH = [
    (0, P({'torse': 6, 'tete': 6, 'cuisse_p': -6, 'tibia_p': 8, 'cuisse_l': 6, 'tibia_l': 4},
          bras('l', 110, 120, 6), bras('p', 130, 120, 6), y=1, sx=1.03, sy=.97)),
    (.25, P({'torse': 18, 'tete': 10, 'cuisse_p': -30, 'tibia_p': 12, 'cuisse_l': 28, 'tibia_l': 10,
             'sabre': lame(150, 170)}, bras('l', 150, 160, 18), bras('p', 160, 150, 18), rot=6, x=6, y=2)),
    (.6, P({'torse': 16, 'tete': 9, 'cuisse_p': -28, 'tibia_p': 12, 'cuisse_l': 26, 'tibia_l': 10,
            'sabre': lame(146, 166)}, bras('l', 146, 156, 16), bras('p', 156, 146, 16), rot=5, x=7, y=2)),
    (1, P({'torse': 2}, *REPOS, rot=2, x=2)),
]

ANIMS, TENIR = C.standard(bras, tenir=bras('p', 30, -30), jambes=.8, vivant=vivant, dash=DASH, attente=ATTENTE,
                          lancer=LANCER, charge=CHARGE, tete_course=-3)
_vus = set(id(q) for _, q in ATTENTE + LANCER + CHARGE + DASH)
for _n in ('attente_tenir', 'course', 'course_tenir', 'dash_arriere', 'plongeon', 'a_terre', 'etourdi'):
    for _, _q in ANIMS[_n]['cles']:
        if id(_q) in _vus: continue
        _vus.add(id(_q))
        if _n == 'attente_tenir': continue                      # copies des poses déjà passées au 96
        for _k in ('x', 'y'):
            if _k in _q: _q[_k] = _q[_k] * 1.5
        if _q.get('decal'): _q['decal'] = {n: (a * 1.5, b * 1.5) for n, (a, b) in _q['decal'].items()}
ANIMS['attente']['duree'] = ANIMS['attente_tenir']['duree'] = 2.4          # le grondement est lourd
ANIMS['lancer']['images'] = [0, .15, .32, .7]
ANIMS['attente']['tete'] = [(0, 'normale')]
ANIMS['lancer']['tete'] = [(.1, 'rage'), (.8, 'normale')]
ANIMS['charge']['tete'] = [(0, 'normale'), (.6, 'rage')]
ANIMS['dash']['tete'] = [(0, 'rage')]


def disque_dans(nom):
    """Le disque pend au CROCHET."""
    return 'bras_p_avant', U((12.8, 46.6)), 0


AU_SOL = [('a_terre', 'toutes'), ('plongeon', [-1]), ('plongeon', 'pas_dessous'), ('dash', 'pas_dessous'),
          ('lancer', 'pas_dessous'), ('attente', 'pas_dessous')]
