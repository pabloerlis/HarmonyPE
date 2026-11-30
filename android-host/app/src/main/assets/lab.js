"use strict";
const names=["C","C♯","D","E♭","E","F","F♯","G","A♭","A","B♭","B"];
const templates=[["",[0,4,7]],["m",[0,3,7]],["dim",[0,3,6]],["aug",[0,4,8]],["7",[0,4,7,10]],["maj7",[0,4,7,11]],["m7",[0,3,7,10]],["m7♭5",[0,3,6,10]],["dim7",[0,3,6,9]],["sus2",[0,2,7]],["sus4",[0,5,7]],["maj9",[0,2,4,7,11]],["9",[0,2,4,7,10]],["m9",[0,2,3,7,10]]];
let start=48, selection=new Set([48,55,59,62,64]), context;
const el=id=>document.getElementById(id);
const name=n=>names[n%12]+(Math.floor(n/12)-1);
const pcs=()=>[...new Set([...selection].map(n=>n%12))].sort((a,b)=>a-b);
function key(n,kind,left){
 const b=document.createElement("button");b.type="button";b.className=kind+(selection.has(n)?" selected":"");b.textContent=kind==="white"?name(n):names[n%12];b.setAttribute("aria-label",name(n));b.setAttribute("aria-pressed",selection.has(n));b.dataset.component="piano.note."+n;
 if(left!==undefined)b.style.left=left+"%";
 b.addEventListener("click",()=>{selection.has(n)?selection.delete(n):selection.add(n);render()});return b;
}
function render(){
 const list=[...selection].sort((a,b)=>a-b),p=pcs();
 const found=[];for(let r=0;r<12;r++)for(const [suffix,intervals] of templates)if(p.length===intervals.length&&intervals.every(i=>p.includes((i+r)%12)))found.push(names[r]+suffix+(list[0]%12!==r?"/"+names[list[0]%12]:""));
 el("chord").textContent=found.join(" · ")||(p.length?"Conjunto de "+p.length+" classes":"Selecione notas");
 el("notes").textContent=list.map(name).join(" · ")||"Nenhuma nota";
 el("bass").textContent=list.length?"Baixo: "+name(list[0]):"Baixo: —";
 el("range").textContent=name(start)+" – "+name(start+23);
 el("prev").disabled=start<=0;el("next").disabled=start>=96;
 const piano=el("piano");piano.replaceChildren();
 for(let o=0;o<2;o++)for(const n of [0,2,4,5,7,9,11])piano.append(key(start+o*12+n,"white"));
 for(let o=0;o<2;o++)for(const [n,x] of [[1,1],[3,2],[6,4],[8,5],[10,6]])piano.append(key(start+o*12+n,"black",(o*7+x)*100/14));
 draw(p);
}
const ns="http://www.w3.org/2000/svg";
function svg(tag,attrs,text){const e=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);if(text)e.textContent=text;return e}
function point(n,r){const a=n*Math.PI/6;return [150+r*Math.sin(a),135-r*Math.cos(a)]}
function draw(p){const s=el("polygon");s.replaceChildren(svg("circle",{cx:150,cy:135,r:95,fill:"none",stroke:"#64748b"}));if(p.length>1)s.append(svg(p.length===2?"polyline":"polygon",{points:p.map(n=>point(n,95).join(",")).join(" "),fill:p.length===2?"none":"#0d948844",stroke:"#2dd4bf","stroke-width":3}));for(let n=0;n<12;n++){const [x,y]=point(n,95),[lx,ly]=point(n,117);s.append(svg("circle",{cx:x,cy:y,r:p.includes(n)?6:3,fill:p.includes(n)?"#2dd4bf":"#64748b"}),svg("text",{x:lx,y:ly+4,"text-anchor":"middle",fill:p.includes(n)?"#2dd4bf":"#e5e7eb","font-size":12},names[n]));}}
el("prev").onclick=()=>{start=Math.max(0,start-12);render()};el("next").onclick=()=>{start=Math.min(96,start+12);render()};
el("clear").onclick=()=>{selection.clear();render()};el("example").onclick=()=>{start=48;selection=new Set([48,55,59,62,64]);render()};
el("listen").onclick=async()=>{if(!selection.size)return;try{context ||= new (window.AudioContext||window.webkitAudioContext)();await context.resume();const now=context.currentTime;for(const n of selection){const o=context.createOscillator(),g=context.createGain();o.type="triangle";o.frequency.value=440*2**((n-69)/12);g.gain.setValueAtTime(0,now);g.gain.linearRampToValueAtTime(.22/Math.sqrt(selection.size),now+.02);g.gain.exponentialRampToValueAtTime(.001,now+1.2);o.connect(g).connect(context.destination);o.start(now);o.stop(now+1.25);}}catch(e){el("bass").textContent+=" · Áudio indisponível";}};
render();
