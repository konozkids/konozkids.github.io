#!/usr/bin/env python3
"""معالجة نهائية لمقاطع الراوي: إزالة النقرات، إبطاء عالي الجودة (rubberband)، تلاشٍ ناعم في البداية والنهاية، هامش صمت، وحدّ للذروة.
يُشغَّل مرة واحدة لكل ملف (يُسجَّل في post.json) حتى لا يُبطأ الملف مرتين."""
import json, os, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor
A = sys.argv[1] if len(sys.argv) > 1 else 'src/audio'
LOG = 'tools/tts/post.json'
CHAIN = ('adeclick,highpass=f=60,rubberband=tempo=0.83:transients=smooth:formant=preserved:pitchq=quality,'
         'afade=t=in:d=0.02,areverse,afade=t=in:d=0.04,areverse,adelay=60,apad=pad_dur=0.12,alimiter=limit=0.89')
done = set(json.load(open(LOG))) if os.path.exists(LOG) else set()
files = json.load(open(A + '/narration/manifest.json'))['files']
todo = [(k, f) for k, f in files.items() if k not in done]
def run(kf):
    k, f = kf; src = os.path.join(A, f); tmp = src + '.tmp.mp3'
    r = subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-af', CHAIN, '-ar', '24000', '-ac', '1', '-b:a', '64k', tmp])
    if r.returncode == 0 and os.path.getsize(tmp) > 500: os.replace(tmp, src); return k
    if os.path.exists(tmp): os.remove(tmp)
    return None
with ThreadPoolExecutor(os.cpu_count() or 2) as ex:
    for i, k in enumerate(ex.map(run, todo)):
        if k: done.add(k)
        if i % 200 == 0: print(i, '/', len(todo), flush=True)
json.dump(sorted(done), open(LOG, 'w'))
print('تمت معالجة', len(todo), 'ملف؛ الإجمالي', len(done))
