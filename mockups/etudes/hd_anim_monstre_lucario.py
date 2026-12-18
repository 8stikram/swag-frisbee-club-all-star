# -*- coding: utf-8 -*-
# LE DEUXIÈME MONSTRE DE KAIBAGRID (18/12/2026) — chapitre 9. Création
# originale en parodie, fusion de quatre (taille de Léon, rapide, corps à
# corps) :
#   - LUCARIO : le chacal debout, le masque noir et les yeux rouges, les
#     oreilles pointues, les deux mèches d'aura qui pendent derrière la tête,
#     la pointe blanche sur la poitrine et sur le dos des poignets ;
#   - TIGREX : le pelage sable rayé de bleu, la grosse mâchoire à crocs ;
#   - le GUERRIER CELTIQUE : l'épaulière et la ceinture de cuir vert, la
#     lame d'elfe ;
#   - l'HIPPOGRIFFE : les ailes de plumes grises dans le dos, les pattes
#     d'aigle jaunes à serres.
# Deux visages : « normale » (les crocs serrés) et « rugit ».
# Ses gestes :
#   - à l'attente il SAUTILLE en garde comme un boxeur, la lame devant, les
#     ailes qui frémissent ;
#   - le lancer : une POUSSÉE DE PAUME, le bras lointain jeté en avant ;
#   - la charge : il se ramasse très bas, les ailes ouvertes ;
#   - le dash : il fonce à quatre pattes presque, tout penché.
import sys, math
import hd_ch9_commun as K
from hd_formes import Dessin, ton, ellipse_pts, membre

MOI = sys.modules[__name__]
NOM_JS, SORTIE, CLE = 'MONSTRE_LUCARIO_HD', 'monstre_lucario-hd-anim.donnees.js', 'monstre_lucario:64x80:normale'

# palette accordée (18/12) : bleu dominant, sable en second, noir-bleu en
# accent ; toutes les ombres tirent vers le même bleu nuit
BLEU = ('#9cc0ff', '#3e6ed6', '#2c50a8', '#1e3478', '#0c1434')
SABLE = ('#fff4d0', '#e8c888', '#c09c6c', '#7c6a72', '#1c1e3a')
NOIR = ('#5a6080', '#262a44', '#1c2036', '#141828', '#080a18')
VERT = NOIR                                                       # le cuir celtique, passé au noir-bleu
PLUME = ('#fffaf0', '#efe2c4', '#c8b89c', '#8a8090', '#262842')
JAUNE = ('#ffe6a8', '#d8a858', '#a87c48', '#6a5466', '#1c1e3a')   # le tarse d'aigle, ocre
ROUGE = ('#ff9a9a', '#e8283c', '#b81830', '#7a0c20', '#2e040c')
ACIER = ('#ffffff', '#d8e4f8', '#a8b8d8', '#6c7ca4', '#1c2448')

