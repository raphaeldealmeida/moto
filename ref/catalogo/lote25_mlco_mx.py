"""Lote 25 (P34, 21/12/2026): Mercado Libre México e Colômbia, pelos 3 códigos UG2 que a 99rpm não tinha (Chrome do dono).
Só entra o anúncio cuja página foi aberta e traz o código no texto. Foto = imagem principal (og:image), com sha256.
"Confirmado" por anúncio só quando o anúncio cita NS200/FI/UG; é confirmação do vendedor, não da Bajaj.
Uso: python3 ref/catalogo/lote25_mlco_mx.py  (idempotente)."""
import hashlib, json, urllib.request
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[2]
DATA = "2026-12-21"
FOTOS = RAIZ / "lab" / "public" / "catalogo" / "fotos"
# (código, loja, país, url, imagem, título, variante citada ou None)
ITENS = [
    ("YJL04005", "Mercado Libre México", "MX", "https://www.mercadolibre.com.mx/kit-de-reparacion-mayor-de-caliper-trasero-pulsar-ns200rs200-dominar400250-original-bajaj/up/MLMU4394452132",
     "https://http2.mlstatic.com/D_NQ_NP_841226-MLA114928530749_072026-O-kit-de-reparacion-mayor-de-caliper-trasero-pulsar-ns200rs200-dominar400250-original-bajaj.webp",
     "Kit de reparación mayor de caliper trasero Pulsar NS200/RS200/Dominar 400/250 original Bajaj", "Pulsar NS200"),
    ("JF531007", "Mercado Libre México", "MX", "https://www.mercadolibre.com.mx/biela-bajaj-original-pulsar-ns-200-as-200-rs200-jf531007/up/MLMU3742163187",
     "https://http2.mlstatic.com/D_NQ_NP_948070-MLM105480984819_012026-O-biela-bajaj-original-pulsar-ns-200-as-200-rs200-jf531007.webp",
     "Biela Bajaj original Pulsar NS 200/AS 200/RS200", "Pulsar NS200 FI / UG"),
    ("JL401403", "Mercado Libre Colombia", "CO", "https://www.mercadolibre.com.co/switch-pulsar-ns-150-ns-200-fi-original-bajaj-original/up/MCOU3675965472",
     "https://http2.mlstatic.com/D_NQ_NP_993881-MLA100581870224_122025-O-switch-pulsar-ns-150-ns-200-fi-original-bajaj-original.webp",
     "Switch (chave de ignição) Pulsar NS 150 / NS 200 / FI original Bajaj", "Pulsar NS200 FI"),
]


def main():
    arqs = {fn.stem: json.loads(fn.read_text()) for fn in (RAIZ / "dados" / "catalogo").glob("*.json")}
    n = 0
    for cod, loja, pais, url, img, titulo, var in ITENS:
        arquivo = f"{cod}-ml{pais.lower()}-1.webp"
        if not (FOTOS / arquivo).exists():
            (FOTOS / arquivo).write_bytes(urllib.request.urlopen(urllib.request.Request(img, headers={"User-Agent": "Mozilla/5.0"}), timeout=40).read())
        h = hashlib.sha256((FOTOS / arquivo).read_bytes()).hexdigest()
        for a in arqs.values():
            for f in a["pecas"]:
                if f["id"].startswith("u") or not any(c["codigo"] == cod and c["status"] == "confirmado" for c in f["codigos"]):
                    continue
                if not any(c["url"] == url for c in f["compra"]):
                    f["compra"].append({"url": url, "loja": loja, "pais": pais, "titulo": f"{titulo} ({cod})", "data": DATA, "verificado": True})
                f["fotos"] = [x for x in f["fotos"] if x["arquivo"] != f"catalogo/fotos/{arquivo}"]
                f["fotos"].append({"arquivo": f"catalogo/fotos/{arquivo}", "tipo": "anuncio", "url": img, "documento": url, "local": "foto principal do anúncio (peça real)",
                                   "loja": loja, "vendedor": None, "data": DATA, "sha256": h})
                v = f"{var} (anúncio {loja})"
                if not any(c["codigo"] == cod and c["variante"] == v for c in f["codigos"]):
                    f["codigos"].append({"codigo": cod, "variante": v, "status": "confirmado", "fonte": {"documento": url,
                        "local": f"anúncio do {loja}: \"{titulo}\", código {cod} no texto; confirmação do vendedor, não da Bajaj"}})
                f["pendencias"] = [p for p in f["pendencias"] if not p.startswith("loja:")]
                n += 1
    for nome, a in arqs.items():
        (RAIZ / "dados" / "catalogo" / f"{nome}.json").write_text(json.dumps(a, ensure_ascii=False, indent=1) + "\n")
    print(n, "fichas com loja")


if __name__ == "__main__":
    main()
