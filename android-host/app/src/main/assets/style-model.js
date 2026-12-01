"use strict";
(function(root){
const mod=n=>(n%12+12)%12, keys=["6","11","13","m6","6/9","add9","maj13","m11","7sus4","9sus4","7b9","7#9","7#11"];
const pc=c=>[...new Set(c.notes.map(mod))], quality=c=>c.quality??"?", type=c=>/^7|^9|^11|^13/.test(quality(c))?"D":/dim|♭5/.test(quality(c))?"o":/^m(?!aj)/.test(quality(c))?"m":"M";
const delta=(a,b)=>Number.isInteger(a.root)&&Number.isInteger(b.root)?String(mod(b.root-a.root)):"?", degree=(c,k)=>Number.isInteger(c.root)&&k?mod(c.root-k.root)+":"+type(c):"?", cadence=(a,b)=>type(a)+">"+type(b)+":"+delta(a,b);
const tables=["quality","motion","degrees","cadences"];
function validate(p){return p&&p.schema===1&&typeof p.id==="string"&&Array.isArray(p.profiles)&&p.profiles.length<=40&&p.profiles.every(s=>s&&typeof s.name==="string"&&typeof s.id==="string"&&tables.every(k=>!s[k]||typeof s[k]==="object"&&!Array.isArray(s[k])&&Object.keys(s[k]).length<=400&&Object.values(s[k]).every(v=>Number.isFinite(v)&&v>=0&&v<=20)));}
function packs(){return (Array.isArray(root.HarmonyModelPacks)?root.HarmonyModelPacks:[]).filter(validate);}
function profiles(ps=packs()){return ps.flatMap(p=>p.profiles.map(s=>({...s,id:p.id+":"+s.id})));}
function norm(t,k){if(!t||!Object.keys(t).length)return 0;return 1-(Object.prototype.hasOwnProperty.call(t,k)?t[k]:0)/Math.max(1,...Object.values(t));}
function learn(seq,k){const ts=Object.fromEntries(tables.map(k=>[k,{}]));const add=(t,x)=>{if(x!=="?")t[x]=(t[x]||0)+1;};seq.forEach((c,i)=>{add(ts.quality,quality(c));add(ts.degrees,degree(c,k));if(i){add(ts.motion,delta(seq[i-1],c));add(ts.cadences,cadence(seq[i-1],c));}});for(const t of Object.values(ts)){let max=Math.max(1,...Object.values(t));for(const k of Object.keys(t))t[k]=20*t[k]/max;}return {id:"reference",name:"Referência pessoal",...ts};}
function mix(entries){const r={};for(const k of tables){const active=entries.filter(e=>e.weight>0&&Object.keys(e.profile[k]||{}).length),sum=active.reduce((s,e)=>s+e.weight,0);if(sum)r[k]=Object.fromEntries([...new Set(active.flatMap(e=>Object.keys(e.profile[k])))].map(x=>[x,active.reduce((s,e)=>s+e.weight*(1-norm(e.profile[k],x)),0)/sum]));}return r;}
function candidates(R){return Array.from({length:12},(_,r)=>keys.map(q=>R.chord(r,q))).flat();}
function voice(a,b){const x=pc(a),y=pc(b);if(!x.length||!y.length)return 0;const near=(u,v)=>u.reduce((s,n)=>s+Math.min(...v.map(m=>Math.min(mod(n-m),mod(m-n)))),0)/u.length;return (near(x,y)+near(y,x))/12;}
function tonnetz(a,b){if(delta(a,b)==="?")return 0;const d=Array(12).fill(Infinity),q=[0];d[0]=0;for(let i=0;i<q.length;i++)for(const t of [7,-7,4,-4,3,-3]){const v=mod(q[i]+t);if(!Number.isFinite(d[v])){d[v]=d[q[i]]+1;q.push(v);}}return d[Number(delta(a,b))]/3;}
function tension(c,k){if(!k||!c.notes.length)return 0;const scale=(k.mode==="minor"?[0,2,3,5,7,8,10]:[0,2,4,5,7,9,11]).map(n=>mod(n+k.root));return pc(c).filter(n=>!scale.includes(n)).length/pc(c).length;}
function unary(c,sp,k,opt){if(!opt)return 0;const s=opt.profile;return (sp.end-sp.start)/480*opt.strength*((s?norm(s.quality,quality(c))+.5*norm(s.degrees,degree(c,k)):0)+(opt.tonal?.5*Math.abs(tension(c,k)-tension(sp.chord,k)):0)+themeCost(c,k,opt.theme));}
function pair(a,b,opt){if(!opt||!a.notes.length||!b.notes.length)return 0;const s=opt.profile;return opt.strength*((s? .5*norm(s?.motion,delta(a,b))+.5*norm(s?.cadences,cadence(a,b)):0)+(opt.geometry?.4*voice(a,b)+.15*tonnetz(a,b):0));}
function options(ids,reference,strength,aesthetic="neutral",theme="neutral"){const ps=packs(),has=new Set(ps.map(p=>p.id)),all=profiles(ps),selected=ids.map(id=>id==="reference"?(has.has("flex-reference")||has.has("corpus-local")||has.has("chameleon-stat")?reference:null):all.find(s=>s.id===id)).filter(Boolean);const aestheticProfile=aesthetics[aesthetic]||aesthetics.neutral;if(aestheticProfile.quality)selected.unshift(aestheticProfile);return {theme:themes[theme]||themes.neutral,profile:selected.length?mix(selected.map(profile=>({profile,weight:1}))):null,strength:Math.max(0,Math.min(10,Number.isFinite(strength)?strength:3)),geometry:has.has("geometry"),tonal:has.has("tonal-tension"),extensions:aesthetic!=="neutral"||has.has("jazz-rules")||has.has("chameleon-stat")||has.has("markov")||has.has("flex-reference")};}
// Local handcrafted aesthetic preferences. These are NOT upstream trained models.
const aesthetics={
 neutral:{name:"Neutra / livre"},
 gospel:{name:"Gospel / worship",quality:{"":9,m:7,maj7:10,m7:10,add9:20,maj9:18,m9:14,"9sus4":15,sus4:16,"7sus4":17,"7":12,"6/9":14},motion:{"5":20,"7":17,"2":12,"10":10,"0":12,"1":7}},
 jazz:{name:"Jazz",quality:{maj7:18,m7:18,"7":17,"m7♭5":15,dim7:10,maj9:20,"9":20,m9:20,"13":19,"7b9":17,"7#9":15,"7#11":15},motion:{"5":20,"7":12,"1":16,"11":15,"6":12,"2":12}},
 bossa:{name:"Bossa nova / MPB",quality:{maj7:20,m7:18,"7":15,"6":20,"6/9":20,maj9:18,m9:16,"9":18,"13":12,m6:15,"m7♭5":13},motion:{"5":20,"7":14,"2":12,"11":14,"1":14}},
 classical:{name:"Clássica / coral",quality:{"":20,m:20,dim:13,"7":15,sus4:5,dim7:9},motion:{"5":20,"7":16,"2":13,"10":13,"0":9,"11":6}},
 impressionist:{name:"Impressionista",quality:{maj7:18,maj9:20,"6/9":20,add9:18,aug:17,"9":16,"7#11":20,m9:17,"11":15,sus2:18},motion:{"2":20,"10":20,"4":17,"8":17,"6":14,"5":11}},
 cinematic:{name:"Cinematográfica",quality:{"":14,m:17,add9:20,sus2:20,sus4:17,maj9:16,m9:20,aug:9,dim7:9},motion:{"0":20,"8":17,"3":17,"9":16,"4":12,"5":14}},
 pop:{name:"Pop / balada",quality:{"":20,m:20,add9:16,sus4:13,sus2:12,maj7:10,m7:10,"7":9},motion:{"5":20,"7":20,"2":14,"9":15,"8":14,"0":13}}
};
const themes={
 neutral:{name:"Sem tema definido"},
 calm:{name:"Calma / contemplação",tension:.08,density:.22,weight:1},
 joyful:{name:"Alegria / celebração",tension:.12,density:.22,weight:1,major:true},
 solemn:{name:"Solene / majestosa",tension:.12,density:.30,weight:1},
 intimate:{name:"Íntima / delicada",tension:.10,density:.14,weight:1},
 dramatic:{name:"Drama / tensão",tension:.40,density:.35,weight:1.2},
 mysterious:{name:"Mistério / suspense",tension:.32,density:.30,weight:1.2},
 nostalgic:{name:"Nostalgia / melancolia",tension:.18,density:.25,weight:1,minor:true}
};
function themeCost(c,k,t){if(!t||!t.weight||!c.notes.length)return 0;let cost=Math.abs(tension(c,k)-t.tension)+Math.abs(Math.max(0,pc(c).length-3)/6-t.density);if(t.major&&type(c)==="m")cost+=.20;if(t.minor&&type(c)==="M")cost+=.20;return t.weight*cost;}
const api={aesthetics,themes,themeCost,validate,packs,profiles,learn,mix,candidates,voice,tonnetz,tension,unary,pair,options};if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.HarmonyStyle=api;
})(globalThis);
