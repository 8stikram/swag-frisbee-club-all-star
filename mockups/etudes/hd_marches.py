# -*- coding: utf-8 -*-
# LES MARCHES PROPRES (17/12/2026) : « course » et « course_tenir » refaites
# pour chaque perso au lieu de la foulée commune (hd_anim_commun.standard).
# Chaque fonction rend marche(phi) -> pose, phi de 0 à 1 = deux pas (la
# boucle raccorde : phi = 1 redonne phi = 0). Les 16 poses clés et les
# 8 images de la foulée commune sont gardées (même nombre d'images).
# Les pieds restent au sol : le bassin descend de ce que la jambe d'appui
# perd en hauteur en s'inclinant (jambe tendue de longueur JAMBE).
import math
import hd_anim_commun as C

P = C.pose
TAU = 2 * math.pi


def _appui(jambe, *angles):
    """La descente du bassin (en pixels, vers le bas) quand la jambe la plus
    droite fait `a` degrés : la jambe d'appui reste posée."""
    return round(jambe * (1 - max(math.cos(math.radians(a)) for a in angles)))


def appliquer(ANIMS, TENIR, marche, vivant=None):
    for nom, tenir in (('course', False), ('course_tenir', True)):
        cles = []
        for i in range(16):
            q = C.copie(marche(i / 16))
            if tenir: q['angles'].update(TENIR)
            if vivant:
                for k, v in vivant(nom, i / 16).items():
                    q['angles'].setdefault(k, v)
            cles.append((i / 16, q))
        ANIMS[nom]['cles'] = cles


def soldat(bras, RP, RL):
    """Le PAS DE PARADE : jambes raides, la jambe de devant lancée haut,
    le corps droit comme un i, le fusil à l'épaule (bras lointain figé),
    le bras proche qui balance tendu."""
    def m(phi):
        s = math.sin(TAU * phi)
        cp = -38 * max(0, s) + 14 * max(0, -s)
        cl = -38 * max(0, -s) + 14 * max(0, s)
        y = _appui(18, cp, cl)
        return P({'cuisse_p': cp, 'tibia_p': 0, 'cuisse_l': cl, 'tibia_l': 0, 'torse': 0, 'tete': 0},
                 bras('p', RP[0] - 34 * s, RP[1] - 34 * s), bras('l', RL[0], RL[1]), y=y)
    return m


def casse_noisette(bras, RP, RL):
    """Le DANDINEMENT DE BOIS : petits pas jambes presque tendues, tout le
    corps qui bascule d'un pied sur l'autre, la mâchoire qui claque à chaque
    pas posé."""
    def m(phi):
        s, c2 = math.sin(TAU * phi), math.cos(2 * TAU * phi)
        cp, cl = -16 * s, 16 * s
        claque = max(0, c2) ** 3
        return P({'cuisse_p': cp, 'tibia_p': 4 * max(0, s), 'cuisse_l': cl, 'tibia_l': 4 * max(0, -s),
                  'torse': 0, 'tete': 0, 'machoire': 22 * claque},
                 bras('p', RP[0] + 12 * s, RP[1] + 12 * s), bras('l', RL[0] - 12 * s, RL[1] - 12 * s),
                 rot=5 * s, y=_appui(18, cp, cl))
    return m


def bonhomme(bras, RP, RL):
    """Le BOND : pas de jambes, il avance par petits sauts (deux par boucle),
    écrasé à l'atterrissage, étiré en l'air ; la tête rebondit en retard,
    l'écharpe suit."""
    def m(phi):
        h = abs(math.sin(TAU * phi))                 # 0 au sol, 1 au sommet
        sol = 1 - h
        sx = 1 + .1 * sol ** 4 - .03 * h
        sy = 1 - .1 * sol ** 4 + .04 * h
        return P({'torse': 3 * math.cos(2 * TAU * phi), 'tete': -4 * math.cos(2 * TAU * phi),
                  'echarpe': 10 + 22 * h},
                 bras('p', RP - 30 * h), bras('l', RL + 30 * h), y=-round(7 * h), sx=sx, sy=sy, rot=3)
    return m


def lutin(bras, RP, RL):
    """Les PETITS PAS SAUTILLANTS : foulée courte et rapide, un petit saut à
    chaque pas, le bonnet (la tête) qui ballotte, les bras qui moulinent."""
    def m(phi):
        s, c = math.sin(TAU * phi), math.cos(TAU * phi)
        cp, cl = -22 * s, 22 * s
        saut = abs(s)
        return P({'cuisse_p': cp, 'tibia_p': 10 + 36 * max(0, c), 'cuisse_l': cl, 'tibia_l': 10 + 36 * max(0, -c),
                  'torse': 6, 'tete': 6 + 8 * math.sin(2 * TAU * phi + 1), 'drapeau': 10 + 10 * math.sin(2 * TAU * phi)},
                 bras('p', RP[0] + 40 * s, RP[1] + 60 * s, 10), bras('l', RL[0] - 30 * s, RL[1] - 30 * s, 10),
                 rot=4, y=_appui(16, cp, cl) - round(3 * saut))
    return m


def pere_noel(bras, RP, RL):
    """Le DANDINEMENT LOURD : petits pas écartés, cambré, le ventre en avant
    qui balance d'un côté à l'autre et s'écrase à chaque pas."""
    def m(phi):
        s, c2 = math.sin(TAU * phi), math.cos(2 * TAU * phi)
        cp, cl = -14 * s, 14 * s
        pose = max(0, c2) ** 2
        return P({'cuisse_p': cp, 'tibia_p': 6 + 8 * max(0, -s), 'cuisse_l': cl, 'tibia_l': 6 + 8 * max(0, s),
                  'torse': -4 + 2 * s, 'tete': -2 - 2 * s},
                 bras('p', RP[0] + 14 * s, RP[1] + 10 * s, -4), bras('l', RL[0] - 14 * s, RL[1] - 10 * s, -4),
                 rot=4 * s, y=_appui(18, cp, cl) + round(pose), sx=1 + .04 * pose, sy=1 - .04 * pose)
    return m


def lapinroi(bras, RP0):
    """La DÉMARCHE ROYALE : il se pavane, le ventre bombé, la jambe lancée
    haut devant à chaque pas, le corps qui se balance, le nez en l'air ; le
    sceptre ne bouge pas, l'autre bras balance large."""
    def m(phi):
        s, c2 = math.sin(TAU * phi), math.cos(2 * TAU * phi)
        cp = -34 * max(0, s) + 10 * max(0, -s)
        cl = -34 * max(0, -s) + 10 * max(0, s)
        return P({'cuisse_p': cp, 'cuisse_l': cl, 'torse': -5 + 2 * c2, 'tete': -6 - 3 * c2},
                 bras('p', RP0), bras('l', 76 - 40 * s), rot=4 * s, y=_appui(14, cp, cl))
    return m
