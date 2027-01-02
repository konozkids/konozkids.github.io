"""أصوات كنوز على Kaggle (كرتا T4) — خط الإنتاج نفسه المستعمل على GitHub (Fasih +20%، ثلاثة مدققين، بوابة القبول نفسها)، لكن على كرت الشاشة.
- يأخذ المقاطع من tools/kaggle/voice_chunks.txt (من منتصف القائمة، أبعدها عن مسارَي GitHub)، ويتخطى ما أنجزه GitHub (يقرأ أسماء نتائجه العامة).
- لا تُحفظ في المخرجات إلا التسجيلات المعتمدة آليًا، مشفّرة بالمفتاح العام lab_pub.pem، مع تقرير كل مقطع (نصوص فقط).
- الصوت غير المشفّر يبقى في /tmp ولا يُحفظ في مخرجات الدفتر.
المخرجات: /kaggle/working/konoz-voice.zip (مجلد vk-cNNN لكل مقطع) — تُحدَّث بعد كل مقطع.
"""
import json, os, subprocess, sys, time, zipfile, threading, urllib.request

# 1/1: بيئة دفتر Kaggle تضبط MPLBACKEND على واجهة Jupyter (matplotlib_inline) وتضيف مساراتها؛ البيئتان الفرعيتان (Python 3.11) لا تعرفانها فيفشل gen.
os.environ['MPLBACKEND'] = 'Agg'
for _v in ('PYTHONPATH', 'PYTHONSTARTUP', 'PYTHONHOME', 'PYTHONUSERBASE'): os.environ.pop(_v, None)

KZ, WORK, ZIP = '/tmp/kgl/kz', '/tmp/kgl/vwork', '/kaggle/working/konoz-voice.zip'
KEEP = '/kaggle/working/vk'          # المشفّر فقط


def sh(c):
    print('$', c[:160], flush=True); subprocess.run(c, shell=True, check=True)


# ── رفع تلقائي اختياري إلى المستودع الخاص konoz-voice-vault (المشفّر فقط). إن تعذّر يبقى konoz-voice.zip في Output كما هو.
VAULT, VDIR, vlock = 'konozkids/konoz-voice-vault', '/tmp/kgl/vault', threading.Lock()
def _vtoken():
    try:
        from kaggle_secrets import UserSecretsClient
        return UserSecretsClient().get_secret('KONOZ_VAULT_TOKEN')
    except Exception: return ''
VTOK = _vtoken(); VSESS = 'kaggle-b' if os.environ.get('KZ_REVERSE') == '1' else 'kaggle-a'
def _vgit(*a):
    import base64
    h = 'AUTHORIZATION: basic ' + base64.b64encode(f'x-access-token:{VTOK}'.encode()).decode()
    return subprocess.run(['git', '-c', f'http.extraheader={h}', *a], cwd=VDIR if a[0] != 'clone' else None,
                          stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL).returncode   # لا يُطبع المفتاح أبدًا
def vault_push(c):
    global VTOK
    if not VTOK: return
    import shutil
    with vlock:
        try:
            if not os.path.isdir(VDIR + '/.git'):
                if _vgit('clone', '--depth', '1', f'https://github.com/{VAULT}.git', VDIR): print('تعذّر الوصول للمستودع الخاص — أبقي التنزيل اليدوي', flush=True); VTOK = ''; return
                _vgit('config', 'user.name', 'konoz-kaggle'); _vgit('config', 'user.email', 'kaggle@konoz.invalid'); _vgit('checkout', '-q', '-B', 'main')
            dst = f'{VDIR}/{VSESS}/vk-{c}'; shutil.rmtree(dst, ignore_errors=True); os.makedirs(dst)
            for f in os.listdir(f'{KEEP}/vk-{c}'):
                if not f.lower().endswith(('.wav', '.mp3', '.flac', '.ogg')): shutil.copy2(f'{KEEP}/vk-{c}/{f}', dst)   # لا صوت غير مشفّر
            _status_files(); _vgit('add', '-A'); _vgit('commit', '-qm', f'{VSESS} {c}')
            for _ in range(4):
                if _vgit('push', '-q', 'origin', 'HEAD:main') == 0: print(f'رُفع {c} إلى المستودع الخاص', flush=True); return
                _vgit('pull', '-q', '--rebase', 'origin', 'main')
            print(f'تعذّر رفع {c} — موجود في Output', flush=True)
        except Exception as e: print('خطأ رفع (غير مؤثر):', type(e).__name__, flush=True)

