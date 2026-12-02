"use strict";
(function(root){
 const naturals=[0,2,4,5,7,9,11],letters=["C","D","E","F","G","A","B"];
 const spellings=[[0,""],[0,"♯"],[1,""],[2,"♭"],[2,""],[3,""],[3,"♯"],[4,""],[5,"♭"],[5,""],[6,"♭"],[6,""]];
 const figures=[[2880,1,1],[1920,1,0],[1440,2,1],[960,2,0],[720,4,1],[480,4,0],[360,8,1],[240,8,0],[180,16,1],[120,16,0],[90,32,1],[60,32,0],[30,64,0]];
 function spell(midi){const [step,acc]=spellings[midi%12],oct=Math.floor(midi/12)-1;return {step:oct*7+step,acc,name:letters[step]+acc+oct};}
 function midi(step){const oct=Math.floor(step/7),pc=naturals[(step%7+7)%7];return (oct+1)*12+pc;}
 function staff(m){return m>=60?"G":"F";}
 function split(start,duration,bar){const out=[];let t=start,end=start+duration;while(t<end){const room=Math.min(end-t,bar-t%bar);const f=figures.find(x=>x[0]<=room);const d=f?f[0]:room;out.push({start:t,duration:d,den:f?.[1]||0,dot:f?.[2]||0});t+=d;}return out;}
 function visibleParts(start,duration,bar,from,to){const a=Math.floor(from/bar)*bar;let t=Math.max(start,a);return split(t,Math.max(0,Math.min(start+duration,to)-t),bar).filter(f=>f.start+f.duration>from).map(f=>({...f,tieIn:f.start>start,tieOut:f.start+f.duration<start+duration}));}
 function meter(s){const [n,d]=s.split("/").map(Number);return [n,d,n*480*4/d];}
 function snap(t,from,to,step=120){return Math.max(from,Math.min(to-step,from+Math.round((t-from)/step)*step));}
 const api={spell,midi,staff,split,visibleParts,meter,snap};if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.HarmonyScore=api;
})(typeof globalThis!=="undefined"?globalThis:this);
