# -*- coding: utf-8 -*-
# TEST D'OMBRES (19/12/2026) · LEON, version C « améliorée » : SA tête et SON
# torse retouchés restent (avec les ombres repeintes de la version B), mais
# les JAMBES et les PIEDS, faibles, sont redessinés en formes avec la lumière
# de la forme ultime :
#   - des cuisses qui ont du volume (cylindres à glissement de teinte), le bas
#     du gilet qui jette son ombre sur le bassin, des genouillères rondes
#     sanglées, l'étui de cuisse avec sa crosse et ses deux sangles à boucle,
#     une poche cargo sur la cuisse lointaine ;
#   - de vraies rangers d'intervention : tige haute rembourrée, lacets, pointe
#     arrondie renforcée, semelle épaisse à crampons, le pantalon qui retombe
#     dessus.
# Les pièces et animations restent celles de hd_anim_leon.py (les jambes
# gardent leurs places : hanches, genoux, chevilles, et la frontière entre
# jambe proche et lointaine).
# Aperçu seulement : pas d'export, la fiche d'origine n'est pas touchée.
import math
from hd_anim_leon import *               # pièces, poses, animations : les siennes
import hd_anim_leon_ombres_b as BB
import hd_ombres_outils as OO
from hd_ombres_outils import sphere, cylindre, metal, relief, plus, lin, ovale, fuseau, reflet
from hd_formes import Dessin, rendre

CLE = 'leon_ombres_c:64x80:debout'
NOM_JS, SORTIE = 'LEON_OMBRES_C_HD', 'leon_ombres_c-hd-anim.donnees.js'
K = .75                                    # pixels du 64x80 -> unités du dessin (48 x 60)
S = 1 / K

RAMPES = {
    'bleu': ['#10163a', '#1c2656', '#2a3a74', '#38508f', '#4e6aac', '#7490cc'],
    'noir': ['#0a0a10', '#16161e', '#262630', '#3a3a48', '#565666', '#8a8a9c'],
    'acier': ['#3a3e4c', '#7a8092', '#c4c8d4', '#ffffff'],
}
FAM = {}
for nom, base, sep in (('jl', 'bleu', True), ('jp', 'bleu', True), ('bassin', 'bleu', True), ('poche', 'bleu', True),
                       ('genl', 'noir', True), ('genp', 'noir', True), ('etui', 'noir', True), ('sangle', 'noir', True),
                       ('botl', 'noir', True), ('botp', 'noir', True), ('semelle', 'noir', True),
                       ('acier', 'acier', False)):
    FAM[nom] = (RAMPES[base], nom, sep)
KIT = OO.Kit(S, FAM)
MAT, c = KIT.MAT, KIT.c


def peint(nom, lum, **k):
    k.setdefault('trame', 4.0)
    return KIT.peint(nom, lum, **k)


def U(pts): return [(x * K, y * K) for x, y in pts]
def u(p): return (p[0] * K, p[1] * K)


def ombre_gilet(f):
    """Le bas du gilet jette son ombre sur le haut des cuisses."""
    return lambda a, b: f(a, b) - .3 * math.exp(-((b / K - 49.0) / 1.6) ** 2)


def jambe(D, hanche, genou, cheville, ws, nom, ng):
    """Une jambe de pantalon droite et pleine : un cylindre net (bandes
    franches, peu de trame), clair côté lumière, la genouillère sanglée."""
    for a, b, w0, w1 in ((hanche, genou, ws[0], ws[1]), (genou, cheville, ws[1], ws[2])):
        A, B_ = u(a), u(b)
        P = fuseau([(A[0], A[1], w0 * K), (B_[0], B_[1], w1 * K)])
        D.poly(P, peint(nom, ombre_gilet(plus(cylindre(A, B_, w0 * K / 2, .16, .8, .25, 10),
                                              lin(0, .003, 0, A[0], A[1]))), trame=9.0))
    gx, gy = genou
    G = ovale(gx * K, gy * K, (ws[1] / 2 + .2) * K, 2.0 * K)
    D.poly(G, peint(ng, plus(sphere(gx * K - .6, gy * K - .7, (ws[1] / 2 + .2) * K, 2.2 * K, .14, .8, .55, 8), d=.14),
                    trame=9.0))
    D.rect((gx - ws[1] / 2) * K, (gy + 1.6) * K, (gx + ws[1] / 2) * K, (gy + 2.4) * K, c(ng, 1))


