# -*- coding: utf-8 -*-
# CROUPIER-GARDE HD (17/12/2026) — chapitre 7, « le casino du gratte-ciel ».
# Ennemi : il défend sa table en LANÇANT SES JETONS. Dessin ET fiche
# d'animation dans ce même fichier (lu par hd_anim.py, qui sort
# js/render/hd/donnees/croupier_garde.js).
# Le dessin (repère 48 x 60, sol en y = 60, rendu 64 x 80) :
#   - les cheveux plaqués à la raie, la fine moustache, la VISIÈRE verte
#     translucide de croupier ;
#   - la chemise blanche aux manches tenues par des bracelets, le NŒUD
#     PAPILLON noir, le GILET ROUGE à boutons dorés, le pantalon noir ;
#   - un JETON dans la main lointaine, un PAQUET DE CARTES dans la proche.
# Deux visages : « normale » (le sourire de façade) et « vise » (un œil
# plissé, la pichenette).
# Ses gestes :
#   - à l'attente il fait SAUTER SON JETON d'une pichenette et le rattrape,
#     le paquet de cartes contre la hanche ;
#   - le lancer : la PICHENETTE de croupier, le bras qui part du torse et
#     se déplie à plat, le poignet qui claque (comme on envoie une carte) ;
#   - la charge : le jeton pincé près de l'oreille, il vise ;
#   - le dash : il file de biais, raide, comme entre deux tables.
import sys, math
import hd_anim_commun as C
import hd_bestiaire as B
from hd_formes import Dessin, ton, ellipse_pts, membre, rendre
from hd_bestiaire import rendre_sans

MOI = sys.modules[__name__]

PEAU = ('#ffe6d0', '#f4c4a0', '#d89c7c', '#aa6e54', '#4c2618')
CHEVEUX = ('#5a5048', '#221a16', '#1a1410', '#120e0a', '#060402')
BLANC = ('#ffffff', '#eef0f6', '#cdd0dc', '#969aac', '#3a3e50')
BLANC_LOIN = ('#f4f6fa', '#dfe2ea', '#bcc0cc', '#8a8ea0', '#34384a')
ROUGE = ('#ff9a8a', '#d0283a', '#a41a2c', '#701020', '#2c0408')
NOIR = ('#6e7486', '#2c2f3a', '#21232c', '#17181f', '#07080c')
NOIR_LOIN = ('#62687a', '#262832', '#1c1e26', '#14151a', '#060608')
OR = ('#fff6b4', '#ffd23a', '#e0a010', '#a86c06', '#4a2c02')
VERT = ('#c8ffcc', '#40c460', '#28a048', '#187034', '#063014')

MAT = {
    'brasB': ton(*BLANC_LOIN, seuils=(.3, .6, .86), groupe='brasB'),
    'mainB': ton(*PEAU, seuils=(.3, .62, .88), groupe='mainB'),
    'jeton': ton(*ROUGE, separe=False),
    'jambeB': ton(*NOIR_LOIN, seuils=(.3, .6, .86), groupe='jambeB'),
    'piedB': ton(*NOIR_LOIN, seuils=(.3, .62, .88), groupe='piedB'),
    'jambeA': ton(*NOIR, seuils=(.28, .58, .86), groupe='jambeA'),
    'piedA': ton(*NOIR, seuils=(.3, .62, .88), groupe='piedA'),
    'cou': ton(*PEAU, seuils=(.3, .62, .88), groupe='cou'),
    'chemise': ton(*BLANC, seuils=(.26, .6, .88), groupe='chemise'),
    'gilet': ton(*ROUGE, seuils=(.24, .56, .86), groupe='gilet'),
    'noeud': ton(*NOIR, separe=False),
    'bouton': ton(*OR, separe=False),
    'visage': ton(*PEAU, seuils=(.24, .6, .88), groupe='visage'),
    'cheveux': ton(*CHEVEUX, seuils=(.26, .56, .84), groupe='cheveux'),
    'visiere': ton(*VERT, seuils=(.3, .6, .86), groupe='visiere'),
    'blanc': ton('#ffffff', '#ffffff', BLANC[1], BLANC[2], BLANC[4], separe=False),
    'iris': ton(CHEVEUX[1], CHEVEUX[2], CHEVEUX[3], CHEVEUX[4], CHEVEUX[4], separe=False),
    'bouche': ton(ROUGE[3], ROUGE[3], ROUGE[4], ROUGE[4], ROUGE[4], separe=False),
    'brasA': ton(*BLANC, seuils=(.28, .6, .86), groupe='brasA'),
    'mainA': ton(*PEAU, seuils=(.3, .62, .88), groupe='mainA'),
    'cartes': ton(*BLANC, separe=False),
}

