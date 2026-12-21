"""Lote 5 da F8 (motor: cabeçote, válvulas, comando, cilindro e pistão, virabrequim): transcrição das pranchas 3 (menos os itens de
arrefecimento, do lote 4, e o interruptor de óleo, da lubrificação), 4, 5, 6 e 7 do catálogo de peças da Bajaj
(manuais/bajaj-pulsar-ns200-parts-manual.pdf, Pulsar 200 NS/AS BS IV) para dados/catalogo/motor.json.

Uso: python3 ref/catalogo/lote05.py  (idempotente). Mesmas regras dos lotes anteriores: linhas só da AS 200 ficam de fora;
"BS IV" e "Kit" entram como código alternativo da mesma ficha; peças já existentes (pistão, biela, virabrequim, cilindro) recebem
código, prancha e item. A tampa do cabeçote (prancha 1) e a carcaça (11 a 14) ficam para outro lote.
"""
import json
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[2]
CAT = "manuais/bajaj-pulsar-ns200-parts-manual.pdf"
VAR = "Pulsar 200 NS/AS BS IV (carburada)"
IMG = {3: "p03-cabecote.jpg", 4: "p04-valvulas.jpg", 5: "p05-comando-tensor.jpg", 6: "p06-cilindro-pistao.jpg", 7: "p07-virabrequim.jpg"}

L = []
def p(pr, it, cods, q, nome, funcao, idg=None, troca=False, principal=False, sis=None):
    L.append(dict(pr=pr, it=it, cods=cods, q=q, nome=nome, funcao=funcao, idg=idg, troca=troca, principal=principal, sis=sis))

