"use strict";
(function(root){
 const MAX=12,clip=n=>Math.round(Math.max(0,Math.min(1,n))*10000)/10000;
 function clean(input){
  if(!Array.isArray(input))return [];
  return input.filter(p=>p&&typeof p.x==="number"&&typeof p.y==="number"&&Number.isFinite(p.x)&&Number.isFinite(p.y)&&p.x>=0&&p.x<=1&&p.y>=0&&p.y<=1).slice(0,MAX).map(p=>({x:clip(p.x),y:clip(p.y),note:String(p.note??"").slice(0,180)}));
 }
 function point(rect,x,y){
  if(!rect||![rect.left,rect.top,rect.width,rect.height,x,y].every(Number.isFinite)||rect.width<=0||rect.height<=0||x<rect.left||x>rect.left+rect.width||y<rect.top||y>rect.top+rect.height)return null;
  return {x:clip((x-rect.left)/rect.width),y:clip((y-rect.top)/rect.height),note:""};
 }
 function add(items,rect,x,y){const list=clean(items),p=point(rect,x,y);if(p&&list.length<MAX)list.push(p);return list;}
 function edit(items,i,note){return clean(items).map((p,j)=>j===i?{...p,note:String(note??"").slice(0,180)}:p);}
 function finishSession(original,preview,accepted){return clean(accepted===true?preview:original);}
 const api={MAX,clean,point,add,edit,finishSession};
 if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.AnnotationModel=api;
})(typeof globalThis!=="undefined"?globalThis:this);
