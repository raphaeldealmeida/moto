"""Lote 1, passo 2: lojas, fotos de anúncio e confirmação de códigos das peças principais do trem de força.
Buscas feitas em 20/12/2026 pelo Google (código entre aspas) e páginas abertas no Chrome do dono; o código foi
conferido no texto de cada página. Regra de confirmação (roteiro do lote): anúncio que cita o código E a Dominar 200 /
NS200 BR (a NS200 brasileira é FI desde o lançamento). Anúncios de fora do Brasil só com "Pulsar NS 200" não confirmam.
Uso: python3 ref/catalogo/lote01_lojas.py (idempotente)."""
import hashlib, json
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[2]
D = "2026-12-20"
NOTA = "confirmação do vendedor, não da Bajaj"

# id: (código, confirma?, [(url, loja, país, título, vendedor, foto_arquivo, foto_url, trecho)])
E = {
 "roda.t.eixo": ("JL131203", True, [("https://www.mercadolivre.com.br/eixo-roda-traseira-bajaj-dominar-200250-original/up/MLBU3881450111", "Mercado Livre", "BR", "Eixo Roda Traseira Bajaj Dominar 200/250 Original", "Rota B", "JL131203-ml-1.webp", "https://http2.mlstatic.com/D_NQ_NP_628719-MLB109277498780_042026-O-eixo-roda-traseira-bajaj-dominar-200250-original.webp", "título e compatibilidade \"Dominar 200/250/NS200/NS400Z\"; código JL131203 na página")]),
 "p36.6": ("JL131232", True, [("https://www.mercadolivre.com.br/coxim-bucha-coroa-roda-traseira-bajaj-dominar-160-200/up/MLBU4616408769", "Mercado Livre", "BR", "Coxim Bucha Coroa Roda Traseira Bajaj Dominar 160 200", "Aston Imports", "JL131232-ml-1.webp", "https://http2.mlstatic.com/D_NQ_NP_754964-MLB114434478556_082026-O-coxim-bucha-coroa-roda-traseira-bajaj-dominar-160-200.webp", "título com Dominar 200; \"Número de peça\" e \"Código OEM\" JL131232")]),
 "p18.10": ("DT551403", True, [("https://www.mercadolivre.com.br/mola-pressao-disco-embreagem-bajaj-ns200-original-novo/up/MLBU4286590158", "Mercado Livre", "BR", "Mola Pressão Disco Embreagem Bajaj Ns200 Original Novo", "dbrtech", "DT551403-ml-1.webp", "https://http2.mlstatic.com/D_NQ_NP_958513-MLB114381147159_072026-O-mola-pressao-disco-embreagem-bajaj-ns200-original-novo.webp", "compatibilidade \"Bajaj Pulsar NS200 2020 a 2026\"; código DT551403 na página e na etiqueta da foto")]),
 "trans.pinhao": ("DV101048", True, [
   ("https://www.mercadolivre.com.br/pinhao-de-saida-bajaj-dominar-200-ns-200/up/MLBU3828400741", "Mercado Livre", "BR", "Pinhão De Saída Bajaj Dominar 200 / Ns 200", None, "DV101048-ml-1.webp", "https://http2.mlstatic.com/D_NQ_NP_680007-MLB110939808628_052026-O-pinhao-de-saida-bajaj-dominar-200--ns-200.webp", "título com Dominar 200; \"Número de peça\" e \"Código OEM\" DV101048"),
   ("https://www.pecasrota.com.br/produto/pinhao-de-saida-bajaj-dominar-200-original-359", "Rota Peças", "BR", "Pinhão de Saída Bajaj Dominar 200 Original (R$ 73,00)", "Rota Peças", "DV101048-rota-1.png", "https://cdn.vnda.com.br/pecasrota/2026/09/12/10_13_13_901_22d79a10097c45980921cf16d7bb9afb.png?v=1789218793", "título com Dominar 200; código DV101048 na página e na etiqueta da foto")]),
 "p18.7": ("DT551408", True, [("https://www.powermoto.com.br/produto/placa-de-acionamento-da-embreagem-bajaj-pulsar-ns-200-dt551408/", "Power Moto", "BR", "Placa de Acionamento da Embreagem Bajaj Dominar 200 (DT551408)", "Power Moto", "DT551408-powermoto-1.webp", "https://www.powermoto.com.br/wp-content/uploads/2024/03/dnqnp724884-mla72208901555102023-o.webp", "título \"Bajaj Dominar 200 (DT551408)\"; etiqueta da foto: DT551408, clutch plate")]),
 "p18.8": ("DT551401", False, [("https://www.powermoto.com.br/produto/embreagem-central-bajaj-dt551401/", "Power Moto", "BR", "Embreagem Central Bajaj (DT551401)", "Power Moto", "DT551401-powermoto-1.png", "https://www.powermoto.com.br/wp-content/uploads/2023/07/image-removebg-preview-2024-07-10t124923336.png", "código DT551401 no título; não cita o modelo da moto")]),
 "embreagem.discos": ("36JU0002", False, [("https://www.mercadolibre.com.co/disco-de-clutch-pulsar-ns-200-bajaj-original-36ju0002/up/MCOU2420412634", "Mercado Libre", "CO", "Disco De Clutch Pulsar Ns 200 Bajaj Original 36ju0002", "SPEEDSHOPMEDELLIN", "36JU0002-mlco-1.webp", "https://http2.mlstatic.com/D_NQ_NP_603758-MCO118683680506_102026-O-disco-de-clutch-pulsar-ns-200-bajaj-original-36ju0002.webp", "\"referencia 36JU0002, está diseñado para la Pulsar NS 200\"")]),
 "trans.corrente": ("36JL0009", False, [("https://www.mercadolibre.com.co/kit-de-arrastre-original-pulsar-ns200-bajaj-36jl0009/up/MCOU4394528432", "Mercado Libre", "CO", "Kit De Arrastre Original Pulsar Ns200 Bajaj 36jl0009", "FULLROAD", "36JL0009-mlco-1.webp", "https://http2.mlstatic.com/D_NQ_NP_717963-MCO113641611024_072026-O-kit-de-arrastre-original-pulsar-ns200-bajaj-36jl0009.webp", "código 36JL0009 no título; Pulsar NS200")]),
 "p18.14": ("JG551423", False, [("https://articulo.mercadolibre.com.mx/MLM-3783297808-bajaj-balero-clutch-jg551423-pulsar-rs200-ns200-original-_JM", "Mercado Libre", "MX", "Bajaj Balero Clutch Jg551423 Pulsar Rs200 Ns200 Original", None, "JG551423-mlmx-1.webp", "https://http2.mlstatic.com/D_NQ_NP_943098-MLM86416862586_062025-O-bajaj-balero-clutch-jg551423-pulsar-rs200-ns200-original.webp", "código JG551423 no título e na etiqueta da foto")]),
 "p18.9": ("JU551406", False, [("https://www.mercadolibre.com.co/porta-disco-pulsar-200-ns-bajaj-original-ju551406/up/MCOU2509727620", "Mercado Libre", "CO", "Porta Disco Pulsar 200 Ns Bajaj Original Ju551406", "SPEEDSHOPMEDELLIN", "JU551406-mlco-1.webp", "https://http2.mlstatic.com/D_NQ_NP_781986-MCO111119315310_052026-O-porta-disco-pulsar-200-ns-bajaj-original-ju551406.webp", "código JU551406 no título")]),
 "cambio.eixo_entrada": ("JG551027", False, [("https://www.mercadolibre.com.ar/eje-primario-de-caja-bajaj-rouser-ns-200-original-fas-motos/up/MLAU157722877", "Mercado Libre", "AR", "Eje Primario De Caja Bajaj Rouser Ns 200 Original Fas Motos", "Fas Motos", "JG551027-mlar-1.webp", "https://http2.mlstatic.com/D_NQ_NP_816435-MLA53619397654_022023-O.webp", "código JG551027 na página (Rouser NS 200 é o nome argentino da Pulsar NS 200)")]),
}
# Anúncios abertos em que o código NÃO aparecia na página: não entram (registro para não repetir a busca).
DESCARTADOS = {"embreagem.cesta": "anúncio ML AR \"Canasta Embrague Completa Bajaj Rouser Ns 200\" sem JU551404/DT551400 na página",
               "p18.5": "anúncio ML MX do platô DT551402 não abriu (página genérica do Mercado Libre)"}


