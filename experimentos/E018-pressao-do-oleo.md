# E018 · Lubrificação: a pressão do óleo quente em marcha lenta e a luz do painel (validação fraca)

Página: aba **E018**. Modelo: [`ref/modelos/lubrificacao.py`](../ref/modelos/lubrificacao.py) e [`lab/src/modelos/lubrificacao.ts`](../lab/src/modelos/lubrificacao.ts). Leva 2 da F7.

**Modelo:**
- **Bomba e vazamento:** a vazão da bomba de engrenagens é proporcional à rotação, e o óleo vaza pelos mancais em regime laminar. Então a pressão é proporcional à viscosidade × rotação.
- **Calibração:** pelo teste do manual, 60 a 100 kPa a 1300–1500 rpm com o óleo a 50 °C (manual da carburada); a conta usa 80 kPa a 1400 rpm, o meio das duas faixas.
- **Marcha lenta:** 1500 ± 100 rpm, do manual do usuário da UG2 (P60). É outro dado, e não muda a calibração.
- **Viscosidade do SAE 20W-50:** equação de Walther (ASTM D341), ajustada em 160 cSt a 40 °C e 18,5 cSt a 100 °C (catálogo).
- **Luz de óleo (P07):** o interruptor indica pressão baixa abaixo de ~0,9 bar (0,9 a 1,1 bar no manual da FI de 2014), mas o painel só pisca acima de 3500 rpm com o líquido entre 50 e 60 °C (manual da FI, PDF p. 140; a carburada usa 1 bar e 55 a 65 °C, Service Station Manual p. 215). A temperatura do líquido é tomada igual à do óleo. Até a P07, o interruptor era suposto em 30 kPa, sem janela.

## Suas previsões (antes de abrir a aba)

1. **Partindo dos 60 a 100 kPa do manual com o óleo a 50 °C, quanto sobra com ele a 110 °C, em marcha lenta?**
   - Previsão: ___ kPa
2. **O alerta de pressão baixa acenderia?**
   - Previsão: ___
3. **Por que a pressão cai tanto com a temperatura?**
   - Previsão: ___

**Próxima pergunta (sua):** ___

### Perguntas do 3D (página **F5 · Lubrificação no lugar**, `#F5-OLEO`)

Responda antes de abrir a página. Ela mostra o caminho do óleo nas peças (cárter → tela → bomba → filtro → virabrequim, cabeçote e câmbio), os rotores girando com o motor e a pressão no interruptor pelo mesmo modelo desta E018.

4. **A tela (malha grossa) fica antes da bomba e o filtro de papel (fino) fica depois. Por que nessa ordem, e não o contrário?**
   - Previsão: ___
5. **O interruptor de pressão fica no cabeçote, no fim do caminho e no ponto mais alto. Por que ali, e não logo na saída da bomba?**
   - Previsão: ___
6. **A bomba é de deslocamento: cada volta empurra o mesmo volume. O que a válvula de alívio faz com o óleo frio e o giro alto, e por que ela não muda a conta desta E018 em marcha lenta?**
   - Previsão: ___

## Resultado (base)

- **A 110 °C, em marcha lenta, sobram 12 kPa**, 15 % dos 80 kPa do teste do manual. A viscosidade cai de 100 para 14,5 cSt.
- **Expectativa escrita antes:** "menos de um terço da fria". Acertou.
- **Sensibilidade:**
  - faixa RSS: de 7,8 a 16,9 kPa;
  - Monte Carlo (90 %): de 8,8 a 16,2 kPa;
  - pesam a temperatura do cenário e a pressão do manual.
- **O que a P60 mudou (01/01/2027):** a marcha lenta passou de 1400 ± 50 rpm (FI anterior) para 1500 ± 100 rpm (UG2). A pressão quente foi de 11,2 para **12,0 kPa**, na razão das rotações; a faixa RSS era de 7,4 a 15,7 kPa, e o Monte Carlo, de 8,2 a 15,0. O alerta continua sem acender, e a validação (a 3500 rpm) não mudou: 131 kPa, faixa de 90,6 a 163,8. A expectativa escrita antes acertou.
- **Conflito (resolvido pela P07, 20/12/2026):** com o interruptor suposto em 30 kPa e sem janela, o alerta acendia no quente em **100 % dos sorteios**, e numa moto saudável ele não acende. A explicação que este caderno achava mais provável (o interruptor fecharia em ~5 a 10 kPa) **estava errada**: pelo manual da FI o interruptor fica em ~0,9 a 1,1 bar, ainda mais alto. O alerta não acende porque o painel só confere a pressão numa janela (acima de 3500 rpm, líquido entre 50 e 60 °C), e a marcha lenta quente fica fora dela.
  - **Antes:** pressão quente 11,2 kPa; limite 30 kPa (suposto); alerta: **sim**.
  - **Depois** (na P07, ainda a 1400 rpm): pressão quente 11,2 kPa (igual: a física não mudou); limite 90 kPa (documento); o interruptor indica pressão baixa, mas fora da janela; alerta: **não**.

