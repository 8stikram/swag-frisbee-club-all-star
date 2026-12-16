# -*- coding: utf-8 -*-
# DUCOE BUE en 64x80 (16/12/2026) — le savant fou, boss final du mode
# histoire : un CHIMPANZÉ en blouse blanche, un peu pompeux. Grossi ~1,4× en
# jeu. De trois quarts, tourné vers la droite comme tout le roster.
#   - la tête de chimpanzé : le crâne brun, le masque de peau rose-beige, le
#     gros museau qui avance, l'arcade lourde, la grande oreille décollée ;
#   - la TOUFFE folle de cheveux gris-blanc, dressée en mèches sur le crâne ;
#   - de PETITES LUNETTES rondes cerclées de noir, un reflet dans le verre ;
#   - le NŒUD PAPILLON rouge, la chemise bleu pâle, la longue BLOUSE blanche
#     jusqu'aux genoux, deux stylos dans la poche de poitrine ;
#   - pompeux : le torse bombé, le menton haut, le poing sur la hanche et
#     L'INDEX LEVÉ (« Comme je l'avais prédit… ») ;
#   - des jambes courtes et poilues, de grands pieds de singe nus.
# Deux poses du même dessin :
#   A · sermon : le sourire suffisant (celle qu'anime hd_anim_ducoebue.py) ;
#   B · rire : la bouche grande ouverte, le rire du savant fou (son visage
#       d'attaque, posé sur la tête par la fiche d'animation).
from hd_formes import Dessin, ton, ellipse_pts, membre, rendre
from hd_bestiaire import rendre_sans

POIL = ('#a8785c', '#6e4a36', '#523424', '#3a2418', '#1a0e08')
PEAU = ('#f8dcc0', '#e0b08e', '#bc8a6c', '#8c604a', '#40261a')
BLOUSE = ('#ffffff', '#eef0f6', '#c8ccdc', '#9aa0b8', '#4a4e66')
# les manches, un ton plus froides : elles se détachent de la blouse
MANCHE = ('#f6f8ff', '#dfe4f0', '#b4bad0', '#8a90ac', '#3e4260')
CHEVEUX = ('#ffffff', '#e2e2ea', '#b6b6c6', '#8a8aa0', '#3c3c50')
ROUGE = ('#ff8a8a', '#e2283c', '#a8142a', '#700a1c', '#34040c')

MAT = {
    'brasB': ton(*MANCHE, seuils=(.3, .6, .86), groupe='brasB'),
    'mainB': ton(*PEAU, seuils=(.3, .62, .88), groupe='mainB'),
    'jambeB': ton(*POIL, seuils=(.3, .6, .86), groupe='jambeB'),
    'piedB': ton(*PEAU, seuils=(.3, .62, .88), groupe='piedB'),
    'jambeA': ton(*POIL, seuils=(.28, .58, .86), groupe='jambeA'),
    'piedA': ton(*PEAU, seuils=(.3, .62, .88), groupe='piedA'),
    'cou': ton(*POIL, seuils=(.3, .6, .86), groupe='cou'),
    'blouse': ton(*BLOUSE, seuils=(.26, .6, .88), groupe='blouse'),
    'chemise': ton('#f4fbff', '#cfe6f6', '#a6c4dc', '#7c9ab4', '#3a4a5e', seuils=(.3, .66, .9), groupe='chemise'),
    'noeud': ton(*ROUGE, seuils=(.3, .62, .88), groupe='noeud'),
    'bouton': ton('#ffffff', '#c8ccd8', '#9aa0b0', '#6e7488', '#3a3e4e', separe=False),
    'stylo': ton('#9cc8ff', '#2e6ae0', '#1e48a8', '#123070', '#081838', separe=False),
    'stylo2': ton('#ffb0a0', '#e04a2a', '#a8301a', '#701e10', '#340c06', separe=False),
    'oreille': ton(*PEAU, seuils=(.3, .64, .9), groupe='oreille'),
    'crane': ton(*POIL, seuils=(.26, .58, .86), groupe='crane'),
    'cheveux': ton(*CHEVEUX, seuils=(.3, .62, .88), groupe='cheveux'),
    'visage': ton(*PEAU, seuils=(.28, .62, .88), groupe='visage'),
    'museau': ton(*PEAU, seuils=(.3, .64, .9), groupe='visage'),
    'oeil': ton('#ffffff', '#24140c', '#24140c', '#24140c', '#24140c', separe=False),
    'monture': ton('#5a5a6e', '#24242e', '#24242e', '#24242e', '#14141c', separe=False),
    'verre': ton('#ffffff', '#d4f0ff', '#a4d2ee', '#7cb0d4', '#24242e', separe=False),
    'bouche': ton('#a03040', '#5a1420', '#40101a', '#2c0a12', '#1e0610', separe=False),
    'langue': ton('#ffb4c0', '#f07a8e', '#cc5670', '#9a3450', '#4a1022', separe=False),
    'dents': ton('#ffffff', '#fffcf0', '#e6e0cc', '#c0b8a4', '#6a6050', separe=False),
    'brasA': ton(*MANCHE, seuils=(.28, .6, .86), groupe='brasA'),
    'mainA': ton(*PEAU, seuils=(.3, .62, .88), groupe='mainA'),
}

