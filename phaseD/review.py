from PIL import Image,ImageDraw
from pathlib import Path
import subprocess
p=Path('out/phaseD')
def sheet(name,entries,w,h,cols):
 dst=Image.new('RGB',(w*cols,(h+22)*((len(entries)+cols-1)//cols)),'#142034')
 for i,(label,im) in enumerate(entries):
  x,y=i%cols*w,i//cols*(h+22)
  dst.paste(im.resize((w,h)),(x,y))
  ImageDraw.Draw(dst).text((x+4,y+h+3),label)
 assert not (p/(name+'.jpg')).exists()
 dst.save(p/(name+'.jpg'),quality=96)
def get(k):return Image.open(p/(k+'.png'))
c=[]
for f,key in [(632,'seat632'),(680,'go'),(700,'seat700'),(715,'seat715'),(725,'door'),(735,'seat735'),(740,'seat740')]:
 u=((f-632)/108)**2
 x,y=int(758-110*u),int(1315-131*u)
 c.append((str(f),get('C/'+key).crop((x-260,y-475,x+40,y-175))))
sheet('C/grip',c,300,300,4)
pairs='A/179 A/180 A/719 A/720 A/2119 A/open A/2629 B/0 B/973 B/run B/last C/start C/escort C/early'.split()
subprocess.run(['ffmpeg','-v','error','-n','-ss','0.9','-i',p/'A/launch.mp4','-frames:v','1',p/'A/719.png'],check=True)
sheet('joins',[(k,get(k)) for k in pairs],160,284,4)
for sub,keys in [('A','intro wait hit fall end plea shout 2629'),('B','reply memory pocket pressure hold extreme falling contact kick shield wide last'),('C','see recall palm escort early slow off r451 r476 wave r610 r631 depart door black')]:
 sheet(sub+'/overview',[(k,get(sub+'/'+k)) for k in keys.split()],225,400,4)
for name in ['ride','stop']:
 im=Image.open(p/('C/'+name+'.jpg'));im.thumbnail((550,950));im.save(p/('C/'+name+'-small.jpg'))
