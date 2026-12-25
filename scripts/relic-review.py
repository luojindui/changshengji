"""Check the handoff from idle rewards to deliberate player decisions."""
from pathlib import Path
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(channel='chrome', headless=True)
    page = browser.new_page(viewport={'width':390,'height':844},has_touch=True)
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
    page.locator('nav button').nth(2).tap()
    page.on('dialog',lambda dialog:dialog.accept())
    setting=page.locator('.tempering select')
    setting.select_option('2')
    resume(28800)
    assert '已自动分解' in page.locator('.ledger + p').inner_text()
    tap('继续修行')
    page.locator('nav button').nth(2).tap()
    page.locator('.item').first.tap()
    def expand():
        button=page.locator('.tempering button').filter(has_text='查看全部')
        if button.count(): button.tap()
    expand()
    tap('锁定')
    heading=page.locator('.tempering h2')
    dust=lambda:int(heading.inner_text().split()[-1])
    before=dust()
    page.locator('.tempering button').filter(has_text='再铸').tap()
    assert dust()==before-30
    assert '新铸' in page.locator('.tempering').inner_text()
    tap('雷修')
    tap('应用到下场战斗')
    page.reload()
    page.locator('nav button').nth(2).tap()
    assert setting.input_value()=='2' and dust()==before-30
    expand()
    assert page.get_by_text('解锁',exact=True).count()==1
    assert 'on' in page.get_by_text('雷修',exact=True).get_attribute('class').split()
    heading.scroll_into_view_if_needed()
    page.screenshot(path='dist/relic-390.png')
    assert not errors,errors
    print('8h / lock / recast / school / reload OK',before,dust())
    browser.close()
