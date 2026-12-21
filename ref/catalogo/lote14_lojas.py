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
    ], {"confirma": ("JL122006", "Pulsar 200 NS FI (anúncio Promart)", "anúncio da Promart (Peru): título \"Amortiguador posterior Pulsar 200 NS FI\" com o código JL122006 no texto; confirmação do vendedor, não da Bajaj", 0)}),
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
    # --- Segunda rodada (21/12/2026): códigos Euro IV (FI, ABS) do catálogo da bajaj.by ---
    ("freio.t.pinca", "freio_t", [
        ("https://www.mercadolibre.com.co/mordaza-freno-trasero-dominar-400-ug-pulsar-ns-fi-bajaj-ori/up/MCOU3035109447", "Mercado Libre", "CO", "Mordaza Freno Trasero Dominar 400 Ug / Pulsar Ns Fi Bajaj Ori (DT131826)"),
        ("https://elgaragedemimoto.com/calipers-de-frenos/1044-caliper-trasero-bajaj-pulsar-ns200-fi-rs200-dominar-250-400.html", "El Garage de mi Moto", "MX", "Caliper Trasero Bajaj Pulsar Ns200/fi Rs200 Dominar 250/400 DT131826"),
        ("https://www.mototarz.com/bajaj-pulsar-ns-200-arka-fren-alt-merkez-dt131826-4249", "Mototarz", "TR", "Bajaj Pulsar NS 200 Arka Fren Alt Merkez DT131826"),
    ], [
        ("DT131826-mlco-1.webp", "https://http2.mlstatic.com/D_NQ_NP_655468-MLA82433741568_022025-O-mordaza-freno-trasero-dominar-400-ug-pulsar-ns-fi-bajaj-ori.webp", "https://www.mercadolibre.com.co/mordaza-freno-trasero-dominar-400-ug-pulsar-ns-fi-bajaj-ori/up/MCOU3035109447", "Mercado Libre", "foto principal do anúncio (pinça traseira DT131826 sobre a caixa Bajaj)"),
    ], {"confirma": ("DT131826", "Pulsar NS200 FI (anúncios Mercado Libre Colômbia e El Garage de mi Moto)", "anúncios que citam o código DT131826 com \"Pulsar Ns Fi\" (Mercado Libre Colômbia) e \"Pulsar Ns200/fi ... Dominar 250/400\" (El Garage de mi Moto, México); confirmação do vendedor, não da Bajaj", 0)}),
    ("freio.t.cilindro_mestre", "freio_t", [
        ("https://www.mercadolibre.com.co/bomba-de-freno-trasero-pulsar-ns-200-original-bajaj-dt131866/up/MCOU3111511341", "Mercado Libre", "CO", "Bomba De Freno Trasero Pulsar Ns 200 Original Bajaj Dt131866"),
        ("https://partsonbike.com/product/bajaj-rear-master-cylinder-assembly-p-no-dt131866-pulsar-rs-200-ns-160-ns-200-bs-4-bs-6-2017-2025/", "Parts on Bike", "IN", "Bajaj REAR MASTER CYLINDER ASSEMBLY P.NO DT131866 PULSAR-RS 200/NS-160/NS-200 BS-4/BS-6 2017-2025"),
    ], [
        ("DT131866-mlco-1.webp", "https://http2.mlstatic.com/D_NQ_NP_725423-MCO83349033628_042025-O-bomba-de-freno-trasero-pulsar-ns-200-original-bajaj-dt131866.webp", "https://www.mercadolibre.com.co/bomba-de-freno-trasero-pulsar-ns-200-original-bajaj-dt131866/up/MCOU3111511341", "Mercado Libre", "foto principal do anúncio (mestre traseiro com reservatório e caixa Bajaj)"),
        ("DT131866-partsonbike-1.webp", "https://partsonbike.com/wp-content/uploads/DT131866-1748848970232-32640401.webp", "https://partsonbike.com/product/bajaj-rear-master-cylinder-assembly-p-no-dt131866-pulsar-rs-200-ns-160-ns-200-bs-4-bs-6-2017-2025/", "Parts on Bike", "foto principal do anúncio"),
    ], {}),
    ("freio.d.pinca", "freio_d", [
        ("https://www.99rpm.com/bajaj/front-caliper-pulsar-rs200-bsiv.html", "99rpm", "IN", "Bajaj Pulsar RS200 BS4 DTSi: Front Caliper (DT131853 \"for vehicles with ABS\")"),
        ("https://bikeaparts.com/product/dt131853/", "Bike Auto Parts (BikeAparts)", "IN", "DT131853 - Bike Auto Parts"),
    ], [
        ("DT131853-99rpm-1.jpg", "https://www.99rpm.com/media/catalog/product/cache/7/image/1800x/9a78f71f122e46b8368bfe0b8f2ae15a/f/r/front_caliper_pulsar_rs_200_2.jpg", "https://www.99rpm.com/bajaj/front-caliper-pulsar-rs200-bsiv.html", "99rpm", "imagem do anúncio: renderização da pinça dianteira com a etiqueta Bajaj Genuine Parts, não é foto da peça"),
        ("DT131853-bikeaparts-1.webp", "https://bikeaparts.com/wp-content/uploads/2025/08/Caliper-Assly.webp", "https://bikeaparts.com/product/dt131853/", "Bike Auto Parts (BikeAparts)", "imagem do anúncio: renderização \"Image for Display Purpose Only\", não é foto da peça"),
    ], {}),
    ("abs.unidade", "freio_d", [
        ("https://www.mercadolibre.com.co/unidad-abs-pulsar-ns-200-original-jl131929/up/MCOU3131351791", "Mercado Libre", "CO", "Unidad Abs Pulsar Ns 200 Original Jl131929"),
        ("https://www.croslandrepuestos.pe/unidad-abs-jl131929/p", "Crosland Repuestos", "PE", "UNIDAD ABS (JL131929)"),
        ("https://www.99rpm.com/bajaj/abs-system-pulsar-ns200-bsiv.html", "99rpm", "IN", "Bajaj Pulsar NS200 (BS4, 2017-19): ABS System (Abs Unit-K16A, 1Ch Abs, JL131926 | JL131929)"),
    ], [
        ("JL131929-mlco-1.webp", "https://http2.mlstatic.com/D_NQ_NP_732351-MCO83897979359_042025-O-unidad-abs-pulsar-ns-200-original-jl131929.webp", "https://www.mercadolibre.com.co/unidad-abs-pulsar-ns-200-original-jl131929/up/MCOU3131351791", "Mercado Libre", "foto principal do anúncio (unidade ABS na caixa Bajaj)"),
        ("JL131929-crosland-1.jpg", "https://croslandpe.vtexassets.com/arquivos/ids/174706/JL131929_2.jpg", "https://www.croslandrepuestos.pe/unidad-abs-jl131929/p", "Crosland Repuestos", "foto principal do anúncio"),
        ("JL131929-99rpm-1.jpg", "https://www.99rpm.com/media/catalog/product/cache/7/image/1800x/9a78f71f122e46b8368bfe0b8f2ae15a/a/b/abs_system_pulsar_ns200_bsiv.jpg", "https://www.99rpm.com/bajaj/abs-system-pulsar-ns200-bsiv.html", "99rpm", "imagem do anúncio: diagrama do ABS com as mangueiras e os parafusos banjo, não é foto da peça"),
    ], {"pendencia": "variante: a 99rpm descreve o JL131929 como \"Abs Unit K16A (1Ch ABS)\" da NS200 BS4 2017–19, isto é, ABS de UM canal; a Dominar BR tem ABS de DOIS canais (2023 em diante), com outra unidade: achar o código dela"}),
    ("injecao.corpo_borboleta", "injecao", [
        ("https://www.croslandrepuestos.pe/cuerpo-de-aceleracion-dt611210/p", "Crosland Repuestos", "PE", "CUERPO DE ACELERACION - DT611210 - PULSAR 200 NS FI"),
        ("https://www.99rpm.com/bajaj/throttle-body-pulsar-rs200-bsiv.html", "99rpm", "IN", "Bajaj Pulsar RS200 BS4 DTSi: Throttle Body (Assly Throttle Body Evap Phase-III DT611210)"),
    ], [
        ("DT611210-crosland-1.jpg", "https://croslandpe.vtexassets.com/arquivos/ids/185959/DT611210_2.jpg", "https://www.croslandrepuestos.pe/cuerpo-de-aceleracion-dt611210/p", "Crosland Repuestos", "foto principal do anúncio (corpo de borboleta com TPS, motor de passo e mangueira do EVAP)"),
        ("DT611210-99rpm-1.jpg", "https://www.99rpm.com/media/catalog/product/cache/7/image/1800x/9a78f71f122e46b8368bfe0b8f2ae15a/t/h/throttle_body_pulsar_rs_200_1.jpg", "https://www.99rpm.com/bajaj/throttle-body-pulsar-rs200-bsiv.html", "99rpm", "imagem do anúncio: diagrama do corpo de borboleta com motor de passo, sensor MAP e TPS, não é foto da peça"),
    ], {"confirma": ("DT611210", "Pulsar 200 NS FI (anúncio Crosland)", "anúncio da Crosland Repuestos (Peru): \"Cuerpo de aceleración - DT611210 - Pulsar 200 NS FI\"; confirmação do vendedor, não da Bajaj", 0)}),
    ("injecao.injetor", "injecao", [
        ("https://mysparemarket.com/products/fuel-injector-white-dot-jg611007", "MySpareMarket", "IN", "FUEL INJECTOR WHITE DOT-JG611007"),
    ], [
        ("JG611007-mysparemarket-1.png", "https://mysparemarket.com/cdn/shop/files/SHOPIFYNEWUPLOADS_62.png", "https://mysparemarket.com/products/fuel-injector-white-dot-jg611007", "MySpareMarket", "imagem do anúncio (arte da loja com o código JG611007 e a logomarca KTM; o injetor serve também a Duke e RC 200)"),
    ], {}),
    # --- Terceira rodada (21/12/2026): códigos da UG2 FI ABS (catálogo Bajaj de 27/03/2026), lojas do Brasil, Peru e México ---
    ("freio.t.pinca", "freio_t", [
        ("https://www.pecasrota.com.br/produto/conjunto-de-pinca-traseira-bajaj-ns-200-ns-400z-original-515", "Rota Peças", "BR", "Conjunto de Pinça Traseira Bajaj Ns 200 / Ns 400z Original (JR131883; Dominar NS200 e NS400Z)"),
    ], [
        ("JR131883-rota-1.png", "https://cdn.vnda.com.br/pecasrota/2026/05/22/08_39_32_510_c35d47218dad402d70b66cfba46096ab.png", "https://www.pecasrota.com.br/produto/conjunto-de-pinca-traseira-bajaj-ns-200-ns-400z-original-515", "Rota Peças", "foto principal do anúncio (pinça traseira JR131883 sobre a caixa Bajaj, com a etiqueta)"),
    ], {"confirma": ("JR131883", "Dominar NS200 (anúncio Rota Peças, Brasil)", "anúncio da Rota Peças (BR): \"Conjunto Pinça de Freio Original Bajaj para Dominar NS200 e Dominar NS400Z\", código JR131883; confirmação do vendedor, não da Bajaj", 0)}),
    ("freio.t.cilindro_mestre", "freio_t", [
        ("https://www.pecasrota.com.br/produto/cilindro-mestre-traseiro-bajaj-dominar-200-24-25-original-535", "Rota Peças", "BR", "Cilindro Mestre Traseiro Bajaj Dominar 200 24-25 Original (JL131990)"),
    ], [
        ("JL131990-rota-1.png", "https://cdn.vnda.com.br/pecasrota/2026/05/27/15_59_08_814_d03b86952ae18a4b18234da9ca8487bc.png", "https://www.pecasrota.com.br/produto/cilindro-mestre-traseiro-bajaj-dominar-200-24-25-original-535", "Rota Peças", "foto principal do anúncio (mestre traseiro com mangueira e reservatório)"),
    ], {"confirma": ("JL131990", "Dominar 200, 2024 em diante (anúncio Rota Peças, Brasil)", "anúncio da Rota Peças (BR): \"Cilindro Mestre Traseiro Bajaj Dominar 200 24-25 Original\", compatível com a \"Bajaj Dominar 200 – Ano 2024 em diante\"; confirmação do vendedor, não da Bajaj", 0)}),
    ("injecao.bomba", "injecao", [
        ("https://www.pecasrota.com.br/produto/bomba-de-combustivel-bajaj-dominar-e-ns-160-200-original-17", "Rota Peças", "BR", "Bomba De Combustível Bajaj Dominar e NS 160/200 Original (AA201375)"),
        ("https://www.croslandrepuestos.pe/bomba-para-combustible-aa201375/p", "Crosland Repuestos", "PE", "BOMBA PARA COMBUSTIBLE - AA201375 - PULSAR 200 NS FI 2023, 2023 NEW, 200 NS TD FI UG2"),
    ], [
        ("AA201375-rota-1.jpg", "https://cdn.vnda.com.br/pecasrota/2025/12/17/16_16_17_395_e304b3a31273dd7561a4a117b3055215.jpg", "https://www.pecasrota.com.br/produto/bomba-de-combustivel-bajaj-dominar-e-ns-160-200-original-17", "Rota Peças", "foto principal do anúncio (módulo da bomba de combustível)"),
        ("AA201375-crosland-1.jpg", "https://croslandpe.vtexassets.com/arquivos/ids/174908/AA201375_2.jpg", "https://www.croslandrepuestos.pe/bomba-para-combustible-aa201375/p", "Crosland Repuestos", "foto principal do anúncio"),
    ], {"confirma": [("AA201375", "Dominar e NS 160/200 (anúncio Rota Peças, Brasil)", "anúncio da Rota Peças (BR): \"Bomba De Combustível Bajaj Dominar e NS 160/200 Original\", código AA201375; confirmação do vendedor, não da Bajaj", 0), ("AA201375", "Pulsar 200 NS TD FI UG2 (anúncio Crosland, Peru)", "anúncio da Crosland (Peru): bomba AA201375 para \"Pulsar 200 NS FI 2023\" e \"Pulsar 200 NS TD FI UG2\"; confirmação do vendedor, não da Bajaj", 1)]}),
    ("injecao.ecu", "injecao", [
        ("https://www.croslandrepuestos.pe/ecu-pd351425/p", "Crosland Repuestos", "PE", "ECU - PD351425 - PULSAR 200 NS FI 2023, 200 NS TD FI UG2"),
    ], [
        ("PD351425-crosland-1.jpg", "https://croslandpe.vtexassets.com/arquivos/ids/167760/PD351425_2.jpg", "https://www.croslandrepuestos.pe/ecu-pd351425/p", "Crosland Repuestos", "foto principal do anúncio (ECU com a etiqueta Bajaj PD 35 1425)"),
    ], {}),
    ("p28.1", "roda_t", [
        ("https://www.croslandrepuestos.pe/amortiguador-jf122134/p", "Crosland Repuestos", "PE", "AMORTIGUADOR - JF122134 - PULSAR 200 NS FI 2023 NEW, 200 NS TD FI UG2"),
    ], [
        ("JF122134-crosland-1.jpg", "https://croslandpe.vtexassets.com/arquivos/ids/176171/JF122134_2.jpg", "https://www.croslandrepuestos.pe/amortiguador-jf122134/p", "Crosland Repuestos", "foto principal do anúncio (monoshock com mola vermelha, o da UG2)"),
    ], {}),
    ("garfo.tubos", "direcao", [
        ("https://www.mercadolibre.com.co/suspension-completa-invertida-pulsar-ns-200ug-original-bajaj/up/MCOU3068716370", "Mercado Libre", "CO", "Suspensión Completa Invertida Pulsar Ns 200ug Original Bajaj (JL121032)"),
    ], [
        ("JL121032-mlco-1.webp", "https://http2.mlstatic.com/D_NQ_NP_974624-MCO83057996131_032025-O-suspension-completa-invertida-pulsar-ns-200ug-original-bajaj.webp", "https://www.mercadolibre.com.co/suspension-completa-invertida-pulsar-ns-200ug-original-bajaj/up/MCOU3068716370", "Mercado Libre", "foto principal do anúncio (o par de pernas do garfo invertido, na caixa)"),
    ], {}),
    ("freio.d.pinca", "freio_d", [
        ("https://articulo.mercadolibre.com.mx/MLM-3688167185-caliper-de-freno-delantero-bajaj-original-ns400z-ns200-ug-_JM", "Mercado Libre", "MX", "Caliper De Freno Delantero Bajaj Original / Ns400z/ Ns200 Ug (JL132013)"),
    ], [
        ("JL132013-mlmx-1.webp", "https://http2.mlstatic.com/D_NQ_NP_629415-MLA118303677312_102026-O-caliper-de-freno-delantero-bajaj-original-ns400z-ns200-ug.webp", "https://articulo.mercadolibre.com.mx/MLM-3688167185-caliper-de-freno-delantero-bajaj-original-ns400z-ns200-ug-_JM", "Mercado Libre", "foto principal do anúncio (pinça dianteira na caixa Bajaj)"),
    ], {"confirma": ("JL132013", "Pulsar NS200 UG (anúncio Mercado Libre México)", "anúncio do Mercado Libre México: \"Caliper de freno delantero Bajaj original / Ns400z / Ns200 Ug\", com o código JL132013; confirmação do vendedor, não da Bajaj", 0)}),
    ("abs.unidade", "freio_d", [
        ("https://www.croslandrepuestos.pe/unidad-abs-jr131983/p", "Crosland Repuestos", "PE", "UNIDAD ABS - JR131983 - PULSAR 160 NS TD FI UG2, 200 NS TD FI UG2"),
        ("https://mittalautospares.in/p/368639/unit-abs-wet-from-usd-fork-apr24-jr131984", "Mittal Auto Spares", "IN", "Unit ABS Wet [From USD Fork (Apr24)] – JR131984 for BAJAJ PULSAR N 160cc 2025"),
    ], [], {"pendencia": "variante: a Crosland (Peru) lista o JR131983 como unidade ABS da \"Pulsar 200 NS TD FI UG2\" e a Mittal (Índia) lista o JR131984 como \"From USD Fork (Apr24)\"; o catálogo da Bajaj de março de 2026 traz só o JR131984. Os dois códigos existem para a UG2: o JR131984 parece ser o mais novo (a partir de abr/2024), mas isso não está dito em fonte", "codigo_extra": ("JR131983", "Pulsar 200 NS TD FI UG2 (anúncio Crosland, Peru)", "anúncio da Crosland (Peru): \"Unidad ABS - JR131983 - Pulsar 160 NS TD FI UG2, Pulsar 200 NS TD FI UG2\"; confirmação do vendedor, não da Bajaj", 0)}),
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
            conf = extra["confirma"]
            for cod, var, local, idx in (conf if isinstance(conf, list) else [conf]):
                if not any(c["variante"] == var and c["codigo"] == cod for c in ficha["codigos"]):
                    ficha["codigos"].append({"codigo": cod, "variante": var, "status": "confirmado", "fonte": {"documento": compras[idx][0], "local": local}})
        ficha["pendencias"] = [p for p in ficha["pendencias"] if not p.startswith("loja:")]
        if "codigo_extra" in extra:
            cod, var, local, idx = extra["codigo_extra"]
            if not any(c["codigo"] == cod and c["variante"] == var for c in ficha["codigos"]):
                ficha["codigos"].append({"codigo": cod, "variante": var, "status": "confirmado", "fonte": {"documento": compras[idx][0], "local": local}})
        pend = extra.get("pendencia")
        if pend and pend not in ficha["pendencias"]:
            ficha["pendencias"].append(pend)
        achadas += 1
    for nome, a in arqs.items():
        (RAIZ / "dados" / "catalogo" / f"{nome}.json").write_text(json.dumps(a, ensure_ascii=False, indent=1) + "\n")
    print(achadas, "fichas com loja")


if __name__ == "__main__":
    main()
