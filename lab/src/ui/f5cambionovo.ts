// Câmbio no molde das páginas de sistema (P63.4): por onde a força passa, o que gira solto no neutro, o que engata, e do pedal à engrenagem.
// A disposição, a câmera, os modos e o laço de quadro são do molde (./sistema/pagina.ts); peças, contas e textos vêm de ./cambio.
// Quem manda é a marcha pedida; a troca inteira (pedal, tambor, garfo, garras e os giros) sai da conta de ../pecas/cambio-viva.ts.
import { h, num } from './comum';
import { EIXO_E, ETAPAS, relacao, SEQUENCIA, type Desliza, type Marcha, type Par } from '../pecas/cambio-viva';
import { apoioCambio, CORES, grafico } from './cambio/apoio';
import { cenaCambio, type Olhar } from './cambio/cena';
import { cartoes, empurrao, entreEles, ENTRADA_TOTAL, forcaEm, frase as fraseDe, garra, GRAUS, leituras, LUGAR, maisPerto, Movimento, nomeMarcha, quemAnda, resto, valorDaPeca, VOLTA } from './cambio/conta';
import { DEFINICAO, PASSOS, type NomeVistaC, type VerC } from './cambio/definicao';
import { COR } from './cambio/pecas';
import { visor } from './cambio/visor';
import { suave } from './deslize';
import { linha, slider } from './sistema/controles';
import { pagina, trilho, type Agora, type Quadro, type QuadroDaVista } from './sistema/pagina';

/** Direção dos dentes que se encostam, vista do eixo de saída (rad; 0: para cima; cresce para a frente). */
const PARA_CIMA = Math.atan2(EIXO_E[1], EIXO_E[0]);
/** Passo das voltas: segundos por volta do eixo de entrada, e a espera com o resultado à vista. */
const UMA_VOLTA = 5, OLHE = 3;
/** Passo 1: quando a câmera chega perto (s). */
const DE_PERTO = 9.6;
const deVoltas = () => ({ k: 1 as 1 | 6, u: 0, espera: 0, pronta: false });
/** O que a página guarda além do que é do molde. */
const doCambio = () => ({ rpm: 4000, lenta: 250, paredes: true, /** a pessoa pediu uma marcha: o câmbio segue girando, e o roteiro espera. */ segura: false, relogio: 0, idx: 0, parada: 0, tForca: 0, voltas: deVoltas() });

