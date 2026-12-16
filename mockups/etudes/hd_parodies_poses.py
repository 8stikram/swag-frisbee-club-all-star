# -*- coding: utf-8 -*-
# LES GESTES DES CLINS D'ŒIL (16/12/2026) : chacun son attente signature et
# son dash, le reste vient du tronc commun (hd_anim_commun.standard).
#   - mrfeast : il SECOUE SON ÉVENTAIL DE BILLETS en l'air en sautillant ;
#     au dash, il JETTE LES BILLETS devant lui (le bras qui balaie) ;
#   - batisseur : il TAPE DU MARTEAU dans le vide (le marteau monte et
#     tombe) ; au dash, le grand coup de marteau ;
#   - hurleur : LES MAINS SUR LES JOUES, il hurle en tremblant ; au dash, il
#     court bras au ciel ;
#   - pompeur : il FAIT LE DOUBLE BICEPS, puis un seul bras ; au dash, il
#     fonce épaule en avant.
import hd_anim_commun as C
import hd_anim_alphonse as A


def poses(cle, bras):
    P = C.pose
    att, dash, regles = None, None, {}
    if cle == 'mrfeast':
        att = [(0, P({}, bras('l', -40, -70))),
               (.25, P({'tete': -4}, bras('l', -55, -95), y=-2)),
               (.5, P({}, bras('l', -40, -70))),
               (.75, P({'tete': -4}, bras('l', -60, -100), y=-2))]
        dash = [(0, P({'torse': -6}, bras('l', 170, 200), y=2, sx=1.05, sy=.95)),
                (.3, P({'torse': 10, 'cuisse_p': -30, 'tibia_p': 36, 'cuisse_l': 28, 'tibia_l': 20},
                       bras('l', -20, -10, 14), rot=12, x=6)),
                (1, P({'torse': 6, 'cuisse_p': -24, 'tibia_p': 30, 'cuisse_l': 22, 'tibia_l': 16},
                      bras('l', 10, 20, 10), rot=10, x=14))]
        regles = {'attente': [(0, 'normale'), (.25, 'cri'), (.5, 'normale'), (.75, 'cri')], 'dash': [(0, 'cri')]}
    elif cle == 'batisseur':
        att = [(0, P({})),
               (.3, P({'torse': -3, 'tete': -3}, bras('p', 40, -40), y=-1)),
               (.45, P({'torse': 4}, bras('p', 110, 120), y=1)),
               (.6, P({})),
               (.8, P({'tete': -2}))]
        dash = [(0, P({'torse': -8}, bras('p', -30, -90), y=1)),
                (.3, P({'torse': 14, 'cuisse_p': -30, 'tibia_p': 30, 'cuisse_l': 26, 'tibia_l': 20},
                       bras('p', 60, 40, 14), rot=12, x=6)),
                (1, P({'torse': 10, 'cuisse_p': -24, 'tibia_p': 26, 'cuisse_l': 20, 'tibia_l': 16},
                      bras('p', 90, 80, 10), rot=10, x=14))]
        regles = {'attente': [(0, 'normale'), (.4, 'cri'), (.6, 'normale')], 'dash': [(0, 'cri')]}
    elif cle == 'hurleur':
        joues = (bras('p', -12, -109), bras('l', 196, -62))
        att = [(i / 8, P({'tete': (-3 if i % 2 else 3), 'torse': -2}, *joues, x=(1 if i % 2 else -1) * .5))
               for i in range(8)]
        dash = [(0, P({'torse': -6}, bras('p', -80, -90), bras('l', -100, -90), y=2)),
                (.3, P({'torse': 6, 'cuisse_p': -36, 'tibia_p': 40, 'cuisse_l': 30, 'tibia_l': 24},
                       bras('p', -110, -120, 10), bras('l', -70, -60, 10), rot=10, x=6)),
                (1, P({'torse': 4, 'cuisse_p': -30, 'tibia_p': 34, 'cuisse_l': 24, 'tibia_l': 20},
                      bras('p', -100, -110, 8), bras('l', -80, -70, 8), rot=8, x=14))]
        regles = {'attente': [(0, 'normale')], 'attente_tenir': [(0, 'calme')], 'course': [(0, 'normale')]}
    elif cle == 'pompeur':
        double = (bras('p', 185, -95), bras('l', -5, -85))
        att = [(0, P({}, *double, y=-1)),
               (.25, P({'torse': -2}, *double, decal={'torse': (0, -1)}, y=-1)),
               (.5, P({}, bras('p', 185, -95), bras('l', 100, 80))),
               (.75, P({'tete': -3}, bras('p', 185, -100), bras('l', 100, 80), y=-1))]
        dash = [(0, P({'torse': 10}, bras('p', 120, 60), bras('l', 120, 60), y=2, sx=1.05, sy=.95)),
                (.3, P({'torse': 16, 'tete': 6, 'cuisse_p': -36, 'tibia_p': 40, 'cuisse_l': 30, 'tibia_l': 24},
                       bras('p', 70, 10, 16), bras('l', 120, 60, 16), rot=14, x=6)),
                (1, P({'torse': 12, 'cuisse_p': -30, 'tibia_p': 34, 'cuisse_l': 24, 'tibia_l': 20},
                      bras('p', 70, 10, 12), bras('l', 110, 60, 12), rot=12, x=14))]
        regles = {'attente': [(0, 'cri'), (.5, 'normale')], 'dash': [(0, 'cri')]}
    ANIMS, TENIR = C.standard(bras, tenir=bras('l', 55, 5), jambes=1.0, dash=dash, attente=att, course_rot=8)
    regles.setdefault('lancer', [(0, 'cri')])
    if cle == 'hurleur':
        # il crie tout le temps : son visage par défaut est déjà le cri
        regles['lancer'] = [(0, 'normale')]
    A.visages_par_anim(ANIMS, regles)
    return ANIMS, TENIR
