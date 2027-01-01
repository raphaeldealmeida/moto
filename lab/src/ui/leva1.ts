// F7, leva 1: páginas da E012 (elétrica), E013 (embreagem), E014 (motor pelo ciclo) e E015 (corrente).
import * as CI from '../modelos/ciclo';
import * as CO from '../modelos/corrente';
import * as EL from '../modelos/eletrica';
import * as EM from '../modelos/embreagem';
import { entradaCiclo, entradaCorrente, entradaEletrica, entradaEmbreagem, valor } from '../parametros';
import { fato } from '../fatos';
import { cabecalho, caixa, doFato, h, layout, leituras, num, painel, tabelaFatos } from './comum';
import { grafico } from './grafico';

const RPM = 30 / Math.PI;
/** Menos de 0,5 A é empate: a faixa da marcha lenta (1400 a 1600 rpm) mexe mais do que isso (docs/margens.md, P60). */
export const EMPATE = 0.5;
export const saldoTxt = (i: number) => (Math.abs(i) < EMPATE ? `empate (${i < 0 ? 'faltam' : 'sobram'} ${num(Math.abs(i), 1)} A)` : `${i > 0 ? 'carrega' : 'descarrega'} ${num(Math.abs(i), 1)} A`);

function selo(alvo: HTMLElement, texto: string, classe: 'ok' | 'erro' | 'peq') {
  const p = h('p', { class: `selo-validacao ${classe}` }, texto);
  alvo.prepend(p);
}

