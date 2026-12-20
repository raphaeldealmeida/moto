# E018 · Lubrificação: a pressão do óleo quente em marcha lenta (só verificação)

Página: aba **E018**. Modelo: [`ref/modelos/lubrificacao.py`](../ref/modelos/lubrificacao.py) e [`lab/src/modelos/lubrificacao.ts`](../lab/src/modelos/lubrificacao.ts). Leva 2 da F7.

**Modelo:**
- **Bomba e vazamento:** a vazão da bomba de engrenagens é proporcional à rotação, e o óleo vaza pelos mancais em regime laminar. Então a pressão é proporcional à viscosidade × rotação.
- **Calibração:** pelo teste do manual, 60 a 100 kPa a 1300–1500 rpm com o óleo a 50 °C (manual da carburada).
- **Viscosidade do SAE 20W-50:** equação de Walther (ASTM D341), ajustada em 160 cSt a 40 °C e 18,5 cSt a 100 °C (catálogo).
- **Interruptor de pressão baixa:** suposto em 30 kPa (15 a 50).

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

- **A 110 °C, sobram 11 kPa**, 14 % da pressão fria. A viscosidade cai de 100 para 14,5 cSt.
- **Expectativa escrita antes:** "menos de um terço da fria". Acertou.
- **Sensibilidade:**
  - faixa RSS: de 7,4 a 15,7 kPa;
  - Monte Carlo (90 %): de 8,3 a 15,0 kPa;
  - pesam a temperatura do cenário e a pressão do manual.
- **Conflito (em aberto):** em **100 % dos sorteios** a pressão fica abaixo do limite suposto do interruptor, então o alerta acenderia no quente. Numa moto saudável, ele não acende. Explicações possíveis:
  1. o interruptor fecha bem mais baixo (~5 a 10 kPa), o mais provável;
  2. a pressão não cai proporcional à viscosidade, porque a bomba também vaza menos e o óleo engrossa nos mancais mais frios.

---

## Verificação do Claude (não leia antes de responder)

<details><summary>Abrir</summary>

1. **~11 kPa**, um sétimo da fria.
2. **Pelo modelo, sim; na vida real, não.** O conflito mostra que o interruptor deve fechar em pressão bem mais baixa do que a suposta.
3. **Porque a viscosidade do óleo cai ~7 vezes entre 50 e 110 °C.** Com a bomba empurrando a mesma vazão pelas folgas dos mancais, a pressão cai junto.
   - Por isso a pressão de teste do manual vem com a temperatura do óleo (50 °C) junto.
   - Também é por isso que um óleo de viscosidade errada muda a luz do painel.
4. **Porque a bomba aspira e o papel precisa de pressão.** A tela só segura o que poderia quebrar a bomba (rebarbas, pedaços) e quase não oferece resistência; do lado da sucção a bomba só tem a pressão do cárter para puxar o óleo, e um papel ali a faria aspirar ar (cavitar). O papel, fino, fica depois: a bomba empurra o óleo através dele, e ele protege os mancais do que é pequeno. Por isso a tela se lava e o papel se troca.
5. **Porque é o fim do caminho.** A pressão cai ao longo das galerias e das folgas; se ainda há pressão no cabeçote (o ponto mais alto e mais longe), o óleo chegou a todo lugar antes. É também ali que o manual liga o manômetro no teste (p. 7-13). A E018 trata a pressão como uma só em todo o circuito: é uma simplificação.
6. **Abre e devolve o excesso ao cárter.** Com o óleo frio e grosso e o giro alto, a bomba empurraria mais do que as folgas deixam passar, e a pressão subiria até forçar as vedações e o filtro; a válvula limita a pressão. Em marcha lenta e quente a pressão do modelo (~11 kPa) fica muito abaixo de qualquer abertura plausível, então a válvula fica fechada e a conta da E018 não muda. O manual não dá a pressão de abertura.

</details>
