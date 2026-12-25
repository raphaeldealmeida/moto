// A elétrica numa página só (P58): a bateria dá a partida, o motor gira o alternador, e ele repõe a bateria. Três modos sobre a mesma cena:
// Entender (12 perguntas em três capítulos), Mexer (rotação, cargas e o balanço da corrente) e Desmontar (procedimentos, corte e fichas).
// O que é de cada assunto está em ./eletrica: cena, passos, gráficos, medidores, vistas e textos. Aqui, o estado e o quadro.
import * as THREE from 'three';
import { entradaEletrica } from '../parametros';
import { balancoElet, fraseDoBalanco, leiturasDoBalanco, valorDaPeca } from '../pecas/elet-balanco';
import { abertura, CAPITULOS, capituloDe, novoDiretor, origemDoPasso, partidaAcabou, passaParaAlternador, passaParaPartida, RPM_ENTREGA, tetaDe, type Modo } from '../pecas/elet-diretor';
import { MOTO } from '../pecas/elet-moto';
import { MOVE } from '../pecas/elet-unica';
import { frequencia, type EstadoElet, type P3 } from '../pecas/elet-viva';
import { instante as instAlt, poseAberta, ritmo, type Controles, type FalhaElet, type Historia, type InstanteElet } from '../pecas/elet-viva2';
import { grafo } from '../pecas/grafo';
import { DURA, EVENTOS, instante as instPart, LENTA, suave, type Falha } from '../pecas/partida-viva2';
import { SOLTA } from '../pecas/partida-viva';
import { h, num } from './comum';
import { arco, deslize, type Olhar } from './deslize';
import { V } from './eletrica/alt-cena';
import { A, AVANCO, LEG, LEG_MOTO, MARCOS_BOBINA, NOMES as NOMES_A, PASSOS as PASSOS_A, verm, VREG, type NomeVista, type Painel } from './eletrica/alt-passos';
import { apoioUnico } from './eletrica/apoio-unica';
import { cenaUnica, VERDE_AGUA, type Foco, type Regime, type VerU } from './eletrica/cena-unica';
import { botao, linha, marca, slider } from './eletrica/controles';
import { disposicao } from './eletrica/disposicao';
import { criarGraficos } from './eletrica/graficos';
import { criarMedidores } from './eletrica/medidores';
import { nasMargens } from './eletrica/nomes';
import type { AgoraPart, ModoPart } from './eletrica/part-cena';
import { CINZA, desmonte, LARANJA, MARCOS, PASSOS as PASSOS_P } from './eletrica/part-passos';
import { DE_ONDE, NOMES_U, O_QUE_VER, vistaU, type NomeU } from './eletrica/vistas-unica';
import { estudio } from './estudio';
import { chamadas, passeio, type Chamada } from './mecanismo';
import { motoFantasma } from './moto-fantasma';
import { mostrarFicha, procedimentos } from './tres';

const G = Math.PI / 180, E = EVENTOS, GIRO_MAX = 10000, CABO = 3.4;
const PARA_QUE: Record<Modo, string> = {
  entender: 'Doze perguntas, da bateria que dá a partida ao alternador que a recarrega.', mexer: 'Mude a rotação e as cargas e veja a corrente. Clique numa peça para abrir a ficha.', desmontar: 'Siga um procedimento do manual, separe as peças ou corte a embreagem.',
};
/** Nomes da cena em que a bateria manda a corrente ao motor de partida: só o que está no caminho dela. */
const DO_CABO = new Set(['eletrica.bateria', 'eletrica.rele_partida', 'eletrica.cabo_partida', 'eletrica.motor_partida', 'eletrica.rotor']);
const ELETRICAS = new Set([...grafo.pecas.filter((p) => p.sistema === 'sis.eletrica').map((p) => p.id), 'motor.carcaca', 'motor.cilindro', 'motor.virabrequim', 'motor.pistao', 'motor.biela', 'quadro.tanque', 'arref.ventoinha']);

