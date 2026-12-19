import { carga } from '../modelos/carga';
import { corpos, valor } from '../parametros';
import { G, cabecalho, caixa, doFato, h, layout, leituras, num, painel, tabelaFatos } from './comum';
import { grafico } from './grafico';
import { cenaLado, setaCarga } from './cena';

export function montarE001(alvo: HTMLElement) {
  cabecalho(alvo, 'E001', 'Transferência de carga', [
    'Numa freada de 0,7 g, que fração do peso fica na roda dianteira?',
    'Se o CG da moto subir 5 cm, quanto muda a carga dianteira nessa freada, em newtons?',
    'Acelerando a 0,5 g, que fração do peso fica na roda traseira?',
  ]);
  const { visual, lado, dl, graficos } = layout(alvo);
  const cena = h('div');
  visual.append(cena);
  const L = valor('moto.entre_eixos');
  const p = painel(lado, [
    { id: 'ax', rotulo: 'Aceleração (− freando)', min: -12, max: 8, passo: 0.05, valor: 0, fmt: (v) => `${num(v)} m/s² (${num(v / G)} g)` },
    doFato('moto.altura_cg', 'Altura do CG da moto', 0.005, (v) => `${num(v, 3)} m`),
    doFato('moto.fracao_massa_dianteira', 'Peso da moto na dianteira', 0.005, (v) => `${num(v * 100, 1)} %`),
    doFato('piloto.massa', 'Massa do piloto', 1, (v) => `${num(v, 0)} kg`),
    doFato('piloto.altura_cg', 'Altura do CG do piloto', 0.005, (v) => `${num(v, 3)} m`),
  ], desenhar);
  const gCarga = caixa(graficos);
  tabelaFatos(alvo, 'E001');

  function desenhar() {
    const s = p.subst();
    const cs = corpos(s);
    const r = carga({ g: G, L, corpos: cs, ax: p.v('ax') });
    const { svg, add } = cenaLado(L, { piloto: cs[1], cg: { x: r.xCg, h: r.hCg }, ax: p.v('ax') });
    setaCarga(add, 0, r.FzTras, 'var(--tras)');
    setaCarga(add, L, r.FzDiant, 'var(--diant)');
    cena.replaceChildren(svg);
    const pct = (f: number) => `${num((100 * f) / (r.massa * G), 0)} %`;
    const linhas: [string, string][] = [
      ['Massa total', `${num(r.massa, 0)} kg`],
      ['CG combinado', `${num(r.xCg, 3)} m à frente do eixo traseiro, ${num(r.hCg, 3)} m de altura`],
      ['Carga parada', `dianteira ${pct(r.FzDiantEstatica)} · traseira ${pct(r.FzTrasEstatica)}`],
      ['Transferida', Math.abs(r.deltaFz) < 0.5 ? 'nenhuma (velocidade constante)' : `${num(Math.abs(r.deltaFz), 0)} N para a ${r.deltaFz < 0 ? 'dianteira' : 'traseira'}`],
      ['Agora', `dianteira ${num(r.FzDiant, 0)} N (${pct(r.FzDiant)}) · traseira ${num(r.FzTras, 0)} N (${pct(r.FzTras)})`],
      ['Limite de empinar', `${num(r.axEmpina / G)} g, se o pneu e o motor permitirem`],
      ['Limite de stoppie', `${num(-r.axStoppie / G)} g de freada, se o pneu permitir`],
    ];
    if (r.FzDiant < 0 || r.FzTras < 0) linhas.push(['Atenção', 'uma roda saiu do chão: o modelo quase estático deixa de valer']);
    leituras(dl, linhas);
    const xs: number[] = [];
    for (let a = -1.2; a <= 0.8001; a += 0.02) xs.push(a);
    const fr = (a: number) => carga({ g: G, L, corpos: cs, ax: a * G });
    grafico(gCarga, {
      titulo: 'Carga em cada pneu conforme a aceleração',
      eixoX: { rotulo: 'aceleração (g); negativa = freando', min: -1.2, max: 0.8 },
      eixoY: { rotulo: 'carga vertical (N)' },
      series: [
        { nome: 'dianteira', cor: 'var(--diant)', pontos: xs.map((a) => [a, fr(a).FzDiant]) },
        { nome: 'traseira', cor: 'var(--tras)', pontos: xs.map((a) => [a, fr(a).FzTras]) },
      ],
      marcadores: [{ x: -0.7, rotulo: 'freada de 0,7 g' }, { y: 0, rotulo: 'roda sem carga' }],
      pontos: [{ x: p.v('ax') / G, y: r.FzDiant, cor: 'var(--diant)' }, { x: p.v('ax') / G, y: r.FzTras, cor: 'var(--tras)' }],
    });
  }
  desenhar();
}
