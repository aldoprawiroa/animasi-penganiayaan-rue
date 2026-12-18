from finish import *
import hashlib,csv,re
def digest(x):return hashlib.sha256(pathlib.Path(x).read_bytes()).hexdigest()
with open('phaseB/baseline.csv',encoding='utf-8-sig') as file:
 rows=list(csv.DictReader(file));print('baseline',len(rows),[r['Path'] for r in rows if digest(r['Path']).upper()!=r['Hash']])
print('repeat',digest(p/'C-1570.png')==digest(p/'repeat2.png'))
grid('pairs',[pr+str(f) for f in pairs for pr in ['V1-','C-']],300,4)
grid('changes',[pr+str(f) for f in [4,1050,1570,2061,2101] for pr in ['a','C-']],258,4)
for k,(a,n) in clips.items():
 file=p/(k+'.mp4')
 info=json.loads(sp.check_output(['ffprobe','-v','error','-show_entries','stream=codec_name,nb_frames,width,height,r_frame_rate,duration','-of','json',file]))['streams']
 assert int(info[0]['nb_frames'])==n
 stats=sp.run(['ffmpeg','-i',file,'-af','ebur128=peak=true,astats','-f','null','-'],capture_output=True,text=True).stderr
 print(k,info,re.findall(r'(?:Peak:|I:|Peak level dB:)\s+[-.0-9]+',stats)[-4:])
 for center in {'Hook':[135],'Chase':[1276,1325],'Threat':[1484],'Impact':[2061,2101]}[k]:
  names=[]
  for f in range(center-4,center+5):
   if f>=a+n:continue
   name='t'+str(f);names.append(name)
   ff('-ss',(f-a)/60,'-i',file,'-frames:v',1,p/(name+'.png'))
  grid('seq'+str(center),names,180,3)
for f in pairs:
 for pr in ('V1-','C-'):assert Image.open(p/(pr+str(f)+'.png')).size==(1080,1920)
print('12 pairs verified')
s=Image.new('RGB',(900,960))
for i,f in enumerate([2045,2061,2068,2101,2107,1570]):
 im=Image.open(p/f'C-{f}.png').crop((60,560,1020,1210)).resize((450,305))
 x=i%2*450;y=i//2*320;s.paste(im,(x,y));ImageDraw.Draw(s).text((x,y+305),str(f))
s.save(p/'hands.jpg',quality=94)

