from pathlib import Path
p=Path('phaseC/actor.tsx')
s=p.read_text().replace('target?: P;', 'bend?:number;target?: P;').replace('u, v, 1)','u, v, arm.bend??1)').replace('gun?:boolean; ','')
s=s[:s.index('if(arm.gun)')]+s[s.index('if (!arm.handle)'):]
p.write_text(s)
p=Path('phaseC/story.tsx')
s=p.read_text().replace('target:add(hip','bend:i?-1:1,target:add(hip').replace('target:[-62','bend:-1,target:[-62')
s=s[:s.index('{f>=654&&')]+s[s.index('{f>=655&&'):]
s=s.replace('translate(-30 1390)','translate(71 1516)').replace('scale(1.94)','scale(1.94) rotate(-10)').replace('scale(5.6)','scale(5.6)').replace('x={660}', 'x={618}').replace('s={3.14}','s={3.02}').replace('y={1390}','y={1320}')
s=s.replace("x={332+1.32*(stride(Math.min(f,62)+55).hip[0]-stride(55).hip[0])}", "x={332+1.32*(stride(Math.min(f,62)+55).hip[0]-stride(55).hip[0])}")
s=s.replace("a={f<62?", "a={f<62?")
s=s.replace('angle:76','angle:20').replace('[153,-165]','[162,-155]').replace('13*p-8*wind','19*p-8*wind').replace('x={-199','x={-191')
s=s.replace('lean:9+12*p','lean:9+14*p')
p.write_text(s)