export function montarE012(alvo: HTMLElement) {
  cabecalho(alvo, 'E012', 'Elétrica: a partir de que rotação a bateria carrega', [
    'Em marcha lenta (1500 rpm), com farol e ventoinha ligados, a bateria carrega ou descarrega?',
    'A partir de que rotação o alternador dá conta de tudo ligado?',
    'O que pesa mais: o farol ou a ventoinha?',
  ]);
  const { visual, lado, dl, graficos } = layout(alvo);
  const p = painel(lado, [
    { id: 'ventoinha', rotulo: 'Ventoinha: 0 = desligada, 1 = ligada', min: 0, max: 1, passo: 1, valor: 1, fmt: (v) => (v ? 'ligada' : 'desligada') },
    { id: 'farol', rotulo: 'Farol: 0 = desligado, 1 = ligado', min: 0, max: 1, passo: 1, valor: 1, fmt: (v) => (v ? 'ligado' : 'desligado') },
    { id: 'led', rotulo: 'Tipo de farol: 0 = lâmpada H4 da FI anterior, 1 = LED da UG2', min: 0, max: 1, passo: 1, valor: 0, fmt: (v) => (v ? 'LED (potência suposta)' : 'H4 de 55 W') },
    doFato('eletrica.farol_led', 'Potência suposta do farol de LED', 1, (v) => `${num(v, 0)} W`),
    doFato('eletrica.consumo_base', 'Consumo fixo (ECU, injeção, ignição, bomba, ABS, painel)', 0.1, (v) => `${num(v, 1)} A`),
    doFato('eletrica.ventoinha', 'Corrente da ventoinha', 0.1, (v) => `${num(v, 1)} A`),
    doFato('eletrica.tensao_vazio_4000', 'Tensão em vazio a 4000 rpm (calibra o alternador)', 0.5, (v) => `${num(v, 1)} V`),
    doFato('eletrica.resistencia_estator', 'Resistência do estator', 0.01, (v) => `${num(v, 2)} Ω`),
    doFato('eletrica.consumo_chave', 'Consumo com a chave ligada e o motor parado', 0.1, (v) => `${num(v, 1)} A`),
  ], desenhar);
  const g = caixa(graficos);
  const led = h('details', { class: 'fatos' });
  led.innerHTML = '<summary>E com o farol de LED da UG2? (abra depois de prever)</summary><div></div>';
  visual.append(led);
  tabelaFatos(alvo, 'E012');
  selo(visual, 'Validação (regra escrita antes): inconclusiva. A faixa da rotação de início de carga com o farol vai de ~1010 a ~1520 rpm e cruza os 1500 rpm do manual por pouco; a base (1310 rpm) concorda.', 'peq');

  function desenhar() {
    const e = entradaEletrica(p.subst(), p.v('led') ? 'eletrica.farol_led' : 'eletrica.farol');
    const carga = EL.consumo(e, !!p.v('farol'), !!p.v('ventoinha'));
    const c = EL.curva(e, 100, 10000);
    const w0 = EL.rotInicio(e, carga);
    const lenta = valor('motor.rot_marcha_lenta') * RPM;
    grafico(g, {
      titulo: 'Corrente que o alternador entrega a 14,4 V × consumo', eixoX: { rotulo: 'rotação (rpm)', min: 0, max: 10000 }, eixoY: { rotulo: 'A', min: 0 },
      series: [
        { nome: 'alternador', cor: 'var(--tinta)', pontos: c.rpm.map((r, i) => [r, c.corrente[i]]) },
        { nome: 'consumo', cor: 'var(--erro)', tracejado: true, pontos: [[0, carga], [10000, carga]] },
      ],
      marcadores: [...(Math.abs(lenta - 1500) < 1 ? [{ x: lenta, rotulo: 'marcha lenta; manual: 14,4 V' }] : [{ x: lenta, rotulo: 'marcha lenta' }, { x: 1500, rotulo: 'manual: 14,4 V' }]), ...(Number.isFinite(w0) ? [{ x: w0 * RPM, rotulo: 'começa a carregar' }] : [])],
      pontos: [{ x: 4000, y: valor('eletrica.corrente_4000'), cor: 'var(--ok)', rotulo: '17,2 A (nota de treinamento)' }],
    });
    const sobra = EL.corrente(e, valor('motor.rot_marcha_lenta'), e.Vreg) - carga;
    leituras(dl, [
      ['Consumo', `${num(carga, 1)} A (${num(carga * e.Vreg, 0)} W)`],
      ['Começa a carregar em', Number.isFinite(w0) ? `${num(w0 * RPM, 0)} rpm` : 'nunca'],
      ['Em marcha lenta', saldoTxt(sobra)],
      ['Bateria de 8 Ah, só descarregando nesse ritmo', sobra < 0 ? `~${num(8 / Math.abs(sobra), 1)} h até zerar` : '—'],
      ['Chave ligada, motor parado (outra pergunta)', `${num(EL.bateriaParada(e).horas, 1)} h até a bateria não dar mais partida (${num(e.fracUtil * 100, 0)} % de 8 Ah a ${num(e.consumoChave, 1)} A)`],
    ]);
    compararFarois();
  }
  /** A mesma conta com a H4 e com três potências supostas de LED; os outros controles valem para todas as linhas. */
  function compararFarois() {
    const f = fato('eletrica.farol_led'), s = p.subst();
    const linha = (nome: string, e: EL.EntradaEletrica) => {
      const r = EL.resumo(e), rot = (w: number) => (Number.isFinite(w) ? `${num(w * RPM, 0)} rpm` : 'nunca');
      return `<tr><td>${nome}</td><td>${num((e.farol + e.posicao) / e.Vreg, 1)} A</td><td>${rot(r.rotInicioFarol)}</td><td>${rot(r.rotInicioTudo)}</td><td>${saldoTxt(r.sobraLentaTudo)}</td></tr>`;
    };
    led.querySelector('div')!.innerHTML = '<table><thead><tr><th>Farol</th><th>Farol e luzes de posição</th><th>Começa a carregar, só farol</th><th>Com ventoinha</th><th>Marcha lenta com tudo</th></tr></thead><tbody>'
      + linha('H4 de 55 W (FI anterior, base)', entradaEletrica(s))
      + [f.faixa[1], f.valor, f.faixa[0]].map((w) => linha(`LED de ${num(w, 0)} W (suposto)`, entradaEletrica({ ...s, 'eletrica.farol_led': w }, 'eletrica.farol_led'))).join('')
      + '</tbody></table><p class="nota">O farol da UG2, a versão da Dominar NS200 BR, é de LED, e nenhuma fonte achada publica a potência. A faixa é <strong>suposta</strong>: 24 W e 36 W são o facho baixo e o alto que a Bajaj publica para outra moto, a Pulsar RS200 de 2025; 15 W é um piso. As luzes de posição ficam com os 10 W da FI anterior. Só verificação.</p>';
  }
  visual.append(h('p', { class: 'peq' }, 'O alternador é de ímã permanente: a tensão cresce com a rotação, mas a reatância do estator também, e a corrente satura. O regulador segura a bateria em 14,4 V.'));
  desenhar();
}

