"""مساعد لكتابة الأعداد كلمات معربة في دفعات التشكيل: {347n} مرفوع، {300a} منصوب، {40g} مجرور.
وتحويل معادلة كاملة: [[48 زائد 37 يساوي 85]] — الأول مرفوع، وما بعد زائد/ناقص/ضرب/تقسيم مجرور، وما بعد يساوي منصوب."""
import re, sys
U = {3: 'ثَلَاث', 4: 'أَرْبَع', 5: 'خَمْس', 6: 'سِتّ', 7: 'سَبْع', 8: 'ثَمَانِي', 9: 'تِسْع'}
UF = {3: 'ثَلَاثَة', 4: 'أَرْبَعَة', 5: 'خَمْسَة', 6: 'سِتَّة', 7: 'سَبْعَة', 8: 'ثَمَانِيَة', 9: 'تِسْعَة', 10: 'عَشَرَة'}
T = {2: 'عِشْر', 3: 'ثَلَاث', 4: 'أَرْبَع', 5: 'خَمْس', 6: 'سِتّ', 7: 'سَبْع', 8: 'ثَمَان', 9: 'تِسْع'}
END = {'n': 'ٌ', 'a': 'ً', 'g': 'ٍ'}
def unit(n, c):
    if n == 0: return 'صِفْر' + END[c] + ('ا' if c == 'a' else '')
    if n == 1: return 'وَاحِد' + END[c] + ('ا' if c == 'a' else '')
    if n == 2: return 'اثْنَانِ' if c == 'n' else 'اثْنَيْنِ'
    return UF[n] + END[c]
def tens(t, c): return T[t] + ('ُونَ' if c == 'n' else 'ِينَ')
def below100(n, c):
    if n <= 10: return unit(n, c)
    if n == 11: return 'أَحَدَ عَشَرَ'
    if n == 12: return 'اثْنَا عَشَرَ' if c == 'n' else 'اثْنَيْ عَشَرَ'
    if n < 20: return UF[n - 10] + 'َ عَشَرَ'
    t, u = divmod(n, 10)
    return tens(t, c) if u == 0 else unit(u, c) + ' وَ' + tens(t, c)
def words(n, c):
    if n >= 1000:
        th, r = divmod(n, 1000); V = {'n': 'ُ', 'a': 'َ', 'g': 'ِ'}[c]
        tw = ('أَلْف' + END[c] + ('ا' if c == 'a' else '')) if th == 1 else (('أَلْفَانِ' if c == 'n' else 'أَلْفَيْنِ') if th == 2 else UF[th] + V + ' آلَافٍ')
        if r and th == 1: tw = 'أَلْف' + END[c] + ('ا' if c == 'a' else '')
        return tw if r == 0 else tw + ' وَ' + words(r, c)
    h, r = divmod(n, 100)
    if h == 0: return below100(r, c)
    hv = {'n': 'ُ', 'a': 'َ', 'g': 'ِ'}[c]
    hw = ('مِئَة' + END[c]) if h == 1 else (('مِئَتَانِ' if c == 'n' else 'مِئَتَيْنِ') if h == 2 else ('ثَمَانِمِئَةٍ' if h == 8 else U[h] + hv + 'مِئَةٍ'))
    return hw if r == 0 else hw + ' وَ' + below100(r, c)
OPS = ('زائد', 'ناقص', 'ضرب', 'تقسيم')
OPW = {'زائد': 'زَائِدَ', 'ناقص': 'نَاقِصَ', 'ضرب': 'ضَرْبَ', 'تقسيم': 'تَقْسِيمَ', 'يساوي': 'يُسَاوِي'}
def eq(s):
    out, c = [], 'n'
    for tok in s.split():
        if tok.isdigit(): out.append(words(int(tok), c))
        elif tok in OPS: out.append(OPW[tok]); c = 'g'
        elif tok == 'يساوي': out.append(OPW[tok]); c = 'a'
        else: out.append(tok)
    return ' '.join(out)
def fix(line):
    line = re.sub(r'\[\[(.+?)\]\]', lambda m: eq(m.group(1)), line)
    return re.sub(r'\{(\d+)([nag])\}', lambda m: words(int(m.group(1)), m.group(2)), line)
