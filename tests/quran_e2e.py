# اختبار تواصل التلاوة: يقيس الفاصل بين نهاية الآية وبداية التي تليها (مع الإنترنت ثم دونه).
# الاستخدام: python3 tests/quran_e2e.py dist chromium|webkit
import subprocess, time, sys, json
from playwright.sync_api import sync_playwright
DIST = sys.argv[1] if len(sys.argv) > 1 else 'dist'
ENGINE = sys.argv[2] if len(sys.argv) > 2 else 'chromium'
PORT = 8141
srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(PORT), '-d', DIST], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1)
errors = []
HOOK = """() => { window.__q = []; const el = K.audio.qElement();
  ['playing', 'ended'].forEach((ev) => el.addEventListener(ev, () => window.__q.push([ev, performance.now(), (el.currentSrc || '').slice(-12)]))); }"""
def gaps(pg, surah, n_ayat, label):
    pg.evaluate("K.app.go('surah', {n: %d})" % surah); pg.wait_for_timeout(500)
    pg.evaluate(HOOK); pg.click('#qp')
    t0 = time.time()
    while time.time() - t0 < 90:
        ev = pg.evaluate('window.__q')
        if sum(1 for e in ev if e[0] == 'ended') >= n_ayat: break
        pg.wait_for_timeout(500)
    ev = pg.evaluate('window.__q')
    out = []
    for i, e in enumerate(ev):
        if e[0] == 'ended':
            nxt = next((x for x in ev[i + 1:] if x[0] == 'playing'), None)
            if nxt: out.append(round(nxt[1] - e[1]))
    print(label, ENGINE, 'ayat ended:', sum(1 for e in ev if e[0] == 'ended'), 'gaps ms:', out)
    if not out: errors.append(label + ': لم تُشغَّل التلاوة')
    elif max(out) > 350: errors.append(label + ': فاصل برمجي كبير %d ms' % max(out))
    pg.evaluate("K.app.go('quran')"); pg.wait_for_timeout(300)
    return out
with sync_playwright() as p:
    br = getattr(p, ENGINE)
    args = {'args': ['--autoplay-policy=no-user-gesture-required']} if ENGINE == 'chromium' else {}
    if ENGINE == 'chromium' and len(sys.argv) > 3: args['executable_path'] = sys.argv[3]
    b = br.launch(**args)
    ctx = b.new_context(viewport={'width': 390, 'height': 844}, locale='ar')
    pg = ctx.new_page(); pg.add_init_script('window.__KONOZ_TEST__=1')
    pg.on('pageerror', lambda e: errors.append('JS: ' + str(e)))
    pg.goto('http://localhost:%d/' % PORT); pg.wait_for_timeout(800)
    pg.click('text=لنبدأ المغامرة'); pg.wait_for_timeout(200); pg.query_selector('#cok') and pg.click('#cok')
    pg.fill('#nm', 'هلا'); pg.click('#nx'); pg.click('[data-a="8"]')
    pg.click('.av >> nth=0') if pg.query_selector('.av') else pg.click('[data-v] >> nth=0'); pg.wait_for_timeout(600)
    pg.evaluate("K.app.go('quran')"); pg.wait_for_timeout(400)
    online = gaps(pg, 112, 5, 'مع الإنترنت (الإخلاص + البسملة)')
    # دون إنترنت: بعد أن حفظها عامل الخدمة في المرة الأولى
    pg.wait_for_timeout(1500); ctx.set_offline(True)
    offline = gaps(pg, 112, 5, 'دون إنترنت')
    ctx.set_offline(False)
    b.close()
srv.terminate()
print(json.dumps({'engine': ENGINE, 'online': online, 'offline': offline, 'errors': errors}, ensure_ascii=False))
sys.exit(1 if errors else 0)
