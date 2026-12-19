# -*- coding: utf-8 -*-
# TEST D'OMBRES (19/12/2026) · LEON, version B « repeint » : le même dessin
# (hd_leon_debout.debout(), sa tête et son torse retouchés compris), les mêmes
# pièces et animations (hd_anim_leon.py), mais les ombres refaites de zéro
# (hd_ombres_outils). Ses lettres sont rangées À LA MAIN par matière (bleu de
# l'uniforme, gilet, manches, équipement noir, peau, cheveux) ; les yeux, les
# lettres R.P.D., l'insigne et les boucles gardent leurs couleurs.
# Aperçu seulement : pas d'export, la fiche d'origine n'est pas touchée.
from hd_anim_leon import *              # pièces, poses, animations : les siennes
import hd_anim_leon as O
import hd_ombres_outils as OO

CLE = 'leon_ombres_b:64x80:debout'
NOM_JS, SORTIE = 'LEON_OMBRES_B_HD', 'leon_ombres_b-hd-anim.donnees.js'

# ses lettres, matière par matière (hd_leon_debout + leon-64x80-garde.json)
LETTRES = {
    'bleu':    ('XYZa', ['#141a3c', '#222d5e', '#33447e', '#4a5e9e', '#6f88c2'], {'spec': .12}),
    'gilet':   ('STUW', ['#0f1015', '#1c1e26', '#2c2f39', '#434753', '#666b78'], {'spec': .25}),
    'manche':  ('PQR', ['#585c6e', '#7d8397', '#a4a9b9', '#c7cbd6', '#eef0f4'], {'spec': .15}),
    'noir':    ('qrst', ['#0c0c12', '#1a1a22', '#2c2c37', '#454553', '#6a6a7a'], {'spec': .4, 'dur': 8}),
    # la peau : seulement ses deux tons de fond (les traits du nez et de la
    # bouche, en K, sont SON dessin : gardés)
    'peau':    ('NJ', ['#a5654a', '#c88763', '#e2a982', '#f3c9a2', '#ffe2c4'], {'decal': .14, 'trait': False, 'trame': 60.0}),
    'cheveux': ('EGH', ['#24150c', '#3e2818', '#5c3f27', '#7c5a3a', '#a07a50'], {'spec': .3, 'dur': 10}),
}
TRAITS = set('buvIkVL')


def materiaux(pal):
    out = {}
    for nom, (ls, R, reg) in LETTRES.items():
        o = {'couleurs': {pal[l].lower() for l in ls if l in pal}, 'rampe': R}
        o.update(reg)
        out[nom] = o
    return out


def image_selon_pieces(calques):
    """L'image au repos telle que le moteur la recompose : pièce par pièce,
    dans l'ordre de PIECES (le haut du bras lointain passe DERRIÈRE le torse)."""
    import hd_anim
    cq = {hd_anim.sans_accent(c['nom']): {(x, int(y)): ch for y, r in c['lignes'].items()
                                          for x, ch in enumerate(r) if ch != '.'} for c in calques}
    img = [['.'] * 64 for _ in range(80)]
    pris = set()
    for nom, parent, pivot, cal, regle in PIECES:
        for c_ in cal.split('+'):
            for (x, y), ch in cq[c_].items():
                if regle(x, y) and (c_, x, y) not in pris:
                    pris.add((c_, x, y)); img[y][x] = ch
    return [''.join(r) for r in img]


_D = {}


def dessin():
    if not _D:
        d = O.dessin()
        rep = OO.Repeint(materiaux(d['pal']), traits=TRAITS, amb=.16, rcap=4.0, sol=80, haut=6)
        ng, npal = rep.repeindre(OO.grilles_de_lignes(d), d['pal'])
        calques, rows = OO.lignes_de_grilles(ng, 64, 80)
        _D.update(rows=image_selon_pieces(calques), pal=npal, calques=calques)
    return dict(_D)
