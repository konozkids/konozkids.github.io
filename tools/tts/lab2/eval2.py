"""تقييم آلي مساعد (لا يُغني عن الاستماع): لكل مقطع
 1) Whisper large-v3: نسبة خطأ الحروف بعد حذف التشكيل (هل الكلمة مفهومة؟)
 2) نموذج Whisper مدرَّب على كتابة التشكيل: نسبة خطأ الحروف مع الحركات (هل الحركات منطوقة كما كُتبت؟)
 3) المدة وسرعة الكلام.
الاستخدام: python eval2.py <dir_with_voice_subdirs> <out.json>"""
import json, os, re, sys, glob, subprocess
ROOT, OUTF = sys.argv[1], sys.argv[2]
HERE = os.path.dirname(os.path.abspath(__file__))
TEXTS = {x['id']: x for x in json.load(open(os.path.join(HERE, 'texts.json'), encoding='utf-8'))}
DIAC = re.compile('[\u064B-\u0652\u0670]')
def base(t):
    t = DIAC.sub('', t); t = re.sub('[إأآٱ]', 'ا', t).replace('ى', 'ي').replace('ة', 'ه')
    return re.sub(r'[^\u0621-\u064A ]+', ' ', t).split()
def full(t):
    t = re.sub('[إأآٱ]', lambda m: m.group(0), t).replace('\u0640', '')
    return re.sub(r'[^\u0621-\u0652\u0670 ]+', ' ', t).split()
def lev(a, b):
    d = list(range(len(b) + 1))
    for i in range(1, len(a) + 1):
        p, d[0] = d[0], i
        for j in range(1, len(b) + 1):
            p, d[j] = d[j], min(d[j] + 1, d[j - 1] + 1, p + (a[i - 1] != b[j - 1]))
    return d[len(b)]
def cer(ref, hyp):
    r, h = ''.join(ref), ''.join(hyp)
    return round(lev(r, h) / max(1, len(r)), 3)
def dur(p): return float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', p], capture_output=True, text=True).stdout or 0)
from faster_whisper import WhisperModel
W = WhisperModel('large-v3', device='cpu', compute_type='int8')
try:
    from transformers import pipeline
    D = pipeline('automatic-speech-recognition', model='NightPrince/stt-arabic-whisper-finetuned-diactires', device='cpu')
except Exception as e:
    print('diacritic ASR unavailable', repr(e)[:200]); D = None
out = {}
DIRS = sorted({os.path.dirname(w) for w in glob.glob(os.path.join(ROOT, '**', '*.wav'), recursive=True)})
for vd in DIRS:
    v = os.path.relpath(vd, ROOT).replace('lab2-', '').replace(os.sep, '/'); out[v] = {}
    for w in sorted(glob.glob(os.path.join(vd, '*.wav'))):
        i = os.path.basename(w).split('.')[0]; x = TEXTS.get(i)
        if not x: continue
        gold = x.get('gold', x['text'])
        segs, _ = W.transcribe(w, language='ar', beam_size=5, condition_on_previous_text=False)
        heard = ' '.join(s.text for s in segs).strip()
        r = {'heard': heard, 'cer': cer(base(gold), base(heard)), 'dur': round(dur(w), 2)}
        if D:
            try:
                hd = D(w)['text'].strip(); r['heard_diac'] = hd
                r['cer_diac'] = cer(full(gold), full(hd))
            except Exception as e: r['diac_err'] = repr(e)[:120]
        r['cps'] = round(len(''.join(base(gold))) / max(0.1, r['dur']), 1)
        out[v][i] = r; print(v, i, r.get('cer'), r.get('cer_diac'), heard[:60], flush=True)
json.dump(out, open(OUTF, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
