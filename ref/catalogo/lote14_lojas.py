"""Lote 14 da F8: primeira rodada de lojas e fotos de anúncio (21/12/2026), feita no Chrome do dono (Claude in Chrome).
Regras do roteiro do lote 1: busca por código entre aspas no Google; só entra o anúncio cuja página foi aberta e que traz o código no texto;
foto = imagem principal do anúncio (og:image), baixada e versionada com URL, página, loja, data e sha256; foto que é renderização ou
diagrama do anúncio (e não foto da peça) é dita assim no campo "local". Nada vira "confirmado" sem anúncio que cite a variante.

Uso: python3 ref/catalogo/lote14_lojas.py  (idempotente).
"""
import hashlib
import json
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[2]
DATA = "2026-12-21"

# ficha, arquivo da catálogo, compras [(url, loja, pais, titulo)], fotos [(arquivo, url da imagem, página, loja, local)]
LOTE = [
    ("p28.1", "roda_t", [
        ("https://www.promart.pe/amortiguador-posterior-pulsar-200-ns-fi-jl122006-1001576601/p", "Promart", "PE", "AMORTIGUADOR POSTERIOR PULSAR 200 NS FI (JL122006)"),
        ("https://www.mercadolibre.com.co/amortiguador-tras-pulsar-200-ns-bajaj-original-jl122006/up/MCOU2415011096", "Mercado Libre", "CO", "Amortiguador Tras Pulsar 200 Ns Bajaj Original Jl122006"),
    ], [
        ("JL122006-promart-1.jpg", "https://promart.vteximg.com.br/arquivos/ids/11359810-1000-1000/imageUrl_1.jpg", "https://www.promart.pe/amortiguador-posterior-pulsar-200-ns-fi-jl122006-1001576601/p", "Promart", "foto principal do anúncio (arte da loja com a etiqueta Bajaj JL122006 e \"Pulsar 200 NS FI\")"),
        ("JL122006-mlco-1.webp", "https://http2.mlstatic.com/D_NQ_NP_831097-MCO118118482635_092026-O-amortiguador-tras-pulsar-200-ns-bajaj-original-jl122006.webp", "https://www.mercadolibre.com.co/amortiguador-tras-pulsar-200-ns-bajaj-original-jl122006/up/MCOU2415011096", "Mercado Libre", "foto principal do anúncio"),
    ], {"confirma": ("Pulsar 200 NS FI (anúncio Promart)", "anúncio da Promart (Peru): título \"Amortiguador posterior Pulsar 200 NS FI\" com o código JL122006 no texto; confirmação do vendedor, não da Bajaj")}),
    ("freio.t.pinca", "freio_t", [
        ("https://www.karkiautoparts.com.np/rear-break-caliper-pul220-ns200-dk151083", "Karki Auto Parts", "NP", "REAR BREAK CALIPER PUL220/ NS200 (DK151083)"),
        ("https://www.99rpm.com/bajaj/brake-caliper-rear-pulsar-200ns.html", "99rpm", "IN", "Bajaj Pulsar 200NS: Rear Brake Caliper (DK151083)"),
    ], [
        ("DK151083-karki-1.jpg", "http://backend.karkiautoparts.com.np/uploads/product/compressed/images/DK151083.jpg", "https://www.karkiautoparts.com.np/rear-break-caliper-pul220-ns200-dk151083", "Karki Auto Parts", "foto principal do anúncio: pinça traseira na caixa Bajaj com a etiqueta DK151083 (ASSEMBLY CALIPER RR)"),
        ("DK151083-99rpm-1.jpg", "https://www.99rpm.com/media/catalog/product/cache/7/image/1800x/9a78f71f122e46b8368bfe0b8f2ae15a/r/e/rear_brake_caliper_pulsar_200ns_2.jpg", "https://www.99rpm.com/bajaj/brake-caliper-rear-pulsar-200ns.html", "99rpm", "imagem do anúncio: diagrama do kit de reparo da pinça (vedações, pistão, sangrador, mola), não é foto da peça"),
    ], {"pendencia": "variante: os resultados do Google de 21/12/2026 (99rpm, Under The Hood, Mercado Libre México, Alibaba) listam o DK151083 só para versões sem ABS; a BR tem ABS, e o código da pinça traseira com ABS ainda não foi achado (P22)"}),
    ("quadro.balanca", "roda_t", [
        ("https://bikeaparts.com/product/jl122013/", "Bike Auto Parts (BikeAparts)", "IN", "JL122013: ARM ASSEMBLY SWING"),
        ("https://www.99rpm.com/bajaj/swing-arm-pulsar-200ns-pnf.html", "99rpm", "IN", "Bajaj Pulsar 200NS: Swing Arm (JL122013)"),
    ], [
        ("JL122013-bikeaparts-1.webp", "https://bikeaparts.com/wp-content/uploads/2025/08/Swing-Arm-Assly.webp", "https://bikeaparts.com/product/jl122013/", "Bike Auto Parts (BikeAparts)", "imagem do anúncio: renderização \"Image for Display Purpose Only\", não é foto da peça"),
        ("JL122013-99rpm-1.jpg", "https://www.99rpm.com/media/catalog/product/cache/7/image/1800x/9a78f71f122e46b8368bfe0b8f2ae15a/s/w/swing_arm_14.jpg", "https://www.99rpm.com/bajaj/swing-arm-pulsar-200ns-pnf.html", "99rpm", "imagem do anúncio: diagrama explodido da balança com os nomes das peças, não é foto da peça"),
    ], {}),
    ("freio.d.cilindro_mestre", "freio_d", [
        ("https://www.mercadolivre.com.br/bomba-de-freio-pulsar-135-180-ns-as200-v15-dominar-400/up/MLBU5992327258", "Mercado Livre", "BR", "Bomba De Freio Pulsar 135 180 Ns As200 V15 Dominar 400 (DJ191056; peça de reposição genérica)"),
    ], [
        ("DJ191056-mlb-1.webp", "https://http2.mlstatic.com/D_NQ_NP_939672-MLM114688189659_072026-O-bomba-de-freio-pulsar-135-180-ns-as200-v15-dominar-400.webp", "https://www.mercadolivre.com.br/bomba-de-freio-pulsar-135-180-ns-as200-v15-dominar-400/up/MLBU5992327258", "Mercado Livre", "foto principal do anúncio (reposição genérica compatível, não é peça original Bajaj)"),
    ], {}),
    ("arref.radiador", "arrefecimento", [
        ("https://fasmotos.com.ar/productos/radiador-bajaj-rouser-ns-200-original-jl601200-en-fas-motos/", "Fas Motos", "AR", "Radiador Bajaj Rouser Ns 200 Original Jl601200"),
        ("https://www.99rpm.com/bajaj/radiator-pulsar-200ns.html", "99rpm", "IN", "Bajaj Pulsar 200NS: Radiator"),
    ], [
        ("JL601200-fasmotos-1.webp", "https://acdn-us.mitiendanube.com/stores/006/853/968/products/d_941670-mla31116216400_062019-b-06a624fe8539f96b0817627905054164-640-0.webp", "https://fasmotos.com.ar/productos/radiador-bajaj-rouser-ns-200-original-jl601200-en-fas-motos/", "Fas Motos", "foto principal do anúncio"),
        ("JL601200-99rpm-1.jpg", "https://www.99rpm.com/media/catalog/product/cache/7/image/1800x/9a78f71f122e46b8368bfe0b8f2ae15a/p/u/pulsar_200ns_radiator_1_1.jpg", "https://www.99rpm.com/bajaj/radiator-pulsar-200ns.html", "99rpm", "imagem do anúncio: diagrama explodido do radiador e do reservatório, não é foto da peça"),
    ], {}),
]


