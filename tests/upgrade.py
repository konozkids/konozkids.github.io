# اختبار الترقية: تقدّم طفل في النسخة العامة السابقة (main) ثم فتح 0.8 على العنوان نفسه — يجب أن يبقى كل شيء.
# الاستخدام: python3 tests/upgrade.py <مجلد بناء النسخة القديمة> <مجلد بناء 0.8>
import subprocess, time, json, sys
from playwright.sync_api import sync_playwright
OLD, NEW = sys.argv[1], sys.argv[2]
fails = []
def ok(c, m):
    print(('✓ ' if c else '✗ ') + m)
    if not c: fails.append(m)
AUTO = """() => { const q = document.querySelector('.q-card'); if (!q) return 'noq';
  const fb = document.querySelector('.feedback.show [data-act=next]'); if (fb) { fb.click(); return 'next'; }
  const L = [...q.querySelectorAll('[data-l]')];
  if (L.length) { for (const l of L) { if (l.classList.contains('right')) continue; for (const r of q.querySelectorAll('[data-r]')) { l.click(); r.click(); if (l.classList.contains('right')) break; } } return 'match'; }
  const chips = [...q.querySelectorAll('.chip')]; if (chips.length) { chips.forEach(c => !c.disabled && c.click()); return 'order'; }
  const o = q.querySelector('.opt:not(:disabled)'); if (o) { o.click(); return 'opt'; } return 'none'; }"""
def serve(d): return subprocess.Popen([sys.executable, '-m', 'http.server', '8133', '-d', d], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome')
    ctx = b.new_context(viewport={'width': 390, 'height': 844}, locale='ar')
    pg = ctx.new_page(); pg.add_init_script('window.__KONOZ_TEST__=1'); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    s = serve(OLD); time.sleep(1)
    pg.goto('http://localhost:8133/'); pg.wait_for_timeout(500)
    pg.click('text=لنبدأ المغامرة'); pg.wait_for_timeout(150); pg.query_selector('#cok') and pg.click('#cok'); pg.fill('#nm', 'يوسف'); pg.click('#nx'); pg.click('[data-a="6"]'); pg.click('[data-v="🐱"]'); pg.wait_for_timeout(300)
    pg.evaluate("K.app.home('home')"); pg.wait_for_timeout(300)
    pg.evaluate("K.app.go('lesson',{id:'ul-01'})"); pg.wait_for_timeout(200); pg.click('#start')
    for _ in range(20):
        if not pg.query_selector('#nx'): break
        pg.click('#nx'); pg.wait_for_timeout(50)
    for _ in range(40):
        if not pg.query_selector('.q-card'): break
        pg.evaluate(AUTO); pg.wait_for_timeout(60)
    before = pg.evaluate("(()=>{const p=K.app.store.active();return {name:p.name,xp:p.xp,coins:p.coins,lessons:Object.keys(p.lessons),items:Object.keys(p.items).length,ver:K.VERSION}})()")
    print('قبل:', json.dumps(before, ensure_ascii=False))
    s.terminate(); time.sleep(1); s = serve(NEW); time.sleep(1)
    pg.goto('http://localhost:8133/'); pg.wait_for_timeout(1000)
    pg.evaluate("navigator.serviceWorker.getRegistration().then(r=>r&&r.update())"); pg.wait_for_timeout(4000); pg.reload(); pg.wait_for_timeout(2000)
    after = pg.evaluate("(()=>{const p=K.app.store.active();return p?{name:p.name,xp:p.xp,coins:p.coins,lessons:Object.keys(p.lessons),items:Object.keys(p.items).length,ver:K.VERSION}:null})()")
    print('بعد:', json.dumps(after, ensure_ascii=False))
    ok(after is not None and after['ver'] != before['ver'], 'النسخة الجديدة تعمل على البيانات نفسها')
    ok(after and all(after[k] == before[k] for k in ('name', 'xp', 'coins', 'lessons', 'items')), 'بقي الاسم والنقاط والعملات والدروس وجدول المراجعة كما هي')
    pg.evaluate("K.app.home('home')"); pg.wait_for_timeout(400)
    ok(pg.evaluate("!!document.querySelector('#app .daily, #app .home, #app main') || document.body.innerText.includes('مغامرة اليوم')"), 'الرئيسية تعمل بعد الترقية')
    for n in ['learn', 'play', 'me', 'rewards']: pg.evaluate("n=>K.app.home(n)", n); pg.wait_for_timeout(200)
    ok(not errs, 'لا أخطاء JavaScript ' + '; '.join(errs[:3]))
    # حذف الملف من ركن الوالدين
    pg.evaluate("(()=>{const S=K.app.store; S.deleteProfile(S.active().id)})()"); pg.wait_for_timeout(200)
    ok(pg.evaluate("K.app.store.list().length") == 0 and 'يوسف' not in pg.evaluate("JSON.stringify(localStorage)"), 'حذف الملف يزيل بياناته من الجهاز')
    s.terminate(); b.close()
print('فشل:', len(fails))
