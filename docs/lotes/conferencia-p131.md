# P131 · Esticador da corrente em caracol, um desenho só

01/01/2027. Só verificação: as fotos entraram na montagem e no julgamento, e o tamanho é proporção de foto de anúncio. A regra foi escrita antes (`docs/margens.md`, "P131", commit d1cf9b8).

**Resultado: os cinco critérios passam, o da forma no limite.** Nota dos juízes: 3,5. Nenhuma tela foi aberta num navegador.

## O que estava errado

Havia dois desenhos. O da casca já era o caracol do anúncio. O de `susp-t-balanca.glb`, que abastece a suspensão, o trem de força, o catálogo e as peças por dentro, era uma gota com furos redondos, tirada do desenho do catálogo. O manual da carburada (2-30 impressa) mostra na moto uma peça com furos parecida: é a versão antiga. A nota de treinamento da FI e as fotos do giro da UG2 mostram o caracol com riscos.

## O que mudou

| Peça | Antes | Agora |
|---|---|---|
| Esticadores (`p28.8`, `p28.9`) | gota com cinco furos | caracol com 50 riscos, números pares de 2 a 50, letra L ou R, borda em ondas e garra dobrada |
| Pino do encosto | não existia | no braço, 27,3 mm à frente do eixo, encostado na borda. Nas fotos: 25 mm (giro) e 30 mm (nota de treinamento) |
| Rasgo do eixo | com o eixo no meio | com o eixo perto da frente, como com corrente nova: sobram 24 mm para trás. A espiral cresce 23 mm |
| Calço (`p28.13`) | losango por fora do esticador | na janela da parede de dentro do braço, como na prancha 26. Nas fotos ele não aparece por fora |
| Porca e cabeça do eixo | direto no calço | com a arruela redonda que as fotos mostram |

**Um desenho só:** contorno, riscos e lugar do pino estão em `ref/blender/esticador_corrente.py`. A casca não mudou: ainda traz os mesmos números escritos nela. Dois testes acusam se as duas formas se separarem: `ref/test_esticador.py` compara os números, e `lab/test/esticador.test.ts` compara as duas malhas publicadas.

## As notas

Três juízes sem contexto, ordem trocada, sem saber qual era a nova. Escala de 1 a 5.

| | Juiz 1 | Juiz 2 | Juiz 3 | Média |
|---|---|---|---|---|
| Caracol novo | 3,5 | 3,5 | 3,5 | **3,5** |
| Gota de antes | 1 | 1 | 1 | 1 |

Os três apontam o mesmo, e fica: entre o 2 e a garra o contorno desce quase reto, e na foto é redondo e fecha em gancho; a ponta da garra é fina demais; falta o degrau junto do 50; as ondas são fortes demais no lado estreito; os riscos param um pouco antes do furo; os números são mais limpos e salientes que os reais.
Os três primeiros são do contorno da casca, que a pendência manda não mudar. O furo é maior que o da foto em proporção, porque por ele passa o eixo de 15 mm.

Em cada linha: foto, nova, antes.

![Esticador](conferencia-p131-esticador.jpg)

Nota de treinamento da FI (p. 30 do PDF), lado direito montado, e o lado esquerdo visto por dentro, com o calço:

![Montado](conferencia-p131-montado.jpg)

## Suposto

A escala (a da casca), a espessura da chapa (3,5 mm; a foto inclinada dá uns 3), a fundura dos riscos e a altura dos números, o lado da dobra da garra (para fora), o raio do pino, a marca 10 nos dois lados, o tamanho do calço e da janela, a posição exata do rasgo.

## Para quem mexer na casca

Em `casca_ug2_detalhe.esticador`, trocar os números pelo módulo, sem mudar o resultado:

```python
import esticador_corrente as ec
cont = ec.contorno(cz); raio = ec.raio; p = lambda g, r: ec.ponto(g, r, cz)      # no lugar de raio, p, cont e da lista da garra
for g in [ec.grau(n) for n in range(10, 50)]:                                    # no lugar de np.arange(8, 268, 6.5)
```

Dois cuidados, se a casca for refeita: `chapa_ponta_e` e `chapa_ponta_d` agora trazem o pino, e a casca tem o dela em 30 mm, sem encostar na borda (fica a 3,6 mm): tirar o dela. E `calco_esticador` passou para dentro do braço.

## O que conferir nas telas

Computador e celular, claro e escuro:
1. `#MOTO?modo=dentro&cam=-0.1773,-0.5943,0.4119&alvo=0.2279,0.3476,0.1156`: caracol com a garra embaixo e o pino à frente, dos dois lados; ao separar, nada salta.
2. `#CAT/p28.9` e `#CAT/p28.8`: letra R e letra L legíveis, não espelhadas; `#CAT/p28.13`: dois calços.
3. `#F5-TREM`, passo 10; `#F5-SUSPT`, parado, separado e em "Entender"; o nome "Esticador da corrente" em cima da peça.
