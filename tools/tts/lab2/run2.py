"""مختبر المقارنة 2 (0.7.2): نفس النصوص بكل صوت، دون أي إبطاء أو ضغط إضافي، لمقارنة عادلة.
الاستخدام: python run2.py <voice> <out_dir>
الأصوات: chatterbox | chatterbox_app | chatterbox_v3 | silma | habibi_msa | fasih | piper
chatterbox_app = نفس الصوت الحالي مع معالجة التطبيق الحالية (إبطاء 0.83 + MP3 64 + Opus 32) لعزل أثر المعالجة."""
import json, os, sys, subprocess, time, urllib.request
VOICE, OUT = sys.argv[1], sys.argv[2]
HERE = os.path.dirname(os.path.abspath(__file__))
TEXTS = json.load(open(os.path.join(HERE, 'texts.json'), encoding='utf-8'))
os.makedirs(OUT, exist_ok=True)
SILMA_REF = 'https://raw.githubusercontent.com/SILMA-AI/silma-tts/main/src/silma_tts/infer/ref_audio_samples/ar.ref.24k.wav'
SILMA_REF_TEXT = 'ويدقق النظر في القرآن الكريم وسائر الكتب السماوية ويتبع مسالك الرسل العظام عليهم الصلاة والسلام.'
APP_CHAIN = ('adeclick,highpass=f=60,rubberband=tempo=0.83:transients=smooth:formant=preserved:pitchq=quality,'
             'afade=t=in:d=0.02,areverse,afade=t=in:d=0.04,areverse,adelay=60,apad=pad_dur=0.12,alimiter=limit=0.89')

def ffmpeg(*a): subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', *a], check=True)
def finish(wav, base):
    """تنظيف خفيف مشترك لكل الأصوات: قص الصمت وتوحيد الارتفاع، ثم MP3 عالي الجودة للاستماع العادل"""
    af = 'silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse,loudnorm=I=-17:TP=-1.5:LRA=11'
    ffmpeg('-i', wav, '-af', af, '-ar', '24000', '-ac', '1', base + '.wav')
    ffmpeg('-i', base + '.wav', '-b:a', '128k', base + '.mp3')

def get_ref():
    if not os.path.exists('ref.wav'): urllib.request.urlretrieve(SILMA_REF, 'ref.wav')
    return 'ref.wav'

def synth_fn():
    if VOICE.startswith('chatterbox'):
        import torch, inspect
        _load = torch.load; torch.load = lambda *a, **k: _load(*a, **{**k, 'map_location': 'cpu'})
        from chatterbox.mtl_tts import ChatterboxMultilingualTTS
        kw = {}
        if VOICE == 'chatterbox_v3' and 't3_model' in inspect.signature(ChatterboxMultilingualTTS.from_pretrained).parameters: kw['t3_model'] = 'v3'
        elif VOICE == 'chatterbox_v3': raise SystemExit('chatterbox v3 غير متاح في هذه النسخة')
        m = ChatterboxMultilingualTTS.from_pretrained(device='cpu', **kw)
        import torchaudio as ta
        return lambda t, w: ta.save(w, m.generate(t, language_id='ar', exaggeration=0.5, cfg_weight=0.5), m.sr)
    if VOICE == 'silma':
        from silma_tts.api import SilmaTTS
        m = SilmaTTS(); ref = get_ref()
        return lambda t, w: m.infer(ref_file=ref, ref_text=SILMA_REF_TEXT, gen_text=t, file_wave=w, seed=7)
    if VOICE == 'habibi_msa':
        from importlib.resources import files
        from cached_path import cached_path
        from omegaconf import OmegaConf
        from hydra.utils import get_class
        try: from habibi_tts.infer.utils_infer import load_model, load_vocoder, preprocess_ref_audio_text, infer_process
        except Exception: from f5_tts.infer.utils_infer import load_model, load_vocoder, preprocess_ref_audio_text, infer_process
        import soundfile as sf
        cfg = OmegaConf.load(str(files('f5_tts').joinpath('configs/F5TTS_v1_Base.yaml')))
        ck = str(cached_path('hf://SWivid/Habibi-TTS/Specialized/MSA/model_200000.safetensors')); vo = str(cached_path('hf://SWivid/Habibi-TTS/Specialized/MSA/vocab.txt'))
        ema = load_model(get_class(f'f5_tts.model.{cfg.model.backbone}'), cfg.model.arch, ck, mel_spec_type='vocos', vocab_file=vo, device='cpu')
        voc = load_vocoder(vocoder_name='vocos', device='cpu')
        ra, rt = preprocess_ref_audio_text(get_ref(), SILMA_REF_TEXT)
        def syn(t, w):
            wav, sr, _ = infer_process(ra, rt, t, ema, voc, mel_spec_type='vocos', device='cpu', nfe_step=32)
            sf.write(w, wav, sr)
        return syn
    if VOICE in ('fasih', 'fasih_speeds'):
        import torch
        from huggingface_hub import snapshot_download
        from TTS.tts.configs.xtts_config import XttsConfig
        from TTS.tts.models.xtts import Xtts
        import soundfile as sf
        p = snapshot_download('NightPrince/Fasih-TTS-V1')
        cfg = XttsConfig(); cfg.load_json(os.path.join(p, 'config.json'))
        m = Xtts.init_from_config(cfg); m.load_checkpoint(cfg, checkpoint_path=os.path.join(p, 'model.pth'), vocab_path=os.path.join(p, 'vocab.json'), use_deepspeed=False); m.eval()
        lat = torch.load(os.path.join(p, 'speaker_latents.pt'), map_location='cpu')
        g, s = (lat['gpt_cond_latent'], lat['speaker_embedding']) if isinstance(lat, dict) else lat
        def syn(t, w, speed=1.0):
            # السرعة من النموذج نفسه (speed في XTTS) لا تمطيط لاحق، فتبقى طبقة الصوت ووضوح النطق كما هي
            with torch.inference_mode(): o = m.inference(t, 'ar', g, s, temperature=0.65, repetition_penalty=2.0, speed=speed)
            sf.write(w, o['wav'], 24000)
        return syn
    if VOICE == 'piper':
        base = 'https://huggingface.co/rhasspy/piper-voices/resolve/main/ar/ar_JO/kareem/medium/'
        for f in ['ar_JO-kareem-medium.onnx', 'ar_JO-kareem-medium.onnx.json']:
            if not os.path.exists(f): urllib.request.urlretrieve(base + f, f)
        return lambda t, w: subprocess.run(['piper', '-m', 'ar_JO-kareem-medium.onnx', '-f', w], input=t.encode('utf-8'), check=True, capture_output=True)
    raise SystemExit('صوت غير معروف: ' + VOICE)

