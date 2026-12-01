"use strict";
(function(){
 const G=HarmonyGeometry,R=Reharm,$=id=>document.getElementById(id),ns="http://www.w3.org/2000/svg";
 const C={fg:"#e2e8f0",muted:"#94a3b8",line:"#475569",active:"#2dd4bf",accent:"#fbbf24",fill:"#172235"};
 const modes={
 tonal:["Trajetória tonal local","Estima a tonalidade em uma janela de até oito tempos centrada em cada acorde, pela correlação com 24 perfis de Krumhansl–Kessler. Verde: maior; roxo: menor; pontos cinza: evidência fraca. Não confirma modulações."],
 melodic:["Compatibilidade melódica contextual","Trechos da música comparados por cobertura direta e índice contextual heurístico. As notas de passagem, bordaduras, suspensões e antecipações prováveis têm penalidades reduzidas. Sem harmonia ou melodia: não avaliado. Toque no trecho para inspecionar."],
 timeline:["Linha do tempo musical","Acordes na sequência real e notas melódicas simultâneas. O eixo horizontal é o tempo em batidas; a altura das notas é MIDI. Toque em um acorde para selecionar o trecho."],
 chromatic:["Círculo cromático","Cada passo angular equivale a um semitom. O polígono representa as classes de altura do acorde, sem oitavas."],
 fifths:["Círculo de quintas","Cada passo angular equivale a sete semitons. O anel externo contém tríades maiores; o interno, suas relativas menores. Toque para ouvir e carregar."],
 tonnetz:["Tonnetz","Arestas: quintas e terças maiores/menores. Triângulos representam tríades maiores ou menores. Toque no centro de uma tríade para explorar."],
 intervals:["Vetor intervalar","Conta todos os pares distintos de classes de altura nas seis classes intervalares. Independente de oitava e transposição."],
 fourier:["Fourier harmônico","Módulo normalizado da DFT da presença de classes de altura (k=1…6). Não é espectro acústico nem uma medida de consonância."],
 plr:["Transformações PLR","P (paralela), L (troca de sensível) e R (relativa) conservam duas classes de altura. Escolha uma tríade maior/menor e um destino para encontrar um caminho mínimo em número de operações."],
 sets:["Conjuntos e simetrias","Representante canônico lexicográfico da órbita T/I, complemento cromático, simetrias e conjuntos Z-relacionados (mesmo vetor intervalar, outra classe T/I)."],
 phases:["Fases de Fourier","Seis planos complexos independentes: raio = magnitude normalizada, ângulo = fase da DFT com expoente negativo. A fase é indefinida quando a magnitude é zero."],
 cube:["Cube Dance","24 tríades maiores e menores e quatro aumentadas. Cada aresta representa o movimento de uma classe de altura em um semitom; o caminho mínimo minimiza o número de arestas. Toque em qualquer acorde."],
 torus:["Toro harmônico","Dois ciclos fechados: quatro terças menores e três terças maiores. As diagonais são quintas. Gire a projeção e toque nas notas para construir acordes; as linhas realçadas ligam classes selecionadas."],
 matrix:["Matriz de distâncias da progressão","Compare todos os pares da sequência. Células claras indicam maior distância relativa à escala exibida. Um traço indica métrica indisponível. Toque em uma célula para inspecionar o par."],
 trajectory:["Trajetória de Fourier","Cada ponto é o coeficiente complexo normalizado de um acorde; as setas/segmentos ligam posições consecutivas da progressão. Escolha k para analisar diferentes periodicidades."],
 register:["Condução de vozes por registro","Altura vertical = número MIDI. Atribuição por ordem de altura minimiza a soma dos deslocamentos absolutos entre acordes de mesma quantidade de notas; não é análise de identidade das vozes."],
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
 function activate(c){window.HarmonyProgressionAudio.load(c);if(sound){if(c.notes.length)window.HarmonyGeometryAudio.play(c.notes);else window.HarmonyGeometryAudio.stop();}}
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
 const progressionModes=new Set(["matrix","trajectory","register","timeline","melodic","tonal"]);
 function progression(){return window.harmonyGeometryProgressions?.()||{current:[],original:[]};}
 const S=HarmonySong;let windowStart=0;const W=16;
 function fullSeq(){return progression()[$("geometrySource").value]||[];}
 function getSeq(){return fullSeq().slice(windowStart,windowStart+W);}
 function preview(c){activate(c);}
 function clickable(g,fn){g.addEventListener("click",fn);g.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();fn();}});}
 function noSequence(){text(180,143,"Nenhuma progressão disponível",{fill:C.muted});text(180,164,"Adicione acordes no editor ou carregue o exemplo.",{"font-size":10,fill:C.muted});}
 function matrixGraph(seq){
  const kind=$("geometryMetric").value,mat=G.matrix(seq,kind),n=seq.length,size=Math.min(43,270/n),left=56,top=31,max=Math.max(kind==="jaccard"?1:0,...mat.flat().filter(Number.isFinite),1);
  const fmt=v=>v===null?"—":kind==="jaccard"?v.toFixed(2):String(v);
  for(let i=0;i<n;i++){text(left+(i+.5)*size,top-7,String(windowStart+i+1),{"font-size":Math.min(11,size*.65),fill:C.muted});text(left-8,top+(i+.5)*size+3,String(windowStart+i+1),{"text-anchor":"end","font-size":Math.min(11,size*.65),fill:C.muted});}
  for(let i=0;i<n;i++)for(let j=0;j<n;j++){const v=mat[i][j],x=left+j*size,y=top+i*size,g=add("g",{role:"button",tabindex:n<=12?0:-1,"aria-label":(i+1)+" "+seq[i].label+" para "+(j+1)+" "+seq[j].label+": "+fmt(v),"data-component":"geometry.matrix."+i+"."+j});
   add("rect",{x,y,width:size-1,height:size-1,rx:1,fill:v===null?C.fill:"rgb("+Math.round(20+90*v/max)+","+Math.round(43+160*v/max)+","+Math.round(55+130*v/max)+")",stroke:v===null?C.line:"none"},undefined,g);
   if(size>=24)text(x+size/2,y+size/2+4,fmt(v),{"font-size":kind==="jaccard"?9:11,fill:v!==null&&v/max>.65?"#071c22":C.fg},g);
   const title=svg("title",{},seq[i].label+" → "+seq[j].label+": "+fmt(v));g.append(title);
   clickable(g,()=>{$("geometryPairA").value=i;$("geometryPairB").value=j;inspectPair(seq);});
  }
  text(180,top+n*size+19,"Escala: 0 – "+fmt(max)+(kind==="jaccard"?" (Jaccard)":" semitons"),{"font-size":10,fill:C.muted});
 }
 function inspectPair(seq){const i=Number($("geometryPairA").value),j=Number($("geometryPairB").value),a=seq[i],b=seq[j];if(!a||!b)return;const v=G.metric(a.notes,b.notes,$("geometryMetric").value);$("geometryPairDetail").textContent=(i+1)+" · "+a.label+" → "+(j+1)+" · "+b.label+" | distância: "+(v===null?"indisponível":Number(v.toFixed(3)));}
 function trajectoryGraph(seq){const k=Number($("geometryK").value),data=G.trajectory(seq,k),cx=180,cy=156,r=122,pts=data.map(v=>[cx+r*v.x,cy-r*v.y]);
  for(const rr of [r/2,r])add("circle",{cx,cy,r:rr,fill:"none",stroke:C.line,"stroke-dasharray":rr===r?"none":"3 4"});line([cx-r,cy],[cx+r,cy]);line([cx,cy-r],[cx,cy+r]);text(cx+r+13,cy+4,"Re",{"font-size":10,fill:C.muted});text(cx,cy-r-8,"Im",{"font-size":10,fill:C.muted});
  for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i];line(a,b,{stroke:C.active,"stroke-width":2});const dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy);if(d>12){const x=a[0]+dx*.63,y=a[1]+dy*.63,ux=dx/d,uy=dy/d;add("polygon",{points:[[x+5*ux,y+5*uy],[x-4*ux-4*uy,y-4*uy+4*ux],[x-4*ux+4*uy,y-4*uy-4*ux]].map(p=>p.join(",")).join(" "),fill:C.accent});}}
  // Group coincident points rather than hiding earlier chord indices.
  const groups=[];pts.forEach((p,i)=>{const existing=groups.find(g=>Math.hypot(g.p[0]-p[0],g.p[1]-p[1])<1e-7);if(existing)existing.indices.push(i);else groups.push({p,indices:[i]});});
  for(const {p,indices} of groups){const label=indices.map(i=>i+1).join("/"),g=add("g",{role:"button",tabindex:0,"aria-label":indices.map(i=>seq[i].label).join(", "),"data-component":"geometry.trajectory."+indices[0]});add("circle",{cx:p[0],cy:p[1],r:8,fill:C.fill,stroke:C.accent,"stroke-width":2},undefined,g);text(p[0],p[1]-12,label,{"font-size":10,fill:C.fg},g);let next=0;clickable(g,()=>{const i=indices[next++%indices.length];preview(seq[i]);$("geometryPairDetail").textContent=(i+1)+" · "+seq[i].label;});}
  text(180,308,"k="+k+" · "+seq.length+" acordes · disco unitário",{"font-size":11,fill:C.muted});}
 function registerGraph(seq){const i=Number($("geometryPairA").value),j=Number($("geometryPairB").value),a=seq[i],b=seq[j];if(!a||!b)return;
  const aa=G.midi(a.notes),bb=G.midi(b.notes),m=G.registerMatch(aa,bb),lo=Math.min(...aa,...bb),hi=Math.max(...aa,...bb),span=Math.max(hi-lo,1),y=n=>259-(n-lo)*205/span;
  const note=n=>R.names[n%12]+(Math.floor(n/12)-1);
  text(79,24,(i+1)+" · "+a.label,{"font-size":12});text(281,24,(j+1)+" · "+b.label,{"font-size":12});
  if(m)for(const v of m.moves)line([99,y(v.from)],[261,y(v.to)],{stroke:v.delta===0?C.muted:C.active,"stroke-width":2});
  for(const [x,ns] of [[79,aa],[281,bb]])for(const n of ns){add("circle",{cx:x,cy:y(n),r:4,fill:C.active});text(x+(x<180?-9:9),y(n)+3,note(n),{"text-anchor":x<180?"end":"start","font-size":10});}
  text(180,291,m?"Custo: "+m.cost+" semitons":"Cardinalidades diferentes: sem atribuição",{"font-size":12,fill:C.accent});if(m)text(180,310,"Movimentos: "+m.moves.map(v=>(v.delta>0?"+":"")+v.delta).join(", "),{"font-size":10,fill:C.muted});
 }
 function syncPairs(seq){for(const id of ["geometryPairA","geometryPairB"]){const el=$(id),prev=el.value===""?NaN:Number(el.value);el.replaceChildren();seq.forEach((c,i)=>{const o=document.createElement("option");o.value=i;o.textContent=(windowStart+i+1)+" · "+c.label;el.append(o);});if(seq.length)el.value=String(Number.isInteger(prev)&&prev>=0&&prev<seq.length?prev:(id==="geometryPairB"?Math.min(1,seq.length-1):0));}}
 function cubeGraph(p){
  const current=G.cubeIdentify(p),target=Number($("geometryCubeTarget").value),path=current===null?null:G.cubePath(current,target),centers=[[90,83],[270,83],[270,238],[90,238]],coords=[];
  // Each of the four P/L hexatonic cycles is laid out as a hexagon. Augmented nodes bridge adjacent cycles.
  for(let group=0;group<4;group++){const [cx,cy]=centers[group];const order=[];for(let i=0;i<3;i++){const r=G.mod(group-4*i);order.push(2*r,2*r+1);}for(let j=0;j<6;j++){const theta=-Math.PI/2+j*Math.PI/3;coords[order[j]]=[cx+46*Math.cos(theta),cy+46*Math.sin(theta)];}add("circle",{cx,cy,r:65,fill:"none",stroke:C.line,"stroke-dasharray":"3 5"});text(cx,cy+3,"H"+(group+1),{fill:C.muted,"font-size":10});}
  for(let i=0;i<4;i++){const a=centers[i],b=centers[(i+1)%4];coords[24+i]=[(a[0]+b[0])/2,(a[1]+b[1])/2];}
  for(const [a,b] of G.cubeEdges){const on=path&&path.some((v,i)=>i>0&&((v===a&&path[i-1]===b)||(v===b&&path[i-1]===a)));line(coords[a],coords[b],{stroke:on?C.accent:C.line,"stroke-width":on?3:1,"stroke-opacity":on?1:.65});}
  for(const c of G.cubeNodes){const [x,y]=coords[c.id],label=R.names[c.root]+(c.quality==="aug"?"+":c.quality);const g=node(x,y,label,current===c.id,()=>activate({notes:c.notes}),"geometry.cube."+c.id,c.id>=24?16:14);if(c.id===target)g.firstChild.setAttribute("stroke",C.accent);if(c.id>=24)g.firstChild.setAttribute("fill",current===c.id?"#134e4a":"#3b2658");}
  text(180,315,path?"Caminho mínimo: "+(path.length-1)+" semitons unitários":"Selecione uma tríade maior, menor ou aumentada",{"font-size":10,fill:C.muted});
  $("geometryCubePath").textContent=path?path.map(id=>{const c=G.cubeNodes[id];return R.names[c.root]+(c.quality==="aug"?"+":c.quality);}).join(" → "):"Nenhum caminho para o conjunto atual.";
 }
 function torusGraph(p){const rot=Number($("geometryRotation").value),tilt=Number($("geometryTilt").value),project=(u,v)=>{const a=G.torusPoint(u,v,rot,tilt);return [180+a.x,155+a.y,a.depth];},colors={3:"#818cf8",4:"#2dd4bf",7:"#fbbf24"},parts=[];
  // Sample each periodic edge as a curve on the torus; painter order is approximate.
  for(const e of G.torusEdges){const a=G.torusNodes[e.from],b=G.torusNodes[e.to],active=p.includes(a.pc)&&p.includes(b.pc);
   for(let i=0;i<12;i++){const t=i/12,next=(i+1)/12,x=project(a.u+e.du*t,a.v+e.dv*t),y=project(a.u+e.du*next,a.v+e.dv*next);parts.push({depth:(x[2]+y[2])/2,draw:()=>line(x,y,{stroke:colors[e.interval],"stroke-width":active?3.2:1.2,"stroke-opacity":active?.95:.25+((x[2]+y[2])/2+130)/520})});}}
  parts.sort((a,b)=>a.depth-b.depth).forEach(o=>o.draw());
  const points=G.torusNodes.map(n=>({...n,xy:project(n.u,n.v)})).sort((a,b)=>a.xy[2]-b.xy[2]);
  for(const n of points){const [x,y]=n.xy;node(x,y,R.names[n.pc],p.includes(n.pc),()=>togglePc(n.pc),"geometry.torus.pc."+n.pc,13);}
  for(const [i,v] of [3,4,7].entries()){const x=28+i*110;line([x,304],[x+20,304],{stroke:colors[v],"stroke-width":3});text(x+25,308,v+" st",{"text-anchor":"start","font-size":10,fill:C.muted});}
  text(180,329,"12 vértices · 36 arestas periódicas",{"font-size":10,fill:C.muted});
  const strip=$("geometryTorusNotes");strip.replaceChildren();for(let pc=0;pc<12;pc++){const b=document.createElement("button");b.type="button";b.textContent=R.names[pc];b.setAttribute("aria-pressed",String(p.includes(pc)));b.dataset.component="geometry.torus.note."+pc;b.onclick=()=>togglePc(pc);strip.append(b);}
 }
 function togglePc(pc){if($("geometryFocus").value==="song"){$("geometryFocus").value="piano";const c=progression().current[progression().selected];if(c)window.HarmonyProgressionAudio.load(c);}const ns=window.HarmonyProgressionAudio.selection().notes;const next=ns.some(n=>G.mod(n)===pc)?ns.filter(n=>G.mod(n)!==pc):[...ns,60+pc];activate({notes:next});}
 function timelineGraph(seq){const pr=progression(),all=pr[$("geometrySource").value],spans=S.spans(all),visible=spans.slice(windowStart,windowStart+W),start=visible[0].start,end=visible.at(-1).end,x=t=>24+312*(t-start)/(end-start),events=S.overlap(pr.melody||[],start,end),lo=events.length?Math.min(...events.map(e=>e.midi)):60,hi=events.length?Math.max(...events.map(e=>e.midi)):72,y=n=>224-(n-lo)*145/Math.max(hi-lo,1);
  for(const sp of visible){const a=x(sp.start),b=x(sp.end),g=add("g",{role:"button",tabindex:0,"aria-label":sp.chord.label+" tempo "+S.beat(sp.start),"data-component":"geometry.timeline."+sp.index});line([a,45],[a,258],{stroke:C.line,"stroke-dasharray":"3 4"},g);add("rect",{x:a,y:258,width:Math.max(1,b-a-1),height:32,rx:3,fill:sp.index===pr.selected?"#134e4a":C.fill,stroke:C.active},undefined,g);if(b-a>17)text((a+b)/2,277,sp.chord.label,{"font-size":Math.min(11,(b-a)/4)},g);clickable(g,()=>{if($("geometrySource").value==="current")window.harmonySongSelect?.(sp.index);preview(sp.chord);});}
  const roleColors={chord:C.active,passing:C.accent,neighbor:C.accent,suspension:"#818cf8",anticipation:"#818cf8",outside:"#fb7185",unknown:C.muted};
  for(const sp of visible)for(const e of S.contextual(spans,pr.melody||[],sp).events){const a=x(e.start),b=x(e.start+e.duration),yy=y(e.midi),g=add("g",{});add("rect",{x:a,y:yy,width:Math.max(1,b-a-1),height:8,rx:2,fill:roleColors[e.role]},undefined,g);g.append(svg("title",{},R.names[e.midi%12]+" · "+S.roleLabels[e.role]));if(b-a>20)text((a+b)/2,yy-3,R.names[e.midi%12],{"font-size":9,fill:C.fg},g);}
  text(24,20,String(S.beat(start)),{"text-anchor":"start","font-size":10,fill:C.muted});text(336,20,String(S.beat(end)),{"text-anchor":"end","font-size":10,fill:C.muted});text(180,35,"Tempo musical",{"font-size":10,fill:C.muted});if(!events.length)text(180,135,"Sem melodia informada neste trecho",{"font-size":11,fill:C.muted});text(180,313,"Verde: acorde · âmbar/roxo: ornamento · rosa: externa",{"font-size":10,fill:C.muted});}
 function melodicGraph(){const pr=progression(),all=pr[$("geometrySource").value],ss=S.spans(all),visible=ss.slice(windowStart,windowStart+W),start=visible[0].start,end=visible.at(-1).end,x=t=>22+316*(t-start)/(end-start),y=v=>244-185*v;
  for(const v of [0,.25,.5,.75,1]){line([22,y(v)],[338,y(v)],{stroke:C.line,"stroke-dasharray":"3 4"});text(18,y(v)+3,Math.round(100*v),{"font-size":8,"text-anchor":"end",fill:C.muted});}
  for(const sp of visible){const result=S.contextual(ss,pr.melody,sp),a=x(sp.start),b=x(sp.end),w=Math.max(1,b-a-1),g=add("g",{role:"button",tabindex:0,"aria-label":sp.chord.label+" "+(result.ratio==null?"sem avaliação":Math.round(result.ratio*100)+"%"),"data-component":"geometry.melodic."+sp.index});
   add("rect",{x:a,y:59,width:w,height:185,fill:C.fill,opacity:.55},undefined,g);
   if(result.ratio!==null){add("rect",{x:a,y:y(result.ratio),width:w,height:185*result.ratio,fill:"#0f766e",opacity:.8},undefined,g);line([a,y(result.raw)],[a+w,y(result.raw)],{stroke:C.accent,"stroke-width":2},g);}else text(a+w/2,151,"—",{"font-size":10,fill:C.muted},g);
   if(w>=16)text(a+w/2,260,String(sp.index+1),{"font-size":9,fill:C.muted},g);
   clickable(g,()=>{if($("geometrySource").value==="current")window.harmonySongSelect?.(sp.index);preview(sp.chord);$("geometryPairDetail").textContent=(sp.index+1)+" · "+sp.chord.label+" | "+(result.ratio===null?"Não avaliado":Math.round(result.ratio*100)+"% contextual · "+Math.round(result.raw*100)+"% direta")+" | "+result.events.map(e=>R.names[e.midi%12]+": "+S.roleLabels[e.role]).join(" · ");});
  }
  text(180,22,"Índice contextual (verde) · cobertura direta (âmbar)",{"font-size":9,fill:C.muted});text(180,282,"Tempos "+Number(S.beat(start).toFixed(2))+"–"+Number(S.beat(end).toFixed(2)),{"font-size":10,fill:C.muted});text(180,309,"Selecione uma barra para detalhar as notas",{"font-size":10,fill:C.muted});}
 function tonalGraph(){const pr=progression(),ss=S.spans(pr[$("geometrySource").value]),visible=ss.slice(windowStart,windowStart+W),start=visible[0].start,end=visible.at(-1).end,x=t=>34+302*(t-start)/(end-start),y=r=>40+G.fifths.indexOf(r)*20;
  G.fifths.forEach(r=>{line([34,y(r)],[336,y(r)],{stroke:C.line,"stroke-opacity":.4});text(29,y(r)+3,R.names[r],{"font-size":9,"text-anchor":"end",fill:C.muted});});
  let prev=null;for(const sp of visible){const k=HarmonyOptimizer.localKey(ss,pr.melody,sp),a=x(sp.start),b=x(sp.end),mid=(a+b)/2;
   if(!k){prev=null;add("rect",{x:a,y:285,width:Math.max(1,b-a-1),height:5,fill:C.muted});continue;}
   const yy=y(k.root),color=k.margin<.08||k.score<.4?C.muted:k.mode==="minor"?"#a78bfa":C.active;
   if(prev)line(prev,[mid,yy],{stroke:C.line,"stroke-width":1.5});prev=[mid,yy];
   const g=add("g",{role:"button",tabindex:0,"aria-label":k.label+" correlação "+k.score.toFixed(2),"data-component":"geometry.tonal."+sp.index});line([a,yy],[b,yy],{stroke:color,"stroke-width":4},g);add("circle",{cx:mid,cy:yy,r:5,fill:color},undefined,g);if(b-a>25)text(mid,yy-7,k.label,{"font-size":9,fill:C.fg},g);
   clickable(g,()=>{if($("geometrySource").value==="current")window.harmonySongSelect?.(sp.index);$("geometryPairDetail").textContent=sp.chord.label+" · "+k.label+" · r="+k.score.toFixed(3)+" · segunda hipótese "+k.second+" · margem "+k.margin.toFixed(3)+(color===C.muted?" · ambígua":"");});
  }
  text(180,307,"Ordem de quintas · tempos "+Number(S.beat(start).toFixed(2))+"–"+Number(S.beat(end).toFixed(2)),{"font-size":10,fill:C.muted});text(180,324,"Maior: verde · menor: roxo · ambígua: cinza",{"font-size":10,fill:C.muted});}
 function draw(){const mode=view.value,pr=progression(),songChord=pr.current[pr.selected],songFocus=$("geometryFocus").value==="song",current=songFocus?songChord:window.HarmonyProgressionAudio.selection(),p=G.pcs(current?.notes||[]);
  s.replaceChildren();$("geometryTitle").textContent=modes[mode][0];$("geometryDescription").textContent=modes[mode][1];s.setAttribute("aria-label",modes[mode][0]);$("geometryChord").textContent=(songFocus?(songChord?.label||"Selecione um acorde da música"):$("chord").textContent)+" · "+p.length+" classes";
  $("geometryCubeControls").hidden=mode!=="cube";$("geometryTorusControls").hidden=mode!=="torus";$("geometryTargetRow").hidden=mode!=="plr";$("geometryProgressionControls").hidden=!progressionModes.has(mode);$("geometryMetricRow").hidden=mode!=="matrix";$("geometryKRow").hidden=mode!=="trajectory";$("geometryPairRow").hidden=mode==="trajectory"||mode==="timeline"||mode==="melodic"||mode==="tonal";$("geometryFocusRow").hidden=progressionModes.has(mode);$("geometryWindowRow").hidden=!progressionModes.has(mode);$("geometryPairDetail").textContent="";
  if(progressionModes.has(mode)){const full=fullSeq();windowStart=Math.min(windowStart,Math.max(0,Math.floor((full.length-1)/W)*W));const seq=getSeq();syncPairs(seq);$("geometryWindowText").textContent=full.length?(windowStart+1)+"–"+(windowStart+seq.length)+" / "+full.length:"0";$("geometryWindowPrev").disabled=windowStart===0;$("geometryWindowNext").disabled=windowStart+W>=full.length;$("geometryChord").textContent=($("geometrySource").value==="original"?"Original":"Atual")+" · "+full.length+" acordes";if(!seq.length){noSequence();return;}if(mode==="tonal")tonalGraph();else if(mode==="melodic")melodicGraph();else if(mode==="timeline")timelineGraph(seq);else if(mode==="matrix"){matrixGraph(seq);inspectPair(seq);}else if(mode==="trajectory")trajectoryGraph(seq);else registerGraph(seq);return;}
  if(songFocus&&!songChord){noSequence();return;}if(mode==="cube")cubeGraph(p);else if(mode==="torus")torusGraph(p);else if(mode==="plr")plrGraph(p);else if(mode==="sets")setGraph(p);else if(mode==="phases")phaseGraph(p);else if(mode==="chromatic")polygon(p);else if(mode==="fifths")fifths(p);else if(mode==="tonnetz")tonnetz(p);else if(mode==="intervals"){const v=G.intervals(p);bars(v,["IC1","IC2","IC3","IC4","IC5","IC6"],Math.max(4,Math.ceil(Math.max(...v)/4)*4),x=>String(x));}else if(mode==="fourier")bars(G.fourier(p).map(x=>x.magnitude),["k1","k2","k3","k4","k5","k6"],1,x=>x.toFixed(2));else distance(p);
 }
 // Each mathematical view shares the existing piano selection, without modifying the progression.
 function syncSound(){const b=$("geometrySound");b.setAttribute("aria-pressed",String(sound));b.setAttribute("aria-label",sound?"Silenciar gráficos":"Ativar som dos gráficos");b.title=b.getAttribute("aria-label");$("geometrySoundCross").classList.toggle("sound-hidden",sound);$("geometrySoundWaves").classList.toggle("sound-hidden",!sound);}
 $("geometrySound").onclick=()=>{sound=!sound;if(!sound)window.HarmonyGeometryAudio.stop();try{localStorage.setItem("harmony.geometrySound",sound?"on":"off");}catch(_){}syncSound();};
 view.onchange=()=>{try{localStorage.setItem("harmony.geometryView",view.value);}catch(_){}draw();};
 for(let r=0;r<12;r++)for(const minor of [false,true]){const opt=document.createElement("option");opt.value=r+":"+Number(minor);opt.textContent=R.names[r]+(minor?"m":"");$("geometryTarget").append(opt);}
 $("geometryTarget").onchange=draw;
 $("geometryFocus").onchange=draw;$("geometryWindowPrev").onclick=()=>{windowStart=Math.max(0,windowStart-W);draw();};$("geometryWindowNext").onclick=()=>{windowStart+=W;draw();};
 for(const c of G.cubeNodes){const o=document.createElement("option");o.value=c.id;o.textContent=R.names[c.root]+(c.quality==="aug"?"+":c.quality);$("geometryCubeTarget").append(o);}
 $("geometryCubeTarget").onchange=draw;
 for(const id of ["geometryRotation","geometryTilt"])$(id).oninput=draw;
 for(const id of ["geometryMetric","geometryK","geometryPairA","geometryPairB"])$(id).onchange=draw;$("geometrySource").onchange=()=>{windowStart=0;draw();};
 $("geometryHearA").onclick=()=>{const c=getSeq()[Number($("geometryPairA").value)];if(c)preview(c);};
 $("geometryHearB").onclick=()=>{const c=getSeq()[Number($("geometryPairB").value)];if(c)preview(c);};
 window.harmonyGeometryProgressionChanged=()=>draw();
 $("tonic").addEventListener("change",draw);
 window.harmonyGeometryRender=()=>{if(!progressionModes.has(view.value)&&$("geometryFocus").value==="piano")draw();};syncSound();draw();
})();
