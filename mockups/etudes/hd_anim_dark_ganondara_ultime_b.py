# -*- coding: utf-8 -*-
# DARK GANONDARA NOIRE — LA FORME ULTIME, PROPOSITION B « la Bête » (18/12/2026).
# La phase finale du capitaine (chapitre 9) : à zéro, il revient, toute sa vie,
# changé en BÊTE. Ses cinq méchants passent à leur évolution (parodie
# originale, aucun logo) :
#   - le roi du désert -> la BÊTE d'abord : le sanglier-démon à quatre pattes,
#     énorme bosse au garrot, sabots, et la CRINIÈRE EN FLAMMES ;
#   - le ninja légendaire -> le SUSANO en squelette : les grandes CÔTES
#     spectrales violettes qui jaillissent du dos comme des ailes ;
#   - le seigneur noir -> les SABRES rouges PLANTÉS dans le dos, entre les
#     côtes, comme des piquants ;
#   - le pirate des ténèbres -> la BULLE DE SÉISME fissurée : il marche sur
#     le poing, le poing pris dedans (et la barbe, les dents qui manquent) ;
#   - le capitaine au crochet -> il marche sur son CROCHET comme sur une
#     jambe de bois, et sa QUEUE est celle du CROCODILE, l'horloge avalée
#     (tic-tac) qui bombe sous les écailles.
# La tête reste celle du capitaine, baissée en avant : tricorne à plume,
# visage vert, barbe noire, dents qui manquent, œil rouge, plus les défenses.
# LA SILHOUETTE : HORIZONTALE, une bête basse et bossue, la queue qui traîne
# derrière, les côtes violettes dressées au-dessus du dos.
# Masses : NOIR (la bête), VIOLET (le Susano), VERT (visage, queue) ; les
# flammes orange, les sabres rouges, la bulle blanche en accents.
# GÉANT : dessiné en 192 x 240 (repère 48 x 60, sol en y = 60), deux fois la
# grille des grands persos, pixels de même taille que les autres.
# APERÇU SEULEMENT : pas enregistré dans persos-hd.js, pas exporté.
# Pièces : ses pattes AVANT sont les « bras » du squelette commun, ses pattes
# ARRIÈRE les « jambes », le bassin est sur la croupe.
# Deux visages : « normale » et « rage ».
# Ses gestes (à lui) :
#   - à l'attente la bête GRATTE LE SOL du crochet, la tête basse qui souffle,
#     la queue qui bat la mesure en TIC-TAC (à coups secs), les flammes qui
#     dansent, les côtes qui respirent ;
#   - le lancer : le COUP DE BOUTOIR, la tête plonge puis remonte d'un coup
#     (le disque part des défenses) ;
#   - la charge : elle SE CABRE, pattes avant levées, côtes déployées, rugit ;
#   - le dash : le BOND de sanglier, tout allongé, la queue tendue.
import sys, math
import hd_ch9_commun as K
import hd_bestiaire as B
from hd_formes import Dessin, ton, ellipse_pts
from hd_anim_dark_ganondara import ruban, NOIR, CRIN
from hd_anim_dark_ganondara_ultime_a import (MAT_COMMUN, BASE_ULTIME, SUSANO, ROUX, SOMBRE, CROCO, tete_capitaine,
                                            sabre, bulle)

MOI = sys.modules[__name__]
NOM_JS, SORTIE = 'DARK_GANONDARA_ULTIME_B_HD', 'dark_ganondara_ultime_b-hd-anim.donnees.js'
CLE = 'dark_ganondara_ultime_b:192x240:normale'

FOURRURE = ('#7c7290', '#3e3850', '#2e2a3c', '#1f1b29', '#07050b')         # le cuir noir-violet de la bête

