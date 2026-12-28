#!/usr/bin/env python3
"""Lista as peças de uma busca na ChapaMotoParts (desmanche com fotos reais; abre sem navegador). Skill `referencias`.

Uso: python3 ref/catalogo/chapamoto.py "dominar ns 200" [filtro, expressão regular]     lista as peças
     python3 ref/catalogo/chapamoto.py --fotos <link do anúncio>                         endereços das fotos do anúncio
"""
import concurrent.futures as cf
import json
import re
import sys
import urllib.parse
import urllib.request

BASE = 'https://www.chapamotoparts.com.br'


def pagina(url):
    with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'}), timeout=30) as r: return r.read().decode('utf-8', 'ignore')


def lista(busca, n):
    t = pagina(f'{BASE}/busca?q={urllib.parse.quote_plus(busca)}&p={n}'); saida = []
    for m in re.finditer(r'\{"nome":"', t):
        try: d, _ = json.JSONDecoder().raw_decode(t[m.start():])
        except ValueError: continue
        if 'link' in d and 'codigo' in d: saida.append(d)
    return saida


if len(sys.argv) == 3 and sys.argv[1] == '--fotos':
    t = pagina(urllib.parse.urljoin(BASE, sys.argv[2])).replace('\\/', '/'); cod = re.search(r'"codigo":"(\w+)"', t)
    print('código da loja:', cod and cod.group(1))
    for u in dict.fromkeys(re.findall(r'https://chapamoto\.cdn\.magazord\.com\.br/img/\d{4}/\d\d/produto/\d+/[^"\'?&\s\\]+\.(?:jpe?g|png|webp)', t, re.I)): print(u)
elif len(sys.argv) in (2, 3):
    with cf.ThreadPoolExecutor(3) as ex: tudo = [d for ds in ex.map(lambda n: lista(sys.argv[1], n), range(1, 13)) for d in ds]
    unicos = {d['codigo']: d for d in tudo}
    for d in sorted(unicos.values(), key=lambda d: d['nome']):
        if len(sys.argv) < 3 or re.search(sys.argv[2], d['nome'], re.I): print(d['codigo'], '|', d['nome'], '|', d['link'], '| título da página:', d.get('titulo'))
    print(len(unicos), 'anúncios na busca')
else: sys.exit(__doc__)
