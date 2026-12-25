"""E013 · Embreagem multidisco em banho de óleo: capacidade de torque nova e no limite de desgaste.

T = z·μ·F·r_m, com z = 2·(discos de fricção) faces, F = (molas)·k·x e r_m o raio médio de pressão uniforme.
No limite, a pilha de discos fica mais fina e a mola mais curta: a compressão x cai e o torque cai junto.
Mesma conta em lab/src/modelos/embreagem.ts.
"""
from __future__ import annotations


def raio_medio(ri, ro):
    return (2.0 / 3.0) * (ro ** 3 - ri ** 3) / (ro ** 2 - ri ** 2)


def capacidade(e, x):
    F = e["molas"] * e["k"] * max(0.0, x)
    return 2 * e["discos"] * e["mu"] * F * raio_medio(e["ri"], e["ro"])


def resumo(e):
    aco = e["discos"] - 1
    perda_pilha = e["discos"] * (e["tf"] - e["tf_lim"]) + aco * (e["ta"] - e["ta_lim"])
    perda_mola = e["Lmola"] - e["Lmola_lim"]
    x_lim = e["x0"] - perda_pilha - perda_mola
    T_novo, T_lim = capacidade(e, e["x0"]), capacidade(e, x_lim)
    T_pede = e["T_motor"] * e["primaria"]
    return {
        "torqueNecessario": T_pede, "forcaMinima": T_pede / (2 * e["discos"] * e["mu"] * raio_medio(e["ri"], e["ro"])),
        "capacidadeNova": T_novo, "capacidadeLimite": T_lim,
        "margemNova": T_novo / T_pede, "margemLimite": T_lim / T_pede,
        "fracaoNoLimite": T_lim / T_novo, "perdaPilha": perda_pilha, "perdaMola": perda_mola, "xLimite": x_lim,
        "margemNovaNecessaria": T_novo / T_lim if T_lim > 0 else float("inf"),
    }
