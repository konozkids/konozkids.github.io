"""يولّد مجموعة عناصر من manifest.json: python gen_prod.py <sd> <models> <manifest> <ids,comma> <out>
ينتج لكل عنصر ملف WebP مضغوط بالحجم المناسب للتطبيق (العناصر المعزولة بخلفية شفافة)، وسجلًا بالنتيجة."""
import json, os, subprocess, sys, time
SD, M, MAN, IDS, OUT = sys.argv[1:6]
A = {a['id']: a for a in json.load(open(MAN, encoding='utf-8'))['assets']}
from PIL import Image
os.makedirs(OUT, exist_ok=True); sess = None
for aid in IDS.split(','):
    a = A[aid]; png = os.path.join(OUT, aid + '.png'); t0 = time.time()
    cmd = [SD, '--diffusion-model', os.path.join(M, 'z.gguf'), '--llm', os.path.join(M, 'llm.gguf'), '--vae', os.path.join(M, 'ae.safetensors'),
           '-p', a['prompt'], '--cfg-scale', '1.0', '--sampling-method', 'euler', '--steps', '8', '-W', str(a['w']), '-H', str(a['h']),
           '-s', str(a['seed']), '-t', str(os.cpu_count() or 4), '-o', png]
    r = subprocess.run(cmd, capture_output=True, text=True); ok = r.returncode == 0 and os.path.exists(png)
    log = {'id': aid, 'group': a['group'], 'ok': ok, 'sec': round(time.time() - t0), 'err': '' if ok else (r.stderr or '')[-400:]}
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
