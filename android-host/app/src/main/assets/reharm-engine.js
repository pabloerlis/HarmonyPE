"use strict";
(function(root){
 const map=typeof module!=="undefined"&&module.exports?require("./harmonic-map.js"):root.HarmonyMap;
 const mod=n=>(n%12+12)%12;
 const names=["C","D♭","D","E♭","E","F","F♯","G","A♭","A","B♭","B"];
 const qualities={"":[0,4,7],m:[0,3,7],dim:[0,3,6],aug:[0,4,8],maj7:[0,4,7,11],m7:[0,3,7,10],"7":[0,4,7,10],"m7♭5":[0,3,6,10],dim7:[0,3,6,9],sus2:[0,2,7],sus4:[0,5,7],maj9:[0,4,7,11,14],"9":[0,4,7,10,14],m9:[0,3,7,10,14],"6":[0,4,7,9],"11":[0,4,7,10,14,17],"13":[0,4,7,10,14,21],"m6":[0,3,7,9],"6/9":[0,4,7,9,14],"add9":[0,4,7,14],"maj13":[0,4,7,11,14,21],"m11":[0,3,7,10,14,17],"7sus4":[0,5,7,10],"9sus4":[0,5,7,10,14],"7b9":[0,4,7,10,13],"7#9":[0,4,7,10,15],"7#11":[0,4,7,10,14,18]};
 const cleanNotes=ns=>[...new Set((Array.isArray(ns)?ns:[]).filter(n=>Number.isInteger(n)&&n>=0&&n<=127))].sort((a,b)=>a-b);
 const pcs=ns=>[...new Set(cleanNotes(ns).map(mod))].sort((a,b)=>a-b);
 const same=(a,b)=>a.length===b.length&&a.every((n,i)=>n===b[i]);
 function chord(r,q,label){if(!Number.isInteger(r)||!qualities[q])throw Error("Acorde inválido");r=mod(r);return {root:r,quality:q,label:label||names[r]+q,notes:qualities[q].map(i=>48+r+i)};}
 function identify(notes){
  const p=pcs(notes),out=[];
  for(let r=0;r<12;r++)for(const [q,i] of Object.entries(qualities))if(same(p,[...new Set(i.map(n=>mod(n+r)))].sort((a,b)=>a-b)))out.push(chord(r,q));
  return out;
 }
 function entry(notes,preferred){
  const ns=cleanNotes(notes);if(!ns.length)throw Error("Selecione notas no piano ou mapa.");
  const candidates=identify(ns),c=candidates.find(x=>x.root===preferred?.root&&x.quality===preferred?.quality)||candidates.find(x=>x.root===mod(ns[0]))||candidates[0];
  return {root:c?.root??null,quality:c?.quality??null,label:c?c.label+(mod(ns[0])!==c.root?"/"+names[mod(ns[0])]:""):ns.map(n=>names[mod(n)]).join("·"),notes:ns,melody:null};
 }
 function fromMap(c){return chord(c.root,c.quality,c.label);}
 const family={major:["T","S","T","S","D","T","D"],minor:["T","S","T","S","D","T","D"]};
 function suggestions(original,tonic,mode,melody=null){
  if(!original||original.root===null||!qualities[original.quality])return [];
  const field=map.makeMap(tonic,mode,false,"borrow").core,seven=map.makeMap(tonic,mode,true,"borrow").core;
  const degree=field.findIndex((c,i)=>c.root===original.root&&(c.quality===original.quality||seven[i].quality===original.quality));
  const opcs=pcs(original.notes),out=[],seen=new Set();
  function add(type,kind,c,why){
   const p=pcs(c.notes),key=kind+":"+c.notes.join(",");
   if((kind==="replace"&&same(c.notes,original.notes))||seen.has(key))return;
   if(kind==="replace"&&melody!==null&&!p.includes(melody))return;
   seen.add(key);out.push({type,kind,chord:{...c,melody:kind==="replace"?melody:null},why,common:p.filter(n=>opcs.includes(n)).length});
  }
  if(degree>=0){
   for(let i=0;i<7;i++)if(i!==degree&&family[mode][i]===family[mode][degree]&&!(mode==="minor"&&(i===4||i===6||degree===4||degree===6))){
    const c=fromMap(original.quality.includes("7")?seven[i]:field[i]);
    if(pcs(c.notes).filter(n=>opcs.includes(n)).length>=2)add("Substituição diatônica","replace",c,"Função aproximada e pelo menos duas notas comuns; confira a resolução.");
   }
   const alt=original.quality===field[degree].quality?seven[degree]:null;
   if(alt)add("Extensão de sétima","replace",fromMap(alt),"Mantém a tríade e acrescenta a sétima diatônica.");
  }
  if(original.quality==="7"){
   add("Substituição por trítono","replace",chord(original.root+6,"7"),"Preserva as classes da terça e da sétima, trocando seus papéis; exige contexto de dominante.");
  }
  for(const b of map.makeMap(tonic,mode,original.quality.includes("7"),"borrow").outer){
   if(b.root===original.root)add("Empréstimo modal","replace",fromMap(b),"Mesmo baixo fundamental, qualidade do modo paralelo.");
  }
  const inv=qualities[original.quality];
  for(let i=1;i<inv.length;i++){
   const ns=inv.slice(i).concat(inv.slice(0,i).map(n=>n+12)).map(n=>48+original.root+n).sort((a,b)=>a-b);
   if(!same(pcs(ns),opcs))continue;
   add("Inversão","replace",{root:original.root,quality:original.quality,label:names[original.root]+original.quality+"/"+names[mod(ns[0])],notes:ns},"Mesmas classes de altura, baixo diferente.");
  }
  if(original.quality!=="dim"&&original.quality!=="dim7"&&original.quality!=="m7♭5"){
   add("Dominante de preparação","before",chord(original.root+7,"7"),"Insere V7 antes do acorde-alvo; não substitui o alvo.");
   add("SubV7 de preparação","before",chord(original.root+1,"7"),"Insere a dominante substituta a um semitom acima do alvo.");
  }
  return out;
 }
 const beatValues=[0.25,0.5,0.75,1,1.5,2,3,4,6,8];
 const normalizeBeats=n=>Number.isFinite(n)&&n>0&&n<=8&&Math.round(n*480)>=1?Math.round(n*480)/480:2;
 const normalizeBpm=n=>Number.isFinite(n)?Math.min(200,Math.max(40,Math.round(n))):92;
 const durationMs=(beats,bpm)=>60000*normalizeBeats(beats)/normalizeBpm(bpm);
 const api={names,qualities,cleanNotes,pcs,chord,entry,suggestions,beatValues,normalizeBeats,normalizeBpm,durationMs};
 if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.Reharm=api;
})(typeof globalThis!=="undefined"?globalThis:this);
