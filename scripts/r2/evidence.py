from pathlib import Path
import subprocess as sp, json, hashlib, csv
from PIL import Image
root=Path('out/v2/characters-r2')
movie=root/'acting.mp4'
probe=json.loads(sp.check_output(['ffprobe','-v','error','-show_streams','-show_format','-of','json',movie]))
(root/'probe.json').write_text(json.dumps(probe,indent=2))
s,=probe['streams']
assert (s['codec_name'],s['width'],s['height'],s['avg_frame_rate'],int(s['nb_frames']),float(s['duration']))==('h264',540,960,'60/1',720,12)
def sheet(name,frames,cols,width,box=None,src=movie):
    rows=len(frames)//cols
    select='+'.join('eq(n\\,%d)'%f for f in frames)
    crop='crop='+box+',' if box else ''
    sp.run(['ffmpeg','-loglevel','error','-y','-i',src,'-vf',f'select={select},{crop}scale={width}:-1,tile={cols}x{rows}','-frames:v','1',root/(name+'.png')],check=True)
sheet('contact',[i*120+j for i in range(6) for j in [12,75]],6,180)
sheet('stop',range(402,418),4,190,'278:400:0:230')
sheet('turn',range(392,400),4,170,'260:270:0:435')
sheet('phone',[75,195,315,435,555,675],3,360)
sheet('cuts',[119,120,239,240,359,360,479,480,599,600],2,130)
sheet('trio',[47,99,100,101,176,210,214,215,266,357,412,440],4,160,src=root.parent/'characters-r1-1/acting.mp4')
for name in ['angles','lineup','silhouette','compare','locals','frame-100','frame-214','frame-440']:
    with Image.open(root/(name+'.png')) as im: im.verify()
def verify(files):
    diff=[p for p,h in files.items() if not Path(p).is_file() or hashlib.sha256(Path(p).read_bytes()).hexdigest()!=h.lower()]
    print(len(files),'hashes, differences',diff[:5])
    return [len(files),diff]
result=[verify({row['Path']:row['Hash'] for row in csv.DictReader((root/'baseline.csv').open(encoding='utf-8-sig'))}),verify(json.loads((root.parent/'characters-r1-1/baseline.json').read_text(encoding='utf-8-sig')))]
(root/'integrity.json').write_text(json.dumps(result))
assert not any(x[1] for x in result)
