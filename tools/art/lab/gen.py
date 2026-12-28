"""يولّد عينات الاتجاهات البصرية: python gen.py <sd_binary> <models_dir> <direction> <out_dir> [subject_ids,...]"""
import json, os, subprocess, sys, time
SD, M, DIR, OUT = sys.argv[1:5]
ONLY = sys.argv[5].split(',') if len(sys.argv) > 5 else None
P = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'prompts.json'), encoding='utf-8'))
d = P['directions'][DIR]; os.makedirs(OUT, exist_ok=True); log = []
for s in P['subjects']:
    if ONLY and s['id'] not in ONLY: continue
    prompt = s['prompt'] + ', ' + d['style']; png = os.path.join(OUT, f"{DIR}-{s['id']}.png"); t0 = time.time()
    cmd = [SD, '--diffusion-model', os.path.join(M, 'z.gguf'), '--llm', os.path.join(M, 'llm.gguf'), '--vae', os.path.join(M, 'ae.safetensors'),
           '-p', prompt, '--cfg-scale', '1.0', '--sampling-method', 'euler', '--steps', '8', '-W', '832', '-H', '832', '-s', '42', '-t', str(os.cpu_count() or 4), '-o', png]
    r = subprocess.run(cmd, capture_output=True, text=True)
    ok = r.returncode == 0 and os.path.exists(png)
    log.append({'id': s['id'], 'ok': ok, 'sec': round(time.time() - t0), 'err': (r.stderr or '')[-400:] if not ok else ''})
    print(('✓' if ok else '✗'), DIR, s['id'], round(time.time() - t0), 's', '' if ok else r.stderr[-400:], flush=True)
json.dump(log, open(os.path.join(OUT, f'log-{DIR}-{ONLY[0] if ONLY else "all"}.json'), 'w'))