MAT = dict(MAT_COMMUN, **{
    'queue': ton(*CROCO, seuils=(.26, .58, .86), groupe='queue'),
    'ecaille': ton(*CROCO, seuils=(.3, .6, .86), separe=False),
    'cote': ton(*SUSANO, seuils=(.26, .56, .86), groupe='cote'),
    'brasB': ton(*CRIN, seuils=(.3, .6, .86), groupe='brasB'),
    'jambeB': ton(*CRIN, seuils=(.3, .6, .86), groupe='jambeB'),
    'jambeA': ton(*FOURRURE, seuils=(.28, .58, .86), groupe='jambeA'),
    'sabot': ton(*CRIN, seuils=(.3, .6, .86), separe=False),
    'corps': ton(*FOURRURE, seuils=(.22, .54, .84), groupe='corps'),
    'plaque': ton(*SOMBRE, seuils=(.26, .56, .84), groupe='plaque'),
    'flamme': ton(ROUX[0], ROUX[1], ROUX[2], ROUX[3], ROUX[4], seuils=(.3, .6, .86), groupe='flamme'),
    'brasA': ton(*FOURRURE, seuils=(.26, .56, .86), groupe='brasA'),
})

POSES = {'normale': dict(visage='normale'), 'rage': dict(visage='rage')}

# les pattes avant (les « bras ») et arrière (les « jambes »)
BRAS = {'B': [(32.4, 33.0), (34.4, 42.0), (35.4, 48.6)],
        'A': [(27.0, 33.4), (26.4, 42.2), (27.4, 48.4)]}
JAMBE = {'B': [(17.6, 37.0), (20.6, 46.6), (18.2, 55.0)],
         'A': [(13.6, 38.2), (16.6, 47.4), (13.6, 55.2)]}
TETE = (35.4, 29.0)
K_TETE = .7
BULLE = (36.2, 54.0, 5.8)


def patte_arriere(D, pts, m, x_sabot):
    """La patte arrière de sanglier : la grosse cuisse, le jarret, le sabot."""
    (hx, hy), (gx, gy), (cx_, cy_) = pts
    K.fuseau(D, [(hx - .6, hy - 1.0, 9.0), (gx, gy, 5.4)], m)
    K.fuseau(D, [(gx, gy, 5.0), (cx_, cy_, 3.8)], m)
    D.trait([(hx - 3.0, hy - 1.0), (hx - 2.0, hy + 3.0)], .6, m + ':hi')
    D.poly([(x_sabot - 3.0, 54.6), (x_sabot + 3.0, 54.4), (x_sabot + 3.8, 58.6), (x_sabot + 4.0, 60.0),
            (x_sabot - 3.6, 60.0), (x_sabot - 3.4, 58.4)], 'sabot')
    D.trait([(x_sabot + .5, 57.4), (x_sabot + .7, 60.0)], .5, 'sabot:out')


def patte_avant(D, pts, m, ep=(8.4, 7.0, 6.2)):
    """La patte avant : l'épaule de bête, l'avant-bras épais."""
    (ex, ey), (cx_, cy_), (mx, my) = pts
    K.fuseau(D, [(ex, ey - 1.0, ep[0]), (cx_, cy_, ep[1])], m)
    K.fuseau(D, [(cx_, cy_, ep[1] - .4), (mx, my, ep[2])], m)
    D.trait([(ex - 2.6, ey + 1.0), (cx_ - 2.4, cy_ - 1.0)], .6, m + ':hi')


