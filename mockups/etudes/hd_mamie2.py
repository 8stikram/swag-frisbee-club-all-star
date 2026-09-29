# -*- coding: utf-8 -*-
# MAMIE TRAYETTE, chara-design HD — v2, À PARTIR DE ZÉRO (29/09/2026).
#
# Ses retours sur la v1 (tirée du corps de Leon) : « on dirait une armure, ça
# fait pas treillis ; les lunettes n'ont pas de branches ; retire l'arme dans
# son dos ; elle a trop de muscles, elle doit être VIEILLE ; mets-lui une
# canne, elle se penche en s'appuyant dessus ; tu t'inspires trop de Naruto :
# deux archétypes d'humains méga différents ».
#
# Donc un corps à elle, dessiné en formes (moteur hd_design, style de contour
# « façon Jingle » comme le reste du roster) :
#   - petite, le dos rond (bosse), la tête qui avance, les genoux fléchis ;
#   - bras maigres, manches roulées aux coudes ; une main sur le pommeau de la
#     canne devant elle, l'autre dans le creux du dos ;
#   - treillis TROP GRAND : veste qui flotte, poches à rabat et boutons,
#     pantalon large rentré dans les rangers ; camouflage en taches ;
#   - bonnet de laine à revers, boucles blanches, lunettes à branches, joues
#     qui tombent, nez marqué, bouche pincée, rides ; bandana rouge au cou.
# Repère : 48 x 60 unités (x vers la droite, y vers le bas), le sol en y = 60.
import math
from hd_design import Dessin


def ton(hi, base, shade, deep, out, **k):
    d = {'hi': hi, 'base': base, 'shade': shade, 'deep': deep, 'out': out}; d.update(k); return d


OLIVE = ('#94a262', '#66753e', '#4c582c', '#353e1f', '#1c2210')
BRUN = ('#94704a', '#7a5a36', '#5d4428', '#42301c', '#221a0e')
NOIR = ('#44432e', '#2e2e1f', '#222316', '#17180f', '#0b0c07')
MAT = {
    # la veste de treillis (une famille : pas de trait entre ses taches)
    'veste':  ton(*OLIVE, groupe='veste'), 'vesteB': ton(*BRUN, groupe='veste'), 'vesteK': ton(*NOIR, groupe='veste'),
    'poche':  ton(*OLIVE, seuils=(.3, .62, .86), groupe='poche'),
    'bouton': ton('#6a6040', '#4a4430', '#3a3524', '#2a2618', '#15130c', separe=False),
    'manche': ton(*OLIVE, groupe='manche'), 'mancheB': ton(*BRUN, groupe='manche'), 'mancheK': ton(*NOIR, groupe='manche'),
    'manche2': ton(*OLIVE, groupe='manche2'), 'manche2B': ton(*BRUN, groupe='manche2'), 'manche2K': ton(*NOIR, groupe='manche2'),
    'revers': ton('#a8b378', '#7c8a52', '#5e6a3a', '#434d28', '#232a14', groupe='revers'),
    'pant':   ton(*OLIVE, groupe='pantalon'), 'pantB': ton(*BRUN, groupe='pantalon'), 'pantK': ton(*NOIR, groupe='pantalon'),
    'pant2':  ton(*OLIVE, groupe='pantalon2'), 'pant2B': ton(*BRUN, groupe='pantalon2'), 'pant2K': ton(*NOIR, groupe='pantalon2'),
    'peau':   ton('#fbe2cc', '#efc3a0', '#d49f7c', '#a8745a', '#5a3424', seuils=(.28, .62, .88), groupe='peau'),
    'main':   ton('#fbe2cc', '#efc3a0', '#d49f7c', '#a8745a', '#5a3424', seuils=(.3, .66, .9), groupe='main'),
    'main2':  ton('#fbe2cc', '#efc3a0', '#d49f7c', '#a8745a', '#5a3424', seuils=(.3, .66, .9), groupe='main2'),
    'cheveux': ton('#ffffff', '#e8eaf0', '#c6cad4', '#9ca1ad', '#5e626e', seuils=(.3, .62, .86), groupe='cheveux'),
    'bonnet': ton('#8aa66e', '#648250', '#4b653a', '#35492b', '#1a2615', seuils=(.26, .58, .84), groupe='bonnet'),
    'revBonnet': ton('#8aa66e', '#648250', '#4b653a', '#35492b', '#1a2615', seuils=(.2, .5, .8), groupe='revBonnet'),
    'lunette': ton('#5a524c', '#3a3430', '#3a3430', '#2a2420', '#2a2420', separe=False),
    'oeil':   ton('#20242c', '#20242c', '#20242c', '#20242c', '#20242c', separe=False),
    'bandana': ton('#ea6a64', '#c83c3c', '#942a2c', '#661a1c', '#340a0c', groupe='bandana'),
    'ranger': ton('#aea06a', '#8a7e50', '#6a603c', '#4a432a', '#231f13', seuils=(.26, .6, .86), groupe='ranger'),
    'ranger2': ton('#aea06a', '#8a7e50', '#6a603c', '#4a432a', '#231f13', seuils=(.26, .6, .86), groupe='ranger2'),
    'semelle': ton('#3a3528', '#2a261c', '#211e16', '#18160f', '#0c0b07', separe=False),
    'canne':  ton('#c08650', '#955f30', '#734624', '#522f16', '#281508', seuils=(.3, .66, .9), groupe='canne'),
    'embout': ton('#3a3a3e', '#2a2a2e', '#1e1e22', '#141416', '#08080a', groupe='canne'),
}

