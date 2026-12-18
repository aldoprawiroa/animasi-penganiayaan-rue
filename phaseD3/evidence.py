from pathlib import Path
from PIL import Image, ImageDraw
import hashlib, subprocess
p=Path('out/phaseD3/review')
old=Path('out/phaseD')
def crop(path,x,y,w,h):
 return Image.open(path).crop((x-w//2,y-h//2,x+w//2,y+h//2))
def sheet(name,items,w,h,cols):
 dst=Image.new('RGB',(w*cols,(h+22)*((len(items)+cols-1)//cols)),'#101925')
 for i,(k,im) in enumerate(items):
  x=i%cols*w;y=i//cols*(h+22)
  dst.paste(im.resize((w,h)),(x,y))
  ImageDraw.Draw(dst).text((x+5,y+h+3),k)
 assert not (p/name).exists()
 dst.save(p/name,quality=95)
pairs=[]
for prefix,items in [(old/'C',['seat632','go','seat700','seat715','door','seat740']),(p,['seat','go','road','leave','door','fade'])]:
 for f,key in zip([632,680,700,715,725,740],items):
  t=((f-632)/108)**2
  pairs.append((('baru ' if prefix==p else 'lama ')+str(f),crop(prefix/(key+'.png'),int(758-110*t-95),int(1315-131*t-290*(1-.34*t)),290,230)))
sheet('jacket.jpg',pairs,221,175,6)
pairs=[]
for a,b in [('A/intro','intro'),('B/pressure','officer'),('B/hold','pull'),('B/wide','group'),('C/palm','palm'),('C/door','door')]:
 pairs.extend([(a,Image.open(old/(a+'.png'))),(b,Image.open(p/(b+'.png')))])
sheet('compare.jpg',pairs,205,364,4)
sheet('mobile.jpg',[(k,Image.open(p/(k+'.png'))) for k in ['intro','officer','group','palm']],360,640,4)
assert (p/'door.png').read_bytes()==(p/'repeat.png').read_bytes()
raw=subprocess.check_output(['ffmpeg','-v','error','-i',p/'end.mp4','-pix_fmt','rgb24','-f','rawvideo','-'])
items=[]
for f in range(632,780):
 j=(f-600)*540*960*3
 im=Image.frombytes('RGB',(540,960),raw[j:j+540*960*3])
 t=min(1,(f-632)/108)**2
 x,y=round((758-110*t-95)/2),round((1315-131*t-290*(1-.34*t))/2)
 items.append((str(f),im.crop((x-58,y-44,x+58,y+44))))
sheet('continuous.jpg',items,116,88,13)
