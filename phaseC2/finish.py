from sheet import *
import subprocess as sp,pathlib,json,time
p=pathlib.Path(out)
clips={'Hook':(0,180),'Chase':(1090,240),'Threat':(1440,240),'Impact':(2000,120)}
pairs=[4,111,850,1050,1276,1325,1440,1570,1930,2061,2068,2101]
def ff(*args):
 sp.run(['ffmpeg','-loglevel','error','-y',*map(str,args)],check=True)
def finish(k):
 a,n=clips[k]
 ff('-i',p/(k+'-v.mp4'),'-ss',a/60,'-i','out/penganiayaan-rui-final.mp4','-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-b:a','192k','-t',n/60,p/(k+'.mp4'))
def pairsheet():
 for f in pairs:
  ff('-ss',f/60,'-i','out/penganiayaan-rui-final.mp4','-frames:v',1,p/f'V1-{f}.png')
 grid('pairs',[pr+str(f) for f in pairs for pr in ['V1-','C-']],300,4)
if __name__=='__main__':
 for k in sys.argv[1:]:
  if k=='pairs':pairsheet()
  else:finish(k)
