# P128, etapa 1: referências do quadro nu, inventário, pontos de fixação e plano (01/01/2027)

Escrito antes de modelar. Só verificação: nada aqui é medida da peça do dono, e nenhum número abaixo valida o desenho.

## 1. Figuras e fotos do quadro

Nenhuma **foto de quadro nu** foi achada. O que existe são **desenhos do fabricante** do quadro nu, em três ângulos, e três fotos de anúncio com o motor no lugar.

| Referência | O que é | Ângulo | Versão | O quadro é o mesmo da UG2? |
|---|---|---|---|---|
| Catálogo da UG2, prancha 24 (PDF p. 51) e prancha 25, item 1, `52JL1045` (PDF p. 52) | linha, quadro inteiro | 24: da frente e de baixo; 25: de trás e de cima, lado esquerdo | **UG2** | é o da UG2 |
| [99rpm, `JL111246`](https://www.99rpm.com/bajaj/body-frame-pulsar-ns200-bs6-2021-22.html) | desenho em cores | de trás e de cima, lado esquerdo | BS6, 2021-23 | **parece**: a prancha 25 da UG2 traz a mesma vista, com as mesmas peças. O código é outro, e nenhuma fonte diz que são iguais |
| [99rpm, `JL111233`](https://www.99rpm.com/bajaj/body-frame-pulsar-ns200-bsiv.html) | desenho em cores | da frente e de baixo, lado esquerdo | BS4, 2017-19 | **não provado**: mesmo arranjo, a mesma vista da prancha 24; detalhes de estampagem diferentes |
| Riot Engine, 02/08/2012 (`JL111106-quadro-riot-1.jpg`, endereço na ficha), e a mesma vista no manual de serviço da FI ABS, PDF p. 24 | desenho em cores | de trás, pouco acima, lado esquerdo | primeira 200 NS (carburada); o manual é da FI ABS de antes do TFT | **não provado**: o manual da FI ABS usa a mesma figura; há vincos na viga que a da UG2 não mostra |
| ChapaMotoParts `00513455`, três fotos (já na ficha `u25.1`) | foto, **motor montado** | esquerda, direita e trás | anúncio de 2025, UG2 | sim, pelo anúncio; o motor tapa o meio do quadro |
| Giro da Bajaj (P95 e P122) | foto da moto inteira | os dois lados | UG2 | sim; só se vê a face de fora da viga e a chapa do motor |

Códigos irmãos: `JL111106` (200 NS), `JL111221` (Euro 3 e 4), `JL111233` (BS4), `JL111246` (BS6), `52JL1045` (UG2).

**Buscado e não achado** (português, inglês e espanhol; "quadro", "chassi", "frame", "chasis", "cuadro", "bastidor" e os códigos acima): foto do quadro nu na ChapaMotoParts (só acabamentos e parafusos), no Mercado Livre (Brasil, México e Colômbia) e no YouTube. O Mercado Livre pediu conta, e as listas da 99rpm pediram prova de que não era robô: não insisti. A página da Bajaj sobre o quadro perimetral da NS200 (abril de 2026) é só texto.

**Consequência:** há três ângulos, mas de desenho. O lado direito, as vistas exatas de cima e de frente, a espessura da chapa e o lado de dentro das vigas ficam **supostos**.

## 2. Inventário, por um juiz sem contexto

Recebeu nove imagens com nomes neutros (a1 a a6, b1 a b3) e descreveu só o que se vê. T = altura do tubo da direção; L = comprimento de lado, da caixa de direção à ponta da rabeta.

**Certo:**
- tubo da direção oco, com as duas bocas alargadas (cerca de 0,3 T; corpo de 0,2 a 0,25 T), um tubinho atravessado perto da boca de cima, um pino atrás da de baixo e chapas de reforço por trás, em cima e embaixo;
- **duas vigas espelhadas de chapa estampada**, altas e estreitas: 0,6 a 0,7 T de altura na frente, até 0,8 T no primeiro terço, 0,6 T antes do cotovelo. Borda de cima abaulada e depois reta; borda de baixo quase reta; quinas arredondadas. Face de dentro em outra chapa, com nervuras, rebaixos e três buchas. Aba de costura ao longo da borda de baixo; furo pequeno na face de fora;
- **um cotovelo só** (125 a 130 graus), com vinco, e a perna quase vertical, de 1,7 a 1,9 T; bucha grande do pivô no meio da perna, perto da borda da frente; degrau na diagonal separando a chapa de baixo, com ponta redonda; quatro furos pequenos;
- **três travessas**: na frente, entre as vigas (0,17 L); no cotovelo; embaixo, entre as pernas;
- **dois trilhos** de tubo, da parte de dentro das vigas (0,3 L) para trás, com dobra em 0,7 L; **duas escoras** mais finas, do cotovelo até embaixo do trilho (0,85 a 0,9 L); uma chapa em ampulheta de cada lado (0,5 L), com travessa; uma ponte estampada do banco (0,8 L); tampas em U com dois furos na ponta;
- duas orelhas no começo dos trilhos, com furo grande (tanque); uma chapa com três furos sob cada viga (motor); um par de orelhas no tubo de baixo (motor); uma argola sob a escora (0,7 L); três a cinco presilhas por trilho.

**Parece:** largura da viga de 0,2 a 0,3 T (altura de 2,5 a 3 vezes a largura); maior largura do quadro, 1,2 a 1,5 T, entre 0,2 e 0,25 L.

**Não dá para ver:** espessura da chapa, seção fechada ou aberta, simetria das presilhas, soldas.

**Diferença entre versões:** a figura de 2012 e a BS4 têm vincos em cunha na face de fora; a da BS6 e a da UG2 são lisas, com uma quebra ao comprido.

## 3. Onde cada coisa prende

Referencial da moto, em mm: x para a frente a partir do contato do pneu de trás, y para a esquerda, z para cima. "Figuras" é o ajuste conjunto das três figuras (`ref/blender/medir_quadro.py`): câmeras e 25 pontos numa conta só, ancorada na caixa de direção (P126), no pivô (P121) e no cotovelo medido nas fotos da UG2 (P122). Como as âncoras entram na conta, a figura **não confere** o lugar delas.

| Ponto | Já no 3D | Figura ou foto | Fonte e versão | Faixa | Uso |
|---|---|---|---|---|---|
| **Pivô da balança** | (563,1; 401,3) | furo na perna, metade de baixo | P121; furo nas pranchas da UG2 | âncora | o do 3D |
| **Amortecedor, em cima** | (499,3; 694,5) | travessa em (522; 717), de onde descem as orelhas | 3D: `monoshock.*`; travessa: figuras de 2012 e da BS6 | ± 15 | o do 3D; a travessa vai ao lugar da figura |
| **Motor, chapa da frente**, furo de trás | casca: (842; 596,5) | (847,2; 595,6), a 131 do meio | fotos da UG2 (P122) | ± 6 | (844,6; 596) |
| **Motor, chapa da frente**, furo do meio | casca: (871; 624,5) | (875,7; 624), a 148 do meio | fotos da UG2 (P122) | ± 6 | (873,4; 624,2) |
| **Motor, chapa da frente**, furo da frente | casca: (909; 632,5) | (883; 614), no desenho | casca (fotos da UG2); figura da BS4 | ± 15 | o da casca |
| **Motor, atrás, em cima** | não há carcaça detalhada no 3D | carcaça: (619; 456); orelha do quadro: (619; 464) | FI ABS de antes do TFT (PDF p. 93); BS4 | ± 10 | (619; 458) |
| **Motor, atrás, embaixo** | idem | carcaça: (588; 341); orelha: (588; 344) | as mesmas | ± 10 | (588; 342) |
| **Motor, à frente, embaixo** | casca: (868; 430,5) | carcaça: (867; 421) | as mesmas | ± 10 | é do suporte `56JL0601` e `56JL0701`, não do quadro |
| **Tanque, na frente do trilho** | tanque simples, sem ponto de fixação | orelha com furo: (763; 725), a 104 do meio | 2012 e BS6 | ± 15 | o da figura |
| **Banco** | sem ponto de fixação | ponte estampada: (183; 802), a 87 do meio | três figuras | ± 15 | o da figura |
| **Radiador** | só o radiador | chapas `JL111092` e `JL111093` no suporte do motor, não no quadro | UG2, prancha 24, itens 7 e 8 | não se aplica | o quadro recebe o suporte |
| **Pedaleiras** (chapa de trás) | chapas simples | em cima: (355,8; 625) e (448; 575); embaixo: (499,6; 449) e (545; 360,6) | fotos da UG2 (P122) | ± 8 | as da foto |
| **Batente da direção** | dente da P126, no tubo | não aparece em figura nenhuma | P126; ângulo calibrado no E009 | suposto | o da P126, sem mudança |

Forma da viga, de lado: a casca (fotos da UG2) e as figuras concordam em até 15 mm. Borda de cima: (1006; 830), (960; 803), (889; 761), (790; 707), (649; 623). Borda de baixo: (1005; 714), (958; 684), (888; 639), (788; 592), (683; 542). No tubo da direção a viga ocupa uns 100 mm de altura; os tocos da P126 ocupavam 80.

## 4. Plano da modelagem

1. `ref/blender/quadro_ug2.py`, no referencial da moto, em mm. Cada peça sai fechada por `solidos.py`; as vigas, por função de distância (`rede_sdf.py`), com raio nas quinas. Nenhum contorno de foto é extrudado: a viga é uma caixa de seção variável, com vinco, aba e rebaixos.
2. Malhas: viga esquerda e direita; chapa do motor de cada lado; travessas da frente, do cotovelo e de baixo, as duas últimas com orelhas; trilhos; escoras; ampulhetas; travessa do amortecedor com as orelhas dele; ponte do banco; tampas da rabeta; orelhas do tanque; chapa das pedaleiras de cada lado.
3. Caixa de direção: o arquivo da P126, sem mexer no tubo, nas pistas nem no dente. Os tocos de viga acompanham a viga nova.
4. Teste: os pontos usados na tabela acima, lidos na malha, a menos de 5 mm; nenhum par novo de peças que se atravessam.
5. Página no molde, com as três situações, as mesmas palavras da Aula 17, e o caminho da força dentro das peças.

## 5. O que fica suposto

Espessura da chapa (2,5 mm no desenho, faixa de 1,5 a 4) e diâmetro dos tubos (trilho 27 mm, faixa de 22 a 32; escora 20, faixa de 16 a 25); a seção fechada das vigas e tudo o que há dentro delas; a distância do meio das orelhas do motor; o lado direito, espelho do esquerdo; número e lugar das presilhas; furos pequenos; soldas, que não são desenhadas; o aço estampado, que só a carburada publica (manual de serviço, p. 18: "Pressed steel, Perimeter type").
