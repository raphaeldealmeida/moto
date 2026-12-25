# P54 · Partida elétrica como mecanismo vivo (25/12/2026)

Só verificação: nenhum dado publicado é previsto. A regra e as perguntas foram escritas antes de modelar (`docs/margens.md`, P54).
Página: `#F5-ELET/partida`. Modelo em `ref/blender/partida_ug2.py`, teste em `lab/test/partida3d.test.ts`.
Primeiro sistema feito pela skill `mecanismo-vivo`, por um agente sem o histórico da sessão que a escreveu. A sessão principal rodou em Sonnet 5.6.

## Juízes

Três agentes `Explore` por rodada (dois Opus e um Sonnet). Os seis explicaram certo o mecanismo só pelos desenhos.

| Forma (nota de cada juiz, média das 5 peças) | Rodada 1 | Rodada 2 |
|---|---|---|
| Juiz Opus | 3,5 | 3,7 |
| Juiz Sonnet | 3,4 | 3,8 |
| Juiz Opus | 3,4 | 3,7 |
| **Rodada** | **3,43, não passou** | **3,73, passou** |

Na rodada 2, o motor de partida ficou em 3,0, 3,0 e 3,5.

**Ressalva sobre o "às cegas":** a sondagem mostrou que o agente `Explore` recebe as mensagens do dono. Elas citavam o motor de partida
(o nome do sistema, pergunta A1), mas nenhuma nota, resposta ou commit. O que a regra exige (caminho, redução, sentido único, o que gira) não estava nelas.

## O que mudou depois do último julgamento, sem novo julgamento

Só frases: "a embreagem prende no rotor", o miolo que "gira solto", o "mais depressa que o corpo" no passo 4 e "Força" no gráfico. A forma é a julgada.

## O que é suposto

Os dentes de todas as engrenagens e, portanto, a redução de 30 para 1; os giros (350 e 2.200 voltas/min do virabrequim); o interior e o anel de
atrito do limitador; as travas; distâncias e espessuras. O motor de partida foi desenhado com 46 mm, contra 50 mm (também suposto) do fato, para caber no engrenamento.
Que o "limitador de torque" do manual (p. 16-23) é o conjunto JG621413 é inferência. Não há silhueta (IoU): nenhuma foto independente.

## Críticas que ficaram

Nariz e orelhas do motor de partida; gaiola com blocos curtos demais; a embreagem quase escondida nas vistas do conjunto; o quadro de baixo
cobre a engrenagem no passo 6; nomes apertados na explodida; "pista", "miolo" e "magneto" sem explicação. O tema escuro foi visto só nos passos 1 e 4, na rodada 1.

## Divergência encontrada

A ficha `p23.12` cita a prancha 8, e a tabela da prancha 21 da UG2 para no item 12, embora o desenho mostre o 13. Não mexido.

## O que faltava na skill

O agente listou 15 pontos (imagens do juiz, capturas, limites das ferramentas, nomes e cartões, engrenagens). Os principais entraram em
`.claude/skills/mecanismo-vivo/agente.md`. Ficaram sem solução: um render padrão para vários GLB e um jeito de contar dentes em imagem pequena.
