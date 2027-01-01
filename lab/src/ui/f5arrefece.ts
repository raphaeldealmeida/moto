// Arrefecimento no molde das páginas de sistema (P63.6): a volta do líquido, a bomba, o termostato, o radiador, a ventoinha e a tampa de pressão.
// A disposição, a câmera, os modos e o laço de quadro são do molde (./sistema/pagina.ts); peças, contas e textos vêm de ./arref.
// Quem manda é a temperatura do líquido. A bomba e o virabrequim giram com o motor, sempre.
import { h, num } from './comum';
import { ABRE, AR_AMENO, AR_QUENTE, K0, LIGA, parteRadiador, PLENO, ventoinha } from '../pecas/arref-viva';
import { apoioArref, grafico, LEG } from './arref/apoio';
import { cenaArref } from './arref/cena';
import { cartoes, CLARAO, frase, GIRO_TELA, instante, leituras, naReserva, QUENTE, simulacao, sinal, T_FRIO, T_MAX, T_MIN, tempoDe, valorDaPeca, type Agora as Tela, type Dia, type Instante } from './arref/conta';
import { DEFINICAO, PASSOS, type VerA } from './arref/definicao';
import type { Lista } from './arref/nomes';
import { corT } from './arref/pecas';
import { termometro } from './arref/visor';
import { linha, marca, slider } from './sistema/controles';
import { pagina, trilho, type Agora, type Quadro, type QuadroDaVista } from './sistema/pagina';

/** O que a página guarda além do que é do molde. `mao`: temperatura que a pessoa escolheu, com o motor girando. */
const doLiquido = () => ({ relogio: 0, T: 30, alvo: T_FRIO, mao: null as number | null, segura: false, dia: '' as Dia | '', tempo: 0, calor: 1, ligada: false, aMao: false, liquido: true });
/** Quanto a roda gira por segundo na tela (rad), só para se ver que a moto anda. */
const RODA_TELA = 1.6;

