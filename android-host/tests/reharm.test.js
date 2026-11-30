"use strict";
const assert=require("node:assert/strict"),R=require("../app/src/main/assets/reharm-engine.js");
const C=R.chord(0,""),G=R.chord(7,"7");
assert.equal(R.entry([48,52,55]).label,"C");
assert.equal(R.entry([52,55,60]).label,"C/E");
let s=R.suggestions(C,0,"major");
assert(s.some(a=>a.type==="Substituição diatônica"&&a.chord.label==="Am"));
assert(s.some(a=>a.type==="Empréstimo modal"&&a.chord.label==="Cm"));
assert(s.some(a=>a.type==="Extensão de sétima"&&a.chord.label==="Cmaj7"));
assert(R.suggestions(G,0,"major").some(a=>a.type==="Substituição por trítono"&&a.chord.root===1));
assert(R.suggestions(C,0,"major",4).filter(a=>a.kind==="replace").every(a=>R.pcs(a.chord.notes).includes(4)));
assert(R.suggestions(C,0,"major").some(a=>a.kind==="before"&&a.chord.label==="G7"));
for(let k=0;k<12;k++)for(const mode of ["major","minor"])for(const q of ["","m","7","maj7","m7","dim"])for(const a of R.suggestions(R.chord(k,q),k,mode)){assert(a.chord.notes.every(n=>n>=0&&n<=127));}
console.log("Reharmonization: recognition, substitutions, melody filter, preparations and transposition passed.");

assert.equal(R.normalizeBeats(undefined),2);
assert.equal(R.normalizeBeats(0),2);
assert.equal(R.normalizeBeats(.5),.5);
assert.equal(R.normalizeBpm(undefined),92);
assert.equal(R.normalizeBpm(10),40);
assert.equal(R.normalizeBpm(300),200);
assert.equal(R.durationMs(4,120),2000);
assert.equal(R.durationMs(.5,200),150);
assert.equal(R.durationMs(8,40),12000);
console.log("Progression timing: defaults, bounds and beat duration passed.");
