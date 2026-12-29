# يركّب صور كل اتجاه بصري داخل شاشات كنوز الحقيقية ويصوّرها بحجم جوال.
# الاستخدام: python3 tests/mockup_dirs.py <dist> <images_dir> <out_dir>
# الصور بأسماء: <dir>-<subject>.png (siraj, world, science, story, wudu, salah, reward, math, map)
import subprocess, sys, time, os, glob, base64
from playwright.sync_api import sync_playwright
DIST, IMG, OUT = sys.argv[1:4]
os.makedirs(OUT, exist_ok=True)
DIRS = sorted({os.path.basename(f).split('-')[0] for f in glob.glob(os.path.join(IMG, '*.png'))})
srv = subprocess.Popen([sys.executable, '-m', 'http.server', '8160', '-d', DIST], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
def uri(d, s):
    p = os.path.join(IMG, f'{d}-{s}.jpg')
    if not os.path.exists(p): return None
    return 'data:image/jpeg;base64,' + base64.b64encode(open(p, 'rb').read()).decode()
JS_IMG = """([sel, src, css]) => { const els = document.querySelectorAll(sel); els.forEach((e) => { e.innerHTML = '<img src="' + src + '" style="' + css + '">'; }); return els.length; }"""
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for d in DIRS:
        ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, locale='ar'); pg = ctx.new_page(); pg.add_init_script('window.__KONOZ_TEST__=1')
        pg.goto('http://localhost:8160/'); pg.wait_for_timeout(700)
        pg.click('text=لنبدأ المغامرة'); pg.wait_for_timeout(200); pg.query_selector('#cok') and pg.click('#cok')
        pg.fill('#nm', 'هلا'); pg.click('#nx'); pg.click('[data-a="8"]'); pg.click('.av >> nth=0') if pg.query_selector('.av') else pg.click('[data-v] >> nth=0'); pg.wait_for_timeout(500)
        pg.add_style_tag(content='.confetti{display:none!important}')
        S = {s: uri(d, s) for s in ['siraj', 'world', 'science', 'story', 'wudu', 'salah', 'reward', 'math', 'map']}
        def shot(name):
            pg.wait_for_timeout(500); pg.screenshot(path=os.path.join(OUT, f'{d}-{name}.png')); print('📸', d, name, flush=True)
        # 1) الرئيسية: خلفية العالم أعلى الشاشة وسراج المرسوم
        pg.evaluate("K.app.go('home')"); pg.wait_for_timeout(400)
        if S['world']: pg.evaluate("""(src) => { const v = document.querySelector('#view'); const h = document.createElement('div'); h.style.cssText = 'height:200px;margin:-8px -8px 10px;border-radius:0 0 26px 26px;background:url(' + src + ') center/cover;box-shadow:0 6px 18px rgba(0,0,0,.15)'; v.prepend(h); }""", S['world'])
        if S['siraj']: pg.evaluate(JS_IMG, ['#view .guide svg.mascot, #view svg.mascot', S['siraj'], 'width:84px;height:84px;object-fit:cover;border-radius:50%;box-shadow:0 3px 10px rgba(0,0,0,.18)'])
        shot('1-home')
        # 2) بطاقة درس العلوم
        pg.evaluate("K.app.go('lesson', {id: 'ul-03'})"); pg.wait_for_timeout(300); pg.click('#start'); pg.wait_for_timeout(300)
        if S['science']: pg.evaluate(JS_IMG, ['.big-e', S['science'], 'width:100%;max-width:330px;aspect-ratio:1;object-fit:cover;border-radius:20px'])
        shot('2-lesson-science')
        # 3) سؤال الرياضيات
        pg.evaluate("K.app.go('lesson', {id: 'ma-02'})"); pg.wait_for_timeout(300); pg.click('#start'); pg.wait_for_timeout(300)
        if S['math']: pg.evaluate(JS_IMG, ['.big-e', S['math'], 'width:100%;max-width:330px;aspect-ratio:1;object-fit:cover;border-radius:20px'])
        shot('3-lesson-math')
        # 4) القصة
        pg.evaluate("K.app.go('story', {id: 'qs-07'})"); pg.wait_for_timeout(400)
        if S['story']: pg.evaluate(JS_IMG, ['.big-e', S['story'], 'width:100%;max-width:340px;aspect-ratio:1;object-fit:cover;border-radius:20px'])
        shot('4-story')
        # 5) الوضوء و6) الصلاة داخل شاشة الشرح المصور
        for vx, s, n in [('wudu', 'wudu', '5-wudu'), ('salah', 'salah', '6-salah')]:
            pg.evaluate("([v]) => K.app.go('vx', {id: v})", [vx]); pg.wait_for_timeout(400)
            if s == 'salah':
                for _ in range(5):
                    nx = pg.query_selector('#vnx, .vx-next, [data-act=vnext]')
                    if nx: nx.click(); pg.wait_for_timeout(200)
            if S[s]: pg.evaluate(JS_IMG, ['#vxs', S[s], 'width:100%;aspect-ratio:1;object-fit:cover;border-radius:18px;display:block'])
            shot(n)
        # 7) الجوائز
        pg.evaluate("K.app.go('rewards')"); pg.wait_for_timeout(400)
        if S['reward']: pg.evaluate("""(src) => { const v = document.querySelector('#view .pane') || document.querySelector('#view'); const i = document.createElement('img'); i.src = src; i.style.cssText = 'width:100%;max-width:340px;aspect-ratio:1;object-fit:cover;border-radius:24px;display:block;margin:6px auto 12px'; v.insertBefore(i, v.children[1] || null); }""", S['reward'])
        shot('7-rewards')
        # 8) درس الجغرافيا
        pg.evaluate("K.app.go('lesson', {id: 'al-02'})"); pg.wait_for_timeout(300)
        if S['map']: pg.evaluate(JS_IMG, ['.big-e', S['map'], 'width:100%;max-width:330px;aspect-ratio:1;object-fit:cover;border-radius:20px'])
        shot('8-lesson-geo')
        ctx.close()
    b.close()
srv.terminate()
