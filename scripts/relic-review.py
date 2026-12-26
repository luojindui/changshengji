"""Check the handoff from idle rewards to deliberate player decisions."""
from pathlib import Path
from game_ui import GameUI
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(channel='chrome', headless=True)
    page = browser.new_page(viewport={'width':390,'height':844},has_touch=True)
    page.set_default_timeout(12000)
    page.add_init_script('window.clock=Number(sessionStorage.clock)||1798000000000;Date.now=()=>window.clock')
    errors = []
    page.on('pageerror',lambda err: errors.append(str(err)))
    page.goto(Path('dist/play.html').resolve().as_uri())
    ui=GameUI(page)
    tap=ui.text
    tab=ui.tab
    def resume(seconds):
        page.evaluate("""n=>{
          Object.defineProperty(document,'hidden',{configurable:true,value:true})
          document.dispatchEvent(new Event('visibilitychange'))
          clock+=1000*n
          sessionStorage.clock=clock
          delete document.hidden
          document.dispatchEvent(new Event('visibilitychange'))
        }""", seconds)
        page.locator('.homecoming').wait_for()
    ui.create('青云山上白云深处客')
    tab(2)
    ui.section('鉴器')
    page.on('dialog',lambda dialog:dialog.accept())
    setting=page.locator('.tempering select')
    setting.select_option('2')
    resume(28800)
    ui.section('收获','.homecoming')
    assert '已自动分解' in page.locator('.ledger + p').inner_text()
    tap('继续修行')
    tab(2)
    ui.section('装备')
    ui.press(page.locator('.item').first)
    ui.section('鉴器')
    def expand():
        button=page.locator('.tempering button').filter(has_text='查看全部')
        if button.count(): ui.press(button)
    expand()
    tap('锁定')
    heading=page.locator('.tempering h2')
    def dust():
        ui.reveal(heading)
        return int(heading.inner_text().split()[-1])
    before=dust()
    ui.button('再铸',page.locator('.tempering'))
    notice=page.locator('.tempering [aria-live=polite].note')
    notice.wait_for()
    assert '新铸' in notice.inner_text()
    assert dust()==before-30
    ui.section('流派')
    tap('雷修')
    tap('应用到下场战斗')
    page.reload()
    tab(2)
    ui.section('鉴器')
    after=dust()
    assert setting.input_value()=='2' and after==before-30
    expand()
    assert page.get_by_text('解锁',exact=True).count()==1
    ui.reveal(heading)
    page.screenshot(path='dist/relic-390.png')
    ui.section('流派')
    assert 'on' in page.get_by_text('雷修',exact=True).get_attribute('class').split()
    assert not errors,errors
    print('8h / lock / recast / school / reload OK',before,after)
    browser.close()