# Le camouflage : des taches fixes (brun, noir), le vert domine.
TACHES = [
    (19.5, 33.0, 1.6, 1.0, .5, 'B'), (23.5, 36.5, 1.8, 1.0, -.3, 'K'), (27.8, 38.8, 1.7, .9, .2, 'B'),
    (21.0, 41.5, 1.9, 1.0, -.2, 'B'), (29.8, 42.5, 1.4, .8, .6, 'K'), (25.0, 43.8, 1.5, .8, 0, 'K'),
    (18.2, 38.0, 1.2, .8, .9, 'K'), (30.8, 34.2, 1.3, .8, -.5, 'B'), (24.5, 31.0, 1.2, .7, .3, 'K'),
    (16.8, 34.2, 1.1, .8, 1.2, 'B'), (15.6, 37.6, 1.0, .7, .4, 'K'), (33.2, 33.6, 1.0, .7, -.8, 'K'),
    (21.4, 47.0, 1.5, .9, .7, 'B'), (27.6, 48.5, 1.6, .9, -.4, 'K'), (22.2, 52.0, 1.3, .8, .2, 'K'),
    (29.8, 52.8, 1.4, .8, .9, 'B'), (20.6, 54.8, 1.0, .7, 0, 'B'), (28.2, 55.2, 1.1, .7, .5, 'K'),
    (25.2, 46.5, 1.2, .7, 1.1, 'B'),
]


def camo(base):
    """La matière de treillis `base`, avec ses taches (B brun, K noir)."""
    def m(x, y):
        for cx, cy, rx, ry, a, t in TACHES:
            dx, dy = x - cx, y - cy
            u = dx * math.cos(a) + dy * math.sin(a); v = -dx * math.sin(a) + dy * math.cos(a)
            if (u / rx) ** 2 + (v / ry) ** 2 <= 1: return base + t
        return base
    return m


