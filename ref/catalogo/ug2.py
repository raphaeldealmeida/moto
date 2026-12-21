"""Catálogo de peças da Pulsar NS-200 UG2 FI ABS (Bajaj, 27/03/2026): a geração da Dominar NS200 BR (injeção, ABS de 2 canais, garfo invertido).
PDF em manuais/bajaj-pulsar-ns200-ug2-fi-abs-parts-catalogue-2026-03.pdf (origem em dados/catalogo-ug2.json).

  python3 ref/catalogo/ug2.py extrair   -> lê o texto do PDF (pdftotext -layout) e grava dados/catalogo-ug2.json
  python3 ref/catalogo/ug2.py fichas    -> todo código de ficha que aparece no catálogo ganha uma entrada "confirmado" da variante UG2
  python3 ref/catalogo/ug2.py base      -> P30: pranchas.json com os dois catálogos, catalogoUg2 em cada ficha, fichas novas (u<prancha>.<item>) para os itens sem ficha

"Confirmado" aqui quer dizer: o código consta, para esta geração, no catálogo da própria Bajaj (prancha e item de lá na fonte). Os dois passos
são idempotentes. A numeração das pranchas dele é outra (55 pranchas, sem a 40 A e sem as versões AS).
"""
import json
import re
import subprocess
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[2]
PDF = "manuais/bajaj-pulsar-ns200-ug2-fi-abs-parts-catalogue-2026-03.pdf"
SAIDA = RAIZ / "dados" / "catalogo-ug2.json"
VAR = "Pulsar NS200 UG2 FI ABS (catálogo Bajaj, 27/03/2026)"


def _linhas_da_pagina(pag: str):
    """Itens de uma página (texto de pdftotext -layout): colunas pelo cabeçalho, descrição e observação que quebram em várias linhas."""
    linhas = pag.split("\n")
    cab = next((l for l in linhas if "Part No." in l and "QTY" in l), None)
    if cab is None:
        return []
    c_cod, c_qtd = cab.index("Part No."), cab.index("QTY")
    c_obs = cab.index("Remark") if "Remark" in cab else c_qtd + 6
    blocos, atual = [], []
    for l in linhas[linhas.index(cab) + 1:]:
        if l.strip():
            atual.append(l)
        elif atual:
            blocos.append(atual); atual = []
    if atual:
        blocos.append(atual)
    itens = []
    for bloco in blocos:
        # linhas de item do bloco (pode haver mais de uma quando a tabela não tem linha em branco entre elas)
        achados = []
        for k, l in enumerate(bloco):
            for m in re.finditer(r"(?<!\S)(\d+[A-Za-z]?)\s+([A-Z0-9][A-Z0-9-]{5,11})(?=\s|$)", l):
                if abs(m.start(2) - c_cod) <= 4 and m.group(2).count("-") <= 1:
                    achados.append((k, m)); break
        if not achados:
            continue
        grupos = {k: [] for k, _ in achados}
        for k, l in enumerate(bloco):
            if k in grupos:
                continue
            dono = min(achados, key=lambda km: (abs(km[0] - k), km[0] > k))[0]   # a linha de item mais próxima (empate: a de cima)
            grupos[dono].append(k)
        for k, m in achados:
            desc, obs, qtd = [], [], None
            for k2 in sorted(grupos[k] + [k]):
                l2 = bloco[k2]
                resto, base = (l2[m.end(2):], m.end(2)) if k2 == k else (l2, 0)
                for pm in re.finditer(r"\S+(?: \S+)*", resto):
                    col, txt = base + pm.start(), pm.group()
                    if k2 != k and col < c_cod - 1:
                        continue                      # número de chamada solto na figura
                    if k2 == k and qtd is None and re.fullmatch(r"\d+", txt) and col >= c_qtd - 8:
                        qtd = int(txt); continue
                    (obs if (qtd is not None and k2 == k) or col >= c_qtd - 1 else desc).append(txt)
            itens.append({"item": m.group(1), "codigo": m.group(2), "descricao": " ".join(desc).strip(),
                          "qtd": qtd if qtd is not None else 1, "obs": " ".join(obs).strip()})
    return itens


def extrair():
    paginas = subprocess.run(["pdftotext", "-layout", str(RAIZ / PDF), "-"], capture_output=True, text=True, check=True).stdout.split("\f")
    pranchas: dict[str, dict] = {}
    for pg in paginas:
        m = re.search(r"Pulsar NS-200 FI ABS\s+(\d+[A-Za-z]?)\.\s+(.+)", pg)
        if not m:
            continue
        p = pranchas.setdefault(m.group(1), {"numero": m.group(1), "titulo": m.group(2).strip(), "itens": []})
        p["itens"].extend(_linhas_da_pagina(pg))
    antigo = json.loads(SAIDA.read_text()) if SAIDA.exists() else {}
    d = {k: antigo.get(k) for k in ("titulo", "documento", "origem", "nota")}
    d["pranchas"] = list(pranchas.values())
    SAIDA.write_text(json.dumps(d, ensure_ascii=False, indent=1) + "\n")
    print(len(d["pranchas"]), "pranchas,", sum(len(p["itens"]) for p in d["pranchas"]), "itens")


