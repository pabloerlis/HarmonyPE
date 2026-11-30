"use strict";
const assert=require("node:assert/strict"),R=require("../app/src/main/assets/reharm-engine.js"),S=require("../app/src/main/assets/song-model.js");
const seq=[{...R.chord(0,""),beats:2},{...R.chord(7,"7"),beats:2}],es=S.parse("0 1 E4\n1 2 G4\n3 1 F4",S.total(seq));
assert.equal(es[0].midi,64);assert.equal(S.pitch("Db4"),61);assert.equal(S.pitch("F♯4"),66);assert.equal(S.pitch("C-1"),0);
assert.deepEqual(S.parse(S.serialize(es),S.total(seq)),es);
assert.throws(()=>S.parse("0 2 C4\n1 1 E4",1920));assert.throws(()=>S.parse("4 1 C4",1920));
const spans=S.spans(seq);assert.equal(spans[1].start,960);assert.equal(S.overlap(es,0,960)[1].duration,480);assert.equal(S.overlap(es,960,1920)[0].start,0);assert.equal(S.overlap(es,960,1920)[0].duration,480);
assert.equal(S.coverage(seq[0].notes,S.overlap(es,0,960)).ratio,1);
const rank=S.rank(seq,spans[0],es,0,"major");assert(rank.length);assert(rank.some(a=>a.kind==="before"));assert(rank.every(a=>a.fit?.ratio==null||a.fit.ratio>=0&&a.fit.ratio<=1));
for(let i=1;i<rank.length;i++)assert((rank[i-1].fit?.ratio??-1)>=(rank[i].fit?.ratio??-1));
for(const n of R.beatValues){const s=S.split(n);if(s)assert.equal(s[0]+s[1],n);}
const long=Array.from({length:1000},()=>({...seq[0]}));assert.equal(S.spans(long).length,1000);assert.equal(S.total(long),960000);assert.deepEqual(S.windowRange(long.length,999),{start:984,end:1000});
assert.equal(S.legacy([{...seq[0],melody:4}])[0].midi,64);
console.log("Song timeline: absolute melody, overlap, coverage, split preservation, long sequences passed.");
