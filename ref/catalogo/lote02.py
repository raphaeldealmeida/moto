"""Lote 2 da F8 (suspensão e quadro): transcrição das pranchas 27, 28 e 40 do catálogo de peças da Bajaj
(manuais/bajaj-pulsar-ns200-parts-manual.pdf, Pulsar 200 NS/AS BS IV) para dados/catalogo/.

Uso: python3 ref/catalogo/lote02.py  (idempotente: recria as fichas do lote e preserva lojas e fotos já gravadas).
Regras (as do lote 1): linhas só da AS 200 (quantidade "–" na coluna NS) ficam de fora; linhas "BS IV" e "Ref. Cir." entram como
código alternativo da mesma ficha; peças que já existem no grafo recebem código, prancha e item.
ATENÇÃO: a prancha 40 é do garfo CONVENCIONAL (37 mm) da carburada; a Dominar BR tem garfo invertido de 33 mm. As fichas dela
valem como referência da carburada e levam a pendência de achar o código do garfo USD (JL121032 na bajajmatriz.com, sem cota).
"""
import json
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[2]
CAT = "manuais/bajaj-pulsar-ns200-parts-manual.pdf"
VAR = "Pulsar 200 NS/AS BS IV (carburada)"
IMG = {27: "p27-chassi.jpg", 28: "p28-balanca-amortecedor.jpg", 40: "p40-garfo-dianteiro.jpg"}

L = []
def p(pr, it, cods, q, nome, funcao, idg=None, troca=False, principal=False):
    L.append(dict(pr=pr, it=it, cods=cods, q=q, nome=nome, funcao=funcao, idg=idg, troca=troca, principal=principal))

