# -*- coding: utf-8 -*-
# Planche de référence : tous les méchants pucés, dessins EN JEU, même échelle.
import os, sys
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import hd_anim as A
from planche_ch9_remingo import police, FOND, ENCRE
N = ['lapinroi_c','mordicus_c','ducoebue_c','pere_noel_c','yuki_c','jingle_c','lion_meca_c','kyubi_smasher_c','duolinguo_c','herisson_virus_rc','vigile_casino_c','mikratos_c','mikratos_skin_c','kad_pane_c','pac_mickelix_ombres_c','herisson_glitch_rc','naviraze_rc','majin_remingo_rc','dr_marieggbouler_rc','torbjario_felisteve_rc','bomb_usoprat_rc','kaibagrid_rocketmonster_rc_b','rylo_zorgeta_rc','dark_ganondara_ultime','monstre_exodia_div','giga_flowser','kael']
def perso(n):
    A.utiliser(n); _, pal, image = A.rig()
    col = {k: tuple(int(v.lstrip('#')[i:i+2],16) for i in (0,2,4)) for k,v in pal.items()}
    im = Image.new('RGBA',(len(image[0]),len(image)),(0,0,0,0)); px = im.load()
    for y,r in enumerate(image):
        for x,ch in enumerate(r):
            if ch!='.' and ch in col: px[x,y]=col[ch]+(255,)
    return im.crop(im.getbbox())
ims=[]
for n in N:
    try: ims.append((n,perso(n)))
    except BaseException as e: print('RATE',n,repr(e)[:100])
rows=[[]]; w=20
for n,im in ims:
    if w+im.width*3+30>2500: rows.append([]); w=20
    rows[-1].append((n,im)); w+=max(im.width*3,170)+30
H=sum(max(i.height for _,i in r)*3+50 for r in rows)+20
P=Image.new('RGB',(2540,H),FOND); d=ImageDraw.Draw(P); y=10
for r in rows:
    h=max(i.height for _,i in r)*3; x=20
    for n,im in r:
        g=im.resize((im.width*3,im.height*3),Image.NEAREST); P.paste(g,(x,y+h-g.height),g)
        d.text((x,y+h+6),n,font=police(18),fill=ENCRE); x+=max(g.width,170)+30
    y+=h+50
P.save('apercus_refs_boss.png'); print(P.size)
