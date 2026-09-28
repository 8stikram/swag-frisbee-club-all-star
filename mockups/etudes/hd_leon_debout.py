# -*- coding: utf-8 -*-
# LEON « DEBOUT » (29/09/2026), après sa retouche de la proposition A :
#   - SA tête (coupe « plus accurate », pas manga) et SON torse recentré,
#     gardés tels quels (hd_sources/leon-64x80-garde.json) ;
#   - « la position, c'est la même que Naruto : c'est pas un ninja » ->
#     debout, statique, bras le long du corps, mains nues (mitaines), la main
#     proche près de l'étui ;
#   - « les jambes du même sens, comme Jingle » -> droites et parallèles ;
#   - « les chaussures, pas le même style que Naruto » -> de vraies rangers :
#     tige montante, pointe arrondie, semelle épaisse.
# Lu par hd_leon.tous() (et donc par hd_persos.py pour l'éditeur).
import io, json, os, math

L, H = 64, 80
SOURCE = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'hd_sources', 'leon-64x80-garde.json')
EN_PLUS = {'P': '#dcdee2', 'M': '#fce4cc'}   # le reflet des sous-manches, la peau claire des doigts


def sa_retouche():
    o = json.load(io.open(SOURCE, encoding='utf-8'))['dessins']['leon:64x80:garde']
    cq = {}
    for c in o['calques']:
        g = [['.'] * L for _ in range(H)]
        for y, r in c['lignes'].items():
            for x, ch in enumerate(r):
                if ch != '.': g[int(y)][x] = ch
        cq[c['nom']] = g
    return cq, o['couleurs']


def plage(g, y, x0, motif):
    for i, ch in enumerate(motif):
        if ch != ' ': g[y][x0 + i] = ch


def rangee_de_jambe(g, y, x0, x1, proche):
    """Une rangée de jambe modelée : clair à gauche (la lumière), trait à droite."""
    w = x1 - x0 + 1
    for i in range(w):
        if i == 0: c = 'Z'
        elif i == w - 1: c = 'b'
        elif i == w - 2: c = 'a'
        elif i == w - 3: c = 'Z'
        elif i == 1 and proche: c = 'X'
        else: c = 'Y'
        g[y][x0 + i] = c


def jambes():
    g = [['.'] * L for _ in range(H)]
    plage(g, 48, 24, "ZXYYYYYYZXYYYYYYb")
    for y in range(49, 71):
        if y <= 58:
            rangee_de_jambe(g, y, 23, 31, True); rangee_de_jambe(g, y, 33, 40, False)
        else:
            rangee_de_jambe(g, y, 24, 30, True); rangee_de_jambe(g, y, 34, 39, False)
        if y <= 50: g[y][32] = 'Z'                       # l'entrejambe
    # l'ourlet, qui tombe sur la ranger
    for x in range(24, 31): g[70][x] = 'a'
    for x in range(34, 40): g[70][x] = 'a'
    # les genouillères
    for cx, cy, rx in ((27.0, 60.0, 3.4), (36.5, 60.0, 3.0)):
        for y in range(56, 64):
            for x in range(int(cx) - 4, int(cx) + 5):
                if g[y][x] != '.' and math.hypot((x + .5 - cx) / rx, (y + .5 - cy) / 2.5) <= 1:
                    d = math.hypot((x + .5 - cx + 1) / rx, (y + .5 - cy + 1) / 2.5)
                    g[y][x] = 'q' if d < .45 else 'r' if d < .85 else 't'
                    if y + .5 - cy > 1.6: g[y][x] = 'u'
    # l'étui de cuisse (la crosse dépasse en haut) et ses deux sangles
    etui = {50: (21, "ss"), 51: (20, "sts"), 52: (20, "tss"), 53: (19, "sqrs"), 54: (19, "qqrs"),
            55: (19, "qrrs"), 56: (19, "qrrt"), 57: (19, "rrst"), 58: (19, "rrst"), 59: (19, "rstt"),
            60: (19, "sttu"), 61: (20, "tuu")}
    for y, (x0, motif) in etui.items(): plage(g, y, x0, motif)
    for y in (53, 56):
        for x in range(23, 31): g[y][x] = 's'
        g[y][27] = 'i'; g[y][28] = 'j'
    return g