export function montarF5Unica(el: HTMLElement, arg = '') {
  const inicio = abertura(arg);
  el.append(h('h2', {}, 'Elétrica da moto'));
  const outras = h('p', { class: 'nota' }); outras.innerHTML = 'Atuais: <a href="#F5-ELET">no lugar</a>, <a href="#F5-ELET/dentro">alternador</a>, <a href="#F5-ELET/partida">partida</a>.'; el.append(outras);
  const visual = h('div', { class: 'visual' }), palco = h('div', { class: 'palco3d' }), rotulos = h('div', { class: 'rotulos3d guia' }), pe = h('div', { class: 'alt-pe' }); palco.append(rotulos, pe); el.append(visual);

  // ---------- Cena ----------
  const est = estudio(palco, { chao: MOTO[1] / 1000, perto: 0.012, pisoFundo: false, sombraMeia: 0.9, sombraCentro: [0.1, -0.1, 0] }), { cena, camera, ctl } = est; ctl.zoomToCursor = true;
  const moto = motoFantasma(cena, V(MOTO), Math.PI); moto.janela = 0.09;
  const viva = cenaUnica(est, rotulos), { alt, part } = viva;

  // ---------- Estado ----------
  const eH4 = entradaEletrica(), eLed = entradaEletrica({}, 'eletrica.farol_led');
  const estado = {
    modo: inicio.modo, passo: inicio.passo, guiado: inicio.modo === 'entender', d: novoDiretor(), relogio: 0, tocando: true, ate: null as number | null,
    historia: 'onda' as Historia, falhaA: 'nenhuma' as FalhaElet, falhaP: 'nenhuma' as Falha, rpm: RPM_ENTREGA, antes: RPM_ENTREGA, farol: true, ventoinha: false, led: false, lenta: 100, nomes: true,
    ver: 'tudo' as VerU, vista: 'a:baixo' as NomeU, foco: 'sistema' as Foco, sepAlvo: 0, sep: 0, corte: false, /** história da partida tocando fora do passeio. */ partindo: false,
    /** segundos da corrente no cabo de partida; negativo: nenhuma. */ cabo: -1, prologo: false, viuCabo: false, tC: 0, proc: '', feitos: [] as string[], mover: {} as Record<string, P3>, selecionada: '', ficha: false, camSolta: false, quente: true,
  };
  let teta = 0, agora_: InstanteElet = instAlt(0, { historia: 'onda', rpm: 4000, farol: true, ventoinha: true }), vistaAgora: NomeU = estado.vista;
  const livreDoPasso = () => estado.modo !== 'entender' || !estado.guiado, origem = () => origemDoPasso(estado.passo), passoA = () => PASSOS_A[origem().i], passoP = () => PASSOS_P[origem().i];
  const regime = (): Regime => (livreDoPasso() ? 'livre' : estado.prologo ? 'cabo' : origem().de);
  const eAgora = () => (estado.led ? eLed : eH4), balanco = () => balancoElet(eAgora(), estado.partindo ? 0 : estado.rpm, estado.farol, estado.ventoinha), desligado = () => estado.modo === 'desmontar' && estado.feitos.length > 0;
  const controles = (): Controles => ({ historia: estado.historia, rpm: Math.max(estado.rpm, 1e-6), farol: estado.farol, ventoinha: estado.ventoinha, falha: estado.falhaA, demora: !livreDoPasso() && estado.historia === 'onda' && origem().de === 'alternador' ? passoA().demora : undefined, teta0: estado.d.baseA });

  const ida = deslize(camera, ctl), ZERO = { rpm: 0, alternador: 0, consumo: 0, saldo: 0, vazio: 0, saida: 0 }; let saiu = { ...ZERO }, tela = { ...ZERO }; const desvio = { x: 0, y: 0, dx: 0, dy: 0 }; let saiuAberto = false, uAgora = 0;
  const deslizar = () => { if (!alt.vivas.length || estado.quente) return; ida.guardar(viva.todas()); saiuAberto = uAgora > 0.05; saiu = { ...tela }; desvio.dx = desvio.x; desvio.dy = desvio.y; };
  const mandaA = (historia: Historia, t: number, fase: boolean) => { estado.historia = historia; estado.ate = null; estado.partindo = false; estado.cabo = -1; estado.d = passaParaAlternador(estado.d, teta, t, controles(), fase); };
  const mandaP = (t: number) => { estado.ate = null; estado.d = passaParaPartida(estado.d, teta, t, estado.falhaP); };

  // ---------- Disposição: modos, barra da cena, linha do tempo e painel ----------
  const l0 = h('div', { class: 'alt-tempo' }), aba = h('span', { class: 'alt-aba' }), disp = disposicao(el, aba, { lugarDoBotao: l0, rotulo: 'Painel do modo' }), { tela: tela_, colCena, linhaT, painel, cab, miolo } = disp; tela_.classList.add('el-tela');
  const barra = h('div', { class: 'el-barra' }), modos = h('div', { class: 'el-modos', role: 'tablist', 'aria-label': 'O que fazer' }), bModo = {} as Record<Modo, HTMLButtonElement>;
  for (const [m, t] of [['entender', 'Entender'], ['mexer', 'Mexer'], ['desmontar', 'Desmontar']] as [Modo, string][]) { const b = bModo[m] = botao(t, () => porModo(m)); b.setAttribute('role', 'tab'); b.title = PARA_QUE[m]; modos.append(b); }
  modos.addEventListener('keydown', (ev) => { const L = Object.values(bModo), i = L.indexOf(document.activeElement as HTMLButtonElement), d = ev.key === 'ArrowRight' ? 1 : ev.key === 'ArrowLeft' ? -1 : 0; if (d && i >= 0) { ev.preventDefault(); const b = L[(i + d + 3) % 3]; b.focus(); b.click(); } });
  const seletor = (rot: string, itens: [string, string][], f: (v: string) => void, onde: HTMLElement) => { const lab = h('label'), s = document.createElement('select'); s.innerHTML = itens.map(([v, t]) => `<option value="${v}">${t}</option>`).join(''); s.addEventListener('change', () => f(s.value)); lab.append(h('span', {}, rot), s); onde.append(lab); return s; };
  const selOnde = seletor('De onde olhar', [['', 'Automático'], ...DE_ONDE], (v) => { if (!v) { estado.camSolta = false; if (livreDoPasso()) { deslizar(); estado.vista = O_QUE_VER.find((x) => x.v === estado.ver)!.vista; } return; } soltarPasso(); deslizar(); fechar3d(); estado.vista = v as NomeU; estado.camSolta = false; if (!O_QUE_VER.slice(0, 4).some((x) => x.v === estado.ver)) { estado.ver = 'tudo'; selVer.value = 'tudo'; } }, barra);
  const selVer = seletor('O que ver', O_QUE_VER.map((x): [string, string] => [x.v, x.t]), (v) => { soltarPasso(); porVer(v as VerU); }, barra);
  const sepCx = h('div', { class: 'el-sep' }); seletor('Separar', [['sistema', 'o sistema'], ['alternador', 'o alternador'], ['partida', 'a partida']], (v) => { soltarPasso(); const abriu = estado.sepAlvo; porSep(0); estado.foco = v as Foco; porSep(abriu); }, sepCx);
  const poeSep = slider('Quanto separar', 0, 1, 0.01, 0, (x) => `${num(x * 100, 0)} %`, (x) => { soltarPasso(); porSep(x); }, sepCx); barra.append(sepCx);
  /** Sai do roteiro do passo sem sair do modo: a partir daí, manda o que a pessoa escolher. */
  function soltarPasso() {
    if (livreDoPasso()) return; deslizar(); const deP = origem().de === 'partida'; Object.assign(estado, { guiado: false, prologo: false, falhaA: 'nenhuma', falhaP: 'nenhuma', ver: selVer.value as VerU, vista: O_QUE_VER.find((x) => x.v === selVer.value)!.vista, camSolta: false }); if (deP || estado.historia !== 'onda') mandaA('onda', 0, false); tocarOuNao(true); arrumar();
  }
  const fechar3d = () => { if (estado.corte || estado.sepAlvo) { estado.corte = false; chCorte(false); estado.sepAlvo = 0; poeSep(0); } };
  const pedirPartida = () => part.carregar();
  function porVer(v: VerU) { deslizar(); fechar3d(); const x = O_QUE_VER.find((y) => y.v === v)!; Object.assign(estado, { ver: v, vista: x.vista, camSolta: false }); selVer.value = v; selOnde.value = ''; if (v === 'partida' || v === 'tudo' || v === 'consumo') pedirPartida(); arrumar(); }
  function porSep(x: number) {
    if (x > 0 !== estado.sepAlvo > 0) { deslizar(); estado.corte = false; chCorte(false); estado.camSolta = false; if (x > 0) { if (estado.foco !== 'alternador') pedirPartida(); if (estado.partindo) mandaA('onda', 0, false); estado.vista = estado.foco === 'alternador' ? 'a:aberta' : estado.foco === 'partida' ? 'p:aberta' : 'u:separado'; estado.ver = 'tudo'; selVer.value = 'tudo'; } else estado.vista = O_QUE_VER.find((y) => y.v === estado.ver)!.vista; selOnde.value = ''; }
    estado.sepAlvo = x; poeSep(x); arrumar();
  }

  // ---------- Linha do tempo ----------
  const rotTempo = h('label'), saidaTempo = h('output'), tempo = document.createElement('input'); Object.assign(tempo, { type: 'range', min: '0', max: '1', step: '0.001' }); rotTempo.append(h('span', {}, 'Linha do tempo: arraste'), saidaTempo, tempo);
  const naPartida = () => estado.d.manda === 'partida', barraDe = () => (livreDoPasso() ? 1 : passoA().barra);
  tempo.addEventListener('input', () => { const x = Number(tempo.value); estado.ate = null; estado.prologo = false; if (naPartida()) estado.d = { ...estado.d, tP: x * DURA }; else { const b = barraDe(), t = estado.d.tA; estado.d = { ...estado.d, tA: Math.floor(t / b) * b + Math.min(0.9999, x) * b }; } tocarOuNao(false); });
  const tocar = botao('Pausar', () => { estado.ate = null; tocarOuNao(!estado.tocando); }), tocarOuNao = (x: boolean) => { estado.tocando = x; tocar.textContent = x ? 'Pausar' : 'Tocar'; };
  const marcos = linha(), eSe = botao('', () => {
    const p = origem(); deslizar(); if (p.de === 'partida') { const q = passoP().falha!.qual; estado.falhaP = estado.falhaP === q ? 'nenhuma' : q; estado.relogio = 0; mandaP(passoP().de); } else { const q = passoA().falha!.qual; estado.falhaA = estado.falhaA === q ? 'nenhuma' : q; } rotuloSe(); tocarOuNao(true);
  });
  const rotuloSe = () => { const p = origem(), f = p.de === 'partida' ? passoP().falha : passoA().falha; eSe.hidden = !f || livreDoPasso(); if (f) eSe.textContent = f.qual === estado.falhaP || f.qual === estado.falhaA ? 'Voltar ao normal' : f.botao; };
  function poeMarcos() {
    marcos.replaceChildren(); const lv = livreDoPasso();
    if (naPartida()) {
      if (!lv && estado.passo === 0) marcos.append(botao('a corrente no cabo', () => comecarCabo()));
      for (const [rot, t] of MARCOS) marcos.append(botao(rot, () => { if (estado.prologo) { deslizar(); estado.prologo = false; estado.cabo = -1; } estado.ate = t; tocarOuNao(false); })); return;
    }
    const onde = lv ? (estado.ver === 'regulador' || estado.ver === 'diodos' ? [] : MARCOS_BOBINA) : passoA().marcos, hist = lv ? 'onda' : passoA().historia;
    for (const [rot, t] of onde) marcos.append(botao(rot, () => { if (estado.historia !== hist) mandaA(hist, 0, false); const b = barraDe(), x = estado.d.tA, base = Math.floor(x / b) * b + t; estado.ate = base >= x - 1e-6 || hist !== 'onda' || b > 1 ? base : base + b; tocarOuNao(false); }));
  }
  const l1 = linha(); l0.prepend(tocar, rotTempo); l1.append(marcos, eSe); linhaT.append(l0, l1);

  // ---------- Painel: Mexer ----------
  const pMexer = h('div', { class: 'el-modo' }), cont = h('div', { class: 'comando3d' }), dica = (m: Modo) => h('p', { class: 'nota el-dica' }, PARA_QUE[m]);
  const partir = botao('Dar a partida', () => { if (estado.rpm > 0) porRpm(0); pedirPartida(); deslizar(); fechar3d(); mandaP(0); Object.assign(estado, { partindo: true, ver: 'tudo', camSolta: false, cabo: -1 }); selVer.value = 'tudo'; selOnde.value = ''; tocarOuNao(true); arrumar(); palco.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }); partir.classList.add('principal');
  const mudaRpm = (x: number) => { if (estado.partindo) { deslizar(); mandaA('onda', 0, false); arrumar(); } if (x > 0) estado.antes = x; estado.rpm = x; poeGira(x > 0); rotuloPartir(); }, poeRpm = slider('Rotação do motor (0: parado, chave ligada)', 0, GIRO_MAX, 50, estado.rpm, (x) => (x < 1 ? 'parado' : `${num(x, 0)} voltas/min`), mudaRpm, cont), porRpm = (x: number) => { poeRpm(x); mudaRpm(x); };
  const rotuloPartir = () => { partir.disabled = estado.rpm > 0 || estado.partindo; partir.title = partir.disabled ? 'Só com o motor parado' : ''; };
  const lg = linha(), poeGira = marca('Motor girando', true, (x) => porRpm(x ? estado.antes : 0), lg); lg.append(partir); cont.append(lg);
  const poeFarol = marca('Farol e luzes de posição (na moto acendem sozinhos com o motor ligado; desligue só para comparar)', true, (x) => { estado.farol = x; }, cont);
  marca(`Farol de LED, como na UG2: ${num(eLed.farol, 0)} W supostos (desmarcado: a lâmpada H4 de ${num(eH4.farol, 0)} W da FI anterior)`, false, (x) => { estado.led = x; }, cont);
  const poeVent = marca('Ventoinha do radiador (liga sozinha a 98 °C)', false, (x) => { estado.ventoinha = x; }, cont); { const n = h('a', { href: '#E017', class: 'nota' }, 'E017'); cont.lastElementChild!.append(n); }
  const cont2 = h('div', { class: 'comando3d' }); marca('Nomes das peças', true, (x) => { estado.nomes = x; }, cont2);
  const lentaL = seletor('Câmera lenta', [['100', '100 vezes mais devagar'], ['20', '20 vezes'], ['400', '400 vezes'], ['500', '500 vezes']], (v) => { estado.lenta = Number(v); }, cont2).parentElement!; lentaL.className = 'el-escolha';
  const saldoTxt = h('p', { class: 'alt-frase' }), leit6 = h('dl', { class: 'leituras f5' }), convite = botao('Fazer o passeio em 12 perguntas', () => { porModo('entender'); }); const lugarG = h('div'); pMexer.append(dica('mexer'), cont, saldoTxt, lugarG, leit6, cont2);

  // ---------- Painel: Desmontar ----------
  const pDesm = h('div', { class: 'el-modo' }), ext = h('div', { class: 'comando3d' }), proc = h('div', { class: 'procedimento' });
  const chCorte = marca('Embreagem de partida em corte', false, (x) => { deslizar(); if (x) { estado.sepAlvo = 0; poeSep(0); pedirPartida(); } Object.assign(estado, { corte: x, camSolta: false, vista: x ? 'p:corte' : 'a:baixo', ver: 'tudo' }); selVer.value = 'tudo'; selOnde.value = ''; }, ext);
  pDesm.append(dica('desmontar'), proc, ext, h('p', { class: 'nota' }, 'Para separar tudo de uma vez, use "Separar", na barra da cena.'));
  procedimentos(proc, ELETRICAS, (passo, desfazer) => {
    if (desfazer) estado.feitos = estado.feitos.filter((x) => x !== passo.id); else estado.feitos.push(passo.id);
    const soma: Record<string, P3> = {}; for (const f of estado.feitos) for (const [id, d] of Object.entries(MOVE[f] ?? {})) { const a = soma[id] ?? [0, 0, 0]; soma[id] = [a[0] + d[0], a[1] + d[1], a[2] + d[2]]; } estado.mover = soma;
    if (!desfazer) verProc();
  }, (id) => { estado.selecionada = id; });
  const verProc = () => { const v: NomeU = estado.proc === 'proc.bateria' ? (estado.feitos.includes('eb3') ? 'u:bancoFora' : 'u:banco') : estado.proc === 'proc.magneto' ? (estado.feitos.length ? 'u:magnetoFora' : 'u:magneto') : 'a:baixo'; if (v !== estado.vista) { deslizar(); estado.vista = v; estado.camSolta = false; selOnde.value = ''; } };
  proc.addEventListener('change', (ev) => { if ((ev.target as HTMLElement).tagName !== 'SELECT') return; fechar3d(); estado.proc = (ev.target as HTMLSelectElement).value; estado.ver = 'tudo'; selVer.value = 'tudo'; estado.selecionada = ''; verProc(); });
  proc.addEventListener('click', (ev) => { if ((ev.target as HTMLElement).dataset.recomecar !== undefined) verProc(); });

  // ---------- Painel: ficha da peça, em qualquer modo ----------
  const pFicha = h('div', { class: 'el-ficha' }), ficha = h('div', { class: 'ficha' }), clicou = h('p', { class: 'nota' }); pFicha.append(botao('‹ Voltar', () => { estado.ficha = false; estado.selecionada = ''; arrumar(); }), clicou, ficha);
  const valorAgora = (id: string) => (desligado() ? (valorDaPeca(id, eAgora(), balanco(), estado.rpm, estado.led) ? 'sem corrente: a bateria está solta ou o magneto está aberto' : null) : !livreDoPasso() ? null : valorDaPeca(id, eAgora(), balanco(), estado.rpm, estado.led));
  let fichaDe = '';
  const poeFicha = () => { const v = valorAgora(estado.selecionada), k = `${estado.selecionada}|${v}`; if (k === fichaDe) return; fichaDe = k; mostrarFicha(ficha, estado.selecionada, v, (id) => selecionar(id), ELETRICAS); };
  function selecionar(id: string, nome?: string, cat?: string) {
    estado.selecionada = id; estado.ficha = true; fichaDe = ''; clicou.innerHTML = nome ? `Você clicou em: <strong>${nome}</strong>, que faz parte desta peça.${cat ? ` <a href="#CAT/${cat}">Ver no catálogo</a>.` : ''}` : ''; clicou.hidden = !nome; poeFicha(); arrumar(); miolo.scrollTop = 0; if (disp.painel.classList.contains('recolhido')) disp.recolher.click();
  }
  // Clique (sem arrastar) abre a ficha; duplo clique centraliza no ponto.
  let baixou = { x: 0, y: 0, dentro: false }, foco: THREE.Vector3 | null = null; const tela3d = est.renderer.domElement, ndc = (ev: MouseEvent): [number, number] => { const b = tela3d.getBoundingClientRect(); return [((ev.clientX - b.left) / b.width) * 2 - 1, 1 - ((ev.clientY - b.top) / b.height) * 2]; };
  tela3d.addEventListener('pointerdown', (ev) => { baixou = { x: ev.clientX, y: ev.clientY, dentro: true }; });
  tela3d.addEventListener('pointermove', (ev) => { if (baixou.dentro && Math.hypot(ev.clientX - baixou.x, ev.clientY - baixou.y) > 4) { estado.camSolta = true; foco = null; } });
  tela3d.addEventListener('pointerup', (ev) => { const parado = baixou.dentro && Math.hypot(ev.clientX - baixou.x, ev.clientY - baixou.y) <= 4; baixou.dentro = false; if (!parado) return; const a = viva.acerta(...ndc(ev)); if (a) selecionar(a.id, a.nome, a.cat); });
  tela3d.addEventListener('wheel', () => { estado.camSolta = true; foco = null; }, { passive: true });
  tela3d.addEventListener('dblclick', (ev) => { const a = viva.acerta(...ndc(ev)); if (a) { foco = a.ponto.clone(); estado.camSolta = true; } });

  // ---------- Pé do palco, botão de partida, medidores e gráficos ----------
  const cRot = h('div'), cLeg = h('div'); pe.append(cRot, cLeg); cRot.innerHTML = '<span class="r" style="font-variant-numeric:tabular-nums"></span><div class="alt-regua"><i></i></div>'; const rTxt = cRot.querySelector('.r')!, rBarra = cRot.querySelector('i')!;
  const dedo = h('div', { class: 'el-dedo' }), bot = h('i'); dedo.append(bot, h('b', {}, 'botão de partida')); rotulos.append(dedo);
  const { medir: medirA } = criarMedidores(rotulos, palco, camera, { agora: () => agora_, tela: () => tela, falha: () => estado.falhaA });
  const { el: graficos, quadros, desenhar: desenharPainel } = criarGraficos(0, GIRO_MAX, (n) => (n < 1 ? 0 : balancoElet(eH4, n, true, true).alt));

  // ---------- Câmera e área livre ----------
  const TAN = Math.tan(15 * G), estreita = () => larg < 560;
  // Medidas da tela lidas uma vez por quadro: ler depois de escrever obriga o navegador a refazer a disposição a cada leitura.
  let larg = palco.clientWidth, alt_ = palco.clientHeight, peTopo = 0, topo_ = 0;
  const lerTela = () => { larg = palco.clientWidth; alt_ = palco.clientHeight; peTopo = pe.offsetTop; topo_ = topoAgora(); };
  const topo = () => topo_, topoAgora = () => { if (!disp.cheia) return 0; const p = palco.getBoundingClientRect().top; return Math.max(...[modos, barra].map((x) => (x.offsetParent ? x.getBoundingClientRect().bottom - p : 0))) + 4; };
  const livre = () => ({ x0: 8, x1: larg - disp.reserva.dir - 8, y0: topo() + (estreita() && estado.nomes ? 62 : 8), y1: peTopo - 6 });
  const doVista = (x: NomeU): Olhar => {
    const l = livre(), v = vistaU(x, estreita()), pxmm = Math.min((l.x1 - l.x0) / v.w, Math.max(80, l.y1 - l.y0) / v.h), dist = alt_ / (2 * TAN * pxmm), alvo = V(v.a);
    return { alvo, pos: alvo.clone().addScaledVector(new THREE.Vector3(...v.d).normalize(), dist / 1000), up: v.up ? new THREE.Vector3(v.up[0], v.up[1], 0) : new THREE.Vector3(0, 1, 0) };
  };
  const trilho = (cam: [number, NomeU][], f: number): { a: NomeU; b: NomeU; u: number } => { let i = 0; while (i < cam.length - 1 && f >= cam[i + 1][0]) i++; return i === cam.length - 1 ? { a: cam[i][1], b: cam[i][1], u: 0 } : { a: cam[i][1], b: cam[i + 1][1], u: suave((f - cam[i][0]) / (cam[i + 1][0] - cam[i][0])) }; };
  /** De onde a câmera olha agora. `f`: fração do passo da partida. */
  function vistaEm(f: number): { a: NomeU; b: NomeU; u: number } {
    if (estado.prologo) return { a: 'u:cabo', b: 'u:cabo', u: 0 };
    if (livreDoPasso()) return estado.partindo ? trilho([[0, 'u:cabo'], [E.gira + 0.1, 'u:cabo'], [E.gira + 1.8, 'p:geral'], [DURA, 'p:geral']], estado.d.tP) : { a: estado.vista, b: estado.vista, u: 0 };
    if (origem().de === 'partida') return trilho(estado.falhaP === 'naoSolta' ? [[0, 'p:geral']] : passoP().cam.map(([x, v]): [number, NomeU] => [x, `p:${v}`]), f);
    const p = passoA(), c = p.cam.map(([x, v]): [number, NomeU] => [x, `a:${v}`]), t = estado.d.tA; return estado.historia !== p.historia ? trilho(c.slice(-1), 0) : trilho(c, p.historia === 'onda' ? t : t - Math.floor(t));
  }

  // ---------- Nomes ----------
  const novo = (t: string, classe = '') => { const d = h('span', classe ? { class: classe } : {}, t); d.style.display = 'none'; rotulos.append(d); return d; };
  const spansA = NOMES_A.map((n) => novo(n.t, n.t === 'Folga' ? 'responde' : '')), spansU = NOMES_U.map((n) => { const d = novo(n.t); d.addEventListener('click', () => selecionar(n.id)); return d; });
  const tracar = chamadas(palco), tracos = palco.querySelector<SVGElement>('svg.chamadas')!, pa = new THREE.Vector3(); let visNomes = 0;
  const liga = (d: HTMLElement, sim: boolean) => { const x = sim ? '' : 'none'; if (d.style.display !== x) d.style.display = x; };
  function nomear(W: number, hh: number, u: number, vista: NomeU, sP: AgoraPart, mo: ModoPart, f: number) {
    const lista: Chamada[] = [], l = livre(), w = l.x1 + 8, dePartida = vista.startsWith('p:'), por = (d: HTMLElement, q: P3, des?: THREE.Vector3) => { pa.copy(V(q)); if (des) pa.add(des); pa.project(camera); const x = ((pa.x + 1) / 2) * W, y = ((1 - pa.y) / 2) * hh; if (pa.z > 1 || x < 0 || x > w || y < topo() || y > l.y1) return; lista.push({ el: d, x, y }); };
    const nomesP = dePartida ? viva.part.nomes(W, hh, sP, mo, f, l.y1) : []; if (!dePartida) for (const d of part.spans.values()) liga(d, false);
    if (dePartida) for (const { d, x, y } of nomesP) { if (x > w || y < topo()) d.style.display = 'none'; else lista.push({ el: d, x, y }); }
    else {
      const v = vista.slice(2) as NomeVista, daA = vista.startsWith('a:') && !(livreDoPasso() && v === 'baixo');
      if (daA) NOMES_A.forEach((n, i) => { if (!n.v.includes(v) || (n.larga && w < 760)) return; const o = n.ex ? poseAberta(n.ex, 0, teta, u).o : [0, 0, 0], q: P3 = [n.em[0], n.em[1], n.em[2] + o[2] + (n.ex ? AVANCO * u : 0)]; if (n.ex === 'chaveta') { const r = 11 + Math.hypot(o[0], o[1]); q[0] = -r * Math.sin(teta); q[1] = r * Math.cos(teta); } por(spansA[i], q); });
      else if (regime() === 'livre' || estado.prologo) NOMES_U.forEach((n, i) => { if (estado.prologo && !DO_CABO.has(n.id)) return; const perto = camera.position.distanceTo(V(n.em)) < 0.9, sel = n.id === estado.selecionada; spansU[i].classList.toggle('sel', sel); if (!sel && (!(n.g || perto) || (estreita() && !n.m) || viva.veuDe(n.id) < 0.5 || !viva.visivel(n.id))) return; por(spansU[i], n.em, viva.desvioDe(n.id)); });
    }
    // Só escreve o que mudou: apagar e reacender todos os nomes custava uma disposição inteira por quadro.
    const vivos = new Set(lista.map((c) => c.el)); for (const d of [...spansA, ...spansU]) liga(d, vivos.has(d));
    if (estreita()) { tracar(lista, l.x1 - 46); return; }
    nasMargens(lista, w, l.y1, tracos, Math.max(topo() - 4, disp.cheia ? 74 : 26), topo() - 20);
  }

  // ---------- Textos que mudam com o instante ----------
  const leit = h('dl', { class: 'leituras f5 responde' }), frase = h('p', { class: 'alt-frase responde', 'aria-live': 'polite' }), cache = new Map<HTMLElement | Element, string>(), poe = (x: HTMLElement | Element, t: string) => { if (cache.get(x) !== t) { cache.set(x, t); x.innerHTML = t; } };
  const quad = (c: string) => `<span class="el-cor" style="background:${c}"></span>`, LEG_P = `${quad(LARANJA)}força do motor de partida ${quad(VERDE_AGUA)}giro do motor da moto ${quad(CINZA)}sem força`;
  function escrever(s: InstanteElet, vista: NomeU, sP: AgoraPart, f: number, e: EstadoElet) {
    const lv = livreDoPasso(), deP = naPartida() && !estado.prologo, dez = (x: number) => num(Math.round(x / 10) * 10, 0), r = num(Math.round(tela.rpm / 50) * 50, 0), falhou = estado.falhaA !== 'nenhuma', b = balanco();
    if (deP) { poe(rTxt, `Motor de partida: <b>${dez(Math.abs(sP.rpmMotor))}</b> · virabrequim: <b>${dez(Math.abs(sP.rpmRotor))}</b> voltas/min (supostos)`); rBarra.style.width = `${((lv ? estado.d.tP / DURA : f) * 100).toFixed(1)}%`; }
    else { poe(rTxt, estado.prologo || desligado() || tela.rpm < 25 ? 'Motor da moto: <b>parado</b>' : `Rotação do motor: <b>${r}</b> voltas/min`); rBarra.style.width = `${estado.prologo ? 0 : (tela.rpm / GIRO_MAX) * 100}%`; }
    const lenta = deP ? LENTA : lv ? estado.lenta : origem().de === 'alternador' ? passoA().lenta : LENTA, v = vista.slice(2) as NomeVista;
    poe(cLeg, estado.cabo >= 0 && !vista.startsWith('p:') ? '<b style="color:var(--cor-cede)">Azul</b>: corrente da bateria, pelo relé, até o motor de partida.' : vista.startsWith('p:') ? `${LEG_P}. Na tela, ${lenta} vezes mais devagar.` : `${falhou ? `${verm('Ilustração.')} ` : ''}${vista.startsWith('a:') ? LEG[v] : LEG_MOTO}${desligado() ? '' : ` Na tela, ${num(lenta, 0)} vezes mais devagar.`}`);
    // Painel: frase, números e gráfico.
    const aviso = lv ? '' : estado.falhaP !== 'nenhuma' ? passoP().falha!.aviso : falhou ? passoA().falha!.aviso : ''; frase.hidden = !aviso; poe(frase, aviso);
    poe(saldoTxt, estado.partindo ? 'A partida está rodando: por uns 3 segundos, a bateria alimenta também o motor de partida. Essa corrente está fora desta conta.' : fraseDoBalanco(b, estado.rpm)); poe(leit6, leiturasDoBalanco(b, estado.partindo ? 0 : estado.rpm).map(([x, y]) => `<div><dt>${x}</dt><dd>${y}</dd></div>`).join(''));
    if (numeros.open) {                                              // no passeio, os números são os do passo
      const parado = e.rpm < 1, L: [string, string][] = [['Rotação do motor', parado ? 'parado, com a chave ligada' : `${num(e.rpm, 0)} voltas/min`], ['Vaivém da corrente', `${num(e.freq, 0)} vezes por segundo`], ['Tensão do alternador sozinho (entre fases)', `${num(e.vazio, 0)} V`], ['Tensão na saída do regulador', parado ? 'desligado' : `${num(s.saida, 1)} V${falhou ? '' : ` (limite: ${num(VREG, 1)} V)`}`], ['Corrente do alternador (conta do teste <a href="#E012">E012</a>)', A(e.alternador)], ['Farol e luzes', A(e.farol)], ['Ventoinha', A(e.ventoinha)], ['Central, painel e ABS', A(e.central)], ['Consumo', A(e.consumo)], ['Bateria', `${e.saldo < 0 ? 'cede' : 'recebe'} ${A(Math.abs(e.saldo))}`], ['Passa a sobrar a partir de', Number.isFinite(e.inicio) ? `${num(e.inicio, 0)} voltas/min` : '—']];
      const horas = e.saldo < 0 ? (eAgora().fracUtil * eAgora().cargaBateria) / -e.saldo / 3600 : 0; L.push(['Da carga cheia até não dar mais partida', horas ? `~${num(horas, 1)} h` : 'não descarrega']); poe(leit, L.map(([x, y]) => `<div><dt>${x}</dt><dd>${y}</dd></div>`).join(''));
    }
    if (estado.ficha) poeFicha();
    // Linha do tempo.
    const solto = document.activeElement !== tempo || estado.tocando, tA = estado.d.tA, br = naPartida() ? 1 : barraDe(), fr = tA / br - Math.floor(tA / br); if (solto) tempo.value = String(naPartida() ? estado.d.tP / DURA : fr); const w0 = s.w[0];
    saidaTempo.textContent = estado.prologo ? 'a bateria manda a corrente' : naPartida() ? (!lv && passoP().ate === passoP().de ? 'peças' : sP.t < E.botao ? 'parado' : sP.tranco ? 'tranco' : sP.t < E.pegou ? (sP.presa ? 'partindo' : 'botão apertado') : sP.t < E.largou ? 'o motor pegou' : 'botão solto')
      : lv && (estado.rpm < 1 || desligado()) ? 'motor parado' : estado.historia === 'monta' ? (s.abre > 0.98 ? 'aberto' : s.abre < 0.02 ? 'fechado' : fr < 0.7 ? 'fechando' : 'abrindo') : estado.historia !== 'onda' || br > 1 ? `${r} voltas/min` : Math.abs(w0) < 0.12 ? 'ímã na frente da bobina' : Math.abs(w0) > 0.95 ? 'troca de ímã' : w0 > 0 ? 'a corrente vai' : 'a corrente volta';
  }

  // ---------- Quadro: tudo sai do instante ----------
  let t0 = performance.now(), ultimo = 0, temaAntes = '';
  function quadro(agora: number) {
    if (!el.isConnected) { est.descartar(); document.documentElement.classList.remove('alt-trava'); return; }
    if (!palco.clientWidth || !palco.clientHeight) { requestAnimationFrame(quadro); return; }   // palco ainda sem tamanho: a conta da câmera daria infinito
    const dt = Math.max(0, Math.min((agora - t0) / 1000, 0.25)); t0 = agora; const mudou = est.medir(); disp.reservar(dt, mudou || estado.quente); lerTela(); const w = larg, hh = alt_, lv = livreDoPasso(), tema = document.documentElement.dataset.tema ?? ''; if (tema !== temaAntes) { temaAntes = tema; moto.tema(tema === 'escuro'); }
    ida.avancar(dt); const indo = ida.indo, k = ida.k, pronta = alt.vivas.length > 0 && (!naPartida() || part.pronta || estado.prologo);

    // Relógios: um manda por vez, e só andam depois da chegada.
    let f = 0;
    if (estado.prologo) { if (!indo && pronta) { estado.cabo += dt; if (estado.cabo > CABO && part.pronta) { deslizar(); estado.prologo = false; estado.cabo = -1; estado.relogio = 0; } } }
    else if (naPartida()) {
      const p = lv ? null : passoP(), andando = !indo && pronta;
      if (estado.ate !== null) { const d = estado.ate - estado.d.tP; if (!indo) estado.d = { ...estado.d, tP: estado.d.tP + Math.sign(d) * Math.min(Math.abs(d), dt * Math.max(0.5, 4 * Math.abs(d))) }; if (Math.abs(d) < 1e-6) estado.ate = null; }
      else if (!p) { if (estado.tocando && andando) estado.d = { ...estado.d, tP: Math.min(DURA, estado.d.tP + dt * (estado.d.tP < E.gira ? 0.35 : 1)) }; }
      else if (estado.tocando && andando) {
        const antes = estado.relogio; estado.relogio = (antes + dt) % (p.volta + 0.4); f = Math.min(1, estado.relogio / p.volta);
        if (p.ate > p.de) { const t = p.de + (p.ate - p.de) * f; if (estado.relogio < antes) mandaP(t); else estado.d = { ...estado.d, tP: t }; } else estado.d = { ...estado.d, tP: 0 };   // na volta do trecho, o rotor segue de onde está
      }
      if (p) f = p.ate > p.de ? Math.max(0, Math.min(1, (estado.d.tP - p.de) / (p.ate - p.de))) : Math.min(1, estado.relogio / p.volta);
      if (lv) { const t = estado.d.tP; estado.cabo = t >= E.botao && t < E.largou ? (estado.cabo < 0 ? 0 : estado.cabo + dt) : -1; if (partidaAcabou(estado.d) && estado.partindo) { deslizar(); mandaA('onda', 0, false); porRpm(RPM_ENTREGA); estado.vista = 'a:baixo'; arrumar(); } }
    } else if (!indo && pronta) {
      const t = estado.d.tA, parou = lv && (estado.rpm < 1 || desligado()); let n = t;
      if (estado.ate !== null) { const d = estado.ate - t; n = t + Math.sign(d) * Math.min(Math.abs(d), dt * Math.max(0.12, 3 * Math.abs(d))); if (Math.abs(d) < 1e-6) estado.ate = null; } else if (estado.tocando && !parou) n = t + dt * ritmo(estado.historia, estado.rpm, lv ? estado.lenta : passoA().lenta);
      if (n !== t) estado.d = { ...estado.d, tA: n };
    }
    if (estado.tocando) estado.tC += dt * 0.8;
    { const x = estado.sep + (estado.sepAlvo - estado.sep) * Math.min(1, dt * 5); estado.sep = Math.abs(x - estado.sepAlvo) < 0.002 ? estado.sepAlvo : x; }
    const sep = (x: Foco) => (lv && estado.foco === x ? estado.sep : 0), reg = regime();

    // O instante do alternador, com a conta que vale para o modo.
    let s: InstanteElet; const parado = lv && (estado.partindo || estado.rpm < 1 || desligado());
    if (naPartida()) { teta = tetaDe(estado.d, controles(), estado.falhaP); s = { ...instAlt(0, { historia: 'onda', rpm: 1, farol: false, ventoinha: false }), teta, w: [0, 0, 0] }; } else { s = instAlt(estado.d.tA, controles()); teta = s.teta; if (parado) s = { ...s, w: [0, 0, 0] }; }
    if (lv) { const b = balanco(), en = eAgora(), off = desligado(), z = (x: number) => (off ? 0 : x); s = { ...s, saida: parado ? 0 : Math.min(b.vazio, en.Vreg), setas: { ...s.setas, cargas: estado.tC }, e: { rpm: parado ? 0 : estado.rpm, alternador: z(b.alt), consumo: z(b.consumo), saldo: z(b.saldo), vazio: z(b.vazio), inicio: b.inicio, freq: parado ? 0 : frequencia(estado.rpm), diodos: z(2 * en.Vd * b.alt), farol: b.farolAceso && !off ? (en.farol + en.posicao) / en.Vreg : 0, ventoinha: !b.parado && estado.ventoinha && !off ? en.ventoinha : 0, central: z(b.parado ? en.consumoChave : en.base) } }; }
    agora_ = s; const e = s.e, vv = vistaEm(f), vista = vv.u < 0.5 ? vv.a : vv.b, u = Math.max(reg === 'alternador' ? s.abre : 0, sep('alternador')); vistaAgora = vista; uAgora = u;
    const alvoN = { rpm: e.rpm, alternador: e.alternador, consumo: e.consumo, saldo: e.saldo, vazio: e.vazio, saida: s.saida }; for (const x of Object.keys(alvoN) as (keyof typeof alvoN)[]) tela[x] = indo ? saiu[x] + (alvoN[x] - saiu[x]) * k : alvoN[x];

    // O instante da partida: o da história ou, fora dela, o trem parado com o rotor solto.
    const uP = reg === 'partida' && passoP().ate === passoP().de ? desmonte(f) : sep('partida'), corte = reg === 'partida' ? origem().i === 2 || (origem().i === 3 && estado.falhaP === 'nenhuma') : lv && estado.corte, conta = instPart(naPartida() ? estado.d.tP : 0, estado.falhaP), gira = !parado && lv;
    const sP: AgoraPart = naPartida() ? { ...conta, g: { ...conta.g, rotor: teta / G }, t: estado.d.tP } : { ...conta, g: { ...conta.g, rotor: teta / G, inclina: gira ? SOLTA : conta.g.inclina }, rpmRotor: gira ? estado.rpm : 0, pegou: gira, t: gira ? DURA : 0 };
    const mo: ModoPart = { p: reg === 'partida' ? origem().i : reg === 'cabo' ? -2 : -1, corte, u: uP }, leva = reg === 'partida' || reg === 'cabo' || (lv && sep('sistema') === 0 && !(estado.modo === 'desmontar' && estado.proc) && (estado.partindo || corte || estado.foco === 'partida' && estado.sepAlvo + estado.sep > 0 || estado.ver === 'partida')) && (part.pronta || naPartida());
    const m1 = vistaU(vv.a, estreita()).moto, m2 = vistaU(vv.b, estreita()).moto, opMoto = indo && k < 0.75 && vista === 'a:diodos' ? 0.7 : m1 + (m2 - m1) * vv.u; moto.op += (opMoto - moto.op) * Math.min(1, (estado.quente ? 1 : dt) * 4);

    const curto = (x: NomeU) => (x.startsWith('a:') ? x.slice(2) : x), guiaA = reg === 'alternador';
    est.piso.visible = moto.op > 0.3;                                // sem a moto em volta, a sombra no chão vira uma mancha solta
    viva.pintar({
      regime: reg, s, t: estado.d.tA, vista: curto(vista), a: curto(vv.a), b: curto(vv.b), vu: vv.u, ida, dt, quente: estado.quente, u, monta: guiaA && estado.historia === 'monta', abrindo: lv && estado.foco === 'alternador' && estado.sepAlvo > 0, acende: guiaA && origem().i === 0 && estado.historia === 'onda', so: guiaA && origem().i === 2,
      farol: guiaA ? estado.farol : e.farol > 0, ventoinha: guiaA ? estado.ventoinha : e.ventoinha > 0, falha: estado.falhaA, saldo: tela.saldo, fiosEsperam: indo && saiuAberto && ida.u < 0.7, part: { s: sP, mo, falha: estado.falhaP }, leva, ver: lv ? estado.ver : 'tudo', foco: estado.foco, sep: sep('sistema'),
      tampa: lv && (sep('sistema') > 0 || (estado.modo === 'desmontar' && estado.proc === 'proc.magneto')), mover: estado.modo === 'desmontar' ? estado.mover : {}, semFase: estado.modo === 'desmontar' && estado.feitos.some((x) => x.startsWith('em')), cabo: estado.prologo ? estado.cabo : lv && estado.partindo ? estado.cabo : -1, ligado: !(lv && desligado()), selecionada: estado.selecionada,
    });

    // Câmera: vai com o instante, a menos que a pessoa tenha pegado o desenho.
    const l = livre(), dx = w / 2 - (l.x0 + l.x1) / 2, dy = hh / 2 - (l.y0 + l.y1) / 2; if (indo && !estado.quente) { desvio.x = desvio.dx + (dx - desvio.dx) * k; desvio.y = desvio.dy + (dy - desvio.dy) * k; } else { const a = estado.quente || mudou ? 1 : Math.min(0.5, dt * 12); desvio.x += (dx - desvio.x) * a; desvio.y += (dy - desvio.y) * a; }
    if (!estado.camSolta) {
      const c = vv.u > 0 && vv.a !== vv.b ? arco(doVista(vv.a), doVista(vv.b), vv.u) : doVista(vv.a);
      if (indo && !estado.quente) ida.olhar(c); else { const a = mudou || estado.quente || vv.u > 0 ? 1 : Math.min(1, dt * 6); ctl.target.lerp(c.alvo, a); camera.position.lerp(c.pos, a); camera.up.lerp(c.up, a).normalize(); if (alt.vivas.length && (reg !== 'partida' || part.pronta)) estado.quente = false; }
    } else if (foco) { const de = ctl.target.clone(); ctl.target.lerp(foco, Math.min(1, dt * 6)); camera.position.add(ctl.target).sub(de); if (ctl.target.distanceTo(foco) < 1e-4) foco = null; }
    camera.setViewOffset(w, hh, desvio.x, desvio.y, w, hh); ctl.update(); camera.updateMatrixWorld();

    // Por cima da cena: nomes, medidores e o botão de partida.
    const daPartida = vista.startsWith('p:'), parada = !indo && (daPartida || ((vv.u === 0 || vv.a === vv.b) && (u < 0.02 || u > 0.97))); visNomes = Math.max(0, Math.min(1, visNomes + (estado.nomes && parada ? dt : -2 * dt) / 0.35)); const op = visNomes.toFixed(2);
    for (const d of [...spansA, ...spansU, ...part.sobre]) d.style.opacity = op; tracos.style.opacity = op; if (visNomes > 0) nomear(w, hh, u, vista, sP, mo, f);
    medirA(w, hh, reg === 'livre' && (estado.ver === 'carga' || estado.partindo) ? '' : vista.startsWith('a:') ? vista.slice(2) : '', parada && !(lv && desligado()), dt, l); if (part.pronta) part.medir(w, hh, sP, { ...mo, p: indo ? -2 : mo.p, corte: mo.corte && !indo }, f, lv, l.x1);
    const comBotao = (naPartida() || estado.prologo) && !(reg === 'partida' && uP > 0) && !(reg === 'partida' && passoP().ate === passoP().de), aperta = estado.prologo ? estado.cabo >= 0 : sP.botao; dedo.hidden = !comBotao; dedo.classList.toggle('apertado', aperta); dedo.style.bottom = `${hh - peTopo + 6}px`;
    est.desenhar();
    if (agora - ultimo > 60) {
      ultimo = agora; escrever(s, vista, sP, f, e); const gr = estado.ficha ? undefined : painelGrafico(); graficos.hidden = !gr;
      for (const nome of Object.keys(quadros) as Painel[]) { const q = quadros[nome].d, some = gr !== nome; if (q.hidden !== some) q.hidden = some; if (!some) desenharPainel(nome, s, tela, estado.falhaA); }
    }
    requestAnimationFrame(quadro);
  }
  const painelGrafico = (): Painel | undefined => (estado.modo === 'desmontar' ? undefined : livreDoPasso() ? O_QUE_VER.find((x) => x.v === estado.ver)!.painel : origem().de === 'alternador' ? passoA().painel : undefined);

  // ---------- Painel: Entender ----------
  const pEnt = h('div', { class: 'el-modo' }), caps = h('div', { class: 'el-caps', role: 'group', 'aria-label': 'Capítulos' }), bCap = CAPITULOS.map((c) => { const b = botao(c.titulo, () => vp.ir(c.passos[0])); caps.append(b); return b; });
  const mais = h('details', { class: 'alt-mais' }) as HTMLDetailsElement, maisTxt = h('p'), solto = h('p', { class: 'nota' }, 'Você saiu do roteiro. Para voltar às perguntas, escolha um número.'); mais.append(h('summary', {}, 'Saiba mais'), maisTxt);
  /** No primeiro passo, a corrente da bateria chega ao motor de partida pelo cabo; depois a câmera vai até as engrenagens. */
  const comecarCabo = () => { deslizar(); pedirPartida(); mandaP(PASSOS_P[0].de); Object.assign(estado, { prologo: true, viuCabo: true, cabo: 0, relogio: 0, camSolta: false, falhaP: 'nenhuma' }); rotuloSe(); tocarOuNao(true); };
  function irPara(i: number) {
    deslizar(); fechar3d(); const p = origemDoPasso(i); Object.assign(estado, { passo: i, guiado: true, falhaA: 'nenhuma', falhaP: 'nenhuma', camSolta: false, prologo: false, partindo: false, cabo: -1, relogio: 0, ficha: false, selecionada: '' });
    if (p.de === 'partida') { pedirPartida(); mandaP(PASSOS_P[p.i].de); if (i === 0 && !estado.viuCabo) comecarCabo(); }
    else { const a = PASSOS_A[p.i]; Object.assign(estado, { rpm: a.rpm, antes: a.rpm, farol: true, ventoinha: true, ver: a.ver }); mandaA(a.historia, 0, true); poeRpm(a.rpm); poeGira(true); poeFarol(true); poeVent(true); maisTxt.innerHTML = a.mais; selVer.value = a.ver; }
    mais.open = false; mais.hidden = p.de === 'partida'; selOnde.value = ''; miolo.scrollTop = 0; tocarOuNao(true); arrumar();
  }
  const TODOS = Array.from({ length: 12 }, (_, i) => { const o = origemDoPasso(i); return o.de === 'partida' ? PASSOS_P[o.i] : PASSOS_A[o.i]; });
  const vp = passeio(TODOS.map((p, i) => ({ titulo: p.pergunta, texto: `<span class="alt-r">${p.opcoes.map((o, j) => `<button type="button" class="alt-opcao" data-r="${j}">${o}</button>`).join('')}</span>`, fazer: () => irPara(i) })), () => porModo('mexer'), { numeros: true, sairRot: 'Sair do passeio' });
  vp.el.addEventListener('click', (ev) => {
    const b = (ev.target as HTMLElement).closest<HTMLElement>('button[data-r]'); if (!b) return; const p = TODOS[estado.passo], ok = Number(b.dataset.r) === p.certa, deA = origem().de === 'alternador';
    b.parentElement!.innerHTML = `<span class="responde"><b style="color:${ok ? 'var(--ok)' : 'var(--erro)'}">${ok ? 'Isso.' : 'Não é bem isso.'}</b> ${p.resposta}</span>`; if (deA && !passoA().painel) mais.open = true; if (!deA && !livreDoPasso() && !estado.prologo) { estado.relogio = 0; mandaP(passoP().de); tocarOuNao(true); }
    if (!disp.cheia) palco.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });

  // ---------- Modos ----------
  function porModo(m: Modo) {
    const muda = m !== estado.modo; estado.modo = m;
    if (m === 'entender') { if (vp.el.hidden || !muda) vp.ir(estado.passo); else irPara(estado.passo); return; }
    if (muda || estado.guiado) { deslizar(); const deP = naPartida() && !estado.partindo, v = O_QUE_VER.find((x) => x.v === (estado.ver === 'alternador' || estado.ver === 'diodos' || estado.ver === 'regulador' ? estado.ver : 'tudo'))!; Object.assign(estado, { guiado: false, prologo: false, falhaA: 'nenhuma', falhaP: 'nenhuma', camSolta: false }); if (deP || (estado.historia !== 'onda' && !naPartida())) mandaA('onda', 0, false); if (!estado.partindo && !estado.corte && !estado.sepAlvo) { estado.ver = v.v; estado.vista = v.vista; } if (m === 'desmontar') { estado.ver = 'tudo'; if (estado.proc) verProc(); else if (!estado.corte && !estado.sepAlvo) estado.vista = 'a:baixo'; } selVer.value = estado.ver; selOnde.value = ''; tocarOuNao(true); }
    pedirPartida(); poeRpm(estado.rpm); arrumar();
  }
  /** Mostra no painel só o que é do modo, e acerta marcos, capítulo e botões. */
  function arrumar() {
    const m = estado.modo, cap = capituloDe(estado.passo); for (const [x, b] of Object.entries(bModo)) { b.setAttribute('aria-selected', String(x === m)); b.tabIndex = x === m ? 0 : -1; }
    pFicha.hidden = !estado.ficha; pEnt.hidden = estado.ficha || m !== 'entender'; pMexer.hidden = estado.ficha || m !== 'mexer'; pDesm.hidden = estado.ficha || m !== 'desmontar'; topoEnt.hidden = m !== 'entender'; vp.nav.hidden = m !== 'entender' || estado.ficha;
    if (m === 'mexer') lugarG.append(graficos); else pEnt.insertBefore(graficos, mais);
    bCap.forEach((b, i) => b.setAttribute('aria-pressed', String(i === cap))); [...vp.numeros.children].forEach((b, i) => { (b as HTMLElement).hidden = capituloDe(i) !== cap; }); solto.hidden = estado.guiado || m !== 'entender'; if (m === 'entender' && !estado.guiado) mais.hidden = true;
    aba.textContent = m === 'entender' ? `Passo ${estado.passo + 1} de 12` : m === 'mexer' ? 'Mexer' : 'Desmontar'; rotuloSe(); rotuloPartir(); poeMarcos(); disp.rotulos();
  }
  const topoEnt = h('div', { class: 'el-topo' }); topoEnt.append(caps, vp.numeros);

  // ---------- Montagem da página ----------
  const { perguntas, sobre, cotas, refs, liga: ligacoes } = apoioUnico(), numeros = h('details', { class: 'fatos' }) as HTMLDetailsElement; numeros.append(h('summary', {}, 'Os números de agora'), leit);
  palco.append(disp.cheiaB); colCena.append(barra, palco, linhaT); cab.append(topoEnt, disp.recolher); pEnt.append(vp.el, solto, frase, graficos, mais); pMexer.append(convite); miolo.append(pFicha, pEnt, pMexer, pDesm); painel.append(cab, miolo, vp.nav); tela_.append(modos, colCena, painel);
  visual.append(tela_, numeros, perguntas, sobre, cotas, refs, ligacoes);
  if (import.meta.env.DEV) (window as unknown as Record<string, unknown>).__eletrica = { camera, ctl, estado, livre, reserva: disp.reserva, palco, viva, ida, agora: () => agora_, teta: () => teta, vista: () => vistaAgora };
  if (estado.modo === 'entender') vp.ir(estado.passo); else { estado.vista = 'a:baixo'; porModo(estado.modo); }
  requestAnimationFrame(quadro);
}
