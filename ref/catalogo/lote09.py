"""Lote 9 da F8 (freio dianteiro e EVAP): transcrição das pranchas 34 (cilindro mestre dianteiro), 35 (freio a disco dianteiro) e 21
(mecanismo EVAP) do catálogo de peças da Bajaj (manuais/bajaj-pulsar-ns200-parts-manual.pdf, Pulsar 200 NS/AS BS IV).

As pranchas 34 e 21 não tinham imagem separada: foram extraídas do PDF (página = prancha + 14) em 1400 × 990 para
manuais/img/pecas/ e lab/public/catalogo/fotos/. ATENÇÃO: o catálogo é da carburada, sem ABS e com disco de 260 mm; a Dominar BR tem
ABS de 2 canais e disco de 300 mm. As fichas dos freios levam o aviso de variante; os códigos da pinça e do mestre da FI com garfo
invertido (DK151031, DJ191056 etc. da bajajmatriz.com) seguem sem cota (P02).
A EVAP (prancha 21) só consta para a BS IV (quantidade "–" na AS), e na carburada liga o cânister ao carburador; na BR liga à injeção.

Uso: python3 ref/catalogo/lote09.py  (idempotente). Mesmas regras dos lotes anteriores.
"""
import json
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[2]
CAT = "manuais/bajaj-pulsar-ns200-parts-manual.pdf"
VAR = "Pulsar 200 NS/AS BS IV (carburada)"
IMG = {21: "p21-evap.jpg", 34: "p34-cilindro-mestre-dianteiro.jpg", 35: "p35-freio-dianteiro.jpg"}

L = []
def p(pr, it, cods, q, nome, funcao, idg=None, troca=False, principal=False, sis=None):
    L.append(dict(pr=pr, it=it, cods=cods, q=q, nome=nome, funcao=funcao, idg=idg, troca=troca, principal=principal, sis=sis))

