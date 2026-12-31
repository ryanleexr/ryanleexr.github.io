const fs = require("node:fs");
const vm = require("node:vm");
const assert = require("node:assert/strict");
const path = require("node:path");
const source = ["catalog", "changes", "engine"]
  .map((file) =>
    fs.readFileSync(path.join(__dirname, "../trainer", file + ".js"), "utf8"),
  )
  .join("\n");
vm.runInNewContext(
  source +
    `
for(const c of catalog){
 for(let key=0;key<12;key++){
 const a=exercise(c,{key,octave:0,inv:key%4,spread:key%2,beats:2,voicing:key%3,pattern:'Ascending'})
 assert(a.answer)
 assert(a.events.length)
 for(const e of a.events){
 assert(e.ns.length)
 assert(e.ns.every(n=>Number.isInteger(n)&&n>=0&&n<=127),c.name)
 assert(e.beats>0)
 }
 if(c.symbol){
 const ref=a.h.comparison
 assert(ref,c.name)
 assert.equal(pcs(ref.ns),pcs(qualities[ref.symbol].notes.map(n=>n+a.h.root)),c.name)
 assert.notEqual(ref.ns.join(),a.h.ns.join(),c.name)
 if(c.symbol==="maj9#5"){
 assert.equal(ref.symbol,"maj9")
 assert.equal(ref.ns.filter(n=>!a.h.ns.includes(n)).length,1)
 }
 }
 if(c.chords){
 assert(c.chords.length>=2&&c.chords.length<=8)
 for(const [l,r] of c.tags)assert(l>=1&&l<r&&r<=a.hs.length)
 }
 }
}
for(const c of catalog.filter(x=>x.symbol&&!x.style&&["A1","A2","A3","A4J","A5J"].includes(x.id))){
 for(const mode of ["Complete","Practical","Rootless"]){
 for(const key of [0,3,6,11]){
 const q=qualities[c.symbol]
 const h=voicedExercise(c,48+key,{chordMode:mode,inv:key%3,spread:key%2})
 assert(h.ns.length>=2,c.name)
 if(mode==="Complete")assert.equal(h.omitted.length,0)
 const rootless=mode==="Rootless"&&q.ds.length>=4
 assert.equal(h.omitted.includes("1"),rootless,c.name)
 assert(h.omitted.every(d=>d==="1"||optionalDegrees(q).includes(d)),c.name)
 assert(compatibleSymbols(h).includes(h.label),h.label+" "+h.ns)
 }
 }
}
for(const q of Object.values(qualities))if(q.ds.includes('b9')||q.ds.includes('#9'))assert(!q.ds.includes('9'),q.symbol)
assert.equal(scales['Altered'].notes.join(),'0,1,3,4,6,8,10')
assert.equal(scales['Lydian dominant'].notes.join(),'0,2,4,6,7,9,10')
assert.equal(pcs(chord('13b9',48,'rootless').ns),'1,4,9,10')
assert.equal(pcs(chord('Ger+6',48).ns),pcs(chord('Swiss+6',48).ns))
console.log(catalog.length,'entries across 12 centers')
`,
  { assert, console },
);
