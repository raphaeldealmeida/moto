# F5 · O modelo sobre a foto: erro de reprojeção por peça

Página: aba **F5 · Foto** do laboratório. Os dados estão em [`dados/fotos.json`](../dados/fotos.json): as marcas na foto, cada uma com o método e a incerteza. O código fica em [`lab/src/pecas/reprojecao.ts`](../lab/src/pecas/reprojecao.ts) e os testes em [`lab/test/reprojecao.test.ts`](../lab/test/reprojecao.test.ts). A regra está em [`docs/margens.md`](../docs/margens.md), na linha "Erro de reprojeção".

**Pergunta.** A geometria L1, com as peças nas posições que os fatos dão, cai onde as peças estão numa foto da moto brasileira? E com que erro, peça por peça?

**Foto.** É a única foto de lado da variante BR que temos: a página "Localização das peças" do manual do proprietário (p. 9). Mostra o lado direito, tem 1063 × 675 px e fundo branco.

## Suas previsões (antes de abrir a aba)

1. **Só pela foto, sem conta: o disco dianteiro fica de que lado da moto? Como dá para ter certeza?**
   - Resposta: ___
2. **Por que uma peça usada para ajustar a câmera não pode ser julgada por essa mesma câmera?**
   - Resposta: ___
3. **Se o pivô da balança estiver 15 cm mais para trás do que o modelo dizia, o que muda na moto andando?** Pense na corrente e no agachamento ao acelerar.
   - Resposta: ___

**Próxima pergunta (sua):** ___

## Resultado

Câmera ajustada nas âncoras: 424 px/m, guinada +13,5° (a câmera fica à frente do lado direito), arfagem −1,5° e giro de 1,5° no plano da foto.

| Peça | Erro | Tamanho | Erro / tamanho | 2σ da marca | Veredito |
|---|---|---|---|---|---|
| Pneu traseiro | 3,8 mm | 614 mm | 0,6 % | 2 mm | âncora (ajuste) |
| Pneu dianteiro | 8,3 mm | 592 mm | 1,4 % | 2 mm | âncora (ajuste) |
| Disco dianteiro | 4,9 mm | 300 mm | 1,6 % | 2 mm | âncora (ajuste) |
| Pinça | 5,5 mm | 119 mm | 4,6 % | 28 mm | a foto não resolve |
| Garfo (eixo do tubo direito) | 20,9 mm | 751 mm | 2,8 % | 14 mm | **falha** |
| Tampa da embreagem (eixo de entrada) | 19,4 mm | 130 mm | 14,9 % | 19 mm | **falha**, por 0,5 mm |
| Balança | 0,3 mm | 606 mm | 0,0 % | 14 mm | calibrada nesta foto (não conta) |

## Rodadas

| Rodada | Regra | Fatos | O que deu |
|---|---|---|---|
| 1 | a escrita antes: cada peça é julgada por uma câmera ajustada com **todas as outras** | disco à esquerda; pivô 6 cm à frente do pinhão (constante sem fonte) | Quase tudo falha: pneu traseiro 5,3 %, pneu dianteiro 2,5 %, disco 5,0 %, garfo 2,9 %, balança 9,3 %, embreagem 21 %. A pinça a foto não resolve |
| 2 | a mesma | disco à **direita**, como a foto mostra | Igual na essência: o pivô erra 107 mm e puxa a câmera |
| 3 | **revista:** a câmera sai só das âncoras (pneus e disco, de medida oficial) | disco à direita; pivô antigo | As âncoras fecham (0,6 %, 1,4 % e 1,6 %). A pinça a foto não resolve. Garfo, embreagem e pivô falham; o pivô erra 108 mm |
| 4 | a revista | pivô calibrado nesta foto | É a tabela de cima |

**Diagnóstico da rodada 1: erro de método, não de modelo.** "Deixa uma peça fora" só protege a peça julgada. Se outra peça está muito errada, como o pivô a 10 cm, ela entra na câmera que julga as demais e contamina todas. Os pneus, que têm medida oficial, "falharam" por causa disso. A regra foi revista **depois de ver a rodada 1**, e isso fica registrado: os vereditos das rodadas 3 e 4 não são cegos. A revisão segue o contrato do resto do laboratório, em que dado de calibração não valida. As âncoras ajustam a câmera e mostram o erro do próprio ajuste; elas provam que a foto serve, mas não são validadas por ela.