export function montarE013(alvo: HTMLElement) {
  cabecalho(alvo, 'E013', 'Embreagem: ainda segura o torque no limite de desgaste?', [
    'Quanto da força das molas sobra quando discos e molas chegam ao limite de serviço do manual?',
    'Para ainda segurar o torque nesse limite, quanto de folga a embreagem nova precisa ter?',
    'O que gasta mais a margem: os discos finos ou as molas cansadas?',
  ]);
  const { visual, lado, dl, graficos } = layout(alvo);
  selo(visual, 'Só verificação: não há dado publicado que o modelo preveja. A compressão e a rigidez das molas são suposições e, com elas, até a embreagem nova patinaria, o que a moto real desmente: leia a perda entre nova e limite, não a margem. O modelo é o da embreagem de 4 molas. A da UG2 tem 3 molas, mola prato e rampas assistida e deslizante; não há força de mola nem ângulo de rampa publicados, então ela não é modelada: dela só se sabe a força mínima que o conjunto precisa fazer.', 'peq');
  const p = painel(lado, [
    doFato('embreagem.compressao_mola', 'Compressão das molas com discos novos', 0.0005, (v) => `${num(v * 1000, 1)} mm`),
    doFato('embreagem.rigidez_mola', 'Rigidez de cada mola', 500, (v) => `${num(v / 1000, 1)} N/mm`),
    doFato('embreagem.mu', 'Atrito dos discos no óleo', 0.005, (v) => num(v, 3)),
    doFato('embreagem.raio_externo', 'Raio externo da faixa de atrito', 0.001, (v) => `${num(v * 1000, 0)} mm`),
  ], desenhar);
  const g = caixa(graficos);
  tabelaFatos(alvo, 'E013');

  function desenhar() {
    const e = entradaEmbreagem(p.subst());
    const r = EM.resumo(e);
    const pts: [number, number][] = [];
    const perdaTotal = r.perdaPilha + r.perdaMola;
    for (let i = 0; i <= 20; i++) { const f = i / 20; pts.push([f * 100, EM.capacidade(e, e.x0 - f * perdaTotal)]); }
    grafico(g, {
      titulo: 'Torque que a embreagem segura, do novo ao limite de serviço', eixoX: { rotulo: 'desgaste (% do caminho até o limite)', min: 0, max: 100 }, eixoY: { rotulo: 'N·m na embreagem', min: 0 },
      series: [
        { nome: 'capacidade', cor: 'var(--tinta)', pontos: pts },
        { nome: 'torque máximo do motor × redução primária', cor: 'var(--erro)', tracejado: true, pontos: [[0, r.torqueNecessario], [100, r.torqueNecessario]] },
      ],
    });
    leituras(dl, [
      ['Torque que chega à embreagem', `${num(r.torqueNecessario, 1)} N·m (18,6 N·m × ${num(e.primaria, 3)})`],
      ['Força mínima de aperto para segurar esse torque', `${num(r.forcaMinima, 0)} N (não usa as molas; vale a força total, venha de molas ou de rampas)`],
      ['Nova', `${num(r.capacidadeNova, 1)} N·m (margem ${num(r.margemNova, 2)}×)`],
      ['No limite de serviço', `${num(r.capacidadeLimite, 1)} N·m (margem ${num(r.margemLimite, 2)}×) — ${r.margemLimite >= 1 ? 'segura' : 'patina'}`],
      ['Sobra no limite', `${num(r.fracaoNoLimite * 100, 0)} % da força nova (não depende do atrito nem dos raios)`],
      ['Pilha de discos mais fina', `${num(r.perdaPilha * 1000, 2)} mm; mola mais curta: ${num(r.perdaMola * 1000, 1)} mm`],
      ['Para segurar no limite, a nova precisa de', `margem ≥ ${num(r.margemNovaNecessaria, 2)}×`],
      ['Da força perdida (outra pergunta)', `${num((r.perdaPilha / (r.perdaPilha + r.perdaMola)) * 100, 0)} % vêm dos discos mais finos e ${num((r.perdaMola / (r.perdaPilha + r.perdaMola)) * 100, 0)} % da mola mais curta`],
    ]);
  }
  desenhar();
}