# ── تقارير التقدم إلى المستودع نفسه: {VSESS}/status.json و log-tail.txt كل 10 دقائق وعند كل مقطع وعند الانتهاء أو الفشل (نصوص فقط، بلا مفاتيح)
import collections, atexit, datetime
LOG = collections.deque(maxlen=300); T0 = time.time(); PHASE = ['تثبيت']
class _Tee:
    def __init__(s, o): s.o = o
    def write(s, x):
        s.o.write(x)
        for ln in x.splitlines():
            if ln.strip(): LOG.append(datetime.datetime.utcnow().strftime('%H:%M:%S ') + ln[:300])
        return len(x)
    def flush(s): s.o.flush()
    def __getattr__(s, k): return getattr(s.o, k)
sys.stdout, sys.stderr = _Tee(sys.stdout), _Tee(sys.stderr)
print('الرفع التلقائي:', 'مفعّل' if VTOK else 'غير مفعّل (التنزيل اليدوي من Output)', flush=True)
def _status_files():
    g = globals(); t = g.get('tot', [0, 0, 0]); h = (time.time() - T0) / 3600
    st = {'session': VSESS, 'phase': PHASE[0], 'updated_utc': datetime.datetime.utcnow().isoformat(timespec='seconds') + 'Z',
          'started_utc': datetime.datetime.utcfromtimestamp(T0).isoformat(timespec='seconds') + 'Z', 'elapsed_h': round(h, 2),
          'session_limit_left_h': round(max(0, 12 - h), 2), 'gpu': g.get('caps', ''), 'chunks_total': len(g.get('CH', [])),
          'chunks_done': t[0], 'approved': t[1], 'rejected': t[2], 'approved_per_h': round(t[1] / h, 1) if h > 0.05 else 0,
          'errors': list(g.get('errs', [])), 'quota_note': 'الحصة الأسبوعية لا تُقرأ من داخل الجلسة؛ كل ساعة تشغيل تُخصم منها'}
    d = f'{VDIR}/{VSESS}'; os.makedirs(d, exist_ok=True)
    json.dump(st, open(f'{d}/status.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    open(f'{d}/log-tail.txt', 'w', encoding='utf-8').write('\n'.join(LOG))
def status_push(msg='status'):
    global VTOK
    if not VTOK: return
    with vlock:
        try:
            if not os.path.isdir(VDIR + '/.git'):
                if _vgit('clone', '--depth', '1', f'https://github.com/{VAULT}.git', VDIR): VTOK = ''; return
                _vgit('config', 'user.name', 'konoz-kaggle'); _vgit('config', 'user.email', 'kaggle@konoz.invalid'); _vgit('checkout', '-q', '-B', 'main')
            _status_files(); _vgit('add', '-A'); _vgit('commit', '-qm', f'{VSESS} {msg}')
            for _ in range(4):
                if _vgit('push', '-q', 'origin', 'HEAD:main') == 0: return
                _vgit('pull', '-q', '--rebase', 'origin', 'main')
        except Exception: pass
def _beat():
    while True: time.sleep(600); status_push('نبض')
threading.Thread(target=_beat, daemon=True).start()
def _final():
    if PHASE[0] != 'انتهى': PHASE[0] = 'توقف/فشل'
    status_push(PHASE[0])
atexit.register(_final)
status_push('بدء')


if not os.path.isdir(KZ): sh(f'git clone -q --depth 1 -b claude/dev https://github.com/konozkids/konozkids.github.io {KZ}')
caps = subprocess.run(['nvidia-smi', '--query-gpu=name,compute_cap', '--format=csv,noheader'], capture_output=True, text=True).stdout.strip()
if not caps: raise SystemExit('✋ لا يوجد كرت شاشة: اختاري Accelerator = GPU T4 x2')
print('GPU:', caps, flush=True)
sh('apt-get -qq update >/dev/null && apt-get -qq install -y espeak-ng ffmpeg >/dev/null')
# بيئتان بـ Python 3.11 كما على GitHub (uv يجلب 3.11 مهما كان إصدار Kaggle)، والمكتبات نفسها بنسخ CUDA
sh(f'{sys.executable} -m pip install -q uv')
UV = f'{sys.executable} -m uv'
if not os.path.exists('/tmp/kgl/vg/bin/python'):
    sh(f'{UV} venv -q --python 3.11 /tmp/kgl/vg && '
       f'{UV} pip install -q --python /tmp/kgl/vg/bin/python torch==2.5.1 torchaudio==2.5.1 --index-url https://download.pytorch.org/whl/cu121 && '
       f'{UV} pip install -q --python /tmp/kgl/vg/bin/python "coqui-tts==0.27.5" "transformers<5" huggingface_hub soundfile six librosa')
if not os.path.exists('/tmp/kgl/vv/bin/python'):
    sh(f'{UV} venv -q --python 3.11 /tmp/kgl/vv && '
       f'{UV} pip install -q --python /tmp/kgl/vv/bin/python torch --index-url https://download.pytorch.org/whl/cu124 && '
       f'{UV} pip install -q --python /tmp/kgl/vv/bin/python "transformers<5" faster-whisper "av==18.1.1" librosa soundfile phonemizer "nvidia-cudnn-cu12==9.*" nvidia-cublas-cu12')
for py in ('/tmp/kgl/vg/bin/python', '/tmp/kgl/vv/bin/python'):
    x = subprocess.run([py, '-c', 'import torch; assert torch.cuda.is_available(), "no cuda"; print(torch.__version__, torch.version.cuda, torch.cuda.get_device_name(0), torch.cuda.device_count())'], capture_output=True, text=True)
    if x.returncode: raise SystemExit(f'✋ {py}: torch لا يرى كرت الشاشة: ' + (x.stderr or '')[-400:])
    print(py, '→', x.stdout.strip(), flush=True)
sh(f'cd {KZ} && python3 tools/tts/v2/corpus.py corp 40 all > /dev/null')
CH = [c for c in open(f'{KZ}/tools/kaggle/voice_chunks.txt').read().split(',') if c]
# 1/1: وضع «الباقي» — النصوص التي لم تُقبل بعد على GitHub فقط (tools/kaggle/residual.txt)، بالسرعة العادية وجملة التمهيد للقصير وبذور مختلفة عن GitHub
RES = [k for k in (open(f'{KZ}/tools/kaggle/residual.txt').read().split() if os.path.exists(f'{KZ}/tools/kaggle/residual.txt') else []) if k]
if RES:
    import glob as _g
    want = set(RES); items = [x for f in sorted(_g.glob(f'{KZ}/corp/c*.json')) for x in json.load(open(f, encoding='utf-8')) if x['id'] in want]
    CH = []
    for i in range(0, len(items), 20):
        c = 'k%03d' % (i // 20); json.dump(items[i:i + 20], open(f'{KZ}/corp/{c}.json', 'w', encoding='utf-8'), ensure_ascii=False); CH.append(c)
    os.environ.update(KZ_SPEED='1.0', KZ_SHORT_CARRIER='قُلْ مَعِي: ', KZ_SEED_OFFSET='78000' if os.environ.get('KZ_REVERSE') == '1' else '77000', KZ_SCHED_EXT='1')
    print('وضع الباقي:', len(items), 'نصًا في', len(CH), 'مقطعًا', flush=True)
    if os.environ.get('KZ_REVERSE') == '1': CH = CH[::-1]; print('الجلسة الثانية: من آخر القائمة', flush=True)   # جلستان متوازيتان تلتقيان في المنتصف
os.makedirs(KEEP, exist_ok=True); lock = threading.Lock()


def github_done():
    names, page = set(), 1
    while page < 15:
        try:
            with urllib.request.urlopen(f'https://api.github.com/repos/konozkids/konozkids.github.io/actions/artifacts?per_page=100&page={page}', timeout=30) as r:
                arts = json.load(r)['artifacts']
        except Exception as e:
            print('github?', e); break
        names |= {a['name'][3:] for a in arts if a['name'].startswith('vp-') and not a['expired']}
        if len(arts) < 100: break
        page += 1
    return names


def cudnn_env():
    # مكتبات cuDNN 9 من pip لبيئة التحقق (faster-whisper على كرت الشاشة)
    import glob
    libs = glob.glob('/tmp/kgl/vv/lib/python*/site-packages/nvidia/*/lib')
    return ':'.join(libs + [os.environ.get('LD_LIBRARY_PATH', '')])


def pack():
    with lock, zipfile.ZipFile(ZIP + '.tmp', 'w', zipfile.ZIP_STORED) as z:
        for root, _, fs in os.walk(KEEP):
            for f in fs: z.write(os.path.join(root, f), os.path.relpath(os.path.join(root, f), KEEP))
    os.replace(ZIP + '.tmp', ZIP)


taken, gd, gd_t = set(), set(), [0]


def next_chunk():
    with lock:
        if not RES and time.time() - gd_t[0] > 900: gd.clear(); gd.update(github_done()); gd_t[0] = time.time()
        for c in CH:
            if c in taken or c in gd or os.path.exists(f'{KEEP}/vk-{c}/report-0.json'): continue
            taken.add(c); return c


def run_chunk(gpu, c):
    env = dict(os.environ, CUDA_VISIBLE_DEVICES=str(gpu), KZ_GPU='1', KZ_ALL='1', KZ_FIRST='1', KZ_EARLY='0.85', LD_LIBRARY_PATH=cudnn_env())
    out = f'{WORK}/{c}'; os.makedirs(out, exist_ok=True)
    S, P = f'{KZ}/corp/{c}.json', f'{KZ}/tools/tts/v2/pipeline.py'
    for r in range(4):
        for py, mode in (('/tmp/kgl/vg/bin/python', 'gen'), ('/tmp/kgl/vv/bin/python', 'verify')):
            x = subprocess.run([py, P, mode, S, '0', '1', out], env=env, cwd=KZ, capture_output=True, text=True)
            if x.returncode: raise RuntimeError(f'{mode} فشل: ' + (x.stderr or x.stdout)[-600:])
    fin = subprocess.run(['/tmp/kgl/vv/bin/python', P, 'verify', S, '0', '1', out, 'final'], env=env, cwd=KZ, capture_output=True, text=True)
    if fin.returncode or not os.path.exists(f'{out}/report-0.json'): raise RuntimeError('final فشل: ' + (fin.stderr or fin.stdout)[-600:])
    rep = json.load(open(f'{out}/report-0.json'))
    bad = [x['id'] for x in rep if x['status'] != 'approved_auto']
    for i in bad:
        if os.path.exists(f'{out}/{i}.wav'): os.remove(f'{out}/{i}.wav')
    subprocess.run(f'rm -f {out}/*.c[0-9]*.wav', shell=True)
    keep = f'{KEEP}/vk-{c}'; os.makedirs(keep, exist_ok=True)
    wavs = sorted(f for f in os.listdir(out) if f.endswith('.wav'))
    if wavs:
        key = os.urandom(32).hex()
        subprocess.run(['tar', 'czf', f'{out}/a.tgz', '-C', out] + wavs, check=True)
        subprocess.run(['openssl', 'enc', '-aes-256-cbc', '-pbkdf2', '-iter', '200000', '-salt', '-in', f'{out}/a.tgz', '-out', f'{keep}/audio.tgz.enc', '-pass', 'pass:' + key], check=True)
        subprocess.run(['openssl', 'pkeyutl', '-encrypt', '-pubin', '-inkey', f'{KZ}/tools/tts/v2/lab_pub.pem', '-pkeyopt', 'rsa_padding_mode:oaep', '-out', f'{keep}/key.bin'], input=key.encode(), check=True)
        del key
    subprocess.run(['cp', f'{out}/report-0.json', f'{keep}/report-0.json'])
    subprocess.run(['rm', '-rf', out])            # لا يبقى صوت غير مشفّر
    return len(rep) - len(bad), len(bad)


tot = [0, 0, 0]; errs = []

def smoke():
    import json as J
    items = J.load(open(f'{KZ}/corp/{CH[0]}.json'))[:2]
    os.makedirs('/tmp/kgl/smoke', exist_ok=True); S = '/tmp/kgl/smoke/s.json'; J.dump(items, open(S, 'w'), ensure_ascii=False)
    env = dict(os.environ, CUDA_VISIBLE_DEVICES='0', KZ_GPU='1', KZ_ALL='1', KZ_FIRST='1', KZ_EARLY='0.85', LD_LIBRARY_PATH=cudnn_env())
    P = f'{KZ}/tools/tts/v2/pipeline.py'; t0 = time.time()
    for py, mode in (('/tmp/kgl/vg/bin/python', 'gen'), ('/tmp/kgl/vv/bin/python', 'verify')):
        x = subprocess.run([py, P, mode, S, '0', '1', '/tmp/kgl/smoke/out'], env=env, cwd=KZ, capture_output=True, text=True)
        if x.returncode: raise SystemExit(f'✋ فشل الاختبار التمهيدي ({mode}): ' + (x.stderr or x.stdout)[-1500:])
    print(f'✓ الاختبار التمهيدي نجح: نصّان في {round(time.time() - t0)} ثانية (يشمل تحميل النماذج)', flush=True)
    subprocess.run(['rm', '-rf', '/tmp/kgl/smoke'])

PHASE[0] = 'اختبار تمهيدي'; status_push('اختبار')
smoke()
PHASE[0] = 'إنتاج'; status_push('إنتاج')


def worker(gpu):
    while True:
        c = next_chunk()
        if not c: return
        t0 = time.time()
        try:
            a, b = run_chunk(gpu, c)
        except Exception as e:
            print(f'GPU{gpu} {c} خطأ: {e}', flush=True)
            with lock: errs.append(c)
            if len(errs) >= 3 and tot[0] == 0: return           # الخطأ يتكرر: نتوقف ونُبلغ بدل إهدار الحصة
            continue
        with lock: tot[0] += 1; tot[1] += a; tot[2] += b
        pack(); vault_push(c)
        print(f'GPU{gpu} {c}: مقبول {a} مرفوض {b} — {round((time.time() - t0) / 60, 1)} د — المجموع {tot[0]} مقطعًا ({tot[1]}/{tot[2]})', flush=True)


ths = [threading.Thread(target=worker, args=(g,)) for g in (0, 1)]
[t.start() for t in ths]; [t.join() for t in ths]
pack(); print('انتهى', tot, 'أخطاء:', errs); PHASE[0] = 'انتهى'
if tot[0] == 0: raise SystemExit('✋ فشل: لم يكتمل أي مقطع')
