// E010 · Agachamento e mergulho (D3 plano): a moto de lado, com balança, garfo e pneus, ao acelerar e ao frear.
import { antiAgachamento, geometriaNoEstado, simular, tangenteCorrente, type SaidaArfagem, type V2 } from '../modelos/arfagem';
import { comprimento as comprimentoMono, curva as curvaMono, pontos as pontosMono } from '../modelos/monoshock';
import { entradaArfagem } from '../parametros';
import { adiado, cabecalho, caixa, doFato, h, layout, leituras, num, painel, tabelaFatos } from './comum';
import { grafico } from './grafico';

const NS = 'http://www.w3.org/2000/svg';
const graus = (r: number) => (r * 180) / Math.PI;

export function montarE010(alvo: HTMLElement) {
  cabecalho(alvo, 'E010', 'Agachamento e mergulho: a suspensão ao acelerar e frear', [
    'Largando forte em 1ª, a traseira da NS200 abaixa ou levanta? Por quê?',
    'Numa freada forte só com o dianteiro, quantos milímetros o garfo afunda, mais ou menos?',
    'O que decide se a traseira abaixa ou levanta: a mola, o amortecedor ou a geometria da balança e da corrente?',
  ]);
  const { visual, lado, dl, graficos } = layout(alvo);
  visual.append(h('p', { class: 'selo selo-peq' }, 'Em 01/01/2027 o lugar do pinhão e o do pivô passaram a vir das fotos do giro. A conta é a mesma, mas o resultado mudou: na largada, a traseira subia 9,2 mm (anti-agachamento de 130 %) e agora quase não se mexe: abaixa 0,7 mm (99 %). A faixa vai de subir 5,6 a abaixar 7,8 mm: o sentido não está garantido.'));
  const cena = h('div', { class: 'cena-arfagem' });
  const tempo = h('div', { class: 'controles-foto' });
  tempo.innerHTML = '<label>Instante <input type="range" min="0" max="1" step="0.001" value="0.6" data-k="t"> <span data-k="tv"></span></label>'
    + '<button type="button" data-k="play">▶ animar</button>'
    + '<label>Exagero do movimento <input type="range" min="1" max="8" step="1" value="4" data-k="ex"> <span data-k="exv"></span></label>';
  visual.append(cena, tempo);
  const p = painel(lado, [
    { id: 'cenario', rotulo: 'Cenário: 0 = largada em 1ª, 1 = freada só com o dianteiro', min: 0, max: 1, passo: 1, valor: 0, fmt: (v) => (v ? 'freada' : 'largada') },
    { id: 'mao', rotulo: 'Força nos dedos (freada)', min: 40, max: 220, passo: 5, valor: 150, fmt: (v) => `${num(v, 0)} N` },
    doFato('trans.angulo_balanca', 'Altura do pinhão (ângulo eixo → pinhão)', 0.005, (v) => `${num(graus(v), 1)}°`),
    doFato('balanca.angulo_pivo', 'Altura do pivô (ângulo eixo → pivô)', 0.005, (v) => `${num(graus(v), 1)}°`, [0, 0.3]),
    doFato('balanca.rigidez_roda', 'Mola traseira, no eixo', 500, (v) => `${num(v / 1000, 1)} N/mm`),
    doFato('garfo.rigidez', 'Mola do garfo', 500, (v) => `${num(v / 1000, 1)} N/mm`),
    doFato('suspensao.amortecimento', 'Amortecimento (fração do crítico)', 0.01, (v) => num(v)),
    doFato('piloto.tempo_embreagem', 'Tempo para soltar a embreagem', 0.01, (v) => `${num(v)} s`),
    doFato('piloto.massa', 'Massa do piloto', 1, (v) => `${num(v, 0)} kg`),
  ], adiado(calcular));
  const gArf = caixa(graficos), gComp = caixa(graficos), gCarga = caixa(graficos), gMono = caixa(graficos);
  tabelaFatos(alvo, 'E010');

  let r: SaidaArfagem | null = null;
  let e = entradaArfagem();
  const ctl = (k: string) => tempo.querySelector<HTMLInputElement>(`[data-k="${k}"]`)!;
  let anim = 0;

  function calcular() {
    const s = p.subst();
    const cenario = p.v('cenario') ? 'freada' : 'arrancada';
    e = entradaArfagem(cenario, s, p.v('mao'), { amostra: 10 });
    r = simular(e);
    const sr = r.serie, R = r.resumo, as = antiAgachamento(e);
    const t = sr.t;
    const mm = (v: number[]) => v.map((x, i) => [t[i], x * 1000] as [number, number]);
    grafico(gArf, {
      titulo: 'Arfagem do corpo (positivo: a frente sobe)', eixoX: { rotulo: 'tempo (s)', min: 0, max: e.tFim }, eixoY: { rotulo: 'graus' },
      series: [{ nome: 'arfagem', cor: 'var(--tinta)', pontos: sr.theta.map((x, i) => [t[i], graus(x)]) }],
      marcadores: [{ x: e.cenario.t0, rotulo: cenario === 'freada' ? 'aperta o freio' : 'solta a embreagem' }],
    });
    grafico(gComp, {
      titulo: 'Suspensões (positivo: comprime)', eixoX: { rotulo: 'tempo (s)', min: 0, max: e.tFim }, eixoY: { rotulo: 'mm' },
      series: [{ nome: 'garfo', cor: 'var(--diant)', pontos: mm(sr.compD) }, { nome: 'traseira, no eixo', cor: 'var(--tras)', pontos: mm(sr.compT) }],
      marcadores: [{ x: e.cenario.t0, rotulo: '' }],
    });
    grafico(gCarga, {
      titulo: 'Carga em cada pneu', eixoX: { rotulo: 'tempo (s)', min: 0, max: e.tFim }, eixoY: { rotulo: 'N', min: 0 },
      series: [{ nome: 'dianteiro', cor: 'var(--diant)', pontos: sr.FzD.map((x, i) => [t[i], x]) }, { nome: 'traseiro', cor: 'var(--tras)', pontos: sr.FzT.map((x, i) => [t[i], x]) }],
    });
    const linhas: [string, string][] = [
      ['Anti-agachamento geométrico', `${num(as.porcento, 0)} % (acima de 100 %: a corrente levanta a traseira)`],
      ['Força pedida no pneu', `${num(e.cenario.forca, 0)} N (${num(e.cenario.forca / (e.mTot * e.g))} g)`],
      ['Arfagem no fim', `${num(graus(R.thetaFim), 2)}° (pico ${num(graus(cenario === 'freada' ? R.thetaMin : R.thetaMax), 2)}°)`],
      ['Garfo no fim', `${num(R.compDFim * 1000, 1)} mm`],
      ['Traseira no fim', `${num(R.compTFim * 1000, 1)} mm ${R.compTFim < 0 ? '(sobe)' : '(abaixa)'}`],
    ];
    const cm = curvaMono(e.mono!, e.Lb, e.al0, e.alMin, e.alMax, 40);
    const prog = (cm.taxa[cm.taxa.length - 1] / cm.taxa[0] - 1) * 100;
    linhas.push(['Monoshock (montagem direta)', `curso do amortecedor ${num((cm.cursoAmort[cm.cursoAmort.length - 1] - cm.cursoAmort[0]) * 1000, 0)} mm para ${num((cm.curso[cm.curso.length - 1] - cm.curso[0]) * 1000, 0)} mm na roda; ${prog >= 0 ? 'endurece' : 'amolece'} ${num(Math.abs(prog), 0)} % do fim de curso estendido ao comprimido`]);
    grafico(gMono, {
      titulo: 'Monoshock: taxa de roda ao longo do curso (só a mola)', eixoX: { rotulo: 'curso da roda (mm, + comprimindo; 0 = parada)' }, eixoY: { rotulo: 'N/mm', min: 0 },
      series: [{ nome: 'taxa de roda', cor: 'var(--tras)', pontos: cm.curso.map((c, i) => [c * 1000, cm.taxa[i] / 1000]) },
        { nome: 'relação de alavanca × 50', cor: 'var(--suave)', tracejado: true, pontos: cm.curso.map((c, i) => [c * 1000, cm.relacao[i] * 50]) }],
    });
    if (R.FzDMin <= 0) linhas.push(['Atenção', 'a roda dianteira saiu do chão (empinou)']);
    if (R.FzTMin <= 0) linhas.push(['Atenção', 'a roda traseira saiu do chão (stoppie)']);
    leituras(dl, linhas);
    desenhar();
  }

  function desenhar() {
    if (!r) return;
    const k = Math.min(r.estados.length - 1, Math.round(+ctl('t').value * (r.estados.length - 1)));
    const ex = +ctl('ex').value;
    ctl('tv').textContent = `${num(r.serie.t[k], 2)} s`;
    ctl('exv').textContent = `${ex}×`;
    // Exagera o desvio em relação ao estado de antes da entrada, para o movimento aparecer.
    const k0 = r.serie.t.findIndex((tt) => tt >= e.cenario.t0);
    const y0 = r.estados[k0], y = r.estados[k];
    const yy = y.map((v, i) => (i === 0 ? v : y0[i] + ex * (v - y0[i])));
    yy[0] = y0[0];
    const g = geometriaNoEstado(e, yy);
    const { St, Sp } = tangenteCorrente(g.A, g.O, e.rC, e.rP);
    const g0 = geometriaNoEstado(e, y0);
    const zMax = Math.max(g0.H[1], g0.G[1], g0.F[1] + e.Rd) + 0.12;
    const W = 760, esc = 300, ox = 140, oy = 20 + zMax * esc, H = oy + 16;
    const P = (q: V2) => `${(ox + q[0] * esc).toFixed(1)},${(oy - q[1] * esc).toFixed(1)}`;
    const X = (q: V2) => ox + q[0] * esc, Y = (q: V2) => oy - q[1] * esc;
    const as = antiAgachamento(e);
    const fz = r.serie;
    const seta = (q: V2, F: number, cor: string) => {
      const l = Math.min(110, (F / (e.mTot * e.g)) * 110);
      return `<line x1="${X(q)}" y1="${oy}" x2="${X(q)}" y2="${oy - l}" stroke="${cor}" stroke-width="4" marker-end="url(#ponta)"/>`;
    };
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', 'A moto de lado: rodas, balança, garfo, corrente e o centro de gravidade, no instante escolhido');
    svg.innerHTML = `<defs><marker id="ponta" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="currentColor"/></marker></defs>
      <line x1="0" y1="${oy}" x2="${W}" y2="${oy}" stroke="var(--linha)" stroke-width="2"/>
      <line x1="${X([as.cruzamento[0] - (as.cruzamento[0] - g.A[0]) * 1.6, 0])}" y1="${oy}" x2="${X(as.cruzamento)}" y2="${Y(as.cruzamento)}" stroke="var(--tras)" stroke-dasharray="5 4" opacity="0.7"/>
      <line x1="${X([0, 0])}" y1="${oy}" x2="${X([e.L, 0])}" y2="${oy - e.hTot * esc}" stroke="var(--suave)" stroke-dasharray="2 4" opacity="0.7"/>
      <circle cx="${X(g.A)}" cy="${Y(g.A)}" r="${e.Rt * esc}" fill="none" stroke="var(--tinta)" stroke-width="7" opacity="0.85"/>
      <circle cx="${X(g.F)}" cy="${Y(g.F)}" r="${e.Rd * esc}" fill="none" stroke="var(--tinta)" stroke-width="7" opacity="0.85"/>
      <circle cx="${X(g.A)}" cy="${Y(g.A)}" r="${e.rC * esc}" fill="none" stroke="#c9a227" stroke-width="2"/>
      <circle cx="${X(g.O)}" cy="${Y(g.O)}" r="${e.rP * esc}" fill="none" stroke="#c9a227" stroke-width="2"/>
      <line x1="${X(St)}" y1="${Y(St)}" x2="${X(Sp)}" y2="${Y(Sp)}" stroke="#c9a227" stroke-width="2.5"/>
      <polygon points="${P(g.P)} ${P(g.O)} ${P(g.G)} ${P(g.H)}" fill="var(--faixa)" stroke="var(--suave)" stroke-width="2"/>
      <line x1="${X(g.P)}" y1="${Y(g.P)}" x2="${X(g.A)}" y2="${Y(g.A)}" stroke="var(--tras)" stroke-width="9" stroke-linecap="round"/>
      ${(() => {
        // Monoshock: os olhais estão no referencial de projeto (chão); leva para o estado pela arfagem e posição do corpo.
        const m = e.mono!, mundo = (p: V2): V2 => { const bx = p[0] - e.G0[0], bz = p[1] - e.G0[1], c = Math.cos(yy[2]), s = Math.sin(yy[2]); return [yy[0] + c * bx - s * bz, yy[1] + s * bx + c * bz]; };
        const U = mundo(m.U), D = mundo(pontosMono(m, yy[3]).D);
        const ll = comprimentoMono(m, yy[3])[0];
        return `<line x1="${X(U)}" y1="${Y(U)}" x2="${X(D)}" y2="${Y(D)}" stroke="#c0392b" stroke-width="6" stroke-dasharray="${(ll * esc / 14).toFixed(1)} 3"/><circle cx="${X(U)}" cy="${Y(U)}" r="4" fill="#c0392b"/><circle cx="${X(D)}" cy="${Y(D)}" r="4" fill="#c0392b"/>`;
      })()}
      <line x1="${X(g.H)}" y1="${Y(g.H)}" x2="${X(g.F)}" y2="${Y(g.F)}" stroke="var(--diant)" stroke-width="9" stroke-linecap="round"/>
      <circle cx="${X(g.P)}" cy="${Y(g.P)}" r="5" fill="var(--papel)" stroke="var(--tinta)"/>
      <circle cx="${X(g.G)}" cy="${Y(g.G)}" r="7" fill="var(--tinta)"/><text x="${X(g.G) + 10}" y="${Y(g.G) - 8}" font-size="13" fill="var(--tinta)">CG</text>
      <text x="${X(g.P) - 10}" y="${Y(g.P) - 12}" font-size="12" fill="var(--suave)">pivô</text>
      <text x="${X(as.cruzamento) + 14}" y="${Y(as.cruzamento) + 22}" font-size="12" fill="var(--tras)">anti-agachamento ${num(as.porcento, 0)} %</text>
      <g style="color:var(--tras)">${seta(g.A, fz.FzT[k], 'var(--tras)')}</g>
      <g style="color:var(--diant)">${seta(g.F, fz.FzD[k], 'var(--diant)')}</g>`;
    cena.replaceChildren(svg);
  }

  ctl('t').addEventListener('input', desenhar);
  ctl('ex').addEventListener('input', desenhar);
  ctl('play').addEventListener('click', () => {
    cancelAnimationFrame(anim);
    const inicio = performance.now();
    const passo = (agora: number) => {
      if (!alvo.isConnected) return;
      const f = Math.min(1, (agora - inicio) / 1000 / (e.tFim * 2));
      ctl('t').value = String(f);
      desenhar();
      if (f < 1) anim = requestAnimationFrame(passo);
    };
    anim = requestAnimationFrame(passo);
  });
  calcular();
}
