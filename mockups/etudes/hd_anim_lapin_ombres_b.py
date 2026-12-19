# -*- coding: utf-8 -*-
# TEST D'OMBRES (19/12/2026) · LE LAPIN CRÉTIN, version B « repeint » :
# le même dessin (hd_lapin.py), les mêmes pièces et animations
# (hd_anim_lapin.py), mais les ombres refaites de zéro (hd_ombres_outils) :
# tout blanc, son volume se lit par des ombres FROIDES en dégradé (gris-bleu
# vers lavande), le beige des oreilles, du museau et du ventre tire vers le
# mauve dans l'ombre ; ses yeux ronds deviennent des globes à reflet.
# Aperçu seulement : pas d'export, la fiche d'origine n'est pas touchée.
from hd_anim_lapin import *            # pièces, poses, animations : les siennes
import hd_anim_lapin as O
import hd_lapin as HL
import hd_ombres_outils as OO

CLE = 'lapin_ombres_b:64x80:debout'
NOM_JS, SORTIE = 'LAPIN_OMBRES_B_HD', 'lapin_ombres_b-hd-anim.donnees.js'

BLANC = ['#717aa2', '#9aa3c6', '#c3cae2', '#e3e7f4', '#fffdf6']
BEIGE = ['#a86e7a', '#c99094', '#e2b3a8', '#f3d4c4', '#fff0e2']

MATS = OO.materiaux_de_mat(HL.MAT, {
    'blanc': (['corps', 'oreilleA', 'oreilleB', 'brasA', 'brasB', 'piedA', 'piedB', 'paupiere'],
              {'rampe': BLANC, 'spec': .12, 'dur': 18, 'decal': .2}),
    'beige': (['creuxA', 'creuxB', 'museau', 'tache'], {'rampe': BEIGE, 'decal': .1}),
})
OUTS = {m['out'] for m in HL.MAT.values() if m.get('separe', True)}
# proteger=() : le lapin B est validé tel quel et déjà dans le jeu, on garde
# son rendu exact (seule exception à la règle de hd_ombres_outils)
REP = OO.Repeint(MATS, traits_hex=OUTS, amb=.2, rcap=6.0, sol=60, haut=4, proteger=(), petits=0)


def relit(r):
    ng, npal = REP.repeindre(OO.grilles_de_rendu(r), r['pal'])
    return OO.rendu_de_grilles(r, ng, npal)


_D = {}


def dessin():
    if not _D:
        d = O.calques_de(relit(HL.rendu('debout')))
        d['pal'], vis = O.visage_de(d, relit(HL.rendu('cri')))
        _D.update(d, visage=vis)
    return {k: v for k, v in _D.items() if k != 'visage'}


VISAGES = {'cri': (dessin(), _D['visage'])[1]}
CONTOURS = {l for l, h in dessin()['pal'].items() if h.lower() in {o.lower() for o in OUTS}}


def completer(pieces, devant):
    O.peindre_sous_les_bras(pieces, devant, dessin(), relit(HL.sans_bras('debout')))
