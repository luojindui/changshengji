"""Sweep visible pages and hit targets, including a long name and an eight-hour return."""
from pathlib import Path
import argparse
from playwright.sync_api import sync_playwright
from game_ui import GameUI


def sweep(browser, w, h, safe=None):
    p = browser.new_page(viewport={'width':w,'height':h}, has_touch=True, reduced_motion='reduce', is_mobile=bool(safe) or (args.webkit and w<960))
    if safe:
        top,right,bottom,left = safe
        cdp = p.context.new_cdp_session(p)
        cdp.send('Emulation.setSafeAreaInsetsOverride',
                 {'insets':dict(top=top,right=right,bottom=bottom,left=left)})
    p.set_default_timeout(5000)
    p.add_init_script('window.clock=1798000000000;Date.now=()=>clock')
    p.on('pageerror', lambda e: errors.append(f'{w}×{h} after view {visits}: {e}'))
    visits = 0
    p.goto(Path('dist/play.html').resolve().as_uri())
    ui = GameUI(p)

    def check(label):
        nonlocal visits
        p.evaluate("() => new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r())))")
        visits += 1
        try:
            ui.check_bounds(label)
        except AssertionError as error:
            errors.append(str(error))
            print(error, flush=True)
            p.screenshot(path=f'dist/problem-{w}-{visits}.png')

    def pages(label):
        for n in range(80):
            check(f'{label} {n+1}')
            more = p.locator('.pagination [aria-label="下一页"]:visible:enabled')
            if not more.count():
                return
            more.first.tap()
        raise AssertionError(('pagination cycle', label))

    def tabs(selector):
        for choice in p.locator(selector).all():
            choice.tap()
            pages(choice.text_content())

    p.locator('.dao-name input').fill('青云山上白云深处客')
    check('卷宗')
    if p.locator('.advance').is_visible():
        p.locator('.advance').tap()
        check('天赋')
    p.locator('.talent').last.tap()
    assert '额外' in p.locator('.innate').inner_text()
    check('道体')
    p.locator('.finish .embark').tap()
    ui.ready()
    check('入世')
    ui.utility('存档')
    check('存档')
    p.locator('.volumes button').nth(1).tap()
    check('空卷')
    p.locator('.paper .dismiss').tap()
    ui.utility('设置')
    pages('设置')
    p.locator('.paper .dismiss').tap()
    ui.tab(1)
    ui.text('播种')
    assert '若现在浇灌' in p.locator('.court').text_content()
    ui.text('浇灌 −15 秒')
    assert '若现在浇灌' not in p.locator('.court').text_content()
    expect_hint=p.locator('.cultivate')
    assert expect_hint.is_visible() and '修行照常' in expect_hint.inner_text()
    pages('播种后')
    # Restore the field controls after deliberately visiting all pages.
    ui.reveal(p.get_by_text('播种',exact=True))
    ui.skip(61)
    assert expect_hint.is_visible() and '去宗门' in expect_hint.inner_text()
    ui.text('收获 × 3')
    ui.shortcut('同行')
    ui.press(p.locator('.depart'))
    ui.home()
    ui.skip(28800,report=True)
    overview=p.locator('.return-gains')
    ui.reveal(overview)
    assert '装备入袋' in overview.inner_text() and '其中重复' in overview.inner_text()
    ui.button('装备入袋',overview)
    jump=p.locator('.homecoming .pagination select')
    if jump.count():
        jump.select_option(index=jump.locator('option').count()-1)
        assert p.locator('.homecoming [aria-label="下一页"]').is_disabled()
        check('跳转末页')
        jump.select_option(index=0)
    tabs('.homecoming .page-tabs button')
    ui.text('继续修行')
    check('归来后')
    ui.tab(0)
    pages('计划')
    ui.shortcut('见闻')
    tabs('.gazette .page-tabs button')
    ui.tab(1)
    tabs('.panorama button')
    tabs('.grounds .line-buttons button')
    ui.text('规则 6/10')
    pages('规则')
    ui.tab(2)
    tabs('.forge>.page-tabs button')
    ui.button('推演结果')
    pages('试剑')
    ui.section('法宝')
    ui.button('预演金丹法宝')
    pages('法宝')
    ui.tab(3)
    tabs('.directory .page-tabs button')
    ui.section('山河纪事')
    ui.button('结局图鉴')
    pages('图鉴')
    ui.section('行踪')
    p.locator('.map button').last.tap()
    pages('百草谷')
    ui.text('收起', p.locator('.place-detail'))
    tabs('.world>.page-tabs button')
    tabs('.companion .segments button')
    ui.section('本次同行')
    ui.press(p.locator('.claim'))
    pages('同行报酬')
    ui.section('同行手记')
    pages('同行手记')
    ui.tab(4)
    ui.button('拜入外门')
    tabs('.sect .page-tabs button')
    ui.home()
    ui.utility('迷你')
    check('迷你')
    ui.utility('展开')
    check('展开')
    p.close()
    print(f'{w}×{h}: {visits} views checked', flush=True)


parser = argparse.ArgumentParser(description=__doc__)
target = parser.add_mutually_exclusive_group()
target.add_argument('--safe', action='store_true', help='Use the Chrome safe area presets')
target.add_argument('--webkit', action='store_true', help='Test the same views in Playwright WebKit')
parser.add_argument('sizes', nargs='*', metavar='WIDTHxHEIGHT')
args = parser.parse_args()
if args.safe and args.sizes:
    parser.error('--safe uses its own screen sizes')
sizes = [(320,568),(390,844),(640,320),(768,1024),(1200,940)]
if args.safe:
    sizes = [(640,320,(0,24,9,24)),(320,568,(20,0,10,0)),(393,852,(54,0,34,0)),(844,390,(0,47,21,47))]
elif args.sizes:
    sizes = [tuple(map(int,arg.split('x'))) for arg in args.sizes]
errors = []
with sync_playwright() as pw:
    browser = pw.webkit.launch(headless=True) if args.webkit else pw.chromium.launch(channel='chrome', headless=True)
    print('WebKit' if args.webkit else 'Chrome', browser.version, flush=True)
    for size in sizes:
        sweep(browser,*size)
    browser.close()
assert not errors,errors
print('PASS: no page scroll, no clipped controls, pagination and panel switching')
