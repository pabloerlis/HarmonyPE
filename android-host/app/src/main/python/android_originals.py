"""Android-only bridge to verified original engines. No heuristic fallback."""
import json
import os
import pathlib
import sys
import time
import threading

import acquire
import run_original

LOCK = threading.Lock()

def _configure(root):
    cache = pathlib.Path(root).resolve() / "original-engines"
    cache.mkdir(parents=True, exist_ok=True)
    acquire.CACHE = cache
    run_original.CACHE = cache
    os.environ["MPLBACKEND"] = "Agg"
    os.environ["MPLCONFIGDIR"] = str(cache / "matplotlib")
    return cache

def install(root, engine):
    if engine not in ("jazzify", "chameleon"):
        raise ValueError("Motor ainda não habilitado no Android")
    with LOCK:
        _configure(root)
        acquire.acquire(engine)
        _, revision = run_original.verified(engine)
        return revision

def run(root, engine, style, song_json):
    with LOCK:
        cache = _configure(root)
        if engine not in ("jazzify", "chameleon"):
            raise ValueError("Motor ainda não habilitado no Android")
        song = json.loads(song_json) if song_json else json.loads(
            (acquire.ROOT / "fixture.json").read_text(encoding="utf-8"))
        if len(song.get("seq", [])) > 512 or len(song.get("melody", [])) > 16000:
            raise ValueError("Limite experimental: 512 acordes e 16000 notas")
        if engine == "jazzify" and style not in ("swing", "bossa"):
            raise ValueError("Estilo inválido")
        path_before = sys.path[:]
        cwd_before = os.getcwd()
        start = time.monotonic()
        try:
            if engine == "jazzify":
                result = run_original.jazzify(song, style, 0)
            else:
                result = run_original.chameleon(song, style)
            if result["melody"] != song["melody"]:
                raise ValueError("Melodia alterada")
            if [c["beats"] for c in result["seq"]] != [c["beats"] for c in song["seq"]]:
                raise ValueError("Duração alterada")
            result["elapsedMs"] = round((time.monotonic()-start)*1000)
            return json.dumps(result, ensure_ascii=False)
        finally:
            sys.path[:] = path_before
            os.chdir(cwd_before)
            # Avoid keeping conflicting upstream top-level modules on successive runs.
            for name, module in list(sys.modules.items()):
                origin = getattr(module, "__file__", None)
                if origin and str(origin).startswith(str(cache) + os.sep):
                    sys.modules.pop(name, None)
