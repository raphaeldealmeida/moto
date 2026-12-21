"""Lote 12 da F8 (tanque, tampas, banco e lanternas): transcrição das pranchas 42 (tanque), 43 (tampas do tanque e laterais), 44 (tampas
do banco, NS), 53 (indicadores/piscas) e 54 (lanterna traseira e placa, NS) do catálogo de peças da Bajaj
(manuais/bajaj-pulsar-ns200-parts-manual.pdf, Pulsar 200 NS/AS BS IV).

As imagens foram extraídas do PDF em 1400 × 990 (a prancha N está na página N + 15 daí em diante). ATENÇÃO: o tanque da prancha 42 é o da
carburada (torneira de combustível, tubo ao carburador, sem módulo de bomba); a Dominar BR é injetada, com a bomba dentro do tanque.

Uso: python3 ref/catalogo/lote12.py  (idempotente). Mesmas regras dos lotes anteriores.
"""
import json
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[2]
CAT = "manuais/bajaj-pulsar-ns200-parts-manual.pdf"
VAR = "Pulsar 200 NS/AS BS IV (carburada)"
IMG = {42: "p42-tanque.jpg", 43: "p43-tampas-tanque-laterais.jpg", 44: "p44-tampas-banco-ns.jpg", 53: "p53-indicadores.jpg", 54: "p54-lanterna-traseira-ns.jpg"}

L = []
def p(pr, it, cods, q, nome, funcao, idg=None, troca=False, principal=False, sis=None):
    L.append(dict(pr=pr, it=it, cods=cods, q=q, nome=nome, funcao=funcao, idg=idg, troca=troca, principal=principal, sis=sis))

