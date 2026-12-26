// Suspensão traseira no molde das páginas de sistema (P63.2): da roda que sobe à lomba com e sem óleo, em três modos sobre a mesma cena.
// A disposição, a câmera, os modos e o laço de quadro são do molde (./sistema/pagina.ts); peças, contas e textos vêm de ./suspt.
// Quem manda é o curso da roda, de 0 (solta no ar) a 1 (fim do curso). Na lomba, quem manda é o tempo, e o curso sai da conta dela.
import { CURSO_MAX, CURSO_PARADA, ENTRADA, estadoSusp } from '../pecas/susp-viva';
import { h, num } from './comum';
import { linha, botao } from './sistema/controles';
import { andarCurso, doCurso, mandar } from './sistema/curso';
import { pagina, trilho, type Agora, type Quadro, type QuadroDaVista } from './sistema/pagina';
import { apoioSuspT } from './suspt/apoio';
import { cenaSuspT, type QuadroS } from './suspt/cena';
import { andarHistoria, daLinha, fase, instante, kgN, leituras, lenta, LOMBA, naLinha, noInstante, PARADA, sinal, T0, valorDaPeca, type Caso, type Historia } from './suspt/conta';
import { DEFINICAO, PASSOS, type NomeVistaS, type VerS } from './suspt/definicao';
import { graficoDaLomba } from './suspt/grafico';
import type { FocoS } from './suspt/separar';

/** Segundos para a roda ir de solta ao fim do curso; pausa em cada ponta. */
const CURSO = 2.6, PAUSA = 1.1;

