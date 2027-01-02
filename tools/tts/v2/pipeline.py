"""منظومة إنتاج الأصوات v2 (اختبار 50 عينة): Fasih بسرعة +20% من النموذج نفسه (لا تمطيط، فتبقى طبقة الصوت).
لكل نص: معالجة النص (textproc) ← عدة نسخ ← ثلاثة مدققين مستقلين + فحوص صوتية ← اختيار الأفضل ← بوابة صارمة.
لا يمر أي تسجيل فشل في أي مدقق: يُعاد توليده، وإن بقي فاشلًا يُعلَّم «مرفوض» ولا يدخل التطبيق.
التوليد والتحقق في بيئتين منفصلتين (Fasih يحتاج torch 2.5، والمدققون يحتاجون torch أحدث):
  python pipeline.py gen    <samples.json> <shard> <nshards> <out_dir>   (بيئة Fasih)
  python pipeline.py verify <samples.json> <shard> <nshards> <out_dir> [final]   (بيئة المدققين)
تتكرر الجولتان حتى 3 مرات؛ كل جولة تضيف نسخًا جديدة فقط للنصوص التي لم تنجح."""
import os as _os
if _os.environ.get('MPLBACKEND','').startswith('module://'): _os.environ['MPLBACKEND'] = 'Agg'   # دفاتر Jupyter/Kaggle
import json, os, re, subprocess, sys, time
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import textproc as TP

WAQF_SOFT = os.environ.get('KZ_WAQF_SOFT', '1') == '1'
GPU = os.environ.get('KZ_GPU') == '1'   # 0.8: يُفعَّل على Kaggle فقط

MODE, SAMPLES, SHARD, NSH, OUT = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), sys.argv[5]
FINAL = len(sys.argv) > 6 and sys.argv[6] == 'final'
SPEED = float(os.environ.get('KZ_SPEED', '1.2'))
# 2/1: النموذج ينطق علامة الاقتباس « همزةً زائدة («لا حول» ← «ألا حول»)، فتُحذف علامات الاقتباس من مدخل النموذج فقط؛ النص المعروض والمتوقَّع كما هو
NOQUOTE = os.environ.get('KZ_NOQUOTE', '1') == '1'
os.makedirs(OUT, exist_ok=True)
ONLY = [] if os.environ.get('KZ_ALL') else (open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'only.txt')).read().split() if os.path.exists(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'only.txt')) else [])
ALL = [x for x in json.load(open(SAMPLES, encoding='utf-8')) if not ONLY or x['id'] in ONLY]
ITEMS = [x for i, x in enumerate(ALL) if i % NSH == SHARD]
LEX = TP.lexicon()
# جدول المحاولات: 3 نسخ أولًا، ثم حتى 9 بحرارة مختلفة إن لم تنجح أي نسخة
SCHED = [(0.65, 11), (0.65, 22), (0.65, 33), (0.5, 44), (0.75, 55), (0.55, 66), (0.7, 77), (0.6, 88), (0.8, 99)]
# 2/1 (الجولة 16): للنصوص العصيّة الباقية، 7 مرشحين إضافيين بدرجات حرارة أقل (نطق أثبت وأقرب للمعتاد) وبذور جديدة. البوابة لم تتغير.
if os.environ.get('KZ_SCHED_EXT') == '1': SCHED = SCHED + [(0.3, 111), (0.4, 122), (0.35, 133), (0.45, 144), (0.3, 155), (0.4, 166), (0.5, 177)]
MIN_TRIES = {'letter_sound': 5, 'letter_name': 4, 'word': 4}
# الحروف المفردة: تُولَّد داخل جملة قصيرة ثم يُقصّ الحرف وحده (النموذج يضيف حركات للحرف الوحيد)
# 1/1: للنصوص القصيرة (≤3 كلمات) في الجولات الأخيرة: نصف المرشحين يُولَّد بعد جملة تمهيد ثم تُقص، لأن النموذج يخطئ حركات المقطع القصير المعزول
SHORT_CARRIER = os.environ.get('KZ_SHORT_CARRIER', '')
CARRIER = {'letter_sound': 'قُلْ مَعِي: ', 'letter_name': 'اسْمُهُ: ', 'word': 'الْكَلِمَةُ: '}
def segs_of(y, sr):
    f = int(0.02 * sr); n = len(y) // f
    if n < 3: return []
    rms = np.sqrt(np.mean(y[:n * f].reshape(n, f) ** 2, axis=1) + 1e-12); db = 20 * np.log10(rms)
    on = db > (db.max() - 32); out = []; st = None
    for i, v in enumerate(on):
        if v and st is None: st = i
        if not v and st is not None: out.append([st * 0.02, i * 0.02]); st = None
    if st is not None: out.append([st * 0.02, n * 0.02])
    return [x for x in out if x[1] - x[0] >= 0.04]