def pieds():
    g = [['.'] * L for _ in range(H)]
    # la ranger lointaine d'abord : la proche passe devant sa pointe
    loin = {71: (34, "sqrrst"), 72: (34, "srrrst"), 73: (34, "sqrrst"),
            74: (34, "srrrrrrst"), 75: (34, "srrrrrqqrst"), 76: (34, "srrrrrrrqrst"),
            77: (34, "tttttttttttu"), 78: (34, "vvvvvvvvvvvv")}
    # la proche s'arrête juste avant le talon de l'autre : deux rangers, pas un bloc
    proche = {71: (24, "sqqrrqt"), 72: (24, "srrrrst"), 73: (24, "srrrrqt"),
              74: (23, "srrrrrrrtu"), 75: (23, "srrrrrrqqtu"), 76: (23, "srrrrrrrqrtu"),
              77: (23, "tttttttttttu"), 78: (23, "vvvvvvvvvvvv")}
    for bloc in (loin, proche):
        for y, (x0, motif) in bloc.items(): plage(g, y, x0, motif)
    return g


def bras(sien):
    g = [['.'] * L for _ in range(H)]
    proche = {
        31: (18, "ZZZZ"), 32: (16, "ZXYYYZ"), 33: (15, "ZXYYYYZ"), 34: (15, "ZXYYYYa"), 35: (15, "aZZZZab"),
        36: (15, "kPQQRk"), 37: (15, "kPQQRk"), 38: (15, "kQQQRk"), 39: (14, "rqQQQRk"), 40: (14, "qqrQQRk"),
        41: (14, "rqrQQRk"), 42: (14, "srsQRRk"), 43: (15, "tkQQRk"), 44: (15, "kPQQRk"), 45: (15, "kQQQRk"),
        46: (15, "kQQRRk"), 47: (15, "rqqrrst"), 48: (15, "rqrrrst"), 49: (15, "srrrsst"),
        50: (16, "sNNJJs"), 51: (16, "JNNJKL"), 52: (16, "KJJKL"), 53: (17, "LKL"),
    }
    for y, (x0, motif) in proche.items(): plage(g, y, x0, motif)
    # le bras lointain : SON épaule à l'écusson, puis le bras qui descend,
    # visible à droite du gilet seulement
    for y in range(31, 37):
        for x in range(41, 47):
            if sien[y][x] != '.': g[y][x] = sien[y][x]
    loin = {
        37: (41, "aaaaab"), 38: (41, "QQQRk"), 39: (41, "QQQRk"), 40: (41, "QQRRqr"), 41: (41, "QQRqqs"),
        42: (41, "QRRrst"), 43: (41, "QQRRk"), 44: (41, "QQQRk"), 45: (41, "QQRRk"), 46: (41, "RQRRk"),
        47: (41, "rqrst"), 48: (41, "rrrst"), 49: (41, "srrst"), 50: (41, "JNNJK"), 51: (41, "KJJKL"), 52: (42, "KKL"),
    }
    for y, (x0, motif) in loin.items(): plage(g, y, x0, motif)
    return g


def torse(sien):
    g = [r[:] for r in sien]
    # sans la main sur la hanche, le flanc du gilet se voyait creusé : on le
    # redresse jusqu'à la colonne 23 en prolongeant chaque rangée
    for y in range(40, 46):
        x0 = next(x for x in range(L) if g[y][x] != '.')
        if x0 <= 23: continue
        bord, dedans = g[y][x0], g[y][x0 + 1]
        for x in range(24, x0 + 1): g[y][x] = dedans
        g[y][23] = bord
    return g


def assembler(calques, pal):
    img = [['.'] * L for _ in range(H)]
    for _, g in calques:
        for y in range(H):
            for x in range(L):
                if g[y][x] != '.': img[y][x] = g[y][x]
    rows = [''.join(r) for r in img]
    utilisees = set(''.join(rows)) - {'.'}
    assert not (utilisees - set(pal)), ('lettres sans couleur', utilisees - set(pal))
    return {'rows': rows, 'pal': {k: v for k, v in pal.items() if k in utilisees},
            'calques': [{'nom': n, 'dossier': '', 'lignes': {str(y): ''.join(r) for y, r in enumerate(g) if ''.join(r).strip('.')}}
                        for n, g in calques],
            'valide': False}


def debout():
    cq, pal = sa_retouche()
    pal = dict(pal, **EN_PLUS)
    return assembler([('Jambes', jambes()), ('Pieds', pieds()), ('Torse', torse(cq['Torse'])),
                      ('Bras', bras(cq['Bras'])), ('Tête', cq['Tête'])], pal)


def sa_version():
    cq, pal = sa_retouche()
    return assembler([(n, cq[n]) for n in ('Jambes', 'Pieds', 'Torse', 'Bras', 'Tête')], pal)
