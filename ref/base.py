"""Leitura da base única de fatos (dados/fatos.json)."""
from __future__ import annotations

import json
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent


def fatos() -> dict[str, dict]:
    dados = json.loads((RAIZ / "dados" / "fatos.json").read_text(encoding="utf-8"))
    return {f["id"]: f for f in dados["fatos"]}


def valor(id_: str) -> float:
    return fatos()[id_]["valor"]


def corpos_e001(f: dict[str, dict]) -> list[dict]:
    """Moto e piloto como dois corpos, com os valores nominais dos fatos."""
    L = f["moto.entre_eixos"]["valor"]
    return [
        {"massa": f["moto.massa_ordem_de_marcha"]["valor"],
         "x": f["moto.fracao_massa_dianteira"]["valor"] * L,
         "h": f["moto.altura_cg"]["valor"]},
        {"massa": f["piloto.massa"]["valor"], "x": f["piloto.x_cg"]["valor"], "h": f["piloto.altura_cg"]["valor"]},
    ]
