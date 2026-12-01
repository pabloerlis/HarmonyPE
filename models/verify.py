import json, hashlib, pathlib
root=pathlib.Path(__file__).parent
for p in json.loads((root/'catalog.json').read_text())['packs']:
    b=(root/'packs'/(p['id']+'.json')).read_bytes()
    assert len(b)==p['size'] and hashlib.sha256(b).hexdigest()==p['sha256'],p['id']
print('Catalog verified')
