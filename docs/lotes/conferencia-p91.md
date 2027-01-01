# P91, lotes 3 a 6: o que ainda era da moto antiga na moto inteira

Escrito em 01/01/2027. **Só verificação:** fotos e pranchas entram na montagem, nada foi medido na moto e nenhum dado publicado é previsto. Nível A. A regra está em `docs/margens.md` ("P91, lotes 3 a 6") e foi escrita antes de julgar.

Medir de novo: mapa do que é antigo, `ref/blender/mapa_antigas.py`; silhueta, `ref/casca/camera_fotos.py` com `--inicio dados/casca-ug2-cameras.json`.

## Lote 3: traseira

Três peças da prancha 45 da UG2, em `ref/blender/casca_ug2_traseira.py`: capa da corrente com para-lama (JL181205), acabamento da balança, só do lado direito (JL181253), e para-lama de trás com dois braços (DT181416). Imagens: `conferencia-p91-traseira.jpg` (foto, depois, antes) e `conferencia-p91-capa-corrente.jpg` (peça solta, na mesma ordem).

**Fotos.** As 18 do anúncio (JL181205, JL181209 e JL181253) foram baixadas por uma sessão interrompida. Aqui se conferiram de novo: as 18 somas sha256 batem com as fichas, e as formas batem com as pranchas 45 e 28. Os anúncios não mostram o código; ele vem da prancha. O para-lama de trás não tem foto da peça solta: só montado.

**Inventário.** O script da sessão interrompida citava um inventário que não existia. Foi feito agora, por um juiz sem contexto, **depois** da primeira versão do script, e não antes, como pede a regra. O script foi corrigido por ele.

| Item do inventário | Na peça? |
|---|---|
| Capa: arco com ponta em ogiva, vincos ao longo, rebaixo em flecha, recorte na frente | sim |
| Capa: dois pés com anel vazado | sim, com forma diferente da real (os seis juízes) |
| Capa: aba do lado direito com dois furos | sim; sem o ressalto em gota nem o rebaixo pequeno |
| Capa: calha com quina, lança, janela em cunha, dois parafusos, degrau embaixo | sim; a alça dos parafusos é mais redonda que a real |
| Capa: lingueta por dentro | sim, simples |
| Capa: nervuras, gravações e marcas do molde, fenda da ponte | não |
| Acabamento: contorno, dedo, recorte, aba, rebaixo, dois parafusos | sim; o canto largo do rebaixo é mais redondo que o real |
| Acabamento: verso (cubos, nervura, pino) | não: fica escondido |
| Para-lama de trás: arco, abas, braços só à direita, rebaixo do topo com parafuso | sim |
| Para-lama de trás: bolso entre os braços | só do lado direito; do esquerdo saía amassado e foi tirado |

**Juízes** (nova / antiga; ordem trocada, peça por peça):

| Juiz | Para-lama de trás | Capa da corrente | Acabamento |
|---|---|---|---|
| 1 | 3 / 2 | 3 / 2 | 4 / 2 |
| 2 | 3 / 2 | 3 / 2 (à antiga solta deu 1) | 4 / 2 |
| 3 | 3 / 2 | 3 / 2 | 4 / 2 |
| 4, depois da correção | 3 / 2 | 3 / 2 | 4 / 1 |
| 5, depois da correção | 3 / 2 | 3 / 2 | 4 / 1 |
| 6, depois da correção | 3 / 2 | 3 / 1 | 4 / 2 |
| **Média final** | **3,0: não passa** | **3,0: não passa** | **4,0: passa** |

Os seis preferiram a nova nas três peças. Na primeira rodada as letras X e Y estavam trocadas entre as pranchas de um mesmo juiz; os três perceberam e avisaram, e as notas acima já estão na versão certa. A correção permitida foi usada e não subiu as duas notas. Elas ficam publicadas assim, com o motivo na ficha.

**Silhueta da peça solta** (IoU). Em negrito, as fotos guardadas, que não serviram para modelar:

| Peça | Fotos |
|---|---|
| Capa da corrente, 00531714 | **-3: 0,839; -4: 0,839; -7: 0,840**; -2: 0,848; -5: 0,786. Antiga nas guardadas: 0,80, 0,66 e 0,77 |
| Acabamento, 00515555 | **-1: 0,951; -2: 0,957; -3: 0,935; -4: 0,942; -5: 0,884** |
| Para-lama de trás | sem foto solta |

**Silhueta nas 14 fotos do giro:** média de 0,9168 para 0,9184. Nas quatro guardadas, de 0,9269 para 0,9267. A regra pede que esta não caia: **não passa, por 0,0002**, e quem puxa é a giro-10 (−0,0042). As outras três sobem.

**Encontros.** Nada cruza roda, pneu, disco, coroa ou corrente. Menores folgas: capa e corrente, 0,6 mm; capa e pneu, 0,9 mm; para-lama de trás e pneu, 2,6 mm; capa e aro, 11,6 mm. A versão que os juízes viram tinha um defeito: o pé da frente da capa, do lado da corrente, entrava no pneu (82 faces). Foi levado de 6 a 21 mm à frente **depois** da rodada e das silhuetas, sem novo julgamento.

**Suposto:** espessuras, fundo dos relevos, largura no nariz e tudo o que fica por dentro.
