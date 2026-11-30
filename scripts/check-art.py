"""Check that every image in dist/art is complete and decodes. Run before committing art.

Catches files that were truncated or saved as text (for example a tool's
"truncated output" warning base64-decoded into a .webp).
"""
from pathlib import Path
import struct
import sys

from PIL import Image

art = Path(__file__).resolve().parents[1] / 'dist' / 'art'
failures = []
for path in sorted(art.iterdir()):
    if path.suffix.lower() not in {'.webp', '.png', '.jpg', '.jpeg'}:
        continue
    data = path.read_bytes()
    problem = None
    if path.suffix.lower() == '.webp':
        if data[:4] != b'RIFF' or data[8:12] != b'WEBP':
            problem = 'not a WebP file (missing RIFF/WEBP header)'
        else:
            declared = struct.unpack('<I', data[4:8])[0] + 8
            if declared != len(data):
                problem = f'truncated: header declares {declared} bytes, file has {len(data)}'
    if not problem:
        try:
            with Image.open(path) as image:
                image.load()
        except Exception as error:  # noqa: BLE001 - report any decode failure
            problem = f'does not decode: {error}'
    print(('FAIL ' if problem else 'ok   ') + path.name + (f' - {problem}' if problem else ''))
    if problem:
        failures.append(path.name)

sys.exit(1 if failures else 0)
