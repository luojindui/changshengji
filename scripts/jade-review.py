"""Responsive checks against the production single-file build."""
from pathlib import Path
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser=pw.chromium.launch(channel="chrome",headless=True)
    p=browser.new_page(viewport={'width':1200,'height':940},has_touch=True)
    p.set_default_timeout(10000)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.goto(Path('dist/play.html').resolve().as_uri())
    def check(name):
        assert p.evaluate("document.documentElement.scrollWidth<=innerWidth"), (name,p.viewport_size)
        if p.viewport_size['width'] in (1200,390):
            p.evaluate('scrollTo(0,0)')
            p.wait_for_timeout(350)
            p.screenshot(path=f"dist/{name}-{p.viewport_size['width']}.png",timeout=20000)
    def tap(s):
        p.locator(s).first.tap()
    def tab(n):
        p.locator('nav button').nth(n).tap()
    p.locator('.embark').wait_for()
    p.locator('form input').fill('顾长风')
    tap('.talent')
    for w,h in [(320,680),(390,844),(1200,940)]:
        p.set_viewport_size({'width':w,'height':h})
        check('origin')
    tap('.embark')
    check('guide')
    for w,h in [(320,680),(390,844),(640,320),(1280,840)]:
        p.set_viewport_size({'width':w,'height':h})
        p.get_by_text('去洞府',exact=True).tap()
        assert p.get_by_text('播种',exact=True).evaluate('''e=>{
          const r=e.getBoundingClientRect()
          return e===document.activeElement && e.contains(document.elementFromPoint(r.x+r.width/2,r.bottom-3))
        }'''),(w,h)
        tab(0)
    p.set_viewport_size({'width':1200,'height':940})
    p.get_by_text('收起',exact=True).tap()
    for w,h in [(1200,940),(390,844),(320,680),(640,320),(768,1024)]:
        p.set_viewport_size({'width':w,'height':h})
        tab(0)
        check('home')
        active=p.locator('nav [aria-current=page]')
        assert active.evaluate("""el=>{
          const r=el.getBoundingClientRect()
          return el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
        }""")
        assert p.locator('.plans button[aria-pressed=true]').count()==1
        for story in p.locator('.stories button').all():
            assert story.evaluate("""e=>{
              e.scrollIntoView({block:'nearest'})
              const r=e.getBoundingClientRect()
              return e.contains(document.elementFromPoint(r.x+r.width/2,r.bottom-3))
            }"""), (w,h)
        p.evaluate('scrollTo(0,0)')
        tab(1)
        check('court')
        if w==390:
            upgrade=p.get_by_text('升级 · 80 灵石',exact=True).first
            upgrade.evaluate("e=>e.scrollIntoView({block:'center'})")
            assert upgrade.evaluate("""e=>{
              const b=e.getBoundingClientRect()
              return e.contains(document.elementFromPoint(b.x+b.width/2,b.bottom-3))
            }""")
            p.evaluate('scrollTo(0,0)')
        action=p.locator('main header span b').first
        assert action.is_visible() and action.inner_text().strip(' ·'), (w,h)
        assert action.evaluate("el=>el.getBoundingClientRect().right<=innerWidth")
        for i in range(4):
            p.locator('.landmark').nth(i).tap()
            assert p.locator('.panorama button').nth(i).get_attribute('aria-pressed')=='true'
        tab(2)
        check('bag')
        if w==390:
            p.locator('.quick button').nth(1).tap()
            assert p.locator('.pouch').evaluate("el=>el.getBoundingClientRect().top<innerHeight/2")
        p.locator('.pouch button').nth(3).tap()
        assert '流光剑' in p.locator('.slots').inner_text()
        p.get_by_text('丹药',exact=True).tap()
        assert p.locator('.pouch button').count()==2
        tab(3)
        check('map')
        p.get_by_text('师友谱',exact=True).tap()
        p.locator('.network button').nth(2).tap()
        assert '苏长老' in p.locator('.world h2').first.inner_text()
        check('ties')
        p.get_by_text('查看人物志',exact=True).tap()
        assert '苏长老' in p.locator('.bio').inner_text()
    assert not errors,errors
    print('PASS: character, daily, court, inventory, map, relationships')
    browser.close()
