# Margens de aceitação

Fixadas na F0, em 19/12/2026, **antes de qualquer resultado**. Os números ficam em código ([`lab/src/margens.ts`](../lab/src/margens.ts)), e os testes usam esse arquivo; esta página explica cada um. Mudar uma margem exige uma linha no histórico abaixo, com o motivo. Afrouxar uma margem para um resultado passar não é motivo.

| Frente | Margem | Onde é conferida |
|---|---|---|
| Python × TypeScript, modelos ativos | diferença relativa ≤ 10⁻⁶ (absoluta ≤ 10⁻⁹ perto de zero) | `lab/test/*.test.ts`, contra `dados/casos/*.json` |
| Referência Python não mudou sem querer | o arquivo de casos versionado é idêntico ao gerado | CI: `ref/gerar_casos.py` e `git diff --exit-code` |
| Verificação à mão | simulação e conta do caderno com a mesma ordem de grandeza (razão até ≈ 3,2) | caderno de cada experimento |
| Geometria L1 | erro de reprojeção ≤ 2% do comprimento da peça | F5, por peça |
| D2, benchmark de Whipple | matrizes, autovalores e velocidades de weave e capsize com diferença relativa ≤ 10⁻⁹ dos publicados (obtido: ~10⁻¹⁴) | `lab/test/fisica.test.ts`, E008 |
| Validação de desempenho | o valor publicado cai dentro da faixa de sensibilidade do modelo; dado de calibração não conta | experimentos com `valida` em `dados/experimentos.json`. Situação em 19/12/2026: E003 coerente (modelo ideal 7 % mais curto que o teste de 80 a 0); E005 **falhou** (0 a 100 em 11,6 s contra 9,6 a 11,3 s) |
| Comportamento lateral da NS200 | só qualitativa: modos presentes e faixa de velocidade plausível | E008 |

## Por que estes números

- **10⁻⁶ entre Python e TypeScript:** os dois fazem as mesmas contas em ponto flutuante de 64 bits; diferenças acima disso indicam fórmula diferente, não arredondamento. Quando houver integração numérica, a margem pode precisar de outra justificativa, que será escrita aqui antes.
- **Ordem de grandeza na conta à mão:** a conta à mão simplifica de propósito. Ela serve para pegar erro de unidade, de sinal ou de fator 10, não para conferir a terceira casa.
- **10⁻⁹ no benchmark:** o artigo publica os autovalores com muitos algarismos significativos, e várias implementações independentes os reproduzem bem abaixo disso.

## Histórico

| Data | Margem | Mudança | Motivo |
|---|---|---|---|
| 19/12/2026 | todas | criação | F0 |
| 19/12/2026 | Python × TypeScript | nenhuma; registro | Os modelos com integração no tempo e decisões discretas (arrancada com trocas, roda, ABS) também ficaram dentro de 10⁻⁶ (na prática, iguais a 10⁻¹²). Uma margem mais folgada para eles chegou a ser escrita e foi retirada, por não ser necessária |
