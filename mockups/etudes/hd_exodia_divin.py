# -*- coding: utf-8 -*-
# EXODIA DRAGON SUPRÊME, VERSION DIVINE (19/12/2026) — le dessin de base de la
# fiche hd_anim_monstre_exodia_div.py (qui le rend avec le modelé riche).
# Le même monstre final de Kaibagrid (hd_anim_monstre_exodia.py et _rc.py,
# pas touchés) : fusion Exodia × Dragon Blanc aux 3 têtes × Rathalos × Arceus.
# Ce qui change :
#   - PLUS GRAND : 176 x 220 (repère 48 x 60), pixels de même taille que
#     tout le monde (la règle des géants : plus de pixels, pas un agrandissement) ;
#   - la GRANDE ROUE SACRÉE d'Arceus derrière lui, en halo : anneau d'or à
#     huit joyaux (saphirs et rubis), huit pointes rayonnantes, runes gravées
#     qui luisent, gloire de rayons d'or pâle (l'aura dorée) ;
#   - EXODIA : gorgerin d'or gravé, gemme frontale en losange sur l'éventail
#     d'or, sceaux bleus lumineux aux bras et aux cuisses, ceinture et
#     tassettes d'or, chaînes brisées (maillon ouvert, plaque de sceau) ;
#   - les TROIS TÊTES majestueuses : grandes cornes doubles, crête d'épines,
#     arcade, mâchoires dessinées, collerette, œil bleu qui brille ;
#   - les AILES de Rathalos : membrane rouge en dégradé vers le bord de fuite
#     sombre, nervures, chevrons noirs, ergots le long de l'os ;
#   - le blanc NACRÉ nuancé de bleu dans l'ombre et d'or dans la lumière.
import sys, math
import hd_ch9_commun as K
from hd_formes import Dessin, ton, ellipse_pts as E
from hd_boss_c2 import trait_px, poly_px

MOI = sys.modules[__name__]
L = 176
S = L / 48.0
NOM_JS, SORTIE, CLE = 'MONSTRE_EXODIA_DIV_HD', 'monstre_exodia_div-hd-anim.donnees.js', 'monstre_exodia_div:176x220:normale'

NACRE = ('#fffaec', '#eef0f6', '#c4cde2', '#848eb4', '#222238')     # le blanc nacré (ombre bleue, lumière dorée)
VENTRE = ('#fff8e6', '#ddd6c8', '#a8a29a', '#6c6672', '#1e1a24')    # le ventre gris-blanc d'Arceus
OR = ('#fffbd2', '#f6d04a', '#d09a26', '#8a5c14', '#2e1a06')
AURA = ('#fffdf0', '#fff0b0', '#f2d47a', '#c8a048', '#6a4a14')     # la gloire d'or pâle
ROUGE = ('#ffaa84', '#d63e28', '#a6241c', '#681212', '#240404')
NOIR = ('#7a5a5a', '#3e2224', '#2c1618', '#1c0c0e', '#080304')
BLEU = ('#f0feff', '#58d0ff', '#1e8ce8', '#0e50a8', '#041640')
RUBIS = ('#ffd0d8', '#ff3a5a', '#c8102e', '#7a0418', '#2a0006')
FER = ('#fff2d4', '#c4aa86', '#927a5a', '#5e4a34', '#1c140c')
PEAU = ('#ffdca8', '#d8945a', '#b0703e', '#7c4a28', '#2e160a')

MAT = {
    'aura': ton(*AURA, separe=False),
    'roue': ton(*OR, seuils=(.24, .56, .86), groupe='roue'),
    'rubis': ton(*RUBIS, separe=False),
    'aile': ton(*ROUGE, seuils=(.24, .56, .84), groupe='aile', poids=(.4, .6)),
    'aile2': ton(*ROUGE, seuils=(.2, .5, .8), groupe='aile2', poids=(.4, .6)),
    'bout': ton(*NOIR, seuils=(.3, .6, .86), separe=False),
    'os': ton(*NOIR, seuils=(.3, .6, .86), groupe='os'),
    'couL': ton(*NACRE, seuils=(.24, .56, .86), groupe='couL'),
    'deltoB': ton(*PEAU, seuils=(.24, .56, .86), groupe='brasB'),
    'brasB': ton(*PEAU, seuils=(.26, .56, .86), groupe='brasB'),
    'avantB': ton(*PEAU, seuils=(.26, .56, .86), groupe='brasB'),
    'cuisseB': ton(*PEAU, seuils=(.24, .54, .86), groupe='jambeB'),
    'molletB': ton(*PEAU, seuils=(.26, .56, .86), groupe='jambeB'),
    'piedB': ton(*PEAU, seuils=(.3, .6, .86), groupe='jambeB'),
    'cuisseA': ton(*PEAU, seuils=(.22, .52, .84), groupe='jambeA'),
    'molletA': ton(*PEAU, seuils=(.24, .54, .84), groupe='jambeA'),
    'piedA': ton(*PEAU, seuils=(.28, .58, .86), groupe='jambeA'),
    'corps': ton(*PEAU, seuils=(.22, .52, .84), groupe='corps'),
    'pecA': ton(*PEAU, seuils=(.2, .5, .82), groupe='corps'),
    'pecB': ton(*PEAU, seuils=(.24, .54, .84), groupe='corps'),
    'ventre': ton(*VENTRE, seuils=(.26, .56, .86), groupe='ventre'),
    'couM': ton(*NACRE, seuils=(.24, .56, .86), groupe='couM'),
    'or': ton(*OR, seuils=(.26, .58, .86), groupe='or'),
    'orL': ton(*OR, seuils=(.3, .6, .86), separe=False),
    'gemme': ton(*BLEU, separe=False),
    'fer': ton(*FER, seuils=(.3, .6, .86), separe=False),
    'tete': ton(*NACRE, seuils=(.22, .56, .84), groupe='tete'),
    'couP': ton(*NACRE, seuils=(.24, .56, .84), groupe='couP'),
    'oeil': ton(*BLEU, separe=False),
    'gueule': ton(ROUGE[3], ROUGE[4], ROUGE[4], ROUGE[4], '#000000', separe=False),
    'deltoA': ton(*PEAU, seuils=(.2, .5, .84), groupe='brasA'),
    'brasA': ton(*PEAU, seuils=(.22, .52, .84), groupe='brasA'),
    'avantA': ton(*PEAU, seuils=(.22, .52, .84), groupe='brasA'),
}
POSES = {'normale': dict(visage='normale'), 'rugit': dict(visage='rugit')}
PEAUX = ('deltoA', 'brasA', 'avantA', 'deltoB', 'brasB', 'avantB', 'cuisseA', 'molletA', 'cuisseB', 'molletB')

