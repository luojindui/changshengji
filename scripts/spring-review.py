"""Check the handoff from idle rewards to deliberate player decisions."""
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

donate='--donate' in sys.argv
width=320 if donate else 390
result='新芽冒头了' if donate else '泉水通了'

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
    def tab(n):
        page.locator('nav button').nth(n).tap()
    tab(1)
    tap('播种')
    resume(61)
    tap('继续修行')
    tab(1)
    tap('收获 × 3')
    tap('沈青禾来信 · 断泉 →')
    story=page.locator('#spring')
    story.wait_for()
    story.evaluate("e=>e.scrollIntoView({block:'center'})")
    page.screenshot(path=f'dist/spring-{width}.png')
    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
    story.get_by_text('赠灵草' if donate else '请赵无极引水',exact=False).tap()
    assert ('护住了苗根' if donate else '寻找泉眼') in story.inner_text()
    resume(28800)
    assert result in page.locator('.ledger').locator('..').inner_text()
    tap('查看断泉后续 →')
    assert '回礼已入账' in story.inner_text()
    page.reload()
    tab(0)
    assert result in story.inner_text()
    story.locator('button').last.tap()
    assert '沈青禾' in page.locator('.world').inner_text()
    assert not errors,errors
    print('PASS: first harvest, request, eight hours, reload, biography',width,result)
    browser.close()
