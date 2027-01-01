# Margens de aceitação

Fixadas na F0, em 19/12/2026, **antes de qualquer resultado**. Os números ficam em código ([`lab/src/margens.ts`](../lab/src/margens.ts)), e os testes usam esse arquivo; esta página explica cada um. Mudar uma margem exige uma linha no histórico abaixo, com o motivo. Afrouxar uma margem para um resultado passar não é motivo.

| Frente | Margem | Onde é conferida |
|---|---|---|
| Python × TypeScript, modelos ativos | diferença relativa ≤ 10⁻⁶ (absoluta ≤ 10⁻⁹ perto de zero) | `lab/test/*.test.ts`, contra `dados/casos/*.json` |
| Referência Python não mudou sem querer | o arquivo de casos versionado é idêntico ao gerado | CI: `ref/gerar_casos.py` e `git diff --exit-code` |
| Verificação à mão | simulação e conta do caderno com a mesma ordem de grandeza (razão até ≈ 3,2) | caderno de cada experimento |
| Geometria L1 | erro de reprojeção ≤ 2% do comprimento da peça | F5, por peça: `lab/src/pecas/reprojecao.ts`, `lab/test/reprojecao.test.ts`, marcas em `dados/fotos.json`, página F5 · Foto |
| D2, benchmark de Whipple | matrizes, autovalores e velocidades de weave e capsize com diferença relativa ≤ 10⁻⁹ dos publicados (obtido: ~10⁻¹⁴) | `lab/test/fisica.test.ts`, E008 |
| Validação de desempenho | o valor publicado cai dentro da faixa de sensibilidade do modelo: cada fato usado vai às pontas da sua faixa, um de cada vez, e os desvios para cima e para baixo se juntam pela raiz da soma dos quadrados; dado de calibração não conta e é recalibrado a cada variação | `lab/src/sensibilidade.ts`, `lab/test/sensibilidade.test.ts`, página Sensibilidade. Situação em 20/12/2026: E003 **passou** (30,11 m dentro de 26,1 a 32,3 m); E005, na moto do teste, **passou** (9,83 s dentro de 9,57 a 13,67 s). Antes da configuração do teste a E005 falhava por 0,05 s |
| Comportamento lateral da NS200 | só qualitativa: modos presentes e faixa de velocidade plausível | E008 |

## Por que estes números

- **10⁻⁶ entre Python e TypeScript:** os dois fazem as mesmas contas em ponto flutuante de 64 bits; diferenças acima disso indicam fórmula diferente, não arredondamento. Quando houver integração numérica, a margem pode precisar de outra justificativa, que será escrita aqui antes.
- **Ordem de grandeza na conta à mão:** a conta à mão simplifica de propósito. Ela serve para pegar erro de unidade, de sinal ou de fator 10, não para conferir a terceira casa.
- **Caso bem condicionado:** um caso só entra na comparação Python × TypeScript se mudar a entrada em 10⁻¹² muda a saída em menos de 10⁻⁸. O ABS decide por limiares: perto de um limiar, o ruído de arredondamento troca o número de ciclos e a distância muda 0,3 %. A margem de 10⁻⁶ continua a mesma; o gerador de casos (`ref/casos_novos.py`, `bem_condicionado`) descarta os casos caóticos e escolhe outra força.
- **Configuração do teste (20/12/2026):** calibração e validação rodam o modelo com os fatos da moto que foi testada, não da Dominar BR. Os testes de 0 a 100 e de velocidade máxima são da Pulsar 200NS carburada indiana (145 kg, 18,3 N·m, coroa 39/14). Regra decidida ao achar o descompasso de variante, antes de rodar a validação de novo; já se sabia, pela sensibilidade, que 13 kg a menos encurtam ~0,5 s. O piloto continua o da base (80 kg), porque o do teste é desconhecido.
- **Monte Carlo (escrito antes de rodar, 20/12/2026):** cada fato que entra na sensibilidade vira uma distribuição triangular com mínimo e máximo nas pontas da faixa e moda no valor de base; fatos inteiros (número de pistões, dentes) são arredondados depois do sorteio. Todos os fatos são sorteados juntos e independentes. Gerador com semente fixa (mulberry32, semente 2026), para o resultado ser reproduzível. N = 2000 nos modelos rápidos e 300 nos que simulam no tempo. Lê-se o intervalo de 90 % (percentis 5 e 95). A regra de validação **continua sendo a faixa RSS**; o intervalo do Monte Carlo aparece ao lado só como comparação, e não muda veredito nenhum.
- **Erro de reprojeção (escrito antes de rodar a comparação, 20/12/2026):**
  - **Foto:** a única foto de lado da variante BR, a página "Localização das peças" do manual do proprietário (`manuais/img/om-br/localizacao-pecas.jpg`, 1063 × 675 px, lado direito, fundo branco).
  - **Marcas:**
    - Os contornos dos dois pneus e a borda do disco dianteiro são tirados por programa: um raio a cada 3°, a borda onde o cinza cruza o limiar contra o fundo branco. O arco de cima do pneu traseiro fica de fora, porque o para-lama o cobre.
    - Ponto de contorno a mais de 1,5 px da elipse ajustada livremente sai da conta; são pontos que encostam em raio, letreiro ou linha de chamada.
    - Os outros pontos são marcados à mão, cada um com a sua incerteza σ em pixels: 0,5 px nos contornos, 1,5 px no eixo do garfo, 3 px no pivô, 4 px na tampa da embreagem e 6 px no centro da pinça.
    - Duas marcas dependem de uma suposição escrita junto delas: que a porca grande na chapa do quadro é o pivô da balança, e que o emblema redondo fica no centro da tampa da embreagem, sobre o eixo de entrada.
  - **Câmera:** perspectiva fraca, ou seja, ortográfica com escala. Tem 6 parâmetros: escala, três ângulos e duas translações, ajustados por mínimos quadrados com peso 1/σ.
    - Para avaliar uma peça, a câmera é ajustada com todas as marcas **menos as dela** (deixa uma peça fora). Assim, nenhuma peça calibra a câmera que a julga.
    - A perspectiva fraca se justifica pela própria foto: o pneu dianteiro sai só ~1 % maior do que a razão dos raios prevê, então a câmera está longe.
    - O esterço é suposto zero.
  - **Erro da peça:** a raiz da média dos quadrados das distâncias na foto entre a marca e a peça projetada, convertida em metros pela escala, dividida pelo comprimento característico da peça. O comprimento é a maior extensão da peça no plano lateral do modelo: o diâmetro, no pneu e no disco.
  - **Veredito:**
    - **passa** se o erro for ≤ 2 %;
    - **a foto não resolve** se passar de 2 % mas ficar dentro de 2σ da marca, em metros;
    - **falha** nos outros casos.
  - **Rodada 2, foto independente (escrita em 21/12/2026, antes de rodar os vereditos):**
    - **Foto:** página "Location of parts" do manual do proprietário da Pulsar NS200 BS6 da Índia (`manuais/img/om-india/localizacao-componentes.jpg`, 1241 × 798 px), lado direito, fundo creme, garfo invertido. É outra foto e outra variante (Índia, BS6) da mesma plataforma: serve para ver se os vereditos da foto BR se repetem, não para validar a moto da BR.
    - **Mesma regra:** âncoras = os dois pneus e o disco dianteiro (contornos tirados por programa: um raio a cada 2°, borda onde o cinza escuro ou prateado encontra o creme, ponto a mais de 1,5 px da elipse livre sai); margem de 2 %, "a foto não resolve" dentro de 2σ; câmera só das âncoras.
    - **Marcas à mão, com σ declarada antes:** centro da pinça (σ 6 px), eixo da perna direita do garfo (σ 3 px), centro da tampa da embreagem, no emblema grande redondo (σ 4 px; suposição: o emblema fica sobre o eixo de entrada, como na foto BR), centro do anel dentado do ABS dianteiro (σ 3,5 px; peça nova no julgamento: `abs.fonica_d`).
    - **Pivô da balança e mola do monoshock:** não entram nesta foto (já calibrados na foto BR; esta não os mostra com a mesma clareza).
    - **O que eu já sabia antes de escrever:** olhei a foto ampliada; a elipse do pneu dianteiro dá razão 0,996, a do traseiro 0,954 e a do disco 0,983, e o centro do disco fica ~6 px à direita do centro do pneu (guinada pequena). Não rodei nenhum veredito de peça.
  - **Resultado da rodada 2 (21/12/2026):** âncoras 0,3 % (pneu traseiro), 0,5 % (dianteiro) e 0,7 % (disco), com a câmera a 455 px/m, guinada de 10° e arfagem de 6°. **Garfo: passa (0,7 %, 5,3 mm)**, o contrário da foto BR (falhou com 2,8 %): a causa da diferença não foi apurada (foto, variante, câmera com guinada de 13° contra 10°, ou o jeito de marcar o eixo), então o garfo não conta como resolvido e as duas explicações dele seguem sem separar. **Pinça (13,9 %), tampa da embreagem (12,3 %) e anel dentado do ABS (8,4 %): a foto não resolve** (dentro de 2σ da marca à mão). A tampa deu 16 mm contra 19 mm na foto BR: os dois erros (16 e 19 mm) apontam para a suposição do emblema ou para os 13 cm da face da tampa, sem decidir qual. Nenhum fato foi mexido.
  - **Rodada 3b, disco por programa (escrita em 21/12/2026, antes de rodar):** o contorno externo do disco dianteiro nas duas fotos do dono sai de `ref/reprojecao/contorno.py` (`--gradiente --claro`: maior degrau de luminância, do prateado para o escuro, num raio esperado ± 7 px, um raio a cada 2°, só pontos com degrau ≥ 25; ponto a mais de 1,5 px da elipse livre sai), no lugar dos pontos à mão, com σ 1,5 px; centro e raio esperados do disco: os que li nas fotos antes de ver o veredito (direita: centro (1307, 768), raio 107 px; esquerda: centro (253, 767), raio 105 px). Pneus e demais marcas ficam como estão. Mesma margem de 2 % e mesma regra; só a marca do disco muda. Se com isso a âncora passar, as peças da foto direita são julgadas; se ainda reprovar, a rodada termina sem veredito e o disco não é refeito de novo nestas fotos. Mínimo de 12 pontos por disco; abaixo disso a foto não serve para o disco.
  - **Rodada 4, lado esquerdo com perspectiva (P20.b; escrita em 21/12/2026, antes de rodar):** a foto do lado esquerdo reprovou nas âncoras com perspectiva fraca (pneu dianteiro 3,2 %, disco 2,5 %), e eu já sabia, antes desta rodada, que o pneu dianteiro mede ~232 a 243 px de raio contra ~230 do traseiro, quando a medida oficial pede ~217 (razão 0,943): a roda da frente está mais perto da câmera, e a perspectiva fraca não pode ter duas escalas. **Mudança:** a foto passa a ter `perspectiva: true`, com um 7º parâmetro κ (1/distância, entre 0 e 0,5 por m; a escala vira s / (1 − κ·p), p = proximidade à câmera em m). Âncoras, marcas e σ **iguais** à rodada 3b; só a câmera muda. **Critério:** se as três âncoras ficarem a ≤ 2 %, a foto esquerda passa a servir e a rodada seguinte põe marcas de coroa e corrente (à mão, σ declarada antes); se alguma passar de 2 %, a foto esquerda é encerrada para a P20 (sem mais tentativas de câmera nela). **Efeito colateral aceito:** a foto direita não muda (continua em perspectiva fraca); rodar a direita com κ só entra como conferência, sem trocar os vereditos já escritos. κ e guinada se confundem com apenas duas rodas e um disco; se κ sair em 0 ou 0,5, o ajuste é tratado como não identificado e a foto não serve.
  - **Resultado da rodada 4 (21/12/2026): a foto esquerda é encerrada para a P20.** Com perspectiva, κ saiu em 0,128 por m (câmera a ~7,8 m, dentro dos limites, então identificado), escala de 775 px/m, guinada de 15°, arfagem de 11°. Âncoras: pneu traseiro 0,4 %, **disco 1,9 % (agora fecha)**, **pneu dianteiro 2,7 % (ainda reprova)**. Pelo critério escrito antes, a foto não ganha mais tentativas de câmera e coroa e corrente não são marcadas nela. A perspectiva ajudou (pneu 3,2 → 2,7 %, disco 2,5 → 1,9 %) e não bastou; o pneu dianteiro tem só 9 pontos de contorno (o para-lama e o garfo escondem o arco), o que é limite da foto, não da câmera. **O que falta para o lado esquerdo:** foto lateral do lado esquerdo com a roda dianteira desimpedida e sem guinada (ou uma segunda foto à esquerda, mais de longe, com zoom), ou pneu dianteiro marcado em mais arcos. Nenhum fato mudou.
  - **Resultado da rodada 3b (21/12/2026):** **lado direito: as três âncoras fecham** (pneu traseiro 0,6 %, dianteiro 0,3 %, disco 0,5 %, com 89 pontos do disco), câmera a 702 px/m, guinada de 3°, arfagem de 7°. **Garfo: passa (0,8 %, 5,8 mm)**, o terceiro resultado do garfo: passa na foto da Índia e nesta, falha na foto BR do manual (2,8 %); as duas fotos BR discordam entre si, e a causa continua não apurada (a foto do manual é pequena e de ilustração, esta é foto real). **Pinça (10,8 %) e anel dentado do ABS (8,0 %): a foto não resolve** (dentro de 2σ das marcas à mão). Nenhum fato mudou. **Lado esquerdo: as âncoras reprovam** (traseiro 0,6 %; dianteiro 3,2 %, disco 2,5 %), então nada é julgado nele; só 34 pontos do disco e 9 do pneu dianteiro, e a perspectiva fraca vale pior nesta foto (a roda dianteira fica mais perto da lente). Dois defeitos de método achados e corrigidos na rodada: o deslocamento inicial da câmera no modelo espelhado tinha o sinal trocado, e o ajuste podia cair em um ramo com escala negativa e giro de 180° (agora só vale escala positiva e |ψ|, |θ|, |φ| ≤ 90°; as fotos antigas não mudaram). O disco não foi refeito de novo nestas fotos.
  - **Resultado da rodada 3 (21/12/2026):** **nenhuma peça foi julgada.** Lado direito: pneus traseiro e dianteiro a 0,3 % (1,9 e 2,0 mm), mas o **disco, marcado à mão, deu 3,4 % (10 mm): "âncora ruim"**; a regra escrita antes manda não julgar peça quando uma âncora passa de 2 %. A câmera sai a 707 px/m, guinada de 8°, arfagem de 14° (câmera olhando para baixo, plausível a ~5 m e ~1 m de altura). Os números das peças existem (garfo 0,6 %, pinça 17 %, anel do ABS 2,5 %), mas **não valem como veredito**, só como pista. Lado esquerdo (modelo espelhado, só âncoras): traseiro 0,4 %, dianteiro 1,8 %, disco 6,4 % (âncora ruim; só 9 pontos do pneu dianteiro e disco visto através dos raios): o espelhamento converge (727 px/m, guinada de 5°, arfagem de 7°), mas a foto não fecha como âncora. **Causa provável do disco:** meus pontos à mão (σ 3 a 4 px) e a perspectiva (foto de ~5 m; o disco fica 6 cm para o lado da câmera). Não refiz o disco depois de ver o resultado, para não ajustar a marca ao veredito: o caminho é tirar o contorno do disco por programa (o prateado contra os raios escuros) e rodar de novo como rodada 3b, com a regra escrita antes. Achado de método: o ajuste tinha um ramo "de ponta-cabeça" (arfagem de 173°) na foto espelhada; passei a normalizar os ângulos e a descartar |ψ| ou |θ| > 90°. Escala conferida pelo cabo de 1,20 m: 818 px/m contra 707 px/m da moto, coerente com o cabo estar ~15 % mais perto da câmera (não usado no ajuste).
  - **Rodada 3, fotos do dono (escrita em 21/12/2026, antes de rodar os vereditos):**
    - **Fotos:** duas fotos da moto do dono (BR, UG2), com o celular a ~5 m, moto no cavalete central, sem piloto, fundo de azulejo, cabo de vassoura de 1,20 m no chão (só conferência de escala, não entra no ajuste: está mais perto da câmera que a moto). Uma do lado direito, outra do lado esquerdo (1600 × 1200 px, reduzidas das originais, sem metadados). Placa, número de chassi e número do motor não aparecem nas versões versionadas (a placa traseira aparece de lado, ilegível, e foi borrada; conferido a olho).
    - **Mesma regra:** âncoras = pneus e disco dianteiro; contornos de pneu tirados por programa (`ref/reprojecao/contorno.py`: no máximo o maior degrau de luminância num raio esperado ± 7 px, um raio a cada 2°, ponto a mais de 1,5 px da elipse livre sai, só nos arcos visíveis); contorno do disco e marcas das peças à mão, com σ declarada abaixo. Margem de 2 %, "a foto não resolve" dentro de 2σ, câmera só das âncoras.
    - **Lado direito (julga peças):** garfo (reta, 4 pontos, σ 4 px), centro da pinça dianteira (σ 8 px) e centro do anel dentado do ABS dianteiro (σ 4 px). **Lado esquerdo (só âncoras):** o modelo é espelhado (y → −y) e u é invertido; sem marcas de peça porque o modelo ainda não tem pontos do lado esquerdo (coroa, pedal de câmbio, sensor traseiro), então esta foto só confere se as âncoras fecham com a mesma moto e se o espelhamento está certo.
    - **Acessório do dono:** a moto das fotos tem suporte de baú (bagageiro traseiro) instalado pelo dono, fora de série; a traseira nas fotos não é a original. Não entra no ajuste (só pneus e disco) nem em nenhuma marca; qualquer peça da traseira julgada nestas fotos precisa descontá-lo.
    - **Perspectiva:** a câmera é de perspectiva fraca; a foto é de 49 a 52 mm equivalente a ~5 m, então a profundidade da moto (0,8 m) muda a escala em ~15 %. Se as âncoras passarem de 2 %, a rodada diz isso e as peças não são julgadas.
    - **O que eu já sabia antes de escrever:** li as fotos ampliadas; os pontos do pneu dianteiro e traseiro (direito) ficam a menos de 4 px de círculos de 206 px e 219 px de raio, com razão 1,06 entre eles, a mesma da medida oficial (R 0,314 / 0,296). Não rodei nenhum veredito de peça.
  - **O que pode mudar:** fato não é mexido para passar. Um fato que a foto mostra diretamente, como o lado do disco, pode ser corrigido, e a rodada anterior fica registrada.
  - **O que eu já sabia antes de escrever:** ao marcar os pontos, vi que o disco fica do lado direito, o contrário do fato `freio.d.lado`, e que a pinça fica atrás do garfo, um pouco acima do eixo, perto do ângulo estimado.
  - **Revista depois da rodada 1** (veja o histórico): a câmera passa a sair só das **âncoras**, os pneus e o disco, que têm medida oficial. As âncoras mostram o erro do próprio ajuste e provam que a foto serve, mas não são validadas por ela. Peça calibrada na foto (`calibra` na marca) não é julgada por ela. As demais seguem o veredito acima. Os vereditos com a regra revista não são cegos.
- **Monte Carlo com distribuições pela fonte (F6, escrito antes de rodar, 20/12/2026):**
  - A forma da distribuição sai do **método** do fato, não do gosto:
    - `documento`, `norma` e `calculo` continuam **triangulares** (moda no valor de base, pontas na faixa). O documento dá um valor, e a faixa é a tolerância em volta dele.
    - `literatura` e `foto-calibrada` viram **normal em duas metades**, com moda no valor de base. Cada ponta da faixa fica a 2σ do valor (σ de baixo e σ de cima podem diferir), e a curva é cortada nas pontas. Uma medida publicada ou uma marcação na foto tem um valor central e um erro, e a faixa é lida como o intervalo de ~95 %.
    - `suposicao` vira **uniforme** na faixa. Quem supôs não sabe dizer qual valor da faixa é mais provável, então dar moda ao valor de base seria inventar informação.
  - Um fato pode trocar isso pelo campo `distribuicao` (`triangular`, `normal` ou `uniforme`), com o motivo na nota.
  - Semente, N e leitura (intervalo de 90 %) são os do Monte Carlo triangular, que segue calculado ao lado, para comparação. A regra de validação continua sendo a faixa RSS.
  - **O que se espera antes de rodar:** com 22 suposições virando uniformes, os intervalos devem **alargar** nos experimentos que dependem delas (E005, E008, E009) e quase não mudar nos que dependem de documento (E004).
- **E005, segundo dado de validação (escrito antes de rodar, 20/12/2026):** o 0 a 60 km/h da Autocar India (4,11 s, Pulsar 200NS carburada de 2012; o mesmo teste dos 11,28 s de 0 a 100) passa pela mesma regra: a configuração do teste, o CdA recalibrado a cada variação e a faixa RSS do tempo de 0 a 60. É dado só de validação; nada é ajustado com ele. Antes de rodar, eu esperava que o modelo ficasse **lento** também no 0 a 60, como no 0 a 100. Os dois tempos da Autocar são mais lentos que os da Motorbeam, então o 0 a 60 deve ficar mais perto do modelo.
- **E005, Monte Carlo do 0 a 60 (escrito antes de rodar, 20/12/2026):** usa os mesmos sorteios pela fonte do 0 a 100 (semente 2026, 300 sorteios) e serve só de comparação; o veredito continua o da faixa RSS. A expectativa, escrita antes: com a base em 4,18 s, os 4,11 s publicados ficam **dentro** do intervalo de 90 %, perto da mediana. O 0 a 100 fica abaixo do percentil 5 por causa da parte de cima da curva, que não entra no 0 a 60.
- **D3 em 3D (E011), conferência contra Whipple:** o critério de pronto foi dito antes de rodar o primeiro benchmark: com pneus quase rígidos e a suspensão travada, os autovalores laterais têm de ser os do modelo linear de Whipple (E008, Meijaard et al. 2007). A margem numérica (10⁻³ relativo, com piso de 1/s) foi fixada **depois** de ver o resultado (3×10⁻⁴), olhando o erro esperado pela rigidez finita dos pneus. Não há dado publicado de weave ou wobble da NS200 para validar; a E011 só tem verificação, não validação.
- **Regra contra validação de fachada (F7, aprovada em 20/12/2026):**
  1. Antes de construir um modelo novo (N2), procuro um dado publicado (manuais, testes de revista, catálogo) que o modelo **prevê** sem tê-lo usado para ser montado.
  2. A regra de comparação e o dado são escritos aqui **antes** de rodar, e o dado nunca entra na calibração.
  3. Especificação usada para montar o modelo não valida nada.
  4. Sem dado assim, o experimento é rotulado **só verificação** na página, no caderno e na tabela de cobertura do plano.
- **Leva 1 da F7 (escrito antes de rodar, 20/12/2026):**
  - **E012 · elétrica (validação):**
    - O alternador é calibrado com dois dados de calibração: tensão em vazio (≥ 55 V a 4000 rpm, manual da carburada, outra variante) e corrente de carga (17,2 A a 4000 rpm em 14 V, nota de treinamento da FI USD).
    - O dado de validação é o manual dizer que a tensão de carga já é 14,4 ± 0,3 V a 1500 rpm, no teste com o farol ligado.
    - A previsão comparada é a rotação em que a carga começa (corrente disponível igual ao consumo, com farol e sem ventoinha).
    - **Passa** se toda a faixa RSS dessa rotação ficar abaixo de 1500 rpm. **Falha** se toda ela ficar acima. **Inconclusivo** se a faixa cruzar 1500 rpm.
    - Ressalva escrita antes: o dado de 1500 rpm e os 55 V são da carburada (estator de 0,8 Ω); a nota da FI dá 0,4 a 0,6 Ω.
  - **E014 · motor (validação):**
    - Um modelo do ciclo (diâmetro, curso, taxa 11:1; rendimento, enchimento e atrito tirados da literatura, não desta moto) prevê a potência máxima e o torque máximo.
    - Os valores comparados são os 24 CV a 9750 rpm e os 18,6 N·m a 8000 rpm da ficha BR, com a regra RSS das outras validações.
    - A curva de torque usada na E004 e na E005 não entra.
    - Expectativa escrita antes: uma conta de cabeça com o atrito de Heywood para motores de carro deu ~20 % abaixo do publicado. Espero que o modelo **falhe por baixo**, e não vou ajustar nada depois de ver o resultado.
  - **E013 · embreagem e E015 · corrente:** só verificação, porque não há dado publicado que o modelo preveja.
    - A E013 confere se a embreagem no limite de desgaste ainda transmite o torque do motor (margem > 1).
    - A E015 confere se a folga de 15 mm medida no cavalete continua positiva em todo o curso da suspensão.
- **P44 · E017, combustível em marcha lenta (escrito antes de rodar, 25/12/2026; só verificação):**
  - **Regra do fato:** `motor.potencia_combustivel_lenta` e `arrefecimento.ua_radiador_parado` só mudam com medida publicada de moto de 150 a 250 cm³, a líquido e com injeção (o radiador, com ensaio sem vento). A busca não achou nenhuma: os dois ficam como estão.
  - **O que se roda:** a E017 base com as medidas publicadas de motos menores (180 g/h em Hanói; 197 ml/h em Ahmedabad), como estão e multiplicadas pela razão de cilindrada (199,5 sobre 125 cm³, suposta a cilindrada da amostra), com 43 MJ/kg e 0,745 kg/L. E os dois limiares: a partir de que consumo a ventoinha liga parada, e até que troca do radiador sem vento.
  - **Expectativa escrita antes:** como publicadas, a ventoinha não liga; multiplicadas, ficam dentro da faixa do fato e ainda abaixo do que a faz ligar na base.
- **P52 · E013 e a embreagem da UG2 (escrito antes de rodar, 25/12/2026; só verificação):**
  - **Busca:** manuais do repositório, catálogo UG2 (prancha 17) e anúncios. Não há força, rigidez nem altura montada publicada da mola `YJP88015` ou da mola prato `JL551407`, nem ângulo das rampas.
  - **Regra:** sem isso, a E013 não passa a modelar a UG2: com um ângulo de rampa livre, a capacidade sai qualquer uma que se queira. Nenhum fato muda. Entra uma saída nova no modelo, que não usa mola nenhuma: a força mínima de aperto para segurar o torque, F = T / (faces × μ × raio médio), com os discos da P37 (supostos iguais na UG2).
  - **Expectativa escrita antes (conta de cabeça):** ~840 N com μ 0,12; de ~670 a ~1120 N na faixa do μ.
- **P37 · E013, raio dos discos (escrito antes de rodar, 25/12/2026; só verificação):**
  - **Cota achada:** catálogo de peças paralelas Newfren F1453R, KTM 200 Duke (anúncio da Genialmotor): 5 discos de fricção de 110 × 91 mm e 1 de 109,5 × 100 mm, todos com 8 abas, e 5 de aço de 110 mm. A 99rpm vende o kit de fricção genuíno da NS200 BS4 e BS6 (36JU0002/36JL0008) com o nome "Kit Fric Plates Ktm 200". A cota não é da Bajaj nem da UG2 (kit 36JP0149), que seguem sem cota publicada.
  - **Regra do fato:** `embreagem.raio_externo` passa a 55 mm (54 a 56) e `embreagem.raio_interno` a 45,5 mm (45 a 46), método "documento", confiança média. A faixa de atrito é tomada do diâmetro externo ao interno do disco; o sexto disco, mais estreito, fica só na nota (muda o raio médio em menos de 1 %). Nenhum outro fato muda, nem as molas e o atrito supostos.
  - **O que se roda:** a E013 base e a sensibilidade (RSS e Monte Carlo) de novo, com o mesmo critério de antes (margem > 1).
  - **Expectativa escrita antes (conta de cabeça):** o raio médio cai de 53,9 para ~50,4 mm (−6,5 %); a margem nova vai de 1,02 para ~0,95 e a do limite de 0,60 para ~0,56. Uma embreagem nova que patina contradiz a moto real: se der isso, a leitura é que as suposições de mola ou de atrito são baixas, e a E013 não serve para dizer a margem absoluta, só a perda relativa (42 %). As molas não serão ajustadas para fechar a conta.
- **P47 · E012 sem os 55 V da carburada (escrito antes de rodar, 25/12/2026; só verificação):**
  - Nenhum manual da FI dá a tensão do alternador em vazio. O fato continua 55 V (faixa de 55 a 70 V); o teste só pergunta se a conclusão depende dele.
  - Roda a E012 base com 30, 40, 55 e 70 V em vazio, mantendo os 17,2 A a 4000 rpm e o resto.
  - **A conclusão muda** se, em algum caso, a marcha lenta com farol e ventoinha deixar de descarregar, ou se a carga só com farol passar a começar acima da marcha lenta (1400 rpm).
  - Expectativa escrita antes: com menos tensão em vazio a carga começa em rotação mais alta; com tudo ligado continua descarregando.
