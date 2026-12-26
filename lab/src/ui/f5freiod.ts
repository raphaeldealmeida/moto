// Freio dianteiro no molde das páginas de sistema (P63.1): da mão ao disco, em três modos sobre a mesma cena.
// A disposição, a câmera, os modos e o laço de quadro são do molde (./sistema/pagina.ts); peças, contas e textos vêm de ./freiod.
// Quem manda é a manete, de 0 a 1. O passo a puxa e solta sozinho, ou a pessoa a arrasta sob a cena.
import { estadoFreio, FASES, FOLGA_REAL } from '../pecas/freio-vivo';
import { h, num } from './comum';
import { apoioFreioD } from './freiod/apoio';
import { cenaFreioD } from './freiod/cena';
import { bar, FASE, folga, leituras, LIMITE, MAN_100, MAN_200, MASSA, N, naMao, PNEU, PRESSAO_MAX, V0, valorDaPeca, valores, VEZES } from './freiod/conta';
import { DEFINICAO, PASSOS, type FocoD, type NomeVistaD, type VerD } from './freiod/definicao';
import { marca } from './sistema/controles';
import { andarCurso, doCurso, mandar } from './sistema/curso';
import { pagina, trilho, type Agora, type Quadro, type QuadroDaVista } from './sistema/pagina';

/** Segundos para a manete ir de solta ao fim do curso; pausa em cada ponta; câmera lenta da roda; tempo do ABS com e sem alívio, no passo dele. */
const CURSO = 3, PAUSA = 1.6, LENTA = 15, ALIVIA = 2.4, SEGURA = 2;
/** Com o pino-guia preso, a pinça não corre: a manete vai só até a pastilha do pistão encostar. */
const PRESO: [number, number] = [0.15, FASES[1]];

