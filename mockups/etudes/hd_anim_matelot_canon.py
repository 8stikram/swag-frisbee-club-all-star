# -*- coding: utf-8 -*-
# LE MATELOT-FUSION AU TROMBLON (18/12/2026) — chapitre 9, ennemi de base de
# l'Hydre d'Umbra : un pirate « recousu », le tireur. Dessin ET fiche
# d'animation (lue par hd_anim.py). Taille d'un perso normal : 64 x 80.
#   - le grand TRICORNE noir liseré d'or, la grosse barbe noire, le teint
#     rougeaud, la couture violette en travers de la joue ;
#   - le long MANTEAU violet sombre qui s'évase jusqu'aux genoux, boutons
#     dorés, revers rouges ; les bottes à revers ;
#   - le bras proche d'un autre (peau grise, couture au poignet) qui tient
#     le petit TROMBLON à gueule évasée ; le bras lointain finit en CROCHET.
# Silhouette : trapu, en triangle (le tricorne en haut, le manteau qui
# s'évase en bas), le canon en travers.
# Deux visages : « normale » (l'œil plissé) et « crie ».
# Ses gestes :
#   - à l'attente il se BALANCE talon-pointe, le tromblon sur l'épaule qui
#     monte et descend, il souffle dans le canon ;
#   - le lancer : un coup de CROCHET, de bas en haut ;
#   - la charge : il ÉPAULE et vise, un genou plié ;
#   - le dash : il sautille de côté, le manteau qui vole, l'arme en l'air.
import sys, math
import hd_ch9_commun as K
from hd_formes import Dessin, ton, ellipse_pts, membre

MOI = sys.modules[__name__]
NOM_JS, SORTIE, CLE = 'MATELOT_CANON_HD', 'matelot_canon-hd-anim.donnees.js', 'matelot_canon:64x80:normale'

PEAU = ('#ffd8c4', '#e89a80', '#c87460', '#985044', '#3e1a14')        # la tête, rougeaude
GRISE = ('#e4e6ea', '#a8acb6', '#868a96', '#60646e', '#24262c')       # le bras d'un autre
NOIR = ('#5c5868', '#2c2836', '#221e2a', '#17141e', '#07060c')
VIOLET = ('#b88ae0', '#6a3a9a', '#52287e', '#381a5c', '#140828')
ROUGE = ('#e07070', '#a82a36', '#82202a', '#5a121c', '#220408')
OR = ('#fff2a0', '#f2c43a', '#cc9a1c', '#8e620c', '#3a2404')
ACIER = ('#ffffff', '#d4dae4', '#a8b0c0', '#788094', '#2c3040')
BOIS = ('#e0b076', '#a8743c', '#865628', '#5c3a16', '#241606')
LILAS = ('#ead2ff', '#b47ef0', '#9058d0', '#6a38a4', '#2a1048')

MAT = {
    'brasB': ton(*VIOLET, seuils=(.3, .6, .86), groupe='brasB'),
    'crochet': ton(*ACIER, seuils=(.3, .6, .86), groupe='crochet'),
    'jambeB': ton(*NOIR, seuils=(.3, .6, .86), groupe='jambeB'),
    'jambeA': ton(*NOIR, seuils=(.28, .58, .86), groupe='jambeA'),
    'manteau': ton(*VIOLET, seuils=(.24, .56, .84), groupe='manteau'),
    'revers': ton(*ROUGE, seuils=(.3, .6, .86), groupe='revers'),
    'chemise': ton(*ACIER, seuils=(.3, .6, .86), groupe='chemise'),
    'or': ton(*OR, seuils=(.3, .6, .86), separe=False),
    'tete': ton(*PEAU, seuils=(.22, .56, .84), groupe='tete'),
    'barbe': ton(*NOIR, seuils=(.3, .6, .86), groupe='barbe'),
    'chapeau': ton(*NOIR, seuils=(.24, .56, .84), groupe='chapeau'),
    'couture': ton(*LILAS, separe=False),
    'oeil': ton('#4a4458', '#0c0a12', '#0c0a12', '#0c0a12', '#000000', separe=False),
    'blanc': ton('#ffffff', '#ffffff', ACIER[1], ACIER[2], ACIER[4], separe=False),
    'gueule': ton(ROUGE[3], ROUGE[4], ROUGE[4], ROUGE[4], '#000000', separe=False),
    'brasA': ton(*GRISE, seuils=(.28, .6, .86), groupe='brasA'),
    'bois': ton(*BOIS, seuils=(.3, .6, .86), groupe='bois'),
    'canon': ton('#8a90a4', '#4a4e5e', '#3a3d4a', '#2a2c36', '#0c0c12', seuils=(.3, .6, .86), groupe='canon'),
    'laiton': ton(*OR, seuils=(.3, .6, .86), groupe='laiton'),
    'manche': ton(*VIOLET, seuils=(.28, .6, .86), groupe='manche'),
}
POSES = {'normale': dict(visage='normale'), 'crie': dict(visage='crie')}

