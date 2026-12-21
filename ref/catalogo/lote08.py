"""Lote 8 da F8 (roda dianteira, freio traseiro, farol e carenagem): transcrição das pranchas 33, 37, 38 e 51 do catálogo de peças da
Bajaj (manuais/bajaj-pulsar-ns200-parts-manual.pdf, Pulsar 200 NS/AS BS IV) para dados/catalogo/.

A prancha 35 (freio dianteiro) fica para o último lote: o catálogo local é da carburada, sem ABS nem disco de 300 mm.
O disco dianteiro (prancha 33, item 5) vai para a ficha freio.d.disco. As fichas da P10.1 (freio traseiro) e da P10.4 (farol) são completadas.

Uso: python3 ref/catalogo/lote08.py  (idempotente). Mesmas regras dos lotes anteriores.
"""
import json
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[2]
CAT = "manuais/bajaj-pulsar-ns200-parts-manual.pdf"
VAR = "Pulsar 200 NS/AS BS IV (carburada)"
IMG = {33: "p33-cubo-dianteiro.jpg", 37: "p37-freio-traseiro.jpg", 38: "p38-pedal-freio-traseiro.jpg", 51: "p51-farol-carenagem-ns.jpg"}

L = []
def p(pr, it, cods, q, nome, funcao, idg=None, troca=False, principal=False, sis=None):
    L.append(dict(pr=pr, it=it, cods=cods, q=q, nome=nome, funcao=funcao, idg=idg, troca=troca, principal=principal, sis=sis))

