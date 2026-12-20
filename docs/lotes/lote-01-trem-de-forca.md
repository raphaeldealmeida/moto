# Lote 1 · Trem de força: embreagem, transmissão e relação final (piloto da F8)

**Para quem executa:** este roteiro basta sozinho, sem o histórico da conversa. Leia antes:
- `docs/contratos.md`, na seção "Catálogo de peças";
- `lab/src/catalogo.ts`;
- `dados/catalogo/transmissao.json`;
- no Plano v8 (`docs/plano-v8.md`), a seção F8.

**Por que este lote é o primeiro.**
- O catálogo de peças local é da Pulsar 200NS **carburada (BS IV, 2017)**. No motor e na transmissão, ela muda pouco em relação à Dominar NS200 BR 2026 (FI ABS).
- O freio dianteiro, que vinha antes no plano, fica para depois: o catálogo local não tem ABS, garfo invertido nem disco de 300 mm.
- Este sistema já tem física (E004, E013 e E015) e peças em 3D nível L1 (cesta e discos da embreagem, eixos do câmbio, pinhão, corrente e coroa). Ele testa o processo sem a briga de variantes.

**É um piloto.** Ele roda na sessão principal, porque cria a base das páginas de manutenção (N1), compartilhada por todos os lotes. Ao terminar, revise este roteiro com o que se aprendeu: ele vira o modelo dos lotes 2 em diante, que podem ir para outras sessões.

## Escopo

| Prancha | Imagem | Conteúdo |
|---|---|---|
| 8 | `manuais/img/pecas/p08-transmissao.jpg` | eixos do câmbio, engrenagens, garfos seletores, tambor |
| 16 | `manuais/img/pecas/p16-tampa-embreagem.jpg` | tampa da embreagem, junta, retentores |
| 18 | `manuais/img/pecas/p18-embreagem.jpg` | conjunto da embreagem: cesta, cubo, discos, molas e platô |
| 36 | `manuais/img/pecas/p36-cubo-traseiro-relacao.jpg` | cubo traseiro, coroa, amortecedor da coroa, corrente |

Sistemas do grafo: `sis.transmissao`, mais as peças de relação final de `sis.roda_t`. Estimativa: 60 a 90 itens nas quatro pranchas, muitos deles parafusos, arruelas e anéis.

## Passos

### 1. Transcrever as pranchas para fichas

Para cada item de cada prancha, ler número, código, descrição e quantidade (coluna 200 NS).
- **Peças que já existem** no catálogo (`trans.primaria_motora`, `embreagem.cesta`, `embreagem.discos`, `cambio.eixo_entrada`, `cambio.eixo_saida`, `trans.pinhao`, `trans.corrente`, `trans.coroa`): **completar** a ficha com código, prancha, item e quantidade, sem criar outra.
- **Peças novas:** ficha nova com id `<sistema>.<nome-curto>` (por exemplo `embreagem.mola`, `cambio.tambor_seletor`), nome em português, função em uma frase e sistema.
- **Códigos:**
  - todo código lido aqui entra com variante `Pulsar 200 NS/AS BS IV (carburada)`, status `a confirmar` e fonte `manuais/bajaj-pulsar-ns200-parts-manual.pdf, prancha N, item M`;
  - linhas com "Ref. Cir." (código substituído): registrar os dois códigos, e o novo vira o principal;
  - itens "N.I." (não ilustrados) entram, com essa nota.
- **Troca obrigatória** (`trocaObrigatoria: true`): juntas, retentores, anéis de vedação e contraporcas, conforme o manual de serviço.
- **Parafusos, arruelas e anéis:** entram na ficha, mas sem busca de loja e sem 3D próprio.

### 2. Confirmar códigos e achar lojas (só as peças principais)

Peças principais deste lote:
- cesta, cubo, platô, discos de fricção e de aço, molas;
- tampa da embreagem;
- eixos do câmbio, engrenagem primária, tambor e garfos seletores;
- pinhão, coroa, corrente e amortecedor da coroa.

Para cada uma:
- **Busca por código**, na ordem: Mercado Livre, Crosland Repuestos (Peru), Boodmo (Índia), eBay e AliExpress.
  - O Mercado Livre bloqueia acesso automático e o navegador embutido do app. Use o Claude in Chrome (o Chrome do dono).
  - Se aparecer CAPTCHA ou verificação de robô, **pare e peça ao dono**. Não contorne.
- **Confirmação:** um anúncio que cite o código **e** "Dominar NS200 2026" ou "NS200 FI" muda o status para `confirmado`, com o anúncio como fonte e a anotação "confirmação do vendedor, não da Bajaj".
- **Fotos:** até 3 por peça, de anúncio, baixadas em `lab/public/catalogo/fotos/<CODIGO>-<loja>-<n>.<ext>`, com tipo `anuncio`, URL da imagem, página do anúncio, loja, vendedor, data e sha256. Decisão do dono: as fotos são versionadas e aparecem no site.
- **Lojas:** até 3 por peça, com título, país, data e se a página foi aberta e conferida (`verificado`).

