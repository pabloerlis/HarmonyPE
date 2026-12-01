"use strict";
(function(root){
 const node=typeof module!=="undefined"&&module.exports,R=node?require("./reharm-engine.js"):root.Reharm,S=node?require("./song-model.js"):root.HarmonySong,G=node?require("./geometry-model.js"):root.HarmonyGeometry;
 const Style=node?require("./style-model.js"):root.HarmonyStyle;
 const mod=n=>(n%12+12)%12;
 // Krumhansl-Kessler profiles, C-relative.
 const profiles={major:[6.35,2.23,3.48,2.33,4.38,4.09,2.52,5.19,2.39,3.66,2.29,2.88],minor:[6.33,2.68,3.52,5.38,2.60,3.53,2.54,4.75,3.98,2.69,3.34,3.17]};
 const keys=Object.entries(profiles).flatMap(([mode,p])=>Array.from({length:12},(_,root)=>({root,mode,label:R.names[root]+(mode==="minor"?"m":""),profile:Array.from({length:12},(_,i)=>p[mod(i-root)])})));
 function correlation(a,b){const am=a.reduce((s,x)=>s+x,0)/a.length,bm=b.reduce((s,x)=>s+x,0)/b.length;let xy=0,xx=0,yy=0;for(let i=0;i<a.length;i++){const x=a[i]-am,y=b[i]-bm;xy+=x*y;xx+=x*x;yy+=y*y;}return xx&&yy?xy/Math.sqrt(xx*yy):null;}
 function histogram(ss,events,start,end){const m=Array(12).fill(0),h=Array(12).fill(0);for(const e of S.overlap(events,start,end))m[mod(e.midi)]+=e.duration;
  const first=S.spanAt(ss,start);if(first)for(let i=first.index;i<ss.length&&ss[i].start<end;i++){const sp=ss[i],p=R.pcs(sp.chord.notes),d=Math.min(end,sp.end)-Math.max(start,sp.start);if(d>0&&p.length)for(const n of p)h[n]+=d/p.length;}
  const mt=m.reduce((a,b)=>a+b,0),ht=h.reduce((a,b)=>a+b,0),mix=mt&&ht ? .65 : mt ? 1 : 0;
  return {values:m.map((n,i)=>(mt?mix*n/mt:0)+(ht?(1-mix)*h[i]/ht:0)),evidence:Math.max(mt,ht)};
 }
 function detect(hist){if(hist.evidence<2*S.TPB||hist.values.filter(v=>v>1e-9).length<3)return null;
  const ranked=keys.map(k=>({root:k.root,mode:k.mode,label:k.label,score:correlation(hist.values,k.profile)})).filter(k=>k.score!==null).sort((a,b)=>b.score-a.score||a.root-b.root||a.mode.localeCompare(b.mode));
  if(!ranked.length)return null;return {...ranked[0],margin:ranked[0].score-ranked[1].score,second:ranked[1].label};
 }
 function localKey(ss,events,sp,beats=8){const mid=(sp.start+sp.end)/2,half=S.tick(beats)/2,start=Math.max(0,Math.floor(mid-half)),end=Math.min(ss[ss.length-1]?.end||0,Math.ceil(mid+half));return detect(histogram(ss,events,start,end));}
 function scale(k){return k?new Set((k.mode==="minor"?[0,2,3,5,7,8,10]:[0,2,4,5,7,9,11]).map(n=>mod(n+k.root))):null;}
 const defaults={melody:5,continuity:3,tonal:2,fidelity:2,density:1};
 function weights(w={}){return Object.fromEntries(Object.entries(defaults).map(([k,v])=>[k,Number.isFinite(w[k])?Math.max(0,Math.min(10,w[k])):v]));}
 const vocab=Array.from({length:12},(_,r)=>["","m","dim","aug","maj7","m7","7","m7♭5","dim7","sus2","sus4","maj9","9","m9"].map(q=>R.chord(r,q))).flat();
 const signature=c=>c.notes.slice().sort((a,b)=>a-b).join(",");
 function unary(c,sp,events,ss,k,w){const p=R.pcs(c.notes),fit=S.contextualCandidate({kind:"replace",chord:c},sp,events,ss),mel=S.overlap(events,sp.start,sp.end),has=mel.length>0;
  const melodic=has?(fit?.ratio==null?1:1-fit.ratio):0;
  const sc=scale(k),tonal=sc&&p.length?p.filter(n=>!sc.has(n)).length/p.length:0;
  const fidelity=sp.chord.notes.length?G.jaccard(c.notes,sp.chord.notes):0;
  const density=Math.max(0,p.length-3)/9;
  const duration=(sp.end-sp.start)/S.TPB;
  return duration*(w.melody*melodic+w.tonal*tonal+w.fidelity*fidelity+w.density*density);
 }
 function pair(a,b,w){if(!a.notes.length||!b.notes.length)return 0;const p=R.pcs(a.notes),q=R.pcs(b.notes),d=G.distance(p,q),motion=d===null?G.jaccard(p,q):d/(6*p.length);
  const bass=G.circular(Math.min(...a.notes),Math.min(...b.notes))/6;
  // Penalize unresolved dominant sevenths weakly, allow V and tritone-substitute resolutions.
  const resolution=a.quality==="7"&&Number.isInteger(a.root)&&Number.isInteger(b.root)&&![0,5,11].includes(mod(b.root-a.root)) ? .15 : 0;
  return w.continuity*(.75*motion+.25*bass+resolution);
 }
 function pool(sp,events,ss,k,w,limit=12,style=null){const original={...sp.chord},seen=new Set([signature(original)]),out=[{chord:original,cost:unary(original,sp,events,ss,k,w)+Style.unary(original,sp,k,style)}];
  if(!S.overlap(events,sp.start,sp.end).length)return out;
  const candidates=[];
  for(const c of (style?.extensions&&style.strength>0?vocab.concat(Style.candidates(R)):vocab)){const key=signature(c);if(seen.has(key))continue;seen.add(key);const chord={...c,beats:original.beats};candidates.push({chord,cost:unary(chord,sp,events,ss,k,w)+Style.unary(chord,sp,k,style)});}
  candidates.sort((a,b)=>a.cost-b.cost||a.chord.notes.length-b.chord.notes.length||a.chord.label.localeCompare(b.chord.label));
  return out.concat(candidates.slice(0,limit-1));
 }
 // Exact shortest path on the retained candidate lattice. Contextual unary costs
 // use the input neighbors frozen; final contextual analysis is recomputed on output.
 function* optimize(seq,events,options={}){
  if(!seq.length||!events.length)throw Error("Carregue uma música com melodia antes de otimizar.");
  const w=weights(options.weights),ss=S.spans(seq),style=options.style||null,limit=style?.strength>0?24:12,pools=[],backs=[];
  const range=options.range||[0,ss.length-1];if(!Array.isArray(range)||range.length!==2||!range.every(Number.isInteger)||range[0]<0||range[1]<range[0]||range[1]>=ss.length)throw Error("Seleção de acordes inválida.");
  const edge=(a,b)=>pair(a,b,w)+Style.pair(a,b,style);let prev=[],baseline=0,originalPrev=null;
  for(let i=0;i<ss.length;i++){
   const sp=ss[i],k=localKey(ss,events,sp),row=i>=range[0]&&i<=range[1]?pool(sp,events,ss,k,w,limit,style):[{chord:sp.chord,cost:unary(sp.chord,sp,events,ss,k,w)+Style.unary(sp.chord,sp,k,style)}],cost=[],back=[];
   baseline+=row[0].cost+(originalPrev?edge(originalPrev,row[0].chord):0);originalPrev=row[0].chord;
   for(let j=0;j<row.length;j++){let best=Infinity,bestIndex=0;if(!i)best=0;else for(let l=0;l<prev.length;l++){const v=prev[l]+edge(pools[i-1][l].chord,row[j].chord);if(v<best){best=v;bestIndex=l;}}cost[j]=best+row[j].cost;back[j]=bestIndex;}
   pools.push(row);backs.push(back);prev=cost;if(i%8===7)yield {done:i+1,total:ss.length};
  }
  let j=prev.reduce((best,v,i)=>v<prev[best]?i:best,0),cost=prev[j];const result=Array(ss.length);
  for(let i=ss.length-1;i>=0;i--){result[i]=pools[i][j].chord;j=backs[i][j];}
  return {seq:result,range:[...range],cost,baseline,changed:result.filter((c,i)=>signature(c)!==signature(seq[i])).length,weights:w,before:summary(seq,events),after:summary(result,events)};
 }
 function summary(seq,events){const ss=S.spans(seq);let matched=0,total=0,cost=0,weighted=0,unknown=0;
  for(const sp of ss){const a=S.contextual(ss,events,sp);matched+=a.matched;total+=a.total;cost+=a.cost;weighted+=a.weighted;unknown+=a.events.filter(e=>e.role==="unknown").reduce((n,e)=>n+e.duration,0);}
  return {direct:total+unknown?matched/(total+unknown):null,contextual:weighted?1-cost/weighted:null,unharmonizedTicks:unknown};
 }
 const api={profiles,correlation,histogram,detect,localKey,weights,unary,pair,pool,optimize,summary,defaults};
 if(node)module.exports=api;else root.HarmonyOptimizer=api;
})(typeof globalThis!=="undefined"?globalThis:this);
