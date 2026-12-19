# -*- coding: utf-8 -*-
# Planche du héros et des PNJ humains composés, en version C (19/12/2026) :
# avant (hd_heros.py) | après (hd_heros_rc.py) au repos ×5, pour six
# apparences réelles du jeu (personnages.js, et une tenue de l'éditeur).
# Sortie : apercus_rework_heros.png
import os, sys
from PIL import Image, ImageDraw

ICI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, ICI)
import hd_heros as AVANT
import hd_heros_rc as APRES
from planche_ch9_remingo import police, FOND, ENCRE

OR, OR2 = '#e8b830', '#c8901c'
JA, BL, BL2, NO = '#ffd83a', '#2a4ab0', '#1a2a6a', '#16161c'
OR_ = (255, 200, 90)
# les apparences, recopiées de js/histoire/personnages.js
APPS = [
    ('Le héros (apparence par défaut)', {}),
    ('Neegy', dict(peau=OR, yeux=OR2, cheveux=None, haut=('pull', OR, OR2), bas=('short', OR, OR2),
                   chaussures=('neegy', OR, OR2), masque=('neegy', OR, OR2))),
    ('Don Kirkito', dict(peau='#d9a17c', yeux='#3a2414', cheveux=('court', '#241610', None),
                         haut=('chemise_cravate', '#f2f2f4', '#c8302a'), veste=('costume', '#2a4ab0', '#1a2a6a'),
                         bas=('costume', '#2a4ab0', '#1a2a6a'), chaussures=('derbies', '#1a1210', '#000000'),
                         arme=('fusil', '#2a2a30', '#6a4a2a'))),
    ('Le Recruteur (apparenceSbire(9))', dict(peau='#7a4a2a', yeux='#2a1c12', cheveux=('chauve', '#1a1210', None),
                         haut=('debardeur', '#f2f2f4', None), bas=('jogging', BL2, JA), chaussures=('montantes', NO, JA),
                         bandeau=('bandana', BL, JA), pilosite=('bouc', '#1a1210', None), arme=('batte', '#2a2e36', JA))),
    ('Le Majordome (apparenceRobot(0))', dict(peau='#8a8e99', yeux='#ff2a3a', cheveux=None, haut=('tactique', '#2a2a34', JA),
                         bas=('treillis', '#2a2a34', '#1a1a20'), chaussures=('rangers', '#2a2a30', '#14161c'),
                         masque=('hockey', OR, '#ff2a3a'),
                         armure=[('casque', OR, '#8a5a10'), ('gilet', OR, '#8a5a10'), ('epaulieres', OR, '#8a5a10'),
                                 ('gants', OR, '#8a5a10'), ('genouilleres', OR, '#8a5a10'), ('bottes', OR, '#8a5a10')])),
    ('Éditeur : la tenue « Geralt »', dict(cheveux=('queue', '#e8eaee'), haut=('tactique', '#2a2622', '#3a342e'),
                         veste=('sorceleur', None, None), bas=('jean', '#2a2622', None),
                         chaussures=('bottes_cuir', '#2a2622', '#3a342e'))),
]
K = 5


def rendu(mod, app):
    g = mod.image(app)
    im = Image.new('RGBA', (64, 80), (0, 0, 0, 0))
    for y in range(80):
        for x in range(64):
            h = g[y][x]
            if h != '.': im.putpixel((x, y), tuple(int(h[j:j + 2], 16) for j in (1, 3, 5)) + (255,))
    return im.resize((64 * K, 80 * K), Image.NEAREST)


def main():
    CW, CH = 2 * 64 * K + 60, 80 * K + 80
    cols = 3
    W, H = cols * CW + 40, 70 + 2 * CH + 20
    P = Image.new('RGB', (W, H), FOND)
    d = ImageDraw.Draw(P)
    d.text((20, 16), 'Le héros et les PNJ humains composés, pièces redessinées en version C : avant | après au repos ×5',
           font=police(28), fill=ENCRE)
    for i, (nom, app) in enumerate(APPS):
        x0, y0 = 20 + (i % cols) * CW, 70 + (i // cols) * CH
        d.text((x0, y0), nom, font=police(22), fill=OR_)
        for j, (mod, lab) in enumerate(((AVANT, 'avant'), (APRES, 'après'))):
            im = rendu(mod, app)
            P.paste(im, (x0 + j * (64 * K + 20), y0 + 34), im)
            d.text((x0 + j * (64 * K + 20), y0 + 34 + 80 * K + 2), lab, font=police(16, False), fill=ENCRE)
    sortie = os.path.join(ICI, 'apercus_rework_heros.png')
    P.save(sortie)
    print('planche :', sortie, P.size)


if __name__ == '__main__':
    main()