MAT = {
    'plume1': ton(*PLUME, seuils=(.26, .56, .84), groupe='plumeA'),
    'plume2': ton(*PLUME, seuils=(.26, .56, .84), groupe='plumeB'),
    'aile': ton(*PLUME, seuils=(.24, .54, .84), groupe='aile'),
    'queue': ton(*BLEU, seuils=(.26, .56, .86), groupe='queue'),
    'queueR': ton(*SABLE, seuils=(.3, .6, .86), groupe='queue'),
    'brasB': ton(*BLEU, seuils=(.26, .56, .86), groupe='brasB'),
    'avantB': ton(*BLEU, seuils=(.26, .56, .86), groupe='brasB'),
    'cuisseB': ton(*BLEU, seuils=(.24, .54, .84), groupe='jambeB'),
    'plumeJB': ton(*PLUME, seuils=(.3, .6, .86), groupe='jambeB'),
    'serreB': ton(*JAUNE, seuils=(.3, .6, .86), groupe='serreB'),
    'cuisseA': ton(*BLEU, seuils=(.22, .52, .84), groupe='jambeA'),
    'plumeJA': ton(*PLUME, seuils=(.3, .6, .86), groupe='jambeA'),
    'serreA': ton(*JAUNE, seuils=(.28, .58, .86), groupe='serreA'),
    'griffe': ton(*NOIR, separe=False),
    'dos': ton(*BLEU, seuils=(.22, .52, .84), groupe='corps'),
    'cou': ton(*BLEU, seuils=(.22, .54, .84), groupe='corps'),
    'sable': ton(*SABLE, seuils=(.22, .54, .84), groupe='corps'),
    'ventre': ton(*SABLE, seuils=(.26, .58, .86), groupe='corps'),
    'raie': ton(*BLEU, seuils=(.24, .56, .84), groupe='corps'),
    'collier': ton(*SABLE, seuils=(.3, .6, .86), groupe='collier'),
    'cuir': ton(*VERT, seuils=(.26, .58, .86), groupe='cuir'),
    'pointe': ton(*ACIER, seuils=(.3, .6, .86), separe=False),
    'tete': ton(*BLEU, seuils=(.22, .56, .84), groupe='tete'),
    'masque': ton(*NOIR, seuils=(.3, .6, .86), groupe='tete'),
    'museau': ton(*SABLE, seuils=(.3, .6, .86), groupe='tete'),
    'meche': ton(*NOIR, seuils=(.26, .56, .86), groupe='meche'),
    'oeil': ton('#ff8a8a', '#e01828', '#e01828', '#e01828', '#2a0006', separe=False),
    'blanc': ton('#ffffff', '#ffffff', ACIER[1], ACIER[2], ACIER[4], separe=False),
    'gueule': ton(ROUGE[3], ROUGE[4], ROUGE[4], ROUGE[4], '#000000', separe=False),
    'epauleA': ton(*JAUNE, seuils=(.22, .54, .84), groupe='epauleA'),
    'brasA': ton(*BLEU, seuils=(.24, .54, .84), groupe='brasA'),
    'avantA': ton(*BLEU, seuils=(.24, .54, .84), groupe='brasA'),
    'patte': ton(*NOIR, seuils=(.3, .6, .86), groupe='patte'),
    'lame': ton(*ACIER, seuils=(.3, .6, .86), groupe='lame'),
    'garde': ton(*SABLE, separe=False),
}
POSES = {'normale': dict(visage='normale'), 'rugit': dict(visage='rugit')}

BRAS = {'B': [(29.6, 24.6), (33.0, 30.4), (34.6, 35.8)],
        'A': [(20.4, 25.0), (18.8, 31.2), (22.6, 35.6)]}
JAMBE = {'B': [(27.2, 39.6), (30.0, 46.0), (28.0, 54.0)],
         'A': [(21.2, 39.6), (23.4, 46.2), (20.8, 54.2)]}
TETE = (27.0, 14.6)


def jambe(D, pts, cuisse, plume, serre):
    """La jambe d'hippogriffe : la grosse cuisse bleue, la culotte de plumes au
    genou, le tarse jaune écailleux, la patte d'aigle à quatre serres."""
    (hx, hy), (gx, gy), (cx_, cy_) = pts
    K.fuseau(D, [(hx, hy - .6, 6.8), ((hx + gx) / 2 + .4, (hy + gy) / 2, 6.0), (gx, gy, 4.0)], cuisse)
    D.poly(K.ovale(hx - .6, hy + 1.6, 2.4, 3.0, -20), cuisse + ':hi')
    K.fuseau(D, [(gx, gy - .4, 3.4), ((gx + cx_) / 2, (gy + cy_) / 2, 2.4), (cx_, cy_, 2.2)], serre)
    for t in (.25, .5, .75):                                                                # les écailles
        x, y = gx + (cx_ - gx) * t, gy + (cy_ - gy) * t
        D.trait([(x - .9, y - .2), (x + .9, y + .3)], .35, serre + ':shade')
    D.poly([(gx - 2.6, gy - 2.2), (gx + 2.4, gy - 2.8), (gx + 2.0, gy + 1.0), (gx + .6, gy + 2.6), (gx - .4, gy + 1.2),
            (gx - 1.4, gy + 2.4), (gx - 2.4, gy + .6)], plume)                            # la culotte de plumes
    # la patte : trois doigts devant, un derrière, griffes noires
    for (dx, dy, e) in ((3.8, 1.6, 1.5), (2.4, 2.2, 1.4), (-2.2, 1.8, 1.2)):
        K.fuseau(D, [(cx_, cy_ + .4, 2.0), (cx_ + dx * .6, cy_ + dy * .7, e), (cx_ + dx, cy_ + dy, e * .8)], serre)
        D.poly([(cx_ + dx - .3, cy_ + dy - .7), (cx_ + dx + 1.0 * (1 if dx > 0 else -1), cy_ + dy + .3),
                (cx_ + dx, cy_ + dy + .6)], 'griffe')


