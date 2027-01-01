// Molde das páginas de sistema: três modos (Entender, Mexer, Desmontar) sobre a mesma cena, com a moto translúcida em volta, painel ao lado,
// linha do tempo, tela cheia e celular. Guia: docs/molde-pecas.md. Aqui só entra o que mais de um sistema usa; o que é de um só fica na pasta dele.
// O molde não sabe que tempo é esse: pede à página que ande `dt` e pergunta de onde olhar.
import * as THREE from 'three';
import { h, num } from '../comum';
import { arco, deslize, suave, type Deslizavel, type Olhar } from '../deslize';
import { estudio } from '../estudio';
import { chamadas, passeio, type Chamada } from '../mecanismo';
import { motoFantasma } from '../moto-fantasma';
import { mostrarFicha, procedimentos } from '../tres';
import { botao, linha, marca, slider } from './controles';
import type { Definicao, Modo, P3 } from './definicao';
import { disposicao } from './disposicao';
import { nasMargens, type Livre, type Obstaculo } from './nomes';

/** Milímetros da cena para o ponto do Three.js (m). */
export const V = (p: P3) => new THREE.Vector3(p[0] / 1000, p[1] / 1000, p[2] / 1000);

/** Caminho da câmera num passo: de que fração em diante olha de cada vista. Entre uma e outra, ela anda. */
export function trilho<N extends string>(cam: [number, N][], f: number): { a: N; b: N; u: number } {
  let i = 0; while (i < cam.length - 1 && f >= cam[i + 1][0]) i++;
  return i === cam.length - 1 ? { a: cam[i][1], b: cam[i][1], u: 0 } : { a: cam[i][1], b: cam[i + 1][1], u: suave((f - cam[i][0]) / (cam[i + 1][0] - cam[i][0])) };
}

/** O que o molde guarda. A página acrescenta o que é dela. */
export interface Estado<V extends string, F extends string> {
  modo: Modo; passo: number; /** seguindo o roteiro do passo; falso quando a pessoa escolhe outra coisa sem sair do modo Entender. */ guiado: boolean;
  tocando: boolean; /** um marco foi pedido: o instante vai até ele e para. */ ate: number | null; /** o "e se?" do passo está ligado. */ eSe: boolean; nomes: boolean;
  ver: V; vista: string; foco: F; sepAlvo: number; sep: number; /** qual corte; vazio: nenhum. */ corte: string;
  proc: string; feitos: string[]; mover: Record<string, P3>; selecionada: string; ficha: boolean; /** a pessoa pegou a câmera. */ camSolta: boolean; /** nada apareceu ainda: a primeira imagem salta para o lugar. */ quente: boolean;
}
/** De onde a câmera olha agora: `u` de 0 a 1 entre duas vistas. `moto`: quanto a moto aparece, se não for o que as vistas dizem. `quieta`: os nomes podem aparecer. */
export interface Agora { a: string; b: string; u: number; moto?: number; quieta?: boolean }
export interface Quadro { dt: number; /** trocando de passo. */ indo: boolean; /** quanto da troca já passou, com começo e fim suaves. */ k: number }
export interface QuadroDaVista extends Quadro { v: Agora; /** a mais próxima das duas. */ vista: string }

/** O que a página faz. Em cada quadro, nesta ordem: `andar`, `pintar`, `nomes` e `porCima`; `escrever`, a cada 60 ms. */
export interface Sistema<V extends string, F extends string> {
  /** Peças que deslizam na troca de passo. */ pecas: () => Deslizavel[];
  /** A cena já pode aparecer. */ pronta: () => boolean;
  /** Em que peça se clicou (−1 a 1 na tela). `nome` e `cat`: quando é só uma parte da peça. */ acerta: (x: number, y: number) => { id: string; nome?: string; cat?: string; ponto: THREE.Vector3 } | null;
  /** O tempo anda `dt`, e a página diz de onde olhar. */ andar: (q: Quadro) => Agora;
  pintar: (q: QuadroDaVista) => void;
  /** Os nomes desta vista; `geral` traz os da definição. */ nomes: (q: QuadroDaVista, geral: (pode?: (id: string) => boolean) => Chamada[]) => Chamada[];
  /** Por cima da cena. `op`: quanto os nomes aparecem; `quieta`: nada está trocando. */ porCima: (q: QuadroDaVista, op: string, quieta: boolean) => void;
  escrever: (vista: string) => void;
  /** Quanto da peça se vê, e quanto ela andou: decide o nome dela. */ peca: (id: string) => { visivel: boolean; desvio?: THREE.Vector3 };
  /** O valor da peça agora, para a ficha. */ valor: (id: string) => string | null;
  /** Antes de uma troca: guardar o que também desliza (números, controles). */ guardar: () => void;
  entrar: (passo: number) => void; responder: (passo: number) => void; /** ligou ou desligou o "e se?". */ aoESe: () => void;
  /** Acabou o roteiro: volta ao estado livre. */ soltar: () => void;
  /** Uma escolha na barra da cena ou um corte. */ aoEscolher: (e: { ver?: V; separar?: F; corte?: string }) => void;
  aoModo: (m: Modo, antes: { ver: V; vista: string }) => void; aoArrumar: () => void;
  /** Alguém arrastou o controle sob a cena (0 a 1). */ arrastar: (x: number) => void;
  marcos: () => [texto: string, fazer: () => void][];
}

