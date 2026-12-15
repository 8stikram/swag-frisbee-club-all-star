# -*- coding: utf-8 -*-
# CYBERLEEK : TROIS POSES DU MÊME DESIGN (07/10/2026), posées sur son
# squelette (hd_anim_cyberleek.py, le corps de Leon « debout ») :
#   A · en garde tactique : les deux poings cyan levés devant lui ;
#   B · il pointe : le bras tendu, la main qui luit braquée devant, l'autre
#       poing sur la hanche ;
#   C · les bras croisés : le poireau qu'on ne déplace pas.
import hd_leon_poses as P
import hd_anim_cyberleek_debout as F


def pose(*morceaux, **champs):
    q = {'angles': {}}
    for m in morceaux: q['angles'].update(m)
    q.update(champs)
    return q


POSES = {
    'tactique': pose({'torse': 2, 'cuisse_p': -8, 'tibia_p': 10, 'pied_p': -2, 'cuisse_l': 8, 'tibia_l': 4, 'pied_l': -12},
                     F.bras('p', 70, -62, 2), F.bras('l', 62, -78, 2)),
    'pointe': pose({'torse': 1, 'cuisse_p': 5, 'pied_p': -5, 'cuisse_l': -5, 'pied_l': 5},
                   {'bras_p_haut': 28, 'bras_p_avant': -80}, F.bras('l', 2, -2, 1)),
    'croises': pose({'cuisse_p': 5, 'pied_p': -5, 'cuisse_l': -5, 'pied_l': 5},
                    {'bras_p_haut': 12, 'bras_p_avant': -106, 'bras_l_haut': 12, 'bras_l_avant': 88}),
}


def dessin(nom):
    return P.dessin(nom, perso='cyberleek', poses=POSES)


def tous():
    return {'cyberleek:64x80:' + n: dessin(n) for n in POSES}


if __name__ == '__main__':
    for k, d in tous().items(): print(k, len(d['pal']), 'couleurs')