# ---- Prancha 33 · Cubo dianteiro (a carburada tem disco de 260 mm e sem ABS; a BR tem 300 mm com ABS)
p(33, "1", [("JL131004", "")], 1, "Roda dianteira (aro e cubo)", "Roda de liga leve do eixo dianteiro.", "roda.d", principal=True)
p(33, "2", [("JG131001", "")], 1, "Espaçador do cubo dianteiro", "Espaçador entre os rolamentos.")
p(33, "3", [("39224120", "")], 2, "Rolamento de esferas do cubo", "Apoia o cubo no eixo (2 rolamentos).", principal=True)
p(33, "4", [("DG151005", "")], 1, "Retentor do cubo", "Veda o rolamento do lado direito.", troca=True)
p(33, "5", [("JL131005", ""), ("52JL0141", "preto; Ref. Cir. IB-82")], 1, "Disco de freio dianteiro (carburada)", "Disco preso ao cubo, que a pinça aperta.", "freio.d.disco", principal=True)
p(33, "6", [("JD131811", "M8")], 6, "Parafuso especial M8 do disco", "Prende o disco no cubo (6 unidades).")
p(33, "7", [("JL131000", "")], 1, "Anel espaçador (collar)", "Espaçador do lado da caixa do velocímetro.")
p(33, "8", [("JC151020", "sem sensor")], 1, "Caixa do velocímetro (sem sensor)", "Caixa do acionamento do velocímetro, no lado esquerdo da roda.")
p(33, "10", [("JC201046", "não ilustrado")], 1, "Trava do sensor", "Fixação do sensor de velocidade.")
p(33, "11", [("59210019", "não ilustrado")], 1, "Anel O do sensor", "Veda o sensor.", troca=True)
p(33, "12", [("39090012", "não ilustrado"), ("KDDB0408", "arruela de pressão fina; BS IV")], 1, "Arruela de pressão do sensor", "Arruela da fixação do sensor.")
p(33, "13", [("39084001", "M4; não ilustrado"), ("KBBA0408", "BS IV")], 1, "Parafuso de cabeça panela M4 do sensor", "Prende o sensor.")
p(33, "14", [("JL131001", "")], 1, "Eixo dianteiro", "Eixo da roda dianteira, preso ao garfo.", "roda.d.eixo", principal=True)
p(33, "15", [("LDB00029", "")], 1, "Arruela do eixo dianteiro", "Arruela da porca do eixo.")
p(33, "16", [("LCJ00002", "M14")], 1, "Porca em U M14 do eixo dianteiro", "Prende o eixo dianteiro (78–98 N·m).", troca=True)
# ---- Prancha 37 · Freio a disco traseiro
p(37, "1", [("DK151083", ""), ("JL131834", "BS IV")], 1, "Pinça traseira (conjunto)", "Pinça flutuante de 1 pistão.", "freio.t.pinca", principal=True)
p(37, "2", [("DK151031", ""), ("JL131931", "BS IV")], 1, "Cilindro mestre traseiro (conjunto)", "Gera a pressão do freio traseiro com o pedal.", "freio.t.cilindro_mestre", principal=True)
p(37, "3", [("JL131803", "")], 1, "Mangueira do freio traseiro", "Leva o fluido do mestre à pinça (na BR passa pela unidade ABS).", principal=True)
p(37, "4", [("DK151069", "")], 2, "Parafuso banjo", "Liga a mangueira à pinça e ao mestre.", "freio.t.banjo")
p(37, "5", [("JG131821", "")], 1, "Reservatório do freio traseiro", "Reserva de fluido DOT 4.", "freio.t.reservatorio", principal=True)
p(37, "6", [("JL131220", "")], 1, "Mangueira do reservatório", "Liga o reservatório ao cilindro mestre.")
p(37, "7", [("DK151063", "")], 1, "Presilha (clip)", "Presilha da mangueira ou da tampa do reservatório (a observação do catálogo, 'Cap Reservoir (N.I.)', está desalinhada da tabela).")
p(37, "8", [("DE191010", "")], 4, "Arruela de cobre do banjo", "Veda os parafusos banjo (4 unidades).", troca=True)
p(37, "9", [("DE151047", "")], 1, "Capa do sangrador", "Capa de proteção do sangrador.")
p(37, "10", [("DE151046", "")], 1, "Parafuso sangrador", "Sangra o ar do fluido.", "freio.t.sangrador")
p(37, "11", [("DK151088", "")], 1, "Kit do pistão da pinça traseira", "Pistão da pinça traseira.", "freio.t.pistao", principal=True)
p(37, "12", [("DK151089", "")], 1, "Kit das vedações do pistão da pinça", "Vedação de pistão e guarda-pó.", troca=True)
p(37, "13", [("DK151085", "")], 1, "Jogo de pastilhas traseiras", "Par de pastilhas do freio traseiro.", "freio.t.pastilha_pistao", troca=True, principal=True)
p(37, "14", [("30191038", "")], 1, "Pino das pastilhas", "Pino que guia as pastilhas na pinça.", "freio.t.pino")
p(37, "15", [("39019811", ""), ("LDB00018", "BS IV")], 1, "Arruela lisa", "Arruela do pino.")
p(37, "16", [("39080808", "")], 1, "Contrapino", "Trava do pino das pastilhas.", troca=True)
p(37, "17", [("DK151073", "kit maior; não ilustrado")], 1, "Kit de reparo maior do cilindro mestre", "Reparo do mestre (pistão, vedações).", troca=True)
p(37, "18", [("DK151074", "kit menor; não ilustrado")], 1, "Kit de reparo menor do cilindro mestre", "Reparo menor do mestre.", troca=True)
p(37, "19", [("JL131877", "")], 1, "Braçadeira (clamp)", "Prende a mangueira.")
p(37, "20", [("DK151045", "")], 1, "Tampa do reservatório do freio traseiro", "Fecha o reservatório.")
p(37, "21", [("36JG0018", "kit; não ilustrado")], 1, "Reservatório com tampa", "Conjunto do reservatório com a tampa.")
p(37, "22", [("JL131841", "")], 1, "Suporte de fixação do reservatório", "Suporte do reservatório no quadro.")
p(37, "23", [("JL131878", "")], 1, "Suporte da tampa do reservatório", "Suporte da tampa do reservatório.")
p(37, "24", [("39169801", ""), ("KBBA0512", "BS IV")], 1, "Parafuso do suporte", "Fixação do suporte do reservatório.")
p(37, "25", [("DK151090", "kit; não ilustrado")], 1, "Kit isolante", "Kit isolante do freio traseiro.")
# ---- Prancha 38 · Pedal do freio traseiro
p(38, "1", [("JL161001", "")], 1, "Pedal do freio traseiro", "Alavanca de pé que aciona o cilindro mestre traseiro.", "freio.t.pedal", principal=True)
p(38, "2", [("59040048", "M8")], 1, "Parafuso flangeado M8 do pedal", "Prende o pedal no eixo.")
p(38, "3", [("JL161010", "")], 1, "Eixo do pedal (conjunto)", "Eixo em que o pedal gira.", principal=True)
p(38, "4", [("DH191013", "")], 1, "Espaçador do eixo do pedal", "Espaçador do eixo.")
p(38, "5", [("31201079", "")], 1, "Interruptor do freio traseiro", "Acende a luz de freio quando o pedal é pisado.", principal=True)
p(38, "6", [("39247504", "")], 1, "Parafuso sextavado", "Fixação do suporte do interruptor.")
p(38, "7", [("JL113033", "")], 1, "Suporte do interruptor do freio traseiro", "Suporte do interruptor no quadro.")
p(38, "8", [("JL161006", "")], 1, "Mola do interruptor do freio traseiro", "Mola do interruptor.")
p(38, "9", [("DH191006", "não ilustrado")], 1, "Mola de retorno do pedal", "Devolve o pedal.", troca=False)
# ---- Prancha 51 · Farol e carenagem (Pulsar 200 NS)
Q = "sis.quadro"; E = "sis.eletrica"
p(51, "1", [("JL181008", "")], 1, "Para-brisa (conjunto)", "Pequeno para-brisa do farol.", sis=Q)
p(51, "2", [("JG181236", "M5 × 16L")], 2, "Porca cega M5 × 16", "Fixação do para-brisa.", sis=Q)
p(51, "3", [("JG181235", "")], 2, "Arruela especial", "Fixação do para-brisa.", sis=Q)
p(51, "4", [("LBS00002", "M5 × 20 × 4,8")], 2, "Parafuso M5 × 20", "Fixação do para-brisa.", sis=Q)
p(51, "5", [("JL181247", "")], 2, "Passa-fio do para-brisa", "Coxim da fixação do para-brisa.", sis=Q)
p(51, "6", [("JL181203", "")], 1, "Carenagem do farol", "Carenagem frontal em que o farol se encaixa.", principal=True, sis=Q)
p(51, "7", [("KDBA0512", "")], 6, "Arruela lisa pequena", "Arruela de fixação.", sis=Q)
p(51, "8", [("LBR00002", "Ø5")], 6, "Parafuso autoatarraxante Ø5", "Fixação da carenagem.", sis=Q)
p(51, "9", [("JL401012", "")], 1, "Farol (conjunto)", "Farol H4 da NS200 (a versão Euro IV usa JL401018).", "eletrica.farol", principal=True, sis=E)
p(51, "10", [("KADE0614", "")], 2, "Parafuso flangeado", "Fixação do farol.", sis=E)
p(51, "11", [("KDAA0611", "")], 3, "Arruela lisa", "Fixação do farol.", sis=E)
p(51, "12", [("KBUA0516", "M5 × 16L")], 2, "Parafuso Truss M5 × 16", "Fixação do farol.", sis=E)
p(51, "13", [("39214124", "")], 2, "Arruela", "Fixação do farol.", sis=E)
p(51, "14", [("JL181236", "")], 1, "Suporte inferior de fixação do farol", "Suporte de baixo do farol.", sis=Q)
p(51, "15", [("JL181249", "")], 1, "Amortecedor de borracha do farol", "Borracha que isola o farol de vibração.", sis=E)
p(51, "16", [("JL181237", "")], 1, "Suporte superior de fixação do farol", "Suporte de cima do farol.", sis=Q)
p(51, "17", [("JL181235", "")], 1, "Carcaça do farol (lamp shade)", "Carcaça do conjunto óptico.", sis=E)
p(51, "18", [("KACH0835", "")], 4, "Parafuso de pivô da massa (mass carrier)", "Pivô de fixação do farol (4 unidades).", sis=Q)
p(51, "19", [("36JL0017", "kit")], 1, "Kit de fixação do para-brisa", "Peças de fixação do para-brisa.", sis=Q)
p(51, "20", [("DH191037", "12 V 3 W")], 2, "Lâmpada de posição 12 V 3 W", "Lâmpadas de posição do farol (2).", sis=E)
p(51, "21", [("EC401030", "H4 60/55 W"), ("CL201023", "12 V 35/35 W; marcada E")], 1, "Lâmpada do farol H4 60/55 W", "Lâmpada principal do farol.", sis=E)
p(51, "22", [("JL181283", "")], 1, "Suporte do para-brisa", "Suporte do para-brisa.", sis=Q)
p(51, "23", [("JL181257", "")], 4, "Luva da carenagem", "Luva de fixação da carenagem (4).", sis=Q)
p(51, "24", [("PA181293", "")], 4, "Luva de fixação da carenagem", "Luva de fixação (4).", sis=Q)
p(51, "25", [("PA181292", "")], 4, "Passa-fio de fixação da carenagem", "Coxim da carenagem (4).", sis=Q)
p(51, "26", [("JL181263", "")], 1, "Tira de espuma", "Vedação de espuma.", sis=Q)
p(51, "27", [("JL181234", "")], 1, "Máscara lateral direita", "Carenagem lateral direita do farol.", sis=Q)
p(51, "28", [("JL181233", "")], 1, "Máscara lateral esquerda", "Carenagem lateral esquerda do farol.", sis=Q)
p(51, "29", [("KBUA0616", "")], 1, "Parafuso Truss", "Fixação da máscara.", sis=Q)

SIS = {33: "sis.roda_d", 37: "sis.freio_t", 38: "sis.freio_t", 51: "sis.quadro"}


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
    print(len(f), "fichas do lote 8")
