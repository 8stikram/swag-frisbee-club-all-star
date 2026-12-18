# -*- coding: utf-8 -*-
# DARK GANONDARA NOIRE HD — PROPOSITION H « le Masque » (retouchée : sans masque) (18/12/2026).
# Troisième tour, REFAIT À ZÉRO après « trop fouillis » : une silhouette forte
# et simple, peu de grandes masses, un ou deux signes par référence
# (création originale en parodie, aucun logo).
# APERÇU : pas encore enregistré dans persos-hd.js. Dessin ET fiche
# d'animation complètes (lu par hd_anim.py). Reprend le tricorne de la
# proposition F (hd_anim_dark_ganondara_f.py).
# LA SILHOUETTE : une COLONNE haute et étroite. Le tricorne, la longue cape
# droite jusqu'au sol (le violet en simple liseré), la crinière qui tombe raide jusqu'aux genoux, les
# longues jambes. Le visage vert dégagé, la grosse barbe de A et la bouche aux
# dents manquantes (18/12 : son choix, masque retiré). Trois masses : NOIR (tout le corps),
# VIOLET (la doublure), VERT (le haut du visage). Le rouge sombre en accent :
# les longues tassettes de plaques de A, l'œil, le sabre.
#   - le seigneur noir : la longue CAPE au haut col, le SABRE rouge ;
#   - le ninja légendaire : la CRINIÈRE jusqu'aux genoux et l'ŒIL ROUGE ;
#   - le roi du désert : la peau VERTE, le nez busqué, les sourcils roux ;
#   - le pirate des ténèbres : la grosse BARBE noire et les DENTS qui manquent ;
#   - le capitaine au crochet : le CROCHET et le TRICORNE à plume.
# Deux visages : « normale » et « rage » (la gueule ouverte, les yeux qui flambent).
# Ses gestes (à lui) :
#   - à l'attente il reste IMPASSIBLE, seul le sabre balance comme un pendule ;
#   - le lancer : la PICHENETTE, un coup sec du crochet, le reste immobile ;
#   - la charge : EN JOUE, le sabre pointé droit sur l'adversaire ;
#   - le dash : la FENTE BASSE, crochet devant, sabre traîné derrière.
import sys, math
import hd_anim_commun as C
import hd_bestiaire as B
from hd_formes import Dessin, ton, ellipse_pts, membre, rendre
from hd_anim_dark_ganondara import (ruban, botte_pirate, crochet, sabre_laser,
                                    NOIR, CRIN, ROUGE, OR, VIOLET, VIOLET_NOIR, ACIER, SABRE)
from hd_anim_dark_ganondara_f import tricorne, VERT, DOUBLURE

MOI = sys.modules[__name__]

# ---------------------------------------------------------------------------
# LE DESSIN
# ---------------------------------------------------------------------------
SOMBRE = ('#d0605c', '#8c1c24', '#6c121a', '#4c0a12', '#1e0306')    # le rouge sombre des tassettes

