"""معالجة النص قبل توليد الصوت (منظومة كنوز للصوت v2).
1) فحص اكتمال التشكيل  2) قاموس النطق  3) الوقف والوصل  4) تحويل المشكول إلى أصوات (للتحقق من الحركات بنموذج الأصوات).
لا يغيّر النص المعروض للطفل؛ يُنتج فقط ما يُعطى للنموذج وما نتوقع سماعه."""
import json, os, re

HERE = os.path.dirname(os.path.abspath(__file__))
FATHA, DAMMA, KASRA, SUKUN, SHADDA = '\u064E', '\u064F', '\u0650', '\u0652', '\u0651'
TF, TD, TK = '\u064B', '\u064C', '\u064D'   # تنوين فتح/ضم/كسر
DAGGER = '\u0670'
HARAKAT = FATHA + DAMMA + KASRA + SUKUN + TF + TD + TK
DIAC = re.compile('[\u064B-\u0652\u0670]')
LETTERS = re.compile('[\u0621-\u064A]')
PAUSE = '.!?؟:'          # وقف: آخر الجملة والنقطتان
SOFT = '،,؛'             # الفاصلة: وصل مع سكتة قصيرة (يبقى الإعراب)

def strip(t): return DIAC.sub('', t)

def lexicon():
    d = json.load(open(os.path.join(HERE, 'lexicon.json'), encoding='utf-8'))
    m = dict(d.get('words', {})); m.update({k: v['say'] if isinstance(v, dict) else v for k, v in d.get('learned', {}).items()})
    return m

def apply_lexicon(text, lex=None):
    lex = lexicon() if lex is None else lex
    def rep(m):
        w = m.group(0)
        for pre in ('', 'وَ', 'فَ'):  # الكلمة نفسها أو مع واو/فاء العطف
            if pre and w.startswith(pre) and w[len(pre):] in lex: return pre + lex[w[len(pre):]]
            if not pre and w in lex: return lex[w]
        return w
    return re.sub('[\u0621-\u0652\u0670]+', rep, text)

def waqf_word(w):
    """الوقف على كلمة: السكون مكان الحركة، تنوين الفتح ألف، التاء المربوطة هاء ساكنة، والشدة تبقى."""
    if not w: return w
    m = re.match('^(.*?)([\u064B-\u0652\u0670]*)$', w); body, marks = m.group(1), m.group(2)
    if not body: return w
    last = body[-1]
    if last == 'ة': return body[:-1] + 'هْ'                                    # مدرسةٌ/سعيدةً ← مدرسهْ
    if TF in marks:                                                           # تنوين الفتح ← فتحة طويلة
        return body + (SHADDA if SHADDA in marks else '') + FATHA + 'ا'
    if last in 'اى' and TF in marks: return body
    if body.endswith(TF + 'ا') or body.endswith(TF + 'ى'):                    # بخارًا/مبنًى ← بخارَا/مبنَى
        return body[:-2] + FATHA + body[-1]
    if last in 'اى': return body                                              # مدّ في الآخر يبقى
    if last in 'وي' and not marks and len(body) > 1: return body              # فِي، يَدْعُو
    if SHADDA in marks: return body + SHADDA                                  # الظلُّ ← الظلّ
    return body + SUKUN

def waqf(text, protect=False, all_pauses=False):
    """يطبّق الوقف قبل علامات الوقف وفي آخر النص. protect=True للحروف المفردة (لا وقف). all_pauses=True: الوقف عند الفواصل أيضًا (العدّ والقوائم)."""
    if protect: return text
    P = PAUSE + (SOFT if all_pauses else '')
    toks = re.split('([' + re.escape(PAUSE + SOFT) + '«»"]+|\\s+)', text)
    out = []; words = [i for i, t in enumerate(toks) if LETTERS.search(t or '')]
    for i, t in enumerate(toks):
        if i in words:
            nxt = ''.join(toks[i + 1:i + 3])
            is_last = i == words[-1]
            if is_last or re.match('[«»"\\s]*[' + re.escape(P) + ']', nxt): t = waqf_word(t)
        out.append(t)
    return ''.join(out)

def missing_harakat(text):
    """الحروف التي ينقصها تشكيل (ما عدا حروف المد، ولام الشمسية، وألف الوصل، والحرف الأخير قبل الوقف)."""
    bad = []
    for w in re.findall('[\u0621-\u0652\u0670]+', text):
        chars = [(c, '') for c in w if LETTERS.match(c)]
        # اجمع العلامات بعد كل حرف
        seq = []; 
        for c in w:
            if LETTERS.match(c): seq.append([c, ''])
            elif seq: seq[-1][1] += c
        for j, (c, m) in enumerate(seq):
            if m: continue
            prev = seq[j - 1] if j else None
            if c in 'اى': continue                                           # ألف المد/الوصل/المقصورة
            if c in 'وي' and prev and (FATHA in prev[1] or DAMMA in prev[1] or KASRA in prev[1]) and j == len(seq) - 1: continue
            if c in 'وي' and prev and ((c == 'و' and DAMMA in prev[1]) or (c == 'ي' and KASRA in prev[1])): continue
            if c == 'ل' and j + 1 < len(seq) and SHADDA in seq[j + 1][1]: continue  # لام شمسية
            if c == 'آ': continue
            bad.append(w + ' ← ' + c)
    return bad

