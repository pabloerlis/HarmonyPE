"use strict";
const assert=require("node:assert/strict"),Q=require("../app/src/main/assets/score-model.js");
assert.deepEqual(Q.meter("3/4"),[3,4,1440]);assert.deepEqual(Q.meter("6/8"),[6,8,1440]);
assert.equal(Q.staff(60),"G");assert.equal(Q.staff(59),"F");assert.equal(Q.midi(Q.spell(60).step),60);assert.equal(Q.spell(70).name,"B♭4");
assert.equal(Q.split(0,720,1440)[0].dot,1);assert.deepEqual(Q.split(960,960,1440).map(f=>f.duration),[480,480]);
assert(Q.visibleParts(960,960,1440,1440,2880)[0].tieIn);
for(let t=0;t<1440;t+=30)for(let d=30;d<=2400;d+=30){const a=Q.split(t,d,1440);assert.equal(a.reduce((n,f)=>n+f.duration,0),d);assert(a.every(f=>f.start%1440+f.duration<=1440));}
console.log("Score: meter, pitch, rhythmic figures, ties and measure boundaries passed.");
