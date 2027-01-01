// Textos de apoio do câmbio: o que tem dentro, as perguntas do caderno, o que é suposto, as medidas, as pranchas e as ligações. E o gráfico das seis marchas.
import { COTAS, DURACAO, kmh, total, type Marcha } from '../../pecas/cambio-viva';
import { vizinhas } from '../cambio-no-lugar';
import { h, num } from '../comum';
import { PARES } from './conta';
import { COR } from './pecas';

const PERGUNTAS = [
  'Seis pares de engrenagens estão no câmbio. Quantos giram encostados, dente com dente, quando você anda em 3ª?',
  'No neutro o motor gira e a moto não anda. O que está solto?',
  'O pedal empurra uma engrenagem para o lado. O que ele move primeiro, para isso acontecer?',
];
const PRANCHAS: [string, string][] = [['p08-transmissao', 'Catálogo da Bajaj, prancha 8: eixos e engrenagens'], ['p09-tambor-garfos', 'Catálogo da Bajaj, prancha 9: tambor e garfos'], ['p10-mecanismo-cambio', 'Catálogo da Bajaj, prancha 10: pedal e eixo da troca']];
const pinta = (c: string, t: string) => `<span class="sis-cor" style="background:${c}"></span>${t}`;
/** O que cada cor quer dizer, por inteiro. */
export const CORES = [[COR.entrada, 'gira junto com o eixo de entrada'], [COR.saida, 'gira junto com o eixo de saída'], [COR.solta, 'engrenagem solta: só gira junto com o eixo quando a garra a prende'], [COR.garra, 'garras'], ['#ffd000', 'por onde a força do motor passa, com a seta'], ['#00c2f0', 'empurrão do pé, do pedal até a engrenagem'], ['#2b3038;box-shadow:0 0 0 1px #f4f1e8', 'arco: para que lado a engrenagem gira'], [COR.garfo, 'garfos'], [COR.tambor, 'tambor e estrela'], [COR.troca, 'pedal, haste e eixo da troca'], [COR.unha, 'unha que puxa a estrela'], [COR.trinco, 'braço do trinco'], [COR.bucha, 'buchas (luvas lisas)'], [COR.miudo, 'arruelas, travas e molas'], ['#e0218a', 'riscos de tinta, para comparar os giros']].map(([c, t]) => pinta(c, t)).join('<br>');

export function apoioCambio(): HTMLElement[] {
  const base = import.meta.env.BASE_URL, det = (html: string, classe = 'fatos') => { const d = h('details', { class: classe }); d.innerHTML = html; return d; }, fichas = h('p', { class: 'nota' });
  fichas.innerHTML = 'Fichas: <a href="#CAT/p08.8">engrenagem dupla da 3ª e 4ª</a>, <a href="#CAT/p09.1">tambor</a>, <a href="#CAT/p09.8">garfos da saída</a>, <a href="#CAT/p10.10">eixo da troca</a>.';
  return [
    vizinhas('cambio'),
    det(`<summary>Três perguntas para tentar antes</summary><ol>${PERGUNTAS.map((p) => `<li>${p}</li>`).join('')}</ol>`),
    det('<summary>O que tem dentro do câmbio</summary><p class="nota">Use "Separar", na barra da cena, para ver tudo aberto. Em cima ficam as engrenagens do eixo de entrada, e logo abaixo o eixo. Depois vêm as do eixo de saída, o eixo e o pinhão. Três peças deslizam de lado no eixo delas: a engrenagem dupla da entrada e duas da saída. As cinzas são as que podem girar soltas. Ao lado estão as peças da troca: três garfos, o tambor com três sulcos, a estrela, o trinco, o eixo da troca, a haste e o pedal.</p>'),
    det('<summary>O que este desenho é, e o que é suposto</summary><p class="nota">As peças foram modeladas a partir das fotos do manual de serviço e das pranchas da Bajaj. O número de dentes é o do manual. <strong>Nada foi medido na moto</strong>: a distância entre os eixos e o lugar do câmbio na moto foram lidos em fotos; larguras, folgas e o desenho dos sulcos do tambor são supostos.</p>'
      + '<p class="nota">O amarelo mostra por onde a força do motor passa, e o ciano, o empurrão do pé; os dois avançam devagar, para se ver a ordem. Não são medida, e na moto tudo isso é quase instantâneo. As setas e os riscos rosa não existem na moto: são do desenho. A embreagem, a corrente e a carcaça inteira não aparecem.</p>'
      + '<p class="nota">Arraste para girar, role para aproximar (no ponto do cursor), clique numa peça; duplo clique centraliza nela.</p><p class="nota">Moto translúcida: modelo de Nicole Rozas (Sketchfab), CC BY-NC 4.0, modificado.</p>'),
    det(`<summary>De onde vem cada medida e cada número (e o que é suposto)</summary><table><tbody>${COTAS.map((c) => `<tr><td>${c.o}<br><small>${c.fonte}</small></td><td>${c.valor}</td><td><span class="selo ${c.origem === 'manual' ? 'oficial' : 'estimado'}">${c.origem}</span></td></tr>`).join('')}</tbody></table>`
      + `<p class="nota">As cores são do desenho: na moto tudo é aço. No modo Mexer a troca dura ${DURACAO} segundos, para dar para ver; no passeio, cada passo tem o ritmo dele. As fotos do manual são da versão a carburador; as pranchas são da UG2.</p>`),
    det(`<summary>Imagens de referência</summary><div class="figs">${PRANCHAS.map(([a, l]) => `<figure><img loading="lazy" src="${base}catalogo/fotos/${a}.jpg" alt="${l}"><figcaption>${l}</figcaption></figure>`).join('')}</div>`, 'fatos referencias'),
    fichas,
  ];
}

