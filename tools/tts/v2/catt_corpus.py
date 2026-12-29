"""تشكيل كل نصوص التطبيق بنموذجين من CATT (Apache-2.0) ومقارنتهما. النصوص التي يتفق عليها النموذجان تُقبل مبدئيًا،
وما يختلفان فيه (أو فيه أرقام) يُراجع يدويًا. الاستخدام: python catt_corpus.py corpus.json out.jsonl"""
import json, re, sys, unicodedata
from catt_tashkeel import CATTEncoderDecoder, CATTEncoderOnly
C = json.load(open(sys.argv[1], encoding='utf-8'))
ED, EO = CATTEncoderDecoder(), CATTEncoderOnly()
W = re.compile('[\u0621-\u0652\u0670]+'); D = re.compile('[\u064B-\u0652\u0670]')
norm = lambda w: unicodedata.normalize('NFC', w)
out = open(sys.argv[2], 'w', encoding='utf-8'); B = 64
items = [x for x in C if W.search(x['text'])]
for i in range(0, len(items), B):
    bt = items[i:i + B]; plain = [D.sub('', x['text']) for x in bt]
    ea, eb = ED.do_tashkeel_batch(plain, verbose=False), EO.do_tashkeel_batch(plain, verbose=False)
    for x, a, b in zip(bt, ea, eb):
        wa, wb = W.findall(a), W.findall(b)
        diff = [k for k in range(min(len(wa), len(wb))) if norm(wa[k]) != norm(wb[k])]
        rec = {'key': x['key'], 'pack': x['pack'], 'role': x['role'], 'text': x['text'], 'ed': a, 'eo': b, 'agree': not diff and len(wa) == len(wb),
               'ndiff': len(diff), 'digits': bool(re.search('[0-9٠-٩]', x['text']))}
        out.write(json.dumps(rec, ensure_ascii=False) + '\n')
    print('batch', i, flush=True)
out.close()