def bras_(D, pts, haut, avant, epaule=None):
    """Le bras : l'épaule ronde, le biceps, l'avant-bras plus fin, la pointe
    blanche au poignet, la patte noire."""
    (ex, ey), (cx_, cy_), (mx, my) = pts
    D.poly(K.ovale(ex, ey + .4, 2.8, 2.6), epaule or haut)
    K.fuseau(D, [(ex, ey, 4.4), ((ex + cx_) / 2, (ey + cy_) / 2, 4.0), (cx_, cy_, 3.2)], haut)
    K.fuseau(D, [(cx_, cy_, 3.2), ((cx_ + mx) / 2, (cy_ + my) / 2, 3.0), (mx, my, 2.4)], avant)
    a = math.atan2(my - cy_, mx - cx_)
    nx, ny = math.sin(a), -math.cos(a)                                                     # le dos du poignet
    bx, by = cx_ + (mx - cx_) * .5 + nx * 1.4, cy_ + (my - cy_) * .5 + ny * 1.4
    D.poly([(bx - math.cos(a) * 1.2, by - math.sin(a) * 1.2), (bx + nx * 2.4 - math.cos(a) * 1.6, by + ny * 2.4 - math.sin(a) * 1.6),
            (bx + math.cos(a) * 1.0, by + math.sin(a) * 1.0)], 'pointe')
    D.poly(K.ovale(mx + math.cos(a) * .8, my + math.sin(a) * .8, 2.2, 1.9, math.degrees(a)), 'patte')


