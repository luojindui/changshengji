"""Exercise mobile chronicle choices and offline settlement."""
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
    tap('收起')
    page.locator('nav button').nth(3).tap()
    card=page.locator('.annals')
    tap('济世')
    resume(130)
    tap('继续修行')
    card.evaluate("e=>e.scrollIntoView({block:'center'})")
    page.screenshot(path='dist/annals-390.png')
    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
    resume(28800)
    report=page.locator('.ledger').locator('..')
    assert '山河纪事 · 16 篇' in report.inner_text()
    report.get_by_text('查看纪事 · 本次乡望 +38',exact=False).tap()
    card.locator('summary').filter(has_text='结局图鉴').tap()
    assert '6 / 12' in card.inner_text()
    tap('换灵草 ×4')
    assert '乡望 32' in card.inner_text()
    tap('纪事卷宗 →')
    assert page.locator('[aria-label="事件筛选"]').input_value()=='6'
    assert not errors,errors
    print('PASS: 16 stories, 6 endings, 38 renown, exchange, archive')
    browser.close()
