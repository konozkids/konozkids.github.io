/* ===== الهوية البصرية لكنوز: سراج، أيقونات الأقسام، الشارات، مشاهد الشروحات المصورة =====
   كل الرسوم SVG أصلية مكتوبة بالكود. الخط الداكن #3b2a12، زوايا مستديرة، ألوان دافئة.
   يُحمَّل بعد app.js (يعرّف شاشتي vx وvxhub ويستبدل K.ui.mascot). */
(function () {
  const A = (K.art = {});
  const OL = '#3b2a12';
  let N = 0; const uid = () => 'k' + (++N).toString(36) + Math.random().toString(36).slice(2, 5);
  const motionOK = () => {
    let m = true;
    try { m = !K.app || !K.app.settings || K.app.settings().motion !== false; } catch (e) {}
    try { if (matchMedia('(prefers-reduced-motion: reduce)').matches) m = false; } catch (e) {}
    return m;
  };
  A.motionOK = motionOK;
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const svg = (vb, w, h, body, cls, label) => '<svg xmlns="http://www.w3.org/2000/svg" class="' + (cls || '') + '" viewBox="' + vb + '"' + (w ? ' width="' + w + '"' : '') + (h ? ' height="' + h + '"' : '') +
    (label ? ' role="img" aria-label="' + esc(label) + '"' : ' aria-hidden="true"') + '>' + body + '</svg>';
  /* أنبوب بحدّ داكن (ذراع/ساق/عصا): خط سميك داكن ثم خط ملون فوقه */
  const tube = (d, col, w, ol) => '<path d="' + d + '" fill="none" stroke="' + (ol || OL) + '" stroke-width="' + (w + 3.2) + '" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<path d="' + d + '" fill="none" stroke="' + col + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"/>';
  const star = (cx, cy, r, fill, rot) => { // نجمة خماسية مستديرة قليلًا
    let d = ''; for (let i = 0; i < 10; i++) { const a = (Math.PI / 5) * i - Math.PI / 2 + (rot || 0); const rr = i % 2 ? r * 0.46 : r; d += (i ? 'L' : 'M') + (cx + rr * Math.cos(a)).toFixed(1) + ' ' + (cy + rr * Math.sin(a)).toFixed(1); }
    return '<path d="' + d + 'Z" fill="' + (fill || '#ffd23f') + '" stroke="' + OL + '" stroke-width="' + Math.max(1.4, r / 6).toFixed(1) + '" stroke-linejoin="round"/>';
  };
  const spark = (cx, cy, r, fill) => '<path d="M' + cx + ' ' + (cy - r) + ' Q' + cx + ' ' + cy + ' ' + (cx + r) + ' ' + cy + ' Q' + cx + ' ' + cy + ' ' + cx + ' ' + (cy + r) + ' Q' + cx + ' ' + cy + ' ' + (cx - r) + ' ' + cy + ' Q' + cx + ' ' + cy + ' ' + cx + ' ' + (cy - r) + 'Z" fill="' + (fill || '#fff6c9') + '"/>';
  A._h = { svg, tube, star, spark, uid, OL, esc };

  /* ======================================================================
     سراج: فانوس عربي ذهبي (viewBox 0 0 100 120، الفم حول 50,66 لحركة الكلام)
     ====================================================================== */
  A.mascot = function (mood, size) {
    mood = mood || 'happy'; size = size || 96;
    const id = uid(), g = (n) => id + n;
    const defs = '<defs>' +
      '<radialGradient id="' + g('gl') + '" cx="50%" cy="46%" r="62%"><stop offset="0" stop-color="#fffbe6"/><stop offset=".5" stop-color="#ffe58a"/><stop offset="1" stop-color="#ffbf3a"/></radialGradient>' +
      '<linearGradient id="' + g('mt') + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd95a"/><stop offset=".55" stop-color="#f0a81e"/><stop offset="1" stop-color="#c9780c"/></linearGradient>' +
      '<linearGradient id="' + g('mh') + '" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#c9780c"/><stop offset=".35" stop-color="#ffd95a"/><stop offset=".7" stop-color="#f0a81e"/><stop offset="1" stop-color="#b86a08"/></linearGradient>' +
      '<radialGradient id="' + g('ha') + '" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#ffe9a0" stop-opacity=".75"/><stop offset="1" stop-color="#ffe9a0" stop-opacity="0"/></radialGradient>' +
      '</defs>';
    // الذراعان: [كتف، تحكم، يد] لكل جهة (يسار الصورة ثم يمينها)
    const ARMS = {
      happy: [[25, 63, 15, 68, 13, 79], [75, 63, 85, 68, 87, 79]],
      cheer: [[25, 60, 12, 52, 11, 36], [75, 60, 88, 52, 89, 36]],
      think: [[25, 64, 17, 72, 17, 83], [75, 64, 84, 82, 61, 79]],
      explain: [[25, 61, 14, 60, 6, 52], [75, 64, 85, 70, 84, 81]],
      wow: [[25, 61, 13, 58, 8, 47], [75, 61, 87, 58, 92, 47]],
      sad: [[26, 66, 21, 76, 24, 87], [74, 66, 79, 76, 76, 87]]
    };
    const arms = (ARMS[mood] || ARMS.happy).map((a) => tube('M' + a[0] + ' ' + a[1] + ' Q' + a[2] + ' ' + a[3] + ' ' + a[4] + ' ' + a[5], '#f2b12a', 5.6) +
      '<circle cx="' + a[4] + '" cy="' + a[5] + '" r="5.2" fill="#ffd24d" stroke="' + OL + '" stroke-width="2.4"/>').join('');
    const finger = mood === 'explain' ? '<path d="M3.5 51 L-2 48.5" stroke="' + OL + '" stroke-width="5.4" stroke-linecap="round"/><path d="M3.5 51 L-2 48.5" stroke="#ffd24d" stroke-width="2.6" stroke-linecap="round"/>' : '';
    // العينان
    const eye = (cx, cy, px, py, rx, ry) => '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" fill="#fff" stroke="' + OL + '" stroke-width="2.2"/>' +
      '<circle cx="' + (cx + px) + '" cy="' + (cy + py) + '" r="' + (rx * 0.62).toFixed(1) + '" fill="' + OL + '"/>' +
      '<circle cx="' + (cx + px + 1.6) + '" cy="' + (cy + py - 1.8) + '" r="1.7" fill="#fff"/><circle cx="' + (cx + px - 1.4) + '" cy="' + (cy + py + 1.6) + '" r=".8" fill="#fff"/>';
    let eyes, brows, mouth, extra = '';
    const B = (d) => '<path d="' + d + '" fill="none" stroke="' + OL + '" stroke-width="2.8" stroke-linecap="round"/>';
    switch (mood) {
      case 'cheer':
        eyes = B('M33 55 Q39 47 45 55') + B('M55 55 Q61 47 67 55');
        brows = B('M33 43 Q39 39 45 42') + B('M55 42 Q61 39 67 43');
        mouth = '<g class="mouth"><path d="M39 63 Q50 64 61 63 Q60 77 50 77 Q40 77 39 63Z" fill="#7a2e12" stroke="' + OL + '" stroke-width="2.6" stroke-linejoin="round"/><path d="M44 73 Q50 69 56 73 Q53 76.5 50 76.5 Q47 76.5 44 73Z" fill="#ff8a8a"/></g>';
        extra = star(12, 20, 6.5, '#ffd23f', .2) + star(88, 18, 5.5, '#ffd23f', -.3) + star(91, 34, 3.4, '#fff1a8') + star(8, 34, 3.2, '#fff1a8') + spark(22, 8, 4) + spark(80, 6, 3.5);
        break;
      case 'think':
        eyes = eye(39, 55, -1.6, -3, 6.2, 7.2) + eye(61, 55, -1.6, -3, 6.2, 7.2);
        brows = B('M33 44 Q39 40 45 43') + B('M55 41 Q61 38 67 41');
        mouth = '<g class="mouth"><path d="M44 69 Q48 67 51 69 T57 68" fill="none" stroke="' + OL + '" stroke-width="2.8" stroke-linecap="round"/></g>';
        extra = '<circle cx="20" cy="18" r="2.6" fill="#fff" stroke="' + OL + '" stroke-width="1.6"/><circle cx="13" cy="9" r="4" fill="#fff" stroke="' + OL + '" stroke-width="1.6"/>';
        break;
      case 'explain':
        eyes = eye(39, 55, -1.4, .3, 6, 7) + eye(61, 55, -1.4, .3, 6, 7);
        brows = B('M33 44 Q39 40 45 43') + B('M55 43 Q61 40 67 44');
        mouth = '<g class="mouth"><path d="M42 64 Q50 65 58 64 Q57 73 50 73 Q43 73 42 64Z" fill="#7a2e12" stroke="' + OL + '" stroke-width="2.6" stroke-linejoin="round"/><path d="M46 70.5 Q50 68 54 70.5 Q52 72.6 50 72.6 Q48 72.6 46 70.5Z" fill="#ff8a8a"/></g>';
        break;
      case 'wow':
        eyes = eye(39, 54, 0, 0, 7, 8.4) + eye(61, 54, 0, 0, 7, 8.4);
        brows = B('M33 41 Q39 36 45 40') + B('M55 40 Q61 36 67 41');
        mouth = '<g class="mouth"><ellipse cx="50" cy="69" rx="4.6" ry="5.8" fill="#7a2e12" stroke="' + OL + '" stroke-width="2.6"/></g>';
        extra = spark(10, 20, 5) + spark(90, 22, 4.5) + spark(86, 8, 3);
        break;
      case 'sad':
        eyes = eye(39, 56, 0, 1.8, 6, 6.8) + eye(61, 56, 0, 1.8, 6, 6.8) +
          '<path d="M32.5 52 Q39 47.5 45.5 52 L45.5 48 L32.5 48Z" fill="#ffe7a0"/><path d="M54.5 52 Q61 47.5 67.5 52 L67.5 48 L54.5 48Z" fill="#ffe7a0"/>';
        brows = B('M33 45 Q38 41 45 41') + B('M55 41 Q62 41 67 45');
        mouth = '<g class="mouth"><path d="M43 71 Q50 65.5 57 71" fill="none" stroke="' + OL + '" stroke-width="2.8" stroke-linecap="round"/></g>';
        extra = '<path d="M67.5 63 Q65 67.5 67.5 69.5 Q70 67.5 67.5 63Z" fill="#7cc8ff" stroke="#2f7fb8" stroke-width="1"/>';
        break;
      default:
        eyes = eye(39, 55, 0, .4, 6, 7) + eye(61, 55, 0, .4, 6, 7);
        brows = B('M33 44 Q39 40 45 43') + B('M55 43 Q61 40 67 44');
        mouth = '<g class="mouth"><path d="M41 64 Q50 66 59 64 Q57 74 50 74 Q43 74 41 64Z" fill="#7a2e12" stroke="' + OL + '" stroke-width="2.6" stroke-linejoin="round"/><path d="M45 71 Q50 68 55 71 Q52.5 73.6 50 73.6 Q47.5 73.6 45 71Z" fill="#ff8a8a"/></g>';
    }
    const body =
      '<circle cx="50" cy="62" r="48" fill="url(#' + g('ha') + ')"/>' +
      '<ellipse cx="50" cy="115" rx="24" ry="3.6" fill="' + OL + '" opacity=".14"/>' +
      // الحلقة والقبة
      '<circle cx="50" cy="8.5" r="5" fill="none" stroke="' + OL + '" stroke-width="5.2"/><circle cx="50" cy="8.5" r="5" fill="none" stroke="#e9a21d" stroke-width="2.4"/>' +
      '<path d="M31 29 Q31 15.5 50 14.5 Q69 15.5 69 29Z" fill="url(#' + g('mt') + ')" stroke="' + OL + '" stroke-width="3" stroke-linejoin="round"/>' +
      '<path d="M37 26 Q38 19.5 46 18" fill="none" stroke="#fff3c2" stroke-width="2.2" stroke-linecap="round" opacity=".9"/>' +
      '<circle cx="50" cy="15" r="2.6" fill="#ffd95a" stroke="' + OL + '" stroke-width="2"/>' +
      '<rect x="25" y="27.5" width="50" height="7.5" rx="3.75" fill="url(#' + g('mh') + ')" stroke="' + OL + '" stroke-width="3"/>' +
      // الزجاج المضيء
      '<path d="M28.5 35 L71.5 35 Q81 61 74.5 88 L25.5 88 Q19 61 28.5 35Z" fill="url(#' + g('gl') + ')" stroke="' + OL + '" stroke-width="3" stroke-linejoin="round"/>' +
      // زخرفة الأقواس العلوية (مشربية)
      '<path d="M29 35 Q32.6 42 36.2 35 Q39.8 42 43.4 35 Q47 42 50.6 35 Q54.2 42 57.8 35 Q61.4 42 65 35 Q68.6 42 71.5 35" fill="none" stroke="#d98a10" stroke-width="2.2" stroke-linejoin="round" opacity=".85"/>' +
      '<path d="M28 41.5 Q24 61 27.5 83" fill="none" stroke="#e39a17" stroke-width="2.2" opacity=".55"/><path d="M72 41.5 Q76 61 72.5 83" fill="none" stroke="#e39a17" stroke-width="2.2" opacity=".55"/>' +
      '<path d="M30.5 46 Q28.5 56 30 66" fill="none" stroke="#fff" stroke-width="2.8" stroke-linecap="round" opacity=".85"/><circle cx="31.5" cy="71" r="1.5" fill="#fff" opacity=".85"/>' +
      // الوجه
      '<ellipse cx="31.5" cy="66" rx="5" ry="3.3" fill="#ff7b54" opacity=".42"/><ellipse cx="68.5" cy="66" rx="5" ry="3.3" fill="#ff7b54" opacity=".42"/>' +
      eyes + brows + mouth +
      // القاعدة
      '<rect x="23" y="86" width="54" height="8" rx="4" fill="url(#' + g('mh') + ')" stroke="' + OL + '" stroke-width="3"/>' +
      '<path d="M31 94 L69 94 L63.5 105 Q50 109 36.5 105Z" fill="url(#' + g('mt') + ')" stroke="' + OL + '" stroke-width="3" stroke-linejoin="round"/>' +
      '<path d="M38 98 L62 98" stroke="#ffe28a" stroke-width="1.8" stroke-linecap="round" opacity=".8"/>' +
      '<circle cx="50" cy="100.5" r="1.8" fill="#fff3c2"/>' +
      arms + finger + extra;
    const cls = motionOK() ? 'mascot bob' : 'mascot';
    return '<svg xmlns="http://www.w3.org/2000/svg" class="' + cls + ' art-siraj art-m-' + mood + '" width="' + size + '" height="' + Math.round(size * 1.2) + '" viewBox="-4 0 108 120" aria-label="سراج">' + defs + body + '</svg>';
  };

  /* ======================================================================
     أيقونات الأقسام (viewBox 0 0 64 64)
     ====================================================================== */
  const SEC = () => ((K.content && K.content.sections) || []).reduce((m, s) => (m[s.id] = s, m), {});
  const shade = (hex, f) => { // f<0 أغمق، f>0 أفتح
    const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    const t = f < 0 ? 0 : 255, p = Math.abs(f);
    r = Math.round((t - r) * p + r); g = Math.round((t - g) * p + g); b = Math.round((t - b) * p + b);
    return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
  };
  A.shade = shade;
  const ICONS = {
    deen(c) { // مسجد بقبة وهلال ومئذنتين
      return '<path d="M14 54 L14 33 Q14 31 16 31 L48 31 Q50 31 50 33 L50 54Z" fill="#fff8e6" stroke="' + OL + '" stroke-width="3" stroke-linejoin="round"/>' +
        '<path d="M19 31 Q19 17 32 13 Q45 17 45 31Z" fill="' + c + '" stroke="' + OL + '" stroke-width="3" stroke-linejoin="round"/>' +
        '<path d="M24 27 Q24 20 30 17" fill="none" stroke="' + shade(c, .45) + '" stroke-width="2.4" stroke-linecap="round"/>' +
        '<path d="M32 13 L32 8" stroke="' + OL + '" stroke-width="2.4" stroke-linecap="round"/>' +
        '<path d="M34.6 3.4 A3.6 3.6 0 1 0 34.6 9.6 A2.8 2.8 0 1 1 34.6 3.4Z" fill="#ffc83d" stroke="' + OL + '" stroke-width="1.4" stroke-linejoin="round"/>' +
        '<rect x="5" y="22" width="7" height="32" rx="2" fill="#fff8e6" stroke="' + OL + '" stroke-width="2.6"/><path d="M4 23 L8.5 13 L13 23Z" fill="' + c + '" stroke="' + OL + '" stroke-width="2.4" stroke-linejoin="round"/>' +
        '<rect x="52" y="22" width="7" height="32" rx="2" fill="#fff8e6" stroke="' + OL + '" stroke-width="2.6"/><path d="M51 23 L55.5 13 L60 23Z" fill="' + c + '" stroke="' + OL + '" stroke-width="2.4" stroke-linejoin="round"/>' +
        '<path d="M27 54 L27 45 Q27 39 32 38 Q37 39 37 45 L37 54Z" fill="' + shade(c, -.25) + '" stroke="' + OL + '" stroke-width="2.4" stroke-linejoin="round"/>' +
        '<path d="M18 44 Q18 40 21 40 Q24 40 24 44 L24 48 L18 48Z" fill="' + shade(c, .3) + '" stroke="' + OL + '" stroke-width="2"/><path d="M40 44 Q40 40 43 40 Q46 40 46 44 L46 48 L40 48Z" fill="' + shade(c, .3) + '" stroke="' + OL + '" stroke-width="2"/>' +
        '<path d="M2 55 L62 55" stroke="' + OL + '" stroke-width="3" stroke-linecap="round"/>';
    },
    lugha(c) { // بطاقتا حرفين
      const tile = (x, y, r, ch, bg) => '<g transform="rotate(' + r + ' ' + (x + 13) + ' ' + (y + 14) + ')"><rect x="' + x + '" y="' + (y + 3) + '" width="26" height="28" rx="7" fill="' + shade(bg, -.35) + '"/><rect x="' + x + '" y="' + y + '" width="26" height="28" rx="7" fill="' + bg + '" stroke="' + OL + '" stroke-width="3"/>' +
        '<text x="' + (x + 13) + '" y="' + (y + 21.5) + '" text-anchor="middle" font-family="Tajawal, Noto Sans Arabic, sans-serif" font-weight="800" font-size="20" fill="#fff" stroke="' + OL + '" stroke-width="1.2" paint-order="stroke">' + ch + '</text></g>';
      return tile(32, 10, 8, 'أ', c) + tile(6, 22, -8, 'ب', '#2ec4b6') + spark(52, 50, 5, '#ffd23f') + spark(12, 12, 4, '#ffd23f');
    },
    riyada(c) { // لوح أرقام وعلامات
      const k = (x, y, t, bg, fs) => '<rect x="' + x + '" y="' + y + '" width="25" height="25" rx="7" fill="' + bg + '" stroke="' + OL + '" stroke-width="2.8"/><text x="' + (x + 12.5) + '" y="' + (y + 19) + '" text-anchor="middle" font-family="Tajawal, sans-serif" font-weight="800" font-size="' + (fs || 19) + '" fill="#fff" stroke="' + OL + '" stroke-width="1" paint-order="stroke">' + t + '</text>';
      return k(6, 6, '1', c) + k(33, 6, '+', '#f97316', 24) + k(6, 33, '×', '#22c55e', 22) + k(33, 33, '2', '#a855f7');
    },
    thaqafa(c) { // مصباح فكرة
      return [0, 1, 2, 3, 4].map((i) => { const a = Math.PI * (1.05 + i * 0.225); return '<path d="M' + (32 + 22 * Math.cos(a)).toFixed(1) + ' ' + (26 + 22 * Math.sin(a)).toFixed(1) + ' L' + (32 + 28 * Math.cos(a)).toFixed(1) + ' ' + (26 + 28 * Math.sin(a)).toFixed(1) + '" stroke="' + c + '" stroke-width="3.4" stroke-linecap="round"/>'; }).join('') +
        '<path d="M32 9 Q47 9 47 25 Q47 33 40 39 L40 45 L24 45 L24 39 Q17 33 17 25 Q17 9 32 9Z" fill="#ffe066" stroke="' + OL + '" stroke-width="3" stroke-linejoin="round"/>' +
        '<path d="M23 23 Q24 15 31 14" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>' +
        '<path d="M28 45 L28 34 Q32 30 36 34 L36 45" fill="none" stroke="' + shade(c, -.3) + '" stroke-width="2" stroke-linejoin="round"/>' +
        '<rect x="23" y="45" width="18" height="6" rx="2" fill="#94a3b8" stroke="' + OL + '" stroke-width="2.6"/><rect x="24.5" y="51" width="15" height="5" rx="2" fill="#64748b" stroke="' + OL + '" stroke-width="2.6"/><path d="M28 59 L36 59" stroke="' + OL + '" stroke-width="3" stroke-linecap="round"/>';
    },
    alam(c) { // كرة أرضية على حامل
      const id = uid();
      return '<defs><clipPath id="' + id + '"><circle cx="32" cy="28" r="20"/></clipPath></defs>' +
        '<path d="M14 33 A19 19 0 0 0 50 33" fill="none" stroke="#a16207" stroke-width="3.2" stroke-linecap="round" transform="rotate(-18 32 28)"/>' +
        '<circle cx="32" cy="28" r="20" fill="' + c + '"/>' +
        '<g clip-path="url(#' + id + ')"><path d="M14 14 Q22 10 27 15 Q30 20 25 24 Q21 28 23 34 Q19 36 15 30 Q11 22 14 14Z" fill="#4ade80" stroke="' + OL + '" stroke-width="1.8"/>' +
        '<path d="M33 12 Q41 9 46 15 Q44 20 39 20 Q36 24 40 28 Q44 33 39 40 Q34 44 33 36 Q30 30 33 25 Q29 19 33 12Z" fill="#4ade80" stroke="' + OL + '" stroke-width="1.8"/>' +
        '<path d="M44 38 Q50 36 52 41 L46 47Z" fill="#4ade80" stroke="' + OL + '" stroke-width="1.6"/>' +
        '<ellipse cx="32" cy="28" rx="9" ry="20" fill="none" stroke="#fff" stroke-width="1.2" opacity=".5"/><path d="M12 28 L52 28" stroke="#fff" stroke-width="1.2" opacity=".5"/></g>' +
        '<circle cx="32" cy="28" r="20" fill="none" stroke="' + OL + '" stroke-width="3"/>' +
        '<path d="M20 20 Q22 14 27 12" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" opacity=".8"/>' +
        '<path d="M32 48 L32 54" stroke="' + OL + '" stroke-width="3.6"/><path d="M21 57 Q32 51 43 57 L43 59 L21 59Z" fill="#ca8a04" stroke="' + OL + '" stroke-width="2.8" stroke-linejoin="round"/>';
    },
    ulum(c) { // دورق علمي
      return '<path d="M25 6 L39 6 M27 6 L27 24 L12 50 Q9 57 17 57 L47 57 Q55 57 52 50 L37 24 L37 6" fill="#eef6ff" stroke="' + OL + '" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>' +
        '<path d="M18.5 39 Q25 36 32 39 Q39 42 45.5 39 L51 49 Q53.5 54.5 47 54.5 L17 54.5 Q10.5 54.5 13 49Z" fill="' + c + '"/>' +
        '<path d="M15.5 47 Q14.5 51 17 52.5" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".7"/>' +
        '<circle cx="27" cy="46" r="3" fill="#fff" opacity=".85"/><circle cx="36" cy="49" r="2" fill="#fff" opacity=".85"/><circle cx="33" cy="30" r="2.4" fill="' + shade(c, .4) + '" stroke="' + OL + '" stroke-width="1.4"/><circle cx="29" cy="20" r="1.8" fill="' + shade(c, .4) + '" stroke="' + OL + '" stroke-width="1.2"/>' +
        '<path d="M29 12 L29 22" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity=".9"/>' +
        '<path d="M27 6 L27 24 L12 50 Q9 57 17 57 L47 57 Q55 57 52 50 L37 24 L37 6" fill="none" stroke="' + OL + '" stroke-width="3" stroke-linejoin="round"/>' +
        spark(50, 14, 5, '#ffd23f') + spark(12, 22, 3.5, '#ffd23f');
    },
    tarikh(c) { // مبنى أثري بأعمدة
      const col = (x) => '<rect x="' + x + '" y="25" width="7" height="24" fill="#fff4d6" stroke="' + OL + '" stroke-width="2.4"/><path d="M' + (x + 2.3) + ' 28 L' + (x + 2.3) + ' 46 M' + (x + 4.7) + ' 28 L' + (x + 4.7) + ' 46" stroke="' + shade(c, .35) + '" stroke-width="1.2"/>';
      return '<path d="M6 21 L32 7 L58 21Z" fill="' + c + '" stroke="' + OL + '" stroke-width="3" stroke-linejoin="round"/><circle cx="32" cy="16" r="3" fill="#ffd23f" stroke="' + OL + '" stroke-width="1.6"/>' +
        '<rect x="7" y="20" width="50" height="5" rx="1.5" fill="' + shade(c, .25) + '" stroke="' + OL + '" stroke-width="2.6"/>' +
        col(11) + col(23) + col(35) + col(46) +
        '<rect x="7" y="49" width="50" height="5" rx="1.5" fill="' + shade(c, .25) + '" stroke="' + OL + '" stroke-width="2.6"/><rect x="3" y="54" width="58" height="5" rx="1.5" fill="' + c + '" stroke="' + OL + '" stroke-width="2.6"/>';
    },
    akhlaq(c) { // قلب ويدان
      const hand = (s) => '<g transform="translate(32 0) scale(' + s + ' 1) translate(-32 0)"><path d="M6 40 Q8 34 14 36 L24 42 Q28 44 30 48 L31 57 L16 57 Q10 54 7 48Z" fill="#ffd6b0" stroke="' + OL + '" stroke-width="2.8" stroke-linejoin="round"/><path d="M12 42 Q16 46 20 47" fill="none" stroke="#e0a070" stroke-width="1.6" stroke-linecap="round"/></g>';
      return '<path d="M32 44 Q12 31 13 19 Q14 9 23 9 Q29 9 32 15 Q35 9 41 9 Q50 9 51 19 Q52 31 32 44Z" fill="' + c + '" stroke="' + OL + '" stroke-width="3" stroke-linejoin="round"/>' +
        '<path d="M19 18 Q20 13 25 13" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" opacity=".85"/>' + hand(1) + hand(-1) + spark(54, 8, 4.5, '#ffd23f');
    },
    thaka(c) { // قطعتا بازل متداخلتان
      const right = 'M33 14 L58 14 L58 54 L33 54 L33 40 Q39 41 39 34 Q39 27 33 28Z';
      const left = 'M6 14 L31 14 L31 27 Q37 26 37 34 Q37 42 31 41 L31 54 L6 54 L6 40 Q12 41 12 34 Q12 27 6 28Z';
      return '<path d="' + right + '" fill="#facc15" stroke="' + OL + '" stroke-width="3" stroke-linejoin="round"/>' +
        '<path d="' + left + '" fill="' + c + '" stroke="' + OL + '" stroke-width="3" stroke-linejoin="round"/>' +
        '<path d="M11 20 Q11 17.5 14 17.5" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" opacity=".85"/><path d="M45 20 Q45 17.5 48 17.5" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" opacity=".85"/>' +
        '<path d="M19 6 L19 10 M13 8 L15 10.5 M25 8 L23 10.5" stroke="' + c + '" stroke-width="2.4" stroke-linecap="round"/>' + spark(52, 7, 5, '#ffd23f');
    },
    qasas(c) { // كتاب مفتوح
      return '<path d="M32 18 Q20 10 5 13 L5 50 Q20 47 32 55 Q44 47 59 50 L59 13 Q44 10 32 18Z" fill="' + c + '" stroke="' + OL + '" stroke-width="3" stroke-linejoin="round"/>' +
        '<path d="M32 15 Q21 8 9 10 L9 46 Q21 44 32 51Z" fill="#fff" stroke="' + OL + '" stroke-width="2.6" stroke-linejoin="round"/><path d="M32 15 Q43 8 55 10 L55 46 Q43 44 32 51Z" fill="#fffdf3" stroke="' + OL + '" stroke-width="2.6" stroke-linejoin="round"/>' +
        [20, 27, 34].map((y) => '<path d="M14 ' + (y - 1) + ' Q21 ' + (y - 2.5) + ' 28 ' + (y + 1) + '" fill="none" stroke="#cbd5e1" stroke-width="2" stroke-linecap="round"/><path d="M36 ' + (y + 1) + ' Q43 ' + (y - 2.5) + ' 50 ' + (y - 1) + '" fill="none" stroke="#cbd5e1" stroke-width="2" stroke-linecap="round"/>').join('') +
        star(47, 39, 5, '#ffd23f') + spark(14, 4, 3.5, '#ffd23f') + spark(55, 3, 3, '#ffd23f');
    }
  };
  A.icon = function (sectionId, size, opts) {
    opts = opts || {}; size = size || 56;
    const s = SEC()[sectionId] || { color: '#ff9f1c', soft: '#ffeccc', title: '' };
    const f = ICONS[sectionId]; if (!f) return '';
    const bg = opts.bg === false ? '' : '<rect x="0" y="0" width="64" height="64" rx="18" fill="' + s.soft + '"/>';
    const inner = opts.bg === false ? f(s.color) : '<g transform="translate(6.4 6.4) scale(.8)">' + f(s.color) + '</g>';
    return svg('0 0 64 64', size, size, bg + inner, 'art-icon art-i-' + sectionId, s.title);
  };

  /* ======================================================================
     الشارات العامة (viewBox 0 0 48 48)
     ====================================================================== */
  const BADGES = {
    star: () => star(24, 25, 20, '#ffd23f') + '<path d="M20 22 Q21 18.5 23.5 17" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" opacity=".85"/>',
    coin: () => '<circle cx="24" cy="26" r="19" fill="#d48a0e" stroke="' + OL + '" stroke-width="3"/><circle cx="24" cy="23" r="19" fill="#ffc83d" stroke="' + OL + '" stroke-width="3"/><circle cx="24" cy="23" r="13.5" fill="none" stroke="#e29b12" stroke-width="2.4"/>' +
      star(24, 23.5, 8, '#fff1a8') + '<path d="M13 16 Q15 11 20 9.5" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".85"/>',
    trophy: () => '<path d="M14 10 Q4 10 6 19 Q8 26 16 27" fill="none" stroke="' + OL + '" stroke-width="6.4" stroke-linecap="round"/><path d="M14 10 Q4 10 6 19 Q8 26 16 27" fill="none" stroke="#ffc83d" stroke-width="3" stroke-linecap="round"/>' +
      '<path d="M34 10 Q44 10 42 19 Q40 26 32 27" fill="none" stroke="' + OL + '" stroke-width="6.4" stroke-linecap="round"/><path d="M34 10 Q44 10 42 19 Q40 26 32 27" fill="none" stroke="#ffc83d" stroke-width="3" stroke-linecap="round"/>' +
      '<path d="M12 6 L36 6 L35 18 Q34 30 24 31 Q14 30 13 18Z" fill="#ffc83d" stroke="' + OL + '" stroke-width="3" stroke-linejoin="round"/><path d="M17 10 L17 18 Q17 23 20 25" fill="none" stroke="#fff4c0" stroke-width="2.4" stroke-linecap="round"/>' +
      '<rect x="20.5" y="30" width="7" height="7" fill="#e29b12" stroke="' + OL + '" stroke-width="2.6"/><rect x="13" y="37" width="22" height="7" rx="2.5" fill="#a16207" stroke="' + OL + '" stroke-width="2.8"/>' + star(24, 17, 5, '#fff1a8'),
    quran: () => '<path d="M6 40 L24 30 L42 40" fill="none" stroke="#8b5a2b" stroke-width="0"/>' +
      '<path d="M8 43 L40 25 M40 43 L8 25" stroke="' + OL + '" stroke-width="7" stroke-linecap="round"/><path d="M8 43 L40 25 M40 43 L8 25" stroke="#b7793a" stroke-width="3.6" stroke-linecap="round"/>' +
      '<path d="M24 16 Q15 10 4 12 L5 31 Q15 29 24 34 Q33 29 43 31 L44 12 Q33 10 24 16Z" fill="#15803d" stroke="' + OL + '" stroke-width="2.8" stroke-linejoin="round"/>' +
      '<path d="M24 15 Q16 9.5 8 10.5 L8.5 28 Q16 27 24 31.5Z" fill="#fffbea" stroke="' + OL + '" stroke-width="2.2" stroke-linejoin="round"/><path d="M24 15 Q32 9.5 40 10.5 L39.5 28 Q32 27 24 31.5Z" fill="#fffbea" stroke="' + OL + '" stroke-width="2.2" stroke-linejoin="round"/>' +
      '<path d="M16 15 l3 3 -3 3 -3 -3Z M32 15 l3 3 -3 3 -3 -3Z" fill="#d4a017" stroke="#a16207" stroke-width="1"/><path d="M11 24 Q16 23 21 25.5 M27 25.5 Q32 23 37 24" fill="none" stroke="#86efac" stroke-width="1.6" stroke-linecap="round"/>',
    game: () => '<path d="M12 15 L36 15 Q45 15 46 27 Q47 39 40 39 Q36 39 33 33 L15 33 Q12 39 8 39 Q1 39 2 27 Q3 15 12 15Z" fill="#8b5cf6" stroke="' + OL + '" stroke-width="3" stroke-linejoin="round"/>' +
      '<path d="M10 24 L18 24 M14 20 L14 28" stroke="#fff" stroke-width="3.6" stroke-linecap="round"/><circle cx="33" cy="21.5" r="2.8" fill="#facc15" stroke="' + OL + '" stroke-width="1.4"/><circle cx="38.5" cy="27" r="2.8" fill="#22c55e" stroke="' + OL + '" stroke-width="1.4"/><circle cx="28" cy="27" r="2.8" fill="#f43f5e" stroke="' + OL + '" stroke-width="1.4"/>' +
      '<path d="M8 20 Q9 17 12 17" fill="none" stroke="#ddd6fe" stroke-width="2" stroke-linecap="round"/>',
    map: () => '<path d="M4 11 L16 6 L32 11 L44 6 L44 38 L32 43 L16 38 L4 43Z" fill="#fde68a" stroke="' + OL + '" stroke-width="3" stroke-linejoin="round"/><path d="M16 6 L16 38 M32 11 L32 43" stroke="#d9a440" stroke-width="2"/>' +
      '<path d="M9 33 Q14 24 22 27 Q29 30 31 21" fill="none" stroke="#ef4444" stroke-width="2.4" stroke-dasharray="3 3" stroke-linecap="round"/><path d="M33 13 L40 20 M40 13 L33 20" stroke="#ef4444" stroke-width="3.4" stroke-linecap="round"/><circle cx="9" cy="33" r="2.4" fill="#2563eb"/>',
    lock: () => '<path d="M15 21 L15 15 Q15 6 24 6 Q33 6 33 15 L33 21" fill="none" stroke="' + OL + '" stroke-width="7.4"/><path d="M15 21 L15 15 Q15 6 24 6 Q33 6 33 15 L33 21" fill="none" stroke="#94a3b8" stroke-width="3.6"/>' +
      '<rect x="9" y="20" width="30" height="23" rx="6" fill="#facc15" stroke="' + OL + '" stroke-width="3"/><circle cx="24" cy="29.5" r="3.6" fill="' + OL + '"/><path d="M24 31 L24 37" stroke="' + OL + '" stroke-width="3.4" stroke-linecap="round"/><path d="M13 25 L13 31" stroke="#fff6c0" stroke-width="2.4" stroke-linecap="round"/>',
    check: () => '<circle cx="24" cy="24" r="20" fill="#22c55e" stroke="' + OL + '" stroke-width="3"/><path d="M14 24.5 L21 31.5 L35 17" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="M11 17 Q14 11 20 9" fill="none" stroke="#bbf7d0" stroke-width="2.4" stroke-linecap="round"/>',
    play: () => '<circle cx="24" cy="24" r="20" fill="#ff9f1c" stroke="' + OL + '" stroke-width="3"/><path d="M19 14.5 L34 24 L19 33.5Z" fill="#fff" stroke="' + OL + '" stroke-width="2.4" stroke-linejoin="round"/><path d="M11 17 Q14 11 20 9" fill="none" stroke="#ffe0b0" stroke-width="2.4" stroke-linecap="round"/>',
    back: () => '<circle cx="24" cy="24" r="20" fill="#fff" stroke="' + OL + '" stroke-width="3"/><path d="M14 24 L33 24 M25 15 L34 24 L25 33" fill="none" stroke="' + OL + '" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"/>',
    sound: () => '<path d="M6 19 L14 19 L24 10 L24 38 L14 29 L6 29Z" fill="#2ec4b6" stroke="' + OL + '" stroke-width="3" stroke-linejoin="round"/><path d="M30 18 Q34 24 30 30" fill="none" stroke="' + OL + '" stroke-width="3.4" stroke-linecap="round"/><path d="M35 12 Q43 24 35 36" fill="none" stroke="' + OL + '" stroke-width="3.4" stroke-linecap="round"/>'
  };
  A.badge = function (name, size) { const f = BADGES[name]; return f ? svg('0 0 48 48', size || 32, size || 32, f(), 'art-badge art-b-' + name, '') : ''; };
  A.badgeNames = Object.keys(BADGES);
  A.iconNames = Object.keys(ICONS);

  /* ======================================================================
     مكتبة المشاهد (viewBox 0 0 320 220)
     ====================================================================== */
  const SK = '#f6c79e', SKD = '#e2a676', SH = '#3aa99f', SHD = '#2a8279', PA = '#46608a', PAD = '#34496b', HAIR = '#4a2e1a';
  const T = (x, y, t, o) => { o = o || {};
    return '<text x="' + x + '" y="' + y + '" text-anchor="' + (o.a || 'middle') + '" font-family="Tajawal, Noto Sans Arabic, sans-serif" font-weight="' + (o.w || 800) + '" font-size="' + (o.s || 14) + '" fill="' + (o.c || OL) + '"' +
      (o.st !== false ? ' stroke="' + (o.st || '#fff') + '" stroke-width="' + (o.sw || 3.5) + '" paint-order="stroke" stroke-linejoin="round"' : '') + (o.dir ? ' style="direction:' + o.dir + ';unicode-bidi:bidi-override"' : '') + '>' + t + '</text>'; };
  const ln = (d, c, w, extra) => '<path d="' + d + '" fill="none" stroke="' + (c || OL) + '" stroke-width="' + (w || 3) + '" stroke-linecap="round" stroke-linejoin="round"' + (extra || '') + '/>';
  const P = (d, f, w, extra) => '<path d="' + d + '" fill="' + f + '" stroke="' + OL + '" stroke-width="' + (w == null ? 3 : w) + '" stroke-linejoin="round" stroke-linecap="round"' + (extra || '') + '/>';
  const C = (x, y, r, f, w, extra) => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + f + '"' + (w === 0 ? '' : ' stroke="' + OL + '" stroke-width="' + (w || 2.6) + '"') + (extra || '') + '/>';
  const E = (x, y, rx, ry, f, w, extra) => '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" fill="' + f + '"' + (w === 0 ? '' : ' stroke="' + OL + '" stroke-width="' + (w || 2.6) + '"') + (extra || '') + '/>';
  const R = (x, y, w, h, rx, f, sw, extra) => '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + rx + '" fill="' + f + '"' + (sw === 0 ? '' : ' stroke="' + OL + '" stroke-width="' + (sw || 3) + '"') + (extra || '') + '/>';
  const G = (tr, body, cls) => '<g' + (tr ? ' transform="' + tr + '"' : '') + (cls ? ' class="' + cls + '"' : '') + '>' + body + '</g>';
  const bg = (c1, c2) => { const id = uid(); return '<defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + c1 + '"/><stop offset="1" stop-color="' + (c2 || c1) + '"/></linearGradient></defs><rect width="320" height="220" rx="18" fill="url(#' + id + ')"/>'; };
  const arrow = (d, c, w) => { const id = uid(); return '<defs><marker id="' + id + '" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="3.2" markerHeight="3.2" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 L3 5Z" fill="' + (c || OL) + '"/></marker></defs>' +
    '<path d="' + d + '" fill="none" stroke="' + (c || OL) + '" stroke-width="' + (w || 3.4) + '" stroke-linecap="round" marker-end="url(#' + id + ')"/>'; };
  const bubble = (x, y, w, h, txt, tx, ty, fs) => P('M' + (x + 12) + ' ' + y + ' L' + (x + w - 12) + ' ' + y + ' Q' + (x + w) + ' ' + y + ' ' + (x + w) + ' ' + (y + 12) + ' L' + (x + w) + ' ' + (y + h - 12) + ' Q' + (x + w) + ' ' + (y + h) + ' ' + (x + w - 12) + ' ' + (y + h) +
    ' L' + (Math.min(Math.max(tx, x + 18), x + w - 18) + 7) + ' ' + (y + h) + ' L' + tx + ' ' + ty + ' L' + (Math.min(Math.max(tx, x + 18), x + w - 18) - 7) + ' ' + (y + h) + ' L' + (x + 12) + ' ' + (y + h) + ' Q' + x + ' ' + (y + h) + ' ' + x + ' ' + (y + h - 12) + ' L' + x + ' ' + (y + 12) + ' Q' + x + ' ' + y + ' ' + (x + 12) + ' ' + y + 'Z', '#fff', 2.6) +
    (txt ? T(x + w / 2, y + h / 2 + (fs || 14) * 0.36, txt, { s: fs || 14, st: false }) : '');
  const dropShape = (fill) => '<path d="M0 -7 Q5.2 -0.5 4.6 2.2 Q4 6 0 6 Q-4 6 -4.6 2.2 Q-5.2 -0.5 0 -7Z" fill="' + (fill || '#8fd3ff') + '" stroke="#2f7fb8" stroke-width="1.3"/><path d="M-1.8 0 Q-2 2.6 -0.4 3.6" fill="none" stroke="#fff" stroke-width="1.2" stroke-linecap="round"/>';
  const drop = (x, y, s, d, cls) => G('translate(' + x + ' ' + y + ') scale(' + (s || 1) + ')', G('', dropShape(), (cls || 'art-drop') + '" style="animation-delay:' + (d || 0) + 's'));
  const sparkle = (x, y, r) => G('', spark(x, y, r || 6, '#fff7c2') + spark(x, y, (r || 6) * 0.5, '#ffd23f'), 'art-twinkle');
  const heart = (x, y, s, c) => G('translate(' + x + ' ' + y + ') scale(' + (s || 1) + ')', P('M0 6 Q-11 -1 -10 -7 Q-9 -12 -4.5 -12 Q-1.5 -12 0 -8.5 Q1.5 -12 4.5 -12 Q9 -12 10 -7 Q11 -1 0 6Z', c || '#ff5d8f', 2.2));

  const crescent = (cx, cy, r, col) => { const id = uid(); return '<defs><mask id="' + id + '"><rect x="' + (cx - r - 4) + '" y="' + (cy - r - 4) + '" width="' + (2 * r + 8) + '" height="' + (2 * r + 8) + '" fill="#fff"/><circle cx="' + (cx + r * .55) + '" cy="' + (cy - r * .3) + '" r="' + (r * .86) + '" fill="#000"/></mask></defs>' +
    '<clipPath id="' + id + 'c"><circle cx="' + cx + '" cy="' + cy + '" r="' + r + '"/></clipPath>' +
    '<g mask="url(#' + id + ')">' + C(cx, cy, r, col || '#fde68a', 3) + '<g clip-path="url(#' + id + 'c)">' + C(cx + r * .55, cy - r * .3, r * .86, 'none', 3) + '</g></g>'; };
  /* ---------- الطفل من الجانب (للصلاة): يتجه إلى اليمين نحو القبلة ---------- */
  function headSide(x, y, rot, mode) {
    let b = '';
    if (mode === 'front') {
      b = C(0, 0, 14, SK, 2.6) + E(-14, 1.5, 3, 4, SK, 1.8) + E(14, 1.5, 3, 4, SK, 1.8) + C(0, 0, 13.2, SK, 0) +
        E(-5, 0, 1.9, 2.4, OL, 0) + E(5, 0, 1.9, 2.4, OL, 0) + C(-4.3, -1, .7, '#fff', 0) + C(5.7, -1, .7, '#fff', 0) +
        ln('M-4 6 Q0 9 4 6', OL, 2) + C(-8.5, 4.5, 2.6, '#ff8f6b', 0, ' opacity=".5"') + C(8.5, 4.5, 2.6, '#ff8f6b', 0, ' opacity=".5"') +
        P('M-14.2 -3.4 A14.3 14.3 0 0 1 14.2 -3.4 Q0 -.6 -14.2 -3.4Z', '#fff', 2.4) + ln('M-8 -6 L-6 -6 M-1 -7 L1 -7 M6 -6 L8 -6', '#cbd5e1', 1.6);
    } else if (mode === 'back') {
      b = E(-14, 1.5, 3, 4, SK, 1.8) + E(14, 1.5, 3, 4, SK, 1.8) + C(0, 0, 14, HAIR, 2.6) + P('M-12 6 Q0 13 12 6 Q8 13.5 0 14 Q-8 13.5 -12 6Z', SK, 0) +
        P('M-14.2 -3.4 A14.3 14.3 0 0 1 14.2 -3.4 Q0 -.6 -14.2 -3.4Z', '#fff', 2.4) + ln('M-8 -6 L-6 -6 M-1 -7 L1 -7 M6 -6 L8 -6', '#cbd5e1', 1.6);
    } else {
      const bare = mode === 'bare';
      b = (bare ? '' : P('M-13.6 -2 Q-15.5 5 -11 9.5 Q-9.5 3 -7.5 -1Z', HAIR, 0)) + C(0, 0, 14, SK, 2.6) +
        '<path d="M12.3 -3.2 Q17.6 .2 12.7 4.6" fill="' + SK + '" stroke="' + OL + '" stroke-width="2.2" stroke-linecap="round"/>' +
        E(-4, 1.8, 2.5, 3.4, SK, 1.6) + ln('M-4.3 .6 Q-3.2 1.8 -4.3 3', SKD, 1.1) +
        E(7.6, -1.4, 1.7, 2.2, OL, 0) + C(8.1, -2.2, .6, '#fff', 0) + ln('M5.2 -5.8 Q7.6 -7.1 10 -5.9', OL, 1.6) + ln('M8.6 6.8 Q10.6 8.2 12.2 6.4', OL, 1.8) +
        C(6.4, 4.4, 2.4, '#ff8f6b', 0, ' opacity=".5"') +
        (bare ? P('M-14 3 Q-16.5 -11 -3 -14.6 Q9 -15.6 13.4 -6.5 Q8 -9.6 2 -8.6 Q-3.6 -7.6 -6.6 -3 Q-8.6 1 -8.4 4 Q-10.6 9 -11.8 9.6 Q-14.6 7 -14 3Z', HAIR, 2.2)
          : P('M-14.3 -2.6 A14.4 14.4 0 0 1 13.6 -4.9 Q0 -1.2 -14.3 -2.6Z', '#fff', 2.4) + ln('M-9 -5 L-7 -5.4 M-3 -6.8 L-1 -7 M4 -7.2 L6 -7', '#cbd5e1', 1.6));
    }
    return G('translate(' + x + ' ' + y + ') rotate(' + (rot || 0) + ')', b);
  }
  const thin = (str, f) => str.replace(/stroke-width="([\d.]+)"/g, (m, v) => 'stroke-width="' + (v * f).toFixed(2) + '"');
  const pts = (a) => 'M' + a.map((p) => p[0] + ' ' + p[1]).join(' L');
  const handAt = (p, kind, col, rot) => {
    col = col || SK;
    if (kind === 'flat') return E(p[0], p[1], 7, 2.8, col, 2);
    if (kind === 'palm') return G('translate(' + p[0] + ' ' + p[1] + ') rotate(' + (rot || 0) + ')', P('M-3.6 5 Q-4.8 -2 -3.6 -6.5 Q0 -9.5 3.4 -6.5 Q4.6 -2 3.6 5 Q0 7 -3.6 5Z', col, 2) + ln('M3.4 1 Q7 -1 6.6 -4', OL, 1.8));
    if (kind === 'point') return C(p[0], p[1], 4.6, col, 2) + ln('M' + (p[0] + 3) + ' ' + (p[1] - 2) + ' L' + (p[0] + 10) + ' ' + (p[1] - 6), OL, 4.6) + ln('M' + (p[0] + 3) + ' ' + (p[1] - 2) + ' L' + (p[0] + 10) + ' ' + (p[1] - 6), col, 2.2);
    return C(p[0], p[1], 4.6, col, 2);
  };
  /* P: hd[x,y], ha, hm, nk, hp, kn, an, ft[ heel, toe ], el, wr, hk (نوع اليد) ؛ وللبعيدة: kn2, an2, ft2, el2, wr2, hk2 */
  function kidSide(Q) {
    const off = (p, dx, dy) => p && [p[0] + (dx == null ? -3 : dx), p[1] + (dy == null ? -1 : dy)];
    const kn2 = Q.kn2 || off(Q.kn), an2 = Q.an2 || off(Q.an), ft2 = Q.ft2 || (Q.ft && Q.ft.map((p) => off(p)));
    const el2 = Q.el2 || off(Q.el, -2, -1), wr2 = Q.wr2 || off(Q.wr, -2, -1);
    let s = '';
    // الذراع البعيدة والساق البعيدة (أغمق)
    s += tube(pts([Q.sh2 || off(Q.sh, -2, 0), el2, wr2]), SHD, 8.5) + handAt(wr2, Q.hk2 || Q.hk, SKD, Q.hr);
    s += tube(pts([ft2[0], ft2[1]]), SKD, 7) + tube(pts([Q.hp, kn2, an2]), PAD, 11.5);
    // الجذع والرقبة
    s += tube(pts([Q.nk, Q.hp]), SH, 23);
    s += tube(pts([Q.hp, Q.kn, Q.an]), PA, 11.5) + tube(pts([Q.ft[0], Q.ft[1]]), SK, 7);
    s += C(Q.hp[0], Q.hp[1], 5.2, PA, 0);
    s += headSide(Q.hd[0], Q.hd[1], Q.ha || 0, Q.hm);
    s += tube(pts([Q.sh, Q.el, Q.wr]), SH, 8.5) + handAt(Q.wr, Q.hk, SK, Q.hr);
    return s;
  }
  const POSE = {
    stand: { hd: [160, 64], nk: [158, 84], sh: [158, 90], hp: [158, 124], kn: [159, 151], an: [158, 176], ft: [[155, 179], [171, 179]], el: [159, 112], wr: [161, 133] },
    fold: { hd: [160, 64], nk: [158, 84], sh: [158, 90], hp: [158, 124], kn: [159, 151], an: [158, 176], ft: [[155, 179], [171, 179]], el: [160, 112], wr: [176, 104], el2: [158, 111], wr2: [174, 106] },
    takbir: { hd: [160, 64], nk: [158, 84], sh: [158, 90], hp: [158, 124], kn: [159, 151], an: [158, 176], ft: [[155, 179], [171, 179]], el: [169, 103], wr: [157, 73], hk: 'palm', el2: [167, 103], wr2: [161, 72] },
    ruku: { hd: [206, 122], ha: 90, nk: [190, 121], sh: [185, 122], hp: [150, 124], kn: [151, 151], an: [152, 176], ft: [[149, 179], [165, 179]], el: [170, 137], wr: [157, 148], el2: [168, 136], wr2: [155, 147] },
    sujud: { hd: [202, 168.5], ha: 105, nk: [188, 162], sh: [184, 161], hp: [150, 150], kn: [160, 176], an: [133, 167], ft: [[133, 168], [127, 180]], kn2: [157, 176], an2: [130, 167], ft2: [[130, 168], [124, 180]], el: [170, 171], wr: [194, 179], hk: 'flat', el2: [168, 170], wr2: [191, 179] },
    jalsa: { hd: [154, 106], nk: [152, 126], sh: [152, 131], hp: [150, 164], kn: [177, 176], an: [151, 178], ft: [[151, 178], [137, 179]], el: [156, 152], wr: [172, 167], el2: [154, 151], wr2: [170, 167] },
    tash: { hd: [154, 106], nk: [152, 126], sh: [152, 131], hp: [150, 164], kn: [177, 176], an: [151, 178], ft: [[151, 178], [137, 179]], el: [156, 152], wr: [172, 166], hk: 'point', el2: [154, 151], wr2: [170, 167] }
  };
  A.POSE = POSE;
  function kaaba(x, y, s) {
    return G('translate(' + x + ' ' + y + ') scale(' + (s || 1) + ')',
      P('M-14 -6 L0 -12 L14 -6 L0 0Z', '#3a3a3a', 2.2) + P('M-14 -6 L0 0 L0 22 L-14 15Z', '#1f1f1f', 2.2) + P('M0 0 L14 -6 L14 15 L0 22Z', '#2c2c2c', 2.2) +
      P('M-14 -1 L0 5 L14 -1 L14 2.5 L0 8.5 L-14 2.5Z', '#e9b840', 1.4) + R(5, 8, 5, 9, 1, '#e9b840', 1.2));
  }
  const KF = 1.24; // تكبير الطفل حول نقطة الأرض
  const sp = (p) => [+(150 + (p[0] - 160) * KF).toFixed(1), +(182 + (p[1] - 182) * KF).toFixed(1)];
  const fig = (Q) => G('translate(150 182) scale(' + KF + ') translate(-160 -182)', kidSide(Q));
  const lead = (tx, ty, p, txt, c) => ln('M' + tx + ' ' + (ty - 12) + ' L' + p[0] + ' ' + p[1], c || '#7c4a03', 1.6) + C(p[0], p[1], 3.4, '#ffd23f', 1.6) + T(tx, ty, txt, { s: 11.5, c: c || '#7c4a03' });
  function prayerRoom(body, o) {
    o = o || {};
    return bg('#fff6e4', '#fde7c2') +
      (o.noWin ? '' : '<path d="M22 100 L22 52 Q22 22 50 22 Q78 22 78 52 L78 100Z" fill="#cfeaff" stroke="' + OL + '" stroke-width="2.6"/>' + ln('M50 23 L50 99 M23 60 L77 60', '#fff', 2.4) + R(16, 98, 68, 7, 3, '#e8c48c', 2.2)) +
      '<rect x="0" y="182" width="320" height="38" fill="#f0d3a3"/><path d="M0 182 L320 182" stroke="#d9b27a" stroke-width="2"/>' +
      (o.noMat ? '' : P('M52 181 L262 181 L270 193 L44 193Z', '#b8323f', 2.6) + ln('M56 184.5 L260 184.5', '#f2c14e', 1.8) + ln('M50 190 L266 190', '#f2c14e', 1.8) +
        [44, 48, 52].map((x) => ln('M' + (x - 2) + ' 187 L' + (x - 9) + ' 187', '#f2c14e', 1.4)).join('') + [266, 270, 274].map((x) => ln('M' + x + ' 187 L' + (x + 6) + ' 187', '#f2c14e', 1.4)).join('')) +
      (o.noQibla ? '' : kaaba(294, 132, .85) + T(294, 172, 'القبلة', { s: 11.5, c: '#7c4a03' }) + arrow('M262 150 L280 150', '#16a34a', 3)) +
      body;
  }
  function salahScene(st) {
    switch (st) {
      case 'niyyah': return prayerRoom(fig(POSE.stand) + heart(sp([166, 104])[0], sp([166, 104])[1], 1) + sparkle(196, 80, 6) + sparkle(112, 40, 5) + bubble(176, 18, 96, 30, 'النية في القلب', 168, 50, 12.5));
      case 'takbir': return prayerRoom(fig(Object.assign({}, POSE.takbir)) + bubble(176, 16, 80, 30, 'الله أكبر', 166, 46, 13) + lead(70, 66, sp([156, 73]), 'اليدان حذو الأذنين'), { noWin: true });
      case 'qiyam': return prayerRoom(fig(POSE.fold) + bubble(176, 16, 80, 30, 'الفاتحة', 166, 46, 13));
      case 'ruku': {
        const a = sp([146, 109]), b = sp([194, 109]);
        return prayerRoom(fig(POSE.ruku) + ln('M' + a[0] + ' ' + a[1] + ' L' + b[0] + ' ' + b[1], '#16a34a', 2.6, ' stroke-dasharray="6 5"') + T(146, 80, 'الظهر مستوٍ', { s: 12, c: '#15803d' }) +
          lead(84, 164, sp([157, 148]), 'اليدان على الركبتين') + bubble(178, 14, 126, 30, 'سبحان ربي العظيم', 214, 74, 12));
      }
      case 'itidal': return prayerRoom(fig(POSE.stand) + bubble(170, 14, 140, 30, 'سمع الله لمن حمده', 164, 46, 12) + bubble(178, 52, 126, 28, 'ربنا ولك الحمد', 168, 82, 12));
      case 'sujud': case 'sujud2':
        return prayerRoom(fig(POSE.sujud) +
          lead(276, 210, sp([204, 181.5]), 'الجبهة والأنف') + lead(208, 210, sp([194, 180]), 'الكفّان') + lead(150, 210, sp([160, 180]), 'الركبتان') + lead(82, 210, sp([126, 180.5]), 'أطراف القدمين') +
          bubble(176, 40, 128, 30, 'سبحان ربي الأعلى', 214, 112, 12) +
          (st === 'sujud2' ? C(126, 46, 17, '#16a34a', 2.6) + T(126, 53, '٢', { s: 20, c: '#fff', st: false }) : ''), { noQibla: true });
      case 'jalsa': return prayerRoom(fig(POSE.jalsa) + bubble(172, 36, 100, 30, 'رب اغفر لي', 160, 72, 13));
      case 'tash': return prayerRoom(fig(POSE.tash) + bubble(172, 36, 100, 30, 'التحيات لله', 160, 72, 13) + lead(236, 120, sp([182, 160]), 'السبّابة'));
      case 'taslim': {
        const bust = (turn, tx) => G('translate(' + tx + ' 50) scale(.64)', kidFront({ turn: turn, cap: true }));
        return bg('#fff6e4', '#fde7c2') + '<rect x="0" y="190" width="320" height="30" fill="#f0d3a3"/>' + ln('M160 30 L160 186', '#e7cfa3', 2) +
          G('', bust('r', 116) + C(286, 32, 14, '#16a34a', 2.4) + T(286, 38, '١', { s: 16, c: '#fff', st: false }) + T(240, 38, 'يمينًا', { s: 15, c: '#15803d' }) + arrow('M228 92 Q206 70 186 84', '#16a34a', 3), 'art-tr') +
          G('', bust('l', -42) + C(132, 32, 14, '#16a34a', 2.4) + T(132, 38, '٢', { s: 16, c: '#fff', st: false }) + T(84, 38, 'يسارًا', { s: 15, c: '#15803d' }) + arrow('M92 92 Q114 70 134 84', '#16a34a', 3), 'art-tl') +
          T(160, 212, 'السلام عليكم ورحمة الله', { s: 14, c: '#7c4a03' });
      }
    }
    return prayerRoom(fig(POSE.stand));
  }

  /* ---------- الطفل من الأمام (للوضوء) ---------- */
  const mitten = (x, y, rot, s, col, flip) => G('translate(' + x + ' ' + y + ') rotate(' + (rot || 0) + ') scale(' + (flip ? -(s || 1) : (s || 1)) + ' ' + (s || 1) + ')',
    P('M-8 7 Q-10 -6 -7.5 -12.5 Q-4 -16 0 -15.5 Q4.5 -16 7.5 -12.5 Q10 -6 8.5 7 Q6 12.5 0 12.5 Q-6 12.5 -8 7Z', col || SK, 2.3) +
    P('M-8 1.5 Q-14.5 -1 -13 -6.5 Q-11.5 -8.5 -8.8 -5', col || SK, 2.1) + ln('M-2.6 -13.5 L-2.6 -5 M2.6 -13.5 L2.6 -5', SKD, 1.4));
  function kidFront(o) { // o: arms [[shoulder, elbow, hand, rot, flip]...], face: 'smile'|'puff'|'closed', hair
    o = o || {};
    const hx = 160, hy = o.hy || 92;
    let s = '';
    // الجسم
    s += P('M100 220 Q102 160 124 148 Q142 140 160 140 Q178 140 196 148 Q218 160 220 220Z', o.shirt || SH, 3);
    s += P('M146 142 Q160 152 174 142', 'none', 2.4);
    s += tube('M154 124 L154 140 M166 124 L166 140', SK, 6);
    s += R(150, 122, 20, 22, 8, SK, 0);
    // الرأس
    s += E(hx - 29, hy + 4, 6, 8, SK, 2.4) + E(hx + 29, hy + 4, 6, 8, SK, 2.4) + ln('M' + (hx - 30) + ' ' + (hy + 1) + ' Q' + (hx - 27) + ' ' + (hy + 4) + ' ' + (hx - 30) + ' ' + (hy + 8), SKD, 1.6) + ln('M' + (hx + 30) + ' ' + (hy + 1) + ' Q' + (hx + 27) + ' ' + (hy + 4) + ' ' + (hx + 30) + ' ' + (hy + 8), SKD, 1.6);
    if (o.turn) { // الرأس ملتفت: «r» إلى يمين الطفل (يسار الشاشة)
      s += G('translate(' + hx + ' ' + hy + ') scale(' + (o.turn === 'r' ? -2.15 : 2.15) + ' 2.15)', thin(headSide(0, 0, 0, o.cap ? 'side' : 'bare'), .55));
    } else {
    s += C(hx, hy, 30, SK, 3);
    s += P('M' + (hx - 30) + ' ' + (hy - 2) + ' Q' + (hx - 32) + ' ' + (hy - 30) + ' ' + hx + ' ' + (hy - 32) + ' Q' + (hx + 32) + ' ' + (hy - 30) + ' ' + (hx + 30) + ' ' + (hy - 2) + ' Q' + (hx + 24) + ' ' + (hy - 18) + ' ' + (hx + 8) + ' ' + (hy - 19) + ' Q' + (hx - 4) + ' ' + (hy - 12) + ' ' + (hx - 14) + ' ' + (hy - 19) + ' Q' + (hx - 26) + ' ' + (hy - 16) + ' ' + (hx - 30) + ' ' + (hy - 2) + 'Z', HAIR, 3);
    if (o.cap) s += P('M' + (hx - 30.5) + ' ' + (hy - 6) + ' A30.6 30.6 0 0 1 ' + (hx + 30.5) + ' ' + (hy - 6) + ' Q' + hx + ' ' + (hy - 1) + ' ' + (hx - 30.5) + ' ' + (hy - 6) + 'Z', '#fff', 2.8) + ln('M' + (hx - 18) + ' ' + (hy - 14) + ' L' + (hx - 13) + ' ' + (hy - 14) + ' M' + (hx - 3) + ' ' + (hy - 16) + ' L' + (hx + 3) + ' ' + (hy - 16) + ' M' + (hx + 13) + ' ' + (hy - 14) + ' L' + (hx + 18) + ' ' + (hy - 14), '#cbd5e1', 2);
    if (o.wet) s += [[-12, -26], [6, -28], [18, -22]].map((d) => drop(hx + d[0], hy + d[1], .55, 0, 'art-static')).join('');
    // الوجه
    const f = o.face || 'smile';
    if (f === 'closed') s += ln('M' + (hx - 15) + ' ' + (hy + 1) + ' Q' + (hx - 10) + ' ' + (hy + 4) + ' ' + (hx - 5) + ' ' + (hy + 1), OL, 2.6) + ln('M' + (hx + 5) + ' ' + (hy + 1) + ' Q' + (hx + 10) + ' ' + (hy + 4) + ' ' + (hx + 15) + ' ' + (hy + 1), OL, 2.6);
    else s += E(hx - 10, hy, 3.4, 4.2, OL, 0) + E(hx + 10, hy, 3.4, 4.2, OL, 0) + C(hx - 9, hy - 1.6, 1.3, '#fff', 0) + C(hx + 11, hy - 1.6, 1.3, '#fff', 0);
    s += ln('M' + (hx - 15) + ' ' + (hy - 9) + ' Q' + (hx - 10) + ' ' + (hy - 12) + ' ' + (hx - 5) + ' ' + (hy - 9.5), OL, 2.2) + ln('M' + (hx + 5) + ' ' + (hy - 9.5) + ' Q' + (hx + 10) + ' ' + (hy - 12) + ' ' + (hx + 15) + ' ' + (hy - 9), OL, 2.2);
    s += C(hx - 18, hy + 10, 5, '#ff8f6b', 0, ' opacity=".45"') + C(hx + 18, hy + 10, 5, '#ff8f6b', 0, ' opacity=".45"');
    s += ln('M' + (hx - 1.5) + ' ' + (hy + 4) + ' Q' + (hx + 1.5) + ' ' + (hy + 8) + ' ' + (hx - 2) + ' ' + (hy + 9), SKD, 2);
    if (f === 'puff') s += E(hx, hy + 16, 4.5, 3.6, '#7a2e12', 2.2) + C(hx - 20, hy + 12, 6, '#ffb59a', 0, ' opacity=".7"') + C(hx + 20, hy + 12, 6, '#ffb59a', 0, ' opacity=".7"');
    else if (f === 'talk') s += P('M' + (hx - 7) + ' ' + (hy + 14) + ' Q' + hx + ' ' + (hy + 15) + ' ' + (hx + 7) + ' ' + (hy + 14) + ' Q' + (hx + 6) + ' ' + (hy + 22) + ' ' + hx + ' ' + (hy + 22) + ' Q' + (hx - 6) + ' ' + (hy + 22) + ' ' + (hx - 7) + ' ' + (hy + 14) + 'Z', '#7a2e12', 2.2);
    else s += ln('M' + (hx - 8) + ' ' + (hy + 14) + ' Q' + hx + ' ' + (hy + 21) + ' ' + (hx + 8) + ' ' + (hy + 14), OL, 2.6);
    }
    // الذراعان: كمّ مرفوع إلى ما فوق المرفق
    (o.arms || [[[124, 156], [112, 190], [116, 222], 0], [[196, 156], [208, 190], [204, 222], 0, 1]]).forEach((a) => {
      const m = [a[0][0] + (a[1][0] - a[0][0]) * .55, a[0][1] + (a[1][1] - a[0][1]) * .55];
      s += tube(pts([a[0], a[1], a[2]]), SK, 11) + tube(pts([a[0], m]), o.shirt || SH, 16) + mitten(a[2][0], a[2][1], a[3] || 0, a[5] || 1, SK, a[4]);
    });
    return s;
  }
  function faucet(x, y, flow, len) {
    let s = R(x - 4, y - 30, 70, 12, 6, '#cbd5e1', 2.6) + P('M' + (x - 6) + ' ' + (y - 24) + ' Q' + (x - 10) + ' ' + (y - 24) + ' ' + (x - 10) + ' ' + (y - 16) + ' L' + (x - 10) + ' ' + (y - 6) + ' L' + (x + 4) + ' ' + (y - 6) + ' L' + (x + 4) + ' ' + (y - 16) + ' Q' + (x + 4) + ' ' + (y - 24) + ' ' + (x + 8) + ' ' + (y - 24) + 'Z', '#e2e8f0', 2.6) +
      R(x + 30, y - 40, 14, 10, 4, '#60a5fa', 2.4) + R(x - 12, y - 8, 18, 5, 2, '#94a3b8', 2.2) + ln('M' + (x + 6) + ' ' + (y - 27) + ' L' + (x + 54) + ' ' + (y - 27), '#fff', 2);
    if (flow) {
      const L = len || 60, id = uid();
      s += '<defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfe6ff"/><stop offset="1" stop-color="#7cc8ff" stop-opacity=".6"/></linearGradient></defs>' +
        '<path d="M' + (x - 7) + ' ' + (y - 3) + ' L' + (x + 1) + ' ' + (y - 3) + ' L' + (x + 3) + ' ' + (y + L) + ' L' + (x - 9) + ' ' + (y + L) + 'Z" fill="url(#' + id + ')" stroke="#5aaee8" stroke-width="1.4"/>' +
        G('', ln('M' + (x - 3) + ' ' + y + ' L' + (x - 3) + ' ' + (y + L), '#fff', 1.6, ' stroke-dasharray="6 10"'), 'art-flow');
    }
    return s;
  }
  const tiles = () => bg('#e9f6ff', '#d6eefc') + '<g opacity=".55">' + [40, 80, 120, 160].map((y) => ln('M0 ' + y + ' L320 ' + y, '#c3e3f7', 1.6)).join('') + [40, 80, 120, 160, 200, 240, 280].map((x) => ln('M' + x + ' 0 L' + x + ' 220', '#c3e3f7', 1.6)).join('') + '</g>';
  const dashLimit = (d, c) => ln(d, c || '#16a34a', 3, ' stroke-dasharray="6 5"');
  function wuduScene(st) {
    const drops = (pts2) => pts2.map((p, i) => drop(p[0], p[1], p[2] || 1, (i * 0.35).toFixed(2))).join('');
    switch (st) {
      case 'niyyah':
        return tiles() + P('M216 150 L314 150 L306 178 Q300 186 290 186 L240 186 Q230 186 224 178Z', '#fff', 2.6) + R(210, 144, 108, 10, 5, '#e2e8f0', 2.6) + faucet(262, 138, false) +
          kidFront({ arms: [[[124, 156], [112, 190], [116, 222], 0], [[196, 156], [208, 190], [204, 222], 0, 1]], face: 'talk' }) +
          bubble(22, 22, 96, 34, 'بسم الله', 112, 70, 15) + heart(160, 178, 1) + sparkle(228, 40, 6) + sparkle(92, 120, 5);
      case 'hands':
        return tiles() + faucet(160, 44, true, 82) +
          G('translate(160 140) scale(2.1)', mitten(-9, 0, 28, 1, SK, false) + mitten(9, 0, -28, 1, SK, true)) +
          drops([[118, 170], [204, 176, .9], [140, 196, .8], [184, 200, .8]]) + P('M70 196 L250 196 L240 214 L80 214Z', '#fff', 2.6) +
          T(70, 60, 'نغسل الكفّين', { s: 14, c: '#2563eb' }) + sparkle(250, 120, 6) + sparkle(76, 120, 5);
      case 'mouth':
        return tiles() + kidFront({ face: 'puff', arms: [[[124, 156], [126, 176], [150, 128], 160, 0, 1.05], [[196, 156], [208, 190], [204, 222], 0, 1]] }) +
          drops([[146, 126, .7], [154, 132, .6]]) + bubble(212, 24, 92, 32, 'المضمضة', 196, 80, 14) + arrow('M196 100 Q186 108 176 108', '#2563eb', 2.6);
      case 'nose':
        return tiles() + kidFront({ face: 'closed', arms: [[[124, 156], [128, 170], [150, 112], 150, 0, .95], [[196, 156], [208, 190], [204, 222], 0, 1]] }) +
          drops([[156, 104, .55], [148, 110, .55]]) + bubble(212, 24, 96, 32, 'الاستنشاق', 196, 80, 14) + arrow('M200 96 Q186 100 170 98', '#2563eb', 2.6);
      case 'face':
        return tiles() + kidFront({ face: 'closed', wet: true, arms: [[[124, 156], [108, 150], [130, 100], 20, 0, 1], [[196, 156], [212, 150], [190, 100], -20, 1, 1]] }) +
          '<ellipse cx="160" cy="96" rx="40" ry="44" fill="none" stroke="#16a34a" stroke-width="3" stroke-dasharray="6 5"/>' +
          T(276, 50, 'من منابت الشعر', { s: 11.5, c: '#15803d' }) + T(276, 140, 'إلى أسفل الذقن', { s: 11.5, c: '#15803d' }) + T(52, 96, 'من الأذن', { s: 11.5, c: '#15803d' }) + T(52, 112, 'إلى الأذن', { s: 11.5, c: '#15803d' }) +
          drops([[140, 132, .6], [178, 136, .6], [160, 144, .6]]);
      case 'arms': // ذراع ممدودة تُغسل من أطراف الأصابع إلى المرفق
        return tiles() + faucet(140, 40, true, 70) +
          tube('M48 128 L230 128', SK, 30) + C(232, 128, 18, SH, 3) + P('M232 110 L320 104 L320 152 L232 146Z', SH, 3) + C(232, 128, 15, SH, 0) +
          G('translate(40 128) rotate(-90) scale(1.9)', mitten(0, 0, 0, 1, SK, false)) +
          G('translate(148 98) rotate(160) scale(1.6)', mitten(0, 0, 0, 1, SK, true)) +
          E(218, 128, 6, 9, SKD, 0, ' opacity=".7"') +
          dashLimit('M20 168 L226 168') + ln('M20 160 L20 176 M226 160 L226 176', '#16a34a', 3) + T(124, 190, 'من أطراف الأصابع إلى المرفق', { s: 13, c: '#15803d' }) +
          arrow('M214 64 Q222 96 220 112', '#e11d48', 2.6) + T(214, 56, 'المرفق', { s: 13, c: '#e11d48' }) +
          drops([[112, 150, .8], [176, 152, .8], [80, 154, .7]]) + T(64, 40, 'اليمنى ثم اليسرى', { s: 12.5, c: '#2563eb' });
      case 'head': // رأس من الجانب: اليدان المبللتان من مقدّم الرأس إلى القفا ثم العودة
        return tiles() + P('M118 220 Q120 186 140 176 L200 176 Q222 186 224 220Z', SH, 3) + tube('M164 150 L164 180', SK, 22) +
          thin(headSide(160, 120, 0, 'bare'), .36).replace('translate(160 120) rotate(0)', 'translate(160 120) scale(3.7)') +
          G('translate(190 68) rotate(-62) scale(2.3)', mitten(0, 0, 0, 1, SK, true)) +
          arrow('M226 46 Q170 -6 100 52', '#2563eb', 3.4) + arrow('M108 70 Q164 26 214 60', '#16a34a', 3.4) +
          T(262, 30, 'ذهابًا', { s: 13, c: '#2563eb' }) + T(64, 92, 'وإيابًا', { s: 13, c: '#15803d' }) +
          [[180, 70], [140, 62], [120, 84]].map((d, i) => drop(d[0], d[1], .6, i * .3, 'art-static')).join('') +
          T(58, 192, 'نمسح الرأس', { s: 12.5, c: '#2563eb' }) + T(58, 208, 'مرة واحدة', { s: 12.5, c: '#2563eb' });
      case 'ears':
        return tiles() + kidFront({ arms: [[[124, 156], [100, 140], [124, 92], 10, 0, .9], [[196, 156], [220, 140], [196, 92], -10, 1, .9]] }) +
          C(131, 96, 13, 'none', 0, ' stroke="#2563eb" stroke-width="2.6" stroke-dasharray="4 4"') + C(189, 96, 13, 'none', 0, ' stroke="#2563eb" stroke-width="2.6" stroke-dasharray="4 4"') +
          T(160, 30, 'السبّابتان داخل الأذنين، والإبهامان خلفهما', { s: 12, c: '#2563eb' });
      case 'feet': {
        const foot = 'M70 150 Q66 128 74 112 L74 60 L112 60 L112 118 Q120 136 170 142 Q212 146 220 160 Q222 172 206 174 L84 174 Q70 172 70 150Z';
        return tiles() + R(30, 176, 260, 18, 9, '#e2e8f0', 2.6) + faucet(170, 60, true, 76) +
          P('M66 0 L66 70 L120 70 L120 0Z', PA, 3) + P(foot, SK, 3) + R(64, 60, 58, 12, 5, PAD, 2.6) +
          C(108, 136, 6, SKD, 0, ' opacity=".8"') + [206, 196, 186, 177, 168].map((x, i) => E(x, 166 - i * .5, 5 - i * .35, 3.5, '#ffd6b8', 1.4)).join('') +
          dashLimit('M60 104 Q100 96 128 112') + arrow('M146 92 Q130 100 116 128', '#e11d48', 2.6) + T(170, 88, 'الكعبان', { s: 13, c: '#e11d48' }) +
          T(262, 120, 'مع الكعبين', { s: 12.5, c: '#15803d' }) + T(262, 146, 'اليمنى ثم اليسرى', { s: 12.5, c: '#2563eb' }) +
          drops([[150, 150, .7], [196, 152, .7], [230, 160, .6]]);
      }
      case 'dua':
        return tiles() + kidFront({ face: 'talk', arms: [[[124, 156], [112, 190], [116, 222], 0], [[196, 156], [208, 190], [204, 222], 0, 1]] }) +
          bubble(14, 14, 292, 40, '', 150, 62) + T(160, 31, 'أشهد أن لا إله إلا الله وحده لا شريك له', { s: 12.5, st: false }) + T(160, 47, 'وأشهد أن محمدًا عبده ورسوله', { s: 12.5, st: false }) +
          sparkle(70, 110, 7) + sparkle(250, 100, 7) + sparkle(236, 170, 5) + sparkle(84, 176, 5);
    }
    return tiles();
  }
  /* ---------- الأذان ---------- */
  function mosque(x, y, s, c) {
    c = c || '#16a34a';
    return G('translate(' + x + ' ' + y + ') scale(' + (s || 1) + ')',
      R(-58, -40, 116, 60, 4, '#fff8e6', 3) + P('M-34 -40 Q-34 -76 0 -86 Q34 -76 34 -40Z', c, 3) + ln('M-22 -50 Q-22 -66 -10 -74', shade(c, .45), 3) +
      ln('M0 -86 L0 -96', OL, 2.6) + P('M3.6 -104 A5 5 0 1 0 3.6 -95 A3.8 3.8 0 1 1 3.6 -104Z', '#ffc83d', 1.6) +
      P('M-14 20 L-14 -2 Q-14 -14 0 -16 Q14 -14 14 -2 L14 20Z', shade(c, -.25), 2.6) +
      P('M-46 -6 Q-46 -16 -38 -16 Q-30 -16 -30 -6 L-30 4 L-46 4Z', shade(c, .3), 2.2) + P('M30 -6 Q30 -16 38 -16 Q46 -16 46 -6 L46 4 L30 4Z', shade(c, .3), 2.2) +
      // المئذنة
      R(64, -104, 18, 124, 3, '#fff8e6', 3) + R(60, -84, 26, 8, 3, shade(c, .2), 2.6) + P('M62 -104 L73 -128 L84 -104Z', c, 2.6) + ln('M73 -128 L73 -136', OL, 2.2) + C(73, -138, 2.6, '#ffc83d', 1.4) +
      P('M68 -98 Q68 -102 73 -102 Q78 -102 78 -98 L78 -90 L68 -90Z', '#7cc8ff', 1.8));
  }
  const waves = (x, y, n) => G('', [0, 1, 2].slice(0, n || 3).map((i) => ln('M' + (x + 8 + i * 9) + ' ' + (y - 8 - i * 4) + ' Q' + (x + 14 + i * 11) + ' ' + y + ' ' + (x + 8 + i * 9) + ' ' + (y + 8 + i * 4), '#2563eb', 2.6, ' opacity="' + (1 - i * .25) + '"')).join(''), 'art-waves');
  function adhanScene(st) {
    const sky = { fajr: ['#3b4a8a', '#f7a86b'], iqama: ['#fff6e4', '#fde7c2'] }[st] || ['#bfe6ff', '#fff3d6'];
    const banner = (t, times) => P('M14 24 L182 24 L174 44 L182 64 L14 64 L22 44Z', '#fff7e0', 2.8) + T(98, 51, t, { s: t.length > 16 ? 13 : 17, st: false, c: '#14532d' }) +
      (times ? C(196, 44, 15, '#ff9f1c', 2.6) + T(196, 50, '×' + times, { s: 14, c: '#fff', st: false }) : '');
    const base = (extra) => bg(sky[0], sky[1]) + (st === 'fajr' ? C(60, 150, 26, '#ffd27a', 0, ' opacity=".9"') + [[40, 30], [120, 20], [260, 40], [200, 16]].map((p) => spark(p[0], p[1], 4, '#fff')).join('') : C(56, 150, 0, 'none', 0)) +
      '<path d="M0 196 Q80 186 160 192 Q240 198 320 188 L320 220 L0 220Z" fill="#9bd88b" stroke="' + OL + '" stroke-width="2.4"/>' + mosque(222, 176, .95) + waves(296, 48) + (extra || '');
    switch (st) {
      case 'intro': {
        const ic = [
          C(0, 4, 11, '#ffc46b', 2.2) + R(-15, 5.5, 30, 12, 0, '#fff', 0) + ln('M-15 4 L15 4', OL, 2.2),
          C(0, 0, 9, '#ffd23f', 2.2) + [0, 1, 2, 3, 4, 5, 6, 7].map((k) => ln('M' + (12 * Math.cos(k * .785)).toFixed(1) + ' ' + (12 * Math.sin(k * .785)).toFixed(1) + ' L' + (15.5 * Math.cos(k * .785)).toFixed(1) + ' ' + (15.5 * Math.sin(k * .785)).toFixed(1), '#f59e0b', 2)).join(''),
          C(-3, 3, 9, '#ffb347', 2.2) + ln('M-15 13 L15 13', OL, 2),
          C(0, 8, 11, '#ff7a45', 2.2) + R(-15, 9.5, 30, 12, 0, '#fff', 0) + ln('M-15 8 L15 8', OL, 2.2),
          crescent(0, 2, 10, '#fde68a')
        ];
        return base(R(6, 10, 222, 58, 14, '#fff', 2.4) + ic.map((g, i) => G('translate(' + (204 - i * 42) + ' 28)', g) + T(204 - i * 42, 60, ['الفجر', 'الظهر', 'العصر', 'المغرب', 'العشاء'][i], { s: 11 })).join(''));
      }
      case 'takbir': return base(banner('الله أكبر', 4));
      case 'shahada1': return base(banner('أشهد أن لا إله إلا الله', 2));
      case 'shahada2': return base(banner('أشهد أن محمدًا رسول الله', 2));
      case 'salah': return base(banner('حي على الصلاة', 2));
      case 'falah': return base(banner('حي على الفلاح', 2));
      case 'end': return base(banner('الله أكبر', 2) + P('M14 74 L182 74 L174 94 L182 114 L14 114 L22 94Z', '#fff7e0', 2.8) + T(98, 101, 'لا إله إلا الله', { s: 16, st: false, c: '#14532d' }) + C(196, 94, 15, '#ff9f1c', 2.6) + T(196, 100, '×1', { s: 14, c: '#fff', st: false }));
      case 'fajr': return base(banner('الصلاة خير من النوم', 2));
      case 'iqama': {
        return bg('#fff6e4', '#fde7c2') + '<rect x="0" y="182" width="320" height="38" fill="#f0d3a3"/>' +
          G('translate(22 54) scale(.72)', [0, 1, 2].map((i) => P('M' + (22 + i * 100) + ' 181 L' + (102 + i * 100) + ' 181 L' + (108 + i * 100) + ' 193 L' + (16 + i * 100) + ' 193Z', '#b8323f', 2.4)).join('') +
            G('translate(-90 0)', fig(POSE.fold)) + G('translate(10 0)', fig(POSE.fold)) + G('translate(110 0)', fig(POSE.fold))) +
          P('M14 12 L210 12 L202 30 L210 48 L14 48 L22 30Z', '#fff7e0', 2.8) + T(112, 37, 'قد قامت الصلاة', { s: 17, st: false, c: '#14532d' }) + kaaba(290, 118, .85) + T(290, 158, 'القبلة', { s: 11.5, c: '#7c4a03' }) + arrow('M258 138 L276 138', '#16a34a', 3);
      }
      case 'listen':
        return base(G('translate(-40 82) scale(.62)', kidFront({ face: 'talk' })) + bubble(12, 18, 150, 34, 'نردّد مع المؤذن', 64, 120, 14));
    }
    return base();
  }

  /* ---------- الساعة ---------- */
  function clockFace(cx, cy, r, h, m, o) {
    o = o || {};
    const ha = ((h % 12) + m / 60) * 30, ma = m * 6;
    let s = C(cx, cy + 4, r, shade('#2563eb', -.3), 0) + C(cx, cy, r, '#2563eb', 3) + C(cx, cy, r - 9, '#fffdf5', 2.6);
    if (o.shade) s += '<path d="M' + cx + ' ' + cy + ' L' + cx + ' ' + (cy - r + 10) + ' A' + (r - 10) + ' ' + (r - 10) + ' 0 ' + (o.shade > 180 ? 1 : 0) + ' 1 ' + (cx + (r - 10) * Math.sin(o.shade * Math.PI / 180)).toFixed(1) + ' ' + (cy - (r - 10) * Math.cos(o.shade * Math.PI / 180)).toFixed(1) + 'Z" fill="#bfe3ff" opacity=".8"/>';
    for (let i = 0; i < 60; i++) { const a = i * 6 * Math.PI / 180, r1 = r - 11, r2 = i % 5 ? r - 15 : r - 19; s += ln('M' + (cx + r1 * Math.sin(a)).toFixed(1) + ' ' + (cy - r1 * Math.cos(a)).toFixed(1) + ' L' + (cx + r2 * Math.sin(a)).toFixed(1) + ' ' + (cy - r2 * Math.cos(a)).toFixed(1), i % 5 ? '#cbd5e1' : OL, i % 5 ? 1.2 : 2.4); }
    for (let i = 1; i <= 12; i++) { const a = i * 30 * Math.PI / 180, rr = r - 30; s += T((cx + rr * Math.sin(a)).toFixed(1), (cy - rr * Math.cos(a) + 5.5).toFixed(1), String(i), { s: r > 70 ? 16 : 12, st: false, c: o.hl === 'n' ? '#e11d48' : OL }); }
    const hand = (ang, len, w, col, glow) => G('rotate(' + ang + ' ' + cx + ' ' + cy + ')', (glow ? ln('M' + cx + ' ' + (cy + 8) + ' L' + cx + ' ' + (cy - len), '#ffe066', w + 10) : '') + tube('M' + cx + ' ' + (cy + 8) + ' L' + cx + ' ' + (cy - len), col, w));
    s += hand(ha, r * .45, 7, '#ef4444', o.hl === 'h') + hand(ma, r * .7, 4.6, '#2563eb', o.hl === 'm');
    if (o.sec) s += G('', ln('M' + cx + ' ' + (cy + 10) + ' L' + cx + ' ' + (cy - r * .74), '#f59e0b', 1.6), 'art-sec" style="transform-origin:' + cx + 'px ' + cy + 'px');
    s += C(cx, cy, 5.5, '#ffd23f', 2.4);
    return s;
  }
  function clockScene(st, rest) {
    const base = bg('#fff6e4', '#ffe9c9');
    if (st === 'dig') {
      const h = +rest[0], m = +rest[1];
      return base + clockFace(232, 108, 72, h, m) + R(20, 72, 120, 64, 14, '#1f2937', 3) + R(28, 80, 104, 48, 9, '#0f172a', 0) +
        T(80, 116, String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0'), { s: 32, c: '#4ade80', st: false, dir: 'ltr' }) + T(80, 160, 'ساعة رقمية', { s: 13 }) + T(232, 206, 'ساعة بعقارب', { s: 13 });
    }
    if (st === 'day') return base + C(80, 90, 40, '#ffd23f', 3) + [0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const a = i * Math.PI / 4; return ln('M' + (80 + 48 * Math.cos(a)).toFixed(1) + ' ' + (90 + 48 * Math.sin(a)).toFixed(1) + ' L' + (80 + 58 * Math.cos(a)).toFixed(1) + ' ' + (90 + 58 * Math.sin(a)).toFixed(1), '#f59e0b', 4); }).join('') +
      crescent(244, 92, 36) + T(160, 100, '+', { s: 30 }) + T(80, 170, '١٢ ساعة نهار', { s: 13 }) + T(240, 170, '١٢ ساعة ليل', { s: 13 }) + T(160, 206, 'اليوم ٢٤ ساعة، والساعة ٦٠ دقيقة', { s: 14, c: '#2563eb' });
    const h = +st, m = +(rest[0] || 0), hl = rest[1];
    const sh = m === 30 ? 180 : m === 15 ? 90 : m === 45 ? 270 : 0;
    let s = base + clockFace(160, 110, 92, h, m, { hl: hl, shade: rest[2] === 's' ? sh : 0, sec: hl === 'x' });
    if (hl === 'h') s += T(272, 28, 'القصير', { s: 15, c: '#ef4444' }) + T(272, 48, 'للساعات', { s: 13, c: '#ef4444' });
    if (hl === 'm') s += T(48, 28, 'الطويل', { s: 15, c: '#2563eb' }) + T(48, 48, 'للدقائق', { s: 13, c: '#2563eb' });
    return s;
  }

  /* ---------- النقود (عملات عامة بلا اسم عملة) ---------- */
  const coin = (x, y, v, r) => { r = r || 18; const big = v >= 10;
    return C(x, y + 3, r, '#a8741a', 0) + C(x, y, r, big ? '#ffc83d' : v >= 5 ? '#e5e7eb' : '#f0a85a', 2.6) + C(x, y, r - 5, 'none', 0, ' stroke="' + (big ? '#e29b12' : v >= 5 ? '#9ca3af' : '#c2763a') + '" stroke-width="1.8"') + T(x, y + r * .33, String(v), { s: r * .95, st: false }); };
  const note = (x, y, v, w) => { w = w || 96; const h = w * .5, col = { 5: '#86efac', 10: '#93c5fd', 20: '#fca5a5', 50: '#fcd34d' }[v] || '#c4b5fd';
    return R(x + 3, y + 4, w, h, 8, 'rgba(0,0,0,.12)', 0) + R(x, y, w, h, 8, col, 2.8) + R(x + 6, y + 6, w - 12, h - 12, 5, 'none', 0, ' stroke="' + shade(col, -.3) + '" stroke-width="1.6"') +
      C(x + w * .28, y + h / 2, h * .26, shade(col, .4), 1.8) + star(x + w * .28, y + h / 2, h * .14, shade(col, -.2)) + T(x + w * .68, y + h / 2 + 8, String(v), { s: h * .5, st: false }); };
  const priceTag = (x, y, v) => P('M' + x + ' ' + y + ' L' + (x + 34) + ' ' + y + ' L' + (x + 46) + ' ' + (y + 13) + ' L' + (x + 34) + ' ' + (y + 26) + ' L' + x + ' ' + (y + 26) + 'Z', '#fff', 2.4) + C(x + 36, y + 13, 2.6, '#fff', 1.6) + T(x + 17, y + 19, String(v), { s: 15, st: false, c: '#e11d48' });
  const apple = (x, y, s) => G('translate(' + x + ' ' + y + ') scale(' + (s || 1) + ')', P('M0 -12 Q-8 -18 -15 -12 Q-22 -4 -17 8 Q-12 18 -5 17 Q0 15 5 17 Q12 18 17 8 Q22 -4 15 -12 Q8 -18 0 -12Z', '#ef4444', 2.6) + ln('M0 -12 Q0 -18 3 -22', '#7c4a03', 2.6) + P('M3 -17 Q11 -23 15 -17 Q9 -13 3 -17Z', '#22c55e', 1.8) + ln('M-10 -6 Q-12 0 -10 5', '#fff', 2.4, ' opacity=".7"'));
  function moneyScene(st) {
    const base = bg('#f3fbef', '#e2f5d8');
    switch (st) {
      case 'intro': return base + note(30, 40, 20) + note(54, 70, 10) + coin(200, 80, 10, 22) + coin(240, 100, 5) + coin(176, 118, 1, 15) + coin(222, 140, 10, 20) + T(160, 196, 'النقود', { s: 18 });
      case 'types': return base + coin(70, 92, 1, 16) + coin(110, 92, 5, 19) + coin(156, 92, 10, 22) + T(112, 140, 'قطع معدنية', { s: 14 }) + note(198, 56, 10, 100) + note(206, 96, 20, 100) + T(256, 170, 'أوراق نقدية', { s: 14 });
      case 'values': return base + [[1, 56], [5, 120], [10, 186]].map((d) => coin(d[1], 70, d[0], 22)).join('') + note(232, 46, 20, 76) + note(40, 126, 5, 84) + note(136, 126, 10, 84) + note(230, 126, 50, 76) + T(160, 210, 'لكل واحدة قيمة مكتوبة عليها', { s: 13, c: '#15803d' });
      case 'equal': return base + coin(54, 100, 5, 24) + T(98, 108, '+', { s: 28 }) + coin(142, 100, 5, 24) + T(188, 108, '=', { s: 28 }) + note(212, 76, 10, 96) + T(160, 180, '5 + 5 = 10', { s: 22, dir: 'ltr', c: '#2563eb' });
      case 'buy': return base + R(20, 40, 150, 120, 12, '#fde68a', 3) + R(20, 40, 150, 22, 10, '#f97316', 3) + [0, 1, 2].map((i) => apple(52 + i * 42, 108, .9)).join('') + priceTag(110, 70, 3) +
        note(208, 70, 5, 88) + arrow('M196 96 L178 96', '#15803d', 3) + T(252, 150, 'ندفع الثمن', { s: 14 });
      case 'change': return base + apple(56, 92, 1.4) + priceTag(84, 54, 3) + note(132, 70, 5, 70) + T(222, 100, '−', { s: 26 }) + coin(246, 92, 1, 15) + coin(280, 92, 1, 15) + T(262, 132, 'الباقي', { s: 14, c: '#e11d48' }) +
        T(160, 186, '5 − 3 = 2', { s: 22, dir: 'ltr', c: '#2563eb' });
      case 'save': return base + P('M110 70 Q110 52 160 52 Q210 52 210 70 L216 160 Q216 180 160 180 Q104 180 104 160Z', '#f59e0b', 3) + R(120, 44, 80, 14, 7, '#d97706', 3) + R(146, 46, 28, 6, 3, OL, 0) +
        ln('M122 82 Q120 120 124 150', '#fde68a', 4, ' opacity=".8"') + star(160, 118, 16, '#fff1a8') + G('', coin(160, 18, 1, 13), 'art-coin') + T(258, 200, 'الحصّالة', { s: 14 }) + sparkle(240, 80, 6);
    }
    return base;
  }

  /* ---------- دورة الماء ---------- */
  const cloud = (x, y, s, c) => G('translate(' + x + ' ' + y + ') scale(' + (s || 1) + ')', P('M-30 10 Q-42 10 -40 -2 Q-38 -14 -24 -12 Q-20 -28 -2 -26 Q12 -36 24 -22 Q40 -24 40 -8 Q50 0 40 10Z', c || '#fff', 2.8));
  const sun = (x, y, r) => G('', [0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const a = i * Math.PI / 4; return ln('M' + (x + (r + 6) * Math.cos(a)).toFixed(1) + ' ' + (y + (r + 6) * Math.sin(a)).toFixed(1) + ' L' + (x + (r + 15) * Math.cos(a)).toFixed(1) + ' ' + (y + (r + 15) * Math.sin(a)).toFixed(1), '#f59e0b', 4); }).join(''), 'art-spin" style="transform-origin:' + x + 'px ' + y + 'px') +
    C(x, y, r, '#ffd23f', 3) + C(x - r * .3, y - r * .3, r * .25, '#fff4b0', 0);
  function waterScene(st) {
    const hl = (k) => st === 'all' || st === k;
    let s = bg('#cdeeff', '#eaf8ff');
    s += P('M150 150 L210 64 L246 112 L268 84 L320 150Z', '#a3b18a', 3) + P('M196 84 L210 64 L224 84 L216 80 L210 86 L204 80Z', '#fff', 2) + P('M260 94 L268 84 L276 94 L268 92Z', '#fff', 1.6);
    s += '<path d="M0 150 L320 150 L320 220 L0 220Z" fill="#86c66b"/><path d="M0 150 L320 150" stroke="' + OL + '" stroke-width="2.4"/>';
    s += P('M0 160 Q60 152 120 160 L140 220 L0 220Z', '#3b9be0', 2.6) + ln('M14 176 Q30 172 46 176 M60 194 Q76 190 92 194', '#bfe6ff', 2.4);
    s += P('M138 220 Q150 196 190 186 Q232 176 250 150 L262 150 Q248 184 206 196 Q166 206 160 220Z', hl('collect') ? '#3b9be0' : '#7cc0ee', 2.4);
    s += sun(54, 46, 20);
    s += cloud(232, 40, 1.15, '#fff');
    if (hl('evap')) s += [0, 1, 2].map((i) => G('', ln('M' + (40 + i * 26) + ' 150 Q' + (32 + i * 26) + ' 132 ' + (42 + i * 26) + ' 118 Q' + (52 + i * 26) + ' 104 ' + (44 + i * 26) + ' 92', '#2563eb', 2.6, ' stroke-dasharray="4 6" opacity=".75"'), 'art-rise" style="animation-delay:' + (i * .4) + 's')).join('') + arrow('M116 110 Q150 70 186 48', '#2563eb', 3);
    if (hl('sun')) s += [0, 1, 2].map((i) => ln('M' + (66 + i * 8) + ' ' + (72 + i * 4) + ' L' + (64 + i * 20) + ' ' + (150 - i * 2), '#f59e0b', 2.4, ' stroke-dasharray="5 5"')).join('');
    if (hl('rain')) s += [[214, 70], [230, 78], [246, 70], [262, 78], [224, 94], [252, 94]].map((p, i) => drop(p[0], p[1], .8, (i * .22).toFixed(2), 'art-rain')).join('');
    if (st === 'cond') s += [0, 1, 2].map((i) => C(196 + i * 10, 64 - i * 8, 3, '#fff', 1.4)).join('') + spark(276, 20, 5, '#fff');
    if (hl('collect')) s += arrow('M232 176 Q190 196 150 196', '#1d4ed8', 3) + arrow('M120 200 L60 196', '#1d4ed8', 3);
    const lab = { sun: ['الشمس تسخّن الماء', 132, 112], evap: ['التبخّر', 118, 136], cond: ['التكاثف', 158, 30], rain: ['المطر', 296, 76], collect: ['الجريان', 226, 212] };
    Object.keys(lab).forEach((k) => { if (st === k || (st === 'all' && k !== 'sun')) s += T(lab[k][1], lab[k][2], lab[k][0], { s: st === k ? 15 : 12, c: st === k ? '#1d4ed8' : OL }); });
    return s;
  }

  /* ---------- المجموعة الشمسية ---------- */
  const PL = [
    ['mercury', 'عطارد', 4, '#b7a99a'], ['venus', 'الزهرة', 7, '#f2c46d'], ['earth', 'الأرض', 7.5, '#3b82f6'], ['mars', 'المريخ', 5.5, '#e2582b'],
    ['jupiter', 'المشتري', 22, '#d9a86c'], ['saturn', 'زحل', 17, '#e8cf8a'], ['uranus', 'أورانوس', 11, '#8fdde8'], ['neptune', 'نبتون', 10.5, '#4f6fe0']
  ];
  function planet(p, x, y, r, hi) {
    let s = hi ? C(x, y, r + 7, '#ffe066', 0, ' opacity=".55"') : '';
    if (p[0] === 'saturn') s += E(x, y, r * 1.9, r * .5, 'none', 0, ' stroke="' + OL + '" stroke-width="4.4"') + E(x, y, r * 1.9, r * .5, 'none', 0, ' stroke="#cfb46a" stroke-width="2.4"');
    s += C(x, y, r, p[3], r < 5 ? 1.8 : 2.4);
    if (p[0] === 'earth') s += P('M' + (x - 4) + ' ' + (y - 3) + ' Q' + (x - 1) + ' ' + (y - 6) + ' ' + (x + 2) + ' ' + (y - 2) + ' Q' + x + ' ' + (y + 2) + ' ' + (x - 3) + ' ' + (y + 1) + 'Z', '#4ade80', 0);
    if (p[0] === 'jupiter') s += ln('M' + (x - r + 2) + ' ' + (y - 6) + ' L' + (x + r - 2) + ' ' + (y - 6) + ' M' + (x - r + 1) + ' ' + (y + 3) + ' L' + (x + r - 1) + ' ' + (y + 3), '#b07d45', 2.6) + E(x + 6, y + 8, 4, 2.4, '#c2552d', 0);
    if (p[0] === 'saturn') s += '<path d="M' + (x - r * 1.9) + ' ' + y + ' A' + (r * 1.9) + ' ' + (r * .5) + ' 0 0 0 ' + (x + r * 1.9) + ' ' + y + '" fill="none" stroke="' + OL + '" stroke-width="4.4"/><path d="M' + (x - r * 1.9) + ' ' + y + ' A' + (r * 1.9) + ' ' + (r * .5) + ' 0 0 0 ' + (x + r * 1.9) + ' ' + y + '" fill="none" stroke="#cfb46a" stroke-width="2.4"/>';
    if (r > 6) s += C(x - r * .35, y - r * .35, r * .22, '#fff', 0, ' opacity=".45"');
    return s;
  }
  function solarScene(st) {
    let s = bg('#1b1f4b', '#2c2a6b') + [[30, 20], [90, 200], [140, 16], [200, 206], [260, 24], [300, 196], [180, 40], [240, 180], [110, 50], [60, 170]].map((p, i) => C(p[0], p[1], i % 3 ? 1.2 : 1.8, '#fff', 0, ' opacity=".8"')).join('');
    if (st === 'moon') {
      s += sun(56, 110, 34) + E(220, 110, 70, 22, 'none', 0, ' stroke="#94a3b8" stroke-width="1.6" stroke-dasharray="4 5"') + planet(PL[2], 220, 110, 16, false) + C(286, 104, 6, '#d1d5db', 2) + arrow('M276 132 Q252 140 236 138', '#fde68a', 2.4) +
        T(220, 150, 'الأرض', { s: 13, st: false, c: '#fff' }) + T(288, 88, 'القمر', { s: 12, st: false, c: '#fff' }) + T(56, 170, 'الشمس', { s: 13, st: false, c: '#fff' });
      return s;
    }
    const sunHi = st === 'sun' || st === 'all';
    s += C(-40, 110, 78, '#ffb52e', 0, ' opacity=".35"') + C(-40, 110, 66, '#ffd23f', 3) + C(-60, 80, 14, '#fff3a6', 0, ' opacity=".8"') + (sunHi ? T(34, 204, 'الشمس', { s: 14, c: '#fde68a', st: false }) : '');
    const xs = [48, 68, 92, 116, 156, 214, 262, 296];
    PL.forEach((p, i) => {
      const hi = st === p[0] || (st === 'far' && i >= 6) || (st === 'inner' && i < 4);
      s += ln('M' + xs[i] + ' 52 L' + xs[i] + ' 168', '#ffffff', .8, ' opacity=".15"') + planet(p, xs[i], 110, p[2], hi);
      if (hi || st === 'all') s += T(xs[i], i % 2 ? 164 : 66, p[1], { s: hi ? 14 : 11, st: false, c: hi ? '#fde68a' : '#e0e7ff' });
    });
    return s;
  }

  /* ---------- نمو النبات ---------- */
  function plantScene(st) {
    const n = +st || 7;
    let s = bg('#e0f4ff', '#f5fbff') + '<rect x="0" y="130" width="320" height="90" fill="#9a6a3f"/><path d="M0 130 L320 130" stroke="' + OL + '" stroke-width="3"/>' +
      [[30, 160], [80, 190], [250, 170], [290, 200], [200, 206], [120, 150]].map((p) => E(p[0], p[1], 5, 3, '#7c5230', 0)).join('') + '<rect x="0" y="122" width="320" height="10" fill="#7ec66b"/>';
    const x = 160, g = 130;
    if (n >= 4 || st === 'needs') s += sun(270, 40, 20);
    if (n === 1) s += E(x, 158, 16, 11, '#c08a4a', 2.8) + ln('M' + (x - 6) + ' 154 Q' + x + ' 159 ' + (x + 6) + ' 154', '#8a5a2a', 2) + E(x - 5, 154, 4, 2, '#e3b27a', 0) + arrow('M206 86 L172 140', '#7c4a03', 2.6) + T(222, 80, 'بذرة', { s: 15 });
    if (n === 2) s += E(x, 152, 11, 8, '#c08a4a', 2.6) + ln('M' + x + ' 160 Q' + (x - 6) + ' 176 ' + (x + 2) + ' 192 M' + (x - 2) + ' 170 Q' + (x - 14) + ' 178 ' + (x - 18) + ' 188 M' + (x + 2) + ' 166 Q' + (x + 14) + ' 172 ' + (x + 16) + ' 184', '#f5e6c8', 2.8) +
      G('translate(70 46) rotate(24)', P('M18 -2 L46 -18 L50 -14 L20 8Z', '#60a5fa', 2.4) + P('M-22 -14 L18 -14 L22 16 L-26 16Z', '#3b82f6', 2.8) + ln('M-14 -14 Q-2 -36 10 -14', OL, 5) + ln('M-14 -14 Q-2 -36 10 -14', '#3b82f6', 2.4)) + drop(112, 86, .8, 0, 'art-rain') + drop(122, 100, .8, .3, 'art-rain') + T(232, 186, 'الجذور', { s: 14 }) + arrow('M206 184 L184 182', '#7c4a03', 2.4);
    if (n >= 3) s += ln('M' + x + ' 140 Q' + (x - 6) + ' 170 ' + (x + 2) + ' 196 M' + (x - 2) + ' 156 Q' + (x - 18) + ' 168 ' + (x - 24) + ' 186 M' + (x + 2) + ' 152 Q' + (x + 18) + ' 162 ' + (x + 22) + ' 182', '#f5e6c8', 2.8);
    const stemH = n === 3 ? 40 : n === 4 ? 70 : 80, fy = g - stemH - 14;
    if (n >= 3) s += tube('M' + x + ' ' + g + ' Q' + (x - 4) + ' ' + (g - stemH / 2) + ' ' + x + ' ' + (g - stemH), '#4caf50', 5);
    const leaf = (lx, ly, rot, sc) => G('translate(' + lx + ' ' + ly + ') rotate(' + rot + ') scale(' + (sc || 1) + ')', P('M0 0 Q12 -12 28 -4 Q14 8 0 0Z', '#5cc95e', 2.4) + ln('M2 0 Q14 -4 24 -4', '#2f8f3a', 1.4));
    if (n === 3) s += leaf(x, g - 38, -40, .75) + leaf(x, g - 38, 220, .75) + T(236, 70, 'ساق صغيرة', { s: 14 });
    if (n >= 4) s += leaf(x, g - 34, -20, 1.25) + leaf(x, g - 34, 200, 1.25) + leaf(x, g - 62, -36, 1.1) + leaf(x, g - 62, 216, 1.1);
    if (n === 4) s += T(80, 60, 'أوراق خضراء', { s: 14 }) + [0, 1, 2].map((i) => ln('M' + (252 - i * 6) + ' ' + (60 + i * 6) + ' L' + (190 - i * 4) + ' ' + (74 + i * 8), '#f59e0b', 2.2, ' stroke-dasharray="5 5"')).join('');
    if (n === 5 || st === 'needs') s += G('', [0, 1, 2, 3, 4, 5].map((i) => G('rotate(' + i * 60 + ' ' + x + ' ' + fy + ')', E(x, fy - 15, 8, 13, '#f472b6', 2.2))).join('') + C(x, fy, 8.5, '#facc15', 2.2), '');
    if (n === 5) s += G('translate(226 40)', E(0, 0, 9, 6, '#facc15', 2) + ln('M-3 -5 L-3 5 M2 -5 L2 5', OL, 1.6) + E(-2, -9, 6, 4, '#e0f2fe', 1.4, ' opacity=".9"') + E(5, -8, 5, 3.4, '#e0f2fe', 1.4, ' opacity=".9"')) + T(80, 60, 'زهرة', { s: 15 });
    if (n === 6) s += G('translate(' + x + ' ' + fy + ')', P('M0 -14 Q-16 -18 -18 0 Q-18 16 0 16 Q18 16 18 0 Q16 -18 0 -14Z', '#ef4444', 2.6) + ln('M0 -14 Q0 -20 3 -24', '#7c4a03', 2.4) + ln('M-9 -6 Q-11 0 -9 5', '#fff', 2.2, ' opacity=".7"')) +
      G('translate(236 102)', C(0, 0, 24, '#ef4444', 2.8) + C(0, 0, 21, '#fff3d6', 0) + [0, 1, 2, 3, 4].map((k) => G('rotate(' + k * 72 + ')', E(0, -8, 2.6, 5, '#6b3a12', 1.2))).join('') + ln('M0 -26 Q0 -32 3 -36', '#7c4a03', 2.4)) + T(236, 154, 'بذور جديدة', { s: 13, c: '#fff', st: OL }) + T(70, 60, 'ثمرة', { s: 15 });
    if (st === 'needs') s += cloud(80, 40, .7) + drop(70, 64, .7, 0, 'art-rain') + drop(88, 70, .7, .3, 'art-rain') + T(80, 96, 'ماء', { s: 13 }) + T(270, 86, 'ضوء', { s: 13 }) + ln('M222 104 Q232 96 242 104 Q252 112 262 104', '#60a5fa', 2.4) + ln('M226 116 Q236 108 246 116', '#60a5fa', 2.4) + T(242, 130, 'هواء', { s: 13 }) + T(60, 200, 'تربة', { s: 13, c: '#fff', st: false });
    return s;
  }
  /* ---------- جسم الإنسان ---------- */
  function bodyScene(st) {
    let s = bg('#f5f0ff', '#ebe4ff');
    const dim = (k) => (st === 'all' || st === k ? 1 : .22);
    // صورة ظلية للجسم
    const sil = 'M160 18 Q182 18 184 42 Q186 62 172 70 L172 76 Q196 80 204 92 L222 150 Q224 160 214 160 L196 108 L196 140 L194 206 L172 206 L164 148 L156 148 L148 206 L126 206 L124 140 L124 108 L106 160 Q96 160 98 150 L116 92 Q124 80 148 76 L148 70 Q134 62 136 42 Q138 18 160 18Z';
    if (st === 'bones') {
      s += P(sil, '#ede9fe', 2.6);
      s += C(160, 42, 17, '#fff', 2.4) + E(154, 42, 3.4, 4, OL, 0) + E(166, 42, 3.4, 4, OL, 0) + ln('M154 54 L166 54', OL, 2);
      s += tube('M160 62 L160 140', '#fff', 6) + [84, 94, 104, 114].map((y) => tube('M140 ' + y + ' Q160 ' + (y + 6) + ' 180 ' + y, '#fff', 3.4)).join('');
      s += tube('M142 80 L118 110 L106 152 M178 80 L202 110 L214 152', '#fff', 5) + tube('M140 142 Q160 132 180 142', '#fff', 6) + tube('M148 146 L144 176 L138 202 M172 146 L176 176 L182 202', '#fff', 6);
      return s + T(262, 60, 'الهيكل العظمي', { s: 14, c: '#6d28d9' }) + T(262, 80, '٢٠٦ عظمة', { s: 13 });
    }
    if (st === 'muscles') {
      s += G('translate(160 116)', tube('M-70 20 L-20 20 L10 -30', SK, 26) + E(-36, 6, 26, 18, '#f9a8a0', 2.6) + ln('M-52 2 Q-36 -6 -20 2', '#e2706a', 2) + G('translate(16 -46) rotate(-20) scale(1.8)', mitten(0, 0, 0, 1, SK, false)) + P('M-110 40 L-70 6 L-70 36Z', SH, 3));
      return s + T(240, 190, 'العضلات تحرّك العظام', { s: 14, c: '#6d28d9' }) + sparkle(250, 50, 7);
    }
    if (st === 'senses') {
      const it = (x, y, ic, t) => C(x, y, 26, '#fff', 2.6) + ic + T(x, y + 44, t, { s: 13 });
      return s + it(40, 70, E(40, 70, 14, 8, '#fff', 2.4) + C(40, 70, 5.5, '#6d28d9', 0) + C(42, 68, 1.6, '#fff', 0), 'البصر') +
        it(100, 70, P('M94 58 Q108 52 110 66 Q110 76 102 80 Q100 88 94 86', SK, 2.6), 'السمع') +
        it(160, 70, P('M158 54 Q154 74 150 78 Q156 84 166 80 Q164 70 162 54Z', SK, 2.4), 'الشم') +
        it(220, 70, P('M206 64 Q220 74 234 64 Q232 80 220 82 Q208 80 206 64Z', '#7a2e12', 2.4) + P('M213 74 Q220 70 227 74 Q224 80 220 80 Q216 80 213 74Z', '#ff8a8a', 0), 'التذوق') +
        it(280, 70, G('translate(280 72) scale(.9)', mitten(0, 0, 0, 1, SK, false)), 'اللمس') + T(160, 180, 'الحواس الخمس', { s: 18, c: '#6d28d9' });
    }
    s += P(sil, '#fbe3cf', 2.6) + '<g opacity=".18">' + P(sil, '#c4b5fd', 0) + '</g>';
    const org = {
      brain: G('', P('M146 38 Q146 26 160 26 Q174 26 174 38 Q178 46 170 50 L150 50 Q142 46 146 38Z', '#f9a8d4', 2.2) + ln('M152 34 Q156 38 160 33 Q164 38 168 34 M150 44 Q156 40 160 45 Q164 40 170 44', '#db2777', 1.4), '" opacity="' + dim('brain')),
      lungs: G('', P('M150 86 Q140 88 138 106 Q138 122 152 122 L156 92Z', '#fda4af', 2.2) + P('M170 86 Q180 88 182 106 Q182 122 168 122 L164 92Z', '#fda4af', 2.2) + ln('M160 80 L160 92 M160 92 L154 98 M160 92 L166 98', '#be123c', 2.2), '" opacity="' + dim('lungs')),
      heart: G('', heart(163, 106, .62, '#ef4444'), 'art-beat" opacity="' + dim('heart')),
      stomach: G('', P('M164 124 Q180 122 180 134 Q180 146 164 146 Q154 146 150 140 Q156 138 160 134 Q162 128 164 124Z', '#fcd34d', 2.2), '" opacity="' + dim('stomach'))
    };
    s += org.lungs + org.heart + org.stomach + org.brain;
    const lab = { brain: ['الدماغ', 232, 42, [176, 40]], heart: ['القلب', 236, 104, [172, 104]], lungs: ['الرئتان', 86, 100, [140, 104]], stomach: ['المعدة', 240, 140, [180, 136]] };
    Object.keys(lab).forEach((k) => { if (st === k || st === 'all') { const L = lab[k]; s += ln('M' + (L[1] + (L[1] > 160 ? -28 : 26)) + ' ' + (L[2] - 4) + ' L' + L[3][0] + ' ' + L[3][1], '#6d28d9', 1.6) + T(L[1], L[2], L[0], { s: st === k ? 16 : 13, c: '#6d28d9' }); } });
    return s;
  }

  /* ---------- حرف الباء في مواضعه ---------- */
  function lettersScene(st) {
    let s = bg('#fff8e6', '#ffefc9');
    const big = (t, y, sz, c) => T(160, y, t, { s: sz || 96, c: c || '#d97706', sw: 6 });
    const pic = {
      start: G('translate(250 120)', P('M-30 0 L0 -26 L30 0Z', '#ef4444', 2.6) + R(-24, 0, 48, 38, 3, '#fde68a', 2.6) + R(-7, 14, 14, 24, 2, '#a16207', 2.2) + R(10, 6, 9, 9, 1, '#7cc8ff', 1.8)),
      mid: G('translate(250 120)', P('M-16 -30 L16 -30 L13 30 Q0 36 -13 30Z', '#f8fafc', 2.6) + P('M-15 -10 L15 -10 L13 30 Q0 36 -13 30Z', '#fff', 0) + ln('M-10 -22 L-10 20', '#e2e8f0', 3)),
      end: G('translate(250 116)', ln('M0 -34 Q4 -40 8 -42', '#7c4a03', 2.6) + P('M8 -40 Q18 -46 22 -38 Q14 -34 8 -40Z', '#22c55e', 1.6) + [[-8, -24], [8, -24], [0, -12], [-14, -12], [14, -12], [-6, 0], [6, 0], [0, 12]].map((p) => C(p[0], p[1], 8, '#8b5cf6', 2.2)).join('')),
      endiso: G('translate(250 120)', R(-24, -40, 48, 76, 4, '#a16207', 3) + R(-17, -33, 34, 28, 3, '#ca8a04', 2) + R(-17, -1, 34, 28, 3, '#ca8a04', 2) + C(14, 4, 3, '#fde68a', 1.6))
    }[st] || '';
    const word = { start: ['بيت', 'بـ'], mid: ['لبن', 'ـبـ'], end: ['عنب', 'ـب'], endiso: ['باب', 'ب'] }[st];
    if (st === 'iso') return s + big('ب', 150, 130) + C(160, 168, 9, 'none', 0, ' stroke="#e11d48" stroke-width="3" stroke-dasharray="4 3"') + T(250, 190, 'نقطة واحدة تحته', { s: 14, c: '#e11d48' }) + arrow('M220 186 L178 172', '#e11d48', 2.4);
    if (st === 'all') return s + [['ب', 'منفصلة'], ['ـب', 'آخر'], ['ـبـ', 'وسط'], ['بـ', 'أول']].map((d, i) => R(14 + i * 76, 54, 64, 90, 14, '#fff', 2.6) + T(46 + i * 76, 118, d[0], { s: 50, c: '#d97706' }) + T(46 + i * 76, 170, d[1], { s: 14 })).join('') + T(160, 206, 'كلها حرف الباء', { s: 15, c: '#15803d' });
    if (word) {
      const zw = '\u200d';
      const parts = st === 'start' ? ['<tspan fill="#e11d48">ب' + zw + '</tspan><tspan>' + zw + 'يت</tspan>'] : st === 'mid' ? ['<tspan>ل' + zw + '</tspan><tspan fill="#e11d48">' + zw + 'ب' + zw + '</tspan><tspan>' + zw + 'ن</tspan>'] : st === 'end' ? ['<tspan>عن' + zw + '</tspan><tspan fill="#e11d48">' + zw + 'ب</tspan>'] : ['<tspan fill="#e11d48">ب' + zw + '</tspan><tspan>' + zw + 'ا</tspan><tspan fill="#e11d48">ب</tspan>'];
      return s + pic + R(18, 40, 160, 110, 18, '#fff', 2.6) + '<text x="98" y="118" text-anchor="middle" font-family="Tajawal, Noto Sans Arabic, sans-serif" font-weight="800" font-size="64" fill="' + OL + '">' + parts[0] + '</text>' +
        R(64, 164, 68, 44, 12, '#fde68a', 2.6) + T(98, 198, word[1], { s: 34, c: '#e11d48', st: false });
    }
    return s;
  }

  /* ---------- الكسور ---------- */
  function pie(cx, cy, r, n, k, col) {
    let s = C(cx, cy + 4, r, 'rgba(0,0,0,.1)', 0) + C(cx, cy, r, '#fff7e6', 3);
    for (let i = 0; i < n; i++) {
      const a0 = (i / n) * 2 * Math.PI - Math.PI / 2, a1 = ((i + 1) / n) * 2 * Math.PI - Math.PI / 2;
      if (i < k) s += n === 1 ? C(cx, cy, r, col || '#fb923c', 3) : '<path d="M' + cx + ' ' + cy + ' L' + (cx + r * Math.cos(a0)).toFixed(1) + ' ' + (cy + r * Math.sin(a0)).toFixed(1) + ' A' + r + ' ' + r + ' 0 ' + (a1 - a0 > Math.PI ? 1 : 0) + ' 1 ' + (cx + r * Math.cos(a1)).toFixed(1) + ' ' + (cy + r * Math.sin(a1)).toFixed(1) + 'Z" fill="' + (col || '#fb923c') + '" stroke="' + OL + '" stroke-width="3" stroke-linejoin="round"/>';
    }
    if (n > 1) for (let i = 0; i < n; i++) { const a = (i / n) * 2 * Math.PI - Math.PI / 2; s += ln('M' + cx + ' ' + cy + ' L' + (cx + r * Math.cos(a)).toFixed(1) + ' ' + (cy + r * Math.sin(a)).toFixed(1), OL, 3); }
    return s + C(cx, cy, r, 'none', 3);
  }
  const frac = (x, y, a, b, c) => T(x, y, String(a), { s: 24, c: c || '#2563eb' }) + ln('M' + (x - 13) + ' ' + (y + 8) + ' L' + (x + 13) + ' ' + (y + 8), c || '#2563eb', 3) + T(x, y + 32, String(b), { s: 24, c: c || '#2563eb' });
  function fractionsScene(st) {
    const s = bg('#eef6ff', '#dcebff');
    switch (st) {
      case '1': return s + pie(160, 104, 70, 1, 1) + T(160, 206, 'واحد صحيح', { s: 16 });
      case '2': return s + pie(130, 104, 70, 2, 1) + frac(258, 90, 1, 2) + T(160, 206, 'نصف', { s: 16 });
      case '3': return s + pie(130, 104, 70, 3, 1, '#a78bfa') + frac(258, 90, 1, 3, '#7c3aed') + T(160, 206, 'ثلث', { s: 16 });
      case '4': return s + pie(130, 104, 70, 4, 1, '#4ade80') + frac(258, 90, 1, 4, '#15803d') + T(160, 206, 'ربع', { s: 16 });
      case 'read': return s + pie(110, 110, 70, 4, 3, '#4ade80') + frac(240, 84, 3, 4, '#15803d') + T(262, 82, '← أخذنا', { s: 12.5, a: 'end' }) + T(262, 116, '← الكل', { s: 12.5, a: 'end' });
      case 'eq': return s + pie(80, 100, 52, 4, 2, '#4ade80') + T(160, 110, '=', { s: 34 }) + pie(240, 100, 52, 2, 1) + frac(80, 172, 2, 4, '#15803d') + frac(240, 172, 1, 2);
      case 'cmp': return s + pie(56, 96, 40, 2, 1) + pie(160, 96, 40, 3, 1, '#a78bfa') + pie(264, 96, 40, 4, 1, '#4ade80') + frac(56, 160, 1, 2) + frac(160, 160, 1, 3, '#7c3aed') + frac(264, 160, 1, 4, '#15803d') + T(108, 104, '>', { s: 24, dir: 'ltr' }) + T(212, 104, '>', { s: 24, dir: 'ltr' });
    }
    return s;
  }

  /* ---------- الأشكال الهندسية ---------- */
  function shapesScene(st) {
    let s = bg('#fff4f2', '#ffe4de');
    const corner = (p) => C(p[0], p[1], 5, '#ffd23f', 2);
    const side = (a, b, c) => ln('M' + a[0] + ' ' + a[1] + ' L' + b[0] + ' ' + b[1], c, 7);
    const poly = (ps, f) => P('M' + ps.map((p) => p.join(' ')).join(' L') + 'Z', f, 3.4);
    const COLS = ['#ef4444', '#2563eb', '#16a34a', '#f59e0b', '#8b5cf6', '#ec4899'];
    const sides = (ps) => ps.map((p, i) => side(p, ps[(i + 1) % ps.length], COLS[i % 6])).join('') + ps.map(corner).join('');
    const hexP = (cx, cy, r) => [0, 1, 2, 3, 4, 5].map((i) => [+(cx + r * Math.cos(Math.PI / 3 * i)).toFixed(1), +(cy + r * Math.sin(Math.PI / 3 * i)).toFixed(1)]);
    switch (st) {
      case 'all': return s + C(56, 80, 32, '#fca5a5', 3.4) + poly([[140, 50], [172, 110], [108, 110]], '#93c5fd') + R(196, 50, 60, 60, 4, '#86efac', 3.4) + R(30, 140, 96, 54, 4, '#fde68a', 3.4) + poly(hexP(200, 166, 32), '#c4b5fd') + star(282, 160, 26, '#fbcfe8');
      case 'circle': return s + C(160, 104, 74, '#fca5a5', 3.6) + C(160, 104, 4, OL, 0) + ln('M160 104 L234 104', '#2563eb', 2.4, ' stroke-dasharray="5 4"') + T(160, 208, 'دائرة: لا أضلاع ولا زوايا', { s: 15 });
      case 'triangle': { const t = [[160, 26], [250, 178], [70, 178]]; return s + poly(t, '#bfdbfe') + sides(t) + T(160, 208, 'مثلث: ٣ أضلاع و٣ زوايا', { s: 15 }); }
      case 'square': { const q = [[90, 34], [230, 34], [230, 174], [90, 174]]; return s + poly(q, '#bbf7d0') + sides(q) + R(90, 34, 16, 16, 0, 'none', 2) + T(160, 208, 'مربع: ٤ أضلاع متساوية', { s: 15 }); }
      case 'rect': { const q = [[40, 54], [280, 54], [280, 164], [40, 164]]; return s + poly(q, '#fef08a') + side(q[0], q[1], '#2563eb') + side(q[2], q[3], '#2563eb') + side(q[1], q[2], '#ef4444') + side(q[3], q[0], '#ef4444') + q.map(corner).join('') + T(160, 204, 'مستطيل: كل ضلعين متقابلين متساويان', { s: 14 }); }
      case 'hex': { const hx = hexP(110, 106, 68); return s + poly(hx, '#ddd6fe') + sides(hx) + [[236, 70], [272, 90], [236, 110], [272, 130], [236, 150]].map((p) => poly(hexP(p[0], p[1], 20), '#fcd34d')).join('') + T(160, 208, 'سداسي: ٦ أضلاع، مثل خلية النحل', { s: 14 }); }
      case 'life': return s + C(64, 92, 38, '#334155', 3.4) + C(64, 92, 14, '#cbd5e1', 2.6) + T(64, 156, 'عجلة: دائرة', { s: 12.5 }) + R(128, 56, 70, 70, 4, '#bfe6ff', 3.4) + ln('M163 56 L163 126 M128 91 L198 91', OL, 3) + T(163, 156, 'نافذة: مربع', { s: 12.5 }) +
        R(232, 40, 56, 100, 4, '#c08a4a', 3.4) + C(276, 92, 3.6, '#fde68a', 1.6) + T(260, 162, 'باب: مستطيل', { s: 12.5 }) + G('translate(160 192)', P('M-30 -14 L30 -14 L0 20Z', '#fbbf24', 2.6) + C(-8, -6, 3, '#ef4444', 0) + C(8, -4, 3, '#ef4444', 0)) + T(222, 204, 'شريحة: مثلث', { s: 12.5 });
    }
    return s;
  }

  /* ---------- الأسنان ---------- */
  function mouthBig(o) {
    o = o || {};
    let s = P('M40 70 Q160 30 280 70 Q290 120 260 150 Q160 200 60 150 Q30 120 40 70Z', '#f9a8b4', 3.4) + P('M62 84 Q160 56 258 84 Q262 120 240 136 Q160 170 80 136 Q58 120 62 84Z', '#7a2e3a', 0);
    const top = [], bot = [];
    for (let i = 0; i < 8; i++) { const x = 72 + i * 24.5, dy = Math.abs(i - 3.5) * 3.2; top.push(R(x, 72 + dy, 22, i > 1 && i < 6 ? 26 : 20, 8, '#fff', 2.4)); bot.push(R(x, 128 - dy - (i > 1 && i < 6 ? 24 : 18) + 14, 22, i > 1 && i < 6 ? 24 : 18, 8, '#fff', 2.4)); }
    s += top.join('') + bot.join('');
    if (o.tongue) s += P('M110 142 Q160 108 210 142 Q190 158 160 158 Q130 158 110 142Z', '#ff8a8a', 2.6) + ln('M160 128 L160 150', '#e0606a', 2);
    return s;
  }
  const brush = (x, y, rot, paste) => G('translate(' + x + ' ' + y + ') rotate(' + (rot || 0) + ')', R(-4, -8, 120, 16, 8, '#38bdf8', 2.8) + R(-44, -9, 44, 12, 4, '#fff', 2.6) + [0, 1, 2, 3, 4, 5].map((i) => ln('M' + (-40 + i * 7) + ' -9 L' + (-40 + i * 7) + ' -22', '#93c5fd', 4)).join('') + R(-44, -24, 44, 15, 4, 'none', 2.2) +
    (paste ? P('M-34 -24 Q-30 -34 -22 -30 Q-18 -36 -12 -30 Q-8 -26 -12 -24Z', '#a7f3d0', 2) : '') + R(30, -5, 50, 10, 5, '#0ea5e9', 0));
  function teethScene(st) {
    const base = bg('#ecfeff', '#d6f6fb');
    switch (st) {
      case 'time': return base + sun(80, 80, 30) + T(80, 156, 'صباحًا', { s: 15 }) + crescent(240, 86, 34) + T(240, 156, 'قبل النوم', { s: 15 }) + brush(130, 196, 0) + T(160, 30, 'مرتين كل يوم', { s: 16, c: '#0e7490' });
      case 'paste': return base + G('translate(96 70) rotate(-30)', R(-50, -18, 100, 36, 14, '#fff', 3) + R(-50, -18, 34, 36, 10, '#22d3ee', 3) + R(50, -8, 16, 16, 4, '#0e7490', 2.6)) + brush(150, 150, 0, true) + C(146, 108, 7, '#a7f3d0', 2) + T(232, 92, 'بحجم حبة البازلاء', { s: 14, c: '#0e7490' }) + arrow('M196 98 L158 106', '#0e7490', 2.4);
      case 'front': return base + mouthBig() + G('', brush(180, 104, 0) + C(150, 104, 0, 'none', 0), 'art-scrub') + G('', ln('M120 104 m-18 0 a18 18 0 1 0 36 0 a18 18 0 1 0 -36 0', '#16a34a', 2.6, ' stroke-dasharray="5 4"'), '') + T(160, 206, 'حركات دائرية لطيفة', { s: 15, c: '#0e7490' });
      case 'back': return base + G('translate(0 6)', R(60, 70, 200, 90, 30, '#f9a8b4', 3)) + [0, 1, 2, 3].map((i) => P('M' + (78 + i * 46) + ' 108 Q' + (76 + i * 46) + ' 90 ' + (96 + i * 46) + ' 90 Q' + (116 + i * 46) + ' 90 ' + (116 + i * 46) + ' 108 Q' + (116 + i * 46) + ' 132 ' + (96 + i * 46) + ' 132 Q' + (76 + i * 46) + ' 132 ' + (78 + i * 46) + ' 108Z', '#fff', 2.6) + ln('M' + (88 + i * 46) + ' 106 Q' + (96 + i * 46) + ' 114 ' + (106 + i * 46) + ' 106', '#cbd5e1', 2)).join('') +
        G('', brush(196, 70, 0), 'art-slide') + arrow('M100 176 L220 176', '#16a34a', 3) + arrow('M220 186 L100 186', '#16a34a', 0).replace('stroke-width="0"', 'stroke-width="0" opacity="0"') + T(160, 206, 'أسطح المضغ: ذهابًا وإيابًا', { s: 14, c: '#0e7490' });
      case 'tongue': return base + mouthBig({ tongue: true }) + G('', brush(214, 140, -10), 'art-scrub') + T(160, 206, 'ننظّف اللسان بلطف', { s: 15, c: '#0e7490' });
      case 'rinse': return base + R(110, 70, 70, 100, 10, '#bae6fd', 3, ' opacity=".9"') + R(110, 104, 70, 66, 0, '#7dd3fc', 0) + R(110, 70, 70, 100, 10, 'none', 3) + ln('M122 84 L122 156', '#fff', 3) +
        G('translate(250 80)', C(0, 0, 34, '#fff', 3) + ln('M0 0 L0 -22 M0 0 L16 8', OL, 3) + P('M0 -34 A34 34 0 0 1 34 0 L0 0Z', '#86efac', 0, ' opacity=".7"')) + T(250, 140, 'دقيقتان', { s: 15 }) + T(144, 200, 'ثم نشطف الفم', { s: 15, c: '#0e7490' });
      case 'miswak': return base + G('translate(160 110) rotate(-18)', R(-110, -10, 200, 20, 10, '#b45309', 3) + ln('M-96 -2 L70 -2', '#d6a05a', 2) + P('M90 -10 L116 -12 L118 12 L90 10Z', '#fde68a', 2.6) + [0, 1, 2, 3].map((i) => ln('M116 ' + (-9 + i * 6) + ' L128 ' + (-10 + i * 6.6), '#d6a05a', 2.4)).join('')) + T(160, 196, 'السواك سنّة', { s: 18, c: '#15803d' }) + sparkle(270, 60, 7) + sparkle(50, 160, 5);
    }
    return base + mouthBig();
  }

  /* ---------- الشارع وإشارات المرور ---------- */
  function trafficLight(x, y, on, ped) {
    let s = R(x - 3, y + (ped ? 66 : 96), 6, 80, 2, '#475569', 2.4) + R(x - 18, y, 36, ped ? 70 : 100, 10, '#1f2937', 3);
    const L = ped ? [['red', '#ef4444'], ['green', '#22c55e']] : [['red', '#ef4444'], ['yellow', '#facc15'], ['green', '#22c55e']];
    L.forEach((l, i) => { const cy = y + 18 + i * (ped ? 34 : 32), lit = on === l[0];
      s += (lit ? C(x, cy, 17, l[1], 0, ' opacity=".35"') : '') + C(x, cy, 12, lit ? l[1] : shade(l[1], -.6), 2.2);
      if (ped && lit) s += l[0] === 'red' ? G('translate(' + x + ' ' + cy + ')', C(0, -6, 2.6, '#fff', 0) + R(-3, -3, 6, 9, 2, '#fff', 0)) : G('translate(' + x + ' ' + cy + ')', C(1, -7, 2.4, '#fff', 0) + ln('M0 -4 L-1 2 L-5 7 M-1 2 L3 7 M0 -2 L4 1 M0 -2 L-4 0', '#fff', 2));
    });
    return s;
  }
  const car = (x, y, c, s) => G('translate(' + x + ' ' + y + ') scale(' + (s || 1) + ')', P('M-40 0 L-36 -14 Q-30 -20 -18 -20 L-10 -32 Q-6 -36 4 -36 L18 -36 Q26 -36 30 -30 L36 -20 Q44 -18 44 -8 L44 0Z', c || '#ef4444', 2.8) + P('M-6 -30 L4 -32 L4 -20 L-14 -20Z', '#bfe6ff', 2) + P('M10 -32 L18 -32 Q22 -32 26 -26 L30 -20 L10 -20Z', '#bfe6ff', 2) + C(-22, 2, 9, '#334155', 2.6) + C(28, 2, 9, '#334155', 2.6) + C(-22, 2, 3.4, '#cbd5e1', 0) + C(28, 2, 3.4, '#cbd5e1', 0) + E(42, -10, 3, 2.4, '#fde68a', 1.4));
  function kidWalk(x, y, s, flip, hold) { // طفل صغير من الجانب يمشي
    const Q = { hm: 'bare', hd: [160, 64], nk: [158, 84], sh: [158, 90], hp: [158, 124], kn: [164, 150], an: [168, 176], ft: [[165, 179], [181, 179]], kn2: [152, 150], an2: [146, 176], ft2: [[143, 179], [159, 179]], el: [164, 110], wr: [172, 126], el2: [152, 110], wr2: [146, 126] };
    if (hold) { Q.el = [172, 96]; Q.wr = [188, 76]; }
    return G('translate(' + x + ' ' + y + ') scale(' + (flip ? -s : s) + ' ' + s + ') translate(-160 -180)', kidSide(Q));
  }
  function adultSide(x, y, s) {
    const Q = { hm: 'bare', hd: [160, 30], nk: [158, 50], sh: [158, 56], hp: [158, 106], kn: [162, 142], an: [164, 176], ft: [[161, 179], [178, 179]], kn2: [152, 142], an2: [148, 176], ft2: [[145, 179], [162, 179]], el: [168, 84], wr: [182, 104], el2: [152, 82], wr2: [148, 106] };
    return G('translate(' + x + ' ' + y + ') scale(' + s + ') translate(-160 -180)', kidSide(Q).replace(/#3aa99f/g, '#8b5cf6').replace(/#2a8279/g, '#6d48c9').replace(/#46608a/g, '#3f3f46').replace(/#34496b/g, '#2b2b30'));
  }
  function streetScene(st) {
    let s = bg('#dff2ff', '#f4fbff');
    s += R(20, 30, 70, 70, 6, '#fcd34d', 2.6) + R(30, 44, 18, 18, 2, '#bfe6ff', 2) + R(60, 44, 18, 18, 2, '#bfe6ff', 2) + R(228, 20, 80, 82, 6, '#fca5a5', 2.6) + R(240, 34, 20, 20, 2, '#bfe6ff', 2) + R(274, 34, 20, 20, 2, '#bfe6ff', 2);
    s += '<rect x="0" y="102" width="320" height="28" fill="#d6d3d1"/><path d="M0 102 L320 102 M0 130 L320 130" stroke="' + OL + '" stroke-width="2.4"/>';
    s += '<rect x="0" y="130" width="320" height="64" fill="#57534e"/><rect x="0" y="194" width="320" height="26" fill="#d6d3d1"/><path d="M0 194 L320 194" stroke="' + OL + '" stroke-width="2.4"/>';
    const zebra = (hl) => [0, 1, 2, 3, 4, 5].map((i) => R(128 + i * 0, 134 + i * 10, 64, 6, 1, hl ? '#fff' : '#f5f5f4', 0)).join('');
    if (st !== 'sidewalk') s += zebra(st === 'zebra');
    else s += [0, 1, 2, 3, 4, 5, 6].map((i) => R(10 + i * 46, 160, 26, 4, 2, '#fde68a', 0)).join('');
    switch (st) {
      case 'sidewalk': return s + car(250, 176, '#2563eb') + kidWalk(80, 130, .64) + G('', arrow('M50 116 L130 116', '#16a34a', 3), '') + T(200, 40, 'نمشي على الرصيف', { s: 15, c: '#15803d' });
      case 'zebra': return s + kidWalk(160, 130, .64) + T(240, 160, 'ممر المشاة', { s: 15, c: '#fff', st: OL }) + car(56, 180, '#ef4444', .8);
      case 'traffic': return s + trafficLight(46, 14, 'red') + trafficLight(146, 14, 'yellow') + trafficLight(246, 14, 'green') + T(84, 52, 'قف', { s: 15, c: '#b91c1c' }) + T(192, 84, 'استعد', { s: 15, c: '#a16207' }) + T(286, 116, 'سِر', { s: 15, c: '#15803d' });
      case 'red': return s + trafficLight(280, 16, 'red', true) + kidWalk(110, 130, .64) + car(196, 174, '#2563eb', .9) + T(130, 30, 'قف وانتظر', { s: 15, c: '#b91c1c' });
      case 'green': return s + trafficLight(280, 16, 'green', true) + kidWalk(160, 166, .64) + T(120, 30, 'نعبر بحذر', { s: 15, c: '#15803d' });
      case 'look': return s + G('translate(-6 0)', kidWalk(160, 130, .64)) + arrow('M136 62 L96 62', '#2563eb', 3) + arrow('M180 62 L220 62', '#2563eb', 3) + C(156, 70, 0, 'none', 0) + car(60, 180, '#ef4444', .7) + car(270, 180, '#22c55e', .7) + T(160, 30, 'ننظر إلى الجهتين', { s: 15, c: '#2563eb' });
      case 'hand': return s + adultSide(176, 192, .62) + kidWalk(156, 192, .42, false, true) + heart(162, 92, .8) + T(160, 32, 'نمسك يد الكبير', { s: 15, c: '#be185d' });
      case 'belt': return bg('#e0f2fe', '#f0f9ff') + P('M60 210 L60 60 Q60 30 100 30 L150 30 Q170 30 172 60 L180 210Z', '#64748b', 3) + R(70, 120, 120, 70, 16, '#475569', 3) +
        G('translate(-14 30) scale(.72)', kidFront({ face: 'smile' })) + ln('M104 92 L176 168', OL, 13) + ln('M104 92 L176 168', '#ef4444', 9) + ln('M96 176 L190 176', OL, 13) + ln('M96 176 L190 176', '#ef4444', 9) + R(168, 160, 22, 18, 4, '#cbd5e1', 2.6) +
        T(246, 100, 'نربط الحزام', { s: 16, c: '#b91c1c' }) + T(246, 124, 'في المقعد الخلفي', { s: 13 });
    }
    return s;
  }

  /* ---------- خريطة العالم المبسطة ---------- */
  const W = {
    na: [[-166, 66], [-156, 71], [-140, 70], [-125, 71], [-100, 72], [-82, 73], [-75, 66], [-62, 60], [-55, 50], [-66, 44], [-71, 41], [-76, 35], [-81, 30], [-81, 25], [-84, 30], [-90, 29], [-97, 27], [-97, 21], [-90, 21], [-88, 16], [-83, 10], [-78, 8], [-84, 12], [-92, 15], [-105, 20], [-112, 27], [-117, 32], [-124, 40], [-125, 49], [-133, 56], [-145, 60], [-156, 58], [-165, 61]],
    gl: [[-55, 82], [-30, 83], [-20, 76], [-24, 69], [-42, 60], [-50, 64], [-55, 71], [-64, 77]],
    sa: [[-77, 8], [-72, 12], [-62, 10], [-52, 5], [-50, 0], [-44, -2], [-35, -6], [-39, -15], [-41, -22], [-48, -26], [-54, -34], [-58, -38], [-65, -41], [-66, -47], [-69, -52], [-72, -54], [-75, -48], [-73, -38], [-71, -28], [-70, -18], [-76, -13], [-81, -5], [-80, 1], [-78, 4]],
    eu: [[-9, 43], [-9, 37], [-5, 36], [0, 39], [3, 43], [7, 44], [10, 44], [13, 41], [16, 38], [18, 40], [14, 45], [19, 42], [23, 37], [26, 40], [29, 41], [30, 46], [40, 47], [48, 46], [55, 50], [60, 56], [60, 68], [50, 68], [40, 67], [32, 70], [25, 71], [16, 69], [10, 63], [5, 61], [6, 58], [10, 58], [12, 55], [8, 54], [4, 52], [-1, 49], [-5, 48], [-2, 46], [-1, 44]],
    uk: [[-5, 50], [1, 51], [1, 53], [-3, 56], [-5, 58], [-6, 55], [-3, 54], [-5, 52]],
    af: [[-17, 21], [-17, 15], [-15, 11], [-8, 5], [-3, 5], [5, 5], [9, 4], [10, 1], [12, -5], [13, -12], [12, -18], [15, -26], [18, -34], [22, -34], [27, -33], [32, -28], [35, -23], [36, -18], [40, -15], [40, -10], [39, -5], [42, 0], [48, 5], [51, 11], [44, 11], [43, 13], [39, 16], [36, 22], [35, 25], [33, 28], [32, 31], [25, 32], [20, 31], [15, 32], [11, 34], [10, 37], [3, 37], [-6, 36], [-10, 30], [-13, 27]],
    mg: [[44, -13], [50, -15], [48, -25], [44, -23]],
    as: [[26, 40], [27, 37], [36, 36], [35, 33], [34, 30], [35, 28], [39, 21], [43, 13], [45, 13], [52, 16], [57, 19], [59, 22], [56, 26], [51, 24], [50, 27], [48, 30], [51, 28], [57, 26], [62, 25], [67, 25], [68, 23], [72, 21], [73, 16], [77, 8], [80, 10], [80, 15], [87, 21], [92, 22], [94, 17], [98, 16], [98, 8], [100, 4], [104, 1], [103, 10], [106, 10], [109, 12], [108, 17], [106, 20], [110, 21], [117, 24], [121, 30], [121, 32], [119, 35], [122, 37], [118, 39], [121, 40], [125, 40], [129, 35], [129, 42], [135, 44], [141, 52], [140, 54], [136, 55], [143, 59], [156, 61], [156, 51], [162, 56], [163, 61], [170, 63], [180, 66], [180, 69], [170, 70], [150, 71], [140, 73], [130, 72], [113, 74], [105, 78], [95, 76], [80, 73], [70, 73], [66, 70], [60, 68], [60, 56], [55, 50], [50, 46], [47, 43], [41, 42], [35, 42], [30, 41]],
    jp: [[130, 31], [132, 34], [136, 35], [140, 36], [141, 40], [142, 45], [144, 43], [140, 41], [138, 37], [135, 34], [131, 33]],
    id: [[95, 5], [100, 0], [106, -6], [104, -6], [96, 1]], bo: [[109, 1], [117, 7], [119, 1], [116, -4], [110, -3]], ng: [[131, -1], [141, -3], [150, -10], [142, -9], [135, -4]],
    au: [[114, -22], [122, -17], [130, -12], [137, -12], [136, -15], [142, -11], [145, -15], [153, -25], [151, -34], [147, -38], [140, -38], [135, -35], [131, -31], [124, -33], [115, -34], [114, -26]],
    nz: [[172, -35], [178, -38], [175, -41], [168, -46], [171, -44]],
    an: [[-196, -79], [-150, -76], [-120, -73], [-90, -72], [-62, -64], [-60, -72], [-30, -77], [0, -70], [30, -69], [60, -67], [90, -66], [120, -66], [150, -69], [196, -79], [196, -90], [-196, -90]]
  };
  const mxy = (p) => [+(160 + p[0] * .83).toFixed(1), +(92 - p[1] * 1.0).toFixed(1)];
  function smooth(list, closed) { // منحنى ناعم يمر بالنقاط
    const p = list.map(mxy), n = p.length; let d = 'M' + p[0][0] + ' ' + p[0][1];
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const p0 = p[(i - 1 + n) % n], p1 = p[i], p2 = p[(i + 1) % n], p3 = p[(i + 2) % n];
      d += ' C' + (p1[0] + (p2[0] - p0[0]) / 6).toFixed(1) + ' ' + (p1[1] + (p2[1] - p0[1]) / 6).toFixed(1) + ' ' + (p2[0] - (p3[0] - p1[0]) / 6).toFixed(1) + ' ' + (p2[1] - (p3[1] - p1[1]) / 6).toFixed(1) + ' ' + p2[0] + ' ' + p2[1];
    }
    return d + (closed ? 'Z' : '');
  }
  const CONT = { asia: ['as', 'jp', 'id', 'bo'], africa: ['af', 'mg'], europe: ['eu', 'uk'], na: ['na', 'gl'], sa: ['sa'], australia: ['au', 'nz', 'ng'], antarctica: ['an'] };
  const CCOL = { asia: '#fbbf24', africa: '#f97316', europe: '#a78bfa', na: '#4ade80', sa: '#22c55e', australia: '#f472b6', antarctica: '#e0f2fe' };
  const CNAME = { asia: ['آسيا', 238, 54], africa: ['أفريقيا', 175, 108], europe: ['أوروبا', 168, 42], na: ['أمريكا الشمالية', 74, 50], sa: ['أمريكا الجنوبية', 113, 128], australia: ['أستراليا', 270, 128], antarctica: ['القارة القطبية الجنوبية', 160, 172] };
  function mapScene(st) {
    let s = bg('#9fd6f5', '#7cc3ec') + [40, 80, 120, 160].map((y) => ln('M0 ' + y + ' L320 ' + y, '#fff', .8, ' opacity=".3"')).join('');
    const focus = st === 'americas' ? ['na', 'sa'] : st === 'arab' ? [] : [st];
    Object.keys(CONT).forEach((k) => {
      const on = st === 'all' || st === 'oceans' || focus.includes(k);
      CONT[k].forEach((part) => { s += P(smooth(W[part], true), on ? CCOL[k] : '#e7e2d3', 2.2, on && st !== 'all' && st !== 'oceans' ? ' class="art-pulse"' : ''); });
    });
    if (st === 'arab') { // الوطن العربي: شمال أفريقيا وغرب آسيا تقريبًا
      s += P(smooth([[-17, 21], [-13, 27], [-10, 30], [-6, 36], [3, 37], [10, 37], [11, 34], [20, 31], [25, 32], [32, 31], [35, 33], [36, 36], [42, 37], [48, 30], [50, 27], [56, 26], [59, 22], [57, 19], [52, 16], [45, 13], [43, 11], [51, 11], [42, 0], [38, 4], [34, 10], [24, 10], [16, 14], [4, 18], [-6, 15], [-17, 15]], true), '#16a34a', 2.4, ' class="art-pulse" opacity=".9"') + T(176, 66, 'الوطن العربي', { s: 14, c: '#14532d' });
    }
    Object.keys(CNAME).forEach((k) => { if (st === 'all' || focus.includes(k)) { const L = CNAME[k]; s += T(L[1], L[2], L[0], { s: st === 'all' ? 10.5 : 14 }); } });
    if (st === 'oceans' || st === 'all') {
      const O = [['الهادئ', 34, 118, st === 'oceans'], ['الهادئ', 300, 98], ['الأطلسي', 126, 92], ['الهندي', 222, 130], ['المتجمد الشمالي', 196, 13], ['المتجمد الجنوبي', 248, 158]];
      O.forEach((o) => { s += T(o[1], o[2], o[0], { s: st === 'oceans' ? (o[3] ? 13 : 11.5) : 9.5, c: '#1e3a8a', st: '#cfeafd', w: 700 }); });
    }
    return s;
  }
  const SCN0 = ({ adhan: adhanScene, clock: clockScene, money: moneyScene, water: waterScene, solar: solarScene, plant: plantScene, body: bodyScene, letters: lettersScene, fractions: fractionsScene, shapes: shapesScene, teeth: teethScene, street: streetScene, map: mapScene });
  const SCN = Object.assign({ salah: salahScene, wudu: wuduScene }, SCN0);
  A.scenes = SCN;
  A.scene = function (key, opts) {
    opts = opts || {};
    const parts = String(key || '').split(':'), f = SCN[parts[0]];
    const body = f ? f(parts[1], parts.slice(2), opts) : bg('#fff6e4');
    const anim = opts.anim != null ? opts.anim : motionOK();
    return '<svg xmlns="http://www.w3.org/2000/svg" class="art-scene' + (anim ? ' art-anim' : '') + (opts.cls ? ' ' + opts.cls : '') + '" viewBox="0 0 320 220" role="img" aria-label="' + esc(opts.label || '') + '"' + (opts.w ? ' width="' + opts.w + '"' : '') + '>' + body + '</svg>';
  };

  /* ======================================================================
     شاشتا الشروحات المصورة: vxhub (الفهرس) وvx (التشغيل)
     ====================================================================== */
  function registerScreens() {
    if (!K.app || !K.app._S) return false;
    const S = K.app._S;
    const ui = () => K.content.vxUi || {};
    S.vxhub = function (el) {
      const U = K.ui, A = K.app, art = K.art, p = A.store.active(), V = K.content.vx || {}, h = U.esc;
      const secs = (K.content.sections || []).map((s) => s.id);
      const ids = Object.keys(V).sort((a, b) => secs.indexOf(V[a].s) - secs.indexOf(V[b].s));
      el.innerHTML = '<div class="pane vx-hub"><button class="btn back" id="vxb">→ رجوع</button><h2 class="vx-h">' + art.icon('qasas', 34) + ' الشروحات المصورة</h2>' +
        U.say(ui().hub || '') + '<div class="vx-grid">' + ids.map((id) => {
          const v = V[id], done = p && p.awarded && p.awarded['vx:' + id];
          return '<button class="vx-tile" data-id="' + id + '"><span class="vx-thumb">' + art.scene(v.thumb || v.steps[0].scene, { anim: false }) + '</span>' +
            '<span class="vx-tl">' + art.icon(v.s, 26, { bg: false }) + '<b>' + h(v.title) + '</b>' + (done ? art.badge('check', 22) : '') + '</span><small>' + v.steps.length + ' خطوات</small></button>';
        }).join('') + '</div></div>';
      U.$('#vxb', el).onclick = () => A.back();
      U.$$('.vx-tile', el).forEach((b) => b.onclick = () => A.go('vx', { id: b.dataset.id }));
    };
    S.vx = function (el, prm) {
      const U = K.ui, AU = K.audio, A = K.app, art = K.art, h = U.esc;
      const V = (K.content.vx || {})[prm && prm.id];
      if (!V) { A.back(); return; }
      const p = A.store.active(), N = V.steps.length;
      let i = 0, auto = false, timer = null;
      const set = () => A.settings() || {};
      el.innerHTML = '<div class="pane vx">' +
        '<div class="vx-top"><button class="btn back" id="vxb">→ رجوع</button><b class="vx-title">' + art.icon(V.s, 30, { bg: false }) + h(V.title) + '</b></div>' +
        '<div class="vx-stage" id="vxs"></div>' +
        '<div class="vx-dots" id="vxd">' + V.steps.map((_, k) => '<button class="vx-dot" data-k="' + k + '" aria-label="الخطوة ' + (k + 1) + '"></button>').join('') + '</div>' +
        '<div class="vx-card" id="vxc"><span class="vx-num" id="vxn"></span><div class="vx-txt"><b class="vx-k" id="vxk"></b><p class="vx-t" id="vxt"></p></div><button class="speak big" id="vxsay" aria-label="استمع">🔊</button></div>' +
        '<div class="vx-ctrl"><button class="btn ghost vx-prev" id="vxp">→ السابق</button><button class="btn vx-auto" id="vxa">▶️ تلقائي</button><button class="btn primary vx-next" id="vxx">التالي ←</button></div></div>';
      const $ = (s) => U.$(s, el);
      const stop = () => { clearTimeout(timer); AU.stop(); };
      $('#vxb').onclick = () => { auto = false; stop(); A.back(); };
      function setAuto(on) { auto = on; $('#vxa').textContent = on ? '⏸️ إيقاف' : '▶️ تلقائي'; $('#vxa').classList.toggle('on', on); if (!on) stop(); }
      function read(then) {
        const st = V.steps[i], items = [];
        if (i === 0 && !read.introDone) { items.push({ text: V.intro, el: $('#vxk'), pause: 500 }); read.introDone = true; }
        items.push({ text: st.t, el: $('#vxt'), pause: 300 });
        AU.play(items, { force: true, onDone: (ok) => { if (ok && then) then(); } });
      }
      function show(k, noRead) {
        stop(); i = Math.max(0, Math.min(N - 1, k));
        const st = V.steps[i];
        const p3 = K.VX3 && K.VX3[prm.id] && K.VX3[prm.id][i]; // 0.8: صورة ثلاثية الأبعاد للخطوة إن أُنتجت
        $('#vxs').innerHTML = p3 ? '<div class="vx-scene vx3' + (art.motionOK() ? ' vx-in' : '') + '"><img src="' + p3.src + '" alt="' + U.esc(st.k) + '" decoding="async">' + (p3.review ? '<span class="rv3">' + U.esc(p3.review) + '</span>' : '') + '</div>'
          : art.scene(st.scene, { label: st.k, cls: 'vx-scene' + (art.motionOK() ? ' vx-in' : '') });
        $('#vxn').textContent = (i + 1) + '/' + N; $('#vxk').textContent = st.k; $('#vxt').textContent = st.t;
        U.$$('.vx-dot', el).forEach((d, j) => { d.classList.toggle('on', j === i); d.classList.toggle('seen', j < i); });
        $('#vxp').disabled = i === 0;
        $('#vxx').textContent = i === N - 1 ? (V.order ? '🧩 رتّب الخطوات' : '✔️ إنهاء') : 'التالي ←';
        if (auto) read(() => { if (!auto) return; timer = setTimeout(() => { if (!auto) return; if (i < N - 1) show(i + 1); else { setAuto(false); finishSteps(); } }, 900); });
        else if (!noRead && set().tts !== false && set().autoRead !== false) read();
      }
      $('#vxp').onclick = () => { setAuto(false); show(i - 1); };
      $('#vxx').onclick = () => { setAuto(false); if (i < N - 1) show(i + 1); else finishSteps(); };
      $('#vxa').onclick = () => { if (auto) setAuto(false); else { setAuto(true); show(i); } };
      $('#vxsay').onclick = (e) => { e.stopPropagation(); setAuto(false); read(); };
      U.$$('.vx-dot', el).forEach((d) => d.onclick = () => { setAuto(false); show(+d.dataset.k); });
      function finishSteps() { stop(); if (V.order) orderGame(); else success(false); }
      /* نشاط «رتّب الخطوات» */
      function orderGame() {
        const OS = V.steps.slice(V.orderFrom || 0, V.orderTo || N); // 0.8: الأذان: ألفاظه فقط، بلا التمهيد والإقامة والترديد
        const n = p && p.band === 1 ? Math.min(6, OS.length) : OS.length;
        const cards = OS.slice(0, n).map((s, k) => ({ k: k, t: s.k }));
        const mixed = U.shuffle(cards); let next = 0, mistakes = 0;
        el.innerHTML = '<div class="pane vx vx-order"><div class="vx-top"><button class="btn back" id="vxb">→ رجوع</button><b class="vx-title">🧩 ' + h(V.title) + '</b></div>' +
          U.say(ui().order || '', 'explain') + '<ol class="vx-built" id="vxl"></ol><div class="vx-cards" id="vxo">' +
          mixed.map((c) => '<button class="vx-cardbtn" data-k="' + c.k + '">' + h(c.t) + '</button>').join('') + '</div><p class="vx-hint muted small" id="vxh"></p></div>';
        U.$('#vxb', el).onclick = () => { AU.stop(); A.back(); };
        if (set().tts !== false) AU.play([{ text: ui().order || '', voice: 'siraj' }]);
        U.$$('.vx-cardbtn', el).forEach((b) => b.onclick = () => {
          if (b.disabled) return;
          const k = +b.dataset.k;
          if (k === next) {
            U.sfx('correct'); b.disabled = true; b.classList.add('used');
            U.$('#vxl', el).insertAdjacentHTML('beforeend', '<li class="vx-li"><span>' + (next + 1) + '</span>' + h(cards[k].t) + '</li>');
            next++; U.$('#vxh', el).textContent = '';
            if (next === n) setTimeout(() => success(true, mistakes), 600);
          } else {
            mistakes++; U.sfx('wrong'); b.classList.add('vx-bad'); setTimeout(() => b.classList.remove('vx-bad'), 500);
            const hint = ui().tryAgain || '';
            U.$('#vxh', el).textContent = hint + ' (الخطوة ' + (next + 1) + ')';
            if (mistakes === 1 || mistakes % 3 === 0) AU.play([{ text: hint, voice: 'siraj' }]);
            if (mistakes >= 3) { const good = U.$('.vx-cardbtn[data-k="' + next + '"]', el); if (good) { good.classList.add('vx-glow'); setTimeout(() => good.classList.remove('vx-glow'), 1400); } }
          }
        });
      }
      function success(ordered, mistakes) {
        AU.stop();
        const pts = p ? K.rewards.award(p, 'vx:' + prm.id, 20, Date.now()) : 0;
        if (p) A.store.save();
        U.sfx('gamewin'); U.confetti();
        const msg = ordered ? (ui().orderDone || '') : (ui().done || '');
        el.innerHTML = '<div class="pane center vx-win">' + art.mascot('cheer', 120) + '<h2>' + h(msg) + '</h2>' +
          (ordered && !mistakes ? '<p class="tag ok">بلا أي خطأ! 🌟</p>' : '') +
          (pts ? '<div class="reward-box">+' + pts + ' ⭐</div>' : '<p class="muted small">حصلت على مكافأة هذا الشرح من قبل، ويمكنك مشاهدته متى شئت.</p>') +
          '<div class="row"><button class="btn primary" id="again">🔁 شاهد مرة أخرى</button><button class="btn ghost" id="hub">🖼️ شروحات أخرى</button></div></div>';
        if (set().tts !== false) AU.play([{ text: msg, voice: 'siraj' }]);
        U.$('#again', el).onclick = () => A.go('vx', prm, true);
        U.$('#hub', el).onclick = () => A.go('vxhub', {}, true);
      }
      show(0);
    };
    return true;
  }
  if (!registerScreens()) { try { document.addEventListener('DOMContentLoaded', registerScreens); } catch (e) {} }

  K.ui = K.ui || {};
  K.ui.mascot = A.mascot;
})();
