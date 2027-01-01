// Lubrificação no molde das páginas de sistema (P63.7): quem gira a bomba, os rotores, a tela, o filtro de papel, a válvula de alívio, o caminho até o cabeçote e a pressão.
// A disposição, a câmera, os modos e o laço de quadro são do molde (./sistema/pagina.ts); peças, contas e textos vêm de ./oleo.
// Quem manda são a rotação do motor e o calor do óleo. Na tela tudo anda 100 vezes mais devagar.
import { h, num } from './comum';
import { apoioOleo, grafico, LEG } from './oleo/apoio';
import { cenaOleo } from './oleo/cena';
import { ALTO, CICLO_VAO, estado as estadoBomba, frase, GIRO_MAX, GIRO_MIN, instante, leituras, LENTA, LENTA_RPM, S, seguePistao, SOBE, T_FRIO, T_QUENTE, T_USO, valorDaPeca, vaoMarcado } from './oleo/conta';
import { DEFINICAO, PASSOS, type VerO } from './oleo/definicao';
import type { Lista } from './oleo/nomes';
import { visores } from './oleo/visor';
import { linha, slider } from './sistema/controles';
import { pagina, trilho, type Agora, type Quadro, type QuadroDaVista } from './sistema/pagina';

/** O que a página guarda além do que é do molde. */
const doOleo = () => ({ relogio: 0, rpm: LENTA_RPM, T: T_USO, alvoRpm: LENTA_RPM, alvoT: T_USO, voltas: 0.05, recuo: 0, ate: 1e6, volta: 0 });

