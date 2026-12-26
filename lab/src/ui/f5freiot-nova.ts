// Freio traseiro no molde das páginas de sistema (P62, piloto): do pé ao disco, em três modos sobre a mesma cena.
// A disposição, a câmera, os modos e o laço de quadro são do molde (./sistema/pagina.ts); peças, contas e textos vêm de ./freiot.
// Aqui não há relógio: quem manda é o pedal, de 0 a 1. O passo o pisa e solta sozinho, ou a pessoa o arrasta sob a cena.
import { estadoFreioT, FASES_T, FOLGA_REAL_T } from '../pecas/freio-t-vivo';
import { h, num } from './comum';
import { apoioFreioT } from './freiot/apoio';
import { cenaFreioT } from './freiot/cena';
import { bar, FASE, leituras, limite, MASSA, noPe, PE_100, PE_200, PNEU, PRESSAO_MAX, V0, valorDaPeca, valores, VEZES } from './freiot/conta';
import { DEFINICAO, PASSOS, type FocoF, type NomeVistaF, type VerF } from './freiot/definicao';
import { marca } from './sistema/controles';
import { pagina, trilho, type Agora, type Quadro, type QuadroDaVista } from './sistema/pagina';

/** Segundos para o pedal ir de solto ao fim do curso; pausa em cada ponta, quando pisa e solta; câmera lenta da roda. */
const CURSO = 3, PAUSA = 1.6, LENTA = 15;

