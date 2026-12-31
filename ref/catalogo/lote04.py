"""Lote 4 da F8 (arrefecimento): transcrição das pranchas 13 e 15 e dos itens de arrefecimento da prancha 3 do catálogo de peças
da Bajaj (manuais/bajaj-pulsar-ns200-parts-manual.pdf, Pulsar 200 NS/AS BS IV) para dados/catalogo/arrefecimento.json.
Os itens do balanceador (prancha 13) vão para o sistema do motor.

Uso: python3 ref/catalogo/lote04.py  (idempotente). Mesmas regras dos lotes anteriores: linhas só da AS 200 ficam de fora;
"BS IV", "Ref. Cir." e "alternate" entram como código alternativo da mesma ficha; peças já existentes (P10.2) recebem código, prancha e item.
"""
import json
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[2]
CAT = "manuais/bajaj-pulsar-ns200-parts-manual.pdf"
VAR = "Pulsar 200 NS/AS BS IV (carburada)"
IMG = {3: "p03-cabecote.jpg", 13: "p13-balanceador-bomba-agua.jpg", 15: "p15-radiador.jpg"}

L = []
def p(pr, it, cods, q, nome, funcao, idg=None, troca=False, principal=False, sis=None):
    L.append(dict(pr=pr, it=it, cods=cods, q=q, nome=nome, funcao=funcao, idg=idg, troca=troca, principal=principal, sis=sis))

