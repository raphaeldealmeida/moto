// Textos de apoio do quadro: perguntas do caderno, vantagens com a fonte, o outro lado, o que é suposto, figuras de referência e ligações.
import { h } from '../comum';
import { FRASE_BAJAJ } from './definicao';

const PERGUNTAS = ['Por que as vigas passam pelos lados do motor, e não por baixo?', 'Numa freada forte, que parte do quadro recebe a força primeiro?', 'Numa lombada, por que a roda de trás empurra o quadro em dois lugares?'];
/** Cada vantagem com de onde ela vem e de que versão é. */
export const VANTAGENS: { nome: string; texto: string; fonte: string; versao: string; selo: 'fabricante' | 'explicação geral' }[] = [
  { nome: 'Caminho direto', texto: 'A viga vai da caixa de direção ao pivô pelo lado do motor, sem descer pela frente e passar por baixo dele.', fonte: 'Bajaj, página sobre o quadro perimetral (texto de divulgação, aberta em 01/01/2027)', versao: 'Pulsar NS125, que também é perimetral', selo: 'fabricante' },
  { nome: 'Resiste à torção', texto: 'Duas vigas altas e afastadas uma da outra são mais difíceis de torcer. Torcer é quando a roda da frente inclina para um lado e a de trás fica.', fonte: 'Bajaj, a mesma página: o quadro não dobra nem torce na curva', versao: 'Pulsar NS125', selo: 'fabricante' },
  { nome: 'Espaço', texto: 'O motor fica entre as vigas.', fonte: 'explicação geral; que as vigas passam em volta do motor está também na Wikipédia em inglês, "Motorcycle frame"', versao: 'vale para todo quadro perimetral', selo: 'explicação geral' },
];
const OUTRO_LADO: [string, string][] = [['Largura', 'As vigas passam entre o motor e os joelhos de quem pilota, e ocupam esse espaço.'], ['Acesso ao motor', 'Com uma viga de cada lado, sobra menos lugar para a mão e a ferramenta.']];
/** Origem de cada coisa: [o quê, valor, de onde vem, selo]. */
export const FONTES_Q: [string, string, string, 'manual' | 'foto' | 'desenho' | 'suposto'][] = [
  ['Tipo do quadro', 'perimetral', 'UG2: manual do proprietário da Colômbia, 2025, p. 11 do PDF ("Tipo Perimetral"). FI ABS: p. 22, 24 e 28. Carburada: p. 18', 'manual'],
  ['Material', 'aço estampado', 'só a carburada publica: manual de serviço, p. 18 ("Pressed steel, Perimeter type")', 'manual'],
  ['Forma das vigas e dos tubos', 'pelas figuras', 'três desenhos do fabricante do quadro sem nada montado, de versões anteriores (2012, 2017 e 2021). A prancha 25 da UG2 mostra a mesma vista. Nenhuma foto do quadro nu foi achada', 'desenho'],
  ['Face de fora da viga e chapa do motor', 'pelas fotos', 'UG2: fotos da moto inteira e de um motor à venda ainda no quadro', 'foto'],
  ['Pivô e olhal do amortecedor', 'os do modelo da moto', 'os mesmos da página da suspensão traseira', 'foto'],
  ['Furos de trás do motor', 'faixa de 1 cm', 'manual de serviço da FI ABS, de antes do painel TFT, p. 93', 'manual'],
  ['Travessa do amortecedor', '6 cm atrás da figura', 'no lugar que a figura mostra está a caixa de ar do modelo; um dos dois está errado, e ela cedeu', 'suposto'],
  ['Espessura da chapa', '2,5 mm (de 1,5 a 4)', 'nenhuma fonte traz', 'suposto'],
  ['Vigas por dentro', 'ocas, sem nervura', 'nenhuma fonte mostra', 'suposto'],
  ['Lado direito', 'espelho do esquerdo', 'as figuras só mostram bem o esquerdo', 'suposto'],
  ['Diâmetro dos tubos', '27 mm em cima e 20 mm embaixo', 'pela figura, com faixa de 4 a 5 mm', 'suposto'],
  ['Cabos e mangueiras em volta das vigas', 'não aparecem aqui', 'em Peças por dentro, o caminho deles é suposto', 'suposto'],
];
const IMAGENS: [string, string, string][] = [
  ['JL111246-quadro-99rpm-1.jpg', 'Desenho do quadro sem nada montado, visto de trás e de cima', 'Quadro da NS200 BS6 (2021 a 2023), de antes da UG2. Mesma vista da prancha 25 da UG2. 99rpm.'], ['JL111106-quadro-riot-1.jpg', 'Desenho do quadro da primeira 200 NS, visto de trás', 'Quadro da primeira 200 NS (2012). A mesma figura está no manual da FI ABS. Riot Engine.'],
  ['52JL1045-motor-2025-chapamotoparts-1.webp', 'Motor à venda ainda dentro do quadro', 'UG2: motor de 2025 ainda no quadro. ChapaMotoParts.'],
];
export function apoioQuadro(): HTMLElement[] {
  const base = import.meta.env.BASE_URL, det = (html: string, classe = 'fatos') => { const d = h('details', { class: classe }); d.innerHTML = html; return d; }, liga = h('p', { class: 'nota' });
  liga.innerHTML = 'Veja também a <a href="../aulas/17-quadro-e-direcao.html">Aula 17</a>, com os outros tipos de quadro, a <a href="#F5-DIRECAO">direção por dentro</a>, a <a href="#F5-SUSPT">suspensão traseira</a> e <a href="#MOTO/u25.1">o quadro na moto inteira</a>.';
  return [
    det(`<summary>Três perguntas para tentar antes</summary><ol>${PERGUNTAS.map((p) => `<li>${p}</li>`).join('')}</ol>`),
    det(`<summary>As vantagens, e quem diz</summary><table><tbody>${VANTAGENS.map((v) => `<tr><td><b>${v.nome}.</b> ${v.texto}<br><small>Fonte: ${v.fonte}. Versão: ${v.versao}.</small></td><td><span class="selo ${v.selo === 'fabricante' ? 'oficial' : 'estimado'}">${v.selo}</span></td></tr>`).join('')}</tbody></table>
      <p><b>O que a Bajaj afirma:</b> ${FRASE_BAJAJ} que o da Pulsar 220 (manual de serviço da FI ABS, versão anterior à UG2, p. 24 do PDF). É frase do fabricante: aqui nada de rigidez foi medido nem calculado.</p>
      <p><b>O outro lado</b> (explicação geral, sem número da NS200):</p><ul>${OUTRO_LADO.map(([a, b]) => `<li><b>${a}:</b> ${b}</li>`).join('')}</ul>`),
    det(`<summary>De onde vem cada coisa (e o que é suposto)</summary><table><tbody>${FONTES_Q.map(([o, v, d, s]) => `<tr><td>${o}<br><small>${d}</small></td><td>${v}</td><td><span class="selo ${s === 'suposto' ? 'estimado' : 'oficial'}">${s}</span></td></tr>`).join('')}</tbody></table>
      <p class="nota">O laranja das vigas é cor do desenho. O motor do meio é o da moto translúcida, só para mostrar o lugar. Freios, tanque, banco e corrente não estão desenhados como peças aqui.</p><p class="nota">Arraste para girar, role para aproximar, clique numa peça; duplo clique centraliza nela.</p><p class="nota">Moto translúcida e motor: modelo de Nicole Rozas (Sketchfab), CC BY-NC 4.0, modificado.</p>`),
    det(`<summary>Figuras e fotos do quadro</summary><div class="figs">${IMAGENS.map(([a, alt, l]) => `<figure><img loading="lazy" src="${base}catalogo/fotos/${a}" alt="${alt}"><figcaption>${l}</figcaption></figure>`).join('')}</div>`, 'fatos referencias'),
    liga,
  ];
}