# ---- Prancha 27 · Quadro e acessórios do quadro (sis.quadro)
p(27, "1", [("JL111106", "conjunto completo"), ("JL111201", "Ref. Cir. IB-140"), ("JL111233", "versão EVAP; BS IV Nepal/Bangladesh")], 1, "Quadro (conjunto completo)", "Quadro perimetral de aço estampado: duas vigas ligam a coluna de direção à balança, pelos lados do motor.", principal=True)
p(27, "2", [("JL111103", "")], 2, "Tampa da ponta do tubo", "Tampa de plástico nas pontas dos tubos do quadro.")
p(27, "3", [("JL111081", "")], 1, "Suporte solto da bobina de ignição 1", "Fixa a bobina de ignição ao quadro.")
p(27, "4", [("JL111082", "")], 1, "Suporte solto da bobina de ignição 2", "Segunda parte do suporte da bobina de ignição.")
p(27, "5", [("39194404", "")], 4, "Parafuso flangeado", "Prende os suportes da bobina (4 unidades na NS).")
p(27, "6", [("JL111078", "")], 1, "Suporte da buzina (esquerdo)", "Fixa a buzina no quadro.")
p(27, "7", [("36JG0011", "kit")], 1, "Kit de rolamentos da coluna de direção", "Pistas e esferas da coluna de direção, em cima e embaixo.", "direcao.rolamentos", principal=True)
p(27, "8", [("JG581014", "")], 4, "Silent block (borracha de fixação)", "Coxim de borracha que prende peças ao quadro (4 unidades).")
p(27, "9", [("LAD00040", "")], 2, "Parafuso flangeado", "Fixação de peça no quadro (2 unidades).")
p(27, "10", [("PD151006", "")], 1, "Capa da pista da direção", "Pista superior da coluna de direção.")
p(27, "11", [("DK181075", "")], 1, "Porca da direção", "Aperta a pré-carga dos rolamentos da coluna.", troca=False)
p(27, "12", [("DT181322", "BS IV")], 1, "Bujão 1", "Tampa do quadro (versão BS IV).")
p(27, "13", [("DT113855", "BS IV")], 2, "Braçadeira", "Braçadeira do quadro (versão BS IV).")
# ---- Prancha 28 · Balança e amortecedor traseiro (sis.roda_t)
p(28, "1", [("JL122006", "")], 1, "Amortecedor traseiro (monoshock)", "Mola e amortecedor a gás (Nitrox) entre o quadro e a balança.", principal=True)
p(28, "2", [("LAC00019", "M10 × 1,25 × 55")], 2, "Parafuso com soquete M10 × 1,25 × 55", "Prende os olhais do amortecedor ao quadro e à balança.")
p(28, "3", [("JL122013", "conjunto")], 1, "Balança (conjunto)", "Braço oscilante que carrega a roda traseira e gira no pivô do quadro.", "quadro.balanca", principal=True)
p(28, "4", [("DG171016", "")], 2, "Luva", "Luva interna do pivô da balança.")
p(28, "5", [("DG171018", "")], 2, "Rolamento de agulhas", "Rolamento do pivô da balança.", principal=True)
p(28, "6", [("DG171019", "não ilustrado")], 4, "Retentor", "Veda os rolamentos do pivô (4 unidades).", troca=True)
p(28, "7", [("JL122002", "")], 2, "Tampa do tubo da balança", "Fecha as pontas do tubo do pivô.")
ESTICADOR = "Ajusta a folga da corrente. Com a porca do eixo solta, girar este caracol faz a borda, cada vez mais larga, apoiar no pino do braço da balança e empurrar o eixo para trás. Os dois lados têm de ficar na mesma marca, senão a roda sai torta."
p(28, "8", [("JL122001", "")], 1, "Esticador da corrente (esquerdo)", ESTICADOR)
p(28, "9", [("JL122009", "")], 1, "Esticador da corrente (direito)", ESTICADOR)
p(28, "10", [("JL122003", "")], 1, "Deslizador da corrente", "Protege a balança do atrito da corrente.")
p(28, "11", [("39045411", "")], 2, "Arruela lisa", "Calço do parafuso do deslizador.")
p(28, "12", [("39055302", "")], 2, "Parafuso autoatarraxante", "Prende o deslizador da corrente.")
p(28, "13", [("JL122004", "")], 2, "Espaçador do esticador da corrente", "Fica na janela da parede de dentro do braço, em volta do eixo, e anda com ele quando se ajusta a corrente. O aperto da porca passa por ele, entre o espaçador da roda e o braço.")
p(28, "14", [("JL122008", "")], 2, "Espaçador central da balança", "Espaçador dentro do tubo do pivô.")
p(28, "15", [("JL181224", "")], 1, "Passa-fio I", "Guia de chicote ou cabo na balança.")
p(28, "16", [("JL181225", "")], 1, "Passa-fio II", "Guia de chicote ou cabo na balança.")
p(28, "17", [("DG171015", ""), ("JL122026", "Ref. Cir. IB-173")], 1, "Eixo do pivô da balança", "Eixo que atravessa o quadro e a balança: é o pivô em torno do qual ela gira.", principal=True)
p(28, "18", [("JL111109", ""), ("DT113848", "Ref. Cir. IB-173")], 2, "Tampa do pivô da balança", "Tampa nas pontas do eixo do pivô.")
p(28, "19", [("39105315", "")], 1, "Porca do eixo do pivô", "Prende o eixo do pivô da balança.", troca=True)
# ---- Prancha 40 · Garfo dianteiro CONVENCIONAL (sis.direcao); a Dominar BR tem garfo invertido de 33 mm
p(40, "1", [("JL151024", "conjunto"), ("JL121005", "Ref. Cir. IB-266")], 1, "Garfo dianteiro (conjunto, convencional)", "Garfo telescópico convencional da carburada (37 mm): não é o da Dominar BR, que é invertido.", principal=True)
p(40, "2", [("JL151002", "esquerdo"), ("DT121048", "esquerdo")], 1, "Tubo externo esquerdo (convencional)", "Tubo externo do lado esquerdo, preso nas mesas.", principal=True)
p(40, "3", [("JL151003", "direito"), ("DT121040", "direito")], 1, "Tubo externo direito (convencional)", "Tubo externo do lado direito, preso nas mesas.", principal=True)
p(40, "4", [("DK181006", "M10 × 1,5 × 35")], 2, "Parafuso com soquete M10 × 1,5 × 35", "Parafuso do fundo do tubo, que prende o amortecedor interno.")
p(40, "5", [("DK181007", "")], 2, "Arruela de cobre", "Veda o parafuso do fundo do tubo.", troca=True)
p(40, "6", [("DK181021", "")], 2, "Guarda-pó interno", "Limpa o tubo deslizante.", troca=True)
p(40, "7", [("DK181018", "")], 2, "Arruela do retentor", "Apoio do retentor.")
p(40, "8", [("DK181019", "")], 2, "Retentor de óleo", "Veda o óleo do garfo.", troca=True)
p(40, "9", [("DK181017", "")], 2, "Bucha guia", "Guia do tubo deslizante dentro do tubo externo.")
p(40, "10", [("DK181020", "")], 2, "Batente do retentor", "Trava o retentor no tubo externo.")
p(40, "11", [("DK181015", "")], 2, "Arruela", "Arruela do conjunto interno.")
p(40, "12", [("JL151012", "")], 2, "Tubo espaçador", "Espaçador sobre a haste do amortecedor, junto da mola.")
p(40, "13", [("JL151004", ""), ("JL121008", "Ref. Cir. IB-266")], 2, "Tubo deslizante do garfo (convencional)", "Tubo interno que desliza no tubo externo e leva o eixo da roda.", principal=True)
p(40, "14", [("DK181009", "tampa de trava do óleo"), ("DK181010", "assento do tubo"), ("DK181012", "anel do pistão"), ("DK181013", "mola de retorno"), ("DK181011", "bucha lateral")], 2, "Cartucho amortecedor do garfo (peças)", "Haste, pistão, mola de retorno e buchas que dão o amortecimento do garfo.", principal=True)
p(40, "15", [("JL121001", "")], 2, "Mola principal do garfo (convencional)", "Mola que sustenta a moto na frente (uma por perna).", principal=True)
p(40, "16", [("DK181022", "")], 2, "Parafuso da tampa do garfo", "Fecha o topo do tubo e dá pré-carga na mola.")
p(40, "17", [("DK181023", "")], 2, "Anel O da tampa do garfo", "Veda a tampa do garfo.", troca=True)
p(40, "18", [("JL151032", ""), ("56JL335X", "preta; Ref. Cir. IB-82")], 1, "Mesa superior (convencional)", "Mesa de cima, que prende os dois tubos e o guidão.")
p(40, "19", [("JL181235", "")], 1, "Conjunto da carenagem do farol", "Carenagem do farol, presa no garfo.")
p(40, "20", [("JC181023", "")], 4, "Coxim de cobertura", "Borracha de cobertura (4 unidades).")

