# مسح شامل: كل الشاشات وكل الألعاب على 4 مقاسات (هاتف صغير، هاتف، لوحي، لوحي أفقي).
# لكل شاشة: أخطاء JavaScript، وتمرير أفقي، وعناصر خارج الشاشة، وصور مكسورة، ثم لعب تلقائي قصير لكل لعبة.
import subprocess, time, json, os, sys
from playwright.sync_api import sync_playwright
os.makedirs('tests/sweep', exist_ok=True)
srv = subprocess.Popen([sys.executable, '-m', 'http.server', '8124', '-d', 'dist'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1)
SIZES = [('s320', 320, 640), ('p390', 390, 844), ('t768', 768, 1024), ('t1180', 1180, 820)]
issues = []
SEED = """() => {
  const S = K.app.store; if (!S.active()) { K.app.store.createChild && 0; }
}"""
PROBE = """() => {
  const W = document.documentElement.clientWidth, out = [];
  if (document.documentElement.scrollWidth > W + 2) out.push('horizontal-scroll ' + document.documentElement.scrollWidth + '>' + W);
  document.querySelectorAll('img').forEach(i => { if (i.complete && i.naturalWidth === 0 && i.getAttribute('src')) out.push('broken-img ' + i.getAttribute('src')); });
  document.querySelectorAll('button, .opt, .tile, a').forEach(b => { const r = b.getBoundingClientRect(); if (r.width > 0 && (r.right > W + 2 || r.left < -2)) out.push('offscreen ' + (b.textContent || '').trim().slice(0, 30)); });
  return out.slice(0, 6);
}"""
PLAY = """() => { // نقرات عشوائية آمنة داخل اللعبة (لا أزرار الخروج)
  const c = [...document.querySelectorAll('#app button:not([disabled]), #app .opt:not([disabled]), #app [data-i], #app [data-k], #app [data-o]')].filter(b => !/✖|خروج|رجوع|الرئيسية/.test(b.textContent || '') && b.offsetParent);
  if (!c.length) return 0; c[Math.floor(Math.random() * c.length)].click(); return c.length; }"""
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for tag, w, hgt in SIZES:
        ctx = b.new_context(viewport={'width': w, 'height': hgt}, device_scale_factor=1, locale='ar', user_agent='Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1' if w < 700 else None)
        pg = ctx.new_page(); pg.add_init_script('window.__KONOZ_TEST__=1')
        errs = []
        pg.on('pageerror', lambda e: errs.append('JS: ' + str(e)[:200]))
        pg.goto('http://localhost:8124/'); pg.wait_for_timeout(400)
        # ملف طفل سريع عبر الواجهة
        pg.click('text=لنبدأ المغامرة'); pg.wait_for_timeout(150); pg.query_selector('#cok') and pg.click('#cok'); pg.fill('#nm', 'تجربة'); pg.click('#nx'); pg.click('[data-a="8"]'); pg.click('[data-v="🐱"]'); pg.wait_for_timeout(300)
        if pg.query_selector('#skip'): pg.click('#skip')
        pg.evaluate("K.app.home('home')"); pg.wait_for_timeout(300)
        screens = pg.evaluate("Object.keys(K.app._S||{})")
        lessons = pg.evaluate("K.content.lessons.map(l=>l.id)")
        games = pg.evaluate("Object.keys(K.games||{}).filter(k=>typeof K.games[k]==='function' && !/Qs$/.test(k))")
        g2 = pg.evaluate("(K.games2||[]).map(g=>g.id)")
        plan = [('home', {}), ('learn', {}), ('play', {}), ('me', {}), ('rewards', {}), ('store', {}), ('map', {}), ('quran', {}), ('vxhub', {}), ('knowledge', {}), ('report', {}), ('settings', {}), ('settings', {'parent': 1}), ('voices', {}), ('family', {}), ('arena', {}), ('board', {}), ('who', {}), ('g2_hub', {}), ('messages', {})]
        plan += [('section', {'s': s}) for s in pg.evaluate("K.content.sections.map(s=>s.id)")]
        plan += [('surah', {'n': n}) for n in [1, 112, 114]]
        plan += [('lesson', {'id': i}) for i in lessons[::7]]
        plan += [('session', {'kind': 'quiz', 'theme': t}) for t in ['capitals', 'flags', 'math', 'pattern', 'deen', 'all']]
        for name, prm in plan:
            if name not in screens: continue
            try:
                pg.evaluate("([n,p])=>K.app.go(n,p)", [name, prm]); pg.wait_for_timeout(250)
                pr = pg.evaluate(PROBE)
                for x in pr: issues.append(f'{tag} {name} {json.dumps(prm, ensure_ascii=False)}: {x}')
                if tag == 'p390': pg.screenshot(path=f'tests/sweep/{name}-{"-".join(str(v) for v in prm.values()) or "x"}.png')
            except Exception as e: issues.append(f'{tag} {name}: EXC {str(e)[:150]}')
        for g in games:
            try:
                pg.evaluate("g=>K.app.go('game',{g})", g); pg.wait_for_timeout(200)
                for _ in range(40): pg.evaluate(PLAY); pg.wait_for_timeout(40)
                for x in pg.evaluate(PROBE): issues.append(f'{tag} game:{g}: {x}')
                if tag == 'p390': pg.screenshot(path=f'tests/sweep/game-{g}.png')
            except Exception as e: issues.append(f'{tag} game:{g}: EXC {str(e)[:150]}')
        for g in g2:
            try:
                pg.evaluate("g=>K.app.go('g2_'+g,{})", g); pg.wait_for_timeout(300)
                for x in pg.evaluate(PROBE): issues.append(f'{tag} g2:{g}: {x}')
                if tag == 'p390': pg.screenshot(path=f'tests/sweep/g2-{g}.png')
                for _ in range(60): pg.evaluate(PLAY); pg.wait_for_timeout(50)
                if tag == 'p390': pg.screenshot(path=f'tests/sweep/g2-{g}-play.png')
            except Exception as e: issues.append(f'{tag} g2:{g}: EXC {str(e)[:150]}')
        for e in errs: issues.append(f'{tag} {e}')
        ctx.close()
    b.close()
srv.terminate()
print('screens tested; issues:', len(issues))
seen = set()
for x in issues:
    k = x.split(' ', 1)[1]
    if k in seen: continue
    seen.add(k); print(x)