export function montarF5FreioD(el: HTMLElement, arg?: string) {
  const inicio = { modo: 'entender' as const, passo: arg?.toLowerCase() === 'pinca' ? 2 : 0 };
  const pg = pagina<VerD, FocoD, ReturnType<typeof doFreio>>(el, DEFINICAO, { inicio, palco: { chao: 0, perto: 0.012, pisoFundo: false, sombraMeia: 0.6, sombraCentro: [0.1, 0.4, -1.1] }, estado: doFreio() }), { est, estado, livreDoPasso, poe } = pg;
  const cena = cenaFreioD(est), passo = () => PASSOS[estado.passo]; cena.criarNomes((t) => pg.nome(t), (id) => pg.selecionar(id));
  let v = valores(0, false), ritmo = 0, f = 0;

  // ---------- Painel: Mexer ----------
  const cont = h('div', { class: 'comando3d' }), poeAbs = marca('ABS aliviando (válvula de saída aberta)', false, (x) => { estado.abs = x; }, cont); pg.marcaNomes(cont);
  const fase = h('p', { class: 'sis-frase' }), nota = h('p', { class: 'nota' }, `Folga real suposta: ${num(FOLGA_REAL, 2)} mm de cada lado; o desenho mostra ${VEZES} vezes maior.`), leit = h('dl', { class: 'leituras f5' }); pg.pMexer.append(cont, fase, nota, leit);
  // Barras de folga e pressão, sobre a cena, no passo que pergunta quando a pressão sobe.
  const med = h('div', { class: 'fd-medidor', hidden: '' }); med.innerHTML = '<b>folga</b><span><i></i></span><b>pressão</b><span><i></i></span>'; pg.palco.append(med); const [bFolga, bPressao] = med.querySelectorAll('i');

  // ---------- A manete anda, e a moto freia ----------
  const vaiA = (m: number) => mandar(estado, m), preso = () => !livreDoPasso() && estado.eSe;
  function andar({ dt, indo, k }: Quadro): Agora {
    const lv = livreDoPasso(), p = passo(), antes = estado.m, dura = (m: number) => CURSO * (lv ? 1 : p.lento?.find(([x]) => m < x - 1e-6)?.[1] ?? 1);
    const anda = andarCurso(estado, { dt, indo, k }, { livre: lv, pronta: cena.pronta() && (!!p.abre || lv || cena.montada()), de: preso() ? PRESO[0] : p.de, pontas: lv ? [0, MAN_100] : preso() ? PRESO : [p.de, p.ate], cicla: lv || !!p.volta, dura, pausa: PAUSA });
    if (!lv && p.abs && !indo) { const x = estado.relogio % (ALIVIA + SEGURA) > SEGURA; if (x !== estado.abs) { estado.abs = x; poeAbs(x); } }
    ritmo = dt ? (estado.m - antes) / dt : 0; v = valores(estadoFreio(estado.m).forca, estado.abs);
    // Freia com a força do pneu, até o limite de aderência; solta, volta a andar.
    if (anda) {
      const freia = Math.min(v.pneu / MASSA, LIMITE); estado.veloc = freia > 0 ? Math.max(0, estado.veloc - freia * dt) : Math.min(V0, estado.veloc + 6 * dt); estado.giro += (estado.veloc / PNEU / LENTA) * dt;
      estado.parado = estado.veloc === 0 ? estado.parado + dt : 0; if (estado.parado > 2 && !lv && p.repete) estado.veloc = V0;
    }
    if (lv) return { a: estado.vista, b: estado.vista, u: 0 };
    f = indo ? 0 : Math.min(1, Math.max(f, estado.relogio / (p.dura ?? 9)));   // a câmera segue o relógio, não a manete: não volta quando a mão solta
    const c = trilho(p.cam, f); return { ...c, quieta: (c.u === 0 || c.a === c.b) && (!!p.abre || cena.montada()) };
  }

  // ---------- Desenho ----------
  const DE_PERTO: Partial<Record<NomeVistaD, 'pinca' | 'mestre'>> = { pinca: 'pinca', pincaCorte: 'pinca', pincaFora: 'pinca', pincaAberta: 'pinca', borracha: 'pinca', guidao: 'mestre', guidaoCorte: 'mestre', mestreAberto: 'mestre' };
  function pintar({ dt, indo, v: vv, vista }: QuadroDaVista) {
    const lv = livreDoPasso(), p = passo(), sep = estado.sepAlvo > 0 || estado.sep > 0.02, c = p.corte, abreP = !lv && !!p.abre && !indo && f > 0.42, proc = estado.modo === 'desmontar' ? estado.proc : '', s = estadoFreio(estado.m);
    // No passeio, o que fica em cena segue a vista a que a câmera está chegando; fora dele, o que a pessoa escolheu.
    const perto = lv ? (estado.corte || (sep && estado.foco !== 'sistema' ? estado.foco : '') || (estado.ver === 'pinca' || estado.ver === 'mestre' ? estado.ver : proc === 'proc.pastilhas_d' ? 'pinca' : '')) as 'pinca' | 'mestre' | '' : DE_PERTO[vv.b as NomeVistaD] && (vv.u > 0.45 || DE_PERTO[vista as NomeVistaD]) ? DE_PERTO[vv.b as NomeVistaD]! : '';
    const sepDe = (x: FocoD) => (lv && estado.foco === x ? estado.sepAlvo : 0), corta = !!c && (c[1] < 0 || (!indo && f > c[1]));
    cena.pintar({
      dt, quente: estado.quente, m: estado.m, s, v, abs: estado.abs, giro: estado.giro, ritmo: indo ? 0 : ritmo, anda: estado.tocando || estado.segura, perto: perto || null, ver: proc === 'proc.folga_direcao' ? 'direcao' : proc ? 'freio' : lv ? estado.ver : p.ver ?? 'tudo', corte: lv ? estado.corte : corta ? c![0] : '',
      frente: !lv && p.ver === 'fluido' ? Math.min(1, estado.m / FASES[0]) : null, abre: { pinca: abreP ? 1 : sepDe('pinca'), mestre: sepDe('mestre'), sistema: sepDe('sistema') }, mover: proc ? estado.mover : {}, esterca: !!proc && estado.feitos.at(-1) === 'pd2', passeio: !lv, setas: lv || indo || !cena.montada() ? [] : p.setas ?? [], selecionada: estado.selecionada,
    });
  }
  function porCima(_: QuadroDaVista, op: string, quieta: boolean) {
    const mostra = !livreDoPasso() && !!passo().medidor && quieta; if (med.hidden === mostra) med.hidden = !mostra; if (!mostra) return;
    med.style.opacity = op; bFolga.style.width = `${(100 * folga(estado.m)).toFixed(1)}%`; bPressao.style.width = `${Math.min(100, (100 * v.pDepois) / PRESSAO_MAX).toFixed(1)}%`; bPressao.style.background = v.pDepois > 1e4 ? '#e0412c' : ''; med.style.bottom = `${pg.medidas().h - pg.medidas().peTopo + 10}px`;
  }

  // ---------- Textos que mudam com o instante ----------
  const cor = (c: string, t: string) => `<span class="sis-cor" style="background:${c}"></span>${t} `;
  function escrever() {
    const s = estadoFreio(estado.m), lv = livreDoPasso(), moto = v.pneu > 0 ? (estado.veloc > 0 ? 'freando' : 'já parou') : estado.veloc < V0 ? 'voltando a andar' : `roda ${LENTA} vezes mais devagar`;
    pg.porPe(preso() ? 'Ilustração: sem conta de pressão' : `Fluido na pinça: <b>${bar(v.pDepois)}</b> · moto: <b>${num(estado.veloc * 3.6, 0)} km/h</b> (${moto})`, `${Math.min(100, (100 * v.pDepois) / PRESSAO_MAX).toFixed(1)}%`,
      `${cor('#f2b632', 'fluido sem pressão')}${cor('#e0412c', 'com pressão')}${estado.abs || (!lv && passo().abs) ? cor('#3c9bff', 'ABS aliviando') : ''}${lv ? `<br>${FASE[s.fase]}.` : ''}`);
    pg.porTempo(estado.m, naMao(estado.m)); poe(fase, `<strong>${FASE[s.fase]}.</strong>${s.pressiona ? ` Cada pastilha aperta com ${N(v.aperto)}.` : ''}${estado.abs ? ' ABS aliviando: a válvula de entrada fecha e a de saída abre; a pressão cai só entre a unidade e a pinça. A manete pulsa quando a bomba devolve o fluido.' : ''}`); poe(leit, pg.emLista(leituras(v, estado.abs)));
    const aviso = preso() ? '<b style="color:var(--erro)">Ilustração.</b> A pinça não corre, e a outra pastilha não chega ao disco. Só um lado aperta: essa pastilha gasta mais, e o freio perde força.' : ''; pg.frase.hidden = !aviso; poe(pg.frase, aviso);
    if (pg.numeros.open) poe(pg.leit, pg.emLista([['Agora', FASE[s.fase]], ...leituras(v, estado.abs)]));
  }
  const ir = (m: number) => () => { estado.ate = m; pg.tocarOuNao(false); };

  // As mangueiras dizem a pressão delas no passo do ABS e em "O ABS".
  const comPressao = (id: string) => (id === 'freio.d.mangueira_mestre_abs' ? v.pAntes : id === 'freio.d.mangueira_abs_pinca' ? v.pDepois : 0), iNome = new Map(DEFINICAO.nomes.map((n) => [n.t, n.id]));
  pg.comecar({
    pecas: () => [], pronta: cena.pronta, acerta: cena.acerta, andar, pintar, porCima, escrever,
    nomes: (_, geral) => {
      const perto = cena.nomesDePerto(pg.projeta, pg.medidas().w < 620); if (perto.length) return perto; const l = geral(), noAbs = (livreDoPasso() ? estado.ver : passo().ver) === 'abs';
      for (const c of l) { const t = c.el.dataset.t ??= c.el.textContent!, p = noAbs ? comPressao(iNome.get(t) ?? '') : 0, x = p > 1e4 ? `${t}: ${bar(p)}` : t; if (c.el.textContent !== x) c.el.textContent = x; } return l;
    },
    peca: (id) => ({ visivel: cena.veuDe(id) >= 0.5, desvio: cena.desvioDe(id) }), valor: (id) => valorDaPeca(id, v, estado.abs),
    marcos: () => (!livreDoPasso() && passo().de === passo().ate ? [] : [['solta', ir(0)], ['uma pastilha encosta', ir(FASES[1])], ['a outra encosta', ir(FASES[2])], ['100 N dos dedos', ir(MAN_100)], ...(livreDoPasso() || passo().ate > MAN_100 ? [['200 N', ir(MAN_200)] as [string, () => void]] : [])]),
    arrastar: (x) => { estado.m = estado.vai = x; estado.segura = true; }, guardar: () => { estado.saiu = estado.m; },
    entrar: (n) => { Object.assign(estado, { abs: false, relogio: 0, vai: PASSOS[n].de, parada: 0, parado: 0, veloc: V0, segura: false }); f = 0; poeAbs(false); },
    responder: () => { if (passo().de !== passo().ate) { estado.relogio = 0; estado.m = passo().de; vaiA(passo().de); pg.tocarOuNao(true); } },
    aoESe: () => { estado.saiu = estado.m; const de = preso() ? PRESO[0] : passo().de; Object.assign(estado, { relogio: 0, vai: de, parada: 0, veloc: V0 }); },
    soltar: () => { estado.abs = false; poeAbs(false); vaiA(0); }, aoEscolher: () => {},
    aoModo: (m) => { vaiA(m === 'mexer' ? MAN_100 : 0); estado.ate = m === 'mexer' ? MAN_100 : 0; pg.tocarOuNao(false); }, aoArrumar: () => {},
  }, apoioFreioD());
  if (import.meta.env.DEV) (window as unknown as Record<string, { t?: () => number }>).__sistema.t = () => estado.giro;
}

/** O que a página guarda além do que é do molde. */
const doFreio = () => ({
  /** a manete. */ ...doCurso(), /** o ABS está aliviando agora. */ abs: false, /** m/s; segundos com a moto parada; giro da roda. */ veloc: V0, parado: 0, giro: 0,
});
