"use strict";
const assert=require("node:assert/strict"),R=require("../app/src/main/assets/reharm-engine.js"),S=require("../app/src/main/assets/song-model.js");
const seq=[{...R.chord(0,""),beats:2},{...R.chord(7,"7"),beats:2}],es=S.parse("0 1 E4\n1 2 G4\n3 1 F4",S.total(seq));
assert.equal(es[0].midi,64);assert.equal(S.pitch("Db4"),61);assert.equal(S.pitch("F♯4"),66);assert.equal(S.pitch("C-1"),0);
assert.deepEqual(S.parse(S.serialize(es),S.total(seq)),es);
assert.throws(()=>S.parse("0 2 C4\n1 1 E4",1920));assert.throws(()=>S.parse("4 1 C4",1920));
const spans=S.spans(seq);assert.equal(spans[1].start,960);assert.equal(S.overlap(es,0,960)[1].duration,480);assert.equal(S.overlap(es,960,1920)[0].start,0);assert.equal(S.overlap(es,960,1920)[0].duration,480);
assert.equal(S.coverage(seq[0].notes,S.overlap(es,0,960)).ratio,1);
const rank=S.rank(seq,spans[0],es,0,"major");assert(rank.length);assert(rank.some(a=>a.kind==="before"));assert(rank.every(a=>a.fit?.ratio==null||a.fit.ratio>=0&&a.fit.ratio<=1));
for(let i=1;i<rank.length;i++)assert((rank[i-1].melodic?.ratio??-1)>=(rank[i].melodic?.ratio??-1));
for(const n of R.beatValues){const s=S.split(n);if(s)assert.equal(s[0]+s[1],n);}
const long=Array.from({length:1000},()=>({...seq[0]}));assert.equal(S.spans(long).length,1000);assert.equal(S.total(long),960000);assert.deepEqual(S.windowRange(long.length,999),{start:984,end:1000});
assert.equal(S.legacy([{...seq[0],melody:4}])[0].midi,64);
console.log("Song timeline: absolute melody, overlap, coverage, split preservation, long sequences passed.");

const c4=[{...R.chord(0,""),beats:4}],s4=S.spans(c4);
function roles(text){return S.contextual(s4,S.parse(text,S.total(c4)),s4[0]);}
let a=roles("0 0.5 C4\n0.5 0.5 D4\n1 1 E4");assert.deepEqual(a.events.map(e=>e.role),["chord","passing","chord"]);assert(a.ratio>a.raw&&a.ratio<1);
a=roles("0 0.5 C4\n0.5 0.5 D4\n1 1 C4");assert.equal(a.events[1].role,"neighbor");
a=roles("0 0.5 C4\n1 0.5 D4\n1.5 0.5 E4");assert.equal(a.events[1].role,"outside");
a=roles("0 1 F#4");assert.equal(a.ratio,0);
const nc=[{notes:[],beats:4}];assert.equal(S.contextual(S.spans(nc),S.parse("0 1 C4",1920),S.spans(nc)[0]).ratio,null);
const sg=[{...R.chord(0,""),beats:2},{...R.chord(7,"7"),beats:2}],ss=S.spans(sg),held=S.parse("1 1.5 C4\n2.5 0.5 B3",1920);
assert.equal(S.contextual(ss,held,ss[1]).events[0].role,"suspension");
const anticip=S.parse("1.5 1 B3",1920);assert.equal(S.contextual(ss,anticip,ss[0]).events[0].role,"anticipation");
const trial=S.contextualCandidate({kind:"replace",chord:R.chord(5,"")},ss[0],S.parse("0 2 F4",1920),ss);assert.equal(trial.ratio,1);
assert.equal(S.contextual(ss,[],ss[0]).ratio,null);
console.log("Contextual melody: passing, neighbor, suspension, anticipation, gaps, no harmony and candidate override passed.");
