"""Check the handoff from idle rewards to deliberate player decisions."""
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
    resume(30)
    tap('继续修行')
    tab(3)
    card=page.locator('.errand')
    card.evaluate("e=>e.scrollIntoView({block:'center'})")
    page.screenshot(path='dist/encounters-390.png')
    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
    card.get_by_text('送灵草',exact=False).tap()
    assert '灵草已送出' in card.inner_text()
    page.evaluate("sessionStorage.setItem('resumeAt',String(clock))")
    page.reload()
    page.evaluate("clock=Number(sessionStorage.getItem('resumeAt'))")
    tab(3)
    assert '灵草已送出' in card.inner_text()
    tap('查看同行记录 →')
    assert page.locator('[aria-label="事件筛选"]').input_value()=='4'
    assert '送来一株灵草' in page.locator('.history').inner_text()
    resume(90)
    report=page.locator('.ledger').locator('..').inner_text()
    assert '受你相助' in report and '山中同行 · 1 次' in report,report
    tap('继续修行')
    resume(28800)
    report=page.locator('.ledger').locator('..')
    assert '山中同行 · 48 次' in report.inner_text()
    report.locator('button').filter(has_text='行迹').first.tap()
    page.locator('.world .bio').wait_for()
    assert not errors,errors
    print('PASS: sponsor, reload, settlement, 48 offline events, profile')
    browser.close()
