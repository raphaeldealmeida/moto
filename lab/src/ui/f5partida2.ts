// P55: piloto do passeio melhor na partida. A página de antes (f5partida.ts) fica no ar para comparar.
import { h } from './comum';

export function montarF5Partida2(el: HTMLElement) {
  el.append(h('h2', {}, 'A partida por dentro, versão nova'));
}
