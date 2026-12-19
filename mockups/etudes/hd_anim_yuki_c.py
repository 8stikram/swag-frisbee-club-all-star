# -*- coding: utf-8 -*-
# YUKI, VERSION C (19/12/2026, 2e jet) — le MÊME chien maudit du chapitre 5.
# Son retour sur le 1er jet : « c'est plus du tout le même chien, on dirait
# pas qu'il est énervé et musclé ; sa doudoune et son slip, c'est un short
# maintenant ». On repart donc de son ANCIEN dessin, pixel pour pixel
# (hd_valides : yuki:64x80:fighter) : même silhouette massive et bossue, même
# tête énervée (sourcil froncé, gueule qui grogne, œil bleu), même SLIP noir,
# même doudoune sans manches noire. On ne fait que le REPEINDRE :
#   - la fourrure : son ton d'origine (qui dessine les muscles) mêlé au
#     volume de chaque partie, lumière en haut à gauche, sur une rampe de
#     blancs bleutés plus riche ; des mèches au bord du poil ;
#   - la doudoune : des boudins matelassés éclairés un à un ;
#   - le slip : un volume doux, la ceinture élastique éclairée.
# Œil, gueule, crocs, balafres, griffes, truffe, creux des oreilles : gardés
# tels quels. Mêmes pièces, pivots et animations que hd_anim_yuki.py (qui
# n'est pas touché).
import sys, math, copy
import hd_anim_yuki as V
import hd_valides
from hd_boss_c2 import Repeinte, clamp

FAMILLES = {
    'poil': ['#2c3448', '#4c586e', '#7884a0', '#9eaac0', '#c2ccda', '#e6ecf4', '#ffffff'],
    'doud': ['#0b0c0f', '#15161b', '#20222a', '#2e313a', '#424653', '#5e6472'],
    'slip': ['#060608', '#111114', '#1b1b20', '#28282f', '#3c3c46'],
}
LETTRES = {'poil': 'pqrstuv', 'doud': 'wxyzWX', 'slip': 'mnoPQ'}
SENS = {
    'A': ('poil', 1.0), 'O': ('poil', .95), 'B': ('poil', .8), 'C': ('poil', .6), 'D': ('poil', .4),
    'E': ('poil', .15), 'j': ('poil', .45),
    'F': ('doud', .9), 'G': ('doud', .65), 'H': ('doud', .42), 'I': ('doud', .25),
    'K': ('slip', .8), 'M': ('slip', .45), 'L': ('slip', .3),
}
GARDEES = 'bJaZgVUekhcdRS'


_SRC = hd_valides.charger()[V.CLE]
_ANC = {(x, y): ch for y, r in enumerate(_SRC['rows']) for x, ch in enumerate(r) if ch != '.'}


def _niv(x, y):
    s = SENS.get(_ANC.get((x, y)))
    return s[1] if s and s[0] == 'poil' else None


def regle(fam, x, y, niv, vol, calque):
    if fam == 'poil':
        # les mèches : là où un ton clair surmonte un ton plus sombre, le clair
        # descend en dents une colonne sur deux (le poil qui retombe), au lieu
        # d'une limite lisse
        h = _niv(x, y - 1)
        if h is not None and h > niv + .1 and x % 2 == 0: niv = h - .08
        poids = .66 if calque in ('Tete', 'Tête', 'Torse') else .56
        I = poids * niv + (1 - poids) * vol - .004 * (y - 40)
        if vol > .78: I += .12                        # le bord éclairé
        if vol < .26: I -= .12                        # le bord d'ombre, en dégradé
        return I
    if fam == 'doud':
        # la doudoune matelassée : un boudin tous les 3 px, son bas dans l'ombre
        t = ((y - 30) % 3) / 3
        bomb = math.sin(math.pi * (t + .17))
        return .08 + .2 * niv + .5 * bomb + .25 * (vol - .5) - .22 * (t > .7)
    # le slip : un volume doux, la ceinture élastique éclairée
    return .42 * niv + .38 * vol + (.32 if y == 52 else 0) - .05


_R = Repeinte(_SRC, FAMILLES, LETTRES, SENS, GARDEES, regle, r=3)


def dessin():
    return _R.d


CLE = 'yuki_c:64x80:fighter'
NOM_JS, SORTIE = V.NOM_JS, 'yuki_c-hd-anim.donnees.js'
FLOTTANT, VARIANTE_PIECE, VISAGES, REDRESSER = V.FLOTTANT, V.VARIANTE_PIECE, {}, V.REDRESSER
CONTOURS = set('pJgbwm')
PIECES, RACINE, FANTOME = V.PIECES, V.RACINE, V.FANTOME
# la queue remue déjà toute seule (ses poses) ; en cape, son remplissage
# laissait deux pixels décollés en courant : elle n'est pas une cape
CAPES = ()
REPOS_BRAS, bras, loin = V.REPOS_BRAS, V.bras, V.loin


def completer(pieces, devant):
    """Comme l'ancienne fiche : le haut du bras lointain et l'avant-bras proche
    peints là où ils sont cachés au repos, dans la nouvelle rampe de poil."""
    rang = {p['nom']: i for i, p in enumerate(pieces)}
    boudin(pieces, devant, rang['bras_l_dos'], (44.5, 36.0), (50.0, 44.0), 3.8)
    boudin(pieces, devant, rang['bras_p_avant'], (22.5, 44.0), (28.0, 40.0), 3.0)


def boudin(pieces, devant, i, a, b, r):
    px = pieces[i]['px']
    (ax, ay), (bx, by) = a, b
    for y in range(int(min(ay, by) - r) - 1, int(max(ay, by) + r) + 2):
        for x in range(int(min(ax, bx) - r) - 1, int(max(ax, bx) + r) + 2):
            if (x, y) in px or devant.get((x, y), -1) <= i: continue
            cx, cy = x + .5, y + .5
            dx, dy = bx - ax, by - ay
            t = max(0, min(1, ((cx - ax) * dx + (cy - ay) * dy) / (dx * dx + dy * dy)))
            d = math.hypot(cx - ax - t * dx, cy - ay - t * dy)
            if d > r: continue
            px[(x, y)] = 'u' if d <= r * .37 else 't' if d <= r * .63 else 's' if d <= r * .82 else 'q'


cache_permis = V.cache_permis
ANIMS = copy.deepcopy(V.ANIMS)
TENIR = V.TENIR
POING = V.POING
disque_dans = V.disque_dans
for _n in dir(V):
    if _n.isupper() and not hasattr(sys.modules[__name__], _n):
        setattr(sys.modules[__name__], _n, copy.deepcopy(getattr(V, _n)))
