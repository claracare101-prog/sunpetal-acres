from pathlib import Path
import base64
import json, mimetypes, sys
from urllib.parse import urlsplit, unquote
sys.path.insert(0, '/home/hatch/workspace/browser-test/venv/lib/python3.12/site-packages')
from playwright.sync_api import sync_playwright
ROOT = Path(__file__).resolve().parents[1]
SHOTS = json.loads((ROOT / 'shots.json').read_text())

def launch(p):
    try:
        b = p.chromium.launch(headless=True, executable_path='/home/hatch/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell', args=['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage'], timeout=15000)
        print('ENGINE chromium', flush=True)
        return b
    except Exception as e:
        print('CHROMIUM UNAVAILABLE:', str(e).splitlines()[0], flush=True)
        b = p.firefox.launch(headless=True, executable_path='/home/hatch/.cache/ms-playwright/firefox-1572/firefox/firefox', timeout=20000)
        print('ENGINE firefox', flush=True)
        return b

def setup(browser):
    page = browser.new_page(viewport={'width': 1280, 'height': 800}, device_scale_factor=1)
    def serve(route):
        url = urlsplit(route.request.url)
        if url.hostname != 'sunpetal.local':
            raise RuntimeError('Unexpected external request: ' + route.request.url)
        rel = unquote(url.path).lstrip('/') or 'index.html'
        path = (ROOT / 'game' / rel).resolve()
        assert path.is_relative_to(ROOT / 'game')
        if not path.is_file():
            route.fulfill(status=404, body='Not found'); return
        mime = mimetypes.guess_type(str(path))[0] or 'application/octet-stream'
        if path.suffix == '.js': mime = 'text/javascript'
        route.fulfill(status=200, body=path.read_bytes(), content_type=mime)
    page.route('**/*', serve)
    return page

with sync_playwright() as p:
    browser = launch(p)
    page = setup(browser)
    errors = []
    page.on('pageerror', lambda e: (errors.append(str(e)), print('PAGE ERROR', str(e), flush=True)))
    page.on('console', lambda m: (errors.append(m.text), print('CONSOLE ERROR', m.text, flush=True)) if m.type == 'error' else None)
    for shot in SHOTS:
        name = shot['name']
        print('Opening', name, flush=True)
        page.goto('http://sunpetal.local/' + shot['query'], wait_until='load', timeout=15000)
        page.wait_for_timeout(1200)
        print('READY?', page.evaluate("({ready:document.documentElement.dataset.ready, screen:__garden.state.screen, day:__garden.day, season:__garden.season})"), flush=True)
        print('ERRORS SO FAR', errors, flush=True)
        assert page.evaluate("document.documentElement.dataset.ready === 'true'")
        page.wait_for_timeout(150)
        (ROOT / 'screenshots').mkdir(exist_ok=True)
        path = ROOT / 'screenshots' / name
        data = page.evaluate("document.getElementById('game').toDataURL('image/jpeg',0.88).split(',')[1]")
        path.write_bytes(base64.b64decode(data))
        print(path.name, path.stat().st_size, flush=True)
    print('ERRORS', json.dumps(errors), flush=True)
    browser.close()