- **P59 · E012 com o farol de LED da UG2 (escrito antes de rodar, 25/12/2026; só verificação):**
  - A UG2 tem farol de LED (manual do usuário, manual BR e ficha BR), e nenhuma fonte achada publica a potência. A base da conta continua a H4 de 55 W da FI anterior.
  - **Fato novo, suposto:** `eletrica.farol_led`, 24 W no facho baixo, faixa de 15 a 36 W. O 24 e o 36 são o baixo e o alto que a Bajaj publica para outra moto, a Pulsar RS200 de 2025 (dois projetores de LED, farol diferente); o 15 é um piso suposto.
  - Roda a E012 base trocando só os 55 W por 15, 24 e 36 W. As luzes de posição (10 W) e o resto ficam iguais.
  - **A conclusão muda** se, em algum caso, a marcha lenta (1400 rpm) com farol e ventoinha deixar de descarregar, ou se a ventoinha passar a pesar mais que o farol.
  - Expectativa escrita antes (conta de cabeça): com 24 W o consumo cai ~2,2 A; com tudo ligado a marcha lenta ainda descarrega, mas menos de 1 A, e com 15 W fica perto do empate. A ventoinha (4 A, suposta) passa a pesar mais que o farol.
  - O veredito da validação da E012 (inconclusivo) não muda: o teste do manual a 1500 rpm foi feito com a H4.
- **P60 · Marcha lenta da UG2 (escrito antes de rodar, 01/01/2027; só verificação):**
  - **Regra do fato:** `motor.rot_marcha_lenta` passa de 1400 ± 50 rpm (manual de serviço da FI ABS anterior) a **1500 ± 100 rpm** (manual do usuário da UG2, PDF p. 11). Motivo: a ordem das fontes, não o resultado. O ponto em que a pressão do óleo foi publicada (50 °C, 1300 a 1500 rpm, manual da carburada) é outro dado: a calibração da E018 continua em 1400 rpm, o meio dessa faixa.
  - **O que se roda:** E012 (a base, a tabela da P47 e a da P59), E018 e a injeção (`regime(0)`), a 1500 rpm, e a E012 também a 1400 e 1600 rpm, as pontas da faixa. A E017 não usa a rotação na conta: só mudam os números de giro na página.
  - **A conclusão muda** se, a 1500 rpm e com tudo ligado, a E012 deixar de descarregar. Perto do empate (menos de 0,5 A, menos do que a faixa de 1400 a 1600 rpm mexe na conta), a página tem de dizer "empate", e não "carrega" nem "descarrega".
  - **Vereditos de validação não mudam:** a E012 compara a rotação em que a carga começa, e a E018, a pressão a 3500 rpm; nenhuma das duas usa a marcha lenta. Se algum mudar, é erro.
  - **O que eu já sabia antes de escrever:** a P59 tinha feito a conta de 1500 rpm: com a H4, descarrega 2,1 A; com LED de 24 W, sobra 0,1 A.
  - **Expectativa escrita antes (conta de cabeça):** a pressão quente da E018 sobe na razão das rotações (1500/1400), de 11,2 para ~12,0 kPa, e o alerta continua sem acender; na injeção, o ciclo cai de 86 para 80 ms e a gasolina por ciclo, de 9,6 para ~8,9 mm³.
- **P66 · Redução primária pelos dentes (escrito antes de rodar, 01/01/2027; só verificação):**
  - **Regra do fato:** `trans.primaria` passa de 3,272 a 72 ÷ 22 = 3,2727…, a fração que o manual de serviço da carburada publica junto do 3,273. Os manuais da FI cortam a mesma fração em 3,272. A faixa (3,272 a 3,273) fica.
  - **O que se roda:** os casos e tudo que usa o fato (E004, E005, E010, E013, E017 com vento e E019).
  - **Expectativa escrita antes:** mudança de 0,022 % na redução, e de no máximo algumas vezes isso em cada saída. Nenhum veredito muda. Se algum mudar, estava no fio, e a página tem de dizer.
- **P67 · Ventoinha com a moto parada (escrito antes de julgar, 01/01/2027; só verificação):**
  - **O que muda:** só o passo 7 do arrefecimento. A moto vem andando, um sinal de trânsito fecha, ela freia e para na faixa; o vento some, o líquido esquenta e a ventoinha liga. A conta e a câmera são as mesmas.
  - **Como se julga:** três juízes sem contexto, que não participaram de outra rodada, recebem só as tiras dos passos 6 e 7, sem textos, legenda, estado nem nomes; fica o termômetro. A pergunta é a Q5 da P63.6, com as mesmas palavras, e as outras quatro não são refeitas.
  - **Passa se** os três disserem que ela liga com o líquido quente **e** com a moto parada ou lenta. Resposta pela metade não conta. Uma correção, com juízes novos, é permitida.
  - **Expectativa escrita antes:** três de três. O risco é alguém atribuir a ventoinha só à temperatura, como na P63.6.
- **P105 · Detalhes do passo da ventoinha (escrito antes de julgar, 01/01/2027; só verificação):**
  - **O que muda:** só o desenho do passo 7 do arrefecimento. O termômetro ganha a marca da temperatura de ligar, lida do fato `arrefecimento.ventoinha_liga`; o vento vira risco fino e claro, e o ar que a ventoinha puxa, flecha larga verde-água; cada tinta tem a sua cor (pneu e pá) e o sentido do giro volta ao escuro das outras páginas. A conta, o roteiro e a câmera são os mesmos.
  - **Como se julga:** três juízes sem contexto recebem só a tira do passo 7, no estado de antes da resposta, sem pergunta, opções, legenda, estado nem nomes; fica o termômetro. Um vê a tela larga clara, um a larga escura e um a de celular. Perguntas: Q1, a que temperatura a ventoinha liga, e o que no desenho diz isso; Q2, há um ou dois tipos de seta de ar, o que é cada um e em que momento aparece; Q3, o que marca cada cor de tinta e de seta fora do líquido.
  - **Passa se** os três disserem, na Q1, um valor de 97 a 99 °C apontando a marca, e, na Q2, que um é o vento da moto andando e o outro o ar movido pela ventoinha com a moto parada. A Q3 não reprova; o que confundir entra como crítica. Uma correção, com juízes novos, é permitida.
  - **Expectativa escrita antes:** três de três na Q2. O risco é a Q1 no celular, onde a marca é pequena.
- **Leva 2 da F7 (escrito antes de rodar, 20/12/2026): tudo só verificação.** Os manuais só trazem limites e condições de teste, nenhum número que um modelo preveja.
  - **E016 · freio traseiro:** desaceleração em que a roda traseira trava só com o pedal (física da E001 e da E003) e a força no pé que isso pede (cilindro mestre, pinça e alavanca do pedal supostos). Confere se a força fica na faixa que um pé aplica sem esforço extremo (100 a 400 N, literatura de ergonomia de freio).
  - **E017 · arrefecimento:** temperatura de equilíbrio parado em marcha lenta, a 30 °C de ar, sem a ventoinha. Compara com os limiares publicados: termostato (86 a 90 °C), ventoinha (98 °C) e alerta (115 °C). Responde se a ventoinha liga e se dá conta.
  - **E018 · lubrificação:** pressão do óleo a 110 °C em marcha lenta, partindo dos 60 a 100 kPa do manual a 50 °C (calibração), com a viscosidade do 20W-50 pela literatura. Compara com o limite suposto do interruptor de pressão baixa.
  - Expectativa escrita antes: a pressão quente deve cair para menos de um terço da fria, perto do limite do interruptor.
  - **E018, revisão da P07 (escrito antes de rodar, 20/12/2026; validação fraca):**
    - **Dado:** o manual de serviço da FI ABS de 2014 (PDF p. 140) diz que o interruptor dá continuidade com 0,9 a 1,1 bar e que o ícone pisca se a rotação passa de 3500 rpm, o líquido está entre 50 e 60 °C e a pressão fica abaixo de 0,9 bar por mais de 20 s. O Service Station Manual da carburada (p. 215) dá a mesma lógica com 1 bar e 55 a 65 °C.
    - **Leitura:** a Bajaj escolheu a janela para um motor saudável não piscar. Então, num motor saudável, a pressão a 3500 rpm e no topo da janela (60 °C) fica acima de 0,9 bar. Nenhum desses números entrou na calibração (60 a 100 kPa a 50 °C e 1300–1500 rpm).
    - **Previsão comparada:** a pressão do modelo a 60 °C e 3500 rpm.
    - **Passa** se toda a faixa RSS ficar acima de 90 kPa. **Falha** se toda ela ficar abaixo. **Inconclusivo** se cruzar 90 kPa. O Monte Carlo entra só como comparação (fração dos sorteios abaixo de 90 kPa).
    - **Suposição escrita antes:** a janela é da temperatura do líquido de arrefecimento, e o modelo usa a do óleo; tomo as duas como iguais (logo depois da partida o óleo costuma estar um pouco mais frio que o líquido, o que só aumentaria a pressão prevista).
    - **Por que é fraca:** o dado é um limite (uma desigualdade), não um valor medido, e a leitura "motor saudável não pisca" é inferência. A calibração é da carburada e o dado é da FI de 2014.
    - **Expectativa escrita antes:** pela conta de cabeça (o óleo a 60 °C tem ~75 % da viscosidade a 50 °C; 3500/1400 = 2,5), a base fica perto de 80 kPa × 0,75 × 2,5 ≈ 150 kPa, então deve passar, mas a ponta de baixo da faixa pode chegar perto de 90 kPa.
    - **Mudança de regra do alerta:** a E018 passa a acender o alerta só dentro da janela do painel (rotação, temperatura do líquido e pressão), com o interruptor em ~1 bar (documento), no lugar dos 30 kPa supostos. O alerta no quente em marcha lenta deixa de acender por estar fora da janela, não por mudança de pressão.
- **Leva 3 da F7 · E019 consumo na estrada (escrito antes de rodar, 20/12/2026, validação fraca):**
  - **Previsão:** km/l em velocidade constante, na moto testada (a configuração da E005).
    - Arrasto pelo CdA recalibrado na velocidade máxima, como na E005; rolamento pelo fato da E005.
    - Consumo específico do motor em cruzeiro tirado da literatura; velocidade de estrada suposta entre 70 e 90 km/h.
  - **Dado de validação:** 41,1 km/l na estrada (Autocar India, 2012, carburada).
  - **Regra:** passa se o publicado cair na faixa RSS.
  - **Por que é fraca:** o teste não diz a velocidade nem o método, e o consumo específico é de livro. Um "passa" aqui vale pouco.
  - **Expectativa escrita antes:** o modelo dá algo entre 35 e 50 km/l a 80 km/h.
- **P11.2 · E017, vento contra plena carga (escrito antes de rodar, 20/12/2026; só verificação):**
  - **Pergunta:** a partir de que velocidade o vento sozinho, sem a ventoinha, segura o líquido abaixo de 98 °C (quando ela liga) em plena carga, com 30 °C de ar.
  - **Previsão:** as faixas de velocidade em que o equilíbrio sem ventoinha fica abaixo de 98 °C, em três casos: plena carga em 6ª (subida que segura a velocidade), potência máxima em qualquer marcha (pior caso) e estrada plana em velocidade constante (só comparação, carga parcial).
  - **Suposições novas:** a fração do vento da moto que chega ao núcleo, a velocidade do ar da ventoinha pelo núcleo (que ancora o radiador no fato da ventoinha da E017), o expoente da convecção nas aletas com a velocidade e a razão calor ao líquido ÷ potência no eixo a plena carga (literatura). Tudo vira fato com faixa.
  - **Por que só verificação:** os manuais só trazem limiares (ventoinha 98/92 °C, alerta 115 °C, termostato) e nenhum teste publicado mede a temperatura do líquido ou a ventoinha em velocidade. Não há número que a resposta preveja.
  - **Conferências (sim ou não):** com a moto parada o modelo devolve o radiador sem vento da E017; na velocidade de ar da ventoinha, a troca do núcleo é a do fato da ventoinha; a troca cresce com a velocidade, mais devagar que a vazão de ar; Python e TypeScript a 1e-6.
  - **Sensibilidade:** faixa RSS (mesma regra das outras saídas) da temperatura de equilíbrio em plena carga em 6ª a 100 km/h, e a velocidade de corte nas pontas das faixas.
  - **Expectativa escrita antes:** pela conta de cabeça (radiador de ~0,05 m² ancorado nos 60 W/K da ventoinha; ~12 kW ao líquido em 6ª a 100 km/h contra ~9 kW que o núcleo tira), a base **não segura em nenhuma velocidade em plena carga**, e em estrada plana segura até perto de 100 km/h. Se sair assim, é um conflito com a prática (motos de rua não fervem na estrada com a ventoinha desligada) e aponta o radiador suposto como fraco demais; o conflito é relatado, não usado como validação.
- **E004 · P11.1, pistão e biela no corte de giro (escrito antes de rodar, 20/12/2026): só verificação.**
  - **Pergunta:** no corte de 10.500 rpm, a velocidade média do pistão e as forças de inércia na biela ficam no típico de motores de rua?
  - **Dado publicado que a resposta preveja:** procurei nos manuais (`pdftotext` e o consolidado) e em anúncios; não há medida de aceleração, força ou carga na biela desta moto, nem massa do pistão ou da biela. A velocidade média é aritmética de curso e rotação publicados, então também não valida nada. **Rótulo: só verificação.**
  - **Contas:** velocidade média 2·curso·n; velocidade e aceleração máximas pela cinemática exata biela–manivela (λ = r/l); força de inércia alternada no PMS = massa alternada × aceleração, com as parcelas de 1ª (m·r·ω²) e 2ª ordem (m·r·ω²·λ). Massa alternada = pistão completo + fração da biela no pé; os três números são **suposição** com faixa (sem fonte).
  - **Comparação (referência, não validação):** a velocidade média no corte contra a faixa de motores de série da literatura (Heywood: 8 a 15 m/s na rotação máxima de projeto). **Dentro** se ficar na faixa; **acima do típico de série** se passar de 15 m/s. A força de inércia é comparada com a força dos gases no pico de pressão a plena carga (suposição com faixa); a leitura é a razão entre as duas.
  - **Faixa da força:** um fato por vez nas pontas da faixa (massas, fração, biela e corte), juntos pela raiz da soma dos quadrados, como na sensibilidade.
  - **Expectativa escrita antes:** pela conta de cabeça (0,049 m × 2 × 175 rps ≈ 17 m/s), a velocidade média no corte deve passar de 15 m/s, ficando **acima do típico de série**; a força de inércia no PMS deve ficar na casa de 8 a 10 kN, uns 30 a 40 % da força dos gases no pico.
- **P36 · Embreagem em 3D, movida pela manete (escrito antes de modelar, 24/12/2026): só verificação.** É o teste do padrão "mecanismo vivo" antes de repeti-lo nos outros sistemas.
  - **Conta com dado publicado:** a pilha de 6 discos de fricção (3,0 mm) e 5 de aço (1,6 mm) tem de cair na altura do pacote da tabela de serviço (25,4 a 26,4 mm). As três medidas vêm da mesma tabela: confere a contagem de discos, não valida a física.
  - **Passa se:** (1) dois juízes sem contexto, só com imagens da página, dizem certo o que segue girando e o que para com a manete puxada, e quem aperta os discos; (2) nenhuma peça atravessa outra, com a manete solta, no meio e puxada (teste automático nos raios e nas faixas ao longo do eixo); (3) a forma recebe média de 3,5 ou mais dos juízes, contra as fotos do manual e da prancha 17 da UG2; (4) toda medida sem fonte aparece como suposta na tela; (5) abre no celular (390 px) e no computador sem erro no console.
  - **Se falhar:** corrige e julga de novo com juízes novos; os outros sistemas não começam antes de passar.
- **P38 · Freio dianteiro como mecanismo vivo (escrito antes de modelar, 24/12/2026): só verificação.** Segundo sistema do padrão da P36, feito sozinho para medir o custo antes de repetir em paralelo. Não há dado publicado que o modelo preveja (diâmetro dos pistões, folga e curso não são publicados).
  - **Passa se:** (1) três juízes às cegas (agentes sem commits nem instruções do projeto), só com imagens da página, dizem certo que os pistões ficam de um lado só, por que mesmo assim as duas pastilhas apertam (a pinça desliza), e o que gira e o que não gira; (2) nenhuma peça atravessa outra com a manete solta, no meio, puxada e na vista explodida (teste automático), e as duas pastilhas encostam no disco com a manete puxada; (3) a forma recebe média de 3,5 ou mais dos três, contra a foto real da pinça da UG2 (JL132013), a das pastilhas (JR131827) e a prancha 33; (4) toda medida sem fonte aparece como suposta na tela; (5) abre no celular (390 px) e no computador sem erro no console.
  - **Se falhar:** corrige e julga de novo com três juízes novos. Vale a média da rodada, sem escolher juiz.
  - **Custo medido:** tempo do começo ao push, número de rodadas e de agentes, e quanto do código da embreagem serviu sem mudança.
- **P39 · Freio traseiro e P40 · Suspensão traseira como mecanismos vivos (escrito antes de modelar, 24/12/2026): só verificação.** Terceiro e quarto sistemas do padrão da P36, modelados ao mesmo tempo por dois agentes; quem modela não julga. Nenhum dos dois prevê dado publicado.
  - **Cada um passa se:** (1) três juízes às cegas (agentes sem commits nem instruções do projeto), só com imagens da página, explicam certo o mecanismo. Freio traseiro: o pistão é um só, de um lado; mesmo assim as duas pastilhas apertam, porque a pinça desliza; o que gira e o que não gira. Suspensão: a balança gira em torno de um eixo preso ao quadro; quando a roda sobe, o amortecedor encurta; ele encurta menos do que a roda sobe; a mola devolve e o amortecedor freia o movimento. (2) Nenhuma peça atravessa outra em pelo menos cinco posições do curso e na vista explodida (teste automático). Freio: as duas pastilhas encostam no disco com o pedal no fim do curso. Suspensão: o comprimento do amortecedor desenhado concorda com `lab/src/modelos/monoshock.ts` com margem de 0,5 mm em todo o curso. (3) A forma recebe média de 3,5 ou mais dos três, contra as fotos reais. (4) Toda medida sem fonte aparece como suposta na tela. (5) Abre em 390 px e no computador sem erro no console.
  - **Se um falhar:** só ele é corrigido e julgado de novo, com três juízes novos. Vale a média da rodada, sem escolher juiz. Um sistema que passou não espera o outro.
  - **Conjunto de perguntas:** igual em todas as rodadas do mesmo sistema.
  - **Custo medido:** tempo de relógio do começo ao push, tokens de cada agente e número de rodadas, contra os 34 minutos e 7 agentes do freio dianteiro (P38).
- **P41 · Lubrificação e P42 · Arrefecimento como mecanismos vivos (escrito antes de modelar, 24/12/2026): só verificação.** Quinto e sexto sistemas do padrão da P36, modelados ao mesmo tempo por dois agentes; quem modela não julga. Nenhum dos dois prevê dado publicado.
  - **Cada um passa se:** (1) três juízes às cegas (agentes sem commits nem instruções do projeto), só com imagens da página, explicam certo o mecanismo. Lubrificação: a bomba é girada pelo motor, por engrenagens; o vão entre os dois rotores cresce de um lado (puxa) e encolhe do outro (empurra); o óleo passa pela tela antes da bomba e pelo papel depois, de fora para dentro; a válvula de alívio abre com pressão demais e devolve óleo. Arrefecimento: quem empurra o líquido é a bomba, girada pelo motor; com o motor frio o termostato fecha o caminho do radiador e o líquido volta pela derivação; quente, a válvula abre e o líquido passa pelo radiador; a ventoinha puxa ar pelo núcleo e só liga quando o líquido esquenta mais. (2) Nenhuma peça atravessa outra em pelo menos cinco posições do movimento e na vista explodida (teste automático). Bomba de óleo: os rotores giram na razão 4 para 5, nunca se atravessam em uma volta inteira, e o óleo desenhado enche exatamente os vãos entre eles. Termostato: a abertura desenhada é a de `lab/src/modelos/arrefecimento.ts`, com margem de 0,1 mm em toda a faixa de temperatura. (3) A forma recebe média de 3,5 ou mais dos três, contra as fotos do manual, das pranchas e dos anúncios. (4) Toda medida sem fonte aparece como suposta na tela. (5) Abre em 390 px e no computador sem erro no console.
  - **Se um falhar:** só ele é corrigido e julgado de novo, com três juízes novos. Vale a média da rodada, sem escolher juiz. As perguntas são iguais em todas as rodadas do mesmo sistema. Um sistema que passou não espera o outro.
  - **Custo medido:** tempo de relógio do começo ao push e tokens dos agentes, contra os 48 minutos e 1,9 milhão da P39 e da P40.
- **Raiz da soma dos quadrados na validação:** as incertezas dos fatos vêm de fontes diferentes (fotos, literatura, manuais de outras versões), então tratá-las como independentes é o mais honesto antes de ter um Monte Carlo. A soma direta (pior caso) aparece ao lado, só para referência: com ela quase tudo "passaria".
- **10⁻⁹ no benchmark:** o artigo publica os autovalores com muitos algarismos significativos, e várias implementações independentes os reproduzem bem abaixo disso.
- **P43 · Termostato da E017 pelo manual (escrito antes de mudar o modelo, 24/12/2026): só verificação.**
  - **Mudança:** a abertura passa a subir em linha reta de `arrefecimento.termostato_abre` (88 °C, de 86 a 90) até `arrefecimento.termostato_pleno` (96 °C, de 94 a 98). Hoje vai de 86 a 90 °C. A linha reta entre os dois pontos segue suposta; o manual só dá as pontas. Nenhum outro fato muda, e nenhum é ajustado depois de ver o resultado.
  - **Conferências (sim ou não):** abertura de 0 a 88 °C, metade a 92 °C e 1 a 96 °C; Python e TypeScript a 1e-6; na página `#F5-ARREF/dentro`, a válvula anda 3 mm a 92 °C e 6 mm a 96 °C.
  - **Conclusões a rever, uma por uma:** equilíbrio parado a 30 °C; se a ventoinha liga na base; em quantos sorteios liga; se ela dá conta; faixas de velocidade da P11.2. Cada uma sai como "mudou" ou "não mudou", com os dois números.
  - **Expectativa escrita antes:** o equilíbrio sobe alguns graus (de 89,8 °C para perto de 95 °C) e fica mais perto da ventoinha. A parte dos sorteios em que ela liga **não muda**, porque a 98 °C a válvula está toda aberta nos dois modelos. Pela mesma razão, as faixas da P11.2, medidas a 98 °C, não mudam. Com a ventoinha ligada, ela resfria mais devagar, porque a válvula vai fechando de 96 para 92 °C.
  - **Por que só verificação:** as temperaturas do manual montam o modelo, então não o validam. Nenhum dado publicado dá a temperatura do motor parado.
- **P27 · Radiador da E017 por ensaio publicado (escrito antes de mudar os fatos, 24/12/2026): só verificação.**
  - **Fonte:** Tan e Yuan, *J. Xihua Univ. (Nat. Sci.)*, 2025, 44(4), 73-83, doi 10.12198/j.issn.1673-159X.5358. Moto de 175 cm³, um cilindro, quatro válvulas, a líquido, 14 kW a 9000 rpm (a NS200 tem 24 CV). Radiador em túnel de vento (fig. 12) e calor do motor em bancada (fig. 10), lidos pelos pixels das figuras.
  - **Lido:** de 1,96 a 5,69 kW entre 125 e 493 m³/h de ar. Calor ao líquido ÷ potência no eixo: 0,37 a 3000 e 6500 rpm, 0,41 a 8000, 0,45 a 8500, 0,51 a 9000. Face do radiador: ~0,0172 m² (vazão ÷ velocidade publicadas).
  - **Suposto na leitura:** a diferença de temperatura do ensaio não é publicada. Pela temperatura que o artigo calcula com esses dados (109 °C com 7,1 kW), ela fica entre 52 e 58 °C; o usual é 60. Uso 60, com faixa de 55 a 65.
  - **Fatos que mudam:** `ua_ventoinha`, de 60 (35 a 100) para 110 W/K (60 a 150), que é a troca por área do ensaio a 2,5 m/s vezes a face suposta da NS200; `calor_por_potencia_plena`, de 0,8 (0,6 a 1,05) para 0,45 (0,37 a 0,8); `expoente_aletas`, de 0,6 (0,5 a 0,8) para 0,5 (0,35 a 0,65). Seguem supostas a face do radiador da NS200, a velocidade do ar da ventoinha e a fração do vento no núcleo.
  - **O que não muda:** o radiador sem vento (`ua_radiador_parado`), porque o ensaio começa em 125 m³/h, e o combustível em marcha lenta.
  - **Expectativa escrita antes:** parada a 30 °C, nada muda na base (94,6 °C, sem ventoinha). Na P11.2, o vento passa a segurar o motor em 6ª em qualquer velocidade e, na potência máxima, a partir de uns 20 km/h. Isso desfaz o conflito com a prática anotado na P11.2.
  - **Por que só verificação:** é outra moto e outro radiador; os números entram na montagem do modelo.
- **P48 · Câmbio e P49 · Comando de válvulas como mecanismos vivos (escrito antes de modelar, 24/12/2026): só verificação.** Nono e décimo sistemas do padrão da P36, modelados ao mesmo tempo por dois agentes; quem modela não julga. Nenhum dos dois prevê dado publicado: dentes, ângulos e alturas do manual entram na montagem.
  - **Cada um passa se:** (1) três juízes às cegas (agentes sem commits nem instruções do projeto), só com imagens da página, explicam certo o mecanismo. Câmbio: os seis pares de engrenagens estão sempre engrenados; em cada par uma gira solta no eixo; engatar é deslizar uma engrenagem vizinha até os dentes laterais (garras) dela entrarem na solta e a prenderem ao eixo; o pedal gira o tambor, os sulcos do tambor movem os garfos, e os garfos deslizam as engrenagens; no neutro nenhuma está presa e o eixo de saída não recebe força; marcha baixa dá mais força e menos giro. Válvulas: o virabrequim move o comando por corrente, na metade da rotação; o ressalto empurra o balancim, que abre as válvulas; quem fecha é a mola; a admissão abre quando o pistão desce e o escape quando ele sobe; a folga existe para a válvula fechar de todo quando o metal esquenta. (2) Nenhuma peça atravessa outra em pelo menos cinco posições do movimento e na vista explodida (teste automático). Câmbio: nas seis marchas, no neutro e no meio de cada troca, as garras não atravessam a vizinha, e só um par está preso por vez; a relação de cada marcha na cena é a dos dentes do manual. Válvulas: o comando dá uma volta inteira com o balancim encostado sem furar o ressalto, as válvulas não tocam o pistão nem uma à outra, e abrem e fecham nos ângulos do manual, com um grau de margem. (3) A forma recebe média de 3,5 ou mais dos três, contra as fotos dos manuais, das pranchas e dos anúncios. (4) Toda medida, contagem ou curva sem fonte aparece como suposta na tela; dado que é só da versão a carburador é dito como tal. (5) Abre em 390 px e no computador sem erro no console. (6) Nenhum fato nem modelo de conta muda.
  - **Se um falhar:** só ele é corrigido e julgado de novo, com três juízes novos. Vale a média da rodada, sem escolher juiz. As perguntas são iguais em todas as rodadas do mesmo sistema. Um sistema que passou não espera o outro.
  - **Custo medido:** tempo de relógio do começo ao push e tokens dos agentes, contra os 63 minutos e 1,6 milhão da P45 e da P46.
- **P45 · Injeção e P46 · Elétrica como mecanismos vivos (escrito antes de modelar, 24/12/2026): só verificação.** Sétimo e oitavo sistemas do padrão da P36, modelados ao mesmo tempo por dois agentes; quem modela não julga. Nenhum dos dois prevê dado publicado.
  - **Cada um passa se:** (1) três juízes às cegas (agentes sem commits nem instruções do projeto), só com imagens da página, explicam certo o mecanismo. Injeção: a bomba no tanque mantém a gasolina sob pressão até o injetor; o injetor é uma válvula fechada por mola e aberta por uma bobina, e quanto mais tempo fica aberta, mais gasolina sai; a borboleta, puxada pelo cabo, regula o **ar**, não a gasolina; a central lê sensores e decide o tempo de abertura; o jato sai uma vez por ciclo. Elétrica: os ímãs giram com o motor em volta das bobinas paradas; a passagem dos polos cria corrente que troca de sentido em três fios; o retificador a deixa num sentido só e o regulador limita a tensão; em marcha lenta com tudo ligado a bateria pode ceder corrente, e em rotação alta ela recebe. (2) Nenhuma peça atravessa outra em pelo menos cinco posições do movimento e na vista explodida (teste automático). Injeção: a agulha anda o curso desenhado sem furar a sede, e a borboleta gira de fechada a aberta sem tocar o corpo. Elétrica: o rotor dá uma volta inteira sem tocar o estator, e as três ondas desenhadas ficam a 120 graus elétricos, com a frequência igual a rotação vezes pares de polos. (3) A forma recebe média de 3,5 ou mais dos três, contra as fotos dos manuais, das pranchas e dos anúncios. (4) Toda medida, contagem ou curva sem fonte aparece como suposta na tela. (5) Abre em 390 px e no computador sem erro no console. (6) Corrente do alternador, consumo e saldo são os de `lab/src/modelos/eletrica.ts`; gasolina e ar por ciclo, os da conta da E019 que a página já usa; nenhum fato nem modelo muda.
  - **Se um falhar:** só ele é corrigido e julgado de novo, com três juízes novos. Vale a média da rodada, sem escolher juiz. As perguntas são iguais em todas as rodadas do mesmo sistema. Um sistema que passou não espera o outro.
  - **Custo medido:** tempo de relógio do começo ao push e tokens dos agentes, contra os 49 minutos e 1,8 milhão da P41 e da P42.
