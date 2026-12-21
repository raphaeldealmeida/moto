"""Lote 16 (P34, 21/12/2026): Mercado Livre BR pelos códigos da UG2, Chrome do dono (Claude in Chrome).
Busca pelo código (lista.mercadolivre.com.br/<código>) para os 62 códigos UG2 confirmados das fichas principais ainda com pendência `loja:`;
só entra o anúncio cuja página foi aberta e traz o código no texto. 3 acharam: 36JL0007, 36JU0036, JG571014.
Os anúncios dizem "Pulsar NS200/RS200" (não citam Dominar): entram só como compra e foto, sem entrada de código "confirmado".
Foto = og:image do anúncio (foto de produto do vendedor). Uso: python3 ref/catalogo/lote16_ml.py (idempotente)."""
import hashlib, json
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[2]
DATA = "2026-12-21"
ITENS = [
 ("36JL0007", "https://www.mercadolivre.com.br/pistao-bajaj-pulsar-rs200-ns200-as200-36jl0007/up/MLBU6239608603",
  "https://http2.mlstatic.com/D_NQ_NP_757686-CBT109601453355_032026-O-pistao-bajaj-pulsar-rs200-ns200-as200-36jl0007.webp",
  "Pistão Bajaj Pulsar Rs200 Ns200 As200 36jl0007", "foto principal do anúncio (kit pistão, pino, travas e anéis; peça de reposição)"),
 ("36JU0036", "https://www.mercadolivre.com.br/virabrequim-bajaj-pulsar-ns200-bs3-bs4-36ju0036-biela/up/MLBU5415895701",
  "https://http2.mlstatic.com/D_NQ_NP_975116-CBT115473659012_082026-O-virabrequim-bajaj-pulsar-ns200-bs3-bs4-36ju0036-biela.webp",
  "Virabrequim Bajaj Pulsar Ns200 Bs3 Bs4 36ju0036 Biela", "foto principal do anúncio (virabrequim com biela; peça de reposição)"),
 ("JG571014", "https://www.mercadolivre.com.br/filtro-de-oleo-para-bajaj-pulsar-ns200-rs200-jg571014/up/MLBU6234071649",
  "https://http2.mlstatic.com/D_NQ_NP_612471-CBT123622058093_122026-O-filtro-de-oleo-para-bajaj-pulsar-ns200-rs200-jg571014.webp",
  "Filtro De Óleo Para Bajaj Pulsar Ns200 Rs200 Jg571014", "foto principal do anúncio (filtro de papel; peça de reposição)"),
]

def main():
    arqs = {fn.stem: json.loads(fn.read_text()) for fn in (RAIZ / "dados" / "catalogo").glob("*.json")}
    n = 0
    for cod, url, img, titulo, local in ITENS:
        arquivo = f"{cod}-ml-1.webp"
        h = hashlib.sha256((RAIZ / "lab" / "public" / "catalogo" / "fotos" / arquivo).read_bytes()).hexdigest()
        for a in arqs.values():
            for f in a["pecas"]:
                if f["id"].startswith("u") or not any(c["codigo"] == cod and c["status"] == "confirmado" for c in f["codigos"]):
                    continue
                if not any(c["url"] == url for c in f["compra"]):
                    f["compra"].append({"url": url, "loja": "Mercado Livre", "pais": "BR", "titulo": f"{titulo} ({cod})", "data": DATA, "verificado": True})
                f["fotos"] = [x for x in f["fotos"] if x["arquivo"] != f"catalogo/fotos/{arquivo}"]
                f["fotos"].append({"arquivo": f"catalogo/fotos/{arquivo}", "tipo": "anuncio", "url": img, "documento": url, "local": local,
                                   "loja": "Mercado Livre", "vendedor": None, "data": DATA, "sha256": h})
                f["pendencias"] = [p for p in f["pendencias"] if not p.startswith("loja:")]
                n += 1
    for nome, a in arqs.items():
        (RAIZ / "dados" / "catalogo" / f"{nome}.json").write_text(json.dumps(a, ensure_ascii=False, indent=1) + "\n")
    print(n, "fichas com loja")

if __name__ == "__main__":
    main()
