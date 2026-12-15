# Simulador de Câmeras — Bajaj Dominar NS200

Simulador em vista superior para planejar a posição de câmeras (dashcam / 360°) na moto.
É um único arquivo HTML, sem build: abra `index.html` no navegador.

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

## Aulas do motor (protótipo)

Lições interativas de como funciona o motor de uma moto, com cena 3D em corte, peças numeradas, esquemas
e teste rápido. Com o servidor do projeto no ar, abra:

- `http://localhost:8765/aulas/01-cilindro-e-pistao.html` — cilindro, pistão, anéis, biela, virabrequim, cilindrada e taxa de compressão
- `http://localhost:8765/aulas/02-ciclo-4-tempos.html` — admissão, compressão, explosão e escape, com válvulas, vela, fluxo de gases,
  linha do tempo de 720° e diagrama pressão × volume (curva teórica simplificada)

- `http://localhost:8765/aulas/03-valvulas-e-comando.html` — válvulas, molas, balancins e comando (SOHC, 4 válvulas na NS200), razão 2:1 do comando, tempos reais de válvula
  (abre antes / fecha depois, cruzamento), diagrama de distribuição e folga de válvula (0,05 mm adm. / 0,08 mm esc., do manual)

- `http://localhost:8765/aulas/04-alimentacao-e-ignicao.html` — ECU, sensores (TPS, TMAP, CTS, virabrequim, lambda, queda) e atuadores, caminho do ar e do combustível,
  pulso do injetor, malha fechada com sonda lambda, ignição com avanço e 3 velas, proteções (corte a 10.500 rpm)

- `http://localhost:8765/aulas/05-lubrificacao.html` — cárter, bomba, filtro, válvula de alívio, galerias, viscosidade 20W50 e luz de pressão
- `http://localhost:8765/aulas/06-arrefecimento.html` — circuito do líquido, termostato, radiador, ventoinha (98/92 °C), luz (110 °C) e corte da ECU (120 °C), com simulação térmica acelerada
- `http://localhost:8765/aulas/07-embreagem-e-cambio.html` — discos, mola, manete, câmbio de 6 marchas, velocidades de redução do manual e embreagem deslizante
- `http://localhost:8765/aulas/08-transmissao-final.html` — pinhão, corrente e coroa em escala, relação final, força × velocidade e cuidados com a corrente
- `http://localhost:8765/aulas/09-configuracoes-de-cilindros.html` — 9 configurações (mono, 2 cil. 360/270/180°, V90, boxer, 3 e 4 em linha), ordem das explosões e som simples
- `http://localhost:8765/aulas/10-potencia-e-torque.html` — curvas de torque e potência ancoradas nos dados do manual, força na roda, 0–100 km/h e velocidade máxima estimadas
- `http://localhost:8765/aulas/11-dois-e-quatro-tempos.html` — motor 4 tempos (válvulas) e 2 tempos (janelas, cárter selado) lado a lado no mesmo virabrequim, com fluxo de gases e curvas de torque estimadas
- `http://localhost:8765/aulas/index.html` — visão geral e índice das aulas

Recursos comuns (`aulas/comum.js` e `aulas/aula.css`):

- **Medidas editáveis**: diâmetro, curso, comprimento da biela e taxa de compressão. Cena, textos, gráficos e teste se recalculam;
  a escolha fica salva no navegador e vale para todas as aulas.
- **Modelos prontos** (Bajaj, Honda, Yamaha): cada um traz uma etiqueta de confiança — *manual* (NS200, do manual desta pasta),
  *ficha* (fichas técnicas públicas) ou *conferir* (valores de catálogo ainda não verificados). Confirme no manual da sua moto.
- O comprimento da biela é **estimado** (2 × curso; 110 mm na NS200), porque as fichas públicas quase nunca o informam.
- A aula 2 usa tempos de válvula ideais (abrem e fecham nos pontos mortos) e centelha 15° antes do PMS; pressões são teóricas.
- A aula 3 mostra uma válvula de admissão e uma de escape (a NS200 tem 4); os tempos de válvula e o levantamento **não constam no manual** e são estimativas editáveis.
- A aula 4 usa dados do manual só nas peças (TPS 0,49–4,48 V, injetor 12 Ω, bomba 3,5 bar, velas 0,8–0,9 mm, limites de rotação); **vazão do injetor, tempo morto, dwell, mapa de injeção e curva de avanço são estimativas** editáveis (só a vazão, o tempo morto, o dwell e o fim da injeção).
- As aulas 5 a 10 usam a estrutura `aulas/lesson.js` (cena SVG, etapas, leituras, gráficos e teste). Nelas, só são do manual: óleo 20W50 JASO MA e 1.200 ml, arrefecimento e limites de temperatura, folgas e limites da embreagem, velocidades de redução, torque e potência de catálogo, limitador e aviso de rotação. **São estimativas** (e indicadas na tela): pressão do óleo e da bomba, abertura do termostato e capacidade térmica, relações primária, de cada marcha e final (14/45), raio do pneu, curva de torque entre os pontos conhecidos, arrasto e peso do piloto.
