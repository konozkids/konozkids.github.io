"""يبني قائمة التسجيل الكاملة من دفعات التشكيل اليدوي (tools/tts/v2/diac/batch-*.json) ويقسمها إلى مقاطع ثابتة.
لا يدخل أي نص قرآني (لا يُسجَّل القرآن بالذكاء الاصطناعي أبدًا). الاستعمال: corpus.py <مجلد الإخراج> <حجم المقطع> [all]"""
import json, glob, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__)); OUT, N = sys.argv[1], int(sys.argv[2])
os.makedirs(OUT, exist_ok=True)
items, seen = [], set()
for f in sorted(glob.glob(os.path.join(HERE, 'diac', 'batch-*.json'))):
    for x in json.load(open(f, encoding='utf-8')):
        if x['key'] in seen or x.get('pack') == 'quran' or re.search('[﴿﴾]', x['text']): continue
        seen.add(x['key'])
        words = re.findall('[\u0621-\u064A]+', x['text'])
        kind = 'word' if len(words) == 1 and len(words[0]) > 1 else ('skip' if not words or (len(words) == 1) else 'text')
        if kind == 'skip': continue   # الحروف المفردة تُسجَّل في قسم الحروف بمعالجتها الخاصة
        items.append({'id': x['key'], 'cat': x.get('pack', ''), 'kind': kind, 'shown': x['text'], 'say': x['say']})
chunks = [items[i:i + N] for i in range(0, len(items), N)]
if not (len(sys.argv) > 3 and sys.argv[3] == 'all') and chunks and len(chunks[-1]) < N: chunks.pop()   # المقطع الناقص ينتظر اكتمال التشكيل
for k, c in enumerate(chunks): json.dump(c, open(os.path.join(OUT, 'c%03d.json' % k), 'w', encoding='utf-8'), ensure_ascii=False)
print(len(items), len(chunks), file=sys.stderr)
