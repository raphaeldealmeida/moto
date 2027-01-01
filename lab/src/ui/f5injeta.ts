// Injeção no molde das páginas de sistema (P63.8): onde o ar e a gasolina se encontram, a sobra que volta ao tanque, a agulha, o cabo do acelerador, a central e o ciclo.
// A disposição, a câmera, os modos e o laço de quadro são do molde (./sistema/pagina.ts); peças, contas e textos vêm de ./inj.
// Quem manda são a velocidade (em 6ª) e o momento do ciclo. Na tela o motor anda 100 vezes mais devagar.
import * as THREE from 'three';
import { inicioJato, KMH_MAX, KMH_MIN, movimento, noInjetor, tempoDoCiclo, VALVULAS } from '../pecas/inj-viva';
import { h, num } from './comum';
import { apoioInj, borboletas, grafico, LEG } from './inj/apoio';
import { cenaInjecao } from './inj/cena';
import { ANTES_DO_JATO, consumo, DURA, frase, fraseConsumo, instante, kmhDe, LENTA, LENTAS, leituras, leiturasConsumo, PARADA, regimeDe, TANQUE_L, valorDaPeca, volta, type Historia, type Instante } from './inj/conta';
import { DEFINICAO, PASSOS, type VerI } from './inj/definicao';
import type { Lista, NomeI } from './inj/nomes';
import { doGlb } from './inj/pecas';
import { visores } from './inj/visor';
import { lenteDaBorboleta } from './inj/lente';
import { linha, slider } from './sistema/controles';
import { pagina, trilho, type Agora, type Quadro, type QuadroDaVista } from './sistema/pagina';

/** O que a página guarda além do que é do molde. */
const daInj = () => ({ relogio: 0, corre: 0, kmh: PARADA as number, alvo: PARADA as number, fase: 40, lenta: LENTA as number, litros: TANQUE_L, marcha: 6, kmhConsumo: 80, i: instante('encontro', 0) });
type Sub = 'tudo' | 'injetor' | 'bomba' | 'caixa';