def main():
    arqs = {}
    for fn in (RAIZ / "dados" / "catalogo").glob("*.json"):
        arqs[fn.stem] = json.loads(fn.read_text())
    achadas = 0
    for fid, arq, compras, fotos, extra in LOTE:
        ficha = next(f for f in arqs[arq]["pecas"] if f["id"] == fid)
        for url, loja, pais, titulo in compras:
            if not any(c["url"] == url for c in ficha["compra"]):
                ficha["compra"].append({"url": url, "loja": loja, "pais": pais, "titulo": titulo, "data": DATA, "verificado": True})
        for arquivo, url_img, pagina, loja, local in fotos:
            caminho = RAIZ / "lab" / "public" / "catalogo" / "fotos" / arquivo
            h = hashlib.sha256(caminho.read_bytes()).hexdigest()
            ficha["fotos"] = [ft for ft in ficha["fotos"] if ft["arquivo"] != f"catalogo/fotos/{arquivo}"]
            ficha["fotos"].append({"arquivo": f"catalogo/fotos/{arquivo}", "tipo": "anuncio", "url": url_img, "documento": pagina, "local": local,
                                   "loja": loja, "vendedor": None, "data": DATA, "sha256": h})
        if "confirma" in extra:
            var, local = extra["confirma"]
            cod = ficha["codigos"][0]["codigo"]
            if not any(c["variante"] == var for c in ficha["codigos"]):
                ficha["codigos"].append({"codigo": cod, "variante": var, "status": "confirmado", "fonte": {"documento": compras[0][0], "local": local}})
        ficha["pendencias"] = [p for p in ficha["pendencias"] if not p.startswith("loja:")]
        pend = extra.get("pendencia")
        if pend and pend not in ficha["pendencias"]:
            ficha["pendencias"].append(pend)
        achadas += 1
    for nome, a in arqs.items():
        (RAIZ / "dados" / "catalogo" / f"{nome}.json").write_text(json.dumps(a, ensure_ascii=False, indent=1) + "\n")
    print(achadas, "fichas com loja")


if __name__ == "__main__":
    main()
