# E011 · A moto inteira em 3D: equilíbrio, contraesterço, weave e wobble (D3)

Página: aba **E011** do laboratório. O modelo é [`ref/modelos/moto3d.py`](../ref/modelos/moto3d.py), com o espelho em [`lab/src/modelos/moto3d.ts`](../lab/src/modelos/moto3d.ts). Os autovalores saem de [`ref/modelos/autoval.py`](../ref/modelos/autoval.py) (QR de Francis, só biblioteca padrão). Os casos Python × TypeScript estão em `dados/casos/e011-moto3d.json`.

**É o D3 do plano.** O modelo tem:
- direção revoluta;
- garfo telescópico prismático, com mola e amortecedor;
- balança revoluta;
- monoshock com a geometria de fixação (montagem direta, confirmada na prancha 28 do catálogo; ponto da mola medido na foto do manual; olhal de baixo a ~12 cm do pivô pelo desenho, com o conflito de plausibilidade registrado na E010);
- contato pneu-solo como força do modelo de pneu.

**Modelo (não linear, 3D).** A cadeia de corpos é:
- **quadro com motor e piloto:** seis graus de liberdade;
- **balança e roda traseira:** a balança gira no pivô;
- **direção:** gira no eixo de direção;
- **garfo e roda dianteira:** a parte de baixo desliza no eixo da direção.

As rodas são toros (raio da roda e raio da coroa do pneu) e giram livres. Os pneus funcionam assim:
- força normal por mola radial, que só empurra;
- força longitudinal pelo escorregamento;
- força lateral por deriva e camber, com relaxação;
- tudo limitado por μN.

As equações saem do princípio de D'Alembert projetado nos Jacobianos (Kane) e são integradas por RK4. Os modos (capsize, weave, wobble) vêm da linearização da moto em pé e reta. O bloco lateral se separa do plano lateral por simetria.

## Suas previsões (antes de abrir a aba)

1. **Andando reto a 72 km/h, de mãos soltas, a NS200 se endireita sozinha ou cai devagar para um lado?**
   - Previsão: ___ · por quê: ___
2. **Para começar uma curva à direita, para que lado o guidão vai no primeiro instante?**
   - Previsão: ___
3. **Acima de que velocidade o guidão da NS200 começa a balançar sozinho (wobble), sem amortecedor de direção?**
   - Previsão: ___ km/h · o que mais pesa: ___

**Próxima pergunta (sua):** ___

## Verificações (o que os testes cobram)

| Verificação | Resultado |
|---|---|
| Parada e em pé, equilíbrio igual ao da E010 (cargas, arfagem, balança, garfo) | igual a 10⁻⁹ |
| Sem atrito nos pneus e sem amortecimento, a energia se conserva | variação < 10⁻⁸ em 0,3 s, com a moto rolando, guinando e esterçando |
| **Limite de pneu rígido = Whipple** (benchmark de Meijaard et al., 2007, o mesmo da E008) | autovalores laterais a 2, 4, 6 e 8 m/s a menos de 10⁻³; velocidade de weave 4,2926 m/s (Whipple: 4,2924) |
| Contraesterço | um toque para virar à esquerda faz a moto inclinar e virar à direita |
| Frequências da NS200 | weave de 1,5 a 3,5 Hz e wobble de 6 a 10 Hz entre 72 e 144 km/h; o wobble amortece menos com a velocidade |
| Python × TypeScript | 8 casos: equilíbrio, derivadas num estado inclinado, simulação com toque no guidão, modos, benchmark e curva do monoshock |

O limite de Whipple é o teste que importa. O modelo 3D e o da E008 não compartilham nenhuma linha de código: um integra corpos e forças de pneu, o outro usa as matrizes lineares publicadas. Com pneus duros, os dois dão os mesmos autovalores.

Uma armadilha apareceu no caminho e está registrada no código: a guinada ψ parecia cíclica, mas não é. As velocidades ẋ e ẏ estão nos eixos do mundo, e girar ψ com elas fixas muda a deriva dos pneus. Tirar ψ da linearização dava autovalores errados em velocidade.

## Resultado (base)

