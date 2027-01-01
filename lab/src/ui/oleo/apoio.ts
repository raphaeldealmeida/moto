// Textos de apoio da lubrificação: as perguntas do caderno, o que é suposto, as medidas, as fotos e as ligações. E o gráfico da pressão pela rotação.
import { COTAS_OLEO, GIRO_MAX, GIRO_MIN } from '../../pecas/oleo-viva';
import { h, num } from '../comum';
import { E, estado, T_FRIO } from './conta';
import { COR } from './pecas';

const PERGUNTAS = [
  'A tela (malha grossa) fica antes da bomba e o filtro de papel (fino) fica depois. Por que nessa ordem, e não o contrário?',
  'O interruptor de pressão fica no cabeçote, no fim do caminho e no ponto mais alto. Por que ali, e não logo na saída da bomba?',
  'A bomba é de deslocamento: cada volta empurra o mesmo volume. O que a válvula de alívio faz com o óleo frio e o giro alto, e por que ela não muda a conta da E018 em marcha lenta?',
];
const FOTOS: [string, string][] = [
  ['pecas/lubrificacao-fluxo.jpg', 'Manual de serviço (Kawasaki/Bajaj), cap. 7, p. 7-4: bomba com a válvula de alívio (a → b), filtro (c → d), tampa da embreagem e virabrequim (e → f), subida ao cabeçote (g). Daqui saiu o arranjo'],
  ['catalogo/fotos/99rpm-oil-pump.jpg', 'Bomba de óleo aberta, desenho do catálogo (99rpm)'],
  ['catalogo/fotos/p14-bomba-oleo.jpg', 'Catálogo NS200 (BS IV), prancha 14: bomba de óleo completa, anel elástico, pinos-guia e 3 parafusos M6 × 30'],
  ['catalogo/fotos/p11-carcaca-direita-filtro-oleo.jpg', 'Prancha 11: filtro de papel (24), anel O (25) e tampa (26)'],
  ['catalogo/fotos/p12-carcaca-esquerda-tela-oleo.jpg', 'Prancha 12: tela (14), tampa da tela (15) e bico de óleo (20)'],
  ['catalogo/fotos/JG571014-mlb-hf155-1.webp', 'Desenho cotado do Hiflofiltro HF155 (Ø41 × 69 mm), de anúncio do Mercado Livre que o dá para a Dominar 200'],
];
const hex = (c: number) => `#${c.toString(16).padStart(6, '0')}`, claro = ';box-shadow:0 0 0 1px #f4f1e8';
const cor = (c: string, t: string) => `<span class="sis-cor" style="background:${c}"></span>${t} `;
export const LEG = { sujo: cor(hex(COR.sujo), 'óleo sujo'), limpo: cor(hex(COR.limpo), 'óleo limpo'), puxa: cor(hex(COR.puxa), 'vão que cresce'), empurra: cor(hex(COR.empurra), 'vão que encolhe'), forca: cor(hex(COR.forca), 'empurrão do óleo'), mola: cor(hex(COR.mola), 'mola'), tinta: cor(hex(COR.tinta), 'marcas de tinta'), giro: cor(`${hex(COR.sentido)}${claro}`, 'para que lado gira') };

