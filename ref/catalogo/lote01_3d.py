"""Lote 1, passo 3: nível do 3D nas fichas do lote. As cotas de cada peça A ficam em lab/src/pecas/lote01.ts
(COTAS_LOTE01), mostradas na ficha; o teste lab/test/lote01.test.ts confere que fichas e geometria batem.
Uso: python3 ref/catalogo/lote01_3d.py (idempotente)."""
import json
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[2]
A = ["p18.7", "p18.9", "p18.5", "p18.10", "p18.14", "p36.7", "p36.6"]
# Peças principais sem 3D próprio, e por quê.
SEM = {
    "p08.5": "dentro do eixo primário L1", "p08.8": "dentro do eixo primário L1", "p08.9": "dentro do eixo primário L1",
    "p08.10": "dentro do eixo primário L1", "p08.16": "dentro do eixo secundário L1", "p08.18": "dentro do eixo secundário L1",
    "p08.20": "dentro do eixo secundário L1", "p08.22": "dentro do eixo secundário L1", "p08.23": "dentro do eixo secundário L1",
    "p08.25": "dentro do eixo secundário L1",
    "p16.1": "peça fundida de forma livre: fica para modelagem à mão no Blender (dono)",
    "p16.5": "pequena e escondida pela tampa; fica para quando a tampa tiver 3D",
    "p16.6": "haste fina dentro do eixo primário; fica para quando a tampa tiver 3D",
    "p36.3": "rolamento dentro do cubo da roda (L1 sem cubo detalhado)", "p36.4": "rolamento dentro do cubo da roda (L1 sem cubo detalhado)",
    "p18.8": "representado junto com o cubo G2 (p18.9): a prancha não deixa separar as duas formas",
    "p36.16": "é do freio traseiro: fica para o lote do freio traseiro",
}

arqs = {p: json.loads(p.read_text()) for p in (RAIZ / "dados" / "catalogo").glob("*.json")}
por_id = {f["id"]: f for a in arqs.values() for f in a["pecas"]}
for fid in A:
    por_id[fid]["modelo3d"] = {"nivel": "A", "detalhe": None, "origem": "lab/src/pecas/lote01.ts (lote 1)",
                               "nota": "aproximado: forma artística com medidas aproximadas; cotas e fontes na ficha"}
for fid, motivo in SEM.items():
    f = por_id[fid]
    f["pendencias"] = [p for p in f["pendencias"] if not p.startswith("3D:")] + [f"3D: {motivo}"]
for p, a in arqs.items():
    p.write_text(json.dumps(a, ensure_ascii=False, indent=1) + "\n")
print(len(A), "peças A;", len(SEM), "pendências de 3D")
