"""Three chapters via real touch input. Optional argument: prior build for a migration run."""
import argparse
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

parser=argparse.ArgumentParser()
parser.add_argument('prior',nargs='?')
parser.add_argument('--road',action='store_true')
args=parser.parse_args()
target=Path('dist/play.html').resolve().as_uri()
with sync_playwright() as pw:
    browser=pw.chromium.launch(channel='chrome',headless=True)
    p=browser.new_page(viewport={'width':390,'height':844},has_touch=True)
    p.set_default_timeout(8500)
    p.add_init_script('window.clock=Number(sessionStorage.clock)||1798000000000;Date.now=()=>clock')
    p.on('dialog',lambda d:d.accept())
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.goto(Path(args.prior).resolve().as_uri() if args.prior else target)
    def tap(s):
        p.get_by_text(s,exact=True).first.tap()
    def button(s):
        return p.locator('main button').filter(has_text=s).first
    def skip(n):
        p.evaluate('n=>{clock+=1000*n;sessionStorage.clock=clock;document.dispatchEvent(new Event("visibilitychange"))}',n)
        if n>=30:
            tap('继续修行')
        p.locator('main fieldset:enabled').wait_for()
    def tab(i):
        p.locator('nav button').nth(i).tap()
    def reload():
        expect(p.locator('footer')).to_contain_text('已存档')
        p.reload()
        p.locator('main fieldset:enabled').wait_for()
    def shot(name):
        assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
        p.screenshot(path='dist/'+name+'.png')
    p.locator('form input').fill('山外归来客')
    p.locator('.embark').tap()
    tap('收起')
    skip(1800)
    tap('消耗 3 灵砂 · 筑基')
    if not args.prior:
        expect(p.locator('main')).to_contain_text('修为已满，或接到巡山')
        tab(3)
        tap('查看百草谷')
        expect(p.locator('.place-detail')).to_contain_text('林晚舟已先一步')
        tap('追看林晚舟的行迹 →')
        expect(p.locator('.bio')).to_contain_text('林晚舟')
    tab(4)
    tap('拜入外门 · 领 20 灵石')
    for _ in range(2):
        tap('接取')
        skip(600)
        tap('交付 8 / 8')
    tap('兑换结金丹 · 40 贡献')
    skip(4000)
    for i in range(2):
        tab(4)
        tap('前往秘境')
        p.get_by_text('挑战一次',exact=True).nth(i).tap()
        skip(200)
    skip(6000)
    tap('服用结金丹 · 突破')
    expect(p.locator('.caption')).to_contain_text('金丹初期')
    if args.prior:
        expect(p.locator('footer')).to_contain_text('已存档')
        p.goto(target)
        expect(p.locator('.caption')).to_contain_text('金丹初期')
    button('故人同行').tap()
    p.locator('.party button').filter(has_text='林晚舟').tap()
    p.locator('.depart').tap()
    skip(600)
    p.locator('.claim').tap()
    tab(2)
    p.locator('.soul .forms button').nth(2).tap()
    expect(p.locator('.soul .timing')).to_contain_text('第三回合落雷')
    p.locator('.soul .forms button').first.tap()
    button('淬炼至第 2 重').tap()
    expect(p.locator('.soul h2')).to_contain_text('第 2 重')
    tab(0)
    skip(28800)
    expect(p.locator('.caption')).to_contain_text('金丹圆满')
    ch=p.locator('.ascent')
    for w,h in [(320,680),(640,320),(768,1024),(1200,940),(390,844)]:
        p.set_viewport_size({'width':w,'height':h})
        ch.evaluate("e=>e.scrollIntoView({block:'start'})")
        shot('gates-'+str(w))
    for i,name in enumerate(['负山玄龟','九霄雷鹏']):
        ch.locator('button').filter(has_text='挑战'+name).tap()
        for _ in range(12):
            if p.locator('.opponent').filter(has_text=name).count():break
            skip(5)
        expect(p.locator('.opponent')).to_contain_text(name)
        p.wait_for_timeout(180)
        expect(p.locator('.ascend')).to_have_count(0)
        shot('battle-'+str(i))
        reload()
        skip(180)
        expect(ch.locator('.memory')).to_have_count(i+1)
    expect(ch.locator('.vows')).to_be_visible()
    reload()
    choice='开道' if args.road else '守渡'
    ch.locator('button').filter(has_text='立愿'+choice).tap()
    expect(p.locator('.caption')).to_contain_text('元婴初期')
    ch.evaluate("e=>e.scrollIntoView({block:'start'})")
    expect(ch.locator('.seal')).to_contain_text('元婴初成 · '+choice)
    shot('ascent-390')
    saved=ch.locator('.memory').all_inner_texts()
    reload()
    skip(28800)
    reload()
    expect(ch).to_contain_text(choice)
    expect(ch).to_contain_text('已收到')
    assert '已收到 0 次' not in ch.inner_text()
    assert ch.locator('.memory').all_inner_texts()==saved
    expect(ch.locator('.vows')).to_have_count(0)
    assert not errors,errors
    print('PASS:', 'migration' if args.prior else 'new', choice, 'three chapters, trials/reload, vow, another 8h, preserved ending')
    browser.close()
