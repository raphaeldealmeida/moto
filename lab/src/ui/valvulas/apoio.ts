// Textos de apoio das válvulas: as perguntas do caderno, o que é suposto, as medidas, as pranchas e as ligações. E os desenhos do painel: a abertura ao longo do ciclo e os quatro casos da folga.
import { COTAS_VALV, LADOS, TEMPOS, type LadoId } from '../../pecas/valv-viva';
import { vizinhas } from '../cambio-no-lugar';
import { h } from '../comum';
import { AMPLIA, volta, type CasoFolga } from './conta';
import { COR } from './pecas';

const PERGUNTAS = [
  'O virabrequim dá duas voltas. Quantas voltas dá o eixo que abre as válvulas?',
  'O ressalto empurra a válvula para abrir. E para fechar, quem empurra?',
  'Por que o mecânico deixa um espaço da grossura de um fio de cabelo entre o parafuso e a válvula?',
];
const PRANCHAS: [string, string][] = [['p03-cabecote', 'Catálogo da Bajaj, prancha 3: cabeçote, tampa e balancins'], ['p04-valvulas', 'Catálogo da Bajaj, prancha 4: válvulas'], ['p05-comando-tensor', 'Catálogo da Bajaj, prancha 5: comando, corrente e tensor']];
/** O que cada cor quer dizer, por inteiro. */
export const CORES = [[COR.adm, 'admissão, e o ar com gasolina que entra'], [COR.esc, 'escape, e os gases que saem'], [COR.mola, 'molas, e a fita de mola do tensor'], ['#ffd000', 'força do motor: pela corrente até o comando, e do ressalto até a válvula'], ['#18a35c', 'seta da mola, que fecha a válvula'], ['#ff3414', 'haste quente, gás que vaza, ou válvula e pistão que se encostam'], ['#e0218a', 'tinta para comparar os giros, e três elos para seguir a corrente'], ['#2b3038;box-shadow:0 0 0 1px #f4f1e8', 'seta escura: para que lado a peça anda'], [COR.trava, 'travas da haste']].map(([c, t]) => `<span class="sis-cor" style="background:${c}"></span>${t}`).join('<br>');

export function apoioValvulas(): HTMLElement[] {
  const base = import.meta.env.BASE_URL, det = (html: string, classe = 'fatos') => { const d = h('details', { class: classe }); d.innerHTML = html; return d; }, fichas = h('p', { class: 'nota' });
  fichas.innerHTML = 'Fichas: <a href="#CAT/p05.1">eixo de comando</a>, <a href="#CAT/p05.8">corrente</a>, <a href="#CAT/p05.9">tensor</a>. Cuidar: <a href="#MAN/motor/como">como conferir a folga</a>.';
  return [
    vizinhas('valvulas'),
    det(`<summary>Três perguntas para tentar antes</summary><ol>${PERGUNTAS.map((p) => `<li>${p}</li>`).join('')}</ol>`),
    det('<summary>O que tem dentro</summary><p class="nota">Use "Separar", na barra da cena, para ver tudo aberto: cada peça sai na direção em que se desmonta. O eixo de comando tem dois ressaltos, um para a admissão, por onde entra ar com gasolina, e um para o escape, por onde saem os gases. Cada ressalto move um balancim. Cada balancim tem um rolete numa ponta, que roda no ressalto, e dois parafusos de regulagem na outra, um para cada válvula. São quatro válvulas, duas de cada lado. Cada uma tem a sua mola, presa em cima por um prato e por duas travas pequenas. A corrente, as guias e o tensor ficam de fora quando se separa, para caber.</p>'),
    det('<summary>O que este desenho é, e o que é suposto</summary><p class="nota">As peças foram modeladas a partir das fotos do manual de serviço e das pranchas da Bajaj. <strong>Nada foi medido na moto.</strong> Os ângulos em que as válvulas abrem, a altura dos ressaltos e a folga são do manual da versão a carburador; o da versão com injeção não traz esses números. Quanto a válvula abre (6,5 mm) é suposto. A posição e a inclinação do motor na moto também são estimadas.</p>'
      + '<p class="nota">O amarelo mostra por onde a força passa, e a ordem; não é medida, e na moto tudo isso é quase instantâneo. As setas, os arcos e as marcas rosa não existem na moto. O brilho da queima e o quanto a haste cresce com o calor são ilustração.</p>'
      + '<p class="nota">Arraste para girar, role para aproximar (no ponto do cursor), clique numa peça; duplo clique centraliza nela.</p><p class="nota">Moto translúcida: modelo de Nicole Rozas (Sketchfab), CC BY-NC 4.0, modificado.</p>'),
    det(`<summary>De onde vem cada medida e cada número (e o que é suposto)</summary><table><tbody>${COTAS_VALV.map((c) => `<tr><td>${c.o}<br><small>${c.fonte}</small></td><td>${c.valor}</td><td><span class="selo ${c.origem === 'manual' ? 'oficial' : 'estimado'}">${c.origem}</span></td></tr>`).join('')}</tbody></table><p class="nota">As cores são do desenho: as peças reais são de metal.</p>`),
    det(`<summary>Imagens de referência</summary><div class="figs">${PRANCHAS.map(([a, l]) => `<figure><img loading="lazy" src="${base}catalogo/fotos/${a}.jpg" alt="${l}"><figcaption>${l}</figcaption></figure>`).join('')}</div>`, 'fatos referencias'),
    fichas,
  ];
}

