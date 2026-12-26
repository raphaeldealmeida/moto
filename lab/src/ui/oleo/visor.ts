// O que se mede, por cima da cena: o manômetro do óleo, o termômetro e o tamanho do vão acompanhado. Só o valor, sem dizer o que ele faz.
import { h, num } from '../comum';
import { bar, VAO_MAX } from './conta';

export interface Medidas { p: number | null; T: number | null; vao: number | null }
const A0 = -2.35, A1 = 2.35, P_MAX = 6e5, ang = (p: number) => A0 + (A1 - A0) * Math.min(1, p / P_MAX), pt = (a: number, r: number) => `${(50 + r * Math.sin(a)).toFixed(1)} ${(50 - r * Math.cos(a)).toFixed(1)}`;
export function visores() {
  const el = h('div', { class: 'ol-visor' }), man = h('div', { class: 'ol-man' }), termo = h('div', { class: 'ol-barra' }), vao = h('div', { class: 'ol-barra' }); el.append(vao, man, termo);
  man.innerHTML = `<svg viewBox="0 0 100 82" role="img" aria-label="Manômetro do óleo"><path d="M${pt(A0, 40)} A40 40 0 1 1 ${pt(A1, 40)}" fill="none" stroke="currentColor" stroke-width="3" opacity=".35"/>${[0, 1, 2, 3, 4, 5, 6].map((b) => `<path d="M${pt(ang(b * 1e5), 34)} L${pt(ang(b * 1e5), 43)}" stroke="currentColor" stroke-width="1.6"/><text x="${pt(ang(b * 1e5), 26).split(' ')[0]}" y="${+pt(ang(b * 1e5), 26).split(' ')[1] + 3}" text-anchor="middle" font-size="9" fill="currentColor">${b}</text>`).join('')}<path class="agulha" d="M50 50 L50 14" stroke="#e4461d" stroke-width="3.4" stroke-linecap="round"/><circle cx="50" cy="50" r="4" fill="currentColor"/></svg><span>Pressão <b></b></span>`;
  termo.innerHTML = '<span>Óleo <b></b></span><i><u></u></i>'; vao.innerHTML = '<span>Vão marcado <b></b></span><i><u></u></i>';
  const agulha = man.querySelector('.agulha')!, bp = man.querySelector('b')!, bt = termo.querySelector('b')!, ut = termo.querySelector('u')!, bv = vao.querySelector('b')!, uv = vao.querySelector('u')!; let antes = '';
  return {
    el, por(x: Medidas) {
      const k = JSON.stringify([x.p && Math.round(x.p / 1e3), x.T && Math.round(x.T), x.vao && Math.round(x.vao * 100)]); if (k === antes) return; antes = k;
      man.hidden = x.p === null; termo.hidden = x.T === null; vao.hidden = x.vao === null; el.hidden = man.hidden && termo.hidden && vao.hidden;
      if (x.p !== null) { agulha.setAttribute('transform', `rotate(${((ang(x.p) * 180) / Math.PI).toFixed(1)} 50 50)`); bp.textContent = bar(x.p); }
      if (x.T !== null) { bt.textContent = `${num(x.T, 0)} °C`; ut.style.width = `${(100 * (x.T - 20)) / 100}%`; }
      if (x.vao !== null) { bv.textContent = `${num(x.vao, 2)} ml`; uv.style.width = `${(100 * x.vao) / VAO_MAX}%`; }
    },
    /** Em tela estreita os nomes ficam no alto: os visores vão para baixo, sobre a legenda. */ lugar(estreita: boolean, peTopo: number) { el.style.top = estreita ? `${Math.max(4, peTopo - el.offsetHeight - 6)}px` : ''; },
  };
}
