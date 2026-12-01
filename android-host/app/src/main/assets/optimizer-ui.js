"use strict";
(function(){
 const $=id=>document.getElementById(id),O=HarmonyOptimizer,S=HarmonySong;
 let generation=0,proposal=null;
 const ids={melody:"optMelody",continuity:"optContinuity",tonal:"optTonal",fidelity:"optFidelity",density:"optDensity"};
 const status=s=>{$("optStatus").textContent=s;};
 function snap(){const p=window.harmonyGeometryProgressions();return {seq:p.current,melody:p.melody};}
 const signature=p=>JSON.stringify(p);
 function buttons(active){$("optRun").disabled=active;$("optCancel").disabled=!active;$("optApply").disabled=active||!proposal;$("optPreview").disabled=active||!proposal;}
 function reset(){generation++;proposal=null;buttons(false);$("optResult").textContent="";}
 for(const [k,id] of Object.entries(ids)){$(id).oninput=()=>{$(id+"Value").textContent=$(id).value;reset();status("Parâmetros alterados. Gere uma nova proposta.");};}
 $("optCancel").onclick=()=>{reset();status("Cálculo cancelado. Música preservada.");};
 $("optRun").onclick=()=>{reset();const run=generation,p=snap(),key=signature(p);if(!p.seq.length||!p.melody.length){status("Adicione ou importe uma música com melodia.");return;}const w=Object.fromEntries(Object.entries(ids).map(([k,id])=>[k,Number($(id).value)])),gen=O.optimize(p.seq,p.melody,{weights:w,style:window.harmonyStyleOptions?.()||null});buttons(true);status("Calculando caminhos harmônicos…");
  function step(){if(generation!==run)return;try{const start=performance.now();let item;do{item=gen.next();if(item.done){if(signature(snap())!==key){reset();status("A música mudou durante o cálculo. Gere novamente.");return;}proposal={key,data:item.value};const r=proposal.data,fmt=v=>v==null?"—":Math.round(v*100)+"%";
    $("optResult").textContent=r.changed+" de "+r.seq.length+" segmentos alterados · custo "+r.baseline.toFixed(2)+" → "+r.cost.toFixed(2)+" · cobertura direta "+fmt(r.before.direct)+" → "+fmt(r.after.direct)+" · índice contextual reavaliado "+fmt(r.before.contextual)+" → "+fmt(r.after.contextual)+" · duração sem harmonia "+S.beat(r.before.unharmonizedTicks)+" → "+S.beat(r.after.unharmonizedTicks)+" tempos.";buttons(false);status("Proposta pronta. Ouça antes de aplicar.");return;}
    status("Calculando "+item.value.done+" / "+item.value.total+" segmentos…");}while(performance.now()-start<35);setTimeout(step,0);
  }catch(e){reset();status(e.message);}}
  setTimeout(step,0);
 };
 function valid(){if(!proposal||signature(snap())!==proposal.key){reset();status("A música mudou. Gere uma nova proposta.");return false;}return true;}
 $("optPreview").onclick=()=>{if(valid())window.harmonyPreviewSequence(proposal.data.seq);};
 $("optApply").onclick=()=>{if(!valid())return;if(!confirm("Aplicar proposta à música? A referência original e a melodia serão preservadas."))return;const ok=window.harmonyApplySequence(proposal.data.seq);reset();status(ok?"Proposta aplicada. Use Desfazer para voltar.":"Não foi possível aplicar a proposta.");};
 buttons(false);
})();
