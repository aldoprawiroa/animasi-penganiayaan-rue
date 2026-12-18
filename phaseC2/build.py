from pathlib import Path
a,b=Path('phaseC'),Path('phaseC2')
for n in ['render.cjs','qa.cjs','measure.cjs','index.tsx','tsconfig.json','sheet.py','finish.py','actor.tsx','story.tsx']:
 s=(a/n).read_text(encoding='utf-8-sig').replace('phaseC/','phaseC2/').replace('out/C/','out/C2/').replace('"C24"','"C24Revision"')
 for key in ['ride','face','map','evidence']:s=s.replace('"./'+key+'"','"../phaseC/'+key+'"')
 if n=='measure.cjs':s=s.replace('"ride"', '"../phaseC/ride"')
 if n=='actor.tsx':
  s=s.replace('role === "abil" || a.mirror','role === "abil"').replace('bike?: boolean;', 'bike?: boolean; frontGrip?:boolean;')
  s=s.replace('  return (\n    <g {...r.base.props}', '''  if(a.frontGrip)return <g {...r.base.props} transform={a.mirror?"scale(-1 1)":"scale(1)"}>{arm(1)}</g>
  return (
    <g {...r.base.props}''')
 if n=='story.tsx':
  s=s.replace('import { Moto }','import { Moto,rider }')
  s=s[:s.index('export function Chase')]+(b/'blocking.txt').read_text()+s[s.index('export function fight'):]
  s=s.replace('const x = k * (166 + 145 * (1 - hold))','const step=advance(f,627,656,145,false),x=k*(311-step.travel)').replace('mirror: k > 0,','mirror: k > 0, feet:step.feet,hip:[0,step.bob],')
  s=s.replace('Math.abs(x - w[0]) - 12, w[1] + 14','Math.abs(x - w[0]) - 24, w[1] + 14').replace('angle: 45','angle: 55')
  s=s.replace('const attacker: Actor','const rush=advance(f,655,671,156,true);const attacker: Actor').replace('9 * kick, 0','9 * kick, rush.bob').replace('feet: [[-40, 142]', 'feet:f<671?rush.feet:[[-40, 142]').replace('[46, 148]','[46, 152]').replace('return { victim, guards, attacker };','return { victim, guards, attacker,ax:-347+rush.travel };').replace('guards, attacker } = fight','guards, attacker,ax } = fight').replace('-191 - 205 * (1 - e(f, 655, 669))','ax')
  s=s.replace('      {f >= 655 && (','''      {guards.map(({a,x},i)=><Place key={i} x={x} y={0} s={1} a={{...a,frontGrip:true}} dim={.78}/>)}
      {f >= 655 && (''')
  s=s.replace('angles: [32, 140]', 'angles: [26, 114]').replace('56 - 37 * wind, -114','49 - 37 * wind, -123')
  start=s.index('          {f >= 77 && (');end=s.index('        </>',start)
  s=s[:start]+'''          {f>=77 && <Dismount f={f}/>}
'''+s[end:]
  s=s.replace('d={527 * t}','d={632/1.2 * t}')
 (b/n).write_text(s,encoding='utf8')

