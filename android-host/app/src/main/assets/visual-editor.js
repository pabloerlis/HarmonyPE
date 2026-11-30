"use strict";
(function(){
 const $=id=>document.getElementById(id),m=VisualModel,key="harmony.visual.overrides.v1";
 const sheet=[...document.styleSheets].find(s=>s.href?.endsWith("/visual-overrides.css"));
 const controls={scale:$("visualScale"),x:$("visualX"),y:$("visualY"),opacity:$("visualOpacity")};
 let saved=m.cleanMap(null),id=null,before=m.defaults(),current=m.defaults(),undo=null;
 try{saved=m.cleanMap(JSON.parse(localStorage.getItem(key)||"null"));}catch(_){}
 const message=t=>{$("visualMessage").textContent=t;};
 function renderRules(map){
  if(!sheet){message("Folha de ajustes indisponível.");return false;}
  try{while(sheet.cssRules.length)sheet.deleteRule(0);for(const [k,p] of Object.entries(map))for(const rule of m.rules(k,p))sheet.insertRule(rule,sheet.cssRules.length);return true;}
  catch(_){message("Não foi possível aplicar os ajustes neste WebView.");return false;}
 }
 function display(){
  for(const [k,input] of Object.entries(controls)){input.value=current[k];$(input.id+"Value").textContent=current[k]+(k==="scale"||k==="opacity"?"%":" px");}
  $("visualUndo").disabled=!undo&&m.equal(current,before);
  $("visualApply").disabled=!id||m.equal(current,saved[id]);
  $("visualReset").disabled=!id||m.equal(current,m.defaults());
 }
 function preview(){try{renderRules(m.set(saved,id,current));display();}catch(e){message(e.message);}}
 function select(next){
  if(!m.validId(next))return;
  if(id!==next){id=next;before=m.normalize(saved[id]);current=m.normalize(saved[id]);undo=null;}
  renderRules(saved);preview();message("Ajustes locais; aplique para manter após fechar.");
 }
 function close(){if(id){current=m.normalize(saved[id]);display();}renderRules(saved);}
 function change(k,value){if(!id)return;current=m.normalize({...current,[k]:Number(value)});preview();}
 for(const [k,input] of Object.entries(controls)){
  const s=m.specs[k];input.min=s.min;input.max=s.max;input.step=s.step;
  input.addEventListener("input",()=>change(k,input.value));
 }
 $("visualApply").onclick=()=>{
  if(!id)return;
  try{const next=m.set(saved,id,current);localStorage.setItem(key,JSON.stringify(next));undo=m.normalize(saved[id]);saved=next;renderRules(saved);display();message("Ajustes salvos neste aparelho.");}
  catch(e){message(e.message||"Falha ao salvar os ajustes.");}
 };
 $("visualUndo").onclick=()=>{
  if(!id)return;
  if(!m.equal(current,saved[id])){current=m.normalize(saved[id]);preview();message("Prévia desfeita.");return;}
  const prior=undo||before;
  try{const next=m.set(saved,id,prior);localStorage.setItem(key,JSON.stringify(next));saved=next;current=m.normalize(prior);undo=null;preview();message("Ajuste anterior restaurado.");}
  catch(e){message(e.message||"Falha ao restaurar.");}
 };
 $("visualReset").onclick=()=>{if(!id)return;current=m.defaults();preview();message("Padrão em prévia; aplique para salvar.");};
 window.HarmonyVisual={select,close,changes:targetId=>id===targetId?{before:m.normalize(before),after:m.normalize(current),saved:m.equal(current,saved[id]),units:{scale:"percent",x:"css-px",y:"css-px",opacity:"percent"}}:{before:m.normalize(saved[targetId]),after:m.normalize(saved[targetId]),saved:true}};
 renderRules(saved);
})();
