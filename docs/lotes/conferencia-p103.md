# P103 · Filtro de gasolina em linha

01/01/2027. Só verificação: nada foi medido e nenhum dado publicado foi previsto. A forma não passou por juízes; a pendência não pede.

![Antes e depois; a vista do filtro e o passo 2 em corte; separada, e a foto do DT171814](conferencia-p103.jpg)

Na ordem: antes, depois, a vista nova "Filtro de gasolina, debaixo do tanque", o passo 2 em corte, "Separar, a bomba" e a foto que deu a forma.

## A moto do Brasil tem esse filtro? Continua em dúvida

| Fonte | O que diz |
|---|---|
| Manual do usuário da UG2, PDF p. 49, itens 6 e 7 | trocar o filtro em linha a cada 15.000 km; verificar as mangueiras de engate rápido aos 20.000 |
| Catálogo da UG2, prancha 41 (PDF p. 85, "Bottom Side") | desenha um cilindro claro por baixo do tanque, à esquerda da flange da bomba, com um tubo de cada lado; chamadas sem número, e a tabela não o lista |
| Manual brasileiro, PDF p. 67, itens 8 e 8a | só lista o filtro para a Dominar 250 e a 400 |
| Versão anterior, catálogo Euro III/IV, prancha 45 | item 6, `DT171814`, filtro fino; `DT171087` e `DT171089` são os tubos dele |
| Loja Bajaj Matriz, México | vende o `DT171814` para "Ns 200 FI", sem ano e sem citar a UG2 |

Nenhuma fonte liga o código à UG2. O desenho segue a prancha 41, e a dúvida está escrita na ficha, na página da injeção e na manutenção.

## O que é suposto

- O tamanho: corpo de 30 mm por 61, 96 com os bicos, na escala de um bico de 6,3 mm.
- O lugar exato, o lado por onde a gasolina entra, o papel de dentro e o caminho das duas mangueiras.
- A falta da terceira boca: a peça da foto tem um T que vai ao regulador fora da bomba; a prancha 41 não deixa ver se o da UG2 tem.

## O que foi conferido

- A gasolina sai da bomba, entra no filtro por fora do papel, atravessa-o uma vez, sai pelo meio e chega ao injetor, sempre por dentro dos tubos (`inj-sistema.test.ts`).
- Filtro e mangueiras não entram em nada: na página, ao separar e na moto inteira, sem exceção nova (`inj-sistema`, `inj-vizinhos` e `atravessam`).
- Folga do filtro até a peça mais próxima, um prisioneiro da bomba: 7 mm. Na saída da bomba a mangueira passa a 1 mm da placa.
