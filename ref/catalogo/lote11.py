"""Lote 11 da F8 (rodas e pneus, guidão, garfo B e painel): transcrição das pranchas 32 (pneu e aro), 39 (guidão), 40 A (garfo, continuação)
e 47 (painel) do catálogo de peças da Bajaj (manuais/bajaj-pulsar-ns200-parts-manual.pdf, Pulsar 200 NS/AS BS IV).

As imagens foram extraídas do PDF em 1400 × 990 (página = prancha + 14 até a 40; + 15 depois; a 40 A é a página 55). Na ficha, a 40 A vira
prancha 40, item "N (prancha 40 A)", como a 56 A. Internamente é a 400, só para o código.

Uso: python3 ref/catalogo/lote11.py  (idempotente). Mesmas regras dos lotes anteriores.
"""
import json
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[2]
CAT = "manuais/bajaj-pulsar-ns200-parts-manual.pdf"
VAR = "Pulsar 200 NS/AS BS IV (carburada)"
IMG = {32: "p32-pneu-aro.jpg", 39: "p39-guidao.jpg", 400: "p40a-garfo-dianteiro-b.jpg", 47: "p47-painel.jpg"}

L = []
def p(pr, it, cods, q, nome, funcao, idg=None, troca=False, principal=False, sis=None):
    L.append(dict(pr=pr, it=it, cods=cods, q=q, nome=nome, funcao=funcao, idg=idg, troca=troca, principal=principal, sis=sis))

