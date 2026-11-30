"use strict";
(function(root){
 const R=typeof module!=="undefined"&&module.exports?require("./reharm-engine.js"):root.Reharm;
 const TPB=480, tick=n=>Math.round(n*TPB), beat=n=>n/TPB, mod=n=>(n%12+12)%12;
 function spans(seq){let start=0;return seq.map((c,index)=>{const end=start+tick(R.normalizeBeats(c.beats)),s={index,start,end,chord:c};start=end;return s;});}
 function total(seq){return seq.reduce((s,c)=>s+tick(R.normalizeBeats(c.beats)),0);}
 function pitch(s){if(/^\d+$/.test(s)){const n=Number(s);if(n<=127)return n;}const m=/^([A-Ga-g])([#♯b♭]?)(-?\d+)$/.exec(s);if(!m)throw Error("Nota inválida: "+s);const n=12*(Number(m[3])+1)+({C:0,D:2,E:4,F:5,G:7,A:9,B:11}[m[1].toUpperCase()])+("#♯".includes(m[2])&&m[2]?1:"b♭".includes(m[2])&&m[2]?-1:0);if(n<0||n>127)throw Error("Nota fora de MIDI: "+s);return n;}
 function normalize(events,end=Infinity){if(!Array.isArray(events))throw Error("Melodia inválida.");const out=events.map(e=>{if(!Number.isSafeInteger(e.start)||e.start<0||!Number.isSafeInteger(e.duration)||e.duration<=0||!Number.isInteger(e.midi)||e.midi<0||e.midi>127||e.start+e.duration>end)throw Error("Evento fora da duração da música ou inválido.");return {start:e.start,duration:e.duration,midi:e.midi};}).sort((a,b)=>a.start-b.start);
 for(let i=1;i<out.length;i++)if(out[i].start<out[i-1].start+out[i-1].duration)throw Error("A melodia deve ser monofônica, sem notas sobrepostas.");return out;}
 function parse(text,end){const rows=text.split(/\r?\n/).map(s=>s.trim()).filter(s=>s&&!s.startsWith("#"));return normalize(rows.map((s,i)=>{const parts=s.split(/\s+/);if(parts.length!==3)throw Error("Linha "+(i+1)+": use início duração nota.");const [a,b,n]=parts;const x=Number(a.replace(",",".")),y=Number(b.replace(",","."));if(!Number.isFinite(x)||!Number.isFinite(y)||x<0||y<=0)throw Error("Tempo inválido na linha "+(i+1));return {start:tick(x),duration:tick(y),midi:pitch(n)};}),end);}
 function serialize(es){return es.map(e=>[Number(beat(e.start).toFixed(6)),Number(beat(e.duration).toFixed(6)),e.midi].join(" ")).join("\n");}
 function legacy(seq){return spans(seq).filter(s=>Number.isInteger(s.chord.melody)).map(s=>({start:s.start,duration:s.end-s.start,midi:60+s.chord.melody}));}
 function overlap(es,start,end){const out=[];let lo=0,hi=es.length;while(lo<hi){const m=(lo+hi)>>1;if(es[m].start+es[m].duration<=start)lo=m+1;else hi=m;}for(let i=lo;i<es.length&&es[i].start<end;i++){const e=es[i],a=Math.max(start,e.start),b=Math.min(end,e.start+e.duration);if(b>a)out.push({start:a-start,duration:b-a,midi:e.midi});}return out;}
 function coverage(notes,events){const p=R.pcs(notes);let total=0,matched=0;for(const e of events){total+=e.duration;if(p.includes(mod(e.midi)))matched+=e.duration;}return {total,matched,ratio:total?matched/total:null};}
 function split(beats){const n=R.normalizeBeats(beats);for(const x of [1,.5,2,3,4,6])if(x<n&&R.beatValues.includes(n-x))return [x,n-x];return null;}
 function score(a,span,events){const c=span.chord,es=overlap(events,span.start,span.end);if(a.kind!=="before")return coverage(a.chord.notes,es);
 const parts=split(c.beats);if(!parts)return null;const boundary=span.start+tick(parts[0]),first=coverage(a.chord.notes,overlap(events,span.start,boundary)),second=coverage(c.notes,overlap(events,boundary,span.end));return {matched:first.matched+second.matched,total:first.total+second.total,ratio:first.total+second.total?(first.matched+second.matched)/(first.total+second.total):null,parts};}
 function affinity(a,b){if(!a||!b)return null;const x=R.pcs(a.notes),y=R.pcs(b.notes);const union=new Set([...x,...y]).size;return union?x.filter(n=>y.includes(n)).length/union:0;}
 // Contextual rules are hypotheses, not a universal consonance or style model.
 const roleLabels={chord:"Nota do acorde",passing:"Passagem provável",neighbor:"Bordadura provável",suspension:"Suspensão provável",anticipation:"Antecipação provável",outside:"Nota externa não explicada",unknown:"Sem harmonia"};
 const roleCosts={chord:0,passing:.15,neighbor:.15,suspension:.25,anticipation:.2,outside:1};
 function spanAt(ss,t){let lo=0,hi=ss.length;while(lo<hi){const m=(lo+hi)>>1;if(ss[m].end<=t)lo=m+1;else hi=m;}return ss[lo]&&ss[lo].start<=t?ss[lo]:null;}
 function firstOverlap(es,t){let lo=0,hi=es.length;while(lo<hi){const m=(lo+hi)>>1;if(es[m].start+es[m].duration<=t)lo=m+1;else hi=m;}return lo;}
 function contextual(ss,events,span,lookup=t=>spanAt(ss,t)){
  const has=(sp,e)=>!!sp?.chord.notes.length&&R.pcs(sp.chord.notes).includes(mod(e.midi));
  const step=(a,b)=>Math.abs(a.midi-b.midi)>=1&&Math.abs(a.midi-b.midi)<=2;
  const touches=(a,b)=>!!a&&!!b&&a.start+a.duration===b.start;
  const out=[];let total=0,weighted=0,cost=0,matched=0;
  for(let i=firstOverlap(events,span.start);i<events.length&&events[i].start<span.end;i++){
   const e=events[i],prev=events[i-1],next=events[i+1],start=Math.max(e.start,span.start),end=Math.min(e.start+e.duration,span.end),duration=end-start;
   if(duration<=0)continue;let role="outside";
   const before=lookup(span.start-1),after=lookup(span.end),prevSupported=prev&&has(lookup(prev.start),prev),nextSupported=next&&has(lookup(next.start),next);
   if(!span.chord.notes.length)role="unknown";
   else if(has(span,e))role="chord";
   else if(e.start<span.start&&has(before,e)&&touches(e,next)&&next.start<span.end&&next.start>=span.start&&e.midi-next.midi>=1&&e.midi-next.midi<=2&&has(span,next))role="suspension";
   else if(e.start>=span.start&&e.duration<=TPB&&has(after,e)&&e.start+e.duration>=span.end&&(e.start+e.duration>span.end||touches(e,next)&&next.midi===e.midi&&next.start===span.end))role="anticipation";
   else if(e.duration<=TPB&&touches(prev,e)&&touches(e,next)&&prevSupported&&nextSupported&&step(prev,e)&&step(e,next)){
    const d1=e.midi-prev.midi,d2=next.midi-e.midi;if(d1*d2>0)role="passing";else if(prev.midi===next.midi)role="neighbor";
   }
   // Quarter-note pulse is a proxy only; do not assume bar accents without meter.
   const weight=duration*(e.start>=span.start&&e.start%TPB===0?1.5:1);
   if(role!=="unknown"){total+=duration;weighted+=weight;cost+=weight*roleCosts[role];if(role==="chord")matched+=duration;}
   out.push({start,duration,midi:e.midi,role,weight});
  }
  return {events:out,total,matched,weighted,cost,ratio:weighted?1-cost/weighted:null,raw:total?matched/total:null};
 }
 function contextualCandidate(a,span,events,ss){
  const parts=a.kind==="before"?split(span.chord.beats):null;if(a.kind==="before"&&!parts)return null;
  const replacements=parts?[{...span,end:span.start+tick(parts[0]),chord:a.chord},{...span,start:span.start+tick(parts[0])}]:[{...span,chord:a.chord}];
  const lookup=t=>replacements.find(s=>s.start<=t&&t<s.end)||spanAt(ss,t);
  const analyses=replacements.map(s=>contextual(ss,events,s,lookup)),weighted=analyses.reduce((n,s)=>n+s.weighted,0),cost=analyses.reduce((n,s)=>n+s.cost,0);
  return {ratio:weighted?1-cost/weighted:null,weighted,cost,events:analyses.flatMap(s=>s.events)};
 }
 function rank(seq,span,events,tonic,mode){const ss=spans(seq),c=span.chord,prev=seq[span.index-1],next=seq[span.index+1],es=overlap(events,span.start,span.end),out=R.suggestions(c,tonic,mode,null).filter(a=>a.kind!=="before"||split(c.beats)),seen=new Set(out.filter(a=>a.kind==="replace").map(a=>R.pcs(a.chord.notes).join()));
 // Full chromatic vocabulary, not just the selected key. Keep nearby/observed melodic candidates.
 if(es.length)for(let r=0;r<12;r++)for(const q of Object.keys(R.qualities)){const ch=R.chord(r,q),key=R.pcs(ch.notes).join();if(seen.has(key)||key===R.pcs(c.notes).join())continue;const cov=coverage(ch.notes,es),common=R.pcs(ch.notes).filter(n=>R.pcs(c.notes).includes(n)).length;if(c.notes.length&&common<1)continue;seen.add(key);out.push({type:"Alternativa cromática",kind:"replace",chord:ch,why:c.notes.length?"Acorde do vocabulário cromático com nota(s) em comum; confira função e resolução.":"Candidato para harmonização inicial da melodia; confira função e resolução.",common});}
 return out.map(a=>{const fit=score(a,span,events),neighbors=a.kind==="before"?[affinity(prev,a.chord),affinity(a.chord,c),affinity(c,next)]:[affinity(prev,a.chord),affinity(a.chord,next)],valid=neighbors.filter(x=>x!==null),context=valid.length?valid.reduce((s,n)=>s+n,0)/valid.length:0;return {...a,fit,context,melodic:contextualCandidate(a,span,events,ss)};}).sort((a,b)=>(b.melodic?.ratio??-1)-(a.melodic?.ratio??-1)||b.context-a.context||b.common-a.common||(b.fit?.ratio??-1)-(a.fit?.ratio??-1));}
 function windowRange(length,index,size=24){const start=Math.floor(Math.max(0,Math.min(Math.max(0,length-1),index))/size)*size;return {start,end:Math.min(length,start+size)};}
 const api={TPB,tick,beat,spans,total,pitch,normalize,parse,serialize,legacy,overlap,coverage,split,score,rank,windowRange,roleLabels,roleCosts,spanAt,contextual,contextualCandidate};
 if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.HarmonySong=api;
})(typeof globalThis!=="undefined"?globalThis:this);
