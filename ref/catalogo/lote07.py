"""Lote 7 da F8 (alimentação e cabos): transcrição das pranchas 19 (carburador), 20 (caixa do filtro de ar) e 48 (cabos de comando) do
catálogo de peças da Bajaj (manuais/bajaj-pulsar-ns200-parts-manual.pdf, Pulsar 200 NS/AS BS IV) para dados/catalogo/.

ATENÇÃO: a prancha 19 é do CARBURADOR da NS200 carburada; a Dominar BR é injetada (corpo de borboleta e injetor, P10.5). As fichas dela
valem como referência da carburada e levam a pendência de achar o equivalente da injeção (corpo de borboleta JL611205 e injetor JG611007,
da bajajmatriz.com, sem cota). A caixa do filtro (prancha 20) e os cabos (48) podem diferir na FI e levam o mesmo aviso de variante.

Uso: python3 ref/catalogo/lote07.py  (idempotente). Mesmas regras dos lotes anteriores.
"""
import json
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[2]
CAT = "manuais/bajaj-pulsar-ns200-parts-manual.pdf"
VAR = "Pulsar 200 NS/AS BS IV (carburada)"
IMG = {19: "p19-carburador.jpg", 20: "p20-filtro-ar.jpg", 48: "p48-cabos-comando.jpg"}

L = []
def p(pr, it, cods, q, nome, funcao, idg=None, troca=False, principal=False, sis=None):
    L.append(dict(pr=pr, it=it, cods=cods, q=q, nome=nome, funcao=funcao, idg=idg, troca=troca, principal=principal, sis=sis))