BRAS = {'B': [(27.6, 25.0), (31.6, 31.4), (32.6, 37.6)],
        'A': [(17.0, 25.4), (13.0, 32.0), (14.0, 38.4)]}
JAMBE = {'B': [(25.0, 41.0), (27.0, 49.6), (27.0, 56.6)],
         'A': [(19.0, 41.0), (18.0, 49.6), (17.4, 56.6)]}
ROUE = (23.4, 22.6, 17.6)            # le centre et le rayon de la roue sacrée


def tp(D, pts, e, m, sur=None): trait_px(D, L, pts, e, m, sur=sur)


def P_(u): return int(round(u * S))


# ---- LA ROUE SACRÉE (Arceus) ---------------------------------------------
def roue(D):
    cx, cy, R = ROUE
    cercle = lambda r, n=72: [(cx + r * math.cos(2 * math.pi * k / n), cy + r * math.sin(2 * math.pi * k / n))
                              for k in range(n + 1)]
    # la gloire : des rayons d'or pâle, longs et courts
    for i in range(16):
        a = 2 * math.pi * (i + .5) / 16
        r2 = R - 4.0 if i % 2 else R - 7.0
        b = .07 if i % 2 else .05
        D.poly([(cx + 5.0 * math.cos(a - b), cy + 5.0 * math.sin(a - b)), (cx + r2 * math.cos(a), cy + r2 * math.sin(a)),
                (cx + 5.0 * math.cos(a + b), cy + 5.0 * math.sin(a + b))], 'aura')
    D.trait(cercle(R - 3.7), .6, 'roue')                                                   # l'anneau intérieur
    # les huit pointes rayonnantes (les quatre grandes en croix)
    for i in range(8):
        a = math.pi / 2 * (i / 2) - math.pi / 2 if i % 2 == 0 else math.pi / 4 * i - math.pi / 2
        lg = 4.0 if i % 2 == 0 else 2.8
        b = .16 if i % 2 == 0 else .12
        D.poly([(cx + (R + .4) * math.cos(a - b), cy + (R + .4) * math.sin(a - b)),
                (cx + (R + lg) * math.cos(a), cy + (R + lg) * math.sin(a)),
                (cx + (R + .4) * math.cos(a + b), cy + (R + .4) * math.sin(a + b))], 'roue')
    D.trait(cercle(R), 2.3, 'roue')                                                       # le grand anneau
    # les huit joyaux sertis (saphirs et rubis en alternance)
    for i in range(8):
        a = math.pi / 4 * i - math.pi / 2 + math.pi / 8
        x, y = cx + R * math.cos(a), cy + R * math.sin(a)
        D.poly(E(x, y, 1.75, 1.75, 16), 'orL')
        D.poly(E(x, y, 1.15, 1.15, 14), 'gemme' if i % 2 else 'rubis')
    # le grand anneau gravé, l'or qui brille (filet de lumière en haut à gauche)
    tp(D, cercle(R - .95, 120), .3, 'roue:deep', ('roue',))
    tp(D, cercle(R + .95, 120), .3, 'roue:deep', ('roue',))
    haut = [p for p in cercle(R + .75, 120) if p[0] < cx + 6 and p[1] < cy + 4]
    tp(D, sorted(haut, key=lambda p: math.atan2(p[1] - cy, p[0] - cx)), .3, 'roue:hi', ('roue',))
    for i in range(8):                                                                      # les runes gravées qui luisent
        a0 = math.pi / 4 * i - math.pi / 2 + math.pi / 8
        for k in (-2, -1, 1, 2):
            a = a0 + k * .085
            r0, r1 = R - .55, R + .45
            tp(D, [(cx + r0 * math.cos(a), cy + r0 * math.sin(a)), (cx + r1 * math.cos(a + .03 * k), cy + r1 * math.sin(a + .03 * k))],
               .3, 'gemme', ('roue',))
    for i in range(8):                                                                       # éclats sur les joyaux
        a = math.pi / 4 * i - math.pi / 2 + math.pi / 8
        x, y = cx + R * math.cos(a), cy + R * math.sin(a)
        D.px(L, [(P_(x - .5), P_(y - .5), ('gemme' if i % 2 else 'rubis') + ':hi')])
    for (x, y) in ((cx - R * .72, cy - R * .72), (cx - R * .2, cy - R - .2), (cx - R - .1, cy - R * .2)):
        etoile(D, x, y)


def etoile(D, x, y):
    """Un éclat de lumière sur l'or (une petite croix)."""
    X, Y = P_(x), P_(y)
    D.px(L, [(X, Y, 'roue:hi'), (X - 1, Y, 'roue:hi'), (X + 1, Y, 'roue:hi'), (X, Y - 1, 'roue:hi'), (X, Y + 1, 'roue:hi'),
             (X, Y - 2, 'aura:hi'), (X, Y + 2, 'aura:hi')])