def formes(nom='normale'):
    v = POSES[nom]['visage']
    D = Dessin(MAT)

    # les ailes d'hippogriffe : l'os couvert de petites plumes, puis deux
    # rangées de grandes plumes en couches (les longues derrière)
    D.calque('Ailes', 'Ailes')
    # l'aile repliée et dressée dans le dos : l'os couvert de petites plumes,
    # les rémiges en couches (les longues derrière) qui pointent en haut à gauche
    for i in range(6):                                                                      # les rémiges
        t = i / 5
        x, y = 20.0 - 6.0 * t, 27.0 - 4.0 * t
        a_ = -128 - 14 * t
        r = math.radians(a_)
        L_ = 7.0 + 5.0 * math.sin(math.pi * (.3 + .6 * t))
        D.poly(K.ovale(x + math.cos(r) * L_ / 2, y + math.sin(r) * L_ / 2, L_ / 2, 1.7, a_), 'plume1' if i % 2 else 'plume2')
    K.fuseau(D, [(22.0, 25.0, 5.4), (18.6, 20.6, 5.0), (15.4, 17.6, 3.6), (12.8, 16.6, 1.6)], 'aile')   # l'os
    for i in range(4):                                                                      # les couvertures
        D.poly(K.ovale(20.2 - i * 1.9, 24.4 - i * 2.0, 1.9, 1.3, -45), 'plume2' if i % 2 else 'plume1')
    D.poly(K.ovale(19.4, 21.4, 2.2, .9, -45), 'aile:hi')

    # la queue de Tigrex : épaisse à la racine, qui s'affine, anneaux sable
    D.calque('Queue', 'Queue')
    rq = lambda u, w: 'queueR' if (u * .7 + w) % 3.4 < 1.0 else 'queue'
    K.fuseau(D, [(20.4, 38.0, 4.4), (16.6, 41.4, 3.6), (13.4, 46.0, 2.8), (12.2, 51.0, 2.0), (13.6, 54.4, 1.0)], rq)

    D.calque('Bras lointain', 'Bras lointain')
    bras_(D, BRAS['B'], 'brasB', 'avantB')

    D.calque('Jambe lointaine', 'Jambe lointaine')
    jambe(D, JAMBE['B'], 'cuisseB', 'plumeJB', 'serreB')
    D.calque('Jambe proche', 'Jambe proche')
    jambe(D, JAMBE['A'], 'cuisseA', 'plumeJA', 'serreA')

    # le corps : le dos bleu, le poitrail bombé rayé de Tigrex, le ventre
    # sable, le cou épais qui sort des épaules, la collerette, le pagne vert
    D.calque('Corps', 'Corps')
    rayures = lambda u, w: ('raie' if ((u - 25.6) ** 2 / 36 + (w - 28.4) ** 2 / 29) > .5 and (w + u * .6) % 3.6 < 1.2
                            else 'sable')
    D.poly(K.ovale(21.8, 30.6, 4.6, 7.4, 8), 'dos')
    K.fuseau(D, [(23.4, 26.0, 7.0), (24.8, 21.4, 5.6), (26.0, 18.0, 4.6)], 'cou')
    D.poly(K.ovale(25.6, 28.4, 6.2, 5.4, -10), rayures)                                    # le poitrail
    D.poly(K.ovale(24.8, 35.2, 4.8, 4.4, 6), 'ventre')
    for y in (33.4, 35.4, 37.4):
        D.trait([(22.6, y), (27.2, y - .2)], .35, 'ventre:shade')
    D.poly([(28.0, 26.0), (32.4, 27.6), (28.2, 29.8)], 'pointe')                           # la pointe de Lucario
    D.poly([(20.4, 22.6), (22.8, 20.6), (23.6, 22.6), (25.4, 20.8), (26.6, 23.0), (28.6, 21.6), (28.8, 24.0),
            (26.0, 25.4), (21.6, 25.0)], 'collier')                                         # la collerette de poils
    D.poly(K.ovale(24.2, 39.6, 5.6, 2.6), 'cuir')                                           # le pagne celtique
    D.poly([(22.4, 40.4), (27.2, 40.2), (26.4, 45.0), (23.4, 45.2)], 'cuir')
    D.trait([(19.4, 38.8), (29.2, 38.4)], .7, 'garde')
    D.rect(23.4, 37.8, 25.6, 39.6, 'garde')

    # la tête de chacal, le masque noir, la mâchoire de Tigrex, les mèches d'aura
    D.calque('Tête', 'Tête')
    cx, cy = TETE
    K.fuseau(D, [(cx - 3.6, cy + 1.0, 2.4), (cx - 7.0, cy + 4.4, 1.8), (cx - 8.4, cy + 8.6, 1.6), (cx - 8.0, cy + 10.6, 1.8)], 'meche')
    K.fuseau(D, [(cx - 2.8, cy + 2.6, 2.2), (cx - 5.0, cy + 6.6, 1.6), (cx - 5.6, cy + 10.0, 1.4), (cx - 5.0, cy + 12.0, 1.7)], 'meche')
    D.poly([(cx - 3.0, cy - 2.6), (cx - 5.6, cy - 10.0), (cx - .6, cy - 4.6)], 'tete')     # les oreilles
    D.poly([(cx + .4, cy - 3.0), (cx + .4, cy - 9.6), (cx + 2.4, cy - 4.0)], 'masque')
    D.poly([(cx + .6, cy - 3.6), (cx + .4, cy - 10.6), (cx + 3.6, cy - 3.6)], 'tete')
    D.poly([(cx + 1.2, cy - 4.0), (cx + 1.0, cy - 8.4), (cx + 2.6, cy - 4.2)], 'masque')
    D.poly([(cx - 4.2, cy - 4.4), (cx - 4.8, cy - 8.0), (cx - 2.0, cy - 4.4)], 'masque')
    D.poly(ellipse_pts(cx, cy, 4.8, 4.6), 'tete')
    D.poly([(cx + 2.0, cy - 2.2), (cx + 9.4, cy + .4), (cx + 9.0, cy + 2.6), (cx + 2.4, cy + 3.0)], 'tete')  # le museau
    D.poly([(cx - 1.6, cy - 1.6), (cx + 5.0, cy - 1.4), (cx + 3.8, cy + 1.0), (cx - 1.0, cy + .8)], 'masque')
    if v == 'rugit':
        D.poly([(cx + 1.4, cy + 2.0), (cx + 9.6, cy + 2.6), (cx + 8.0, cy + 7.2), (cx + 1.6, cy + 5.6)], 'gueule')
        D.poly([(cx + 1.4, cy + 5.2), (cx + 8.2, cy + 6.6), (cx + 7.6, cy + 8.4), (cx + 1.8, cy + 7.0)], 'museau')
    else:
        D.poly([(cx + 1.6, cy + 2.4), (cx + 9.0, cy + 2.6), (cx + 8.4, cy + 4.6), (cx + 2.0, cy + 4.8)], 'museau')
    D.poly(ellipse_pts(cx + 9.4, cy + .8, .7, .6, 8), 'masque')                             # la truffe
    k = {'k': 'oeil', 'w': 'blanc', 'b': 'masque'}
    D.motif(64, 37, 18, ["kk", "kk"], k)
    D.motif(64, 39, 22 if v == 'rugit' else 21, ["w w w w"], k)                             # les crocs de Tigrex

    D.calque('Bras proche', 'Bras proche')
    bras_(D, BRAS['A'], 'brasA', 'avantA', 'brasA')
    D.poly(K.ovale(20.0, 24.6, 3.4, 2.4, -10), 'epauleA')                                   # l'épaulière
    D.trait([(17.0, 26.0), (23.2, 25.0)], .5, 'epauleA:deep')
    D.rect(19.6, 23.2, 20.4, 24.0, 'garde')
    # la lame d'elfe tenue à revers, garde verte
    D.poly([(22.4, 37.0), (24.0, 37.4), (20.0, 45.4), (17.8, 48.4), (18.2, 45.2)], 'lame')
    D.trait([(22.8, 38.0), (19.4, 45.0)], .35, 'lame:hi')
    D.trait([(21.0, 37.0), (25.4, 37.4)], 1.0, 'garde')
    return D


