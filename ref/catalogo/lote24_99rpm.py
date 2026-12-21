"""Lote 24 (P34, 21/12/2026): 99rpm (Índia), páginas da "Pulsar NS200 (USD Fork, 2023)" pelos códigos da UG2, Chrome do dono (Claude in Chrome).
As 108 páginas de conjunto da NS200 de garfo invertido (produção desde março de 2023, BS6 fase 2, 200 cc DTSi FI) foram lidas e
comparadas com os 55 códigos UG2 das fichas principais sem loja; 52 aparecem no texto de uma página de conjunto (3 não: JL401403, JF531007, YJL04005).
Cada página lista as peças do conjunto com o código e o preço; a imagem é a vista explodida em 3D do conjunto, com a marca da 99rpm
(RENDERIZAÇÃO de catálogo, não foto da peça real): fica dito no campo "local". A página diz "Bajaj Genuine ... for Pulsar NS200 with Upside Down
Fork (Production: March 2023 onwards)": confirmação do vendedor, não da Bajaj, e entra como código "confirmado" da variante.
Uso: python3 ref/catalogo/lote24_99rpm.py  (idempotente; baixa páginas e imagens, confere o código no texto e grava)."""
import hashlib, json, re, urllib.request
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[2]
DATA = "2026-12-21"
BASE = "https://www.99rpm.com/bajaj/"
IMG = "https://www.99rpm.com/media/catalog/product/cache/7/image/1800x/9a78f71f122e46b8368bfe0b8f2ae15a/n/s/"
VAR = "Pulsar NS200 (USD Fork, 2023), BS6 fase 2, 200 cc DTSi FI (anúncio 99rpm, Índia)"
FOTOS = RAIZ / "lab" / "public" / "catalogo" / "fotos"
ITENS = [ln.split("|") for ln in (Path(__file__).with_name("lote24_99rpm.txt")).read_text().splitlines() if ln]


def baixa(url: str) -> bytes:
    return urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"}), timeout=40).read()


def main():
    arqs = {fn.stem: json.loads(fn.read_text()) for fn in (RAIZ / "dados" / "catalogo").glob("*.json")}
    paginas, n = {}, 0
    for cod, slug, img in ITENS:
        url = f"{BASE}{slug}-pulsar-ns200-usd-fork-2023.html"
        if slug not in paginas:
            html = baixa(url).decode("utf-8", "replace")
            paginas[slug] = [re.sub(r"\s+", " ", l.replace("&nbsp;", " ")).strip() for l in re.sub(r"<[^>]+>", "\n", html).split("\n")]
        linha = next((l for l in paginas[slug] if cod in l), None)
        assert linha, f"{cod} não está no texto de {url}"
        linha = re.sub(r"\s*\+?\s*₹.*$", "", linha).strip()
        arquivo = f"99rpm-{slug}.jpg"
        if not (FOTOS / arquivo).exists():
            (FOTOS / arquivo).write_bytes(baixa(IMG + img))
        h = hashlib.sha256((FOTOS / arquivo).read_bytes()).hexdigest()
        for a in arqs.values():
            for f in a["pecas"]:
                if f["id"].startswith("u") or not any(c["codigo"] == cod and c["status"] == "confirmado" for c in f["codigos"]):
                    continue
                if not any(c["url"] == url for c in f["compra"]):
                    f["compra"].append({"url": url, "loja": "99rpm", "pais": "IN", "titulo": f"{linha} (página do conjunto, Pulsar NS200 USD Fork 2023)", "data": DATA, "verificado": True})
                f["fotos"] = [x for x in f["fotos"] if x["arquivo"] != f"catalogo/fotos/{arquivo}"]
                f["fotos"].append({"arquivo": f"catalogo/fotos/{arquivo}", "tipo": "anuncio", "url": IMG + img, "documento": url,
                                   "local": f"imagem de catálogo do conjunto \"{slug}\": vista explodida em 3D com a marca da 99rpm (renderização, não foto da peça real)",
                                   "loja": "99rpm", "vendedor": None, "data": DATA, "sha256": h})
                if not any(c["codigo"] == cod and c["variante"] == VAR for c in f["codigos"]):
                    f["codigos"].append({"codigo": cod, "variante": VAR, "status": "confirmado", "fonte": {"documento": url,
                        "local": f"página do conjunto da 99rpm: \"{linha}\", código {cod} no texto; confirmação do vendedor, não da Bajaj (a página diz produção de março de 2023 em diante, garfo invertido)"}})
                f["pendencias"] = [p for p in f["pendencias"] if not p.startswith("loja:")]
                n += 1
    for nome, a in arqs.items():
        (RAIZ / "dados" / "catalogo" / f"{nome}.json").write_text(json.dumps(a, ensure_ascii=False, indent=1) + "\n")
    print(n, "fichas com loja")


if __name__ == "__main__":
    main()
