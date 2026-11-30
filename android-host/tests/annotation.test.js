"use strict";
const assert=require("node:assert/strict"),m=require("../app/src/main/assets/annotation-model.js");
const r={left:10,top:20,width:200,height:100};
assert.deepEqual(m.point(r,110,45),{x:.5,y:.25,note:""});
assert.equal(m.point(r,9,45),null);assert.equal(m.point({...r,width:0},10,20),null);
assert.deepEqual(m.point(r,210,120),{x:1,y:1,note:""});
let p=[];for(let i=0;i<14;i++)p=m.add(p,r,110,45);assert.equal(p.length,12);
p=m.edit(p,0,"a".repeat(200));assert.equal(p[0].note.length,180);
assert.equal(m.clean([{x:Infinity,y:0},{x:-1,y:0},{x:.3,y:.6,note:"ok"}]).length,1);
assert.equal(m.add([],r,-2,50).length,0);
assert.equal(m.clean(JSON.parse(JSON.stringify(p))).length,12);
console.log("Annotation model: normalized points, bounds, limit, notes, serialization passed.");

// A session is transactional: cancellation must preserve prior points and their notes.
const original=[{x:.2,y:.3,note:"Anterior"}];
const preview=m.add(original,r,110,45);
assert.deepEqual(m.finishSession(original,preview,false),original);
assert.deepEqual(m.finishSession(original,[],false),original);
assert.deepEqual(m.finishSession([],preview,false),[]);
assert.deepEqual(m.finishSession(original,preview,true),preview);
assert.deepEqual(m.finishSession(original,[],true),[]);
assert.deepEqual(m.finishSession(original,m.edit(original,0,"Alterado"),false),original);
assert.notEqual(m.finishSession(original,preview,false)[0],original[0]);
console.log("Annotation session: cancel, confirm and preservation of prior points passed.");
