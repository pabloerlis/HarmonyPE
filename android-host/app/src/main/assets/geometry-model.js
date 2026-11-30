"use strict";
(function(root){
 const mod=n=>(n%12+12)%12;
 const pcs=ns=>[...new Set(ns.filter(Number.isInteger).map(mod))].sort((a,b)=>a-b);
 const circular=(a,b)=>Math.min(mod(a-b),mod(b-a));
 const fifths=Array.from({length:12},(_,i)=>mod(7*i));
 function intervals(ns){const p=pcs(ns),v=[0,0,0,0,0,0];for(let i=0;i<p.length;i++)for(let j=i+1;j<p.length;j++)v[circular(p[i],p[j])-1]++;return v;}
 function fourier(ns){const p=pcs(ns);return Array.from({length:6},(_,i)=>{const k=i+1;let re=0,im=0;for(const n of p){const t=-2*Math.PI*k*n/12;re+=Math.cos(t);im+=Math.sin(t);}return {k,magnitude:p.length?Math.hypot(re,im)/p.length:0,phase:Math.hypot(re,im)>1e-9?Math.atan2(im,re):null};});}
 function tonnetz(x,y,origin=0){return mod(origin+7*x+4*y);}
 // Exact assignment cost in octave-equivalent, unordered pitch-class space.
 // Distinct pitch classes only, equal cardinality, up to six notes.
 function distance(a,b){a=pcs(a);b=pcs(b);if(a.length!==b.length||a.length===0||a.length>6)return null;
  const memo=new Map();function solve(i,mask){if(i===a.length)return 0;if(memo.has(mask))return memo.get(mask);let best=Infinity;for(let j=0;j<b.length;j++)if(!(mask&(1<<j)))best=Math.min(best,circular(a[i],b[j])+solve(i+1,mask|(1<<j)));memo.set(mask,best);return best;}
  return solve(0,0);
 }
 function neighbors(ns,qualities,limit=10){const p=pcs(ns);if(!p.length||p.length>6)return [];const seen=new Set(),out=[];
  for(let r=0;r<12;r++)for(const [q,iv] of Object.entries(qualities)){const notes=iv.map(n=>48+r+n),target=pcs(notes);if(target.length!==p.length)continue;const d=distance(p,target),key=target.join(",");if(d===0||seen.has(key))continue;seen.add(key);out.push({root:r,quality:q,notes,distance:d,common:target.filter(n=>p.includes(n)).length});}
  return out.sort((a,b)=>a.distance-b.distance||b.common-a.common||a.root-b.root||a.quality.localeCompare(b.quality)).slice(0,limit);
 }
 // P, L, R are involutions on the 24 major/minor triads.
 function triad(r,minor=false){return {root:mod(r),minor:!!minor,notes:[0,minor?3:4,7].map(n=>48+mod(r)+n)};}
 function identifyTriad(ns){const p=pcs(ns);if(p.length!==3)return null;for(let r=0;r<12;r++)for(const m of [false,true]){const c=triad(r,m);if(p.join()===pcs(c.notes).join())return c;}return null;}
 function plr(c,op){if(!c||!["P","L","R"].includes(op))return null;const d=op==="P"?0:op==="L"?(c.minor?-4:4):(c.minor?3:-3);return triad(c.root+d,!c.minor);}
 const triadKey=c=>c.root+":"+Number(c.minor);
 function plrPath(from,to){if(!from||!to)return null;const q=[{c:from,steps:[]}],seen=new Set([triadKey(from)]);
  for(let i=0;i<q.length;i++){const {c,steps}=q[i];if(triadKey(c)===triadKey(to))return steps;for(const op of ["P","L","R"]){const next=plr(c,op),key=triadKey(next);if(seen.has(key))continue;seen.add(key);q.push({c:next,steps:[...steps,{op,chord:next}]});}}return null;
 }
 function transform(ns,t=0,invert=false){return pcs(ns.map(n=>(invert?-n:n)+t));}
 const cmp=(a,b)=>{for(let i=0;i<a.length;i++)if(a[i]!==b[i])return a[i]-b[i];return 0;};
 // Canonical representative by numeric lexicographic order of the full T/I orbit.
 // Explicitly not a claim to reproduce Forte or Rahn prime-form conventions.
 function canonical(ns){const p=pcs(ns),orbit=[];for(const inv of [false,true])for(let t=0;t<12;t++)orbit.push(transform(p,t,inv));return orbit.sort(cmp)[0];}
 function setInfo(ns){const p=pcs(ns),key=canonical(p).join(),transpositions=[],inversions=[],forms=new Set();
  for(let t=0;t<12;t++){const a=transform(p,t),b=transform(p,t,true);forms.add(a.join());forms.add(b.join());if(a.join()===p.join())transpositions.push(t);if(b.join()===p.join())inversions.push(t);}
  return {p,key,canonical:canonical(p),orbitSize:forms.size,transpositions,inversions,complement:Array.from({length:12},(_,i)=>i).filter(n=>!p.includes(n))};
 }
 let catalog;
 function zPartners(ns){const p=pcs(ns);if(p.length<4||p.length>8)return [];if(!catalog){catalog=new Map();const seen=new Set();
  for(let mask=0;mask<4096;mask++){const a=Array.from({length:12},(_,i)=>i).filter(i=>mask&(1<<i));if(a.length<4||a.length>8)continue;const c=canonical(a),key=c.join();if(seen.has(key))continue;seen.add(key);const k=a.length+":"+intervals(c).join();if(!catalog.has(k))catalog.set(k,[]);catalog.get(k).push(c);}
 }
 const key=canonical(p).join();return (catalog.get(p.length+":"+intervals(p).join())||[]).filter(c=>c.join()!==key).map(c=>c.slice());
 }
 // On the MIDI line, sorted matching minimizes total absolute movement.
 function midi(ns){return ns.filter(n=>Number.isInteger(n)&&n>=0&&n<=127).slice().sort((a,b)=>a-b);}
 function registerMatch(a,b){a=midi(a);b=midi(b);if(!a.length||a.length!==b.length)return null;const moves=a.map((from,i)=>({from,to:b[i],delta:b[i]-from}));return {moves,cost:moves.reduce((s,m)=>s+Math.abs(m.delta),0)};}
 function jaccard(a,b){a=pcs(a);b=pcs(b);const union=new Set([...a,...b]).size;return union?1-a.filter(n=>b.includes(n)).length/union:0;}
 function metric(a,b,kind){if(kind==="register")return registerMatch(a,b)?.cost??null;if(kind==="jaccard")return jaccard(a,b);return distance(a,b);}
 function matrix(seq,kind){return seq.map(a=>seq.map(b=>metric(a.notes,b.notes,kind)));}
 function trajectory(seq,k){if(!Number.isInteger(k)||k<1||k>6)return [];return seq.map(c=>{const v=fourier(c.notes)[k-1];return {x:v.phase===null?0:v.magnitude*Math.cos(v.phase),y:v.phase===null?0:v.magnitude*Math.sin(v.phase)};});}
 // Cube Dance: 24 major/minor triads and four distinct augmented sets.
 const cubeNodes=Array.from({length:28},(_,id)=>{const quality=id<24?(id%2?"m":""):"aug",root=id<24?Math.floor(id/2):id-24;
 return {id,root,quality,notes:(quality==="aug"?[0,4,8]:quality==="m"?[0,3,7]:[0,4,7]).map(n=>48+root+n)};});
 const cubeEdges=[];for(let i=0;i<28;i++)for(let j=i+1;j<28;j++)if(distance(cubeNodes[i].notes,cubeNodes[j].notes)===1)cubeEdges.push([i,j]);
 const cubeIdentify=ns=>cubeNodes.find(c=>pcs(c.notes).join()===pcs(ns).join())?.id??null;
 function cubePath(from,to){if(!cubeNodes[from]||!cubeNodes[to]||!Number.isInteger(from)||!Number.isInteger(to))return null;
 const queue=[[from]],seen=new Set([from]);for(let i=0;i<queue.length;i++){const path=queue[i],last=path[path.length-1];if(last===to)return path;for(const [a,b] of cubeEdges){const next=a===last?b:b===last?a:null;if(next===null||seen.has(next))continue;seen.add(next);queue.push([...path,next]);}}return null;}
 // Z4 x Z3 is isomorphic to Z12 under p=3u+4v (mod 12).
 const torusNodes=Array.from({length:12},(_,i)=>{const u=i%4,v=Math.floor(i/4);return {u,v,pc:mod(3*u+4*v)};});
 const torusIndex=(u,v)=>((v%3+3)%3)*4+((u%4+4)%4);
 const torusEdges=torusNodes.flatMap(({u,v},i)=>[[1,0,3],[0,1,4],[1,1,7]].map(([du,dv,interval])=>({from:i,to:torusIndex(u+du,v+dv),du,dv,interval})));
 function torusPoint(u,v,rotation=0,tilt=35){const a=2*Math.PI*u/4+rotation*Math.PI/180,b=2*Math.PI*v/3,t=tilt*Math.PI/180,R=91,r=36;const x=(R+r*Math.cos(b))*Math.cos(a),y=(R+r*Math.cos(b))*Math.sin(a),z=r*Math.sin(b);return {x,y:y*Math.sin(t)-z*Math.cos(t),depth:y*Math.cos(t)+z*Math.sin(t)};}
 const api={mod,pcs,circular,fifths,intervals,fourier,tonnetz,distance,neighbors,triad,identifyTriad,plr,plrPath,transform,canonical,setInfo,zPartners,midi,registerMatch,jaccard,metric,matrix,trajectory,cubeNodes,cubeEdges,cubeIdentify,cubePath,torusNodes,torusEdges,torusIndex,torusPoint};
 if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.HarmonyGeometry=api;
})(typeof globalThis!=="undefined"?globalThis:this);