# ---- Prancha 34 · Cilindro mestre dianteiro
p(34, "1", [("DJ191057", "")], 1, "Manete do freio dianteiro", "Alavanca da manopla direita que aciona o cilindro mestre.", "freio.d.manete", principal=True)
p(34, "2", [("DJ191029", "")], 1, "Parafuso do pivô da manete", "Pivô da manete no suporte.")
p(34, "3", [("DJ191030", "")], 1, "Porca do pivô da manete", "Porca do pivô.")
p(34, "4", [("36DH1902", "kit; impresso \"36 Dh19 02\"")], 1, "Kit do visor de nível do fluido", "Visor da janela do reservatório.")
p(34, "5", [("DJ191031", "")], 2, "Parafuso da tampa do reservatório", "Prende a tampa do reservatório (2 unidades).")
p(34, "6", [("DE191029", "")], 1, "Tampa do reservatório do mestre", "Fecha o reservatório do fluido.")
p(34, "7", [("DE191028", "")], 1, "Diafragma do reservatório", "Borracha que acompanha o nível do fluido e veda o reservatório.", troca=True)
p(34, "8", [("DJ191056", "com manete")], 1, "Cilindro mestre dianteiro (com manete)", "Gera a pressão do freio dianteiro com a manete.", "freio.d.cilindro_mestre", principal=True)
p(34, "9", [("DJ201109", "")], 1, "Interruptor do freio dianteiro", "Acende a luz de freio quando a manete é puxada.", principal=True)
p(34, "10", [("DE191010", "")], 4, "Arruela de cobre do banjo", "Veda os parafusos banjo (4 unidades).", troca=True)
p(34, "11", [("DK151069", "")], 2, "Parafuso banjo", "Liga a mangueira ao cilindro mestre e à pinça.", "freio.d.banjo")
p(34, "12", [("JL131802", ""), ("JL131919", "BS IV")], 1, "Mangueira do freio dianteiro (conjunto, carburada)", "Leva o fluido do mestre à pinça; na BR a linha passa pela unidade ABS (duas mangueiras).", principal=True)
p(34, "13", [("LAD00037", "M8 × 1 × 50")], 2, "Parafuso flangeado M8 × 50", "Prende a braçadeira do mestre ao guidão (2 unidades).")
p(34, "14", [("DJ191023", "kit maior M-1")], 1, "Kit de reparo maior do mestre", "Pistão, molas e vedações do mestre.", troca=True)
p(34, "15", [("DE191033", "braçadeira direita")], 1, "Braçadeira do mestre (lado direito)", "Prende o cilindro mestre ao guidão.")
# ---- Prancha 35 · Freio a disco dianteiro
p(35, "1", [("JL131804", "")], 1, "Pinça dianteira (conjunto, carburada)", "Pinça flutuante de 2 pistões.", "freio.d.pinca", principal=True)
p(35, "2", [("JL131806", "")], 1, "Parafuso sangrador", "Sangra o ar do fluido.", "freio.d.sangrador")
p(35, "3", [("DE151047", "")], 1, "Capa do sangrador", "Capa de proteção.")
p(35, "4", [("JL131807", "")], 1, "Coifa (boot)", "Protege o pino de deslizamento da pinça.")
p(35, "5", [("DE191033", "mola")], 1, "Mola do pino da pinça", "Mola do conjunto de pino (o catálogo repete o código da braçadeira do mestre).")
p(35, "6", [("JL131805", ""), ("JL131832", "jogo de pastilhas; modelo BS IV")], 1, "Pastilhas dianteiras", "Par de pastilhas do freio dianteiro.", "freio.d.pastilha_pistao", troca=True, principal=True)
p(35, "7", [("DJ151074", "kit menor")], 1, "Kit de reparo menor da pinça", "Vedações menores.", troca=True)
p(35, "8", [("DJ151075", "kit maior")], 1, "Kit de reparo maior da pinça", "Pistões, vedações de pistão e guarda-pó, capa do sangrador, coifa e isolante.", "freio.d.pistoes", troca=True, principal=True)
p(35, "9", [("JL131825", "")], 1, "Mola das pastilhas", "Mantém as pastilhas afastadas do disco.", "freio.d.mola")
# ---- Prancha 21 · EVAP (só BS IV)
E = "sis.injecao"
p(21, "1", [("JY171077", "BS IV")], 1, "Cânister (EVAP)", "Carvão ativo que guarda os vapores de gasolina do tanque.", "injecao.canister", principal=True)
p(21, "2", [("JZ171055", "BS IV")], 1, "Cinta do cânister", "Prende o cânister.")
p(21, "3", [("JL113830", "BS IV")], 1, "Suporte do cânister", "Suporte do cânister no quadro.")
p(21, "4", [("KAEA0612", "BS IV; flangeado pequeno")], 1, "Parafuso flangeado pequeno", "Fixação do suporte do cânister.")
p(21, "5", [("JY171070", "9 × 8,4; BS IV")], 2, "Abraçadeira de mola 9 × 8,4", "Aperta as mangueiras do EVAP.")
p(21, "6", [("JL171837", "BS IV")], 1, "Tubo do conector Y ao cânister", "Liga o conector Y ao cânister.")
p(21, "7", [("JY171090", "13 × 12; BS IV")], 5, "Abraçadeira de mola 13 × 12", "Aperta as mangueiras do EVAP.")
p(21, "8", [("JY113842", "BS IV")], 1, "Conector em Y", "Junta as linhas do tanque, do cânister e da válvula.")
p(21, "9", [("JF171607", "BS IV")], 1, "Tubo do conector ao bujão", "Liga o conector ao bujão de dreno.")
p(21, "10", [("JY171825", "BS IV")], 1, "Bujão de dreno do combustível", "Fecha o dreno do EVAP.")
p(21, "11", [("JY171069", "15 × 10; BS IV")], 1, "Abraçadeira de mola 15 × 10", "Aperta as mangueiras do EVAP.")
p(21, "12", [("JF171804", "BS IV")], 1, "Tubo do cânister ao conector", "Liga o cânister ao conector.")
p(21, "13", [("JF113838", "BS IV")], 1, "Suporte da válvula de purga", "Suporte da válvula de purga.")
p(21, "14", [("JH171048", "BS IV")], 1, "Coxim da válvula de purga", "Borracha da válvula de purga.")
p(21, "15", [("PD171616", "BS IV")], 1, "Válvula de purga", "Abre sob comando da ECU para queimar os vapores no motor.", "injecao.valvula_purga", principal=True)
p(21, "16", [("JF171807", "BS IV")], 1, "Tubo de dreno do cânister", "Dreno do cânister.")
p(21, "17", [("JG171029", "11,5 × 8,4; BS IV")], 2, "Abraçadeira de mola 11,5 × 8,4", "Aperta as mangueiras do EVAP.")
p(21, "18", [("JL171607", "BS IV")], 1, "Tubo da válvula de purga ao carburador", "Leva os vapores à admissão (na BR, ao corpo de borboleta).")
p(21, "19", [("JF171806", "BS IV")], 1, "Tubo do tanque ao conector Y", "Leva os vapores do tanque ao EVAP.")
p(21, "20", [("JD171059", "BS IV")], 1, "Bucha de borracha da tampa do EVAP", "Vedação de borracha.")
p(21, "21", [("DT113849", "BS IV")], 1, "Cinta", "Cinta de fixação.")

SIS = {21: "sis.injecao", 34: "sis.freio_d", 35: "sis.freio_d"}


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
    print(len(f), "fichas do lote 9")
