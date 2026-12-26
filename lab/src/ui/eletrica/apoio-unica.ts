// Textos de apoio da página única da elétrica (P58): o que as três páginas de origem diziam, sem repetir.
import { COTAS_ELET } from '../../pecas/elet-viva';
import { COTAS } from '../../pecas/partida-viva';
import { h } from '../comum';

/** As três perguntas do caderno da E012 e as três do alternador. */
export const PERGUNTAS_E = [
  'O rotor gira sempre junto com o virabrequim, mas a corrente que o alternador entrega quase para de crescer acima de uns 4000 rpm. O que no estator segura a corrente quando a rotação sobe?',
  'O regulador fica longe do motor, sob o banco, e é cheio de aletas. Com a bateria cheia, para onde vai a energia que o alternador continua produzindo?',
  'As cargas saem do fio do regulador antes do fusível principal, que fica no relé de partida. Então que corrente passa por esse fusível: a do alternador inteira, ou só a que entra na bateria e sai dela?',
];
export const PERGUNTAS_A = [
  'Os ímãs giram e as bobinas ficam paradas. De onde vem a corrente, se nada encosta em nada?', 'Saem três fios do alternador, e a bateria só aceita corrente num sentido. O que precisa existir no meio do caminho?',
  'Parado no sinal, com farol e ventoinha ligados: a bateria está enchendo ou esvaziando?',
];
/** As seis imagens da página da elétrica e as cinco do alternador: nove diferentes. */
export const IMAGENS: [string, string][] = [
  ['pecas/eletrica-circuito-carga.png', 'Diagrama do circuito de carga (nota de treinamento da Pulsar NS200 FI ABS USD, p. 131): magneto (3 fios Y) → regulador (saída W/B, terra própria) → emenda de onde saem as cargas → fusível de 30 A no relé de partida → bateria (fio R); caixa de fusíveis de 7,5 e 15 A para a chave e o painel; o alerta de bateria fraca vai pela rede CAN. Daqui saiu o caminho da corrente.'],
  ['pecas/eletrica-chicote.jpg', 'Mesma nota, roteamento do chicote: conector do magneto e do regulador sob o tanque; bateria, regulador, caixa de fusíveis, relé de partida e ECU juntos sob o banco do piloto. A distância entre os eixos das rodas é a escala da posição da bateria.'],
  ['pecas/eletrica-sob-o-banco.jpg', 'Mesma nota, p. 31: a bateria inclinada, com o positivo (vermelho) na frente, o cânister logo atrás e o regulador do lado esquerdo, mais à frente.'],
  ['pecas/eletrica-de-cima.jpg', 'Mesma nota, p. 33, de cima: relé de partida do lado direito, ECU em pé ao lado da bateria e caixa de fusíveis atrás do cânister.'],
  ['catalogo/fotos/p23-partida-estator.jpg', 'Catálogo de peças NS200 (BS IV), prancha 23: motor de partida (1), engrenagens intermediárias, embreagem de partida, rotor (10) e estator completo (19, JL 3510 38).'],
  ['catalogo/fotos/p24-ignicao-cdi-bobina.jpg', 'Prancha 24: regulador (14, JL 4020 01 / 07).'],
  ['catalogo/fotos/p56a-bateria-fusiveis.jpg', 'Prancha 56A: cinta (13), bateria 12 V 8 Ah VRLA (15, JU 4018 03), relé de partida (16) e fusíveis (17, 18).'],
  ['catalogo/fotos/p17-tampa-magneto.jpg', 'Prancha 17: tampa do magneto (1), tampinha do ponto (2), junta (5) e os 9 parafusos (6).'],
  ['catalogo/fotos/ug2-22.jpg', 'Catálogo UG2, prancha 22: rotor e estator'], ['catalogo/fotos/PD402006-rota-1.jpg', 'Regulador PD402006, foto de anúncio'], ['catalogo/fotos/ug2-50.jpg', 'Catálogo UG2, prancha 50: bateria'],
];
export const FICHAS: [string, string][] = [['eletrica.estator', 'estator'], ['eletrica.rotor', 'rotor'], ['eletrica.regulador', 'regulador'], ['eletrica.bateria', 'bateria'], ['eletrica.motor_partida', 'motor de partida'], ['p23.6', 'engrenagem da embreagem'], ['p23.9', 'corpo da embreagem']];

