"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const dir=path.join(__dirname,"../app/src/main/assets");
const L=require(path.join(dir,"example-songs.js")),S=require(path.join(dir,"song-model.js")),R=require(path.join(dir,"reharm-engine.js"));
const entries=L.list();
assert.equal(entries.length,4);
assert.equal(new Set(entries.map(s=>s.id)).size,entries.length);
for(const s of entries){
 const p=L.load(s.id),end=S.total(p.seq);
 assert.ok(p.seq.length>3 && p.melody.length>15);
 assert.equal(p.title,s.title);
 assert.deepEqual(p.meter,s.meter);
 assert.ok(p.seq.every(c=>c.beats>0&&c.beats<=8&&c.notes.length>=3&&R.qualities[c.quality]));
 assert.deepEqual(S.normalize(p.melody,end),p.melody);
 assert.ok(p.melody.every(n=>n.duration%20===0&&n.start%20===0));
 assert.ok(end>=p.melody.at(-1).start+p.melody.at(-1).duration);
 p.melody[0].midi=0;p.seq[0].notes.length=0;
 assert.ok(L.load(s.id).melody[0].midi>0&&L.load(s.id).seq[0].notes.length>0);
}
const b=L.load("birthday");assert.equal(S.total(b.seq),24*480);assert.deepEqual(b.melody.map(n=>n.midi),[67,67,69,67,72,71,67,67,69,67,74,72,67,67,79,76,72,71,69,77,77,76,72,74,72]);
assert.equal(S.total(L.load("ode").seq),64*480);
assert.equal(S.total(L.load("twinkle").seq),48*480);
assert.throws(()=>L.load("unknown"));
const html=fs.readFileSync(path.join(dir,"index.html"),"utf8");
for(const id of ["exampleLibrary","exampleSong","exampleLoad","exampleInfo","exampleCadence"])assert.ok(html.includes('id="'+id+'"'));
assert.ok(html.includes('src="example-songs.js"')&&html.includes('src="example-ui.js"'));
console.log("Example library: four independent editable melodies, complete durations and UI contract passed.");
