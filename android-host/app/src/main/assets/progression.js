"use strict";
(function(){
 const $=id=>document.getElementById(id),R=Reharm,KEY="harmony.progression.v1",MAX=24;
 let seq=[],original=[],selected=-1,undo=[],timer=null,playing=false,token=0,bpm=92,loop=false,playIndex=-1,playSource=null;
 function safe(c){return c&&Array.isArray(c.notes)&&R.cleanNotes(c.notes).length>0&&typeof c.label==="string"&&(c.root===null||Number.isInteger(c.root)&&c.root>=0&&c.root<12&&Object.prototype.hasOwnProperty.call(R.qualities,c.quality));}
 const clean=a=>Array.isArray(a)?a.filter(safe).slice(0,MAX).map(c=>({...c,label:c.label.slice(0,80),notes:R.cleanNotes(c.notes),beats:R.normalizeBeats(c.beats),melody:Number.isInteger(c.melody)&&c.melody>=0&&c.melody<12?c.melody:null})):[]; 
 const clone=a=>JSON.parse(JSON.stringify(a));
 try{const s=JSON.parse(localStorage.getItem(KEY)||"null");seq=clean(s?.seq);original=clean(s?.original);selected=seq.length?0:-1;bpm=R.normalizeBpm(s?.bpm);loop=s?.loop===true;}catch(_){}
 function persist(){try{localStorage.setItem(KEY,JSON.stringify({seq,original,bpm,loop}));}catch(_){message("Armazenamento local indisponível.");}}
 function message(s){$("progMessage").textContent=s;}
 function btn(label,fn,component){const b=document.createElement("button");b.type="button";b.textContent=label;b.onclick=fn;if(component)b.dataset.component=component;return b;}
 function highlight(){for(const [i,b] of Array.from($("progList").children).entries())b.classList.toggle("prog-sounding",playSource==="current"&&i===playIndex&&b.classList.contains("prog-chord"));$("progPlayback").textContent=playing?(playSource==="original"?"Original":"Atual")+" · acorde "+(playIndex+1):"Reprodução parada";}
 function stop(){token++;if(timer!==null)clearTimeout(timer);timer=null;playing=false;playIndex=-1;playSource=null;window.HarmonyProgressionAudio.stop();$("progStop").disabled=true;highlight();}
 function change(fn){stop();undo.push({seq:clone(seq),original:clone(original),selected});if(undo.length>30)undo.shift();fn();persist();draw();}
 function draw(){
  const list=$("progList");list.replaceChildren();
  seq.forEach((c,i)=>{const b=btn((i+1)+" · "+c.label+" · "+R.normalizeBeats(c.beats)+" t",()=>{stop();selected=i;window.HarmonyProgressionAudio.load(c);window.HarmonyProgressionAudio.play(c.notes);draw();},"progression.chord."+i);b.className="prog-chord";b.setAttribute("aria-pressed",String(i===selected));list.append(b);});
  if(!seq.length){const p=document.createElement("p");p.className="hint";p.textContent="Selecione um acorde no mapa ou piano e adicione à progressão.";list.append(p);}
  const c=seq[selected];$("progSelected").textContent=c?"Selecionado: "+c.label:"Nenhum acorde selecionado";
  $("progBeats").disabled=!c;$("progBeats").value=String(R.normalizeBeats(c?.beats));$("progBpm").value=String(bpm);$("progLoop").setAttribute("aria-pressed",String(loop));$("progLoop").textContent=loop?"Loop ligado":"Loop desligado";highlight();$("progMelody").disabled=!c;$("progMelody").value=c?.melody??"none";
  for(const id of ["progRemove","progLeft","progRight"])$(id).disabled=!c;
  $("progLeft").disabled=selected<=0;$("progRight").disabled=selected<0||selected>=seq.length-1;
  $("progUndo").disabled=!undo.length;$("progPlay").disabled=!seq.length;$("progOriginal").disabled=!original.length;$("progReference").disabled=!seq.length;
  $("progReferenceText").textContent=original.length?"Original: "+original.map(c=>c.label).join(" – "):"Guarde uma referência antes de experimentar as substituições.";
  window.harmonyGeometryProgressionChanged?.();
  const out=$("progSuggestions");out.replaceChildren();
  if(!c)return;
  const alternatives=R.suggestions(c,Number($("tonic").value),$("mode").value,c.melody);
  $("progFilterHint").textContent=c.melody===null?"Sem nota melódica informada: compatibilidade melódica não verificada.":"Substituições filtradas pela presença da classe melódica no acorde. Preparações inseridas não são filtradas.";
  if(!alternatives.length){const p=document.createElement("p");p.className="hint";p.textContent="Nenhuma alternativa nesta família de técnicas.";out.append(p);}
  for(const [i,a] of alternatives.entries()){
   const card=document.createElement("article");card.className="prog-option";card.dataset.component="progression.suggestion."+i;
   const title=document.createElement("strong");title.textContent=a.chord.label+" · "+a.type;
   const desc=document.createElement("p");desc.textContent=a.why+" · "+a.common+" classe(s) comum(ns)";
   const row=document.createElement("div");row.className="prog-actions";
   row.append(btn("Ouvir",()=>{stop();window.HarmonyProgressionAudio.play(a.chord.notes);}),btn(a.kind==="before"?"Inserir antes":"Substituir",()=>{
    if(a.kind==="before"&&seq.length>=MAX){message("Limite de 24 acordes.");return;}
    change(()=>{if(!original.length)original=clone(seq);if(a.kind==="before"){seq.splice(selected,0,{...a.chord,beats:1});selected++;}else seq[selected]={...a.chord,beats:R.normalizeBeats(seq[selected].beats)};});message("Alternativa aplicada.");
   }));
   card.append(title,desc,row);out.append(card);
  }
 }
 function play(list,source){stop();if(!list.length)return;playing=true;playSource=source;const run=token;$("progStop").disabled=false;let i=0;const tick=async()=>{if(!playing||token!==run)return;if(i>=list.length){if(loop)i=0;else{stop();message("Reprodução concluída.");return;}}const c=list[i];playIndex=i++;highlight();message("Ouvindo "+i+"/"+list.length+" · "+c.label);const duration=R.durationMs(c.beats,bpm);const ok=await window.HarmonyProgressionAudio.play(c.notes,duration/1000);if(!playing||token!==run)return;if(ok===false){stop();message("Reprodução interrompida.");return;}timer=setTimeout(tick,duration);};tick();}
 $("progAdd").onclick=()=>{try{if(seq.length>=MAX)throw Error("Limite de 24 acordes.");const s=window.HarmonyProgressionAudio.selection();const c=R.entry(s.notes,s.preferred);change(()=>{seq.push({...c,beats:2});selected=seq.length-1;});message("Acorde adicionado.");}catch(e){message(e.message);}};
 $("progRemove").onclick=()=>{if(selected>=0)change(()=>{seq.splice(selected,1);selected=Math.min(selected,seq.length-1);});};
 function move(delta){const n=selected+delta;if(n<0||n>=seq.length)return;change(()=>{[seq[selected],seq[n]]=[seq[n],seq[selected]];selected=n;});}
 $("progLeft").onclick=()=>move(-1);$("progRight").onclick=()=>move(1);
 $("progUndo").onclick=()=>{if(!undo.length)return;stop();const u=undo.pop();seq=u.seq;original=u.original;selected=u.selected;persist();draw();};
 $("progReference").onclick=()=>change(()=>{original=clone(seq);});
 $("progPlay").onclick=()=>play(clone(seq),"current");$("progOriginal").onclick=()=>play(clone(original),"original");$("progStop").onclick=stop;
 $("progBpm").onchange=()=>{stop();bpm=R.normalizeBpm(Number($("progBpm").value));persist();draw();};
 $("progLoop").onclick=()=>{loop=!loop;persist();$("progLoop").setAttribute("aria-pressed",String(loop));$("progLoop").textContent=loop?"Loop ligado":"Loop desligado";};
 for(const n of R.beatValues){const opt=document.createElement("option");opt.value=n;opt.textContent=String(n).replace(".",",")+(n===1?" tempo":" tempos");$("progBeats").append(opt);}
 $("progBeats").onchange=()=>{if(selected>=0)change(()=>{seq[selected].beats=R.normalizeBeats(Number($("progBeats").value));});};
 $("progExample").onclick=()=>{change(()=>{const m=HarmonyMap.makeMap(Number($("tonic").value),$("mode").value,true,"prep");seq=[1,4,0].map(i=>({...R.chord(m.core[i].root,m.core[i].quality,m.core[i].label),melody:null}));if($("mode").value==="minor")seq[1]={...R.chord((Number($("tonic").value)+7)%12,"7"),melody:null};original=clone(seq);selected=0;});message("Cadência de exemplo carregada.");};
 for(let i=0;i<12;i++){const opt=document.createElement("option");opt.value=i;opt.textContent=R.names[i];$("progMelody").append(opt);}
 $("progMelody").onchange=()=>{if(selected>=0)change(()=>{seq[selected].melody=$("progMelody").value==="none"?null:Number($("progMelody").value);});};
 for(const id of ["tonic","mode"])$(id).addEventListener("change",draw);
 document.addEventListener("visibilitychange",()=>{if(document.hidden)stop();});
 window.harmonyGeometryProgressions=()=>({current:clone(seq),original:clone(original)});
 window.harmonyProgressionContext=()=>({sequence:seq.map(c=>({label:c.label,notes:c.notes,melody:c.melody,beats:R.normalizeBeats(c.beats)})),selected,bpm,loop});
 draw();
})();
