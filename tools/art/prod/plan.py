"""يحسب العناصر المتبقية (غير الموجودة في فرع assets) ويقسمها إلى مجموعات للمهام المتوازية."""
import json, os, sys
MAN, DONE_DIR, CHUNK, LIMIT = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
A = json.load(open(MAN, encoding='utf-8'))['assets']
done = set()
for root, _, fs in os.walk(DONE_DIR):
    for f in fs:
        if f.endswith('.webp'): done.add(f[:-5])
fails = {}
lg = os.path.join(DONE_DIR, 'logs')
if os.path.isdir(lg):
    for f in os.listdir(lg):
        try: x = json.load(open(os.path.join(lg, f)))
        except Exception: continue
        if not x.get('ok'): fails[x['id']] = fails.get(x['id'], 0) + 1
PRI = {'chars': 0, 'rewards': 1, 'games': 2, 'lessons': 3, 'vx': 4, 'stories': 5, 'faces': 6, 'people': 7, 'objects': 8}
todo = [a['id'] for a in sorted(A, key=lambda a: PRI.get(a['group'], 9)) if a['id'] not in done and fails.get(a['id'], 0) < 3]
chunks = [','.join(todo[i:i + CHUNK]) for i in range(0, len(todo), CHUNK)][:LIMIT]
print(json.dumps(chunks))
sys.stderr.write('done %d, todo %d, jobs %d\n' % (len(done), len(todo), len(chunks)))
