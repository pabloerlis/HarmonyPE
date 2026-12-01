"use strict";
(function(root){
 const node=typeof module!=="undefined"&&module.exports,R=node?require("./reharm-engine.js"):root.Reharm,S=node?require("./song-model.js"):root.HarmonySong;
 // Public-domain tunes; simplified original chord charts for comparison.
 // Each block contains a chord root/quality and timed melody (null = rest).
 const B=(r,q,...notes)=>({r,q,notes});
 const N=(p,d=1)=>[p,d];
 const pair=(a,b)=>[N(a,.75),N(b,.25)];
 const verse=()=>[
  B(10,"",...pair(65,65)),
  B(10,"",...pair(65,65),...pair(65,63),...pair(62,65),...pair(70,72)),
  B(10,"",...pair(74,74),...pair(74,72),N(70)),
  B(10,"",...pair(70,69)),
  B(3,"",...pair(67,67),...pair(67,69)),
  B(0,"7",...pair(70,69),...pair(70,67)),
  B(5,"7",...pair(65,67),...pair(65,62),N(65)),
  B(10,"",...pair(65,65)),
  B(10,"",...pair(65,65),...pair(65,63),...pair(62,65),...pair(70,72)),
  B(10,"",...pair(74,74),...pair(74,72),N(70),N(70)),
  B(5,"7",N(72),N(72),N(70),N(69)),
  B(10,"",N(70,3),N(null))
 ];
 const refrain=()=>[
  B(10,"",...pair(65,63),...pair(62,65),...pair(70,72),N(74,2),N(70,2)),
  B(3,"",...pair(67,69),...pair(70,69)),
  B(0,"7",...pair(70,67)),
  B(5,"7",N(65,2),N(62,2)),
  B(10,"",...pair(65,63),...pair(62,65),...pair(70,72),N(74,2),N(70),N(70)),
  B(5,"7",N(72),N(72),N(70),N(69)),
  B(10,"",N(70,3))
 ];
 // The traditional tune has an upbeat. Chord boundaries need not equal bar lines.
 const songs=[
 {id:"birthday",title:"Parabéns pra Você",tonic:0,mode:"major",meter:[3,4],bpm:100,blocks:[
  B(0,"",N(67,.5),N(67,.5),N(69),N(67),N(72)),
  B(7,"7",N(71,2),N(67,.5),N(67,.5),N(69),N(67),N(74)),
  B(0,"",N(72,2),N(67,.5),N(67,.5),N(79),N(76),N(72)),
  B(5,"",N(71),N(69),N(77,.5),N(77,.5),N(76)),
  B(0,"",N(72)),B(7,"7",N(74)),B(0,"",N(72,2))
 ]},
 {id:"battle-hymn",title:"Já Refulge a Glória Eterna",tonic:10,mode:"major",meter:[4,4],bpm:96,blocks:[...verse(),...refrain()]},
 {id:"ode",title:"Ode à Alegria (Beethoven)",tonic:0,mode:"major",meter:[4,4],bpm:108,blocks:[
  B(0,"",N(64),N(64),N(65),N(67)),B(7,"",N(67),N(65),N(64),N(62)),
  B(0,"",N(60),N(60),N(62),N(64)),B(7,"7",N(64,1.5),N(62,.5),N(62,2)),
  B(0,"",N(64),N(64),N(65),N(67)),B(7,"",N(67),N(65),N(64),N(62)),
  B(0,"",N(60),N(60),N(62),N(64)),B(7,"7",N(62,1.5),N(60,.5)),B(0,"",N(60,2)),
  B(7,"",N(62),N(62),N(64),N(60)),B(7,"7",N(62),N(64,.5),N(65,.5),N(64),N(60)),
  B(7,"",N(62),N(64,.5),N(65,.5),N(64),N(62)),B(0,"",N(60),N(62),N(55,2)),
  B(0,"",N(64),N(64),N(65),N(67)),B(7,"",N(67),N(65),N(64),N(62)),
  B(0,"",N(60),N(60),N(62),N(64)),B(7,"7",N(62,1.5),N(60,.5)),B(0,"",N(60,2))
 ]},
 {id:"twinkle",title:"Brilha, Brilha, Estrelinha",tonic:0,mode:"major",meter:[4,4],bpm:92,blocks:[
  B(0,"",N(60),N(60),N(67),N(67)),B(5,"",N(69),N(69)),B(0,"",N(67,2)),
  B(5,"",N(65),N(65)),B(0,"",N(64),N(64)),B(7,"7",N(62),N(62)),B(0,"",N(60,2)),
  B(0,"",N(67),N(67)),B(5,"",N(65),N(65)),B(0,"",N(64),N(64)),B(7,"7",N(62,2)),
  B(0,"",N(67),N(67)),B(5,"",N(65),N(65)),B(0,"",N(64),N(64)),B(7,"7",N(62,2)),
  B(0,"",N(60),N(60),N(67),N(67)),B(5,"",N(69),N(69)),B(0,"",N(67,2)),
  B(5,"",N(65),N(65)),B(0,"",N(64),N(64)),B(7,"7",N(62),N(62)),B(0,"",N(60,2))
 ]}
 ];
 function list(){return songs.map(({id,title,tonic,mode,meter,bpm})=>({id,title,tonic,mode,meter:[...meter],bpm}));}
 function load(id){
  const s=songs.find(x=>x.id===id);if(!s)throw Error("Música de teste desconhecida.");
  let start=0;const seq=[],melody=[];
  for(const block of s.blocks){const begin=start;for(const [midi,d] of block.notes){const duration=S.tick(d);if(midi!==null)melody.push({midi,start,duration});start+=duration;}
   const beats=S.beat(start-begin);if(beats<=0||beats>8)throw Error("Duração de exemplo inválida.");
   seq.push({...R.chord(block.r,block.q),beats,melody:null});
  }
  return {seq,melody:S.normalize(melody,S.total(seq)),bpm:s.bpm,title:s.title,tonic:s.tonic,mode:s.mode,meter:[...s.meter]};
 }
 const api={list,load};
 if(node)module.exports=api;else root.HarmonyExampleSongs=api;
})(typeof globalThis!=="undefined"?globalThis:this);
