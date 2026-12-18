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