- **P54 · Partida elétrica como mecanismo vivo (escrito antes de modelar, 25/12/2026): só verificação.** Primeiro sistema feito pela skill `mecanismo-vivo`, por um agente sem o histórico: é também o teste da skill. Rota `#F5-ELET/partida`. Nenhum dado publicado é previsto: dentes, diâmetros e folgas sem fonte são supostos, e o motor de partida não se desmonta (manual de serviço, cap. 16), então o interior dele não é desenhado.
  - **Passa se:** (1) três juízes às cegas, só com as imagens, explicam certo: por onde a força vai do motor de partida ao virabrequim; que as engrenagens reduzem o giro e aumentam a força; que a embreagem de partida prende num sentido só e, quando o motor pega e gira mais depressa, solta e não arrasta o motor de partida; o que gira e o que para em cada momento; (2) nenhuma peça atravessa outra, em cinco momentos ou mais e na vista explodida, e o teste acusa uma colisão forçada; (3) forma com média de 3,5 ou mais; (4) toda medida sem fonte aparece como "suposto" na tela; (5) abre em 390 px e no computador sem erro no console.
  - **Perguntas dos juízes (etapa A, além de A1 e A7 do modelo):** A2. Liste o que gira e o que está parado em cada momento mostrado. A3. Por onde passa a força do motor de partida até o virabrequim, peça por peça? A4. Para que servem as engrenagens do caminho? O que muda no giro e na força? A5. O que acontece na peça que une a engrenagem ao rotor quando o motor pega? Por quê? A6. Que peças prendem e soltam, e para que lado andam?
  - **Se falhar:** corrige e julga de novo com três juízes novos. Vale a média da rodada, sem escolher juiz.
  - **Sobre a skill:** anotar no laudo cada vez que o agente ou a sessão principal precisou de algo que a skill não dizia.
- **P55 · Piloto de passeio melhor, na partida (escrito antes de mudar a página, 25/12/2026): só verificação.** Parte da versão do commit `c1c108e`. Muda: julgamento do movimento, palco de estúdio comum, animação em linha do tempo contínua com câmera guiada e força percorrendo as peças, e passeio em forma de pergunta com "e se falhar?". A forma das peças não muda, e por isso não é julgada de novo.
  - **O que os juízes veem:** tiras de quadros seguidos de cada um dos 6 passos, só do desenho (sem texto do passo, faixa de frase nem cartões de resposta), no computador. Mesmo jeito de capturar nas duas versões.
  - **Cinco perguntas (entendimento):** Q1. Por onde vai a força do motor de partida ao virabrequim, peça por peça? Q2. No caminho, o que muda no giro e na força de giro? Q3. Quando o motor da moto pega, o que acontece na embreagem de partida e por que o motor de partida não é arrastado? Q4. O que se mexe para prender e para soltar? Q5. Num tranco para trás na partida, o que protege as engrenagens, e como?
  - **Gabarito:** Q1 motor de partida → pinhão → limitador → intermediária → engrenagem da embreagem → travas → corpo e rotor → virabrequim (vale sem o corpo ou sem o anel de atrito). Q2 o giro cai e a força cresce. Q3 o lado do rotor passa a girar mais depressa que a engrenagem, as travas deitam e soltam. Q4 as travas: ficam em pé e apertam as duas pistas; deitam e sobra folga. Q5 o limitador de torque escorrega entre a roda de fora e o centro.
  - **Passa se:** (1) três juízes às cegas, só com as tiras da versão nova, acertam as cinco; (2) em comparação às cegas, com as versões chamadas A e B e a ordem trocada entre juízes, ao menos 5 de 6 dizem que a nova explica melhor; (3) abre em 390 px sem erro no console e, no mesmo renderizador por software, faz ao menos metade dos quadros por segundo da versão anterior; (4) o teste de colisão continua passando.
  - **Linha de base:** três juízes às cegas respondem as mesmas cinco perguntas sobre a versão anterior.
  - **Se falhar:** corrige uma vez e julga de novo com juízes novos; se falhar de novo, o laudo diz o que não passou.
  - **As duas no ar (pedido do dono, antes de construir):** a versão anterior fica em `#F5-ELET/partida`, sem mudança no desenho, e a nova em `#F5-ELET/partida-nova`, para o dono comparar, além das notas.
  - **Custo medido:** tempo de relógio e tokens (entrada, cache gravado, cache lido, saída) da sessão principal e de cada subagente, desde 12:22:44 UTC de 25/12/2026.
- **P56 · Alternador por dentro refeito no padrão da partida (escrito antes de mudar a página, 25/12/2026): só verificação.** Muda a apresentação de `#F5-ELET/dentro`; a forma das peças, os GLB e as contas (`elet-viva.ts`, E012) não mudam, e por isso a forma não é julgada de novo. A nova fica em `#F5-ELET/dentro-nova` e a atual fica como está até o dono escolher.
  - **O que os juízes veem:** tiras de 6 quadros de cada um dos 6 passos, só do desenho, a 1280 px, com o mesmo comando nas duas versões. Gráficos, esquema dos diodos, nomes das peças e legenda de cores aparecem; frases, títulos e cartões que respondem por escrito somem. Na atual, alguns nomes já respondem ("Rotor: gira", "Sai um fio: sentido único", "Bateria: cede") e ficam, o que favorece a atual. Na nova, os nomes só nomeiam.
  - **Cinco perguntas (entendimento):** Q1. No alternador, o que gira, o que fica parado, e uma parte encosta na outra? Q2. Olhando uma bobina só: em que momento a corrente dela é zero, em que momento é máxima, e o que a faz trocar de sentido? Q3. Os três fios que saem do alternador levam a corrente ao mesmo tempo ou não? Como se relacionam? Q4. O que o regulador muda na corrente que chega pelos três fios, e o que acontece com a tensão na saída dele quando a rotação sobe? Q5. Com farol e ventoinha ligados, de onde vem a corrente em marcha lenta e em rotação alta, e o que acontece com a bateria em cada caso?
  - **Gabarito:** Q1 o rotor com os ímãs gira (com o virabrequim); as bobinas ficam paradas; não encostam. Q2 zero com o ímã bem na frente; máxima na troca de um ímã pelo outro; o sentido depende de a troca ser de N por S ou de S por N (vale "os polos se alternam"). Q3 não: três ondas iguais, uma depois da outra, separadas por um terço de onda; quando uma passa por zero as outras trabalham (vale sem a fração exata). Q4 entra indo e voltando, sai num sentido só; a tensão para de subir num teto (14,4 V), não acompanha a rotação. Q5 em marcha lenta o alternador dá menos que o consumo e a bateria cede o que falta; em rotação alta ele dá tudo, sobra, e a bateria recebe. Resposta pela metade não conta como certa.
  - **Passa se:** (1) três juízes às cegas, só com as tiras da nova, acertam as cinco; (2) às cegas, A e B com a ordem trocada (3 + 3 juízes novos), ao menos 5 de 6 dizem que a nova explica melhor; (3) 390 px sem erro no console e ao menos metade dos quadros por segundo da atual, no mesmo renderizador por software; (4) o teste de colisão passa.
  - **Linha de base:** três juízes às cegas respondem as mesmas cinco sobre a atual, antes da mudança.
  - **Medido na atual (25/12/2026, antes de ver a nova):** 4, 4 e 3 acertos em 5. Q4 pela metade nos três (nada mostra a tensão); Q5 errada em um. A filmagem do passo 6, com quadros a cada 0,7 s, não chegou a pegar a marcha lenta, que existe na atual. Por isso, no julgamento da nova e na comparação, o passo 6 das duas versões é filmado com um quadro a cada 2 s; os outros passos ficam como estavam. 15,6 quadros/s em 1280 px e 18,3 em 390 px.
  - **Se falhar:** corrige uma vez e julga de novo com juízes novos; se falhar de novo, o laudo diz o que não passou.
- **P56, segunda versão da nova (escrito antes de mudar a página, 25/12/2026): só verificação.** O dono não gostou da primeira: "os elementos parecem dispostos em um quadro ou uma mesa" e a eletricidade "ficou grosseira". Ele aprovou esboços (`docs/lotes/esbocos-alternador/esbocos.html`) com a aula dentro da moto translúcida e o fio inteiro aceso. A rota continua `#F5-ELET/dentro-nova`; peças, GLB e contas não mudam.
  - **Perguntas e gabarito:** os mesmos cinco da P56. A corrente passa a ter uma cor só; o sentido aparece pelo clarão que vai e volta no fio. É o ponto de maior risco (Q2 e Q4).
  - **O que os juízes veem:** o mesmo comando de filmagem da P56. Verbos que respondem ("cede", "recebe", "gira", "parada") somem dos rótulos. Os gráficos agora ficam fechados, abaixo da cena, e não entram.
  - **Passa se:** (1) três juízes novos, só com as tiras, acertam as cinco; (2) às cegas contra a versão original (`#F5-ELET/dentro`), ao menos 5 de 6 dizem que a nova explica melhor; (3) 390 px sem erro e ao menos metade dos quadros por segundo da original, medidos do mesmo jeito; (4) colisão: o alternador passa como antes, e nenhum fio atravessa peça no lugar da moto. Estar bonito quem decide é o dono, não o juiz.
  - **Se falhar:** corrige uma vez e julga de novo com juízes novos; se falhar de novo, o laudo diz o que não passou.
- **P56, diodos na cena 5 (escrito antes de mudar a página, 25/12/2026): só verificação.** O dono escolheu a nova, com o regulador aberto na cena 5. A caixa fica translúcida e mostra seis diodos em 3D; o fio inteiro acende, sem setas. A original sai do ar qualquer que seja o resultado, porque a escolha é do dono; a comparação serve para saber se o ponto em que a nova perdia foi resolvido.
  - **O que os juízes veem:** o mesmo comando da segunda versão. O passo 5 é filmado com um quadro a cada 3 s nas duas versões, porque a nova passa a ter dois momentos nele (dentro do regulador; tensão).
  - **Passa se:** (1) três juízes novos, só com as tiras dos seis passos, acertam as cinco perguntas da P56 (mesmo gabarito); (2) só com a tira do passo 5 de cada versão, A e B com a ordem trocada (3 + 3 juízes), ao menos 5 de 6 dizem que a nova explica melhor o que o regulador faz; (3) 390 px sem erro e, no passo 5, ao menos metade dos quadros por segundo da original; (4) colisão: nada dentro do regulador se atravessa fora das emendas, e, em qualquer instante, a soma do que passa nos diodos de saída é igual à dos diodos de volta.
  - **Suposto:** que são seis diodos (o comum para três fios) e o arranjo deles na caixa. Nenhum manual mostra o regulador por dentro. A tela tem de dizer isso.
  - **Se falhar:** corrige uma vez e julga de novo com juízes novos; se falhar de novo, o laudo diz o que não passou.
- **P58 · Página única da elétrica (escrito antes de construir, 25/12/2026): só verificação.** Junta `#F5-ELET`, `/dentro` e `/partida` em `#F5-ELET/nova`, com três modos. Peças, contas e textos dos passos não mudam. Nenhum dado publicado é previsto, e por isso nada aqui valida modelo.
  - **O que os juízes veem:** tiras de 6 quadros de cada um dos 12 passos, só do desenho, a 1280 px. Somem frases, respostas e verbos que respondem, como na P56. Filmagem mais espaçada nos passos com ciclo longo (11 e 12: 2 s) e no primeiro, que agora começa pelo cabo aceso.
  - **Onze perguntas:** as cinco da P55 e as cinco da P56, com os mesmos gabaritos, e uma nova. Q11. Que peça liga a partida ao alternador, e o que ela faz em cada um? **Gabarito:** o rotor (o copo com os ímãs, preso ao virabrequim). Na partida ele recebe a força, pela embreagem, e faz o motor da moto girar; no alternador é o motor que o gira, e os ímãs dele fazem nascer a corrente nas bobinas. Vale dizer "volante" ou "copo". Só o nome da peça, sem os dois papéis, não conta.
  - **Passa se:** (1) nada se perdeu: um teste compara perguntas, opções, respostas, controles, marcos, links e imagens com os das três páginas de hoje; (2) três juízes sem contexto acertam as onze; (3) em 0, 1.400, 4.000 e 10.000 rpm, com e sem farol e ventoinha, os números são os da página E, e os da A na faixa dela (1.000 a 9.500); (4) nenhuma peça atravessa outra que esteja na tela junto com ela: fechado, no corte e em cada vista explodida, e o teste acusa uma colisão forçada; (5) trocas de passo, capítulo e modo fotografadas no meio do caminho, sem salto, e o ângulo do rotor na passagem de um relógio ao outro muda menos de 0,01 grau, fora o acerto de até 30 graus que a troca percorre à vista; (6) a 1440 × 900 e 1280 × 720, cena, pergunta e gráfico juntos sem rolar; na tela cheia, assunto a até 2 % do centro da área livre; (7) sem placa de vídeo, a 1280 e a 390 px, ao menos 80 % dos quadros por segundo da página de hoje no mesmo passo, e a partida não é baixada antes de ser pedida; (8) 1920, 1440, 1280, 1024, 700 e 390 px, claro e escuro, teclado, sem erro no console.
  - **Estética:** quem decide é o dono.
  - **Se falhar:** corrige uma vez e julga de novo com juízes novos; se falhar de novo, o laudo diz o que não passou.
- **P62 · Molde das páginas de Peças, tirado da elétrica, com o freio traseiro de piloto (escrito antes de mexer no código, 25/12/2026): só verificação.** Muda onde o código mora e, no piloto, a apresentação. Peças, GLB, contas e textos não mudam. Nenhum dado publicado é previsto.
  - **Elétrica igual.** `ref/navegador/igual.mjs` para o relógio da página e fotografa os mesmos instantes antes e depois: os 12 passos (no caminho, na chegada, no "e se" e depois da resposta), 0, 1.400, 4.000 e 10.000 rpm, cargas, "o que ver", "de onde olhar", separar, corte, dar a partida, os dois procedimentos, ficha, tela cheia e os seis endereços; a 1440 × 900 e 390 × 844, claro e escuro. **Variação própria medida antes:** 97 instantes repetidos sem mudar nada, 0 ponto de diferença. **Passa se** texto, controles, nomes, câmera e links forem iguais e nenhuma imagem tiver mais de 0,01 % dos pontos diferentes. **Achado depois (etapa 2):** no escuro, dois números do gráfico do passo 11 às vezes mudam de contorno (0,017 %), também entre duas capturas da versão antiga. Diferença acima do limite só é aceita se a versão antiga, comparada com ela mesma, der a mesma.
  - **Velocidade:** quadros por segundo com o relógio de verdade, versão de antes e de depois alternadas na mesma sessão e no mesmo computador, sem placa de vídeo. Passa com ao menos 95 % no conjunto.
  - **Molde:** mudar um item de disposição em `ui/sistema/` aparece nas duas páginas sem tocar nas pastas delas; o molde não cita elétrica, alternador, partida nem freio; o que serve a uma só fica na pasta dela.
  - **Piloto (`#F5-FREIOT/nova`): nada se perde.** A lista do que a página atual tem é escrita antes, no laudo, e conferida item a item. Colisão: `freio-t3d.test.ts` continua passando.
  - **O que os juízes veem:** tiras de 6 quadros de cada um dos 6 passos, só do desenho, a 1280 px, com o mesmo comando nas duas versões. Nomes das peças, medidores e legenda de cores entram; frases, perguntas e respostas somem. Passos com ciclo de vai e volta são filmados mais espaçados nas duas.
  - **Cinco perguntas (entendimento):** Q1. O que acontece do pé até o cilindro mestre, e o que a alavanca muda no movimento e na força? Q2. Quando a pressão do fluido sobe: enquanto as peças andam ou depois? Como dá para ver? Q3. Quantos pistões a pinça tem, e o que ele empurra primeiro? Q4. Como a outra pastilha chega ao disco? Q5. Quando o pé sai, o que faz o pistão da pinça voltar?
  - **Gabarito:** Q1 o pé pisa o braço comprido, o pedal gira no eixo e o braço curto sobe e empurra a haste, que empurra o pistão do mestre; anda menos e com mais força (vale sem o número). Q2 depois: enquanto há folga o fluido só desloca peças; a pressão sobe quando as duas pastilhas já encostaram. Q3 um só; empurra a pastilha do lado dele até o disco. Q4 a pinça inteira desliza nos pinos-guia, no sentido contrário ao do pistão, e traz a outra pastilha. Q5 a borracha que veda o pistão: ela entorta quando ele avança e o puxa quando a pressão some; não há mola na pinça. Resposta pela metade não conta.
  - **Passa se:** (1) três juízes sem contexto, só com as tiras da nova, acertam as cinco; (2) às cegas, A e B com a ordem trocada (3 + 3 juízes), ao menos 5 de 6 dizem que a nova explica melhor; (3) 390 px sem erro no console e ao menos metade dos quadros por segundo da atual; (4) colisão. Linha de base: três juízes respondem as mesmas cinco sobre a atual.
  - **Se falhar:** corrige uma vez e julga de novo com juízes novos; se falhar de novo, o laudo diz o que não passou. **Estética:** quem decide é o dono, e a página atual fica até ele escolher.
- **P63 · Resto das páginas de Peças no molde (escrito antes de mexer no código, 26/12/2026): só verificação.** Oito módulos, em sequência; plano em `docs/lotes/p63-migracao-pecas.md`. Muda a apresentação; peças, GLB, contas e fatos não mudam. Nenhum dado publicado é previsto.
  - **Passa se, em cada módulo:** (1) três juízes sem contexto, só com as tiras da nova, acertam as cinco perguntas; (2) às cegas, A e B com a ordem trocada (3 + 3), ao menos 5 de 6 dizem que a nova explica melhor; (3) **acabamento:** os mesmos seis, depois de escolher, dão de 1 a 5 ao acabamento do 3D numa imagem da nova e numa da elétrica, sem saber qual é o padrão; a média da nova fica no máximo 0,3 abaixo; (4) 390 px sem erro no console e ao menos metade dos quadros por segundo da antiga; (5) colisão, números iguais aos da antiga e inventário todo marcado.
  - **Menos juízes que na P62:** a linha de base (três juízes sobre a antiga) só é feita se a nova falhar em (1), para saber se a pergunta é que é difícil.
  - **Se falhar:** uma correção e nova rodada com juízes novos, do critério que falhou. Falhando de novo, a página nova é publicada como principal assim mesmo (pedido do dono), e o laudo diz o que não passou.
  - **Perguntas e gabarito.** Resposta pela metade não conta; "não dá para saber" conta como erro. Vale o sentido, não a palavra.
    - **P63.1 Freio dianteiro.** Q1 o que a manete move, e para onde o fluido vai? (gira no eixo e empurra o pistão pequeno do cilindro no guidão; o fluido sai pela mangueira até a pinça) Q2 de que lado da pinça estão os pistões, e o que eles empurram? (de um lado só, o de fora; a pastilha desse lado contra o disco) Q3 como a outra pastilha chega ao disco? (a pinça inteira desliza nos pinos-guia, ao contrário dos pistões, e a traz) Q4 quando a pressão sobe: enquanto as peças andam ou depois? (depois, com as duas pastilhas encostadas) Q5 solta a manete, o que faz o pistão voltar? (a borracha que entortou volta à forma e o puxa; não há mola)
    - **P63.2 Suspensão traseira.** Q1 o que fica parado e o que se mexe quando a roda sobe, e em volta de quê? (o quadro fica; a balança gira em volta do eixo dela, e a roda faz um arco) Q2 onde o amortecedor está preso, e o que acontece com ele? (em cima no quadro, embaixo na balança; encurta) Q3 quem anda mais, a roda ou o amortecedor, e por quê? (a roda; está mais longe do eixo que o amortecedor) Q4 o que a mola faz e o que o óleo faz? (a mola comprime e empurra de volta; o óleo passa pelos furos do pistão e freia o movimento) Q5 depois da lomba, o que muda sem óleo? (continua pulando; com óleo, assenta)
    - **P63.3 Embreagem.** Q1 quais peças giram com o motor e quais com o câmbio? (cesta e discos de fricção com o motor; discos de aço, cubo e eixo com o câmbio) Q2 quem aperta os discos quando ninguém toca na manete? (as molas) Q3 o que a manete faz lá dentro? (a haste empurra a placa contra as molas, o platô recua e abre folga entre os discos) Q4 com a manete puxada e a moto parada, o que continua girando e o que para? (o lado do motor gira; o do câmbio para) Q5 ao soltar devagar, o que acontece antes de os dois lados girarem juntos? (escorregam: o motor mais rápido arrasta o câmbio até igualar)
    - **P63.4 Câmbio.** Q1 por onde a força entra, por onde sai e por quantos pares de engrenagens passa de cada vez? (entra pelo eixo de cima, sai pelo de baixo, um par) Q2 em neutro, o que acontece com o par cujos dentes estão encostados? (giram juntos, mas uma das engrenagens gira solta no eixo, que não leva força) Q3 o que se move para engatar uma marcha, e os dentes de fora se separam? (uma engrenagem vizinha desliza e as garras dela entram nas janelas da solta; os dentes não se separam) Q4 como o movimento do pedal chega à engrenagem? (pedal, haste, eixo da troca, tambor que gira, garfo que anda de lado) Q5 o que muda entre a 1ª e a 6ª no giro do eixo de saída? (na 1ª, pequena gira grande e sai mais devagar; na 6ª sai quase igual ou um pouco mais rápido)
    - **P63.5 Válvulas.** Q1 como o giro do virabrequim chega ao comando, e quem gira mais devagar? (pela corrente; o comando, a metade) Q2 o que o ressalto faz para abrir uma válvula? (levanta uma ponta do balancim, a outra desce e empurra a válvula) Q3 o que fecha a válvula? (a mola) Q4 em que movimentos do pistão abrem as de admissão e as de escape? (admissão com o pistão descendo; escape com ele subindo) Q5 onde fica a folga, e o que acontece quando ela some? (entre o parafuso do balancim e a haste, com a válvula fechada; a válvula não fecha toda)
    - **P63.6 Arrefecimento.** Q1 qual é a volta do líquido com o motor quente? (bomba, motor, termostato, radiador, bomba) Q2 com o motor frio, por onde ele passa, e o que barra o radiador? (pela derivação, de volta à bomba; a válvula do termostato fechada) Q3 o que faz a válvula abrir? (a cera da cápsula cresce com o calor e empurra; a válvula desce contra a mola) Q4 por onde o líquido entra e sai no rotor da bomba? (entra pelo centro, sai pela borda) Q5 quando a ventoinha gira, e para que serve? (com o líquido quente demais, moto parada; puxa ar pelo radiador)
    - **P63.7 Lubrificação.** Q1 quem gira a bomba de óleo? (o motor, por engrenagens) Q2 como os rotores movem o óleo? (o vão entre eles cresce de um lado e puxa, encolhe do outro e empurra) Q3 em que ordem o óleo passa pela tela, pela bomba e pelo filtro de papel? (tela, bomba, filtro) Q4 por onde ele atravessa o filtro? (de fora para dentro, sai limpo pelo meio) Q5 o que a válvula de alívio faz quando a pressão sobe demais? (o pistão recua contra a mola, abre o furo e parte do óleo volta à entrada da bomba)
    - **P63.8 Injeção.** Q1 onde o ar e a gasolina se encontram? (no tubo, depois da borboleta, no jato do injetor) Q2 o que acontece com a gasolina que a bomba manda a mais? (passa pelo regulador e volta ao tanque) Q3 o que abre e o que fecha o injetor? (a bobina ligada puxa a agulha; a mola fecha) Q4 o que o acelerador move diretamente? (o cabo gira a polia e a borboleta, que regula o ar; não a gasolina) Q5 quantos jatos há por ciclo de quatro tempos, e a válvula de admissão está aberta ou fechada quando o jato sai? (um a cada duas voltas; fechada)
- **P106 · Pares que se atravessam em "Peças por dentro" (01/01/2027; só verificação):** conta o par em que mais de 5 pontos da casca de uma peça, recuados 0,6 mm, caem dentro da outra (as malhas aliviadas desviam até 0,3 mm). O recuo e o número de pontos foram escolhidos ao escrever a conferência, antes de mudar qualquer peça. Passa se só se tocarem os pares de `lab/test/apoio/pares-por-dentro.ts`, cada um com classe e motivo, e se nenhum entrar mais de 1 mm além do que tinha ao ser classificado. Confere o desenho contra ele mesmo: não diz que o lugar de uma peça é o da moto. Laudo: `docs/lotes/pares-p106.md`.

## P68: a casca como a UG2 (regra escrita antes de medir, 27/12/2026)

Só verificação: a casca é nível A (forma aproximada), sem cota medida, e nada aqui valida modelo físico.

**Fotos.** Das 14 do giro da Bajaj, a 3, a 7, a 10 e a 13 ficam fora da modelagem (`dados/fotos-ug2.json`, uso "conferencia"). São da mesma sessão de fotos das outras dez: conferem ângulos novos, não são uma fonte independente. As duas fotos do dono são de outra câmera.

**Câmera.** Cada foto ganha uma câmera de perspectiva própria, ajustada pela silhueta. A mesma rotina, com os mesmos graus de liberdade, ajusta a casca antiga e a nova: o ajuste favorece as duas igualmente.

**Passa se:**
1. Silhueta: nas quatro fotos separadas, IoU médio ≥ 0,90, nenhuma abaixo de 0,87, e a nova melhor que a antiga nas quatro.
2. Juízes: três, sem contexto, veem a casca nova e a antiga sem saber qual é qual, em ordem trocada, junto da foto. Os três escolhem a nova como a mais parecida, e a nota de forma da nova tem média ≥ 3,5 de 5.
3. Versão: nenhum juiz aponta na nova o farol de lente única, o garfo convencional, o disco ondulado ou o painel de ponteiro; o protetor de motor está lá.
4. Cores: cada juiz liga as quatro cores do modelo às quatro fotos, sem erro.
5. Tela: `#MOTO` abre em 390 px e no computador, nos dois temas, sem erro de console; "só a moto" mostra a casca sólida; a comparação põe o modelo no ângulo da foto.

Reprovou: corrige-se o apontado e julga-se com três juízes novos. Vale a média da rodada, sem arredondar.
**Expectativa:** a frente passa com folga; o risco está na silhueta do 3/4 de trás e na nota de forma do farol.

## P69: acabamento da casca UG2 (regra escrita antes de modelar, 27/12/2026)

Só verificação, como a P68. Passa se:
1. Silhueta: nas quatro fotos separadas da P68, IoU médio ≥ 0,90, nenhuma abaixo de 0,87, e a média não cai mais de 0,01 em relação à P68 (0,918).
2. Juízes: três novos, sem contexto, com a instrução da 2ª rodada da P68, comparam às cegas a casca da P68 com a nova, em ordem trocada. Os três preferem a nova, e a nota de forma dela tem média acima de 3,5.
3. Pedidos do dono: cada juiz responde sim ou não, com foto real ao lado, a sete itens (farol de peça única, tampa do tanque, setas para fora, tampa lateral fechada, escapamento visível por baixo, esticador em disco com ranhuras, amortecedor). Cada item precisa de pelo menos dois sins em três.
4. Tela cheia: entra e sai em "Só a moto" e em "Peças por dentro", no computador e em 390 px, também onde o navegador não oferece tela cheia (iPhone), sem erro de console.
5. Raio X: silencioso, farol e painel novos com pelo menos 95 % das amostras dentro da caixa que a peça da casca ocupa.

Reprovou: corrige-se o apontado e julga-se com três juízes novos. Vale a média da rodada, sem arredondar.
**Expectativa:** o farol e o esticador passam; o risco é a nota geral ficar em 3,5 de novo, porque os juízes descontam pneu, espelhos e motor simplificados.

## P70: viga, motor, escape e quilha da casca UG2 (regra escrita antes de modelar, 28/12/2026)

Só verificação, como a P69. Referências novas: pranchas 20, 24, 25, 26 e 38 do catálogo UG2 e 74 fotos de 14 anúncios. Passa se:
1. Silhueta: nas quatro fotos separadas da P68, IoU médio ≥ 0,90, nenhuma abaixo de 0,87, e a média não cai mais de 0,01 em relação à P69 (0,921).
2. Juízes: **uma rodada só**, com três juízes novos, sem contexto, com a mesma instrução da P69, que comparam às cegas a casca da P69 com a nova, em ordem trocada. Os três preferem a nova, e a nota de forma dela tem média acima de 3,5.
3. Peças: cada juiz responde sim ou não, com foto real ou prancha ao lado, a sete itens (viga do quadro larga com cotovelo; tampas do motor; silencioso com a torre; quilha em lâmina contínua; tampa do tanque de lados retos; esticador com riscos em leque; espelhos). Cada item precisa de pelo menos dois sins em três.
4. Os sete pedidos do dono na P69 continuam de pé, conferidos por mim nas imagens (não é julgamento) e nos testes do raio X e da tela cheia.