# ---- Prancha 32 · Pneu, câmara e aro
p(32, "1", [("DT131018", "100/80-17, sem câmara")], 1, "Pneu dianteiro 100/80-17 (sem câmara)", "Pneu dianteiro da NS200 (52P); referência do modelo de pneu das páginas E006 e E007.", principal=True, sis="sis.roda_d")
p(32, "2", [("DK151026", "")], 2, "Válvula do pneu sem câmara", "Bico de enchimento (1 em cada roda).", sis="sis.roda_d")
p(32, "3", [("JL131004", "aro 2,5 × 17")], 1, "Aro dianteiro 2,5 × 17", "Aro de liga leve da roda dianteira (o mesmo código da roda completa da prancha 33).", principal=True, sis="sis.roda_d")
p(32, "4", [("JL131209", "aro 3,5 × 17")], 1, "Aro traseiro 3,5 × 17", "Aro de liga leve da roda traseira.", "roda.t", principal=True, sis="sis.roda_t")
p(32, "5", [("DT131222", "130/70-17")], 1, "Pneu traseiro 130/70-17", "Pneu traseiro da NS200 (62P).", principal=True, sis="sis.roda_t")
# ---- Prancha 39 · Guidão
D = "sis.direcao"
p(39, "1", [("JL151021", "")], 1, "Tubo do guidão esquerdo (conjunto)", "Semiguidão esquerdo.", "direcao.guidao", principal=True, sis=D)
p(39, "2", [("JL151026", ""), ("56JL315X", "preto fosco; Ref. Cir. IB-82")], 1, "Suporte do guidão esquerdo (holder)", "Prende o semiguidão esquerdo à mesa.", sis=D)
p(39, "2A", [("JL151038", "")], 4, "Anel O do suporte do guidão", "Vedação (4 unidades).", troca=True, sis=D)
p(39, "3", [("39118011", "")], 2, "Arruela lisa", "Arruela do parafuso do suporte.", sis=D)
p(39, "4", [("LAC00020", "M8 × 1,25 × 55")], 2, "Parafuso Allen M8 × 1,25 × 55", "Prende o suporte do guidão.", sis=D)
p(39, "5", [("JL151028", "")], 2, "Tampão do suporte do guidão", "Acabamento do suporte.", sis=D)
p(39, "6", [("JL151030", ""), ("56JL325X", "preto fosco; Ref. Cir. IB-82")], 1, "Suporte do guidão direito (holder)", "Prende o semiguidão direito à mesa.", sis=D)
p(39, "7", [("JL151034", "")], 1, "Tubo do guidão direito (conjunto)", "Semiguidão direito.", principal=True, sis=D)
p(39, "8", [("DG181008", "")], 4, "Parafuso Allen", "Fixação do suporte do guidão (4 unidades).", sis=D)
p(39, "9", [("JL151035", "")], 2, "Contrapeso do guidão", "Peso na ponta que reduz a vibração.", sis=D)
p(39, "10", [("39242704", "M6")], 2, "Parafuso Allen M6 do contrapeso", "Prende o contrapeso.", sis=D)
p(39, "11", [("DJ191082", "conjunto"), ("JL161013", "conjunto; BS IV")], 1, "Manete da embreagem com suporte (conjunto)", "Alavanca da embreagem no lado esquerdo.", principal=True, sis=D)
p(39, "12", [("DJ191083", "com o novo interruptor da embreagem")], 1, "Manete da embreagem (para o novo interruptor)", "Alavanca da embreagem.", sis=D)
p(39, "13", [("DJ201246", "6 A, com diodo; não ilustrado")], 1, "Interruptor da embreagem (6 A, com diodo)", "Só deixa dar partida com a embreagem puxada.", principal=True, sis="sis.eletrica")
p(39, "14", [("JL161003", "")], 1, "Manopla esquerda", "Punho esquerdo.", sis=D)
p(39, "15", [("JL161008", "")], 1, "Manopla do acelerador (conjunto)", "Punho direito, que gira para acelerar.", sis=D)
p(39, "16", [("DH191017", "não ilustrado")], 1, "Tubo do acelerador (throttle pipe)", "Tubo interno do punho do acelerador.", sis=D)
p(39, "17", [("JL151023", "não ilustrado"), ("JL232605", "com tampa do tanque; BS IV")], 1, "Chave 3 em 1 (ignição, tanque e banco)", "Mesma chave para ignição/direção, tampa do tanque e banco.", sis="sis.eletrica")
p(39, "18", [("JL401403", "")], 1, "Chave de ignição", "Liga a ignição e trava a direção.", principal=True, sis="sis.eletrica")
p(39, "19", [("JL401400", "")], 1, "Comando do lado esquerdo", "Seta, farol alto, buzina e luz de passagem.", principal=True, sis="sis.eletrica")
p(39, "20", [("JL401401", ""), ("JL401405", "com luz sempre acesa (AHO); BS IV")], 1, "Comando do lado direito", "Partida e parada do motor, luzes.", principal=True, sis="sis.eletrica")
p(39, "21", [("JL231601", "")], 1, "Retrovisor direito (conjunto)", "Espelho do lado direito.", sis=D)
p(39, "22", [("JL231600", "")], 1, "Retrovisor esquerdo (conjunto)", "Espelho do lado esquerdo.", sis=D)
p(39, "23", [("DS191052", "BS IV")], 1, "Coifa da manete esquerda", "Borracha da manete.", sis=D)
# ---- Prancha 40 A · Garfo (continuação) — versão BS IV com ABS
p(400, "21", [("JC181022", "")], 4, "Cobertura de borracha (Cove Trail B)", "Cobertura do garfo.", sis=D)
p(400, "22", [("JL151037", "")], 1, "Mesa inferior (conjunto)", "Mesa de baixo com a coluna de direção.", "direcao.mesa_inferior", principal=True, sis=D)
p(400, "23", [("DK181025", "")], 2, "Arruela de pressão", "Fixação da mesa.", sis=D)
p(400, "24", [("DK181028", "")], 2, "Parafuso", "Fixação da mesa.", sis=D)
p(400, "25", [("DG181008", "")], 2, "Parafuso Allen", "Fixação da mesa.", sis=D)
p(400, "26", [("JL151036", "")], 1, "Parafuso superior da direção (steering top bolt)", "Prende a mesa superior na coluna.", sis=D)
p(400, "27", [("JL121007", "perna esquerda K16A-ABS; BS IV")], 1, "Perna esquerda do garfo (conjunto, versão ABS)", "Perna do garfo da versão com ABS (a prancha não diz se é convencional ou invertida).", principal=True, sis=D)
p(400, "28", [("JL121006", "perna direita K16A-ABS; BS IV")], 1, "Perna direita do garfo (conjunto, versão ABS)", "Perna do garfo da versão com ABS.", principal=True, sis=D)
# ---- Prancha 47 · Painel (velocímetro)
E = "sis.eletrica"
p(47, "1", [("JL402400", ""), ("JL402405", "Ref. Cir. IB-74"), ("JL402412", "BS IV")], 1, "Painel / velocímetro (conjunto)", "Instrumentos da carburada (velocímetro e luzes); a BR tem painel LCD com Bluetooth.", "eletrica.painel", principal=True, sis=E)
p(47, "2", [("JG181238", "")], 3, "Coxim do painel", "Borracha de fixação do painel (3 unidades).", sis=E)
p(47, "3", [("39029115", "M5 × 0,8"), ("KCAA0504", "porca grossa")], 3, "Porca sextavada M5", "Fixação do painel (3 unidades).", sis=E)
p(47, "4", [("JL181241", "")], 1, "Aba do painel (speedo flap, conjunto)", "Moldura de plástico em volta do painel.", sis=E)
p(47, "5", [("JB181223", ""), ("DK161209", "fita; BS IV")], 2, "Borracha de acabamento da aba", "Acabamento da moldura (2 unidades).", sis=E)
p(47, "6", [("KACH0514", "M5 × 14")], 4, "Parafuso Allen M5 × 14", "Fixação do painel (4 unidades).", sis=E)
p(47, "7", [("LDB00007", "")], 3, "Arruela lisa", "Calço da fixação.", sis=E)
p(47, "8", [("JL402403", "não ilustrado; para JL402400")], 1, "Chicote do painel", "Chicote que liga o painel ao chicote principal.", sis=E)

SIS = {32: "sis.roda_d", 39: "sis.direcao", 400: "sis.direcao", 47: "sis.eletrica"}


def montar():
    # Todos os arquivos do catálogo: uma peça do lote pode já ser do grafo em outro sistema (o disco traseiro, desde a P10.1, é do freio traseiro).
    arqs = {json.loads(a.read_text())["sistema"]: json.loads(a.read_text()) for a in (RAIZ / "dados" / "catalogo").glob("*.json")}
    por_id = {f["id"]: (s, f) for s, a in arqs.items() for f in a["pecas"]}
    feitas = set()
    for x in L:
        sis = x["sis"] or SIS[x["pr"]]
        pl = str(x["pr"])
        pl = "40 A" if x["pr"] == 400 else str(x["pr"])
        fid = x["idg"] or (f"p40a.{x['it'].lower()}" if x["pr"] == 400 else f"p{x['pr']:02d}.{x['it'].lower()}")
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
        f["catalogo"] = {"prancha": 40 if x["pr"] == 400 else x["pr"], "item": (x["it"] + " (prancha 40 A)") if x["pr"] == 400 else x["it"], "quantidade": x["q"]}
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
    print(len(f), "fichas do lote 11")
