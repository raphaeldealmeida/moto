# P55 · Piloto de passeio melhor, na partida (25/12/2026)

Só verificação. A regra, as perguntas e o gabarito foram escritos antes (`docs/margens.md`, P55).
As duas versões estão no ar: `#F5-ELET/partida` (atual) e `#F5-ELET/partida-nova` (piloto).

## O que mudou na versão nova

Palco de estúdio comum (`lab/src/ui/estudio.ts`: luz de ambiente, sombra, oclusão, contorno, materiais), linha do tempo arrastável
(`lab/src/pecas/partida-viva2.ts`), câmera que aproxima, força correndo pelas peças, barras de giro e força, passeio em perguntas e "e se falhar?".
A forma das peças e os GLB são os mesmos.

## Resultado

| Critério | Resultado |
|---|---|
| Três juízes acertam as cinco perguntas só pelas tiras | **passou**: 5, 5 e 5 (na versão atual: 4, 4 e 4; faltava ver a força de giro crescer) |
| Comparação às cegas, ao menos 5 de 6 | **passou**: 5 de 6 preferem a nova |
| 390 px sem erro e ao menos metade dos quadros/s | **passou**: 390 px, 22,5 contra 15,7; 1280 px, 7,1 contra 11,3 (63 %) |
| Teste de colisão | **passou** |

## O que os juízes reprovaram na versão nova

Excesso visual (faixas, brilhos e transparências sujam as peças); o sentido do giro fica menos claro que com as setas da atual; as barras não têm
nome junto delas; rótulos pequenos e com nomes que mudam ("miolo" e "pista de dentro"); o tranco aparece em um quadro só, sem sentido visível;
o vermelho quer dizer "aperto" num passo e "escorrega" noutro. O juiz que preferiu a atual deu esses motivos. O que o construtor achou fraco: no
celular o zoom corta o anel e o botão fica sobre o desenho.

**Limites:** quem julga são modelos de linguagem, não pessoas. Os juízes recebem as mensagens do dono, que citam o piloto na partida, mas não dizem
qual versão é A ou B. Quadros por segundo medidos em renderizador por software; o caminho com placa de vídeo (4 amostras) não foi testado.

## Custo (medido nos registros da sessão, do critério ao fim dos testes, 42 minutos)

| Quem | Modelo | Turnos | Minutos | Gravado no cache | Lido do cache | Saída |
|---|---|---|---|---|---|---|
| Sessão principal | Sonnet 5.6 | 22 | 42 | 59.537 | 7.176.557 | 18.642 |
| Construtor do passeio | Sonnet 5.6 | 28 | 29 | 206.824 | 4.441.240 | 68.446 |
| 3 juízes da linha de base | 2 Opus, 1 Sonnet | 9 | menos de 1 | 139.355 | 201.049 | 7.705 |
| 3 juízes de entendimento da nova | 2 Opus, 1 Sonnet | 9 | menos de 1 | 131.396 | 201.004 | 5.604 |
| 6 juízes da comparação | 4 Opus, 2 Sonnet | 18 | menos de 1 | 325.558 | 401.282 | 10.268 |
| **Total** | | 85 | **42** | **862.670** | **12.421.132** | **110.665** |

A entrada fora do cache somou 180 tokens. O laudo, o commit e a resposta final não estão na conta. A sessão principal lê muito porque carrega o
histórico longo desta conversa: numa sessão nova, essa linha seria bem menor. Os juízes rodaram em paralelo.

## Segunda rodada: Nova 2 (25/12/2026, pedido do dono)

O dono achou exagerada a animação de transmissão. A **Nova 2** (`#F5-ELET/partida-nova2`) tira as ondas e os rastros, mantém as setas de sentido
e o brilho nos pontos de contato, deixa a peça mais opaca quando a força chega e escreve "giro" e "força" nas barras. A Nova 1 ficou como estava.
`#F5-ELET/partida-comparar` mostra as duas no mesmo passo, instante e câmera, para o dono escolher. **Nova 2 não foi julgada às cegas.**
Fica fraco: nomes sobre o desenho nas colunas estreitas; no celular vê-se uma por vez; o passo 6 pode não coincidir em tela fixa; o texto
"escorrega" entrega parte da pergunta 5. Na Nova 2 as setas do motor de partida giram a 1/4 da velocidade.

## Decisão do dono (25/12/2026)

Ficou a **Nova 1**, sem as listras e os rastros e com "giro" e "força" escritos nas barras; os brilhos ficam. É a única versão, em
`#F5-ELET/partida`: a anterior, a Nova 2 e a comparação saíram do site (o código está no histórico, commit 110ff70). A versão final **não foi
julgada às cegas** depois desse ajuste.

**Transições (25/12/2026):** a pedido do dono, a troca de passo deixou de saltar (câmera, peças, visibilidade e corte deslizam em 1,5 s).
Conferido por quadros no meio das trocas; sem julgamento às cegas.
