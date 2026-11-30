"use strict";
(function(){
 const $=id=>document.getElementById(id);let chunks=[],filename="",data=null;
 const status=s=>{$("midiStatus").textContent=s;};
 window.harmonyMidiBegin=name=>{chunks=[];data=null;filename=String(name||"Música MIDI");$("midiOptions").hidden=true;status("Lendo arquivo local…");};
 window.harmonyMidiChunk=part=>{if(typeof part!=="string"||part.length>40000)throw Error("Parte inválida.");chunks.push(part);};
 window.harmonyMidiEnd=()=>{try{const raw=atob(chunks.join(""));chunks=[];data=HarmonyMidi.parse(Uint8Array.from(raw,c=>c.charCodeAt(0)));const m=$("midiMelodyTrack"),h=$("midiHarmonyTrack");m.replaceChildren();h.replaceChildren();const none=document.createElement("option");none.value="none";none.textContent="Sem harmonia (harmonizar do zero)";h.append(none);
 for(const t of data.tracks)for(const select of [m,h]){const o=document.createElement("option");o.value=t.id;o.textContent=t.label+" · "+t.notes.length+" notas";select.append(o);}
 $("midiOptions").hidden=false;status(filename+" · "+data.tracks.length+" faixas/canais · BPM inicial "+Math.round(data.bpm)+". Escolha manualmente a melodia e o acompanhamento.");
 }catch(e){chunks=[];data=null;status(e.message);}};
 window.harmonyMidiError=s=>{chunks=[];status(String(s));};
 $("midiApply").onclick=()=>{try{if(!data)throw Error("Escolha um arquivo primeiro.");const result=HarmonyMidi.build(data,$("midiMelodyTrack").value,$("midiHarmonyTrack").value,Number($("midiGrid").value));if(window.harmonyImportSong(result,filename.replace(/\.(mid|midi)$/i,"")))status("Importado: "+result.seq.length+" segmentos · "+result.melody.length+" notas. "+result.warnings.join(" "));}catch(e){status(e.message);}};
})();
