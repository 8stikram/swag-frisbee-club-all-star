# -*- coding: utf-8 -*-
# La planche du REWORK DES BOSS, PAQUET 5 (19/12/2026) : le hérisson-glitch,
# Torbjario Félisteve, Kaibagrid Rocketmonster, Rylo Zorgeta, repris en méthode C.
# Pour chaque boss : avant | après au repos ×5, puis marche, marche, dash de
# l'après ×3 (les fiches d'origine ne sont pas touchées).
#   python planche_rework_boss_p5.py  -> apercus_rework_boss_p5.png
import os, sys
from PIL import Image, ImageDraw
ICI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, ICI)
os.chdir(ICI)
import hd_anim as A
from planche_ch9_remingo import police, FOND, ENCRE, GRIS

BOSS = [('herisson_glitch', 'herisson_glitch_rc', 'Le hérisson-glitch (ch. 6)'),
        ('torbjario_felisteve', 'torbjario_felisteve_rc', 'Torbjario Félisteve, le charpentier (ch. 9)'),
        ('kaibagrid_rocketmonster_d', 'kaibagrid_rocketmonster_rc', 'Kaibagrid Rocketmonster, le dresseur (ch. 9)'),
        ('rylo_zorgeta_d', 'rylo_zorgeta_rc', 'Rylo Zorgeta, le second (ch. 9)')]


def hx(h): h = h.lstrip('#'); return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def img(rows, pal):
    col = {k: hx(v) for k, v in pal.items()}
    im = Image.new('RGBA', (len(rows[0]), len(rows)), (0, 0, 0, 0)); px = im.load()
    for y, r in enumerate(rows):
        for x, ch in enumerate(r):
            if ch != '.' and ch in col: px[x, y] = col[ch] + (255,)
    return im


def grand(im, k): return im.resize((im.width * k, im.height * k), Image.NEAREST)


def repos(nom):
    A.utiliser(nom)
    _, pal, rows = A.charger()[:3]
    return img(rows, pal)


def images(nom):
    """Le repos et trois images de mouvement de la fiche `nom`."""
    A.utiliser(nom)
    M = A.P
    _, pal, _ = A.rig()
    im0 = repos(nom)
    mvt = []
    for lab, a, t in (('marche', 'course', .25), ('marche', 'course', .75), ('dash', 'dash', .45)):
        im = img(A.image_b(a, M.ANIMS[a], t), pal)
        mvt.append((lab, im.crop(im.getbbox())))
    return im0, mvt


lignes = []
for nom, neuf, titre in BOSS:
    avant = repos(nom)
    apres, mvt = images(neuf)
    lignes.append((titre, avant, apres, mvt, False))

out = Image.new('RGB', (2600, 4200), FOND)
d = ImageDraw.Draw(out)
d.text((24, 16), 'Rework des boss, paquet 5 (méthode C) : avant | après au repos ×5, puis marche, marche, dash ×3',
       font=police(28), fill=ENCRE)
y, xmax = 70, 0
for titre, avant, apres, mvt, cloche in lignes:
    d.text((24, y), titre, font=police(24), fill=(255, 200, 90))
    y += 40
    h = max(avant.height * 5, max(im.height for _, im in mvt) * 3)
    x = 24
    for lab, im in (('avant', avant), ('après', apres)):
        g = grand(im, 5)
        out.paste(g, (x, y + h - g.height), g)
        d.text((x, y + h + 8), lab, font=police(17, False), fill=ENCRE)
        x += g.width + 30
    x += 30
    for lab, im in mvt:
        g = grand(im, 3)
        out.paste(g, (x, y + h - g.height), g)
        d.text((x, y + h + 8), lab, font=police(17, False), fill=ENCRE)
        x += g.width + 30
    if cloche:
        d.text((x - 30 - 3 * mvt[-1][1].width, y + h + 32), '(cloche dessinée à part)',
               font=police(15, False), fill=GRIS)
    xmax = max(xmax, x)
    y += h + 70
out = out.crop((0, 0, xmax + 10, y))
chemin = os.path.join(ICI, 'apercus_rework_boss_p5.png')
out.save(chemin)
print('planche :', chemin, out.size)
