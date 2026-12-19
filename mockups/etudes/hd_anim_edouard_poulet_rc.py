# -*- coding: utf-8 -*-
# EDOUARD en armure de poulet frit (l'armure épique en os de poulet pané par-dessus sa tenue).
# REPRISE C (19/12/2026) : la tenue posée sur la base validée
# hd_anim_edouard_rc.py (même design enrichi, même modelé riche, mêmes gestes),
# comme les anciennes variantes le faisaient sur hd_anim_edouard.py. Rien n'est
# recopié : la fiche de base est relue telle quelle, seules la tenue, la clé
# et le nom JS changent (plus les retouches propres à la tenue, ci-dessous).
import os
TENUE = 'poulet'
_ICI = os.path.dirname(os.path.abspath(__file__))
_src = open(os.path.join(_ICI, 'hd_anim_edouard_rc.py'), encoding='utf-8').read()
for _a, _b in (("'edouard_rc:64x80:debout'", "'edouard_poulet_rc:64x80:armure'"),
               ("M.variante('acte1')", 'M.Poulet'),
               # les épaulières en pilons de poulet remplacent les pics d'acier
               ("        def f():\n            F.p(piece)\n            F.trait([(cx - 4.6",
                "        def f():\n            if tenue in ('os', 'poulet'): return\n            F.p(piece)\n            F.trait([(cx - 4.6"),
               # le plastron de côtes panées par-dessus : plus de couronne taguée
               ("grands_tags(F, set(sans))", "grands_tags(F, set(sans) | {'torse'})"),
               ("nom_js='EDOUARD_HD'", "nom_js='EDOUARD_POULET_HD'")):
    assert _src.count(_a) == 1, _a
    _src = _src.replace(_a, _b)
exec(compile(_src, 'hd_anim_edouard_rc.py', 'exec'))
