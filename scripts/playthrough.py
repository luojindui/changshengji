"""Play two chapters with real DOM actions and an accelerated clock."""
from pathlib import Path
import sys
from playwright.sync_api import sync_playwright

url = Path(sys.argv[1] if len(sys.argv)>1 else 'dist/play.html').resolve().as_uri()
with sync_playwright() as pw:
    browser = pw.chromium.launch(channel='chrome', headless=True)
    p = browser.new_page(viewport={'width':1100,'height':900})
    p.set_default_timeout(10000)
    p.add_init_script("window.clock=Number(sessionStorage.time)||1798000000000;Date.now=()=>window.clock")
    errors = []
    p.on('pageerror',lambda error:errors.append(str(error)))
    p.goto(url)
    def click(label):
        p.get_by_text(label,exact=True).first.click()
    def tab(n):
        p.locator('nav button').nth(n).click()
    def skip(seconds):
        p.evaluate("n=>{clock+=n*1000;document.dispatchEvent(new Event('visibilitychange'))}",seconds)
        if seconds>=30:
            click('继续修行')
        p.locator('main.mini .direction, main fieldset:enabled').wait_for()
        if p.locator('main.mini').count():
            p.wait_for_timeout(100)
    def art(selector):
        assert p.locator(selector).first.evaluate(
            "el=>getComputedStyle(el).backgroundImage.includes('blob:')"),selector
    def shot(name):
        p.evaluate('window.scrollTo(0,0)')
        p.screenshot(path='dist/'+name+'.png',timeout=30000)
    p.locator('form input').fill('云岫')
    p.locator('.embark').click()
    click('收起')
    click('潜心修炼')
    click('准备筑基')
    tab(3)
    art('.world .map')
    click('查看百草谷')
    click('采百年灵芝 · 约 20 秒')
    skip(25)
    tab(0)
    p.locator('button').filter(has_text='林晚舟 ·').first.click()
    p.on('dialog',lambda d:d.accept())
    click('赠予一株灵芝 · 持有 1')
    tab(0)
    skip(100)
    p.locator('.letter:not(#spring)').wait_for()
    art('.letter:not(#spring) i')
    art('main header')
    art('.landscape')
    p.wait_for_timeout(600)
    shot('visit')
    p.locator('.letter:not(#spring) button').last.click()
    skip(1600)
    click('消耗 3 灵砂 · 筑基')
    tab(4)
    art('.banner')
    click('拜入外门 · 领 20 灵石')
    for _ in range(2):
        click('接取')
        skip(600)
        click('交付 8 / 8')
    click('兑换结金丹 · 40 贡献')
    skip(4000)
    for i in range(2):
        tab(4)
        click('前往秘境')
        p.get_by_text('挑战一次',exact=True).nth(i).click()
        skip(200)
    skip(6000)
    click('服用结金丹 · 突破')
    p.locator('.caption').filter(has_text='金丹初期').wait_for()
    p.wait_for_timeout(750)
    shot('ending')
    p.set_viewport_size({'width':390,'height':844})
    p.locator('button').filter(has_text='本命法宝 · 照夜剑').first.click()
    soul=p.locator('.soul')
    soul.locator('.forms button').nth(1).click()
    click('仅换法宝 · 镇岳印')
    assert '下场 · 镇岳印' in soul.inner_text()
    skip(600)
    tab(2)
    soul.locator('button').filter(has_text='淬炼至第 2 重').click()
    assert '第 2 重' in soul.locator('h2').inner_text()
    assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
    soul.evaluate("e=>e.scrollIntoView({block:'center',behavior:'instant'})")
    p.screenshot(path='dist/artifact-390.png')
    click('试剑 · 熔岩巨像 →')
    assert p.locator('table tbody tr').first.inner_text().count('镇岳印')==2
    p.evaluate('sessionStorage.time=clock')
    p.reload()
    p.locator('nav button').nth(2).click()
    assert '下场 · 镇岳印 2 重' in soul.inner_text()
    p.set_viewport_size({'width':1100,'height':900})
    tab(0)
    p.locator('button').filter(has_text='林晚舟 ·').first.click()
    click('查看生平 →')
    p.locator('.history').get_by_text('林晚舟突破金丹！',exact=False).wait_for()
    click('追溯')
    p.locator('.history').get_by_text('赠药林晚舟',exact=False).wait_for()
    tab(0)
    # 金丹默认继续打坐，显式切换到战斗计划后才有可撤退的对手。
    click('持续历练')
    click('迷你')
    for _ in range(40):
        if p.locator('.direction button').filter(has_text='撤退回府').count():
            break
        skip(1)
    click('撤退回府')
    p.locator('.direction').filter(has_text='撤离后休整').wait_for()
    skip(10)
    p.locator('.caption').filter(has_text='栖云居').wait_for()
    click('展开')
    assert not errors,errors
    print('PASS: herb, friendship, visit, breakthrough, two contracts, raids, golden core, causal history')
    browser.close()