def formes(nom='normale'):
    rage = POSES[nom]['visage'] == 'rage'
    D = Dessin(MAT)

    # ---- la queue de crocodile, qui traîne jusqu'au sol, l'horloge avalée
    D.calque('Queue', 'Queue')
    K.fuseau(D, [(10.6, 35.6, 7.6), (5.6, 39.6, 6.0), (2.6, 45.4, 4.6), (2.0, 51.4, 3.4), (3.8, 56.6, 2.2),
                 (7.8, 58.8, .6)], 'queue')
    for (x, y) in ((7.6, 35.4), (4.4, 39.0), (2.0, 43.6), (.8, 48.6)):                    # les crêtes
        D.poly([(x - 1.0, y + .6), (x - 1.8, y - 1.6), (x + .4, y - .2)], 'ecaille:shade')
    for j in range(4):
        D.trait([(5.0 + .3 * j, 44.0 + 3.0 * j), (6.6 + .3 * j, 43.4 + 3.0 * j)], .4, 'queue:shade')
    D.poly(ellipse_pts(5.2, 41.8, 2.0, 2.0, 16), 'or:base')                              # l'horloge sous la peau
    D.poly(ellipse_pts(5.2, 41.8, 1.3, 1.3, 14), 'cadran')
    D.trait([(5.2, 41.8), (5.2, 40.8)], .3, 'gueule')
    D.trait([(5.2, 41.8), (6.0, 42.2)], .3, 'gueule')

    # ---- le Susano : les grandes côtes spectrales dressées sur le dos, et les
    #      deux sabres rouges plantés entre elles
    D.calque('Ailes', 'Ailes')
    sabre(D, [(10.4, 31.2), (9.0, 29.4)], [(8.6, 28.8), (1.4, 20.6)], 2.2)                 # plantés dans la croupe
    sabre(D, [(13.0, 30.0), (11.8, 28.0)], [(11.4, 27.4), (5.6, 17.6)], 2.2)
    for i, (bx, by, h) in enumerate(((14.8, 27.4, 15.0), (19.4, 24.2, 18.4), (23.8, 21.8, 18.6))):
        K.fuseau(D, [(bx, by, 3.6), (bx - 1.2, by - h * .4, 3.0), (bx - 3.8, by - h * .78, 2.0),
                     (bx - 7.8, by - h + .2, .6)], 'cote')
        D.trait([(bx - 1.0, by - 1.4), (bx - 1.8, by - h * .4), (bx - 3.8, by - h * .72)], .55, 'cote:hi')

    # ---- la patte avant de derrière : le poing pris dans la bulle de séisme
    D.calque('Bras lointain', 'Bras lointain')
    patte_avant(D, BRAS['B'], 'brasB', (7.6, 6.4, 5.8))
    bulle(D, *BULLE)
    D.poly(K.ovale(35.6, 50.2, 3.2, 2.8), 'brasB')                                       # le poing dans la bulle
    D.trait([(34.0, 49.8), (37.2, 50.0)], .4, 'brasB:deep')

    D.calque('Jambe lointaine', 'Jambe lointaine')
    patte_arriere(D, JAMBE['B'], 'jambeB', 18.8)
    D.calque('Jambe proche', 'Jambe proche')
    patte_arriere(D, JAMBE['A'], 'jambeA', 13.8)

    # ---- le corps de la bête : la croupe, l'énorme bosse au garrot, le
    #      poitrail ; les plaques rouge sombre sur l'échine ; la crinière de flammes
    D.calque('Corps', 'Corps')
    D.poly([(7.6, 33.0), (10.0, 29.2), (16.0, 26.6), (22.0, 22.4), (27.0, 20.4), (31.6, 21.2), (35.0, 24.0),
            (37.6, 33.0), (36.4, 40.0), (33.6, 43.6), (26.0, 44.6), (18.0, 43.6), (11.0, 41.8), (8.0, 38.2)], 'corps')
    D.trait([(9.0, 31.4), (16.0, 27.6), (22.4, 23.4)], .7, 'corps:hi')
    D.trait([(25.4, 27.6), (27.0, 25.4), (30.0, 24.8)], .6, 'corps:hi')                  # le gros muscle d'épaule
    D.trait([(24.6, 30.0), (25.2, 36.0), (27.6, 40.0)], .5, 'corps:deep')
    D.trait([(9.6, 33.4), (11.6, 31.0)], .6, 'corps:hi')                                 # la croupe
    D.trait([(15.0, 42.6), (20.0, 43.6), (27.0, 43.8)], .5, 'corps:deep')
    for (x, y) in ((20.0, 31.0), (23.0, 36.0), (17.0, 34.6)):                            # les touffes de soies
        D.trait([(x, y), (x - 1.6, y + 1.2)], .45, 'corps:deep')
    # la crinière de flammes, du garrot jusque derrière la tête
    D.poly([(24.6, 21.8), (24.0, 15.8), (26.8, 18.2), (27.4, 11.8), (30.0, 16.2), (31.4, 9.6), (33.2, 15.6),
            (35.6, 12.6), (35.2, 18.6), (37.4, 19.6), (35.0, 23.4), (29.6, 21.4)], 'flamme')
    D.trait([(26.0, 20.0), (27.6, 14.8)], .6, 'flamme:hi')
    D.trait([(30.0, 20.2), (31.4, 12.8)], .6, 'flamme:hi')
    D.trait([(33.6, 19.6), (35.0, 14.6)], .5, 'flamme:hi')

    # ---- la tête du capitaine, baissée en avant, les défenses de la bête
    D.calque('Tête', 'Tête')
    tete_capitaine(D, TETE[0], TETE[1], K_TETE, rage, plume=True, defenses=True)

    # ---- la patte avant proche : le crochet planté au sol comme une jambe de bois
    D.calque('Bras proche', 'Bras proche')
    patte_avant(D, BRAS['A'], 'brasA')
    D.poly([(24.2, 46.8), (30.6, 46.6), (30.2, 50.4), (24.6, 50.6)], 'chapeau')            # la manchette noire
    D.trait([(24.6, 47.4), (30.2, 47.2)], .5, 'or:base')
    D.trait([(27.4, 50.0), (27.4, 54.0)], 2.2, 'crochet')
    D.trait([(27.4, 53.2), (27.8, 56.4), (30.2, 58.8), (33.0, 58.4), (34.0, 55.8), (32.8, 54.0)], 1.7, 'crochet')
    D.trait([(26.8, 50.4), (26.8, 54.4), (27.6, 57.0)], .5, 'crochet:hi')
    D.poly(ellipse_pts(32.8, 53.9, .8, .8, 8), 'crochet:hi')
    return D


