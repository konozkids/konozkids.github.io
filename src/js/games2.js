/* ===== ألعاب كنوز الجديدة (games2): ثماني ألعاب تفاعلية =====
   اكتشف الاختلافات، البازل، خريطة العالم، أذن ذكية، جسم الإنسان، المتجر الصغير، مختبر العلوم، مغامرة الألغاز.
   كل لعبة شاشة K.app._S['g2_' + id]. البيانات والنصوص المنطوقة في src/content/games2.js، والأنماط في src/css/games2.css.
   كل الرسومات SVG أصلية مكتوبة هنا. السحب بـ Pointer Events مع بديل باللمس (المس ثم المس الهدف). */
(function () {
  const U = K.ui, AU = K.audio;
  const G2 = (K.g2 = {});
  const h = U.esc, $ = U.$, $$ = U.$$;
  G2.h = h; G2.$ = $; G2.$$ = $$;
  G2.C = () => K.content.games2;
  G2.rnd = (n) => Math.floor(Math.random() * n);
  G2.rint = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  G2.motion = () => { const s = (K.app && K.app.settings && K.app.settings()) || {}; return s.motion !== false && !(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); };
  G2.band = (p) => (p && [1, 2, 3].includes(p.band) ? p.band : p && p.age ? (p.age <= 7 ? 1 : p.age <= 10 ? 2 : 3) : 2);

  /* ---------- رسم ---------- */
  const OL = '#3b2a12';
  G2.OL = OL;
  const ST = 'stroke="' + OL + '" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
  const st = (w) => 'stroke="' + OL + '" stroke-width="' + (w || 3) + '" stroke-linejoin="round" stroke-linecap="round"';
  G2.st = st;
  G2.P = (d, f, x) => '<path d="' + d + '" fill="' + (f || 'none') + '" ' + (x != null && /stroke=/.test(x) ? x : ST + ' ' + (x || '')) + '/>';
  G2.R = (x, y, w, hh, rx, f, ex) => '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + hh + '" rx="' + (rx || 0) + '" fill="' + (f || 'none') + '" ' + (ex != null && /stroke=/.test(ex) ? ex : ST + ' ' + (ex || '')) + '/>';
  G2.Cc = (cx, cy, r, f, ex) => '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + (f || 'none') + '" ' + (ex != null && /stroke=/.test(ex) ? ex : ST + ' ' + (ex || '')) + '/>';
  G2.E = (cx, cy, rx, ry, f, ex) => '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" fill="' + (f || 'none') + '" ' + (ex != null && /stroke=/.test(ex) ? ex : ST + ' ' + (ex || '')) + '/>';
  G2.NS = 'stroke="none"';
  G2.starPts = (cx, cy, R, r, n) => { n = n || 5; const pts = []; for (let i = 0; i < n * 2; i++) { const a = -Math.PI / 2 + (i * Math.PI) / n, rr = i % 2 ? r : R; pts.push((cx + rr * Math.cos(a)).toFixed(1) + ',' + (cy + rr * Math.sin(a)).toFixed(1)); } return pts.join(' '); };
  G2.poly = (cx, cy, r, n, rot) => { const pts = []; for (let i = 0; i < n; i++) { const a = (rot == null ? -Math.PI / 2 : rot) + (i * 2 * Math.PI) / n; pts.push((cx + r * Math.cos(a)).toFixed(1) + ',' + (cy + r * Math.sin(a)).toFixed(1)); } return pts.join(' '); };
  /* معرّفات فريدة لكل نسخة من رسم يحوي تدرجات (حتى لا تتصادم النسخ المكررة) */
  let uid = 0;
  G2.uniq = (svg) => { const s = 'u' + (++uid); return svg.replace(/id="([\w-]+)"/g, 'id="$1' + s + '"').replace(/url\(#([\w-]+)\)/g, 'url(#$1' + s + ')'); };
  G2.svg = (vb, inner, cls, ex) => '<svg viewBox="' + vb + '" class="' + (cls || '') + '" ' + (ex || '') + ' xmlns="http://www.w3.org/2000/svg">' + inner + '</svg>';

  /* ---------- أيقونات مسطحة (64×64) تُستخدم في الأصوات والمتجر والمختبر ---------- */
  const { P, R, Cc, E, NS } = G2;
  const ICON = (G2.ICON = {
    cat: () => P('M47 46 Q62 40 55 28', 'none') + E(32, 45, 16, 12, '#f6a54a') + P('M20 20 L21 7 L30 15Z', '#f6a54a') + P('M44 20 L43 7 L34 15Z', '#f6a54a') + Cc(32, 26, 13, '#f6a54a') + Cc(27, 25, 2.2, OL, NS) + Cc(37, 25, 2.2, OL, NS) + P('M30 30 L34 30 L32 32.5Z', '#e86a6a', st(1.5)) + P('M18 30 L25 31 M18 34 L25 33 M46 30 L39 31 M46 34 L39 33', 'none', st(1.5)),
    sun: () => P('M32 4 L32 12 M32 52 L32 60 M4 32 L12 32 M52 32 L60 32 M12 12 L18 18 M46 46 L52 52 M12 52 L18 46 M46 18 L52 12', 'none', st(4).replace(OL, '#f59e0b')) + Cc(32, 32, 15, '#ffcf33') + Cc(27, 30, 2, OL, NS) + Cc(37, 30, 2, OL, NS) + P('M27 36 Q32 40 37 36', 'none', st(2)),
    moon: () => P('M38 8 A24 24 0 1 0 56 44 A19 19 0 1 1 38 8Z', '#ffe27a') + Cc(34, 38, 3, '#f5c842', NS) + Cc(26, 26, 2.5, '#f5c842', NS),
    apple: () => P('M32 21 Q33 12 37 7', 'none') + P('M32 21 C22 12 7 18 10 35 C12 51 24 59 32 55 C40 59 52 51 54 35 C57 18 42 12 32 21Z', '#ef4444') + P('M35 15 Q43 6 50 12 Q42 19 35 15Z', '#4ade80') + P('M18 28 Q19 22 24 20', 'none', 'stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".6"'),
    fish: () => P('M44 32 L58 21 L58 43Z', '#0ea5e9') + P('M8 32 Q27 13 47 32 Q27 51 8 32Z', '#38bdf8') + P('M27 22 Q31 32 27 42', 'none', st(2)) + Cc(18, 30, 2.6, OL, NS),
    tree: () => R(28, 38, 9, 20, 2, '#a16207') + Cc(21, 31, 11, '#22c55e') + Cc(43, 31, 11, '#22c55e') + Cc(32, 23, 15, '#4ade80'),
    house: () => R(14, 29, 36, 27, 2, '#fde68a') + P('M8 31 L32 9 L56 31Z', '#ef4444') + R(28, 40, 9, 16, 1, '#a16207') + R(17, 35, 8, 8, 1, '#7dd3fc'),
    car: () => P('M6 42 L9 31 L20 28 L26 19 L43 19 L51 28 L58 32 L58 42Z', '#f43f5e') + P('M28 22.5 L41 22.5 L46 28.5 L24 28.5Z', '#bae6fd', st(2)) + Cc(18, 44, 6.5, '#374151') + Cc(46, 44, 6.5, '#374151') + Cc(18, 44, 2, '#d1d5db', NS) + Cc(46, 44, 2, '#d1d5db', NS),
    ball: () => Cc(32, 32, 22, '#fff') + P('M32 10 A22 22 0 0 1 54 32 L32 32Z', '#ef4444', NS) + P('M32 54 A22 22 0 0 1 10 32 L32 32Z', '#3b82f6', NS) + P('M10 32 A22 22 0 0 1 32 10 L32 32Z', '#facc15', NS) + Cc(32, 32, 22, 'none') + Cc(32, 32, 4, '#fff', st(2)),
    bird: () => P('M22 48 L20 56 M30 49 L30 57', 'none', st(2.5)) + E(30, 37, 18, 13, '#60a5fa') + Cc(44, 25, 10, '#60a5fa') + P('M53 23 L61 26 L53 29Z', '#f59e0b', st(2)) + Cc(46, 23, 2.2, OL, NS) + P('M17 35 Q28 26 37 37 Q27 44 17 35Z', '#3b82f6', st(2.5)),
    star: () => '<polygon points="' + G2.starPts(32, 34, 26, 11) + '" fill="#facc15" ' + ST + '/>',
    flower: () => P('M32 36 L32 60', 'none', 'stroke="#16a34a" stroke-width="4" stroke-linecap="round"') + P('M32 52 Q22 42 16 48 Q24 56 32 52Z', '#4ade80', st(2)) + [0, 72, 144, 216, 288].map((a) => Cc((32 + 10 * Math.cos((a - 90) * Math.PI / 180)).toFixed(1), (24 + 10 * Math.sin((a - 90) * Math.PI / 180)).toFixed(1), 8, '#f472b6', st(2.5))).join('') + Cc(32, 24, 6, '#facc15', st(2.5)),
    book: () => P('M5 22 L5 54 Q19 48 32 54 Q45 48 59 54 L59 22', '#f59e0b') + P('M8 18 Q20 13 32 19 L32 51 Q20 45 8 49Z', '#fff') + P('M56 18 Q44 13 32 19 L32 51 Q44 45 56 49Z', '#fff') + P('M13 26 Q20 23 27 27 M13 33 Q20 30 27 34 M37 27 Q44 23 51 26 M37 34 Q44 30 51 33', 'none', st(1.5).replace(OL, '#94a3b8')),
    banana: () => P('M12 16 Q14 46 42 51 Q55 52 59 44 Q40 45 30 35 Q21 26 20 13Z', '#fde047') + P('M12 16 L11 11 L19 11 L20 13', '#a16207', st(2)) + P('M20 22 Q26 38 44 46', 'none', st(1.5).replace(OL, '#ca8a04')),
    key: () => R(28, 29, 28, 7, 2, '#fbbf24') + R(45, 35, 4, 9, 1, '#fbbf24', st(2.5)) + R(52, 35, 4, 7, 1, '#fbbf24', st(2.5)) + Cc(19, 32, 11, '#fbbf24') + Cc(19, 32, 4, '#fff7d6', st(2.5)),
    umbrella: () => P('M32 30 L32 52 Q32 58 26 58 Q21 58 21 53', 'none', st(4)) + P('M5 32 Q32 0 59 32 Q52 27 45.5 32 Q39 27 32 32 Q25 27 18.5 32 Q12 27 5 32Z', '#a855f7') + P('M32 6 L32 3', 'none', st(3)),
    milk: () => P('M18 22 L32 9 L46 22 L46 57 L18 57Z', '#fff') + P('M18 22 L46 22', 'none') + R(22, 31, 20, 17, 3, '#60a5fa', st(2)) + P('M27 42 Q32 34 37 42', 'none', 'stroke="#fff" stroke-width="3" stroke-linecap="round"'),
    bread: () => P('M8 34 Q8 17 32 17 Q56 17 56 34 Q56 39 52 39 L52 53 L12 53 L12 39 Q8 39 8 34Z', '#f4b860') + P('M22 24 L26 32 M32 22 L36 30 M42 24 L46 32', 'none', st(2).replace(OL, '#b7791f')),
    pencil: () => P('M14 50 L44 12 L52 18 L22 56Z', '#facc15') + P('M14 50 L22 56 L11 61Z', '#fde7c4') + P('M11 61 L13 57.5 L15.5 59.5Z', OL, NS) + P('M44 12 L48 7 L56 13 L52 18Z', '#f472b6'),
    juice: () => P('M38 30 L42 4 L48 4', 'none', st(3).replace(OL, '#ef4444')) + P('M19.5 26 L44.5 26 L42 56 L22 56Z', '#fb923c', NS) + P('M18 16 L46 16 L42 58 L22 58Z', 'rgba(255,255,255,.35)') + Cc(30, 40, 3, '#fde68a', NS),
    egg: () => E(32, 35, 16, 21, '#fff7ed') + E(26, 27, 4, 6, '#fff', NS),
    wood: () => R(7, 21, 50, 23, 4, '#d6a15c') + P('M12 29 Q24 26 36 29 T54 28 M12 37 Q26 34 40 37 T54 36', 'none', st(1.5).replace(OL, '#a16207')) + E(42, 32, 3, 2, 'none', st(1.5).replace(OL, '#a16207')),
    stone: () => P('M10 42 Q7 26 22 20 Q36 12 48 22 Q59 30 54 42 Q50 52 32 52 Q14 52 10 42Z', '#9ca3af') + P('M20 28 Q26 22 34 22', 'none', 'stroke="#e5e7eb" stroke-width="3" stroke-linecap="round"') + Cc(40, 40, 2, '#6b7280', NS) + Cc(24, 42, 1.6, '#6b7280', NS),
    nail: () => P('M29 18 L35 18 L35 50 L32 59 L29 50Z', '#cbd5e1') + R(15, 11, 34, 7, 3, '#94a3b8'),
    leaf: () => P('M10 54 Q8 18 54 10 Q50 48 10 54Z', '#4ade80') + P('M12 52 Q30 34 48 16 M24 40 L22 30 M32 32 L40 34', 'none', st(2)),
    ice: () => R(13, 15, 38, 38, 8, '#bfe9ff') + P('M20 24 Q20 20 25 20 M20 30 L20 27', 'none', 'stroke="#fff" stroke-width="3.5" stroke-linecap="round"') + P('M44 46 L46 40', 'none', 'stroke="#7cc4ea" stroke-width="2" stroke-linecap="round"'),
    marble: () => Cc(32, 32, 19, '#60a5fa') + P('M18 36 Q28 26 32 34 Q38 44 46 30', 'none', 'stroke="#1d4ed8" stroke-width="3" stroke-linecap="round" opacity=".7"') + Cc(25, 24, 5, '#fff', NS + ' opacity=".75"'),
    cork: () => P('M17 17 L47 17 L43 51 L21 51Z', '#c98b4b') + E(32, 17, 15, 4, '#dca26a') + Cc(26, 30, 1.6, '#8a5a2b', NS) + Cc(37, 36, 1.6, '#8a5a2b', NS) + Cc(30, 44, 1.6, '#8a5a2b', NS),
    eraser: () => P('M8 36 L28 16 L54 29 L34 49Z', '#f9a8d4') + P('M21 23 L47 36 L34 49 L8 36Z', '#60a5fa'),
    coin: () => Cc(32, 32, 21, '#fbbf24') + Cc(32, 32, 15, 'none', st(2).replace(OL, '#b45309')) + P('M28 26 L32 22 L32 42', 'none', st(3).replace(OL, '#b45309')),
    clip: () => P('M24 52 L24 17 Q24 9 32 9 Q40 9 40 17 L40 47 Q40 53 34 53 Q28 53 28 47 L28 21', 'none', 'stroke="#64748b" stroke-width="4" stroke-linecap="round" fill="none"'),
    needle: () => P('M12 54 L50 12', 'none', 'stroke="#64748b" stroke-width="4" stroke-linecap="round"') + E(47, 15, 3.5, 1.4, '#fff', 'stroke="#64748b" stroke-width="1.5" transform="rotate(-48 47 15)"'),
    screw: () => P('M28 18 L36 18 L36 48 L32 57 L28 48Z', '#cbd5e1') + P('M28 24 L36 27 M28 30 L36 33 M28 36 L36 39 M28 42 L36 45', 'none', st(1.5)) + R(19, 10, 26, 8, 3, '#94a3b8') + P('M28 14 L36 14', 'none', st(2)),
    can: () => R(18, 11, 28, 44, 6, '#d1d5db') + R(18, 23, 28, 18, 0, '#ef4444', st(2.5)) + E(32, 13, 12, 3, '#e5e7eb', st(2)),
    spoon: () => R(29, 28, 6, 29, 3, '#d6a15c') + E(32, 18, 11, 14, '#d6a15c') + E(32, 18, 6, 8, '#c08a48', NS),
    magnet: () => P('M14 14 L14 36 Q14 56 32 56 Q50 56 50 36 L50 14 L38 14 L38 36 Q38 44 32 44 Q26 44 26 36 L26 14Z', '#ef4444') + R(14, 6, 12, 9, 1, '#cbd5e1') + R(38, 6, 12, 9, 1, '#cbd5e1')
  });
  // 0.8: الصور ثلاثية الأبعاد لأيقونات الألعاب — تُستعمل فقط إذا اكتملت كلها، حتى لا تختلط الأنماط في الشاشة نفسها
  const I3E = { cat: '🐱', sun: '☀️', moon: '🌙', apple: '🍎', tree: '🌳', house: '🏠', car: '🚗', ball: '⚽', bird: '🐦', star: '⭐', flower: '🌸', book: '📖', banana: '🍌', key: '🔑', bread: '🍞', stone: '🪨', ice: '🧊', magnet: '🧲' };
  const i3 = (k) => (K.ART3 && K.ART3['g2-' + k]) || (I3E[k] && K.IMG3 && (K.IMG3[I3E[k]] || K.IMG3[I3E[k].replace(/\uFE0F/g, '')])) || '';
  let all3 = null;
  const use3 = () => (all3 == null ? (all3 = Object.keys(ICON).every((k) => i3(k))) : all3);
  G2.icon = (k, cls) => (use3() && i3(k) ? '<img class="g2-ico g2-i3 ' + (cls || '') + '" src="' + i3(k) + '" alt="" aria-hidden="true" draggable="false" decoding="async">'
    : G2.svg('0 0 64 64', ICON[k] ? ICON[k]() : '', 'g2-ico ' + (cls || ''), 'aria-hidden="true"'));

  /* ---------- الصوت ---------- */
  const st8 = () => (K.app && K.app.settings && K.app.settings()) || {};
  const norm = (items) => (items || []).map((x) => (typeof x === 'string' ? { text: x } : x)).filter((x) => x && x.text != null).map((x) => Object.assign({ pause: 250 }, x, { text: String(x.text) }));
  G2.speak = (items, opts) => AU.play(norm(items), Object.assign({ force: true }, opts || {}));
  G2.praise = () => ({ text: AU.phrase('correct'), voice: 'siraj' });
  G2.oops = () => ({ text: AU.phrase('wrong'), voice: 'siraj' });

  /* نغمات Web Audio مولّدة (للتمييز السمعي) — لا ملفات صوتية من الإنترنت */
  let ac = null;
  G2.ac = function () {
    if (!ac) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; ac = new C(); }
    if (ac.state === 'suspended') ac.resume();
    return ac;
  };
  G2.tone = function (freq, dur, at, type, vol) {
    const c = G2.ac(); if (!c) return 0; const t = c.currentTime + (at || 0);
    const o = c.createOscillator(), g = c.createGain(); o.type = type || 'sine'; o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || 0.35, t + 0.02);
    g.gain.setValueAtTime(vol || 0.35, t + Math.max(0.03, dur - 0.06)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + dur + 0.05); return dur;
  };
  G2.knock = function (at) { // طرقة خشبية قصيرة
    const c = G2.ac(); if (!c) return; const t = c.currentTime + (at || 0);
    const o = c.createOscillator(), g = c.createGain(); o.type = 'triangle';
    o.frequency.setValueAtTime(260, t); o.frequency.exponentialRampToValueAtTime(110, t + 0.12);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.7, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
    o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + 0.2);
  };

  /* ---------- السحب والإفلات (Pointer Events) ----------
     opts: { onDrop(src, x, y, targetEl) , onTap(src), onStart(src), ghost: true } */
  G2.drag = function (root, sel, opts) {
    root.addEventListener('pointerdown', (e) => {
      if (e.button > 0) return;
      const src = e.target.closest(sel); if (!src || !root.contains(src) || src.classList.contains('g2-locked') || src.disabled) return;
      e.preventDefault();
      const x0 = e.clientX, y0 = e.clientY, pid = e.pointerId; let moved = false, ghost = null, gx = 0, gy = 0;
      const move = (ev) => {
        if (ev.pointerId !== pid) return;
        const dx = ev.clientX - x0, dy = ev.clientY - y0;
        if (!moved && Math.hypot(dx, dy) > 7) {
          moved = true; const r = src.getBoundingClientRect(); gx = r.left; gy = r.top;
          ghost = src.cloneNode(true); ghost.classList.add('g2-ghost'); ghost.style.width = r.width + 'px'; ghost.style.height = r.height + 'px';
          ghost.style.left = gx + 'px'; ghost.style.top = gy + 'px'; document.body.appendChild(ghost); src.classList.add('g2-dragging');
          if (opts.onStart) opts.onStart(src);
        }
        if (moved) { ghost.style.transform = 'translate(' + dx + 'px,' + dy + 'px) scale(1.08)'; if (opts.onMove) opts.onMove(src, ev.clientX, ev.clientY); }
      };
      const up = (ev) => {
        if (ev.pointerId !== pid) return;
        window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up);
        if (moved) {
          ghost.style.display = 'none'; const t = ev.type === 'pointercancel' ? null : document.elementFromPoint(ev.clientX, ev.clientY);
          ghost.remove(); src.classList.remove('g2-dragging');
          if (opts.onDrop) opts.onDrop(src, ev.clientX, ev.clientY, t);
        } else if (ev.type !== 'pointercancel' && opts.onTap) opts.onTap(src);
      };
      window.addEventListener('pointermove', move); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
    });
  };
  /* نقطة شاشة ← إحداثيات SVG */
  G2.svgPt = function (svg, x, y) { const m = svg.getScreenCTM(); if (!m) return { x: 0, y: 0 }; const p = new DOMPoint(x, y).matrixTransform(m.inverse()); return { x: p.x, y: p.y }; };

  /* ---------- إطار الشاشة: زر رجوع، عنوان، 🔊، تقدم، ونتيجة بالنجوم ---------- */
  const G3I = K.G3I = { spot: 'diff', sounds: 'ear', logic: 'riddle', puzzle: 'puzzle', worldmap: 'worldmap', shop: 'shop', lab: 'lab', body: 'quiz' }; // 0.8: أيقونة اللعبة ثلاثية الأبعاد في الشريط
  G2.frame = function (el, id, prm) {
    const A = K.app, p = A.store.active(), meta = G2.C().meta[id], reg = (K.games2 || []).find((g) => g.id === id) || {};
    const top = document.getElementById('top'), tabs = document.getElementById('tabs');
    if (top) top.style.display = 'none'; if (tabs) tabs.style.display = 'none';
    el.innerHTML = '<div class="g2 g2--' + id + '"><div class="g2-top"><button class="btn back g2-back" aria-label="رجوع">→ رجوع</button>' +
      '<b class="g2-title"><span class="g2-ti">' + (G3I[id] && K.ART3 && K.ART3['game-' + G3I[id]] ? '<img class="g2-ti3" src="' + K.ART3['game-' + G3I[id]] + '" alt="" decoding="async">' : (reg.icon || '')) + '</span>' + h(meta.t) + '</b><span class="g2-prog"></span>' +
      '<button class="g2-say" aria-label="استمع إلى التعليمات">🔊</button></div><div class="g2-body"></div></div>';
    const root = $('.g2', el), body = $('.g2-body', el);
    const ctx = { el: el, root: root, body: body, p: p, band: G2.band(p), id: id, prm: prm || {}, meta: meta, cur: [meta.intro], t0: Date.now() };
    ctx.alive = () => root.isConnected;
    ctx.later = (fn, ms) => setTimeout(() => { if (root.isConnected) fn(); }, ms);
    ctx.prog = (t) => { $('.g2-prog', root).textContent = t || ''; };
    ctx.setSay = (items) => { ctx.cur = items; };
    ctx.say = (items, opts) => { if (items) ctx.cur = items; return G2.speak(ctx.cur, opts); };
    ctx.auto = (items, opts) => { if (items) ctx.cur = items; const s = st8(); if (s.tts === false || s.autoRead === false) { if (opts && opts.onDone) opts.onDone(false); return false; } return G2.speak(ctx.cur, opts); };
    $('.g2-back', root).onclick = () => { AU.stop(); A.back(); };
    $('.g2-say', root).onclick = (e) => { e.stopPropagation(); ctx.say(); };
    ctx.result = function (stars, line, again) {
      AU.stop(); const now = Date.now(); const pts = K.rewards.award(p, 'g2:' + id + ':' + K.dayKey(now), 15, now);
      p.g2 = p.g2 || {}; const best = p.g2[id] || 0; if (stars > best) p.g2[id] = stars; A.store.save();
      ctx.prog('');
      body.innerHTML = '<div class="g2-result">' + U.mascot(stars >= 2 ? 'happy' : 'wow', 110) +
        '<div class="g2-stars">' + [1, 2, 3].map((i) => '<span class="' + (i <= stars ? 'on' : '') + '">★</span>').join('') + '</div>' +
        '<h2>' + h(stars >= 3 ? 'ممتاز!' : stars === 2 ? 'أحسنت!' : 'محاولة جميلة!') + '</h2>' + (line ? '<p>' + line + '</p>' : '') +
        (pts ? '<div class="reward-box">+' + pts + ' ⭐</div>' : '<p class="muted small">مكافأة اللعبة مرة كل يوم، والعب كما تشاء!</p>') +
        '<div class="row"><button class="btn primary" data-a="again">🔁 العب مرة أخرى</button><button class="btn ghost" data-a="out">رجوع</button></div></div>';
      $('[data-a=again]', body).onclick = again || (() => A.go('g2_' + id, prm || {}, true));
      $('[data-a=out]', body).onclick = () => A.back();
      U.sfx(stars >= 2 ? 'gamewin' : 'win'); if (stars >= 2) U.confetti();
      ctx.cur = [{ text: AU.phrase('gameWin'), voice: 'siraj' }]; ctx.auto();
    };
    return ctx;
  };
  /* النجوم من عدد الأخطاء */
  G2.stars = (mist, ok2, ok1) => (mist <= ok2 ? 3 : mist <= ok1 ? 2 : 1);
  G2.flash = function (node, cls, ms) { if (!node) return; node.classList.remove(cls); void node.getBoundingClientRect(); node.classList.add(cls); setTimeout(() => node.classList.remove(cls), ms || 600); };
})();
/* ---------- 1) اكتشف الاختلافات ---------- */
(function () {
  const G2 = K.g2, U = K.ui, h = G2.h, $ = G2.$, $$ = G2.$$;
  const { P, R, Cc, E, NS, st, OL } = G2;
  const W = 320, H = 220;
  // عنصر قابل للتغيير: [المعرّف، x، y، نصف قطر اللمس، التغييرات المسموحة (c لون، h إخفاء، s شكل)، دالة الرسم(الحالة)]
  const I = (id, x, y, r, ks, f) => ({ id, x, y, r, ks, f });
  const flowerAt = (x, y, col, s) => P('M' + x + ' ' + y + ' L' + x + ' ' + (y + 16), 'none', 'stroke="#16a34a" stroke-width="3"') + (s === 's' ? '<polygon points="' + G2.starPts(x, y, 8, 4) + '" fill="' + col + '" ' + st(2) + '/>' : [0, 90, 180, 270].map((a) => Cc(x + 5 * Math.cos(a * Math.PI / 180), y + 5 * Math.sin(a * Math.PI / 180), 4.5, col, st(2))).join('') + Cc(x, y, 3, '#facc15', st(1.5)));
  const SCENES = {
    room: {
      bg: R(0, 0, W, 150, 0, '#fde8c8', NS) + R(0, 150, W, 70, 0, '#e7b97a', NS) + P('M0 150 L320 150', 'none', st(3)) + P('M0 175 L320 175 M0 200 L320 200', 'none', 'stroke="#d39f5c" stroke-width="2"') +
        R(170, 118, 60, 32, 3, '#c2853f') + P('M176 150 L176 178 M224 150 L224 178', 'none', st(4)),
      items: [
        I('win', 60, 60, 30, 'c', (s) => R(30, 30, 60, 58, 4, s === 'c' ? '#1e3a8a' : '#bfe6ff') + P('M60 30 L60 88 M30 59 L90 59', 'none', st(3))),
        I('sun', 46, 46, 10, 'h', () => Cc(46, 46, 8, '#ffcf33', st(2))),
        I('clock', 150, 42, 16, 'cs', (s) => Cc(150, 42, 15, s === 'c' ? '#fca5a5' : '#fff') + P(s === 's' ? 'M150 42 L150 32 M150 42 L158 46' : 'M150 42 L150 31 M150 42 L141 42', 'none', st(2.5))),
        I('bed', 270, 168, 40, 'c', (s) => R(228, 150, 88, 36, 6, s === 'c' ? '#f472b6' : '#60a5fa') + R(226, 128, 10, 62, 3, '#a16207') + P('M236 162 L316 162', 'none', 'stroke="#fff" stroke-width="3" opacity=".6"')),
        I('pillow', 252, 144, 13, 'hc', (s) => R(240, 136, 26, 14, 6, s === 'c' ? '#fde047' : '#fff')),
        I('lamp', 200, 98, 16, 'ch', (s) => P('M200 104 L200 118', 'none', st(3)) + P('M188 104 L212 104 L206 86 L194 86Z', s === 'c' ? '#4ade80' : '#fb923c')),
        I('rug', 110, 192, 26, 'c', (s) => E(110, 192, 42, 13, s === 'c' ? '#a78bfa' : '#f87171') + E(110, 192, 30, 8, 'none', 'stroke="#fff" stroke-width="2" opacity=".7"')),
        I('frame', 250, 58, 22, 's', (s) => R(228, 38, 44, 38, 3, '#fff') + (s === 's' ? Cc(250, 57, 9, '#f472b6', st(2)) : P('M232 72 L245 52 L255 64 L260 58 L268 72Z', '#22c55e', st(2)))),
        I('ball', 40, 190, 13, 'ch', (s) => Cc(40, 190, 12, s === 'c' ? '#22c55e' : '#ef4444') + P('M28 190 Q40 182 52 190', 'none', 'stroke="#fff" stroke-width="3"')),
        I('book', 186, 112, 10, 'hc', (s) => R(178, 106, 18, 12, 2, s === 'c' ? '#facc15' : '#6366f1', st(2))),
        I('plant', 298, 112, 15, 'hs', (s) => R(290, 108, 16, 14, 3, '#f97316', st(2)) + (s === 's' ? Cc(298, 98, 9, '#22c55e', st(2)) : P('M298 108 Q290 90 296 84 Q300 96 298 108 Q306 92 312 94 Q306 104 298 108', '#22c55e', st(2)))),
        I('cat', 150, 186, 15, 'hc', (s) => E(150, 192, 13, 8, s === 'c' ? '#9ca3af' : '#f6a54a', st(2)) + Cc(140, 183, 7, s === 'c' ? '#9ca3af' : '#f6a54a', st(2)) + P('M135 178 L136 172 L140 176 M145 178 L144 172 L141 176', 'none', st(1.5)))
      ]
    },
    garden: {
      bg: R(0, 0, W, 140, 0, '#bfe6ff', NS) + R(0, 140, W, 80, 0, '#86efac', NS) + P('M0 140 Q80 130 160 140 T320 138', 'none', 'stroke="#22c55e" stroke-width="3"') +
        P('M0 120 Q40 100 80 120 Q130 96 180 120 L180 140 L0 140Z', '#a7f3d0', NS) + R(0, 128, W, 12, 0, '#d6a15c', NS) + P('M10 128 L10 116 M30 128 L30 116 M50 128 L50 116 M70 128 L70 116 M90 128 L90 116 M250 128 L250 116 M270 128 L270 116 M290 128 L290 116 M310 128 L310 116', 'none', 'stroke="#b7791f" stroke-width="4"'),
      items: [
        I('sun', 280, 36, 20, 'c', (s) => Cc(280, 36, 18, s === 'c' ? '#fb923c' : '#ffcf33')),
        I('cloud', 90, 40, 22, 'hs', (s) => s === 's' ? E(90, 40, 26, 12, '#fff', st(2)) : P('M68 48 Q62 34 76 32 Q80 20 94 24 Q106 18 110 32 Q120 34 116 48Z', '#fff', st(2))),
        I('tree', 220, 100, 30, 'c', (s) => R(214, 100, 12, 44, 3, '#a16207') + Cc(220, 82, 28, s === 'c' ? '#f59e0b' : '#22c55e') + Cc(210, 76, 4, '#ef4444', NS) + Cc(232, 90, 4, '#ef4444', NS)),
        I('apple', 220, 102, 8, 'h', () => Cc(220, 100, 5, '#ef4444', st(2))),
        I('f1', 40, 170, 12, 'cs', (s) => flowerAt(40, 166, s === 'c' ? '#60a5fa' : '#f472b6', s)),
        I('f2', 76, 182, 12, 'ch', (s) => flowerAt(76, 178, s === 'c' ? '#f472b6' : '#facc15', s)),
        I('f3', 112, 168, 12, 'hc', (s) => flowerAt(112, 164, s === 'c' ? '#fb923c' : '#a78bfa', s)),
        I('bfly', 150, 80, 13, 'ch', (s) => { const c = s === 'c' ? '#60a5fa' : '#f472b6'; return P('M150 74 L150 88', 'none', st(2)) + E(143, 78, 7, 6, c, st(2)) + E(157, 78, 7, 6, c, st(2)) + E(144, 87, 5, 4, c, st(2)) + E(156, 87, 5, 4, c, st(2)); }),
        I('bench', 270, 176, 30, 'c', (s) => R(242, 166, 58, 8, 2, s === 'c' ? '#60a5fa' : '#b45309') + R(242, 178, 58, 6, 2, s === 'c' ? '#60a5fa' : '#b45309') + P('M248 184 L248 198 M294 184 L294 198', 'none', st(4))),
        I('bird', 40, 60, 12, 'hc', (s) => P('M30 60 Q35 52 40 60 Q45 52 50 60', 'none', st(3).replace(OL, s === 'c' ? '#dc2626' : OL))),
        I('pond', 175, 192, 26, 'sc', (s) => E(175, 194, s === 's' ? 22 : 34, 12, s === 'c' ? '#a5b4fc' : '#38bdf8') + E(170, 192, 8, 3, '#e0f2fe', NS)),
        I('snail', 136, 204, 10, 'hc', (s) => E(136, 208, 10, 4, '#fde68a', st(1.5)) + Cc(138, 202, 6, s === 'c' ? '#a78bfa' : '#d97706', st(2))),
        I('ladybug', 300, 150, 9, 'h', () => Cc(300, 150, 6, '#ef4444', st(2)) + P('M300 144 L300 156', 'none', st(1.5)))
      ]
    },
    market: {
      bg: R(0, 0, W, 120, 0, '#fef3c7', NS) + R(0, 120, W, 100, 0, '#e5d3b3', NS) + P('M0 160 L320 160 M0 195 L320 195', 'none', 'stroke="#cbb58e" stroke-width="2"') +
        R(14, 70, 140, 60, 4, '#d6a15c') + R(166, 70, 140, 60, 4, '#d6a15c') + P('M20 130 L20 168 M148 130 L148 168 M172 130 L172 168 M300 130 L300 168', 'none', st(4)),
      items: [
        I('aw1', 84, 40, 34, 'c', (s) => { const c = s === 'c' ? '#3b82f6' : '#ef4444'; return P('M8 20 L160 20 L160 50 L8 50Z', '#fff') + [0, 1, 2, 3].map((i) => R(8 + i * 38, 20, 19, 30, 0, c, NS)).join('') + P('M8 20 L160 20 L160 50 L8 50Z', 'none') + P('M8 50 Q17 60 27 50 Q36 60 46 50 Q55 60 65 50 Q74 60 84 50 Q93 60 103 50 Q112 60 122 50 Q131 60 141 50 Q150 60 160 50', '#fff'); }),
        I('aw2', 236, 40, 34, 'c', (s) => { const c = s === 'c' ? '#a855f7' : '#22c55e'; return P('M160 20 L312 20 L312 50 L160 50Z', '#fff') + [0, 1, 2, 3].map((i) => R(160 + i * 38, 20, 19, 30, 0, c, NS)).join('') + P('M160 20 L312 20 L312 50 L160 50Z', 'none') + P('M160 50 Q169 60 179 50 Q188 60 198 50 Q207 60 217 50 Q226 60 236 50 Q245 60 255 50 Q264 60 274 50 Q283 60 293 50 Q302 60 312 50', '#fff'); }),
        I('apples', 46, 96, 18, 'ch', (s) => [[34, 98], [48, 98], [41, 88], [58, 96]].map((q) => Cc(q[0], q[1], 7, s === 'c' ? '#22c55e' : '#ef4444', st(2))).join('')),
        I('bananas', 100, 94, 18, 'hs', (s) => s === 's' ? [[92, 96], [104, 96], [98, 86]].map((q) => Cc(q[0], q[1], 7, '#fb923c', st(2))).join('') : P('M86 86 Q90 104 112 104 Q118 100 116 98 Q100 98 94 84Z', '#fde047', st(2)) + P('M92 84 Q96 100 116 92', 'none', st(2))),
        I('melon', 214, 98, 18, 'cs', (s) => s === 's' ? E(214, 98, 18, 12, '#16a34a', st(2.5)) : P('M196 94 A18 18 0 0 0 232 94Z', s === 'c' ? '#fde047' : '#ef4444', st(2.5)) + P('M196 94 L232 94', 'none', 'stroke="#16a34a" stroke-width="4"') + Cc(208, 100, 1.5, OL, NS) + Cc(220, 100, 1.5, OL, NS)),
        I('grapes', 272, 96, 16, 'ch', (s) => [[266, 88], [276, 88], [271, 96], [281, 96], [261, 96], [271, 104], [276, 111]].map((q) => Cc(q[0], q[1], 5, s === 'c' ? '#84cc16' : '#8b5cf6', st(1.5))).join('')),
        I('basket', 90, 186, 22, 'c', (s) => P('M66 176 L114 176 L108 202 L72 202Z', s === 'c' ? '#60a5fa' : '#d97706') + P('M70 176 Q90 150 110 176', 'none', st(3)) + P('M72 186 L110 186 M74 194 L106 194', 'none', st(1.5))),
        I('sign', 160, 84, 16, 's', (s) => R(146, 72, 28, 22, 3, '#fff') + (s === 's' ? Cc(160, 83, 6, '#ef4444', st(2)) : P('M153 83 L158 88 L167 77', 'none', st(3).replace(OL, '#16a34a')))),
        I('cat', 250, 190, 16, 'hc', (s) => { const c = s === 'c' ? '#374151' : '#f6a54a'; return E(250, 196, 15, 9, c, st(2)) + Cc(238, 186, 8, c, st(2)) + P('M232 181 L233 174 L237 178 M243 181 L242 174 L239 178', 'none', st(1.5)) + P('M265 196 Q276 190 272 180', 'none', st(2)); }),
        I('bag', 190, 190, 14, 'ch', (s) => R(180, 184, 20, 18, 3, s === 'c' ? '#f472b6' : '#facc15', st(2)) + P('M185 184 Q190 174 195 184', 'none', st(2))),
        I('lamp', 160, 20, 12, 'h', () => P('M160 0 L160 10', 'none', st(2)) + P('M152 10 L168 10 L164 22 L156 22Z', '#fbbf24', st(2))),
        I('jar', 130, 104, 11, 'hc', (s) => R(122, 96, 16, 20, 4, s === 'c' ? '#f97316' : '#fbbf24', st(2)) + R(121, 92, 18, 5, 2, '#a16207', st(1.5)))
      ]
    },
    beach: {
      bg: R(0, 0, W, 100, 0, '#bae6fd', NS) + R(0, 100, W, 50, 0, '#38bdf8', NS) + P('M0 108 Q20 102 40 108 T80 108 T120 108 T160 108 T200 108 T240 108 T280 108 T320 108', 'none', 'stroke="#e0f2fe" stroke-width="3"') +
        P('M0 150 Q80 138 160 148 T320 144 L320 220 L0 220Z', '#fde68a', NS) + P('M0 150 Q80 138 160 148 T320 144', 'none', st(3)),
      items: [
        I('sun', 46, 36, 20, 'c', (s) => Cc(46, 36, 18, s === 'c' ? '#fb7185' : '#ffcf33')),
        I('boat', 210, 96, 26, 'cs', (s) => P('M186 100 L234 100 L226 112 L194 112Z', s === 'c' ? '#22c55e' : '#ef4444') + P('M210 100 L210 66', 'none', st(2.5)) + (s === 's' ? P('M210 68 L190 96 L210 96Z', '#fff', st(2)) : P('M212 68 L232 96 L212 96Z', '#fff', st(2)))),
        I('gull', 130, 40, 12, 'h', () => P('M118 42 Q124 34 130 42 Q136 34 142 42', 'none', st(3))),
        I('cloud', 270, 32, 22, 'h', () => P('M248 40 Q242 26 256 24 Q260 12 274 16 Q286 10 290 24 Q300 26 296 40Z', '#fff', st(2))),
        I('umb', 80, 150, 32, 'c', (s) => P('M80 140 L84 200', 'none', st(3)) + P('M44 146 Q80 100 118 146Z', s === 'c' ? '#22c55e' : '#f43f5e') + P('M70 116 Q76 130 70 146 M92 116 Q88 130 94 146', 'none', st(2))),
        I('ball', 150, 186, 13, 'ch', (s) => Cc(150, 186, 12, '#fff') + P('M150 174 A12 12 0 0 1 162 186 L150 186Z', s === 'c' ? '#22c55e' : '#3b82f6', NS) + P('M150 198 A12 12 0 0 1 138 186 L150 186Z', '#ef4444', NS) + Cc(150, 186, 12, 'none')),
        I('castle', 230, 176, 26, 'sc', (s) => { const c = s === 'c' ? '#fca5a5' : '#f59e0b'; return R(210, 168, 40, 26, 2, c) + R(206, 156, 12, 16, 1, c) + R(242, 156, 12, 16, 1, c) + (s === 's' ? R(224, 148, 12, 20, 1, c) : P('M224 168 L230 150 L236 168Z', c)); }),
        I('flag', 230, 140, 10, 'hc', (s) => P('M230 150 L230 134', 'none', st(2)) + P('M230 134 L240 138 L230 142Z', s === 'c' ? '#3b82f6' : '#ef4444', st(1.5))),
        I('shell', 40, 196, 11, 'hc', (s) => P('M30 200 Q40 182 50 200Z', s === 'c' ? '#a78bfa' : '#fda4af', st(2)) + P('M40 199 L40 188 M35 199 L38 190 M45 199 L42 190', 'none', st(1.2))),
        I('star', 290, 200, 11, 'hc', (s) => '<polygon points="' + G2.starPts(290, 200, 10, 4.5) + '" fill="' + (s === 'c' ? '#60a5fa' : '#fb923c') + '" ' + st(2) + '/>'),
        I('bucket', 186, 196, 12, 'c', (s) => P('M178 190 L194 190 L191 206 L181 206Z', s === 'c' ? '#facc15' : '#3b82f6', st(2)) + P('M178 190 Q186 180 194 190', 'none', st(1.5))),
        I('fish', 60, 126, 12, 'hc', (s) => P('M50 126 Q58 118 68 126 Q58 134 50 126Z', s === 'c' ? '#f472b6' : '#fb923c', st(2)) + P('M68 126 L74 121 L74 131Z', s === 'c' ? '#f472b6' : '#fb923c', st(2)))
      ]
    },
    classroom: {
      bg: R(0, 0, W, 150, 0, '#e0f2fe', NS) + R(0, 150, W, 70, 0, '#cbd5e1', NS) + P('M0 150 L320 150', 'none', st(3)) + P('M0 185 L320 185', 'none', 'stroke="#b6c2d1" stroke-width="2"'),
      items: [
        I('board', 120, 60, 44, 'c', (s) => R(50, 22, 140, 80, 4, s === 'c' ? '#1e3a8a' : '#166534') + R(46, 18, 148, 88, 6, 'none', st(4).replace(OL, '#a16207'))),
        I('abc', 92, 54, 16, 's', (s) => '<text x="92" y="62" font-size="22" font-weight="800" fill="#fff" text-anchor="middle" font-family="sans-serif">' + (s === 's' ? '3+2' : '1+2') + '</text>'),
        I('sun', 150, 60, 12, 'h', () => Cc(150, 58, 9, 'none', 'stroke="#fde047" stroke-width="3"') + P('M150 44 L150 40 M164 58 L168 58 M136 58 L132 58', 'none', 'stroke="#fde047" stroke-width="3"')),
        I('clock', 250, 34, 16, 'cs', (s) => Cc(250, 34, 15, s === 'c' ? '#fde047' : '#fff') + P(s === 's' ? 'M250 34 L250 23 M250 34 L242 38' : 'M250 34 L250 23 M250 34 L259 34', 'none', st(2.5))),
        I('globe', 260, 112, 18, 'c', (s) => P('M260 130 L260 140 M250 142 L270 142', 'none', st(3)) + Cc(260, 112, 16, s === 'c' ? '#fca5a5' : '#60a5fa') + P('M250 104 Q258 100 262 108 Q266 116 274 112 M248 118 Q254 122 258 120', 'none', st(2).replace(OL, '#16a34a'))),
        I('desk1', 70, 176, 34, 'c', (s) => R(40, 160, 64, 10, 2, s === 'c' ? '#60a5fa' : '#d97706') + P('M46 170 L46 204 M98 170 L98 204', 'none', st(4))),
        I('desk2', 210, 176, 34, 'c', (s) => R(180, 160, 64, 10, 2, s === 'c' ? '#f472b6' : '#d97706') + P('M186 170 L186 204 M238 170 L238 204', 'none', st(4))),
        I('book', 60, 154, 10, 'hc', (s) => R(52, 148, 18, 10, 2, s === 'c' ? '#22c55e' : '#ef4444', st(2))),
        I('apple', 222, 152, 9, 'hc', (s) => Cc(222, 152, 7, s === 'c' ? '#facc15' : '#ef4444', st(2)) + P('M222 145 L224 141', 'none', st(2))),
        I('pencil', 90, 156, 10, 'h', () => P('M80 158 L98 152', 'none', 'stroke="#facc15" stroke-width="5" stroke-linecap="round"')),
        I('bag', 140, 196, 15, 'cs', (s) => (s === 's' ? R(128, 186, 24, 20, 10, '#fb923c', st(2)) : R(128, 184, 24, 22, 4, s === 'c' ? '#a855f7' : '#fb923c', st(2))) + R(134, 192, 12, 6, 2, '#fff', st(1.5))),
        I('plant', 300, 176, 15, 'hs', (s) => R(292, 182, 16, 18, 3, '#f97316', st(2)) + (s === 's' ? '<polygon points="' + G2.starPts(300, 170, 11, 5) + '" fill="#facc15" ' + st(2) + '/>' : P('M300 182 Q290 164 296 158 Q300 170 300 182 Q308 166 314 168 Q308 178 300 182', '#22c55e', st(2)))),
        I('poster', 296, 82, 14, 'hc', (s) => R(284, 68, 24, 30, 2, s === 'c' ? '#fde047' : '#fff', st(2)) + '<polygon points="' + G2.starPts(296, 83, 7, 3) + '" fill="#f59e0b" stroke="none"/>')
      ]
    },
    kitchen: {
      bg: R(0, 0, W, 130, 0, '#fff7ed', NS) + [0, 1, 2, 3, 4, 5, 6, 7].map((i) => P('M' + i * 40 + ' 90 L' + i * 40 + ' 130', 'none', 'stroke="#fed7aa" stroke-width="2"')).join('') + P('M0 90 L320 90 M0 110 L320 110', 'none', 'stroke="#fed7aa" stroke-width="2"') +
        R(0, 130, W, 18, 0, '#94a3b8', NS) + P('M0 130 L320 130', 'none', st(3)) + R(0, 148, W, 72, 0, '#f59e0b', NS) + P('M106 148 L106 220 M214 148 L214 220', 'none', st(3)) + P('M90 176 L90 192 M122 176 L122 192 M198 176 L198 192 M230 176 L230 192', 'none', st(4)),
      items: [
        I('cab1', 60, 36, 32, 'c', (s) => R(20, 10, 80, 50, 4, s === 'c' ? '#86efac' : '#93c5fd') + P('M60 10 L60 60', 'none', st(3)) + Cc(54, 36, 2.5, OL, NS) + Cc(66, 36, 2.5, OL, NS)),
        I('win', 190, 44, 30, 'c', (s) => R(160, 14, 60, 56, 4, s === 'c' ? '#fdba74' : '#bae6fd') + P('M190 14 L190 70 M160 42 L220 42', 'none', st(3))),
        I('pot', 62, 118, 20, 'cs', (s) => (s === 's' ? E(62, 118, 20, 12, s === 'c' ? '#22c55e' : '#ef4444') : R(44, 106, 36, 24, 4, s === 'c' ? '#22c55e' : '#ef4444')) + P('M38 112 L44 112 M80 112 L86 112', 'none', st(3))),
        I('steam', 62, 92, 12, 'h', () => P('M56 100 Q52 92 58 86 M66 100 Q62 92 68 86', 'none', 'stroke="#94a3b8" stroke-width="3" stroke-linecap="round" fill="none"')),
        I('kettle', 140, 116, 16, 'ch', (s) => P('M128 130 Q124 110 140 106 Q156 110 152 130Z', s === 'c' ? '#facc15' : '#a78bfa') + P('M152 118 L162 112', 'none', st(3)) + P('M134 106 Q140 98 146 106', 'none', st(2))),
        I('bowl', 250, 122, 18, 'ch', (s) => P('M232 118 Q250 140 268 118Z', s === 'c' ? '#60a5fa' : '#fff') + Cc(244, 114, 5, '#ef4444', st(1.5)) + Cc(254, 114, 5, '#f97316', st(1.5))),
        I('clock', 280, 40, 16, 'cs', (s) => Cc(280, 40, 15, s === 'c' ? '#fca5a5' : '#fff') + P(s === 's' ? 'M280 40 L280 29 M280 40 L288 46' : 'M280 40 L280 29 M280 40 L271 40', 'none', st(2.5))),
        I('plant', 210, 64, 12, 'hs', (s) => R(204, 60, 12, 10, 2, '#f97316', st(2)) + (s === 's' ? Cc(210, 52, 7, '#ef4444', st(2)) : P('M210 60 Q204 48 208 44 Q212 52 210 60 Q216 50 220 52 Q216 58 210 60', '#22c55e', st(2)))),
        I('cup', 110, 124, 10, 'hc', (s) => R(103, 116, 14, 14, 3, s === 'c' ? '#22c55e' : '#f472b6', st(2)) + P('M117 120 Q123 123 117 127', 'none', st(2))),
        I('knob1', 160, 184, 9, 'c', (s) => Cc(160, 184, 7, s === 'c' ? '#ef4444' : '#fff', st(2))),
        I('towel', 280, 168, 16, 'ch', (s) => R(270, 156, 20, 30, 3, s === 'c' ? '#facc15' : '#ef4444', st(2)) + P('M270 166 L290 166 M270 176 L290 176', 'none', 'stroke="#fff" stroke-width="2"')),
        I('fruit', 300, 116, 12, 'hc', (s) => Cc(300, 120, 8, s === 'c' ? '#22c55e' : '#ef4444', st(2)) + P('M300 112 L302 107', 'none', st(2)))
      ]
    }
  };
  G2.spotScenes = SCENES;

  K.app._S.g2_spot = function (el, prm) {
    const ctx = G2.frame(el, 'spot', prm), T = G2.C().spot, band = ctx.band;
    const N = [3, 5, 7][band - 1], ROUNDS = 2, hintMs = [12000, 16000, 22000][band - 1];
    const order = U.shuffle(Object.keys(SCENES)).slice(0, ROUNDS);
    let round = 0, mistakes = 0, hints = 0;
    function play() {
      const key = order[round], sc = SCENES[key];
      const pool = U.shuffle(sc.items.slice()); const diffs = []; const used = [];
      for (const it of pool) { // اختلافات متباعدة حتى لا تتداخل دوائرها
        if (diffs.length >= N) break;
        if (used.some((u) => Math.hypot(u.x - it.x, u.y - it.y) < Math.max(14, (u.r + it.r) * 0.55))) continue;
        diffs.push({ it: it, k: G2.pickK(it.ks), found: false }); used.push(it);
      }
      ctx.root.__g2 = { diffs: diffs.map((d) => ({ x: d.it.x, y: d.it.y })) }; // للاختبار الآلي
      const draw = (alt) => sc.items.map((it) => { const d = alt && diffs.find((x) => x.it === it); const k = d ? d.k : 'n'; return k === 'h' ? '' : it.f(k); }).join('');
      const side = U.shuffle([0, 1])[0]; // الصورة المعدّلة قد تكون الأولى أو الثانية
      ctx.prog((round + 1) + ' / ' + ROUNDS);
      ctx.body.innerHTML = '<div class="g2-spot-head"><b>' + h(T.scenes[key]) + '</b><span class="g2-spot-left">' + diffs.map(() => '<i></i>').join('') + '</span></div>' +
        '<div class="g2-spot-pics">' + [0, 1].map((i) => '<div class="g2-spot-pic">' + G2.svg('0 0 ' + W + ' ' + H, R(0, 0, W, H, 0, '#fff', G2.NS) + sc.bg + draw(i === side) + '<g class="g2-marks"></g>', 'g2-spot-svg', 'data-i="' + i + '"') + '</div>').join('') + '</div>';
      ctx.auto([ctx.meta.intro, T.count, String(N)]);
      ctx.setSay([T.scenes[key], T.count, String(N)]);
      let last = Date.now(), done = false;
      const ring = (d, cls) => $$('.g2-spot-svg .g2-marks', ctx.body).forEach((g) => g.insertAdjacentHTML('beforeend', '<circle class="' + cls + '" cx="' + d.it.x + '" cy="' + d.it.y + '" r="' + (d.it.r + 4) + '"/>'));
      const hintT = setInterval(() => {
        if (!ctx.alive() || done) { clearInterval(hintT); return; }
        if (Date.now() - last > hintMs) { const d = diffs.find((x) => !x.found); if (d) { hints++; last = Date.now(); ring(d, 'g2-hint'); G2.speak([G2.C().say.look]); setTimeout(() => $$('.g2-hint', ctx.body).forEach((c) => c.remove()), 2600); } }
      }, 1000);
      $$('.g2-spot-svg', ctx.body).forEach((svg) => svg.addEventListener('pointerdown', (e) => {
        if (done) return; e.preventDefault();
        const pt = G2.svgPt(svg, e.clientX, e.clientY);
        let best = null, bd = 1e9;
        diffs.forEach((d) => { if (d.found) return; const dd = Math.hypot(d.it.x - pt.x, d.it.y - pt.y); if (dd < d.it.r + 10 && dd < bd) { bd = dd; best = d; } });
        if (best) {
          best.found = true; last = Date.now(); $$('.g2-hint', ctx.body).forEach((c) => c.remove()); ring(best, 'g2-found'); U.sfx('correct');
          const left = $$('.g2-spot-left i', ctx.body); const n = diffs.filter((x) => x.found).length; if (left[n - 1]) left[n - 1].classList.add('on');
          if (diffs.every((x) => x.found)) { done = true; clearInterval(hintT); G2.speak([T.found]); ctx.later(() => { round++; if (round < ROUNDS) play(); else finish(); }, 1600); }
        } else {
          // لمسة خاطئة: علامة صغيرة، والأخطاء تقلل النجوم
          mistakes++; U.sfx('wrong');
          $$('.g2-spot-svg .g2-marks', ctx.body).forEach((g) => { g.insertAdjacentHTML('beforeend', '<g class="g2-miss"><path d="M' + (pt.x - 6) + ' ' + (pt.y - 6) + ' L' + (pt.x + 6) + ' ' + (pt.y + 6) + ' M' + (pt.x + 6) + ' ' + (pt.y - 6) + ' L' + (pt.x - 6) + ' ' + (pt.y + 6) + '"/></g>'); });
          setTimeout(() => $$('.g2-miss', ctx.body).forEach((m) => m.remove()), 700);
        }
      }));
    }
    function finish() { const s = G2.stars(mistakes + hints * 2, 2, 7); ctx.result(s, 'وجدت كل الاختلافات في ' + ROUNDS + ' صور.' + (hints ? ' (تلميحات: ' + hints + ')' : '')); }
    play();
  };
  G2.pickK = (ks) => ks[Math.floor(Math.random() * ks.length)];
})();
/* ---------- 2) البازل ---------- */
(function () {
  const G2 = K.g2, U = K.ui, h = G2.h, $ = G2.$, $$ = G2.$$;
  const { P, R, Cc, E, NS, st, OL } = G2;
  const S = 300;
  const sky = (a, b) => '<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + a + '"/><stop offset="1" stop-color="' + b + '"/></linearGradient></defs>' + R(0, 0, S, S, 0, 'url(#sky)', NS);
  const cloud = (x, y, k) => P('M' + x + ' ' + y + ' q-' + 6 * k + ' -' + 12 * k + ' ' + 6 * k + ' -' + 14 * k + ' q' + 4 * k + ' -' + 12 * k + ' ' + 16 * k + ' -' + 8 * k + ' q' + 12 * k + ' -' + 6 * k + ' ' + 16 * k + ' ' + 6 * k + ' q' + 10 * k + ' 2 ' + 6 * k + ' ' + 16 * k + 'Z', '#fff', st(2.5));
  const birds = (pts) => pts.map((q) => P('M' + (q[0] - 7) + ' ' + q[1] + ' Q' + (q[0] - 3.5) + ' ' + (q[1] - 5) + ' ' + q[0] + ' ' + q[1] + ' Q' + (q[0] + 3.5) + ' ' + (q[1] - 5) + ' ' + (q[0] + 7) + ' ' + q[1], 'none', st(2.2))).join('');
  const IMG = {
    // الكعبة المشرفة: رسم مبسط محترم بلا أشخاص
    kaaba: () => sky('#7cc6f2', '#d9f1ff') + cloud(80, 46, 1.4) + cloud(196, 30, 1.1) + cloud(150, 86, .8) + birds([[120, 30], [136, 40], [230, 70], [62, 96]]) +
      [[34, 70], [266, 70]].map((q) => R(q[0] - 9, q[1], 18, 140, 2, '#fff') + P('M' + (q[0] - 9) + ' ' + q[1] + ' L' + q[0] + ' ' + (q[1] - 26) + ' L' + (q[0] + 9) + ' ' + q[1] + 'Z', '#e5e7eb') + R(q[0] - 12, q[1] + 40, 24, 6, 2, '#e5e7eb', st(2)) + R(q[0] - 12, q[1] + 84, 24, 6, 2, '#e5e7eb', st(2))).join('') +
      R(0, 168, S, 42, 0, '#f1ece2', NS) + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => P('M' + (i * 34 - 4) + ' 210 A17 22 0 0 1 ' + (i * 34 + 30) + ' 210', '#fff', st(2.5))).join('') + P('M0 168 L300 168', 'none', st(3)) +
      R(0, 210, S, 90, 0, '#fafaf9', NS) + P('M0 230 L300 230 M0 256 L300 256 M0 284 L300 284 M60 210 L40 300 M150 210 L150 300 M240 210 L260 300', 'none', 'stroke="#e7e5e4" stroke-width="2"') + P('M0 210 L300 210', 'none', st(3)) +
      E(150, 262, 110, 22, 'none', 'stroke="#e7e5e4" stroke-width="3"') +
      P('M96 118 L176 104 L176 246 L96 256Z', '#1c1917') + P('M176 104 L214 118 L214 250 L176 246Z', '#0c0a09') + P('M96 118 L136 108 L214 118 L176 104Z', '#292524', st(3)) + P('M96 118 L176 104 L214 118', 'none', st(3)) +
      P('M96 142 L176 129 L176 145 L96 158Z', '#d4a017', st(2)) + P('M176 129 L214 142 L214 158 L176 145Z', '#b8860b', st(2)) +
      [0, 1, 2, 3, 4, 5, 6].map((i) => Cc(104 + i * 11, 149 - i * 1.8, 2, '#fde68a', NS)).join('') +
      P('M150 200 L166 197 L166 238 L150 241Z', '#d4a017', st(2)) + P('M154 205 L162 203.5 L162 233 L154 235Z', '#b8860b', NS) +
      P('M96 256 L176 246 L214 250', 'none', st(3)) + P('M92 258 L176 248 L218 252', 'none', 'stroke="#d6d3d1" stroke-width="4"'),
    // قبة الصخرة في القدس
    aqsa: () => sky('#60b4ea', '#cdeafc') + Cc(262, 40, 20, '#fff3b0', st(3).replace(OL, '#f59e0b')) + cloud(30, 50, 1.3) + cloud(200, 92, .9) + cloud(36, 128, .8) + birds([[100, 30], [116, 40], [220, 140], [250, 120]]) +
      P('M0 230 Q40 210 70 226 Q110 200 150 222 Q200 198 240 224 Q270 210 300 222 L300 300 L0 300Z', '#a3c585', NS) +
      [[22, 210], [278, 208]].map((q) => R(q[0] - 3, q[1], 6, 26, 1, '#7c4a1e', st(2)) + E(q[0], q[1] - 26, 11, 38, '#3f7d3a')).join('') +
      R(0, 236, S, 64, 0, '#e8dcc4', NS) + P('M0 236 L300 236', 'none', st(3)) + P('M0 262 L300 262 M50 236 L40 300 M120 236 L116 300 M190 236 L194 300 M260 236 L268 300', 'none', 'stroke="#d4c4a2" stroke-width="2"') +
      P('M58 236 L58 168 L94 150 L206 150 L242 168 L242 236Z', '#2f6fb3') + P('M58 168 L94 150 L206 150 L242 168Z', '#245a94', st(3)) +
      [72, 100, 128, 156, 184, 212].map((x) => P('M' + x + ' 236 L' + x + ' 196 A9 9 0 0 1 ' + (x + 18) + ' 196 L' + (x + 18) + ' 236', '#1e4f86', st(2))).join('') +
      P('M58 182 L242 182', 'none', 'stroke="#fff" stroke-width="3"') + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => '<polygon points="' + G2.poly(67 + i * 15, 174, 4, 4) + '" fill="#fff" stroke="none"/>').join('') +
      R(108, 128, 84, 24, 2, '#2f6fb3') + [0, 1, 2, 3, 4, 5].map((i) => R(113 + i * 13, 134, 7, 12, 3, '#1e4f86', st(1.5))).join('') +
      P('M100 130 Q100 60 150 52 Q200 60 200 130Z', '#f4b400') + P('M118 120 Q120 76 150 64', 'none', 'stroke="#ffe17a" stroke-width="6" stroke-linecap="round" opacity=".8"') +
      P('M150 52 L150 30', 'none', st(3)) + Cc(150, 40, 4, '#f4b400', st(2)) + P('M146 26 A7 7 0 1 0 156 22 A5.5 5.5 0 1 1 146 26Z', '#f4b400', st(2)),
    // أهرامات الجيزة
    pyramids: () => sky('#f9b25e', '#fde9c2') + Cc(238, 70, 30, '#fff3b0', st(3).replace(OL, '#f59e0b')) + cloud(30, 40, 1.2) + cloud(130, 30, .9) + birds([[150, 64], [166, 56], [60, 90], [270, 130]]) +
      P('M0 210 Q80 196 150 206 T300 202 L300 300 L0 300Z', '#f2c879', NS) +
      P('M150 210 L210 92 L270 210Z', '#e3a857') + P('M210 92 L270 210 L230 210Z', '#c98b3f', NS) + P('M150 210 L210 92 L270 210Z', 'none') +
      P('M30 214 L104 66 L178 214Z', '#e9b666') + P('M104 66 L178 214 L130 214Z', '#cf9548', NS) + P('M30 214 L104 66 L178 214Z', 'none') + P('M60 154 L148 154 M45 184 L163 184 M75 124 L133 124 M90 94 L118 94', 'none', 'stroke="#b07a35" stroke-width="1.5" opacity=".6"') +
      P('M196 224 L230 160 L264 224Z', '#e3a857') + P('M230 160 L264 224 L240 224Z', '#c98b3f', NS) + P('M196 224 L230 160 L264 224Z', 'none') +
      P('M0 228 Q90 214 160 226 T300 222 L300 300 L0 300Z', '#f6d38f', NS) + P('M0 228 Q90 214 160 226 T300 222', 'none', st(3)) +
      R(40, 230, 6, 44, 2, '#8b5a2b', st(2)) + P('M43 232 Q30 222 18 230 M43 232 Q38 218 26 214 M43 232 Q50 216 64 216 M43 232 Q58 224 70 232 M43 232 Q44 220 46 208', 'none', 'stroke="#2f8f46" stroke-width="5" stroke-linecap="round"') +
      P('M196 262 Q200 248 214 250 Q222 240 232 250 L244 250 Q250 242 256 248 L258 262 M204 262 L204 280 M214 262 L214 280 M240 262 L240 280 M250 262 L250 280', '#c08a48', st(2.5)) + P('M256 248 L264 240 L270 244', 'none', st(2.5)),
    // المجموعة الشمسية: الكواكب الثمانية بالترتيب
    solar: () => R(0, 0, S, S, 0, '#16133a', NS) + [[20, 30], [70, 250], [130, 20], [260, 40], [280, 270], [200, 280], [40, 160], [240, 140], [110, 280], [180, 60], [60, 70], [96, 50], [210, 20], [150, 250], [250, 240], [20, 270], [176, 110], [120, 210], [226, 220], [290, 90], [70, 20], [150, 96], [100, 240], [30, 230]].map((q, i) => Cc(q[0], q[1], i % 3 ? 1.4 : 2.2, '#fff', NS)).join('') +
      '<polygon points="' + G2.starPts(196, 34, 6, 2.4) + '" fill="#fde68a" stroke="none"/>' + '<polygon points="' + G2.starPts(50, 110, 5, 2) + '" fill="#fde68a" stroke="none"/>' + '<polygon points="' + G2.starPts(128, 270, 6, 2.4) + '" fill="#fde68a" stroke="none"/>' +
      P('M238 30 L282 12', 'none', 'stroke="#bae6fd" stroke-width="4" stroke-linecap="round" opacity=".7"') + Cc(236, 31, 4, '#e0f2fe', st(2)) +
      [[168, 112], [172, 128], [166, 146], [176, 160], [170, 196], [178, 214], [184, 98], [164, 228]].map((q) => Cc(q[0], q[1], 1.8, '#a8a29e', NS)).join('') +
      Cc(-30, 150, 90, '#ffb703') + Cc(-30, 150, 74, '#ffd166', NS) +
      [[78, 150, 6, '#a8a29e'], [100, 128, 9, '#f0c27b'], [128, 168, 10, '#3b82f6'], [154, 132, 7, '#dc2626'], [192, 176, 22, '#e2a46b'], [238, 112, 17, '#f2d49b'], [262, 200, 12, '#8bd3e6'], [284, 140, 11, '#4f6bdc']].map((q, i) =>
        (i === 5 ? E(q[0], q[1], q[2] + 13, 5, 'none', 'stroke="#c9a96a" stroke-width="4" transform="rotate(-18 ' + q[0] + ' ' + q[1] + ')"') : '') + Cc(q[0], q[1], q[2], q[3], st(2.5)) +
        (i === 2 ? P('M122 162 Q128 160 130 166 Q126 172 122 170Z M132 172 Q136 170 136 176', '#22c55e', st(1.5)) : '') +
        (i === 4 ? P('M172 170 Q192 166 212 170 M171 180 Q192 184 213 180', 'none', 'stroke="#b07a35" stroke-width="3"') + E(198, 184, 4, 2.5, '#c2410c', NS) : '') +
        (i === 5 ? P('M' + (q[0] - 29) + ' ' + (q[1] + 6) + ' A30 6 -18 0 0 ' + (q[0] + 29) + ' ' + (q[1] - 12), 'none', 'stroke="#c9a96a" stroke-width="4"') : '')).join(''),
    // حيوانات السافانا
    savanna: () => sky('#ffcf7a', '#fff1cf') + Cc(70, 70, 26, '#fff7d6', st(3).replace(OL, '#f59e0b')) + cloud(210, 44, 1.2) + cloud(120, 26, .8) + birds([[30, 30], [46, 22], [260, 90], [140, 100]]) +
      P('M0 200 Q100 186 180 198 T300 194 L300 300 L0 300Z', '#d9b45a', NS) + P('M0 200 Q100 186 180 198 T300 194', 'none', st(3)) +
      R(234, 120, 8, 80, 2, '#7c4a1e') + P('M206 122 Q238 96 270 122 Q286 118 290 128 Q240 136 190 128 Q194 118 206 122Z', '#4d7c2f') +
      // زرافة
      P('M150 142 L176 52 L188 56 L170 146Z', '#f6c453') + E(150, 160, 34, 22, '#f6c453') + P('M126 176 L124 236 M136 178 L138 236 M164 178 L162 236 M176 172 L178 236', 'none', st(6)) + P('M126 176 L124 236 M136 178 L138 236 M164 178 L162 236 M176 172 L178 236', 'none', 'stroke="#f6c453" stroke-width="3"') +
      P('M170 50 Q184 36 198 46 L194 58 Q182 62 172 58Z', '#f6c453') + P('M178 42 L176 32 M186 40 L186 30', 'none', st(2.5)) + Cc(186, 47, 2, OL, NS) +
      [[140, 152], [158, 162], [150, 146], [166, 150], [134, 166], [168, 92], [174, 70], [162, 118]].map((q) => E(q[0], q[1], 5, 4, '#b4691f', NS)).join('') +
      // فيل
      E(80, 236, 46, 30, '#9ca3af') + R(48, 248, 14, 36, 4, '#9ca3af') + R(96, 250, 14, 34, 4, '#9ca3af') + Cc(40, 222, 22, '#9ca3af') +
      P('M24 230 Q14 256 24 276 Q30 280 32 274 Q26 256 34 238', '#9ca3af') + E(52, 218, 12, 16, '#d1d5db') + Cc(34, 214, 2.5, OL, NS) + P('M20 236 Q14 240 18 246', 'none', 'stroke="#fff" stroke-width="4" stroke-linecap="round"') +
      P('M0 286 Q40 280 90 288 Q150 278 220 286 Q260 280 300 286 L300 300 L0 300Z', '#c9a24a', NS) + P('M200 270 L204 252 M210 272 L216 254 M260 276 L262 258 M270 276 L276 260', 'none', 'stroke="#8a6a1e" stroke-width="2.5" stroke-linecap="round"'),
    // عالم البحار
    ocean: () => sky('#4fc3f7', '#0b5f9e') + P('M0 22 Q25 14 50 22 T100 22 T150 22 T200 22 T250 22 T300 22', 'none', 'stroke="#b3e5fc" stroke-width="3"') +
      P('M0 260 Q60 244 120 256 T240 252 T300 256 L300 300 L0 300Z', '#e8cf8f', NS) +
      P('M30 262 Q24 230 34 206 M34 230 Q46 220 44 204 M28 244 Q16 236 18 224', 'none', 'stroke="#2e9e5b" stroke-width="5" stroke-linecap="round"') +
      P('M250 258 Q248 238 258 228 Q262 240 266 226 Q274 236 270 258Z', '#fb7185') + Cc(258, 228, 4, '#fb7185', st(2)) + Cc(270, 236, 4, '#fb7185', st(2)) +
      // الحوت
      P('M60 110 Q70 70 140 72 Q210 74 230 110 Q240 92 262 84 Q256 108 262 132 Q240 126 230 118 Q214 150 140 150 Q70 150 60 110Z', '#3b6fb6') + P('M66 118 Q100 146 150 146 Q200 144 222 120 Q190 132 150 132 Q100 132 66 118Z', '#cfe3f5', NS) +
      Cc(92, 104, 4, OL, NS) + P('M80 120 Q96 126 112 120', 'none', st(2.5)) + P('M140 72 Q138 56 130 48 M140 72 Q144 54 154 48', 'none', 'stroke="#e1f5fe" stroke-width="4" stroke-linecap="round"') +
      [[190, 200, '#facc15'], [120, 214, '#fb923c'], [220, 172, '#f472b6']].map((q) => P('M' + (q[0] - 14) + ' ' + q[1] + ' Q' + q[0] + ' ' + (q[1] - 12) + ' ' + (q[0] + 12) + ' ' + q[1] + ' Q' + q[0] + ' ' + (q[1] + 12) + ' ' + (q[0] - 14) + ' ' + q[1] + 'Z', q[2], st(2.5)) + P('M' + (q[0] + 10) + ' ' + q[1] + ' L' + (q[0] + 20) + ' ' + (q[1] - 8) + ' L' + (q[0] + 20) + ' ' + (q[1] + 8) + 'Z', q[2], st(2.5)) + Cc(q[0] - 6, q[1] - 2, 1.8, OL, NS)).join('') +
      [[250, 60, 5], [262, 40, 3.5], [70, 190, 4], [80, 172, 2.5]].map((q) => Cc(q[0], q[1], q[2], 'rgba(255,255,255,.35)', 'stroke="#e1f5fe" stroke-width="1.5"')).join('') +
      '<polygon points="' + G2.starPts(150, 270, 14, 6) + '" fill="#f97316" ' + st(2.5) + '/>' +
      P('M232 8 L276 8 L268 18 L240 18Z', '#ef4444', st(2)) + P('M254 8 L254 -6', 'none', st(2)) +
      P('M30 40 Q30 26 44 26 Q58 26 58 40Z', '#f0abfc', st(2.5)) + P('M34 40 Q32 50 36 58 M44 40 Q44 52 42 62 M54 40 Q56 50 52 58', 'none', 'stroke="#c026d3" stroke-width="2.5" stroke-linecap="round"') +
      P('M254 200 L246 208 M278 200 L286 208 M254 180 L246 172', 'none', st(4).replace(OL, '#65a30d')) + E(266, 190, 20, 13, '#65a30d') + P('M254 182 L278 198 M254 198 L278 182', 'none', st(1.5).replace(OL, '#3f6212')) + Cc(290, 186, 6, '#84cc16', st(2.5)) +
      [[30, 120, 3], [180, 40, 4], [200, 26, 2.5], [110, 180, 3], [280, 160, 3.5], [20, 160, 2.5]].map((q) => Cc(q[0], q[1], q[2], 'rgba(255,255,255,.35)', 'stroke="#e1f5fe" stroke-width="1.5"')).join('')
  };
  G2.puzzleImages = IMG;

  K.app._S.g2_puzzle = function (el, prm) {
    const ctx = G2.frame(el, 'puzzle', prm), T = G2.C().puzzle, band = ctx.band;
    const N = band + 1, ROUNDS = 2; const keys = U.shuffle(Object.keys(IMG)).slice(0, ROUNDS);
    let round = 0, totalMoves = 0, totalMin = 0;
    function play() {
      const key = keys[round], info = T.images[key], img = IMG[key]();
      // ترتيب عشوائي لا يترك أكثر من ربع القطع في مكانها
      let pos; do { pos = U.shuffle([...Array(N * N).keys()]); } while (pos.filter((v, i) => v === i).length > Math.floor(N * N / 4));
      const minMoves = (() => { const seen = new Array(N * N).fill(false); let cyc = 0; for (let i = 0; i < N * N; i++) if (!seen[i]) { cyc++; let j = i; while (!seen[j]) { seen[j] = true; j = pos[j]; } } return N * N - cyc; })();
      totalMin += minMoves; let moves = 0, sel = null, done = false;
      ctx.prog((round + 1) + ' / ' + ROUNDS);
      ctx.body.innerHTML = '<div class="g2-pz-head"><b>' + h(info.t) + '</b><button class="btn small ghost g2-peek">👁 الصورة</button></div>' +
        '<div class="g2-pz-board" style="--n:' + N + '"></div><div class="g2-pz-full" hidden>' + G2.svg('0 0 300 300', G2.uniq(img)) + '</div>';
      const board = $('.g2-pz-board', ctx.body);
      const tile = (piece) => { const r = Math.floor(piece / N), c = piece % N, w = S / N; return '<div class="g2-pz-t" data-piece="' + piece + '">' + G2.svg((c * w) + ' ' + (r * w) + ' ' + w + ' ' + w, G2.uniq(img), '', 'preserveAspectRatio="none"') + '</div>'; };
      // pos[slot] = piece
      board.innerHTML = pos.map((piece, slot) => '<div class="g2-pz-slot" data-slot="' + slot + '">' + tile(piece) + '</div>').join('');
      const refresh = () => $$('.g2-pz-slot', board).forEach((s) => { const t = $('.g2-pz-t', s); const ok = +t.dataset.piece === +s.dataset.slot; t.classList.toggle('ok', ok); t.classList.toggle('g2-locked', ok); });
      refresh();
      const swap = (a, b) => {
        if (a === b || done) return; const sa = board.children[a], sb = board.children[b]; const ta = $('.g2-pz-t', sa), tb = $('.g2-pz-t', sb);
        if (ta.classList.contains('ok') || tb.classList.contains('ok')) return;
        sa.appendChild(tb); sb.appendChild(ta); moves++; totalMoves++;
        const nowOk = +ta.dataset.piece === b || +tb.dataset.piece === a; U.sfx(nowOk ? 'correct' : 'select'); refresh();
        if ($$('.g2-pz-t.ok', board).length === N * N) complete();
      };
      G2.drag(board, '.g2-pz-t', {
        onTap: (t) => { const slot = +t.parentNode.dataset.slot; if (sel == null) { sel = slot; t.classList.add('sel'); } else { const a = sel; sel = null; $$('.g2-pz-t.sel', board).forEach((x) => x.classList.remove('sel')); swap(a, slot); } },
        onDrop: (t, x, y, target) => { $$('.g2-pz-t.sel', board).forEach((q) => q.classList.remove('sel')); sel = null; const s = target && target.closest('.g2-pz-slot'); if (s && board.contains(s)) swap(+t.parentNode.dataset.slot, +s.dataset.slot); }
      });
      const peek = $('.g2-peek', ctx.body), full = $('.g2-pz-full', ctx.body);
      peek.onclick = () => { full.hidden = false; G2.speak([T.peek]); ctx.later(() => { full.hidden = true; }, 2200); };
      full.onclick = () => { full.hidden = true; };
      ctx.auto([ctx.meta.intro]);
      function complete() {
        done = true; board.classList.add('done'); U.sfx('win');
        ctx.later(() => {
          ctx.body.innerHTML = '<div class="g2-pz-done"><div class="g2-pz-pic">' + G2.svg('0 0 300 300', G2.uniq(img)) + '</div><div class="card g2-fact"><b>' + h(info.t) + '</b><p>' + h(info.fact) + '</p></div>' +
            '<button class="btn primary huge g2-next">' + (round + 1 < ROUNDS ? 'الصورة التالية ←' : 'النتيجة ←') + '</button></div>';
          ctx.say([G2.praise(), info.fact]);
          $('.g2-next', ctx.body).onclick = () => { round++; if (round < ROUNDS) play(); else ctx.result(G2.stars(totalMoves - totalMin, 1, Math.max(4, totalMin)), 'ركّبت ' + ROUNDS + ' صور بـ ' + totalMoves + ' نقلة.'); };
        }, 700);
      }
    }
    play();
  };
})();
/* ---------- 3) خريطة العالم التفاعلية ---------- */
(function () {
  const G2 = K.g2, U = K.ui, h = G2.h, $ = G2.$, $$ = G2.$$;
  let cache = null;
  G2.loadWorld = function () {
    if (cache) return cache;
    cache = fetch('img/world.svg').then((r) => { if (!r.ok) throw new Error('map'); return r.text(); }).catch((e) => { cache = null; throw e; });
    return cache;
  };
  const CONT_COL = { as: '#f59e0b', af: '#ef4444', eu: '#3b82f6', na: '#22c55e', sa: '#a855f7', oc: '#14b8a6', an: '#94a3b8' };

  K.app._S.g2_worldmap = function (el, prm) {
    const ctx = G2.frame(el, 'worldmap', prm), D = G2.C().map, band = ctx.band;
    ctx.body.innerHTML = '<div class="g2-map-q"><span class="g2-map-qt"></span></div><div class="g2-map-wrap"><div class="g2-map"><div class="g2-loading">⏳</div></div>' +
      '<div class="g2-map-zoom"><button data-z="in" aria-label="تكبير">＋</button><button data-z="out" aria-label="تصغير">－</button><button data-z="home" aria-label="الخريطة كاملة">⟲</button></div></div>';
    const mapBox = $('.g2-map', ctx.body), qt = $('.g2-map-qt', ctx.body);
    // الجولات
    const easy = D.arab.filter((c) => c[3]), arabAll = D.arab, hardArab = D.arab.filter((c) => !c[3]);
    let rounds = [];
    const C = (c) => ({ kind: 'country', c: c, view: D.arab.includes(c) ? 'arab' : 'world' });
    const Ct = (k) => ({ kind: 'cont', k: k, view: 'world' });
    if (band === 1) rounds = U.shuffle(easy).slice(0, 6).map(C);
    else if (band === 2) rounds = U.shuffle(arabAll).slice(0, 6).map(C).concat(U.shuffle(['as', 'af', 'eu', 'na', 'sa', 'oc']).slice(0, 2).map(Ct));
    else rounds = U.shuffle(hardArab).slice(0, 3).map(C).concat(U.shuffle(D.world).slice(0, 5).map(C), U.shuffle(Object.keys(D.continents)).slice(0, 2).map(Ct));
    rounds = band === 1 ? rounds : U.shuffle(rounds);
    let ri = 0, firstTry = 0, tries = 0, svg = null, base = null, arabBox = null, vb = null, busy = false;

    G2.loadWorld().then((txt) => {
      if (!ctx.alive()) return;
      mapBox.innerHTML = txt.replace(/<!--[\s\S]*?-->/g, '');
      svg = $('svg', mapBox); svg.classList.add('g2-world'); svg.removeAttribute('width'); svg.removeAttribute('height');
      svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
      base = [0, 0, 1000, 520]; arabBox = svg.dataset.arab.split(' ').map(Number);
      const arabIds = new Set(D.arab.map((c) => c[1])); $$('.land path', svg).forEach((p) => { if (arabIds.has(p.dataset.id)) p.classList.add('arab'); });
      $$('.mk', svg).forEach((m) => { if (!arabIds.has(m.dataset.id)) m.remove(); });
      wire(); next();
    }).catch(() => { mapBox.innerHTML = '<p class="center">تعذر تحميل الخريطة. تأكد من الاتصال ثم حاول مرة أخرى.</p>'; });

    /* ---- العرض: تكبير وتحريك بالسحب وبإصبعين ---- */
    function fit(box) { // يوسّع الصندوق ليطابق نسبة الإطار
      const r = mapBox.getBoundingClientRect(); const ar = (r.width || 340) / (r.height || 240);
      let [x, y, w, hh] = box; if (w / hh > ar) { const nh = w / ar; y -= (nh - hh) / 2; hh = nh; } else { const nw = hh * ar; x -= (nw - w) / 2; w = nw; }
      return [x, y, w, hh];
    }
    function setVB(b) {
      const [x, y, w, hh] = b; const W = Math.min(Math.max(w, 60), 1100), H2 = W * hh / w; const cx = x + w / 2, cy = y + hh / 2;
      vb = [Math.max(-200, Math.min(1000 - W + 200, cx - W / 2)), Math.max(-200, Math.min(520 - H2 + 200, cy - H2 / 2)), W, H2];
      svg.setAttribute('viewBox', vb.map((v) => v.toFixed(1)).join(' '));
      const px = mapBox.getBoundingClientRect().width || 340, k = vb[2] / px; // وحدة SVG لكل بكسل
      svg.style.setProperty('--sw', (0.9 * k).toFixed(3)); $$('.mk', svg).forEach((m) => m.setAttribute('r', (9 * k).toFixed(2)));
      $$('.g2-lbl', svg).forEach((t) => t.setAttribute('font-size', (15 * k).toFixed(2)));
    }
    const home = () => setVB(fit(rounds[ri] && rounds[ri].view === 'arab' ? arabBox : base));
    function zoom(f, cx, cy) { if (cx == null) { cx = vb[0] + vb[2] / 2; cy = vb[1] + vb[3] / 2; } setVB([cx - (cx - vb[0]) * f, cy - (cy - vb[1]) * f, vb[2] * f, vb[3] * f]); }
    function wire() {
      $$('.g2-map-zoom button', ctx.body).forEach((b) => b.onclick = () => { const z = b.dataset.z; if (z === 'home') home(); else zoom(z === 'in' ? 0.7 : 1.4); });
      const pts = new Map(); let moved = false, start = null, pinch = null;
      svg.addEventListener('pointerdown', (e) => { svg.setPointerCapture(e.pointerId); pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (pts.size === 1) { moved = false; start = { x: e.clientX, y: e.clientY, vb: vb.slice(), t: e.target }; } else if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), vb: vb.slice(), m: G2.svgPt(svg, (a.x + b.x) / 2, (a.y + b.y) / 2) }; moved = true; } });
      svg.addEventListener('pointermove', (e) => {
        if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (pts.size === 2 && pinch) { const [a, b] = [...pts.values()]; const f = pinch.d / Math.max(20, Math.hypot(a.x - b.x, a.y - b.y)); const v = pinch.vb; setVB([pinch.m.x - (pinch.m.x - v[0]) * f, pinch.m.y - (pinch.m.y - v[1]) * f, v[2] * f, v[3] * f]); return; }
        if (!start) return; const dx = e.clientX - start.x, dy = e.clientY - start.y;
        if (!moved && Math.hypot(dx, dy) > 8) moved = true;
        if (moved) { const k = start.vb[2] / mapBox.getBoundingClientRect().width; setVB([start.vb[0] - dx * k, start.vb[1] - dy * k, start.vb[2], start.vb[3]]); }
      });
      const end = (e) => { if (!pts.has(e.pointerId)) return; pts.delete(e.pointerId); if (pts.size < 2) pinch = null; if (pts.size === 0) { if (!moved && start && e.type === 'pointerup') tap(start.t); start = null; } };
      svg.addEventListener('pointerup', end); svg.addEventListener('pointercancel', end);
      svg.addEventListener('wheel', (e) => { e.preventDefault(); const pt = G2.svgPt(svg, e.clientX, e.clientY); zoom(e.deltaY > 0 ? 1.15 : 0.87, pt.x, pt.y); }, { passive: false });
      window.addEventListener('resize', function rs() { if (!ctx.alive()) { window.removeEventListener('resize', rs); return; } setVB(fit(vb)); });
    }
    const byId = (id) => $$('[data-id="' + id + '"]', svg);
    const nameOf = (id) => { const c = D.arab.concat(D.world).find((x) => x[1] === id); return c ? c[0] : null; };
    function label(id, txt) {
      const p = $('path[data-id="' + id + '"]', svg); if (!p) return; const b = p.getBBox(); const m = $('.mk[data-id="' + id + '"]', svg);
      const x = m ? +m.getAttribute('cx') : b.x + b.width / 2, y = m ? +m.getAttribute('cy') - 10 * vb[2] / mapBox.getBoundingClientRect().width : b.y + b.height / 2;
      svg.insertAdjacentHTML('beforeend', '<text class="g2-lbl" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" text-anchor="middle" dominant-baseline="middle" font-size="' + (15 * vb[2] / mapBox.getBoundingClientRect().width).toFixed(2) + '">' + h(txt) + '</text>');
    }
    function next() {
      if (ri >= rounds.length) return finish();
      const r = rounds[ri]; tries = 0; busy = false; ctx.root.__g2 = { r: r };
      $$('.g2-lbl', svg).forEach((t) => t.remove()); const pn = $('.g2-map-note', ctx.body); if (pn) pn.remove(); $$('.hit,.wrong,.show,.paint', svg).forEach((p) => { p.classList.remove('hit', 'wrong', 'show', 'paint'); p.style.removeProperty('--pc'); });
      svg.classList.toggle('arabmode', r.view === 'arab');
      ctx.prog((ri + 1) + ' / ' + rounds.length);
      if (r.kind === 'country') { qt.textContent = 'أين تقع ' + r.c[0] + '؟'; ctx.auto([D.where[r.c[1]]]); }
      else { qt.textContent = r.k === 'an' ? 'لوّن القارة القطبية الجنوبية' : 'لوّن قارة ' + D.continents[r.k]; ctx.auto([D.paint[r.k]]); }
      $('.g2-map-q', ctx.body).classList.toggle('cont', r.kind === 'cont');
      home();
    }
    function tap(t) {
      if (busy || !svg) return; const node = t && t.closest && t.closest('[data-id]'); if (!node) return;
      const id = node.dataset.id, cont = (node.dataset.c || '').split(' '), r = rounds[ri];
      const ok = r.kind === 'country' ? id === r.c[1] : cont.includes(r.k);
      if (ok) {
        busy = true; if (!tries) firstTry++; U.sfx('correct');
        const ps = r.kind === 'country' && id === '275';
        if (r.kind === 'country') { byId(id).forEach((p) => p.classList.add('hit')); label(id, r.c[0]); G2.speak([G2.praise(), D.thisIs[id]].concat(ps ? D.psNote : [])); if (ps) psNote(); }
        else { $$('.land path, .mk', svg).forEach((p) => { if ((p.dataset.c || '').split(' ').includes(r.k)) { p.classList.add('paint'); p.style.setProperty('--pc', CONT_COL[r.k]); } }); G2.speak([D.painted[r.k]]); }
        ctx.later(() => { ri++; next(); }, ps ? 11000 : 2300);
      } else {
        tries++; U.sfx('wrong'); byId(id).forEach((p) => { p.classList.add('wrong'); setTimeout(() => p.classList.remove('wrong'), 900); });
        const nm = nameOf(id);
        if (tries >= 3 && r.kind === 'country') { byId(r.c[1]).forEach((p) => p.classList.add('show')); G2.speak([nm ? D.thisIs[id] : D.notThis, D.where[r.c[1]]]); if (r.c[1] === '275') psNote(); }
        else if (tries >= 3) { $$('.land path', svg).forEach((p) => { if ((p.dataset.c || '').split(' ').includes(r.k)) p.classList.add('show'); }); G2.speak([D.notThis]); }
        else G2.speak([nm ? D.thisIs[id] : D.notThis].concat(nm ? [G2.C().say.tryAgain] : []));
      }
    }
    function psNote() { // توضيح الفرق بين الخريطة التاريخية والخرائط السياسية المعاصرة
      const w = $('.g2-map-wrap', ctx.body); if (!w || $('.g2-map-note', ctx.body)) return;
      w.insertAdjacentHTML('afterend', '<div class="g2-map-note" role="note"><b>ℹ️ عن خريطة فلسطين</b><p>' + h(D.psNoteText) + '</p><button class="btn small ghost" data-ps="1">🔊 استمع</button></div>');
      $('[data-ps]', ctx.body).onclick = () => G2.speak(D.psNote);
    }
    function finish() {
      const n = rounds.length; ctx.result(firstTry >= n - 1 ? 3 : firstTry >= Math.ceil(n / 2) ? 2 : 1, 'أصبت من المحاولة الأولى ' + firstTry + ' من ' + n + '.');
    }
  };
})();
/* ---------- 4) أذن ذكية: كلمات بصوت الراوي + نغمات وإيقاعات مولّدة ---------- */
(function () {
  const G2 = K.g2, U = K.ui, h = G2.h, $ = G2.$, $$ = G2.$$;
  const spk = '<svg viewBox="0 0 64 64" class="g2-spk" aria-hidden="true"><path d="M10 24 L22 24 L36 12 L36 52 L22 40 L10 40Z" fill="#ff9f1c" stroke="#3b2a12" stroke-width="3" stroke-linejoin="round"/><path class="w1" d="M44 24 Q50 32 44 40" fill="none" stroke="#3b2a12" stroke-width="3.5" stroke-linecap="round"/><path class="w2" d="M50 17 Q61 32 50 47" fill="none" stroke="#3b2a12" stroke-width="3.5" stroke-linecap="round"/></svg>';
  const drum = '<svg viewBox="0 0 64 64" class="g2-drum" aria-hidden="true"><ellipse cx="32" cy="22" rx="22" ry="8" fill="#fde68a" stroke="#3b2a12" stroke-width="3"/><path d="M10 22 L10 46 Q32 58 54 46 L54 22" fill="#ef4444" stroke="#3b2a12" stroke-width="3" stroke-linejoin="round"/><path d="M14 30 L24 50 M30 32 L32 54 M50 30 L40 50" stroke="#fff" stroke-width="2.5" opacity=".8"/><path d="M40 4 L30 18 M50 8 L36 18" stroke="#a16207" stroke-width="4" stroke-linecap="round"/></svg>';

  K.app._S.g2_sounds = function (el, prm) {
    const ctx = G2.frame(el, 'sounds', prm), D = G2.C().sounds, SAY = G2.C().say, band = ctx.band;
    const plan = { 1: ['word', 'word', 'letter', 'high', 'count', 'word', 'letter', 'count'], 2: ['word', 'letter', 'high', 'count', 'letter', 'long', 'word', 'count'], 3: ['letter', 'long', 'count', 'same', 'letter', 'high', 'count', 'same'] }[band];
    const rounds = plan.slice(); let ri = 0, score = 0;
    const NOPT = band === 1 ? 3 : 4;
    function gen(kind) {
      if (kind === 'word') {
        const opts = U.shuffle(D.words).slice(0, NOPT); const ans = U.pick(opts);
        return { kind, q: [D.qWord], stim: () => G2.speak([{ text: ans[0] }]), stimSay: [{ text: ans[0] }], opts: opts.map((w) => ({ html: G2.icon(w[1]), ok: w === ans, aria: 'صورة' })), reveal: [{ text: ans[0] }], grid: 'pics' };
      }
      if (kind === 'letter') {
        const letters = U.shuffle(Object.keys(D.letters)); const L = letters[0];
        const ans = U.pick(D.words.filter((w) => w[2] === L)); const others = [];
        for (const w of U.shuffle(D.words)) { if (others.length >= NOPT - 1) break; if (w[2] !== L && !others.some((o) => o[2] === w[2])) others.push(w); }
        const opts = U.shuffle([ans].concat(others));
        return { kind, q: [D.qLetter], stim: () => G2.speak([D.letterSay[L]]), stimSay: [D.letterSay[L]], letter: L, opts: opts.map((w) => ({ html: G2.icon(w[1]) + '<b>' + h(w[0]) + '</b>', ok: w === ans })), reveal: [{ text: ans[0] }], grid: 'pics' };
      }
      if (kind === 'high' || kind === 'long') {
        const firstAns = Math.random() < 0.5; let a, b;
        if (kind === 'high') { const lo = G2.rint(220, 320), ratio = [2, 1.5, 1.26][band - 1]; a = { f: firstAns ? lo * ratio : lo, d: 0.7 }; b = { f: firstAns ? lo : lo * ratio, d: 0.7 }; }
        else { const sh = [0.3, 0.35, 0.4][band - 1], lg = [1.1, 0.9, 0.7][band - 1]; a = { f: 440, d: firstAns ? lg : sh }; b = { f: 440, d: firstAns ? sh : lg }; }
        return { kind, q: [kind === 'high' ? D.qHigh : D.qLong], tones: [a, b], opts: [{ html: spk + '<b>' + h(SAY.first) + '</b>', ok: firstAns, tone: 0 }, { html: spk + '<b>' + h(SAY.second) + '</b>', ok: !firstAns, tone: 1 }], grid: 'two' };
      }
      if (kind === 'count') {
        const range = [[1, 4], [2, 6], [3, 8]][band - 1]; const n = G2.rint(range[0], range[1]);
        let t = 0; const times = []; for (let i = 0; i < n; i++) { times.push(t); t += band === 3 ? [0.28, 0.45, 0.62][G2.rnd(3)] : band === 2 ? [0.4, 0.55][G2.rnd(2)] : 0.6; }
        const st0 = Math.max(1, n - G2.rint(0, 3)); const set = new Set([st0, st0 + 1, st0 + 2, st0 + 3]); // أربعة أعداد متتالية تحوي الجواب
        return { kind, q: [D.qCount], knocks: times, opts: [...set].sort((x, y) => x - y).map((v) => ({ html: '<b class="g2-num">' + v + '</b>', ok: v === n })), grid: 'nums', reveal: [String(n)] };
      }
      // same: إيقاعان متشابهان أم مختلفان
      const n = G2.rint(3, 5); const base = []; let t = 0; for (let i = 0; i < n; i++) { base.push(t); t += [0.25, 0.5][G2.rnd(2)]; }
      const same = Math.random() < 0.5; let other = base.slice();
      if (!same) { const k = 1 + G2.rnd(n - 1); const delta = base[k] - base[k - 1] < 0.4 ? 0.25 : -0.25; other = base.map((v, i) => (i >= k ? v + delta : v)); }
      return { kind, q: [D.qSame], rhythms: [base, other], opts: [{ html: '<b>🟰 ' + h(D.same) + '</b>', ok: same }, { html: '<b>↔️ ' + h(D.diff) + '</b>', ok: !same }], grid: 'two' };
    }
    function play() {
      if (ri >= rounds.length) return ctx.result(score >= 7 ? 3 : score >= 5 ? 2 : 1, 'إجابات صحيحة: ' + score + ' من ' + rounds.length + '.');
      const q = gen(rounds[ri]); let locked = false, wrongs = 0; ctx.root.__g2 = { ok: q.opts.findIndex((o) => o.ok), kind: q.kind };
      ctx.prog((ri + 1) + ' / ' + rounds.length);
      const isWord = q.kind === 'word' || q.kind === 'letter';
      ctx.body.innerHTML = '<div class="g2-snd-stage"><button class="g2-snd-play" aria-label="استمع">' + (q.knocks || q.rhythms ? drum : spk) + '</button>' +
        '<p class="g2-snd-q">' + h(q.q[0]) + '</p></div>' +
        '<div class="g2-snd-opts ' + q.grid + ' n' + q.opts.length + '">' + q.opts.map((o, i) => '<button class="g2-snd-opt" data-i="' + i + '">' + o.html + '</button>').join('') + '</div>';
      const playBtn = $('.g2-snd-play', ctx.body);
      const glow = (node, ms) => { if (!node) return; node.classList.add('playing'); setTimeout(() => node.classList.remove('playing'), ms); };
      function stimulus() {
        if (!ctx.alive()) return;
        glow(playBtn, 900);
        if (q.stim) q.stim();
        else if (q.tones) { const optEls = $$('.g2-snd-opt', ctx.body); let t = 0; q.tones.forEach((tn, i) => { G2.tone(tn.f, tn.d, t, 'sine', 0.3); const at = t; setTimeout(() => glow(optEls[i], tn.d * 1000), at * 1000); t += tn.d + 0.55; }); glow(playBtn, t * 1000); }
        else if (q.knocks) { q.knocks.forEach((tm) => { G2.knock(tm); setTimeout(() => { if (ctx.alive()) G2.flash(playBtn, 'hit', 160); }, tm * 1000); }); }
        else if (q.rhythms) { const off = q.rhythms[0][q.rhythms[0].length - 1] + 1.1; q.rhythms[0].forEach((tm) => G2.knock(tm)); q.rhythms[1].forEach((tm) => G2.knock(off + tm)); glow(playBtn, (off * 2) * 1000); }
      }
      playBtn.onclick = (e) => { e.stopPropagation(); stimulus(); };
      ctx.setSay(q.q.concat(q.stimSay || []));
      // التعليمات أولًا ثم المثير الصوتي
      const st = K.app.settings();
      if (st.tts !== false && st.autoRead !== false) G2.speak(q.q, { onDone: (ok) => { if (ok !== false) ctx.later(stimulus, 250); } });
      else ctx.later(stimulus, 300);
      $$('.g2-snd-opt', ctx.body).forEach((b) => b.onclick = () => {
        if (locked) return; const o = q.opts[+b.dataset.i];
        if (o.ok) {
          locked = true; if (!wrongs) score++; b.classList.add('ok'); U.sfx('correct');
          G2.speak([G2.praise()].concat(isWord ? q.reveal : []));
          ctx.later(() => { ri++; play(); }, 1700);
        } else {
          wrongs++; U.sfx('wrong'); G2.flash(b, 'bad', 500);
          if (wrongs >= 2) { locked = true; const good = q.opts.findIndex((x) => x.ok); $$('.g2-snd-opt', ctx.body)[good].classList.add('ok'); G2.speak([G2.oops()].concat(q.reveal || [])); ctx.later(() => { ri++; play(); }, 2600); }
          else { G2.speak([SAY.tryAgain]); if (!isWord) ctx.later(stimulus, 1400); }
        }
      });
    }
    play();
  };
})();
/* ---------- 5) ركّب جسم الإنسان ---------- */
(function () {
  const G2 = K.g2, U = K.ui, h = G2.h, $ = G2.$, $$ = G2.$$;
  const { P, R, Cc, E, NS, st, OL } = G2;
  const SKIN = '#f8cfa4', IN = '#fdebd9';
  const limb = (d) => P(d, 'none', 'stroke="' + OL + '" stroke-width="31" stroke-linecap="round"') + P(d, 'none', 'stroke="' + SKIN + '" stroke-width="25" stroke-linecap="round"');
  const BODY = limb('M66 142 Q44 206 40 282') + limb('M174 142 Q196 206 200 282') + limb('M98 306 L94 404') + limb('M142 306 L146 404') +
    R(106, 98, 28, 28, 6, SKIN) + P('M74 120 Q120 108 166 120 Q186 126 186 150 L182 250 Q180 300 160 316 Q120 334 80 316 Q60 300 58 250 L54 150 Q54 126 74 120Z', IN) +
    Cc(120, 62, 46, SKIN) + P('M76 52 Q80 14 120 12 Q162 14 166 52 Q150 30 120 30 Q90 30 76 52Z', '#5b3a1e') +
    Cc(103, 86, 3.6, OL, NS) + Cc(137, 86, 3.6, OL, NS) + P('M110 97 Q120 104 130 97', 'none', st(3)) + Cc(94, 96, 5, '#f59e8b', NS + ' opacity=".6"') + Cc(146, 96, 5, '#f59e8b', NS + ' opacity=".6"');
  // [المفتاح، المركز، مسافة القبول، الرسم(تعبئة؟)]
  const ORG = {
    brain: { c: [120, 48], tol: 34, d: (f) => P('M90 54 Q86 30 104 26 Q112 16 126 22 Q144 16 150 32 Q158 46 148 60 Q138 70 120 66 Q98 70 90 54Z', f ? '#f9a8d4' : 'none', f ? '' : 'stroke-dasharray="6 5" ' + st(2.5)) + (f ? P('M102 36 Q110 42 104 50 M116 28 Q122 38 116 46 Q124 52 120 60 M132 30 Q128 40 136 46 M140 50 Q132 54 130 62', 'none', st(2).replace(OL, '#be185d')) : '') },
    lungs: { c: [120, 162], tol: 30, d: (f) => (f ? P('M120 118 L120 140 M120 140 Q112 142 108 150 M120 140 Q128 142 132 150', 'none', st(4).replace(OL, '#94a3b8')) : '') + P('M112 136 Q86 130 80 164 Q78 196 106 196 Q114 196 114 182Z', f ? '#fb8f9b' : 'none', f ? '' : 'stroke-dasharray="6 5" ' + st(2.5)) + P('M128 136 Q154 130 160 164 Q162 196 134 196 Q126 196 126 182Z', f ? '#fb8f9b' : 'none', f ? '' : 'stroke-dasharray="6 5" ' + st(2.5)) },
    heart: { c: [130, 168], tol: 22, d: (f) => P('M130 182 C108 168 112 150 122 150 C127 150 130 154 130 157 C130 154 133 150 138 150 C148 150 152 168 130 182Z', f ? '#e11d48' : 'none', f ? '' : 'stroke-dasharray="5 4" ' + st(2.5)) + (f ? P('M124 156 Q126 152 129 154', 'none', 'stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".7"') : '') },
    kidneys: { c: [120, 238], tol: 34, d: (f) => [82, 158].map((x, i) => P(i ? 'M' + (x - 7) + ' 230 Q' + (x + 10) + ' 222 ' + (x + 10) + ' 242 Q' + (x + 10) + ' 260 ' + (x - 6) + ' 254 Q' + x + ' 242 ' + (x - 7) + ' 230Z' : 'M' + (x + 7) + ' 230 Q' + (x - 10) + ' 222 ' + (x - 10) + ' 242 Q' + (x - 10) + ' 260 ' + (x + 6) + ' 254 Q' + x + ' 242 ' + (x + 7) + ' 230Z', f ? '#b45353' : 'none', f ? '' : 'stroke-dasharray="5 4" ' + st(2.5))).join('') },
    liver: { c: [104, 212], tol: 24, d: (f) => P('M76 206 Q100 194 142 200 Q138 214 116 224 Q90 232 76 220Z', f ? '#a3412f' : 'none', f ? '' : 'stroke-dasharray="6 5" ' + st(2.5)) },
    stomach: { c: [150, 216], tol: 22, d: (f) => P('M140 200 Q162 194 166 214 Q168 236 150 238 Q136 238 132 228 Q146 228 150 220 Q148 210 140 210Z', f ? '#f9a8d4' : 'none', f ? '' : 'stroke-dasharray="5 4" ' + st(2.5)) },
    intestines: { c: [120, 274], tol: 28, d: (f) => P('M86 252 Q86 244 96 244 L144 244 Q154 244 154 252 L154 294 Q154 302 146 302 L130 302 L130 296 L146 296 L146 252 L94 252 L94 296 L110 296 L110 302 L94 302 Q86 302 86 294Z', f ? '#f4a582' : 'none', f ? '' : 'stroke-dasharray="6 5" ' + st(2.5)) + (f ? P('M102 262 Q110 256 118 262 Q126 268 134 262 Q140 258 138 270 Q130 280 120 274 Q110 268 104 276 Q100 284 110 288 Q122 292 132 286', '#f9c2a0', st(2.5)) : '') },
    bladder: { c: [120, 312], tol: 18, d: (f) => P('M120 322 Q106 322 106 310 Q106 300 120 300 Q134 300 134 310 Q134 322 120 322Z', f ? '#fde047' : 'none', f ? '' : 'stroke-dasharray="4 4" ' + st(2.5)) }
  };
  G2.bodyOrgans = ORG;
  const Z = ['kidneys', 'liver', 'stomach', 'intestines', 'bladder', 'lungs', 'heart', 'brain']; // ترتيب الرسم
  const mini = (k) => { const o = ORG[k], c = o.c, r = k === 'brain' || k === 'lungs' || k === 'intestines' || k === 'kidneys' ? 44 : 30; return G2.svg((c[0] - r) + ' ' + (c[1] - r) + ' ' + 2 * r + ' ' + 2 * r, o.d(true), 'g2-org-ico'); };

  K.app._S.g2_body = function (el, prm) {
    const ctx = G2.frame(el, 'body', prm), D = G2.C().body, band = ctx.band;
    const set = band === 1 ? ['brain', 'heart', 'lungs', 'stomach'] : band === 2 ? ['brain', 'heart', 'lungs', 'stomach', 'liver', 'intestines'] : Object.keys(ORG);
    let mistakes = 0, placed = new Set();
    ctx.prog('1 / 2');
    ctx.body.innerHTML = '<div class="g2-body-q"></div><div class="g2-body-wrap">' + G2.svg('0 0 240 420', BODY + '<g class="g2-ghosts">' + (band < 3 ? Z.filter((k) => set.includes(k)).map((k) => '<g data-g="' + k + '">' + ORG[k].d(false) + '</g>').join('') : '') + '</g><g class="g2-placed"></g>', 'g2-body-svg') + '</div>' +
      '<div class="g2-tray">' + U.shuffle(set).map((k) => '<button class="g2-org" data-o="' + k + '">' + mini(k) + '<b>' + h(D.organs[k].n) + '</b></button>').join('') + '</div>';
    const svg = $('.g2-body-svg', ctx.body), tray = $('.g2-tray', ctx.body), qEl = $('.g2-body-q', ctx.body);
    qEl.textContent = 'اسحب كل عضو إلى مكانه'; ctx.auto([ctx.meta.intro]);
    let sel = null;
    function place(card, x, y) {
      const k = card.dataset.o, o = ORG[k], pt = G2.svgPt(svg, x, y);
      if (Math.hypot(pt.x - o.c[0], pt.y - o.c[1]) <= o.tol + (band === 1 ? 10 : 0)) {
        placed.add(k); card.remove(); U.sfx('correct');
        const g = $('[data-g="' + k + '"]', svg); if (g) g.remove();
        $('.g2-placed', svg).innerHTML = Z.filter((z) => placed.has(z)).map((z) => '<g class="g2-o' + (z === k ? ' pop' : '') + '" data-o="' + z + '" style="transform-origin:' + ORG[z].c[0] + 'px ' + ORG[z].c[1] + 'px">' + ORG[z].d(true) + '</g>').join('');
        qEl.textContent = D.organs[k].f; G2.speak([D.organs[k].n, D.organs[k].f]);
        if (placed.size === set.length) ctx.later(quiz, 600);
      } else { mistakes++; U.sfx('wrong'); G2.flash(card, 'bad', 500); G2.speak([D.wrongPlace]); }
    }
    G2.drag(tray, '.g2-org', {
      onTap: (c) => { $$('.g2-org.sel', tray).forEach((x) => x.classList.remove('sel')); if (sel === c) { sel = null; return; } sel = c; c.classList.add('sel'); },
      onDrop: (c, x, y) => { $$('.g2-org.sel', tray).forEach((q) => q.classList.remove('sel')); sel = null; const r = svg.getBoundingClientRect(); if (x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) place(c, x, y); else U.sfx('select'); }
    });
    svg.addEventListener('pointerup', (e) => { if (sel && sel.isConnected && !quizOn) { const c = sel; sel = null; c.classList.remove('sel'); place(c, e.clientX, e.clientY); } });
    // الجولة الثانية: المس العضو حسب وظيفته
    let quizOn = false;
    function quiz() {
      // انتظر انتهاء قراءة وظيفة آخر عضو قبل البدء
      if (K.audio.speaking) { ctx.later(quiz, 500); return; }
      quizOn = true; tray.innerHTML = ''; ctx.prog('2 / 2');
      const qs = U.shuffle(set).slice(0, band + 2); let qi = 0, tries = 0, qBusy = true;
      function ask() {
        if (qi >= qs.length) return ctx.result(G2.stars(mistakes, 1, 4), 'ركّبت ' + set.length + ' أعضاء وعرفت وظائفها.');
        tries = 0; qBusy = false; const k = qs[qi]; ctx.root.__g2 = { quiz: k }; qEl.textContent = D.organs[k].q; qEl.classList.add('ask'); ctx.auto([D.organs[k].q]);
      }
      svg.addEventListener('pointerdown', (e) => {
        if (qi >= qs.length || qBusy) return; e.preventDefault(); const k = qs[qi];
        let g = e.target.closest('[data-o]'); let hitK = g && g.dataset.o;
        if (!hitK) { const pt = G2.svgPt(svg, e.clientX, e.clientY); let bd = 22; set.forEach((z) => { const d = Math.hypot(pt.x - ORG[z].c[0], pt.y - ORG[z].c[1]); if (d < bd) { bd = d; hitK = z; } }); }
        if (!hitK) return;
        const node = $('.g2-o[data-o="' + hitK + '"]', svg);
        if (hitK === k) { U.sfx('correct'); G2.flash(node, 'pop', 700); G2.speak([G2.praise(), D.organs[k].n]); qi++; qBusy = true; ctx.later(ask, 1500); }
        else { tries++; mistakes++; U.sfx('wrong'); G2.flash(node, 'bad', 500); G2.speak([D.organs[hitK].n, G2.C().say.tryAgain]); if (tries >= 2) G2.flash($('.g2-o[data-o="' + k + '"]', svg), 'hint', 1800); }
      });
      G2.speak([D.quiz], { onDone: () => ctx.later(ask, 200) });
      qEl.textContent = D.quiz;
    }
  };
})();
/* ---------- 6) المتجر الصغير: ادفع، احسب الباقي، تسوّق بميزانية ---------- */
(function () {
  const G2 = K.g2, U = K.ui, h = G2.h, $ = G2.$, $$ = G2.$$;
  const { P, R, Cc, E, NS, st, OL } = G2;
  // عملة عامة بلا اسم دولة: قطع معدنية 1، 2، 5، 10 وأوراق 20، 50، 100
  const MONEY = {
    1: { coin: 1, f: '#d08b4f', r: 15 }, 2: { coin: 1, f: '#cbd2da', r: 17 }, 5: { coin: 1, f: '#eac54f', r: 19 }, 10: { coin: 1, f: '#eac54f', ring: '#cbd2da', r: 21 },
    20: { f: '#86d39b' }, 50: { f: '#8cc3f2' }, 100: { f: '#c4b0f5' }
  };
  G2.money = function (v) {
    const m = MONEY[v];
    if (m.coin) return G2.svg('0 0 48 48', (m.ring ? Cc(24, 24, m.r, m.ring) + Cc(24, 24, m.r - 6, m.f, st(2)) : Cc(24, 24, m.r, m.f)) + Cc(24, 24, m.r - 3.5, 'none', 'stroke="#fff" stroke-width="1.5" opacity=".6"') +
      '<text x="24" y="25" text-anchor="middle" dominant-baseline="central" font-size="' + (v >= 10 ? 15 : 17) + '" font-weight="800" fill="' + OL + '" font-family="Tajawal, sans-serif">' + v + '</text>', 'g2-coin c' + v);
    return G2.svg('0 0 88 48', R(3, 5, 82, 38, 6, m.f) + R(9, 11, 70, 26, 4, 'none', 'stroke="#fff" stroke-width="2" opacity=".8"') + Cc(26, 24, 9, 'rgba(255,255,255,.55)', NS) + '<polygon points="' + G2.starPts(26, 24, 6, 2.6) + '" fill="' + OL + '" opacity=".35"/>' +
      '<text x="58" y="25" text-anchor="middle" dominant-baseline="central" font-size="18" font-weight="800" fill="' + OL + '" font-family="Tajawal, sans-serif">' + v + '</text>', 'g2-note n' + v);
  };
  const tag = (p) => '<span class="g2-tag">' + p + '</span>';

  K.app._S.g2_shop = function (el, prm) {
    const ctx = G2.frame(el, 'shop', prm), D = G2.C().shop, band = ctx.band, SAY = G2.C().say;
    const keys = Object.keys(D.items);
    const palette = band === 1 ? [1, 2, 5] : band === 2 ? [1, 2, 5, 10, 20] : [1, 2, 5, 10, 20, 50];
    const plan = band === 1 ? ['pay', 'pay', 'pay', 'two', 'pay'] : band === 2 ? ['pay', 'two', 'change', 'pay', 'change'] : ['pay', 'change', 'budget', 'change', 'budget'];
    let ri = 0, mistakes = 0;
    function gen(kind) {
      const it = U.pick(keys);
      if (kind === 'pay') { const p = band === 1 ? G2.rint(2, 10) : band === 2 ? G2.rint(11, 45) : G2.rint(30, 95); return { kind, it, price: p, need: p }; }
      if (kind === 'two') { const p = band === 1 ? G2.rint(2, 5) : G2.rint(6, 20); return { kind, it, price: p, need: p * 2 }; }
      if (kind === 'change') { const have = band === 2 ? U.pick([20, 50]) : U.pick([50, 100]); const p = G2.rint(Math.ceil(have * 0.35), have - 3); return { kind, it, price: p, have, need: have - p }; }
      // budget: مجموعة جزئية مجموعها يساوي الميزانية تمامًا
      const its = U.shuffle(keys).slice(0, 6).map((k) => ({ k, p: G2.rint(5, 35) }));
      const sub = U.shuffle(its).slice(0, G2.rint(2, 3)); return { kind, its, budget: sub.reduce((a, b) => a + b.p, 0) };
    }
    function play() {
      if (ri >= plan.length) return ctx.result(G2.stars(mistakes, 1, 4), 'أنجزت ' + plan.length + ' عمليات شراء.');
      const q = gen(plan[ri]); ctx.prog((ri + 1) + ' / ' + plan.length);
      ctx.root.__g2 = q;
      if (q.kind === 'budget') return budget(q);
      let paid = [];
      const head = q.kind === 'change'
        ? '<div class="g2-shop-item">' + G2.icon(q.it) + tag(q.price) + '</div><div class="g2-shop-info"><b>' + h(D.items[q.it]) + '</b><span>دفعت: ' + G2.money(q.have) + '</span><span class="g2-shop-ask">كم الباقي؟</span></div>'
        : '<div class="g2-shop-item' + (q.kind === 'two' ? ' two' : '') + '">' + G2.icon(q.it) + (q.kind === 'two' ? G2.icon(q.it) : '') + tag(q.price) + '</div><div class="g2-shop-info"><b>' + (q.kind === 'two' ? 'قطعتان من: ' : '') + h(D.items[q.it]) + '</b><span>' + (q.kind === 'two' ? 'السعر ' + q.price + ' للقطعة' : 'السعر: ' + q.price) + '</span></div>';
      ctx.body.innerHTML = '<div class="g2-shop-top">' + head + '</div>' +
        '<div class="g2-shop-tray" aria-label="صندوق الدفع"><span class="g2-shop-lbl">' + (q.kind === 'change' ? 'الباقي' : 'الصندوق') + '</span><div class="g2-shop-in"></div><span class="g2-shop-sum">0</span></div>' +
        '<div class="g2-shop-pal">' + palette.map((v) => '<button class="g2-money" data-v="' + v + '" aria-label="' + v + '">' + G2.money(v) + '</button>').join('') + '</div>' +
        '<button class="btn primary huge g2-shop-go">✔ ' + (q.kind === 'change' ? 'أعطِ الباقي' : 'ادفع') + '</button>';
      const tray = $('.g2-shop-tray', ctx.body), inBox = $('.g2-shop-in', ctx.body), sum = $('.g2-shop-sum', ctx.body);
      const draw = () => { inBox.innerHTML = paid.map((v, i) => '<button class="g2-paid" data-i="' + i + '" aria-label="إرجاع ' + v + '">' + G2.money(v) + '</button>').join(''); sum.textContent = paid.reduce((a, b) => a + b, 0); };
      const add = (v) => { if (paid.length >= 24) return; paid.push(v); paid.sort((a, b) => b - a); U.sfx('points'); draw(); G2.flash(tray, 'in', 300); };
      G2.drag($('.g2-shop-pal', ctx.body), '.g2-money', { onTap: (b) => add(+b.dataset.v), onDrop: (b, x, y, t) => { if (t && t.closest('.g2-shop-tray')) add(+b.dataset.v); } });
      inBox.addEventListener('click', (e) => { const b = e.target.closest('.g2-paid'); if (!b) return; paid.splice(+b.dataset.i, 1); U.sfx('select'); draw(); });
      const say = q.kind === 'change' ? [D.youHave, String(q.have), D.price, String(q.price), D.change] : q.kind === 'two' ? [D.two, D.items[q.it], D.price, String(q.price)] : [D.pay, D.items[q.it], D.price, String(q.price)];
      ctx.auto(ri === 0 ? [ctx.meta.intro].concat(say) : say);
      $('.g2-shop-go', ctx.body).onclick = () => {
        const s = paid.reduce((a, b) => a + b, 0);
        if (s === q.need) { U.sfx('correct'); G2.speak([D.paid]); tray.classList.add('ok'); $('.g2-shop-go', ctx.body).disabled = true; ctx.later(() => { ri++; play(); }, 1500); }
        else { mistakes++; U.sfx('wrong'); G2.flash(tray, 'bad', 500); G2.speak([s > q.need ? D.tooMuch : D.tooLittle]); }
      };
    }
    function budget(q) {
      const chosen = new Set();
      ctx.body.innerHTML = '<div class="g2-shop-budget"><span>الميزانية: <b class="g2-big">' + q.budget + '</b></span><span>المجموع: <b class="g2-big g2-shop-total">0</b></span></div>' +
        '<div class="g2-shop-grid">' + q.its.map((it, i) => '<button class="g2-shop-pick" data-i="' + i + '">' + G2.icon(it.k) + '<b>' + h(D.items[it.k]) + '</b>' + tag(it.p) + '</button>').join('') + '</div>' +
        '<button class="btn primary huge g2-shop-go">🛒 اشترِ</button>';
      const tot = $('.g2-shop-total', ctx.body);
      $$('.g2-shop-pick', ctx.body).forEach((b) => b.onclick = () => { const i = +b.dataset.i; if (chosen.has(i)) chosen.delete(i); else chosen.add(i); b.classList.toggle('on'); U.sfx('select'); const s = [...chosen].reduce((a, j) => a + q.its[j].p, 0); tot.textContent = s; tot.classList.toggle('over', s > q.budget); });
      ctx.auto([D.budget, D.budgetLbl, String(q.budget)]);
      $('.g2-shop-go', ctx.body).onclick = () => {
        const s = [...chosen].reduce((a, j) => a + q.its[j].p, 0);
        if (s === q.budget && chosen.size) { U.sfx('correct'); G2.speak([D.paid]); $('.g2-shop-go', ctx.body).disabled = true; ctx.later(() => { ri++; play(); }, 1500); }
        else { mistakes++; U.sfx('wrong'); G2.speak([s > q.budget ? D.budgetOver : D.budgetUnder]); }
      };
    }
    play();
  };
})();
/* ---------- 7) مختبر العلوم: يطفو أم يغوص، خلط الألوان، حالات الماء، المغناطيس ---------- */
(function () {
  const G2 = K.g2, U = K.ui, h = G2.h, $ = G2.$, $$ = G2.$$;
  const { P, R, Cc, E, NS, st, OL } = G2;
  const PAINT = { red: '#ef2b2d', yellow: '#ffd60a', blue: '#1e66f5', white: '#ffffff', orange: '#ff8c1a', green: '#2fb344', purple: '#8e44ad', pink: '#ff8fb1', sky: '#7cc3ff', brown: '#8b5a2b', lemon: '#fff3a3', mud: '#7d6b5d' };
  const MIXES = { 'red+yellow': 'orange', 'blue+yellow': 'green', 'blue+red': 'purple', 'red+white': 'pink', 'blue+white': 'sky', 'white+yellow': 'lemon', 'blue+red+yellow': 'brown' };
  const nest = (k, x, y, s) => '<svg x="' + x + '" y="' + y + '" width="' + s + '" height="' + s + '" viewBox="0 0 64 64">' + G2.ICON[k]() + '</svg>';

  K.app._S.g2_lab = function (el, prm) {
    const ctx = G2.frame(el, 'lab', prm), D = G2.C().lab, band = ctx.band, SAY = G2.C().say;
    const res = []; const steps = ['float', 'mix', 'water', 'magnet']; let si = 0;
    const nextStep = (r) => { res.push(r); si++; if (si < steps.length) run(); else finish(); };
    function run() { ctx.prog((si + 1) + ' / 4'); ({ float: floatExp, mix: mixExp, water: waterExp, magnet: magnetExp })[steps[si]](); }
    function finish() { const ok = res.reduce((a, r) => a + r.ok, 0), n = res.reduce((a, r) => a + r.n, 0); const q = ok / n; ctx.result(q >= 0.85 ? 3 : q >= 0.6 ? 2 : 1, 'أجريت 4 تجارب علمية. النتائج الصحيحة: ' + ok + ' من ' + n + '.'); }
    const title = (t) => '<h3 class="g2-lab-t">' + h(t) + '</h3>';

    /* ---- يطفو أم يغوص ---- */
    function floatExp() {
      const n = [3, 4, 6][band - 1]; const items = U.shuffle(D.float.items.filter((x) => x[0] !== 'coin' || band > 1)); const list = [];
      const fl = items.filter((x) => x[2]), sk = items.filter((x) => !x[2]); for (let i = 0; i < n; i++) list.push((i % 2 ? sk : fl)[Math.floor(i / 2)]);
      const objs = U.shuffle(list); let i = 0, ok = 0;
      ctx.body.innerHTML = title(D.titles.float) + '<div class="g2-tank">' + G2.svg('0 0 300 170', R(14, 8, 272, 154, 14, '#e9f7ff') + R(16, 62, 268, 98, 12, '#4fb3f6', NS) + P('M16 62 Q50 56 84 62 T152 62 T220 62 T284 62', 'none', 'stroke="#d6f0ff" stroke-width="3"') + R(14, 8, 272, 154, 14, 'none', st(4)) + '<g class="g2-in"></g>', 'g2-tank-svg') + '</div><div class="g2-lab-card"></div>';
      const tank = $('.g2-tank', ctx.body), card = $('.g2-lab-card', ctx.body), gIn = $('.g2-in', ctx.body);
      function show() {
        if (i >= objs.length) return nextStep({ ok: ok, n: objs.length });
        const o = objs[i]; let guess = null, dropped = false; ctx.root.__g2 = { exp: 'float', floats: o[2] };
        card.innerHTML = '<div class="g2-lab-obj">' + G2.icon(o[0]) + '<b>' + h(o[1]) + '</b></div><div class="g2-lab-guess"><button class="btn" data-g="1">⬆️ ' + h(D.float.floats) + '</button><button class="btn" data-g="0">⬇️ ' + h(D.float.sinks) + '</button></div><p class="g2-lab-hint muted small"></p>';
        ctx.auto(i === 0 ? [D.titles.float, D.float.ask, o[1]] : [o[1]]); ctx.setSay([D.float.ask, o[1]]);
        const objEl = $('.g2-lab-obj', card);
        $$('[data-g]', card).forEach((b) => b.onclick = () => {
          if (guess != null) return; guess = b.dataset.g === '1'; b.classList.add('primary'); $$('[data-g]', card).forEach((x) => x.disabled = x !== b);
          objEl.classList.add('g2-dragme'); $('.g2-lab-hint', card).textContent = 'اسحبه إلى الماء، أو المسه.'; U.sfx('select');
        });
        const drop = () => {
          if (guess == null || dropped) return; dropped = true; objEl.classList.remove('g2-dragme'); objEl.classList.add('g2-gone');
          const x = 30 + (i % 6) * 42 + (i >= 6 ? 20 : 0), y = o[2] ? 40 : 122;
          gIn.insertAdjacentHTML('beforeend', '<g class="g2-fall' + (o[2] ? ' bob' : '') + '" style="transform:translate(' + x + 'px,-40px)">' + nest(o[0], 0, 0, 36) + '</g>');
          const g = gIn.lastElementChild; requestAnimationFrame(() => requestAnimationFrame(() => { g.style.transform = 'translate(' + x + 'px,' + y + 'px)'; }));
          const right = guess === o[2]; if (right) ok++;
          ctx.later(() => { U.sfx(right ? 'correct' : 'wrong'); card.insertAdjacentHTML('beforeend', '<div class="g2-lab-res ' + (right ? 'ok' : 'no') + '"><b>' + (o[2] ? '⬆️ ' + h(D.float.floats) : '⬇️ ' + h(D.float.sinks)) + '</b> ' + h(o[3]) + '</div>');
            G2.speak([right ? D.float.good : D.float.bad, o[3]], { onDone: () => ctx.later(() => { i++; show(); }, 700) }); }, 1000);
        };
        G2.drag(card, '.g2-lab-obj.g2-dragme', { onTap: drop, onDrop: (s, x, y, t) => { if (t && t.closest('.g2-tank')) drop(); } });
        tank.onclick = () => { if (guess != null) drop(); };
      }
      show();
    }

    /* ---- خلط الألوان ---- */
    function mixExp() {
      const T = D.mix; const pool = band === 1 ? T.targets.slice(0, 2) : band === 2 ? T.targets.slice(0, 3) : U.shuffle(T.targets).slice(0, 3);
      const targets = U.shuffle(pool); const pots = band === 3 ? ['red', 'yellow', 'blue', 'white'] : ['red', 'yellow', 'blue'];
      let ti = 0, ok = 0;
      ctx.body.innerHTML = title(D.titles.mix) + '<div class="g2-mix"><div class="g2-mix-target"></div><div class="g2-bowl">' + G2.svg('0 0 200 130', E(100, 40, 86, 18, '#f1f5f9') + '<ellipse class="g2-paintfill" cx="100" cy="44" rx="74" ry="13" fill="#f8fafc"/>' + P('M14 40 Q20 118 100 120 Q180 118 186 40', '#fff') + E(100, 40, 86, 18, 'none') + P('M40 70 Q60 100 100 104', 'none', 'stroke="#e2e8f0" stroke-width="5" stroke-linecap="round"'), 'g2-bowl-svg') + '<div class="g2-drops"></div></div>' +
        '<div class="g2-pots">' + pots.map((c) => '<button class="g2-pot" data-c="' + c + '" aria-label="' + h(T.colors[c]) + '">' + G2.svg('0 0 64 64', P('M14 22 L50 22 L46 58 L18 58Z', '#fff') + E(32, 22, 18, 6, PAINT[c]) + P('M18 26 Q32 34 46 26 L45 36 Q32 42 19 36Z', PAINT[c], NS)) + '<b>' + h(T.colors[c].replace('ال', '')) + '</b></button>').join('') + '</div></div>';
      const fill = $('.g2-paintfill', ctx.body), drops = $('.g2-drops', ctx.body), tgt = $('.g2-mix-target', ctx.body);
      let mix = [], first = true, locked = false;
      function show() {
        if (ti >= targets.length) return nextStep({ ok: ok, n: targets.length });
        const t = targets[ti]; ctx.root.__g2 = { exp: 'mix', need: t[2] }; mix = []; first = true; locked = false; fill.setAttribute('fill', '#f8fafc'); drops.innerHTML = '';
        tgt.innerHTML = '<span>' + h(T.make.replace(/^اصنع /, 'اصنع ')) + ':</span><i style="background:' + PAINT[t[0]] + '"></i><b>' + h(t[1]) + '</b>' + (t[2].length === 3 ? '<small>(٣ ألوان)</small>' : '');
        ctx.auto(ti === 0 ? [D.titles.mix, T.ask, T.make, t[1]] : [T.make, t[1]]); ctx.setSay([T.ask, T.make, t[1]]);
      }
      function add(c) {
        if (locked || mix.includes(c)) return; const t = targets[ti]; mix.push(c); U.sfx('select');
        drops.insertAdjacentHTML('beforeend', '<i style="background:' + PAINT[c] + '"></i>');
        const key = mix.slice().sort().join('+'); const made = MIXES[key];
        fill.setAttribute('fill', mix.length === 1 ? PAINT[c] : PAINT[made || 'mud']);
        const need = t[2].slice().sort().join('+');
        if (key === need) { locked = true; if (first) ok++; U.sfx('correct'); G2.flash($('.g2-bowl', ctx.body), 'pop', 600); G2.speak([G2.praise(), t[3]], { onDone: () => ctx.later(() => { ti++; show(); }, 500) }); return; }
        const sub = mix.every((m) => t[2].includes(m));
        if (sub && mix.length < t[2].length) { if (t[2].length === 3 && mix.length === 2) G2.speak([T.three]); return; }
        if (mix.length >= 2) {
          locked = true; first = false; U.sfx('wrong'); const ex = T.targets.find((x) => x[2].slice().sort().join('+') === key);
          G2.speak(ex ? [ex[3], T.reset] : [T.reset], { onDone: () => ctx.later(() => { mix = []; locked = false; fill.setAttribute('fill', '#f8fafc'); drops.innerHTML = ''; }, 300) });
        }
      }
      G2.drag($('.g2-pots', ctx.body), '.g2-pot', { onTap: (b) => add(b.dataset.c), onDrop: (b, x, y, t) => { if (t && t.closest('.g2-bowl')) add(b.dataset.c); } });
      show();
    }

    /* ---- حالات الماء ---- */
    function waterExp() {
      const T = D.water; const base = U.shuffle(['melt', 'boil', 'freeze']); const tasks = band === 1 ? ['melt', 'boil'] : band === 2 ? base : [base[0], 'zero', 'hundred'];
      const START = { melt: -15, boil: 25, freeze: 25, zero: 40, hundred: 50 };
      let ti = 0, ok = 0;
      ctx.body.innerHTML = title(D.titles.water) + '<div class="g2-water"><div class="g2-beaker"></div><div class="g2-thermo">' + G2.svg('0 0 80 220', R(20, 8, 20, 176, 10, '#fff') + Cc(30, 192, 18, '#ef4444') + '<rect class="g2-merc" x="25" y="100" width="10" height="90" rx="5" fill="#ef4444"/>' +
        [-20, 0, 20, 40, 60, 80, 100, 120].map((v) => { const y = 176 - (v + 20) * 160 / 140; return P('M40 ' + y + ' L48 ' + y, 'none', st(2)) + '<text x="50" y="' + (y + 4) + '" font-size="11" fill="' + OL + '" font-family="sans-serif">' + v + '</text>'; }).join(''), 'g2-thermo-svg') + '</div></div>' +
        '<div class="g2-water-task"></div><div class="g2-water-ctl"><button class="btn icon" data-d="-5" aria-label="أبرد">❄️</button><input type="range" min="-20" max="120" step="5" class="g2-range" aria-label="درجة الحرارة"><button class="btn icon" data-d="5" aria-label="أسخن">🔥</button></div><div class="g2-temp"><b></b> درجة مئوية</div>';
      const beaker = $('.g2-beaker', ctx.body), rng = $('.g2-range', ctx.body), merc = $('.g2-merc', ctx.body), tempEl = $('.g2-temp b', ctx.body), task = $('.g2-water-task', ctx.body);
      const stateOf = (t) => (t <= 0 ? 'ice' : t >= 100 ? 'steam' : 'liquid');
      let shown = null, first = true, locked = false;
      function render(t) {
        const y = 176 - (t + 20) * 160 / 140; merc.setAttribute('y', y.toFixed(1)); merc.setAttribute('height', (190 - y).toFixed(1)); tempEl.textContent = t;
        const s = stateOf(t); if (s === shown) return; shown = s;
        const glass = P('M30 30 L30 180 Q30 196 46 196 L154 196 Q170 196 170 180 L170 30', 'rgba(255,255,255,.5)') + P('M24 30 L176 30', 'none');
        let inner = '';
        if (s === 'ice') inner = R(34, 150, 132, 42, 10, '#d7f0ff', NS) + [[48, 120], [96, 128], [130, 112], [66, 156], [116, 154]].map((q) => R(q[0], q[1], 32, 30, 7, '#bfe9ff', st(2.5)) + P('M' + (q[0] + 6) + ' ' + (q[1] + 8) + ' L' + (q[0] + 12) + ' ' + (q[1] + 6), 'none', 'stroke="#fff" stroke-width="3" stroke-linecap="round"')).join('');
        else if (s === 'liquid') inner = P('M32 90 Q66 84 100 90 T168 90 L168 180 Q168 194 154 194 L46 194 Q32 194 32 180Z', '#4fb3f6', NS);
        else inner = P('M32 120 Q66 114 100 120 T168 120 L168 180 Q168 194 154 194 L46 194 Q32 194 32 180Z', '#4fb3f6', NS) + [[60, 170, 6], [96, 150, 5], [130, 176, 7], [146, 140, 4], [78, 136, 4]].map((q) => Cc(q[0], q[1], q[2], 'rgba(255,255,255,.7)', 'stroke="#d6f0ff" stroke-width="1.5"')).join('') +
          '<g class="g2-steam">' + [60, 100, 140].map((x) => P('M' + x + ' 100 Q' + (x - 12) + ' 80 ' + x + ' 62 Q' + (x + 12) + ' 44 ' + x + ' 24', 'none', 'stroke="#cbd5e1" stroke-width="6" stroke-linecap="round" opacity=".85"')).join('') + '</g>';
        const flame = t >= 60 ? P('M86 214 Q100 186 114 214Z', '#fb923c', st(2)) : '';
        beaker.innerHTML = G2.svg('0 0 200 220', inner + glass + flame, 'g2-beaker-svg') + '<span class="g2-state">' + h(T.states[s].replace(/[.:].*$/, '')) + '</span>';
      }
      const goal = (k, t) => (k === 'melt' ? t > 0 && t < 100 : k === 'boil' ? t >= 100 : k === 'freeze' ? t <= 0 : k === 'zero' ? t === 0 : t === 100);
      let lastState = null, chk = null;
      function check(final) {
        const t = +rng.value; render(t); const s = stateOf(t);
        if (s !== lastState && lastState) G2.speak([T.states[s]]); lastState = s;
        clearTimeout(chk); if (locked) return;
        chk = setTimeout(() => { if (!ctx.alive() || locked) return; const k = tasks[ti], v = +rng.value;
          if (goal(k, v)) { locked = true; if (first) ok++; U.sfx('correct'); const fact = k === 'freeze' || k === 'zero' ? T.factFreeze : k === 'melt' ? T.factMelt : T.factBoil;
            G2.speak([G2.praise(), T.states[stateOf(v)], fact], { onDone: () => ctx.later(() => { ti++; show(); }, 500) });
          } else if (final && (k === 'zero' || k === 'hundred') && stateOf(v) === (k === 'zero' ? 'ice' : 'steam')) { first = false; }
        }, final ? 500 : 1100);
      }
      function show() {
        if (ti >= tasks.length) return nextStep({ ok: ok, n: tasks.length });
        const k = tasks[ti]; ctx.root.__g2 = { exp: 'water', task: k }; first = true; locked = false; rng.value = START[k]; shown = null; lastState = stateOf(START[k]); render(START[k]);
        task.textContent = T.tasks[k]; ctx.auto(ti === 0 ? [D.titles.water, T.ask, T.tasks[k]] : [T.tasks[k]]); ctx.setSay([T.ask, T.tasks[k]]);
      }
      rng.addEventListener('input', () => check(false)); rng.addEventListener('change', () => check(true));
      $$('[data-d]', ctx.body).forEach((b) => b.onclick = () => { rng.value = Math.max(-20, Math.min(120, +rng.value + +b.dataset.d)); check(true); });
      show();
    }

    /* ---- المغناطيس ---- */
    function magnetExp() {
      const T = D.magnet; const n = [4, 6, 8][band - 1]; const yes = U.shuffle(T.items.filter((x) => x[2])), no = U.shuffle(T.items.filter((x) => !x[2]));
      const list = U.shuffle(yes.slice(0, Math.ceil(n / 2)).concat(no.slice(0, Math.floor(n / 2))));
      const where = {}; let sel = null; ctx.root.__g2 = { exp: 'magnet', list: list.map((o) => o[2]) };
      ctx.body.innerHTML = title(D.titles.magnet) + '<div class="g2-mag-items">' + list.map((o, i) => '<button class="g2-mag-it" data-i="' + i + '">' + G2.icon(o[0]) + '<b>' + h(o[1]) + '</b></button>').join('') + '</div>' +
        '<div class="g2-bins"><div class="g2-bin" data-b="1"><span>' + G2.icon('magnet') + h(T.yes) + '</span><div class="g2-bin-in"></div></div><div class="g2-bin" data-b="0"><span>🚫 ' + h(T.no) + '</span><div class="g2-bin-in"></div></div></div>' +
        '<button class="btn primary huge g2-mag-go" hidden>🧲 ' + h(T.test) + '</button>';
      const itemsBox = $('.g2-mag-items', ctx.body), go = $('.g2-mag-go', ctx.body);
      ctx.auto([D.titles.magnet, T.ask]); ctx.setSay([T.ask]);
      const put = (it, b) => { const i = +it.dataset.i; where[i] = b; $('.g2-bin[data-b="' + b + '"] .g2-bin-in', ctx.body).appendChild(it); it.classList.remove('sel'); U.sfx('select'); go.hidden = Object.keys(where).length < list.length; };
      const root = ctx.body;
      G2.drag(root, '.g2-mag-it', {
        onTap: (it) => { if (go.disabled) return; $$('.g2-mag-it.sel', root).forEach((x) => x.classList.remove('sel')); sel = it; it.classList.add('sel'); },
        onDrop: (it, x, y, t) => { if (go.disabled) return; const b = t && t.closest('.g2-bin'); if (b) put(it, +b.dataset.b); }
      });
      $$('.g2-bin', root).forEach((b) => b.addEventListener('click', (e) => { if (sel && !e.target.closest('.g2-mag-it')) { put(sel, +b.dataset.b); sel = null; } }));
      go.onclick = () => {
        go.disabled = true; let ok = 0;
        const cards = $$('.g2-mag-it', root);
        cards.forEach((c, k) => setTimeout(() => {
          if (!ctx.alive()) return; const o = list[+c.dataset.i], right = (where[+c.dataset.i] === 1) === o[2]; if (right) ok++;
          c.classList.add(o[2] ? 'stuck' : 'stay', right ? 'ok' : 'no'); c.insertAdjacentHTML('beforeend', '<em>' + (o[2] ? '🧲 ' + h(T.yes) : h(T.no)) + '</em>'); U.sfx(o[2] ? 'points' : 'select');
          if (k === cards.length - 1) ctx.later(() => { U.sfx(ok === list.length ? 'correct' : 'wrong'); G2.speak([T.fact], { onDone: () => ctx.later(() => nextStep({ ok: ok, n: list.length }), 600) }); }, 700);
        }, 450 * k));
      };
      void itemsBox;
    }
    run();
  };
})();
/* ---------- 8) مغامرة الألغاز: 16 لغزًا على خريطة (روبوت، ميزان، ترتيب، أنابيب) ---------- */
(function () {
  const G2 = K.g2, U = K.ui, h = G2.h, $ = G2.$, $$ = G2.$$;
  const { P, R, Cc, E, NS, st, OL } = G2;
  const TYPES = ['robot', 'balance', 'sort', 'pipes'], NLEV = 16;
  const typeIco = {
    robot: () => R(18, 20, 28, 24, 6, '#60a5fa') + Cc(26, 31, 3.5, '#fff', st(2)) + Cc(38, 31, 3.5, '#fff', st(2)) + P('M32 20 L32 12', 'none', st(3)) + Cc(32, 11, 3, '#f43f5e', st(2)) + R(22, 46, 20, 8, 3, '#94a3b8', st(2.5)),
    balance: () => P('M32 12 L32 52 M20 54 L44 54 M12 22 L52 22', 'none', st(3.5)) + P('M6 36 Q12 44 18 36Z M46 36 Q52 44 58 36Z', '#fbbf24', st(2.5)) + P('M12 22 L6 36 M12 22 L18 36 M52 22 L46 36 M52 22 L58 36', 'none', st(1.5)),
    sort: () => R(10, 36, 10, 16, 2, '#f472b6', st(2.5)) + R(27, 26, 10, 26, 2, '#a78bfa', st(2.5)) + R(44, 14, 10, 38, 2, '#34d399', st(2.5)),
    pipes: () => P('M10 22 L30 22 Q42 22 42 34 L42 54', 'none', 'stroke="' + OL + '" stroke-width="13" stroke-linecap="round" fill="none"') + P('M10 22 L30 22 Q42 22 42 34 L42 54', 'none', 'stroke="#38bdf8" stroke-width="7" stroke-linecap="round" fill="none"')
  };
  const ico = (t) => G2.svg('0 0 64 64', typeIco[t]());
  const effOf = (i, band) => Math.min(6, Math.floor(i / 4) + band);
  const ARR = { u: [-1, 0, 'M32 10 L52 34 L40 34 L40 54 L24 54 L24 34 L12 34Z'], d: [1, 0, 'M32 54 L52 30 L40 30 L40 10 L24 10 L24 30 L12 30Z'], l: [0, -1, 'M10 32 L34 12 L34 24 L54 24 L54 40 L34 40 L34 52Z'], r: [0, 1, 'M54 32 L30 12 L30 24 L10 24 L10 40 L30 40 L30 52Z'] };
  const arrow = (k, cls) => G2.svg('0 0 64 64', P(ARR[k][2], '#ff9f1c', st(3)), cls || 'g2-arr');
  const robotSVG = () => G2.svg('0 0 64 64', P('M32 14 L32 6', 'none', st(3)) + Cc(32, 6, 4, '#f43f5e', st(2)) + R(12, 14, 40, 32, 9, '#60a5fa') + R(18, 21, 28, 16, 6, '#e0f2fe', st(2.5)) + Cc(26, 29, 3.5, OL, NS) + Cc(38, 29, 3.5, OL, NS) + R(18, 46, 28, 10, 4, '#94a3b8') + Cc(22, 58, 4, '#475569', st(2)) + Cc(42, 58, 4, '#475569', st(2)), 'g2-rob');
  const chestSVG = () => G2.svg('0 0 64 64', R(8, 26, 48, 30, 5, '#b45309') + P('M8 30 Q8 12 32 12 Q56 12 56 30Z', '#d97706') + R(8, 28, 48, 6, 0, '#fbbf24', st(2.5)) + R(27, 30, 10, 12, 2, '#fde68a', st(2.5)) + Cc(48, 14, 3, '#fde047', NS) + Cc(14, 18, 2, '#fde047', NS), 'g2-chest');
  const rockSVG = () => G2.svg('0 0 64 64', P('M8 50 Q6 32 20 24 Q30 12 44 20 Q58 26 56 44 Q54 54 32 54 Q12 54 8 50Z', '#a8a29e') + P('M20 32 Q26 26 34 26', 'none', 'stroke="#e7e5e4" stroke-width="3" stroke-linecap="round"'), 'g2-rock');

  K.app._S.g2_logic = function (el, prm) {
    const ctx = G2.frame(el, 'logic', prm), D = G2.C().logic, band = ctx.band, p = ctx.p;
    p.g2 = p.g2 || {}; const prog = (p.g2.logic = p.g2.logic || { done: {} });
    const unlocked = (i) => i === 0 || prog.done[i - 1] != null;

    /* ---- الخريطة ---- */
    function map(focus) {
      ctx.prog(Object.keys(prog.done).length + ' / ' + NLEV);
      const pos = []; for (let i = 0; i < NLEV; i++) { const r = Math.floor(i / 4), c = i % 4; pos.push([r % 2 ? 56 + c * 70 : 264 - c * 70, 52 + r * 96]); }
      const path = 'M' + pos.map((q) => q.join(' ')).join(' L');
      ctx.body.innerHTML = '<div class="g2-lmap">' + G2.svg('0 0 320 420', R(0, 0, 320, 420, 24, '#fef3c7', NS) + P('M0 300 Q80 280 160 310 T320 300 L320 420 L0 420Z', '#bbf7d0', NS) + [[20, 140], [302, 236], [24, 300], [160, 404]].map((q) => R(q[0] - 3, q[1], 6, 14, 2, '#a16207', st(2)) + Cc(q[0], q[1] - 4, 12, '#4ade80', st(2.5))).join('') +
        '<svg x="236" y="372" width="60" height="44" viewBox="0 0 64 64">' + R(8, 26, 48, 30, 5, '#b45309') + P('M8 30 Q8 12 32 12 Q56 12 56 30Z', '#d97706') + R(8, 28, 48, 6, 0, '#fbbf24', st(2.5)) + R(27, 30, 10, 12, 2, '#fde68a', st(2.5)) + '</svg>' +
        P('M292 8 L292 34', 'none', st(3)) + P('M292 8 L312 14 L292 20Z', '#ef4444', st(2)) +
        P(path, 'none', 'stroke="#e3c48a" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"') + P(path, 'none', 'stroke="#fff" stroke-width="3" stroke-dasharray="2 10" stroke-linecap="round" stroke-linejoin="round"') +
        pos.map((q, i) => { const t = TYPES[i % 4], ok = unlocked(i), s = prog.done[i];
          return '<g class="g2-node' + (ok ? '' : ' locked') + (s != null ? ' done' : '') + (focus === i || (ok && s == null && (i === 0 || prog.done[i - 1] != null)) ? ' next' : '') + '" data-i="' + i + '" style="transform-origin:' + q[0] + 'px ' + q[1] + 'px">' +
            Cc(q[0], q[1], 27, s != null ? '#fde047' : ok ? '#fff' : '#e5e7eb') + '<svg x="' + (q[0] - 17) + '" y="' + (q[1] - 21) + '" width="34" height="34" viewBox="0 0 64 64">' + (ok ? typeIco[t]() : P('M20 30 L20 22 Q20 10 32 10 Q44 10 44 22 L44 30', 'none', st(4)) + R(14, 30, 36, 26, 5, '#9ca3af')) + '</svg>' +
            '<text x="' + q[0] + '" y="' + (q[1] + 21) + '" text-anchor="middle" font-size="11" font-weight="800" fill="' + OL + '" font-family="Tajawal, sans-serif">' + (i + 1) + '</text>' +
            (s != null ? '<text x="' + q[0] + '" y="' + (q[1] + 40) + '" text-anchor="middle" font-size="12" fill="#d97706">' + '★'.repeat(s) + '</text>' : '') + '</g>'; }).join(''), 'g2-lmap-svg') + '</div>';
      $$('.g2-node', ctx.body).forEach((g) => g.addEventListener('click', () => { const i = +g.dataset.i; if (!unlocked(i)) { U.sfx('wrong'); G2.flash(g, 'bad', 500); return; } U.sfx('select'); level(i); }));
      ctx.auto([ctx.meta.intro]);
    }

    /* ---- مستوى ---- */
    function level(i) {
      const t = TYPES[i % 4], eff = effOf(i, band);
      ctx.prog('اللغز ' + (i + 1));
      ctx.body.innerHTML = '<div class="g2-lv-head">' + ico(t) + '<b>' + h(D.types[t].t) + '</b><button class="btn small ghost g2-tomap">🗺 الخريطة</button></div><div class="g2-lv"></div>';
      $('.g2-tomap', ctx.body).onclick = () => { K.audio.stop(); map(); };
      const box = $('.g2-lv', ctx.body);
      const win = (stars) => { const prev = prog.done[i]; prog.done[i] = Math.max(prev || 0, stars); const now = Date.now(); const pts = K.rewards.award(p, 'g2:logic:' + K.dayKey(now), 15, now); K.app.store.save(); levelDone(i, stars, pts, prev == null && i + 1 < NLEV); };
      ({ robot: robot, balance: balance, sort: sort, pipes: pipes })[t](box, eff, win);
    }
    function levelDone(i, stars, pts, newUnlock) {
      U.sfx('gamewin'); if (stars >= 2) U.confetti();
      ctx.body.innerHTML = '<div class="g2-result">' + U.mascot('happy', 96) + '<div class="g2-stars">' + [1, 2, 3].map((k) => '<span class="' + (k <= stars ? 'on' : '') + '">★</span>').join('') + '</div><h2>' + h('حللت اللغز ' + (i + 1) + '!') + '</h2>' +
        (pts ? '<div class="reward-box">+' + pts + ' ⭐</div>' : '') + (newUnlock ? '<p class="tag ok">🔓 ' + h('فتحت لغزًا جديدًا!') + '</p>' : '') +
        '<div class="row">' + (i + 1 < NLEV ? '<button class="btn primary" data-a="next">اللغز التالي ←</button>' : '') + '<button class="btn ghost" data-a="map">🗺 الخريطة</button></div></div>';
      G2.speak([D.win].concat(newUnlock ? [D.unlocked] : []));
      const nx = $('[data-a=next]', ctx.body); if (nx) nx.onclick = () => level(i + 1);
      $('[data-a=map]', ctx.body).onclick = () => map(i + 1);
    }

    /* ---- 1. برمجة الروبوت ---- */
    function robot(box, eff, win) {
      const n = Math.min(7, 4 + Math.floor(eff / 2)); let g;
      for (let tries = 0; tries < 400; tries++) {
        const rocks = new Set(); const nr = Math.min(n * n - 6, eff * 2 + G2.rnd(2));
        const s = [G2.rnd(n), 0], c = [G2.rnd(n), n - 1]; if (eff >= 3 && Math.random() < 0.5) { s[1] = G2.rnd(2); c[1] = n - 1 - G2.rnd(2); c[0] = s[0] < n / 2 ? n - 1 - G2.rnd(2) : G2.rnd(2); }
        while (rocks.size < nr) { const k = G2.rnd(n) * n + G2.rnd(n); if (k !== s[0] * n + s[1] && k !== c[0] * n + c[1]) rocks.add(k); }
        const dist = bfs(n, rocks, s, c); const minL = Math.max(3, eff + 2);
        if (dist >= minL && dist <= minL + 4) { g = { n, rocks, s, c, L: dist }; break; }
      }
      if (!g) g = { n, rocks: new Set(), s: [0, 0], c: [n - 1, n - 1], L: 2 * n - 2 };
      ctx.root.__g2 = { type: 'robot', sol: bfsPath(n, g.rocks, g.s, g.c) };
      const maxCmd = g.L + (band === 1 ? 4 : 2); let prog2 = [], attempts = 0, running = false;
      box.innerHTML = '<p class="g2-lv-i">' + h(D.types.robot.i) + '</p><div class="g2-grid" dir="ltr" style="--n:' + n + '">' + Array.from({ length: n * n }, (_, k) => '<div class="g2-cell">' + (g.rocks.has(k) ? rockSVG() : '') + (k === g.c[0] * n + g.c[1] ? chestSVG() : '') + '</div>').join('') + '<div class="g2-robot">' + robotSVG() + '</div></div>' +
        '<div class="g2-cmdprog" dir="ltr"></div><div class="g2-cmds" dir="ltr">' + ['l', 'u', 'd', 'r'].map((k) => '<button class="g2-cmd" data-k="' + k + '" aria-label="' + ({ u: 'أعلى', d: 'أسفل', l: 'يسار', r: 'يمين' })[k] + '">' + arrow(k) + '</button>').join('') + '</div>' +
        '<div class="row"><button class="btn ghost g2-clear">🗑 مسح</button><button class="btn primary g2-run">▶ تشغيل</button></div>';
      const rob = $('.g2-robot', box), pr = $('.g2-cmdprog', box);
      const placeRob = (r, c) => { rob.style.transform = 'translate(' + (c * 100) + '%,' + (r * 100) + '%)'; };
      placeRob(g.s[0], g.s[1]);
      const drawProg = () => { pr.innerHTML = Array.from({ length: maxCmd }, (_, k) => '<span class="g2-slot' + (prog2[k] ? ' full' : '') + '" data-k="' + k + '">' + (prog2[k] ? arrow(prog2[k]) : '') + '</span>').join(''); };
      drawProg();
      $$('.g2-cmd', box).forEach((b) => b.onclick = () => { if (running || prog2.length >= maxCmd) return; prog2.push(b.dataset.k); U.sfx('select'); drawProg(); });
      pr.onclick = (e) => { const s = e.target.closest('.g2-slot.full'); if (!s || running) return; prog2.splice(+s.dataset.k, 1); drawProg(); };
      $('.g2-clear', box).onclick = () => { if (!running) { prog2 = []; drawProg(); } };
      $('.g2-run', box).onclick = () => {
        if (running || !prog2.length) return; running = true; attempts++; let r = g.s[0], c = g.s[1], k = 0; placeRob(r, c);
        const step = () => {
          if (!ctx.alive()) return; $$('.g2-slot', pr).forEach((s, j) => s.classList.toggle('now', j === k));
          if (k >= prog2.length) { running = false; U.sfx('wrong'); G2.speak([D.short]); ctx.later(() => placeRob(g.s[0], g.s[1]), 900); return; }
          const d = ARR[prog2[k]]; const nr = r + d[0], nc = c + d[1];
          if (nr < 0 || nc < 0 || nr >= n || nc >= n || g.rocks.has(nr * n + nc)) { running = false; U.sfx('wrong'); G2.flash(rob, 'shake', 500); G2.speak([D.crash]); ctx.later(() => { placeRob(g.s[0], g.s[1]); $$('.g2-slot', pr).forEach((s) => s.classList.remove('now')); }, 900); return; }
          r = nr; c = nc; placeRob(r, c); U.sfx('tap'); k++;
          if (r === g.c[0] && c === g.c[1]) { U.sfx('correct'); ctx.later(() => win(attempts === 1 ? 3 : attempts === 2 ? 2 : 1), 700); return; }
          ctx.later(step, 420);
        };
        ctx.later(step, 250);
      };
      ctx.auto([D.types.robot.i]); ctx.setSay([D.types.robot.i]);
    }
    function bfsPath(n, rocks, s, c) { // أقصر سلسلة أوامر (للاختبار الآلي)
      const q = [[s[0], s[1], []]], seen = new Set([s[0] * n + s[1]]);
      while (q.length) { const [r, cc, pth] = q.shift(); if (r === c[0] && cc === c[1]) return pth; for (const k of ['u', 'd', 'l', 'r']) { const nr = r + ARR[k][0], nc = cc + ARR[k][1], key = nr * n + nc; if (nr < 0 || nc < 0 || nr >= n || nc >= n || rocks.has(key) || seen.has(key)) continue; seen.add(key); q.push([nr, nc, pth.concat(k)]); } }
      return [];
    }
    function bfs(n, rocks, s, c) {
      const q = [[s[0], s[1], 0]], seen = new Set([s[0] * n + s[1]]);
      while (q.length) { const [r, cc, d] = q.shift(); if (r === c[0] && cc === c[1]) return d; for (const k of ['u', 'd', 'l', 'r']) { const nr = r + ARR[k][0], nc = cc + ARR[k][1], key = nr * n + nc; if (nr < 0 || nc < 0 || nr >= n || nc >= n || rocks.has(key) || seen.has(key)) continue; seen.add(key); q.push([nr, nc, d + 1]); } }
      return -1;
    }

    /* ---- 2. الميزان ---- */
    function balance(box, eff, win) {
      const exact = eff >= 3 ? (eff >= 6 ? 4 : eff >= 4 ? 3 : 2) : 0;
      const maxV = [4, 5, 7, 8, 9, 9][eff - 1]; const k = exact || G2.rint(2, 3);
      const sol = Array.from({ length: k }, () => G2.rint(1, maxV)); const W = sol.reduce((a, b) => a + b, 0);
      const left = eff >= 4 ? (() => { const a = G2.rint(Math.ceil(W / 3), Math.floor(W * 2 / 3)); return [a, W - a]; })() : [W];
      const poolO = U.shuffle(sol.map((v) => ({ v: v, s: 1 })).concat(Array.from({ length: eff >= 4 ? 3 : 2 }, () => ({ v: G2.rint(1, maxV), s: 0 }))));
      const pool = poolO.map((o) => o.v); ctx.root.__g2 = { type: 'balance', sol: poolO.map((o, j) => (o.s ? j : -1)).filter((j) => j >= 0) };
      let onPan = [], mist = 0, done = false;
      const blk = (v, cls) => '<span class="g2-w ' + (cls || '') + '" style="--wh:' + (26 + v * 3) + 'px">' + v + '</span>';
      box.innerHTML = '<p class="g2-lv-i">' + h(D.types.balance.i) + (exact ? '<br><b>' + h('عدد الأوزان المطلوب:') + ' ' + exact + '</b>' : '') + '</p>' +
        '<div class="g2-scale">' + G2.svg('0 0 300 190', P('M150 40 L150 172 M110 176 L190 176', 'none', st(5)) + P('M120 176 L180 176 L170 166 L130 166Z', '#a16207') + '<g class="g2-beam">' + R(40, 36, 220, 9, 4, '#d97706') + Cc(150, 40, 8, '#fbbf24') +
          '<g class="g2-pan L">' + P('M0 0 L-30 44 M0 0 L30 44', 'none', st(2)) + P('M-40 44 L40 44 Q30 62 0 62 Q-30 62 -40 44Z', '#fde68a') + '<foreignObject x="-40" y="2" width="80" height="44"><div xmlns="http://www.w3.org/1999/xhtml" class="g2-pan-in">' + left.map((v) => blk(v, 'fixed')).join('') + '</div></foreignObject></g>' +
          '<g class="g2-pan Rr">' + P('M0 0 L-30 44 M0 0 L30 44', 'none', st(2)) + P('M-40 44 L40 44 Q30 62 0 62 Q-30 62 -40 44Z', '#fde68a') + '<foreignObject x="-40" y="2" width="80" height="44"><div xmlns="http://www.w3.org/1999/xhtml" class="g2-pan-in R"></div></foreignObject></g></g>', 'g2-scale-svg') + '</div>' +
        '<div class="g2-sums"><span>' + left.join(' + ') + (left.length > 1 ? ' = ' + W : '') + '</span><span class="g2-rsum">0</span></div>' +
        '<div class="g2-wpool">' + pool.map((v, j) => '<button class="g2-wb" data-j="' + j + '">' + blk(v) + '</button>').join('') + '</div>';
      const beam = $('.g2-beam', box), panL = $('.g2-pan.L', box), panR = $('.g2-pan.Rr', box), rin = $('.g2-pan-in.R', box), rsum = $('.g2-rsum', box);
      function tilt() {
        const s = onPan.reduce((a, j) => a + pool[j], 0); const ang = Math.max(-16, Math.min(16, (s - W) * 3)); const a = ang * Math.PI / 180;
        beam.setAttribute('transform', 'rotate(' + ang + ' 150 40)');
        // الكفتان تبقيان معلقتين عموديًا: نعكس الدوران عند طرفي العارضة
        panL.setAttribute('transform', 'rotate(' + (-ang) + ' 44 40) translate(44 40)'); panR.setAttribute('transform', 'rotate(' + (-ang) + ' 256 40) translate(256 40)');
        rin.innerHTML = onPan.map((j) => blk(pool[j])).join(''); rsum.textContent = s; rsum.className = 'g2-rsum' + (s === W ? ' eq' : s > W ? ' hi' : '');
        $$('.g2-wb', box).forEach((b) => b.classList.toggle('on', onPan.includes(+b.dataset.j)));
        if (s === W && !done) { if (!exact || onPan.length === exact) { done = true; U.sfx('correct'); ctx.later(() => win(mist <= 1 ? 3 : mist <= 4 ? 2 : 1), 900); } else { mist++; G2.speak([D.exact, String(exact)]); } }
        else if (s > W) mist += 0.5;
      }
      const toggle = (j) => { if (done) return; const at = onPan.indexOf(j); if (at >= 0) onPan.splice(at, 1); else onPan.push(j); U.sfx('select'); tilt(); };
      G2.drag($('.g2-wpool', box), '.g2-wb', { onTap: (b) => toggle(+b.dataset.j), onDrop: (b, x, y, t) => { if (t && t.closest('.g2-scale') && !onPan.includes(+b.dataset.j)) toggle(+b.dataset.j); } });
      tilt(); ctx.auto(exact ? [D.types.balance.i, D.exact, String(exact)] : [D.types.balance.i]); ctx.setSay(exact ? [D.types.balance.i, D.exact, String(exact)] : [D.types.balance.i]);
    }

    /* ---- 3. الترتيب حسب قاعدة ---- */
    function sort(box, eff, win) {
      const rule = [null, 'small', 'clock', 'numUp', 'sides', 'numDown', 'sides'][eff];
      let items;
      if (rule === 'small') items = U.shuffle([8, 12, 16, 20, 24, 28]).slice(0, 4).sort((a, b) => a - b).map((r) => ({ v: r, html: G2.svg('0 0 64 64', Cc(32, 32, r, '#f472b6')) }));
      else if (rule === 'clock') items = [['#fdba74', 'sunrise'], ['#7dd3fc', 'noon'], ['#fb7185', 'sunset'], ['#1e1b4b', 'night']].map((c, i) => ({ v: i, html: G2.svg('0 0 64 64', R(2, 2, 60, 60, 10, c[0]) + (c[1] === 'sunrise' ? Cc(32, 50, 12, '#fde047') + R(2, 50, 60, 12, 0, '#16a34a', NS) : c[1] === 'noon' ? Cc(32, 18, 10, '#fde047') + R(2, 50, 60, 12, 0, '#22c55e', NS) : c[1] === 'sunset' ? Cc(32, 46, 13, '#f97316') + R(2, 50, 60, 12, 0, '#15803d', NS) : P('M38 12 A12 12 0 1 0 50 28 A9 9 0 1 1 38 12Z', '#fef08a', st(2)) + Cc(16, 18, 1.8, '#fff', NS) + Cc(22, 36, 1.5, '#fff', NS) + R(2, 50, 60, 12, 0, '#14532d', NS))) }));
      else if (rule === 'sides') { const ns = U.shuffle([3, 4, 5, 6, 7, 8]).slice(0, eff >= 6 ? 6 : 5).sort((a, b) => a - b); items = ns.map((k) => ({ v: k, html: G2.svg('0 0 64 64', '<polygon points="' + G2.poly(32, 33, 25, k) + '" fill="#a78bfa" ' + st(3) + '/>') })); }
      else { const cnt = eff >= 5 ? 6 : 5, max = eff >= 5 ? 99 : eff >= 3 ? 50 : 20; const s = new Set(); while (s.size < cnt) s.add(G2.rint(1, max)); items = [...s].sort((a, b) => (rule === 'numDown' ? b - a : a - b)).map((v) => ({ v, html: '<b class="g2-num">' + v + '</b>' })); }
      const target = items.map((x) => x.v); let order; do { order = U.shuffle(items); } while (order.every((x, j) => x.v === target[j]));
      const minSw = (() => { const idx = order.map((x) => target.indexOf(x.v)); const seen = []; let cyc = 0; for (let a = 0; a < idx.length; a++) if (!seen[a]) { cyc++; let b = a; while (!seen[b]) { seen[b] = 1; b = idx[b]; } } return idx.length - cyc; })();
      let swaps = 0, sel = null, done = false; ctx.root.__g2 = { type: 'sort', target: target, order: () => order.map((x) => x.v) };
      box.innerHTML = '<p class="g2-lv-i">' + h(D.types.sort.i) + '</p><p class="g2-rule">📏 ' + h(D.rules[rule]) + '</p><div class="g2-sortrow"><span class="g2-start">البداية</span><div class="g2-cards"></div><span class="g2-end">←</span></div>';
      const cards = $('.g2-cards', box);
      const draw = () => { cards.innerHTML = order.map((x, j) => '<button class="g2-sc' + (x.v === target[j] ? ' right' : '') + '" data-j="' + j + '">' + x.html + '</button>').join(''); };
      const swap = (a, b) => { if (a === b || done) return; [order[a], order[b]] = [order[b], order[a]]; swaps++; U.sfx('select'); draw(); if (order.every((x, j) => x.v === target[j])) { done = true; U.sfx('correct'); ctx.later(() => win(swaps <= minSw ? 3 : swaps <= minSw + 2 ? 2 : 1), 800); } };
      G2.drag(cards, '.g2-sc', {
        onTap: (b) => { const j = +b.dataset.j; if (sel == null) { sel = j; b.classList.add('sel'); } else { const a = sel; sel = null; swap(a, j); draw(); } },
        onDrop: (b, x, y, t) => { sel = null; const o = t && t.closest('.g2-sc'); if (o && cards.contains(o)) swap(+b.dataset.j, +o.dataset.j); else draw(); }
      });
      draw(); ctx.auto([D.types.sort.i, D.rules[rule]]); ctx.setSay([D.types.sort.i, D.rules[rule]]);
    }

    /* ---- 4. أنابيب الماء ---- */
    function pipes(box, eff, win) {
      const n = 3 + Math.floor((eff - 1) / 2); const N = 1, E2 = 2, S = 4, W = 8; const rot = (m, r) => { for (let i = 0; i < r; i++) m = ((m << 1) | (m >> 3)) & 15; return m; };
      const DIR = { 1: [-1, 0, 4], 2: [0, 1, 8], 4: [1, 0, 1], 8: [0, -1, 2] };
      const sr = G2.rnd(n), tr = G2.rnd(n); let path = null;
      for (let t = 0; t < 300 && !path; t++) { // مسار عشوائي من اليسار إلى اليمين
        const seen = new Set([sr * n]); const pth = [[sr, 0]];
        const dfs = (r, c) => { if (r === tr && c === n - 1) return true; const opts = U.shuffle([1, 2, 4, 8]); for (const d of opts) { const nr = r + DIR[d][0], nc = c + DIR[d][1]; if (nr < 0 || nc < 0 || nr >= n || nc >= n || seen.has(nr * n + nc)) continue; seen.add(nr * n + nc); pth.push([nr, nc]); if (dfs(nr, nc)) return true; pth.pop(); seen.delete(nr * n + nc); } return false; };
        if (dfs(sr, 0) && pth.length >= n + Math.min(eff, 3) - 1 && pth.length <= n * n * 0.75) path = pth;
      }
      if (!path) { path = []; for (let c = 0; c < n; c++) path.push([sr, c]); if (sr !== tr) { const step = tr > sr ? 1 : -1; for (let r = sr + step; ; r += step) { path.push([r, n - 1]); if (r === tr) break; } } }
      const cells = Array.from({ length: n * n }, () => { const ty = Math.random() < 0.5 ? 'I' : 'L'; return { ty, r: G2.rnd(4) }; });
      const dirTo = (a, b) => (b[0] < a[0] ? N : b[0] > a[0] ? S : b[1] > a[1] ? E2 : W);
      path.forEach((q, i) => { const inD = i === 0 ? W : dirTo(q, path[i - 1]), outD = i === path.length - 1 ? E2 : dirTo(q, path[i + 1]); const m = inD | outD; const ty = m === (N | S) || m === (E2 | W) ? 'I' : 'L'; cells[q[0] * n + q[1]] = { ty, r: G2.rnd(4), path: true, sol: m }; });
      const mask = (cl) => rot(cl.ty === 'I' ? (N | S) : (N | E2), cl.r);
      const need = (cl) => { let k = 0; while (mask(Object.assign({}, cl, { r: (cl.r + k) % 4 })) !== cl.sol && k < 4) k++; return k; };
      const minTaps = path.reduce((a, q) => a + need(cells[q[0] * n + q[1]]), 0);
      let taps = 0, done = false; ctx.root.__g2 = { type: 'pipes', need: () => path.map((q) => [q[0] * n + q[1], need(cells[q[0] * n + q[1]])]) };
      const pipeG = (ty) => ty === 'I' ? 'M50 0 L50 100' : 'M50 0 L50 40 Q50 50 60 50 L100 50';
      box.innerHTML = '<p class="g2-lv-i">' + h(D.types.pipes.i) + '</p><div class="g2-pipes" dir="ltr" style="--n:' + n + '"><div class="g2-tap" style="--r:' + sr + '">' + G2.svg('0 0 64 64', R(4, 22, 34, 20, 4, '#94a3b8') + R(30, 26, 30, 12, 3, '#cbd5e1') + R(12, 10, 10, 14, 2, '#ef4444') + R(6, 8, 22, 6, 3, '#ef4444')) + '</div>' +
        '<div class="g2-pgrid">' + cells.map((cl, k) => '<button class="g2-pc" data-k="' + k + '"><svg viewBox="0 0 100 100"><rect x="2" y="2" width="96" height="96" rx="12" fill="#fff7e6" stroke="#e3c48a" stroke-width="3"/><g class="g2-pr" style="transform:rotate(' + cl.r * 90 + 'deg)"><path d="' + pipeG(cl.ty) + '" stroke="' + OL + '" stroke-width="30" fill="none" stroke-linecap="butt"/><path class="g2-water" d="' + pipeG(cl.ty) + '" stroke-width="20" fill="none" stroke-linecap="butt"/></g></svg></button>').join('') + '</div>' +
        '<div class="g2-sink" style="--r:' + tr + '">' + G2.svg('0 0 64 64', P('M8 20 L56 20 L50 58 L14 58Z', '#60a5fa') + P('M8 20 L56 20', 'none', st(4)) + '<path class="g2-sinkw" d="M13 34 L51 34 L49 56 L15 56Z" fill="#38bdf8" stroke="none"/>') + '</div></div>';
      const btns = $$('.g2-pc', box);
      function flow(armed) {
        const wet = new Set(); const q = []; const s0 = cells[sr * n]; if (mask(s0) & W) { wet.add(sr * n); q.push([sr, 0]); }
        while (q.length) { const [r, c] = q.shift(); const m = mask(cells[r * n + c]); for (const d of [1, 2, 4, 8]) { if (!(m & d)) continue; const nr = r + DIR[d][0], nc = c + DIR[d][1]; if (nr < 0 || nc < 0 || nr >= n || nc >= n) continue; const k = nr * n + nc; if (wet.has(k) || !(mask(cells[k]) & DIR[d][2])) continue; wet.add(k); q.push([nr, nc]); } }
        btns.forEach((b, k) => b.classList.toggle('wet', wet.has(k)));
        const reached = !!(wet.has(tr * n + n - 1) && (mask(cells[tr * n + n - 1]) & E2));
        $('.g2-sink', box).classList.toggle('full', reached);
        if (reached && armed && !done) { done = true; U.sfx('correct'); ctx.later(() => win(taps <= minTaps + 2 ? 3 : taps <= minTaps * 2 + 4 ? 2 : 1), 1000); }
        return reached;
      }
      const setRot = (k) => { $('.g2-pr', btns[k]).style.transform = 'rotate(' + cells[k].r * 90 + 'deg)'; };
      btns.forEach((b) => b.onclick = () => { if (done) return; const k = +b.dataset.k; cells[k].r = (cells[k].r + 1) % 4; taps++; U.sfx('tap');
        const g = $('.g2-pr', b); const cur = parseFloat((g.style.transform.match(/-?\d+/) || [0])[0]); g.style.transform = 'rotate(' + (cur + 90) + 'deg)'; flow(true); });
      // نادرًا ما يبدأ اللغز محلولًا: نلفّ قطعة من المسار حتى لا يكون كذلك
      let guard = 0; while (flow(false) && guard++ < 8) { const q = path[guard % path.length]; const k = q[0] * n + q[1]; cells[k].r = (cells[k].r + 1) % 4; setRot(k); }
      ctx.auto([D.types.pipes.i]); ctx.setSay([D.types.pipes.i]);
    }

    map();
  };
})();
/* ---------- السجل وشاشة القائمة ---------- */
(function () {
  const G2 = K.g2, U = K.ui, h = G2.h, $$ = G2.$$;
  const { P, R, Cc, E, NS, st, OL } = G2;
  const ic = (inner) => G2.svg('0 0 64 64', inner, 'g2-reg-ico', 'aria-hidden="true"');
  const M = () => G2.C().meta;
  const ICONS = {
    spot: ic(R(4, 12, 26, 40, 6, '#bae6fd') + R(34, 12, 26, 40, 6, '#bae6fd') + Cc(17, 30, 6, '#f472b6', st(2)) + Cc(47, 30, 6, '#facc15', st(2)) + Cc(47, 30, 11, 'none', 'stroke="#ef4444" stroke-width="3" stroke-dasharray="4 3"')),
    puzzle: ic(P('M8 8 L28 8 Q28 2 33 2 Q38 2 38 8 L56 8 L56 28 Q62 28 62 33 Q62 38 56 38 L56 56 L8 56Z', '#a78bfa') + P('M8 32 L56 32 M32 8 L32 56', 'none', st(2.5))),
    worldmap: ic(Cc(32, 32, 26, '#7dd3fc') + P('M14 20 Q22 14 28 20 Q30 28 22 32 Q16 36 14 28Z M34 12 Q44 14 48 22 Q44 30 38 26 Q34 20 34 12Z M36 36 Q46 34 50 42 Q46 52 38 50 Q34 44 36 36Z', '#4ade80', st(2))),
    sounds: ic(P('M8 24 L20 24 L34 12 L34 52 L20 40 L8 40Z', '#ff9f1c') + P('M42 24 Q48 32 42 40 M48 17 Q59 32 48 47', 'none', st(3.5))),
    body: ic(Cc(32, 12, 8, '#f8cfa4') + P('M20 24 L44 24 L42 46 L22 46Z', '#fdebd9') + P('M32 40 C24 34 25 28 29 28 C31 28 32 30 32 31 C32 30 33 28 35 28 C39 28 40 34 32 40Z', '#e11d48', st(2)) + P('M24 46 L24 60 M40 46 L40 60', 'none', st(4))),
    shop: ic(P('M8 26 L56 26 L52 56 L12 56Z', '#fde68a') + P('M4 12 L60 12 L56 26 L8 26Z', '#ef4444') + P('M18 12 L16 26 M32 12 L32 26 M46 12 L48 26', 'none', st(2)) + Cc(32, 42, 8, '#fbbf24', st(2.5))),
    lab: ic(P('M24 6 L40 6 M27 6 L27 24 L10 54 Q8 58 13 58 L51 58 Q56 58 54 54 L37 24 L37 6', '#e0f2fe') + P('M17 42 L47 42 L53 54 Q54 57 51 57 L13 57 Q10 57 11 54Z', '#a78bfa', NS) + Cc(26, 50, 3, '#fff', NS) + Cc(38, 47, 2, '#fff', NS) + P('M27 6 L27 24 L10 54 Q8 58 13 58 L51 58 Q56 58 54 54 L37 24 L37 6', 'none')),
    logic: ic(R(10, 18, 44, 34, 9, '#60a5fa') + R(17, 25, 30, 18, 6, '#e0f2fe', st(2.5)) + Cc(26, 34, 3.5, OL, NS) + Cc(38, 34, 3.5, OL, NS) + P('M32 18 L32 9', 'none', st(3)) + Cc(32, 8, 4, '#f43f5e', st(2)))
  };
  const ids = ['spot', 'puzzle', 'worldmap', 'sounds', 'body', 'shop', 'lab', 'logic'];
  // K.games2 = [{ id, t, d, icon }] — تقرؤه الواجهة الرئيسية لإضافة المداخل
  K.games2 = ids.map((id) => ({ id: id, t: M()[id].t, d: M()[id].d, icon: ICONS[id] }));
  // شاشة قائمة اختيارية (g2_hub) تعرض الألعاب الثماني
  K.app._S.g2_hub = function (el) {
    const p = K.app.store.active(); const best = (p && p.g2) || {};
    el.innerHTML = '<div class="pane g2-hub"><button class="btn back" data-act="back">→ رجوع</button><h2>🎲 ألعاب الاكتشاف</h2><div class="g2-hub-grid">' +
      K.games2.map((g) => '<button class="g2-hub-i" data-g="' + g.id + '">' + (K.G3I[g.id] && K.ART3 && K.ART3['game-' + K.G3I[g.id]] ? '<img class="g2-hub3" src="' + K.ART3['game-' + K.G3I[g.id]] + '" alt="" loading="lazy" decoding="async">' : g.icon) + '<b>' + h(g.t) + '</b><small>' + h(g.d) + '</small>' + (typeof best[g.id] === 'number' ? '<span class="g2-hub-st">' + '★'.repeat(best[g.id]) + '</span>' : '') + '</button>').join('') + '</div></div>';
    $$('[data-act=back]', el).forEach((b) => b.onclick = () => K.app.back());
    $$('[data-g]', el).forEach((b) => b.onclick = () => K.app.go('g2_' + b.dataset.g));
  };
})();