K.monter(MOI, parties=['Ailes', 'Queue', 'Bras lointain', 'Jambe lointaine', 'Jambe proche', 'Corps', 'Tête', 'Bras proche'],
         visages=('rugit',), bras=BRAS, jambes=JAMBE, genou=46.2, racine=(24.6, 40.0), tete=(25.6, 21.4),
         fond=[('ailes', 'torse', (20.4, 24.0), 'Ailes'), ('queue', 'torse', (20.4, 38.4), 'Queue')],
         peindre=(('Corps', 'torse'), ('Jambe proche', 'cuisse_p'), ('Jambe lointaine', 'cuisse_l')))
P, bras, RL, RP, REPOS = MOI.P, MOI.bras, MOI.RL, MOI.RP, MOI.REPOS
FANTOME = {'couleur': '#3a6ad8', 'force': .8, 'opacite': .4}


def vivant(nom, t):
    q = 8 * math.sin(2 * math.pi * t)
    if nom.startswith('course'): return {'ailes': 8 + 6 * math.sin(4 * math.pi * t), 'queue': 2 * q}
    if nom in ('dash', 'plongeon', 'dash_arriere'): return {'ailes': 16, 'queue': -20}
    return {'queue': q}


def cache_permis(nom, dev):
    if nom in ('ailes', 'queue'): return False
    if nom in ('torse', 'tete') and dev.startswith('bras_p'): return False
    if nom.startswith(('cuisse', 'tibia')) and dev in ('torse', 'bras_p_avant', 'bras_p_haut'): return False
    return True


