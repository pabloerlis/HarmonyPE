"use strict";
(function(){
 const $=id=>document.getElementById(id),m=AnnotationModel,overlay=$("markOverlay"),canvas=$("markCanvas"),list=$("markList");
 const NS="http://www.w3.org/2000/svg";
 let points=[],target=null,node=null,active=false,changed=()=>{},frame=0,baseline=[];
 const svg=(tag,attrs,text)=>{const e=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);if(text!==undefined)e.textContent=text;return e;};
 function locate(){if(!target||!/^[A-Za-z0-9.-]{1,100}$/.test(target.id))return null;return document.querySelector('[data-component="'+target.id+'"]');}
 function rect(){node=locate();return node?.getBoundingClientRect()||null;}
 function draw(){
  if(!active)return;
  const width=canvas.clientWidth,height=canvas.clientHeight;canvas.setAttribute("viewBox","0 0 "+width+" "+height);canvas.replaceChildren();
  const r=rect();if(!r||r.width<1||r.height<1)return;
  // A mask dims the surrounding page while leaving the selected element visible.
  const defs=svg("defs",{}),mask=svg("mask",{id:"markMask",maskUnits:"userSpaceOnUse",x:0,y:0,width,height});
  mask.append(svg("rect",{x:0,y:0,width,height,fill:"white"}),svg("rect",{x:r.left,y:r.top,width:r.width,height:r.height,rx:3,fill:"black"}));defs.append(mask);canvas.append(defs);
  canvas.append(svg("rect",{x:0,y:0,width,height,fill:"#020617","fill-opacity":".68",mask:"url(#markMask)"}));
  canvas.append(svg("rect",{x:r.left,y:r.top,width:r.width,height:r.height,rx:3,fill:"none",stroke:"#5eead4","stroke-width":2,"stroke-dasharray":"5 3"}));
  points.forEach((p,i)=>{
   const x=r.left+p.x*r.width,y=r.top+p.y*r.height;
   canvas.append(svg("circle",{cx:x,cy:y,r:12,fill:"#0f766e",stroke:"#f0fdfa","stroke-width":1.6}),svg("text",{x,y:y+4,fill:"#ffffff","font-size":11,"font-weight":700,"text-anchor":"middle"},String(i+1)));
  });
  $("markStatus").textContent=points.length+" / "+m.MAX+" marcações · toque dentro do contorno";
  $("markUndo").disabled=!points.length;
  $("markCenter").disabled=points.length>=m.MAX;
 }
 function refresh(){if(frame)cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>{frame=0;draw();});}
 function emit(){if(!active)changed();renderList();refresh();}
 function renderList(){
  list.replaceChildren();
  $("markCount").textContent=points.length+" marcação(ões)";
  $("markClear").disabled=!points.length;
  points.forEach((p,i)=>{
   const row=document.createElement("div");row.className="mark-list-row";
   const num=document.createElement("span");num.className="mark-number";num.textContent=i+1;
   const input=document.createElement("input");input.type="text";input.maxLength=180;input.value=p.note;input.placeholder="Observação do ponto "+(i+1);input.setAttribute("aria-label",input.placeholder);
   input.addEventListener("input",()=>{points=m.edit(points,i,input.value);if(!active)changed();});
   const remove=document.createElement("button");remove.type="button";remove.textContent="×";remove.setAttribute("aria-label","Remover marcação "+(i+1));remove.onclick=()=>{points=points.filter((_,j)=>j!==i);emit();};
   row.append(num,input,remove);list.append(row);
  });
 }
 function finish(accepted){
  if(!active)return;
  points=m.finishSession(baseline,points,accepted);
  baseline=[];active=false;overlay.hidden=true;document.body.classList.remove("mark-active");
  if(frame)cancelAnimationFrame(frame);frame=0;
  $("inspectSheet").classList.remove("marking-hidden");renderList();
  if(accepted===true)changed();
  $("markStart").focus();
 }
 function close(){finish(false);}
 function start(){
  if(active)return;
  node=locate();if(!node){$("markCount").textContent="Elemento não está visível neste contexto. Selecione-o novamente.";return;}
  baseline=m.clean(points);
  $("inspectSheet").classList.add("marking-hidden");node.scrollIntoView({block:"center",inline:"nearest",behavior:"instant"});
  overlay.hidden=false;document.body.classList.add("mark-active");active=true;refresh();$("markCancel").focus();
 }
 function set(next,markers,onChange){close();target=next;points=m.clean(markers);changed=onChange||(()=>{});renderList();}
 $("markStart").onclick=start;$("markCancel").onclick=close;$("markDone").onclick=()=>finish(true);
 $("markUndo").onclick=()=>{points=points.slice(0,-1);emit();};
 $("markClear").onclick=()=>{points=[];emit();};
 $("markCenter").onclick=()=>{const r=rect();if(r){points=m.add(points,r,r.left+r.width/2,r.top+r.height/2);emit();}};
 canvas.addEventListener("click",e=>{if(!active)return;e.preventDefault();e.stopPropagation();const r=rect();if(r){points=m.add(points,r,e.clientX,e.clientY);emit();}});
 document.addEventListener("keydown",e=>{if(active&&e.key==="Escape"){e.preventDefault();close();}});
 window.addEventListener("resize",refresh);window.addEventListener("scroll",refresh,{passive:true});
 window.HarmonyMarks={set,close,get:()=>m.clean(active?baseline:points),active:()=>active};
 renderList();
})();
