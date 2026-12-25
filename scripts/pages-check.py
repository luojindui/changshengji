"""Check the public Pages build and play in a clean mobile context."""
import hashlib
import subprocess
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from playwright.sync_api import sync_playwright

url = 'https://luojindui.github.io/changshengji/'
expected = hashlib.sha256(Path('dist/play.html').read_bytes()).hexdigest()
with sync_playwright() as pw:
    browser = pw.chromium.launch(channel='chrome', headless=True)
    page = browser.new_page(viewport={'width':390,'height':844}, has_touch=True)
    errors = []
    page.on('pageerror', lambda err: errors.append(str(err)))
    pool = ThreadPoolExecutor(max_workers=1)
    download = pool.submit(subprocess.check_output, ['curl','-fsSL','--max-time','180',url])
    response = page.goto(url, timeout=150000)
    actual = hashlib.sha256(download.result()).hexdigest()
    pool.shutdown()
    print(response.status, page.title(), actual)
    if response.status != 200 or actual != expected:
        raise SystemExit('Published artifact differs from dist/play.html')
    page.locator('.embark').tap()
    page.get_by_text('去洞府', exact=True).first.tap()
    page.get_by_text('播种', exact=True).first.tap()
    page.get_by_text('浇灌 −15 秒', exact=True).first.tap()
    assert not errors, errors
    print('PASS anonymous mobile: creation, sowing, watering')
    browser.close()
