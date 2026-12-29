"""يبني قائمة إنتاج مكتبة كنوز ثلاثية الأبعاد كاملة (manifest.json) من محتوى التطبيق نفسه.
المجموعات: chars, worlds(جاهزة في v3), objects(بدل الإيموجي), faces, people, games, rewards, avatars, lessons, vx, stories.
الرموز التي يجب أن تكون دقيقة هندسيًا (أشكال، أسهم، علامات حساب، أرقام، ساعات، قلوب) تُرسم بالكود ولا تُولَّد.
الاستخدام: python build_manifest.py <emoji_freq.json> <out manifest.json>"""
import json, os, sys, unicodedata
HERE = os.path.dirname(os.path.abspath(__file__))
STYLE = ("high quality stylized 3D render like a modern animated feature film, soft rounded clay-like forms, smooth matte materials with subtle subsurface glow, "
         "soft global illumination, gentle rim light, clean vibrant saturated colors, {pal}, crisp clean details, child-friendly, no text, no letters, no numbers, no writing, no watermark")
CUT = ", single subject isolated and centered on a plain pure white background, entire object visible with margin, soft contact shadow"
SIRAJ = ("Siraj, a cute small mascot character: a traditional Arabic lantern (fanous) with a golden brass frame, a rounded dome top with a small ring handle, "
         "simple star-shaped cut-out patterns on the brass, a round glowing warm-yellow glass body with a tiny soft flame inside, a friendly face on the glass "
         "with big round glossy dark eyes, small rosy cheeks and a small smile, short rounded brass arms, two small round brass feet")
CH = json.load(open(os.path.join(HERE, 'characters.json'), encoding='utf-8'))   # أوصاف الشخصيات الثابتة
A = []
def add(id, group, title, prompt, pal='bright cheerful colors', cut=True, w=768, h=768, seed=42, review='', src=None, out=512):
    A.append({'id': id, 'group': group, 'title': title, 'cut': cut, 'w': w, 'h': h, 'seed': seed, 'out': out, 'review': review, 'src': src or [],
              'prompt': prompt + ', ' + STYLE.format(pal=pal) + (CUT if cut else '')})

# ---------- 1) الشخصيات ----------
for pid, t, pose in [('siraj-sad', 'سراج حزين بلطف', 'a gentle slightly sad but kind expression, small hands together'),
                     ('siraj-wow', 'سراج متفاجئ', 'surprised and amazed, mouth open in an O, eyes wide, sparkles'),
                     ('siraj-point', 'سراج يشير', 'pointing to the side with one arm, explaining, friendly'),
                     ('siraj-listen', 'سراج يستمع', 'one hand behind his ear listening carefully, attentive smile'),
                     ('siraj-sleep', 'سراج نائم', 'sleeping peacefully with closed eyes, dim soft glow, tiny floating stars'),
                     ('siraj-bye', 'سراج يودّع', 'waving goodbye with both arms, warm smile'),
                     ('siraj-star', 'سراج يحمل نجمة', 'holding a big shiny golden star above his head proudly')]:
    add(pid, 'chars', t, SIRAJ + ', ' + pose + ', full body front view', 'warm gold and amber with soft teal accents', seed=7, out=640)
for k, c in CH['kids'].items():
    if k in ('zaid', 'layan'): continue   # جاهزان في v3
    add('kid-' + k, 'chars', c['title'], c['desc'] + ', ' + c['pose'] + ', full body front view, character design sheet pose', c['pal'], seed=c['seed'], out=640)
for k, c in CH['adults'].items():
    add('adult-' + k, 'chars', c['title'], c['desc'] + ', standing, friendly, full body front view', c['pal'], seed=c['seed'], out=640)

# ---------- 2) مكتبة الأشياء (بدل الإيموجي) ----------
E = json.load(open(sys.argv[1], encoding='utf-8'))
FIX = json.load(open(os.path.join(HERE, 'objects_fix.json'), encoding='utf-8'))
CODE, FACE, PEOPLE, REVIEW = set(FIX['code']), FIX['faces'], FIX['people'], FIX['review']
faces_done = set()
for e, f in E:
    if e in CODE: continue
    if e in FACE:
        fk = FACE[e]
        if fk in faces_done: continue
        faces_done.add(fk); d = FIX['face_desc'][fk]
        add('face-' + fk, 'faces', 'تعبير: ' + fk, CH['kids']['zaid']['desc'].split(',')[0] + ' head and shoulders portrait, ' + d, 'warm skin tones and teal', seed=21, src=[x for x, y in FACE.items() if y == fk])
        continue
    oid = 'obj-' + '-'.join('%x' % ord(c) for c in e if c not in '\ufe0f\u200d')
    if e in PEOPLE:
        add(oid, 'people', e, PEOPLE[e] + ', full body', 'friendly natural colors', seed=31, src=[e], review=REVIEW.get(e, ''))
        continue
    name = FIX['names'].get(e) or ' '.join(unicodedata.name(c, '') for c in e if c not in '\ufe0f\u200d').lower()
    add(oid, 'objects', e, 'a single ' + name + ', simple iconic shape, for a children educational app', 'bright natural colors', seed=11, src=[e], review=REVIEW.get(e, ''))

# ---------- 3) الألعاب والجوائز ----------
for g in json.load(open(os.path.join(HERE, 'games.json'), encoding='utf-8')):
    add('game-' + g['id'], 'games', g['t'], g['p'], g['pal'], seed=91, out=640)
for b in json.load(open(os.path.join(HERE, 'rewards.json'), encoding='utf-8')):
    add(b['id'], 'rewards', b['t'], b['p'], b.get('pal', 'gold, teal and ruby'), seed=81, out=512)

# ---------- 4) الدروس والشروحات والقصص (أوصاف مكتوبة يدويًا ومراجعة الدقة) ----------
for fn, grp, out in [('lessons.json', 'lessons', 768), ('vx.json', 'vx', 768), ('stories.json', 'stories', 960)]:
    p = os.path.join(HERE, fn)
    if not os.path.exists(p): continue
    for x in json.load(open(p, encoding='utf-8')):
        desc = x['p']
        for k, c in {**CH['kids'], **CH['adults']}.items():
            desc = desc.replace('{' + k + '}', c['desc'])
        add(x['id'], grp, x['t'], desc, x.get('pal', 'vibrant clean colors'), cut=x.get('cut', False),
            w=x.get('w', 896 if grp == 'stories' else 768), h=x.get('h', 640 if grp == 'stories' else 768), seed=x.get('seed', 42),
            review=x.get('review', ''), src=x.get('src', []), out=out)

json.dump({'style': STYLE, 'assets': A}, open(sys.argv[2], 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
from collections import Counter
print(len(A), dict(Counter(a['group'] for a in A)))
