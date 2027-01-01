// Nomes das peças nas duas margens da cena, cada um com um traço até a peça, sem um cobrir o outro.
import type { Chamada } from '../mecanismo';

/** A parte da cena que nada cobre (px). */
export interface Livre { x0: number; x1: number; y0: number; y1: number }
/** Um quadro que a página põe sobre a cena (lente, visor), em px da cena: nenhum nome fica em cima dele. */
export interface Obstaculo { x: number; y: number; w: number; h: number }
/** O x de um nome que cairia num quadro: o lado do quadro mais perto da peça, se o nome cabe entre os dois; senão, fica onde estava. */
export function foraDosQuadros(x: number, y: number, larg: number, dir: boolean, px: number, quadros: Obstaculo[]): number {
  for (const q of quadros) { if (x + larg < q.x - 4 || x > q.x + q.w + 4 || y + 22 < q.y || y > q.y + q.h) continue; const n = dir ? q.x - larg - 8 : q.x + q.w + 8; if (dir ? n > px + 10 : n + larg < px - 10) x = n; }
  return x;
}
const antesDe = new WeakMap<Element, { marcas: string; no: Element | null }>();
/** `w`: largura livre; `y1`: fundo livre; `alto` e `altoEsq`: onde começa cada margem (à direita ficam os botões da tela cheia). */
export function nasMargens(lista: Chamada[], w: number, y1: number, tracos: Element, alto = 26, altoEsq = -20, quadros: Obstaculo[] = []) {
  const ord = [...lista].sort((a, b) => a.x - b.x), meio = Math.ceil(ord.length / 2), f = (x: number) => x.toFixed(1); let marcas = '';
  for (const [dir, itens] of [[0, ord.slice(0, meio)], [1, ord.slice(meio)]] as const) {
    const porY = [...itens].sort((a, b) => a.y - b.y); let antes = dir ? alto : altoEsq, teto = y1 - 24;   // à direita, no alto, ficam os botões da tela cheia
    const ys = porY.map((c) => (antes = Math.max(c.y - 10, antes + 26, 8)));
    for (let i = ys.length - 1; i >= 0; i--) { ys[i] = Math.min(ys[i], teto); teto = ys[i] - 26; }
    // O nome fica perto da peça, não na borda: a linha curta deixa o mecanismo limpo.
    porY.forEach((c, i) => { const larg = c.el.offsetWidth, x = foraDosQuadros(dir ? Math.min(w - larg - 8, Math.max(c.x + 56, w * 0.7)) : Math.max(8, Math.min(c.x - larg - 56, w * 0.3 - larg)), ys[i], larg, !!dir, c.x, quadros); c.el.style.transform = `translate(${f(x)}px, ${f(ys[i])}px)`; marcas += `<line x1="${f(dir ? x : x + larg)}" y1="${f(ys[i] + 10)}" x2="${f(c.x)}" y2="${f(c.y)}"/><circle cx="${f(c.x)}" cy="${f(c.y)}" r="3"/>`; });
  }
  const antes = antesDe.get(tracos); if (antes?.marcas !== marcas || antes.no !== tracos.firstElementChild) { tracos.innerHTML = marcas; antesDe.set(tracos, { marcas, no: tracos.firstElementChild }); }   // cena parada: nada a redesenhar, a menos que a tela estreita tenha posto os traços dela
}
