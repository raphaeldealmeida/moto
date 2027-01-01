// Textos de apoio da injeção: as perguntas do caderno, o que é suposto, as medidas, as fotos e as ligações. E os desenhos do modo Mexer: o ciclo e a borboleta.
import { COTAS_INJ, grausPorMs, inicioJato, KMH_MAX, KMH_MIN, regime, VALVULAS, type Regime } from '../../pecas/inj-viva';
import { h, num } from '../comum';
import { COR, HEX } from './pecas';

const PERGUNTAS = [
  'A 80 km/h em 6ª, quantos milímetros cúbicos de gasolina o injetor solta a cada ciclo? (Uma gota d\'água tem uns 50 mm³.)',
  'A bomba entrega 110 ml em 10 s. Quantas vezes isso é o que o motor queima em estrada? Para onde vai o resto?',
  'Em cruzeiro a 80 km/h, o cilindro enche quanto do seu volume de ar? A borboleta está mais perto de fechada ou de aberta?',
];
const DENTRO = ['Você gira o acelerador. O que abre primeiro: a passagem do ar ou a da gasolina?', 'A gasolina chega ao injetor sempre com a mesma pressão. Como o injetor solta mais ou menos gasolina?', 'Quantas vezes o injetor abre enquanto o virabrequim dá duas voltas?'];
const FOTOS: [string, string][] = [
  ['catalogo/fotos/ug2-41.jpg', 'O tanque e a bomba da sua moto (catálogo UG2, prancha 41). No quadro "Bottom Side", o cilindro claro deve ser o filtro de gasolina'],
  ['pecas/injecao-localizacao.jpg', 'Manual de serviço da Pulsar 200 NS FI ABS, cap. 5 (p. 46 impressa): injetor, TMAP, TPS, motor de passo e sensor de ângulo no meio da moto, entre o tanque e o banco. Daqui saiu a posição da admissão e da caixa do filtro (lida a olho, sem escala).'],
  ['pecas/injecao-sensores-atuadores.jpg', 'Mesmo manual: entradas e saídas da central (relé principal, motor de passo, injetor, TMAP, TPS, bomba, bobinas). Daqui saíram as ligações de sinal.'],
  ['pecas/injecao-bomba-aisan.jpg', 'Nota de treinamento da Pulsar NS200 FI ABS USD (p. 52–55): o módulo Aisan com a flange, a junta e o filtro de sucção que passou a ser trocável. Daqui saiu a forma do módulo (sem escala).'],
  ['pecas/injecao-evap.jpg', 'Mesma nota (p. 56): tanque → conector Y (com dreno) → cânister → válvula de purga → corpo de borboleta.'],
  ['catalogo/fotos/ug2-19.jpg', 'Catálogo de peças da sua moto (UG2), prancha 19: a caixa do filtro de ar, DT581064, com a ordem em que as peças se montam. É a ordem de "Separar, a caixa do filtro".'],
  ['catalogo/fotos/DT581064-caixa-filtro-ar-caixa-chapamotoparts-2.webp', 'Caixa do filtro usada, em anúncio da ChapaMotoParts: a saída para o corpo de borboleta, o respiro e o dreno. As outras treze fotos estão na ficha da caixa.'],
  ['catalogo/fotos/DT581062-elemento-filtro-ar-bmc-1.webp', 'Elemento paralelo da BMC (FM01021), vendido no lugar do DT581062: 160 por 175 mm. Daqui saíram o contorno do elemento e a escala da caixa.'],
  ['catalogo/fotos/p19-carburador.jpg', 'Versão a carburador, prancha 19: o carburador que a injeção substituiu, com a luva de borracha (3) e o sensor de posição (17).'],
];
const cor = (c: number, t: string) => `<span class="sis-cor" style="background:${HEX(c)}"></span>${t} `;
export const LEG = { ar: cor(COR.ar, 'ar'), gas: cor(COR.gas, 'gasolina'), solta: cor(COR.solta, 'sem pressão'), sinal: cor(COR.sinal, 'sinal elétrico'), forca: cor(COR.forca, 'força e mola'), tinta: cor(COR.tinta, 'marca de tinta') };

