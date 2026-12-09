"""Rebuild the website's offline download from the HTML being published."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
import sys

folder = Path(sys.argv[1])
files = ['index.html', *[f'{year}.html' for year in range(2020, 2027)], 'fonts-license.txt', '使用说明.txt']
for name in files:
    if not (folder / name).is_file():
        raise FileNotFoundError(folder / name)
archive = folder / 'english-2020-2026-offline.zip'
with ZipFile(archive, 'w', ZIP_DEFLATED, compresslevel=9) as bundle:
    for name in files:
        bundle.write(folder / name, name)
with ZipFile(archive) as bundle:
    assert bundle.testzip() is None
    for name in files:
        assert bundle.read(name) == (folder / name).read_bytes()
print(f'Packaged {len(files)} files: {archive}')
