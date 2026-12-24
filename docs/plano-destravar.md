# Plano para destravar as pendências (21/12/2026)

Escrito depois de 9 rodadas da P15, 4 da P20 e 3 da P33 sem cota nova. Premissa do dono: **não mede peça** (sem paquímetro, sem desmontar). Este plano não pede medida. Pede no máximo uma foto com uma folha A4 ao lado, uma pesagem em balança de banheiro e o uso normal da moto.

## 1. Por que travou

1. **O dado procurado não é público.** Curso do monoshock, offset das mesas, pistões das pinças, vazão do injetor, massa do pistão: a Bajaj não publica, e o anúncio de reposição não traz cota. Repetir a busca na web não muda isso. As rodadas 3 a 9 da P15 confirmaram.
2. **Toda pendência espera um dado, mesmo quando o dado não muda a conclusão.** Não existia uma regra para fechar com suposição e faixa quando a faixa já basta.
3. **As fotos sem escala não dão cota** (P33, rodada 3), e a reprojeção de foto inteira falha no pneu dianteiro (P20, 2,7 %). Medir só a região da peça, com escala local, ainda não foi tentado.

## 2. O que realmente importa (sensibilidade, rodada em 21/12/2026)

Tornado de todos os experimentos (`lab/src/sensibilidade.ts`, um fator por vez, faixa RSS). A tabela mostra a parte da variância explicada pelo fato que falta.

| Experimento | Saída | Faixa do modelo | Fato que domina | Parte | Pendência |
|---|---|---|---|---|---|
| E015 | Sobra de corrente | −31 a +0,7 mm | `trans.angulo_balanca` | 94 % | P04, P06 |
| E010 | Agachamento na largada | −24 a +10 mm (**troca de sinal**) | `trans.angulo_balanca` | 80 % | P04, P06 |
| E001 | Carga na dianteira a 0,7 g | 1678 a 2330 N | `piloto.massa` | 88 % | (nova: peso do dono) |
| E002 | Força no pneu, 100 N nos dedos | 1010 a 2383 N | pistão da pinça + razão da manete + μ da pastilha | 50 + 27 + 19 % | P02 |
| E016 | Força no pedal para travar | 107 a 274 N | razão do pedal + μ + pistão | 38 + 21 + 19 % | P08 |
| E009 | Trail a 1 g | 51 a 82 mm | `dir.trail` (da carburada) + rigidez do garfo | 63 + 29 % | P19, P18 |
| E008 | Velocidade de estabilidade | 5,6 a 8,2 m/s | inércia da roda dianteira | 73 % | (nova) |
| E019 | Consumo na estrada | 23 a 42 km/l (base 31,7; publicado 41,1) | velocidade de cruzeiro do teste | 55 % | P16 |
| E017 | Temperatura parada | 88 a 123 °C | potência na lenta + UA do radiador | 40 + 31 % | P44 |
| E006/E007 | Freada só dianteira | 31 a 56 m | μ do pneu | 60 % | P01 |
| E011 | Wobble a 130 km/h | espalhado entre 4 fatos | amortecimento da direção | 24 % | P17 |

O que sai daí:
- **Um único número (altura do pinhão) decide duas conclusões** (E010 e E015). É a pendência que mais vale.
- **O peso do dono decide 88 % da E001** e não pede habilidade nenhuma.
- **Fazem pouca diferença nas conclusões atuais:** o monoshock (P05; a E010 e a E011 quase não mudam), o radiador e a ventoinha (P23, só posição), a tela e a bomba de óleo (P24), a bateria e o estator (P25, posição), o pistão e a biela (P28, só a P11.1, que já é só verificação) e a borboleta (P26, a E019 não a usa). Essas podem fechar com suposição e faixa.

## 3. As classes de solução