# ---- LES TÊTES DE DRAGON BLANC ---------------------------------------------
def tete_dragon(D, cx, cy, m, v='normale', majeur=False):
    """Une tête de dragon blanc, de profil (vers la droite) : grandes cornes
    doubles, crête d'épines, crâne, arcade, mâchoires, collerette, œil bleu
    qui brille."""
    K.fuseau(D, [(cx - 1.0, cy - 2.2, 1.9), (cx - 5.0, cy - 5.2, 1.2), (cx - 8.8, cy - 6.2, .3)], m)  # grande corne
    K.fuseau(D, [(cx - 1.8, cy - .4, 1.5), (cx - 6.2, cy - 1.4, .9), (cx - 9.0, cy - .6, .25)], m)   # corne basse
    for k in range(3):                                                                       # la crête d'épines
        bx, by = cx - .4 - k * 1.5, cy - 2.6 + k * .5
        D.poly([(bx - .7, by + .4), (bx - 1.6 - k * .3, by - 2.4 + k * .3), (bx + .6, by + .1)], m)
    D.poly([(cx - 1.6, cy + 1.0), (cx - 5.0, cy + 3.8), (cx - 3.6, cy + 4.0), (cx - 1.0, cy + 2.6)], m)  # collerette
    D.poly(E(cx, cy, 3.4, 2.8), m)
    if v == 'rugit':
        D.poly([(cx + 1.0, cy - 2.4), (cx + 4.6, cy - 2.2), (cx + 7.8, cy - 1.4), (cx + 8.0, cy + .2), (cx + 1.4, cy + .6)], m)
        D.poly([(cx + 1.4, cy + .4), (cx + 7.6, cy + .2), (cx + 7.0, cy + 3.8), (cx + 1.4, cy + 2.8)], 'gueule')
        D.poly([(cx + 1.0, cy + 2.4), (cx + 7.0, cy + 3.6), (cx + 6.4, cy + 4.8), (cx + .8, cy + 3.6)], m)
    else:
        D.poly([(cx + 1.0, cy - 2.4), (cx + 4.6, cy - 2.2), (cx + 7.8, cy - 1.3), (cx + 8.0, cy + .5),
                (cx + 6.8, cy + 1.0), (cx + 1.2, cy + 1.6)], m)                             # la mâchoire du haut
        D.poly([(cx + 1.2, cy + 1.2), (cx + 6.6, cy + .8), (cx + 6.2, cy + 2.0), (cx + 1.0, cy + 2.8)], m)  # du bas
    # le dessin à la main : arcade, chanfrein, joue, naseau, crocs, nervures
    s = (m,)
    tp(D, [(cx - .6, cy - 2.6), (cx + 1.4, cy - 2.9), (cx + 3.4, cy - 2.4)], .6, m + ':shade', s)       # l'arcade
    tp(D, [(cx - 2.4, cy - 2.1), (cx - .4, cy - 3.0)], .35, m + ':hi', s)
    tp(D, [(cx + 3.6, cy - 2.4), (cx + 7.4, cy - 1.5)], .35, m + ':hi', s)                              # le chanfrein
    tp(D, [(cx - 2.6, cy + 1.2), (cx - .6, cy + 2.4), (cx + 1.6, cy + 2.4)], .45, m + ':shade', s)      # la joue
    tp(D, [(cx - 1.6, cy - 2.4), (cx - 5.0, cy - 4.8)], .3, m + ':shade', s)                            # nervures
    tp(D, [(cx - 2.2, cy - .2), (cx - 6.0, cy - 1.0)], .3, m + ':shade', s)
    tp(D, [(cx - 2.2, cy + 1.6), (cx - 4.2, cy + 3.4)], .3, m + ':shade', s)
    poly_px(D, L, E(cx + 7.0, cy - .9, .38, .26, 6), m + ':deep', sur=s)                               # le naseau
    if v != 'rugit':
        tp(D, [(cx + 2.0, cy + 1.3), (cx + 7.4, cy + .8)], .35, m + ':deep', s)                       # la gueule close
        for x in (cx + 3.6, cx + 5.6):
            poly_px(D, L, [(x, cy + 1.0), (x + .6, cy + .9), (x + .3, cy + 2.0)], m + ':hi', sur=s)  # les crocs
    else:
        for i in range(4):
            x = cx + 2.2 + i * 1.4
            poly_px(D, L, [(x, cy + .5), (x + .6, cy + .5), (x + .3, cy + 1.6)], m + ':hi', sur=('gueule',))
            poly_px(D, L, [(x + .4, cy + 3.6), (x + 1.0, cy + 3.8), (x + .6, cy + 2.7)], m + ':hi', sur=('gueule',))
    # l'œil en amande qui brille (pixels du 176), un halo bleu devant
    x0, y0 = P_(cx + 1.4) - 6, P_(cy - 1.2) - 2
    D.motif(L, x0, y0, ["  kKKKKKKKKk   ",
                        " KKssssssssKk  ",
                        " kHooooooPos++ ",
                        "  soooooPPoo+++",
                        "   kssssssk +  "],
            {'k': m + ':deep', 'K': m + ':out', 's': 'oeil:shade', 'o': 'oeil', 'H': 'oeil:hi', 'P': 'oeil:deep',
             '+': 'oeil:hi'}, sur=s)


def cou(D, spine, m, larg):
    """Les plaques de la gorge (vers l'avant) et les épines de la nuque."""
    for i in range(len(spine) - 1):
        (ax, ay), (bx, by) = spine[i], spine[i + 1]
        n = max(1, int(math.hypot(bx - ax, by - ay) / 1.6))
        for j in range(n):
            u = j / n
            x, y = ax + (bx - ax) * u, ay + (by - ay) * u
            dx, dy = bx - ax, by - ay
            l = math.hypot(dx, dy) or 1
            nx, ny = dy / l, -dx / l
            if nx < 0: nx, ny = -nx, -ny
            w = larg(i + u)
            tp(D, [(x + nx * w * .14, y + ny * w * .14), (x + nx * w * .44, y + ny * w * .44 + .3)], .26, m + ':shade', (m,))
            tp(D, [(x + nx * w * .14, y + ny * w * .14 - .35), (x + nx * w * .4, y + ny * w * .4 - .1)], .22, m + ':hi', (m,))


def epines(D, spine, m, larg, n=5):
    for i in range(n):
        t = (i + .5) / n
        k = min(int(t * (len(spine) - 1)), len(spine) - 2)
        u = t * (len(spine) - 1) - k
        (ax, ay), (bx, by) = spine[k], spine[k + 1]
        x, y = ax + (bx - ax) * u, ay + (by - ay) * u
        dx, dy = bx - ax, by - ay
        l = math.hypot(dx, dy) or 1
        nx, ny = -dy / l, dx / l
        if nx > 0: nx, ny = -nx, -ny
        w = larg(t) / 2 - .3
        bx_, by_ = x + nx * w, y + ny * w
        D.poly([(bx_ - dx / l * .9, by_ - dy / l * .9), (bx_ + nx * 2.4 - dx / l * .7, by_ + ny * 2.4 - dy / l * .7),
                (bx_ + dx / l * .6, by_ + dy / l * .6)], m)


