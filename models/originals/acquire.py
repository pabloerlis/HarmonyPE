"""Fetch unchanged upstream files for private experiments; no installation into APK."""
import argparse, hashlib, json, pathlib, urllib.request, urllib.parse, time
ROOT = pathlib.Path(__file__).resolve().parent
CAT = json.loads((ROOT / "catalog.json").read_text(encoding="utf-8"))
CACHE = ROOT / ".cache"

def blob_sha(data):
    return hashlib.sha1(b"blob " + str(len(data)).encode() + b"\0" + data).hexdigest()

def acquire(engine_id):
    engine = next(e for e in CAT["engines"] if e["id"] == engine_id)
    dest = CACHE / engine_id
    for item in engine["files"]:
        rel = pathlib.PurePosixPath(item["path"])
        if rel.is_absolute() or ".." in rel.parts:
            raise ValueError("Invalid path")
        path = dest.joinpath(*rel.parts)
        if path.is_file():
            data = path.read_bytes()
            if len(data) == item["size"] and blob_sha(data) == item["gitBlob"]:
                continue
        url = "https://raw.githubusercontent.com/" + engine["repository"] + "/" + engine["revision"] + "/" + urllib.parse.quote(item["path"], safe="/")
        for attempt in range(3):
            try:
                request = urllib.request.Request(url, headers={"User-Agent":"HarmonyPE-originals/1"})
                with urllib.request.urlopen(request, timeout=40) as response:
                    if urllib.parse.urlparse(response.geturl()).hostname != "raw.githubusercontent.com":
                        raise ValueError("Unexpected download origin")
                    data = response.read(item["size"] + 1)
                if len(data) != item["size"] or blob_sha(data) != item["gitBlob"]:
                    raise ValueError("Original Git blob mismatch: " + item["path"])
                break
            except OSError:
                if attempt == 2: raise
                time.sleep(attempt+1)
        path.parent.mkdir(parents=True, exist_ok=True)
        stage = path.with_suffix(path.suffix + ".part")
        stage.write_bytes(data)
        stage.replace(path)
    report = [{"path":i["path"], "sha256":hashlib.sha256((dest/i["path"]).read_bytes()).hexdigest()} for i in engine["files"]]
    (dest / "integrity.json").write_text(json.dumps(report,indent=2),encoding="utf-8")
    print(f"{engine_id}: {len(report)} original files verified")
    return dest

if __name__ == "__main__":
    parser=argparse.ArgumentParser()
    parser.add_argument("engine",choices=[e["id"] for e in CAT["engines"]]+["all"])
    args=parser.parse_args()
    for e in CAT["engines"]:
        if args.engine in ("all",e["id"]): acquire(e["id"])
