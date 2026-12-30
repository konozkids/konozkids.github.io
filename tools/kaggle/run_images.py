"""صور كنوز على Kaggle (كرتا T4) — بالنموذج والإعدادات نفسها المستعملة على GitHub (Z-Image-Turbo GGUF عبر stable-diffusion.cpp).
يتخطى كل صورة موجودة في فرع assets، ويبدأ بالصور التي سيصل إليها GitHub أخيرًا (tools/kaggle/image_order.txt).
المخرجات: /kaggle/working/konoz-images.zip (صور WebP فقط) — تُحدَّث بعد كل 6 صور، فتبقى صالحة حتى لو انقطعت الجلسة.
"""
import glob, json, os, subprocess, sys, time, zipfile, threading

KZ, AS, SDD, M = '/tmp/kgl/kz', '/tmp/kgl/assets', '/tmp/kgl/sdcpp', '/tmp/kgl/m'
OUT, ZIP = '/tmp/kgl/out', '/kaggle/working/konoz-images.zip'


def sh(c):
    print('$', c[:160], flush=True); subprocess.run(c, shell=True, check=True)


# 1) المستودع (عام) وقائمة الصور الموجودة
if not os.path.isdir(KZ): sh(f'git clone -q --depth 1 -b claude/dev https://github.com/konozkids/konozkids.github.io {KZ}')
if not os.path.isdir(AS): sh(f'git clone -q --depth 1 -b assets https://github.com/konozkids/konozkids.github.io {AS}')
have = {f[:-5] for _, _, fs in os.walk(AS) for f in fs if f.endswith('.webp')}
man = json.load(open(f'{KZ}/tools/art/prod/manifest.json', encoding='utf-8'))['assets']
ok = {a['id'] for a in man if not a.get('reject')}
order = [i for i in open(f'{KZ}/tools/kaggle/image_order.txt').read().split(',') if i]
order += [a['id'] for a in man if a['id'] not in order]
todo = [i for i in order if i in ok and i not in have]
print('صور متبقية:', len(todo), flush=True)

# 2) stable-diffusion.cpp بدعم CUDA — إصدار مثبَّت (نفس إصدار GitHub في 27/12)، لا «آخر إصدار»
SD_TAG = 'master-1352-400a530'
SD = f'{SDD}/build/bin/sd-cli'
if not os.path.exists(SD):
    caps = sorted({c.strip().replace('.', '') for c in subprocess.run(['nvidia-smi', '--query-gpu=compute_cap', '--format=csv,noheader'], capture_output=True, text=True).stdout.split() if c.strip()})
    if not caps: raise SystemExit('✋ لا يوجد كرت شاشة: اختاري Accelerator = GPU T4 x2')
    NVCC = next((p for p in ['/usr/local/cuda/bin/nvcc'] + sorted(glob.glob('/usr/local/cuda-*/bin/nvcc'), reverse=True) if os.path.exists(p)), None)
    if not NVCC: raise SystemExit('✋ لا يوجد nvcc في /usr/local/cuda')
    CUDA = os.path.dirname(os.path.dirname(NVCC))
    # CMake القديم لا يعرف مواضع مكتبات CUDA 13 فلا يجد CUDA::cuda_driver: نثبّت CMake حديثًا ونحدد مكتبة المشغّل صراحة
    sh(f'{sys.executable} -m pip install -q "cmake>=3.31,<5" ninja')
    CMAKE = os.path.join(os.path.dirname(sys.executable), 'cmake')
    if not os.path.exists(CMAKE): CMAKE = 'cmake'
    stubs = sorted(glob.glob(f'{CUDA}/targets/*/lib/stubs/libcuda.so') + glob.glob(f'{CUDA}/lib64/stubs/libcuda.so'))
    real = [l.split('=>')[-1].strip() for l in subprocess.run(['ldconfig', '-p'], capture_output=True, text=True).stdout.splitlines() if 'libcuda.so.1 ' in l or l.strip().startswith('libcuda.so.1')]
    DRV = (stubs or real or [''])[0]
    if not DRV: raise SystemExit('✋ لم أجد مكتبة libcuda')
    sh(f'{NVCC} --version | tail -2; nvidia-smi -L; {CMAKE} --version | head -1')
    print('CUDA:', CUDA, '| arch:', caps, '| driver lib:', DRV, flush=True)
    if not os.path.isdir(SDD):
        sh(f'git clone -q --depth 1 --branch {SD_TAG} --recursive --shallow-submodules https://github.com/leejet/stable-diffusion.cpp {SDD}')
    cfg = (f'cd {SDD} && {CMAKE} -G Ninja -B build -DSD_CUDA=ON -DSD_WEBM=OFF -DCMAKE_BUILD_TYPE=Release '
           f'-DCMAKE_CUDA_ARCHITECTURES="{";".join(caps)}" -DCMAKE_CUDA_COMPILER={NVCC} -DCUDAToolkit_ROOT={CUDA} '
           f'-DCUDA_cuda_driver_LIBRARY={DRV} > /tmp/cm.log 2>&1 || (tail -40 /tmp/cm.log; false)')
    sh(cfg)
    sh(f'cd {SDD} && {CMAKE} --build build --target sd-cli -j4 > /tmp/build.log 2>&1 || (grep -m20 -i "error" /tmp/build.log; tail -20 /tmp/build.log; false)')
    if not os.path.exists(SD): raise SystemExit('✋ البناء انتهى دون sd-cli')

