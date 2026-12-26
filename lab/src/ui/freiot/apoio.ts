// Textos de apoio do freio traseiro: perguntas do caderno, o que é suposto, medidas, imagens de referência e ligações.
import { COTAS_FREIO_T } from '../../pecas/freio-t-vivo';
import { h } from '../comum';

const PERGUNTAS = [
  'A pinça traseira tem um pistão só. Como ela aperta as duas faces do disco?',
  'O pedal multiplica a força do pé. Onde fica o braço curto, e para que lado ele empurra a haste?',
  'O fluido do pedal passa pela mesma unidade ABS do freio dianteiro. Os dois circuitos se misturam lá dentro?',
];
const IMAGENS: [string, string, string][] = [
  ['catalogo/fotos/p37-freio-traseiro.jpg', 'Catálogo de peças, prancha 37: freio traseiro explodido', 'Catálogo de peças NS200 (BS IV), prancha 37: pinça, cilindro mestre, reservatório, mangueira, pastilhas. <code>manuais/bajaj-pulsar-ns200-parts-manual.pdf</code>'],
  ['catalogo/fotos/p38-pedal-freio-traseiro.jpg', 'Catálogo de peças, prancha 38: pedal do freio traseiro', 'Prancha 38: pedal, eixo, interruptor da luz de freio e molas.'],
  ['pecas/abs-mangueiras-traseiro.jpg', 'Roteamento das mangueiras do ABS traseiro', 'Training Notes FI USD ABS (Anexo C): mestre traseiro → ABS → pinça, pela balança. Daqui saiu o arranjo (escala pelo disco).'],
];
export function apoioFreioT(): HTMLElement[] {
  const base = import.meta.env.BASE_URL, det = (html: string, classe = 'fatos') => { const d = h('details', { class: classe }); d.innerHTML = html; return d; }, liga = h('p', { class: 'nota' });
  liga.innerHTML = 'Veja também a conta deste freio, na <a href="#E016">E016 (freio traseiro)</a>. Esta é a página nova, em avaliação: <a href="#F5-FREIOT">abrir a página atual</a>.';
  return [
    det(`<summary>Três perguntas para tentar antes</summary><p><strong>Antes de mexer, responda no caderno</strong> (<code>experimentos/E016-freio-traseiro.md</code>):</p><ol>${PERGUNTAS.map((p) => `<li>${p}</li>`).join('')}</ol>`),
    det('<summary>O que este desenho é, e o que é suposto</summary><p class="nota">Geometria <strong>gerada a partir dos fatos</strong> (nível L1), nada medido. A pinça, as pastilhas, o disco, o pedal, o cilindro mestre e o reservatório têm a forma tirada de fotos das peças. '
      + 'O disco à direita vem da foto do manual BR; a posição da pinça (no alto do disco, sobre a balança), do eixo do pedal, do mestre e do reservatório vem da figura de roteamento das mangueiras do ABS (Anexo C), com o disco de 230 mm como escala. '
      + 'A razão do pedal e o pistão da pinça são suposições (pendência P08), as mesmas da <a href="#E016">E016 (freio traseiro)</a>.</p><p class="nota">Arraste para girar, role para aproximar, clique numa peça; duplo clique centraliza nela.</p><p class="nota">Moto translúcida: modelo de Nicole Rozas (Sketchfab), CC BY-NC 4.0, modificado.</p>'),
    det('<summary>De onde vem cada medida do freio (e o que é suposto)</summary><table><tbody>' + COTAS_FREIO_T.map((c) => `<tr><td>${c.o}<br><small>${c.fonte}</small></td><td>${c.valor}</td><td><span class="selo ${c.origem === 'manual' ? 'oficial' : 'estimado'}">${c.origem}</span></td></tr>`).join('')
      + '</tbody></table><p class="nota">As duas folgas fecham quase ao mesmo tempo na moto; aqui o pistão vai primeiro e a pinça depois, para dar para ver. As cores laranja e azul são do desenho: na peça real, pinça e suporte são pretos.</p>'),
    det(`<summary>Imagens de referência dos manuais (de onde saíram as peças e o arranjo)</summary><div class="figs">${IMAGENS.map(([a, alt, l]) => `<figure><img loading="lazy" src="${base}${a}" alt="${alt}"><figcaption>${l}</figcaption></figure>`).join('')}</div>`, 'fatos referencias'),
    liga,
  ];
}
