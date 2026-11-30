"use strict";
const names=["C","C♯","D","E♭","E","F","F♯","G","A♭","A","B♭","B"];
const templates=[["",[0,4,7]],["m",[0,3,7]],["dim",[0,3,6]],["aug",[0,4,8]],["7",[0,4,7,10]],["maj7",[0,4,7,11]],["m7",[0,3,7,10]],["m7♭5",[0,3,6,10]],["dim7",[0,3,6,9]],["sus2",[0,2,7]],["sus4",[0,5,7]],["maj9",[0,2,4,7,11]],["9",[0,2,4,7,10]],["m9",[0,2,3,7,10]]];
let start=48, selection=new Set([48,55,59,62,64]);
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
 window.harmonyGeometryRender?.();
}
const ns="http://www.w3.org/2000/svg";
function svg(tag,attrs,text){const e=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);if(text)e.textContent=text;return e}
let activeMap=null;
const audio=ChordAudio.createChordAudio(()=>new (window.AudioContext||window.webkitAudioContext)());
let mapSound=true;
try{mapSound=localStorage.getItem("harmony.mapSound")!=="off";}catch(_){}
function syncMapSound(){
 const button=el("mapSound"),label=mapSound?"Silenciar som do mapa":"Ativar som do mapa";
 button.setAttribute("aria-pressed",String(mapSound));button.setAttribute("aria-label",label);button.title=label;
 el("soundWaves").classList.toggle("sound-hidden",!mapSound);
 el("soundCross").classList.toggle("sound-hidden",mapSound);
}
el("mapSound").onclick=()=>{
 mapSound=!mapSound;if(!mapSound)audio.stop("map");
 try{localStorage.setItem("harmony.mapSound",mapSound?"on":"off");}catch(_){}
 syncMapSound();
};
syncMapSound();
function playChord(source){
 audio.play(selection,source).catch(()=>{el(source==="map"?"mapDetail":"bass").textContent+=" · Áudio indisponível";});
}
document.addEventListener("visibilitychange",()=>{if(document.hidden)audio.stop();});

