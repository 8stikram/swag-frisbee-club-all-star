# -*- coding: utf-8 -*-
# LE SOLDAT DE PLOMB MALÉFIQUE HD (17/12/2026) — chapitre 5, le Pôle Nord de
# Jingle Bells. Un jouet de l'usine du Père Noël passé du côté du patron.
# Ennemi. Dessin ET fiche d'animation dans ce même fichier (lu par
# hd_anim.py, qui sort js/render/hd/donnees/soldat_plomb.js).
# Le dessin (repère 48 x 60, sol en y = 60, rendu 64 x 80) :
#   - le grand SHAKO rouge, sa plaque dorée, sa visière, son pompon blanc,
#     la jugulaire dorée ;
#   - la tête de bois peint : les JOUES rondes rouges, les yeux FIXES de
#     jouet (deux billes noires et leur reflet peint), la petite moustache ;
#   - la veste rouge à BRANDEBOURGS dorés, les épaulettes, le ceinturon ;
#   - le pantalon bleu à bande, les bottes vernies ;
#   - le fusil à BAÏONNETTE tenu droit dans la main lointaine ;
#   - la CLEF DE REMONTAGE plantée dans le dos, qui tourne.
# Deux visages : « fixe » (le dessin) et « furie » (les yeux rougeoient).
# Ses gestes : tout est RAIDE et mécanique, à-coups de jouet remonté :
#   - à l'attente il monte la garde, la tête qui pivote par crans, la clef
#     qui tourne dans son dos ;
#   - il court AU PAS DE L'OIE, jambes tendues ;
#   - le lancer : l'ESTOC à la baïonnette, tout droit devant ;
#   - la charge : il épaule son fusil, en joue ;
#   - le dash : il fonce raide comme un piquet, penché, en glissant.
import sys, math
import hd_anim_commun as C
import hd_bestiaire as B
from hd_formes import Dessin, ton, ellipse_pts, membre, rendre
from hd_bestiaire import rendre_sans

MOI = sys.modules[__name__]

# ---------------------------------------------------------------------------
# LE DESSIN
# ---------------------------------------------------------------------------
ROUGE = ('#ff8a80', '#dc2a2e', '#ac1622', '#740c18', '#36040a')
ROUGE_LOIN = ('#f07a74', '#c42228', '#94121e', '#640a14', '#30040a')
BLEU = ('#8aa8ff', '#2e4cc8', '#22389c', '#16246a', '#080e30')
OR = ('#fff6b4', '#ffd23a', '#e0a010', '#a86c06', '#4a2c02')
BOIS = ('#ffe8d4', '#f4c8a4', '#dca482', '#b07a5e', '#4e2c1c')
VERNI = ('#7a86a6', '#2e3448', '#22273a', '#181c2a', '#0c0e16')
ACIER = ('#ffffff', '#d4dce8', '#a0acc0', '#6c788e', '#2c3240')
CROSSE = ('#e0a868', '#a86a30', '#80501e', '#583410', '#261606')
BLANC = ('#ffffff', '#f4f4fa', '#d4d6e4', '#a6a8bc', '#4a4c60')

MAT = {
    'fusil': ton(*CROSSE, seuils=(.3, .6, .86), groupe='fusil'),
    'canon': ton(*ACIER, seuils=(.3, .6, .86), groupe='canon'),
    'baio': ton(*ACIER, seuils=(.24, .5, .8), groupe='canon'),
    'brasB': ton(*ROUGE_LOIN, seuils=(.3, .6, .86), groupe='brasB'),
    'gantB': ton(*BLANC, seuils=(.3, .62, .88), groupe='gantB'),
    'jambeB': ton(*BLEU, seuils=(.3, .6, .86), groupe='jambeB'),
    'botteB': ton(*VERNI, seuils=(.3, .62, .88), groupe='botteB'),
    'jambeA': ton(*BLEU, seuils=(.28, .58, .86), groupe='jambeA'),
    'botteA': ton(*VERNI, seuils=(.3, .62, .88), groupe='botteA'),
    'bande': ton(*ROUGE, separe=False),
    'clef': ton(*OR, seuils=(.3, .6, .86), groupe='clef'),
    'veste': ton(*ROUGE, seuils=(.26, .6, .88), groupe='veste'),
    'brande': ton(*OR, separe=False),
    'epaul': ton(*OR, seuils=(.3, .6, .86), groupe='epaul'),
    'ceinture': ton(*BLANC, seuils=(.3, .62, .88), groupe='ceinture'),
    'boucle': ton(*OR, separe=False),
    'visage': ton(*BOIS, seuils=(.24, .6, .88), groupe='visage'),
    'joue': ton('#ffb0a8', '#f2566a', '#d83a52', '#a42a3e', '#4a1018', separe=False),
    'oeil': ton('#ffffff', '#1c1e2c', '#1c1e2c', '#1c1e2c', '#0c0e16', separe=False),
    'furie': ton('#fff0a0', '#ff3a2a', '#c01818', '#801010', '#300404', separe=False),
    'moust': ton('#7a5a3a', '#3a2414', '#2a1a0e', '#1e1208', '#0e0804', separe=False),
    'bouche': ton('#c04a50', '#8a2030', '#6a1424', '#4a0c18', '#200408', separe=False),
    'shako': ton(*ROUGE, seuils=(.24, .56, .86), groupe='shako'),
    'visiere': ton(*VERNI, seuils=(.3, .6, .86), groupe='visiere'),
    'plaque': ton(*OR, seuils=(.3, .6, .86), groupe='plaque'),
    'pompon': ton(*BLANC, seuils=(.3, .62, .88), groupe='pompon'),
    'jugul': ton(*OR, separe=False),
    'brasA': ton(*ROUGE, seuils=(.28, .6, .86), groupe='brasA'),
    'gantA': ton(*BLANC, seuils=(.3, .62, .88), groupe='gantA'),
}

