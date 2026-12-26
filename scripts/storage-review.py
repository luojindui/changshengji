"""Run against a built single file in a disposable Chrome context."""
import json
from pathlib import Path
import sys
from game_ui import GameUI
from playwright.sync_api import sync_playwright

url = Path(sys.argv[1] if len(sys.argv) > 1 else 'dist/play.html').resolve().as_uri()
with sync_playwright() as pw:
    browser = pw.chromium.launch(channel='chrome', headless=True)
    context = browser.new_context(accept_downloads=True)
    context.add_init_script("Date.now=()=>Number(localStorage.testTime||1798000000000)")
    page = context.new_page()
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(url)
    page.set_default_timeout(8000)
    ui=GameUI(page,touch=False)
    ui.create()

    def export():
        ui.utility('存档')
        with page.expect_download() as event:
            ui.text('导出存档')
        page.locator('.paper .dismiss').click()
        return json.loads(event.value.path().read_text(encoding='utf8'))

    def upload(data):
        body = data if isinstance(data, bytes) else json.dumps(data).encode()
        page.locator('input[type=file]').set_input_files(
            dict(name='fixture.json', mimeType='application/json', buffer=body))

    start = export()
    other = context.new_page()
    other.goto(url)
    other.locator('main[data-owner=false]').wait_for()
    other.locator('nav button').first.click()
    other.locator('main fieldset:disabled').wait_for()
    other.locator('.sheet-title').get_by_text('另一页面正在运行 · 只读', exact=False).wait_for()
    other.close()
    for bad in (b'{', dict(start, version=999), dict(start, action='unknown'),
                dict(start, visits=[0, 1, 2, 4])):
        upload(bad)
        page.locator('.notice').click()
        assert export() == start

    old = start.copy()
    del old['profile']
    old.pop('visits', None)
    old.pop('spring', None)
    old.pop('encounters', None)
    old.pop('karma', None)
    old.pop('annals', None)
    old.pop('artifact', None)
    old.pop('relics', None)
    page.on('dialog', lambda dialog: dialog.accept())
    upload(old)
    page.locator('.caption').filter(has_text='洛尘').wait_for()
    ui.ready()
    assert export()['profile']['guide'] is False
    assert export()['visits'] == [0, 0, 0, 0]
    page.evaluate("""()=>{
      Object.defineProperty(document,'hidden',{configurable:true,value:true})
      document.dispatchEvent(new Event('visibilitychange'))
      localStorage.testTime=Date.now()+28800000
      delete document.hidden
      document.dispatchEvent(new Event('visibilitychange'))
      document.dispatchEvent(new Event('visibilitychange'))
    }""")
    page.locator('.homecoming').wait_for()
    ui.section('收获','.homecoming')
    page.locator('.ledger').first.wait_for()
    assert page.locator('.ledger div').count()==8
    page.get_by_text('继续修行', exact=True).click()
    after = export()
    assert after['t'] == start['t'] + 28800
    page.reload()
    ui.ready()
    assert not page.locator('.homecoming').count()
    assert after == export()
    assert not errors, errors
    browser.close()
    print('PASS: readonly tab, invalid imports, legacy migration, 8h resume, reload')
