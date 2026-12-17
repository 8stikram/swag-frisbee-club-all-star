# -*- coding: utf-8 -*-
# LE LUTIN GRÉVISTE HD (17/12/2026) — chapitre 5, le Pôle Nord de Jingle
# Bells. « La CGT des lutins » : un petit lutin ouvrier ÉPUISÉ, en grève, qui
# bloque le passage. PNJ et ennemi. Dessin ET fiche d'animation dans ce même
# fichier (lu par hd_anim.py, qui sort js/render/hd/donnees/lutin.js).
# Le dessin (repère 48 x 60, sol en y = 60, rendu 64 x 80) :
#   - un grand bonnet vert pointu, la pointe qui retombe en arrière avec son
#     grelot doré ; les oreilles pointues ;
#   - le visage fatigué : paupières tombantes, grosses CERNES violettes, nez
#     rond rougi, la bouche qui boude ;
#   - la salopette verte, le GILET ORANGE FLUO de manif à bande réfléchissante ;
#   - dans la main lointaine, levée, le DRAPEAU ROUGE sur son manche ;
#   - des chaussons de lutin à bout recourbé.
# Trois visages : « boude » (le dessin), « crie » (le slogan), « dort » (il
# pique du nez).
# Ses gestes :
#   - à l'attente il agite mollement son drapeau, puis PIQUE DU NEZ (la tête
#     tombe, les yeux se ferment) et se réveille en sursaut ;
#   - il court en traînant des pieds, le drapeau en l'air ;
#   - le lancer : il ABAT le drapeau devant lui comme une hache, en criant ;
#   - la charge : drapeau brandi bien haut, il hurle le slogan ;
#   - le dash : il fonce tête baissée, le drapeau pointé comme une lance.
import sys, math
import hd_anim_commun as C
import hd_bestiaire as B
from hd_formes import Dessin, ton, ellipse_pts, membre, rendre
from hd_bestiaire import rendre_sans

MOI = sys.modules[__name__]

# ---------------------------------------------------------------------------
# LE DESSIN
# ---------------------------------------------------------------------------
BONNET = ('#b4f490', '#46b850', '#2a8a3c', '#16602a', '#082a10')
SALOP = ('#86d49c', '#2c8656', '#1e6842', '#124a2e', '#062012')
FLUO = ('#fff27a', '#ffa418', '#ef6c0a', '#b84606', '#4e1a02')
REFLET = ('#ffffff', '#e8eef6', '#b4c0d0', '#7c889a', '#343c4a')
PEAU = ('#ffe6d0', '#f6bc9c', '#dc9076', '#aa6250', '#4a2218')
ROUGE = ('#ff9090', '#e8283a', '#ac1428', '#720a1a', '#34040c')
BOIS = ('#ecc890', '#b47c46', '#8c5c30', '#603c1c', '#2a1808')
OR = ('#fff6b4', '#ffd43a', '#e0a210', '#a86c06', '#4a2c02')
CHAUSSON = ('#ff9a7a', '#c8402a', '#962a1a', '#641a0e', '#2a0a04')
MANCHE = ('#ffffff', '#f2ead8', '#d4c8ae', '#a89a7e', '#4a4030')