# ---- LES AILES DE RATHALOS -------------------------------------------------
def aile(D, racine, coude, poignet, doigts):
    corps_ = (racine[0] + (doigts[-1][0] - racine[0]) * .3, racine[1] + 7.0)
    panneaux = []
    for i in range(len(doigts) - 1):
        a_, b_ = doigts[i], doigts[i + 1]
        m = ((a_[0] + b_[0]) / 2 * .78 + poignet[0] * .22, (a_[1] + b_[1]) / 2 * .78 + poignet[1] * .22)
        D.poly([poignet, a_, m, b_], 'aile' if i % 2 else 'aile2')
        panneaux.append((a_, m, b_))
    m = ((doigts[-1][0] + corps_[0]) / 2 * .8 + coude[0] * .2, (doigts[-1][1] + corps_[1]) / 2 * .8 + coude[1] * .2)
    D.poly([racine, coude, poignet, doigts[-1], m, corps_], 'aile')
    panneaux.append((doigts[-1], m, corps_))
    # le bord de fuite assombri (le dégradé vers le bord), les chevrons noirs
    for (a_, mm, b_) in panneaux:
        for t, e, mat in ((.0, 1.0, 'aile:deep'), (.0, .45, 'aile:out')):
            tp(D, [a_, mm, b_], e, mat, ('aile', 'aile2'))
        tp(D, [(a_[0] + (mm[0] - a_[0]) * .2 + (poignet[0] - a_[0]) * .2, a_[1] + (mm[1] - a_[1]) * .2 + (poignet[1] - a_[1]) * .2),
               (b_[0] + (mm[0] - b_[0]) * .2 + (poignet[0] - b_[0]) * .2, b_[1] + (mm[1] - b_[1]) * .2 + (poignet[1] - b_[1]) * .2)],
           .5, 'aile:shade', ('aile', 'aile2'))
    for (x, y) in doigts[:3]:                                                               # les bouts noirs
        dx, dy = x - poignet[0], y - poignet[1]
        D.poly([(x, y), (x - dx * .28 + dy * .1, y - dy * .28 - dx * .1), (x - dx * .28 - dy * .1, y - dy * .28 + dx * .1)],
               'bout')
    K.fuseau(D, [(racine[0], racine[1], 2.8), (coude[0], coude[1], 2.2), (poignet[0], poignet[1], 1.8)], 'os')
    for (x, y) in doigts:
        K.fuseau(D, [(poignet[0], poignet[1], 1.4), (x, y, .4)], 'os', bout_rond=False)
    D.poly([poignet, (poignet[0] + .6, poignet[1] - 3.2), (poignet[0] + 1.4, poignet[1] - .2)], 'orL')  # la griffe
    for t in (.3, .6):                                                                       # les ergots de l'os
        x, y = racine[0] + (coude[0] - racine[0]) * t, racine[1] + (coude[1] - racine[1]) * t
        D.poly([(x - .6, y - .3), (x - .2 - (1.6 if x < 23 else -1.6) * .6, y - 1.8), (x + .5, y - .2)], 'os')
    # les nervures et les os éclairés
    s = ('aile', 'aile2')
    for i in range(len(doigts) - 1):
        a_, b_ = doigts[i], doigts[i + 1]
        mm = ((a_[0] + b_[0]) / 2 * .78 + poignet[0] * .22, (a_[1] + b_[1]) / 2 * .78 + poignet[1] * .22)
        p1 = (poignet[0] + (mm[0] - poignet[0]) * .45, poignet[1] + (mm[1] - poignet[1]) * .45)
        tp(D, [poignet, p1, (mm[0] + (a_[0] - mm[0]) * .3, mm[1] + (a_[1] - mm[1]) * .3)], .3, 'aile:deep', s)
        tp(D, [p1, (mm[0] + (b_[0] - mm[0]) * .3, mm[1] + (b_[1] - mm[1]) * .3)], .25, 'aile:deep', s)
        tp(D, [(poignet[0] + (mm[0] - poignet[0]) * .2, poignet[1] + (mm[1] - poignet[1]) * .2),
               (poignet[0] + (mm[0] - poignet[0]) * .55, poignet[1] + (mm[1] - poignet[1]) * .55 - .6)], .3, 'aile:hi', s)
    for (x, y) in doigts:
        tp(D, [(poignet[0] - .3, poignet[1] - .3), (poignet[0] + (x - poignet[0]) * .8 - .3,
                                                     poignet[1] + (y - poignet[1]) * .8 - .3)], .3, 'os:hi', ('os',))
    tp(D, [(racine[0] - .5, racine[1] - 1.0), (coude[0] - .5, coude[1] - .8), (poignet[0] - .3, poignet[1] - .6)],
       .4, 'os:hi', ('os',))


# ---- LE TITAN (Exodia) -----------------------------------------------------
def chaine(D, pts, sceau=True):
    """Une chaîne brisée : maillons alternés, le dernier ouvert, une plaque de
    sceau d'or gravée d'une rune bleue."""
    D.trait(list(pts[:-1]), .5, 'fer:shade')
    for i, (x, y) in enumerate(pts[:-1]):
        if i % 2: D.trait([(x - .8, y), (x + .8, y)], 1.0, 'fer')
        else: D.poly(E(x, y, .9, 1.1, 12), 'fer')
        D.px(L, [(P_(x) - 1, P_(y) - 1, 'fer:hi')])
    x, y = pts[-1]
    D.trait([(x - .6, y - 1.0), (x - .9, y + .2), (x - .2, y + 1.0)], .5, 'fer')                 # le maillon cassé
    D.trait([(x + .5, y - .6), (x + .8, y + .6)], .5, 'fer')
    if sceau:
        D.poly([(x - 1.4, y + 1.4), (x + 1.4, y + 1.4), (x + 1.2, y + 3.6), (x, y + 4.4), (x - 1.2, y + 3.6)], 'orL')
        tp(D, [(x - .6, y + 2.0), (x + .6, y + 2.4), (x - .4, y + 3.0), (x + .4, y + 3.4)], .3, 'gemme:hi', ('orL',))


