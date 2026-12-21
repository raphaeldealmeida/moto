"""Lote 3 da F8 (elétrica): transcrição das pranchas 17, 23, 24, 56 e 56A do catálogo de peças da Bajaj
(manuais/bajaj-pulsar-ns200-parts-manual.pdf, Pulsar 200 NS/AS BS IV) para dados/catalogo/eletrica.json.

Uso: python3 ref/catalogo/lote03.py  (idempotente). Mesmas regras dos lotes 1 e 2: linhas só da AS 200 ficam de fora; "BS IV",
"Ref. Cir." e "Argentina" entram como código alternativo da mesma ficha; peças já existentes (P10.4) recebem código, prancha e item.
A prancha 56A é a 560 aqui dentro (só para o código); na ficha vira prancha 56, item "N (prancha 56A)", como a P10.4 já fazia.
"""
import json
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[2]
CAT = "manuais/bajaj-pulsar-ns200-parts-manual.pdf"
VAR = "Pulsar 200 NS/AS BS IV (carburada)"
IMG = {17: "p17-tampa-magneto.jpg", 23: "p23-partida-estator.jpg", 24: "p24-ignicao-cdi-bobina.jpg", 56: "p56-equipamentos-eletricos.jpg", 560: "p56a-bateria-fusiveis.jpg"}

L = []
def p(pr, it, cods, q, nome, funcao, idg=None, troca=False, principal=False):
    L.append(dict(pr=pr, it=it, cods=cods, q=q, nome=nome, funcao=funcao, idg=idg, troca=troca, principal=principal))

