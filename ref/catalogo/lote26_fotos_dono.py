"""Lote 26 (P12/P33): leituras das fotos de detalhe da moto do dono (21/12/2026) que viram fatos.
Só texto impresso na própria moto (etiqueta da caixa de fusíveis; tampa do radiador): nada de medida tirada de foto sem escala.
Idempotente. Uso: python3 ref/catalogo/lote26_fotos_dono.py"""
import json, pathlib
raiz = pathlib.Path(__file__).resolve().parents[2]
fp = raiz / "dados/fatos.json"
d = json.loads(fp.read_text(encoding="utf-8"))
ids = {f["id"] for f in d["fatos"]}
VAR = "NS200 FI ABS USD (UG2), moto do dono"
FOTO = "manuais/img/dono/caixa-fusiveis.jpg"
fus = [
    (1, 7.5, "painel de instrumentos, antes da ignição (\"ELE. CLUSTER (BEFORE IGN)\")"),
    (2, 15.0, "bomba de combustível, relé e bobina de ignição (\"FUEL PUMP RELAY + HT COIL\")"),
    (3, 15.0, "iluminação (\"LIGHTING\")"),
    (4, 15.0, "chave de corte do motor (\"KILL SWITCH\")"),
    (5, 7.5, "ECU do ABS e interface CAN (\"ABS ECU + CAN INTERFACE\")"),
    (6, 15.0, "ventoinha do radiador (\"RADIATOR FAN\")"),
]
novos = 0
for n, a, circ in fus:
    fid = f"eletrica.fusivel_f{n}"
    if fid in ids: continue
    d["fatos"].append({
        "id": fid, "nome": f"Caixa de fusíveis, F{n}: corrente nominal ({circ.split(' (')[0]})",
        "valor": a, "unidade": "A", "faixa": [a, a], "status": "oficial", "confianca": "alta", "metodo": "documento",
        "fonte": {"documento": FOTO, "local": f"etiqueta da caixa de fusíveis sob o banco, linha F{n}: {a:g} A, {circ}"},
        "variante": VAR,
        "nota": "Lido na foto do dono (21/12/2026) da etiqueta impressa na caixa de fusíveis; a foto está versionada, de ponta-cabeça corrigida. Fusível de lâmina; corrente nominal, não a de operação. Achado na P33/P12 (rodada das fotos de detalhe)."})
    novos += 1
for f in d["fatos"]:
    if f["id"] == "arrefecimento.tampa_pressao" and "UG2" not in f["nota"]:
        f["nota"] += " Conferida na tampa da NS200 FI ABS do dono (UG2): o texto impresso diz \"PRESSURISED SYSTEM 1.4 bar\" (21/12/2026, foto de detalhe não versionada); 1,4 bar é o valor arredondado de 137 kPa, então o valor da carburada vale também na UG2. O valor do fato não mudou."
fp.write_text(json.dumps(d, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
cp = raiz / "dados/catalogo/eletrica.json"
c = json.loads(cp.read_text(encoding="utf-8"))
lista = c["pecas"]
for f in (lista if isinstance(lista, list) else lista.values()):
    if isinstance(f, dict) and f.get("id") == "eletrica.chicote" and "F6" not in f["funcao"]:
        f["funcao"] += " Na UG2 (foto do dono): F1 7,5 A painel; F2 15 A bomba, relé e bobina; F3 15 A iluminação; F4 15 A chave de corte; F5 7,5 A ECU do ABS e CAN; F6 15 A ventoinha (fatos eletrica.fusivel_f1 a f6)."
cp.write_text(json.dumps(c, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
print("fatos novos:", novos)
