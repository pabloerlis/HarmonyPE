"use strict";
// Pure tonal model. Roots are pitch classes; labels use scale-aware spelling.
(function(root){
const mod=n=>(n%12+12)%12;
const letters=["C","D","E","F","G","A","B"], naturals=[0,2,4,5,7,9,11];
const keys=["C","D♭","D","E♭","E","F","F♯","G","A♭","A","B♭","B"];
const scales={major:[0,2,4,5,7,9,11],minor:[0,2,3,5,7,8,10]};
const intervals={"":[0,4,7],"m":[0,3,7],"dim":[0,3,6],"maj7":[0,4,7,11],"m7":[0,3,7,10],"7":[0,4,7,10],"m7♭5":[0,3,6,10]};
const qualities={major:["","m","m","","","m","dim"],minor:["m","dim","","m","m","",""]};
const sevenths={major:["maj7","m7","m7","maj7","7","m7","m7♭5"],minor:["m7","m7♭5","maj7","m7","m7","maj7","7"]};
const roman={major:["I","ii","iii","IV","V","vi","vii°"],minor:["i","ii°","III","iv","v","VI","VII"]};
function spell(pc,letter){
 const n=mod(pc-naturals[letter]);const a=n>6?n-12:n;
 return letters[letter]+(a>0?"♯".repeat(a):"♭".repeat(-a));
}
function chord(root,quality,label,degree,family,relation){
 return {root,quality,label:label+quality,degree,family,relation,intervals:intervals[quality],pcs:intervals[quality].map(i=>mod(root+i)).sort((a,b)=>a-b)};
}
function makeMap(tonic,mode,seventh,family){
 if(!Number.isInteger(tonic)||tonic<0||tonic>11||!scales[mode])throw Error("Invalid key");
 const first=letters.indexOf(keys[tonic][0]),scale=scales[mode].map(i=>mod(i+tonic)),diatonic=p=>p.every(n=>scale.includes(n));
 const core=[],inner=[],outer=[];
 for(let i=0;i<7;i++){
  const pc=scale[i],letter=mod7(first+i),degree=roman[mode][i];
  const q=(seventh?sevenths:qualities)[mode][i];
  core.push(chord(pc,q,spell(pc,letter),i,"field",degree));
  if(family==="borrow"){
   const other=mode==="major"?"minor":"major",otherPc=mod(tonic+scales[other][i]),otherQ=(seventh?sevenths:qualities)[other][i];
   const b=chord(otherPc,otherQ,spell(otherPc,letter),i,"borrow","Paralelo "+roman[other][i]);
   if(!diatonic(b.pcs))outer.push(b);
  }else if(qualities[mode][i]!=="dim"){
   const v=chord(mod(pc+7),"7",spell(mod(pc+7),mod7(letter+4)),i,"dominant","V7/"+degree);
   if(!diatonic(v.pcs))inner.push(v);
   const sub=chord(mod(pc+1),"7",spell(mod(pc+1),mod7(letter+1)),i,"sub","SubV7/"+degree);
   if(!diatonic(sub.pcs))outer.push(sub);
  }
 }
 return {core,inner,outer,scale,tonic:keys[tonic],mode};
}
function mod7(n){return (n%7+7)%7;}
const api={makeMap,keys};
if(typeof module!=="undefined"&&module.exports)module.exports=api;
else root.HarmonyMap=api;
})(typeof globalThis!=="undefined"?globalThis:this);
