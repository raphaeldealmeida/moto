# AGENTS.md: regras para qualquer agente (Claude Code, Antigravity, outro)

Leia este arquivo inteiro antes de mexer em qualquer coisa. Ele vale sem o dono pedir.

## O projeto

Laboratório pessoal de estudo: um "gêmeo digital" da Bajaj Dominar NS200 BR. Site: https://raphaeldealmeida.github.io/moto/lab/ (GitHub Pages).

- `lab/`: Vite + TypeScript + Vitest (modelos, páginas, 3D com Three.js). Um programa, três módulos do site: Laboratório, Peças e Manutenção (`lab/src/modulos.ts`).
  Página de sistema em Peças usa o molde `lab/src/ui/sistema/` (guia: `docs/molde-pecas.md`); mudança de disposição se faz nele, uma vez só.
- `index.html` (início), `aulas/`, `simuladores/` (uma pasta por simulador, um cartão em `simuladores/index.html`): HTML próprio, sem build. A barra de todas as telas é `comum/barra.js`, que também guarda o tema claro/escuro (`html[data-tema]`; cor nova sempre por variável). As ligações de um assunto entre aula, peça, manutenção e experimento ficam em `comum/assuntos.js`; aula, guia ou experimento novo entra lá. Os desenhos animados do início são SVG no HTML com `comum/icones.css`.
- `ref/`: referência em Python 3, só biblioteca padrão. O TypeScript e o Python devem concordar com margem de 1e-6, via `dados/casos/*.json` (`ref/gerar_casos.py`).
- `dados/`: fatos (`fatos.json`), grafo de peças (`grafo.json`), catálogo (`catalogo/<sistema>.json`), fotos (`fotos.json`), manutenção.
- `docs/`: `plano-v8.md` (o plano do projeto; é a fonte da verdade), `contratos.md`, `margens.md`, `molde-pecas.md`, `lotes/` (roteiros e laudos).
- `manuais/`: PDFs da Bajaj (versionados por escolha do dono; não levantar de novo). Procure dado neles primeiro (`pdftotext`). **Ordem das fontes** (dono, 25/12/2026): documentos da UG2 (a moto dele); o que faltar, os da versão anterior, com o painel de antes do TFT (nota de treinamento e manual de serviço da FI ABS), dizendo de qual veio. Dado da carburada só quando nenhum desses tiver, e rotulado.
- Idioma: português do Brasil, em código comentado, commits e respostas.

## Como executar uma pendência

Quando o dono disser um código ("faça a P10.1", "pendência P04"):

1. Abra `docs/pendencias.md` e leia a entrada do código. Ela diz o que ler, o que fazer, o critério de pronto e o que não fazer.
2. Leia as seções do `docs/plano-v8.md` que a entrada citar.
3. Execute até o critério de pronto, sem pedir mais contexto e sem parar para perguntas (veja as regras abaixo).
4. Feche como em "Fechamento".

Se o código não existir, diga isso e liste os códigos de `docs/pendencias.md`. Se a entrada depender de outra ainda aberta, diga qual e pare.

## Regras do dono (permanentes)