for(let k=0;k<12;k++){const o=document.createElement("option");o.value=k;o.textContent=HarmonyMap.keys[k];el("tonic").append(o);}
for(const id of ["tonic","mode","structure","expansion"])el(id).onchange=()=>{activeMap=null;draw(pcs());};
const mapPoint=(i,r)=>{const a=i*2*Math.PI/7;return [200+r*Math.sin(a),210-r*Math.cos(a)]};
const colors={field:"#2dd4bf",dominant:"#fbbf24",sub:"#c084fc",borrow:"#60a5fa"};
function draw(p){
 const s=el("polygon"),family=el("expansion").value;
 const m=HarmonyMap.makeMap(Number(el("tonic").value),el("mode").value,el("structure").value==="seventh",family);
 const group=[...m.core,...m.inner,...m.outer],radius={field:73,dominant:122,sub:174,borrow:174};
 const same=c=>p.length===c.pcs.length&&p.every((n,i)=>n===c.pcs[i]);
 s.replaceChildren();
 for(const [r,col] of [[73,colors.field],[122,colors.dominant],[174,family==="prep"?colors.sub:colors.borrow]]){
  if(r===122&&family==="borrow")continue;
  s.append(svg("circle",{cx:200,cy:210,r,fill:"none",stroke:col,"stroke-opacity":.28,"stroke-width":1.2,"stroke-dasharray":r===73?"none":"4 5"}));
 }
 for(const c of [...m.inner,...m.outer]){
  const [x,y]=mapPoint(c.degree,radius[c.family]),[a,b]=mapPoint(c.degree,73);
  s.append(svg("line",{x1:x,y1:y,x2:a,y2:b,stroke:colors[c.family],"stroke-opacity":.45,"stroke-width":1.4,"stroke-dasharray":c.family==="borrow"?"4 4":"none"}));
 }
 s.append(svg("text",{x:200,y:205,"text-anchor":"middle","font-size":23,fill:"#f1f5f9","font-weight":700},m.tonic),svg("text",{x:200,y:224,"text-anchor":"middle","font-size":11,fill:"#94a3b8"},m.mode==="major"?"MAIOR":"MENOR"));
 for(const c of group){
  const [x,y]=mapPoint(c.degree,radius[c.family]),col=colors[c.family],matched=same(c);
  const width=c.family==="field"?57:67;
  const g=svg("g",{transform:"translate("+x+" "+y+")",role:"button",tabindex:0,"aria-label":c.label+" "+c.relation,"aria-pressed":matched,"data-component":"map."+c.family+"."+c.degree,class:"chord-node"});
  g.append(svg("rect",{x:-width/2,y:-18,width,height:36,rx:9,fill:matched?"#334155":"#172235",stroke:col,"stroke-width":matched?3:1.3}),
   svg("text",{x:0,y:-1,"text-anchor":"middle",fill:"#f8fafc","font-size":13,"font-weight":700},c.label),
   svg("text",{x:0,y:12,"text-anchor":"middle",fill:col,"font-size":9.5},c.family==="borrow"?"Paralelo":c.relation));
  const activate=()=>{activeMap=c;selection=new Set(c.intervals.map(n=>start+c.root+n));if(mapSound)playChord("map");render();};
  g.addEventListener("click",activate);g.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();activate();}});
  s.append(g);
 }
 const legend=el("mapLegend");legend.replaceChildren();
 for(const [key,label] of family==="prep"?[["field","Campo harmônico"],["dominant","V7 externos"],["sub","SubV7"]]:[["field","Campo harmônico"],["borrow","Empréstimos do modo paralelo"]]){
  const item=document.createElement("span"),dot=document.createElement("i");dot.className="legend-"+key;item.append(dot,document.createTextNode(label));legend.append(item);
 }
 const selected=activeMap&&same(activeMap)?activeMap:group.find(same);
 el("mapDetail").textContent=selected?selected.label+" · "+selected.relation+(selected.family==="dominant"||selected.family==="sub"?" → "+m.core[selected.degree].label:selected.family==="borrow"?" · empréstimo do modo paralelo":" · diatônico"):"Selecione um acorde no mapa para carregar suas notas no piano.";
}
el("prev").onclick=()=>{start=Math.max(0,start-12);render()};el("next").onclick=()=>{start=Math.min(96,start+12);render()};
el("clear").onclick=()=>{selection.clear();render()};el("example").onclick=()=>{start=48;selection=new Set([48,55,59,62,64]);render()};
el("listen").onclick=()=>playChord("manual");
render();

// Read-only, allowlisted musical snapshot; no credentials or arbitrary page content.
window.harmonyFeedbackContext=()=>({
 midi:[...selection].sort((a,b)=>a-b), chord:el("chord").textContent,
 tonic:HarmonyMap.keys[Number(el("tonic").value)], mode:el("mode").value,
 structure:el("structure").value, expansion:el("expansion").value,
 mapSound, pianoStart:start, selectedMap:activeMap?{label:activeMap.label,family:activeMap.family,degree:activeMap.degree}:null
});

window.HarmonyProgressionAudio={selection:()=>({notes:[...selection],preferred:activeMap}),load:c=>{selection=new Set(c.notes);activeMap=null;if(c.notes.length)start=Math.max(0,Math.min(96,Math.floor(Math.min(...c.notes)/12)*12));render();},play:(ns,duration,melody)=>audio.play(ns,"progression",duration,melody).catch(()=>false),stop:()=>audio.stop("progression")};
window.HarmonyGeometryAudio={play:ns=>audio.play(ns,"geometry").catch(()=>false),stop:()=>audio.stop("geometry")};
const baseFeedbackContext=window.harmonyFeedbackContext;
window.harmonyFeedbackContext=()=>({...baseFeedbackContext(),progression:window.harmonyProgressionContext?.()||null});
