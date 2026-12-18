from review import *
import hashlib,csv
def sha(x):return hashlib.sha256(pathlib.Path(x).read_bytes()).hexdigest()
with open('phaseB/baseline.csv',encoding='utf-8-sig') as stream:
 rows=list(csv.DictReader(stream));assert all(sha(r['Path']).upper()==r['Hash'] for r in rows)
 print(len(rows),'baseline OK')
assert sha(p/'repeat.png')==sha(p/'r4-2068.png')
print('repeat 2068 OK')
for k,n,a in [('Chase',270,1110),('Threat',240,1440),('Impact',113,2007)]:
 info=json.loads(sp.check_output(['ffprobe','-v','error','-show_entries','stream=codec_name,width,height,r_frame_rate,duration,nb_frames','-of','json',p/(k+'.mp4')]))['streams']
 print(k,info);v=info[0]
 assert (v['width'],v['height'],v['codec_name'],v['r_frame_rate'],int(v['nb_frames']),info[1]['codec_name'])==(540,960,'h264','60/1',n,'aac')
 for start,end,box,name in {'Chase':[(1209,1214,(0,230,540,800),'cut'),(1322,1327,(0,360,540,770),'stop')],'Threat':[(1464,1469,(54,407,344,799),'plant')],'Impact':[(2060,2074,(125,388,355,563),'recoil'),(2099,2110,(125,388,355,563),'kick'),(2037,2042,(0,538,354,788),'approach')]}[k]:
  w,h=box[2]-box[0],box[3]-box[1];cols=5 if name=='recoil' else 3
  s=Image.new('RGB',(cols*w,(end-start+1)//cols*(h+20)))
  raw=sp.check_output(['ffmpeg','-loglevel','error','-ss',str((start-a)/60),'-i',p/(k+'.mp4'),'-frames:v',str(end-start+1),'-f','rawvideo','-pix_fmt','rgb24','-'])
  for i in range(end-start+1):
   size=540*960*3;im=Image.frombytes('RGB',(540,960),raw[i*size:(i+1)*size]).crop(box);x,y=i%cols*w,i//cols*(h+20);s.paste(im,(x,y));ImageDraw.Draw(s).text((x+3,y+h+2),str(start+i))
  s.save(p/(name+'.jpg'),quality=95)
for name in ['compare','road','feet']:
 im=Image.open(p/(name+'.jpg'));im.thumbnail((690,1150));im.save(p/(name+'-small.jpg'))
print('18 pairs OK')
