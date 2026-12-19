from PIL import Image,ImageDraw
from pathlib import Path
p=Path('out/phaseD5')
def grid(name,keys,w=216,n=5):
 h=w*16//9
 im=Image.new('RGB',(n*w,((len(keys)+n-1)//n)*(h+16)))
 for i,k in enumerate(keys):
  x=i%n*w;y=i//n*(h+16)
  img=Image.open(p/(str(k)+'.png')) if isinstance(k,(str,int)) else k[1]
  im.paste(img.resize((w,h)),(x,y))
  ImageDraw.Draw(im).text((x+6,y+h),str(k if isinstance(k,(str,int)) else k[0]))
 im.save(p/(name+'.jpg'),quality=94)

import subprocess as sp
def before(f):
 return Image.open({300:'out/phaseD4/review/intro.png',4419:'out/phaseD4/review/signal.png'}.get(f,p/f'b{f}.png'))
def after(f):
 return Image.open(next(q for prefix in ('z','r','f','') if (q:=p/f'{prefix}{f}.png').exists()))
for i,fs in enumerate([[2820],[2350,3969],[4264,4419],[300,4680]],1):
 grid(f'IR-D0{i}',[(f'D{j+4}   {f}',fn(f)) for f in fs for j,fn in enumerate([before,after])],360,2)
for i,fs in enumerate([[180,300,434,568,2120,2200,2341,2342,2488,2489,2629,2630],[2792,2940,2941,3076,3077,3226,3227,3603,4173,4209,4531,4604,4680,4850,5380]]):
 grid(f'checks{i}',[(f,after(f)) for f in fs],198,4 if i==0 else 5)
grid('mobile',[(f,after(f)) for f in [2200,2510,2710,3000,3230,3462,3969,4419,4680]],360,3)
for name,start,cue in [('zs5',3418,3462),('rs6',3945,3969)]:
 import array,math
 raw=sp.check_output(['ffmpeg','-v','error','-i',p/(name+'.mp4'),'-vn','-ac','1','-ar','48000','-f','f32le','-'])
 samples=array.array('f',raw)
 for f in range(cue-2,cue+3):
  j=(f-start)*800
  a=samples[j:j+800]
  print(f,round(10*math.log10(sum(x*x for x in a)/len(a)),2),sum(x*y<0 for x,y in zip(a,a[1:])))
