from pathlib import Path
from PIL import Image
import sys,subprocess,json
root=Path('out/phaseB')/sys.argv[1]
def grid(images,n,name,w):
 h=w*16//9
 sheet=Image.new('RGB',(n*w,((len(images)+n-1)//n)*h))
 for i,v in enumerate(images):sheet.paste(v.resize((w,h)),(i%n*w,i//n*h))
 sheet.save(root/(name+'.jpg'),quality=95)
for p in root.glob('*.mp4'):
 info=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_streams','-show_format','-of','json',p]))
 p.with_suffix('.json').write_text(json.dumps(info,indent=2))
 s,=info['streams']
 assert (s['codec_name'],s['width'],s['height'],s['r_frame_rate'])==('h264',540,960,'60/1')
 n=int(s['nb_frames'])
 print(p.name,n)
 frames=[10,45,80,100,135,170,190,225,260,280,315,350] if n==360 else [0,20,40,60,75,90,110,n-1]
 def extract(ids):
  data=subprocess.check_output(['ffmpeg','-v','error','-i',p,'-vf','select='+'+'.join('eq(n\\,%d)'%i for i in ids),'-fps_mode','passthrough','-pix_fmt','rgb24','-f','rawvideo','-'])
  size=540*960*3
  assert len(data)==size*len(ids)
  return [Image.frombytes('RGB',(540,960),data[i:i+size]) for i in range(0,len(data),size)]
 grid(extract(frames),3 if n==360 else 4,p.stem,180)
 if n==360:
  grid([Image.open(root/(name+'.png')) for name in ['Gate','Chase','Alley','Home','Light45','Light135','Light225','Light315']],4,'sets',360)
  grid(extract([44,45,46]),3,'pass',360)
