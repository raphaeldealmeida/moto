#!/usr/bin/env python3
"""Tempo e tokens desde um instante, da sessão principal e de cada subagente, pelos registros do Claude Code.
Uso: custo.py <início ISO, ex. 2026-12-25T12:00:00Z> [id da sessão]   (sem id: a sessão mexida por último)
Anote o início com `date -u +%FT%TZ` antes de começar. `subagent_tokens` das notificações NÃO é consumo."""
import datetime as D, glob, json, os, sys
proj = os.path.expanduser('~/.claude/projects/' + os.getcwd().replace('/', '-'))
T = lambda s: D.datetime.fromisoformat(s.replace('Z', '+00:00'))
ini = T(sys.argv[1])
base = proj + '/' + sys.argv[2] if len(sys.argv) > 2 else max(glob.glob(proj + '/*.jsonl'), key=os.path.getmtime)[:-6]
CAMPOS = ('input_tokens', 'cache_creation_input_tokens', 'cache_read_input_tokens', 'output_tokens')

def medir(arq):
    uso, quando, modelos = {}, [], set()
    for linha in open(arq):
        o = json.loads(linha); t = o.get('timestamp'); m = o.get('message') or {}
        if t and T(t) >= ini and m.get('role') == 'assistant' and m.get('usage'):
            uso[m.get('id')] = m['usage']; quando.append(T(t)); modelos.add(m.get('model'))
    if uso:
        soma = [sum(u.get(c, 0) or 0 for u in uso.values()) for c in CAMPOS]
        return soma, len(uso), (max(quando) - min(quando)).total_seconds() / 60, modelos

total = [0] * 4
print('quem | modelo | turnos | min | entrada | gravado no cache | lido do cache | saída')
for arq in [base + '.jsonl'] + sorted(glob.glob(base + '/subagents/*.jsonl'), key=os.path.getmtime):
    r = medir(arq)
    if not r:
        continue
    soma, turnos, minutos, modelos = r
    nome, meta = 'sessão principal', arq[:-6] + '.meta.json'
    if arq != base + '.jsonl':
        nome = json.load(open(meta)).get('description', os.path.basename(arq)) if os.path.exists(meta) else os.path.basename(arq)
    total = [a + b for a, b in zip(total, soma)]
    print(nome, '|', ','.join(x for x in modelos if x and x[0] != '<'), '|', turnos, '|', round(minutos, 1), '|', ' | '.join(f'{x:,}' for x in soma))
print('TOTAL | | |', round((D.datetime.now(D.timezone.utc) - ini).total_seconds() / 60, 1), '|', ' | '.join(f'{x:,}' for x in total))
