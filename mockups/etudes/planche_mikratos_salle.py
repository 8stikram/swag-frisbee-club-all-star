# Planche + film des 3 propositions de la salle de Mikratos en phase 2.
import sys, glob, subprocess, os
from PIL import Image, ImageDraw, ImageFont
SP = sys.argv[1]; ICI = os.path.dirname(os.path.abspath(__file__))
src = Image.open(ICI + '/apercus_rework_mikratos_v2.png').convert('RGB').crop((586, 815, 940, 1422))
fond = src.getpixel((2, 2)); src = src.convert('RGBA')
src.putdata([(0, 0, 0, 0) if sum(abs(a - b) for a, b in zip(p, fond)) < 14 else p for p in src.getdata()])
mk = src.resize((src.width // 5, src.height // 5), 0); mk = mk.crop(mk.getbbox()); print('sprite', mk.size)
def pose(im):
    x, y = 480, 424; d = ImageDraw.Draw(im, 'RGBA'); d.ellipse((x - 34, y - 7, x + 34, y + 7), fill=(0, 0, 0, 120)); im.paste(mk, (x - mk.width // 2, y - mk.height + 2), mk); return im
f = lambda n: ImageFont.truetype('C:/Windows/Fonts/arialbd.ttf', n)
NOM = {'a': 'A · LE CONCERT EN FEU', 'b': "B · LE TEMPLE D'ARÈS", 'c': "C · LA TÊTE DE L'IDOLE"}
P = Image.new('RGB', (960 * 3 + 40, 660), (18, 16, 24)); g = ImageDraw.Draw(P)
for i, q in enumerate('abc'):
    L = sorted(glob.glob(f'{SP}/mk{q}_*.rgba')); os.makedirs(f'{SP}/f_{q}', exist_ok=True)
    for k, p in enumerate(L):
        im = pose(Image.frombytes('RGBA', (960, 600), open(p, 'rb').read()).convert('RGB'))
        if k == 24: P.paste(im, (i * 980, 60)); im.save(f'{SP}/mikratos_{q}.png')
        d = ImageDraw.Draw(im); d.rectangle((0, 0, 330, 34), fill=(0, 0, 0)); d.text((10, 5), NOM[q], font=f(22), fill=(255, 216, 90)); im.save(f'{SP}/f_{q}/{k:03d}.png')
    g.text((i * 980 + 10, 12), NOM[q], font=f(32), fill=(255, 216, 90))
P.save(ICI + '/apercus_mikratos_salle.png')
E = ['ffmpeg', '-y', '-loglevel', 'error']
for q in 'abc': E += ['-framerate', '12', '-i', f'{SP}/f_{q}/%03d.png']
subprocess.run(E + ['-filter_complex', '[0][1][2]concat=n=3:v=1[v]', '-map', '[v]', '-c:v', 'libx264', '-crf', '17', '-pix_fmt', 'yuv420p', f'{SP}/mikratos_salle.mp4'], check=True)