export function montarF5FreioTNova(el: HTMLElement) {
  const pg = pagina<VerF, FocoF, ReturnType<typeof doFreio>>(el, DEFINICAO, { inicio: { modo: 'entender', passo: 0 }, palco: { chao: 0, perto: 0.012, pisoFundo: false, sombraMeia: 0.6, sombraCentro: [0.1, 0.3, -0.3] }, estado: doFreio() }), { est, estado, livreDoPasso, poe } = pg;
  const cena = cenaFreioT(est), passo = () => PASSOS[estado.passo]; cena.criarNomes((t) => pg.nome(t), (id) => pg.selecionar(id));
  let v = valores(0, true), ritmo = 0, f = 0;

  // ---------- Painel: Mexer ----------
  const cont = h('div', { class: 'comando3d' }), poeAbs = marca('ABS ligado (alivia a pressão quando a roda vai travar)', true, (x) => { estado.abs = x; }, cont); pg.marcaNomes(cont);
  const fase = h('p', { class: 'sis-frase' }), nota = h('p', { class: 'nota' }, `Folga real suposta: ${num(FOLGA_REAL_T, 2)} mm de cada lado; o desenho mostra ${VEZES} vezes maior.`), leit = h('dl', { class: 'leituras f5' }); pg.pMexer.append(cont, fase, nota, leit);

  // ---------- O pedal anda, e a moto freia ----------
  const vaiA = (m: number) => { estado.vai = m; estado.parada = 0; };
  function andar({ dt, indo, k }: Quadro): Agora {
    const lv = livreDoPasso(), p = passo(), antes = estado.m, anda = estado.tocando || estado.segura || estado.ate !== null; if (estado.tocando) estado.segura = false;
    if (indo) estado.m = estado.saiu + ((lv ? estado.vai : p.de) - estado.saiu) * k;
    else if (cena.pronta()) {
      if (anda) estado.relogio += dt;
      if (estado.ate !== null) estado.vai = estado.ate;
      else if (estado.tocando && Math.abs(estado.m - estado.vai) < 1e-6) {                  // chegou: espera um pouco e, se o passo pede, volta
        const pontas: [number, number] = lv ? [0, PE_100] : estado.eSe ? [0.5, PE_200] : [p.de, p.ate], cicla = lv || !!p.volta; estado.parada += dt;
        if (cicla ? estado.parada > PAUSA : estado.relogio < dt * 2 || estado.vai === p.de) vaiA(estado.vai === pontas[1] ? pontas[0] : pontas[1]);
      }
      if (estado.tocando || estado.ate !== null) { const d = estado.vai - estado.m; estado.m += Math.sign(d) * Math.min(Math.abs(d), dt / CURSO); if (estado.ate !== null && Math.abs(d) < 1e-6) { estado.ate = null; estado.segura = true; } }
    }
    ritmo = dt ? (estado.m - antes) / dt : 0; const s = estadoFreioT(estado.m); v = valores(s.forca, estado.abs);
    // Freia só com a força do pneu traseiro; solta, volta a andar. Roda travada não gira.
    if (anda) {
      const freia = v.pneu / MASSA; estado.veloc = freia > 0 ? Math.max(0, estado.veloc - freia * dt) : Math.min(V0, estado.veloc + 6 * dt); if (!v.travada) estado.giro += (estado.veloc / PNEU / LENTA) * dt;
      estado.parado = estado.veloc === 0 ? estado.parado + dt : 0; if (estado.parado > 2 && (lv || p.repete)) estado.veloc = V0;
    }
    if (lv) return { a: estado.vista, b: estado.vista, u: 0 };
    f = Math.min(1, Math.max(f, p.dura ? estado.relogio / p.dura : estado.relogio / 9));   // a câmera segue o relógio, não o pedal: não volta quando o pé solta
    if (indo) f = 0; const c = trilho(p.cam, f); return { ...c, quieta: c.u === 0 || c.a === c.b };
  }

  // ---------- Desenho ----------
  const DE_PERTO: Partial<Record<NomeVistaF, 'pinca' | 'mestre'>> = { pinca: 'pinca', pincaCorte: 'pinca', pincaFora: 'pinca', pincaAberta: 'pinca', borracha: 'pinca', pedal: 'mestre', pedalCorte: 'mestre', pedalAberto: 'mestre' };
  function pintar({ dt, indo, v: vv, vista }: QuadroDaVista) {
    const lv = livreDoPasso(), p = passo(), sep = estado.sepAlvo > 0 || estado.sep > 0.02, c = p.corte, abreP = !lv && !!p.abre && !indo && f > 0.3;
    // No passeio, o que fica em cena segue a vista a que a câmera está chegando; fora dele, o que a pessoa escolheu.
    const perto = lv ? (estado.corte || (sep && estado.foco !== 'sistema' ? estado.foco : '') || (estado.ver === 'pinca' || estado.ver === 'mestre' ? estado.ver : estado.proc ? 'pinca' : '')) as 'pinca' | 'mestre' | '' : DE_PERTO[vv.b as NomeVistaF] && (vv.u > 0.45 || DE_PERTO[vista as NomeVistaF]) ? DE_PERTO[vv.b as NomeVistaF]! : '';
    const sepDe = (x: FocoF) => (lv && estado.foco === x ? estado.sepAlvo : 0);
    cena.pintar({
      dt, quente: estado.quente, m: estado.m, s: estadoFreioT(estado.m), v, abs: estado.abs, giro: estado.giro, ritmo: indo ? 0 : ritmo, anda: estado.tocando || estado.segura, perto: perto || null, ver: lv ? estado.ver : 'tudo', corte: lv ? estado.corte : c && (c[1] < 0 || (!indo && f > c[1])) ? c[0] : '',
      abre: { pinca: abreP ? 1 : sepDe('pinca'), mestre: sepDe('mestre'), sistema: sepDe('sistema') }, mover: estado.modo === 'desmontar' ? estado.mover : {}, setas: lv || indo ? [] : p.setas ?? [], selecionada: estado.selecionada,
    });
  }

  // ---------- Textos que mudam com o instante ----------
  const cor = (c: string, t: string) => `<span class="sis-cor" style="background:${c}"></span>${t} `;
  function escrever() {
    const s = estadoFreioT(estado.m), lv = livreDoPasso(), lim = limite(v, estado.abs), moto = v.travada && estado.veloc > 0 ? 'roda travada: o pneu escorrega' : v.pneu > 0 ? (estado.veloc > 0 ? 'freando só com o traseiro' : 'parou') : estado.veloc < V0 ? 'voltando a andar' : `roda ${LENTA} vezes mais devagar`;
    pg.porPe(`Fluido na pinça: <b>${bar(v.pDepois)}</b> · moto: <b>${num(estado.veloc * 3.6, 0)} km/h</b> (${moto})`, `${Math.min(100, (100 * v.pDepois) / PRESSAO_MAX).toFixed(1)}%`,
      `${cor('#f2b632', 'fluido sem pressão')}${cor('#e0412c', 'com pressão')}${estado.abs && v.passou ? cor('#3c9bff', 'ABS aliviando') : ''}${lv ? `<br>${FASE[s.fase]}.` : ''}`);
    pg.porTempo(estado.m, noPe(estado.m)); poe(fase, `<strong>${FASE[s.fase]}.</strong>${lim ? ` ${lim}` : ''}`); poe(leit, pg.emLista(leituras(v, estado.abs)));
    const aviso = !lv && estado.eSe ? `<b style="color:var(--erro)">Ilustração.</b> ${lim || 'Sem ABS, o pé aperta cada vez mais.'}` : ''; pg.frase.hidden = !aviso; poe(pg.frase, aviso);
    if (pg.numeros.open) poe(pg.leit, pg.emLista([['Agora', FASE[s.fase]], ...leituras(v, estado.abs)]));
  }
  const ir = (m: number) => () => { estado.ate = m; pg.tocarOuNao(false); };

  pg.comecar({
    pecas: () => [], pronta: cena.pronta, acerta: cena.acerta, andar, pintar, porCima: () => {}, escrever,
    nomes: (_, geral) => { const l = cena.nomesDePerto(pg.projeta, pg.medidas().w < 620); return l.length ? l : geral(); },
    peca: (id) => ({ visivel: cena.veuDe(id) >= 0.5, desvio: cena.desvioDe(id) }), valor: (id) => valorDaPeca(id, v, estado.abs),
    marcos: () => (!livreDoPasso() && passo().de === passo().ate ? [] : [['solto', ir(0)], ['uma pastilha encosta', ir(FASES_T[1])], ['a outra encosta', ir(FASES_T[2])], ['100 N do pé', ir(PE_100)], ...(livreDoPasso() ? [['passa do limite', ir(PE_200)] as [string, () => void]] : [])]),
    arrastar: (x) => { estado.m = estado.vai = x; estado.segura = true; }, guardar: () => { estado.saiu = estado.m; },
    entrar: (n) => { Object.assign(estado, { abs: true, relogio: 0, vai: PASSOS[n].de, parada: 0, parado: 0, veloc: V0, segura: false }); f = 0; poeAbs(true); },
    responder: () => { if (passo().de !== passo().ate) { estado.relogio = 0; estado.m = passo().de; vaiA(passo().de); pg.tocarOuNao(true); } },
    aoESe: () => { estado.abs = !estado.eSe; poeAbs(estado.abs); estado.saiu = estado.m; Object.assign(estado, { relogio: 0, vai: passo().de, veloc: V0 }); },
    soltar: () => { estado.abs = true; poeAbs(true); vaiA(0); }, aoEscolher: () => {},
    aoModo: (m) => { vaiA(m === 'mexer' ? PE_100 : 0); estado.ate = m === 'mexer' ? PE_100 : 0; pg.tocarOuNao(false); }, aoArrumar: () => {},
  }, apoioFreioT());
  if (import.meta.env.DEV) (window as unknown as Record<string, { t?: () => number }>).__sistema.t = () => estado.giro;
}

/** O que a página guarda além do que é do molde. */
const doFreio = () => ({
  /** pedal, de 0 a 1; de onde saiu na troca; para onde vai. */ m: 0, saiu: 0, vai: 0, /** segundos do passo, e parado numa ponta do curso. */ relogio: 0, parada: 0, /** a pessoa segura o pedal: ele fica, a moto segue. */ segura: false,
  abs: true, /** m/s; segundos com a moto parada; giro da roda. */ veloc: V0, parado: 0, giro: 0,
});
