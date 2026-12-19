# -*- coding: utf-8 -*-
# La planche du PAQUET 1 DES BOSS, v2 : le VRAI REDESSIN en version C (19/12/2026) :
# pour chaque boss, avant | après au repos ×5, puis deux images de marche et
# une de dash de l'après ×3.
#   python planche_rework_boss_p1_v2.py  -> apercus_rework_boss_p1_v2.png
import os, sys
from PIL import Image, ImageDraw
ICI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, ICI)
os.chdir(ICI)
import importlib
import hd_anim as A
import hd_valides
from planche_ch9_remingo import police, FOND, ENCRE, GRIS

BOSS = [
    ('gardien', 'Le Gardien éternel de la Fricadelle (ch. 2)'),
    ('lapinroi', 'Le Lapin-Roi (ch. 3)'),
    ('mordicus', 'Mordicus, le blaireau au Shimmer (ch. 4)'),
    ('ducoebue', 'Ducoe Bue (ch. 4)'),
    ('pere_noel', 'Le Père Noël, patron cruel (ch. 5)'),
]
OR_ = (255, 200, 90)


def hx(h): h = h.lstrip('#'); return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def img(rows, pal):
    col = {k: hx(v) for k, v in pal.items()}
    im = Image.new('RGBA', (len(rows[0]), len(rows)), (0, 0, 0, 0)); px = im.load()
    for y, r in enumerate(rows):
        for x, ch in enumerate(r):
            if ch != '.' and ch in col: px[x, y] = col[ch] + (255,)
    return im


def grand(im, k): return im.resize((im.width * k, im.height * k), Image.NEAREST)


def dessin_de(nom):
    m = importlib.import_module('hd_anim_' + nom)
    d = m.dessin() if hasattr(m, 'dessin') else hd_valides.charger()[m.CLE]
    return img(d['rows'], d['pal'])


lignes = []
for nom, titre in BOSS:
    avant = dessin_de(nom)
    A.utiliser(nom + '_c')
    M = A.P
    _, pal, image = A.rig()
    apres = img(image, pal)
    poses = []
    for lab, a, t in (('marche', 'course', .25), ('marche', 'course', .75), ('dash', 'dash', .3)):
        im = img(A.image_b(a, M.ANIMS[a], t), pal)
        poses.append((lab, im.crop(im.getbbox())))
    lignes.append((titre, avant, apres, poses))

K1, K2 = 5, 3
H_REPOS = 80 * K1
largeur = 24 + 2 * (64 * K1 + 30) + 40 + max(sum(im.width * K2 + 30 for _, im in p) for *_, p in lignes) + 24
hauteur = 70 + len(lignes) * (H_REPOS + 110)
out = Image.new('RGB', (largeur, hauteur), FOND)
d = ImageDraw.Draw(out)
d.text((24, 16), 'Boss, paquet 1 en version C : avant | après au repos ×5, puis marche, marche, dash ×3',
       font=police(28), fill=ENCRE)
y = 70
for titre, avant, apres, poses in lignes:
    d.text((24, y), titre, font=police(24), fill=OR_)
    y0 = y + 40
    x = 24
    for lab, im in (('avant', avant), ('après', apres)):
        g = grand(im, K1)
        out.paste(g, (x, y0), g)
        d.text((x, y0 + H_REPOS + 6), lab, font=police(17, False), fill=ENCRE)
        x += g.width + 30
    d.line([(x - 10, y0), (x - 10, y0 + H_REPOS)], fill=GRIS, width=1)
    x += 30
    for lab, im in poses:
        g = grand(im, K2)
        out.paste(g, (x, y0 + H_REPOS - g.height), g)
        d.text((x, y0 + H_REPOS + 6), lab, font=police(17, False), fill=ENCRE)
        x += g.width + 30
    y = y0 + H_REPOS + 70
out = out.crop((0, 0, largeur, y))
chemin = os.path.join(ICI, 'apercus_rework_boss_p1_v2.png')
out.save(chemin)
print('planche :', chemin, out.size)
