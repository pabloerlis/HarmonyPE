"use strict";
(function(root){
 const R=typeof module!=="undefined"&&module.exports?require("./reharm-engine.js"):root.Reharm,S=typeof module!=="undefined"&&module.exports?require("./song-model.js"):root.HarmonySong;
 function parse(bytes){
  if(!(bytes instanceof Uint8Array)||bytes.length>4*1024*1024)throw Error("Arquivo MIDI inválido ou maior que 4 MiB.");
  let p=0,limit=bytes.length;
  const byte=()=>{if(p>=limit)throw Error("MIDI truncado.");return bytes[p++];};
  const uint=n=>{let v=0;while(n--)v=v*256+byte();return v;},str=n=>Array.from({length:n},()=>String.fromCharCode(byte())).join("");
  const vlq=()=>{let v=0;for(let i=0;i<4;i++){const b=byte();v=v*128+(b&127);if(!(b&128))return v;}throw Error("Delta MIDI inválido.");};
  if(str(4)!=="MThd")throw Error("Não é um arquivo Standard MIDI.");
  const h=uint(4);if(h<6||p+h>limit)throw Error("Cabeçalho inválido.");const endHeader=p+h,format=uint(2),count=uint(2),division=uint(2);p=endHeader;
  if(format>1||!count||count>256||(format===0&&count!==1)||!division||(division&0x8000))throw Error("Somente MIDI tipo 0/1 com PPQN (até 256 trilhas).");
  const tracks=[],tempos=[],meters=[];let end=0,notesCount=0,unclosed=0;
  for(let ti=0;ti<count;ti++){
   if(str(4)!=="MTrk")throw Error("Trilha MIDI inválida.");const len=uint(4);limit=p+len;if(limit>bytes.length)throw Error("Trilha truncada.");
   let time=0,running=0,name="",ended=false;const active=new Map(),notes=[];
   while(p<limit&&!ended){time+=vlq();if(!Number.isSafeInteger(time))throw Error("Tempo MIDI excedido.");
    let status=byte(),first=null;if(status<128){if(!running)throw Error("Running status inválido.");first=status;status=running;}
    if(status===255){running=0;const type=byte(),n=vlq(),endMeta=p+n;if(endMeta>limit)throw Error("Metaevento truncado.");
     if(type===3&&n<=1024){name=Array.from(bytes.subarray(p,endMeta),x=>String.fromCharCode(x)).join("").replace(/[\x00-\x1f\x7f]/g,"").slice(0,80);}
     if(type===81&&n===3){const us=uint(3);if(us)tempos.push({time,us});}
     if(type===88&&n>=2){const num=byte(),pow=byte();if(num&&pow<=7)meters.push({time,num,den:2**pow});}
     p=endMeta;if(type===47)ended=true;continue;}
    if(status===240||status===247){running=0;const n=vlq();if(p+n>limit)throw Error("SysEx truncado.");p+=n;continue;}
    if(status<128||status>=240)throw Error("Evento MIDI não suportado.");running=status;const type=status>>4,ch=status&15,a=first===null?byte():first,b=type===12||type===13?0:byte();if(a>127||b>127)throw Error("Dados MIDI inválidos.");
    if(type!==8&&type!==9)continue;const key=ch*128+a;
    if(type===9&&b){const q=active.get(key)||[];q.push({start:time,midi:a,channel:ch});active.set(key,q);}
    else {const q=active.get(key);if(!q?.length)continue;const on=q.shift();if(!q.length)active.delete(key);if(time>on.start){notes.push({...on,duration:time-on.start});if(++notesCount>100000)throw Error("MIDI excede 100 mil notas.");}}
   }
   for(const q of active.values())unclosed+=q.length;
   p=limit;limit=bytes.length;end=Math.max(end,time);
   for(let ch=0;ch<16;ch++){if(ch===9)continue;const ns=notes.filter(n=>n.channel===ch).sort((a,b)=>a.start-b.start||a.midi-b.midi);if(ns.length)tracks.push({id:ti+":"+ch,label:"Trilha "+(ti+1)+" / canal "+(ch+1)+(name?" · "+name:""),notes:ns});}
  }
  if(!tracks.length)throw Error("Nenhuma nota melódica ou harmônica encontrada.");
  tempos.sort((a,b)=>a.time-b.time);meters.sort((a,b)=>a.time-b.time);
  return {format,division,tracks,end,tempos,meters,unclosed,bpm:tempos.length&&tempos[0].time===0?60000000/tempos[0].us:120};
 }
 function convert(ns,division){return ns.map(e=>{const start=Math.round(e.start*S.TPB/division),end=Math.round((e.start+e.duration)*S.TPB/division);return {start,duration:Math.max(1,end-start),midi:e.midi};}).sort((a,b)=>a.start-b.start||a.midi-b.midi);}
 function build(data,melodyId,harmonyId,grid){
  if(![.5,1,2,4].includes(grid))throw Error("Grade harmônica inválida.");
  const m=data.tracks.find(t=>t.id===melodyId),h=data.tracks.find(t=>t.id===harmonyId);if(!m||melodyId===harmonyId||harmonyId!=="none"&&!h)throw Error("Selecione uma faixa melódica e outra harmônica, ou sem harmonia.");
  const melody=S.normalize(convert(m.notes,data.division)),harmonic=h?convert(h.notes,data.division):[];
  const end=Math.max(Math.round(data.end*S.TPB/data.division),melody.reduce((max,e)=>Math.max(max,e.start+e.duration),0));
  const step=S.tick(grid);if(end<=0||Math.ceil(end/step)>20000)throw Error("Duração fora do limite de segurança do importador (20 mil segmentos).");
  const chords=[];let cursor=0,active=[];
  for(let start=0;start<end;start+=step){const stop=Math.min(end,start+step),length=stop-start;active=active.filter(e=>e.start+e.duration>start);while(cursor<harmonic.length&&harmonic[cursor].start<stop){const e=harmonic[cursor++];if(e.start+e.duration>start)active.push(e);}
   const weights=new Map();for(const e of active){const d=Math.min(stop,e.start+e.duration)-Math.max(start,e.start);if(d>0)weights.set(e.midi,(weights.get(e.midi)||0)+d);}
   const ranked=[...weights.entries()].sort((a,b)=>b[1]-a[1]||a[0]-b[0]);let notes=ranked.filter(e=>e[1]>=length/2).slice(0,12).map(e=>e[0]);if(!notes.length&&ranked.length)notes=[ranked[0][0]];
   const c=notes.length?R.entry(notes):{label:"N.C.",root:null,quality:null,notes:[],melody:null};chords.push({...c,beats:S.beat(length)});
  }
  return {seq:chords,melody,bpm:R.normalizeBpm(data.bpm),duration:end,warnings:[data.tempos.some(t=>t.time>0)?"Mudanças de BPM não reproduzidas; usado BPM inicial.":"",data.bpm<40||data.bpm>200?"BPM inicial limitado a 40–200.":"",data.unclosed?"Notas sem encerramento ignoradas: "+data.unclosed:"",!h?"Sem faixa harmônica: segmentos N.C. para harmonização inicial.":"Acordes estimados da faixa escolhida, por duração de notas na grade; revise as cifras."].filter(Boolean)};
 }
 const api={parse,build};if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.HarmonyMidi=api;
})(typeof globalThis!=="undefined"?globalThis:this);