MAT = {
    'brasB': ton(*MANCHE, seuils=(.3, .6, .86), groupe='brasB'),
    'mainB': ton(*PEAU, seuils=(.3, .62, .88), groupe='mainB'),
    'manche': ton(*BOIS, seuils=(.3, .6, .86), groupe='manche'),
    'drapeau': ton(*ROUGE, seuils=(.3, .6, .86), groupe='drapeau'),
    'jambeB': ton(*SALOP, seuils=(.3, .6, .86), groupe='jambeB'),
    'piedB': ton(*CHAUSSON, seuils=(.3, .62, .88), groupe='piedB'),
    'jambeA': ton(*SALOP, seuils=(.28, .58, .86), groupe='jambeA'),
    'piedA': ton(*CHAUSSON, seuils=(.3, .62, .88), groupe='piedA'),
    'salop': ton(*SALOP, seuils=(.26, .6, .88), groupe='salop'),
    'bouton': ton(*OR, separe=False),
    'gilet': ton(*FLUO, seuils=(.26, .6, .88), groupe='gilet'),
    'reflet': ton(*REFLET, separe=False),
    'oreille': ton(*PEAU, seuils=(.3, .64, .9), groupe='oreille'),
    'visage': ton(*PEAU, seuils=(.24, .6, .88), groupe='visage'),
    'nez': ton('#ffc0b0', '#f0806e', '#d0584e', '#a03a36', '#4a1414', seuils=(.3, .62, .9), groupe='visage'),
    'cerne': ton('#c49ad0', '#9a6aa8', '#7a4e8a', '#5a346a', '#2a1434', separe=False),
    'oeil': ton('#ffffff', '#fbfbff', '#dcdce8', '#2a1a22', '#1a0e14', separe=False),
    'pupille': ton('#5a4a3a', '#2a1a12', '#2a1a12', '#2a1a12', '#120806', separe=False),
    'bouche': ton('#b04050', '#6a1a28', '#4a101c', '#300a12', '#1e0610', separe=False),
    'dents': ton('#ffffff', '#fffcf0', '#e6e0cc', '#c0b8a4', '#6a6050', separe=False),
    'bonnet': ton(*BONNET, seuils=(.26, .58, .86), groupe='bonnet'),
    'revers': ton(*BONNET, seuils=(.3, .62, .9), groupe='revers'),
    'grelot': ton(*OR, seuils=(.3, .6, .86), groupe='grelot'),
    'brasA': ton(*MANCHE, seuils=(.28, .6, .86), groupe='brasA'),
    'mainA': ton(*PEAU, seuils=(.3, .62, .88), groupe='mainA'),
}

POSES = {'boude': dict(visage='boude'), 'crie': dict(visage='crie'), 'dort': dict(visage='dort')}

BRAS = {'B': [(29.6, 34.4), (33.6, 31.0), (34.4, 26.6)],      # levé, tient le drapeau
        'A': [(19.6, 34.6), (17.8, 40.0), (19.2, 44.6)]}      # le poing serré
JAMBE = {'B': [(27.2, 47.0), (27.8, 52.4), (27.4, 56.8)],
         'A': [(21.6, 47.0), (22.0, 52.4), (21.2, 57.0)]}


def chausson(D, x, y, m):
    """Le chausson de lutin, le bout recourbé vers le haut."""
    D.poly([(x - 2.2, y - 1.6), (x + 1.6, y - 1.8), (x + 4.0, y - .8), (x + 5.4, y - 2.6), (x + 6.0, y - 1.6),
            (x + 5.0, y + 1.2), (x - 2.4, y + 1.4)], m)