MAT = {
    'cape': ton(*NOIR, seuils=(.26, .58, .86), groupe='cape'),
    'doublure': ton(*DOUBLURE, seuils=(.3, .6, .86), groupe='cape'),
    'cheveux': ton(*CRIN, seuils=(.26, .58, .86), groupe='cheveux'),
    'plume': ton(*VIOLET, seuils=(.26, .58, .86), groupe='plume'),
    'brasB': ton(*NOIR, seuils=(.3, .6, .86), groupe='brasB'),
    'gant': ton(*NOIR, seuils=(.3, .62, .88), groupe='gant'),
    'garde': ton(*ACIER, seuils=(.3, .6, .86), groupe='garde'),
    'sabre': ton(*SABRE, separe=False),
    'jambeB': ton(*NOIR, seuils=(.3, .6, .86), groupe='jambeB'),
    'jambeA': ton(*NOIR, seuils=(.28, .58, .86), groupe='jambeA'),
    'basque': ton(*SOMBRE, seuils=(.24, .56, .84), groupe='basque'),
    'corps': ton(*NOIR, seuils=(.24, .56, .84), groupe='corps'),
    'plastron': ton('#b088e0', '#6a3aa0', '#542c86', '#3c1e64', '#140828', seuils=(.24, .56, .84), groupe='plastron'),
    'or': ton(*OR, separe=False),
    'visage': ton(*VERT, seuils=(.22, .58, .86), groupe='visage'),
    'barbe': ton(*CRIN, seuils=(.3, .6, .86), groupe='barbe'),
    'dent': ton('#ffffff', '#f2eee0', '#cfc8b0', '#8a8270', '#2a2620', separe=False),
    'gueule': ton('#6a2020', '#3a0c10', '#240608', '#140204', '#060000', separe=False),
    'roux': ton('#ffb070', '#e0582a', '#b83e18', '#7e2a10', '#2e0e04', separe=False),
    'oeil': ton('#ffb0a0', SABRE[2], SABRE[4], '#0a0808', '#0a0808', separe=False),
    'chapeau': ton(*NOIR, seuils=(.24, .56, .84), groupe='chapeau'),
    'brasA': ton(*NOIR, seuils=(.28, .6, .86), groupe='brasA'),
    'crochet': ton(*ACIER, seuils=(.3, .6, .86), groupe='crochet'),
}

POSES = {'normale': dict(visage='normale'), 'rage': dict(visage='rage')}

BRAS = {'B': [(33.4, 23.6), (35.6, 30.6), (35.8, 37.0)],
        'A': [(17.0, 23.8), (15.2, 30.8), (16.0, 37.2)]}
JAMBE = {'B': [(28.6, 41.4), (29.4, 49.2), (29.8, 55.4)],
         'A': [(21.8, 41.6), (21.2, 49.4), (20.8, 55.6)]}
TETE = (27.4, 14.6)
CROCHET = [(16.0, 38.4), (16.0, 41.4), (16.4, 43.6), (18.4, 45.0), (20.6, 44.0), (21.2, 41.8), (20.2, 40.2)]
SABRE_PTS = {'garde': [(35.6, 35.2), (36.8, 40.4)], 'lame': [(37.0, 41.0), (42.6, 55.8)]}


