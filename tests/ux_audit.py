# تدقيق سهولة الاستخدام للأطفال: لكل شاشة زر رجوع واضح (أو شريط التنقل)، وأزرار استماع حيث يوجد نص تعليمات.
import subprocess, time, sys, json
from playwright.sync_api import sync_playwright
DIST = sys.argv[1] if len(sys.argv) > 1 else 'dist'
srv = subprocess.Popen([sys.executable, '-m', 'http.server', '8133', '-d', DIST], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
SCREENS = [('home', {}), ('learn', {}), ('play', {}), ('me', {}), ('rewards', {}), ('store', {}), ('knowledge', {}), ('report', {}), ('map', {}), ('quran', {}), ('surah', {'n': 112}),
  ('section', {'s': 'deen'}), ('lesson', {'id': 'deen-03'}), ('story', {'id': 'qs-01'}), ('branch', {'id': 'br-02'}), ('review', {}), ('session', {'kind': 'daily'}), ('session', {'kind': 'quiz', 'theme': 'flags', 'label': 'x'}),
  ('game', {'g': 'memory'}), ('game', {'g': 'maze'}), ('family', {'mode': 'vs'}), ('vxhub', {}), ('vx', {'id': 'wudu'}), ('hifz', {}), ('board', {}), ('arena', {}), ('online', {}), ('who', {}), ('settings', {}), ('parent', {}), ('messages', {}), ('voices', {}),
  ('g2_hub', {})] + [('g2_' + g, {}) for g in ['spot', 'puzzle', 'worldmap', 'sounds', 'body', 'shop', 'lab', 'logic']]
BACK = "[data-act=back], [data-act=quit], #x, .les-top .icon, .g2-back, .back"
JS = """() => { const vis = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden'; };
 const back = [...document.querySelectorAll('%s'), ...[...document.querySelectorAll('button, a')].filter(b => /رجوع|عودة|الرئيسية|إغلاق|إلغاء/.test(b.textContent + (b.getAttribute('aria-label')||'')))].filter(vis);
 const nav = [...document.querySelectorAll('.tabs, nav.tabbar, .tabbar')].filter(vis).length > 0;
 const say = [...document.querySelectorAll('.speak, .opt-say, .g2-say, .aq, [data-say], [aria-label*=استمع]')].filter(vis).length;
 const words = (document.querySelector('#app, main, body').innerText || '').split(/\\s+/).length;
 const bsz = back.length ? Math.min(...back.map(b => Math.min(b.getBoundingClientRect().width, b.getBoundingClientRect().height))) : 0;
 return { back: back.length, bsz: Math.round(bsz), nav, say, words }; }""" % BACK
res = []
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome'); ctx = b.new_context(viewport={'width': 390, 'height': 844}, locale='ar')
    pg = ctx.new_page(); pg.add_init_script('window.__KONOZ_TEST__=1'); pg.goto('http://localhost:8133/'); pg.wait_for_timeout(500)
    pg.click('text=لنبدأ المغامرة'); pg.wait_for_timeout(200); pg.query_selector('#cok') and pg.click('#cok'); pg.fill('#nm', 'هلا'); pg.click('#nx'); pg.click('[data-a="6"]'); pg.click('.av >> nth=0') if pg.query_selector('.av') else pg.click('[data-v] >> nth=0'); pg.wait_for_timeout(300)
    pg.evaluate("() => { K.ui.parentGate = (t, f) => f(); }")
    for name, prm in SCREENS:
        try:
            pg.evaluate("K.app.go('home')"); pg.wait_for_timeout(150)
            pg.evaluate("([s,p]) => K.app.go(s, p)", [name, prm]); pg.wait_for_timeout(500)
            if name == 'lesson' and pg.query_selector('#start'): pg.click('#start'); pg.wait_for_timeout(200)
            r = pg.evaluate(JS); r['s'] = name + (json.dumps(prm, ensure_ascii=False) if prm else ''); res.append(r)
        except Exception as e: res.append({'s': name, 'err': str(e)[:120]})
    b.close()
srv.terminate()
bad = [r for r in res if 'err' in r or (not r['back'] and not r['nav']) or (r.get('back') and r['bsz'] < 40)]
for r in res: print(('⚠️ ' if r in bad else '✓ ') + json.dumps(r, ensure_ascii=False))
print('problems', len(bad))