def formes(nom='boude'):
    P = POSES[nom]
    D = Dessin(MAT)

    # ---- au fond : le bras lointain levé, le manche et le drapeau rouge
    D.calque('Bras lointain', 'Bras lointain')
    D.trait([(34.8, 30.0), (34.8, 3.4)], 1.2, 'manche')
    D.poly([(35.2, 3.4), (39.4, 2.4), (44.4, 3.8), (42.4, 7.6), (44.6, 11.6), (39.6, 10.8), (35.2, 12.6)], 'drapeau')
    D.trait([(37.4, 5.4), (41.4, 6.2)], .7, 'drapeau:hi')                   # le pli
    D.trait([(37.0, 9.4), (40.6, 8.6)], .7, 'drapeau:deep')
    D.poly(ellipse_pts(34.8, 3.0, .9, .9), 'grelot')                       # la boule du manche
    membre(D, BRAS['B'], (3.6, 3.2), 'brasB')
    D.poly(ellipse_pts(34.6, 26.4, 1.9, 1.8), 'mainB')                     # le poing sur le manche

    # ---- les jambes courtes, les chaussons
    D.calque('Jambe lointaine', 'Jambe lointaine')
    membre(D, JAMBE['B'], (3.8, 3.2), 'jambeB')
    chausson(D, 27.8, 58.4, 'piedB')
    D.calque('Jambe proche', 'Jambe proche')
    membre(D, JAMBE['A'], (4.2, 3.6), 'jambeA')
    chausson(D, 21.6, 58.6, 'piedA')

    # ---- le corps : la salopette, le gilet fluo
    D.calque('Corps', 'Corps')
    D.poly([(18.0, 33.0), (30.4, 32.8), (32.0, 38.0), (32.4, 44.0), (31.6, 48.6), (17.0, 48.6), (16.6, 42.0),
            (17.0, 36.0)], 'salop')
    D.trait([(24.4, 44.0), (24.4, 48.4)], .7, 'salop:deep')                # l'entrejambe
    D.poly([(23.4, 34.0), (27.8, 34.0), (27.6, 39.6), (23.6, 39.6)], 'salop:hi')   # la bavette
    D.poly(ellipse_pts(24.2, 35.0, .55, .55), 'bouton')
    D.poly(ellipse_pts(27.0, 35.0, .55, .55), 'bouton')
    # le gilet de manif, ouvert devant
    D.poly([(17.2, 33.2), (23.6, 32.8), (23.8, 45.0), (16.6, 44.6), (16.4, 38.0)], 'gilet')
    D.poly([(27.6, 32.8), (30.6, 33.0), (32.2, 38.0), (32.6, 44.6), (27.8, 45.2)], 'gilet')
    D.rect(16.6, 40.2, 23.8, 41.4, 'reflet')                                # la bande réfléchissante
    D.poly([(27.8, 40.2), (32.6, 40.2), (32.6, 41.4), (27.8, 41.4)], 'reflet')

    # ---- la tête : bonnet, oreille, visage épuisé
    D.calque('Tête', 'Tête')
    D.poly(ellipse_pts(25.0, 25.4, 7.2, 6.2), 'visage')
    # le bonnet, qui coiffe le crâne, la pointe retombée en arrière, le grelot
    D.poly([(16.8, 22.4), (16.4, 18.6), (14.6, 15.8), (11.4, 14.8), (8.6, 16.4), (8.2, 19.4), (6.6, 18.8),
            (6.8, 14.4), (10.4, 11.0), (16.4, 10.4), (22.4, 12.0), (28.0, 14.2), (31.8, 17.6), (33.2, 21.0)], 'bonnet')
    D.poly(ellipse_pts(7.6, 20.6, 1.9, 1.9), 'grelot')
    D.rect(7.0, 21.2, 8.4, 21.7, 'grelot:deep')
    D.poly([(16.2, 21.4), (33.4, 19.4), (33.8, 22.2), (16.6, 24.4)], 'revers')    # le revers du bonnet
    # l'oreille pointue, en arrière
    D.poly([(19.8, 24.0), (12.4, 20.2), (14.6, 25.4), (18.6, 28.6)], 'oreille')
    D.poly([(18.6, 24.8), (14.8, 22.6), (16.0, 25.6), (18.2, 27.0)], 'oreille:shade')
    # les yeux, décalés vers l'avant
    if P['visage'] == 'dort':
        for (x, y, l) in ((27.8, 25.6, 1.6), (31.6, 25.4, 1.3)):
            D.trait([(x - l, y), (x + l, y + .3)], .6, 'pupille')
    else:
        for (x, y, r) in ((27.8, 25.4, 1.6), (31.6, 25.2, 1.3)):
            D.poly(ellipse_pts(x, y, r, r * 1.1), 'oeil')
            D.poly(ellipse_pts(x + .4, y + .4, r * .5, r * .6), 'pupille')
        if P['visage'] == 'boude':
            # les paupières lourdes : la moitié haute de l'œil couverte
            D.poly([(25.8, 23.6), (29.8, 23.4), (29.8, 25.0), (25.8, 25.2)], 'visage:shade')
            D.poly([(30.0, 23.4), (33.2, 23.2), (33.2, 24.8), (30.0, 25.0)], 'visage:shade')
        else:
            # il crie : les sourcils froncés
            D.trait([(25.8, 22.8), (29.4, 24.0)], .8, 'pupille')
            D.trait([(30.2, 23.8), (33.0, 22.8)], .7, 'pupille')
    # les cernes violettes
    D.trait([(26.2, 27.4), (29.2, 27.6)], .8, 'cerne')
    D.trait([(30.4, 27.2), (32.8, 27.2)], .7, 'cerne')
    # le nez rond, rougi par le froid
    D.poly(ellipse_pts(33.0, 27.8, 1.7, 1.5), 'nez')
    if P['visage'] == 'crie':
        D.poly([(27.4, 29.4), (32.4, 29.6), (31.6, 32.2), (28.4, 32.0)], 'bouche')
        D.rect(27.8, 29.6, 32.0, 30.2, 'dents')
    else:
        D.trait([(27.6, 30.8), (29.6, 30.0), (31.6, 30.8)], .7, 'bouche')   # il boude

    # ---- le bras proche, le poing serré
    D.calque('Bras proche', 'Bras proche')
    membre(D, BRAS['A'], (4.0, 3.6), 'brasA')
    D.poly(ellipse_pts(19.4, 45.2, 2.0, 1.9), 'mainA')
    D.trait([(18.4, 45.0), (20.4, 45.0)], .5, 'mainA:deep')
    return D


