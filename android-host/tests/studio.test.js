"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),base=path.join(__dirname,"../app/src/main/assets"),html=fs.readFileSync(path.join(base,"index.html"),"utf8");
const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);assert.equal(ids.length,new Set(ids).size);
for(const id of ["song","reharm","analysis","chords"]){assert(html.includes('data-studio-tab="'+id+'"'));assert(html.includes('data-studio-panel="'+id+'"'));assert(html.includes('aria-controls="studio-'+id+'"'));}
for(const file of ["progression.js","geometry-ui.js","optimizer-ui.js","midi-ui.js","studio-ui.js","timeline-ui.js","feedback.js"]){const js=fs.readFileSync(path.join(base,file),"utf8");for(const m of js.matchAll(/\$\("([^"]+)"\)/g))assert(ids.includes(m[1]),file+" missing "+m[1]);}
assert(html.includes('src="studio-ui.js"'));assert(html.includes('href="studio.css"'));assert(html.includes('<optgroup label="Análise da música">'));
console.log("Studio shell: unique DOM IDs, four destinations, script DOM contracts and graph categories passed.");