def formes(nom='normale'):
    P = POSES[nom]
    rage = P['visage'] == 'rage'
    D = Dessin(MAT)

    # ---- la colonne : la longue cape droite jusqu'au sol, doublée de violet
    D.calque('Cape', 'Cape')
    D.poly([(15.0, 19.6), (36.0, 19.4), (38.0, 30.0), (38.4, 46.0), (38.8, 59.6), (33.0, 58.8), (27.0, 59.6),
            (21.0, 58.8), (15.0, 59.6), (13.0, 59.4), (13.4, 46.0), (13.6, 30.0)], 'cape')
    D.trait([(37.2, 32.0), (38.0, 58.8)], .6, 'doublure:shade')                            # un liseré, pas plus
    D.trait([(14.6, 24.0), (14.2, 56.0)], .6, 'cape:hi')
    D.poly([(31.6, 20.0), (36.4, 12.4), (38.6, 13.6), (36.4, 21.0)], 'cape')             # le col dressé
    D.poly([(32.6, 19.8), (36.6, 13.6), (37.4, 14.2), (34.8, 20.2)], 'doublure')

    # ---- la crinière raide, hérissée, qui tombe jusqu'aux genoux
    D.calque('Cheveux', 'Cheveux')
    D.poly([(23.4, 7.6), (17.4, 7.2), (12.6, 4.2), (14.6, 9.0), (9.6, 9.0), (12.8, 13.0), (7.4, 16.4),
            (12.0, 19.0), (6.6, 24.6), (11.6, 26.0), (6.8, 33.0), (11.6, 33.4), (7.8, 40.4), (12.2, 39.6),
            (9.4, 47.6), (13.6, 44.6), (14.6, 49.6), (16.2, 40.0), (18.2, 28.0), (20.4, 18.0), (23.0, 12.0)],
           'cheveux')
    for (a, b) in (((18.8, 10.0), (13.4, 6.0)), ((18.2, 13.6), (9.6, 14.8)), ((17.2, 20.0), (9.4, 25.4))):
        D.trait([a, b], .5, 'cheveux:hi')
    for (a, b) in (((18.8, 18.0), (9.8, 33.6)), ((17.6, 26.0), (11.4, 44.0))):
        D.trait([a, b], .45, 'cheveux:shade')

    D.calque('Plume', 'Plume')
    ruban(D, [(22.4, 3.6), (18.2, 1.0), (13.0, .6), (8.8, 2.6), (6.2, 6.2)], (1.6, 3.4, 3.8, 3.0, 1.2), 'plume')

    # ---- le bras lointain : la manche noire, le sabre tenu pointe basse devant
    D.calque('Bras lointain', 'Bras lointain')
    membre(D, BRAS['B'], (5.6, 5.0), 'brasB')
    D.trait([(34.4, 25.6), (35.6, 29.0)], .5, 'brasB:hi')
    D.trait([(33.0, 34.8), (38.4, 34.6)], .8, 'doublure:base')
    D.poly(ellipse_pts(35.8, 38.0, 2.2, 2.0), 'gant')
    D.calque('Sabre', 'Sabre')
    sabre_laser(D, SABRE_PTS['garde'], SABRE_PTS['lame'], 'garde', 'sabre')
    D.poly(ellipse_pts(36.2, 38.2, 1.7, 1.3), 'gant')

    D.calque('Jambe lointaine', 'Jambe lointaine')
    membre(D, JAMBE['B'], (5.8, 5.0), 'jambeB')
    botte_pirate(D, 29.8, 57.8, 'jambeB')
    D.calque('Jambe proche', 'Jambe proche')
    membre(D, JAMBE['A'], (6.2, 5.4), 'jambeA')
    botte_pirate(D, 20.8, 58.0, 'jambeA')

    # ---- les longues tassettes de plaques rouge sombre (l'armure de A)
    D.calque('Basques', 'Basques')
    D.poly([(17.0, 40.4), (24.6, 40.6), (24.6, 46.2), (17.4, 47.0)], 'basque')
    D.poly([(29.0, 40.4), (34.6, 40.2), (35.0, 45.6), (29.4, 46.0)], 'basque')
    for y in (42.8, 45.0):
        D.trait([(17.2, y), (24.4, y)], .45, 'basque:deep')
        D.trait([(29.2, y), (34.8, y - .2)], .45, 'basque:deep')
    D.trait([(17.2, 41.0), (24.4, 41.2)], .45, 'basque:hi')

    # ---- le corps : l'armure noire, étroite, le plastron noir-violet
    D.calque('Corps', 'Corps')
    D.poly([(16.2, 21.2), (35.0, 21.0), (34.4, 31.0), (34.6, 41.2), (17.0, 41.4), (17.2, 31.0)], 'corps')
    D.poly([(20.4, 21.8), (32.6, 21.6), (32.0, 32.0), (26.6, 37.0), (21.0, 32.0)], 'plastron')
    D.poly([(22.0, 22.6), (26.0, 22.4), (25.8, 27.0), (22.4, 27.8)], 'plastron:hi')
    D.trait([(17.0, 24.0), (18.0, 38.0)], .5, 'corps:hi')
    D.poly([(16.8, 38.6), (34.8, 38.4), (34.8, 41.4), (16.8, 41.6)], 'corps:deep')            # la ceinture
    D.rect(24.4, 38.6, 27.8, 41.6, 'or:base')
    D.rect(25.2, 39.4, 27.0, 40.8, 'corps:deep')

    # ---- la tête : le visage vert dégagé, la barbe de A
    D.calque('Tête', 'Tête')
    cx, cy = TETE
    D.poly(ellipse_pts(cx, cy, 6.2, 6.6), 'visage')
    D.poly(ellipse_pts(cx - 5.4, cy + .6, 1.4, 2.2), 'visage:shade')                       # l'oreille
    D.poly([(cx + 4.0, cy - 1.2), (cx + 7.6, cy + 2.2), (cx + 7.2, cy + 3.4), (cx + 4.6, cy + 3.2)], 'visage')
    D.trait([(cx + 5.2, cy + .2), (cx + 7.2, cy + 2.4)], .5, 'visage:hi')
    D.poly(ellipse_pts(cx - 2.4, cy - 2.0, 2.0, 1.4), 'visage:hi')
    D.poly([(cx - 5.4, cy + 1.0), (cx + 6.2, cy + .6), (cx + 5.8, cy + 6.2), (cx + 2.0, cy + 8.0),
            (cx - 4.4, cy + 6.2)], 'visage')                                                    # la mâchoire carrée
    D.poly([(cx + 4.0, cy - 1.2), (cx + 7.6, cy + 2.2), (cx + 7.2, cy + 3.4), (cx + 4.6, cy + 3.2)], 'visage')
    D.trait([(cx + 5.2, cy + .2), (cx + 7.2, cy + 2.4)], .5, 'visage:hi')
    # la grosse barbe noire de A, des tempes jusque sur la poitrine, et la moustache
    D.poly([(cx - 5.6, cy + 2.4), (cx - 4.8, cy + 6.2), (cx - 5.8, cy + 10.4), (cx - 3.4, cy + 14.6),
            (cx + .4, cy + 15.6), (cx + 4.0, cy + 14.0), (cx + 6.4, cy + 9.4), (cx + 7.0, cy + 4.6),
            (cx + 5.0, cy + 5.4), (cx + 3.4, cy + 4.2), (cx + .6, cy + 4.4), (cx - 2.2, cy + 4.0), (cx - 4.0, cy + 2.4)],
           'barbe')
    D.trait([(cx - 4.4, cy + 6.0), (cx - 4.8, cy + 10.6)], .5, 'barbe:hi')
    D.trait([(cx - 2.6, cy + 12.0), (cx - 2.2, cy + 14.4)], .4, 'barbe:shade')
    D.trait([(cx + 4.6, cy + 11.0), (cx + 3.4, cy + 13.6)], .4, 'barbe:shade')
    D.poly([(cx - 1.4, cy + 4.6), (cx + 2.2, cy + 3.8), (cx + 6.2, cy + 4.6), (cx + 7.6, cy + 6.6),
            (cx + 5.4, cy + 5.8), (cx + 2.0, cy + 5.8), (cx - .4, cy + 6.2)], 'barbe:deep')        # la moustache
    for k in range(4):
        D.trait([(cx - 3.0 + 2.2 * k, cy + 9.0), (cx - 3.4 + 2.4 * k, cy + 13.4)], .4, 'barbe:shade')
    cles = {'R': 'oeil:base', 'h': 'oeil:hi', 'n': 'oeil:deep', 'f': 'roux', 'F': 'roux:shade',
            'S': 'visage:deep', 'k': 'gueule', 'd': 'dent', 'D': 'dent:shade', 'G': 'gueule:hi'}
    # la bouche aux dents manquantes, sous la moustache
    bx, by = round((cx + .2) * 2), round((cy + 6.4) * 2)
    if rage:
        D.motif(96, bx - 1, by - 1, ["  kkkkkkkk",
                                     " kddkdkddDk",
                                     " kGGGGGGGk",
                                     " kGGGGGGGk",
                                     " kkddkdDkk",
                                     "   kkkkkk"], cles)
    else:
        D.motif(96, bx - 1, by, ["kk        k",
                                 "kkkkkkkkkkk",
                                 " kddkdkdDk",
                                 "  kkkkkkk"], cles)
    ex, ey = round((cx + .4) * 2), round((cy - 1.4) * 2)
    D.motif(96, ex - 3, ey - 3, ["ffFF        FFf",
                                 " fffFFF  FFFff",
                                 "     FFFFF"], cles)
    D.motif(96, ex - 2, ey, ["SnnnnS   nnS",
                             "SnRhRn  nhRn",
                             "SnRnRn  nRnS",
                             " SnnS    nS"] if not rage else
                            ["SRRRRS   RRS",
                             "RhhRhR  RhhR",
                             "SRhhRR  hRRS",
                             " SRRS    RS"], cles)
    tricorne(D, 0, -.8)

    # ---- le bras proche : la manche noire, le poignet violet, le crochet
    D.calque('Bras proche', 'Bras proche')
    membre(D, BRAS['A'], (5.8, 5.2), 'brasA')
    D.trait([(16.4, 26.0), (15.2, 29.6)], .5, 'brasA:hi')
    D.poly([(13.4, 33.6), (18.6, 33.4), (18.6, 36.8), (13.6, 37.0)], 'doublure')
    crochet(D, CROCHET, 'crochet', 'doublure')
    return D