const GW = 360, GH = 122, X0 = 26, Y0 = 92, gx = (g: number) => X0 + (g / 720) * (GW - X0 - 6), gy = (mm: number) => Y0 - (mm / 8) * 76;
const curva = (id: LadoId) => { let s = '', solto = true; for (let f = 0; f <= 720; f += 4) { const v = LADOS[id].abertura(f % 720); if (v > 0 || !solto) s += `${solto ? 'M' : 'L'}${gx(f).toFixed(1)} ${gy(v).toFixed(1)}`; solto = v === 0; } return s; };
const FUNDO = `${TEMPOS.map((t, i) => `<rect x="${gx(i * 180)}" y="0" width="${gx(180) - gx(0)}" height="${Y0}" fill="currentColor" opacity="${i % 2 ? 0.04 : 0.11}"/><text x="${gx(i * 180 + 90)}" y="10" text-anchor="middle" font-size="9.5" font-weight="700" fill="currentColor">${t}</text>`).join('')}${[0, 2, 4, 6].map((v) => `<line x1="${X0 - 3}" x2="${GW - 6}" y1="${gy(v)}" y2="${gy(v)}" stroke="currentColor" stroke-width=".5" opacity=".35"/><text x="${X0 - 5}" y="${gy(v) + 3}" text-anchor="end" font-size="8.5" fill="currentColor">${v}</text>`).join('')}<text x="1" y="${gy(6) - 9}" font-size="8.5" fill="currentColor">mm</text><path d="${curva('adm')}" fill="none" stroke="#2f7fd6" stroke-width="2.6"/><path d="${curva('esc')}" fill="none" stroke="#d9601e" stroke-width="2.6"/>${[0, 180, 360, 540, 720].map((v) => `<text x="${gx(v)}" y="${Y0 + 11}" text-anchor="${v === 0 ? 'start' : v === 720 ? 'end' : 'middle'}" font-size="8.5" fill="currentColor">${v}°</text>`).join('')}<text x="${gx(360)}" y="${GH - 5}" text-anchor="middle" font-size="8.5" fill="currentColor">graus de giro do virabrequim (720° são 2 voltas)</text>`;
/** Quanto cada válvula abre ao longo das duas voltas do virabrequim, com o instante de agora. */
export function grafico(x: number): string {
  const f = Math.round(volta(x)), v = Math.max(LADOS.adm.abertura(f), LADOS.esc.abertura(f)); return `<b>Quanto cada válvula abre, no ciclo inteiro</b><svg viewBox="0 0 ${GW} ${GH}" role="img" aria-label="Quanto cada válvula abre ao longo das duas voltas do virabrequim">${FUNDO}<line x1="${gx(f).toFixed(1)}" x2="${gx(f).toFixed(1)}" y1="13" y2="${Y0}" stroke="currentColor" stroke-width="1.6"/><circle cx="${gx(f).toFixed(1)}" cy="${gy(v).toFixed(1)}" r="3.6" fill="currentColor"/></svg><small><b style="color:color-mix(in srgb, #2458b0 68%, currentColor)">Azul: admissão.</b> <b style="color:color-mix(in srgb, #a8440f 68%, currentColor)">Laranja: escape.</b> A linha em pé é agora.</small>`;
}
/** Os quatro casos da folga, lado a lado; `caso` é o que está na cena. */
export function quadros(caso: CasoFolga): string {
  const um = (t: string, sub: string, c: CasoFolga, alonga: number, abre: number) => {
    const topo = 30 - alonga + abre, quente = c === 'quente' || c === 'semFolga', cor = quente ? '#e0412a' : '#d2622a', paraf = c === 'semFolga' ? 30 : c === 'demais' ? 12 : 21;
    return `<div${c === caso ? ' class="sim"' : ''}><svg viewBox="0 0 70 92" aria-hidden="true"><path d="M27 0H43V${paraf - 4}Q35 ${paraf + 4} 27 ${paraf - 4}Z" fill="currentColor"/><path d="M31 ${topo}H39V${74 + abre}L54 ${80 + abre}V${84 + abre}H16V${80 + abre}L31 ${74 + abre}Z" fill="${cor}"/><path d="M0 70H13L21 78V81H0ZM70 70H57L49 78V81H70Z" fill="#8b939f"/>${c === 'semFolga' ? '<path d="M8 90L17 84M62 90L53 84" stroke="#ff3414" stroke-width="2.6"/><path d="M20 80l-6 1 4 5zM50 80l6 1-4 5z" fill="#ff3414"/>' : ''}</svg><b>${t}</b><small>${sub}</small></div>`;
  };
  return `<div class="vl-quadros">${um('Frio, folga certa', 'fecha de todo', 'fria', 0, 0)}${um('Quente, folga certa', 'a haste cresce e ainda fecha', 'quente', 5, 0)}${um('Quente, sem folga', 'não fecha: o gás vaza', 'semFolga', 5, 5)}${um('Folga demais', 'bate e abre menos', 'demais', 0, 0)}</div><small>Desenho simples, com a folga muito maior que a real. Na cena, ela está ${AMPLIA} vezes maior.</small>`;
}