def bras_titan(D, pts, delto, haut, avant, sens=1):
    (ex, ey), (cx_, cy_), (mx, my) = pts
    D.poly(K.ovale(ex, ey + .4, 3.8, 3.4), delto)
    K.fuseau(D, [(ex, ey, 5.4), ((ex + cx_) / 2, (ey + cy_) / 2, 5.2), (cx_, cy_, 4.2)], haut)
    K.fuseau(D, [(cx_, cy_, 4.2), (cx_ + (mx - cx_) * .4, cy_ + (my - cy_) * .4, 4.8), (mx, my, 3.6)], avant)
    by = cy_ + (my - cy_) * .7
    bx = cx_ + (mx - cx_) * .7
    D.poly(K.ovale(bx, by, 2.9, 1.7), 'orL')                                               # le bracelet d'or
    D.trait([(bx - 2.5, by + .6), (bx + 2.5, by + .6)], .4, 'orL:deep')
    D.poly(K.ovale(mx + .2, my + 1.6, 2.8, 2.5), avant)                                    # le poing
    for d in (-1.2, 0, 1.2):
        D.trait([(mx + d + .6 * sens, my + .8), (mx + d + .8 * sens, my + 3.2)], .35, avant + ':deep')
    # la séparation du deltoïde, le biceps, le pli du coude
    s = (delto, haut, avant)
    tp(D, [(ex - 3.4 * sens, ey + 1.4), (ex - 1.6 * sens, ey + 3.4), (ex + .8 * sens, ey + 3.8), (ex + 3.0 * sens, ey + 2.6)],
       .55, delto + ':shade', s)
    mx_, my_ = (ex + cx_) / 2, (ey + cy_) / 2
    tp(D, [(mx_ + 1.6, my_ - 1.4), (cx_ + 1.4, cy_ - .6)], .45, haut + ':shade', s)
    tp(D, [(cx_ - 2.6, cy_ + .4), (cx_, cy_ + .9), (cx_ + 2.4, cy_ + .2)], .5, avant + ':deep', s)
    tp(D, [(cx_ + 1.8, cy_ + 1.8), (cx_ + (mx - cx_) * .55 + 1.6, cy_ + (my - cy_) * .55)], .4, avant + ':shade', s)
    tp(D, [(bx - 2.2, by - .8), (bx + 1.4, by - 1.0)], .35, 'orL:hi', ('orL',))
    for dx in (-1.6, 0, 1.6):
        poly_px(D, L, E(bx + dx, by + .1, .3, .3, 6), 'gemme', sur=('orL',))
    # le sceau lumineux de l'avant-bras (une rune en zigzag)
    x0, y0 = cx_ + (mx - cx_) * .25, cy_ + (my - cy_) * .25
    tp(D, [(x0 - .8, y0 - .6), (x0 + .4, y0 + .2), (x0 - .4, y0 + 1.0), (x0 + .8, y0 + 1.8)], .35, 'gemme', (avant,))
    tp(D, [(x0 - .8, y0 - .6), (x0 + .4, y0 + .2)], .2, 'gemme:hi', (avant, 'gemme'))
    return bx, by


def jambe_titan(D, pts, cuisse, mollet, pied, x_pied):
    (hx, hy), (gx, gy), (cx_, cy_) = pts
    K.fuseau(D, [(hx + .4, hy - .6, 7.2), ((hx + gx) / 2, (hy + gy) / 2, 6.6), (gx, gy, 4.8)], cuisse)
    K.fuseau(D, [(gx, gy, 4.6), (gx + (cx_ - gx) * .35 - .3, gy + (cy_ - gy) * .35, 5.2), (cx_, cy_, 3.6)], mollet)
    D.poly(K.ovale(gx, gy + .2, 2.4, 1.8), mollet)                                         # le genou
    D.poly(K.ovale(cx_, cy_ - 1.4, 2.9, 1.1), 'orL')                                        # l'anneau de cheville
    D.poly([(cx_ - 3.0, cy_ - .6), (cx_ + 3.4, cy_ - .6), (x_pied + 3.6, 59.0), (x_pied + 3.4, 60.0),
            (cx_ - 3.6, 60.0), (cx_ - 3.6, 58.4)], pied)
    for x in (x_pied, x_pied + 2.0, x_pied + 3.8):
        D.poly([(x - .6, 59.8), (x + .4, 58.6), (x + 1.2, 60.0)], 'orL')                    # les griffes
    s = (cuisse, mollet)
    tp(D, [(hx + 1.4, hy + 1.6), (gx + 1.2, gy - 2.6)], .5, cuisse + ':shade', s)
    tp(D, [(gx - 1.8, gy - 2.0), (gx - .2, gy - 1.0), (gx + 1.4, gy - 1.8)], .45, cuisse + ':shade', s)
    tp(D, [(gx - 1.6, gy + 1.2), (gx, gy + 1.9), (gx + 1.6, gy + 1.2)], .5, mollet + ':shade', s)
    tp(D, [(gx + 1.6, gy + 2.6), (cx_ + 1.4, cy_ - 2.6)], .45, mollet + ':shade', s)
    tp(D, [(cx_ - 2.4, cy_ - 1.9), (cx_ + 2.2, cy_ - 2.1)], .3, 'orL:hi', ('orL',))
    # le sceau lumineux de la cuisse
    x0, y0 = hx + (gx - hx) * .45 - .6, hy + (gy - hy) * .45
    tp(D, [(x0 - .6, y0 - 1.6), (x0 + .6, y0 - .6), (x0 - .6, y0 + .4), (x0 + .6, y0 + 1.4)], .35, 'gemme', (cuisse,))


def epauliere(D, x, y, s):
    for a in (-165, -135, -105):
        r = math.radians(a)
        D.poly([(x + 2.6 * math.cos(r - .3), y + 2.0 * math.sin(r - .3)), (x + 8.6 * math.cos(r), y + 7.0 * math.sin(r)),
                (x + 2.6 * math.cos(r + .3), y + 2.0 * math.sin(r + .3))], 'ventre')
    D.poly(K.ovale(x + .4, y + 2.8, 4.2 * s, 1.8, -8), 'orL')
    D.poly(K.ovale(x, y, 4.4 * s, 2.9, -8), 'or')
    D.trait([(x - 4.0 * s, y + 1.2), (x - 1.0, y + 2.0), (x + 4.0 * s, y + 1.2)], .6, 'or:deep')
    D.trait([(x - 3.6 * s, y + 3.6), (x + 4.0 * s, y + 3.2)], .5, 'orL:deep')
    D.trait([(x - 3.4 * s, y - .6), (x - 1.4, y - 2.2), (x + 1.6, y - 2.4)], .5, 'or:hi')
    for dx in (-3.0 * s, 3.0 * s):
        D.poly(E(x + dx, y + .4, .4, .4, 6), 'orL:deep')
    D.poly(E(x - .2, y - .2, 1.1, 1.0, 12), 'gemme')
    poly_px(D, L, E(x - .5, y - .5, .4, .35, 6), 'gemme:hi', sur=('gemme',))