BRAS = {'B': [(30.0, 27.0), (33.2, 32.6), (34.6, 37.6)],
        'A': [(18.6, 27.4), (16.8, 33.4), (19.6, 37.6)]}
JAMBE = {'B': [(27.0, 44.0), (28.0, 50.4), (28.4, 55.6)],
         'A': [(21.4, 44.0), (21.0, 50.4), (20.8, 55.8)]}
TETE = (24.8, 19.0)


def botte(D, x, m):
    D.poly([(x - 2.4, 51.6), (x + 2.4, 51.6), (x + 2.2, 57.6), (x + 5.2, 58.2), (x + 5.2, 60.0), (x - 2.6, 60.0)], m)
    D.rect(x - 3.0, 50.6, x + 3.0, 52.6, m + ':hi')                                        # le revers
    D.rect(x - 2.6, 59.2, x + 5.2, 60.0, m + ':deep')


def formes(nom='normale'):
    v = POSES[nom]['visage']
    D = Dessin(MAT)

    D.calque('Bras lointain', 'Bras lointain')
    membre(D, BRAS['B'], (3.4, 3.0), 'brasB')
    D.rect(32.8, 35.4, 36.2, 37.0, 'revers')
    # le crochet d'acier
    D.trait([(34.6, 37.4), (34.8, 40.0), (36.6, 42.0), (38.6, 41.2), (38.8, 39.4)], .9, 'crochet')
    D.poly(ellipse_pts(34.6, 37.6, 1.3, .8, 10), 'crochet')

    D.calque('Jambe lointaine', 'Jambe lointaine')
    membre(D, JAMBE['B'], (3.4, 3.0), 'jambeB')
    botte(D, 28.4, 'jambeB')
    D.calque('Jambe proche', 'Jambe proche')
    membre(D, JAMBE['A'], (3.6, 3.2), 'jambeA')
    botte(D, 20.8, 'jambeA')

    # ---- le long manteau qui s'évase, les pans, les boutons
    D.calque('Corps', 'Corps')
    D.poly([(18.0, 24.6), (31.0, 24.4), (32.6, 34.0), (33.8, 47.6), (29.0, 46.0), (24.8, 46.8), (20.0, 46.0),
            (13.6, 48.0), (16.2, 34.0)], 'manteau')
    D.poly([(22.2, 24.6), (27.4, 24.6), (26.6, 34.0), (23.4, 34.0)], 'chemise')            # le jabot
    D.trait([(24.8, 26.0), (24.6, 32.6)], .5, 'chemise:shade')
    D.poly([(21.8, 24.6), (23.6, 24.8), (23.0, 35.0), (21.0, 35.4)], 'revers')
    D.poly([(26.4, 24.8), (28.0, 24.6), (28.6, 35.0), (26.8, 34.8)], 'revers')
    for y in (36.4, 39.6, 42.8):
        D.poly(ellipse_pts(27.6, y, .7, .7, 8), 'or')
    D.trait([(25.0, 34.4), (24.8, 46.6)], .5, 'manteau:deep')                               # la fente
    D.rect(17.0, 37.0, 32.8, 38.8, 'barbe')                                                 # le ceinturon
    D.rect(23.4, 36.6, 26.0, 39.2, 'or')
    D.rect(24.2, 37.4, 25.2, 38.4, 'barbe')
    D.trait([(16.4, 34.0), (14.2, 47.4)], .6, 'manteau:hi')

    # ---- la tête rougeaude, la grosse barbe, le tricorne
    D.calque('Tête', 'Tête')
    cx, cy = TETE
    D.poly(ellipse_pts(cx, cy, 5.8, 5.6), 'tete')
    D.poly(ellipse_pts(cx + 5.2, cy + .6, 1.6, 1.4), 'tete')                                # le gros nez
    D.poly(ellipse_pts(cx + 5.0, cy + .2, .6, .5, 8), 'tete:hi')
    D.poly([(cx - 3.6, cy + 1.0), (cx + 6.4, cy + 2.2), (cx + 5.0, cy + 6.4), (cx + 1.4, cy + 9.4),
            (cx - 2.6, cy + 8.2), (cx - 4.6, cy + 4.0)], 'barbe')                           # la barbe
    D.poly([(cx + 1.8, cy + 2.0), (cx + 7.4, cy + 2.6), (cx + 6.4, cy + 3.8), (cx + 2.6, cy + 3.4)], 'barbe')
    D.trait([(cx - 2.0, cy + 4.6), (cx - .8, cy + 7.6)], .5, 'barbe:hi')
    D.trait([(cx + 1.6, cy + 5.0), (cx + 2.4, cy + 8.0)], .5, 'barbe:hi')
    # le tricorne : la grande aile relevée, la pointe devant, le liseré d'or
    D.poly([(cx - 9.4, cy - 3.6), (cx - 6.0, cy - 9.4), (cx - .4, cy - 11.0), (cx + 5.6, cy - 9.6),
            (cx + 9.8, cy - 4.4), (cx + 5.0, cy - 4.0), (cx - 4.0, cy - 2.6)], 'chapeau')
    D.trait([(cx - 9.4, cy - 3.6), (cx - 4.0, cy - 2.6), (cx + 5.0, cy - 4.0), (cx + 9.8, cy - 4.4)], .8, 'or')
    D.poly(ellipse_pts(cx - 1.0, cy - 8.4, 2.4, 1.2), 'chapeau:hi')
    k = {'k': 'oeil', 'w': 'blanc', 'b': 'tete:deep', 'r': 'gueule', 'x': 'couture', 's': 'tete:shade'}
    D.motif(64, 29, 22, ["x x", " x x"], k)                                                  # la couture de la joue
    D.motif(64, 34, 20, ["bbb  bb", "     wk", " kkk  "] if v == 'normale' else
            ["bb   bb", " kw  wk", " kk   "], k)
    if v == 'crie':
        D.motif(64, 34, 28, ["rrrr", "rrrr", " rr "], k)

    # ---- le bras d'un autre, gris, et le tromblon en travers
    D.calque('Bras proche', 'Bras proche')
    membre(D, BRAS['A'][:2], (3.6,), 'manche')
    D.trait([(18.0, 28.4), (16.4, 32.6)], .5, 'manche:hi')
    D.trait(BRAS['A'][1:], 3.0, 'brasA')                                                     # l'avant-bras nu, gris
    D.trait([(16.2, 34.6), (18.6, 36.4)], .4, 'brasA:hi')
    D.rect(14.8, 32.0, 18.8, 33.8, 'revers')                                                # la manche déchirée
    D.motif(64, 21, 45, ["x x", " x "], {'x': 'couture'})                                    # le coude recousu
    D.poly(ellipse_pts(19.4, 37.6, 1.9, 1.8), 'brasA')                                      # la main grise
    D.poly([(12.6, 36.4), (19.0, 35.6), (21.0, 36.6), (19.4, 38.6), (12.4, 40.6)], 'bois')  # la crosse
    D.trait([(19.6, 36.8), (29.6, 36.0)], 1.3, 'canon')
    D.poly([(29.0, 35.4), (33.2, 33.6), (33.8, 38.6), (29.2, 37.0)], 'laiton')              # la gueule évasée
    D.trait([(20.0, 36.2), (29.0, 35.6)], .4, 'canon:hi')
    D.trait([(24.0, 36.4), (24.0, 37.4)], .5, 'laiton')
    D.poly(ellipse_pts(19.4, 36.8, 1.7, 1.5), 'brasA')
    return D


