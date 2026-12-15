import base64
import io
import json
import os
from PIL import Image, ImageOps

script_dir = os.path.dirname(os.path.abspath(__file__))
assets_dir = os.path.abspath(os.path.join(script_dir, '..', 'assets'))
cache_path = os.path.join(script_dir, '.inline-assets-cache.json')


def raw_png_data_uri(path):
    with open(path, 'rb') as f:
        return 'data:image/png;base64,' + base64.b64encode(f.read()).decode('ascii')


def encode_png(path, max_w=None, max_h=None, square=None):
    with Image.open(path) as im:
        im = ImageOps.exif_transpose(im).convert('RGBA')
        if square:
            im = im.resize((square, square), Image.Resampling.LANCZOS)
        elif max_w or max_h:
            w, h = im.size
            mw = max_w or w
            mh = max_h or h
            scale = min(mw / w, mh / h, 1.0)
            if scale < 1.0:
                im = im.resize((round(w * scale), round(h * scale)), Image.Resampling.LANCZOS)
        buf = io.BytesIO()
        im.save(buf, format='PNG', optimize=True)
        return 'data:image/png;base64,' + base64.b64encode(buf.getvalue()).decode('ascii')


def encode_jpeg(path, max_w=None, max_h=None, quality=88):
    with Image.open(path) as im:
        im = ImageOps.exif_transpose(im).convert('RGB')
        if max_w or max_h:
            w, h = im.size
            mw = max_w or w
            mh = max_h or h
            scale = min(mw / w, mh / h, 1.0)
            if scale < 1.0:
                im = im.resize((round(w * scale), round(h * scale)), Image.Resampling.LANCZOS)
        buf = io.BytesIO()
        im.save(buf, format='JPEG', quality=quality, optimize=True)
        return 'data:image/jpeg;base64,' + base64.b64encode(buf.getvalue()).decode('ascii')


assets = {
    'logo': encode_png(os.path.join(assets_dir, 'v1-reference', 'logo.png'), square=256),
    'v1Home': raw_png_data_uri(os.path.join(assets_dir, 'v1-reference', 'v1-home.png')),
    'v1Menu': raw_png_data_uri(os.path.join(assets_dir, 'v1-reference', 'v1-menu.png')),
    # Keep the 6 original 455x983 simulator PNGs byte-faithful as specified in deck-outline.md
    'v2HomeLight': raw_png_data_uri(os.path.join(assets_dir, 'v2-screenshots', 'v2-home-light.png')),
    'v2HomeDark': raw_png_data_uri(os.path.join(assets_dir, 'v2-screenshots', 'v2-home-dark.png')),
    'v2MenuLight': raw_png_data_uri(os.path.join(assets_dir, 'v2-screenshots', 'v2-menu-light.png')),
    'v2MenuDark': raw_png_data_uri(os.path.join(assets_dir, 'v2-screenshots', 'v2-menu-dark.png')),
    'v2BudgetLight': raw_png_data_uri(os.path.join(assets_dir, 'v2-screenshots', 'v2-budget-light.png')),
    'v2BudgetDark': raw_png_data_uri(os.path.join(assets_dir, 'v2-screenshots', 'v2-budget-dark.png')),
    'v1ArchLight': encode_jpeg(os.path.join(assets_dir, 'v1-reference', 'v1-arch-light.png'), max_w=1080, quality=86),
    'v1ArchDark': encode_jpeg(os.path.join(assets_dir, 'v1-reference', 'v1-arch-dark.png'), max_w=1080, quality=86),
}

# Optional visual & video poster assets: inline as JPEG Data URI when present, skip silently if absent.
optional_jpeg_specs = [
    ('west1LunchHero', os.path.join(assets_dir, 'generated', 'west1-lunch-hero.jpg'), 1600, 86),
    ('canteenAtmosphere', os.path.join(assets_dir, 'generated', 'canteen-atmosphere-wide.jpg'), 1600, 84),
    ('videoPoster', os.path.join(assets_dir, 'video-poster.jpg'), 1920, 88),
]

optional_included = []
optional_skipped = []
for asset_key, asset_path, max_w, quality in optional_jpeg_specs:
    if os.path.isfile(asset_path):
        assets[asset_key] = encode_jpeg(asset_path, max_w=max_w, quality=quality)
        optional_included.append(asset_key)
    else:
        optional_skipped.append(asset_key)

with open(cache_path, 'w', encoding='utf-8') as f:
    json.dump(assets, f, ensure_ascii=False)

print(
    f'PACK_ASSETS_OK bytes={os.path.getsize(cache_path)} keys={len(assets)} '
    f'optional_included={",".join(optional_included) or "none"} '
    f'optional_skipped={",".join(optional_skipped) or "none"}'
)