K.monter(MOI, base=BASE_ULTIME,
         parties=['Queue', 'Ailes', 'Bras lointain', 'Jambe lointaine', 'Jambe proche', 'Corps', 'Tête',
                  'Bras proche'],
         visages=('rage',), bras=BRAS, jambes=JAMBE, genou=47.2, racine=(16.4, 40.0), tete=(32.4, 31.0),
         fond=[('queue', 'torse', (11.0, 37.0), 'Queue'), ('ailes', 'torse', (21.0, 23.0), 'Ailes')],
         peindre=(('Corps', 'torse'), ('Tête', 'tete'), ('Jambe proche', 'cuisse_p')), redresser=0)
P, bras, RL, RP, REPOS = MOI.P, MOI.bras, MOI.RL, MOI.RP, MOI.REPOS
FANTOME = {'couleur': '#e0582a', 'force': .75, 'opacite': .4}


def cache_permis(nom, dev):
    if nom in ('queue', 'ailes'): return False
    if nom in ('torse', 'tete') and dev.startswith('bras_p'): return False
    if nom.startswith(('cuisse', 'tibia')) and dev in ('torse', 'bras_p_avant', 'bras_p_haut'): return False
    return True


def vivant(nom, t):
    """La queue de crocodile et les côtes du Susano, toujours en mouvement."""
    if nom.startswith('course'): return {'queue': 6 * math.sin(4 * math.pi * t), 'ailes': 6 + 3 * math.sin(4 * math.pi * t)}
    if nom in ('dash', 'dash_arriere', 'plongeon'): return {'queue': -14, 'ailes': 14}
    if nom == 'etourdi': return {'queue': 10 * math.sin(2 * math.pi * t), 'ailes': 4 * math.sin(2 * math.pi * t)}
    return {}


def gratte(i):
    """L'image i (sur 8) de l'attente : la bête GRATTE LE SOL du crochet (la
    patte proche tirée en arrière puis reposée), la tête basse qui souffle,
    la queue qui bat en TIC-TAC (à coups secs : 4 images d'un côté, 4 de
    l'autre), les côtes du Susano qui respirent."""
    t = i / 8
    s = math.sin(2 * math.pi * t)
    tic = 5 if i % 4 < 2 else -5                                                        # tic… tac…
    grat = max(0, math.sin(2 * math.pi * t))                                             # la patte tirée en arrière
    return P({'torse': -.8 * s, 'tete': 3 * math.sin(2 * math.pi * (t + .2)), 'queue': tic, 'ailes': -3 * s},
             bras('p', RP[0] + 34 * grat, RP[1] + 46 * grat), bras('l', RL[0], RL[1]),
             sy=1 + .012 * s, y=-.3 * s)


