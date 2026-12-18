from pathlib import Path
for name in ['actor','face','bike']:
 s=Path('phaseB/'+name+'.tsx').read_text().replace('./light','../phaseB/light').replace('./motion','../phaseB/motion').replace('role === "known" || role === "abil"','["known","abil","friend","cop"].includes(role)')
 if name=='actor':
  s=s.replace('| "known";','| "known" | "cop" | "friend" | "heavy";').replace('role === "rui"\n','role === "heavy" ? [98,94] : role === "rui"\n').replace('body[role]', 'body[role]').replace('d ? "dinda" : "rui"','role==="heavy"?"heavy":d ? "dinda" : "rui"').replace('Player({ role,','Player({ role: role as "cop",').replace('handle?:','gun?:boolean; handle?:').replace('if (!arm.handle)', '''if(arm.gun){const [palm,,fingers]=hand.props.children;return <><g {...hand.props}>{palm}</g><path stroke="#080e19" strokeWidth="6" fill="#607185" d="M-9 -39H108V-12H19L9 4H-10Z"/><path stroke="#ebebde" strokeWidth="4" d="M0 -32H99"/><g {...hand.props}>{fingers}</g></>}
  if (!arm.handle)''')
 if name=='face':s=s.replace('const node','if(role==="heavy")return <Portrait role="heavy" v={a.quarter?"quarter":"side"} f={f} acting/>;const node')
 if name=='bike':s=s.replace('angle = 0','family=true,angle = 0').replace('{ angle?:','{ family?:boolean;angle?:').replace('fill="#1d93af"','fill={family?"#1d93af":"#823848"}').replace('-177, 177','-278, 177').replace('M-177','M-278').replace('-244','-365').replace('-226','-362').replace('-211','-349').replace('-220','-339').replace('-243','-363').replace('-209','-329').replace('-217','-337').replace('-234','-354')
 Path('phaseC/'+name+'.tsx').write_text(s)

