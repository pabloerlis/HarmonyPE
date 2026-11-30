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

for(let r=0;r<12;r++)for(const m of [false,true]){const c=G.triad(r,m);assert.deepEqual(G.identifyTriad(c.notes),c);for(const op of ["P","L","R"]){const next=G.plr(c,op);assert.deepEqual(G.plr(next,op),c);assert.equal(G.pcs(c.notes).filter(n=>G.pcs(next.notes).includes(n)).length,2);assert.equal(G.distance(c.notes,next.notes),op==="R"?2:1);}
 for(let j=0;j<12;j++)for(const mode of [false,true]){const dest=G.triad(j,mode),path=G.plrPath(c,dest);assert(path);let curr=c;for(const s of path){curr=G.plr(curr,s.op);assert.deepEqual(curr,s.chord);}assert.deepEqual(curr,dest);}}
assert.equal(G.plr(G.triad(0),"L").root,4);assert.equal(G.plr(G.triad(0),"R").root,9);
const set=[0,1,4,6];for(let t=0;t<12;t++)for(const inv of [false,true])assert.deepEqual(G.canonical(set),G.canonical(G.transform(set,t,inv)));
assert.equal(G.setInfo([0,4,8]).orbitSize,4);
assert.equal(G.setInfo([0,4,8]).transpositions.length,3);
assert(G.zPartners(set).some(p=>p.join()===G.canonical([0,1,3,7]).join()));
assert(G.zPartners(set).every(p=>G.intervals(p).join()===G.intervals(set).join()&&G.canonical(p).join()!==G.canonical(set).join()));
for(const c of G.fourier([0,4,7])){const d=G.fourier([1,5,8])[c.k-1];if(c.phase!==null)assert(Math.abs(Math.sin((d.phase-c.phase+2*Math.PI*c.k/12)/2))<1e-10);}
console.log("PLR: 24 triads, involutions, paths; sets: T/I invariance, symmetry, Z-relations; Fourier: phase shift passed.");

const voicing=G.registerMatch([60,64,67],[48,64,67]);assert.equal(voicing.cost,12);assert.deepEqual(voicing.moves.map(m=>m.delta),[-12,0,0]);assert.equal(G.distance([60,64,67],[48,64,67]),0);
assert.equal(G.registerMatch([60,64,67],[60,64]),null);assert.equal(G.registerMatch([60,64],[64,60]).cost,0);
assert.equal(G.jaccard([0,4,7],[12,16,19]),0);assert.equal(G.jaccard([0,4,7],[1,5,8]),1);assert(Math.abs(G.jaccard([0,4,7],[0,3,7])-.5)<1e-10);
const progression=[{notes:[60,64,67]},{notes:[59,64,67]},{notes:[60,64,67,71]}];for(const kind of ["pc","register","jaccard"]){const m=G.matrix(progression,kind);for(let i=0;i<3;i++){assert.equal(m[i][i],0);for(let j=0;j<3;j++)assert.equal(m[i][j],m[j][i]);}}
assert.equal(G.matrix(progression,"pc")[0][2],null);assert.equal(G.matrix(progression,"register")[0][2],null);assert.equal(G.matrix(progression,"jaccard")[0][2],.25);
const points=G.trajectory(progression,3);assert.equal(points.length,3);for(let i=0;i<3;i++){const v=G.fourier(progression[i].notes)[2];assert(Math.abs(Math.hypot(points[i].x,points[i].y)-v.magnitude)<1e-10);}assert.deepEqual(G.trajectory(progression,0),[]);
console.log("Progression geometry: symmetric metrics, cardinality, register motion and complex trajectories passed.");

assert.equal(G.cubeNodes.length,28);assert.equal(new Set(G.cubeNodes.map(c=>G.pcs(c.notes).join())).size,28);
assert.equal(G.cubeEdges.length,48);
for(const [a,b] of G.cubeEdges)assert.equal(G.distance(G.cubeNodes[a].notes,G.cubeNodes[b].notes),1);
for(const c of G.cubeNodes){assert.equal(G.cubeIdentify(c.notes),c.id);assert.equal(G.cubeEdges.filter(e=>e.includes(c.id)).length,c.quality==="aug"?6:3);
 for(const dest of G.cubeNodes){const path=G.cubePath(c.id,dest.id);assert(path);assert.equal(path[0],c.id);assert.equal(path.at(-1),dest.id);for(let i=1;i<path.length;i++)assert(G.cubeEdges.some(([a,b])=>a===path[i-1]&&b===path[i]||b===path[i-1]&&a===path[i]));}}
assert.equal(G.cubeIdentify([0,4,7,11]),null);
assert.equal(G.cubeIdentify([4,8,12]),24);
assert.equal(new Set(G.torusNodes.map(n=>n.pc)).size,12);assert.equal(G.torusEdges.length,36);assert.equal(new Set(G.torusEdges.map(e=>[e.from,e.to].sort((a,b)=>a-b).join())).size,36);
for(const e of G.torusEdges)assert.equal(G.mod(G.torusNodes[e.to].pc-G.torusNodes[e.from].pc),e.interval);
for(const n of G.torusNodes){const a=G.torusPoint(n.u,n.v,20,50);for(const [du,dv] of [[4,0],[0,3]]){const b=G.torusPoint(n.u+du,n.v+dv,20,50);for(const k of ["x","y","depth"])assert(Math.abs(a[k]-b[k])<1e-9);}}
console.log("Cube Dance: 28 distinct vertices, 48 edges, connectivity; torus: 12 pitch classes, 36 edges, periodic embedding passed.");
