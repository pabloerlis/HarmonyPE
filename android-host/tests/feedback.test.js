"use strict";
const assert=require("node:assert/strict"),{buildDraft}=require("../app/src/main/assets/feedback-model.js");
const target={id:"map.field.0",label:"C",width:57.1,height:36,x:2,y:5};
const d=buildDraft("123",target,"Melhoria","  Aumentar acorde  ",{midi:[60,64,67]},{width:400,height:800,dpr:2});
assert.equal(d.note,"Aumentar acorde");assert.equal(d.target.width,57);assert.deepEqual(d.context.midi,[60,64,67]);
assert.throws(()=>buildDraft("123",target,"Melhoria"," ",{},{}));
assert.throws(()=>buildDraft("123",{...target,id:"../bad"},"Bug","x",{},{}));
assert.throws(()=>buildDraft("123",target,"invalid","x",{},{}));
console.log("Feedback draft model passed.");
