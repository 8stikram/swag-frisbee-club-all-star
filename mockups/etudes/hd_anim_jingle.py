# -*- coding: utf-8 -*-
# LA FICHE D'ANIMATION DE JINGLE BELLS HD — lue par le moteur hd_anim.py.
# Son dessin validé (hd_valides : jingle:64x80:contour, avec l'armure v2),
# découpé en pièces, ses poses clés, et la main qui tient le disque.
#
# Ses choix (29/09) : la cloche flotte comme en jeu (dessinée à part, avec son
# retard sur les mouvements), la cape vole derrière lui, dash en charge de
# chevalier, le battant ne bouge pas, pas d'expression (la cloche n'a pas
# d'yeux).
import math, json

CLE = 'jingle:64x80:contour'
NOM_JS = 'JINGLE_HD'
SORTIE = 'jingle-hd-anim.donnees.js'
FLOTTANT = 'cloche'             # dessinée à part, en lévitation
VARIANTE_PIECE = 'torse'        # (pas d'expression : aucune variante)
VISAGES = {}
REDRESSER = {}

# les tons de trait (cape, acier, cuir, bottes, écharpe) : on ne les étire pas
CONTOURS = set('EDCJXWwvTgkpO5')

# ---------------------------------------------------------------------------
# LE DÉCOUPAGE. Il regarde vers la droite, de trois quarts : à gauche de
# l'image son bras PROCHE (gantelet posé sur le plastron), à droite le bras
# à la grande épaulière, poing à la hanche — c'est lui qui tient le disque.
# La cape : deux pans (gauche et droite), chacun en deux pour onduler.
# ---------------------------------------------------------------------------
def bras_g_haut(x, y): return x <= 18 and y <= 35

PIECES = [
    # nom,            parent,          pivot,          calque,   règle
    ('cape_d_bas',    'cape_d_haut',  (48.0, 46.0),  'Cape',   lambda x, y: x >= 32 and y >= 46),
    ('cape_d_haut',   'torse',        (45.0, 33.0),  'Cape',   lambda x, y: x >= 32 and y <= 45),
    ('cape_g_bas',    'cape_g_haut',  (13.0, 46.0),  'Cape',   lambda x, y: x < 32 and y >= 46),
    ('cape_g_haut',   'torse',        (19.0, 27.0),  'Cape',   lambda x, y: x < 32 and y <= 45),
    ('cuisse_d',      'bassin',       (39.0, 47.0),  'Jambes', lambda x, y: x >= 31),
    ('tibia_d',       'cuisse_d',     (40.5, 63.0),  'Pieds',  lambda x, y: x >= 32 and y <= 72),
    ('pied_d',        'tibia_d',      (41.0, 73.0),  'Pieds',  lambda x, y: x >= 32 and y >= 73),
    ('cuisse_g',      'bassin',       (24.0, 47.0),  'Jambes', lambda x, y: x < 31),
    ('tibia_g',       'cuisse_g',     (22.5, 63.0),  'Pieds',  lambda x, y: x < 32 and y <= 72),
    ('pied_g',        'tibia_g',      (23.0, 73.0),  'Pieds',  lambda x, y: x < 32 and y >= 73),
    ('torse',         'bassin',       (31.0, 46.5),  'Torse',  lambda x, y: y <= 46),
    ('pan',           'torse',        (28.0, 46.0),  'Torse',  lambda x, y: y >= 47),
    ('bras_d_haut',   'torse',        (41.5, 29.0),  'Bras',   lambda x, y: x >= 32 and y <= 41),
    ('bras_d_avant',  'bras_d_haut',  (43.5, 41.5),  'Bras',   lambda x, y: x >= 32 and y >= 42),
    ('bras_g_haut',   'torse',        (17.0, 30.0),  'Bras',   lambda x, y: x < 32 and bras_g_haut(x, y)),
    ('bras_g_avant',  'bras_g_haut',  (15.5, 36.0),  'Bras',   lambda x, y: x < 32 and not bras_g_haut(x, y)),
    ('echarpe',       'torse',        (31.0, 24.0),  'Echarpe', lambda x, y: True),
    ('cloche',        'torse',        (31.0, 21.0),  'Cloche', lambda x, y: True),
]
RACINE = ('bassin', (31.0, 47.0))

