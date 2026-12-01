"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),R=require("../app/src/main/assets/reharm-engine.js"),S=require("../app/src/main/assets/song-model.js"),O=require("../app/src/main/assets/song-optimizer.js"),M=require("../app/src/main/assets/style-model.js");
const dir=path.resolve(__dirname,"../../models/packs");global.HarmonyModelPacks=fs.readdirSync(dir).filter(f=>f.endsWith(".json")).map(f=>JSON.parse(fs.readFileSync(path.join(dir,f),"utf8")));
assert.equal(M.packs().length,7);assert.equal(M.profiles().length,10);
const seq=[{...R.chord(0,""),beats:2},{...R.chord(5,""),beats:2},{...R.chord(7,"7"),beats:2},{...R.chord(0,""),beats:2}],es=S.parse("0 2 E4\n2 2 A4\n4 2 D4\n6 2 E4",S.total(seq));
const input=JSON.stringify({seq,es}),opts={style:M.options(["jazz-rules:jazz"],null,5)};
function run(g){let r;do{r=g.next();}while(!r.done);return r.value;}
const a=run(O.optimize(seq,es,opts)),b=run(O.optimize(seq,es,opts));assert.deepEqual(a,b);assert.equal(JSON.stringify({seq,es}),input);assert.equal(S.total(a.seq),S.total(seq));assert(a.cost<=a.baseline+1e-8);assert(a.seq.every(c=>Object.hasOwn(R.qualities,c.quality)));console.log("Style integration passed.");
