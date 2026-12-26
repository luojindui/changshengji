"""Three chapters via real touch input. Optional argument: prior build for a migration run."""
import argparse
from game_ui import GameUI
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
    ui=GameUI(p)
    p.locator('form input').wait_for()
    classic=args.prior and p.locator('.advance').count()==0
    def tap(s):
        if classic:
            p.get_by_text(s,exact=True).first.tap()
        else:
            ui.text(s)
    def button(s):
        return p.locator('main button').filter(has_text=s).first
    def skip(n):
        if not classic:
            return ui.skip(n)
        p.evaluate('n=>{clock+=1000*n;sessionStorage.clock=clock;document.dispatchEvent(new Event("visibilitychange"))}',n)
        if n>=30:
            tap('继续修行')
        p.locator('main fieldset:enabled').wait_for()
    def tab(i):
        if classic:
            p.locator('nav button').nth(i).tap()
        else:
            ui.tab(i)
    def reload():
        expect(p.locator('.save-state')).to_contain_text('已存档')
        p.reload()
        ui.ready()
    def shot(name):
        p.wait_for_timeout(85)
        ui.check_bounds(name)
        p.screenshot(path='dist/'+name+'.png')
    p.locator('form input').fill('山外归来客')
    p.locator('.embark:visible').tap()
    tap('收起')
    skip(1800)
    tap('消耗 3 灵砂 · 筑基')
    if not classic:
        tab(0)
        expect(p.locator('main')).to_contain_text('修为已满，或接到巡山')
        tab(3)
        tap('查看百草谷')
        expect(p.locator('.place-detail')).to_contain_text('林晚舟已先一步')
        tap('追看林晚舟的行迹 →')
        expect(p.locator('.bio')).to_contain_text('林晚舟')
    tab(4)
    tap('拜入外门 · 领 20 灵石')
    if not classic:ui.section('悬赏')
    for _ in range(2):
        tap('接取')
        skip(600)
        tap('交付 8 / 8')
    if not classic:ui.section('山门')
    tap('兑换结金丹 · 40 贡献')
    skip(4000)
    for i in range(2):
        tab(4)
        tap('前往秘境')
        fight=p.get_by_text('挑战一次',exact=True).nth(i)
        if classic:fight.tap()
        else:ui.press(fight)
        skip(200)
    skip(6000)
    tap('服用结金丹 · 突破')
    expect(p.locator('.caption')).to_contain_text('金丹初期')
    if args.prior:
        expect(p.locator('footer' if classic else '.save-state')).to_contain_text('已存档')
        p.goto(target)
        classic=False
        ui.ready()
        expect(p.locator('.caption')).to_contain_text('金丹初期')
    ui.shortcut('同行')
    ui.press(p.locator('.party button').filter(has_text='林晚舟'))
    ui.press(p.locator('.depart'))
    skip(600)
    ui.press(p.locator('.claim'))
    tab(2)
    ui.section('法宝')
    p.locator('.soul .forms button').nth(2).tap()
    expect(p.locator('.soul .timing')).to_contain_text('第三回合落雷')
    expect(p.locator('.soul .timing')).to_contain_text('丹修可能在满血时疗伤')
    p.locator('.soul .forms button').first.tap()
    ui.press(button('淬炼至第 2 重'))
    expect(p.locator('.soul h2')).to_contain_text('第 2 重')
    ui.home()
    skip(28800)
    expect(p.locator('.caption')).to_contain_text('金丹圆满')
    ui.shortcut('天关')
    ch=p.locator('.ascent')
    for w,h in [(320,680),(640,320),(768,1024),(1200,940),(390,844)]:
        p.set_viewport_size({'width':w,'height':h})
        p.wait_for_timeout(70)
        shot('gates-'+str(w))
    for i,name in enumerate(['负山玄龟','九霄雷鹏']):
        ui.section(['归潮关','问雷关'][i])
        ui.button('挑战'+name,ch)
        for _ in range(12):
            if p.locator('.opponent').filter(has_text=name).count():break
            skip(5)
        expect(p.locator('.opponent')).to_contain_text(name)
        p.wait_for_timeout(180)
        expect(p.locator('.ascend')).to_have_count(0)
        if i==1:
            for width,height in [(320,568),(568,320),(640,320),(820,670),(1366,768),(390,844)]:
                p.set_viewport_size(dict(width=width,height=height))
                shot('storm-'+str(width))
                assert p.evaluate("""() => {
                    const a=document.querySelector('.place').getBoundingClientRect()
                    const b=document.querySelector('.shortcuts').getBoundingClientRect()
                    return a.right<=b.left || a.bottom<=b.top
                }"""), (width,height)
        shot('battle-'+str(i))
        reload()
        skip(180)
        ui.shortcut('天关')
        ui.section('立愿' if i else '战绩')
        expect(ch.locator('.memory')).to_have_count(i+1)
    expect(ch.locator('.vows')).to_have_count(2)
    ui.reveal(ch.locator('.vows').first)
    reload()
    choice='开道' if args.road else '守渡'
    ui.shortcut('天关')
    ui.button('立愿'+choice,ch)
    expect(p.locator('.caption')).to_contain_text('元婴初期')
    ui.shortcut('天关')
    expect(ch.locator('.seal')).to_contain_text('元婴初成 · '+choice)
    shot('ascent-390')
    saved=ch.locator('.memory').all_inner_texts()
    reload()
    skip(28800)
    reload()
    ui.shortcut('天关')
    expect(ch).to_contain_text(choice)
    expect(ch).to_contain_text('已收到')
    assert '已收到 0 次' not in ch.inner_text()
    assert ch.locator('.memory').all_inner_texts()==saved
    expect(ch.locator('.vows')).to_have_count(0)
    assert not errors,errors
    print('PASS:', 'migration' if args.prior else 'new', choice, 'three chapters, trials/reload, vow, another 8h, preserved ending')
    browser.close()
