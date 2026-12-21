# Laudo P13 · Olhais do monoshock na casca de terceiros (20/12/2026)

Script: [`ref/casca/olhais_monoshock.py`](../../ref/casca/olhais_monoshock.py) (Blender 4.2, sem tela, rodado da raiz do repositório):

```bash
~/.local/bin/blender -b --python ref/casca/olhais_monoshock.py -- lab/public/pecas/terceiros/ns200-casca.glb \
  manuais/img/om-br/localizacao-pecas.jpg <camera.json> .tmp-borracha/p13
```

`<camera.json>` é `{"c": avaliarFoto(fotos[0]).global.c}` de `lab/src/pecas/reprojecao.ts`, a câmera das âncoras (424,3 px/m).

## Resultado curto

- **Os olhais não estão na casca.** O topo da mola termina no vazio: não há nenhum vértice até 6 cm além dele, no eixo. Embaixo, o corpo dourado encosta num bloco liso de 5 × 8 × 5 cm, sem furo. A balança também falta entre x ≈ 0,30 m e o pivô: os braços somem atrás de uma caixa preta. Nenhuma cota de olhal foi registrada.
- **O que a casca dá** (fatos novos, método `foto-calibrada`, confiança baixa, nível L0 e não M):
  - `monoshock.inclinacao_casca`: eixo a 61,2° da horizontal (1,0675 rad, faixa 55 a 67°), com o topo para a frente.
  - `monoshock.ponta_baixo_casca_dist_pivo`: a ponta de baixo do corpo fica a 0,19 m do pivô, ao longo da balança (faixa 0,16 a 0,22).
  - `monoshock.ponta_baixo_casca_altura`: essa ponta fica 0,09 m acima da linha pivô–eixo (faixa 0,06 a 0,12).
  - Se o eixo da casca for prolongado até a linha pivô–eixo erguida 0, 3 ou 6 cm, ele a corta a 0,27, 0,25 ou 0,22 m do pivô.
- **Comprimento visível:** o amortecedor da casca mede 0,237 m na escala da ficha, sem olhais. Isso não confere os 0,29 a 0,34 m dos anúncios.

## Fidelidade da casca na região, contra a foto BR (antes de medir)

| Ponto | Casca (escala da ficha, relativo ao eixo traseiro) | Foto BR (fatos) | Erro |
|---|---|---|---|
| Eixo traseiro | coincide por construção (alinhada pelos centros das rodas) | | 0; o raio sai +3,8 % |
| Pivô da balança | não modelado. Os parafusos mais perto são os do suporte da pedaleira, no mesmo x-z dos dois lados: (0,555; 0,056) m | (0,548; 0,074) m | 19 a 21 mm (8 a 9 px) |
| Parafuso do canto da chapa do quadro | (0,502; 0,157) m | (0,548; 0,074) m | 95 mm: não é o pivô da foto |
| Ponto da mola (`mola-traseira`) | eixo da mola da casca | (0,4045; 0,2483) m | 5,2 mm (2,2 px), dentro do σ da marca (6 px) |

- **Escala:** o entre-eixos dá ×0,984 e o raio traseiro dá ×0,963. A diferença entre os dois (2,2 %) entra na faixa das cotas.
- **Projeção:** com a câmera das âncoras, a casca cai sobre a foto ([p13-casca-sobre-foto-br.jpg](p13-casca-sobre-foto-br.jpg): amortecedor em amarelo; cruzes magenta para as marcas da foto, azuis para as pontas e o parafuso da casca). A mola da casca cobre a fresta vermelha da foto.
- **O que a foto não mostra:** ela não decide a inclinação, porque só 22 pixels vermelhos ficam à vista. A ponta de baixo também fica escondida atrás da balança.

O corte no plano do meio está em [p13-fatia-plano-do-meio.jpg](p13-fatia-plano-do-meio.jpg), com o eixo da casca em amarelo e a linha pivô–eixo da foto em magenta.

## O que foi tentado

1. **Isolar o amortecedor** pelos objetos e materiais: mola `rojo` (Circle), haste `metal` (Cylinder.145), corpo `oro` (Cylinder.147) e reservatório (Cylinder.146). Deu certo.
2. **Procurar anéis com eixo em y nas pontas**, com todas as malhas, num cilindro de 45 mm em volta do eixo. Não há nada acima da mola. Embaixo há só o bloco liso, uma caixa de 6 faces dentro de Cylinder.084.
3. **Procurar a balança e o pivô** por faixas de x nos dois lados. Os braços de Cylinder.084 terminam em x ≈ 0,30 m. Na região do pivô só aparecem a corrente (Cylinder.126), a caixa (Cube.001 e Cube.016) e os parafusos da pedaleira.

## O que isso diz sobre a P05 (só verificação, nada validado)

- Com o olhal na ponta da casca (b ≈ 0,19 m, 9 cm acima da linha) e o eixo a 61°, a relação amortecedor/roda dá ≈ 0,38.
  - O curso do amortecedor fica em ≈ 45 mm para os 120 mm da roda.
  - A mola fica em ≈ 155 N/mm para os 22 kN/m na roda.
- Com b de 0,16 a 0,22 m e altura de 6 a 12 cm, a relação vai de 0,30 a 0,45. Isso dá 36 a 54 mm de curso e 107 a 245 N/mm de mola, perto dos valores comuns que a nota da P05 pedia (40 a 60 mm e 100 a 200 N/mm).
- Com o catálogo (0,12 m), dava 26 mm e ~460 N/mm.
- **Conclusão:** a casca pende para o lado dos ~20 cm. A casca é de artista e de outra versão (Pulsar NS200), e não tem olhal. Por isso isto é indício, não medida.
- O eixo da casca tem o topo para a frente. Com o olhal a 0,12 m e o ponto da foto, o eixo teria o topo levemente para trás.
