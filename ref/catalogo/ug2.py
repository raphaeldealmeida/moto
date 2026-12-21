"""Catálogo de peças da Pulsar NS-200 UG2 FI ABS (Bajaj, 27/03/2026): a geração da Dominar NS200 BR (injeção, ABS de 2 canais, garfo invertido).
PDF em manuais/bajaj-pulsar-ns200-ug2-fi-abs-parts-catalogue-2026-03.pdf (origem em dados/catalogo-ug2.json).

  python3 ref/catalogo/ug2.py extrair   -> lê o texto do PDF (pdftotext -layout) e grava dados/catalogo-ug2.json
  python3 ref/catalogo/ug2.py fichas    -> todo código de ficha que aparece no catálogo ganha uma entrada "confirmado" da variante UG2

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


def extrair():
    texto = subprocess.run(["pdftotext", "-layout", str(RAIZ / PDF), "-"], capture_output=True, text=True, check=True).stdout
    partes = re.split(r"Pulsar NS-200 FI ABS\s+(\d+[A-Za-z]?)\.\s+", texto)
    pranchas: dict[str, dict] = {}
    for i in range(1, len(partes), 2):
        n, corpo = partes[i], partes[i + 1]
        p = pranchas.setdefault(n, {"numero": n, "titulo": corpo.split("\n", 1)[0].strip(), "itens": []})
        for linha in corpo.split("\n")[1:]:
            m = re.match(r"^\s*(\d+[A-Za-z]?)\s+([A-Z0-9]{8})\s+(.+?)\s{2,}(\d+)\s*(.*)$", linha) or re.match(r"^\s*(\d+[A-Za-z]?)\s+([A-Z0-9]{8})\s+(.+?)\s+(\d+)\s*$", linha)
            if m:
                a, b, c, e, f = (list(m.groups()) + [""])[:5]
                p["itens"].append({"item": a.strip(), "codigo": b.strip(), "descricao": c.strip(), "qtd": int(e), "obs": (f or "").strip()})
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


if __name__ == "__main__":
    {"extrair": extrair, "fichas": fichas}[sys.argv[1]]()