PARTIES = ['Cape', 'Cheveux', 'Plume', 'Bras lointain', 'Sabre', 'Jambe lointaine', 'Jambe proche',
           'Basques', 'Corps', 'Tête', 'Bras proche']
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
CLE = 'dark_ganondara_h:96x120:normale'
NOM_JS = 'DARK_GANONDARA_H_HD'
SORTIE = 'dark_ganondara_h-hd-anim.donnees.js'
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
    ('plume',         'tete',         U((22.4, 3.6)), 'Plume',           TOUT),
    ('bras_l_haut',   'torse',        EP_L,          'Bras lointain',   lambda x, y: not avant_l(x, y)),
    ('bras_l_avant',  'bras_l_haut',  CO_L,          'Bras lointain',   avant_l),
    ('sabre',         'bras_l_avant', MA_L,          'Sabre',           TOUT),
    ('cuisse_l',      'bassin',       U(JAMBE['B'][0]), 'Jambe lointaine', lambda x, y: y <= GENOU),
    ('tibia_l',       'cuisse_l',     U(JAMBE['B'][1]), 'Jambe lointaine', lambda x, y: y > GENOU),
    ('cuisse_p',      'bassin',       U(JAMBE['A'][0]), 'Jambe proche',    lambda x, y: y <= GENOU),
    ('tibia_p',       'cuisse_p',     U(JAMBE['A'][1]), 'Jambe proche',    lambda x, y: y > GENOU),
    ('basques',       'torse',        U((25.0, 40.6)), 'Basques',         TOUT),
    ('torse',         'bassin',       U((25.6, 41.0)), 'Corps',           TOUT),
    ('tete',          'torse',        U((27.4, 21.4)), 'Tete',            TOUT),
    ('bras_p_haut',   'torse',        EP_P,          'Bras proche',     lambda x, y: not avant_p(x, y)),
    ('bras_p_avant',  'bras_p_haut',  CO_P,          'Bras proche',     avant_p),
]
RACINE = ('bassin', U((25.6, 41.0)))
FANTOME = {'couleur': '#7430b0', 'force': .7, 'opacite': .36}