export function montarF5Lubrifica(el: HTMLElement, arg = '') {
  const pg = pagina<VerO, 'tudo', ReturnType<typeof doOleo>>(el, DEFINICAO, { inicio: { modo: 'entender', passo: /^(dentro|passeio)/i.test(arg) ? 1 : 0 }, palco: { chao: 0, perto: 0.012, longe: 16, pisoFundo: false, sombraMeia: 0.6, sombraCentro: [0, 0.4, -0.7] }, estado: doOleo() }), { est, estado, livreDoPasso, poe } = pg;
  const cena = cenaOleo(est), passo = () => PASSOS[estado.passo], historia = () => (livreDoPasso() ? '' : passo().historia); cena.criarNomes((t) => pg.nome(t), (id) => pg.selecionar(id));
  let de = { rpm: LENTA_RPM, T: T_USO, voltas: 0.05 }, alvoVoltas = 0.05;

  // ---------- Painel: Mexer ----------
  const cont = h('div', { class: 'comando3d' }); const nav = linha(); cont.append(nav);
  const poeRpm = slider('Rotação do motor', GIRO_MIN, GIRO_MAX, 100, LENTA_RPM, (x) => `${num(x, 0)} voltas por minuto`, (x) => { estado.alvoRpm = estado.rpm = x; }, cont);
  const poeT = slider('Temperatura do óleo', 20, 120, 1, T_USO, (x) => `${num(x, 0)} °C`, (x) => { estado.alvoT = estado.T = x; }, cont); pg.marcaNomes(cont);
  const fr = h('p', { class: 'sis-frase', style: 'order:0' }), graf = h('div', { class: 'cb-grafico' }), leit = h('dl', { class: 'leituras f5' }); pg.pMexer.append(cont, fr, graf, leit);
  const extra = h('div', { class: 'cb-grafico' }); extra.hidden = true; const vis = visores(); pg.palco.append(vis.el);

  // ---------- O instante ----------
  const chega = (x: number, alvo: number, v: number, dt: number) => x + Math.sign(alvo - x) * Math.min(Math.abs(alvo - x), v * dt);
  const desmonta = () => estado.modo === 'desmontar' && !!estado.proc && estado.sepAlvo === 0 && !estado.corte;
  const gira = () => !desmonta() && estado.tocando;
  function andar({ dt, indo, k }: Quadro): Agora {
    const lv = livreDoPasso(), p = passo(), pronta = cena.pronta() && !indo, aberta = estado.sepAlvo > 0 || estado.sep > 0.01;
    if (lv) { if (estado.tocando) { estado.rpm = chega(estado.rpm, estado.alvoRpm, 2500, dt); estado.T = chega(estado.T, estado.alvoT, 40, dt); poeRpm(estado.rpm); poeT(estado.T); } estado.ate = 1e6; }
    else {
      if (estado.tocando && pronta) estado.relogio += dt; const i = instante(p.historia, estado.relogio, estado.eSe);
      estado.rpm = indo ? de.rpm + (i.rpm - de.rpm) * k : i.rpm; estado.T = indo ? de.T + (i.T - de.T) * k : i.T; estado.ate = i.ate; poeRpm(estado.rpm); poeT(estado.T);
    }
    const e = estadoBomba(estado.rpm, estado.T), antes = estado.recuo; estado.recuo = seguePistao(antes, e.recuo, pg.estado.quente ? 1 : dt);
    // O canal de volta acende, do furo até a entrada, depois que o pistão o destapou.
    estado.volta = estado.recuo > 0.35 ? Math.min(1, estado.volta + dt / 1.6) : 0;
    if (indo && historia() === 'vaos') estado.voltas = de.voltas + (alvoVoltas - de.voltas) * k;
    else if (!aberta && !indo && (lv ? gira() : instante(p.historia, estado.relogio).gira && estado.tocando)) estado.voltas += (estado.rpm / 60 / LENTA) * dt;
    if (lv) return { a: estado.vista, b: estado.vista, u: 0 };
    const c = trilho(p.cam, indo ? 0 : Math.min(1, estado.relogio / (p.dura ?? 9))); return { ...c, quieta: c.u === 0 || c.a === c.b };
  }

  // ---------- Desenho ----------
  const LISTA: Record<string, Lista> = { engrenagens: 'engrenagens', vaos: 'bomba', ordem: 'linha', filtro: 'filtro', valvula: 'valvula', caminho: 'motor', calor: '' as Lista }, LIVRE: Record<VerO, Lista> = { tudo: 'motor', engrenagens: 'engrenagens', bomba: 'bomba', valvula: 'valvula', linha: 'linha', filtro: 'filtro' };
  const olhar = (): VerO => (livreDoPasso() ? (estado.corte ? (estado.corte as VerO) : estado.ver) : passo().ver!);
  function pintar({ dt, indo, vista }: QuadroDaVista) {
    const lv = livreDoPasso(), o = olhar(), h_ = historia(), noProc = desmonta();
    const lista: Lista | '' = indo || vista === 'lado' ? '' : lv ? (noProc ? 'desmonta' : LIVRE[o]) : LISTA[h_];
    cena.pintar({
      dt, quente: estado.quente, olhar: noProc ? 'tudo' : o, abre: estado.sepAlvo, mover: noProc ? estado.mover : {}, selecionada: estado.selecionada, lista, voltas: estado.voltas, recuo: estado.recuo, ate: indo ? (h_ === 'ordem' ? -10 : h_ === 'caminho' ? S.sai : 1e6) : estado.ate, anda: gira() && !indo,
      marcado: o === 'bomba' && (lv || h_ === 'vaos'), sujeira: o === 'filtro' && !indo ? 1 : -1, marcas: o === 'engrenagens' && vista !== 'lado', setas: !indo, alivio: Math.min(1, estadoBomba(estado.rpm, estado.T).modelo / 15e5), volta: estado.volta,
    });
  }
  function porCima() {
    const o = olhar(), junto = estado.sepAlvo === 0 && estado.sep < 0.02 && !desmonta(), e = estadoBomba(estado.rpm, estado.T), h_ = historia();
    vis.por({ p: junto && (o === 'valvula' || h_ === 'calor' || (livreDoPasso() && o === 'tudo')) ? e.p : null, T: junto && (o === 'valvula' || h_ === 'calor' || (livreDoPasso() && o === 'tudo')) ? estado.T : null, vao: junto && o === 'bomba' ? vaoMarcado(estado.voltas).ml : null });
    vis.lugar(pg.estreita(), pg.medidas().peTopo); vis.el.classList.toggle('grande', h_ === 'calor');   // no passo do calor, quem responde é o ponteiro
    pg.margem.quadros = vis.el.hidden ? [] : [{ x: vis.el.offsetLeft, y: vis.el.offsetTop, w: vis.el.offsetWidth, h: vis.el.offsetHeight }];   // os nomes desviam do manômetro (P124)
  }

  // ---------- Textos que mudam com o instante ----------
  const tela = () => ({ rpm: estado.rpm, T: estado.T }), respondeu = () => !pg.pEnt.querySelector('[data-r]');
  function legenda(o: VerO) {
    if (o === 'engrenagens') return LEG.tinta + LEG.giro; if (o === 'bomba') return LEG.sujo + LEG.puxa + LEG.empurra; if (o === 'valvula') return LEG.sujo + LEG.puxa + LEG.empurra + LEG.forca + LEG.mola;
    return LEG.sujo + LEG.limpo;
  }
  function escrever() {
    const o = olhar(), junto = estado.sepAlvo === 0, x = tela();
    pg.porPe(desmonta() ? 'Desmontando, com o motor parado' : junto ? `Motor a <b>${num(Math.round(x.rpm / 100) * 100, 0)}</b> voltas/min · óleo a <b>${num(x.T, 0)}</b> °C` : 'Separado, com o motor parado', `${(100 * (x.rpm - GIRO_MIN)) / (GIRO_MAX - GIRO_MIN)}%`, desmonta() || !junto ? '' : legenda(o));
    pg.porTempo((x.rpm - GIRO_MIN) / (GIRO_MAX - GIRO_MIN), `${num(Math.round(x.rpm / 100) * 100, 0)} voltas/min`); pg.frase.hidden = true;
    if (estado.modo === 'mexer') { poe(fr, frase(x)); poe(graf, grafico(x.rpm, x.T)); poe(leit, pg.emLista(leituras(x))); }
    if (pg.numeros.open) poe(pg.leit, pg.emLista(leituras(x)));
    extra.hidden = livreDoPasso() || estado.ficha || !respondeu() || historia() !== 'calor'; if (!extra.hidden) poe(extra, grafico(x.rpm, x.T));   // antes da resposta, o gráfico a daria
  }

  // ---------- Controles ----------
  /** Põe a rotação e o calor: dentro de um passo, sai dele. */
  const para = (rpm: number, T: number) => { if (!livreDoPasso()) pg.porModo('mexer'); estado.alvoRpm = rpm; estado.alvoT = T; pg.tocarOuNao(true); };
  pg.comecar({
    pecas: () => [], pronta: cena.pronta, acerta: cena.acerta, andar, pintar, porCima, escrever, nomes: () => cena.nomes(pg.projeta, pg.estreita()), peca: () => ({ visivel: false }), valor: (id) => valorDaPeca(id, tela()),
    marcos: () => (estado.sepAlvo > 0 || estado.modo === 'entender' ? [] : [['Marcha lenta', () => para(LENTA_RPM, T_USO)], ['Estrada', () => para(6000, T_USO)], ['Frio e acelerado', () => para(ALTO, T_FRIO)], ['Muito quente', () => para(LENTA_RPM, T_QUENTE)]]),
    arrastar: (x) => { const r = GIRO_MIN + x * (GIRO_MAX - GIRO_MIN); if (!livreDoPasso()) pg.porModo('mexer'); estado.rpm = estado.alvoRpm = r; poeRpm(r); },
    guardar: () => { de = { rpm: estado.rpm, T: estado.T, voltas: estado.voltas }; },
    entrar: (i) => {
      Object.assign(estado, { relogio: 0, volta: 0 }); const h_ = PASSOS[i].historia;
      // No passo dos vãos, o vão acompanhado começa no menor tamanho: o giro desliza até lá junto com a câmera.
      alvoVoltas = Math.ceil(estado.voltas / CICLO_VAO) * CICLO_VAO; if (h_ === 'vaos' && estado.quente) estado.voltas = alvoVoltas; de.voltas = estado.voltas; if (h_ === 'engrenagens') cena.alinhar(estado.voltas);
    },
    responder: () => { const h_ = historia(); estado.relogio = h_ === 'valvula' ? SOBE.de - 0.4 : h_ === 'calor' ? 0 : h_ === 'ordem' || h_ === 'caminho' || h_ === 'filtro' ? 0 : estado.relogio; estado.volta = 0; pg.tocarOuNao(true); },
    aoESe: () => { estado.relogio = 0; }, soltar: () => { estado.alvoRpm = estado.rpm; estado.alvoT = estado.T; },
    aoEscolher: ({ ver }) => { if (ver === 'valvula' || ver === 'engrenagens') cena.alinhar(estado.voltas); if (ver === 'valvula') { estado.alvoRpm = ALTO; estado.alvoT = T_FRIO; } pg.tocarOuNao(true); },
    aoModo: () => { pg.tocarOuNao(true); }, aoArrumar: () => {},
  }, apoioOleo()); pg.pEnt.append(extra);
  if (import.meta.env.DEV) Object.assign((window as unknown as Record<string, object>).__sistema, { t: () => estado.relogio, i: () => ({ rpm: estado.rpm, T: estado.T, voltas: estado.voltas, recuo: estado.recuo }) });
}
