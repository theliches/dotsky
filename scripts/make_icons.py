# Laver app-ikoner, splash og grafik til Google Play. Kør: python3 scripts/make_icons.py (kræver Pillow)
import random, glob
from PIL import Image, ImageDraw
BG=(3,5,12,255)
def art(n, bg=True, scale=1.0, stars=True):
    S=n*4; im=Image.new('RGBA',(S,S),BG if bg else (0,0,0,0)); d=ImageDraw.Draw(im); r=random.Random(7)
    if stars:
        for _ in range(70):
            x,y,s=r.random()*S,r.random()*S,r.random()**3*S*.008+S*.0015; d.ellipse([x-s,y-s,x+s,y+s],fill=(225,232,255,255))
    p=Image.new('RGBA',(S,S)); q=ImageDraw.Draw(p); c=S/2; R=S*.23*scale
    ring=[c-R*1.75,c-R*.52,c+R*1.75,c+R*.52]; w=int(R*.2)
    q.arc(ring,180,360,fill=(255,207,110,255),width=w)
    q.ellipse([c-R,c-R,c+R,c+R],fill=(232,170,104,255))
    band=Image.new('RGBA',(S,S)); b=ImageDraw.Draw(band)
    for k in (-.55,-.1,.4): b.rectangle([0,c+k*R,S,c+(k+.2)*R],fill=(176,110,78,255))
    mask=Image.new('L',(S,S)); ImageDraw.Draw(mask).ellipse([c-R,c-R,c+R,c+R],fill=255)
    p.paste(band,(0,0),Image.composite(band.split()[3],Image.new('L',(S,S)),mask))
    q.arc(ring,0,180,fill=(255,224,150,255),width=w)
    im.alpha_composite(p.rotate(18,resample=Image.BICUBIC,center=(c,c)))
    return im.resize((n,n),Image.LANCZOS)
for n in (192,512): art(n,scale=.85).save(f'www/icons/icon-{n}.png')
art(512,scale=.85).convert('RGB').save('store/icon-512.png')
res='android/app/src/main/res'
for dp,m in (('mdpi',1),('hdpi',1.5),('xhdpi',2),('xxhdpi',3),('xxxhdpi',4)):
    s=int(48*m); art(s).save(f'{res}/mipmap-{dp}/ic_launcher.png')
    circ=Image.new('L',(s,s)); ImageDraw.Draw(circ).ellipse([0,0,s-1,s-1],fill=255)
    a=art(s); a.putalpha(circ); a.save(f'{res}/mipmap-{dp}/ic_launcher_round.png')
    art(int(108*m),bg=False,scale=.68,stars=False).save(f'{res}/mipmap-{dp}/ic_launcher_foreground.png')
for f in glob.glob(f'{res}/drawable*/splash.png'):
    w,h=Image.open(f).size; im=Image.new('RGB',(w,h),BG[:3]); n=min(w,h)//2; a=art(n,bg=False,stars=False); im.paste(a,((w-n)//2,(h-n)//2),a); im.save(f)
open(f'{res}/values/ic_launcher_background.xml','w').write('<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">#03050C</color>\n</resources>\n')
f=Image.new('RGBA',(1024,500),BG); d=ImageDraw.Draw(f); r=random.Random(3)
for _ in range(260):
    x,y,s=r.random()*1024,r.random()*500,r.random()**3*2+.5; d.ellipse([x-s,y-s,x+s,y+s],fill=(225,232,255,255))
a=art(440,bg=False,stars=False); f.alpha_composite(a,(540,30))
from PIL import ImageFont
font=ImageFont.truetype('/tmp/fraunces.ttf',110) if __import__('os').path.exists('/tmp/fraunces.ttf') else ImageFont.load_default(110)
d.text((70,160),'DotSky',font=font,fill=(232,236,248,255)); d.text((76,300),'Stjernehimlen over Danmark, live',font=ImageFont.load_default(30),fill=(255,207,110,255))
f.convert('RGB').save('store/feature-graphic-1024x500.png')
