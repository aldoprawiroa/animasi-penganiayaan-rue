const mod = { exports: {} };
new Function(
  "require",
  "module",
  require("esbuild").buildSync({
    entryPoints: ["phaseD4/timeline.ts"],
    bundle: true,
    platform: "node",
    packages: "external",
    write: false,
    loader: { ".png": "dataurl" },
    jsx: "automatic",
  }).outputFiles[0].text,
)(require, mod);
const { drag, solve, turn, officerX, stopPose, rider } = mod.exports;
const errs = {},
  plants = [[], []];
for (let f = 0; f < 123; f++) {
  const { cop, x, y, r, step, fall } = drag(f);
  for (const a of [
    cop,
    {
      ...cop,
      role: "rui",
      bike: fall > 0,
      hip: [0, step.bob],
      feet: step.feet.map((v) => turn(v, -r + 90 * fall)),
      arms: [{}, {}],
    },
  ]) {
    try {
      solve(a);
    } catch (e) {
      errs[a.role] ??= [];
      errs[a.role].push([f, e.message]);
    }
  }
}
for (let f = 0; f < 393; f++) {
  const a = stopPose(f);
  for (const [i, c] of solve(a).entries()) {
    if (c.ankle[1] === 142 + i * 10)
      plants[i].push([f, officerX(f) - 1.62 * c.ankle[0]]);
  }
}
for (const entries of plants)
  for (let i = 1; i < entries.length; i++)
    if (
      entries[i][0] === entries[i - 1][0] + 1 &&
      Math.abs(entries[i][1] - entries[i - 1][1]) > 0.0001
    )
      throw Error("slip");
for (const [k, v] of Object.entries(errs))
  console.log(k, v.length, v[0], v.at(-1));
if (Object.keys(errs).length) process.exit(1);
console.log(
  "Officer stance OK",
  plants.map((a) => a.length),
);
const {ride}=(()=>{const m={exports:{}};new Function("require","module",require("esbuild").buildSync({entryPoints:["phaseB/vehicle.ts"],platform:"node",bundle:true,write:false}).outputFiles[0].text)(require,m);return m.exports})()
let maxError=0,barCount=0
for(let f=0;f<660;f++){
 const a=rider(f,"dinda",0),{bars}=ride(Math.max(46,46+(f-556)*54/49))
 solve(a).forEach(({wrist,angle},i)=>{
 const [dx,dy]=turn([0,-13],angle)
 if(!a.arms[i].handle)throw Error("no grip")
 maxError=Math.max(maxError,Math.hypot(wrist[0]+dx-bars[i][0],wrist[1]+dy-bars[i][1]))
 barCount++
 })
}
console.log({maxError,barCount})
if(maxError>.001)throw Error("handle")