## Validação (regra escrita antes, em `docs/margens.md`, commits f239ea6 e 5bfe386; validação fraca)

- **Dado:** o painel só pisca abaixo de 0,9 bar acima de 3500 rpm com o líquido entre 50 e 60 °C. Leitura: num motor saudável, a pressão no topo dessa janela fica acima de 0,9 bar. Nenhum desses números entrou na calibração.
- **Previsão:** pressão a 60 °C e 3500 rpm. **Passa** se toda a faixa RSS ficar acima de 90 kPa.
- **Resultado:** base de **131 kPa**; faixa RSS de **90,6 a 163,8 kPa**; Monte Carlo (90 %) de 100,6 a 146,4 kPa, com 0,4 % dos sorteios abaixo de 90 kPa.
- **Veredito: passa, por 0,6 kPa.** O que puxa a ponta de baixo é a pressão do manual a 50 °C (60 kPa dá 98 kPa) e o topo da janela (65 °C, da carburada, dá 108 kPa).
- **A expectativa escrita antes errou por cima:** previa ~150 kPa. A viscosidade a 60 °C é 65 % da de 50 °C, não 75 %.
- **Por que é fraca:** o dado é um limite (uma desigualdade) e a leitura "motor saudável não pisca" é inferência; a calibração é da carburada e o dado é da FI de 2014. A nota de treinamento da FI USD 2023 (p. 134) descreve outra condição, sem pressão (luz acesa fixa acima de 4500 rpm com o líquido abaixo de 50 °C por mais de 30 s), que não entrou.

---

## Verificação do Claude (não leia antes de responder)

<details><summary>Abrir</summary>

1. **~12 kPa**, pouco mais de um sétimo da pressão do teste.
2. **Não, mas por outro motivo que não a pressão.** Os 12 kPa ficam bem abaixo dos ~0,9 bar do interruptor: ele indica pressão baixa. Só que o painel só confere a pressão acima de 3500 rpm com o líquido entre 50 e 60 °C (manual da FI). Em marcha lenta e quente, a moto está fora dessa janela, e a luz não pisca. A janela existe justamente porque a pressão em marcha lenta quente é baixa em qualquer motor saudável: sem ela, a luz acenderia em todo semáforo.
3. **Porque a viscosidade do óleo cai ~7 vezes entre 50 e 110 °C.** Com a bomba empurrando a mesma vazão pelas folgas dos mancais, a pressão cai junto.
   - Por isso a pressão de teste do manual vem com a temperatura do óleo (50 °C) junto.
   - Também é por isso que um óleo de viscosidade errada muda a luz do painel.
4. **Porque a bomba aspira e o papel precisa de pressão.** A tela só segura o que poderia quebrar a bomba (rebarbas, pedaços) e quase não oferece resistência; do lado da sucção a bomba só tem a pressão do cárter para puxar o óleo, e um papel ali a faria aspirar ar (cavitar). O papel, fino, fica depois: a bomba empurra o óleo através dele, e ele protege os mancais do que é pequeno. Por isso a tela se lava e o papel se troca.
5. **Porque é o fim do caminho.** A pressão cai ao longo das galerias e das folgas; se ainda há pressão no cabeçote (o ponto mais alto e mais longe), o óleo chegou a todo lugar antes. É também ali que o manual liga o manômetro no teste (p. 7-13). A E018 trata a pressão como uma só em todo o circuito: é uma simplificação.
6. **Abre e solta o excesso.** Nenhum manual diz onde esse óleo acaba: o fluxograma do manual de serviço da carburada (p. 7-4) só desenha uma seta saindo da válvula, para o lado da entrada da bomba. Pode voltar à entrada da bomba ou cair no cárter; a página da lubrificação supõe a entrada. Com o óleo frio e grosso e o giro alto, a bomba empurraria mais do que as folgas deixam passar, e a pressão subiria até forçar as vedações e o filtro; a válvula limita a pressão. Em marcha lenta e quente a pressão do modelo (~12 kPa) fica muito abaixo de qualquer abertura plausível, então a válvula fica fechada e a conta da E018 não muda. O manual não dá a pressão de abertura.

</details>