export function montarF5Injeta(el: HTMLElement, arg = '') {
  const pg = pagina<VerI, Sub, ReturnType<typeof daInj>>(el, DEFINICAO, { inicio: { modo: 'entender', passo: 0 }, palco: { chao: 0, perto: 0.012, longe: 16, pisoFundo: false, sombraMeia: 0.6, sombraCentro: [0, 0.6, -0.75] }, estado: daInj() }), { est, estado, livreDoPasso, poe } = pg;
  void arg;   // o endereço "dentro" chega ao primeiro passo, que já é por dentro
  const cena = cenaInjecao(est), passo = () => PASSOS[estado.passo], historia = (): Historia | '' => (livreDoPasso() ? '' : passo().historia); cena.criarNomes((t) => pg.nome(t), (id) => pg.selecionar(id));
  let de: Instante = estado.i;

  // ---------- Painel: Mexer ----------
  const cont = h('div', { class: 'comando3d' }); const nav = linha(); cont.append(nav);
  const poeKmh = slider('Velocidade mantida, em 6ª marcha', PARADA, KMH_MAX, 1, PARADA, (x) => (x < KMH_MIN ? 'motor ligado, parada, em marcha lenta' : `${num(x, 0)} km/h`), (x) => { estado.alvo = estado.kmh = x; }, cont);
  slider('Gasolina no tanque', 0, TANQUE_L, 0.5, TANQUE_L, (x) => `${num(x, 1)} L`, (x) => { estado.litros = x; }, cont);
  pg.seletor('Câmera lenta', LENTAS.map((v): [string, string] => [String(v), `${v} vezes mais devagar`]), (v) => { estado.lenta = Number(v); }, cont); pg.marcaNomes(cont);
  const fr = h('p', { class: 'sis-frase', style: 'order:0' }), leit = h('dl', { class: 'leituras f5' }), borb = h('div', { class: 'cb-grafico' }), graf = h('div', { class: 'cb-grafico' });
  const cons = h('details', { class: 'fatos inj-consumo' }) as HTMLDetailsElement, consCont = h('div', { class: 'comando3d' }), consFr = h('p', { class: 'nota' }), consLeit = h('dl', { class: 'leituras f5' }); cons.append(h('summary', {}, 'Consumo e autonomia, por marcha (conta da E019)'), consCont, consFr, consLeit);
  slider('Velocidade constante', 50, 130, 1, 80, (x) => `${num(x, 0)} km/h`, (x) => { estado.kmhConsumo = x; }, consCont);
  pg.seletor('Marcha (define a rotação)', [['6', '6ª'], ['5', '5ª'], ['4', '4ª']], (v) => { estado.marcha = Number(v); }, consCont);
  pg.pMexer.append(cont, fr, leit, borb, graf, cons);
  const vis = visores(); pg.palco.append(vis.el, vis.lente);

  // ---------- A lente: a borboleta num tubo cortado, vista de lado, ou o injetor de perto ----------
  const lentes = lenteDaBorboleta(est.cena), perto = new THREE.PerspectiveCamera(24, 1, 0.02, 3), m3 = (p: [number, number, number]) => new THREE.Vector3(...doGlb(p)).divideScalar(1000);
  const bico = m3(noInjetor(9, 3)); perto.up.copy(m3(noInjetor(40)).sub(m3(noInjetor(0))).normalize()); perto.position.copy(bico).add(m3(noInjetor(9 + 0.2 * 110, 3, 0)).sub(bico)).add(new THREE.Vector3(0.115, 0.016, 0)); perto.lookAt(bico); perto.updateMatrixWorld();
  const desenhar = est.desenhar, fundo = new THREE.Color();
  est.desenhar = () => {
    desenhar(); if (vis.lente.hidden) return;
    const r = est.renderer, b = r.domElement.getBoundingClientRect(), c = vis.lente.getBoundingClientRect(), x = c.left - b.left + 2, y = b.bottom - c.bottom + 2, w = c.width - 4, hh = c.height - 4; if (w < 8 || hh < 8) return;
    const inj = historia() === 'sobra';
    fundo.set(getComputedStyle(vis.lente).getPropertyValue('--papel').trim() || '#f7f4ec'); r.setScissorTest(true); r.setScissor(x, y, w, hh); r.setViewport(x, y, w, hh); r.setClearColor(fundo, 1);
    if (inj) { cena.naLente(true); r.render(est.cena, perto); cena.naLente(false); } else { lentes.por(estado.i.borboleta, estado.corre); r.render(lentes.cena, lentes.camera); }
    r.setClearColor(0x000000, 0); r.setScissorTest(false); r.setViewport(0, 0, b.width, b.height);
  };

  // ---------- O instante ----------
  const desmonta = () => estado.modo === 'desmontar' && !!estado.proc && estado.sepAlvo === 0 && !estado.corte;
  const parado = () => desmonta() || estado.sepAlvo > 0 || estado.sep > 0.01;
  function andar({ dt, indo, k }: Quadro): Agora {
    const lv = livreDoPasso(), p = passo(), pronta = cena.pronta() && !indo;
    if (!parado() && !indo && estado.tocando) estado.corre += dt;
    if (lv) {
      if (estado.tocando) { const d = estado.alvo - estado.kmh, s = dt * 30; estado.kmh = Math.abs(d) < s ? estado.alvo : estado.kmh + Math.sign(d) * s; poeKmh(Math.round(estado.kmh)); }
      const r = regimeDe(estado.kmh); if (estado.tocando && !parado() && !indo) estado.fase = volta(estado.fase + ((r.rpm * 6) / estado.lenta) * dt);
      const m = movimento(estado.fase, r);
      estado.i = { kmh: kmhDe(estado.kmh), fase: estado.fase, agulha: m.agulha, comando: m.agulha > 0.02, bobina: m.agulha > 0.02, borboleta: r.borboleta, punho: 0, enche: 1, regulador: 1, retorno: 1, sinais: 1, muda: 0, ordem: 1, gira: estado.tocando && !parado() };
      return { a: estado.vista, b: estado.vista, u: 0 };
    }
    if (estado.tocando && pronta) estado.relogio += dt;
    const alvo = instante(p.historia, estado.relogio, estado.eSe), x = { ...alvo };
    if (indo) { for (const c of ['kmh', 'agulha', 'borboleta', 'enche', 'regulador', 'retorno', 'sinais', 'muda', 'ordem'] as const) x[c] = de[c] + (alvo[c] - de[c]) * k; const d = volta(alvo.fase - de.fase + 360) - 360; x.fase = de.fase + d * k; x.punho = 0; }
    estado.i = x; estado.kmh = estado.alvo = x.kmh ? x.kmh : PARADA; estado.fase = volta(x.fase); poeKmh(Math.round(estado.kmh));
    const c = trilho(p.cam, indo ? 0 : Math.min(1, estado.relogio / (p.dura ?? 9))); return { ...c, quieta: c.u === 0 || c.a === c.b };
  }

  // ---------- Desenho ----------
  const LISTA: Record<Historia, Lista> = { encontro: 'tubo', sobra: 'sobra', agulha: 'injetor', punho: 'punho', central: 'central', ciclo: 'ciclo' };
  const LIVRE: Record<VerI, Lista> = { tudo: 'tudo', ar: 'ar', gasolina: 'tudo', comando: 'central', evap: 'evap', tubo: 'tubo', corpo: 'corpo', injetor: 'injetor', bomba: 'sobra', ciclo: 'ciclo' };
  const olhar = (): VerI => (livreDoPasso() ? (estado.corte ? (estado.corte as VerI) : estado.ver) : passo().ver!);
  function pintar({ dt, indo, vista }: QuadroDaVista) {
    const lv = livreDoPasso(), o = olhar(), h_ = historia(), x = estado.i, r = regimeDe(x.kmh), mov = movimento(volta(x.fase), r); mov.borboleta = x.borboleta; mov.agulha = x.agulha;
    const noProc = desmonta(), lista: Lista | '' = indo || vista === 'lado' ? '' : noProc ? 'desmonta' : h_ ? LISTA[h_] : LIVRE[o];
    cena.pintar({
      dt, quente: estado.quente, olhar: noProc ? 'tudo' : o, abre: estado.sepAlvo, foco: estado.foco, mover: noProc ? estado.mover : {}, selecionada: estado.selecionada, lista, regime: r, mov,
      fase: x.fase, entupido: h_ === 'agulha' && estado.eSe, agulha: x.agulha, comando: x.comando, bobina: x.bobina, jato: h_ === 'agulha' && estado.eSe ? 'nao' : h_ === 'punho' ? 'nao' : h_ === 'agulha' || h_ === 'sobra' || h_ === 'central' ? 'solto' : 'ciclo',
      ar: h_ === 'encontro' || h_ === 'ciclo' || (lv && (o === 'ciclo' || o === 'tubo')) ? 'ciclo' : 'continuo', enche: x.enche, regulador: x.regulador, retorno: x.retorno, sinais: x.sinais, muda: x.muda, ordem: x.ordem, semSobra: (h_ === 'encontro' || h_ === 'ciclo') && x.fase < inicioJato(r), zero: h_ === 'ciclo' ? inicioJato(r) - ANTES_DO_JATO : 0, punho: x.punho, gira: x.gira && estado.tocando && !indo,
      litros: h_ === 'sobra' ? Math.min(estado.litros, 4) : estado.litros, setas: !indo && vista !== 'lado', relogio: estado.corre,
    });
  }
  function porCima({ indo, vista }: QuadroDaVista) {
    const h_ = historia(), junto = estado.sepAlvo === 0 && estado.sep < 0.02 && !desmonta(), x = estado.i, f = volta(x.fase), r = regimeDe(x.kmh), o = olhar();
    const ciclo = junto && (h_ === 'ciclo' || (livreDoPasso() && o === 'ciclo'));
    vis.por({ ciclo: ciclo ? { fase: f, jatos: f >= volta(inicioJato(r)) ? 1 : 0, tempo: tempoDoCiclo(f) } : null, aberto: junto && h_ === 'central' ? r.tempo : null, lente: !junto || indo ? '' : vista === 'punho' || vista === 'central' ? 'borboleta' : h_ === 'sobra' && vista === 'tanque' ? 'injetor' : '' });
    // A lente fica no canto de cima, à esquerda; em tela estreita, embaixo, onde o desenho não chega.
    // Lente e visores ficam embaixo, à esquerda, onde o desenho e os nomes não chegam.
    const m = pg.medidas(), pequena = historia() === 'central' || vista === 'central', lado = Math.round(Math.min(280, Math.max(118, Math.min(m.w * 0.4, m.h * 0.42))) * (pequena ? 0.62 : 1)); vis.lente.style.width = vis.lente.style.height = `${lado}px`;
    vis.lente.style.left = `${pequena || (pg.estreita() && historia() === 'sobra') ? 10 : Math.max(10, m.w - lado - 10)}px`; vis.lente.style.top = `${Math.max(4, m.peTopo - lado - 6 - (pequena ? vis.el.offsetHeight + 6 : 0))}px`; vis.lente.classList.toggle('pequena', pequena);
    vis.el.style.top = `${Math.max(4, m.peTopo - vis.el.offsetHeight - 6)}px`;
    pg.margem.quadros = [vis.lente, vis.el].filter((d) => d.offsetWidth && d.offsetHeight).map((d) => ({ x: d.offsetLeft, y: d.offsetTop, w: d.offsetWidth, h: d.offsetHeight }));
  }

  // ---------- Textos que mudam com o instante ----------
  const respondeu = () => !pg.pEnt.querySelector('[data-r]');
  const estadoDoNome = (n: NomeI) => {
    const x = estado.i, f = volta(x.fase);
    if (n.p === 'valvula_admissao') return movimento(f, regimeDe(x.kmh)).admissao > 0.3 ? 'aberta' : 'fechada';
    if (n.p === 'disco') return x.borboleta < 8 ? 'quase fechada' : x.borboleta > 50 ? 'bem aberta' : 'aberta';
    if (n.p === 'inj_capa' && n.t === 'Injetor') return x.agulha > 0.4 ? 'soltando' : 'fechado';
    if (n.p === 'inj_agulha') return x.agulha > 0.6 ? 'levantada' : x.agulha < 0.1 ? 'fechada' : '';
    if (n.p === 'inj_bobina') return x.bobina ? 'ligada' : 'desligada';
    if (n.p === 'regulador') return x.regulador > 0.6 ? 'aberto' : 'fechado';
    return '';
  };
  const legenda = (o: VerI) => (o === 'tubo' || o === 'ciclo' ? LEG.ar + LEG.gas + (o === 'ciclo' ? LEG.tinta : '') : o === 'bomba' ? LEG.gas + LEG.solta + LEG.forca : o === 'injetor' ? LEG.gas + LEG.sinal + LEG.forca : o === 'corpo' ? LEG.ar + LEG.gas + LEG.forca : o === 'comando' ? LEG.sinal + '(fino: sensor avisa · grosso: central manda) ' + LEG.ar + LEG.gas : LEG.ar + LEG.gas + LEG.solta);
  function escrever() {
    const x = estado.i, v = kmhDe(x.kmh), junto = estado.sepAlvo === 0, r = regimeDe(x.kmh), rpm = Math.round(r.rpm / 100) * 100;
    pg.porPe(desmonta() ? 'Desmontando, com o motor parado' : !junto ? 'Separado, com o motor parado' : v ? `<b>${num(v, 0)}</b> km/h em 6ª · <b>${num(rpm, 0)}</b> voltas/min` : `Marcha lenta · <b>${num(rpm, 0)}</b> voltas/min`, `${(100 * volta(x.fase)) / 720}%`, desmonta() || !junto ? '' : legenda(olhar()));
    pg.porTempo(volta(x.fase) / 720, tempoDoCiclo(volta(x.fase))); pg.frase.hidden = true;
    if (estado.modo === 'mexer') { poe(fr, frase(v)); poe(leit, pg.emLista(leituras(v))); poe(borb, borboletas(r)); poe(graf, grafico(r, Math.round(x.fase / 4) * 4)); if (cons.open) { poe(consFr, fraseConsumo(estado.kmhConsumo, estado.marcha, estado.litros)); poe(consLeit, pg.emLista(leiturasConsumo(estado.kmhConsumo, estado.marcha, estado.litros))); } }
    if (pg.numeros.open) poe(pg.leit, pg.emLista(leituras(v)));
    extra.hidden = livreDoPasso() || estado.ficha || !respondeu() || historia() !== 'ciclo'; if (!extra.hidden) poe(extra, grafico(r, Math.round(x.fase / 4) * 4));   // antes da resposta, o gráfico a daria
  }
  const extra = h('div', { class: 'cb-grafico' }); extra.hidden = true;

  // ---------- Controles ----------
  /** Põe a velocidade: dentro de um passo, sai dele. */
  const para = (kmh: number) => { if (!livreDoPasso()) pg.porModo('mexer'); estado.alvo = kmh; pg.tocarOuNao(true); };
  pg.comecar({
    pecas: () => [], pronta: cena.pronta, acerta: cena.acerta, andar, pintar, porCima, escrever, nomes: () => cena.nomes(pg.projeta, pg.estreita(), estadoDoNome), peca: () => ({ visivel: false }),
    valor: (id) => valorDaPeca(id, { kmh: kmhDe(estado.i.kmh), marcha: estado.marcha, litros: estado.litros }),
    marcos: () => (estado.sepAlvo > 0 || estado.modo === 'entender' ? [] : [['Marcha lenta', () => para(PARADA)], [`${KMH_MIN} km/h`, () => para(KMH_MIN)], [`${KMH_MAX} km/h`, () => para(KMH_MAX)], ['Jato', () => { if (!livreDoPasso()) pg.porModo('mexer'); pg.tocarOuNao(false); estado.fase = volta(inicioJato(regimeDe(estado.kmh)) + 14); }], ['Admissão', () => { if (!livreDoPasso()) pg.porModo('mexer'); pg.tocarOuNao(false); estado.fase = (VALVULAS.adm[0] + VALVULAS.adm[1]) / 2; }]]),
    arrastar: (x) => { const f = x * 720; if (!livreDoPasso()) pg.porModo('mexer'); estado.fase = f; },
    guardar: () => { de = { ...estado.i }; },
    entrar: () => { estado.relogio = 0; },
    responder: () => { estado.relogio = 0; pg.tocarOuNao(true); },
    aoESe: () => { estado.relogio = 0; }, soltar: () => { estado.alvo = estado.kmh; },
    aoEscolher: () => { pg.tocarOuNao(true); }, aoModo: () => { pg.tocarOuNao(true); }, aoArrumar: () => {},
  }, apoioInj()); pg.pEnt.append(extra);
  if (import.meta.env.DEV) Object.assign((window as unknown as Record<string, object>).__sistema, { t: () => estado.relogio, i: () => estado.i, cons: () => consumo(estado.kmhConsumo, estado.marcha, estado.litros), dura: DURA });
}