ATTENTE = [(i / 8, gratte(i)) for i in range(8)]
# Le lancer : le COUP DE BOUTOIR, la tête plonge puis remonte d'un coup.
LANCER = [
    (0, P({'tete': 22, 'torse': 4, 'ailes': 6, 'queue': 6, 'cuisse_p': -6, 'cuisse_l': -6},
          bras('p', RP[0] - 6, RP[1] - 10, 4), bras('l', RL[0] - 4, RL[1] - 8, 4), rot=3, y=1)),
    (.3, P({'tete': -30, 'torse': -6, 'ailes': -8, 'queue': -10, 'cuisse_p': 10, 'cuisse_l': 8},
           bras('p', 60, 70, -6), bras('l', RL[0] - 20, RL[1] - 20, -6), rot=-8, x=2)),
    (.65, P({'tete': -22, 'torse': -4, 'ailes': -6, 'queue': -6, 'cuisse_p': 8, 'cuisse_l': 6},
            bras('p', 66, 76, -4), bras('l', RL[0] - 16, RL[1] - 16, -4), rot=-6, x=2)),
    (1, P({}, *REPOS)),
]
# La charge : elle SE CABRE, pattes avant levées, côtes déployées, et rugit.
CHARGE = [
    (0, P({}, *REPOS)),
    (1, P({'tete': -10, 'torse': -8, 'ailes': -16, 'queue': 18, 'cuisse_p': 30, 'tibia_p': -14, 'cuisse_l': 34,
           'tibia_l': -12}, bras('p', -30, 20, -34), bras('l', -50, 0, -34), rot=-26, x=-3, y=-2)),
]
# Le dash : le BOND de sanglier, tout allongé, la queue tendue derrière.
DASH = [
    (0, P({'torse': 4, 'tete': 8, 'cuisse_p': -10, 'tibia_p': 16, 'cuisse_l': -8, 'tibia_l': 14},
          bras('p', 100, 110, 4), bras('l', 96, 104, 4), y=2, sx=1.04, sy=.95)),
    (.25, P({'torse': -2, 'tete': -6, 'cuisse_p': 40, 'tibia_p': 8, 'cuisse_l': 34, 'tibia_l': 10},
            bras('p', 24, 14, -2), bras('l', 34, 20, -2), rot=-4, x=6, y=-3, sx=1.05, sy=.96)),
    (.6, P({'torse': 2, 'tete': -2, 'cuisse_p': 30, 'tibia_p': 14, 'cuisse_l': 24, 'tibia_l': 14},
           bras('p', 50, 40, 2), bras('l', 56, 46, 2), rot=0, x=6, y=-1)),
    (1, P({'torse': 2}, *REPOS, x=2)),
]


def galop(s, corps):
    """Les pattes avant au galop (à la place du balancier des bras)."""
    return bras('p', RP[0] - 34 * s, RP[1] - 40 * s, corps), bras('l', RL[0] + 34 * s, RL[1] + 40 * s, corps)


K.finir(MOI, ATTENTE, LANCER, CHARGE, DASH, tenir={}, jambes=.8, vivant=vivant, course_rot=2, tete_course=4,
        bras_course=galop,
        tetes={'attente': [(0, 'normale')], 'lancer': [(0, 'normale'), (.25, 'rage'), (.8, 'normale')],
               'charge': [(.4, 'rage')], 'dash': [(0, 'rage')]})
ANIMS['attente']['duree'] = ANIMS['attente_tenir']['duree'] = 2.4


def disque_dans(nom):
    """Le disque est pris entre les défenses, dans la gueule."""
    return 'tete', MOI.U((TETE[0] + 6.0 * K_TETE, TETE[1] + 8.0 * K_TETE)), 0