export function apoioOleo(): HTMLElement[] {
  const base = import.meta.env.BASE_URL, det = (html: string, classe = 'fatos') => { const d = h('details', { class: classe }); d.innerHTML = html; return d; }, fichas = h('p', { class: 'nota' });
  fichas.innerHTML = 'Fichas: <a href="#CAT/oleo.bomba">bomba</a>, <a href="#CAT/oleo.filtro">filtro</a>, <a href="#CAT/oleo.tela">tela</a>. A conta da pressão é a do experimento <a href="#E018">E018</a>.';
  return [
    det(`<summary>Três perguntas para tentar antes</summary><ol>${PERGUNTAS.map((p) => `<li>${p}</li>`).join('')}</ol><p class="nota">As respostas vão no caderno, em <code>experimentos/E018-pressao-do-oleo.md</code>, na seção do 3D.</p>`),
    det('<summary>O que tem dentro</summary><p class="nota">Use "Separar", na barra da cena, para ver as peças afastadas. Na ponta do eixo da bomba está o rotor de dentro, com 4 pontas; ele gira dentro do rotor de fora, com 5 vãos; a engrenagem branca, na outra ponta, é presa por uma trava. No tubo do corpo ficam o pistão, a mola e a arruela da válvula de alívio. A tela é uma gaiola com malha de arame, e o filtro é um papel em pregas fechado dos dois lados.</p>'),
    det(`<summary>O que este desenho é, e o que é suposto</summary><p class="nota">As peças foram modeladas a partir das fotos do manual de serviço e do catálogo. <strong>Nada foi medido na moto</strong>: o tamanho da bomba, o interior da válvula de alívio, o lugar da tela e do filtro e os canais são supostos. Nenhum manual diz onde esse óleo acaba: o fluxograma do manual de serviço da carburada (p. 7-4) só desenha uma seta saindo da válvula, para o lado da entrada da bomba. Pode voltar à entrada da bomba ou cair no cárter; esta página supõe a entrada. As galerias são furos da carcaça e do cilindro: o desenho só mostra o caminho. O filtro tem as cotas do HF155 (Ø41 × 69 mm).</p>`
      + `<p class="nota">A pressão é a do modelo da <a href="#E018">E018</a> (validação fraca, P07), calibrado em 0,8 bar a 50 °C e 1.400 voltas; acima da abertura, a válvula de alívio a segura (suposto). O interruptor indica pressão baixa abaixo de ${num(E.pAlerta / 1e5, 1)} bar, mas a luz só pisca acima de 3.500 voltas e com o líquido entre 50 e 60 °C (tomado igual ao óleo); nenhuma rotação ou calor desta página chega a esse caso com os números de hoje.</p>`
      + '<p class="nota">Arraste para girar, role para aproximar, clique numa peça; duplo clique centraliza nela. Moto translúcida: modelo de Nicole Rozas (Sketchfab), CC BY-NC 4.0, modificado.</p>'),
    det(`<summary>De onde vem cada medida (e o que é suposto)</summary><table><tbody>${COTAS_OLEO.map((c) => `<tr><td>${c.o}<br><small>${c.fonte}</small></td><td>${c.valor}</td><td><span class="selo ${c.origem === 'manual' ? 'oficial' : 'estimado'}">${c.origem}</span></td></tr>`).join('')}</tbody></table><p class="nota">As cores dos rotores, do óleo e da mola são do desenho. A engrenagem branca e a borracha preta têm a cor das fotos.</p>`),
    det(`<summary>Imagens de referência</summary><div class="figs">${FOTOS.map(([a, l]) => `<figure><img loading="lazy" src="${base}${a}" alt="${l}"><figcaption>${l}</figcaption></figure>`).join('')}</div>`, 'fatos referencias'),
    fichas,
  ];
}

const GW = 360, GH = 120, X0 = 32, Y0 = 94, YM = 6, gx = (n: number) => X0 + ((n - GIRO_MIN) / (GIRO_MAX - GIRO_MIN)) * (GW - X0 - 8), gy = (p: number) => Y0 - (p / 1e5 / YM) * (Y0 - 6);
const curva = (T: number) => Array.from({ length: 86 }, (_, i) => { const n = GIRO_MIN + i * 100; return `${i ? 'L' : 'M'}${gx(n).toFixed(1)} ${gy(estado(n, T).p).toFixed(1)}`; }).join('');
const FUNDO = [0, 2, 4, 6].map((b) => `<line x1="${X0}" x2="${GW - 8}" y1="${gy(b * 1e5)}" y2="${gy(b * 1e5)}" stroke="currentColor" opacity="${b ? 0.15 : 0.5}"/><text x="${X0 - 4}" y="${gy(b * 1e5) + 3}" text-anchor="end" font-size="9" fill="currentColor">${b}${b === 6 ? ' bar' : ''}</text>`).join('')
  + [2000, 4000, 6000, 8000].map((n) => `<text x="${gx(n)}" y="${Y0 + 11}" text-anchor="middle" font-size="9" fill="currentColor">${num(n, 0)}</text>`).join('') + `<text x="${(X0 + GW) / 2}" y="${GH - 2}" text-anchor="middle" font-size="9" fill="currentColor">voltas do motor por minuto</text>`
  + `<path d="${curva(50)}" fill="none" stroke="#2f6fd0" stroke-width="1.5"/><path d="${curva(110)}" fill="none" stroke="#d6281e" stroke-width="1.5"/>${[[50, '#2f6fd0'], [110, '#d6281e']].map(([T, c]) => `<circle cx="${gx(1400).toFixed(1)}" cy="${gy(estado(1400, Number(T)).p).toFixed(1)}" r="3" fill="${c}" stroke="#fff"/>`).join('')}`;
/** A pressão pela rotação, a 50 °C, a 110 °C e no calor de agora, com o instante marcado. */
export function grafico(rpm: number, T: number): string {
  const t = Math.round(Math.max(T_FRIO, T));
  return `<b>Pressão do óleo conforme a rotação do motor</b><svg viewBox="0 0 ${GW} ${GH}" role="img" aria-label="A pressão sobe com a rotação e cai com o calor">${FUNDO}<path d="${curva(t)}" fill="none" stroke="currentColor" stroke-width="2.4"/><circle cx="${gx(rpm).toFixed(1)}" cy="${gy(estado(rpm, T).p).toFixed(1)}" r="4.5" fill="currentColor" stroke="#fff" stroke-width="1.5"/></svg>`
    + `<small><b style="color:#2f6fd0">Azul: óleo a 50 °C.</b> <b style="color:#d6281e">Vermelho: a 110 °C.</b> Linha grossa: ${num(t, 0)} °C. A bolinha é agora. Pontos pequenos, a 1.400 voltas: ${num(estado(1400, 50).p / 1e5, 2)} e ${num(estado(1400, 110).p / 1e5, 2)} bar.</small>`;
}