K.monter(MOI, parties=['Bras lointain', 'Jambe lointaine', 'Jambe proche', 'Corps', 'Tête', 'Bras proche'],
         visages=('crie',), bras=BRAS, jambes=JAMBE, genou=50.4, racine=(24.6, 44.0), tete=(25.0, 24.6),
         peindre=(('Corps', 'torse'), ('Jambe proche', 'cuisse_p'), ('Jambe lointaine', 'cuisse_l')))
P, bras, RL, RP, REPOS = MOI.P, MOI.bras, MOI.RL, MOI.RP, MOI.REPOS
FANTOME = {'couleur': '#6a3a9a', 'force': .7, 'opacite': .36}


def balance(i):
    """Image i (sur 8) : talon-pointe, le tromblon qui monte et descend sur
    l'épaule, la tête qui se penche pour souffler dans le canon."""
    t = i / 8
    s = math.sin(2 * math.pi * t)
    leve = max(0, s)
    return P({'torse': -2 * s, 'tete': 4 * leve, 'cuisse_p': 3 * s, 'cuisse_l': -3 * s},
             bras('p', RP[0] - 20 * leve, RP[1] - 40 * leve), bras('l', RL[0] + 6 * s, RL[1] + 8 * s),
             y=-.6 * leve, rot=-1.5 * s)


