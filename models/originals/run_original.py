"""Adapter for ORIGINAL engines. A separate process per call avoids module collisions.
Run only verified upstream code in an isolated environment. Pickles are executable;
never load arbitrary user-supplied pickle files.
"""
import argparse, contextlib, gzip, itertools, json, os, pathlib, random, sys
from types import SimpleNamespace
from acquire import CACHE, CAT, blob_sha

def verified(engine):
    spec=next(e for e in CAT["engines"] if e["id"]==engine)
    base=CACHE/engine
    for f in spec["files"]:
        data=(base/f["path"]).read_bytes()
        if len(data)!=f["size"] or blob_sha(data)!=f["gitBlob"]:
            raise ValueError("Unverified upstream file "+f["path"])
    return base.resolve(),spec["revision"]

def validate(song):
    seq=song["seq"]; melody=song["melody"]
    if not seq or not melody: raise ValueError("Missing harmony or melody")
    for c in seq:
        t=round(c["beats"]*480)
        if t<=0 or t>3840 or abs(t-c["beats"]*480)>1e-6: raise ValueError("Invalid chord duration")
        if not c["notes"] or any(type(n) is not int or not 0<=n<=127 for n in c["notes"]): raise ValueError("Invalid or empty chord")
    total=sum(round(c["beats"]*480) for c in seq)
    for n in melody:
        if any(type(n[k]) is not int for k in ("start","duration","midi")) or n["start"]<0 or n["duration"]<1 or n["start"]+n["duration"]>total or not 0<=n["midi"]<=127: raise ValueError("Invalid melody")
    return seq,melody

def jazzify(song, style, seed):
    base,revision=verified("jazzify")
    sys.path.insert(0,str(base))
    os.chdir(base)
    import numpy as np
    from music_struct import Piece, Note, Chord, Tempo, TimeSignature
    from jazzify import Swingifier, Bossaifier
    seq,melody=validate(song)
    random.seed(seed);np.random.seed(seed)
    # Original Jazzify uses 24 ticks per beat. Reject non-exact conversions.
    def ticks(v):
        if v%20: raise ValueError("Jazzify requires quantization to 1/24 beat")
        return v//20
    chords=[];start=0
    for c in seq:
        d=round(c["beats"]*480)
        chords.append(Chord(time=ticks(start),duration=ticks(d),pitches=c["notes"]))
        start+=d
    notes=[Note(time=ticks(n["start"]),duration=ticks(n["duration"]),pitch=n["midi"]) for n in sorted(melody,key=lambda n:n["start"])]
    meter=song.get("meter",[4,4])
    piece=Piece(name="harmony.json",title="HarmonyPE",notes=notes,chords=chords,tempos=[Tempo(time=0,qpm=int(song.get("bpm",96)))],time_signatures=[TimeSignature(time=0,numerator=meter[0],denominator=meter[1])])
    engine=(Swingifier if style=="swing" else Bossaifier)(piece,p_remove_note=0)
    # Keep original melody; provide exact original chord extensions and the
    # original accompaniment tracks (rhythm alterations are separate).
    result=[{"beats":c["beats"],"notes":[int(v) for v in ns]} for c,ns in zip(seq,engine.extended_chord_notes_track)]
    if len(result)!=len(seq):raise ValueError("Unexpected chord count")
    return {"engine":"jazzify","revision":revision,"style":style,"scope":"original Jazzify arrangement","seq":result,"melody":melody,
      "voicings":[{"start":int(v.time)*20,"duration":int(v.duration)*20,"notes":[int(n) for n in v.pitches]} for v in engine.voicing_track],
      "bass":[{"start":int(v.time)*20,"duration":int(v.duration)*20,"midi":int(v.pitch)} for v in engine.bass_track]}