POSES = {'normale': dict(visage='normale'), 'vise': dict(visage='vise')}

# mince et raide comme un piquet
BRAS = {'B': [(32.6, 24.8), (35.0, 31.8), (34.8, 38.4)],
        'A': [(18.0, 25.0), (15.8, 32.0), (16.6, 38.8)]}
JAMBE = {'B': [(28.4, 40.6), (29.6, 48.8), (30.2, 56.2)],
         'A': [(21.8, 40.8), (21.0, 49.0), (20.4, 56.4)]}


def chaussure(D, x, y, m):
    D.poly([(x - 2.8, y - 2.2), (x + 1.8, y - 2.4), (x + 4.4, y - 1.2), (x + 5.8, y - .2), (x + 5.8, y + 1.6),
            (x - 3.0, y + 1.6)], m)
    D.rect(x - 3.0, y + 1.0, x + 5.8, y + 1.6, m + ':deep')
    D.rect(x + 2.8, y - 1.4, x + 4.8, y - .8, m + ':hi')


def manche(D, pts, larg, m):
    """La manche de chemise blanche, son bracelet noir au biceps, la manchette."""
    membre(D, pts, larg, m)
    (x0, y0), (x1, y1), (x2, y2) = pts
    x, y = x0 + (x1 - x0) * .55, y0 + (y1 - y0) * .55
    D.trait([(x - 2.4, y - .3), (x + 2.4, y + .3)], .7, 'noeud')                        # le bracelet de manche
    D.trait([(x1 - 2.4, y1 + .2), (x1 + 2.2, y1 + .6)], .45, m + ':shade')              # le pli du coude
    D.rect(x2 - 2.2, y2 - 2.4, x2 + 2.2, y2 - 1.2, m + ':hi')                          # la manchette


