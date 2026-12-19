# -*- coding: utf-8 -*-
# La planche v2 du TEST D'OMBRES (19/12/2026), les retouches demandées :
#   1. le capitaine C : au repos (×5), marche, lancer et dash (×3) — la
#      crinière est pleine derrière lui (CAPES), le col violet est retiré ;
#   2. sa crinière B et C côte à côte (×5) ;
#   3. la tête de Léon (×8) : actuel | A auto | C avant (le repeint touchait
#      le visage) | C corrigé (visage protégé, seulement les bords adoucis).
#   python planche_test_ombres_v2.py  -> apercus_test_ombres_v2.png
import os, sys
from PIL import Image, ImageDraw
ICI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, ICI)
os.chdir(ICI)
import hd_anim as A
import hd_ombres_outils as OO
from planche_ch9_remingo import police, FOND, ENCRE, GRIS
import io

# les outils de la planche v1 (sans l'importer : elle se régénérerait)
AUTO = r'C:\Users\Nono\AppData\Local\Temp\claude\s\905048556115\scratchpad\ombres\test_ombres.py'
_src = io.open(AUTO, encoding='utf-8').read()
_ns = {}
exec(compile(_src[:_src.index('out = []')], AUTO, 'exec'), _ns)     # degrader() de la version A
degrader = _ns['degrader']


def hx(h): h = h.lstrip('#'); return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def img(rows, pal):
    col = {k: (hx(v) if isinstance(v, str) else v) for k, v in pal.items()}
    im = Image.new('RGBA', (len(rows[0]), len(rows)), (0, 0, 0, 0)); px = im.load()
    for y, r in enumerate(rows):
        for x, ch in enumerate(r):
            if ch != '.' and ch in col: px[x, y] = col[ch] + (255,)
    return im


def repos(nom):
    A.utiliser(nom)
    cq, pal, rows = A.charger()
    return img(rows, pal)


def grand(im, k): return im.resize((im.width * k, im.height * k), Image.NEAREST)


def images(nom, quoi):
    A.utiliser(nom)
    _, pal, _ = A.rig()
    ims = [img(A.image_b(a, A.P.ANIMS[a], t), pal) for a, t in quoi]
    bb = None
    for im in ims:
        b = im.getbbox()
        bb = b if bb is None else (min(bb[0], b[0]), min(bb[1], b[1]), max(bb[2], b[2]), max(bb[3], b[3]))
    return [im.crop(bb) for im in ims]


def leon_c_avant():
    """Léon C tel qu'il était : le repeint SANS la règle de protection."""
    import hd_anim_leon_ombres_b as LB, hd_anim_leon as O
    d = O.dessin()
    rep = OO.Repeint(LB.materiaux(d['pal']), traits=LB.TRAITS, amb=.16, rcap=4.0, sol=80, haut=6,
                     proteger=(), petits=0)
    ng, npal = rep.repeindre(OO.grilles_de_lignes(d), d['pal'])
    calques, _ = OO.lignes_de_grilles(ng, 64, 80)
    return img(LB.image_selon_pieces(calques), npal)


TETE_LEON = (12, 4, 50, 34)          # x0, y0, x1, y1 dans le 64×80
CRIN = (0, 0, 56, 106)               # la crinière et le visage, dans le 96×120

out = Image.new('RGB', (2400, 2330), FOND)
d = ImageDraw.Draw(out)
d.text((24, 16), 'Test d\'ombres v2 : capitaine C (crinière pleine, col violet retiré) · tête de Léon protégée',
       font=police(30), fill=ENCRE)

# 1. le capitaine C
y = 80
d.text((24, y), 'le capitaine C : repos ×5 · marche, lancer, dash ×3 (crinière remplie derrière lui, sans trou)',
       font=police(22), fill=(255, 200, 90))
rc = repos('dark_ganondara_h_ombres_c')
rc = rc.crop(rc.getbbox())
g = grand(rc, 5)
out.paste(g, (24, y + 40), g)
x, base = 24 + g.width + 50, y + 40 + g.height
for lab, quoi in (('marche', [('course', .25), ('course', .75)]), ('lancer', [('lancer', .5)]),
                  ('dash', [('dash', .3), ('dash', .6)])):
    ims = images('dark_ganondara_h_ombres_c', quoi)
    d.text((x, base + 8), lab, font=police(17, False), fill=ENCRE)
    for m in ims:
        gm = grand(m, 3)
        out.paste(gm, (x, base - gm.height), gm)
        x += gm.width + 14
    x += 30
y = base + 60

# 2. la crinière B | C
d.text((24, y), 'la crinière ×5 : B | C refaite (grosses mèches qui se chevauchent, bleu nuit -> bleu acier, lustre)',
       font=police(22), fill=(255, 200, 90))
x = 24
for lab, nom in (('B', 'dark_ganondara_h_ombres_b'), ('C', 'dark_ganondara_h_ombres_c')):
    gc = grand(repos(nom).crop(CRIN), 5)
    out.paste(gc, (x, y + 40), gc)
    d.text((x, y + 48 + gc.height), lab, font=police(17, False), fill=ENCRE)
    x += gc.width + 40
y += 40 + 106 * 5 + 50

# 3. la tête de Léon
d.text((24, y), 'Léon, tête ×8 : actuel | A auto | C avant (repeint sur le visage) | C corrigé (visage protégé)',
       font=police(22), fill=(255, 200, 90))
A.utiliser('leon')
cq, pal, rows = A.charger()
r2, col = degrader(rows, pal, set(getattr(A.P, 'CONTOURS', '')))
vues = [('actuel', img(rows, pal)), ('A · auto', img(r2, col)), ('C avant', leon_c_avant()),
        ('C corrigé', repos('leon_ombres_c'))]
x = 24
for lab, v in vues:
    gv = grand(v.crop(TETE_LEON), 8)
    out.paste(gv, (x, y + 40), gv)
    d.text((x, y + 48 + gv.height), lab, font=police(17, False), fill=ENCRE)
    x += gv.width + 30
y += 40 + 30 * 8 + 50
out = out.crop((0, 0, out.width, y))
chemin = os.path.join(ICI, 'apercus_test_ombres_v2.png')
out.save(chemin)
print('planche :', chemin, out.size)
