// O visor sobre a cena: em que marcha o câmbio está, a manete da embreagem durante a troca e, na conta das voltas, quanto cada eixo girou.
import { h, num } from '../comum';
import { SEQUENCIA, type Marcha } from '../../pecas/cambio-viva';

export interface Mostra { marcha: Marcha; /** trocando: a marcha ainda não está presa. */ trocando: boolean; /** embreagem apertada. */ apertada: boolean; voltas: { entrada: number; saida: number } | null; op: string }
export function visor() {
  const el = h('div', { class: 'cb-visor' }); el.hidden = true; el.innerHTML = `<div class="marchas" role="img">${SEQUENCIA.map((m) => `<b data-m="${m}">${m || 'N'}</b>`).join('')}</div><div class="manete"></div><div class="voltas"></div>`;
  const chips = [...el.querySelectorAll<HTMLElement>('b')], cx = el.querySelector<HTMLElement>('.marchas')!, man = el.querySelector<HTMLElement>('.manete')!, vol = el.querySelector<HTMLElement>('.voltas')!; let antes = '';
  return { el, por(m: Mostra | null) {
    el.hidden = !m; if (!m) return; el.style.opacity = m.op; const k = `${m.marcha}|${m.trocando}|${m.apertada}|${m.voltas ? `${num(m.voltas.entrada, 2)}|${num(m.voltas.saida, 2)}` : ''}`; if (k === antes) return; antes = k;
    for (const c of chips) { c.classList.toggle('sim', c.dataset.m === String(m.marcha)); c.classList.toggle('indo', m.trocando); } cx.setAttribute('aria-label', m.trocando ? 'trocando de marcha' : m.marcha ? `${m.marcha}ª marcha` : 'neutro');
    man.hidden = !!m.voltas; man.textContent = m.apertada ? 'Embreagem apertada' : 'Embreagem solta'; vol.hidden = !m.voltas; if (m.voltas) vol.innerHTML = `<span>Eixo de entrada <b>${num(m.voltas.entrada, 2)}</b> volta</span><span>Eixo de saída <b>${num(m.voltas.saida, 2)}</b> volta</span>`;
  }, /** Em tela estreita os nomes ficam no alto: o visor vai para baixo, sobre a legenda. */ lugar(estreita: boolean, peTopo: number) { el.style.top = estreita ? `${Math.max(4, peTopo - el.offsetHeight - 8)}px` : ''; } };
}
