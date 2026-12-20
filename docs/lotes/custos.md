# Custo dos lotes da F8

Medido no registro da sessão do Claude Code (`~/.claude/projects/.../<sessão>.jsonl`): soma do campo `usage` de cada resposta do modelo, da mensagem que dispara o lote até a última resposta dele. Tempo é o relógio entre essas duas mensagens.

## Lote 1 · trem de força (piloto), 20/12/2026

| Medida | Valor |
|---|---|
| Modelo | Claude Opus 5.5, uma sessão, sem subagentes |
| Tempo | 14 min de relógio (14:49 → 15:04 UTC), sem contar o CI |
| Chamadas ao modelo | 69, com 80 chamadas de ferramenta (terminal, navegador, leitura de imagem) |
| Tokens de saída | 73.718 |
| Tokens de entrada novos | 146 (sem cache) + 254.460 (gravados no cache) |
| Tokens lidos do cache | 15.968.112 |
| Custo no preço da API, Opus 5.5 | **≈ US$ 6,70** |

Preços usados (por milhão de tokens, tabela da API em 03/11/2026): Opus 5.5 entrada US$ 4, saída US$ 20, leitura de cache US$ 0,20. **Suposição:** gravação no cache de 1 hora a 2× o preço de entrada (US$ 8), que é a regra da Anthropic para esse cache; confira na página de preços antes de cobrar por isso.

Se o mesmo número de tokens rodasse em outro modelo (não é garantido: um modelo mais fraco costuma precisar de mais chamadas e errar mais):

| Modelo | Custo estimado |
|---|---|
| Claude Fable 5.2 | ≈ US$ 10,20 |
| Claude Opus 5.5 | ≈ US$ 6,70 (medido) |
| Claude Sonnet 5.5 | ≈ US$ 3,35 |
| Claude Haiku 5.5 | ≈ US$ 0,25 (leitura de cache estimada em 0,1× a entrada) |

### Para onde foi o dinheiro

- **Leitura de cache: ≈ US$ 3,20 (48 %).** Cada chamada relê o contexto inteiro da sessão, que já passava de 200 mil tokens por causa do histórico do projeto. O lote em si precisa de bem menos.
- **Gravação de cache: ≈ US$ 2,05 (30 %).** Imagens das pranchas e dos anúncios, saídas de comandos e páginas lidas.
- **Saída: ≈ US$ 1,45 (22 %).** Scripts, JSON e textos.

### Como baixar o custo do próximo lote

1. **Rodar o lote numa sessão nova**, só com o roteiro. Com contexto de ~50 mil tokens em vez de ~230 mil, a leitura de cache cai para perto de um quarto: o lote deve ficar em torno de US$ 3,50 no Opus 5.5.
2. **Passos 1, 2 e 4 em Sonnet 5.5** (ver a tabela de modelos no roteiro do lote 1), com a revisão final no Opus: estimativa de US$ 2 a 3 por lote.
3. **Transcrição dupla** (dois modelos, comparação por script) custa mais uma leitura das pranchas, mas troca revisão humana por uma conferência automática.

Para 15 a 20 lotes, a ordem de grandeza fica entre **US$ 40 e US$ 130** no total, conforme o modelo e se cada lote roda numa sessão limpa. Isso só vale até o primeiro lote rodado de outro jeito ser medido: medir cada lote e acrescentar aqui.

### Outras empresas

O roteiro não depende do Claude Code em si: qualquer agente que rode comandos, leia imagens e use um navegador pode executá-lo (por exemplo um agente com GPT ou Gemini). O que muda é o preço por token e a taxa de erro. O teste de contrato (`npm test`) e a conferência de hash (`python3 ref/test_catalogo.py`) pegam erros de formato e de fonte de qualquer agente, mas não um dígito lido errado na prancha: para isso, a transcrição dupla.
