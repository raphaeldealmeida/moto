"""Lote 14 da F8: códigos da versão Euro IV com injeção e ABS, lidos no catálogo de peças "Spare Parts Catalogue Pulsar 200 NS, Euro III / IV,
rev. jan/2019" (https://bajaj.by/wp-content/uploads/2019/08/Pulsar-NS_200.pdf, 90 páginas, texto pesquisável), aberto a pedido do dono em 21/12/2026.
Esse catálogo traz o que o catálogo local (BS IV carburada) não tem: unidade ABS, cubos e pinças com ABS, corpo de borboleta, injetor, ECU.
Cópia local em manuais/ (origem: https://bajaj.by/wp-content/uploads/2019/08/Pulsar-NS_200.pdf). Cada código entra na ficha que já existe, com a variante "Euro IV (FI, ABS)", status "a confirmar" e a prancha DAQUELE catálogo (a numeração
dele é outra: 18 corpo de borboleta, 19 filtro de ar, 33 cubo dianteiro ABS, 34 mestre dianteiro, 35 pinça dianteira, 36 ABS, 38 cubo traseiro ABS,
39 freio traseiro, 45 bomba de combustível, 55 elétrica). Não é cota: o catálogo não traz medidas das peças.

Uso: python3 ref/catalogo/lote14_euro4.py  (idempotente).
"""
import json
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[2]
DOC = "manuais/bajaj-pulsar-ns200-euro3-4-parts-catalogue-2019.pdf"
VAR = "Pulsar 200 NS Euro IV (FI, ABS), catálogo bajaj.by jan/2019"

# (ficha, arquivo, [(código, prancha, item, descrição)])
L = [
    ("freio.t.pinca", "freio_t", [("DT131826", 39, "1", "Assembly Caliper, EURO IV")]),
    ("freio.t.cilindro_mestre", "freio_t", [("DT131866", 39, "2", "Assembly Master Cyl. Rear, EURO IV")]),
    ("freio.t.pistao", "freio_t", [("YJL04005", 39, "11", "Major Kit Caliper Assly Rear, EURO IV"), ("YJL04006", 39, "12", "Minor Kit Caliper Assly Rear, EURO IV")]),
    ("freio.d.pinca", "freio_d", [("DT131853", 35, "1", "Caliper Assy Brake Front, EURO IV")]),
    ("freio.d.pistoes", "freio_d", [("YJL04004", 35, "6", "Minor Kit-Caliper, EURO IV")]),
    ("freio.d.cilindro_mestre", "freio_d", [("JF131816", 34, "8", "Master Cylinder with lever, EURO IV")]),
    ("freio.d.mangueira_mestre_abs", "freio_d", [("36JL0141", 34, "11", "Hose Master Cyl to ABS")]),
    ("freio.d.disco", "freio_d", [("DT131802", 33, "5", "Disc Front, EURO IV")]),
    ("abs.unidade", "freio_d", [("JL131929", 36, "1", "Unit ABS Wet - K16A")]),
    ("abs.sensor_d", "freio_d", [("DT402404", 33, "8", "Wheel Speed Sensor (ABS), dianteiro e traseiro")]),
    ("abs.fonica_d", "freio_d", [("JU131801", 33, "9", "Sensor Disc Front, ABS")]),
    ("abs.sensor_t", "freio_t", [("DT402404", 38, "22", "Wheel Speed Sensor (ABS), dianteiro e traseiro")]),
    ("abs.fonica_t", "freio_t", [("JU131802", 38, "23", "Sensor Disc Rear, ABS")]),
    ("injecao.corpo_borboleta", "injecao", [("DT611210", 18, "1", "Throttle Body, EURO IV")]),
    ("injecao.injetor", "injecao", [("JG611007", 18, "5", "Fuel Injector")]),
    ("injecao.motor_passo", "injecao", [("JG611206", 18, "6", "Motor Stepper")]),
    ("injecao.caixa_filtro_ar", "injecao", [("JL581098", 19, "1", "Air Filter Assly, EURO IV")]),
    ("injecao.bomba", "injecao", [("JL171856", 45, "1", "Fuel Pump Assly")]),
    ("injecao.ecu", "injecao", [("JF351404", 55, "7", "EPM44 MTB Series For Prodn, Non Flashed (ECU)")]),
]


