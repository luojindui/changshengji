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
    assert '当前境界 · 凡人' in page.locator('caption').inner_text()
    assert '仅试用' in page.locator('.pouch').inner_text()
    tap('预演金丹法宝 →')
    page.locator('.soul .forms button').nth(2).tap()
    tap('试配赤纹剑 · 仅试用')
    assert '引星铃' in page.locator('table').inner_text()
    assert page.get_by_text('应用到下场战斗',exact=True).is_disabled()
    tap('还原')
    resume(3600)
    assert '已可筑基' in page.locator('.invitation').inner_text()
    page.screenshot(path='dist/return-390.png')
    assert 0 < page.locator('.drop-choice').count() <= 3
    page.locator('.drop-choice').first.tap()
    page.locator('.forge').wait_for()
    assert '方案尚未应用' in page.locator('.forge [role=status]').inner_text()
    tap('设置')
    tap('回看归来结算')
    tap('前往确认突破')
    button=page.get_by_text('消耗 3 灵砂 · 筑基',exact=True)
    button.wait_for()
    assert button.evaluate('b=>b===document.activeElement')
    button.tap()
    page.locator('.caption').filter(has_text='筑基初期').wait_for()
    tap('设置')
    tap('回看归来结算')
    assert page.locator('.invitation').count()==0
    assert not errors,errors
    browser.close()
    print('PASS: mobile preview, offline loot, manual confirmation, stale action guard')