def crop_tail(raw):
    import soundfile as sf
    y, sr = sf.read(raw); y = y if y.ndim == 1 else y.mean(1); S = segs_of(y, sr)
    gaps = [(S[i + 1][0] - S[i][1], i) for i in range(len(S) - 1)]
    gaps = [g for g in gaps if g[0] >= 0.12 and S[-1][1] - S[g[1] + 1][0] <= 1.6]
    if not gaps: raise RuntimeError('لم يُعثر على فاصل بين جملة التمهيد والحرف')
    g, i = max(gaps); a = max(0, S[i + 1][0] - 0.06); b = min(len(y) / sr, S[-1][1] + 0.12)
    sf.write(raw, y[int(a * sr):int(b * sr)], sr)

def sh(*a): subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', *a], check=True)


STATE = os.path.join(OUT, 'state-%d.json' % SHARD)
state = json.load(open(STATE, encoding='utf-8')) if os.path.exists(STATE) else {x['id']: {'cands': []} for x in ITEMS}
def save(): json.dump(state, open(STATE, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)

def post(raw, wav):
    """تنظيف وتوحيد: قص الصمت، فلتر خفيف، ثم Loudnorm مرحلتين إلى −16 LUFS وذروة −1.5 dB."""
    tmp = wav + '.t.wav'
    sh('-i', raw, '-af', 'highpass=f=60,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.02,areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.05,areverse,adelay=80,apad=pad_dur=0.25', '-ar', '24000', '-ac', '1', tmp)
    r = subprocess.run(['ffmpeg', '-hide_banner', '-i', tmp, '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-'], capture_output=True, text=True)
    js = json.loads(r.stderr[r.stderr.rfind('{'):r.stderr.rfind('}') + 1])
    if js.get('input_i') in ('-inf', None) or js['input_i'].startswith('-inf'): os.replace(tmp, wav); return False
    sh('-i', tmp, '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11:measured_I={input_i}:measured_TP={input_tp}:measured_LRA={input_lra}:measured_thresh={input_thresh}:offset={target_offset}:linear=true'.format(**js), '-ar', '24000', '-ac', '1', wav)
    os.remove(tmp); return True


if MODE == 'gen':
    if not any(not any(c.get('pass') for c in state[x['id']]['cands']) and len(state[x['id']]['cands']) < len(SCHED) for x in ITEMS):
        print('gen: nothing left'); raise SystemExit(0)

    import torch, soundfile as sf, librosa
    from huggingface_hub import snapshot_download
    from TTS.tts.configs.xtts_config import XttsConfig
    from TTS.tts.models.xtts import Xtts
    torch.set_num_threads(os.cpu_count() or 4)
    p = snapshot_download('NightPrince/Fasih-TTS-V1')
    cfg = XttsConfig(); cfg.load_json(os.path.join(p, 'config.json'))
    TTS = Xtts.init_from_config(cfg); TTS.load_checkpoint(cfg, checkpoint_path=os.path.join(p, 'model.pth'), vocab_path=os.path.join(p, 'vocab.json'), use_deepspeed=False); TTS.eval()
    lat = torch.load(os.path.join(p, 'speaker_latents.pt'), map_location='cpu')
    G, SPK = (lat['gpt_cond_latent'], lat['speaker_embedding']) if isinstance(lat, dict) else lat
    if GPU: TTS.cuda(); G, SPK = G.cuda(), SPK.cuda()   # 0.8: Kaggle — كرت الشاشة؛ GitHub يبقى على المعالج كما هو

    for item in ITEMS:
        st = state[item['id']]; cs = st['cands']
        if any(c.get('pass') for c in cs) or len(cs) >= len(SCHED): continue
        prep = TP.prepare(item, LEX)
        batch = MIN_TRIES.get(item['kind'], int(os.environ.get('KZ_FIRST', '3'))) if not cs else 3   # 0.8: KZ_FIRST=1 يولّد مرشحًا واحدًا أولًا، والمزيد فقط عند الرفض
        # كلمات لم يسمعها المدققان في النسخ السابقة: نطيل مدّها الأخير قليلًا في النص المعطى للنموذج (ألف المثنى، ياء المتكلم...)
        missed = {w for c in cs for w in (c.get('missed_words') or [])}
        if missed:
            def emph(m):
                w = m.group(0); b = re.sub('[\u064B-\u0652\u0670]', '', w).replace('ة', 'ه')
                b = re.sub('[إأآ]', 'ا', b)
                return (w + w[-1]) if b in missed and w[-1] in 'اوي' else w
            prep = dict(prep, tts=re.sub('[\u0621-\u0652\u0670]+', emph, prep['tts']))
            print('emph', item['id'], sorted(missed), prep['tts'], flush=True)
        for k in range(len(cs), min(len(SCHED), len(cs) + batch)):
            temp, seed = SCHED[k]; seed += int(os.environ.get("KZ_SEED_OFFSET", "0")); torch.manual_seed(seed); np.random.seed(seed)
            raw = os.path.join(OUT, f"{item['id']}.c{k}.raw.wav"); wav = os.path.join(OUT, f"{item['id']}.c{k}.wav")
            c = {'cand': k, 'temp': temp, 'seed': seed}
            try:
                with torch.inference_mode():
                    car = CARRIER.get(item['kind'], '') or (SHORT_CARRIER if SHORT_CARRIER and k % 2 == 1 and len(item.get('say', '').split()) <= 3 else '')
                    o = TTS.inference(car + (re.sub('[«»“”"]', '', prep['tts']) if NOQUOTE else prep['tts']), 'ar', G, SPK, temperature=temp, repetition_penalty=2.0, speed=SPEED)
                sf.write(raw, o['wav'], 24000)
                if car: crop_tail(raw)
                post(raw, wav); os.remove(raw)
            except Exception as e: c.update({'pass': False, 'score': -1, 'error': repr(e)[:300]})
            cs.append(c); print('gen', item['id'], 'c%d' % k, flush=True)
        save()
    raise SystemExit(0)

import torch, librosa
from faster_whisper import WhisperModel
WH = WhisperModel('large-v3', device='cuda' if GPU else 'cpu', compute_type='float16' if GPU else 'int8')                          # مدقق 1: الكلمات
from transformers import pipeline, Wav2Vec2ForCTC, Wav2Vec2Processor
DI = pipeline('automatic-speech-recognition', model='NightPrince/stt-arabic-whisper-finetuned-diactires', device=0 if GPU else 'cpu')  # مدقق 2: الحركات مكتوبة
PP = Wav2Vec2Processor.from_pretrained('facebook/wav2vec2-xlsr-53-espeak-cv-ft')            # مدقق 3: الأصوات (حركات قصيرة/طويلة)
PM = Wav2Vec2ForCTC.from_pretrained('facebook/wav2vec2-xlsr-53-espeak-cv-ft').eval()
if GPU: PM = PM.cuda()


def lev(a, b):
    d = list(range(len(b) + 1))
    for i in range(1, len(a) + 1):
        pr, d[0] = d[0], i
        for j in range(1, len(b) + 1):
            pr, d[j] = d[j], min(d[j] + 1, d[j - 1] + 1, pr + (a[i - 1] != b[j - 1]))
    return d[len(b)]
def base_words(t):
    t = TP.strip(t); t = re.sub('[إأآٱ]', 'ا', t).replace('ى', 'ي').replace('ة', 'ه').replace('ـ', '')
    return re.sub(r'[^\u0621-\u064A ]+', ' ', t).split()
WASL = [set()]
STRICT_CATS = {'quran', 'deen', 'deen2', 'tafsir', 'lugha'}
try: _SUR = {re.sub('[\u064B-\u0652]', '', n) for n in json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'surah_names.json'), encoding='utf-8'))}
except Exception: _SUR = None
def is_surah(t):
    if _SUR is None: return True          # القائمة غير متاحة = لا تساهل
    t = re.sub('[\u064B-\u0652]', '', t).strip(); t = re.sub('^سورة ', '', t)
    return t in _SUR or any(w in _SUR for w in t.split())
