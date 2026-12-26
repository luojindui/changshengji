"""Check the handoff from idle rewards to deliberate player decisions."""
from pathlib import Path
from game_ui import GameUI
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(channel='chrome', headless=True)
    page = browser.new_page(viewport={'width':390,'height':844},has_touch=True)
    page.set_default_timeout(12000)
    page.add_init_script('window.clock=1798000000000;Date.now=()=>window.clock')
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
          delete document.hidden
          document.dispatchEvent(new Event('visibilitychange'))
        }""", seconds)
        page.locator('.homecoming').wait_for()
    ui.create('青云山上白云深处客')
    tab(2)
    ui.section('行囊')
    assert '仅试用' in page.locator('.pouch').first.inner_text()
    ui.section('试剑')
    ui.button('推演结果')
    assert '当前境界 · 凡人' in page.locator('.duel-title').inner_text()
    ui.button('调整',page.locator('.spar'))
    tap('预演金丹法宝 →')
    page.locator('.soul .forms button').nth(2).tap()
    ui.section('试剑')
    tap('试配赤纹剑 · 仅试用')
    ui.button('推演结果')
    assert '引星铃' in page.locator('.spar').inner_text()
    ui.button('调整',page.locator('.spar'))
    assert page.get_by_text('应用到下场战斗',exact=True).is_disabled()
    tap('还原')
    resume(3600)
    assert '已可筑基' in page.locator('.invitation').inner_text()
    assert '突破前不再增长' in page.locator('.invitation').inner_text()
    page.screenshot(path='dist/return-390.png')
    friend=page.locator('.friend-update')
    assert friend.is_visible() and '林晚舟采得灵芝' in friend.inner_text()
    friend.tap()
    page.locator('.bio').wait_for()
    assert '林晚舟' in page.locator('.bio').inner_text()
    ui.utility('设置')
    tap('回看归来结算')
    ui.section('战利品','.homecoming')
    assert 0 < page.locator('.drop-choice').count() <= 3
    page.locator('.drop-choice').first.tap()
    page.locator('.forge').wait_for()
    assert '方案尚未应用' in page.locator('.forge [role=status]').inner_text()
    ui.utility('设置')
    tap('回看归来结算')
    tap('前往确认突破')
    button=page.get_by_text('消耗 3 灵砂 · 筑基',exact=True)
    button.wait_for()
    assert button.evaluate('b=>b===document.activeElement')
    button.tap()
    page.locator('.caption').filter(has_text='筑基初期').wait_for()
    ui.utility('设置')
    tap('回看归来结算')
    assert page.locator('.invitation').count()==0
    assert not errors,errors
    browser.close()
    print('PASS: mobile preview, offline loot, manual confirmation, stale action guard')
