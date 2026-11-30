"use strict";
(function(root){
 const specs={scale:{min:70,max:140,step:5,initial:100},x:{min:-40,max:40,step:2,initial:0},y:{min:-40,max:40,step:2,initial:0},opacity:{min:30,max:100,step:5,initial:100}};
 const validId=id=>typeof id==="string"&&/^[A-Za-z0-9.-]{1,100}$/.test(id);
 const defaults=()=>Object.fromEntries(Object.entries(specs).map(([k,s])=>[k,s.initial]));
 function normalize(p){
  const out=defaults();
  for(const [k,s] of Object.entries(specs)){
   const n=p?.[k];if(typeof n==="number"&&Number.isFinite(n))out[k]=Math.max(s.min,Math.min(s.max,Math.round(n/s.step)*s.step));
  }return out;
 }
 function cleanMap(input){
  const out=Object.create(null);
  if(!input||typeof input!=="object"||Array.isArray(input))return out;
  for(const [id,p] of Object.entries(input).slice(0,150))if(validId(id))out[id]=normalize(p);
  return out;
 }
 const equal=(a,b)=>Object.keys(specs).every(k=>normalize(a)[k]===normalize(b)[k]);
 function set(map,id,p){if(!validId(id))throw Error("Componente inválido");const next=cleanMap(map);const val=normalize(p);if(equal(val,defaults()))delete next[id];else {if(!Object.hasOwn(next,id)&&Object.keys(next).length>=150)throw Error("Limite de ajustes locais atingido.");next[id]=val;}return next;}
 function rules(id,p){
  if(!validId(id))throw Error("Componente inválido");
  const q=normalize(p),sel='[data-component="'+id+'"]',decl=[];
  if(q.scale!==100)decl.push("scale:"+q.scale/100);
  if(q.x!==0||q.y!==0)decl.push("translate:"+q.x+"px "+q.y+"px");
  if(q.opacity!==100)decl.push("opacity:"+q.opacity/100);
  if(!decl.length)return [];
  if(q.scale!==100||q.x!==0||q.y!==0)decl.push("transform-origin:center","transform-box:fill-box");
  return [sel+"{"+decl.join(";")+"}"];
 }
 const api={specs,validId,defaults,normalize,cleanMap,equal,set,rules};
 if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.VisualModel=api;
})(typeof globalThis!=="undefined"?globalThis:this);
