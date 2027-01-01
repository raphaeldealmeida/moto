// Direção por dentro, no molde das páginas de sistema (P126): do guidão que vira ao trail no chão, em três modos sobre a mesma cena.
// A disposição, a câmera, os modos e o laço de quadro são do molde (./sistema/pagina.ts); peças, conta e textos vêm de ./direcao.
// Quem manda é o guidão, de 0 (batente da esquerda) a 1 (batente da direita). Nos testes do manual, quem manda é o relógio do teste.
import { h } from './comum';
import { apoioDirecao } from './direcao/apoio';
import { cenaDirecao, type ListaDir, type QuadroDir } from './direcao/cena';
import { DURA, estadoDir, FOLGAS, leituras, mm, noPuxa, noToque, ONDE, RETO, SENTE, TRAIL_RETO, valorDaPeca, type Folga, type Teste } from './direcao/conta';
import { DEFINICAO, PASSOS, type FocoDir, type NomeVistaDir, type VerDir } from './direcao/definicao';
import { botao, linha } from './sistema/controles';
import { andarCurso, doCurso, mandar } from './sistema/curso';
import { pagina, trilho, type Agora, type Quadro, type QuadroDaVista } from './sistema/pagina';

/** Segundos de um batente ao outro; pausa em cada ponta. */
const CURSO = 3.2, PAUSA = 0.9;

