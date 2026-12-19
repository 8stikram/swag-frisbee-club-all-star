# -*- coding: utf-8 -*-
# TEST D'OMBRES (19/12/2026) · LE CAPITAINE (forme normale), version B
# « repeint » : le même dessin (hd_anim_dark_ganondara_h.py), les mêmes pièces
# et animations, mais les ombres refaites de zéro (hd_ombres_outils) :
#   - le noir de l'armure et de la cape tire vers le bleu-violet dans l'ombre,
#     vers le gris chaud dans la lumière ; l'acier du crochet et de la garde a
#     son reflet ; le vert du visage glisse vers le bleu-vert à l'ombre ;
#   - LE CHAPEAU est reposé (il le trouvait mal posé) : avant, il flottait en
#     arrière sur le haut du crâne, le bord relevé côté visage. Maintenant il
#     descend jusqu'aux sourcils, avancé sur le crâne et un peu penché vers
#     l'avant (le bord descend côté visage), comme un vrai tricorne enfoncé.
# Aperçu seulement : pas d'export, la fiche d'origine n'est pas touchée.
import sys, math
from hd_anim_dark_ganondara_h import *     # pièces, poses, animations : les siennes
import hd_anim_dark_ganondara_h as H
import hd_bestiaire as B
import hd_ombres_outils as OO
from hd_formes import rendre
from hd_anim_dark_ganondara import tri_or

MOI = sys.modules[__name__]
CLE = 'dark_ganondara_h_ombres_b:96x120:normale'
NOM_JS, SORTIE = 'DARK_GANONDARA_H_OMBRES_B_HD', 'dark_ganondara_h_ombres_b-hd-anim.donnees.js'


# ---- le chapeau reposé --------------------------------------------------------------
PENCHE, CHAP_DX, CHAP_DY = 7.0, .9, .5         # degrés vers l'avant, décalage (unités)


def tricorne_pose(D, dx=0.0, dy=0.0, galon=True):
    """Le tricorne de la forme f, enfoncé jusqu'aux sourcils, avancé sur le
    crâne, penché vers l'avant (le bord descend côté visage)."""
    a = math.radians(PENCHE)
    ca, sa = math.cos(a), math.sin(a)

    def T(pts):
        out = []
        for x, y in pts:
            x, y = x - 27.0, y - 7.0
            out.append((27.0 + x * ca - y * sa + CHAP_DX, 7.0 + x * sa + y * ca + CHAP_DY + .8 + dy))
        return out
    D.poly(T([(18.2, 8.8), (19.6, 3.8), (24.0, 1.8), (30.6, 2.0), (34.8, 4.0), (36.4, 8.6)]), 'chapeau')
    D.poly(T([(14.0, 7.2), (16.8, 8.0), (22.0, 8.6), (28.0, 8.8), (34.0, 8.0), (38.6, 5.0), (40.0, 6.2),
              (37.6, 10.0), (31.0, 11.0), (24.0, 11.0), (17.0, 10.0)]), 'chapeau')
    if galon:
        D.trait(T([(14.2, 7.4), (17.0, 8.2), (22.0, 8.8), (28.0, 9.0), (34.0, 8.2), (38.8, 5.2)]), .55, 'or:base')
    D.trait(T([(20.4, 4.0), (24.0, 2.2), (30.0, 2.4)]), .6, 'chapeau:hi')
    (tx, ty), = T([(29.2, 4.6)])
    tri_or(D, tx, ty)


def formes(nom='normale'):
    vieux = H.tricorne
    H.tricorne = tricorne_pose
    try:
        return H.formes(nom)
    finally:
        H.tricorne = vieux


# ---- le repeint --------------------------------------------------------------------
NOIR_R = ['#0b0914', '#191628', '#2b283d', '#433f58', '#6b6780']
VIOLET_R = ['#28093f', '#4a1878', '#6e2eac', '#9656d2', '#c294ee']
PLASTRON_R = ['#1c0b34', '#391c5e', '#58308c', '#7c50b6', '#a684d8']
CRIN_R = ['#07080f', '#121627', '#202842', '#334064', '#56658c']
VERT_R = ['#24423a', '#43664a', '#6a8c58', '#93b06c', '#c2d68e']
ROUGE_R = ['#26050f', '#480a18', '#701824', '#9a2c2c', '#c4564a']
ACIER_R = ['#383c4c', '#626879', '#979eb0', '#cdd3e0', '#ffffff']

MATS = OO.materiaux_de_mat(H.MAT, {
    'noir': (['cape', 'brasA', 'brasB', 'gant', 'jambeA', 'jambeB', 'corps', 'chapeau'],
             {'rampe': NOIR_R, 'spec': .3, 'dur': 12, 'decal': -.05}),
    'violet': (['doublure', 'plume'], {'rampe': VIOLET_R, 'spec': .1}),
    'plastron': (['plastron'], {'rampe': PLASTRON_R, 'spec': .12}),
    'crin': (['cheveux', 'barbe'], {'rampe': CRIN_R, 'spec': .25, 'dur': 8}),
    'vert': (['visage'], {'rampe': VERT_R, 'decal': .02, 'spec': .15}),
    'rouge': (['basque'], {'rampe': ROUGE_R, 'spec': .25}),
    'acier': (['garde', 'crochet'], {'rampe': ACIER_R, 'spec': .7, 'dur': 6, 'decal': .12, 'trait': False}),
})
OUTS = {m['out'] for m in H.MAT.values() if m.get('separe', True)}
REP = OO.Repeint(MATS, traits_hex=OUTS, amb=.12, dif=.92, rcap=8.0, sol=120, haut=0, detail=.3)


def relit(r):
    ng, npal = REP.repeindre(OO.grilles_de_rendu(r), r['pal'])
    return OO.rendu_de_grilles(r, ng, npal)


def rendu(nom='normale'):
    return relit(rendre(formes(nom), PARTIES, L=BASE[0], H=BASE[1]))


def sans_devant(nom='normale', cacher=DEVANT):
    D = formes(nom)
    D.formes = [f for f in D.formes if f[4][0] not in cacher]
    for L_ in D.retouches:
        D.retouches[L_] = [r for r in D.retouches[L_] if r[3][0] not in cacher]
    return relit(rendre(D, [p for p in PARTIES if p not in cacher], L=BASE[0], H=BASE[1]))


_D = {}


def _charger():
    if not _D:
        d, vis = B.charger(MOI, 'normale', {'rage': 'rage'})
        _D.update(dessin=d, visages=vis)
    return _D


def dessin():
    return _charger()['dessin']


VISAGES = _charger()['visages']
CONTOURS = B.contours(MOI, 'normale')


def completer(pieces, devant):
    B.peindre_dessous(pieces, devant, dessin(), sans_devant('normale'),
                      (('Corps', 'torse'), ('Basques', 'basques'), ('Jambe proche', 'cuisse_p'),
                       ('Jambe proche', 'tibia_p'), ('Cheveux', 'cheveux'), ('Cape', 'cape'), ('Tête', 'tete')),
                      lambda n: n.startswith('bras_p'))
