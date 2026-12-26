"""Responsive interaction checks against the production single-file build."""
from pathlib import Path
from playwright.sync_api import expect, sync_playwright
from game_ui import GameUI


with sync_playwright() as pw:
    browser=pw.chromium.launch(channel="chrome",headless=True)
    p=browser.new_page(viewport={'width':1200,'height':940},has_touch=True)
    p.set_default_timeout(7500)
    p.add_init_script("window.clock=1798000000000;Date.now=()=>clock")
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.goto(Path('dist/play.html').resolve().as_uri())
    ui=GameUI(p)
    def check(name):
        p.wait_for_timeout(80)
        ui.check_bounds(name)
        if p.viewport_size['width'] in (1200,390):
            p.screenshot(path=f"dist/{name}-{p.viewport_size['width']}.png",timeout=20000)

    p.locator('form input').fill('顾长风')
    ui.press(p.locator('.talent').first)
    for w,h in [(320,680),(390,844),(1200,940)]:
        p.set_viewport_size({'width':w,'height':h})
        check('origin')
    ui.create()
    for w,h in [(320,568),(390,844),(640,320),(1200,940)]:
        p.set_viewport_size({'width':w,'height':h})
        check('guide')
        fold=p.locator('.mission .fold')
        fold.hover()
        assert fold.evaluate("""btn=>{
          const [r,g,b] = getComputedStyle(btn).color.match(/[0-9]+/g).map(Number)
          return innerWidth<=820 || innerHeight<=620 ? Math.max(r,g,b)<120 : Math.min(r,g,b)>160
        }"""), (w,h)
        ui.text('去洞府')
        sow=p.get_by_text('播种',exact=True)
        expect(sow).to_be_focused()
        assert sow.evaluate("""e=>{
          const r=e.getBoundingClientRect()
          return e.contains(document.elementFromPoint(r.x+r.width/2,r.bottom-3))
        }"""),(w,h)
        p.keyboard.press('Escape')
        expect(p.locator('.sheet')).to_have_count(0)
        expect(p.locator('.mission .major')).to_be_focused()
    p.set_viewport_size({'width':1200,'height':940})
    ui.text('收起')
    for w,h in [(1200,940),(390,844),(320,568),(640,320),(768,1024)]:
        p.set_viewport_size({'width':w,'height':h})
        ui.home()
        check('home')
        action=p.locator('.identity b')
        assert action.is_visible() and action.inner_text().strip(' ·'), (w,h)
        assert action.evaluate("el=>el.getBoundingClientRect().right<=innerWidth")
        p.mouse.wheel(0,850)
        assert p.evaluate("scrollY===0 && scrollX===0")
        ui.tab(0)
        check('plan')
        assert p.locator('.plans button[aria-pressed=true]').count()==1
        expect(p.locator('nav [aria-current=page]')).to_have_count(1)
        p.locator('nav button').first.tap()
        expect(p.locator('.sheet')).to_have_count(0)
        ui.shortcut('见闻')
        check('stories')
        for story in p.locator('.stories button').all():
            ui.reveal(story)
            assert story.evaluate("""e=>{
              const r=e.getBoundingClientRect()
              return e.contains(document.elementFromPoint(r.x+r.width/2,r.bottom-3))
            }"""), (w,h)
        ui.tab(1)
        check('court')
        upgrade=p.get_by_text('升级 · 80 灵石',exact=True).first
        ui.reveal(upgrade)
        assert upgrade.evaluate("""e=>{
          const b=e.getBoundingClientRect()
          return e.contains(document.elementFromPoint(b.x+b.width/2,b.bottom-3))
        }""")
        for i in range(4):
            landmark=p.locator('.landmark').nth(i)
            button=p.locator('.panorama button').nth(i)
            (landmark if landmark.is_visible() else button).tap()
            expect(button).to_have_attribute('aria-pressed','true')
            check('court-'+str(i))
        facilities=p.locator('.panorama button')
        facilities.nth(1).tap()
        facilities.nth(2).hover()
        assert facilities.evaluate_all("""buttons=>{
          const [selected,hovered]=[buttons[1],buttons[2]].map(b=>getComputedStyle(b).backgroundImage)
          return selected!=='none' && hovered!==selected && buttons[1].getAttribute('aria-pressed')==='true'
        }""")
        ui.tab(2)
        ui.section('行囊')
        check('bag')
        assert p.locator('.pouch button').count()==14
        ui.press(p.locator('.pouch button').nth(3))
        ui.text('丹药')
        assert p.locator('.pouch button').count()==2
        ui.section('装备')
        assert '流光剑' in p.locator('.slots').inner_text()
        check('kit')
        ui.tab(3)
        check('map')
        ui.section('师友谱')
        p.locator('.network button').nth(2).tap()
        assert '苏长老' in p.locator('.world h2').first.inner_text()
        check('ties')
        ui.text('查看人物志')
        assert '苏长老' in p.locator('.bio').inner_text()
        ui.tab(4)
        check('sect')
    ui.utility('设置')
    p.locator('label').filter(has_text='历练动画').locator('input').uncheck()
    p.locator('.paper .dismiss').tap()
    expect(p.locator('.land.calm')).to_be_visible()
    if p.locator('.utilities [aria-label=全屏]').count():
        ui.utility('全屏')
        p.wait_for_function("!!document.fullscreenElement")
        ui.utility('退出全屏')
        p.wait_for_function("!document.fullscreenElement")
    assert not errors,errors
    print('PASS: character, guide, focus, fixed viewport, plans, court, inventory, map, relationships, motion and fullscreen')
    browser.close()