export function pagina<V extends string, F extends string, X extends object>(el: HTMLElement, def: Definicao<V, F>, opc: {
  inicio: { modo: Modo; passo: number }; palco: Parameters<typeof estudio>[1]; /** raio (m) da janela aberta na moto translúcida. */ janela?: number; estado: X;
}) {
  const TOTAL = def.perguntas.length, TUDO = def.oQueVer[0]; let sis!: Sistema<V, F>;
  el.append(h('h2', {}, def.titulo));
  const visual = h('div', { class: 'visual' }), palco = h('div', { class: 'palco3d' }), rotulos = h('div', { class: 'rotulos3d guia' }), pe = h('div', { class: 'sis-pe' }); palco.append(rotulos, pe); el.append(visual);
  const est = estudio(palco, opc.palco), { camera, ctl } = est; ctl.zoomToCursor = true;
  const moto = motoFantasma(est.cena, V(def.moto.origem), def.moto.giro); moto.janela = opc.janela ?? 0;
  const base: Estado<V, F> = {
    ...opc.inicio, guiado: opc.inicio.modo === 'entender', tocando: true, ate: null, eSe: false, nomes: true, ver: TUDO.v, vista: TUDO.vista, foco: def.separar[0].v, sepAlvo: 0, sep: 0, corte: '',
    proc: '', feitos: [], mover: {}, selecionada: '', ficha: false, camSolta: false, quente: true,
  }, estado: Estado<V, F> & X = Object.assign(base, opc.estado);
  const livreDoPasso = () => estado.modo !== 'entender' || !estado.guiado, acheVer = (v: V) => def.oQueVer.find((x) => x.v === v)!;
  const ida = deslize(camera, ctl), desvio = { x: 0, y: 0, dx: 0, dy: 0 };
  /** Guarda onde tudo está e começa a troca. Chame antes de mudar o estado. */
  const deslizar = () => { if (estado.quente) return; ida.guardar(sis.pecas()); sis.guardar(); desvio.dx = desvio.x; desvio.dy = desvio.y; };

  // ---------- Disposição: modos, barra da cena, linha do tempo e painel ----------
  const l0 = h('div', { class: 'sis-tempo' }), aba = h('span', { class: 'sis-aba' }), disp = disposicao(el, aba, { lugarDoBotao: l0, rotulo: 'Painel do modo' }), { tela, colCena, linhaT, painel, cab, miolo } = disp;
  const barra = h('div', { class: 'sis-barra' }), modos = h('div', { class: 'sis-modos', role: 'tablist', 'aria-label': 'O que fazer' }), bModo = {} as Record<Modo, HTMLButtonElement>;
  for (const [m, t] of [['entender', 'Entender'], ['mexer', 'Mexer'], ['desmontar', 'Desmontar']] as [Modo, string][]) { const b = bModo[m] = botao(t, () => porModo(m)); b.setAttribute('role', 'tab'); b.title = def.paraQue[m]; modos.append(b); }
  modos.addEventListener('keydown', (ev) => { const L = Object.values(bModo), i = L.indexOf(document.activeElement as HTMLButtonElement), d = ev.key === 'ArrowRight' ? 1 : ev.key === 'ArrowLeft' ? -1 : 0; if (d && i >= 0) { ev.preventDefault(); const b = L[(i + d + 3) % 3]; b.focus(); b.click(); } });
  const seletor = (rot: string, itens: [string, string][], f: (v: string) => void, onde: HTMLElement) => { const lab = h('label'), s = document.createElement('select'); s.innerHTML = itens.map(([v, t]) => `<option value="${v}">${t}</option>`).join(''); s.addEventListener('change', () => f(s.value)); lab.append(h('span', {}, rot), s); onde.append(lab); return s; };
  const selOnde = seletor('De onde olhar', [['', 'Automático'], ...def.deOnde], (v) => { if (!v) { estado.camSolta = false; if (livreDoPasso()) { deslizar(); estado.vista = acheVer(estado.ver).vista; } return; } soltarPasso(); deslizar(); fechar3d(); estado.vista = v; estado.camSolta = false; if (acheVer(estado.ver).perto) escolherVer(TUDO.v); }, barra);
  const selVer = seletor('O que ver', def.oQueVer.map((x): [string, string] => [x.v, x.t]), (v) => { soltarPasso(); porVer(v as V); }, barra), escolherVer = (v: V) => { estado.ver = v; selVer.value = v; };
  const sepCx = h('div', { class: 'sis-sep' }), selFoco = seletor('Separar', def.separar.map((x): [string, string] => [x.v, x.t]), (v) => { soltarPasso(); const abriu = estado.sepAlvo; porSep(0); estado.foco = v as F; porSep(abriu); }, sepCx);
  const poeSep = slider('Quanto separar', 0, 1, 0.01, 0, (x) => `${num(x * 100, 0)} %`, (x) => { soltarPasso(); porSep(x); }, sepCx); barra.append(sepCx);
  /** Sai do roteiro do passo sem sair do modo: a partir daí, manda o que a pessoa escolher. */
  function soltarPasso() { if (livreDoPasso()) return; deslizar(); Object.assign(estado, { guiado: false, eSe: false, ver: selVer.value, vista: acheVer(selVer.value as V).vista, camSolta: false }); sis.soltar(); tocarOuNao(true); arrumar(); }
  const fechar3d = () => { if (estado.corte || estado.sepAlvo) { porCorte(''); estado.sepAlvo = 0; poeSep(0); } };
  function porVer(v: V) { deslizar(); fechar3d(); Object.assign(estado, { ver: v, vista: acheVer(v).vista, camSolta: false }); selVer.value = v; selOnde.value = ''; sis.aoEscolher({ ver: v }); arrumar(); }
  function porSep(x: number) {
    if (x > 0 !== estado.sepAlvo > 0) { deslizar(); porCorte(''); estado.camSolta = false; if (x > 0) { sis.aoEscolher({ separar: estado.foco }); estado.vista = def.separar.find((s) => s.v === estado.foco)!.vista; escolherVer(TUDO.v); } else estado.vista = acheVer(estado.ver).vista; selOnde.value = ''; }
    estado.sepAlvo = x; poeSep(x); arrumar();
  }

  // ---------- Linha do tempo ----------
  const rotTempo = h('label'), saidaTempo = h('output'), tempo = document.createElement('input'); Object.assign(tempo, { type: 'range', min: '0', max: '1', step: '0.001' }); const nomeTempo = h('span', {}, def.linha); rotTempo.append(nomeTempo, saidaTempo, tempo);
  tempo.addEventListener('input', () => { estado.ate = null; sis.arrastar(Number(tempo.value)); tocarOuNao(false); });
  const tocar = botao('Pausar', () => { estado.ate = null; tocarOuNao(!estado.tocando); }), tocarOuNao = (x: boolean) => { estado.tocando = x; tocar.textContent = x ? 'Pausar' : 'Tocar'; };
  const marcos = linha(), eSe = botao('', () => { deslizar(); estado.eSe = !estado.eSe; sis.aoESe(); rotuloSe(); tocarOuNao(true); });
  const rotuloSe = () => { const f = def.perguntas[estado.passo].eSe; eSe.hidden = !f || livreDoPasso(); if (f) eSe.textContent = estado.eSe ? 'Voltar ao normal' : f; };
  const l1 = linha(); l0.prepend(tocar, rotTempo); l1.append(marcos, eSe); linhaT.append(l0, l1);
  /** Onde está o controle sob a cena, e o que se diz dele. Enquanto a pessoa segura o controle, ele não foge. */
  /** `rotulo`: quando a barra passa a mostrar outra coisa que não a de sempre. */
  const porTempo = (x: number, texto: string, rotulo = def.linha) => { if (nomeTempo.textContent !== rotulo) nomeTempo.textContent = rotulo; if (document.activeElement !== tempo || estado.tocando) tempo.value = String(x); saidaTempo.textContent = texto; };

  // ---------- Painel de cada modo ----------
  const dica = (m: Modo) => h('p', { class: 'nota sis-dica' }, def.paraQue[m]), pMexer = h('div', { class: 'sis-modo' }); pMexer.append(dica('mexer'));
  const marcaNomes = (onde: HTMLElement) => marca('Nomes das peças', true, (x) => { estado.nomes = x; }, onde);
  const pDesm = h('div', { class: 'sis-modo' }), ext = h('div', { class: 'comando3d' }), proc = h('div', { class: 'procedimento' });
  const chCorte = new Map(def.cortes.map((c) => [c.v, marca(c.t, false, (x) => poeCorte(c, x), ext)]));
  function poeCorte(c: { v: string; vista: string }, x: boolean) { deslizar(); if (x) { estado.sepAlvo = 0; poeSep(0); sis.aoEscolher({ corte: c.v }); } porCorte(x ? c.v : ''); Object.assign(estado, { camSolta: false, vista: x ? c.vista : TUDO.vista }); escolherVer(TUDO.v); selOnde.value = ''; }
  const porCorte = (v: string) => { estado.corte = v; for (const [x, poe] of chCorte) poe(x === v); };
  pDesm.append(dica('desmontar'), proc, ext, h('p', { class: 'nota' }, 'Para separar tudo de uma vez, use "Separar", na barra da cena.'));
  procedimentos(proc, def.pecas, (passo, desfazer) => {
    if (desfazer) estado.feitos = estado.feitos.filter((x) => x !== passo.id); else estado.feitos.push(passo.id); andou.set(passo.id, def.mover(passo));
    const soma: Record<string, P3> = {}; for (const f of estado.feitos) for (const [id, d] of Object.entries(andou.get(f)!)) { const a = soma[id] ?? [0, 0, 0]; soma[id] = [a[0] + d[0], a[1] + d[1], a[2] + d[2]]; } estado.mover = soma;
    if (!desfazer) verProc();
  }, (id) => { estado.selecionada = id; });
  const andou = new Map<string, Record<string, P3>>();
  proc.hidden = proc.querySelectorAll('option').length < 2;           // sem procedimento do manual, só separar e cortar
  const verProc = () => { const v = def.vistaDoProc(estado.proc, estado.feitos); if (v !== estado.vista) { deslizar(); estado.vista = v; estado.camSolta = false; selOnde.value = ''; } };
  proc.addEventListener('change', (ev) => { if ((ev.target as HTMLElement).tagName !== 'SELECT') return; fechar3d(); estado.proc = (ev.target as HTMLSelectElement).value; escolherVer(TUDO.v); estado.selecionada = ''; verProc(); });
  proc.addEventListener('click', (ev) => { if ((ev.target as HTMLElement).dataset.recomecar !== undefined) verProc(); });

  // ---------- Painel: ficha da peça, em qualquer modo ----------
  const pFicha = h('div', { class: 'sis-ficha' }), ficha = h('div', { class: 'ficha' }), clicou = h('p', { class: 'nota' }); pFicha.append(botao('‹ Voltar', () => { estado.ficha = false; estado.selecionada = ''; arrumar(); }), clicou, ficha);
  let fichaDe = ''; const poeFicha = () => { const v = sis.valor(estado.selecionada), k = `${estado.selecionada}|${v}`; if (k === fichaDe) return; fichaDe = k;
    const so = def.soNoCatalogo?.[estado.selecionada]; if (!so) { mostrarFicha(ficha, estado.selecionada, v, (id) => selecionar(id), def.pecas); return; }
    ficha.innerHTML = `<h3>${so.nome}</h3><p>${so.funcao}</p>${v ? `<p class="agora"><strong>Agora:</strong> ${v}</p>` : ''}<p class="meta"><a href="#CAT/${estado.selecionada}">Ficha completa no catálogo</a></p>`;
  };
  function selecionar(id: string, nome?: string, cat?: string) {
    estado.selecionada = id; estado.ficha = true; fichaDe = ''; clicou.innerHTML = nome ? `Você clicou em: <strong>${nome}</strong>, que faz parte desta peça.${cat ? ` <a href="#CAT/${cat}">Ver no catálogo</a>.` : ''}` : ''; clicou.hidden = !nome; poeFicha(); arrumar(); miolo.scrollTop = 0; if (painel.classList.contains('recolhido')) disp.recolher.click();
  }
  // Clique (sem arrastar) abre a ficha; duplo clique centraliza no ponto.
  let baixou = { x: 0, y: 0, dentro: false }, foco: THREE.Vector3 | null = null; const tela3d = est.renderer.domElement, ndc = (ev: MouseEvent): [number, number] => { const b = tela3d.getBoundingClientRect(); return [((ev.clientX - b.left) / b.width) * 2 - 1, 1 - ((ev.clientY - b.top) / b.height) * 2]; };
  tela3d.addEventListener('pointerdown', (ev) => { baixou = { x: ev.clientX, y: ev.clientY, dentro: true }; });
  tela3d.addEventListener('pointermove', (ev) => { if (baixou.dentro && Math.hypot(ev.clientX - baixou.x, ev.clientY - baixou.y) > 4) { estado.camSolta = true; foco = null; } });
  tela3d.addEventListener('pointerup', (ev) => { const parado = baixou.dentro && Math.hypot(ev.clientX - baixou.x, ev.clientY - baixou.y) <= 4; baixou.dentro = false; if (!parado) return; const a = sis.acerta(...ndc(ev)); if (a) selecionar(a.id, a.nome, a.cat); });
  tela3d.addEventListener('wheel', () => { estado.camSolta = true; foco = null; }, { passive: true });
  tela3d.addEventListener('dblclick', (ev) => { const a = sis.acerta(...ndc(ev)); if (a) { foco = a.ponto.clone(); estado.camSolta = true; } });

  // ---------- Textos que mudam com o instante ----------
  const cache = new Map<Element, string>(), poe = (x: Element, t: string) => { if (cache.get(x) !== t) { cache.set(x, t); x.innerHTML = t; } };
  const cRot = h('div'), cLeg = h('div'); pe.append(cRot, cLeg); cRot.innerHTML = '<span class="r" style="font-variant-numeric:tabular-nums"></span><div class="sis-regua"><i></i></div>'; const rTxt = cRot.querySelector('.r')!, rBarra = cRot.querySelector('i')!;
  /** Pé da cena: o texto e a régua (0 a 1), e a legenda de cores. */
  const porPe = (texto: string, regua: string, legenda: string) => { poe(rTxt, texto); rBarra.style.width = regua; poe(cLeg, legenda); };
  const leit = h('dl', { class: 'leituras f5 responde' }), numeros = h('details', { class: 'fatos' }) as HTMLDetailsElement; numeros.append(h('summary', {}, 'Os números de agora'), leit);
  const emLista = (l: [string, string][]) => l.map(([x, y]) => `<div><dt>${x}</dt><dd>${y}</dd></div>`).join('');

  // ---------- Câmera e área livre ----------
  /** Tira à direita da cena que a página guarda para si (px): uma lente, um gráfico. A câmera e os nomes ficam fora dela. */
  const margem: { dir: number; /** quadros da página sobre a cena: os nomes não ficam em cima deles. */ quadros: Obstaculo[] } = { dir: 0, quadros: [] };
  const TAN = Math.tan((15 * Math.PI) / 180), estreita = () => larg < 560;
  // Medidas da tela lidas uma vez por quadro: ler depois de escrever obriga o navegador a refazer a disposição a cada leitura.
  let larg = palco.clientWidth, alt = palco.clientHeight, peTopo = 0, topo_ = 0;
  const topoAgora = () => { if (!disp.cheia) return 0; const p = palco.getBoundingClientRect().top; return Math.max(...[modos, barra].map((x) => (x.offsetParent ? x.getBoundingClientRect().bottom - p : 0))) + 4; };
  const lerTela = () => { larg = palco.clientWidth; alt = palco.clientHeight; peTopo = pe.offsetTop; topo_ = topoAgora(); };
  const livre = (): Livre => ({ x0: 8, x1: larg - disp.reserva.dir - margem.dir - 8, y0: topo_ + (estreita() && estado.nomes ? 62 : 8), y1: peTopo - 6 });
  const doVista = (x: string): Olhar => {
    const l = livre(), v = def.vistas(x, estreita()), pxmm = Math.min((l.x1 - l.x0) / v.w, Math.max(80, l.y1 - l.y0) / v.h), dist = alt / (2 * TAN * pxmm), alvo = V(v.a);
    return { alvo, pos: alvo.clone().addScaledVector(new THREE.Vector3(...v.d).normalize(), dist / 1000), up: v.up ? new THREE.Vector3(v.up[0], v.up[1], v.up[2] ?? 0) : new THREE.Vector3(0, 1, 0) };
  };

  // ---------- Nomes ----------
  const spans: HTMLElement[] = [], nome = (t: string, classe = '') => { const d = h('span', classe ? { class: classe } : {}, t); d.style.display = 'none'; rotulos.append(d); spans.push(d); return d; };
  let gerais: HTMLElement[] = [], visNomes = 0; const tracar = chamadas(palco), tracos = palco.querySelector<SVGElement>('svg.chamadas')!, pa = new THREE.Vector3();
  const liga = (d: HTMLElement, sim: boolean) => { const x = sim ? '' : 'none'; if (d.style.display !== x) d.style.display = x; };
  /** Um ponto da cena vira o nome dele na tela; nada, se ficar fora da área livre. */
  const projeta = (d: HTMLElement, p: THREE.Vector3): Chamada[] => { pa.copy(p).project(camera); const x = ((pa.x + 1) / 2) * larg, y = ((1 - pa.y) / 2) * alt, l = livre(); return pa.z > 1 || x < 0 || x > l.x1 + 8 || y < topo_ || y > l.y1 ? [] : [{ el: d, x, y }]; };
  const geral = (pode?: (id: string) => boolean) => def.nomes.flatMap((n, i) => {
    if (pode && !pode(n.id)) return []; const em = V(n.em), sel = n.id === estado.selecionada, p = sis.peca(n.id); gerais[i].classList.toggle('sel', sel);
    if (!sel && (!(n.g || camera.position.distanceTo(em) < 0.9) || (estreita() && !n.m) || !p.visivel)) return [];
    return projeta(gerais[i], p.desvio ? em.add(p.desvio) : em);
  });
  function nomear(q: QuadroDaVista) {
    const lista = sis.nomes(q, geral), l = livre(), vivos = new Set(lista.map((c) => c.el)); for (const d of spans) liga(d, vivos.has(d));   // só escreve o que mudou: apagar e reacender tudo custava uma disposição inteira por quadro
    if (estreita()) tracar(lista, l.x1 - 46, disp.cheia ? 52 : 8);   // em tela cheia, abaixo dos botões de modo
    else nasMargens(lista, l.x1 + 8, l.y1, tracos, Math.max(topo_ - 4, disp.cheia ? 74 : 26), topo_ - 20, margem.quadros);
  }

  // ---------- Quadro: tudo sai do instante ----------
  let t0 = performance.now(), ultimo = 0, temaAntes = '';
  function quadro(agora: number) {
    if (!el.isConnected) { est.descartar(); document.documentElement.classList.remove('sis-trava'); return; }
    if (!palco.clientWidth || !palco.clientHeight) { requestAnimationFrame(quadro); return; }   // palco ainda sem tamanho: a conta da câmera daria infinito
    const dt = Math.max(0, Math.min((agora - t0) / 1000, 0.25)); t0 = agora; const mudou = est.medir(); disp.reservar(dt, mudou || estado.quente); lerTela(); const w = larg, hh = alt, tema = document.documentElement.dataset.tema ?? ''; if (tema !== temaAntes) { temaAntes = tema; moto.tema(tema === 'escuro'); }
    ida.avancar(dt); const indo = ida.indo, k = ida.k;
    { const x = estado.sep + (estado.sepAlvo - estado.sep) * Math.min(1, dt * 5); estado.sep = Math.abs(x - estado.sepAlvo) < 0.002 ? estado.sepAlvo : x; }
    const vv = sis.andar({ dt, indo, k }), q: QuadroDaVista = { dt, indo, k, v: vv, vista: vv.u < 0.5 ? vv.a : vv.b }; vistaAgora = q.vista;
    const m1 = def.vistas(vv.a, estreita()).moto, m2 = def.vistas(vv.b, estreita()).moto, opMoto = vv.moto ?? m1 + (m2 - m1) * vv.u; moto.op += (opMoto - moto.op) * Math.min(1, (estado.quente ? 1 : dt) * 4);
    est.piso.visible = moto.op > 0.3;                                // sem a moto em volta, a sombra no chão vira uma mancha solta
    sis.pintar(q);

    // Câmera: vai com o instante, a menos que a pessoa tenha pegado o desenho.
    const l = livre(), dx = w / 2 - (l.x0 + l.x1) / 2, dy = hh / 2 - (l.y0 + l.y1) / 2; if (indo && !estado.quente) { desvio.x = desvio.dx + (dx - desvio.dx) * k; desvio.y = desvio.dy + (dy - desvio.dy) * k; } else { const a = estado.quente || mudou ? 1 : Math.min(0.5, dt * 12); desvio.x += (dx - desvio.x) * a; desvio.y += (dy - desvio.y) * a; }
    if (!estado.camSolta) {
      const c = vv.u > 0 && vv.a !== vv.b ? arco(doVista(vv.a), doVista(vv.b), vv.u) : doVista(vv.a);
      if (indo && !estado.quente) ida.olhar(c); else { const a = mudou || estado.quente || vv.u > 0 ? 1 : Math.min(1, dt * 6); ctl.target.lerp(c.alvo, a); camera.position.lerp(c.pos, a); camera.up.lerp(c.up, a).normalize(); if (sis.pronta()) estado.quente = false; }
    } else if (foco) { const de = ctl.target.clone(); ctl.target.lerp(foco, Math.min(1, dt * 6)); camera.position.add(ctl.target).sub(de); if (ctl.target.distanceTo(foco) < 1e-4) foco = null; }
    camera.setViewOffset(w, hh, desvio.x, desvio.y, w, hh); ctl.update(); camera.updateMatrixWorld();

    const quieta = !indo && (vv.quieta ?? (vv.u === 0 || vv.a === vv.b)); visNomes = Math.max(0, Math.min(1, visNomes + (estado.nomes && quieta ? dt : -2 * dt) / 0.35)); const op = visNomes.toFixed(2);
    for (const d of spans) d.style.opacity = op; tracos.style.opacity = op; if (visNomes > 0) nomear(q);
    sis.porCima(q, op, quieta);
    est.desenhar();
    if (agora - ultimo > 60) { ultimo = agora; sis.escrever(q.vista); if (estado.ficha) poeFicha(); }
    requestAnimationFrame(quadro);
  }
  let vistaAgora = estado.vista;

  // ---------- Painel: Entender ----------
  const pEnt = h('div', { class: 'sis-modo' }), topo = h('div', { class: 'sis-topo' }), frase = h('p', { class: 'sis-frase responde', 'aria-live': 'polite' });
  const mais = h('details', { class: 'sis-mais' }) as HTMLDetailsElement, maisTxt = h('p'), solto = h('p', { class: 'nota' }, 'Você saiu do roteiro. Para voltar às perguntas, escolha um número.'); mais.append(h('summary', {}, 'Saiba mais'), maisTxt);
  function irPara(i: number) {
    const p = def.perguntas[i]; deslizar(); fechar3d(); Object.assign(estado, { passo: i, guiado: true, eSe: false, camSolta: false, ficha: false, selecionada: '' }); if (p.ver) escolherVer(p.ver);
    sis.entrar(i); if (p.mais) maisTxt.innerHTML = p.mais; mais.open = false; mais.hidden = !p.mais; selOnde.value = ''; miolo.scrollTop = 0; tocarOuNao(true); arrumar();
  }
  const vp = passeio(def.perguntas.map((p, i) => ({ titulo: p.pergunta, texto: `<span class="sis-r">${p.opcoes.map((o, j) => `<button type="button" class="sis-opcao" data-r="${j}">${o}</button>`).join('')}</span>`, fazer: () => irPara(i) })), () => porModo('mexer'), { numeros: true, sairRot: 'Sair do passeio' });
  vp.el.addEventListener('click', (ev) => {
    const b = (ev.target as HTMLElement).closest<HTMLElement>('button[data-r]'); if (!b) return; const p = def.perguntas[estado.passo], ok = Number(b.dataset.r) === p.certa;
    b.parentElement!.innerHTML = `<span class="responde"><b style="color:${ok ? 'var(--ok)' : 'var(--erro)'}">${ok ? 'Isso.' : 'Não é bem isso.'}</b> ${p.resposta}</span>`; sis.responder(estado.passo);
    if (!disp.cheia) palco.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });
  topo.append(vp.numeros);

  // ---------- Modos ----------
  function porModo(m: Modo) {
    const muda = m !== estado.modo, antes = { ver: estado.ver, vista: estado.vista }; estado.modo = m;
    if (m === 'entender') { if (vp.el.hidden || !muda) vp.ir(estado.passo); else irPara(estado.passo); return; }
    if (muda || estado.guiado) {
      deslizar(); Object.assign(estado, { guiado: false, eSe: false, camSolta: false }); sis.soltar(); const v = acheVer(estado.ver).perto ? acheVer(estado.ver) : TUDO, inteira = !estado.corte && !estado.sepAlvo;
      if (inteira) { estado.ver = v.v; estado.vista = v.vista; } if (m === 'desmontar') { estado.ver = TUDO.v; if (estado.proc) verProc(); else if (inteira) estado.vista = TUDO.vista; }
      selVer.value = estado.ver; selOnde.value = ''; tocarOuNao(true);
    }
    sis.aoModo(m, antes); arrumar();
  }
  /** Mostra no painel só o que é do modo, e acerta marcos e botões. */
  /** Abre num ponto que não é o começo do passeio: em Mexer, com uma vista ou com um conjunto separado. Chame depois de `comecar`. */
  function abrirEm({ ver, separar }: { ver?: V; separar?: F }) { porModo('mexer'); if (ver) porVer(ver); if (separar) { estado.foco = separar; selFoco.value = separar; porSep(1); } }
  function arrumar() {
    const m = estado.modo; for (const [x, b] of Object.entries(bModo)) { b.setAttribute('aria-selected', String(x === m)); b.tabIndex = x === m ? 0 : -1; }
    pFicha.hidden = !estado.ficha; pEnt.hidden = estado.ficha || m !== 'entender'; pMexer.hidden = estado.ficha || m !== 'mexer'; pDesm.hidden = estado.ficha || m !== 'desmontar'; topo.hidden = m !== 'entender'; vp.nav.hidden = m !== 'entender' || estado.ficha;
    solto.hidden = estado.guiado || m !== 'entender'; if (m === 'entender' && !estado.guiado) mais.hidden = true;
    aba.textContent = m === 'entender' ? `Passo ${estado.passo + 1} de ${TOTAL}` : bModo[m].textContent; rotuloSe(); sis.aoArrumar(); marcos.replaceChildren(...sis.marcos().map(([t, f]) => botao(t, f))); disp.rotulos();
  }

  /** Monta a página e começa. `embaixo`: o que vem depois da cena (fontes, medidas, ligações). */
  function comecar(s: Sistema<V, F>, embaixo: HTMLElement[]) {
    sis = s; gerais = def.nomes.map((n) => { const d = nome(n.t); d.addEventListener('click', () => selecionar(n.id)); return d; });
    palco.append(disp.cheiaB); colCena.append(barra, palco, linhaT); cab.append(topo, disp.recolher); pEnt.append(vp.el, solto, frase, mais); pMexer.append(botao(`Fazer o passeio em ${TOTAL} perguntas`, () => { porModo('entender'); }));
    miolo.append(pFicha, pEnt, pMexer, pDesm); painel.append(cab, miolo, vp.nav); tela.append(modos, colCena, painel); visual.append(tela, numeros, ...embaixo);
    if (import.meta.env.DEV) (window as unknown as Record<string, unknown>).__sistema = { camera, ctl, estado, livre, reserva: disp.reserva, margem, palco, ida, sistema: s, vista: () => vistaAgora };
    if (estado.modo === 'entender') vp.ir(estado.passo); else { estado.vista = TUDO.vista; porModo(estado.modo); }
    requestAnimationFrame(quadro);
  }
  return {
    est, margem, /** a moto translúcida. */ moto, estado, ida, palco, rotulos, /** painéis e lugares em que a página põe o que é dela. */ topo, pEnt, pMexer, numeros, leit, frase, mais, perguntas: vp,
    deslizar, fechar3d, arrumar, porModo, escolherVer, soltarOnde: () => { selOnde.value = ''; }, tocarOuNao, livreDoPasso, estreita, livre, topoLivre: () => topo_, medidas: () => ({ w: larg, h: alt, peTopo }),
    seletor, marcaNomes, nome, projeta, selecionar, poe, porPe, porTempo, emLista, comecar, abrirEm, /** liga um corte sem trocar de modo. */ cortarEm: (v: string) => { const c = def.cortes.find((x) => x.v === v); if (c && estado.corte !== v) poeCorte(c, true); arrumar(); },
  };
}
