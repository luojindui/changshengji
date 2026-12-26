"""Verify natural conflict, mediation, and archive access on touch screens."""
from pathlib import Path
from playwright.sync_api import sync_playwright

width=390
with sync_playwright() as pw:
    browser = pw.chromium.launch(channel='chrome', headless=True)
    page = browser.new_page(viewport={'width':width,'height':844},has_touch=True)
    page.set_default_timeout(12000)
    page.add_init_script('window.clock=1798000000000;Date.now=()=>window.clock')
    errors = []
    page.on('pageerror',lambda err: errors.append(str(err)))
    page.goto(Path('dist/play.html').resolve().as_uri())
    def tap(label):
        page.get_by_text(label,exact=True).first.tap()
    def resume(seconds):
        page.evaluate("""n=>{
          Object.defineProperty(document,'hidden',{configurable:true,value:true})
          document.dispatchEvent(new Event('visibilitychange'))
          clock+=1000*n
          delete document.hidden
          document.dispatchEvent(new Event('visibilitychange'))
        }""", seconds)
        page.locator('.ledger').wait_for()
    page.locator('form input').fill('青云山上白云深处客')
    page.locator('.embark').tap()
    tap('去洞府')
    page.get_by_text('播种',exact=True).wait_for()
    tap('收起')
    def tab(n):
        page.locator('nav button').nth(n).tap()
    tab(1)
    tap('播种')
    resume(61)
    tap('继续修行')
    tab(1)
    tap('收获 × 3')
    resume(200)
    assert '眼下失和' in page.locator('.disputes').inner_text()
    tap('查看待调停争端 →')
    card=page.locator('.vendetta')
    assert card.evaluate('e=>e.getBoundingClientRect().top<innerHeight')
    assert '争药失和' in card.inner_text()
    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
    page.screenshot(path='dist/karma-390.png')
    card.get_by_text('煮茶言和',exact=False).first.tap()
    assert '收下你送的灵草' in card.inner_text()
    card.get_by_text('查看恩怨记录 →').tap()
    assert page.locator('[aria-label="事件筛选"]').input_value()=='5'
    assert '争药' in page.locator('.history').inner_text() or '失和' in page.locator('.history').inner_text()
    resume(28800)
    page.locator('.ledger').locator('..').get_by_text('查看恩怨记录 →').tap()
    assert page.locator('[aria-label="事件筛选"]').input_value()=='5'
    assert not errors,errors
    print('PASS: natural conflict, mediation, history, offline report')
    browser.close()