POSES = {'fixe': dict(visage='fixe'), 'furie': dict(visage='furie')}

BRAS = {'B': [(29.6, 27.4), (32.4, 33.4), (34.6, 37.0)],      # tient le fusil droit
        'A': [(18.6, 27.6), (16.8, 33.6), (17.2, 39.4)]}      # raide le long du corps
JAMBE = {'B': [(26.6, 41.0), (26.8, 49.6), (26.8, 56.6)],
         'A': [(21.6, 41.0), (21.6, 49.6), (21.4, 56.8)]}


def botte(D, x, y, m):
    D.poly([(x - 2.0, y - 4.0), (x + 2.0, y - 4.0), (x + 2.2, y - 1.4), (x + 4.4, y - .8), (x + 4.6, y + 1.4),
            (x - 2.2, y + 1.4)], m)


def formes(nom='fixe'):
    P = POSES[nom]
    D = Dessin(MAT)

    # ---- au fond : le fusil et le bras lointain
    D.calque('Bras lointain', 'Bras lointain')
    D.poly([(33.6, 40.0), (36.6, 40.0), (37.2, 48.6), (33.4, 48.6)], 'fusil')          # la crosse
    D.rect(34.2, 20.0, 36.2, 40.4, 'fusil')                                             # le fût
    D.rect(34.8, 12.0, 35.8, 22.0, 'canon')
    D.poly([(34.9, 12.2), (35.3, 3.4), (35.9, 12.2)], 'baio')                           # la baïonnette
    D.rect(34.2, 26.0, 36.2, 26.6, 'canon:deep')                                        # une bague
    membre(D, BRAS['B'], (4.0, 3.6), 'brasB')
    D.poly(ellipse_pts(35.0, 37.0, 1.9, 1.8), 'gantB')

    # ---- les jambes droites, bottes vernies
    D.calque('Jambe lointaine', 'Jambe lointaine')
    membre(D, JAMBE['B'], (4.2, 3.8), 'jambeB')
    D.trait([(27.4, 43.0), (27.4, 53.0)], .7, 'bande')
    botte(D, 26.8, 58.4, 'botteB')
    D.calque('Jambe proche', 'Jambe proche')
    membre(D, JAMBE['A'], (4.6, 4.0), 'jambeA')
    D.trait([(22.4, 43.0), (22.4, 53.0)], .8, 'bande')
    botte(D, 21.6, 58.6, 'botteA')

    # ---- le corps : la veste à brandebourgs, la clef dans le dos
    D.calque('Corps', 'Corps')
    D.rect(11.2, 30.6, 15.6, 31.8, 'clef')                                              # la tige
    D.poly([(8.2, 27.4), (11.4, 29.8), (11.4, 32.6), (8.2, 35.0), (7.0, 31.2)], 'clef')  # le papillon
    D.poly(ellipse_pts(9.0, 31.2, .7, 1.2), 'clef:deep')
    D.poly([(17.6, 25.6), (30.4, 25.4), (31.4, 30.0), (31.8, 38.0), (31.4, 42.6), (17.0, 42.6), (16.4, 36.0),
            (16.8, 29.0)], 'veste')
    for y in (28.2, 30.8, 33.4, 36.0):                                                   # les brandebourgs
        D.trait([(21.6, y), (29.4, y)], .8, 'brande:base')
        D.rect(20.8, y - .5, 21.6, y + .5, 'brande:shade')
        D.rect(29.2, y - .5, 30.0, y + .5, 'brande:shade')
    D.poly([(17.0, 38.6), (31.8, 38.4), (31.8, 40.6), (17.0, 40.8)], 'ceinture')
    D.rect(23.6, 38.6, 25.8, 40.6, 'boucle')
    D.poly([(26.8, 24.6), (31.6, 25.0), (32.4, 27.4), (27.6, 27.6)], 'epaul')           # l'épaulette lointaine

    # ---- la tête de bois peint et le shako
    D.calque('Tête', 'Tête')
    D.poly(ellipse_pts(25.4, 19.8, 6.4, 5.8), 'visage')
    # le shako, haut, un peu évasé
    D.poly([(19.4, 14.4), (18.8, 3.8), (30.8, 3.4), (30.6, 14.0)], 'shako')
    D.poly([(19.0, 4.0), (30.8, 3.6), (30.6, 5.2), (19.2, 5.6)], 'shako:deep')          # le bord du haut
    D.poly(ellipse_pts(24.8, 1.9, 2.3, 1.8), 'pompon')
    D.poly([(26.4, 7.0), (29.4, 6.8), (29.6, 10.4), (27.8, 11.6), (26.4, 10.4)], 'plaque')
    D.poly([(19.2, 12.6), (30.8, 12.4), (30.8, 14.2), (19.2, 14.4)], 'plaque')          # le galon
    D.poly([(27.0, 13.8), (33.4, 14.0), (32.6, 15.4), (27.4, 15.2)], 'visiere')
    # les yeux fixes de jouet, décalés vers l'avant
    yeux = ((27.2, 19.0), (30.8, 18.8))
    if P['visage'] == 'furie':
        for (x, y) in yeux:
            D.poly(ellipse_pts(x, y, 1.05, 1.15), 'furie')
            D.rect(x - .5, y - .6, x - .1, y - .2, 'furie:hi')
        D.trait([(25.6, 16.8), (28.2, 17.8)], .6, 'moust')
        D.trait([(29.6, 17.6), (31.8, 16.6)], .6, 'moust')
    else:
        for (x, y) in yeux:
            D.poly(ellipse_pts(x, y, 1.05, 1.15), 'oeil')
            D.rect(x - .5, y - .6, x - .1, y - .2, 'oeil:hi')
        D.trait([(26.0, 16.9), (28.2, 16.9)], .5, 'moust')                              # les sourcils peints
        D.trait([(29.8, 16.7), (31.8, 16.7)], .5, 'moust')
    # les joues rondes peintes
    D.poly(ellipse_pts(25.2, 21.8, 1.6, 1.4), 'joue')
    D.poly(ellipse_pts(31.4, 21.6, 1.1, 1.2), 'joue')
    D.poly(ellipse_pts(32.4, 20.4, .9, .9), 'visage:shade')                             # le petit nez rond
    # la petite moustache en guidon et le sourire pincé
    D.poly([(27.4, 22.8), (29.4, 22.4), (31.6, 22.8), (32.4, 22.0), (32.2, 23.4), (29.4, 23.6), (27.2, 23.6)], 'moust')
    D.trait([(28.4, 24.8), (30.6, 24.6)], .5, 'bouche')
    D.trait([(20.2, 14.6), (22.2, 24.0), (26.0, 25.4)], .6, 'jugul')                    # la jugulaire

    # ---- le bras proche, raide, l'épaulette
    D.calque('Bras proche', 'Bras proche')
    membre(D, BRAS['A'], (4.4, 4.0), 'brasA')
    D.poly([(15.0, 36.4), (19.2, 36.6), (19.2, 38.0), (15.0, 37.8)], 'brande')          # le parement doré
    D.poly(ellipse_pts(17.4, 39.8, 2.0, 1.9), 'gantA')
    D.poly([(16.0, 25.2), (21.8, 24.8), (22.6, 27.4), (15.6, 28.2)], 'epaul')
    D.trait([(16.0, 28.4), (16.2, 29.6)], .5, 'epaul:shade')                            # les franges
    D.trait([(18.0, 28.2), (18.2, 29.4)], .5, 'epaul:shade')
    D.trait([(20.0, 28.0), (20.2, 29.2)], .5, 'epaul:shade')
    return D


