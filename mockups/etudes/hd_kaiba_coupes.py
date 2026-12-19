# -*- coding: utf-8 -*-
# KAIBAGRID : les 3 COUPES DE CHEVEUX + BARBES proposées (A, B, C), posées au
# pixel sur le visage validé (yeux, nez, bouche, sourcils inchangés). Partagé
# par hd_anim_kaibagrid_rocketmonster_rc_a/_b/_c.py.
#   A : « duelliste » : raie au milieu, trois pointes sur le front, une mèche
#       qui encadre la joue, nuque en pointe, oreille dégagée ; COLLIER fin
#       le long de la mâchoire, moustache reliée.
#   B : « en pointes » : dessus hérissé vers l'arrière en pointes, côtés
#       courts (dégradé), frange courte ; BARBE DE 3 JOURS dense en mèches.
#   B et C gardent le reflet en arc sur le dessus du crâne.
#   C : « rideau » : raie au milieu, deux rideaux qui descendent jusqu'à la
#       mâchoire en pointe ; BOUC TAILLÉ relié à la moustache, joues nettes.
# Lettres : I H G E e (cheveux : contour, ombre, base, lumière, reflet) ;
# B b h (barbe : contour, ombre, mèche claire) ; le reste comme la fiche d'origine.
#      0123456789012345678901234
FACE = [
    "                         ",
    "                         ",
    "                         ",
    "                         ",
    "                         ",
    "                         ",
    "                         ",
    "                         ",
    "                         ",
    "                         ",
    "        KKKKKKKKKK       ",
    "      KKJJJJJJJJJJKK     ",
    "     LKJJNNNNNNNNJJKL    ",
    "    LKJNNNNNNNNNNNJJKL   ",
    "    LKJNNNNNNNNNNNJJJL   ",
    "   LKJNNNNNNNNNNNNJJJKL  ",
    "   LKJIIIIJJKJKJIIIIKL   ",
    "   LKJJJIIINJIJIIJJKL    ",
    "  LKKJNNNNNNNKNJJJJJL    ",
    "  LJKJIIIIIINJNIIIIIL    ",
    "  LNJKKNOz10NMKOz10JJL   ",
    "  LJKJJNOyzzNMKOyzzJJK   ",
]
#      0123456789012345678901234
BARBE = {
 'A': [   # collier fin + moustache reliée
    "   bbKMMNNNNNNKJJJJJK    ",
    "   BbJNMMNNNNNK4JJJJL    ",
    "   BbKNNNBhbbbrJJJbL     ",
    "    BbNNhbBrrrBbJJbB     ",
    "     BbKNNbNJNbNJbB      ",
    "      BbKKNhbbbJKbB      ",
    "       BBbhbbbbbB        ",
    "         BBbbbBB         ",
    "           BBB           ",
    "                         ",
 ],
 'B': [   # barbe de 3 jours dense
    "   bhKMMNNNNNNKJJJJJK    ",
    "   BhbNMMNNNNNK4JJJbL    ",
    "   BhbhNNhhbbbrbJbbbL    ",
    "    BhbhbhBrrrBbhbbB     ",
    "     BbhbhbhbhbbhbB      ",
    "      BbhbhbhbhbbB       ",
    "       BBbhbhbbbB        ",
    "         BBbbbBB         ",
    "           BBB           ",
    "                         ",
 ],
 'C': [   # bouc taillé + moustache reliée
    "   LKKMMNNNNNNKJJJJJK    ",
    "   LKJNMMNNNNNK4JJJJL    ",
    "    LKNNNBhhbbrJJJJL     ",
    "    LKNNNhBrrrBbJJJL     ",
    "     LKNNhbNNNbbJKL      ",
    "      LKNhhbbbbbKL       ",
    "       LKBhbbbbBL        ",
    "         BbbbbB          ",
    "          BBBB           ",
    "                         ",
 ],
}

