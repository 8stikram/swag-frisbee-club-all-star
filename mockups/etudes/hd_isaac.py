# -*- coding: utf-8 -*-
# ISAAC (The Binding of Isaac) en 64x80 (07/10/2026), d'après son image :
# l'énorme tête ronde, rose, cerclée d'un trait sombre épais ; deux grands
# yeux NOIRS au gros reflet blanc ; la bouche en dôme noir, une rangée de
# dents ; les larmes en larges coulées bleu-gris jusqu'au menton ; un
# minuscule corps nu, des bras en moignons, des jambes courtes.
# Un archétype à part : dessiné en formes ; le trait, d'ordinaire coloré
# (« façon Jingle »), est ici presque noir, comme dans son jeu.
# Trois poses du même design :
#   A · il pleure : planté, les bras le long du corps ;
#   B · il tire une larme : penché en avant, une grosse larme qui part ;
#   C · la peur : il lève les yeux (la Jambe de Maman arrive), bras levés.
import math
from hd_formes import Dessin, ton, rotation, ellipse_pts, membre, rendre

PEAU = ('#e2b6b4', '#cc9999', '#b07e7e', '#8a5c5c', '#1c1012')
LARME = ('#d4f0f4', '#9cc6cc', '#78a8b0', '#52828a', '#1c1012')
MAT = {
    'brasB':  ton(*PEAU, groupe='brasB'),
    'jambeB': ton(*PEAU, groupe='jambeB'),
    'jambeA': ton(*PEAU, groupe='jambeA'),
    'corps':  ton(*PEAU, seuils=(.26, .6, .88), groupe='corps'),
    'brasA':  ton(*PEAU, groupe='brasA'),
    'tete':   ton(*PEAU, seuils=(.22, .6, .9), groupe='tete'),
    'noir':   ton('#ffffff', '#120a0c', '#120a0c', '#120a0c', '#060304', separe=False),
    'dents':  ton('#ffffff', '#ffffff', '#e8e8e8', '#c8c8c8', '#120a0c', separe=False),
    'larme':  ton(*LARME, seuils=(.3, .62, .86), groupe='larme'),
}

EPAULE = {'A': (18.0, 37.6), 'B': (30.4, 37.6)}
HANCHE = {'A': (21.4, 46.4), 'B': (27.0, 46.4)}
COU = (24.2, 35.0)
PIVOT = (24.2, 46.4)

POSES = {
    'pleure': dict(rot=0, trot=0, brasA=[(16.6, 41.6), (16.8, 44.0)], brasB=[(31.8, 41.4), (31.6, 43.8)],
                   jambeA=[(21.2, 54.6), (21.0, 57.6)], jambeB=[(27.2, 54.6), (27.4, 57.6)], tir=None, peur=False),
    'larme': dict(rot=5, trot=5, brasA=[(15.4, 40.4), (14.0, 42.4)], brasB=[(32.8, 40.0), (34.4, 42.0)],
                  jambeA=[(20.4, 54.4), (19.6, 57.6)], jambeB=[(28.0, 54.4), (29.0, 57.6)], tir=(43.0, 26.0), peur=False),
    'peur': dict(rot=-2, trot=-8, brasA=[(11.4, 35.8), (10.0, 32.0)], brasB=[(37.0, 35.6), (38.4, 31.8)],
                 jambeA=[(20.6, 54.2), (21.4, 57.6)], jambeB=[(27.8, 54.2), (27.0, 57.6)], tir=None, peur=True),
}


def dessin(nom='pleure'):
    P = POSES[nom]
    T = rotation(PIVOT, P['rot'])
    cx, cy = T(COU)
    Hr = rotation(COU, P['rot'] + P['trot'], cx - COU[0], cy - COU[1] + 3.0)     # la tête posée SUR le corps
    Hl = lambda pts: [Hr(p) for p in pts]
    D = Dessin(MAT)

    def bras(cote, m):
        pts = [T(EPAULE[cote])] + P['bras' + cote]
        x, y = membre(D, pts, (3.6, 3.4), m)
        D.ellipse(x, y + .2, 1.9, 1.8, m)                    # le moignon

    D.calque('Bras lointain', 'Bras')
    if not P['peur']: bras('B', 'brasB')
    for cote, m in (('B', 'jambeB'), ('A', 'jambeA')):
        D.calque('Jambe ' + ('lointaine' if cote == 'B' else 'proche'), 'Jambes')
        pts = [T(HANCHE[cote])] + P['jambe' + cote]
        x, y = membre(D, pts, (5.0, 4.8), m)
        D.ellipse(x + .4, 58.4, 3.0, 1.6, m)
    D.calque('Corps', 'Corps')
    D.poly([T(p) for p in ellipse_pts(24.2, 42.6, 6.8, 6.2)], 'corps')
    D.calque('Bras proche', 'Bras')
    bras('A', 'brasA')
    if P['peur']:
        D.calque('Bras lointain', 'Bras')
        bras('B', 'brasB')
    # ---- l'énorme tête ronde, un peu plus large que haute
    D.calque('Tête', 'Tête')
    D.poly(Hl(ellipse_pts(24.2, 22.6, 13.4, 13.0)), 'tete')
    # ---- le visage : grands yeux noirs au gros reflet, bouche en dôme
    D.calque('Visage', 'Tête')
    for ex, r in ((18.8, 3.0), (30.0, 3.0)):
        D.poly(Hl(ellipse_pts(ex, 23.4, r + (.3 if P['peur'] else 0), r - .2)), 'noir')
        D.poly(Hl(ellipse_pts(ex - .9, 22.4, 1.2, 1.0)), 'noir:hi')                 # le reflet
    bouche = [(21.0, 31.4), (21.6, 28.8), (24.4, 27.0), (27.2, 28.8), (27.8, 31.4)]
    if nom == 'larme': bouche = [(22.0, 31.0), (22.6, 29.4), (24.4, 28.4), (26.2, 29.4), (26.8, 31.0)]
    if P['peur']: bouche = [(20.6, 32.0), (21.2, 28.4), (24.4, 26.4), (27.6, 28.4), (28.2, 32.0)]
    D.poly(Hl(bouche), 'noir')
    D.poly(Hl([(22.4, 30.2), (26.6, 30.2), (26.4, 30.9), (22.6, 30.9)]), 'dents')
    # ---- les larmes : de larges coulées sous les yeux, jusqu'au menton
    D.calque('Larmes', 'Larmes')
    for ex, sens in ((18.8, -1), (30.0, 1)):
        D.poly(Hl([(ex - 2.8, 25.8), (ex + 2.0, 25.8), (ex + 1.0 * sens + .6, 30.6), (ex + 1.2 * sens, 34.4),
                   (ex - 1.6, 34.8), (ex - 2.2, 30.4)]), 'larme')
    if P['tir']:
        tx, ty = P['tir']
        D.poly(ellipse_pts(tx, ty, 2.8, 2.6), 'larme')                                # la grosse larme tirée
        D.poly(ellipse_pts(tx - .9, ty - .9, .8, .7), 'larme:hi')
        D.trait([(tx - 3.4, ty + .2), (tx - 7.4, ty + .8)], .5, 'larme:shade')
    return D


PARTIES = ['Jambes', 'Corps', 'Bras', 'Tête', 'Larmes']


def rendu(nom='pleure'):
    return rendre(dessin(nom), PARTIES)


def tous():
    return {'isaac:64x80:' + n: rendu(n) for n in POSES}


if __name__ == '__main__':
    for k, d in tous().items(): print(k, len(d['pal']), 'couleurs')