PARTIES = ['Bras lointain', 'Jambe lointaine', 'Jambe proche', 'Corps', 'Tête', 'Bras proche']
DEVANT = ('Bras proche',)


def rendu(nom='fixe'):
    return rendre(formes(nom), PARTIES)


def sans_devant(nom='fixe'):
    return rendre_sans(formes(nom), PARTIES, DEVANT)


# ---------------------------------------------------------------------------
# LA FICHE D'ANIMATION
# ---------------------------------------------------------------------------
CLE = 'soldat_plomb:64x80:fixe'
NOM_JS = 'SOLDAT_PLOMB_HD'
SORTIE = 'soldat_plomb-hd-anim.donnees.js'
FLOTTANT = None
VARIANTE_PIECE = 'tete'
REDRESSER = {'tete': 6}

_D = {}


def _charger():
    if not _D:
        d, vis = B.charger(MOI, 'fixe', {'furie': 'furie'})
        _D.update(dessin=d, visages=vis)
    return _D


def dessin():
    return _charger()['dessin']


VISAGES = _charger()['visages']
CONTOURS = B.contours(MOI, 'fixe')

U = lambda p: (round(p[0] * 4 / 3, 1), round(p[1] * 4 / 3, 1))
EP_L, CO_L, MA_L = U(BRAS['B'][0]), U(BRAS['B'][1]), U(BRAS['B'][2])
EP_P, CO_P, MA_P = U(BRAS['A'][0]), U(BRAS['A'][1]), U(BRAS['A'][2])
avant_p = B.plus_pres((CO_P, MA_P), (EP_P, CO_P))
# le fusil suit l'avant-bras (la main qui le tient)
est_fusil = lambda x, y: x >= 44.5
avant_l = lambda x, y: est_fusil(x, y) or B.plus_pres((CO_L, MA_L), (EP_L, CO_L))(x, y)
est_clef = lambda x, y: x <= 15 and 34 <= y <= 48
GENOU = 66

