"""SignoBoard · lecture des bibliothèques KiCad : un petit lecteur d'expressions S, et les broches de chaque symbole.
by TunBraille · Project STEM4ALL"""
import os, re

KICAD = os.environ.get('KICAD_DIR', r'C:\Program Files\KiCad\10.0')
SYMDIR = os.path.join(KICAD, 'share', 'kicad', 'symbols')
FPDIR = os.path.join(KICAD, 'share', 'kicad', 'footprints')

TOK = re.compile(r'\s*(\(|\)|"(?:\\.|[^"\\])*"|[^\s()"]+)')


def parse(text):
    """texte → listes imbriquées ; les chaînes gardent leurs guillemets"""
    stack, cur, pos = [], [], 0
    while True:
        m = TOK.match(text, pos)
        if not m:
            break
        t = m.group(1); pos = m.end()
        if t == '(':
            stack.append(cur); cur = []
        elif t == ')':
            done = cur; cur = stack.pop(); cur.append(done)
        else:
            cur.append(t)
    return cur


def dump(x, ind=0):
    """listes → texte KiCad (une liste par ligne quand elle contient d'autres listes)"""
    if not isinstance(x, list):
        return x
    if not any(isinstance(y, list) for y in x):
        return '(' + ' '.join(x) + ')'
    pad = '\t' * (ind + 1)
    head = [y for y in x if not isinstance(y, list)]
    out = '(' + ' '.join(head)
    for y in x:
        if isinstance(y, list):
            out += '\n' + pad + dump(y, ind + 1)
    return out + '\n' + '\t' * ind + ')'


def q(s):
    return '"' + s.replace('\\', '\\\\').replace('"', '\\"') + '"'


def uq(s):
    return s[1:-1].replace('\\"', '"').replace('\\\\', '\\') if s.startswith('"') else s


def find(lst, key):
    return [y for y in lst if isinstance(y, list) and y and y[0] == key]


def first(lst, key):
    r = find(lst, key)
    return r[0] if r else None


_cache = {}


def library(name):
    if name not in _cache:
        with open(os.path.join(SYMDIR, name + '.kicad_sym'), encoding='utf-8') as f:
            root = parse(f.read())[0]
        _cache[name] = {uq(s[1]): s for s in find(root, 'symbol')}
    return _cache[name]


def symbol(lib_id):
    """renvoie la définition complète (un symbole « extends » est fusionné avec son parent)"""
    lib, name = lib_id.split(':')
    L = library(lib)
    if name not in L:
        raise KeyError(lib_id)
    s = [list(x) if isinstance(x, list) else x for x in L[name]]
    ext = first(s, 'extends')
    if ext:
        base = symbol(lib + ':' + uq(ext[1]))
        props = {uq(p[1]): p for p in find(s, 'property')}
        merged = [y for y in base if not (isinstance(y, list) and y[0] == 'property' and uq(y[1]) in props)]
        merged = [y for y in merged if not (isinstance(y, list) and y[0] == 'symbol')] + list(props.values())
        bname = uq(base[1])
        for sub in find(base, 'symbol'):
            sub = list(sub); sub[1] = q(uq(sub[1]).replace(bname, name, 1)); merged.append(sub)
        merged[1] = q(name)
        s = merged
    return s


def pins(lib_id):
    """{numéro: (x, y, angle, nom, unité)} : (x, y) est le bout de la broche, là où arrive le fil"""
    s = symbol(lib_id); out = {}
    for sub in find(s, 'symbol'):
        m = re.search(r'_(\d+)_(\d+)"$', sub[1]); unit = int(m.group(1)) if m else 1
        for p in find(sub, 'pin'):
            at = first(p, 'at'); num = uq(first(p, 'number')[1]); nm = uq(first(p, 'name')[1])
            out[num] = (float(at[1]), float(at[2]), float(at[3]) if len(at) > 3 else 0.0, nm, unit, p[1])
    return out


def prop(lib_id, key):
    for p in find(symbol(lib_id), 'property'):
        if uq(p[1]) == key:
            return uq(p[2])
    return None


def footprint_exists(fp):
    lib, name = fp.split(':')
    return os.path.exists(os.path.join(FPDIR, lib + '.pretty', name + '.kicad_mod'))
