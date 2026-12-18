from PIL import Image,ImageDraw
import sys
out='out/C2/'
def grid(name,items,w=216,n=5):
 h=w*16//9;s=Image.new('RGB',(n*w,((len(items)+n-1)//n)*(h+22)),'#101726')
 for i,item in enumerate(items):
  x=i%n*w;y=i//n*(h+22)
  s.paste(Image.open(out+item+'.png').convert('RGB').resize((w,h)),(x,y));ImageDraw.Draw(s).text((x+6,y+h+2),item)
 s.save(out+name+'.jpg',quality=92)
if __name__=='__main__':grid(sys.argv[1],sys.argv[2:])
