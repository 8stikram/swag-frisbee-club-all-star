# -*- coding: utf-8 -*-
# YUKI v1 (le premier jet, gardé TEL QUEL : il le préfère et le retouche lui-même).
# YUKI en 64x80 — chara-design à partir de zéro (29/09/2026), d'après ses
# images : loup blanc anthropomorphe très musclé, doudoune noire sans
# manches OUVERTE sur les abdos (le kanji 雪 sur la poitrine), pendentif-croc,
# ceinture noire à boucle, gueule qui gronde (rouge, crocs), oreilles roses
# dedans, œil bleu glacé, bras énormes aux griffes rouges, pattes de loup
# (genou vers l'arrière), grosse queue touffue.
# Un archétype non humain : dessiné de zéro (moteur hd_design, contour
# « façon Jingle » comme le reste du roster), en garde, un peu accroupi.
# Repère : 48 x 60 unités, le sol en y = 60 ; il regarde vers la droite.
import math
from hd_design import Dessin


def ton(hi, base, shade, deep, out, **k):
    d = {'hi': hi, 'base': base, 'shade': shade, 'deep': deep, 'out': out}; d.update(k); return d


FOURRURE = ('#ffffff', '#e8edf4', '#bec8d6', '#8f9cb2', '#4c586e')
DOUDOUNE = ('#62666f', '#34363e', '#23252b', '#16171b', '#060608')
MAT = {
    'queue':   ton(*FOURRURE, seuils=(.3, .6, .86), groupe='queue'),
    'cuisse':  ton(*FOURRURE, groupe='jambeA'), 'patte': ton(*FOURRURE, groupe='jambeA'),
    'cuisse2': ton(*FOURRURE, groupe='jambeB'), 'patte2': ton(*FOURRURE, groupe='jambeB'),
    'corps':   ton(*FOURRURE, seuils=(.28, .6, .86), groupe='corps'),
    'abdo':    ton(*FOURRURE, seuils=(.2, .5, .8), groupe='corps'),
    'bras':    ton(*FOURRURE, groupe='brasA'), 'bras2': ton(*FOURRURE, groupe='brasB'),
    'main':    ton(*FOURRURE, seuils=(.3, .64, .88), groupe='mainA'),
    'main2':   ton(*FOURRURE, seuils=(.3, .64, .88), groupe='mainB'),
    'tete':    ton(*FOURRURE, seuils=(.26, .58, .84), groupe='tete'),
    'crin':    ton(*FOURRURE, seuils=(.3, .6, .86), groupe='crin'),
    'doud':    ton(*DOUDOUNE, seuils=(.2, .5, .8), groupe='doudoune'),
    'col':     ton(*DOUDOUNE, groupe='doudoune'),
    'ceint':   ton('#3a3a40', '#1e1e22', '#161618', '#0e0e10', '#040405', groupe='ceinture'),
    'boucle':  ton('#f4f6fa', '#c2c8d2', '#8e96a4', '#5c6470', '#2c3038', separe=False),
    'rose':    ton('#f6c4cc', '#e6a0aa', '#c07882', '#8a4c56', '#4a2028', separe=False),
    'gueule':  ton('#e05060', '#b82838', '#8a1626', '#5a0a16', '#2a0408', separe=False),
    'croc':    ton('#ffffff', '#f2f2ea', '#d6d6c8', '#aaaa9a', '#6a6a5c', separe=False),
    'truffe':  ton('#4a4e58', '#24262c', '#18191d', '#101114', '#050506', separe=False),
    'oeil':    ton('#d8f2ff', '#8fd0ff', '#4a9ad8', '#1e5a90', '#0a2440', separe=False),
    'griffe':  ton('#ff6a6a', '#c8202c', '#8a1018', '#5a080e', '#2a0206', separe=False),
    'pendant': ton('#ffffff', '#e8e8e0', '#b8b8ac', '#8a8a7e', '#4a4a40', separe=False),
    'cordon':  ton('#8a8f99', '#6a6f78', '#4a4e56', '#34373d', '#1a1c20', separe=False),
}


