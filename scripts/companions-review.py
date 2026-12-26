"""Touch through one companion contract, reload, go solo and compare trial hits."""
import re
from pathlib import Path

from playwright.sync_api import expect, sync_playwright


with sync_playwright() as pw:
    browser = pw.chromium.launch(channel='chrome', headless=True)
    page = browser.new_page(viewport={'width': 390, 'height': 844}, has_touch=True)
    page.set_default_timeout(12000)
    page.add_init_script("""
        window.clock = Number(sessionStorage.time) || 1798000000000
        Date.now = () => clock
    """)
    errors = []
    page.on('pageerror', lambda err: errors.append(str(err)))
    page.goto(Path('dist/play.html').resolve().as_uri())
    card = page.locator('.world .companion')
    ally = card.locator('.party button').filter(has_text='沈青禾')
    claim = card.locator('.claim')
    history = card.locator('.trips details')

    def open_card():
        page.locator('main fieldset button').filter(has_text='故人同行').first.tap()
        expect(card).to_be_visible()

    def favor():
        ally.tap()
        expect(ally).to_have_attribute('aria-pressed', 'true')
        return int(re.search(r'交情\s*(\d+)', card.locator('.brief').inner_text())[1])

    def gold():
        return int(re.search(r'灵石\s*(\d+)', page.locator('.meters').inner_text())[1])

    page.locator('form input').fill('青云山上白云深处客')
    page.locator('.embark').tap()
    page.get_by_text('收起', exact=True).tap()
    page.locator('nav button').nth(1).tap()
    page.locator('.panorama button').first.tap()
    expect(page.get_by_text('播种',exact=True)).to_be_in_viewport()
    page.locator('nav button').first.tap()
    open_card()
    before = favor()
    card.locator('.depart').tap()
    expect(claim).to_have_count(0)
    expect(card).to_contain_text('沈青禾')
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    card.locator('button').filter(has_text='查看沈青禾行迹').tap()
    expect(page.locator('.world')).to_contain_text('同行分工')
    page.get_by_text('回到故人同行 →',exact=True).tap()
    card.screenshot(path='dist/companions-390.png')
    page.evaluate("""() => {
        Object.defineProperty(document, 'hidden', {configurable: true, value: true})
        document.dispatchEvent(new Event('visibilitychange'))
        clock += 300000
        sessionStorage.time = clock
        delete document.hidden
        document.dispatchEvent(new Event('visibilitychange'))
    }""")
    dialog = page.get_by_role('dialog')
    expect(dialog).to_contain_text('沈青禾')
    dialog.locator('button').filter(has_text='故人同行').tap()
    expect(dialog).to_have_count(0)
    expect(claim).to_be_enabled()
    payout = card.locator('.brief p').filter(has_text='本次报酬').inner_text()
    expected = int(re.search(r'灵石\s*[×+]\s*(\d+)', payout)[1])
    old_gold = gold()
    claim.tap()
    expect(claim).to_have_count(0)
    expect(history).to_have_count(1)
    expect(history.locator('summary')).to_contain_text('沈青禾')
    expect(history).to_contain_text('已领取')
    after = favor()
    paid = gold()
    assert after == before + 6 and paid == old_gold + expected, (before, after, old_gold, paid)
    expect(page.locator('footer')).to_contain_text('已存档')
    page.reload()
    open_card()
    expect(claim).to_have_count(0)
    expect(history).to_have_count(1)
    expect(history.locator('summary')).to_contain_text('沈青禾')
    assert favor() == after and gold() == paid
    solo = card.locator('.party button').filter(has_text='独行')
    solo.tap()
    expect(solo).to_have_attribute('aria-pressed', 'true')
    card.locator('.depart').tap()
    expect(card).to_contain_text('独行')
    expect(card.locator('.depart')).to_have_count(0)

    page.locator('nav button').nth(2).tap()
    page.get_by_text('预演金丹法宝 →', exact=True).tap()
    page.locator('.soul .forms button').filter(has_text='引星铃').tap()
    page.get_by_text('试配赤纹剑 · 仅试用', exact=True).tap()
    table = page.locator('table.spar')
    expect(table).to_contain_text('引星铃')
    # The guard consumes the first round. Compare both summaries to the actual hits.
    for label, rounds in [('首击伤害', (2, 2)), ('首次绝技', (5, 4))]:
        cells = table.locator('tr').filter(has_text=label).locator('td')
        expect(cells).to_have_count(2)
        for column, n in enumerate(rounds):
            cell = cells.nth(column).inner_text()
            turn, damage = map(int, re.findall(r'\d+', cell))
            assert turn == n and damage > 0, cell
            row = table.locator('tr').filter(has=page.get_by_role(
                'rowheader', name=f'第 {turn} 回合', exact=True))
            move = row.locator('td').nth(column).inner_text()
            assert int(re.search(r'伤害\s*(\d+)', move)[1]) == damage, (cell, move)
            if label == '首次绝技':
                assert '万剑归宗' in move, move
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    assert not errors, errors
    browser.close()
    print(f'PASS: companion, 300s return, claim once, reload, favor {before}→{after}, solo, spar')
