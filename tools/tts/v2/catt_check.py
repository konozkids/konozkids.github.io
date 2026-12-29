"""مراجعة ثانية للتشكيل: نموذج CATT (Abjad AI، رخصة Apache-2.0) يشكّل النص بلا حركات، ونقارنه بتشكيلنا كلمة كلمة.
كل اختلاف يُعرض للمراجعة البشرية؛ لا يُعتمد أي من التشكيلين آليًا.
الاستخدام: python catt_check.py samples50.json out.json"""
import json, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from textproc import strip, missing_harakat
S = json.load(open(sys.argv[1], encoding='utf-8'))
from catt_tashkeel import CATTEncoderDecoder, CATTEncoderOnly
ED, EO = CATTEncoderDecoder(), CATTEncoderOnly()
W = re.compile('[\u0621-\u0652\u0670]+')
import unicodedata
def norm(w): return unicodedata.normalize('NFC', w.replace('\u0670', '').replace('إ', 'إ'))
def internal(w): return re.sub('[\u064B-\u0652]+$', '', w)   # بدون حركة الإعراب الأخيرة
out = []
for x in S:
    if x['kind'] in ('letter_sound', 'letter_name'): continue
    plain = strip(x['say'])
    ed, eo = ED.do_tashkeel(plain, verbose=False), EO.do_tashkeel(plain, verbose=False)
    mine, a, b = W.findall(x['say']), W.findall(ed), W.findall(eo)
    diffs = []
    for i, w in enumerate(mine):
        ca = a[i] if i < len(a) else ''; cb = b[i] if i < len(b) else ''
        if norm(w) != norm(ca) or norm(w) != norm(cb):
            kind = 'إعراب' if internal(norm(w)) == internal(norm(ca)) else 'بنية'
            diffs.append({'mine': w, 'catt_ed': ca, 'catt_eo': cb, 'type': kind})
    out.append({'id': x['id'], 'catt_ed': ed, 'catt_eo': eo, 'diffs': diffs, 'missing': missing_harakat(x['say'])})
    print(x['id'], len(diffs), flush=True)
json.dump(out, open(sys.argv[2], 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('CATT_JSON:' + json.dumps(out, ensure_ascii=False))
