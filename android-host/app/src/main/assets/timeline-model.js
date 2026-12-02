"use strict";
(function(root){
 const node=typeof module!=="undefined"&&module.exports,R=node?require("./reharm-engine.js"):root.Reharm,S=node?require("./song-model.js"):root.HarmonySong;
 const nc=()=>({root:null,quality:null,label:"N.C.",notes:[],melody:null});
 const validTick=n=>Number.isSafeInteger(n)&&n>=0;
 function segments(c,length){const out=[];while(length>0){const d=Math.min(length,8*S.TPB);out.push({...c,notes:[...c.notes],beats:S.beat(d)});length-=d;}return out;}
 function extend(seq,end){if(!validTick(end))throw Error("Posição temporal inválida.");const total=S.total(seq);return end>total?[...seq,...segments(nc(),end-total)]:seq.slice();}
 // Write a chord only in [start,end); preserve every other time interval, splitting at boundaries.
 function writeChord(seq,start,duration,chord){if(!validTick(start)||!validTick(duration)||duration===0||duration>8*S.TPB||!validTick(start+duration)||!chord||!Array.isArray(chord.notes))throw Error("Intervalo harmônico inválido.");
 const end=start+duration,full=extend(seq,end),out=[];
 let inserted=false;
 for(const sp of S.spans(full)){
  if(sp.end<=start||sp.start>=end){out.push(sp.chord);continue;}
  if(sp.start<start)out.push(...segments(sp.chord,start-sp.start));
  if(!inserted){out.push(...segments(chord,duration));inserted=true;}
  if(sp.end>end)out.push(...segments(sp.chord,sp.end-end));
 }
 if(!inserted)throw Error("Não foi possível localizar o trecho.");
 return {seq:out,selected:S.spanAt(S.spans(out),start).index};
 }
 // Move atomically: clear only the original interval; keep length and all unaffected harmony.
 function chordMoveConflicts(seq,from,to,duration){return S.spans(seq).filter(sp=>sp.chord.notes.length&&sp.start!==from&&sp.end>to&&sp.start<to+duration);}
 function moveChord(seq,from,to,chord=null,duration=null,allowReplace=false){
  const source=S.spanAt(S.spans(seq),from);if(!source||source.start!==from||!source.chord.notes.length||!validTick(to))throw Error("Selecione novamente o acorde.");
  const d=duration??source.end-source.start;if(!validTick(d)||!d||d>8*S.TPB)throw Error("Duração inválida.");
  const c=chord||source.chord;
  if(!allowReplace&&chordMoveConflicts(seq,from,to,d).length)throw Error("A posição contém outro acorde.");
  const cleared=writeChord(seq,source.start,source.end-source.start,nc()).seq;
  return writeChord(cleared,to,d,c);
 }
 function writeNote(seq,events,previous,next){
  const copy=events.slice();if(previous){const i=copy.findIndex(e=>e.start===previous.start&&e.duration===previous.duration&&e.midi===previous.midi);if(i<0)throw Error("A nota mudou. Selecione novamente.");copy.splice(i,1);}
  if(next)copy.push(next);const normalized=S.normalize(copy);
  const end=normalized.reduce((max,e)=>Math.max(max,e.start+e.duration),0);
  return {seq:extend(seq,end),melody:normalized};
 }
 function quantize(t,step){if(!validTick(step)||!step||!Number.isFinite(t))throw Error("Grade inválida.");return Math.max(0,Math.floor(t/step)*step);}
 function eventWindow(events,start,end){const out=[];let lo=0,hi=events.length;while(lo<hi){const m=(lo+hi)>>1;if(events[m].start+events[m].duration<=start)lo=m+1;else hi=m;}for(let i=lo;i<events.length&&events[i].start<end;i++)out.push(events[i]);return out;}
 const api={nc,extend,writeChord,moveChord,chordMoveConflicts,writeNote,quantize,eventWindow};if(node)module.exports=api;else root.HarmonyTimeline=api;
})(typeof globalThis!=="undefined"?globalThis:this);