def wvariants(ref, i, tanw=()):
    w = ref[i]; nxt = ref[i + 1] if i + 1 < len(ref) else ''
    v = {w, w.replace('ه', 'ت')}
    if i in tanw and w.endswith('ا'): v.add(w[:-1])                          # ألف تنوين الفتح فقط (لا ألف المثنى)
    if w.endswith('ه'): v |= {w[:-1] + 'ة', w[:-1] + 'ت', w[:-1]}
    if i in WASL[0] and w[-1:] in 'يوا' and len(w) > 2: v.add(w[:-1])           # المد يقصر قبل همزة الوصل
    return v
def merge_split(ref, hyp):
    out, i, R = [], 0, set(ref)
    while i < len(hyp):
        if i + 1 < len(hyp) and hyp[i] + hyp[i + 1] in R and hyp[i] not in R: out.append(hyp[i] + hyp[i + 1]); i += 2
        else: out.append(hyp[i]); i += 1
    return out
def word_misses(ref, hyp, tanw=()):
    hyp = merge_split(ref, hyp)
    """كلمات المرجع التي لم يسمعها المدقق (محاذاة كلمات مع السماح بظواهر الوصل والوقف)."""
    n, m = len(ref), len(hyp); D = [[0] * (m + 1) for _ in range(n + 1)]
    for i in range(n + 1): D[i][0] = i
    for j in range(m + 1): D[0][j] = j
    for i in range(1, n + 1):
        for j in range(1, m + 1):
            D[i][j] = min(D[i - 1][j] + 1, D[i][j - 1] + 1, D[i - 1][j - 1] + (hyp[j - 1] not in wvariants(ref, i - 1, tanw)))
    i, j, miss = n, m, set()
    while i > 0 and j > 0:
        if D[i][j] == D[i - 1][j - 1] + (hyp[j - 1] not in wvariants(ref, i - 1, tanw)):
            if hyp[j - 1] not in wvariants(ref, i - 1, tanw): miss.add(i - 1)
            i, j = i - 1, j - 1
        elif D[i][j] == D[i - 1][j] + 1: miss.add(i - 1); i -= 1
        else: j -= 1
    miss |= set(range(i)); return miss, max(0, m - n)
