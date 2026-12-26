"""Interaction helpers for the viewport layout. Use the game's buttons to turn pages."""
from playwright.sync_api import expect


class GameUI:
    def __init__(self, page, *, touch=True):
        self.page = page
        self.touch = touch

    def ready(self):
        self.page.locator('main[data-owner=true][aria-busy=false]:not([inert])').wait_for()

    def press(self, locator):
        self.reveal(locator)
        if self.touch:
            locator.tap()
        else:
            locator.click()

    def reveal(self, locator):
        locator.wait_for(state='attached')
        # Wait for pagination to account for the space taken by its own controls.
        if locator.locator('xpath=ancestor::div[contains(concat(" ",normalize-space(@class)," ")," flow ")]').count():
            self.page.evaluate("() => new Promise(r=>requestAnimationFrame(()=>r()))")
        if locator.is_visible():
            return
        pages = locator.locator('xpath=ancestor::div[contains(concat(" ",normalize-space(@class)," ")," pages ")][1]')
        if pages.count():
            for name in ('下一页', '上一页'):
                control = pages.locator(f'.pagination [aria-label="{name}"]:enabled')
                while not locator.is_visible() and control.count():
                    if self.touch:
                        control.tap()
                    else:
                        control.click()
        expect(locator).to_be_visible()

    def text(self, label, scope=None, exact=True):
        self.press((scope or self.page).get_by_text(label, exact=exact).first)

    def button(self, label, scope=None):
        self.press((scope or self.page).locator('button').filter(has_text=label).first)

    def create(self, name=None):
        self.page.locator('.dao-name input').wait_for()
        if name:
            self.page.locator('.dao-name input').fill(name)
        advance = self.page.locator('.advance')
        if advance.is_visible():
            self.press(advance)
        self.press(self.page.locator('.finish .embark'))
        self.ready()

    def home(self):
        if self.page.locator('.sheet').count():
            self.press(self.page.locator('.sheet .dismiss'))
        self.page.locator('.stage:not([inert])').wait_for()

    def tab(self, index):
        btn = self.page.locator('nav button').nth(index)
        if btn.get_attribute('aria-expanded') != 'true':
            self.press(btn)
        expect(btn).to_have_attribute('aria-expanded', 'true')

    def section(self, name, scope='.sheet'):
        self.press(self.page.locator(scope).locator('.page-tabs button, .segments button').filter(has_text=name).first)

    def shortcut(self, name):
        self.home()
        self.button(name, self.page.locator('.shortcuts'))

    def utility(self, name):
        self.home()
        self.press(self.page.locator('.utilities [aria-label="'+name+'"]'))

    def skip(self, seconds, *, report=False):
        self.page.evaluate("""n=>{
          clock+=n*1000
          sessionStorage.clock=clock
          document.dispatchEvent(new Event('visibilitychange'))
        }""", seconds)
        if seconds >= 30:
            self.page.locator('.homecoming').wait_for()
            if report:
                return
            self.text('继续修行')
        self.ready()

    def check_bounds(self, step):
        # Test visible controls, including disabled actions, and any local scrolling.
        # Overflow of the horizontal track is expected. Its inactive pages are inert.
        issues = self.page.evaluate("""() => {
          const issues=[]
          const root=document.documentElement
          if (root.scrollWidth>innerWidth || root.scrollHeight>innerHeight || scrollX || scrollY)
            issues.push(['screen',root.scrollWidth,root.scrollHeight,scrollX,scrollY])
          const controls='button, input:not([hidden]), select'
          const targets=controls+', .flow>*, .sheet-content, .panel-section, .origin-form, .sheet, .paper, .stage, .direction, .mission, .dock, .page-tabs'
          for (const el of document.querySelectorAll(targets)){
            if (!el.clientHeight || el.closest('[inert]') || getComputedStyle(el).visibility==='hidden') continue
            const r=el.getBoundingClientRect(), f=el.closest('.leaf')?.getBoundingClientRect()
            const label=(el.className||el.tagName)+' '+el.textContent.trim().slice(0,20)
            if(r.left<-.5 || r.top<-.5 || r.right>innerWidth+.5 || r.bottom>innerHeight+.5 ||
                f && (r.top<f.top-1 || r.bottom>f.bottom+1 || r.left<f.left-1 || r.right>f.right+1))
              issues.push([label,'bounds',r.left,r.top,r.right,r.bottom])
            if (el.scrollHeight>el.clientHeight+2 || el.scrollWidth>el.clientWidth+2)
              issues.push([label,'overflow',el.scrollWidth-el.clientWidth,el.scrollHeight-el.clientHeight])
            if(el.matches(controls) && !el.matches(':disabled') &&
              !el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))) issues.push([label,'miss'])
          }
          return issues
        }""")
        assert not issues, (step, self.page.viewport_size, issues)
