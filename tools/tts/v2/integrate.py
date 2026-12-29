"""دمج تسجيلات Fasih النهائية في التطبيق بأمان — كنوز 0.8

يقرأ مخرجات voice-prod وvoice-retry المشفّرة (مجلد لكل مقطع: audio.tgz.enc + key.bin + report-*.json)،
ويتحقق من كل تسجيل قبل أن يقترب من التطبيق:
  1. التسجيل اعتُمد آليًا (approved_auto) في التقرير الموقّع مع الملف نفسه.
  2. مفتاحه ما زال موجودًا في corpus.json (لم يتغير النص بعد التسجيل)، وقسمه ليس القرآن أبدًا.
  3. الملف سليم: مدته معقولة لطول النص، وعلوّه قريب من −16 LUFS، وليس صامتًا.
  4. إن وُجد أكثر من تسجيل معتمد للمفتاح نفسه يُؤخذ أحدث جولة.
ثم يحوّله إلى صيغ التطبيق نفسها (MP3 أحادي 24 كيلوهرتز 64 كيلوبت + Opus 32 كيلوبت) ويبني manifest.json.

الأوضاع:
  --check  (الافتراضي) لا يكتب أي صوت: يفك التشفير في مجلد مؤقت، يفحص، ويكتب تقريرًا نصيًا فقط، ثم يحذف المؤقت.
  --stage DIR  يكتب الملفات المحوّلة والـmanifest في مجلد خارج المستودع للاستماع البشري.
  --apply  يكتب في src/audio/narration — يرفض العمل ما لم يوجد tools/tts/v2/LICENSE_APPROVED.txt
           (يُنشأ بقرار صاحب المشروع بعد حسم ترخيص التوزيع)، وما لم تكتمل التغطية أو يُمرَّر --allow-partial.

الاستخدام:
  python3 tools/tts/v2/integrate.py ARTIFACTS_DIR --key /path/lab_priv.pem [--check | --stage DIR | --apply] [--allow-partial]
المفتاح الخاص لا يوضع في المستودع ولا في التطبيق أبدًا.
"""
import argparse, glob, json, os, re, shutil, subprocess, sys, tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
CORPUS = os.path.join(ROOT, 'tools', 'tts', 'corpus.json')
NARR = os.path.join(ROOT, 'src', 'audio', 'narration')
GATE = os.path.join(ROOT, 'tools', 'tts', 'v2', 'LICENSE_APPROVED.txt')
LUFS_MIN, LUFS_MAX = -19.5, -12.5


def run(cmd, **kw):
    return subprocess.run(cmd, check=True, capture_output=True, **kw)