- **Não parar para perguntas.** Construa tudo, faça commit e push; o dono lê e responde depois. Perguntas de estudo (previsões do caderno) ficam em branco no caderno, com a verificação separada no fim do arquivo. Exceção: no começo de cada leva da F7, perguntas com opções.
- **Fluxo de git:** commit e push direto no `main` estão autorizados. Commits sem linhas de atribuição (sem "Co-Authored-By" e parecidos). A pasta `capturas/` não é rastreada e não é do projeto: nunca faça commit dela.
- **Ações sem volta** (apagar, mandar mensagem, pagar, mexer em conta ou configuração): mostre antes e peça confirmação.
- **Validação por dado publicado.** Um modelo só conta como validado com um dado publicado que ele **prevê** sem ter usado para ser montado. Escreva a regra em `docs/margens.md` antes de rodar. Sem esse dado, rotule "só verificação". Especificação usada para montar o modelo não valida nada.
- **Contrato dos fatos** (`dados/fatos.json`): valor, unidade SI (lista em `lab/src/fatos.ts`, `UNIDADES_SI`), faixa, status, confiança, método (documento / norma / calculo / foto-calibrada / literatura / suposicao), fonte {documento, local}, variante, distribuição. Fatos com prefixo `teste.` nunca são sorteados na sensibilidade. Não invente número: sem fonte, é "suposicao" com faixa.
- **Premissas do dono.** É um projeto pessoal de estudo, não é tese nem TCC. Ele tem a moto, mas **não vai desmontá-la nem medi-la**. As referências vêm de manuais e de fotos. O objetivo é entender as peças em conjunto, no lugar delas.
- **Procurar referência de peça** (foto, cota, código): siga a skill `.claude/skills/referencias/SKILL.md`; outro agente que não o Claude Code lê o arquivo direto. Leia `docs/fontes-sites.md` antes de buscar. O dono autorizou (28/12/2026) baixar fotos de peças sem perguntar.
- **Fontes em marketplaces.** Quando uma peça não aparece nos manuais, procure anúncios (Mercado Livre, eBay, AliExpress, Amazon, Boodmo, Flipkart): costumam ter a peça isolada e cotas. Registre a cota como fato (método "documento" ou "foto-calibrada", confiança média) com a URL. Foto de anúncio só vira medida se houver escala conhecida na imagem. O Mercado Livre bloqueia curl e navegador sem interface; nesse caso use um navegador de verdade e não contorne CAPTCHA.
- **Fotos de referência:** baixe, versione em `lab/public/catalogo/fotos/` e mostre na ficha do catálogo, com proveniência (URL, loja, vendedor, data, sha256). É decisão do dono; não levante o risco de novo.
- **Visão 3D explodida sempre que possível.** Todo experimento deve ligar às peças 3D do sistema, com vista explodida reversível. Sem peças, modele as principais em L1 (formas simples a partir de cotas do catálogo e dos fatos). Quando não der, diga por quê no caderno e registre como pendência.
- **Níveis do 3D:** L0 casca de terceiros, L1 paramétrico, A aproximado, M medido. Nunca passe A por M.
- **Modelagem 3D de peça principal (F8):** fotos reais de 3 ângulos → inventário escrito por um juiz sem contexto → script Blender em `ref/blender/` (proibido extrudar contorno de foto) → conferência por silhueta (IoU contra foto independente, `ref/blender/comparar_foto.py`; foto inclinada ou de perto: `comparar_perspectiva.py`, com a câmera da foto) e 2 a 3 juízes às cegas, com a ordem das versões trocada. Meta: média ≥ 3,5, ou o motivo na ficha. IA geradora de 3D na nuvem só com autorização do dono. O método do segmento traçado está em `docs/lotes/melhorias-p36.6.md`.
- **Mecanismo vivo em 3D** (peças que se movem, corte, vista explodida e passeio): siga a skill `.claude/skills/mecanismo-vivo/SKILL.md`; outro agente que não o Claude Code lê o arquivo direto.
- **Crédito do modelo do artista (CC BY-NC):** forma mínima, em `CREDITOS.md` e nos metadados do GLB. Logos e grafismos da Bajaj ficam de fora.
- **Os juízes são subagentes ou modelos sem o contexto da sessão.** Nunca julgue a própria obra e chame de validação.

## Comandos