PIECES = [
    ('bras_l_haut',   'torse',        EP_L,          'Bras lointain',   lambda x, y: not avant_l(x, y)),
    ('bras_l_avant',  'bras_l_haut',  CO_L,          'Bras lointain',   avant_l),
    ('cuisse_l',      'bassin',       U(JAMBE['B'][0]), 'Jambe lointaine', lambda x, y: y <= GENOU),
    ('tibia_l',       'cuisse_l',     U(JAMBE['B'][1]), 'Jambe lointaine', lambda x, y: y > GENOU),
    ('cuisse_p',      'bassin',       U(JAMBE['A'][0]), 'Jambe proche',    lambda x, y: y <= GENOU),
    ('tibia_p',       'cuisse_p',     U(JAMBE['A'][1]), 'Jambe proche',    lambda x, y: y > GENOU),
    ('clef',          'torse',        (12.0, 41.6),  'Corps',           est_clef),
    ('torse',         'bassin',       (32.0, 55.0),  'Corps',           lambda x, y: not est_clef(x, y)),
    ('tete',          'torse',        (33.0, 33.0),  'Tete',            lambda x, y: True),
    ('bras_p_haut',   'torse',        EP_P,          'Bras proche',     lambda x, y: not avant_p(x, y)),
    ('bras_p_avant',  'bras_p_haut',  CO_P,          'Bras proche',     avant_p),
]
RACINE = ('bassin', (32.0, 55.0))
# sa traînée : le rouge de sa veste
FANTOME = {'couleur': '#dc2a2e', 'force': .7, 'opacite': .36}

REPOS_BRAS = {'p': C.repos_bras(EP_P, CO_P, MA_P), 'l': C.repos_bras(EP_L, CO_L, MA_L)}
bras = C.outil_bras(REPOS_BRAS)
RP, RL = REPOS_BRAS['p'], REPOS_BRAS['l']


def completer(pieces, devant):
    B.peindre_dessous(pieces, devant, dessin(), sans_devant('fixe'), (('Corps', 'torse'),),
                      lambda n: n.startswith('bras_p'))


def cache_permis(nom, devant):
    if nom in ('torse', 'clef') and devant.startswith('bras_p'): return False
    if nom.startswith(('cuisse', 'tibia')) and devant in ('torse', 'bras_p_avant', 'bras_p_haut'): return False
    return True


def vivant(nom, t):
    """La clef de remontage tourne toujours (par crans de 30°)."""
    return {'clef': 30 * math.floor(t * 8)}


P = C.pose
GARDE = bras('l', RL[0], RL[1])