def coiffe(D, cx, cy):
    """L'éventail d'or d'Exodia, plus grand, chaque lame gravée, la gemme
    frontale en losange."""
    for i in range(7):
        a = math.radians(-178 + i * 23)
        lg = 9.4 if i in (2, 3, 4) else 8.2
        D.poly([(cx - 1.2, cy - .6), (cx - 1.2 + lg * math.cos(a - .12), cy - .6 + lg * math.sin(a - .12)),
                (cx - 1.2 + (lg + .8) * math.cos(a + .02), cy - .6 + (lg + .8) * math.sin(a + .02)),
                (cx - 1.2 + lg * math.cos(a + .14), cy - .6 + lg * math.sin(a + .14))], 'or')
    D.poly(E(cx - 1.2, cy - .6, 4.8, 3.8), 'or')
    for i in range(7):
        a = math.radians(-178 + i * 23)
        lg = 9.0 if i in (2, 3, 4) else 7.8
        tp(D, [(cx - 1.2 + 4.2 * math.cos(a), cy - .6 + 4.2 * math.sin(a)),
               (cx - 1.2 + lg * math.cos(a), cy - .6 + lg * math.sin(a))], .3, 'or:deep', ('or',))
        tp(D, [(cx - 1.2 + 4.4 * math.cos(a - .07), cy - .6 + 4.4 * math.sin(a - .07)),
               (cx - 1.2 + (lg - .6) * math.cos(a - .07), cy - .6 + (lg - .6) * math.sin(a - .07))], .25, 'or:hi', ('or',))


def torse_sculpte(D):
    """Le torse détaillé comme les têtes : pectoraux sculptés (lumière en haut
    à gauche, ombre portée dessous), sillon du sternum, six abdos en dégradé
    sur le ventre d'Arceus, les gravures d'or d'Exodia qui luisent, le sceau
    au centre."""
    c = ('corps', 'pecA', 'pecB')
    for (x, y, rx, ry) in ((19.6, 27.6, 4.8, 3.4), (27.0, 27.4, 4.4, 3.2)):           # les pectoraux
        haut = [(x + rx * .92 * math.cos(a), y + ry * .92 * math.sin(a)) for a in [math.radians(d) for d in range(200, 300, 12)]]
        tp(D, haut, .45, 'pecA:hi' if x < 23 else 'pecB:hi', c)
        bas = [(x + rx * .95 * math.cos(a), y + ry * .95 * math.sin(a)) for a in [math.radians(d) for d in range(20, 160, 12)]]
        tp(D, bas, .7, 'corps:deep', c)
        tp(D, [(x - rx * .3, y + ry * .3), (x + rx * .4, y + ry * .45)], .5, 'corps:shade', c)
    tp(D, [(23.2, 24.6), (23.2, 31.4)], .5, 'corps:deep', c)                              # le sternum
    # les six abdos : sillons creusés, chaque bloc éclairé en haut à gauche
    v = ('ventre',)
    for y in (33.3, 35.7, 38.0):                                                            # chaque bloc en volume
        for x in (21.1, 25.1):
            D.poly(K.ovale(x, y, 1.75, 1.15, 0, 18), 'ventre')
    tp(D, [(23.0, 32.0), (23.0, 39.4)], .5, 'ventre:deep', v)
    for y in (34.4, 36.8):
        tp(D, [(19.4, y), (22.8, y + .2)], .45, 'ventre:deep', v)
        tp(D, [(23.2, y + .2), (26.8, y)], .45, 'ventre:deep', v)
    for y0 in (32.2, 34.8, 37.2):
        for x0, x1 in ((19.6, 22.4), (23.6, 26.4)):
            tp(D, [(x0 + .2, y0 + .6), (x0 + .6, y0 + .2), (x1 - .6, y0 + .2)], .35, 'ventre:hi', v)
            tp(D, [(x1 - .3, y0 + .8), (x1 - .4, y0 + 1.8), (x0 + .8, y0 + 2.0)], .35, 'ventre:shade', v)
    tp(D, [(19.2, 32.0), (19.6, 39.4)], .5, 'ventre:shade', v)
    tp(D, [(26.8, 32.0), (26.4, 39.4)], .6, 'ventre:shade', v)
    # les gravures d'Exodia : des sillons d'or des épaules aux flancs, des runes
    for s in (-1, 1):
        x0 = 23.2 + s * 7.6
        pts = [(x0, 29.6), (23.2 + s * 6.6, 32.4), (23.2 + s * 5.4, 35.0), (23.2 + s * 5.0, 38.4)]
        tp(D, pts, .5, 'corps:deep', c)
        tp(D, pts, .3, 'orL', c)
        for (x, y) in pts[1:3]:
            poly_px(D, L, E(x, y, .35, .35, 6), 'gemme:hi', sur=c)
    # le sceau au centre (plexus) : anneau d'or, gemme, quatre rayons
    D.poly(E(23.2, 31.6, 1.9, 1.9, 18), 'orL')
    D.poly(E(23.2, 31.6, 1.2, 1.2, 14), 'gemme')
    for a in (0, 90, 180, 270):
        r = math.radians(a)
        tp(D, [(23.2 + 2.0 * math.cos(r), 31.6 + 2.0 * math.sin(r)), (23.2 + 2.9 * math.cos(r), 31.6 + 2.9 * math.sin(r))],
           .35, 'orL', None)
    poly_px(D, L, E(22.8, 31.2, .4, .35, 6), 'gemme:hi', sur=('gemme',))


