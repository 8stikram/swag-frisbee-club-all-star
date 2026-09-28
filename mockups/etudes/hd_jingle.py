# -*- coding: utf-8 -*-
# JINGLE BELLS, chara-design HD à partir de zéro, d'après ses images de
# référence : cloche d'or qui tient lieu de tête (yeux qui luisent dans
# l'ombre dessous), écharpe rayée rouge et verte, armure de plates, gantelets
# levés en garde, cape cramoisie en lambeaux, pantalon bouffant, ceinture verte
# qui pend, jambières sombres à pointes d'or. 3 têtes, prêt au combat.
from hd_design import Dessin

def ton(hi, base, shade, deep, out, **k):
    d = {'hi': hi, 'base': base, 'shade': shade, 'deep': deep, 'out': out}; d.update(k); return d

ACIER = ('#f2f5fa', '#bcc3ce', '#848d9b', '#555c69', '#262a33')
MAT = {
    'cape':   ton('#a33a40', '#7e2328', '#5e1820', '#3f0f16', '#22070b'),
    'steel':  ton(*ACIER, seuils=(.24, .55, .82)),
    'arm':    ton(*ACIER, seuils=(.26, .58, .84)),
    'arm2':   ton(*ACIER, seuils=(.26, .58, .84)),
    'fist':   ton(*ACIER, seuils=(.3, .62, .86)),
    'pauld':  ton(*ACIER, seuils=(.3, .6, .84)),
    'pants':  ton('#d6474d', '#a8232f', '#7a1620', '#550e17', '#2c070c'),
    'greave': ton('#8b909d', '#5e6371', '#424650', '#2c2f37', '#131419'),
    'shoe':   ton('#55555e', '#2e2e35', '#202026', '#141418', '#07070a'),
    'wrap':   ton('#b8404a', '#8e2630', '#6a1a23', '#4a1018', '#27070b'),
    'sash':   ton('#5cc07a', '#2f8a4a', '#1f6334', '#144624', '#0a2914'),
    'scarfR': ton('#e2525c', '#b8303a', '#86202a', '#5c141c', '#330a10'),
    'scarfG': ton('#52b872', '#2c8a4b', '#1d6436', '#124426', '#092a16'),
    'void':   ton('#120c14', '#120c14', '#120c14', '#120c14', '#120c14', separe=False),
    'glow':   ton('#fff7d8', '#fff7d8', '#fff7d8', '#fff7d8', '#fff7d8', separe=False),
    'gold':   ton('#fff3ad', '#f5c542', '#c9992a', '#8a6a15', '#4a3308', seuils=(.26, .56, .84)),
    'rim':    ton('#fff3ad', '#f5c542', '#c9992a', '#8a6a15', '#4a3308', seuils=(.2, .5, .8)),
    'spur':   ton('#fff3ad', '#f5c542', '#c9992a', '#8a6a15', '#4a3308'),
}

