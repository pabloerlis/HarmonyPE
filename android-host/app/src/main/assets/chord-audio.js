"use strict";
(function(root){
 function createChordAudio(createContext){
  let context, voice=null, generation=0, pendingSource=null;
  function release(){
   if(!voice)return;
   const old=voice;voice=null;
   const now=context.currentTime;
   try{
    if(old.bus.gain.cancelAndHoldAtTime)old.bus.gain.cancelAndHoldAtTime(now);
    else{old.bus.gain.cancelScheduledValues(now);old.bus.gain.setValueAtTime(old.bus.gain.value,now);}
    old.bus.gain.linearRampToValueAtTime(0,now+.025);
    for(const o of old.oscillators)o.stop(now+.03);
   }catch(_){}
  }
  function stop(source){
   if(!source||source===pendingSource){generation++;pendingSource=null;}
   if(!source||voice?.source===source)release();
  }
  async function play(notes,source,duration=1.25,melody=[]){
   duration=Number.isFinite(duration)?Math.max(.12,Math.min(12,duration)):1.25;
   const decay=Math.max(.06,duration-.05);
   const list=[...new Set(notes)].filter(n=>Number.isInteger(n)&&n>=0&&n<=127);
   if(!list.length&&!melody.length){stop(source);return true;}
   const token=++generation;pendingSource=source;
   try{
    context ||= createContext();
    if(context.state!=="running")await context.resume();
    if(token!==generation)return false;
    release();
    const now=context.currentTime,bus=context.createGain(),oscillators=[];
    bus.gain.setValueAtTime(1,now);bus.connect(context.destination);
    const next={source,bus,oscillators};voice=next;pendingSource=null;
    const events=list.map(n=>({midi:n,start:0,duration,gain:.22/Math.sqrt(list.length),type:"triangle"}));
    for(const e of melody)if(Number.isInteger(e.midi)&&e.midi>=0&&e.midi<=127&&Number.isFinite(e.start)&&Number.isFinite(e.duration)&&e.start>=0&&e.start<duration&&e.duration>0)events.push({midi:e.midi,start:e.start,duration:Math.min(e.duration,duration-e.start),gain:.18,type:"sine"});
    if(!events.length){bus.disconnect();voice=null;return true;}
    let ended=0;
    for(const e of events){const n=e.midi,t=now+e.start,d=e.duration,attack=Math.min(.012,d/3),tail=Math.max(attack+d/10,d-.05);
     const o=context.createOscillator(),g=context.createGain();
     o.type=e.type;o.frequency.value=440*2**((n-69)/12);
     g.gain.setValueAtTime(0,t);
     g.gain.linearRampToValueAtTime(e.gain,t+attack);
     g.gain.exponentialRampToValueAtTime(.001,t+tail);
     o.connect(g);g.connect(bus);oscillators.push(o);
     o.onended=()=>{o.disconnect();g.disconnect();if(++ended===events.length){bus.disconnect();if(voice===next)voice=null;}};
     o.start(t);o.stop(t+d);
    }
    return true;
   }catch(e){if(token===generation){pendingSource=null;release();throw e;}return false;}
  }
  return {play,stop};
 }
 if(typeof module!=="undefined"&&module.exports)module.exports={createChordAudio};
 else root.ChordAudio={createChordAudio};
})(typeof globalThis!=="undefined"?globalThis:this);
