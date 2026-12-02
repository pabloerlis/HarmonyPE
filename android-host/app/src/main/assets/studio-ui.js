"use strict";
(function(){
 const $=id=>document.getElementById(id),tabs=[...document.querySelectorAll("[data-studio-tab]")],panels=[...document.querySelectorAll("[data-studio-panel]")],graphs=[...document.querySelectorAll("[data-studio-graph]")];
 let current="song",scrolls={},messageTimer=null;
 function show(id){if(!tabs.some(t=>t.dataset.studioTab===id))return;scrolls[current]=window.scrollY;current=id;
  for(const p of panels)p.hidden=p.dataset.studioPanel!==id;for(const t of tabs)t.setAttribute("aria-current",t.dataset.studioTab===id?"page":"false");
  $("studioMenu").open=false;document.body.classList.toggle("score-screen",id==="song");document.querySelector(".studio-header h1").textContent=({song:"Partitura",project:"Música",reharm:"Rearmonização",analysis:"Análise",chords:"Acordes"})[id]||"HarmonyPE";window.scrollTo(0,scrolls[id]||0);sync();if(id==="analysis")window.harmonyGeometryProgressionChanged?.();if(id==="song")window.harmonyTimelineChanged?.();}
 function sync(){const p=window.harmonyGeometryProgressions?.()||{current:[],selected:-1},c=p.current[p.selected],title=$("songTitle").value.trim();
  $("studioNow").textContent=title|| (p.current.length?"Música sem título":"Nenhuma música");
  $("studioSelected").textContent=c?(p.selected+1)+" · "+c.label:"Nenhum acorde";
  $("studioPrevChord").disabled=p.selected<=0;$("studioNextChord").disabled=p.selected>=p.current.length-1;
  $("studioCommitReplace").disabled=!c;
  window.harmonyOptimizerScopeChanged?.();
  for(const g of graphs)g.setAttribute("aria-pressed",String(g.dataset.studioGraph===$("geometryView").value));
 }
 for(const t of tabs)t.addEventListener("click",()=>show(t.dataset.studioTab));
 for(const b of document.querySelectorAll("[data-studio-go]"))b.addEventListener("click",()=>show(b.dataset.studioGo));
 for(const g of graphs)g.addEventListener("click",()=>{$("geometryView").value=g.dataset.studioGraph;$("geometryView").dispatchEvent(new Event("change"));sync();});
 $("geometryView").addEventListener("change",sync);
 $("studioImport").onclick=()=>{const d=$("studioImportBox").querySelector("details");d.open=true;$("studioImportBox").scrollIntoView({block:"nearest"});};
 $("studioExample").onclick=()=>{const d=$("exampleLibrary");d.open=true;d.scrollIntoView({block:"nearest"});};
 $("studioAddChord").onclick=()=>show("chords");
 $("studioCommitAdd").onclick=()=>{$("progAdd").click();show("song");};
 $("studioCommitReplace").onclick=()=>{$("songReplaceChord").click();show("song");};
 $("studioPrevChord").onclick=()=>{const p=window.harmonyGeometryProgressions();window.harmonySongSelect(p.selected-1);};
 $("studioNextChord").onclick=()=>{const p=window.harmonyGeometryProgressions();window.harmonySongSelect(p.selected+1);};
 $("songTitle").addEventListener("input",sync);
 $("inspectToggle").addEventListener("click",()=>{$("studioMenu").open=false;});
 $("queueOpen").addEventListener("click",()=>{$("studioMenu").open=false;});
 const msg=$("progMessage"),observer=new MutationObserver(()=>{const text=msg.textContent;if(!text||text.startsWith("Ouvindo "))return;const banner=$("studioMessage");banner.textContent=text;banner.hidden=false;if(messageTimer)clearTimeout(messageTimer);messageTimer=setTimeout(()=>{banner.hidden=true;},4500);});observer.observe(msg,{childList:true,characterData:true,subtree:true});
 window.harmonyStudioChanged=sync;document.body.classList.add("score-screen");window.harmonyShowScore=()=>show("song");sync();
})();