# 2/1: ترتيب الشدة والحركة يختلف بين النص («يَّ» = ي+فتحة+شدة) ومدقق التشكيل («يَّ» = ي+شدة+فتحة)، وهما الحرف نفسه،
# فكانت كل كلمة مشددة تُحسب خطأ مرتين. التطبيع القياسي NFC يوحّد الترتيب قبل المقارنة (إصلاح للمدقق فقط، لا تساهل).
import unicodedata as _ud
def full_chars(t): return re.sub(r'[^\u0621-\u0652 ]+', '', _ud.normalize('NFC', t).replace('\u0670', '')).replace(' ', '')
VMAP = {'a': 'a', 'ɑ': 'a', 'æ': 'a', 'ɐ': 'a', 'ʌ': 'a', 'ə': 'a', 'ɛ': 'a', 'i': 'i', 'ɪ': 'i', 'e': 'i', 'u': 'u', 'ʊ': 'u', 'o': 'u', 'ɔ': 'u'}
def ph_vowels(tokens):
    out = []
    for t in tokens:
        t0 = t.replace('ː', '').replace('ˤ', '')
        if t0 and t0[0] in VMAP: out.append(VMAP[t0[0]])
    return out
CLS = {'tˤ': 'T', 't': 'T', 'sˤ': 'S', 's': 'S', 'dˤ': 'D', 'd': 'D', 'ðˤ': 'Z', 'ð': 'Z', 'z': 'Z', 'ħ': 'H', 'h': 'H', 'x': 'X', 'χ': 'X',
       'q': 'K', 'k': 'K', 'ʔ': 'Q', 'ʕ': 'E', 'ɣ': 'G', 'ʁ': 'G', 'θ': 'F', 'f': 'F', 'ʃ': 'C', 'ʒ': 'J', 'dʒ': 'J', 'r': 'R', 'ɾ': 'R', 'l': 'L', 'm': 'M', 'n': 'N', 'w': 'W', 'j': 'Y', 'b': 'B'}
def ph_cons(tokens): return [CLS.get(t.replace('ː', ''), CLS.get(t.replace('ː', '')[:1], '?')) for t in tokens if t.replace('ː', '')[:1] not in VMAP]

