"use strict";
const assert=require("node:assert/strict"),G=require("../app/src/main/assets/geometry-model.js"),R=require("../app/src/main/assets/reharm-engine.js");
assert.deepEqual(G.intervals([0,4,7]),[0,0,1,1,1,0]);
assert.deepEqual(G.intervals([12,16,19,24]),[0,0,1,1,1,0]);
assert.deepEqual(G.intervals([0,3,7]),G.intervals([0,4,7]));
assert.equal(new Set(G.fifths).size,12);
assert.equal(G.tonnetz(1,0),7);assert.equal(G.tonnetz(0,1),4);
for(let x=0;x<4;x++)for(let y=0;y<3;y++){let r=G.tonnetz(x,y);assert.deepEqual(G.pcs([G.tonnetz(x,y),G.tonnetz(x+1,y),G.tonnetz(x,y+1)]),G.pcs(R.chord(r,"").notes));assert.deepEqual(G.pcs([G.tonnetz(x+1,y),G.tonnetz(x,y+1),G.tonnetz(x+1,y+1)]),G.pcs(R.chord(G.tonnetz(x,y+1),"m").notes));}
assert.equal(G.distance([0,4,7],[0,3,7]),1);
assert.equal(G.distance([0,4,7],[11,4,7]),1);
assert.equal(G.distance([0,4,7],[0,4]),null);
assert.equal(G.distance([0,4,7],[12,16,19]),0);
for(let i=0;i<12;i++){const a=G.fourier([0,4,7]),b=G.fourier([i,i+4,i+7]);a.forEach((c,j)=>assert(Math.abs(c.magnitude-b[j].magnitude)<1e-10));}
assert(Math.abs(G.fourier([0,4,8])[2].magnitude-1)<1e-10);
assert(G.fourier(Array.from({length:12},(_,i)=>i)).every(x=>x.magnitude<1e-10));
assert(G.fourier([]).every(x=>x.magnitude===0&&x.phase===null));
const n=G.neighbors([0,4,7],R.qualities);assert(n.length&&n[0].distance===1);assert(n.every((c,i)=>i===0||c.distance>=n[i-1].distance));
console.log("Geometry: interval classes, lattice triangles, Fourier invariance, assignment distance, ranking passed.");
