from PIL import Image
from pathlib import Path
import subprocess,sys
root=Path('out/phaseB')/sys.argv[1]
def window(name,first,last,box,w):
 p=root/(name+'.mp4')
 if not p.exists():return
 data=subprocess.check_output(['ffmpeg','-v','error','-i',p,'-vf',f'select=between(n\\,{first}\\,{last})','-fps_mode','passthrough','-pix_fmt','rgb24','-f','rawvideo','-'])
 size=540*960*3
 assert len(data)==size*(last-first+1)
 h=int(w*(box[3]-box[1])/(box[2]-box[0]))
 grid=Image.new('RGB',(w*5,h*((last-first)//5+1)))
 for i in range(last-first+1):
  frame=Image.frombytes('RGB',(540,960),data[i*size:(i+1)*size]).crop(box)
  grid.paste(frame.resize((w,h)),(i%5*w,i//5*h))
 grid.save(root/(name+'-'+str(first)+'.jpg'),quality=95)
window('Stride',101,115,(85,485,407,759),170)
window('Hold',44,53,(110,296,430,575),199)
window('Hold',89,98,(110,296,430,575),199)
window('Signal',47,56,(10,275,263,530),160)
window('Brake',95,104,(120,225,485,596),195)
window('Impact',51,65,(88,248,450,610),198)
names=['Stride108','Signal80','Hold65','Brake82','Impact64','Locked']
sheet=Image.new('RGB',(1080,1280))
for i,name in enumerate(names):
 p=root/(name+'.png')
 if p.exists():sheet.paste(Image.open(p).resize((360,640)),(i%3*360,i//3*640))
sheet.save(root/'review.jpg',quality=96)
