"""Lote 29 (P84): o resto das fichas com 3D, conferido nas pranchas. Idempotente; rodar depois do lote 28 e antes do lote27_malhas.py.

Onde o número da prancha aponta para outra peça, a ficha perde o 3D (não havia malha da peça certa) ou troca de malha (lote27_malhas.py).
"""
import json
from copy import deepcopy
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[2]
UG2, V = "manuais/bajaj-pulsar-ns200-ug2-fi-abs-parts-catalogue-2026-03.pdf", "Pulsar NS200 UG2 FI ABS (catálogo Bajaj, 27/03/2026)"
# ficha -> por que o 3D saiu
SEM = {
    "p37.16": "o contrapino é do pino do garfo do mestre, e ele não foi modelado; antes aparecia a trava do pino das pastilhas",
    "u35.16": "é a trava do pino do garfo do mestre, que não foi modelada; antes aparecia a trava do pino das pastilhas",
    "p10.6": "contrapino do tirante do câmbio, não modelado; antes aparecia a trava do pino das pastilhas",
    "p37.19": "na prancha 37 é uma presilha aberta, em C; antes aparecia a cinta que aperta a mangueira no mestre",
    "u4.3": "na prancha 4 da UG2 é uma placa curta e dobrada, separada das duas guias compridas do kit (item 2); não foi modelada",
    "u3.7": "na UG2 é uma placa curva presa por dois parafusos, diferente da placa da carburada (p04.7), que é a desenhada",
    "u3.8": "na UG2 são dois parafusos M6; o desenhado é o único M5 da carburada (p04.8)",
    "p36.21": "o espaçador II é o mais curto dos dois do lado do disco, e só o comprido (p36.20) foi desenhado",
}


def cod(codigo, local):
    return {"codigo": codigo, "variante": V, "status": "confirmado", "fonte": {"documento": UG2, "local": local}}


