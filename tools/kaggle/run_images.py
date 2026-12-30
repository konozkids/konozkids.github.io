"""صور كنوز على Kaggle (كرتا T4) — بالنموذج والإعدادات نفسها المستعملة على GitHub (Z-Image-Turbo GGUF عبر stable-diffusion.cpp).
يتخطى كل صورة موجودة في فرع assets، ويبدأ بالصور التي سيصل إليها GitHub أخيرًا (tools/kaggle/image_order.txt).
المخرجات: /kaggle/working/konoz-images.zip (صور WebP فقط) — تُحدَّث بعد كل 6 صور، فتبقى صالحة حتى لو انقطعت الجلسة.
"""
import json, os, subprocess, sys, time, zipfile, threading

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

# 2) stable-diffusion.cpp بدعم CUDA (نحو 15 دقيقة أول مرة)
SD = None
for n in ('build/bin/sd-cli', 'build/bin/sd'):
    if os.path.exists(f'{SDD}/{n}'): SD = f'{SDD}/{n}'
if not SD:
    if not os.path.isdir(SDD): sh(f'git clone -q --recursive https://github.com/leejet/stable-diffusion.cpp {SDD}')
    # المعمارية من كرت الشاشة الفعلي (T4 = 7.5 ← 75)، لا قائمة ثابتة: nvcc الحديث لا يدعم 60
    caps = sorted({c.strip().replace('.', '') for c in subprocess.run(['nvidia-smi', '--query-gpu=compute_cap', '--format=csv,noheader'], capture_output=True, text=True).stdout.split() if c.strip()})
    if not caps: raise SystemExit('✋ لا يوجد كرت شاشة: اختاري Accelerator = GPU T4 x2')
    sh('nvcc --version | tail -2; nvidia-smi -L')
    print('CUDA architectures:', caps, flush=True)
    sh(f'cd {SDD} && cmake -B build -DSD_CUDA=ON -DCMAKE_CUDA_ARCHITECTURES="{";".join(caps)}" -DCMAKE_BUILD_TYPE=Release > /tmp/cm.log 2>&1 || (tail -30 /tmp/cm.log; false)')
    sh(f'cd {SDD} && cmake --build build -j4 --config Release > /tmp/build.log 2>&1 || (tail -30 /tmp/build.log; false)')
    SD = next(f'{SDD}/{n}' for n in ('build/bin/sd-cli', 'build/bin/sd') if os.path.exists(f'{SDD}/{n}'))

# 3) النماذج (Apache-2.0) — الملفات نفسها المستعملة على GitHub
os.makedirs(M, exist_ok=True)
for f, u in [('z.gguf', 'https://huggingface.co/leejet/Z-Image-Turbo-GGUF/resolve/main/z_image_turbo-Q8_0.gguf'),
             ('llm.gguf', 'https://huggingface.co/unsloth/Qwen3-4B-Instruct-2507-GGUF/resolve/main/Qwen3-4B-Instruct-2507-Q4_K_M.gguf'),
             ('ae.safetensors', 'https://huggingface.co/Comfy-Org/z_image_turbo/resolve/main/split_files/vae/ae.safetensors')]:
    if not os.path.exists(f'{M}/{f}'): sh(f'curl -sL {u} -o {M}/{f}')
sh('pip install -q "rembg[cpu]" pillow')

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
