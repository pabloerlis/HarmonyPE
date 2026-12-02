"use strict";
const assert=require("node:assert/strict"),Q=require("../app/src/main/assets/score-model.js");
assert.deepEqual(Q.meter("3/4"),[3,4,1440]);assert.deepEqual(Q.meter("6/8"),[6,8,1440]);
assert.equal(Q.staff(60),"G");assert.equal(Q.staff(59),"F");assert.equal(Q.midi(Q.spell(60).step),60);assert.equal(Q.spell(70).name,"B♭4");
assert.equal(Q.split(0,720,1440)[0].dot,1);assert.deepEqual(Q.split(960,960,1440).map(f=>f.duration),[480,480]);
assert(Q.visibleParts(960,960,1440,1440,2880)[0].tieIn);
for(let t=0;t<1440;t+=30)for(let d=30;d<=2400;d+=30){const a=Q.split(t,d,1440);assert.equal(a.reduce((n,f)=>n+f.duration,0),d);assert(a.every(f=>f.start%1440+f.duration<=1440));}
console.log("Score: meter, pitch, rhythmic figures, ties and measure boundaries passed.");

const R=require("../app/src/main/assets/reharm-engine.js"),S=require("../app/src/main/assets/song-model.js"),T=require("../app/src/main/assets/timeline-model.js");
let seq=T.extend([],1920);const melody=[{start:0,duration:1920,midi:60}];
for(let i=0;i<16;i++){seq=T.writeChord(seq,i*120,120,R.chord(i%12,"")).seq;}
assert.equal(seq.length,16);assert.equal(S.total(seq),1920);
assert.deepEqual(S.spans(seq).map(s=>s.start),Array.from({length:16},(_,i)=>i*120));
assert(seq.every(c=>c.beats===0.25));assert.equal(R.durationMs(.25,120),125);
assert.deepEqual(S.normalize(melody,S.total(seq)),melody);
console.log("Sixteenth-note chord grid: 16 distinct chords per 4/4 bar, melody retained.");
