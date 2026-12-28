# اختبار المنافسة على محاكي Firebase: جهازان (متصفحان منفصلان) يلعبان تحدّيًا برمز، ولوحة الأبطال العامة.
# التشغيل: داخل firebase emulators:exec، والتطبيق مخدوم على http://localhost:8125
import sys, time
from playwright.sync_api import sync_playwright
errs = []
def ok(c, m):
    print(('✓ ' if c else '✗ ') + m)
    if not c: errs.append(m)
def device(b, name, age):
    ctx = b.new_context(viewport={'width': 390, 'height': 844})
    pg = ctx.new_page(); pg.add_init_script('window.__KONOZ_TEST__=1; window.__KONOZ_EMU__=1')
    pg.on('pageerror', lambda e: errs.append(name + ' JS ' + str(e)))
    pg.goto('http://localhost:8125/'); pg.wait_for_timeout(400)
    pg.evaluate("([n,a]) => { const S = K.app.store; const p = S.createProfile(n, a, '🦁'); p.diagDone = true; p.placement = {}; p.xp = 30; p.log = p.log || {}; p.log[K.dayKey(Date.now())] = { xp: 30 }; S.state.meta.online = true; S.save(); }", [name, age])
    pg.reload(); pg.wait_for_function("K.cloud && K.cloud.user && K.cloud.db && K.cloud.db()", timeout=30000)
    return pg
with sync_playwright() as p:
    b = p.chromium.launch()
    A = device(b, 'هلا', 8); B = device(b, 'يوسف', 6)
    ok(True, 'الجهازان متصلان بالمحاكي')
    # 1) الغرفة
    A.evaluate("K.app.go('online', {g: 'math'})"); A.wait_for_selector('[data-mk="2"]'); A.click('[data-mk="2"]')
    A.wait_for_selector('.room-code', timeout=15000); code = A.inner_text('.room-code').strip()
    ok(len(code) == 4 and code.isdigit(), 'ظهر رمز الغرفة: ' + code)
    B.evaluate("K.app.go('online', {g: 'math'})"); B.wait_for_selector('#code'); B.fill('#code', '0000'); B.click('#jn'); B.wait_for_timeout(1500)
    ok(B.locator('#code').count() == 1, 'رمز خاطئ يرفض الانضمام')
    B.fill('#code', code); B.click('#jn')
    A.wait_for_function("window.__netQ && window.__netQ.n === 1", timeout=15000); B.wait_for_function("window.__netQ && window.__netQ.n === 1", timeout=15000)
    same = A.evaluate("JSON.stringify(window.__netQ.q.prompt)") == B.evaluate("JSON.stringify(window.__netQ.q.prompt)")
    ok(same, 'الجهازان يريان السؤال نفسه')
    # 2) ثماني جولات: هلا تجيب أولًا في الجولات الفردية، ويوسف في الزوجية
    for r in range(1, 9):
        A.wait_for_function(f"window.__netQ && window.__netQ.n === {r}", timeout=20000); B.wait_for_function(f"window.__netQ && window.__netQ.n === {r}", timeout=20000)
        W = A if r % 2 else B; L = B if r % 2 else A
        i = W.evaluate("window.__netQ.q.opts.findIndex(o => o.ok)")
        W.locator('.ar-opt').nth(i).click(); W.wait_for_selector('.ar-panel.win', timeout=15000)
        j = L.evaluate("window.__netQ.q.opts.findIndex(o => o.ok)"); L.locator('.ar-opt').nth(j).click(force=True)
    A.wait_for_selector('.reward-box, .pane h2', timeout=25000); B.wait_for_selector('.reward-box, .pane h2', timeout=25000)
    ok('تعادل' in A.inner_text('.pane') and 'تعادل' in B.inner_text('.pane'), 'النتيجة 4–4 والتعادل يظهر للاثنين')
    # 2ب) صاحب الغرفة يغلق التطبيق فجأة: المنافس لا يعلق
    A.evaluate("K.app.go('online', {g: 'tf'})"); A.wait_for_selector('[data-mk="2"]'); A.click('[data-mk="2"]')
    A.wait_for_selector('.room-code', timeout=15000); code2 = A.inner_text('.room-code').strip()
    B.evaluate("K.app.go('online', {g: 'tf'})"); B.wait_for_selector('#code'); B.fill('#code', code2); B.click('#jn')
    B.wait_for_function("window.__netQ && window.__netQ.n === 1", timeout=20000)
    A.close()
    B.wait_for_selector('.reward-box, .pane h2', timeout=70000)
    ok('خرج المنافسون' in B.inner_text('#view') or 'أحسنت' in B.inner_text('#view') or 'فزت' in B.inner_text('#view'), 'المنافس لا يعلق إذا أغلق صاحب الغرفة التطبيق فجأة')
    A = device(b, 'هلا', 8)
    # 3) لوحة الأبطال العامة
    for P, nm in ((A, 'هلا'), (B, 'يوسف')):
        P.evaluate("K.app.go('board', {tab: 'all'})"); P.wait_for_selector('#join', timeout=15000); P.click('#join')
        P.wait_for_selector('[data-n]'); P.locator('[data-n]').first.click(); P.wait_for_timeout(2500)
    A.evaluate("K.app.go('board', {tab: 'all'})"); A.wait_for_selector('.lb-row', timeout=15000)
    rows = A.locator('#lb .lb-row').all_inner_texts()
    ok(len(rows) >= 2, 'الترتيب العام يعرض الطفلين: ' + ' | '.join(rows))
    ok(not any('هلا' in x or 'يوسف' in x for x in rows), 'الأسماء الحقيقية لا تظهر في الترتيب العام')
    ok(A.locator('#lb .lb-row.me').count() == 1, 'صفّ الطفل مميّز')
    A.evaluate("K.app.go('board', {tab: 'week'})"); A.wait_for_selector('#lb .lb-row', timeout=15000); ok(A.locator('#lb .lb-row').count() >= 2, 'ترتيب الأسبوع يعمل')
    A.evaluate("K.app.go('board', {tab: 'family'})"); A.wait_for_timeout(500); ok('هلا' in A.inner_text('.lb'), 'ترتيب العائلة (على الجهاز) يعرض الاسم')
    A.screenshot(path='tests/shots/board.png')
print('\nأخطاء:', len(errs))
for e in errs: print(' -', e)
sys.exit(1 if errs else 0)
