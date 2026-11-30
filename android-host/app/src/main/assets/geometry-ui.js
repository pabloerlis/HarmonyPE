"use strict";
(function(){
 const G=HarmonyGeometry,R=Reharm,$=id=>document.getElementById(id),ns="http://www.w3.org/2000/svg";
 const C={fg:"#e2e8f0",muted:"#94a3b8",line:"#475569",active:"#2dd4bf",accent:"#fbbf24",fill:"#172235"};
 const modes={
 chromatic:["Círculo cromático","Cada passo angular equivale a um semitom. O polígono representa as classes de altura do acorde, sem oitavas."],
 fifths:["Círculo de quintas","Cada passo angular equivale a sete semitons. O anel externo contém tríades maiores; o interno, suas relativas menores. Toque para ouvir e carregar."],
 tonnetz:["Tonnetz","Arestas: quintas e terças maiores/menores. Triângulos representam tríades maiores ou menores. Toque no centro de uma tríade para explorar."],
 intervals:["Vetor intervalar","Conta todos os pares distintos de classes de altura nas seis classes intervalares. Independente de oitava e transposição."],
 fourier:["Fourier harmônico","Módulo normalizado da DFT da presença de classes de altura (k=1…6). Não é espectro acústico nem uma medida de consonância."],
 plr:["Transformações PLR","P (paralela), L (troca de sensível) e R (relativa) conservam duas classes de altura. Escolha uma tríade maior/menor e um destino para encontrar um caminho mínimo em número de operações."],
 sets:["Conjuntos e simetrias","Representante canônico lexicográfico da órbita T/I, complemento cromático, simetrias e conjuntos Z-relacionados (mesmo vetor intervalar, outra classe T/I)."],
 phases:["Fases de Fourier","Seis planos complexos independentes: raio = magnitude normalizada, ângulo = fase da DFT com expoente negativo. A fase é indefinida quando a magnitude é zero."],
 distance:["Vizinhança por condução de vozes","Alternativas de mesma quantidade de classes distintas (até seis), ordenadas pela soma mínima de deslocamentos circulares em semitons. Não considera oitavas, duplicações, função ou melodia."]
 };
 const s=$("geometryGraph"),view=$("geometryView");let sound=true;
 try{sound=localStorage.getItem("harmony.geometrySound")!=="off";const saved=localStorage.getItem("harmony.geometryView");if(Object.hasOwn(modes,saved))view.value=saved;}catch(_){}
 function svg(tag,attrs={},text){const n=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));if(text!==undefined)n.textContent=text;return n;}
 const add=(tag,attrs,text,parent=s)=>{const n=svg(tag,attrs,text);parent.append(n);return n;};
 const text=(x,y,t,opts={},parent=s)=>add("text",{x,y,"text-anchor":"middle",fill:C.fg,"font-size":12,...opts},t,parent);
 const line=(a,b,opts={},parent=s)=>add("line",{x1:a[0],y1:a[1],x2:b[0],y2:b[1],stroke:C.line,"stroke-width":1.2,...opts},undefined,parent);
 const point=(i,r,cx=180,cy=165)=>[cx+r*Math.sin(i*Math.PI/6),cy-r*Math.cos(i*Math.PI/6)];
 const equal=(a,b)=>a.length===b.length&&a.every((x,i)=>x===b[i]);
 function activate(c){window.HarmonyProgressionAudio.load(c);if(sound)window.HarmonyGeometryAudio.play(c.notes);}
 function node(x,y,label,active,fn,id,r=16){const g=add("g",{transform:"translate("+x+" "+y+")",role:"button",tabindex:0,"aria-label":label,"aria-pressed":active,"data-component":id,class:"geo-node"});add("circle",{r,fill:active?"#134e4a":C.fill,stroke:active?C.active:C.line,"stroke-width":active?2.5:1},undefined,g);text(0,4,label,{"font-size":r<14?9:11,"font-weight":active?700:500},g);g.addEventListener("click",fn);g.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();fn();}});return g;}
 function polygon(p){add("circle",{cx:180,cy:165,r:115,fill:"none",stroke:C.line});if(p.length>1){const pts=p.map(n=>point(n,115).join(",")).join(" ");add(p.length>2?"polygon":"polyline",{points:pts,fill:p.length>2?"#2dd4bf22":"none",stroke:C.active,"stroke-width":2});}
  for(let n=0;n<12;n++){const [x,y]=point(n,115),[tx,ty]=point(n,139);add("circle",{cx:x,cy:y,r:p.includes(n)?7:3,fill:p.includes(n)?C.active:C.line});text(tx,ty+4,R.names[n],{fill:p.includes(n)?C.active:C.muted});}
  text(180,169,p.length+" classes",{fill:C.muted});}
 function fifths(p){for(const r of [72,122])add("circle",{cx:180,cy:165,r,fill:"none",stroke:C.line,"stroke-dasharray":"3 4"});
  G.fifths.forEach((n,i)=>{for(const [r,q,root] of [[122,"",n],[72,"m",G.mod(n+9)]]){const c=R.chord(root,q),[x,y]=point(i,r);node(x,y,c.label,equal(p,G.pcs(c.notes)),()=>activate(c),"geometry.fifths."+root+"."+q,17);}});
  text(180,160,"QUINTAS",{fill:C.muted,"font-size":11});text(180,176,"maior / menor",{fill:C.muted,"font-size":10});}
 function tonnetz(p){const origin=Number($("tonic").value),xy=(x,y)=>[35+52*x+26*y,42+45*y];
  for(let y=0;y<4;y++)for(let x=0;x<5;x++){const here=xy(x,y);for(const [dx,dy] of [[1,0],[0,1],[-1,1]])if(x+dx>=0&&x+dx<5&&y+dy<4)line(here,xy(x+dx,y+dy));}
  for(let y=0;y<3;y++)for(let x=0;x<4;x++){const r=G.tonnetz(x,y,origin),triads=[{c:R.chord(r,""),v:[[x,y],[x+1,y],[x,y+1]]},{c:R.chord(G.tonnetz(x,y+1,origin),"m"),v:[[x+1,y],[x,y+1],[x+1,y+1]]}];
   for(const {c,v} of triads){const pts=v.map(([i,j])=>xy(i,j)),active=equal(p,G.pcs(c.notes));if(active)add("polygon",{points:pts.map(a=>a.join(",")).join(" "),fill:"#2dd4bf33",stroke:C.active});const [cx,cy]=[pts.reduce((z,a)=>z+a[0],0)/3,pts.reduce((z,a)=>z+a[1],0)/3];node(cx,cy,c.label,active,()=>activate(c),"geometry.tonnetz."+x+"."+y+"."+c.quality,12);}
  }
  for(let y=0;y<4;y++)for(let x=0;x<5;x++){const [cx,cy]=xy(x,y),n=G.tonnetz(x,y,origin);if(cx>347)continue;add("circle",{cx,cy,r:7,fill:p.includes(n)?C.active:C.line});text(cx,cy-11,R.names[n],{fill:p.includes(n)?C.active:C.muted,"font-size":11});}
  text(180,290,"Tríades: centros · notas: vértices",{fill:C.muted,"font-size":11});}
 function bars(values,labels,max,fmt){const left=29,base=255,h=180,step=50;
  for(let i=0;i<=4;i++){let y=base-h*i/4;line([left,y],[337,y],{"stroke-dasharray":"3 5"});text(left-4,y+4,fmt(max*i/4),{"text-anchor":"end","font-size":9,fill:C.muted});}
  values.forEach((v,i)=>{let x=left+step*i+12,bh=h*v/max;add("rect",{x,y:base-bh,width:34,height:bh,rx:3,fill:C.active});text(x+17,base-bh-8,fmt(v),{"font-size":11});text(x+17,base+20,labels[i],{"font-size":11,fill:C.muted});});}
 function distance(p){const candidates=G.neighbors(p,R.qualities,10);if(!candidates.length){text(180,150,p.length>6?"Selecione até seis classes":"Selecione um acorde com alternativas",{fill:C.muted});return;}
  const max=Math.max(...candidates.map(c=>c.distance),1),cx=180,cy=165;
  add("circle",{cx,cy,r:58,fill:"none",stroke:C.line,"stroke-dasharray":"3 4"});add("circle",{cx,cy,r:116,fill:"none",stroke:C.line,"stroke-dasharray":"3 4"});
  text(cx,cy-3,"ATUAL",{"font-size":12,fill:C.active});text(cx,cy+14,p.map(n=>R.names[n]).join(" "),{"font-size":10,fill:C.muted});
  candidates.forEach((c,i)=>{const angle=i*Math.PI*2/candidates.length,r=79+43*c.distance/max,x=cx+r*Math.sin(angle),y=cy-r*Math.cos(angle);line([cx,cy],[x,y],{stroke:C.line});const chord=R.chord(c.root,c.quality);node(x,y,chord.label+" · "+c.distance,false,()=>activate(chord),"geometry.distance."+i,22);});
  text(cx,319,"Número = custo mínimo em semitons",{fill:C.muted,"font-size":11});}
 function triadChord(c){return R.chord(c.root,c.minor?"m":"");}
 function plrGraph(p){
  const c=G.identifyTriad(p);if(!c){text(180,142,"Selecione uma tríade maior ou menor",{fill:C.muted});text(180,164,"Exemplo: C, E, G",{fill:C.muted});node(180,214,"C",false,()=>activate(R.chord(0,"")),"geometry.plr.example",24);return;}
  const center=[180,142],target=$("geometryTarget").value.split(":"),dest=G.triad(Number(target[0]),target[1]==="1");
  for(const [i,op] of ["P","L","R"].entries()){const next=G.plr(c,op),a=i*2*Math.PI/3-Math.PI/2,x=180+95*Math.cos(a),y=142+95*Math.sin(a),ch=triadChord(next);
   line(center,[x,y],{stroke:C.active,"stroke-width":2});text((x+180)/2,(y+142)/2-5,op+" · "+G.distance(c.notes,next.notes),{fill:C.accent,"font-size":10});node(x,y,ch.label,false,()=>activate(ch),"geometry.plr."+op,25);
  }
  node(180,142,triadChord(c).label,true,()=>{if(sound)window.HarmonyGeometryAudio.play(c.notes);},"geometry.plr.current",30);
  const path=G.plrPath(c,dest);text(180,235,"Caminho mínimo → "+triadChord(dest).label,{fill:C.muted,"font-size":11});
  if(!path.length){text(180,260,"Já está no destino",{fill:C.active});return;}
  const chain=[{chord:c,op:""},...path],step=Math.min(52,320/(chain.length-1)),start=180-step*(chain.length-1)/2;
  chain.forEach((o,i)=>{const x=start+i*step,ch=triadChord(o.chord);if(i){line([x-step+12,278],[x-12,278]);text(x-step/2,269,o.op,{"font-size":9,fill:C.accent});}node(x,278,ch.label,i===0,()=>activate(ch),"geometry.plr.path."+i,14);});
  text(180,316,path.length+" operação(ões) · toque em um acorde",{fill:C.muted,"font-size":10});
 }
 function setGraph(p){if(!p.length){text(180,150,"Selecione notas no piano",{fill:C.muted});return;}
  const info=G.setInfo(p),z=G.zPartners(p),labels=["Atual","Canônico","Complemento"],sets=[p,info.canonical,info.complement];
  sets.forEach((a,i)=>{const cx=64+i*116,cy=75,r=40;text(cx,17,labels[i],{"font-size":11});add("circle",{cx,cy,r,fill:"none",stroke:C.line});if(a.length>1)add(a.length>2?"polygon":"polyline",{points:a.map(n=>point(n,r,cx,cy).join(",")).join(" "),fill:a.length>2?"#2dd4bf22":"none",stroke:C.active});for(let n=0;n<12;n++){const [x,y]=point(n,r,cx,cy);add("circle",{cx:x,cy:y,r:a.includes(n)?4:2,fill:a.includes(n)?C.active:C.line});}text(cx,132,a.length+" classes",{"font-size":10,fill:C.muted});});
  text(180,155,"Canônico: ["+info.canonical.join(", ")+"]",{"font-size":12});text(180,176,"Órbita T/I: "+info.orbitSize+" formas distintas",{"font-size":11});
  text(180,197,"Simetrias T: "+info.transpositions.map(n=>"T"+n).join(" "),{"font-size":10,fill:C.muted});
  text(180,215,"Simetrias I: "+(info.inversions.map(n=>"I"+n).join(" ")||"nenhuma"),{"font-size":10,fill:C.muted});
  text(180,239,"Classes Z-relacionadas: "+z.length,{"font-size":12,fill:C.active});
  if(!z.length){text(180,260,p.length<4||p.length>8?"Busca disponível entre 4 e 8 classes":"Nenhuma outra classe com o mesmo vetor",{"font-size":10,fill:C.muted});return;}
  z.slice(0,4).forEach((a,i)=>{const x=180,y=260+i*17;const g=add("g",{role:"button",tabindex:0,"aria-label":"Ouvir conjunto "+a.join(", "),"data-component":"geometry.sets.z."+i});add("rect",{x:52,y:y-12,width:256,height:16,rx:4,fill:C.fill,stroke:C.line},undefined,g);text(x,y,"["+a.join(", ")+"]",{"font-size":10},g);const fn=()=>activate({notes:a.map(n=>60+n)});g.addEventListener("click",fn);g.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();fn();}});});
 }
 function phaseGraph(p){G.fourier(p).forEach((v,i)=>{const cx=64+(i%3)*116,cy=74+Math.floor(i/3)*151,r=43;
  text(cx,cy-r-9,"k"+v.k,{"font-weight":700,fill:C.active});add("circle",{cx,cy,r,fill:"none",stroke:C.line});line([cx-r,cy],[cx+r,cy]);line([cx,cy-r],[cx,cy+r]);add("circle",{cx,cy,r:2,fill:C.muted});
  if(v.phase!==null){const x=cx+r*v.magnitude*Math.cos(v.phase),y=cy-r*v.magnitude*Math.sin(v.phase);line([cx,cy],[x,y],{stroke:C.active,"stroke-width":2});add("circle",{cx:x,cy:y,r:4,fill:C.accent});}
  text(cx,cy+r+16,"|F| "+v.magnitude.toFixed(3),{"font-size":10});text(cx,cy+r+31,v.phase===null?"fase —":(v.phase*180/Math.PI).toFixed(1)+"°",{"font-size":10,fill:C.muted});});}
 function draw(){const current=window.HarmonyProgressionAudio.selection(),p=G.pcs(current.notes),mode=view.value;
  s.replaceChildren();$("geometryTitle").textContent=modes[mode][0];$("geometryDescription").textContent=modes[mode][1];s.setAttribute("aria-label",modes[mode][0]);$("geometryChord").textContent=$("chord").textContent+" · "+p.length+" classes";
  $("geometryTargetRow").hidden=mode!=="plr";if(mode==="plr")plrGraph(p);else if(mode==="sets")setGraph(p);else if(mode==="phases")phaseGraph(p);else if(mode==="chromatic")polygon(p);else if(mode==="fifths")fifths(p);else if(mode==="tonnetz")tonnetz(p);else if(mode==="intervals"){const v=G.intervals(p);bars(v,["IC1","IC2","IC3","IC4","IC5","IC6"],Math.max(4,Math.ceil(Math.max(...v)/4)*4),x=>String(x));}else if(mode==="fourier")bars(G.fourier(p).map(x=>x.magnitude),["k1","k2","k3","k4","k5","k6"],1,x=>x.toFixed(2));else distance(p);
 }
 // Each mathematical view shares the existing piano selection, without modifying the progression.
 function syncSound(){const b=$("geometrySound");b.setAttribute("aria-pressed",String(sound));b.setAttribute("aria-label",sound?"Silenciar gráficos":"Ativar som dos gráficos");b.title=b.getAttribute("aria-label");$("geometrySoundCross").classList.toggle("sound-hidden",sound);$("geometrySoundWaves").classList.toggle("sound-hidden",!sound);}
 $("geometrySound").onclick=()=>{sound=!sound;if(!sound)window.HarmonyGeometryAudio.stop();try{localStorage.setItem("harmony.geometrySound",sound?"on":"off");}catch(_){}syncSound();};
 view.onchange=()=>{try{localStorage.setItem("harmony.geometryView",view.value);}catch(_){}draw();};
 for(let r=0;r<12;r++)for(const minor of [false,true]){const opt=document.createElement("option");opt.value=r+":"+Number(minor);opt.textContent=R.names[r]+(minor?"m":"");$("geometryTarget").append(opt);}
 $("geometryTarget").onchange=draw;
 $("tonic").addEventListener("change",draw);
 window.harmonyGeometryRender=draw;syncSound();draw();
})();
