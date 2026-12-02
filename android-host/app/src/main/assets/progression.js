"use strict";
(function(){
 const $=id=>document.getElementById(id),R=Reharm,S=HarmonySong,KEY="harmony.progression.v1",PAGE=24;
 let seq=[],original=[],selected=-1,undo=[],timer=null,playing=false,token=0,bpm=92,loop=false,playIndex=-1,playSource=null,melodyEvents=[],songTitle="",page=0,melodyDirty=false;
 function safe(c){return c&&Array.isArray(c.notes)&&(R.cleanNotes(c.notes).length>0||c.label==="N.C."&&c.root===null&&c.notes.length===0)&&typeof c.label==="string"&&(c.root===null||Number.isInteger(c.root)&&c.root>=0&&c.root<12&&Object.prototype.hasOwnProperty.call(R.qualities,c.quality));}
 const clean=a=>Array.isArray(a)?a.filter(safe).map(c=>({...c,label:c.label.slice(0,80),notes:R.cleanNotes(c.notes),beats:R.normalizeBeats(c.beats),melody:Number.isInteger(c.melody)&&c.melody>=0&&c.melody<12?c.melody:null})):[]; 
 const clone=a=>JSON.parse(JSON.stringify(a));
 try{const s=JSON.parse(localStorage.getItem(KEY)||"null");seq=clean(s?.seq);original=clean(s?.original);selected=seq.length?0:-1;bpm=R.normalizeBpm(s?.bpm);loop=s?.loop===true;songTitle=typeof s?.songTitle==="string"?s.songTitle:"";melodyEvents=Array.isArray(s?.melodyEvents)?S.normalize(s.melodyEvents,S.total(seq)):S.legacy(seq);}catch(_){}
 function persist(){try{localStorage.setItem(KEY,JSON.stringify({seq,original,bpm,loop,melodyEvents,songTitle}));}catch(_){message("Armazenamento local indisponível.");}}
 function message(s){$("progMessage").textContent=s;}
 function btn(label,fn,component){const b=document.createElement("button");b.type="button";b.textContent=label;b.onclick=fn;if(component)b.dataset.component=component;return b;}
 function highlight(){for(const b of Array.from($("progList").children))b.classList.toggle("prog-sounding",playSource==="current"&&Number(b.dataset.index)===playIndex&&b.classList.contains("prog-chord"));window.harmonyTimelinePlayback?.(playing&&playSource==="current"?playIndex:-1);$("progPlayback").textContent=playing?(playSource==="original"?"Original":playSource==="preview"?"Prévia":"Atual")+" · acorde "+(playIndex+1):"Reprodução parada";}
 function stop(){token++;if(timer!==null)clearTimeout(timer);timer=null;playing=false;playIndex=-1;playSource=null;window.HarmonyProgressionAudio.stop();$("progStop").disabled=true;highlight();}
 function change(fn){stop();undo.push({seq:clone(seq),original:clone(original),selected,melodyEvents:clone(melodyEvents),songTitle,bpm});if(undo.length>12)undo.shift();fn();page=S.windowRange(seq.length,selected,PAGE).start;persist();draw();}
 function draw(){
  const list=$("progList");list.replaceChildren();
  const range=S.windowRange(seq.length,page,PAGE);page=range.start;$("progPage").textContent=seq.length?(page+1)+"–"+range.end+" de "+seq.length:"Sem acordes";$("progPrevPage").disabled=page===0;$("progNextPage").disabled=range.end>=seq.length;
  seq.slice(page,range.end).forEach((c,j)=>{const i=page+j;const b=btn((i+1)+" · "+c.label+" · "+R.normalizeBeats(c.beats)+" t",()=>{stop();selected=i;window.HarmonyProgressionAudio.load(c);window.HarmonyProgressionAudio.play(c.notes);draw();},"progression.chord."+i);b.className="prog-chord";b.dataset.index=i;b.setAttribute("aria-pressed",String(i===selected));list.append(b);});
  if(!seq.length){const p=document.createElement("p");p.className="hint";p.textContent="Selecione um acorde no mapa ou piano e adicione à progressão.";list.append(p);}
  const c=seq[selected],span=c?S.spans(seq)[selected]:null;$("songTitle").value=songTitle;$("songDuration").textContent=S.beat(S.total(seq))+" tempos · "+seq.length+" acordes · "+melodyEvents.length+" notas melódicas";if(!melodyDirty)$("songMelody").value=S.serialize(melodyEvents);$("progSelected").textContent=c?"Selecionado: "+c.label:"Nenhum acorde selecionado";
  $("progBeats").disabled=!c;const custom=$("progBeats").querySelector("[data-custom]");if(custom)custom.remove();const value=R.normalizeBeats(c?.beats);if(!R.beatValues.includes(value)){const opt=document.createElement("option");opt.dataset.custom="1";opt.value=value;opt.textContent=Number(value.toFixed(4))+" tempos (importado)";$("progBeats").append(opt);}$("progBeats").value=String(value);$("progBpm").value=String(bpm);$("progLoop").setAttribute("aria-pressed",String(loop));$("progLoop").textContent=loop?"Loop ligado":"Loop desligado";highlight();
  for(const id of ["progRemove","progLeft","progRight"])$(id).disabled=!c;
  $("progLeft").disabled=!!melodyEvents.length||selected<=0;$("progRight").disabled=!!melodyEvents.length||selected<0||selected>=seq.length-1;$("progRemove").disabled=!!melodyEvents.length||!c;$("progBeats").disabled=!!melodyEvents.length||!c;
  $("songReplaceChord").disabled=!c;$("progUndo").disabled=!undo.length;$("progPlay").disabled=!seq.length;$("progOriginal").disabled=!original.length;$("progReference").disabled=!seq.length;
  $("progReferenceText").textContent=original.length?"Original: "+original.length+" acordes · "+S.beat(S.total(original))+" tempos":"Guarde uma referência antes de experimentar as substituições.";
  window.harmonyTimelineChanged?.();
  window.harmonyStudioChanged?.();
  window.harmonyGeometryProgressionChanged?.();
  const out=$("progSuggestions");out.replaceChildren();
  if(!c){$("progFilterHint").textContent="Selecione um acorde da música.";return;}
  const es=S.overlap(melodyEvents,span.start,span.end),originalFit=S.coverage(c.notes,es),analysis=S.contextual(S.spans(seq),melodyEvents,span);
  const alternatives=S.rank(seq,span,melodyEvents,Number($("tonic").value),$("mode").value);
  $("progFilterHint").textContent="Tempo "+S.beat(span.start)+"–"+S.beat(span.end)+" · "+(es.length?"Melodia: "+es.map(e=>R.names[e.midi%12]+(Math.floor(e.midi/12)-1)).join(" · ")+" | cobertura original "+Math.round(originalFit.ratio*100)+"% · índice contextual "+(analysis.ratio===null?"não avaliado":Math.round(analysis.ratio*100)+"%")+". Ranking heurístico: ornamentos prováveis, pulso e vizinhos; não é garantia musical.":"Sem eventos melódicos neste trecho: compatibilidade não avaliada.");
  const roles=document.createElement("p");roles.className="hint";roles.textContent=analysis.events.map(e=>R.names[e.midi%12]+(Math.floor(e.midi/12)-1)+": "+S.roleLabels[e.role]).join(" · ");if(analysis.events.length)out.append(roles);
  if(!alternatives.length){const p=document.createElement("p");p.className="hint";p.textContent="Nenhuma alternativa nesta família de técnicas.";out.append(p);}
  for(const [i,a] of alternatives.slice(0,32).entries()){
   const card=document.createElement("article");card.className="prog-option";card.dataset.component="progression.suggestion."+i;
   const title=document.createElement("strong");title.textContent=a.chord.label+" · "+a.type;
   const desc=document.createElement("p");desc.textContent=a.why+" · cobertura melódica "+(a.fit?.ratio==null?"não avaliada":Math.round(a.fit.ratio*100)+"%")+" · índice contextual "+(a.melodic?.ratio==null?"não avaliado":Math.round(a.melodic.ratio*100)+"%")+" · afinidade vizinhos "+Math.round(a.context*100)+"%";
   const row=document.createElement("div");row.className="prog-actions";
   row.append(btn("Ouvir com melodia",()=>{const parts=a.kind==="before"?S.split(c.beats):null;const list=parts?[{...a.chord,beats:parts[0]},{...c,beats:parts[1]}]:[{...a.chord,beats:c.beats}];play(list,"preview",span.start);}),btn(a.kind==="before"?"Dividir trecho":"Substituir",()=>{
    change(()=>{if(!original.length)original=clone(seq);if(a.kind==="before"){const parts=S.split(seq[selected].beats);if(!parts)return;seq[selected].beats=parts[1];seq.splice(selected,0,{...a.chord,beats:parts[0]});selected++;}else seq[selected]={...a.chord,beats:R.normalizeBeats(seq[selected].beats)};});message("Alternativa aplicada; melodia e duração total preservadas.");
   }));
   card.append(title,desc,row);out.append(card);
  }
 }
 function play(list,source,offset=0){stop();if(!list.length)return;playing=true;playSource=source;const run=token;$("progStop").disabled=false;let i=0;const spans=S.spans(list);const tick=async()=>{if(!playing||token!==run)return;if(i>=list.length){if(loop&&source!=="preview")i=0;else{stop();message("Reprodução concluída.");return;}}const c=list[i],span=spans[i];playIndex=i++;if(source==="current"&&Math.floor(playIndex/PAGE)*PAGE!==page){page=Math.floor(playIndex/PAGE)*PAGE;draw();}highlight();message("Ouvindo "+i+"/"+list.length+" · "+c.label);const duration=R.durationMs(c.beats,bpm);const ok=await window.HarmonyProgressionAudio.play(c.notes,duration/1000,S.overlap(melodyEvents,span.start+offset,span.end+offset).map(e=>({midi:e.midi,start:S.beat(e.start)*60/bpm,duration:S.beat(e.duration)*60/bpm})));if(!playing||token!==run)return;if(ok===false){stop();message("Reprodução interrompida.");return;}timer=setTimeout(tick,duration);};tick();}
 $("progAdd").onclick=()=>{try{const s=window.HarmonyProgressionAudio.selection();const c=R.entry(s.notes,s.preferred);change(()=>{seq.push({...c,beats:2});selected=seq.length-1;});message("Acorde adicionado.");}catch(e){message(e.message);}};
 $("progRemove").onclick=()=>{if(selected>=0&&!melodyEvents.length)change(()=>{seq.splice(selected,1);selected=Math.min(selected,seq.length-1);});};
 function move(delta){if(melodyEvents.length)return;const n=selected+delta;if(n<0||n>=seq.length)return;change(()=>{[seq[selected],seq[n]]=[seq[n],seq[selected]];selected=n;});}
 $("progLeft").onclick=()=>move(-1);$("progRight").onclick=()=>move(1);
 $("progUndo").onclick=()=>{if(!undo.length)return;stop();const u=undo.pop();seq=u.seq;original=u.original;selected=u.selected;melodyEvents=u.melodyEvents;songTitle=u.songTitle;bpm=u.bpm;melodyDirty=false;page=S.windowRange(seq.length,selected,PAGE).start;persist();draw();};
 $("progReference").onclick=()=>change(()=>{original=clone(seq);});
 $("progPlay").onclick=()=>play(clone(seq),"current");$("progOriginal").onclick=()=>{if(melodyEvents.length&&S.total(original)!==S.total(seq)&&!confirm("A referência tem duração diferente; a melodia será alinhada pelo tempo absoluto. Continuar?"))return;play(clone(original),"original");};$("progStop").onclick=stop;
 $("progBpm").onchange=()=>{stop();bpm=R.normalizeBpm(Number($("progBpm").value));persist();draw();};
 $("progLoop").onclick=()=>{loop=!loop;persist();$("progLoop").setAttribute("aria-pressed",String(loop));$("progLoop").textContent=loop?"Loop ligado":"Loop desligado";};
 for(const n of R.beatValues){const opt=document.createElement("option");opt.value=n;opt.textContent=String(n).replace(".",",")+(n===1?" tempo":" tempos");$("progBeats").append(opt);}
 $("progBeats").onchange=()=>{if(selected>=0&&!melodyEvents.length)change(()=>{seq[selected].beats=R.normalizeBeats(Number($("progBeats").value));});};
 $("progExample").onclick=()=>{if(seq.length&&!confirm("Substituir a música atual por um exemplo?"))return;melodyDirty=false;change(()=>{melodyEvents=[];songTitle="Cadência de exemplo";const m=HarmonyMap.makeMap(Number($("tonic").value),$("mode").value,true,"prep");seq=[1,4,0].map(i=>({...R.chord(m.core[i].root,m.core[i].quality,m.core[i].label),melody:null}));if($("mode").value==="minor")seq[1]={...R.chord((Number($("tonic").value)+7)%12,"7"),melody:null};original=clone(seq);selected=0;});message("Cadência de exemplo carregada.");};
 $("progPrevPage").onclick=()=>{page=Math.max(0,page-PAGE);draw();};
 $("progNextPage").onclick=()=>{page+=PAGE;draw();};
 $("songTitle").onchange=()=>{songTitle=$("songTitle").value.slice(0,200);persist();};
 $("songMelody").oninput=()=>{melodyDirty=true;$("songMelodyStatus").textContent="Rascunho não salvo.";};
 $("songSaveMelody").onclick=()=>{try{const es=S.parse($("songMelody").value,S.total(seq));melodyDirty=false;change(()=>{melodyEvents=es;});$("songMelodyStatus").textContent=es.length+" eventos salvos.";}catch(e){$("songMelodyStatus").textContent=e.message;}};
 $("songCancelMelody").onclick=()=>{melodyDirty=false;$("songMelody").value=S.serialize(melodyEvents);$("songMelodyStatus").textContent="Rascunho descartado.";};
 $("songClearMelody").onclick=()=>{if(!confirm("Remover a melodia salva?"))return;melodyDirty=false;change(()=>{melodyEvents=[];});$("songMelodyStatus").textContent="Melodia removida.";};
 $("songReplaceChord").onclick=()=>{if(selected<0)return;try{const s=window.HarmonyProgressionAudio.selection(),c=R.entry(s.notes,s.preferred);change(()=>{if(!original.length)original=clone(seq);seq[selected]={...c,beats:seq[selected].beats};});message("Acorde substituído sem alterar o tempo.");}catch(e){message(e.message);}};
 window.harmonyImportSong=(data,title,source="midi")=>{if((seq.length||melodyDirty)&&!confirm("Substituir a música atual? A edição salva pode ser desfeita; o rascunho de melodia será descartado."))return false;melodyDirty=false;change(()=>{seq=clone(data.seq);original=clone(data.seq);melodyEvents=clone(data.melody);bpm=data.bpm;songTitle=title.slice(0,200);selected=seq.length?0:-1;});if(seq.length)window.HarmonyProgressionAudio.load(seq[0]);message(source==="example"?"Música de teste carregada; referência preservada.":"MIDI importado; revise a harmonia estimada.");return true;};
 window.harmonyPreviewRange=(list,range)=>{if(!Array.isArray(list)||list.length!==seq.length||S.total(list)!==S.total(seq)||!Array.isArray(range)||range.length!==2||!range.every(Number.isInteger)||range[0]<0||range[1]<range[0]||range[1]>=seq.length)return;const spans=S.spans(seq),a=Math.max(0,range[0]-1),b=Math.min(seq.length-1,range[1]+1);play(clone(list.slice(a,b+1)),"preview",spans[a].start);};
 window.harmonyPreviewSequence=list=>{if(Array.isArray(list)&&list.length===seq.length&&S.total(list)===S.total(seq))play(clone(list),"preview");};
 window.harmonyApplySequence=list=>{if(!Array.isArray(list)||list.length!==seq.length||!list.every((c,i)=>safe(c)&&S.tick(R.normalizeBeats(c.beats))===S.tick(R.normalizeBeats(seq[i].beats))))return false;change(()=>{if(!original.length)original=clone(seq);seq=clean(clone(list));});if(seq[selected])window.HarmonyProgressionAudio.load(seq[selected]);message("Otimização aplicada; melodia e duração preservadas.");return true;};
 window.harmonyTimelineEdit=(kind,detail)=>{
  const T=window.HarmonyTimeline;if(!T)throw Error("Editor indisponível.");
  if(kind==="extend"){if(!Number.isSafeInteger(detail.end)||detail.end<=S.total(seq)||detail.end-S.total(seq)>8*S.TPB)throw Error("Extensão inválida.");const next=T.extend(seq,detail.end);change(()=>{seq=next;});return;}
  if(kind==="note"){if(melodyDirty)throw Error("Salve ou descarte o rascunho de melodia em texto antes de editar.");const next=T.writeNote(seq,melodyEvents,detail.previous,detail.next);change(()=>{seq=next.seq;melodyEvents=next.melody;selected=S.spanAt(S.spans(seq),detail.next?.start??detail.previous?.start??0)?.index??selected;});return;}
  if(kind==="moveChord"){if(detail.chord&&!safe(detail.chord))throw Error("Acorde inválido.");const next=T.moveChord(seq,detail.from,detail.to,detail.chord,detail.duration,detail.allowReplace===true);change(()=>{if(!original.length)original=clone(seq);seq=next.seq;selected=next.selected;});window.HarmonyProgressionAudio.load(seq[selected]);return;}
  if(kind==="chord"){const c=detail.chord;if(!safe(c))throw Error("Acorde inválido.");const next=T.writeChord(seq,detail.start,detail.duration,c);change(()=>{if(!original.length&&seq.some(c=>c.notes.length))original=clone(seq);seq=next.seq;selected=next.selected;});window.HarmonyProgressionAudio.load(seq[selected]);return;}
  throw Error("Operação desconhecida.");
 };
 window.harmonySongSelect=i=>{if(!Number.isInteger(i)||!seq[i])return;stop();selected=i;page=S.windowRange(seq.length,i,PAGE).start;window.HarmonyProgressionAudio.load(seq[i]);draw();};
 for(const id of ["tonic","mode"])$(id).addEventListener("change",draw);
 document.addEventListener("visibilitychange",()=>{if(document.hidden)stop();});
 window.harmonyGeometryProgressions=()=>({current:clone(seq),original:clone(original),melody:clone(melodyEvents),selected});
 window.harmonyProgressionContext=()=>({sequence:seq.slice(Math.max(0,selected-8),Math.max(0,selected-8)+24).map(c=>({label:c.label,notes:c.notes,beats:R.normalizeBeats(c.beats)})),windowStart:Math.max(0,selected-8),totalChords:seq.length,melodyCount:melodyEvents.length,selected,bpm,loop});
 draw();
})();