POSES = {'sermon': dict(visage='suffisant'), 'rire': dict(visage='rire')}

BRAS = {'B': [(31.2, 31.2), (35.8, 37.6), (38.2, 32.8)],      # l'index levé
        'A': [(18.6, 31.4), (12.8, 38.0), (17.0, 43.8)]}      # le poing sur la hanche
JAMBE = {'B': [(29.0, 46.0), (31.0, 52.0), (30.2, 56.6)],
         'A': [(22.2, 46.0), (23.4, 52.0), (21.6, 56.8)]}


def pied(D, x, y, rx, m):
    """Un grand pied de singe nu, l'orteil écarté devant."""
    D.poly(ellipse_pts(x, y, rx, 1.7), m)
    D.poly(ellipse_pts(x + rx * .9, y + .3, 1.2, .9), m)


def dessin(nom='sermon'):
    P = POSES[nom]
    D = Dessin(MAT)

    # ---- au fond : le bras lointain, l'index levé
    D.calque('Bras lointain', 'Bras lointain')
    membre(D, BRAS['B'], (4.4, 3.8), 'brasB')
    D.poly(ellipse_pts(38.4, 31.8, 2.1, 2.0), 'mainB')
    D.trait([(38.9, 30.6), (39.2, 26.6)], 1.6, 'mainB')            # l'index levé

    # ---- les jambes courtes et poilues, sous la blouse
    D.calque('Jambe lointaine', 'Jambe lointaine')
    membre(D, JAMBE['B'], (4.4, 3.6), 'jambeB')
    pied(D, 31.8, 58.4, 3.4, 'piedB')
    D.calque('Jambe proche', 'Jambe proche')
    membre(D, JAMBE['A'], (4.8, 4.0), 'jambeA')
    pied(D, 23.0, 58.5, 3.7, 'piedA')

    # ---- la blouse, le torse bombé
    D.calque('Corps', 'Corps')
    D.poly(ellipse_pts(26.0, 27.6, 4.2, 2.4), 'cou')                 # le cou poilu, sous le col
    D.poly([(19.4, 28.6), (31.2, 28.4), (34.6, 31.8), (35.4, 38.0), (35.6, 44.0), (36.6, 50.2), (14.4, 50.2),
            (15.6, 42.0), (16.4, 34.0)], 'blouse')
    D.poly([(24.2, 28.6), (30.6, 28.6), (28.4, 37.0)], 'chemise')
    D.trait([(24.0, 28.8), (28.0, 37.4)], .8, 'blouse:shade')       # les revers
    D.trait([(30.8, 29.0), (28.6, 37.4)], .8, 'blouse:deep')
    D.trait([(28.0, 44.0), (28.6, 50.0)], .8, 'blouse:shade')       # la fente du bas
    for y in (39.4, 43.0):
        D.poly(ellipse_pts(29.6, y, .6, .6), 'bouton')
    # la poche de poitrine et ses deux stylos
    D.trait([(20.8, 34.4), (24.0, 34.4)], .8, 'blouse:shade')
    D.rect(21.2, 31.8, 21.9, 34.0, 'stylo')
    D.rect(22.6, 32.4, 23.3, 34.0, 'stylo2')
    # le nœud papillon
    D.poly([(25.0, 28.0), (27.4, 29.6), (25.0, 31.2)], 'noeud')
    D.poly([(29.8, 28.0), (27.4, 29.6), (29.8, 31.2)], 'noeud')
    D.poly(ellipse_pts(27.4, 29.6, .9, .9), 'noeud:deep')

    # ---- la tête, le menton haut
    D.calque('Tête', 'Tête')
    D.poly([(19.0, 18.6), (15.6, 15.2), (18.8, 14.8), (16.4, 10.4), (20.6, 12.4), (20.0, 7.0), (23.6, 10.8),
            (25.0, 5.4), (26.6, 10.2), (30.2, 6.6), (29.6, 11.4), (33.4, 10.6), (31.4, 14.2), (33.2, 15.8),
            (29.0, 16.4), (22.0, 17.6)], 'cheveux')        # la touffe folle, rabattue en arrière
    D.poly(ellipse_pts(25.0, 19.6, 7.0, 6.6), 'crane')
    D.poly(ellipse_pts(18.6, 20.8, 2.5, 3.1), 'oreille')
    D.poly(ellipse_pts(18.9, 21.0, 1.1, 1.8), 'oreille:shade')
    D.poly(ellipse_pts(29.0, 19.6, 4.4, 4.2), 'visage')
    D.poly(ellipse_pts(31.4, 24.0, 4.6, 3.4), 'museau')
    D.trait([(25.6, 17.0), (29.4, 16.4), (33.4, 17.0)], 1.3, 'visage:shade')       # l'arcade
    # les petits yeux, derrière les lunettes rondes
    for (x, y, r) in ((29.0, 19.8, 1.9), (33.0, 19.6, 1.5)):
        D.poly(ellipse_pts(x, y, r, r), 'monture')
        D.poly(ellipse_pts(x, y, r - .7, r - .7), 'verre')
    D.rect(28.7, 19.6, 29.5, 20.6, 'oeil')
    D.rect(32.8, 19.5, 33.5, 20.4, 'oeil')
    D.rect(28.2, 18.8, 28.7, 19.3, 'verre:hi')
    D.trait([(30.8, 19.6), (31.6, 19.6)], .6, 'monture')            # le pont
    D.trait([(27.2, 19.4), (21.0, 19.8)], .6, 'monture')            # la branche, jusqu'à l'oreille
    D.rect(33.6, 22.6, 34.1, 23.1, 'visage:deep')                  # les narines
    D.rect(34.8, 22.4, 35.3, 22.9, 'visage:deep')
    if P['visage'] == 'suffisant':
        D.trait([(29.8, 25.8), (32.6, 26.2), (35.0, 25.2)], .7, 'bouche')       # le sourire en coin
    else:
        D.poly([(29.2, 24.8), (35.8, 24.2), (35.2, 27.6), (31.8, 29.0), (29.6, 27.2)], 'bouche')
        D.rect(30.2, 24.8, 35.2, 25.8, 'dents')
        D.poly(ellipse_pts(32.4, 27.6, 1.8, .8), 'langue')

    # ---- le bras proche, le poing sur la hanche
    D.calque('Bras proche', 'Bras proche')
    membre(D, BRAS['A'], (4.8, 4.2), 'brasA')
    D.trait([(15.6, 42.2), (17.8, 41.4)], .8, 'brasA:shade')        # le poignet de la manche
    D.poly(ellipse_pts(17.8, 44.8, 2.3, 2.1), 'mainA')
    return D


PARTIES = ['Bras lointain', 'Jambe lointaine', 'Jambe proche', 'Corps', 'Tête', 'Bras proche']
DEVANT = ('Bras proche',)


def rendu(nom='sermon'):
    return rendre(dessin(nom), PARTIES)


def sans_devant(nom='sermon'):
    return rendre_sans(dessin(nom), PARTIES, DEVANT)


def tous():
    return {'ducoebue:64x80:' + n: rendu(n) for n in POSES}


if __name__ == '__main__':
    for k, d in tous().items(): print(k, len(d['pal']), 'couleurs')