# Códigos da UG2 que trocaram o da geração anterior: ficha, código novo (aparece no catálogo UG2, prancha e item lidos de lá)
ADICIONAIS = {
    "injecao.corpo_borboleta": ["JL611204"],       # o JL611205 da BikeAparts 2025 não consta na UG2
    "injecao.ecu": ["PD351425"],                    # idem JL351478
    "freio.d.pinca": ["JL132013"],                  # idem JL131960
    "freio.d.pastilha_pistao": ["JR131827"],
}


def fichas():
    cat = json.loads(SAIDA.read_text())
    idx: dict[str, tuple] = {}
    for p in cat["pranchas"]:
        for it in p["itens"]:
            idx.setdefault(it["codigo"], (p["numero"], p["titulo"], it["item"], it["descricao"]))
    arqs = {fn.stem: json.loads(fn.read_text()) for fn in (RAIZ / "dados" / "catalogo").glob("*.json")}
    n = 0
    for a in arqs.values():
        for f in a["pecas"]:
            for extra in ADICIONAIS.get(f["id"], []):
                if not any(c["codigo"] == extra for c in f["codigos"]) and extra in idx:
                    f["codigos"].append({"codigo": extra, "variante": VAR, "status": "a confirmar", "fonte": {"documento": PDF, "local": "(será confirmado abaixo)"}})
            for cod in dict.fromkeys(c["codigo"] for c in f["codigos"]):
                f["codigos"] = [c for c in f["codigos"] if not (c["codigo"] == cod and c["variante"] == VAR and c["status"] == "a confirmar")] if cod in idx and cod in ADICIONAIS.get(f["id"], []) else f["codigos"]
                if cod in idx and not any(c["codigo"] == cod and c["variante"] == VAR for c in f["codigos"]):
                    pr, tit, item, desc = idx[cod]
                    f["codigos"].append({"codigo": cod, "variante": VAR, "status": "confirmado",
                                         "fonte": {"documento": PDF, "local": f"prancha {pr} ({tit}) do catálogo UG2, item {item}: {desc}"}})
                    n += 1
    for nome, a in arqs.items():
        (RAIZ / "dados" / "catalogo" / f"{nome}.json").write_text(json.dumps(a, ensure_ascii=False, indent=1) + "\n")
    print(n, "códigos confirmados para a UG2")





# Sistema de cada prancha quando nenhuma ficha existente a decide pelo voto dos códigos
SISTEMA_PADRAO = {
    **{n: "sis.motor" for n in "1 2 3 4 5 6 10 11 12 16 20".split()}, **{n: "sis.transmissao" for n in "7 8 9 15 17".split()},
    "13": "sis.lubrificacao", "14": "sis.arrefecimento", "18": "sis.injecao", "19": "sis.injecao", "21": "sis.eletrica", "22": "sis.eletrica",
    "30": "sis.roda_d", "31": "sis.roda_d", "32": "sis.freio_d", "33": "sis.freio_d", "34": "sis.roda_t", "35": "sis.freio_t", "36": "sis.freio_t",
    "37": "sis.freio_t", "38": "sis.direcao", "39": "sis.direcao", "41": "sis.injecao", "43": "sis.eletrica", "44": "sis.direcao",
    "46": "sis.eletrica", "47": "sis.eletrica", "49": "sis.eletrica", "50": "sis.eletrica",
}
ARQ = {"sis.motor": "motor", "sis.transmissao": "transmissao", "sis.lubrificacao": "lubrificacao", "sis.arrefecimento": "arrefecimento",
       "sis.injecao": "injecao", "sis.eletrica": "eletrica", "sis.roda_d": "roda_d", "sis.roda_t": "roda_t", "sis.freio_d": "freio_d",
       "sis.freio_t": "freio_t", "sis.direcao": "direcao", "sis.quadro": "quadro"}
MSG_VAR = "vale para a UG2 (confirmado no catálogo da Bajaj de 2026)"


