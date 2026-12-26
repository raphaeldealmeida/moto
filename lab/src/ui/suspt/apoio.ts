// Textos de apoio da suspensão traseira: perguntas do caderno, o que é suposto, medidas, imagens de referência e ligações.
import { COTAS_SUSP } from '../../pecas/susp-viva';
import { h } from '../comum';

const PERGUNTAS = [
  'A roda sobe 120 mm. O amortecedor encurta os mesmos 120 mm? Por quê?',
  'Se a mola já segura a moto, para que serve o óleo?',
  'Que peças sobem junto com a roda, e quais ficam paradas no quadro?',
];
const IMAGENS: [string, string][] = [['JL122006-mlco-1.webp', 'Amortecedor JL122006, foto de anúncio (Mercado Livre)'], ['ug2-26.jpg', 'Catálogo UG2, prancha 26: balança e amortecedor'], ['JL122013-99rpm-1.jpg', 'Balança JL122013 explodida (99rpm)']];
export function apoioSuspT(): HTMLElement[] {
  const base = import.meta.env.BASE_URL, det = (html: string, classe = 'fatos') => { const d = h('details', { class: classe }); d.innerHTML = html; return d; }, liga = h('p', { class: 'nota' });
  liga.innerHTML = 'Fichas: <a href="#CAT/p28.1">amortecedor</a>, <a href="#CAT/quadro.balanca">balança</a>, <a href="#CAT/p28.17">eixo da balança</a>. A conta desta suspensão está na <a href="#E010">E010</a>.';
  return [
    det(`<summary>Três perguntas para tentar antes</summary><p><strong>Antes de mexer, tente responder:</strong></p><ol>${PERGUNTAS.map((p) => `<li>${p}</li>`).join('')}</ol>`),
    det('<summary>O que este desenho é, e o que é suposto</summary><p class="nota">Amortecedor e balança modelados a partir de fotos e pranchas das peças; <strong>o interior do amortecedor é suposto</strong>. '
      + '<strong>O lugar onde o amortecedor prende</strong> foi medido no desenho da balança do catálogo, com margem de uns 2 cm; a <a href="#E010">E010</a> usa o mesmo valor. A força da mola é calculada, não medida. A intensidade do óleo passando e as setas dele ilustram o sentido, sem número.</p>'
      + '<p class="nota">O quadro fica parado, como numa bancada, e é a roda que sobe. Na lomba, a moto inteira se inclina em volta da roda da frente, na altura que a conta dá para a traseira; a roda da frente não passa na lomba.</p>'
      + '<p class="nota">Arraste para girar, role para aproximar (no ponto do cursor), clique numa peça; duplo clique centraliza nela.</p><p class="nota">Moto translúcida: modelo de Nicole Rozas (Sketchfab), CC BY-NC 4.0, modificado; a roda, a balança e o amortecedor dele saíram, para dar lugar aos daqui.</p>'),
    det('<summary>De onde vem cada medida da suspensão (e o que é suposto)</summary><table><tbody>' + COTAS_SUSP.map((c) => `<tr><td>${c.o}<br><small>${c.fonte}</small></td><td>${c.valor}</td><td><span class="selo ${c.origem === 'manual' ? 'oficial' : 'estimado'}">${c.origem}</span></td></tr>`).join('')
      + '</tbody></table><p class="nota">Azul na balança e verde nos esticadores são cores do desenho. O amortecedor tem as cores da foto: ponta dourada, mola vermelha e ponta preta; a mola clareia com a força só no desenho. A corrente, o disco de freio e o paralama não aparecem.</p>'),
    det(`<summary>Fotos e pranchas de referência</summary><div class="figs">${IMAGENS.map(([a, l]) => `<figure><img loading="lazy" src="${base}catalogo/fotos/${a}" alt="${l}"><figcaption>${l}</figcaption></figure>`).join('')}</div>`, 'fatos referencias'),
    liga,
  ];
}
