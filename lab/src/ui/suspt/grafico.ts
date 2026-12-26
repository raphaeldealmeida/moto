// As duas curvas da altura da traseira depois da lomba, com e sem óleo, presas ao instante que a cena mostra.
import { h } from '../comum';
import { PASSAGENS, T0, T1, type Caso, type Historia, type Instante } from './conta';

const W = 340, H = 96, MAX = Math.max(...PASSAGENS.sem.carroceria.map(Math.abs)) * 1.12, gx = (t: number) => ((t - T0) / (T1 - T0)) * W, gy = (y: number) => H / 2 - (y / MAX) * (H / 2 - 3);
const traco = (c: Caso) => { const P = PASSAGENS[c]; return P.t.flatMap((t, i) => (t <= T1 ? [`${i ? 'L' : 'M'}${gx(t).toFixed(1)} ${gy(P.carroceria[i]).toFixed(1)}`] : [])).join(''); };
/** A curva inteira fica clara; o trecho já percorrido, forte. O ponto é o que a cena mostra. */
export function graficoDaLomba() {
  const el = h('div', { class: 'st-grafico', hidden: '' }), curva = (c: Caso) => `<path d="${traco(c)}" fill="none" stroke="var(--st-${c})"/>`;
  el.innerHTML = `<b>Altura da traseira depois da lomba</b><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="Altura da traseira no tempo, com óleo e sem óleo"><defs><clipPath id="st-ate"><rect x="0" y="0" width="0" height="${H}"/></clipPath></defs><line x1="0" x2="${W}" y1="${H / 2}" y2="${H / 2}" stroke="#6b7280" stroke-dasharray="6 5"/>`
    + `<g class="fraca">${curva('sem')}${curva('com')}</g><g class="forte" clip-path="url(#st-ate)"></g><circle r="5"/></svg><small><span style="color:var(--st-com)">— com óleo</span> <span style="color:var(--st-sem)">— sem óleo</span></small>`;
  const forte = el.querySelector('.forte')!, ate = el.querySelector('clipPath rect')!, bola = el.querySelector('circle')!; let caso = '';
  return {
    el,
    por(sim: boolean, op: string, L: Historia | null, x: Instante) {
      if (el.hidden === sim) el.hidden = !sim; if (!sim || !L) return; el.style.opacity = op; if (caso !== L.caso) { caso = L.caso; forte.innerHTML = curva(L.caso); el.dataset.caso = L.caso; }
      const t = L.volta ? T0 : L.t; ate.setAttribute('width', gx(t).toFixed(1)); bola.setAttribute('cx', gx(t).toFixed(1)); bola.setAttribute('cy', gy(x.zc).toFixed(1));
    },
    /** À direita, embaixo; em tela estreita, no alto. */
    lugar(m: { w: number; h: number; peTopo: number }, topo: number, estreita: boolean, x1: number) { const s = el.style; el.classList.toggle('estreito', estreita); s.width = estreita ? 'auto' : '300px'; s.left = estreita ? '8px' : `${Math.max(8, x1 - 306)}px`; s.right = estreita ? '54px' : 'auto'; s.top = estreita ? `${topo}px` : 'auto'; s.bottom = estreita ? 'auto' : `${m.h - m.peTopo + 8}px`; },
  };
}