def probe(path):
    """المدة والعلو المتكامل (LUFS) والذروة."""
    dur = float(run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path], text=True).stdout.strip() or 0)
    err = subprocess.run(['ffmpeg', '-nostats', '-i', path, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
    m = re.findall(r'I:\s+(-?[\d.]+) LUFS', err); lufs = float(m[-1]) if m else -99.0
    return dur, lufs


def round_of(name):
    """vp-c012 → 0 (الجولة الأولى)، vr3-r004 → 3."""
    m = re.match(r'vr(\d+)-', name)
    return int(m.group(1)) if m else 0


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('artifacts'); ap.add_argument('--key', required=True)
    g = ap.add_mutually_exclusive_group(); g.add_argument('--check', action='store_true'); g.add_argument('--stage'); g.add_argument('--apply', action='store_true')
    ap.add_argument('--allow-partial', action='store_true'); ap.add_argument('--report', default='integrate-report.txt')
    a = ap.parse_args()
    if a.apply:
        if not os.path.exists(GATE):
            sys.exit('✋ مرفوض: لم يُعتمد ترخيص توزيع أصوات Fasih بعد (لا يوجد tools/tts/v2/LICENSE_APPROVED.txt). استخدم --check أو --stage.')
    if os.path.abspath(a.key).startswith(ROOT):
        sys.exit('✋ مرفوض: المفتاح الخاص داخل المستودع. انقله خارجه.')

    corpus = {u['key']: u for u in json.load(open(CORPUS, encoding='utf-8'))}
    want = {k for k, u in corpus.items() if u.get('pack') != 'quran' and not u.get('quran')}
    tmp = tempfile.mkdtemp(prefix='kz-int-'); best = {}; log = []; bad = []
    try:
        dirs = sorted(d for d in glob.glob(os.path.join(a.artifacts, '*')) if os.path.isdir(d))
        for d in dirs:
            name = os.path.basename(d); rnd = round_of(name)
            reps = glob.glob(os.path.join(d, 'report-*.json'))
            enc, kb = os.path.join(d, 'audio.tgz.enc'), os.path.join(d, 'key.bin')
            if not reps or not os.path.exists(enc) or not os.path.exists(kb):
                log.append(f'{name}: لا تسجيلات معتمدة'); continue
            ok = {x['id'] for r in reps for x in json.load(open(r, encoding='utf-8')) if x.get('status') == 'approved_auto'}
            pw = run(['openssl', 'pkeyutl', '-decrypt', '-inkey', a.key, '-pkeyopt', 'rsa_padding_mode:oaep', '-in', kb]).stdout.decode()
            out = os.path.join(tmp, name); os.makedirs(out)
            run(['openssl', 'enc', '-d', '-aes-256-cbc', '-pbkdf2', '-iter', '200000', '-in', enc, '-out', os.path.join(out, 'a.tgz'), '-pass', 'pass:' + pw])
            run(['tar', 'xzf', os.path.join(out, 'a.tgz'), '-C', out]); os.remove(os.path.join(out, 'a.tgz'))
            for w in glob.glob(os.path.join(out, '*.wav')):
                k = os.path.basename(w)[:-4]
                if k not in ok: bad.append((k, name, 'غير معتمد في التقرير')); continue
                if k not in want: bad.append((k, name, 'النص تغيّر بعد التسجيل أو قرآن')); continue
                dur, lufs = probe(w); n = len(corpus[k]['text'])
                if dur < 0.3 or dur > max(4.0, n * 0.35): bad.append((k, name, f'مدة غير معقولة {dur:.1f}ث لنص {n} حرفًا')); continue
                if not (LUFS_MIN <= lufs <= LUFS_MAX): bad.append((k, name, f'علو {lufs:.1f} LUFS')); continue
                if k not in best or rnd >= best[k][0]: best[k] = (rnd, w)
        have = set(best); missing = sorted(want - have)
        per = {}
        for k in have: per[corpus[k].get('pack', 'common')] = per.get(corpus[k].get('pack', 'common'), 0) + 1
        lines = [f'نصوص مطلوبة (بلا قرآن): {len(want)}', f'تسجيلات صالحة: {len(have)} ({100 * len(have) / max(1, len(want)):.1f}%)',
                 f'مستبعدة: {len(bad)}', f'ناقصة: {len(missing)}', 'حسب القسم: ' + json.dumps(per, ensure_ascii=False)]
        lines += ['', 'المستبعدة:'] + [f'  {k} ({src}): {why}' for k, src, why in bad[:300]]
        lines += ['', 'أول الناقصة:'] + [f'  {k} [{corpus[k].get("pack")}] {corpus[k]["text"][:60]}' for k in missing[:200]]
        lines += [''] + log
        open(a.report, 'w', encoding='utf-8').write('\n'.join(lines)); print('\n'.join(lines[:5]))
        if a.check or not (a.stage or a.apply): return
        if a.apply and missing and not a.allow_partial:
            sys.exit(f'✋ التغطية غير كاملة ({len(missing)} ناقصة): الدمج الجزئي يخلط صوتين في التطبيق. أعد التشغيل بعد جولات الإعادة أو مرّر --allow-partial.')
        dest = NARR if a.apply else os.path.abspath(a.stage)
        if not a.apply and dest.startswith(ROOT): sys.exit('✋ مجلد المعاينة يجب أن يكون خارج المستودع.')
        mpath = os.path.join(NARR, 'manifest.json'); man = json.load(open(mpath, encoding='utf-8'))
        files = dict(man.get('files', {}))
        for k, (_, w) in sorted(best.items()):
            pack = corpus[k].get('pack') or 'common'; rel = f'narration/{pack}/{k}.mp3'
            os.makedirs(os.path.join(dest, pack), exist_ok=True); base = os.path.join(dest, pack, k)
            run(['ffmpeg', '-v', 'error', '-y', '-i', w, '-ac', '1', '-ar', '24000', '-c:a', 'libmp3lame', '-b:a', '64k', '-map_metadata', '-1', base + '.mp3'])
            run(['ffmpeg', '-v', 'error', '-y', '-i', base + '.mp3', '-c:a', 'libopus', '-b:a', '32k', '-vbr', 'on', '-application', 'audio', '-map_metadata', '-1', base + '.ogg'])
            files[k] = rel
        man['files'] = files; man['voices'] = {'narrator': 'xtts/fasih+20', 'siraj': 'xtts/fasih+20'}
        json.dump(man, open(os.path.join(dest, 'manifest.json'), 'w', encoding='utf-8'), ensure_ascii=False)
        print('كُتب', len(best), 'تسجيلًا إلى', dest)
    finally:
        shutil.rmtree(tmp, ignore_errors=True)   # لا يبقى أي صوت مفكوك التشفير في المجلد المؤقت


if __name__ == '__main__':
    main()