export function montarF5Arrefece(el: HTMLElement, arg = '') {
  const pg = pagina<VerA, 'tudo', ReturnType<typeof doLiquido>>(el, DEFINICAO, { inicio: { modo: 'entender', passo: /^(dentro|passeio)/i.test(arg) ? 1 : 0 }, palco: { chao: 0, perto: 0.012, longe: 16, pisoFundo: false, sombraMeia: 0.6, sombraCentro: [0, 0.4, -0.7] }, estado: doLiquido() }), { est, estado, livreDoPasso, poe } = pg;
  const cena = cenaArref(est), passo = () => PASSOS[estado.passo], historia = () => (livreDoPasso() ? '' : passo().historia); cena.criarNomes((t) => pg.nome(t), (id) => pg.selecionar(id));
  let giro = 0, giroRoda = 0, de = 30, agora: Instante = instante('volta', 0), nivel = 0, sobra = 0;

  // ---------- Painel: Mexer ----------
  const cont = h('div', { class: 'comando3d' }), nav = linha(); cont.append(nav);
  const selDia = pg.seletor('Moto parada em', [['', 'eu escolho a temperatura'], ['quente', `dia muito quente, ${AR_QUENTE} °C`], ['ameno', `dia ameno, ${num(AR_AMENO, 0)} °C`]], (v) => porDia(v as Dia | ''), nav);
  const doDia = h('div'), poeTempo = slider('Tempo parado em marcha lenta, desde o motor frio', 0, 60, 0.05, 0, (x) => `${num(x, 1)} min`, (x) => { estado.tempo = x * 60; pg.tocarOuNao(false); estado.segura = true; }, doDia);
  slider('Calor da marcha lenta', 0.5, 2, 0.05, 1, (x) => `${num(x, 2)} vez${x >= 2 ? 'es' : ''} o da E017`, (x) => { estado.calor = x; }, doDia); cont.append(doDia);
  const poeMao = marca('Ligar a ventoinha à mão (só para ver; a conta não muda)', false, (x) => { estado.aMao = x; }, cont); marca('Ver o líquido (mangueiras transparentes)', true, (x) => { estado.liquido = x; }, cont); pg.marcaNomes(cont);
  const fr = h('p', { class: 'sis-frase', style: 'order:0' }), cart = h('dl', { class: 'leituras f5' }), graf = h('div', { class: 'cb-grafico' }), leit = h('dl', { class: 'leituras f5' }); pg.pMexer.append(cont, fr, cart, graf, leit);
  const extra = h('div', { class: 'cb-grafico' }); extra.hidden = true; const termo = termometro(); pg.palco.append(termo.el);

  // ---------- A temperatura anda ----------
  function porDia(d: Dia | '') { estado.dia = d; estado.mao = null; selDia.value = d; if (d) { const s = simulacao(d, estado.calor).serie, i = s.ventoinha.indexOf(1); estado.tempo = i > 0 ? s.t[i] - 100 : 0; pg.deslizar(); pg.fechar3d(); pg.escolherVer('radiador'); estado.vista = 'radiador'; estado.camSolta = false; } else estado.alvo = estado.T; pg.tocarOuNao(true); pg.arrumar(); }
  const chega = (alvo: number, dt: number) => { const d = alvo - estado.T, p = dt * (estado.T > ABRE - 2 && estado.T < QUENTE ? 2.5 : 14); estado.T = Math.abs(d) <= p ? alvo : estado.T + Math.sign(d) * p; };
  /** Seguindo um procedimento do manual: o motor está parado. */
  const desmonta = () => estado.modo === 'desmontar' && !!estado.proc && estado.sepAlvo === 0 && !estado.corte;
  /** O motor gira: tocando, ou com a pessoa segurando a temperatura. */
  const gira = () => !desmonta() && (estado.tocando || estado.segura);
  function andar({ dt, indo, k }: Quadro): Agora {
    const lv = livreDoPasso(), p = passo(), pronta = cena.pronta() && !indo, abre = estado.sepAlvo > 0 || estado.sep > 0.01; if (estado.tocando) { estado.segura = false; if (!lv) estado.mao = null; }
    if (lv) {
      if (estado.dia) {
        const s = simulacao(estado.dia, estado.calor).serie; if (estado.tocando) { estado.tempo += dt * (estado.ligada ? 6 : 60); if (estado.tempo > 3600) estado.tempo = 0; poeTempo(estado.tempo / 60); }
        const x = Math.min(s.t.length - 1.001, estado.tempo / 5), i = Math.floor(x); estado.T = estado.alvo = s.T[i] + (s.T[i + 1] - s.T[i]) * (x - i) - K0; estado.ligada = s.ventoinha[Math.round(x)] === 1;
      } else { if (gira()) chega(estado.alvo, dt); estado.ligada = ventoinha(estado.T, estado.ligada); }
      agora = { T: estado.T, ligada: estado.ligada, volta: null, frente: 1, aceso: 1, tempo: estado.dia ? estado.tempo : null, vel: 0 };
    } else {
      if (estado.tocando && pronta) estado.relogio += dt; agora = instante(p.historia, estado.relogio, estado.eSe);
      if (estado.mao !== null) agora = { ...agora, T: estado.mao, ligada: ventoinha(estado.mao, estado.ligada), volta: null, frente: 1, aceso: 1, tempo: null, vel: historia() === 'vento' ? 1 : 0 };
      if (indo) agora = { ...agora, T: de + (agora.T - de) * k }; estado.T = agora.T; estado.ligada = !!agora.ligada;
    }
    const n = naReserva(agora.T), d = n - nivel; if (dt) { sobra = Math.abs(d) < 1e-4 ? 0 : Math.sign(d); nivel = n; }
    if (gira() && !indo && !abre) { giro += GIRO_TELA * dt; giroRoda += RODA_TELA * agora.vel * dt; }
    if (lv) return { a: estado.vista, b: estado.vista, u: 0 };
    const c = trilho(p.cam, indo ? 0 : Math.min(1, estado.relogio / (p.dura ?? 9))); return { ...c, quieta: c.u === 0 || c.a === c.b };
  }

  // ---------- Desenho ----------
  const LISTA: Record<string, Lista> = { volta: 'volta', bomba: 'bomba', frio: 'frio', fechada: 'termostato', cera: 'cera', vento: 'vento', ventoinha: 'vento', tampa: 'tampa' }, LIVRE: Record<VerA, Lista> = { tudo: 'conjunto', circuito: 'conjunto', bomba: 'bomba', termostato: 'termostato', radiador: 'radiador', tampa: 'tampa' };
  const olhar = (): VerA => (livreDoPasso() ? (estado.corte ? (estado.corte as VerA) : estado.ver) : passo().ver!), ligada = () => estado.ligada || (livreDoPasso() && estado.aMao);
  function pintar({ dt, indo, vista }: QuadroDaVista) {
    const lv = livreDoPasso(), o = olhar(), hist = historia(), perto = vista === 'radiador', noProc = desmonta(), farol = hist === 'ventoinha' ? sinal(estado.relogio, estado.eSe || estado.mao !== null) : null;
    let lista: Lista | '' = indo || ['lado', 'moto'].includes(vista) ? '' : lv ? (noProc ? 'desmonta' : vista === 'frente' ? 'frente' : LIVRE[o]) : LISTA[hist];
    cena.pintar({
      dt, quente: estado.quente, T: agora.T, ligada: ligada(), andando: hist === 'vento' || hist === 'ventoinha' ? agora.vel > 0.12 : null, sinal: farol?.cor ?? '', falta: (farol?.falta ?? 0) * RODA_TELA, nivel, olhar: o, corte: o === 'termostato' ? 'termostato' : o === 'bomba' ? 'bomba' : '', abre: estado.sepAlvo, mover: noProc ? estado.mover : {}, selecionada: estado.selecionada, lista, liquido: estado.liquido && !noProc,
      giro, giroRoda, anda: gira() && !indo, volta: agora.volta, frente: agora.frente, aceso: agora.aceso, ar: !indo && o === 'radiador' && (hist === 'vento' || (hist === 'ventoinha' && agora.vel > 0.12) || ligada()), sobra, estrada: hist === 'vento' || hist === 'ventoinha', sentido: !indo, segura: !indo && (lv || hist === 'fechada'), empurra: !indo && (lv || hist === 'cera'), perto, passeio: !lv,
    });
  }
  function porCima() {
    const { peTopo } = pg.medidas(); termo.por(desmonta() || estado.sepAlvo > 0 || estado.sep > 0.02 ? null : agora.T, `#${corT(agora.T).getHexString()}`); termo.marca(olhar() === 'radiador' && historia() !== 'vento', ligada(), livreDoPasso() || respondeu()); termo.lugar(pg.estreita(), peTopo);
    pg.margem.quadros = termo.el.hidden ? [] : [{ x: termo.el.offsetLeft, y: termo.el.offsetTop, w: termo.el.offsetWidth, h: termo.el.offsetHeight }];   // os nomes desviam do termômetro (P124)
  }

  // ---------- Textos que mudam com o instante ----------
  const tela = (): Tela => ({ T: agora.T, ligada: ligada(), naConta: estado.ligada, dia: (estado.dia || (historia() === 'ventoinha' ? 'quente' : 'ameno')) as Dia, calor: livreDoPasso() && estado.dia ? estado.calor : 1, tempo: agora.tempo });
  const respondeu = () => !pg.pEnt.querySelector('[data-r]');
  const graficoDe = (x: Tela, sem: boolean) => grafico({ ameno: simulacao('ameno', x.calor).serie, quente: simulacao('quente', x.calor).serie }, String(x.calor), x.tempo === null ? null : { tempo: x.tempo, T: x.T }, sem);
  /** O nome de cada seta de ar entrega a resposta dos passos 6 e 7: antes dela, a legenda diz só o que se vê. */
  const doAr = () => (livreDoPasso() ? (ligada() ? LEG.puxado : '') : historia() === 'vento' ? (respondeu() ? LEG.vento : LEG.ar) : LEG.vento + (respondeu() ? LEG.puxado : LEG.movido));
  function escrever() {
    const o = olhar(), junto = estado.sepAlvo === 0, x = tela(), a = parteRadiador(x.T), cinza = a === 0 || a === 1;
    const legenda = desmonta() ? '' : !junto ? LEG.mola : o === 'bomba' ? LEG.quente + LEG.morno + LEG.frio + LEG.giro : o === 'termostato' ? LEG.quente + LEG.morno + LEG.frio + (cinza ? LEG.parado : '') + LEG.cera + LEG.mola : o === 'tampa' ? LEG.quente + LEG.morno + LEG.frio + (cinza ? LEG.parado : '') : LEG.quente + LEG.morno + LEG.frio + (cinza && !(o === 'radiador' && !livreDoPasso()) ? LEG.parado : '') + (o === 'radiador' ? doAr() : '') + (o === 'radiador' && x.ligada ? LEG.giro : '') + (!livreDoPasso() && o === 'radiador' ? LEG.tinta : '');
    pg.porPe(desmonta() ? 'Desmontando, com o motor parado' : junto ? `Líquido a <b>${num(x.T, 0)}</b> °C${x.tempo !== null ? ` · parada há <b>${num(x.tempo / 60, 0)}</b> min` : ''}` : 'Separado, com o motor parado', `${(100 * (x.T - T_MIN)) / (T_MAX - T_MIN)}%`, legenda);
    pg.porTempo((x.T - T_MIN) / (T_MAX - T_MIN), `${num(x.T, 0)} °C`); pg.frase.hidden = true;
    if (estado.modo === 'mexer') { poe(fr, frase(x)); poe(cart, pg.emLista(cartoes(x))); poe(graf, graficoDe(x, false)); poe(leit, pg.emLista(leituras(x))); doDia.hidden = !estado.dia; }
    if (pg.numeros.open) poe(pg.leit, pg.emLista(leituras(x)));
    extra.hidden = livreDoPasso() || estado.ficha || !respondeu() || historia() !== 'ventoinha'; if (!extra.hidden) poe(extra, graficoDe(x, estado.eSe));   // antes da resposta, o gráfico a daria
  }

  // ---------- Controles ----------
  /** Leva a temperatura até `T`: no passo, ao instante em que ela vale isso; fora dele, esquentando ou esfriando. */
  const para = (T: number) => { if (livreDoPasso()) { if (estado.dia) porDia(''); estado.alvo = T; pg.tocarOuNao(true); return; } segurar(T); pg.tocarOuNao(false); };
  function segurar(T: number) { estado.segura = true; if (livreDoPasso()) { if (estado.dia) { estado.dia = ''; selDia.value = ''; pg.arrumar(); } estado.T = estado.alvo = T; return; } estado.mao = T; if (['cera', 'tampa', 'ventoinha'].includes(historia())) estado.relogio = tempoDe(passo().historia, T); }
  pg.comecar({
    pecas: () => [], pronta: cena.pronta, acerta: cena.acerta, andar, pintar, porCima, escrever, nomes: () => cena.nomes(pg.projeta, pg.estreita()), peca: () => ({ visivel: false }), valor: (id) => valorDaPeca(id, tela()),
    marcos: () => (estado.sepAlvo > 0 ? [] : [['Frio', () => para(T_FRIO)], ['Abrindo', () => para((ABRE + PLENO) / 2)], ['Quente', () => para(QUENTE)], ['Quente demais', () => para(LIGA + 1)]]),
    arrastar: (x) => segurar(T_MIN + x * (T_MAX - T_MIN)), guardar: () => { de = agora.T; },
    entrar: () => { giroRoda = 0; Object.assign(estado, { relogio: 0, mao: null, segura: false, dia: '', aMao: false }); selDia.value = ''; poeMao(false); },
    responder: () => { estado.relogio = historia() === 'volta' ? CLARAO.volta![0] : 0; estado.mao = null; pg.tocarOuNao(true); },
    aoESe: () => { estado.relogio = 0; estado.mao = null; }, soltar: () => { estado.mao = null; estado.alvo = estado.T; },
    aoEscolher: ({ ver, corte }) => { if (estado.dia && ver && ver !== 'radiador') { estado.dia = ''; selDia.value = ''; estado.alvo = estado.T; } if (ver === 'termostato' || corte === 'termostato') { estado.alvo = QUENTE; if (estado.T > 80) estado.T = 80; } pg.tocarOuNao(true); },
    aoModo: (m) => { if (m === 'mexer' && !estado.dia) estado.alvo = QUENTE; pg.tocarOuNao(true); }, aoArrumar: () => {},
  }, apoioArref()); pg.pEnt.append(extra);
  if (import.meta.env.DEV) Object.assign((window as unknown as Record<string, object>).__sistema, { t: () => estado.relogio, T: () => agora.T, i: () => agora });
}
