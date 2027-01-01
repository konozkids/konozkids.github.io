"""يولّد مجموعة عناصر من manifest.json: python gen_prod.py <sd> <models> <manifest> <ids,comma> <out>
ينتج لكل عنصر ملف WebP مضغوط بالحجم المناسب للتطبيق (العناصر المعزولة بخلفية شفافة)، وسجلًا بالنتيجة."""
import json, os, subprocess, sys, time
SD, M, MAN, IDS, OUT = sys.argv[1:6]
A = {a['id']: a for a in json.load(open(MAN, encoding='utf-8'))['assets']}
from PIL import Image
os.makedirs(OUT, exist_ok=True); sess = None; FA = [os.environ.get('KZ_FA', '1') == '1']
for aid in IDS.split(','):
    a = A[aid]; png = os.path.join(OUT, aid + '.png'); t0 = time.time()
    # 0.8 (تسريع بلا مساس بالجودة): الصور التي تُعرض بـ512 بكسل تُولَّد بـ640 بدل 768 (أكبر من حجم العرض، وأسرع بنحو الثلث)،
    # ومع الانتباه السريع (flash attention) إن دعمه البرنامج؛ وإلا يُعاد التوليد بالطريقة السابقة نفسها.
    W, H = (640, 640) if (a['w'], a['h']) == (768, 768) and a['out'] <= 512 else (a['w'], a['h'])
    base = [SD, '--diffusion-model', os.path.join(M, 'z.gguf'), '--llm', os.path.join(M, 'llm.gguf'), '--vae', os.path.join(M, 'ae.safetensors'),
            '-p', a['prompt'], '--cfg-scale', '1.0', '--sampling-method', 'euler', '--steps', '8', '-W', str(W), '-H', str(H),
            '-s', str(a['seed']), '-t', str(os.cpu_count() or 4), '-o', png] + os.environ.get('KZ_SD_EXTRA', '').split()   # Kaggle: إعدادات ذاكرة الكرت عند الحاجة
    if a.get('init'):   # صورة أولية (رسم SVG دقيق الوضعية) تُحوَّل إلى الأسلوب ثلاثي الأبعاد مع بقاء الوضعية
        base += ['-i', os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(MAN))))), a['init']), '--strength', str(a.get('strength', 0.55))]
    r = None
    if FA[0]:
        r = subprocess.run(base + ['--diffusion-fa'], capture_output=True, text=True)
        if r.returncode != 0 or not os.path.exists(png): FA[0] = False; r = None
    if r is None: r = subprocess.run(base, capture_output=True, text=True)
    ok = r.returncode == 0 and os.path.exists(png)
    tl = [l.strip()[-120:] for l in (r.stdout + r.stderr).splitlines() if 'taking' in l or 'completed' in l][-6:]
    log = {'id': aid, 'group': a['group'], 'ok': ok, 'sec': round(time.time() - t0), 'size': f'{W}x{H}', 'fa': FA[0], 'timing': tl, 'err': '' if ok else (r.stderr or '')[-400:]}
    if ok:
        im = Image.open(png).convert('RGB')
        if a['cut']:
            try:
                from rembg import remove, new_session
                sess = sess or new_session('isnet-general-use')
                im = remove(im, session=sess); bb = im.getbbox(); im = im.crop(bb) if bb else im
            except Exception as e: log['cut_err'] = repr(e)[:200]
        im.thumbnail((a['out'], a['out']), Image.LANCZOS)
        os.makedirs(os.path.join(OUT, a['group']), exist_ok=True)
        im.save(os.path.join(OUT, a['group'], aid + '.webp'), 'WEBP', quality=80, method=6)
        log['kb'] = round(os.path.getsize(os.path.join(OUT, a['group'], aid + '.webp')) / 1024)
        os.remove(png)
    os.makedirs(os.path.join(OUT, 'logs'), exist_ok=True)
    json.dump(log, open(os.path.join(OUT, 'logs', aid + '.json'), 'w')); print(log, flush=True)
