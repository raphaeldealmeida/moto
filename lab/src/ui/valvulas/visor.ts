// O que fica sobre a cena: quanto cada eixo girou, o tempo do ciclo, e a moldura da lente com o traço até o lugar que ela mostra.
import { h, num } from '../comum';
import { TEMPOS } from '../../pecas/valv-viva';

export interface Mostra { voltas: { vira: number; comando: number } | null; /** qual dos quatro tempos; nulo: não se mostra. */ tempo: number | null }
export function visor() {
  const el = h('div', { class: 'cb-visor vl-visor' }); el.hidden = true; el.innerHTML = `<div class="marchas" role="img">${TEMPOS.map((t) => `<b>${t}</b>`).join('')}</div><div class="voltas"></div>`;
  const chips = [...el.querySelectorAll<HTMLElement>('b')], cx = el.querySelector<HTMLElement>('.marchas')!, vol = el.querySelector<HTMLElement>('.voltas')!; let antes = '';
  return { el, por(m: Mostra | null) {
    el.hidden = !m || (!m.voltas && m.tempo === null); if (!m || el.hidden) return; const k = `${m.tempo}|${m.voltas ? `${num(m.voltas.vira, 2)}|${num(m.voltas.comando, 2)}` : ''}`; if (k === antes) return; antes = k;
    cx.hidden = m.tempo === null; if (m.tempo !== null) { chips.forEach((c, i) => c.classList.toggle('sim', i === m.tempo)); cx.setAttribute('aria-label', TEMPOS[m.tempo]); } vol.hidden = !m.voltas; if (m.voltas) vol.innerHTML = `<span>Eixo de comando <b>${num(m.voltas.comando, 2)}</b> volta</span><span>Virabrequim <b>${num(m.voltas.vira, 2)}</b> volta</span>`;
  }, /** Em tela estreita os nomes ficam no alto: o visor vai para baixo, sobre a legenda. */ lugar(estreita: boolean, peTopo: number) { el.style.top = estreita ? `${Math.max(4, peTopo - el.offsetHeight - 8)}px` : ''; } };
}
export interface Quadro { x: number; y: number; L: number; legenda: string; /** o quadradinho na cena (px): centro e lado. */ de: { x: number; y: number; lado: number } | null; /** o que se vê no alto e embaixo, escrito dentro da lente. */ dentro: [string, string] | null }
export function moldura() {
  const el = h('div', { class: 'vl-lente' }), leg = h('b'), cima = h('i'), baixo = h('i'), svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); el.append(cima, baixo, leg); el.hidden = true; svg.setAttribute('class', 'vl-fio'); svg.setAttribute('aria-hidden', 'true'); let antes = '';
  return { el, svg, por(q: Quadro | null) {
    const k = JSON.stringify(q); if (k === antes) return; antes = k; el.hidden = !q; svg.style.display = q ? '' : 'none'; if (!q) return; Object.assign(el.style, { left: `${q.x}px`, top: `${q.y}px`, width: `${q.L}px`, height: `${q.L}px` }); if (leg.textContent !== q.legenda) leg.textContent = q.legenda;
    [cima, baixo].forEach((i, n) => { i.hidden = !q.dentro; i.textContent = q.dentro?.[n] ?? ''; });
    const d = q.de; if (!d) { svg.innerHTML = ''; return; } const m = Math.max(5, d.lado / 2), f = (n: number) => n.toFixed(1), x = d.x + m; svg.innerHTML = `<rect x="${f(d.x - m)}" y="${f(d.y - m)}" width="${f(2 * m)}" height="${f(2 * m)}"/><path d="M${f(x)} ${f(d.y - m)}L${q.x} ${q.y + q.L}"/>`;
  } };
}
