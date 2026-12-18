"""Bundle only public, offline material. Run node build.mjs first."""
from pathlib import Path
import hashlib, zipfile

root = Path(__file__).resolve().parent
docs = root / 'docs'
kit = ['README.md', 'README.en.md', 'LICENSE', 'prepare.mjs', 'plan.json', 'results.json',
       'summary.json', 'PROTOCOL.md', 'pairs.csv', 'replay.mjs', 'verify.test.mjs',
       'build.mjs', 'package.py', 'docs/style.css']
downloads = ['plan.json', 'results.json', 'summary.json', 'pairs.csv', 'PROTOCOL.md',
             'pairs-en.json', 'pairs-fr.json', 'atlas-2.zip']

def hashes(folder, names):
    text = ''.join(hashlib.sha256((folder/name).read_bytes()).hexdigest()+'  '+name+'\n' for name in names)
    (folder/'SHA256SUMS.txt').write_text(text, encoding='utf-8')

hashes(root, kit)
with zipfile.ZipFile(docs/'atlas-2.zip', 'w') as archive:
    for name in kit + ['SHA256SUMS.txt']:
        info = zipfile.ZipInfo(name, (2026,12,18,0,0,0))
        archive.writestr(info, (root/name).read_bytes(), compress_type=zipfile.ZIP_DEFLATED)
hashes(docs, downloads)
