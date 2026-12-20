# F5 · Freio dianteiro no lugar, em 3D

Página: aba **F5 · 3D** do laboratório. Dados: [`dados/grafo.json`](../dados/grafo.json) (peças, conexões e procedimentos) e os fatos novos em [`dados/fatos.json`](../dados/fatos.json). Geometria: [`lab/src/pecas/freio-d.ts`](../lab/src/pecas/freio-d.ts), gerada a partir dos fatos.

**O que é e o que não é.** É o freio dianteiro inteiro, da manete ao pneu, com o ABS, nas posições estimadas, ligado ao modelo da E002 (os números de cada peça mudam com a força nos dedos). **Não** é um modelo medido: as formas são blocos e cilindros nos níveis L1/L2 do plano, com proporções tiradas dos fatos. Os testes conferem as relações que importam: as pastilhas encostam nas faces do disco, no raio efetivo; os pistões têm o diâmetro da base; as mangueiras ligam o que o grafo diz que ligam; o disco cabe entre as pernas do garfo.

## Suas previsões (antes de abrir a aba)

1. **Por que a pinça tem pistões de um lado só e mesmo assim aperta as duas faces do disco?**
   - Resposta: ___ · desenho (setas de força): ___
   - Conferido na aba (corte pelo meio da pinça): ___
2. **Para trocar as pastilhas, precisa tirar a pinça da moto? O que sai primeiro?**
   - Resposta: ___
   - Conferido na aba (procedimento "Trocar as pastilhas"): ___
3. **Quando o ABS alivia, que trecho do circuito perde pressão, e o que o piloto sente na manete?**
   - Resposta: ___
   - Conferido na aba (marque "ABS aliviando"): ___

**Próxima pergunta (sua):** ___

## Na sua moto, só olhando (5 minutos, sem ferramenta)

Cada item corrige um fato marcado "a conferir". Anote e me diga; eu atualizo a base e a geometria se ajusta sozinha.

| Olhe | Anote | Fato que muda |
|---|---|---|
| ~~De que lado da roda dianteira fica o disco (sentado na moto)~~ | **resolvido pela foto do manual BR: direito** ([F5-reprojecao](F5-reprojecao.md)) | `freio.d.lado` |
| Na pinça, de que lado ficam os pistões (procure as tampas redondas e o banjo) | de fora / do lado da roda | (geometria da pinça) |
| A pinça fica atrás do garfo? Um pouco acima ou abaixo do eixo? | posição aproximada, em "horas de relógio" | `freio.d.angulo_pinca` |
| Quantas janelas tem a roda fônica (o anel com furos perto do cubo) | número | `roda.d.fonica_dentes` |
| Onde fica a unidade ABS (um bloco com 4 mangueiras e um conector) | atrás da coluna, debaixo do tanque? | `abs.x`, `abs.altura` |
| Código gravado na pinça ou no cilindro mestre (ex.: "Ø14", "1/2", "Bybre") | texto | `freio.d.cilindro_mestre_diametro`, pinça |

Uma foto de lado da roda dianteira já resolve os três primeiros.

---

## Verificação do Claude (não leia antes de responder)

<details><summary>Abrir</summary>

1. **A pinça é flutuante.** Os pistões empurram a pastilha do lado deles contra o disco. Pela terceira lei de Newton, o fluido empurra o corpo da pinça com a mesma força para o lado contrário; o corpo desliza nos pinos-guia do suporte e puxa a outra pastilha contra a outra face. As duas forças de aperto são iguais, por isso o atrito total é 2 × μ × força de aperto (é o "× 2" da conta da E002). Vantagem: menos peças e a pinça cabe no espaço da roda. Custo: se o pino-guia emperrar (sujeira, falta de graxa de silicone), a pastilha de um lado gasta mais e o freio perde força.
2. **Não precisa tirar a pinça** (manual de serviço Kawasaki/Bajaj, Brakes 12-14): tirar as travas → o pino → as pastilhas (a mola fica, só sai se for trocar). A precedência obriga: as travas seguram o pino, o pino segura as pastilhas. Na montagem: **empurrar os pistões para dentro** (as pastilhas novas são mais grossas: 9,35 mm contra o limite de 4 a 4,5 mm de lona), conferir a mola, e **bombear a manete antes de rodar**: na primeira apertada as pastilhas ainda não encostam no disco. Esse aviso está em destaque no manual porque já causou acidentes.
3. **Só o trecho entre a unidade ABS e a pinça.** A válvula de entrada fecha (isola o cilindro mestre), a de saída abre e manda fluido para o reservatório temporário; a pressão na pinça cai. A bomba devolve esse fluido para o lado do cilindro mestre, e é isso que o piloto sente como **pulsação na manete** (o manual avisa que é normal). Na página, "ABS aliviando" corta a pressão da pinça para 25 %: o número é ilustrativo; quanto o ABS real alivia depende do controlador (E007).

**Achado da construção:** a geometria derivada dos fatos acusou que o raio efetivo estimado (133 mm) só deixa a pastilha ter **33 mm de altura** sem passar da borda do disco de 150 mm de raio (2 × (150 − 133) = 34 mm, menos 1 mm de folga). Pastilhas de moto dessa classe costumam ter de 35 a 40 mm; se for o caso, o raio efetivo real fica perto de 130 mm, e o torque de frenagem da E002 cai ~2 %. Um teste automático cobra essa coerência agora.

**Limites:** formas simplificadas; massa e inércia das peças não entram (são da F6); a mangueira não se deforma; a posição do ABS e o roteamento seguem as fotos do Anexo C (de outra variante FI USD), não a moto brasileira.

</details>