# ---- Prancha 17 · Tampa do magneto
p(17, "1", [("JL541220", ""), ("52JL0207", "semiacabada; Ref. Cir. IB-82"), ("JL541244", "para a Argentina"), ("56JL1W3V", "conjunto da tampa")], 1, "Tampa do magneto", "Fecha o lado esquerdo do motor sobre o rotor e o estator.", "eletrica.tampa_magneto", principal=True)
p(17, "2", [("JL541245", "")], 1, "Tampa do visor do ponto morto superior (TDC)", "Tampa do furo por onde se vê a marca do PMS no rotor.")
p(17, "3", [("30101195", "")], 1, "Anel O da tampa do visor", "Veda a tampa do visor do PMS.", troca=True)
p(17, "4", [("39099906", "")], 2, "Pino guia oco", "Centra a tampa do magneto na carcaça.")
p(17, "5", [("JL541208", "")], 1, "Junta da tampa do magneto", "Veda a tampa do magneto contra a carcaça.", troca=True)
p(17, "6", [("KADQ0630", "")], 9, "Parafuso flangeado M6 × 30 (tampa)", "Prende a tampa do magneto (9 unidades).")
p(17, "7", [("JL541203", "")], 1, "Tampa lateral esquerda traseira (Cover LH RR)", "Cobertura do lado esquerdo atrás da tampa do magneto, na região do pinhão.")
p(17, "8", [("KADQ0645", ""), ("KAEQ0645", "BS IV, flange pequeno")], 3, "Parafuso sextavado flangeado M6 × 45", "Prende a cobertura lateral esquerda (3 unidades).")
p(17, "9", [("JL233015", "")], 1, "Etiqueta do padrão de marchas (6 marchas)", "Adesivo do esquema de câmbio.")
p(17, "10", [("JL541223", "")], 1, "Emblema Bajaj da tampa", "Adesivo com o logo da Bajaj na tampa do magneto.")
# ---- Prancha 23 · Partida e estator
p(23, "1", [("JL351600", "")], 1, "Motor de partida (conjunto)", "Gira o virabrequim na partida elétrica.", "eletrica.motor_partida", principal=True)
p(23, "2", [("JA351627", "")], 1, "Anel O do motor de partida", "Veda o motor de partida na carcaça.", troca=True)
p(23, "3", [("KADQ0625", "M6")], 1, "Parafuso M6 do motor de partida", "Prende o motor de partida.")
p(23, "4", [("JG621413", "")], 1, "Engrenagem de partida, contra-eixo 2 (conjunto)", "Segunda engrenagem da redução entre o motor de partida e o rotor.")
p(23, "5", [("JG621412", "")], 1, "Engrenagem de partida, contra-eixo 1", "Primeira engrenagem da redução da partida.")
p(23, "6", [("JG621417", "")], 1, "Conjunto da engrenagem da embreagem de partida", "Engrenagem movida pela partida, acoplada ao rotor pela roda livre.")
p(23, "7", [("JG541043", "")], 1, "Retentor da engrenagem de partida", "Trava axial da engrenagem de partida.")
p(23, "8", [("39167204", "")], 1, "Parafuso flangeado", "Prende o retentor da engrenagem de partida.")
p(23, "9", [("JG351019", "")], 1, "Corpo completo da embreagem de partida", "Roda livre (sprag) que engata a partida no rotor e solta quando o motor pega.", principal=True)
p(23, "10", [("JL351009", "")], 1, "Rotor do magneto (sem a embreagem de partida)", "Volante com ímãs: gira com o virabrequim e induz corrente no estator.", "eletrica.rotor", principal=True)
p(23, "11", [("39084914", "")], 4, "Arruela de pressão dentada", "Trava os parafusos da embreagem de partida no rotor (4 unidades).")
p(23, "12", [("DH101389", "")], 4, "Parafuso pré-revestido", "Prende o corpo da embreagem de partida ao rotor (4 unidades).")
p(23, "13", [("39216511", "")], 1, "Arruela lisa", "Calço do rotor.")
p(23, "14", [("DH101396", "")], 1, "Parafuso flangeado", "Fixação no conjunto do estator.")
p(23, "15", [("LAE00016", "M5 × 13")], 1, "Parafuso flangeado M5 × 13", "Prende o conjunto do estator.")
p(23, "16", [("DH101199", "")], 1, "Placa de trava do chicote do estator", "Segura os fios do estator.")
p(23, "17", [("DK101284", "")], 3, "Parafuso Allen do estator", "Prende o estator na tampa (3 unidades).")
p(23, "18", [("LAE00010", "M5 × 13")], 2, "Parafuso flangeado M5 × 13 (sensor)", "Prende o sensor de pulso e a placa.")
p(23, "19", [("JL351038", ""), ("JL351032", "para a Argentina")], 1, "Estator (conjunto completo)", "Bobinas de carga e de pulso, fixas na tampa: o alternador.", "eletrica.estator", principal=True)
# ---- Prancha 24 · Magneto, CDI e bobina de ignição
p(24, "1", [("DK111028", "RG6HC")], 2, "Vela RG6HC", "Vela de ignição (2 do conjunto de 3 do tipo Triple Spark).", principal=True)
p(24, "2", [("JG351209", ""), ("JL351218", "BS IV")], 1, "Vela de ignição (central)", "Vela de ignição do cilindro.", principal=True)
p(24, "3", [("JL351200", "CDI DC com conector selado"), ("JL361246", "CDI sem TPS; BS IV Nepal/Bangladesh")], 1, "CDI DC com conector selado", "Módulo de ignição por descarga capacitiva (corrente contínua): comanda a bobina de ignição.", principal=True)
p(24, "4", [("DD111012", "")], 2, "Passa-fio do cabo de alta tensão", "Guia de borracha do cabo de vela.")
p(24, "5", [("JD351207", "")], 1, "Capa da vela", "Capa de borracha com o conector da vela.")
p(24, "6", [("AN111015", "")], 1, "Capa da vela", "Segunda capa de vela.")
p(24, "7", [("JL351201", "saída dupla")], 1, "Bobina de ignição com cabo (esquerda)", "Bobina de saída dupla que alimenta as velas.", principal=True)
p(24, "8", [("JL351202", "")], 1, "Bobina de ignição com cabo (direita)", "Bobina que alimenta a vela do outro lado.", principal=True)
p(24, "9", [("DH111013", "")], 2, "Coxim da vela", "Borracha de vedação da vela no cabeçote.")
p(24, "10", [("DH111016", "")], 1, "Coxim da luva da vela", "Borracha da luva da vela.")
p(24, "11", [("DD111011", "")], 1, "Coxim da capa da vela", "Borracha da capa da vela.")
p(24, "12", [("DK111011", "")], 1, "Capa da vela (metálica)", "Capa externa da vela.")
p(24, "13", [("39194404", ""), ("KADF0610", "BS IV")], 4, "Parafuso flangeado", "Prende o regulador e as bobinas (4 unidades).")
p(24, "14", [("JL402001", ""), ("JL402007", "BS IV"), ("JL402002", "para a Argentina")], 1, "Regulador/retificador", "Retifica a corrente do alternador e limita a tensão da carga.", "eletrica.regulador", principal=True)
p(24, "15", [("JL113836", "")], 1, "Suporte solto do CDI", "Suporte do CDI no quadro.")
p(24, "16", [("JL351219", "modelo BS IV")], 1, "Kit da bobina de alta tensão", "Kit de bobina de alta tensão (modelo BS IV).")
# ---- Prancha 56 · Equipamentos elétricos
p(56, "1", [("JL402203", ""), ("JL402229", "Ref. Cir. IB-194"), ("JL402210", "para a Argentina"), ("JL402245", "chicote AHO; modelo BS IV")], 1, "Chicote elétrico principal", "Liga todos os componentes elétricos da moto.", "eletrica.chicote", principal=True)
p(56, "2", [("JL403000", "")], 1, "Relé do bloqueio da partida (inter-lock)", "Só deixa a partida funcionar com a embreagem puxada ou em neutro.")
p(56, "3", [("30191048", "")], 5, "Abraçadeira de plástico (grande)", "Prende o chicote (5 unidades).")
p(56, "4", [("30201064", "")], 3, "Abraçadeira de plástico (pequena)", "Prende o chicote (3 unidades).")
p(56, "5", [("JL402201", "não ilustrado")], 1, "Cabo do relé ao motor de partida", "Leva a corrente grossa do relé de partida ao motor de partida.", "eletrica.cabo_partida")
p(56, "6", [("JL402202", "não ilustrado")], 1, "Cabo de terra", "Fecha o circuito da bateria (negativo) no motor.", "eletrica.cabo_terra")
p(56, "7", [("JZ401013", "modelo Ve")], 1, "Unidade de controle do farol", "Controla o farol ligado quando o motor roda (AHO).")
p(56, "8", [("JG401601", "")], 1, "Buzina", "Buzina elétrica.")
p(56, "9", [("39150711", "")], 1, "Arruela lisa da buzina", "Calço da fixação da buzina.")
p(56, "10", [("39220504", "M8")], 1, "Parafuso sextavado flangeado M8", "Prende a buzina.")
p(56, "11", [("JL181218", "")], 1, "Caixa da bateria", "Alojamento da bateria sob o banco.", "eletrica.caixa_bateria")
p(56, "12", [("JL401803", "6 e 8 Ah")], 1, "Espuma do fundo da bateria (bateria de 6 e 8 Ah)", "Espuma que apoia a bateria no fundo da caixa.")
p(56, "12b", [("JG401808", "linha sem número, abaixo do item 12")], 6, "Espuma do fundo da bateria (6 peças)", "Espuma do fundo da bateria, 6 unidades (o catálogo não numera a linha).")
# ---- Prancha 56A · Bateria, fusíveis e relé (continuação da 56)
p(560, "13", [("JL401801", "")], 1, "Cinta da bateria", "Segura a bateria na caixa.")
p(560, "14", [("39194404", "")], 4, "Parafuso flangeado", "Fixação da caixa da bateria (4 unidades).")
p(560, "15", [("JU401803", "12 V 8 Ah VRLA, sem frasco de ácido")], 1, "Bateria 12 V 8 Ah VRLA", "Reserva de energia: alimenta a partida e o que o alternador não cobre.", "eletrica.bateria", principal=True)
p(560, "15a", [("JU401802", "")], 1, "Frasco de ácido da bateria", "Ácido que se coloca na bateria nova.")
p(560, "16", [("JN351604", "com passa-fio")], 1, "Relé de partida", "Chave de corrente grossa que liga o motor de partida.", "eletrica.rele_partida", principal=True)
p(560, "17", [("JL402208", "20 A, lâmina")], 2, "Fusível 20 A (lâmina)", "Protege o circuito principal (não ilustrado).")
p(560, "18", [("AP201025", "15 A, lâmina")], 2, "Fusível 15 A (lâmina)", "Protege um circuito (não ilustrado).")
p(560, "18A", [("AK201012", "10 A, lâmina; BS IV")], 2, "Fusível 10 A (lâmina)", "Protege um circuito (versão BS IV).")
p(560, "19", [("DS201025", "")], 1, "Pisca (flasher) eletrônico DC", "Faz as setas piscarem.")
p(560, "20", [("JL181264", "")], 3, "Luva da caixa da bateria", "Luva de borracha da caixa (3 unidades).")
p(560, "21", [("JL401805", "")], 1, "Tampa da caixa da bateria", "Fecha a caixa da bateria.")
p(560, "22", [("DJ201052", "não ilustrado; BS IV")], 1, "Cabo do interruptor do freio dianteiro", "Leva o sinal do freio dianteiro ao chicote.")
p(560, "23", [("JL401804", "")], 3, "Espuma lateral da bateria", "Espuma que aperta a bateria pelos lados (3 unidades).")

SIS = {17: "sis.eletrica", 23: "sis.eletrica", 24: "sis.eletrica", 56: "sis.eletrica", 560: "sis.eletrica"}


def montar():
    # Todos os arquivos do catálogo: uma peça do lote pode já ser do grafo em outro sistema (o disco traseiro, desde a P10.1, é do freio traseiro).
    arqs = {json.loads(a.read_text())["sistema"]: json.loads(a.read_text()) for a in (RAIZ / "dados" / "catalogo").glob("*.json")}
    por_id = {f["id"]: (s, f) for s, a in arqs.items() for f in a["pecas"]}
    feitas = set()
    for x in L:
        sis = SIS[x["pr"]]
        pl = "56A" if x["pr"] == 560 else str(x["pr"])
        fid = x["idg"] or (f"p56a.{x['it'].lower()}" if x["pr"] == 560 else f"p{x['pr']:02d}.{x['it'].lower()}")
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
        f["catalogo"] = {"prancha": 56 if x["pr"] == 560 else x["pr"], "item": (x["it"] + " (prancha 56A)") if x["pr"] == 560 else x["it"], "quantidade": x["q"]}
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
    print(len(f), "fichas do lote 3")
