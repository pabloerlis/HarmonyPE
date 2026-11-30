"use strict";
(function(root){
 const categories=["Melhoria","Bug","Aparência","Comportamento","Posição e dimensões","Harmonia e áudio"];
 const clip=(s,n)=>String(s??"").trim().slice(0,n);
 function buildDraft(id,target,category,note,context,viewport){
  if(!/^[A-Za-z0-9.-]{1,100}$/.test(target.id))throw Error("Componente inválido");
  const message=clip(note,3000);if(!message)throw Error("Escreva uma observação.");
  if(!categories.includes(category))throw Error("Categoria inválida");
  return {schema:1,id:clip(id,80),target:{id:target.id,label:clip(target.label,160),width:Math.round(target.width),height:Math.round(target.height),x:Math.round(target.x),y:Math.round(target.y)},category,note:message,context,viewport};
 }
 const api={buildDraft,categories};
 if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.FeedbackModel=api;
})(typeof globalThis!=="undefined"?globalThis:this);
