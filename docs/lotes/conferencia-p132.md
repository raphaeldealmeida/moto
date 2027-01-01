# P132 · Guidão no lugar da casca, pista do rolamento e fontes da direção

01/01/2027. Só verificação: o lugar vem da casca da moto e das fotos do giro, que já serviram para montar o modelo. Regra em `docs/margens.md` ("P132"), escrita antes (commits 7cb985d e 092d680). Nenhuma tela foi aberta: as vistas foram conferidas pela conta da câmera e por imagens do Blender.

## Guidão

A barra agora é escrita uma vez, em `lab/src/pecas/freio-d.ts` (`BARRA`, `naBarra`), nos eixos da direção. Dela saem punhos, comandos, manetes, interruptores, cilindro mestre, mangueira e os dois cabos, na moto inteira, no freio dianteiro, na injeção, no E009 e no E011.

| | Antes (mm) | Agora | Casca |
|---|---|---|---|
| Barra, à saída do suporte (à frente do eixo de trás; do chão) | 1078; 880 | 995; 1046,5 | 995; 1046,5 |
| Cilindro mestre (frente; lado; alto) | 1083; −178; 892 | 1007; −178; 1043,5 | 1002; −174; 1040,5 |

![Antes, agora e a casca: por trás, pela direita e de cima](conferencia-p132-guidao.jpg)

- As fotos do giro (P112) punham o cilindro em x 1030, mais ou menos 10; a barra da casca o põe em 1007. Ficou a casca, para a braçadeira abraçar a barra. Sobram uns 20 mm sem explicação.
- **Bocal da mangueira:** apontava para trás e entrava no suporte do guidão. Agora aponta para baixo (`freio_d_ug2.py`). As fotos não mostram o bocal: é suposto.
- **Suporte do guidão:** a luva ia até 160 mm do meio e batia na braçadeira do cilindro. Na foto de trás (giro 08) a barra nua começa a uns 151 mm, mais ou menos 7; a luva agora acaba em 145.
- **Caminho dos cabos e da mangueira:** suposto, só para não atravessar nada com o guidão reto. Virado, não foi conferido.
- Comandos e manete da embreagem, simples, com o tamanho e a curva da casca.
- **Pares que se tocam:** os novos são encaixes (o suporte da manete abraça a barra; o suporte do guidão assenta na mesa e no tubo; a mangueira entra no bocal; a coluna passa a décimos da pista e da mesa de cima, e o alívio da malha entra 0,3 mm). Lista em `pares-p106.md`.
- **Peso da moto inteira:** dentro de 6 MB e 640 mil triângulos (teste `o peso`). A malha nova com a rosca passou do limite por uns 500 triângulos; por isso a rosca da coluna e a da porca viraram malhas à parte (`rosca_coluna`, `rosca_porca`), que só a página da direção mostra. Na moto inteira a mesa de cima as cobre.

**Câmeras refeitas:** freio dianteiro (lado, de frente, freio inteiro, caminho do fluido, direção, separado), injeção (punho), E009 (lado e frente) e a página antiga do freio (lado e frente). As da manete andam com o cilindro. `lab/test/guidao.test.ts` confere a peça inteira, em tela larga e em pé; no celular, a vista "Manete e cilindro mestre" mostra o cilindro inteiro e o começo da manete, como antes.

## Pista e porca

Três juízes sem contexto, ordem trocada, três fotos do anúncio (ChapaMotoParts 00515440). Passou na primeira rodada.

| Peça | Juiz 1 | Juiz 2 | Juiz 3 | Média |
|---|---|---|---|---|
| Pista, nova | 4 | 4 | 4 | **4** |
| Pista, antes | 2,5 | 2,5 | 2,5 | 2,5 |
| Porca, nova | 4 | 4 | 4 | **4** |
| Porca, antes | 3 | 3 | 2,5 | 2,83 |

![Foto e modelo: pista nova e de antes, porca nova e de antes](conferencia-p132-pista.jpg)

A garganta é um quarto de elipse, com a altura calculada para ficar a 0,06 mm das esferas. Ainda apontam: o risco da face de baixo fino e raso; o lábio um pouco alto; o degrau da beira fraco; na porca, a borda do degrau viva e a rosca rasa. Só uma das quatro pistas tem foto; as outras seguem a mesma forma. A rosca da coluna e da porca tem passo suposto de 1 mm e não foi julgada na coluna.

## Fontes

Tabela e buscas em `docs/fontes-sites.md` ("Direção: batente, trava, rolamentos e geometria"). Achados: dois desenhos do quadro de antes da UG2, com a caixa de direção (agora nas fichas `u25.1` e `p27.1`), e os números equivalentes do jogo de pistas. **Não achados:** o batente do quadro, o pino da trava, as medidas dos rolamentos, o cáster e o trail da UG2. Nenhum fato mudou.

## Para a casca trocar

- `casca_ug2_pecas.py`, `guidao`: `tubo([G(0.088), G(0.162)], 0.0205, 24)` → `tubo([G(0.088), G(0.143)], 0.0195, 24)`, para o suporte acabar antes da braçadeira.
- `casca_ug2_pecas.py`, `mestre`: a origem do cilindro na moto é `referencias().mestre` (1,0069; −0,1780; 1,0435), girada com a barra (Y do arquivo ao longo dela, para dentro: 0,2437; 0,9689; 0,0437). Hoje a casca o põe em (1,002; −0,174; 1,0405), sem giro. O bocal já virou para baixo no arquivo, e aparece na casca quando ela for refeita.

## Conferir nas telas

1. `#F5/pinca`: vistas "Lado do disco", "De frente", "O freio inteiro", "O caminho do fluido", "A direção" e "separar o sistema": guidão inteiro, sem corte na borda. Passo 1: a câmera vai ao cilindro e o corte abre ao comprido. Os nomes "Guidão" e "Mangueira da manete ao ABS" tocam a peça certa. Virando o guidão até o batente, ver se a mangueira descola do cilindro.
2. `#F5-DIRECAO`: pistas novas no corte de cima e no de baixo; esferas encostadas; separar.
3. `#F5-INJ`, passo "Você gira o acelerador": punho, cabo e polia à vista; a seta gira em volta da ponta; a seta verde segue o cabo.
4. `#MOTO`: por dentro, o guidão coincide com o da casca; separar; o peso ao abrir.
5. `#E009` e `#E011`: guidão inteiro de lado e de frente.
6. Tudo de novo em 390 pixels.
