# الأداء على جهاز ضعيف (تقييد المعالج ×4 و×6، شاشة 320×640، شبكة 3G بطيئة) + العمل دون إنترنت بعد التحميل.
# الاستعمال: python3 tests/perf_offline.py <مجلد البناء>
import subprocess, time, sys, json
from playwright.sync_api import sync_playwright
D = sys.argv[1] if len(sys.argv) > 1 else 'dist'; PORT = 8177
srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(PORT), '-d', D], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
U = f'http://localhost:{PORT}/'; res = {}; fails = []
def child(pg):
    pg.click('text=لنبدأ المغامرة'); pg.wait_for_timeout(150); pg.query_selector('#cok') and pg.click('#cok')
    pg.fill('#nm', 'تجربة'); pg.click('#nx'); pg.click('[data-a="8"]'); pg.click('[data-v="🐱"]'); pg.wait_for_timeout(300)
    if pg.query_selector('#skip'): pg.click('#skip')
try:
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome')
        for rate in (4, 6):
            ctx = b.new_context(viewport={'width': 320, 'height': 640}, locale='ar'); pg = ctx.new_page(); errs = []
            pg.on('pageerror', lambda e: errs.append(str(e)[:150]))
            cdp = ctx.new_cdp_session(pg); cdp.send('Emulation.setCPUThrottlingRate', {'rate': rate})
            cdp.send('Network.enable'); cdp.send('Network.emulateNetworkConditions', {'offline': False, 'latency': 150, 'downloadThroughput': 1.6e6 / 8, 'uploadThroughput': 750e3 / 8})
            t0 = time.time(); pg.goto(U, wait_until='load'); pg.wait_for_selector('text=لنبدأ المغامرة', timeout=60000); t_load = time.time() - t0
            child(pg)
            def nav(js, sel_wait=400):
                t = time.time(); pg.evaluate(js); pg.wait_for_timeout(sel_wait); return round(time.time() - t - sel_wait / 1000, 2)
            t_home = nav("K.app.home('home')"); t_learn = nav("K.app.home('learn')"); t_play = nav("K.app.home('play')")
            lid = pg.evaluate("K.content.lessons[0].id"); t_lesson = nav(f"K.app.go && K.app.go('lesson',{{id:'{lid}'}})")
            mem = pg.evaluate("performance.memory ? Math.round(performance.memory.usedJSHeapSize/1048576) : null")
            res[f'cpu x{rate}'] = {'first_load_s': round(t_load, 2), 'home_s': t_home, 'learn_s': t_learn, 'play_s': t_play, 'lesson_s': t_lesson, 'js_heap_mb': mem, 'js_errors': len(errs)}
            if errs: fails.append(f'x{rate} JS: ' + errs[0])
            ctx.close()
        # دون إنترنت: تحميل أول، انتظار عامل الخدمة، ثم قطع الشبكة وإعادة الفتح
        ctx = b.new_context(viewport={'width': 390, 'height': 844}, locale='ar'); pg = ctx.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)[:150]))
        pg.goto(U); pg.wait_for_selector('text=لنبدأ المغامرة', timeout=30000); child(pg)
        pg.wait_for_function("navigator.serviceWorker && navigator.serviceWorker.controller !== null", timeout=30000) if pg.evaluate("!!navigator.serviceWorker && !navigator.serviceWorker.controller") else None
        pg.reload(); pg.wait_for_timeout(1500)
        ctx.set_offline(True); pg.reload(); pg.wait_for_timeout(1500)
        ok_home = pg.evaluate("!!document.querySelector('#app') && document.querySelector('#app').innerText.length > 20")
        pg.evaluate("K.app.home('learn')"); pg.wait_for_timeout(500)
        ok_learn = pg.evaluate("document.querySelector('#app').innerText.length > 20")
        name_kept = pg.evaluate("document.body.innerText.includes('تجربة')")
        res['offline'] = {'home_renders': ok_home, 'learn_renders': ok_learn, 'profile_kept': name_kept, 'js_errors': len(errs)}
        if not (ok_home and ok_learn): fails.append('offline: app did not render')
        b.close()
finally:
    srv.terminate()
print(json.dumps(res, ensure_ascii=False, indent=1)); print('✗ ' + '; '.join(fails) if fails else '✓ الأداء والعمل دون إنترنت')
