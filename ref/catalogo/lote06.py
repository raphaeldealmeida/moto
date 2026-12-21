"""Lote 6 da F8 (motor: tampa do cabeçote e carcaças; lubrificação: tela e bomba de óleo): transcrição das pranchas 1, 11, 12 e 14 do
catálogo de peças da Bajaj (manuais/bajaj-pulsar-ns200-parts-manual.pdf, Pulsar 200 NS/AS BS IV) para dados/catalogo/motor.json
e lubrificacao.json.

Uso: python3 ref/catalogo/lote06.py  (idempotente). Mesmas regras dos lotes anteriores: linhas só da AS 200 ficam de fora;
"BS IV", "Argentina" e "Nepal" entram como código alternativo da mesma ficha; peças já existentes (P10.3) recebem código, prancha e item.
Os itens da tela, do filtro, da bomba e do bico de óleo vão para o sistema da lubrificação; o resto, para o motor.
"""
import json
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[2]
CAT = "manuais/bajaj-pulsar-ns200-parts-manual.pdf"
VAR = "Pulsar 200 NS/AS BS IV (carburada)"
IMG = {1: "p01-tampa-cabecote.jpg", 11: "p11-carcaca-direita-filtro-oleo.jpg", 12: "p12-carcaca-esquerda-tela-oleo.jpg", 14: "p14-bomba-oleo.jpg"}

L = []
def p(pr, it, cods, q, nome, funcao, idg=None, troca=False, principal=False, sis=None):
    L.append(dict(pr=pr, it=it, cods=cods, q=q, nome=nome, funcao=funcao, idg=idg, troca=troca, principal=principal, sis=sis))

