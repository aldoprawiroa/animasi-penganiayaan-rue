from pathlib import Path
p=Path('phaseC/story.tsx')
s=p.read_text().replace("import {Rig}","import {Rig,Hand}").replace("import {stride}", "import {stride}")
s=s.replace('translate(-98 ','translate(-83 ').replace('scale(4.8)','scale(5.6)').replace('<g transform="translate(0 1290) scale(2.1)" style={{filter:\'brightness(.65)\'}}><Figure a={officer(f)}/></g>','''<g transform="translate(-30 1390) scale(1.94)" style={{filter:'brightness(.72)'}}><path d="M-12 -82L89 -68L153 -126" stroke="#070c18" strokeWidth="43" fill="none"/><path d="M-12 -82L89 -68L153 -126" stroke="#433a48" strokeWidth="31" fill="none"/><g transform={'translate(153 '+(-129+2*sin(f*.1))+')'}><Hand side="right" pose="grip" surface="back"/></g></g>''')
s=s.replace('y={-15}', 'y={0}').replace('17,w[1]+16','12,w[1]+14').replace('angle:58','angle:45').replace('s={1} a={victim}/>','''s={1} a={victim}/>{f>=654&&victim.arms.map(({target},i)=><g key={i} transform={'translate('+target+') scale('+(i?1:-1)+' 1) translate(-12 14) rotate(45)'}><Hand side="right" pose="fist" surface="back"/></g>)}''')
s=s.replace('152,-45','163,-45').replace('13*p-8*wind','13*p-8*wind+9*kick').replace('[-40,142]','[-40,142]').replace('332+480*e(f,0,62)','332+1.32*(stride(Math.min(f,62)+55).hip[0]-stride(55).hip[0])')
s=s.replace('x={270+177*u}', 'x={270+130*u}').replace('y={1267-120*u}', 'y={1267-120*u}')
p.write_text(s)

