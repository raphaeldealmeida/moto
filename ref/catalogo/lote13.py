"""Lote 13 da F8 (SAI, banco, pedaleiras, para-lamas, cavaletes, tampas do radiador e protetor inferior): transcrição das pranchas 2, 25, 29,
30, 31, 41 e 50 do catálogo de peças da Bajaj (manuais/bajaj-pulsar-ns200-parts-manual.pdf, Pulsar 200 NS/AS BS IV). Com este lote todas as
pranchas da NS200 do catálogo têm fichas; ficam de fora só as das versões AS (45, 46, 52 e 55), que não valem para a NS200.

As imagens foram extraídas do PDF em 1400 × 990 (página = prancha + 14 até a 40; + 15 depois). A prancha 2 (SAI, ar secundário) só consta
para a BS IV; "36 JI00 41" está impresso assim (como o "36 JI00 39" do lote 6).

Uso: python3 ref/catalogo/lote13.py  (idempotente). Mesmas regras dos lotes anteriores.
"""
import json
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[2]
CAT = "manuais/bajaj-pulsar-ns200-parts-manual.pdf"
VAR = "Pulsar 200 NS/AS BS IV (carburada)"
IMG = {2: "p02-sai.jpg", 25: "p25-banco.jpg", 29: "p29-pedaleira-garupa.jpg", 30: "p30-paralamas.jpg", 31: "p31-cavaletes.jpg", 41: "p41-tampas-radiador.jpg", 50: "p50-protetor-inferior.jpg"}

L = []
def p(pr, it, cods, q, nome, funcao, idg=None, troca=False, principal=False, sis=None):
    L.append(dict(pr=pr, it=it, cods=cods, q=q, nome=nome, funcao=funcao, idg=idg, troca=troca, principal=principal, sis=sis))

