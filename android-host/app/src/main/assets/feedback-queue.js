"use strict";
(function(root){
 const MAX=50,validId=id=>typeof id==="string"&&/^[A-Za-z0-9-]{1,80}$/.test(id);
 const clone=o=>JSON.parse(JSON.stringify(o));
 function valid(d){return !!d&&d.schema===1&&validId(d.id)&&typeof d.target?.id==="string"&&/^[A-Za-z0-9.-]{1,100}$/.test(d.target.id)&&typeof d.note==="string"&&d.note.trim().length>0&&d.note.length<=3000&&JSON.stringify(d).length<=14000;}
 function clean(input){
  const out=[],seen=new Set();
  if(!Array.isArray(input))return out;
  for(const e of input){if(!e||!valid(e.draft)||seen.has(e.draft.id)||!["pending","sent"].includes(e.status))continue;seen.add(e.draft.id);out.push(clone(e));if(out.length===MAX)break;}
  return out;
 }
 function put(items,draft,at){
  if(!valid(draft))throw Error("Solicitação inválida.");
  const list=clean(items),i=list.findIndex(e=>e.draft.id===draft.id);
  if(i>=0&&list[i].status==="sent")throw Error("Solicitação já enviada.");
  if(i<0&&list.length>=MAX)throw Error("Limite de 50 solicitações. Exclua um registro antigo.");
  const entry={draft:clone(draft),status:"pending",created:i>=0?list[i].created:at,updated:at};
  if(i>=0)list[i]=entry;else list.unshift(entry);
  return list;
 }
 function sent(items,id,at){return clean(items).map(e=>e.draft.id===id?{...e,status:"sent",updated:at}:e);}
 function remove(items,id){return clean(items).filter(e=>e.draft.id!==id);}
 const api={clean,put,sent,remove,valid,MAX};
 if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.FeedbackQueue=api;
})(typeof globalThis!=="undefined"?globalThis:this);
