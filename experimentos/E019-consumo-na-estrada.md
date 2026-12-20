# E019 · Consumo na estrada: quantos km/l e qual a autonomia (validação fraca)

Página: aba **E019**. Modelo: [`ref/modelos/consumo.py`](../ref/modelos/consumo.py) e [`lab/src/modelos/consumo.ts`](../lab/src/modelos/consumo.ts). Leva 3 da F7.

**Modelo:**
- **Força de estrada:** rolamento + arrasto, na moto testada pela Autocar (configuração da E005, carburada, 145 kg + piloto), com o CdA recalibrado na velocidade máxima.
- **Potência e combustível:** a potência pedida ao motor vezes um consumo específico de cruzeiro tirado da literatura (380 g/kWh, de 320 a 460).
- **Velocidade de estrada:** suposta em 80 km/h (de 70 a 90).

## Suas previsões (antes de abrir a aba)

1. **A 80 km/h constantes, quantos km por litro a moto faz?**
   - Previsão: ___ km/l
2. **Com os 12 L do tanque, quantos km dá para rodar nessa velocidade?**
   - Previsão: ___ km
3. **Quanto o consumo piora de 80 para 120 km/h, e por quê?**
   - Previsão: ___

**Próxima pergunta (sua):** ___

### Perguntas do 3D (página **F5 · Injeção no lugar**, `#F5-INJ`)

Responda antes de abrir a página. Ela mostra o caminho da gasolina (tela e bomba no fundo do tanque → mangueira de alta pressão → injetor) e o do ar (caixa do filtro → corpo de borboleta → luva → cabeçote), e converte o combustível que este modelo pede em vazão, gasolina por ciclo e ar por ciclo.

4. **A 80 km/h em 6ª, quantos milímetros cúbicos de gasolina o injetor solta a cada ciclo? (Uma gota d'água tem uns 50 mm³.)**
   - Previsão: ___ mm³
5. **A bomba entrega 110 ml em 10 s. Quantas vezes isso é o que o motor queima em estrada? Para onde vai o resto?**
   - Previsão: ___
6. **Em cruzeiro a 80 km/h, o cilindro enche quanto do seu volume de ar? A borboleta está mais perto de fechada ou de aberta?**
   - Previsão: ___ %

## Validação (regra escrita antes, commit 6648b97)

- **Dado:** 41,1 km/l na estrada (Autocar India, 2012, carburada), sem velocidade nem método declarados.
- **Resultado:**
  - base de **31,7 km/l a 80 km/h**;
  - faixa RSS de 23,1 a 42,0 km/l;
  - Monte Carlo (90 %) de 24,7 a 40,4 km/l.
- **Veredito: passa pela regra, mas fraco.** O publicado cai na faixa, na ponta de cima, e fica acima do percentil 95 do Monte Carlo.
- **A expectativa escrita antes errou:** previa 35 a 50 km/l, e saiu 31,7.
- **O que mais pesa:** a velocidade do teste, que não se conhece (de 26 a 39 km/l), e o consumo específico de livro (de 26 a 38 km/l). Se a Autocar rodou a ~70 km/h, o modelo chega perto.
- **Correção registrada:** antes do primeiro commit, o consumo específico tinha entrado com erro de conversão de unidade (3,8 × 10⁻⁷ em vez de 1,056 × 10⁻⁷ kg/J). Foi corrigido como conversão, não como ajuste.

## Resultado (base)

| Velocidade | km/l | Potência pedida | Autonomia (12 L) |
|---|---|---|---|
| 80 km/h | 31,7 | 5,0 kW | 380 km |
| 120 km/h | 15,5 | 15,2 kW | ~190 km |

**Limite:** abaixo de ~50 km/h o modelo exagera o km/l, porque o consumo específico real piora muito em carga leve e aqui ele é constante.

---

## Verificação do Claude (não leia antes de responder)

<details><summary>Abrir</summary>

1. **~32 km/l** pelo modelo. A revista mediu 41 km/l, provavelmente andando mais devagar.
2. **~380 km.**
3. **O consumo cai quase pela metade (de ~32 para ~16 km/l).** A potência para vencer o ar cresce com o cubo da velocidade: de 80 para 120 km/h, a potência total triplica.
4. **~14 mm³ (10,5 mg), menos de um terço de uma gota.** Pelo modelo, a 80 km/h o motor queima 42 ml/min; em 6ª ele gira a ~5960 rpm, ou seja, ~50 ciclos por segundo (uma injeção a cada 2 voltas). 42 ml/min ÷ 50 ciclos/s ≈ 14 mm³. A ECU dosa isso pelo tempo em que a agulha fica aberta (1,5 a 10 ms, manual da FI); para converter em tempo falta a vazão do injetor, que nenhuma fonte achada dá (P26).
5. **~16 vezes (660 ml/min livre contra 42 ml/min).** O resto volta ao tanque pelo regulador de pressão do módulo, que segura a linha em 2,5 a 2,9 bar. A sobra serve para a pressão não cair na aceleração plena (o consumo a 120 km/h já é ~3 vezes o de 80) e para a gasolina circular e arrefecer a bomba, que fica submersa (daí o "mantenha pelo menos 3 L" do manual BR, p. 31). Cuidado: os 110 ml em 10 s são da bomba livre, sem pressão na saída; contra 2,5 bar ela entrega menos.
6. **~58 %.** Com a mistura estequiométrica da gasolina C (13,2 kg de ar por kg de gasolina; a sonda lambda corrige para ela em cruzeiro), os 10,5 mg de gasolina pedem ~139 mg de ar, e o cilindro de 199,5 cm³ cheio de ar a 1,2 kg/m³ leva ~240 mg. Isso não quer dizer a borboleta 58 % aberta: o fluxo cresce depressa nos primeiros graus e depois quase para, então ela fica bem mais perto de fechada. O ângulo que a página desenha só acompanha o enchimento (desenho, não modelo). Só verificação: o enchimento herda a incerteza do consumo específico da E019 (320 a 460 g/kWh).

</details>
