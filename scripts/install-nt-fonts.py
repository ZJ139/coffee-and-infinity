#!/usr/bin/env python3
"""Install the pinned upstream NewTX runtime in the checkout, without network."""
from pathlib import Path
from zipfile import ZipFile
import hashlib
R=Path(__file__).resolve().parents[1]
z=R/'assets/fonts/newtx/newtx-runtime.zip'
expected='bbe07d4ad91ade9f61326e59f2f3bf389b4ace1c0c1ef2e8c85377e4e2535f4e'
if hashlib.sha256(z.read_bytes()).hexdigest()!=expected: raise RuntimeError('NewTX archive checksum mismatch')
root=R/'.nt-texmf'
folders={'tex':'tex/latex/newtx','enc':'fonts/enc/dvips/newtx','map':'fonts/map/dvips/newtx','opentype':'fonts/opentype/public/newtx','tfm':'fonts/tfm/public/newtx','type1':'fonts/type1/public/newtx','vf':'fonts/vf/public/newtx'}
with ZipFile(z) as archive:
 for item in archive.infolist():
  parts=Path(item.filename).parts
  if len(parts)==3 and parts[0]=='newtx' and parts[1] in folders and not item.is_dir():
   dest=root/folders[parts[1]]/parts[2];dest.parent.mkdir(parents=True,exist_ok=True)
   dest.write_bytes(archive.read(item))
for f in (R/'assets/fonts/newtx/dependencies').rglob('*'):
 if f.suffix in ['.tex','.sty']:
  dest=root/'tex/latex/newtx-dependencies'/f.name;dest.parent.mkdir(parents=True,exist_ok=True);dest.write_bytes(f.read_bytes())
print('Installed pinned NewTX runtime')
