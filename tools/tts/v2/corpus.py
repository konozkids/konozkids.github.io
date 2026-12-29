"""يبني قائمة التسجيل الكاملة من دفعات التشكيل اليدوي (tools/tts/v2/diac/batch-*.json) ويقسمها إلى مقاطع ثابتة.
لا يدخل أي نص قرآني (لا يُسجَّل القرآن بالذكاء الاصطناعي أبدًا). الاستعمال: corpus.py <مجلد الإخراج> <حجم المقطع> [all]"""
import json, glob, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__)); OUT, N = sys.argv[1], int(sys.argv[2])
os.makedirs(OUT, exist_ok=True)
items, seen, late = [], set(), []
# أسماء الحروف المفردة (تُقال باسمها)، والحرف بحركة يُقال صوتُه بجملة تمهيد ثم يُقصّ (pipeline: letter_name / letter_sound)
NAMES = {'ا': 'أَلِفٌ', 'أ': 'أَلِفٌ', 'ب': 'بَاءٌ', 'ت': 'تَاءٌ', 'ث': 'ثَاءٌ', 'ج': 'جِيمٌ', 'ح': 'حَاءٌ', 'خ': 'خَاءٌ', 'د': 'دَالٌ', 'ذ': 'ذَالٌ', 'ر': 'رَاءٌ', 'ز': 'زَايٌ', 'س': 'سِينٌ', 'ش': 'شِينٌ', 'ص': 'صَادٌ', 'ض': 'ضَادٌ', 'ط': 'طَاءٌ', 'ظ': 'ظَاءٌ', 'ع': 'عَيْنٌ', 'غ': 'غَيْنٌ', 'ف': 'فَاءٌ', 'ق': 'قَافٌ', 'ك': 'كَافٌ', 'ل': 'لَامٌ', 'م': 'مِيمٌ', 'ن': 'نُونٌ', 'ه': 'هَاءٌ', 'و': 'وَاوٌ', 'ي': 'يَاءٌ'}
for f in sorted(glob.glob(os.path.join(HERE, 'diac', 'batch-*.json'))):
    for x in json.load(open(f, encoding='utf-8')):
        if x['key'] in seen or x.get('pack') == 'quran' or re.search('[﴿﴾]', x['text']): continue
        seen.add(x['key'])
        words = re.findall('[\u0621-\u064A]+', x['text'])
        kind = 'word' if len(words) == 1 and len(words[0]) > 1 else ('skip' if not words or (len(words) == 1) else 'text')
        if kind == 'skip':   # تُلحق في آخر القائمة حتى لا تتغير حدود المقاطع التي أُنتجت
            core = re.sub('[^\u0621-\u064A\u064B-\u0652]', '', x['say']); bare = re.sub('[\u064B-\u0652]', '', core)
            sw = re.findall('[\u0621-\u064A]+', re.sub('[\u064B-\u0652]', '', x['say']))
            if len(sw) > 1: late.append({'id': x['key'], 'cat': x.get('pack', ''), 'kind': 'text', 'shown': x['text'], 'say': x['say']})   # أرقام بوحدة مكتوبة كلمات
            elif len(bare) == 1 and core == bare and bare in NAMES: late.append({'id': x['key'], 'cat': x.get('pack', ''), 'kind': 'letter_name', 'shown': x['text'], 'say': NAMES[bare]})
            elif len(bare) == 1: late.append({'id': x['key'], 'cat': x.get('pack', ''), 'kind': 'letter_sound', 'shown': x['text'], 'say': core})
            elif sw: late.append({'id': x['key'], 'cat': x.get('pack', ''), 'kind': 'word', 'shown': x['text'], 'say': x['say']})   # 0.8: عدد أو وقت بكلمة واحدة («6» ← سِتَّةٌ) كان يسقط من القائمة
            continue
        items.append({'id': x['key'], 'cat': x.get('pack', ''), 'kind': kind, 'shown': x['text'], 'say': x['say']})
chunks = [items[i:i + N] for i in range(0, len(items), N)]
if len(sys.argv) > 3 and sys.argv[3] == 'all': chunks += [late[i:i + N] for i in range(0, len(late), N)]
if not (len(sys.argv) > 3 and sys.argv[3] == 'all') and chunks and len(chunks[-1]) < N: chunks.pop()   # المقطع الناقص ينتظر اكتمال التشكيل
for k, c in enumerate(chunks): json.dump(c, open(os.path.join(OUT, 'c%03d.json' % k), 'w', encoding='utf-8'), ensure_ascii=False)
print(len(items), len(chunks), file=sys.stderr)
