"""Lote 10 da F8 (câmbio, escapamento, suportes do motor e protetor da corrente): transcrição das pranchas 9 (tambor e garfos), 10
(mecanismo de troca de marchas), 22 (escapamento), 26 (suportes do motor) e 49 (protetor da corrente) do catálogo de peças da Bajaj
(manuais/bajaj-pulsar-ns200-parts-manual.pdf, Pulsar 200 NS/AS BS IV).

As imagens foram extraídas do PDF em 1400 × 990 para manuais/img/pecas/ e lab/public/catalogo/fotos/. A página do PDF é a prancha + 14
até a prancha 40 e a prancha + 15 daí em diante (a 40 A entra no meio): a prancha 49 está na página 64.

Uso: python3 ref/catalogo/lote10.py  (idempotente). Mesmas regras dos lotes anteriores. A prancha 10 tem duas versões (até nov/2015 e
desde dez/2015); as duas entram como códigos da mesma ficha, com a observação.
"""
import json
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[2]
CAT = "manuais/bajaj-pulsar-ns200-parts-manual.pdf"
VAR = "Pulsar 200 NS/AS BS IV (carburada)"
IMG = {9: "p09-tambor-garfos.jpg", 10: "p10-mecanismo-cambio.jpg", 22: "p22-escapamento.jpg", 26: "p26-suportes-motor.jpg", 49: "p49-protetor-corrente.jpg"}

L = []
def p(pr, it, cods, q, nome, funcao, idg=None, troca=False, principal=False, sis=None):
    L.append(dict(pr=pr, it=it, cods=cods, q=q, nome=nome, funcao=funcao, idg=idg, troca=troca, principal=principal, sis=sis))

