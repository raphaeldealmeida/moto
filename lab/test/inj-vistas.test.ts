// P101: com a admissão inclinada, as câmeras da página da injeção foram refeitas. Pela conta da câmera do molde (sistema/pagina.ts, `doVista`), o que cada vista nomeia cabe no quadro dela,
// em tela larga e em tela estreita. Só confere o enquadramento: quem está na frente de quem se vê na tela.
import { describe, expect, it } from 'vitest';
import { MANGUEIRA, MANGUEIRA_FILTRO, NO_MODULO, noFiltro, noModulo } from '../src/pecas/inj-tanque';
import { DEFINICAO, PASSOS, type NomeVistaI } from '../src/ui/inj/definicao';
import { NOMES, type Lista } from '../src/ui/inj/nomes';
import { doGlb } from '../src/ui/inj/pecas';
import { separar } from '../src/ui/inj/separar';

type P = [number, number, number];
const ao = (a: number[], b: number[]) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], unit = (a: number[]) => a.map((x) => x / Math.hypot(...a)), vet = (a: number[], b: number[]) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
/** Quanto do meio quadro o ponto usa, na largura e na altura (1 = na beira). A área livre da cena nunca é mais estreita nem mais baixa do que w × h. */
function noQuadro(vista: string, estreita: boolean, p: P): [number, number] {
  const v = DEFINICAO.vistas(vista, estreita), d = unit([...v.d] as number[]), r = unit(vet((v.up ?? [0, 1, 0]) as number[], d)), u = vet(d, r), D = Math.max(v.h, v.w * 0.6) / (2 * Math.tan(Math.PI / 12)), e = p.map((x, i) => x - v.a[i]), k = D / (D - ao(e, d));
  return [(Math.abs(ao(e, r)) * k) / (v.w / 2), (Math.abs(ao(e, u)) * k) / (v.h / 2)];
}
const em = (n: (typeof NOMES)[number], u: number): P => { const s = u && !n.p.startsWith('@') ? separar(n.p, u) : [0, 0, 0], q: P = [n.em[0] + s[0], n.em[1] + s[1], n.em[2] + s[2]]; return doGlb(NO_MODULO.has(n.p) ? noModulo(q) : q); };
const fora = (vista: string, lista: Lista, u = 0) => [false, true].flatMap((e) => NOMES.filter((n) => n.l.includes(lista) && !(e && n.largo)).flatMap((n) => { const [x, y] = noQuadro(vista, e, em(n, u)); return x > 1 || y > 1 ? [`${n.t}${e ? ', em tela estreita' : ''}: ${x.toFixed(2)} × ${y.toFixed(2)}`] : []; }));
const LISTA: Record<string, Lista> = { encontro: 'tubo', sobra: 'sobra', agulha: 'injetor', punho: 'punho', central: 'central', ciclo: 'ciclo' };

describe('câmeras da página da injeção (P101)', () => {
  it.each(PASSOS.map((p) => [p.historia, p.cam.at(-1)![1]] as [string, NomeVistaI]))('a pergunta "%s": tudo o que tem nome cabe no quadro', (h, v) => {
    // O tanque não cabe inteiro na vista da bomba: o sensor de nível, no alto dele, só aparece em "O que ver".
    expect(fora(v, LISTA[h]).filter((x) => !(h === 'sobra' && x.startsWith('Sensor de nível')))).toEqual([]);
  });
  it.each(DEFINICAO.cortes.map((c) => [c.v, c.vista]))('o corte "%s"', (v, vista) => {
    expect(fora(vista, v === 'bomba' ? 'sobra' : (v as Lista)).filter((x) => !/^(Tanque|Sensor de nível|Mangueira)/.test(x))).toEqual([]);      // de perto, da bomba só: o tanque passa dos quatro lados
  });
  it.each([['tudo', 'aberta', 'aberta'], ['injetor', 'abertaInj', 'abertaInj'], ['bomba', 'abertaBomba', 'abertaBomba'], ['caixa', 'abertaCaixa', 'abertaCaixa']] as [string, string, Lista][])('separar "%s"', (_, vista, lista) => { expect(fora(vista, lista, 1)).toEqual([]); });
  it('a vista do filtro de gasolina: as duas pontas dele, a saída da bomba e a chegada ao injetor cabem no quadro (P103)', () => {
    for (const e of [false, true]) for (const p of [noFiltro(0), noFiltro(96), MANGUEIRA_FILTRO[0], MANGUEIRA.at(-1)!]) expect(Math.max(...noQuadro('filtro', e, doGlb(p)))).toBeLessThan(1);
  });
  it('o teste acusa: um nome 400 mm fora do lugar', () => { const p = em(NOMES[0], 0); expect(Math.max(...noQuadro('tubo', false, [p[0], p[1] + 400, p[2]]))).toBeGreaterThan(1); });
});
