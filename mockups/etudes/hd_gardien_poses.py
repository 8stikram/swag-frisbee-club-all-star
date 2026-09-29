# -*- coding: utf-8 -*-
# LE GARDIEN ÉTERNEL : TROIS POSES DE SUPER-HÉROS (29/09/2026), posées sur
# son squelette (hd_anim_gardien.py, le corps de Leon « debout ») :
#   A · poings sur les hanches : le torse bombé, les pieds écartés — le héros
#       qui veille (la pose de Superman) ;
#   B · poing levé : une main à la hanche, l'autre brandie vers le ciel, le
#       genou avant fléchi — le triomphe ;
#   C · bras croisés : droit comme un rempart, l'air de celui qu'on ne passe
#       pas — le Gardien.
# Repères des bras au repos (angles À L'ÉCRAN) : proche 99° puis 84°,
# lointain 84° puis 90° ; angle de pièce = visé - repos - ce qui le porte.
import hd_leon_poses as P

POSES = {
    'hanches': {
        'angles': {
            'torse': -3,
            'cuisse_p': 8, 'pied_p': -8, 'cuisse_l': -8, 'pied_l': 8,
            'bras_p_haut': 28, 'bras_p_avant': -80,
            'bras_l_haut': -31, 'bras_l_avant': 90,
        }},
    'poing': {
        'angles': {
            'torse': -2,
            'cuisse_p': -7, 'tibia_p': 10, 'pied_p': -3, 'cuisse_l': 9, 'pied_l': -9,
            'bras_p_haut': 28, 'bras_p_avant': -80,
            'bras_l_haut': -150, 'bras_l_avant': -20,
        }},
    'croises': {
        'angles': {
            'cuisse_p': 5, 'pied_p': -5, 'cuisse_l': -5, 'pied_l': 5,
            'bras_p_haut': 12, 'bras_p_avant': -106,
            'bras_l_haut': 12, 'bras_l_avant': 88,
        }},
}


def dessin(nom, tenue='ranger'):
    import hd_anim_gardien
    hd_anim_gardien.TENUE = tenue
    return P.dessin(nom, perso='gardien', poses=POSES)


def tous():
    """Les deux tenues dans l'éditeur (demandé le 29/09) : Ranger blanc, et la
    noire du premier jet (préfixe « noir- »)."""
    # Sa combinaison (29/09) : le haut du Ranger, plus de noir sur les manches,
    # les jambes de la v1, et de vraies fricadelles. Les deux tenues d'avant
    # restent recalculables (dessin(n, 'ranger' | 'noire')).
    # (son design est retenu depuis : hd_valides/fricadelle-64x80.json ; plus
    # de propositions à montrer dans l'éditeur)
    return {}
