"""Lote 14 da F8: códigos do catálogo de peças da NS200 2025 BS6 da BikeAparts (revisão 01-APR-2025, variante "LED | Single/Dual Channal ABS"),
lido em 21/12/2026 a pedido do dono: https://bikeaparts.com/catalog/?series=ns&model=ns200&year=2025&emission=bs6 (carrega por JavaScript; cada
prancha foi aberta e a tabela copiada). É a moto mais próxima da Dominar NS200 BR (injeção, garfo invertido, painel Bluetooth, ABS de 1 ou 2
canais). Lidas as pranchas 14, 18, 19, 20, 27, 33 a 38, 40, 41, 44, 46, 48 e 54 (numeração DELES, diferente da do catálogo local).
Entra como código a mais em cada ficha que já existe, variante "NS200 2025 BS6 ...", "a confirmar", com a prancha e o item de lá.
Não é cota (a BikeAparts dá preço em rupias, que não entra no projeto) e não é confirmação da Bajaj: é o catálogo de um revendedor.

Uso: python3 ref/catalogo/lote14_bikeaparts.py  (idempotente).
"""
import json
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[2]
DOC = "https://bikeaparts.com/catalog/?series=ns&model=ns200&year=2025&emission=bs6"
VAR = "Pulsar NS200 2025 BS6 (LED, ABS de 1 ou 2 canais), catálogo BikeAparts rev. 01-APR-2025"

