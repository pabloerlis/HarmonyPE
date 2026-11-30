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
  async function play(notes,source,duration=1.25){
   duration=Number.isFinite(duration)?Math.max(.12,Math.min(12,duration)):1.25;
   const decay=Math.max(.06,duration-.05);
   const list=[...new Set(notes)].filter(n=>Number.isInteger(n)&&n>=0&&n<=127);
   if(!list.length)return false;
   const token=++generation;pendingSource=source;
   try{
    context ||= createContext();
    if(context.state!=="running")await context.resume();
    if(token!==generation)return false;
    release();
    const now=context.currentTime,bus=context.createGain(),oscillators=[];
    bus.gain.setValueAtTime(1,now);bus.connect(context.destination);
    const next={source,bus,oscillators};voice=next;pendingSource=null;
    let ended=0;
    for(const n of list){
     const o=context.createOscillator(),g=context.createGain();
     o.type="triangle";o.frequency.value=440*2**((n-69)/12);
     g.gain.setValueAtTime(0,now);
     g.gain.linearRampToValueAtTime(.22/Math.sqrt(list.length),now+.012);
     g.gain.exponentialRampToValueAtTime(.001,now+decay);
     o.connect(g);g.connect(bus);oscillators.push(o);
     o.onended=()=>{o.disconnect();g.disconnect();if(++ended===list.length){bus.disconnect();if(voice===next)voice=null;}};
     o.start(now);o.stop(now+duration);
    }
    return true;
   }catch(e){if(token===generation){pendingSource=null;release();throw e;}return false;}
  }
  return {play,stop};
 }
 if(typeof module!=="undefined"&&module.exports)module.exports={createChordAudio};
 else root.ChordAudio={createChordAudio};
})(typeof globalThis!=="undefined"?globalThis:this);