def ranger(D, x, nom, pointe):
    """Une ranger d'intervention, posée pixel par pixel : tige, col rembourré,
    lacets, pied qui s'allonge en pointe ronde renforcée, semelle à crampons."""
    def R(x0, y0, x1, y1, k): D.rect(x0 * K, y0 * K, x1 * K, y1 * K, c(nom, k))
    Tg = U([(x, 70.0), (x + 8.0, 70.0), (x + 8.0, 74.6), (x, 74.6)])
    D.poly(Tg, peint(nom, cylindre(u((x + 4, 70)), u((x + 4, 75)), 4.0 * K, .12, .72, .4, 8), trame=9.0))
    Pd = U([(x, 74.4), (x + 8.2, 74.4), (pointe - 2.6, 74.8), (pointe - .8, 75.6), (pointe, 76.8), (pointe, 77.6),
            (x, 77.6)])
    D.poly(Pd, peint(nom, sphere((pointe - 3.0) * K, 75.0 * K, 6.0 * K, 2.6 * K, .1, .8, .45, 10), trame=9.0))
    R(x - .2, 69.4, x + 8.2, 70.8, 3)                  # le col rembourré
    R(x - .2, 69.4, x + 8.2, 70.0, 4)
    for xx, yy in ((x + 6.0, 71.4), (x + 6.8, 72.6), (x + 6.0, 73.8)):
        R(xx, yy, xx + 1.0, yy + .8, 4)               # les lacets
    R(pointe - 3.0, 75.2, pointe - 1.6, 76.0, 5)       # l'éclat de la pointe
    R(x + 8.0, 74.4, pointe - 2.6, 75.0, 1)            # la couture de la tige sur le pied
    D.rect((x - .4) * K, 77.6 * K, (pointe + .4) * K, 79.0 * K, c('semelle', 1))
    D.rect((x - .4) * K, 77.6 * K, (pointe + .4) * K, 78.2 * K, c('semelle', 3))
    for xx in range(int(x), int(pointe), 2):
        D.rect(xx * K, 78.4 * K, (xx + 1) * K, 79.0 * K, c('semelle', 0))


def jambes_pieds():
    D = Dessin(MAT)
    D.calque('Jambes', 'Jambes')
    # le bassin (sous le ceinturon)
    Bs = U([(23.4, 47.6), (40.8, 47.6), (40.6, 51.4), (23.6, 51.4)])
    D.poly(Bs, peint('bassin', ombre_gilet(plus(cylindre(u((32, 47)), u((32, 52)), 8.8 * K, .14, .7), lin(0, 0, 0)))))
    jambe(D, (36.6, 49.4), (36.6, 60.0), (36.6, 70.4), (8.0, 7.2, 6.8), 'jl', 'genl')
    jambe(D, (27.4, 49.4), (27.0, 60.0), (27.0, 70.4), (8.8, 7.6, 7.2), 'jp', 'genp')
    # l'étui de cuisse : la crosse qui dépasse, l'étui, deux sangles à boucle
    Et = U([(19.4, 51.2), (23.4, 50.8), (23.6, 61.0), (21.0, 61.8), (19.0, 58.0)])
    D.poly(Et, peint('etui', plus(cylindre(u((21.2, 51)), u((21.2, 61.5)), 2.2 * K, .1, .7, .4, 8), relief(Et, .6, 0, .25))))
    Cr = U([(20.4, 48.4), (23.0, 48.6), (23.2, 51.4), (20.2, 51.6)])
    D.poly(Cr, peint('etui', relief(Cr, .6, .3, .45), lo=1))
    for y in (53.0, 56.4):
        Sg = U([(19.0, y), (31.6, y - .2), (31.6, y + 1.2), (19.2, y + 1.4)])
        D.poly(Sg, peint('sangle', plus(lin(0, -.15, .35, 0, y * K), relief(Sg, .4, 0, .3))))
        D.rect(26.4 * K, y * K, 28.2 * K, (y + 1.3) * K, c('acier', 1))
        D.rect(26.6 * K, y * K, 27.4 * K, (y + .6) * K, c('acier', 2))
    D.calque('Pieds', 'Pieds')
    ranger(D, 34.0, 'botl', 45.2)
    ranger(D, 23.0, 'botp', 33.2)
    return rendre(D, ['Jambes', 'Pieds'], L=64, H=80)


_D = {}


def dessin():
    if not _D:
        d = BB.dessin()
        r = jambes_pieds()
        pal = dict(d['pal'])
        lettre_de = {h.lower(): l for l, h in pal.items()}
        pool = [ch for ch in OO._POOL if ch not in pal]
        neuf = {}
        for l, h in r['pal'].items():
            h = h.lower()
            if h not in lettre_de:
                ch = pool.pop(0); pal[ch] = h; lettre_de[h] = ch
            neuf[l] = lettre_de[h]
        grilles = dict((n, g) for n, g in OO.grilles_de_rendu(r))
        sorties = []
        for nom, g in OO.grilles_de_lignes(d):
            if nom in grilles:
                g = {p: neuf[l] for p, l in grilles[nom].items()}
            sorties.append((nom, g))
        # la palette tient en 60 couleurs ; la tête (protégée) garde tous ses tons
        import hd_anim_leon as LO
        d0 = LO.dessin()
        sorties = OO.budget_palette(sorties, pal, 60, OO.grilles_de_lignes(d0), d0['pal'], OO.PROTEGES)
        for a in OO.controle_tons(OO.grilles_de_lignes(d0), d0['pal'], sorties, pal):
            print('ATTENTION (Léon C) :', a)
        calques, rows = OO.lignes_de_grilles(sorties, 64, 80)
        rows = BB.image_selon_pieces(calques)
        utilisees = set(''.join(rows)) | {ch for cq in calques for r_ in cq['lignes'].values() for ch in r_}
        _D.update(rows=rows, pal={l: h for l, h in pal.items() if l in utilisees}, calques=calques)
    return dict(_D)


_OUTS = {m['out'].lower() for m in MAT.values() if m.get('separe', True)}
CONTOURS = set(CONTOURS) | {l for l, h in dessin()['pal'].items() if h.lower() in _OUTS}