## Atualização de 01/01/2027 (P121 e P111)

- **O pivô não vem mais desta foto.** As oito fotos do giro da UG2, com as câmeras da P122, o põem a 571 mm do eixo da roda e 0,166 rad acima da horizontal (`docs/lotes/cambio-corrente-p121.md`). Esta foto, sozinha, dava 553 mm e 0,134 rad: a marca dela fica a 25 mm do lugar novo e virou conferência. As duas leituras supõem que a porca grande da chapa é a do pivô.
- **A tampa da embreagem passou a cair perto.** O câmbio mudou de lugar pelas fotos do giro, e esta foto não entrou naquela conta. O erro caiu de 19,4 para 12,8 mm, e o veredito foi de "falha" para "a foto não resolve". É conferência, não validação: a marca supõe que o emblema fica sobre o eixo de entrada.
- As tabelas e os achados abaixo guardam os números de cada rodada.

## Achados

- **Disco do lado direito.** O disco e a roda fônica aparecem na frente dos raios na foto do lado direito. Na foto do lado esquerdo do manual colombiano, o disco aparece atrás dos raios.
  - O fato `freio.d.lado` era uma suposição (esquerdo) e passou a −1, com método `foto-calibrada`.
  - A conta sozinha não decide o lado. Com câmera ortográfica, o disco à esquerda com a câmera atrás e o disco à direita com a câmera à frente dão o mesmo custo: há um teste que cobra isso. Quem decide é a oclusão.
- **Pivô da balança 15 cm mais para trás.** O modelo punha o pivô 6 cm à frente do pinhão, uma constante de arranjo sem fonte.
  - Na foto, a porca grande da chapa do quadro fica a 553 mm do eixo traseiro, 0,134 rad acima da horizontal. A suposição de que ela é o pivô está escrita na marca.
  - Isso virou dois fatos `foto-calibrada`: `balanca.comprimento` e `balanca.angulo_pivo`. Por isso esta foto não julga mais a balança.
  - Com isso, o pinhão fica ~9 cm **à frente** do pivô.
- **Garfo:**
  - A inclinação medida da perna (25,5°) bate com o cáster do manual (26°). O que erra é a posição: a linha dos tubos passa ~2 cm atrás do eixo da roda.
  - Há duas explicações. Pode ser o eixo à frente dos tubos, o que acontece em muitos garfos. Ou a faixa escura medida pode não ser o meio do tubo, porque há uma faixa clara ao lado.
  - Fica como falha até outra foto separar as duas.
- **Tampa da embreagem:** erra 19 mm, 0,5 mm além do 2σ.
  - Depende de duas coisas fracas. Uma é a suposição de que o emblema fica sobre o eixo de entrada. A outra é a posição do eixo de entrada no modelo, que sai de constantes de arranjo sem fonte (ângulo do câmbio e da primária).
  - Não foi recalibrada: uma marca só, com suposição, não basta.
- **Pinça:** a 5,5 mm do lugar, perto do ângulo estimado (0,35 rad). Mas uma marca à mão com σ de 6 px (14 mm) não resolve 2 % de uma peça de 12 cm.
- **Pneu dianteiro:** a foto mostra o pneu ~5 mm maior que o modelo, com resíduo de 3,5 px contra 1,6 px no traseiro. Pode ser o esterço, suposto zero, ou o pneu real com perfil mais alto que o nominal 100/80.

## Mola do monoshock (20/12/2026)

- **Marca nova:** `mola-traseira`. As espiras vermelhas aparecem numa fresta sob o banco, no pixel (428, 366).
- **Retroprojeção:** no plano do meio da moto, com a câmera das âncoras, o ponto cai em x = 0,405 m à frente do eixo traseiro e z = 0,248 m acima dele (fatos `monoshock.x_foto` e `monoshock.z_foto`).
- **Uso:** é o único ponto do amortecedor visível. A E010 e a E011 passam o eixo do monoshock por ele.
- **Rodada 1:** a marca ficou fora do registro, porque não existia na época.

