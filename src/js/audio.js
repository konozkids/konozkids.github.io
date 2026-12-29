/* كنوز — نظام الصوت: طابور قراءة منظم (Audio Queue)، راوٍ (ملفات مسجلة أو صوت الجهاز)، مؤثرات بقناة مستقلة مع خفض تلقائي، وعبارات سراج.
   مبادئ: صوت واحد فقط في كل لحظة؛ كل طلب جديد يلغي السابق؛ الانتقال بين الشاشات يوقف كل شيء؛ لا يبدأ عنصر قبل انتهاء الذي قبله. */
(function () {
  const AU = (K.audio = {});
  const S = () => (K.app && K.app.settings && K.app.settings()) || {};
  const vol = (k, d) => { const v = S()[k]; return typeof v === 'number' ? Math.max(0, Math.min(1, v)) : d; };
  AU.base = 'audio/';

  /* ---------- تطبيع النص العربي للنطق ---------- */
  const ORD = ['الأول', 'الثاني', 'الثالث', 'الرابع', 'الخامس', 'السادس', 'السابع', 'الثامن'];
  AU.ordinal = (i) => ORD[i] || String(i + 1);
  AU.clean = function (t) {
    return String(t == null ? '' : t)
      .replace(/ﷺ/g, ' صلى الله عليه وسلم ')
      .replace(/___/g, ' ... ')
      // الكسور والأعداد العشرية تُنطق بالعربية (0.7)
      .replace(/(^|[^\d/])1\/2(?![\d/])/g, '$1نصف').replace(/(^|[^\d/])1\/3(?![\d/])/g, '$1ثلث').replace(/(^|[^\d/])1\/4(?![\d/])/g, '$1ربع')
      .replace(/(^|[^\d/])2\/3(?![\d/])/g, '$1ثلثان').replace(/(^|[^\d/])3\/4(?![\d/])/g, '$1ثلاثة أرباع')
      .replace(/(\d+)\/(\d+)/g, '$1 من $2')
      .replace(/(\d)\.(\d)/g, '$1 فاصلة $2')
      .replace(/\s*←\s*/g, '، ')
      .replace(/(\d)\s*\+\s*(\d)/g, '$1 زائد $2').replace(/\s\+\s/g, ' زائد ')
      .replace(/\s*[−-]\s*(?=\d)/g, ' ناقص ').replace(/\s*×\s*/g, ' ضرب ').replace(/\s*÷\s*/g, ' تقسيم ')
      .replace(/\s*=\s*/g, ' يساوي ').replace(/\s*>\s*/g, ' أكبر من ').replace(/\s*<\s*/g, ' أصغر من ')
      .replace(/[\u{1F000}-\u{1FAFF}\u{1F1E6}-\u{1F1FF}☀-➿⬀-⯿️‍⃣]/gu, ' ')
      .replace(/﴿\d+﴾|[﴾﴿]/g, ' ')
      .replace(/\s+/g, ' ').replace(/\s+([؟?!.،:])/g, '$1').trim();
  };
  /* تقسيم النص إلى جمل قصيرة: توقف طبيعي، وتجنّب انقطاع الجمل الطويلة في Chrome */
  AU.sentences = function (t) {
    const parts = String(t).replace(/([.!؟?:؛])\s+/g, '$1\u0001').split('\u0001').map((s) => s.trim()).filter(Boolean);
    const out = [];
    parts.forEach((p) => { if (p.length < 170) out.push(p); else p.replace(/(،)\s+/g, '$1\u0001').split('\u0001').forEach((x) => x.trim() && out.push(x.trim())); });
    return out.length ? out : [String(t)];
  };
  /* بصمة ثابتة للنص: تُستخدم لربط الجملة بملف صوتي مسجّل مسبقًا (audio/narration/manifest.json) */
  AU.hash = function (t) {
    let h = 0x811c9dc5; const s = AU.clean(t);
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
    return ('0000000' + h.toString(16)).slice(-8);
  };
  /* مفتاح الملف المسجّل: الدور (راوٍ/سراج) + النص بعد التطبيع — نفس الدالة يستخدمها مولّد الصوت */
  AU.role = (it) => (it && it.voice === 'siraj' ? 'siraj' : 'narrator');
  AU.key = (role, t) => AU.hash(role + '|' + AU.clean(t));
  AU.manifest = {}; // {key: 'narration/<القسم>/<key>.mp3'} — يُملأ بعد توليد الملفات
  AU.hasRecorded = () => Object.keys(AU.manifest).length > 0;
  /* 0.7.1: صيغة Opus (.ogg) بنصف الحجم. تطبيق Android يحمل Opus فقط؛ الويب يحمل الصيغتين ويختار Opus إن دعمه المتصفح، وإلا MP3 */
  const OGG = (function () {
    if (typeof window === 'undefined') return false;
    if (window.KONOZ_AUDIO === 'ogg') return true; if (window.KONOZ_AUDIO === 'mp3') return false;
    try { const a = document.createElement('audio'); return !!(a.canPlayType && a.canPlayType('audio/ogg; codecs="opus"').replace('no', '')); } catch (e) { return false; }
  })();
  AU.ogg = OGG;
  AU.clipPath = (file, mp3) => (!mp3 && OGG && /^narration\//.test(file) ? file.replace(/\.mp3$/, '.ogg') : file);
  AU.quran = null; // {reciter, name, files:{'112001':'quran/<reciter>/112001.mp3'}}
  /* ---------- حماية القرآن: لا يُنطق أي نص قرآني آليًا أبدًا ----------
     الآيات تُعرف من بطاقات الدروس المعلَّمة quran:true. الآية الكاملة تُشغَّل بالتلاوة البشرية المرخّصة إن وُجدت،
     وأي جزء من آية (مثل «أكمل الآية») يُتخطّى صامتًا بدل نطقه آليًا. */
  const nq = (t) => String(t || '').replace(/[ؐ-ًؚ-ٰٟۖ-ۭـ]/g, '').replace(/[ٱأإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
    .replace(/[^ء-ي ]+/g, ' ').replace(/\s+/g, ' ').trim();
  let QI = null;
  function quranIndex() {
    if (QI) return QI; QI = { ayah: {}, streams: [] };
    ((K.content && K.content.lessons) || []).forEach((L) => (L.cards || []).forEach((c) => {
      if (!c.quran || !c.ayat || !c.t) return;
      const parts = String(c.t).split(/﴿[^﴾]*﴾/).map(nq).filter(Boolean);
      parts.forEach((p, i) => { QI.ayah[p] = String(c.ayat.s).padStart(3, '0') + String(c.ayat.from + i).padStart(3, '0'); });
      QI.streams.push(' ' + parts.join(' ') + ' ');
    }));
    const QT = K.quranText; // نص ركن القرآن (جزء عمّ) يدخل الحماية أيضًا
    if (QT && QT.surahs) Object.keys(QT.surahs).forEach((n) => { const parts = QT.surahs[n].ayat.map(nq);
      parts.forEach((p, i) => { if (!QI.ayah[p]) QI.ayah[p] = String(n).padStart(3, '0') + String(i + 1).padStart(3, '0'); }); QI.streams.push(' ' + parts.join(' ') + ' '); });
    return QI;
  }
  /* 0.7.2: مشغّل التلاوة المتواصل. كل ملف آية فيه وقفة القارئ الأصلية في أوله وآخره (نحو ثانية)، فلا نضيف انتظارًا برمجيًا.
     الآيات التالية تُحمَّل مسبقًا (fetch ← Blob) أثناء تشغيل الحالية، فتبدأ فورًا مع الإنترنت وبدونه (عبر ذاكرة عامل الخدمة).
     عنصر صوت واحد يُعاد استخدامه: أوثق على Safari في iPhone بعد أول لمسة. لا تغيير على سرعة التلاوة أو صوتها. */
  const QB = new Map(); // ملف ← وعد بعنوان Blob
  AU.qPreload = function (file) {
    if (!file || QB.has(file) || typeof fetch === 'undefined') return QB.get(file);
    const pr = fetch(AU.base + file).then((r) => (r.ok ? r.blob() : null)).then((b) => (b ? URL.createObjectURL(b) : null)).catch(() => null);
    QB.set(file, pr);
    if (QB.size > 8) { const k = QB.keys().next().value; const old = QB.get(k); QB.delete(k); old && old.then((u) => u && setTimeout(() => URL.revokeObjectURL(u), 60000)); }
    return pr;
  };
  let qEl = null;
  AU.qElement = () => { if (!qEl && typeof Audio !== 'undefined') { qEl = new Audio(); qEl.preload = 'auto'; } return qEl; };
  /* يشغّل ملف آية ويعيد وعدًا: true عند الانتهاء، false عند الإيقاف أو الفشل. next: ملفات تُحمَّل مسبقًا */
  AU.qPlay = function (file, next, isLive) {
    return new Promise((res) => {
      const el = AU.qElement(); if (!el || !file) return res(false);
      (next || []).forEach((f) => AU.qPreload(f));
      const go = (src) => {
        if (isLive && !isLive()) return res(false);
        el.onended = () => { el.onended = el.onerror = null; res(true); };
        el.onerror = () => { el.onended = el.onerror = null; res(true); };
        el.volume = vol('voiceVol', 1); el.playbackRate = 1; el.src = src;
        // 0.8: صمت طويل في بداية بعض ملفات الآيات (حتى 0.9 ث) كان يقطع التلاوة المتواصلة؛ نتخطى الزائد عن ربع ثانية دون تعديل الملف الأصلي
        const sk = AU.quran && AU.quran.lead && AU.quran.lead[file];
        if (sk) { const seek = () => { try { if (el.currentTime < sk) el.currentTime = sk; } catch (e) {} }; if (el.readyState >= 1) seek(); else el.addEventListener('loadedmetadata', seek, { once: true }); }
        const p = el.play(); if (p && p.catch) p.catch((e) => { if (e && e.name === 'AbortError') return; el.onended = el.onerror = null; res(false); });
      };
      const pending = QB.get(file);
      if (pending) pending.then((u) => go(u || AU.base + file)); else { go(AU.base + file); AU.qPreload(file); }
    });
  };
  AU.qStop = function () { if (qEl) { qEl.onended = qEl.onerror = null; try { qEl.pause(); } catch (e) {} } };
  AU.quranOf = function (t) {
    t = String(t || '');
    if ((t.match(/[ً-ْ]/g) || []).length < 2) return null; // النص القرآني في التطبيق مشكول دائمًا
    const I = quranIndex(); if (!I.streams.length) return null;
    const segs = t.split(/،?\s*ثم\s+/).map((x) => nq(x.replace(/\.\.\.|___/g, ' '))).filter(Boolean);
    const keys = segs.map((x) => I.ayah[x]);
    if (segs.length && keys.every(Boolean)) return { ayat: keys };
    const all = nq(t.replace(/\.\.\.|___|ثم/g, ' '));
    return all && I.streams.some((st) => st.indexOf(' ' + all + ' ') >= 0) ? { part: true } : null;
  };
  /* الأرقام والعمليات الحسابية تُقرأ كوحدات صغيرة (رقم، «زائد»، رقم...) حتى تُغطّى بملفات مسجّلة محدودة العدد */
  const OPW = { '+': 'زائد', '−': 'ناقص', '-': 'ناقص', '×': 'ضرب', '÷': 'تقسيم', '=': 'يساوي' };
  AU.mathUnits = function (t) {
    const out = [];
    String(t).split(/\s+/).forEach((w) => { if (OPW[w]) out.push(OPW[w]); else if (/^\d+$/.test(w)) out.push(w); else if (w === '؟') out.push('كم؟'); });
    return out;
  };
  AU.loadManifest = function () {
    try {
      const a = fetch(AU.base + 'narration/manifest.json', { cache: 'no-cache' }).then((r) => r.ok ? r.json() : {}).then((m) => { AU.manifest = (m && m.files) || m || {}; delete AU.manifest.files; }).catch(() => {});
      const b = fetch(AU.base + 'quran/manifest.json', { cache: 'no-cache' }).then((r) => r.ok ? r.json() : null).then((m) => { AU.quran = m; }).catch(() => {});
      return Promise.all([a, b]);
    } catch (e) { return Promise.resolve(); }
  };

  /* ---------- اختيار صوت الجهاز العربي الأفضل ---------- */
  const hasTTS = typeof window !== 'undefined' && 'speechSynthesis' in window;
  AU.canSpeak = () => hasTTS || Object.keys(AU.manifest).length > 0;
  AU.voices = function () {
    if (!hasTTS) return [];
    return speechSynthesis.getVoices().filter((v) => /^ar(-|_|$)/i.test(v.lang));
  };
  const score = (v) => (/neural|natural|premium|enhanced|online/i.test(v.name) ? 40 : 0) + (/google/i.test(v.name) ? 25 : 0) +
    (/majed|laila|hamed|zariyah|salma|shakir|tarik|hoda|naayf|maged/i.test(v.name) ? 15 : 0) + (/ar-SA/i.test(v.lang) ? 5 : 0) + (v.localService ? 2 : 0);
  AU.pickVoice = function () {
    const vs = AU.voices(); if (!vs.length) return null;
    const want = S().voiceName; const chosen = want && vs.find((v) => v.name === want);
    return chosen || vs.slice().sort((a, b) => score(b) - score(a))[0];
  };
  if (hasTTS) { speechSynthesis.getVoices(); speechSynthesis.onvoiceschanged = () => { AU._voicesReady = true; }; }

  /* ---------- المؤثرات الصوتية (Web Audio + ملفات أصلية) ---------- */
  const SFX = ['open', 'tap', 'select', 'correct', 'wrong', 'points', 'star', 'win', 'badge', 'chest', 'lesson', 'levelup', 'match', 'gamewin', 'daily', 'achieve'];
  const ALIAS = { ok: 'correct', no: 'wrong', coin: 'points' };
  let ctx = null, sfxGain = null; const buffers = {}; const loading = {};
  function ac() {
    if (ctx) return ctx;
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return null;
    ctx = new C(); sfxGain = ctx.createGain(); sfxGain.connect(ctx.destination); return ctx;
  }
  function load(name) {
    if (buffers[name] || loading[name] || !ac()) return loading[name];
    loading[name] = fetch(AU.base + 'sfx/' + name + '.mp3').then((r) => r.arrayBuffer())
      .then((b) => new Promise((res, rej) => ctx.decodeAudioData(b, res, rej))).then((buf) => { buffers[name] = buf; return buf; })
      .catch(() => { delete loading[name]; });
    return loading[name];
  }
  AU.preloadSfx = () => SFX.forEach(load);
  AU._sfxLoaded = () => Object.keys(buffers).length; // للاختبارات
  AU.unlock = function () { // iOS/Android: الصوت يُسمح بعد أول لمسة
    const c = ac(); if (c && c.state === 'suspended') c.resume();
    if (!AU._unlocked) { AU._unlocked = true; AU.preloadSfx(); if (hasTTS) { try { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); } catch (e) {} } }
  };
  AU.sfx = function (name) {
    name = ALIAS[name] || name;
    const st = S(); if (st.sound === false) return;
    const c = ac(); if (!c) return;
    if (c.state === 'suspended') c.resume();
    const go = (buf) => {
      if (!buf) return;
      const src = c.createBufferSource(); src.buffer = buf; const g = c.createGain();
      g.gain.value = vol('sfxVol', 0.7) * (AU.speaking ? 0.25 : 1); // خفض المؤثرات أثناء كلام الراوي
      src.connect(g); g.connect(sfxGain); src.start();
    };
    if (buffers[name]) go(buffers[name]); else { const p = load(name); if (p) p.then(go); }
  };
  function duck(on) { if (sfxGain && ctx) sfxGain.gain.setTargetAtTime(on ? 0.3 : 1, ctx.currentTime, 0.08); }

  /* ---------- الراوي: طابور منظم ---------- */
  let token = 0; let curItems = null, curIdx = 0, paused = false, clipEl = null, watchdog = null, gapT = null;
  AU.speaking = false;
  const listeners = new Set();
  AU.onState = (fn) => { listeners.add(fn); return () => listeners.delete(fn); };
  function emit() { const st = AU.state(); listeners.forEach((f) => { try { f(st); } catch (e) {} }); document.documentElement.classList.toggle('narrating', AU.speaking && !paused); }
  AU.state = () => ({ speaking: AU.speaking, paused: paused, idx: curIdx, total: curItems ? curItems.length : 0 });

  function clearHighlight(it) { if (it && it.el) { it.el.classList.remove('reading'); } }
  function stopCurrent() {
    clearTimeout(watchdog); clearTimeout(gapT);
    if (hasTTS) { try { speechSynthesis.cancel(); } catch (e) {} }
    if (clipEl) { const c = clipEl; clipEl = null; // نفصل المعالجات أولًا: تفريغ المصدر يطلق onerror، وكان يشغّل صوت الجهاز بنفس الجملة (صوت ثانٍ)
      try { c.onended = c.onerror = null; c.pause(); c.removeAttribute('src'); c.load(); } catch (e) {} }
  }
  /* يوقف أي صوت للراوي فورًا (عند الانتقال، أو عند بدء طابور جديد) */
  AU.stop = function () {
    token++; stopCurrent();
    if (AU._ext) { const f = AU._ext; AU._ext = null; try { f(); } catch (e) {} } // أي تلاوة تعمل خارج الطابور (ركن القرآن) تتوقف أيضًا: صوت واحد فقط في كل لحظة
    if (curItems) curItems.forEach(clearHighlight);
    curItems = null; curIdx = 0; paused = false; AU.speaking = false; duck(false); emit();
  };
  /* items: [{text, el?, pause?(ms بعد العنصر), voice?:'siraj'|'narrator', onStart?, onEnd?}] ; opts: {onDone, force} */
  AU.play = function (items, opts) {
    opts = opts || {};
    AU.stop();
    const st = S();
    if (st.tts === false && !opts.force) { if (opts.onDone) opts.onDone(false); return false; }
    // كل نص يُقسَّم إلى جمل؛ الجملة هي وحدة الصوت المسجّل (وهي نفسها وحدات المولّد)
    const exp = [];
    (items || []).forEach((x) => {
      if (!x) return;
      const units = x.units || AU.sentences(x.text);
      units.forEach((u, i) => { if (AU.clean(u)) exp.push(Object.assign({}, x, { text: u, units: null, pause: i === units.length - 1 ? x.pause : (x.pause === 0 ? 0 : 380) })); });
    });
    items = exp;
    if (!items.length) { if (opts.onDone) opts.onDone(true); return false; }
    const my = ++token; curItems = items; curIdx = 0; AU.speaking = true; duck(true); emit();
    const next = () => {
      if (my !== token) return;
      if (curIdx >= items.length) { AU.speaking = false; duck(false); curItems = null; emit(); if (opts.onDone) opts.onDone(true); return; }
      const it = items[curIdx];
      if (it.el) { it.el.classList.add('reading'); if (it.scroll !== false && it.el.scrollIntoView) try { it.el.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (e) {} }
      if (it.onStart) it.onStart();
      speakOne(it, my, () => {
        if (my !== token) return;
        clearHighlight(it); if (it.onEnd) it.onEnd();
        curIdx++;
        gapT = setTimeout(next, Math.round((it.pause != null ? it.pause : 350) * 1.3)); // مهلة أطول بين الجمل ليستوعب الطفل
      });
    };
    AU._resume = () => { if (my !== token) return; speakOne(items[curIdx], my, () => { if (my !== token) return; clearHighlight(items[curIdx]); curIdx++; gapT = setTimeout(next, items[curIdx - 1].pause != null ? items[curIdx - 1].pause : 350); }); };
    next();
    return true;
  };
  function speakOne(it, my, done) {
    let finished = false;
    const fin = () => { if (finished) return; finished = true; clearTimeout(watchdog); if (!paused) done(); };
    const text = AU.clean(it.text);
    const rate = Math.max(0.7, Math.min(1.3, vol('rate', 1) || 1));
    if (!/[\u0621-\u064A0-9]/.test(it.text || '')) { watchdog = setTimeout(fin, 150); return; } // نقاط أو رموز فقط: لا شيء يُقرأ
    const qr = AU.quranOf(it.text);
    if (qr) { // تلاوة بشرية فقط، أو صمت — لا صوت جهاز ولا صوت مولّد للقرآن
      const q = AU.quran, files = qr.ayat && q && q.files ? qr.ayat.map((k) => q.files[k]) : null;
      if (!files || !files.every(Boolean)) { watchdog = setTimeout(fin, 300); return; }
      let i = 0; const c = clipEl = AU.qElement();
      const nextAyah = () => {
        if (clipEl !== c || finished) return;
        if (i >= files.length) { clipEl = null; fin(); return; }
        const f = files[i++];
        AU.qPlay(f, files.slice(i, i + 2), () => clipEl === c && !finished).then((ok) => { if (ok) nextAyah(); else if (clipEl === c) { clipEl = null; fin(); } });
      };
      nextAyah(); return;
    }
    const key = AU.key(AU.role(it), it.text);
    if (AU._onUnit) AU._onUnit({ role: AU.role(it), text: AU.clean(it.text), key: key });
    const file = AU.manifest[key];
    if (!file && AU.hasRecorded() && S().deviceFallback === false) { watchdog = setTimeout(fin, 150); return; } // «الأصوات المسجّلة فقط»
    if (file) { // ملف مسجّل مسبقًا: أعلى جودة، ويعمل دون إنترنت بعد تحميله
      // التسجيلات مُبطّأة مسبقًا بجودة عالية؛ السرعة 1 تشغّلها كما هي بلا تمطيط لحظي (التمطيط يسبب تشويشًا ونتعات)
      const playClip = (mp3) => {
        const c = clipEl = new Audio(AU.base + AU.clipPath(file, mp3)); c.volume = vol('voiceVol', 1); c.preservesPitch = true;
        if (Math.abs(rate - 1) > 0.02) c.playbackRate = rate;
        // إن تعذّر Opus على الويب نجرب MP3، ثم صوت الجهاز
        let fell = false; const fallback = () => { if (clipEl !== c || fell) return; fell = true; clipEl = null; if (my !== token) return; if (!mp3 && OGG) playClip(true); else tts(text, it, rate, fin); };
        c.onended = () => { if (clipEl === c) { clipEl = null; fin(); } }; c.onerror = fallback;
        c.play().catch((e) => { if (e && e.name === 'AbortError') return; fallback(); });
      };
      // دون إنترنت: لا نطلب مقطعًا غير محفوظ (كان يظهر خطأ تحميل ثم صمت قصير)؛ نذهب مباشرة إلى البديل
      if (typeof navigator !== 'undefined' && navigator.onLine === false && typeof caches !== 'undefined') {
        const u1 = AU.base + AU.clipPath(file, false), u2 = OGG ? AU.base + AU.clipPath(file, true) : null;
        caches.match(u1, { ignoreSearch: true }).then((h1) => h1 ? 1 : u2 ? caches.match(u2, { ignoreSearch: true }).then((h2) => h2 ? 2 : 0) : 0).then((w) => {
          if (my !== token) return; if (w === 1) playClip(false); else if (w === 2) playClip(true); else if (S().deviceFallback === false) fin(); else tts(text, it, rate, fin);
        }).catch(() => playClip(false));
        return;
      }
      playClip(false);
      return;
    }
    tts(text, it, rate, fin);
  }
  function tts(text, it, rate, fin) {
    if (!hasTTS) { watchdog = setTimeout(fin, 400); return; }
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'ar-SA'; const v = AU.pickVoice(); if (v) { u.voice = v; u.lang = v.lang; }
    u.rate = rate * 0.85 * (it.voice === 'siraj' ? 1.02 : 1); u.pitch = it.voice === 'siraj' ? 1.25 : 1.05; u.volume = vol('voiceVol', 1);
    u.onend = fin; u.onerror = (e) => { if (e && e.error === 'interrupted') return; fin(); };
    // حارس: بعض المتصفحات (Safari) لا تطلق onend أحيانًا
    watchdog = setTimeout(fin, 2500 + (text.length * 110) / rate);
    try { speechSynthesis.speak(u); } catch (e) { fin(); }
  }
  AU.pause = function () {
    if (!AU.speaking || paused) return;
    paused = true; clearTimeout(watchdog); clearTimeout(gapT);
    if (clipEl) clipEl.pause(); else if (hasTTS) speechSynthesis.cancel(); // الإيقاف المؤقت الموحد: نعيد الجملة الحالية عند الاستكمال
    duck(false); emit();
  };
  AU.resume = function () {
    if (!paused || !curItems) return;
    paused = false; duck(true); emit();
    if (clipEl) { clipEl.play().catch(() => AU._resume()); } else AU._resume();
  };
  AU.toggle = function () { if (paused) AU.resume(); else if (AU.speaking) AU.pause(); };
  /* قراءة نص بسيط (يُقسّم إلى جمل) */
  AU.say = function (text, opts) {
    opts = opts || {};
    const items = AU.sentences(text).map((s) => ({ text: s, voice: opts.voice, pause: 300 }));
    return AU.play(items, opts);
  };

  /* ---------- شخصية سراج الصوتية ---------- */
  AU.phrases = {
    greet: ['مرحبًا يا بطل! هل أنت مستعد لمغامرة جديدة؟', 'أهلًا وسهلًا! اشتقت إليك، هيا نكتشف كنزًا جديدًا!', 'صباح المغامرات! كنوز كثيرة تنتظرك اليوم.', 'مرحبًا يا صديقي! أنا سراج، وأنا جاهز للرحلة. وأنت؟', 'هيا بنا! خريطة الكنز مفتوحة أمامنا.', 'يا أهلًا بالمستكشف الذكي! من أين نبدأ اليوم؟'],
    greetName: ['مرحبًا يا {name}! هل أنت مستعد لمغامرة جديدة؟', 'أهلًا يا {name}! هيا نكتشف كنزًا جديدًا!', 'يا {name}، كنوز اليوم تنتظرك!'],
    start: ['هيا نكتشف كنزًا جديدًا!', 'استعد، المغامرة تبدأ الآن!', 'هيا نتعلم شيئًا رائعًا!', 'افتح عينيك وأذنيك، سنكتشف سرًّا جديدًا!', 'لنبدأ رحلة اليوم!'],
    correct: ['أحسنت! إجابة رائعة!', 'ممتاز! أنت تتقدم بسرعة!', 'رائع! لقد تعلمت شيئًا جديدًا!', 'صحيح! أنت نجم!', 'برافو! إجابة ذكية!', 'هذا هو! عمل عظيم!', 'إجابة صحيحة، أنا فخور بك!', 'واو! عقلك يلمع مثل الكنز!', 'تمام! استمر هكذا!', 'رائع جدًا! جمعت كنزًا جديدًا!', 'أحسنت يا بطل!', 'صحيح مئة بالمئة!'],
    streak: ['ثلاث إجابات صحيحة متتالية! أنت لا تتوقف!', 'سلسلة رائعة! استمر يا بطل!', 'أنت في أفضل حالاتك اليوم!'],
    wrong: ['لا بأس، حاول مرة أخرى.', 'اقتربت من الإجابة الصحيحة!', 'محاولة جميلة! هيا نتعلمها معًا.', 'لا تقلق، كل الأبطال يخطئون ويتعلمون.', 'فكرة جيدة، لكن الإجابة الصحيحة مختلفة. استمع معي.', 'الخطأ خطوة نحو الصواب!', 'هيا نفهمها معًا، وستتذكرها في المرة القادمة.', 'لا بأس أبدًا، سنراجعها لاحقًا.'],
    tryAgain: ['هل تريد أن تجرب مجددًا؟', 'سنعود إلى هذا السؤال بعد قليل.', 'لنجرب مرة أخرى لاحقًا!'],
    badge: ['تهانينا! حصلت على وسام جديد!', 'واو! وسام لامع جديد في مجموعتك!', 'وسام جديد! أنت تستحقه!'],
    lessonDone: ['أنهيت الدرس! أنت رائع!', 'درس جديد في جعبتك! أحسنت!', 'أكملت المغامرة! سنراجع هذه الكنوز معًا لاحقًا.', 'برافو! تعلمت أشياء جديدة اليوم!'],
    dailyDone: ['لقد أنهيت مغامرة اليوم، أنا فخور بك!', 'مغامرة اليوم اكتملت! أنت بطل حقيقي!', 'أنهيت كل كنوز اليوم! أراك غدًا في مغامرة جديدة.'],
    levelUp: ['مبروك! وصلت إلى مستوى جديد!', 'ارتقيت مستوى! أنت تكبر وتتعلم كل يوم!', 'مستوى جديد! الكنوز الأكبر تنتظرك!'],
    gameWin: ['فزت! كان ذلك رائعًا!', 'أحسنت اللعب! عقلك سريع!', 'انتصار جميل! هل نلعب مرة أخرى؟'],
    contestWin: ['أنهيت المسابقة، أنت بطل!', 'نتيجة رائعة! أنا فخور بك!'],
    review: ['هيا نراجع كنوزنا القديمة حتى لا ننساها!', 'المراجعة تجعل المعلومة كنزًا محفوظًا!'],
    chest: ['افتح الصندوق! ماذا يوجد بداخله؟', 'كنز جديد لك!']
  };
  const recent = {};
  AU.phrase = function (cat, name) {
    let list = AU.phrases[cat] || []; if (!list.length) return '';
    if (name && !AU.hasRecorded() && AU.phrases[cat + 'Name'] && Math.random() < 0.5) { cat = cat + 'Name'; list = AU.phrases[cat]; }
    const r = recent[cat] || (recent[cat] = []);
    const pool = list.filter((p) => r.indexOf(p) < 0); const p = (pool.length ? pool : list)[Math.floor(Math.random() * (pool.length || list.length))];
    r.push(p); if (r.length > Math.min(4, list.length - 1)) r.shift();
    return name ? p.replace('{name}', name) : p.replace('{name}', '');
  };
  /* سراج يتكلم: تُستخدم الأسماء محليًا فقط (صوت الجهاز)، ولا تُرسل إلى أي خدمة */
  AU.siraj = function (cat, opts) {
    opts = opts || {}; const p = AU.phrase(cat, opts.name);
    if (!p) return '';
    if (opts.speak !== false) AU.play([{ text: p, voice: 'siraj', pause: 250 }].concat(opts.then || []), { onDone: opts.onDone });
    return p;
  };
})();