SIS = {27: "sis.quadro", 28: "sis.roda_t", 40: "sis.direcao"}


def montar():
    # Todos os arquivos do catálogo: uma peça do lote pode já ser do grafo em outro sistema (o disco traseiro, desde a P10.1, é do freio traseiro).
    arqs = {json.loads(a.read_text())["sistema"]: json.loads(a.read_text()) for a in (RAIZ / "dados" / "catalogo").glob("*.json")}
    por_id = {f["id"]: (s, f) for s, a in arqs.items() for f in a["pecas"]}
    feitas = set()
    for x in L:
        sis = SIS[x["pr"]]
        fid = x["idg"] or f"p{x['pr']:02d}.{x['it'].lower()}"
        cods = [{"codigo": c, "variante": VAR + (" · BS IV" if obs.startswith("BS IV") else ""), "status": "a confirmar",
                 "fonte": {"documento": CAT, "local": f"prancha {x['pr']}, item {x['it']}" + (f" ({obs})" if obs else "")}} for c, obs in x["cods"]]
        foto = {"arquivo": f"catalogo/fotos/{IMG[x['pr']]}", "tipo": "catalogo", "url": None, "documento": CAT,
                "local": f"prancha {x['pr']} (vista explodida e lista de peças)", "loja": None, "vendedor": None, "data": "2026-12-20"}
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
    print(len(f), "fichas do lote 2")
