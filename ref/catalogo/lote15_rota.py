"""Lote 15 (P32, 21/12/2026): Rota Peças (pecasrota.com.br, BR) pelos códigos da UG2, Chrome do dono (Claude in Chrome).
Busca pelo código no site da loja (/busca?q=CÓDIGO); só entra o anúncio cuja página foi aberta e traz o código no texto.
Foto = imagem principal do anúncio (og:image), baixada em lab/public/catalogo/fotos/<CÓDIGO>-rota-1.<ext>, com sha256.
"Confirmado" por anúncio só quando o título cita Dominar 200 / NS200 / NS 160/200; é confirmação do vendedor, não da Bajaj.
Anúncios de kit com vários códigos (pastilhas dianteira+traseira, 3 velas) e o conjunto manete/embreagem ficam de fora.
Uso: python3 ref/catalogo/lote15_rota.py  (idempotente)."""
import hashlib, json
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[2]
DATA = "2026-12-21"
BASE = "https://www.pecasrota.com.br/produto/"
CDN = "https://cdn.vnda.com.br/pecasrota/"
# (código, slug, caminho da imagem, título do anúncio, variante citada ou None se não confirma)
ITENS = []
for ln in (Path(__file__).with_name("lote15_rota.txt")).read_text().splitlines():
    c, s, p, t, v, conf = ln.split("|")
    ITENS.append((c, s, p, t, v, conf == "1"))


def main():
    arqs = {fn.stem: json.loads(fn.read_text()) for fn in (RAIZ / "dados" / "catalogo").glob("*.json")}
    n = 0
    for cod, slug, img, titulo, var, confirma in ITENS:
        url = BASE + slug
        arquivo = f"{cod}-rota-1.{img.rsplit('.', 1)[1]}"
        h = hashlib.sha256((RAIZ / "lab" / "public" / "catalogo" / "fotos" / arquivo).read_bytes()).hexdigest()
        for arq, a in arqs.items():
            for f in a["pecas"]:
                if f["id"].startswith("u") or not any(c["codigo"] == cod and c["status"] == "confirmado" for c in f["codigos"]):
                    continue
                if not any(c["url"] == url for c in f["compra"]):
                    f["compra"].append({"url": url, "loja": "Rota Peças", "pais": "BR", "titulo": f"{titulo} ({cod})", "data": DATA, "verificado": True})
                f["fotos"] = [x for x in f["fotos"] if x["arquivo"] != f"catalogo/fotos/{arquivo}"]
                f["fotos"].append({"arquivo": f"catalogo/fotos/{arquivo}", "tipo": "anuncio", "url": CDN + img, "documento": url, "local": "foto principal do anúncio (peça real)",
                                   "loja": "Rota Peças", "vendedor": None, "data": DATA, "sha256": h})
                if confirma:
                    v = f"{var} (anúncio Rota Peças, Brasil)"
                    if not any(c["codigo"] == cod and c["variante"] == v for c in f["codigos"]):
                        f["codigos"].append({"codigo": cod, "variante": v, "status": "confirmado", "fonte": {"documento": url,
                            "local": f"anúncio da Rota Peças (BR): \"{titulo}\", código {cod} no texto; confirmação do vendedor, não da Bajaj"}})
                f["pendencias"] = [p for p in f["pendencias"] if not p.startswith("loja:")]
                n += 1
    for nome, a in arqs.items():
        (RAIZ / "dados" / "catalogo" / f"{nome}.json").write_text(json.dumps(a, ensure_ascii=False, indent=1) + "\n")
    print(n, "fichas com loja")


if __name__ == "__main__":
    main()
