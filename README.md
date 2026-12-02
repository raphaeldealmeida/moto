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
