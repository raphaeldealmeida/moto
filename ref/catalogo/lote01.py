"""Lote 1 da F8 (trem de força): transcrição das pranchas 8, 16, 18 e 36 do catálogo de peças da Bajaj
(manuais/bajaj-pulsar-ns200-parts-manual.pdf, Pulsar 200 NS/AS BS IV) para dados/catalogo/.

Uso: python3 ref/catalogo/lote01.py  (idempotente: recria as fichas do lote e preserva lojas e fotos já gravadas).
Regras: linhas só da AS 200 (quantidade "–" na coluna NS) ficam de fora; linhas "BS IV" entram como código
alternativo da mesma ficha; peças que já existem no grafo recebem código, prancha e item.
"""
import json
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[2]
CAT = "manuais/bajaj-pulsar-ns200-parts-manual.pdf"
VAR = "Pulsar 200 NS/AS BS IV (carburada)"
IMG = {8: "p08-transmissao.jpg", 16: "p16-tampa-embreagem.jpg", 18: "p18-embreagem.jpg", 36: "p36-cubo-traseiro-relacao.jpg"}

# (prancha, item, códigos [(código, observação)], quantidade NS, nome, função, id existente ou None, troca obrigatória, principal)
L = []
def p(pr, it, cods, q, nome, funcao, idg=None, troca=False, principal=False):
    L.append(dict(pr=pr, it=it, cods=cods, q=q, nome=nome, funcao=funcao, idg=idg, troca=troca, principal=principal))

