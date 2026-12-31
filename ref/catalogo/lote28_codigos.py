"""Lote 28 (P83): correções vistas nas pranchas (UG2 primeiro; a da carburada para o que é só dela).

Uso: python3 ref/catalogo/lote28_codigos.py  (idempotente). Depois: lote27_malhas.py e GERAR=1, como está nele.
Prancha 14 da UG2 e 15 da carburada: a mangueira comprida (24 / 33) vai do gargalo ao bico de baixo do reservatório; a curta (25 / 34) sai do bico de cima.
Prancha 33 da UG2 e 35 da carburada; 35 da UG2 e 37 da carburada: o kit menor é só vedação; o pistão está no maior.
"""
import json
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[2]
UG2, V = "manuais/bajaj-pulsar-ns200-ug2-fi-abs-parts-catalogue-2026-03.pdf", "Pulsar NS200 UG2 FI ABS (catálogo Bajaj, 27/03/2026)"


def aplica():
    arqs = {p: json.loads(p.read_text(encoding="utf-8")) for p in sorted((RAIZ / "dados/catalogo").glob("*.json"))}
    F = {x["id"]: x for d in arqs.values() for x in d["pecas"]}
    # Mangueiras do reservatório: os códigos estavam trocados
    if "p15.24" in F:
        a, b = F["arref.mangueira_reservatorio"], F["p15.24"]
        a["codigos"], b["codigos"] = b["codigos"], a["codigos"]; a["catalogo"], b["catalogo"] = b["catalogo"], a["catalogo"]
        a["pendencias"] = [q for q in a["pendencias"] if "JL601227" not in q]
        b.update(id="p15.25", nome="Mangueira de respiro do reservatório", funcao="Sai do bico de cima do reservatório e deixa entrar e sair o ar; não liga ao radiador.")
    F["u14.34"].update(funcao="Sai do bico de cima do reservatório: por ela passa o ar e escorre o que sobrar.")
    # Kits das pinças: o menor não tem pistão
    def move(de, para, codigos, ug2):
        vai = [c for c in F[de]["codigos"] if c["codigo"] in codigos]
        if vai:
            F[de]["codigos"] = [c for c in F[de]["codigos"] if c["codigo"] not in codigos]; F[para]["codigos"] += vai
            if (F[de].get("catalogoUg2") or {}).get("item") == ug2["item"]: F[de].pop("catalogoUg2")
            F[para]["catalogoUg2"] = ug2
    move("freio.d.pistoes", "p35.7", {"YJL04004", "JL131831"}, {"prancha": "33", "item": "6", "quantidade": 1})
    move("freio.t.pistao", "p37.12", {"YJL04006", "36DH4177", "36DH4176"}, {"prancha": "35", "item": "12", "quantidade": 1})
    F["p35.7"]["funcao"] = "Só vedação, sem pistão: anéis e guarda-pós dos pistões, coifa e luva dos pinos e capa do sangrador."
    F["p35.5"].update(funcao="A tabela da prancha diz mola e repete o código da braçadeira do mestre; o desenho mostra a luva de borracha do pino (insulator). O código deve ser erro do catálogo.")
    # Injeção: o item 3 é a mangueira inteira, com o engate e o copo do injetor
    u, m = F["u18.3"], F["injecao.mangueira_combustivel"]
    u.update(nome="Mangueira de combustível com conector rápido", funcao="Leva a gasolina da bomba ao injetor. A tabela da Bajaj chama de capa do injetor, mas o desenho mostra a mangueira inteira, com o engate rápido e o copo que cobre o injetor.")
    if not any(c["codigo"] == "JL611001" for c in m["codigos"]): m["codigos"].append(json.loads(json.dumps(u["codigos"][0])))
    F["u18.4"].update(nome="Parafuso de fixação (motor de passo, copo do injetor e suporte do cabo)", funcao="São cinco: dois no motor de passo, um no copo do injetor e dois no suporte do cabo do acelerador.")
    F["u18.7"].update(nome="Parafuso do sensor TMAP", funcao="Prende o sensor TMAP ao corpo de borboleta.")
    F["u18.12"].update(nome="Parafuso do TPS (M4x13)", funcao="São dois: prendem o sensor de posição da borboleta.")
    # Tensor: o item 13 fecha o furo de trás, com o anel O (item 10)
    F["p05.13"].update(nome="Tampa do tensor (parafuso flangeado especial)", funcao="Fecha o furo de trás do tensor, com o anel O; é por ele que entra a chave que recolhe a haste.")
    # Abraçadeiras
    F["u14.8"].update(nome="Abraçadeira da mangueira quente, no termostato", funcao="Prende a mangueira quente do lado do termostato.")
    F["u14.12"].update(funcao="São duas, no tubo em T: uma na mangueira que vem do radiador e outra na da derivação.")
    F["p19.2"].update(nome="Abraçadeira da luva, do lado do motor", funcao="No desenho da prancha, aperta a luva de borracha do lado do motor; a tabela chama de abraçadeira do duto do carburador.")
    F["p19.4"].update(nome="Abraçadeira da luva, do lado do carburador")
    F["u9.1"].update(nome="Alavanca de câmbio"); F["u9.7"].update(nome="Mecanismo do pedal de câmbio completo (alavanca, borracha, tirante e braço)")
    F["p23.9"].update(nome="Corpo da embreagem de partida", funcao="Anel parafusado no rotor: é a pista de fora da embreagem de partida. As travas são outra peça na UG2 (u21.11).")
    for p, d in arqs.items():
        novo = json.dumps(d, ensure_ascii=False, indent=1) + "\n"
        if novo != p.read_text(encoding="utf-8"): p.write_text(novo, encoding="utf-8"); print("mudou", p.name)


if __name__ == "__main__":
    aplica()
