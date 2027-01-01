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
# 0.8: اليد اليسرى = صورة اليد اليمنى معكوسة أفقيًا (لا تُولَّد مرتين حتى لا تختلط اليمنى باليسرى)
if 'obj-hand-right' in have and 'obj-hand-left' not in have:
    from PIL import Image, ImageOps
    src_ = os.path.join(SRC, have['obj-hand-right']); dst_ = src_.replace('obj-hand-right', 'obj-hand-left')
    ImageOps.mirror(Image.open(src_)).save(dst_, 'WEBP', quality=90); have['obj-hand-left'] = have['obj-hand-right'].replace('obj-hand-right', 'obj-hand-left')
emo, art, review = {}, {}, {}
REJ = {a['id'] for a in M if a.get('reject')}   # صور رُفضت بعد المراجعة البصرية: لا تُستعمل، ويُنتج بديلها بمعرّف جديد
for k in REJ: have.pop(k, None)
for a in M:
    if a['id'] not in have: continue
    art[a['id']] = have[a['id']]
    if a.get('replaces'): art[a['replaces']] = have[a['id']]   # 0.8: بديل صورة مرفوضة يأخذ مكانها
    if a['group'] in ('objects', 'people', 'faces'):
        for e in a['src']: emo[e] = have[a['id']]
    if a.get('review'): review[a['id']] = a['review']
for k in have:
    art.setdefault(k, have[k])
# صور المتجر (الشخصيات الجديدة) تحل محل رموزها أينما ظهرت
for e, aid in {'🦄': 'avatar-unicorn', '🐉': 'avatar-dragon', '🦖': 'avatar-dino', '🐬': 'avatar-dolphin', '🦚': 'avatar-peacock', '🐯': 'avatar-tiger', '🚀': 'avatar-rocket', '🦅': 'avatar-falcon', '🐫': 'avatar-camel', '🦉': 'avatar-owl'}.items():
    if aid in have: emo.setdefault(e, have[aid])   # عناصر v3 (سراج والجزر...) بأسمائها
if 'obj-hand-left' in have: emo['🫲'] = have['obj-hand-left']
# 0.8: أفراد العائلة في شاشات العائلة والمنافسة والملف
for e, aid in {'👨': 'adult-father', '👩': 'adult-mother', '👴': 'adult-grandpa', '👵': 'adult-grandma'}.items():
    if aid in have: emo.setdefault(e, have[aid])
# الشروحات: خطوة → صورة (مع إعادة استعمال الصور المتطابقة)
REUSE = {'wudu': {1: 'wudu-hands'}, 'salah': {7: 'vx-salah-5'}, 'adhan': {2: 'vx-adhan-1', 3: 'vx-adhan-1', 4: 'vx-adhan-1', 5: 'vx-adhan-1', 7: 'vx-adhan-1'},
         'plant': {0: 'plant-seed', 1: 'vx-plant-roots', 2: 'plant-sprout', 3: 'plant-young', 4: 'plant-flower', 5: 'vx-plant-fruit', 6: 'lesson-ul-03'}, 'body': {7: 'lesson-ul-01'}}
vx = {}
for a in M:
    if a['group'] == 'vx' and a['id'] in have:
        k = a['src'][0]; v, n = k.rsplit('-', 1)
        if n.isdigit(): vx.setdefault(v, {})[int(n)] = {'src': have[a['id']], 'review': a.get('review', '')}
for v, m in REUSE.items():
    for n, aid in m.items():
        if aid in have and n not in vx.get(v, {}): vx.setdefault(v, {})[n] = {'src': have[aid], 'review': 'مراجعة شرعية' if v in ('wudu', 'salah', 'adhan') else ''}
# القصص: صفحة → صورة (المشهد يغطي صفحاته، والصفحات بعده حتى المشهد التالي)
story = {}
for a in M:
    if a['group'] == 'stories' and a['id'] in have:
        sid, pg = a['src'][0].split(':')
        if not sid.startswith('qs-'): continue
        first = int(pg.split('-')[0]); story.setdefault(sid, {})[first] = have[a['id']]
for sid, m in story.items():
    ks = sorted(m); filled = {}
    for i in range(0, 12):
        prev = [k for k in ks if k <= i]
        if prev: filled[i] = m[prev[-1]]
    story[sid] = filled
# ملفات متطابقة المحتوى (نفس الرسم لرمزين) تُوحَّد على ملف واحد، فلا تُحمَّل الصورة مرتين
import hashlib
_canon = {}
def _c(v):
    if isinstance(v, dict): return {k: _c(x) for k, x in v.items()}
    if isinstance(v, list): return [_c(x) for x in v]
    if isinstance(v, str) and v.endswith('.webp') and os.path.exists(os.path.join(SRC, v)):
        h = hashlib.md5(open(os.path.join(SRC, v), 'rb').read()).hexdigest()
        return _canon.setdefault(h, v)
    return v
emo, vx, story, art, review = _c(emo), _c(vx), _c(story), _c(art), _c(review)
js = ('/* مولّد آليًا: tools/art/prod/build_imgmap.py — صور كنوز ثلاثية الأبعاد (Z-Image-Turbo، Apache-2.0). */\n'
      'K.IMG3=' + json.dumps(emo, ensure_ascii=False) + ';\nK.VX3=' + json.dumps(vx, ensure_ascii=False) + ';\nK.STORY3=' + json.dumps(story, ensure_ascii=False) + ';\nK.ART3=' + json.dumps(art, ensure_ascii=False) + ';\nK.ART3_REVIEW=' + json.dumps(review, ensure_ascii=False) + ';\n')
open(os.path.join(SRC, 'js', 'img3d.js'), 'w', encoding='utf-8').write(js)
print('emoji', len(emo), 'art', len(art), 'review', len(review))
