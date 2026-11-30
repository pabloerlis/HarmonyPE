"use strict";
const assert=require("node:assert/strict");
const {makeMap}=require("../app/src/main/assets/harmonic-map.js");
const c=makeMap(0,"major",false,"prep");
assert.deepEqual(c.core.map(x=>x.label),["C","Dm","Em","F","G","Am","Bdim"]);
assert.equal(c.inner.find(x=>x.degree===1).label,"A7");
assert.equal(c.outer.find(x=>x.degree===0).label,"D♭7");
assert.ok(!c.inner.find(x=>x.degree===0)); // G7 is diatonic
assert.deepEqual(makeMap(0,"major",true,"prep").core.map(x=>x.label),["Cmaj7","Dm7","Em7","Fmaj7","G7","Am7","Bm7♭5"]);
const b=makeMap(0,"major",false,"borrow");
assert.deepEqual(b.outer.map(x=>x.label),["Cm","Ddim","E♭","Fm","Gm","A♭","B♭"]);
assert.equal(makeMap(6,"major",false,"prep").core[6].label,"E♯dim");
assert.deepEqual(makeMap(9,"minor",false,"prep").core.map(x=>x.label),["Am","Bdim","C","Dm","Em","F","G"]);
for(let k=0;k<12;k++)for(const mode of ["major","minor"])for(const seventh of [false,true])for(const family of ["prep","borrow"]){
 const m=makeMap(k,mode,seventh,family);
 assert.equal(m.core.length,7);
 for(const c of m.core)assert.ok(c.pcs.every(n=>m.scale.includes(n)));
 for(const c of [...m.inner,...m.outer])assert.ok(c.pcs.some(n=>!m.scale.includes(n)));
}
console.log("Harmonic map: all 96 combinations passed.");
