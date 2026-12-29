# يتأكد أن التشكيل لم يغيّر حروف النص الأصلي (إلا الأرقام المكتوبة كلمات)
import json,re,sys,glob
D=re.compile('[\u064B-\u0652\u0670]')
def base(t): return re.sub('[^\u0621-\u064A]','',D.sub('',t).replace('ٱ','ا'))
bad=0
for f in sorted(glob.glob('/home/claude/konozkids.github.io/tools/tts/v2/diac/batch-*.json')):
    for x in json.load(open(f)):
        if re.search('[0-9²]',x['text']): continue
        if base(x['text'])!=base(x['say']): bad+=1; print(f[-8:-5],x['key'],x['text'],'|',x['say'])
print('mismatch',bad)
