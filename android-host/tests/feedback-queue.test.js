"use strict";
const assert=require("node:assert/strict"),Q=require("../app/src/main/assets/feedback-queue.js");
const d=(id,note="melhoria")=>({schema:1,id,target:{id:"map.field.0"},note,context:{midi:[60]},viewport:{}});
let a=Q.put([],d("a"),"t1");a=Q.put(a,d("b"),"t2");assert.equal(a.length,2);
a=Q.put(a,d("a","editado"),"t3");assert.equal(a.length,2);assert.equal(a.find(e=>e.draft.id==="a").created,"t1");
a=Q.sent(a,"a","t4");assert.equal(a.find(e=>e.draft.id==="a").status,"sent");
assert.throws(()=>Q.put(a,d("a"),"t5"));assert.equal(Q.remove(a,"a").length,1);
assert.equal(Q.clean([a[0],a[0],null]).length,1);
assert.throws(()=>Q.put([],d("bad/id"),"t"));assert.throws(()=>Q.put([],d("x"," "),"t"));
let full=[];for(let i=0;i<50;i++)full=Q.put(full,d("id"+i),"t");assert.throws(()=>Q.put(full,d("overflow"),"t"));assert.equal(Q.put(full,d("id0","alterado"),"t").length,50);
console.log("Feedback queue: multiple drafts, edits, confirmation, validation and limits passed.");

let tracking=Q.put([],d("tracked"),"t1");tracking=Q.sent(tracking,"tracked","t2",42);assert.equal(tracking[0].issueNumber,42);
tracking=Q.tracked(tracking,"tracked","t3",{number:42,state:"closed",reason:"completed",labels:["fixed-in:lab-v0.1.9"],fixedVersion:"0.1.9",milestone:"Teste"});assert.equal(tracking[0].tracking.fixedVersion,"0.1.9");assert.equal(tracking[0].tracking.state,"closed");
assert.throws(()=>Q.tracked(tracking,"tracked","t4",{number:0,state:"open"}));
assert.equal(Q.tracked(Q.put([],d("recovered"),"t1"),"recovered","t2",{number:5,state:"open"})[0].status,"sent");
console.log("Issue tracking: confirmed receipt, remote state and recovery passed.");