O = "sis.lubrificacao"
# ---- Prancha 1 · Tampa do cabeçote
p(1, "1", [("JL511002", "")], 1, "Tampa do cabeçote", "Fecha o topo do cabeçote sobre o comando e os balancins.", principal=True)
p(1, "2", [("JL511001", "borracha")], 1, "Junta da tampa do cabeçote (borracha)", "Veda a tampa do cabeçote.", troca=True, principal=True)
p(1, "3", [("JG511021", "")], 4, "Arruela da tampa do cabeçote", "Arruela dos parafusos da tampa.")
p(1, "4", [("JG511022", "especial")], 4, "Parafuso especial da tampa do cabeçote", "Prende a tampa do cabeçote (4 unidades).")
p(1, "5", [("LAD00129", "BS IV")], 1, "Parafuso flangeado (tampa do cabeçote)", "Fixação extra da tampa (versão BS IV).")
# ---- Prancha 11 · Carcaça direita e filtro de óleo
p(11, "1", [("JL501003", "não ilustrado"), ("JL501014", "para a Argentina"), ("JL501063", "BS IV Nepal/Bangladesh")], 1, "Motor (conjunto)", "Motor completo montado.")
p(11, "2", [("36JL0004", "kit"), ("36DT0079", "BS IV")], 1, "Kit da carcaça direita (conjunto)", "Metade direita da carcaça do motor, com mancais e canais de óleo.", principal=True)
p(11, "3", [("39193120", "28 × 68 × 18")], 1, "Rolamento de esferas 28 × 68 × 18", "Mancal principal do virabrequim, lado direito.")
p(11, "4", [("JG541046", ""), ("JY541047", "BS IV")], 1, "Retentor do rolamento do balanceador", "Trava o rolamento do balanceador.")
p(11, "5", [("LAD00077", "M6 × 16")], 1, "Parafuso flangeado M6 × 16", "Fixação na carcaça direita.")
p(11, "6", [("36JI0039", "como impresso (segundo caractere parece I; pode ser L); anel de vedação de eixo, óleo")], 2, "Anel de vedação de eixo especial", "Veda eixos na carcaça direita.", troca=True)
p(11, "7", [("LEB00001", "interno")], 1, "Anel elástico interno", "Trava de rolamento.", troca=True)
p(11, "8", [("39260220", "6202/HN3")], 1, "Rolamento de esferas 6202", "Rolamento do eixo na carcaça direita.")
p(11, "9", [("AA101437", "")], 1, "Parafuso pré-revestido", "Fixação da placa do rolamento.")
p(11, "10", [("JG541059", "")], 1, "Placa de trava do rolamento do tambor", "Trava o rolamento do tambor seletor.")
p(11, "11", [("39260120", "61905, 25 × 42 × 9")], 1, "Rolamento de esferas 61905", "Mancal do eixo da carcaça direita.")
p(11, "12", [("LBB00006", "")], 3, "Parafuso de cabeça panela", "Fixação da placa do respiro (3 unidades).")
p(11, "13", [("JU541005", "")], 1, "Placa do respiro", "Placa do respiro do cárter.")
p(11, "14", [("59200028", "")], 1, "Rolamento de esferas (carcaça direita)", "Mancal do tambor seletor.")
p(11, "15", [("JG561204", "")], 1, "Parafuso do trinco do tambor", "Prende o trinco do tambor seletor.")
p(11, "16", [("JG561205", "")], 1, "Arruela do trinco do tambor", "Calço do parafuso do trinco.")
p(11, "17", [("JG561009", "")], 1, "Trinco do tambor (conjunto)", "Trava o tambor seletor em cada marcha.", principal=True)
p(11, "18", [("39200511", "")], 1, "Arruela", "Calço do trinco do tambor.")
p(11, "19", [("JG561226", "")], 1, "Mola do trinco do tambor", "Mola que empurra o trinco.")
p(11, "20", [("39256220", "13 × 19 × 12")], 1, "Rolamento de agulhas 13 × 19 × 12", "Mancal do eixo.")
p(11, "21", [("39074601", "M6"), ("LBB00007", "BS IV")], 1, "Parafuso de cabeça panela cruzada M6", "Fixação na carcaça direita.")
p(11, "22", [("JG541045", "")], 1, "Retentor do rolamento do eixo primário", "Trava o rolamento do eixo primário.")
p(11, "23", [("DP101191", "")], 1, "Parafuso do seletor de marcha", "Prende o seletor.")
p(11, "24", [("JG571014", "")], 1, "Filtro de óleo (papel)", "Retém partículas do óleo antes de ir às galerias.", "oleo.filtro", principal=True, sis=O)
p(11, "25", [("JG571016", "")], 1, "Anel O do filtro de óleo", "Veda o filtro na carcaça.", troca=True, sis=O)
p(11, "26", [("JE541218", "MAGD3; Ref. Cir. IB-82"), ("JL571001", "BS IV")], 1, "Tampa do filtro de óleo", "Fecha o alojamento do filtro de óleo.", "oleo.tampa_filtro", sis=O)
p(11, "27", [("KADP0516", "sextavado flangeado"), ("KAEQ0616", "flange pequeno; BS IV")], 2, "Parafuso da tampa do filtro", "Prende a tampa do filtro (2 unidades).", sis=O)
p(11, "28", [("39059417", "interno")], 1, "Anel elástico interno", "Trava.", troca=True)
p(11, "29", [("JL601010", "BS IV")], 1, "Retentor de lábio duplo da água", "Veda o eixo da bomba d'água contra o óleo.", troca=True)
# ---- Prancha 12 · Carcaça esquerda e tela de óleo
p(12, "1", [("36JL0003", "kit"), ("36DT0080", "BS IV")], 1, "Kit da carcaça esquerda (conjunto)", "Metade esquerda da carcaça do motor, com o alojamento da tela de óleo e do câmbio.", "motor.carcaca", principal=True)
p(12, "2", [("LAE00014", "")], 2, "Parafuso flangeado", "Fixação na carcaça esquerda.")
p(12, "3", [("DH101381", "")], 1, "Parafuso de cabeça panela pré-revestido", "Fixação na carcaça esquerda.")
p(12, "4", [("JG541063", ""), ("JU541018", "BS IV")], 1, "Suporte superior do chicote", "Suporte do chicote do motor.")
p(12, "5", [("JG541044", "")], 1, "Suporte inferior do chicote", "Suporte do chicote do motor.")
p(12, "6", [("39177304", "M5 × 16")], 2, "Parafuso M5 × 16", "Fixação.")
p(12, "7", [("JL351800", "")], 1, "Interruptor do indicador de ponto morto", "Acende a luz verde N do painel quando o câmbio está em neutro.", principal=True)
p(12, "8", [("39104319", "alavanca de câmbio")], 1, "Retentor do eixo da alavanca de câmbio", "Veda o eixo da alavanca.", troca=True)
p(12, "9", [("KEBA3715", "interno, eixo de saída")], 1, "Anel elástico interno (eixo de saída)", "Trava o rolamento do eixo de saída.", troca=True)
p(12, "10", [("DG101456", "eixo de saída"), ("JY541058", "BS IV")], 1, "Retentor do eixo de saída", "Veda o eixo de saída do câmbio.", troca=True)
p(12, "11", [("59200006", "eixo de saída")], 1, "Rolamento de esferas (eixo de saída)", "Mancal do eixo de saída.")
p(12, "12", [("JG541015", "tambor")], 1, "Rolamento de agulhas (tambor)", "Mancal do tambor seletor.")
p(12, "13", [("39256220", ""), ("BF561020", "bucha lisa; BS IV")], 1, "Rolamento de agulhas", "Mancal na carcaça esquerda.")
p(12, "14", [("JG571024", "")], 1, "Tela do óleo (filtro de malha, conjunto)", "Filtro de malha na sucção da bomba de óleo.", "oleo.tela", principal=True, sis=O)
p(12, "14a", [("LJA00004", "não ilustrado")], 1, "Anel O da tela do óleo", "Veda a tela na carcaça.", troca=True, sis=O)
p(12, "15", [("JA541048", "com anel O")], 1, "Tampa da tela do óleo (com anel O)", "Fecha o alojamento da tela; é o bujão de dreno do óleo.", "oleo.tampa_tela", sis=O)
p(12, "16", [("JG541041", "")], 1, "Junta da carcaça", "Veda a junção das duas metades da carcaça.", troca=True)
p(12, "17", [("36JL0014", "kit, não ilustrado")], 1, "Kit de juntas do motor", "Conjunto de juntas para a retífica.", troca=True)
p(12, "18", [("JG541058", "")], 1, "Protetor da corrente (chain guard)", "Protege a corrente do comando na carcaça.")
p(12, "19", [("KBBG0612", "não ilustrado")], 3, "Parafuso de cabeça panela", "Fixação.")
p(12, "20", [("JG541074", "não ilustrado")], 1, "Bico de óleo do pistão", "Jato de óleo que resfria o pistão por baixo.", "oleo.bico_pistao", sis=O)
p(12, "21", [("KAEQ0640", "")], 10, "Parafuso flangeado M6 × 40", "Une as duas metades da carcaça (10 unidades).")
p(12, "22", [("LAD00081", "pré-revestido")], 4, "Parafuso flangeado pré-revestido", "Fixação na carcaça esquerda (4 unidades).")
p(12, "23", [("39218106", "não ilustrado")], 4, "Pino guia oco", "Centra as metades da carcaça.")
# ---- Prancha 14 · Bomba de óleo
p(14, "1", [("JU571000", "conjunto completo")], 1, "Bomba de óleo (conjunto completo)", "Bomba trocoidal que aspira pela tela e empurra o óleo ao filtro.", "oleo.bomba", principal=True, sis=O)
p(14, "2", [("KEAA1010", "")], 1, "Anel elástico da bomba de óleo", "Trava a engrenagem da bomba.", troca=True, sis=O)
p(14, "3", [("39099906", "")], 2, "Pino guia oco", "Centra a bomba na carcaça.", sis=O)
p(14, "4", [("LAE00018", "M6 × 1 × 30L, pré-revestido")], 3, "Parafuso flangeado M6 × 30 (bomba)", "Prende a bomba de óleo (3 unidades).", sis=O)

SIS = {1: "sis.motor", 11: "sis.motor", 12: "sis.motor", 14: "sis.lubrificacao"}


def montar():
    # Todos os arquivos do catálogo: uma peça do lote pode já ser do grafo em outro sistema (o disco traseiro, desde a P10.1, é do freio traseiro).
    arqs = {json.loads(a.read_text())["sistema"]: json.loads(a.read_text()) for a in (RAIZ / "dados" / "catalogo").glob("*.json")}
    por_id = {f["id"]: (s, f) for s, a in arqs.items() for f in a["pecas"]}
    feitas = set()
    for x in L:
        sis = x["sis"] or SIS[x["pr"]]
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
    print(len(f), "fichas do lote 6")
