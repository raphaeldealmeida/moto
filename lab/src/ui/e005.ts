import { arrancada, calibrarCda, forcaMotor, resistencia, velocidadeMaxima } from '../modelos/aceleracao';
import { configTeste, entradaAceleracao, valor } from '../parametros';
import { G, adiado, cabecalho, caixa, doFato, h, layout, leituras, num, painel, rpm, tabelaFatos } from './comum';
import { grafico } from './grafico';

const CORES = ['#c0392b', '#d68910', '#7d8c1f', '#1e8449', '#1d6fb8', '#7d3c98'];

export function montarE005(alvo: HTMLElement) {
  cabecalho(alvo, 'E005', 'Arrancada: marchas, tração e empinar', [
    'Qual o tempo de 0 a 100 km/h? O teste publicado diz cerca de 9,8 s: o modelo vai concordar?',
    'Na largada, o que limita primeiro: o motor, a tração do pneu ou empinar?',
    'A velocidade máxima acontece em 5ª ou em 6ª marcha?',
  ]);
  const { visual, lado, dl, graficos } = layout(alvo);
  const gV = caixa(visual);
  const p = painel(lado, [
    doFato('piloto.rot_largada', 'Rotação na largada', 10.47, rpm),
    doFato('trans.tempo_troca', 'Tempo de cada troca', 0.01, (v) => `${num(v)} s`, [0.05, 0.6]),
    { id: 'troca', rotulo: 'Trocar de marcha: 0 = no melhor ponto, 1 = no corte', min: 0, max: 1, passo: 1, valor: 0, fmt: (v) => (v ? 'no corte' : 'no melhor ponto') },
    doFato('motor.curva_torque', 'Curva de torque (pico)', 0.1, (v) => `${num(v, 1)} N·m`),
    doFato('trans.final', 'Redução final', 0.01, (v) => `${num(v, 3)} (${num(v * 14, 1)}/14)`),
    doFato('piloto.massa', 'Massa do piloto', 1, (v) => `${num(v, 0)} kg`),
    doFato('pneu.mu_pico_seco', 'Atrito do pneu traseiro', 0.01, (v) => num(v), [0.4, 1.3]),
  ], adiado(desenhar));
  const gF = caixa(graficos);
  const valida = h('div', { class: 'validacao' });
  graficos.append(valida);
  tabelaFatos(alvo, 'E005');

  function desenhar() {
    const s = p.subst();
    const e = entradaAceleracao(s, { trocaEm: p.v('troca') ? 'limite' : 'otima', tMax: 40 });
    const r = arrancada(e);
    const vmax = velocidadeMaxima(e);
    const primeiro = r.amostras.find((a) => a.t > 0.05);
    const nomes: Record<string, string> = { motor: 'motor', tracao: 'tração do pneu', empinar: 'empinar', troca: 'troca de marcha', corte: 'corte de giro' };
    leituras(dl, [
      ['0 a 60 km/h', `${num(r.t60)} s`],
      ['0 a 100 km/h', `${num(r.t100)} s`],
      ['400 m', `${num(r.t400m)} s`],
      ['Velocidade máxima', `${num(vmax.v * 3.6, 1)} km/h em ${vmax.marcha}ª ${vmax.limitadaPeloCorte ? '(no corte de giro)' : '(arrasto = motor)'}`],
      ['O que limita na largada', primeiro ? nomes[primeiro.limitante] : '—'],
      ['Trocas', r.trocas.map((t) => `${t.de}→${t.de + 1} a ${num(t.v * 3.6, 0)} km/h`).join(' · ')],
    ]);
    grafico(gV, {
      titulo: 'Velocidade na arrancada',
      eixoX: { rotulo: 'tempo (s)', min: 0, max: 25 },
      eixoY: { rotulo: 'velocidade (km/h)', min: 0, max: 140 },
      series: [{ nome: 'velocidade', cor: 'var(--diant)', pontos: r.amostras.map((a) => [a.t, a.v * 3.6]) },
        { nome: 'aceleração (g × 100)', cor: 'var(--tras)', tracejado: true, pontos: r.amostras.map((a) => [a.t, Math.max(0, (a.a / G) * 100)]) }],
      marcadores: [{ y: 100, rotulo: '100 km/h' }, ...r.trocas.map((t) => ({ x: t.t, rotulo: `${t.de + 1}ª` }))],
      faixas: [{ x0: valor('teste.zero_a_cem', s) - 0.2, x1: valor('teste.zero_a_cem', s) + 0.2, rotulo: 'teste', cor: 'var(--faixa-ok)' }],
    });
    const series = [1, 2, 3, 4, 5, 6].map((m) => {
      const pts: [number, number][] = [];
      for (let v = 0.5; v <= 40; v += 0.25) {
        const f = forcaMotor(e, m, v);
        if (!f.acoplado || f.corte) continue;
        pts.push([v * 3.6, f.forca]);
      }
      return { nome: `${m}ª`, cor: CORES[m - 1], pontos: pts };
    });
    const res: [number, number][] = [];
    for (let v = 0; v <= 40; v += 0.5) res.push([v * 3.6, resistencia(e, v)]);
    const tracao = (e.mu * e.massa * e.g * (e.L - e.x)) / e.L;
    grafico(gF, {
      titulo: 'Força de tração por marcha × resistência ao avanço',
      eixoX: { rotulo: 'velocidade (km/h)', min: 0, max: 140 },
      eixoY: { rotulo: 'força no pneu traseiro (N)', min: 0 },
      series: [...series, { nome: 'arrasto + rolamento', cor: 'var(--tinta)', tracejado: true, pontos: res }],
      marcadores: [{ y: tracao, rotulo: 'tração parada (sem transferência)' }],
    });
    const tPub = valor('teste.zero_a_cem', s);
    const faixa = [9.6, 11.3];
    // Validação na moto do teste (Pulsar 200NS carburada): docs/margens.md, configuração do teste.
    const eT = entradaAceleracao(configTeste(s), { trocaEm: p.v('troca') ? 'limite' : 'otima', tMax: 40 });
    const cdaT = calibrarCda(eT, valor('teste.velocidade_maxima', s));
    const rT = arrancada({ ...eT, cda: cdaT });
    const dentro = rT.t100 >= faixa[0] && rT.t100 <= faixa[1];
    valida.innerHTML = `<h3>Calibração e validação</h3>
      <p><strong>Os testes são de outra moto:</strong> o 0 a 100 e a velocidade máxima publicados foram medidos na Pulsar 200NS carburada indiana (${num(valor('carb.massa_ordem_de_marcha', s), 0)} kg, ${num(valor('carb.torque_max', s), 1)} N·m, coroa 39/14). Calibração e validação rodam nela; os gráficos acima são da Dominar BR (${num(valor('moto.massa_ordem_de_marcha', s), 0)} kg, 40/14).</p>
      <p><strong>Calibração:</strong> o arrasto (CdA = ${num(cdaT, 3)} m²) foi ajustado para a velocidade máxima medida de 125 km/h (ZigWheels). Por isso a velocidade máxima bate por construção e <em>não</em> serve de prova.</p>
      <p><strong>Validação:</strong> 0 a 100 km/h publicado: ${num(tPub)} s (faixa entre testes de ${num(faixa[0], 1)} a ${num(faixa[1], 1)} s). Modelo na moto do teste: <strong>${num(rT.t100)} s</strong>, ${dentro ? 'dentro da faixa entre testes' : '<span class="erro">fora da faixa entre testes</span>'}. A regra formal (faixa de sensibilidade) está na página <a href="#SENS">Sensibilidade</a>. Dominar BR, com os mesmos fatos: ${num(r.t100)} s.</p>`;
  }
  desenhar();
}