# ficha: [(código, prancha deles, item, descrição e observação)]
L = {
    "abs.unidade": [("JR131984", 41, "1", "ABS Unit Wet, Twin Channel ABS (2 canais)"), ("JL131974", 40, "1", "Unit ABS Wet, Single Channel ABS (1 canal)")],
    "freio.d.mangueira_mestre_abs": [("36JL0242", 41, "2", "Hose Front M Cylinder To ABS Unit (2 canais)"), ("36JL0199", 40, "2", "Hose Kit Fr Master Cyl To ABS (1 canal)")],
    "freio.d.mangueira_abs_pinca": [("36JL0243", 41, "3", "Hose ABS Unit To Front Caliper (2 canais)"), ("36JR0096", 40, "3", "Hose Kit Fr Cali. To ABS Hose (1 canal)")],
    "freio.t.mangueira_mestre_abs": [("36JL0244", 41, "10", "Hose Rear M Cylinder To ABS Unit (2 canais)")],
    "freio.t.mangueira_abs_pinca": [("36JL0245", 41, "11", "Hose ABS Unit To Rear Caliper (2 canais)")],
    "abs.sensor_d": [("JR403608", 33, "13", "Sensor Speed Wheel, For Twin Channel ABS"), ("DK201164", 33, "13", "Sensor Speed Wheel (1 canal)")],
    "abs.sensor_t": [("JR403608", 36, "1", "Sensor Speed Wheel, Twin Channel ABS"), ("DK201164", 36, "1", "Sensor Speed Wheel (1 canal)")],
    "abs.fonica_d": [("JR131041", 33, "8", "Sensor Disc Front, Usd Fork"), ("JU131801", 33, "8", "Sensor Disc Front (garfo convencional)")],
    "abs.fonica_t": [("JU131802", 36, "20", "Sensor Disc Rear")],
    "freio.d.pinca": [("JL131960", 35, "1", "Caliper Assy Brake Front, Usd Fork Twin Channel"), ("DT131905", 35, "1", "Caliper Assy Brake Front, Single Channel")],
    "freio.d.cilindro_mestre": [("JL131994", 34, "8", "Master Cylinder With Lever")],
    "freio.d.manete": [("JG161010", 34, "1", "Lever Front Brake")],
    "freio.d.disco": [("JR131026", 33, "7A", "Disc 300 Mm, Usd Fork"), ("DT131802", 33, "7", "Disc 300 Mm (garfo convencional)")],
    "freio.d.pistoes": [("JL131830", 35, "7", "Major Kit"), ("JL131831", 35, "6", "Minor Kit")],
    "freio.t.cilindro_mestre": [("JL131990", 37, "3", "Master Cylinder Assembly")],
    "freio.t.pinca": [("JR131883", 38, "1", "Caliper Assembly Rear")],
    "freio.t.disco": [("DK151097", 36, "18", "Disc Rear Dia 230 mm, Usd Fork"), ("JL131930", 36, "18", "Disc Rear Dia 230 mm (garfo convencional)")],
    "freio.t.pastilha_pistao": [("36DH4174", 38, "2", "Disc Pad Set Rear Caliper")],
    "freio.t.pistao": [("36DH4175", 38, "3", "Major Kit Rear Caliper"), ("36DH4177", 38, "4", "Kit Minor Rear Caliper"), ("36DH4176", 38, "5", "Kit Piston Seal Rear Caliper")],
    "freio.t.reservatorio": [("36JL0260", 37, "5", "Reservoir With Cap & Diaphragm")],
    "injecao.corpo_borboleta": [("JL611205", 18, "1", "Assembly Throttle Body")],
    "injecao.injetor": [("JG611007", 18, "2", "Fuel Injector")],
    "injecao.motor_passo": [("JG611206", 18, "5", "Stepper Motor (IACV)")],
    "injecao.tps": [("DT351803", 18, "8", "Sensor Throttle Position")],
    "injecao.tmap": [("JG351805", 18, "6", "Sensor TMAP")],
    "injecao.caixa_filtro_ar": [("DT581064", 19, "1", "Assembly Air Filter")],
    "injecao.bomba": [("AA201375", 46, "8", "Pump Fuel (bomba de combustível)")],
    "injecao.tela_bomba": [("YAU02001", 46, "18", "Strainer Fuel Pump")],
    "injecao.ecu": [("JL351478", 54, "27", "ECU")],
    "injecao.canister": [("TA171609", 20, "12", "Canister")],
    "injecao.valvula_purga": [("JU171606", 20, "1", "Valve Purge")],
    "injecao.boia": [("JL402602", 46, "2", "Fuel Level Sensor")],
    "quadro.tanque": [("JL171111", 46, "1", "Tank Assembly Fuel")],
    "garfo.tubos": [("JL121032", 44, "1", "Fork Front (garfo invertido, USD)")],
    "eletrica.painel": [("JL402425", 48, "1", "Instrument Cluster (BT), For Usd Fork Version"), ("JL402423", 48, "1", "Instrument Cluster (BT)")],
    "eletrica.chicote": [("JL380603", 54, "1", "Harness Wiring Twin Channel ABS, For Usd Fork"), ("JL380611", 54, "1", "Harness Wiring Single Channel ABS")],
    "eletrica.regulador": [("PD402006", 54, "39", "Regulator")],
    "eletrica.bateria": [("36JU0015", 54, "38", "Kit Battery 12V 8Ah")],
    "eletrica.rele_partida": [("DH201124", 54, "13", "Relay Starter")],
    "arref.ventoinha": [("JP601235", 14, "21", "Fan Radiator")],
    "arref.radiador": [("JL601234", 14, "16", "Radiator Core")],
    "p28.1": [("JF122134", 27, "1", "Shock Absorber Mono")],
    "quadro.balanca": [("DT122029", 27, "3", "Assembly Swing Arm Comp")],
    "roda.d.eixo": [("JL131034", 33, "1", "Axle, Usd Fork"), ("JL131001", 33, "1", "Axle (garfo convencional)")],
    "roda.d": [("56JR9A1Y", 33, "4", "Front Wheel Slate Gray, Usd Fork"), ("56JL2Z1Y", 33, "4", "Front Wheel Slate Gray")],
}


def main():
    arqs = {fn.stem: json.loads(fn.read_text()) for fn in (RAIZ / "dados" / "catalogo").glob("*.json")}
    onde = {f["id"]: f for a in arqs.values() for f in a["pecas"]}
    n = 0
    for fid, cods in L.items():
        f = onde[fid]
        for cod, pr, it, desc in cods:
            if any(c["codigo"] == cod and c["variante"] == VAR for c in f["codigos"]):
                continue
            f["codigos"].append({"codigo": cod, "variante": VAR, "status": "a confirmar",
                                 "fonte": {"documento": DOC, "local": f"prancha {pr} do catálogo da BikeAparts, item {it}: {desc}"}})
            n += 1
    for nome, a in arqs.items():
        (RAIZ / "dados" / "catalogo" / f"{nome}.json").write_text(json.dumps(a, ensure_ascii=False, indent=1) + "\n")
    print(n, "códigos novos")


if __name__ == "__main__":
    main()