export function apoioInj(): HTMLElement[] {
  const base = import.meta.env.BASE_URL, det = (html: string, classe = 'fatos') => { const d = h('details', { class: classe }); d.innerHTML = html; return d; }, fichas = h('p', { class: 'nota' });
  fichas.innerHTML = 'Fichas: <a href="#CAT/injecao.injetor">injetor</a>, <a href="#CAT/injecao.corpo_borboleta">corpo de borboleta</a>, <a href="#CAT/injecao.bomba">bomba</a>. A gasolina e o ar por ciclo vêm do experimento <a href="#E019">E019</a>.';
  return [
    det(`<summary>Perguntas para tentar antes</summary><p class="nota">No caderno (<code>experimentos/E019-consumo-na-estrada.md</code>, seção do 3D):</p><ol>${PERGUNTAS.map((p) => `<li>${p}</li>`).join('')}</ol><p class="nota">E mais três:</p><ol>${DENTRO.map((p) => `<li>${p}</li>`).join('')}</ol>`),
    det('<summary>O que tem dentro</summary><p class="nota">Use "Separar", na barra da cena, e escolha o injetor ou a bomba. No injetor: a agulha corre no tubo de metal comprido e fecha a sede, o assento com um furo no meio; a mola empurra a agulha contra a sede; a placa na ponta tem furinhos, que partem a gasolina em gotas; o filtro segura a sujeira. Por fora ficam a bobina (fio de cobre enrolado), o conector elétrico, os anéis de borracha, que não deixam vazar, e a entrada da mangueira. No módulo da bomba: o motor elétrico, a roda, a tela, o regulador e a flange que o prende no fundo do tanque.</p>'),
    det(`<summary>O que este desenho é, e o que é suposto</summary><p class="nota">As peças de dentro foram modeladas a partir das fotos e do corte do injetor que estão no manual de serviço; a central, o cânister e a válvula de purga são formas simples geradas a partir dos fatos. <strong>Nada foi medido na moto</strong>. O arranjo vem do manual de serviço da versão com o painel de antes do TFT (FI ABS), da nota de treinamento e das pranchas 19 e 20 do catálogo a carburador. O tanque é o mesmo da <a href="#CAT/u41.1">ficha dele</a>, e a bomba e o sensor de nível ficam nas aberturas dele. A altura da gasolina segue os litros do controle e é aproximada: o tanque desenhado leva 13,2 litros até o teto, e o manual diz 12. O furo da borboleta (Ø33 mm), o tamanho do injetor, o caminho da mangueira e as posições são suposições.</p>` + `<p class="nota">A caixa do filtro de ar segue catorze fotos de peça usada e a prancha 19. A escala vem de dois elementos paralelos com medida publicada. O duto tem perto do comprimento da foto e passa atrás da unidade do ABS, como na nota de treinamento e num vídeo da moto sem o tanque. A caixa, o corpo de borboleta e o injetor pendem juntos para a frente, 26° no desenho; quatro figuras da nota de treinamento da versão anterior (painel de antes do TFT) indicam uns 30°, de 26 a 34°. Nas fotos da peça solta o duto sobe uns 27° em relação à tampa; aqui são 17°, e a tampa é uns 25 mm mais baixa que a das fotos, para caberem embaixo do tanque: o motor deste desenho está uns 36 mm alto. São supostos: o quanto o duto sobe, o papel dobrado e o que há por dentro do tubo de ligação. A forma não é medida, e a conta do consumo não muda com ela.</p>`
      + `<p class="nota">O catálogo de peças da sua moto (UG2, março de 2026) tem os códigos: bomba AA201375, corpo de borboleta JL611204, injetor JG611007, motor de passo JG611206, sensor de pressão e temperatura do ar JG351805, sensor da borboleta DT351803, filtro de ar DT581064 (elemento DT581062) e sensor de nível JL402602. O manual e o plano de manutenção da moto mandam trocar o elemento do filtro de ar a cada 20.000 km (o manual de serviço FI ABS diz 10.000).</p>`
      + `<p class="nota">O filtro de gasolina em linha existe no plano da UG2 (trocar a cada 15.000 km, manual do usuário, PDF p. 49, item 6), mas a tabela do catálogo da UG2 não o lista. A figura da prancha 41 (PDF p. 85 e 86, quadro "Bottom Side") mostra, por baixo do tanque e junto da flange da bomba, um cilindro claro com engates rápidos, sem número. No catálogo da versão anterior (Euro III/IV, prancha 45, item 6) uma peça igual é o filtro fino DT171814, entre a bomba e o regulador. É a melhor pista do lugar, não uma confirmação. O desenho 3D não o mostra.</p>`
      + `<p class="nota">A gasolina e o ar por ciclo vêm da conta da <a href="#E019">E019</a>, que é só uma validação fraca (31,7 km/l a 80 km/h contra 41,1 medidos pela Autocar India). Os tempos do injetor dependem de uma vazão suposta. Arraste para girar, role para aproximar, clique numa peça; duplo clique centraliza nela. Moto translúcida: modelo de Nicole Rozas (Sketchfab), CC BY-NC 4.0, modificado.</p>`),
    det(`<summary>De onde vem cada medida e cada número (e o que é suposto)</summary><table><tbody>${COTAS_INJ.map((c) => `<tr><td>${c.o}<br><small>${c.fonte}</small></td><td>${c.valor}</td><td><span class="selo ${c.origem === 'manual' ? 'oficial' : 'estimado'}">${c.origem}</span></td></tr>`).join('')}</tbody></table><p class="nota">Nesta versão da página, o rotor de 23 dentes está na ponta do virabrequim, e o virabrequim, a biela, o punho do acelerador e o caminho do cabo são formas simples de desenho (supostos). O punho gira até perto de um quarto de volta (suposto). As cores das partes que se movem são do desenho.</p>`),
    det(`<summary>Imagens de referência</summary><div class="figs">${FOTOS.map(([a, l]) => `<figure><img loading="lazy" src="${base}${a}" alt="${l}"><figcaption>${l}</figcaption></figure>`).join('')}</div>`, 'fatos referencias'),
    fichas,
  ];
}

