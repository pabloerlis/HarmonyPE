"use strict";
const assert=require("node:assert/strict"),R=require("../app/src/main/assets/reharm-engine.js"),S=require("../app/src/main/assets/song-model.js"),O=require("../app/src/main/assets/song-optimizer.js");
assert.equal(O.detect({values:O.profiles.major,evidence:1920}).label,"C");
assert.equal(O.detect({values:O.profiles.minor,evidence:1920}).label,"Cm");
const shifted=Array.from({length:12},(_,i)=>O.profiles.major[(i+10)%12]);assert.equal(O.detect({values:shifted,evidence:1920}).label,"D");
assert.equal(O.detect({values:Array(12).fill(1),evidence:1920}),null);
const seq=[{...R.chord(0,""),beats:2},{...R.chord(7,"7"),beats:2},{...R.chord(0,""),beats:2}],es=S.parse("0 1 E4\n1 1 G4\n2 1 F4\n3 1 B3\n4 2 C4",S.total(seq));
const frozen=JSON.stringify({seq,es});function finish(g){let r;do{r=g.next()}while(!r.done);return r.value;}
const r=finish(O.optimize(seq,es));assert.equal(JSON.stringify({seq,es}),frozen);assert.equal(S.total(r.seq),S.total(seq));assert.equal(r.seq.length,seq.length);assert(r.cost<=r.baseline+1e-8);
const ss=S.spans(seq),w=O.weights(),p=ss.map(sp=>O.pool(sp,es,ss,O.localKey(ss,es,sp),w));let best=Infinity;for(const a of p[0])for(const b of p[1])for(const c of p[2])best=Math.min(best,a.cost+b.cost+c.cost+O.pair(a.chord,b.chord,w)+O.pair(b.chord,c.chord,w));assert(Math.abs(best-r.cost)<1e-8);
const nc=seq.map(c=>({...c,notes:[],root:null,quality:null,label:"N.C."})),harm=finish(O.optimize(nc,es,{weights:{melody:10,continuity:0,tonal:0,fidelity:0,density:0}}));assert.equal(harm.after.unharmonizedTicks,0);assert.equal(harm.after.direct,1);
assert.throws(()=>finish(O.optimize(seq,[])),/melodia/);
const repeated=Array.from({length:32},()=>({...seq[0]})),e=S.parse("0 1 E4",S.total(repeated));assert.equal(finish(O.optimize(repeated,e)).seq.length,32);
console.log("Optimizer: transposed key profiles, ambiguity, exact bounded DP versus brute force, duration, no mutation, N.C. and long sequence passed.");

const Style=require("../app/src/main/assets/style-model.js");
const L=require("../app/src/main/assets/example-songs.js");
const song=L.load("birthday"),input=JSON.stringify(song);
for(const range of [[0,0],[1,1],[1,3],[song.seq.length-1,song.seq.length-1],[0,song.seq.length-1]]){
 const result=finish(O.optimize(song.seq,song.melody,{range,style:Style.options([],null,8,"jazz","dramatic")}));
 assert.deepEqual(result.range,range);
 assert.equal(S.total(result.seq),S.total(song.seq));
 assert.equal(result.seq.length,song.seq.length);
 for(let i=0;i<song.seq.length;i++){assert.equal(result.seq[i].beats,song.seq[i].beats);if(i<range[0]||i>range[1])assert.deepEqual(result.seq[i],song.seq[i]);}
 assert(result.cost<=result.baseline+1e-8);
 assert.equal(JSON.stringify(song),input);
}
assert.throws(()=>finish(O.optimize(song.seq,song.melody,{range:[3,1]})),/Seleção/);
const jazz=Style.options([],null,8,"jazz","dramatic"),classic=Style.options([],null,8,"classical","calm"),span={start:0,end:480,chord:R.chord(0,"")},key={root:0,mode:"major"};
assert(jazz.extensions);assert(jazz.profile.quality["maj9"]>classic.profile.quality["maj9"]||!("maj9" in classic.profile.quality));
assert(Style.unary(R.chord(0,""),span,key,classic)<Style.unary(R.chord(0,"maj9"),span,key,classic));
assert(Style.themeCost(R.chord(0,""),key,Style.themes.calm)<Style.themeCost(R.chord(6,"7"),key,Style.themes.calm));
console.log("Scoped aesthetics: single chord, interval, full song, locked neighbors, melody and duration preservation passed.");
