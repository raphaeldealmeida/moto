import { desaceleracaoEquivalente, distanciaParada, limitesFrenagem } from '../modelos/freio';
import { carga } from '../modelos/carga';
import { cgTotal, corpos, valor } from '../parametros';
import { G, cabecalho, caixa, doFato, h, layout, leituras, num, painel, tabelaFatos } from './comum';
import { grafico } from './grafico';
import { cenaLado, setaCarga, setaHorizontal } from './cena';

export function montarE003(alvo: HTMLElement) {
  cabecalho(alvo, 'E003', 'Distância de frenagem e stoppie', [
    'Só com o freio traseiro, qual a desaceleração máxima no seco, em g?',
    'De 80 km/h, com os dois freios no limite (μ = 1), quantos metros até parar?',
    'Se a velocidade dobra, a distância de frenagem multiplica por quanto?',
  ]);
  const { visual, lado, dl, graficos } = layout(alvo);
  const cena = h('div');
  visual.append(cena);
  const p = painel(lado, [
    { id: 'v0', rotulo: 'Velocidade inicial', min: 10, max: 130, passo: 1, valor: 80, fmt: (v) => `${num(v, 0)} km/h` },
    { id: 'modo', rotulo: 'Freios: 0 = só traseiro, 1 = só dianteiro, 2 = os dois', min: 0, max: 2, passo: 1, valor: 2, fmt: (v) => ['só traseiro', 'só dianteiro', 'os dois'][v] },
    doFato('pneu.mu_pico_seco', 'Atrito do pneu (μ)', 0.01, (v) => num(v), [0.3, 1.3]),
    doFato('freio.tempo_subida', 'Tempo para o freio chegar ao máximo', 0.01, (v) => `${num(v)} s`, [0, 0.8]),
    doFato('moto.altura_cg', 'Altura do CG da moto', 0.005, (v) => `${num(v, 3)} m`),
    doFato('piloto.massa', 'Massa do piloto', 1, (v) => `${num(v, 0)} kg`),
  ], desenhar);
  const gDist = caixa(graficos);
  const gValida = h('div', { class: 'validacao' });
  graficos.append(gValida);
  tabelaFatos(alvo, 'E003');

  function desenhar() {
    const s = p.subst();
    const L = valor('moto.entre_eixos', s);
    const cg = cgTotal(s);
    const mu = p.v('pneu.mu_pico_seco');
    const ts = p.v('freio.tempo_subida');
    const lim = limitesFrenagem({ g: G, L, x: cg.x, h: cg.h, mu });
    const modo = p.v('modo');
    const d = [lim.dTraseiro, lim.dDianteiro, lim.dAmbos][modo];
    const v0 = p.v('v0') / 3.6;
    const r = distanciaParada(v0, d, ts);
    const c = carga({ g: G, L, corpos: corpos(s), ax: -d });
    const { svg, add } = cenaLado(L, { destaques: modo === 0 ? [] : ['freio-d'], cg: { x: cg.x, h: cg.h }, ax: -d, piloto: corpos(s)[1] });
    setaCarga(add, 0, c.FzTras, 'var(--tras)');
    setaCarga(add, L, c.FzDiant, 'var(--diant)');
    const fxD = modo === 0 ? 0 : modo === 1 ? -cg.massa * d : -Math.min(mu * c.FzDiant, cg.massa * d);
    setaHorizontal(add, L, fxD, 'var(--diant)');
    setaHorizontal(add, 0, -cg.massa * d - fxD, 'var(--tras)');
    cena.replaceChildren(svg);
    leituras(dl, [
      ['Só traseiro', `${num(lim.dTraseiro / G)} g`],
      ['Só dianteiro', `${num(lim.dDianteiro / G)} g (limita: ${lim.limitaDianteiro === 'pneu' ? 'atrito do pneu' : 'traseira saindo do chão'})`],
      ['Os dois, ideal', `${num(lim.dAmbos / G)} g`],
      ['Stoppie começa em', `${num(lim.dStoppie / G)} g`],
      ['Distância de parada', `${num(r.distancia, 1)} m em ${num(r.tempo)} s`],
      ['Sem a rampa do freio', `${num((v0 * v0) / (2 * d), 1)} m`],
    ]);
    const vs: number[] = [];
    for (let v = 0; v <= 130; v += 2) vs.push(v);
    const serie = (dd: number) => vs.map((v) => [v, distanciaParada(v / 3.6, dd, ts).distancia] as [number, number]);
    const zig80 = valor('teste.frenagem_80_0'), zig100 = valor('teste.frenagem_100_0');
    grafico(gDist, {
      titulo: 'Distância de parada conforme a velocidade',
      eixoX: { rotulo: 'velocidade inicial (km/h)', min: 0, max: 130 },
      eixoY: { rotulo: 'distância (m)', min: 0 },
      series: [
        { nome: 'só traseiro', cor: 'var(--tras)', pontos: serie(lim.dTraseiro) },
        { nome: 'só dianteiro', cor: 'var(--diant)', pontos: serie(lim.dDianteiro) },
        { nome: 'os dois', cor: 'var(--tinta)', pontos: serie(lim.dAmbos) },
      ],
      pontos: [
        { x: 80, y: zig80, cor: 'var(--ok)', rotulo: 'teste 80–0' },
        { x: 100, y: zig100, cor: 'var(--ok)', rotulo: 'teste 100–0' },
        { x: p.v('v0'), y: r.distancia, cor: 'var(--erro)' },
      ],
    });
    const d80 = desaceleracaoEquivalente(80 / 3.6, zig80, ts);
    const d100 = desaceleracaoEquivalente(100 / 3.6, zig100, ts);
    const m80 = distanciaParada(80 / 3.6, lim.dAmbos, ts).distancia;
    gValida.innerHTML = `<h3>Validação (dados que não foram usados para ajustar nada)</h3>
      <p>Teste de 80 a 0 km/h (ZigWheels 2017, sem ABS, carburada): <strong>${num(zig80, 1)} m</strong>. Com a rampa de ${num(ts)} s, equivale a ${num(d80 / G)} g constantes.
      O modelo, com os dois freios ideais e μ = ${num(mu)}, dá <strong>${num(m80, 1)} m</strong> (${num((100 * (m80 - zig80)) / zig80, 0)} % ${m80 < zig80 ? 'mais curto' : 'mais longo'}).</p>
      <p>Teste de 100 a 0 km/h (ZigWheels, ABS de 1 canal): <strong>${num(zig100, 1)} m</strong>, equivale a ${num(d100 / G)} g. Os dois testes não são coerentes entre si: um piloto real raramente freia no limite ideal.</p>`;
  }
  desenhar();
}
