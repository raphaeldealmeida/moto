// Textos de apoio do freio dianteiro: perguntas do caderno, o que é suposto, medidas, imagens de referência e ligações.
import { COTAS_FREIO } from '../../pecas/freio-vivo';
import { SOBRE_O_ABS } from '../abs-na-cena';
import { h } from '../comum';

const PERGUNTAS = [
  'Por que a pinça tem pistões de um lado só e mesmo assim aperta as duas faces do disco?',
  'Para trocar as pastilhas, precisa tirar a pinça da moto? O que sai primeiro?',
  'Quando o ABS alivia, que trecho do circuito perde pressão, e o que o piloto sente na manete?',
];
const IMAGENS: [string, string, string][] = [
  ['p35-freio-dianteiro.jpg', 'Catálogo de peças, prancha 35: pinça dianteira explodida', 'Catálogo de peças NS200 (BS IV), prancha 35: pinça, pastilhas, mola, sangrador e kits. <code>manuais/bajaj-pulsar-ns200-parts-manual.pdf</code>'],
  ['abs-mangueiras-dianteiro.jpg', 'Roteamento das mangueiras do ABS dianteiro', 'Training Notes FI USD ABS (Anexo C), p. 126: mestre → ABS → presilha com ilhó → pinça.'],
  ['abs-diagrama-blocos.jpg', 'Diagrama de blocos do ABS', 'Training Notes (Anexo C), p. 115: válvulas de entrada e saída, reservatório e bomba.'],
];
export function apoioFreioD(): HTMLElement[] {
  const base = import.meta.env.BASE_URL, det = (html: string, classe = 'fatos') => { const d = h('details', { class: classe }); d.innerHTML = html; return d; }, liga = h('p', { class: 'nota' });
  liga.innerHTML = 'Veja também a conta deste freio, na <a href="#E002">E002 (a cadeia do freio)</a>, e a direção, na <a href="#E009">E009</a>.';
  return [
    det(`<summary>Três perguntas para tentar antes</summary><p><strong>Antes de mexer, responda no caderno</strong> (<code>experimentos/F5-freio-dianteiro.md</code>):</p><ol>${PERGUNTAS.map((p) => `<li>${p}</li>`).join('')}</ol>`),
    det('<summary>O que este desenho é, e o que é suposto</summary><p class="nota">Geometria <strong>gerada a partir dos fatos</strong> (níveis L1/L2 do plano): proporções e posições estimadas, não um modelo medido. A pinça, as pastilhas, o disco, a manete e o cilindro dela têm a forma tirada de fotos das peças. ' + SOBRE_O_ABS
      + 'O lado do disco (direito) vem da foto do manual BR (página <a href="#F5-FOTO">O modelo sobre a foto</a>); a posição dos pistões e a do ABS seguem marcadas <em>a conferir</em>. A razão da manete (5) é suposta. O quanto o ABS alivia aqui (para um quarto da pressão) só ilustra.</p>'
      + '<p class="nota">Arraste para girar, role para aproximar (no ponto do cursor), clique numa peça; duplo clique centraliza nela. Os nomes das peças pequenas aparecem de perto.</p><p class="nota">Moto translúcida: modelo de Nicole Rozas (Sketchfab), CC BY-NC 4.0, modificado.</p>'),
    det('<summary>De onde vem cada medida do freio (e o que é suposto)</summary><table><tbody>' + COTAS_FREIO.map((c) => `<tr><td>${c.o}<br><small>${c.fonte}</small></td><td>${c.valor}</td><td><span class="selo ${c.origem === 'manual' ? 'oficial' : 'estimado'}">${c.origem}</span></td></tr>`).join('')
      + '</tbody></table><p class="nota">As duas folgas fecham quase ao mesmo tempo na moto; aqui o pistão vai primeiro e a pinça depois, para dar para ver. As cores laranja e azul são do desenho: na peça real, pinça e suporte são pretos.</p>'),
    det(`<summary>Imagens de referência dos manuais (de onde saíram as peças e o roteamento)</summary><div class="figs">${IMAGENS.map(([a, alt, l]) => `<figure><img loading="lazy" src="${base}pecas/${a}" alt="${alt}"><figcaption>${l}</figcaption></figure>`).join('')}</div>`, 'fatos referencias'),
    liga,
  ];
}
