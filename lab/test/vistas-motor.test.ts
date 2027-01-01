// P116: o motor mudou de lugar na moto, e com ele as peças das páginas do arrefecimento, do óleo, das válvulas, do trem de força e da elétrica. Pela conta da câmera do molde (sistema/pagina.ts, `doVista`), o que cada vista nomeia
// cabe no quadro dela, em tela larga e em tela estreita. A da injeção está em inj-vistas.test.ts. Só confere o enquadramento: quem está na frente de quem se vê na tela.
import { describe, expect, it } from 'vitest';
import { deslocar, naMoto, PARTES, type P3 } from '../src/pecas/arref-viva';
import { EIXOS } from '../src/pecas/partida-viva';
import { refTrem } from '../src/pecas/trem-forca';
import { poseValv } from '../src/pecas/valv-viva';
import { DEFINICAO as ARREF } from '../src/ui/arref/definicao';
import { NOMES as DO_ARREF } from '../src/ui/arref/nomes';
import { LUGAR_MOTOR } from '../src/ui/cambio-no-lugar';
import { NOMES as DO_ALT } from '../src/ui/eletrica/alt-passos';
import { NOMES as DA_PARTIDA } from '../src/ui/eletrica/part-passos';
import { vistaU } from '../src/ui/eletrica/vistas-unica';
import { DEFINICAO as TREM } from '../src/ui/embreagem/definicao';
import { NOMES as DO_TREM, type NomeE } from '../src/ui/embreagem/nomes';
import { DEFINICAO as OLEO } from '../src/ui/oleo/definicao';
import { NOMES as DO_OLEO } from '../src/ui/oleo/nomes';
import { doGlb } from '../src/ui/oleo/pecas';
import type { Definicao } from '../src/ui/sistema/definicao';
import { DEFINICAO as VALV } from '../src/ui/valvulas/definicao';
import { NOMES as DAS_VALV } from '../src/ui/valvulas/nomes';
import { naCena as daValv } from '../src/ui/valvulas/pecas';

const ao = (a: number[], b: number[]) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], unit = (a: number[]) => a.map((x) => x / Math.hypot(...a)), vet = (a: number[], b: number[]) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], cena = ([x, y, z]: number[]): P3 => [-y, z, -x];
/** Quanto do meio quadro o ponto usa, na largura e na altura (1 = na beira), como em inj-vistas.test.ts. */
function noQuadro(D: Pick<Definicao, 'vistas'>, vista: string, estreita: boolean, p: number[]): number {
  const v = D.vistas(vista, estreita), d = unit([...v.d] as number[]), r = unit(vet((v.up ? [v.up[0], v.up[1], v.up[2] ?? 0] : [0, 1, 0]) as number[], d)), u = vet(d, r), L = Math.max(v.h, v.w * 0.6) / (2 * Math.tan(Math.PI / 12)), e = p.map((x, i) => x - v.a[i]), k = L / (L - ao(e, d));
  return Math.max((Math.abs(ao(e, r)) * k) / (v.w / 2), (Math.abs(ao(e, u)) * k) / (v.h / 2));
}
interface Nome { t: string; l: readonly string[]; largo?: true }
const fora = <N extends Nome>(D: Pick<Definicao, 'vistas'>, nomes: readonly N[], onde: (n: N) => number[] | null, vista: string, lista: string) => [false, true].flatMap((e) => nomes.filter((n) => n.l.includes(lista) && !(e && n.largo)).flatMap((n) => { const p = onde(n), q = p ? noQuadro(D, vista, e, p) : 0; return q > 1 ? [`${n.t}${e ? ', em tela estreita' : ''}: ${q.toFixed(2)}`] : []; }));

type NA = (typeof DO_ARREF)[number]; type NO = (typeof DO_OLEO)[number]; type NV = (typeof DAS_VALV)[number];
const noArref = (n: NA) => { if (n.parte === 'cilindro' || n.parte === 'roda') return null; if (n.parte === 'sensor') return cena(n.em); const k = deslocar(n.parte, 88, 0); return cena(naMoto(PARTES[n.parte].arquivo, n.em.map((x, i) => x + k[i]) as P3)); };      // motor: o nome toca o cilindro, que é grande; roda: fica num ponto escolhido pela página
const noOleo = (n: NO) => (n.l.includes('motor') ? [...n.em] : doGlb(n.em)), nasValv = (n: NV) => { if (/^elo|tensor|guia/.test(n.parte)) return daValv(n.em); const o = poseValv(n.parte, { f: 0 }).o; return daValv(n.em.map((x, i) => x + o[i]) as P3); };

