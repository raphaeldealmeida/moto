#!/usr/bin/env python3
"""P92 · Fichas do catálogo que têm foto (sem contar pranchas e manuais) e ainda não têm 3D detalhado.

Uso: python3 ref/catalogo/foto_sem_3d.py
A última coluna conta só as fotos de peça: os arquivos "99rpm-" são desenhos de conjunto da loja, não fotos.
"""
import json
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[2]


def main():
    linhas = []
    for arq in sorted((RAIZ / "dados/catalogo").glob("*.json")):
        d = json.loads(arq.read_text()); lista = d if isinstance(d, list) else next((v for v in d.values() if isinstance(v, list)), [])
        for x in lista:
            fotos = [f["arquivo"].split("/")[-1] for f in x.get("fotos", []) if f.get("tipo") not in ("catalogo", "manual")]
            if not fotos or (x.get("modelo3d") or {}).get("detalhado"):
                continue
            ug2 = [c["codigo"] for c in x.get("codigos", []) if "UG2" in c["variante"]]
            linhas.append((-sum(not f.startswith("99rpm") for f in fotos), x["id"], ",".join(ug2) or "sem código UG2", x["nome"]))
    for n, i, c, nome in sorted(linhas):
        print(f"{-n:2d} foto(s) | {i} | {c} | {nome}")
    print(f"{len(linhas)} fichas com foto e sem 3D detalhado")


if __name__ == "__main__":
    main()