def aplicar():
    arqs = {p: json.loads(p.read_text()) for p in (RAIZ / "dados" / "catalogo").glob("*.json")}
    por_id = {f["id"]: f for a in arqs.values() for f in a["pecas"]}
    for fid, (cod, conf, ans) in E.items():
        f = por_id[fid]
        for url, loja, pais, tit, vend, arq, furl, trecho in ans:
            rel = f"catalogo/fotos/{arq}"
            h = hashlib.sha256((RAIZ / "lab" / "public" / rel).read_bytes()).hexdigest()
            f["fotos"] = [x for x in f["fotos"] if x["arquivo"] != rel] + [{"arquivo": rel, "tipo": "anuncio", "url": furl, "documento": url,
                "local": "foto principal do anúncio", "loja": loja, "vendedor": vend, "data": D, "sha256": h}]
            f["compra"] = [x for x in f["compra"] if x["url"] != url] + [{"url": url, "loja": loja, "pais": pais,
                "titulo": tit + (f" ({vend})" if vend and vend != loja else ""), "data": D, "verificado": True}]
        if conf:
            url, loja, pais, tit, vend, *_ , trecho = ans[0]
            f["codigos"] = [c for c in f["codigos"] if c["fonte"]["documento"] != url]
            f["codigos"].insert(0, {"codigo": cod, "variante": "Dominar NS200 BR (FI)", "status": "confirmado",
                "fonte": {"documento": url, "local": f"anúncio \"{tit}\"" + (f", vendedor {vend}" if vend else "") + f": {trecho} (visto em 20/12/2026; {NOTA})"}})
    for fid, motivo in DESCARTADOS.items():
        p = f"loja: {motivo}; buscar de novo"
        if p not in por_id[fid]["pendencias"]:
            por_id[fid]["pendencias"].append(p)
    # Peças principais sem loja: pendência explícita.
    for f in por_id.values():
        if f.get("principal") and not f["compra"]:
            p = "loja: não buscada no lote 1 (busca feita só nas peças de desgaste e nas que têm 3D); buscar pelo código"
            if not any(x.startswith("loja:") for x in f["pendencias"]):
                f["pendencias"].append(p)
    for p, a in arqs.items():
        p.write_text(json.dumps(a, ensure_ascii=False, indent=1) + "\n")


if __name__ == "__main__":
    aplicar()
    print(len(E), "peças com loja;", sum(1 for v in E.values() if v[1]), "códigos confirmados")