def formes(nom='normale'):
    P = POSES[nom]
    D = Dessin(MAT)

    D.calque('Bras lointain', 'Bras lointain')
    manche(D, BRAS['B'], (4.8, 4.2), 'brasB')
    D.poly(ellipse_pts(34.8, 39.2, 2.1, 2.1), 'mainB')
    D.calque('Jeton', 'Jeton')
    D.poly(ellipse_pts(36.6, 38.4, 1.9, 1.5), 'jeton')                                 # le jeton, de chant
    D.rect(35.6, 38.0, 37.6, 38.8, 'jeton:hi')
    D.rect(36.2, 37.2, 37.0, 39.6, 'blanc')

    D.calque('Jambe lointaine', 'Jambe lointaine')
    membre(D, JAMBE['B'], (5.0, 4.4), 'jambeB')
    chaussure(D, 30.2, 57.8, 'piedB')
    D.calque('Jambe proche', 'Jambe proche')
    membre(D, JAMBE['A'], (5.4, 4.8), 'jambeA')
    D.trait([(21.6, 43.0), (20.8, 54.6)], .4, 'jambeA:hi')
    chaussure(D, 20.4, 58.0, 'piedA')

    # ---- le corps : chemise, gilet rouge, nœud papillon
    D.calque('Corps', 'Corps')
    D.rect(23.6, 18.8, 28.8, 23.4, 'cou')
    D.poly([(17.4, 22.8), (32.8, 22.6), (34.6, 25.0), (33.6, 31.4), (32.8, 41.6), (18.8, 41.8), (17.6, 31.4),
            (16.2, 25.2)], 'chemise')
    D.poly([(17.6, 24.4), (23.4, 23.2), (26.2, 31.6), (29.0, 23.2), (33.6, 24.6), (33.0, 31.4), (32.6, 41.0),
            (29.2, 43.0), (26.2, 41.6), (23.0, 43.0), (19.2, 41.0), (18.0, 31.4)], 'gilet')
    D.trait([(26.2, 31.8), (26.2, 41.4)], .4, 'gilet:deep')
    for y in (33.0, 35.8, 38.6):
        D.rect(26.6, y, 27.4, y + .8, 'bouton')
    D.trait([(19.6, 36.4), (23.0, 36.2)], .4, 'gilet:deep')                            # les poches du gilet
    D.trait([(29.2, 36.2), (32.2, 36.0)], .4, 'gilet:deep')
    D.trait([(30.0, 33.8), (31.6, 35.8)], .35, 'bouton')                               # la chaîne de montre
    D.trait([(18.6, 26.0), (22.4, 24.6)], .5, 'gilet:hi')
    # le nœud papillon
    D.poly([(23.0, 21.2), (26.2, 22.4), (29.4, 21.2), (29.4, 24.0), (26.2, 22.8), (23.0, 24.0)], 'noeud')
    D.rect(25.6, 21.8, 26.8, 23.4, 'noeud:hi')
    D.poly([(22.8, 21.4), (24.6, 23.2), (23.4, 23.6)], 'chemise:hi')                  # le col cassé

    # ---- la tête : raie plaquée, fine moustache, visière verte
    D.calque('Tête', 'Tête')
    D.poly(ellipse_pts(26.6, 13.2, 7.0, 7.6), 'visage')
    D.poly(ellipse_pts(27.8, 17.6, 5.4, 4.4), 'visage')
    D.poly([(19.6, 13.6), (19.4, 8.0), (22.4, 5.0), (27.6, 4.2), (32.4, 5.4), (34.0, 8.0), (31.0, 7.2),
            (26.8, 7.0), (23.2, 8.6), (21.8, 11.4), (21.6, 14.6)], 'cheveux')
    D.trait([(22.0, 6.4), (27.0, 5.0)], .55, 'cheveux:hi')                             # la gomina qui brille
    D.trait([(24.6, 5.2), (23.8, 8.0)], .3, 'cheveux:deep')                            # la raie
    D.poly(ellipse_pts(21.6, 15.0, 1.5, 2.1), 'visage:shade')
    # la visière verte translucide : le bandeau, la casquette sans fond
    D.poly([(20.0, 8.6), (28.0, 7.2), (34.4, 8.6), (39.0, 11.0), (38.4, 12.0), (33.6, 10.8), (27.6, 10.0),
            (20.6, 11.0)], 'visiere')
    D.trait([(28.0, 8.2), (36.6, 10.4)], .4, 'visiere:hi')
    cles = {'W': 'blanc', 'i': 'iris', 'k': 'cheveux:deep', 's': 'visage:shade', 'b': 'bouche',
            'd': 'blanc', 'h': 'visage:hi', 'm': 'cheveux'}
    D.motif(64, 32, 16, [" kkk   kkk"], cles)
    if P['visage'] == 'vise':
        D.motif(64, 32, 18, ["WWii   kkk",
                             "WWii    ",
                             " ss    ss"], cles)
    else:
        D.motif(64, 32, 18, ["WWii   Wii",
                             "WWii   Wii",
                             " ss    ss"], cles)
    D.motif(64, 44, 22, [" s", "ss"], cles)
    D.motif(64, 37, 23, ["m      m", " mmmmmm"], cles)                                 # la fine moustache en croc
    D.motif(64, 39, 26, ["    b", "bbbb"], cles)                                        # le sourire de façade

    # ---- le bras proche, le paquet de cartes
    D.calque('Bras proche', 'Bras proche')
    manche(D, BRAS['A'], (5.2, 4.6), 'brasA')
    D.poly(ellipse_pts(16.6, 39.4, 2.2, 2.2), 'mainA')
    D.calque('Cartes', 'Cartes')
    D.poly([(14.2, 37.2), (18.8, 36.4), (19.6, 41.0), (15.0, 41.8)], 'cartes')
    D.poly([(14.6, 38.0), (18.6, 37.4), (19.0, 40.2), (15.0, 40.8)], 'jeton')        # le dos rouge
    D.trait([(15.4, 39.4), (18.4, 38.8)], .3, 'jeton:hi')
    D.poly(ellipse_pts(16.4, 40.4, 1.7, 1.4), 'mainA')                                 # le pouce dessus
    return D


