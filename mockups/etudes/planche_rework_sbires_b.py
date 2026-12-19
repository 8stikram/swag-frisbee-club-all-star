# -*- coding: utf-8 -*-
# La planche des SBIRES, LOT B, en version C (19/12/2026) : pour chaque sbire,
# avant | après au repos ×4, puis une image de marche et une de dash de
# l'après ×3. Deux colonnes de cinq.
#   python planche_rework_sbires_b.py  -> apercus_rework_sbires_b.png
import os, sys
from PIL import Image, ImageDraw
ICI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, ICI)
os.chdir(ICI)
import importlib
import hd_anim as A
import hd_valides
from planche_ch9_remingo import police, FOND, ENCRE, GRIS

SBIRES = [      # (fiche d'avant, fiche C, titre)
    ('envahisseur', 'envahisseur_rc', "L'envahisseur (ch. 8)"),
    ('envahisseur_b', 'envahisseur_b_rc', "L'envahisseur B, la méduse (ch. 8)"),
    ('fantome_rond', 'fantome_rond_rc', 'Le fantôme rond (ch. 8)'),
    ('fantome_rond_b', 'fantome_rond_b_rc', 'Le fantôme rond B, le cyclope (ch. 8)'),
    ('toon_sbire', 'toon_sbire_rc', 'Le sbire toon (ch. 8)'),
    ('toon_sbire_b', 'toon_sbire_b_rc', 'Le sbire toon B, le gentleman (ch. 8)'),
    ('croupier_garde', 'croupier_garde_rc', 'Le croupier-garde (ch. 7)'),
    ('parieur', 'parieur_rc', 'Le parieur (ch. 7)'),
    ('joueur_laser', 'joueur_laser_rc', 'Le joueur de laser-game (ch. 6)'),
    ('taureau76', 'taureau76_rc', 'Taureau noir 76 (ch. 4)'),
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


cases = []
for nom, nom_c, titre in SBIRES:
    avant = dessin_de(nom)
    A.utiliser(nom_c)
    M = A.P
    _, pal, image = A.rig()
    apres = img(image, pal)
    poses = []
    for lab, a, t in (('marche', 'course', .25), ('dash', 'dash', .3)):
        im = img(A.image_b(a, M.ANIMS[a], t), pal)
        poses.append((lab, im.crop(im.getbbox())))
    cases.append((titre, avant, apres, poses))

K1, K2 = 4, 3
W_CASE = max(2 * (av.width * K1 + 24) + 30 + sum(im.width * K2 + 24 for _, im in p) for _, av, _, p in cases)
H_CASE = max(max(av.height, ap.height) * K1 for _, av, ap, _ in cases) + 90
COLS = 2
largeur = 24 + COLS * (W_CASE + 40)
hauteur = 70 + ((len(cases) + COLS - 1) // COLS) * H_CASE + 10
out = Image.new('RGB', (largeur, hauteur), FOND)
d = ImageDraw.Draw(out)
d.text((24, 16), 'Sbires, lot B, en version C (design enrichi) : avant | après au repos ×4, puis marche et dash ×3',
       font=police(28), fill=ENCRE)
for i, (titre, avant, apres, poses) in enumerate(cases):
    cx = 24 + (i % COLS) * (W_CASE + 40)
    y = 70 + (i // COLS) * H_CASE
    H_REPOS = max(avant.height, apres.height) * K1
    d.text((cx, y), titre, font=police(22), fill=OR_)
    y0 = y + 34
    x = cx
    for lab, im in (('avant', avant), ('après', apres)):
        g = grand(im, K1)
        out.paste(g, (x, y0 + H_REPOS - g.height), g)
        d.text((x, y0 + H_REPOS + 4), lab, font=police(16, False), fill=ENCRE)
        x += g.width + 24
    d.line([(x - 8, y0), (x - 8, y0 + H_REPOS)], fill=GRIS, width=1)
    x += 30
    for lab, im in poses:
        g = grand(im, K2)
        out.paste(g, (x, y0 + H_REPOS - g.height), g)
        d.text((x, y0 + H_REPOS + 4), lab, font=police(16, False), fill=ENCRE)
        x += g.width + 24
    if i % COLS == 0 and COLS > 1:
        d.line([(cx + W_CASE + 20, y), (cx + W_CASE + 20, y + H_CASE - 30)], fill=GRIS, width=1)
chemin = os.path.join(ICI, 'apercus_rework_sbires_b.png')
out.save(chemin)
print('planche :', chemin, out.size)