S = "sis.transmissao"
# ---- Prancha 8 · Transmissão
p(8, "1", [("JG551028", "conjunto (não ilustrado)")], 1, "Eixo primário do câmbio (conjunto)", "Eixo de entrada do câmbio com as engrenagens motoras montadas.", "cambio.eixo_entrada", principal=True)   # P84: a ficha do conjunto estava com o item 2
p(8, "2", [("JG551027", "")], 1, "Eixo de entrada do câmbio (só o eixo)", "Recebe o torque da embreagem. A engrenagem da 1ª faz parte dele; as outras têm código próprio.")
p(8, "3", [("39215811", "")], 1, "Arruela lisa", "Calço axial no eixo primário.")
p(8, "4", [("JG551013", "")], 2, "Bucha da 6ª motora / 2ª movida", "Bucha em que gira a engrenagem livre no eixo.")
p(8, "5", [("JG551213", "")], 1, "Engrenagem da 6ª motora", "Engrenagem da 6ª marcha no eixo primário.", principal=True)
p(8, "6", [("JG551020", "")], 2, "Arruela estriada", "Trava axial das engrenagens, encaixada nas estrias do eixo.")
p(8, "7", [("BF551037", "")], 2, "Anel elástico (trava)", "Trava axial das engrenagens no eixo.", troca=True)
p(8, "8", [("JG551214", "")], 1, "Engrenagem dupla motora da 3ª e 4ª", "Engrenagem deslizante com os dentes da 3ª e da 4ª marchas; o garfo seletor a desloca.", principal=True)
p(8, "9", [("JG551220", "")], 1, "Engrenagem da 5ª motora", "Engrenagem da 5ª marcha no eixo primário.", principal=True)
p(8, "10", [("JG551227", "")], 1, "Engrenagem da 2ª motora", "Engrenagem da 2ª marcha no eixo primário.", principal=True)
p(8, "11", [("JG551022", "")], 1, "Arruela lisa da engrenagem da 2ª (eixo primário)", "Calço axial da engrenagem da 2ª.")
p(8, "12", [("JG551026", "conjunto (não ilustrado)")], 1, "Eixo secundário do câmbio (conjunto)", "Eixo de saída do câmbio com as engrenagens movidas montadas.", "cambio.eixo_saida", principal=True)   # P84: a ficha do conjunto estava com o item 13
p(8, "13", [("JG551025", "com bujão")], 1, "Eixo de saída do câmbio (só o eixo, com bujão)", "Recebe o torque das engrenagens movidas e leva ao pinhão. As engrenagens têm código próprio.")
p(8, "14", [("DH101235", "")], 1, "Anel elástico (circlip)", "Trava axial no eixo secundário.", troca=True)
p(8, "15", [("39216611", "")], 1, "Arruela especial", "Calço axial no eixo secundário.")
p(8, "16", [("JG551228", "")], 1, "Engrenagem da 2ª movida", "Engrenagem da 2ª marcha no eixo secundário.", principal=True)
p(8, "17", [("BF551037", "")], 2, "Anel elástico (trava)", "Trava axial das engrenagens no eixo secundário.", troca=True)
p(8, "18", [("JG551222", "")], 1, "Engrenagem da 5ª movida", "Engrenagem da 5ª marcha no eixo secundário.", principal=True)
p(8, "19", [("JG551020", "")], 2, "Arruela da engrenagem da 2ª (eixo primário)", "Calço axial (o catálogo repete o código da arruela estriada).")
p(8, "20", [("JG551223", "")], 1, "Engrenagem da 3ª movida", "Engrenagem da 3ª marcha no eixo secundário.", principal=True)
p(8, "21", [("JG551021", "")], 1, "Arruela lisa do eixo secundário", "Calço axial no eixo secundário.")
p(8, "22", [("JG551215", "")], 1, "Engrenagem da 4ª movida", "Engrenagem da 4ª marcha no eixo secundário.", principal=True)
p(8, "23", [("JG551224", "")], 1, "Engrenagem da 6ª movida", "Engrenagem da 6ª marcha no eixo secundário.", principal=True)
p(8, "24", [("JG551000", "")], 1, "Bucha da 1ª movida", "Bucha em que gira a engrenagem da 1ª.")
p(8, "25", [("JG551225", "")], 1, "Engrenagem da 1ª movida", "Engrenagem da 1ª marcha no eixo secundário.", principal=True)
p(8, "26", [("JG551021", "")], 1, "Arruela lisa do eixo secundário", "Calço axial no fim do eixo secundário.")
p(8, "27", [("DK101352", "17,5 × 1,5")], 1, "Anel O do colar do pinhão (17,5 × 1,5)", "Veda o eixo secundário sob o colar do pinhão.", troca=True)
p(8, "28", [("JG551010", ""), ("JG551031", "BS IV")], 1, "Colar do pinhão", "Espaçador entre o retentor e o pinhão no eixo secundário.")
p(8, "29", [("DV101048", "14 dentes")], 1, "Pinhão (14 dentes)", "Roda dentada de saída: puxa a corrente.", "trans.pinhao", principal=True)
p(8, "30", [("DJ101312", "")], 1, "Placa de fixação do pinhão", "Trava o pinhão no eixo secundário.")
p(8, "31", [("LAE00017", "M6 × 10, com trava pré-aplicada")], 2, "Parafuso flangeado M6 × 10 (pinhão)", "Prende a placa de fixação do pinhão.")
# ---- Prancha 16 · Tampa da embreagem
p(16, "1", [("52JL0073", "kit com bico, rolamento e jet"), ("52JL0143", "tampa semiacabada; Ref. Cir. IB-82"), ("52JL0892", "BS IV")], 1, "Tampa da embreagem (conjunto)", "Fecha o lado direito do motor sobre a embreagem; carrega o mecanismo de acionamento e o visor de óleo.", troca=False, principal=True)
p(16, "2", [("39199020", "")], 1, "Rolamento de agulhas (acionador)", "Apoia o eixo do acionador da embreagem na tampa.")
p(16, "3", [("LDB00020", "12,5 × 24 × 0,8")], 1, "Arruela 12,5 × 24 × 0,8", "Calço do eixo do acionador.")
p(16, "4", [("JG551017", "")], 1, "Mola de retorno do acionador", "Devolve o eixo do acionador quando a manete é solta.")
p(16, "5", [("JG551015", "")], 1, "Eixo do acionador da embreagem (conjunto)", "Converte o puxão do cabo em empurrão na haste que levanta o platô.", principal=True)
p(16, "6", [("JU551401", "")], 1, "Haste de acionamento (push rod)", "Empurra o rolamento do acionador e levanta o platô.", principal=True)
p(16, "7", [("JG541230", "")], 1, "Tampa do bocal de óleo", "Fecha o bocal de abastecimento de óleo do motor.")
p(16, "7A", [("39153721", "")], 1, "Anel O da tampa do bocal", "Veda a tampa do bocal de óleo.", troca=True)
p(16, "8", [("DG101418", "")], 1, "Visor do nível de óleo", "Janela para ler o nível do óleo entre as marcas.")
p(16, "9", [("DS101215", "")], 1, "Grampo de arame", "Trava do visor de óleo.")
p(16, "10", [("39104119", "")], 1, "Retentor (eixo do acionador)", "Veda o eixo do acionador na tampa.", troca=True)
p(16, "11", [("39099906", "")], 2, "Pino guia oco", "Centra a tampa na carcaça.")
p(16, "12", [("JL541207", "")], 1, "Junta da tampa da embreagem", "Veda a tampa contra a carcaça.", troca=True)
p(16, "13", [("JL541210", "")], 1, "Suporte do cabo da embreagem", "Ancora a capa do cabo da embreagem na tampa.")
p(16, "14", [("KADQ0630", "")], 11, "Parafuso flangeado (tampa)", "Prende a tampa da embreagem na carcaça (11 unidades).")
p(16, "15", [("39104619", "")], 1, "Retentor", "Vedação na tampa da embreagem.", troca=True)
p(16, "16", [("JG541231", "")], 1, "Placa de posição", "Placa posicionadora na tampa.")
p(16, "17", [("AA101437", "")], 2, "Parafuso M6", "Prende a placa de posição.")
p(16, "18", [("JL541222", "")], 1, "Emblema Triple Spark", "Emblema da tampa.")
p(16, "19", [("JL541230", "")], 1, "Amortecedor da tampa da embreagem", "Capa externa de borracha sobre a tampa.")
p(16, "20", [("JL541231", "")], 1, "Placa do amortecedor da tampa", "Placa que segura o amortecedor.")
p(16, "21", [("DH101388", "M5 × 10")], 5, "Parafuso M5 × 10", "Prende a placa do amortecedor.")
p(16, "22", [("JL541218", "")], 1, "Jet de óleo", "Calibrador do óleo que lubrifica a embreagem.")
# ---- Prancha 18 · Embreagem
p(18, "1", [("JU551404", ""), ("DT551400", "BS IV")], 1, "Embreagem completa (cesta com a engrenagem primária movida)", "Conjunto da embreagem; a cesta gira com a engrenagem primária movida.", "embreagem.cesta", principal=True)
p(18, "2", [("JG551427", "")], 1, "Bucha com colar", "Bucha em que a cesta gira sobre o eixo primário.")
p(18, "3", [("36JL0005", "kit primária motora e movida; não ilustrado")], 1, "Kit da redução primária (motora e movida)", "Par de engrenagens da redução primária (72/22).", "trans.primaria_motora", principal=True)
p(18, "4", [("JG551428", "")], 1, "Arruela da embreagem", "Calço axial da cesta.")
p(18, "5", [("JG551449", ""), ("DT551402", "BS IV")], 1, "Platô (placa de pressão externa)", "Placa que as molas apertam contra o pacote de discos.", principal=True)
p(18, "6", [("36JU0002", "kit")], 1, "Kit de discos de fricção", "Discos com revestimento de atrito, acoplados à cesta.", "embreagem.discos", principal=True)
p(18, "7", [("JG551447", ""), ("DT551408", "BS IV")], 5, "Disco de aço (placa intermediária)", "Discos lisos de aço, acoplados ao cubo, intercalados com os de fricção.", principal=True)
p(18, "8", [("JG551443", ""), ("DT551401", "BS IV")], 1, "Cubo da embreagem (suporte)", "Cubo interno, estriado no eixo primário.", principal=True)
p(18, "9", [("JU551406", "")], 1, "Cubo da embreagem G2", "Cubo central da embreagem (versão G2).", principal=True)
p(18, "10", [("JU551402", ""), ("DT551403", "BS IV")], 4, "Mola da embreagem", "Comprime o pacote de discos; 4 molas.", principal=True)
p(18, "11", [("JG551451", "6 × 22")], 4, "Parafuso das molas (6 × 22)", "Prende as molas e o platô no cubo.")
p(18, "12", [("39220011", "")], 1, "Arruela lisa da engrenagem primária motora", "Calço da engrenagem primária motora.")
p(18, "13", [("DH101648", "com trava pré-aplicada")], 1, "Porca de trava do cubo da embreagem", "Prende o cubo no eixo primário.", troca=True)
p(18, "14", [("JG551423", "")], 1, "Rolamento do acionador da embreagem", "Rolamento entre a haste de acionamento e o platô.", principal=True)
p(18, "15", [("DP101243", "")], 1, "Placa da mola anti-trepidação", "Assento da mola anti-trepidação.")
p(18, "16", [("DP101114", "")], 1, "Mola anti-trepidação", "Suaviza o engate da embreagem.")
p(18, "17", [("DP101109", "")], 1, "Disco de fricção reduzido", "Disco de fricção mais estreito, junto da mola anti-trepidação.")
# ---- Prancha 36 · Cubo traseiro e relação final
R = "sis.roda_t"
p(36, "1", [("DK151036", "")], 1, "Jogo de travas", "Travas de fixação da coroa e do cubo.")
p(36, "2", [("36JL0009", "kit: corrente, coroa e pinhão")], 1, "Kit de relação (corrente, coroa e pinhão)", "Transmissão final do câmbio para a roda traseira.", "trans.corrente", principal=True)
p(36, "3", [("39224120", "")], 1, "Rolamento de esferas (cubo, lado esquerdo)", "Apoia o cubo da roda traseira no eixo.", principal=True)
p(36, "4", [("39224220", "")], 1, "Rolamento de esferas (cubo, lado direito)", "Apoia o cubo da roda traseira no eixo.", principal=True)
p(36, "5", [("JL131216", "")], 1, "Colar com rolamento (conjunto)", "Colar do lado do cubo amortecedor.")
p(36, "6", [("JL131232", "")], 1, "Amortecedor da coroa (borrachas)", "Borrachas entre o cubo da coroa e a roda: absorvem os trancos da transmissão.", principal=True)
p(36, "7", [("JL131225", "")], 1, "Cubo da coroa (acoplamento)", "Suporte da coroa, acoplado à roda pelas borrachas.", principal=True)
p(36, "8", [("DK151013", "")], 1, "Rolamento do cubo da coroa", "Apoia o cubo da coroa no eixo.")
p(36, "9", [("DK151012", ""), ("30151082", "BS IV")], 2, "Retentor", "Veda os rolamentos do cubo.", troca=True)
p(36, "10", [("LAA00019", "")], 6, "Prisioneiro (coroa)", "Prende a coroa no cubo (6 unidades).")
p(36, "11", [("JL131226", "")], 3, "Arruela-trava da coroa", "Trava as porcas da coroa.", troca=True)
p(36, "12", [("LCA00009", "")], 6, "Porca da coroa", "Prende a coroa nos prisioneiros.")
p(36, "13", [("JL131203", "")], 1, "Eixo traseiro", "Eixo da roda traseira, preso nos esticadores da balança.", "roda.t.eixo", principal=True)
p(36, "14", [("DK151015", "")], 1, "Luva espaçadora", "Espaçador interno do cubo.")
p(36, "15", [("JL131211", "")], 1, "Espaçador do acoplamento", "Espaçador do lado da coroa.")
p(36, "16", [("JL131218", ""), ("52JL0142", "preto; Ref. Cir. IB-82"), ("JL131930", "a partir de jul/2016")], 1, "Disco do freio traseiro (230 mm)", "Disco do freio traseiro, preso no cubo da roda.", "freio.t.disco", principal=True)
p(36, "17", [("39203804", "")], 6, "Parafuso sextavado (disco traseiro)", "Prende o disco no cubo (6 unidades).")
p(36, "18", [("LDB00029", "")], 2, "Arruela", "Arruela do eixo traseiro.")
p(36, "19", [("LCJ00002", "")], 1, "Porca em U (eixo traseiro)", "Prende o eixo traseiro.", troca=True)
p(36, "20", [("DK151081", "")], 1, "Espaçador I", "Espaçador do eixo traseiro.")
p(36, "21", [("DK151082", "")], 1, "Espaçador II", "Espaçador do eixo traseiro.")

SIS = {8: S, 16: S, 18: S, 36: R}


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
    print(len(f), "fichas do lote 1")
