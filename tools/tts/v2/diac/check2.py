# للنصوص التي فيها أرقام: كل كلمة غير رقمية في النص الأصلي يجب أن تبقى بالترتيب في المنطوق
import json,re,glob
D=re.compile('[\u064B-\u0652\u0670]')
def ws(t): return [re.sub('[^\u0621-\u064A]','',w) for w in D.sub('',t).replace('ٱ','ا').split()]
bad=0
for f in sorted(glob.glob('/home/claude/konozkids.github.io/tools/tts/v2/diac/batch-*.json')):
    for x in json.load(open(f)):
        if not re.search('[0-9²]',x['text']): continue
        a=[w for w,raw in zip(ws(x['text']),D.sub('',x['text']).split()) if w and not re.search('[0-9]',raw) and w not in ('و','ب','سم','م','بـ','لـ','فاصله')]
        b=ws(x['say']); i=0
        for w in b:
            if i<len(a) and (w in (a[i], a[i]+'ا', 'و'+a[i], 'ب'+a[i], 'و'+a[i]+'ا') or w.rstrip('ا')==a[i]): i+=1
        if i<len(a): bad+=1; print(f[-8:-5],x['key'],x['text'],'|',x['say'],'| missing:',a[i])
print('digit-mismatch',bad)