export function apoioUnico() {
  const base = import.meta.env.BASE_URL, det = (html: string, classe = 'fatos') => { const d = h('details', { class: classe }); d.innerHTML = html; return d; };
  const perguntas = det(`<summary>Seis perguntas para tentar antes</summary><p><strong>Antes de mexer, responda no caderno</strong> (<code>experimentos/E012-carga-eletrica.md</code>, seção do 3D):</p><ol>${PERGUNTAS_E.map((p) => `<li>${p}</li>`).join('')}</ol><p>E sobre o alternador:</p><ol start="4">${PERGUNTAS_A.map((p) => `<li>${p}</li>`).join('')}</ol>`);
  const sobre = det('<summary>O que este desenho é, e o que é suposto</summary><p class="nota">Peças modeladas a partir de fotos e desenhos dos manuais, do catálogo e de anúncios. <strong>Nada foi medido na moto</strong>. O painel, a caixa de fusíveis e a caixa da bateria têm forma simples (nível L1), e o farol e a ventoinha também. Os 18 dentes das bobinas foram contados numa foto; os 12 ímãs são supostos.</p>'
    + '<p class="nota">O arranjo vem das pranchas 17, 23, 24, 56 e 56A do catálogo, do diagrama do circuito de carga e da figura do roteamento do chicote da nota de treinamento da FI ABS (bateria, regulador, fusíveis e relé juntos sob o banco do piloto) e do manual de serviço (cap. 16, p. 16-22: o estator é parafusado por dentro da tampa do magneto e entra no copo do rotor quando ela fecha). O estator (Ø100 mm) tem cota de anúncio, de confiança baixa; a bateria (150 × 87 × 105 mm) vem da ficha da Exide XLTZ9, de reposição; o rotor, o regulador, o motor de partida e as posições sob o banco são suposições. O caminho dos fios é do desenho.</p>'
    + '<p class="nota"><strong>A central (ECU) ficou de fora</strong> desta cena: ela vai em pé, presa no lado esquerdo da caixa da bateria (nota de treinamento da FI, p. 31 e 33). A volta da corrente pelo metal da moto também não aparece. As correntes são as do modelo da <a href="#E012">E012 (carga da bateria)</a>, de validação inconclusiva. Os "e se" são ilustração, não ensaio.</p>'
    + '<p class="nota">Moto translúcida: modelo de Nicole Rozas (Sketchfab), CC BY-NC 4.0, modificado.</p>');
  const cotas = det('<summary>De onde vem cada medida</summary><h4>Alternador, regulador e bateria</h4><table><tbody>' + COTAS_ELET.map((c) => `<tr><td>${c.o}<br><small>${c.fonte}</small></td><td>${c.valor}</td><td><span class="selo ${c.origem === 'manual' ? 'oficial' : 'estimado'}">${c.origem}</span></td></tr>`).join('') + '</tbody></table>'
    + `<h4>Partida</h4><ul>${COTAS.map((c) => `<li>${c.o}: <b>${c.valor}</b> (${c.origem})</li>`).join('')}</ul>`
    + '<p class="nota">O roxo dos ímãs e dos dentes, o laranja, o azul e o verde-água e o tom claro dos fios apagados são do desenho, assim como o cinza da bateria. Na moto, os três fios do alternador são amarelos.</p>');
  const refs = det(`<summary>Fotos e pranchas de referência</summary><div class="figs">${IMAGENS.map(([a, l]) => `<figure><img loading="lazy" src="${base}${a}" alt="${l.split(/[:(]/)[0].trim()}"><figcaption>${l}</figcaption></figure>`).join('')}</div>`, 'fatos referencias');
  const liga = h('p', { class: 'nota' }); liga.innerHTML = `Fichas: ${FICHAS.map(([id, t]) => `<a href="#CAT/${id}">${t}</a>`).join(', ')}. Veja também a <a href="../aulas/13-sistema-eletrico.html">aula 13</a>, a conta da <a href="#E012">E012</a> e a da ventoinha, na <a href="#E017">E017</a>.`;
  return { perguntas, sobre, cotas, refs, liga };
}