# ---- Prancha 3 · Cabeçote (arrefecimento no lote 4; interruptor de óleo na lubrificação)
p(3, "1", [("JG541068", "M10")], 4, "Parafuso sextavado flangeado M10 do cabeçote", "Prende o cabeçote ao cilindro e à carcaça (4 unidades).")
p(3, "2", [("LDA00008", "11,2 × 20 × 2")], 4, "Arruela 11,2 × 20 × 2", "Arruela dos parafusos M10 do cabeçote.")
p(3, "3", [("JL511009", "M6")], 2, "Prisioneiro M6", "Prisioneiro do cabeçote.")
p(3, "4", [("36JL0010", "cabeçote"), ("JL511053", "conjunto do cabeçote; BS IV")], 1, "Cabeçote", "Aloja as 4 válvulas, o comando, os balancins e a vela central; fecha a câmara de combustão.", "motor.cilindro", principal=True)
p(3, "5", [("JG511046", "M8 × 1,25")], 2, "Prisioneiro M8 × 1,25", "Prisioneiro do cabeçote.")
p(3, "6", [("JL511022", "")], 1, "Junta do cabeçote", "Veda o cabeçote contra o cilindro.", troca=True, principal=True)
p(3, "7", [("JL511219", "")], 1, "Luva da vela", "Tubo que leva a vela ao centro da câmara.")
p(3, "8", [("39262921", "lado de cima")], 1, "Anel O da luva da vela (em cima)", "Veda a luva da vela.", troca=True)
p(3, "9", [("39128321", "lado de baixo")], 1, "Anel O da luva da vela (embaixo)", "Veda a luva da vela.", troca=True)
p(3, "10", [("39167304", "M6")], 2, "Parafuso flangeado M6", "Fixação no cabeçote.")
p(3, "15", [("39260801", "")], 1, "Parafuso sem cabeça (grub screw)", "Tampão roscado de galeria.")
p(3, "16", [("39269920", "")], 1, "Anel O", "Vedação no cabeçote.", troca=True)
p(3, "17", [("LCG00006", "")], 2, "Porca sextavada flangeada", "Prende os prisioneiros do cabeçote.")
# ---- Prancha 4 · Válvulas
p(4, "1", [("39201719", "")], 4, "Retentor de haste de válvula", "Veda a haste da válvula contra o óleo.", troca=True)
p(4, "2", [("JL511010", "")], 2, "Válvula de admissão", "Abre e fecha a entrada de mistura (2 por cilindro).", principal=True)
p(4, "3", [("JL511011", "")], 2, "Válvula de escape", "Abre e fecha a saída dos gases (2 por cilindro).", principal=True)
p(4, "4", [("DT511261", "")], 1, "Balancim da admissão (conjunto)", "Balancim duplo que a cama do comando empurra para abrir as válvulas de admissão.", principal=True)
p(4, "5", [("DT511262", "")], 1, "Balancim do escape (conjunto)", "Balancim duplo das válvulas de escape.", principal=True)
p(4, "6", [("JL511205", "")], 2, "Eixo do balancim", "Eixo em que os balancins giram.")
p(4, "7", [("JF511207", "")], 1, "Placa de trava dos balancins", "Trava axial dos eixos dos balancins.")
p(4, "8", [("LAE00016", "M5 × 0,8 × 6L, pré-revestido")], 1, "Parafuso flangeado M5 (placa dos balancins)", "Prende a placa de trava.")
p(4, "9", [("DG101029", "")], 8, "Trava de válvula (cotter, 8 peças)", "Meias-luas que prendem o prato da mola à haste da válvula.")
p(4, "10", [("36JL0011", "kit")], 4, "Kit de reparo de válvula (molas e pratos)", "Molas, prato e assento da mola, uma por válvula.", principal=True)
p(4, "11", [("DH101295", "")], 2, "Arruela ondulada", "Pré-carga dos eixos dos balancins.")
p(4, "12", [("39244011", "")], 4, "Arruela lisa", "Calço dos eixos dos balancins.")
# ---- Prancha 5 · Comando e tensor
p(5, "1", [("JF511228", ""), ("DT511239", "BS IV")], 1, "Eixo de comando (conjunto)", "Eixo com os ressaltos que abrem as válvulas, acionado pela corrente do comando a metade da rotação do virabrequim.", principal=True)
p(5, "2", [("JG531220", "rolamento 6202/HN3")], 1, "Rolamento de esferas 6202", "Apoia o eixo de comando.")
p(5, "3", [("AP101236", "12 × 28 × 8")], 1, "Rolamento de esferas 12 × 28 × 8", "Apoia a outra ponta do eixo de comando.")
p(5, "4", [("LEB00001", "interno")], 1, "Anel elástico interno", "Trava o rolamento no cabeçote.")
p(5, "5", [("JL511221", "")], 1, "Espaçador do eixo de comando", "Espaçador entre a engrenagem e o rolamento.")
p(5, "6", [("JL511220", ""), ("JL511231", "BS IV")], 1, "Engrenagem do comando (roda dentada)", "Recebe o movimento da corrente do comando.", principal=True)
p(5, "7", [("DU101225", "")], 1, "Parafuso especial flangeado do comando", "Prende a roda dentada no eixo de comando.")
p(5, "8", [("JL511222", "")], 1, "Corrente do comando", "Liga o virabrequim ao eixo de comando.", principal=True)
p(5, "9", [("JC101034", "")], 1, "Tensor da corrente do comando (conjunto)", "Mantém a corrente do comando esticada.", principal=True)
p(5, "10", [("39266921", "não ilustrado")], 1, "Anel O do parafuso do tensor", "Veda o parafuso do tensor.", troca=True)
p(5, "11", [("KADQ0620", "")], 2, "Parafuso sextavado do tensor", "Prende o tensor (2 unidades).")
p(5, "12", [("CS101128", "")], 1, "Junta do tensor", "Veda o tensor no cilindro.", troca=True)
p(5, "13", [("JG511270", "M6 × 1 × 6L, especial")], 1, "Parafuso flangeado especial", "Fixa a guia da corrente.")
p(5, "14", [("DH101392", "")], 1, "Parafuso do pivô da guia da corrente", "Pivô da guia móvel da corrente do comando.")
p(5, "15", [("36JL0001", "kit")], 1, "Kit das guias da corrente do comando", "Guia fixa e guia móvel que conduzem a corrente.")
# ---- Prancha 6 · Cilindro e pistão
p(6, "1", [("36JL0007", "kit bloco e pistão")], 1, "Kit do bloco do cilindro e pistão", "Bloco do cilindro (Ø72 mm) com o pistão.", "motor.pistao", principal=True)
p(6, "2", [("36JU0001", "kit")], 1, "Kit de anéis do pistão", "Anéis de compressão e de óleo.", principal=True)
p(6, "3", [("39218106", "14 × 20")], 2, "Pino guia oco 14 × 20", "Centra o cilindro na carcaça.")
p(6, "4", [("JL521002", "")], 1, "Junta do bloco do cilindro", "Veda o cilindro na carcaça.", troca=True)
p(6, "5", [("39213217", "")], 2, "Anel elástico do pino do pistão", "Trava o pino do pistão (2 unidades).", troca=True)
# ---- Prancha 7 · Virabrequim
p(7, "1", [("36JU0036", "kit")], 1, "Kit do virabrequim (conjunto)", "Virabrequim completo com biela, mancais e chavetas.", "motor.virabrequim", principal=True)
p(7, "2", [("JF531007", "")], 1, "Biela (conjunto completo)", "Liga o pistão ao virabrequim.", "motor.biela", principal=True)
p(7, "3", [("JF531014", "")], 2, "Parafuso da biela", "Prende a capa da biela (2 unidades).", troca=True)
p(7, "4", [("JL531021", "")], 2, "Casquilho da cabeça da biela", "Mancal liso da cabeça da biela (2 meias-luas).")
p(7, "5", [("39220307", "")], 2, "Pino paralelo", "Centra as peças do virabrequim.")
p(7, "6", [("39193120", "28 × 68 × 18")], 2, "Rolamento de esferas 28 × 68 × 18", "Mancais principais do virabrequim.")
p(7, "7", [("31101173", "não faz parte do conjunto")], 3, "Chaveta Woodruff (lado da embreagem)", "Trava as engrenagens no eixo do virabrequim.")
p(7, "8", [("JG531027", "")], 1, "Roda dentada do virabrequim", "Aciona a corrente do comando.", principal=True)
p(7, "9", [("JG531031", "")], 1, "Espaçador do virabrequim", "Espaçador entre o rolamento e a roda dentada.")
p(7, "10", [("LCD00001", "")], 1, "Porca de trava da roda dentada", "Prende a roda dentada do comando no virabrequim.", troca=True)
p(7, "11", [("JG531041", "")], 1, "Engrenagem de acionamento do balanceador", "Gira o balanceador.")
p(7, "12", [("JG531039", "")], 1, "Arruela Belleville", "Mola de pressão da porca.")
p(7, "13", [("JG531040", "")], 1, "Porca de trava da engrenagem do balanceador", "Prende a engrenagem do balanceador.", troca=True)
p(7, "14", [("JG551216", "")], 1, "Engrenagem motora da primária", "Engrenagem de saída do virabrequim (22 dentes), que aciona a embreagem.", principal=True)

SIS = {3: "sis.motor", 4: "sis.motor", 5: "sis.motor", 6: "sis.motor", 7: "sis.motor"}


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
    print(len(f), "fichas do lote 5")
