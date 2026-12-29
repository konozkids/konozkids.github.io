"""يولّد عنصرًا واحدًا من مكتبة كنوز ثلاثية الأبعاد: python gen3.py <sd> <models> <asset_id> <out>
العناصر المعزولة (cut) تُفرَّغ خلفيتها بـ rembg (MIT) لتُركَّب داخل الواجهة."""
import json, os, subprocess, sys, time
SD, M, AID, OUT = sys.argv[1:5]
A = {a['id']: a for a in json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'assets.json'), encoding='utf-8'))['assets']}[AID]
os.makedirs(OUT, exist_ok=True); png = os.path.join(OUT, AID + '.png'); t0 = time.time()
cmd = [SD, '--diffusion-model', os.path.join(M, 'z.gguf'), '--llm', os.path.join(M, 'llm.gguf'), '--vae', os.path.join(M, 'ae.safetensors'),
       '-p', A['prompt'], '--cfg-scale', '1.0', '--sampling-method', 'euler', '--steps', '8', '-W', str(A['w']), '-H', str(A['h']),
       '-s', str(A['seed']), '-t', str(os.cpu_count() or 4), '-o', png]
r = subprocess.run(cmd, capture_output=True, text=True); ok = r.returncode == 0 and os.path.exists(png)
log = {'id': AID, 'ok': ok, 'sec': round(time.time() - t0), 'err': '' if ok else (r.stderr or '')[-500:]}
if ok and A['cut']:
    try:
        from rembg import remove, new_session
        from PIL import Image
        im = Image.open(png).convert('RGB'); cut = remove(im, session=new_session('isnet-general-use'))
        bb = cut.getbbox(); cut = cut.crop(bb) if bb else cut
        cut.save(os.path.join(OUT, AID + '.cut.png')); log['cut'] = True
    except Exception as e: log['cut_err'] = repr(e)[:300]
json.dump(log, open(os.path.join(OUT, 'log-' + AID + '.json'), 'w')); print(log)