def dessin():
    D = Dessin(MAT)
    # ---- 1. la cape, derrière tout : deux pans qui tombent des épaules
    D.calque('Pan gauche', 'Cape')
    D.poly([(14, 20), (11, 23), (8, 29), (6, 36), (4.2, 44), (3, 50.5), (5, 48), (6.5, 52.5), (8, 48.5),
            (9.6, 53.5), (11, 49.5), (12.6, 51.5), (13.4, 46), (14.4, 38), (15.4, 30)], 'cape')
    D.calque('Pan droit', 'Cape')
    D.poly([(31, 20), (34, 23), (37, 29), (39, 36), (40.8, 44), (42, 50.5), (40, 48), (38.5, 52.5), (37, 48.5),
            (35.4, 53.5), (34.2, 49.5), (32.8, 51.5), (32.2, 46), (31.6, 38), (30.6, 30)], 'cape')
    D.calque('Plis de la cape', 'Cape')
    for pts in ([(10.6, 27), (7.6, 40), (6.4, 48)], [(12.8, 31), (11.2, 44), (10.4, 50)],
                [(34.6, 27), (37.6, 40), (38.8, 48)], [(32.6, 31), (34, 44), (35, 50)]):
        D.trait(pts, .8, 'cape:deep')
    # ---- 2. le pantalon bouffant, jambes écartées
    D.calque('Jambe gauche', 'Jambes')
    D.poly([(15, 34.5), (22.6, 34.5), (22.2, 40.5), (20.8, 45.5), (19.8, 48.6), (14.4, 48.6), (12.8, 44.5),
            (12.4, 39.5), (13.4, 36.8)], 'pants')
    D.calque('Jambe droite', 'Jambes')
    D.poly([(23.4, 34.5), (31, 34.5), (33, 37.8), (34.2, 42.5), (33.8, 46.5), (32.8, 48.6), (27.4, 48.6),
            (26.2, 45), (24.8, 40.5)], 'pants')
    D.calque('Plis du pantalon', 'Jambes')
    for pts in ([(17.4, 37.5), (16.2, 44)], [(20.2, 37.2), (19.4, 45)], [(28, 37.6), (29.4, 45)], [(31, 38.6), (32.2, 44.5)]):
        D.trait(pts, .8, 'pants:shade')
    # ---- 3. jambières et chaussures, collerettes d'or à pointes
    D.calque('Jambière gauche', 'Pieds')
    D.poly([(14.4, 47.6), (19.8, 47.6), (19.2, 55.2), (15, 55.2)], 'greave')
    D.calque('Jambière droite', 'Pieds')
    D.poly([(27.4, 47.6), (32.8, 47.6), (32.2, 55.2), (28, 55.2)], 'greave')
    D.calque('Jambière gauche', 'Pieds')
    D.trait([(14.8, 51.2), (19.4, 51.2)], .8, 'greave:deep')
    D.calque('Jambière droite', 'Pieds')
    D.trait([(27.8, 51.2), (32.4, 51.2)], .8, 'greave:deep')
    D.calque('Chaussure gauche', 'Pieds')
    D.poly([(12.4, 55.4), (19.8, 55.4), (21.8, 57), (21.8, 59.6), (12, 59.6), (12, 57.2)], 'shoe')
    D.calque('Chaussure droite', 'Pieds')
    D.poly([(26.8, 55.4), (33.6, 55.4), (36.8, 57), (36.8, 59.6), (26.4, 59.6), (26.4, 57.2)], 'shoe')
    D.calque('Embout gauche', 'Pieds')
    D.ellipse(19.8, 57.6, 2.1, 1.9, 'gold')
    D.calque('Embout droit', 'Pieds')
    D.ellipse(34.8, 57.6, 2.1, 1.9, 'gold')
    for x0, cote in ((13.6, 'gauche'), (26.8, 'droite')):
        D.calque('Collerette ' + cote, 'Pieds')
        D.poly([(x0, 55.8), (x0 + .5, 53.6), (x0 + 1.5, 54.6), (x0 + 2.6, 52.9), (x0 + 3.7, 54.6), (x0 + 4.9, 52.9),
                (x0 + 5.9, 54.6), (x0 + 6.8, 53.8), (x0 + 7, 55.8)], 'spur')
    # ---- 4. le torse en plates
    D.calque('Plastron', 'Haut')
    D.poly([(16, 21), (29, 21), (31, 24), (30.6, 30), (29.2, 34), (16.8, 34), (15.4, 30), (15, 24)], 'steel')
    D.calque('Plates', 'Haut')
    for y in (25.6, 28.8):
        D.trait([(17.2, y + .4), (22.8, y + 1.1), (29.8, y)], .8, 'steel:deep')
        D.trait([(17.4, y + 1.3), (22.8, y + 2), (29.6, y + .9)], .7, 'steel:hi')
    D.calque('Col', 'Haut')
    D.poly([(19.2, 21.4), (26.8, 21.4), (25.4, 23.6), (20.6, 23.6)], 'steel:deep')
    # la cape repasse devant l'épaule gauche
    D.calque('Devant l’épaule', 'Cape')
    D.poly([(12.8, 19.8), (18.6, 19.8), (20, 22.6), (17.6, 26.4), (14.2, 27.6), (12, 24.6)], 'cape')
    # ---- 7. l'écharpe : le tour du cou, puis le pan qui tombe sur la poitrine
    raye_x = lambda x, y: 'scarfR' if int((x - 14) / 2.2) % 2 == 0 else 'scarfG'
    raye_y = lambda x, y: 'scarfR' if int((y - 19) / 2.2) % 2 == 0 else 'scarfG'
    D.calque('Tour du cou', 'Écharpe')
    D.poly([(15.2, 17.2), (30.8, 17.2), (32.2, 19.6), (30.4, 21.8), (16, 21.8), (14, 19.6)], raye_x)
    # ---- 5. la taille : drapé rouge puis ceinture verte qui pend
    D.calque('Drapé', 'Haut')
    D.poly([(15.6, 31.2), (29.8, 31.2), (30.6, 33.4), (15.2, 33.4)], 'wrap')
    D.calque('Ceinture', 'Haut')
    D.poly([(15.2, 33.2), (30.8, 33.2), (31, 35.4), (15, 35.4)], 'sash')
    D.calque('Pan de ceinture', 'Haut')
    D.poly([(20, 35), (24.2, 35), (26, 43.5), (25.6, 49.6), (22.8, 50), (21.8, 43.5)], 'sash')
    D.calque('Nœud', 'Haut')
    D.ellipse(21.4, 34.3, 2.7, 2, 'sash')
    # ---- 6. les bras en garde, coudes vers l'extérieur
    # bras arrière (gauche à l'écran) : poing levé devant la poitrine
    D.calque('Bras', 'Bras arrière')
    D.trait([(15.6, 23), (11.4, 29.4)], 4.4, 'arm')
    D.calque('Avant-bras', 'Bras arrière')
    D.trait([(11.4, 29.4), (18.2, 27.6)], 3.8, 'arm2')
    D.calque('Gantelet', 'Bras arrière')
    D.ellipse(19.6, 27.2, 2.7, 2.5, 'fist')
    # bras avant (droite à l'écran) : épaulière, coude dehors, poing à la hanche
    D.calque('Bras', 'Bras avant')
    D.trait([(31.8, 24.4), (34.6, 30.4)], 4.4, 'arm')
    D.calque('Avant-bras', 'Bras avant')
    D.trait([(34.6, 30.4), (31.4, 33.6)], 4, 'arm2')
    D.calque('Gantelet', 'Bras avant')
    D.ellipse(30.4, 34, 2.7, 2.5, 'fist')
    D.calque('Épaulière', 'Bras avant')
    D.ellipse(30.8, 22.6, 4.1, 2.9, 'pauld')
    D.trait([(27.8, 23.6), (34.4, 24.2)], .8, 'pauld:deep')
    # le pan de l'écharpe tombe DEVANT le bras
    raye_y = lambda x, y: 'scarfR' if int((y - 19) / 2.2) % 2 == 0 else 'scarfG'
    D.calque('Pan', 'Écharpe')
    D.poly([(13.6, 20.4), (17.2, 20.4), (17.6, 29.4), (16.8, 30.6), (14, 30.6), (13.4, 29.4)], raye_y)
    D.calque('Franges', 'Écharpe')
    for x in (14.2, 15.4, 16.6):
        D.trait([(x, 30.6), (x, 32.2)], .7, 'scarfR:shade')
    # ---- 8. la cloche : ombre dessous, yeux qui luisent, battant
    D.calque('Ombre', 'Cloche')
    D.poly([(15.4, 14.4), (30.6, 14.4), (29.6, 17.6), (16.4, 17.6)], 'void')
    D.calque('Yeux', 'Cloche')
    D.poly([(17.8, 14.9), (21.6, 15.5), (21.4, 16.8), (18, 16.1)], 'glow')
    D.poly([(28.2, 14.9), (24.4, 15.5), (24.6, 16.8), (28, 16.1)], 'glow')
    D.calque('Cloche', 'Cloche')
    D.poly([(19.8, 3.4), (26.2, 3.4), (27.6, 4.4), (28.3, 6.2), (28.5, 9), (28.9, 11.2), (29.9, 12.8), (31.2, 14),
            (14.8, 14), (16.1, 12.8), (17.1, 11.2), (17.5, 9), (17.7, 6.2), (18.4, 4.4)], 'gold')
    D.calque('Rebord', 'Cloche')
    D.poly([(14.4, 13.2), (31.6, 13.2), (32, 14.9), (14, 14.9)], 'rim')
    D.calque('Anneau', 'Cloche')
    D.ellipse(23, 2.1, 1.6, 1.5, 'rim')
    D.ellipse(23, 2.1, .6, .55, 'void')
    D.calque('Reflet', 'Cloche')
    D.trait([(20.2, 5), (19.4, 11.8)], 1.1, 'gold:hi')
    return D
