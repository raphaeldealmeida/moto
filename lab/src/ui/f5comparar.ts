// P55: Nova 1 e Nova 2 na mesma tela, para o dono escolher. Um só passo, instante, pausa e câmera: só a animação difere.
import { h } from './comum';
import { montarF5Partida2, PASSOS, type Comum } from './f5partida2';

/** De cada uma fica só o desenho: o texto e os controles são um só, aqui em cima. */
const ESTILO = `.comparar { position: relative; left: 50%; transform: translateX(-50%); width: min(1700px, calc(100vw - 32px)); display: grid; grid-template-columns: 1fr; gap: 12px; }
@media (min-width: 1200px) { .comparar { grid-template-columns: 1fr 1fr; } }
.comparar .palco3d { height: min(62vh, 580px) !important; } .comparar > div { min-width: 0; } .comparar h3 { margin: 0 0 4px; }
.comparar .versao > :not(.visual), .comparar .versao .visual > :not(.palco3d) { display: none; }`;

export function montarF5Comparar(el: HTMLElement) {
  const nav = h('p', { class: 'nota' });
  nav.innerHTML = '<a href="#F5-ELET">← Elétrica no lugar</a> · <a href="#F5-ELET/partida-nova">Só a Nova 1</a> · <a href="#F5-ELET/partida-nova2">Só a Nova 2</a>';
  const estilo = document.createElement('style'); estilo.textContent = ESTILO;
  const comum: Comum = { passo: 0, f: 0, t: PASSOS[0].de, tocando: true, falha: 'nenhuma', lider: null, camera: null };
  const painel = h('div', { class: 'passeio' }), titulo = h('h3'), texto = h('p'), botoes = h('div', { class: 'passeio-nav' });
  const botao = (rot: string, f: () => void) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = rot; b.addEventListener('click', f); botoes.append(b); return b; };
  let relogio = 0;
  const passo = () => PASSOS[comum.passo];
  /** O instante da linha do tempo em que o passo está, pela fração `f` da volta. */
  const instanteEm = (f: number) => (passo().ate > passo().de ? passo().de + (passo().ate - passo().de) * f : 0);
  const volta = botao('Anterior', () => ir(comum.passo - 1)), numeros = PASSOS.map((_, k) => botao(String(k + 1), () => ir(k))), frente = botao('Próximo', () => ir((comum.passo + 1) % PASSOS.length));
  frente.className = 'principal';
  const pausa = botao('Pausar', () => tocar(!comum.tocando)), eSe = botao('', () => { const q = passo().falha!.qual; comum.falha = comum.falha === q ? 'nenhuma' : q; rotular(); relogio = 0; tocar(true); });
  const comando = h('div', { class: 'comando3d' }), rot = h('label'), saida = h('output'), tempo = document.createElement('input');
  Object.assign(tempo, { type: 'range', min: '0', max: '1', step: '0.001' }); rot.append(h('span', {}, 'Instante do passo: arraste'), saida, tempo); comando.append(rot);
  tempo.addEventListener('input', () => { comum.f = Number(tempo.value); relogio = comum.f * passo().volta; comum.t = instanteEm(comum.f); tocar(false); });
  painel.append(titulo, texto, botoes, comando);
  const tocar = (sim: boolean) => { comum.tocando = sim; pausa.textContent = sim ? 'Pausar' : 'Tocar'; };
  const rotular = () => {
    const f = passo().falha; eSe.hidden = !f; if (f) eSe.textContent = comum.falha === f.qual ? 'Voltar ao normal' : f.botao;
    texto.textContent = comum.falha !== 'nenhuma' ? f!.aviso : passo().resposta;
  };
  function ir(n: number) {
    Object.assign(comum, { passo: Math.max(0, Math.min(PASSOS.length - 1, n)), falha: 'nenhuma', lider: null, f: 0 });
    relogio = 0; comum.t = instanteEm(0); tocar(true);
    titulo.textContent = `${comum.passo + 1}. ${passo().pergunta}`; rotular();
    volta.disabled = comum.passo === 0;
    numeros.forEach((b, k) => { b.style.borderColor = k === comum.passo ? 'var(--destaque)' : ''; b.style.fontWeight = k === comum.passo ? '700' : ''; });
  }
  ir(0);

  const juntas = h('div', { class: 'comparar' });
  const coluna = (nome: string) => { const c = h('div'), v = h('div', { class: 'versao' }); c.append(h('h3', {}, nome), v); juntas.append(c); return v; };
  el.append(estilo, nav, h('h2', {}, 'A partida por dentro: Nova 1 e Nova 2'), painel, juntas);
  // O relógio é pedido antes dos desenhos: a cada quadro as duas já leem o mesmo instante.
  let t0 = performance.now();
  requestAnimationFrame(function andar(agora) {
    if (!el.isConnected) return;
    const dt = Math.max(0, Math.min((agora - t0) / 1000, 0.25)); t0 = agora;
    if (comum.tocando) {
      relogio = (relogio + dt) % (passo().volta + 0.4);
      comum.f = Math.min(1, relogio / passo().volta); comum.t = instanteEm(comum.f); tempo.value = String(comum.f);
    }
    saida.textContent = `${Math.round(comum.f * 100)} %`;
    requestAnimationFrame(andar);
  });
  montarF5Partida2(coluna('Nova 1'), { comum }); montarF5Partida2(coluna('Nova 2'), { comum, limpa: true });
}
