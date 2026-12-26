// O visor sobre a cena: a manete na mão, os dois giros da embreagem e, na conta das voltas, o motor e a roda.
import { h, num } from '../comum';

export interface Mostra { manete: number; /** para onde ela vai: 1 puxando, -1 soltando, 0 parada. */ sentido: number; /** rotação de cada lado, em texto, e do câmbio em fração da do motor; nulo: sem barras. */ giros: { motor: string; cambio: string; fracao: number } | null; voltas: { motor: number; roda: number; marcha: number } | null; op: string }
export function visor() {
  const el = h('div', { class: 'eb-visor' }); el.hidden = true;
  el.innerHTML = `<div class="mao-cx"><svg viewBox="0 -8 96 58" aria-hidden="true"><rect x="4" y="30" width="88" height="15" rx="7" class="punho"/><rect x="60" y="26" width="13" height="23" rx="3" class="suporte"/><g class="alavanca"><path d="M66 22 C48 9 28 8 6 14" /><circle cx="66" cy="23" r="4.5"/></g></svg>
    <p class="mao"></p></div><div class="barras"><b class="cor-motor">Motor</b><span><i class="m"></i></span><output class="m"></output><b class="cor-cambio">Câmbio</b><span><i class="c"></i></span><output class="c"></output></div><div class="voltas"></div>`;
  const q = <T extends Element>(s: string) => el.querySelector<T>(s)!, alav = q<SVGGElement>('.alavanca'), mao = q('.mao'), barras = q<HTMLElement>('.barras'), im = q<HTMLElement>('i.m'), ic = q<HTMLElement>('i.c'), om = q('output.m'), oc = q('output.c'), voltas = q<HTMLElement>('.voltas'), poe = (x: Element, t: string) => { if (x.textContent !== t) x.textContent = t; };
  return { el, por(m: Mostra | null) {
    el.hidden = !m; if (!m) return; el.style.opacity = m.op; alav.setAttribute('transform', `rotate(${(13 - 28 * m.manete).toFixed(1)} 66 23)`); el.classList.toggle('puxada', m.manete > 0.02); poe(mao, m.manete < 0.02 ? 'Manete solta' : m.manete > 0.98 ? 'Manete puxada' : m.sentido > 0 ? 'Puxando a manete' : m.sentido < 0 ? 'Soltando a manete' : 'Manete a meio curso');
    barras.hidden = !m.giros; if (m.giros) { poe(om, m.giros.motor); poe(oc, m.giros.cambio); im.style.width = '100%'; ic.style.width = `${(100 * m.giros.fracao).toFixed(1)}%`; }
    voltas.hidden = !m.voltas; if (m.voltas) voltas.innerHTML = `<b>${m.voltas.marcha}ª marcha</b><span class="cor-motor">Motor: ${num(m.voltas.motor, 1)} voltas</span><span>Roda: ${num(m.voltas.roda, 2)} volta</span>`;
  }, lugar(peTopo: number) { el.style.top = `${Math.max(4, peTopo - el.offsetHeight - 8)}px`; } };
}