PARTIES = ['Bras lointain', 'Jeton', 'Jambe lointaine', 'Jambe proche', 'Corps', 'Tête', 'Bras proche',
           'Cartes']
DEVANT = ('Bras proche', 'Cartes')


def rendu(nom='normale'):
    return rendre(formes(nom), PARTIES)


def sans_devant(nom='normale'):
    return rendre_sans(formes(nom), PARTIES, DEVANT)


CLE = 'croupier_garde:64x80:normale'
NOM_JS = 'CROUPIER_GARDE_HD'
SORTIE = 'croupier_garde-hd-anim.donnees.js'
FLOTTANT = None
VARIANTE_PIECE = 'tete'
REDRESSER = {'tete': 8}

_D = {}


def _charger():
    if not _D:
        d, vis = B.charger(MOI, 'normale', {'vise': 'vise'})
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
    ('jeton',         'bras_l_avant', MA_L,          'Jeton',           lambda x, y: True),
    ('cuisse_l',      'bassin',       U(JAMBE['B'][0]), 'Jambe lointaine', lambda x, y: y <= GENOU),
    ('tibia_l',       'cuisse_l',     U(JAMBE['B'][1]), 'Jambe lointaine', lambda x, y: y > GENOU),
    ('cuisse_p',      'bassin',       U(JAMBE['A'][0]), 'Jambe proche',    lambda x, y: y <= GENOU),
    ('tibia_p',       'cuisse_p',     U(JAMBE['A'][1]), 'Jambe proche',    lambda x, y: y > GENOU),
    ('torse',         'bassin',       U((25.0, 40.6)), 'Corps',           lambda x, y: True),
    ('tete',          'torse',        U((26.2, 21.6)), 'Tete',            lambda x, y: True),
    ('bras_p_haut',   'torse',        EP_P,          'Bras proche',     lambda x, y: not avant_p(x, y)),
    ('bras_p_avant',  'bras_p_haut',  CO_P,          'Bras proche',     avant_p),
    ('cartes',        'bras_p_avant', MA_P,          'Cartes',          lambda x, y: True),
]
RACINE = ('bassin', U((25.0, 40.6)))
# sa traînée : le rouge des jetons
FANTOME = {'couleur': '#d0283a', 'force': .7, 'opacite': .36}

REPOS_BRAS = {'p': C.repos_bras(EP_P, CO_P, MA_P), 'l': C.repos_bras(EP_L, CO_L, MA_L)}
bras = C.outil_bras(REPOS_BRAS)
RP, RL = REPOS_BRAS['p'], REPOS_BRAS['l']


def completer(pieces, devant):
    B.peindre_dessous(pieces, devant, dessin(), sans_devant('normale'),
                      (('Corps', 'torse'), ('Jambe proche', 'cuisse_p'), ('Jambe lointaine', 'cuisse_l')),
                      lambda n: n.startswith('bras_p') or n == 'cartes')


def cache_permis(nom, devant):
    if nom == 'torse' and (devant.startswith('bras_p') or devant == 'cartes'): return False
    if nom.startswith(('cuisse', 'tibia')) and devant in ('torse', 'cartes', 'bras_p_avant', 'bras_p_haut'):
        return False
    return True


P = C.pose
REPOS = (bras('l', RL[0], RL[1]), bras('p', RP[0], RP[1]))
# l'attente : l'avant-bras lointain à l'horizontale, le jeton sur le pouce
POUCE = bras('l', 84, -12)
HANCHE = bras('p', 104, 40)                       # le paquet de cartes contre la hanche
CAMPE = {'cuisse_p': -3, 'tibia_p': 1, 'cuisse_l': 3, 'torse': -2, 'tete': -2}


def _c(**k):
    d = dict(CAMPE); d.update(k); return d