| Velocidade | Capsize | Weave | Wobble |
|---|---|---|---|
| 50 km/h | cai devagar (+0,85/s) | 1,25 Hz, amortece (−3,9/s) | 7,6 Hz, amortece muito (−18/s) |
| 72 km/h | cai devagar (+0,61/s, dobra em 1,1 s) | 1,89 Hz (−4,2/s) | 7,6 Hz (−10/s) |
| 100 km/h | cai devagar (+0,45/s) | 2,43 Hz (−3,2/s) | 7,7 Hz (−4,9/s) |
| 130 km/h | cai devagar (+0,34/s) | 2,74 Hz (−2,3/s) | 7,9 Hz (−1,2/s) |

- **Wobble instável acima de ~142 km/h.** É perto da máxima da NS200 (~136 km/h nos testes).
- O que mais pesa no wobble é o amortecimento da direção (`dir.amortecimento`, uma suposição):

  | Amortecimento | Wobble fica instável acima de |
  |---|---|
  | 0,5 N·m·s/rad | 125 km/h |
  | 1 N·m·s/rad | 131 km/h |
  | 2 N·m·s/rad (base) | 142 km/h |
  | 4 N·m·s/rad | 168 km/h |
  | 8 N·m·s/rad | 235 km/h |

**01/01/2027 (P121 e P111):** o pinhão, o pivô e o comprimento da balança passaram a ser os das fotos do giro. A conta não mudou, e o resultado também não: os modos mudam na quinta casa (wobble a 130 km/h de −1,18496 para −1,18494 /s) e o limite continua em 142 km/h. Em linha reta e sem acelerar, a corrente não puxa.

## Sensibilidade e Monte Carlo (página Sensibilidade)

- **Saída medida:** o crescimento do wobble a 130 km/h, de mãos soltas.
- **Base:** −1,18 /s, ou seja, amortece.
- **Faixa RSS:** de −7,3 a +4,4 /s.
- **Monte Carlo pela fonte:** de −6,4 a +3,1 /s; em **37 % dos sorteios o wobble já cresce a 130 km/h**.
- **O que mais pesa, nesta ordem:** o amortecimento da direção, o comprimento de relaxação do pneu, a inércia de giro da roda dianteira e a rigidez de deriva. São três suposições e um dado de literatura.

## Limites

- **Pneus:** modelo linear de deriva e camber, saturado em μN. Não há momento auto-alinhante nem trail pneumático, e a relaxação é igual nos dois pneus.
- **Quadro rígido:** sem flexão de quadro nem de garfo, que no mundo real mexem bastante no wobble e no weave.
- **Piloto:** rígido no quadro e de mãos soltas. Ele não se inclina nem segura o guidão; o "toque" é um torque dado.
- **Ar:** sem arrasto. A velocidade é mantida por um controle simples na roda traseira.
- **Linearização:** só em pé e reto. Em curva, o capsize e o weave mudam.

---

## Verificação do Claude (não leia antes de responder)

<details><summary>Abrir</summary>

1. **Cai devagar.**
   - O capsize da NS200 é levemente instável em todas as velocidades do gráfico: dobra a inclinação em ~1,1 s a 72 km/h e em ~2 s a 130 km/h.
   - É o normal em moto de verdade, e o piloto corrige sem perceber.
   - A bicicleta do benchmark se endireita sozinha numa faixa de velocidade (E008). A moto não, por causa dos pneus largos (o contato anda de lado quando inclina) e da relação entre trail e massa.
2. **Para a esquerda.**
   - Empurrar o guidão para a esquerda faz a frente sair de baixo da moto. Ela inclina para a direita e a curva sai à direita.
   - No gráfico do toque, o guidão vai uns 0,6° para a esquerda, o rumo vira ~1° para a esquerda e depois passa para a direita, enquanto a inclinação cresce para a direita.
3. **~142 km/h na base**, mas a dúvida é grande: de 125 a 235 km/h, conforme o atrito na direção.
   - Em 37 % dos sorteios do Monte Carlo o wobble já cresce a 130 km/h.
   - O que mais pesa é o amortecimento da direção, depois a relaxação do pneu e a inércia da roda dianteira.
   - A frequência fica perto de 8 Hz, típica de wobble.
   - Por isso muitas motos esportivas têm amortecedor de direção: ele empurra esse limite para longe.

</details>
