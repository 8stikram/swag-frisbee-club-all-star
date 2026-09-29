# -*- coding: utf-8 -*-
# MAMIE TRAYETTE : TROIS POSES (29/09/2026), posées sur son squelette
# (hd_anim_mamie.py), toutes voûtées :
#   A · salut militaire : la main proche à la tempe, l'autre le long du corps ;
#   B · poing brandi : une main sur la hanche, l'autre qui menace le poing
#       levé — la mamie qu'on n'embête pas (« mains sur les reins » ne se
#       lisait pas de trois quarts : les mains passaient devant le ventre) ;
#   C · tommy gun en main : comme sur son image, l'arme tenue à deux mains à
#       la hanche, canon devant (l'arme quitte le dos).
import math
import hd_leon_poses as P
import hd_anim_mamie as F
import hd_mamie as M

C = 12  # la voûte : le buste penche de 12°


def pose(*morceaux):
    q = {'angles': dict(F.VOUTE)}
    for m in morceaux: q['angles'].update(m)
    return q


POSES = {
    'salut': pose(F.bras('p', 200, 342, C), F.bras('l', 84, 90, C)),
    'poing': pose(F.bras('p', 130, 32, C), F.bras('l', 22, -88, C)),
    'tommy': pose(F.bras('p', 70, 39, C), F.bras('l', 80, 116, C)),
}


def tommy_en_main(nom, calques):
    """Pose C : l'arme quitte le dos et se retrouve dans ses mains, devant la
    hanche ; les mains restent par-dessus la poignée et le garde-main."""
    if nom != 'tommy': return
    calques['Arme'] = ['.' * M.L for _ in range(M.H)]
    b = [list(r) for r in calques['Bras']]
    x0, y0 = 22, 51
    for j, r in enumerate(M.TOMMY):
        for i, ch in enumerate(r):
            x, y = x0 + i, y0 + j
            if ch == '.' or not (0 <= x < M.L): continue
            if b[y][x] in 'MNJKL': continue                  # les mains passent devant
            b[y][x] = ch
    calques['Bras'] = [''.join(r) for r in b]


def dessin(nom):
    return P.dessin(nom, perso='mamie', poses=POSES, retouche=tommy_en_main)


def tous():
    return {'mamie:64x80:' + n: dessin(n) for n in POSES}