ATTENTE = [(i / 8, balance(i)) for i in range(8)]
LANCER = [
    (0, P({'torse': 8, 'tete': 4, 'cuisse_p': -6, 'cuisse_l': 10, 'tibia_l': 18},
          bras('l', 150, 130, 8), bras('p', 110, 60, 8), y=2, rot=2)),
    (.3, P({'torse': -10, 'tete': -8, 'cuisse_p': -16, 'cuisse_l': 14},
           bras('l', -40, -70, -10), bras('p', 130, 90, -10), rot=-4, x=2, y=-1)),
    (.62, P({'torse': -6, 'tete': -4, 'cuisse_p': -12, 'cuisse_l': 10},
            bras('l', -20, -40, -6), bras('p', 120, 80, -6), rot=-2, x=2)),
    (1, P({}, *REPOS)),
]
CHARGE = [
    (0, P({}, *REPOS)),
    (1, P({'torse': 4, 'tete': 8, 'cuisse_p': -20, 'tibia_p': 30, 'cuisse_l': 24, 'tibia_l': 10},
          bras('l', 120, 90, 4), bras('p', -10, RP[1] - 6, 4), y=4, rot=2)),
]
DASH = [
    (0, P({'cuisse_p': -10, 'tibia_p': 20, 'cuisse_l': -6, 'tibia_l': 20}, bras('l', 70, 60), bras('p', 90, 40),
          y=2, sx=1.06, sy=.94)),
    (.25, P({'torse': 8, 'tete': -6, 'cuisse_p': -30, 'tibia_p': 30, 'cuisse_l': 20, 'tibia_l': 30},
            bras('l', 160, 140, 8), bras('p', -60, 10, 8), x=3, y=-4, rot=6)),
    (.6, P({'torse': 6, 'tete': -4, 'cuisse_p': -20, 'tibia_p': 34, 'cuisse_l': 10, 'tibia_l': 34},
           bras('l', 150, 130, 6), bras('p', -50, 16, 6), x=4, y=-2, rot=4)),
    (1, P({}, *REPOS, x=1)),
]
K.finir(MOI, ATTENTE, LANCER, CHARGE, DASH, tenir=bras('l', 20, -30), jambes=.85, tete_course=-2,
        tetes={'attente': [(0, 'normale')], 'lancer': [(.2, 'crie'), (.7, 'normale')], 'charge': [(0, 'normale')],
               'dash': [(0, 'crie')]})