def chameleon(song, idiom_name, mode=None):
    base,revision=verified("chameleon")
    allowed={p.stem for p in (base/"static/trained_idioms").glob("*.pickle")}
    if idiom_name not in allowed:raise ValueError("Unknown original idiom")
    os.chdir(base)
    for name in ("CM_auxiliary","CM_generate","CM_train","CM_logging","CM_blending"):
        sys.path.insert(0,str(base/name))
    import numpy as np
    import pickle
    import CM_TR_TrainingIdiom_class
    import CM_GN_cHMM_functions as hmm
    # Verified author-supplied data, loaded ONLY in this isolated process.
    with (base/"static/trained_idioms"/(idiom_name+".pickle")).open("rb") as f: idiom=pickle.load(f)
    seq,melody=validate(song)
    key=int(song.get("key",0))
    if not 0<=key<12:raise ValueError("Invalid key")
    # Input adapter: one histogram per actual chord span. The original
    # observation likelihood and constrained Viterbi are called unchanged.
    available={k:v for k,v in idiom.modes.items() if len(v.gct_info.gcts_labels)>1}
    if not available:raise ValueError("No usable trained mode")
    if mode is None:
        mode=max(available,key=lambda k:len(available[k].gct_info.gcts_labels))
    c=available[mode].gct_info
    segments=[];start=0
    important=set(song.get("importantStarts",[]))
    for chord in seq:
        end=start+round(chord["beats"]*480)
        pitches=[(n["midi"]-key)%12 for n in melody if n["start"]<end and n["start"]+n["duration"]>start]
        accented=[(n["midi"]-key)%12 for n in melody if start<=n["start"]<end and n["start"] in important]
        segments.append(SimpleNamespace(relative_pcp=np.bincount(pitches,minlength=12),important_relative_pcp=np.bincount(accented,minlength=12)))
        start=end
    obs=hmm.get_obs_probs(segments,c.gcts_relative_pcs,c.gcts_probabilities)
    fixed=song.get("fixedGCT",{})
    # Preserve optional exact GCT states at arbitrary boundaries, using
    # the authors' original constrained solver independently on each span.
    anchors={int(i):c.gcts_labels.index(label) for i,label in fixed.items()}
    if any(i<0 or i>=len(seq) for i in anchors):raise ValueError("Invalid constraint index")
    if len(seq)==1:
        if 0 in anchors:idx=anchors[0]
        else:idx=int(np.argmax(obs[:,0]*c.gcts_initial_probabilities))
        import CM_Misc_Aux_functions as maf
        gcts=[maf.str2np(c.gcts_labels[idx])];labels=[c.gcts_labels[idx]]
    else:
        boundaries=sorted({0,len(seq)-1,*anchors})
        gcts=[];labels=[]
        for a,b in zip(boundaries,boundaries[1:]):
            gs,ls,_,_=hmm.apply_cHMM_with_constraints(obs[:,a:b+1],c,[a,b],[anchors.get(a,-1),anchors.get(b,-1)])
            gcts.extend(gs if a==0 else gs[1:]);labels.extend(ls if a==0 else ls[1:])
    if len(gcts)!=len(seq):raise ValueError("Unexpected path length")
    result=[]
    for original,gct,label in zip(seq,gcts,labels):
        root=(int(gct[0])+key)%12
        ns=sorted({48+root+int(i) for i in gct[1:]})
        if not ns or not all(0<=n<=127 for n in ns):raise ValueError("Invalid GCT realization")
        result.append({"beats":original["beats"],"root":root,"notes":ns,"gct":str(label)})
    return {"engine":"chameleon","revision":revision,"idiom":idiom_name,"mode":mode,"scope":"original cHMM and original trained idiom; GCT realization adapter, no original cadence/blending/BBVL yet","seq":result,"melody":melody}

def continuator(song,seed,limit):
    base,revision=verified("continuator")
    sys.path.insert(0,str(base))
    from ctor.sequence_model import SequenceModel
    model=SequenceModel(kmax=3,seed=seed)
    with gzip.open(base/"data/chord_sequences.txt.gz","rt",encoding="utf-8") as f:
        stream=f if limit==0 else itertools.islice(f,limit)
        model.learn_sequences([chord.strip() for chord in line.split(";")[1:-1]] for line in stream)
    length=int(song.get("length",4))
    constraints={int(i):label for i,label in song.get("constraints",{"0":"C",str(length-1):"C"}).items()}
    seq=model.sample_sequence(length,constraints=constraints)
    if seq is None:raise ValueError("Original Continuator found no solution")
    return {"engine":"continuator","revision":revision,"scope":"original constrained chord generation; melody integration pending","chords":seq,"constraints":constraints}

if __name__=="__main__":
    p=argparse.ArgumentParser()
    p.add_argument("engine",choices=["jazzify","chameleon","continuator"])
    p.add_argument("input",type=pathlib.Path)
    p.add_argument("output",type=pathlib.Path)
    p.add_argument("--style",choices=["swing","bossa"],default="swing")
    p.add_argument("--idiom",default="Jazz")
    p.add_argument("--mode")
    p.add_argument("--seed",type=int,default=0)
    p.add_argument("--limit",type=int,default=256)
    a=p.parse_args()
    data=json.loads(a.input.read_text(encoding="utf-8"))
    output=a.output.resolve()
    with contextlib.redirect_stdout(sys.stderr):
        if a.engine=="jazzify":result=jazzify(data,a.style,a.seed)
        elif a.engine=="chameleon":result=chameleon(data,a.idiom,a.mode)
        else:result=continuator(data,a.seed,a.limit)
    output.parent.mkdir(parents=True,exist_ok=True)
    output.write_text(json.dumps(result,ensure_ascii=False,indent=2),encoding="utf-8")
