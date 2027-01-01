// Válvulas no molde das páginas de sistema (P63.5): da corrente ao comando, do ressalto à válvula, a mola que fecha, os quatro tempos e a folga.
// A disposição, a câmera, os modos e o laço de quadro são do molde (./sistema/pagina.ts); peças, contas e textos vêm de ./valvulas.
// Quem manda é o ângulo do ciclo: 720 graus do virabrequim, uma volta do comando. Tudo o que se move sai de ../pecas/valv-viva.ts.
import * as THREE from 'three';
import { h, num } from './comum';
import { DENTES_COMANDO, DENTES_VIRABREQUIM, LADOS, TEMPOS, type P2, type P3 } from '../pecas/valv-viva';
import { linha, slider } from './sistema/controles';
import { pagina, trilho, type Agora, type Quadro, type QuadroDaVista } from './sistema/pagina';
import { apoioValvulas, CORES, grafico, quadros } from './valvulas/apoio';
import { cenaValvulas, type Lente, type Olhar } from './valvulas/cena';
import { AMPLIA, anguloEm, batidaDe, cartoes, casoDe, CASOS, doComando, DURACAO, folgaEm, fraseFolga, fraseMarcas, fraseTempos, leituras, momento, momentoDa, RPM_LENTA, RPM_MAX, tempoDe, tocou, valorDaPeca, volta, type CasoFolga } from './valvulas/conta';
import { CURSO_T, EIXO_T, estadoEm, SEPARADO_T, faseEm, fraseT, PASSO_T, PRONTO, T as TEMPO_T, X_PLACA } from '../pecas/tensor-vivo';
import { DEFINICAO, PASSOS, type FocoV, type VerV } from './valvulas/definicao';
import { COR } from './valvulas/pecas';
import { moldura, visor } from './valvulas/visor';

/** Quantas vezes a lente do passo da folga aumenta. */
const ZOOM = 100;
/** Passo 1: quando a câmera chega perto (s), e quanto a força leva para subir. */
const DE_PERTO = 7.6, SOBE = 5;
/** O que a página guarda além do que é do molde. */
const dasValvulas = () => ({ rpm: RPM_LENTA, lenta: 100, relogio: 0, /** dentes que a corrente pulou. */ salto: 0, /** caso da folga escolhido; nulo: os quatro, em roteiro. */ caso: null as CasoFolga | null, tFolga: 0, /** segundos da montagem do tensor. */ tT: 0, /** girar até este ângulo e parar. */ giraAte: null as number | null });
const LUGAR_CASO: Record<CasoFolga, number> = { fria: 0.8, quente: 3.8, semFolga: 12, demais: 0.8 };

