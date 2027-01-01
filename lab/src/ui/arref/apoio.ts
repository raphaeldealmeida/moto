// Textos de apoio do arrefecimento: as perguntas do caderno, o que é suposto, as medidas, as fotos e as ligações. E o gráfico dos dois dias da E017.
import { AR_AMENO, AR_QUENTE, COTAS_ARREF, DESLIGA, DIAS, K0, LIGA } from '../../pecas/arref-viva';
import { h, num } from '../comum';
import { SEM_VENTOINHA, type Dia } from './conta';
import { COR } from './pecas';

const PERGUNTAS = [
  'Com o motor frio o termostato está fechado. Por onde o líquido circula, e por que isso faz o motor aquecer mais rápido?',
  'A ventoinha fica atrás do radiador. Ela empurra ou puxa o ar pelo núcleo? Por que ela quase não faz falta com a moto andando?',
  'Por que não se abre a tampa do radiador com o motor quente, e para onde vai o líquido que dilata?',
];
const FOTOS: [string, string][] = [
  ['pecas/arrefecimento-fluxo.jpg', 'Manual de serviço, cap. 4, p. 4-4 (girado): líquido quente (setas pretas) do cabeçote ao termostato e ao radiador; frio (setas brancas) do radiador à bomba. Daqui saiu o arranjo'], ['catalogo/fotos/JL601200-fasmotos-1.webp', 'Radiador JL601200, foto de anúncio (Fasmotos)'], ['catalogo/fotos/99rpm-radiator-fan.jpg', 'Ventoinha (99rpm)'], ['catalogo/fotos/ug2-14.jpg', 'Catálogo UG2, prancha 14: radiador'], ['catalogo/fotos/ug2-12.jpg', "Catálogo UG2, prancha 12: bomba d'água"],
  ['catalogo/fotos/p15-radiador.jpg', 'Catálogo NS200 (BS IV), prancha 15: radiador, ventoinha, tampa, mangueiras, tubo em T e reservatório'], ['catalogo/fotos/p03-cabecote.jpg', 'Prancha 3: termostato, tampa do termostato e sensor de temperatura no cabeçote'], ['catalogo/fotos/p13-balanceador-bomba-agua.jpg', "Prancha 13: rotor e tampa da bomba d'água, no eixo do balanceador"],
];
const hex = (c: number) => `#${c.toString(16).padStart(6, '0')}`, claro = ';box-shadow:0 0 0 1px #f4f1e8', escuro = ';box-shadow:0 0 0 1px #20262e';
const cor = (c: string, t: string) => `<span class="sis-cor" style="background:${c}"></span>${t} `;
export const LEG = { quente: cor(hex(COR.quente), 'líquido quente'), morno: cor(hex(COR.morno), 'morno'), frio: cor(hex(COR.frio), 'frio'), parado: cor(hex(COR.parado), 'parado'), ar: cor(`#fff${escuro}`, 'ar'), vento: cor(`#fff${escuro}`, 'vento'), movido: cor(hex(COR.puxado), 'ar com a moto parada'), puxado: cor(hex(COR.puxado), 'ar que a ventoinha puxa'), cera: cor(hex(COR.cera), 'cera quente, e o empurrão dela'), mola: cor(hex(COR.mola), 'mola'), tinta: cor(hex(COR.tinta), 'tinta no pneu') + cor(`${hex(COR.tintaPa)}${escuro}`, 'tinta numa pá'), giro: cor(`${hex(COR.sentido)}${claro}`, 'para que lado gira') };

export function apoioArref(): HTMLElement[] {
  const base = import.meta.env.BASE_URL, det = (html: string, classe = 'fatos') => { const d = h('details', { class: classe }); d.innerHTML = html; return d; }, fichas = h('p', { class: 'nota' });
  fichas.innerHTML = 'Fichas: <a href="#CAT/arref.radiador">radiador</a>, <a href="#CAT/arref.termostato">termostato</a>, <a href="#CAT/arref.bomba">bomba</a>, <a href="#CAT/arref.ventoinha">ventoinha</a>. A conta da temperatura é a do experimento <a href="#E017">E017</a>.';
  return [
    det(`<summary>Três perguntas para tentar antes</summary><ol>${PERGUNTAS.map((p) => `<li>${p}</li>`).join('')}</ol><p class="nota">As respostas vão no caderno, em <code>experimentos/E017-arrefecimento.md</code>, na seção do 3D.</p>`),
    det('<summary>O que tem dentro</summary><p class="nota">Use "Separar", na barra da cena, para ver as peças afastadas umas das outras. A bomba é um rotor com seis pás dentro de uma carcaça, fechado por uma tampa. O termostato é uma válvula pequena, com uma mola e uma cápsula de cera. O radiador tem tubos finos entre duas caixas, com aletas de metal entre os tubos. A ventoinha fica atrás do radiador. O reservatório guarda o líquido que sobra: quente, o líquido ocupa mais espaço, e a parte que não cabe mais no radiador vai para lá.</p>'),
    det(`<summary>O que este desenho é, e o que é suposto</summary><p class="nota">As peças foram modeladas a partir de fotos de anúncio, do manual de serviço e das pranchas da Bajaj. <strong>Nada foi medido na moto.</strong> O tamanho do radiador, o caminho das mangueiras e os canais dentro do motor são supostos. O sensor de temperatura é uma forma simples. Ele fica na face de trás do cabeçote, à direita da boca da admissão (prancha 2 do catálogo da UG2); a distância exata até ela é suposta. Dos fios, só aparece o dele, que segue pelo lado direito até a central por um caminho em parte suposto.</p>`
      + '<p class="nota">A conta tem uma temperatura só para o líquido todo. A cor que muda dentro do motor e dentro do radiador é suposta e exagerada. A velocidade do líquido, da ventoinha e da roda na tela é ilustrativa. As setas, o clarão, a estrada, o sinal de trânsito e a tinta no pneu e na pá não existem na moto. A câmara da cera por dentro da cápsula e o nível do reservatório são ilustração.</p>'
      + '<p class="nota">Arraste para girar, role para aproximar (no ponto do cursor), clique numa peça; duplo clique centraliza nela.</p><p class="nota">Moto translúcida: modelo de Nicole Rozas (Sketchfab), CC BY-NC 4.0, modificado.</p>'),
    det(`<summary>De onde vem cada medida (e o que é suposto)</summary><table><tbody>${COTAS_ARREF.map((c) => `<tr><td>${c.o}<br><small>${c.fonte}</small></td><td>${c.valor}</td><td><span class="selo ${c.origem === 'manual' ? 'oficial' : 'estimado'}">${c.origem}</span></td></tr>`).join('')}</tbody></table><p class="nota">As cores das peças são do desenho.</p>`),
    det(`<summary>Imagens de referência</summary><div class="figs">${FOTOS.map(([a, l]) => `<figure><img loading="lazy" src="${base}${a}" alt="${l}"><figcaption>${l}</figcaption></figure>`).join('')}</div>`, 'fatos referencias'),
    fichas,
  ];
}

