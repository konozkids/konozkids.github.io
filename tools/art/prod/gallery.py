"""يبني صفحة معرض لكل صور كنوز ثلاثية الأبعاد المنجزة (للمراجعة فقط): gallery.py <مجلد img/3d> <ملف الإخراج>"""
import json, os, sys, html
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
M = json.load(open(os.path.join(ROOT, 'tools', 'art', 'prod', 'manifest.json'), encoding='utf-8'))['assets']
M = [a for a in M if not a.get('reject')]   # المرفوض بعد المراجعة لا يظهر ولا يُحسب
IMG, OUT = sys.argv[1], sys.argv[2]
have = {}
for r, _, fs in os.walk(IMG):
    for f in fs:
        if f.endswith('.webp'): have[f[:-5]] = os.path.relpath(os.path.join(r, f), os.path.dirname(OUT)).replace(os.sep, '/')
G = {'chars': 'الشخصيات وسراج', 'faces': 'وجوه المشاعر', 'people': 'الأشخاص والمهن', 'objects': 'الأشياء (بدل الرموز)', 'games': 'الألعاب',
     'rewards': 'الأوسمة والجوائز', 'lessons': 'صور الدروس', 'vx': 'الشروحات المصوّرة', 'stories': 'مشاهد القصص'}
done = sum(a['id'] in have for a in M)
secs = []
for g, name in G.items():
    A = [a for a in M if a['group'] == g]; got = [a for a in A if a['id'] in have]
    cards = ''.join('<figure%s><img loading="lazy" src="%s" alt=""><figcaption><b>%s</b><small>%s</small>%s</figcaption></figure>' % (
        ' class="rv"' if a.get('review') else '', have[a['id']], html.escape(a['title']), html.escape(a['id'] + (' · ' + ' '.join(a['src'][:3]) if a['src'] and g in ('objects', 'people', 'faces') else '')),
        '<em>⚠ %s</em>' % html.escape(a['review']) if a.get('review') else '') for a in got)
    secs.append('<section><h2>%s <span>%d / %d</span></h2>%s</section>' % (name, len(got), len(A), '<div class="g">' + cards + '</div>' if got else '<p class="w">لم تُنتج بعد — قيد الإنتاج</p>'))
open(OUT, 'w', encoding='utf-8').write('''<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow">
<title>معرض صور كنوز (للمراجعة)</title><style>
body{margin:0;font-family:system-ui,"Segoe UI",Tahoma,sans-serif;background:#f4f1ff;color:#2b2550}
header{position:sticky;top:0;background:#fff;padding:12px 16px;box-shadow:0 2px 10px #0001;z-index:2}h1{margin:0;font-size:19px}header p{margin:4px 0 0;font-size:13px;color:#6b6590}
.bar{height:8px;background:#e6e0ff;border-radius:9px;margin-top:8px;overflow:hidden}.bar i{display:block;height:100%%;background:linear-gradient(90deg,#7c5cff,#26c6a6)}
section{padding:8px 14px}h2{font-size:17px;margin:14px 0 8px}h2 span{font-size:13px;color:#7c5cff;background:#ece6ff;border-radius:20px;padding:2px 9px}
.g{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:10px}
figure{margin:0;background:#fff;border-radius:16px;padding:8px;box-shadow:0 2px 8px #2b25500d;text-align:center}figure.rv{outline:2px solid #ffb020}
figure img{width:100%%;aspect-ratio:1;object-fit:contain;border-radius:10px;background:#faf9ff}
figcaption b{display:block;font-size:13px;margin-top:4px}figcaption small{display:block;font-size:11px;color:#8a85a8;direction:ltr}figcaption em{display:block;font-size:11px;color:#b36b00;font-style:normal;margin-top:3px}
.w{color:#8a85a8;font-size:14px}</style></head><body>
<header><h1>معرض صور كنوز ثلاثية الأبعاد</h1><p>اكتمل %d من %d صورة · الإطار البرتقالي = يحتاج مراجعة بشرية (شرعية أو علمية) · صفحة مراجعة فقط وليست جزءًا من التطبيق</p><div class="bar"><i style="width:%.1f%%"></i></div></header>
%s</body></html>''' % (done, len(M), 100 * done / len(M), ''.join(secs)))
print(done, len(M))
