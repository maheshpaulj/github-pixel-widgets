"""
Turns real vector icons (simple-icons logos + hand-drawn glyphs in
scripts/glyphs.json) into blocky "pixel art" bitmaps: rasterize small,
read back which cells are filled, ship that as lib/pixel-icon-data.js.
Rendered at any display size later, it stays crisp and unmistakably
pixel-art (nearest-neighbor squares), not a smoothed-down vector logo.

Requires: pip install cairosvg pillow
Run scripts/extract-assets.js first so lib/icon-data.js exists.
"""
import json
import os
import cairosvg
from PIL import Image
import io

GRID = 18  # cells per icon — enough detail to stay recognizable, still reads as pixel art

HERE = os.path.dirname(__file__)
LIB = os.path.join(HERE, '..', 'lib')


def rasterize(path, grid=GRID):
    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="{grid}" height="{grid}">
<path d="{path}" fill="#ffffff"/>
</svg>'''
    png_bytes = cairosvg.svg2png(bytestring=svg.encode(), output_width=grid, output_height=grid)
    img = Image.open(io.BytesIO(png_bytes)).convert('RGBA')
    cells = []
    for y in range(grid):
        row = []
        for x in range(grid):
            _, _, _, a = img.getpixel((x, y))
            row.append(1 if a > 110 else 0)
        cells.append(row)
    return cells


def to_compact(cells):
    return [''.join('#' if c else '.' for c in row) for row in cells]


def load_icon_data():
    # lib/icon-data.js is `module.exports = {...};` — strip that JS wrapper
    # to parse the JSON payload without needing a JS runtime here.
    path = os.path.join(LIB, 'icon-data.js')
    with open(path) as f:
        src = f.read()
    json_str = src.split('module.exports = ', 1)[1].rsplit(';', 1)[0]
    return json.loads(json_str)


def main():
    skills = load_icon_data()
    with open(os.path.join(HERE, 'glyphs.json')) as f:
        glyphs = json.load(f)

    out = {}
    for slug, data in {**skills, **glyphs}.items():
        cells = rasterize(data['path'])
        out[slug] = {
            'label': data['label'],
            'hex': data['hex'],
            'grid': GRID,
            'bitmap': to_compact(cells),
        }
        filled = sum(row.count('#') for row in out[slug]['bitmap'])
        print(f"{slug}: {filled}/{GRID*GRID} cells filled")

    js = 'module.exports = ' + json.dumps(out) + ';\n'
    with open(os.path.join(LIB, 'pixel-icon-data.js'), 'w') as f:
        f.write(js)
    print(f"\nwrote lib/pixel-icon-data.js with {len(out)} icons")


if __name__ == '__main__':
    main()