t0 = time.time(); syn = synth_fn(); load_s = round(time.time() - t0); res = []
if VOICE == 'fasih_speeds':  # عينات Fasih بالسرعة الطبيعية و+5% و+10% و+15%
    for sp in (1.0, 1.05, 1.10, 1.15):
        d = os.path.join(OUT, 's%d' % round(sp * 100)); os.makedirs(d, exist_ok=True)
        for x in TEXTS:
            raw = os.path.join(d, x['id'] + '.raw.wav'); base = os.path.join(d, x['id'])
            try: syn(x['text'], raw, sp); finish(raw, base); os.remove(raw); print('✓', sp, x['id'], flush=True)
            except Exception as e: print('✗', sp, x['id'], repr(e)[:300], flush=True)
    raise SystemExit(0)
for x in TEXTS:
    raw = os.path.join(OUT, x['id'] + '.raw.wav'); base = os.path.join(OUT, x['id'])
    try:
        t1 = time.time(); syn(x['text'], raw); gen_s = time.time() - t1
        finish(raw, base)
        if VOICE == 'chatterbox_app':  # ما يسمعه الطفل اليوم: معالجة التطبيق ثم Opus
            ffmpeg('-i', base + '.wav', '-af', APP_CHAIN, '-ar', '24000', '-ac', '1', '-b:a', '64k', base + '.app.mp3')
            ffmpeg('-i', base + '.app.mp3', '-c:a', 'libopus', '-b:a', '32k', '-vbr', 'on', base + '.app.ogg')
            ffmpeg('-i', base + '.app.ogg', '-b:a', '128k', base + '.mp3')
            ffmpeg('-i', base + '.app.ogg', '-ar', '24000', '-ac', '1', base + '.wav')
            for f in (base + '.app.mp3', base + '.app.ogg'): os.remove(f)
        os.remove(raw)
        res.append({'id': x['id'], 'ok': True, 'gen_s': round(gen_s, 1)}); print('✓', VOICE, x['id'], round(gen_s, 1), flush=True)
    except Exception as e:
        res.append({'id': x['id'], 'ok': False, 'err': repr(e)[:300]}); print('✗', VOICE, x['id'], repr(e)[:300], flush=True)
json.dump({'voice': VOICE, 'load_s': load_s, 'clips': res}, open(os.path.join(OUT, 'gen.json'), 'w'), ensure_ascii=False)
print('done', VOICE, sum(r['ok'] for r in res), '/', len(res))
