// Quadro em 3D, no molde das páginas de sistema (P128): por que é perimetral, o que prende nele e por onde a força passa ao frear, ao acelerar e na lombada.
// A disposição, a câmera e os modos são do molde (./sistema/pagina.ts); peças e caminhos, de ../pecas/quadro-vivo.ts; textos e cena, de ./quadro.
import type { Sit } from '../pecas/quadro-vivo';
import { h } from './comum';
import { apoioQuadro } from './quadro/apoio';
import { cenaQuadro } from './quadro/cena';
import { DEFINICAO, PASSOS, type FocoQ, type NomeVistaQ, type VerQ } from './quadro/definicao';
import { ateDe, doPasso, DURA_LUZ, livre, ORDEM, SITUACOES, textoDoPe, type DoPassoQ } from './quadro/quadro';
import { botao, linha } from './sistema/controles';
import { pagina, trilho, type Agora, type Quadro, type QuadroDaVista } from './sistema/pagina';

export function montarF5Quadro(el: HTMLElement) {
  const pg = pagina<VerQ, FocoQ, ReturnType<typeof doQuadro>>(el, DEFINICAO, { inicio: { modo: 'entender', passo: 0 }, palco: { chao: 0, perto: 0.02, longe: 20, pisoFundo: false, sombraMeia: 1.1, sombraCentro: [0, 0.5, -0.65] }, estado: doQuadro() }), { est, estado, livreDoPasso, poe } = pg;
  const cena = cenaQuadro(est, pg.moto), passo = () => PASSOS[estado.passo]; cena.criarNomes((t) => pg.nome(t), (id) => pg.selecionar(id));
  let f = 0, naCena: DoPassoQ = { sit: '', fixa: false, so: false, lista: '' };

  // ---------- Painel: Mexer ----------
  const cont = h('div', { class: 'comando3d' }), l = linha(), bs = ORDEM.map((s) => { const b = botao(SITUACOES[s].botao, () => { const liga = estado.sit !== s; porSit(liga ? s : ''); pg.tocarOuNao(true); }); l.append(b); return b; });
  cont.append(h('p', { class: 'nota' }, 'O que acontece com a moto:'), l); pg.marcaNomes(cont);
  const diz = h('p', { class: 'sis-frase', 'aria-live': 'polite' }); pg.pMexer.append(cont, diz, h('p', { class: 'nota' }, 'A luz mostra por onde a força passa. Ela não mede nada: aqui não há conta de força, de tensão nem de rigidez.'));
  const marcar = () => ORDEM.forEach((s, i) => bs[i].setAttribute('aria-pressed', String(estado.sit === s)));
  function porSit(s: Sit | '') {
    pg.deslizar(); pg.fechar3d(); Object.assign(estado, { sit: s, m: 0, camSolta: false }); marcar(); pg.soltarOnde(); if (s && s !== 'contorno') { pg.escolherVer('tudo'); estado.vista = s === 'frear' || s === 'buraco_d' ? 'frente' : 'tras'; } else if (s) { pg.escolherVer('quadro'); estado.vista = 'cima'; } pg.arrumar();
  }

  // ---------- A força anda, e as marcas seguem ----------
  const mostra = (vista: string, indo: boolean): DoPassoQ => (livreDoPasso() ? livre({ sit: estado.sit, ver: estado.ver, corte: !!estado.corte, separa: estado.sepAlvo > 0, vista: vista as NomeVistaQ }) : doPasso(passo(), f, indo, vista as NomeVistaQ));
  function andar({ dt, indo }: Quadro): Agora {
    const lv = livreDoPasso(), p = passo(), corre = cena.pronta() && !indo;
    if (corre && estado.tocando) { estado.relogio += dt; estado.t += dt; }
    if (!lv) f = indo ? 0 : Math.min(1, Math.max(f, estado.relogio / p.dura));
    const sit = lv ? estado.sit : p.sit && f >= p.acende ? p.sit : '';
    if (!sit) estado.m = 0; else if (estado.ate !== null) { const d = estado.ate - estado.m; estado.m += Math.sign(d) * Math.min(Math.abs(d), dt / DURA_LUZ); if (Math.abs(estado.ate - estado.m) < 1e-6) estado.ate = null; } else if (corre && estado.tocando) estado.m = Math.min(1, estado.m + dt / DURA_LUZ);
    if (lv) return { a: estado.vista, b: estado.vista, u: 0 }; const c = trilho(p.cam, f); return { ...c, quieta: (c.u === 0 || c.a === c.b) && cena.montada() };
  }
  function pintar({ dt, indo, vista }: QuadroDaVista) {
    naCena = mostra(vista, indo); const sit = naCena.sit; cena.pintar({ ...naCena, dt, quente: estado.quente, ate: sit ? ateDe(sit, estado.m) : 0, t: estado.t, corte: !!estado.corte, abre: estado.sepAlvo, selecionada: estado.selecionada, escuro: document.documentElement.dataset.tema === 'escuro' });
  }
  function escrever() {
    pg.porPe(...textoDoPe({ ...naCena, m: estado.m, corte: !!estado.corte })); const s = naCena.sit && SITUACOES[naCena.sit]; pg.porTempo(estado.m, s ? (estado.m >= 1 ? `chegou: ${s.fim}` : 'a caminho') : 'escolha uma situação');
    poe(diz, s ? `<strong>${s.titulo}.</strong> ${s.caminho}.` : 'Escolha uma situação acima.'); pg.frase.hidden = true; pg.numeros.hidden = true;
  }

  marcar();
  pg.comecar({
    pecas: () => [], pronta: cena.pronta, acerta: cena.acerta, andar, pintar, escrever, porCima: () => {}, nomes: () => cena.nomes(pg.projeta, pg.medidas().w < 620), peca: () => ({ visivel: false }), valor: () => null,
    marcos: () => ((livreDoPasso() ? estado.sit : passo().sit) ? [['do começo', () => { estado.m = 0; pg.tocarOuNao(true); }], ['caminho inteiro', () => { estado.ate = 1; }]] : []),
    arrastar: (x) => { estado.m = x; if (!livreDoPasso()) { const p = passo(); estado.relogio = Math.max(estado.relogio, p.acende * p.dura); } }, guardar: () => {},
    entrar: () => { Object.assign(estado, { relogio: 0, m: 0, ate: null }); f = 0; }, responder: () => { if (estado.m >= 1) estado.m = 0; pg.tocarOuNao(true); }, aoESe: () => {},
    soltar: () => { Object.assign(estado, { sit: passo().sit ?? '', ate: null }); marcar(); }, aoEscolher: ({ ver, separar, corte }) => { if (ver === 'fixa' || separar || corte || (ver === 'tudo' && estado.sit === 'contorno') || (ver === 'quadro' && estado.sit !== 'contorno')) { estado.sit = ''; marcar(); } },
    aoModo: (m) => { if (m === 'desmontar') { estado.sit = ''; marcar(); } pg.tocarOuNao(true); }, aoArrumar: () => {},
  }, apoioQuadro());
  if (import.meta.env.DEV) (window as unknown as Record<string, { t?: () => number }>).__sistema.t = () => estado.t;
}

/** O que a página guarda além do que é do molde. */
const doQuadro = () => ({ /** quanto a força andou (0 a 1). */ m: 0, /** segundos do passo. */ relogio: 0, /** segundos das marcas. */ t: 0, sit: '' as Sit | '' });
