"""Gera dados/casos/e001-carga.json: entradas e saídas da referência Python.

O TypeScript precisa reproduzir cada saída dentro da margem de docs/margens.md.
O CI roda este script e falha se o arquivo versionado não bater com o gerado.
Uso: python3 ref/gerar_casos.py
"""
from __future__ import annotations

import itertools
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from base import RAIZ, corpos_e001, fatos  # noqa: E402
from modelos.carga import carga  # noqa: E402


def casos() -> list[dict]:
    f = fatos()
    g = f["const.g"]["valor"]
    L = f["moto.entre_eixos"]["valor"]
    nominal = corpos_e001(f)
    saida = []
    # Nominal com piloto, numa varredura de acelerações (freada forte a aceleração forte).
    for ax in (-9.0, -6.5, -3.0, 0.0, 1.5, 4.0):
        saida.append({"nome": f"nominal ax={ax}", "entrada": {"g": g, "L": L, "corpos": nominal, "ax": ax}})
    # Moto sozinha.
    saida.append({"nome": "sem piloto ax=-5", "entrada": {"g": g, "L": L, "corpos": nominal[:1], "ax": -5.0}})
    # Extremos das faixas de h da moto e massa do piloto, e entre-eixos nas pontas.
    hs = f["moto.altura_cg"]["faixa"]
    ms = f["piloto.massa"]["faixa"]
    Ls = f["moto.entre_eixos"]["faixa"]
    for h, mp, Lx in itertools.product(hs, ms, Ls):
        corpos = [dict(nominal[0], h=h), dict(nominal[1], massa=mp)]
        saida.append({"nome": f"extremos h={h} piloto={mp} L={Lx}",
                      "entrada": {"g": g, "L": Lx, "corpos": corpos, "ax": -7.0}})
    for c in saida:
        e = c["entrada"]
        c["saida"] = carga(e["g"], e["L"], e["corpos"], e["ax"])
    return saida


def _salvar(nome: str, lista: list) -> None:
    destino = RAIZ / "dados" / "casos" / nome
    destino.parent.mkdir(parents=True, exist_ok=True)
    texto = json.dumps({"$comentario": "Gerado por ref/gerar_casos.py. Não editar à mão.", "casos": lista},
                       ensure_ascii=False, indent=1, allow_nan=False) + "\n"
    destino.write_text(texto, encoding="utf-8")
    print(f"{destino.relative_to(RAIZ)}: {len(lista)} casos")


def main() -> None:
    from casos_novos import TODOS
    _salvar("e001-carga.json", casos())
    for nome, gerar in TODOS:
        _salvar(nome, gerar())


if __name__ == "__main__":
    main()
