#!/usr/bin/env python3
"""Delega tarefas ao Gemini pela linha de comando do Antigravity (agy). Uso: ver SKILL.md.

  agy.py cota
  agy.py rodar pedido.json     # lista de tarefas, até 4 ao mesmo tempo

Cada tarefa: {"nome", "tipo": "juiz" | "busca", "texto", "arquivos": {"A.png": "caminho"}, "esquema": {...}}
"arquivos", "esquema", "modelo" e "limite" (segundos) são opcionais.
Cada uma roda numa pasta nova em ~/tmp/agy, só com os arquivos dela, sem poder rodar comando nem gravar.
"""
import json
import shutil
import subprocess
import sys
import tempfile
import time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[3]
BASE = Path.home() / "tmp/agy"
MODELO = "gemini-helium-medium"
BUSCA = {
    "type": "object",
    "properties": {
        "achou": {"type": "boolean"},
        "resposta": {"type": "string"},
        "fontes": {"type": "array", "items": {
            "type": "object",
            "properties": {"url": {"type": "string"}, "trecho": {"type": "string"}, "abriu_a_pagina": {"type": "boolean"}},
            "required": ["url", "trecho", "abriu_a_pagina"]}},
        "duvidas": {"type": "string"},
    },
    "required": ["achou", "resposta", "fontes", "duvidas"],
}


def conferir(tarefa):
    if tarefa.get("tipo") not in ("juiz", "busca"):
        raise SystemExit(f"{tarefa.get('nome')}: tipo deve ser juiz ou busca")
    for destino, origem in tarefa.get("arquivos", {}).items():
        caminho = Path(origem).expanduser().resolve()
        if Path(destino).name != destino:
            raise SystemExit(f"{destino}: use só um nome de arquivo, sem pasta")
        if caminho.is_relative_to(RAIZ / "capturas"):
            raise SystemExit(f"{origem}: capturas/ é do dono e não sai da máquina")
        if not caminho.is_file():
            raise SystemExit(f"{origem}: não existe")


def rodar(tarefa):
    BASE.mkdir(parents=True, exist_ok=True)
    pasta = Path(tempfile.mkdtemp(prefix="t-", dir=BASE))
    for destino, origem in tarefa.get("arquivos", {}).items():
        shutil.copy(Path(origem).expanduser(), pasta / destino)
    juiz = tarefa["tipo"] == "juiz"
    negar = ["command(*)", "write_file(*)"] + (["read_url(*)"] if juiz else [])
    comando = ["agy", "-p", tarefa["texto"], "--model", tarefa.get("modelo", MODELO), "--output-format", "stream-json",
               "--settings", json.dumps({"permissions": {"deny": negar}}), "--sandbox", "--disable-slash-commands",
               "--print-timeout", f"{tarefa.get('limite', 240)}s"]
    esquema = tarefa.get("esquema") or (None if juiz else BUSCA)
    if esquema:
        comando += ["--json-schema", json.dumps(esquema)]
    inicio = time.time()
    r = subprocess.run(comando, cwd=pasta, stdin=subprocess.DEVNULL, capture_output=True, text=True)
    final, usos = {}, []
    for linha in r.stdout.splitlines():
        try:
            ev = json.loads(linha)
        except ValueError:
            continue
        passo = ev.get("step_update", {})
        if ev.get("event") == "result":
            final = ev["result"]
        elif passo.get("step_type") == "tool" and passo.get("state") == "DONE":
            p = passo.get("tool_info", {}).get("parameters", {})
            usos.append((passo.get("tool_name"), str(p.get("Path") or p.get("query") or p.get("Url") or p)[:300]))
    # Um juiz só pode ter lido os arquivos da pasta dele.
    fora = [u for u in usos if juiz and not (u[0] == "read_file" and Path(u[1]).resolve().is_relative_to(pasta.resolve()))]
    return {"nome": tarefa["nome"], "status": final.get("status", "SEM RESPOSTA"), "erro": final.get("error") or (None if final else r.stderr[-300:]),
            "resposta": final.get("structured_output") or final.get("response"), "ferramentas": usos, "fora_da_pasta": fora,
            "tokens": final.get("usage", {}).get("total_tokens"), "segundos": round(time.time() - inicio)}


def cota():
    r = subprocess.run(["agy", "usage"], stdin=subprocess.DEVNULL, capture_output=True, text=True, timeout=30)
    print((r.stdout or r.stderr).strip(), file=sys.stderr)


def main():
    if sys.argv[1:] == ["cota"]:
        return cota()
    if len(sys.argv) != 3 or sys.argv[1] != "rodar":
        raise SystemExit(__doc__)
    tarefas = json.loads(Path(sys.argv[2]).read_text())
    for t in tarefas:
        conferir(t)
    with ThreadPoolExecutor(4) as ex:
        saida = list(ex.map(rodar, tarefas))
    print(json.dumps(saida, ensure_ascii=False, indent=1))
    cota()
    if any(s["status"] != "SUCCESS" or s["fora_da_pasta"] for s in saida):
        sys.exit(1)


if __name__ == "__main__":
    main()
