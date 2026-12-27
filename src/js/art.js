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
      (o.st !== false ? ' stroke="' + (o.st || '#fff') + '" stroke-width="' + (o.sw || 3.5) + '" paint-order="stroke" stroke-linejoin="round"' : '') + (o.dir ? ' direction="' + o.dir + '"' : '') + '>' + t + '</text>'; };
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
      '<path d="M22 100 L22 52 Q22 22 50 22 Q78 22 78 52 L78 100Z" fill="#cfeaff" stroke="' + OL + '" stroke-width="2.6"/>' + ln('M50 23 L50 99 M23 60 L77 60', '#fff', 2.4) + R(16, 98, 68, 7, 3, '#e8c48c', 2.2) +
      '<rect x="0" y="182" width="320" height="38" fill="#f0d3a3"/><path d="M0 182 L320 182" stroke="#d9b27a" stroke-width="2"/>' +
      (o.noMat ? '' : P('M52 181 L262 181 L270 193 L44 193Z', '#b8323f', 2.6) + ln('M56 184.5 L260 184.5', '#f2c14e', 1.8) + ln('M50 190 L266 190', '#f2c14e', 1.8) +
        [44, 48, 52].map((x) => ln('M' + (x - 2) + ' 187 L' + (x - 9) + ' 187', '#f2c14e', 1.4)).join('') + [266, 270, 274].map((x) => ln('M' + x + ' 187 L' + (x + 6) + ' 187', '#f2c14e', 1.4)).join('')) +
      (o.noQibla ? '' : kaaba(294, 132, .85) + T(294, 172, 'القبلة', { s: 11.5, c: '#7c4a03' }) + arrow('M262 150 L280 150', '#16a34a', 3)) +
      body;
  }
  function salahScene(st) {
    switch (st) {
      case 'niyyah': return prayerRoom(fig(POSE.stand) + heart(sp([166, 104])[0], sp([166, 104])[1], 1) + sparkle(196, 80, 6) + sparkle(112, 40, 5) + bubble(176, 18, 96, 30, 'أنوي الصلاة', 168, 50, 12.5));
      case 'takbir': return prayerRoom(fig(Object.assign({}, POSE.takbir)) + bubble(176, 16, 80, 30, 'الله أكبر', 166, 46, 13) + lead(92, 130, sp([156, 73]), 'اليدان حذو الأذنين'));
      case 'qiyam': return prayerRoom(fig(POSE.fold) + bubble(176, 16, 80, 30, 'الفاتحة', 166, 46, 13));
      case 'ruku': {
        const a = sp([146, 109]), b = sp([194, 109]);
        return prayerRoom(fig(POSE.ruku) + ln('M' + a[0] + ' ' + a[1] + ' L' + b[0] + ' ' + b[1], '#16a34a', 2.6, ' stroke-dasharray="6 5"') + T(134, 82, 'الظهر مستوٍ', { s: 12, c: '#15803d' }) +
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
        const bust = (turn, tx) => G('translate(' + tx + ' 52) scale(.7)', kidFront({ turn: turn, cap: true }));
        return bg('#fff6e4', '#fde7c2') + '<rect x="0" y="190" width="320" height="30" fill="#f0d3a3"/>' + ln('M160 30 L160 186', '#e7cfa3', 2) +
          G('', bust('r', 104) + C(286, 32, 14, '#16a34a', 2.4) + T(286, 38, '١', { s: 16, c: '#fff', st: false }) + T(240, 38, 'يمينًا', { s: 15, c: '#15803d' }) + arrow('M228 92 Q206 70 186 84', '#16a34a', 3), 'art-tr') +
          G('', bust('l', -56) + C(132, 32, 14, '#16a34a', 2.4) + T(132, 38, '٢', { s: 16, c: '#fff', st: false }) + T(84, 38, 'يسارًا', { s: 15, c: '#15803d' }) + arrow('M92 92 Q114 70 134 84', '#16a34a', 3), 'art-tl') +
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
      s += G('translate(' + hx + ' ' + hy + ') scale(' + (o.turn === 'r' ? -2.15 : 2.15) + ' 2.15)', headSide(0, 0, 0, o.cap ? 'side' : 'bare'));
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
          drops([[112, 150, .8], [176, 152, .8], [80, 154, .7]]) + T(250, 30, 'اليمنى ثم اليسرى', { s: 12.5, c: '#2563eb' });
      case 'head': // رأس من الجانب: اليدان المبللتان من مقدّم الرأس إلى القفا ثم العودة
        return tiles() + P('M118 220 Q120 186 140 176 L200 176 Q222 186 224 220Z', SH, 3) + tube('M164 150 L164 180', SK, 22) +
          headSide(160, 120, 0, 'bare').replace('translate(160 120) rotate(0)', 'translate(160 120) scale(3.7)') +
          G('translate(190 68) rotate(-62) scale(2.3)', mitten(0, 0, 0, 1, SK, true)) +
          arrow('M226 46 Q170 -6 100 52', '#2563eb', 3.4) + arrow('M108 70 Q164 26 214 60', '#16a34a', 3.4) +
          T(262, 30, 'ذهابًا', { s: 13, c: '#2563eb' }) + T(64, 92, 'وإيابًا', { s: 13, c: '#15803d' }) +
          [[180, 70], [140, 62], [120, 84]].map((d, i) => drop(d[0], d[1], .6, i * .3, 'art-static')).join('') +
          T(160, 212, 'نمسح الرأس مرة واحدة', { s: 12.5, c: '#2563eb' });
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
          T(262, 120, 'مع الكعبين', { s: 12.5, c: '#15803d' }) + T(262, 30, 'اليمنى ثم اليسرى', { s: 12.5, c: '#2563eb' }) +
          drops([[150, 150, .7], [196, 152, .7], [230, 160, .6]]);
      }
      case 'dua':
        return tiles() + kidFront({ face: 'talk', arms: [[[124, 156], [112, 190], [116, 222], 0], [[196, 156], [208, 190], [204, 222], 0, 1]] }) +
          bubble(14, 14, 292, 40, '', 150, 62) + T(160, 31, 'أشهد أن لا إله إلا الله وحده لا شريك له', { s: 12.5, st: false }) + T(160, 47, 'وأشهد أن محمدًا عبده ورسوله', { s: 12.5, st: false }) +
          sparkle(70, 110, 7) + sparkle(250, 100, 7) + sparkle(236, 170, 5) + sparkle(84, 176, 5);
    }
    return tiles();
  }
  /* SCENES_MORE */
  const SCN = { salah: salahScene, wudu: wuduScene };
  A.scenes = SCN;
  A.scene = function (key, opts) {
    opts = opts || {};
    const parts = String(key || '').split(':'), f = SCN[parts[0]];
    const body = f ? f(parts[1], parts.slice(2), opts) : bg('#fff6e4');
    const anim = opts.anim != null ? opts.anim : motionOK();
    return '<svg xmlns="http://www.w3.org/2000/svg" class="art-scene' + (anim ? ' art-anim' : '') + (opts.cls ? ' ' + opts.cls : '') + '" viewBox="0 0 320 220" role="img" aria-label="' + esc(opts.label || '') + '"' + (opts.w ? ' width="' + opts.w + '"' : '') + '>' + body + '</svg>';
  };

  K.ui = K.ui || {};
  K.ui.mascot = A.mascot;
})();