export function montarF5CambioNovo(el: HTMLElement) {
  const pg = pagina<VerC, 'tudo', ReturnType<typeof doCambio>>(el, DEFINICAO, { inicio: { modo: 'entender', passo: 0 }, palco: { chao: -4, perto: 0.012, longe: 16, pisoFundo: false, sombraMeia: 0.24, sombraCentro: [-0.01, 0.38, -0.67] }, estado: doCambio() }), { est, estado, livreDoPasso, poe } = pg;
  const cena = cenaCambio(est), mov = new Movimento(PASSOS[0].vai[0][0]), passo = () => PASSOS[estado.passo], historia = () => (livreDoPasso() ? '' : passo().historia); cena.criarNomes((t) => pg.nome(t), (id) => pg.selecionar(id));
  let f = 0, foco: Desliza = 's5', pintada = '', deltas = 0;

  // ---------- Painel: Mexer ----------
  const cont = h('div', { class: 'comando3d' }), nav = linha(); cont.append(nav);
  slider('Rotação do motor', 1500, 9000, 100, estado.rpm, (x) => `${num(x, 0)} voltas por minuto`, (x) => { estado.rpm = x; }, cont);
  pg.seletor('Câmera lenta', [['100', '100 vezes'], ['250', '250 vezes'], ['600', '600 vezes']], (v) => { estado.lenta = Number(v); }, nav).value = '250';
  pg.marcaNomes(cont); const frase = h('p', { class: 'sis-frase' }), cart = h('dl', { class: 'leituras f5' }), graf = h('div', { class: 'cb-grafico' }), leit = h('dl', { class: 'leituras f5' }), cores = h('p', { class: 'nota' }); cores.innerHTML = CORES; pg.pMexer.append(cont, frase, cart, graf, leit, cores);
  const grafEnt = h('div', { class: 'cb-grafico' }); grafEnt.hidden = true; const vis = visor(); pg.palco.append(vis.el);

  // ---------- O que se mostra ----------
  const olhar = (): Olhar => {
    if (livreDoPasso()) return estado.corte ? ({ par4: 'par4', garras: 'garras', sulco: 'sulcoCorte' } as Record<string, Olhar>)[estado.corte] : estado.ver;
    switch (passo().historia) { case 'caminho': return f < 0.25 ? 'tudo' : 'eixos'; case 'neutro': return f < 0.3 ? 'eixos' : 'par4'; case 'garras': return 'garras'; case 'dentes': return 'dentes'; case 'pedal': return 'seletor'; case 'sulco': return 'sulco'; case 'trinco': return 'trinco'; default: return 'voltas'; }
  };
  const grupo = (o: Olhar) => (o === 'par4' || o === 'garras' || o === 'trinco' || o === 'voltas' ? o : o === 'seletor' || o === 'sulco' ? 'troca' : '');
  /** Pinta as marcas do grupo de novo, escondidas, para começarem alinhadas (ou para se alinharem quando a garra prender). */
  function pintaMarcas(gr: string) {
    const { A, B } = mov.caixa;
    if (gr === 'par4') { const s = cena.repinta(gr, 'r_s4', Math.PI * 0.9 + A / relacao(4)); cena.repinta(gr, 'r_eixo_s', s - A / relacao(4) - B); cena.repinta(gr, 'r_eixo_e', -A); cena.repinta(gr, 'r_e4', -A); }
    if (gr === 'garras') { const a = -118 * GRAUS - B, rel = mov.caixa.marcha === 2 && !mov.trocando ? entreEles(2, A, B) : mov.previsto(2, passo().vai[0][1]); deltas = -rel; cena.repinta(gr, 'm_s5', a); cena.repinta(gr, 'm_s2', a - rel); }
    if (gr === 'troca') cena.repinta(gr, 't_tambor', 70 * GRAUS);
    if (gr === 'trinco') cena.repinta(gr, 't_estrela', -60 * GRAUS);
    if (gr === 'voltas') { const e = PARA_CIMA, s = PARA_CIMA + Math.PI; cena.repinta(gr, 'v_e1', e - A); cena.repinta(gr, 'v_ponta', e - A); cena.repinta(gr, 'v_e6', e + B * relacao(6)); cena.repinta(gr, 'v_s1', s + A / relacao(1)); cena.repinta(gr, 'v_s6', s - B); cena.repinta(gr, 'v_eixo_s', s - B); }
    pintada = gr;
  }

  // ---------- Quadro: o câmbio anda ----------
  /** No passo do pedal e no do sulco, mais devagar enquanto o empurrão viaja, e mais depressa no meio e na volta. */
  const perfil = () => { const T = mov.caixa.troca, h1 = historia(); if (!T || (h1 !== 'pedal' && h1 !== 'sulco')) return 1; return T.t < ETAPAS[0] ? (h1 === 'pedal' ? 0.42 : 1) : T.t > ETAPAS[1] && T.t < ETAPAS[2] ? 2.4 : T.t > ETAPAS[3] ? 1.5 : 1; };
  /** Só começa a engatar a 2ª quando os riscos vão terminar juntos. */
  const alinha = (m: Marcha) => { if (historia() !== 'garras' || m !== 2) return true; const d = resto(mov.previsto(2) + deltas); return Math.min(d, VOLTA - d) < 0.09; };
  function andarVoltas(dt: number) {
    const v = estado.voltas; if (mov.trocando) { mov.passo(dt); return; }
    if (mov.caixa.marcha !== v.k) { mov.corre(v.k, 1.8); mov.passo(dt); return; }
    if (!v.pronta) { if (cena.semMarcas('voltas')) { pintaMarcas('voltas'); v.pronta = true; v.u = 0; v.espera = -0.9; } mov.passo(dt, 1, 0); return; }
    if (v.espera < 0) { v.espera = Math.min(0, v.espera + dt); mov.passo(dt, 1, 0); return; }
    const u = Math.min(1, v.u + dt / UMA_VOLTA), dA = VOLTA * (suave(u) - suave(v.u)); v.u = u; mov.passo(dt, 1, dt > 0 ? dA / (dt * mov.wE) : 0); if (u === 1) { v.espera += dt; if (v.espera > OLHE) estado.voltas = { ...deVoltas(), k: v.k === 1 ? 6 : 1 }; }
  }
  function andar({ dt, indo }: Quadro): Agora {
    const lv = livreDoPasso(), p = passo(), hist = historia(), anda = estado.tocando || estado.segura, c = mov.caixa; if (estado.tocando) estado.segura = false;
    Object.assign(mov, lv ? { rpm: estado.rpm, lenta: estado.lenta } : { rpm: 4000, lenta: p.lenta ?? 250 }); const pronta = cena.pronta() && !indo && (lv || cena.aberta() === 0);
    if (hist === 'voltas') { if (pronta && anda) andarVoltas(dt); else mov.passo(dt * +mov.trocando, 1, 0); }
    else if (anda || mov.trocando) mov.passo(dt, (lv ? 1 : p.ritmo) * perfil() * (estado.eSe && c.troca?.para === 0 ? 4 : 1));
    if (pronta && anda) estado.relogio += dt;
    if (!lv && pronta && estado.tocando && !mov.trocando && hist !== 'voltas') {
      estado.parada += dt; const fica = estado.eSe && c.marcha ? 2.6 : p.vai[estado.idx][1]; if (p.vai.length > 1 && estado.parada > fica) { const i = (estado.idx + 1) % p.vai.length; if (alinha(p.vai[i][0])) { estado.idx = i; estado.parada = 0; c.pede(p.vai[i][0]); } }
    }
    // Com a embreagem apertada, nada passa: a força só volta quando a troca acaba.
    const k = c.levando; estado.tForca = k && !c.troca && !indo && (hist !== 'caminho' || estado.relogio > 4) ? estado.tForca + (anda ? dt : 0) * (hist === 'caminho' ? 1.15 : 2.4) : 0;
    if (hist === 'caminho' && estado.relogio >= DE_PERTO && estado.relogio - dt < DE_PERTO) estado.tForca = 0;   // na moto, a força mostra onde o câmbio entra; de perto, percorre tudo outra vez
    foco = quemAnda(c)?.peca ?? foco;
    if (!indo && pronta) { const gr = grupo(olhar()); if (gr !== pintada && gr !== 'voltas') { if (!gr) pintada = ''; else if (cena.semMarcas(gr)) pintaMarcas(gr); } } else if (indo && hist !== 'voltas') pintada = '';
    if (lv) return { a: estado.vista, b: estado.vista, u: 0 };
    f = indo ? 0 : Math.min(1, Math.max(f, estado.relogio / (p.dura ?? 9))); const q = trilho(p.cam, f); return { ...q, ...(q.a === 'moto' && q.b === 'cima' ? { moto: 0.8 * Math.max(0, 1 - 2.5 * q.u) } : {}), quieta: q.u === 0 || q.a === q.b };
  }

  // ---------- Desenho ----------
  const LISTA: Partial<Record<NomeVistaC, string>> = { lado: 'lado', moto: 'moto', cima: 'cima', soltas: 'cima', par4: 'par4', garras: 'garras', dentes: 'dentes', pedal: 'seletor', seletor: 'seletor', sulco: 'sulco', sulcoCorte: 'sulcoCorte', trinco: 'trinco', voltas: 'voltas', esquerda: 'cima' };
  function pintar({ dt, indo, vista }: QuadroDaVista) {
    const lv = livreDoPasso(), hist = historia(), c = mov.caixa, o = olhar(), k = c.levando, comForca = !indo && k > 0 && ((lv && ['tudo', 'eixos', 'caminho'].includes(o) && estado.sepAlvo === 0) || ['caminho', 'dentes', 'garras'].includes(hist)), v = estado.voltas, junta = o === 'garras' || o === 'par4' || o === 'dentes' || o === 'trinco' || o === 'voltas' || o === 'sulcoCorte';
    cena.pintar({
      dt, quente: estado.quente, e: c.estado, k, foco: o === 'sulco' || o === 'sulcoCorte' ? 's5' : foco, olhar: o, abre: estado.sepAlvo, paredes: true, selecionada: estado.selecionada, forca: comForca && estado.tForca > 0 ? forcaEm(k as Par, estado.tForca) : null,
      elos: !indo && c.troca && (o === 'seletor' || o === 'sulco' || o === 'sulcoCorte' || o === 'trinco') ? empurrao(c) : null, marcas: indo ? '' : hist === 'voltas' ? (v.pronta ? 'voltas' : '') : pintada, ponteiros: hist === 'voltas' && !indo ? v.k : 0, sentido: indo ? 0 : o === 'par4' ? 4 : comForca && estado.tForca > 0.3 && (o === 'eixos' || o === 'caminho' || o === 'dentes' || o === 'tudo') && (lv || hist === 'dentes' || estado.relogio > DE_PERTO) ? k as Par : 0,
      seta: o === 'tudo' || o === 'eixos' || o === 'caminho' || o === 'dentes', girou: v.pronta && hist === 'voltas' ? { entrada: suave(v.u), saida: suave(v.u) / relacao(v.k) } : null, estados: estados(o, k), sobe: c.troca?.sobe ?? 1, lista: junta && cena.cortada() < 0.95 && ['garras', 'par4', 'sulcoCorte'].includes(o) ? '' : (vista === 'cima' && !lv ? (hist === 'caminho' ? (respondeu() ? 'passo1r' : 'passo1') : 'soltas') : vista === 'seletor' && o !== 'seletor' ? 'cima' : LISTA[vista as NomeVistaC] ?? ''),
    });
  }
  const respondeu = () => !pg.pEnt.querySelector('[data-r]');
  /** Ao lado do nome: quem está presa ao eixo, quem gira solta nele, e o eixo que está parado. No passo 2 isso é a resposta: só depois dela. */
  function estados(o: Olhar, k: number): Record<string, string> {
    if (!['tudo', 'eixos', 'caminho', 'par4', 'garras', 'dentes'].includes(o) || estado.sepAlvo > 0 || (historia() === 'neutro' && !respondeu())) return {};
    return { ...Object.fromEntries((['s1', 's2', 's3', 's4', 'e5', 'e6'] as const).map((n, i) => [n, k === i + 1 ? 'presa' : 'solta'])), ...(mov.caixa.giro.saida < 0.002 ? { eixo_saida: 'parado' } : {}) };
  }
  /** "E se as garras gastarem?": a marcha sai sozinha, sem manete e sem pedal. */
  const escapou = () => estado.eSe && historia() === 'garras' && mov.caixa.troca?.para === 0;
  function porCima(_: QuadroDaVista, op: string) {
    const c = mov.caixa, hist = historia(), v = estado.voltas, some = estado.sepAlvo > 0; void op;
    vis.por(some ? null : { marcha: mov.trocando ? (c.troca?.para ?? mov.destino) : c.marcha, trocando: mov.trocando && !escapou(), apertada: mov.trocando && !escapou(), voltas: hist === 'voltas' ? { entrada: suave(v.u), saida: suave(v.u) / relacao(v.k) } : null, op: '1' }); if (!some) vis.lugar(pg.medidas().w < 620, pg.medidas().peTopo);
  }

  // ---------- Textos que mudam com o instante ----------
  const cor = (c: string, t: string) => `<span class="sis-cor" style="background:${c}"></span>${t} `, ENTRADA = cor(COR.entrada, 'gira com o eixo de entrada'), SAIDA = cor(COR.saida, 'gira com o eixo de saída'), SOLTA = cor(COR.solta, 'pode girar solta'), GARRA = cor(COR.garra, 'garras'), FORCA = cor('#ffd000', 'força passando'), RISCO = cor('#e0218a', 'risco de tinta, para comparar os giros');
  function escrever() {
    const lv = livreDoPasso(), hist = historia(), c = mov.caixa, T = c.troca, o = olhar(), v = estado.voltas, onde = T ? `${nomeMarcha(T.de)} para ${nomeMarcha(T.para)}` : c.marcha ? `${c.marcha}ª marcha` : 'neutro', g = garra(c, 2);
    const texto = escapou() ? 'A marcha escapou para o neutro (ilustração)' : hist === 'voltas' ? (mov.trocando ? 'Trocando de marcha' : `${v.k}ª marcha`) : hist === 'garras' ? (g.entrou > 0 ? `A garra entrou <b>${num(g.entrou, 1)}</b> de ${num(ENTRADA_TOTAL, 0)} mm (supostos)` : `Da garra até a janela: <b>${num(g.falta, 1)}</b> mm (suposto)`) : T && (o === 'seletor' || o === 'sulco' || o === 'trinco') ? `Tambor em <b>${num(c.fi, 0)}°</b> · ${onde}` : T ? `Trocando: ${onde}` : `Agora: <b>${onde}</b>`;
    const PED = cor(COR.troca, 'pedal, haste e eixo da troca'), TAMB = cor(COR.tambor, 'tambor e estrela'), GARFO = cor(COR.garfo, 'garfo'), EMP = cor('#00c2f0', 'empurrão do pé'), ARCO = cor('#2b3038;box-shadow:0 0 0 1px #f4f1e8', 'sentido do giro'), legenda = o === 'seletor' ? PED + TAMB + GARFO + GARRA + EMP : o === 'sulco' || o === 'sulcoCorte' ? TAMB + GARFO + SAIDA + (o === 'sulco' ? GARRA : '') + EMP : o === 'trinco' ? cor(COR.trinco, 'trinco') + TAMB + cor(COR.unha, 'unha') + EMP : o === 'garras' ? SAIDA + SOLTA + GARRA + FORCA + RISCO : o === 'dentes' ? ENTRADA + SAIDA + SOLTA + GARRA + FORCA + ARCO : o === 'par4' || o === 'voltas' ? ENTRADA + SAIDA + SOLTA + (o === 'par4' ? RISCO + ARCO : cor('#e0218a', 'risco e arco de tinta: quanto cada eixo girou')) : ENTRADA + SAIDA + SOLTA + GARRA + ((!lv && hist === 'neutro') || estado.sepAlvo > 0 ? '' : FORCA + ARCO);
    pg.porPe(texto, `${(100 * c.fi) / 300}%`, `${legenda}${estado.eSe && hist === 'garras' ? '<br>Ilustração: garra gasta, a marcha escapa.' : ''}`); pg.porTempo(c.fi / 300, T ? 'trocando' : nomeMarcha(c.marcha)); pg.frase.hidden = true;
    const ls = leituras(mov), cs = cartoes(mov); if (estado.modo === 'mexer') { poe(frase, fraseDe(c)); poe(cart, pg.emLista(cs)); poe(graf, grafico(c.levando, mov.rpm)); poe(leit, pg.emLista(ls)); } if (pg.numeros.open) poe(pg.leit, pg.emLista([...ls, ...cs]));
    grafEnt.hidden = lv || hist !== 'voltas' || estado.ficha || !!pg.pEnt.querySelector('[data-r]');   // o gráfico daria a resposta
    if (!grafEnt.hidden) poe(grafEnt, grafico(v.k, 4000));
  }
  const pede = (m: Marcha) => { estado.ate = null; mov.caixa.pede(m); estado.segura = true; };
  const ir = (m: Marcha) => () => { pede(m); if (!livreDoPasso()) { pg.tocarOuNao(false); } };
  const livrar = () => { estado.parada = 0; };

  pg.comecar({
    pecas: () => [], pronta: cena.pronta, acerta: cena.acerta, andar, pintar, porCima, escrever, nomes: () => cena.nomes(pg.projeta, pg.medidas().w < 620), peca: () => ({ visivel: false }), valor: (id) => valorDaPeca(id, mov),
    marcos: () => (historia() === 'voltas' ? [] : SEQUENCIA.map((m): [string, () => void] => [m ? `${m}ª` : 'N', ir(m)])), arrastar: (x) => pede(maisPerto(x)), guardar: () => {},
    entrar: (n) => { const m = PASSOS[n].vai[0][0]; Object.assign(estado, { relogio: 0, idx: 0, parada: 0, tForca: 0, segura: false, voltas: deVoltas() }); if (estado.quente) mov.caixa.poe(m); else mov.corre(m, 1.3); f = 0; },
    responder: () => { const p = passo(); if (p.historia === 'voltas') estado.voltas = deVoltas(); else if (p.vai.length > 1) { estado.parada = Math.max(0, p.vai[estado.idx][1] - (p.historia === 'caminho' ? 7 : 1)); } if (p.historia === 'caminho') estado.tForca = 0; pg.tocarOuNao(true); }, aoESe: () => { estado.parada = 0; },
    soltar: livrar, aoEscolher: livrar, aoModo: () => { livrar(); estado.segura = false; pg.tocarOuNao(true); }, aoArrumar: () => {},
  }, apoioCambio()); pg.pEnt.append(grafEnt);
  if (import.meta.env.DEV) Object.assign((window as unknown as Record<string, object>).__sistema, { t: () => estado.relogio, mov });
}
void LUGAR;
