#!/usr/bin/env python3
"""Juiz de peça ou de texto no Gemini, pela chave do Google AI Studio. Uso: gemini.py pedido.json [--aceito-custo]

A chave só é gratuita se o projeto dela estiver sem cobrança (painel: "Free tier"). Em "Tier 1" cada chamada é paga.
No plano gratuito são 20 pedidos por dia por modelo, e a repetição depois de um erro 503 também pode contar.
Sem GEMINI_GRATIS=1 no arquivo de chaves, o script só roda com --aceito-custo, que depende do sim do dono.

O pedido é o mesmo do agy.py: [{"nome", "tipo": "juiz", "texto", "arquivos": {"A.png": "caminho"}, "esquema": {...}}]
O modelo só recebe o texto e as imagens da lista: não tem ferramenta, nem pasta, nem disco.
A chave (GEMINI_API_KEY) fica em ~/.config/moto-juizes.env, fora do repositório.
"""
import base64
import json
import mimetypes
import sys
import time
import urllib.error
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from agy import conferir

URL = "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions"
MODELO = "gemini-helium"


def chave(aceito_custo):
    arquivo = Path.home() / ".config/moto-juizes.env"
    linhas = arquivo.read_text().splitlines() if arquivo.exists() else []
    valores = dict(linha.split("=", 1) for linha in linhas if "=" in linha)
    if not valores.get("GEMINI_API_KEY"):
        raise SystemExit(f"falta GEMINI_API_KEY em {arquivo}")
    if valores.get("GEMINI_GRATIS") != "1" and not aceito_custo:
        raise SystemExit("esta chave pode cobrar por chamada: veja o cabeçalho de gemini.py")
    return valores["GEMINI_API_KEY"].strip()


def julgar(tarefa, segredo):
    partes = [{"type": "text", "text": tarefa["texto"]}]
    for nome, origem in tarefa.get("arquivos", {}).items():
        dados = base64.b64encode(Path(origem).expanduser().read_bytes()).decode()
        partes += [{"type": "text", "text": f"{nome}:"},
                   {"type": "image_url", "image_url": {"url": f"data:{mimetypes.guess_type(nome)[0]};base64,{dados}"}}]
    corpo = {"model": tarefa.get("modelo", MODELO), "reasoning_effort": tarefa.get("esforco", "medium"),
             "messages": [{"role": "user", "content": partes}]}
    if tarefa.get("esquema"):
        corpo["response_format"] = {"type": "json_schema", "json_schema": {"name": "voto", "schema": tarefa["esquema"]}}
    pedido = urllib.request.Request(URL, json.dumps(corpo).encode(), {"Authorization": f"Bearer {segredo}", "Content-Type": "application/json"})
    inicio, erro, resposta, tokens = time.time(), None, None, None
    for tentativa in (1, 2):
        try:
            with urllib.request.urlopen(pedido, timeout=tarefa.get("limite", 240)) as r:
                j = json.load(r)
            erro, tokens = None, j.get("usage", {}).get("total_tokens")
            resposta = j["choices"][0]["message"].get("content")
            if tarefa.get("esquema"):
                resposta = json.loads(resposta)
            break
        except urllib.error.HTTPError as e:
            texto = e.read().decode(errors="replace")
            if e.code == 429 and "per day" in texto:
                erro = "cota do dia acabou (20 pedidos por modelo no plano gratuito); volta à meia-noite do Pacífico"
                break
            erro = f"{e.code} {texto[:300]}"
            if e.code not in (429, 500, 503) or tentativa == 2:
                break
            time.sleep(30)
        except (OSError, ValueError, KeyError, TypeError) as e:
            erro = f"{type(e).__name__}: {e}"[:300]
            break
    return {"nome": tarefa["nome"], "status": "SUCCESS" if resposta and not erro else "ERROR", "erro": erro,
            "resposta": resposta, "tokens": tokens, "segundos": round(time.time() - inicio)}


def main():
    opcoes = [a for a in sys.argv[1:] if a.startswith("--")]
    caminhos = [a for a in sys.argv[1:] if not a.startswith("--")]
    if len(caminhos) != 1 or set(opcoes) - {"--aceito-custo"}:
        raise SystemExit(__doc__)
    tarefas = json.loads(Path(caminhos[0]).read_text())
    for t in tarefas:
        conferir(t)
        if t["tipo"] != "juiz":
            raise SystemExit("gemini.py só julga; para busca, veja o SKILL.md")
    segredo = chave(bool(opcoes))
    with ThreadPoolExecutor(2) as ex:
        saida = list(ex.map(lambda t: julgar(t, segredo), tarefas))
    print(json.dumps(saida, ensure_ascii=False, indent=1))
    sys.exit(any(s["status"] != "SUCCESS" for s in saida))


if __name__ == "__main__":
    main()