def vad(y, sr):
    f = int(0.02 * sr); n = len(y) // f
    if n < 3: return []
    rms = np.sqrt(np.mean(y[:n * f].reshape(n, f) ** 2, axis=1) + 1e-12); db = 20 * np.log10(rms)
    on = db > (db.max() - 35); segs = []; s = None
    for i, v in enumerate(on):
        if v and s is None: s = i
        if not v and s is not None: segs.append((s * 0.02, i * 0.02)); s = None
    if s is not None: segs.append((s * 0.02, n * 0.02))
    merged = []
    for a, b in segs:
        if merged and a - merged[-1][1] < 0.12: merged[-1] = (merged[-1][0], b)
        else: merged.append((a, b))
    return [(a, b) for a, b in merged if b - a >= 0.06]

def post(raw, wav):
    """تنظيف وتوحيد: قص الصمت، فلتر خفيف، ثم Loudnorm مرحلتين إلى −16 LUFS وذروة −1.5 dB."""
    tmp = wav + '.t.wav'
    sh('-i', raw, '-af', 'highpass=f=60,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.02,areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.05,areverse,adelay=80,apad=pad_dur=0.25', '-ar', '24000', '-ac', '1', tmp)
    r = subprocess.run(['ffmpeg', '-hide_banner', '-i', tmp, '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-'], capture_output=True, text=True)
    js = json.loads(r.stderr[r.stderr.rfind('{'):r.stderr.rfind('}') + 1])
    if js.get('input_i') in ('-inf', None) or js['input_i'].startswith('-inf'): os.replace(tmp, wav); return False
    sh('-i', tmp, '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11:measured_I={input_i}:measured_TP={input_tp}:measured_LRA={input_lra}:measured_thresh={input_thresh}:offset={target_offset}:linear=true'.format(**js), '-ar', '24000', '-ac', '1', wav)
    os.remove(tmp); return True

def trim_to(wav, end):
    import soundfile as sf
    y0, sr0 = sf.read(wav); sf.write(wav, y0[:int(min(len(y0) / sr0, end) * sr0)], sr0)