export function montarF5SuspTras(el: HTMLElement) {
  const pg = pagina<VerS, FocoS, ReturnType<typeof daSuspensao>>(el, DEFINICAO, { inicio: { modo: 'entender', passo: 0 }, palco: { chao: -0.162, perto: 0.012, longe: 16, pisoFundo: false, sombraMeia: 0.62, sombraCentro: [0, 0.25, -0.25] }, estado: daSuspensao() }), { est, estado, livreDoPasso, poe } = pg;
  const cena = cenaSuspT(est, pg.moto), passo = () => PASSOS[estado.passo]; cena.criarNomes((t) => pg.nome(t), (id) => pg.selecionar(id));
  let e = estadoSusp(CURSO_PARADA), ritmo = 0, f = 0;

  // ---------- Painel: Mexer ----------
  const cont = h('div', { class: 'comando3d' }), nav = linha(), lombas = (['com', 'sem'] as Caso[]).map((c) => { const b = botao(c === 'com' ? 'Passar na lomba' : 'Passar na lomba sem o óleo', () => passar(c)); nav.append(b); return b; }); cont.append(nav); pg.marcaNomes(cont);
  const dizFase = h('p', { class: 'sis-frase' }), nota = h('p', { class: 'nota' }, 'A força da mola é calculada, e o interior do amortecedor é suposto.'), leit = h('dl', { class: 'leituras f5' }); pg.pMexer.append(cont, dizFase, nota, leit);
  const graf = graficoDaLomba(); pg.palco.append(graf.el);

  // ---------- A roda sobe e desce, ou a moto passa na lomba ----------
  const comeca = (c: Caso | null) => { estado.lomba = c ? { caso: c, t: T0, volta: 0 } : null; };
  /** Fora do passeio: uma passagem, e a moto fica parada depois dela. */
  function passar(c: Caso) { pg.deslizar(); pg.fechar3d(); pg.escolherVer('tudo'); pg.soltarOnde(); Object.assign(estado, { vista: 'lomba', camSolta: false, ate: null, vai: PARADA, segura: false, corte: 'lado' }); comeca(c); pg.tocarOuNao(true); pg.arrumar(); }
  function andar({ dt, indo, k }: Quadro): Agora {
    const lv = livreDoPasso(), p = passo(), L = estado.lomba, antes = e.L;
    if (L && !indo) {
      const anda = estado.tocando || estado.ate !== null;
      if (cena.pronta() && anda) {
        if (estado.ate !== null) { const alvo = daLinha(estado.ate), d = alvo - L.t, passo_ = dt / lenta(L.t) * 1.5; L.volta = 0; L.t += Math.sign(d) * Math.min(Math.abs(d), passo_); if (Math.abs(alvo - L.t) < 1e-6) estado.ate = null; }
        else if (andarHistoria(L, dt, !lv) && lv) { estado.lomba = null; estado.zc = 0; estado.saiu = estado.m; mandar(estado, PARADA); estado.ate = PARADA; pg.tocarOuNao(false); if (estado.corte === 'lado') estado.corte = ''; pg.arrumar(); }
        estado.giro += (LOMBA.velocidade / ENTRADA.Rt / lenta(L.t)) * dt;
      }
      const x = noInstante(L); estado.zc = x.zc; estado.zr = x.zr; estado.folga = x.folga; estado.m = estado.vai = x.curso / CURSO_MAX; estado.relogio += anda ? dt : 0;
    } else {
      andarCurso(estado, { dt, indo, k }, { livre: lv, pronta: cena.pronta() && (!!p.abre || lv || cena.montada()), de: L ? PARADA : p.de, pontas: lv ? [0, 1] : [p.de, p.ate], cicla: lv || p.de !== p.ate, dura: CURSO * (lv ? 1 : p.lento ?? 1), pausa: PAUSA });
      estado.zc = indo ? estado.saiuZ * (1 - k) : estado.zc + (0 - estado.zc) * Math.min(1, dt * 6);
    }
    e = estadoSusp(estado.m * CURSO_MAX); ritmo = dt ? (antes - e.L) / dt : 0;
    if (lv) return { a: estado.vista, b: estado.vista, u: 0 };
    f = indo ? 0 : Math.min(1, Math.max(f, estado.relogio / (p.dura ?? 9)));   // a câmera segue o relógio, não a roda: não volta quando ela desce
    const c = trilho(p.cam, f); return { ...c, quieta: (c.u === 0 || c.a === c.b) && (!!p.abre || cena.montada()) };
  }

  // ---------- Desenho ----------
  const DE_PERTO: Partial<Record<NomeVistaS, QuadroS['perto']>> = { corteTras: 'corte', furos: 'corte', aberto: 'aberto', amort: 'junta' };
  /** Que nomes cabem em cada vista. */
  const LISTA = (): Partial<Record<string, QuadroS['lista']>> => ({ lado: 'longe', amort: 'presos', medidas: 'medidas', corteTras: 'corte', furos: 'furos', corteLado: 'cortado', lomba: estado.lomba ? 'lomba' : 'longe' });
  function pintar({ dt, indo, v: vv, vista }: QuadroDaVista) {
    const lv = livreDoPasso(), p = passo(), sepAmort = estado.foco === 'amort' && (estado.sepAlvo > 0 || estado.sep > 0.02), abreP = !lv && !!p.abre && !indo && f > 0.14, L = estado.lomba, corte = lv ? estado.corte : p.corte ?? '', medidas = lv ? estado.ver === 'medidas' : false;
    // No passeio, o que fica em cena segue a vista a que a câmera está chegando; fora dele, o que a pessoa escolheu.
    const perto = lv ? (corte === 'tras' ? 'corte' : sepAmort ? 'aberto' : '') : DE_PERTO[vv.b as NomeVistaS] ?? '';
    cena.pintar({
      dt, quente: estado.quente, e, ritmo: indo ? 0 : ritmo, anda: estado.tocando || estado.segura || estado.ate !== null, zc: estado.zc, lomba: L ? -LOMBA.velocidade * L.t : null, giro: estado.giro, semOleo: L?.caso === 'sem', perto, ver: lv ? estado.ver : p.abre ? 'tudo' : p.ver ?? 'tudo', corte,
      abre: { sistema: lv && estado.foco === 'sistema' ? estado.sepAlvo : 0, amort: abreP ? 1 : lv && estado.foco === 'amort' ? estado.sepAlvo : 0 }, mostra: indo ? [] : lv ? (medidas ? ['medidas', 'encurta'] : corte === 'tras' ? ['mola', 'oleo'] : []) : p.mostra ?? [],
      selecionada: estado.selecionada, lista: (estado.ver === 'semRoda' && lv && vista === 'traseira' ? 'fora' : LISTA()[vista]) ?? 'fora',
    });
  }
  function porCima(_: QuadroDaVista, op: string, quieta: boolean) { const L = estado.lomba; graf.por(!!L && quieta, op, L, noInstanteDaTela()); if (L) graf.lugar(pg.medidas(), pg.topoLivre(), pg.estreita(), pg.livre().x1); }
  const noInstanteDaTela = () => (estado.lomba ? noInstante(estado.lomba) : instante('com', T0));

  // ---------- Textos que mudam com o instante ----------
  const cor = (c: string, t: string) => `<span class="sis-cor" style="background:${c}"></span>${t} `;
  function escrever(vista: string) {
    const L = estado.lomba, lv = livreDoPasso(), p = passo(), mostra = lv ? (estado.ver === 'medidas' ? ['medidas'] : estado.corte === 'tras' ? ['mola', 'oleo'] : []) : p.mostra ?? [], tem = (x: string) => mostra.includes(x as never), dentro = (lv ? !!estado.corte : !!p.corte) && !p.lomba && !L;
    const leg = L ? cor('var(--st-com)', 'com óleo') + cor('var(--st-sem)', 'sem óleo') + cor('#6b7280', 'altura da moto parada') : [tem('arco') || tem('medidas') ? cor('#2f6fd0', 'roda') : '', tem('medidas') || tem('encurta') ? cor('#e07b22', 'amortecedor') : '', dentro ? cor('#2fa39a', 'óleo') + cor('#bfe0ff', 'gás') : '', tem('mola') ? cor('#ffb020', 'força da mola') : '', tem('oleo') ? cor('#2f6fd0', 'movimento do tubo') + cor('#0d6f66', 'força do óleo') : ''].join('');
    if (L) pg.porPe(`Traseira: <b>${sinal(estado.zc)} mm</b> · eixo da roda: <b>${sinal(estado.zr)} mm</b>${estado.folga > 0.5 ? ' (roda no ar)' : ''}`, `${(100 * naLinha(L.t)).toFixed(1)}%`, `${leg}<br>${L.caso === 'com' ? 'Com óleo' : 'Sem óleo'}. Câmera lenta: ${num(lenta(L.t), lenta(L.t) > 5 ? 0 : 1)} vezes.`);
    else pg.porPe(`Roda: <b>${num(e.curso, 0)} mm</b> de ${num(CURSO_MAX, 0)} · amortecedor: <b>${num(e.encurtou, 0)} mm</b>`, `${(100 * estado.m).toFixed(1)}%`, `${leg}${cor('linear-gradient(90deg,#a3121f,#ff8a2a)', 'mola: mais clara, mais força')}${lv ? `<br>${fase(e)}` : ''}${vista === 'aberto' || dentro ? '<br>O interior do amortecedor é suposto.' : ''}`);
    if (L) pg.porTempo(naLinha(L.t), L.t < 0 ? 'antes da lomba' : `${num(L.t, 2)} s depois de tocar na lomba`); else pg.porTempo(estado.m, estado.m < 0.005 ? 'roda solta no ar' : `a roda subiu ${num(e.curso, 0)} mm`);
    poe(dizFase, L ? `<strong>${L.caso === 'com' ? 'Com óleo: a traseira sobe uma vez e assenta.' : 'Sem óleo: a mola devolve toda a energia, e a traseira fica pulando.'}</strong> Alturas contadas a partir da moto parada.` : `<strong>${fase(e)}</strong> A mola empurra com ${kgN(e.forca)}, valor suposto.`); poe(leit, pg.emLista(leituras(e))); pg.frase.hidden = true;
    lombas.forEach((b, i) => b.setAttribute('aria-pressed', String(L?.caso === (i ? 'sem' : 'com')))); if (pg.numeros.open) poe(pg.leit, pg.emLista([...leituras(e), ...(L ? [['Traseira da moto', `${sinal(estado.zc)} mm`], ['Eixo da roda', `${sinal(estado.zr)} mm`]] as [string, string][] : [])]));
  }
  const ir = (m: number) => () => { estado.ate = m; pg.tocarOuNao(false); };

  pg.comecar({
    pecas: () => [], pronta: cena.pronta, acerta: cena.acerta, andar, pintar, porCima, escrever, nomes: () => cena.nomes(pg.projeta, pg.medidas().w < 620),
    peca: () => ({ visivel: false }), valor: (id) => valorDaPeca(id, e),
    marcos: () => (estado.lomba ? [['encosta na lomba', ir(naLinha(0))], ['sai da lomba', ir(naLinha(LOMBA.comprimento / LOMBA.velocidade))], ['1 segundo depois', ir(naLinha(1))]] : !livreDoPasso() && passo().de === passo().ate ? [] : [['roda solta', ir(0)], ['moto parada', ir(PARADA)], ['fim do curso', ir(1)]]),
    arrastar: (x) => { if (estado.lomba) { estado.lomba.t = daLinha(x); estado.lomba.volta = 0; } else estado.m = estado.vai = x; estado.segura = true; },
    guardar: () => { estado.saiu = estado.m; estado.saiuZ = estado.zc; },
    entrar: (n) => { Object.assign(estado, { relogio: 0, vai: PASSOS[n].de, parada: 0, segura: false, ate: null }); f = 0; comeca(PASSOS[n].lomba ?? null); },
    responder: () => { const p = passo(); if (p.lomba) comeca(p.lomba); else if (p.de !== p.ate) mandar(estado, p.de); pg.tocarOuNao(true); }, aoESe: () => {},
    soltar: () => { comeca(null); mandar(estado, PARADA); }, aoEscolher: () => { if (estado.lomba) comeca(null); mandar(estado, PARADA); },
    aoModo: () => { comeca(null); mandar(estado, PARADA); estado.ate = PARADA; pg.tocarOuNao(false); }, aoArrumar: () => {},
  }, apoioSuspT());
  if (import.meta.env.DEV) (window as unknown as Record<string, { t?: () => number }>).__sistema.t = () => estado.relogio;
}

/** O que a página guarda além do que é do molde. */
const daSuspensao = () => ({
  ...doCurso(), /** a passagem pela lomba, quando há. */ lomba: null as Historia | null, /** alturas da traseira e do eixo da roda (mm, a partir da moto parada); de onde a traseira saiu na troca. */ zc: 0, zr: 0, saiuZ: 0, /** vão entre o pneu e o chão (mm). */ folga: 0, giro: 0,
});
