from finish import *
from shutil import copyfile
frames=[1110,1165,1211,1212,1276,1305,1325,1457,1467,1474,1483,2015,2030,2043,2061,2068,2101,2107]
final=[1110,1165,1211,1467,1474,1483,2015,2030,2043,2061,2068,2101,2107]
def chosen(f):return ('r4-' if f in final else 'r3-')+str(f)
def compileclips():
 for k,(a,n) in {'Chase':(1110,270),'Exit':(1456,29),'Impact':(2007,113)}.items():
  clips[k]=(a,n);finish(k)
 ff('-i','out/C/Threat.mp4','-i',p/'Exit-v.mp4','-filter_complex','[0:v]trim=end_frame=16,setpts=PTS-STARTPTS[a];[0:v]trim=start_frame=45,setpts=PTS-STARTPTS[b];[a][1:v][b]concat=n=3:v=1:a=0[v]','-map','[v]','-map','0:a','-c:a','copy','-c:v','libx264','-crf',14,'-r',60,p/'Threat.mp4')
def crop(name,frames,box,prefixes):
 w,h=box[2]-box[0],box[3]-box[1]
 s=Image.new('RGB',(w*len(prefixes),(h+23)*len(frames)),'#151d2a')
 for i,f in enumerate(frames):
  for j,pr in enumerate(prefixes):
   label=chosen(f) if pr=='final' else pr+str(f)
   im=Image.open(p/(label+'.png')).convert('RGB').resize((540,960)).crop(box)
   x,y=w*j,(h+23)*i
   s.paste(im,(x,y));ImageDraw.Draw(s).text((x+6,y+h+3),label)
 s.save(p/(name+'.jpg'),quality=94)
if __name__=='__main__':
 if 'video' in sys.argv:compileclips()
 if 'before' in sys.argv:
  for f in frames:
   k,a=('Chase',1090) if f<1400 else ('Threat',1440) if f<1800 else ('Impact',2000)
   ff('-ss',(f-a)/60,'-i','out/C/'+k+'.mp4','-frames:v',1,p/f'old-{f}.png')
 grid('final',[chosen(f) for f in frames])
 grid('compare',[i for f in frames for i in ['old-'+str(f),chosen(f)]],270,4)
 crop('grip',[2061,2068,2101,2107],(80,350,505,580),['old-','r3-','final'])
 crop('feet',[1467,1474,1483,2015,2030,2043],(0,460,540,800),['old-','final'])
 crop('road',[1110,1211,1212,1305,1325],(0,250,540,790),['old-','final'])