Q = "sis.quadro"; E = "sis.eletrica"; J = "sis.injecao"
# ---- Prancha 42 · Tanque de combustível, tampa e medidor (carburada)
p(42, "1", [("52JL0047", ""), ("JL171081", "a partir de chassi D2A36FZ2DCD99502"), ("JL171810", "com torneira; BS IV Nepal/Bangladesh")], 1, "Tanque de combustível (conjunto)", "Reservatório de gasolina de 12 L, sob a tampa central; na carburada tem torneira, na BR tem a bomba.", "quadro.tanque", principal=True, sis=Q)
p(42, "2", [("JL171600", ""), ("56JL0401", "prata Moon Light; Ref. Cir. IB-82"), ("JL171604", "BS IV Nepal/Bangladesh")], 1, "Tampa do tanque", "Tampa de abastecimento, com chave.", principal=True, sis=Q)
p(42, "3", [("39238104", "Allen M5")], 6, "Parafuso Allen M5", "Prende a tampa do tanque (6 unidades).", sis=Q)
p(42, "4", [("JL171049", "")], 1, "Coxim do anel da tampa do tanque", "Borracha sob a tampa.", sis=Q)
p(42, "5", [("36JL0012", "kit")], 1, "Kit de coxins do tanque", "Borrachas de apoio do tanque.", sis=Q)
p(42, "6", [("JL402600", ""), ("JL402602", "a partir de chassi MD2A36FZ2DCD99502")], 1, "Sensor de nível de combustível", "Boia que mede o nível para o painel.", principal=True, sis=E)
p(42, "6A", [("DK141028", "")], 1, "Anel O do sensor de nível", "Veda o sensor no tanque.", troca=True, sis=E)
p(42, "7", [("39248415", "M5")], 4, "Porca flangeada M5", "Fixação do sensor (4 unidades).", sis=E)
p(42, "8", [("JL171037", "")], 1, "Tubo de respiro do tanque", "Respiro do tanque.", sis=Q)
p(42, "9", [("JL171063", "")], 1, "Tubo de dreno", "Dreno da tampa do tanque.", sis=Q)
p(42, "10", [("JL171802", "")], 1, "Filtro de combustível em linha", "Retém sujeira da gasolina.", principal=True, sis=J)
p(42, "11", [("JL171036", "carburador")], 1, "Mangueira de combustível (ao carburador)", "Leva a gasolina da torneira ao carburador (carburada).", sis=J)
p(42, "12", [("JL171035", "tanque")], 1, "Mangueira de combustível (no tanque)", "Liga a torneira ao filtro.", sis=J)
p(42, "13", [("JL171800", "")], 1, "Torneira de combustível (conjunto)", "Abre e fecha a saída de gasolina (carburada; a BR tem bomba).", principal=True, sis=J)
p(42, "14", [("JL171060", "")], 1, "Anel O do botão da torneira", "Veda o botão da torneira.", troca=True, sis=J)
p(42, "15", [("JL171803", "")], 1, "Pino de trava do botão", "Pino do botão da torneira.", sis=J)
p(42, "16", [("JL171801", "")], 1, "Botão da torneira", "Botão de ON, RES e PRI da torneira.", sis=J)
p(42, "17", [("DD141022", "")], 2, "Parafuso flangeado", "Fixação da torneira (2 unidades).", sis=J)
p(42, "18", [("39194604", "")], 1, "Parafuso de fixação dianteira do tanque", "Prende o tanque na frente.", sis=Q)
p(42, "19", [("JL171019", "")], 3, "Luva da fixação dianteira do tanque", "Luva de borracha (3 unidades).", sis=Q)
p(42, "20", [("JL171018", "não ilustrado")], 1, "Coxim da fixação dianteira do tanque", "Borracha de apoio.", sis=Q)
p(42, "21", [("39194304", "")], 2, "Parafuso", "Fixação do tanque.", sis=Q)
p(42, "22", [("39105411", "")], 2, "Arruela lisa", "Calço da fixação.", sis=Q)
p(42, "23", [("JL171020", ""), ("JL113809", "coxim do apoio do filtro de ar; BS IV")], 2, "Coxim da fixação traseira do tanque", "Borracha de apoio traseira (2 unidades).", sis=Q)
p(42, "24", [("JL171085", "desde mar/2013")], 1, "Mola da mangueira de combustível", "Mola que protege a mangueira.", sis=J)
p(42, "25", [("JL171096", "")], 1, "Anel de vedação da torneira", "Veda a torneira no tanque.", troca=True, sis=J)
p(42, "26", [("JL171073", "")], 1, "Coxim da tampa central do tanque", "Borracha de apoio da tampa central.", sis=Q)
p(42, "27", [("39074011", "não metálica; BS IV")], 1, "Arruela não metálica", "Calço.", sis=Q)
p(42, "28", [("DG141028", "BS IV")], 1, "Braçadeira", "Prende a mangueira.", sis=J)
p(42, "29", [("KADD0612", "BS IV")], 1, "Parafuso flangeado", "Fixação.", sis=Q)
p(42, "30", [("JL171038", "BS IV")], 2, "Moldura lateral do tanque (esquerda)", "Acabamento lateral.", sis=Q)
p(42, "31", [("BA122003", "BS IV")], 6, "Presilha do tubo", "Presilhas das mangueiras (6 unidades).", sis=J)
# ---- Prancha 43 · Tampa do tanque, laterais e banco
p(43, "1", [("JL171099", "")], 1, "Suporte da lateral direita", "Prende a lateral direita ao quadro.", sis=Q)
p(43, "2", [("JL171022", "")], 1, "Suporte da lateral esquerda", "Prende a lateral esquerda ao quadro.", sis=Q)
p(43, "3", [("JL171057", "")], 4, "Coxim (damper)", "Borracha de apoio das tampas (4 unidades).", sis=Q)
p(43, "4", [("JL171071", "")], 8, "Luva da tampa do tanque", "Luva de fixação (8 unidades).", sis=Q)
p(43, "5", [("JL171024", "")], 2, "Coxim da estrutura", "Borracha de apoio da estrutura (2 unidades).", sis=Q)
p(43, "6", [("JL171070", "")], 8, "Passa-fio de borracha", "Passa-fio de fixação (8 unidades).", sis=Q)
p(43, "7", [("LAC00063", "M6")], 2, "Parafuso Allen M6", "Fixação dos suportes (2 unidades).", sis=Q)
p(43, "8", [("JL171062", "")], 1, "Tampa de malha direita", "Tampa de malha do lado direito.", sis=Q)
p(43, "9", [("JL171061", "")], 1, "Tampa de malha esquerda", "Tampa de malha do lado esquerdo.", sis=Q)
p(43, "10", [("KADB0516", "")], 2, "Parafuso flangeado", "Fixação.", sis=Q)
p(43, "11", [("DJ161229", "M5")], 16, "Porca de clipe M5", "Porcas de clipe das tampas (16 unidades).", sis=Q)
p(43, "12", [("LAC00022", "")], 4, "Parafuso Allen de cabeça especial", "Fixação das tampas (4 unidades).", sis=Q)
p(43, "13", [("KBUB0516", "")], 8, "Parafuso Truss", "Fixação das tampas (8 unidades).", sis=Q)
p(43, "14", [("KADA0512", "Truss M5")], 2, "Parafuso Truss cruzado M5", "Fixação das tampas (2 unidades).", sis=Q)
p(43, "15", [("JL171078", "")], 1, "Almofada da tampa do tanque", "Pad de apoio da tampa do tanque.", sis=Q)
p(43, "16", [("JL111102", "")], 1, "Suporte da lateral", "Suporte das tampas laterais.", sis=Q)
p(43, "17", [("JL171048", "")], 1, "Tampa central do tanque", "Carenagem de plástico sobre o tanque.", principal=True, sis=Q)
p(43, "18", [("LAC00034", "M6 × 20")], 2, "Parafuso M6 × 20", "Fixação.", sis=Q)
# ---- Prancha 44 · Tampas do banco (NS)
p(44, "1", [("DS141012", "")], 2, "Passa-fio da lateral dianteira", "Borracha da lateral.", sis=Q)
p(44, "2", [("39194304", "")], 4, "Parafuso flangeado", "Fixação das tampas.", sis=Q)
p(44, "3", [("39023911", "")], 2, "Arruela lisa", "Calço.", sis=Q)
p(44, "4", [("39072211", "")], 2, "Arruela", "Calço.", sis=Q)
p(44, "5", [("KADE0614", "")], 2, "Parafuso flangeado", "Fixação.", sis=Q)
p(44, "6", [("39178101", "")], 4, "Parafuso de cabeça redonda", "Fixação.", sis=Q)
p(44, "7", [("DH161158", "")], 2, "Passa-fio da lateral traseira", "Borracha da lateral.", sis=Q)
p(44, "8", [("LAC00035", "")], 4, "Parafuso Allen", "Fixação.", sis=Q)
p(44, "9", [("DJ201173", "")], 2, "Passa-fio dos cabos do paralama traseiro", "Passa-fio dos cabos.", sis=Q)
p(44, "10", [("JL181214", "")], 1, "Tampa central interna do banco (seat cowl)", "Carenagem sob o banco do piloto e do garupa.", principal=True, sis=Q)
p(44, "11", [("36JL0016", "kit")], 1, "Kit de passa-fios da carenagem do banco", "Passa-fios da tampa do banco.", sis=Q)
# ---- Prancha 53 · Piscas
p(53, "1", [("JL401005", "")], 1, "Pisca dianteiro esquerdo", "Seta dianteira esquerda.", principal=True, sis=E)
p(53, "2", [("JL401006", "")], 1, "Pisca dianteiro direito", "Seta dianteira direita.", principal=True, sis=E)
p(53, "3", [("JL401004", "")], 1, "Pisca traseiro direito", "Seta traseira direita.", principal=True, sis=E)
p(53, "4", [("JL401003", "")], 1, "Pisca traseiro esquerdo", "Seta traseira esquerda.", principal=True, sis=E)
p(53, "5", [("39122515", "M10 com flange")], 4, "Porca sextavada com flange M10", "Fixação dos piscas (4 unidades).", sis=E)
# ---- Prancha 54 · Lanterna traseira e placa (NS)
p(54, "1", [("JL401002", "")], 1, "Lanterna traseira (conjunto)", "Luz de posição e de freio de LED.", principal=True, sis=E)
p(54, "2", [("JL113800", "")], 1, "Suporte dos piscas traseiros", "Suporte do pisca traseiro.", sis=E)
p(54, "3", [("KBBA0514", "")], 2, "Parafuso de cabeça panela cruzada", "Fixação.", sis=E)
p(54, "4", [("JD401007", "")], 1, "Lâmpada da placa traseira", "Ilumina a placa.", sis=E)
p(54, "5", [("KCGD0606", "")], 2, "Porca sextavada flangeada", "Fixação.", sis=E)
p(54, "6", [("JL113803", "")], 1, "Suporte do refletor", "Suporte do refletor traseiro.", sis=E)
p(54, "7", [("JL113810", "")], 1, "Suporte da iluminação da placa", "Suporte da lâmpada da placa.", sis=E)
p(54, "8", [("JL113810", "mesmo código do item 7")], 2, "Passa-fio do suporte da iluminação", "Borracha do suporte.", sis=E)
p(54, "9", [("JL113812", "")], 2, "Luva", "Luva de fixação.", sis=E)
p(54, "10", [("JL232808", "")], 1, "Suporte da placa traseira", "Prende a placa de licença.", sis=Q)
p(54, "11", [("DP161145", "")], 1, "Placa de licença (suporte da placa)", "Placa traseira.", sis=Q)
p(54, "12", [("KADD0510", "")], 2, "Parafuso flangeado", "Fixação.", sis=Q)
p(54, "13", [("39248415", "")], 1, "Porca flangeada", "Fixação.", sis=Q)
p(54, "14", [("DD201002", "")], 1, "Refletor", "Refletor traseiro.", sis=E)
p(54, "15", [("39190701", "")], 3, "Parafuso Truss cruzado", "Fixação.", sis=Q)
p(54, "16", [("DJ161229", "")], 3, "Porca de clipe", "Porca de clipe.", sis=Q)
p(54, "17", [("JU232800", "")], 1, "Placa dianteira (front number plate)", "Suporte da placa dianteira.", sis=Q)
p(54, "18", [("LBU00009", "")], 2, "Parafuso cabeça cogumelo", "Fixação da placa.", sis=Q)
p(54, "19", [("JL232805", "")], 1, "Suporte da placa", "Suporte da placa.", sis=Q)
p(54, "20", [("59040048", "M8")], 1, "Parafuso flangeado M8", "Fixação.", sis=Q)
p(54, "21", [("LCA00008", "")], 2, "Porca", "Fixação.", sis=Q)
p(54, "22", [("JL401016", "")], 1, "Tampa da lâmpada da placa", "Cobre a lâmpada da placa.", sis=E)