# les 3 coupes : segments (ligne, colonne, lettres) posés sur le visage
#        0123456789012345678901234
_A = [
    "         IIIIIII         ",
    "       IIGGGGGGGII       ",
    "     IIGGeeEEEGGGGII     ",
    "    IGGeEGGGGGEEEGGGI    ",
    "   IGeEGGGGGGGGGGEEGGI   ",
    "   IeEGGGGGGGGGGGGGEGGI  ",
    "  IeEGGGGGGIGGGGGGGGEGGI ",
    "  IeGGGGGGIHGGGGGGGGGEGI ",
    " IGeGGGGGIHGEGHGGGHGGGHI ",
    " IGGGGGGIHGEGGGHGGGHGGHGI",
    " IHGGGGIHGEGGGGIHGGGIHGHI",
    " IHGGIEGGHIEGGHIEGGHIGHI ",
    " IHGGIGGGHIGGGHIGGHIGHHI ",
    " IHGHIGGHIKGGHIKGHIKGHHI ",
    " IHHIKGHIKJGGHIJKHIKGHI  ",
    "  IHKJHIJNNNGHINJJIJGHI  ",
]
#        0123456789012345678901234
_B = [
    "        I                ",
    "  I     IeI    I         ",
    "  IeI   IeGI   IeI       ",
    "   IeGI  IeGI  IeGI      ",
    "   IIeGI IIeGGIIeGGI     ",
    "    IIeGGIIeGGGIeGGGI    ",
    "  IIeGGGGGGGGGGGGGGEGI   ",
    "   IeGGGGGGGGGGGGGGGEGI  ",
    "   IGGGGGGHGGGGGHGGGGEGI ",
    "  IIGGGGGHGGGGGHGGGGGGHI ",
    "  IHIIGGHGGGGGHGGGGGGHGI ",
    "  LHHIIHIGGGGHIGGGGGHIHI ",
    "  LJHKIGIKGGHIKGGGGHIGHI ",
    "  LHJHKIKJGHIKJGGGHIKGHI ",
    "  LJHJKKJNGIKJNKGHIKJGHI ",
    "   LHJKJNNNIJNNNJHIJJIHI ",
]
#        0123456789012345678901234
_C = [
    "                         ",
    "         IIIIIII         ",
    "      IIIGeeEEGGII       ",
    "     IGGeEGGGGGGEEII     ",
    "    IGeEGGGGHGGGGGEGI    ",
    "   IGeGGGGGHIGGGGGGEGI   ",
    "   IeGGGGGHIGHGGGGGGEGI  ",
    "  IeGGGGGHIGGGIHGGGGGEGI ",
    "  IeGGGGHIGGGGGIHGGGGGEI ",
    " IGeGGGHGGGGIIGGGGHGGGHI ",
    " IGeGGHGGGGIKKIGGGHGGGHI ",
    " IGeGHGGGGIKJJKIGGGHGGHI ",
    " IGGHGGGGIKJNNJKIGGHGGHI ",
    " IGHGGGHIKJNNNNJKIHGGGHI ",
    " IHGGGHIKJNNNNNNJKIHGGHI ",
    " IHGGHIKJNNNNNNNNJKIHGHI ",
]
OREILLE = [(18, 2, "LJKJ"), (19, 2, "LNKK"), (20, 2, "LJKK"), (21, 2, "LKJJ")]
COUPES = {
    'a': [(i, 0, r) for i, r in enumerate(_A)] + OREILLE + [
        (16, 2, "IK"), (16, 13, "I"), (16, 20, "GHI"), (17, 20, "GHI"), (18, 20, "GHI"),
        (19, 20, "GI"), (20, 21, "HI"), (21, 21, "I")],
    'b': [(i, 0, r) for i, r in enumerate(_B)] + OREILLE + [(16, 22, "I")],
    'c': [(i, 0, r) for i, r in enumerate(_C)] + [
        (16, 1, "IHGHI"), (17, 1, "IHGHI"), (18, 1, "IHGHI"), (19, 1, "IHGHI"), (20, 1, "IHGHI"),
        (21, 1, "IHGHI"), (22, 2, "IHI"), (23, 2, "I"),
        (16, 21, "GHI"), (17, 20, "GHI"), (18, 20, "GHI"), (19, 21, "GHI"), (20, 21, "HI"),
        (21, 21, "HI"), (22, 21, "I"),
        (10, 12, "GI"), (11, 12, "GH"), (12, 12, "HI"), (13, 12, "I")],        # la mèche du milieu
}


def tete(face, barbe, lettre):
    g = [list(r.ljust(25)[:25]) for r in face + barbe]
    while len(g) < 32: g.append([' '] * 25)
    for y, x, s in COUPES[lettre]:
        for i, ch in enumerate(s):
            if ch != ' ' and x + i < 25: g[y][x + i] = ch
            elif ch == ' ' and y < 10: g[y][x + i] = ' '
    return [''.join(r) for r in g]


def appliquer(V, lettre):
    """Pose la coupe et la barbe `lettre` sur la copie V (et son grand rire)."""
    g = tete(FACE, BARBE[lettre.upper()], lettre)
    V.TETE_PX = {'normale': g, 'rire': V._retouche(g, 44, 2, V._RIRE)}
    V.CLES_TETE = dict(V.CLES_TETE, e='crin:hi', h='crin:base')


def filtrer(D):
    """Retire l'ancienne tignasse dessinée en formes derrière la tête."""
    D.formes = [f for f in D.formes if not (f[4][1] == 'Tête' and f[1].split(':')[0] == 'crin')]
    return D