if __name__ == '__main__':
    src, dst = sys.argv[1], sys.argv[2]
    open(dst, 'w', encoding='utf-8').write(''.join(fix(l) for l in open(src, encoding='utf-8')))

# معدود: {20n:cm} — يختار العدد والتمييز (مفرد منصوب/جمع مجرور/مثنى) ويراعي تذكير المعدود وتأنيثه
UNITS = {'cm': ('سَنْتِيمِتْر', 'سَنْتِيمِتْرَات', 'm'), 'cm2': ('سَنْتِيمِتْر مُرَبَّع', 'سَنْتِيمِتْرَات مُرَبَّعَة', 'm'), 'm': ('مِتْر', 'أَمْتَار', 'm'),
         'm2': ('مِتْر مُرَبَّع', 'أَمْتَار مُرَبَّعَة', 'm'), 'deg': ('دَرَجَة', 'دَرَجَات', 'f'), 'riyal': ('رِيَال', 'رِيَالَات', 'm'), 'week': ('أُسْبُوع', 'أَسَابِيع', 'm'),
         'day': ('يَوْم', 'أَيَّام', 'm'), 'year': ('سَنَة', 'سَنَوَات', 'f'), 'ball': ('كُرَة', 'كُرَات', 'f'), 'tile': ('بَلَاطَة', 'بَلَاطَات', 'f')}
UFEM = {3: 'ثَلَاث', 4: 'أَرْبَع', 5: 'خَمْس', 6: 'سِتّ', 7: 'سَبْع', 8: 'ثَمَانِي', 9: 'تِسْع', 10: 'عَشْر'}
def _tail(phrase, end, alif=False):
    ws = phrase.split(' ')
    return ' '.join(w + end + ('ا' if alif and not w.endswith('ة') else '') for w in ws)
def counted(n, c, u):
    sg, pl, g = UNITS[u]
    E = END[c]
    if n == 1: return _tail(sg, E, c == 'a') + ' ' + ('وَاحِدَة' if g == 'f' else 'وَاحِد') + E + ('ا' if c == 'a' and g == 'm' else '')
    if n == 2: return _tail(sg, ('َتَانِ' if c == 'n' else 'َتَيْنِ')) if False else sg.split(' ')[0] + ('َانِ' if c == 'n' else 'َيْنِ') + ('' if ' ' not in sg else ' ' + sg.split(' ')[1] + ('َانِ' if c == 'n' else 'َيْنِ'))
    r = n % 100
    if 3 <= n <= 10:
        V = {'n': 'ُ', 'a': 'َ', 'g': 'ِ'}[c]
        num = (UF[n] + V) if g == 'm' else (UFEM[n] + V)
        if g == 'f' and n == 8: num = 'ثَمَانِي'
        return num + ' ' + (pl + 'َ' if u == 'week' else _tail(pl, 'ٍ'))
    if g == 'f' and 11 <= r <= 19 and n < 100:
        num = {11: 'إِحْدَى عَشْرَةَ', 12: 'اثْنَتَا عَشْرَةَ' if c == 'n' else 'اثْنَتَيْ عَشْرَةَ'}.get(r) or (UFEM[r - 10] + 'َ عَشْرَةَ')
        return num + ' ' + _tail(sg, 'ً')
    if r == 0 and n >= 100:
        V = {'n': 'ُ', 'a': 'َ', 'g': 'ِ'}[c]; h = n // 100
        hw = 'مِئَة' + V if h == 1 else (('مِئَتَا' if c == 'n' else 'مِئَتَيْ') if h == 2 else ('ثَمَانِمِئَةِ' if h == 8 else U[h] + V + 'مِئَةِ'))
        return hw + ' ' + _tail(sg, 'ٍ')
    num = words(n, c)
    if g == 'f' and 21 <= r and n < 100 and r % 10 in (1, 2):
        pass
    return num + ' ' + _tail(sg, 'ً', True)
_fix0 = fix
def fix(line):
    line = re.sub(r'\{(\d+)([nag]):(\w+)\}', lambda m: counted(int(m.group(1)), m.group(2), m.group(3)), line)
    return _fix0(line)
if __name__ == '__main__' and len(sys.argv) > 2:
    src, dst = sys.argv[1], sys.argv[2]
    open(dst, 'w', encoding='utf-8').write(''.join(fix(l) for l in open(src, encoding='utf-8')))