M = "sis.motor"; Q = "sis.quadro"; E = "sis.eletrica"
# ---- Prancha 2 · SAI (ar secundário no escape; só BS IV)
p(2, "1", [("JL511060", "BS IV")], 1, "Tubo do SAI com mangueira e braçadeira (conjunto)", "Leva ar fresco à porta de escape para queimar o que sobrou.", principal=True, sis=M)
p(2, "2", [("LAD00077", "M6 × 16")], 1, "Parafuso flangeado M6 × 16", "Fixação do tubo do SAI.", sis=M)
p(2, "3", [("JL511061", "")], 1, "Suporte do tubo do SAI", "Suporte do tubo.", sis=M)
p(2, "4", [("KADM0508", "")], 1, "Parafuso flangeado", "Fixação.", sis=M)
p(2, "5", [("PA581038", "")], 1, "Unidade do SAI (válvula de ar secundário)", "Válvula de palheta que deixa o ar entrar no escape só quando há vácuo.", principal=True, sis=M)
p(2, "6", [("JL582402", "")], 1, "Mangueira da unidade do SAI ao coletor de admissão", "Leva o sinal de vácuo.", sis=M)
p(2, "7", [("33141008", "")], 1, "Braçadeira", "Prende a mangueira.", sis=M)
p(2, "8", [("AA141067", "")], 1, "Presilha com espaçador giratório", "Presilha da mangueira.", sis=M)
p(2, "9", [("JL581066", "")], 1, "Braçadeira do tubo do SAI", "Aperta o tubo.", sis=M)
p(2, "10", [("JL511058", "")], 1, "Mangueira da unidade do SAI à porta de escape", "Leva o ar ao escape.", sis=M)
p(2, "11", [("JL582400", "")], 1, "Mangueira da unidade do SAI à caixa do filtro de ar", "Entrada de ar do SAI.", sis=M)
p(2, "12", [("JE581039", "")], 1, "Braçadeira da mangueira (saída)", "Braçadeira de fita.", sis=M)
p(2, "13", [("JL581065", "")], 1, "Braçadeira da mangueira do SAI", "Braçadeira.", sis=M)
p(2, "14", [("JD113814", "")], 1, "Coxim da unidade do SAI", "Borracha da unidade.", sis=M)
p(2, "15", [("JD113815", "")], 1, "Luva da unidade do SAI", "Luva de fixação.", sis=M)
p(2, "16", [("KADF0630", "")], 1, "Parafuso flangeado", "Fixação.", sis=M)
p(2, "17", [("KCGF0606", "")], 1, "Porca sextavada flangeada", "Fixação.", sis=M)
p(2, "18", [("KADD0635", "")], 1, "Parafuso flangeado", "Fixação.", sis=M)
p(2, "19", [("JL113827", "solto")], 1, "Suporte da unidade do SAI", "Suporte da unidade no quadro.", sis=M)
# ---- Prancha 25 · Banco
p(25, "1", [("JL191001", "")], 1, "Banco do piloto (conjunto dianteiro)", "Assento do piloto.", principal=True, sis=Q)
p(25, "2", [("36JL0013", "kit; ver a página 107 do catálogo")], 1, "Kit de coxins do banco", "Borrachas de apoio do banco.", sis=Q)
p(25, "3", [("DK211007", "")], 1, "Coxim dianteiro do banco", "Borracha da frente do banco.", sis=Q)
p(25, "4", [("JG191008", "")], 2, "Luva do banco", "Luva de fixação.", sis=Q)
p(25, "5", [("FD211006", "")], 2, "Passa-fio do banco", "Borracha de fixação.", sis=Q)
p(25, "6", [("DS161287", "M6")], 2, "Parafuso flangeado M6", "Fixação do banco.", sis=Q)
p(25, "7", [("JL191004", "")], 1, "Banco do garupa (conjunto traseiro)", "Assento do garupa.", principal=True, sis=Q)
p(25, "8", [("JD191006", "")], 2, "Coxim redondo", "Borracha do banco traseiro.", sis=Q)
p(25, "9", [("JG232601", "")], 1, "Fechadura do banco traseiro", "Trava do banco, aberta pela chave.", principal=True, sis=Q)
p(25, "10", [("JG232606", "")], 1, "Cabo da fechadura do banco", "Cabo que liga a chave à fechadura.", sis=Q)
p(25, "11", [("39191304", ""), ("KADE0620", "Ref. Cir. IB-82")], 2, "Parafuso flangeado", "Fixação do banco do garupa.", sis=Q)
# ---- Prancha 29 · Pedaleira do garupa e suportes
p(29, "1", [("JL113002", "")], 1, "Suporte da pedaleira direita (holder)", "Suporte da pedaleira do piloto, lado direito.", sis=Q)
p(29, "2", [("52JL0159", "pedaleira principal direita, cor metálica"), ("JF113009", "pedaleira direita; BS IV")], 1, "Pedaleira do piloto direita (conjunto)", "Apoio do pé do piloto, lado direito.", principal=True, sis=Q)
p(29, "3", [("JL113012", "")], 1, "Mola de torção da pedaleira", "Dobra a pedaleira de volta.", sis=Q)
p(29, "4", [("36JI0041", "kit; impresso como 36 JI00 41")], 2, "Kit de ferragens da pedaleira do piloto", "Ferragens da pedaleira principal.", sis=Q)
p(29, "5", [("JL113036", "")], 2, "Borracha da pedaleira do piloto", "Borracha de apoio.", sis=Q)
p(29, "6", [("KACA0820", "Allen Ø8 × 20")], 4, "Parafuso Allen Ø8 × 20", "Fixação.", sis=Q)
p(29, "7", [("JL113015", "")], 1, "Suporte da pedaleira do garupa, direito", "Suporte do lado direito.", sis=Q)
p(29, "8", [("LAC00016", "M8 × 35"), ("LAC00046", "BS IV")], 4, "Parafuso Allen M8 × 35", "Fixação do suporte (4 unidades).", sis=Q)
p(29, "9", [("36JL0015", "kit")], 2, "Kit de ferragens da pedaleira do garupa", "Pino, mola e contrapino da pedaleira.", sis=Q)
p(29, "10", [("JL113016", ""), ("56JL0201", "prata Moon Light")], 1, "Pedaleira do garupa direita (conjunto)", "Apoio do pé do garupa, lado direito.", principal=True, sis=Q)
p(29, "11", [("JL113027", "")], 1, "Aba do suporte da pedaleira direita", "Proteção de plástico.", sis=Q)
p(29, "12", [("KADE0610", "flangeado pequeno"), ("KAET0610", "BS IV")], 4, "Parafuso flangeado pequeno", "Fixação.", sis=Q)
p(29, "13", [("DT113015", "")], 1, "Placa de trava direita", "Trava da pedaleira direita.", sis=Q)
p(29, "14", [("52JL0158", "pedaleira principal esquerda, cor metálica")], 1, "Pedaleira do piloto esquerda (conjunto)", "Apoio do pé do piloto, lado esquerdo.", principal=True, sis=Q)
p(29, "15", [("JL113034", ""), ("JL113057", "BS IV")], 1, "Suporte da pedaleira esquerda (holder)", "Suporte da pedaleira do piloto, lado esquerdo.", sis=Q)
p(29, "16", [("JL113013", "")], 1, "Suporte da pedaleira do garupa, esquerdo", "Suporte do lado esquerdo.", sis=Q)
p(29, "17", [("JL113017", ""), ("56JL0101", "prata Moon Light; Ref. Cir. IB-82")], 1, "Pedaleira do garupa esquerda (conjunto)", "Apoio do pé do garupa, lado esquerdo.", principal=True, sis=Q)
p(29, "18", [("DT113014", "")], 1, "Placa de trava esquerda", "Trava da pedaleira esquerda.", sis=Q)
p(29, "19", [("JL113026", "")], 1, "Aba do suporte da pedaleira esquerda", "Proteção de plástico.", sis=Q)
p(29, "20", [("JL113033", "")], 1, "Suporte do interruptor do freio traseiro", "Suporte do interruptor do pedal.", sis=Q)
p(29, "21", [("JL113038", "")], 1, "Parafuso da pedaleira", "Parafuso de pivô da pedaleira.", sis=Q)
p(29, "22", [("39105515", "M10")], 1, "Porca sextavada com flange M10", "Fixação.", sis=Q)
p(29, "23", [("JZ113061", "")], 2, "Borracha de apoio da pedaleira", "Borracha de apoio do pé.", sis=Q)
# ---- Prancha 30 · Para-lamas dianteiro e traseiro
p(30, "1", [("JL113834", "")], 1, "Suporte da braçadeira da mangueira", "Suporte da mangueira do freio.", sis=Q)
p(30, "2", [("JL181405", "")], 1, "Paralama dianteiro (mud flap front)", "Cobre a roda dianteira.", principal=True, sis=Q)
p(30, "3", [("KBBA0512", "")], 6, "Parafuso de cabeça panela cruzada", "Fixação do paralama (6 unidades).", sis=Q)
p(30, "4", [("39032615", "")], 6, "Porca Nyloc", "Fixação do paralama (6 unidades).", sis=Q)
p(30, "5", [("DS161125", "")], 1, "Guia de cabo", "Guia do cabo.", sis=Q)
p(30, "6", [("DS161069", "")], 1, "Prego da guia de cabo", "Fixação da guia.", sis=Q)
p(30, "7", [("JL181402", ""), ("JL181464", "suporte do paralama; Ref. Cir. IB-266")], 1, "Suporte de reforço do paralama", "Reforço do paralama dianteiro.", sis=Q)
p(30, "8", [("39194604", "")], 4, "Parafuso flangeado", "Fixação do paralama (4 unidades).", sis=Q)
p(30, "9", [("JL181411", ""), ("DT181434", "Ref. Cir. IB-266")], 2, "Arruela-copo da fixação do paralama", "Arruela de apoio.", sis=Q)
p(30, "10", [("KACH0616", ""), ("KACA0520", "Ref. Cir. IB-266")], 2, "Parafuso Allen", "Fixação do paralama.", sis=Q)
p(30, "11", [("JL131812", "")], 1, "Braçadeira da mangueira do freio", "Prende a mangueira ao paralama.", sis=Q)
p(30, "12", [("39024211", "não ilustrado")], 6, "Arruela lisa", "Calço (6 unidades).", sis=Q)
p(30, "13", [("JL181468", "Ref. Cir. IB-266")], 2, "Luva do paralama dianteiro", "Luva de fixação.", sis=Q)
p(30, "14", [("DJ161091", "Ref. Cir. IB-266")], 4, "Passa-fio do paralama dianteiro", "Borracha (4 unidades).", sis=Q)
p(30, "15", [("DT181435", "não ilustrado; Ref. Cir. IB-266")], 2, "Passa-fio do paralama dianteiro", "Borracha (2 unidades).", sis=Q)
# ---- Prancha 31 · Cavaletes
p(31, "1", [("36JL0025", "kit; como acessório")], 1, "Cavalete central (kit)", "Cavalete central (acessório da NS200).", principal=True, sis=Q)
p(31, "2", [("DG161124", "")], 1, "Amortecedor do cavalete central", "Borracha do cavalete.", sis=Q)
p(31, "3", [("JL113210", "")], 2, "Bucha do cavalete central esquerda", "Bucha do pivô.", sis=Q)
p(31, "4", [("39194104", "M8")], 1, "Parafuso flangeado M8", "Fixação.", sis=Q)
p(31, "5", [("39194604", "M8 × 1,25")], 1, "Parafuso sextavado M8 × 1,25", "Fixação.", sis=Q)
p(31, "6", [("39246904", "")], 1, "Parafuso flangeado", "Fixação.", sis=Q)
p(31, "7", [("JL113207", "")], 1, "Mola do cavalete central", "Recolhe o cavalete.", sis=Q)
p(31, "8", [("JL113212", "")], 1, "Capa da mola do cavalete central", "Capa da mola.", sis=Q)
p(31, "9", [("JL113201", "")], 1, "Cavalete lateral (conjunto)", "Apoia a moto de lado; recolhe com mola.", principal=True, sis=Q)
p(31, "10", [("JL401402", "")], 1, "Interruptor do cavalete lateral", "Corta a partida com o cavalete abaixado e a marcha engatada.", principal=True, sis=E)
p(31, "11", [("39042215", "Nyloc M10")], 1, "Porca Nyloc M10", "Fixação.", sis=Q)
p(31, "12", [("DF161102", "")], 1, "Parafuso de fixação do cavalete lateral", "Prende o suporte do cavalete lateral.", sis=Q)
p(31, "13", [("39206004", "")], 1, "Parafuso flangeado", "Fixação.", sis=Q)
p(31, "14", [("JL403600", "")], 1, "Ímã (magnet) do interruptor", "Ímã que aciona o interruptor do cavalete lateral.", sis=E)
p(31, "15", [("JL113209", "")], 1, "Mola do cavalete lateral", "Recolhe o cavalete lateral.", sis=Q)
p(31, "16", [("DH161146", "")], 1, "Capa da mola do cavalete lateral", "Capa da mola.", sis=Q)
p(31, "17", [("52JL0072", "")], 1, "Suporte do cavalete lateral", "Suporte no quadro.", sis=Q)
# ---- Prancha 41 · Tampas do radiador
p(41, "1", [("JL181019", ""), ("JL181229", "BS IV")], 1, "Tampa do radiador direita (shroud)", "Carenagem lateral do radiador, lado direito.", principal=True, sis=Q)
p(41, "2", [("KBUB0512", "")], 4, "Parafuso Truss", "Fixação (4 unidades).", sis=Q)
p(41, "3", [("JW181236", "M5")], 4, "Porca de clipe M5", "Fixação (4 unidades).", sis=Q)
p(41, "4", [("KBUA0612", "")], 4, "Parafuso Truss", "Fixação (4 unidades).", sis=Q)
p(41, "5", [("39167204", "M6 × 16")], 2, "Parafuso flangeado M6 × 16", "Fixação.", sis=Q)
p(41, "6", [("JL181232", "")], 1, "Suporte da tampa do radiador, direito", "Suporte da tampa.", sis=Q)
p(41, "7", [("39214124", "não metálica")], 4, "Arruela redonda não metálica", "Calço (4 unidades).", sis=Q)
p(41, "8", [("JL181017", ""), ("JL181226", "BS IV")], 1, "Tampa do radiador esquerda (shroud)", "Carenagem lateral do radiador, lado esquerdo.", principal=True, sis=Q)
p(41, "9", [("DJ181065", "M5")], 4, "Porca de clipe M5", "Fixação (4 unidades).", sis=Q)
p(41, "10", [("JB181223", "")], 2, "Borracha de acabamento", "Acabamento da moldura.", sis=Q)
# ---- Prancha 50 · Protetor inferior (belly pan)
p(50, "1", [("JL181307", "")], 1, "Suporte do protetor inferior (belly pan)", "Estrutura de tubo que prende o protetor inferior sob o motor.", principal=True, sis=Q)
p(50, "2", [("JY181255", "")], 8, "Arruela de tampa de ponta", "Arruela de acabamento (8 unidades).", sis=Q)
p(50, "3", [("KBUA0620", "")], 4, "Parafuso Truss", "Fixação do protetor (4 unidades).", sis=Q)
p(50, "4", [("KADF0612", "")], 2, "Parafuso flangeado M6 × 12", "Fixação do suporte (2 unidades).", sis=Q)
p(50, "5", [("KADF0680", "")], 1, "Parafuso flangeado M6 × 80", "Fixação do suporte.", sis=Q)

SIS = {2: M, 25: Q, 29: Q, 30: Q, 31: Q, 41: Q, 50: Q}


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
    print(len(f), "fichas do lote 13")