# ---------------------------------------------------------------------------
# LES POSES. Mêmes repères que Naruto (sens horaire à l'écran) :
#   torse + = penché en avant ; cuisse + = jambe vers l'arrière ; tibia + = genou plié
#   cape_*_haut / cape_*_bas + = le pan part vers l'arrière (il vole) ; pan + = idem
#   bras_g : repos 104° (haut) et -7° (gantelet sur le plastron)
#   bras_d : repos 81° (haut) et 124° (gantelet à la hanche)
# Il est en armure : des gestes plus courts et plus lourds que Naruto.
# ---------------------------------------------------------------------------
def cape(k, onde=0):
    """La cape qui vole : k = 0 (tombe) à 1 (à l'horizontale derrière lui)."""
    return {'cape_g_haut': 34 * k + 3 * math.sin(onde), 'cape_g_bas': 22 * k + 6 * math.sin(onde + 1.1),
            'cape_d_haut': 26 * k + 3 * math.sin(onde + .5), 'cape_d_bas': 20 * k + 6 * math.sin(onde + 1.6),
            'pan': 40 * k + 8 * math.sin(onde + .8)}


def course(phi, tenir=False):
    s, c = math.sin(2 * math.pi * phi), math.cos(2 * math.pi * phi)
    a_g, a_d = -24 * s, 24 * s
    t_g, t_d = 8 + 40 * max(0, c), 8 + 40 * max(0, -c)
    rot = 5
    ang = {
        'cuisse_g': a_g, 'tibia_g': t_g, 'pied_g': -.8 * (rot + a_g + t_g),
        'cuisse_d': a_d, 'tibia_d': t_d, 'pied_d': -.8 * (rot + a_d + t_d),
        'torse': 4 + 2 * math.cos(4 * math.pi * phi),
        'bras_g_haut': 18 * s, 'bras_g_avant': -6 * s,
        'bras_d_haut': -18 * s, 'bras_d_avant': 8 * s,
    }
    ang.update(cape(.55, 4 * math.pi * phi))
    pose = {'y': 2 * abs(s) - 1, 'rot': rot, 'angles': ang}
    if tenir: pose['angles'].update(TENIR)
    return pose


# Le disque tenu : le gantelet remonte un peu devant la hanche.
TENIR = {'bras_d_haut': -14, 'bras_d_avant': -38}

ATTENTE = [
    (0, {'angles': cape(0, 0)}),
    (.5, {'decal': {'torse': (0, 1)},
          'angles': dict(cape(.04, 1.6), bras_g_haut=2, bras_d_haut=-3)}),
]


def avec_tenir(cles):
    out = []
    for t, pose in cles:
        q = json.loads(json.dumps(pose)); q.setdefault('angles', {})
        for k, v in TENIR.items(): q['angles'][k] = q['angles'].get(k, 0) * .3 + v
        out.append((t, q))
    return out


def fusion(*dicts):
    o = {}
    for d in dicts: o.update(d)
    return o