/** Uma barra por marcha: força na roda e giro da roda, cada uma contra a maior das seis. */
export function grafico(k: Marcha, rpm: number): string {
  const W = 340, H = 118, larg = 24, base = 88, alto = 64, x = (i: number) => 34 + i * 51, F = total(1), G = 1 / total(6);
  return `<b>Com o mesmo motor: força de giro e voltas da roda, marcha por marcha</b><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Força de giro e voltas da roda em cada marcha"><line x1="26" x2="${W - 4}" y1="${base}" y2="${base}" stroke="currentColor"/>`
    + PARES.map((m, i) => { const f = (total(m) / F) * alto, g = (1 / total(m) / G) * alto, viva = m === k; return `<g><g opacity="${viva || !k ? 1 : 0.38}"><rect x="${x(i)}" y="${(base - f).toFixed(1)}" width="${larg / 2 + 5}" height="${f.toFixed(1)}" fill="#d9a900"/><rect x="${x(i) + larg / 2 + 7}" y="${(base - g).toFixed(1)}" width="${larg / 2 + 5}" height="${g.toFixed(1)}" fill="#2f9a5b"/></g>`
      + `<text x="${x(i) + 8.5}" y="${(base - f - 3).toFixed(1)}" text-anchor="middle" font-size="9.5" fill="currentColor">${num(total(m), 1)}</text><text x="${x(i) + 28}" y="${(base - g - 3).toFixed(1)}" text-anchor="middle" font-size="9.5" fill="currentColor">${num(rpm / total(m), 0)}</text><text x="${x(i) + 18}" y="${base + 11}" text-anchor="middle" font-size="10" font-weight="${viva ? 700 : 400}" fill="currentColor">${m}ª</text></g>`; }).join('')
    + `<text x="${W / 2}" y="${H - 3}" text-anchor="middle" font-size="10" fill="currentColor">marcha; motor a ${num(rpm, 0)} voltas por minuto; sem contar o atrito</text></svg><small><span style="color:color-mix(in srgb, #8a6a00 68%, currentColor);font-weight:700">Amarelo: quantas vezes a força de giro do motor fica maior na roda.</span> <span style="color:color-mix(in srgb, #1f7a45 68%, currentColor);font-weight:700">Verde: voltas da roda por minuto.</span> As duas cores têm escalas diferentes: compare amarelo com amarelo e verde com verde.${k ? ` Em ${k}ª, com esse giro: ${num(kmh(k, rpm), 0)} km/h.` : ''}</small>`;
}
