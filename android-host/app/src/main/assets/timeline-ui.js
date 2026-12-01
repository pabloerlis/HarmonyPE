"use strict";
(function(){
 const $=id=>document.getElementById(id),S=HarmonySong,R=Reharm,T=HarmonyTimeline,svgNS="http://www.w3.org/2000/svg",canvas=$("timelineCanvas"),edit=$("timelineEdit");
 let start=0,beats=4,base=60,grid=240,draft=null,playIndex=-1,cache=null,lastPitch=null,scrollLeft=0;
 const LEFT=38,PX=72,TOP=26;let N=12,ROW=19,HARM=TOP+N*ROW+26,HEIGHT=HARM+52,auto=true;
 const pc=n=>R.names[(n%12+12)%12],name=n=>pc(n)+(Math.floor(n/12)-1),fmt=n=>Number(S.beat(n).toFixed(6));
 const status=s=>{$("timelineStatus").textContent=s;};
 function el(tag,attrs={},value=null,parent=canvas){const e=document.createElementNS(svgNS,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,String(v));if(value!==null)e.textContent=value;parent.append(e);return e;}
 function label(x,y,value,attrs={},parent=canvas){return el("text",{x,y,fill:"#a9b7c6","font-size":10,...attrs},value,parent);}
 function hit(g,fn){g.setAttribute("role","button");g.setAttribute("tabindex","0");g.addEventListener("click",e=>{e.stopPropagation();fn(e);});g.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();fn(e);}});}
 function option(select,v,label){const e=document.createElement("option");e.value=String(v);e.textContent=label;select.append(e);}
 for(let n=0;n<=127;n++)option($("timelinePitch"),n,name(n));
 option($("timelineOctave"),"auto","Automática");for(let n=0;n<=120;n+=12)option($("timelineOctave"),n,name(n)+" – "+name(Math.min(127,n+11)));
 $("timelineOctave").value="auto";
 for(let r=0;r<12;r++)option($("timelineRoot"),r,R.names[r]);
 for(const q of Object.keys(R.qualities))option($("timelineQuality"),q,q||"Maior");
 function info(){const p=window.harmonyGeometryProgressions();return {...p,ss:S.spans(p.current),end:S.total(p.current)};}
 const clampPage=(t,end)=>Math.max(0,Math.min(t,Math.floor(Math.max(0,end)/S.tick(beats))*S.tick(beats)));
 function openNote(t,midi,event=null){$("timelineReharm").hidden=true;const sp=S.spanAt(cache.ss,t);if(sp&&sp.index!==cache.selected)window.harmonySongSelect(sp.index);draft={kind:"note",previous:event?{...event}:null};edit.hidden=false;$("timelineEditTitle").textContent=event?"Editar nota":"Inserir nota";$("timelineStart").value=fmt(event?.start??t);$("timelineDuration").value=fmt(event?.duration??grid);$("timelinePitch").value=event?.midi??midi;$("timelineNoteFields").hidden=false;$("timelineChordFields").hidden=true;$("timelineDelete").disabled=!event;status("");edit.scrollIntoView({block:"nearest"});}
 function openChord(t,span=null){$("timelineReharm").hidden=!span?.chord.notes.length;draft={kind:"chord",previous:span?{start:span.start,duration:span.end-span.start}:null,chord:span?.chord||null};edit.hidden=false;$("timelineEditTitle").textContent=span?.chord.notes.length?"Editar acorde":"Inserir acorde";$("timelineStart").value=fmt(span?.start??t);$("timelineDuration").value=fmt(span?span.end-span.start:Math.min(2*S.TPB,Math.max(grid,start+S.tick(beats)-t)));$("timelineNoteFields").hidden=true;$("timelineChordFields").hidden=false;$("timelineRoot").value=span?.chord.root??0;$("timelineQuality").value=Object.hasOwn(R.qualities,span?.chord.quality)?span.chord.quality:"";$("timelineCustom").checked=false;$("timelineDelete").disabled=!span?.chord.notes.length;chordHint();status("");edit.scrollIntoView({block:"nearest"});}
 function chordHint(){const s=window.HarmonyProgressionAudio.selection();$("timelineChordHint").textContent=$("timelineCustom").checked?(s.notes.length?"Construtor: "+R.entry(s.notes,s.preferred).label:"Nenhuma nota no construtor."):(draft?.chord?.root===null&&draft?.chord?.notes.length?"Acorde original sem cifra reconhecida; salvar com fundamental/tipo substituirá suas notas.":"Escolha a fundamental e o tipo. Salvar sobrescreve somente o intervalo informado.");}
 $("timelineCustom").onchange=chordHint;
 function cancel(){draft=null;edit.hidden=true;status("");}
 function parseFields(){const a=$("timelineStart").value,b=$("timelineDuration").value,t=S.tick(Number(a)),d=S.tick(Number(b));if(!a||!b||!Number.isSafeInteger(t)||t<0||!Number.isSafeInteger(d)||d<1)throw Error("Informe início e duração válidos.");if(t+d>Math.max(cache.end,start+S.tick(beats))+8*S.TPB)throw Error("Estenda a linha do tempo antes de editar tão longe.");return {start:t,duration:d};}
 function chordValue(){if($("timelineCustom").checked){const s=window.HarmonyProgressionAudio.selection();return R.entry(s.notes,s.preferred);}
 const root=Number($("timelineRoot").value),q=$("timelineQuality").value;if(draft?.chord?.notes.length&&draft.chord.root===root&&draft.chord.quality===q)return {...draft.chord};return R.chord(root,q);}
 function apply(remove=false){if(!draft)return;try{const fields=remove&&draft.previous?draft.previous:parseFields();
 if(draft.kind==="note"){const note=remove?null:{...fields,midi:Number($("timelinePitch").value)};window.harmonyTimelineEdit("note",{previous:draft.previous,next:note});}
 else {window.harmonyTimelineEdit("chord",{...fields,chord:remove?T.nc():chordValue()});}
 const target=fields.start;cancel();start=Math.floor(target/S.tick(beats))*S.tick(beats);draw();status(remove?"Removido sem deslocar a música.":"Alteração salva.");}catch(e){status(e.message);}}
 $("timelineReharm").onclick=()=>{if(!draft||draft.kind!=="chord"||!draft.previous)return;const sp=S.spanAt(info().ss,draft.previous.start);if(!sp)return;window.harmonySongSelect(sp.index);cancel();window.harmonyChooseChordReharm?.();document.querySelector('[data-studio-tab="reharm"]').click();};
 $("timelineApply").onclick=()=>apply();$("timelineDelete").onclick=()=>apply(true);$("timelineCancel").onclick=cancel;
 $("timelineHear").onclick=()=>{try{if(!draft)return;const ns=draft.kind==="note"?[Number($("timelinePitch").value)]:chordValue().notes;window.HarmonyProgressionAudio.play(ns);status("Prévia sonora.");}catch(e){status(e.message);}};
 $("timelineUndo").onclick=()=>{cancel();$("progUndo").click();draw();};
 $("timelineExtend").onclick=()=>{try{window.harmonyTimelineEdit("extend",{end:cache.end+4*S.TPB});status("4 tempos adicionados sem acorde.");}catch(e){status(e.message);}};
 $("timelineBack").onclick=()=>{start=Math.max(0,start-S.tick(beats));draw();};
 $("timelineNext").onclick=()=>{start+=S.tick(beats);draw();};
 $("timelineZoom").onchange=()=>{beats=Number($("timelineZoom").value);start=Math.floor(start/S.tick(beats))*S.tick(beats);draw();};
 $("timelineOctave").onchange=()=>{auto=$("timelineOctave").value==="auto";if(!auto)base=Number($("timelineOctave").value);draw();};
 $("timelineGrid").onchange=()=>{grid=Number($("timelineGrid").value);draw();};
 function position(e){const pt=canvas.createSVGPoint();pt.x=e.clientX;pt.y=e.clientY;return pt.matrixTransform(canvas.getScreenCTM().inverse());}
 function draw(){cache=info();start=clampPage(start,cache.end);const end=start+S.tick(beats),es=T.eventWindow(cache.melody,start,end);if(auto){let lo=60,hi=71;if(es.length){lo=127;hi=0;for(const e of es){lo=Math.min(lo,e.midi);hi=Math.max(hi,e.midi);}}base=Math.floor(lo/12)*12;N=Math.min(128-base,Math.max(12,Math.ceil((hi-base+1)/12)*12));}else N=Math.min(12,128-base);ROW=Math.max(9,Math.min(19,Math.floor(300/N)));HARM=TOP+N*ROW+26;HEIGHT=HARM+52;const width=LEFT+beats*PX,x=t=>LEFT+(t-start)/S.TPB*PX,y=n=>TOP+(base+N-1-n)*ROW;
  canvas.replaceChildren();canvas.setAttribute("viewBox","0 0 "+width+" "+HEIGHT);canvas.setAttribute("width",width);canvas.setAttribute("height",HEIGHT);
  $("timelineRange").textContent=fmt(start)+"–"+fmt(end);$("timelinePitchRange").textContent=name(base)+" – "+name(Math.min(127,base+N-1));$("timelineBack").disabled=start===0;$("timelineNext").disabled=end>cache.end;$("timelineUndo").disabled=$("progUndo").disabled;
  el("rect",{x:0,y:0,width,height:HEIGHT,rx:8,fill:"#101a25"});
  for(let i=0;i<N;i++){const n=base+N-1-i,yy=TOP+i*ROW,black=[1,3,6,8,10].includes(n%12),g=el("g");el("rect",{x:0,y:yy,width,height:ROW,fill:black?"#13202c":"#1a2835",stroke:"#293b49","stroke-width":.5},null,g);label(LEFT-5,yy+Math.min(ROW-2,13),name(n),{"text-anchor":"end","font-size":9},g);}
  el("rect",{x:LEFT,y:HARM,width:width-LEFT,height:44,fill:"#1c2b38"});label(5,HARM+25,"AC",{"font-size":10,fill:"#94a3b8"});
  for(let t=start;t<=end;t+=grid){const xx=x(t),strong=t%S.TPB===0;el("line",{x1:xx,x2:xx,y1:TOP,y2:HARM+44,stroke:strong?"#607583":"#344756","stroke-width":strong?1.1:.6});if(strong)label(xx+3,17,fmt(t),{"font-size":11});}
  label(5,HARM-8,"HARMONIA",{"font-size":10,fill:"#a9b7c6"});
  if(cache.end<end){const xx=x(Math.max(start,cache.end));el("rect",{x:xx,y:TOP,width:width-xx,height:N*ROW,fill:"#101a25",opacity:.4});el("line",{x1:xx,x2:xx,y1:TOP,y2:HARM+44,stroke:"#94a3b8","stroke-dasharray":"4 4"});}
  let off=0;
  for(const e of es){if(e.midi<base||e.midi>=base+N){off++;continue;}const xx=x(Math.max(start,e.start)),right=x(Math.min(end,e.start+e.duration)),g=el("g",{"aria-label":"Nota "+name(e.midi)+" início "+fmt(e.start)+" duração "+fmt(e.duration),"data-component":"timeline.note."+e.start});
   el("rect",{x:xx+1,y:y(e.midi)+1,width:Math.max(1,right-xx-2),height:ROW-2,rx:3,fill:"#148579",stroke:"#5eead4","stroke-width":.6},null,g);if(right-xx>20)label(xx+4,y(e.midi)+Math.min(ROW-2,13),name(e.midi),{fill:"#fff","font-size":10},g);hit(g,()=>openNote(e.start,e.midi,e));}
  const first=S.spanAt(cache.ss,start);if(first)for(let i=first.index;i<cache.ss.length&&cache.ss[i].start<end;i++){const sp=cache.ss[i],xx=x(Math.max(start,sp.start)),right=x(Math.min(end,sp.end)),g=el("g",{"aria-label":sp.chord.label+" início "+fmt(sp.start)+" duração "+fmt(sp.end-sp.start),"data-component":"timeline.chord."+i});
   el("rect",{x:xx+1,y:HARM+1,width:Math.max(1,right-xx-2),height:42,rx:4,fill:i===cache.selected?"#334b83":sp.chord.notes.length?"#29375d":"#23323f",stroke:i===playIndex?"#fbbf24":i===cache.selected?"#a5b4fc":"#52627f","stroke-width":i===playIndex?2:1},null,g);if(right-xx>19)label(xx+Math.min(6,(right-xx)/4),HARM+18,sp.chord.label,{fill:"#eef3ff","font-size":12},g);if(right-xx>37)label(xx+6,HARM+33,fmt(sp.end-sp.start)+" t",{"font-size":9},g);
   hit(g,e=>{const t=e?.type==="click"?T.quantize(start+(position(e).x-LEFT)/PX*S.TPB,grid):sp.start;window.harmonySongSelect(i);if(sp.chord.notes.length)openChord(sp.start,sp);else openChord(Math.max(sp.start,t));});}
  if(cache.end<end){const xx=x(Math.max(cache.end,start));if(width-xx>26)label(xx+5,HARM+26,"+ acorde",{fill:"#a5b4fc","font-size":12});}
  $("timelineHelp").textContent=off?off+" nota(s) fora da oitava visível. Ajuste a oitava para editá-las.":"Toque na grade para inserir; toque em um bloco para editar. Deslize horizontalmente quando necessário.";
 }
 canvas.addEventListener("click",e=>{if(document.body.classList.contains("inspecting"))return;const pt=position(e);if(pt.x<LEFT||pt.x>=LEFT+beats*PX)return;const t=T.quantize(start+(pt.x-LEFT)/PX*S.TPB,grid);
  if(pt.y>=TOP&&pt.y<TOP+N*ROW){const midi=base+N-1-Math.floor((pt.y-TOP)/ROW);if(midi<=127)openNote(t,midi);else status("Nota fora do intervalo MIDI.");}
  else if(pt.y>=HARM&&pt.y<HARM+44)openChord(t);
 });
 // Retain viewport and drafts while other song panels update. Choose an occupied octave on first import/initial load.
 window.harmonyTimelineChanged=()=>{const p=info(),first=p.melody[0]?.midi??null;if(first!==null&&first!==lastPitch){if(auto&&(lastPitch===null||!cache?.melody.length))base=Math.floor(first/12)*12;lastPitch=first;}if(first===null)lastPitch=null;draw();};
 window.harmonyTimelinePlayback=i=>{playIndex=i;if(cache&&i>=0){const sp=cache.ss[i];if(sp&&(sp.start<start||sp.start>=start+S.tick(beats))){start=Math.floor(sp.start/S.tick(beats))*S.tick(beats);}}if(cache)draw();};
 window.harmonyTimelineChanged();
})();