def verify(wav, item, prep, trimmed=False):
    y, sr = librosa.load(wav, sr=16000); dur = len(y) / sr; segs = vad(y, sr)
    r = {'dur': round(dur, 2)}; kind = item['kind']
    # 1) Whisper large-v3 (الكلمات)
    ws, _ = WH.transcribe(wav, language='ar', beam_size=5, condition_on_previous_text=False, vad_filter=False, word_timestamps=True)
    ws = list(ws); wl = [w for s in ws for w in (s.words or [])]
    heard = ' '.join(s.text for s in ws).strip(); r['heard'] = heard
    # ذيل زائد: إذا نطق النموذج الجملة كاملة ثم أضاف كلامًا بعدها، نقصّ بعد آخر كلمة متوقعة ونعيد الفحص كاملًا بالمدققين الثلاثة
    if not trimmed and kind != 'letter_sound':
        rfw = base_words(prep['expect_diac']); hwl = [base_words(w.word) for w in wl]
        flat = [(x, w.end) for w, b in zip(wl, hwl) for x in b]
        if len(flat) > len(rfw) and lev(''.join(rfw), ''.join(x for x, _ in flat[:len(rfw)])) <= 0.1 * max(1, len(''.join(rfw))):
            trim_to(wav, flat[len(rfw) - 1][1] + 0.18); r2 = verify(wav, item, prep, True); r2['trimmed'] = 'extra_words'; return r2
        if len(segs) > 1 and segs[-1][0] - segs[-2][1] > 0.35 and flat and len(flat) <= len(rfw) and flat[-1][1] <= segs[-2][1] + 0.1:
            trim_to(wav, segs[-2][1] + 0.18); r2 = verify(wav, item, prep, True); r2['trimmed'] = 'tail'; return r2
    refs = [base_words(prep['expect_diac']), base_words(item['shown'])]
    hw = base_words(heard)
    r['w_cer'] = round(min(lev(''.join(rf), ''.join(hw)) / max(1, len(''.join(rf))) for rf in refs), 3)
    r['extra_words'] = max(0, len(hw) - max(len(rf) for rf in refs))
    rw = base_words(prep['expect_diac']); DT = re.findall('[\u0621-\u0652\u0670]+', item['say'])
    TW = {i for i, w in enumerate(DT) if '\u064B' in w}; WASL[0] = {i for i in range(len(DT) - 1) if DT[i + 1][0] == 'ا'}
    m1, _ = word_misses(rw, hw, TW); r['_m1'] = m1
    # 2) Whisper المدرَّب على التشكيل (الحركات مكتوبة)
    try:
        hd = DI(wav)['text'].strip(); r['heard_diac'] = hd
        ref = full_chars(prep['expect_diac']); r['d_cer'] = round(lev(ref, full_chars(hd)) / max(1, len(ref)), 3)
        m2, _ = word_misses(rw, base_words(hd), TW)
        miss = sorted(r['_m1'] & m2)                                   # كلمة لم يسمعها المدققان كلاهما = خطأ مؤكد
        r['missed_words'] = [rw[i] for i in miss]; r['suspect_words'] = [rw[i] for i in sorted(r['_m1'] ^ m2)]
    except Exception as e: r['d_cer'] = None; r['diac_err'] = repr(e)[:120]; r['missed_words'] = [rw[i] for i in sorted(r['_m1'])]
    r.pop('_m1', None)
    # 3) نموذج الأصوات (wav2vec2 espeak) — مستقل عن Whisper
    with torch.inference_mode():
        iv = PP(y, sampling_rate=16000, return_tensors='pt').input_values
        lg = PM(iv.cuda() if GPU else iv).logits.cpu()
    toks = PP.batch_decode(torch.argmax(lg, dim=-1))[0].split(); r['phones'] = ' '.join(toks)
    ev, hv = TP.vowels([p[0] for p in prep['expect_ph']]), ph_vowels(toks)
    ev = [v[0] for v in ev]
    r['v_err'] = round(lev(ev, hv) / max(1, len(ev)), 3)
    # 0.8 (بقرار صاحب المشروع 30/12): الوقف الصحيح عند الفاصلة («الله أكبرْ، مرتينْ») نطق عربي سليم، فيُقبل بديلًا للوصل.
    # يُقارن التسجيل بالصيغتين ويؤخذ الأقرب، والبوابة نفسها لم تتغير. لا يُطبَّق على الحروف ولا على دروس اللغة
    # (الحروف والتشكيل والإعراب) حيث الحركة الأخيرة جزء من الهدف التعليمي، ولا يمس الوقف في آخر الجملة المطبَّق أصلًا.
    if WAQF_SOFT and kind not in ('letter_sound', 'letter_name') and item.get('cat') != 'lugha' and re.search('[،,؛]', item.get('say', '')):
        alt = TP.waqf(item['say'], False, True)
        if alt != prep['expect_diac'] and r.get('d_cer') is not None:
            refA = full_chars(alt); dA = lev(refA, full_chars(r.get('heard_diac') or '')) / max(1, len(refA))
            evA = [v[0] for v in TP.vowels([p[0] for p in TP.g2p(alt)])]; vA = lev(evA, hv) / max(1, len(evA))
            if dA + vA < r['d_cer'] + r['v_err']:
                r['strict'] = {'d_cer': r['d_cer'], 'v_err': r['v_err']}; r['d_cer'], r['v_err'] = round(dA, 3), round(vA, 3); r['waqf_soft'] = True
    # 1/1 (بموافقة سعيد: التمييز بين خطأ النطق وخطأ أداة التدقيق): النص يُمرَّر للنموذج بالوقف في آخره، لكن قراءة الحركة الأخيرة
    # كاملة (الوصل) قراءة عربية صحيحة أيضًا، ومدقق الحركات كثيرًا ما يكتبها كاملة. فيُقارن بالصيغتين ويؤخذ الأقرب، والبوابة لم تتغير.
    # لا يُطبَّق على الحروف المفردة.
    if kind not in ('letter_sound', 'letter_name') and r.get('d_cer') is not None and item.get('say') and item['say'] != prep['expect_diac']:
        full = item['say']; refF = full_chars(full); dF = lev(refF, full_chars(r.get('heard_diac') or '')) / max(1, len(refF))
        evF = [v[0] for v in TP.vowels([p[0] for p in TP.g2p(full)])]; vF = lev(evF, hv) / max(1, len(evF))
        if dF + vF < r['d_cer'] + r['v_err']:
            r.setdefault('strict', {'d_cer': r['d_cer'], 'v_err': r['v_err']}); r['d_cer'], r['v_err'] = round(dF, 3), round(vF, 3); r['full_end'] = True
    ec = [CLS.get(p, '?') for p in prep['expect_ph'] if p[0] not in 'aiu']
    r['c_err'] = round(lev(ec, ph_cons(toks)) / max(1, len(ec)), 3)
    # 4) فحوص صوتية: المدة، كلام زائد بعد صمت طويل، صمت داخلي طويل، تقطيع
    nch = len(''.join(base_words(prep['expect_diac'])))
    speech = sum(b - a for a, b in segs)
    gaps = [segs[i + 1][0] - segs[i][1] for i in range(len(segs) - 1)]
    r['max_gap'] = round(max(gaps), 2) if gaps else 0
    r['tail'] = bool(len(segs) > 1 and gaps and gaps[-1] > 0.7 and (segs[-1][1] - segs[-1][0]) < 1.2)
    r['peak'] = round(float(np.abs(y).max()), 3)
    if kind == 'letter_sound':
        r['dur_ok'] = speech <= 1.6; exp_rate = None
    else:
        rate = nch / max(0.1, speech); r['rate'] = round(rate, 1)
        r['dur_ok'] = 3.5 <= rate <= 14 if nch > 6 else speech <= 2.2
    # البوابة: كل مدقق له حكمه، ولا يمر التسجيل إلا إذا نجح في الجميع
    checks = {}
    if kind == 'letter_sound':
        checks['vowels'] = r['v_err'] == 0
        checks['consonants'] = r['c_err'] <= 0.5
        checks['diac_asr'] = r['d_cer'] is not None and r['d_cer'] <= 0.5
    elif kind == 'letter_name':
        checks['words'] = r['w_cer'] <= 0.34 and r['extra_words'] == 0
        checks['vowels'] = r['v_err'] <= 0.34
    else:
        checks['words'] = not r.get('missed_words') and r['extra_words'] == 0 and r['w_cer'] <= 0.10
        d, v = (r['d_cer'] if r['d_cer'] is not None else 1), r['v_err']
        checks['harakat'] = not ((d > 0.15 and v > 0.12) or d > 0.30 or v > 0.25)
        # العبارات القصيرة (≤3 كلمات): مدقق الحركات المكتوبة كثيرًا ما يكتب الكلمة بلا تشكيل في المقاطع القصيرة جدًا،
        # فيُعدّ حكمه «غير حاسم» فقط إذا كتب أقل من ثلث الحركات المتوقعة؛ وعندها يجب أن يتفق المدققان الآخران تمامًا:
        # Whisper يسمع الكلمات بلا أي خطأ، ونموذج الأصوات يطابق الحركات (خطأ ≤ 0.25).
        hd = r.get('heard_diac') or ''; HK = '[\u064B-\u0652]'
        n_ref, n_hyp = len(re.findall(HK, prep['expect_diac'])), len(re.findall(HK, hd))
        if not checks['harakat'] and len(rw) <= 3 and n_ref and n_hyp < n_ref / 3 and r['w_cer'] == 0 and not r.get('missed_words') and r['extra_words'] == 0 and v <= 0.25:
            checks['harakat'] = True; r['diac_inconclusive'] = True
        # 2/1 (بموافقة سعيد، بشروطه): العبارات القصيرة (≤3 كلمات) خارج الدين والقرآن وأسماء السور ودروس اللغة.
        # نموذج الأصوات (wav2vec2) ضعيف في المقاطع القصيرة جدًا؛ فإذا كتب مدقق التشكيل النص بحركاته كلها مطابقًا تمامًا
        # (مع الحركة الأخيرة الصحيحة أو الوقف)، وسمع Whisper الكلمات بلا أي خطأ ولا كلمة مشكوك فيها، يُقبل ما دام v ≤ 0.5.
        # أي حركة أو شدة مختلفة في أي موضع = رفض كما كان.
        if not checks['harakat'] and len(rw) <= 3 and item.get('cat') not in STRICT_CATS and not is_surah(item.get('shown', '')) \
                and r['w_cer'] == 0 and not r.get('missed_words') and not r.get('suspect_words') and r['extra_words'] == 0 and v <= 0.5:
            a, b = full_chars(item['say']), full_chars(hd)
            if b and b in (a, full_chars(prep['expect_diac']), re.sub('[\u064B-\u0652]+$', '', a)):
                checks['harakat'] = True; r['diac_exact_short'] = True
        # 2/1: أي طول، خارج الدين والقرآن وأسماء السور واللغة: إذا كتب مدقق التشكيل الجملة كلها بحركاتها وشداتها مطابقة تمامًا (d = 0)،
        # وسمع Whisper كل الكلمات بلا خطأ ولا كلمة مشكوك فيها، فاعتراض نموذج الأصوات وحده (v ≤ 0.6) خطأ مدقق لا خطأ نطق.
        if not checks['harakat'] and item.get('cat') not in STRICT_CATS and not is_surah(item.get('shown', '')) and r.get('d_cer') == 0 \
                and r['w_cer'] == 0 and not r.get('missed_words') and not r.get('suspect_words') and r['extra_words'] == 0 and v <= 0.6:
            checks['harakat'] = True; r['diac_exact_full'] = True
        checks['gap'] = r['max_gap'] <= 0.9
    checks['duration'] = r['dur_ok']; checks['tail'] = not r['tail']; checks['clip'] = r['peak'] < 0.99
    r['checks'] = checks; r['pass'] = all(checks.values())
    r['score'] = round(1 - (0.35 * min(1, r['w_cer']) * (kind != 'letter_sound') + 0.3 * min(1, r['d_cer'] or 1) + 0.35 * min(1, r['v_err'])), 3)
    return r


