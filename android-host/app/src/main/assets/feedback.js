"use strict";
(function(){
 const $=id=>document.getElementById(id),sheet=$("inspectSheet"),queueSheet=$("queueSheet"),toggle=$("inspectToggle"),note=$("inspectNote"),category=$("inspectCategory"),Q=FeedbackQueue;
 const KEY="harmony.feedback.queue.v1",DRAFT="harmony.feedback.draft";
 let enabled=false,target=null,selectedNode=null,draftId="",captured=null,items=[],tab="pending",outbound=null,priorVisual=null,markers=[];
 const newId=()=>globalThis.crypto?.randomUUID?.()||"feedback-"+Date.now()+"-"+Math.random().toString(36).slice(2);
 const stamp=()=>new Date().toISOString();
 const clone=o=>JSON.parse(JSON.stringify(o));
 try{items=Q.clean(JSON.parse(localStorage.getItem(KEY)||"[]"));}catch(_){}
 function saveQueue(next){localStorage.setItem(KEY,JSON.stringify(next));items=next;updateCount();}
 function updateCount(){$("queueCount").textContent=items.filter(e=>e.status==="pending").length;}
 function persist(){try{localStorage.setItem(DRAFT,JSON.stringify({target,id:draftId,category:category.value,note:note.value,captured,priorVisual,markers}));}catch(_){}}
 function context(){return {context:window.harmonyFeedbackContext(),viewport:{width:innerWidth,height:innerHeight,dpr:devicePixelRatio}};}
 function draft(){
  if(!target)throw Error("Selecione um elemento.");
  const snapshot=captured||context();
  const d=FeedbackModel.buildDraft(draftId,target,category.value,note.value,snapshot.context,snapshot.viewport);
  const current=window.HarmonyVisual?.changes(target.id)||null;
  d.visualChanges=priorVisual&&current?{...current,before:priorVisual.before,after:JSON.stringify(current.before)===JSON.stringify(current.after)?priorVisual.after:current.after,saved:JSON.stringify(current.before)===JSON.stringify(current.after)?priorVisual.saved:current.saved}:current||priorVisual;
  d.annotations={schema:1,space:"component-bounding-box",points:AnnotationModel.clean(markers)};
  return d;
 }
 function saveCurrent(){
  if(!target||!note.value.trim())return;
  const d=draft();saveQueue(Q.put(items,d,stamp()));priorVisual=d.visualChanges;persist();
 }
 function reset(){
  selectedNode?.classList.remove("inspect-selected");selectedNode=null;target=null;draftId="";captured=null;priorVisual=null;markers=[];window.HarmonyMarks?.set(null,[],null);note.value="";category.selectedIndex=0;
  try{localStorage.removeItem(DRAFT);}catch(_){}
 }
 function clearEditor(){window.HarmonyMarks?.close();window.HarmonyVisual?.close();sheet.hidden=true;selectedNode?.classList.remove("inspect-selected");selectedNode=null;}
 function layout(){document.body.classList.toggle("inspect-sheet-open",!sheet.hidden||!queueSheet.hidden);}
 function open(){
  if(!target)return;
  queueSheet.hidden=true;sheet.hidden=false;layout();
  window.HarmonyVisual?.select(target.id);
  window.HarmonyMarks?.set(target,markers,()=>{markers=window.HarmonyMarks.get();persist();});
  $("inspectTarget").textContent=target.label+" · "+target.id;
  $("inspectMeta").textContent=target.width+" × "+target.height+" px · "+target.x+", "+target.y;
 }
 function setMode(on){
  enabled=on;toggle.setAttribute("aria-pressed",String(on));$("inspectHint").hidden=!on;document.body.classList.toggle("inspecting",on);
  if(!on){clearEditor();layout();}else if(target)open();
 }
 function fail(e){$("inspectMeta").textContent=e.message||"Não foi possível salvar.";}
 function safeSave(){try{saveCurrent();return true;}catch(e){fail(e);return false;}}
 toggle.onclick=()=>{if(enabled&&!safeSave())return;setMode(!enabled);};
 $("inspectClose").onclick=()=>{if(!safeSave())return;persist();setMode(false);};
 $("inspectReselect").onclick=()=>{if(!safeSave())return;clearEditor();reset();layout();};
 $("inspectSave").onclick=()=>{try{const d=draft();saveQueue(Q.put(items,d,stamp()));priorVisual=d.visualChanges;clearEditor();reset();showQueue();}catch(e){fail(e);}};
 note.addEventListener("input",persist);category.addEventListener("change",persist);
 function pick(e){
  if(window.HarmonyMarks?.active()||!enabled||!queueSheet.hidden||sheet.contains(e.target)||toggle.contains(e.target)||$("queueOpen").contains(e.target))return;
  const node=e.target.closest?.("[data-component]");if(!node)return;
  e.preventDefault();e.stopImmediatePropagation();
  if(target?.id!==node.dataset.component){if(!safeSave())return;clearEditor();reset();}
  selectedNode?.classList.remove("inspect-selected");selectedNode=node;node.classList.add("inspect-selected");
  const rect=node.getBoundingClientRect(),label=node.getAttribute("aria-label")||node.querySelector("h2")?.textContent||node.textContent||node.dataset.component;
  target={id:node.dataset.component,label:label.trim().slice(0,160),width:Math.round(rect.width),height:Math.round(rect.height),x:Math.round(rect.x),y:Math.round(rect.y)};
  if(!draftId){draftId=newId();captured=context();}
  persist();open();
 }
 document.addEventListener("click",pick,true);
 document.addEventListener("pointerdown",e=>{if(e.target.matches?.("select"))pick(e);},true);
 try{
  const saved=JSON.parse(localStorage.getItem(DRAFT)||"null");
  if(saved?.target&&/^[A-Za-z0-9.-]{1,100}$/.test(saved.target.id)){
   target=saved.target;draftId=saved.id||newId();note.value=String(saved.note||"").slice(0,3000);captured=saved.captured||context();priorVisual=saved.priorVisual||null;markers=AnnotationModel.clean(saved.markers);
   if(FeedbackModel.categories.includes(saved.category))category.value=saved.category;
   if(items.some(e=>e.draft.id===draftId&&e.status==="sent"))reset();
  }
 }catch(_){}
 function button(label,action){const b=document.createElement("button");b.type="button";b.textContent=label;b.onclick=action;return b;}
 function renderQueue(){
  $("queuePending").setAttribute("aria-pressed",String(tab==="pending"));$("queueSent").setAttribute("aria-pressed",String(tab==="sent"));
  const list=$("queueList");list.replaceChildren();
  const shown=items.filter(e=>e.status===tab);
  $("queueInfo").textContent=shown.length+" "+(tab==="pending"?"pendente(s)":"enviada(s)")+" · "+items.length+"/50 registros locais";
  if(!shown.length){const p=document.createElement("p");p.className="hint";p.textContent="Nenhuma solicitação nesta lista.";list.append(p);}
  for(const entry of shown){
   const d=entry.draft,card=document.createElement("article");card.className="queue-entry";
   const title=document.createElement("strong");title.textContent=d.category+" · "+d.target.label;
   const meta=document.createElement("p");meta.className="hint";meta.textContent=d.target.id+" · "+new Date(entry.updated).toLocaleString("pt-BR")+(d.annotations?.points?.length?" · "+d.annotations.points.length+" ponto(s)":"");
   const text=document.createElement("p");text.className="queue-note";text.textContent=d.note;
   const info=document.createElement("p");info.className="issue-status";
   if(entry.status==="sent"){const state=entry.tracking;info.textContent=(Q.validNumber(entry.issueNumber)?"Issue #"+entry.issueNumber:"Issue ainda não vinculada")+(state?" · "+(state.state==="open"?"Aberta":state.reason==="not_planned"?"Encerrada · não planejada":"Encerrada")+(state.fixedVersion?" · LAB "+state.fixedVersion:" · versão não informada"):" · sem consulta recente");if(state?.checkedAt){const check=document.createElement("small");check.textContent="Consultada: "+new Date(state.checkedAt).toLocaleString("pt-BR");info.append(check);}if(state?.milestone){const mark=document.createElement("small");mark.textContent="Marco: "+state.milestone;info.append(mark);}}
   const actions=document.createElement("div");actions.className="queue-actions";
   if(tab==="pending"){
    actions.append(button("Editar",()=>edit(entry)));
    const send=document.createElement("a");send.className="queue-send";send.href="https://appassets.androidplatform.net/feedback-request";send.textContent="Revisar e enviar";send.addEventListener("click",()=>{outbound=clone(d);});actions.append(send);
   }
   const track=document.createElement("a");track.className="queue-track";track.href="https://appassets.androidplatform.net/feedback-track/"+d.id+"/"+(Q.validNumber(entry.issueNumber)?entry.issueNumber:0);track.textContent=entry.status==="pending"?"Verificar envio":entry.issueNumber?"Consultar Issue":"Localizar Issue";actions.append(track);
   actions.append(button("Excluir",()=>{if(!confirm("Excluir este registro local? Uma Issue já publicada não será apagada."))return;try{saveQueue(Q.remove(items,d.id));renderQueue();}catch(e){$("queueInfo").textContent=e.message;}}));
   card.append(title,meta,text);if(entry.status==="sent")card.append(info);card.append(actions);list.append(card);
  }
 }
 function showQueue(){clearEditor();queueSheet.hidden=false;tab="pending";renderQueue();layout();}
 function edit(entry){
  const d=entry.draft;reset();target=clone(d.target);draftId=d.id;category.value=d.category;note.value=d.note;captured={context:clone(d.context),viewport:clone(d.viewport)};priorVisual=d.visualChanges||null;markers=AnnotationModel.clean(d.annotations?.points);
  setMode(true);open();persist();
 }
 $("queueOpen").onclick=()=>{if(!safeSave())return;reset();showQueue();};
 $("queueClose").onclick=()=>{queueSheet.hidden=true;layout();};
 $("queuePending").onclick=()=>{tab="pending";renderQueue();};
 $("queueSent").onclick=()=>{tab="sent";renderQueue();};
 $("inspectSend").addEventListener("click",e=>{
  try{const d=draft();saveQueue(Q.put(items,d,stamp()));outbound=clone(d);persist();}catch(err){e.preventDefault();fail(err);note.focus();}
 });
 window.harmonyFeedbackDraft=()=>outbound?clone(outbound):draft();
 window.harmonyFeedbackSent=(id,number)=>{
  try{saveQueue(Q.sent(items,id,stamp(),number));}catch(e){$("queueInfo").textContent="Issue confirmada, mas falhou o registro local. Confira no GitHub.";}
  if(outbound?.id===id)outbound=null;
  if(draftId===id){clearEditor();reset();setMode(false);}
  if(!queueSheet.hidden){tab="sent";renderQueue();}
 };
 window.harmonyFeedbackTracked=(id,data)=>{
  try{saveQueue(Q.tracked(items,id,stamp(),data));}catch(e){$("queueInfo").textContent="Issue consultada, mas falhou o registro local.";return;}
  if(outbound?.id===id)outbound=null;
  if(draftId===id){clearEditor();reset();setMode(false);}
  if(!queueSheet.hidden){tab="sent";renderQueue();}
 };
 updateCount();
})();
