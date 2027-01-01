// O termômetro do líquido sobre a cena: a temperatura e, na cena do radiador, a marca de quando a ventoinha liga. O que a marca é fica para depois da resposta.
import { h, num } from '../comum';
import { LIGA } from '../../pecas/arref-viva';
import { T_MAX, T_MIN } from './conta';
import { COR } from './pecas';

export function termometro() {
  const el = h('div', { class: 'cb-visor ar-termo' }); el.innerHTML = '<div><span>Líquido <b></b></span><i><u></u></i><em hidden><s></s><small></small></em></div>'; const em = el.querySelector('em')!, sm = el.querySelector('small')!; em.style.setProperty('--em', `${(100 * (LIGA - T_MIN)) / (T_MAX - T_MIN)}%`); em.style.setProperty('--cor', `#${COR.puxado.toString(16).padStart(6, '0')}`); const b = el.querySelector('b')!, u = el.querySelector('u')!; let antes = '';
  return { el, por(T: number | null, cor: string) { el.hidden = T === null; if (T === null) return; const k = `${num(T, 0)}|${cor}`; if (k === antes) return; antes = k; b.textContent = `${num(T, 0)} °C`; u.style.width = `${(100 * (T - T_MIN)) / (T_MAX - T_MIN)}%`; u.style.background = cor; },
    /** `diz`: depois da resposta, a marca também diz o que é. */ marca(quer: boolean, ligada: boolean, diz: boolean) { em.hidden = !quer; em.classList.toggle('sim', ligada); const t = `${diz ? 'ventoinha liga: ' : ''}${num(LIGA, 0)} °C`; if (sm.textContent !== t) sm.textContent = t; },
    /** Em tela estreita os nomes ficam no alto: o termômetro vai para baixo, sobre a legenda. */ lugar(estreita: boolean, peTopo: number) { el.style.top = estreita ? `${Math.max(4, peTopo - el.offsetHeight - 6)}px` : ''; } };
}
