import numpy as np, subprocess,json,sys
from pathlib import Path
p=Path('out/phaseB')/sys.argv[1]
r=subprocess.Popen(['ffmpeg','-v','error','-i',p/'Light.mp4','-f','rawvideo','-pix_fmt','rgb24','-'],stdout=subprocess.PIPE)
res=[]
for i in range(360):
 a=np.frombuffer(r.stdout.read(540*960*3),np.uint8).reshape(960,540,3).astype(int)
 t=i%90/89
 x=90*(2*t*t*(3-2*t)-1)
 cx=300 if i//90==1 else 535
 y,u=np.where((a[:,:,2]>205)&(a[:,:,1]>116)&(a[:,:,0]<109))
 if i%90==0:ref=u.mean(),y.mean()
 res.append([abs(u.mean()-ref[0]+(x+90)/2),abs(y.mean()-ref[1]),len(u)])
 if i%90 in [10,80]:
  if i%90==10:b=a
  else:
   for j,k,l,m,d in [(335,490,103,146,.52),(530,750,175,410,1)]:
    target=round(x*d)
    costs=[np.abs(b[j:k,l:m]-a[j:k,l-z:m-z]).mean() for z in range(target-4,target+5)]
    print(i,d,target,np.argmin(costs)+target-4)
print('blue centroid max dx/dy and min pixels',np.max(res,axis=0)[:2],np.min(res,axis=0)[2])
print('SHA repeat', (p/'Light45.png').read_bytes()==(p/'Lightrepeat.png').read_bytes())

