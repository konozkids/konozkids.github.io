"""يبني src/js/img3d.js من الصور الموجودة فعلًا في src/img/3d: خريطة رمز → صورة، ومعرّف → صورة (للدروس والشروحات والقصص).
ما لم يُنتج بعد لا يدخل الخريطة، فيبقى التطبيق يعمل بالرسوم الحالية حتى تكتمل المكتبة."""
import json, os, sys
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
SRC = os.path.join(ROOT, 'src'); IMG = os.path.join(SRC, 'img', '3d')
M = json.load(open(os.path.join(ROOT, 'tools', 'art', 'prod', 'manifest.json'), encoding='utf-8'))['assets']
have = {}
for r, _, fs in os.walk(IMG):
    for f in fs:
        if f.endswith('.webp'): have[f[:-5]] = os.path.relpath(os.path.join(r, f), SRC).replace(os.sep, '/')
emo, art, review = {}, {}, {}
for a in M:
    if a['id'] not in have: continue
    art[a['id']] = have[a['id']]
    if a['group'] in ('objects', 'people', 'faces'):
        for e in a['src']: emo[e] = have[a['id']]
    if a.get('review'): review[a['id']] = a['review']
for k in have:
    art.setdefault(k, have[k])   # عناصر v3 (سراج والجزر...) بأسمائها
js = ('/* مولّد آليًا: tools/art/prod/build_imgmap.py — صور كنوز ثلاثية الأبعاد (Z-Image-Turbo، Apache-2.0). */\n'
      'K.IMG3=' + json.dumps(emo, ensure_ascii=False) + ';\nK.ART3=' + json.dumps(art, ensure_ascii=False) + ';\nK.ART3_REVIEW=' + json.dumps(review, ensure_ascii=False) + ';\n')
open(os.path.join(SRC, 'js', 'img3d.js'), 'w', encoding='utf-8').write(js)
print('emoji', len(emo), 'art', len(art), 'review', len(review))
