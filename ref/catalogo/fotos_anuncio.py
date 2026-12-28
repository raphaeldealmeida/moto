#!/usr/bin/env python3
"""Referências de peças: mostra o que o catálogo já tem e guarda fotos de anúncio com a origem (skill `referencias`).

Uso, da raiz do projeto:
  python3 ref/catalogo/fotos_anuncio.py tem <termo ou código>     fichas, códigos da UG2, fotos e lojas que já existem
  python3 ref/catalogo/fotos_anuncio.py baixar <pedido.json>      baixa, versiona e grava a origem nas fichas
  python3 ref/catalogo/fotos_anuncio.py baixar <pedido.json> --ensaio    só baixa para ~/tmp e confere; não muda o projeto

Pedido (lista): [{"codigo": "JL181704", "peca": "mascara", "fichas": ["u46.6"], "loja": "Mercado Livre", "sigla": "ml",
  "vendedor": "…" ou null, "titulo": "título do anúncio", "documento": "URL do anúncio", "nota": "usada, 2025; por que é a peça certa",
  "mostra_codigo": false, "fotos": ["URL da imagem", …]}]
"""
import concurrent.futures as cf
import datetime
import hashlib
import json
import pathlib
import re
import sys
import urllib.request

RAIZ = pathlib.Path(__file__).resolve().parents[2]
CATALOGO, FOTOS = RAIZ / 'dados/catalogo', RAIZ / 'lab/public/catalogo/fotos'
MAXIMO = 12 * 1024 * 1024
ACESSORIO = re.compile(r'\b(ba[úu]|bagageiro|slider|afastador|universal|tuning)\b', re.I)


def evitar():
    """Domínios da lista "Sites a evitar" de docs/fontes-sites.md (só acessórios, decisão do dono)."""
    t = (RAIZ / 'docs/fontes-sites.md').read_text(encoding='utf-8').split('## Sites a evitar', 1)[1].split('\n## ', 1)[0]
    return re.findall(r'`([a-z0-9.-]+\.[a-z]{2,})`', ' '.join(l.split(':')[0] for l in t.split('\n') if l.startswith('- ')))


def extensao(b):
    """Tipo pela assinatura do arquivo, nunca pelo nome: uma página de bloqueio não pode virar foto."""
    if b[:4] == b'RIFF' and b[8:12] == b'WEBP': return 'webp'
    if b[:4] == b'\x89PNG': return 'png'
    if b[:3] == b'\xff\xd8\xff': return 'jpg'
    raise ValueError('não é imagem webp, png ou jpg')


def fichas():
    for arq in sorted(CATALOGO.glob('*.json')):
        for f in json.loads(arq.read_text(encoding='utf-8'))['pecas']: yield arq, f


def tem(termo):
    t, n = termo.lower(), 0
    for arq, f in fichas():
        if t not in (f['id'] + ' ' + f['nome'] + ' ' + ' '.join(c['codigo'] for c in f['codigos'])).lower(): continue
        n += 1
        ug2 = [c['codigo'] for c in f['codigos'] if 'UG2' in c['variante']]; outros = [c['codigo'] for c in f['codigos'] if 'UG2' not in c['variante']]
        print(f"{f['id']} · {f['nome']} [{arq.stem}] UG2: {', '.join(ug2) or '—'}" + (f" · outras versões: {', '.join(outros)}" if outros else ''))
        for ft in f['fotos']: print(f"    foto {ft['tipo']}: lab/public/{ft['arquivo']} · {ft.get('loja') or ft.get('documento')}")
        for c in f['compra']: print(f"    loja: {c.get('loja')} {c.get('url')}")
    print(n, 'fichas')


def buscar(url):
    if not url.startswith('https://'): raise ValueError('só https')
    with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'}), timeout=30) as r: b = r.read(MAXIMO + 1)
    if len(b) > MAXIMO: raise ValueError('maior que 12 MB')
    return b, extensao(b)


