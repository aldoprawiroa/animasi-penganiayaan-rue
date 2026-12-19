from PIL import Image,ImageDraw
import subprocess as sp, pathlib,sys,json
p=pathlib.Path('out/phaseD5')/sys.argv[1]
def ff(*args):
 return sp.check_output(['ffmpeg','-loglevel','error','-n',*map(str,args)])
def grid(name,ims,w,cols):
 h=w*16//9
 dst=Image.new('RGB',(cols*w,((len(ims)+cols-1)//cols)*(h+19)),'#101826')
 for i,(key,im) in enumerate(ims):
  x,y=i%cols*w,i//cols*(h+19)
  dst.paste(im.resize((w,h)),(x,y))
  ImageDraw.Draw(dst).text((x+3,y+h),key)
 assert not (p/(name+'.jpg')).exists()
 dst.save(p/(name+'.jpg'),quality=94)
for arg in sys.argv[2:]:
 name,opt,*keys=arg.split(',')
 if opt=='clip':
  a,b,*samples=map(int,keys)
  path=p/(name+'.mp4')
  ff('-i',p/(name+'-v.mp4'),'-ss',a/60,'-i','out/penganiayaan-rui-final.mp4','-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-b:a','192k','-t',(b-a+1)/60,path)
  meta=json.loads(sp.check_output(['ffprobe','-v','error','-show_streams','-show_format','-of','json',path]))
  path.with_suffix('.json').write_text(json.dumps(meta,indent=2))
  v,s=meta['streams']
  assert (v['width'],v['height'],v['codec_name'],v['r_frame_rate'],int(v['nb_frames']),s['codec_name'])==(540,960,'h264','60/1',b-a+1,'aac')
  raw=ff('-i',path,'-vf','scale=225:400','-f','rawvideo','-pix_fmt','rgb24','-')
  grid(name,[(str(i),Image.frombytes('RGB',(225,400),raw[(i-a)*270000:(i-a+1)*270000])) for i in samples],207,4)
 else:
  ims=[]
  for k in keys:
   if ':' in k:
    k,f=k.split(':')
    dest=p/('v1-'+f+'.png')
    if not dest.exists():ff('-ss',int(f)/60,'-i','out/penganiayaan-rui-final.mp4','-frames:v',1,dest)
    ims.append(('V1 '+f,Image.open(dest)))
   ims.append((k,Image.open(p/(k+'.png'))))
  grid(name,ims,int(opt),min(4,len(ims)))


