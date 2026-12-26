"""Check the handoff from idle rewards to deliberate player decisions."""
import sys
from pathlib import Path
from game_ui import GameUI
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
    tap('收起')
    tab(1)
    tap('播种')
    resume(61)
    tap('继续修行')
    tab(1)
    tap('收获 × 3')
    tap('沈青禾来信 · 断泉 →')
    story=page.locator('#spring')
    story.wait_for()
    ui.check_bounds('spring')
    page.screenshot(path=f'dist/spring-{width}.png')
    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
    ui.button('赠灵草' if donate else '请赵无极引水',page.locator('.gazette'))
    assert ('护住了苗根' if donate else '寻找泉眼') in story.inner_text()
    tap('查看沈青禾行迹 →')
    task=page.locator('.spring-task')
    assert '断泉委托' in task.inner_text()
    assert ('已赠灵草护苗' if donate else '已托赵无极引水') in task.inner_text()
    assert ('3 分' if donate else '5 分') in task.inner_text()
    if not donate:
        ui.button('赵无极',page.locator('.roster'))
        assert '已托赵无极引水' in task.inner_text()
    tap('查看信件')
    resume(28800)
    ui.section('见闻','.homecoming')
    assert result in page.locator('.homecoming').inner_text()
    ui.section('归山','.homecoming')
    tap('查看断泉后续 →')
    assert '回礼已入账' in story.inner_text()
    page.reload()
    ui.ready()
    ui.shortcut('见闻')
    ui.section('断泉')
    assert result in story.inner_text()
    tap('查看沈青禾行迹 →')
    assert '沈青禾' in page.locator('.world').inner_text()
    assert '回礼已入账' in task.inner_text()
    assert not errors,errors
    print('PASS: first harvest, request, eight hours, reload, biography',width,result)
    browser.close()