def base():
    from collections import Counter
    sys.path.insert(0, str(Path(__file__).parent))
    from glossario_ug2 import TITULOS_PT, traduzir
    cat = json.loads(SAIDA.read_text())
    NOMES = json.loads((Path(__file__).parent / "nomes_ug2.json").read_text())   # nomes revisados (P31) por id de ficha
    arqs = {fn.stem: json.loads(fn.read_text()) for fn in (RAIZ / "dados" / "catalogo").glob("*.json")}
    fichas_ = [f for a in arqs.values() for f in a["pecas"]]
    por_cod: dict[str, list] = {}
    for f in fichas_:
        for c in f["codigos"]:
            por_cod.setdefault(c["codigo"], []).append(f)
    # 1) pranchas.json com os dois catálogos
    pj = json.loads((RAIZ / "dados" / "pranchas.json").read_text())
    if "catalogos" not in pj:
        pj = {"padrao": "ug2", "catalogos": {
            "ug2": {"rotulo": "NS200 UG2 FI ABS, 27/03/2026", "catalogo": "Pulsar NS-200 UG2 FI ABS (injeção, ABS de 2 canais, garfo invertido)",
                    "documento": PDF, "nota": "Catálogo da própria Bajaj da geração da Dominar NS200 BR (55 pranchas). A numeração é a dele.", "pranchas": []},
            "carburada": {"rotulo": "NS200 carburada BS IV, referência", "catalogo": pj["catalogo"], "documento": pj["documento"], "nota": pj["nota"], "pranchas": pj["pranchas"]}}}
    pj["catalogos"]["ug2"]["pranchas"] = [{"chave": p["numero"], "titulo": p["titulo"], "titulo_pt": TITULOS_PT[p["numero"]],
                                          "imagem": f"catalogo/fotos/ug2-{p['numero'].zfill(2)}.jpg"} for p in cat["pranchas"]]
    (RAIZ / "dados" / "pranchas.json").write_text(json.dumps(pj, ensure_ascii=False, indent=1) + "\n")
    # 2) sistema de cada prancha: voto dos códigos que já têm ficha
    sist_pr = {}
    for p in cat["pranchas"]:
        v = Counter(f["sistema"] for it in p["itens"] for f in por_cod.get(it["codigo"], [])[:1])
        sist_pr[p["numero"]] = v.most_common(1)[0][0] if v else SISTEMA_PADRAO.get(p["numero"], "sis.quadro")
    # 3) catalogoUg2 nas fichas existentes e fichas novas
    for a in arqs.values():
        for f in a["pecas"]:
            f.pop("catalogoUg2", None)
    novas, sufixo, criadas = {}, Counter(), 0
    for p in cat["pranchas"]:
        for it in p["itens"]:
            f = (por_cod.get(it["codigo"]) or [None])[0]
            if f is None:
                f = novas.get(it["codigo"])
            if f is None:
                sufixo[(p["numero"], it["item"])] += 1
                k = sufixo[(p["numero"], it["item"])]
                fid = f"u{p['numero']}.{it['item'].lower()}" + ("" if k == 1 else chr(96 + k))
                sis = sist_pr[p["numero"]]
                pend = ["nome original no catálogo UG2: " + it["descricao"]]
                if it["obs"]:
                    pend.append("observação do catálogo UG2: " + it["obs"])
                f = {"id": fid, "nome": NOMES.get(fid) or traduzir(it["descricao"]) or it["descricao"], "sistema": sis,
                     "funcao": f"Peça do catálogo de peças da Bajaj da UG2 (prancha {p['numero']}, {TITULOS_PT[p['numero']]}); a função ainda não foi descrita.",
                     "noGrafo": False,
                     "codigos": [{"codigo": it["codigo"], "variante": VAR, "status": "confirmado",
                                  "fonte": {"documento": PDF, "local": f"prancha {p['numero']} ({p['titulo']}) do catálogo UG2, item {it['item']}: {it['descricao']}"}}],
                     "catalogo": None, "modelo3d": {"nivel": None, "detalhe": None, "origem": None}, "fotos": [], "compra": [],
                     "trocaObrigatoria": None, "pendencias": pend}
                novas[it["codigo"]] = f
                arqs[ARQ[sis]]["pecas"].append(f)
                criadas += 1
            if "catalogoUg2" not in f:
                f["catalogoUg2"] = {"prancha": p["numero"], "item": it["item"], "quantidade": it["qtd"]}
    # 4) pendências de variante que a UG2 resolve: o código da ficha (do catálogo local) consta igual na UG2
    n_var = 0
    for f in fichas_:
        outros = {c["codigo"] for c in f["codigos"] if "carburada" in c["variante"]}
        ug = {c["codigo"] for c in f["codigos"] if "UG2" in c["variante"] and c["status"] == "confirmado"}
        if ug & outros and any(x.startswith("variante:") for x in f["pendencias"]):
            f["pendencias"] = [x for x in f["pendencias"] if not x.startswith("variante:")] + [MSG_VAR]
            n_var += 1
    for nome, a in arqs.items():
        (RAIZ / "dados" / "catalogo" / f"{nome}.json").write_text(json.dumps(a, ensure_ascii=False, indent=1) + "\n")
    print(criadas, "fichas novas;", n_var, "pendências de variante resolvidas")


if __name__ == "__main__":
    {"extrair": extrair, "fichas": fichas, "base": base}[sys.argv[1]]()