M = "sis.motor"
# ---- Prancha 3 · Cabeçote (só os itens do arrefecimento)
p(3, "11", [("JL511029", "")], 1, "Tampa do termostato", "Fecha a caixa do termostato no cabeçote e leva a mangueira ao radiador.", "arref.tampa_termostato", principal=True)
p(3, "12", [("JL601237", "")], 1, "Termostato (conjunto)", "Válvula que abre com o líquido quente e manda o fluxo ao radiador.", "arref.termostato", principal=True)
p(3, "12A", [("JL601225", "não ilustrado")], 1, "Vedação do termostato", "Veda o termostato na caixa.", troca=True)
p(3, "13", [("JG351400", "")], 1, "Sensor de temperatura do líquido", "Mede a temperatura do líquido para o painel e a ECU.", "arref.sensor_temperatura", principal=True)
# ---- Prancha 13 · Balanceador e bomba d'água
p(13, "1", [("JL531213", "não vendido separado (N.S.)"), ("JL531205", "balanceador integral; Ref. Cir. IB-214")], 1, "Balanceador (conjunto)", "Eixo com contrapeso que anula parte da vibração do pistão; gira acionado pelo virabrequim.", principal=True, sis=M)
p(13, "2", [("59200036", "rolamento 6203/HN3C3D8")], 2, "Rolamento do balanceador (6203)", "Apoia o eixo do balanceador.", sis=M)
p(13, "3", [("JG531211", ""), ("JL531203", "Ref. Cir. IB-214")], 1, "Bucha da engrenagem movida do balanceador", "Bucha sob a engrenagem movida.", sis=M)
p(13, "4", [("JG531212", "")], 1, "Anel O da engrenagem movida do balanceador", "Veda a bucha da engrenagem movida.", troca=True, sis=M)
p(13, "5", [("JG531215", "2,5 mm")], 1, "Arruela de 2,5 mm do balanceador", "Calço axial no eixo do balanceador.", sis=M)
p(13, "6", [("JG601005", "")], 1, "Porca de cúpula (eixo da bomba d'água)", "Prende o rotor da bomba d'água no eixo.")
p(13, "7", [("JG531207", "")], 1, "Engrenagem movida do balanceador", "Engrenagem que recebe o movimento do virabrequim e gira o balanceador e a bomba d'água.", principal=True, sis=M)
p(13, "8", [("DS101154", "")], 1, "Chaveta", "Trava a engrenagem no eixo.", sis=M)
p(13, "9", [("DH101048", ""), ("LDB00051", "arruela lisa; BS IV")], 1, "Arruela especial (eixo de comando)", "Arruela de trava da engrenagem.", sis=M)
p(13, "10", [("DK101386", "M8 × 40, pré-revestido"), ("LAC00086", "parafuso sextavado interno; BS IV")], 1, "Parafuso Allen M8 × 40 pré-revestido", "Prende o balanceador.", sis=M)
p(13, "11", [("JG601013", "rotor da bomba d'água")], 1, "Rotor da bomba d'água", "Hélice que empurra o líquido pelo motor e pelo radiador.", "arref.bomba", principal=True)
p(13, "12", [("JL601005", "")], 1, "Tampa da bomba d'água", "Caixa da bomba, com as bocas de entrada e saída.", principal=True)
p(13, "13", [("JG601012", "")], 1, "Anel O da tampa da bomba d'água", "Veda a tampa da bomba na carcaça.", troca=True)
p(13, "14", [("KAEQ0620", "")], 5, "Parafuso sextavado M6 × 20 (tampa da bomba)", "Prende a tampa da bomba d'água (5 unidades).")
p(13, "15", [("39166511", "6 mm")], 1, "Arruela de vedação 6 mm", "Veda o parafuso do dreno.", troca=True)
p(13, "16", [("39260607", "não ilustrado")], 2, "Pino paralelo", "Centra a tampa da bomba.")
p(13, "17", [("KADQ0606", "flangeado, pré-revestido")], 1, "Parafuso flangeado M6 (dreno da bomba)", "Dreno do líquido na tampa da bomba.")
# ---- Prancha 15 · Radiador
p(15, "1", [("JL601210", "")], 1, "Carenagem do radiador (cowl)", "Carenagem de plástico que conduz o ar ao radiador.")
p(15, "2", [("DJ181065", "porca de pressão M6")], 3, "Porca de pressão M6", "Fixa a carenagem do radiador.")
p(15, "3", [("JL181256", "")], 3, "Passa-fio da carenagem do radiador", "Coxim de borracha da fixação.")
p(15, "4", [("JL601231", "")], 3, "Luva de fixação da carenagem", "Luva de montagem.")
p(15, "5", [("39194404", "Ø6 × 12")], 3, "Parafuso flangeado Ø6 × 12", "Fixa a carenagem do radiador.")
p(15, "6", [("JL601000", "")], 1, "Mangueira do termostato ao radiador", "Leva o líquido quente da tampa do termostato ao radiador.", "arref.mangueira_termostato_radiador", principal=True)
p(15, "7", [("JG601234", "")], 2, "Abraçadeira da mangueira do radiador", "Aperta as mangueiras.")
p(15, "8", [("JG601209", "Ø19,8")], 2, "Abraçadeira Ø19,8", "Aperta as mangueiras.")
p(15, "9", [("JL601220", "")], 1, "Mangueira do radiador ao tubo em T", "Retorno do radiador para a bomba.", "arref.mangueira_radiador_t", principal=True)
p(15, "10", [("JL601219", "")], 1, "Mangueira da derivação (by-pass) à bomba", "Leva o líquido do termostato à bomba sem passar pelo radiador, com o motor frio.", "arref.mangueira_derivacao", principal=True)
p(15, "11", [("JL601212", "Ø19")], 1, "Abraçadeira Ø19", "Aperta as mangueiras.")
p(15, "12", [("JL601228", "")], 1, "Tubo em T (conjunto)", "Junta o retorno do radiador e a derivação antes da bomba.", "arref.tubo_t", principal=True)
p(15, "13", [("LJA00005", "")], 1, "Anel O do tubo de líquido", "Veda o tubo em T na bomba.", troca=True)
p(15, "14", [("DJ101302", "alternativo"), ("LAE00041", "parafuso flangeado; BS IV")], 2, "Parafuso sextavado do tubo em T", "Prende o tubo em T.")
p(15, "15", [("JL601200", "")], 1, "Radiador (conjunto)", "Troca calor do líquido com o ar; leva a ventoinha e a tampa de pressão.", "arref.radiador", principal=True)
p(15, "16", [("JG601237", "")], 1, "Ventoinha do radiador", "Ventoinha elétrica que força o ar pelo radiador quando o líquido passa do limite.", "arref.ventoinha", principal=True)
p(15, "17", [("JG601235", "metálica")], 1, "Tampa de pressão do radiador", "Mantém o sistema pressurizado e alivia o excesso para o reservatório.", "arref.tampa", principal=True)
p(15, "18", [("JG601211", "")], 1, "Tampa do reservatório de expansão", "Fecha o reservatório.")
p(15, "19", [("JL601215", "")], 2, "Abraçadeira do reservatório", "Aperta as mangueiras do reservatório.")
p(15, "20", [("JG171029", "abraçadeira de mola 10 mm")], 3, "Abraçadeira de mola 10 mm", "Aperta as mangueiras do reservatório.")
p(15, "21", [("JL601235", "")], 1, "Reservatório de expansão (conjunto)", "Recebe o líquido que dilata e devolve quando esfria.", "arref.reservatorio", principal=True)
p(15, "22", [("DJ181065", "porca de pressão M6")], 2, "Porca de pressão M6 (reservatório)", "Fixa o reservatório.")
p(15, "23", [("KADF0616", "")], 2, "Parafuso flangeado do reservatório", "Prende o reservatório.")
p(15, "24", [("JL601227", "")], 1, "Mangueira do gargalo ao reservatório", "Liga o gargalo do radiador ao reservatório.", "arref.mangueira_reservatorio", principal=True)   # P83: estava com o item 25
p(15, "25", [("JL601214", "")], 1, "Mangueira de respiro do reservatório", "Sai do bico de cima do reservatório e deixa entrar e sair o ar; não liga ao radiador.")
p(15, "26", [("LAD00040", "M6 × 6")], 3, "Parafuso flangeado M6", "Fixação do radiador.")
p(15, "27", [("39270411", "arruela de mola")], 4, "Arruela de mola", "Trava de parafuso.")
p(15, "28", [("JG581014", "")], 4, "Silent block (coxim)", "Coxim de borracha da fixação do radiador (4 unidades).")
p(15, "29", [("JG601230", "")], 1, "Anel O do reservatório", "Veda o reservatório.", troca=True)
p(15, "30", [("39270411", "arruela lisa")], 4, "Arruela lisa", "Calço de fixação.")
p(15, "31", [("JL601216", "")], 2, "Coxim de borracha do radiador", "Amortece a fixação do radiador no quadro.")
p(15, "32", [("JL601234", "")], 1, "Núcleo do radiador", "Colmeia de tubos e aletas (peça de reposição do radiador).", principal=True)

SIS = {3: "sis.arrefecimento", 13: "sis.arrefecimento", 15: "sis.arrefecimento"}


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
    print(len(f), "fichas do lote 4")