def saut(h, avant):
    """Le décalage du jeton, h pixels VERS LE HAUT de l'écran : il se compte
    dans le repère de l'avant-bras, tourné de (avant - repos)."""
    r = math.radians(avant - RL[1] + CAMPE['torse'])
    return (-math.sin(r) * h, -math.cos(r) * h)


# Le jeton saute d'une pichenette, monte devant le visage, retombe dans la main.
ATTENTE = [
    (0, P(_c(), POUCE, HANCHE)),
    (.1, P(_c(), bras('l', 80, -24), HANCHE, decal={'jeton': saut(3, -24)})),
    (.25, P(_c(tete=-6), bras('l', 84, -16), HANCHE, decal={'jeton': saut(12, -16)})),
    (.4, P(_c(tete=-3), POUCE, HANCHE, decal={'jeton': saut(4, -12)})),
    (.5, P(_c(), bras('l', 86, -6), HANCHE, decal={'torse': (0, 1)})),
    (.75, P(_c(tete=0), POUCE, HANCHE)),
]

# Le lancer : la pichenette de croupier. Le bras part replié contre le
# torse, se déplie À PLAT, le poignet claque : le jeton file droit.
LANCER = [
    (0, P({'torse': -4, 'tete': -2, 'cuisse_p': -6, 'tibia_p': 6, 'cuisse_l': 8},
          bras('l', 120, -150, -4), bras('p', 100, 60, -4), rot=-2, x=-1)),
    (.3, P({'torse': 8, 'tete': 2, 'cuisse_p': -18, 'tibia_p': 10, 'cuisse_l': 14, 'tibia_l': 6},
           bras('l', 6, 4, 8), bras('p', 120, 90, 8), rot=3, x=2)),
    (.65, P({'torse': 6, 'tete': 2, 'cuisse_p': -16, 'tibia_p': 10, 'cuisse_l': 12, 'tibia_l': 6},
            bras('l', 8, 20, 6), bras('p', 118, 90, 6), rot=3, x=2)),
    (1, P({}, *REPOS)),
]

# La charge : le jeton pincé près de l'oreille, il vise.
CHARGE = [
    (0, P({}, *REPOS)),
    (1, P({'torse': -4, 'tete': -2, 'cuisse_p': -8, 'tibia_p': 6, 'cuisse_l': 8},
          bras('l', 140, -100, -4), HANCHE, rot=-2, y=1)),
]

# Le dash : il file de biais, raide, comme entre deux tables.
DASH = [
    (0, P({'torse': 2, 'cuisse_p': -10, 'tibia_p': 16, 'cuisse_l': -4, 'tibia_l': 14},
          bras('l', 100, 70, 2), HANCHE, y=2, sx=1.04, sy=.95)),
    (.25, P({'torse': 4, 'tete': -2, 'cuisse_p': -36, 'tibia_p': 30, 'cuisse_l': 30, 'tibia_l': 20},
            bras('l', 150, 140, 8), bras('p', 100, 50, 8), rot=8, x=4, y=-2)),
    (.6, P({'torse': 4, 'tete': -2, 'cuisse_p': -30, 'tibia_p': 26, 'cuisse_l': 26, 'tibia_l': 18},
           bras('l', 148, 140, 8), bras('p', 100, 50, 8), rot=7, x=5, y=-1)),
    (1, P({'torse': 2}, *REPOS, rot=3, x=2)),
]

ANIMS, TENIR = C.standard(bras, tenir=bras('l', 40, -10), jambes=.85, dash=DASH, attente=ATTENTE,
                          lancer=LANCER, charge=CHARGE, tete_course=-2, course_rot=4)
ANIMS['lancer']['images'] = [0, .15, .32, .7]
ANIMS['attente']['tete'] = [(0, 'normale'), (.2, 'vise'), (.42, 'normale')]
ANIMS['lancer']['tete'] = [(0, 'vise')]
ANIMS['charge']['tete'] = [(0, 'normale'), (.4, 'vise')]


def disque_dans(nom):
    return 'bras_l_avant', MA_L, 2


AU_SOL = [('a_terre', 'toutes'), ('plongeon', [-1]), ('plongeon', 'pas_dessous'), ('dash', 'pas_dessous'),
          ('lancer', 'pas_dessous')]
