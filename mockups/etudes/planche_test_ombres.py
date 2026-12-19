# -*- coding: utf-8 -*-
# La planche du TEST D'OMBRES (19/12/2026) : pour Leon, le capitaine (forme
# normale) et le lapin crétin, côte à côte au repos (×5) :
#   actuel | A auto (le passage doux sur les bords d'ombre) | B repeint | C amélioré
# puis deux images de marche de B et de C (×3).
#   python planche_test_ombres.py  -> apercus_test_ombres.png
import os, sys, io
from PIL import Image, ImageDraw
ICI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, ICI)
os.chdir(ICI)
import hd_anim as A
from planche_ch9_remingo import police, FOND, ENCRE, GRIS

AUTO = r'C:\Users\Nono\AppData\Local\Temp\claude\s\905048556115\scratchpad\ombres\test_ombres.py'
_src = io.open(AUTO, encoding='utf-8').read()
_ns = {}
exec(compile(_src[:_src.index('out = []')], AUTO, 'exec'), _ns)     # degrader(), sans la boucle du script
degrader = _ns['degrader']


def hx(h): h = h.lstrip('#'); return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def img(rows, pal):
    col = {k: (hx(v) if isinstance(v, str) else v) for k, v in pal.items()}
    H, W = len(rows), len(rows[0])
    im = Image.new('RGBA', (W, H), (0, 0, 0, 0)); px = im.load()
    for y, r in enumerate(rows):
        for x, ch in enumerate(r):
            if ch != '.' and ch in col: px[x, y] = col[ch] + (255,)
    return im


def repos(nom, auto=False):
    A.utiliser(nom)
    cq, pal, rows = A.charger()
    if auto:
        r2, col = degrader(rows, pal, set(getattr(A.P, 'CONTOURS', '')))
        return img(r2, col)
    return img(rows, pal)


def marche(nom, ts=(.25, .75)):
    A.utiliser(nom)
    _, pal, _ = A.rig()
    ims = [img(A.image_b('course', A.P.ANIMS['course'], t), pal) for t in ts]
    bb = None
    for im in ims:
        b = im.getbbox()
        bb = b if bb is None else (min(bb[0], b[0]), min(bb[1], b[1]), max(bb[2], b[2]), max(bb[3], b[3]))
    return [im.crop(bb) for im in ims]


def grand(im, k): return im.resize((im.width * k, im.height * k), Image.NEAREST)


PERSOS = [
    ('Leon (64 × 80)', 'leon', 'pieds et jambes faibles -> C : jambes pleines, genouillères, rangers à semelle'),
    ('le capitaine, forme normale (96 × 120)', 'dark_ganondara_h',
     'chapeau mal posé -> B et C : enfoncé jusqu\'aux sourcils, penché vers l\'avant'),
    ('le lapin crétin (64 × 80)', 'lapin', 'tout blanc -> ombres froides bleu-gris en dégradé, le blanc domine'),
]
COLS = ['actuel', 'A · auto (bords adoucis)', 'B · ombres repeintes', 'C · amélioré']
Z, ZM, MARGE = 5, 3, 30

blocs = []
for titre, id_, note in PERSOS:
    vues = [repos(id_), repos(id_, True), repos(id_ + '_ombres_b'), repos(id_ + '_ombres_c')]
    mb, mc = marche(id_ + '_ombres_b'), marche(id_ + '_ombres_c')
    blocs.append((titre, note, vues, mb, mc))

W = 0
for _, _, vues, mb, mc in blocs:
    w = sum(v.width * Z + MARGE for v in vues) + 40 + sum(m.width * ZM + 12 for m in mb + mc) + 40
    W = max(W, w)
H = 110 + sum(max(v.height for v in vues) * Z + 120 for _, _, vues, _, _ in blocs)
out = Image.new('RGB', (W + 40, H), FOND)
d = ImageDraw.Draw(out)
d.text((24, 16), 'Test d\'ombres : actuel | A auto | B ombres repeintes | C amélioré (au repos ×5, marche ×3)',
       font=police(30), fill=ENCRE)
d.text((24, 58), 'lumière en haut à gauche ; rampes de 5 à 7 tons à glissement de teinte (ombres vers le bleu-violet, '
       'lumières vers le jaune) ; trame seulement en bande étroite ; ombre portée ; contour adouci côté lumière.',
       font=police(17, False), fill=GRIS)
y = 110
for titre, note, vues, mb, mc in blocs:
    hmax = max(v.height for v in vues) * Z
    d.text((24, y), titre, font=police(24), fill=(255, 200, 90))
    d.text((24 + 14 * len(titre) + 40, y + 6), note, font=police(17, False), fill=GRIS)
    x = 24
    for lab, v in zip(COLS, vues):
        g = grand(v, Z)
        out.paste(g, (x, y + 40 + hmax - g.height), g)
        d.text((x, y + 48 + hmax), lab, font=police(17, False), fill=ENCRE)
        x += g.width + MARGE
    x += 40
    for lab, ms in (('B · marche', mb), ('C · marche', mc)):
        d.text((x, y + 48 + hmax), lab, font=police(17, False), fill=ENCRE)
        for m in ms:
            g = grand(m, ZM)
            out.paste(g, (x, y + 40 + hmax - g.height), g)
            x += g.width + 12
        x += 20
    y += hmax + 120
chemin = os.path.join(ICI, 'apercus_test_ombres.png')
out.save(chemin)
print('planche :', chemin, out.size)