# ===== تحويل المشكول إلى أصوات تقريبية (لمقارنة الحركات بنموذج الأصوات) =====
CONS = {'ب': 'b', 'ت': 't', 'ث': 'θ', 'ج': 'ʒ', 'ح': 'ħ', 'خ': 'x', 'د': 'd', 'ذ': 'ð', 'ر': 'r', 'ز': 'z', 'س': 's', 'ش': 'ʃ',
        'ص': 'sˤ', 'ض': 'dˤ', 'ط': 'tˤ', 'ظ': 'ðˤ', 'ع': 'ʕ', 'غ': 'ɣ', 'ف': 'f', 'ق': 'q', 'ك': 'k', 'ل': 'l', 'م': 'm', 'ن': 'n',
        'ه': 'h', 'ة': 't', 'و': 'w', 'ي': 'j', 'ء': 'ʔ', 'أ': 'ʔ', 'إ': 'ʔ', 'ؤ': 'ʔ', 'ئ': 'ʔ', 'آ': 'ʔ'}
VOW = {FATHA: 'a', DAMMA: 'u', KASRA: 'i'}

def g2p(text):
    """قائمة أصوات: صوامت وحركات (a i u، والطويلة aː iː uː). تقريبية لكنها تكفي للحكم على الحركات."""
    out = []
    for wi, w in enumerate(re.findall('[\u0621-\u0652\u0670]+', text)):
        seq = []
        for c in w:
            if LETTERS.match(c): seq.append([c, ''])
            elif seq: seq[-1][1] += c
        j = 0
        while j < len(seq):
            c, m = seq[j]
            nxt = seq[j + 1] if j + 1 < len(seq) else None
            first = (wi == 0 and j == 0)
            # همزة الوصل وال التعريف: تُنطق في أول الكلام فقط، وتسقط في الوصل
            if c == 'ا' and not m and nxt and (j == 0 or (j == 1 and seq[0][0] in 'وف') or (j == 1 and seq[0][0] in 'بكل' and nxt[0] == 'ل')) and (SUKUN in nxt[1] or (nxt[0] == 'ل' and not nxt[1]) or (nxt[0] == 'ل' and j + 2 < len(seq) and SHADDA in seq[j + 2][1])):
                if first: out += ['ʔ', 'a' if nxt[0] == 'ل' else 'i']
                elif out and out[-1].endswith('ː'): out[-1] = out[-1][0]       # المد يقصر قبل الساكن
                j += 1; continue
            if c == 'ل' and not m and nxt and SHADDA in nxt[1]: j += 1; continue  # لام شمسية لا تُنطق
            if c == 'آ': out += ['ʔ', 'aː']; j += 1; continue
            if c == 'ل' and SHADDA in m and FATHA in m and nxt and nxt[0] == 'ه' and j >= 1:  # لفظ الجلالة
                out += ['l', 'l', 'aː']; j += 1; continue
            if c == 'ا':
                if m and m[0] in VOW: out += ['ʔ', VOW[m[0]]] if j == 0 else []   # ألف وصل مشكولة في البداية
                elif out and out[-1] == 'a': out[-1] = 'aː'
                j += 1; continue
            if c == 'ى':
                if out and out[-1] == 'a': out[-1] = 'aː'
                j += 1; continue
            if c in 'وي' and not m and out and out[-1] == ('u' if c == 'و' else 'i'):
                out[-1] += 'ː'; j += 1; continue
            if c == 'و' and not m and j == len(seq) - 1 and out and out[-1] == 'uː': j += 1; continue  # واو الجماعة + ألف
            ph = CONS.get(c)
            if ph:
                out.append(ph)
                if SHADDA in m: out.append(ph)
                if DAGGER in m: out.append('aː')
                for k in m:
                    if k in VOW: out.append(VOW[k])
                    elif k == TF: out += ['a', 'n']
                    elif k == TD: out += ['u', 'n']
                    elif k == TK: out += ['i', 'n']
            j += 1
    return out

def vowels(ph): return [p for p in ph if p[0] in 'aiu']

def prepare(item, lex=None):
    """يُرجع ما يُعطى للنموذج وما نتوقع سماعه."""
    protect = item.get('kind') == 'letter_sound'
    said = waqf(item['say'], protect, item.get('waqf_all', False))
    return {'tts': apply_lexicon(said, lex), 'expect_diac': said, 'expect_ph': g2p(said),
            'missing': missing_harakat(item['say']) if item.get('kind') != 'letter_sound' else []}

if __name__ == '__main__':
    import sys
    S = json.load(open(sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, 'samples50.json'), encoding='utf-8'))
    lex = lexicon()
    for x in S:
        p = prepare(x, lex)
        print(x['id'], '|', p['tts'], '|', ' '.join(p['expect_ph']), '| ناقص:' + ';'.join(p['missing']) if p['missing'] else '')