SIS = {42: "sis.quadro", 43: "sis.quadro", 44: "sis.quadro", 53: "sis.eletrica", 54: "sis.eletrica"}


def montar():
    # Todos os arquivos do catálogo: uma peça do lote pode já ser do grafo em outro sistema (o disco traseiro, desde a P10.1, é do freio traseiro).
    arqs = {json.loads(a.read_text())["sistema"]: json.loads(a.read_text()) for a in (RAIZ / "dados" / "catalogo").glob("*.json")}
    por_id = {f["id"]: (s, f) for s, a in arqs.items() for f in a["pecas"]}
    feitas = set()
    for x in L:
        sis = x["sis"] or SIS[x["pr"]]
        pl = str(x["pr"])
        pl = str(x["pr"])
        fid = x["idg"] or f"p{x['pr']:02d}.{x['it'].lower()}"
        cods = [{"codigo": c, "variante": VAR + (" · BS IV" if obs.startswith("BS IV") else ""), "status": "a confirmar",
                 "fonte": {"documento": CAT, "local": f"prancha {pl}, item {x['it']}" + (f" ({obs})" if obs else "")}} for c, obs in x["cods"]]
        foto = {"arquivo": f"catalogo/fotos/{IMG[x['pr']]}", "tipo": "catalogo", "url": None, "documento": CAT,
                "local": f"prancha {pl} (vista explodida e lista de peças)", "loja": None, "vendedor": None, "data": "2026-12-20"}
        if fid in por_id:
            sis, f = por_id[fid]
            # Ficha que já existia (peça do grafo): completa sem perder lojas, fotos de anúncio nem 3D.
            antigos = [c for c in f["codigos"] if not c["fonte"]["documento"] == CAT]
            f["codigos"] = antigos + cods
        else:
            f = {"id": fid, "nome": x["nome"], "sistema": sis, "funcao": x["funcao"], "noGrafo": False, "codigos": cods,
                 "catalogo": None, "modelo3d": {"nivel": None, "detalhe": None, "origem": None, "nota": "sem 3D ainda"},
                 "fotos": [], "compra": [], "trocaObrigatoria": None, "pendencias": []}
            arqs[sis]["pecas"].append(f)
            por_id[fid] = (sis, f)
        f["catalogo"] = {"prancha": x["pr"], "item": x["it"], "quantidade": x["q"]}
        f["trocaObrigatoria"] = True if x["troca"] else (f.get("trocaObrigatoria") if f.get("trocaObrigatoria") else None)
        f["principal"] = x["principal"]
        if not any(ft["arquivo"] == foto["arquivo"] for ft in f["fotos"]):
            import hashlib
            foto["sha256"] = hashlib.sha256((RAIZ / "lab" / "public" / foto["arquivo"]).read_bytes()).hexdigest()
            f["fotos"].insert(0, foto)
        f["pendencias"] = [pd for pd in f["pendencias"] if not pd.startswith("ler o código")]
        feitas.add(fid)
    for s, a in arqs.items():
        (RAIZ / "dados" / "catalogo" / f"{s.replace('sis.', '')}.json").write_text(json.dumps(a, ensure_ascii=False, indent=1) + "\n")
    return feitas


if __name__ == "__main__":
    f = montar()
    print(len(f), "fichas do lote 12")
