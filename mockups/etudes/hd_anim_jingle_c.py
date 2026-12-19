# -*- coding: utf-8 -*-
# JINGLE BELLS, VERSION C (19/12/2026, 2e jet) — le même chevalier enchaîné du
# chapitre 5. Son retour sur le 1er jet : « ses écharpes et tout, elles sont
# pas aussi bien faites ; et même son armure ». On repart donc de son ANCIEN
# dessin, pixel pour pixel (hd_valides : jingle:64x80:contour) : l'écharpe
# rayée vert et rouge, ses plis et son pan sur l'épaule, la ceinture verte qui
# pend, l'armure argent, la grosse cloche d'or. On le REPEINT seulement :
#   - chaque matière sur une rampe plus riche (or, acier, gantelets bleus,
#     laine rouge et verte, chausses rouges, cuir, bottes) ;
#   - son ton d'origine (rayures, plis, plaques) mêlé au volume de chaque
#     partie, lumière en haut à gauche, en dégradé ;
#   - le métal poli : bord éclairé vif, reflet net, ombre franche ;
#   - la laine : les plis de l'écharpe gardés, une maille claire une colonne
#     sur deux sur le haut de chaque rayure.
# Mêmes pièces, pivots et animations que hd_anim_jingle.py (qui n'est pas
# touché). La cloche reste la pièce qui FLOTTE.
import sys, math, copy
import hd_anim_jingle as V
import hd_valides
from hd_boss_c2 import Repeinte, clamp

FAMILLES = {
    'or': ['#3c2204', '#6e4408', '#a87414', '#d8a42a', '#f4cc4c', '#fff0a0', '#ffffff'],
    'acier': ['#14161c', '#2a2e38', '#4a505e', '#6e7686', '#9aa2b2', '#c8ced8', '#f4f6fa'],
    'gant': ['#10142a', '#232a48', '#3a4470', '#5a68a0', '#8a98cc'],
    'echR': ['#2a0609', '#5a1018', '#8a1e28', '#b8303a', '#e0555a'],
    'chausse': ['#2c0509', '#520c14', '#7c1620', '#a8232f', '#d0434a', '#f07870'],
    'echV': ['#082814', '#125226', '#1e7038', '#2e944e', '#58c078'],
    'pan': ['#082412', '#11481f', '#1f6a34', '#30904a', '#62c47c'],
    'botte': ['#06060a', '#141419', '#24242c', '#3c3c48'],
    'cuir': ['#2a180a', '#4a2c14', '#74482a', '#9a6a40'],
}
LETTRES = {'or': 'abcdefg', 'acier': 'hijklmn', 'gant': 'opqrs', 'echR': 'tuvwx', 'chausse': 'ABCDEF',
           'echV': 'GHIJK', 'pan': 'LMNOP', 'botte': 'QRST', 'cuir': 'UVWX'}
SENS = {
    's': ('or', 1.0), 't': ('or', .8), 'u': ('or', .58), 'v': ('or', .32), 'w': ('or', .1),
    'F': ('acier', 1.0), 'G': ('acier', .8), 'H': ('acier', .62), 'I': ('acier', .42), 'J': ('acier', .15),
    'P': ('acier', .62), 'Q': ('acier', .46), 'R': ('acier', .3), 'S': ('acier', .2), 'T': ('acier', .05),
    '1': ('gant', 1.0), '2': ('gant', .72), '3': ('gant', .45), '4': ('gant', .2), '5': ('gant', 0),
    'h': ('echR', .9), 'i': ('echR', .66), 'j': ('echR', .35), 'C': ('echR', .3), 'k': ('echR', .05),
    'E': ('echR', .1), 'D': ('echR', .2), 'B': ('echR', .5), 'A': ('echR', .7),
    'K': ('chausse', 1.0), 'L': ('chausse', .7), 'M': ('chausse', .45), 'N': ('chausse', .28), 'O': ('chausse', .08),
    'l': ('echV', 1.0), 'm': ('echV', .78), 'n': ('echV', .5), 'o': ('echV', .3), 'p': ('echV', .05),
    'c': ('pan', 1.0), 'd': ('pan', .74), 'e': ('pan', .48), 'f': ('pan', .45), 'g': ('pan', .14),
    'U': ('botte', .7), 'V': ('botte', .45), 'W': ('botte', .25), 'X': ('botte', 0),
    '6': ('cuir', .9), '7': ('cuir', .6), '8': ('cuir', .3),
}
_SRC = hd_valides.charger()[V.CLE]
_ANC = {(x, y): ch for y, r in enumerate(_SRC['rows']) for x, ch in enumerate(r) if ch != '.'}


def regle(fam, x, y, niv, vol, calque):
    if fam in ('acier', 'or', 'gant'):
        # le métal poli : le ton d'origine (les plaques) et la forme, puis un
        # bord éclairé vif et une ombre franche
        I = .6 * niv + .4 * vol
        if vol > .74: I += .18
        if vol < .28: I -= .1
        return I
    if fam in ('echR', 'echV'):
        # la laine : les rayures et les plis d'origine, le volume par-dessus ;
        # une maille claire une colonne sur deux en haut de chaque rayure
        I = .66 * niv + .34 * vol
        if _ANC.get((x, y - 1)) not in SENS or SENS[_ANC[(x, y - 1)]][0] != fam:
            if x % 2 == 0: I += .12
        return I
    if fam == 'chausse':
        # les chausses bouffantes : leurs boudins d'origine, gonflés de lumière
        return .58 * niv + .42 * vol + (.08 if vol > .7 else 0)
    return .6 * niv + .4 * vol


_R = Repeinte(_SRC, FAMILLES, LETTRES, SENS, '', regle, r=3)


def dessin():
    return _R.d


CLE = 'jingle_c:64x80:contour'
NOM_JS, SORTIE = V.NOM_JS, 'jingle_c-hd-anim.donnees.js'
FLOTTANT, VARIANTE_PIECE, VISAGES, REDRESSER = V.FLOTTANT, V.VARIANTE_PIECE, {}, V.REDRESSER
CONTOURS = set('ahotAGLQU')
PIECES, RACINE = V.PIECES, V.RACINE
CAPES = ('pan',)


def completer(pieces, devant):
    """Comme l'ancienne fiche : le flanc sous le bras, peint dans l'ombre."""
    idx = {p['nom']: i for i, p in enumerate(pieces)}
    torse = pieces[idx['torse']]
    avant = pieces[idx['bras_g_avant']]
    for xy in [(23, 30), (23, 31), (23, 32)]:
        if xy in avant['px']: torse['px'][xy] = avant['px'].pop(xy)
    for y in range(34, 43):
        xs = sorted(x for (x, yy) in torse['px'] if yy == y)
        for x in range(19, xs[0]):
            if (x, y) in torse['px'] or devant.get((x, y), -1) <= idx['torse']: continue
            torse['px'][(x, y)] = 'i' if x == 19 else 'j' if x <= 21 else 'k'


ANIMS = copy.deepcopy(V.ANIMS)
TENIR = V.TENIR
POING = V.POING
disque_dans = V.disque_dans
for _n in dir(V):
    if _n.isupper() and not hasattr(sys.modules[__name__], _n):
        setattr(sys.modules[__name__], _n, copy.deepcopy(getattr(V, _n)))
for _n in ('REPOS_BRAS', 'bras', 'pan_vole', 'cache_permis'):
    if hasattr(V, _n) and not hasattr(sys.modules[__name__], _n):
        setattr(sys.modules[__name__], _n, getattr(V, _n))