# ---- Prancha 19 · Carburador (da carburada; a BR é injetada)
p(19, "1", [("JL581201", ""), ("JL581215", "versão EVAP sem TPS; BS IV Nepal/Bangladesh"), ("JL581217", "sem EVAP e sem TPS; BS IV")], 1, "Carburador (conjunto, carburada)", "Mistura ar e gasolina na carburada; na Dominar BR é substituído pelo corpo de borboleta e pelo injetor.", principal=True)
p(19, "2", [("JL581300", "")], 1, "Abraçadeira do duto do carburador", "Prende o carburador ao filtro de ar.")
p(19, "3", [("JL511016", "")], 1, "Luva de borracha da admissão (insulator)", "Liga o carburador (ou o corpo de borboleta) ao cabeçote.", "injecao.coletor")
p(19, "4", [("JL581027", "")], 1, "Abraçadeira da luva", "Prende a luva de borracha.")
p(19, "5", [("36JL0019", "kit")], 1, "Kit de giclês P200", "Giclês do carburador.")
p(19, "6", [("36JL0020", "kit")], 1, "Kit do parafuso VC P200", "Parafuso de controle de vácuo.")
p(19, "7", [("36JL0021", "kit")], 1, "Kit do parafuso da marcha lenta", "Regula a mistura da marcha lenta.")
p(19, "8", [("36JL0022", "kit")], 1, "Kit da válvula de pistão P200", "Válvula de pistão (slide) do carburador.")
p(19, "9", [("36JL0024", "kit")], 1, "Kit da agulha do giclê (peças)", "Agulha e peças do giclê.")
p(19, "10", [("36JL0023", "kit")], 1, "Kit de juntas e anéis O P200", "Juntas do carburador.", troca=True)
p(19, "11", [("JA581314", "")], 1, "Parafuso de dreno", "Dreno da cuba.")
p(19, "12", [("CB121042", "")], 2, "Parafuso da cuba", "Prende a cuba do carburador.")
p(19, "13", [("DH121064", "")], 3, "Parafuso do eixo da agulha", "Fixação da agulha.")
p(19, "14", [("DH121063", "")], 1, "Agulha da boia", "Fecha a entrada de gasolina quando a cuba enche.")
p(19, "15", [("DK121047", "")], 1, "Agulha (conjunto)", "Conjunto da agulha.")
p(19, "16", [("39178001", "M5")], 2, "Parafuso de cabeça panela M5", "Fixação.")
p(19, "17", [("JD351800", "")], 1, "Sensor de posição da borboleta (TPS)", "Mede o ângulo da borboleta para a ECU (também existe na injeção).", "injecao.tps")
p(19, "18", [("JL581204", "")], 1, "Alavanca do afogador (choke)", "Alavanca do afogador do carburador.")
p(19, "19", [("JL581205", "")], 1, "Tubo de dreno do carburador", "Mangueira de dreno da cuba.")
p(19, "20", [("JL581206", "")], 1, "Tubo de respiro", "Mangueira de respiro do carburador.")
p(19, "21", [("DK121045", "")], 1, "Boia (conjunto)", "Boia que controla o nível de gasolina na cuba.")
p(19, "22", [("36JE0022", "kit")], 1, "Kit de anel O e junta", "Anel O e junta da cuba.", troca=True)
# ---- Prancha 20 · Caixa do filtro de ar
p(20, "1", [("JL581000", ""), ("JL581050", "com ar secundário (SAI); BS IV")], 1, "Caixa do filtro de ar (conjunto)", "Caixa que filtra o ar de admissão e o leva ao carburador ou ao corpo de borboleta.", "injecao.caixa_filtro_ar", principal=True)
p(20, "2", [("JL581023", "")], 1, "Tampa de cima da caixa (conjunto)", "Fecha a caixa por cima.")
p(20, "3", [("LBB00004", "Bt6 × 11L")], 6, "Parafuso Phillips de cabeça panela", "Prende a tampa de cima (6 unidades).")
p(20, "4", [("JL581025", "")], 1, "Vedação da tampa de cima", "Veda a tampa.", troca=True)
p(20, "5", [("JL581007", "")], 1, "Duto de entrada de ar", "Leva o ar externo à caixa.", principal=True)
p(20, "6", [("JL581024", "")], 1, "Tampa de baixo da caixa (conjunto)", "Parte de baixo da caixa do filtro.")
p(20, "7", [("JL581018", "")], 1, "Placa de fixação do filtro", "Prende o elemento do filtro na caixa.")
p(20, "8", [("JL581009", "")], 1, "Elemento do filtro de ar", "Elemento filtrante de papel.", troca=True, principal=True)
p(20, "9", [("KAEM0622", "")], 4, "Parafuso flangeado", "Fixação da placa do filtro (4 unidades).")
p(20, "10", [("JL581016", "")], 1, "Tubo do respiro (conjunto)", "Respiro do cárter para a caixa.")
p(20, "11", [("JL581015", "")], 1, "Tubo de dreno (conjunto)", "Dreno da caixa do filtro.")
p(20, "12", [("DG121002", "")], 2, "Abraçadeira", "Prende os tubos de dreno e respiro.")
p(20, "13", [("DS121126", "")], 1, "Bujão", "Fecha o dreno.")
p(20, "14", [("JL581010", "")], 1, "Tubo de ligação", "Liga a caixa ao carburador ou ao corpo de borboleta.")
p(20, "15", [("AP121064", "")], 1, "Abraçadeira do tubo de ligação", "Prende o tubo de ligação.")
p(20, "16", [("JL581004", "")], 1, "Corta-chamas (flame arrester)", "Evita retorno de chama à caixa.")
p(20, "17", [("KBQA3506", "")], 3, "Parafuso autoatarraxante de cabeça panela", "Fixação do corta-chamas.")
p(20, "18", [("KADM0610", "M6 × 10")], 1, "Parafuso flangeado M6 × 10 (fixação direita)", "Fixação do lado direito.")
p(20, "19", [("KADA0630", "M6 × 33")], 1, "Parafuso flangeado M6 × 33 (fixação direita)", "Fixação do lado direito.")
# ---- Prancha 48 · Cabos de comando
p(48, "1", [("JL161201", "")], 1, "Cabo do acelerador", "Liga a manopla do acelerador à borboleta.", "injecao.cabo_acelerador", principal=True, sis="sis.injecao")
p(48, "2", [("JL161200", "")], 1, "Cabo da embreagem", "Liga a manete da embreagem ao acionador na tampa.", principal=True, sis="sis.transmissao")
p(48, "3", [("JC151019", "")], 1, "Sensor de velocidade (conjunto)", "Leva o sinal de velocidade da roda ao painel.", sis="sis.eletrica")
p(48, "4", [("DK201098", "")], 1, "Sensor de velocidade (speedo sensor)", "Sensor do velocímetro.", sis="sis.eletrica")

SIS = {19: "sis.injecao", 20: "sis.injecao", 48: "sis.injecao"}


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
    print(len(f), "fichas do lote 7")
