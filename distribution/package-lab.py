import hashlib, json, os, pathlib, re, zipfile
root = pathlib.Path("android-host/app/src/main/assets")
dist = pathlib.Path("dist-lab")
dist.mkdir(exist_ok=True)
config = json.loads(pathlib.Path("distribution/lab-version.json").read_text())
version = config["version"]
assert re.fullmatch(r"[0-9]{1,5}\.[0-9]{1,5}\.[0-9]{1,5}", version)
files = sorted(root.iterdir())
assert 0 < len(files) <= 128
assert {"index.html", "lab.css", "lab.js", "harmonic-map.js", "chord-audio.js"} <= {p.name for p in files}
assert sum(p.stat().st_size for p in files) <= 16 * 1024 * 1024
with zipfile.ZipFile(dist / "lab.zip", "w", compression=zipfile.ZIP_DEFLATED) as z:
    for f in files:
        assert f.is_file() and not f.is_symlink() and len(f.name) <= 100
        assert re.fullmatch(r"[A-Za-z0-9_-]+\.(html|css|js|json|svg|png|webp|woff2)", f.name)
        data = f.read_bytes()
        if f.name == "index.html":
            data = data.decode().replace("LAB embarcado 0.1.4", "LAB " + version).encode()
        z.writestr(f.name, data)
data = (dist / "lab.zip").read_bytes()
assert 0 < len(data) <= 8 * 1024 * 1024
manifest = dict(schema=1, version=version, minHost=config["minHost"], commit=os.environ["GITHUB_SHA"], sha256=hashlib.sha256(data).hexdigest(), size=len(data), notes=config["notes"])
assert re.fullmatch(r"[a-f0-9]{40}", manifest["commit"])
(dist / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=False), encoding="utf-8")
assert (dist / "manifest.json").stat().st_size <= 8192
print(manifest)
