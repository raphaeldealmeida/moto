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
    for nome, a in arqs.items():
        (RAIZ / "dados" / "catalogo" / f"{nome}.json").write_text(json.dumps(a, ensure_ascii=False, indent=1) + "\n")
    print(n, "códigos novos")


if __name__ == "__main__":
    main()