# Folha de emendas (Amendment Sheet) do catálogo de dezembro de 2019 (motosqro.com): código antigo → novo, com data
DOC2 = "manuais/bajaj-pulsar-ns200-euro3-4-parts-catalogue-2019-12-motosqro.pdf"
VAR2 = "Pulsar 200 NS Euro III/IV, folha de emendas do catálogo (rev. dez/2019)"
L2 = [
    ("embreagem.cesta", "transmissao", [("DT551409", "Clutch Assy Comp, substitui o DT551400 desde jul/2017 (IB-288)")]),
    ("embreagem.discos", "transmissao", [("36DT0084", "Kit Friction Plate, substitui JG551448 e JG551455 em 28.11.18")]),
    ("trans.primaria_motora", "transmissao", [("36DT0055", "Kit Cl Housing & Primary Gear, substitui o 36DT0033 desde jul/2017 (IB-288)")]),
    ("injecao.ecu", "injecao", [("JL351411", "código anterior da ECU EPM44 MTB, substituído pelo JF351404 em 15.12.17")]),
    ("arref.ventoinha", "arrefecimento", [("JP601235", "Fan Radiator, adicionado em 22.08.19 (Ref. Cir. IB-371)")]),
    ("oleo.interruptor", "lubrificacao", [("JL402219", "Pigtail Oil Pressure Switch, adicionado em 13.09.19")]),
    ("p04.6", "motor", [("JL511114", "Shaft Rocker Arm, adicionado em 14.10.19")]),
    ("p05.1", "motor", [("JL511241", "Camshaft Assembly, substitui o JF511228 em 27.11.17 (Ref. Cir. IB:303)")]),
    ("p29.2", "quadro", [("52DT0501", "Step Assly Main RH Slate Grey, atualização de 13.3.18")]),
    ("p29.14", "quadro", [("52DT0503", "Step Assly Main LH Slate Grey, atualização de 13.3.18")]),
    ("abs.unidade", "freio_d", [("JL131926", "Unit ABS Wet K16A: código anterior, substituído pelo JL131929 em 29.01.19")]),
]


def main():
    arqs = {fn.stem: json.loads(fn.read_text()) for fn in (RAIZ / "dados" / "catalogo").glob("*.json")}
    n = 0
    for fid, arq, cods in L:
        f = next(x for x in arqs[arq]["pecas"] if x["id"] == fid)
        for cod, pr, it, desc in cods:
            if any(c["codigo"] == cod and c["variante"] == VAR for c in f["codigos"]):
                continue
            f["codigos"].append({"codigo": cod, "variante": VAR, "status": "a confirmar",
                                 "fonte": {"documento": DOC, "local": f"prancha {pr} desse catálogo, item {it}: {desc}"}})
            n += 1
    for fid, arq, cods in L2:
        f = next(x for x in arqs[arq]["pecas"] if x["id"] == fid)
        for cod, desc in cods:
            if any(c["codigo"] == cod and c["variante"] == VAR2 for c in f["codigos"]):
                continue
            f["codigos"].append({"codigo": cod, "variante": VAR2, "status": "a confirmar",
                                 "fonte": {"documento": DOC2, "local": f"Amendment Sheet (páginas 133 e 134 do catálogo): {desc}"}})
            n += 1
    for nome, a in arqs.items():
        (RAIZ / "dados" / "catalogo" / f"{nome}.json").write_text(json.dumps(a, ensure_ascii=False, indent=1) + "\n")
    print(n, "códigos novos")


if __name__ == "__main__":
    main()