### 3. Modelo 3D

- **Peças já em L1** (geradas em `lab/src/pecas/trem-forca.ts`): só confirmar que a ficha aponta para elas.
- **Peças principais sem 3D:** nível **A (aproximado)**.
  - Peças de revolução ou extrudadas (platô, cubo, molas, engrenagens, tambor, tampa) saem por script: perfil tirado da prancha, escalado por uma cota conhecida da mesma prancha ou dos fatos, como o diâmetro da cesta ou o dos discos.
  - Cada peça A registra na ficha as cotas usadas e de onde vieram, além do selo A.
- **Explosão:** a ordem e a direção vêm da vista explodida da prancha (a peça mais externa sai primeiro, ao longo do eixo dela).
- **Peças fundidas complexas** (carcaça, tampa com formas livres): no máximo uma caixa ou casca simples com selo A. A forma detalhada fica para modelagem à mão no Blender, pelo dono.

### 4. Página de manutenção (N1) do trem de força — cria a base

Esta é a primeira página N1. Ela cria a base usada por todos os lotes:
- `dados/manutencao/<sistema>.json`, com contrato e teste: todo valor tem unidade SI, o texto do manual, fonte e variante;
- uma página **Manutenção · <sistema>** na aba Peças, gerada a partir desses dados.

Conteúdo do trem de força, com fonte de cada número:

| Bloco | Exemplos (conferir no manual antes de usar) |
|---|---|
| Valores | mola da embreagem 44,6 mm (limite 43,6); disco de fricção 2,92–3,08 mm (limite 2,72); disco de aço 1,52–1,68 mm (limite 1,47); corrente 317,5 mm em 20 elos (limite 323,2); folga da corrente 15–25 mm no cavalete; folga do cabo da embreagem 2–3 mm |
| Quando fazer | intervalos da ficha de manutenção BR 2026 (`manuais/Ficha_manutencao_2026_ns200.pdf`) |
| Como fazer | ajuste e lubrificação da corrente; troca de discos e molas; ajuste do cabo, tudo resumido e citado |
| Sintomas | embreagem patinando, corrente batendo ou com elos travados |
| O que a física diz | E013 (perda de 42 % da força no limite, 70 % pelos discos); E015 (folga, esticador recua ~15,5 mm no limite); E004 (cadeia de torque) |

### 5. Testes e entrega

- Rodar `npm test` em `lab/` (contrato do catálogo e da manutenção) e `python -m unittest discover -s ref` (fotos existem e o hash bate).
- Conferência visual:
  - no catálogo, filtrar por "Transmissão" e abrir 3 fichas;
  - na Moto inteira, as peças novas em A aparecem no lugar e explodem na ordem da prancha.
- Commits por prancha ("Lote 1: prancha 18, embreagem"), para facilitar a revisão.
- Atualizar o Plano v8 e a cópia `docs/plano-v8.md`: tabela de cobertura (peças catalogadas, com 3D, com loja) e o andamento.

## Arquivos

| Pode mexer | Não mexer (são da sessão principal) |
|---|---|
| `dados/catalogo/transmissao.json`, `dados/catalogo/roda_t.json` | `dados/fatos.json`, `dados/experimentos.json` |
| `lab/public/catalogo/fotos/` | `ref/modelos/`, `lab/src/modelos/` (física) |
| peças A novas do lote (arquivo próprio em `lab/src/pecas/`) | `dados/grafo.json` (só a sessão principal liga peças novas às conexões) |
| `dados/manutencao/`, a página N1 e o teste dela (só neste piloto) | `lab/src/catalogo.ts` (contrato), salvo correção combinada |

## Pronto quando

- [ ] Todos os itens das pranchas 8, 16, 18 e 36 têm ficha, com prancha, item, quantidade e código com fonte.
- [ ] Cada peça principal tem ao menos uma loja **ou** uma pendência dizendo por que não tem.
- [ ] Cada peça principal tem 3D (L1 ou A, com selo) **ou** uma pendência dizendo por que não tem.
- [ ] A página Manutenção · Trem de força está no ar, com fonte em cada número.
- [ ] Testes verdes, conferência visual feita e Plano v8 atualizado.
- [ ] Este roteiro foi revisado com o que se aprendeu, para virar o modelo dos lotes seguintes.

## Riscos

- **Variante:** algumas peças da FI podem ter outro código. Por isso nada vira `confirmado` sem um anúncio ou documento da Dominar NS200 2026 ou da NS200 FI.
- **Bloqueio de lojas:** usar o Chrome do dono. CAPTCHA e verificação de robô se resolvem com o dono, nunca contornando.
- **3D aproximado:** pode parecer medido. O selo A precisa aparecer em toda ficha e toda cena.
- **Tamanho:** se as quatro pranchas não fecharem numa rodada, separar em 1a (pranchas 16 e 18, embreagem) e 1b (pranchas 8 e 36), sem pular o passo 4.