def aplica():
    arqs = {p: json.loads(p.read_text(encoding="utf-8")) for p in sorted((RAIZ / "dados/catalogo").glob("*.json"))}
    F = {x["id"]: x for d in arqs.values() for x in d["pecas"]}
    for i, motivo in SEM.items():
        F[i]["modelo3d"] = {"nivel": None, "detalhe": None, "origem": None, "nota": f"sem 3D ainda: {motivo}"}
    # Câmbio: o código da ficha do conjunto era o do eixo nu, e vice-versa
    for conj, velho, novo, nome, funcao in (
            ("cambio.eixo_entrada", "p08.1", "p08.2", "Eixo de entrada do câmbio (só o eixo)", "Recebe o torque da embreagem. A engrenagem da 1ª faz parte dele; as outras têm código próprio."),
            ("cambio.eixo_saida", "p08.12", "p08.13", "Eixo de saída do câmbio (só o eixo, com bujão)", "Recebe o torque das engrenagens movidas e leva ao pinhão. As engrenagens têm código próprio.")):
        if velho in F:
            a, b = F[conj], F[velho]
            for k in ("codigos", "catalogo", "catalogoUg2", "compra", "fotos"):
                va, vb = a.pop(k, None), b.pop(k, None)
                if vb is not None or k == "catalogo": a[k] = vb
                if va is not None or k == "catalogo": b[k] = va
            b.update(id=novo, nome=nome, funcao=funcao); F[novo] = b
            a["pendencias"] = [q for q in a["pendencias"] if not q.startswith("loja:")] + ["loja: o conjunto montado não foi buscado; a UG2 só lista as peças separadas"]
    F["u7.11"].update(nome="Eixo de saída (só o eixo, com bujão)", funcao="O eixo sem as engrenagens, que têm código próprio.")
    # Freio traseiro: o item 14 é o pino do garfo do mestre
    p = F["freio.t.pino"]
    if p["codigos"]:
        n = deepcopy(F["p37.16"]); n.update(id="p37.14", nome="Pino do garfo do cilindro mestre", funcao="Liga o garfo da haste do mestre ao pedal; o contrapino (p37.16) não o deixa sair.", codigos=p["codigos"], catalogo=p["catalogo"], pendencias=[])
        n["modelo3d"] = {"nivel": None, "detalhe": None, "origem": None}
        d = next(d for d in arqs.values() if F["p37.16"] in d["pecas"]); d["pecas"].insert(d["pecas"].index(F["p37.16"]), n); F["p37.14"] = n
        p.update(codigos=[], catalogo={"prancha": 37, "item": None, "quantidade": None}, nome="Pino das pastilhas com travas")
        p["pendencias"] = p["pendencias"] + ["o pino das pastilhas não tem número próprio nas pranchas; vem na pinça"]
    F["u35.14"].update(nome="Pino do garfo do cilindro mestre", funcao="Liga o garfo da haste do mestre ao pedal.")
    F["u35.16"].update(nome="Trava do pino do garfo", funcao="Não deixa sair o pino que liga o mestre ao pedal.")
    F["p37.16"].update(funcao="Trava o pino do garfo do cilindro mestre (p37.14).")
    F["p37.19"].update(nome="Presilha da mangueira do reservatório")
    # Itens da UG2 que estavam presos à primeira prancha em que o código aparece
    def ug2(i, codigo, prancha, item, qt, nome):
        x = F[i]; local = f"prancha {prancha} ({nome[0]}) do catálogo UG2, item {item}: {nome[1]}"; x["catalogoUg2"] = {"prancha": prancha, "item": item, "quantidade": qt}
        c = next((c for c in x["codigos"] if c["codigo"] == codigo and c["fonte"]["documento"] == UG2), None)
        if c: c["fonte"]["local"] = local
        else: x["codigos"].append(cod(codigo, local))
    D, T = "Front Disc Brake", "Rear Disc Brake System"
    ug2("freio.d.sangrador", "DE151046", "33", "2", 1, (D, "SCREW - BLEEDER :- KBX")); ug2("p35.3", "DE151047", "33", "3", 1, (D, "CAP - BLEEDER :- KBX"))
    ug2("freio.t.sangrador", "DE151046", "35", "10", 1, (T, "SCREW - BLEEDER :- KBX")); ug2("p37.9", "DE151047", "35", "9", 1, (T, "CAP - BLEEDER :- KBX"))
    ug2("freio.t.banjo", "DK151069", "35", "4", 2, (T, "BOLT -M10X1XL 19XCL 8.8XBRIGHT")); ug2("freio.d.banjo", "DK151069", "32", "11", 4, ("Front Master Cylinder", "BOLT -M10X1XL 19XCL 8.8XBRIGHT"))
    # Nomes e funções
    F["roda.t.eixo"].update(nome="Eixo da roda traseira")
    F["p36.15"].update(funcao="Espaçador do eixo do lado da coroa (esquerdo)."); F["p36.20"].update(funcao="Espaçador do eixo do lado do disco (direito), o mais comprido dos dois."); F["p36.21"].update(funcao="Espaçador do eixo do lado do disco (direito), o mais curto dos dois.")
    F["u4.3"].update(nome="Placa-guia da corrente do comando (lado frouxo)", funcao="Placa curta e dobrada, separada das duas guias compridas do kit 36JL0001; onde ela fica no motor não foi confirmado.")
    F["u3.7"].update(funcao="Trava os dois eixos dos balancins no lugar; é presa por dois parafusos."); F["u3.8"].update(funcao="São dois: prendem a placa que trava os eixos dos balancins.")
    F["p08.21"].update(funcao="Calço entre a 3ª e a 4ª movidas."); F["p08.15"].update(funcao="Calço da 2ª movida, junto do anel elástico da ponta.")
    F["p08.19"].update(nome="Arruela estriada (eixo de saída)", funcao="São duas, cada uma ao lado de um anel elástico: na 3ª e na 4ª movidas.")
    F["u12.14"].update(nome="Parafuso da tampa da bomba d'água (M6 × 22)", funcao="São cinco: prendem a tampa da bomba d'água.")
    F["p13.14"].update(nome="Parafuso sextavado M6 × 20", funcao="Na carburada prende a tampa da bomba d'água (5); na UG2, a tampa do termostato (2) e o tensor (2).")
    F["u41.7"].update(nome="Placa que prende a bomba de combustível", funcao="Aperta a bomba contra o fundo do tanque."); F["u41.8"].update(nome="Parafuso Allen da bomba de combustível (M6)", funcao="São seis: prendem a bomba e a placa ao tanque.")
    F["freio.t.reservatorio"].update(nome="Reservatório do freio traseiro"); p.update(funcao="Segura as duas pastilhas na pinça; as travas não o deixam sair.")
    F["p04.10"].update(funcao="Mola, prato, assento da mola e retentor, para cada válvula.")
    # Comando: a moldura do item 1 inclui os dois rolamentos
    F["u4.1"]["modelo3d"]["detalhado"]["partes"] = ["eixo_comando", "ressalto_adm", "ressalto_esc", "rolamento_menor", "rolamento_maior"]
    for q, d in arqs.items():
        novo = json.dumps(d, ensure_ascii=False, indent=1) + "\n"
        if novo != q.read_text(encoding="utf-8"): q.write_text(novo, encoding="utf-8"); print("mudou", q.name)


if __name__ == "__main__":
    aplica()