# ---- LE DESSIN ---------------------------------------------------------------
def formes(nom='normale'):
    v = POSES[nom]['visage']
    D = Dessin(MAT)

    D.calque('Ailes', 'Ailes')
    aile(D, (18.0, 23.0), (12.4, 14.4), (6.4, 8.0), [(1.2, 2.6), (.8, 13.0), (2.0, 22.4), (7.0, 29.4)])
    aile(D, (29.0, 22.4), (35.0, 13.0), (40.0, 6.6), [(44.6, 1.8), (45.0, 10.4), (44.0, 18.4), (38.4, 25.0)])

    D.calque('Roue', 'Roue')                     # la roue sacrée, devant les ailes, derrière les têtes
    roue(D)

    D.calque('Cou loin', 'Cou loin')
    SL = [(19.0, 24.0), (14.6, 20.4), (11.4, 17.6)]
    epines(D, SL, 'couL', lambda t: 5.4 - t * 1.8)
    K.fuseau(D, [(19.0, 24.0, 5.4), (14.6, 20.4, 4.2), (11.4, 17.6, 3.4), (10.6, 16.6, 3.2)], 'couL')
    tete_dragon(D, 10.2, 15.2, 'couL')
    cou(D, SL, 'couL', lambda t: 5.4 - t * .9)

    D.calque('Bras lointain', 'Bras lointain')
    bx, by = bras_titan(D, BRAS['B'], 'deltoB', 'brasB', 'avantB')
    chaine(D, [(bx + 1.8, by + 1.2), (bx + 2.6, by + 2.8), (bx + 3.0, by + 4.6), (bx + 3.2, by + 6.4), (bx + 3.3, by + 7.8)])
    epauliere(D, 28.4, 24.2, .8)

    D.calque('Jambe lointaine', 'Jambe lointaine')
    jambe_titan(D, JAMBE['B'], 'cuisseB', 'molletB', 'piedB', 30.0)
    D.calque('Jambe proche', 'Jambe proche')
    jambe_titan(D, JAMBE['A'], 'cuisseA', 'molletA', 'piedA', 20.4)
    chaine(D, [(14.6, 55.4), (13.2, 56.4), (12.2, 57.8), (11.6, 59.2)], sceau=False)

    # le torse de titan, le ventre d'Arceus, le gorgerin d'or, la ceinture
    D.calque('Corps', 'Corps')
    epines(D, [(22.8, 24.4), (23.4, 19.0), (24.4, 14.4)], 'couM', lambda t: 6.0 - t * 2.0)
    D.poly([(13.4, 23.6), (17.0, 21.4), (28.6, 21.0), (32.4, 23.2), (31.8, 30.0), (29.4, 36.0), (28.4, 42.4),
            (17.4, 42.4), (16.4, 36.0), (14.2, 30.0)], 'corps')
    D.poly(K.ovale(19.6, 27.6, 4.8, 3.4, -6), 'pecA')
    D.poly(K.ovale(27.0, 27.4, 4.4, 3.2, 6), 'pecB')
    D.trait([(15.6, 30.4), (19.6, 31.2), (23.0, 30.2)], .4, 'corps:deep')
    D.trait([(23.4, 30.2), (27.2, 30.8), (30.6, 29.6)], .4, 'corps:deep')
    D.poly([(19.0, 31.8), (27.4, 31.6), (26.6, 41.8), (19.6, 42.0)], 'ventre')
    # la ceinture d'or et ses tassettes, la boucle à l'œil
    for x0, x1 in ((16.4, 21.8), (24.2, 29.6)):
        D.poly([(x0, 41.6), (x1, 41.6), (x1 - .6, 46.4), ((x0 + x1) / 2, 47.4), (x0 + .4, 46.0)], 'or')
        D.trait([(x0 + .6, 43.0), (x1 - .6, 43.0)], .35, 'or:deep')
    D.poly([(16.2, 39.6), (29.8, 39.6), (29.6, 42.2), (16.4, 42.2)], 'or')
    D.poly([(20.6, 38.8), (25.6, 38.8), (24.8, 42.6), (23.1, 43.8), (21.4, 42.6)], 'or')
    D.poly(E(23.1, 40.6, 1.6, .9, 14), 'gemme')
    D.poly(E(23.1, 40.6, .5, .6, 8), 'gueule')
    # le cou du milieu
    K.fuseau(D, [(22.8, 24.4, 6.0), (23.4, 19.0, 4.6), (24.4, 14.4, 3.6), (25.0, 12.0, 3.4)], 'couM')
    # le gorgerin d'or gravé sur le haut du torse, sa gemme
    D.poly([(15.8, 22.6), (19.0, 21.2), (27.6, 21.0), (31.0, 22.4), (29.0, 25.0), (25.4, 26.8), (23.2, 28.6),
            (21.0, 26.8), (17.4, 25.2)], 'or')
    D.poly(E(23.2, 25.0, 1.5, 1.5, 14), 'orL')
    D.poly(E(23.2, 25.0, 1.05, 1.05, 12), 'gemme')
    # le dessin à la main du torse
    c = ('corps', 'pecA', 'pecB')
    tp(D, [(16.4, 25.6), (19.8, 26.4)], .45, 'corps:shade', c)
    tp(D, [(23.2, 29.4), (23.2, 31.0)], .45, 'corps:deep', c)
    for y in (31.4, 33.2, 35.0):
        tp(D, [(28.4, y), (30.2, y - .7)], .4, 'corps:shade', c)
    tp(D, [(18.4, 36.0), (18.8, 39.4)], .4, 'corps:shade', c)
    tp(D, [(27.8, 36.0), (27.4, 39.4)], .4, 'corps:shade', c)
    torse_sculpte(D)
    tp(D, [(16.6, 22.6), (19.2, 21.6), (27.4, 21.4)], .3, 'or:hi', ('or',))                    # le gorgerin
    tp(D, [(17.8, 24.4), (21.0, 25.8), (23.2, 27.2), (25.4, 25.8), (28.6, 24.2)], .3, 'or:deep', ('or',))
    for x in (18.6, 20.6, 25.8, 27.8):                                                          # ses runes
        tp(D, [(x, 22.6), (x + .3, 23.4)], .3, 'gemme:hi', ('or',))
    poly_px(D, L, E(22.8, 24.6, .45, .4, 6), 'gemme:hi', sur=('gemme',))
    tp(D, [(16.8, 40.0), (29.4, 40.0)], .3, 'or:hi', ('or',))
    tp(D, [(24.6, 22.6), (24.8, 18.0), (25.4, 14.6)], .4, 'couM:shade', ('couM',))
    cou(D, [(22.8, 24.4), (23.4, 19.0), (24.4, 14.4)], 'couM', lambda t: 6.0 - t * 1.2)

    # la tête du milieu, sous l'éventail d'or, la gemme frontale
    D.calque('Tête', 'Tête')
    cx, cy = 25.0, 10.6
    coiffe(D, cx, cy)
    tete_dragon(D, cx, cy, 'tete', v, majeur=True)
    D.trait([(cx - 3.2, cy - 2.7), (cx + 1.8, cy - 2.7)], .8, 'orL')                         # le bandeau
    D.poly([(cx - .6, cy - 5.0), (cx + .6, cy - 3.4), (cx - .6, cy - 1.8), (cx - 1.8, cy - 3.4)], 'orL')  # la gemme frontale
    D.poly([(cx - .6, cy - 4.5), (cx + .2, cy - 3.4), (cx - .6, cy - 2.3), (cx - 1.4, cy - 3.4)], 'gemme')
    poly_px(D, L, [(cx - 1.0, cy - 3.8), (cx - .6, cy - 4.3), (cx - .4, cy - 3.6)], 'gemme:hi', sur=('gemme',))
    tp(D, [(cx - 3.0, cy - 3.0), (cx + 1.4, cy - 3.0)], .3, 'orL:hi', ('orL',))
    etoile(D, cx - 4.0, cy - 6.0)

    D.calque('Cou pres', 'Cou pres')
    SP = [(29.0, 23.6), (33.0, 22.6), (36.6, 21.8)]
    epines(D, SP, 'couP', lambda t: 5.0 - t * 1.4)
    K.fuseau(D, [(29.0, 23.6, 5.0), (33.0, 22.6, 4.2), (36.6, 21.8, 3.6), (37.6, 21.2, 3.4)], 'couP')
    tete_dragon(D, 38.4, 20.4, 'couP')
    cou(D, SP, 'couP', lambda t: 5.0 - t * .8)

    D.calque('Bras proche', 'Bras proche')
    bx, by = bras_titan(D, BRAS['A'], 'deltoA', 'brasA', 'avantA', -1)
    chaine(D, [(bx - 2.2, by + 1.2), (bx - 3.0, by + 3.0), (bx - 3.6, by + 4.8), (bx - 3.8, by + 6.6), (bx - 3.6, by + 8.4),
               (bx - 3.4, by + 9.8)])
    epauliere(D, 16.4, 23.8, 1.0)
    return D


