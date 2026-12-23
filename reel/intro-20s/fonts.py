"""Fetches Switzer (the site's typeface) into fonts/ as TrueType, which the film draws its letters from.
The font's licence allows free commercial use but not redistribution, so it is not kept in the repo.
    pip install fonttools brotli && python fonts.py"""
import glob, os, subprocess, tarfile, tempfile
from fontTools.ttLib import TTFont
here = os.path.dirname(os.path.abspath(__file__)); out = os.path.join(here, 'fonts'); os.makedirs(out, exist_ok=True)
with tempfile.TemporaryDirectory() as d:
    subprocess.run(['npm', 'pack', '--silent', '@carrot-kpi/switzer-font@0.1.0'], cwd=d, check=True)
    with tarfile.open(glob.glob(d + '/*.tgz')[0]) as t: t.extractall(d, filter='data')
    for w in range(100, 1000, 100): f = TTFont(f'{d}/package/files/switzer-latin-{w}-normal.woff2'); f.flavor = None; f.save(f'{out}/switzer-{w}.ttf')
print('Switzer 100–900 ready in', out)
