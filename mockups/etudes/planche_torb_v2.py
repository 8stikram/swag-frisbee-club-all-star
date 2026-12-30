# -*- coding: utf-8 -*-
# La planche v2 : le robot, et une flèche par perso évolué.
import os, sys
ICI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, ICI)
from PIL import Image, ImageDraw
from planche_mega_lapin import img, perso, f
import hd_torb_ultime_v2 as V
ETIQ = [  # (x, y visés dans le dessin, côté, hauteur de l'étiquette, titre, texte)
    ((-222, -221), 'g', 150, 'FÉLIX évolué', 'Marteau d’or géant + sa médaille'), ((-124, -80), 'g', 520, 'STEVE évolué', 'Armure de diamant enchantée'), ((-156, 0), 'g', 860, 'TORBJÖRN en fusion', 'Bras de lave, barbe qui brûle'), ((-58, 166), 'g', 1240, 'STEVE évolué', 'Tout en cubes, bottes de diamant'),
    ((90, -262), 'd', 150, 'MARIO évolué', 'Casquette ailée, tête bloc « ? »'), ((150, -172), 'd', 440, 'TOURELLE niveau 3', 'Lance-roquettes'), ((290, 16), 'd', 820, 'TOURELLE niveau 3', 'Deux longs canons + bouclier'), ((10, 26), 'd', 1240, 'MARIO évolué', 'Étoile d’invincibilité en réacteur')]
if __name__ == '__main__':
    K = 3; d0 = V.dessin(); g = img(d0['rows'], d0['pal']); g = g.resize((g.width * K, g.height * K), 0); o = d0['origine']; M = 520; H = 90 + g.height + 40
    im = Image.new('RGB', (g.width + 2 * M, H), (52, 58, 66)); d = ImageDraw.Draw(im); X = lambda x: M + (o[0] + x) * K; Y = lambda y: 70 + (o[1] + y) * K
    d.text((30, 20), 'TORBJARIO, forme ultime : chaque perso dans sa version évoluée', font=f(38), fill=(240, 240, 240)); d.line((20, Y(200), im.width - 20, Y(200)), fill=(84, 92, 104), width=2); im.paste(g, (M, 70), g)
    for i, n in enumerate(('leon_ombres_c', 'torbjario_felisteve_rc')): p = perso(n)[1]; p = p.resize((p.width * K, p.height * K), 0); im.paste(p, (40 + i * 180, Y(200) - p.height), p)
    for (x, y), c, h, t, s in ETIQ:
        tx = 30 if c == 'g' else im.width - M + 90; d.text((tx, h), t, font=f(32), fill=(255, 208, 80)); d.text((tx, h + 42), s, font=f(23), fill=(225, 225, 225))
        a = (tx + (max(d.textlength(t, font=f(32)), d.textlength(s, font=f(23))) + 12 if c == 'g' else -12), h + 36); d.line((*a, X(x), Y(y)), fill=(20, 22, 28), width=8); d.line((*a, X(x), Y(y)), fill=(255, 208, 80), width=4); d.ellipse((X(x) - 9, Y(y) - 9, X(x) + 9, Y(y) + 9), fill=(255, 208, 80), outline=(20, 22, 28), width=3)
    im.save(sys.argv[1]); print(im.size, len(d0['pal']))
