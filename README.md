# Simulador de Câmeras — Bajaj Dominar NS200

Simulador em vista superior para planejar a posição de câmeras (dashcam / 360°) na moto.
É um único arquivo HTML, sem build: abra `simulador_de_c_meras_ns200.html` no navegador.

## Recursos

- Arrastar câmeras na moto, girar pela ponta da seta, ajustar FOV, alcance e altura
- Cobertura perimetral (360°) num raio de teste ajustável, com destaque dos pontos cegos
- **Oclusão** pela moto (pneus, chassi/tanque/banco, carenagem, guidão), pelo piloto e pelo garupa
- Exportar posições em JSON (reimportável), CSV (Excel pt-BR), PNG ou tabela copiada
- Desfazer (`Ctrl+Z`), salvamento automático no navegador e atalhos de teclado

## Coordenadas

| Campo | Significado |
|---|---|
| `x_cm` | lateral: negativo = esquerda, positivo = direita |
| `y_cm` | longitudinal: negativo = frente (farol ≈ −95), positivo = traseira (placa ≈ +102) |
| `z_cm` | altura do solo |
| `angle_deg` | 0 = frente, 90 = direita, 180 = trás, 270 = esquerda |

Origem: centro do tanque/banco do piloto, vista de cima.

## Modelo de oclusão

A simulação é 2D. Cada obstáculo é um polígono em vista superior com uma faixa de altura
(`z` mín–máx). Ele só bloqueia uma câmera cuja altura de montagem esteja dentro dessa faixa,
ou seja, os raios da câmera são tratados como horizontais. Câmeras encostadas numa peça
(até 6 cm) enxergam através dela, para não ficarem cegas pela própria peça onde estão presas.

Medidas aproximadas, para piloto/garupa de ~1,75 m. Os obstáculos ficam na constante
`OBSTACLES` no script, se quiser ajustar.

## Desenvolvimento

`.claude/launch.json` serve a pasta em `http://localhost:8765` (`python3 -m http.server 8765`).