As correções saem de comparação lado a lado com as dez fotos de modelagem e os anúncios, antes da rodada. As quatro fotos separadas só entram na medida e no julgamento. Reprovou: publica-se só se os três preferirem a nova, com a falha escrita, sem segunda rodada.
**Expectativa:** as peças passam; a nota geral deve ficar entre 3,5 e 3,8.

## P71: tanque, máscara, radiador, banco e rabeta da casca UG2 (regra escrita antes de modelar, 28/12/2026)

Só verificação, como a P70. Referências novas: 102 fotos de 21 anúncios (ChapaMotoParts e Mercado Livre; sete da ScamMotoParts saíram antes de modelar, porque o acessório cobria a peça), além das 14 da capa e das abas do tanque. Passa se:
1. Silhueta: nas quatro fotos separadas da P68, IoU médio ≥ 0,90, nenhuma abaixo de 0,87, e a média não cai mais de 0,01 em relação à P70 (0,918).
2. Juízes: **uma rodada só**, três juízes novos, sem contexto, com a mesma instrução da P70, comparando às cegas a casca publicada na P70 com a nova, em ordem trocada. Os três preferem a nova, e a nota de forma dela tem média acima de 3,5.
3. Peças: sim ou não, com foto real ao lado, em oito itens: capa do tanque com as abas; máscara com a bolha e a moldura do farol; grade e capas do radiador; bancos; rabeta com a lanterna; para-lama dianteiro; e as duas peças corrigidas na P70 sem julgamento, tampas do motor e espelhos. Cada item precisa de pelo menos dois sins em três.
4. Os pedidos do dono na P69 e os cinco itens aprovados na P70 continuam de pé, conferidos por mim nas imagens (não é julgamento) e nos testes do raio X e da tela cheia.

As correções saem das dez fotos de modelagem e dos anúncios, antes da rodada. As quatro fotos separadas só entram na medida e no julgamento. Reprovou: publica-se só se os três preferirem a nova, com a falha escrita, sem segunda rodada.
**Expectativa:** a grade do radiador e a rabeta passam; a máscara é o item de maior risco; a nota geral deve ficar entre 3,5 e 3,9.

## P72: seis correções da casca UG2 (regra escrita antes de modelar, 28/12/2026)

Só verificação. Os cortes são os da P71, sem afrouxar nenhum; a comparação é contra a casca publicada (P70). Passa se:
1. Silhueta: nas quatro fotos separadas da P68, IoU médio ≥ 0,90, nenhuma abaixo de 0,87, e a média não cai mais de 0,01 em relação à P70 (0,918).
2. Juízes: **uma rodada só**, três juízes novos, sem contexto, com a mesma instrução da P71, às cegas e em ordem trocada. Os três preferem a nova, e a nota de forma dela tem média acima de 3,5.
3. Peças: os mesmos oito itens da P71, com foto real ao lado e pelo menos dois sins em três em cada um. Os cinco que passaram são julgados de novo. "Uma parte sim, outra não" conta como não.
4. Todos os testes do site passam com a casca nova, `elet-unica.test.ts` inclusive, sem mudar o teste nem o limite dele. Os pedidos do dono na P69 continuam de pé, conferidos por mim nas imagens (não é julgamento).

As correções saem das dez fotos de modelagem e dos anúncios. As quatro fotos separadas só entram na medida e no julgamento. Ressalva: os defeitos corrigidos foram apontados pelos juízes da P71, que viram essas quatro fotos; elas não são mais uma prova independente como na primeira vez. Reprovou: publica-se só se os três preferirem a nova e os testes passarem, com a falha escrita, sem segunda rodada.
**Expectativa:** os três preferem a nova; a rabeta e a grade passam; a aba do tanque é o item de maior risco; nota entre 3,3 e 3,7, com chance real de não passar de 3,5.

## P73.1: costas do espelho da casca UG2 (regra escrita antes de modelar, 28/12/2026)

Só verificação. Muda apenas o espelho; a comparação é contra a casca publicada (P72). Passa se:
1. Peça: três juízes novos, sem contexto, veem as fotos do anúncio (frente, costas e costas de perto) ao lado do modelo (frente e costas) e respondem se a forma é a mesma, com pelo menos dois sins em três. "Uma parte sim, outra não" conta como não, como na P72.
2. Preferência: os mesmos três, às cegas e em ordem trocada, preferem as costas novas às da P72. **Uma rodada só.**
3. Silhueta: nas quatro fotos separadas da P68, com as câmeras da P72 paradas, o IoU médio não cai mais de 0,002 e nenhuma foto fica abaixo de 0,87.
4. Todos os testes do site passam com a casca nova, sem mudar teste nem limite, e o arquivo não cresce mais de 0,3 MB.

Ressalva: as três fotos do anúncio servem para modelar e para julgar; não há foto independente das costas. O julgamento diz se a peça foi copiada direito, não se previu algo. Reprovou no 1: publica-se só se passar no 2, no 3 e no 4, com a falha escrita e sem segunda rodada.
**Expectativa:** passa no 1 com dois ou três sins; o risco é a passagem do braço para a gola, que nenhuma foto mostra de lado.

## P73: para-lama, banco do garupa, aba, máscara e peso do arquivo (regra escrita antes de modelar, 28/12/2026)

Só verificação. A comparação é contra a casca publicada (P73.1). Passa se:
1. Peças: três juízes novos, sem contexto, numa **rodada só**, veem fotos reais e o modelo de cada uma das quatro peças e dizem se a forma é a mesma. Pelo menos dois sins em três em cada peça. "Uma parte sim, outra não" conta como não.
2. Preferência: os mesmos três, às cegas e em ordem trocada, comparam a peça nova com a da P73.1. Em cada peça, pelo menos dois dos três preferem a nova.
3. Silhueta: nas quatro fotos separadas da P68, câmeras da P72 paradas, IoU médio ≥ 0,90, nenhuma abaixo de 0,87, e a média não cai mais de 0,005 (P73.1: 0,9168).
4. Arquivo: a casca publicada fica em até 9,0 MB, e o alívio não muda a forma: mesmos triângulos e posições, conferidos por programa contra a saída sem alívio.
5. Todos os testes do site passam, sem mudar teste nem limite.
   *Emenda, antes de modelar e de qualquer resultado:* o arquivo aliviado guarda os vértices por acabamento, e o leitor `carenagem` de `lab/test/glb.ts` supõe vértices comuns a todos. Só essa leitura muda; nenhuma afirmação nem limite. O leitor novo tem de dar o mesmo mapa que o antigo com a casca da P73.1.

Decidido antes: peça que falhar no 2 volta à forma da P73.1 e fica escrita como reprovada; peça que passar no 2 e falhar no 1 é publicada com a falha escrita. O alívio do arquivo vai ao ar se passar no 4 e no 5, qualquer que seja o resultado das peças. Sem segunda rodada.
Ressalva: as fotos das peças soltas servem para modelar e para julgar; as quatro fotos separadas já foram vistas em rodadas anteriores.
**Expectativa:** o arquivo passa; para-lama e banco passam no 1 e no 2; a máscara é o maior risco no 1, porque o conjunto tem muitas facetas pequenas.

## P74: para-lama, queixo da máscara, bolha, aba e banco (regra escrita antes de modelar, 28/12/2026)

Só verificação. A comparação é contra a casca publicada (P73). Passa se:
1. Peças: três juízes novos, sem contexto, numa **rodada só**, com a mesma instrução da P73. Quatro itens: para-lama; banco do garupa; aba; máscara com o queixo e a bolha (agora com o topo da bolha visível). Pelo menos dois sins em três em cada um. "Uma parte sim, outra não" conta como não.
2. Preferência: os mesmos três, às cegas e em ordem trocada; em cada item, pelo menos dois dos três preferem a nova. Empate não conta como preferência.
3. Silhueta: nas quatro fotos separadas da P68, câmeras da P72 paradas, IoU médio ≥ 0,90, nenhuma abaixo de 0,87, e a média não cai mais de 0,005 (P73: 0,9174).
4. Arquivo em até 9,0 MB.
5. Todos os testes do site passam, sem mudar teste nem limite.

Decidido antes: peça que falhar no 2 volta à forma da P73 e fica escrita como reprovada; peça que passar no 2 e falhar no 1 é publicada com a falha escrita. Sem segunda rodada.
Ressalva: as fotos das peças soltas e as do giro de modelagem servem para modelar e para julgar; as quatro fotos separadas já foram vistas em rodadas anteriores. Dizer sim ou não varia de juiz para juiz: o para-lama foi de 2 em 3 (P72) a 1 em 3 (P73) com a peça nova preferida.
**Expectativa:** para-lama, banco e máscara são preferidos por todos; na forma, passam os quatro, com a aba como a preferência mais apertada, porque muda pouco.

## P75: régua no ângulo da foto e quatro peças da casca UG2 (regra escrita antes, 28/12/2026)

Só verificação. Duas etapas, nesta ordem.

**Etapa 1, a régua.** Prancha por peça com pares "foto | modelo" vistos pela mesma câmera: dois recortes do giro (câmeras da P72, paradas) e duas fotos da peça solta, com o modelo da peça sozinha. A câmera da foto solta é achada pela silhueta, com a mesma rotina para qualquer versão. Nota de 1 a 5, só pela forma: 5 = não se distingue; 4 = mesma forma, desvios pequenos; 3 = mesma peça, com um desvio evidente; 2 = vários desvios evidentes; 1 = outra peça. Notas inteiras. Itens: para-lama; banco do garupa; aba; bolha com as abas laterais e os ombros.
Teste da régua, antes de mexer em peça: três juízes sem contexto dão nota à P74 e a uma versão de controle, a P72, sem saber qual é qual, com a ordem trocada. A régua serve se (a) a média geral da P74 fica pelo menos 0,3 acima da P72, e (b) em pelo menos três dos quatro itens da P74 as três notas ficam a até 1 ponto umas das outras. Se não servir, isso fica escrito e as peças são julgadas só pela preferência.

**Etapa 2, as peças.** Comparação contra a P74. Passa se:
1. Nota: três juízes novos, numa **rodada só**, com a mesma instrução; em cada item, média ≥ 3,5 (a meta do projeto) e maior que a da P74 na mesma rodada.
2. Preferência às cegas, ordem trocada: em cada item, dois dos três preferem a nova. Empate não conta.
3. Silhueta: nas quatro fotos separadas, câmeras da P72, média ≥ 0,90, nenhuma < 0,87, e queda de até 0,005 (P74: 0,9183).
4. Arquivo em até 9,0 MB.
5. Todos os testes do site passam, sem mudar teste nem limite.

Decidido antes: item que falhar no 2 volta à forma da P74; item que passar no 2 e falhar no 1 vai ao ar com a falha escrita. Sem segunda rodada. As notas não se comparam com os sins da P72 à P74.
Ressalva: as fotos servem para modelar, para achar a câmera e para julgar.
**Expectativa:** a régua serve; a P74 fica perto de 2,7; as peças novas são preferidas, mas a média de 3,5 só sai no para-lama e no banco.

## P77: tensor da corrente do comando por dentro (regra escrita antes de modelar, 31/12/2026)

**Só verificação.** Nenhum dado publicado é previsto: as fotos e os manuais entram na montagem.
**Fontes:** seis fotos do JC101034 novo (Mercado Livre, vendedor Rota B), p. 5-13 do manual de serviço, nota de treinamento da FI ABS e a patente US4959041A, Fig. 5, 6 e 19 (mesmo tipo de mecanismo, de outro fabricante).
**Visto nas fotos:** flange em losango com dois furos, luva com fendas, fita de mola com a ponta enganchada na borda da fenda, placa com abas e furo de lados retos, haste com lados retos, ponta redonda com um furinho, fundo com fenda e rasgos em volta. **Suposto:** a rosca (diâmetro, passo), o número de voltas da fita, o parafuso por dentro.
**Escala:** furo de 6,6 mm para o parafuso M6 do catálogo; conferida pelo assento do anel O (10,15 x 1,5, 13,15 mm por fora).

Passa se:
1. três juízes às cegas, só com as imagens, explicam: o que empurra a haste, por que ela não gira, e por que a corrente não a empurra de volta;
2. nenhuma peça atravessa outra em 13 posições do curso (0 a 6 mm) nem ao separar, e o teste acusa uma colisão forçada;
3. forma por fora com média de 3,5 ou mais, contra as fotos; o interior não tem foto e não recebe nota de forma;
4. o sentido bate com os manuais: girar o parafuso no sentido horário, visto de fora, recolhe a haste;
5. toda medida sem fonte aparece como "suposto" na tela;
6. abre em 390 px e no computador, sem erro no console; os outros testes das válvulas continuam passando.

Uma correção é permitida depois da primeira rodada, com juízes novos. Vale a média da rodada, sem arredondar. O assento do tensor no cilindro muda para caber a peça na medida nova; as outras peças ficam idênticas.

## P79: tensor, garras, anel de trava, funil e a haste que não gira (regra escrita antes de modelar, 01/01/2027)

**Só verificação.** Nenhum dado publicado é previsto: as seis fotos do JC101034 entram na montagem e no julgamento, e não há foto independente.
**Lido nas fotos ampliadas, antes de modelar** (foto 1: 0,0984 mm por ponto na boca; foto 2: 0,0937, pelos furos a 40,2 mm; foto 3: 0,078 na boca, com a boca em 24,1 mm): garras de 2,2 a 2,8 mm de espessura; janelas de 8 mm, abas da placa de 7,4 mm; o anel de trava corre numa canaleta aberta para fora, rente à luva, com uma folga de uns 15° entre as pontas, a uns 48° da fenda, do lado do gancho da mola; a beirada das garras, na frente do anel, tem 1,2 mm; anel plano do fundo de 6,55 a 9,8 mm de raio. **Suposto:** a fundura da canaleta, o raio do miolo da luva atrás das garras, o raio da fita de mola e a fundura do funil.

Três juízes novos, sem contexto, numa rodada só. Mesma luz, mesma câmera e mesma cor para a forma da P77 e a nova; nomes neutros, ordem trocada entre juízes e entre vistas, e sem dizer qual é a nova. Três vistas: fundo (foto 2), boca (foto 3) e de lado (foto 1). Passa se:
1. vendo só a imagem do corte, os três respondem que a haste não gira porque os lados retos dela estão presos no furo de lados retos da placa;
2. forma: média da nova de 3,5 ou mais (1 a 5, três vistas, três juízes) e maior que a da P77 na mesma rodada; nas vistas do fundo e da boca, dois de três preferem a nova;
3. três perguntas de sim ou não sobre a nova, cada uma com dois sins de três: garras grossas como na foto; anel embutido, sem sobressair; fundo com anel plano largo e furo estreito como na foto;
4. nada atravessa nada no curso e ao separar (`tensor3d.test.ts`, com os erros forçados), e `tensor-ficha.test.ts` passa;
5. as outras peças do comando ficam idênticas, ponto a ponto;
6. a seta de giro, projetada na câmera da página, tem a largura da elipse de 0,4 ou mais da altura, dá mais de meia volta e aponta no anti-horário visto de fora. É conta, não aparência: a tela é conferida depois, por outro agente.

Sem rodada de correção. Se dois de três preferirem a P77 na maioria das vistas, as malhas dela voltam. Nos outros casos a nova fica, com o que falhou escrito. As imagens dos juízes saem do Blender, e não da tela do site. Vale a média sem arredondar.

## P109: tensor, vista da boca com a câmera da foto (regra escrita antes de modelar e de julgar, 01/01/2027)

**Só verificação.** Nenhum dado publicado é previsto: as seis fotos do JC101034 entram na montagem e no julgamento, e não há foto independente.
**Câmera:** em perspectiva, uma por foto, ajustada com a forma da P79 e só com ela (`ref/blender/perspectiva_pecas.py`; o `comparar_perspectiva.py` só serve para a roda). Sobreposição das silhuetas: boca (foto 3) 0,975, a 131 mm; fundo (foto 2) 0,979; de lado (foto 1) 0,940. Todas as formas são vistas pela mesma câmera, e ela não se reajusta depois.
**Lido nas fotos com a câmera, antes de modelar** (boca com 24,1 mm por fora): garras de 2,4 mm de espessura (a P79 usou 2,7, e o que fazia parecerem finas era a imagem sem perspectiva e a falta do sulco); sulco escuro entre o domo da placa e as garras, de 8,7 a 9,6 mm de raio; anel de trava com 0,7 mm de largura aparente; aba da placa com dois riscos finos; ponta redonda de 14,5 mm de diâmetro (fotos 1 e 3 juntas; o modelo tem 13,8); borda do flange em arco, de 1 a 1,5 mm de raio; setores claros do fundo de 3,3 a 4,6 mm de raio, com rasgos de 1,3 mm. **Suposto:** a fundura do sulco e dos riscos, a ponte entre o domo e as abas, e o tampão, que afina de 9,7 para 8,9 mm para caber no furo de 9,2.

Três juízes novos, sem contexto, numa rodada só. Mesma luz, mesma câmera e mesmas cores; nomes neutros, ordem trocada entre juízes e entre vistas, sem dizer qual é a nova nem quantas versões são antigas. Na boca entram três formas: P77, P79 e a nova. No fundo e de lado, a P79 e a nova. Passa se:
1. boca: dois de três escolhem a nova como a mais parecida com a foto, entre as três; e a média dela na boca é de 3,5 ou mais (1 a 5);
2. fundo e de lado: média da nova de 3,5 ou mais em cada vista, e dois de três não preferem a P79;
3. perguntas de sim ou não sobre a nova, cada uma com dois sins de três: o sulco entre a placa e as garras é escuro e fundo como na foto; a região do anel de trava está limpa, sem degraus que a foto não mostra; a borda do flange é arredondada como na foto; os setores claros e os rasgos do fundo têm a proporção da foto;
4. `tensor3d.test.ts` (com os erros forçados) e `tensor-ficha.test.ts` passam;
5. as outras peças do comando ficam idênticas, ponto a ponto. Podem mudar só o corpo, a placa, o anel de trava, a ponta e o tampão.

Sem rodada de correção. Se dois de três preferirem outra forma na boca, as malhas da P79 ficam no site e o motivo vai para a ficha. Se só outro item falhar, a nova fica, com a falha escrita no laudo e na ficha. Vale a média sem arredondar. As imagens saem do Blender, e não da tela do site.

## P89: unidade do ABS em 3D detalhado (regra escrita antes de pôr no site e de julgar, 31/12/2026)

**Só verificação.** Nenhum dado publicado é previsto: fotos, prancha e nota de treinamento entram na montagem. O modelo já estava em rascunho quando esta regra foi escrita; nenhuma nota tinha sido dada.
**Fontes:** seis fotos da unidade e quatro do suporte (ChapaMotoParts 00515363, 00531606 e 00531679), prancha 37 da UG2 e a nota de treinamento da FI USD, p. 126 e 127 (versão anterior, painel de antes do TFT), para as ligações e o lugar.
**Escala:** sem cota publicada; a cabeça do parafuso banjo, de 14 mm entre faces (chave da nota de treinamento). Segunda leitura pelo desenho da nota. Não é medida.
**Suposto:** altura e bolsos da guia das mangueiras, espessura da chapa, profundidade dos furos, inclinação da unidade na moto, caminho de cada mangueira entre as pontas. O miolo não é desenhado.

Passa se:
1. três juízes sem contexto dão média de 3,5 ou mais à forma (média das notas das pranchas da unidade e do suporte, foto | modelo, pela mesma câmera), sem arredondar;
2. nenhuma peça da unidade, do suporte ou da guia atravessa outra, montada e separando, e o teste acusa uma colisão forçada;
3. a unidade montada não atravessa o tanque interno da P92, a direção nem o radiador, e as quatro mangueiras não atravessam o tanque, a unidade nem umas às outras;
4. cada mangueira termina a menos de 2 mm da borda do olhal dela, na altura dele e apontada para o meio, na ligação que os manuais indicam (emenda de antes de conferir: o texto dizia "do meio do olhal", onde passa o parafuso);
5. a ficha abre com a peça nova, e as páginas dos dois freios e #MOTO abrem em tela larga e em 390 px sem erro no console.

Para a forma, as fotos julgadas são as mesmas que serviram para modelar; não há foto independente. Uma correção é permitida depois da primeira rodada, com juízes novos. Se não chegar a 3,5, publica assim mesmo, com a nota e o motivo na ficha.

## P99: debaixo do tanque, unidade do ABS, radiador e duto de ar (regra escrita antes de gerar o duto e de julgar, 01/01/2027)

**Só verificação.** Nenhum dado publicado é previsto: os desenhos da nota de treinamento e as fotos entram na montagem.
**Fontes:** nota de treinamento da FI USD (versão anterior, painel de antes do TFT), p. 37 e 47 do PDF (moto sem o tanque: radiador, unidade do ABS, duto e mangote na ordem em que ficam), p. 45 e 36 (moto inteira de lado, com escala pelos dois eixos das rodas) e p. 39 (vista de cima); vídeo "How to remove the Bajaj NS 200 fuel tank" (a mesma ordem numa moto de verdade); seis fotos da tampa com o duto (ChapaMotoParts 00515524).
**Comprimento do duto na foto:** câmera das seis fotos e lugar de onze anéis resolvidos juntos, com a escala da boca da caixa (160 × 175 mm): uns 347 mm no eixo, da parede da frente da tampa até a boca; anéis a uns 29 mm um do outro.
**Suposto:** o lugar do radiador por trás das capas (o desenho só mostra as capas), a altura por onde o duto passa, o caminho das mangueiras.

Passa se:
1. `abs.x`, `abs.altura` e os fatos do radiador ficam onde as fontes os põem, cada um com a fonte, e a mudança está escrita no fato;
2. `inj-vizinhos.test.ts` e `abs3d.test.ts` passam sem exceção, com o radiador e a ventoinha detalhados entre os vizinhos, e acusam uma colisão forçada;
3. o duto mede de 312 a 382 mm no eixo, fora da tampa (347 mm ± 10 %), e o teste confere isso na malha do caminho;
4. três juízes sem contexto dão média de 3,5 ou mais à forma da tampa com o duto (foto | modelo), sem arredondar, com a versão atual junto, em ordem trocada e sem dizer qual é a nova;
5. o sensor de temperatura e os cabos elétricos do modelo simples não atravessam a unidade nem a caixa de ar;
6. as páginas da injeção, dos dois freios, do arrefecimento e #MOTO abrem em tela larga e em 390 px sem erro no console.

Uma correção é permitida depois da primeira rodada, com juízes novos. Se a tampa não chegar a 3,5, publica assim mesmo, com a nota e o motivo na ficha. As fotos julgadas são as mesmas que serviram para modelar.

**Resultado (01/01/2027):** passam 1, 2, 3, 5 e 6; **o item 4 falhou**. Duto de 322 mm fora da tampa (93 % da foto). Notas da tampa com o duto: 1ª rodada 3,4, 3,5 e 3,3 (média 3,4); depois da correção permitida, com juízes novos, 3,4, 3,2 e 3,4 (média 3,3). A versão da P97, nas mesmas rodadas, teve 2,8, 2,9 e 2,8, e 2,8, 2,7 e 2,8; os seis preferiram a nova. O X da tampa e as nervuras, refeitos na correção, seguiram rasos para os juízes. Publicada assim, com o motivo na ficha.

## P92, grupo A: tampa central, moldura da rabeta, aba do painel e defletores do radiador (regra escrita antes de julgar, 01/01/2027)

**Só verificação.** Nenhum dado publicado é previsto: fotos e pranchas entram na montagem. A tampa central já estava em rascunho quando esta regra foi escrita; nenhuma nota tinha sido dada, e as outras quatro peças não tinham começado.
**Fontes:** anúncios da ChapaMotoParts, pranchas 41 a 43 e 55 da UG2 e as fotos do giro da Bajaj, com as câmeras de `dados/casca-ug2-cameras.json`.
**Escala:** sem cota publicada. Vem do encontro com a moto inteira nas fotos do giro ou de furo de parafuso conhecido; a ficha diz qual e com que erro possível.
**Suposto:** espessura das paredes, fundo dos relevos, o lado que nenhuma foto mostra.

Passa, peça por peça, se:
1. a forma bate com a prancha da UG2, e a ficha diz o que o anúncio não prova;
2. três juízes sem contexto dão média de 3,5 ou mais à forma (foto | modelo, pela mesma câmera, com o inventário da peça escrito por eles antes da nota), sem arredondar; nota de peça pequena ou escura não muda o corte;
3. a malha é fechada, sem facetas (`facetas.test.ts`), e a ficha abre com ela;
4. a peça que aparece por fora entra na moto inteira sem esticar, no lugar achado pelas fotos do giro; o que só imitava partes dela sai; a silhueta média das fotos do giro não cai mais de 0,001; a casca fica até 9,5 MB;
5. os defletores não atravessam o radiador nem as tampas dele.

Uma correção é permitida por peça, com juízes novos. Se não chegar a 3,5, publica assim mesmo, com a nota e o motivo na ficha. As fotos julgadas são as mesmas que serviram para modelar; onde sobrar foto que não serviu, a silhueta dela é dita à parte.

**Resultado (01/01/2027):** só os defletores passam em tudo; nas outras três o item 2 falhou, e elas entram com a nota e o motivo na ficha. Notas da primeira rodada e da segunda, com juízes novos, depois da única correção:

| Peça | 1ª rodada | 2ª rodada | Média | Meta 3,5 |
|---|---|---|---|---|
| Tampa central do tanque (JL171048) | 3; 3,5; 3 | 3,5; 3,5; 3 | 3,33 | não |
| Moldura interna da rabeta (JL181214) | 2,5; 3; 3 | 3; 3; 3 | 3,0 | não |
| Aba do painel (JL181712) | 2,5; 2,5; 2,5 | 3 (o juiz escreveu 2,8); 2,5; 2,5 | 2,67 | não |
| Defletores do radiador (56JL244X e 56JL254X) | 3,5; 3,5; 3 | 4; 3,5; 3,5 | 3,67 | **sim** |

Os itens 1, 3, 4 e 5 passam nas quatro. A moldura fica escondida e não entra na moto inteira. Silhueta média das 14 fotos do giro: 0,90986 antes, 0,90981 depois; casca com 3,66 MB. Fotos que não serviram para modelar: só nos defletores sobraram (00515552-3 e -5; nelas só a câmera foi resolvida, pelos furos, pela fenda e, numa delas, pela dobra), com IoU de 0,90 nas duas, contra 0,87 a 0,95 nas usadas. Os defletores cruzavam a parede que a casca dava às tampas do radiador, funda demais; ela foi afinada onde as orelhas passam por trás.
**Lado dos defletores:** a peça que a prancha 55 chama de LH, com LH gravado no verso, vai no lado direito da moto, e a RH no esquerdo. As pranchas 40 e 55, a gravação e as fotos do giro concordam.

## P94: capa do tanque, terceira rodada (regra escrita antes de julgar, 01/01/2027)

**Só verificação.** Nenhum dado publicado é previsto: as fotos julgadas são as que serviram para modelar. A versão nova já estava pronta quando esta regra foi escrita; nenhuma nota dela tinha sido dada.
**Fontes:** os dois anúncios da ChapaMotoParts da P92, mais duas fotos de capas da mesma forma vistas de cima (só para os vincos e a frente), e as fotos do giro. A escala continua a do furo da boca.
**Suposto:** espessura, fundo do assento dos parafusos da frente, do encaixe da peça preta e da concha do guidão, níveis da peça preta, raio das quinas e tudo o que é moldado por dentro.

Passa se:
1. dois juízes novos, sem contexto, dão média de 3,5 ou mais à forma, sem arredondar: foto | modelo pela mesma câmera, em seis vistas, com a versão antiga junto, sem dizer qual é qual e com a ordem trocada de um juiz para o outro;
2. o furo, a origem e a escala não mudam;
3. a folga com o tanque interno fica igual ou melhor em cada parte, medida pelo mesmo programa nas duas versões, e cada contato que sobrar é explicado (contato de montagem ou erro de forma);
4. a silhueta nas fotos soltas não cai mais de 0,005 na média, e a das 14 fotos do giro não cai (0,910 antes);
5. a malha é fechada, sem facetas, e a casca da moto inteira fica até 9,5 MB, sem par novo de peças que se atravessam que não esteja explicado.

Uma correção é permitida, com juízes novos. Abaixo de 3,5, publica com a nota e o motivo na ficha.

**Resultado (01/01/2027):** os cinco itens passam, no limite no primeiro. A versão nova teve 3,5 dos quatro juízes; a antiga, 3,0 dos quatro.

| Rodada | Juiz | X | Y | Nova | Antiga |
|---|---|---|---|---|---|
| 1ª | A | antiga | nova | 3,5 | 3,0 |
| 1ª | B | nova | antiga | 3,5 | 3,0 |
| 2ª, depois da correção | C | antiga | nova | **3,5** | 3,0 |
| 2ª, depois da correção | D | nova | antiga | **3,5** | 3,0 |

