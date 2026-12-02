"use strict";
(function(){
 const $=id=>document.getElementById(id),L=window.HarmonyExampleSongs,s=$("exampleSong"),info=$("exampleInfo");
 for(const song of L.list()){const o=document.createElement("option");o.value=song.id;o.textContent=song.title;s.append(o);}
 function update(){const p=L.load(s.value),meter=p.meter.join("/"),key=Reharm.names[p.tonic];info.textContent=key+" maior · "+meter+" · "+p.bpm+" BPM · "+p.melody.length+" notas · "+p.seq.length+" acordes"+(p.meter[0]!==4?" · O adaptador atual dos motores originais assume 4/4.":"");}
 s.onchange=update;
 $("exampleLoad").onclick=()=>{try{const p=L.load(s.value);if(!window.harmonyImportSong(p,p.title,"example"))return;$("tonic").value=String(p.tonic);$("mode").value=p.mode;$("tonic").dispatchEvent(new Event("change"));$("mode").dispatchEvent(new Event("change"));$("exampleLibrary").open=false;window.harmonyShowScore?.();}catch(e){info.textContent=e.message;}};
 $("exampleCadence").onclick=()=>$("progExample").click();
 update();
})();
