# جولة تصوير: صور فعلية لكل الشاشات والألعاب والشروحات (للمراجعة البصرية). الاستخدام:
#   node tools/build.mjs --preview --out /tmp/kz/dist && python3 tests/tour.py /tmp/kz/dist /tmp/kz/tour
import subprocess, time, os, sys, json
from playwright.sync_api import sync_playwright
DIST = sys.argv[1] if len(sys.argv) > 1 else 'dist'
OUT = sys.argv[2] if len(sys.argv) > 2 else 'tests/tour'
ONLY = sys.argv[3].split(',') if len(sys.argv) > 3 else None
os.makedirs(OUT, exist_ok=True)
srv = subprocess.Popen([sys.executable, '-m', 'http.server', '8131', '-d', DIST], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1)
errors, shots = [], []
def snap(pg, name, title, full=False):
    pg.wait_for_timeout(450)
    p = os.path.join(OUT, name + '.png'); pg.screenshot(path=p, full_page=full); shots.append({'f': name + '.png', 't': title}); print('📸', name)
def go(pg, scr, prm=None):
    pg.evaluate('([s,p]) => { K.audio && K.audio.stop && K.audio.stop(); K.app.go(s, p || {}); }', [scr, prm]); pg.wait_for_timeout(350)
def want(group): return ONLY is None or group in ONLY
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome')
    ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, locale='ar')
    pg = ctx.new_page(); pg.add_init_script('window.__KONOZ_TEST__=1')
    pg.on('pageerror', lambda e: errors.append('JS: ' + str(e)))
    pg.goto('http://localhost:8131/'); pg.wait_for_timeout(600)
    if want('start'): snap(pg, '00-welcome', 'شاشة الترحيب')
    pg.click('text=لنبدأ المغامرة'); pg.wait_for_timeout(200); pg.query_selector('#cok') and pg.click('#cok')
    pg.fill('#nm', 'هلا'); pg.click('#nx'); pg.click('[data-a="8"]')
    if want('start'): snap(pg, '01-avatar', 'اختيار الصورة')
    pg.click('.av >> nth=0') if pg.query_selector('.av') else pg.click('[data-v] >> nth=0'); pg.wait_for_timeout(300)
    if want('start'): snap(pg, '02-diag', 'بداية تحديد المستوى')
    pg.evaluate("K.app.go('home')"); pg.wait_for_timeout(400)
    # تقدّم وهمي للمعاينة فقط
    pg.evaluate("""() => { const p = K.app.profile ? K.app.profile() : null; }""")
    if want('main'):
        snap(pg, '03-home', 'الرئيسية', True)
        for scr, t in [('learn', 'التعلّم: الأقسام'), ('play', 'مدينة اللعب'), ('quran', 'ركن القرآن'), ('me', 'صفحتي'), ('store', 'المتجر'), ('rewards', 'الأوسمة'), ('knowledge', 'خريطة المعرفة'), ('map', 'خريطة الرحلة'), ('vxhub', 'الشروحات المصورة'), ('g2_hub', 'الألعاب الجديدة'), ('hifz', 'خطة الحفظ'), ('board', 'لوحة الأبطال'), ('arena', 'ساحة التحدي')]:
            try: go(pg, scr); snap(pg, '04-' + scr, t, True)
            except Exception as e: errors.append(scr + ': ' + str(e))
    if want('sections'):
        for s in ['deen', 'lugha', 'riyada', 'thaqafa', 'alam', 'ulum', 'tarikh', 'akhlaq', 'thaka', 'qasas']:
            try: go(pg, 'section', {'s': s}); snap(pg, '05-sec-' + s, 'قسم: ' + s, True)
            except Exception as e: errors.append(s + ': ' + str(e))
    if want('lessons'):
        for lid in ['deen-03', 'deen-16', 'ar-02', 'ma-02', 'th-01', 'al-02', 'ul-03', 'ta-01', 'ak-02', 'tk-02']:
            try:
                go(pg, 'lesson', {'id': lid}); snap(pg, '06-' + lid + '-a', 'درس ' + lid + ': البداية')
                pg.click('#start'); pg.wait_for_timeout(200); snap(pg, '06-' + lid + '-b', 'درس ' + lid + ': بطاقة')
                for i in range(25):
                    if not pg.query_selector('#nx'): break
                    pg.click('#nx'); pg.wait_for_timeout(50)
                snap(pg, '06-' + lid + '-c', 'درس ' + lid + ': سؤال')
            except Exception as e: errors.append(lid + ': ' + str(e))
    if want('stories'):
        for sid in ['qs-01', 'qs-07']:
            try: go(pg, 'story', {'id': sid}); snap(pg, '07-' + sid, 'قصة ' + sid)
            except Exception as e: errors.append(sid + ': ' + str(e))
        try: go(pg, 'branch', {'id': 'br-02'}); snap(pg, '07-br-02', 'قصة تفاعلية')
        except Exception as e: errors.append('branch: ' + str(e))
    if want('vx'):
        for v in ['wudu', 'salah', 'adhan', 'clock', 'money', 'water', 'solar', 'plant', 'body', 'letters', 'fractions', 'shapes', 'teeth', 'street', 'map']:
            try:
                go(pg, 'vx', {'id': v}); snap(pg, '08-vx-' + v + '-1', 'شرح: ' + v + ' (الخطوة 1)')
                steps = 3 if v not in ('wudu', 'salah') else 12
                for i in range(steps):
                    nx = pg.query_selector('#vnx, .vx-next, [data-act=vnext]')
                    if not nx: break
                    nx.click(); pg.wait_for_timeout(250)
                    if v in ('wudu', 'salah'): snap(pg, '08-vx-' + v + '-' + str(i + 2), 'شرح: ' + v + ' (الخطوة ' + str(i + 2) + ')')
                if v not in ('wudu', 'salah'): snap(pg, '08-vx-' + v + '-2', 'شرح: ' + v + ' (لاحقًا)')
            except Exception as e: errors.append(v + ': ' + str(e))
    if want('games'):
        for g in ['spot', 'puzzle', 'worldmap', 'sounds', 'body', 'shop', 'lab', 'logic']:
            try:
                go(pg, 'g2_' + g); snap(pg, '09-g2-' + g, 'لعبة: ' + g)
                st = pg.query_selector('.g2-lv, [data-lv], .g2-start, #g2go')
                if st: st.click(); pg.wait_for_timeout(500); snap(pg, '09-g2-' + g + '-play', 'لعبة: ' + g + ' (أثناء اللعب)')
            except Exception as e: errors.append(g + ': ' + str(e))
        for g in ['memory', 'maze']:
            try: go(pg, 'game', {'g': g}); snap(pg, '10-game-' + g, 'لعبة: ' + g)
            except Exception as e: errors.append(g + ': ' + str(e))
        for th in ['flags', 'capitals', 'math', 'pattern']:
            try: go(pg, 'session', {'kind': 'quiz', 'theme': th, 'label': th}); snap(pg, '11-quiz-' + th, 'مسابقة: ' + th)
            except Exception as e: errors.append(th + ': ' + str(e))
    if want('parent'):
        for scr, t in [('parent', 'ركن ولي الأمر'), ('settings', 'الإعدادات')]:
            try: pg.evaluate("() => { K.ui._pgLock = 0; K.ui.parentGate = (t, f) => f(); }"); go(pg, scr); snap(pg, '12-' + scr, t, True)
            except Exception as e: errors.append(scr + ': ' + str(e))
    b.close()
srv.terminate()
json.dump({'shots': shots, 'errors': errors}, open(os.path.join(OUT, 'index.json'), 'w'), ensure_ascii=False)
print('shots', len(shots), 'errors', len(errors)); [print(' -', e) for e in errors[:40]]