A correção única refez o que os dois primeiros juízes acharam pior que antes: assento dos parafusos mole, furo oval e lábio que escondia a peça preta. O juiz D ainda prefere os assentos e o encaixe da peça preta da versão antiga; o C empata os assentos e prefere a peça preta nova. Folga, silhueta, encontros e o que ainda difere: `docs/lotes/conferencia-p94.md`.

## P53: embreagem com as cotas publicadas dos discos (regra escrita antes de mudar o desenho e de julgar, 01/01/2027)

**Só verificação.** Nenhum dado publicado é previsto: as cotas e as fotos entram na montagem.
**O que já estava feito:** a P92 passou a faixa de atrito de 48 para 45,5 mm e refez o cubo e os discos de aço com 30 dentes.
**Cotas publicadas** (anúncio Newfren F1453R, KTM 200 Duke, lido na P37; não foi possível reabri-lo agora): cinco discos de fricção de 110 × 91 mm, um de 109,5 × 100 mm e cinco de aço de 110 mm. Em raio: 55 e 45,5; 54,75 e 50; 55. O sexto disco tem 3,7 mm no anúncio, mas fica com os 3,0 mm do manual: com 3,7 o pacote daria 26,7 mm, fora dos 25,4 a 26,4 mm da tabela de serviço.
**Dentes do aço, duas fontes que discordam:** a pendência fala em 42,75 a 45,25 mm de raio, da peça da KTM; a foto da prancha 17 da UG2 deu 40,9 a 43,7 na P92. Medição nova, com outro programa: o raio médio do furo dá 0,769 do externo em quatro discos (0,761 a 0,778); discos sintéticos na mesma elipse e com o mesmo borrão dão 0,768 com 40,9/43,7 e 0,796 com 42,75/45,25. Nos discos de fricção, de cota conhecida, o programa lê 0,01 a menos. **Vale a foto da UG2** (ordem das fontes do dono), e o cubo continua com 43,4 mm.

Passa se:
1. um teste compara o desenho com as cotas: faixa de atrito igual aos dois fatos da E013, aço com 55 mm, sexto disco com 54,75 e 50 mm; nenhum fato muda e a E013 dá os mesmos números;
2. os dentes do cubo passam por dentro da faixa de atrito e entram nos do aço sem encostar;
3. nenhuma peça atravessa outra com a manete solta, no meio, puxada e ao separar, agora sem a exceção que o teste tinha para o sexto disco; as malhas do Blender de discos, anéis e placa cabem no modelo simples, como já se exigia do cubo e do platô; e o teste acusa uma colisão forçada;
4. a tampa continua a mais externa em #MOTO, com o mesmo espaço entre as peças (`moto-separar.test.ts`, sem mudar o teste);
5. três juízes sem contexto dão média de 3,5 ou mais à forma de cada peça mudada (disco de fricção, disco de aço, anéis, cubo), contra a foto da prancha 17, com a versão anterior junto, em ordem trocada e sem dizer qual é a nova. O platô recebe nota, mas não muda de forma.

Uma correção é permitida depois da primeira rodada, com juízes novos. Vale a média da rodada, sem arredondar e sem escolher juiz. Peça abaixo de 3,5 fica publicada com a nota e o motivo na ficha: a única foto tem uns 85 px por peça e é a mesma que serviu para modelar.

**Resultado (01/01/2027):** os cinco itens passam, com uma correção. Primeira rodada: fricção 4, 4 e 4,5 (média 4,17); aço 4, 4 e 3,5 (3,83); anéis 3,5, 3,5 e 3,5; cubo 3, 3 e 3, não passou. Nos anéis os três preferiram a versão antiga, mais larga: a largura foi medida na foto (4,2 mm, ±1) e corrigida. No cubo saíram os rebaixos dos braços, que eram supostos. Segunda rodada, com juízes novos: cubo 3,5, 3,5 e 3,5 (versão antiga: 3, 3 e 3); anéis 4,5, 4,5 e 4,5 (antiga: 4, 4 e 4). O platô, que não mudou, teve 2, 2 e 2 pela face das torres e 3, 2,5 e 3 pela face do motor: fica abaixo da meta. A foto do cubo não serviu para conferir o raio nem o número dos dentes dele.

## P110: platô da embreagem em 3D (regra escrita antes de mudar a forma e de julgar, 01/01/2027)

**Só verificação.** Nenhum dado publicado é previsto. A foto da peça entra na montagem e no julgamento.
**Referências:** (a) a foto da prancha 17 da UG2, item 5, a única da peça `YJP88014`; a loja 99rpm a repete um pouco mais nítida e confirma o código, mas é a mesma foto; (b) fotos de peças da mesma família e do mesmo fabricante (F.C.C.), que **não** são da NS200: cubo da Pulsar N250 (`YJR05011`) e conjunto da Dominar 400. Servem só para entender a construção; nenhuma cota sai delas.

**Qual face a foto mostra** (hipótese a testar com um desenho em cena, com mesa, luz e a cesta vizinha para acertar a luz): a do motor, com o platô de pé sobre as torres. Conta feita antes: a sombra está uns 16 mm para o lado, e com a luz que a cesta indica a aba estaria a 25 mm ou mais da mesa; deitado sobre a face do motor, estaria a 5 mm e quase não faria sombra. A hipótese cai se o desenho deitado sobre a face do motor der sombra parecida com a da foto.

Passa se:
1. o teste da face, acima, separar as duas posições;
2. nenhuma peça atravessar outra com a manete solta, no meio e puxada, e ao separar (`embreagem3d.test.ts` e `embreagem-nova.test.ts`), sem exceção nova; a malha do Blender couber no modelo simples com 0,15 mm;
3. a tampa continuar a mais externa em #MOTO (`moto-separar.test.ts`, sem mudar o teste);
4. nenhum fato mudar e nenhuma conta de experimento mudar;
5. três juízes sem contexto derem média de 3,5 ou mais à **face do motor**, contra a foto (a), com a versão anterior junto, em ordem trocada e sem dizer qual é a nova.

A **face das torres** não aparece em foto nenhuma desta peça. Os mesmos juízes dão a ela uma nota de plausibilidade contra as peças da família (b), informada à parte e rotulada assim: não conta como semelhança com a peça.
Uma correção é permitida depois da primeira rodada, com juízes novos. Vale a média da rodada, sem arredondar e sem escolher juiz. Abaixo de 3,5, a peça fica publicada com a nota e o motivo na ficha.

**Resultado (01/01/2027):** os cinco itens passam, com uma correção, e o quinto no limite. Face: de pé sobre as torres, a aba fica a 41 mm da mesa e a sombra sai 25 mm para o lado; deitada, 5 e 3 mm; na foto são uns 16 mm. Os seis juízes, sem saber da hipótese, disseram face do motor (75 a 85 % de certeza). Primeira rodada da forma nova: 3,5, 3,5 e 3 (média 3,33), não passou. Segunda, com juízes novos: 3,5, 3,5 e 3,5; a forma anterior teve 2 dos seis. Face das torres, só plausibilidade: 3, 2,5 e 3 (2,83), igual à anterior. Laudo em `docs/lotes/conferencia-p110.md`.

## P101: admissão inclinada (regra escrita antes de mudar o desenho e de julgar, 01/01/2027)

**Só verificação.** Nenhum dado publicado é previsto: as figuras entram na montagem.
**Ângulo medido, a frente para baixo** (nota de treinamento da FI USD, versão anterior, com o painel de antes do TFT; a UG2 não traz figura da admissão com escala):
- p. 39, de cima: a boca do corpo de borboleta aparece como elipse de 93 × 192 pixels, 29° (27 a 31), se a câmera estiver na vertical;
- p. 37 e 47: o duto corre quase na horizontal, e nas fotos da tampa (ChapaMotoParts 00515524) ele sobe uns 27° em relação a ela;
- p. 45, de lado, com a escala dos eixos das rodas: o fundo da caixa, que na peça tem 33,5°, aparece quase na horizontal, 33° (29 a 37); e a parede de trás da tampa dá 32 a 34°.

Fica **30°, com faixa de 26 a 34°**.
**O que o desenho usa: 26°**, a ponta de baixo da faixa, com a borboleta a 712 mm do contato traseiro e 611 mm do chão (a figura da p. 45 dá 714 e 590, ± 20). Com 30° a boca da admissão só encontra o cabeçote se o motor baixar.
**Lugar do motor, medido na mesma p. 45 e na p. 89 impressa do manual de serviço:** virabrequim a 776 e 360 mm, contra 772,6 e 396,3 no 3D (uns 36 mm alto), cilindro uns 9° à frente, contra 20°, e o triângulo virabrequim, entrada e saída do câmbio girado de 30 a 50°. **Não entra aqui:** todas as páginas do motor nascem desse lugar. Vira pendência própria.
**Duto:** com o motor e o tanque onde estão, ele sobe de 14 a 22° em relação à tampa, e não 27°, para passar por baixo da bomba, da unidade do ABS e das mangueiras dela.

Passa se:
1. o fato `injecao.admissao_inclinacao` traz a fonte, a faixa e a diferença entre o medido e o usado;
2. o corpo de borboleta, o injetor, a caixa e o duto giram juntos, e a saída do corpo encontra a boca do cabeçote detalhado: eixos a menos de 6 mm e vão de até 10 mm, coberto pela luva;
3. o duto corre num plano só, sem subir e descer, e mede de 312 a 382 mm no eixo, fora da tampa (347 mm ± 10 %);
4. `inj-vizinhos.test.ts`, `inj-sistema.test.ts` e `abs3d.test.ts` passam sem exceção nova, e os dois pares que esperavam a P101 saem de `pares-por-dentro.ts`;
5. o cabeçote simples e o sensor de temperatura da página da injeção ficam a menos de 15 mm do lugar do detalhado (eram 60 a 70);
6. nas vistas das seis perguntas, dos cortes e do "Separar", as peças nomeadas ficam dentro do quadro, em tela larga e em 390 pixels, pela conta da câmera;
7. nenhuma conta de experimento muda;
8. três juízes sem contexto dão média de 3,5 ou mais à tampa com o duto (foto | modelo), sem arredondar, com a versão da P99 junto, em ordem trocada e sem dizer qual é a nova.

Uma correção é permitida depois da primeira rodada, com juízes novos. Abaixo de 3,5, publica assim mesmo, com a nota e o motivo na ficha. As fotos julgadas são as mesmas que serviram para modelar.

**Resultado (01/01/2027):** os itens 1 a 7 passam; **o 8 não passou**. Duto com 317 mm, a 17° da tampa. Primeira rodada: 3,0, 2,6 e 2,7 (média 2,77; a forma da P99, 2,13). Segunda, depois da correção e com juízes novos: 2,8, 3,2 e 2,9 (média 2,97; a da P99, 2,27). Os seis acham a nova mais parecida. Publicada assim, com o motivo na ficha: a tampa é rasa e o duto sobe pouco porque o tanque e o motor do 3D não deixam espaço, e o cotovelo ficou fechado demais. Laudo em `docs/lotes/conferencia-p101.md`.

## P116: lugar do motor no 3D (regra escrita antes de mover qualquer peça e de julgar, 01/01/2027)

**Só verificação.** As figuras entram na montagem; nenhum dado publicado é previsto.
**Medida** (`ref/blender/medir_motor.py`; tabela, faixas e lista do que depende do lugar em `docs/lotes/lugar-motor-p116.md`): virabrequim em 760 ± 12 mm à frente do contato traseiro e 376 ± 10 mm do chão; cilindro 10 ± 2° para a frente; eixo de entrada do câmbio em 678 ± 9 e 387 ± 7. Fontes: duas fotos do giro da UG2, duas fotos do dono, a foto do motor de 2025 no quadro e, da versão anterior, o desenho de lado da nota de treinamento e a carcaça do manual de serviço. No 3D: 772,6 e 396,3, e 20,05°.
**Regra de decidir:** só se move se as figuras concordarem dentro da faixa. Concordam.
**O que muda:** virabrequim em 772 e 377, cilindro a 10°. O eixo de entrada fica, e o triângulo do câmbio fica de fora (distância entre os eixos fraca, de 36 a 59 mm; e o ângulo da corrente entra em experimento).

Passa se:
1. o lugar tem fonte e faixa em `dados/fatos.json`, e sai de um ponto só do código (`refTrem`);
2. nenhuma malha de página fica solta: cada malha presa ao motor anda com a forma simples dela, ou o motivo está escrito;
3. a lista de `pares-por-dentro.ts` tem 104 pares ou menos, 12 ou menos como erro, e nenhum par novo de erro sem motivo medido;
4. a distância do pinhão à coroa continua 643,8 mm, a da corrente de 108 elos;
5. nenhuma conta de experimento muda, e `ref/casos` não muda;
6. a saída do corpo de borboleta encontra a boca do cabeçote: vão de 0 a 10 mm e menos de 6 mm de lado;
7. nas vistas de cada página de sistema, as peças nomeadas ficam dentro do quadro, em tela larga e em 390 pixels, pela conta da câmera;
8. testes, tipos, build e `unittest` passam.

**Tampa do filtro com o duto** (só depois de o motor estar no lugar): três juízes sem contexto dão nota de 1 a 5 a pares foto | modelo, com a versão de antes junto (2,97 na P101), em ordem trocada e sem dizer qual é a nova. Passa com média de 3,5 ou mais, sem arredondar. Uma correção é permitida, com três juízes novos. Abaixo disso, publica assim mesmo, com a nota e o motivo na ficha. As fotos julgadas são as mesmas que serviram para modelar.

**Resultado (01/01/2027):** os oito itens passam, pelas contas, pelos testes e por imagens do Blender; nenhuma tela foi aberta. No item 7, três nomes que já saíam do quadro antes da P116 continuam assim (lista no laudo). Virabrequim em 772 e 377 mm, cilindro a 10°. Pares: 101 (eram 104), 12 como erro, os mesmos de antes. **Tampa com o duto:** na primeira rodada, 3,4, 3,5 e 3,5 (média 3,47, não passou); depois da correção permitida, com três juízes novos, 3,5, 3,5 e 3,6 (**média 3,53, passa**, no limite). A forma da P101 teve 2,73 nas duas rodadas. Os seis acham a nova mais parecida. Laudo em `docs/lotes/conferencia-p116.md`.

## P127: aula "Quadro e direção" (fontes e regra escritas antes de desenhar e de julgar, 01/01/2027)

**Só verificação.** Nenhum dado publicado é previsto. A aula explica; não mede nem calcula rigidez.

**O que vai para a tela, e de onde vem**

| O quê | Fonte e versão |
|---|---|
| O quadro é perimetral (*Perimeter Frame*) | UG2: "Tipo Perimetral" (`MU Pulsar 200 NS FI ABS UG2 2025.pdf`, PDF p. 11). FI ABS: PDF p. 22, 24 e 28. Carburada: PDF p. 18, a única que diz "pressed steel" (aço estampado) |
| Forma das vigas | prancha 27 do catálogo de antes da UG2 (`manuais/img/pecas/p27-chassi.jpg`) e fotos do quadro com o motor. O desenho é próprio e simplificado; larguras e alturas das vigas são supostas |
| "3 vezes mais rigidez lateral" que a Pulsar 220, bom manejo em alta velocidade e giros precisos | **frase da Bajaj**, FI ABS, PDF p. 24 (o manual de oficina da primeira 200 NS, PDF p. 38, diz o mesmo). Não é medida nossa |
| Resistência estrutural superior | frase da Bajaj, FI ABS, PDF p. 26 |
| Melhor distribuição de peso | frase da Bajaj, carburada (`Training note 200NS.pdf`, PDF p. 4): mérito do conjunto |
| A Pulsar 200 antiga tinha berço duplo | manual de oficina da primeira 200 NS, PDF p. 34 |
| Caminho direto, torção, largura nos joelhos, acesso ao motor, berço e treliça | **explicação geral**: nenhuma fonte aberta nesta execução (busca na web desligada e `curl` negado). Vai rotulada |
| Cáster 26° e trail 85 mm | **carburada**, PDF p. 18 (garfo convencional). Nem a UG2 nem a FI ABS publicam |
| Trail com o guidão virado | `lab/src/modelos/direcao.ts` (E009) |
| Por que ela se equilibra | modelo de Whipple, de Meijaard e outros (2007), já no E008, com os parâmetros estimados da NS200. Tirar o trail ou o giro das rodas é conta nossa sobre esse modelo |
| Guidão puxa para um lado, pesado ou vibrando: causas | manual de serviço da carburada, PDF p. 410 |
| Folga da direção | carburada, 2-41 e 2-42 (PDF p. 61 e 62) |

**Conta do equilíbrio, feita antes de desenhar:** completa, a moto se endireita sozinha de 24 a 42 km/h; sem o trail, só de 18 a 21 km/h; sem o giro das rodas, em nenhuma velocidade até 160 km/h. Roda fina, sem pneu e com piloto parado: vale a comparação, não o número.

Passa se:
1. três juízes sem contexto, só com o texto da aula e as imagens do desenho, acertam as sete perguntas abaixo;
2. o esterço, o trail e os sentidos do desenho saem da conta de `lab/src/modelos/direcao.ts`, e as matrizes do equilíbrio, de `whipple.ts`, com diferença menor que 1e-6 (teste);
3. ao cair para um lado, a roda da frente vira para esse lado, no desenho e na conta (teste);
4. a Aula 16 e a 17 dão o mesmo cáster e o mesmo trail (teste), e um juiz sem contexto não acha contradição de geometria entre as duas;
5. cada número da tela tem fonte e versão; frase da Bajaj aparece como frase da Bajaj; explicação geral aparece como geral;
6. nenhum número de rigidez aparece como nosso, e a tela diz que a torção é exagerada e igual nos três quadros;
7. todo nome fica dentro do desenho, e nenhum tem menos de 10 pixels num celular de 390 (pela conta da escala);
8. a aula leva a #F5-DIRECAO, E001, E008, E009, E010, manutenção e glossário, e cada um traz de volta (`assuntos.test.ts`);
9. testes, tipos, build e `unittest` passam.

**As sete perguntas, com o gabarito**
- Q1. O que o quadro segura? *Liga a caixa de direção (garfo e roda da frente) ao pivô da balança (roda de trás), e nele se prendem motor, amortecedor, tanque e banco.*
- Q2. Como se chama o tipo do quadro, nos dois idiomas, e por quê? *Perimetral, Perimeter Frame: duas vigas saem da caixa de direção, passam pelos lados do motor e chegam ao pivô, em volta dele.*
- Q3. Duas vantagens e um custo; o que é frase da Bajaj? *Caminho direto, resiste à torção, motor entre as vigas; custa largura nos joelhos e acesso ao motor. Da Bajaj: 3 vezes mais rigidez lateral que a Pulsar 220.*
- Q4. Por onde a força passa ao frear? *Do chão ao pneu, roda, garfo, caixa de direção e vigas, até a massa da moto e de quem pilota.*
- Q5. O que é o trail, o que acontece com ele ao virar o guidão, e de que versão são os números? *Distância no chão entre a linha do eixo de direção e o toque do pneu; diminui; da carburada.*
- Q6. Por que a moto se equilibra andando? É uma causa só? *Não: trail, giro das rodas e quem pilota levam a roda para o lado da queda.*
- Q7. Como se percebe folga na direção e quadro torto? *Folga: batida ou jogo ao frear, e ao empurrar e puxar o garfo. Torto: puxa para um lado, rodas fora de linha; mas há outras causas.*

Uma correção é permitida, com juízes novos. Nenhuma tela é aberta em navegador: as imagens vêm do mesmo código do desenho, convertido fora do navegador. A conferência nas telas vem depois.

**Resultado (01/01/2027):** seis juízes em duas rodadas, todos com as sete respostas certas. Notas de texto e desenho: 3,5/3, 3,5/3 e 4/3 na primeira; 3,5/3,5, 3,5/3,5 e 4/3 na segunda, depois da correção permitida. Dois juízes compararam com a Aula 16 e não acharam contradição de geometria. Os itens 1 a 5 e 9 passam. O item 6 passa em parte: nenhum número de rigidez é nosso e a torção aparece como exagerada, mas só o perimetral é torcido; a tela diz isso no lugar de "igual nos três". Os itens 7 e 8 passam nos testes e faltam nas telas. A última leva de acertos (sentido do empurrão no chão, um nome cortado, legendas e termos) **não foi vista por juiz**. Laudo em `docs/lotes/conferencia-p127.md`.

## P126: direção por dentro, em 3D (fontes e regra escritas antes de modelar e de julgar, 01/01/2027)

**Só verificação.** Nenhum dado publicado é previsto: as fotos e os manuais entram na montagem.

**O que a UG2 tem, e de onde veio cada coisa**

| O quê | Achado | Versão e fonte |
|---|---|---|
| Tipo dos rolamentos | **esferas em gaiola**, uma gaiola em cima e outra embaixo, cada uma entre duas pistas | UG2: prancha 25, itens 17 (`DK181050`, "cage bearing steering top") e 18 (`DK181051`, "bottom"), com as esferas desenhadas. O manual de serviço da carburada diz o mesmo ("ball bearings in the cages", 2-42) e traz a foto (14-8) |
| Códigos | jogo de pistas com graxa `36DK0159`; porca `DK181075`; capa `DK181076`; mesa de baixo com a coluna `JF121093`; mesa de cima `JF151067` (pintada, `56JF33Y9`) | UG2: pranchas 25, 39 (item 16) e 55 (item 3); o número `JF151067` aparece fundido na foto da peça |
| Parafuso de cima | flangeado, sextavado | UG2: foto do anúncio de 2025-2026. **Código não achado** na UG2; o `JL151036` é da carburada |
| Batentes | dois chifres na parte de trás da mesa de baixo, com a face usinada, um de cada lado da coluna | UG2: fotos da peça. A parte do quadro em que eles encostam e **o ângulo não foram achados** |
| Ângulo do batente | 36°, calculado pelo raio mínimo de giro de 2,5 m (E009) | raio: manuais da FI ABS de antes do TFT e da carburada; o da UG2 não traz. Continua **calibrado, não medido** |
| Trava | pela chave, com o guidão virado. Manual da Dominar BR e nota da FI ABS: **só para a esquerda**. Manual da UG2 da Colômbia (p. 16): "derecho o izquierdo" | os dois ficam escritos; na página vale o da Dominar BR. O pino da trava e onde ele entra **não foram achados** |
| Aperto | porca de ajuste 0,5 a 0,6 kgf·m (4,9 a 5,9 N·m); parafuso de cima 4,5 a 5,0 kgf·m (44 a 49 N·m) | FI ABS com garfo invertido, antes do TFT (nota de treinamento, PDF p. 101 e 102). A UG2 não traz |
| Procedimento da folga | o do manual de serviço da carburada (2-41 e 2-42) | nem a UG2 nem a FI ABS trazem; rotulado |
| Graxa e prazo | UG2: limpar e engraxar a cada revisão a partir da 2ª, graxa Limaplex; Dominar BR: 10.000, 20.000 e 30.000 km, Shell Gadus S3 V220C2 | os dois manuais |
| Cáster e trail | 26° e 85 mm | **carburada** (garfo convencional). Nem a UG2 nem a FI ABS publicam. Nas fotos da UG2: tubos a 25° ± 1,5°, e trail de uns 88 mm (78 a 98). Não contradizem; não confirmam ao milímetro |
| Diâmetro, número de esferas, medida das pistas, folga em milímetro, esforço para girar | **não achados** | o desenho é suposto, e a tela diz |

Passa se:
1. três juízes sem contexto, só pelas telas sem o texto que responde, acertam as cinco perguntas abaixo;
2. nada se atravessa de batente a batente (passos de 3°) nem ao separar (no meio do caminho também), e o teste acusa uma colisão forçada;
3. no batente, o chifre encosta na peça do quadro (menos de 0,5 mm) no ângulo do E009, dos dois lados;
4. o esterço e o trail da tela saem de `lab/src/modelos/direcao.ts`, sem conta nova; roda e guidão viram juntos, para o mesmo lado, em volta do eixo inclinado (teste);
5. a explosão corre pelo eixo da direção, com espaço igual entre vizinhas, e a mais externa por último na ponta;
6. três juízes às cegas dão média de 3,5 ou mais à forma das peças contra as fotos (mesa de baixo com a coluna, mesa de cima, porca, capa, parafuso e pista). Não há versão anterior detalhada: a forma simples de antes entra junto, em ordem trocada e sem dizer qual é qual;
7. todo nome fica dentro do quadro da vista dele, em tela larga e em 390 pixels, pela conta da câmera;
8. o que é suposto aparece como suposto na tela; folga e aperto são ilustração, com o exagero dito;
9. testes, tipos, build e `unittest` passam; GLB da moto inteira em até 6 MB e 640 mil triângulos.

**As cinco perguntas, com o gabarito**
- Q1. O que gira e o que fica parado quando o guidão vira? *Giram guidão, as duas mesas, a coluna, os tubos e a roda; o tubo do quadro fica parado.*
- Q2. Para que servem os rolamentos, e por que são dois, um longe do outro? *As esferas deixam a coluna girar no tubo do quadro sem raspar; um em cima e outro embaixo impedem que ela balance.*
- Q3. Como se percebe a folga? *A coluna bate dentro do tubo: o garfo se mexe para a frente e para trás, com um toque, ao frear ou ao empurrar e puxar.*
- Q4. Como se percebe o aperto demais? *O guidão prende: não vai sozinho até o batente.*
- Q5. O que limita o giro, e o que acontece com a distância desenhada no chão quando a roda vira? *O ressalto da mesa de baixo encosta no quadro; a distância (trail) diminui.*

Uma correção é permitida em cada julgamento, com juízes novos. Vale a média da rodada, sem arredondar e sem escolher juiz. Abaixo da margem, publica com a nota e o motivo na ficha. As telas dos juízes são feitas no Blender com a cena e a câmera do código do site, porque esta execução não abre navegador: a conferência nas telas de verdade vem depois. As fotos julgadas são as mesmas que serviram para modelar.

**Resultado (01/01/2027):** os nove itens passam por testes, contas e imagens do Blender; nenhuma tela foi aberta. **Forma:** média de 3,75 nos três juízes, na primeira rodada (a forma simples teve 1,1, 1,3 e 1,1); a pista, sozinha, teve 3,33. **Entendimento:** na primeira rodada, a Q2 não passou: os três disseram que as telas não mostravam por que os rolamentos são dois. A correção permitida tira o de baixo no fim do passo 2, e a coluna tomba até o tubo. Com três juízes novos, as cinco respostas batem com o gabarito. Os três disseram que o "gira leve, sem raspar" da Q2 foi em parte deduzido do desenho, porque nenhuma legenda o escreve. Depois dessa rodada houve acertos que nenhum juiz viu (lista no laudo). Laudo em `docs/lotes/conferencia-p126.md`.

## P114: copos das molas no cubo e altura das torres (regra escrita antes de mudar a forma e de julgar, 01/01/2027)

**Só verificação.** Nenhum dado publicado é previsto: as fotos entram na montagem.
**Pergunta:** no cubo da UG2 (`YJP88009`), as molas entram em copos fundos que avançam para o motor, como no da Pulsar N250 (`YJR05011`)?
**Como se decide:** dois leitores sem contexto olham a foto do cubo da UG2 (prancha 17, item 9) ao lado de fotos dos dois lados de cubos da mesma família, sem saber da pergunta. **Confirma** se os dois disserem que a foto da UG2 mostra o lado dos dentes, com braços lisos e fechados, e que a construção é a do cubo da N250. Nesse lado, braço liso quer dizer copo fechado para o motor e aberto para fora.
**Primeira leitura: não fechou.** Os dois viram braços lisos (75 % cada um), mas um disse lado dos dentes (75 %) e o outro lado da aba (70 %). O recorte tinha 85 px ampliados dez vezes, e a cópia da foto na 99rpm, com uns 130 px, não foi mostrada.
**Segunda leitura (emenda escrita antes de fazê-la):** os dois recortes da mesma foto lado a lado, menos ampliados, e três leitores novos, com as mesmas perguntas. Confirma só se os **três** disserem lado dos dentes com braços lisos. Somando as duas leituras, é no mínimo quatro de cinco. Se um discordar, a P114 não se confirma: o cubo não muda, e a dúvida fica escrita.
**O que a foto não dá:** a profundidade do copo. Ela fica **suposta**. Limites: a sombra do platô pede a aba a uns 25 a 45 mm da mesa (P110); a mola montada tem 36,6 mm; o parafuso, 22 mm. Nenhuma cota sai da N250.
**Se confirmar, o desenho muda assim:** o fundo dos copos, a placa, o acionador e a ponta das torres ficam onde estão ao longo do eixo; a coroa de dentes, os discos, a aba do cubo, a aba do platô e a cesta andam 8 mm para fora. É o mesmo que afundar os copos 8 mm, e não invade o fundo da cesta.

