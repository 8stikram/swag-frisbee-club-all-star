# -*- coding: utf-8 -*-
# LEON : DES POSES QUI LUI RESSEMBLENT (29/09/2026).
# « La position debout est trop raide ; fais-lui prendre une position, mais
# pas exactement celle de Naruto : sois inventif vis-à-vis du personnage. »
#
# Deux propositions, posées sur son squelette (hd_anim_leon.py) puis
# nettoyées au pixel, et rendues calque par calque pour l'éditeur :
#   E · radio    : déhanché, le poids sur la jambe arrière, le genou avant
#                  relâché ; une main parle dans la radio d'épaule, l'autre
#                  repose sur la crosse du pistolet — la recrue du R.P.D.
#   F · ceinture : pieds écartés, coudes ouverts, les pouces passés dans le
#                  ceinturon — l'assurance du flic.
import math
import hd_anim as A

CALQUE = {'tete': 'Tête', 'torse': 'Torse', 'bras_p_haut': 'Bras', 'bras_p_avant': 'Bras', 'bras_l_haut': 'Bras',
          'bras_l_avant': 'Bras', 'cuisse_p': 'Jambes', 'tibia_p': 'Jambes', 'cuisse_l': 'Jambes', 'tibia_l': 'Jambes',
          'pied_p': 'Pieds', 'pied_l': 'Pieds', 'arme': 'Arme'}
ORDRE = ['Arme', 'Jambes', 'Pieds', 'Torse', 'Bras', 'Tête']   # (Arme : Mamie et son tommy gun)

# Angles en degrés, calculés depuis les segments au repos (voir la fiche) :
# on vise un coude et une main à des endroits précis du dessin.
POSES = {
    'radio': {
        'rot': -2, 'x': 0,
        'angles': {
            'torse': -2,
            # la jambe lointaine porte le poids, la proche se relâche vers l'avant
            'cuisse_l': 4, 'tibia_l': 0, 'pied_l': -2,
            'cuisse_p': -9, 'tibia_p': 16, 'pied_p': -5,
            # main proche posée sur la crosse de l'étui, coude en arrière
            'bras_p_haut': 16, 'bras_p_avant': -44,
            # main lointaine remontée à la radio d'épaule, coude devant
            'bras_l_haut': -16, 'bras_l_avant': 172,
        }},
    # CHOISIE le 29/09 : « F, mais un bras qui pointe vers le sol ». Le bras
    # proche pend, la main à côté de l'étui ; le pouce lointain reste au
    # ceinturon.
    'ceinture': {
        'angles': {
            'cuisse_p': 5, 'pied_p': -5, 'cuisse_l': -5, 'pied_l': 5,
            'bras_p_haut': 5, 'bras_p_avant': -4,
            'bras_l_haut': -29, 'bras_l_avant': 88,
        }},
}


def poser_en_calques(nom, perso='leon', poses=None):
    A.utiliser(perso)
    pieces, pal, _ = A.rig()
    pose = A.en_radians((poses or POSES)[nom])
    calques = {}
    presents = {CALQUE[p['nom']] for p in pieces}
    for c in [c for c in ORDRE if c in presents]:
        sans = tuple(p['nom'] for p in pieces if CALQUE[p['nom']] != c)
        g = A.nettoyer(A.poser(pieces, pose, sans=sans))
        calques[c] = [r[A.OX:A.OX + A.L] for r in g[A.OY:A.OY + A.H]]
        # rien ne doit sortir du cadre 64x80
        assert all(not r[:A.OX].strip('.') and not r[A.OX + A.L:].strip('.') for r in g), (nom, c, 'déborde')
    return calques, pal


def radio_sur_epaule(calques):
    """La radio d'épaule (le micro noir et son cordon), pincée par la main."""
    t = [list(r) for r in calques['Torse']]
    for y, (x0, motif) in {29: (37, "st"), 30: (37, "sst"), 31: (37, "tu")}.items():
        for i, ch in enumerate(motif): t[y][x0 + i] = ch
    calques['Torse'] = [''.join(r) for r in t]


def dessin(nom, perso='leon', poses=None, retouche=None):
    calques, pal = poser_en_calques(nom, perso, poses)
    if nom == 'radio' and perso == 'leon': radio_sur_epaule(calques)
    if retouche: retouche(nom, calques)
    img = [['.'] * A.L for _ in range(A.H)]
    for c in calques:
        for y, r in enumerate(calques[c]):
            for x, ch in enumerate(r):
                if ch != '.': img[y][x] = ch
    rows = [''.join(r) for r in img]
    utilisees = set(''.join(rows)) - {'.'}
    return {'rows': rows, 'pal': {k: v for k, v in pal.items() if k in utilisees},
            'calques': [{'nom': c, 'dossier': '', 'lignes': {str(y): r for y, r in enumerate(calques[c]) if r.strip('.')}}
                        for c in calques],
            'valide': False}
