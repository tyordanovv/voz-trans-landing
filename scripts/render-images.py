"""Renders social preview images, icons and the static map poster into public/.
Run after `node build.mjs` (it needs .cache/ and dist/assets/fonts). Requires Python Playwright + Chrome.
Usage: python3 scripts/render-images.py
"""
import http.server, threading, functools, os, json, io
from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
os.chdir(ROOT)
(Path('public')).mkdir(exist_ok=True)
# fonts for the OG page, pointing at the built font files
css = Path('.cache/fonts.css').read_text().replace('__BASE__', '/dist/')
Path('.cache/fonts-og.css').write_text(css)

handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(ROOT))
class Quiet(handler.func):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=str(ROOT)))
port = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()

langs = [p.stem.replace('og-', '') for p in Path('.cache').glob('og-*.json')]
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    pg = b.new_page(viewport={'width': 1200, 'height': 630}, device_scale_factor=1)
    for lang in langs:
        pg.goto(f'http://127.0.0.1:{port}/scripts/og.html?lang={lang}')
        pg.wait_for_selector('body[data-ready="1"]')
        Path('public/assets').mkdir(parents=True, exist_ok=True)
        Image.open(io.BytesIO(pg.locator('#og').screenshot())).convert('RGB').save(f'public/assets/og-{lang}.jpg', 'JPEG', quality=88, optimize=True, progressive=True)
    # map posters: the real 3D hero, captured without text (shown when WebGL is missing or software-only)
    hide = '.hero,.route,.hdr,.stage__shade,.stage__labels,.hud,.toast,.skip,.pricebar{visibility:hidden!important}'
    for name, vw, vh, dpr, mobile in [('map-wide', 1600, 1000, 1, False), ('map-tall', 430, 932, 2, True)]:
        ctx = b.new_context(viewport={'width': vw, 'height': vh}, device_scale_factor=dpr, is_mobile=mobile, has_touch=mobile)
        p2 = ctx.new_page()
        p2.goto(f'http://127.0.0.1:{port}/dist/?map=poster', wait_until='networkidle')
        p2.wait_for_selector('.stage.is-live', timeout=20000)
        p2.add_style_tag(content=hide)
        p2.wait_for_timeout(2500)
        png = p2.locator('.stage__sticky').screenshot()
        Image.open(io.BytesIO(png)).convert('RGB').save(f'public/assets/{name}.webp', 'WEBP', quality=80, method=6)
        ctx.close()
    # icons
    logo = Path('.cache/logo.svg').read_text()
    square = logo.replace('<rect x="1" y="1" width="30" height="30" rx="7" fill="#0c4da2"/>', '<rect width="32" height="32" fill="#0c4da2"/>')
    for name, size, svg, transparent in [('favicon-32.png', 32, logo, True), ('icon-192.png', 192, square, False), ('icon-512.png', 512, square, False), ('apple-touch-icon.png', 180, square, False)]:
        pg.set_viewport_size({'width': size, 'height': size})
        pg.set_content(f'<html><body style="margin:0;background:transparent">{svg.replace("<svg ", f"<svg width=\"{size}\" height=\"{size}\" ")}</body></html>')
        pg.screenshot(path=f'public/{name}', omit_background=transparent, clip={'x': 0, 'y': 0, 'width': size, 'height': size})
    b.close()
srv.shutdown()
print('rendered:', sorted(str(p) for p in Path('public').rglob('*.*')))