F = L / 128.0         # les décalages des poses, à la taille du 176
K.monter(MOI, base=(176, 220),
         parties=['Ailes', 'Roue', 'Cou loin', 'Bras lointain', 'Jambe lointaine', 'Jambe proche', 'Corps', 'Tête',
                  'Cou pres', 'Bras proche'],
         visages=('rugit',), bras=BRAS, jambes=JAMBE, genou=49.6, racine=(22.6, 41.0), tete=(23.6, 20.0),
         fond=[('ailes', 'torse', (23.0, 23.0), 'Ailes'), ('roue', 'torse', ROUE[:2], 'Roue'),
               ('cou_l', 'torse', (19.0, 23.0), 'Cou loin')],
         milieu=[('cou_p', 'torse', (29.0, 24.0), 'Cou pres')],
         peindre=(('Corps', 'torse'), ('Jambe proche', 'cuisse_p'), ('Jambe lointaine', 'cuisse_l')), redresser=0)
P, bras, RL, RP, REPOS = MOI.P, MOI.bras, MOI.RL, MOI.RP, MOI.REPOS
FANTOME = {'couleur': '#f6d04a', 'force': .8, 'opacite': .4}


def cache_permis(nom, dev):
    if nom in ('roue', 'ailes', 'cou_l', 'cou_p'): return False
    if nom in ('torse', 'tete') and dev.startswith('bras_p'): return False
    if nom.startswith(('cuisse', 'tibia')) and dev in ('torse', 'bras_p_avant', 'bras_p_haut'): return False
    return True


def vivant(nom, t):
    if nom.startswith('course'): return {'ailes': 6 * math.sin(4 * math.pi * t)}
    if nom in ('dash', 'plongeon', 'dash_arriere'): return {'ailes': -10}
    return {}


def trois_tetes(i):
    t = i / 8
    s = math.sin(2 * math.pi * t)
    return P({'cou_l': 6 * math.sin(2 * math.pi * (t + .33)), 'tete': -4 * s, 'cou_p': 6 * math.sin(2 * math.pi * (t + .66)),
              'ailes': -4 + 5 * math.sin(2 * math.pi * (t - .15)), 'torse': 1.5 * s, 'roue': 3 * math.sin(2 * math.pi * (t + .5))},
             bras('l', RL[0] + 4 * s, RL[1] + 6 * s), bras('p', RP[0] - 4 * s, RP[1] - 6 * s),
             sy=1 + .012 * s, y=-.3 * s * F)


ATTENTE = [(i / 8, trois_tetes(i)) for i in range(8)]
LANCER = [
    (0, P({'torse': -10, 'tete': -10, 'cou_l': -12, 'cou_p': -8, 'ailes': -12, 'cuisse_p': 10, 'cuisse_l': -8},
          bras('l', 170, 100, -10), bras('p', -110, -150, -10), rot=-4, x=-2 * F)),
    (.3, P({'torse': 12, 'tete': 14, 'cou_l': 16, 'cou_p': 18, 'ailes': 8, 'cuisse_p': -16, 'cuisse_l': 14},
           bras('l', 150, 130, 12), bras('p', 0, -6, 12), rot=5, x=3 * F)),
    (.62, P({'torse': 8, 'tete': 10, 'cou_l': 10, 'cou_p': 12, 'ailes': 4, 'cuisse_p': -12, 'cuisse_l': 10},
            bras('l', 140, 120, 8), bras('p', 10, 4, 8), rot=3, x=2 * F)),
    (1, P({}, *REPOS)),
]
CHARGE = [
    (0, P({}, *REPOS)),
    (1, P({'torse': -4, 'tete': -12, 'cou_l': -14, 'cou_p': -10, 'ailes': -18, 'cuisse_p': -8, 'tibia_p': 14,
           'cuisse_l': 10, 'tibia_l': 10},
          bras('l', -20, 160, -4), bras('p', 20, 200, -4), y=2 * F, sx=1.03, sy=.97)),
]
DASH = [
    (0, P({'torse': 6, 'ailes': -16, 'cuisse_p': -10, 'tibia_p': 20, 'cuisse_l': 8, 'tibia_l': 16},
          bras('l', 100, 80), bras('p', 80, 60), y=2 * F, sx=1.04, sy=.96)),
    (.25, P({'torse': 14, 'tete': 8, 'cou_l': 8, 'cou_p': 10, 'ailes': 16, 'cuisse_p': -30, 'tibia_p': 30,
             'cuisse_l': 24, 'tibia_l': 20}, bras('l', 140, 140, 14), bras('p', 40, 40, 14), rot=8, x=5 * F, y=-3 * F)),
    (.6, P({'torse': 12, 'tete': 6, 'cou_l': 6, 'cou_p': 8, 'ailes': -10, 'cuisse_p': -24, 'tibia_p': 26,
            'cuisse_l': 20, 'tibia_l': 18}, bras('l', 136, 136, 12), bras('p', 44, 44, 12), rot=7, x=5 * F, y=-1 * F)),
    (1, P({'torse': 3}, *REPOS, x=2 * F)),
]
K.finir(MOI, ATTENTE, LANCER, CHARGE, DASH, tenir=bras('l', 40, 0), jambes=.7, vivant=vivant, course_rot=5,
        tetes={'attente': [(0, 'normale')], 'lancer': [(0, 'rugit'), (.7, 'normale')], 'charge': [(.3, 'rugit')],
               'dash': [(0, 'rugit')]})
