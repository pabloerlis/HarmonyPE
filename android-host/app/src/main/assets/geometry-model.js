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
 const api={mod,pcs,circular,fifths,intervals,fourier,tonnetz,distance,neighbors};
 if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.HarmonyGeometry=api;
})(typeof globalThis!=="undefined"?globalThis:this);