const GW = 340, GH = 122, gx = (g: number) => 4 + (g / 720) * (GW - 8), TOPO = 15, LINHA = 36;
/** Faixa do ciclo (graus); a que cruza o começo da admissão aparece em dois pedaços. */
const barra = (a: number, b: number, y: number, c: string): string => (a < 0 ? barra(a + 720, 720, y, c) + barra(0, b, y, c) : b - a < 0.5 ? '' : `<rect x="${gx(a).toFixed(1)}" y="${y}" width="${(gx(b) - gx(a)).toFixed(1)}" height="8" rx="2" fill="${c}"/>`);
const linhaG = (r: Regime, i: number, viva: boolean) => { const y = TOPO + 4 + i * LINHA; return `<g opacity="${viva ? 1 : 0.62}"><text x="6" y="${y + 8}" font-size="9" font-weight="${viva ? 700 : 400}" fill="currentColor">${r.kmh ? `A ${num(r.kmh, 0)} km/h` : 'Marcha lenta'}: aberto ${num(r.tempo, 1)} de ${num(r.ciclo, 0)} milissegundos; jato de ${num(r.gasolina, 1)} mm³</text>${barra(inicioJato(r), inicioJato(r) + r.tempo * grausPorMs(r), y + 12, HEX(COR.gas))}${barra(VALVULAS.adm[0], VALVULAS.adm[1], y + 22, HEX(COR.ar))}</g>`; };
/** Um ciclo (duas voltas): quando o injetor e a válvula de admissão ficam abertos, em marcha lenta e andando. */
export function grafico(r: Regime, fase: number): string {
  const anda = r.kmh ? r : regime(KMH_MAX), Y = TOPO + 4 + 2 * LINHA, x = gx(((fase % 720) + 720) % 720).toFixed(1);
  return `<b>Um ciclo do motor: duas voltas do virabrequim</b><svg viewBox="0 0 ${GW} ${GH}" role="img" aria-label="Quando o injetor e a válvula de admissão ficam abertos">`
    + ['Admissão', 'Compressão', 'Queima', 'Escape'].map((t, i) => `<rect x="${gx(i * 180)}" y="0" width="${gx(180) - gx(0)}" height="${Y}" fill="currentColor" opacity="${i % 2 ? 0.05 : 0.12}"/><text x="${gx(i * 180 + 90)}" y="10" text-anchor="middle" font-size="9" fill="currentColor">${t}</text>`).join('')
    + linhaG(regime(0), 0, !r.kmh) + linhaG(anda, 1, !!r.kmh)
    + [0, 0.5, 1, 1.5, 2].map((v) => `<line x1="${gx(v * 360)}" x2="${gx(v * 360)}" y1="${Y}" y2="${Y + 4}" stroke="currentColor"/><text x="${gx(v * 360)}" y="${Y + 13}" text-anchor="${v === 0 ? 'start' : v === 2 ? 'end' : 'middle'}" font-size="9" fill="currentColor">${String(v).replace('.', ',')}</text>`).join('') + `<text x="${GW / 2}" y="${GH - 2}" text-anchor="middle" font-size="9" fill="currentColor">voltas do virabrequim</text>`
    + `<line x1="${x}" x2="${x}" y1="0" y2="${Y}" stroke="currentColor" stroke-width="1.6"/></svg><small>Barra âmbar: injetor aberto. Barra azul: válvula de admissão aberta. A linha em pé é o momento que você está vendo.</small>`;
}
/** A borboleta no tubo, de lado, em duas velocidades; a de agora fica em destaque. */
export function borboletas(r: Regime): string {
  const perto = r.kmh > (KMH_MIN + KMH_MAX) / 2, um = (x: Regime, viva: boolean) => {
    const a = (x.borboleta * Math.PI) / 180, dx = 15 * Math.sin(a), dy = 15 * Math.cos(a), t = 0.5 + 0.9 * Math.min(1, x.enchimento), st = (px: number, py: number) => `<path d="M${px - 5 * t} ${py - 4 * t}L${px + 5 * t} ${py}L${px - 5 * t} ${py + 4 * t}Z" fill="${HEX(COR.ar)}"/>`;
    return `<div style="opacity:${viva ? 1 : 0.55}"><b>${!x.kmh ? 'Quase fechada, em marcha lenta' : `${x.kmh <= (KMH_MIN + KMH_MAX) / 2 ? 'Pouco aberta' : 'Bem aberta'}, a ${num(x.kmh, 0)} km/h`}${viva ? ' (agora)' : ''}</b><svg viewBox="0 0 120 36" style="display:block;width:100%;height:40px" aria-hidden="true"><path d="M4 2H116M4 34H116" stroke="currentColor" stroke-width="2"/>${st(20, 10)}${st(20, 26)}${st(98, 18)}<line x1="${60 - dx}" y1="${18 + dy}" x2="${60 + dx}" y2="${18 - dy}" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><circle cx="60" cy="18" r="3" fill="currentColor"/></svg><small>${num(x.ar, 0)} mg de ar; injetor aberto ${num(x.tempo, 1)} ms</small></div>`;
  };
  const a = perto ? regime(KMH_MIN) : r, b = perto ? r : regime(KMH_MAX);
  return `<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">${um(a, !perto)}${um(b, perto)}</div>`;
}
