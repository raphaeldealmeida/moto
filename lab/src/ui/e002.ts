import { cadeiaFreio, limitesFrenagem } from '../modelos/freio';
import { cgTotal, entradaCadeia, valor } from '../parametros';
import { G, cabecalho, caixa, doFato, h, layout, leituras, num, painel, tabelaFatos } from './comum';
import { grafico } from './grafico';
import { cenaLado, setaHorizontal } from './cena';

export function montarE002(alvo: HTMLElement) {
  cabecalho(alvo, 'E002', 'Da manete ao pneu: a cadeia do freio', [
    'Com 100 N nos dedos, qual a pressão no fluido de freio, em bar?',
    'Se o cilindro mestre trocar de 14 mm para 12,7 mm, a mesma força na mão freia mais ou menos? Quanto, em %?',
    'Quantos newtons nos dedos bastam para levar o pneu dianteiro ao limite de atrito no seco (μ = 1)?',
  ]);
  const { visual, lado, dl, graficos } = layout(alvo);
  const cena = h('div');
  const cadeia = h('div', { class: 'cadeia' });
  visual.append(cadeia, cena);
  const p = painel(lado, [
    { id: 'F', rotulo: 'Força dos dedos na manete', min: 10, max: 300, passo: 1, valor: 100, fmt: (v) => `${num(v, 0)} N (${num(v / G, 1)} kgf)` },
    doFato('freio.d.razao_manete', 'Razão da manete', 0.1, (v) => `${num(v, 1)} : 1`),
    doFato('freio.d.cilindro_mestre_diametro', 'Ø do cilindro mestre', 0.0001, (v) => `${num(v * 1000, 1)} mm`),
    doFato('freio.d.pistao_pinca_diametro', 'Ø de cada pistão da pinça', 0.0005, (v) => `${num(v * 1000, 1)} mm`),
    doFato('freio.pastilha_mu', 'Atrito da pastilha', 0.01, (v) => num(v)),
    doFato('pneu.mu_pico_seco', 'Atrito do pneu no asfalto', 0.01, (v) => num(v), [0.3, 1.2]),
  ], desenhar);
  const gForca = caixa(graficos);
  tabelaFatos(alvo, 'E002');

  function desenhar() {
    const s = p.subst();
    const e = entradaCadeia(p.v('F'), s);
    const c = cadeiaFreio(e);
    const cg = cgTotal(s);
    const mu = p.v('pneu.mu_pico_seco');
    const lim = limitesFrenagem({ g: G, L: valor('moto.entre_eixos', s), x: cg.x, h: cg.h, mu });
    const fLimite = (lim.dDianteiro * cg.massa) / c.ganhoTotal;
    const passos: [string, string, string][] = [
      ['Dedos', `${num(e.forcaMao, 0)} N`, ''],
      ['Manete', `${num(c.forcaMestre, 0)} N`, `× ${num(e.razaoManete, 1)}`],
      ['Cilindro mestre', `${num(c.pressao / 1e5, 1)} bar`, `÷ ${num((Math.PI * e.dMestre ** 2 / 4) * 1e6, 0)} mm²`],
      ['Pinça', `${num(c.forcaAperto, 0)} N`, `× ${num(c.ganhoHidraulico, 2)} (áreas)`],
      ['Disco', `${num(c.torqueDisco, 0)} N·m`, `2 faces × μ ${num(e.muPastilha)} × ${num(e.raioEfetivo * 1000, 0)} mm`],
      ['Pneu', `${num(c.forcaPneu, 0)} N`, `÷ raio ${num(e.raioRoda * 1000, 0)} mm`],
    ];
    cadeia.innerHTML = passos.map(([n, v, op], i) => `${i ? `<span class="op">${op}</span>` : ''}<div class="elo"><small>${n}</small><strong>${v}</strong></div>`).join('');
    const passou = c.desaceleracao > lim.dDianteiro;
    const { svg, add } = cenaLado(valor('moto.entre_eixos', s), { destaques: ['freio-d'], cg: { x: cg.x, h: cg.h } });
    setaHorizontal(add, valor('moto.entre_eixos', s), -Math.min(c.forcaPneu, lim.dDianteiro * cg.massa), passou ? 'var(--erro)' : 'var(--diant)');
    cena.replaceChildren(svg);
    leituras(dl, [
      ['Pressão na linha', `${num(c.pressao / 1e5, 1)} bar`],
      ['Ganho total', `${num(c.ganhoTotal, 1)} N no pneu para cada N nos dedos`],
      ['Desaceleração pedida', `${num(c.desaceleracao / G)} g (só o freio dianteiro)`],
      ['Limite do pneu dianteiro', `${num(lim.dDianteiro / G)} g (${lim.limitaDianteiro === 'pneu' ? 'atrito' : 'stoppie'})`],
      ['Força na mão para chegar ao limite', `${num(fLimite, 0)} N`],
      ['Situação', passou ? 'passou do limite: na prática a roda trava (E006) ou o ABS age (E007)' : 'dentro do limite do pneu'],
    ]);
    const xs: number[] = [];
    for (let F = 0; F <= 300; F += 5) xs.push(F);
    grafico(gForca, {
      titulo: 'Desaceleração pedida pelo freio × limite do pneu',
      eixoX: { rotulo: 'força nos dedos (N)', min: 0, max: 300 },
      eixoY: { rotulo: 'desaceleração (g)', min: 0 },
      series: [
        { nome: 'pedida pelo freio', cor: 'var(--diant)', pontos: xs.map((F) => [F, cadeiaFreio({ ...e, forcaMao: F }).desaceleracao / G]) },
        { nome: 'limite do pneu dianteiro', cor: 'var(--erro)', tracejado: true, pontos: [[0, lim.dDianteiro / G], [300, lim.dDianteiro / G]] },
      ],
      marcadores: [{ x: fLimite, rotulo: `${num(fLimite, 0)} N` }],
      pontos: [{ x: e.forcaMao, y: c.desaceleracao / G, cor: passou ? 'var(--erro)' : 'var(--diant)' }],
    });
  }
  desenhar();
}