PARTIES = ['Bras lointain', 'Jambe lointaine', 'Jambe proche', 'Corps', 'Tête', 'Bras proche']
DEVANT = ('Bras proche',)


def rendu(nom='boude'):
    return rendre(formes(nom), PARTIES)


def sans_devant(nom='boude'):
    return rendre_sans(formes(nom), PARTIES, DEVANT)


# ---------------------------------------------------------------------------
# LA FICHE D'ANIMATION
# ---------------------------------------------------------------------------
CLE = 'lutin:64x80:boude'
NOM_JS = 'LUTIN_HD'
SORTIE = 'lutin-hd-anim.donnees.js'
FLOTTANT = None
VARIANTE_PIECE = 'tete'
REDRESSER = {'tete': 10}

_D = {}


def _charger():
    if not _D:
        d, vis = B.charger(MOI, 'boude', {'crie': 'crie', 'dort': 'dort'})
        _D.update(dessin=d, visages=vis)
    return _D


def dessin():
    return _charger()['dessin']


VISAGES = _charger()['visages']
CONTOURS = B.contours(MOI, 'boude')

U = lambda p: (round(p[0] * 4 / 3, 1), round(p[1] * 4 / 3, 1))
EP_L, CO_L, MA_L = U(BRAS['B'][0]), U(BRAS['B'][1]), U(BRAS['B'][2])
EP_P, CO_P, MA_P = U(BRAS['A'][0]), U(BRAS['A'][1]), U(BRAS['A'][2])
avant_l = B.plus_pres((CO_L, MA_L), (EP_L, CO_L))
avant_p = B.plus_pres((CO_P, MA_P), (EP_P, CO_P))
# le manche et le drapeau suivent la main ; le tissu flotte à part
est_drapeau = lambda x, y: x >= 47 and y <= 17
est_manche = lambda x, y: y < 34 and x >= 45 and not est_drapeau(x, y)
GENOU = 70

