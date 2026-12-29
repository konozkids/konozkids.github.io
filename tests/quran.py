# اختبار التلاوة المتواصلة والحفظ: الفجوة بين نهاية الآية وبداية التالية، والتكرار، ووقت الترديد، واختبر حفظي.
import subprocess, time, json, os, sys
from playwright.sync_api import sync_playwright
srv = subprocess.Popen([sys.executable, '-m', 'http.server', '8125', '-d', 'dist'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1); fails = []
def ok(c, m):
    print(('✓ ' if c else '✗ ') + m)
    if not c: fails.append(m)
HOOK = """() => { window.__q = []; const el = K.audio.qElement(); if (el.__h) return; el.__h = 1;
  ['playing', 'ended', 'error'].forEach((ev) => el.addEventListener(ev, () => window.__q.push([ev, performance.now(), el.currentTime, (el.src || '').slice(-12)]))); }"""
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--autoplay-policy=no-user-gesture-required'])
    pg = b.new_page(viewport={'width': 390, 'height': 844}, locale='ar'); pg.add_init_script('window.__KONOZ_TEST__=1')
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto('http://localhost:8125/'); pg.wait_for_timeout(400)
    pg.click('text=لنبدأ المغامرة'); pg.wait_for_timeout(150); pg.query_selector('#cok') and pg.click('#cok'); pg.fill('#nm', 'قارئ'); pg.click('#nx'); pg.click('[data-a="8"]'); pg.click('[data-v="🐱"]'); pg.wait_for_timeout(300)
    pg.evaluate("K.app.home('home')"); pg.wait_for_timeout(500)
    for n in (112, 1):
        pg.evaluate("n=>K.app.go('surah',{n})", n); pg.wait_for_timeout(500); pg.evaluate(HOOK)
        pg.click('#qp')
        for _ in range(90):
            pg.wait_for_timeout(500)
            if pg.evaluate("!document.querySelector('.ayah.on') && window.__q.filter(x=>x[0]=='ended').length>0"): break
        q = pg.evaluate('window.__q')
        ends = [x for x in q if x[0] == 'ended']; plays = [x for x in q if x[0] == 'playing']
        gaps = [round((plays[i + 1][1] - ends[i][1]) / 1000, 2) for i in range(min(len(ends), len(plays) - 1))]
        starts = [round(x[2], 2) for x in plays]
        exp = {112: 5, 1: 7}[n]
        ok(len(plays) >= exp, f'سورة {n}: شُغّلت {len(plays)} مقاطع (المتوقع {exp} مع البسملة)')
        ok(all(g < 0.35 for g in gaps), f'سورة {n}: الفجوة بين المقاطع (ثوانٍ) {gaps}')
        print('   نقطة البداية داخل كل ملف (تخطي الصمت):', starts)
        ok(any(x[0] == 'error' for x in q) is False, f'سورة {n}: لا أخطاء تشغيل')
    # التكرار 3 مرات
    pg.evaluate("K.app.go('surah',{n:112})"); pg.wait_for_timeout(400); pg.evaluate(HOOK)
    pg.click('[data-r="3"]'); pg.click('.ayah[data-a="4"]')
    for _ in range(40):
        pg.wait_for_timeout(500)
        if len([x for x in pg.evaluate('window.__q') if x[0] == 'ended']) >= 3: break
    q = pg.evaluate('window.__q'); srcs = [x[3] for x in q if x[0] == 'playing']
    ok(len(srcs) >= 3 and len(set(srcs[:3])) == 1, f'تكرار الآية 3 مرات {srcs[:3]}')
    # اختبر حفظي يخفي الآيات
    pg.evaluate("K.app.go('surah',{n:112})"); pg.wait_for_timeout(300); pg.click('label:has(#hide)')
    ok(pg.evaluate("getComputedStyle(document.querySelector('.ayah .full')).display==='none' && getComputedStyle(document.querySelector('.ayah .hint')).display!=='none'"), 'اختبر حفظي: تظهر أول كلمة فقط')
    # وقت الترديد: فجوة أطول بعد كل آية
    pg.evaluate("K.app.go('surah',{n:112})"); pg.wait_for_timeout(300); pg.evaluate(HOOK); pg.click('label:has(#echo)'); pg.click('.ayah[data-a="1"]')
    for _ in range(40):
        pg.wait_for_timeout(500)
        if len([x for x in pg.evaluate('window.__q') if x[0] == 'playing']) >= 3: break
    q = pg.evaluate('window.__q'); e = [x for x in q if x[0] == 'ended']; pl = [x for x in q if x[0] == 'playing']
    ok(len(e) >= 2 and len(pl) >= 3 and (pl[2][1] - e[1][1]) / 1000 > 1.5, 'وقت الترديد يترك مهلة بعد الآية')
    ok(not errs, 'لا أخطاء JavaScript ' + '; '.join(errs[:3]))
    b.close()
srv.terminate()
print('فشل:', len(fails))