def garde(i):
    """Image i (sur 8) : il sautille sur ses pattes d'aigle comme un boxeur,
    la lame qui pointe en avant, les ailes qui frémissent."""
    t = i / 8
    saut = abs(math.sin(2 * math.pi * t * 2))
    s = math.sin(2 * math.pi * t)
    return P({'torse': 6 + 2 * s, 'tete': -4, 'ailes': 6 * math.sin(4 * math.pi * t),
              'cuisse_p': -10 + 6 * saut, 'tibia_p': 14 - 8 * saut, 'cuisse_l': 12 - 4 * saut, 'tibia_l': 10},
             bras('p', RP[0] - 50, RP[1] - 70 + 6 * s, 6), bras('l', 40 + 8 * s, -10 + 8 * s, 6),
             y=1.6 - 2.2 * saut, rot=3)


ATTENTE = [(i / 8, garde(i)) for i in range(8)]
LANCER = [
    (0, P({'torse': -12, 'tete': -6, 'ailes': -10, 'cuisse_p': 12, 'cuisse_l': -14, 'tibia_l': 16},
          bras('l', 170, 120, -12), bras('p', 60, 20, -12), rot=-6, x=-2)),
    (.3, P({'torse': 18, 'tete': 6, 'ailes': 14, 'cuisse_p': -30, 'tibia_p': 14, 'cuisse_l': 26, 'tibia_l': 10},
           bras('l', -4, -6, 18), bras('p', 150, 120, 18), rot=10, x=4)),
    (.62, P({'torse': 14, 'tete': 4, 'ailes': 8, 'cuisse_p': -24, 'tibia_p': 12, 'cuisse_l': 20, 'tibia_l': 8},
            bras('l', 6, 4, 14), bras('p', 140, 110, 14), rot=8, x=3)),
    (1, P({}, *REPOS)),
]
CHARGE = [
    (0, P({}, *REPOS)),
    (1, P({'torse': 16, 'tete': -12, 'ailes': -30, 'cuisse_p': -30, 'tibia_p': 50, 'cuisse_l': 30, 'tibia_l': 40},
          bras('l', 130, 100, 16), bras('p', 10, -10, 16), rot=6, y=6)),
]
DASH = [
    (0, P({'torse': 10, 'cuisse_p': -16, 'tibia_p': 30, 'cuisse_l': 10, 'tibia_l': 20},
          bras('l', 120, 90, 10), bras('p', 60, 30, 10), y=2, sx=1.06, sy=.94)),
    (.25, P({'torse': 26, 'tete': -20, 'ailes': 20, 'cuisse_p': -60, 'tibia_p': 40, 'cuisse_l': 44, 'tibia_l': 20},
            bras('l', 160, 170, 26), bras('p', 10, 10, 26), rot=18, x=6, y=4)),
    (.6, P({'torse': 22, 'tete': -16, 'ailes': 16, 'cuisse_p': -50, 'tibia_p': 36, 'cuisse_l': 38, 'tibia_l': 18},
           bras('l', 156, 166, 22), bras('p', 14, 14, 22), rot=16, x=6, y=4)),
    (1, P({'torse': 6}, *REPOS, x=2)),
]
K.finir(MOI, ATTENTE, LANCER, CHARGE, DASH, tenir=bras('l', 30, -20), jambes=1.15, vivant=vivant, tete_course=-4,
        course_rot=12, tetes={'attente': [(0, 'normale')], 'lancer': [(.2, 'rugit'), (.7, 'normale')],
                              'charge': [(.4, 'rugit')], 'dash': [(0, 'rugit')]})