PIECES = [
    # nom,            parent,          pivot,          calque,             règle
    ('bras_l_haut',   'torse',        EP_L,          'Bras lointain',   lambda x, y: not est_manche(x, y) and not est_drapeau(x, y) and not avant_l(x, y)),
    ('bras_l_avant',  'bras_l_haut',  CO_L,          'Bras lointain',   lambda x, y: not est_drapeau(x, y)),
    ('drapeau',       'bras_l_avant', (46.8, 8.0),   'Bras lointain',   est_drapeau),
    ('cuisse_l',      'bassin',       U((27.2, 47.0)), 'Jambe lointaine', lambda x, y: y <= GENOU),
    ('tibia_l',       'cuisse_l',     U((27.8, 52.4)), 'Jambe lointaine', lambda x, y: y > GENOU),
    ('cuisse_p',      'bassin',       U((21.6, 47.0)), 'Jambe proche',    lambda x, y: y <= GENOU),
    ('tibia_p',       'cuisse_p',     U((22.0, 52.4)), 'Jambe proche',    lambda x, y: y > GENOU),
    ('torse',         'bassin',       (32.0, 63.0),  'Corps',           lambda x, y: True),
    ('tete',          'torse',        (32.0, 42.0),  'Tete',            lambda x, y: True),
    ('bras_p_haut',   'torse',        EP_P,          'Bras proche',     lambda x, y: not avant_p(x, y)),
    ('bras_p_avant',  'bras_p_haut',  CO_P,          'Bras proche',     avant_p),
]
RACINE = ('bassin', (32.0, 63.0))
# sa traînée : l'orange fluo du gilet
FANTOME = {'couleur': '#ffa418', 'force': .7, 'opacite': .36}

REPOS_BRAS = {'p': C.repos_bras(EP_P, CO_P, MA_P), 'l': C.repos_bras(EP_L, CO_L, MA_L)}
bras = C.outil_bras(REPOS_BRAS)
RP, RL = REPOS_BRAS['p'], REPOS_BRAS['l']


def completer(pieces, devant):
    B.peindre_dessous(pieces, devant, dessin(), sans_devant('boude'), (('Corps', 'torse'),),
                      lambda n: n.startswith('bras_p'))


def cache_permis(nom, devant):
    if nom == 'torse' and devant.startswith('bras_p'): return False
    if nom.startswith(('cuisse', 'tibia')) and devant in ('torse', 'bras_p_avant', 'bras_p_haut'): return False
    return True


def vivant(nom, t):
    """Le drapeau claque toujours un peu."""
    if nom.startswith('attente'): return {'drapeau': 6 * math.sin(2 * math.pi * t)}
    if nom.startswith('course'): return {'drapeau': -10 + 8 * math.sin(4 * math.pi * t)}
    if nom in ('dash', 'plongeon'): return {'drapeau': -16}
    if nom == 'etourdi': return {'drapeau': 14 * math.sin(2 * math.pi * t)}
    return {'drapeau': 4}


P = C.pose
LEVE = bras('l', RL[0], RL[1])

# L'attente : il agite son drapeau sans conviction, pique du nez, sursaute.
ATTENTE = [
    (0, P({}, LEVE)),
    (.18, P({'torse': -2}, bras('l', RL[0] - 8, RL[1] - 10, -2))),
    (.36, P({'torse': 1}, bras('l', RL[0] + 6, RL[1] + 8, 1))),
    (.55, P({'torse': 4, 'tete': 14}, bras('l', RL[0] + 16, RL[1] + 26, 4), bras('p', RP[0] + 4, RP[1] + 6, 4),
            decal={'tete': (0, 2)}, y=1)),
    (.78, P({'torse': 5, 'tete': 18}, bras('l', RL[0] + 22, RL[1] + 34, 5), bras('p', RP[0] + 6, RP[1] + 8, 5),
            decal={'tete': (0, 2)}, y=1)),
    (.86, P({'torse': -3, 'tete': -8}, bras('l', RL[0] - 10, RL[1] - 12, -3), decal={'tete': (0, -1)}, y=-1)),
]


def bras_course(s, corps):
    """Le drapeau tenu en l'air, l'autre poing qui balance mollement."""
    return bras('p', RP[0] + 24 * s, RP[1] + 30 * s, corps), bras('l', RL[0] - 6 * s, RL[1] - 6 * s, corps)


