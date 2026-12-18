from pathlib import Path
p=Path('phaseC2/story.tsx')
s=p.read_text().replace('77,88','77,87').replace('45-10*sin','45-5*sin').replace('angles: [26, 114], pose: "fist"','target:[27,-57], angle:18, pose:"fist"').replace('k * (85 + 16 * hold)','k * (85 + (i ? -11 : 16) * hold)').replace('i * 12','i * 12').replace('49 - 37 * wind, -123','42 - 31 * wind, -115')
s=s.replace('1.74:1.31','1.64:1.31').replace('620-161','616-84').replace('low?620:524','low?616:524').replace('low?1510:1420','low?1480:1420')
s=s.replace('1420-1.75*delta','1450-1.75*delta').replace('v-479','v-392')
p.write_text(s)
p=Path('phaseC2/actor.tsx')
s=p.read_text().replace('role === "abil"\n', 'role === "abil" || (a.mirror && role !== "cop")\n')
p.write_text(s)