# ---- Prancha 9 · Tambor e garfos seletores
p(9, "1", [("JG561011", "")], 1, "Tambor seletor (conjunto)", "Cilindro com ranhuras em que correm os garfos; gira um passo a cada troca de marcha.", principal=True)
p(9, "2", [("EC561023", "")], 1, "Mola do interruptor de marcha", "Mola do indicador de marcha.")
p(9, "3", [("39260607", "")], 1, "Pino paralelo", "Pino do tambor.")
p(9, "4", [("JG561010", "")], 1, "Espaçador-guia do tambor", "Guia do tambor seletor.")
p(9, "5", [("JG561222", "")], 1, "Guia do tambor seletor", "Peça de ponto (star) em que o trinco atua.")
p(9, "6", [("LAC00024", "M6 × 1 × 20")], 1, "Parafuso Allen M6 × 20", "Prende a guia do tambor.")
p(9, "7", [("JG561012", "")], 1, "Garfo seletor da entrada", "Desloca a engrenagem no eixo primário.", principal=True)
p(9, "8", [("JG561013", "")], 2, "Garfo seletor da saída (2 peças)", "Desloca as engrenagens no eixo secundário.", principal=True)
p(9, "9", [("JG561016", "")], 1, "Eixo do garfo seletor", "Eixo em que o garfo da entrada desliza.")
p(9, "10", [("JG561225", "")], 1, "Eixo do garfo seletor da saída", "Eixo em que os garfos da saída deslizam.")
p(9, "11", [("JG561215", "")], 2, "Mola de compressão do garfo", "Mola do eixo do garfo (2 unidades).")
p(9, "12", [("JG561008", "")], 1, "Pino do indicador de marcha", "Contato do indicador de marcha no tambor.")
# ---- Prancha 10 · Mecanismo de troca de marchas
p(10, "1", [("JL561401", "conjunto da alavanca; até nov/2015"), ("JL561205", "conjunto com junta esférica; desde dez/2015")], 1, "Alavanca de câmbio (conjunto)", "Pedal de troca de marchas e seu braço.", principal=True)
p(10, "2", [("JL561404", "braço da alavanca; até nov/2015"), ("JL561206", "braço com junta esférica; desde dez/2015")], 1, "Braço da alavanca de câmbio (conjunto)", "Braço que liga o pedal ao eixo do câmbio.")
p(10, "3", [("DH101509", "")], 1, "Amortecedor (damper)", "Borracha do pedal.")
p(10, "4", [("JL561405", "haste; até nov/2015"), ("52JF0062", "haste com porca; desde dez/2015")], 1, "Haste de ligação (tie rod)", "Liga o pedal ao braço.")
p(10, "5", [("JD561416", "Ø6,5 × 15 × 2; até nov/2015")], 2, "Arruela de náilon", "Arruela da haste (versão até nov/2015).")
p(10, "6", [("39080808", "até nov/2015")], 2, "Contrapino", "Trava do pino (versão até nov/2015).", troca=True)
p(10, "7", [("JL561407", "até nov/2015")], 1, "Coifa do braço", "Protege o braço da alavanca.")
p(10, "8", [("JL561408", "até nov/2015")], 1, "Coifa da alavanca", "Protege a alavanca.")
p(10, "9", [("39190204", "M6")], 1, "Parafuso flangeado M6", "Fixação do mecanismo.")
p(10, "10", [("JG561200", "")], 1, "Alavanca de troca (conjunto do eixo)", "Eixo do câmbio que gira o tambor seletor por meio do trinco.", principal=True)
p(10, "11", [("JG561215", "")], 1, "Mola de compressão", "Mola do mecanismo.")
p(10, "12", [("JG561218", "")], 1, "Mola de torção", "Mola que devolve o eixo do câmbio ao centro.")
p(10, "13", [("JG561217", "")], 1, "Bucha da mola de torção", "Bucha da mola.")
p(10, "14", [("JL561409", "")], 1, "Parafuso da alavanca de câmbio", "Prende a alavanca ao eixo.")
p(10, "15", [("JL561410", "")], 1, "Arruela de aço", "Calço do parafuso.")
p(10, "16", [("01100905", "")], 2, "Anel O", "Vedação (2 unidades).", troca=True)
# ---- Prancha 22 · Escapamento
M = "sis.motor"
p(22, "1", [("JL591052", ""), ("JL591196", "BS IV Nepal/Bangladesh")], 1, "Silencioso (conjunto)", "Câmara que abafa o ruído e passa os gases do escape.", principal=True, sis=M)
p(22, "2", [("JL591048", ""), ("JL591226", "BS IV")], 1, "Tubo de escape A (conjunto)", "Tubo que leva os gases do cabeçote ao silencioso (com conversor catalítico).", principal=True, sis=M)
p(22, "3", [("JG591038", "")], 1, "Braçadeira de fita", "Une o tubo ao silencioso.", sis=M)
p(22, "4", [("JL591144", "")], 1, "Proteção do conversor catalítico", "Protetor térmico do conversor catalítico.", sis=M)
p(22, "5", [("DH101607", "")], 4, "Parafuso Truss", "Fixa a proteção (4 unidades).", sis=M)
p(22, "6", [("JG591039", "")], 1, "Junta do tubo de escape A (silencioso)", "Veda a união do tubo ao silencioso.", troca=True, sis=M)
p(22, "7", [("JG591096", "")], 4, "Bucha de fixação do silencioso", "Bucha de borracha da fixação.", sis=M)
p(22, "8", [("JG591097", "")], 4, "Coxim de fixação do silencioso", "Borracha que isola o silencioso do quadro.", sis=M)
p(22, "9", [("JL591075", "")], 1, "Protetor térmico (heat shield)", "Protege o piloto do calor do silencioso.", sis=M)
p(22, "10", [("JG591070", "")], 1, "Junta do escape (cabeçote)", "Veda o tubo de escape no cabeçote.", troca=True, sis=M)
p(22, "11", [("KADA0510", "")], 1, "Parafuso sextavado", "Fixação do escapamento.", sis=M)
p(22, "12", [("JL591086", "escalonado")], 2, "Parafuso escalonado", "Fixação do silencioso.", sis=M)
p(22, "13", [("JL591148", "")], 2, "Parafuso sextavado flangeado", "Fixação do escapamento (2 unidades).", sis=M)
p(22, "14", [("39230404", "não ilustrado")], 2, "Parafuso", "Fixação.", sis=M)
p(22, "15", [("JL591157", "não ilustrado")], 2, "Luva de baixo", "Luva de fixação (2 unidades).", sis=M)
# ---- Prancha 26 · Suportes do motor
Q = "sis.quadro"
p(26, "1", [("56JL0601", "")], 1, "Suporte do motor esquerdo (engine stay LH)", "Braço que liga o motor ao quadro, do lado esquerdo.", principal=True, sis=Q)
p(26, "2", [("56JL0701", "")], 1, "Suporte do motor direito (engine stay RH)", "Braço que liga o motor ao quadro, do lado direito.", principal=True, sis=Q)
p(26, "3", [("39195604", "")], 4, "Parafuso flangeado pequeno", "Fixação dos suportes (4 unidades).", sis=Q)
p(26, "4", [("JL111054", "")], 1, "Parafuso da fixação dianteira do motor", "Parafuso longo da fixação dianteira do motor (2,5–2,7 kgf·m na parte de cima).", sis=Q)
p(26, "5", [("JA113403", "M10 × 110")], 2, "Parafuso flangeado M10 × 110", "Parafusos de fixação do motor (2 unidades).", sis=Q)
p(26, "6", [("39272315", "M10")], 2, "Porca flangeada M10", "Porca dos parafusos de fixação do motor.", sis=Q)
p(26, "7", [("JL111092", "")], 1, "Suporte inferior do radiador (esquerdo)", "Suporte de baixo do radiador no quadro.", sis=Q)
p(26, "8", [("JL111093", "")], 1, "Suporte inferior do radiador (direito)", "Suporte de baixo do radiador no quadro.", sis=Q)
p(26, "9", [("39106204", "")], 4, "Parafuso flangeado", "Fixação dos suportes (4 unidades).", sis=Q)
# ---- Prancha 49 · Protetor da corrente (chain case) e paralama traseiro (hugger)
T = "sis.transmissao"
p(49, "1", [("JL181205", "")], 1, "Protetor da corrente (conjunto)", "Cobre o pinhão e a corrente do lado esquerdo.", principal=True, sis=T)
p(49, "2", [("JG122028", "")], 2, "Arruela extrudada", "Fixação do protetor.", sis=T)
p(49, "3", [("39179104", "M6 × 8")], 2, "Parafuso flangeado M6 × 8", "Fixação do protetor.", sis=T)
p(49, "4", [("JL181409", "até out/2014"), ("DT181414", "desde out/2014")], 1, "Paralama traseiro (hugger, conjunto)", "Protege a roda traseira e a corrente.", principal=True, sis=T)
p(49, "5", [("JL181006", "até out/2014"), ("DT181000", "desde out/2014")], 1, "Tubo de fixação do paralama traseiro", "Estrutura de tubo que prende o paralama.", sis=T)
p(49, "6", [("JL181407", "cobertura 1; até out/2014"), ("DT181415", "desde out/2014")], 1, "Cobertura 1 do paralama traseiro", "Cobertura lateral do paralama.", sis=T)
p(49, "7", [("JL181408", "")], 1, "Cobertura 2 do paralama traseiro", "Segunda cobertura do paralama.", sis=T)
p(49, "8", [("KBUB0410", "")], 6, "Parafuso", "Fixação das coberturas (6 unidades).", sis=T)
p(49, "9", [("LAC00037", "cabeça especial")], 3, "Parafuso Allen de cabeça especial", "Fixação do paralama (3 unidades).", sis=T)
p(49, "10", [("39026512", "")], 2, "Arruela de pressão", "Trava dos parafusos.", sis=T)
p(49, "11", [("LAC00054", "soquete especial")], 2, "Parafuso Allen especial", "Fixação do paralama (2 unidades).", sis=T)
p(49, "12", [("JL181410", "")], 2, "Luva do paralama traseiro", "Luva de fixação.", sis=T)
p(49, "13", [("JL181253", "")], 1, "Protetor da corrente, lado direito", "Cobertura do lado direito da corrente.", sis=T)
p(49, "14", [("LAC00008", ""), ("LAC00054", "segunda linha")], 2, "Parafuso Allen", "Fixação do protetor (2 unidades).", sis=T)

SIS = {9: "sis.transmissao", 10: "sis.transmissao", 22: "sis.motor", 26: "sis.quadro", 49: "sis.transmissao"}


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
    print(len(f), "fichas do lote 10")