```bash
cd ref && python3 -m unittest            # testes de referência
python3 ref/gerar_casos.py                # só se mudou modelo ou parâmetro
cd lab && npx vitest run                  # testes do site
cd lab && npx tsc --noEmit -p .           # tipos
cd lab && npx vite build                  # build
cd lab && npm run dev                     # servidor local, site inteiro em /moto/ (reinicie se mudar dados/)
bash .github/montar-site.sh <pasta> && node tests/navegacao.mjs <pasta>   # depois do build: todas as telas, links e celular
node tests/tema.mjs <pasta>               # tema claro/escuro e desenhos do início
node tests/assuntos.mjs <pasta>           # links de assunto: cada passo e peça das aulas, destino e volta
node tests/galeria.mjs <pasta>             # imagens de referência em tela cheia: abrir, avançar, grade, ampliar, fechar
node tests/moto-cheia.mjs <endereço/moto/>  # tela cheia de #MOTO, com o servidor local no ar
node tests/moto-endereco.mjs <endereço/moto/> [1300|390] [--fotos <pasta>]  # endereço que guarda a visão de #MOTO: ida e volta no Chrome, com o servidor local no ar
node lab/ferramentas/glb.mjs comprimir <arquivo.glb>...   # último passo de todo GLB do site (casca: ref/casca_fantasma.py já chama); `abrir` e `medir` no mesmo arquivo
```

**Arquivos temporários:** use `~/tmp`, não `/tmp` (é memória, com cota). Rode os testes com `export TMPDIR=~/tmp`.

**GLB do site:** podem estar comprimidos (meshopt). Nas páginas, importe `GLTFLoader` de `lab/src/ui/leitor-glb.ts`; nos testes, leia com `bytesDoGlb` (`lab/test/apoio/ler-glb.ts`); em Python e no Blender, passe o caminho por `aberto` (`ref/glb_aberto.py`). `lab/test/glb-compacto.test.ts` acusa arquivo gravado sem o passo.

**Endereço com a visão da moto inteira** (P120): o dono pode mandar, no lugar de um print, algo como `…/pecas/#MOTO/u17.5?sep=0.6&cam=…&alvo=…`. Ele abre a mesma cena que ele via. As chaves estão no alto de `lab/src/ui/moto-visao.ts` (coordenadas em metros: frente, esquerda, cima). Para fotografar, com o servidor local no ar, use aspas (o endereço tem `&` e `?`) e troque a parte antes de `pecas/` pela do servidor: `node ref/navegador/captura.mjs "http://localhost:5173/moto/pecas/#MOTO/u17.5?sep=0.6&cam=…&alvo=…" .tmp-borracha/visao.png --largura 1300 --altura 880 --espera 15000 --selecionar ".moto-tela"`. O endereço não guarda o tamanho da janela nem o tema: em outra proporção, o mesmo ponto fica no centro. Para montar um à mão, mude os números; valor que não existe ou fora do limite abre a tela normal.

Para conferir uma página sem navegador do agente: `ref/navegador/captura.mjs` (Chrome sem interface; imagem e erros de console). Blender 4.2: `~/.local/bin/blender -b --python ref/blender/<script>.py -- <args>`.

## Fechamento de uma pendência

1. Testes e build passam; a página foi aberta e o console está sem erros.
2. Em `docs/pendencias.md`: troque o status para `feito` (data) e escreva em 1 a 3 linhas o que mudou e onde. Se surgirem pendências novas, acrescente com o próximo código livre.
3. Em `docs/plano-v8.md`: tire o item da seção Pendências (ou marque o que falta) e aumente a rev. do cabeçalho.
4. **O plano é `docs/plano-v8.md`** (desde 20/12/2026; o documento antigo no Claude Docs não é mais usado). Edite-o direto no passo 3, sem cópia nem texto para colar em outro lugar.
5. Commit com mensagem em português descrevendo o resultado, e push no `main`.
6. Não diga "validado" sem dado publicado que o modelo previu. Diga o que foi só verificação e o que ficou sem conferir.

## Jeito de responder ao dono (preferência dele)

Em pedido de criar ou melhorar algo: diga em até 2 linhas o objetivo real e as 3 suposições (pergunte se alguma for arriscada); diga em 1 frase se o jeito pedido é o melhor caminho; mire num resultado muito melhor, não num retoque; entregue; confira item por item com checagens de sim ou não e corrija o que falhar; nunca pule uma exigência em silêncio; e termine com um pedido pronto para colar em uma IA de outra empresa como juiz hostil, com o seu texto dentro. Pergunta rápida: responda direto.
