# -*- coding: utf-8 -*-
# La planche du KAIJU DE KAEL (ch. 10), 3 propositions (19/12) : les trois au
# repos x2, à côté de Léon, de Kael et du capitaine ultime (même échelle) ; puis
# le centre de chacun (Kael et les puces) en gros plan x3.
#   python planche_kaiju.py  -> apercus_kaiju.png
import os, sys
from PIL import Image, ImageDraw

ICI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, ICI)
import hd_anim as A
import hd_kaiju as KJ
from planche_ch9_remingo import police, FOND, ENCRE, GRIS

OR_ = (255, 200, 90)
K1, K2 = 2, 3


def perso(nom):
    A.utiliser(nom)
    _, pal, image = A.rig()
    col = {k: tuple(int(v.lstrip('#')[i:i + 2], 16) for i in (0, 2, 4)) for k, v in pal.items()}
    im = Image.new('RGBA', (len(image[0]), len(image)), (0, 0, 0, 0)); px = im.load()
    for y, r in enumerate(image):
        for x, ch in enumerate(r):
            if ch != '.' and ch in col: px[x, y] = col[ch] + (255,)
    return im.crop((0, 0, im.width, im.getbbox()[3]))


def grand(im, k): return im.resize((im.width * k, im.height * k), Image.NEAREST)


PROPS = [
    ('A', 'A · « Godzilla patchwork »', 'bête debout, dos hérissé de pièces de boss, Kael encastré dans la poitrine',
     (150, 122, 246, 222)),
    ('B', 'B · « Ange déchu »', 'Kael géant façon Evangelion, ailes faites des armes des boss, leurs visages dans le corps',
     (150, 26, 262, 160)),
    ('C', 'C · « Hydre »', 'une tête par grand boss autour de Kael, au centre ; anneaux au sol',
     (84, 104, 204, 262)),
]

refs = [(perso('leon'), 'Léon'), (perso('kael'), 'Kael'), (perso('dark_ganondara_ultime'), 'le capitaine ultime')]
kaijus = []
for (k, titre, sous, zone) in PROPS:
    d = KJ.PROPS[k]()
    im = KJ.image(d)
    kaijus.append((im, titre, sous, zone, len(d['pal'])))

haut = max([KJ.SOL] + [r.height for r, _ in refs]) * K1
L = 30 + sum(r.width * K1 + 24 for r, _ in refs) + 20 + sum(KJ.W * K1 + 40 for _ in kaijus) + 10
zooms = [im.crop(z) for (im, _, _, z, _) in kaijus]
L = max(L, 30 + sum(z.width * K2 + 40 for z in zooms))
H = 110 + haut + 90 + max(z.height for z in zooms) * K2 + 80
P = Image.new('RGB', (L, H), FOND)
d = ImageDraw.Draw(P)
d.text((30, 16), 'Chapitre 10 — le KAIJU de Kael : 3 propositions (repos x2, à côté de Léon, de Kael et du capitaine '
                 'ultime ; puis le centre x3)', font=police(26), fill=ENCRE)
d.text((30, 54), 'Grille 288 x 360, pixels de la même taille que les autres. Les boss pucés aspirés et fondus : Giga-Flowser '
                 '(carapace, cornes, crête en feu), le capitaine (Susano rouge, crochet, crocodile), Mikratos (lames du chaos, '
                 'couettes), Kyubi (queues, blindage), l’or de Midas, la cloche de Jingle, le Lapin-Roi, Pac-Mickelix, Duolinguo.',
       font=police(15, False), fill=GRIS)
d.text((30, 76), 'Puces violettes partout (allumées ou éteintes : elles clignotent), aura violet → rouge → noir. Le visage de '
                 'Kael n’est pas redessiné : ce sont ses vrais pixels (x1 dans A, agrandis en Scale2x dans B et C).',
       font=police(15, False), fill=GRIS)
sol = 110 + haut
x = 30
for r, nom in refs:
    g = grand(r, K1)
    P.paste(g, (x, sol - g.height), g)
    d.text((x + 2, sol + 8), nom, font=police(16), fill=GRIS)
    x += g.width + 24
x += 20
for (im, titre, sous, zone, n) in kaijus:
    g = grand(im, K1)
    P.paste(g, (x, sol - KJ.SOL * K1), g)
    d.text((x + 4, sol + 8), titre, font=police(19), fill=OR_)
    d.text((x + 4, sol + 34), '%s  (%d couleurs)' % (sous if len(sous) < 64 else sous[:62] + '…', n), font=police(13, False),
           fill=GRIS)
    x += g.width + 40
d.line([(30, sol), (L - 30, sol)], fill=(90, 98, 90), width=2)
y = sol + 90
x = 30
for (im, titre, _, zone, _), z in zip(kaijus, zooms):
    g = grand(z, K2)
    bg = Image.new('RGB', g.size, (40, 44, 40)); bg.paste(g, (0, 0), g)
    P.paste(bg, (x, y))
    d.text((x, y + g.height + 8), titre.split(' · ')[0] + ' : le centre x3 (Kael et les puces)', font=police(16), fill=OR_)
    x += g.width + 40
P.save(os.path.join(ICI, 'apercus_kaiju.png'))
print('apercus_kaiju.png', P.size)