| Classe | O que é | Quem faz | Esforço do dono |
|---|---|---|---|
| **A. Fechar por sensibilidade** | O fato que falta explica menos de 10 % da saída, ou a conclusão não muda dentro da faixa. Fecha como "sem fonte pública; suposição com faixa; não muda a conclusão", com o número do tornado. | agente | nenhum |
| **B. Calibrar com outro dado publicado** | Usar uma especificação publicada para tirar o parâmetro desconhecido (ex.: a folga da corrente do manual dá a altura do pinhão). O experimento calibrado deixa de poder ser validado por esse dado, e isso é dito. | agente; o dono decide | 1 decisão |
| **C. Medir na foto, por região** | Medir uma peça na foto que já existe, usando uma escala local (a coroa de 41 dentes e o passo de 15,875 mm, o disco de 300 mm), sem a reprojeção da moto inteira. Exemplo: as duas pernas da corrente, tangentes ao pinhão, dão o centro dele. | agente | nenhum |
| **D. Foto nova com folha A4** | Folha A4 (210 × 297 mm, ISO 216) ou cartão de banco (85,60 × 53,98 mm, ISO/IEC 7810) colado no plano da peça; celular a 2 ou 3 m, zoom de 2×, na altura da peça, de frente. Não é medir: é fotografar. | dono fotografa; agente mede | ~10 min por foto |
| **E. Teste de uso normal** | Medir a moto inteira andando normalmente: consumo de tanque a tanque em velocidade constante, quanto tempo parada até a ventoinha ligar, peso do dono. **Nada de freada ou arrancada forte em via pública.** | dono | ao abastecer ou no trânsito |
| **F. Pedir a quem tem a peça na mão** | Na próxima revisão, o mecânico fotografa com a folha A4 o que já estiver aberto (pastilhas fora da pinça, roda fora); ou um e-mail ao SAC da Bajaj do Brasil com 6 perguntas fechadas. | dono pede; agente escreve o texto | 1 conversa ou 1 e-mail |
| **G. Aceitar o limite** | O dado não existe em lugar acessível (μ do pneu de rua, amortecimento da direção). Fica a faixa, com o tornado mostrando o peso dele. | agente | nenhum |

## 4. Cada pendência aberta, com a sua saída

| Código | Bloqueio | Saída proposta | Classe |
|---|---|---|---|
| P04 + P06 | altura do pinhão | 1) agente: centro do pinhão pelas tangentes das duas pernas da corrente na foto `dono-lado-esquerdo` (só a região traseira, onde o pneu fecha com 0,4 %); 2) se reprovar na regra de `margens.md`, calibrar pela folga do manual (15 a 25 mm) e o dono decide | C, depois B |
| P05 | olhais do monoshock | fechar no cenário A com nota (a E010 e a E011 quase não mudam); reabrir só com foto D do lado direito por baixo do banco, ou foto F | A (D/F opcional) |
| P02 | pistões da pinça e manete | razão da manete: foto D de cima da manete com cartão; pistões: foto F (pastilhas fora) ou catálogo do fabricante da pinça (Bybre/Endurance, por código JL131960) | D, F |
| P08 | pistão da pinça traseira e pedal | razão do pedal: foto D de lado com folha A4 (pivô, ponta e haste aparecem sem desmontar); pistão: foto F | D, F |
| P16 | velocidade do teste de consumo | teste do dono: tanque a tanque a 80 km/h constantes, mais de 150 km, na moto dele (FI); entra como **teste do dono**, se a regra 3 da seção 6 for aceita | E |
| E001 (nova) | peso do piloto | o dono informa o peso com a roupa de pilotar; vira `piloto.massa_dono`, método documento (declarado pelo dono) | E |
| P44 + E017 | combustível em marcha lenta e radiador sem vento | teste do dono: parado em marcha lenta com o motor quente, em quantos minutos a ventoinha liga (o painel mostra?). O modelo prevê antes; é validação qualitativa | E |
| P19, P18 | trail e rigidez do USD | e-mail ao SAC (F); service manual da Rouser NS200 FI (Filipinas); sem isso, G, com a faixa ampliada para cobrir a dúvida do offset | F, G |
| P01, P17, P03 | μ do pneu, amortecimento da direção, curva de torque | G: fechar com a faixa e o tornado na página | G |
| P22 a P26, P28 | cotas e posições que não mudam conclusão | A: fechar cada uma com a parte do tornado; o que é só 3D fica como suposição L1 | A |
| P11.3, P09, P21 | **não estão travadas** | P11.3 e P09 dá para construir agora ("só verificação" e manutenção com fonte do manual); a P21 tem prioridade baixa | fazer |
| P14 | fotos da borracha da coroa | precisa das fotos do dono (de baixo, de cima); sem elas, pausar | D |
| P15, P33 | busca por cota | **encerrar as rodadas**: virou lista de fontes (`docs/fontes-sites.md`); reabrir só com link trazido pelo dono ou código novo | A |
| P20 | foto esquerda | fecha junto com o item C da P04; nova foto só se a regra 4 for aceita | C |
| P12, P32, P34 | lojas e grupo D do 3D | continuar em lote, sem pressa (não dependem de dado) | fazer |

