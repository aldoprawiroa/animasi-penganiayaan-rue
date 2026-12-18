"""Run at the project root after rendering R1.1. Read older media only."""
from pathlib import Path
import hashlib,json,subprocess
from PIL import Image,ImageChops,ImageDraw

p=Path('out/v2/characters-r1-1')
old=p.parent/'characters-r1'
video=p/'acting.mp4'
streams=json.loads(subprocess.check_output(['ffprobe','-v','error','-count_frames','-show_streams','-of','json',str(video)]))['streams']
assert len(streams)==1
s=streams[0]
fields=['codec_name','width','height','r_frame_rate','duration','nb_read_frames']
print({k:s[k] for k in fields})
assert [s[k] for k in fields]==['h264',540,960,'60/1','7.500000','450']
assert (p/'repeat.png').read_bytes()==(p/'frame-100.png').read_bytes()
print('f100',hashlib.sha256((p/'repeat.png').read_bytes()).hexdigest())
def frames(src,indices):
    proc=subprocess.Popen(['ffmpeg','-v','error','-i',str(src),'-an','-f','rawvideo','-pix_fmt','rgb24','-'],stdout=subprocess.PIPE)
    result={}
    for i in range(450):
        buf=proc.stdout.read(540*960*3)
        if i in indices or (src==video and 40<=i<=55):
            img=Image.frombytes("RGB",(540,960),buf)
            if src==video and 40<=i<=55:
                print(i,next(x for x in range(540) if img.crop((x,180,x+1,650)).getextrema()[0][1]>150))
            if i in indices:result[i]=img
    assert proc.wait()==0
    return result
rows=[[0,29,38,40,43,48],[55,58,61,68,76,84],[99,100,101,115,130,149],[176,204,210,214,234,266],[357,375,388,400,412,440]]
idx=sum(rows,[])+list(range(210,216))
new=frames(video,idx)
prev=frames(old/'acting.mp4',[100,176,214,266,440])
def join(images,cols):
    w,h=images[0].size
    result=Image.new('RGB',(w*cols,h*((len(images)+cols-1)//cols)))
    for i,im in enumerate(images):result.paste(im,(i%cols*w,i//cols*h))
    return result
def small(im,w=360):
    return im.resize((w,w*16//9),Image.Resampling.LANCZOS)
def shot(a):
    return [small(im) for im in a]
def detail(im):
    return im.crop((0,359,540,719))
# Each row has the same coordinates for both versions. Full mobile view, then crops.
ab=Image.new('RGB',(1080,1920),'#263349')
for i,im in enumerate([prev[100],new[100]]):
    y=i*960
    ab.paste(small(im),(0,y))
    ab.paste(im.crop((0,183,540,663)).resize((720,640)),(360,y))
    for j,x in enumerate([16,283]):
        ab.paste(im.crop((x,276,x+235,436)).resize((470,320)),(540*j+35,y+640))
ab.save(p/'rui-f100-before-after.png')
join([small(new[i],180) for row in rows for i in row],6).save(p/'regression.jpg',quality=96)
join([detail(source[i]) for source in (prev,new) for i in (176,214,266)],3).save(p/'contact.jpg',quality=95)
join([detail(new[i]).resize((360,240)) for i in range(210,216)],3).save(p/'grip.jpg',quality=96)
join(shot([new[i] for i in [99,100,101,176,214,266,357,400,440]]),3).save(p/'phone.jpg',quality=96)
join([small(Image.open(folder/(r+'.png')).convert('RGB')) for folder in (old,p) for r in ['rui','heavy','dinda']],3).save(p/'angles.jpg',quality=95)
join([im.crop((120,657,420,827)) for im in [prev[440],new[440]]],2).save(p/'feet.jpg',quality=95)
def silhouette(im):
    delta=ImageChops.difference(im,Image.new('RGB',im.size,im.getpixel((4,4))))
    mask=Image.frombytes('L',im.size,bytes(255 if max(rgb)>17 else 0 for rgb in delta.get_flattened_data()))
    ImageDraw.floodfill(mask,(0,0),128)
    return mask.point(lambda n:0 if n==128 else 255).convert('RGB')
join([small(silhouette(new[i])) for i in (100,266,440)],3).save(p/'silhouette.jpg',quality=95)
join(shot([Image.open(p/(name+'.png')).convert('RGB') for name in ('hand-anatomy','cross','anxiety-test')]),3).save(p/'probe.jpg',quality=95)
join(shot([new[i] for i in (100,214,440)]),3).save(p/'poses.jpg',quality=95)
small(ab,540).save(p/'compare.jpg',quality=96)
for im in sorted(p.iterdir()):
    if im.suffix in ['.png','.jpg']:
        with Image.open(im) as f:
            f.load()
            if im.suffix=='.png' and im.name!='old.png':assert f.size==(1080,1920)
            print(im.name,f.size)