# 3) النماذج (Apache-2.0) — الملفات نفسها المستعملة على GitHub
os.makedirs(M, exist_ok=True)
for f, u in [('z.gguf', 'https://huggingface.co/leejet/Z-Image-Turbo-GGUF/resolve/main/z_image_turbo-Q8_0.gguf'),
             ('llm.gguf', 'https://huggingface.co/unsloth/Qwen3-4B-Instruct-2507-GGUF/resolve/main/Qwen3-4B-Instruct-2507-Q4_K_M.gguf'),
             ('ae.safetensors', 'https://huggingface.co/Comfy-Org/z_image_turbo/resolve/main/split_files/vae/ae.safetensors')]:
    if not os.path.exists(f'{M}/{f}'): sh(f'curl -sL {u} -o {M}/{f}')
sh('pip install -q "rembg[cpu]" pillow')

# 3ب) اختبار تمهيدي: صورة واحدة على الكرت الأول، ويجب أن تُنتج فعلًا وبسرعة كرت الشاشة
if todo:
    t0 = time.time(); first = todo[0]
    r = subprocess.run([sys.executable, f'{KZ}/tools/art/prod/gen_prod.py', SD, M, f'{KZ}/tools/art/prod/manifest.json', first, OUT],
                       env=dict(os.environ, CUDA_VISIBLE_DEVICES='0'), capture_output=True, text=True)
    G0 = {a['id']: a['group'] for a in man}[first]
    lg = f'{OUT}/logs/{first}.json'; info = json.load(open(lg)) if os.path.exists(lg) else {}
    if not os.path.exists(f'{OUT}/{G0}/{first}.webp') and 'memory' in (info.get('err', '') + r.stderr).lower():
        os.environ['KZ_SD_EXTRA'] = '--offload-to-cpu'                     # إن ضاقت ذاكرة الكرت
        print('ذاكرة الكرت لا تكفي: إعادة الاختبار مع --offload-to-cpu', flush=True)
        r = subprocess.run([sys.executable, f'{KZ}/tools/art/prod/gen_prod.py', SD, M, f'{KZ}/tools/art/prod/manifest.json', first, OUT],
                           env=dict(os.environ, CUDA_VISIBLE_DEVICES='0'), capture_output=True, text=True)
        info = json.load(open(lg)) if os.path.exists(lg) else {}
    if not os.path.exists(f'{OUT}/{G0}/{first}.webp'):
        print((r.stdout + r.stderr)[-1500:]); raise SystemExit(f'✋ فشل الاختبار التمهيدي للصورة {first}: ' + info.get('err', '')[-400:])
    print(f'✓ الاختبار التمهيدي نجح: {first} في {round(time.time() - t0)} ثانية', info.get('timing', []), flush=True)
    todo = todo[1:]; pack_first = True

# 4) عاملان، واحد لكل كرت شاشة، بدفعات صغيرة
lock = threading.Lock(); done = [0]; fails = []


def pack():
    with lock, zipfile.ZipFile(ZIP + '.tmp', 'w', zipfile.ZIP_STORED) as z:
        for root, _, fs in os.walk(OUT):
            for f in fs:
                if f.endswith('.webp'): z.write(os.path.join(root, f), os.path.relpath(os.path.join(root, f), OUT))
    os.replace(ZIP + '.tmp', ZIP)


def worker(gpu, ids):
    env = dict(os.environ, CUDA_VISIBLE_DEVICES=str(gpu))
    for k in range(0, len(ids), 3):
        part = ids[k:k + 3]; t0 = time.time()
        r = subprocess.run([sys.executable, f'{KZ}/tools/art/prod/gen_prod.py', SD, M, f'{KZ}/tools/art/prod/manifest.json', ','.join(part), OUT],
                           env=env, capture_output=True, text=True)
        done[0] += len(part)
        G = {a['id']: a['group'] for a in man}
        miss = [i for i in part if not os.path.exists(f'{OUT}/{G[i]}/{i}.webp')]
        if r.returncode or miss:
            fails.append(miss or part)
            errs = [json.load(open(f'{OUT}/logs/{i}.json')).get('err', '')[-300:] for i in miss if os.path.exists(f'{OUT}/logs/{i}.json')]
            print(f'✗ GPU{gpu}: لم تُنتج {miss}', errs[:1] or (r.stderr or r.stdout)[-300:], flush=True)
            if len(fails) >= 3 and sum(1 for _, _, fs in os.walk(OUT) for f in fs if f.endswith('.webp')) == 0:
                raise SystemExit('✋ فشل متكرر قبل أي صورة')
        print(f'GPU{gpu}: {part} — {round(time.time() - t0)}ث — {done[0]}/{len(todo)}', (r.stderr or '')[-200:] if r.returncode else '', flush=True)
        if done[0] % 6 < 3: pack()


ths = [threading.Thread(target=worker, args=(g, todo[g::2])) for g in (0, 1)]
[t.start() for t in ths]; [t.join() for t in ths]
pack()
n = sum(1 for _, _, fs in os.walk(OUT) for f in fs if f.endswith('.webp'))
print(f'انتهى: {n} صورة في {ZIP}، ودفعات فاشلة: {len(fails)}')
if todo and n == 0: raise SystemExit('✋ فشل: لم تُنتج أي صورة')
if sum(len(f) for f in fails) > len(todo) / 2: raise SystemExit(f'✋ فشل: أكثر من نصف الدفعات فشلت {fails[:5]}')
