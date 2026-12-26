// O que se mede, por cima da cena: as duas voltas e os jatos do ciclo, o tempo com o injetor aberto e a borboleta ampliada. Só o valor, sem dizer o que ele faz.
import { h, num } from '../comum';

export interface Medidas { ciclo: { fase: number; jatos: number; tempo: string } | null; aberto: number | null; /** o que a lente mostra. */ lente: 'borboleta' | 'injetor' | '' }
const TEMPOS = ['Admissão', 'Compressão', 'Queima', 'Escape'];
export function visores() {
  const el = h('div', { class: 'inj-visor' }), ciclo = h('div', { class: 'inj-ciclo' }), aberto = h('div', { class: 'ol-barra' }); el.append(ciclo, aberto);
  ciclo.innerHTML = `<span>Voltas do virabrequim</span><p class="inj-voltas">${[1, 2].map((n) => `<i><u></u><b>${n}ª volta</b></i>`).join('')}</p><p class="inj-tempos">${TEMPOS.map((t) => `<em>${t}</em>`).join('')}</p><span>Jatos neste ciclo: <strong></strong></span>`;
  aberto.innerHTML = '<span>Injetor aberto <b></b></span><i><u></u></i>';
  const voltas = [...ciclo.querySelectorAll<HTMLElement>('.inj-voltas u')], tempos = [...ciclo.querySelectorAll<HTMLElement>('em')], jatos = ciclo.querySelector('strong')!, bt = aberto.querySelector('b')!, ut = aberto.querySelector('u')!; let antes = '';
  const lente = h('div', { class: 'inj-lente' }), rot = h('span', {}, ''); lente.append(rot); lente.hidden = true;
  const vis_pequena = () => lente.classList.contains('pequena');
  return {
    el, lente,
    por(x: Medidas) {
      lente.hidden = !x.lente; const t = x.lente === 'injetor' ? 'Injetor, ampliado' : vis_pequena() ? 'Borboleta' : 'Borboleta, vista de lado'; if (rot.textContent !== t) rot.textContent = t;
      const k = JSON.stringify([x.ciclo && [Math.round(x.ciclo.fase / 6), x.ciclo.jatos, x.ciclo.tempo], x.aberto && Math.round(x.aberto * 10)]); if (k === antes) return; antes = k;
      ciclo.hidden = !x.ciclo; aberto.hidden = x.aberto === null; el.hidden = ciclo.hidden && aberto.hidden;
      if (x.ciclo) { const f = x.ciclo.fase; voltas.forEach((u, i) => { u.style.width = `${100 * Math.min(1, Math.max(0, f / 360 - i))}%`; }); tempos.forEach((t, i) => t.classList.toggle('agora', t.textContent === x.ciclo!.tempo && i >= 0)); jatos.textContent = String(x.ciclo.jatos); }
      if (x.aberto !== null) { bt.textContent = `${num(x.aberto, 1)} ms`; ut.style.width = `${Math.min(100, x.aberto * 10)}%`; }
    },
  };
}
