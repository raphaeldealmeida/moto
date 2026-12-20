"""Lote 1, ajuste pedido pelo dono (20/12/2026): fotos da borracha da coroa (JL131232, p36.6) em outros ângulos,
para o modelo detalhado (ref/blender/borracha_coroa.py → lab/public/pecas/detalhado/p36.6-borracha.glb).
Páginas abertas no Chrome do dono em 20/12/2026; o código JL131232 aparece no texto de todas.
Uso: python3 ref/catalogo/lote01_detalhado.py (idempotente)."""
import hashlib, json
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[2]
D = "2026-12-20"
FOTOS = [  # (arquivo, url da imagem, página, loja, país, título, ângulo)
 ("JL131232-stocknuts-1.jpg", "https://static.wixstatic.com/media/b3f7ba_8a193ce5d9f14f13b253b4a343f5ec63~mv2.jpg", "https://www.stocknuts.in/product-page/jl131232-damper-bush", "Stock Nuts Automotive", "IN", "JL131232|DAMPER BUSH", "de lado, quase rasante: dá a altura dos blocos"),
 ("JL131232-mlco-1.webp", "https://http2.mlstatic.com/D_NQ_NP_2X_775021-MCO118479912892_102026-F-caucho-campana-pulsar-ns-200-set-x6-pcs-bajaj-origi-jl131232.webp", "https://www.mercadolibre.com.co/caucho-campana-pulsar-ns-200-set-x6-pcs-bajaj-origi-jl131232/up/MCOU2429271158", "Mercado Libre", "CO", "Caucho Campana Pulsar Ns 200 Set X6 Pcs Bajaj Origi Jl131232", "de lado e de perto: perfil dos blocos e das pontes"),
 ("JL131232-mlco-2.webp", "https://http2.mlstatic.com/D_NQ_NP_2X_853696-MCO118480060164_102026-F-caucho-campana-pulsar-ns-200-set-x6-pcs-bajaj-origi-jl131232.webp", "https://www.mercadolibre.com.co/caucho-campana-pulsar-ns-200-set-x6-pcs-bajaj-origi-jl131232/up/MCOU2429271158", "Mercado Libre", "CO", "Caucho Campana Pulsar Ns 200 Set X6 Pcs Bajaj Origi Jl131232", "3/4, de pé; parece renderização, não foto: usada só para ler a forma"),
 ("JL131232-mlmx-1.webp", "https://http2.mlstatic.com/D_NQ_NP_2X_969662-MLM105590373881_012026-F-goma-impacto-damper-bajaj-original-pulsar-ns-200-jl131232.webp", "https://www.mercadolibre.com.mx/goma-impacto-damper-bajaj-original-pulsar-ns-200-jl131232/up/MLMU3745008581", "Mercado Libre", "MX", "Goma Impacto Damper Bajaj Original Pulsar Ns 200 Jl131232", "de cima: os 12 blocos, as pontes em U e os furos"),
]
arqs = {p: json.loads(p.read_text()) for p in (RAIZ / "dados" / "catalogo").glob("*.json")}
f = next(x for a in arqs.values() for x in a["pecas"] if x["id"] == "p36.6")
for arq, furl, pag, loja, pais, tit, angulo in FOTOS:
    rel = f"catalogo/fotos/{arq}"
    h = hashlib.sha256((RAIZ / "lab" / "public" / rel).read_bytes()).hexdigest()
    f["fotos"] = [x for x in f["fotos"] if x["arquivo"] != rel] + [{"arquivo": rel, "tipo": "anuncio", "url": furl, "documento": pag,
        "local": f"galeria do anúncio; ângulo: {angulo}", "loja": loja, "vendedor": None, "data": D, "sha256": h}]
    if not any(c["url"] == pag for c in f["compra"]):
        f["compra"].append({"url": pag, "loja": loja, "pais": pais, "titulo": tit, "data": D, "verificado": True})
f["modelo3d"]["detalhado"] = {
    "arquivo": "pecas/detalhado/p36.6-borracha.glb",
    "origem": "ref/blender/borracha_coroa.py (Blender 4.2)",
    "fotos": [f"catalogo/fotos/{x[0]}" for x in FOTOS] + ["catalogo/fotos/JL131232-ml-1.webp"],
    "nota": "forma lida nas fotos de cima, de lado e de 3/4 (12 blocos em cunha, pontes em U, furos em blocos alternados); medidas estimadas, iguais às do modelo simples. Serve para ver a peça; não foi medida.",
}
for p, a in arqs.items():
    p.write_text(json.dumps(a, ensure_ascii=False, indent=1) + "\n")
print(len(f["fotos"]), "fotos;", len(f["compra"]), "lojas")
