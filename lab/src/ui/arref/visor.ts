// O termômetro do líquido sobre a cena: só a temperatura, sem dizer o que ela faz.
import { h, num } from '../comum';
import { T_MAX, T_MIN } from './conta';

export function termometro() {
  const el = h('div', { class: 'cb-visor ar-termo' }); el.innerHTML = '<div><span>Líquido <b></b></span><i><u></u></i></div>'; const b = el.querySelector('b')!, u = el.querySelector('u')!; let antes = '';
  return { el, por(T: number | null, cor: string) { el.hidden = T === null; if (T === null) return; const k = `${num(T, 0)}|${cor}`; if (k === antes) return; antes = k; b.textContent = `${num(T, 0)} °C`; u.style.width = `${(100 * (T - T_MIN)) / (T_MAX - T_MIN)}%`; u.style.background = cor; },
    /** Em tela estreita os nomes ficam no alto: o termômetro vai para baixo, sobre a legenda. */ lugar(estreita: boolean, peTopo: number) { el.style.top = estreita ? `${Math.max(4, peTopo - el.offsetHeight - 6)}px` : ''; } };
}