Passa se:
1. a decisão está escrita com a fonte;
2. nenhuma peça atravessa outra com a manete solta, no meio e puxada, e no caminho do separar (`embreagem3d.test.ts` e `embreagem-nova.test.ts`), sem exceção nova; as malhas do Blender cabem no modelo simples com 0,15 mm;
3. a tampa continua a mais externa em #MOTO (`moto-separar.test.ts`, sem mudar o teste), e nenhum par novo se atravessa na moto inteira (`atravessam.test.ts`);
4. o comprimento da mola (44,6 mm livre, 36,6 montada), os fatos e as contas de experimento não mudam;
5. três juízes sem contexto dão média de 3,5 ou mais ao cubo e à face do motor do platô, contra as fotos da prancha 17, com a versão anterior junto, em ordem trocada e sem dizer qual é a nova.

A face das torres e a construção por baixo (copos e rampas) não têm foto da UG2: os juízes dão só nota de plausibilidade contra as peças da família, à parte.
Uma correção é permitida depois da primeira rodada, com juízes novos. Vale a média da rodada, sem arredondar e sem escolher juiz. Abaixo de 3,5, a peça fica publicada com a nota e o motivo na ficha.
**Segunda rodada (escrita antes de julgar):** a correção é o degrau do platô mais brando e os lados inclinados dos braços e das torres (rampas da P118). O cubo passa a ser mostrado sobre uma mesa clara e com perspectiva, as duas versões do mesmo jeito: sem isso a aba, que fica 30 mm mais longe, parecia larga demais. A distância da câmera (400 mm) é suposta. Três juízes novos, mesmas perguntas e mesma meta; não há terceira rodada.

**Resultado (01/01/2027):** itens 1 a 4 passam; **o item 5 não**. Primeira rodada: cubo 2,67 e platô 2,67 (anterior, 2,83 e 2,5). Segunda, com três juízes novos: **cubo 3,17 e platô 2,67** (anterior, 2,67 e 2,83), abaixo de 3,5. Queixa comum: a aba do cubo larga demais e as cavidades do platô rasas. Publicadas com a nota e o motivo na ficha. Laudo em `docs/lotes/conferencia-p114-p118.md`.

## P118: embreagem assistida e deslizante em 3D (regra escrita antes de desenhar as rampas e de julgar, 01/01/2027)

**Só verificação.** Não há ângulo, força nem torque de escape publicado (P52): o desenho mostra o princípio, e nenhum número de rampa aparece na tela.
**Fontes do princípio:** manual do proprietário de outubro de 2026 (`Pulsar_NS200_JL31.pdf`, PDF p. 38: "Assist & Slipper", manete leve, sem tranco ao reduzir, leve pulsação na manete); fotos do cubo da N250 e do platô da Dominar 400, da mesma família, que **não** são da NS200.
**O sentido, deduzido antes de olhar as fotos da família em detalhe:** com a moto andando para a frente, o cubo gira ao contrário da roda (o alto vai para trás), porque a primária inverte o giro. Acelerando, os discos adiantam o platô em relação ao cubo; para apertar, adiantar tem de levar o platô para fora. Reduzindo, o cubo passa à frente, o platô se atrasa, e atrasar tem de levá-lo para o motor. As duas coisas pedem rampas inclinadas para o mesmo lado, como os dois flancos de uma rosca curta.
**Conferência pela foto:** olhando do lado do motor, o flanco dos braços do cubo que vai na frente do giro (sentido horário) tem de ficar à vista, e o de trás, escondido. Se a foto da N250 mostrar o contrário, a dedução está errada e o desenho para.

Passa se:
1. um teste prende o sentido das rampas ao giro do cubo com a moto andando para a frente (mesma convenção de `girarEmYMoto`), e acusa se a rampa for espelhada;
2. nada se atravessa acelerando, reduzindo de uma vez, com a manete puxada e ao separar, com as malhas do Blender; e as rampas se encostam do lado certo em cada situação;
3. nenhum número de ângulo, força ou torque de escape aparece na tela; a conta da E013 não muda; a tela e a ficha dizem que as rampas são supostas, pelo princípio visto em peças da família;
4. três juízes sem contexto, só com as imagens da tela, explicam o que acontece ao acelerar e ao reduzir de uma vez. Passa com a maioria (dois de três) certa nas duas perguntas.

**Perguntas aos juízes:** Q1. Acelerando: quem empurra quem, e o que isso faz com os discos? Q2. Reduzindo de uma vez: quem empurra quem, e o que acontece com os discos? Q3. O que muda entre a manete puxada e a redução de uma vez?
**Gabarito:** Q1, o motor, pelos discos, empurra o platô contra a rampa do cubo, e a rampa o leva na direção que **aperta** os discos, somando-se às molas. Q2, a roda, pelo câmbio e pelo cubo, empurra a rampa do outro lado, que **afasta** o platô (vence parte das molas); os discos ficam menos apertados e **escorregam**. Q3, com a manete puxada quem afasta o platô é a haste, e os discos soltam de todo; na redução são as rampas, sem a manete, e só em parte (Q3 é informada, não decide).
Sem navegador, as imagens saem do Blender com as peças, as posições, as cores e a câmera da página, e com os textos que a tela mostra escritos embaixo, **menos a resposta**. Uma correção é permitida depois da primeira rodada, com juízes novos.
**Emenda ao modo de fazer as imagens (escrita antes de julgar):** em vez do Blender, a própria cena da página (`lab/src/ui/embreagem/cena.ts`) é montada sem navegador e desenhada por um programa, com a câmera, o corte, as setas, as cores e os nomes dela. É mais fiel: nada é remontado à mão. Luz e sombra são simplificadas. As três opções da pergunta também ficam de fora, para não darem a resposta. São sete telas: começo, meio e perto em cada passo, e a manete puxada.

**Resultado (01/01/2027):** os quatro itens passam. Os três juízes acertaram as duas perguntas (3 de 3) na primeira rodada, e também a Q3. Depois dela, a legenda ganhou as setas e a linha embaixo da cena, o caminho da força, que eles pediram; isso não foi julgado. Nada foi visto num navegador. Laudo em `docs/lotes/conferencia-p114-p118.md`.

## P122: altura da casca em relação às rodas (regra escrita antes de comparar parte por parte e de mexer em malha, 01/01/2027)

**Só verificação.** As fotos que medem são as mesmas da montagem; nenhum dado publicado é previsto.
**O que já se sabia ao escrever a regra:** as câmeras novas, a posição no espaço de 28 pontos lidos nas fotos e, de olhar, que alguns pontos soltos da casca (pivô, tampas do motor) ficam altos. Não se tinha ainda o desvio de cada parte.
**Medida** (`ref/blender/medir_casca.py`): câmeras de oito fotos do giro achadas pelos dois pneus e por pontos da carroceria com posição livre, sem usar a casca. Antes, as câmeras vinham da silhueta da própria casca.

**Conferência da medida, antes de usá-la:** (a) sobra média dos pontos de até 1,5 pixel; (b) as pontas dos eixos das rodas, que não entram no ajuste, caem a até 3 pixels do lugar nas duas fotos de lado, com a profundidade da P116; (c) a distância do virabrequim ao eixo de entrada fica entre 80 e 90 mm em x (a primária do 3D tem 85).

*Resultado das conferências e emenda, antes de mexer em malha:* (a) e (c) passam (0,8 a 1,1 pixel; 84,9 mm). **(b) não passou** (até 8 pixels). Por isso as pontas dos eixos entraram no ajuste, com o raio dos pneus livre, e deixaram de ser conferência. O raio saiu uns 3,6 mm maior que o do fato, e daí há duas alturas possíveis: do chão e dos eixos. Vale a do chão, a do resto do projeto; a outra fica escrita no laudo. Tabela e decisão: `docs/lotes/altura-casca-p122.md`. Ficam o tanque, o banco e a rabeta (0 a 3 mm, dentro da faixa); descem o quadro com o que se prende a ele (10,5 mm), a carcaça do motor e o escape. Assim, no item 4 de "Passa se", as peças com ficha não andam todas juntas: cada uma segue o corpo em que se prende, por uma origem só para cada corpo.

**Regra de decidir, parte por parte** (quadro, carcaça do motor, tanque e abas, banco, rabeta, tampas laterais, quilha, escape, radiador e defletores, frente):
1. o desvio de uma parte é a mediana (casca menos foto, em z e em x) dos pontos dela; a faixa é a de dois desvios do sorteio, somada em quadratura com a dispersão entre os pontos da parte. Parte sem ponto é medida pelo contorno nas duas fotos de lado, e a média dos dois lados é o valor;
2. a parte está fora do lugar se o desvio passa da faixa e de 4 mm;
3. se as partes de cima que estão fora concordam entre si dentro das faixas, o conjunto anda como um corpo só, pela média delas. Parte que discorda do conjunto fica ou anda sozinha, com o motivo;
4. se nenhuma passa da faixa, a diferença é da câmera: escreve-se isso e não se mexe em malha.

**Passa se, depois de mexer:**
1. motor de dentro (virabrequim a 377 mm, que não se move) e carcaça de fora a menos de 8 mm um do outro, em altura, ou o motivo escrito com a medida;
2. silhueta (IoU) das fotos do giro, com as câmeras novas paradas: média igual ou maior, e nenhuma foto com queda acima de 0,002. Com a rotina de sempre (câmera reajustada pela silhueta em cada versão), a média não cai mais de 0,001;
3. os encontros com garfo, balança, amortecedor, guidão, apoios e rodas ficam como estavam ou melhores: nenhuma parte entra em roda ou pneu, e nenhum vão novo aparece, conferido peça por peça;
4. as peças com ficha (capa do tanque, tampa central, tampas laterais, aba do painel, defletores) andam pela mesma origem e com a mesma malha, e por isso as notas delas não mudam;
5. três juízes sem contexto veem foto | casca A | casca B de lado, às cegas e em ordem trocada, e dizem em qual o corpo está na altura certa em relação às rodas; passa se pelo menos dois preferem a nova ou não veem diferença. Uma rodada só;
6. arquivo em até 9,5 MB; testes (com `atravessam` e `moto-separar`), tipos, build e `unittest` passam.

**Resultado (01/01/2027; só verificação):** passa nos seis itens, com uma ressalva no 3, conferido de olho em oito fotos. (1) virabrequim × tampa do magneto: de 20 para 4,6 mm; eixo de entrada × tampa da embreagem: 2,8 mm. (2) câmeras novas: 0,9054 para 0,9085, com as oito fotos subindo; câmera reajustada: 0,9126 para 0,9173, com as catorze subindo. (3) nada entra em pneu; banco, chifre e tampa do pinhão foram acertados para não abrir vão; ressalva: na fresta do nariz do banco, que a foto também tem, uma peça de dentro aparece uns 2 pixels a mais. (4) tampas laterais e defletores descem com o quadro por um número só, com a mesma malha. (5) os três juízes preferiram a nova: 4,5, 4,5 e 4,5/4, contra 2, 2 e 2,5/2; a junta do chifre e um parafuso foram refeitos depois da rodada, sem novo julgamento. (6) 3,78 MB. Laudo: `docs/lotes/altura-casca-p122.md`.

## P91, lotes 3 a 6: o que ainda era da moto antiga na moto inteira (regra escrita antes de modelar e de julgar, 01/01/2027)

**Só verificação.** Nenhum dado publicado é previsto: fotos e pranchas entram na montagem.
**Mapa de hoje** (`ref/blender/mapa_antigas.py`): 168 pedaços, 21105 faces. Lote 3: os dois para-lamas de trás. Lote 4: a chapa sob a capa do tanque, a caixa sob o tanque e dois tubos atrás do radiador. Lote 5: suportes das pedaleiras (dianteiros e traseiros), pedaleiras do piloto, pedal e haste do câmbio, cilindro mestre do freio de trás e o que se prende a eles. Lote 6: parafusos e pinos soltos.
**Identificação:** o que aparece junto da roda não é o "para-lama traseiro interno" dos anúncios 00531712 e 00515549 (JL181209, que fica debaixo da rabeta), como a ficha dizia. São três peças da prancha 45: a capa da corrente com para-lama (JL181205), o acabamento da balança (JL181253) e o para-lama de trás com braços (DT181416).
**Fotos que não servem para modelar** (ficam para a silhueta): 00531714-3, -4 e -7; 00515555, 00515303, 00515304, 00515296, 00515297, 00515309 e 00515300 inteiros; 00515305-4 a -6; e, na moto montada, giro-03, -07, -10 e -13, como desde a P68. Todas foram vistas em miniatura ao escolher o anúncio; nenhuma cota sai delas.
**Lugar e escala:** pelas oito câmeras da P122 (`medir_casca.py`), com pontos lidos em duas fotos ou mais. Sem cota publicada.
**Suposto:** espessuras, fundo dos relevos, o lado que nenhuma foto mostra; suporte traseiro esquerdo como espelho do direito, que é o que tem foto; para-lama de trás sem foto solta, só montado.

Passa, lote por lote (3, 4 e 5), se:
1. o inventário foi escrito por juiz sem contexto antes do script, e cada item dele está na peça ou na lista do que falta;
2. três juízes sem contexto, às cegas, com a versão antiga ao lado e a ordem trocada, dão média de 3,5 ou mais à forma de cada peça (foto | modelo pela mesma câmera), sem arredondar. Uma correção por peça, com juízes novos; abaixo da meta, publica assim mesmo, com a nota e o motivo no laudo;
3. a silhueta nas fotos soltas guardadas é dita peça por peça; nas 14 fotos do giro, com a rotina de sempre, a média não cai mais de 0,001, e nas quatro guardadas a média não cai;
4. nada entra em roda nem pneu, e nenhum vão novo aparece nos encontros;
5. sem facetas à vista, sem logo, sem contorno de foto extrudado; casca até 9,5 MB.

Lote 6: cada pedaço é conferido nas fotos. Existe na UG2: é refeito no lugar. Não aparece em foto nenhuma e fica escondido: sai. Nos quatro lotes, o mapa tem de imprimir "ANTIGOS 0", ou o que sobrar fica escrito com o motivo.

**Resultado (01/01/2027; só verificação): passa em parte.**
1. Inventário: nos pés, antes do script; na traseira e na chapa do meio, **depois** dele. Não passa nesses dois.
2. Notas: passam o acabamento da balança (4,0), a chapa sob o tanque (4,0), os suportes do piloto (3,67), as pedaleiras (4,0) e o câmbio (4,0). Não passam, com 3,0 cada: capa da corrente, para-lama de trás, suporte do garupa e cilindro mestre de trás. Em todas as peças, todos os juízes preferiram a nova.
3. Silhueta do giro, com a rotina de sempre: a média das 14 sobe de 0,9168 para 0,9177 (passa) e a das quatro guardadas cai de 0,9269 para 0,9264 (não passa, por 0,0005). Com as câmeras paradas nas do começo, as duas sobem: 0,9180 e 0,9276.
4. Nada entra em roda nem pneu.
5. 4,41 MB, sem logo nem contorno extrudado. O mapa imprime "ANTIGOS 0".

Laudo: `docs/lotes/conferencia-p91.md`.

## P121 e P111: pinhão, eixos do câmbio, pivô e linha da corrente (regra escrita antes de mover qualquer peça e de julgar, 01/01/2027)

**Só verificação.** As fotos entram na montagem; nenhum dado publicado é previsto.
**Medida** (tabelas, faixas e lista do que depende do lugar em `docs/lotes/cambio-corrente-p121.md`): pinhão em 634 a 637 mm à frente e 403 a 416 de altura, contada dos eixos das rodas; 46,7 ± 2,0 mm entre os eixos do câmbio (45,3 e 49,5 por outros dois caminhos); pivô em 563 e 401; linha da corrente a 101 ± 4 mm do meio da moto.
**Regra de decidir:** só se move se pelo menos três caminhos concordarem em 15 mm no pinhão, e dois, independentes, em 5 mm na distância entre os eixos. Concordam em 13 e em 4. Se não concordassem, nada se moveria. Esta regra foi escrita depois de medir e antes de mover: os cortes de 15 e 5 mm não são cegos.
**O que muda:** `trans.angulo_balanca` 0,06 → 0,155; `trans.distancia_eixos_cambio` 62 → 47 mm; `balanca.comprimento` 553 → 571 mm; `balanca.angulo_pivo` 0,134 → 0,166; linha da corrente 105 → 101 mm; entrada 27° abaixo da saída.

Passa se:
1. cada número tem fonte e faixa em `dados/fatos.json` ou está dito como suposto, e o lugar sai de um ponto só do código (`refTrem`, com `lugar_motor.py` igual);
2. a distância do pinhão à coroa continua 643,8 mm, a da corrente de 108 elos;
3. as malhas do câmbio, do seletor e da balança andam com a forma simples; nas seis marchas e no neutro, com a manete e nas três situações das rampas, nada se atravessa nas páginas delas;
4. os 10 pares da P111 saem da lista de `pares-por-dentro.ts` ou ganham o motivo escrito, e nenhum par novo entra como erro;
5. nenhuma conta de experimento muda; onde o resultado muda, o caderno e a página dizem quanto; Python e TypeScript concordam em 1e-6;
6. nas vistas das páginas tocadas, as peças nomeadas ficam dentro do quadro, em tela larga e em 390 pixels, pela conta da câmera;
7. testes, tipos, build e `unittest` passam.

**Juízes (balança e câmbio, só se a forma mudar):** três sem contexto dão nota de 1 a 5 à semelhança de foto | modelo, com a versão de antes junto, letras neutras e ordem trocada, sem dizer qual é a nova. Passa com média de 3,5 ou mais **e** a nova não pior que a anterior. Uma correção é permitida, com três juízes novos. Abaixo disso, publica assim mesmo, com a nota e o motivo na ficha: o lugar certo vale mais que a forma de antes. As fotos são as mesmas que serviram para montar.

**Expectativa, escrita antes:** na E010 a traseira passa a afundar mais na arrancada, porque o pinhão sobe mais que o pivô; na E015 a corrente fica mais folgada na linha do piloto, perto da ponta da faixa antiga.

**Resultado (01/01/2027; só verificação):** o lugar mudou, tudo de uma vez, e as duas coisas esperadas aconteceram. E010: de subir 9,2 mm para abaixar 0,7 mm na largada (anti-agachamento de 130 para 99 %). E015: de faltarem 16 mm de corrente para faltar 1,4 mm. Os 10 pares da P111 saíram da lista. Entraram dois pares de folga entre lugares supostos (trinco × cesta, 0,9 mm; trinco × bomba de óleo, 2,0 mm), e a chapa de troca passou a entrar mais na cesta (de 2,7 para 5,9 mm): motivo escrito na lista. **Juízes (três, sem contexto, ordem trocada):** balança 3,5, 4 e 3,5, média 3,7, contra 2,5, 3 e 2,5 da anterior; câmbio 3,5, 3,5 e 3,5 contra 2,5, 2,5 e 2,5. Passa nas duas, sem usar a correção. Conferência que não entrou na conta: na foto do manual do proprietário, o emblema da tampa da embreagem errava 19,4 mm e erra 12,8.

## P130: cubo e platô da embreagem, acabamento (regra escrita antes de mudar a forma e de julgar, 01/01/2027)

**Só verificação.** Nenhum dado publicado é previsto: a foto da prancha 17 (e a cópia da 99rpm) entra na montagem e no julgamento, e não há foto independente.
**Câmera e luz, acertadas com a forma da P118 e só com ela.** Cubo: câmera em perspectiva ajustada na foto (`ref/blender/cubo_na_mesa.py`, trocado na emenda por `cubo_nas_fotos.py`), com erro de até 3 pontos da foto; a distância, 400 mm, é suposta. Platô: a pose da P110 (`plato_na_mesa.py`), com a peça girada 30° (−30 no script) no próprio eixo, para os três pares de cavidades caírem nos ângulos da foto; a P114 mostrou a peça sem esse giro. Todas as formas são vistas pela mesma câmera, e ela não se reajusta depois.
**Lido na foto com a câmera, antes de modelar:**
- **aba do cubo:** os 30 dentes aparecem a uns 45 mm do centro (43 a 47), e no desenho, a 42 ou 43. A foto tem 1 ponto por milímetro: a diferença cabe no erro. A aba não pode ser menor que os 54,75 mm do último disco de fricção, que se apoia nela. Boa parte da queixa vinha da câmera. A aba tem uma faixa escura por dentro e uma clara por fora, com a divisa entre 50 e 53 mm: é lida como um **degrau**, igual ao do cubo da N250, e bate com o último disco, que só encosta de 50 mm para fora;
- **ressalto do cubo:** uns 12 % menor que o do desenho;
- **platô:** a faixa escura junto da parede da cavidade da direita tem uns 6 mm de largura na imagem; com a luz da P110 (0,65 mm de sombra por milímetro de altura) pede uns 10 mm de fundura. O centro sai da aba menos do que os 11,5 mm do desenho; a foto não dá o valor.
**Limites:** o fundo do centro do platô não desce além dos braços do cubo (s = 24 mm), e a folga ampliada 6 vezes não deixa crescer para o motor. Fundura a mais só cabe por fora dos braços, na parede da caneca, e nos vãos.
**Nota de treinamento da Pulsar 250 e fotos da N250:** procurar de novo; só foto pode ser baixada sem perguntar. O que se achar serve para a construção, e nenhuma cota sai da N250.

Passa se:
1. o teste das rampas (`embreagem-rampas.test.ts`) passa **sem mudar uma linha**: sentido, folga e contato nas três situações;
2. nada se atravessa com a manete solta, no meio e puxada, e ao separar (`embreagem3d.test.ts`, `embreagem-nova.test.ts`), sem exceção nova; as malhas cabem no modelo simples com 0,15 mm. No `embreagem3d.test.ts` só pode mudar o que descreve a forma da face do motor;
3. a tampa continua a mais externa e nenhum par novo se atravessa na moto inteira (`moto-separar.test.ts`, `atravessam.test.ts`);
4. nenhum fato muda, e a E013 dá o mesmo resultado;
5. três juízes sem contexto, com a versão anterior junto, em ordem trocada e sem dizer qual é a nova, dão média de **3,5 ou mais ao cubo** e **3,5 ou mais à face do motor do platô**, contra a foto.

A construção por baixo (cubo inclinado e face das torres) recebe nota de plausibilidade contra as peças da família, à parte. Uma correção é permitida depois da primeira rodada, com juízes novos; não há terceira. Vale a média da rodada, sem arredondar e sem escolher juiz. Abaixo de 3,5, a peça fica publicada com a nota e o motivo na ficha; se dois de três preferirem a anterior nas duas rodadas, a malha anterior volta.

### Emenda da P130, antes de mudar a forma (01/01/2027)

A regra acima dizia que não há outra foto da peça. Ao procurar a N250, apareceu uma do **próprio cubo**: anúncio do Mercado Livre da Colômbia (`MCOU6038851662`, TUMOTOBOGOTA), "Porta Discos Pulsar NS 200 FI UG (slipper clutch) original", com o código YJP88009 na ficha, o mesmo da UG2. São quatro fotos nítidas, das duas faces. Nenhuma forma tinha mudado quando a emenda foi escrita.
- **Cubo:** passa a ser montado e julgado contra duas delas, o lado dos dentes (foto 2) e o lado da aba (foto 4), no lugar da prancha 17. Câmera em perspectiva ajustada pela borda da aba e pelo ressalto, com a forma da P118 (erro mediano de 1 ponto da foto de 1200 na foto 2 e de 6 na foto 4); distância suposta, 350 mm. A nota do item 5 é a média das duas vistas, e vai também a nota de cada uma. A meta continua 3,5.
- **O que elas mostram, e o modelo não tinha:** degrau na aba, com a faixa junto dos dentes mais funda; nenhum furo de óleo nos vales; cava cônica no ressalto; copos sem guia no fundo; três marcas na aba, uma por janela; quebra no lado de trás da borda. A aba tem a largura que o modelo já tinha: a queixa de "aba larga" vinha da câmera.
- **Rampas:** o sentido visto na peça é o do modelo. O ângulo e a folga não mudam nesta pendência.
- **Platô:** para o YJP88014 não apareceu outra foto, e ele continua julgado contra a prancha 17. Seis fotos de um platô da N250 (YJR05015), que não é desta moto, servem só para a construção: o bolso cego fica atrás da torre, onde há material, e por isso pode ser fundo; o vão fica ao lado. Como os pares mudam de lugar em relação às torres, o giro da peça na mesa muda junto, para os pares caírem nos mesmos ângulos da foto. A câmera não muda.

## P113: tensor, acabamento (regra escrita antes de modelar e de julgar, 01/01/2027)

**Só verificação.** As fotos do JC101034 entram na montagem e no julgamento. **Câmeras:** as mesmas três da P109 (boca, fundo e de lado), sem reajuste.
**Lido nas fotos, antes de modelar:** garras com os cantos em curva (raio de 0,5 a 0,8 mm) e 2,4 mm de espessura; anel de trava contínuo na janela, sem vão visível até as garras; ao lado da fenda, um rebaixo com o canto junto da fenda em curva e a borda que desce para o flange; na estrela do fundo, rasgos de 1,3 mm que se abrem em curva para o centro a partir de 3,8 mm de raio; estrela e chave giradas 30° em relação ao modelo (a chave vai do alto à esquerda ao pé à direita, vista por trás). **Suposto:** a fundura do rebaixo e da canaleta, e tudo o que fica por dentro.
**Giram juntos 30°:** a estrela, a chave, o rasgo do parafuso e a ponta de dentro da fita. A rosca do parafuso e os lados retos da haste não giram.

Três juízes novos, sem contexto, numa rodada só, com a P109 e a nova em ordem trocada, nomes neutros, mesma luz e mesmas cores. Passa se:
1. o **anel de trava** é aprovado por maioria: dois de três dizem que a região dele está limpa, sem degraus que a foto não mostra;
2. **nenhuma vista fica abaixo da P109**: em cada uma das três, a média da nova é igual ou maior que a da P109 na mesma rodada, e dois de três não preferem a P109;
3. perguntas de sim ou não sobre a nova, com dois sins de três cada: cantos das garras em curva e espessura como na foto; rebaixo ao lado da fenda como na foto; rasgos do fundo que se abrem em curva; estrela e chave no ângulo da foto;
4. `tensor3d.test.ts` e `tensor-ficha.test.ts` passam, com os erros forçados; neles só pode mudar a medida das cotas da chave, que passa a ser tirada no plano dela, e entra a conferência de que chave, rasgo, estrela e ponta da fita estão alinhados;
5. as outras peças do comando ficam idênticas, ponto a ponto. Podem mudar corpo, placa, anel de trava, parafuso e chave.

Sem rodada de correção. Se o item 1 ou o 2 falhar, a parte que falhou volta à forma da P109 quando der para separar; senão, fica o que dois de três preferirem, com a falha escrita na ficha e no laudo.

## P131: esticador da corrente em caracol, um desenho só (regra escrita antes de modelar e de julgar, 01/01/2027)

**Só verificação.** As fotos entram na montagem e no julgamento; o tamanho vem de proporção de foto de anúncio, não de medida.
**Lido antes de modelar:**
- **Forma** (`JL122001-esticador-ml-1.webp` e `-2.webp`): 50 riscos, um por número, com os pares de 2 a 50 escritos perto da borda, de pé para quem olha do furo para fora; borda em ondas, uma por risco, fundas do lado largo e quase lisas do lado estreito; garra que sai da chapa por uma dobra; letra L ou R junto da garra. A razão entre os raios (frente, cima, trás, baixo) é 1 : 1,26 : 1,72 : 2,03 na foto e 1 : 1,34 : 1,72 : 2,00 na casca: o contorno é o mesmo, e a casca não muda.
- **Montagem** (nota de treinamento da FI, com o painel de antes do TFT, `Training Notes pulsar ns200.pdf`, p. 30 do PDF; fotos 05 e 11 do giro da UG2): o pino sai do braço, à frente do eixo e quase na altura dele, e encosta na borda do caracol, no começo da espiral; a garra fica embaixo; por fora há uma arruela redonda e a porca, sem o losango. O manual da carburada (2-30 impressa) chama o pino de "projection on the swingarm" e manda pôr a mesma marca nos dois lados.
- **Calço** (`JL122004`): a prancha 26 da UG2 o desenha do lado de dentro do braço, junto da janela da parede de dentro, e as fotos não o mostram por fora. Sai de fora do esticador e vai para essa janela.

**Suposto:** a escala (a da casca), a espessura da chapa (3,5 mm; a foto em perspectiva dá uns 3), a fundura dos riscos e a altura dos números, o lado para onde a garra dobra (para fora: é o lado que a luz da foto da nota sugere), o raio do pino, o tamanho do calço e da janela.

Passa se:
1. o contorno sai de um módulo só, sem Blender, que repete os números da casca ponto a ponto, e um teste compara a malha publicada da casca com a da balança: acusa diferença acima de 1,2 mm no raio, e é visto falhar com a gota antiga;
2. os dois são espelho um do outro, com a garra embaixo e o pino à frente nos dois lados; a distância do pino à borda fica entre 0 e 0,3 mm, e a espiral cresce para quem vem de cima: girar empurra o eixo para trás;
3. nenhum par novo de peças que se atravessam em `#MOTO`, na suspensão (parada e ao separar) e em volta da roda;
4. três juízes sem contexto, contra as duas fotos do anúncio, com a gota antiga junto, em ordem trocada e sem dizer qual é a nova, dão média de 3,5 ou mais à forma nova; uma correção é permitida, com juízes novos. Abaixo disso, fica publicado com a nota e o motivo na ficha;
5. a conta do recuo do eixo (`corrente.ts`, `corrente.py`) e a casca não mudam; testes, tipos, build e `unittest` passam.