# Le lancer : il abat le drapeau devant lui comme une hache.
LANCER = [
    (0, P({'torse': -10, 'tete': -6, 'cuisse_p': -10, 'tibia_p': 10, 'cuisse_l': 10, 'tibia_l': 8},
          bras('l', -120, -150, -10), bras('p', 120, 100, -10), rot=-5, x=-1)),
    (.3, P({'torse': 14, 'tete': 6, 'cuisse_p': -24, 'tibia_p': 14, 'cuisse_l': 18, 'tibia_l': 10},
           bras('l', 20, 10, 16), bras('p', 140, 110, 16), rot=8, x=3)),
    (.65, P({'torse': 12, 'tete': 6, 'cuisse_p': -22, 'tibia_p': 12, 'cuisse_l': 16, 'tibia_l': 10},
            bras('l', 26, 20, 14), bras('p', 136, 110, 14), rot=7, x=3)),
    (1, P({}, LEVE)),
]

# La charge : drapeau brandi bien haut, il hurle.
CHARGE = [
    (0, P({}, LEVE)),
    (1, P({'torse': -8, 'tete': -10, 'cuisse_p': -8, 'tibia_p': 6, 'cuisse_l': 8},
          bras('l', -96, -90, -8), bras('p', -40, -70, -8), rot=-3, y=-1)),
]

# Le dash : tête baissée, le drapeau pointé comme une lance.
DASH = [
    (0, P({'torse': 8, 'tete': 6, 'cuisse_p': -16, 'tibia_p': 26, 'cuisse_l': -8, 'tibia_l': 22},
          bras('l', 40, 0, 8), bras('p', 120, 90, 8), y=3, sx=1.06, sy=.93)),
    (.25, P({'torse': 14, 'tete': 10, 'cuisse_p': -40, 'tibia_p': 50, 'cuisse_l': 34, 'tibia_l': 30},
            bras('l', 8, -4, 24), bras('p', 150, 150, 24), rot=18, x=4, y=-3)),
    (.6, P({'torse': 12, 'tete': 10, 'cuisse_p': -34, 'tibia_p': 40, 'cuisse_l': 30, 'tibia_l': 24},
           bras('l', 10, -2, 22), bras('p', 146, 140, 22), rot=16, x=5, y=-2)),
    (1, P({'torse': 4, 'tete': 2}, bras('l', 30, -20, 6), rot=5, x=2)),
]

ANIMS, TENIR = C.standard(bras, tenir=bras('l', 20, -30), jambes=.75, vivant=vivant, dash=DASH, attente=ATTENTE,
                          tete_course=6, bras_course=bras_course, lancer=LANCER, charge=CHARGE, course_rot=4)
ANIMS['lancer']['images'] = [0, .15, .32, .7]
# sonné, il garde son drapeau en l'air (sinon le manche plonge sous le sol)
for _t, _q in ANIMS['etourdi']['cles']:
    _c = _q.get('rot', 0) + _q['angles'].get('torse', 0)
    _q['angles'].update(bras('l', RL[0] + 14 * (1 if _t else -1), RL[1] + 20 * (1 if _t else -1), _c))
ANIMS['attente']['tete'] = [(0, 'normale'), (.6, 'dort'), (.84, 'normale')]
ANIMS['lancer']['tete'] = [(.1, 'crie')]
ANIMS['charge']['tete'] = [(0, 'normale'), (.4, 'crie')]
ANIMS['dash']['tete'] = [(0, 'crie')]


def disque_dans(nom):
    return 'bras_l_avant', MA_L, 2


AU_SOL = [('a_terre', 'toutes'), ('plongeon', [-1]), ('plongeon', 'pas_dessous'), ('dash', 'pas_dessous'),
          ('lancer', 'pas_dessous')]


# sa marche à lui (hd_marches.py), à la place de la foulée commune
import hd_marches
hd_marches.appliquer(ANIMS, TENIR, hd_marches.lutin(bras, RP, RL), globals().get('vivant'))