def baixar(pedido, ensaio):
    itens = json.loads(pathlib.Path(pedido).read_text(encoding='utf-8')); ids = {f['id'] for _, f in fichas()}; ruim = []
    for it in itens:
        ruim += [f"{it.get('peca')}: falta {c}" for c in ('codigo', 'peca', 'fichas', 'loja', 'sigla', 'titulo', 'documento', 'nota', 'fotos') if not it.get(c)]
        ruim += [f"ficha {i} não existe" for i in it.get('fichas') or [] if i not in ids]
        ruim += [f"{c} só com letras, números e hífen: {it.get(c)}" for c in ('codigo', 'peca', 'sigla') if not re.fullmatch(r'[A-Za-z0-9-]+', it.get(c) or '')]
    maus = evitar()
    for it in itens:
        ruim += [f'site só de acessórios, recusado: {u}' for u in [it.get('documento') or '', *(it.get('fotos') or [])] if any(re.search(rf'//([^/]+\.)?{re.escape(m)}(/|$)', u) for m in maus)]
        if ACESSORIO.search(it.get('titulo') or ''): print(f"ATENÇÃO, parece acessório: {it['titulo']}")
    if ruim: sys.exit('\n'.join(ruim))
    ja = {ft['sha256'] for _, f in fichas() for ft in f['fotos']}; usados = {p.stem for p in FOTOS.iterdir()}
    destino = pathlib.Path.home() / 'tmp/referencias' if ensaio else FOTOS; destino.mkdir(parents=True, exist_ok=True)
    tarefas = [(it, n, u) for it in itens for n, u in enumerate(it['fotos'], 1)]; novas, erros = {}, 0

    def um(t):
        try: return t, buscar(t[2]), None
        except Exception as e: return t, None, e
    with cf.ThreadPoolExecutor(4) as ex: prontos = list(ex.map(um, tarefas))
    for (it, n, url), r, erro in prontos:
        if erro: erros += 1; print(f"ERRO {it['peca']} {n}: {erro} {url}"); continue
        b, ext = r; sha = hashlib.sha256(b).hexdigest()
        if sha in ja: print(f"já existe: {it['peca']} {n}"); continue
        ja.add(sha); base = f"{it['codigo']}-{it['peca']}-{it['sigla']}"; k = n
        while f'{base}-{k}' in usados: k += 1
        usados.add(f'{base}-{k}'); nome = f'{base}-{k}.{ext}'; (destino / nome).write_bytes(b); print(f'{destino / nome} ({len(b) // 1024} KB)')
        local = f"foto {n} do anúncio \"{it['titulo']}\"; {it['nota']}; " + ('o anúncio mostra o código da peça' if it.get('mostra_codigo') else 'o anúncio não mostra o código da peça')
        for i in it['fichas']:
            novas.setdefault(i, []).append({'arquivo': f'catalogo/fotos/{nome}', 'tipo': 'anuncio', 'url': url, 'documento': it['documento'], 'local': local,
                                            'loja': it['loja'], 'vendedor': it.get('vendedor'), 'data': datetime.date.today().isoformat(), 'sha256': sha})
    if not ensaio:
        for arq in sorted(CATALOGO.glob('*.json')):
            txt = arq.read_text(encoding='utf-8'); d = json.loads(txt)
            if not any(f['id'] in novas for f in d['pecas']): continue
            for f in d['pecas']: f['fotos'] += novas.get(f['id'], [])
            arq.write_text(json.dumps(d, ensure_ascii=False, indent=1) + ('\n' if txt.endswith('\n') else ''), encoding='utf-8')
    print(f"{len(tarefas)} fotos no pedido, {erros} erros, {len(novas)} fichas" + (' (ensaio: o projeto não mudou)' if ensaio else ' atualizadas'))
    sys.exit(1 if erros else 0)


if __name__ == '__main__':
    a = sys.argv[1:]
    if len(a) == 2 and a[0] == 'tem': tem(a[1])
    elif len(a) >= 2 and a[0] == 'baixar': baixar(a[1], '--ensaio' in a)
    else: sys.exit(__doc__)
