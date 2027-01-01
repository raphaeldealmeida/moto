// Textos de apoio do trem de força: perguntas do caderno, o que é suposto, medidas da embreagem, pranchas e ligações.
import { COTAS_EMBREAGEM } from '../../pecas/embreagem';
import { vizinhas } from '../cambio-no-lugar';
import { h } from '../comum';

const PERGUNTAS = [
  'Em 1ª marcha, quantas voltas o virabrequim dá para a roda traseira dar uma volta? E em 6ª?',
  'O pinhão e a coroa giram no mesmo sentido ou em sentidos contrários? E o virabrequim em relação à roda?',
  'Puxando a manete da embreagem, o que continua girando e o que para?',
];
const PRANCHAS: [string, string][] = [['p07-virabrequim', 'Prancha 7: virabrequim, biela e pistão.'], ['p18-embreagem', 'Prancha 18: embreagem (cesta, discos, cubo, molas).'], ['p08-transmissao', 'Prancha 8: câmbio (eixos e engrenagens).'], ['p36-cubo-traseiro-relacao', 'Prancha 36: cubo traseiro, coroa e corrente.']];
export function apoioTrem(): HTMLElement[] {
  const base = import.meta.env.BASE_URL, det = (html: string, classe = 'fatos') => { const d = h('details', { class: classe }); d.innerHTML = html; return d; }, liga = h('p', { class: 'nota' });
  liga.innerHTML = 'Contas: <a href="#E004">do vaivém do pistão à roda</a> (E004) e <a href="#E013">a embreagem gasta ainda aguenta?</a> (E013). Folga da corrente com a suspensão: <a href="#E015">E015</a>.';
  return [
    vizinhas('trem'),
    det(`<summary>Três perguntas para tentar antes</summary><p><strong>Antes de mexer, responda no caderno</strong> (<code>experimentos/F5-trem-de-forca.md</code>):</p><ol>${PERGUNTAS.map((p) => `<li>${p}</li>`).join('')}</ol>`),
    det('<summary>O que este desenho é, e o que é suposto</summary><p class="nota">Os dentes de todas as engrenagens são oficiais (manual de serviço) e a distância pinhão–coroa sai da corrente de 108 elos. As posições do motor e do câmbio, a inclinação do cilindro e o lado da corrente são estimados (<em>a conferir</em>). Tudo gira em câmera lenta com as relações reais.</p>'
      + '<p class="nota">A folga entre os discos é desenhada 6 vezes maior, e o desgaste, 2,5 vezes. O amarelo mostra por onde a força passa e em que ordem; não é medida. O vermelho nos discos mostra onde há atrito, sem número.</p>'
      + '<p class="nota">A embreagem é a da página anterior. Pistão, biela, virabrequim, câmbio, roda e balança são as peças já modeladas para as páginas das válvulas, do câmbio e da suspensão, postas no lugar daqui; o câmbio fica 1,5 mm mais para dentro, para a ponta do eixo caber na embreagem. O dente do pinhão e da coroa e as placas da corrente têm forma simples.</p>'
      + '<p class="nota">Arraste para girar, role para aproximar (no ponto do cursor), clique numa peça; duplo clique centraliza nela.</p><p class="nota">Moto translúcida: modelo de Nicole Rozas (Sketchfab), CC BY-NC 4.0, modificado; a roda e a balança dele saíram, para dar lugar às daqui.</p>'),
    det('<summary>De onde vem cada medida da embreagem (e o que é suposto)</summary><table><tbody>' + COTAS_EMBREAGEM.map((c) => `<tr><td>${c.o}<br><small>${c.fonte}</small></td><td>${c.valor}</td><td><span class="selo ${c.origem === 'manual' ? 'oficial' : 'estimado'}">${c.origem === 'foto' ? 'pela foto' : c.origem}</span></td></tr>`).join('')
      + '</tbody></table><p class="nota">A UG2 tem embreagem assistida e deslizante (<em>Assist &amp; Slipper</em>, no manual do proprietário). As fotos do cubo desta moto (YJP88009) mostram as rampas nos três braços: os dois lados de cada braço inclinam para o mesmo lado, no sentido desenhado aqui. As do platô não aparecem em nenhuma foto achada da NS200 e seguem o princípio visto na Dominar 400, <strong>que não é desta moto</strong>. As fotos não dão medida: o ângulo das rampas, a folga e o afastamento são supostos e só dão forma ao desenho: não há ângulo, força nem torque de escape publicado, e nenhuma conta da página os usa. <a href="#F5-TREM/rampas">Ver as rampas</a>. A tampa não foi desenhada.</p>'),
    det(`<summary>Imagens de referência do catálogo de peças</summary><div class="figs">${PRANCHAS.map(([a, l]) => `<figure><img loading="lazy" src="${base}pecas/${a}.jpg" alt="${l}"><figcaption>${l}</figcaption></figure>`).join('')}</div><p class="nota">Fonte: <code>manuais/bajaj-pulsar-ns200-parts-manual.pdf</code>.</p>`, 'fatos referencias'),
    liga,
  ];
}