EARLY = float(os.environ.get('KZ_EARLY', '2'))   # 0.8: 0.85 = يكفي نجاح واحد بدرجة ≥ 0.85؛ 2 = تعطيل
report = []
for item in ITEMS:
    prep = TP.prepare(item, LEX); cs = state[item['id']]['cands']
    for c in cs:
        if 'checks' in c or 'error' in c: continue
        if any(x.get('pass') and x.get('score', 0) >= EARLY for x in cs): c.update({'pass': False, 'score': -1, 'skipped': 'early_pass'}); continue
        wav = os.path.join(OUT, f"{item['id']}.c{c['cand']}.wav")
        try: c.update(verify(wav, item, prep))
        except Exception as e: c.update({'pass': False, 'score': -1, 'error': repr(e)[:300]})
        print(item['id'], 'c%d' % c['cand'], 'PASS' if c.get('pass') else 'fail', c.get('w_cer'), c.get('d_cer'), c.get('v_err'), c.get('heard', '')[:90], '|', (c.get('heard_diac') or '')[:120], '|', ','.join(k for k, v in (c.get('checks') or {}).items() if not v), (c.get('error') or c.get('diac_err') or '')[:200], flush=True)
    save()
    if not FINAL: continue
    ok = [c for c in cs if c.get('pass')]
    best = max(ok or cs, key=lambda c: c.get('score', -1))
    for c in cs:   # نحتفظ بالأفضل فقط؛ المرفوض يبقى للاستماع والتشخيص لا للتطبيق
        f = os.path.join(OUT, f"{item['id']}.c{c['cand']}.wav")
        if c is best and os.path.exists(f): os.replace(f, os.path.join(OUT, f"{item['id']}.wav"))
        elif os.path.exists(f): os.remove(f)
    report.append({'id': item['id'], 'cat': item['cat'], 'kind': item['kind'], 'shown': item['shown'], 'say': item['say'],
                   'tts': prep['tts'], 'expect_diac': prep['expect_diac'], 'expect_ph': ' '.join(prep['expect_ph']),
                   'missing': prep['missing'], 'note': item.get('note', ''), 'status': 'approved_auto' if ok else 'rejected',
                   'tries': len(cs), 'best': best, 'cands': cs})
if FINAL:
    json.dump(report, open(os.path.join(OUT, f'report-{SHARD}.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    slim = [{k: v for k, v in r.items() if k != 'cands'} | {'cands': [{k: c.get(k) for k in ('cand', 'temp', 'pass', 'score', 'w_cer', 'd_cer', 'v_err', 'c_err', 'checks', 'heard', 'heard_diac', 'missed_words', 'suspect_words', 'error')} for c in r['cands']]} for r in report]
    print('REPORT_JSON:' + json.dumps(slim, ensure_ascii=False))
    print('done', SHARD, sum(r['status'] == 'approved_auto' for r in report), '/', len(report))