## Segunda foto: lado esquerdo (tentada em 20/12/2026, não resolve)

- **Alvo:** a altura do pinhão (`trans.angulo_balanca`). É o fato que mais pesa no sinal da E010.
- **Ideia:** a linha de cima da corrente é tangente à coroa (no eixo, raio conhecido) e ao pinhão. Medindo essa linha na foto esquerda (`manuais/img/om-col/componentes-lado-esquerdo.jpg`, manual da Colômbia), com a câmera ajustada pelos pneus, o pinhão fica a uma distância conhecida dela, e a altura sai daí.
- **Por que não deu:**
  1. **Pneus:** o traseiro tem o para-lama em cima e a sombra no chão embaixo. O detector de borda só achou dois arcos curtos, e o ajuste caiu 15 a 25 px longe do centro que se vê. O dianteiro fechou (81 pontos), mas um pneu só não segura a câmera.
  2. **Corrente:** o trecho de cima fica atrás do protetor da corrente e da balança. O traço fino visível entre (625, 437) e (690, 447) px pode ser o trecho de baixo ou a vareta do freio traseiro. Com 1.063 px de largura, não dá para separar os dois.
  3. **Pinhão:** fica sob a tampa do pinhão.
  4. **Versão:** a foto é de uma moto da América Latina, então qualquer resultado valeria para a BR só com a ressalva de mesma peça.
- **O que destrava:** uma foto lateral esquerda em alta resolução sem a tampa do pinhão (fórum ou anúncio de peça), ou o catálogo de peças com a cota do pinhão. Até lá, o fato continua estimado, e a E010 mostra a faixa inteira.

## Limites

- **Uma foto só**, de um lado só, e de catálogo. Pode ter retoque, e os pontos internos têm marcação à mão.
- **Câmera de perspectiva fraca.** A justificativa está nos próprios dados: o pneu dianteiro sai só ~1 % maior do que a razão dos raios prevê. Mesmo assim, é uma aproximação.
- **Peças que a foto não mostra ficam sem erro:** coroa, pinhão e corrente (do lado esquerdo), câmbio, virabrequim, pistão, ABS e cilindro mestre. Para elas o critério da F5 segue aberto.
- **A face da tampa e a chapa do pivô** foram postas a 13 e 12 cm do plano do meio. Com a guinada de 13°, 2 cm de erro nisso movem a marca ~2 px.

---

## Verificação do Claude (não leia antes de responder)

<details><summary>Abrir</summary>

1. **Pela oclusão.** Na vista do lado direito, o disco e a roda fônica ficam **na frente** dos raios. Se estivessem do outro lado, os raios os cobririam, como acontece na foto do lado esquerdo.
   - A geometria da projeção não basta. Numa câmera ortográfica, a imagem de um ponto em y com a câmera girada +ψ é igual à de um ponto em −y com a câmera girada −ψ. Por isso "disco à esquerda, câmera atrás" e "disco à direita, câmera à frente" dão o mesmo ajuste.
   - O teste `o lado do disco não sai do ajuste` confere isso. O que quebra o empate é qual peça tampa qual.
2. **Porque a câmera se ajeita para a peça.** O ajuste mexe na escala, nos ângulos e na translação até as marcas que ele usa caírem no lugar. Uma peça que entra no ajuste puxa a câmera para si, e o erro dela sai artificialmente pequeno.
   - Pior: na rodada 1, o pivô errado entrou na câmera que julgava os pneus, e os pneus "falharam" por culpa dele.
   - É o mesmo princípio da E005, em que o dado de calibração não valida.
3. **A balança fica mais curta e mais inclinada.**
   - **A folga da corrente** muda quando a suspensão trabalha. Com o pinhão à frente do pivô, a corrente estica ao comprimir, e por isso a folga é medida com a moto em pé (manual BR: 15 a 25 mm, p. 57).
   - **O agachamento ao acelerar (anti-squat):** a força da corrente puxa a balança. A direção dessa força, comparada com a linha do pivô ao contato do pneu, decide se a traseira afunda ou levanta ao acelerar.
   - A E005 ainda não modela isso. Seria um experimento novo, e só agora o pivô tem um lugar medido.

</details>
