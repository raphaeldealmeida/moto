// Disposição da P57: cena e linha do tempo de um lado, painel do outro, tela cheia (botão, F, Esc) e painel que recolhe. Só a
// disposição muda; o que está na cena continua. Usada pela página do alternador e pela página única da elétrica (P58).
import { h } from '../comum';
import { botao } from './controles';

/** `el`: a seção da página (fora do documento, os ouvintes se desligam). `aba`: o que o painel recolhido mostra. `lugarDoBotao`: onde vai o
 *  botão "Controles", que só aparece na tela cheia. */
export function disposicao(el: HTMLElement, aba: HTMLElement, opc: { lugarDoBotao: HTMLElement; aoAbrirControles?: () => void; rotulo?: string }) {
  const tela = h('div', { class: 'alt-tela' }), colCena = h('div', { class: 'alt-cena' }), linhaT = h('div', { class: 'alt-linha comando3d' }), painel = h('aside', { class: 'alt-painel', 'aria-label': opc.rotulo ?? 'Passo a passo' }), cab = h('div', { class: 'alt-cab' }), miolo = h('div', { class: 'alt-miolo' });
  /** Quanto o painel e a linha do tempo tomam da cena (px): à direita e embaixo. Anda aos poucos, e a câmera anda junto. */
  const reserva = { dir: 0, baixo: 0 }; let cheia = false;
  function reservar(dt: number, ja: boolean) {
    const lado = cheia && getComputedStyle(painel).getPropertyValue('--lado').trim() === '1', recolhido = painel.classList.contains('recolhido');
    const dir = lado && !recolhido ? painel.offsetWidth + 8 : 0, baixo = cheia ? linhaT.offsetHeight + 8 + (lado ? 0 : painel.offsetHeight + 8) : 0, a = ja ? 1 : Math.min(0.3, dt * 7);   // teto: em computador lento anda mais devagar, sem salto
    for (const [k, v] of [['dir', dir], ['baixo', baixo]] as const) { const x = Math.abs(v - reserva[k]) < 0.5 ? v : reserva[k] + (v - reserva[k]) * a; if (x !== reserva[k]) { reserva[k] = x; tela.style.setProperty(`--${k}`, `${x.toFixed(1)}px`); } }
    const alt = `${cheia ? linhaT.offsetHeight : 0}px`; if (tela.style.getPropertyValue('--linha-alt') !== alt) tela.style.setProperty('--linha-alt', alt);
  }
  const cheiaB = botao('', () => { void alternar(); }), recolher = botao('', () => { painel.classList.toggle('recolhido'); rotulos(); }), controles_ = botao('Controles', () => { opc.aoAbrirControles?.(); tela.classList.toggle('com-mexer'); rotulos(); });
  cheiaB.classList.add('alt-cheia'); recolher.classList.add('alt-recolher'); controles_.classList.add('alt-controles'); opc.lugarDoBotao.append(controles_);
  function rotulos() {
    const rec = painel.classList.contains('recolhido'), nome = cheia ? 'Sair da tela cheia' : 'Tela cheia'; cheiaB.innerHTML = `<span aria-hidden="true">${cheia ? '✕' : '⛶'}</span> <span class="rot">${nome}</span>`; cheiaB.setAttribute('aria-label', nome); cheiaB.title = `${nome} (tecla ${cheia ? 'Esc' : 'F'})`;
    recolher.innerHTML = ''; recolher.append(rec ? '‹ ' : 'Recolher ›'); if (rec) recolher.append(aba); recolher.setAttribute('aria-expanded', String(!rec)); recolher.setAttribute('aria-label', rec ? `Expandir o painel: ${aba.textContent}` : 'Recolher o painel'); controles_.setAttribute('aria-expanded', String(tela.classList.contains('com-mexer')));
  }
  let rolagem = 0;
  /** Entra ou sai: só a disposição muda; o passo, o instante e a resposta ficam como estão. */
  const por = (x: boolean) => {
    if (x === cheia) return; if (x) rolagem = scrollY; cheia = x; tela.classList.toggle('cheia', x); document.documentElement.classList.toggle('alt-trava', x); if (!x) { tela.classList.remove('com-mexer'); scrollTo({ top: rolagem, behavior: 'instant' }); } rotulos();
  };
  // Onde o navegador não deixa (iPhone), a cena ocupa a janela só pelo estilo.
  async function alternar() { if (cheia) { if (document.fullscreenElement) await document.exitFullscreen(); por(false); return; } por(true); try { await tela.requestFullscreen?.(); } catch (e) { console.warn('Tela cheia só na janela:', e); } }
  const aoMudar = () => { if (!el.isConnected) { document.removeEventListener('fullscreenchange', aoMudar); return; } if (!document.fullscreenElement) por(false); };
  const aoTeclar = (ev: KeyboardEvent) => {
    if (!el.isConnected) { document.removeEventListener('keydown', aoTeclar); return; }
    if (ev.ctrlKey || ev.metaKey || ev.altKey || ev.repeat) return; const a = ev.target as HTMLElement, campo = a.matches?.('select, textarea, [contenteditable], input:not([type=range]):not([type=checkbox])');
    if (ev.key === 'Escape' && cheia && !document.fullscreenElement) por(false); else if (ev.key.toLowerCase() === 'f' && !campo) { ev.preventDefault(); void alternar(); }
  };
  document.addEventListener('fullscreenchange', aoMudar); document.addEventListener('keydown', aoTeclar);
  return { tela, colCena, linhaT, painel, cab, miolo, cheiaB, recolher, reserva, reservar, rotulos, get cheia() { return cheia; } };
}
