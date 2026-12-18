from PIL import Image
from pathlib import Path
import subprocess
p=Path('out/v2/characters-r1')
def sheet(files,w,n,name):
 h=w*16//9
 out=Image.new('RGB',(w*n,h*((len(files)+n-1)//n)))
 for i,file in enumerate(files):
  im=Image.open(p/(file+'.png')).convert('RGB')
  out.paste(im.resize((w,h),Image.Resampling.LANCZOS),(i%n*w,i//n*h))
 out.save(p/(name+'.jpg'),quality=95)
sheet(['blind-test'],360,1,'blind')
sheet(['rui','dinda','heavy','lineup','silhouettes','before-after'],360,3,'phone')
sheet(['expressions','details','effects','hands'],315,2,'review')
def frames(idx,w,n,title):
 spec='+'.join('eq(n\\,%s)'%i for i in idx)
 subprocess.run(['ffmpeg','-v','error','-y','-i',str(p/'acting.mp4'),'-vf','select='+spec+',scale='+str(w)+':'+str(w*16//9)+',tile='+str(n)+'x'+str(len(idx)//n),'-frames:v','1','-q:v','2',str(p/(title+'.jpg'))],check=True)
frames([0,18,37,55,74,125,150,184,204,214,234,280,300,345,369,388,408,437],180,6,'motion')
frames([100,270,435],360,3,'acting-phone')
frames([210,211,212,213,214,215],180,6,'grip')

import io
sheet=Image.new('RGB',(990,330))
for i,(n,x,y) in enumerate([(176,4,490),(214,233,426),(266,316,330)]):
 im=Image.open(io.BytesIO(subprocess.check_output(['ffmpeg','-v','error','-i',str(p/'acting.mp4'),'-vf',f'select=eq(n\\,{n})','-frames:v','1','-f','image2pipe','-c:v','png','-'])))
 sheet.paste(im.crop((x,y,x+220,y+220)).resize((330,330)),(330*i,0))
sheet.save(p/'contact.jpg',quality=97)

import json,hashlib
for name in 'rui dinda heavy lineup silhouettes expressions blind-test before-after hands details effects check-a check-b'.split():
 im=Image.open(p/(name+'.png'))
 assert im.size==(1080,1920)
 im.load()
for x in p.glob('*.jpg'):
 im=Image.open(x)
 im.load()
 print(x.name,im.size)
assert (p/'check-a.png').read_bytes()==(p/'check-b.png').read_bytes()
print('repeated frame OK',hashlib.sha256((p/'check-a.png').read_bytes()).hexdigest())
v=json.loads(subprocess.check_output(['ffprobe','-v','error','-count_frames','-show_streams','-of','json',str(p/'acting.mp4')]))['streams']
assert len(v)==1
a=[v[0][k] for k in ['codec_name','width','height','r_frame_rate','duration','nb_read_frames']]
print(a)
assert a==['h264',540,960,'60/1','7.500000','450']


