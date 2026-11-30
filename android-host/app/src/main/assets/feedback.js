"use strict";
(function(){
 const $=id=>document.getElementById(id),sheet=$("inspectSheet"),toggle=$("inspectToggle"),note=$("inspectNote"),category=$("inspectCategory");
 let enabled=false,target=null,selectedNode=null,draftId="";
 const newId=()=>globalThis.crypto?.randomUUID?.()||"feedback-"+Date.now()+"-"+Math.random().toString(36).slice(2);
 function persist(){
  try{localStorage.setItem("harmony.feedback.draft",JSON.stringify({target,id:draftId,category:category.value,note:note.value}));}catch(_){}
 }
 function open(){
  if(!target)return;
  sheet.hidden=false;document.body.classList.add("inspect-sheet-open");
  window.HarmonyVisual?.select(target.id);
  $("inspectTarget").textContent=target.label+" · "+target.id;
  $("inspectMeta").textContent=target.width+" × "+target.height+" px · "+target.x+", "+target.y;
 }
 function setMode(on){
  enabled=on;toggle.setAttribute("aria-pressed",String(on));$("inspectHint").hidden=!on;
  document.body.classList.toggle("inspecting",on);
  if(!on){window.HarmonyVisual?.close();sheet.hidden=true;document.body.classList.remove("inspect-sheet-open");selectedNode?.classList.remove("inspect-selected");selectedNode=null;}
  else if(target)open();
 }
 toggle.onclick=()=>setMode(!enabled);
 $("inspectClose").onclick=()=>{persist();setMode(false)};
 $("inspectReselect").onclick=()=>{window.HarmonyVisual?.close();sheet.hidden=true;document.body.classList.remove("inspect-sheet-open");selectedNode?.classList.remove("inspect-selected");selectedNode=null;};
 note.addEventListener("input",persist);category.addEventListener("change",persist);
 function pick(e){
  if(!enabled||sheet.contains(e.target)||toggle.contains(e.target))return;
  const node=e.target.closest?.("[data-component]");if(!node)return;
  e.preventDefault();e.stopImmediatePropagation();
  selectedNode?.classList.remove("inspect-selected");selectedNode=node;node.classList.add("inspect-selected");
  const rect=node.getBoundingClientRect();
  const label=node.getAttribute("aria-label")||node.querySelector("h2")?.textContent||node.textContent||node.dataset.component;
  const oldId=target?.id;target={id:node.dataset.component,label:label.trim().slice(0,160),width:Math.round(rect.width),height:Math.round(rect.height),x:Math.round(rect.x),y:Math.round(rect.y)};
  if(oldId!==target.id||!draftId)draftId=newId();
  persist();open();
 }
 document.addEventListener("click",pick,true);
 // Capture form controls on pointerdown only when inspecting, preventing native select menus.
 document.addEventListener("pointerdown",e=>{
  if(!enabled||sheet.contains(e.target)||toggle.contains(e.target))return;
  if(e.target.matches?.("select"))pick(e);
 },true);
 try{const saved=JSON.parse(localStorage.getItem("harmony.feedback.draft")||"null");
  if(saved&&saved.target&&/^[A-Za-z0-9.-]{1,100}$/.test(saved.target.id)){
   target=saved.target;draftId=saved.id||newId();note.value=String(saved.note||"").slice(0,3000);if(FeedbackModel.categories.includes(saved.category))category.value=saved.category;
  }
 }catch(_){}
 $("inspectSend").addEventListener("click",e=>{
  try{window.harmonyFeedbackDraft();persist();}catch(err){e.preventDefault();$("inspectMeta").textContent=err.message;note.focus();}
 });
 window.harmonyFeedbackDraft=()=>{
  if(!target)throw Error("Selecione um elemento.");
  const draft=FeedbackModel.buildDraft(draftId,target,category.value,note.value,window.harmonyFeedbackContext(),{width:innerWidth,height:innerHeight,dpr:devicePixelRatio});
  draft.visualChanges=window.HarmonyVisual?.changes(target.id)||null;return draft;
 };
 window.harmonyFeedbackSent=id=>{
  if(id!==draftId)return;
  note.value="";target=null;draftId="";try{localStorage.removeItem("harmony.feedback.draft");}catch(_){}
  setMode(false);
 };
})();