export function montarE014(alvo: HTMLElement) {
  cabecalho(alvo, 'E014', 'Motor pelo ciclo: a física prevê os 24 CV publicados?', [
    'Só com diâmetro, curso, taxa 11:1 e números de livro, quantos cavalos sai?',
    'Em que rotação o modelo põe o torque máximo, e por que difere dos 8000 rpm publicados?',
    'Que perda pesa mais: o atrito, o enchimento ou o rendimento do ciclo?',
  ]);
  const { visual, lado, dl, graficos } = layout(alvo);
  selo(visual, 'Validação (regra escrita antes): passa pela faixa RSS, mas fraca. A faixa é larga (±33 %), a base fica ~19 % abaixo e, no Monte Carlo, os 24 CV ficam acima do percentil 95.', 'peq');
  const p = painel(lado, [
    doFato('motor.fator_ciclo_real', 'Rendimento real ÷ ciclo Otto ideal', 0.01, (v) => num(v, 2)),
    doFato('motor.ev_max', 'Eficiência volumétrica máxima', 0.01, (v) => num(v, 2)),
    doFato('motor.vp_ev_max', 'Velocidade do pistão no pico de enchimento', 0.1, (v) => `${num(v, 1)} m/s`),
    doFato('motor.fator_atrito', 'Fator sobre o atrito de Heywood', 0.01, (v) => num(v, 2)),
  ], desenhar);
  const gT = caixa(graficos), gP = caixa(graficos);
  tabelaFatos(alvo, 'E014');

  function desenhar() {
    const e = entradaCiclo(p.subst());
    const c = CI.curva(e, 2000, 12000, 200);
    const r = CI.resumo(e);
    grafico(gT, {
      titulo: 'Torque pelo ciclo × publicado', eixoX: { rotulo: 'rotação (rpm)', min: 2000, max: 12000 }, eixoY: { rotulo: 'N·m', min: 0 },
      series: [{ nome: 'modelo do ciclo', cor: 'var(--tinta)', pontos: c.rpm.map((x, i) => [x, c.torque[i]]) }],
      pontos: [{ x: 8000, y: valor('motor.torque_max'), cor: 'var(--ok)', rotulo: '18,6 N·m (ficha BR)' }],
    });
    grafico(gP, {
      titulo: 'Potência pelo ciclo × publicada', eixoX: { rotulo: 'rotação (rpm)', min: 2000, max: 12000 }, eixoY: { rotulo: 'CV', min: 0 },
      series: [{ nome: 'modelo do ciclo', cor: 'var(--tinta)', pontos: c.rpm.map((x, i) => [x, c.potencia[i] / 735.5]) }],
      pontos: [{ x: 9750, y: valor('motor.potencia_max') / 735.5, cor: 'var(--ok)', rotulo: '24 CV (ficha BR)' }],
    });
    leituras(dl, [
      ['Potência máxima', `${num(r.potenciaMax / 735.5, 1)} CV a ${num(r.rpmPotencia, 0)} rpm (publicado: 24 CV a 9750 rpm)`],
      ['Torque máximo', `${num(r.torqueMax, 1)} N·m a ${num(r.rpmTorque, 0)} rpm (publicado: 18,6 N·m a 8000 rpm)`],
      ['Rendimento indicado', `${num(r.rendimentoIndicado * 100, 1)} %`],
      ['Pressão média efetiva no torque máximo', `${num(r.bmepTorqueMax / 1e5, 1)} bar`],
    ]);
  }
  desenhar();
}

