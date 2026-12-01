"use strict";
(function(){
 const $=id=>document.getElementById(id),O=HarmonyOptimizer,S=HarmonySong;
 let generation=0,proposal=null;
 const ids={melody:"optMelody",continuity:"optContinuity",tonal:"optTonal",fidelity:"optFidelity",density:"optDensity"};
 const status=s=>{$("optStatus").textContent=s;};
 function range(p){const n=p.current.length;if(!n)return null;const mode=$("optScope").value;if(mode==="song")return [0,n-1];if(mode==="chord")return p.selected>=0&&p.selected<n?[p.selected,p.selected]:null;const a=Number($("optFrom").value),b=Number($("optTo").value);return Number.isInteger(a)&&Number.isInteger(b)&&a>=0&&b>=a&&b<n?[a,b]:null;}
 function snap(){const p=window.harmonyGeometryProgressions();return {seq:p.current,melody:p.melody,range:range(p)};}
 let optionsKey="",scopeKey="";
 function syncScope(){const p=window.harmonyGeometryProgressions(),ss=S.spans(p.current),key=JSON.stringify(ss.map(x=>[x.chord.label,x.start,x.end]));
  if(key!==optionsKey){optionsKey=key;for(const id of ["optFrom","optTo"]){const select=$(id),prev=select.value;select.replaceChildren();for(const sp of ss){const o=document.createElement("option");o.value=String(sp.index);o.textContent=(sp.index+1)+" · "+sp.chord.label+" ("+S.beat(sp.start)+"–"+S.beat(sp.end)+")";select.append(o);}select.value=prev!==""&&Number(prev)<ss.length?prev:String(Math.max(0,p.selected));}}
  $("optRange").hidden=$("optScope").value!=="range";
  const r=range(p),label=r?((r[0]===r[1]?"Acorde "+(r[0]+1)+" · "+p.current[r[0]].label:"Acordes "+(r[0]+1)+"–"+(r[1]+1))+" · tempos "+S.beat(ss[r[0]].start)+"–"+S.beat(ss[r[1]].end)):"Selecione um intervalo válido.";
  $("optScopeInfo").textContent=label;
  const next=JSON.stringify([p.current,r,p.melody]);if(next!==scopeKey){scopeKey=next;reset();status("Seleção ou música alterada. Gere uma proposta.");}
 }
 for(const id of ["optScope","optFrom","optTo"])$(id).onchange=syncScope;
 window.harmonyOptimizerScopeChanged=syncScope;
 window.harmonyChooseChordReharm=()=>{$("optScope").value="chord";syncScope();};
 const signature=p=>JSON.stringify(p);
 function buttons(active){$("optRun").disabled=active;$("optCancel").disabled=!active;$("optApply").disabled=active||!proposal;$("optPreview").disabled=active||!proposal;}
 function reset(){generation++;proposal=null;buttons(false);$("optResult").textContent="";}
 for(const [k,id] of Object.entries(ids)){$(id).oninput=()=>{$(id+"Value").textContent=$(id).value;reset();status("Parâmetros alterados. Gere uma nova proposta.");};}
 $("optCancel").onclick=()=>{reset();status("Cálculo cancelado. Música preservada.");};
 $("optRun").onclick=()=>{reset();const run=generation,p=snap(),key=signature(p);if(!p.seq.length||!p.melody.length){status("Adicione ou importe uma música com melodia.");return;}if(!p.range){status("Selecione um trecho válido.");return;}const w=Object.fromEntries(Object.entries(ids).map(([k,id])=>[k,Number($(id).value)])),gen=O.optimize(p.seq,p.melody,{weights:w,style:window.harmonyStyleOptions?.()||null,range:p.range});buttons(true);status("Calculando caminhos harmônicos…");
  function step(){if(generation!==run)return;try{const start=performance.now();let item;do{item=gen.next();if(item.done){if(signature(snap())!==key){reset();status("A música mudou durante o cálculo. Gere novamente.");return;}proposal={key,data:item.value};const r=proposal.data,fmt=v=>v==null?"—":Math.round(v*100)+"%";
    $("optResult").textContent=r.changed+" de "+(r.range[1]-r.range[0]+1)+" segmentos selecionados alterados · custo "+r.baseline.toFixed(2)+" → "+r.cost.toFixed(2)+" · cobertura direta "+fmt(r.before.direct)+" → "+fmt(r.after.direct)+" · índice contextual reavaliado "+fmt(r.before.contextual)+" → "+fmt(r.after.contextual)+" · duração sem harmonia "+S.beat(r.before.unharmonizedTicks)+" → "+S.beat(r.after.unharmonizedTicks)+" tempos.";buttons(false);status("Proposta pronta. Ouça antes de aplicar.");return;}
    status("Calculando "+item.value.done+" / "+item.value.total+" segmentos…");}while(performance.now()-start<35);setTimeout(step,0);
  }catch(e){reset();status(e.message);}}
  setTimeout(step,0);
 };
 function valid(){if(!proposal||signature(snap())!==proposal.key){reset();status("A música mudou. Gere uma nova proposta.");return false;}return true;}
 $("optPreview").onclick=()=>{if(valid())window.harmonyPreviewRange(proposal.data.seq,proposal.data.range);};
 $("optApply").onclick=()=>{if(!valid())return;if(!confirm("Aplicar proposta somente à seleção? A melodia e os acordes fora da seleção serão preservados."))return;const ok=window.harmonyApplySequence(proposal.data.seq);reset();status(ok?"Proposta aplicada. Use Desfazer para voltar.":"Não foi possível aplicar a proposta.");};
 buttons(false);syncScope();
})();