export function montarF5Direcao(el: HTMLElement) {
  const pg = pagina<VerDir, FocoDir, ReturnType<typeof daDirecao>>(el, DEFINICAO, { inicio: { modo: 'entender', passo: 0 }, palco: { chao: 0, perto: 0.012, longe: 16, pisoFundo: false, sombraMeia: 0.6, sombraCentro: [0, 0.3, -1.2] }, estado: daDirecao() }), { est, estado, livreDoPasso, poe } = pg;
  const cena = cenaDirecao(est, pg.moto), passo = () => PASSOS[estado.passo]; cena.criarNomes((t) => pg.nome(t), (id) => pg.selecionar(id));
  let e = estadoDir(RETO), f = 0;

  // ---------- Painel: Mexer ----------
  const cont = h('div', { class: 'comando3d' }), lF = linha(), lT = linha(), bF = FOLGAS.map(([v, t]) => { const b = botao(t, () => { estado.folga = v; if (estado.teste) estado.tTeste = 0; else testar('toque'); pg.tocarOuNao(true); marcar(); }); lF.append(b); return b; });
  const TESTES: [Exclude<Teste, ''>, string][] = [['toque', 'Dar um toque no guidão'], ['puxa', 'Empurrar e puxar o garfo']], bT = TESTES.map(([v, t]) => { const b = botao(t, () => { testar(estado.teste === v ? '' : v); pg.tocarOuNao(true); }); lT.append(b); return b; });
  cont.append(h('p', { class: 'nota' }, 'Aperto da porca de ajuste:'), lF, h('p', { class: 'nota' }, 'Testes do manual, com a roda no ar:'), lT); pg.marcaNomes(cont);
  const sente = h('p', { class: 'sis-frase', 'aria-live': 'polite' }), nota = h('p', { class: 'nota' }, 'A folga e o quanto o guidão anda antes de prender estão exagerados, só para dar para ver: nenhum manual traz esses números.'), leit = h('dl', { class: 'leituras f5' }); pg.pMexer.append(cont, sente, nota, leit);
  const marcar = () => { FOLGAS.forEach(([v], i) => bF[i].setAttribute('aria-pressed', String(estado.folga === v))); TESTES.forEach(([v], i) => bT[i].setAttribute('aria-pressed', String(estado.teste === v))); };
  function testar(t: Teste) { estado.teste = t; estado.tTeste = 0; if (!t) { estado.saiu = estado.m; mandar(estado, RETO); estado.ate = RETO; } marcar(); pg.arrumar(); }

  // ---------- O guidão vira, ou o teste corre ----------
  const noPasso = () => (livreDoPasso() ? null : passo()), teste = (): Teste => { const p = noPasso(); return p ? p.teste ?? '' : estado.modo === 'desmontar' ? ({ pd2: 'toque', pd3: 'puxa', pd7: 'toque' } as Record<string, Teste>)[estado.feitos.at(-1) ?? ''] ?? '' : estado.teste; }, folga = (): Folga => { const p = noPasso(); return p ? p.folga ?? 'certa' : estado.modo === 'mexer' ? estado.folga : 'certa'; };
  function andar({ dt, indo, k }: Quadro): Agora {
    const lv = livreDoPasso(), p = passo(), t = teste();
    if (t && !indo) {
      if (cena.pronta() && estado.tocando) { estado.tTeste += dt; estado.relogio += dt; }
      const alvo = t === 'toque' ? noToque(estado.tTeste, folga()) : RETO; estado.m += (alvo - estado.m) * Math.min(1, dt * 14); estado.vai = estado.m; estado.ate = null;
    } else andarCurso(estado, { dt, indo, k }, { livre: lv, pronta: cena.pronta() && (!!p.abre || lv || cena.montada()), de: p.de, pontas: lv ? [0, 1] : [p.de, p.ate], cicla: lv || p.de !== p.ate, dura: CURSO * (lv ? 1 : p.lento ?? 1), pausa: PAUSA });
    e = estadoDir(estado.m); if (lv) return { a: estado.vista, b: estado.vista, u: 0 };
    f = indo ? 0 : Math.min(1, Math.max(f, estado.relogio / (p.dura ?? 9))); const c = trilho(p.cam, f); return { ...c, quieta: (c.u === 0 || c.a === c.b) && (!!p.abre || cena.montada()) };
  }

  // ---------- Desenho ----------
  const PERTO: Partial<Record<NomeVistaDir, QuadroDir['perto']>> = { pecas: 'pecas', corte: 'pecas', cima: 'sem', baixo: 'sem', batente: 'batente', separada: 'sem' }, LISTA: Partial<Record<string, ListaDir>> = { frente: 'longe', garfo: 'garfo', pecas: 'pecas', corte: 'corte', cima: 'cima', baixo: 'baixo', batente: 'batente', chao: 'chao' };
  const feito = (...x: string[]) => estado.modo === 'desmontar' && x.includes(estado.feitos.at(-1) ?? '');
  function pintar({ dt, indo, v: vv, vista }: QuadroDaVista) {
    const p = noPasso(), lv = !p, sep = lv ? estado.sepAlvo : 0, t = teste(), doProc = feito('pd4', 'pd5', 'pd6', 'pd7'), corte = lv ? !!estado.corte || doProc : p.corte !== undefined && (p.corte < 0 || (!indo && f > p.corte)), perto = PERTO[(lv ? vista : vv.b) as NomeVistaDir] ?? '';
    cena.pintar({
      dt, quente: estado.quente, e, folga: folga(), balanca: t === 'puxa' ? noPuxa(estado.tTeste, folga()) : 0, ergue: !!t || (estado.modo === 'desmontar' && estado.feitos.includes('pd1')), perto: corte && !perto ? 'pecas' : perto || (lv && estado.ver === 'pecas' ? 'pecas' : ''), corte,
      abre: lv ? sep : p.abre && !indo && f > 0.12 ? 1 : 0, gira: !!p?.mostra?.includes('gira'), trail: lv ? estado.ver === 'trail' || estado.vista === 'chao' : !!p.mostra?.includes('trail'), batente: lv || !!p.mostra?.includes('batente'), tanque: doProc, solto: feito('pd5', 'pd6'), selecionada: estado.selecionada, lista: LISTA[vista] ?? '',
    });
  }

  // ---------- Textos que mudam com o instante ----------
  const cor = (c: string, t: string) => `<span class="sis-cor" style="background:${c}"></span>${t} `;
  function escrever() {
    const p = noPasso(), fo = folga(), t = teste(), trail = p ? !!p.mostra?.includes('trail') : estado.ver === 'trail' || estado.vista === 'chao';
    const quem = t === 'toque' ? 'Um toque no guidão, com a roda no ar' : t === 'puxa' ? 'Empurrando e puxando o garfo, com a roda no ar' : `Guidão: <b>${ONDE(estado.m)}</b>`;
    pg.porPe(trail ? `Trail: <b>${mm(e.trail)}</b> (reto: ${mm(TRAIL_RETO)}) · guidão: <b>${ONDE(estado.m)}</b>` : quem, `${(100 * (trail ? e.trail / TRAIL_RETO : Math.abs(2 * estado.m - 1))).toFixed(1)}%`,
      `${cor('#c06a32', 'quadro, parado')}${p?.mostra?.includes('gira') ? cor('#4f8fd0', 'gira com o guidão') : ''}${trail ? cor('#e07b22', 'trail') : ''}${fo === 'apertada' ? cor('#e0301e', 'esferas espremidas') : ''}${fo === 'frouxa' ? '<br>A folga está exagerada no desenho.' : ''}`);
    pg.porTempo(estado.m, ONDE(estado.m)); poe(sente, SENTE[fo]); poe(leit, pg.emLista(leituras(estado.m))); pg.frase.hidden = true; if (pg.numeros.open) poe(pg.leit, pg.emLista(leituras(estado.m)));
  }
  const ir = (m: number) => () => { if (livreDoPasso()) testar(''); estado.ate = m; pg.tocarOuNao(false); };

  marcar();
  pg.comecar({
    pecas: () => [], pronta: cena.pronta, acerta: cena.acerta, andar, pintar, escrever, porCima: () => {}, nomes: () => cena.nomes(pg.projeta, pg.medidas().w < 620), peca: () => ({ visivel: false }), valor: (id) => valorDaPeca(id, estado.m, folga()),
    marcos: () => (!livreDoPasso() && passo().de === passo().ate ? [] : [['batente da esquerda', ir(0)], ['reto', ir(RETO)], ['batente da direita', ir(1)]]),
    arrastar: (x) => { if (livreDoPasso() && estado.teste) testar(''); estado.m = estado.vai = x; estado.segura = true; }, guardar: () => { estado.saiu = estado.m; },
    entrar: (n) => { Object.assign(estado, { relogio: 0, tTeste: 0, vai: PASSOS[n].de, parada: 0, segura: false, ate: null }); f = 0; },
    responder: () => { estado.tTeste = 0; pg.tocarOuNao(true); }, aoESe: () => {},
    soltar: () => { Object.assign(estado, { teste: '', folga: 'certa', tTeste: 0 }); marcar(); mandar(estado, RETO); }, aoEscolher: () => { if (estado.teste) { estado.teste = ''; marcar(); } mandar(estado, RETO); estado.ate = RETO; },
    aoModo: () => { estado.teste = ''; marcar(); mandar(estado, RETO); estado.ate = RETO; pg.tocarOuNao(false); }, aoArrumar: () => { if (estado.modo === 'desmontar' && teste() && !estado.tocando) pg.tocarOuNao(true); },
  }, apoioDirecao());
  if (import.meta.env.DEV) (window as unknown as Record<string, { t?: () => number }>).__sistema.t = () => estado.relogio;
}

/** O que a página guarda além do que é do molde. `DURA` está na conta. */
const daDirecao = () => ({ ...doCurso(), m: RETO, vai: RETO, saiu: RETO, folga: 'certa' as Folga, teste: '' as Teste, /** segundos dentro do teste. */ tTeste: 0 });
export const DURACAO_DOS_TESTES = DURA;