## 5. Ordem (ondas)

**Onda 1: agente sozinho, sem pedir nada.**
1. P04 por tangentes da corrente (C). Regra escrita em `margens.md` antes de rodar.
2. Fechamento por sensibilidade (A) de P05, P22 a P26 e P28, com o número do tornado em cada entrada. Página nova ou seção "O que falta e quanto pesa", com o tornado de todos os experimentos.
3. P11.3 e P09, que não dependem de dado.
4. Encerrar a P15 e a P33 como rodadas, com o estado final em `docs/fontes-sites.md`.

**Onda 2: o dono, uns 30 minutos no total, sem ferramenta.**
1. Peso com a roupa de pilotar (E001).
2. Três fotos com folha A4 ou cartão (D): manete de cima, pedal de freio de lado, lado esquerdo de 3 m com zoom e a roda dianteira inteira à vista. O passo a passo em uma página (item 7 abaixo).
3. No próximo abastecimento: consumo de tanque a tanque a 80 km/h (E). Na próxima vez parado no trânsito: tempo até a ventoinha ligar (E).

**Onda 3: terceiros.**
1. Revisão: o mecânico fotografa a pinça sem as pastilhas, com a folha A4 (F).
2. E-mail ao SAC da Bajaj do Brasil (o agente escreve; o dono manda).

## 6. Decisões do dono que este plano pede

1. **Regra de fechamento por sensibilidade:** pendência de dado fecha quando o fato explica menos de 10 % da variância da saída do experimento, ou quando a conclusão (sinal, passa/reprova) não muda dentro da faixa. Recomendado: aceitar.
2. **Regra de parada de busca:** no máximo 2 rodadas de busca por item; depois disso, G ou A. Recomendado: aceitar.
3. **Teste do dono como validação:** o consumo e a ventoinha medidos pelo dono, numa regra escrita antes, valem como "validado por teste do dono" (classe diferente de "dado publicado", rotulada assim na página). Recomendado: aceitar, com o rótulo separado.
4. **Calibrar a altura do pinhão pela folga da corrente** (classe B), se a tangente (C) reprovar. Nesse caso, a E015 vira "calibrado" e perde a validação. Recomendado: aceitar.

## 7. Limites desta solução, e como reduzir cada um

| Limite | Por quê | Mitigação |
|---|---|---|
| Nada vira "medido" (nível M) | não há medida do dono nem desmontagem | rótulo A ou "foto-calibrada" com erro declarado (2 a 5 % com folha A4); nunca passar A por M |
| Foto com folha A4 só dá cota **no plano da folha** | a perspectiva distorce o que está fora do plano | folha colada no plano da peça, câmera a 2 m ou mais com zoom; o agente confere a forma da folha (retângulo) e rejeita a foto torta |
| Pistões das pinças e furos internos não aparecem sem desmontar | estão dentro da peça | foto F na revisão, ou catálogo do fabricante da pinça; senão, G |
| Teste do dono não é dado publicado | regra atual do `AGENTS.md` | regra 3: classe própria, escrita antes, nunca usada para montar o modelo |
| Calibrar tira a validação | o dado usado para montar não valida | dizer na página qual experimento ficou "calibrado" |
| O agente não passa por CAPTCHA, anti-bot, nem Reddit/Amazon.in | política da ferramenta | o dono abre o site ou cola o link; o agente só lê |
| Dados de outras motos (Duke 200, Rouser) | não são a mesma peça | só como pista, nunca como fato, salvo código igual confirmado no catálogo da UG2 |
| Resposta do SAC é incerta | a Bajaj pode não responder | não bloquear nada nela; é um bônus |

## 8. Como saber se o plano funcionou

- Ao fim da onda 1: pelo menos 8 pendências de dado fechadas (A, C ou G), cada uma com o número do tornado; a E010 com sinal definido ou com a decisão B na mesa.
- Ao fim da onda 2: a E001 com o peso do dono; a E019 com um teste de velocidade declarada; a E002 e a E016 com a razão da alavanca saída da foto, com faixa menor que a de hoje.
- Nenhum "validado" sem dado publicado ou teste do dono com regra escrita antes.
