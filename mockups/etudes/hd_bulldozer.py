# -*- coding: utf-8 -*-
# BULLDOZER en 64x80 (16/12/2026) — le hamster de compagnie du mode
# histoire. Tout petit en jeu (~0,55×), donc dessiné GROS dans son cadre :
# une boule de poils qui remplit la moitié basse du 64x80.
#   - une BOULE dodue, le dos VERT FLUO NUCLÉAIRE (demande du 16/12 : « vert
#     fluo nucléaire, pas orange »), le ventre et le museau blancs ;
#   - les JOUES pleines à craquer (il a tout fourré dedans), deux grosses
#     bajoues blanches de chaque côté du museau ;
#   - de gros yeux noirs brillants, un petit nez rose, deux dents de devant ;
#   - de petites oreilles rondes roses dedans, des pattes roses minuscules
#     serrées sur le ventre, de petits pieds roses, un bout de queue.
# Deux poses du même dessin :
#   A · boule : l'air content (celle qu'anime hd_anim_bulldozer.py) ;
#   B · cligne : les yeux fermés en arcs, ravi (posé sur la tête quand il
#       cligne des yeux).
from hd_formes import Dessin, ton, ellipse_pts, membre, rendre
from hd_bestiaire import rendre_sans, Repere, echelle

# le vert fluo nucléaire : base acide, ombre qui glisse vers le vert-bleu,
# trait vert profond (pas de noir)
VERT = ('#f0ffb4', '#9cf53a', '#5ccc2a', '#2e8e24', '#0e4a16')
BLANC = ('#ffffff', '#fdf8f0', '#eadcca', '#c8b29a', '#6e5646')
ROSE = ('#ffdce2', '#f8aab8', '#dc7e92', '#aa586c', '#5a2434')

MAT = {
    'brasB': ton(*ROSE, seuils=(.3, .62, .9), groupe='brasB'),
    'piedB': ton(*ROSE, seuils=(.3, .62, .9), groupe='piedB'),
    'piedA': ton(*ROSE, seuils=(.3, .62, .9), groupe='piedA'),
    'queue': ton(*ROSE, seuils=(.3, .62, .9), groupe='queue'),
    'corps': ton(*VERT, seuils=(.24, .56, .84), groupe='pelage'),
    'ventre': ton(*BLANC, seuils=(.3, .64, .9), groupe='pelage'),
    'oreille': ton(*VERT, seuils=(.3, .62, .88), groupe='oreille'),
    'creux': ton(*ROSE, seuils=(.3, .62, .9), separe=False),
    'tete': ton(*VERT, seuils=(.24, .56, .84), groupe='pelage'),
    'museau': ton(*BLANC, seuils=(.3, .62, .9), groupe='pelage'),
    'joue': ton(*BLANC, seuils=(.26, .6, .88), groupe='joue'),
    'oeil': ton('#ffffff', '#1a1018', '#1a1018', '#1a1018', '#1a1018', separe=False),
    'nez': ton('#ffe2ea', '#ff8aa4', '#e0607e', '#b04060', '#5a1830', separe=False),
    'bouche': ton('#ffffff', '#6a3a3a', '#6a3a3a', '#6a3a3a', '#6a3a3a', separe=False),
    'dents': ton('#ffffff', '#fffcf0', '#e6e0cc', '#c0b8a4', '#7a7060', separe=False),
    'brasA': ton(*ROSE, seuils=(.3, .62, .9), groupe='brasA'),
}

POSES = {'boule': dict(yeux='ouverts'), 'cligne': dict(yeux='fermes')}


def dessin(nom='boule'):
    P = POSES[nom]
    D = Dessin(MAT)

    # ---- les petits pieds roses
    D.calque('Jambe lointaine', 'Jambe lointaine')
    D.poly(ellipse_pts(33.6, 58.6, 3.0, 1.6), 'piedB')
    D.calque('Jambe proche', 'Jambe proche')
    D.poly(ellipse_pts(22.4, 58.7, 3.4, 1.7), 'piedA')

    # ---- la boule : le dos orange, le ventre blanc, le bout de queue
    D.calque('Corps', 'Corps')
    D.poly(ellipse_pts(11.8, 50.4, 2.0, 1.6), 'queue')
    D.poly(ellipse_pts(25.4, 45.2, 13.6, 13.2), 'corps')
    D.poly(ellipse_pts(30.0, 47.0, 8.6, 9.4), 'ventre')

    # ---- la patte lointaine, sur le ventre (sous le menton)
    D.calque('Bras lointain', 'Bras lointain')
    D.trait([(35.4, 40.0), (36.6, 43.0)], 2.4, 'brasB')

    # ---- la tête, qui avance un peu, les joues pleines
    D.calque('Tête', 'Tête')
    T = D
    D = Repere(T, echelle(31.0, 30.0, 1.12, 0, -.6), 1.12)           # une grosse tête : plus mignon
    D.poly(ellipse_pts(23.6, 22.0, 2.8, 2.6), 'oreille')
    D.poly(ellipse_pts(23.8, 22.2, 1.4, 1.4), 'creux:base')
    D.poly(ellipse_pts(32.4, 20.8, 2.4, 2.3), 'oreille')
    D.poly(ellipse_pts(32.6, 21.0, 1.2, 1.2), 'creux:base')
    D.poly(ellipse_pts(29.4, 29.6, 10.4, 9.0), 'tete')
    D.poly(ellipse_pts(35.6, 32.2, 5.2, 4.4), 'museau')
    # les bajoues pleines à craquer, de part et d'autre du museau
    D.poly(ellipse_pts(27.6, 35.2, 6.0, 4.8), 'joue')
    D.poly(ellipse_pts(38.8, 35.0, 3.8, 4.0), 'joue')
    # les gros yeux noirs brillants
    if P['yeux'] == 'ouverts':
        D.poly(ellipse_pts(31.6, 27.6, 1.9, 2.1), 'oeil')
        D.rect(30.7, 26.4, 31.5, 27.3, 'oeil:hi')
        D.poly(ellipse_pts(38.0, 27.2, 1.3, 1.6), 'oeil')
        D.rect(37.6, 26.4, 38.1, 26.9, 'oeil:hi')
    else:
        D.trait([(29.8, 28.0), (31.6, 26.8), (33.4, 28.0)], .8, 'oeil')
        D.trait([(37.0, 27.6), (38.2, 26.8), (39.2, 27.6)], .7, 'oeil')
    D.poly(ellipse_pts(40.0, 30.4, 1.3, 1.0), 'nez')
    D.trait([(38.0, 32.6), (39.0, 33.2), (40.0, 32.6)], .55, 'bouche')
    D.rect(38.5, 33.2, 39.6, 34.6, 'dents')

    D = T
    # ---- la patte proche, serrée sur le ventre
    D.calque('Bras proche', 'Bras proche')
    D.trait([(27.0, 40.2), (30.6, 42.6)], 2.8, 'brasA')
    return D


PARTIES = ['Jambe lointaine', 'Jambe proche', 'Corps', 'Bras lointain', 'Tête', 'Bras proche']
DEVANT = ('Bras lointain', 'Bras proche')


def rendu(nom='boule'):
    return rendre(dessin(nom), PARTIES)


def sans_devant(nom='boule'):
    return rendre_sans(dessin(nom), PARTIES, DEVANT)


def tous():
    return {'bulldozer:64x80:' + n: rendu(n) for n in POSES}


if __name__ == '__main__':
    for k, d in tous().items(): print(k, len(d['pal']), 'couleurs')
