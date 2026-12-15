# -*- coding: utf-8 -*-
# LA FICHE D'ANIMATION DE SORA HD — lue par le moteur hd_anim.py.
# Son dessin RETENU (hd_valides : sora:64x80:appui, le 08/10/2026) : tenue de
# Kingdom Hearts 1, appuyé sur la Keyblade tenue dans la main proche, short
# rouge bouffant, mollets nus, énormes chaussures jaunes.
# Ses gestes (« fais-les tous », 08/10) :
#   - la Keyblade ne quitte pas sa main proche ; le disque va dans l'autre ;
#   - le dash : la ROULADE D'ESQUIVE de Kingdom Hearts — il se roule en boule
#     vers l'avant et se relève d'un bloc, traînée bleu ciel de ses yeux ;
#   - il court vite et léger, penché, la Keyblade qui balance.
import math
import hd_anim_commun as C

CLE = 'sora:64x80:appui'
NOM_JS = 'SORA_HD'
SORTIE = 'sora-hd-anim.donnees.js'
FLOTTANT = None
VARIANTE_PIECE = 'tete'
VISAGES = {}
REDRESSER = {'tete': 8}
CONTOURS = set('IdUDfLkce')

# La chaussure lointaine dépasse derrière la proche : où la couper, ligne par ligne
COUPE = {71: 38, 72: 40, 73: 41, 74: 41, 75: 41, 76: 40, 77: 39}
def pied_loin(x, y):
    if y <= 70: return x >= 33
    if y >= 78: return x >= 38
    return x >= COUPE[y]

PIECES = [
    # nom,            parent,          pivot,          calque,   règle
    ('cuisse_l',      'bassin',       (35.5, 57.0),  'Jambes', lambda x, y: x >= 32 and y >= 60),
    ('cuisse_p',      'bassin',       (28.5, 57.0),  'Jambes', lambda x, y: x < 32 and y >= 60),
    ('short',         'bassin',       (32.0, 50.0),  'Jambes', lambda x, y: y <= 59),
    ('pied_l',        'cuisse_l',     (35.5, 66.0),  'Pieds',  lambda x, y: pied_loin(x, y)),
    ('pied_p',        'cuisse_p',     (28.5, 66.0),  'Pieds',  lambda x, y: not pied_loin(x, y)),
    ('torse',         'bassin',       (32.0, 46.0),  'Torse',  lambda x, y: True),
    ('bras_l_haut',   'torse',        (41.0, 32.0),  'Bras',   lambda x, y: x >= 30 and y <= 38),
    ('bras_l_avant',  'bras_l_haut',  (44.0, 39.0),  'Bras',   lambda x, y: x >= 30 and y >= 39),
    ('bras_p_haut',   'torse',        (16.5, 33.0),  'Bras',   lambda x, y: x < 30 and y <= 41),
    ('bras_p_avant',  'bras_p_haut',  (13.5, 41.5),  'Bras',   lambda x, y: x < 30 and y >= 42),
    ('tete',          'torse',        (31.0, 28.0),  'Tete',   lambda x, y: True),
]
RACINE = ('bassin', (32.0, 48.5))
# sa traînée de dash : le bleu ciel de ses yeux
FANTOME = {'couleur': '#8cc8ff', 'force': .72, 'opacite': .42}

MAIN = {'p': (13.0, 50.0), 'l': (44.0, 44.0)}
REPOS_BRAS = {'p': C.repos_bras((16.5, 33.0), (13.5, 41.5), MAIN['p']),
              'l': C.repos_bras((41.0, 32.0), (44.0, 39.0), MAIN['l'])}
bras = C.outil_bras(REPOS_BRAS)


def cache_permis(nom, devant):
    jambe = lambda n: n.startswith(('cuisse', 'pied'))
    if nom.startswith('pied') and devant.startswith(('cuisse', 'short')): return False
    if nom.startswith('cuisse') and devant == 'short': return True
    return not (jambe(nom) and devant.startswith('bras'))


P = C.pose
# La roulade : il tourne autour de son bassin ; pour qu'il roule sur le sol
# au lieu de faire la roue, le bassin monte quand il a la tête en bas et le
# corps avance en même temps (décalages calés à l'œil sur la planche).
BOULE = {'cuisse_p': -110, 'cuisse_l': -100, 'pied_p': -20, 'pied_l': -20, 'torse': 40, 'tete': 30,
         'bras_p_haut': -60, 'bras_p_avant': -30, 'bras_l_haut': -40, 'bras_l_avant': -40}
def roule(theta, x, y):
    return P(BOULE, rot=theta, x=x, y=y)


DASH = [
    (0, P({'cuisse_p': -20, 'cuisse_l': -16, 'torse': 10}, bras('p', 120), bras('l', 100), y=4, sx=1.07, sy=.93)),
    (.15, roule(70, 6, 12)),
    (.35, roule(160, 12, -4)),
    (.55, roule(250, 16, 2)),
    (.75, roule(340, 18, 10)),
    (1, P({'cuisse_p': -24, 'cuisse_l': -14, 'torse': 8}, bras('p', 115), bras('l', 70, 20), x=18, y=3,
          sx=1.04, sy=.96)),
]

# en courant, la Keyblade reste basse et traîne un peu derrière (comme dans
# Kingdom Hearts) au lieu de balayer le short ; l'autre bras balance
def bras_course(s, corps):
    return bras('p', 112 + 14 * s, 118 + 12 * s, corps), bras('l', 92 - 34 * s, 55 - 40 * s, corps)


ANIMS, TENIR = C.standard(bras, tenir=bras('l', 50, 10), jambes=.85, dash=DASH, course_rot=8, bras_course=bras_course)


def disque_dans(nom):
    return 'bras_l_avant', (44.0, 44.0), 3


# couché par terre, il repose sur le sol (hd_anim.caler_au_sol)
AU_SOL = [('a_terre', 'toutes'), ('plongeon', [-1]), ('plongeon', 'pas_dessous'), ('dash', [1, 2, 3, 4])]   # la roulade roule SUR le sol
