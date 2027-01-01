// Direção por dentro, no molde das páginas de sistema (P126): do guidão que vira ao trail no chão, em três modos sobre a mesma cena.
// A disposição, a câmera, os modos e o laço de quadro são do molde (./sistema/pagina.ts); peças, conta e textos vêm de ./direcao.
// Quem manda é o guidão, de 0 (batente da esquerda) a 1 (batente da direita). Nos testes do manual, quem manda é o relógio do teste.
import { h } from './comum';
import { apoioDirecao } from './direcao/apoio';
import { cenaDirecao } from './direcao/cena';
import { estadoDir, FOLGAS, leituras, noPuxa, noTomba, noToque, ONDE, RETO, SENTE, valorDaPeca, type Folga, type Teste } from './direcao/conta';
import { DEFINICAO, PASSOS, type FocoDir, type NomeVistaDir, type VerDir } from './direcao/definicao';
import { doPasso, LISTA, PERTO, textoDoPe } from './direcao/quadro';
import { botao, linha } from './sistema/controles';
import { andarCurso, doCurso, mandar } from './sistema/curso';
import { pagina, trilho, type Agora, type Quadro, type QuadroDaVista } from './sistema/pagina';

/** Segundos de um batente ao outro; pausa em cada ponta. */
const CURSO = 3.2, PAUSA = 0.9;

export function montarF5Direcao(el: HTMLElement) {
  const pg = pagina<VerDir, FocoDir, ReturnType<typeof daDirecao>>(el, DEFINICAO, { inicio: { modo: 'entender', passo: 0 }, palco: { chao: 0, perto: 0.012, longe: 16, pisoFundo: false, sombraMeia: 0.6, sombraCentro: [0, 0.3, -1.2] }, estado: daDirecao() }), { est, estado, livreDoPasso, poe } = pg;
  const cena = cenaDirecao(est, pg.moto), passo = () => PASSOS[estado.passo]; cena.criarNomes((t) => pg.nome(t), (id) => pg.selecionar(id));
  let e = estadoDir(RETO), f = 0, naCena: ReturnType<typeof doPasso> | null = null;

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
  const veTrail = () => estado.ver === 'trail' || estado.vista === 'chao', feito = (...x: string[]) => estado.modo === 'desmontar' && x.includes(estado.feitos.at(-1) ?? '');
  function pintar({ dt, indo, v: vv, vista }: QuadroDaVista) {
    const p = noPasso(), t = teste(), sep = estado.sepAlvo, doProc = feito('pd4', 'pd5', 'pd6', 'pd7'), corte = !!estado.corte || doProc, perto = PERTO[vista] ?? '';
    const que = p ? doPasso(p, f, indo, vv.b as NomeVistaDir, vista as NomeVistaDir) : {
      folga: folga(), ergue: !!t || (estado.modo === 'desmontar' && estado.feitos.includes('pd1')), perto: corte && !perto ? 'pecas' as const : perto || (estado.ver === 'pecas' ? 'pecas' as const : '' as const), corte, abre: sep, gira: false, trail: veTrail(), batente: true, semBaixo: false, lista: LISTA[vista] ?? '' as const,
    };
    naCena = que; cena.pintar({ ...que, dt, quente: estado.quente, e, balanca: que.semBaixo ? noTomba(estado.relogio - (p!.sem ?? 0) * (p!.dura ?? 9)) : t === 'puxa' ? noPuxa(estado.tTeste, que.folga) : 0, tanque: doProc, solto: feito('pd5', 'pd6'), selecionada: estado.selecionada });
  }

  // ---------- Textos que mudam com o instante ----------
  function escrever() {
    const p = noPasso(), fo = folga(); pg.porPe(...textoDoPe({ m: estado.m, e, teste: teste(), folga: fo, trail: p ? !!p.mostra?.includes('trail') : veTrail(), gira: !!p?.mostra?.includes('gira'), semBaixo: !!naCena?.semBaixo, corte: !!naCena?.corte, lista: naCena?.lista ?? '' }));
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

/** O que a página guarda além do que é do molde. */
const daDirecao = () => ({ ...doCurso(), m: RETO, vai: RETO, saiu: RETO, folga: 'certa' as Folga, teste: '' as Teste, /** segundos dentro do teste. */ tTeste: 0 });
