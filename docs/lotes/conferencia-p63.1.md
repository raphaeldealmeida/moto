# P63.1 · Freio dianteiro no molde (26/12/2026)

Só verificação: nenhum dado publicado é previsto. Plano em `p63-migracao-pecas.md`; regra, perguntas e gabarito em `docs/margens.md` (P63).
Página nova: `#F5` (e `#F5/pinca`, que abre na pergunta da pinça). Antiga: `#F5/legada` e `#F5/legada/pinca`.

## O que a antiga tem, e onde está na nova

| Na antiga | Na nova |
|---|---|
| Manete com leitura (solta, fechando folgas, força nos dedos) | sob a cena, nos três modos, com marcos: solta, uma pastilha encosta, a outra encosta, 100 N, 200 N |
| ABS aliviando | caixa no modo Mexer; no passo 8 alterna sozinho |
| Cortar a pinça e o cilindro da manete (uma caixa) | Desmontar. **Diferença:** duas caixas, um corte de cada vez |
| Vista explodida | "Separar", do sistema, da pinça ou da manete. **Diferença:** cada peça sai na sua vez; em linha reta, como na antiga, algumas se atravessavam no caminho |
| Nomes das peças, ligar e desligar | igual, no modo Mexer; nos passos, os nomes dos dedos, do pistão e das mangueiras mostram força e pressão |
| Vistas: lado, frente, pinça, manete, ABS | "De onde olhar" |
| Vistas: pinça de frente para o corte, manete em corte | vêm com a caixa do corte e nos passos |
| Mostrar tudo; só a pinça; só a manete; só o caminho do fluido; só o ABS | "O que ver" |
| Isolar os sistemas freio, roda e direção | "O que ver": freio inteiro, roda dianteira, direção |
| Seis leituras | Mexer, e em "Os números de agora"; 12 estados comparados no navegador, iguais |
| Frase de cada fase; explicação do ABS aliviando | pé da cena e modo Mexer |
| Legenda do fluido, da moto (km/h, freando, parou) | pé da cena, com amostra das cores |
| Ficha com ligações, fatos e valor da peça agora | clique na peça ou no nome, em qualquer modo; mesmos textos de valor |
| Duplo clique centraliza a peça | igual |
| Procedimentos: pastilhas, pinça, folga da direção | Desmontar, os três, passo a passo |
| Eixo de direção tracejado até o chão | "O que ver": a direção |
| Grade do chão | **de fora:** o piso do estúdio, com sombra, ocupa o lugar dela |
| Bolinhas que correm sobre as mangueiras | **diferença:** o próprio tubo acende e avermelha; aliviando, fica azul |
| Passeio de 6 passos | 8 perguntas; o caminho do fluido e o ABS ganharam passo próprio |
| "Repetir" a frenagem | sozinha, em todos os passos com movimento |
| Medidas do freio com origem; o que é suposto; três perguntas do caderno; três imagens dos manuais; ligações E002, E009 e F5-FOTO | embaixo da cena |
| `#F5/pinca` | abre no passo 3, a pergunta da pinça |

## O que mudou de propósito, além das linhas acima

- **Folga da direção, passo 2:** a antiga empurrava a roda e o guidão de lado; agora a frente vira em torno do eixo de direção. **Passo 1:** a antiga também levava a roda para o lado; agora ela sobe. O texto do manual não mudou.
- **Mangueira da manete:** no desenho ela nasce na conexão do cilindro (peça modelada); na geometria da antiga começava uns 5 cm ao lado, sem tocar nela. É ajuste de apresentação.
- **Aparência:** estúdio, moto translúcida em volta, corte hachurado, roda e garfo em transparência perto da pinça.
- **E se o pino-guia emperrar?** é ilustração, sem número.

## Supostos que aparecem na cena

Razão 5 da manete (os 500 N no pistão), folga real de 0,15 mm (desenhada 20 vezes maior) e o ABS a um quarto da pressão (ALIVIO, já na antiga). Todos ditos na página.

## Resultado (26/12/2026)

| Critério | Resultado |
|---|---|
| Três juízes acertam as cinco perguntas | **passou**: 5, 5 e 5. Na Q5 (a borracha puxa o pistão) a certeza foi de 65, 72 e 76 %, e os três dizem que concluíram da deformação |
| Comparação às cegas, ao menos 5 de 6 | **passou**: 6 de 6 para a nova, nas duas ordens |
| Acabamento, no máximo 0,3 abaixo da elétrica | **passou**: 3,83 contra 3,75 |
| 390 px, ao menos metade dos quadros/s da antiga | **passou**: 21,4 contra 17,7, sem placa de vídeo, com outros navegadores abertos na máquina |
| Colisão, números iguais, inventário | **passou**: 9 posições da manete e 14 do separar; 12 estados com as mesmas leituras |
| Testes | tipos, vitest 804 de 804, Python 16, build, navegação, assuntos 726, tema e tela cheia |
| Elétrica e freio traseiro depois da mudança no molde (`curso.ts`) | iguais: 228 e 112 instantes, 0 de diferença |

**Limites do julgamento.** A sondagem mostrou que os juízes recebem a mensagem do dono que pediu a migração; ela não diz qual versão é qual. Dois dos seis notaram que a imagem do acabamento era do próprio freio, embora o
texto dissesse "outro assunto": a nota deles não é cega quanto à página (o texto foi corrigido para os próximos módulos). As barras "folga" e "pressão" do passo 6 são medidores com nome e ajudam na Q4.

**Mudou depois do julgamento, sem novo julgamento:** a seção das borrachas ficou menos escura.

**Críticas que ficaram:** a causa da volta do pistão fica por deduzir (a seta está no pistão, não na borracha); os movimentos no corte são pequenos; "Pastilha do pistão" e "Outra pastilha" ficam do mesmo lado, com traços que se cruzam;
"Pino-guia" aponta para a parte laranja; a 37,7 bar o fluido é laranja e a legenda só tem amarelo e vermelho; a unidade do ABS é uma caixa simples (L1); granulado da sombra na pinça.
