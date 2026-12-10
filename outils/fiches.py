"""Construit assets/data/fiches.js à partir des fiches du projet (L2.3, dossier 02_Projets-code).
Usage : python outils/fiches.py <chemin de 02_Projets-code>"""
import glob, html, io, json, os, re, sys

src, out = sys.argv[1], {}


def inline(s):
    s = html.escape(s.strip(), quote=False)
    s = re.sub(r'&lt;(/?)(sub|sup)&gt;', r'<\1\2>', s)
    s = re.sub(r'`([^`]+)`', r'<code dir="ltr">\1</code>', s)
    return re.sub(r'\*\*(.+?)\*\*', r'<b>\1</b>', s)


def to_html(md):
    res, lst, lines, i = [], None, md.strip().split('\n'), 0

    def close():
        nonlocal lst
        if lst:
            res.append(f'</{lst}>')
            lst = None
    while i < len(lines):
        l = lines[i].rstrip()
        m = re.match(r'(-|\d+\.)\s+(.*)', l)
        if l.startswith('|'):
            close()
            rows = []
            while i < len(lines) and lines[i].startswith('|'):
                rows.append([c.strip() for c in lines[i].strip().strip('|').split('|')])
                i += 1
            rows = [r for r in rows if not all(re.fullmatch(r':?-+:?', c) for c in r)]
            h = ''.join(f'<th scope="col">{inline(c)}</th>' for c in rows[0])
            b = ''.join('<tr>' + ''.join(f'<td>{inline(c)}</td>' for c in r) + '</tr>' for r in rows[1:])
            res.append(f'<div class="tw"><table><thead><tr>{h}</tr></thead><tbody>{b}</tbody></table></div>')
            continue
        if m:
            k = 'ul' if m[1] == '-' else 'ol'
            if lst != k:
                close()
                lst = k
                res.append(f'<{k}>')
            res.append(f'<li>{inline(m[2])}</li>')
        elif l:
            close()
            h = re.fullmatch(r'\*\*([^*]+?)\s*:?\*\*', l)
            res.append(f'<h4>{inline(h[1])}</h4>' if h else f'<p>{inline(l)}</p>')
        i += 1
    close()
    return ''.join(res)


cap = lambda s: s[:1].upper() + s[1:]
for d in sorted(glob.glob(f'{src}/M?_*/M?-A*')):
    aid = os.path.basename(d)[:6]
    s = io.open(d + '/README.md', encoding='utf-8').read()
    title = re.sub(r'\s+·.*', '', re.search(r'# Activité \d+ : (.+)', s)[1]).strip()
    b = s.split('## Fiche activité')[1].split('\n---\n')[0]
    codes = [{'n': (n or '').strip(), 'py': lang == 'python', 'c': c.rstrip()} for n, lang, c in
             re.findall(r'(?:\*\*([^*\n]*)\*\*\s*\n+)?```(\w+)\n(.*?)```', b, re.S)]
    b = re.sub(r'(?:\*\*[^*\n]*\*\*\s*\n+)?```\w+\n.*?```', '', b, flags=re.S)
    first = re.search(r'\*\*(?:Idée|Objectif) :\*\*\s*(.+)', b)
    b = b.replace(first[0], '')
    learn = re.search(r"\*\*Ce qu'on apprend\*\*\s*\n((?:- .+\n?)+)", b)
    if learn:
        pts = re.findall(r'- (.+)', learn[1])
        b = b.replace(learn[0], '')
    else:
        m = re.search(r'\*\*On apprend :\*\*\s*(.+)', b)
        pts = [cap(x.strip().rstrip('.')) + '.' for x in re.split(r' ; ', m[1])] if m else []
        if m:
            b = b.replace(m[0], '')
    # le tableau de câblage est produit par l'atelier 3D à partir des fils réels
    b = re.sub(r'\*\*(?:Câblage|Brochage présenté)(?! Darl)[^*\n]*\*\*[^\n]*\n(?:\s*\|.*\n?)*', '', b) if aid[:2] != 'M1' else b
    b = re.sub(r'\n\| De \| Vers.*?(?=\n\n|\n\*\*|$)', '\n', b, flags=re.S)
    out[aid] = {'t': title, 'i': inline(cap(first[1])), 'l': [inline(cap(x)) for x in pts], 'h': to_html(re.sub(r'\n{2,}', '\n', b)), 'c': codes}

# le Hub a son propre ordre (HUB.parts, m2.js) : le renvoi se fait par le titre, pas par le numéro
out['M2-A11']['l'] = [x.replace('(comme en leçon 10)', '(comme dans « Piloter un moteur »)') for x in out['M2-A11']['l']]

with io.open(os.path.join(os.path.dirname(__file__), '../assets/data/fiches.js'), 'w', encoding='utf-8', newline='\n') as f:
    f.write('/* Généré par outils/fiches.py à partir des fiches d’activité du projet (L2). Ne pas modifier à la main. */\n')
    f.write('(function (r) { const F = ' + json.dumps(out, ensure_ascii=False, separators=(',', ':')).replace('</script', '<\\/script') + ';\nif (typeof module !== "undefined") module.exports = F; else r.HUB_FICHES = F; })(typeof window !== "undefined" ? window : globalThis);\n')
print(len(out), 'activités', sum(len(v['c']) for v in out.values()), 'programmes')