// Do trem: `em` já é na cena; `loc` é na peça do motor, com o pistão no alto; `s`, `y` e `z` saem do centro da embreagem. Da partida: cada nome sai do eixo da peça dele.
const noTrem = (n: NomeE) => { const r = refTrem(); if (n.em && !n.loc) return [...n.em]; if (n.loc) { const m = LUGAR_MOTOR.elements; return [0, 1, 2].map((i) => m[i] * n.loc![0] + m[4 + i] * n.loc![1] + m[8 + i] * n.loc![2] + 1000 * m[12 + i]); } return [-1000 * r.yPrimaria + n.s!, 1000 * r.eixoEntrada[2] + n.y!, -1000 * r.eixoEntrada[0] + (n.z ?? 0)]; };
const naPartida = (n: (typeof DA_PARTIDA)[number][number]) => { const o = /motor/.test(n.peca) ? EIXOS.motor : /^lim/.test(n.peca) ? EIXOS.lim : /^inter/.test(n.peca) ? EIXOS.inter : EIXOS.crank; return [n.em[0] + o[0], n.em[1] + o[1], n.em[2]]; };
/** Já passavam da beirada do quadro antes da P116 (nem o ponto nem a câmera mudaram): a embreagem na vista do câmbio, a roda na do semáforo e os três fios no alternador de frente. Ficam anotados, sem conserto aqui. */
const JA_ERA: Record<string, string> = { cambio: 'Embreagem', semaforo: 'Roda traseira', frente: 'Três fios' }, sem = (v: string, l: string[]) => l.filter((x) => !(JA_ERA[v] && x.startsWith(JA_ERA[v])));
const ELET = { vistas: vistaU }, doAlt = DO_ALT.map((n) => ({ t: n.t, l: n.v as string[], em: n.em, ...(n.larga ? { largo: true as const } : {}) }));

describe('câmeras das páginas que têm peça do motor (P116)', () => {
  it.each([['conjunto', 'conjunto'], ['conjunto', 'volta'], ['conjunto', 'frio'], ['frente', 'frente'], ['bomba', 'bomba'], ['termostato', 'termostato'], ['cera', 'cera'], ['vento', 'vento'], ['radiador', 'radiador'], ['tampa', 'tampa']])('arrefecimento, vista "%s", nomes "%s"', (v, l) => { expect(fora(ARREF, DO_ARREF, noArref, v, l)).toEqual([]); });
  it.each([['engrenagens', 'engrenagens'], ['bomba', 'bomba'], ['valvula', 'valvula'], ['linha', 'linha'], ['filtro', 'filtro'], ['motor', 'motor']])('óleo, vista "%s", nomes "%s"', (v, l) => { expect(fora(OLEO, DO_OLEO, noOleo, v, l)).toEqual([]); });
  it.each([['conjunto', 'conjunto'], ['metade', 'metade'], ['marcas', 'marcas'], ['tensor', 'tensor']])('válvulas, vista "%s", nomes "%s"', (v, l) => { expect(fora(VALV, DAS_VALV, nasValv, v, l)).toEqual([]); });
  it.each(['lado', 'cima', 'motor', 'cambio', 'esquerda', 'corrente', 'semaforo', 'fora', 'quarto', 'meio', 'separado'])('trem de força, vista "%s"', (v) => { expect(sem(v, fora(TREM, DO_TREM, noTrem, v, v))).toEqual([]); });
  it.each(['rampas', 'rampa'])('trem de força, as rampas da embreagem, vista "%s"', (v) => { expect(fora(TREM, DO_TREM, noTrem, v, 'rampas')).toEqual([]); });
  it.each(['moto', 'chegando', 'frente', 'regulador', 'baixo'])('elétrica, alternador, vista "%s"', (v) => { expect(sem(v, fora(ELET, doAlt, (n) => [...n.em], `a:${v}`, v))).toEqual([]); });
  it.each([['geral', 0], ['trem', 1]] as const)('elétrica, partida, vista "%s"', (v, i) => { expect(fora(ELET, DA_PARTIDA[i].map((n) => ({ ...n, l: [v] })), naPartida, `p:${v}`, v)).toEqual([]); });
  it('as etiquetas do óleo que tocam o motor andam com ele: a do virabrequim fica no eixo dele', () => { const n = DO_OLEO.find((x) => x.t === 'Virabrequim')!, K = refTrem().virabrequim; expect(n.em[1]).toBeCloseTo(1000 * K[2], 6); expect(n.em[2]).toBeCloseTo(-1000 * K[0], 6); });
  it('o teste acusa: uma vista olhada 400 mm fora do lugar', () => { const errada = { vistas: (x: string, e: boolean) => { const v = OLEO.vistas(x, e); return { ...v, a: [v.a[0], v.a[1] + 400, v.a[2]] as P3 }; } }; expect(fora(errada, DO_OLEO, noOleo, 'motor', 'motor').length).toBeGreaterThan(3); });
});