def dessin():
    D = Dessin(MAT)

    # ---- 1. la canne, devant elle (dessinée tôt : la main passe par-dessus)
    D.calque('Canne', 'Canne')
    D.trait([(36.7, 38.6), (37.4, 49), (38.1, 59.2)], 1.1, 'canne')
    D.trait([(33.6, 38.5), (34.1, 37.0), (35.4, 36.4), (36.6, 37.1), (36.8, 38.6)], 1.0, 'canne')
    D.rect(37.4, 58.6, 38.9, 59.9, 'embout')

    # ---- 2. les jambes : pantalon large, genoux fléchis, rentré dans les rangers
    D.calque('Jambe arrière', 'Jambes')
    D.poly([(18.8, 44.5), (23.8, 44.8), (24.4, 50.0), (23.4, 55.6), (19.2, 55.8), (18.6, 50.4)], camo('pant'))
    D.calque('Jambe avant', 'Jambes')
    D.poly([(24.2, 44.6), (30.4, 44.6), (31.2, 49.8), (30.6, 55.8), (26.2, 56.0), (25.4, 50.2)], camo('pant2'))
    # une poche cargo sur la cuisse avant
    D.poly([(27.0, 47.8), (30.4, 47.6), (30.6, 51.0), (27.2, 51.2)], 'pant2:shade')
    D.trait([(26.9, 47.8), (30.5, 47.6)], .5, 'pant2:deep')

    # ---- 3. les rangers, pointe vers l'avant
    D.calque('Ranger arrière', 'Pieds')
    D.poly([(18.9, 55.0), (23.5, 55.0), (23.8, 57.2), (25.6, 58.0), (25.8, 59.3), (18.4, 59.3)], 'ranger')
    D.rect(18.3, 59.0, 26.0, 59.9, 'semelle')
    D.calque('Ranger avant', 'Pieds')
    D.poly([(26.0, 55.4), (30.6, 55.4), (30.9, 57.4), (32.8, 58.1), (33.0, 59.4), (25.6, 59.4)], 'ranger2')
    D.rect(25.5, 59.1, 33.2, 59.95, 'semelle')

    # ---- 4. la veste de treillis : trop grande, le dos rond en bosse, le
    #         buste qui plonge vers l'avant, le bas qui s'évase
    D.calque('Veste', 'Torse')
    D.poly([(16.4, 34.4), (17.4, 31.2), (19.6, 29.6), (23.4, 29.4), (27.6, 30.2), (31.0, 31.6), (32.8, 34.6),
            (33.0, 39.6), (32.4, 44.2), (31.2, 46.2), (18.4, 46.4), (16.4, 42.8), (15.8, 38.4)], camo('veste'))
    # le rabat du col, ouvert
    D.poly([(26.2, 30.2), (27.8, 33.6), (29.0, 31.0)], 'revers')
    D.poly([(30.0, 30.8), (30.6, 34.0), (32.2, 32.2)], 'revers')
    # deux poches de poitrine à rabat, et leurs boutons
    D.calque('Poches', 'Torse')
    D.poly([(27.0, 34.6), (30.4, 34.4), (30.6, 37.6), (27.2, 37.8)], 'poche')
    D.poly([(26.8, 34.4), (30.6, 34.2), (30.6, 35.4), (26.9, 35.6)], 'poche:deep')
    D.ellipse(28.7, 35.6, .45, .45, 'bouton')
    D.poly([(27.2, 39.8), (31.4, 39.6), (31.6, 43.4), (27.4, 43.6)], 'poche')
    D.poly([(27.0, 39.6), (31.6, 39.4), (31.6, 40.6), (27.1, 40.8)], 'poche:deep')
    D.ellipse(29.4, 40.8, .45, .45, 'bouton')
    for y in (36.6, 39.2, 41.8):
        D.ellipse(32.3 - (y - 35) * .06, y, .4, .4, 'bouton')

    # ---- 5. le bandana rouge, noué au cou
    D.calque('Bandana', 'Torse')
    D.poly([(27.0, 30.0), (31.8, 30.4), (29.6, 33.2)], 'bandana')
    D.ellipse(29.2, 30.4, 1.0, .7, 'bandana')

    # ---- 6. la tête, qui avance et descend au bout du dos voûté
    def T(x, y): return x + 1.9, y + 2.2
    def ell(cx, cy, rx, ry, m): x, y = T(cx, cy); D.ellipse(x, y, rx, ry, m)
    def tr(pts, e, m): D.trait([T(*p) for p in pts], e, m)
    def pl(pts, m): D.poly([T(*p) for p in pts], m)
    def anneau(cx, cy, rx, ry, e, m):
        tr([(cx + rx * math.cos(a / 12 * 2 * math.pi), cy + ry * math.sin(a / 12 * 2 * math.pi)) for a in range(13)], e, m)
    D.calque('Cheveux derrière', 'Tête')
    for cx, cy, r in ((22.4, 21.6, 3.0), (21.6, 24.8, 2.7), (23.2, 27.2, 2.2)):
        ell(cx, cy, r, r * .95, 'cheveux')
    D.calque('Visage', 'Tête')
    ell(28.8, 22.6, 5.0, 5.7, 'peau')
    ell(29.6, 26.2, 3.8, 2.4, 'peau')                      # les joues qui tombent
    ell(34.0, 24.0, 1.0, 1.3, 'peau')                      # le nez, marqué
    ell(24.6, 23.4, 1.1, 1.5, 'peau')                      # l'oreille
    D.calque('Boucles', 'Tête')
    # (côté lointain, le visage est devant : juste une mèche à la tempe)
    for cx, cy, r in ((23.0, 19.6, 1.8), (22.4, 22.0, 1.6), (22.8, 24.4, 1.4), (33.2, 19.4, .9)):
        ell(cx, cy, r, r, 'cheveux')
    D.calque('Bonnet', 'Tête')
    pl([(22.0, 18.2), (22.6, 14.6), (25.0, 12.2), (28.6, 11.4), (32.0, 12.4), (34.4, 14.8), (35.2, 18.0)], 'bonnet')
    for x in (24.4, 26.4, 28.4, 30.4, 32.4):                # les côtes du tricot
        tr([(x, 13.4 if 25 < x < 32 else 14.6), (x + .3, 17.2)], .35, 'bonnet:shade')
    pl([(21.2, 17.4), (35.6, 17.0), (35.8, 19.4), (21.2, 19.8)], 'revBonnet')
    # Les lunettes et les yeux, au pixel (trop petits pour des formes) : deux
    # verres, le pont, la BRANCHE jusqu'à l'oreille ; derrière, de petits yeux
    # plissés et les sourcils blancs.
    D.calque('Lunettes', 'Tête')
    D.motif(64, 34, 30, [
        "   hhhh hhhh",
        "   LLLL LLLL",
        "LLLLwoLLLwoL",
        "   LLLL LLLL",
    ], {'L': 'lunette:base', 'h': 'cheveux:hi', 'w': 'peau:hi', 'o': 'oeil:base'}, sur=('peau', 'cheveux'))
    tr([(30.2, 26.9), (32.4, 26.6)], .4, 'peau:out')       # la bouche pincée
    tr([(31.2, 24.6), (30.6, 26.0)], .3, 'peau:deep')      # le sillon
    tr([(34.0, 22.4), (34.7, 22.1)], .3, 'peau:deep')      # la patte d'oie

    # ---- 7. le bras proche, dans le creux du dos ; le lointain sur la canne
    D.calque('Bras proche', 'Bras')
    D.trait([(19.4, 30.6), (16.2, 35.4)], 2.6, camo('manche'))          # manche flottante jusqu'au coude
    D.trait([(16.0, 35.2), (16.2, 36.6)], 2.8, 'revers')                # le revers roulé
    D.trait([(16.4, 37.0), (18.2, 40.2)], 1.2, 'main')                  # l'avant-bras, maigre
    D.ellipse(18.6, 40.8, 1.1, .9, 'main')                              # la main, posée sur les reins
    D.calque('Bras lointain', 'Bras')
    D.trait([(30.4, 30.4), (33.4, 34.6)], 2.4, camo('manche2'))
    D.trait([(33.3, 34.3), (33.8, 35.6)], 2.6, 'revers')
    D.trait([(33.9, 36.0), (35.2, 37.4)], 1.1, 'main2')
    D.ellipse(35.6, 37.8, 1.3, 1.0, 'main2')                            # le poing sur le pommeau

    return D


PARTIES = ['Canne', 'Jambes', 'Pieds', 'Torse', 'Bras', 'Tête']


def rendu(L=64, H=80):
    D = dessin()
    G = D.rendre(L, H, contour='jingle', interdites=L // 16)
    rows, pal = D.lignes(G)
    calques, carte = D.calques(G, PARTIES)
    return {'rows': rows, 'pal': pal, 'calques': calques, 'carte': carte}


if __name__ == '__main__':
    d = rendu()
    print(len(d['pal']), 'couleurs')