REPOS_BRAS = {'p': C.repos_bras(EP_P, CO_P, MA_P), 'l': C.repos_bras(EP_L, CO_L, MA_L)}
bras = C.outil_bras(REPOS_BRAS)
RP, RL = REPOS_BRAS['p'], REPOS_BRAS['l']
LAME0 = C.angle(*SABRE_PTS['lame'])


def lame(avant_ecran, vise):
    """L'angle de la pièce « sabre » pour que la lame pointe vers `vise`."""
    return vise - LAME0 - (avant_ecran - RL[1])


def completer(pieces, devant):
    B.peindre_dessous(pieces, devant, dessin(), sans_devant('normale'),
                      (('Corps', 'torse'), ('Basques', 'basques'), ('Jambe proche', 'cuisse_p'),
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




def pendule(i):
    """L'image i (sur 8) de l'attente : impassible, seul le sabre balance
    comme un pendule au bout du poignet ; la tête suit à peine."""
    t = i / 8
    s = math.sin(2 * math.pi * t)
    return P({'torse': -1, 'tete': -1 + 1.5 * s, 'sabre': 26 * s, 'cuisse_p': -1, 'tibia_p': 1},
             bras('p', RP[0], RP[1]), bras('l', RL[0] - 3 * s, RL[1] - 8 * s))


ATTENTE = [(i / 8, pendule(i)) for i in range(8)]

# Le lancer : la PICHENETTE, un coup sec du crochet, le reste presque immobile.
LANCER = [
    (0, P({'torse': -3, 'tete': -2},
          bras('p', 96, -10, -3), bras('l', RL[0], RL[1], -3), x=-.5)),
    (.3, P({'torse': 4, 'tete': -2, 'cuisse_p': -8, 'tibia_p': 4, 'cuisse_l': 6},
           bras('p', 24, 22, 4), bras('l', RL[0] + 4, RL[1] + 4, 4), rot=1, x=1)),
    (.65, P({'torse': 3, 'tete': -1, 'cuisse_p': -6, 'tibia_p': 3, 'cuisse_l': 4},
            bras('p', 32, 36, 3), bras('l', RL[0] + 3, RL[1] + 3, 3), rot=1, x=1)),
    (1, P({}, *REPOS)),
]

# La charge : EN JOUE, le sabre pointé droit sur l'adversaire, le crochet en arrière.
CHARGE = [
    (0, P({}, *REPOS)),
    (1, P({'torse': -2, 'tete': -3, 'cuisse_p': -10, 'tibia_p': 10, 'cuisse_l': 10, 'tibia_l': 6,
           'sabre': lame(-4, -2)}, bras('l', -6, -4, -2), bras('p', 150, 120, -2), y=1)),
]

# Le dash : la FENTE BASSE, crochet devant, sabre traîné derrière.
DASH = [
    (0, P({'torse': 4, 'cuisse_p': -6, 'tibia_p': 8, 'cuisse_l': 6, 'tibia_l': 4},
          bras('l', 100, 110, 4), bras('p', 60, 30, 4), y=1, sx=1.03, sy=.97)),
    (.25, P({'torse': 14, 'tete': -6, 'cuisse_p': -34, 'tibia_p': 14, 'cuisse_l': 34, 'tibia_l': 12,
             'sabre': lame(150, 172)}, bras('l', 140, 150, 14), bras('p', 34, 14, 14), rot=6, x=6, y=3)),
    (.6, P({'torse': 13, 'tete': -6, 'cuisse_p': -32, 'tibia_p': 14, 'cuisse_l': 32, 'tibia_l': 12,
            'sabre': lame(146, 168)}, bras('l', 136, 146, 13), bras('p', 36, 16, 13), rot=5, x=7, y=3)),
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
ANIMS['attente']['duree'] = ANIMS['attente_tenir']['duree'] = 3.2          # le pendule est lent
ANIMS['lancer']['images'] = [0, .15, .32, .7]
ANIMS['attente']['tete'] = [(0, 'normale')]
ANIMS['lancer']['tete'] = [(.1, 'rage'), (.8, 'normale')]
ANIMS['charge']['tete'] = [(0, 'normale'), (.6, 'rage')]
ANIMS['dash']['tete'] = [(0, 'normale')]


def disque_dans(nom):
    """Le disque pend au CROCHET."""
    return 'bras_p_avant', U((18.4, 45.2)), 0


AU_SOL = [('a_terre', 'toutes'), ('plongeon', [-1]), ('plongeon', 'pas_dessous'), ('dash', 'pas_dessous'),
          ('lancer', 'pas_dessous'), ('attente', 'pas_dessous')]