**Resultado (01/01/2027):** os cinco passam, o da forma no limite. Caracol: 3,5, 3,5 e 3,5; a gota antiga, 1, 1 e 1, numa rodada só. O pino fica a 27,3 mm do eixo, entre os 25 e os 30 mm das duas fotos que não serviram para pô-lo lá: o lugar sai do contorno. Laudo em `docs/lotes/conferencia-p131.md`.

## P132: altura do guidão, pista e fontes da direção (regra escrita antes de mudar e de julgar, 01/01/2027)

**Só verificação.** Nenhum dado publicado é previsto: o lugar vem da casca da moto e das fotos do giro, que já serviram para montar o modelo.

Passa se:
1. **guidão:** o de dentro (`referencias()`) e o da casca diferem menos de 10 mm em seis pontos da barra (dos dois lados, a 90, 250 e 400 mm do meio), pela conta do teste, com as medidas de `casca_ug2_pecas.py`;
2. **uma origem só:** a barra é escrita uma vez, em `freio-d.ts`; guidão, punhos, comandos, manetes, cilindro mestre, interruptores, cabos e mangueira saem dela (teste: mudar a origem leva todos);
3. **ligados:** a ponta de cada cabo e da mangueira fica a menos de 3 mm da peça em que entra;
4. **nada novo se atravessa:** a lista de pares que se cruzam na moto inteira só ganha par que é encaixe de verdade (o comando abraça a barra), com o motivo escrito;
5. **telas:** em `#F5/pinca`, na página da direção, na da injeção (vista do punho), na do freio antiga, no E009 e no E011, o que a vista promete cabe na área livre, em tela larga e em 390 pixels, pela conta da câmera; o corte do cilindro continua passando pelo eixo do pistão;
6. **pista do rolamento:** três juízes sem contexto dão média de 3,5 ou mais à forma contra as três fotos do anúncio da ChapaMotoParts (as mesmas da P126; a primeira versão desta regra dizia, por engano, "foto do manual de serviço", e foi acertada antes de qualquer juiz), com a de hoje (nota 3,33 na P126) e a nova em ordem trocada e sem dizer qual é qual. Uma correção é permitida, com juízes novos. Abaixo disso, publica com a nota e o motivo na ficha;
7. **fontes:** o que for achado entra com endereço, data e versão; o que não for, entra como busca feita, com as palavras usadas. Desenho sem escala não vira medida;
8. testes, tipos, build e `unittest` passam; a moto inteira fica em até 6 MB e 640 mil triângulos.

O diâmetro, o número de esferas e as medidas das pistas continuam supostos se nenhuma fonte os der: a nota dos juízes é da forma, não da medida.

**Resultado (01/01/2027):** os oito passam; nenhuma tela foi aberta. O guidão de dentro é a barra da casca (menos de 1 mm nos seis pontos), e o cilindro mestre fica a menos de 10 mm do da casca. Pista: 4, 4 e 4, na primeira rodada; a de antes, 2,5, 2,5 e 2,5. Porca com rosca: 4, 4 e 4; a de antes, 3, 3 e 2,5. Nenhuma medida de rolamento, batente, trava, cáster ou trail da UG2 foi achada. Laudo em `docs/lotes/conferencia-p132.md`.

## P128: quadro em 3D, sozinho (regra escrita antes de modelar e de julgar, 01/01/2027)

**Só verificação.** Nenhum dado publicado é previsto: figuras e fotos entram na montagem. Rigidez, tensão e deformação não são calculadas. Fontes, inventário e pontos de fixação em `docs/lotes/referencias-p128.md`.

Passa se:
1. **forma:** três juízes sem contexto dão média de 3,5 ou mais, de 1 a 5, à forma do quadro contra as figuras do fabricante. A forma simples de antes (trecho da suspensão com a caixa da P126) entra junto, com nome neutro e em ordem trocada. Uma correção é permitida, com juízes novos. Abaixo disso, publica com a nota e o motivo na ficha;
2. **só pela tela:** três juízes sem contexto, com imagens da cena e os textos que a tela mostra, respondem: que tipo de quadro é; por que se chama assim; duas vantagens; por onde a força passa ao frear, ao acelerar e num buraco. Gabarito: **perimetral** (*Perimeter Frame*); **duas vigas saem da caixa de direção, passam pelos lados do motor e chegam ao pivô da balança**; duas entre caminho direto, resistência à torção e espaço para o motor entre as vigas; **frear:** chão, roda da frente, garfo, caixa de direção, vigas, massa; **acelerar:** chão, roda de trás, balança, pivô, vigas, massa; **buraco:** na frente, roda, garfo, caixa, vigas; atrás, roda, balança, pivô e amortecedor, quadro. Passa com os três certos em tudo. Uma correção é permitida, com juízes novos;
3. cada vantagem aparece com a fonte e a versão, a frase do fabricante como frase dele, e o outro lado (largura e acesso ao motor) como explicação geral;
4. **fixação:** pivô, amortecedor e os dois furos da chapa do motor medidos nas fotos da UG2 ficam a menos de 5 mm do lugar que já está no 3D, lido na malha; o que não puder, com o motivo;
5. nenhum par novo de peças que se atravessam em "Peças por dentro", fora os que são montados um no outro, listados com o motivo; o teste da página acusa uma colisão posta de propósito;
6. o caminho da força corre dentro das peças (cada ponto a menos de 15 mm do metal, ou dentro dele) e no sentido da Aula 17;
7. o quadro inteiro e os nomes cabem na área livre, em todos os passos, em tela larga e em 390 pixels, pela conta da câmera;
8. o que é suposto aparece como suposto na tela e na ficha;
9. testes, tipos, build e `unittest` passam; a moto inteira fica em até 6 MB e 640 mil triângulos.

## P135: tampa da embreagem, mecanismo de troca, saída do radiador, balança e tambor (regra escrita antes de mover e de modelar, 01/01/2027)

**Só verificação.** As fotos entram na montagem; nenhum dado publicado é previsto.

**O que se achou ao procurar a causa, antes de mover:**
- **A raiz do aperto é a bomba de óleo.** No 3D ela fica 110° abaixo da horizontal do eixo de entrada, para trás ("sem fonte", no código). A foto da p. 6-10 do manual de serviço da carburada mostra juntos o eixo de entrada, a engrenagem do virabrequim e a da bomba: 348 pontos entre a entrada e a bomba para 287 entre a entrada e o virabrequim (1,21; no 3D, 99,3 para 85, 1,17), e a direção dá **70° abaixo, para a frente** (± 6°, pela profundidade diferente das peças). O filtro, na mesma foto, cai uns 96 mm à frente da bomba e na altura dela: o 3D usa 90 e a mesma altura. Logo, bomba e filtro andam juntos, e a tela, que tem lugar próprio (P106), fica.
- **O pino do trinco**, na p. 9-24 do mesmo manual, fica a 40 mm do tambor e a 70° do eixo de troca (a escala é a distância do tambor ao eixo de troca, 69,6 mm); no 3D, 32 mm e 60°.
- **O tambor tem uma luva lisa de 24 mm do lado direito, suposta**, que empurra a estrela e a troca para cima da cesta. A foto da p. 90 impressa do manual da FI ABS mostra o topo do tambor baixo, em degraus, sem luva. Sem ela, a estrela, a unha, a chapa e o trinco entram 21 mm.
- **Saída de baixo do radiador:** nas fotos 1 e 5 do JL601234 (ChapaMotoParts), com o miolo de 266 mm como régua, a ponta fica 29 e 35 mm abaixo do miolo e de 124 a 133 mm do meio; no 3D, 49 e 134,5.
- **Tampa da embreagem:** face do emblema a 143 ± 7 mm do meio (P112), e o parafuso da frente, a 115 ± 5, põe a junta em 96 ± 5. No 3D, 166 e 123. A casca já usa a peça em 94,5 % do tamanho, o que as fotos dão.

**O que muda:** o plano da primária (`refTrem().yPrimaria`) de 75 para **66 mm**, o máximo que a engrenagem do virabrequim deixa: por dentro dela está a roda da corrente do comando (face em 60 mm). Embreagem, primária e bomba andam juntas, porque leem esse número. A tampa vai a 94,5 % e encosta no que ela cobre, com 1 a 2 mm de folga. **Conta feita antes:** a face do emblema chega a uns 154 mm. Fica uns 4 mm além da faixa, e o resto do caminho pediria refazer a corrente do comando: se for assim, escreve-se o motivo e vira pendência.

Passa se:
1. **tampa:** face do emblema em 143 ± 7 mm, ou o número e o motivo escritos; ela continua a mais externa ao separar;
2. **embreagem:** `embreagem-rampas.test.ts` passa sem mudar uma linha; nenhuma forma da embreagem muda; E013 igual;
3. **troca:** a chapa, a unha e o trinco não entram na cesta nem na bomba; os cinco pares de folga da P121 saem da lista de `pares-por-dentro.ts`, e nenhum par novo entra sem ser encaixe com motivo; `cambio3d.test.ts` passa nas seis marchas e no neutro;
4. **radiador:** a ponta da saída entre 27 e 37 mm abaixo do miolo, e o meio da abraçadeira do tubo em T a menos de 6 mm do ponto das fotos (926,4; 81,6; 419,9);
5. **páginas:** embreagem, óleo, arrefecimento, câmbio e suspensão: peça inteira e nomes dentro do quadro, na tela larga e no celular, pela conta da câmera; cortes passando pelo eixo de cada peça; textos com os números novos;
6. **juízes:** três sem contexto dão nota de 1 a 5 à semelhança foto | modelo de **balança** (três vistas), **tambor e mecanismo de troca** (duas vistas) e **saída do radiador** (uma vista), com a versão de antes junto, letras neutras e ordem trocada, sem dizer qual é a nova. Passa com média de 3,5 ou mais, sem arredondar, e a nova não pior que a de antes. Uma correção é permitida, com três juízes novos. Abaixo disso, publica com a nota e o motivo na ficha;
7. moto inteira em até 6 MB e 640 mil triângulos, sem aliviar a embreagem; testes, tipos, build e `unittest` passam.

As fotos julgadas são as mesmas que serviram para montar. Continuam supostos: a largura de cada peça do câmbio, a espessura da embreagem, a altura da tampa (± 5 mm) e o braço direito da balança.

**Resultado (01/01/2027):** a troca saiu da cesta e da bomba, e os cinco pares saíram da lista (81 no total). Saída do radiador a 32 mm do miolo. Balança 3,5 (antes 2,5) e radiador 4,0 (antes 3,17, na segunda rodada). **Não passaram:** a tampa, com a face do emblema a 157 mm (eram 166; a primária só pôde ir a 67 mm, e não 66, pela guia da corrente), e a forma da troca com o tambor, 3,0 nas duas rodadas (antes 1,67). Os motivos estão nas fichas. Nenhuma tela foi aberta. Laudo em `docs/lotes/conferencia-p135.md`.

## P123: caixa de ar, acabamento da tampa e o que é suposto (regra escrita antes de modelar e de julgar, 01/01/2027)

**Só verificação.** As fotos entram na montagem; nenhum dado publicado é previsto.

**O que se achou antes de modelar:**
- **A "tampa estreita vista de cima" era a régua.** A câmera da foto 4 (ChapaMotoParts 00515524) usava o X do teto como ponto conhecido, e o X do desenho tem 100 mm de largura, por fora; isso encolhia o resto. Com a câmera presa só pelos três bolsos de parafuso, pela orelha da frente e pela beira da aba (erro médio de 4 pontos da foto de 1024), o X mede uns 77 por 46 mm, e o teto, 123 mm de largura atrás, 132 no meio e 138 na frente (no desenho, 139 em toda parte). A beira de trás do teto, dos lados, fica uns 35 mm para dentro da aba (no desenho, 22). Erro de uns 5 mm.
- **O recorte do canto da frente tem dois andares** nas fotos 1 e 4; o desenho tem um só, mais fundo. Daí o "bloco interno grande".
- **Rebaixo suposto junto ao olhal:** a foto 4 da caixa (00515515) mostra a parede de trás lisa da borda até uns 119 mm abaixo, e só dali o canal do amortecedor. A foto da moto sem tanque (`DT581064-tanque-fora-duto-yt-1.jpg`, de uma NS200 indiana) mostra a razão: o olhal de cima pende de um suporte **atrás da travessa do quadro**, e a travessa passa atrás da caixa. No 3D, o olhal fica dentro da parede da caixa. Quem está fora do lugar é o olhal (ou a caixa inteira), e não a parede. O olhal entra na conta da E010, e o lugar da caixa vem do motor. Mover um dos dois não é acabamento: vira pendência, com esta foto. O rebaixo e o tubo 7 mm mais curto ficam, escritos como desvio conhecido da peça real, com o número.

**O que muda na forma:** X, teto e parede de trás pelas medidas acima; recorte em dois andares; nervuras da aba mais grossas e saídas, nos lugares da foto 5 (quatro atrás, cinco de cada lado, quatro na frente); colar com o cordão da solda e nervuras do duto até ele; anéis e nervuras do duto mais altos.

**Emenda antes de julgar (01/01/2027):** as larguras e a beira de trás acima saíram só da foto 4, que confunde inclinação da câmera com comprimento. A foto 5, também sem o X, põe a beira de trás dos lados a uns 20 mm da borda (± 8). As duas juntas dão o que se desenhou: teto com uns 132, 139 e 143 mm, beira a 25 mm, X de uns 82 por 52 mm. As versões de antes e de agora são vistas pela mesma câmera nova.

Passa se:
1. três juízes sem contexto dão média **maior que 3,53** à tampa com o duto (quatro pares foto | modelo), sem arredondar, com a versão de antes junto, as duas pelas mesmas câmeras, letras neutras e ordem trocada, sem dizer qual é a nova; a nova não fica abaixo da de antes. Uma correção é permitida, com três juízes novos. Abaixo disso, publica com a nota e o motivo na ficha;
2. cada um dos quatro pontos (largura de cima, nervuras da aba, colar, anéis) deixa de ser o maior desvio apontado por dois dos três juízes;
3. `inj-vizinhos`, `inj-sistema`, `atravessam` e os testes da injeção passam sem exceção nova; duto a até 10 % dos 347 mm das fotos;
4. o rebaixo e o tubo curto: medida do desvio e motivo na ficha, sem apresentar como forma da peça;
5. moto inteira em até 6 MB e 640 mil triângulos; testes, tipos, build e `unittest` passam.

**Resultado (01/01/2027):** passa. Tampa com duto: 3,7, 3,75 e 3,6, média 3,68; a de antes, 3,45, 3,4 e 3,45, média 3,43. São três juízes novos, depois da primeira rodada (médias perto de 3,5, sem diferença clara entre as versões) e da única correção. Nenhum dos quatro pontos é mais o maior desvio: agora é o recorte do canto, visto por dentro. Testes da injeção e `atravessam` sem exceção nova. O rebaixo e o tubo curto ficam, com o motivo na ficha (P137).

## P125: traseira do tanque interno (regra escrita antes de mudar a forma, 01/01/2027)

**Só verificação.** As fotos e o volume publicado entram na conta; nada é previsto.

**O que se achou antes de mudar** (`ref/blender/folga_tanque_capa.py`, que repete os números da P94: −4,9, −1,0 e −1,2 mm):
- **A escala não é a causa.** Os manuais dão 12 L (UG2 e versões anteriores). O tanque desenhado, na escala de hoje (0,975), leva 12,16 L até a ponta de baixo do tubo da boca, que é até onde ele enche. O volume vai com o cubo da escala: 12,0 L pede 0,971, e 12,3 (com uns 0,3 L ocupados pela bomba, suposto), 0,979. A escala está certa a cerca de ± 1 %, e não ± 4 %: uns 2,5 mm na traseira, e não 15. Supostos: que os 12 L vão até o tubo, e o comprimento dele (29 mm; 10 mm a mais ou a menos mudam uns 0,4 L, 1 % na escala).
- **Quem entra são três detalhes:** só a ponta do gancho de trás (e não os dois suportes, que têm folga), o prisioneiro de trás do sensor e as beiras das duas orelhas da ponte.
- **O gancho está comprido demais.** Na foto 1 do JL171116 ele acaba uns 17 mm antes da beira do flange e sobe em vez de descer; no desenho, chega à beira e desce.

**O que muda, só no tanque:** gancho mais curto e virado para cima, dentro do espaço que a capa deixa; prisioneiros do sensor 1,5 mm mais curtos; orelhas da ponte 1,5 mm mais estreitas de cada lado (emenda antes de publicar: o texto dizia "1,5 mm para a frente", mas o toque é pelos lados). Escala, lugar, bomba, boca e mangueira ficam.

Passa se:
1. nenhuma parte do tanque entra na capa, na peça preta nem nas presilhas, pelo mesmo programa, e nenhuma folga que já existia fica negativa;
2. as outras malhas do tanque saem iguais, e a sede da bomba e a mangueira ficam no mesmo lugar (`injecao3d`, `inj-sistema` e `inj-vizinhos` passam sem mudar o teste);
3. o volume até a boca continua entre 11,7 e 12,6 L;
4. nenhum juiz: a mudança tem de 1 a 10 mm em três detalhes, e a nota da peça é a da P92. O gancho de antes e de agora aparece ao lado da foto no laudo;
5. testes, tipos, build e `unittest` passam.

**Resultado (01/01/2027):** passa, menos um par. Gancho com 4,6 mm de folga (entrava 4,9) e prisioneiro com 0,3 (entrava 1,0). **As orelhas da ponte ainda entram 1,2 mm nas presilhas da capa:** elas cruzam o plano da presilha inclinadas 29°, na janela em que as duas se prendem; estreitá-las não mudou nada, então voltaram à largura de antes. Só sairiam endireitando a orelha, e a inclinação é a da foto. Volume até a boca: 12,16 L.

## P134: anel de trava do tensor e lado da aba do cubo (regra escrita antes de mudar a forma e de julgar, 01/01/2027)

**Só verificação.** As fotos são as da P113 (JC101034) e da P130 (YJP88009), pelas mesmas câmeras.

**O que muda:**
- **Anel:** a abertura entre as pontas cai no meio da garra esquerda, com 5°, e a luz faz dela um degrau. Passa a ter 1,5° e fica junto da borda da janela, na mesma garra, onde a linha da peça já quebra. As fotos mostram de que lado ela está, não a largura: suposta.
- **Cubo, lado da aba:** na foto 4, cada copo tem uma parede que nasce rente ao ressalto do meio, sobe para fora e se junta à parede da coroa, abrindo para os lados. No desenho o copo é um furo raso na tela. A parede sobe uns 10 mm acima da tela (suposto: a foto não dá a altura).
- **Cubo, dentes:** mais largos e em trapézio, como na foto 2: a ponta com uns 0,42 do passo e a raiz com 0,55 (eram 0,36 e 0,48). Cabem nos vãos dos discos de aço (0,58).

O modelo simples acompanha, porque o detalhado tem de caber nele. Raios, rampas, braços, aba e cotas dos discos não mudam.

Passa se:
1. **anel:** três juízes sem contexto veem a boca e o lado, de perto, antes e agora, sem saber qual é qual, e dizem se há degrau ou emenda estranha no anel que a foto não mostra. Aprovado com pelo menos dois "não" na nova;
2. **lado da aba:** os mesmos juízes dão nota de 1 a 5 à semelhança com a foto 4: média de 3,5 ou mais, sem arredondar, e não pior que a de antes na mesma rodada; o lado dos dentes também recebe nota, e não pode cair abaixo da de antes. Uma correção é permitida, com três juízes novos; abaixo de 3,5, publica com a nota e o motivo na ficha;
3. `embreagem-rampas.test.ts` e `tensor3d.test.ts` passam sem mudar uma linha; `embreagem3d.test.ts` e `atravessam.test.ts` passam sem exceção nova;
4. moto inteira em até 6 MB e 640 mil triângulos, sem aliviar a embreagem; testes, tipos, build e `unittest` passam.

**Resultado (01/01/2027):** anel limpo para três de três (o de antes, para nenhum): passa. Lado da aba: primeira rodada 2,5, 3,0 e 3,0 (a de antes, 3,1, 2,8 e 2,8), por pontas agudas ao lado dos copos; depois da única correção, três juízes novos deram 3,1, 3,2 e 3,0, média 3,1 (a de antes, 2,6, 2,6 e 2,5): **não passa nos 3,5**, mas é melhor que a de antes. Dentes: 3,6, 3,5 e 3,4, iguais aos de antes. Rampas e tensor sem mudar uma linha de teste.

## Histórico

