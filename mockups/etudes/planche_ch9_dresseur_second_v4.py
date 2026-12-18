# -*- coding: utf-8 -*-
# Planche v4 (chapitre 9) : les VISAGES refaits de Kaibagrid D et Rylo D.
# Par perso : gros plan x8 des deux visages, puis les poses (x3) et la
# vignette à l'échelle du jeu à côté de Léon.
import os, sys
from PIL import Image, ImageDraw

ETU = r'C:\Jeu mata label\Jeu frisbee\claude local\mockups\etudes'
sys.path.insert(0, ETU)
from planche_ch9_remingo import image, police, coller, FOND, SOL, ENCRE, GRIS
import hd_anim

GROS, MOYEN, PETIT = 8, 3, 2
FICHIER = 'apercus_ch9_dresseur_second_v4.png'
BANDES = [
    ('kaibagrid_rocketmonster_d', 'KAIBAGRID ROCKETMONSTER D — le visage refait',
     'Dessiné au pixel près comme Léon/Sora : yeux bleus en amande au regard froid, sourcils nets, nez fin, '
     'rictus, mâchoire droite, barbe courte taillée, frange de duelliste',
     [('attente', 0, 'normal'), ('charge', 1, 'le rire')],
     [('attente', .25, 'attente'), ('lancer', .65, 'lancer'), ('charge', .99, 'charge'), ('dash', .6, 'dash')]),
    ('rylo_zorgeta_d', 'RYLO ZORGETA D — le visage refait',
     'Tempes dégarnies et pointe en V de Vegeta, sourcils froncés, œil proche noir, œil rouge à virgules de Sasuke, '
     'nez fin, mâchoire nette, dents serrées sur la poignée',
     [('attente', 0, 'normal'), ('charge', 1, 'le cri')],
     [('attente', .25, 'attente'), ('lancer', .3, 'lancer'), ('charge', .99, 'charge'), ('dash', .4, 'dash')]),
]


def tete(nom, an, t):
    im, _ = image(nom, an, t)
    T = hd_anim.P.TETE; cx, cy = T[0] * 2 + hd_anim.OX, T[1] * 2 + hd_anim.OY
    px = im.load(); pts = []
    for y in range(int(cy) - 30, int(cy) + 30):
        for x in range(int(cx) - 30, int(cx) + 30):
            p = px[x, y]
            if p[3] and p[0] > 150 and p[0] - p[2] > 35 and p[1] > 90 and abs(p[0] - p[1]) > 15: pts.append((x, y))
    cx, cy = int(sum(q[0] for q in pts) / len(pts)), int(sum(q[1] for q in pts) / len(pts))
    c = im.crop((cx - 20, cy - 26, cx + 22, cy + 14))
    f = Image.new('RGBA', c.size, (58, 66, 58, 255)); f.alpha_composite(c)
    return f.resize((c.width * GROS, c.height * GROS), Image.NEAREST)


def main():
    leon = image('leon', 'attente', 0)
    HB = 820
    W = 2900
    out = Image.new('RGBA', (W, 70 + HB * len(BANDES)), FOND + (255,))
    d = ImageDraw.Draw(out)
    d.text((24, 14), 'Chapitre 9, l\'Hydre d\'Umbra  —  le dresseur et le second, version 4 : les visages',
           font=police(26), fill=ENCRE)
    for i, (nom, titre, ligne, visages, poses) in enumerate(BANDES):
        y0 = 60 + i * HB
        d.rounded_rectangle((20, y0, W - 20, y0 + HB - 16), 14, outline=(84, 94, 84), width=2)
        d.text((40, y0 + 10), titre, font=police(26), fill=(255, 210, 90))
        d.text((40, y0 + 44), ligne, font=police(18, False), fill=GRIS)
        x = 44
        for an, t, lg in visages:
            g = tete(nom, an, t)
            out.alpha_composite(g, (x, y0 + 90))
            d.text((x + 6, y0 + 96 + g.height), 'gros plan x8 — ' + lg, font=police(18, False), fill=GRIS)
            x += g.width + 24
        sol = y0 + HB - 60
        d.line((x, sol, W - 34, sol), fill=SOL, width=3)
        x += 16
        for an, t, lg in poses:
            im, s = image(nom, an, t)
            w = coller(out, im, x, sol, s, MOYEN)
            d.text((x + w // 2 - 30, sol + 10), lg, font=police(18, False), fill=GRIS)
            x += w + 20
        x += 30
        d.line((x - 20, y0 + 90, x - 20, sol), fill=(84, 94, 84), width=2)
        d.text((x, y0 + 90), 'à l\'échelle du jeu', font=police(18, False), fill=GRIS)
        d.text((x, y0 + 112), 'à côté de Léon (x%d)' % PETIT, font=police(18, False), fill=GRIS)
        x += coller(out, leon[0], x, sol, leon[1], PETIT) + 24
        v, vs = image(nom, 'attente', .25)
        coller(out, v, x, sol, vs, PETIT)
        print(nom, 'largeur utilisée', x + 200)
    chemin = os.path.join(ETU, FICHIER)
    out.convert('RGB').save(chemin)
    print('planche :', chemin)


if __name__ == '__main__':
    main()