/** `trecho`: `tensor` abre no tensor em corte; `tensor/separado`, com ele separado. */
export function montarF5Valvulas(el: HTMLElement, trecho = '') {
  const pg = pagina<VerV, FocoV, ReturnType<typeof dasValvulas>>(el, DEFINICAO, { inicio: { modo: 'entender', passo: 0 }, palco: { chao: -4, perto: 0.012, longe: 16, pisoFundo: false, sombraMeia: 0.24, sombraCentro: [0, 0.5, -0.81] }, estado: dasValvulas() }), { est, estado, livreDoPasso, poe } = pg;
  const cena = cenaValvulas(est), passo = () => PASSOS[estado.passo], historia = () => (livreDoPasso() ? '' : passo().historia); cena.criarNomes((t) => pg.nome(t), (id) => pg.selecionar(id));
  let f = PASSOS[0].roteiro[0][1], fc = 0, de: number | null = null, salto = 0, g = { ...CASOS.fria }, lente: (Lente & { fundo: string; setas: boolean }) | null = null;

  // ---------- Painel: Mexer ----------
  const cont = h('div', { class: 'comando3d' }), nav = linha(); cont.append(nav);
  slider('Rotação do motor', 1000, RPM_MAX, 100, estado.rpm, (x) => `${num(x, 0)} voltas por minuto`, (x) => { estado.rpm = x; }, cont);
  pg.seletor('Câmera lenta', [['50', '50 vezes'], ['100', '100 vezes'], ['400', '400 vezes']], (v) => { estado.lenta = Number(v); }, nav).value = '100';
  const saltoCx = h('div'); const poeSalto = slider('Dentes que a corrente pulou', 0, 3, 1, 0, (x) => (x === 0 ? 'nenhum' : x === 1 ? '1 dente' : `${num(x, 0)} dentes`), (x) => { estado.salto = x; f = 360; estado.giraAte = null; pg.tocarOuNao(false); }, saltoCx); cont.append(saltoCx); pg.marcaNomes(cont);
  const frase = h('p', { class: 'sis-frase', style: 'order:0' }), quad = h('div', { class: 'cb-grafico' }), cart = h('dl', { class: 'leituras f5' }), graf = h('div', { class: 'cb-grafico' }), leit = h('dl', { class: 'leituras f5' }), cores = h('p', { class: 'nota' }); cores.innerHTML = CORES; pg.pMexer.append(cont, frase, quad, cart, graf, leit, cores);
  const extra = h('div', { class: 'cb-grafico' }); extra.hidden = true; const vis = visor(), mol = moldura(); pg.palco.append(vis.el, mol.svg, mol.el);

  // ---------- O que se mostra ----------
  const DO_PASSO: Record<string, Olhar> = { corrente: 'conjunto', metade: 'metade', empurra: 'ressalto', mola: 'ressalto', tempos: 'tempos', folga: 'ressalto', semFolga: 'folga', marcas: 'marcas' };
  const olhar = (): Olhar => (livreDoPasso() ? (estado.corte ? (estado.corte as Olhar) : estado.ver) : DO_PASSO[passo().historia]);
  const naFolga = () => (livreDoPasso() ? estado.ver === 'folga' && !estado.corte && estado.sepAlvo === 0 : historia() === 'semFolga'), noTensor = () => livreDoPasso() && !estado.corte && estado.sepAlvo === 0 && estado.ver === 'tensor', roteiro = () => (estado.eSe && passo().roteiroSe) || passo().roteiro, respondeu = () => !pg.pEnt.querySelector('[data-r]');

  // ---------- Quadro: o motor anda ----------
  function andar({ dt, indo, k }: Quadro): Agora {
    const lv = livreDoPasso(), p = passo(), pronta = cena.pronta() && !indo, anda = estado.tocando && pronta; salto += Math.sign(estado.salto - salto) * Math.min(Math.abs(estado.salto - salto), dt * 4);
    const b = batidaDe(estado.salto);
    if (!lv) {
      if (indo && de !== null) { const quer = roteiro()[0][1]; let d = volta(quer - de); if (d > 360) d -= 720; f = de + d * k; }
      else { de = null; if (anda) { estado.relogio += dt; if (historia() === 'semFolga') estado.tFolga += dt; } if (pronta) { const r = roteiro(); if (estado.tocando) f = r === p.roteiroSe ? anguloEm(r, Math.min(estado.relogio, DURACAO(r) - 1e-6)) : anguloEm(r, estado.relogio); } }
    } else if (noTensor()) { if (anda) estado.tT = (estado.tT + dt) % TEMPO_T.volta; }
    else if (naFolga() || estado.sepAlvo > 0) { if (anda && estado.caso === null) estado.tFolga += dt; const d = volta(360 - f + 360) - 360; f += Math.abs(d) < 0.5 ? d : d * Math.min(1, dt * 4); }
    else if (anda) {
      const d = estado.giraAte !== null ? 90 * dt : ((estado.rpm * 6) / estado.lenta) * dt, ate = estado.giraAte ?? b?.f ?? null, falta = ate === null ? 1e9 : volta(ate - f);
      if (d >= falta && falta < 200) { f += falta; estado.giraAte = null; pg.tocarOuNao(false); } else f += d;   // com a válvula contra o pistão, o motor não passa dali
    }
    if (naFolga()) { const alvo = estado.caso ? CASOS[estado.caso] : folgaEm(estado.tFolga), u = estado.quente || !estado.caso ? 1 : Math.min(1, dt * 5); g = { vao: g.vao + (alvo.vao - g.vao) * u, cresce: g.cresce + (alvo.cresce - g.cresce) * u }; }
    fc = doComando(f, salto);
    if (lv) return { a: estado.vista, b: estado.vista, u: 0 };
    const q = trilho(p.cam, indo ? 0 : Math.min(1, estado.relogio / (p.dura ?? 9))); return { ...q, quieta: q.u === 0 || q.a === q.b };
  }

  // ---------- Desenho ----------
  /** Quanto a força já subiu, no passo 1 (0 a 1): só depois que a câmera chega perto. */
  const subiu = () => Math.max(0, Math.min(1, (estado.relogio - DE_PERTO) / SOBE));
  const LISTA: Record<string, string> = { corrente: 'conjunto', metade: 'metade', empurra: 'empurra', mola: 'mola', tempos: 'tempos', folga: 'folga', semFolga: 'semFolga', marcas: 'marcas' }, LIVRE: Record<Olhar, string> = { tudo: 'conjunto', conjunto: 'conjunto', metade: 'metade', ressalto: 'empurra', tempos: 'tempos', folga: 'semFolga', marcas: 'marcas', tensor: 'tensor' };
  function pintar({ dt, indo, vista }: QuadroDaVista) {
    const lv = livreDoPasso(), hist = historia(), o = olhar(), junto = estado.sepAlvo === 0;
    cena.pintar({
      dt, quente: estado.quente, f, salto, olhar: o, abre: estado.sepAlvo, selecionada: estado.selecionada, lista: indo || ['lado', 'moto'].includes(vista) ? '' : lv ? LIVRE[o] : LISTA[hist],
      corrente: indo ? null : lv ? (o === 'tudo' && junto ? 1 : null) : hist === 'corrente' ? subiu() : null, empurra: !indo && junto && (lv ? o === 'ressalto' : hist === 'empurra'), mola: !indo && junto && (lv ? o === 'ressalto' : hist === 'mola'),
      girou: !indo && hist === 'metade' ? volta(Math.max(0, f - 1e-6)) / 360 : null, sentido: !indo && junto && (lv ? o === 'tudo' || o === 'ressalto' : hist === 'empurra' || hist === 'mola' || hist === 'corrente' && subiu() > 0.9), tempos: !indo && junto && o === 'tempos', folga: naFolga() ? g : null, foco: estado.foco, tensor: noTensor() ? estadoEm(estado.tT) : PRONTO, mostraT: !indo && noTensor() ? ({ avanca: 'avanca', segura: 'segura' } as const)[faseEm(estado.tT) as 'avanca'] ?? null : null, bateu: o !== 'folga' && tocou(f, estado.salto) && Math.abs(salto - estado.salto) < 0.01,
    });
  }
  /** A lente: a folga de verdade, a borda da válvula na sede, ou a placa do tensor cortada, vista da ponta da haste. `marca`: lado do quadradinho na cena (mm), quando não é o que a lente abrange. */
  function qualLente(): { em: P3; campo: number; legenda: string; dentro: [string, string] | null; setas: boolean; alto: P2; ponta: boolean; daPonta?: boolean; marca?: number } | null {
    const hist = historia(), l = LADOS.esc, { h: alt } = pg.medidas(); if (estado.sepAlvo > 0 || pg.ida.indo || cena.cortada() < 0.98) return null;
    const pxmm = alt / (2 * Math.tan(15 * (Math.PI / 180)) * est.camera.position.distanceTo(est.ctl.target) * 1000);
    if (hist === 'folga' || (livreDoPasso() && olhar() === 'ressalto')) { const campo = ladoL() / (ZOOM * pxmm); return { em: [...l.no(88 - l.abertura(fc) + 0.02), 16] as P3, campo, legenda: `A ponta do parafuso e a haste, ${ZOOM} vezes maiores`, dentro: ['parafuso', 'haste'], setas: false, alto: l.u, ponta: true }; }
    if (naFolga()) return { em: [...l.no(6), 14] as P3, campo: 36, legenda: 'A válvula e a sede, de perto', dentro: null, setas: true, alto: [0, 1], ponta: false };
    if (noTensor()) return { em: [X_PLACA, EIXO_T[1], EIXO_T[2]], campo: 28, legenda: 'Corte na placa: os lados retos do furo não deixam a haste girar', dentro: null, setas: false, alto: [0, 1], ponta: false, daPonta: true, marca: 12 };
    return null;
  }
  const ladoL = () => { const { w } = pg.medidas(); return pg.estreita() ? 108 : Math.round(Math.min(230, Math.max(150, w * 0.24))); }, pa = new THREE.Vector3();
  const temLente = () => estado.sepAlvo === 0 && (livreDoPasso() ? ['ressalto', 'folga', 'tensor'].includes(olhar()) : ['folga', 'semFolga'].includes(historia()));
  function porCima() {
    const hist = historia(), o = olhar(), { w, h: alt, peTopo } = pg.medidas(), voltas = hist === 'metade' ? { vira: volta(Math.max(0, f - 1e-6)) / 360, comando: volta(Math.max(0, f - 1e-6)) / 720 } : null;
    vis.por(estado.sepAlvo > 0 || pg.ida.indo ? null : { voltas, tempo: o === 'tempos' ? Math.floor(volta(f) / 180) : null }); vis.lugar(pg.estreita(), peTopo);
    const L = ladoL(), lv = pg.livre(); pg.margem.dir = temLente() ? L + (pg.estreita() ? 8 : 18) : 0; const q = temLente() ? qualLente() : null; if (!q) { lente = null; mol.por(null); return; }
    const x = Math.round(lv.x1 + (pg.estreita() ? 4 : 8)), y = Math.round(pg.topoLivre() + (pg.estreita() ? 66 : 46)); pa.copy(cena.naCena(q.em)).project(est.camera); const pxmm = alt / (2 * Math.tan(15 * (Math.PI / 180)) * est.camera.position.distanceTo(est.ctl.target) * 1000);
    const temaEscuro = document.documentElement.dataset.tema === 'escuro'; lente = { em: q.em, campo: q.campo, alto: q.alto, ponta: q.ponta, daPonta: q.daPonta, x, y, L, fundo: temaEscuro ? '#232a33' : '#e9edf1', setas: q.setas };
    mol.por({ x, y, L, legenda: q.legenda, dentro: q.dentro, de: { x: Math.round(((pa.x + 1) / 2) * w), y: Math.round(((1 - pa.y) / 2) * alt), lado: Math.round((q.marca ?? q.campo) * pxmm) } });
  }
  { const desenha = est.desenhar; est.desenhar = () => { desenha(); if (lente && cena.pronta()) cena.lente(lente, lente.fundo, lente.setas); }; }

  // ---------- Textos que mudam com o instante ----------
  const cor = (c: string, t: string) => `<span class="sis-cor" style="background:${c}"></span>${t} `, ADM = cor(COR.adm, 'admissão'), ESC = cor(COR.esc, 'escape'), FORCA = cor('#ffd000', 'força do motor'), MOLA = cor(COR.mola, 'mola'), ROSA = cor('#e0218a', 'tinta, para seguir o giro'), FORCA_C = cor('#ffd000', 'empurrão da corrente'), SETA = cor('#2b3038;box-shadow:0 0 0 1px #f4f1e8', 'para que lado gira ou anda');
  function escrever() {
    const lv = livreDoPasso(), hist = historia(), o = olhar(), x = volta(f), caso = casoDe(g), ab = LADOS.esc.abertura(fc), junto = estado.sepAlvo === 0;
    const noT = noTensor(), eT = estadoEm(estado.tT); saltoCx.hidden = naFolga() || noT;
    const texto = noT ? { chave: 'A chave segura o parafuso', saindo: 'A chave sai', avanca: `A mola gira o parafuso: a haste avançou <b>${num(eT.d, 1)}</b> mm`, segura: 'A corrente empurra, e a haste não volta', pronto: 'Tampão no lugar' }[faseEm(estado.tT)] : !junto ? 'Separado, com o motor parado' : naFolga() ? `${{ fria: 'Motor frio', quente: 'Motor quente, com folga', semFolga: g.cresce > 0.4 ? 'Motor quente, sem folga' : 'Motor frio, sem folga', demais: 'Folga grande demais' }[caso]}` : hist === 'folga' ? `Virabrequim em <b>${num(x, 0)}°</b> · válvula ${momentoDa('esc', fc)}` : o === 'ressalto' ? `Virabrequim em <b>${num(x, 0)}°</b> · válvula ${ab < 0.05 ? 'fechada' : `aberta <b>${num(ab, 1)}</b> mm`}` : o === 'marcas' ? (tocou(f, estado.salto) ? 'A válvula encostou no pistão' : Math.abs(x - 360) < 1 ? 'Pistão no alto, fim da compressão' : `O motor girou mais <b>${num(volta(f - 360), 0)}°</b>`) : hist === 'metade' ? `Virabrequim em <b>${num(x, 0)}°</b>` : `Virabrequim em <b>${num(x, 0)}°</b> · ${momento(x)}`;
    const legenda = noT || (!junto && estado.foco === 'tensor') ? (noT ? cor(COR.mola, 'mola, e o empurrão dela') : MOLA) + (noT ? cor('#e0218a', 'chave') + FORCA_C + SETA : '') + '<br>Por fora, a forma vem de fotos da peça. Por dentro, a rosca, a mola e o quanto a haste anda são supostos.' : !junto ? ADM + ESC + MOLA + cor(COR.trava, 'travas') : naFolga() ? ESC + cor('#ff3414', 'haste quente, gás que vaza') + MOLA + `<br>A folga está desenhada ${AMPLIA} vezes maior. O quanto a haste cresce é ilustração.` : o === 'ressalto' ? ESC + (hist === 'folga' ? MOLA : (hist === 'mola' ? '' : FORCA) + MOLA + SETA) : o === 'tempos' ? ADM + ESC + SETA + cor('#ff8a1f', 'queima (ilustração)') : o === 'marcas' ? cor('#e0218a', 'T e riscos da roda (na moto, gravados no metal)') + cor('#2b3038;box-shadow:0 0 0 1px #f4f1e8', 'alto do cabeçote') + cor(COR.mola, 'mola do tensor') + (estado.salto ? cor('#ff3414', 'encostaram') : '') : o === 'metade' ? ROSA : ADM + ESC + FORCA + ROSA + SETA;
    pg.porPe(texto, `${noT ? (100 * estado.tT) / TEMPO_T.volta : (100 * x) / 720}%`, legenda); if (noT) pg.porTempo(estado.tT / TEMPO_T.volta, `${num(eT.d, 1)} mm`, 'Montagem do tensor'); else pg.porTempo(x / 720, `${num(x, 0)}°`); const doT = noT || (lv && !junto && estado.foco === 'tensor'); pg.frase.hidden = !doT; pg.perguntas.el.style.display = doT ? 'none' : ''; if (doT) poe(pg.frase, noT ? fraseT[faseEm(estado.tT)] : SEPARADO_T);
    const ls = leituras(f, lv ? estado.rpm : RPM_LENTA, estado.salto), cs = cartoes(f, estado.salto);
    if (estado.modo === 'mexer') {
      poe(frase, noT ? fraseT[faseEm(estado.tT)] : !junto && estado.foco === 'tensor' ? SEPARADO_T : naFolga() ? fraseFolga(caso) : o === 'marcas' ? fraseMarcas(f, estado.salto) : o === 'tempos' ? fraseTempos(f) : o === 'ressalto' ? 'Só o lado do escape está desenhado. O da admissão funciona igual.' : `A corrente leva o giro da roda pequena, de ${DENTES_VIRABREQUIM} dentes, para a grande, de ${DENTES_COMANDO}.`);
      quad.hidden = !naFolga(); if (!quad.hidden) poe(quad, quadros(caso)); poe(cart, pg.emLista(noT ? [['Haste avançou', `${num(eT.d, 1)} mm<br><small>de ${num(CURSO_T, 0)} mm no desenho (suposto)</small>`], ['Parafuso girou', `${num(eT.d / PASSO_T, 1)} voltas<br><small>no anti-horário, visto de fora; ${num(PASSO_T, 1)} mm por volta (suposto)</small>`]] : cs)); graf.hidden = leit.hidden = noT; poe(graf, grafico(f)); poe(leit, pg.emLista(ls));
    }
    if (pg.numeros.open) poe(pg.leit, pg.emLista([...ls, ...cs]));
    extra.hidden = lv || estado.ficha || !respondeu() || !['tempos', 'semFolga'].includes(hist); if (!extra.hidden) poe(extra, hist === 'tempos' ? grafico(f) : quadros(caso));   // antes da resposta, os desenhos do painel a dariam
  }

  // ---------- Controles ----------
  const para = (x: number, ate: number | null = null) => { const lv = livreDoPasso(); estado.giraAte = ate; if (!lv) { estado.relogio = tempoDe(roteiro(), x); f = x; } else f = f - volta(f) + x; pg.tocarOuNao(ate !== null); };
  const porCaso = (c: CasoFolga) => { estado.caso = c; if (c !== 'demais') estado.tFolga = LUGAR_CASO[c]; pg.tocarOuNao(false); };
  const poeDentes = (n: number) => { estado.salto = n; poeSalto(n); };
  function marcos(): [string, () => void][] {
    const hist = historia(), o = olhar(); if (estado.sepAlvo > 0) return []; if (noTensor()) { const vai = (t: number, toca = false) => () => { estado.tT = t; pg.tocarOuNao(toca); }; return [['Com a chave', vai(0.5)], ['Soltar a mola', vai(TEMPO_T.sai, true)], ['A corrente empurra', vai(TEMPO_T.empurra + 1)], ['Pronto', vai(TEMPO_T.fim + 0.5)]]; } if (naFolga()) return [['Frio', () => porCaso('fria')], ['Quente', () => porCaso('quente')], ['Quente, sem folga', () => porCaso('semFolga')], ['Folga demais', () => porCaso('demais')]];
    if (o === 'marcas') return [['Pistão no alto', () => para(360)], ['Girar o motor', () => { if (livreDoPasso()) para(360, batidaDe(estado.salto)?.f ?? 719); else { estado.relogio = 0; pg.tocarOuNao(true); } }]];
    if (o === 'ressalto') return [['Fechada', () => para(470)], ['Abrindo', () => para(570)], ['Toda aberta', () => para(613)], ['Fechando', () => para(655)]];
    if (hist === 'metade') return [['Partida', () => para(0)], ['Meia volta', () => para(180)], ['Uma volta', () => para(360)], ['Duas voltas', () => para(719)]];
    return TEMPOS.map((t, i): [string, () => void] => [t, () => para([90, 270, 400, 630][i])]);
  }
  const solta = () => { estado.giraAte = null; estado.caso = null; };
  pg.comecar({
    pecas: () => [], pronta: cena.pronta, acerta: cena.acerta, andar, pintar, porCima, escrever, nomes: () => cena.nomes(pg.projeta, pg.estreita()), peca: () => ({ visivel: false }), valor: (id) => valorDaPeca(id, volta(f), livreDoPasso() ? estado.rpm : RPM_LENTA, estado.salto, naFolga() ? g.vao : null),
    marcos, arrastar: (x) => { if (noTensor()) { estado.tT = Math.min(0.999, x) * TEMPO_T.volta; return; } estado.giraAte = null; const alvo = Math.min(719.99, x * 720), b = batidaDe(estado.salto); f = f - volta(f) + (livreDoPasso() && b && alvo > b.f && alvo < 719.99 && volta(f) <= b.f ? b.f : alvo); if (!livreDoPasso()) estado.relogio = tempoDe(roteiro(), f); }, guardar: () => { de = f; },
    entrar: () => { solta(); poeDentes(0); Object.assign(estado, { relogio: 0, tFolga: 0 }); if (estado.quente) f = passo().roteiro[0][1]; g = { ...CASOS.fria }; },
    responder: () => { const hist = historia(); if (hist === 'corrente') estado.relogio = Math.max(estado.relogio, DE_PERTO); else { estado.relogio = 0; estado.tFolga = 0; } solta(); pg.tocarOuNao(true); },
    aoESe: () => { poeDentes(estado.eSe ? 3 : 0); estado.relogio = 0; }, soltar: () => { solta(); poeDentes(0); estado.tFolga = 0; }, aoEscolher: ({ ver }) => { solta(); estado.tFolga = estado.tT = 0; if (ver === 'marcas') f = 360; else poeDentes(0); if (ver === 'marcas') queueMicrotask(() => pg.tocarOuNao(false)); else pg.tocarOuNao(true); },
    aoModo: () => { solta(); pg.tocarOuNao(true); }, aoArrumar: () => {},
  }, apoioValvulas()); pg.pEnt.append(extra);
  if (trecho.startsWith('tensor')) pg.abrirEm(trecho.endsWith('separado') ? { separar: 'tensor' } : { ver: 'tensor' });
  if (import.meta.env.DEV) Object.assign((window as unknown as Record<string, object>).__sistema, { t: () => estado.relogio, f: () => volta(f) });
}