# L'attente : la garde, la tête qui pivote par crans (des clés rapprochées =
# un à-coup mécanique), la clef qui tourne.
ATTENTE = [
    (0, P({}, GARDE)),
    (.22, P({}, GARDE)),
    (.25, P({'tete': -5}, GARDE, decal={'tete': (0, -1)})),
    (.47, P({'tete': -5}, GARDE, decal={'tete': (0, -1)})),
    (.5, P({'tete': 3}, GARDE)),
    (.72, P({'tete': 3}, GARDE)),
    (.75, P({}, GARDE, y=-1)),
    (.97, P({}, GARDE)),
]


# La course : le pas de l'oie, jambes tendues, raide comme un piquet.
def oie(phi, tenir=False):
    s = math.sin(2 * math.pi * phi)
    lp, ll = max(0, s), max(0, -s)
    q = {'cuisse_p': -50 * lp + 6 * ll, 'tibia_p': 0, 'cuisse_l': -50 * ll + 6 * lp, 'tibia_l': 0,
         'torse': -3, 'tete': -2}
    bp = bras('p', RP[0] - 40 * ll, RP[1] - 40 * ll, -3)
    return P(q, bp, GARDE if not tenir else bras('l', 20, -10, -3), y=-2 * (lp + ll) + 1, rot=-2)


# Le lancer : l'estoc à la baïonnette.
LANCER = [
    (0, P({'torse': -6, 'cuisse_p': -6, 'cuisse_l': 10}, bras('l', 150, 170, -6), bras('p', 110, 100, -6), rot=-4, x=-2)),
    (.3, P({'torse': 6, 'cuisse_p': -30, 'tibia_p': 4, 'cuisse_l': 22}, bras('l', 30, 150, 12), bras('p', 140, 130, 12),
           rot=6, x=5)),
    (.65, P({'torse': 6, 'cuisse_p': -28, 'tibia_p': 4, 'cuisse_l': 20}, bras('l', 32, 152, 11), bras('p', 140, 130, 11),
            rot=5, x=5)),
    (1, P({}, GARDE)),
]

# La charge : en joue.
CHARGE = [
    (0, P({}, GARDE)),
    (1, P({'torse': -4, 'tete': 4, 'cuisse_p': -10, 'cuisse_l': 12}, bras('l', 40, 156, -4), bras('p', 30, -10, -4),
          rot=-2)),
]

# Le dash : raide comme un piquet, penché, il glisse.
DASH = [
    (0, P({'cuisse_p': -4, 'cuisse_l': 4}, GARDE, bras('p', RP[0], RP[1]), y=2, sx=1.05, sy=.95)),
    (.2, P({'tete': -6, 'cuisse_p': -8, 'cuisse_l': 8}, bras('l', 50, 130, 24), bras('p', 140, 140, 24), rot=24, x=4)),
    (.6, P({'tete': -6, 'cuisse_p': -8, 'cuisse_l': 8}, bras('l', 50, 130, 26), bras('p', 140, 140, 26), rot=26, x=6)),
    (1, P({'cuisse_p': -4, 'cuisse_l': 4}, GARDE, rot=6, x=3)),
]

ANIMS, TENIR = C.standard(bras, tenir=bras('l', 20, -10), jambes=.8, vivant=vivant, dash=DASH, attente=ATTENTE,
                          lancer=LANCER, charge=CHARGE)
ANIMS['course'] = {'type': 'foulee', 'cles': [(i / 16, oie(i / 16)) for i in range(16)], 'images': 8}
ANIMS['course_tenir'] = {'type': 'foulee', 'cles': [(i / 16, oie(i / 16, True)) for i in range(16)], 'images': 8}
for _n in ('course', 'course_tenir'):
    for _t, _q in ANIMS[_n]['cles']: _q['angles']['clef'] = 30 * math.floor(_t * 8)
ANIMS['lancer']['images'] = [0, .15, .32, .7]
ANIMS['lancer']['tete'] = [(.1, 'furie')]
ANIMS['charge']['tete'] = [(0, 'normale'), (.5, 'furie')]
ANIMS['dash']['tete'] = [(0, 'furie')]


def disque_dans(nom):
    return 'bras_l_avant', MA_L, 2


AU_SOL = [('a_terre', 'toutes'), ('plongeon', [-1]), ('plongeon', 'pas_dessous'), ('dash', 'pas_dessous'),
          ('lancer', 'pas_dessous'), ('course', 'pas_dessous'), ('course_tenir', 'pas_dessous')]


# sa marche à lui (hd_marches.py), à la place de la foulée commune
import hd_marches
hd_marches.appliquer(ANIMS, TENIR, hd_marches.soldat(bras, RP, RL), globals().get('vivant'))