def dessin():
    D = Dessin(MAT)
    # ---- 1. la queue, grosse et touffue, derrière lui
    D.calque('Queue', 'Queue')
    for cx, cy, rx, ry in ((15.5, 40.5, 4.0, 3.4), (11.4, 43.4, 4.2, 3.6), (7.6, 42.2, 3.6, 3.2), (5.4, 39.0, 2.8, 2.8),
                           (4.6, 36.4, 1.8, 2.0)):
        D.ellipse(cx, cy, rx, ry, 'queue')

    # ---- 2. les pattes de loup : cuisse vers l'avant, genou vers l'arrière
    # (des cuisses énormes, un mollet musclé, de larges pattes)
    D.calque('Patte arrière', 'Jambes')
    D.trait([(20.6, 40.0), (22.6, 46.4)], 7.2, 'cuisse')
    D.trait([(22.4, 46.6), (19.0, 53.0)], 4.8, 'patte')
    D.trait([(19.0, 53.0), (20.2, 58.2)], 3.2, 'patte')
    D.ellipse(22.2, 58.6, 3.8, 1.6, 'patte')
    D.calque('Patte avant', 'Jambes')
    D.trait([(27.6, 40.0), (31.8, 46.0)], 7.6, 'cuisse2')
    D.trait([(31.6, 46.2), (28.0, 52.8)], 5.0, 'patte2')
    D.trait([(28.0, 52.8), (29.4, 58.2)], 3.4, 'patte2')
    D.ellipse(31.6, 58.6, 4.0, 1.6, 'patte2')

    # ---- 3. le corps : torse en V, pectoraux, abdos
    D.calque('Corps', 'Torse')
    D.poly([(13.2, 25.0), (18.6, 21.6), (30.8, 21.6), (37.0, 25.0), (35.6, 31.0), (31.4, 36.4), (30.0, 40.6),
            (19.8, 40.8), (18.2, 36.4), (14.4, 31.0)], 'corps')
    for y in (31.4, 34.2, 37.0):                              # les abdos, en tablette
        D.trait([(24.0, y), (30.0, y - .2)], .6, 'abdo:deep')
    D.trait([(27.0, 29.2), (27.2, 39.4)], .6, 'abdo:deep')
    D.trait([(22.8, 28.8), (26.4, 29.6), (31.4, 28.6)], .7, 'abdo:deep')   # le bas des pectoraux
    # ---- 4. la doudoune noire sans manches, ouverte
    D.calque('Doudoune', 'Torse')
    D.poly([(14.4, 24.4), (19.8, 21.6), (22.6, 22.4), (23.6, 28.6), (22.8, 34.6), (22.4, 40.2), (18.0, 40.4),
            (15.6, 34.0), (14.6, 29.0)], 'doud')
    D.poly([(29.8, 22.0), (35.4, 24.2), (35.6, 29.6), (34.2, 35.4), (32.4, 39.6), (30.8, 39.4), (31.6, 34.0),
            (31.8, 28.4), (30.6, 24.8)], 'doud')
    for y in (26.0, 29.4, 32.8, 36.2):                        # les boudins de la doudoune
        D.trait([(14.8, y), (22.8, y + .3)], .4, 'doud:deep')
        D.trait([(31.4, y + .3), (35.2, y)], .4, 'doud:deep')
    D.poly([(19.6, 20.2), (23.2, 19.8), (23.8, 23.2), (20.4, 23.8)], 'col')          # le col montant
    D.poly([(29.4, 19.8), (32.4, 20.4), (32.0, 23.4), (29.2, 23.0)], 'col')
    # ---- 5. la ceinture noire et sa boucle
    D.calque('Ceinture', 'Torse')
    D.poly([(19.6, 38.8), (30.2, 38.6), (30.0, 40.6), (19.8, 40.8)], 'ceint')
    D.rect(24.4, 38.9, 26.6, 40.5, 'boucle')
    # ---- 6. le pendentif-croc
    D.calque('Pendentif', 'Torse')
    D.trait([(23.6, 22.6), (26.2, 26.4), (29.2, 22.4)], .3, 'cordon')
    D.poly([(25.6, 26.2), (26.8, 26.2), (26.2, 28.4)], 'pendant')

    # ---- 7. la tête de loup, gueule ouverte qui gronde
    D.calque('Crinière', 'Tête')
    D.ellipse(25.2, 20.0, 5.6, 3.4, 'crin')                   # la collerette de fourrure au cou
    D.poly([(20.2, 19.2), (18.8, 21.8), (21.2, 21.0), (20.8, 23.2), (23.0, 21.6)], 'crin')
    D.calque('Tête', 'Tête')
    D.ellipse(26.2, 13.6, 5.2, 4.8, 'tete')                   # le crâne
    D.poly([(27.6, 10.4), (34.2, 12.0), (38.2, 13.8), (38.4, 15.8), (33.4, 16.2), (28.4, 17.4)], 'tete')   # le museau, épais
    D.poly([(28.4, 17.0), (33.6, 17.4), (36.8, 18.0), (36.2, 19.6), (31.0, 20.2), (27.8, 19.2)], 'tete')  # la mâchoire
    D.poly([(21.6, 14.6), (19.6, 18.4), (22.8, 17.4), (22.0, 19.8), (25.0, 17.6)], 'tete')                 # la joue touffue
    D.calque('Oreilles', 'Tête')
    D.poly([(21.8, 11.2), (22.2, 3.8), (26.0, 9.4)], 'tete')
    D.poly([(22.6, 9.8), (22.8, 5.6), (24.8, 9.2)], 'rose')
    D.poly([(26.0, 9.6), (28.8, 3.4), (30.4, 10.4)], 'tete')
    D.poly([(27.2, 9.2), (28.8, 5.2), (29.6, 9.6)], 'rose')
    D.calque('Visage', 'Tête')
    D.poly([(30.2, 16.2), (36.0, 16.4), (35.2, 17.6), (30.6, 17.8)], 'gueule')         # la gueule rouge
    for x in (31.0, 32.6, 34.2):                                                      # les crocs
        D.poly([(x, 16.1), (x + .9, 16.1), (x + .45, 17.3)], 'croc')
    D.poly([(31.8, 17.8), (32.6, 17.8), (32.2, 16.8)], 'croc')
    D.ellipse(37.8, 14.4, 1.1, .95, 'truffe')                                            # la truffe
    D.poly([(28.2, 12.6), (30.6, 12.0), (30.2, 13.4), (28.4, 13.6)], 'oeil')          # l'œil, fendu, glacé
    D.trait([(27.8, 11.8), (31.0, 11.0)], .5, 'tete:deep')                           # le sourcil froncé

    # ---- 8. les bras énormes, griffes rouges
    D.calque('Bras arrière', 'Bras')
    D.trait([(15.6, 25.6), (11.8, 33.4)], 6.6, 'bras')
    D.trait([(11.8, 33.4), (14.2, 39.6)], 5.8, 'bras')
    D.ellipse(14.8, 41.0, 3.0, 2.6, 'main')
    for dx in (-1.8, -.4, 1.0, 2.2):
        D.trait([(14.6 + dx, 42.8), (15.0 + dx, 44.6)], .7, 'griffe')
    D.calque('Bras avant', 'Bras')
    D.trait([(34.4, 25.8), (38.8, 32.6)], 6.8, 'bras2')
    D.trait([(38.8, 32.6), (36.6, 38.8)], 6.0, 'bras2')
    D.ellipse(36.4, 40.4, 3.1, 2.7, 'main2')
    for dx in (-1.8, -.4, 1.0, 2.2):
        D.trait([(36.2 + dx, 42.3), (36.6 + dx, 44.1)], .7, 'griffe')
    # les griffes des pattes
    D.calque('Griffes', 'Pieds')
    for x in (23.6, 24.9, 26.0):
        D.trait([(x, 59.0), (x + .8, 59.9)], .6, 'griffe')
    for x in (33.2, 34.5, 35.6):
        D.trait([(x, 59.0), (x + .8, 59.9)], .6, 'griffe')

    # ---- 9. le kanji 雪 sur la poitrine, au pixel
    D.calque('Doudoune', 'Torse')
    # 雪 : la clé de la pluie en haut (un toit, ses gouttes), ヨ en dessous
    D.motif(64, 24, 33, [
        "wwwww",
        "w.w.w",
        ".....",
        "wwww.",
        "...w.",
        "wwww.",
        "...w.",
        "wwww.",
    ], {'w': 'boucle:hi'}, sur=('doud',))
    return D


PARTIES = ['Queue', 'Jambes', 'Pieds', 'Torse', 'Bras', 'Tête']


def rendu(L=64, H=80):
    D = dessin()
    G = D.rendre(L, H, contour='jingle', interdites=L // 16)
    rows, pal = D.lignes(G)
    calques, carte = D.calques(G, PARTIES)
    return {'rows': rows, 'pal': pal, 'calques': calques, 'carte': carte}


if __name__ == '__main__':
    print(len(rendu()['pal']), 'couleurs')