export function montarE015(alvo: HTMLElement) {
  cabecalho(alvo, 'E015', 'Corrente: a folga do manual basta ao comprimir a suspensão?', [
    'Ao comprimir a suspensão, a corrente fica mais folgada ou mais esticada?',
    'Os 15 mm medidos no cavalete bastam para a corrente nunca esticar?',
    'Onde o pinhão teria de ficar para a folga quase não mudar?',
  ]);
  const { visual, lado, dl, graficos } = layout(alvo);
  selo(visual, 'Só verificação. Com o pinhão e o pivô estimados pelas fotos do giro (01/01/2027), falta 1,4 mm de corrente no ponto mais apertado, dentro da faixa do lugar (de −6,9 a +0,8 mm); com os lugares de antes faltavam 16 mm. A conta é a mesma.', 'peq');
  const p = painel(lado, [
    doFato('trans.angulo_balanca', 'Altura do pinhão (ângulo eixo → pinhão)', 0.005, (v) => `${num((v * 180) / Math.PI, 1)}°`, [0, 0.2]),
    doFato('corrente.folga_manual', 'Folga medida no cavalete', 0.001, (v) => `${num(v * 1000, 0)} mm`),
    doFato('balanca.angulo_pivo', 'Altura do pivô (ângulo eixo → pivô)', 0.005, (v) => `${num((v * 180) / Math.PI, 1)}°`),
  ], desenhar);
  const g = caixa(graficos);
  tabelaFatos(alvo, 'E015');

  function desenhar() {
    const e = entradaCorrente(p.subst());
    const c = CO.aoLongo(e, 60);
    const r = CO.resumo(e);
    grafico(g, {
      titulo: 'Sobra de corrente ao longo do curso (abaixo de zero: teria de esticar)', eixoX: { rotulo: 'curso da roda desde o cavalete (mm)' }, eixoY: { rotulo: 'mm de corrente' },
      series: [
        { nome: 'sobra', cor: 'var(--tinta)', pontos: c.curso.map((x, i) => [x * 1000, c.excesso[i] * 1000]) },
        { nome: '', cor: 'var(--suave)', tracejado: true, largura: 1, pontos: [[0, 0], [c.curso[c.curso.length - 1] * 1000, 0]] },
      ],
    });
    leituras(dl, [
      ['Sobra no cavalete', `${num(r.excessoInicial * 1000, 2)} mm de corrente (para ${num(e.folga * 1000, 0)} mm de folga no meio do trecho)`],
      ['No ponto mais apertado', `${num(r.excessoMin * 1000, 1)} mm, a ${num(r.cursoNoAperto * 1000, 0)} mm de curso — ${r.estica ? 'teria de esticar' : 'ainda folgada'}`],
      ['Pinhão × pivô', `pinhão a ${num(Math.hypot(e.O[0] - e.P[0], e.O[1] - e.P[1]) * 100, 1)} cm do pivô`],
      ['Corrente no limite do manual (outra pergunta)', (() => { const k = CO.recuoEsticador(e); return `+${num(k.alongamento * 100, 1)} % (${num(e.L20 * 1000, 1)} → ${num(e.L20lim * 1000, 1)} mm em 20 elos): ${num(k.comprimentoExtra * 1000, 0)} mm a mais; o esticador recua o eixo ${num(k.recuo * 1000, 1)} mm`; })()],
    ]);
  }
  desenhar();
}
