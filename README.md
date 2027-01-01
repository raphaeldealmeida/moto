# Dominar NS200 por dentro

Site pessoal de estudo sobre a Bajaj Dominar NS200: [raphaeldealmeida.github.io/moto/](https://raphaeldealmeida.github.io/moto/)

| A pessoa quer | Módulo | Endereço |
|---|---|---|
| Entender como funciona | Aulas | `/moto/aulas/` |
| Ver a moto por dentro | Peças: 3D e catálogo | `/moto/pecas/` |
| Cuidar da moto | Manutenção | `/moto/manutencao/` |
| Testar a física | Laboratório | `/moto/lab/` |
| Planejar e mexer livremente | Simuladores (o primeiro é o de câmeras) | `/moto/simuladores/` |

A barra do topo é uma só para todas as páginas: [`comum/barra.js`](comum/barra.js). Para conferir a navegação do site montado:

```bash
(cd lab && npx vite build) && bash .github/montar-site.sh /tmp/site-moto && node tests/navegacao.mjs /tmp/site-moto
```

## Simulador de câmeras

Simulador em vista superior para planejar a posição de câmeras (dashcam / 360°) na moto.
É um único arquivo HTML, sem build: abra `simuladores/cameras/index.html` no navegador.

## Recursos

- Arrastar câmeras na moto, girar pela ponta da seta, ajustar FOV horizontal/vertical, inclinação, alcance e altura
- Cobertura perimetral (360°) num raio de teste ajustável para um **alvo com altura** (chão, placa, carro, pessoa ou personalizado)
- Vista lateral da câmera selecionada com a cunha do FOV vertical e o ponto cego no chão
- **Oclusão** pela moto (pneus, chassi/tanque/banco, carenagem, guidão), pelo piloto e pelo garupa
- **Vista 3D** (Three.js, baixado só quando a aba é aberta): moto, piloto e garupa como prismas, carro e
  pedestres de referência, campos de visão das câmeras e **prévia olho de peixe** do que a câmera selecionada vê
- **Esterço do guidão** (±35°, slider "Guidão" ou `[` / `]`): pneu dianteiro, farol, guidão e braços do piloto giram;
  câmeras marcadas como "presas no guidão / farol" acompanham
- **Carro e pedestres de referência** arrastáveis nas duas vistas (`Shift`+arrastar gira o carro), com aviso de
  quais câmeras enxergam cada um
- **Presets**: os padrão e os seus — "Salvar configuração atual como preset…" guarda câmeras e quantidade no navegador
- Exportar posições em JSON (reimportável), CSV (Excel pt-BR), PNG ou tabela copiada
- **Celular**: o canvas ocupa quase toda a tela. Uma dock inferior troca de câmera e mostra **um controle por vez**
  (slider, −/+ e valor) para ajustar vendo o efeito ao vivo; "Mais ⋯" abre os detalhes da câmera, "⚙ Opções" os filtros,
  e a dock pode ser recolhida. Zoom por pinça com dois dedos
- Desfazer (`Ctrl+Z`) e atalhos de teclado
- **Tudo fica salvo no navegador** (F5 não reseta): câmeras, alvo, oclusão, opções de exibição, zoom, aba aberta,
  ângulo da vista 3D, esterço e posição dos objetos

## Coordenadas

| Campo | Significado |
|---|---|
| `x_cm` | lateral: negativo = esquerda, positivo = direita |
| `y_cm` | longitudinal: negativo = frente (farol ≈ −95), positivo = traseira (placa ≈ +102) |
| `z_cm` | altura do solo |
| `angle_deg` | 0 = frente, 90 = direita, 180 = trás, 270 = esquerda |
| `tilt_deg` | inclinação vertical da lente: negativo = para baixo |
| `vfov_deg` | campo de visão vertical |
| `noGuidao` | `true` = gira com o esterço; x/y/angle são com o guidão reto |

Origem: centro do tanque/banco do piloto, vista de cima.

## Modelo de visibilidade (2.5D)

Cada obstáculo é um prisma: um polígono em vista superior com uma faixa de altura (`z` mín–máx),
na constante `OBSTACLES` do script. As medidas são aproximadas, para piloto/garupa de ~1,75 m.

Para cada direção dentro do FOV horizontal (passo de 0,5°) e cada distância (passo de 10 cm),
um ponto conta como visto se alguma altura da faixa do alvo:

1. cabe no FOV vertical da câmera, já com a inclinação aplicada;
2. está dentro do alcance;
3. é ligada à lente por uma reta que não atravessa nenhum prisma.

Câmeras encostadas numa peça (até 6 cm) enxergam através dela, para não ficarem cegas pela
própria peça onde estão presas. O esterço gira cada peça em torno de um eixo de direção inclinado (o pivô avança conforme a altura
diminui); a inclinação lateral da roda e o afundamento do garfo não são modelados. Carro e pedestres não bloqueiam
a visão das câmeras. A prévia 3D usa um cubemap renderizado na posição da lente e projeção olho de peixe
equidistante (r = f·θ). Ela é uma aproximação: a cobertura 2.5D trata o FOV como um retângulo
azimute × elevação. Ainda não modela distorção exata da lente, rolagem (roll) nem
vibração ou inclinação da moto nas curvas.

## Desenvolvimento

`.claude/launch.json` serve a pasta em `http://localhost:8765` (`python3 -m http.server 8765`).

## Aulas do motor

Dezesseis lições interativas sobre como funciona o motor de uma moto (a Dominar NS200 é o exemplo), no estilo do Learn ESP32:
cena animada, etapas numeradas, peças clicáveis, leituras ao vivo, gráficos e um teste rápido de 4 perguntas no fim (alternativas embaralhadas; a melhor nota fica salva e aparece no índice). Não precisam de build.
Todas abrem num desenho técnico em SVG (tema creme ou escuro). As aulas 1 a 3 também têm uma vista 3D em Three.js no botão **3D** (CDN, precisa de internet).

**Como abrir:** com o servidor do projeto no ar, clique em **📚 Aulas do motor** no cabeçalho do simulador, ou abra
`http://localhost:8765/aulas/index.html` (visão geral "da gasolina à roda" e lista das aulas).

| # | Aula | O que mostra |
|---|---|---|
| Figura | [Motor monocilíndrico em corte](aulas/motor-monocilindrico.html) | Motor da NS200 em corte isométrico, girado com o mouse, o dedo ou o teclado: pistão, biela, comando, válvulas, chama e pressão nos 720°, com vista separada. Gerada por `node aulas/figuras/monocilindrico/build.mjs` |
| 1 | [Cilindro e pistão](aulas/01-cilindro-e-pistao.html) | Cilindro, pistão, anéis, biela, virabrequim, cilindrada e taxa de compressão |
| 2 | [O ciclo de 4 tempos](aulas/02-ciclo-4-tempos.html) | Admissão, compressão, explosão e escape, com válvulas, vela, fluxo de gases, linha do tempo de 720° e diagrama pressão × volume |
| 3 | [Válvulas e comando](aulas/03-valvulas-e-comando.html) | Molas, balancins e comando SOHC, razão 2:1, tempos de válvula, cruzamento e folga (0,05 mm adm. / 0,08 mm esc., do manual) |
| 4 | [Alimentação e ignição](aulas/04-alimentacao-e-ignicao.html) | ECU, sensores e atuadores, ar e combustível, pulso do injetor, malha fechada com sonda lambda, avanço e 3 velas |
| 5 | [Lubrificação](aulas/05-lubrificacao.html) | Cárter, bomba, filtro, válvula de alívio, galerias, viscosidade 20W50 e luz de pressão |
| 6 | [Arrefecimento](aulas/06-arrefecimento.html) | Circuito do líquido, termostato, radiador, ventoinha (98/92 °C), luz (110 °C) e corte da ECU (120 °C), com simulação térmica acelerada |
| 7 | [Embreagem e câmbio](aulas/07-embreagem-e-cambio.html) | Discos, mola, manete, 6 marchas, velocidades de redução do manual e embreagem deslizante |
| 8 | [Transmissão final](aulas/08-transmissao-final.html) | Pinhão, corrente e coroa em escala, relação final, força × velocidade e cuidados com a corrente |
| 9 | [Configurações de cilindros](aulas/09-configuracoes-de-cilindros.html) | 9 arranjos (mono, 2 cilindros a 360/270/180°, V90, boxer, 3 e 4 em linha), ordem das explosões e som de motor em tempo real (liga/desliga, acelerador com inércia, volume e animação em velocidade real), baseado em modelo físico de pulsos e escape |
| 10 | [Potência e torque](aulas/10-potencia-e-torque.html) | Curvas de torque e potência ancoradas no manual, força na roda, 0–100 km/h e velocidade máxima estimadas |
| 11 | [2 tempos × 4 tempos](aulas/11-dois-e-quatro-tempos.html) | Motor com válvulas e motor com janelas e cárter selado lado a lado, fluxo de gases e curvas de torque estimadas |
| 12 | [Diagnóstico com códigos de falha](aulas/12-diagnostico.html) | Tabela de códigos de falha da ECU da NS200 FI (P0301, P0217, P0335…), filtro, causa, sintomas, o que verificar e 6 casos |
| 13 | [Sistema elétrico](aulas/13-sistema-eletrico.html) | Alternador (14,5 A a 8.000 rpm), regulador (14,4 V), bateria selada 12 V 8 Ah, motor de partida e trava, fusível de 20 A, balanço de carga; corrente e queda de tensão na partida são estimativas. |
| 14 | [Escape](aulas/14-escape.html) | Onda de pressão e comprimento do coletor, silenciador e contrapressão, sonda lambda, catalisador (só quente) e índices de CO, HC e NOx; as curvas são estimativas. |
| 15 | [Freios e ABS](aulas/15-freios-e-abs.html) | Hidráulica, discos de 300/230 mm, pastilhas (9,35 mm, limite ~4,5 mm), DOT 3/4, ciclo do ABS e distância de parada; atrito e pressões são estimativas. |
| 16 | [Suspensão e geometria](aulas/16-suspensao.html) | Garfo invertido Ø33 mm e monoamortecedor com Nitrox: sag, pré-carga, amortecimento, resposta a uma lomba (chega primeiro na roda da frente e, entre-eixos ÷ velocidade depois, na de trás; a moto arfa e o pneu pode ficar sem carga, inclusive freando antes da lomba), mergulho na frenagem e trail; molas, amortecimento e geometria são estimativas. |
| 17 | [Quadro e direção](aulas/17-quadro-e-direcao.html) | Quadro perimetral (Perimeter Frame) comparado com berço e treliça, caminho das forças, cáster e trail no chão, equilíbrio andando e sinais de folga e de quadro torto |

### Estrutura

- `aulas/comum.js`: medidas do motor (diâmetro, curso, biela, taxa de compressão), 12 modelos prontos e o cartão "Motor" (aulas 1 a 3, 9 a 11).
- `aulas/lesson.js`: montagem comum das aulas 5 a 11 e 13 a 17 (cena SVG, etapas, leituras, gráficos, peças, teste e calibração).
- `aulas/glossario.html`: glossário com busca. `aulas/contexto.js`: bloco "Antes / Nesta aula / Depois" no topo de cada aula e o quadro recolhível "Como o cálculo funciona" (fórmulas e origem de cada número).
- `aulas/quiz.js`: teste de várias perguntas, usado por todas as aulas.
- `aulas/aula.css`: estilo compartilhado. `aulas/index.html`: visão geral.
- `aulas/tema.js`: tema **creme** (padrão, fundo de prancha) ou **escuro**, no botão do cabeçalho; a escolha fica salva no navegador.
- `aulas/desenho.js`: kit de desenho técnico para os esquemas SVG (traço de nanquim, gradientes de aço, alumínio, ferro, latão e cerâmica, hachura de corte, água e óleo, molas, parafusos, cotas e rótulos numerados com linha-guia).
- `aulas/quadro-desenho.js` e `aulas/direcao-conta.js`: a moto em três dimensões projetada em SVG e as contas da aula 17 (conferidas contra o lab em `lab/test/aula-quadro.test.ts`). `node ref/navegador/aula17-svg.mjs <pasta>` grava os quadros do desenho sem navegador.
- `aulas/corte-motor.js`: corte técnico animado do motor (cabeçote com comando e balancins, válvulas, vela, injetor, borboleta, pistão com anéis, biela, virabrequim, cárter, cotas de curso e diâmetro). É a vista padrão da aula 2; a cena 3D continua no botão **3D**.
- `aulas/corte-cilindro.js`: corte técnico animado da aula 1 (cabeçote, cilindro com camisa e água, pistão com canaletas, anéis, pino, biela e virabrequim com contrapeso), volume em cc e cotas de diâmetro e curso, mais o **Detalhe B** ampliado dos anéis.
- `aulas/corte-valvulas.js`: corte técnico animado do cabeçote da aula 3 (comando com perfil dos cames tirado dos tempos de válvula, balancins com a razão da aula, molas e válvulas com levantamento em mm), com o **Detalhe A** da folga de válvula e o **Detalhe B** da corrente 2 : 1.
- `tests/capturar.mjs`: captura de tela de uma aula (`node tests/capturar.mjs aulas/02-ciclo-4-tempos.html foto.png --tema escuro --largura 375`; `--seletor "#stage"` recorta um elemento e `--js "..."` roda um script antes, por exemplo para trocar de etapa).

### Recursos comuns

- **Medidas editáveis**: diâmetro, curso, comprimento da biela e taxa de compressão; cena, textos e gráficos se recalculam. A escolha fica salva no navegador.
- **Modelos prontos** (Bajaj, Honda, Yamaha), cada um com etiqueta de confiança: *manual* (NS200, do manual desta pasta), *ficha* (fichas técnicas públicas, conferidas em várias fontes) ou *conferir* (ainda não verificado; hoje nenhum modelo está assim). Confirme no manual da sua moto.
- **Controles**: pausa, velocidade (0,25×, 0,5×, 1×), atalhos de condição, setas do teclado para trocar de etapa e espaço para pausar.
- A relação de transmissão editada na aula 8 vale também para as aulas 7 e 10.

### Acessibilidade e uso offline

- As peças dos esquemas (aulas 4 a 11) recebem foco com **Tab** e são selecionadas com **Enter** ou **espaço**, com nome para leitores de tela; nas aulas 1 a 3 as peças já são botões.
- Estados em cores também aparecem em texto ou símbolo (✓ ⚠ ✕ nos avisos; ADM, COMP, EXP e ESC sobre cada cilindro na aula 9).
- O Three.js (aulas 1 a 3, versão 0.160.0, licença MIT) fica em `aulas/vendor/three/`: as aulas funcionam sem internet. O simulador da raiz ainda usa Tailwind e fontes por CDN.

### Testes automáticos

`node tests/verificar.mjs` abre cada aula, o índice e o glossário num Chrome/Chromium sem janela (Node 22+, sem instalar nada) e confere: erros de console, texto de cada etapa e de cada peça, o teste rápido até a pontuação, valores `NaN`/`undefined` na tela, links quebrados, rolagem lateral em tela de celular (375 px) e **valores-chave**: 18,6 N·m a 8.000 rpm e 24 cv a 9.750 rpm (aula 10), 0,6–1,0 bar de óleo a 1.500 rpm e 50 °C (aula 5), relações 2,86:1 e 8,57:1 (aula 8), tempos de válvula da NS200 (aula 3), explosões por segundo (aula 9) e outros. Para adicionar um caso, edite a lista `CASOS` em `tests/verificar.mjs`. Use `--chrome /caminho` se o navegador não for achado e `--so 03,16` para rodar só as aulas listadas (pula índice, glossário e simulador).

### O que é do manual e o que é estimativa

Dados da NS200 vindos do manual: 72 × 49 mm, 199,5 cc, taxa 11:1, 24 CV a 9.750 rpm, 18,6 N·m a 8.000 rpm, folgas de válvula,
TPS 0,49–4,48 V, injetor 12 Ω, bomba 3,5 bar, velas (0,8–0,9 mm), óleo 20W50 JASO MA e 1.200 ml, arrefecimento (1.000 ml; ventoinha 98/92 °C; luz acima de 110 °C; P0217 a 120 °C),
folgas e limites da embreagem, velocidades de redução, aviso a 9.000 rpm e corte a 10.500 rpm.
Do manual de serviço (versão carburada e ABS): relação primária 3,273 e das 6 marchas (2,833 a 0,917), pneu 130/70-17, tempos de válvula (adm. 0°/30°, esc. 35°/0°), avanço de ignição de 5° a 1.500 rpm até 36° a 10.000 rpm, pressão de óleo 0,6–1,0 bar e termostato (abre a 86–90 °C, totalmente a 94–98 °C). A relação final varia entre versões (39/14, 39/15, 40/14); as aulas usam 40/14.

**São estimativas** (e vêm indicadas na tela de cada aula):

- Aula 1: comprimento da biela (2 × curso; 110 mm na NS200).
- Aula 2: tempos de válvula ideais (didáticos) e centelha 15° antes do PMS; pressões teóricas.
- Aula 3: levantamento das válvulas (8 mm; os tempos são do manual; ambos editáveis); a cena mostra uma válvula de admissão e uma de escape, e a NS200 tem 4.
- Aula 4: vazão e tempo morto do injetor, dwell, fim da injeção, mapa de injeção e correção de avanço por carga (a curva por rotação é do manual).
- Aulas 5 e 6: vazão da bomba, pressão do alívio, divisão do fluxo e capacidade térmica (pressão em marcha lenta e termostato são do manual).
- Aula 10: forma da curva de torque entre os pontos conhecidos, arrasto e peso do piloto.
- Aula 9: exemplos de motos e ordens de ignição simplificados; o som é um modelo simplificado (inspirado no CrankLab), não a gravação de uma moto, e o timbre do escape é aproximado.
- Aula 10: forma da curva entre os pontos conhecidos, arrasto, peso do piloto e eficiência da transmissão.
- Aula 11: ângulos das janelas do 2 tempos, curvas de torque e perda de combustível na lavagem.

## Laboratório (gêmeo digital, em construção)

Experimentos de física da Dominar NS200 com dados rastreáveis, seguindo o plano v8: a física simples vem antes da moto detalhada, e o 3D cresce por experimento. No ar em [raphaeldealmeida.github.io/moto/lab/](https://raphaeldealmeida.github.io/moto/lab/).

| # | Experimento | Modelo |
|---|---|---|
| E001 | Transferência de carga | corpo rígido quase estático |
| E002 | Cadeia do freio, da manete ao pneu | estático: alavanca, hidráulica, atrito |
| E003 | Distância de frenagem e stoppie | μ constante, com a carga da E001; validado contra teste publicado |
| E004 | Do pistão ao pneu | biela-manivela e reduções |
| E005 | Arrancada | integração no tempo com trocas, tração e empinar; CdA calibrado pela velocidade máxima, 0 a 100 usado para validar (falhou) |
| E006 | Roda travando | roda com inércia, pneu com fórmula mágica e relaxação |
| E007 | ABS | controlador didático de limiares sobre a E006 |
| E008 | Equilíbrio (Whipple) | matrizes de Meijaard et al. (2007), conferidas contra o benchmark publicado |
| E009 | Geometria de direção, em 3D | trail com esterço (vetorial, roda fina) e com o mergulho do garfo na freada; esterço máximo calibrado pelo raio de giro |
| Sensibilidade | Tornado por experimento | um fator por vez; faixa RSS; veredito da validação; lista do que mais vale pesquisar |
| F5 · 3D | Trem de força, do pistão ao pneu | dentes oficiais de todas as engrenagens; corrente e biela animadas com as relações reais; números da E004 |
| F5 · 3D | Freio dianteiro no lugar | Three.js; geometria gerada dos fatos; grafo de interfaces (`dados/grafo.json`) com conexões e procedimentos do manual |

| Pasta | O que tem |
|---|---|
| [`dados/`](dados) | Base única: `fatos.json` (valor, unidade SI, faixa, fonte, status, confiança) e `experimentos.json` (o que cada experimento usa). Regras em [`docs/contratos.md`](docs/contratos.md) |
| [`lab/`](lab) | Ferramenta web em Vite + TypeScript. Um programa, três módulos: `/moto/lab/`, `/moto/pecas/` e `/moto/manutencao/` (`lab/src/modulos.ts`) |
| [`ref/`](ref) | Referência em Python de cada modelo ativo; gera `dados/casos/`, que o TypeScript precisa reproduzir |
| [`experimentos/`](experimentos) | Caderno: previsão antes, resultado e diagnóstico depois |
| [`docs/`](docs) | [Referenciais](docs/referenciais.md) (base ISO 8855, simulador canhoto, Three.js, Meijaard) e [margens de aceitação](docs/margens.md) |

```bash
cd lab && npm ci && npm run dev        # http://localhost:5173/moto/ (o site inteiro)
npm test && npm run typecheck          # o mesmo que o CI roda
python3 -m unittest discover -s ref    # na raiz: testes da referência
python3 ref/gerar_casos.py             # na raiz: regenera os casos depois de mudar um modelo ou um fato
```

O CI ([`.github/workflows/ci.yml`](.github/workflows/ci.yml)) roda os testes Python, confere que os casos versionados batem com a referência e roda tipos, testes e build do laboratório. O [`pages.yml`](.github/workflows/pages.yml) publica o site inteiro, montado por [`montar-site.sh`](.github/montar-site.sh).
