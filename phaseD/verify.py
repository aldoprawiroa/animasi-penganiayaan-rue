import csv,hashlib,pathlib,subprocess as sp,math,array
root=pathlib.Path('out/phaseD')
with open('phaseB/baseline.csv',encoding='utf-8-sig') as file:
 rows=list(csv.DictReader(file))
 for r in rows:
  assert hashlib.file_digest(open(r['Path'],'rb'),'sha256').hexdigest().upper()==r['Hash'],r['Path']
 print('SHA256 OK',len(rows))
for key in ['s5','glitch']:
 buf=array.array('f',sp.check_output(['ffmpeg','-v','error','-i',root/'B'/(key+'.mp4'),'-vn','-ar','48000','-ac','1','-f','f32le','-']))
 for n in range(28,33):
  x=buf[800*n:800*n+800]
  print(key,n-30,round(2*abs(sum(v*complex(math.cos(i*math.pi/24),math.sin(i*math.pi/24)) for i,v in enumerate(x)))/800,5))