ANIMS = {
    'attente': {'type': 'boucle', 'duree': 2.4, 'cles': ATTENTE, 'images': 4},
    'attente_tenir': {'type': 'boucle', 'duree': 2.4, 'cles': avec_tenir(ATTENTE), 'images': 4},
    'course': {'type': 'foulee', 'cles': [(i / 12, course(i / 12)) for i in range(12)], 'images': 6},
    'course_tenir': {'type': 'foulee', 'cles': [(i / 12, course(i / 12, True)) for i in range(12)], 'images': 6},
    # la charge : il se campe, le gantelet arme le disque à hauteur d'épaule
    'charge': {'type': 'progres', 'cles': [
        (0, {'angles': fusion(cape(0), TENIR)}),
        (1, {'y': 2, 'rot': -3,
             'angles': fusion(cape(.15, 1), {'torse': -7, 'bras_d_haut': -48, 'bras_d_avant': -70,
                                             'bras_g_haut': 20, 'bras_g_avant': -10,
                                             'cuisse_g': -8, 'tibia_g': 14, 'pied_g': -6, 'cuisse_d': 10, 'tibia_d': 14, 'pied_d': -20})}),
    ], 'images': [0, .5]},
    # le lancer : le bras à l'épaulière fouette vers l'avant, la cape claque
    'lancer': {'type': 'progres', 'cles': [
        (0, {'rot': 7, 'x': 2,
             'angles': fusion(cape(.5, 2), {'torse': 14, 'bras_d_haut': -95, 'bras_d_avant': -40,
                                            'bras_g_haut': 30, 'bras_g_avant': 20,
                                            'cuisse_g': -20, 'tibia_g': 8, 'pied_g': 10, 'cuisse_d': 16, 'tibia_d': 20, 'pied_d': -18})}),
        (.4, {'rot': 5, 'x': 2,
              'angles': fusion(cape(.35, 3), {'torse': 18, 'bras_d_haut': -40, 'bras_d_avant': -20,
                                              'bras_g_haut': 22, 'bras_g_avant': 10,
                                              'cuisse_g': -16, 'tibia_g': 10, 'pied_g': 8, 'cuisse_d': 12, 'tibia_d': 16, 'pied_d': -14})}),
        (1, {'angles': cape(0)}),
    ], 'images': [0, .3, .65]},
    # le dash : une CHARGE DE CHEVALIER — épaule en avant, le gantelet proche
    # tendu devant lui comme un bouclier, l'autre bras en arrière, la cape
    # qui claque à l'horizontale.
    'dash': {'type': 'progres', 'cles': [
        (0, {'y': 2, 'sx': 1.06, 'sy': .94,
             'angles': fusion(cape(.2), {'torse': 6, 'bras_g_haut': -20, 'bras_g_avant': 20})}),
        (.3, {'rot': 12, 'x': 3,
              'angles': fusion(cape(1, 1), {'torse': 10, 'bras_g_haut': -66, 'bras_g_avant': 51,
                                            'bras_d_haut': 17, 'bras_d_avant': -13,
                                            'cuisse_g': -30, 'tibia_g': 26, 'pied_g': -4, 'cuisse_d': 30, 'tibia_d': 22, 'pied_d': -30})}),
        (1, {'rot': 11, 'x': 3,
             'angles': fusion(cape(.9, 2.5), {'torse': 9, 'bras_g_haut': -62, 'bras_g_avant': 48,
                                              'bras_d_haut': 15, 'bras_d_avant': -12,
                                              'cuisse_g': -26, 'tibia_g': 22, 'pied_g': -4, 'cuisse_d': 26, 'tibia_d': 18, 'pied_d': -26})}),
    ], 'images': [0, .3]},
    # le dash vers l'arrière : il recule en garde, la cape part vers l'avant
    'dash_arriere': {'type': 'progres', 'cles': [
        (0, {'y': 2, 'sx': 1.05, 'sy': .95}),
        (.3, {'rot': -8, 'x': -2,
              'angles': fusion(cape(-.45, 1), {'torse': -6, 'bras_g_haut': -40, 'bras_g_avant': 30,
                                               'bras_d_haut': -30, 'bras_d_avant': -30,
                                               'cuisse_g': -24, 'tibia_g': 10, 'cuisse_d': 8, 'tibia_d': 24})}),
        (1, {'rot': -6, 'x': -2,
             'angles': fusion(cape(-.35, 2), {'torse': -5, 'bras_g_haut': -34, 'bras_g_avant': 26,
                                              'bras_d_haut': -26, 'bras_d_avant': -26,
                                              'cuisse_g': -20, 'tibia_g': 10, 'cuisse_d': 6, 'tibia_d': 20})}),
    ], 'images': [0, .3]},
    # le plongeon : bras tendus vers le disque, la cape qui suit
    'plongeon': {'type': 'progres', 'cles': [
        (0, {'rot': 26, 'y': -3, 'x': 2,
             'angles': fusion(cape(.6), {'torse': 6, 'bras_d_haut': -120, 'bras_d_avant': -30,
                                         'bras_g_haut': -130, 'bras_g_avant': 90,
                                         'cuisse_g': 10, 'tibia_g': 30, 'cuisse_d': 28, 'tibia_d': 20})}),
        (.5, {'rot': 70, 'y': 4, 'x': 8,
              'angles': fusion(cape(.9, 1), {'torse': 3, 'bras_d_haut': -151, 'bras_d_avant': -43,
                                             'bras_g_haut': -169, 'bras_g_avant': 111,
                                             'cuisse_g': -4, 'tibia_g': 12, 'pied_g': 20, 'cuisse_d': 10, 'tibia_d': 10, 'pied_d': 20})}),
        (1, {'rot': 86, 'y': 18, 'x': 8,
             'angles': fusion(cape(.5, 2), {'torse': 2, 'bras_d_haut': -151, 'bras_d_avant': -43,
                                            'bras_g_haut': -169, 'bras_g_avant': 111,
                                            'cuisse_g': -6, 'tibia_g': 22, 'pied_g': 20, 'cuisse_d': 6, 'tibia_d': 18, 'pied_d': 20})}),
    ], 'images': [0, .35, .8]},
    'a_terre': {'type': 'progres', 'cles': [
        (0, {'rot': 90, 'y': 20, 'x': 8,
             'angles': fusion(cape(.2), {'bras_d_haut': -151, 'bras_d_avant': -43, 'bras_g_haut': -169, 'bras_g_avant': 111,
                                         'cuisse_g': -8, 'tibia_g': 18, 'pied_g': 20, 'cuisse_d': 4, 'tibia_d': 16, 'pied_d': 20})}),
        (.7, {'rot': 86, 'y': 19, 'x': 8,
              'angles': fusion(cape(.1, 1), {'bras_d_haut': -120, 'bras_d_avant': -30, 'bras_g_haut': -140, 'bras_g_avant': 90,
                                             'cuisse_g': -2, 'tibia_g': 40, 'pied_g': 10, 'cuisse_d': 10, 'tibia_d': 36, 'pied_d': 10})}),
        (1, {'rot': 38, 'y': 8, 'x': 4,
             'angles': fusion(cape(.1), {'torse': 8, 'cuisse_g': -18, 'tibia_g': 48, 'cuisse_d': 18, 'tibia_d': 56,
                                         'bras_g_haut': -50, 'bras_d_haut': -20})}),
    ], 'images': [0, .7]},
    # sonné : il tangue sur ses jambes, les bras ballants
    'etourdi': {'type': 'boucle', 'duree': 1.0, 'cles': [
        (0, {'x': -1,
             'angles': fusion(cape(.05, 0), {'torse': -6, 'bras_g_haut': 24, 'bras_g_avant': 60, 'bras_d_haut': 10, 'bras_d_avant': -20,
                                             'tibia_g': 8, 'tibia_d': 4})}),
        (.5, {'x': 1,
              'angles': fusion(cape(.05, 3), {'torse': 6, 'bras_g_haut': 14, 'bras_g_avant': 50, 'bras_d_haut': 2, 'bras_d_avant': -12,
                                              'tibia_g': 4, 'tibia_d': 10})}),
    ], 'images': 4},
}

# ---------------------------------------------------------------------------
# Le disque : dans le gantelet de l'épaulière, un peu devant, quelle que soit
# la pose (au dash aussi : ce bras-là reste derrière, le disque avec lui).
# ---------------------------------------------------------------------------
POING = (40.5, 46.0)   # le milieu du gantelet, au repos (pièce bras_d_avant)


def disque_dans(nom):
    return 'bras_d_avant', POING, 5