const GW = 360, GH = 116, X0 = 30, Y1 = 96, gx = (t: number) => X0 + (t / 3600) * (GW - X0 - 8), gy = (T: number) => Y1 - ((T - 30) / 75) * (Y1 - 6);
type Serie = { t: number[]; T: number[]; ventoinha: number[] };
const traco = (s: Serie) => s.T.map((T, i) => (i % 3 ? '' : `${i ? 'L' : 'M'}${gx(s.t[i]).toFixed(1)} ${gy(T - K0).toFixed(1)}`)).join(''), tx = (x: number, y: number, t: string, a = 'end') => `<text x="${x}" y="${y}" text-anchor="${a}" font-size="8.5" fill="currentColor">${t}</text>`;
const reta = (T: number, d: string) => `<line x1="${X0}" x2="${GW - 8}" y1="${gy(T)}" y2="${gy(T)}" stroke="currentColor" stroke-dasharray="${d}" stroke-width=".8" opacity=".7"/>`;
const FUNDO = `<path d="M${X0} 6V${Y1}H${GW - 8}" fill="none" stroke="currentColor" stroke-width=".8"/>${reta(LIGA, '5 3')}${reta(DESLIGA, '2 3')}${tx(X0 - 3, gy(LIGA) + 1, num(LIGA, 0))}${tx(X0 - 3, gy(DESLIGA) + 6, num(DESLIGA, 0))}${tx(X0 - 3, gy(60) + 3, '60')}${tx(X0 - 3, gy(30) + 1, '30')}${[0, 15, 30, 45, 60].map((m) => tx(gx(m * 60), GH - 7, m === 60 ? '60 min' : String(m), m === 60 ? 'end' : 'middle')).join('')}`;
const feitos = new Map<string, string>();
/** A temperatura da moto parada, nos dois dias, com o instante de agora. `series`: as de agora, com o calor escolhido. `sem`: também a do dia muito quente sem ventoinha. */
export function grafico(series: Record<Dia, Serie>, chave: string, x: { tempo: number; T: number } | null, sem: boolean): string {
  const k = `${chave}|${sem}`; if (!feitos.has(k)) feitos.set(k, `${series.quente.ventoinha.map((v, i) => (v ? `<rect x="${gx(series.quente.t[i] - 2.5).toFixed(1)}" width="1.3" y="6" height="${Y1 - 6}" fill="currentColor" opacity=".28"/>` : '')).join('')}<path d="${traco(series.ameno)}" fill="none" stroke="#2f8f4e" stroke-width="2"/><path d="${traco(series.quente)}" fill="none" stroke="#d9601e" stroke-width="2"/>${sem ? `<path d="${traco(SEM_VENTOINHA.serie)}" fill="none" stroke="#b0257a" stroke-width="1.8" stroke-dasharray="5 3"/>` : ''}`);
  const p = x && x.T <= 106 ? `<circle cx="${gx(x.tempo).toFixed(1)}" cy="${gy(x.T).toFixed(1)}" r="4" fill="currentColor"/>` : '', b = (c: string, t: string) => `<b style="color:color-mix(in srgb, ${c} 68%, currentColor)">${t}</b> `;
  return `<b>Moto parada, motor ligado: temperatura do líquido (°C)</b><svg viewBox="0 0 ${GW} ${GH}" role="img" aria-label="No dia muito quente a ventoinha liga em ${num(LIGA, 0)} e desliga em ${num(DESLIGA, 0)} graus; no dia ameno a temperatura para em ${num(DIAS.ameno.serie.T.at(-1)! - K0, 0)} e ela não liga">${FUNDO}${feitos.get(k)}${p}</svg><small>${b('#b8480f', `Laranja: dia de ${AR_QUENTE} °C.`)}${b('#1f7a45', `Verde: dia de ${num(AR_AMENO, 0)} °C.`)}${sem ? b('#9c1f6c', 'Tracejado: dia muito quente, sem ventoinha.') : ''}Faixas em pé: ventoinha ligada.${p ? ' A bolinha é agora.' : ''}</small>`;
}