| Data | Margem | Mudança | Motivo |
|---|---|---|---|
| 19/12/2026 | todas | criação | F0 |
| 19/12/2026 | Python × TypeScript | nenhuma; registro | Os modelos com integração no tempo e decisões discretas (arrancada com trocas, roda, ABS) também ficaram dentro de 10⁻⁶ (na prática, iguais a 10⁻¹²). Uma margem mais folgada para eles chegou a ser escrita e foi retirada, por não ser necessária |
| 19/12/2026 | Validação de desempenho | definição da "faixa de sensibilidade" (um fator por vez, RSS) | A regra existia só em palavras; virou código e teste antes de olhar o veredito de cada experimento. A E005 continua falhando com ela |
| 20/12/2026 | Python × TypeScript | casos caóticos do ABS fora da comparação; margem inalterada | Com o pneu novo, o caso "ABS 250 N molhado" passou a divergir 0,1 %. Mudar a velocidade em 10⁻¹² trocava 108 por 113 ciclos. A margem não foi afrouxada; o caso foi trocado pelo primeiro bem condicionado (200 N) |
| 20/12/2026 | Monte Carlo | regra escrita antes de rodar (triangular, semente 2026, N = 2000/300, intervalo de 90 %, só comparação) | Primeira rodada: E003 com o publicado dentro do intervalo; E005 com o publicado abaixo do percentil 5 (9,83 s contra 10,72 s) |
| 20/12/2026 | Validação de desempenho | calibração e validação na moto testada (configuração do teste) | Os testes eram da carburada de 145 kg e o modelo rodava a BR de 158 kg. Com a moto certa: CdA 0,565, 0 a 100 de 11,25 s, e a E005 passa pela regra (9,83 s dentro de 9,57 a 13,67 s); no Monte Carlo o 9,83 s segue abaixo do percentil 5 (10,48 s) |
| 20/12/2026 | Geometria L1 (reprojeção) | regra escrita antes de rodar: câmera ajustada com todas as marcas menos as da peça julgada | Rodada 1: quase tudo falhou. O pivô da balança, 10 cm fora, entrava na câmera que julgava as outras peças e contaminava todas, inclusive os pneus de medida oficial |
| 20/12/2026 | Geometria L1 (reprojeção) | regra revista **depois da rodada 1**: a câmera sai só das âncoras (pneus e disco, de medida oficial); as âncoras mostram o erro do ajuste; peça calibrada na foto não é julgada por ela; margem de 2 % inalterada | Contaminação pela peça errada. Os vereditos com a regra revista não são cegos. Resultado: as âncoras fecham (0,6 %, 1,4 %, 1,6 %); a pinça a foto não resolve; o garfo (2,8 %) e a tampa da embreagem (0,5 mm além de 2σ) falham; o pivô foi calibrado na foto (15 cm mais para trás) e o disco passou para o lado direito pela oclusão |
| 20/12/2026 | Monte Carlo | distribuições pela fonte (suposição uniforme, literatura e foto normal em duas metades, documento triangular); a triangular segue como comparação | Os intervalos de 90 % alargaram de 1,03× (E006) a 1,47× (E005). A previsão escrita antes errou na E004, que alargou 1,25× porque a biela e a curva de torque são suposições. E005: 10,12 a 14,00 s, e o 9,83 s publicado segue abaixo do percentil 5. E003: 25,9 a 31,8 m, com o publicado (30,11 m) dentro |
| 20/12/2026 | Validação de desempenho (E005, 2º dado) | regra escrita antes: o 0 a 60 da Autocar (4,11 s) pela mesma faixa RSS, na moto do teste | Passou: base 4,18 s, faixa 3,49 a 5,14 s. A previsão escrita antes ("o modelo fica lento também no 0 a 60") errou: no 0 a 60 o modelo fica no ponto, e a folga do 0 a 100 vem da parte de cima da curva (aerodinâmica e marchas altas) |
| 20/12/2026 | E010 (D3 plano) | sem dado publicado de agachamento; só verificações físicas (equilíbrio, energia, transferência de carga, sinal × anti-agachamento) | Agachamento traseiro na largada: base −9,4 mm (sobe), faixa RSS de −23,5 a +9,7 mm. O sinal depende da altura do pinhão, que é estimada |
| 20/12/2026 | Monte Carlo (E005, 0 a 60) | mesmos 300 sorteios pela fonte do 0 a 100; só comparação | Intervalo de 90 %: 3,70 a 5,37 s, mediana 4,40 s. Os 4,11 s publicados ficam dentro, no percentil 27. A expectativa escrita antes acertou o "dentro" e errou o "perto da mediana": a mediana fica 0,22 s acima da base, porque as suposições sorteadas em uniforme empurram para o lado lento |
| 20/12/2026 | Fatos conferidos na moto | o dono olhou a própria moto, sem desmontar: coroa de 40 dentes e garfo invertido de 33 mm | A coroa sai das variações (faixa fechada em 40). A E010 mal muda: faixa RSS igual a 0,1 mm, Monte Carlo de −19,9 a +8,5 mm (antes −18,8 a +9,1). O garfo já estava em 33 mm; agora tem confiança alta |
| 21/12/2026 | Geometria L1 (reprojeção, rodada 2) | regra escrita antes: mesma regra, foto independente do manual da Índia (BS6), âncoras = pneus e disco, marcas à mão com σ declarada | Âncoras 0,3 a 0,7 %; garfo passa (na foto BR falhou); pinça, tampa da embreagem e anel do ABS: a foto não resolve. Nenhum fato mudou |
| 21/12/2026 | Geometria L1 (reprojeção, rodada 3) | regra escrita antes: mesma regra, duas fotos do dono (BR, UG2), pneus por programa, disco e peças à mão; esquerda só âncoras (modelo espelhado) | Pneus 0,3 a 1,8 %; disco 3,4 % (direita) e 6,4 % (esquerda): âncora ruim, então nenhuma peça julgada. Nenhum fato mudou |
| 21/12/2026 | Geometria L1 (reprojeção, rodada 3b) | regra escrita antes: disco por programa (gradiente), σ 1,5 px, nas duas fotos do dono | Direita: âncoras 0,3 a 0,6 %; garfo passa (0,8 %); pinça e anel do ABS: a foto não resolve. Esquerda: dianteiro 3,2 % e disco 2,5 %, nada julgado. Nenhum fato mudou |
| 21/12/2026 | Geometria L1 (reprojeção, rodada 4) | regra escrita antes: câmera com perspectiva (κ) na foto esquerda do dono; âncoras e marcas iguais | κ = 0,128/m; traseiro 0,4 %, disco 1,9 %, dianteiro 2,7 %: reprova, foto esquerda encerrada para a P20. Nenhum fato mudou |
| 20/12/2026 | E011 (D3 em 3D) | limite de pneu rígido contra Whipple; estática contra a E010; energia | Na primeira rodada, os autovalores em velocidade não bateram: a guinada ψ tinha sido tirada da linearização como se fosse cíclica, e não é (ẋ e ẏ estão nos eixos do mundo). Corrigido, o benchmark bate a 3×10⁻⁴ e a velocidade de weave a 5×10⁻⁵. Sem validação externa: não há medida publicada de weave ou wobble da NS200 |
| 20/12/2026 | E010/E011 (monoshock) | geometria de montagem direta, ponto da mola pela foto, olhal de baixo suposto | Erro meu, corrigido antes do commit: o ponto da foto entrou relativo ao eixo e o pivô em coordenadas do chão (amortecedor 30 cm abaixo). Com a correção, a progressividade vai de −27 % (b = 0,12 m) a +17 % (b = 0,27 m); base +14 % |
| 20/12/2026 | Monoshock (fontes locais) | os PDFs da pasta manuais/ revistos antes de baixar algo | A prancha 28 do catálogo confirma a montagem direta e põe o olhal de baixo a ~12 cm do pivô (antes, suposição de 22 cm): a suspensão passa de endurecer 14 % a amolecer 28 %, mas o curso do amortecedor (26 mm) e a mola (~460 N/mm) ficam implausíveis, e o conflito fica em aberto. Os "301,6–302,1 mm" eram o desgaste da corrente, não o amortecedor. Curso traseiro: 120 mm em três fontes da Bajaj |
| 20/12/2026 | Regra de entrada de sistemas (F7) | dois níveis (N1 manutenção sem física; N2 modelo com pergunta escolhida pelo dono entre opções) e regra contra validação de fachada | Aprovada pelo dono. Levas pela ordem do dado publicado: 1) elétrica, embreagem, motor e corrente, com dados localizados nos manuais; 2) freio traseiro, arrefecimento e lubrificação; 3) alimentação |
| 20/12/2026 | F7 leva 1 (regras escritas antes, commit 17f9c7c) | E012 e E014 com dado publicado; E013 e E015 só verificação | E012: base de 1310 rpm, faixa RSS de 1009 a 1523 rpm, **inconclusivo** pela regra (o Monte Carlo fica todo abaixo de 1500). E014: **passa pela regra**, mas fraco: base 19 % abaixo, faixa de ±33 % e publicado acima do percentil 95 do Monte Carlo; a expectativa escrita antes (falhar por baixo) acertou a direção. E013: margem de 0,60 no limite com as suposições. E015: a geometria da E010 estica a corrente 16 mm; só fecha com o pinhão na linha eixo–pivô, o que inverte a E010 |
| 20/12/2026 | F7 leva 2 (regras escritas antes, commit 4a8ad10; só verificação) | freio traseiro, arrefecimento e lubrificação | E016: trava a 0,35 g com 147 N no pé (78 a 232 N), plausível. E017: equilíbrio sem ventoinha de 89,8 °C (86 a 128 °C); a ventoinha liga em 29 % dos sorteios e dá conta com folga. E018: 11 kPa a 110 °C (14 % da fria; a expectativa acertou); em 100 % dos sorteios abaixo do interruptor suposto, o que contradiz a moto real: o interruptor deve fechar mais baixo |
| 20/12/2026 | E018 · revisão da P07 (regra escrita antes, commits f239ea6 e 5bfe386; validação fraca) | luz de óleo pela lógica do painel do manual da FI; pressão a 60 °C e 3500 rpm contra 0,9 bar | Base de 131 kPa; faixa RSS de 90,6 a 163,8 kPa: **passa, por 0,6 kPa**; Monte Carlo de 100,6 a 146,4 kPa, com 0,4 % abaixo de 90. A expectativa escrita antes (~150 kPa) errou por cima. O conflito do alerta no quente se resolve pela janela do painel, não por um interruptor mais baixo: o interruptor fica em ~0,9 a 1,1 bar |
| 20/12/2026 | F7 leva 3 · E019 (regra escrita antes, commit 6648b97; validação fraca) | consumo na estrada contra os 41,1 km/l da Autocar | Base de 31,7 km/l a 80 km/h; faixa RSS de 23,1 a 42,0: **passa pela regra**, mas na ponta e acima do percentil 95 do Monte Carlo. A expectativa escrita antes (35 a 50 km/l) errou por baixo. Antes do primeiro commit, corrigido um erro de conversão de unidade no consumo específico (era 3,8 × 10⁻⁷ kg/J, o certo é 1,056 × 10⁻⁷) |
| 20/12/2026 | P11.2 · E017, vento contra plena carga (regra escrita antes, commit 2bcd0f1; só verificação) | radiador com o vento de marcha, ancorado no fato da ventoinha; calor ao líquido = 0,8 × potência no eixo | Base com 30 °C de ar: em 6ª segura de 0 a 100 km/h, passa de 98 °C entre 100 e 132 km/h e só volta abaixo acima de 132 (acima da máxima em plano, 126 km/h); com a potência máxima, nenhuma velocidade alcançável (só acima de 134); em plano, até 124 km/h. Equilíbrio em 6ª a 100 km/h: 98,1 °C, faixa RSS de 75 a 162 °C (pesam a âncora da ventoinha e a fração do vento no núcleo). A expectativa escrita antes acertou a potência máxima e errou a 6ª e o plano. Conflito com a prática (motos não fervem em serra) relatado: o radiador suposto parece fraco |
| 24/12/2026 | P36 (embreagem em 3D) | regra escrita antes de modelar; margem de 3,5 inalterada | Três rodadas, dois juízes novos em cada: forma 3,12, 3,47 e 3,44. Não passou nesse critério; passou nos outros. Nas rodadas 2 e 3 os juízes também viram as fichas das peças isoladas e souberam que a cor é código |
| 24/12/2026 | P36 (embreagem em 3D), platô e cubo refeitos | nenhuma; margem de 3,5 inalterada; três juízes por rodada em vez de dois | Rodada 4: 3,48, não passou. Rodada 5: 3,52, anulada, porque os juízes recebiam a lista de commits com a nota anterior e o corte. Rodada 6, às cegas, com as mesmas imagens e a decisão tomada antes de valer qualquer resultado: 3,67, passou. O platô sozinho ficou em 3,17. Laudo: `docs/lotes/conferencia-p36-embreagem.md` |
| 24/12/2026 | P38 (freio dianteiro em 3D) | nenhuma; margem de 3,5 inalterada | Rodada 1: 3,44, não passou. Peças refeitas e três juízes novos, com uma pergunta e quatro imagens a mais. Rodada 2: 3,67, passou. A manete com cilindro mestre ficou em 3,00. Laudo: `docs/lotes/conferencia-p38-freio.md` |
| 24/12/2026 | P39 e P40 (freio traseiro e suspensão traseira em 3D) | nenhuma; margem de 3,5 inalterada | Freio: rodada 1 em 3,31, não passou; rodada 2 em 3,79, passou. Suspensão: 3,61 na rodada 1; refeita por erro no lado do reservatório e julgada de novo, 3,56. Seis juízes descartados antes de dar nota, por imagens faltando. Laudo: `docs/lotes/conferencia-p39-p40.md` |
| 24/12/2026 | P05 aplicada à P40 (suspensão com o olhal a 22 cm) | nenhuma; margem de 3,5 inalterada | Forma refeita e julgada por três juízes novos: 3,55, passou. Laudo: `docs/lotes/p05-cenarios-monoshock.md` |
| 24/12/2026 | P41 e P42 (lubrificação e arrefecimento) | nenhuma; margem de 3,5 escrita antes | Lubrificação 3,75, passou. Arrefecimento 3,50 (no limite) e, refeito, 3,60 com juízes novos. Laudo: `docs/lotes/conferencia-p41-p42.md` |
| 24/12/2026 | P43 · E017, termostato pelo manual (regra escrita antes, commit a3d784b; só verificação) | nenhuma | Equilíbrio parado a 30 °C: de 89,8 para 94,6 °C (faixa RSS de 88 a 123 °C). A expectativa acertou: a ventoinha segue desligada na base, e nos mesmos 20.000 sorteios os dois modelos nunca discordam sobre ela ligar (28 %); as faixas da P11.2 não mudaram. O 29 % da F7 leva 2 era ruído de 2.000 sorteios |
| 24/12/2026 | P27 · E017, radiador por ensaio publicado (regra escrita antes, commit 5e55362; só verificação) | três fatos: `ua_ventoinha` 60 → 110 W/K, `calor_por_potencia_plena` 0,8 → 0,45, `expoente_aletas` 0,6 → 0,5 | A expectativa acertou. Parada: igual (94,6 °C; liga em 28 % dos sorteios). P11.2: em 6ª e no plano, o vento segura em qualquer velocidade (era até 100 e 124 km/h); na potência máxima, a partir de 22 km/h (era nenhuma alcançável). Equilíbrio em 6ª a 100 km/h: 90,5 °C, faixa RSS de 88 a 95 °C |
| 24/12/2026 | P46 · Elétrica como mecanismo vivo (regra escrita antes, commit de 24/12/2026; só verificação) | nenhuma | Passou na primeira rodada, forma 3,58 de 5. Abaixo de 3,5: relé (3,17) e sensor (2,83), refeitos depois e não julgados de novo. |
| 24/12/2026 | P45 · Injeção como mecanismo vivo (regra escrita antes, commit de 24/12/2026; só verificação) | nenhuma | 3,50 na primeira rodada, no limite exato; 3,67 na segunda, decidida antes de ver as correções. Abaixo de 3,5: o injetor em corte (3,17). |
| 25/12/2026 | P47 · E012 sem a tensão em vazio da carburada (regra escrita antes, commit c425eaa; só verificação) | nenhum fato que entre em conta | A conclusão **muda em parte**: com tudo ligado a marcha lenta descarrega de 30 a 70 V; só com o farol, carregar em marcha lenta pede pelo menos ~51 V. A expectativa acertou. Fora da regra: comprimento da bateria de 105 para 150 mm (ficha da Exide), que só desenha a caixa |
| 25/12/2026 | P59 · E012 com o farol de LED da UG2 (regra escrita antes, commit c06184a; só verificação) | um fato novo e suposto, `eletrica.farol_led` (24 W, 15 a 36), fora da base e da sensibilidade | A conclusão **muda em parte**: a marcha lenta com tudo ligado ainda descarrega (de 3,0 A com a H4 para 1,7, 0,9 e 0,2 A com 36, 24 e 15 W), mas a ventoinha passa a pesar mais que o farol. A expectativa acertou |
| 25/12/2026 | P44 · E017, combustível em marcha lenta (regra escrita antes, commit ee1da94; só verificação) | nenhuma | Sem medida de 150 a 250 cm³ a líquido com injeção, nem ensaio do radiador sem vento: os fatos ficam. Com as medidas de motos menores (1,8 a 2,2 kW; 2,8 a 3,4 kW escaladas) a ventoinha não liga parada a 30 °C. Ela só liga acima de ~4,1 kW ou com o radiador sem vento abaixo de ~7,4 W/K. A expectativa acertou |
| 24/12/2026 | P48 · Câmbio como mecanismo vivo (regra escrita antes, commit 8e662d5; só verificação) | nenhuma | 3,42 e 3,48 nas duas primeiras rodadas, não passou; 3,78 na terceira, com juízes novos. Abaixo de 3,5: o garfo (3,33). |
| 24/12/2026 | P49 · Comando de válvulas como mecanismo vivo (regra escrita antes, commit 8e662d5; só verificação) | nenhuma | 3,40 na primeira rodada, não passou; 3,69 na segunda. Abaixo de 3,5: as guias (3,33). |
| 25/12/2026 | P37 · E013, raio dos discos pela cota publicada (regra escrita antes, commit 985ddbb; só verificação) | dois fatos: `embreagem.raio_externo` 62 → 55 mm e `raio_interno` 45 → 45,5 mm | Margem nova de 1,02 para 0,95 e no limite de 0,60 para 0,56; faixa RSS no limite de 0,23 a 1,01. A expectativa acertou. A conclusão absoluta cai: com as molas supostas até a nova patinaria; fica só a perda de 42 % |
| 25/12/2026 | P52 · E013 e a UG2 (regra escrita antes, commit 9119850; só verificação) | nenhuma | Sem dado publicado de mola nem de rampa: a UG2 não é modelada. Saída nova: força mínima de aperto 839 N (μ 0,12), de 671 a 1118 N na faixa do μ. A expectativa acertou |
| 25/12/2026 | P62 · Molde das páginas de Peças (regra escrita antes, commit a1a7c03; só verificação) | nenhuma | Elétrica igual e piloto aprovado. O entendimento **falhou na primeira rodada** (a força na alavanca não aparecia, nem na página atual) e passou na segunda, com juízes novos, depois da única correção permitida; comparação às cegas 6 de 6 nas duas |
| 26/12/2026 | P63.1 · Freio dianteiro no molde (regra escrita antes, commit 22b72c0; só verificação) | nenhuma | Passou na primeira rodada: 15 de 15 respostas, 6 de 6 na comparação, acabamento 3,83 contra 3,75 da elétrica |
| 26/12/2026 | P63.2 · Suspensão traseira no molde (regra escrita antes, commit 22b72c0; só verificação) | nenhuma | Passou na primeira rodada: 15 de 15 respostas, 6 de 6 na comparação, acabamento 3,92 contra 3,00 da elétrica |
| 26/12/2026 | P63.3 · Trem de força e embreagem no molde (regra escrita antes, commit 22b72c0; só verificação) | nenhuma | 1ª rodada: 14 de 15 respostas (falhou), 6 de 6 na comparação, acabamento 3,58 contra 3,08 da elétrica. Corrigido o passo da manete puxada; 2ª rodada, com juízes novos: 15 de 15 |
| 26/12/2026 | P63.4 · Câmbio no molde (regra escrita antes, commit 22b72c0; só verificação) | nenhuma | 1ª rodada: 15 de 15 respostas, 4 de 6 na comparação (falhou), acabamento 3,58 contra 3,25 da elétrica. Corrigidos o sentido da força e as cores; 2ª rodada, com juízes novos: 15 de 15, 6 de 6, 3,83 contra 3,17 |
| 26/12/2026 | P63.5 · Válvulas no molde (regra escrita antes, commit 22b72c0; só verificação) | nenhuma | 1ª rodada: 15 de 15 respostas, 6 de 6 na comparação, acabamento 3,75 contra 3,08 da elétrica. Os nomes dentro da lente da folga entraram depois e não foram julgados |
| 26/12/2026 | P63.6 · Arrefecimento no molde (regra escrita antes, commit 22b72c0; só verificação) | nenhuma | 1ª rodada: 14 de 15 respostas (falhou), 6 de 6, 4,17 contra 3,08. Corrigido o passo da ventoinha; 2ª rodada, juízes novos: 14 de 15 (falhou de novo, meia resposta sobre a ventoinha), 6 de 6, 4,00 contra 3,17. Publicada como principal com a falha registrada |
| 26/12/2026 | P63.7 · Lubrificação no molde (regra escrita antes, commit 22b72c0; só verificação) | nenhuma | 1ª rodada: 15 de 15 respostas, 6 de 6 na comparação, acabamento 3,33 contra 3,42 da elétrica. O destino do óleo aliviado é suposto, dito na página |
| 26/12/2026 | P63.8 · Injeção no molde (regra escrita antes; só verificação) | nenhuma | 1ª rodada: 15 de 15 e 6 de 6, mas acabamento 3,00 contra 3,58 (reprovado). 2ª: 15 de 15, 6 de 6, 3,92 contra 3,33. A marcha lenta do modelo (1.400 rpm, manual FI ABS) diverge da UG2 (1500 ± 100) |
| 27/12/2026 | P68 · Casca como a UG2 (regra escrita antes, commit 2b589e5; só verificação) | nenhuma | Silhueta nas quatro fotos separadas: 0,918 contra 0,864 da antiga. Juízes, 1ª rodada: 3,33 (reprovado); 2ª, com aviso sobre o protetor de motor na instrução: 3,50, no limite exato |
| 27/12/2026 | P69 · Acabamento da casca UG2 (regra escrita antes; só verificação) | nenhuma; o corte acima de 3,5 não foi afrouxado | Silhueta 0,921 (P68: 0,918), sete pedidos do dono 3 de 3, tela cheia e raio X: passaram. Nota de forma: 3,50 nas três rodadas, **não passou**. Publicada com a falha registrada; resto na P70. A expectativa acertou o risco e errou o farol, que falhou na 2ª rodada |
| 28/12/2026 | P70 · Mecânica da casca UG2 (regra escrita antes, commit d8834fd; só verificação) | nenhuma; o corte acima de 3,5 não foi afrouxado | Silhueta 0,918 (P69: 0,921): passou. Três de três preferem a nova. Nota de forma 3,50 e dois de sete itens com 0 de 3 (tampas do motor, espelhos): **não passou**. Rodada única; publicada com a falha escrita |
| 28/12/2026 | P71 · Corpo da casca UG2 (regra escrita antes, commit 54b1594; só verificação) | nenhuma; o corte não foi afrouxado | Silhueta 0,917 (P70: 0,918): passou. Preferência 3 a 1, 2 a 2 e 4 a 0, nota 3,25 e três de oito itens abaixo de 2 sins (abas, grade, rabeta): **não passou**. Rodada única; não publicada, o site segue com a P70. A expectativa errou nos três pontos |
| 28/12/2026 | P72 · Seis correções da casca UG2 (regra escrita antes, commit 0df1f5b; só verificação) | nenhuma; cortes iguais aos da P71 | Silhueta 0,917: passou. Preferência 4 a 0 com os três juízes e nota 3,67: passou. Sete de oito itens; espelhos 0 de 3: **não passou**. Publicada como a regra previa, com a falha escrita. A expectativa acertou a preferência, a rabeta, a grade e a nota, e errou o item de maior risco |
| 28/12/2026 | P73.1 · Costas do espelho (regra escrita antes, commit c73841b; só verificação) | nenhuma | Três sins em três, preferência 3 a 0, silhueta 0,9168 (P72: 0,9166), +0,09 MB, testes passam: passou, com os sins "por margem estreita". Modelagem e julgamento usam as mesmas fotos. A expectativa acertou |
| 28/12/2026 | P73 · Para-lama, banco, aba, máscara e arquivo (regra escrita antes, commit f73f99e; só verificação) | uma emenda antes de modelar: o leitor de teste aceita vértices por acabamento | Preferência 3 a 0 nas quatro peças. Forma: aba 3, banco 2, máscara 2, para-lama 1 de 3: **o para-lama não passou**. Silhueta 0,9174 (P73.1: 0,9168). Arquivo 8,68 MB com triângulos idênticos. Publicada como a regra previa. A expectativa errou o para-lama e o item de maior risco |
| 28/12/2026 | P74 · Para-lama, máscara, aba e banco (regra escrita antes, commit e9796d4; só verificação) | nenhum corte mudou; a instrução dos juízes foi reescrita, porque o texto da P73 não estava guardado | Preferência 3 a 0 nas quatro peças. Forma: **0 sim em 12, nenhuma peça passou**. Silhueta 0,9183 (P73: 0,9174). Arquivo 8,92 MB. Publicada como a regra previa. A expectativa errou a forma nas quatro |
| 28/12/2026 | P75 · Régua no ângulo da foto e quatro peças da casca (regra escrita antes, commit 23a087d; só verificação) | nenhum corte mudou | Régua serve: P74 2,92 contra P72 2,42, juízes a até 1 ponto nos 4 itens. Peças (nota nova, P74; preferência): para-lama 3,33, 2,67, 3 a 0; bolha 3,00, 2,00, 3 a 0; banco 2,67, 3,00, 1 a 1; aba 2,33, 2,67, 1 a 1. **Nenhuma chegou a 3,5**; banco e aba voltaram à P74. Silhueta 0,9186. Arquivo 8,94 MB |
| 31/12/2026 | P77 · Tensor da corrente do comando por dentro (regra escrita antes, commit 2a91d5c; só verificação) | nenhuma | 3,44 na primeira rodada, não passou; 3,83 na segunda, com juízes novos. A imagem dos juízes ganhou luz ambiente entre as duas |
| 31/12/2026 | P89 · Unidade do ABS em 3D (regra escrita antes, commit 452dcf1; só verificação) | uma emenda antes de conferir, no critério 4: a mangueira termina na borda do olhal, e não no meio | Primeira rodada: unidade 4, 4, 4 e suporte 3, 3, 3, média 3,50, no limite. Depois da correção permitida, com juízes novos: 4, 4, 4 e 3, 4, 4, **média 3,83: passou**; preferência 3 a 0 nas duas pranchas. Julgada com as mesmas fotos que serviram para modelar |
| 01/01/2027 | P60 · Marcha lenta da UG2 (regra escrita antes, no mesmo commit; só verificação) | `motor.rot_marcha_lenta`: 1400 ± 50 → 1500 ± 100 rpm (manual do usuário UG2, PDF p. 11) | Com a H4 a marcha lenta ainda descarrega (3,0 → 2,1 A); com LED de 24 W (suposto) passa de descarregar 0,9 A a **empate** (+0,1 A): a conclusão muda. E018: 11,2 → 12,0 kPa, alerta igual. Injeção: ciclo de 86 → 80 ms, 9,6 → 8,9 mm³. Vereditos da E012 e da E018 iguais. A expectativa acertou |
| 01/01/2027 | P66 · Redução primária pelos dentes (regra escrita antes, no mesmo commit; só verificação) | `trans.primaria`: 3,272 → 72/22 (3,2727…) | Saídas mudam até 0,03 %: E004 1489,2 → 1489,5 N; E005 11,248 → 11,247 s; E010 −9,202 → −9,205 mm; E013 0,5569 → 0,5568; E017 igual; E019 31,683 → 31,681 km/l. Nenhum veredito mudou. A expectativa acertou |
| 01/01/2027 | P67 · Ventoinha com a moto parada (regra escrita antes de julgar, no mesmo commit; só verificação) | nenhuma | **Passou na primeira rodada**: três de três juízes dizem que ela gira com a moto parada e o líquido quente (perto de 98 °C), e para que serve. Só a Q5 e só com os passos 6 e 7. Críticas que ficaram: a temperatura de ligar não está marcada no desenho, as setas do vento e as da ventoinha são iguais, e o rosa marca roda, pá e giro |
| 01/01/2027 | Forma (P99, tampa com duto) | regra escrita antes de gerar e de julgar; margem de 3,5 inalterada | Não passou: 3,4 e, depois da correção, 3,3 (versão anterior: 2,8). O duto foi de 25 % mais curto para 7 % mais curto do que na foto |
| 01/01/2027 | P51 · Fontes da manutenção contra os PDFs (conferência, sem modelo) | nenhuma | Quatro juízes sem contexto conferiram 251 itens: 56 tinham divergência (página errada, trecho sem apoio, outra variante), nenhum torque estava errado, e três instruções estavam: o pino das pastilhas traseiras, os parafusos da tampa do filtro de ar e o óleo atribuído ao manual BR. Um quinto juiz releu os 61 itens mudados e achou mais 9 ajustes, feitos |
| 01/01/2027 | P105 · Detalhes do passo da ventoinha (regra escrita antes de julgar, no mesmo commit; só verificação) | nenhuma | **Passou na primeira rodada**, três de três (tela larga clara, larga escura e celular): liga a 98 °C, pela marca do termômetro (certeza de 88 a 93 %); riscos brancos são o vento da moto andando (65 a 88 %) e flechas verde-água o ar que a ventoinha puxa (85 a 92 %). O vento no celular foi o menos certo. Críticas que ficaram: os riscos não mostram bem o sentido, não há marca de quando ela desliga, e a tira mostra vento com o sinal já vermelho, porque a moto ainda freia |
| 01/01/2027 | P79 · Tensor: garras, anel de trava, fundo e haste que não gira (regra escrita antes, em commit próprio; só verificação) | nenhuma | Rodada única. Três de três explicam por que a haste não gira; média 3,61 contra 3,33 da P77; fundo 3 a 0. **Não passou** na boca: preferência 1 a 2, garras grossas 0 de 3 e anel embutido 0 de 3. A forma nova ficou, como a regra previa, com a falha escrita |
| 01/01/2027 | P109 · Tensor, vista da boca com a câmera da foto (regra escrita antes, commit ed4bfc6; só verificação) | nenhuma | Rodada única. Boca: três de três escolhem a nova entre três formas, média 3,67 (P79 2,83; P77 2,50): passou. Fundo 4,17 contra 3,17 e de lado 3,50 contra 3,00, 3 a 0 nas duas: passou. Sulco, borda do flange e proporção do fundo, 3 de 3 cada. **Não passou** um item: anel de trava sem degraus, 1 de 3. A forma nova ficou, como a regra previa. As fotos são as mesmas da modelagem |

| 01/01/2027 | P94 · Capa do tanque, terceira rodada (regra escrita antes, commit 45cbc63; só verificação) | nenhuma | Nova 3,5 e 3,5 (antiga 3,0 e 3,0), na meta; folga do tanque igual ou melhor em cada parte; silhueta do giro igual (0,9098, câmeras paradas) |
| 01/01/2027 | P92, grupo A · Tampa central, moldura da rabeta, aba do painel e defletores (regra escrita antes, commit f8283ee; só verificação) | nenhuma | Só os defletores chegaram à meta (3,67); tampa central 3,33, moldura 3,0 e aba 2,67 entram com o motivo na ficha |
| 01/01/2027 | P53 · Embreagem com as cotas publicadas dos discos (regra escrita antes, commit b206089; só verificação) | nenhuma; nenhum fato mudou | Passou na segunda rodada: fricção 4,17 e aço 3,83 (na primeira), cubo 3,5 e anéis 4,5. Os dentes do aço ficam nos 40,9 a 43,7 mm da foto da UG2, e não nos 42,75 a 45,25 da peça da KTM. Platô abaixo da meta: 2,0 e 2,83 |
| 01/01/2027 | P110 · Platô da embreagem (regra escrita antes, commit 3f4f2c6; só verificação) | nenhuma; nenhum fato mudou | Passou na segunda rodada, no limite: face do motor 3,5 (3,33 na primeira; forma anterior, 2,0). Face das torres, sem foto: 2,83 de plausibilidade |
| 01/01/2027 | P101 · Admissão inclinada (regra escrita antes, commit 68474cb; só verificação) | nenhuma; fato novo `injecao.admissao_inclinacao` | Inclinação medida em quatro figuras: 30° (26 a 34); o desenho usa 26°. Geometria, vizinhos e câmeras passam. **Tampa com o duto não passou:** 2,97 contra 3,5 (forma da P99, 2,27) |
| 01/01/2027 | P116 · Lugar do motor no 3D (regra escrita antes, commit 005257b; só verificação) | nenhuma; fato novo `motor.virabrequim_altura`; `motor.inclinacao_cilindro` de 0,35 para 0,1745 rad | Virabrequim 20 mm mais baixo e cilindro a 10°, por sete figuras. Pares que se tocam: 104 para 101. Tampa do filtro com o duto passou na segunda rodada, no limite: 3,53 (3,47 na primeira; forma da P101, 2,73) |
| 01/01/2027 | P126, direção por dentro | regra escrita antes de modelar e de julgar; só verificação | Forma 3,75 (passa); entendimento passa na segunda rodada, com a correção permitida. Cáster e trail continuam os da carburada; o ângulo do batente continua calculado pelo raio de giro |
| 01/01/2027 | P127, aula Quadro e direção (regra escrita antes, commit a7fdc45; só verificação) | nenhuma; nenhum fato mudou | Seis juízes acertam as sete perguntas; texto 3,67 e desenho 3,33 na segunda rodada. Item 6 em parte: só o perimetral é torcido. Aula 16 passa de 111 para 85 mm de trail, o do manual da carburada |

| 01/01/2027 | P114 · Copos das molas do cubo (regra escrita antes, commits f8ae80f, 6ae5ef2 e 7639931; só verificação) | nenhuma; nenhum fato mudou | Construção confirmada por quatro de cinco leitores; a profundidade (8 mm) é suposta. Juízes abaixo da meta nas duas rodadas: cubo 2,67 e 3,17, platô 2,67 e 2,67 |
| 01/01/2027 | P118 · Embreagem assistida e deslizante em 3D (regra escrita antes, commits f8ae80f e 7639931; só verificação) | nenhuma; nenhum fato mudou | Sentido das rampas preso ao giro do cubo por teste; três de três juízes explicam acelerar e reduzir só pelas telas. Ângulo, folga e afastamento supostos, sem número na tela |

| 01/01/2027 | P122 · Altura da casca (regra escrita antes, commit d101edd; só verificação) | emenda antes de mexer em malha: as pontas dos eixos entraram no ajuste das câmeras | Lados da casca 10 a 16 mm altos, porque as câmeras da montagem erravam a elevação; topo no lugar. Corrigidos quadro, carcaça e escape. Motor de dentro × carcaça: 20 para 4,6 mm. Silhueta: 0,9126 para 0,9173 |
| 01/01/2027 | P130 · Cubo e platô da embreagem, acabamento (regra escrita antes, commits aa1b1f3 e 191e5d7; só verificação) | emenda antes de mudar a forma: o cubo passou a ser julgado contra fotos do próprio YJP88009, achadas na busca; nenhum fato mudou | Passou na primeira rodada: cubo 3,67 (dentes 4,0; aba 3,33; anterior 3,33 e 2,5), platô 3,5, no limite (anterior 3,0). Três de três preferem a nova nas quatro vistas. Silhueta do cubo um pouco menor (0,903 contra 0,915) |
| 01/01/2027 | P113 · Tensor, acabamento (regra escrita antes, commit aa1b1f3; só verificação) | nenhuma | Rodada única. Nova contra P109: boca 4,0 e 3,5, fundo 4,0 e 2,83, de lado 3,67 e 3,33, 3 a 0 nas três. Garras, rebaixo, rasgos e ângulo passaram. **Não passou** o anel de trava: 0 de 3 o dão por limpo. A forma nova ficou, com a falha escrita |
| 01/01/2027 | P133, rigidez da mola do garfo (sem dado publicado; só verificação) | nenhuma; `garfo.rigidez` fica em 14 N/mm no par de pernas, faixa de 9 a 22, suposto | A Aula 16 usava 28 N/mm, também no par; passa ao fato, com pré-carga suposta de 600 N que mantém o sag em 30 %. Mergulho da aula a 6 m/s²: de 23 para 45 mm. E009, E010 e casos de referência não mudam. Nenhuma fonte dá a constante (`docs/fontes-sites.md`) |
| 01/01/2027 | P135 · Tampa da embreagem, troca, radiador, balança e tambor (regra escrita antes, commit 9261e85; só verificação) | nenhuma | Troca livre da cesta e da bomba; radiador a 32 mm (29 e 35 nas fotos); balança 3,5, radiador 4,0 na segunda rodada. **Não passaram:** emblema da tampa a 157 mm, para 143 ± 7, e a forma da troca, 3,0 |
