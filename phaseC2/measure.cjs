const mod = { exports: {} },
  assert = require("assert/strict");
new Function(
  "module",
  "require",
  require("esbuild").buildSync({
    stdin: {
      contents: ["actor", "../phaseC/ride", "story", "../phaseB/vehicle"]
        .map((x) => "export * from './phaseC2/" + x + "'")
        .join(";"),
      resolveDir: process.cwd(),
    },
    bundle: true,
    platform: "node",
    packages: "external",
    jsx: "automatic",
    write: false,
  }).outputFiles[0].text,
)(mod, require);
const { fight, solve, crews, rider, ride, road } = mod.exports;
let max = 0,
  grip = 0,
  count = 0,
  stats = {};
function measure(a, f) {
  const chains = solve(a);
  for (const c of chains)
    for (const [p, q, n] of [
      ["root", "knee", "leg"],
      ["knee", "ankle", "leg"],
      ["shoulder", "elbow", "u"],
      ["elbow", "wrist", "v"],
    ]) {
      const d = Math.hypot(...c[p].map((x, i) => x - c[q][i])),
        dev = Math.abs(d - c[n]),
        k = p + "-" + q;
      const s = (stats[k] ??= { min: Infinity, max: 0, error: -1 });
      s.min = Math.min(d, s.min);
      s.max = Math.max(d, s.max);
      if (dev > s.error) {
        s.error = dev;
        s.frame = f;
      }
      max = Math.max(max, dev);
      count++;
    }
  return chains;
}
for (let f = 0; f < 660; f++) {
  const { bars } = ride(Math.max(46, 46 + ((f - 556) * 54) / 49));
  for (const crew of crews)
    crew.forEach((role, i) =>
      measure(rider(f, role, i), f).forEach(({ wrist }, j) => {
        if (!i)
          grip = Math.max(
            grip,
            Math.hypot(wrist[0] + 13 - bars[j][0], wrist[1] - bars[j][1]),
          );
      }),
    );
  if (f >= 605) assert.equal(road(f), road(605));
}
for (let f = 627; f < 740; f++) {
  const { victim, guards, attacker } = fight(f);
  for (const a of [victim, attacker, ...guards.map((g) => g.a)]) measure(a, f);
}
assert(max < 1e-7 && grip < 1e-7);
console.log({ count, max, stats, grip, stop: road(659) - road(605) });
const {exitPose,track,advance}=mod.exports
let peak=0,checks=0
function planted(first,last,sample){
 const start=sample(first)
 for(let f=first+1;f<=last;f++){
 const next=sample(f)
 peak=Math.max(peak,Math.hypot(next[0]-start[0],next[1]-start[1]));checks++
 }}
for(let f=77;f<=103;f++)measure(exitPose(f).a,f)
planted(87,103,f=>{const {a,x,y}=exitPose(f);return [x+1.2*a.feet[1][0],y+1.2*a.feet[1][1]]})
for(const i of [0,1]){
 const point=(f,j)=>{const {x,a}=fight(f).guards[i];return [x+(i?-1:1)*a.feet[j][0],a.feet[j][1]]}
 planted(627,641,f=>point(f,0));planted(642,739,f=>point(f,1));planted(656,739,f=>point(f,0))}
const rush=(f,i)=>{const {ax,attacker}=fight(f);return [ax+attacker.feet[i][0],attacker.feet[i][1]]}
planted(655,663,f=>rush(f,1));planted(663,739,f=>rush(f,0));planted(671,712,f=>rush(f,1))
let gap=Infinity,rolling=0,wallError=0,closure=0
for(let f=390;f<660;f++){
 const {wall,x,scale,delta}=track(f),prev=track(f-1)
 if(f>=510)gap=Math.min(gap,wall-x-253*scale)
 if(f!==390&&f!==492)rolling=Math.max(rolling,Math.abs(delta-prev.delta+x-prev.x-scale*(road(f)-road(f-1))))
 if(f>510)wallError=Math.max(wallError,Math.abs(wall-prev.wall+delta-prev.delta))
 if(f>=605)assert.deepEqual(track(f),track(605))
}
for(let f=656;f<740;f++){
 const {victim,guards}=fight(f)
 guards.forEach(({x,a},i)=>{const wrist=solve(a)[1].wrist,v=solve(victim)[1-i].wrist
 closure=Math.max(closure,Math.hypot(x+(i?-1:1)*(wrist[0]+24)-v[0],wrist[1]-14-v[1]))})
}
console.log({checks,peak,gap,rolling,wallError,closure})
assert(gap>0&&Math.max(peak,rolling,wallError,closure)<1e-7)
